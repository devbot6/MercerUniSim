import { insetMap } from "./insets.js";
import * as T from "three";
import { surface } from "./world.js";
import { guidance } from "./directions.js";

// Pre: pixel coordinates. Post: marks the player's compass heading.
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

// Pre: directory entry. Post: returns a compact building reference.
function badge(stop) {
  return stop.number || stop.keywords || "•";
}

// Pre: map search string. Post: ignores typography differences in names and room searches.
function normalize(text) {
  return text
    .toLowerCase()
    .replaceAll("&", "and")
    .replace(/[^a-z0-9α-ω]/gu, "");
}

// Pre: directory, base map and player available. Post: installs search, area filtering and travel actions.
function directory(data, base, state, visit, route) {
  const atlas = document.querySelector("#atlas"),
    ctx = atlas.getContext("2d"),
    guide = document.querySelector("#guide"),
    input = guide.querySelector("input"),
    results = document.querySelector("#results"),
    group = document.querySelector("#group");
  const insets = [
    {
      name: "Coleman Hill Park",
      group: "Off campus",
      x: 1984,
      z: 5,
      tx: 2000,
      tz: -47,
      host: "Near Mercer Law",
    },
    {
      name: "Benjy Griffith Family Recreation Complex",
      group: "Off campus",
      x: -2015,
      z: 92,
      tx: -2015,
      tz: 74,
      host: "Recreation fields",
    },
  ];
  const groups = [
    "Landmarks",
    "Academics",
    "Campus life",
    "Greek Village",
    "Housing",
    "Athletics",
    "Mercer Village",
    "Mercer Landing",
    "Off campus",
  ];
  for (const value of groups) group.add(new Option(value, value));
  let pins = [],
    visible = [],
    selected;
  const ordered = [...data.stops];
  // Pre: two stops. Post: keeps the landmarks first, then sorts by guide number.
  ordered.sort((a, b) =>
    a.group === "Landmarks" && b.group === "Landmarks"
      ? 0
      : a.group === "Landmarks"
        ? -1
        : b.group === "Landmarks"
          ? 1
          : parseInt(a.number || 999) - parseInt(b.number || 999),
  );
  // Pre: filtered entries. Post: fits the map to the area and draws legible pins.
  function paint() {
    const subset =
      visible.length && visible.length < data.stops.length
        ? visible
        : data.stops;
    let west = Infinity,
      east = -Infinity,
      north = Infinity,
      south = -Infinity;
    for (const stop of subset) {
      const x = stop.b?.x ?? stop.x,
        z = stop.b?.z ?? stop.z;
      west = Math.min(west, x);
      east = Math.max(east, x);
      north = Math.min(north, z);
      south = Math.max(south, z);
    }
    const scale = Math.min(
        4.8,
        724 / (east - west + 20),
        936 / (south - north + 20),
      ),
      ox = 410 - ((west + east) * scale) / 2,
      oz = 520 - ((north + south) * scale) / 2;
    ctx.fillStyle = "#bdd09f";
    ctx.fillRect(0, 0, 820, 1040);
    ctx.drawImage(
      base,
      ox - 800 * scale,
      oz - 800 * scale,
      1600 * scale,
      1600 * scale,
    );
    pins = [];
    for (const stop of selected ? [selected, ...visible] : visible) {
      const u = ox + (stop.b?.x ?? stop.x) * scale,
        v = oz + (stop.b?.z ?? stop.z) * scale;
      if (pins.some((pin) => Math.hypot(pin.u - u, pin.v - v) < 46)) continue;
      pins.push({ u, v, stop });
    }
    for (const { u, v, stop } of pins) {
      ctx.beginPath();
      ctx.arc(u, v, 23, 0, 7);
      ctx.fillStyle = stop === selected ? "#e65c0a" : "#272623";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.font = "bold 21px sans-serif";
      ctx.fillText(badge(stop), u, v + 7, 40);
    }
    arrow(ctx, ox + state.x * scale, oz + state.z * scale, state.yaw);
    if (selected) {
      const u = Math.max(
          205,
          Math.min(615, ox + (selected.b?.x ?? selected.x) * scale),
        ),
        v = Math.max(90, oz + (selected.b?.z ?? selected.z) * scale);
      ctx.fillStyle = "#272623";
      ctx.beginPath();
      ctx.roundRect(u - 201, v - 86, 402, 54, 14);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 25px sans-serif";
      ctx.fillText(selected.name, u, v - 50, 379);
    }
  }
  // Pre: a visible stop. Post: renders its travel and walking actions.
  function row(stop) {
    const outer = document.createElement("div"),
      button = document.createElement("button"),
      walk = document.createElement("button"),
      number = document.createElement("b"),
      label = document.createElement("span"),
      sub = document.createElement("small");
    outer.className = "result";
    number.textContent = badge(stop);
    label.textContent = stop.name;
    sub.textContent = stop.host
      ? "At " + stop.host
      : stop.keywords || stop.group;
    label.append(sub);
    button.append(number, label);
    button.title = "Travel to " + stop.name;
    walk.textContent = "Walk";
    walk.title = "Show directions to " + stop.name;
    walk.setAttribute("aria-label", walk.title);
    // Pre: activated place. Post: travels directly to its approach.
    button.onclick = () => {
      route.clear();
      visit(stop);
      guide.close();
    };
    // Pre: activated walking option. Post: stays in place with guidance.
    walk.onclick = () => {
      route.start(stop);
      guide.close();
    };
    // Pre: hovered place. Post: highlights its point even in a crowded cluster.
    outer.onmouseenter = () => {
      if (stop.group !== "Off campus") {
        selected = stop;
        paint();
      }
    };
    outer.append(button);
    if (stop.group !== "Off campus" && Math.abs(state.x) < 1500)
      outer.append(walk);
    results.append(outer);
  }
  // Pre: search query or group change. Post: replaces result list and pin set.
  function draw() {
    const query = normalize(input.value);
    results.replaceChildren();
    visible = [];
    selected = null;
    for (const stop of ordered) {
      if (
        group.value &&
        stop.group !== group.value &&
        stop.district !== group.value
      )
        continue;
      if (query === "uc" && stop.number !== 73) continue;
      const key = normalize(
        [
          stop.name,
          stop.host,
          stop.keywords,
          stop.district,
          stop.number === 73 ? "stairs" : "",
        ].join(" ") +
          " " +
          stop.group,
      );
      if (
        query &&
        (/^\d{1,3}[a-d]?$/.test(query) || !key.includes(query)) &&
        String(stop.number || "").toLowerCase() !== query
      )
        continue;
      visible.push(stop);
      row(stop);
    }
    for (const stop of insets) {
      if (
        (group.value && group.value !== "Off campus") ||
        !normalize(stop.name).includes(query)
      )
        continue;
      row(stop);
    }
    if (!results.children.length) results.textContent = "No matching places";
    const offsite =
      group.value === "Off campus" ||
      (visible.length === 0 && results.children.length > 0);
    guide.querySelector(".hint").textContent = offsite
      ? "These separate scenes are reached by map travel."
      : Math.abs(state.x) > 1500
        ? "Select a campus stop to return to the main map."
        : "Choose a name to travel there or Walk for directions.";
    atlas.hidden = offsite;
    results.scrollTop = 0;
    paint();
  }
  // Pre: click within the canvas. Post: reveals the selected place in the results.
  atlas.onclick = (e) => {
    const scale = Math.min(atlas.clientWidth / 820, atlas.clientHeight / 1040);
    let distance = 52,
      index = -1;
    for (const { u, v, stop } of pins) {
      const d = Math.hypot(
        (e.offsetX - atlas.clientWidth / 2) / scale + 410 - u,
        (e.offsetY - atlas.clientHeight / 2) / scale + 520 - v,
      );
      if (d < distance) {
        selected = stop;
        index = visible.indexOf(stop);
        distance = d;
      }
    }
    if (index < 0) return;
    const row = results.children[index];
    row.scrollIntoView({ block: "nearest" });
    row.firstElementChild.focus({ preventScroll: true });
    paint();
  };
  // Pre: map requested. Post: toggles travel menu.
  function toggle() {
    if (guide.open) return guide.close();
    group.value = "";
    input.value = "";
    guide.showModal();
    draw();
  }
  input.oninput = draw;
  group.onchange = draw;
  document.querySelector("#map").onclick = document.querySelector(
    "#radar",
  ).onclick = toggle;
  // Pre: help requested. Post: opens controls.
  document.querySelector("#help").onclick = () =>
    document.querySelector("#controls").showModal();
  for (const dialog of document.querySelectorAll("dialog")) {
    // Pre: active dialog. Post: closes it.
    dialog.querySelector(".close").onclick = () => dialog.close();
  }
  // Pre: key outside form input. Post: handles map and label shortcuts.
  addEventListener("keydown", (e) => {
    if (
      e.repeat ||
      e.target === input ||
      e.target === group ||
      document.querySelector("#controls").open
    )
      return;
    if (e.code === "KeyM") toggle();
    if (e.code === "KeyL") document.querySelector("#labels").click();
  });
}

// Pre: active camera. Post: creates projection labels and compass overlay.
function wayfinding(data, camera, state) {
  const layer = document.querySelector("#names"),
    compass = document.querySelector("#compass"),
    button = document.querySelector("#labels");
  const pool = [];
  for (let i = 0; i < 8; i++) {
    const tag = document.createElement("div");
    tag.className = "tag";
    layer.append(tag);
    pool.push(tag);
  }
  // Pre: change in preference. Post: hides or reveals directional place tags.
  button.onclick = () => {
    layer.hidden = !layer.hidden;
    button.setAttribute("aria-pressed", String(!layer.hidden));
  };
  // Pre: current viewpoint. Post: shows separated nearby labels in the viewing direction.
  return function project() {
    const bearing =
      (360 - (Math.round((state.yaw * 180) / Math.PI) % 360)) % 360;
    compass.textContent =
      ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
        Math.round(bearing / 45) % 8
      ] +
      "  ·  " +
      bearing +
      "°";
    if (layer.hidden) return;
    camera.updateMatrixWorld();
    const candidates = [];
    layer.classList.toggle("aerial", state.aerial);
    for (const stop of data.stops) {
      const { b, host, tx, tz } = stop;
      if (
        host ||
        (!b &&
          stop.group !== "Athletics" &&
          stop.group !== "Mercer Village" &&
          stop.group !== "Mercer Landing" &&
          ![
            "Cruz Plaza",
            "Jesse Mercer Statue",
            "Bronze Bear Statue at Cruz Plaza",
            "Mercer Pedestrian Bridge",
          ].includes(stop.name))
      )
        continue;
      const targetZ = stop.number === 111 ? 372 : tz;
      const d = Math.hypot(tx - state.x, targetZ - state.z);
      // The bridge encompasses the deck. Pin its sign at midspan, clear of the Lofts entrance.
      if (stop.number === 111 && state.deck) continue;
      if (stop.number === 58 && Math.hypot(state.x + 28, state.z + 106) < 54)
        continue;
      if (
        !state.aerial &&
        (d < 6 ||
          d > 135 ||
          Math.hypot(stop.x - state.x, stop.z - state.z) > 110)
      )
        continue;
      const y =
        b?.key === 22
          ? 19
          : b?.key === 10
            ? 3.1
            : b
              ? Math.min(12, b.h * 0.73)
              : stop.name.includes("Bridge")
                ? 9
                : stop.group.startsWith("Mercer ")
                  ? 6.6
                  : 5.2;
      const point = new T.Vector3(
        tx,
        stop.number === 111 ? 18 : y,
        targetZ,
      ).project(camera);
      if (point.z > 1 || point.z < 0) continue;
      const x = ((point.x + 1) * innerWidth) / 2,
        top = ((1 - point.y) * innerHeight) / 2;
      if (
        x < 95 ||
        x > innerWidth - 95 ||
        top > innerHeight * (state.aerial ? 0.83 : 0.62) ||
        top < 85 ||
        (innerWidth < 960 && x < 184 && top < 240)
      )
        continue;
      candidates.push({ stop, x, top, d, rank: d + Math.abs(point.x) * 35 });
    }
    // Pre: two candidates. Post: ranks nearby centered sights first.
    candidates.sort((a, b) => a.rank - b.rank);
    const used = [];
    for (const candidate of candidates) {
      const { stop, x, top, d } = candidate;
      if (state.aerial && x < 245 && top > innerHeight - 255) continue;
      if (!state.aerial && data.obscured(state.x, state.z, stop)) continue;
      if (
        used.some(
          (other) =>
            Math.abs(x - other.x) < 225 && Math.abs(top - other.top) < 81,
        )
      )
        continue;
      const tag = pool[used.length];
      tag.hidden = false;
      tag.style.left = x + "px";
      tag.style.top = top + "px";
      const label = stop.name
        .replace(" Administration Building", " Admin")
        .replace("University Center & Hawkins Arena", "University Center");
      tag.textContent = label + "  ·  " + Math.round(d) + " m";
      used.push(candidate);
      if (
        used.length >=
        (state.aerial ? (innerWidth < 720 ? 3 : 8) : innerWidth < 720 ? 1 : 3)
      )
        break;
    }
    for (let i = used.length; i < pool.length; i++) pool[i].hidden = true;
  };
}

// Pre: ready player and camera. Post: wires map, travel and nearby landmark indicators.
export function navigation(data, state, go, camera) {
  const base = surface(data, true),
    mini = document.querySelector("#mini").getContext("2d");
  const route = guidance(camera.parent, data, state),
    project = wayfinding(data, camera, state);
  let arrived;
  // Pre: outdoor stop. Post: preserves its selected name near arrival.
  function visit(stop) {
    arrived = stop;
    go(stop.name, stop.x, stop.z, stop.tx, stop.tz);
  }
  directory(data, base, state, visit, route);
  visit(data.stops[0]);
  // Pre: updated position. Post: recenters radar, labels the nearest stop and updates the route.
  return function update() {
    project();
    mini.drawImage(
      base,
      180 - (800 + state.x) * 2,
      180 - (800 + state.z) * 2,
      3200,
      3200,
    );
    if (Math.abs(state.x) > 1500) insetMap(mini, state);
    let best = 110,
      nearest;
    for (const stop of data.stops) {
      if (stop.host || (stop.number === 111 && !state.deck && state.z > 355))
        continue;
      const d = Math.min(
        Math.hypot(stop.x - state.x, stop.z - state.z),
        Math.hypot(stop.tx - state.x, stop.tz - state.z) + 3,
      );
      if (d < best) {
        best = d;
        nearest = stop;
      }
      if (!stop.b || Math.hypot(stop.b.x - state.x, stop.b.z - state.z) > 76)
        continue;
      mini.fillStyle = "#44362b";
      mini.textAlign = "center";
      mini.font = "bold 19px sans-serif";
      mini.fillText(
        stop.number || "",
        180 + (stop.b.x - state.x) * 2,
        186 + (stop.b.z - state.z) * 2,
      );
    }
    const path = route.update();
    mini.beginPath();
    for (const p of path)
      mini.lineTo(180 + (p.x - state.x) * 2, 180 + (p.z - state.z) * 2);
    mini.strokeStyle = "#eb5415";
    mini.lineWidth = 7;
    mini.stroke();
    arrow(mini, 180, 180, state.yaw);
    if (
      Math.abs(state.x) < 1500 &&
      arrived &&
      Math.hypot(arrived.x - state.x, arrived.z - state.z) > 9
    )
      arrived = null;
    const stop = state.deck
      ? data.stops.find((item) => item.number === 111)
      : arrived || nearest;
    document.querySelector("#place span").textContent = stop
      ? (stop.number ? "#" + stop.number + "  ·  " : "") + stop.name
      : "Mercer University";
  };
}
