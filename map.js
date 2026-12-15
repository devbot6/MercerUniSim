import { surface } from "./world.js";

// Pre: prepared map. Post: returns named stops with safe approach points.
export function places(data) {
  const stops = [
    ["Historic Quad", 72, -253, 102, -297.5],
    ["Cruz Plaza", -27, -80, -27, -95],
    ["Five Star Stadium", -268, 198, -268, 306],
    ["Mercer Village", -168, -403, -158, -416],
    ["Tattnall Square Park", 201, -462, 204, -545],
    ["Claude Smith Field", -398, 157, -398, 90],
    ["Black Field", -197, 116, -150, 138],
    ["Greek Village", -219, -180, -192, -172],
    ["Mercer Landing", -310, 380, -310, 415],
    ["Science & Innovation Quad", 79, 103, 24, 74],
    ["Jesse Mercer Plaza", 39, -221, 38, -245],
    ["Cruz Plaza Bear", -27, -88, -27, -95],
    ["Barnes & Noble", -176, -405, -176, -418],
    ["Z Beans Coffee", -214, -405, -214, -416],
    ["Margaritas", -198, -405, -198, -415],
  ];
  for (const b of data.buildings) {
    if (
      !b.name ||
      b.name.includes("Tindall") ||
      b.key === 32 ||
      b.key === 9 ||
      b.key === 1245 ||
      b.key === 34 ||
      b.key === 1250 ||
      Math.abs(b.x) > 490 ||
      b.z < -480 ||
      b.z > 500
    )
      continue;
    // Probe several directions so even irregular footprints have a clear arrival.
    let found = false;
    for (let radius = 12; radius < 130 && !found; radius += 3)
      for (let i = 0; i < 16; i++) {
        const a = -0.588 + (i * Math.PI) / 8,
          x = b.x + Math.sin(a) * radius,
          z = b.z + Math.cos(a) * radius;
        if (
          data.blocked(x, z) ||
          data.blocked(x - 8 * Math.sin(a), z - 8 * Math.cos(a)) ||
          data.blocked(x + 9 * Math.sin(a), z + 9 * Math.cos(a))
        )
          continue;
        stops.push([b.name, x, z, b.x, b.z]);
        found = true;
        break;
      }
  }
  return stops;
}

// Pre: canvas context in pixels. Post: marks player heading.
function arrow(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-angle);
  ctx.fillStyle = "#ff6715";
  ctx.strokeStyle = "white";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  const p = new Path2D("M0 -25 L18 19 L0 11 L-18 19 Z");
  ctx.stroke(p);
  ctx.fill(p);
  ctx.restore();
}

// Pre: map, controls and traveler ready. Post: wires search, travel and radar.
export function navigation(data, state, go) {
  const stops = data.stops,
    base = surface(data, true),
    mini = document.querySelector("#mini").getContext("2d");
  const atlas = document.querySelector("#atlas"),
    ctx = atlas.getContext("2d"),
    guide = document.querySelector("#guide"),
    input = guide.querySelector("input"),
    results = document.querySelector("#results");
  let pins = [];
  // Pre: valid stop. Post: places player and closes map.
  function travel(stop) {
    go(...stop);
    guide.close();
  }
  // Pre: open map. Post: syncs visible pins with search results.
  function draw() {
    results.replaceChildren();
    pins = [];
    ctx.drawImage(base, -230, -62, 1280, 1280);
    for (const [i, stop] of stops.entries()) {
      const [name, x, z] = stop;
      if (!name.toLowerCase().includes(input.value.trim().toLowerCase()))
        continue;
      const button = document.createElement("button"),
        badge = document.createElement("b");
      badge.textContent = i + 1;
      button.append(badge, name);
      // Pre: selected destination. Post: starts the visit.
      button.onclick = () => travel(stop);
      results.append(button);
      const u = 410 + x * 0.8,
        v = 578 + z * 0.8;
      pins.push({ u, v, stop });
      ctx.beginPath();
      ctx.arc(u, v, 16, 0, 7);
      ctx.fillStyle = "#282622";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(i + 1, u, v + 6);
    }
    if (!pins.length) results.textContent = "No matching places";
    arrow(ctx, 410 + state.x * 0.8, 578 + state.z * 0.8, state.yaw);
  }
  // Pre: atlas click. Post: travels to nearest visible marker in range.
  atlas.onclick = (e) => {
    const scale = Math.min(atlas.clientWidth / 820, atlas.clientHeight / 1040);
    let distance = 38,
      nearest;
    for (const { u, v, stop } of pins) {
      const d = Math.hypot(
        (e.offsetX - atlas.clientWidth / 2) / scale + 410 - u,
        (e.offsetY - atlas.clientHeight / 2) / scale + 520 - v,
      );
      if (d < distance) {
        nearest = stop;
        distance = d;
      }
    }
    if (nearest) travel(nearest);
  };
  // Pre: map requested. Post: shows or dismisses travel menu.
  function toggle() {
    if (guide.open) return guide.close();
    input.value = "";
    guide.showModal();
    draw();
    results.scrollTop = 0;
  }
  input.oninput = draw;
  document.querySelector("#map").onclick = document.querySelector(
    "#radar",
  ).onclick = toggle;
  // Pre: help requested. Post: shows controls.
  document.querySelector("#help").onclick = () =>
    document.querySelector("#controls").showModal();
  for (const dialog of document.querySelectorAll("dialog")) {
    // Pre: active dialog. Post: closes it.
    dialog.querySelector(".close").onclick = () => dialog.close();
  }
  // Pre: shortcut outside search. Post: toggles the map.
  addEventListener("keydown", (e) => {
    if (
      e.code === "KeyM" &&
      !e.repeat &&
      e.target !== input &&
      !document.querySelector("#controls").open
    )
      toggle();
  });
  go(...stops[0]);
  // Pre: updated position. Post: recenters radar and displays closest landmark.
  return function update() {
    mini.drawImage(
      base,
      180 - (800 + state.x) * 2,
      180 - (800 + state.z) * 2,
      3200,
      3200,
    );
    arrow(mini, 180, 180, state.yaw);
    let best = 100,
      name = "Mercer University";
    for (const [label, x, z] of stops) {
      const d = Math.hypot(x - state.x, z - state.z);
      if (d < best) {
        best = d;
        name = label;
      }
    }
    document.querySelector("#place span").textContent = name;
  };
}
