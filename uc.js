// Pre: University Center uses the mapped edge toward Cruz Plaza.
// Post: returns local axes and dimensions shared by the stairs, facade, and walking surface.
export function ucSpec() {
  const dx = 20.8;
  const dz = 17.7;
  const length = Math.hypot(dx, dz);
  const ux = dx / length;
  const uz = dz / length;
  return {
    x: -155.3,
    z: -113.25,
    ux,
    uz,
    nx: uz,
    nz: -ux,
    angle: -Math.atan2(uz, ux),
    stepsPerFlight: 12,
    tread: 0.42,
    riser: 0.17,
    middleDepth: 1.9,
    footDepth: 17,
    stairWidth: 15.2,
    landingWidth: 26,
  };
}

// Pre: local offsets measured along the facade and outward toward Cruz Plaza.
// Post: returns the projected world position as [x, z].
export function ucPoint(site, along, out) {
  return [
    site.x + along * site.ux + out * site.nx,
    site.z + along * site.uz + out * site.nz,
  ];
}

// Pre: layout dimensions in meters.
// Post: lists the treads and landings from the first riser to the arcade.
function stairSurfaces(site) {
  const surfaces = [];
  let outer = site.footDepth;
  for (let flight = 0; flight < 2; flight++) {
    for (let step = 1; step <= site.stepsPerFlight; step++) {
      const inner = outer - site.tread;
      const height = (flight * site.stepsPerFlight + step) * site.riser;
      surfaces.push({
        inner,
        outer,
        height,
        width: site.stairWidth,
        tread: true,
      });
      outer = inner;
    }
    // The full-width platform lets visitors cross beneath the colonnade.
    const inner = flight === 0 ? outer - site.middleDepth : 0;
    const height = (flight + 1) * site.stepsPerFlight * site.riser;
    const width = flight === 0 ? site.stairWidth : site.landingWidth;
    surfaces.push({ inner, outer, height, width, tread: false });
    outer = inner;
  }
  return surfaces;
}

// Pre: finite world position with the campus ground near y=0.
// Post: gives the top of the visible tread or landing, or zero beyond the stairs.
export function ucHeight(x, z) {
  if (x < -166 || x > -138 || z < -132 || z > -104) return 0;
  const site = ucSpec();
  const dx = x - site.x;
  const dz = z - site.z;
  const along = dx * site.ux + dz * site.uz;
  const out = dx * site.nx + dz * site.nz;
  if (
    out < 0 ||
    out > site.footDepth ||
    Math.abs(along) > site.landingWidth / 2
  )
    return 0;
  // Each riser adds its height at the same boundary used by the rendered tread.
  const intoStairs = site.footDepth - out;
  const flightDepth = site.stepsPerFlight * site.tread;
  const secondFlight = flightDepth + site.middleDepth;
  if (intoStairs >= secondFlight + flightDepth)
    return site.stepsPerFlight * 2 * site.riser;
  if (Math.abs(along) > site.stairWidth / 2) return 0;
  if (intoStairs < flightDepth)
    return (Math.floor(intoStairs / site.tread) + 1) * site.riser;
  if (intoStairs < secondFlight) return site.stepsPerFlight * site.riser;
  return (
    (site.stepsPerFlight +
      Math.floor((intoStairs - secondFlight) / site.tread) +
      1) *
    site.riser
  );
}

// Pre: a campus obstacle path. Post: guards the raised terrace, retaining wings and four handrails.
export function ucBarriers(path) {
  const site = ucSpec(),
    halfWidth = site.stairWidth / 2,
    wing = site.landingWidth / 2;
  const top =
    site.footDepth - 2 * site.stepsPerFlight * site.tread - site.middleDepth;
  // Pre: limits in the stair frame. Post: appends a closed strip to the shared collision outline.
  function strip(a, b, near, far) {
    path.moveTo(...ucPoint(site, a, near));
    path.lineTo(...ucPoint(site, a, far));
    path.lineTo(...ucPoint(site, b, far));
    path.lineTo(...ucPoint(site, b, near));
    path.closePath();
  }
  for (const side of [-1, 1]) {
    const edge = side * (halfWidth + 0.15),
      middle = (side * halfWidth) / 3;
    strip(edge - 0.34, edge + 0.34, top - 0.4, site.footDepth + 0.4);
    strip(middle - 0.08, middle + 0.08, top - 0.4, site.footDepth + 0.4);
    strip(side * wing - 0.29, side * wing + 0.29, 0, top);
    strip(
      Math.min(side * halfWidth, side * wing),
      Math.max(side * halfWidth, side * wing),
      top - 0.55,
      top,
    );
  }
}

// Pre: campus world uses the mapped University Center footprint.
// Post: gives unobstructed route points from Cruz Plaza to the upper doors.
export function ucAccess() {
  const site = ucSpec();
  return {
    entrance: ucPoint(site, 0, 1.8),
    foot: ucPoint(site, 0, site.footDepth + 0.5),
    approach: ucPoint(site, 0, site.footDepth + 4),
  };
}

// Pre: a static primitive writer and a rectangular element in local stair coordinates.
// Post: submits the element at the corresponding width, height, and depth in the world.
function stairBox(put, site, color, along, y, out, width, height, depth) {
  const [x, z] = ucPoint(site, along, out);
  put("box", color, x, y, z, width, height, depth, site.angle);
}

// Pre: rail endpoints are on the same line extending out from the facade.
// Post: submits the sloped or level steel bar between the endpoints.
function railBar(put, site, along, from, to, thickness) {
  const depth = to[0] - from[0];
  const rise = to[1] - from[1];
  const [x, z] = ucPoint(site, along, (from[0] + to[0]) / 2);
  put(
    "box",
    "#333839",
    x,
    (from[1] + to[1]) / 2,
    z,
    Math.hypot(depth, rise),
    thickness,
    thickness,
    -Math.atan2(site.nz, site.nx),
    Math.atan2(rise, depth),
  );
}

// Pre: stair surfaces are in uphill order, with two flights and a landing in between.
// Post: installs outside guarding and handrails dividing the climb into three lanes.
function stairRails(put, site, surfaces) {
  const lower = surfaces[0];
  const middle = surfaces[site.stepsPerFlight];
  const upper = surfaces.at(-1);
  const stations = [
    [upper.outer - 0.6, upper.height],
    [upper.outer, upper.height],
    [middle.inner, middle.height],
    [middle.outer, middle.height],
    [lower.outer, lower.height],
    [lower.outer + 0.6, lower.height],
  ];
  const edge = site.stairWidth / 2 + 0.15;
  const middleLane = site.stairWidth / 6;
  for (const along of [-edge, -middleLane, middleLane, edge]) {
    const outside = Math.abs(along) > site.stairWidth / 2;
    for (let section = 1; section < stations.length; section++) {
      const [nearOut, nearY] = stations[section - 1];
      const [farOut, farY] = stations[section];
      railBar(
        put,
        site,
        along,
        [nearOut, nearY + 0.97],
        [farOut, farY + 0.97],
        0.067,
      );
      if (outside)
        railBar(
          put,
          site,
          along,
          [nearOut, nearY + 0.15],
          [farOut, farY + 0.15],
          0.035,
        );
      const spans = Math.ceil((farOut - nearOut) / (outside ? 0.92 : 1.85));
      for (let span = 0; span < spans; span++) {
        const progress = span / spans;
        const out = nearOut + (farOut - nearOut) * progress;
        const y = nearY + (farY - nearY) * progress;
        stairBox(
          put,
          site,
          "#383b3b",
          along,
          y + 0.43,
          out,
          0.062,
          1.08,
          0.062,
        );
        if (outside && section > 1 && section < 5) {
          const nextOut = out + (farOut - nearOut) / spans;
          const nextY = y + (farY - nearY) / spans;
          railBar(
            put,
            site,
            along,
            [out, y + 0.16],
            [nextOut, nextY + 0.92],
            0.034,
          );
          railBar(
            put,
            site,
            along,
            [out, y + 0.92],
            [nextOut, nextY + 0.16],
            0.034,
          );
        }
      }
    }
    const [out, y] = stations.at(-1);
    stairBox(put, site, "#383b3b", along, y + 0.43, out, 0.062, 1.08, 0.062);
  }
}

// Pre: static geometry writer for the Macon campus.
// Post: builds both concrete flights, their intermediate landing, brick retaining walls and entry terrace.
export function ucStaircase(put, site) {
  const surfaces = stairSurfaces(site);
  const upper = surfaces.at(-1);
  const stone = "#a9a398";
  const brown = "#865240";
  stairBox(
    put,
    site,
    "#a66c52",
    0,
    0.02,
    site.footDepth + 2.1,
    site.stairWidth + 2,
    0.04,
    4.2,
  );
  for (const { inner, outer, height, width, tread } of surfaces) {
    const center = (inner + outer) / 2;
    stairBox(
      put,
      site,
      tread ? stone : brown,
      0,
      height / 2,
      center,
      width,
      height,
      outer - inner,
    );
    stairBox(
      put,
      site,
      "#c4bbab",
      0,
      height - 0.032,
      tread ? outer - 0.045 : center,
      width + 0.04,
      0.064,
      tread ? 0.091 : outer - inner,
    );
    if (inner === 0) continue;
    // Stepped brick cheeks follow each flight without covering the concrete noses.
    for (const side of [-1, 1]) {
      const along = side * (width / 2 + 0.33);
      stairBox(
        put,
        site,
        brown,
        along,
        height / 2,
        center,
        0.66,
        height,
        outer - inner,
      );
      stairBox(
        put,
        site,
        "#c1b29e",
        along,
        height - 0.035,
        center,
        0.72,
        0.07,
        outer - inner,
      );
    }
  }
  for (const side of [-1, 1]) {
    const wing = (site.landingWidth - site.stairWidth) / 2;
    const center = (side * (site.stairWidth + wing)) / 2;
    stairBox(
      put,
      site,
      brown,
      center,
      upper.height + 0.28,
      upper.outer - 0.28,
      wing,
      0.56,
      0.56,
    );
    stairBox(
      put,
      site,
      "#c1b29e",
      center,
      upper.height + 0.6,
      upper.outer - 0.28,
      wing + 0.14,
      0.12,
      0.72,
    );
    stairBox(
      put,
      site,
      brown,
      side * (site.landingWidth / 2 - 0.27),
      upper.height + 0.28,
      upper.outer / 2,
      0.54,
      0.56,
      upper.outer,
    );
    stairBox(
      put,
      site,
      "#c1b29e",
      side * (site.landingWidth / 2 - 0.27),
      upper.height + 0.6,
      upper.outer / 2,
      0.65,
      0.12,
      upper.outer,
    );
  }
  stairRails(put, site, surfaces);
}
