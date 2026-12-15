import * as T from "three";

// Pre: world coordinates in any district. Post: returns the slope below the park slide.
export function parkHeight(x, z) {
  if (x < 1700) return 0;
  const t = T.MathUtils.clamp((z + 4) / 38, 0, 1);
  return -9 * t * t * (3 - 2 * t);
}

// Pre: location outside the undergraduate tile. Post: confines players to the selected map inset.
export function insetBlocked(x, z) {
  const u = x - Math.sign(x) * 2000;
  if (Math.abs(u) > 104 || Math.abs(z) > 102) return true;
  if (x > 0) return Math.abs(u) < 36 && z < -42 && z > -77;
  return u > 60 && u < 98 && z < -41 && z > -69;
}

// Pre: player is in an inset. Post: paints its independent locator without implying a walking connection.
export function insetMap(ctx, state) {
  const park = state.x > 0;
  ctx.fillStyle = "#b1cf90";
  ctx.fillRect(0, 0, 360, 360);
  ctx.save();
  ctx.translate(
    180 - 1.5 * (state.x - Math.sign(state.x) * 2000),
    180 - 1.5 * state.z,
  );
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = "#fbf3d5";
  if (park) {
    ctx.fillRect(-130, -35, 260, 8);
    ctx.fillRect(-2, -35, 4, 147);
    ctx.fillStyle = "#ab6a49";
    ctx.fillRect(-36, -77, 72, 35);
  } else {
    ctx.fillStyle = "#6d9956";
    ctx.fillRect(-90, -62, 150, 136);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    for (const x of [-87, -12]) ctx.strokeRect(x, -58, 69, 125);
    ctx.fillStyle = "#b56044";
    ctx.fillRect(60, -69, 38, 28);
  }
  ctx.restore();
}

// Pre: static scene batches. Post: builds the law-school backdrop, terraced park and concrete slide.
function coleman(scene, put, plaque) {
  const brick = "#a75036",
    white = "#fff4db";
  const ground = new T.PlaneGeometry(880, 880, 2, 440).rotateX(-Math.PI / 2);
  const positions = ground.attributes.position;
  for (let i = 0; i < positions.count; i++)
    positions.setY(i, parkHeight(2000, positions.getZ(i)));
  ground.computeVertexNormals();
  const lawn = new T.Mesh(
    ground,
    new T.MeshStandardMaterial({ color: "#8caf5c" }),
  );
  lawn.position.x = 2000;
  lawn.receiveShadow = true;
  scene.add(lawn);
  put("box", "#736f6c", 2000, 0.03, -31, 260, 0.06, 8);
  put("box", brick, 2000, 7.8, -59, 72, 15.6, 34);
  put("hip", "#464949", 2000, 18.3, -59, 74, 5.6, 36);
  for (let i = -10; i <= 10; i++)
    for (let j = 0; j < 3; j++) {
      const x = 2000 + i * 3.3,
        y = 3 + j * 4.76;
      put("box", white, x, y, -41.91, 1.95, 3.39, 0.26);
      put("box", "#334450", x, y, -41.75, 1.68, 3.14, 0.11);
      put("box", white, x, y, -41.67, 1.69, 0.14, 0.08);
    }
  put("box", brick, 2000, 12, -47, 12, 24, 13);
  for (const y of [14.8, 23.8, 29.3])
    put("box", white, 2000, y, -47, 13, 0.7, 14);
  put("box", white, 2000, 26.6, -47, 10, 5.4, 11);
  put("pole", "#344e4c", 2000, 32, -47, 8.6, 5, 8.6);
  put("leaf", "#6c978b", 2000, 35, -47, 10, 8, 10);
  put("spire", "#c49052", 2000, 41, -47, 1, 7, 1);
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.35;
    put(
      "pole",
      white,
      2000 + Math.sin(angle) * 8,
      6,
      -42 + Math.cos(angle) * 7,
      0.76,
      12,
      0.76,
    );
  }
  put("pole", white, 2000, 12, -42, 18, 1, 16);
  put("pole", "#5a574e", 2000, 12.7, -42, 18.3, 0.42, 16.3);
  put("box", "#523626", 2000, 2.3, -40.4, 4, 4.6, 0.6);
  plaque(scene, "Mercer Law", 2000, 13.5, -33.9, 0, 11, 1.5);
  const dial = new T.Mesh(
    new T.CircleGeometry(2, 40),
    new T.MeshStandardMaterial({ color: "#263235" }),
  );
  dial.position.set(2000, 26.55, -41.4);
  scene.add(dial);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    put(
      "box",
      white,
      2000 + Math.cos(a) * 1.68,
      26.55 + Math.sin(a) * 1.68,
      -41.33,
      0.25,
      0.12,
      0.09,
      0,
      a,
    );
  }
  put("box", white, 2000.45, 27, -41.27, 1.56, 0.13, 0.08, 0, 0.78);
  put("box", white, 1999.5, 26.83, -41.26, 1.23, 0.13, 0.08, 0, -0.48);
  // Follow the lawn's slope in short segments and separate both sliding channels.
  for (let z = -4; z < 35; z++) {
    const y = parkHeight(2000, z);
    for (const dx of [-2, 0, 2])
      put("box", "#c1b8a3", 2014 + dx, y + 0.29, z, 0.19, 0.68, 1.07);
    put("box", "#e0d8c5", 2014, y + 0.1, z, 4, 0.27, 1.05);
  }
  for (const x of [1979, 2021]) {
    put("box", "#8b512c", x, 0.64, -8, 3, 0.18, 0.86);
    for (const side of [-1, 1])
      put("box", "#484945", x + side, 0.31, -8, 0.2, 0.62, 0.64);
  }
}

// Pre: scene and batch writer. Post: adds two recreation fields and the neighboring structures.
function griffith(scene, put, plaque) {
  put("box", "#80aa58", -2000, -0.2, 0, 880, 0.4, 880);
  for (const x of [-2052, -1978]) {
    for (let i = 0; i < 12; i++)
      put(
        "box",
        i % 2 ? "#61934f" : "#689951",
        x,
        0.03,
        -53 + i * 10,
        68,
        0.06,
        10,
      );
    for (const s of [-1, 1]) {
      put("box", "#fff7df", x + 33 * s, 0.09, 2, 0.2, 0.06, 120);
      put("box", "#fff7df", x, 0.09, 2 + s * 59, 66, 0.06, 0.2);
      for (const dx of [-3.6, 3.6])
        put("pole", "#f8f8e7", x + dx, 1.24, 2 + s * 58, 0.14, 2.48, 0.14);
      put("box", "#fffde8", x, 2.46, 2 + s * 58, 7.34, 0.14, 0.14);
    }
    put("box", "#fff7df", x, 0.09, 2, 66, 0.06, 0.2);
    const center = new T.Mesh(
      new T.RingGeometry(8.9, 9.12, 60),
      new T.MeshBasicMaterial({ color: "#fff7df" }),
    );
    center.rotation.x = -Math.PI / 2;
    center.position.set(x, 0.13, 2);
    scene.add(center);
  }
  put("box", "#ad5b3e", -1921, 4, -55, 38, 8, 28);
  put("hip", "#505050", -1921, 9.7, -55, 39, 3.5, 29);
  for (let i = 0; i < 10; i++)
    put("box", "#405967", -1937 + i * 3.55, 4.4, -40.9, 2.5, 3, 0.23);
  for (const x of [-2022, -2008])
    put("box", "#743d27", x, 1.7, 74, 0.46, 3.4, 0.46);
  plaque(scene, "Griffith Recreation Complex", -2015, 3, 74.3, 0, 16, 2.65);
}

// Pre: loaded map. Post: adds two standalone scenic insets outside the main campus.
export function insets(scene, put, plaque) {
  coleman(scene, put, plaque);
  griffith(scene, put, plaque);
  for (const center of [-2000, 2000])
    for (let j = 0; j < 150; j++) {
      const angle = j * 2.4,
        radius = 106 + (j % 7) * 10;
      const x = center + Math.cos(angle) * radius,
        z = Math.sin(angle) * radius,
        y = parkHeight(x, z);
      put("pole", "#634939", x, y + 4, z, 0.94, 8, 0.94);
      put(
        "leaf",
        j % 2 ? "#577839" : "#486b3b",
        x,
        y + 9,
        z,
        12,
        13,
        11,
        angle,
      );
    }
}
