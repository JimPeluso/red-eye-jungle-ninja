# Mad moves

- **Mad moves** (`js/mad.js`): a boss with a `mad` field gets mad at phase 2. A banner names the move ("Moss is mad! Vine Grab!"), the move comes straight away, then every 3rd attack. The designer picked one for every boss (November 28, 2026), and every boss a level uses has its move now. The last seven came with Levels 24–30 (December 11, 2026). In level order:

| Boss | `mad` | Move | Warning | Dodge |
|---|---|---|---|---|
| Moss (1) | `vines` | **Vine Grab** | leaves rustle on two patches, one under Red Eye | step off the leaves |
| Thunder (2) | `lightning` | **Lightning Call** | three circles crackle and glow | step out of the circles (it can't be jumped) |
| Tide (3) | `tide` | **Tidal Wave** | water rises behind Tide | jump it (60px tall: about 10 frames of slack) |
| Ember (4) | `fire` | **Fire Rain** | four shadows grow on the ground, one after another | stay out of the shadows |
| Shadow (5) | `rocks` | **Cave-in** | five shadows grow, one after another | stay out of the shadows |
| Venom (6) | `fog` | **Poison Fog** | a purple cloud forms in front of Venom and a dashed line shows its height | duck (Sneak) |
| Magma (7) | `lava` | **Lava Geysers** | three spots glow and bubble, then bulge | step off them (150px tall: a jump can't clear them) |
| Bog (8) | `mud` | **Mud Wave** | a wave of mud rises behind Bog | jump it (about 10 frames of timing slack) |
| Storm (9) | `twister` | **Twister** | a little tornado grows out of the ground in front of Storm | jump it (about 10 frames of slack) |
| Master Fang (10) | `slash` | **Fang Slash** | he raises his sword, a purple crescent forms and a dashed line shows its height | duck (Sneak) |
| Dune (12) | `sand` | **Sandstorm** | a sand cloud forms, with a dashed line; it flies fast | duck (Sneak) |
| Rex (11) | `stomp` | **Rex Stomp** | the ground cracks, glows and bulges in front of Rex; he rears up, then stomps, three times | jump all three waves of earth (about 17 frames of slack each) |
| Crystal (13) | `crystals` | **Crystal Rain** | shadows ringed in crystal light, closer together than Cave-in | stay out of the shadows |
| Bolt (14) | `clap` | **Thunder Clap** | sparks crackle on a glowing ring in front of Bolt; he rears up, then slams down and lightning strikes, twice | jump both rings of lightning (about 17 frames of slack each) |
| Dusk (15) | `nightfall` | **Nightfall** | night falls: the screen goes dark (Red Eye's glow and Dusk's head still show) and fireflies fly from Red Eye to two safe spots, which light up | stand in the fireflies' light (the shadow thorns are taller than a jump) |
| Splash (16) | `geysers` | **Geysers** | ripples spread on three wide spots, then they bulge | step off them (150px tall) |
| Spore (17) | `mushrooms` | **Mushroom Pop** | the ground bulges and wobbles, cracks and puffs spores; a red cap peeks out | step off it (130px tall: no standing jump gets through) |
| Nightshade (18) | `shadows` | **Shadow Snakes** | a dark pool spreads in front of Nightshade, with glowing eyes in it | jump the three snakes (about 16 frames of slack each) |
| Goldscale (19) | `coinstorm` | **Coin Storm** | four shadows grow, glinting gold, one after another; then big gold coins drop in | stay out of the shadows; then grab the little coins (below) |
| Inferno (20) | `firewall` | **Fire Wall** | a row of flames rises behind Inferno | jump it (about 9 frames of slack) |
| Cyclone (21) | `clouds` | **Lightning Clouds** | storm clouds gather high over three wide ringed spots, with rain | get out from under them (it can't be jumped) |
| Toxic (22) | `gas` | **Poison Gas** | a green cloud forms, with a dashed line | duck (Sneak) |
| Spike King (23) | `ball` | **Spike Ball** | poof, he curls into a spiky ball that shakes and growls | jump over it, there and back (it hurts at most once) |
| Nova (24) | `meteors` | **Meteor Shower** | six shadows grow, close together | stay out of the shadows |
| Sugar (25) | `choco` | **Chocolate Wave** | a wave of chocolate rises behind Sugar | jump it (about 9 frames of slack) |
| Reef (26) | `sharks` | **Shark Attack** | a fin circles in a pool in front of Reef, twice | jump both sharks (about 15 frames of slack each) |
| Fossil (27) | `bones` | **Bone Spikes** | the ground cracks on three wide spots and bone tips poke out | step off them (150px tall) |
| Barnacle (28) | `cannons` | **Cannonballs** | five shadows grow, one after another | stay out of the shadows |
| Stinger (29) | `bees` | **Bee Swarm** | a swarm gathers in front of Stinger, with a dashed line | duck (Sneak) |
| Dragon Cobra (30) | `copycat` | **Copycat**, then his own `venomrain`, **Venom Rain** | the copied move's own; Venom Rain: seven shadows, close together | the copied move's own; Venom Rain: stay out of the shadows |
| Neon (31) | `firecrackers` | **Firecracker Run** | firecrackers fizz in front of Neon, four times | jump all four |
| Glow (32) | `lanterndrop` | **Lantern Drop** | four shadows grow, slowly, one after another; glowing paper lanterns fall | stay out of the shadows |
| Slime (33) | `slimegeysers` | **Slime Geysers** | three spots bubble with green slime | step off them (150px tall) |
| Puff (34) | `smokebombs` | **Smoke Bombs** | six small shadows, close together and quick; the bombs land with a poof of smoke | stay out of the shadows |
| Luna (35) | `moonbeams` | **Moonbeams** | three pale circles glow on the ground | get out of the circles (the beams reach the sky) |
| Gizmo (36) | `lasersweep` | **Laser Sweep** | a red laser charges at Gizmo's eye; thin and the fastest sweep | duck (a well-timed jump also clears it) |
| Gong (37) | `gongblast` | **Gong Blast** | a big round sound wave forms; the slowest sweep | duck until it has passed (too tall to jump) |
| Tick-Tock (38) | `clockhands` | **Clock Hands** | huge hands drop in from above; the minute hand swings across, then the hour hand swings back | stay ducked for both swings |
| Boo (39) | `ghostsnakes` | **Ghost Snakes** | a mist pool with eyes in it | jump all four (a standing jump clears one from 10 to 114px away) |
| Shapeshifter (the last level) | `trio` | **Three-Head Rush** | each head glows in turn, red, blue, then gold, with a little runner growing under it | jump all three |

**Copycat** (the Dragon Cobra). His `MAD` entry has `copies: true` and `own: 'venomrain'` instead of a part. `nextMove(b)` picks each mad move: a copied one, then Venom Rain, then another copied one. He copies every move in `COPIES` once, in a random order, before any comes back. `COPIES` fills itself in from `MAD`, so a new boss's move is copied too; Coin Storm and World 2's moves (`w2: true`) are left out, because the gold pot is Goldscale's. `b.move` is the move going on now. The banner names it and gives its tip each time ("Dragon Cobra copies / Shark Attack! / Jump both sharks!"), because it's always a different dodge.

**The gold pot** (Coin Storm; Dad's rule): each big coin bursts into 2 little coins, and the ones Red Eye grabs go into a pot shown in the HUD (`B.pot`, "3/10"), not into his coins. The pot is paid out when Goldscale is beaten ("Gold pot! +8"). At most `POT_MAX` (10) coins a fight: once the pot and the coins lying around add up to 10, the big coins leave no more. "Try again" starts a fresh fight with an empty pot. Without this he could farm coins, because a mad move comes back every 3rd attack and "Try again" keeps the coins he has.

**The dark** (Nightfall; Dad's rule: check the frame rate on the real iPad before merging, the same risk that sank the "realistic" art). It's one small canvas (160px wide) with soft holes in it (Red Eye's glow, the boss's head, snakes, the safe spots), stretched over the screen: one image a frame, with no shadows or big gradients (`drawNight`; its comment has the measurements and a cheaper fallback). It falls over 30 frames and lifts over 40, never in a flash.

The banner's third line is the move's `tip`, how to dodge it ("Duck! (Sneak)").

**How a move is built.** Each `MAD` entry is one **part** with its options, plus a **look**:

| Part (`PARTS`) | What happens | Options | Used by |
|---|---|---|---|
| `spots` | ground spots (`zones`) appear around Red Eye, one right under him, warn, then erupt | `n`, `gap`, `w`, `h`, `act`, `stay` | Vine Grab, Lightning Call, Lava Geysers, Geysers, Mushroom Pop, Lightning Clouds, Bone Spikes |
| `drops` | shadows grow one after another, then something drops into each (zones with `sky: true`) | `n`, `gap`, `coins` (little coins each one bursts into, for the gold pot) | Fire Rain, Cave-in, Crystal Rain, Coin Storm, Meteor Shower, Cannonballs, Venom Rain |
| `wave` | a big wave rises behind the boss, then rolls across (`waves`, `big: true`); can't be blocked | `h`, `speed` | Tidal Wave, Mud Wave, Fire Wall, Chocolate Wave |
| `sweep` | something forms in front of the boss, then flies across (`waves`, `sweep: true`) | `y` (70 = head height), `w`, `h` (the hurting box, 50 x 52), `speed`, `sword`, `swing` (a hand on a pendulum, there and back; `speed` unused: `swingHands`) | Fang Slash, Poison Fog, Sandstorm, Poison Gas, Bee Swarm, Laser Sweep, Gong Blast, Clock Hands |
| `roller` | the boss curls into a ball that rolls there and back (`waves`, `roll: true`) | `r`, `speed` | Spike Ball |
| `runners` | things come along the ground from just in front of the boss, one after another, each with its own warning where it sets off (`waves`, `run: true`); sword and stars clang off them | `n`, `every` (frames between them), `w`, `h`, `speed`, `slam` (the boss rears up and stomps as each one goes) | Twister, Rex Stomp, Thunder Clap, Shadow Snakes, Shark Attack, Ghost Snakes |
| `night` | night falls (`B.night`, drawn by `drawNight`), fireflies fly from Red Eye to safe spots, then the ground everywhere else erupts (wide zones with a `night: true` look, drawn over the dark) | `n` (safe spots), `w`, `h`, `warn` (84 frames: longer, because it's dark), `act` | Nightfall |

- A move only lists the options that differ from its part's `def`, plus `sound` (the `sfx` played when it starts).
- `look` names an entry in `LOOKS` (`js/draw-mad.js`): its colours, its drawing and how it lands (shake, dust, bits, sound). The comment above `LOOKS` says what each part's looks need. Sweep looks can also set `wide`, `line` and `trail: false` for the dashed guide line and the trail (`drawSweep`).
- **A new move that reuses a part** is one `MAD` line, a new `LOOKS` entry if it needs a new look, the boss's `mad` field, and a line in the `MOVES` table in `tests/mad.spec.mjs`. If it needs a new kind of dodge, add it to `tests/dodges.mjs`.
- Movers (wave, sweep, roller, runners) are moved by `stepMover`. A move hurts at most once, however many movers it has (the runners share one `one.hurt` flag). `moverBox(w)` is the part that hurts.
- While the Spike King is a ball (`curled()`), the cobra isn't drawn and can't be hit; sword and stars clang off the ball.
- Ember and Shadow still burrow as a normal attack too.

- **Fair-play rules for mad moves** (keep them): at least 45 frames (0.75 s) of warning; one clear way to dodge; 1 heart of damage; no flashing; **no free hit afterwards**: the boss goes straight back to its place (`recover`) and fights on. That last one is Dad's rule (November 29, 2026); before that the boss lay dazed after its move and could be hit. `tests/mad.spec.mjs` checks the warning, the dodge, and that swinging the sword right at the boss's head does nothing until its next attack.
