import * as T from "three";

// Pre: world position and outward angle. Post: installs a locally rendered nameplate.
function plaque(
  scene,
  text,
  x,
  y,
  z,
  angle,
  width,
  height,
  background = "#282627",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 768, 112);
  ctx.fillStyle = "#f87b24";
  ctx.fillRect(0, 103, 768, 9);
  ctx.font = "bold 58px sans-serif";
  ctx.fillStyle = "#fff7e6";
  ctx.textAlign = "center";
  ctx.fillText(text.toUpperCase(), 384, 72, 710);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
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
  for (const [name, x, z, tx, tz] of data.stops) {
    const b = data.buildings.find((entry) => entry.name === name);
    if (!b || [22, 32, 296].includes(b.key)) continue;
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
    plaque(
      scene,
      site ? "Construction • Keep out" : name,
      u + Math.sin(a) * 0.38,
      site ? 1.45 : 4.15,
      v + Math.cos(a) * 0.38,
      a,
      width,
      width / 7,
    );
  }
  for (const [x, z, label, a, color] of [
    [-158, -410, "Mercer Village", 0, "#222832"],
    [-176, -417.1, "Barnes & Noble", 0.3, "#244b41"],
    [-198, -414.3, "Margaritas", 0, "#a13f27"],
    [-214, -414.1, "Z Beans Coffee", 0, "#49332a"],
    [-185, -395.8, "Mercer Lofts", Math.PI, "#292b31"],
  ]) {
    const w = label === "Mercer Village" ? 16 : 10;
    put("box", "#263c48", x, 1.65, z, w, 3.3, 0.25, a);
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
  plaque(scene, "Mercer  •  Bears", -268, 8, 306, Math.PI, 32, 5);
  put("box", "#24252a", -268, 8, 306.3, 33, 5.6, 0.5);
  for (const dx of [-10, 10])
    put("box", "#343435", -268 + dx, 3, 306, 0.65, 6, 0.65);
}
