// Procedural models used by the live scenes and by the offline render studio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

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
export function chip({ label = ['HAS', ['RV32I  DUAL ISSUE', 44, 500]], size = 4 } = {}) {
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
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.66, s * 0.66), new THREE.MeshPhysicalMaterial({ map: textTex(label, { color: '#2b2d31', size: 150 }), transparent: true, roughness: 0.5, metalness: 0.6 }));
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
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: textTex([[k, 520, 500]], { color: '#f5f5f7', w: 512, h: 512 }), transparent: true }));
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
  const segTex = textTex([['8.8.8.8.8.8.8.8.', 180, 700]], { color: '#ff3b30', bg: '#120404', w: 1024, h: 256 });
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

/* ------------------------------------------------ car on a road with an influence ring */
export function car(color = 0xf5f5f7) {
  const g = new THREE.Group();
  g.add(at(rbox(1.0, 0.34, 2.1, 0.14, new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, metalness: 0.5, clearcoat: 1 })), 0, 0.33, 0));
  g.add(at(rbox(0.84, 0.3, 1.05, 0.14, M.glass(0x0b0b0c, 0.95)), 0, 0.6, -0.12));
  const w = M.black();
  [[-0.5, 0.65], [0.5, 0.65], [-0.5, -0.65], [0.5, -0.65]].forEach(([x, z]) => { const t = cyl(0.19, 0.16, w); t.rotation.z = Math.PI / 2; g.add(at(t, x, 0.19, z)); });
  [[-0.3, -1.06], [0.3, -1.06]].forEach(([x, z]) => g.add(at(box(0.22, 0.06, 0.02, M.glow(0xff3b30, 2)), x, 0.38, z)));
  return shadowShadow(g);
}
export function ring(color, rx = 1.6, rz = 2.6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.02;
  const f = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
  f.rotation.x = -Math.PI / 2; f.scale.set(rx, rz, 1); f.position.y = 0.015;
  const grp = new THREE.Group(); grp.add(m, f); return grp;
}
export function road(len = 60) {
  const g = new THREE.Group();
  g.add(at(box(9, 0.04, len, new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.9 })), 0, -0.02, 0));
  const lm = new THREE.MeshBasicMaterial({ color: 0x5a5c62 });
  [-3, 3].forEach((x) => g.add(at(box(0.08, 0.01, len, lm), x * 1.45, 0.01, 0)));
  for (let z = -len / 2; z < len / 2; z += 3) [-1.5, 1.5].forEach((x) => g.add(at(box(0.08, 0.01, 1.4, lm), x, 0.01, z)));
  return g;
}

/* ------------------------------------------------ the hero laptop: lid on a hinge, screen material exposed */
export function laptopPro() {
  const g = new THREE.Group();
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xc4c7cc, metalness: 1, roughness: 0.3 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.55, metalness: 0.2 });
  const W = 6, D = 4.1;
  g.add(at(rbox(W, 0.18, D, 0.08, alu, 6), 0, 0.09, 0));
  g.add(at(rbox(5.3, 0.012, 2.0, 0.05, dark), 0, 0.177, -0.62));
  const kw = 0.355, cols = 14, rows = 5;
  const keyGeo = new RoundedBoxGeometry(0.31, 0.03, 0.31, 2, 0.05);
  const keyMat = new THREE.MeshPhysicalMaterial({ color: 0x151517, roughness: 0.62, metalness: 0.1 });
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, cols * rows);
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r === rows - 1 && c >= 4 && c <= 9) continue;
    m4.makeTranslation(-((cols - 1) / 2) * kw + c * kw, 0.19, -1.4 + r * kw); keys.setMatrixAt(n++, m4);
  }
  keys.count = n; g.add(keys);
  g.add(at(rbox(6 * kw - 0.04, 0.03, 0.31, 0.05, keyMat), -((cols - 1) / 2) * kw + 6.5 * kw, 0.19, -1.4 + (rows - 1) * kw));
  g.add(at(rbox(2.5, 0.006, 1.5, 0.08, new THREE.MeshPhysicalMaterial({ color: 0xb6b9be, metalness: 1, roughness: 0.18 })), 0, 0.182, 1.12));
  const hinge = cyl(0.075, W - 1.4, dark); hinge.rotation.z = Math.PI / 2; g.add(at(hinge, 0, 0.21, -D / 2 + 0.07));

  const lid = new THREE.Group();
  lid.position.set(0, 0.23, -D / 2 + 0.06);
  const LH = 3.95;
  lid.add(at(rbox(W, LH, 0.1, 0.08, alu, 6), 0, LH / 2, 0));
  lid.add(at(rbox(W - 0.12, LH - 0.12, 0.012, 0.06, new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.12, clearcoat: 1 })), 0, LH / 2, 0.051));
  const screen = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
  lid.add(at(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.5), screen), 0, LH / 2 + 0.07, 0.059));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshPhysicalMaterial({ map: textTex(['HA'], { w: 512, h: 512, color: '#9a9da2', size: 260 }), transparent: true, metalness: 1, roughness: 0.25 }));
  logo.rotation.set(0, Math.PI, Math.PI); lid.add(at(logo, 0, LH / 2, -0.051));
  g.add(lid);
  shadowShadow(g);
  return { group: g, lid, screen };
}

// the screen shows a small version of the site: name and three project tiles
export function portfolioScreen(base = '') {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1280;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const F = '"Instrument Sans", -apple-system, "Helvetica Neue", Arial, sans-serif';
  const tiles = [['3ayn', '#fbeee4', '#1d1d1f', '3ayn'], ['Driver Index', '#000000', '#f5f5f7', 'driver-index'], ['Dataset Solver', '#ecebff', '#1d1d1f', 'automl']];
  const imgs = {};
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const draw = () => {
    g.fillStyle = '#f5f5f7'; g.fillRect(0, 0, 2048, 1280);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2048, 70);
    g.textBaseline = 'middle';
    g.fillStyle = '#1d1d1f'; g.font = `600 28px ${F}`; g.textAlign = 'left'; g.fillText('Hadi Al Shmaissani', 64, 35);
    g.fillStyle = '#6e6e73'; g.font = `500 26px ${F}`; g.textAlign = 'right'; g.fillText('Work      About      Skills      Courses      Contact', 1984, 35);
    g.textAlign = 'center'; g.fillStyle = '#1d1d1f'; g.font = `600 150px ${F}`; g.fillText('Hadi Al Shmaissani', 1024, 255);
    g.fillStyle = '#6e6e73'; g.font = `400 48px ${F}`; g.fillText('Electrical and Computer Engineering, AUB', 1024, 370);
    const tw = 600, th = 760, gap = 26, x0 = (2048 - (3 * tw + 2 * gap)) / 2, y0 = 470;
    tiles.forEach(([t, bg, ink, im], i) => {
      const x = x0 + i * (tw + gap);
      g.save(); rr(x, y0, tw, th, 40); g.fillStyle = bg; g.fill(); g.clip();
      g.fillStyle = ink; g.font = `600 52px ${F}`; g.fillText(t, x + tw / 2, y0 + 92);
      g.fillStyle = '#0066ff'; rr(x + tw / 2 - 95, y0 + 150, 190, 54, 27); g.fill();
      g.fillStyle = '#ffffff'; g.font = `500 24px ${F}`; g.fillText('View project', x + tw / 2, y0 + 177);
      if (imgs[im]) g.drawImage(imgs[im], x + 10, y0 + th - 440, tw - 20, (tw - 20) * 0.75);
      g.restore();
    });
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

/* ------------------------------------------------ dotted globe with Beirut, Barcelona and the arc between them */
export function globe(dots, { r = 2 } = {}) {
  const g = new THREE.Group();
  const v = (lat, lon, rad = r) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return new THREE.Vector3(rad * Math.cos(a) * Math.sin(b), rad * Math.sin(a), rad * Math.cos(a) * Math.cos(b)); };
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.992, 72, 54), new THREE.MeshPhysicalMaterial({ color: 0x16181d, roughness: 0.7, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.5 })));
  const pos = new Float32Array((dots.length / 2) * 3);
  for (let i = 0; i < dots.length; i += 2) { const p = v(dots[i], dots[i + 1], r * 1.003); pos.set([p.x, p.y, p.z], (i / 2) * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xa1a6ad, size: 0.042, sizeAttenuation: true, transparent: true, opacity: 0.95 })));
  const pin = (lat, lon, color) => {
    const p = v(lat, lon, r * 1.012);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshBasicMaterial({ color, toneMapped: false })); dot.position.copy(p);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
    ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2));
    g.add(dot, ring); return { dot, ring };
  };
  const pins = [pin(33.89, 35.5, 0xff9f0a), pin(41.39, 2.17, 0x4f9dff)];
  const a = v(33.89, 35.5, 1).normalize(), b = v(41.39, 2.17, 1).normalize();
  const pts = []; for (let i = 0; i <= 64; i++) { const t = i / 64; pts.push(a.clone().lerp(b, t).normalize().multiplyScalar(r * (1.012 + 0.24 * Math.sin(Math.PI * t)))); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.013, 8), new THREE.MeshBasicMaterial({ color: 0xffd08a, toneMapped: false }));
  g.add(tube);
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); g.add(comet);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const grd = x.createRadialGradient(128, 128, 60, 128, 128, 128); grd.addColorStop(0, 'rgba(90,140,255,.35)'); grd.addColorStop(0.55, 'rgba(90,140,255,.12)'); grd.addColorStop(1, 'rgba(90,140,255,0)');
  x.fillStyle = grd; x.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, transparent: true })); halo.scale.setScalar(r * 3.1); halo.renderOrder = -1;
  const holder = new THREE.Group(); holder.add(g); holder.add(halo);
  g.rotation.order = 'XYZ'; g.rotation.set((38 * Math.PI) / 180, (-19 * Math.PI) / 180, 0);
  holder.userData = { pins, tube, curve, comet, inner: g };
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

export const builders = { globe, gantry, edgeBox, blackHole, clubSites, laptopPro, spectrum, chip, piBoard, breadboard, keypad, fpgaBoard, serverStack, pipe, car, ring, road, phone, laptop, clusters, signal, graph, mcuBoard };
export { textTex, M };
