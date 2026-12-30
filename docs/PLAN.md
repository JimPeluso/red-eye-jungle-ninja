# What's next

Plans agreed with Dad and the designer, in the order they'll be built. Each phase is its own branch and pull request: the designer tries it on the iPad, and it merges only on Dad's go. When a phase merges, move it to [HISTORY.md](HISTORY.md) and update the notes it changed. Add new plans here.

## On the list

- **World 2, part 3** (Ninja City, Levels 36-39, Shapeshifter moves to Level 40). Parts 1 and 2 are built: Level 31, then 32 Glow (Lantern Street), 33 Slime (The Sewers), 34 Puff (Smoky Rooftops), 35 Luna (Moon Tower), and Shapeshifter on Level 36. The designer picked part 3 on December 17, 2026. Each level is its own place with its own boss and mad move; mark new moves `w2: true` and add the bosses at the end of `BOSSES`:
  - Level 36: **Gizmo**, the Robo Cobra, a shiny metal robot cobra. **Laser Sweep**: a red laser flies at you, duck.
  - Level 37: **Gong**, the Bell Cobra, an old temple with a giant bell. **Gong Blast**: a big sound wave flies at you, duck.
  - Level 38: **Tick-Tock**, the Clock Cobra, a giant clock tower. **Clock Hands**: huge clock hands swing low, duck.
  - Level 39: **Boo**, the Ghost Cobra, a spooky see-through cobra. **Ghost Snakes**: ghost snakes slither at you, jump them.
  - Shapeshifter's level ends on Level 40.

- **The Fire Nest** (the designer's idea and name, December 24, 2026): a second secret level like The Snake Nest, outside `LEVELS`, with its own button, where every snake is a Fire Snake. Beating The Snake Nest unlocks it, and Red Eye gets the Fire Sword for free there, so every snake can grow and fly (his picks). Ready to build.
- **Nightfall's iPad frame-rate check** (Dusk, Level 15). It merged without one. Serve the game, open `http://<laptop-ip>:8000/?mad=15&fps` on the iPad, and read "lowest in the dark". If it's choppy, a cheaper way to draw the dark is described in `drawNight`'s comment (`js/draw-mad.js`).
- **His own snake idea** ("option 4" in the first interview, never described). Ask him about it when snakes come up.
