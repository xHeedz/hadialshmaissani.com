// Live 3D scenes. Each [data-scene] holds a static render as fallback; when WebGL works the canvas fades in over it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stage, product } from './stage.js';
import * as B from './models.js';
import { macbook, studio, shade } from './macbook.js';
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
  /* ------------------------------------------ contact: the top of the globe is the horizon of the page. Beirut now, Barcelona next */
  globe(st, mode, done, el) {
    const cam = st.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40), holder = new THREE.Group(), p = new THREE.Vector3(); st.scene.add(holder);
    const tags = [...el.querySelectorAll('[data-pin]')];
    let G = null, t0 = null;
    const small = innerWidth < 760, load = new THREE.ImageBitmapLoader().setPath('assets/img/earth/').setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const picture = async (name) => { const x = new THREE.Texture(await load.loadAsync(name)); x.flipY = false; x.anisotropy = 4; x.needsUpdate = true; return x; };
    Promise.all([`day${small ? '-s' : ''}.webp`, `night${small ? '-s' : ''}.webp`, 'clouds.webp'].map(picture)).then(([day, night, clouds]) => { G = B.earth({ day, night, clouds }); holder.add(G); st.scene.add(G.userData.air); done(); }).catch(() => done(false));
    return (t) => {
      if (!G) return;
      if (t0 === null) t0 = t;
      const w = el.clientWidth, h = el.clientHeight, R = Math.max(w * 0.5, Math.min(620, w * 1.15)), air = Math.min(64, h * 0.15);
      // one unit is the radius; the canvas shows only the cap of the ball
      cam.left = -w / 2 / R; cam.right = w / 2 / R; cam.top = 1 + air / R; cam.bottom = cam.top - h / R; cam.position.set(0, 0, 10); cam.updateProjectionMatrix();
      holder.rotation.y = (motion ? Math.sin(t * 0.22) * (w < 760 ? 0.03 : 0.09) + pointer.x * 0.16 : 0); holder.updateMatrixWorld(true);
      const u = G.userData; u.light(t); const idx = u.tube.geometry.index.count, draw = motion ? smooth(clamp((t - t0 - 0.4) / 1.8)) : 1;
      u.tube.geometry.setDrawRange(0, Math.floor((idx * draw) / 6) * 6);
      u.comet.visible = motion && draw >= 1;
      if (u.comet.visible) u.comet.position.copy(u.curve.getPointAt(((t - t0) * 0.3) % 1));
      tags.forEach((g, k) => { u.pins[k].dot.getWorldPosition(p).project(cam); g.style.transform = `translate(${((p.x + 1) / 2) * w}px, ${((1 - p.y) / 2) * h}px)`; });
    };
  },

  /* ------------------------------------------ the hero laptop turns once around while it opens with the scroll */
  laptop({ scene, camera, renderer }, mode, done, el) {
    const L = macbook(), scr = B.portfolioScreen(), under = shade();
    studio(renderer, scene);
    L.screen.map = scr.texture; L.screen.needsUpdate = true;
    L.group.add(under); scene.add(L.group);
    done();
    const role = el.parentElement.querySelector('.hero-role'), copy = role && role.parentElement;
    const after = el.parentElement.querySelector('[data-hero-after]');
    const START = -0.6, box = (ys, zs) => [-3.15, 3.15].flatMap((x) => ys.flatMap((y) => zs.map((z) => new THREE.Vector3(x, y, z))));
    const CLOSED = box([-0.03, 0.3], [-2.24, 2.24]), OPEN = CLOSED.concat(box([4.48], [-3.52]));
    const pose = (open, lift, far) => {
      camera.position.set(0, (lerp(10.2, 4.0, open) + lift * 0.3) * far, (lerp(12.8, 13.4, open) + lift * 2.8) * far);
      camera.lookAt(0, lerp(1.9, 1.95, open) - lift * 1.3, 0);
    };
    // the size and place that keep the laptop between two heights on the page, so it never touches the words there, whatever the window size
    const q = new THREE.Vector3();
    const between = (top, bottom, corners, turn, w, h) => {
      camera.zoom = 1; camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      let x = 0, lo = 9, hi = -9;
      for (const a of turn) corners.forEach((c) => { q.copy(c).applyAxisAngle(camera.up, a).project(camera); x = Math.max(x, Math.abs(q.x)); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); });
      const zoom = Math.min(1.1, (bottom - top) / (((hi - lo) * h) / 2), 0.94 / x);
      return { zoom, down: (top + bottom) / 2 - (h / 2 - (zoom * (lo + hi) * h) / 4) };
    };
    let fitKey = '', first = null, last = null, sp = null, was = 0, drawn = '';
    return (t, p) => {
      // the scroll is followed with a short glide, so an uneven scroll does not show as a jerk
      const dt = Math.min(0.1, t - was); was = t; sp = sp === null ? p : sp + (p - sp) * (1 - Math.exp(-dt * 14)); if (Math.abs(p - sp) < 0.0004) sp = p;
      const w = el.clientWidth, h = el.clientHeight, dark = document.documentElement.classList.contains('theme-dark');
      const far = camera.aspect < 1.15 ? clamp(1.15 / camera.aspect, 1, 2.2) : 1;
      const key = `${w} ${h} ${role ? role.offsetTop + role.offsetHeight : 0} ${after ? after.offsetTop : 0}`; if (key !== fitKey) {
        fitKey = key;
        pose(0, 0, far); first = between((role ? copy.offsetTop + role.offsetTop + role.offsetHeight : h * 0.4) + Math.max(22, h * 0.035), h - Math.max(24, h * 0.045), CLOSED, [-0.18, -0.09, 0, 0.09, 0.18].map((a) => START + a), w, h);
        pose(1, 1, far); last = between(Math.max(20, h * 0.035), (after ? after.offsetTop : h * 0.7) - Math.max(16, h * 0.025), OPEN, [-0.1, 0, 0.1], w, h);
        if (last.zoom >= 1) last.zoom = 1;
      }
      const open = smooth(clamp(sp / 0.55)), rest = 1 - smooth(clamp((sp - 0.04) / 0.36));
      const on = smooth(clamp((sp - 0.18) / 0.32));
      const lift = smooth(clamp((sp - 0.5) / 0.3));
      const yaw = lerp(START - Math.PI * 2, 0, open) + Math.sin(t * 0.4) * 0.07 * (1 - open) + pointer.x * 0.2;
      // nothing moved since the last picture: keep it
      const now = [yaw.toFixed(4), pointer.y.toFixed(3), sp.toFixed(4), key, dark, scr.texture.version].join(); if (now === drawn) return false; drawn = now;
      L.lid.rotation.x = lerp(Math.PI / 2, -0.3, open);
      L.screen.color.setScalar(on);
      L.group.rotation.y = yaw; L.group.rotation.x = pointer.y * 0.06;
      under.material.opacity = dark ? 0 : 0.34;
      pose(open, lift, far);
      camera.zoom = 1 + (first.zoom - 1) * rest + (last.zoom - 1) * lift; camera.setViewOffset(w, h, 0, -first.down * rest - last.down * lift, w, h);
      return true;
    };
  },

  /* ------------------------------------------ the chip, a dual issue RISC-V core with the logo on its lid */
  chip({ scene, camera }, mode, done, el) {
    if (el.closest('.tile-card')) { camera.zoom = 1.22; camera.updateProjectionMatrix(); }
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
        camera.position.set(0, 8.3 * far, 10.5 * far);
        camera.lookAt(0, -0.2, 0);
      }
    };
  },

  /* ------------------------------------------ the gantry carries its load from side to side. The cart watches the load, as on the real rig */
  gantry({ scene, camera, renderer }, mode, done, el) {
    const G = B.gantry(), g = new THREE.Group(), { cart, load, length } = G.userData, a = 14, k = 2.5; g.add(G); g.rotation.y = -0.3; scene.add(g); g.updateMatrixWorld(true);
    // the same view as the still picture, so the two change over without a jump
    const s = new THREE.Box3().setFromObject(G).getBoundingSphere(new THREE.Sphere()), cam = () => {
      camera.fov = 26; const far = (s.radius / Math.sin((26 * Math.PI) / 360)) * 0.82; camera.position.copy(s.center).addScaledVector(new THREE.Vector3(0, 0.12, 1).normalize(), far); camera.near = far / 50; camera.far = far * 20; camera.lookAt(s.center); camera.zoom = 1; camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const v = new THREE.Vector3(); G.traverse((m) => { if (!m.isMesh || cart === m.parent || load === m.parent) return; const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
      const w = el.clientWidth, h = el.clientHeight, z = Math.min(1.72 / (x1 - x0), 1.72 / (y1 - y0)); camera.setViewOffset(w, h, (((x0 + x1) / 2) * z * w) / 2, (-((y0 + y1) / 2) * z * h) / 2, w, h); camera.zoom = z; camera.updateProjectionMatrix();
    };
    let x = 0.9, v = 0, th = 0.24, w = 0, to = 2.3, wait = 5, was = 0, size = ''; done();
    return (t) => {
      const now = `${el.clientWidth} ${el.clientHeight}`; if (now !== size) { size = now; cam(); }
      let dt = Math.min(0.05, t - was); was = t; wait -= dt; if (wait < 0) { wait = 5.2; to = -to; }
      for (; dt > 0; dt -= 0.005) {
        const y = x + length * th, vy = v + length * w, f = -(k ** 4) * (y - to) - 4 * k ** 3 * vy + 6 * k * k * a * th + 4 * k * a * w, u = clamp((length / a) * f - a * th, -9, 9);
        w += (-(a / length) * Math.sin(th) - (u / length) * Math.cos(th)) * 0.005; th += w * 0.005; v += u * 0.005; x = clamp(x + v * 0.005, -3.2, 3.2);
      }
      cart.position.x = x; load.rotation.z = th;
    };
  },

  /* ------------------------------------------ 3ayn glasses, the real model from the repository */
  glasses(st, mode, done) {
    const { scene, camera } = st, g = new THREE.Group();
    product(st);
    scene.add(g);
    new GLTFLoader().load(document.querySelector('[data-glb]')?.dataset.glb || 'assets/models/3ayn-glasses.glb', (gl) => {
      const o = gl.scene; o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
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

// the chip and the gantry are drawn as print: ink lines, dots, one spot colour. The laptop and the 3ayn glasses are lit like product photos
const PRINT = {
  chip: { ink: '#ffffff', invert: true, spot: '#5a9fff', gain: .8, gamma: 1.6, cell: 5, line: 1.1 },
  gantry: { ink: '#14040a', gain: .75, cell: 3.4, line: .9 },
};
const live = [];
function mount(el) {
  const kind = el.dataset.scene, mode = el.dataset.mode || 'view';
  const canvas = el.querySelector('canvas');
  if (!builders[kind] || !canvas) return;
  let st;
  try { st = stage(canvas, { room: kind !== 'laptop' && kind !== 'globe', shadow: kind !== 'globe' && kind !== 'laptop', floor: kind === 'chip' || kind === 'gantry', dpr: kind === 'laptop' ? 2 : 1.75, pixels: kind === 'laptop' ? 4.2e6 : Infinity, shadowSize: 1024, env: kind === 'chip' ? 0.7 : 0.55 }); }
  catch (e) { return; }
  const press = PRINT[kind] && printer(st.renderer, { ...PRINT[kind], ...(kind === 'chip' && el.clientWidth < 700 ? { cell: 3.4, line: 0.8 } : {}) });
  const item = { el, mode, st, kind, slow: 0, seen: 0, draw: press ? press.render : (a, b) => st.renderer.render(a, b), visible: false, ready: false, shown: false };
  // the browser prepares the drawing in the background, so nothing on the page waits for it
  const done = (ok = true) => {
    if (ok === false) return;
    const go = () => { item.ready = true; };
    if (kind === 'laptop') st.renderer.compileAsync(st.scene, st.camera).then(go, go); else go();
  };
  item.tick = builders[kind](st, mode, done, el);
  const ro = new ResizeObserver(() => { st.size(); item.wiped = true; }), io = new IntersectionObserver((en) => { item.visible = en[en.length - 1].isIntersecting; }, { rootMargin: '120px' }); ro.observe(canvas); io.observe(el);
  item.close = () => { ro.disconnect(); io.disconnect(); live.splice(live.indexOf(item), 1); el.classList.remove('live'); canvas.replaceWith(canvas.cloneNode()); st.renderer.dispose(); st.renderer.forceContextLoss(); };
  live.push(item);
}

// without motion the globe is drawn once and stays still
if (!motion) document.querySelectorAll('[data-scene="globe"]').forEach((el) => { mount(el); const it = live[live.length - 1]; if (!it) return; const once = () => { if (!it.ready) { setTimeout(once, 80); return; } it.st.size(); it.tick(0, 0); it.draw(it.st.scene, it.st.camera); el.classList.add('live'); }; once(); addEventListener('resize', once); });
if (motion) {
  const phone = matchMedia('(max-width: 860px)').matches, idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 60);
  // a scene is built when it is close. On a phone the page opens first, with the still picture in place
  const start = () => {
    const io = new IntersectionObserver((en) => en.forEach((e) => {
      const el = e.target, open = live.find((x) => x.el === el); el.near = e.isIntersecting;
      if (!phone) { if (el.near) { io.unobserve(el); mount(el); } }
      else if (el.near && !open) idle(() => { if (el.near && !live.some((x) => x.el === el)) mount(el); });
      else if (!el.near && open && open.kind !== 'laptop') open.close();
    }), { rootMargin: '900px' });
    document.querySelectorAll('[data-scene]').forEach((el) => io.observe(el));
  };
  if (!phone) start(); else if (document.readyState === 'complete') setTimeout(start, 700); else addEventListener('load', () => setTimeout(start, 700));
  // a tap on a link stops the drawing, so the next page gets the whole phone
  let rest = 0; addEventListener('pointerdown', (e) => { if (phone && e.target.closest('a[href]')) rest = performance.now() + 1500; }, { passive: true });
  const t0 = performance.now();
  let before = t0;
  const frame = (now) => {
    requestAnimationFrame(frame); if (now < rest) return;
    const t = (now - t0) / 1000, step = now - before; before = now;
    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
    for (const it of live) {
      if (!it.visible || !it.ready) continue;
      if (it.tick(t, progress(it.el, it.mode)) === false && !it.wiped) continue;
      it.wiped = false;
      it.draw(it.st.scene, it.st.camera);
      // a computer that cannot keep up gets fewer pixels instead of fewer frames
      if (it.kind === 'laptop' && step < 200 && ++it.seen > 20) { it.slow = it.slow * 0.95 + step * 0.05; if (it.seen > 60 && it.slow > 24 && it.st.coarser(0.78)) { it.wiped = true; it.seen = 0; it.slow = 0; } }
      if (!it.shown) { it.shown = true; it.el.classList.add('live'); }
    }
  };
  requestAnimationFrame(frame);
}
