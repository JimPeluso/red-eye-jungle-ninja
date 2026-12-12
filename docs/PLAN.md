# What's next

Plans agreed with Dad and the designer, in the order they'll be built. Each phase is its own branch and pull request: the designer tries it on the iPad, and it merges only on Dad's go. When a phase merges, move it to [HISTORY.md](HISTORY.md) and update the notes it changed. Add new plans here.

## On the list

- **World 2, parts 2 and 3** (Ninja City, Levels 31-40). Part 1 is built (Level 31 and Shapeshifter on Level 32). Parts 2 and 3 add 8 more levels, each with its own boss and mad move, inserted just before the last level (it renumbers to 40); mark new moves `w2: true`. Add them at the end of `BOSSES`.

- **Nightfall's iPad frame-rate check** (Dusk, Level 15). It merged without one. Serve the game, open `http://<laptop-ip>:8000/?mad=15&fps` on the iPad, and read "lowest in the dark". If it's choppy, a cheaper way to draw the dark is described in `drawNight`'s comment (`js/draw-mad.js`).
- **His own snake idea** ("option 4" in the first interview, never described). Ask him about it when snakes come up.
