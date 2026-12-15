import * as T from "three";
import { bridgeHeight } from "./crossing.js";
import { plazaHeight } from "./cruz.js";
import { ucHeight } from "./uc.js";

// Pre: prepared map. Post: rasterizes metre-based obstacles at a two-meter grid spacing.
function obstacles(data) {
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 625;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.scale(0.5, 0.5);
  ctx.translate(560, 690);
  ctx.lineWidth = 2.6;
  for (const b of data.buildings) {
    ctx.fill(b.path);
    ctx.stroke(b.path);
  }
  ctx.fill(data.barriers);
  ctx.stroke(data.barriers);
  // Ground-level pedestrians must go around the solid north stair.
  ctx.fillRect(-358.2, 331, 6.4, 17.2);
  for (const [x, z, r] of [
    [-82, -94, 1.55],
    [95, -287, 4],
    [49, -236, 1.6],
  ]) {
    ctx.beginPath();
    ctx.arc(x, z, r, 0, 7);
    ctx.fill();
  }
  const image = ctx.getImageData(0, 0, 560, 625);
  const grid = new Int32Array(560 * 625);
  for (let i = 0; i < grid.length; i++) {
    const x = i % 560,
      z = Math.floor(i / 560);
    if (x < 8 || x > 551 || z < 5 || z > 616 || image.data[4 * i + 3] > 80)
      grid[i] = -1;
  }
  return grid;
}

// Pre: the target has an outdoor approach. Post: computes distances to all walkable cells once.
function groundRoute(data, stop) {
  const grid = obstacles(data),
    queue = new Int32Array(grid.length);
  // Pre: world coordinates. Post: returns the closest free grid sample.
  function cell(x, z) {
    const index = Math.floor((x + 560) / 2) + Math.floor((z + 690) / 2) * 560;
    for (let radius = 0; radius < 6; radius++) {
      for (let i = -radius; i <= radius; i++)
        for (let j = -radius; j <= radius; j++) {
          const p = index + i * 560 + j;
          if (grid[p] >= 0) return p;
        }
    }
    return -1;
  }
  const goal = cell(stop.x, stop.z),
    neighbors = [-560, 1, 560, -1, -559, 561, 559, -561];
  if (goal < 0) return null;
  grid[goal] = 1;
  queue[0] = goal;
  let end = 1;
  // Expand from the destination to allow deviations without replanning.
  for (let head = 0; head < end; head++) {
    const p = queue[head];
    for (const offset of neighbors) {
      const next = p + offset;
      if (grid[next] !== 0) continue;
      if (Math.abs(offset) > 1 && Math.abs(offset) !== 560) {
        const row = Math.sign(offset) * 560,
          col = offset - row;
        if (grid[p + row] < 0 || grid[p + col] < 0) continue;
      }
      grid[next] = grid[p] + 1;
      queue[end++] = next;
    }
  }
  // Pre: current outdoor position. Post: returns a descending path and its length.
  return function trace(state) {
    let p = cell(state.x, state.z);
    const points = [{ x: state.x, z: state.z }];
    if (p < 0 || grid[p] <= 0) return null;
    let length = 0;
    while (p !== goal) {
      let best = p,
        cost = Infinity;
      for (const offset of neighbors) {
        const next = p + offset;
        if (grid[next] < 1 || grid[next] >= grid[p]) continue;
        const row = Math.abs(offset) > 1 ? Math.sign(offset) * 560 : 0;
        if (grid[p + row] < 0 || grid[p + offset - row] < 0) continue;
        const score =
          ((next % 560) - (goal % 560)) ** 2 +
          (Math.floor(next / 560) - Math.floor(goal / 560)) ** 2;
        if (score < cost) {
          best = next;
          cost = score;
        }
      }
      if (best === p) return null;
      p = best;
      const x = (p % 560) * 2 - 559,
        z = Math.floor(p / 560) * 2 - 689;
      length += Math.hypot(x - points.at(-1).x, z - points.at(-1).z);
      points.push({ x, z });
    }
    return { points, length };
  };
}

// Pre: two positions on the bridge axis. Post: returns guidance samples along the upper level.
function bridgeRoute(from, to) {
  const steps = Math.max(1, Math.ceil(Math.abs(to - from) / 2));
  const points = [];
  for (let i = 0; i <= steps; i++)
    points.push({ x: -355, z: from + ((to - from) * i) / steps, deck: true });
  return points;
}

// Pre: an outdoor stop. Post: joins the pedestrian bridge to the ground routes at the stairs or glass doors.
export function routeField(data, stop) {
  const bridge = stop.number === 111;
  const landing = stop.z >= 388 && stop.x < -190;
  const stairs = { x: -355, z: 329 },
    doors = { x: -355, z: 390 };
  const direct = groundRoute(data, bridge ? stairs : stop);
  const toStairs = landing ? groundRoute(data, stairs) : null;
  const toDoors = !landing ? groundRoute(data, doors) : null;
  if (!direct) return null;
  // Pre: current player location. Post: traces the correct level, even directly beneath the deck.
  return function trace(state) {
    const north = state.z <= 331;
    const south = state.z >= 388 && state.x < -190;
    if (bridge) {
      if (state.deck)
        return {
          points: bridgeRoute(state.z, stop.z),
          length: Math.abs(state.z - stop.z),
        };
      const path = south ? toDoors(state) : direct(state);
      if (!path) return null;
      const entry = south ? doors : stairs;
      path.points.push(...bridgeRoute(entry.z, stop.z));
      path.length += Math.abs(entry.z - stop.z);
      path.transfer = south;
      return path;
    }
    // Prefer the crossing over the drive whenever the two endpoints are on opposite sides.
    if (!state.deck && !(landing && north) && !(south && stop.z <= 331))
      return direct(state);
    const entry = landing ? stairs : doors,
      exit = landing ? doors : stairs;
    const first = state.deck
      ? { points: [], length: 0 }
      : landing
        ? toStairs(state)
        : toDoors(state);
    const last = direct(exit);
    if (!first || !last) return null;
    const start = state.deck ? state.z : entry.z;
    return {
      points: [...first.points, ...bridgeRoute(start, exit.z), ...last.points],
      length: first.length + Math.abs(start - exit.z) + last.length,
      transfer: landing ? state.deck : !state.deck,
    };
  };
}

// Pre: camera's scene and map state. Post: exposes route selection, cancellation and guidance updates.
export function guidance(scene, data, state) {
  const panel = document.querySelector("#guideMe"),
    text = panel.querySelector("span"),
    arrow = panel.querySelector("strong");
  const markers = new T.InstancedMesh(
    new T.CylinderGeometry(0.27, 0.27, 0.06, 12),
    new T.MeshBasicMaterial({ color: "#ff790e" }),
    44,
  );
  markers.count = 0;
  markers.frustumCulled = false;
  scene.add(markers);
  let trace = null,
    destination;
  // Pre: optional active route. Post: removes route markers and banner.
  function clear() {
    trace = null;
    markers.count = 0;
    panel.hidden = true;
  }
  panel.querySelector("button").onclick = clear;
  // Pre: selected outdoor stop. Post: enables route overlay.
  function start(stop) {
    destination = stop;
    trace = routeField(data, stop);
    panel.hidden = false;
    update();
  }
  // Pre: current position and heading. Post: returns the visible route for the radar.
  function update() {
    markers.count = 0;
    if (!trace) return [];
    const path = trace(state);
    if (!path) {
      text.textContent = "Move into an open area to resume";
      arrow.textContent = "•";
      return [];
    }
    const { points, length } = path;
    const near = points[Math.min(4, points.length - 1)];
    arrow.style.transform =
      "rotate(" +
      (Math.atan2(near.x - state.x, state.z - near.z) + state.yaw) +
      "rad)";
    arrow.textContent = length < 5 ? "✓" : "↑";
    if (length < 5) arrow.style.transform = "";
    text.textContent =
      destination.name +
      (length < 5 ? " · Arrived" : " · " + Math.round(length) + " m");
    if (path.transfer && !document.querySelector("#level").hidden)
      text.textContent = state.deck
        ? "Exit to the sidewalk · F"
        : "Take the bridge · F";
    for (const p of points.slice(1, 45)) {
      markers.setMatrixAt(
        markers.count++,
        new T.Matrix4().makeTranslation(
          p.x,
          (p.deck ? bridgeHeight(p.x, p.z) : 0) +
            plazaHeight(p.x, p.z) +
            ucHeight(p.x, p.z) +
            0.19,
          p.z,
        ),
      );
    }
    markers.instanceMatrix.needsUpdate = true;
    return points;
  }
  return { clear, start, update };
}
