# Mercer Simulator

[Explore the Macon campus](https://devbot6.github.io/MercerUniSim/) in a WebGL 2 browser.

Walk with WASD or the arrows. Hold Shift to run, use Space to jump, drag to look and scroll to zoom. Q and E turn the camera. Touch controls appear on mobile. Press **M** to filter places by category or search by name, map number or Greek letters. Select a place name for instant travel or choose **Walk** for a route with orange markers. Press **V** for the aerial view and **L** to toggle nearby place labels. The sun button cycles through day, sunset and night.

## Scope

This unofficial student project models outdoor spaces on and around Mercer's undergraduate campus. It includes the Historic Quad, Cruz Plaza, athletics, housing, the Village and the lofts. The former Connell Student Center site is empty and fenced. Use the Off campus section of the map to visit two separate scenes for Coleman Hill Park and the Benjy Griffith Family Recreation Complex. Return by selecting a main campus location. The rest of downtown Macon is outside this release.

The directory has 159 main campus entries including 15 individually labeled Greek houses. Shared venues such as Hawkins Arena use their host building's exterior. The main campus is largely flat. Architecture, heights, landscaping, some small footprints, business positions and entrances are approximations. Routes are for the game and may cross lawns. Use [the university map](https://www.mercer.edu/wp-content/uploads/2021/01/mercer-macon-campus-map.pdf) for a real visit.

## Development

Use Node 22.12 or later. Run `npm ci` and `npm run dev`. Run `npm run build` to create the static site in `dist`. With Chrome installed, run `npm test` to check arrivals, walking routes, search and mobile navigation. Pushing to main publishes the build to GitHub Pages.

- `public/mercer.json` contains local map coordinates in meters. East is positive X and south is positive Z. The origin is 32.8291, -83.6493.
- `world.js` builds the ground, collision boundaries, buildings and vegetation. Numeric keys identify footprints in this snapshot.
- `directory.js` links map keys to guide numbers and shared entrances.
- `architecture.js`, `landmarks.js`, `athletics.js`, `village.js`, `grounds.js`, `insets.js` and `signs.js` build campus scenery.
- `directions.js` computes walking routes on a two-meter grid.
- `map.js` provides destinations and navigation. `player.js` handles movement. `main.js` owns the render loop.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The adapted [map database](public/mercer.json) is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Prepared using the supplied Campus Toolkit by Stanford Simulator contributors, with [MIT notice](TOOLKIT-LICENSE). Campus names and layout were checked against [Mercer's campus map](https://www.mercer.edu/wp-content/uploads/2021/01/mercer-macon-campus-map.pdf).

Visual references include [Greek Village](https://gallery.mercer.edu/Gallery/Buildings/Macon/Greek-Village/i-HvbVqV9), [Cruz Plaza](https://den.mercer.edu/mercer-to-dedicate-cruz-plaza/), [Tarver Library](https://libraries.mercer.edu/index.php/university-libraries/tarver-library/) and [Mercer Law](https://law.mercer.edu/about/).

Inspired by [Stanford Simulator](https://stanfordsimulator.com/), [ECU Simulator](https://ecusimulator.live/) and the [campus simulator directory](https://stanfordsimulator.com/world/). Made with Three.js, Vite and Outfit. This project is independent of Mercer University.
