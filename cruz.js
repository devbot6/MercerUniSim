import * as T from "three";
import { ucAccess } from "./uc.js";

// Pre: coordinates in metres along and across the promenade. Post: returns map coordinates.
// The bear platform is the origin. The north gateway lies at the far end of the brick walk.
function point(u, v) {
  return [-82 + 0.83205 * u + 0.5547 * v, -94 + 0.5547 * u - 0.83205 * v];
}

// Pre: canvas transformed to metres. Post: draws the lawn and network of paths in plan view.
export function cruzGround(c, map) {
  c.save();
  c.translate(-82, -94);
  c.transform(0.83205, 0.5547, 0.5547, -0.83205, 0, 0);
  const brick = map ? "#edc19b" : "#ae6048",
    stone = map ? "#fff8dd" : "#e9dabe";
  // Pre: rectangle in plaza coordinates. Post: outlines each brick panel in warm stone.
  function panel(u, v, w, d) {
    c.fillStyle = stone;
    c.fillRect(u, v, w, d);
    c.fillStyle = brick;
    c.fillRect(u + 0.28, v + 0.28, w - 0.56, d - 0.56);
  }
  // Pre: ordered local centerline. Post: lays a walk of constant width.
  function walk(points, width, color) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [u, v] of points) c.lineTo(u, v);
    c.stroke();
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  walk(
    [
      [-97, 7],
      [12, 7],
    ],
    6.8,
    stone,
  );
  walk(
    [
      [0, -20],
      [0, 111],
    ],
    9.2,
    stone,
  );
  walk(
    [
      [0, 115],
      [0, 133],
      [8, 148],
      [0, 161],
    ],
    4.5,
    stone,
  );
  walk(
    [
      [75, 4],
      [85, 17],
      [111, 40],
    ],
    4.9,
    stone,
  );
  walk(
    [
      [0, 8],
      [0, 92],
    ],
    7.9,
    brick,
  );
  // The lawn is uninterrupted. The south edge is broader and the north end is offset.
  const lawn = new Path2D();
  lawn.moveTo(11, 37);
  lawn.bezierCurveTo(9, 55, 12, 71, 25, 78);
  lawn.bezierCurveTo(36, 84, 48, 78, 59, 67);
  lawn.bezierCurveTo(72, 54, 79, 27, 67, 15);
  lawn.bezierCurveTo(54, 1, 31, 2, 20, 11);
  lawn.bezierCurveTo(14, 16, 11, 24, 11, 37);
  lawn.closePath();
  c.strokeStyle = stone;
  c.lineWidth = 11;
  c.stroke(lawn);
  c.fillStyle = map ? "#96bf72" : "#77a449";
  c.fill(lawn);
  // The processional grid continues through the sculpture forecourt to the library.
  for (let i = -1; i < 7; i++) panel(i * 11 - 4, -6, 11, 11);
  panel(-8, -14, 15, 9);
  panel(-8, 5, 15, 10);
  walk(
    [
      [71, 0],
      [87, -2],
      [103, -8],
    ],
    5,
    stone,
  );
  panel(68, -7, 14, 15);
  panel(-5, 88, 12, 19);
  panel(6, 95, 27, 12);
  walk(
    [
      [33, 101],
      [38, 101],
      [49, 94],
      [56, 82],
      [73, 78],
    ],
    4.6,
    stone,
  );
  // Garden island at the head of the lawn.
  c.fillStyle = map ? "#88ac62" : "#687e3b";
  c.beginPath();
  c.ellipse(24, 87, 11, 4.6, 0.16, 0, 7);
  c.fill();
  c.fillStyle = brick;
  c.beginPath();
  c.arc(-96, 7, 9, 0, 7);
  c.fill();
  const [x, z] = ucAccess().approach;
  const u = 0.83205 * (x + 82) + 0.5547 * (z + 94),
    v = 0.5547 * (x + 82) - 0.83205 * (z + 94);
  walk(
    [
      [-96, 7],
      [u, v],
      [-59, v - 1],
      [-24, 3],
      [-10, 3],
    ],
    4.7,
    stone,
  );
  c.restore();
}

// Pre: an empty or populated path in campus coordinates. Post: adds water basins and walls to the shared navigation obstacles.
export function plazaBarriers(path) {
  // Pre: ordered bounds in the rotated promenade frame. Post: appends a closed rectangle.
  function wall(left, bottom, right, top) {
    path.moveTo(...point(left, bottom));
    path.lineTo(...point(left, top));
    path.lineTo(...point(right, top));
    path.lineTo(...point(right, bottom));
    path.closePath();
  }
  for (const u of [5, 21]) wall(u - 6.92, 102.5, u + 6.92, 105.7);
  wall(-4.6, 18, -3, 87);
  for (let i = 0; i < 5; i++) wall(4.1, 25.82 + i * 11.6, 6.6, 32 + i * 11.6);
}

// Pre: supplied batch writer. Post: provides a builder in plaza coordinates.
function builder(put) {
  // Pre: positive dimensions, local position. Post: queues one aligned mesh.
  return function add(shape, color, u, y, v, w, h, d, angle = 0, roll = 0) {
    const [x, z] = point(u, v);
    put(shape, color, x, y, z, w, h, d, -0.588 + angle, roll);
  };
}

// Pre: static scene. Post: creates an upright, paw-raised bronze bear on a brick dais.
function bronzeBear(scene, add) {
  for (let i = 0; i < 3; i++)
    add(
      "box",
      "#e0caaa",
      0,
      0.075 + i * 0.145,
      0,
      8.4 - i * 0.69,
      0.15,
      8.4 - i * 0.69,
    );
  add("box", "#9e513a", 0, 0.441, 0, 6.68, 0.035, 6.68);
  add("pole", "#c9a784", 0, 0.56, 0, 2.21, 0.23, 2.21);
  add("pole", "#514636", 0, 0.71, 0, 1.86, 0.09, 1.86);
  const sculpture = new T.Group(),
    [x, z] = point(0, 0);
  sculpture.position.set(x, 0.73, z);
  sculpture.rotation.y = 0.98;
  scene.add(sculpture);
  const bronze = new T.MeshStandardMaterial({
    color: "#5a4130",
    metalness: 0.46,
    roughness: 0.54,
    flatShading: true,
  });
  const patina = new T.MeshStandardMaterial({
    color: "#876546",
    metalness: 0.39,
    roughness: 0.47,
  });
  const dark = new T.MeshStandardMaterial({ color: "#261d18" });
  const shape = new T.SphereGeometry(0.5, 16, 14);
  // Pre: dimensions in the bear's frame. Post: shapes a bronze body segment.
  function form(x, y, z, w, h, d, rx = 0, rz = 0, material = bronze) {
    const mesh = new T.Mesh(shape, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, 0, rz);
    mesh.castShadow = mesh.receiveShadow = true;
    sculpture.add(mesh);
  }
  form(0, 1.27, -0.1, 1.22, 1.56, 1.03, 0.03);
  form(0, 1.87, -0.04, 1.37, 1.19, 1.06, 0.18);
  form(0, 2.26, 0.05, 1.01, 0.93, 0.98, 0.26);
  form(0, 2.66, 0.25, 0.86, 0.82, 0.81, 0.2);
  form(0, 2.56, 0.59, 0.55, 0.38, 0.62, 0.24, 0, patina);
  form(0, 2.65, 0.88, 0.28, 0.17, 0.14, 0, 0, dark);
  for (const s of [-1, 1]) {
    form(s * 0.33, 2.95, 0.12, 0.24, 0.25, 0.2);
    form(s * 0.215, 2.73, 0.594, 0.078, 0.075, 0.059, 0, 0, dark);
    form(s * 0.4, 0.8, -0.14, 0.6, 1.18, 0.74, 0.18, -s * 0.22);
    form(s * 0.51, 0.41, -0.02, 0.37, 0.84, 0.44, 0.25, s * 0.22);
    form(s * 0.53, 0.11, 0.12, 0.46, 0.27, 0.7);
    form(s * 0.56, 1.97, 0.25, 0.49, 0.78, 0.58, -0.35, s * 0.56);
    form(s * 0.58, 2.23, 0.55, 0.38, 0.94, 0.45, 0.56, -s * 0.17);
    form(s * 0.63, 2.62, 0.82, 0.38, 0.43, 0.25, 0.45, 0, patina);
    for (let i = 0; i < 5; i++) {
      form(
        s * 0.63 + (i - 2) * 0.071,
        2.77 - 0.014 * (i - 2) ** 2,
        0.924,
        0.087,
        0.176,
        0.102,
        0.38,
        0,
        patina,
      );
      form(s * 0.53 + (i - 2) * 0.078, 0.115, 0.42, 0.11, 0.133, 0.14);
    }
  }
}

// Pre: a clear stretch of terrace. Post: adds a black slatted metal bench.
function bench(add, u, v, height) {
  for (let j = 0; j < 9; j++)
    add(
      "box",
      "#303436",
      u - 0.26 + j * 0.062,
      height + 0.48,
      v,
      0.046,
      0.072,
      1.97,
    );
  for (let j = 0; j < 19; j++)
    add(
      "box",
      "#2f3536",
      u - 0.29,
      height + 0.77,
      v - 0.9 + j * 0.1,
      0.058,
      0.61 - 0.184 * ((j - 9) / 9) ** 2,
      0.043,
    );
  for (const s of [-1, 1]) {
    add("box", "#303436", u, height + 0.24, v + s * 0.78, 0.41, 0.48, 0.075);
    add("box", "#303436", u, height + 0.69, v + s * 0.91, 0.6, 0.052, 0.052);
    add(
      "box",
      "#303436",
      u + 0.27,
      height + 0.59,
      v + s * 0.91,
      0.05,
      0.23,
      0.052,
    );
  }
}

// Pre: built walk. Post: places tapered lanterns with vertical Mercer banners.
function lantern(add, u, v) {
  const metal = "#303332";
  for (const [y, w, h] of [
    [0.2, 0.48, 0.4],
    [0.75, 0.26, 0.87],
    [2.92, 0.123, 3.62],
    [4.66, 0.36, 0.16],
  ])
    add("pole", metal, u, y, v, w, h, w);
  add("pole", "#ffebbc", u, 5.04, v, 0.48, 0.68, 0.48);
  add("spire", metal, u, 5.56, v, 0.83, 0.44, 0.83);
  add("pole", metal, u, 5.84, v, 0.09, 0.33, 0.09);
  for (const i of [-0.2, 0.2])
    for (const j of [-0.2, 0.2])
      add("pole", metal, u + i, 5.05, v + j, 0.04, 0.75, 0.04);
  add("box", metal, u + 0.46, 4.16, v, 1.17, 0.05, 0.06);
  add("box", "#f07b25", u + 0.54, 3.11, v, 0.84, 2.05, 0.07);
  add("box", "#2d2724", u + 0.54, 2.27, v, 0.85, 0.19, 0.08);
  for (const s of [-1, 1]) {
    add("box", "#ffe8c3", u + 0.54 + s * 0.22, 3.51, v, 0.08, 0.57, 0.09);
    add(
      "box",
      "#ffe8c3",
      u + 0.54 + s * 0.11,
      3.57,
      v,
      0.084,
      0.39,
      0.09,
      0,
      -s * 0.57,
    );
  }
}

// Pre: west side of the oval. Post: raises the brick terrace and links it with garden stairs.
function promenade(add) {
  const cap = "#e8d6b4",
    red = "#a4513a",
    iron = "#303631";
  add("box", red, 0.2, 0.34, 53, 8.9, 0.68, 68);
  for (let i = 0; i < 6; i++) {
    const v = 23 + i * 11.6;
    add("box", cap, 0.2, 0.693, v, 8.9, 0.04, 2.2);
    for (let j = 0; j < 4; j++)
      add(
        "box",
        cap,
        4.8 + 0.47 * j,
        0.32 - 0.08 * j,
        v,
        0.5,
        0.64 - 0.16 * j,
        5.6,
      );
    for (const s of [-1, 1]) {
      add("box", red, 5.31, 0.43, v + s * 3.03, 2.2, 0.86, 0.47);
      add("box", cap, 5.31, 0.9, v + s * 3.03, 2.3, 0.1, 0.54);
      add("box", iron, 5.53, 1.24, v + s * 2.48, 2.35, 0.05, 0.055, 0, -0.31);
      for (const j of [0, 1])
        add(
          "pole",
          iron,
          4.52 + j * 2,
          1.09 - j * 0.37,
          v + s * 2.48,
          0.055,
          0.91,
          0.055,
        );
    }
    add("box", red, -4.2, 0.69, v, 0.68, 1.38, 9.63);
    add("box", cap, -4.2, 1.4, v, 0.8, 0.14, 9.74);
    bench(add, -3.2, v, 0.69);
    lantern(add, -3, v + 3.7);
    if (i === 5) continue;
    add("box", red, 5.45, 0.48, v + 5.8, 2.44, 0.96, 5.16);
    add("box", cap, 5.45, 1, v + 5.8, 2.55, 0.1, 5.27);
    add("box", "#5f7335", 5.45, 1.08, v + 5.8, 2.18, 0.12, 4.77);
    add("pole", "#61432c", 5.47, 2.75, v + 5.8, 0.18, 3.56, 0.18);
    for (let j = 0; j < 5; j++)
      add(
        "leaf",
        j % 2 ? "#638537" : "#779d46",
        5.47 + Math.cos(j * 1.25),
        4.8 + j * 0.23,
        v + 5.8 + Math.sin(j * 1.25),
        2.5,
        2.64,
        2.34,
      );
  }
  for (const end of [-1, 1])
    for (let j = 0; j < 4; j++)
      add(
        "box",
        cap,
        0.2,
        0.32 - j * 0.08,
        53 + end * (34.25 + j * 0.49),
        8.9,
        0.64 - j * 0.16,
        0.52,
      );
}

// Pre: world position. Post: samples the bronze platform and raised west terrace.
export function plazaHeight(x, z) {
  const u = 0.83205 * (x + 82) + 0.5547 * (z + 94),
    v = 0.5547 * (x + 82) - 0.83205 * (z + 94);
  const edge = Math.max(Math.abs(u), Math.abs(v));
  if (edge < 4.2) return edge > 3.85 ? 0.15 : edge > 3.5 ? 0.3 : 0.46;
  if (u < -4.26 || u > 6.49 || v < 17 || v > 89) return 0;
  return Math.min(0.69, (v - 17) * 0.35, (89 - v) * 0.35, (6.49 - u) * 0.35);
}

// Pre: scene, writer and north landing. Post: creates a long water wall and umbrella seating.
function gateway(scene, add) {
  for (const [u, v] of [
    [10, 92],
    [21, 91],
    [28, 95],
  ]) {
    add("pole", "#3c3a30", u, 1.7, v, 0.075, 3.4, 0.075);
    add("spire", "#df631b", u, 3.08, v, 4.6, 0.96, 4.6);
    add("pole", "#604838", u, 0.8, v, 1.85, 0.14, 1.85);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        x = u + Math.sin(a) * 1.41,
        z = v + Math.cos(a) * 1.41;
      add("box", "#383838", x, 0.5, z, 0.56, 0.1, 0.56);
      add(
        "box",
        "#433e3a",
        x + Math.sin(a) * 0.29,
        0.8,
        z + Math.cos(a) * 0.29,
        0.6,
        0.67,
        0.07,
        -a,
      );
      for (const side of [-1, 1])
        add("pole", "#37312d", x + side * 0.2, 0.24, z, 0.054, 0.5, 0.054);
    }
  }
  for (const u of [5, 21]) {
    add("box", "#9a4c37", u, 1.28, 105, 13.8, 2.56, 1.33);
    for (const side of [-1, 1]) {
      const column = u + side * 6.49;
      add("box", "#9e543e", column, 1.47, 104.84, 1.12, 2.94, 1.64);
      add("box", "#decdad", column, 3.03, 104.84, 1.35, 0.23, 1.85);
      add("box", "#decdad", column, 1.76, 103.99, 0.66, 1.14, 0.06);
    }
    add("box", "#e7d5b9", u, 2.61, 105, 14, 0.19, 1.51);
    add("box", "#585653", u, 1.37, 104.23, 12.7, 2.09, 0.18);
    add("box", "#b49f82", u, 0.21, 103.48, 13.84, 0.42, 1.92);
    add("box", "#548b91", u, 0.43, 103.48, 13.48, 0.06, 1.55);
    for (let i = 0; i < 95; i++)
      add(
        "box",
        ["#86bcbe", "#b6d6ce", "#69a5aa", "#d5eae6"][i % 4],
        u - 6.15 + i * 0.131,
        1.42,
        104.04,
        0.079 + 0.04 * Math.cos(i),
        1.93,
        0.09,
      );
  }
  const [x, z] = point(13, 104);
  const mist = new T.BufferGeometry(),
    drops = [];
  for (let i = 0; i < 570; i++)
    drops.push(
      (i % 2 ? 8 : -8) + Math.sin(i * 239) * 6.18,
      (i * 0.731) % 1.96,
      0.04 + 0.22 * Math.cos(i * 3.2),
    );
  mist.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
  const particles = new T.Points(
    mist,
    new T.PointsMaterial({
      color: "#edfafa",
      size: 0.073,
      transparent: true,
      opacity: 0.76,
    }),
  );
  particles.position.set(x, 0.47, z);
  particles.rotation.y = -0.588;
  scene.add(particles);
  // Pre: frame time in seconds. Post: falls and recirculates the small streams.
  return function flow(time) {
    const p = mist.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, 1.96 - ((time * 2.84 + i * 0.731) % 1.96));
    p.needsUpdate = true;
  };
}

// Pre: rendered scene and instance writer. Post: assembles the plaza and returns its fountain animator.
export function cruz(scene, put) {
  const add = builder(put);
  bronzeBear(scene, add);
  promenade(add);
  for (const [u, v] of [
    [-5, -9],
    [-6, 11],
    [15, -5.3],
    [49, -4],
    [75, 4],
    [35, 92],
    [74, 48],
    [-73, 4],
    [-88, 11],
  ])
    lantern(add, u, v);
  // Line the promenade with compact beds and shade plantings, keeping the lawn open.
  for (let i = 0; i < 35; i++) {
    const a = i * 0.18;
    add(
      "leaf",
      i % 2 ? "#4c7a40" : "#729548",
      24 + 10 * Math.cos(a),
      0.56,
      87 + 4 * Math.sin(a),
      2.7,
      1.34,
      2.2,
    );
    add(
      "leaf",
      i % 3 ? "#eda48b" : "#ffe4b9",
      24 + 10 * Math.cos(a),
      1.15,
      87 + 4 * Math.sin(a),
      0.58,
      0.35,
      0.66,
    );
  }
  for (const v of [22, 36, 51, 66, 81])
    for (let i = 0; i < 8; i++)
      add(
        "leaf",
        i % 2 ? "#69873a" : "#526935",
        -5.67,
        0.64,
        v - 4 + i * 1.48,
        2.27,
        1.48,
        2.12,
      );
  return gateway(scene, add);
}
