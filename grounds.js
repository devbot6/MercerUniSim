// Pre: north-up canvas in meters. Post: adds walks, gathering areas, parking and plazas.
export function hardscape(c, map) {
  c.save();
  // Parking stripes and curbs are laid out along each block's axis.
  for (const [x, z, w, d, a] of [
    [-139, -268, 42, 72, 0.59],
    [-99, 15, 57, 41, 0.59],
    [221, 9, 83, 51, 0.59],
    [195, 82, 43, 45, 0.59],
    [42, 262, 75, 27, 0.59],
    [-390, 333, 79, 55, 0],
    [-289, -53, 65, 27, -0.69],
    [-317, 33, 65, 45, -0.7],
    [-261, 113, 64, 39, 0.59],
  ]) {
    c.save();
    c.translate(x, z);
    c.rotate(a);
    c.fillStyle = map ? "#d8cfb8" : "#696868";
    c.fillRect(-w / 2, -d / 2, w, d);
    c.strokeStyle = "#e2dbca";
    c.lineWidth = 0.22;
    if (!map)
      for (let i = 3; i < w - 1; i += 3)
        for (let j = 0; j < d - 6; j += 15)
          c.strokeRect(i - w / 2, j - d / 2, 3, 5.6);
    c.restore();
  }
  // A pale stone edge separates the patterned brick from the lawn.
  for (const [x, z, u, v, width] of [
    [55, -227, 96, -288, 4.5],
    [43, -300, 105, -253, 3.3],
    [39, -221, -69, -62, 4],
    [-108, -153, 78, -33, 3.5],
    [14, -140, -135, -32, 4],
    [-44, -154, -11, -139, 3.4],
    [73, -240, 124, -205, 3.2],
    [108, -129, 171, -88, 4],
    [151, -206, 193, -268, 3.6],
    [14, 72, 95, 126, 3.6],
    [-355, 324, -355, 395, 5],
  ]) {
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(u, v);
    c.strokeStyle = "#f2d9b5";
    c.lineWidth = width + 1;
    c.stroke();
    c.strokeStyle = map ? "#fff4db" : "#b66b50";
    c.lineWidth = width;
    c.stroke();
  }
  for (const [x, z, r] of [
    [49, -236, 8],
    [49, -295, 6],
    [18, -321, 7],
    [119, -127, 12],
    [-480, 91, 16],
    [-9, -119, 8],
    [-44, -86, 8],
    [62, -45, 6],
    [-327, 290, 8],
    [-35, 135, 5],
  ]) {
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    c.fillStyle = map ? "#fae2c7" : "#cb8967";
    c.fill();
    c.strokeStyle = "#efd6ad";
    c.lineWidth = 1.5;
    c.stroke();
  }
  c.restore();
}

// Pre: clear ground. Post: creates a stone fountain with concentric water jets.
function fountain(put, x, z, size) {
  put("pole", "#ab7459", x, 0.29, z, size, 0.58, size);
  put("pole", "#faf0d8", x, 0.59, z, size + 0.25, 0.16, size + 0.25);
  put("pole", "#47b9cb", x, 0.69, z, size - 0.46, 0.08, size - 0.46);
  put("pole", "#dbc29a", x, 1.26, z, 1.1, 1.4, 1.1);
  put("pole", "#f8e5ce", x, 2, z, 2.7, 0.3, 2.7);
  put("pole", "#75daef", x, 2.23, z, 2.47, 0.17, 2.47);
  put("spire", "#93dbe4", x, 2.94, z, 0.55, 1.32, 0.55);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    for (let j = 0; j < 10; j++) {
      const t = j / 10,
        r = 1.18 + t * (size * 0.42 - 1.18);
      put(
        "leaf",
        "#bce9eb",
        x + Math.cos(a) * r,
        2.15 - 1.51 * t * t,
        z + Math.sin(a) * r,
        0.15,
        0.15 + t * 0.28,
        0.15,
      );
    }
  }
}

// Pre: available scene and batch writer. Post: adds a bronze statue and inscribed pedestal.
function jesse(scene, put, plaque) {
  const bronze = "#41473c";
  for (const [y, w, h] of [
    [0.15, 3, 0.3],
    [0.42, 2.5, 0.26],
    [1.24, 1.88, 1.52],
    [2.08, 2.27, 0.23],
  ])
    put("box", "#c8ae8a", 49, y, -236, w, h, w, -0.59);
  plaque(scene, "Jesse Mercer", 48.46, 1.35, -235.17, -0.59, 1.47, 0.4);
  for (const side of [-1, 1]) {
    put("pole", bronze, 49 + side * 0.22, 2.87, -236, 0.31, 1.45, 0.36);
    put(
      "pole",
      bronze,
      49 + side * 0.53,
      3.92,
      -236,
      0.26,
      1.17,
      0.29,
      0,
      side * 0.18,
    );
  }
  put("leaf", bronze, 49, 3.98, -236, 1.13, 1.72, 0.89);
  put("leaf", bronze, 49, 4.99, -236, 0.61, 0.77, 0.64);
  put("box", "#56553e", 48.57, 3.9, -235.54, 0.64, 0.17, 0.74, 0.25, 0.16);
}

// Pre: Plunkett grounds. Post: adds a tiled swimming pool and sand volleyball court.
function recreation(put) {
  put("box", "#e0cfb5", 153, 0.05, -52, 16, 0.1, 21, -0.59);
  put("box", "#31b5d9", 153, 0.12, -52, 12, 0.07, 18, -0.59);
  for (let i = -2; i <= 2; i++)
    put(
      "box",
      "#f7f5d9",
      153 + i * 1.67,
      0.18,
      -52 + i * 1.11,
      0.12,
      0.09,
      18,
      -0.59,
    );
  put("box", "#f2d294", 161, 0.05, -106, 14, 0.12, 24, -0.59);
  for (const side of [-1, 1])
    put(
      "pole",
      "#34393c",
      161 + side * 5,
      1.6,
      -106 + side * 3.33,
      0.15,
      3.2,
      0.15,
    );
  for (let i = 0; i < 9; i++)
    put("box", "#fff8e5", 161, 1.76 + i * 0.14, -106, 12, 0.04, 0.05, -0.59);
  for (let i = -20; i <= 20; i++)
    put(
      "box",
      "#2e3436",
      161 + i * 0.25,
      2.32,
      -106 + i * 0.167,
      0.02,
      1.1,
      0.03,
      -0.59,
    );
}

// Pre: north-south crossing at Mercer University Drive. Post: returns the deck elevation.
export function bridgeHeight(x, z) {
  if (Math.abs(x + 347) > 3.2) return 0;
  return Math.max(0, Math.min(5.2, (z - 308) * 0.24, (395 - z) * 0.24));
}

// Pre: connected campus grounds. Post: adds a stepped pedestrian crossing with rails.
function bridge(scene, put, plaque) {
  for (let z = 308; z < 395; z++) {
    const y = bridgeHeight(-347, z);
    put("box", "#c6b7a1", -347, y - 0.22, z, 6.4, 0.44, 1.01);
    for (const x of [-350, -344]) {
      put("box", "#343740", x, y + 0.69, z, 0.106, 1.38, 0.12);
      put("box", "#373a3a", x, y + 1.35, z, 0.18, 0.15, 1.22);
    }
  }
  for (const z of [329, 368]) put("box", "#b77c60", -347, 2.5, z, 5.8, 5, 1.2);
  for (const side of [-1, 1])
    plaque(
      scene,
      "Mercer University",
      -347 + side * 3.32,
      4.94,
      349,
      (side * Math.PI) / 2,
      17,
      2.35,
    );
}

// Pre: populated batch. Post: gives plazas, lawns and streets recognizable street furniture.
export function landscaping(scene, put, plaque) {
  jesse(scene, put, plaque);
  recreation(put);
  bridge(scene, put, plaque);
  for (const [x, z, size] of [
    [-9, -119, 6],
    [-44, -86, 5.5],
    [-480, 91, 9],
  ])
    fountain(put, x, z, size);
  // Garden beds, hedges and low blooming azaleas line the quad and plaza.
  for (const [x, z, r, count] of [
    [-480, 91, 15, 62],
    [49, -236, 7.4, 30],
    [-27, -106, 33, 110],
    [119, -127, 11, 42],
    [18, -321, 6, 24],
    [49, -295, 5, 32],
  ]) {
    for (let j = 0; j < count; j++) {
      const a = (j * 2 * Math.PI) / count;
      if (Math.abs(Math.sin(3 * a)) < 0.42) continue;
      const u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r;
      put("leaf", j % 3 ? "#4e783a" : "#618637", u, 0.46, v, 2, 0.98, 1.75, a);
      put(
        "leaf",
        j % 2 ? "#e57e7a" : "#ffdebc",
        u + 0.26,
        0.88,
        v,
        0.5,
        0.31,
        0.54,
      );
    }
  }
  for (const [x, z] of [
    [-182, -277],
    [-205, -244],
    [-220, -219],
    [-196, -186],
    [-240, -209],
    [-179, -174],
    [-152, -306],
    [-222, -319],
    [-66, -81],
    [2, -91],
    [-53, -123],
    [-8, -142],
    [52, -226],
    [61, -233],
    [121, -119],
    [-151, -405],
    [-216, -407],
    [-343, 393],
    [-350, 308],
  ]) {
    put("pole", "#283039", x, 2.23, z, 0.15, 4.45, 0.15);
    put("pole", "#353a38", x, 0.44, z, 0.34, 0.88, 0.34);
    put("leaf", "#fff3c9", x, 4.62, z, 0.72, 0.9, 0.72);
    put("spire", "#252a30", x, 5.17, z, 0.89, 0.5, 0.89);
    put("box", "#f47320", x + 0.64, 3.21, z, 1.11, 1.72, 0.09, -0.59);
  }
  // A cluster of campus guideposts at key decision points.
  for (const [x, z, a, lines] of [
    [67, -258, -0.59, ["Godsey Admin ↑", "← Willingham", "Cruz Plaza ↓"]],
    [
      -219,
      -193,
      -0.6,
      ["Greek Village", "Mercer Village ↑", "University Center ↓"],
    ],
    [-34, -75, 0.5, ["Cruz Plaza", "← University Center", "Library →"]],
    [-170, -408, 0, ["Mercer Village", "← Bookstore", "Historic Quad →"]],
    [-340, 302, 0, ["Mercer Landing ↓", "← Bear Beach", "Stadium →"]],
  ]) {
    put("pole", "#252f31", x, 1.59, z, 0.15, 3.18, 0.15);
    for (const [i, line] of lines.entries()) {
      put("box", "#303636", x, 3 - i * 0.47, z, 3.15, 0.43, 0.14, a);
      plaque(
        scene,
        line,
        x + 0.09 * Math.sin(a),
        3 - i * 0.47,
        z + 0.09 * Math.cos(a),
        a,
        3.15,
        0.43,
      );
      plaque(
        scene,
        "Mercer University",
        x - 0.09 * Math.sin(a),
        3 - i * 0.47,
        z - 0.09 * Math.cos(a),
        a + Math.PI,
        3.15,
        0.43,
      );
    }
  }
}
