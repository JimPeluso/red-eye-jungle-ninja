export const meta = {
  name: 'game-team',
  description:
    'The Red Eye team makes one change to the game: the architect plans it, only the designers it needs build it, QA tests it and the notes are updated',
  whenToUse:
    'Any change to the Red Eye game bigger than a typo or one number. Pass the request in plain words, with anything the designer already decided.',
  phases: [
    { title: 'Plan', detail: 'The Software Architect splits the request into jobs' },
    { title: 'Build', detail: 'Only the designers the plan needs, one after another' },
    { title: 'Test', detail: 'The QA Analyst checks it; problems go back to their owner, twice at most' },
    { title: 'Notes', detail: 'The Token Optimizer updates the notes, if the plan needs it' },
  ],
};

// args: the request as text, or { request, answers?, folder? }.
//   answers: what the designer said to the questions an earlier run came back with
//   folder:  the game's folder, when it isn't the one this session is in (a practice copy, for example)
const input = typeof args === 'string' ? { request: args } : args || {};
if (!input.request)
  return { status: 'nothing to do', why: 'Say what to change, like: /game-team add a frog to Level 3' };

// The order they work in. Each one sees what the ones before it did, and no two change files at the same time.
const BUILDERS = [
  'software-architect',
  'level-designer',
  'dragon-boss-designer',
  'sprite-designer',
  'ui-ux-designer',
  'story-narrator',
];
const TESTER = 'qa-analyst';
const NOTES = 'token-optimizer';
const FIX_ROUNDS = 2;

const text = { type: 'string' };
const list = items => ({ type: 'array', items });
const shape = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required });

const PLAN = shape({
  summary: { ...text, description: 'What the player will see, in one or two sentences' },
  questions: {
    ...list(shape({ ask: text, options: list(text) })),
    description: 'Only what the designer must decide before anything is built. Usually empty.',
  },
  jobs: {
    ...list(shape({ role: { enum: [...BUILDERS, NOTES] }, job: text, files: list(text) })),
    description:
      'At most one per role, and only the roles that have something to do. QA always runs after the build, so it gets no job here.',
  },
  tests: { ...list(text), description: 'The test files that cover this change, and anything special QA should check' },
});
const HANDOFF = shape({
  done: {
    ...text,
    description:
      'What you changed and decided, with every name and number the next agent needs. Full sentences: they see this and nothing else of your work.',
  },
  files: list(text),
  forOthers: { ...text, description: "What someone else must do, and who. Empty if there's nothing." },
  worries: { ...text, description: "Anything unfinished, unsure or not checked. Empty if there's nothing." },
});
const REPORT = shape({
  pass: {
    type: 'boolean',
    description: 'True only if every check ran and passed, every new thing looks right, and problems is empty',
  },
  ran: { ...list(text), description: 'Each check and its result, like "levels.spec.mjs: 32 passed"' },
  notChecked: list(text),
  problems: {
    ...list(shape({ role: { enum: [...BUILDERS, TESTER] }, problem: text, where: text })),
    description: 'Everything that must be fixed before the designer plays it. Each one goes back to its owner.',
  },
  forTheDesigner: { ...list(text), description: 'Questions only the designer can settle' },
  pictures: { ...list(text), description: 'Paths of the pictures worth showing' },
});

const where = input.folder ? `\n\nThe game's folder for this job is ${input.folder}. Change nothing outside it.` : '';
let lastError = 'it was stopped or ran out of retries';
const ask = async (role, prompt, schema, phase, label = role) => {
  try {
    return await agent(prompt + where, { agentType: role, schema, phase, label });
  } catch (e) {
    lastError = e.message;
    if (/agent type .* not found/.test(lastError)) lastError += '. Start a new Claude Code session to load the team.';
    log(`${label} stopped: ${lastError}`);
    return null;
  }
};

phase('Plan');
const request =
  `The request:\n${input.request}` +
  (input.answers ? `\n\nThe designer's answers: ${JSON.stringify(input.answers)}` : '');
const plan = await ask('software-architect', `Plan this change. Change no files.\n\n${request}`, PLAN, 'Plan');
if (!plan) return { status: 'stopped', why: `No plan, so nothing was changed. The architect: ${lastError}` };
if (plan.questions.length) return { status: 'needs answers', plan };

const jobFor = role => plan.jobs.filter(j => j.role === role);
const crew = BUILDERS.filter(role => jobFor(role).length);
log(`Plan: ${plan.summary} Working on it: ${crew.join(', ') || 'nobody, only checks'}.`);

const handoffs = [];
const build = async (role, what, label) => {
  const before = handoffs.length ? `\n\nDone so far:\n${JSON.stringify(handoffs)}` : '';
  const out = await ask(role, `${what}\n\n${request}\n\nThe plan: ${plan.summary}${before}`, HANDOFF, 'Build', label);
  if (out) handoffs.push({ role, ...out });
  return out;
};
for (const role of crew)
  if (!(await build(role, `Build your part of this change.\n\nYour job:\n${JSON.stringify(jobFor(role))}`)))
    return { status: 'stopped', why: `The change is half built. ${role}: ${lastError}`, plan, handoffs };

const test = (what, label) =>
  ask(
    TESTER,
    `${what}\n\n${request}\n\nThe plan: ${plan.summary}\nTests that cover it: ${plan.tests.join(', ') || 'you choose'}\n\nWhat was done:\n${JSON.stringify(handoffs)}`,
    REPORT,
    'Test',
    label,
  );
let report = await test(
  'Test this change: lint, the test files for it, and a look at the pictures. Add or update tests where it needs them. Anything a handoff asked of someone else that nobody did is a problem too. If all that passes, finish with the full test run.',
  TESTER,
);
for (let round = 1; report?.problems.length && round <= FIX_ROUNDS; round++) {
  log(`Fix round ${round}: ${report.problems.map(p => `${p.role}: ${p.problem}`).join(' | ')}`);
  for (const role of [...BUILDERS, TESTER]) {
    const mine = report.problems.filter(p => p.role === role);
    if (mine.length)
      await build(role, `QA found problems in your part. Fix them:\n${JSON.stringify(mine)}`, `fix: ${role}`);
  }
  report = await test(
    `Check that these problems are fixed, then finish with the full test run:\n${JSON.stringify(report.problems)}`,
    `${TESTER} again`,
  );
}

const notes = jobFor(NOTES);
if (notes.length && report?.pass) {
  phase('Notes');
  const out = await ask(
    NOTES,
    `Update the notes for this change.\n\nYour job:\n${JSON.stringify(notes)}\n\n${request}\n\nWhat was done:\n${JSON.stringify(handoffs)}`,
    HANDOFF,
    'Notes',
  );
  if (out) handoffs.push({ role: NOTES, ...out });
}

return {
  status: !report ? 'not tested' : report.pass && !report.problems.length ? 'ready' : 'has problems',
  plan: plan.summary,
  crew,
  handoffs,
  report,
  notesUpdated: notes.length ? handoffs.some(h => h.role === NOTES) : 'not needed',
};
