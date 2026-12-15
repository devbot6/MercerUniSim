import { parkHeight } from "./insets.js";
import { bridgeHeight, bridgeStep, levelControl } from "./crossing.js";
import { plazaHeight } from "./cruz.js";
import { ucHeight } from "./uc.js";
import * as T from "three";

// Pre: empty player group. Post: adds a bear in a varsity jersey and returns moving limbs.
function mascot(rig) {
  const brown = "#713d28",
    orange = "#ff6610",
    black = "#28242a",
    cream = "#fff0d5";
  // Pre: body-relative dimensions. Post: attaches a faceted part.
  function part(color, x, y, z, w, h, d, block = false) {
    const mesh = new T.Mesh(
      block ? new T.BoxGeometry() : new T.SphereGeometry(0.5, 14, 10),
      new T.MeshStandardMaterial({ color, flatShading: true }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = true;
    rig.add(mesh);
    return mesh;
  }
  const limbs = [];
  part(black, 0, 0.69, 0, 0.72, 0.52, 0.59);
  part(orange, 0, 1.07, 0, 0.86, 0.94, 0.68);
  part(brown, 0, 1.81, 0, 1.05, 0.95, 0.88);
  part("#dc995f", 0, 1.68, -0.38, 0.57, 0.42, 0.33);
  part(black, 0, 1.755, -0.55, 0.24, 0.15, 0.12);
  for (const side of [-1, 1]) {
    part(brown, side * 0.41, 2.13, 0, 0.38, 0.39, 0.23);
    part("#b8774c", side * 0.41, 2.13, -0.08, 0.23, 0.24, 0.14);
    part(black, side * 0.218, 1.875, -0.39, 0.106, 0.14, 0.08);
    part(cream, side * 0.218, 1.9, -0.43, 0.035, 0.04, 0.02);
    part(orange, side * 0.4, 1.25, 0, 0.32, 0.4, 0.41);
    const arm = part(brown, side * 0.46, 0.97, 0, 0.29, 0.54, 0.32);
    const leg = part(brown, side * 0.19, 0.37, 0, 0.32, 0.61, 0.36);
    const shoe = part(cream, side * 0.19, 0.15, -0.06, 0.365, 0.285, 0.53);
    part(cream, side * 0.155, 1.1, 0.318, 0.072, 0.36, 0.05, true);
    part(cream, side * 0.068, 1.15, 0.34, 0.071, 0.27, 0.04, true).rotation.z =
      side * -0.53;
    limbs.push({ arm, leg, shoe, side });
  }
  return limbs;
}

// Pre: focusable scene. Post: records keyboard, touch and drag input.
function controls(canvas, s) {
  const keys = new Set(),
    stick = document.querySelector("#stick");
  // Pre: grounded avatar. Post: starts a ballistic jump.
  function jump() {
    if (s.y === 0) s.velocity = 6.2;
  }
  // Pre: gameplay key. Post: tracks held keys outside dialogs.
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) jump();
    }
    keys.add(e.code);
  });
  // Pre: released key. Post: stops that action.
  addEventListener("keyup", (e) => keys.delete(e.code));
  // Pre: window loses focus. Post: clears held keys.
  addEventListener("blur", () => keys.clear());
  document.querySelector("#jump").onpointerdown = jump;
  let pointer;
  // Pre: pressed canvas. Post: captures camera drag.
  canvas.onpointerdown = (e) => {
    pointer = e;
    canvas.setPointerCapture(e.pointerId);
  };
  // Pre: active drag. Post: turns camera with bounded elevation.
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    s.yaw -= (e.clientX - pointer.clientX) * 0.005;
    if (!s.aerial)
      s.pitch = T.MathUtils.clamp(
        s.pitch - (e.clientY - pointer.clientY) * 0.004,
        -0.95,
        0.32,
      );
    pointer = e;
  };
  // Pre: scroll event. Post: adjusts follow distance.
  canvas.onwheel = (e) => {
    if (s.aerial) {
      s.altitude = T.MathUtils.clamp(s.altitude + e.deltaY * 0.09, 38, 175);
      return;
    }
    s.zoom = T.MathUtils.clamp(s.zoom + e.deltaY * 0.006, 4, 13);
  };
  // Pre: thumb press. Post: begins stick tracking.
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    move(e);
  };
  // Pre: captured pointer. Post: normalizes stick radius.
  function move(e) {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    const rect = stick.getBoundingClientRect(),
      x = e.clientX - rect.left - 53,
      z = e.clientY - rect.top - 53,
      m = Math.max(33, Math.hypot(x, z));
    s.right = x / m;
    s.forward = -z / m;
    stick.firstElementChild.style.transform =
      "translate(" + s.right * 33 + "px," + -s.forward * 33 + "px)";
  }
  stick.onpointermove = move;
  // Pre: released thumb. Post: recenters joystick.
  stick.onlostpointercapture = () => {
    s.right = s.forward = 0;
    stick.firstElementChild.style.transform = "";
  };
  return keys;
}

// Pre: prepared collisions and camera. Post: returns movement and travel operations.
export function player(scene, camera, canvas, data) {
  const rig = new T.Group(),
    limbs = mascot(rig);
  scene.add(rig);
  const s = {
    x: 0,
    z: 0,
    y: 0,
    yaw: 0,
    pitch: 0.09,
    zoom: 8,
    velocity: 0,
    forward: 0,
    right: 0,
  };
  const keys = controls(canvas, s),
    levels = levelControl(s, rig),
    aerial = document.querySelector("#aerial");
  s.aerial = false;
  s.altitude = 92;
  // Pre: active simulation. Post: toggles the over-campus camera.
  aerial.onclick = () => {
    s.aerial = !s.aerial;
    aerial.setAttribute("aria-pressed", String(s.aerial));
  };
  // Pre: unmodified shortcut outside dialogs. Post: switches view.
  addEventListener("keydown", (e) => {
    if (
      e.code === "KeyV" &&
      !e.repeat &&
      !document.querySelector("dialog[open]")
    )
      aerial.click();
  });
  let phase = 0;
  // Pre: clear arrival point. Post: faces its landmark.
  function go(name, x, z, tx, tz) {
    Object.assign(s, {
      x,
      z,
      y: 0,
      deck: name === "Mercer Pedestrian Bridge",
      // Keep the statue visible over the player's shoulder.
      yaw:
        Math.atan2(x - tx, z - tz) +
        (name.startsWith("Bronze Bear") ? -0.365 : 0),
      pitch:
        ucHeight(tx, tz) > 0
          ? 0.216
          : name === "Jack Tarver Library"
            ? 0.215
            : name.startsWith("Bronze Bear")
              ? -0.07
              : name === "Cruz Plaza"
                ? -0.074
                : name === "Mercer Pedestrian Bridge"
                  ? 0.095
                  : name === "Historic Quad"
                    ? 0.065
                    : name === "Coleman Hill Park"
                      ? 0.14
                      : name.includes("Godsey Administration") ||
                          name.includes("Newton")
                        ? 0.17
                        : 0.045,
      velocity: 0,
    });
    rig.rotation.y = s.yaw;
    keys.clear();
  }
  // Pre: bounded frame interval. Post: integrates motion and clips camera against walls.
  function step(dt) {
    if (document.querySelector("dialog[open]")) keys.clear();
    s.yaw += (Number(keys.has("KeyQ")) - Number(keys.has("KeyE"))) * dt * 2;
    const f =
      s.forward +
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown"));
    const r =
      s.right +
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const cos = Math.cos(s.yaw),
      sin = Math.sin(s.yaw),
      m = Math.hypot(r, f);
    if (m > 0.05) {
      document.querySelector("#tips").style.opacity = 0;
      const speed =
        keys.has("ShiftLeft") ||
        keys.has("ShiftRight") ||
        Math.hypot(s.right, s.forward) > 0.85
          ? 11
          : 4.7;
      const stride = (speed * dt) / Math.max(1, m),
        dx = (r * cos - f * sin) * stride,
        dz = (-r * sin - f * cos) * stride;
      if (
        dx &&
        !data.blocked(s.x + dx + Math.sign(dx) * 0.38, s.z) &&
        bridgeStep(s, s.x + dx, s.z)
      )
        s.x += dx;
      if (
        dz &&
        !data.blocked(s.x, s.z + dz + Math.sign(dz) * 0.38) &&
        bridgeStep(s, s.x, s.z + dz)
      )
        s.z += dz;
      rig.rotation.y = Math.atan2(-dx, -dz);
      phase += stride * 2.55;
    }
    s.velocity -= 16 * dt;
    s.y = Math.max(0, s.y + s.velocity * dt);
    if (!s.y) s.velocity = 0;
    const swing = m > 0.05 ? Math.sin(phase) : 0;
    levels();
    const elevation =
      (s.deck ? bridgeHeight(s.x, s.z) : 0) +
      parkHeight(s.x, s.z) +
      ucHeight(s.x, s.z) +
      plazaHeight(s.x, s.z);
    rig.position.set(s.x, elevation + s.y + 0.06 * Math.abs(swing), s.z);
    for (const { side, leg, arm, shoe } of limbs) {
      leg.rotation.x = side * swing * 0.68;
      arm.rotation.x = -leg.rotation.x;
      shoe.position.z = -0.06 - side * swing * 0.25;
      shoe.position.y = 0.15 + Math.max(0, side * swing * 0.15);
    }
    if (s.aerial) {
      const setback = s.altitude * 0.93;
      rig.visible = true;
      camera.position.set(s.x + sin * setback, s.altitude, s.z + cos * setback);
      camera.rotation.set(-Math.atan2(s.altitude, setback), s.yaw, 0, "YXZ");
      return;
    }
    let distance = s.zoom;
    for (let d = 0.45; d < distance; d += 0.28)
      if (
        data.blocked(s.x + sin * d, s.z + cos * d) ||
        data.blocked(s.x + sin * d + 0.64 * cos, s.z + cos * d - 0.64 * sin) ||
        data.blocked(s.x + sin * d - 0.64 * cos, s.z + cos * d + 0.64 * sin)
      ) {
        distance = d - 0.3;
        break;
      }
    rig.visible = distance > 3.7;
    camera.position.set(
      s.x + sin * distance,
      elevation +
        Math.max(
          1.4,
          s.y +
            Math.min(2.6, 1.22 + distance * 0.175) -
            (s.pitch - 0.065) * distance,
        ),
      s.z + cos * distance,
    );
    camera.rotation.set(s.pitch, s.yaw, 0, "YXZ");
  }
  return { state: s, go, step };
}
