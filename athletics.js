import * as T from "three";

// Pre: a pitch with a four-corner outer ring. Post: returns its centered local axes.
function rectangle({ rings: [ring] }) {
  const ax = ring[2] - ring[0];
  const az = ring[3] - ring[1];
  const bx = ring[4] - ring[2];
  const bz = ring[5] - ring[3];
  const a = Math.hypot(ax, az);
  const b = Math.hypot(bx, bz);
  return {
    x: (ring[0] + ring[2] + ring[4] + ring[6]) / 4,
    z: (ring[1] + ring[3] + ring[5] + ring[7]) / 4,
    angle: a > b ? Math.atan2(ax, az) : Math.atan2(bx, bz),
    width: Math.min(a, b),
    length: Math.max(a, b),
  };
}

// Pre: a scene, a local frame, and a drawing callback. Post: adds a painted ground plane.
function paint(
  scene,
  frame,
  width,
  length,
  draw,
  level = 0.035,
  transparent = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 13);
  canvas.height = Math.ceil(length * 13);
  const context = canvas.getContext("2d");
  context.scale(canvas.width / width, canvas.height / length);
  context.translate(width / 2, length / 2);
  draw(context);

  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width, length),
    new T.MeshStandardMaterial({
      map: texture,
      roughness: 1,
      transparent,
      alphaTest: transparent ? 0.08 : 0,
    }),
  );
  mesh.rotation.set(-Math.PI / 2, frame.angle, 0, "YXZ");
  mesh.position.set(frame.x, level, frame.z);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// Pre: batch writer and a ground-plane frame. Post: returns a writer in local metres.
function localWriter(put, { x, z, angle }) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  // Pre: dimensions and position in the frame. Post: adds the transformed primitive.
  return function part(shape, color, u, y, v, width, height, depth, turn = 0) {
    put(
      shape,
      color,
      x + u * cosine + v * sine,
      y,
      z - u * sine + v * cosine,
      width,
      height,
      depth,
      angle + turn,
    );
  };
}

// Pre: open or closed boundary points in local metres. Post: adds rails and uprights.
function fence(part, points, height, color = "#444f45") {
  for (let index = 1; index < points.length; index++) {
    const [x, z] = points[index - 1];
    const [endX, endZ] = points[index];
    const dx = endX - x;
    const dz = endZ - z;
    const length = Math.hypot(dx, dz);
    const count = Math.ceil(length / 3.3);
    for (const y of [0.23, height * 0.54, height])
      part(
        "box",
        color,
        x + dx / 2,
        y,
        z + dz / 2,
        length,
        0.065,
        0.065,
        Math.atan2(-dz, dx),
      );
    for (let post = 0; post <= count; post++)
      part(
        "pole",
        color,
        x + (dx * post) / count,
        height / 2,
        z + (dz * post) / count,
        0.09,
        height,
        0.09,
      );
  }
}

// Pre: a football field canvas centered at midfield. Post: paints turf, stripes and lettering.
function gridiron(context) {
  const yard = 0.9144;
  const halfWidth = 24.384;
  const goalLine = 50 * yard;
  const end = 60 * yard;
  context.fillStyle = "#436b41";
  context.fillRect(-26, -56.5, 52, 113);
  for (let index = 0; index < 20; index++) {
    context.fillStyle = index % 2 ? "#527f48" : "#56864c";
    context.fillRect(
      -halfWidth,
      -goalLine + index * 5 * yard,
      halfWidth * 2,
      5 * yard,
    );
  }
  context.fillStyle = "#ea591d";
  for (const z of [-end, goalLine])
    context.fillRect(-halfWidth, z, halfWidth * 2, 10 * yard);
  context.strokeStyle = context.fillStyle = "#fcf8e8";
  context.lineWidth = 0.23;
  context.strokeRect(-halfWidth, -end, halfWidth * 2, end * 2);

  // Paint five-yard lines, sideline ticks and the two rows of hash marks.
  for (let value = -50; value <= 50; value++) {
    const z = value * yard;
    if (value % 5 === 0)
      context.fillRect(-halfWidth, z - 0.09, halfWidth * 2, 0.18);
    else
      for (const x of [-halfWidth + 0.5, -6.6, 6.05, halfWidth - 1])
        context.fillRect(x, z - 0.06, 0.55, 0.12);
  }
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "bold 1.65px Arial";
  for (const side of [-1, 1]) {
    context.save();
    context.translate(side * 18.5, 0);
    context.rotate((side * Math.PI) / 2);
    for (let offset = -40; offset <= 40; offset += 10)
      context.fillText(50 - Math.abs(offset), offset * yard, 0);
    context.restore();
  }

  // Use opposing orientations so the lettering reads from its own end zone.
  for (const [side, word] of [
    [-1, "MERCER"],
    [1, "BEARS"],
  ]) {
    context.save();
    context.translate(0, side * 55 * yard);
    context.rotate(side < 0 ? 0 : Math.PI);
    context.font = "900 6.6px Georgia";
    context.strokeStyle = "#312a29";
    context.lineWidth = 0.23;
    const span = word.length === 6 ? 33 : 29;
    for (const [index, character] of [...word].entries()) {
      const x = span * ((index + 0.5) / word.length - 0.5);
      context.strokeText(character, x, 0.24);
      context.fillText(character, x, 0.24);
    }
    context.restore();
  }
  context.font = "900 12px Georgia";
  context.lineWidth = 0.75;
  context.strokeStyle = "#262322";
  context.strokeText("M", 0, 0.48);
  context.lineWidth = 0.25;
  context.strokeStyle = "#fff5dc";
  context.strokeText("M", 0, 0.48);
  context.fillStyle = "#ef621e";
  context.fillText("M", 0, 0.48);
}

// Pre: local field writer and bleacher dimensions. Post: builds stepped seating with aisles.
function bleachers(part, side, start, rows, sections, center) {
  const aluminum = "#b7bbc0";
  const concrete = "#827f75";
  const total = sections * 12.1;
  for (let row = 0; row < rows; row++) {
    const x = side * (start + row * 0.8);
    const step = 0.5 + row * 0.43;
    part("box", concrete, x, step / 2, center, 0.82, step, total);
    for (let section = 0; section < sections; section++) {
      const z = center - total / 2 + (section + 0.5) * 12.1;
      part("box", aluminum, x + side * 0.13, step + 0.25, z, 0.45, 0.16, 10.8);
      part("box", "#969b9f", x + side * 0.31, step + 0.42, z, 0.07, 0.3, 10.8);
    }
  }
  const height = rows * 0.43 + 1;
  const back = side * (start + (rows - 1) * 0.8 + 0.43);
  for (const y of [height - 0.42, height])
    part("box", "#62666a", back, y, center, 0.09, 0.1, total);
  for (let post = 0; post <= sections * 4; post++)
    part(
      "pole",
      "#62666a",
      back,
      height - 0.44,
      center - total / 2 + (total * post) / (sections * 4),
      0.07,
      0.9,
      0.07,
    );
}

// Pre: a local writer and fixture coordinates. Post: erects a bank of stadium lights.
function floodlight(part, x, z, height, turn) {
  part("pole", "#60666a", x, height / 2, z, 0.45, height, 0.45);
  part("box", "#5d656a", x, height, z, 4.8, 1.8, 0.32, turn);
  for (const y of [height - 0.43, height + 0.43])
    for (let lamp = -2; lamp <= 2; lamp++)
      part(
        "box",
        "#fff2ce",
        x + Math.cos(turn) * lamp * 0.86 + Math.sin(turn) * 0.19,
        y,
        z - Math.sin(turn) * lamp * 0.86 + Math.cos(turn) * 0.19,
        0.72,
        0.64,
        0.1,
        turn,
      );
}

// Pre: static scene and batched primitive writer. Post: adds Anderson Field and its stands.
function football(scene, put) {
  const frame = { x: -267.4, z: 232.8, angle: 0 };
  const part = localWriter(put, frame);
  paint(scene, frame, 52, 113, gridiron);
  for (const side of [-1, 1]) {
    // Place benches and the low spectator railing on each sideline.
    part("box", "#a7a7a0", side * 31.2, 0.18, 0, 7.2, 0.36, 111);
    fence(
      part,
      [
        [side * 34.5, -51],
        [side * 34.5, 51],
      ],
      1.2,
    );
    for (const z of [-21, 21]) {
      part("box", "#d0d0c5", side * 28, 0.59, z, 0.7, 0.16, 12);
      for (const leg of [-4, 0, 4])
        part("box", "#646762", side * 28, 0.3, z + leg, 0.53, 0.55, 0.14);
    }
    const yellow = "#ffc138";
    const back = side * 55.6;
    part("pole", yellow, 0, 1.53, back + side * 0.85, 0.22, 3.05, 0.22);
    part("box", yellow, 0, 3.05, back, 0.22, 0.22, 2);
    part("box", yellow, 0, 3.05, back - side * 0.1, 5.64, 0.15, 0.15);
    for (const x of [-2.82, 2.82])
      part("pole", yellow, x, 6.65, back - side * 0.1, 0.145, 7.2, 0.145);
    for (const z of [-46.5, 47])
      floodlight(
        part,
        side * (side < 0 ? 61 : 46),
        z,
        24,
        (-side * Math.PI) / 2,
      );
  }
  bleachers(part, -1, 36.8, 24, 8, 0);
  bleachers(part, 1, 38.5, 12, 8, 0);

  // The west press box sits over the tall grandstand, facing the field.
  part("box", "#914e39", -61.6, 8.5, 0, 13.7, 17, 48);
  part("box", "#d1c2a9", -61.6, 13.35, 0, 14, 0.32, 48.4);
  part("box", "#383e44", -61.6, 17.1, 0, 14.5, 0.55, 48.9);
  part("box", "#414b50", -54.69, 15.05, 0, 0.07, 2.7, 46.4);
  for (let pane = -15; pane <= 15; pane++) {
    part("box", "#68818b", -54.64, 15.05, pane * 1.48, 0.07, 2.35, 1.33);
    part("box", "#405159", -54.59, 14.42, pane * 1.48, 0.04, 0.1, 1.33);
  }
  for (const z of [-30, 30]) {
    part("box", "#9c5742", -59.4, 5.95, z, 6.6, 11.9, 8.5);
    part("hip", "#454849", -59.4, 12.8, z, 7.4, 2.25, 9.2);
  }
}

// Pre: stadium batch writer. Post: adds the masonry Elliott Bell Tower beside the east stand.
function bellTower(put) {
  const part = localWriter(put, { x: -213, z: 289, angle: 0 });
  const brick = "#a46249";
  const stone = "#d9c7ad";
  part("box", "#cbb69b", 0, 0.2, 0, 6.8, 0.4, 6.8);
  part("box", brick, 0, 4.4, 0, 4.6, 8.8, 4.6);
  part("box", stone, 0, 1, 0, 4.8, 0.35, 4.8);
  part("box", stone, 0, 8.6, 0, 5, 0.28, 5);
  for (const x of [-1.92, 1.92])
    for (const z of [-1.92, 1.92])
      part("box", brick, x, 10.2, z, 0.75, 3.4, 0.75);
  part("box", "#362d25", 0, 11.65, 0, 3.7, 0.28, 3.7);
  part("pole", "#3a3129", 0, 10.72, 0, 0.87, 1.8, 0.87);
  part("pole", "#6b4d32", 0, 10.02, 0, 1.34, 0.47, 1.34);
  part("box", stone, 0, 12.04, 0, 5, 0.65, 5);
  part("hip", "#3c4246", 0, 13.9, 0, 5.6, 3.13, 5.6);
  part("pole", "#82715d", 0, 15.55, 0, 0.15, 0.84, 0.15);
  // Recessed slot windows and stone sills punctuate the brick shaft.
  for (const side of [-1, 1]) {
    for (const y of [3.3, 5.8]) {
      part("box", "#483d37", side * 2.305, y, 0, 0.04, 1.4, 0.7);
      part("box", "#483d37", 0, y, side * 2.305, 0.7, 1.4, 0.04);
      part("box", stone, side * 2.32, y - 0.72, 0, 0.18, 0.13, 0.85);
      part("box", stone, 0, y - 0.72, side * 2.32, 0.85, 0.13, 0.18);
    }
  }
}

// Pre: local field canvas and a closed polygon in metres. Post: leaves its path selected.
function polygon(context, points) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  context.closePath();
}

// Pre: map ring and local axes. Post: converts world coordinate pairs to local points.
function localPoints(ring, { x, z, angle }) {
  const points = [];
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  for (let index = 0; index < ring.length; index += 2) {
    const dx = ring[index] - x;
    const dz = ring[index + 1] - z;
    points.push([cosine * dx - sine * dz, sine * dx + cosine * dz]);
  }
  return points;
}

// Pre: mapped diamond and surveyed home-plate approximation. Post: paints the diamond and its amenities.
function diamond(scene, put, pitch, home, softball) {
  const baseline = softball ? 18.3 : 27.4;
  const infield = baseline / Math.SQRT2;
  const points = localPoints(pitch.rings[0], home);
  const radius = Math.ceil(Math.max(...points.map(([x]) => Math.abs(x))));
  const depth = Math.ceil(Math.max(...points.map(([, z]) => Math.abs(z))));
  const center = {
    ...home,
    x: home.x + (Math.sin(home.angle) * depth) / 2,
    z: home.z + (Math.cos(home.angle) * depth) / 2,
  };
  // Pre: local canvas centered over the park. Post: paints grass, infield and plate markings.
  function draw(context) {
    context.translate(0, -depth / 2);
    polygon(context, points);
    context.clip();
    context.fillStyle = "#5f924e";
    context.fillRect(-radius, -9, radius * 2, depth + 14);
    // Alternating mowing passes terminate at the warning track.
    context.fillStyle = "#578547";
    for (let x = -radius; x < radius; x += 14)
      context.fillRect(x, -9, 7, depth + 14);
    context.lineJoin = "round";
    context.strokeStyle = "#b67551";
    context.lineWidth = 5;
    context.stroke();

    context.fillStyle = "#c47a50";
    context.beginPath();
    context.moveTo(-infield * 1.05, infield * 0.84);
    context.quadraticCurveTo(
      -infield * 1.25,
      infield * 2.23,
      0,
      infield * 2.29,
    );
    context.quadraticCurveTo(
      infield * 1.25,
      infield * 2.23,
      infield * 1.05,
      infield * 0.84,
    );
    context.lineTo(0, -2.55);
    context.closePath();
    context.fill();
    if (!softball) {
      context.fillStyle = "#679b4e";
      polygon(context, [
        [0, 4.4],
        [-infield + 4, infield],
        [0, infield * 2 - 4],
        [infield - 4, infield],
      ]);
      context.fill();
    }
    context.fillStyle = "#b9704a";
    for (const [z, r] of [
      [0, 3.4],
      [infield * 0.8, softball ? 2.45 : 2.65],
    ]) {
      context.beginPath();
      context.arc(0, z, r, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = context.fillStyle = "#fff8e9";
    context.lineWidth = 0.13;
    context.beginPath();
    context.moveTo(-radius, radius);
    context.lineTo(0, 0);
    context.lineTo(radius, radius);
    context.stroke();
    for (const side of [-1, 1])
      context.strokeRect(side * 0.98 - 0.48, -0.82, 0.96, 1.98);
    for (const [x, z] of [
      [0, 0],
      [infield, infield],
      [0, infield * 2],
      [-infield, infield],
    ]) {
      context.save();
      context.translate(x, z);
      context.rotate(Math.PI / 4);
      context.fillRect(-0.24, -0.24, 0.48, 0.48);
      context.restore();
    }
    context.fillRect(-0.3, infield * 0.8 - 0.1, 0.6, 0.2);
  }
  paint(scene, center, radius * 2 + 0.2, depth + 19, draw, 0.037, true);
  const part = localWriter(put, home);
  const outfield = points.slice(1, softball ? -1 : -2);
  fence(part, outfield, softball ? 2 : 2.65, "#374c3e");
  fence(
    part,
    [
      [-7, 2],
      [-8, -2.8],
      [-4.5, -5],
      [4.5, -5],
      [8, -2.8],
      [7, 2],
    ],
    4.15,
  );
  for (const [x, z] of [outfield[0], outfield[outfield.length - 1]])
    part("pole", "#efbb34", x, 4.8, z, 0.15, 9.6, 0.15);
  // Dugout roofs and three shallow rows of aluminum seating frame home plate.
  for (const side of [-1, 1]) {
    part("box", "#8b5441", side * 14.3, 0.7, 3.3, 8.2, 1.4, 2.1, -side * 0.64);
    part("box", "#535d53", side * 14.3, 2.05, 3.3, 9, 0.23, 3, -side * 0.64);
    for (let row = 0; row < 3; row++)
      part(
        "box",
        "#bfc3c5",
        side * 12.8,
        0.45 + row * 0.37,
        -1.3 - row * 0.72,
        8.9,
        0.21,
        0.49,
        -side * 0.43,
      );
  }
}

// Pre: oriented court with an outer margin. Post: paints lines, and adds a net and perimeter fence.
function court(scene, put, frame, pickleball = false) {
  const width = pickleball ? 6.1 : 10.97;
  const length = pickleball ? 13.41 : 23.77;
  const singles = pickleball ? width / 2 : 4.115;
  const service = pickleball ? 2.13 : 6.4;
  const apronWidth = width + 2.33;
  const apronLength = length + 2.63;
  // Pre: centered racket court canvas. Post: draws the boundaries and service lines.
  function draw(context) {
    context.fillStyle = "#315e54";
    context.fillRect(
      -apronWidth / 2,
      -apronLength / 2,
      apronWidth,
      apronLength,
    );
    context.fillStyle = pickleball ? "#366d87" : "#874f48";
    context.fillRect(-width / 2, -length / 2, width, length);
    context.lineWidth = 0.09;
    context.strokeStyle = context.fillStyle = "#fff5e6";
    context.strokeRect(-width / 2, -length / 2, width, length);
    context.strokeRect(-singles, -length / 2, singles * 2, length);
    context.strokeRect(-singles, -service, singles * 2, service * 2);
    const centerline = pickleball ? length / 2 - service : service;
    const start = pickleball ? service : 0;
    for (const side of [-1, 1])
      context.fillRect(-0.045, side * start, 0.09, side * centerline);
  }
  paint(scene, frame, apronWidth, apronLength, draw);
  const part = localWriter(put, frame);
  const x = apronWidth / 2;
  const z = apronLength / 2;
  const net = width / 2 + 0.4;
  fence(
    part,
    [
      [-x, -z],
      [x, -z],
      [x, z],
      [-x, z],
      [-x, -z],
    ],
    2.8,
  );
  fence(
    part,
    [
      [-net, 0],
      [net, 0],
    ],
    0.89,
    "#374241",
  );
  part("box", "#e8e9db", 0, 0.92, 0, net * 2, 0.055, 0.035);
  for (const side of [-1, 1])
    part("pole", "#284338", side * net, 0.5, 0, 0.13, 1.02, 0.13);
}

// Pre: mapped rectangular pitch. Post: adds field markings, goals and optional spectator seating.
function soccer(scene, put, frame, seating = false) {
  const width = frame.width - 4;
  const length = frame.length - 4;
  // Pre: centered pitch canvas. Post: paints stripes, boxes and center circle.
  function draw(context) {
    context.fillStyle = "#517e45";
    context.fillRect(
      -frame.width / 2,
      -frame.length / 2,
      frame.width,
      frame.length,
    );
    context.fillStyle = "#5a8a4d";
    for (let index = 0; index < 8; index++)
      context.fillRect(
        -frame.width / 2,
        -frame.length / 2 + (index * frame.length) / 8,
        frame.width,
        frame.length / 16,
      );
    context.lineWidth = 0.15;
    context.strokeStyle = context.fillStyle = "#f5efdb";
    context.strokeRect(-width / 2, -length / 2, width, length);
    context.fillRect(-width / 2, -0.075, width, 0.15);
    context.beginPath();
    context.arc(0, 0, 9.15, 0, Math.PI * 2);
    context.stroke();
    for (const side of [-1, 1]) {
      const end = (side * length) / 2;
      context.strokeRect(-20.15, end, 40.3, -side * 16.5);
      context.strokeRect(-9.15, end, 18.3, -side * 5.5);
      context.beginPath();
      context.arc(0, end - side * 11, 0.23, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      const facing = (side * Math.PI) / 2;
      context.arc(
        0,
        end - side * 11,
        9.15,
        facing + Math.PI - 0.93,
        facing + Math.PI + 0.93,
      );
      context.stroke();
    }
  }
  paint(scene, frame, frame.width, frame.length, draw);
  const part = localWriter(put, frame);
  for (const side of [-1, 1]) {
    const end = (side * length) / 2;
    part("box", "#f2f1e6", 0, 2.44, end, 7.44, 0.11, 0.11);
    for (const x of [-3.66, 3.66]) {
      part("pole", "#eeeede", x, 1.22, end, 0.12, 2.44, 0.12);
      part("pole", "#a3a998", x, 1.22, end + side * 1.8, 0.065, 2.44, 0.065);
      part("box", "#b8bdab", x, 2.43, end + side * 0.9, 0.06, 0.065, 1.8);
    }
    // Fine rails hint at the netting without a large transparent mesh.
    for (let strand = -10; strand <= 10; strand++)
      part(
        "pole",
        "#bdc4b2",
        strand * 0.36,
        1.15,
        end + side * 1.8,
        0.022,
        2.3,
        0.022,
      );
    for (let row = 1; row <= 7; row++)
      part(
        "box",
        "#c1c6b5",
        0,
        row * 0.31,
        end + side * 1.8,
        7.28,
        0.019,
        0.019,
      );
  }
  if (seating) {
    bleachers(part, 1, frame.width / 2 + 1, 7, 4, 0);
    for (const z of [-31, 31])
      floodlight(part, frame.width / 2 + 8, z, 19, -Math.PI / 2);
  }
}

// Pre: mapped Bear Beach courts. Post: adds sand playing surfaces, nets and boundary lines.
function beach(scene, put, frame) {
  // Pre: centered sand court canvas. Post: paints paired volleyball boundaries.
  function draw(context) {
    context.fillStyle = "#d4b789";
    context.fillRect(
      -frame.width / 2,
      -frame.length / 2,
      frame.width,
      frame.length,
    );
    context.strokeStyle = "#786449";
    context.lineWidth = 0.11;
    for (const z of [-frame.length / 4, frame.length / 4])
      context.strokeRect(-8, z - 4, 16, 8);
  }
  paint(scene, frame, frame.width, frame.length, draw);
  const part = localWriter(put, frame);
  for (const z of [-frame.length / 4, frame.length / 4]) {
    for (const x of [-8.4, 8.4])
      part("pole", "#5c5b56", x, 1.3, z, 0.14, 2.6, 0.14);
    part("box", "#f5eee2", 0, 2.43, z, 16.8, 0.085, 0.044);
    for (let x = -8; x <= 8; x += 0.8)
      part("pole", "#77756e", x, 1.98, z, 0.022, 0.83, 0.022);
    for (const y of [1.55, 1.83, 2.12])
      part("box", "#77756e", 0, y, z, 16.8, 0.027, 0.027);
  }
}

// Pre: campus scene, primitive writer and loaded map data. Post: adds the outdoor athletics venues.
export function athletics(scene, put, data) {
  const areas = data.areas;
  football(scene, put);
  bellTower(put);
  diamond(scene, put, areas[1], { x: -391, z: 61, angle: -0.175 }, false);
  diamond(scene, put, areas[0], { x: -174.5, z: 49, angle: 0.182 }, true);
  // These indices refer to the surveyed pitch polygons in the bundled map.
  for (const index of [
    19, 20, 21, 22, 23, 25, 26, 27, 28, 61, 62, 63, 64, 67, 68, 69, 70,
  ])
    court(scene, put, rectangle(areas[index]));
  for (const index of [24, 33, 34, 35])
    court(scene, put, rectangle(areas[index]), true);
  for (const index of [53, 54, 66])
    soccer(scene, put, rectangle(areas[index]), index === 53);
  beach(scene, put, rectangle(areas[72]));
}
