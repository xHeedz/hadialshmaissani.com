// Shared studio setup: renderer, environment light and a soft shadow floor.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function stage(canvas, { shadow = true, floor = true, env = 0.55, exposure = 1.05, preserve = false, dpr = 2, pixels = Infinity, shadowSize = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: preserve, powerPreference: 'high-performance' });
  // the sharpness: the screen's own, up to `dpr`, and never more than `pixels` in total
  let share = 1;
  const ratio = (w, h) => Math.max(Math.min(1, window.devicePixelRatio || 1), Math.min(window.devicePixelRatio || 1, dpr, Math.sqrt(pixels / Math.max(1, w * h))) * share);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = shadow;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(4, 9, 6);
  key.castShadow = shadow;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  const rimL = new THREE.DirectionalLight(0x7fb2ff, 1.4); rimL.position.set(-8, 4, -6); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xffd2a6, 0.9); rimR.position.set(8, 3, -5); scene.add(rimR);

  if (shadow && floor) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.38 }));
    plane.rotation.x = -Math.PI / 2; plane.receiveShadow = true; scene.add(plane);
  }

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const size = () => {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    renderer.setPixelRatio(ratio(w, h)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  size();
  const coarser = (by) => { const was = renderer.getPixelRatio(); share *= by; size(); return renderer.getPixelRatio() < was; };
  return { THREE, renderer, scene, camera, key, size, coarser };
}
