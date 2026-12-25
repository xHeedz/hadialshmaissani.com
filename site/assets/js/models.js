// Procedural models used by the live scenes and by the offline render studio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MARK } from './mark.js';

const M = {
  black: () => new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.42, metalness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
  graphite: () => new THREE.MeshPhysicalMaterial({ color: 0x2a2b2e, roughness: 0.35, metalness: 0.6 }),
  silver: () => new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, roughness: 0.22, metalness: 1 }),
  gold: () => new THREE.MeshPhysicalMaterial({ color: 0xd8b25a, roughness: 0.3, metalness: 1 }),
  pcb: (c = 0x0d4f35) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
  plastic: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, metalness: 0 }),
  glow: (c, i = 2.2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 }),
  glass: (c = 0xffffff, o = 0.18) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0, transmission: 0.9, transparent: true, opacity: o, thickness: 0.2 }),
};

const rbox = (w, h, d, r, mat, segs = 4) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w / 2, h / 2, d / 2)), mat);
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (r, h, mat, s = 32) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), mat);
const at = (o, x, y, z) => (o.position.set(x, y, z), o);

function textTex(lines, { w = 1024, h = 1024, bg = null, color = '#c9ccd1', font = 600, size = 90, align = 'center', y0 = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  const lh = size * 1.25; let y = y0 ?? h / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l) => { const [t, s = size, f = font] = Array.isArray(l) ? l : [l]; g.font = `${f} ${s}px -apple-system, "Helvetica Neue", Arial, sans-serif`; g.fillText(t, align === 'center' ? w / 2 : 80, y); y += lh; });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

export function shadowShadow(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

/* ------------------------------------------------ chip */
function lidTex() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'); g.fillStyle = '#101113';
  // the two lines keep apart in one ink: the S is solid, the line under it is a lighter tone
  g.translate(512 - 32 * 13, 512 - 32 * 13); g.scale(13, 13); g.fill(new Path2D(MARK.over)); g.fillStyle = '#85888e'; g.fill(new Path2D(MARK.under));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
export function chip({ size = 4 } = {}) {
  const g = new THREE.Group();
  const s = size;
  g.add(at(rbox(s * 1.25, 0.14, s * 1.25, 0.06, new THREE.MeshPhysicalMaterial({ color: 0x17181a, roughness: 0.6, metalness: 0.3 })), 0, 0.07, 0));
  // gold contact pads along the edges
  const pad = M.gold();
  for (let i = 0; i < 18; i++) {
    const t = -s * 0.56 + (i * s * 1.12) / 17;
    [[t, s * 0.6], [t, -s * 0.6], [s * 0.6, t], [-s * 0.6, t]].forEach(([x, z]) => g.add(at(box(0.07, 0.02, 0.07, pad), x, 0.15, z)));
  }
  // small capacitors around the die
  const cap = M.plastic(0xb79a6a);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.add(at(box(0.16, 0.08, 0.08, cap), Math.cos(a) * s * 0.47, 0.18, Math.sin(a) * s * 0.47)); }
  // heat spreader with engraving
  const top = rbox(s * 0.78, 0.16, s * 0.78, 0.08, M.silver());
  g.add(at(top, 0, 0.22, 0));
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.66, s * 0.66), new THREE.MeshPhysicalMaterial({ map: lidTex(), transparent: true, roughness: 0.5, metalness: 0.6 }));
  lab.rotation.x = -Math.PI / 2; lab.position.y = 0.302; g.add(lab);
  return shadowShadow(g);
}

/* ------------------------------------------------ raspberry-pi-like board with an ultrasonic sensor */
export function piBoard() {
  const g = new THREE.Group();
  g.add(at(rbox(5.6, 0.12, 3.6, 0.15, M.pcb(0x0e5a3c)), 0, 0.06, 0));
  g.add(at(rbox(1.0, 0.12, 1.0, 0.04, M.silver()), -0.6, 0.18, 0.1));
  g.add(at(rbox(1.0, 0.1, 0.7, 0.03, M.black()), 0.7, 0.17, 0.2));
  const port = M.silver();
  [[2.45, -1.0], [2.45, 0.1]].forEach(([x, z]) => g.add(at(rbox(1.0, 0.75, 0.75, 0.04, port), x, 0.5, z)));
  g.add(at(rbox(1.0, 0.7, 0.8, 0.04, port), 2.45, 0.47, 1.15));
  const hb = M.black(), pin = M.gold();
  g.add(at(box(4.4, 0.18, 0.42, hb), -0.4, 0.21, -1.5));
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) g.add(at(box(0.05, 0.42, 0.05, pin), -2.5 + i * 0.22, 0.42, -1.6 + j * 0.2));
  [[-2.2, 1.4], [-1.4, 1.4], [-0.6, 1.4]].forEach(([x, z]) => g.add(at(rbox(0.6, 0.2, 0.4, 0.04, port), x, 0.2, z)));
  // HC-SR04 ultrasonic sensor standing in front
  const s = new THREE.Group();
  s.add(at(rbox(2.2, 1.0, 0.08, 0.04, M.pcb(0x1d4fa0)), 0, 0, 0));
  [-0.55, 0.55].forEach((x) => { const e = cyl(0.36, 0.5, M.silver()); e.rotation.x = Math.PI / 2; s.add(at(e, x, 0, 0.27)); const m = cyl(0.3, 0.02, M.black()); m.rotation.x = Math.PI / 2; s.add(at(m, x, 0, 0.53)); });
  s.position.set(-0.2, 1.0, 2.1); s.rotation.x = -0.15; g.add(s);
  return shadowShadow(g);
}

/* ------------------------------------------------ breadboard computer */
export function breadboard() {
  const g = new THREE.Group();
  const holes = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#efeee9'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#c9c7bf'; for (let i = 0; i < 60; i++) for (let j = 0; j < 26; j++) if (j !== 12 && j !== 13) x.fillRect(12 + i * 16.8, 30 + j * 17, 6, 6); x.fillStyle = '#d43c3c'; x.fillRect(0, 6, 1024, 3); x.fillStyle = '#2d5bd6'; x.fillRect(0, 500, 1024, 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bb = rbox(7, 0.35, 3.4, 0.08, new THREE.MeshPhysicalMaterial({ map: holes, roughness: 0.6 }));
  g.add(at(bb, 0, 0.175, 0));
  const ic = M.black(), leg = M.silver();
  [[-2.4, 1.1], [-0.6, 1.1], [1.4, 1.1], [-1.6, -0.3], [0.6, -0.3], [2.4, -0.3]].forEach(([x, w]) => {
    g.add(at(rbox(w, 0.22, 0.6, 0.03, ic), x, 0.47, 0));
  });
  for (let i = 0; i < 8; i++) {
    const on = [0, 0, 1, 0, 1, 1, 0, 1][i];
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), on ? M.glow(0xff3b30, 3) : M.plastic(0x6b1f1c));
    g.add(at(led, -1.2 + i * 0.34, 0.55, 1.25));
    g.add(at(cyl(0.11, 0.18, on ? M.glow(0xff3b30, 2) : M.plastic(0x6b1f1c)), -1.2 + i * 0.34, 0.44, 1.25));
  }
  const wires = [0xe5484d, 0x3e7bfa, 0xf5c542, 0x30a46c, 0xf5f5f7];
  for (let i = 0; i < 9; i++) {
    const x1 = -3 + Math.random() * 6, x2 = -3 + Math.random() * 6, z1 = -1.4, z2 = 1.45 - Math.random() * 0.2;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x1, 0.36, z1), new THREE.Vector3((x1 + x2) / 2, 0.9 + Math.random() * 0.4, (z1 + z2) / 2), new THREE.Vector3(x2, 0.36, z2)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 8), M.plastic(wires[i % wires.length])));
  }
  return shadowShadow(g);
}

/* ------------------------------------------------ keypad safe */
export function keypad() {
  const g = new THREE.Group();
  g.add(at(rbox(3.4, 0.3, 5.0, 0.25, M.graphite()), 0, 0.15, 0));
  const keys = '123456789C0#';
  keys.split('').forEach((k, i) => {
    const r = Math.floor(i / 3), c = i % 3;
    const key = rbox(0.85, 0.22, 0.72, 0.14, M.black());
    g.add(at(key, -1 + c * 1.0, 0.41, -0.55 + r * 0.86));
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: textTex([[k, 520, 500]], { color: '#ff453a', w: 512, h: 512 }), transparent: true }));
    lab.rotation.x = -Math.PI / 2; g.add(at(lab, -1 + c * 1.0, 0.525, -0.55 + r * 0.86));
  });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), new THREE.MeshBasicMaterial({ map: textTex([['1 2 3 4', 300, 600]], { color: '#ff453a', bg: '#1a0605', w: 1024, h: 320 }) }));
  disp.rotation.x = -Math.PI / 2; g.add(at(disp, 0, 0.31, -1.75));
  return shadowShadow(g);
}

/* ------------------------------------------------ FPGA board with seven-segment digits */
export function fpgaBoard() {
  const g = new THREE.Group();
  g.add(at(rbox(6.4, 0.12, 4.2, 0.12, M.pcb(0x7a1f2a)), 0, 0.06, 0));
  g.add(at(rbox(1.4, 0.16, 1.4, 0.04, M.black()), -0.4, 0.2, -0.4));
  const segTex = textTex([['01234567', 190, 700]], { color: '#ff3b30', bg: '#120404', w: 1024, h: 256 });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: segTex }));
  disp.rotation.x = -Math.PI / 2; g.add(at(rbox(3.4, 0.2, 1.0, 0.04, M.black()), 1.2, 0.22, 1.3)); g.add(at(disp, 1.2, 0.33, 1.3));
  for (let i = 0; i < 16; i++) { g.add(at(box(0.16, 0.12, 0.3, M.black()), -2.9 + i * 0.36, 0.18, 1.85)); g.add(at(box(0.08, 0.14, 0.1, M.silver()), -2.9 + i * 0.36, 0.3, 1.82 - (i % 3 === 0 ? 0.08 : 0))); }
  for (let i = 0; i < 16; i++) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), i % 4 ? M.plastic(0x2a6b2a) : M.glow(0x34c759, 3)), -2.9 + i * 0.36, 0.16, 1.55));
  [[2.6, -1.5], [2.6, -0.6]].forEach(([x, z]) => g.add(at(rbox(0.8, 0.5, 0.6, 0.04, M.silver()), x, 0.31, z)));
  return shadowShadow(g);
}

/* ------------------------------------------------ server stack */
export function serverStack() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const u = rbox(4.6, 0.62, 3, 0.08, M.graphite());
    g.add(at(u, 0, 0.32 + i * 0.68, 0));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 0.42), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.8 }));
    g.add(at(face, 0, 0.32 + i * 0.68, 1.502));
    for (let k = 0; k < 18; k++) g.add(at(box(0.04, 0.3, 0.01, M.black()), -1.9 + k * 0.12, 0.32 + i * 0.68, 1.51));
    [0x34c759, 0x34c759, i === 1 ? 0x0a84ff : 0x34c759].forEach((c, k) => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), M.glow(c, 4)), 1.6 + k * 0.16, 0.32 + i * 0.68, 1.53)));
  }
  return shadowShadow(g);
}

/* ------------------------------------------------ pipe with two clamp sensors */
export function pipe() {
  const g = new THREE.Group();
  const p = cyl(0.42, 9, M.plastic(0x2f6fb5), 48); p.rotation.z = Math.PI / 2; g.add(at(p, 0, 0.45, 0));
  [-3.2, 3.2].forEach((x) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.09, 16, 48), M.graphite()); ring.rotation.y = Math.PI / 2; g.add(at(ring, x, 0.45, 0));
    g.add(at(rbox(0.6, 0.45, 0.55, 0.08, M.black()), x, 1.05, 0));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), M.glow(0x34c759, 4)), x + 0.18, 1.16, 0.28));
  });
  [0.7, 1.05, 1.4].forEach((r, i) => { const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 64), M.glow(0x64d2ff, 2.6 - i * 0.6)); w.rotation.y = Math.PI / 2; g.add(at(w, 1.1, 0.45, 0)); });
  return shadowShadow(g);
}

/* ------------------------------------------------ the page on the screen of the home laptop (macbook.js) */
// the screen shows a small version of the site: name and three project tiles
export function portfolioScreen(base = '') {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1330;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const F = '"Instrument Sans", -apple-system, "Helvetica Neue", Arial, sans-serif';
  const tiles = [['3ayn', '#ff6a2b', '#111216', '3ayn'], ['Driver Index', '#ffd02e', '#111216', 'driver-index'], ['Dataset Solver', '#a98bf0', '#111216', 'automl']];
  const imgs = {};
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1330); rr(0, 0, 2048, 1330, 30); g.save(); g.clip();
    g.fillStyle = '#f5f5f7'; g.fillRect(0, 0, 2048, 1330); g.translate(0, 50);
    g.textBaseline = 'middle';
    g.fillStyle = '#1d1d1f'; g.font = `600 28px ${F}`; g.textAlign = 'left'; g.fillText('Hadi Shmaissani', 64, 35);
    g.fillStyle = '#6e6e73'; g.font = `500 26px ${F}`; g.textAlign = 'right'; g.fillText('Projects      About      Skills      Courses      Contact', 1984, 35);
    g.textAlign = 'center'; g.fillStyle = '#1d1d1f'; g.font = `600 150px ${F}`; g.fillText('Hadi Shmaissani', 1024, 255);
    g.fillStyle = '#6e6e73'; g.font = `400 48px ${F}`; g.fillText('Electrical and Computer Engineering, AUB', 1024, 370);
    const tw = 600, th = 760, gap = 26, x0 = (2048 - (3 * tw + 2 * gap)) / 2, y0 = 470;
    tiles.forEach(([t, bg, ink, im], i) => {
      const x = x0 + i * (tw + gap);
      g.save(); rr(x, y0, tw, th, 40); g.fillStyle = bg; g.fill(); g.clip();
      g.fillStyle = ink; g.font = `600 52px ${F}`; g.fillText(t, x + tw / 2, y0 + 92);
      g.fillStyle = '#111216'; rr(x + tw / 2 - 95, y0 + 150, 190, 54, 27); g.fill();
      g.fillStyle = '#ffffff'; g.font = `500 24px ${F}`; g.fillText('View project', x + tw / 2, y0 + 177);
      if (imgs[im]) g.drawImage(imgs[im], x + 10, y0 + th - 440, tw - 20, (tw - 20) * 0.75);
      g.restore();
    });
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; rr(899, -30, 250, 74, 16); g.fill(); g.restore(); // the notch
    tex.needsUpdate = true;
  };
  draw();
  const loads = tiles.map(([, , , im]) => new Promise((res) => { const img = new Image(); img.onload = () => { imgs[im] = img; draw(); res(); }; img.onerror = res; img.src = `${base}assets/img/render/${im}.webp`; }));
  const font = document.fonts ? document.fonts.load(`600 150px "Instrument Sans"`).then(draw, () => {}) : Promise.resolve();
  const ready = Promise.all([...loads, font]).then(draw);
  return { texture: tex, ready };
}

/* ------------------------------------------------ device with a screen image */
export function phone(tex) {
  const g = new THREE.Group();
  g.add(rbox(1.6, 3.3, 0.16, 0.24, M.graphite()));
  const s = new THREE.Mesh(new RoundedBoxGeometry(1.48, 3.16, 0.02, 4, 0.18), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  s.position.z = 0.085; g.add(s);
  return shadowShadow(g);
}
export function laptop(tex) {
  const g = new THREE.Group();
  g.add(at(rbox(4.6, 0.16, 3.1, 0.12, M.silver()), 0, 0.08, 0));
  g.add(at(box(3.9, 0.01, 1.4, M.graphite()), 0, 0.165, -0.45));
  const lid = new THREE.Group();
  lid.add(at(rbox(4.6, 3.0, 0.1, 0.12, M.silver()), 0, 1.5, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.7), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  lid.add(at(scr, 0, 1.52, 0.055));
  lid.position.set(0, 0.16, -1.5); lid.rotation.x = -0.28; g.add(lid);
  return shadowShadow(g);
}

/* ------------------------------------------------ data clusters with tied ellipsoids */
export function clusters() {
  const g = new THREE.Group();
  const cols = [0x0a84ff, 0xbf5af2, 0xff9f0a];
  const centers = [[-1.8, 1.2, 0], [1.6, 1.6, -0.8], [0.2, 0.9, 1.7]];
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  centers.forEach(([x, y, z], k) => {
    const mat = new THREE.MeshPhysicalMaterial({ color: cols[k], roughness: 0.25, metalness: 0.1, clearcoat: 1 });
    for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), mat); s.position.set(x + rnd() * 2.2, y + rnd() * 0.9, z + rnd() * 1.2); g.add(s); }
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: cols[k], transparent: true, opacity: 0.14, roughness: 0.1, depthWrite: false }));
    e.scale.set(1.35, 0.55, 0.75); e.rotation.z = 0.25; e.position.set(x, y, z); g.add(e);
  });
  return shadowShadow(g);
}

/* ------------------------------------------------ signal ribbon and spectrum */
export function signal() {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 400; i++) { const t = (i / 400) * Math.PI * 6; pts.push(new THREE.Vector3(-4.5 + (i / 400) * 9, 1.6 + 0.6 * Math.sin(t) + 0.28 * Math.sin(3 * t + 0.6) + 0.14 * Math.sin(7 * t), 0)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.05, 10), M.glow(0x30d158, 1.6)));
  [[-2.2, 1.3], [-0.6, 0.7], [1.4, 0.4], [2.8, 0.25]].forEach(([x, h]) => { g.add(at(rbox(0.36, h, 0.36, 0.06, M.glow(0xff375f, 0.9)), x, h / 2, 1.4)); });
  g.add(at(box(9.5, 0.02, 0.02, new THREE.MeshBasicMaterial({ color: 0x3a3a3c })), 0, 0, 1.4));
  return shadowShadow(g);
}

/* ------------------------------------------------ voice spectrum passing a low-pass filter at 3.4 kHz */
export function spectrum() {
  const g = new THREE.Group();
  const N = 40, cut = 27;
  const a = new THREE.Color(0xff375f), b = new THREE.Color(0xbf5af2);
  const grey = new THREE.MeshPhysicalMaterial({ color: 0xd1d1d6, roughness: 0.35, metalness: 0.1, clearcoat: 0.6 });
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1);
    const env = 0.35 + 2.6 * Math.exp(-Math.pow((f - 0.18) / 0.13, 2)) + 1.3 * Math.exp(-Math.pow((f - 0.45) / 0.12, 2));
    const pass = i < cut;
    const h = pass ? env * (0.75 + rnd() * 0.45) : 0.12 + rnd() * 0.18;
    const mat = pass ? new THREE.MeshPhysicalMaterial({ color: a.clone().lerp(b, i / cut), roughness: 0.25, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.2 }) : grey;
    const x = -4.6 + f * 9.2, z = -0.9 * Math.pow((f - 0.5) * 2, 2);
    g.add(at(rbox(0.17, h, 0.17, 0.06, mat), x, h / 2, z));
  }
  const xc = -4.6 + ((cut - 0.5) / (N - 1)) * 9.2;
  const glass = new THREE.Mesh(new RoundedBoxGeometry(0.06, 3.4, 2.6, 4, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0.95, thickness: 0.4, transparent: true, opacity: 0.35 }));
  glass.position.set(xc, 1.7, -0.3);
  shadowShadow(g); g.add(glass);
  return g;
}

/* ------------------------------------------------ gantry: cart on a linear guide with a swinging load */
export function gantry() {
  const g = new THREE.Group();
  const alu = M.silver(), dark = M.black();
  [-4.2, 4.2].forEach((x) => { g.add(at(rbox(0.32, 3.3, 0.6, 0.04, alu), x, 1.65, 0)); g.add(at(rbox(1.0, 0.08, 1.2, 0.03, alu), x, 0.04, 0)); });
  g.add(at(rbox(9.1, 0.34, 0.6, 0.05, alu), 0, 3.45, 0));
  g.add(at(box(8.6, 0.05, 0.14, dark), 0, 3.25, 0.2));
  const cart = new THREE.Group();
  cart.add(at(rbox(1.15, 0.42, 0.9, 0.08, M.plastic(0x0a84ff)), 0, 0, 0));
  cart.add(at(cyl(0.06, 0.9, dark), 0, -0.28, 0));
  cart.position.set(0.9, 3.05, 0); g.add(cart);
  const ang = 0.24, L = 1.85;
  const rope = cyl(0.025, L, M.graphite()); rope.position.set(0.9 + Math.sin(ang) * L / 2, 2.84 - Math.cos(ang) * L / 2, 0); rope.rotation.z = ang; g.add(rope);
  g.add(at(rbox(0.62, 0.62, 0.62, 0.08, M.plastic(0xff9f0a)), 0.9 + Math.sin(ang) * (L + 0.3), 2.84 - Math.cos(ang) * (L + 0.3), 0));
  const motor = cyl(0.26, 0.8, dark); motor.rotation.x = Math.PI / 2; g.add(at(motor, 4.55, 3.45, 0.65));
  const gear = cyl(0.29, 0.28, M.gold()); gear.rotation.x = Math.PI / 2; g.add(at(gear, 4.55, 3.45, 0.18));
  g.add(at(cyl(0.2, 0.05, M.plastic(0x30d158)), 4.55, 3.45, 1.07).rotateX(Math.PI / 2));
  return shadowShadow(g);
}

/* ------------------------------------------------ a small edge machine with its documents */
function docTex(title) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 660;
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 660);
  x.fillStyle = '#1d1d1f'; x.font = '600 44px "Instrument Sans", Arial, sans-serif'; x.fillText(title, 48, 96);
  x.fillStyle = '#d2d2d7'; for (let i = 0; i < 9; i++) x.fillRect(48, 150 + i * 50, i % 3 === 2 ? 260 : 416, 16);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function edgeBox() {
  const g = new THREE.Group();
  g.add(at(rbox(3.2, 1.0, 3.2, 0.22, M.graphite()), 0, 0.5, 0));
  g.add(at(rbox(2.6, 0.02, 2.6, 0.18, M.black()), 0, 1.01, 0));
  g.add(at(box(1.6, 0.06, 0.02, M.glow(0x30d158, 2.4)), 0, 0.5, 1.61));
  [['Notes', -2.6, 2.3, -0.8, 0.35], ['Lab report', -1.0, 2.9, -1.3, 0.12], ['Syllabus', 0.8, 2.5, -1.1, -0.15], ['Papers', 2.4, 1.9, -0.6, -0.4]].forEach(([t, x, y, z, r]) => {
    const d = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.68, 0.04, 3, 0.06), new THREE.MeshPhysicalMaterial({ map: docTex(t), roughness: 0.6 }));
    d.position.set(x, y, z); d.rotation.set(-0.1, r, 0); g.add(d);
  });
  return shadowShadow(g);
}

/* ------------------------------------------------ black hole with an accretion disk and its lensed image */
export function blackHole() {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const x = c.getContext('2d');
  const grd = x.createRadialGradient(512, 512, 150, 512, 512, 512);
  grd.addColorStop(0, 'rgba(255,250,235,1)'); grd.addColorStop(0.18, 'rgba(255,214,140,1)'); grd.addColorStop(0.45, 'rgba(255,140,50,.85)'); grd.addColorStop(0.75, 'rgba(190,60,20,.35)'); grd.addColorStop(1, 'rgba(120,30,10,0)');
  x.fillStyle = grd; x.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const diskMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const disk = new THREE.Mesh(new THREE.RingGeometry(1.55, 4.4, 160, 1), diskMat);
  const uv = disk.geometry.attributes.uv, pos = disk.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); const f = (r - 1.55) / (4.4 - 1.55); const a = Math.atan2(pos.getY(i), pos.getX(i)); uv.setXY(i, 0.5 + Math.cos(a) * (0.15 + f * 0.35), 0.5 + Math.sin(a) * (0.15 + f * 0.35)); }
  disk.rotation.x = -Math.PI / 2 + 0.035; g.add(disk);
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.12, 2.3, 160, 1), diskMat.clone()); halo.material.opacity = 0.75; halo.name = 'halo'; g.add(halo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.025, 12, 200), new THREE.MeshBasicMaterial({ color: 0xffe9c2, toneMapped: false })); ring.name = 'photon'; g.add(ring);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 48), new THREE.MeshBasicMaterial({ color: 0x000000 })));
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sp = []; for (let i = 0; i < 500; i++) { const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), r = 20 + rnd() * 10; sp.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, sizeAttenuation: true, transparent: true, opacity: 0.7 })));
  return g;
}

/* ------------------------------------------------ two browser windows for the club websites */
function siteTex(kind) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1000;
  const x = c.getContext('2d');
  const F = '"Instrument Sans", Arial, sans-serif';
  if (kind === 'ess') {
    x.fillStyle = '#FBF4E4'; x.fillRect(0, 0, 1600, 1000);
    x.strokeStyle = 'rgba(29,48,83,.12)'; x.lineWidth = 2;
    for (let i = 0; i <= 1600; i += 50) { x.beginPath(); x.moveTo(i, 80); x.lineTo(i, 1000); x.stroke(); }
    for (let j = 80; j <= 1000; j += 50) { x.beginPath(); x.moveTo(0, j); x.lineTo(1600, j); x.stroke(); }
    x.fillStyle = '#1D3053'; x.fillRect(0, 0, 1600, 80);
    x.fillStyle = '#FBF4E4'; x.font = `600 30px ${F}`; x.fillText('ESS', 60, 52);
    x.fillStyle = '#1D3053'; x.font = `700 110px ${F}`; x.fillText('Engineering', 110, 380); x.fillText('Student Society', 110, 500);
    x.fillStyle = '#23A79E'; x.fillRect(110, 580, 300, 80); x.fillStyle = '#FBF4E4'; x.font = `600 34px ${F}`; x.fillText('Member card', 150, 632);
    x.strokeStyle = '#1D3053'; x.lineWidth = 4; x.strokeRect(1000, 260, 460, 460); x.beginPath(); x.arc(1230, 490, 150, 0, Math.PI * 2); x.stroke();
  } else {
    const gr = x.createLinearGradient(0, 0, 1600, 1000); gr.addColorStop(0, '#0b0b14'); gr.addColorStop(1, '#1b1240');
    x.fillStyle = gr; x.fillRect(0, 0, 1600, 1000);
    x.fillStyle = '#ffffff'; x.font = `700 150px ${F}`; x.fillText('AI Weekend', 110, 470);
    x.fillStyle = '#a1a1c6'; x.font = `500 46px ${F}`; x.fillText('AI Mission, MSFEA', 116, 560);
    x.fillStyle = '#7c6cff'; x.fillRect(116, 640, 280, 76);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function clubSites() {
  const g = new THREE.Group();
  const win = (kind) => {
    const w = new THREE.Group();
    w.add(rbox(5.2, 3.5, 0.08, 0.16, new THREE.MeshPhysicalMaterial({ color: 0xe8e8ed, roughness: 0.4 })));
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.22), new THREE.MeshBasicMaterial({ color: 0xd2d2d7 })); bar.position.set(0, 1.58, 0.045); w.add(bar);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.125), new THREE.MeshBasicMaterial({ map: siteTex(kind), toneMapped: false })); scr.position.set(0, -0.12, 0.045); w.add(scr);
    return w;
  };
  const a = win('aim'); a.position.set(2.7, 2.8, -1.7); a.rotation.y = -0.3; g.add(a);
  const b = win('ess'); b.position.set(-2.0, 1.95, 0.5); b.rotation.y = 0.2; g.add(b);
  return shadowShadow(g);
}

/* ------------------------------------------------ the Earth from space, lit by the real sun of this minute, with Beirut, Barcelona and the way between them.
   The pictures hold only the part of the world that can be seen (tools/render/earth.py). */
const PART = { west: -95, east: 135, south: -2, north: 82 };
const rad = (d) => (d * Math.PI) / 180;
const onBall = (lat, lon, r = 1) => new THREE.Vector3(r * Math.cos(rad(lat)) * Math.sin(rad(lon)), r * Math.sin(rad(lat)), r * Math.cos(rad(lat)) * Math.cos(rad(lon)));
export const sunNow = (now = new Date()) => {
  const day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5;
  return onBall(-23.44 * Math.cos((2 * Math.PI * (day + 11)) / 365), (12 - now.getUTCHours() - now.getUTCMinutes() / 60) * 15);
};
export function earth({ day, night, clouds }) {
  const sun = { value: sunNow() }, drift = { value: 0 }, turn = { value: new THREE.Matrix3() };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 192, 144), new THREE.ShaderMaterial({
    uniforms: { day: { value: day }, night: { value: night }, clouds: { value: clouds }, sun, drift },
    vertexShader: 'varying vec3 n; varying vec3 w; void main() { n = normal; w = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D day, night, clouds; uniform vec3 sun; uniform float drift; varying vec3 n; varying vec3 w;
      const float D = 57.29577951;
      vec2 at(vec3 p) { return vec2((atan(p.x, p.z) * D - (${PART.west.toFixed(1)})) / ${(PART.east - PART.west).toFixed(1)}, (asin(clamp(p.y, -1.0, 1.0)) * D - (${PART.south.toFixed(1)})) / ${(PART.north - PART.south).toFixed(1)}); }
      void main() {
        vec3 p = normalize(n), v = normalize(w); vec2 uv = at(p), move = vec2(drift, 0.0);
        vec3 land = texture2D(day, uv).rgb;
        float up = dot(p, sun), lit = smoothstep(-0.1, 0.22, up), sea = smoothstep(0.03, 0.16, land.b - land.r);
        float cloud = texture2D(clouds, uv + move).r, shade = texture2D(clouds, at(normalize(p + sun * 0.012)) + move).r;
        land = pow(land, vec3(0.86)) * 1.12;
        vec3 c = land * (1.0 - 0.42 * shade) * (0.42 + 0.78 * pow(max(up, 0.0), 0.6));
        c = mix(c, vec3(1.0, 1.0, 1.0) * (0.55 + 0.5 * pow(max(up, 0.0), 0.5)), cloud * 0.82);
        c = mix(c, c * vec3(1.12, 0.86, 0.7), smoothstep(0.32, 0.02, up) * 0.7);
        float city = smoothstep(0.12, 0.5, texture2D(night, uv).r);
        vec3 dark = land * vec3(0.09, 0.12, 0.2) + vec3(1.5, 1.1, 0.66) * city * (1.0 - 0.55 * cloud) + cloud * vec3(0.045, 0.055, 0.08);
        c = mix(dark, c, lit);
        float rim = pow(1.0 - clamp(v.z, 0.0, 1.0), 2.6);
        c += vec3(0.28, 0.55, 1.0) * rim * (0.12 + 0.75 * lit) + sea * lit * 0.05 * vec3(0.4, 0.7, 1.0);
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  // the thin blue air outside the edge
  const air = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { sun, turn },
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 sun; uniform mat3 turn; varying vec2 q; void main() { float r = length(q); if (r < 0.985) discard; float lit = smoothstep(-0.25, 0.3, dot(vec3(q / r, 0.0), turn * sun)); gl_FragColor = vec4(0.32, 0.6, 1.0, (0.1 + 0.6 * lit) * exp(-(max(r, 1.0) - 1.0) * 52.0)); }',
  }));
  air.position.z = -0.6; air.renderOrder = -1;
  const g = new THREE.Group(); g.add(ball);
  const flat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, toneMapped: false, depthWrite: opacity === 1 });
  const pins = [[33.89, 35.5], [41.39, 2.17]].map(([lat, lon]) => {
    const p = onBall(lat, lon, 1.004), dot = new THREE.Mesh(new THREE.CircleGeometry(0.0095, 32), flat(0xffffff)), ring = new THREE.Mesh(new THREE.RingGeometry(0.0165, 0.0205, 64), flat(0xffffff, 0.9));
    [dot, ring].forEach((m) => { m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); g.add(m); }); return { dot, ring };
  });
  const a = onBall(33.89, 35.5), b = onBall(41.39, 2.17);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => a.clone().lerp(b, i / 64).normalize().multiplyScalar(1.004 + 0.12 * Math.sin((Math.PI * i) / 64))));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0034, 10), flat(0xffffff));
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 20, 14), flat(0xffc42e)); g.add(tube, comet);
  g.rotation.set(rad(-15), rad(-19), 0);
  const holder = new THREE.Group(); holder.add(g);
  holder.userData = { pins, tube, curve, comet, air, light: (t) => { drift.value = t * 0.00012; sun.value = sunNow(); turn.value.setFromMatrix4(g.matrixWorld); } };
  return holder;
}

/* ------------------------------------------------ node graph narrowing into three agents */
export function graph() {
  const g = new THREE.Group();
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const nm = new THREE.MeshPhysicalMaterial({ color: 0x8e8e93, roughness: 0.3, metalness: 0.4 });
  const lm = new THREE.LineBasicMaterial({ color: 0x48484a, transparent: true, opacity: 0.8 });
  const agents = [[3.2, 1.6, -1], [3.2, 1.6, 0], [3.2, 1.6, 1]].map((p, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 24), M.glow([0x0a84ff, 0x30d158, 0xbf5af2][i], 1.4)); s.position.set(...p); g.add(s); return s; });
  for (let i = 0; i < 46; i++) {
    const x = -3.6 + rnd() * 4.6, spread = 1 - (x + 3.6) / 6;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), nm); s.position.set(x, 1.6 + (rnd() - 0.5) * 2.6 * spread, (rnd() - 0.5) * 3 * spread); g.add(s);
    if (x > 0.2) { const a = agents[Math.floor(rnd() * 3)]; g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([s.position, a.position]), lm)); }
  }
  return shadowShadow(g);
}

/* ------------------------------------------------ microcontroller board with sensors */
export function mcuBoard() {
  const g = new THREE.Group();
  g.add(at(rbox(5, 0.12, 3.2, 0.12, M.pcb(0x0a5aa8)), 0, 0.06, 0));
  g.add(at(rbox(1.8, 0.2, 0.5, 0.03, M.black()), 0.3, 0.2, 0.1));
  for (let i = 0; i < 14; i++) [0.32, -0.12].forEach((z) => g.add(at(box(0.05, 0.1, 0.08, M.silver()), -0.55 + i * 0.13, 0.13, z)));
  g.add(at(rbox(0.9, 0.5, 0.8, 0.04, M.silver()), -2.1, 0.31, -0.8));
  g.add(at(box(4.0, 0.3, 0.2, M.black()), 0, 0.21, -1.4));
  g.add(at(box(4.0, 0.3, 0.2, M.black()), 0, 0.21, 1.4));
  const s = rbox(0.8, 0.08, 1.8, 0.03, M.pcb(0x0e2a4d)); s.position.set(3.4, 0.05, 0.4); g.add(s);
  for (let i = 0; i < 5; i++) g.add(at(box(0.05, 0.02, 1.4, M.silver()), 3.2 + i * 0.1, 0.1, 0.5));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), M.glow(0xff9f0a, 2.5)), -1.2, 0.28, 1.0));
  return shadowShadow(g);
}

/* ------------------------------------------------ the 3ayn sensor cane, in metres, tip on the ground */
export function cane() {
  const g = new THREE.Group();
  const flat = (color, roughness = .5) => new THREE.MeshStandardMaterial({ color, roughness });
  const white = flat(0xf5f3ef, .34), red = flat(0xec3013, .42), frame = flat(0x24211f, .62), rubber = flat(0x1c1a19, .85), metal = flat(0xa39e98, .34), dark = flat(0x0a0a0c, .2);
  const tube = (r0, r1, y0, y1, mat) => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, y1 - y0, 36), mat), 0, (y0 + y1) / 2, 0));
  // tip, red section and three folding white sections with their joints
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.0115, 28, 20), red), 0, .0115, 0));
  tube(.0105, .0118, .011, .052, red); tube(.009, .0095, .052, .165, red);
  tube(.0089, .009, .165, .425, white); tube(.0088, .0089, .425, .685, white); tube(.0087, .0088, .685, .945, white);
  [.165, .425, .685].forEach((y) => tube(.0102, .0102, y - .0075, y + .0075, metal));
  // sensor module clamped ahead of the grip: two ultrasonic sensors, a status light and a USB C port
  [.862, .918].forEach((y) => tube(.0125, .0125, y - .0055, y + .0055, frame));
  g.add(at(rbox(.034, .076, .021, .004, frame), 0, .89, .0195), at(rbox(.03, .07, .002, .001, rubber), 0, .89, .0305));
  [-1, 1].forEach((s) => {
    const can = at(cyl(.0072, .011, metal, 28), s * .0082, .9, .0335), dish = at(cyl(.0055, .0015, dark, 24), s * .0082, .8988, .039);
    can.rotation.x = dish.rotation.x = Math.PI / 2 + .22; g.add(can, dish);
  });
  g.add(at(box(.019, .0026, .0012, red), 0, .867, .0312), at(box(.0092, .002, .0034, dark), 0, .8515, .0195));
  // grip, button under the thumb and wrist strap
  const line = [[.0092, .945], [.0128, .958], [.015, .985], [.0158, 1.015], [.0155, 1.045], [.0138, 1.072], [.0128, 1.088], [.0142, 1.1], [.0128, 1.11], [0, 1.117]];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(line.map(([r, y]) => new THREE.Vector2(r, y)), 40), rubber));
  const ring = at(new THREE.Mesh(new THREE.TorusGeometry(.0122, .0014, 12, 32), red), 0, .947, 0); ring.rotation.x = Math.PI / 2;
  const button = at(cyl(.0042, .0022, red, 24), 0, 1.05, .0152); button.rotation.x = Math.PI / 2;
  g.add(ring, button, at(new THREE.Mesh(new THREE.TorusGeometry(.021, .0022, 10, 36), rubber), 0, 1.128, 0));
  return shadowShadow(g);
}

export const builders = { gantry, edgeBox, blackHole, clubSites, spectrum, chip, piBoard, breadboard, keypad, fpgaBoard, serverStack, pipe, phone, laptop, clusters, signal, graph, mcuBoard, cane };
export { textTex, M };
