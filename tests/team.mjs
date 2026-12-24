// Checks the agent team's files and prints what each agent reads before it starts.  ./dev npm run team
// Part of `npm run lint`, so CI catches a missing skill, a dead link, a file nobody owns, or notes that grew too long.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = f => readFileSync(path.join(root, f), 'utf8');
const bytes = f => Buffer.byteLength(read(f));
const KB = 1024;
const SHARED = 'house-rules'; // the skill every agent starts with
const LIMITS = { notes: 10 * KB, agent: 3 * KB, skill: 6 * KB };
const problems = [];
const limit = (f, max) => bytes(f) > max && problems.push(`${f} is ${bytes(f)} bytes; the limit is ${max}`);

/** The few kinds of front matter used here: `key: value` and a list of `  - item` lines. */
function frontMatter(f) {
  const out = {};
  let key;
  for (const line of read(f).split('---\n')[1]?.split('\n') || []) {
    const pair = line.match(/^(\w+): ?(.*)$/);
    if (pair) out[(key = pair[1])] = pair[2];
    else if (/^ +- /.test(line)) out[key] = [...(out[key] || []), line.replace(/^ +- /, '')];
  }
  return out;
}

const agents = readdirSync(path.join(root, '.claude/agents')).map(f => ({
  file: `.claude/agents/${f}`,
  id: f.slice(0, -3),
}));
const skills = readdirSync(path.join(root, '.claude/skills'));
const used = new Set();
const owners = {};
const rows = [];

limit('CLAUDE.md', LIMITS.notes);
for (const s of skills) {
  const f = `.claude/skills/${s}/SKILL.md`;
  if (frontMatter(f).name !== s || !frontMatter(f).description)
    problems.push(`${f} needs its name (${s}) and a description`);
  limit(f, LIMITS.skill);
}
for (const { file, id } of agents) {
  const about = frontMatter(file);
  if (about.name !== id || !about.description) problems.push(`${file} needs its name (${id}) and a description`);
  // An unquoted ": " isn't valid YAML, and Claude Code then skips the whole agent without a word.
  if (/^[^"'].*: /.test(about.description)) problems.push(`${file}: put quotes round the description`);
  limit(file, LIMITS.agent);
  let size = bytes(file);
  for (const s of about.skills || []) {
    used.add(s);
    if (skills.includes(s)) size += bytes(`.claude/skills/${s}/SKILL.md`);
    else problems.push(`${file} uses a skill that doesn't exist: ${s}`);
  }
  if (!about.skills?.includes(SHARED)) problems.push(`${file} doesn't start with the ${SHARED} skill`);
  if (!about.skills?.some(s => s !== SHARED)) problems.push(`${file} has no skill of its own`);
  for (const [, owned] of (read(file).match(/^Your files: .*$/m)?.[0] || '').matchAll(/`([^`]+)`/g)) {
    if (!existsSync(path.join(root, owned))) problems.push(`${file} owns a file that doesn't exist: ${owned}`);
    if (owners[owned]) problems.push(`${owned} has two owners: ${owners[owned]} and ${id}`);
    owners[owned] = id;
  }
  if (!read('CLAUDE.md').includes(`\`${id}\``)) problems.push(`CLAUDE.md's team table doesn't list ${id}`);
  if (!read('.claude/workflows/game-team.js').includes(`'${id}'`))
    problems.push(`the game-team workflow doesn't use ${id}`);
  rows.push([id, size]);
}
for (const s of skills) if (!used.has(s)) problems.push(`no agent uses the skill ${s}`);
for (const f of readdirSync(path.join(root, 'js'))) if (!owners[`js/${f}`]) problems.push(`nobody owns js/${f}`);

if (!read('CLAUDE.md').includes(`\n@.claude/skills/${SHARED}/SKILL.md\n`))
  problems.push(`CLAUDE.md doesn't pull in the ${SHARED} skill`);

const notes = [
  'CLAUDE.md',
  'README.md',
  ...['docs', '.claude'].flatMap(d =>
    readdirSync(path.join(root, d), { recursive: true })
      .filter(f => f.endsWith('.md'))
      .map(f => `${d}/${f}`),
  ),
];
for (const f of notes)
  for (const [, to] of read(f).matchAll(/\]\((?!https?:|#)([^)#]+)(?:#[^)]*)?\)/g))
    if (!existsSync(path.join(root, path.dirname(f), to))) problems.push(`${f} has a dead link: ${to}`);

console.log('What each agent reads before it starts (its own file, the house rules and its skill):');
for (const [id, size] of rows.sort((a, b) => b[1] - a[1]))
  console.log(`  ${id.padEnd(22)}${(size / KB).toFixed(1)} KB`);
if (problems.length) {
  console.error(`\nProblems with the team's files:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
