// The driver aggressiveness scene: a small traffic simulation on a night motorway, in metres and seconds.
// One car changes temper. Its index comes from its own simulated speed, acceleration, gap and drift,
// with the same formula as the research model: 100 (0.5 s² + 0.2 a + 0.8 p² + 0.4 d).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------ car body: rounded cross sections joined along its length */
function loft(stations, { n = 28, power = 4, lean = 0 } = {}) {
  const pos = [], idx = [];
  stations.forEach(([z, hw, y0, y1]) => {
    const cy = (y0 + y1) / 2, hy = (y1 - y0) / 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / power), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / power);
      pos.push(x * hw * (1 - lean * (y + 1) / 2), cy + y * hy, z);
    }
  });
  const S = stations.length;
  for (let j = 0; j < S - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n;
    idx.push(a, b, c, b, d, c);
  }
  [[0, 1], [S - 1, 0]].forEach(([j, front]) => {
    const [z, , y0, y1] = stations[j], k = pos.length / 3;
    pos.push(0, (y0 + y1) / 2, z);
    for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); front ? idx.push(k, b, a) : idx.push(k, a, b); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const moved = (g, x, y, z, rz = 0) => { if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
const plain = (g) => { const o = g.index ? g.toNonIndexed() : g; Object.keys(o.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal') o.deleteAttribute(k); }); return o; };
const merge = (list) => mergeGeometries(list.map(plain));

function carParts() {
  const body = loft([[-2.32, .6, .42, .56], [-2.27, .76, .34, .64], [-2.1, .86, .27, .71], [-1.7, .91, .23, .78], [-1.1, .925, .21, .85], [-.4, .93, .21, .9], [.6, .935, .21, .93], [1.4, .93, .23, .96], [1.95, .9, .27, .97], [2.2, .84, .33, .94], [2.3, .74, .42, .86]], { power: 4.6 });
  const roof = loft([[-.3, .56, 1.2, 1.285], [-.1, .6, 1.27, 1.365], [.2, .625, 1.33, 1.418], [.7, .625, 1.35, 1.433], [1.15, .605, 1.27, 1.358], [1.5, .58, 1.14, 1.2], [1.68, .56, 1.04, 1.09]], { power: 6, lean: .06 });
  const glass = loft([[-1.12, .74, .8, .87], [-.7, .8, .8, 1.09], [-.2, .815, .8, 1.32], [.2, .82, .8, 1.4], [.7, .82, .8, 1.415], [1.15, .8, .8, 1.34], [1.6, .77, .8, 1.13], [1.98, .7, .8, .96]], { power: 4.4, lean: .24 });
  const tyres = [], rims = [], arches = [];
  [[-1, -1.42], [1, -1.42], [-1, 1.4], [1, 1.4]].forEach(([s, z]) => {
    const q = Math.PI / 2;
    tyres.push(moved(new THREE.CylinderGeometry(.335, .335, .24, 30), s * .815, .335, z, q).clone());
    arches.push(moved(new THREE.CylinderGeometry(.4, .4, .04, 30), s * .913, .37, z, q).clone());
    rims.push(moved(new THREE.CylinderGeometry(.07, .07, .02, 16), s * .945, .335, z, q));
    for (let k = 0; k < 5; k++) { const sp = new THREE.BoxGeometry(.02, .22, .055); sp.translate(0, .12, 0); sp.rotateX((k / 5) * Math.PI * 2); sp.translate(s * .94, .335, z); rims.push(sp); }
  });
  // cylinders turned on their side need their length along x, not z
  const trim = merge([...tyres, ...arches, moved(new THREE.BoxGeometry(1.3, .12, .05), 0, .4, 2.29), moved(new THREE.BoxGeometry(1.2, .13, .05), 0, .42, -2.3)]);
  const mirrors = merge([-1, 1].map((s) => moved(new THREE.SphereGeometry(.1, 14, 10).scale(1.1, .7, .8), s * .98, .98, -.45)));
  return {
    paint: merge([body, roof, mirrors]), glass, trim, rims: merge(rims),
    tail: merge([moved(new THREE.BoxGeometry(1.5, .045, .05), 0, .79, 2.28), moved(new THREE.BoxGeometry(.3, .1, .06), -.62, .77, 2.265), moved(new THREE.BoxGeometry(.3, .1, .06), .62, .77, 2.265)]),
    head: merge([-1, 1].map((s) => moved(new THREE.BoxGeometry(.36, .06, .06), s * .6, .63, -2.24))),
  };
}

function glowTexture(draw, w = 256, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const radial = () => glowTexture((g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, 1], [.12, .62], [.3, .26], [.55, .08], [.8, .015], [1, 0]].forEach(([s, a]) => r.addColorStop(s, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, w, w); });
// two beams that widen and fade with distance; the car sits at the bottom edge
const beam = () => glowTexture((g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = 1 - y / h, u = (x / w - .5) * 2; let v = 0;
    [-.17, .17].forEach((c) => { const s = .1 + d * .42; v += Math.exp(-Math.pow((u - c * (1 + d)) / s, 2)); });
    v *= Math.pow(1 - d, 2.2) * Math.pow(clamp(1.06 * (1 - u * u)), 1.5) * clamp(d * 14) * clamp((1 - d) * 5 - .1) * .66; const i = (y * w + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = clamp(v) * 255;
  }
  g.putImageData(im, 0, 0);
}, 128, 256);
const asphalt = () => {
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const t = glowTexture((g, w, h) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const v = 95 + rnd() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * w, rnd() * h, 1.3, 1.3); }
  }, 512, 512);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};

/* ------------------------------------------------ the influence zone around a car, drawn on the road */
const zoneMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { c: { value: new THREE.Color() }, k: { value: 1 }, px: { value: .02 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 v; uniform vec3 c; uniform float k; uniform float px;
    void main(){ float r = length(v) / 0.8; float d = abs(r - 1.0);
      float line = 1.0 - smoothstep(px, px * 2.4, d);
      float halo = exp(-d * 13.0) * 0.34;
      float fill = r < 1.0 ? 0.05 + 0.2 * pow(r, 4.0) : 0.0;
      float edge = 1.0 - smoothstep(1.08, 1.25, r);
      gl_FragColor = vec4(c * (line + halo * edge + fill), 1.0) * k; }`,
});

export const MODES = ['Conservative', 'Normal', 'Aggressive'];
const LANES = [-5.4, -1.8, 1.8, 5.4], LEN = 4.6, PERIOD = 208;
const LANE_KMH = [106, 96, 86, 78];

export function road({ scene, camera, renderer }, mode, done, el) {
  scene.fog = new THREE.Fog(0x000000, 26, 98);
  scene.environmentIntensity = .34;
  scene.children.filter((o) => o.isDirectionalLight).forEach((l, i) => { l.intensity = [.55, .9, .5][i] ?? l.intensity; });
  camera.fov = 32; camera.near = 2; camera.updateProjectionMatrix();

  /* road surface, markings, barriers and lamps */
  const map = asphalt(); map.repeat.set(5, 74);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(17.4, 260), new THREE.MeshStandardMaterial({ map, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4, color: 0x34363c, roughness: .82, metalness: .1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -60; scene.add(ground);
  const paint = new THREE.MeshBasicMaterial({ color: 0x8b8e96 }), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  [-7.45, 7.45].forEach((x) => { const m = new THREE.Mesh(flat, paint); m.scale.set(.14, 1, 260); m.position.set(x, .012, -60); scene.add(m); });
  const DASH = 9, nD = 28;
  const dashes = new THREE.InstancedMesh(flat, paint, nD * 3); dashes.frustumCulled = false;
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < nD; i++) [-3.6, 0, 3.6].forEach((x) => { m4.makeScale(.13, 1, 3); m4.setPosition(x, .012, 60 - i * DASH); dashes.setMatrixAt(n++, m4); });
  scene.add(dashes);
  const rail = new THREE.MeshStandardMaterial({ color: 0x5c6068, roughness: .45, metalness: .7 });
  [-8.5, 8.5].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .32, 260), rail); m.position.set(x, .62, -60); scene.add(m); });
  const POST = 6, nP = 42, posts = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .7, .16), rail, nP * 2), eyes = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .07, .05), new THREE.MeshBasicMaterial({ color: 0xffc46b }), nP * 2);
  posts.frustumCulled = eyes.frustumCulled = false; n = 0;
  for (let i = 0; i < nP; i++) [-8.5, 8.5].forEach((x) => { m4.makeTranslation(x, .35, 60 - i * POST); posts.setMatrixAt(n, m4); m4.makeTranslation(x * .99, .72, 60 - i * POST); eyes.setMatrixAt(n++, m4); });
  scene.add(posts, eyes);

  const spot = radial(), beams = beam();
  const add = (color, opacity, tex) => new THREE.MeshBasicMaterial({ map: tex, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const LAMP = 44, lamps = new THREE.Group(); scene.add(lamps);
  const poolMat = add(0xffd9a8, .3, spot), poleMat = new THREE.MeshStandardMaterial({ color: 0x33353b, roughness: .6, metalness: .5 }), bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe2b8 });
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(); g.position.z = 44 - i * LAMP;
    const pool = new THREE.Mesh(flat, poolMat); pool.scale.set(19, 1, 26); pool.position.set(-2.5, .02, 0);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .11, 9, 10), poleMat); pole.position.set(-9.3, 4.5, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, .09, .12), poleMat); arm.position.set(-8.1, 9, 0);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.9, .05, .24), bulbMat); bulb.position.set(-7.2, 8.93, 0);
    g.add(pool, pole, arm, bulb); lamps.add(g);
  }

  /* cars share their geometry, so a full road stays cheap to draw */
  const parts = carParts();
  const mat = {
    glass: new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: .08, metalness: .3, clearcoat: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .75 }),
    rims: new THREE.MeshStandardMaterial({ color: 0xaeb2b8, roughness: .3, metalness: .9 }),
    head: new THREE.MeshBasicMaterial({ color: 0xf4f7ff }),
    beam: add(0xe9f0ff, .62, beams), shade: new THREE.MeshBasicMaterial({ map: spot, color: 0x000000, transparent: true, opacity: .95, depthWrite: false }),
  };
  const mk = (color, hero = false) => {
    const g = new THREE.Group();
    const body = new THREE.MeshPhysicalMaterial({ color, roughness: .32, metalness: .45, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: hero ? 2.4 : 1.5 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2a1f }), glowMat = add(0xff2a1f, .5, spot);
    const tilt = new THREE.Group(); // only the body pitches under braking: the light on the road stays flat
    tilt.add(new THREE.Mesh(parts.paint, body), new THREE.Mesh(parts.glass, mat.glass), new THREE.Mesh(parts.trim, mat.trim), new THREE.Mesh(parts.rims, mat.rims), new THREE.Mesh(parts.head, mat.head), new THREE.Mesh(parts.tail, tailMat));
    const shade = new THREE.Mesh(flat, mat.shade); shade.scale.set(3.6, 1, 7.4); shade.position.y = .03; shade.renderOrder = 1;
    const cone = new THREE.Mesh(flat, mat.beam); cone.scale.set(8, 1, 19); cone.position.set(0, .05, -2.1 - 9.5); cone.renderOrder = 2;
    const glow = new THREE.Mesh(flat, glowMat); glow.scale.set(4.4, 1, 5); glow.position.set(0, .045, 3.5); glow.renderOrder = 2;
    g.add(tilt, shade, cone, glow);
    const zone = new THREE.Mesh(flat, zoneMat()); zone.renderOrder = 3; scene.add(g, zone);
    return { g, tilt, zone, tailMat, glowMat, col: new THREE.Color(0x30d158), ai: 20, a: 0, vx: 0, brake: 0 };
  };
  const others = [], tones = [0x2b2e34, 0x4a4e57, 0x1d2536, 0x6a6e76, 0x33261f, 0x23262b];
  let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  LANES.forEach((x, l) => { for (let i = 0; i < 4; i++) others.push(Object.assign(mk(tones[(l * 4 + i * 3 + 1) % tones.length]), { lane: l, x, z: -PERIOD / 2 + i * 52 + rnd() * 14 + l * 11, v: LANE_KMH[l] / 3.6, want: LANE_KMH[l] / 3.6 })); });
  const me = Object.assign(mk(0xe9ebee, true), { lane: 2, x: LANES[2], z: 0, v: 24, hold: 2 });
  others.forEach((o) => { if (o.lane === me.lane && Math.abs(o.z) < 16) o.z = -30; });
  const cars = [me, ...others];

  // the measured gap, drawn from the front bumper to the car ahead
  const link = new THREE.Mesh(flat, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: me.col }, k: { value: 0 }, L: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; uniform float L; void main(){ float s = step(0.42, fract(v.y * L / 1.3)); gl_FragColor = vec4(c, 1.0) * s * k; }' }));
  link.renderOrder = 4; scene.add(link);

  /* ------------------------------------------------ driving */
  let temper = 0, aim = 0, clock = 0, travelled = 0, auto = true, phase = 0, camX = me.x, lead = null, gap = 60;
  const wrap = (z) => ((z + PERIOD / 2) % PERIOD + PERIOD) % PERIOD - PERIOD / 2;
  const ahead = (c, x, width) => { let best = null, d = 1e9; cars.forEach((o) => { if (o === c || Math.abs(o.x - x) > width) return; const s = wrap(c.z - o.z); if (s > 0 && s < d) { d = s; best = o; } }); return [best, d - LEN]; };
  const follow = (v, want, g, vl, T, s0, aMax, b) => { const s = s0 + Math.max(0, v * T + (v * (v - vl)) / (2 * Math.sqrt(aMax * b))); return clamp(aMax * (1 - Math.pow(v / want, 4) - Math.pow(s / Math.max(.6, g), 2)), -7.5, aMax); };
  const score = (c, g) => { const s = clamp(c.v * 3.6 / 150), a = clamp(Math.abs(c.a) / 5), p = g < 50 ? clamp(1 - g / 50) : 0, d = clamp(Math.min(...LANES.map((l) => Math.abs(c.x - l))) / 1.5); return Math.min(100, 100 * (.5 * s * s + .2 * a + .8 * p * p + .4 * d)); };

  const step = (dt) => {
    clock += dt; temper += (aim - temper) * Math.min(1, dt * 1.6);
    const k = temper;
    others.forEach((o) => { const [l, g] = ahead(o, o.x, 1.9); o.a = l ? follow(o.v, o.want, g, l.v, 1.1, 3, 1.6, 2.4) : 1; });
    [lead, gap] = ahead(me, me.x, 2.15);
    const [tl, tg] = ahead(me, LANES[me.lane], 1.7);
    const want = lerp(84, 146, k) / 3.6, T = lerp(1.5, .22, k), aMax = lerp(1.2, 4.8, k), b = lerp(1.8, 5, k), s0 = lerp(5, 2, k);
    me.a += (Math.min(lead ? follow(me.v, want, gap, lead.v, T, s0, aMax, b) : aMax, tl ? follow(me.v, want, tg, tl.v, T, s0, aMax, b) : aMax) - me.a) * Math.min(1, dt * 7);
    me.hold -= dt;
    const settled = Math.abs(me.x - LANES[me.lane]) < .5;
    if (me.hold < 0 && settled) {
      const free = (l) => {
        if (l < 0 || l > 3) return -1;
        let f = 99, r = 99; cars.forEach((o) => { if (o === me || Math.abs(o.x - LANES[l]) > 2) return; const s = wrap(me.z - o.z); if (s >= 0) f = Math.min(f, s - LEN); else r = Math.min(r, -s - LEN); });
        return f > lerp(28, 7, k) && r > lerp(16, 5, k) ? f : -1;
      };
      const l = me.lane, blocked = tl && tg < lerp(26, 15, k) && tl.v < want;
      if (blocked) { const [a, c] = [free(l - 1), free(l + 1)], best = Math.max(a, c); if (best > tg + 5) { me.lane = a >= c ? l - 1 : l + 1; me.hold = lerp(5, 1.1, k); } }
      else if (k < .4 && l < 2 && free(l + 1) > 45) { me.lane = l + 1; me.hold = 5; }
    }
    const w = lerp(1.5, 4.4, k), sway = lerp(.03, .3, k) * Math.sin(clock * lerp(.7, 2.1, k));
    me.vx += (w * w * (LANES[me.lane] + sway - me.x) - 2 * w * me.vx) * dt; me.x += me.vx * dt;
    cars.forEach((c) => { c.v = Math.max(8, c.v + c.a * dt); c.z -= c.v * dt; });
    travelled += me.v * dt;
    others.forEach((o) => { o.z = me.z + wrap(o.z - me.z); });
    cars.forEach((c) => { const g = c === me ? gap : ahead(c, c.x, 1.9)[1]; c.ai += (score(c, g) - c.ai) * Math.min(1, dt * (c === me ? 3.2 : 2)); c.brake += ((c.a < -.7 ? 1 : 0) - c.brake) * Math.min(1, dt * 9); });
  };
  for (let i = 0; i < 240; i++) step(1 / 30);

  /* ------------------------------------------------ readout and temper switch, already in the page */
  const box = el.closest('[data-drive]') || el;
  const q = (s) => box.querySelector(s), out = { n: q('[data-ai]'), w: q('[data-ai-word]') };
  const bars = ['speed', 'accel', 'gap', 'drift'].map((x) => { const r = q(`[data-gauge="${x}"]`); return r && { v: r.querySelector('b'), i: r.querySelector('i') }; });
  const btns = [...box.querySelectorAll('[data-temper]')];
  const set = (i) => { aim = i / 2; phase = i; btns.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', String(i === j)); }); };
  btns.forEach((b, i) => b.addEventListener('click', () => { auto = false; set(i); }));
  const green = new THREE.Color(0x30d158), amber = new THREE.Color(0xffb020), red = new THREE.Color(0xff453a);
  const tone = (v) => (v < 35 ? green : v < 70 ? amber : red), names = ['Conservative', 'Normal', 'Aggressive'];
  let last = null, nextAuto = 7, shownAt = -1;
  const readout = (t) => {
    if (!out.n || t - shownAt < .12) return; shownAt = t;
    const v = Math.round(me.ai); out.n.textContent = v; out.w.textContent = names[v < 35 ? 0 : v < 70 ? 1 : 2];
    box.style.setProperty('--ai', '#' + tone(v).getHexString());
    const d = Math.min(...LANES.map((l) => Math.abs(me.x - l)));
    [[Math.round(me.v * 3.6) + ' km/h', me.v * 3.6 / 150], [Math.abs(me.a).toFixed(1) + ' m/s²', Math.abs(me.a) / 5], [gap < 50 ? Math.max(0, gap).toFixed(0) + ' m' : 'Clear', gap < 50 ? 1 - gap / 50 : 0], [d.toFixed(1) + ' m', d / 1.5]].forEach(([s, f], i) => { if (!bars[i]) return; bars[i].v.textContent = s; bars[i].i.style.transform = `scaleX(${clamp(f).toFixed(3)})`; });
  };
  set(0); done();
  const HOLD = [6, 6, 11];

  return (t, p) => {
    const dt = last === null ? 0 : clamp(t - last, 0, .1); last = t;
    if (auto) { nextAuto -= dt; if (nextAuto < 0) { set((phase + 1) % 3); nextAuto = HOLD[phase]; } }
    for (let left = dt; left > 1e-4; left -= 1 / 60) step(Math.min(left, 1 / 60));

    dashes.position.z = travelled % DASH; posts.position.z = eyes.position.z = travelled % POST; lamps.position.z = travelled % LAMP;
    map.offset.y = (travelled * 74) / 260 % 1;
    const wide = camera.aspect, tall = clamp(1.25 - wide, 0, .7) / .7;
    camX += (me.x - camX) * Math.min(1, dt * 2.2);
    camera.filmOffset = lerp(-6.2, 0, clamp((1.5 - wide) / .5)); camera.updateProjectionMatrix();
    camera.position.set(camX * .62 + lerp(4.4, 2.6, tall), lerp(7.2, 4.4, p) + tall * 3.4, lerp(15.5, 13.5, p) + tall * 5 + clamp(me.a, -2, 3) * .25);
    camera.lookAt(camX * .78, .3 - tall * .8, lerp(-6, -8, p) + tall * 5.2);

    cars.forEach((c) => {
      const z = c.z - me.z, near = clamp((96 - Math.abs(z + 6)) / 40);
      c.g.position.set(c.x, 0, z); c.g.visible = z < 24 && z > -104;
      c.zone.visible = c.g.visible;
      if (!c.g.visible) return;
      c.g.rotation.y = c === me ? clamp(-c.vx / c.v * 1.5, -.3, .3) : 0;
      c.tilt.rotation.x = clamp(c.a * .0035, -.02, .02);
      c.col.lerp(tone(c.ai), Math.min(1, dt * 5));
      const hw = c === me ? 1.95 + c.ai * .009 : 1.6, hl = c === me ? 3.9 + c.ai * .032 : 3.3 + c.ai * .012;
      c.zone.scale.set((hw * 2) / .8, 1, (hl * 2) / .8); c.zone.position.set(c.x, .06, z - (hl - 3.2) * .8); c.zone.rotation.y = c.g.rotation.y;
      const u = c.zone.material.uniforms; u.c.value.copy(c.col); u.k.value = (c === me ? .95 : .3) * near; u.px.value = c === me ? .0085 : .008;
      const br = .55 + c.brake * 1.1; c.tailMat.color.setRGB(1.25 * br + .2, .09 * br, .06 * br); c.glowMat.opacity = .3 + c.brake * .55;
    });
    const show = lead && gap < 50 && gap > .4 ? clamp((50 - gap) / 12) : 0;
    link.visible = show > 0;
    if (show) { link.scale.set(.16, 1, gap); link.position.set((me.x + lead.x) / 2, .07, -LEN / 2 - gap / 2); link.rotation.y = Math.atan2(me.x - lead.x, gap); link.material.uniforms.k.value = show * .9; link.material.uniforms.L.value = gap; }
    readout(t);
  };
}
