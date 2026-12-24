# Shapeshifter

The giant three-headed cobra, last boss of World 2 and of the game. The name, the egg, the baby running off to Ninja City, "he turns into other snakes" and "he hides" are all the designer's (December 12, 2026), so don't change them without asking. The code is in `js/boss.js` (search for "Shapeshifter"), with a comment above each part.

## Where he comes from

The Dragon Cobra's finish goes on into the egg scene (`EGG` has the timings, `eggStep` runs it, `drawEgg` in `js/draw-boss-extras.js` draws it): an egg drops, shakes, hatches a baby with the same three head colours, and the baby runs off. Then the "World 1 beaten" screen.

## Three heads, one at a time

- `B.head` is the head that's attacking, and `B.hx`/`B.hy` are its position, so `step.js`'s hit rules work as for any boss. The other two can't hurt or be hurt.
- Red lunges, blue spits, gold slams (`heads` in `js/bosses.js`). A head glows in its own colour for at least 45 frames before it attacks.
- **Only the red head's lunge leaves a head to hit** (wind-up, strike, `stuck`), like the lunge of every other boss. After the blue head's spit or the gold head's slam the head goes back up to its spot (`endAttack` in `js/boss.js`: `recover`, not hittable, no free hit), as every other boss goes back to fighting. (Until December 18, 2026 all three ended 'stuck'; Dad saw the blue head spit and then drop injured at once, and called it a glitch.) The red head comes up 60% of the time (`RED_ODDS`), like a lunge for other bosses, and never three times in a row.
- All three must stay on an iPad's screen (x 50 to 713), 90px apart or more, clear of the two logs, with their necks joined to the one body at `HEAD_ROOT`. The first version had two heads off the screen and necks floating like balloons, and the tests didn't notice: **look at the picture** after any change here.
- His mad move is Three-Head Rush ([mad-moves.md](mad-moves.md)).

## His two tricks

The first comes at three quarters health, then one every `TRICK_EVERY` (3) attacks: change, hide, change, hide, never two in a row.

| Trick | What happens | How to beat it |
|---|---|---|
| **Change** (`poofin`, `mad`, `poofout`) | Smoke, then he's one of World 1's cobras (`B.as`) and does its mad move once. A different one each time, from `COPIES` | Dodge that move; the banner says how. He can't be hit until he changes back |
| **Hide** (`hide`) | He's gone, and five lanterns and chimneys stand on the roof (`B.props`). One is fake: it wiggles and blinks snake eyes about once a second | Hit the fake one: he pops out dizzy and the hit counts. A real one only goes "Clang!" or puffs |

If nobody finds him within `HIDE_TIME` (420 frames, 7 s), he bursts out of the fake one after 54 frames of warning, then goes back to his place with no free hit.

All the words are in `TRICK_WORDS`. His health is 115: 200 made the fight 4.5 minutes, 140 about 3 with all three heads hittable, and with only the red lunge hittable 115 keeps it at about 3 (a bot that hits every window after 30 frames: 275 s, as before). `tests/tricks.spec.mjs` checks the tricks.
