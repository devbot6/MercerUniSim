import * as T from "three";

// Pre: world position and outward angle. Post: installs a locally rendered nameplate.
export function plaque(
  scene,
  text,
  x,
  y,
  z,
  angle,
  width,
  height,
  background = "#282627",
  chapter = false,
  ink = "#fff7e6",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 768, 112);
  ctx.fillStyle = "#f87b24";
  if (ink === "#fff7e6") ctx.fillRect(0, 103, 768, 9);
  if (chapter) {
    ctx.translate(384, 0);
    ctx.scale(1.85, 1);
    ctx.translate(-384, 0);
  }
  ctx.font = chapter ? "bold 91px Georgia" : "bold 58px sans-serif";
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.fillText(text.toUpperCase(), 384, chapter ? 84 : 72, 710);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  const sign = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map: texture }),
  );
  sign.rotation.y = angle;
  sign.position.set(x, y, z);
  scene.add(sign);
}

// Pre: prepared destinations. Post: labels building approaches and dresses Village shop windows.
export function signs(scene, put, data) {
  for (const { name, x, z, b } of data.stops) {
    if (
      !b ||
      b.letters ||
      b.landingCustom ||
      [1, 3, 22, 32, 296].includes(b.key)
    )
      continue;
    const r = b.rings[0];
    let closest = Infinity,
      wall;
    // Find the nearest substantial wall facing the arriving visitor.
    for (let i = 0; i < r.length; i += 2) {
      const dx = r[(i + 2) % r.length] - r[i],
        dz = r[(i + 3) % r.length] - r[i + 1],
        w = Math.hypot(dx, dz);
      if (w < 6) continue;
      const t = T.MathUtils.clamp(
        ((x - r[i]) * dx + (z - r[i + 1]) * dz) / (w * w),
        0.32,
        0.68,
      );
      const u = r[i] + t * dx,
        v = r[i + 1] + t * dz,
        d = Math.hypot(u - x, v - z);
      if (d >= closest) continue;
      const a =
        Math.atan2(-dz, dx) + ((x - u) * -dz + (z - v) * dx < 0 ? Math.PI : 0);
      closest = d;
      wall = { u, v, a, w };
    }
    if (!wall) continue;
    const { u, v, a, w } = wall,
      site = b.key === 10,
      width = Math.min(w * 0.62, site ? 6 : 9);
    // Mount projecting entrance signs clear of balconies and covered porticos.
    const relief = site ? 0.38 : b.key === 1256 ? 1.78 : 0.76;
    plaque(
      scene,
      site ? "Construction • Keep out" : name,
      u + Math.sin(a) * relief,
      site ? 1.45 : 4.15,
      v + Math.cos(a) * relief,
      a,
      width,
      width / 7,
    );
  }
  for (const [number, label, x, z, a, color] of data.shops) {
    if (number >= 119) continue;
    const w =
      number === 13
        ? 18
        : number === 4 || number === 5 || number === 6 || number === 7
          ? 7
          : 10;
    put("box", "#263c48", x, 1.65, z, w, 3.3, 0.25, a);
    // Warm interior panels and a pair of framed entry doors distinguish the retail fronts.
    for (const side of [-1, 1]) {
      const u = x + side * w * 0.31 * Math.cos(a) + 0.14 * Math.sin(a),
        v = z - side * w * 0.31 * Math.sin(a) + 0.14 * Math.cos(a);
      put("box", "#c2a272", u, 2.5, v, w * 0.31, 0.42, 0.05, a);
      put("box", color, u, 1.04, v, w * 0.34, 0.62, 0.06, a);
      put(
        "box",
        "#ecd6b9",
        x + side * 0.83 * Math.cos(a) + 0.21 * Math.sin(a),
        1.49,
        z - side * 0.83 * Math.sin(a) + 0.21 * Math.cos(a),
        0.11,
        2.92,
        0.09,
        a,
      );
      put(
        "box",
        "#fec37a",
        x + side * 0.19 * Math.cos(a) + 0.26 * Math.sin(a),
        1.33,
        z - side * 0.19 * Math.sin(a) + 0.26 * Math.cos(a),
        0.06,
        0.48,
        0.09,
        a,
      );
    }
    for (let j = -w / 2; j <= w / 2; j += 2)
      put(
        "box",
        "#e6d7be",
        x + j * Math.cos(a),
        1.7,
        z - j * Math.sin(a),
        0.12,
        3.4,
        0.38,
        a,
      );
    put("box", color, x, 3.42, z, w + 0.4, 0.24, 2.8, a);
    plaque(
      scene,
      label,
      x + Math.sin(a) * 1.32,
      4.25,
      z + Math.cos(a) * 1.32,
      a,
      w,
      1.52,
      color,
    );
  }
  plaque(scene, "Mercer  •  Bears", -268, 8, 163, 0, 32, 5);
  put("box", "#24252a", -268, 8, 162.7, 33, 5.6, 0.5);
  for (const dx of [-10, 10])
    put("box", "#343435", -268 + dx, 3, 163, 0.65, 6, 0.65);
}
