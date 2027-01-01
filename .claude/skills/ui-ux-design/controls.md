# Controls

**Keyboard**

| Action | Keys |
|---|---|
| Run | ← / → or A / D |
| Jump | Space, ↑ or W |
| Sneak | ↓ or S |
| Sword | Z or J |
| Star | X or K |
| Thunder | C or L |
| Clones | V |

The designer saw Red Eye run on with no key held (December 31, 2026). The cause we could reproduce: a Mac never sends the keyup of a key let go while Cmd is down. So letting go of Cmd lets go of every key, and a key that's still held comes back with its next repeat.

**Touch** (redesigned November 2026 because the iPad was much harder than the keyboard; the measurements are in the `touch-controls` pull request)
- **Each pad is one touch area** (`PADS`, `leftKeys`, `rightKeys` and `syncThumbs` in `js/main.js`). There are no dead spots: a thumb anywhere in a pad works a button. Sliding onto another button takes over without lifting the thumb.
- **Left pad, like a d-pad:** Left and Right on top, Sneak below. Which side of the pad the thumb is on picks Left or Right, with a narrow "don't run" strip in the middle. Pulling the thumb down to the Sneak row adds Sneak. So sliding along the arrows never sneaks, and one thumb can **sneak-walk** (down and to one side).
- **Right pad:** Clones, Super, Star, Sword and Jump (the biggest). The nearest button wins. **Between Sword and Jump does both**, an air attack with one thumb.
- **Touch is a little more forgiving** (`touchAssist`, set by the last input): Red Eye can still jump 10 frames after running off an edge (keyboard: 7), and an early Jump is remembered for 12 frames before landing (keyboard: 8). The level model uses the keyboard numbers.
- The buttons sit 24px above the bottom edge (the iPad's swipe-home strip), are see-through so snakes behind them stay visible, and only show while playing.
- Icon sizes use `calc(var(--s)*.44)`, not percentages, which made them tiny on iPad.

**Game controller** (Bluetooth Xbox or PlayStation pads on the iPad, through the Gamepad API; `pollPad()` in `js/main.js`, read once per frame)

| Action | Xbox | PlayStation |
|---|---|---|
| Run, sneak | Left stick or d-pad (down = sneak) | same |
| Jump | A (or d-pad up) | Cross |
| Sword | X | Square |
| Star | B | Circle |
| Thunder Strike | Y | Triangle |
| Shadow Clones | LB or RB | L1 or R1 |
| Pause; pick on menus | Start (A also picks) | Options (Cross also picks) |

On the title screen the d-pad (not the stick) steps through the open secret levels' buttons (stacked in `.nests`) and off again. A, Enter and Space start The Snake Nest from the champion screen (designer, December 24, 2026) and The Fire Nest from The Snake Nest's win screen; on both the d-pad hops to "Back to the start" (`otherButtons()`). On short landscape screens that win card goes two columns (`.go.fire`).

Using a controller hides the touch buttons; touching the screen brings them back. `tests/ui.spec.mjs` tests the controller with a pretend one.
