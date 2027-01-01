# Palettes

### Palettes (`js/palettes.js`)

`PALS.<name>` has these fields:

| Field | What it colours |
|---|---|
| `sky` | Gradient, 4 stops |
| `sun` | `'r,g,b'` |
| `sunA` | Sun opacity |
| `hA` | Distant hills |
| `tB`, `tC` | Back and front trees |
| `hC` | Near hills |
| `can` | Canopy |
| `vine` | Vines |
| `lip` | Grass edge, 3 shades |
| `dirt` | Ground |
| `log` | Logs |
| `mist` | Haze |

Flags:
- `dark`: dark level, so Red Eye gets a glow
- `water` / `lava` / `clouds`: what's in the pits
- `wcol`: pit liquid colours `[top, bottom, shine]`
- `world`: the world's own scenery instead of trees and vines, by name in `WORLDS` (`js/draw-worlds.js`). Levels 24–30, Ninja City's levels and The Fire Nest have one each; the others are all the jungle's.

Make variants with `Object.assign({}, BASE, {...})`, the way `PALS.sunset`, `PALS.toxic` and the others are built.
