import * as T from "three";

// Pre: keys from the bundled map. Post: associates each chapter with its frontage and trim.
export function chapters() {
  // Fronts face the pedestrian lanes between the two rows of houses.
  return [
    [840, 38, "Lambda Chi Alpha", "ΛΧΑ", 0, "#49336d"],
    [791, 39, "Sigma Alpha Epsilon", "ΣΑΕ", -2.16, "#53346f"],
    [813, 40, "Alpha Gamma Delta", "ΑΓΔ", Math.PI, "#a32f31"],
    [796, 41, "Alpha Phi Alpha", "ΑΦΑ", -2.16, "#202027"],
    [803, 42, "Alpha Tau Omega", "ΑΤΩ", 0.98, "#345b83"],
    [833, 43, "Alpha Delta Pi", "ΑΔΠ", -2.16, "#4385a7"],
    [827, 45, "Zeta Phi Beta", "ΖΦΒ", 0.98, "#16469b"],
    [869, 46, "Kappa Alpha Order", "ΚΑ", -2.16, "#862333"],
    [838, 47, "Beta Upsilon Chi", "ΒΥΧ", -0.6, "#492d66"],
    [829, 48, "Phi Delta Theta", "ΦΔΘ", -0.6, "#245680"],
    [800, 49, "Phi Mu", "ΦΜ", -0.6, "#ca6183"],
    [898, 50, "Sigma Nu", "ΣΝ", -0.6, "#212529"],
    [868, 51, "Alpha Kappa Alpha", "ΑΚΑ", Math.PI - 0.6, "#257651"],
    [908, 52, "Pi Kappa Phi", "ΠΚΦ", Math.PI - 0.6, "#264474"],
    [824, 53, "Chi Omega", "ΧΩ", Math.PI - 0.6, "#a11f33"],
  ];
}

// Pre: a building with an orientation. Post: returns a local-to-world coordinate transform.
export function frame(b) {
  const c = Math.cos(b.angle),
    s = Math.sin(b.angle);
  // Pre: right and forward displacements in meters. Post: returns east and south position.
  return function offset(x, z) {
    return [b.x + x * c + z * s, b.z - x * s + z * c];
  };
}

// Pre: prepared houses. Post: adds brick pedestrian avenues, entry walks and crosswalk borders.
export function villageWalks(ctx, data, map) {
  const links = [
    [-157, -324, -243, -198],
    [-263, -226, -171, -163],
    [-227, -318, -177, -318],
    [-238, -220, -217, -249],
  ];
  for (const b of data.buildings)
    if (b.letters) {
      const offset = frame(b);
      links.push([...offset(0, b.depth / 2), ...offset(0, 15)]);
    }
  for (const [x, z, u, v] of links) {
    ctx.beginPath();
    ctx.moveTo(x, z);
    ctx.lineTo(u, v);
    ctx.strokeStyle = map ? "#fffbea" : "#edd3af";
    ctx.lineWidth = 4.6;
    ctx.stroke();
    if (!map) {
      ctx.lineWidth = 3.7;
      ctx.strokeStyle = "#bc7356";
      ctx.stroke();
    }
  }
}

// Pre: group with a house footprint. Post: constructs pitched roofs with closed triangular gables.
function roof(scene, b, offset, y, z, width, depth, rise, color) {
  const gable = new T.Shape();
  gable.moveTo(-width / 2, 0);
  gable.lineTo(width / 2, 0);
  gable.lineTo(0, rise);
  gable.closePath();
  const geometry = new T.ExtrudeGeometry(gable, { depth, bevelEnabled: false });
  const materials = [
    new T.MeshStandardMaterial({ color: "#fff0d5" }),
    new T.MeshStandardMaterial({ color }),
  ];
  const mesh = new T.Mesh(geometry, materials),
    [x0, z0] = offset(0, z - depth / 2);
  mesh.position.set(x0, y, z0);
  mesh.rotation.y = b.angle;
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
}

// Pre: chapter in the campus directory. Post: raises individually lettered colonial houses.
export function chapterHouse(scene, b, put, plaque) {
  const n = b.number,
    offset = frame(b),
    w = b.width,
    d = b.depth,
    front = d / 2;
  const cream = "#fff0da",
    brick = ["#a55036", "#984532", "#b66249", "#9e503c", "#ad5440"][n % 5];
  const slate = ["#434653", "#363944", "#505360"][n % 3];
  const height = n % 4 === 0 ? 7.8 : 7.2;
  // Pre: local coordinates on a chapter lot. Post: queues one oriented element.
  function add(shape, color, x, y, z, width, h, depth, roll = 0) {
    const [u, v] = offset(x, z);
    put(shape, color, u, y, v, width, h, depth, b.angle, roll);
  }
  // Pre: local dimensions. Post: adds horizontal or sloping trim.
  function box(color, x, y, z, width, h, depth, roll = 0) {
    add("box", color, x, y, z, width, h, depth, roll);
  }
  box(brick, 0, height / 2, 0, w, height, d);
  box("#c9ad92", 0, 0.34, 0, w + 0.15, 0.68, d + 0.16);
  box(cream, 0, height, 0, w + 0.56, 0.37, d + 0.56);
  box(cream, 0, 3.8, 0, w + 0.12, 0.13, d + 0.12);
  const gabled = n % 3 === 0;
  if (gabled)
    roof(scene, b, offset, height + 0.13, 0, w + 0.55, d + 0.58, 3.15, slate);
  else add("hip", slate, 0, height + 1.76, 0, w + 0.8, 3.4, d + 0.9);
  // Paired chimneys and dormers establish a varied roofline.
  for (const side of [-1, 1]) {
    box(brick, side * (w / 2 - 2), height + 1.52, -1.2, 0.84, 3.35, 1.1);
    box(cream, side * (w / 2 - 2), height + 3.14, -1.2, 1, 0.22, 1.29);
    if (!gabled) {
      box(cream, side * w * 0.24, height + 0.88, front - 1.35, 1.56, 1.68, 1.9);
      box(
        "#2d424e",
        side * w * 0.24,
        height + 0.89,
        front - 0.37,
        0.94,
        1.15,
        0.14,
      );
      add(
        "hip",
        slate,
        side * w * 0.24,
        height + 2,
        front - 1.35,
        2,
        0.8,
        2.34,
      );
    }
  }
  // Shutters, divided sashes and sills run round all four sides.
  const cols = w > 15 ? 7 : 5;
  for (let row = 0; row < 2; row++) {
    const y = row === 0 ? 2.18 : 5.55;
    for (let i = 0; i < cols; i++) {
      const x = ((i - (cols - 1) / 2) * (w - 3.2)) / (cols - 1);
      if (!x && !row) continue;
      for (const side of [-1, 1])
        box("#293d39", x + side * 0.76, y, front + 0.05, 0.33, 1.85, 0.1);
      box(cream, x, y, 0, 1.26, 2.04, d + 0.18);
      box("#304757", x, y, 0, 1.03, 1.78, d + 0.22);
      box(cream, x, y, 0, 0.065, 1.8, d + 0.25);
      box(cream, x, y, 0, 1.09, 0.09, d + 0.26);
      box(cream, x, y - 1.03, 0, 1.42, 0.14, d + 0.36);
    }
    for (let z = -front + 1.5; z < front - 1; z += 3.1) {
      box(cream, 0, y, z, w + 0.15, 2, 1.29);
      box("#324759", 0, y, z, w + 0.23, 1.74, 1.01);
      box(cream, 0, y, z, w + 0.29, 0.1, 1.04);
    }
  }
  const porch = n % 4 === 1 ? w * 0.72 : 6.5,
    h = n % 5 === 0 ? 3.65 : height - 0.46;
  box(cream, 0, 1.65, front + 0.17, 2.48, 3.25, 0.38);
  box(b.trim, 0, 1.56, front + 0.39, 1.78, 2.86, 0.16);
  box("#fae9bc", 0, 2.82, front + 0.48, 1.52, 0.32, 0.1);
  for (let i = 0; i < 3; i++)
    box(
      "#ded0ba",
      0,
      0.1 + i * 0.13,
      front + 1.48 - i * 0.18,
      porch + 0.86 - i * 0.27,
      0.2 + i * 0.26,
      2.88 - i * 0.35,
    );
  for (const factor of [-0.45, -0.21, 0.21, 0.45]) {
    const x = factor * porch;
    add(
      n % 2 ? "pole" : "box",
      cream,
      x,
      (h + 0.4) / 2,
      front + 1.9,
      0.33,
      h - 0.4,
      0.33,
    );
    for (const y of [0.64, h - 0.38])
      box(cream, x, y, front + 1.9, 0.51, 0.3, 0.51);
  }
  box(cream, 0, h, front + 1.25, porch + 0.33, 0.6, 2.7);
  roof(
    scene,
    b,
    offset,
    h + 0.29,
    front + 1.25,
    porch + 0.5,
    2.83,
    1.84,
    slate,
  );
  const slope = Math.atan2(1.84, porch / 2 + 0.25);
  for (const side of [-1, 1]) {
    box(
      cream,
      (side * (porch + 0.5)) / 4,
      h + 1.22,
      front + 2.69,
      Math.hypot(porch / 2 + 0.25, 1.84) + 0.15,
      0.19,
      0.22,
      -side * slope,
    );
    for (let j = 0; j < 4; j++)
      add(
        "leaf",
        j % 2 ? "#446239" : "#628045",
        side * (porch / 2 + 0.62 + j * 0.84),
        0.58,
        front + 1,
        1.35,
        1.3,
        1.52,
      );
  }
  const [x, z] = offset(0, front + 2.74);
  plaque(scene, b.letters, x, h + 0.74, z, b.angle, 3, 0.96, b.trim, true);
  // Lawn signs stay legible while walking along the lane.
  const [sx, sz] = offset(-w * 0.32, front + 3.1);
  box(b.trim, -w * 0.32, 1.12, front + 3, 4.6, 0.82, 0.18);
  for (const side of [-1, 1])
    box(cream, -w * 0.32 + side * 2, 0.66, front + 3, 0.16, 1.32, 0.17);
  plaque(scene, b.name, sx, 1.12, sz, b.angle, 4.6, 0.76, b.trim);
}
