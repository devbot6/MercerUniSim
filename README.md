# Mercer Simulator

[Explore the Macon campus](https://devbot6.github.io/MercerUniSim/) in a WebGL 2 browser.

Walk with WASD or the arrows. Hold Shift to run, use Space to jump, drag to look and scroll to zoom. Q and E turn the camera. Touch controls appear on mobile. Press M to search for a destination and travel there. The sun button cycles through day, sunset and night.

## Scope

This unofficial student project models outdoor spaces on and around Mercer's undergraduate campus. It includes the Historic Quad, Cruz Plaza, athletics, housing, the Village and the lofts. The former Connell Student Center site is empty and fenced. Downtown Macon is outside this release.

The ground is flat. Building heights, exteriors, landscaping, business positions and some walks are artistic approximations. The map is for exploration and does not cover every facility or entrance.

## Development

Use Node 22.12 or later. Run `npm ci` and `npm run dev`. Run `npm run build` to create the static site in `dist`. Pushing to main publishes the build to GitHub Pages.

- `public/mercer.json` contains local map coordinates in meters. East is positive X and south is positive Z. The origin is 32.8291, -83.6493.
- `world.js` builds the ground, collision boundaries, buildings and vegetation. Numeric keys identify footprints in this snapshot.
- `landmarks.js` and `signs.js` contain custom scenery.
- `map.js` provides destinations and navigation. `player.js` handles movement. `main.js` owns the render loop.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The adapted [map database](public/mercer.json) is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Prepared using the supplied Campus Toolkit by Stanford Simulator contributors, with [MIT notice](TOOLKIT-LICENSE). Campus names and layout were checked against [Mercer's campus map](https://www.mercer.edu/wp-content/uploads/2021/01/mercer-macon-campus-map.pdf).

Inspired by [Stanford Simulator](https://stanfordsimulator.com/), [ECU Simulator](https://ecusimulator.live/) and the [campus simulator directory](https://stanfordsimulator.com/world/). Made with Three.js, Vite and Outfit. This project is independent of Mercer University.
