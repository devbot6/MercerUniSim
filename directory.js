import { ucAccess } from "./uc.js";
import { entranceWall } from "./architecture.js";
import { chapters, frame } from "./village.js";

// Pre: bundled OpenStreetMap snapshot. Post: fills gaps and assigns official campus numbers.
export function catalog(data) {
  // These small facilities have no usable polygon in the snapshot. Dimensions are estimates.
  for (const [key, x, z, w, d, a, h] of [
    [2001, 280, -173, 16, 14, -0.59, 7],
    [2002, 286, 14, 35, 22, -0.59, 7],
    [2003, 316, 33, 25, 22, -0.59, 7],
    [2004, -160, 232, 13, 10, -0.59, 5],
    [2005, -172, 251, 14, 11, -0.59, 5],
    [2006, -115, 462, 36, 24, 0, 6],
    [2007, -336, 115, 30, 11, -0.59, 5],
    [2008, 48, -55, 12, 10, -0.59, 6],
    [2009, -486, -2, 14, 11, 0.98, 6],
    [2010, -501, 10, 14, 11, 0.98, 6],
    [2011, -445, 36, 14, 11, 0.98, 6],
  ]) {
    const ring = [];
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      ring.push(
        x + ((i * w) / 2) * Math.cos(a) + ((j * d) / 2) * Math.sin(a),
        z - ((i * w) / 2) * Math.sin(a) + ((j * d) / 2) * Math.cos(a),
      );
    }
    data.buildings.push({ key, h, rings: [ring] });
  }
  const byKey = new Map();
  for (const b of data.buildings) byKey.set(b.key, b);
  // Map keys identify geometries. Numbers refer to the university guide.
  const groups = {
    Academics: [
      [11, 15, "McCorkle Music Building", "Fickling Hall"],
      [23, 16, "Newton Hall", "Newton Chapel"],
      [21, 17, "Hardman Fine Arts Hall"],
      [12, 19, "Willingham Hall", "Willingham Chapel", "Toney Auditorium"],
      [24, 22, "Knight Hall"],
      [35, 24, "Ryals Hall"],
      [17, 25, "Langdale Hall"],
      [19, 26, "Groover Hall"],
      [30, 28, "Ware Hall"],
      [27, 29, "Wiggs Hall"],
      [2008, 66, "Kicklighter Hall", "ROTC"],
      [4, 74, "Stetson Hall", "School of Business"],
      [1, 75, "Jack Tarver Library"],
      [7, 76, "Willet Science Center"],
      [1248, 77, "Godsey Science Center"],
      [2, 79, "School of Medicine"],
      [773, 90, "Mercer Innovation Center"],
      [8, 91, "Science and Engineering Building"],
      [6, 92, "School of Engineering"],
      [777, 1, "Tattnall Square Center for the Arts", "Lewis Theatre"],
    ],
    "Campus life": [
      [820, 2, "Stembridge Center for Student Success"],
      [767, 14, "President’s Home"],
      [
        22,
        21,
        "Godsey Administration Building",
        "Godsey Administration Building Tower",
        "Godsey Administration Building Spires",
      ],
      [929, 31, "W.G. Lee Alumni House"],
      [847, 32, "Tift College Alumnae House"],
      [2001, 33, "Counseling and Psychological Services"],
      [883, 37, "Housing and Residence Life"],
      [783, 44, "Myers Admissions and Welcome Center"],
      [15, 65, "Penfield Hall"],
      [2002, 68, "Auxiliary Services"],
      [2003, 69, "Information Technology"],
      [860, 70, "Mercer Police Department"],
      [
        3,
        73,
        "University Center",
        "Hawkins Arena",
        "Heritage Hall",
        "Presidents Dining Room",
        "Bell Board Room",
        "University Center Fitness Center",
        "University Center Intramural Courts",
      ],
      [2006, 118, "Physical Plant and Central Receiving"],
      [906, 126, "Campus Life and Student Involvement"],
      [10, null, "Construction site", "Former Connell Student Center (CSC)"],
    ],
    Housing: [
      [26, 34, "Boone Hall"],
      [28, 35, "Porter Hall"],
      [29, 36, "Dowell Hall"],
      [14, 54, "Sherwood Hall"],
      [18, 55, "Roberts Hall"],
      [5, 56, "Mercer Hall"],
      [16, 57, "Shorter Hall"],
      [13, 62, "Plunkett Hall"],
      [1249, 63, "Legacy Hall"],
      [1000, 72, "1503 Garden Apartments"],
      [846, 71, "1708 Garden Apartments"],
      [834, 82, "1750 Garden Apartments"],
      [830, 87, "1751 Garden Apartments"],
      [864, 85, "1860 Garden Apartments"],
      [887, 101, "1883 Garden Apartments"],
      [831, 86, "1711 Adams Apartments"],
      [884, 100, "1821 Adams Apartments"],
      [994, 102, "1923 Adams Apartments"],
      [2011, 103, "1975 Adams Apartments"],
      [900, 83, "1794 Winship Apartments"],
      [862, 84, "1810 Winship Apartments"],
      [997, 96, "1884 Winship Apartments"],
      [985, 97, "1892 Winship Apartments"],
      [2009, 98, "1934 Winship Apartments"],
      [2010, 99, "1962 Winship Apartments"],
      [1256, 3, "Lofts at Tattnall"],
      [33, 10, "Lofts at Mercer Village"],
      [0, null, "Lofts at Mercer"],
      [1336, 112, "Lofts at Mercer Landing"],
      [1332, 117, "Lofts at Mercer Landing II"],
    ],
    Athletics: [
      [1340, 109, "Drake Field House"],
      [31, 107, "Visiting Team Locker Room"],
      [2004, 94, "Scheck Golf Performance Center"],
      [2005, 95, "Overstreet Tennis Center"],
      [2007, "105b", "Cantrell Baseball Performance Center"],
    ],
    "Mercer Village": [[296, 11, "Murphy Center for Collaborative Journalism"]],
  };
  for (const [group, rows] of Object.entries(groups))
    for (const [key, number, name, ...inside] of rows) {
      const b = byKey.get(key);
      Object.assign(b, { number, name, group, inside });
    }
  for (const [key, number, name, letters, angle, trim] of chapters()) {
    const b = byKey.get(key);
    Object.assign(b, {
      number,
      name,
      letters,
      angle,
      trim,
      group: "Greek Village",
      h: 8.8,
    });
  }
  data.shops = [
    [4, "WMUB / ESPN", -106.3, -466, -2.15, "#2c3443"],
    [5, "Vertigo Vinyl", -105, -433, -0.6, "#292736"],
    [6, "Georgia Public Broadcasting", -78, -454, 0.99, "#274578"],
    [7, "Francar’s Buffalo Wings", -90, -437, 0.99, "#8c3520"],
    [8, "Z Beans Coffee", -158, -410, 0, "#48362c"],
    [null, "1833 Tavern", -178, -417, 0.3, "#363633"],
    [12, "Margaritas Mexican Grill", -198, -395.8, Math.PI, "#963a25"],
    [13, "Barnes & Noble Mercer Bookstore", -164, -395.8, Math.PI, "#254338"],
  ];
}

// Pre: computed footprint centers. Post: estimates facade widths in chapter-local coordinates.
export function sizeChapters(data) {
  for (const b of data.buildings)
    if (b.letters) {
      const ring = b.rings[0],
        c = Math.cos(b.angle),
        s = Math.sin(b.angle);
      let width = 0,
        depth = 0;
      for (let i = 0; i < ring.length; i += 2) {
        const x = ring[i] - b.x,
          z = ring[i + 1] - b.z;
        width = Math.max(width, 2 * Math.abs(c * x - s * z));
        depth = Math.max(depth, 2 * Math.abs(s * x + c * z));
      }
      b.width = width - 0.4;
      b.depth = depth - 0.4;
    }
}

// Pre: indexed map. Post: finds an unobstructed approach favoring front entrances.
function arrival(data, tx, tz, preferred, angle, strict = false) {
  for (const radius of [
    preferred,
    preferred - 2,
    preferred + 3,
    preferred - 4,
    preferred + 7,
    preferred + 13,
    preferred + 22,
    preferred + 33,
    preferred + 49,
    preferred + 65,
    preferred + 85,
  ]) {
    if (radius < 3) continue;
    for (const delta of [
      0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8,
    ]) {
      if (strict && delta !== 0) continue;
      const a = angle + (delta * Math.PI) / 8,
        s = Math.sin(a),
        c = Math.cos(a);
      const x = tx + s * radius,
        z = tz + c * radius;
      let collision = false;
      for (let depth = -3; depth <= 8; depth++)
        if (data.blocked(x + s * depth, z + c * depth)) {
          collision = true;
          break;
        }
      if (collision) continue;
      if (strict) {
        let blocked = false;
        for (let j = 1; j < radius; j += 2)
          if (data.blocked(tx + s * j, tz + c * j)) blocked = true;
        if (blocked) continue;
      }
      return { x, z };
    }
  }
  if (strict) return arrival(data, tx, tz, preferred, angle);
  throw new Error("No clear approach at " + tx + ", " + tz);
}

// Pre: prepared campus data. Post: assembles outdoor stops and shared entrances.
export function places(data) {
  const stops = [];
  const outdoors = {
    Landmarks: [
      [23, "Historic Quad", 72, -253, 102, -297.5],
      [58, "Cruz Plaza", -68.62, -112.95, -20, -141],
      [null, "Greek Village", -220, -198, -193, -181],
      [null, "Mercer Village", -168, -403, -158, -416],
      [null, "Mercer Landing", -470, 455, -440, 456],
      [null, "Tattnall Square Park", 201, -462, 204, -545],
      [18, "Newton Plaza", 16, -317, 17, -347],
      [20, "Phi Beta Kappa Plaza", 52, -296, 55, -316],
      [27, "Jesse Mercer Plaza", 39, -221, 48, -236],
      [30, "North Campus Promenade", 156, -203, 182, -246],
      [60, "College Street Plaza", 119, -127, 147, -142],
      [67, "Freedom Plaza", 59, -48, 45, -62],
      [78, "A.V. Elliott Science and Innovation Quadrangle", 79, 103, 24, 74],
      [104, "Owens Garden", -475, 76, -480, 91],
      [111, "Mercer Pedestrian Bridge", -355, 351, -355, 393],
      [null, "Jesse Mercer Statue", 45, -230, 49, -236],
      [null, "Bronze Bear Statue at Cruz Plaza", -75.2, -91.64, -82, -94],
      [null, "Porter Patch", -57, -73, -74, -48],
      [null, "W.G. Lee Park", -31, -130, -22, -116],
      [
        null,
        "Cruz Plaza fountains and brick pathways",
        -27.8,
        -170,
        -11.2,
        -173.9,
      ],
      [null, "LaTorre Family Plaza", -35, 135, -21, 163],
    ],
    Athletics: [
      ["108b", "Five Star Stadium", -268, 264, -268, 178],
      ["108", "Moye Complex", -321, 300, -300, 268],
      ["108c", "Anderson Field", -268, 231, -268, 175],
      ["108a", "Butler Family Plaza", -328, 292, -321, 300],
      ["108d", "Elliott Bell Tower", -218, 301, -213, 289],
      [105, "OrthoGeorgia Park", -398, 155, -387, 62],
      ["105a", "Claude Smith Field", -397, 117, -387, 70],
      [88, "Sikes Field", -192, 107, -176, 53],
      [null, "Softball Batting Cages", -209, 86, -210, 67],
      [80, "Betts Stadium", 229, 231, 258, 241],
      [null, "Hutchinson Field", 276, 242, 246, 228],
      [81, "Orange Field", 344, 300, 381, 314],
      [89, "Black Field", -197, 116, -187, 143],
      [93, "Copelan Tennis Complex", -146, 188, -125, 153],
      [64, "Plunkett Pool", 159, -57, 153, -52],
      [106, "Bear Beach", -430, 233, -443, 208],
      [61, "Recreational Beach Volleyball Court", 156, -114, 161, -106],
    ],
    "Campus life": [
      [110, "Campus Health Center", -285, 297, -284, 314],
      [113, "Human Resources", -368, 385, -368, 394.4],
      [114, "University Advancement", -406, 414.8, -399, 414.8],
      [115, "Alumni Engagement", -406, 432, -399, 432],
      [116, "Marketing Communications", -355.2, 428, -355.2, 440],
    ],
  };
  for (const [group, rows] of Object.entries(outdoors))
    for (const [number, name, x, z, tx, tz] of rows) {
      const approach = data.blocked(x, z)
        ? arrival(
            data,
            tx,
            tz,
            Math.hypot(x - tx, z - tz),
            Math.atan2(x - tx, z - tz),
          )
        : { x, z };
      stops.push({ number, name, group, ...approach, tx, tz });
    }
  for (const b of data.buildings) {
    if (!b.group) continue;
    const { name, number, group } = b;
    let tx = b.x,
      tz = b.z;
    let approach;
    if (b.key === 3) {
      const access = ucAccess();
      [tx, tz] = access.entrance;
      approach = { x: access.approach[0], z: access.approach[1] };
    } else if (b.key === 1336) {
      approach = { x: -392, z: 355 };
      tx = -355;
      tz = 393.4;
    } else if (b.key === 1332) {
      approach = { x: -252, z: 357 };
      tx = -257;
      tz = 397.45;
    } else if (b.letters) {
      const [x, z] = frame(b)(0, b.depth / 2 + 7.6);
      approach = data.blocked(x, z)
        ? arrival(data, tx, tz, b.depth / 2 + 6, b.angle, true)
        : { x, z };
    } else {
      const wall = entranceWall(b);
      tx = wall.x;
      tz = wall.z;
      const distance =
        b.key === 1 || b.key === 23
          ? 35
          : Math.min(28, Math.max(17, b.h * 1.32));
      approach = arrival(
        data,
        tx,
        tz,
        distance,
        Math.atan2(wall.nx, wall.nz),
        true,
      );
    }
    // The MEP courtyard is enclosed, so approach all three wings from the promenade.
    if (b.key === 26) {
      approach = { x: 196, z: -218 };
      tx = 223;
      tz = -200;
    }
    if (b.key === 28) {
      approach = { x: 169, z: -187 };
      tx = 194;
      tz = -172;
    }
    if (b.key === 29) {
      approach = { x: 153, z: -142 };
      tx = 184;
      tz = -127;
    }
    if (b.key === 1256) {
      approach = { x: 271, z: -329 };
      tx = 311;
      tz = -332;
    }
    if (b.key === 23) {
      approach = { x: 13, z: -298 };
      tx = 11;
      tz = -329;
    }
    if (b.key === 985) {
      approach = { x: -470, z: 3 };
      tx = -457;
      tz = -22;
    }
    if (b.key === 1) {
      approach = { x: -37, z: -58 };
      tx = -23.5;
      tz = -30;
    }
    if (b.key === 22) {
      approach = { x: 80, z: -264 };
      tx = 102;
      tz = -297.5;
    }
    if (b.key === 10) {
      approach = { x: 32, z: -128 };
      tx = 50;
      tz = -156;
    }
    stops.push({
      name,
      number,
      group,
      tx,
      tz,
      ...approach,
      b,
      keywords: b.letters || (number === 73 ? "UC · Front steps" : ""),
    });
    for (const venue of b.inside || []) {
      stops.push({
        name: venue,
        number,
        group,
        tx,
        tz,
        ...approach,
        host: b.name,
      });
    }
  }
  for (const [number, name, tx, tz, angle] of data.shops) {
    const approach = arrival(data, tx, tz, 10, angle, true);
    stops.push({
      number,
      name,
      tx,
      tz,
      group: number >= 119 ? "Mercer Landing" : "Mercer Village",
      ...approach,
    });
  }
  // Include offices and the crossing in area searches as well as their home categories.
  for (const stop of stops) {
    if (
      stop.name === "Mercer Landing" ||
      (stop.number >= 111 && stop.number <= 117)
    )
      stop.district = "Mercer Landing";
  }
  return stops;
}
