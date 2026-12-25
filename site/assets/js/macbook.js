// The laptop on the home page: a silver MacBook Pro without a logo, lit by one soft even light.
// Units: 1 is 5 cm. The lid turns on `lid.rotation.x`: PI / 2 is closed, about -0.3 is open.
import * as THREE from 'three';

const W = 6.25, D = 4.42, R = 0.235, BASE = 0.2, LID = 0.082, PITCH = 0.38;
const at = (o, x, y, z) => (o.position.set(x, y, z), o);

function outline(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}

// a milled plate: rounded corners in plan and a small round edge, with exact normals so the metal reflects cleanly
function plate(w, h, r, t, b, seg = 5, curve = 14) {
  const g = new THREE.ExtrudeGeometry(outline(w, h, r), { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, b - t / 2);
  const p = g.attributes.position, n = g.attributes.normal, ix = w / 2 - r, iy = h / 2 - r, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getZ(i)) > 0.9999) continue; // the two flat faces
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), dx = x - Math.min(ix, Math.max(-ix, x)), dy = y - Math.min(iy, Math.max(-iy, y)), l = Math.hypot(dx, dy) || 1;
    const side = Math.min(1, Math.max(0, (l - (r - b)) / b)), up = Math.max(0, Math.abs(z) - (t / 2 - b)) / b;
    v.set((dx / l) * side, (dy / l) * side, Math.sign(z) * up).normalize(); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// one row of keys: [label, width in units]
const row = (s) => s.split(' ').map((k) => { const [l, u] = k.split(':'); return [l, u ? +u : 1]; });
const ROWS = [
  row('esc:1.5 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 _'),
  row('` 1 2 3 4 5 6 7 8 9 0 - = delete:1.5'),
  row('tab:1.5 Q W E R T Y U I O P [ ] \\'),
  row("caps:1.75 A S D F G H J K L ; ' return:1.75"),
  row('shift:2.25 Z X C V B N M , . / shift:2.25'),
  row('fn control option command:1.25 _:5 command:1.25 option < ^ >'),
];

function keyboard() {
  const g = new THREE.Group(), kw = 14.5 * PITCH, kh = ROWS.length * PITCH, gap = 0.045;
  const well = new THREE.Mesh(plate(kw + 0.05, kh + 0.05, 0.07, 0.012, 0.004, 2, 6), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 }));
  well.rotation.x = -Math.PI / 2; g.add(well);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.5, metalness: 0, envMapIntensity: 0.42 });
  const sets = new Map(), m = new THREE.Matrix4(), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2), labels = [];
  const add = (u, h, x, z) => { const k = `${u}:${h}`; if (!sets.has(k)) sets.set(k, { u, h, list: [] }); sets.get(k).list.push(m.makeTranslation(x, 0.016, z).multiply(flat).clone()); };
  ROWS.forEach((r, j) => {
    let x = -kw / 2; const z = -kh / 2 + (j + 0.5) * PITCH;
    r.forEach(([l, u]) => {
      const cx = x + (u * PITCH) / 2;
      if (l === '^') { add(u, 0.5, cx, z - PITCH / 4 + 0.006); add(u, 0.5, cx, z + PITCH / 4 - 0.006); } else add(u, l === '<' || l === '>' ? 0.5 : 1, cx, l === '<' || l === '>' ? z + PITCH / 4 - 0.006 : z);
      labels.push([l, u, cx, z]); x += u * PITCH;
    });
  });
  sets.forEach(({ u, h, list }) => {
    const hh = h === 1 ? PITCH - gap : PITCH / 2 - gap / 2 - 0.006, i = new THREE.InstancedMesh(plate(u * PITCH - gap, hh, h === 1 ? 0.045 : 0.03, 0.026, 0.008, 2, 5), mat, list.length);
    list.forEach((q, k) => i.setMatrixAt(k, q)); g.add(i);
  });
  // the letters on the keys
  const S = 2048 / kw, tex = canvas(2048, Math.round(kh * S), (c, w, h) => {
    c.fillStyle = '#e9e9ec'; c.textBaseline = 'middle';
    labels.forEach(([l, u, cx, z]) => {
      if (l === '_') return; const x = (cx + kw / 2) * S, y = (z + kh / 2) * S, word = l.length > 1 && !/^F\d/.test(l), half = (u * PITCH * S) / 2 - 18;
      if (/[<^>]/.test(l)) { const tri = (ax, ay, a) => { c.save(); c.translate(ax, ay); c.rotate(a); c.beginPath(); c.moveTo(0, -8); c.lineTo(8, 6); c.lineTo(-8, 6); c.fill(); c.restore(); }; const q = (PITCH * S) / 4; if (l === '<') tri(x, y + q, -Math.PI / 2); else if (l === '>') tri(x, y + q, Math.PI / 2); else { tri(x, y - q, 0); tri(x, y + q, Math.PI); } return; }
      c.font = `500 ${word ? 24 : l[0] === 'F' && l.length > 1 ? 24 : 46}px "Instrument Sans", "Helvetica Neue", Arial, sans-serif`;
      if (word) { const right = cx > 0; c.textAlign = right ? 'right' : 'left'; c.fillText(l, x + (right ? half : -half), y + 32); } else { c.textAlign = 'center'; c.fillText(l, x, y); }
    });
  });
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(kw, kh), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.86 }));
  ink.rotation.x = -Math.PI / 2; g.add(at(ink, 0, 0.0305, 0));
  return g;
}

export function macbook() {
  const g = new THREE.Group();
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xc9cbcf, metalness: 1, roughness: 0.34 });
  const black = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.6 });
  const lay = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; return m; };

  g.add(at(lay(plate(W, D, R, BASE, 0.05, 6, 18), alu), 0, BASE / 2, 0));
  g.add(at(keyboard(), 0, BASE + 0.002, -0.72));

  // speaker holes on both sides of the keyboard
  const holes = canvas(128, 1280, (c) => { c.fillStyle = '#0a0a0c'; for (let y = 8; y < 1280; y += 16) for (let x = 8; x < 128; x += 16) { c.beginPath(); c.arc(x, y, 4.4, 0, 7); c.fill(); } });
  [-1, 1].forEach((s) => { const p = lay(new THREE.PlaneGeometry(0.2, 2.2), new THREE.MeshBasicMaterial({ map: holes, transparent: true, opacity: 0.75, depthWrite: false })); g.add(at(p, s * 2.92, BASE + 0.0015, -0.72)); });

  // trackpad: a hairline gap, then glass in the same silver
  g.add(at(lay(plate(2.68, 1.62, 0.09, 0.004, 0.001, 1, 8), new THREE.MeshStandardMaterial({ color: 0x55575b, roughness: 0.7 })), 0, BASE, 1.3));
  g.add(at(lay(plate(2.66, 1.6, 0.08, 0.004, 0.001, 1, 8), new THREE.MeshPhysicalMaterial({ color: 0xc3c5c9, metalness: 1, roughness: 0.27 })), 0, BASE + 0.0015, 1.3));
  // the scoop for the thumb
  g.add(at(lay(plate(1.05, 0.05, 0.024, 0.02, 0.008, 2, 6), new THREE.MeshStandardMaterial({ color: 0x3c3d41, roughness: 0.7, metalness: 0.6 })), 0, BASE - 0.0085, D / 2 - 0.03));

  // ports, then feet
  const port = (s, z, w, h) => { const p = new THREE.Mesh(plate(w, h, h / 2 - 0.001, 0.012, 0.002, 1, 6), black); p.rotation.y = Math.PI / 2; g.add(at(p, s * (W / 2 - 0.003), BASE / 2, z)); };
  port(-1, -1.62, 0.3, 0.07); port(-1, -1.1, 0.18, 0.06); port(-1, -0.74, 0.18, 0.06); port(-1, -0.42, 0.075, 0.075); port(1, -1.5, 0.3, 0.09); port(1, -1.05, 0.18, 0.06); port(1, -0.5, 0.48, 0.045);
  [[-2.6, -1.75], [2.6, -1.75], [-2.6, 1.75], [2.6, 1.75]].forEach(([x, z]) => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.03, 32), black), x, -0.012, z)));

  const lid = new THREE.Group(); lid.position.set(0, BASE + LID / 2 + 0.006, -D / 2 + 0.012);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, W - 1.1, 24), black); hinge.rotation.z = Math.PI / 2; g.add(at(hinge, 0, BASE + 0.03, -D / 2 + 0.07));
  lid.add(at(new THREE.Mesh(plate(W, D, R, LID, 0.03, 5, 18), alu), 0, D / 2, 0));
  lid.add(at(new THREE.Mesh(plate(W - 0.05, D - 0.05, R - 0.025, 0.008, 0.003, 2, 18), new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.12, metalness: 0, specularIntensity: 0.6, envMapIntensity: 0.14 })), 0, D / 2, LID / 2));
  // the picture is added on top of the glass, so a dark screen still reflects the room
  const screen = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const show = new THREE.Mesh(new THREE.PlaneGeometry(6.04, 3.92), screen); lid.add(at(show, 0, D / 2 + 0.13, LID / 2 + 0.0055));
  g.add(lid);

  return { group: g, lid, screen };
}

// what the metal reflects: one big soft sky, brighter above than below and a touch brighter towards the camera.
// It has no lamps and no edges, so nothing slides over the lid while the laptop turns: the metal only gets slowly lighter or darker.
export function studio(renderer, scene) {
  const geo = new THREE.SphereGeometry(20, 48, 32), p = geo.attributes.position, c = new Float32Array(p.count * 3), v = new THREE.Vector3();
  const LEVELS = [[-1, 0.14], [-0.4, 0.24], [0.05, 0.42], [0.8, 0.95], [1, 1.02]];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const k = Math.max(1, LEVELS.findIndex(([h]) => v.y <= h + 1e-6)), [h0, a] = LEVELS[k - 1], [h1, b] = LEVELS[k], t = Math.max(0, Math.min(1, (v.y - h0) / (h1 - h0)));
    const e = (a + (b - a) * t * t * (3 - 2 * t)) * (1 + 0.12 * v.z);
    c[i * 3] = e; c[i * 3 + 1] = e; c[i * 3 + 2] = e * 1.02;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const room = new THREE.Scene(); room.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const gen = new THREE.PMREMGenerator(renderer); scene.environment = gen.fromScene(room, 0.04, 0.1, 60).texture; scene.environmentIntensity = 1; gen.dispose();
  scene.children.filter((o) => o.isDirectionalLight).forEach((o) => scene.remove(o));
}

// the shadow it stands on, drawn once: a soft dark patch, only seen on a light page
export function shade() {
  const tex = canvas(512, 384, (c, w, h) => { c.filter = 'blur(26px)'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(70, 66, w - 140, h - 132, 24); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 512 / 372, D * 384 / 252), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  m.rotation.x = -Math.PI / 2; m.position.y = -0.03; m.renderOrder = -1; return m;
}
