import { insets, insetBlocked } from "./insets.js";
import { detailMaterial } from "./materials.js";
import { architecture } from "./architecture.js";
import { athletics } from "./athletics.js";
import { chapterHouse, villageWalks } from "./village.js";
import { catalog, sizeChapters } from "./directory.js";
import { landscaping, hardscape } from "./grounds.js";
import { signs, plaque } from "./signs.js";
import * as T from "three";
import { godsey } from "./landmarks.js";
import { cruz, cruzGround, plazaBarriers } from "./cruz.js";
import { prepareLanding, landing, landingGround } from "./landing.js";
import { ucBarriers } from "./uc.js";
import { crossing } from "./crossing.js";

// Pre: flat coordinate pairs. Post: returns a closed shape.
function outline(r) {
  const path = new Path2D();
  for (let i = 0; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]);
  path.closePath();
  return path;
}

// Pre: loaded map. Post: indexes bounds and collision paths.
export function prepare(data) {
  catalog(data);
  data.barriers = new Path2D();
  prepareLanding(data);
  ucBarriers(data.barriers);
  plazaBarriers(data.barriers);
  data.barriers.rect(-362.95, 346.6, 4.9, 5.8);
  // The glass vestibule projects ahead of the mapped facade. Keep both cameras outside it.
  data.barriers.rect(-360.65, 392.95, 11.3, 1.1);
  const ctx = document.createElement("canvas").getContext("2d");
  for (const b of data.buildings) {
    const r = b.rings[0],
      xs = [],
      zs = [];
    for (let i = 0; i < r.length; i += 2) {
      xs.push(r[i]);
      zs.push(r[i + 1]);
    }
    b.x = (Math.min(...xs) + Math.max(...xs)) / 2;
    b.z = (Math.min(...zs) + Math.max(...zs)) / 2;
    b.rx = Math.max(...xs) - b.x;
    b.rz = Math.max(...zs) - b.z;
    b.path = outline(r);
  }
  sizeChapters(data);
  // Pre: line segment and associated building. Post: hides labels behind nearer facades.
  data.obscured = function (x, z, stop) {
    const dx = stop.tx - x,
      dz = stop.tz - z,
      steps = Math.ceil(Math.hypot(dx, dz) / 1.7);
    for (const b of data.buildings) {
      if (
        b === stop.b ||
        b.key === 10 ||
        Math.abs(b.x - x - dx / 2) > b.rx + Math.abs(dx / 2) ||
        Math.abs(b.z - z - dz / 2) > b.rz + Math.abs(dz / 2)
      )
        continue;
      for (let i = 1; i < steps - 1; i++) {
        const u = x + (dx * i) / steps,
          v = z + (dz * i) / steps;
        if (
          Math.abs(b.x - u) < b.rx &&
          Math.abs(b.z - v) < b.rz &&
          ctx.isPointInPath(b.path, u, v)
        )
          return true;
      }
    }
    return false;
  };
  // Pre: world coordinates. Post: reports obstacles, including construction.
  data.blocked = function (x, z) {
    if (Math.abs(x) > 1500) return insetBlocked(x, z);
    if (Math.abs(x) > 545 || z < -680 || z > 545) return true;
    for (const b of data.buildings)
      if (
        Math.abs(x - b.x) <= b.rx &&
        Math.abs(z - b.z) <= b.rz &&
        ctx.isPointInPath(b.path, x, z)
      )
        return true;
    return (
      Math.hypot(x - 49, z + 236) < 1.6 ||
      (x < 0 && ctx.isPointInPath(data.barriers, x, z)) ||
      Math.hypot(x + 82, z + 94) < 1.16 ||
      Math.hypot(x - 95, z + 287) < 3.7
    );
  };
}

// Pre: prepared data. Post: paints a north-up surface with optional map footprints.
export function surface(data, map) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = map ? 2048 : 4096;
  const c = canvas.getContext("2d"),
    scale = canvas.width / 1600;
  c.scale(scale, scale);
  c.translate(800, 800);
  c.fillStyle = map ? "#c0d6a1" : "#92be58";
  c.fillRect(-800, -800, 1600, 1600);
  for (const a of data.areas) {
    if (!["pitch", "paving", "park"].includes(a.k)) continue;
    c.fillStyle =
      a.k === "pitch" ? "#6ba75a" : a.k === "park" ? "#8db956" : "#d4c5ad";
    c.fill(outline(a.rings[0]));
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const { p, k, w } of data.paths) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = map ? "#fffaf0" : k === "road" ? "#888787" : "#eed7ac";
    c.lineWidth = map ? Math.max(4, w) : Math.max(w, 2.5);
    c.stroke();
  }
  villageWalks(c, data, map);
  hardscape(c, map);
  landingGround(c, map);
  cruzGround(c, map);
  for (const b of data.buildings)
    if (map || b.key === 10) {
      c.fillStyle =
        b.key === 10
          ? "#c0986b"
          : [1330, 1331].includes(b.key)
            ? "#748fa7"
            : "#b88469";
      c.fill(b.path);
    }
  return canvas;
}

// Pre: static scene. Post: collects repeated shapes in spatial batches.
function kit(scene) {
  const shapes = {
    box: new T.BoxGeometry(),
    leaf: new T.DodecahedronGeometry(0.5),
    pole: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    spire: new T.CylinderGeometry(0.04, 0.5, 1, 8),
    hip: new T.CylinderGeometry(0.09, 0.707, 1, 4).rotateY(Math.PI / 4),
  };
  const batches = new Map(),
    dummy = new T.Object3D(),
    mat = detailMaterial({ flatShading: true });
  // Pre: sizes in metres. Post: queues a colored primitive.
  function put(shape, color, x, y, z, w, h, d, angle = 0, roll = 0) {
    const key = [shape, Math.floor(x / 140), Math.floor(z / 140)].join("/");
    if (!batches.has(key)) batches.set(key, { items: [], shape });
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, angle, roll, "YXZ");
    dummy.updateMatrix();
    batches.get(key).items.push([dummy.matrix.clone(), new T.Color(color)]);
  }
  // Pre: queued geometry. Post: uploads the instances.
  function finish() {
    for (const { shape, items } of batches.values()) {
      const mesh = new T.InstancedMesh(shapes[shape], mat, items.length);
      for (const [i, [matrix, color]] of items.entries()) {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      }
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
  return { put, finish };
}

// Pre: mapped outline. Post: builds each wall and caps the footprint.
function building(scene, b, put) {
  const r = b.rings[0],
    points = [],
    fence = b.key === 10;
  const brick = ["#ae5b45", "#a65942", "#bb694d", "#9d503e"][b.key % 4],
    h = b.h;
  for (let i = 0; i < r.length; i += 2) {
    const x = r[i],
      z = r[i + 1],
      dx = r[(i + 2) % r.length] - x,
      dz = r[(i + 3) % r.length] - z;
    points.push(new T.Vector2(x, -z));
    const w = Math.hypot(dx, dz),
      a = -Math.atan2(dz, dx);
    if (w < 0.15) continue;
    // Pre: fractional wall position. Post: adds a facade element.
    function wall(color, t, y, width, height, depth) {
      put("box", color, x + t * dx, y, z + t * dz, width, height, depth, a);
    }
    if (fence) {
      wall("#393e40", 0.5, 1.14, w, 2.28, 0.12);
      wall("#ff8126", 0.5, 2.15, w, 0.17, 0.16);
      for (let j = 0; j < w; j += 3)
        wall("#b0b1a7", j / w, 1.22, 0.09, 2.44, 0.21);
      continue;
    }
    wall(brick, 0.5, h / 2, w + 0.08, h, 0.28);
    wall("#ffe2b9", 0.5, h - 0.2, w + 0.3, 0.43, 0.65);
    if (!b.name && b.key > 40) continue;
    wall("#d8b38d", 0.5, 0.53, w, 1.06, 0.38);
    const rows = Math.max(1, Math.round(h / 4)),
      cols = Math.floor(w / 3.6);
    for (let j = 0; j < cols; j++)
      for (let k = 0; k < rows; k++) {
        const y = ((k + 0.52) * h) / rows,
          t = (j + 0.5) / cols;
        const door = k === 0 && j === Math.floor(cols / 2) && cols > 4;
        wall("#f2d4ab", t, y, 1.72, 2.28, 0.36);
        wall("#3d5664", t, door ? 1.52 : y, 1.45, door ? 3.04 : 2, 0.41);
        wall("#e7d3b7", t, y, 1.5, 0.083, 0.43);
        if (door) wall("#363840", t, 3.24, 3.8, 0.22, 3);
      }
  }
  if (fence) return;
  const roof = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(points)),
    new T.MeshStandardMaterial({ color: "#545665", side: T.DoubleSide }),
  );
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = h;
  roof.receiveShadow = true;
  scene.add(roof);
}

// Pre: seeded random source. Post: adds an oak with clustered crowns.
function tree(put, random, x, z, s) {
  put("pole", "#694632", x, 3 * s, z, 0.68 * s, 6 * s, 0.68 * s);
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.4,
      dx = Math.sin(angle),
      dz = Math.cos(angle);
    put(
      "pole",
      "#75503a",
      x + dx * s,
      4 * s,
      z + dz * s,
      0.31 * s,
      4 * s,
      0.31 * s,
      Math.atan2(-dz, dx),
      -0.65,
    );
    put(
      "leaf",
      ["#559343", "#76a53d", "#468243", "#88b342", "#659633"][i],
      x + dx * 2 * s,
      (6.3 + random() * 2) * s,
      z + dz * 2 * s,
      6 * s,
      5 * s,
      5.6 * s,
      angle,
    );
  }
  put("leaf", "#88b742", x, 9 * s, z, 6 * s, 4.8 * s, 6 * s);
}

// Pre: a ground layer in metres. Post: preserves thin paver borders and parking stripes at walking distance.
function pavement(scene, x, z, width, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1536;
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / width, canvas.width / width);
  ctx.translate(width / 2 - x, width / 2 - z);
  draw(ctx, false);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const overlay = new T.Mesh(
    new T.PlaneGeometry(width, width),
    detailMaterial(
      {
        map,
        alphaTest: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      },
      true,
    ),
  );
  overlay.rotation.x = -Math.PI / 2;
  overlay.position.set(x, 0.012, z);
  overlay.receiveShadow = true;
  scene.add(overlay);
}

// Pre: prepared map. Post: populates static scenery and returns the fountain animator.
export function build(scene, data) {
  const { put, finish } = kit(scene),
    ground = surface(data, false);
  const tex = new T.CanvasTexture(ground);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const plane = new T.Mesh(
    new T.PlaneGeometry(1600, 1600),
    detailMaterial({ map: tex }, true),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  scene.add(plane);
  pavement(scene, -70, -114, 222, cruzGround);
  pavement(scene, -382, 444, 370, landingGround);
  for (const b of data.buildings) {
    if (b.landingCustom || [22, 1254, 1255].includes(b.key)) continue;
    if (b.letters) chapterHouse(scene, b, put, plaque);
    else if (b.key !== 10 && (b.group || [25, 32, 975].includes(b.key)))
      architecture(scene, b, put);
    else building(scene, b, put);
  }
  godsey(put);
  const animatePlaza = cruz(scene, put);
  crossing(scene, put, plaque);
  landing(scene, put, plaque, data);
  athletics(scene, put, data);
  landscaping(scene, put, plaque);
  insets(scene, put, plaque);
  signs(scene, put, data);
  let seed = 1833;
  // Pre: numeric seed. Post: returns next repeatable sample.
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Protect the line of sight from every arrival to its entrance.
  const approaches = [];
  for (const { x, z, tx, tz, b } of data.stops) {
    if (!b) continue;
    const steps = Math.ceil(Math.hypot(x - tx, z - tz) / 4);
    for (let i = 0; i <= steps; i++)
      approaches.push([x + ((tx - x) * i) / steps, z + ((tz - z) * i) / steps]);
  }
  const ctx = ground.getContext("2d"),
    pitches = [];
  for (const a of data.areas)
    if (a.k === "pitch") pitches.push(outline(a.rings[0]));
  ctx.resetTransform();
  const pixels = ctx.getImageData(0, 0, 4096, 4096).data;
  for (let j = 0; j < 3500; j++) {
    const x = random() * 1120 - 560,
      z = random() * 1230 - 680;
    if (approaches.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 32)) continue;
    if (data.stops.some(({ x: u, z: v }) => Math.hypot(x - u, z - v) < 12))
      continue;
    if (
      data.blocked(x, z) ||
      Math.hypot(x + 199, z + 238) < 88 ||
      Math.hypot(x - 83, z + 272) < 49 ||
      (x > -170 && x < 12 && z > -183 && z < -53) ||
      (x < -194 && z > 326)
    )
      continue;
    if (
      pixels[
        4 * (Math.floor((z + 800) * 2.56) * 4096 + Math.floor((x + 800) * 2.56))
      ] > 148
    )
      continue;
    let field = false;
    for (const p of pitches) if (ctx.isPointInPath(p, x, z)) field = true;
    if (!field) tree(put, random, x, z, 0.66 + random() * 0.67);
  }
  // Leave the approach clear and frame the towers with mature trees.
  for (const [x, z, s] of [
    // Oaks around the east lawn and the rising walk to the UC.
    [-121, -134, 1.21],
    [-127, -111, 1.14],
    [-114, -92, 1.46],
    [-109, -128, 1.24],
    [-130, -142, 1.43],
    [-78, -143, 1.28],
    [-73, -151, 1.1],
    [-51, -158, 1.36],
    [-34, -180, 1.26],
    [-12, -136, 1.46],
    [-3, -121, 1.52],
    [-4, -106, 1.47],
    [-53, -51, 1.13],
    [-45, -45, 1.18],
    [-15, -49, 1.3],
    // Shade along the sidewalks at the Landing, leaving a sightline to each shopfront.
    [-527, 389, 1.11],
    [-499, 389, 1.08],
    [-462, 389, 1.03],
    [-437, 388, 0.99],
    [-394, 388, 1.01],
    [-376, 387, 1.1],
    [-335, 388, 1.14],
    [-321, 388, 0.93],
    [-295, 388, 1.26],
    [-276, 388, 0.99],
    [-234, 389, 0.88],
    [-217, 388, 1.18],
    [-528, 353, 1.16],
    [-461, 353, 1.09],
    [-425, 354, 1.08],
    [-373, 351, 1.1],
    [-335, 355, 1.16],
    [-312, 354, 1.2],
    [-287, 356, 1.18],
    [-221, 353, 1.14],
    [-92, -67, 1.36],
    [-97, -117, 1.5],
    [-70, -132, 1.27],
    [-63, -146, 1.49],
    [-40, -169, 1.23],
    [-17, -62, 1.24],
    [10, -92, 1.22],
    [7, -114, 1.47],
    [-105, -138, 1.12],
    [53, -273, 1.35],
    [81, -245, 1.4],
    [68, -285, 1.4],
    [107, -260, 1.5],
    [57, -290, 1],
    [118, -278, 1.2],
    [44, -258, 1],
    [91, -255, 1.2],
    [69, -267, 1.16],
    [101, -268, 1.14],
  ])
    tree(put, random, x, z, s);
  finish();
  return animatePlaza;
}
