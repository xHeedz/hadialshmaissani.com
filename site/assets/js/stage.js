// Shared studio setup: renderer, environment light and a soft shadow floor.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function stage(canvas, { room = true, shadow = true, floor = true, env = 0.55, exposure = 1.05, preserve = false, dpr = 2, pixels = Infinity, shadowSize = 2048 } = {}) {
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
  // a scene that brings its own light skips this one
  if (room) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = env;
    pmrem.dispose();
  }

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

// Product photo light for the 3ayn hardware: a wide soft light above, a tall one on each side, and a soft shadow on the ground.
export function product(st, { ground = true } = {}) {
  const { renderer, scene, key } = st, room = new THREE.Scene();
  const lamp = (w, h, v, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.background = new THREE.Color(0.34, 0.33, 0.33);
  lamp(16, 12, 5, 0, 10, 1); lamp(7, 12, 3.2, -11, 4, 5); lamp(7, 12, 2.6, 11, 4, 4); lamp(18, 5, 1.6, 0, 4, -12); lamp(16, 6, 0.9, 0, 1, 13);
  const gen = new THREE.PMREMGenerator(renderer); scene.environment = gen.fromScene(room, 0.06, 0.1, 60).texture; scene.environmentIntensity = 1; gen.dispose();
  scene.children.filter((o) => o.isDirectionalLight && o !== key).forEach((o) => scene.remove(o));
  key.intensity = 1.6; key.position.set(-2.5, 10, 3.5);
  if (ground) {
    renderer.shadowMap.type = THREE.VSMShadowMap; key.shadow.radius = 14; key.shadow.blurSamples = 20; key.shadow.mapSize.set(1024, 1024);
    const c = key.shadow.camera; c.left = c.bottom = -4; c.right = c.top = 4; c.updateProjectionMatrix();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  }
}
