# Notes for working on this code

Plain JavaScript modules, Three.js 0.160 and Vite. No framework. Contributions come from an API in a separate repository. `README.md` has the commands. Run `npm run lint && npm test && npm run build` after a change.

## Where things are

| Folder                                               | Role                                                                                      |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `src/main.js`, `src/route.js`                        | Reads the address, then shows the start screen or loads an island                         |
| `src/island.js`, `src/loop.js`                       | Island start-up and the frame loop. Imported only when needed, as it brings in Three.js   |
| `src/dev/`, `dev/fake-api.js`                        | Test years, pasted data and a stand-in API. Development only                              |
| `src/state.js`                                       | One shared, mutable `state` object. Modules read and write it directly                    |
| `src/data/`                                          | Fetching, error messages, test years, JSON parser, thresholds, streaks and landmark rules |
| `src/world/layout.js`                                | Grid, town positions, river and other fixed geography                                     |
| `src/world/geography.js`                             | Coastline, roads, streets and civic plots                                                 |
| `src/world/grow-island.js`                           | Runs the steps in `src/world/build/` in order                                             |
| `src/world/building-models.js`, `landmark-models.js` | What gets built                                                                           |
| `src/world/palette.js`                               | Colours                                                                                   |
| `src/render/`                                        | Scene, light, block material, water, particles, street detail                             |
| `src/shaders/`                                       | GLSL, imported with Vite's `?raw`                                                         |
| `src/view/`                                          | Camera framing, street walking, view and light modes                                      |
| `src/ui/`                                            | Start screen, calendar, readout, labels, tooltips and event handlers (`controls.js`)      |
| `src/export/`                                        | Pictures, the 27-second story and video                                                   |

## Building an island

`growIsland()` creates a `build` object and passes it through each step: mountains, landmark ground, a plot for every day, streets, timing, ground, furniture, day objects, landmarks. Every step calls:

`build.addBox(x, y, z, width, height, depth, colour, time, kind, shade)`

- `y` is the bottom; `x` and `z` are the centre. `time` is the day index at which the box lands.
- `kind`: 0 plain, 0.3 sways, 0.45 floodlit at night, 1 grass block, 2 water, 2.3 foam, 3 window, 3.4 lamp, 4 gold, 5 ground body that rises from below.
- `build.dataTag` is stored with each box: `100 * (month + 1) + 10 * (quarter + 1) + bin + 1`, plus 2000 for ground. Shaders decode it for the heatmap and highlighting.

All boxes become one InstancedMesh. Time is the uniform `uT`, in days, so scrubbing never rebuilds geometry.

### Short names you will meet

- Day records: `date`, `n` count, `sum` running total, `run` current streak, `best` best streak, `act` active days, `top` best count so far, `bin` size class 0-4, `stage` civilisation stage, `q` quarter 0-3.
- Plots in `state.sites`: `x`, `z` centre, `y` ground, `w` width, `f` side facing the street, `top` roof height.
- `u` runs down the default view and `v` to its right. `terrain.k` is the island size: 0.72, 0.86 or 1.
- Shader varyings: `vK` kind, `vH` data tag, `vId` random per box, `vUp` distance below the top, `vDn` distance above the bottom, `vP` position, `vF` normal.

## Rules worth keeping

- Deterministic: use `hash()` and `noise()`, never `Math.random()`.
- The count decides the object: 0 open land, 1-3 trees, 4-9 house, 10-19 large building, 20+ tower. `thresholdScale` shifts these for very busy or very quiet years.
- Building height shows the day's count. Everything else varies by date.
- Tooltips (`src/ui/describe.js`) say when something is only scenery.

## Checking a layout change

Call `islandStats()` in the console. `missing` is the number of days without a plot and should be 0. Try every entry under Share and data > Test years.

## Gotchas

- Moving between the start screen and an island is a normal page load, so there is no router and nothing to tear down.
- Keep imports of `src/dev/`, `sample-year.js` and `github-year.js` behind `import.meta.env.DEV`, so they stay out of the production build.
- `public/island.svg` is the start screen's island. It is generated: run `npm run island-svg` after changing how islands look, and never edit it by hand.
- Modules import each other in circles (for example the timeline and the camera). This is safe because those imports are only used inside functions. Do not call across modules at the top level.
- `render/block-material.js` edits Three.js shader chunks. Lighting and chunks change in later Three.js versions, so check it visually if you upgrade.

## Known gaps

- `/{username}/{year}` is sent with status 404 on GitHub Pages, so link previews may not appear.
- The calendar has no per-repository data.
- An unfinished year can change layout when it crosses a size threshold or a quarter reaches a new stage.
- The video uses the window's shape, not a fixed 16:9.
- 60 frames per second was reported on one computer. Phones are not measured.
