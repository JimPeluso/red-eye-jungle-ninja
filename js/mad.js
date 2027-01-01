/* Mad moves: the extra attack a boss gets once it's mad (half health), built from reusable parts. */
'use strict';
/* ---------- mad moves ----------
   A boss with a mad move (BOSSES[i].mad) gets mad at half health: a banner names the move ("Moss is mad! Vine
   Grab!"), the move comes straight away, and from then on every 3rd attack is the mad move.
   Fair-play rules for every mad move (keep them):
   - a warning of at least 45 frames (0.75 s) before anything can hurt,
   - one clear way to dodge it,
   - 1 heart of damage, never at the same time as another attack, and no flashing,
   - no free hit afterwards: the boss goes straight back to its place and fights on (Dad's rule, November 29, 2026;
     before that it lay dazed and could be hit).
   Each move in MAD is one part (PARTS below) with its options, drawn with a look (LOOKS in draw-mad.js, by name).
   A new move that reuses a part is one MAD line, plus a LOOKS entry if it needs a new look. Each move has a `tip`,
   the line under its name in the banner that says how to dodge it, and a `sound` when it starts.
   The parts and their options (a move only lists the options that differ from the part's `def`):
   - spots: ground spots (`zones`) appear around Red Eye, one right under him, warn, then erupt.
     n how many, gap px between them, w how wide, h how tall they erupt, act frames they can hurt, stay frames the
     boss stays mad after the warning. Dodge: step off them.
   - drops: shadows grow on the ground one after another, then something drops into each (zones with sky: true).
     n how many, gap px between them, coins how many little coins each one bursts into when it lands (Coin Storm:
     they go into the gold pot, below). Dodge: stay out of the shadows.
   - wave: a big wave rises behind the boss during the warning, then rolls across the arena (a `waves` entry with
     big: true). It can't be blocked. h how tall, speed px per frame. Dodge: jump it. (No boss
     fight has logs, so every move here has to be dodgeable from the ground.)
   - sweep: something forms in front of the boss, then flies across the arena (`waves`, sweep: true).
     y height of its middle above the ground (70 is head height), w and h the part that hurts (50 x 52), speed,
     sword (Master Fang raises his sword during the warning and swings it), swing (it hangs from high above like a
     pendulum and swings there and back: swingHands). Dodge at head height: duck. Red Eye's hit box is 52px tall
     standing and 36px ducking, so the bottom of the part that hurts (y - h / 2) has to stay at 44.
   - roller: the boss curls up into a ball that shakes during the warning, rolls across the arena, bounces off the
     far wall and rolls back home, then the boss uncurls (`waves`, roll: true). While curled the cobra isn't drawn
     and can't be hit; sword and stars clang off the ball. r radius, speed. Dodge: jump it, there and back.
   - runners: things that come along the ground from the boss, one after another (`waves`, run: true). Each one
     shows its own warning where it sets off, in front of the boss. n how many, every frames between them, w and h
     the part that hurts, speed px per frame, slam (the boss rears up and stomps as each one sets off). Sword and
     stars clang off them. Dodge: jump each one.
   - night: night falls over the arena (the screen goes dark: drawNight() in draw-mad.js), fireflies fly out from
     Red Eye to n safe spots, w px wide, then the ground everywhere else erupts (zones, h tall, for act frames). warn
     frames of warning: longer than the others, because it's dark. Dodge: follow the fireflies.
   Movers (wave, sweep, roller, runners) are moved by stepMover(). A move hurts at most once, however many movers
   it has. */
const MAD = {
  // Moss
  vines: {
    name: 'Vine Grab!',
    tip: 'Step off the leaves!',
    part: 'spots',
    look: 'vines',
    n: 2,
    gap: 230,
    w: 92,
    act: 40,
    stay: 40,
    sound: 'rustle',
  },
  // Thunder: lightning reaches the sky, so it can't be jumped
  lightning: { name: 'Lightning Call!', tip: 'Get out of the circles!', part: 'spots', look: 'lightning', h: 700 },
  // Tide stays mad (rearing) until its wave has rolled past Red Eye
  tide: { name: 'Tidal Wave!', tip: 'Jump it!', part: 'wave', look: 'water', h: 60, speed: 5 },
  fire: { name: 'Fire Rain!', tip: 'Stay out of the shadows!', part: 'drops', look: 'fireball' }, // Ember
  rocks: { name: 'Cave-in!', tip: 'Stay out of the shadows!', part: 'drops', look: 'rock', n: 5 }, // Shadow
  // Master Fang and the Spike King stay mad until their slash or ball is gone
  slash: { name: 'Fang Slash!', tip: 'Duck! (Sneak)', part: 'sweep', look: 'fang', sword: true },
  ball: { name: 'Spike Ball!', tip: 'Jump over it, there and back!', part: 'roller', look: 'spikes' },
  // Venom (Level 6), Dune (12) and Toxic (22): a cloud drifts across at head height
  fog: { name: 'Poison Fog!', tip: 'Duck! (Sneak)', part: 'sweep', look: 'fog', speed: 5, sound: 'hiss' },
  sand: { name: 'Sandstorm!', tip: 'Duck! (Sneak)', part: 'sweep', look: 'sand', speed: 7, sound: 'whoosh' },
  gas: { name: 'Poison Gas!', tip: 'Duck! (Sneak)', part: 'sweep', look: 'gas', speed: 6, sound: 'hiss' },
  // Bog (8) and Inferno (20). A standing jump clears every big wave with 9 or 10 frames of timing slack (Tide's was
  // 95px tall, with about 1, until the logs to stand on went)
  mud: { name: 'Mud Wave!', tip: 'Jump it!', part: 'wave', look: 'mud', h: 52, speed: 5 },
  firewall: { name: 'Fire Wall!', tip: 'Jump it!', part: 'wave', look: 'firewall', h: 64, speed: 5, sound: 'roar' },
  // Crystal (13): closer together than Fire Rain and Cave-in, with gaps about two Red Eyes wide
  crystals: { name: 'Crystal Rain!', tip: 'Stay out of the shadows!', part: 'drops', look: 'crystal', n: 6, gap: 130 },
  // Magma (7) and Splash (16): geysers taller than a jump (150px; a jump's top is about 146), so step off them.
  // They gush for longer than lightning (24 frames). Splash's spots are wider
  lava: {
    name: 'Lava Geysers!',
    tip: 'Step off the bubbling spots!',
    part: 'spots',
    look: 'lava',
    h: 150,
    act: 24,
    stay: 30,
    sound: 'rumble',
  },
  geysers: {
    name: 'Geysers!',
    tip: 'Step off the ripples!',
    part: 'spots',
    look: 'geyser',
    w: 80,
    h: 150,
    act: 24,
    stay: 30,
    sound: 'hiss',
  },
  // Spore (17): giant mushrooms pop up, 130px tall: a standing jump started on any frame gets hit (measured; at 120px
  // one exact frame got through)
  mushrooms: {
    name: 'Mushroom Pop!',
    tip: 'Step off the wobbly ground!',
    part: 'spots',
    look: 'mushroom',
    w: 80,
    h: 130,
    act: 18,
    stay: 26,
    sound: 'rumble',
  },
  // Cyclone (21): storm clouds gather over three wide spots, then lightning strikes down from each (it can't be
  // jumped)
  clouds: {
    name: 'Lightning Clouds!',
    tip: 'Get out from under the clouds!',
    part: 'spots',
    look: 'storm',
    w: 80,
    h: 700,
    sound: 'rumble',
  },
  // Runners to jump, one after another. A standing jump clears each one with about 10 frames to spare (Twister) or
  // 16-17 (the others: thinner or faster). Between them there's time to land and jump again, even after a late jump
  twister: {
    name: 'Twister!',
    tip: 'Jump the twister!',
    part: 'runners',
    look: 'twister',
    n: 1,
    w: 40,
    h: 70,
    speed: 4.5,
    sound: 'whoosh',
  }, // Storm (9): one little tornado
  stomp: { name: 'Rex Stomp!', tip: 'Jump all three waves!', part: 'runners', look: 'quake', slam: true }, // Rex (11)
  // Bolt (14): two rings of lightning spread out along the ground
  clap: {
    name: 'Thunder Clap!',
    tip: 'Jump both rings!',
    part: 'runners',
    look: 'shock',
    n: 2,
    every: 56,
    h: 56,
    speed: 7,
    slam: true,
    sound: 'thunder',
  },
  // Dusk (15): night falls, fireflies fly from Red Eye to two safe spots, then shadow thorns shoot up everywhere
  // else. They're taller than a jump, so the fireflies' light is the way to dodge
  nightfall: { name: 'Nightfall!', tip: 'Follow the fireflies!', part: 'night', look: 'thorns' },
  // Nightshade (18): three shadow snakes slither out of a dark pool
  shadows: {
    name: 'Shadow Snakes!',
    tip: 'Jump the snakes!',
    part: 'runners',
    look: 'shade',
    every: 44,
    w: 60,
    h: 24,
    speed: 5,
    sound: 'hiss',
  },
  // Goldscale (19): big gold coins drop into the shadows, then each bursts into 2 little coins to grab. They go into
  // the gold pot, paid out when Goldscale is beaten
  coinstorm: {
    name: 'Coin Storm!',
    tip: 'Dodge the shadows, then grab the coins!',
    part: 'drops',
    look: 'gold',
    coins: 2,
    sound: 'chime',
  },
  // Nova (24): burning space rocks, close together like Crystal Rain
  meteors: { name: 'Meteor Shower!', tip: 'Stay out of the shadows!', part: 'drops', look: 'meteor', n: 6, gap: 130 },
  // Sugar (25): as low as the Fire Wall, so a standing jump clears it
  choco: { name: 'Chocolate Wave!', tip: 'Jump it!', part: 'wave', look: 'choco', h: 60, speed: 5 },
  // Reef (26): two sharks swim through the ground with their fins out
  sharks: {
    name: 'Shark Attack!',
    tip: 'Jump both sharks!',
    part: 'runners',
    look: 'shark',
    n: 2,
    every: 56,
    w: 52,
    h: 44,
    speed: 6,
    sound: 'whoosh',
  },
  // Fossil (27): giant bones stab up out of the ground, taller than a jump, so step off the spots
  bones: {
    name: 'Bone Spikes!',
    tip: 'Step off the cracks!',
    part: 'spots',
    look: 'bones',
    w: 80,
    h: 150,
    act: 20,
    stay: 26,
    sound: 'rumble',
  },
  cannons: { name: 'Cannonballs!', tip: 'Stay out of the shadows!', part: 'drops', look: 'cannonball', n: 5 }, // Barnacle (28)
  bees: { name: 'Bee Swarm!', tip: 'Duck! (Sneak)', part: 'sweep', look: 'bees', speed: 6, sound: 'crackle' }, // Stinger (29)
  // The Dragon Cobra (30), the designer's final boss: he copies a different boss's mad move each time (nextMove), and
  // every second one is his own Venom Rain
  copycat: { name: 'Copycat!', tip: 'He copies every boss! Watch for the name.', copies: true, own: 'venomrain' },
  venomrain: {
    name: 'Venom Rain!',
    tip: 'Stay out of the shadows!',
    part: 'drops',
    look: 'venomdrop',
    n: 7,
    gap: 120,
    sound: 'hiss',
  },
  // World 2 (Ninja City). `w2: true` keeps a move out of the Dragon Cobra's Copycat: it's World 1's last boss, and
  // these are for later.
  // Neon (31): four firecrackers skid along the ground, one after another. The jump is the same as Rex Stomp's, a bit
  // lower and quicker
  firecrackers: {
    name: 'Firecracker Run!',
    tip: 'Jump the firecrackers!',
    part: 'runners',
    look: 'firecracker',
    w2: true,
    n: 4,
    every: 46,
    w: 34,
    h: 40,
    speed: 6.5,
    sound: 'crackle',
  },
  // Shapeshifter (40): each head in turn, red, then blue, then gold, sends a runner out from where it
  // hovers. The head glows 48 frames before its runner sets off, so the order is always the same and the next one
  // is easy to see. One dodge: jump all three (the runners are Rex Stomp's size)
  trio: {
    name: 'Three-Head Rush!',
    tip: 'Jump red, then blue, then gold!',
    part: 'runners',
    look: 'trio',
    w2: true,
    heads: true,
    n: 3,
    every: 50,
    sound: 'roar',
  },
  // Ninja City, part 2. Lantern Drop and Smoke Bombs share the drops part and play apart: lanterns are few and slow
  // to come, with a soft chime; smoke bombs are many and quick, with a whoosh
  // Glow (32): four paper lanterns fall one after another, a little wider apart than the default
  lanterndrop: {
    name: 'Lantern Drop!',
    tip: 'Stay out of the shadows!',
    part: 'drops',
    look: 'lantern',
    w2: true,
    n: 4,
    gap: 170,
    sound: 'chime',
  },
  // Slime (33): three slime geysers, taller than a jump (150px), like Magma's and Splash's
  slimegeysers: {
    name: 'Slime Geysers!',
    tip: 'Step off the spots!',
    part: 'spots',
    look: 'slime',
    w2: true,
    n: 3,
    h: 150,
    act: 24,
    stay: 30,
    sound: 'rumble',
  },
  // Puff (34): six smoke bombs, close together and quick (more shadows to read than Lantern Drop, but small ones)
  smokebombs: {
    name: 'Smoke Bombs!',
    tip: 'Stay out of the shadows!',
    part: 'drops',
    look: 'smokebomb',
    w2: true,
    n: 6,
    gap: 120,
    sound: 'whoosh',
  },
  // Luna (35): moonbeams reach the sky like Thunder's lightning (h 700, so it can't be jumped), a little harder than
  // Slime's geysers: the circles are closer together and the boss stays mad for less time
  moonbeams: {
    name: 'Moonbeams!',
    tip: 'Get out of the circles!',
    part: 'spots',
    look: 'moonbeam',
    w2: true,
    n: 3,
    gap: 190,
    h: 700,
    act: 14,
    stay: 16,
    sound: 'zap',
  },
  // Ninja City, part 3. Three of these are ducks that play apart: a laser that's over in a blink, a slow sound wave
  // as tall as a jump, and clock hands that come back
  // Gizmo (36): a thin red laser, the fastest sweep there is
  lasersweep: {
    name: 'Laser Sweep!',
    tip: 'Duck! (Sneak)',
    part: 'sweep',
    look: 'laser',
    w2: true,
    y: 52,
    w: 110,
    h: 16,
    speed: 11,
    sound: 'laser',
  },
  // Gong (37): a big round sound wave, the slowest sweep. Too tall to jump (154px), so stay down until it has passed
  gongblast: {
    name: 'Gong Blast!',
    tip: 'Duck under the big sound!',
    part: 'sweep',
    look: 'gongwave',
    w2: true,
    y: 99,
    w: 64,
    h: 110,
    speed: 4.5,
    sound: 'gong',
  },
  // Tick-Tock (38): the long minute hand swings across, then the short, fat hour hand swings back (HAND_SWING and
  // HAND_REST set the timing, so `speed` isn't used)
  clockhands: {
    name: 'Clock Hands!',
    tip: 'Duck! Stay down, it swings back!',
    part: 'sweep',
    look: 'clockhand',
    w2: true,
    swing: true,
    y: 94,
    h: 100,
    sound: 'tick',
  },
  // Boo (39): four ghost snakes, one after another, a bit quicker than Nightshade's three
  ghostsnakes: {
    name: 'Ghost Snakes!',
    tip: 'Jump the ghost snakes!',
    part: 'runners',
    look: 'ghostsnake',
    w2: true,
    n: 4,
    every: 48,
    w: 54,
    h: 28,
    speed: 5.5,
    sound: 'boo',
  },
};
/** The moves the Dragon Cobra copies: every World 1 boss's, except Coin Storm (the gold pot is Goldscale's). World 2's
    moves (`w2`) stay his own boss's secret. */
const COPIES = Object.keys(MAD).filter(k => !MAD[k].copies && !MAD[k].coins && !MAD[k].w2 && k !== MAD.copycat.own);
const PARTS = {
  spots: { def: { n: 3, gap: 210, w: 70, h: 100, act: 14, stay: 20, sound: 'crackle' }, start: groundSpots },
  drops: { def: { n: 4, gap: 150, coins: 0, sound: 'whoosh' }, start: skyDrops },
  wave: {
    def: { h: 95, speed: 4.5, sound: 'rumble' },
    start: bigWave,
    busy: () => waves.some(w => w.big && w.x + 34 > p.x),
  },
  sweep: {
    def: { y: 70, w: 50, h: 52, speed: 7.5, sound: 'crackle' },
    start: sweep,
    busy: () => waves.some(w => w.sweep),
  },
  roller: { def: { r: 36, speed: 5.5, sound: 'rumble' }, start: roller, busy: () => curled() },
  runners: {
    def: { n: 3, every: 50, w: 40, h: 46, speed: 6, sound: 'roar' },
    start: runners,
    busy: () => waves.some(w => w.run && (w.warn > 0 || w.x + w.w / 2 > p.x)),
  },
  night: {
    def: { n: 2, w: 100, h: 240, warn: 84, act: 30, sound: 'rumble' },
    start: nightfall,
    busy: () => zones.some(z => LOOKS[z.kind].night),
  },
};
const MAD_EVERY = 3; // once mad, every 3rd attack is the mad move
const MAD_WARN = 48; // frames of warning (0.8 s); the fair-play minimum is 45

/** The mad move a boss is doing (b.move), with all its options: the part's defaults, then the move's own. */
const madMove = b => ({ ...PARTS[MAD[b.move].part].def, ...MAD[b.move] });
/** A copied move: every move in COPIES once, in a random order, before any of them comes back (b.deck, what's left).
    The Dragon Cobra copies one every second mad move (nextMove); Shapeshifter's change trick copies one every time. */
function copyMove(b) {
  if (!b.deck?.length) b.deck = [...COPIES];
  return b.deck.splice(Math.floor(Math.random() * b.deck.length), 1)[0];
}
/** The name (in MAD) of a boss's next mad move: always its own, except the Dragon Cobra's. His go copied, own, copied,
    own... */
function nextMove(b) {
  const m = MAD[b.cfg.mad];
  if (!m.copies) return b.cfg.mad;
  b.copied = !b.copied;
  if (!b.copied) return m.own;
  return copyMove(b);
}
/** bossHit() calls this when a boss with a mad move reaches half health. */
function getMad(b) {
  showBanner(b.cfg.name + ' is mad!', MAD[b.cfg.mad].name, MAD[b.cfg.mad].tip, true);
  BN.t = 100;
  b.madIn = 1; // the first mad move comes straight away
}
/** pickAttack() calls this when it's time for the mad move. */
function startMad(b) {
  b.move = nextMove(b);
  const m = madMove(b);
  b.st = 'mad';
  if (MAD[b.cfg.mad].copies) {
    // which move it is this time, and how to dodge it
    showBanner(b.copied ? b.cfg.name + ' copies' : b.cfg.name, m.name, m.tip, true);
    BN.t = 100;
  }
  PARTS[m.part].start(b, m);
  sfx[m.sound]();
}

/** Spots for a mad move: one right under Red Eye, then others every `gap` px either side, staying in the arena and
    in front of the boss. */
function spotsAround(b, n, gap) {
  const at = Math.max(70, Math.min(b.hx - 120, p.x + 17)),
    out = [at];
  for (let i = 1; out.length < n && i < 8; i++)
    for (const side of [1, -1]) {
      const x = at + side * i * gap;
      if (x >= 60 && x <= b.hx - 40 && out.length < n) out.push(x);
    }
  return out;
}

/* Part: ground spots. Moss's Vine Grab (leaves rustle on two patches, then vines shoot up), Thunder's Lightning
   Call (three circles crackle and glow, then lightning strikes each one), Magma's Lava Geysers, Splash's Geysers,
   Spore's Mushroom Pop and Cyclone's Lightning Clouds. */
function groundSpots(b, m) {
  for (const x of spotsAround(b, m.n, m.gap))
    zones.push({ kind: m.look, x, w: m.w, h: m.h, t: 0, warn: MAD_WARN, act: m.act });
  b.t = MAD_WARN + m.stay;
}

/* Part: from the sky. Ember's Fire Rain and Shadow's Cave-in: shadows grow on the ground one after another, then a
   fireball or a rock drops into each. Goldscale's Coin Storm drops big gold coins that burst into little ones. */
function skyDrops(b, m) {
  if (m.coins && b.pot == null) b.pot = 0; // the gold pot shows up in the HUD
  spotsAround(b, m.n, m.gap).forEach((x, i) =>
    zones.push({ kind: m.look, x, w: 64, h: 60, t: 0, warn: MAD_WARN + i * 10, act: 10, sky: true, coins: m.coins }),
  );
  b.t = MAD_WARN + (m.n - 1) * 10 + 20;
}

/* Part: the big wave. Tide's Tidal Wave: water rises behind Tide, then a big wave rolls across the arena. */
function bigWave(b, m) {
  waves.push({ big: true, look: m.look, x: b.hx + 70, vx: -m.speed, life: 600, warn: MAD_WARN, h: 0, top: m.h });
  b.t = MAD_WARN + 20;
}

/* Part: the sweep. Master Fang's Fang Slash: he raises his sword while a purple sword wave forms in front of the
   cobra and a faint line shows how high it will fly, then it flies across the arena at head height. Ducking puts
   Red Eye 8px under it. */
function sweep(b, m) {
  const w = {
    sweep: true,
    look: m.look,
    x: b.hx - 70,
    y: m.y,
    w: m.w,
    h: m.h,
    vx: -m.speed,
    life: 400,
    warn: MAD_WARN,
    sword: m.sword,
  };
  if (m.swing) hangHands(w);
  waves.push(w);
  if (m.sword) b.raise = 1;
  b.t = MAD_WARN + 20;
}

/* Tick-Tock's Clock Hands: a sweep with `swing`. The minute hand hangs from a pivot high above the screen and swings
   from in front of the boss to the far end; it rests there for a moment (tick), then the hour hand swings back the
   same way. It's one mover, so it hurts at most once. For the drawing, the wave has:
   - hand: 'minute' or 'hour', which one is hanging there now (it changes halfway through the rest, on the tick),
   - pivot and tip, { x, y } on the canvas: the hand goes from one to the other. The tip is the bottom of the part that
     hurts, and the pivot is so far up that the hand stays nearly the same length,
   - rest: 0 while a hand swings (and during the warning), and up from 0 to 1 while it rests. Nothing hurts then, so
     one hand can lift out and the other drop in,
   - vx: how far it moved this frame (left is less than 0). */
const HAND_SWING = 105, // frames for one swing across the arena
  HAND_REST = 15, // and for the rest before it swings back: with the warning, 273 frames in all
  HAND_END = 30; // x at the far end of the swing
function hangHands(w) {
  Object.assign(w, { swing: true, t: 0, from: w.x, hand: 'minute', rest: 0, vx: 0 });
  w.pivot = { x: (w.from + HAND_END) / 2, y: -500 };
  w.tip = { x: w.x, y: GY - w.y + w.h / 2 };
}
/** One frame of the clock hands: slow at both ends and fast in the middle, like a pendulum. */
function swingHands(w) {
  w.t++;
  const back = w.t - HAND_SWING - HAND_REST, // frames since the hour hand set off
    f = back > 0 ? 1 - back / HAND_SWING : Math.min(1, w.t / HAND_SWING), // 0 in front of the boss, 1 at the far end
    x = w.from + ((HAND_END - w.from) * (1 - Math.cos(Math.PI * f))) / 2;
  w.rest = back < 0 ? Math.max(0, (w.t - HAND_SWING) / HAND_REST) : 0;
  if (w.hand === 'minute' && w.rest >= 0.5) {
    w.hand = 'hour';
    sfx.tick();
  }
  if (back === 0) sfx.whoosh();
  w.vx = x - w.x;
  w.x = w.tip.x = x;
  if (back >= HAND_SWING) w.life = 0;
}

/* Part: the roller. The Spike King's Spike Ball: poof, he curls up into a giant spiky ball that shakes and growls
   (the warning), rolls across the arena, bounces off the far wall and rolls back home, then uncurls, dizzy.
   A standing jump clears the Spike Ball with about 11 frames to spare. */
const curled = () => waves.some(w => w.roll);
function roller(b, m) {
  const x = b.hx + 30;
  waves.push({
    roll: true,
    look: m.look,
    x,
    home: x,
    r: m.r,
    speed: m.speed,
    vx: 0,
    life: 900,
    warn: MAD_WARN,
    spin: 0,
  });
  b.t = MAD_WARN + 20;
  poof(b, x, m.r);
}
/** A puff of smoke in the boss's colours, where the cobra curls up into a ball or uncurls again. */
function poof(b, x, r) {
  puff(b.hx, b.hy, b.col.b, 14);
  puff(x, GY - r, b.col.a, 16);
  puff(x + 70, GY - 30, b.col.m, 10);
  sfx.whoosh();
}

/* Part: runners. Rex's Rex Stomp: Rex rears up and stomps, three times, and each stomp sends a wave through the
   ground. Also Bolt's Thunder Clap (two rings of lightning), Storm's Twister and Nightshade's Shadow Snakes. They
   all set off from the same spot in front of the boss (x0), each with its own warning there first.
   Shapeshifter's Three-Head Rush (`heads`) sets each runner off from under its own head (HEAD_STAGE, in
   boss.js): runner i belongs to head i (w.head), and the head glows while the runner warns (boss.js, updateHeads). */
function runners(b, m) {
  const one = {}; // shared by all of them, so the move costs at most 1 heart
  for (let i = 0; i < m.n; i++) {
    const x0 = (m.heads ? HEAD_STAGE[i].x : b.hx) - 50;
    waves.push({
      run: true,
      head: m.heads ? i : null,
      look: m.look,
      x: x0,
      x0,
      vx: 0,
      speed: m.speed,
      w: m.w,
      h: m.h,
      slam: m.slam,
      life: 600,
      warn: MAD_WARN + i * m.every,
      one,
    });
  }
  b.t = MAD_WARN + 20;
}
/** A runner sets off: it lands like its look says (shake, dust, sound), and Thunder Clap's lightning strikes. */
function setOff(w) {
  w.vx = -w.speed;
  erupt(w.look, w.x);
  if (LOOKS[w.look].bolt) bolts.push({ x: w.x, y: GY, life: 14 });
}

/* Part: night. Dusk's Nightfall: night falls over the arena, and fireflies fly out from Red Eye to n safe spots.
   Then shadow thorns shoot up everywhere else: one wide zone for each stretch of ground between the spots, from the
   far left to the far wall. The spots are never where Red Eye stands; the nearest is 160px away, about 32 frames of
   running, and any second one is at least 20px of thorns further on. B.night counts the frames for the darkness, which lifts as the boss goes back to its place. */
const NIGHT_IN = 30, // frames for the dark to fall
  NIGHT_OUT = 40; // and to lift again, after the thorns have gone
function nightfall(b, m) {
  const a = p.x + 17,
    spots = [];
  for (const d of [160, -160, 320, -320, 280, -280, 240, -240]) {
    const x = a + d;
    if (spots.length < m.n && x >= 70 && x <= b.hx - 70 && spots.every(s => Math.abs(s - x) >= m.w + 20)) spots.push(x);
  }
  spots.sort((l, r) => l - r);
  const edges = [-80, ...spots.flatMap(x => [x - m.w / 2, x + m.w / 2]), ARENA + 80];
  for (let i = 0; i < edges.length; i += 2)
    zones.push({
      kind: m.look,
      x: (edges[i] + edges[i + 1]) / 2,
      w: edges[i + 1] - edges[i],
      h: m.h,
      t: 0,
      warn: m.warn,
      act: m.act,
    });
  const lift = m.warn + m.act + 14; // the thorns have sunk back into the ground
  b.night = { t: 0, spots, w: m.w, warn: m.warn, lift, end: lift + NIGHT_OUT, x: a, y: p.y + 20 };
  b.t = lift;
}
/** One frame of the night: count up, and it's over once the dark has lifted. */
function stepNight() {
  if (B && B.night && ++B.night.t >= B.night.end) B.night = null;
}
/** How dark it is (0 to 1): it falls over NIGHT_IN frames and lifts over NIGHT_OUT, never in a flash. */
const nightDark = n => Math.max(0, Math.min(1, n.t / NIGHT_IN, (n.end - n.t) / NIGHT_OUT));

/* ---------- the gold pot (Coin Storm) ----------
   The little coins from a Coin Storm go into a pot shown in the HUD (B.pot), not straight into Red Eye's coins. The
   pot is paid out when the boss is beaten. Dad's rule: at most POT_MAX coins a fight, so "Try again" (a fresh fight,
   an empty pot) and the mad move coming back every 3rd attack can't be used to farm coins. */
const POT_MAX = 10;
/** x moved in from the screen's edges, far enough for a few words of pop-up text to fit. */
const onScreen = x => Math.max(cam + 80, Math.min(cam + viewW - 80, x));
/** A big gold coin lands at x and bursts into n little coins, as many as the pot still has room for. */
function potCoins(x, n) {
  const loose = coins.filter(c => c.pot && !c.got).length;
  n = Math.min(n, POT_MAX - (B.pot || 0) - loose);
  for (let i = 0; i < n; i++) {
    const dir = x < 160 ? 1 : x > B.hx - 160 ? -1 : i % 2 ? 1 : -1; // they stay in the arena
    coins.push({
      x,
      y: GY - 30,
      got: false,
      drop: true,
      landed: false,
      vy: -7 - i,
      vx: dir * (1.6 + i * 0.8),
      floor: GY - 14,
      pot: true,
    });
  }
}
/** Red Eye grabs a little coin from a Coin Storm: into the pot. (Once the boss is beaten they're just coins.) */
function grabPotCoin(c) {
  if (!B || B.pot == null) {
    earn(1);
    return;
  }
  if (!B.pot) pop(onScreen(c.x), c.y - 26, 'Into the pot!', '#ffc928');
  B.pot++;
}
/** The boss is beaten: the pot is paid out. */
function payPot(b) {
  if (b.pot) {
    earn(b.pot);
    pop(onScreen(p.x + 17), p.y - 34, 'Gold pot! +' + b.pot, '#ffc928');
    sfx.chime();
  }
  b.pot = null;
}

/** The part of a mover that hurts. The sweep hits a standing Red Eye and flies over a ducking one (its middle is 3px
    left of w.x); the roller's is its body, not the tips of its spikes. */
function moverBox(w) {
  if (w.big) return { x: w.x - 30, y: GY - w.h, w: 64, h: w.h };
  if (w.sweep) return { x: w.x - 3 - w.w / 2, y: GY - w.y - w.h / 2, w: w.w, h: w.h };
  if (w.run) return { x: w.x - w.w / 2, y: GY - w.h, w: w.w, h: w.h };
  return { x: w.x - w.r + 6, y: GY - 2 * w.r + 8, w: 2 * w.r - 12, h: 2 * w.r - 8 };
}

/** One frame of a mover (the big wave, the sweep, the roller or a runner). Sword and stars clang off the roller and
    the runners. */
function stepMover(w, pb, swing, blade) {
  if (w.warn > 0) {
    w.warn--;
    if (w.big)
      w.h = w.top * (1 - w.warn / MAD_WARN); // the wave rises behind the boss
    else if (w.warn === 0) {
      if (w.sweep) {
        if (w.sword) {
          B.raise = 0;
          B.sw = 16; // Fang swings his sword
        }
        sfx.whoosh();
      } else if (w.run) setOff(w);
      else {
        w.vx = -w.speed;
        sfx.roar();
      }
    } else if (w.roll && w.warn % 16 === 0) sfx.rumble();
    return;
  }
  if (w.swing) swingHands(w);
  else w.x += w.vx;
  w.life--;
  if (w.big) {
    if (w.x < -60) w.life = 0;
  } else if (w.sweep || w.run) {
    if (w.x < (w.sweep ? -55 - w.w / 2 : -80)) w.life = 0; // (-80 for a sweep of the usual width)
    if (w.run && LOOKS[w.look].trail && B.tick % 5 === 0) dust(w.x, GY, LOOKS[w.look].trail);
  } else {
    w.spin += w.vx / w.r;
    if (B.tick % 5 === 0) dust(w.x, GY, 2);
    if (w.vx < 0 && w.x <= 10 + w.r) {
      // bounces off the wall at the far end
      w.x = 10 + w.r;
      w.vx = w.speed;
      shake = Math.max(shake, 10);
      dust(w.x - 20, GY, 12);
      sfx.thud();
    } else if (w.vx > 0 && w.x >= w.home) {
      // home again: uncurls
      w.life = 0;
      poof(B, w.x, w.r);
      return;
    }
  }
  const box = moverBox(w);
  if (w.roll || w.run) {
    const clang = (x, y) => {
      pop(x, y - 24, 'Clang!', '#dfe6ea');
      sparkle(x, y);
      sfx.clang();
    };
    for (const st of stars)
      if (st.life > 0 && hit({ x: st.x - 8, y: st.y - 8, w: 16, h: 16 }, box)) {
        st.life = 0;
        clang(st.x, st.y);
      }
    if (swing && !w.cl && hit(blade, box)) clang(w.x, box.y + box.h / 2);
    w.cl = swing && hit(blade, box); // one clang per swing
  }
  const one = w.one || w; // the runners share one
  if (!one.hurt && !w.rest && p.inv <= 0 && !p.dead && hit(pb, box)) {
    hurt(w);
    one.hurt = true; // a mad move costs at most 1 heart
  }
}

/** The boss during its mad move: rears up while the move plays out, then goes straight back to its place ('recover',
    which can't be hit). For a stomp (Rex Stomp, Thunder Clap) it rears up higher just before each runner sets off,
    then slams its head down as it goes. Shapeshifter's acting head goes to its HEAD_STAGE spot for Three-Head Rush; as
    another cobra (b.as) he stays at his place, and when the move is over he poofs back (endChange, boss.js). */
function madStep(b, rest) {
  if (b.cfg.heads && !b.as) {
    const s = HEAD_STAGE[b.head]; // the acting head goes to its spot too, like the other two
    b.hx += (s.x - b.hx) * 0.12;
    b.hy += (s.y - b.hy) * 0.12;
  } else {
    const next = Math.min(...waves.filter(w => w.slam && w.warn > 0).map(w => w.warn));
    if (next <= 6) b.hy += (GY - 50 - b.hy) * 0.5;
    else if (next <= 22) b.hy += (rest - 80 - b.hy) * 0.15;
    else b.hy += (rest - 26 - b.hy) * 0.1;
  }
  const busy = PARTS[MAD[b.move].part].busy;
  if (--b.t <= 0 && !(busy && busy() && b.t > -300)) {
    if (b.as) {
      endChange(b);
      return;
    }
    b.st = 'recover'; // no free hit: back to its place, then its next attack
    b.t = 40;
    b.to = b.hx;
  }
}
/** Dazed: head down on the ground, can be hit (step.js treats it like 'stuck'), then back up. Used after the
    burrow's burst (then it dives back down its hole). Mad moves don't daze the boss any more. */
function dazedStep(b) {
  b.hx += (b.dazeTo - b.hx) * 0.12;
  b.hy += (GY - 34 - b.hy) * 0.25;
  if (--b.t > 0) return;
  if (b.hole != null) {
    b.st = 'redive';
    b.t = 26;
  } else {
    b.st = 'recover';
    b.t = 40;
    b.to = Math.min(700, b.hx + 260);
  }
}

/* ---------- ground spots ----------
   A spot is on the ground unless it has its own y: a Fire Snake's flame burns on the log the snake is on. */
/** The part of a zone that can hurt right now (it shoots up over 6 frames once the warning ends). */
function zoneBox(z) {
  const k = Math.min(1, Math.max(0, (z.t - z.warn) / 6));
  return { x: z.x - z.w / 2, y: (z.y ?? GY) - z.h * k, w: z.w, h: z.h * k }; // z.y: a Fire Snake's flame on a log
}
/** The moment a zone goes off, or a runner sets off, at x: shake, dust, sparks, bits flying up and a sound, as its
    look says (LOOKS). */
function erupt(look, x) {
  const L = LOOKS[look];
  if (L.shake) shake = Math.max(shake, L.shake);
  if (L.dust) dust(x, GY, L.dust);
  if (L.spark) sparkle(x, GY - 10);
  if (L.bits)
    for (let i = 0; i < 10; i++)
      parts.push({
        x: x + rnd(-20, 20),
        y: GY - 8,
        vx: rnd(-3, 3),
        vy: rnd(-6, -2),
        g: 0.35,
        life: 30,
        max: 30,
        r: rnd(2, 5),
        c: L.bits[i % 3],
      });
  if (L.sound) sfx[L.sound]();
}
/** One frame of every zone: count up, erupt, hurt Red Eye if he's in it, then sink back and go. */
function stepZones(pb) {
  for (const z of zones) {
    z.t++;
    const up = z.t - z.warn;
    if (up === 0) {
      erupt(z.kind, z.x);
      if (z.coins) potCoins(z.x, z.coins);
    }
    if (up >= 0 && up < z.act && p.inv <= 0 && !p.dead && hit(pb, zoneBox(z))) hurt({ x: z.x });
  }
  zones = zones.filter(z => z.t < z.warn + z.act + 14); // 14 more frames to sink back into the ground
}
