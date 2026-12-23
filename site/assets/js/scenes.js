// Live 3D scenes. Each [data-scene] holds a static render as fallback; when WebGL works the canvas fades in over it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stage } from './stage.js';
import * as B from './models.js';

const motion = document.documentElement.classList.contains('motion');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

// how far an element has travelled through the viewport (0 entering, 1 leaving), or through its pinned hero
function progress(el, mode) {
  const vh = innerHeight;
  if (mode === 'hero') { const r = el.closest('[data-hero]').getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh)); }
  const r = el.getBoundingClientRect();
  return clamp((vh - r.top) / (vh + r.height));
}

const builders = {
  /* ------------------------------------------ contact: Beirut now, Barcelona next */
  globe({ scene, camera }, mode, done, el) {
    const holder = new THREE.Group(); scene.add(holder);
    let G = null, t0 = null;
    fetch(el.dataset.dots || 'assets/data/land-dots.json').then((r) => r.json()).then((d) => { G = B.globe(d); holder.add(G); done(); }).catch(() => done(false));
    return (t) => {
      if (!G) return;
      if (t0 === null) t0 = t;
      const far = camera.aspect < 1 ? clamp(1 / camera.aspect, 1, 1.9) : 1;
      camera.position.set(0, 0, 10.5 * far); camera.lookAt(0, 0, 0);
      holder.rotation.y = Math.sin(t * 0.22) * 0.2 + pointer.x * 0.35;
      holder.rotation.x = pointer.y * 0.18;
      const u = G.userData, idx = u.tube.geometry.index.count;
      const draw = smooth(clamp((t - t0 - 0.4) / 1.8));
      u.tube.geometry.setDrawRange(0, Math.floor((idx * draw) / 6) * 6);
      u.comet.visible = draw >= 1;
      if (u.comet.visible) u.comet.position.copy(u.curve.getPointAt(((t - t0) * 0.3) % 1));
      u.pins.forEach((pp, i) => { const k = (t * 0.7 + i * 0.5) % 1; pp.ring.scale.setScalar(1 + k * 1.8); pp.ring.material.opacity = 0.85 * (1 - k); });
    };
  },

  /* ------------------------------------------ the hero laptop opens as the page scrolls */
  laptop({ scene, camera }, mode, done) {
    const L = B.laptopPro();
    const scr = B.portfolioScreen();
    L.screen.map = scr.texture; L.screen.needsUpdate = true;
    scene.add(L.group);
    done();
    return (t, p) => {
      const far = camera.aspect < 1.15 ? clamp(1.15 / camera.aspect, 1, 2.2) : 1;
      const open = smooth(clamp(p / 0.55));
      const on = smooth(clamp((p - 0.18) / 0.32));
      const lift = smooth(clamp((p - 0.5) / 0.3));
      L.lid.rotation.x = lerp(Math.PI / 2, -0.3, open);
      L.screen.color.setScalar(on);
      L.group.rotation.y = lerp(-0.6, 0, open) + Math.sin(t * 0.4) * 0.07 * (1 - open) + pointer.x * 0.2;
      L.group.rotation.x = pointer.y * 0.06;
      camera.position.set(0, (lerp(10.2, 4.0, open) + lift * 0.3) * far, (lerp(12.8, 13.4, open) + lift * 2.8) * far);
      camera.lookAt(0, lerp(1.9, 1.95, open) - lift * 1.3, 0);
    };
  },

  /* ------------------------------------------ the chip: HAS, a dual-issue RISC-V core */
  chip({ scene, camera }, mode, done) {
    const g = new THREE.Group();
    g.add(B.chip());
    scene.add(g);
    done();
    const hero = mode === 'hero';
    return (t, p) => {
      const wide = camera.aspect;
      const far = wide < 1.15 ? clamp(1.15 / wide, 1, 2.1) : 1;
      if (hero) {
        const e = smooth(clamp(p / 0.6));
        const lift = smooth(clamp((p - 0.6) / 0.4));
        g.rotation.y = lerp(-0.75, 0, e) + Math.sin(t * 0.45) * 0.1 * (1 - e) + pointer.x * 0.25;
        g.rotation.x = pointer.y * 0.12 * (1 - e * 0.5);
        g.position.z = lerp(0, -1.75, lift);
        g.scale.setScalar(lerp(0.9, 1.08, e) - lift * 0.44);
        camera.position.set(lerp(0, 0, e), lerp(6.6, 15.5, e) * far, lerp(12.5, 0.9, e) * far);
        camera.lookAt(0, lerp(1.7, 0, e), lerp(0, 0, e));
      } else {
        g.rotation.y = lerp(-0.9, 0.5, p) + Math.sin(t * 0.4) * 0.06 + pointer.x * 0.2;
        camera.position.set(0, 7.6 * far, 10.5 * far);
        camera.lookAt(0, -0.2, 0);
      }
    };
  },

  /* ------------------------------------------ 3ayn glasses, the real model from the repository */
  glasses({ scene, camera }, mode, done) {
    const g = new THREE.Group();
    scene.add(g);
    new GLTFLoader().load(document.querySelector('[data-glb]')?.dataset.glb || 'assets/models/3ayn-glasses.glb', (gl) => {
      const o = gl.scene; B.shadowShadow(o);
      const bb = new THREE.Box3().setFromObject(o);
      o.scale.setScalar(4.4 / Math.max(...bb.getSize(new THREE.Vector3()).toArray()));
      const b2 = new THREE.Box3().setFromObject(o);
      o.position.set(-(b2.min.x + b2.max.x) / 2, -b2.min.y, -(b2.min.z + b2.max.z) / 2);
      g.add(o); done();
    }, undefined, () => done(false));
    return (t, p) => {
      const far = camera.aspect < 1.2 ? clamp(1.2 / camera.aspect, 1, 2) : 1;
      g.rotation.y = lerp(-1.2, 0.15, p) + Math.sin(t * 0.5) * 0.05 + pointer.x * 0.25;
      camera.position.set(3.7 * far, 3.0 * far, 8.5 * far);
      camera.lookAt(0, 0.85, 0);
    };
  },

  /* ------------------------------------------ traffic, scored live with the index thresholds (35 and 70) */
  road({ scene, camera }, mode, done, el) {
    const L = 160;
    scene.fog = new THREE.Fog(0x000000, 20, 52);
    const asphalt = new THREE.Mesh(new THREE.BoxGeometry(10, 0.04, L), new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.9 }));
    asphalt.position.y = -0.02; asphalt.receiveShadow = true; scene.add(asphalt);
    const lm = new THREE.MeshBasicMaterial({ color: 0x5a5c62 });
    [-4.5, 4.5].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, L), lm); m.position.set(x, 0.01, 0); scene.add(m); });
    const dashes = new THREE.Group(); scene.add(dashes);
    for (let z = -L / 2; z < L / 2; z += 3) [-1.5, 1.5].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 1.4), lm); m.position.set(x, 0.012, z); dashes.add(m); });

    const GREEN = new THREE.Color(0x30d158), AMBER = new THREE.Color(0xffd60a), RED = new THREE.Color(0xff453a);
    const colorFor = (ai) => (ai < 35 ? GREEN : ai < 70 ? AMBER : RED);
    const mk = (color, x, z, rx = 1.3, rz = 2.2) => {
      const car = B.car(color), ring = B.ring(0x30d158, rx, rz);
      scene.add(car, ring);
      return { car, ring, x, z, ai: 20, col: GREEN.clone(), mats: ring.children.map((m) => m.material) };
    };
    const cars = [mk(0xf5f5f7, 0, -1, 1.7, 2.8), mk(0x8e8e93, -3, -7.5), mk(0x636366, 3, 4), mk(0xd1d1d6, 3, -10), mk(0x48484a, -3, 7)];
    const hud = document.createElement('p'); hud.className = 'scene-hud'; el.appendChild(hud);
    let lastHud = '';
    done();

    return (t, p) => {
      const far = camera.aspect < 1.2 ? clamp(1.2 / camera.aspect, 1, 2.2) : 1;
      camera.position.set(8.5 * far, lerp(10, 8, p) * far, lerp(15, 11.5, p) * far);
      camera.lookAt(0, 0, -1.5);
      dashes.position.z = (t * 9) % 3;
      // the white car weaves between lanes and closes in on the car ahead
      const phase = (t * 0.32) % 3, k = Math.floor(phase), f = smooth(clamp((phase - k) * 2.2));
      const lanes = [0, 3, -3, 0];
      const a = cars[0];
      const prevX = a.x;
      a.x = lerp(lanes[k], lanes[k + 1], f);
      a.z = -2.2 + Math.sin(t * 0.9) * 2.6;
      const vx = Math.abs(a.x - prevX) * 60;
      cars.forEach((c, i) => { if (i) c.z += Math.sin(t * 0.6 + i * 1.7) * 0.004; });
      cars.forEach((c, i) => {
        const same = cars.filter((o) => o !== c && Math.abs(o.x - c.x) < 1.4 && o.z < c.z);
        const gap = same.length ? Math.min(...same.map((o) => c.z - o.z)) : 99;
        const prox = clamp(1 - (gap - 2.5) / 6);
        const speed = i === 0 ? 0.82 : 0.45 + 0.08 * Math.sin(t * 0.3 + i);
        const drift = i === 0 ? clamp(vx / 4) : 0.05;
        const ai = clamp(100 * (0.5 * speed * speed + 0.2 * (i === 0 ? 0.6 : 0.15) + 0.8 * prox * prox + 0.4 * drift), 0, 100);
        c.ai = lerp(c.ai, ai, 0.08);
        c.col.lerp(colorFor(c.ai), 0.1);
        c.mats.forEach((m) => m.color.copy(c.col));
        c.car.position.set(c.x, 0, c.z);
        c.car.rotation.y = i === 0 ? clamp((prevX - a.x) * 4, -0.25, 0.25) : 0;
        c.ring.position.set(c.x, 0.02, c.z - 0.1);
      });
      const v = Math.round(a.ai), word = v < 35 ? 'calm' : v < 70 ? 'assertive' : 'aggressive';
      const s = `White car: index ${v}, ${word}`;
      if (s !== lastHud) { hud.textContent = s; lastHud = s; }
    };
  },
};

const live = [];
function mount(el) {
  const kind = el.dataset.scene, mode = el.dataset.mode || 'view';
  const canvas = el.querySelector('canvas');
  if (!builders[kind] || !canvas) return;
  let st;
  try { st = stage(canvas, { shadow: kind !== 'globe', floor: kind !== 'road' && kind !== 'laptop', dpr: 1.75, shadowSize: 1024, env: kind === 'chip' || kind === 'laptop' ? 0.7 : 0.55 }); }
  catch (e) { return; }
  const item = { el, mode, st, visible: false, ready: false, shown: false };
  const done = (ok = true) => { item.ready = ok !== false; };
  item.tick = builders[kind](st, mode, done, el);
  
  new ResizeObserver(() => st.size()).observe(canvas);
  new IntersectionObserver((en) => { item.visible = en[0].isIntersecting; }, { rootMargin: '120px' }).observe(el);
  live.push(item);
}

if (motion) {
  document.querySelectorAll('[data-scene]').forEach(mount);
  const t0 = performance.now();
  const frame = (now) => {
    const t = (now - t0) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
    for (const it of live) {
      if (!it.visible || !it.ready) continue;
      it.tick(t, progress(it.el, it.mode));
      it.st.renderer.render(it.st.scene, it.st.camera);
      if (!it.shown) { it.shown = true; it.el.classList.add('live'); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
