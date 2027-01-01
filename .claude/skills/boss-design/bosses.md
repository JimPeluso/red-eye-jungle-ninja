# Bosses

### Bosses (`js/bosses.js`)

```js
{ name, sub, pal, hp, minion, atk, mad, col:{o,a,b,h,m,bl}, rider?, spikes?, final?, redEye?, eye?, deco?, duel? }
```

| Field | Meaning |
|---|---|
| `atk` | Any of `'lunge'`, `'slam'`, `'spit'`, `'wave'` (ground shock wave), `'spikes'` (shoots spikes), `'summon'` (calls snakes), `'burrow'` (goes underground; see below) |
| `minion` | Snake kind it summons (0–3) |
| `col` | Colours: `o` outline, `a`/`b` body, `h` highlight, `m` hood markings, `bl` belly |
| `rider` | Master Fang sits on its head (his own hit box, and he shouts "Snakes, attack!") |
| `final` | A big boss: the long finish |
| `ends` | What comes after the finish: `'egg'` (Dragon Cobra: the egg, then "World 1 beaten"), `'game'` (Shapeshifter: "You beat the game!"), or nothing for a normal win |
| `heads` | Shapeshifter's three heads ([shapeshifter.md](shapeshifter.md)) |
| `redEye` / `eye` | Eye colour |
| `spikes` | Spiky look |
| `deco` | What it wears or grows, by name in `BOSS_DECO` (`js/draw-boss-extras.js`): `'alien'`, `'candy'`, `'fins'`, `'dino'`, `'pirate'`, `'bee'`, `'dragon'`, and Ninja City's `'neon'`, `'lanterns'`, `'slime'`, `'smoke'`, `'moon'`, `'robot'`, `'bell'`, `'clock'`, `'ghost'`. An entry's optional `body(b, pts)` draws over the body |

The hood markings are a ring and a diamond. They once looked like a second pair of eyes, so keep them that way.

**Bosses are referenced by index, so never reorder or delete entries. Add new bosses at the end.**

The health below is `hp` in `bosses.js`. The game gives every boss 30% more (`ENEMY_HP`, rounded), so Moss really has 39, Master Fang 104, the Spike King 182 and the Dragon Cobra 208. World 2's bosses go at the end of `BOSSES`, like every new one; it's their **levels** that go in before the last level.

| Index | Boss | Level | Health |
|---|---|---|---|
| 0 | Moss | 1 | 30 |
| 1 | Thunder | 2 | 35 |
| 2 | Tide | 3 | 40 |
| 3 | Ember (also **burrows**) | 4 | 45 |
| 4 | Shadow (the one that **burrows**) | 5 | 50 |
| 11 | Venom | 6 | 60 |
| 8 | Magma | 7 | 55 |
| 9 | Bog | 8 | 60 |
| 10 | Storm | 9 | 65 |
| **5** | **Master Fang on his giant cobra** (`rider`, attacks: lunge, wave, summon) | **10** | **80** |
| 13 | Rex | 11 | 72 |
| 14 | Dune | 12 | 76 |
| 15 | Crystal | 13 | 80 |
| 16 | Bolt | 14 | 85 |
| 17 | Dusk | 15 | 88 |
| 18 | Splash | 16 | 92 |
| 19 | Spore | 17 | 96 |
| 20 | Nightshade | 18 | 100 |
| 21 | Goldscale | 19 | 104 |
| 22 | Inferno | 20 | 108 |
| 23 | Cyclone | 21 | 112 |
| 24 | Toxic | 22 | 116 |
| **7** | **Spike King** (shoots spikes; the final boss until December 2026) | **23** | **140** |
| 25 | Nova | 24 | 120 |
| 26 | Sugar | 25 | 124 |
| 27 | Reef | 26 | 128 |
| 28 | Fossil | 27 | 132 |
| 29 | Barnacle | 28 | 136 |
| 30 | Stinger | 29 | 140 |
| **31** | **Dragon Cobra** (`final`, `ends: 'egg'`, copies the other bosses' mad moves, shoots spikes) | **30** | **160** |
| 32 | Neon | 31 | 165 |
| 34 | Glow, the lantern cobra | 32 | 170 |
| 35 | Slime, the sewer cobra | 33 | 175 |
| 36 | Puff, the smoke cobra | 34 | 180 |
| 37 | Luna, the moon cobra | 35 | 185 |
| 38 | Gizmo, the robo cobra | 36 | 190 |
| 39 | Gong, the bell cobra | 37 | 195 |
| 40 | Tick-Tock, the clock cobra | 38 | 200 |
| 41 | Boo, the ghost cobra (see-through: `drawGhost` in `js/draw-boss.js`, solid while it can be hit) | 39 | 205 |
| **33** | **Shapeshifter** (`final`, `ends: 'game'`, `heads`) | **40, always the last** | **115** |
| 6 | Master Fang sword duel (`duel`) | unused | 100 |
| 12 | Thorn, the castle cobra | unused (Master Fang took Level 10) | 68 |

Boss fight mechanics:
- **No logs in any boss fight** (the designer: the mini-bosses' went on December 11, 2026, Master Fang's and the big bosses' on December 24). They're switched off, not gone: `BOSS_LOGS` in `js/levels.js`. So every mad move must be dodgeable from the ground. Tide's wave was 95px tall, made for hopping on a log, so it came down to 60px.
- Every boss has a **phase 2** below half health: faster, more snakes.
- **The big finish** when a boss is beaten (his request: "make something flashier" than coiling back to its cave). The winning hit throws its head back, its eyes turn to X's and it sways, dizzy, with stars; it topples and crashes onto the ground; its body pops into little fireworks from the tail to the head; the head bursts in the biggest one (one soft flash) with confetti in its colours; then the win screen, 200 frames (3.3 s) after the hit. The final boss gets extra fireworks in the sky and 270 frames. Master Fang flies off his cobra. `KO` in `js/boss.js` has the timings.
- **Burrow** (Ember on Level 4 and Shadow on Level 5; his idea: "cave snake can go underground", then "a snake on Level 4 too"). The sequence:
  1. `dive`: the cobra sinks into the ground.
  2. `under`: a dirt mound, with the cobra's back poking out, chases Red Eye.
  3. `rumble`: it stops under him with a "!" and red eyes in the crack. That's the warning to move.
  4. `burst`: the head erupts out of a hole and hurts him if he's standing on it.
  5. `dazed`: the head lies on the ground with stars, and **can be hit** like `stuck`.
  6. `redive` and `rise`: it sinks back and comes up at its usual spot.

  State lives on `B`: `ug` (underground), `sink` (0 to 1), `mx` (mound x), `hole` (x of the hole). The drawing is `underground()`, `burrowBack()`, `burrowNeck()` and `burrowFront()` in draw-boss.js, which clip the cobra at ground level. While `B.ug` is true there's no neck wall, only a soft wall at x=760. It's always picked as the second attack (so you see it early), then about 35% of the time. To give another boss the attack, add `'burrow'` to its `atk`.
- The **lunge**: the boss rears back (the wind-up, which is the warning), then strikes, then its head stays stuck on the ground (when Red Eye can hit it). Dad asked for it 10% faster, and faster on later levels (December 7, 2026): `lungeFrames(b)` scales the wind-up and the strike from 10% faster on Level 1 to 25% faster on Level 23 (wind-up 41 → 35 frames, 29 → 24 once the boss is mad; strike 14 → 12) and 30% on Level 30 (32, 22 and 11). The stuck time doesn't change.
- The **lunge** counts as a hit with knockback. Its invisible "neck wall" only blocks near ground height and pushes gently (6px per frame). There used to be a bug where the wall dragged and pinned Red Eye during the lunge ("I freeze and get stuck"), so **don't bring back a hard wall**.
- **Boss pop-up text** indexes with `((hp%3)+3)%3`, because health can go negative from multi-damage hits.
