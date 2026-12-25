// The 3ayn hardware viewer: drag to turn, buttons to zoom. Draws only when something changes, so it costs nothing at rest.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stage } from './stage.js';
import { printer } from './print.js';
import { cane, shadowShadow } from './models.js';

const motion = document.documentElement.classList.contains('motion');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// part: which model. at: the height it turns around. size: how much of it fits the frame. tilt: how far it leans. long: fit the whole length instead.
const VIEWS = {
  glasses: { part: 'glasses', size: .076, yaw: -.55, pitch: .3, tilt: 0 },
  cane: { part: 'cane', at: .575, long: 1.15, yaw: -.5, pitch: .1 },
  sensor: { part: 'cane', at: .915, size: .125, yaw: -.6, pitch: .12, tilt: -.35 },
};

function mount(root) {
  const canvas = root.querySelector('canvas'), note = root.querySelector('[data-hw-note]'), tabs = [...root.querySelectorAll('[data-hw]')];
  let st;
  try { st = stage(canvas, { floor: false, shadowSize: 1024, dpr: 2 }); } catch (e) { return; }
  const press = printer(st.renderer, { ink: '#111113', paper: '#ffffff', spot: '#ff6a2b', gain: 1.9, gamma: .8, cell: 5, line: 1.2 });
  const lean = new THREE.Group(), turn = new THREE.Group(), parts = {};
  lean.add(turn); st.scene.add(lean); st.camera.near = .01; st.camera.far = 20;
  const now = { yaw: 0, pitch: 0, zoom: 1 }, to = { yaw: 0, pitch: 0, zoom: 1 };
  let view = VIEWS.glasses, idle = motion, seen = false, queued = false, last = 0;

  const draw = (t) => {
    queued = false;
    const dt = Math.min(.05, (t - last) / 1000 || .016), k = motion ? 1 - Math.exp(-dt * 11) : 1; last = t;
    if (idle) to.yaw += dt * .28;
    let rest = !idle;
    for (const a in now) { const d = to[a] - now[a]; now[a] += d * k; if (Math.abs(d) > .0006) rest = false; }
    const wide = st.camera.aspect, tilt = view.long ? -Math.min(1.12, Math.atan(wide * .8)) : view.tilt;
    turn.rotation.y = now.yaw; lean.rotation.set(now.pitch, 0, tilt);
    const need = view.long ? view.long * .6 * Math.max(Math.cos(tilt), -Math.sin(tilt) / wide) : view.size / Math.min(1, wide / 1.6);
    st.camera.position.set(0, 0, need / Math.tan((st.camera.fov * Math.PI) / 360) / now.zoom);
    st.camera.lookAt(0, 0, 0); st.camera.updateProjectionMatrix();
    press.render(st.scene, st.camera); root.classList.add('live');
    if (!rest) ask();
  };
  const ask = () => { if (!queued && seen) { queued = true; requestAnimationFrame(draw); } };

  const show = (name) => {
    view = VIEWS[name];
    for (const p in parts) parts[p].visible = p === view.part;
    if (parts.cane) parts.cane.position.y = -(view.at ?? .575);
    Object.assign(to, { yaw: view.yaw, pitch: view.pitch, zoom: 1 }); Object.assign(now, to);
    tabs.forEach((b) => { const on = b.dataset.hw === name; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) note.textContent = b.dataset.note; });
    ask();
  };
  tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.hw)));

  let from = null;
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX, e.clientY]; idle = false; canvas.setPointerCapture(e.pointerId); root.classList.add('turning'); });
  canvas.addEventListener('pointermove', (e) => {
    if (!from) return;
    to.yaw += (e.clientX - from[0]) * .009; to.pitch = clamp(to.pitch + (e.clientY - from[1]) * .007, -1.2, 1.2);
    from = [e.clientX, e.clientY]; ask();
  });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { from = null; root.classList.remove('turning'); }));
  const zoom = (f) => { idle = false; to.zoom = clamp(to.zoom * f, .7, 4); ask(); };
  root.querySelector('[data-hw-in]').addEventListener('click', () => zoom(1.35));
  root.querySelector('[data-hw-out]').addEventListener('click', () => zoom(1 / 1.35));
  canvas.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key];
    if (d) { e.preventDefault(); idle = false; to.yaw += d[0]; to.pitch = clamp(to.pitch + d[1], -1.2, 1.2); ask(); }
    else if (e.key === '+' || e.key === '=') zoom(1.35); else if (e.key === '-') zoom(1 / 1.35);
  });
  new ResizeObserver(() => { st.size(); ask(); }).observe(canvas);
  new IntersectionObserver((en) => { seen = en[0].isIntersecting; ask(); }).observe(canvas);

  parts.cane = cane(); turn.add(parts.cane);
  new GLTFLoader().load(root.dataset.glb, (gl) => {
    const o = shadowShadow(gl.scene), box = new THREE.Box3().setFromObject(o), mid = box.getCenter(new THREE.Vector3()), k = .14 / (box.max.x - box.min.x);
    o.position.sub(mid); const g = new THREE.Group(); g.add(o); g.scale.setScalar(k);
    parts.glasses = g; turn.add(g); show('glasses');
  }, undefined, () => { root.querySelector('[data-hw="glasses"]').hidden = true; show('cane'); });
}
document.querySelectorAll('[data-viewer]').forEach(mount);
