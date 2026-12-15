import * as T from "three";
import { plaque } from "./signs.js";
import { ucSpec, ucStaircase } from "./uc.js";

// Pre: key is a mapped Mercer building identifier.
// Post: returns the building's wall, roof, and facade specification.
function buildingDesign(key) {
  const institutional = {
    brick: "#a55843",
    roof: "#57565b",
    trim: "#e0ccae",
    glass: "#496576",
    floors: 3,
    kind: "brick",
    bay: 3.5,
  };
  const gothic = {
    ...institutional,
    brick: "#a54c3e",
    roof: "#404651",
    trim: "#e4cfad",
    pitch: "gable",
    kind: "gothic",
    bay: 3.6,
  };
  const residence = {
    ...institutional,
    brick: "#b16550",
    roof: "#53535b",
    trim: "#dac8a8",
    kind: "residence",
    floors: 4,
    bay: 3.25,
  };
  const science = {
    ...institutional,
    brick: "#a86b58",
    roof: "#767d86",
    trim: "#dddbcd",
    glass: "#4b7184",
    kind: "ribbon",
    bay: 5.6,
  };
  const retail = {
    ...residence,
    brick: "#aa6250",
    roof: "#524e4f",
    trim: "#e6c8a4",
    kind: "retail",
    floors: 3,
    bay: 4.4,
  };
  const apartment = { ...residence, floors: 2, pitch: "hip", balconies: true };
  switch (key) {
    case 0:
      return {
        ...residence,
        brick: "#a95c47",
        pitch: "hip",
        dormers: true,
        entry: 6,
        balconies: true,
      };
    case 1:
      return {
        ...gothic,
        brick: "#864332",
        entry: 7,
        tower: "clock",
        roof: "#444e5a",
        glass: "#344657",
        pitch: undefined,
        bay: 4.65,
        equipment: true,
      };
    case 2:
      return {
        ...science,
        brick: "#a76f58",
        floors: 3,
        kind: "institutional",
        entry: 20,
        equipment: true,
      };
    case 3:
      return {
        ...gothic,
        brick: "#a45e4d",
        roof: "#a1a5a9",
        trim: "#d6c6ac",
        kind: "arena",
        entry: 7,
        roofEdge: 14,
        pitch: undefined,
      };
    case 4:
      return {
        ...science,
        brick: "#9d5541",
        trim: "#e6d7c2",
        entry: 0,
        floors: 3,
        bay: 4.7,
        kind: "institutional",
        equipment: true,
      };
    case 5:
      return {
        ...residence,
        brick: "#a5533f",
        pitch: "gable",
        entry: 8,
        dormers: true,
        annex: true,
      };
    case 6:
      return {
        ...science,
        roof: "#a6a4a1",
        brick: "#af604d",
        entry: 1,
        equipment: true,
      };
    case 7:
      return {
        ...science,
        roof: "#6a6667",
        brick: "#a66854",
        kind: "institutional",
        entry: 0,
        equipment: true,
      };
    case 8:
      return {
        ...science,
        roof: "#a4a8a8",
        brick: "#b7745b",
        entry: 1,
        equipment: true,
      };
    case 9:
      return {
        ...institutional,
        brick: "#ac614a",
        roof: "#777477",
        floors: 2,
        entry: 5,
      };
    case 11:
      return {
        ...institutional,
        brick: "#9c4a3b",
        roof: "#67696f",
        kind: "institutional",
        entry: 5,
        equipment: true,
      };
    case 12:
      return {
        ...gothic,
        brick: "#a24235",
        entry: 5,
        dormers: true,
        annex: true,
      };
    case 13:
      return {
        ...residence,
        brick: "#b87b60",
        trim: "#e8dbc4",
        entry: 4,
        kind: "slab",
        equipment: true,
      };
    case 14:
      return {
        ...gothic,
        brick: "#a64b39",
        entry: 8,
        pitch: "hip",
        annex: true,
        portico: "curved",
      };
    case 15:
      return {
        ...institutional,
        kind: "institutional",
        brick: "#af6551",
        floors: 2,
        entry: 0,
        equipment: true,
      };
    case 16:
      return {
        ...residence,
        brick: "#a95844",
        floors: 5,
        trim: "#d4c1a5",
        entry: 3,
        kind: "slab",
      };
    case 17:
      return {
        ...institutional,
        brick: "#a25442",
        floors: 2,
        pitch: "hip",
        entry: 1,
        portico: "gable",
      };
    case 18:
      return {
        ...residence,
        brick: "#a9614b",
        floors: 3,
        entry: 2,
        pitch: "hip",
      };
    case 19:
      return {
        ...gothic,
        brick: "#ad513c",
        pitch: "hip",
        floors: 2,
        entry: 1,
        dormers: true,
      };
    case 21:
      return { ...gothic, brick: "#a6533d", floors: 2, entry: 7, annex: true };
    case 23:
      return {
        ...gothic,
        brick: "#9b4c3d",
        roof: "#3b444b",
        floors: 1,
        kind: "chapel",
        entry: 2,
        tower: "steeple",
      };
    case 24:
      return {
        ...gothic,
        brick: "#a24d3b",
        floors: 2,
        entry: 10,
        annex: true,
        dormers: true,
      };
    case 25:
      return {
        ...institutional,
        brick: "#d4c0a2",
        roof: "#67676c",
        kind: "residence",
        floors: 2,
        pitch: "hip",
        entry: 0,
        portico: "gable",
      };
    case 26:
      return {
        ...residence,
        brick: "#a95c46",
        floors: 3,
        pitch: "hip",
        entry: 0,
      };
    case 27:
      return {
        ...institutional,
        brick: "#a75a44",
        floors: 2,
        pitch: "gable",
        entry: 6,
        portico: "gable",
      };
    case 28:
      return {
        ...residence,
        brick: "#ae634d",
        floors: 3,
        pitch: "hip",
        entry: 1,
        portico: "gable",
      };
    case 29:
      return {
        ...residence,
        brick: "#ab6752",
        floors: 3,
        pitch: "hip",
        entry: 1,
      };
    case 30:
      return {
        ...institutional,
        brick: "#a85d48",
        floors: 2,
        pitch: "hip",
        entry: 1,
        portico: "gable",
      };
    case 31:
      return { ...institutional, brick: "#9a5e4d", floors: 1, pitch: "hip" };
    case 32:
      return { ...retail, brick: "#a9513e", entry: 2, pitch: "hip" };
    case 33:
      return {
        ...retail,
        brick: "#b4664b",
        floors: 4,
        entry: 4,
        pitch: "hip",
        balconies: true,
      };
    case 34:
      return {
        ...residence,
        brick: "#a76c57",
        trim: "#e8d3b2",
        entry: 2,
        pitch: "hip",
        annex: true,
      };
    case 35:
      return {
        ...institutional,
        brick: "#a45440",
        floors: 2,
        pitch: "hip",
        entry: 0,
        portico: "gable",
      };
    case 289:
      return {
        ...retail,
        brick: "#e1ceb0",
        floors: 1,
        pitch: "gable",
        bay: 3.3,
      };
    case 296:
      return {
        ...retail,
        brick: "#a7614b",
        floors: 3,
        balconies: true,
        equipment: true,
      };
    case 773:
      return { ...science, brick: "#b47762", floors: 2, equipment: true };
    case 777:
      return {
        ...gothic,
        brick: "#a35644",
        trim: "#e3d8c3",
        floors: 1,
        kind: "chapel",
        rounded: true,
        annex: true,
        entry: 5,
      };
    case 783:
      return {
        ...institutional,
        brick: "#ede7d9",
        trim: "#f0eadb",
        roof: "#68666a",
        floors: 2,
        pitch: "hip",
        portico: "gable",
        entry: 0,
        annex: true,
      };
    case 818:
      return { ...retail, brick: "#b7a47e", floors: 1, pitch: "hip" };
    case 767:
    case 847:
    case 929:
      return {
        ...institutional,
        brick: "#ddd3bc",
        trim: "#f2e6cb",
        floors: 2,
        pitch: "hip",
        portico: "gable",
        annex: true,
      };
    case 820:
    case 860:
    case 883:
    case 906:
    case 2001:
    case 2008:
      return { ...institutional, brick: "#a36550", floors: 2, pitch: "hip" };
    case 830:
    case 834:
    case 846:
    case 864:
    case 887:
      return { ...apartment, brick: "#a95f48", trim: "#d9c3a3" };
    case 831:
    case 884:
    case 994:
    case 2011:
      return {
        ...apartment,
        brick: "#ae755a",
        trim: "#e0c9ad",
        pitch: "gable",
      };
    case 862:
    case 900:
    case 985:
    case 997:
    case 2009:
    case 2010:
      return {
        ...apartment,
        brick: "#b28166",
        trim: "#dac8ab",
        balconies: false,
      };
    case 975:
    case 1251:
    case 1252:
    case 2013:
    case 2014:
      return { ...retail, floors: 1, roof: "#666267", equipment: true };
    case 1000:
      return {
        ...residence,
        brick: "#a35c49",
        roof: "#666571",
        floors: 3,
        entry: 7,
        pitch: "hip",
        annex: true,
      };
    case 1245:
      return { ...institutional, brick: "#d8c5a3", floors: 1, pitch: "hip" };
    case 1248:
      return {
        ...science,
        brick: "#aa6855",
        floors: 4,
        entry: 7,
        glassEdges: [6, 7],
        equipment: true,
      };
    case 1249:
      return {
        ...gothic,
        brick: "#b16954",
        trim: "#c9b195",
        floors: 4,
        pitch: "hip",
        kind: "residence",
        entry: 7,
        annex: true,
        dormers: true,
      };
    case 1250:
      return {
        ...residence,
        brick: "#aa745e",
        roof: "#797b80",
        entry: 2,
        kind: "slab",
        equipment: true,
      };
    case 1253:
      return {
        ...retail,
        brick: "#9c4c36",
        floors: 1,
        pitch: "gable",
        entry: 1,
      };
    case 1256:
      return {
        ...residence,
        brick: "#a75642",
        floors: 4,
        pitch: "hip",
        balconies: true,
        entry: 2,
      };
    case 1332:
      return {
        ...retail,
        brick: "#a9634c",
        floors: 5,
        balconies: true,
        equipment: true,
      };
    case 1333:
    case 1334:
      return {
        ...residence,
        brick: "#c19a7d",
        floors: 4,
        kind: "slab",
        equipment: true,
      };
    case 1336:
      return {
        ...retail,
        brick: "#aa6550",
        floors: 5,
        balconies: true,
        equipment: true,
      };
    case 1340:
      return {
        ...gothic,
        brick: "#9e543f",
        floors: 2,
        entry: 2,
        pitch: "hip",
        annex: true,
      };
    case 2002:
    case 2003:
    case 2006:
      return { ...science, floors: 1, equipment: true };
    case 2004:
    case 2005:
    case 2007:
      return { ...institutional, brick: "#a35a45", floors: 1, pitch: "hip" };
    default:
      return institutional;
  }
}

// Pre: signed ring points are listed as flat world x/z pairs.
// Post: returns mesh-ready coordinates and outward-facing facade frames.
function perimeter(rings) {
  const footprints = rings.map((ring) => {
    const points = [];
    for (let i = 0; i < ring.length; i += 2)
      points.push(new T.Vector2(ring[i], ring[i + 1]));
    if (points[0].equals(points[points.length - 1])) points.pop();
    return points;
  });
  const walls = [];
  for (let ring = 0; ring < footprints.length; ring++) {
    const points = footprints[ring];
    const clockwise = T.ShapeUtils.isClockWise(points);
    const outward = clockwise === (ring === 0) ? 1 : -1;
    for (let index = 0; index < points.length; index++) {
      const first = points[index],
        last = points[(index + 1) % points.length];
      const dx = last.x - first.x,
        dz = last.y - first.y;
      const length = Math.hypot(dx, dz);
      if (length < 0.12) continue;
      const ux = dx / length,
        uz = dz / length;
      walls.push({
        ring,
        index,
        length,
        ux,
        uz,
        nx: -uz * outward,
        nz: ux * outward,
        x: (first.x + last.x) / 2,
        z: (first.y + last.y) / 2,
        angle: -Math.atan2(dz, dx),
      });
    }
  }
  return { footprints, walls };
}

// Pre: a perpendicular facade basis and local offset.
// Post: returns a world-space vertex.
function worldPoint(frame, along, height, out) {
  return [
    frame.x + along * frame.ux + out * frame.nx,
    height,
    frame.z + along * frame.uz + out * frame.nz,
  ];
}

// Pre: positive element dimensions in the wall's local coordinates.
// Post: submits an instance to the shared world geometry batch.
function detail(
  put,
  wall,
  color,
  along,
  y,
  width,
  height,
  depth,
  out = 0,
  type = "box",
) {
  const [x, , z] = worldPoint(wall, along, y, out);
  put(type, color, x, y, z, width, height, depth, wall.angle);
}

// Pre: vertices form a planar convex polygon.
// Post: adds colored triangles to the building's derived mesh.
function polygon(mesh, color, vertices) {
  const tint = new T.Color(color);
  for (let i = 1; i < vertices.length - 1; i++) {
    mesh.positions.push(...vertices[0], ...vertices[i], ...vertices[i + 1]);
    for (let corner = 0; corner < 3; corner++)
      mesh.colors.push(tint.r, tint.g, tint.b);
  }
}

// Pre: footprint includes an outer ring followed by any courtyards.
// Post: closes the wall tops along the mapped boundary.
function flatRoof(mesh, footprints, height, color) {
  const corners = footprints.flat();
  const triangles = T.ShapeUtils.triangulateShape(
    footprints[0],
    footprints.slice(1),
  );
  for (const triangle of triangles) {
    polygon(
      mesh,
      color,
      triangle.map((index) => [corners[index].x, height, corners[index].y]),
    );
  }
}

// Pre: point and ring use the same 2D coordinate system.
// Post: returns whether the point lies inside the ring.
function insideRing(x, z, ring) {
  let inside = false;
  for (let i = 0, previous = ring.length - 1; i < ring.length; previous = i++) {
    const first = ring[previous],
      last = ring[i];
    if (
      first.y > z !== last.y > z &&
      x < first.x + ((last.x - first.x) * (z - first.y)) / (last.y - first.y)
    ) {
      inside = !inside;
    }
  }
  return inside;
}

// Pre: a nonempty set of mapped footprint rings and an edge-aligned frame.
// Post: returns inset lower roof sections contained in the mapped outline.
function roofSections(footprints, axis, wings) {
  const local = footprints.map((ring) =>
    ring.map(
      (point) =>
        new T.Vector2(
          (point.x - axis.x) * axis.ux + (point.y - axis.z) * axis.uz,
          (point.x - axis.x) * axis.nx + (point.y - axis.z) * axis.nz,
        ),
    ),
  );
  const minX = Math.min(...local[0].map((point) => point.x));
  const maxX = Math.max(...local[0].map((point) => point.x));
  const minZ = Math.min(...local[0].map((point) => point.y));
  const maxZ = Math.max(...local[0].map((point) => point.y));
  const subdivisions = 32;
  const cellX = (maxX - minX) / subdivisions,
    cellZ = (maxZ - minZ) / subdivisions;
  const holes = local.slice(1);

  // Verify corners of the expanded cell to leave a narrow margin around eaves.
  const grid = [];
  for (let row = 0; row < subdivisions; row++) {
    const cells = [];
    for (let column = 0; column < subdivisions; column++) {
      const left = minX + column * cellX - 0.03,
        right = left + cellX + 0.06;
      const near = minZ + row * cellZ - 0.03,
        far = near + cellZ + 0.06;
      const corners = [
        [left, near],
        [right, near],
        [right, far],
        [left, far],
      ];
      cells.push(
        corners.every(
          ([x, z]) =>
            insideRing(x, z, local[0]) &&
            !holes.some((hole) => insideRing(x, z, hole)),
        ),
      );
    }
    grid.push(cells);
  }

  const sections = [];
  for (let section = 0; section < (wings ? 2 : 1); section++) {
    let best = { area: 0 };
    // Extend each candidate across successive rows while tracking the common width.
    for (let top = 0; top < subdivisions; top++) {
      for (let left = 0; left < subdivisions; left++) {
        let right = subdivisions;
        for (
          let bottom = top;
          bottom < subdivisions && right > left;
          bottom++
        ) {
          let column = left;
          while (column < right && grid[bottom][column]) column++;
          right = column;
          const width = (right - left) * cellX,
            depth = (bottom - top + 1) * cellZ;
          if (width >= 4 && depth >= 4 && width * depth > best.area)
            best = {
              top,
              bottom,
              left,
              right,
              area: width * depth,
              width,
              depth,
            };
        }
      }
    }
    if (best.area < (section ? 58 : 15)) break;
    const along = minX + ((best.left + best.right) * cellX) / 2;
    const out = minZ + ((best.top + best.bottom + 1) * cellZ) / 2;
    const [x, , z] = worldPoint(axis, along, 0, out);
    sections.push({ ...axis, x, z, width: best.width, depth: best.depth });
    for (let row = best.top; row <= best.bottom; row++)
      grid[row].fill(false, best.left, best.right);
  }
  return sections;
}

// Pre: roof width runs parallel to the ridge.
// Post: builds sloped panels and integrated gable or hip ends.
function pitchedRoof(
  mesh,
  frame,
  width,
  depth,
  base,
  rise,
  style,
  roof,
  brick,
) {
  const x = width / 2,
    z = depth / 2;
  const ridge = style === "hip" ? Math.max(x * 0.25, x - z * 0.88) : x;
  const left = worldPoint(frame, -ridge, base + rise, 0),
    right = worldPoint(frame, ridge, base + rise, 0);
  const a = worldPoint(frame, -x, base, -z),
    b = worldPoint(frame, x, base, -z);
  const c = worldPoint(frame, x, base, z),
    d = worldPoint(frame, -x, base, z);
  polygon(mesh, roof, [a, b, right, left]);
  polygon(mesh, roof, [d, left, right, c]);
  polygon(mesh, style === "hip" ? roof : brick, [a, left, d]);
  polygon(mesh, style === "hip" ? roof : brick, [b, c, right]);
}

// Pre: facade coordinates describe a centered upright arched opening.
// Post: adds either a pointed arch or a rounded head at the wall surface.
function arch(
  mesh,
  wall,
  color,
  along,
  y,
  width,
  height,
  offset,
  pointed = true,
) {
  const half = width / 2,
    base = y - height / 2,
    spring = base + height - half * (pointed ? 1.33 : 1);
  const points = [
    [along - half, base],
    [along + half, base],
  ];
  for (let step = 0; step <= 12; step++) {
    const fraction = step / 12,
      x = 1 - fraction * 2;
    const rise = pointed
      ? (1.33 * Math.sqrt(Math.max(0, 1 - ((Math.abs(x) + 0.3) / 1.3) ** 2))) /
        0.973
      : Math.sqrt(Math.max(0, 1 - x * x));
    points.push([along + x * half, spring + rise * half]);
  }
  polygon(
    mesh,
    color,
    points.map(([x, h]) => worldPoint(wall, x, h, offset)),
  );
}

// Pre: facade bay and opening dimensions fit the wall.
// Post: adds glazing, facade trim, sill, and muntins.
function windowBay(
  mesh,
  put,
  wall,
  design,
  along,
  y,
  width,
  height,
  shape,
  tint,
) {
  if (shape === "pointed" || shape === "round") {
    arch(
      mesh,
      wall,
      design.trim,
      along,
      y,
      width + 0.25,
      height + 0.3,
      0.23,
      shape === "pointed",
    );
    arch(
      mesh,
      wall,
      tint,
      along,
      y + 0.025,
      width,
      height,
      0.25,
      shape === "pointed",
    );
  } else {
    detail(
      put,
      wall,
      design.trim,
      along,
      y,
      width + 0.24,
      height + 0.22,
      0.21,
      0.19,
    );
    detail(put, wall, tint, along, y, width, height, 0.11, 0.304);
  }
  detail(
    put,
    wall,
    design.trim,
    along,
    y - height / 2,
    width + 0.42,
    0.12,
    0.38,
    0.22,
  );
  detail(
    put,
    wall,
    "#c2c7c6",
    along,
    y - height * 0.09,
    0.054,
    height * 0.78,
    0.072,
    0.34,
  );
  detail(
    put,
    wall,
    "#b5c0bf",
    along,
    y - height * 0.02,
    width,
    0.058,
    0.064,
    0.34,
  );
}

// Pre: grade-level location on an exposed facade.
// Post: creates an entrance surround, operable-looking glazing, and a landing.
function entrance(mesh, put, wall, design, along, prominent) {
  const wide = prominent ? Math.min(wall.length - 0.5, 4.3) : 2.1;
  const tall = prominent ? 3.8 : 2.95;
  const historical = ["gothic", "chapel", "arena"].includes(design.kind);
  if (historical) {
    const pointed = design.kind !== "arena" && !design.rounded;
    arch(
      mesh,
      wall,
      design.trim,
      along,
      tall / 2 + 0.03,
      wide + 0.25,
      tall + 0.2,
      0.3,
      pointed,
    );
    arch(
      mesh,
      wall,
      "#404c50",
      along,
      tall / 2 + 0.04,
      wide - 0.08,
      tall - 0.07,
      0.32,
      pointed,
    );
  } else {
    detail(
      put,
      wall,
      design.trim,
      along,
      tall / 2,
      wide + 0.25,
      tall,
      0.35,
      0.22,
    );
    detail(
      put,
      wall,
      "#435960",
      along,
      tall / 2,
      wide,
      tall - 0.24,
      0.14,
      0.42,
    );
  }
  detail(put, wall, "#c6c7ba", along, 1.23, 0.08, 2.46, 0.09, 0.49);
  detail(put, wall, "#c9ccc3", along, 2.47, wide, 0.095, 0.1, 0.49);
  for (const side of [-1, 1])
    detail(
      put,
      wall,
      "#d4ab76",
      along + side * 0.16,
      1.15,
      0.045,
      0.36,
      0.065,
      0.54,
    );
  detail(
    put,
    wall,
    "#a9a49c",
    along,
    0.115,
    wide + 1.02,
    0.23,
    prominent ? 2.16 : 1.16,
    prominent ? 1.02 : 0.57,
  );
}

// Pre: a modern glass edge of known story height.
// Post: spans the facade with curtain glazing, mullions, and doors.
function curtainWall(mesh, put, wall, design, height) {
  const panes = Math.max(2, Math.round(wall.length / 1.9));
  const width = wall.length / panes;
  const story = height / design.floors;
  const colors = ["#456775", "#577c89", "#6d8f97", "#46616e"];
  for (let floor = 0; floor < design.floors; floor++) {
    for (let pane = 0; pane < panes; pane++) {
      const along = (pane + 0.5) * width - wall.length / 2;
      const y = (floor + 0.5) * story;
      detail(
        put,
        wall,
        colors[(floor + pane * 3) % colors.length],
        along,
        y,
        width - 0.09,
        story - 0.17,
        0.17,
        0.28,
      );
      detail(
        put,
        wall,
        "#bdc9c6",
        along - width / 2,
        y,
        0.081,
        story,
        0.19,
        0.36,
      );
    }
    detail(
      put,
      wall,
      "#bdc9c6",
      0,
      floor * story + 0.15,
      wall.length,
      0.16,
      0.22,
      0.34,
    );
  }
  if (wall.index === design.entry) entrance(mesh, put, wall, design, 0, true);
}

// Pre: a balcony position in front of an upper-level residence bay.
// Post: adds floor, railing, and evenly spaced vertical guards.
function balcony(put, wall, along, y, width) {
  detail(put, wall, "#bdb5aa", along, y, width + 0.25, 0.16, 1.08, 0.62);
  detail(
    put,
    wall,
    "#3b4245",
    along,
    y + 1.04,
    width + 0.25,
    0.066,
    0.09,
    1.12,
  );
  for (let post = 0; post <= 5; post++) {
    detail(
      put,
      wall,
      "#4a4e4e",
      along + width * (post / 5 - 0.5),
      y + 0.54,
      0.041,
      1.03,
      0.07,
      1.12,
    );
  }
}

// Pre: edge fits the mapped outer wall or a courtyard wall.
// Post: adds masonry, floor divisions, windows, and appropriate entrances.
function facade(mesh, put, wall, design, height, principal) {
  const length = wall.length;
  const arena = design.kind === "arena";
  const chapel = design.kind === "chapel";
  const gothic = design.kind === "gothic";
  const historical = gothic || chapel || arena;
  const slab = design.kind === "slab";
  const ribbon = design.kind === "ribbon";
  detail(put, wall, design.brick, 0, height / 2, length + 0.12, height, 0.41);
  detail(put, wall, design.trim, 0, height - 0.34, length + 0.22, 0.22, 0.61);
  detail(put, wall, design.roof, 0, height - 0.13, length + 0.24, 0.23, 0.66);
  detail(put, wall, "#b4a28d", 0, 0.31, length + 0.08, 0.62, 0.49);
  if (length < 2.6) return;
  if (wall.ring === 0 && design.glassEdges?.includes(wall.index)) {
    curtainWall(mesh, put, wall, design, height - 0.45);
    return;
  }
  const story = (height - 0.72) / design.floors;
  const margin = Math.min(length * 0.14, 1.65);
  const bays = Math.max(1, Math.round((length - margin * 2) / design.bay));
  const spacing = (length - margin * 2) / bays;
  const glass = [design.glass, "#48636b", "#566e75", "#536d7c", "#63777c"];
  // Keep a believable continuous lintel or stone stringcourse on large elevations.
  if (historical || slab || ribbon || design.kind === "institutional") {
    for (let floor = 1; floor < design.floors; floor++) {
      if (ribbon || slab || (historical && floor === 1))
        detail(
          put,
          wall,
          design.trim,
          0,
          floor * story + 0.28,
          length + 0.1,
          ribbon ? 0.22 : 0.13,
          0.48,
        );
    }
  }
  const sideDoor = wall.ring === 0 && length > 10;
  if (principal || sideDoor) entrance(mesh, put, wall, design, 0, principal);
  for (let bay = 0; bay < bays; bay++) {
    const along = (bay + 0.5) * spacing - (length - margin * 2) / 2;
    if (
      historical &&
      spacing >= 3 &&
      bay < bays - 1 &&
      (chapel || arena || bay % 2 === 0)
    ) {
      detail(
        put,
        wall,
        design.brick,
        along + spacing / 2,
        (height - 0.3) / 2,
        chapel ? 0.62 : 0.42,
        height - 0.55,
        0.53,
        0.32,
      );
    }
    for (let floor = 0; floor < design.floors; floor++) {
      const tint = glass[(bay * 3 + floor + wall.index) % glass.length];
      const isArcade = arena && principal;
      const y = chapel ? height * 0.56 : (floor + 0.52) * story + 0.24;
      const width = Math.min(
        spacing * (ribbon ? 0.82 : isArcade ? 0.72 : 0.53),
        ribbon ? 5.1 : isArcade ? 3.6 : 2.7,
      );
      const windowHeight = chapel
        ? height * 0.58
        : story * (slab ? 0.76 : 0.64);
      const shape =
        design.rounded || isArcade
          ? "round"
          : chapel || (gothic && floor === design.floors - 1)
            ? "pointed"
            : "square";
      if (
        floor === 0 &&
        (principal || sideDoor) &&
        Math.abs(along) < (principal ? 2.32 : 1.08) + width / 2
      )
        continue;
      windowBay(
        mesh,
        put,
        wall,
        design,
        along,
        y,
        width,
        windowHeight,
        shape,
        tint,
      );
      if (design.kind === "retail" && floor === 0 && length > 10) {
        detail(
          put,
          wall,
          bay % 3 ? "#514d46" : "#ac5f42",
          along,
          y + windowHeight / 2 + 0.12,
          spacing * 0.87,
          0.18,
          1.13,
          0.58,
        );
      }
      if (design.balconies && floor > 0 && bay % 3 === 1 && spacing > 2.5)
        balcony(put, wall, along, y - windowHeight / 2 - 0.04, width + 0.3);
    }
  }
}

// Pre: entrance edge is wide enough for a projecting porch.
// Post: adds a columned entry and a curved canopy or shallow pediment.
function portico(mesh, put, wall, design, height) {
  const curved = design.portico === "curved";
  const width = Math.min(wall.length - 0.45, curved ? 8 : 10.5);
  const depth = curved ? 3.35 : 2.55;
  const canopy = Math.min(height * (curved ? 0.58 : 0.53), 6.6);
  const white = design.trim;
  detail(
    put,
    wall,
    "#b4a594",
    0,
    0.22,
    width + 0.68,
    0.44,
    depth + 0.12,
    depth / 2,
  );
  for (let i = 0; i < 4; i++) {
    const along = width * (i / 3 - 0.5) * 0.84;
    const out = curved ? depth - Math.abs(along / width) * 2.25 : depth - 0.35;
    detail(
      put,
      wall,
      white,
      along,
      (canopy + 0.44) / 2,
      0.47,
      canopy - 0.44,
      0.47,
      out,
      "pole",
    );
    detail(put, wall, white, along, canopy - 0.21, 0.65, 0.23, 0.65, out);
    detail(put, wall, white, along, 0.55, 0.63, 0.23, 0.63, out);
  }
  detail(put, wall, white, 0, canopy, width, 0.43, depth, depth / 2);
  if (curved) {
    const rim = [
      [-width / 2, 0],
      [width / 2, 0],
    ];
    for (let step = 0; step <= 12; step++) {
      const angle = (Math.PI * step) / 12;
      rim.push([(Math.cos(angle) * width) / 2, depth * Math.sin(angle)]);
    }
    polygon(
      mesh,
      design.roof,
      rim.map(([x, z]) => worldPoint(wall, x, canopy + 0.28, z)),
    );
  } else {
    const front = worldPoint(wall, 0, canopy + 0.2, depth / 2);
    // Orient the ridge away from the wall so the pediment faces the approach.
    const frame = {
      x: front[0],
      z: front[2],
      ux: wall.nx,
      uz: wall.nz,
      nx: wall.ux,
      nz: wall.uz,
    };
    pitchedRoof(
      mesh,
      frame,
      depth + 0.16,
      width + 0.26,
      canopy + 0.2,
      1.5,
      "gable",
      design.roof,
      white,
    );
    detail(put, wall, white, 0, canopy + 0.22, width + 0.3, 0.15, 0.14, depth);
  }
}

// Pre: a tower face is vertical and exposed.
// Post: adds the clock dial, hour markers and a readable pair of hands.
function dial(mesh, put, face, y, radius) {
  for (const [size, color, out] of [
    [radius, "#c9b895", 0.24],
    [radius * 0.87, "#ede5cc", 0.26],
  ]) {
    const points = [];
    for (let tick = 0; tick < 24; tick++) {
      const angle = (tick * Math.PI) / 12;
      points.push(
        worldPoint(
          face,
          Math.sin(angle) * size,
          y + Math.cos(angle) * size,
          out,
        ),
      );
    }
    polygon(mesh, color, points);
  }
  for (let tick = 0; tick < 12; tick++) {
    const angle = (tick * Math.PI) / 6;
    detail(
      put,
      face,
      "#494743",
      Math.sin(angle) * radius * 0.71,
      y + Math.cos(angle) * radius * 0.71,
      0.095,
      0.095,
      0.07,
      0.295,
    );
  }
  polygon(
    mesh,
    "#423f3b",
    [
      [-0.085, 0],
      [-0.34, 0.48],
      [0.02, 0.1],
      [0.04, 0.055],
    ].map(([x, h]) => worldPoint(face, x, y + h, 0.31)),
  );
  polygon(
    mesh,
    "#423f3b",
    [
      [0, 0],
      [0.73, 0.18],
      [0.13, -0.06],
      [-0.05, -0.045],
    ].map(([x, h]) => worldPoint(face, x, y + h, 0.32)),
  );
}

// Pre: a wall of Tarver’s corner tower. Post: places a clock in a pale-trimmed gable above the two-story entry.
function tarverFace(scene, mesh, put, face, design, top, entranceSide) {
  const half = face.length / 2;
  // The stone rake is visible around the inset brick triangle on each elevation.
  for (const [extent, rise, depth, color] of [
    [2.96, 4.3, 0.052, design.trim],
    [2.46, 3.5, 0.076, design.brick],
  ]) {
    polygon(mesh, color, [
      worldPoint(face, -extent, top + 0.25, depth),
      worldPoint(face, extent, top + 0.25, depth),
      worldPoint(face, 0, top + rise, depth),
    ]);
  }
  detail(put, face, design.brick, 0, top - 0.92, 5.8, 2.51, 0.124, 0.115);
  dial(mesh, put, face, top - 0.1, 1.2);
  detail(put, face, design.trim, 0, top - 2.25, 5.9, 0.21, 0.54, 0.12);
  detail(put, face, "#304654", 0, top - 4.47, 3.82, 3.96, 0.27, 0.1);
  detail(put, face, "#242d34", 0, top - 4.47, 3.91, 0.115, 0.34, 0.14);
  detail(put, face, "#242d34", 0, top - 4.47, 0.115, 3.98, 0.34, 0.14);
  detail(put, face, design.trim, 0, top - 7.24, face.length + 0.16, 1.59, 0.59);
  if (!entranceSide) return;
  const [x, y, z] = worldPoint(face, 0, top - 7.24, 0.309);
  plaque(
    scene,
    "Tarver Library",
    x,
    y,
    z,
    face.angle,
    face.length - 0.13,
    1.43,
    "#d7cbb8",
    false,
    "#292831",
  );
  // Deep pointed opening with glass doors and paired lanterns on the plaza approach.
  arch(mesh, face, "#653429", 0, 5.34, 4.29, 10.68, 0.23, true);
  arch(mesh, face, "#2b3037", 0, 4.91, 3.57, 9.82, 0.29, true);
  for (const side of [-1, 1]) {
    detail(put, face, "#4a6470", side * 0.8, 1.52, 1.48, 3, 0.09, 0.37);
    detail(put, face, "#f9c977", side * 2.74, 3.56, 0.36, 0.86, 0.42, 0.36);
    detail(put, face, "#343435", side * 2.74, 4.03, 0.52, 0.18, 0.56, 0.36);
  }
}

// Pre: a rectangular tower sits on a peripheral edge of the mapped building.
// Post: adds masonry stages, openings, cap, and the applicable clock or finial.
function tower(scene, mesh, put, wall, design, height, along, type) {
  const chapel = type === "steeple",
    clock = type === "clock";
  const size = clock ? 9.8 : chapel ? 6.7 : 5.8;
  const inset = clock ? 2.12 : chapel ? 2.2 : 1.8;
  const top = height + (clock ? 2.78 : chapel ? 9.8 : 3.8);
  const [x, , z] = worldPoint(wall, along, 0, -inset);
  put("box", design.brick, x, top / 2, z, size, top, size, wall.angle);
  put(
    "box",
    design.trim,
    x,
    top + 0.02,
    z,
    size + 0.46,
    0.32,
    size + 0.46,
    wall.angle,
  );
  put(
    "box",
    design.trim,
    x,
    top - (chapel ? 4.55 : 3.95),
    z,
    size + 0.28,
    0.16,
    size + 0.28,
    wall.angle,
  );
  put(
    "box",
    design.brick,
    x,
    top + 0.52,
    z,
    size - 0.28,
    0.74,
    size - 0.28,
    wall.angle,
  );

  // A separate frame for each tower face keeps the openings visible from every approach.
  for (let side = 0; side < 4; side++) {
    const angle = wall.angle + (side * Math.PI) / 2;
    const ux = Math.cos(angle),
      uz = -Math.sin(angle);
    const normalX = -uz,
      normalZ = ux;
    const face = {
      x: x + (normalX * size) / 2,
      z: z + (normalZ * size) / 2,
      ux,
      uz,
      nx: normalX,
      nz: normalZ,
      angle,
      length: size,
    };
    if (clock) {
      tarverFace(
        scene,
        mesh,
        put,
        face,
        design,
        top,
        normalX * wall.nx + normalZ * wall.nz > 0.5,
      );
      continue;
    }
    for (const corner of [-1, 1])
      detail(
        put,
        face,
        design.trim,
        corner * (size / 2 - 0.23),
        top - 2.0,
        0.24,
        3.98,
        0.3,
        0.12,
      );
    if (chapel) {
      for (const opening of [-1, 1]) {
        windowBay(
          mesh,
          put,
          face,
          design,
          opening * 0.92,
          top - 2.26,
          1.24,
          3.18,
          "pointed",
          "#333739",
        );
        for (let slat = 0; slat < 5; slat++)
          detail(
            put,
            face,
            "#4e4b46",
            opening * 0.92,
            top - 3.14 + slat * 0.28,
            1.21,
            0.06,
            0.09,
            0.36,
          );
      }
    } else {
      windowBay(
        mesh,
        put,
        face,
        design,
        0,
        top - 2.24,
        1.28,
        2.65,
        "pointed",
        "#40535f",
      );
    }
    if (normalX * wall.nx + normalZ * wall.nz > 0.5) {
      if (chapel) entrance(mesh, put, face, design, 0, true);
      windowBay(
        mesh,
        put,
        face,
        design,
        0,
        height * 0.53,
        1.85,
        height * 0.34,
        "pointed",
        "#4b6371",
      );
    }
  }

  const cap = chapel ? 9.5 : clock ? 4.65 : 4.7;
  put(
    "hip",
    chapel ? "#596269" : "#3b4449",
    x,
    top + 0.88 + cap / 2,
    z,
    size + 0.12,
    cap,
    size + 0.12,
    wall.angle,
  );
  if (clock) {
    const tip = top + cap + 0.88;
    put("pole", "#272e37", x, tip + 1.09, z, 0.41, 2.23, 0.41);
    put("pole", "#272e37", x, tip + 3.63, z, 0.145, 3.2, 0.145);
    put("box", "#343439", x, tip + 5.2, z, 1.26, 0.15, 0.16, wall.angle);
  }
  if (chapel) {
    const tip = top + 1.36 + cap;
    put("pole", "#b4a58b", x, tip, z, 0.12, 1.4, 0.12);
    put("box", "#b4a58b", x, tip + 0.31, z, 0.9, 0.085, 0.085, wall.angle);
  }
}

// Pre: a large entrance or arena window with a round or rectangular head.
// Post: adds the pale metal grid over recessed glass.
function arenaGlazing(
  mesh,
  put,
  wall,
  design,
  along,
  y,
  width,
  height,
  round,
  tint,
) {
  windowBay(
    mesh,
    put,
    wall,
    design,
    along,
    y,
    width,
    height,
    round ? "round" : "square",
    tint,
  );
  const gridHeight = height - (round ? width * 0.49 : 0.18);
  const middle = y - (height - gridHeight) / 2;
  for (const offset of [-0.31, -0.16, 0.16, 0.31])
    detail(
      put,
      wall,
      "#c2c0af",
      along + width * offset,
      middle,
      0.058,
      gridHeight,
      0.07,
      0.362,
    );
  const rows = Math.floor(gridHeight / 0.74);
  for (let row = 1; row < rows; row++)
    detail(
      put,
      wall,
      "#c2c0af",
      along,
      y - height / 2 + (row / rows) * gridHeight,
      width,
      0.047,
      0.07,
      0.362,
    );
}

// Pre: arena perimeter edge from the mapped footprint.
// Post: builds its brick wall, stone bands, recessed bays, and the ground-level side entries.
function arenaElevation(mesh, put, wall, design, height, principal) {
  const { length, index } = wall;
  detail(put, wall, design.brick, 0, height / 2, length + 0.09, height, 0.42);
  detail(put, wall, "#827366", 0, 0.32, length + 0.07, 0.64, 0.48);
  // Long, fine masonry bands continue around the full red-brick volume.
  for (const [y, thick] of [
    [4.19, 0.15],
    [8.1, 0.16],
    [13.15, 0.23],
    [17.35, 0.15],
    [18.78, 0.32],
  ])
    detail(put, wall, design.trim, 0, y, length + 0.15, thick, 0.57);
  detail(put, wall, "#656970", 0, height - 0.035, length + 0.22, 0.17, 0.65);
  if (principal || length < 22) return;

  if (index === 8) {
    const count = 9;
    const spacing = (length - 3.9) / count;
    for (let bay = 0; bay < count; bay++) {
      const along = spacing * (bay + 0.5 - count / 2);
      const round = bay === 0 || bay === count - 1;
      const tint = ["#465f72", "#546b7c", "#4f6170"][bay % 3];
      arenaGlazing(
        mesh,
        put,
        wall,
        design,
        along,
        round ? 10.7 : 10.0,
        spacing * 0.83,
        round ? 6.7 : 5.3,
        round,
        tint,
      );
    }
    return;
  }

  // The teaching and fitness wings have regular glazing, while the arena volume is mostly brick.
  const glazed = [4, 6, 9, 11].includes(index);
  const count = Math.round(length / (glazed ? 4.5 : 9));
  const spacing = (length - 2.8) / count;
  const colors = ["#506571", "#617785", "#526a78"];
  for (let bay = 0; bay < count; bay++) {
    const along = spacing * (bay + 0.5 - count / 2);
    const tint = colors[(bay + index) % colors.length];
    detail(
      put,
      wall,
      "#985744",
      along - spacing / 2,
      11.45,
      0.39,
      14.45,
      0.63,
      0.24,
    );
    if (glazed) {
      windowBay(
        mesh,
        put,
        wall,
        design,
        along,
        14.6,
        spacing * 0.72,
        2.66,
        "square",
        tint,
      );
      if (index !== 6 && (index !== 11 || bay % 2 === 0))
        windowBay(
          mesh,
          put,
          wall,
          design,
          along,
          6.04,
          spacing * 0.63,
          2.82,
          "square",
          tint,
        );
    } else if (bay === 0 || bay === count - 1) {
      windowBay(
        mesh,
        put,
        wall,
        design,
        along,
        11.3,
        2.06,
        4.25,
        "pointed",
        tint,
      );
    }
  }
  if ([0, 9, 13, 14].includes(index))
    entrance(mesh, put, wall, design, 0, index === 9);
}

// Pre: centered point for a brick tower and a previously placed upper terrace.
// Post: roofs the tower with slate and gives its exposed gables and doorway their distinctive glazing.
function arenaTower(mesh, put, wall, design, along, height, deck, corner) {
  const width = corner ? 6.8 : 5.5;
  const top = height + (corner ? 2.05 : 0.7);
  const [x, , z] = worldPoint(wall, along, 0, -width * 0.21);
  put("box", design.brick, x, top / 2, z, width, top, width, wall.angle);
  put(
    "hip",
    "#60656a",
    x,
    top + 3.38,
    z,
    width + 0.32,
    6.75,
    width + 0.32,
    wall.angle,
  );
  for (let side = 0; side < 4; side++) {
    // The matching brick gables project from each face of the tall slate cap.
    const angle = wall.angle + (side * Math.PI) / 2;
    const ux = Math.cos(angle);
    const uz = -Math.sin(angle);
    const face = {
      x: x - (uz * width) / 2,
      z: z + (ux * width) / 2,
      ux,
      uz,
      nx: -uz,
      nz: ux,
      angle,
    };
    polygon(mesh, design.brick, [
      worldPoint(face, -width / 2, top - 0.05, 0.04),
      worldPoint(face, width / 2, top - 0.05, 0.04),
      worldPoint(face, 0, top + 2.42, 0.04),
    ]);
    const [gx, , gz] = worldPoint(face, 0, 0, 0.065);
    put(
      "pole",
      design.trim,
      gx,
      top + 0.56,
      gz,
      1.38,
      0.16,
      1.38,
      angle + Math.PI / 2,
      Math.PI / 2,
    );
    const [wx, , wz] = worldPoint(face, 0, 0, 0.16);
    put(
      "pole",
      "#455968",
      wx,
      top + 0.56,
      wz,
      1.09,
      0.085,
      1.09,
      angle + Math.PI / 2,
      Math.PI / 2,
    );
    detail(put, face, design.trim, 0, top + 0.56, 1.03, 0.064, 0.075, 0.22);
    detail(put, face, design.trim, 0, top + 0.56, 0.064, 1.03, 0.075, 0.22);
    for (const lancet of [-1, 1])
      arenaGlazing(
        mesh,
        put,
        face,
        design,
        lancet * width * 0.19,
        top - 4.0,
        width * 0.205,
        5.26,
        true,
        "#405b72",
      );
    detail(
      put,
      face,
      design.trim,
      0,
      top - 7.01,
      width + 0.14,
      0.17,
      0.32,
      0.06,
    );
    const exposed = face.nx * wall.nx + face.nz * wall.nz > 0.5;
    const towardCruz = corner && face.nx * wall.ux + face.nz * wall.uz > 0.5;
    if (exposed || towardCruz)
      arenaGlazing(
        mesh,
        put,
        face,
        design,
        0,
        deck + 2.45,
        width * 0.62,
        4.9,
        true,
        "#334b5b",
      );
  }
}

// Pre: the staircase terrace and plaza-facing entrance share a local frame.
// Post: adds twin brick towers, the stone colonnade, arched glazing, and the University Center name.
function arenaEntry(scene, mesh, put, wall, design, height) {
  const site = ucSpec();
  const deck = site.stepsPerFlight * 2 * site.riser;
  const width = 19.8;
  const depth = 3.45;
  const awningY = deck + 4.17;
  const facade = { ...wall, ...site };
  const pilaster = "#d4c4ac";
  ucStaircase(put, site);

  // The covered arcade opens onto the upper terrace with alternating bays and piers.
  for (let column = 0; column <= 7; column++) {
    const along = width * (column / 7 - 0.5);
    detail(put, facade, "#bcaa91", along, deck + 0.145, 0.67, 0.29, 0.67, 2.83);
    detail(put, facade, pilaster, along, deck + 2.04, 0.43, 3.56, 0.46, 2.83);
    detail(put, facade, pilaster, along, deck + 3.87, 0.63, 0.24, 0.66, 2.83);
    if (column === 7) continue;
    const bay = along + width / 14;
    const tint = ["#344953", "#435963", "#394d55"][column % 3];
    arch(mesh, facade, "#ccbaa0", bay, deck + 1.9, 2.49, 3.7, 0.26, false);
    arch(mesh, facade, tint, bay, deck + 1.89, 2.2, 3.42, 0.29, false);
    detail(put, facade, "#afa99b", bay, deck + 2.3, 2.2, 0.08, 0.08, 0.34);
    detail(put, facade, "#a4aba6", bay, deck + 1.42, 0.061, 2.8, 0.09, 0.34);
    for (const side of [-1, 1]) {
      if (column >= 2 && column <= 4)
        detail(
          put,
          facade,
          "#d0c4a8",
          bay + side * 0.24,
          deck + 1.05,
          0.065,
          0.42,
          0.081,
          0.36,
        );
      else
        detail(
          put,
          facade,
          "#95a29d",
          bay + side * 0.58,
          deck + 1.23,
          0.057,
          2.46,
          0.08,
          0.34,
        );
    }
    detail(
      put,
      facade,
      "#e9d7ad",
      bay,
      awningY - 0.26,
      0.32,
      0.095,
      0.31,
      1.68,
      "pole",
    );
    windowBay(
      mesh,
      put,
      facade,
      design,
      bay,
      12.74,
      1.72,
      4.2,
      "round",
      "#516775",
    );
  }
  detail(
    put,
    facade,
    "#a6927a",
    0,
    awningY - 0.2,
    width + 0.58,
    0.18,
    depth,
    depth / 2,
  );
  detail(
    put,
    facade,
    pilaster,
    0,
    awningY + 0.1,
    width + 0.77,
    0.58,
    depth,
    depth / 2,
  );
  detail(
    put,
    facade,
    "#636970",
    0,
    awningY + 0.46,
    width + 1.04,
    0.18,
    depth + 0.22,
    depth / 2,
  );

  arenaTower(mesh, put, facade, design, -10.72, height, deck, false);
  arenaTower(mesh, put, facade, design, 10.38, height, deck, true);
  const [x, , z] = worldPoint(facade, 0, awningY + 0.095, depth + 0.014);
  const outward = Math.atan2(facade.nx, facade.nz);
  plaque(
    scene,
    "University Center",
    x,
    awningY + 0.095,
    z,
    outward,
    6.5,
    0.66,
    "#4c443a",
  );
}

// Pre: a contained ridge section with sufficient sidewall length.
// Post: adds roof dormers on both sides of the roof section.
function dormerRow(mesh, put, roof, design, base, rise) {
  const count = Math.min(7, Math.max(2, Math.floor(roof.width / 5.8)));
  const offset = roof.depth * 0.33,
    width = Math.min(1.9, (roof.width / count) * 0.46);
  const y = base + rise * 0.39;
  for (const side of [-1, 1]) {
    const nx = roof.nx * side,
      nz = roof.nz * side;
    for (let bay = 0; bay < count; bay++) {
      const along =
        ((bay + 0.5) / count) * roof.width * 0.66 - roof.width * 0.33;
      const [x, , z] = worldPoint(roof, along, y, offset * side);
      put("box", design.trim, x, y + 0.52, z, width, 1.3, 1.24, roof.angle);
      put(
        "box",
        "#4a5660",
        x + nx * 0.652,
        y + 0.56,
        z + nz * 0.652,
        width * 0.58,
        0.81,
        0.1,
        roof.angle,
      );
      const gable = { x, z, ux: nx, uz: nz, nx: roof.ux, nz: roof.uz };
      pitchedRoof(
        mesh,
        gable,
        1.55,
        width + 0.25,
        y + 1.17,
        0.72,
        "gable",
        design.roof,
        design.trim,
      );
    }
  }
}

// Pre: roof sections are contained in the mapped footprint.
// Post: pitches the major roof masses or adds rooftop services to a flat roof.
function roofDetails(mesh, put, design, height, sections) {
  for (const [index, roof] of sections.entries()) {
    // Run the ridge along the longer side, even when a wing is perpendicular.
    const alongLongSide = roof.width >= roof.depth;
    const { width, depth } = roof;
    const frame = alongLongSide
      ? roof
      : {
          ...roof,
          ux: roof.nx,
          uz: roof.nz,
          nx: roof.ux,
          nz: roof.uz,
          angle: roof.angle + Math.PI / 2,
        };
    if (design.pitch) {
      const span = Math.min(width, depth);
      const rise = Math.min(
        design.kind === "chapel" ? 9.1 : 6.4,
        span * (design.pitch === "gable" ? 0.29 : 0.21),
      );
      pitchedRoof(
        mesh,
        frame,
        Math.max(width, depth),
        span,
        height - 0.025,
        rise,
        design.pitch,
        design.roof,
        design.brick,
      );
      if (design.dormers && index === 0 && span >= 8 && rise > 2) {
        dormerRow(
          mesh,
          put,
          { ...frame, width: Math.max(width, depth), depth: span },
          design,
          height,
          rise,
        );
      }
    } else {
      const equipmentWidth = Math.min(width * 0.36, 17),
        equipmentDepth = Math.min(depth * 0.3, 10);
      const enclosure = design.kind === "arena" ? "#919498" : "#c0c0b7";
      put(
        "box",
        enclosure,
        roof.x,
        height + 0.57,
        roof.z,
        equipmentWidth,
        1.16,
        equipmentDepth,
        roof.angle,
      );
      put(
        "box",
        "#656d73",
        roof.x,
        height + 1.15,
        roof.z,
        equipmentWidth + 0.13,
        0.18,
        equipmentDepth + 0.13,
        roof.angle,
      );
      for (const side of [-1, 1]) {
        const [x, , z] = worldPoint(roof, side * equipmentWidth * 0.29, 0, 0);
        put("pole", "#646b70", x, height + 1.35, z, 0.74, 0.24, 0.74);
      }
    }
  }
}

// Pre: mapped polygon rings and the world's static primitive submitter.
// Post: adds a fully enclosed Mercer campus exterior based on the mapped outline.
export function architecture(scene, building, put) {
  const design = buildingDesign(building.key);
  const { footprints, walls } = perimeter(building.rings);
  const exterior = walls.filter((wall) => wall.ring === 0);
  const largest = exterior.reduce(
    (best, wall) => (wall.length > best.length ? wall : best),
    exterior[0],
  );
  const main = entranceWall(building);
  const axis =
    exterior.find((wall) => wall.index === design.roofEdge) ?? largest;
  const height =
    design.kind === "chapel"
      ? building.h * 0.77
      : design.pitch
        ? building.h * 0.89
        : building.h;
  const mesh = { positions: [], colors: [] };

  flatRoof(mesh, footprints, height - 0.02, design.roof);
  for (const wall of walls) {
    if (design.kind === "arena") {
      const principal = wall.ring === 0 && wall.index === main.index;
      arenaElevation(mesh, put, wall, design, height, principal);
    } else {
      facade(
        mesh,
        put,
        wall,
        design,
        height,
        wall.ring === 0 && wall.index === main.index,
      );
    }
  }
  if (design.pitch || design.equipment || design.kind === "arena") {
    roofDetails(
      mesh,
      put,
      design,
      height,
      roofSections(footprints, axis, design.annex),
    );
  }
  if (design.portico) portico(mesh, put, main, design, height);
  if (design.tower)
    tower(
      scene,
      mesh,
      put,
      main,
      design,
      height,
      building.key === 1 ? 18.3 : 0,
      design.tower,
    );
  if (design.kind === "arena")
    arenaEntry(scene, mesh, put, main, design, height);

  // Openings and sloped surfaces share one draw call per building.
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(mesh.positions, 3),
  );
  geometry.setAttribute("color", new T.Float32BufferAttribute(mesh.colors, 3));
  geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.94,
  });
  const shell = new T.Mesh(geometry, material);
  shell.castShadow = shell.receiveShadow = true;
  scene.add(shell);
}

// Pre: mapped building. Post: returns the same outward-facing entrance used in the facade.
export function entranceWall(building) {
  const design = buildingDesign(building.key),
    { walls } = perimeter(building.rings);
  let largest = null;
  for (const wall of walls) {
    if (wall.ring !== 0) continue;
    if (wall.index === design.entry && wall.length > 4.6) return wall;
    if (!largest || wall.length > largest.length) largest = wall;
  }
  return largest;
}
