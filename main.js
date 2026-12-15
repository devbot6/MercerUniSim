import { places } from "./directory.js";
import * as T from "three";
import "@fontsource-variable/outfit";
import "./style.css";
import { build, prepare } from "./world.js";
import { player } from "./player.js";
import { navigation } from "./map.js";

// Pre: scene and camera. Post: sets sky, time controls and following shadows.
function lighting(scene, camera) {
  const sun = new T.DirectionalLight(),
    ambient = new T.HemisphereLight(0xfff6ef, 0xfbd7bd);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -53,
    right: 53,
    top: 53,
    bottom: -53,
    near: 1,
    far: 250,
  });
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.00025;
  scene.add(sun, sun.target, ambient);
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d"),
    texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(
    new T.SphereGeometry(590, 48, 32),
    new T.MeshBasicMaterial({ map: texture, side: T.BackSide, fog: false }),
  );
  scene.add(sky);
  const button = document.querySelector("#time");
  let mode = 0;
  // Pre: mode index 0 through 2. Post: updates light, fog and procedural cloud backdrop.
  function change() {
    const [top, horizon, color, strength, fill] = [
      ["#419ce8", "#faefce", "#fff1d9", 2.12, 1.72],
      ["#9275ac", "#ffba79", "#ff9557", 2.4, 1.04],
      ["#0d143b", "#465387", "#aecaff", 0.56, 0.47],
    ][mode];
    const gradient = ctx.createLinearGradient(0, 128, 0, 275);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, horizon);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = mode === 2 ? "white" : "#fffef0c7";
    for (let i = 0; i < (mode === 2 ? 350 : 24); i++) {
      const x = (i * 397) % 1024,
        y = mode === 2 ? (i * 71) % 240 : 155 + ((i * 51) % 88);
      for (let j = -3; j <= 3; j++) {
        ctx.beginPath();
        ctx.ellipse(
          x + j * 8,
          y,
          mode === 2 ? 0.35 : 14,
          mode === 2 ? 0.35 : 12 - Math.abs(j) * 2.5,
          0,
          0,
          7,
        );
        ctx.fill();
        if (mode === 2) break;
      }
    }
    texture.needsUpdate = true;
    sun.color.set(color);
    sun.intensity = strength;
    ambient.intensity = fill;
    ambient.color.set(mode === 2 ? "#789bff" : "#fffaff");
    scene.fog = new T.FogExp2(horizon, 0.005);
    button.innerHTML =
      '<svg viewBox="0 0 24 24">' +
      [
        '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
        '<path d="M2 17h20M5 21h14M6 14a6 6 0 1 1 12 0M12 2v2M2 7l2 1m16 0 2-1"/>',
        '<path d="M21 14A10 10 0 0 1 10 3a10 10 0 1 0 11 11"/>',
      ][mode] +
      "</svg>";
  }
  // Pre: time button pressed. Post: advances one preset.
  button.onclick = () => {
    mode = (mode + 1) % 3;
    change();
  };
  change();
  // Pre: current player position. Post: keeps shadow resolution near player.
  return function follow({ x, z, aerial }) {
    scene.fog.density = aerial ? 0.00195 : 0.0042;
    sky.position.copy(camera.position);
    sun.target.position.set(x, 0, z);
    sun.position.set(x - 58, mode === 1 ? 27 : 86, z + 45);
  };
}

// Pre: WebGL2 and packaged data available. Post: starts a single simulation loop.
async function start() {
  const canvas = document.querySelector("#view"),
    renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(62, 1, 0.08, 640);
  scene.add(camera);
  // Pre: viewport available. Post: synchronizes canvas size and projection.
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 77 : 62;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
  }
  addEventListener("resize", resize);
  resize();
  const data = await (await fetch("./mercer.json")).json();
  prepare(data);
  data.stops = places(data);
  const animatePlaza = build(scene, data);
  const follow = lighting(scene, camera),
    actor = player(scene, camera, canvas, data),
    update = navigation(data, actor.state, actor.go, camera);
  let last = performance.now(),
    radar = -1000;
  // Pre: monotonically increasing frame time. Post: draws one bounded update.
  function frame(time) {
    actor.step(Math.min(0.06, Math.max(0, time - last) / 1000));
    last = time;
    animatePlaza(time / 1000);
    follow(actor.state);
    if (time - radar > 100) {
      update();
      radar = time;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame(performance.now());
  document.querySelector("#loading").remove();
}
// Pre: startup error. Post: shows a recovery hint.
start().catch((error) => {
  console.error(error);
  document.querySelector("#loading").textContent =
    "Unable to load campus. Check WebGL 2 and reload.";
});
