import * as Three from "three";

// Pre: the catalog has loaded the Macon map. Post: the Landing uses its surveyed footprints and guide numbers.
export function prepareLanding(data) {
  // Occupied spaces follow the painted parking rows. The drive lanes remain open.
  data.parked = [
    [-518.7, 413.5, 1, "#963e31"],
    [-518.7, 419, 1, "#dacfb9"],
    [-518.7, 435.6, 1, "#566571"],
    [-492.7, 403.7, 0, "#c5c3bb"],
    [-484.4, 403.7, 0, "#566571"],
    [-460, 405.7, 0, "#933933"],
    [-460.3, 431.5, 1, "#e0dfd4"],
    [-460.3, 437, 1, "#34495a"],
    [-475.4, 461.3, 0, "#7b3133"],
    [-480.9, 461.3, 0, "#4e5d5e"],
    [-466.3, 506.7, 0, "#303038"],
    [-381.2, 507.3, 0, "#8f8b83"],
  ];
  for (const [x, z, across] of data.parked) {
    const w = across ? 4.38 : 1.96,
      d = across ? 1.96 : 4.38;
    data.barriers.rect(x - w / 2, z - d / 2, w, d);
  }
  const properties = new Map([
    [1250, ["TownePlace Suites by Marriott", 13.9, null]],
    [1251, ["Mercer Landing West Retail", 6.1, null]],
    [1252, ["Mercer Landing East Retail", 6.1, null]],
    [1253, ["Amici", 6.8, null]],
    [1330, ["Mercer Landing I Parking Deck", 14.2, null]],
    [1331, ["Mercer Landing II Parking Deck", 14.6, null]],
    [1332, ["Lofts at Mercer Landing II", 14.6, 117]],
    [1336, ["Lofts at Mercer Landing", 15.6, 112]],
  ]);
  for (const building of data.buildings) {
    const property = properties.get(building.key);
    if (!property) continue;
    const [name, h, number] = property;
    Object.assign(building, { name, h, landingCustom: true });
    if (number) Object.assign(building, { number, group: "Housing" });
  }
  // The August 2026 campus guide lists five active businesses. The other bays remain visible.
  data.shops.push(
    [119, "Amici", -444, 440.3, 0, "#941f2d"],
    [120, "AT&T", -440, 472.2, Math.PI, "#087dad"],
    [121, "Insomnia Cookies", -446, 472.1, Math.PI, "#49336c"],
    [122, "Osaka Hibachi & Sushi", -452, 472.0, Math.PI, "#963f33"],
    [123, "Papa Johns Pizza", -487, 470.89, Math.PI, "#2c6a47"],
  );
}

// Pre: macon footprint with at least three vertices. Post: closes the exact outline at its model height.
function roof(scene, building, color) {
  const ring = building.rings[0];
  const points = [];
  for (let i = 0; i < ring.length; i += 2) {
    points.push(new Three.Vector2(ring[i], -ring[i + 1]));
  }
  const cap = new Three.Mesh(
    new Three.ShapeGeometry(new Three.Shape(points)),
    new Three.MeshStandardMaterial({ color, side: Three.DoubleSide }),
  );
  cap.rotation.x = -Math.PI / 2;
  cap.position.y = building.h;
  cap.receiveShadow = true;
  scene.add(cap);
}

// Pre: one mapped perimeter. Post: returns wall lengths and the outward orientation at each segment.
function walls(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i += 2) {
    const next = (i + 2) % ring.length;
    area += ring[i] * ring[next + 1] - ring[next] * ring[i + 1];
  }
  const orientation = Math.sign(area);
  const segments = [];
  for (let i = 0; i < ring.length; i += 2) {
    const next = (i + 2) % ring.length;
    const x = ring[i];
    const z = ring[i + 1];
    const dx = ring[next] - x;
    const dz = ring[next + 1] - z;
    const width = Math.hypot(dx, dz);
    if (width < 0.04) continue;
    const angle = Math.atan2(orientation * dz, -orientation * dx);
    segments.push({ x: x + dx / 2, z: z + dz / 2, width, angle });
  }
  return segments;
}

// Pre: an outward-facing wall and an instance writer. Post: places an oriented piece relative to the wall center.
function panel(put, wall, color, across, y, forward, width, height, depth) {
  const { x, z, angle } = wall;
  put(
    "box",
    color,
    x + Math.cos(angle) * across + Math.sin(angle) * forward,
    y,
    z - Math.sin(angle) * across + Math.cos(angle) * forward,
    width,
    height,
    depth,
    angle,
  );
}

// Pre: a facade position with clear space for glazing. Post: adds a framed sash or full-length glazed opening.
function glazing(put, wall, across, y, width, height, color = "#426271") {
  panel(
    put,
    wall,
    "#444644",
    across,
    y,
    0.15,
    width + 0.19,
    height + 0.18,
    0.14,
  );
  panel(put, wall, color, across, y, 0.234, width, height, 0.05);
  panel(
    put,
    wall,
    "#919493",
    across,
    y - height * 0.14,
    0.266,
    width,
    0.07,
    0.04,
  );
}

// Pre: an upper-floor door facing a courtyard or street. Post: adds a projecting balcony, guard and divided doors.
function balcony(put, wall, across, y, width) {
  glazing(put, wall, across, y - 0.12, width * 0.79, 2.3, "#435966");
  panel(put, wall, "#8e8982", across, y - 1.33, 0.68, width + 0.15, 0.2, 1.3);
  panel(put, wall, "#474a49", across, y - 0.3, 1.35, width, 0.07, 0.07);
  panel(put, wall, "#545b5a", across, y - 1.14, 1.35, width, 0.055, 0.06);
  for (let picket = -width * 0.44; picket <= width * 0.48; picket += 0.42) {
    panel(
      put,
      wall,
      "#535959",
      across + picket,
      y - 0.72,
      1.35,
      0.036,
      0.84,
      0.052,
    );
  }
  for (const edge of [-width / 2, width / 2]) {
    panel(put, wall, "#474a49", across + edge, y - 0.3, 0.76, 0.06, 0.07, 1.22);
    for (const depth of [0.43, 0.84, 1.27]) {
      panel(
        put,
        wall,
        "#535959",
        across + edge,
        y - 0.72,
        depth,
        0.04,
        0.84,
        0.05,
      );
    }
  }
}

// Pre: one mapped residential building or hotel. Post: models four floors, alternating masonry and metal bays.
function lodging(scene, put, building) {
  const { h, key } = building;
  const hotel = key === 1250;
  const landingTwo = key === 1332;
  const brick = hotel ? "#9d5848" : "#9c5a48";
  const cladding = hotel ? "#d6d4cc" : "#aaa9a1";
  roof(scene, building, "#66655e");
  for (const wall of walls(building.rings[0])) {
    const { width, x, z } = wall;
    const glassEntry = key === 1336 && x > -364 && x < -347 && z < 399;
    panel(put, wall, brick, 0, h / 2, 0, width + 0.04, h, 0.23);
    panel(put, wall, "#bcb3a5", 0, 0.22, 0.09, width, 0.44, 0.14);
    panel(put, wall, "#6e6c62", 0, h + 0.11, 0.04, width + 0.15, 0.26, 0.35);
    if (width < 1.65 || glassEntry) continue;
    const columns = Math.max(1, Math.floor(width / (hotel ? 3.35 : 3.1)));
    const span = width / columns;
    for (let index = 0; index < columns; index++) {
      const across = (index + 0.5) * span - width / 2;
      const metal = hotel ? index % 7 >= 4 : index % 5 === 2 || width < 3.1;
      if (metal) {
        panel(
          put,
          wall,
          cladding,
          across,
          h * 0.55,
          0.119,
          span - 0.09,
          h * 0.9,
          0.05,
        );
        for (let y = 1.05; y < h; y += 1.4) {
          panel(
            put,
            wall,
            "#898a81",
            across,
            y,
            0.151,
            span - 0.12,
            0.025,
            0.022,
          );
        }
      }
      // Upper loft balconies repeat across the projecting bays, especially on Phase II.
      for (let floor = 0; floor < 4; floor++) {
        const y = 1.85 + (floor * (h - 0.9)) / 4;
        if (
          !hotel &&
          floor &&
          (landingTwo ? index % 3 !== 0 || columns === 1 : metal && width > 3.6)
        ) {
          balcony(put, wall, across, y, Math.min(span - 0.22, 2.64));
        } else {
          const width = Math.min(span * 0.74, hotel ? 1.73 : 2.18);
          glazing(put, wall, across, y, width, hotel ? 1.59 : 1.98);
          if (!hotel)
            panel(put, wall, "#8d8f80", across, y, 0.27, 0.057, 1.98, 0.06);
        }
      }
    }
  }
  // Two screened equipment banks leave the visible portion of the roof uncluttered.
  for (const [x, z] of hotel
    ? [
        [-539, 413],
        [-539, 457],
      ]
    : key === 1336
      ? [
          [-376, 404],
          [-320, 420],
        ]
      : [
          [-283, 412],
          [-218, 412],
        ]) {
    put("box", "#83837b", x, h + 0.57, z, 4.8, 1.12, 3.2);
    put("box", "#6f746f", x, h + 1.15, z, 4.25, 0.085, 2.82);
  }
}

// Pre: the housing and hotel shells exist. Post: adds separate residential access, HR doors and the hotel canopy.
function lodgingEntrances(scene, put, plaque) {
  // The glass bridge landing fills the central recess on Landing I's street elevation.
  const bridge = { x: -355, z: 393.9, angle: Math.PI };
  panel(put, bridge, "#c1b7a8", 0, 6.65, 0.08, 10.8, 12.9, 0.48);
  for (let bay = -4.35; bay < 5; bay += 1.45) {
    for (const y of [2.0, 5.57, 8.12, 10.73]) {
      panel(
        put,
        bridge,
        y < 4 ? "#394d54" : "#52707c",
        bay,
        y,
        0.39,
        1.35,
        y < 4 ? 3.37 : 2.4,
        0.1,
      );
    }
  }
  // Exposed mullions above the glass doors and a projecting two-story stone frame.
  for (const side of [-1, 1]) {
    panel(put, bridge, "#d6c8a8", side * 5.28, 7.32, 0.72, 0.52, 14.26, 0.81);
    panel(put, bridge, "#4d6368", side * 0.75, 1.55, 0.6, 1.44, 2.63, 0.16);
    panel(put, bridge, "#eee4d0", side * 0.19, 1.38, 0.76, 0.07, 0.59, 0.07);
  }
  panel(put, bridge, "#d6c8a8", 0, 14.53, 0.72, 11.14, 0.45, 0.8);
  for (const y of [3.95, 9.41, 11.97])
    panel(put, bridge, "#474d50", 0, y, 0.52, 10.3, 0.19, 0.23);
  // The bridge deck meets the paired doors at y=6.1; the sidewalk has separate access below.
  panel(put, bridge, "#3e4445", 0, 6.1, 0.51, 10.8, 0.13, 0.16);
  for (const across of [-0.75, 0.75]) {
    panel(put, bridge, "#374c55", across, 7.32, 0.57, 1.44, 2.38, 0.11);
    panel(
      put,
      bridge,
      "#b4b9af",
      across * 0.35,
      7.18,
      0.65,
      0.075,
      0.38,
      0.055,
    );
  }
  panel(put, bridge, "#525753", 0, 8.56, 0.61, 3.16, 0.12, 0.15);
  plaque(scene, "LOFTS", -355, 12.84, 393.34, Math.PI, 6.1, 1.35, "#343d40");
  const hr = { x: -368, z: 393.22, angle: Math.PI };
  glazing(put, hr, 0, 1.4, 2.7, 2.68, "#29434a");
  panel(put, hr, "#424548", 0, 3.23, 0.91, 4.8, 0.16, 1.68);
  plaque(
    scene,
    "Mercer Human Resources",
    -368,
    3.56,
    392.76,
    Math.PI,
    4.6,
    0.58,
    "#3b3835",
  );

  const second = { x: -257, z: 397.18, angle: Math.PI };
  panel(put, second, "#4a4c4b", 0, 3.36, 1.26, 7.2, 0.31, 2.46);
  panel(put, second, "#474a48", 0, 1.4, 0.11, 4.8, 2.8, 0.27);
  for (const across of [-1.5, 0, 1.5]) {
    panel(put, second, "#455e69", across, 1.47, 0.27, 1.39, 2.77, 0.11);
  }
  plaque(
    scene,
    "Lofts at Mercer Landing II",
    -257,
    4.14,
    395.96,
    Math.PI,
    8.1,
    0.86,
    "#3e3f3a",
  );

  // The guide puts Advancement and Alumni on the Canton Street side and Communications on the inner wing.
  for (const [x, z, angle, name] of [
    [-398.89, 414.8, -Math.PI / 2, "University Advancement"],
    [-399.25, 432, -Math.PI / 2, "Alumni Engagement"],
    [-355.2, 440.27, Math.PI, "Marketing Communications"],
  ]) {
    const office = { x, z, angle };
    panel(put, office, "#cec5b3", 0, 1.48, 0.26, 3.4, 2.96, 0.56);
    for (const side of [-1, 1]) {
      panel(put, office, "#395668", side * 0.73, 1.41, 0.59, 1.34, 2.75, 0.17);
      panel(put, office, "#e8c988", side * 0.16, 1.22, 0.71, 0.05, 0.34, 0.08);
    }
    panel(put, office, "#484f53", 0, 3.01, 1.28, 5.38, 0.2, 2.18);
    plaque(
      scene,
      name,
      x + Math.sin(angle) * 2.4,
      3.31,
      z + Math.cos(angle) * 2.4,
      angle,
      5.38,
      0.68,
    );
  }
  const hotel = { x: -529.6, z: 439.4, angle: Math.PI / 2 };
  panel(put, hotel, "#342f2d", 0, 3.73, 4.7, 13.5, 0.54, 9.3);
  panel(put, hotel, "#a05e4d", 0, 4.14, 4.7, 13.6, 0.44, 9.25);
  for (const across of [-5.9, 5.9]) {
    panel(put, hotel, "#8c513f", across, 1.84, 8.45, 0.94, 3.68, 0.94);
    panel(put, hotel, "#c6b8a2", across, 0.32, 8.45, 1.05, 0.64, 1.05);
  }
  glazing(put, hotel, 0, 1.52, 4.35, 2.84);
  plaque(
    scene,
    "TownePlace Suites Marriott",
    -520.14,
    4.2,
    439.4,
    Math.PI / 2,
    10.2,
    0.87,
    "#903746",
  );
}

// Pre: one surveyed garage footprint. Post: adds open levels, structural piers and a marked roof deck.
function garage(scene, put, building, mapName) {
  const { x, z, h } = building;
  roof(scene, building, "#6c6965");
  const decks = 5;
  for (const wall of walls(building.rings[0])) {
    const { width } = wall;
    const bays = Math.max(1, Math.round(width / 6.3));
    for (let level = 0; level < decks; level++) {
      const y = (level * h) / decks;
      panel(put, wall, "#716e64", 0, y + 0.59, 0, width + 0.05, 1.18, 0.32);
      panel(put, wall, "#a6a096", 0, y + 1.14, 0.17, width, 0.15, 0.38);
      for (let bay = 0; bay <= bays; bay++) {
        const across = (bay * width) / bays - width / 2;
        panel(
          put,
          wall,
          bay % 3 ? "#a8a196" : "#965f4d",
          across,
          y + 1.48,
          0.04,
          0.56,
          2.96,
          0.6,
        );
      }
      // The recess stays dark behind the open structural bays.
      panel(put, wall, "#3c3a34", 0, y + 1.79, -0.86, width - 0.2, 2.08, 0.1);
    }
    panel(put, wall, "#a69f94", 0, h + 0.47, 0.06, width + 0.1, 0.94, 0.35);
  }
  const span = building.key === 1330 ? 28 : 44;
  for (const side of [-1, 1]) {
    for (let stripe = -span / 2; stripe <= span / 2; stripe += 2.7) {
      put(
        "box",
        "#ddd5bc",
        x + stripe,
        h + 0.015,
        z + (building.rz - 4.1) * side,
        0.11,
        0.026,
        5.4,
      );
    }
  }
  const entry =
    building.key === 1330
      ? { x: -399.1, z: 459.2, angle: -Math.PI / 2 }
      : { x: -209, z: 499.4, angle: Math.PI / 2 };
  panel(put, entry, "#3c3a36", 0, 1.31, 0.51, 8.1, 2.62, 0.24);
  panel(put, entry, "#946e5c", 0, 2.8, 0.62, 8.7, 0.32, 0.5);
  mapName(
    scene,
    "Resident Parking",
    entry.x + Math.sin(entry.angle) * 0.86,
    2.91,
    entry.z,
    entry.angle,
    4.8,
    0.53,
    "#434344",
  );
}

// Pre: a retail footprint and its catalog storefronts. Post: models the masonry shell and parking-facing tenants.
function retail(scene, put, plaque, building, shops) {
  const { key, h } = building;
  const amici = key === 1253;
  const west = key === 1251;
  roof(scene, building, amici ? "#766c61" : "#696a66");
  for (const wall of walls(building.rings[0])) {
    const { width, angle } = wall;
    panel(put, wall, "#985f4f", 0, 1.92, 0, width + 0.06, 3.84, 0.3);
    panel(
      put,
      wall,
      amici ? "#915c49" : "#bcbdb7",
      0,
      h - (h - 3.84) / 2,
      0.08,
      width + 0.06,
      h - 3.84,
      0.36,
    );
    panel(put, wall, "#51534f", 0, h + 0.01, 0.12, width + 0.13, 0.25, 0.52);
    panel(put, wall, "#b5a696", 0, 0.24, 0.08, width, 0.48, 0.26);
    // The fascia is made of standing-seam panels with capped ends.
    if (!amici) {
      for (let seam = -width / 2 + 0.8; seam < width / 2; seam += 0.9) {
        panel(
          put,
          wall,
          "#a5a7a2",
          seam,
          (h + 3.84) / 2,
          0.27,
          0.035,
          h - 3.84,
          0.04,
        );
      }
    }
    if (amici && width > 6) {
      const bays = Math.floor(width / 2.68);
      for (let bay = 0; bay < bays; bay++) {
        const center = ((bay + 0.5) * width) / bays - width / 2;
        glazing(put, wall, center, 1.82, 2.17, 2.82);
      }
      panel(put, wall, "#3d423d", 0, 3.49, 0.62, width - 0.4, 0.17, 1.32);
    }
    if (!amici && Math.sin(angle) < -0.85) {
      panel(put, wall, "#687270", 4.5, 1.56, 0.19, 2.3, 2.04, 0.17);
    }
  }

  let bays;
  if (amici) {
    bays = shops
      .filter(([number]) => number === 119)
      .map((shop) => [...shop, 12.5]);
  } else if (west) {
    bays = shops
      .filter(([number]) => number === 123)
      .map((shop) => [...shop, 11.2]);
    bays.push([null, "", -475.5, 471.04, Math.PI, "#46433f", 10.4]);
  } else {
    bays = shops
      .filter(([number]) => number >= 120 && number <= 122)
      .map((shop) => [...shop, 5.45]);
    bays.push([null, "", -458.1, 472.17, Math.PI, "#46433f", 5.45]);
  }

  for (const [number, name, x, z, angle, color, width] of bays) {
    const wall = { x, z, angle };
    panel(put, wall, "#394e55", 0, 1.75, 0.1, width - 0.43, 3.04, 0.2);
    panel(put, wall, "#c9c0af", 0, 0.25, 0.2, width, 0.22, 0.25);
    for (const fraction of [-0.48, -0.32, -0.15, 0, 0.15, 0.32, 0.48]) {
      panel(
        put,
        wall,
        "#676b63",
        fraction * width,
        1.75,
        0.27,
        0.065,
        3.02,
        0.09,
      );
    }
    panel(put, wall, "#6f746a", 0, 2.62, 0.28, width - 0.46, 0.09, 0.09);
    for (const handle of [-0.14, 0.14]) {
      panel(put, wall, "#c1b79e", handle, 1.33, 0.31, 0.065, 0.32, 0.1);
    }
    panel(
      put,
      wall,
      number ? color : "#53544f",
      0,
      3.56,
      0.94,
      width - 0.15,
      0.22,
      1.58,
    );
    if (!number) continue;
    const sign = number === 119 ? "AMICI  •  PIZZA  •  WINGS" : name;
    plaque(
      scene,
      sign,
      x + Math.sin(angle) * 0.38,
      4.58,
      z + Math.cos(angle) * 0.38,
      angle,
      width - 0.58,
      0.88,
      color,
    );
  }
}

// Pre: Amici is rendered with a flat roof. Post: furnishes the Bear Bar roof terrace and its steel guard.
function amiciTerrace(put) {
  const height = 6.8;
  for (const side of [-1, 1]) {
    const x = -444 + side * 6.8;
    const z = 425.33 + side * 14;
    put("box", "#383e3e", x, height + 1.19, 425.33, 0.1, 0.11, 27.8);
    put("box", "#383e3e", -444, height + 1.19, z, 13.78, 0.11, 0.1);
    for (let distance = -12.3; distance < 13; distance += 0.85) {
      put(
        "box",
        "#525955",
        x,
        height + 0.67,
        425.33 + distance,
        0.06,
        1.04,
        0.08,
      );
    }
    for (let distance = -6.2; distance < 6.4; distance += 0.83) {
      put(
        "box",
        "#525955",
        -444 + distance,
        height + 0.67,
        z,
        0.08,
        1.04,
        0.06,
      );
    }
  }
  put("box", "#805244", -445, height + 1.39, 416, 11.8, 2.78, 6.75);
  put("box", "#4d504d", -445, height + 2.81, 416, 12.12, 0.17, 7.05);
  put(
    "box",
    "#c4af89",
    -444.5,
    height + 2.75,
    431.0,
    11.6,
    0.13,
    10.8,
    0,
    0.055,
  );
  for (const [x, z] of [
    [-449.8, 426],
    [-439.2, 426],
    [-449.8, 436],
    [-439.2, 436],
  ]) {
    put("box", "#454b46", x, height + 1.42, z, 0.12, 2.84, 0.12);
  }
  for (const [x, z] of [
    [-446, 423],
    [-441, 424],
    [-446, 429],
    [-441, 429],
    [-445, 436],
    [-440, 435],
  ]) {
    put("pole", "#474946", x, height + 0.49, z, 0.12, 0.98, 0.12);
    put("pole", "#a39276", x, height + 0.99, z, 1.13, 0.1, 1.13);
    for (const side of [-1, 1]) {
      put(
        "box",
        "#5e4a42",
        x + 0.76 * side,
        height + 0.42,
        z,
        0.48,
        0.17,
        0.53,
      );
      put("box", "#5e4a42", x + 1.0 * side, height + 0.68, z, 0.08, 0.57, 0.53);
    }
  }
}

// Pre: marked parking space in the Landing lots. Post: models a parked sedan with dark glass and inset wheels.
function parkedCar(put, x, z, across, color) {
  const angle = across ? Math.PI / 2 : 0;
  // Pre: local offsets and positive dimensions. Post: queues an oriented vehicle part.
  function part(shape, paint, side, y, along, w, h, d, roll = 0) {
    put(
      shape,
      paint,
      x + side * Math.cos(angle) + along * Math.sin(angle),
      y,
      z + along * Math.cos(angle) - side * Math.sin(angle),
      w,
      h,
      d,
      angle,
      roll,
    );
  }
  part("box", "#242932", 0, 0.32, 0, 1.78, 0.24, 4.08);
  part("box", color, 0, 0.66, 0, 1.91, 0.58, 4.34);
  part("box", "#334956", 0, 1.17, -0.14, 1.72, 0.57, 2.66);
  part("box", color, 0, 1.49, -0.14, 1.77, 0.13, 2.55);
  for (const side of [-1, 1]) {
    part("box", color, side * 0.85, 1.18, -0.25, 0.1, 0.6, 0.14);
    part("box", color, side * 0.99, 1.06, 0.89, 0.23, 0.16, 0.22);
    for (const end of [-1, 1]) {
      part(
        "box",
        end > 0 ? "#ffefc6" : "#ad3328",
        side * 0.63,
        0.73,
        end * 2.181,
        0.51,
        0.2,
        0.07,
      );
      part(
        "pole",
        "#272931",
        side * 0.9,
        0.36,
        end * 1.38,
        0.71,
        0.24,
        0.71,
        Math.PI / 2,
      );
      part(
        "pole",
        "#bab9b1",
        side * 1.03,
        0.36,
        end * 1.38,
        0.42,
        0.06,
        0.42,
        Math.PI / 2,
      );
    }
  }
}

// Pre: the model footprint data has been prepared. Post: adds all custom Landing facades and street fixtures.
export function landing(scene, put, plaque, data) {
  for (const building of data.buildings) {
    if (!building.landingCustom) continue;
    if (building.key === 1330 || building.key === 1331) {
      garage(scene, put, building, plaque);
    } else if (building.key === 1250 || building.key >= 1332) {
      lodging(scene, put, building);
    } else {
      retail(scene, put, plaque, building, data.shops);
    }
  }
  lodgingEntrances(scene, put, plaque);
  amiciTerrace(put);
  for (const car of data.parked) parkedCar(put, ...car);
  // Shade trees and hedges in the first lofts' courtyard.
  for (const [x, z] of [
    [-367, 422],
    [-363, 428],
    [-346, 421],
    [-341, 432],
  ]) {
    put("pole", "#775642", x, 2.3, z, 0.36, 4.6, 0.36);
    put("leaf", "#55893c", x, 5, z, 6.25, 5, 5.97);
    put("leaf", "#7ba447", x + 0.46, 6.57, z, 5, 4.3, 5.55);
    for (let i = 0; i < 10; i++)
      put(
        "leaf",
        "#5c7738",
        x + 1.7 * Math.cos(i * 0.628),
        0.56,
        z + 1.7 * Math.sin(i * 0.628),
        1.76,
        1.23,
        1.71,
      );
  }
  // Square curbed islands organize surface parking without narrowing circulation aisles.
  for (const [x, z, width, depth] of [
    [-508, 421, 3.7, 7.3],
    [-473, 421, 3.7, 8.6],
    [-466, 444, 4.6, 4.5],
    [-433.1, 446, 4.3, 3.8],
    [-521, 465, 4.9, 6.8],
    [-455, 506, 6, 2.7],
    [-392, 443, 6, 3.9],
    [-345, 454, 5.8, 4.4],
    [-252, 447, 7.3, 4.8],
  ]) {
    put("box", "#b1a594", x, 0.14, z, width, 0.28, depth);
    put("box", "#756d50", x, 0.28, z, width - 0.41, 0.12, depth - 0.42);
    put("pole", "#76533a", x, 1.46, z, 0.15, 2.71, 0.15);
    put("leaf", "#618043", x, 3.06, z, 2.5, 2.75, 2.48);
    put("leaf", "#8c9d52", x + 0.33, 3.51, z + 0.36, 1.58, 2.05, 1.56);
  }
  // Parking lights sit in islands and perimeter verges.
  for (const [x, z] of [
    [-507, 429],
    [-467, 404],
    [-463, 450],
    [-520, 469],
    [-430, 487],
    [-298, 449],
    [-206, 494],
  ]) {
    put("box", "#555553", x, 0.15, z, 0.54, 0.3, 0.54);
    put("pole", "#4c514e", x, 3.12, z, 0.13, 6, 0.13);
    put("box", "#4f5551", x, 6.15, z, 0.91, 0.12, 0.26);
  }
}

// Pre: a canvas whose units are world meters. Post: fills a closed lot outline with asphalt and edge curb.
function pavement(ctx, points, color, edge) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.0;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
}

// Pre: start point, count, and row angle. Post: marks individual parking bays on the ground texture.
function stalls(ctx, x, z, count, angle, accessible = false) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(angle);
  ctx.lineWidth = 0.17;
  ctx.strokeStyle = "#e2d9be";
  for (let index = 0; index <= count; index++) {
    ctx.beginPath();
    ctx.moveTo(index * 2.77, 0);
    ctx.lineTo(index * 2.77, 5.35);
    ctx.stroke();
  }
  if (accessible) {
    ctx.fillStyle = "#456c8e";
    ctx.fillRect(0.2, 0.2, 2.35, 4.88);
    ctx.strokeStyle = "#f1ead4";
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.arc(1.27, 2.87, 0.52, 0, Math.PI * 1.66);
    ctx.moveTo(1.23, 1.65);
    ctx.lineTo(1.38, 2.66);
    ctx.lineTo(1.94, 2.67);
    ctx.lineTo(2.1, 3.17);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1.22, 1.38, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = "#f1ead4";
    ctx.fill();
  }
  ctx.restore();
}

// Pre: a north-up drawing surface. Post: marks both carriageways of Mercer University Drive along the lofts.
function universityDrive(ctx, map) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  for (const [side, axis] of [
    [
      -1,
      [
        [-566, 362.24],
        [-537.7, 361.7],
        [-409.6, 365.1],
        [-339.6, 366.1],
        [-268.9, 368],
        [-243, 366.4],
        [-217.4, 363.7],
        [-191.2, 358.9],
        [-162.8, 351.4],
      ],
    ],
    [
      1,
      [
        [-566, 373.94],
        [-480.1, 376.3],
        [-409.5, 377.6],
        [-276.8, 380.5],
        [-238.8, 380.2],
        [-205.3, 375.4],
        [-184.7, 371.3],
        [-164.3, 365.2],
      ],
    ],
  ]) {
    // Pre: centerline with a lateral offset. Post: strokes a lane, edge or dashed divider.
    function stripe(offset, width, color, dash = []) {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const [x, z] of axis) ctx.lineTo(x, z + offset);
      ctx.stroke();
    }
    stripe(0, 9.25, "#cac2ae");
    stripe(0, 8.55, map ? "#fffbf1" : "#555459");
    if (!map) {
      stripe(0, 0.185, "#f4ecdd", [3.2, 6.8]);
      stripe(side * 3.97, 0.18, "#fff6e1");
      stripe(-side * 3.97, 0.2, "#edb632");
    }
  }
  ctx.fillStyle = map ? "#fffaf0" : "#555459";
  ctx.fillRect(-415, 358, 11.4, 27);
  ctx.fillRect(-483.3, 377, 6.6, 23);
  if (!map) {
    ctx.fillStyle = "#efe6d3";
    for (let i = 0; i < 14; i++)
      ctx.fillRect(-401, 361.22 + 1.45 * i, 4.1, 0.55);
  }
  ctx.restore();
}

// Pre: the world surface is already painted. Post: adds the shop forecourt, hotel loop and loft approaches.
export function landingGround(ctx, map) {
  ctx.save();
  universityDrive(ctx, map);
  const asphalt = map ? "#d5ccba" : "#66665f";
  const edge = map ? "#eae1ca" : "#b8ab97";
  const walk = map ? "#fff3dc" : "#c5b5a0";
  pavement(
    ctx,
    [
      [-552, 394],
      [-482, 394],
      [-481, 379],
      [-476, 379],
      [-476, 395],
      [-431, 396],
      [-425, 402],
      [-425, 453],
      [-414, 453],
      [-414, 463],
      [-426, 463],
      [-427, 508],
      [-434, 513],
      [-500, 512],
      [-505, 505],
      [-552, 508],
      [-558, 500],
      [-558, 468],
      [-554, 451],
    ],
    asphalt,
    edge,
  );
  pavement(
    ctx,
    [
      [-406, 445],
      [-398, 445],
      [-393, 450],
      [-361, 450],
      [-355, 445],
      [-329, 446],
      [-329, 451],
      [-348, 451],
      [-350, 457],
      [-351, 521],
      [-360, 523],
      [-404, 522],
    ],
    asphalt,
    edge,
  );
  pavement(
    ctx,
    [
      [-231, 443],
      [-203, 443],
      [-203, 454],
      [-205, 519],
      [-266, 521],
      [-266, 477],
      [-230, 477],
    ],
    asphalt,
    edge,
  );
  // The storefront-side concrete apron and continuous Mercer University Drive sidewalks link the parcels.
  ctx.lineCap = "butt";
  ctx.strokeStyle = walk;
  for (const [x, z, u, v, width] of [
    [-495, 469, -435, 470, 3.1],
    [-452, 441, -436, 441, 2.2],
    [-414, 390, -308, 392.0, 3.5],
    [-403, 391, -403, 451, 3.1],
    [-369, 391, -369, 395, 4.9],
    [-403, 414.8, -398, 414.8, 4.2],
    [-403, 432, -398, 432, 4.2],
    [-355.2, 416, -355.2, 440.5, 3.1],
    [-355, 426, -334, 426, 3],
    [-257, 392, -257, 399, 5.2],
    [-301, 393, -204, 391.5, 2.6],
    [-439, 390, -550, 388, 2.45],
    [-520, 398, -520, 463, 2.1],
  ]) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, z);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  if (!map) {
    for (const row of [
      [-516, 404, 14, Math.PI / 2, true],
      [-501, 401, 12, Math.PI / 2],
      [-471, 403, 18, Math.PI / 2],
      [-463, 445, 10, Math.PI * 1.5],
      [-440, 464, 19, Math.PI, true],
      [-488, 504, 15, 0],
      [-546, 486, 12, 0],
      [-530, 478, 8, Math.PI / 2, true],
      [-349, 510, 16, Math.PI * 1.5],
      [-206.5, 456, 14, Math.PI / 2],
    ])
      stalls(ctx, ...row);
    // A short zebra crossing carries the retail walk through the drive aisle.
    ctx.fillStyle = "#e1d9c7";
    for (let stripe = 0; stripe < 7; stripe++)
      ctx.fillRect(-433.4, 451.8 + stripe * 0.7, 6.2, 0.36);
  }
  ctx.restore();
}
