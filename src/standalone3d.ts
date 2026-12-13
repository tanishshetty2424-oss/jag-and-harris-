import * as THREE from 'three';
import { PERFUMES } from './data/perfumes';
import { createLuxuryStudioEnvironment } from './three/createStudioEnvironment';
import { createBottleAssembly } from './three/createBottleAssembly';

const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const studioEnv = createLuxuryStudioEnvironment(renderer);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4efe6);
scene.environment = studioEnv.envTexture;

let cameraDist = 23.8;
let targetCameraDist = 23.8;
const camera = new THREE.PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 5.15, cameraDist);
camera.lookAt(0, 5.05, 0);

const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.2);
keyLight.position.set(-5.5, 11.0, 9.5);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xf2f6ff, 1.25);
fillLight.position.set(7.5, 6.5, 8.0);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffdfaa, 1.9);
rimLight.position.set(0.0, 5.5, -10.0);
scene.add(rimLight);

const loader = new THREE.TextureLoader();
const knurlNormal = loader.load('./textures/swiss_knurl_normal.png');
knurlNormal.wrapS = THREE.RepeatWrapping;
knurlNormal.wrapT = THREE.ClampToEdgeWrapping;
knurlNormal.repeat.set(2.0, 1.0);

const knurlRoughness = loader.load('./textures/swiss_knurl_roughness.png');
knurlRoughness.wrapS = THREE.RepeatWrapping;
knurlRoughness.wrapT = THREE.ClampToEdgeWrapping;
knurlRoughness.repeat.set(2.0, 1.0);

const frostNormal = loader.load('./textures/satin_frost_normal.png');
frostNormal.wrapS = THREE.RepeatWrapping;
frostNormal.wrapT = THREE.RepeatWrapping;
frostNormal.repeat.set(8.0, 8.0);

const frostRoughness = loader.load('./textures/satin_frost_roughness.png');
frostRoughness.wrapS = THREE.RepeatWrapping;
frostRoughness.wrapT = THREE.RepeatWrapping;
frostRoughness.repeat.set(8.0, 8.0);

const initialLabel = loader.load('./textures/euphoria_foil_v40.png');
initialLabel.wrapS = THREE.ClampToEdgeWrapping;
initialLabel.wrapT = THREE.ClampToEdgeWrapping;
initialLabel.colorSpace = THREE.SRGBColorSpace;
initialLabel.anisotropy = 8;

const assembly = createBottleAssembly(
  PERFUMES[0],
  { knurlNormal, knurlRoughness, frostNormal, frostRoughness, initialLabel },
  camera.position
);
scene.add(assembly.stageGroup);

let isDragging = false;
let prevX = 0;
let prevY = 0;
let targetRotY = 0;
let targetRotX = 0.02;
let sloshX = 0;
let sloshZ = 0;
let sloshVelX = 0;
let sloshVelZ = 0;

window.addEventListener('pointerdown', (e) => {
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  prevX = e.clientX;
  prevY = e.clientY;
  targetRotY += dx * 0.0085;
  targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.006));
  sloshVelX += dx * 0.0022;
  sloshVelZ += dy * 0.0018;
});
window.addEventListener('pointerup', () => {
  isDragging = false;
});
window.addEventListener(
  'wheel',
  (e) => {
    targetCameraDist = Math.max(15, Math.min(34, targetCameraDist + e.deltaY * 0.015));
  },
  { passive: true }
);
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  assembly.bottleGroup.rotation.y += (targetRotY - assembly.bottleGroup.rotation.y) * 0.09;
  assembly.bottleGroup.rotation.x += (targetRotX - assembly.bottleGroup.rotation.x) * 0.09;

  cameraDist += (targetCameraDist - cameraDist) * 0.1;
  camera.position.set(0, 5.15, cameraDist);
  camera.lookAt(0, 5.05, 0);
  assembly.opticalUniforms.uCameraPos.value.copy(camera.position);
  assembly.outerRimUniforms.uCameraPos.value.copy(camera.position);
  assembly.plinthUniforms.uCameraPos.value.copy(camera.position);

  sloshVelX += (-26 * sloshX - 3.8 * sloshVelX) * dt;
  sloshVelZ += (-26 * sloshZ - 3.8 * sloshVelZ) * dt;
  sloshX += sloshVelX * dt;
  sloshZ += sloshVelZ * dt;
  assembly.opticalUniforms.uSloshX.value = sloshX;
  assembly.opticalUniforms.uSloshZ.value = sloshZ;

  renderer.render(scene, camera);
}
animate();
