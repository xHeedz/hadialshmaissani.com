// Live 3D scenes. Each [data-scene] holds a static render as fallback; when WebGL works the canvas fades in over it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stage } from './stage.js';
import * as B from './models.js';
import { printer } from './print.js';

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

  /* ------------------------------------------ the hero laptop turns once around while it opens with the scroll */
  laptop({ scene, camera }, mode, done) {
    const L = B.laptopPro();
    const scr = B.portfolioScreen();
    L.screen.map = scr.texture; L.screen.needsUpdate = true; L.group.traverse((m) => { if (m.material === L.screen) m.userData.raw = 1; else if (m.isMesh && m.material.isMeshStandardMaterial) { m.material.metalness = .1; m.material.roughness = .85; m.material.envMapIntensity = .5; } });
    scene.add(L.group);
    done();
    return (t, p) => {
      const far = camera.aspect < 1.15 ? clamp(1.15 / camera.aspect, 1, 2.2) : 1;
      const open = smooth(clamp(p / 0.55));
      const on = smooth(clamp((p - 0.18) / 0.32));
      const lift = smooth(clamp((p - 0.5) / 0.3));
      L.lid.rotation.x = lerp(Math.PI / 2, -0.3, open);
      L.screen.color.setScalar(on);
      L.group.rotation.y = lerp(-0.6 - Math.PI * 2, 0, open) + Math.sin(t * 0.4) * 0.07 * (1 - open) + pointer.x * 0.2;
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

};

// everything but the globe is drawn as print: ink lines, dots, one spot colour
const PRINT = {
  laptop: { ink: '#ffffff', invert: true, gain: .66, gamma: 1.5, cell: 5, line: 1.1 },
  chip: { ink: '#ffffff', invert: true, spot: '#5a9fff', gain: .8, gamma: 1.6, cell: 5, line: 1.1 },
  glasses: { ink: '#111113', gain: 2.6, gamma: .8, cell: 5, line: 1.2 },
};
const live = [];
function mount(el) {
  const kind = el.dataset.scene, mode = el.dataset.mode || 'view';
  const canvas = el.querySelector('canvas');
  if (!builders[kind] || !canvas) return;
  let st;
  try { st = stage(canvas, { shadow: kind !== 'globe', floor: kind === 'chip', dpr: 1.75, shadowSize: 1024, env: kind === 'chip' || kind === 'laptop' ? 0.7 : 0.55 }); }
  catch (e) { return; }
  const press = PRINT[kind] && printer(st.renderer, PRINT[kind]);
  const item = { el, mode, st, draw: press ? press.render : (a, b) => st.renderer.render(a, b), visible: false, ready: false, shown: false };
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
      it.draw(it.st.scene, it.st.camera);
      if (!it.shown) { it.shown = true; it.el.classList.add('live'); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
