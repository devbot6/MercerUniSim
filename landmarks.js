// Pre: batch writer. Post: aligns the Victorian facade with the diagonal Historic Quad.
export function godsey(put) {
  const angle = -0.588,
    cream = "#ffebcd",
    slate = "#485268",
    brick = "#ae5239",
    glass = "#253e52";
  // Pre: coordinates relative to Godsey. Post: rotates both geometry and position.
  function part(shape, color, x, y, z, w, h, d, turn = 0, roll = 0) {
    put(
      shape,
      color,
      102 + 0.832 * x - 0.555 * z,
      y,
      -297.5 + 0.555 * x + 0.832 * z,
      w,
      h,
      d,
      angle + turn,
      roll,
    );
  }
  // Pre: local dimensions. Post: adds masonry or trim.
  function box(color, x, y, z, w, h, d, roll = 0) {
    part("box", color, x, y, z, w, h, d, 0, roll);
  }
  // Pre: wall center and facing angle. Post: installs a divided pointed window.
  function windowAt(x, y, z, a = 0) {
    for (const [color, width, height, offset, dy] of [
      [cream, 1.31, 2.65, 0, 0],
      [glass, 1.05, 2.46, 0.06, 0],
      [cream, 0.065, 2.52, 0.12, 0],
      [cream, 1.17, 0.085, 0.12, 0.25],
      [cream, 1.52, 0.17, 0.09, -1.36],
    ]) {
      part(
        "box",
        color,
        x + offset * Math.sin(a),
        y + dy,
        z + offset * Math.cos(a),
        width,
        height,
        0.14,
        a,
      );
    }
    for (const side of [-1, 1])
      part(
        "box",
        cream,
        x + side * 0.32 * Math.cos(a),
        y + 1.58,
        z - side * 0.32 * Math.sin(a),
        0.15,
        0.94,
        0.2,
        a,
        side * 0.78,
      );
  }
  box(brick, 0, 8, 0, 28.7, 16, 22.6);
  box(cream, 0, 3.35, 0, 29.2, 0.42, 23);
  box(cream, 0, 16, 0, 29.3, 0.46, 23.2);
  part("hip", slate, 0, 18.3, 0, 29.6, 4.7, 23.4);
  for (const side of [-1, 1]) {
    const x = side * 10.4;
    box("#b15a40", x, 8.7, 10, 7.9, 17.4, 4.2);
    box(cream, x, 3.35, 12.2, 8.2, 0.44, 0.5);
    // Stepped brick gables under sloped stone coping.
    for (let i = 0; i < 32; i++)
      box(brick, x, 17.4 + i * 0.16, 10, 8 - i * 0.245, 0.18, 4.2);
    for (const sign of [-1, 1])
      box(cream, x + sign * 2.09, 19.88, 12.21, 0.32, 6.95, 0.56, sign * 0.68);
    windowAt(x, 18.4, 12.15);
    for (const y of [1.65, 5.9, 10.1, 14.3]) {
      for (const dx of [-1.5, 1.5]) windowAt(x + dx, y, 12.16);
      for (const dx of [3.9, 5.65]) windowAt(side * dx, y, 11.35);
      for (let z = -9; z < 11; z += 3.5)
        windowAt(side * 14.4, y, z, (side * Math.PI) / 2);
    }
    // Paired lanterns, slate spires and gold finials.
    const tx = side * 6.1;
    part("pole", cream, tx, 20, 4, 3.3, 6, 3.3);
    part("pole", glass, tx, 22.5, 4, 2.7, 2.6, 2.7);
    for (let i = 0; i < 8; i++)
      part(
        "pole",
        cream,
        tx + 1.4 * Math.cos(i * 0.785),
        22.5,
        4 + 1.4 * Math.sin(i * 0.785),
        0.22,
        2.7,
        0.22,
      );
    part("pole", cream, tx, 24, 4, 3.6, 0.45, 3.6);
    part("spire", slate, tx, 27.5, 4, 3.7, 7, 3.7);
    part("pole", cream, tx, 31, 4, 0.1, 2, 0.1);
    part("leaf", "#f9bb50", tx, 32, 4, 0.54, 0.64, 0.54);
    for (let i = 0; i < 13; i++)
      part(
        "leaf",
        i % 2 ? "#4e7636" : "#638c41",
        side * (4 + i * 0.85),
        0.74,
        13.4,
        1.8,
        1.65,
        1.9,
      );
  }
  part("pole", brick, 0, 8.95, 11.3, 6.6, 17.9, 6.6);
  for (const a of [-1.25, -0.63, 0, 0.63, 1.25])
    for (const y of [5.9, 10.1, 14.3])
      windowAt(Math.sin(a) * 3.25, y, 11.3 + Math.cos(a) * 3.25, a);
  for (const y of [3.4, 17.7, 18.25])
    part("pole", cream, 0, y, 11.3, 7.2, 0.37, 7.2);
  part("spire", slate, 0, 22, 11.3, 7.4, 7.4, 7.4);
  part("pole", cream, 0, 25.7, 11.3, 0.8, 1, 0.8);
  box(cream, 0, 1.6, 14.54, 2.9, 3.2, 0.48);
  box("#553329", 0, 1.47, 14.83, 2.38, 2.94, 0.12);
  box(cream, 0, 1.5, 14.92, 0.08, 3, 0.08);
  for (let i = 0; i < 3; i++)
    box("#dbbc95", 0, 0.12 + i * 0.15, 15.9 - i * 0.35, 4, 0.24 + i * 0.3, 1);
  for (const side of [-1, 1])
    for (const z of [21, 34, 46]) {
      const x = side * 4.6;
      part("pole", "#263337", x, 2.3, z, 0.16, 4.6, 0.16);
      part("pole", "#263337", x, 0.45, z, 0.4, 0.9, 0.4);
      part("leaf", "#fff6cf", x, 4.85, z, 0.68, 0.93, 0.68);
      part("spire", "#263337", x, 5.46, z, 0.97, 0.62, 0.97);
      box("#ef681c", x + side * 0.74, 3.09, z, 1.24, 2, 0.08);
      for (const dx of [-0.32, 0.32]) {
        box(cream, x + side * 0.74 + dx, 3.12, z + 0.06, 0.13, 0.8, 0.04);
        box(
          cream,
          x + side * 0.74 + dx * 0.5,
          3.28,
          z + 0.06,
          0.13,
          0.58,
          0.04,
          -dx * 1.95,
        );
      }
    }
}

// Pre: batch writer. Post: adds the bronze bear, low plinth and plaza seating.
export function plaza(put) {
  const bronze = "#513c32";
  put("pole", "#ccaa82", -27, 0.48, -95, 4, 0.96, 4);
  put("pole", "#715443", -27, 1, -95, 3.8, 0.14, 3.8);
  put("leaf", bronze, -27, 2.45, -95, 2, 1.93, 3.25);
  put("leaf", bronze, -27, 3.33, -93.72, 1.75, 1.65, 1.64);
  put("leaf", "#866449", -27, 3.1, -93, 1, 0.8, 0.8);
  for (const side of [-1, 1]) {
    put("leaf", bronze, -27 + side * 0.58, 3.99, -93.76, 0.55, 0.6, 0.47);
    for (const z of [-96, -94])
      put("pole", bronze, -27 + side * 0.63, 1.74, z, 0.63, 1.4, 0.63);
    for (let j = 0; j < 4; j++) {
      const x = -27 + side * 18,
        z = -121 + j * 10;
      put("box", "#995d34", x, 0.56, z, 0.75, 0.14, 3);
      put("box", "#754328", x + side * 0.37, 1, z, 0.14, 0.62, 3);
      for (const dz of [-1, 1])
        put("box", "#333739", x, 0.28, z + dz, 0.6, 0.56, 0.12);
    }
  }
}

// Pre: batch writer. Post: marks the gridiron and adds stands on both sidelines.
export function stadium(put) {
  for (let i = 0; i <= 20; i++)
    put("box", "#fff8df", -268, 0.025, 186 + i * 4.57, 49, 0.04, 0.14);
  for (const s of [-1, 1]) {
    put("box", "#f77716", -268, 0.025, 231.7 + s * 50.3, 49, 0.04, 9);
    put("box", "#ffffff", -268, 0.05, 231.7 + s * 54.8, 49, 0.06, 0.2);
    put("box", "#ffffff", -268 + s * 24.5, 0.04, 232, 0.15, 0.06, 110);
    for (let i = 0; i < 15; i++)
      put(
        "box",
        i % 4 ? "#514d49" : "#f57620",
        -268 + s * (39 + i * 0.75),
        i * 0.34 + 0.2,
        233,
        1,
        0.68 + i * 0.68,
        81,
      );
    for (const dx of [-3, 3])
      put("pole", "#ffc138", -268 + dx, 7, 232 + s * 55, 0.15, 8, 0.15);
    put("box", "#ffc138", -268, 3, 232 + s * 55, 6, 0.18, 0.18);
    put("pole", "#ffc138", -268, 1.5, 232 + s * 55, 0.24, 3, 0.24);
  }
}
