import * as T from "three";

// Pre: world coordinates. Post: returns stair or deck level along the campus crossing.
export function bridgeHeight(x, z) {
  if (Math.abs(x + 355) > 3.18 || z < 331 || z > 394) return 0;
  const distance = z - 331;
  // Two runs of eighteen treads straddle a two-metre rest landing.
  const climb =
    Math.min(7.56, distance) + Math.max(0, Math.min(7.56, distance - 9.56));
  return (6.1 * climb) / 15.12;
}

// Pre: well-defined player position. Post: selects the upper walk when approaching by stair.
export function bridgeStep(s, x, z) {
  if (s.deck && z > 331 && (Math.abs(x + 355) > 2.56 || z > 392.55))
    return false;
  if (!s.deck && z > 331 && z < 349 && Math.abs(x + 355) < 3.1) {
    if (s.z > 331 || Math.abs(x + 355) > 2.56) return false;
    s.deck = true;
  }
  if (z <= 331) s.deck = false;
  return true;
}

// Pre: player and on-screen controls. Post: allows switching levels through the glass entry.
export function levelControl(s, rig) {
  const button = document.querySelector("#level");
  // Pre: near a door. Post: exits facing the chosen level, without crossing through a wall.
  function change() {
    if (button.hidden) return;
    s.deck = !s.deck;
    s.x = -355;
    // The street exit faces the shops. The upper exit faces the campus end of the bridge.
    s.z = 387.9;
    s.yaw = s.deck ? 0 : Math.PI / 2;
    rig.rotation.y = s.yaw;
    s.pitch = 0.035;
    s.y = 0;
    s.velocity = 0;
  }
  button.onclick = change;
  // Pre: key outside menu. Post: operates the same control as the touch button.
  addEventListener("keydown", (e) => {
    if (
      e.code === "KeyF" &&
      !e.repeat &&
      !document.querySelector("dialog[open]")
    )
      change();
  });
  // Pre: refreshed position. Post: offers the entrance action only near the doors.
  return function update() {
    button.hidden = Math.abs(s.x + 355) > 3.3 || s.z < 387 || s.z > 394;
    if (button.hidden) return;
    const label = s.deck ? "Exit to sidewalk · F" : "Up to bridge · F";
    if (button.textContent !== label) button.textContent = label;
  };
}

// Pre: coordinates in metres. Post: connects two points with an oriented steel member.
function beam(scene, a, b, radius, material, geometry) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b);
  const member = new T.Mesh(geometry, material);
  member.position.lerpVectors(start, end, 0.5);
  member.scale.set(radius, start.distanceTo(end), radius);
  member.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    end.sub(start).normalize(),
  );
  member.castShadow = radius > 0.05;
  scene.add(member);
}

// Pre: batch writer. Post: models the paired tied arches, crossed hangers and upper doors.
export function crossing(scene, put, plaque) {
  const steel = "#30363d",
    orange = "#be4827",
    stone = "#e3d2b7";
  const geometry = new T.CylinderGeometry(1, 1, 1, 7);
  const dark = new T.MeshStandardMaterial({ color: steel }),
    paint = new T.MeshStandardMaterial({ color: orange });
  // Pre: span fraction from the north springing. Post: evaluates the arch centerline.
  function arch(t) {
    return 6.46 + 4 * 10.2 * t * (1 - t);
  }
  put("box", steel, -355, 5.65, 371.1, 6.5, 0.74, 46);
  put("box", "#e2d1b8", -355, 6.04, 371.1, 6.21, 0.12, 46);
  for (const z of [350.7, 391.6])
    for (const dx of [-2.45, 2.45]) {
      put("box", "#954e38", -355 + dx, 2.75, z, 1.26, 5.5, 1.54);
      for (const y of [0.5, 5.12])
        put("box", stone, -355 + dx, y, z, 1.55, 0.74, 1.86);
    }
  for (const side of [-1, 1]) {
    const x = -355 + side * 3;
    for (let i = 0; i < 36; i++) {
      const t = i / 36,
        u = (i + 1) / 36,
        z = 351 + 42 * t,
        next = 351 + 42 * u;
      beam(scene, [x, arch(t), z], [x, arch(u), next], 0.208, dark, geometry);
      beam(
        scene,
        [x - side * 0.08, arch(t) - 0.14, z],
        [x - side * 0.08, arch(u) - 0.14, next],
        0.124,
        paint,
        geometry,
      );
      if (i % 3 === 0 && i > 0) {
        put("box", steel, -355, arch(t), z, 6.15, 0.24, 0.27);
        for (const offset of [-2.83, 2.83])
          beam(
            scene,
            [x, 6.05, z + offset],
            [x, arch(t), z],
            0.028,
            dark,
            geometry,
          );
      }
    }
    for (const y of [6.19, 7.42]) put("box", steel, x, y, 371, 0.105, 0.11, 46);
    for (let i = 0; i < 92; i++) {
      const z = 348 + i * 0.5;
      put(
        "pole",
        steel,
        x,
        6.81,
        z,
        i % 5 === 0 ? 0.1 : 0.035,
        1.29,
        i % 5 === 0 ? 0.1 : 0.035,
      );
    }
  }
  // Stepped masonry base, full-width middle landing, and rails following both flights.
  for (let i = 0; i <= 36; i++) {
    const len = i === 18 ? 2 : 0.42,
      z = 331 + i * 0.42 + (i > 18 ? 1.58 : 0);
    const y = bridgeHeight(-355, z + len);
    put("box", "#a7583f", -355, y / 2, z + len / 2, 6.2, y, len + 0.01);
    put("box", stone, -355, y - 0.035, z + len / 2, 6.23, 0.07, len + 0.018);
    for (const dx of [-2.87, 2.87]) {
      if (i % 3 === 0)
        put("pole", steel, -355 + dx, y + 0.57, z, 0.075, 1.14, 0.075);
      beam(
        scene,
        [-355 + dx, bridgeHeight(-355, z) + 1.15, z],
        [-355 + dx, y + 1.15, z + len],
        0.055,
        dark,
        geometry,
      );
    }
  }
  // Masonry lift tower at the campus abutment.
  put("box", "#974833", -360.5, 4.74, 349.5, 4.9, 9.48, 5.8);
  put("box", stone, -360.5, 9.48, 349.5, 5.44, 0.42, 6.3);
  put("hip", steel, -360.5, 10.48, 349.5, 5.62, 1.74, 6.51);
  for (const y of [1.6, 7.63])
    put("box", "#445764", -360.5, y, 346.51, 2.84, 3, 0.18);
  plaque(scene, "Mercer Landing", -360.5, 4.25, 346.43, Math.PI, 4.48, 0.8);
}
