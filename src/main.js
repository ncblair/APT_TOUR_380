import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import "./styles.css";

const app = document.querySelector("#app");
app.innerHTML = `
  <div class="viewport"></div>
  <div class="toolbar">
    <button class="tool" id="orbit" title="Orbit camera" aria-pressed="true">◎</button>
    <button class="tool" id="walk" title="Walk camera" aria-pressed="false">⌖</button>
    <button class="tool" id="place" title="Place object" aria-pressed="false">＋</button>
    <button class="tool" id="clouds" title="COLMAP point clouds" aria-pressed="true">·</button>
    <button class="tool" id="reset" title="Reset view">↺</button>
    <div class="readout" id="readout">apartment layout</div>
  </div>
  <aside class="legend">
    <h1>Apartment Tour 3D</h1>
    <p>Modeled from apt-tour.MOV with embedded video keyframes and sparse COLMAP reconstruction segments.</p>
  </aside>
`;

const container = document.querySelector(".viewport");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f2ed);
scene.fog = new THREE.Fog(0xf4f2ed, 18, 42);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.05, 120);
camera.position.set(6.5, 6, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(0.4, 0.8, 1.3);
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.48;
orbit.minDistance = 2.5;
orbit.maxDistance = 26;

const root = new THREE.Group();
scene.add(root);

const pointCloudRoot = new THREE.Group();
scene.add(pointCloudRoot);

scene.add(new THREE.HemisphereLight(0xffffff, 0xd7c9b8, 2.8));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(5, 9, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = {
  wall: new THREE.MeshStandardMaterial({ color: 0xf8f7f1, roughness: 0.72 }),
  trim: new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.6 }),
  floor: new THREE.MeshStandardMaterial({ color: 0xd9b873, roughness: 0.48 }),
  tile: new THREE.MeshStandardMaterial({ color: 0xdfe5e2, roughness: 0.65 }),
  rug: new THREE.MeshStandardMaterial({ color: 0x8d9a91, roughness: 0.85 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x313234, roughness: 0.7 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x8f673f, roughness: 0.62 }),
  green: new THREE.MeshStandardMaterial({ color: 0x3d6f65, roughness: 0.7 }),
  bed: new THREE.MeshStandardMaterial({ color: 0xcbd7d9, roughness: 0.86 }),
  linen: new THREE.MeshStandardMaterial({ color: 0xf1df81, roughness: 0.78 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xb8bab7, metalness: 0.35, roughness: 0.36 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x89a7c0, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.45 }),
  placed: new THREE.MeshStandardMaterial({ color: 0xde5c3f, roughness: 0.55 })
};

function box(name, pos, scale, material, parent = root, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  mesh.name = name;
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function floor(name, x1, z1, x2, z2, material) {
  const mesh = box(name, [(x1 + x2) / 2, -0.03, (z1 + z2) / 2], [Math.abs(x2 - x1), 0.06, Math.abs(z2 - z1)], material, root, false);
  mesh.userData.floor = true;
  return mesh;
}

function wall(name, x1, z1, x2, z2, h = 2.75) {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const mesh = box(name, [(x1 + x2) / 2, h / 2, (z1 + z2) / 2], [length, h, 0.12], mat.wall);
  mesh.rotation.y = Math.atan2(z2 - z1, x2 - x1);
  return mesh;
}

function label(text, x, z) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(248,247,241,0.92)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1f2b2b";
  ctx.font = "600 42px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.position.set(x, 0.05, z);
  sprite.scale.set(1.75, 0.44, 1);
  sprite.rotation.x = -Math.PI / 2;
  root.add(sprite);
}

floor("entry floor", -2.0, -8.2, 0.8, -5.6, mat.floor);
floor("kitchen floor", -2.15, -5.6, 2.2, -1.1, mat.floor);
floor("hall floor", -1.25, -1.1, 1.35, 5.5, mat.floor);
floor("living floor", 1.35, 0.8, 5.3, 5.65, mat.floor);
floor("bath tile", -4.5, 0.7, -1.25, 4.2, mat.tile);
floor("bedroom a floor", -4.35, 5.5, 0.85, 10.5, mat.floor);
floor("bedroom b floor", 0.85, 5.7, 5.35, 11.25, mat.floor);

[
  [-2.0, -8.2, 0.8, -8.2], [-2.0, -8.2, -2.0, -1.1], [2.2, -5.6, 2.2, -1.1],
  [-2.15, -1.1, -0.8, -1.1], [0.8, -1.1, 2.2, -1.1],
  [-1.25, -1.1, -1.25, 0.6], [-1.25, 4.35, -1.25, 5.5], [1.35, -1.1, 1.35, 0.8],
  [5.3, 0.8, 5.3, 5.65], [1.35, 0.8, 5.3, 0.8], [1.35, 5.65, 5.3, 5.65],
  [-4.5, 0.7, -1.25, 0.7], [-4.5, 4.2, -1.25, 4.2], [-4.5, 0.7, -4.5, 4.2],
  [-4.35, 5.5, 0.85, 5.5], [-4.35, 10.5, 0.85, 10.5], [-4.35, 5.5, -4.35, 10.5],
  [0.85, 5.7, 5.35, 5.7], [0.85, 11.25, 5.35, 11.25], [5.35, 5.7, 5.35, 11.25],
  [0.85, 8.0, 0.85, 11.25], [0.85, 5.7, 0.85, 6.9]
].forEach((s, i) => wall(`wall ${i}`, ...s));

label("entry", -0.6, -6.9);
label("kitchen", 0.1, -3.35);
label("hall", 0.15, 2.3);
label("bath", -2.9, 2.35);
label("living", 3.4, 3.0);
label("bedroom", -1.75, 8.0);
label("bedroom", 3.1, 8.55);

box("fridge", [-1.55, 0.95, -5.0], [0.72, 1.9, 0.68], mat.metal);
box("kitchen counter left", [-1.66, 0.46, -3.25], [0.62, 0.92, 2.2], mat.trim);
box("kitchen counter right", [1.7, 0.46, -3.4], [0.62, 0.92, 2.5], mat.trim);
box("stove", [-1.65, 0.95, -2.55], [0.66, 0.1, 0.54], mat.dark);
box("sink", [1.7, 0.98, -3.9], [0.44, 0.08, 0.42], mat.metal);
box("kitchen shelf", [1.98, 1.8, -4.45], [0.18, 1.6, 0.95], mat.wood);

box("living rug", [3.2, 0.02, 3.2], [2.65, 0.05, 2.35], mat.rug, root, false);
box("sofa", [4.6, 0.45, 3.0], [0.72, 0.9, 2.25], mat.green);
box("sofa back", [4.9, 0.95, 3.0], [0.24, 1.0, 2.35], mat.green);
box("coffee table", [3.1, 0.36, 3.15], [1.3, 0.18, 0.72], mat.wood);
box("book shelf", [4.95, 1.1, 1.4], [0.35, 2.2, 0.9], mat.wood);

box("bath tub", [-3.85, 0.42, 1.7], [0.95, 0.84, 1.85], mat.trim);
box("toilet", [-2.25, 0.35, 3.55], [0.52, 0.7, 0.66], mat.wall);
box("bath sink", [-1.68, 0.55, 1.35], [0.72, 0.48, 0.48], mat.wall);
box("bath glass", [-4.05, 1.45, 2.65], [0.06, 1.6, 1.0], mat.glass);

box("bed a", [-2.7, 0.42, 8.25], [1.8, 0.46, 2.55], mat.bed);
box("bed a blanket", [-2.7, 0.7, 8.25], [1.75, 0.12, 2.15], mat.linen);
box("dresser a", [-0.1, 0.52, 9.65], [1.15, 1.04, 0.45], mat.wood);
box("bed b", [2.6, 0.42, 8.9], [1.85, 0.46, 2.65], mat.bed);
box("bed b blanket", [2.6, 0.7, 8.9], [1.8, 0.12, 2.15], mat.dark);
box("desk b", [4.55, 0.52, 7.1], [0.95, 0.22, 0.62], mat.wood);

[
  [-0.55, 1.35, -8.18], [0.2, 1.35, -8.18],
  [4.55, 1.45, 5.62], [3.75, 1.45, 5.62],
  [-2.75, 1.55, 10.48], [-1.8, 1.55, 10.48],
  [2.65, 1.55, 11.22], [3.55, 1.55, 11.22]
].forEach((p, i) => box(`window ${i}`, p, [0.6, 0.9, 0.05], mat.glass, root, false));

const loader = new THREE.TextureLoader();
const panels = [
  ["entry", "/assets/keyframes/entry.jpg", -1.95, 1.45, -6.7, Math.PI / 2],
  ["kitchen", "/assets/keyframes/kitchen.jpg", 2.16, 1.45, -3.45, -Math.PI / 2],
  ["hall", "/assets/keyframes/hall.jpg", 0.0, 1.45, -1.08, 0],
  ["bath", "/assets/keyframes/bath.jpg", -4.45, 1.45, 2.6, Math.PI / 2],
  ["living", "/assets/keyframes/living.jpg", 5.25, 1.45, 3.3, -Math.PI / 2],
  ["bedroom", "/assets/keyframes/bedroom_a.jpg", -4.32, 1.45, 8.1, Math.PI / 2],
  ["bedroom", "/assets/keyframes/bedroom_b.jpg", 5.32, 1.45, 8.65, -Math.PI / 2],
  ["window", "/assets/keyframes/window.jpg", 3.1, 1.45, 11.2, Math.PI]
];

for (const [, url, x, y, z, rot] of panels) {
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.68),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rot;
  root.add(mesh);
}

const cloudTransforms = {
  "0": { pos: [2.3, 0.7, 7.2], scale: 0.18 },
  "1": { pos: [-2.9, 0.7, 2.6], scale: 0.16 },
  "2": { pos: [2.4, 0.7, 8.6], scale: 0.16 },
  "3": { pos: [0.0, 0.7, 1.8], scale: 0.15 }
};

function addPointCloud(segment) {
  if (!segment.points.length) return;
  const t = cloudTransforms[segment.id] || { pos: [0, 0.7, 0], scale: 0.15 };
  const cx = segment.points.reduce((s, p) => s + p.p[0], 0) / segment.points.length;
  const cy = segment.points.reduce((s, p) => s + p.p[1], 0) / segment.points.length;
  const cz = segment.points.reduce((s, p) => s + p.p[2], 0) / segment.points.length;
  const positions = new Float32Array(segment.points.length * 3);
  const colors = new Float32Array(segment.points.length * 3);
  segment.points.forEach((p, i) => {
    positions[i * 3] = (p.p[0] - cx) * t.scale + t.pos[0];
    positions[i * 3 + 1] = (p.p[1] - cy) * t.scale + t.pos[1];
    positions[i * 3 + 2] = -(p.p[2] - cz) * t.scale + t.pos[2];
    colors[i * 3] = p.c[0] / 255;
    colors[i * 3 + 1] = p.c[1] / 255;
    colors[i * 3 + 2] = p.c[2] / 255;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const cloud = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.035, vertexColors: true }));
  pointCloudRoot.add(cloud);
}

fetch("/data/colmap_segments.json")
  .then((r) => r.json())
  .then((data) => data.segments.forEach(addPointCloud))
  .catch(() => {});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const placedObjects = new THREE.Group();
scene.add(placedObjects);

let placeMode = false;
let walkMode = false;
const keys = new Set();
const clock = new THREE.Clock();
const floorMeshes = root.children.filter((m) => m.userData?.floor);

function setMode(mode) {
  walkMode = mode === "walk";
  placeMode = mode === "place";
  orbit.enabled = !walkMode;
  document.querySelector("#orbit").setAttribute("aria-pressed", String(mode === "orbit"));
  document.querySelector("#walk").setAttribute("aria-pressed", String(walkMode));
  document.querySelector("#place").setAttribute("aria-pressed", String(placeMode));
  document.querySelector("#readout").textContent = mode === "walk" ? "walk mode" : mode === "place" ? "object placement" : "apartment layout";
}

document.querySelector("#orbit").addEventListener("click", () => setMode("orbit"));
document.querySelector("#walk").addEventListener("click", () => setMode("walk"));
document.querySelector("#place").addEventListener("click", () => setMode("place"));
document.querySelector("#clouds").addEventListener("click", (event) => {
  pointCloudRoot.visible = !pointCloudRoot.visible;
  event.currentTarget.setAttribute("aria-pressed", String(pointCloudRoot.visible));
});
document.querySelector("#reset").addEventListener("click", () => {
  camera.position.set(6.5, 6, 11);
  orbit.target.set(0.4, 0.8, 1.3);
  setMode("orbit");
});

window.addEventListener("keydown", (event) => keys.add(event.key.toLowerCase()));
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));

renderer.domElement.addEventListener("click", (event) => {
  if (!placeMode) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(floorMeshes, false)[0];
  if (!hit) return;
  const cube = box("placed object", [hit.point.x, 0.35, hit.point.z], [0.45, 0.7, 0.45], mat.placed, placedObjects);
  cube.rotation.y = Math.random() * Math.PI;
});

function updateWalk(dt) {
  if (!walkMode) return;
  const speed = keys.has("shift") ? 4.5 : 2.2;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const delta = new THREE.Vector3();
  if (keys.has("w") || keys.has("arrowup")) delta.add(forward);
  if (keys.has("s") || keys.has("arrowdown")) delta.sub(forward);
  if (keys.has("a") || keys.has("arrowleft")) delta.sub(right);
  if (keys.has("d") || keys.has("arrowright")) delta.add(right);
  if (delta.lengthSq() > 0) {
    delta.normalize().multiplyScalar(speed * dt);
    camera.position.add(delta);
    camera.position.y = 1.55;
  }
}

function animate() {
  const dt = clock.getDelta();
  updateWalk(dt);
  orbit.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
