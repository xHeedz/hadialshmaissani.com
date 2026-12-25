// Realistic models of the hardware behind projects that have no photos. Used only by the offline renders, never by the site itself.
// Sizes are in centimetres. They show the kind of board that was used, not a copy of the real build.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mat = (color, roughness = .5, metalness = 0, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...more });
const M = {
  black: mat(0x19191b, .55), epoxy: mat(0x1d1d20, .62), steel: mat(0xd4d6da, .28, 1), tin: mat(0xb9bcc2, .42, 1), gold: mat(0xe0b452, .32, 1),
  white: mat(0xf2f1ec, .5), tan: mat(0xb59a72, .6), brass: mat(0xc9a24a, .35, 1), rubber: mat(0x232326, .8),
};
const rbox = (w, h, d, r, m, seg = 3) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, h, m, s = 40) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), m);
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const done = (g, size = 7) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = size / Math.max(s.x, s.z); g.position.set(-c.x, -b.min.y, -c.z); const o = new THREE.Group(), i = new THREE.Group(); i.add(g); i.scale.setScalar(k); o.add(i); return o; };
// many copies of one shape in one draw
const many = (geo, m, list) => { const o = new THREE.InstancedMesh(geo, m, list.length), d = new THREE.Object3D(); list.forEach(([x, y, z, ry = 0], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); return o; };

/* a circuit board: solder mask with copper traces under it, white print on top */
function pcb(w, d, color, trace, print, { t = .16, r = .25, holes = [] } = {}) {
  const px = 190, tex = canvas(Math.round(w * px), Math.round(d * px), (g, W, H) => {
    g.fillStyle = color; g.fillRect(0, 0, W, H); const R = rand(Math.round(w * 971 + d * 37));
    g.strokeStyle = trace; g.lineJoin = 'round';
    for (let i = 0; i < w * d * 2.1; i++) { // bundles of traces that only turn by 45 degrees
      let x = R() * W, y = R() * H; const n = 1 + Math.floor(R() * 5), v = R() < .5, l1 = (30 + R() * 150), k = (R() < .5 ? -1 : 1) * (20 + R() * 60), l2 = 30 + R() * 160;
      g.lineWidth = 4.5; for (let q = 0; q < n; q++) { g.beginPath(); const o = q * 11; if (v) { g.moveTo(x + o, y); g.lineTo(x + o, y + l1); g.lineTo(x + o + k, y + l1 + Math.abs(k)); g.lineTo(x + o + k, y + l1 + Math.abs(k) + l2); } else { g.moveTo(x, y + o); g.lineTo(x + l1, y + o); g.lineTo(x + l1 + Math.abs(k), y + o + k); g.lineTo(x + l1 + Math.abs(k) + l2, y + o + k); } g.stroke(); }
    }
    for (let i = 0; i < w * d * 3; i++) { const x = R() * W, y = R() * H; g.fillStyle = trace; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#16181a'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
    g.save(); g.scale(px, px); g.fillStyle = g.strokeStyle = '#f3f4f1'; g.lineWidth = .025; g.textBaseline = 'middle'; print && print(g); g.restore();
  });
  const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  holes.forEach(([x, z, q = .16]) => { const h = new THREE.Path(); h.absarc(x, -z, q, 0, Math.PI * 2); s.holes.push(h); });
  const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 }), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / d + .5);
  const m = new THREE.Mesh(geo, [new THREE.MeshPhysicalMaterial({ map: tex, roughness: .5, clearcoat: .35, clearcoatRoughness: .3 }), mat(new THREE.Color(color).multiplyScalar(.75), .7)]); m.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.add(m);
  holes.forEach(([x, z, q = .16]) => { const ring = new THREE.Mesh(new THREE.RingGeometry(q, q + .09, 40), M.gold); ring.rotation.x = -Math.PI / 2; ring.position.set(x, t + .003, z); g.add(ring); });
  g.userData.top = t; return g;
}
const txt = (g, s, x, y, size, align = 'center', rot = 0, weight = 600) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `${weight} ${size}px "Instrument Sans"`; g.textAlign = align; g.fillText(s, 0, 0); g.restore(); };

/* a chip with legs: dip for a breadboard, soic and qfp for a board */
function dip(pins, { w = .64, text = '', color = M.epoxy, pitch = .254, h = .33, lift = .1, span = .762 } = {}) {
  const g = new THREE.Group(), n = pins / 2, L = n * pitch - .02; g.add(at(rbox(L, h, w, .035, color), 0, lift + h / 2, 0));
  const notch = cyl(.075, .02, mat(0x0c0c0d, .7), 24); g.add(at(notch, -L / 2 + .09, lift + h + .002, 0));
  if (text) { const t = canvas(1024, Math.round(1024 * w / L), (c, W, H) => { c.fillStyle = '#c9c9c4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${H * .42}px "Instrument Sans"`; c.fillText(text, W / 2, H / 2, W * .8); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(L, w), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); p.rotation.x = -Math.PI / 2; p.position.y = lift + h + .004; g.add(p); }
  const legs = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) legs.push([(-(n - 1) / 2 + i) * pitch, lift + h * .32, s * (span / 2 - .02)]);
  g.add(many(new THREE.BoxGeometry(.05, h * .75, .03), M.tin, legs), many(new THREE.BoxGeometry(.12, .03, .11), M.tin, legs.map(([x, , z]) => [x, lift + h * .66, z - Math.sign(z) * .04]))); return g;
}
function quad(size, n, { h = .14, text = '', legs = true } = {}) {
  const g = new THREE.Group(); g.add(at(rbox(size, h, size, .03, M.epoxy), 0, h / 2 + .03, 0));
  if (legs) { const l = [], p = size * .86 / (n - 1); for (let i = 0; i < n; i++) { const q = -size * .43 + i * p; l.push([q, .035, size / 2 + .05], [q, .035, -size / 2 - .05], [size / 2 + .05, .035, q, Math.PI / 2], [-size / 2 - .05, .035, q, Math.PI / 2]); } g.add(many(new THREE.BoxGeometry(p * .5, .05, .14), M.tin, l)); }
  const dot = cyl(size * .035, .004, mat(0x39393d, .8), 20); g.add(at(dot, -size * .38, h + .031, size * .38));
  if (text) { const t = canvas(512, 512, (c) => { c.fillStyle = '#b9b9b4'; c.textAlign = 'center'; c.font = '600 64px "Instrument Sans"'; text.split('\n').forEach((s, i, a) => c.fillText(s, 256, 276 + (i - (a.length - 1) / 2) * 84)); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); p.rotation.x = -Math.PI / 2; p.position.y = h + .034; g.add(p); }
  return g;
}
// a black strip with square holes, and a strip with pins
const sockets = (n, rows = 1, h = .85) => { const g = new THREE.Group(), p = .254; g.add(at(rbox(n * p, h, rows * p, .015, M.black), 0, h / 2, 0)); const q = []; for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) q.push([(-(n - 1) / 2 + i) * p, h + .001, (-(rows - 1) / 2 + r) * p]); g.add(many(new THREE.BoxGeometry(.105, .008, .105), mat(0x050506, .9), q), many(new THREE.BoxGeometry(.03, .012, .08), M.gold, q.map(([x, y, z]) => [x + .03, y, z]))); return g; };
const pins = (n, rows = 1, h = .85) => { const g = new THREE.Group(), p = .254, q = []; for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) q.push([(-(n - 1) / 2 + i) * p, 0, (-(rows - 1) / 2 + r) * p]); g.add(at(rbox(n * p, .25, rows * p, .03, M.black), 0, .125, 0), many(new THREE.BoxGeometry(.064, h, .064), M.gold, q.map(([x, , z]) => [x, h / 2, z]))); return g; };
const small = (list, m, w = .2, h = .06, d = .12) => { const g = new THREE.Group(); g.add(many(new THREE.BoxGeometry(w * .56, h, d), m, list.map(([x, y, z, r = 0]) => [x, y + h / 2, z, r])), many(new THREE.BoxGeometry(w, h * .92, d * .98), M.tin, list.map(([x, y, z, r = 0]) => [x, y + h * .46, z, r]))); return g; };
const can = (r, h) => { const g = new THREE.Group(); g.add(at(rbox(r * 2.15, .09, r * 2.15, .03, M.black), 0, .045, 0), at(cyl(r, h, M.steel), 0, .09 + h / 2, 0)); const half = new THREE.Mesh(new THREE.CircleGeometry(r * .97, 40, 0, Math.PI), M.black); half.rotation.x = -Math.PI / 2; half.position.y = h + .093; g.add(half); return g; };
const button = (color = M.black, s = .6) => { const g = new THREE.Group(); g.add(at(rbox(s, .34, s, .03, M.black), 0, .17, 0), at(rbox(s * .98, .02, s * .98, .02, M.steel), 0, .35, 0), at(cyl(s * .29, .24, color), 0, .44, 0)); return g; };
const lamp = (color, on, r = .25) => { const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: .18, emissive: color, emissiveIntensity: on ? 1.5 : .06, transparent: true, opacity: .93, clearcoat: 1 }); g.add(at(cyl(r, .5, m), 0, .45, 0), at(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), m), 0, .7, 0), at(cyl(r * 1.16, .09, m), 0, .2, 0)); return g; };
function wire(points, color, r = .055, round = .28) {
  const P = points.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath(); let from = P[0];
  for (let i = 1; i < P.length - 1; i++) { const a = P[i].clone().sub(P[i - 1]), b = P[i + 1].clone().sub(P[i]), k = Math.min(round, a.length() / 2.05, b.length() / 2.05), s = P[i].clone().addScaledVector(a.normalize(), -k), e = P[i].clone().addScaledVector(b.normalize(), k); path.add(new THREE.LineCurve3(from, s)); path.add(new THREE.QuadraticBezierCurve3(s, P[i], e)); from = e; }
  path.add(new THREE.LineCurve3(from, P[P.length - 1]));
  return new THREE.Mesh(new THREE.TubeGeometry(path, 26 * P.length, r, 10), mat(color, .42));
}
const loose = (points, color, r = .065) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 110, r, 12), mat(color, .42));
const plug = (x, y, z, color = 0x1a1a1c) => at(rbox(.25, 1.3, .25, .03, mat(color, .5)), x, y + .65, z);

/* one seven segment digit, drawn as light behind a dark face */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', A: 'abcefg', '-': 'g', ' ': '' };
function digits(text, w, d, { color = '#ff2f1f', off = '#4a1c18', face = '#17171a' } = {}) {
  const g = new THREE.Group(), n = text.length, draw = (lit) => canvas(220 * n, Math.round(220 * n * d / w), (c, W, H) => {
    c.fillStyle = lit ? '#000' : face; c.fillRect(0, 0, W, H); const S = { a: [30, 0, 60, 0], b: [100, 10, 0, 1], c: [100, 90, 0, 1], d: [30, 160, 60, 0], e: [20, 90, 0, 1], f: [20, 10, 0, 1], g: [30, 80, 60, 0] };
    [...text].forEach((ch, i) => { c.save(); c.translate(i * 220 + 48, H / 2 - 82 * (H / 260)); c.scale(H / 260, H / 260); c.transform(1, 0, -.1, 1, 14, 0); c.lineCap = 'butt'; for (const [k, [x, y, l]] of Object.entries(S)) { const on = SEG[ch].includes(k); if (lit && !on) continue; c.fillStyle = on ? color : off; c.beginPath(); if (l) { c.moveTo(x - 4, y); c.lineTo(x + 6, y - 10); c.lineTo(x + 54, y - 10); c.lineTo(x + 64, y); c.lineTo(x + 54, y + 10); c.lineTo(x + 6, y + 10); } else { c.moveTo(x, y - 6); c.lineTo(x + 10, y + 4); c.lineTo(x + 10, y + 56); c.lineTo(x, y + 66); c.lineTo(x - 10, y + 56); c.lineTo(x - 10, y + 4); } c.fill(); } c.restore(); });
  });
  g.add(at(rbox(w, .68, d, .03, M.black), 0, .34, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(w * .985, d * .97), new THREE.MeshPhysicalMaterial({ map: draw(0), emissiveMap: draw(1), emissive: 0xffffff, emissiveIntensity: 2.6, roughness: .5 })); p.rotation.x = -Math.PI / 2; p.position.y = .683; g.add(p); return g;
}

/* ------------------------------------------------------------ science fair: the kind of Arduino board the fire detector ran on */
export function arduino() {
  const g = new THREE.Group(), W = 6.86, D = 5.34, y = .16;
  g.add(pcb(W, D, '#0a6f78', '#127f88', (c) => {
    txt(c, 'DIGITAL', 4.7, .55, .17); txt(c, 'POWER', 3.65, 4.72, .15); txt(c, 'ANALOG IN', 5.5, 4.72, .15);
    for (let i = 0; i < 14; i++) txt(c, String(13 - i), 2.34 + i * .254 + (i > 5 ? .16 : 0) + .16, .36, .13, 'right', -Math.PI / 2);
    for (let i = 0; i < 6; i++) txt(c, `A${i}`, 4.98 + i * .254, 4.96, .13, 'left', -Math.PI / 2);
    ['', 'RESET', '3.3V', '5V', 'GND', 'GND', 'VIN'].forEach((s, i) => txt(c, s, 2.95 + i * .254, 4.96, .11, 'left', -Math.PI / 2));
    txt(c, 'ON', 5.95, 1.62, .13); txt(c, 'L', 2.2, 1.0, .13); txt(c, 'TX', 2.2, 1.35, .13); txt(c, 'RX', 2.2, 1.6, .13);
    c.strokeRect(2.75, 3.1, 3.8, .95); c.strokeRect(6.05, 2.2, .52, .8);
  }, { holes: [[-W / 2 + 1.52, -D / 2 + .25], [W / 2 - .25, -D / 2 + 1.77], [W / 2 - .25, D / 2 - .77], [-W / 2 + 1.4, D / 2 - .25]] }));
  // the USB socket: a steel shell with a dark mouth
  const usb = new THREE.Group(); usb.add(at(rbox(1.62, 1.08, 1.2, .05, M.steel), 0, .54, 0), at(box(.02, .78, .84, mat(0x0a0a0b, .8)), -.812, .54, 0), at(box(.5, .3, .56, M.white), -.58, .54, 0)); g.add(at(usb, -W / 2 + .2, y, -D / 2 + 1.45));
  const jack = new THREE.Group(); const ring = cyl(.42, .06, mat(0x060607, .8)); ring.rotation.z = Math.PI / 2; const pin = cyl(.1, .5, M.steel); pin.rotation.z = Math.PI / 2; jack.add(at(rbox(1.35, 1.08, .9, .06, M.black), 0, .54, 0), at(ring, -.662, .56, 0), at(pin, -.5, .56, 0)); g.add(at(jack, -W / 2 + .5, y, D / 2 - .8));
  ring.rotation.set(0, 0, Math.PI / 2); pin.rotation.set(0, 0, Math.PI / 2);
  g.add(at(sockets(10), -W / 2 + 3.42, y, -D / 2 + .25), at(sockets(8), -W / 2 + 5.86, y, -D / 2 + .25), at(sockets(8), -W / 2 + 3.7, y, D / 2 - .25), at(sockets(6), -W / 2 + 5.64, y, D / 2 - .25));
  const chip = new THREE.Group(); chip.add(at(rbox(3.7, .42, .96, .04, M.black), 0, .21, 0), at(dip(28, { w: .72, lift: .4, h: .33, span: .8 }), 0, 0, 0)); g.add(at(chip, W / 2 - 2.2, y, D / 2 - 1.75));
  g.add(at(quad(.72, 8, { h: .11 }), -W / 2 + 2.05, y, -D / 2 + 2.35, Math.PI / 4));
  const xtal = rbox(1.02, .34, .42, .16, M.steel); g.add(at(xtal, -W / 2 + 3.05, y + .17, -D / 2 + 2.5));
  g.add(at(can(.33, .52), -W / 2 + 1.75, y, D / 2 - 1.0), at(can(.33, .52), -W / 2 + 2.45, y, D / 2 - 1.0), at(button(mat(0xb3372c, .5), .6), -W / 2 + .52 + 1.05, y, -D / 2 + .5), at(pins(3, 2), W / 2 - .42, y, 0, Math.PI / 2), at(pins(3, 2), -W / 2 + 2.2, y, -D / 2 + 1.2));
  const reg = new THREE.Group(); reg.add(at(rbox(.66, .18, .36, .02, M.epoxy), 0, .1, 0), at(box(.32, .05, .16, M.tin), 0, .04, -.25)); g.add(at(reg, -W / 2 + 1.95, y, D / 2 - 1.75));
  const R = rand(77), sm = [], sr = []; for (let i = 0; i < 26; i++) { const a = [-W / 2 + 2.7 + R() * 3.2, y, -D / 2 + 1.05 + (i % 4) * .33, R() < .5 ? 0 : Math.PI / 2]; if (a[0] > -W / 2 + 3.7 || i % 4 < 3) (i % 2 ? sm : sr).push(a); } g.add(small(sm, M.tan), small(sr, M.epoxy));
  g.add(at(box(.16, .07, .09, mat(0x37ff6a, .3, 0, { emissive: 0x2cff5c, emissiveIntensity: 1.4 })), W / 2 - .92, y + .035, -D / 2 + 1.35), at(box(.16, .07, .09, mat(0xffb23a, .3, 0, { emissive: 0xffa21f, emissiveIntensity: 1.6 })), -W / 2 + 2.45, y + .035, -D / 2 + 1.0));
  const X = (i) => -W / 2 + 3.42 + (-4.5 + i) * .254, top = y + .85, z = -D / 2 + .25; // three jumper wires leave for the sensor
  [[6, 0xd62a1e, 0], [7, 0x1b1b1d, .5], [9, 0xf0b51e, 1]].forEach(([i, c, k]) => g.add(plug(X(i), top - .3, z), loose([[X(i), top + .9, z], [X(i) + .1, top + 2.1 - k * .2, z - .5], [X(i) + 1.3 + k * .4, top + 1.6 - k * .3, z - 2 - k * .3], [X(i) + 3.2 + k * .5, .25, z - 2.5 + k * .55], [X(i) + 6.5, .1, z - 1.9 + k * .6]], c)));
  return done(g);
}

/* ------------------------------------------------------------ smart lab: a Raspberry Pi 4 with the parts the project used */
export function pi() {
  const g = new THREE.Group(), W = 8.5, D = 5.6, y = .14;
  g.add(at(pcb(W, D, '#12683c', '#1b7a49', (c) => { txt(c, 'GPIO', 7.0, .28, .17); c.strokeRect(2.35, 1.95, 1.62, 1.62); }, { t: .14, r: .3, holes: [[-W / 2 + .35, -D / 2 + .35, .14], [-W / 2 + 6.15, -D / 2 + .35, .14], [-W / 2 + .35, D / 2 - .35, .14], [-W / 2 + 6.15, D / 2 - .35, .14]] }), 0, 0, 0));
  g.add(at(pins(20, 2), -W / 2 + 3.25, y, -D / 2 + .36));
  const cpu = new THREE.Group(); cpu.add(at(box(1.5, .05, 1.5, mat(0x1e7a4a, .5)), 0, .025, 0), at(rbox(1.36, .2, 1.36, .04, M.steel), 0, .12, 0)); g.add(at(cpu, -W / 2 + 3.15, y, .0));
  g.add(at(rbox(1.0, .12, 1.45, .02, M.epoxy), -W / 2 + 4.95, y + .06, .0), at(quad(.72, 9, { h: .1 }), -W / 2 + 5.6, y, 1.55), at(quad(.5, 6, { h: .09 }), -W / 2 + 1.25, y, .55), at(rbox(1.25, .16, .95, .03, M.steel), -W / 2 + 1.15, y + .08, -1.1));
  const usb = (inside) => { const o = new THREE.Group(); o.add(at(rbox(1.75, 1.56, 1.42, .04, M.steel), 0, .78, 0)); [.42, 1.14].forEach((h) => o.add(at(box(.02, .5, 1.2, mat(0x09090a, .8)), .88, h, 0), at(box(.5, .16, 1.02, mat(inside, .5)), .64, h + .08, 0))); return o; };
  g.add(at(usb(0x1f6fd6), W / 2 - .65, y, -.02), at(usb(0x232326), W / 2 - .65, y, 1.78));
  const lan = new THREE.Group(); lan.add(at(rbox(2.1, 1.35, 1.58, .04, M.steel), 0, .675, 0), at(box(.02, .95, 1.12, mat(0x09090a, .8)), 1.052, .62, 0)); g.add(at(lan, W / 2 - .82, y, -1.78));
  [[1.1, .9], [2.55, .7], [3.9, .7]].forEach(([x, w]) => { g.add(at(rbox(w, .32, .74, .1, M.steel), -W / 2 + x, y + .17, D / 2 - .28), at(rbox(w * .8, .2, .02, .02, mat(0x0a0a0b, .8)), -W / 2 + x, y + .17, D / 2 + .092)); });
  const R = rand(31), a = [], b = []; for (let i = 0; i < 46; i++) { const x = -W / 2 + .8 + R() * 5.2, z = -D / 2 + 1 + R() * 3.7; if (Math.abs(x + W / 2 - 3.15) < 1 && Math.abs(z) < 1) continue; if (x > -W / 2 + 4.2 && x < -W / 2 + 5.7 && Math.abs(z) < 1) continue; (i % 2 ? a : b).push([x, y, z, R() < .5 ? 0 : Math.PI / 2]); } g.add(small(a, M.tan, .16, .05, .09), small(b, M.epoxy, .16, .05, .09));
  g.add(at(box(.14, .06, .08, mat(0xff3322, .3, 0, { emissive: 0xff2a1a, emissiveIntensity: 1.6 })), -W / 2 + .3, y + .03, D / 2 - .85));
  // the six parts, on the table behind and beside the board
  const parts = new THREE.Group(), P = (i) => [-W / 2 + 3.25 + (-9.5 + i) * .254, y + .55, -D / 2 + .36];
  const sonar = new THREE.Group(); sonar.add(at(pcb(4.5, 2, '#1257a8', '#1a66bd', (c) => { txt(c, 'T', .32, .3, .2); txt(c, 'R', 4.18, .3, .2); }, { r: .08 }), 0, 0, 0)); [-1.3, 1.3].forEach((x) => { const mesh = canvas(256, 256, (c) => { c.fillStyle = '#6d7076'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#25272b'; c.lineWidth = 3; for (let i = 0; i < 256; i += 11) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }); const f = new THREE.Mesh(new THREE.CircleGeometry(.68, 48), new THREE.MeshStandardMaterial({ map: mesh, roughness: .5, metalness: .5 })); f.rotation.x = -Math.PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(.74, .07, 16, 48), M.steel); rim.rotation.x = Math.PI / 2; sonar.add(at(cyl(.8, 1.15, M.steel, 56), x, .16 + .575, 0), at(rim, x, 1.31, 0)); f.position.set(x, 1.32, 0); sonar.add(f); }); sonar.add(at(rbox(.95, .32, .4, .15, M.steel), 0, .3, -.6));
  sonar.rotation.x = Math.PI / 2; sonar.position.set(0, 1.15, 0); const stand = new THREE.Group(); stand.add(sonar); parts.add(at(stand, -3.1, 0, -6.6, .16));
  const dht = new THREE.Group(); dht.add(at(pcb(1.6, 2.7, '#15161a', '#23252b', null, { r: .08 }), 0, 0, 0)); const grid = canvas(400, 512, (c) => { c.fillStyle = '#2f86c9'; c.fillRect(0, 0, 400, 512); c.fillStyle = '#123f63'; for (let r = 0; r < 9; r++) for (let q = 0; q < 5; q++) { c.beginPath(); c.roundRect(34 + q * 70, 32 + r * 52, 50, 30, 8); c.fill(); } }); const shell = rbox(1.2, .58, 1.55, .05, mat(0x2f86c9, .5)); const cap = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.48), new THREE.MeshPhysicalMaterial({ map: grid, roughness: .5 })); cap.rotation.x = -Math.PI / 2; cap.position.set(0, .753, -.4); dht.add(at(shell, 0, .45, -.4), cap); parts.add(at(dht, 2.9, 0, -5.4, -.22));
  const bz = new THREE.Group(); bz.add(at(cyl(.62, .85, M.black, 56), 0, .43, 0), at(cyl(.12, .01, mat(0x000000, 1)), 0, .857, 0)); parts.add(at(bz, 5.2, 0, -5.0));
  const push = button(mat(0xd6352a, .4), 1.2); parts.add(at(push, 6.9, 0, -2.6, .2)); parts.add(at(lamp(0x27e36a, 1, .3), .9, 0, -6.2));
  const servo = new THREE.Group(); servo.add(at(rbox(2.25, 2.2, 1.2, .06, mat(0x2a66c9, .3, 0, { transparent: true, opacity: .93, clearcoat: 1 })), 0, 1.1, 0), at(rbox(3.2, .2, 1.2, .04, mat(0x2a66c9, .35)), 0, 1.65, 0), at(cyl(.57, .42, mat(0x2a66c9, .35)), .52, 2.4, 0), at(cyl(.24, .35, M.white), .52, 2.75, 0), at(rbox(2.9, .16, .5, .1, M.white), 1.2, 2.95, 0, .5)); parts.add(at(servo, 7.9, 0, -5.9, -.3)); g.add(parts);
  const go = (i, to, c, k = 1) => { const [x, h, z] = P(i); g.add(plug(x, h - .2, z), loose([[x, h + 1, z], [x + .02, h + 1.9 * k, z - .4], [(x + to[0]) / 2, 1.25 * k, (z + to[2]) / 2], [to[0], .4, to[2] + .9], to], c)); };
  go(1, [-3.6, .25, -6.0], 0xd62a1e); go(3, [-3.35, .25, -6.0], 0xf0b51e, 1.05); go(5, [-3.1, .25, -6.0], 0x2f7de0, .95); go(7, [-2.85, .25, -6.0], 0x1b1b1d); go(9, [.8, .1, -6.0], 0x27a854, .9); go(11, [2.8, .15, -4.05], 0xe8e6df, .9); go(13, [3.05, .15, -4.05], 0xd62a1e, .8); go(15, [5.0, .1, -4.6], 0x8a4bd0, .85); go(17, [6.4, .1, -2.7], 0xf07a1e, .8); go(19, [7.0, .3, -5.3], 0x9a5b2a, .9);
  return done(g, 8);
}

/* ------------------------------------------------------------ 8 bit computer: breadboards, logic chips and a shared bus */
function breadboard(L = 16.5, D = 5.4) {
  const g = new THREE.Group(), px = 124, tex = canvas(Math.round(L * px), Math.round(D * px), (c, W, H) => {
    c.fillStyle = '#f1efe8'; c.fillRect(0, 0, W, H); const hole = (x, z) => { const X = W / 2 + x * px, Y = H / 2 + z * px; c.fillStyle = '#d9d6cb'; c.fillRect(X - 7.4, Y - 7.4, 14.8, 14.8); c.fillStyle = '#3a3934'; c.fillRect(X - 5, Y - 5, 10, 10); };
    for (let i = 0; i < 63; i++) for (let r = 0; r < 5; r++) for (const s of [-1, 1]) hole((i - 31) * .254, s * (.381 + r * .254));
    for (let i = 0; i < 59; i++) { if (i % 6 === 5) continue; for (const s of [-1, 1]) for (const r of [2.06, 2.314]) hole((i - 29) * .254, s * r); }
    for (const [z, k] of [[-2.5, '#d3392d'], [-1.86, '#2f62c4'], [1.86, '#d3392d'], [2.5, '#2f62c4']]) { c.fillStyle = k; c.fillRect(W * .02, H / 2 + z * px - 2, W * .96, 4); }
    c.fillStyle = '#d6d3c8'; c.fillRect(0, H / 2 - 15, W, 30); c.fillRect(0, H / 2 - 1.72 * px, W, 4); c.fillRect(0, H / 2 + 1.72 * px, W, 4);
  });
  g.add(at(rbox(L, .85, D, .05, M.white), 0, .425, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(L - .06, D - .06), new THREE.MeshPhysicalMaterial({ map: tex, roughness: .55 })); p.rotation.x = -Math.PI / 2; p.position.y = .852; g.add(p); return g;
}
export function computer() {
  const g = new THREE.Group(), L = 16.5, D = 5.4, X = 11.2, top = .85, R = rand(5), col = (i) => (i - 31) * .254;
  const T = { clock: 0xf0b51e, mem: 0x2f7de0, ctl: 0xe0559a, reg: 0x27a854, alu: 0xf07a1e, out: 0xd62a1e }, BUS = [0x2f7de0, 0x2f7de0, 0x2f7de0, 0x2f7de0, 0x2f7de0, 0x2f7de0, 0x2f7de0, 0x2f7de0];
  const boards = [['clock', 'reg'], ['mem', 'alu'], ['mem', 'reg'], ['ctl', 'out']];
  boards.forEach((row, r) => row.forEach((kind, s) => {
    const b = new THREE.Group(), c = T[kind], face = s ? -1 : 1; b.add(breadboard(L, D));
    const chips = kind === 'clock' ? [8, 14, 14] : kind === 'out' ? [20, 16] : kind === 'alu' ? [16, 16, 14, 14] : [16, 20, 16];
    let i = 8; const ends = []; chips.forEach((n) => { const x = col(i + (n / 2 - 1) / 2); b.add(at(dip(n), x, top - .1, 0)); ends.push([i, n / 2]); i += n / 2 + (kind === 'alu' ? 4 : 6); });
    ends.forEach(([a, n], k) => { for (let q = 0; q < n; q++) { if (R() < .22) continue; const x = col(a + q), side = q % 2 ? 1 : -1, up = top + .16 + (q % 4) * .11;
      if (k < ends.length - 1 && R() < .74) { const x2 = col(ends[k + 1][0] + (q % ends[k + 1][1])), z = side * (.889 + (q % 3) * .254); b.add(wire([[x, top - .2, side * .889], [x, up, side * .889], [x, up, z + side * .1], [x2, up, z + side * .1], [x2, up, side * .889], [x2, top - .2, side * .889]], c, .075, .12)); }
      else b.add(wire([[x, top - .2, side * 1.143], [x, top + .13, side * 1.143], [x, top + .13, side * 2.06], [x, top - .2, side * 2.06]], q % 3 ? 0x1b1b1d : 0xd62a1e, .075, .1)); } });
    // eight lights show the number this part holds
    const led = kind === 'ctl' ? 0x2f7dff : kind === 'clock' ? 0xffc22a : 0xff2a1c, n = kind === 'clock' ? 1 : 8, on = [1, 0, 1, 1, 0, 0, 1, 0]; if (kind !== 'out') for (let q = 0; q < n; q++) b.add(at(lamp(led, kind === 'clock' || on[(q + r * 3 + s) % 8], .2), col(44 + q * 2 - (n === 1 ? -7 : 0)), top - .1, -.9)); else b.add(at(digits('042', 3.8, 1.9), col(50), top, 0));
    // the bus: eight wires from the inner edge of each board to the bundle in the middle
    if (kind !== 'clock') for (let q = 0; q < 8; q++) { const x0 = face * (L / 2 - .5) , z = -1.0 + q * .26, xb = face * X + (-.9 + q * .26); b.add(wire([[x0 - face * (q % 2) * .254, top - .2, z], [x0 - face * (q % 2) * .254, top + .22 + q * .03, z], [xb, top + .22 + q * .03, z], [xb, top + .06, z]], BUS[q], .075, .1)); }
    g.add(at(b, face * -X, 0, (r - 1.5) * (D + .12)));
  }));
  for (let q = 0; q < 8; q++) g.add(wire([[-.9 + q * .26, top + .06, -11.4], [-.9 + q * .26, top + .06, 11.4]], 0x2f7de0, .085));
  [-6.4, 0, 6.4].forEach((z) => g.add(at(rbox(2.5, .1, .35, .04, M.black), 0, top + .16, z)));
  return done(g, 9);
}

/* ------------------------------------------------------------ FPGA labs: the kind of board with sixteen switches and eight digits */
export function fpga() {
  const g = new THREE.Group(), W = 10.9, D = 12.2 * .86, y = .16;
  g.add(pcb(W, D, '#1a1c22', '#262a33', (c) => { for (let i = 0; i < 16; i++) { txt(c, `SW${15 - i}`, .82 + i * .618, D - 1.42, .13); txt(c, `LD${15 - i}`, .82 + i * .618, D - 1.92, .11); } txt(c, 'CLK 100 MHz', 7.2, 3.0, .15); c.strokeRect(4.1, 2.9, 2.5, 2.5); }, { r: .2, holes: [[-W / 2 + .4, -D / 2 + .4], [W / 2 - .4, -D / 2 + .4], [-W / 2 + .4, D / 2 - .4], [W / 2 - .4, D / 2 - .4]] }));
  const fp = new THREE.Group(); fp.add(at(rbox(2.1, .16, 2.1, .02, mat(0x23262a, .6)), 0, .08, 0), at(rbox(1.75, .16, 1.75, .05, M.epoxy), 0, .2, 0)); g.add(at(fp, -.1, y, -D / 2 + 4.15));
  const sw = [], kn = [], ld = []; for (let i = 0; i < 16; i++) { const x = -W / 2 + .82 + i * .618; sw.push([x, y + .2, D / 2 - .72]); kn.push([x, y + .5, D / 2 - .72 + ([1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1][i] ? -.17 : .17)]); ld.push([x, i]); }
  g.add(many(new RoundedBoxGeometry(.4, .4, .86, 2, .03), M.steel, sw), many(new THREE.BoxGeometry(.2, .012, .56), mat(0x08080a, .9), sw.map(([x, h, z]) => [x, h + .2, z])), many(new RoundedBoxGeometry(.18, .46, .2, 2, .03), M.white, kn));
  ld.forEach(([x, i]) => { const on = [1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1][i]; g.add(at(box(.16, .08, .24, mat(on ? 0x4dff7a : 0xcfd8cf, .3, 0, on ? { emissive: 0x35ff66, emissiveIntensity: 1.5 } : {})), x, y + .04, D / 2 - 1.62)); });
  g.add(at(digits('8765', 3.6, 1.25), -2.55, y, D / 2 - 3.2), at(digits('4321', 3.6, 1.25), 1.12, y, D / 2 - 3.2));
  [[0, 0], [-.85, 0], [.85, 0], [0, -.85], [0, .85]].forEach(([a, b]) => g.add(at(button(M.black, .56), W / 2 - 1.5 + a, y, D / 2 - 5.1 + b)));
  const vga = new THREE.Group(); vga.add(at(rbox(3.0, 1.2, 1.1, .06, M.steel), 0, .6, 0), at(rbox(1.7, .82, .5, .16, mat(0x2a55c0, .5)), 0, .62, -.6)); g.add(at(vga, 1.6, y, -D / 2 + .4)); g.add(at(rbox(1.5, 1.25, 1.55, .05, M.steel), 4.0, y + .62, -D / 2 + .6), at(rbox(.8, .3, .6, .08, M.steel), -1.6, y + .15, -D / 2 + .1), at(rbox(1.3, .7, 1.4, .05, M.steel), -3.4, y + .35, -D / 2 + .55));
  [[-W / 2 + .2, -1.9], [-W / 2 + .2, .5], [W / 2 - .2, -1.9]].forEach(([x, z]) => g.add(at(sockets(6, 2, .85), x, y, z, Math.PI / 2)));
  g.add(at(quad(1.0, 12, { h: .13 }), -2.7, y, -D / 2 + 2.6), at(quad(.7, 8, { h: .11 }), 2.6, y, -D / 2 + 2.5), at(rbox(1.2, .13, .85, .02, M.epoxy), 2.3, y + .07, -D / 2 + 4.1), at(can(.3, .5), -3.9, y, -D / 2 + 4.4), at(can(.3, .5), 3.7, y, -D / 2 + 3.2));
  const R = rand(19), a = [], b = []; for (let i = 0; i < 90; i++) { const x = -W / 2 + .9 + R() * (W - 1.8), z = -D / 2 + 1.9 + R() * 3.9; if (Math.abs(x + .1) < 1.35 && Math.abs(z + D / 2 - 4.15) < 1.35) continue; if (x > 2.3 && z > -.6) continue; (i % 2 ? a : b).push([x, y, z, R() < .5 ? 0 : Math.PI / 2]); } g.add(small(a, M.tan, .16, .06, .09), small(b, M.epoxy, .16, .06, .09));
  return done(g);
}

/* ------------------------------------------------------------ 3ayn: the room its demo looks at. Metres, seen from where a person stands */
export function room() {
  const g = new THREE.Group(), R = rand(11);
  const wood = (base, dark, w, h, planks) => { const t = canvas(w, h, (c, W, H) => { const n = planks, ph = H / n; for (let i = 0; i < n; i++) { const k = .86 + R() * .24; c.fillStyle = `rgb(${base.map((v) => Math.round(v * k)).join(',')})`; c.fillRect(0, i * ph, W, ph); c.globalAlpha = .09; c.strokeStyle = dark; for (let q = 0; q < 16; q++) { const y = i * ph + R() * ph; c.lineWidth = 1 + R() * 3; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * .3, y + (R() - .5) * 16, W * .6, y + (R() - .5) * 16, W, y + (R() - .5) * 10); c.stroke(); } c.globalAlpha = .55; c.fillStyle = dark; if (n > 2) { c.fillRect(0, i * ph, W, 2.5); c.fillRect(((i * 0.37 + R() * .2) % 1) * W, i * ph, 2.5, ph); } c.globalAlpha = 1; } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const floorT = wood([176, 134, 94], '#4a2f1a', 2048, 2048, 14); floorT.repeat.set(3.2, 2.2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), new THREE.MeshPhysicalMaterial({ map: floorT, roughness: .52 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wall = mat(0xe4ded3, .95), trim = mat(0xf5f3ee, .6), oak = new THREE.MeshPhysicalMaterial({ map: wood([190, 142, 94], '#5b3819', 1024, 512, 1), roughness: .5 }), dark = mat(0x26282d, .55);
  g.add(at(box(12, 3, .1, wall), 0, 1.5, -3.05), at(box(12, .12, .03, trim), 0, .06, -2.985)); const side = box(.1, 3, 7, wall); g.add(at(side, 6, 1.5, 0), at(side.clone(), -6, 1.5, 0));
  // the door, with its frame and handle
  const door = new THREE.Group(); door.add(at(box(1.06, 2.2, .06, trim), 0, 1.1, 0), at(box(.92, 2.1, .06, mat(0x51707a, .55)), 0, 1.05, .02)); [[.55, .62], [1.5, .86]].forEach(([y, h]) => { door.add(at(rbox(.66, h, .02, .01, mat(0x5b7c87, .55)), 0, y, .055)); }); const knob = cyl(.018, .12, M.brass, 20); knob.rotation.z = Math.PI / 2; door.add(at(knob, .34, 1.02, .12), at(cyl(.028, .012, M.brass, 24), .38, 1.02, .062)); door.children.at(-1).rotation.x = Math.PI / 2; g.add(at(door, -2.95, 0, -2.98));
  // a window with daylight, and thin curtains
  const sky = canvas(512, 512, (c) => { const l = c.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, '#cfe4f5'); l.addColorStop(.62, '#f2f7fa'); l.addColorStop(.63, '#b9cbb0'); l.addColorStop(1, '#93ab86'); c.fillStyle = l; c.fillRect(0, 0, 512, 512); });
  const win = new THREE.Group(), pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false })); win.add(at(box(1.66, 1.46, .06, trim), 0, 0, 0), at(pane, 0, 0, .035), at(box(.05, 1.3, .05, trim), 0, 0, .05), at(box(1.5, .05, .05, trim), 0, 0, .05), at(box(1.8, .05, .2, trim), 0, -.75, .1)); g.add(at(win, 3.35, 1.6, -2.98));
  [-1.12, 1.12].forEach((x) => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) s.lineTo((i / 40) * .5 - .25, .035 * Math.sin(i * 1.15)); for (let i = 40; i >= 0; i--) s.lineTo((i / 40) * .5 - .25, .035 * Math.sin(i * 1.15) + .012); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 2.25, bevelEnabled: false }), mat(0xd9d2c4, .95)); m.rotation.x = -Math.PI / 2; g.add(at(m, 3.35 + x, .2, -2.86)); }); const rod = cyl(.016, 3, dark, 16); rod.rotation.z = Math.PI / 2; g.add(at(rod, 3.35, 2.5, -2.86));
  // two frames on the wall
  const art = (a, b, cc) => new THREE.MeshPhysicalMaterial({ roughness: .8, map: canvas(256, 340, (c) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 256, 340); c.fillStyle = a; c.beginPath(); c.arc(128, 128, 58, 0, 7); c.fill(); c.fillStyle = b; c.fillRect(36, 176, 184, 60); c.fillStyle = cc; c.fillRect(36, 244, 184, 34); }) });
  [[-.52, '#d9743f', '#31535c', '#d9c39a'], [.14, '#31535c', '#c9a24a', '#8f4a32']].forEach(([x, ...c]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.44, .58), art(...c)); g.add(at(rbox(.52, .66, .03, .01, dark), x, 1.72, -2.98), at(p, x, 1.72, -2.962)); });
  // the table: medicine box, a glass of water, a book
  const table = new THREE.Group(); table.add(at(rbox(1.5, .045, .8, .015, oak), 0, .75, 0)); [[-.68, -.33], [.68, -.33], [-.68, .33], [.68, .33]].forEach(([x, z]) => table.add(at(rbox(.055, .73, .055, .008, oak), x, .365, z))); table.add(at(box(1.34, .07, .02, oak), 0, .69, -.34), at(box(1.34, .07, .02, oak), 0, .69, .34));
  const label = canvas(1024, 512, (c) => { c.fillStyle = '#fbfbf9'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#c8372b'; c.fillRect(0, 0, 1024, 92); c.fillRect(0, 452, 1024, 60); c.fillStyle = '#1b1d22'; c.font = '700 148px "Instrument Sans"'; c.textAlign = 'center'; c.fillText('Paracetamol', 512, 262, 940); c.font = '600 92px "Instrument Sans"'; c.fillText('500 mg, 20 tablets', 512, 390, 900); });
  const med = new THREE.Mesh(new THREE.BoxGeometry(.34, .17, .1), [M.white, M.white, mat(0xc8372b, .5), M.white, new THREE.MeshPhysicalMaterial({ map: label, roughness: .45 }), M.white]); table.add(at(med, -.32, .86, .18, .14));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .28, clearcoat: 1 }), cup = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .15, 40, 1, true), glass); glass.side = THREE.DoubleSide; table.add(at(cup, .14, .85, .16), at(new THREE.Mesh(new THREE.CylinderGeometry(.041, .037, .095, 40), new THREE.MeshPhysicalMaterial({ color: 0xbfdfe8, roughness: .05, transparent: true, opacity: .5 })), .14, .825, .16));
  table.add(at(rbox(.26, .035, .19, .006, mat(0x31535c, .6)), .46, .79, .06, -.25), at(rbox(.25, .03, .18, .006, mat(0xd9743f, .6)), .47, .822, .06, -.12)); g.add(at(table, .85, 0, -1.75));
  // the chair
  const chair = new THREE.Group(); chair.add(at(rbox(.44, .04, .42, .015, mat(0xd9743f, .7)), 0, .46, 0)); [[-.19, .18], [.19, .18]].forEach(([x, z]) => chair.add(at(rbox(.036, .45, .036, .006, oak), x, .225, z))); [[-.19, -.19], [.19, -.19]].forEach(([x, z]) => chair.add(at(rbox(.036, .92, .036, .006, oak), x, .46, z))); [.64, .76, .88].forEach((y) => chair.add(at(rbox(.36, .06, .018, .006, oak), 0, y, -.19))); chair.add(at(rbox(.36, .03, .025, .005, oak), 0, .2, .18), at(rbox(.025, .03, .36, .005, oak), -.19, .24, 0), at(rbox(.025, .03, .36, .005, oak), .19, .24, 0)); g.add(at(chair, -1.15, 0, -1.25, .5));
  // a floor lamp and a plant fill the corners
  const lampG = new THREE.Group(); lampG.add(at(cyl(.15, .025, dark), 0, .012, 0), at(cyl(.012, 1.5, dark, 16), 0, .76, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(.13, .2, .26, 48, 1, true), mat(0xf4ead2, .9, 0, { emissive: 0xffdf9e, emissiveIntensity: .55, side: THREE.DoubleSide })), 0, 1.58, 0)); g.add(at(lampG, -2.05, 0, -2.6));
  const plant = new THREE.Group(); plant.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.17, .13, .32, 40), mat(0xd8d2c6, .8)), 0, .16, 0)); for (let i = 0; i < 26; i++) { const a = R() * 6.28, h = .45 + R() * .75, l = .16 + R() * .3, leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat([0x3e6b45, 0x4f8055, 0x335a3c][i % 3], .6)); leaf.scale.set(.05, .17, .012); leaf.position.set(Math.cos(a) * l, h, Math.sin(a) * l); leaf.rotation.set(Math.sin(a) * .7, -a, -Math.cos(a) * .7); plant.add(leaf, new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, .3, 0), new THREE.Vector3(0, h * .8, 0), leaf.position.clone()), 12, .006, 6), mat(0x3b5e3f, .7))); } g.add(at(plant, 2.15, 0, -2.6));
  const rug = rbox(2.7, .012, 1.5, .005, mat(0x9fb0ae, .98)); g.add(at(rug, -.1, .008, -.9));
  g.traverse((m) => { if (m.isMesh && !m.material.isMeshBasicMaterial) { m.castShadow = m !== floor; m.receiveShadow = true; } });
  g.userData.marks = { chair: [-1.15, .47, -1.25], table: [.85, .75, -1.6], box: [.53, .86, -1.55], door: [-2.95, 1.05, -2.95], window: [3.35, 1.6, -2.95], glass: [.99, .86, -1.6] };
  return g;
}
