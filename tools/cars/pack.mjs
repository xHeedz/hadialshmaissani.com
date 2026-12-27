// Prepares the cars of the driver index road: node tools/cars/pack.mjs <folder with the original models> [name ...]
// Reads each original (see SOURCES), keeps only what the road camera can ever see, bakes the soft light and the sun into the
// corners and the ground, makes it small, and writes site/assets/models/cars/<name>.bin, read by assets/js/traffic-3d.js.
// Needs, in the folder of the originals: npm i @gltf-transform/core @gltf-transform/extensions draco3dgltf meshoptimizer
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import SOURCES from './sources.mjs';
const [from, ...only] = process.argv.slice(2), here = path.dirname(new URL(import.meta.url).pathname), OUT = path.join(here, '../../site/assets/models/cars');
const req = createRequire(path.resolve(from, 'x.js')), use = async (n) => { const m = await import(pathToFileURL(req.resolve(n)).href); return m.default && !m.NodeIO && !m.ALL_EXTENSIONS && !m.MeshoptEncoder ? m.default : m; };
const { NodeIO } = await use('@gltf-transform/core'), { ALL_EXTENSIONS } = await use('@gltf-transform/extensions'), draco = await use('draco3dgltf'), { MeshoptEncoder: ENC, MeshoptDecoder: DEC, MeshoptSimplifier: SIM } = await use('meshoptimizer');
await Promise.all([ENC.ready, DEC.ready, SIM.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule(), 'meshopt.decoder': DEC });
const SUN = norm([-.4, .84, .3]); // towards the sun: behind the cars, on the near side, so the side we look at is lit
function norm(v) { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* a picture of the depth (and of which triangle is on top) from a direction */
function shot(P, I, dir, res, ids = false) {
  const u = norm(cross(Math.abs(dir[1]) > .95 ? [1, 0, 0] : [0, 1, 0], dir)), v = cross(dir, u); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; const n = P.length / 3, A = new Float32Array(n), B = new Float32Array(n), C = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; A[i] = dot(p, u); B[i] = dot(p, v); C[i] = dot(p, dir); a0 = Math.min(a0, A[i]); a1 = Math.max(a1, A[i]); b0 = Math.min(b0, B[i]); b1 = Math.max(b1, B[i]); }
  const s = res / Math.max(a1 - a0, b1 - b0), w = Math.ceil((a1 - a0) * s) + 2, h = Math.ceil((b1 - b0) * s) + 2, Z = new Float32Array(w * h).fill(-1e9), D = ids ? new Int32Array(w * h).fill(-1) : null;
  for (let t = 0; t < I.length; t += 3) {
    const [i, j, k] = [I[t], I[t + 1], I[t + 2]], x0 = (A[i] - a0) * s + .5, y0 = (B[i] - b0) * s + .5, x1 = (A[j] - a0) * s + .5, y1 = (B[j] - b0) * s + .5, x2 = (A[k] - a0) * s + .5, y2 = (B[k] - b0) * s + .5, e = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(e) < 1e-9) continue; const X0 = Math.max(0, Math.floor(Math.min(x0, x1, x2))), X1 = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2))), Y0 = Math.max(0, Math.floor(Math.min(y0, y1, y2))), Y1 = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2)));
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const l1 = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / e, l2 = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / e; if (l1 < -.001 || l2 < -.001 || l1 + l2 > 1.001) continue; const z = C[i] + l1 * (C[j] - C[i]) + l2 * (C[k] - C[i]), q = y * w + x; if (z > Z[q]) { Z[q] = z; if (D) D[q] = t / 3; } }
  }
  // is a point lit from this direction, with soft edges
  const lit = (p, bias) => { const x = (dot(p, u) - a0) * s + .5, y = (dot(p, v) - b0) * s + .5, z = dot(p, dir) + bias, X = Math.floor(x), Y = Math.floor(y); let sum = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = X + i, b = Y + j, on = a < 0 || b < 0 || a >= w || b >= h || Z[b * w + a] <= z; if (on) sum += (i ? x - X : 1 - x + X) * (j ? y - Y : 1 - y + Y); } return sum; };
  return { D, lit };
}
const matMul = (m, p, w = 1) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12] * w, m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13] * w, m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14] * w];

/* one group of triangles: corners shared where place, turn and surface are the same */
class Group {
  constructor() { this.P = []; this.N = []; this.S = []; this.I = []; this.map = new Map(); }
  add(p, n, s) { const k = p.map((v) => Math.round(v * 2e4)).join() + '|' + n.map((v) => Math.round(v * 60)).join() + '|' + s; let i = this.map.get(k); if (i === undefined) { i = this.P.length / 3; this.P.push(...p); this.N.push(...n); this.S.push(s); this.map.set(k, i); } this.I.push(i); }
}
async function pack(name) {
  const src = SOURCES[name], doc = await io.read(path.resolve(from, src.file)), R = src.turn || ((p) => p), surfaces = [], surfaceOf = (s) => { const k = JSON.stringify(s); let i = surfaces.findIndex((q) => q.k === k); if (i < 0) i = surfaces.push({ ...s, k }) - 1; return i; };
  const parts = { body: new Group(), glass: new Group(), wheel: new Group() }, hubs = {}, wheelBox = {};
  const walk = (node, trail) => {
    const names = [...trail, node.getName()], id = names.join('/'), mesh = node.getMesh(); if (src.skip && src.skip.test(id)) return;
    if (mesh) for (const prim of mesh.listPrimitives()) {
      const m = prim.getMaterial(), mat = m ? m.getName() : '', surf = src.surface(mat, id, m ? m.getBaseColorFactor() : [1, 1, 1, 1], m); if (!surf) continue;
      const M = node.getWorldMatrix(), pa = prim.getAttribute('POSITION'), na = prim.getAttribute('NORMAL'), ix = prim.getIndices(), n = ix ? ix.getCount() : pa.getCount(), wheel = src.wheel(id, mat), e = [];
      const flip = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]) < 0;
      const g = wheel ? (parts['wheel:' + wheel] ||= new Group()) : parts[surf.glass ? 'glass' : 'body'], s = surfaceOf(surf);
      for (let t = 0; t < n; t += 3) { const tri = [0, flip ? 2 : 1, flip ? 1 : 2].map((o) => { const i = ix ? ix.getScalar(t + o) : t + o; return [R(matMul(M, pa.getElement(i, e))), norm(R(matMul(M, na.getElement(i, e), 0)))]; });
        const f = cross(tri[1][0].map((v, i) => v - tri[0][0][i]), tri[2][0].map((v, i) => v - tri[0][0][i])); if (Math.hypot(...f) < 1e-10) continue; const at = surf.sides && tri[0][0][2] > 0 ? surfaceOf({ ...surf, lamp: surf.lamp + 1 }) : s; tri.forEach(([p, q]) => g.add(p, q, at)); }
    }
    node.listChildren().forEach((c) => walk(c, names));
  };
  doc.getRoot().listScenes()[0].listChildren().forEach((n) => walk(n, []));
  // size and place: the wheels stand on the ground and the middle of the car is at 0
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const every = Object.values(parts).filter((g) => g.I.length); every.forEach((g) => { for (let i = 0; i < g.P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], g.P[i]); hi[i % 3] = Math.max(hi[i % 3], g.P[i]); } });
  const k = src.length ? src.length / (hi[0] - lo[0]) : 1, mid = [(lo[0] + hi[0]) / 2, 0, (lo[2] + hi[2]) / 2]; const wk = Object.keys(parts).filter((q) => q.startsWith('wheel:')); let ground = lo[1]; if (wk.length) { ground = 1e9; wk.forEach((q) => { const P = parts[q].P; for (let i = 1; i < P.length; i += 3) ground = Math.min(ground, P[i]); }); } mid[1] = ground;
  every.forEach((g) => { for (let i = 0; i < g.P.length; i++) g.P[i] = (g.P[i] - mid[i % 3]) * k; });
  const wheels = wk.map((q) => { const P = parts[q].P, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; P.forEach((v, i) => { a[i % 3] = Math.min(a[i % 3], v); b[i % 3] = Math.max(b[i % 3], v); }); return { q, c: a.map((v, i) => (v + b[i]) / 2), r: (b[1] - a[1]) / 2, w: b[2] - a[2] }; });
  // the whole car as one, for light and for what hides what
  const solid = { P: [], I: [] }, full = { P: [], I: [], who: [] };
  every.forEach((g) => { if (g !== parts.glass) { const o = solid.P.length / 3; for (const v of g.P) solid.P.push(v); for (const i of g.I) solid.I.push(i + o); } });
  const seenBy = new Map(); { let at = 0; every.filter((g) => g !== parts.glass).forEach((g) => { seenBy.set(g, [at, new Uint8Array(g.I.length / 3)]); at += g.I.length / 3; }); }
  const order = [...seenBy.keys()], find = (t) => { for (let i = order.length - 1; i >= 0; i--) { const [a, S] = seenBy.get(order[i]); if (t >= a) return [S, t - a]; } };
  // the road camera leans back between 0 and 55 degrees and a car never turns more than a quarter of a right angle
  if (!src.whole) for (const lean of [.15, .45, .75, .98]) for (const yaw of [-.4, -.2, 0, .2, .4]) { const d = norm([Math.sin(yaw) * Math.sin(lean), Math.cos(lean), Math.cos(yaw) * Math.sin(lean)]), { D } = shot(solid.P, solid.I, d, 2600, true); for (const t of D) if (t >= 0) { const [S, i] = find(t); S[i] = 1; } }
  // soft light from the sky, and the sun with a soft edge
  const sky = [], suns = []; for (let i = 0; i < 110; i++) { const y = 1 - (i + .5) / 110 * .97, a = i * 2.39996, r = Math.sqrt(1 - y * y); sky.push([[Math.cos(a) * r, y, Math.sin(a) * r], null]); } for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = .045 * Math.sqrt((i + .5) / 14); suns.push([norm([SUN[0] + Math.cos(a) * r, SUN[1], SUN[2] + Math.sin(a) * r]), null]); }
  sky.forEach((s) => (s[1] = shot(solid.P, solid.I, s[0], 420))); suns.forEach((s) => (s[1] = shot(solid.P, solid.I, s[0], 1500)));
  const light = (p, n) => { const o = p.map((v, i) => v + n[i] * .012); let a = 0, w = 0; for (const [d, s] of sky) { const c = dot(d, n); if (c <= 0) continue; w += c; a += c * s.lit(o, .02); } let q = 0; for (const [d, s] of suns) q += s.lit(o, .012); return [w ? .12 + .88 * a / w : .12, q / suns.length]; };
  const half = [hi[0] - lo[0], 0, hi[2] - lo[2]].map((v) => v * k / 2), GW = 160, GH = 96, box = [half[0] + 1.3, half[2] + 1.3], shade = Buffer.alloc(GW * GH * 2);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const p = [((i + .5) / GW * 2 - 1) * box[0], .004, ((j + .5) / GH * 2 - 1) * box[1]]; let a = 0, w = 0; for (const [d, s] of sky) { w += d[1]; a += d[1] * s.lit(p, .01); } let q = 0; for (const [, s] of suns) q += s.lit(p, .01); shade[(j * GW + i) * 2] = 255 * (1 - a / w); shade[(j * GW + i) * 2 + 1] = 255 * (1 - q / suns.length); }

  const chunks = [], meta = { name, length: +(half[0] * 2).toFixed(3), width: +(half[2] * 2).toFixed(3), height: +((hi[1] - mid[1]) * k).toFixed(3), sun: SUN.map((v) => +v.toFixed(4)), shade: { w: GW, h: GH, box: box.map((v) => +v.toFixed(3)) }, wheels: wheels.map((w) => [...w.c, w.r].map((v) => +v.toFixed(4))), parts: {} }; let at = 0; const push = (b) => { const s = [at, b.length]; chunks.push(b); at += b.length; const pad = (4 - at % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); at += pad; } return s; };
  // a wheel from the near side serves for all four, so it must be round about its own axle: one that was modelled turned to a side wobbles
  for (const w of wheels) { const P = parts[w.q].P; let z0 = 9, z1 = -9; for (let i = 0; i < P.length; i += 3) if (Math.hypot(P[i] - w.c[0], P[i + 1] - w.c[1]) > w.r * .97) { z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); } w.tread = z1 - z0; if (Math.abs(w.tread - w.w) > .12 || w.w > .42) throw new Error(`${name}: wheel ${w.q} is not straight (${w.w.toFixed(2)} m wide)`); }
  const near = wheels.filter((w) => w.c[2] > 0).sort((a, b) => b.c[0] - a.c[0])[src.wheelFrom || 0];
  const emit = (label, g, budget, err, centre) => {
    let I = Uint32Array.from(g.I); const mark = seenBy.get(g);
    if (mark && !src.whole) { // keep what is seen, and its neighbours, so that no gap opens
      const see = mark[1], v = new Uint8Array(g.P.length / 3), near = new Map(), key = (i) => `${Math.round(g.P[i * 3] * 2e3)},${Math.round(g.P[i * 3 + 1] * 2e3)},${Math.round(g.P[i * 3 + 2] * 2e3)}`, K = Array.from(v, (_, i) => key(i)); see.forEach((s, t) => { if (s) for (let o = 0; o < 3; o++) near.set(K[g.I[t * 3 + o]], 1); });
      const keep = []; see.forEach((s, t) => { if (s || near.has(K[g.I[t * 3]]) || near.has(K[g.I[t * 3 + 1]]) || near.has(K[g.I[t * 3 + 2]])) keep.push(g.I[t * 3], g.I[t * 3 + 1], g.I[t * 3 + 2]); }); I = Uint32Array.from(keep);
    }
    const n = g.P.length / 3, pos = Float32Array.from(g.P), before = I.length / 3, att = new Float32Array(n * 4); for (let i = 0; i < n; i++) { att[i * 4] = g.N[i * 3]; att[i * 4 + 1] = g.N[i * 3 + 1]; att[i * 4 + 2] = g.N[i * 3 + 2]; att[i * 4 + 3] = g.S[i]; }
    let e = 0; if (I.length / 3 > budget) { [I, e] = SIM.simplifyWithAttributes(I, pos, 3, att, 4, [.35, .35, .35, 4], null, budget * 3, err, ['Prune']); }
    const [remap, count] = ENC.reorderMesh(I, true, true), PB = new Int16Array(count * 4), NB = new Int8Array(count * 4), CB = new Uint8Array(count * 4), SB = new Uint8Array(count * 4), reach = Math.max(half[0], hi[1] - lo[1], 2) * 1.02;
    for (let i = 0; i < n; i++) { const o = remap[i]; if (o === 0xffffffff) continue; const p = [0, 1, 2].map((a) => g.P[i * 3 + a]), q = [0, 1, 2].map((a) => g.N[i * 3 + a]), s = surfaces[g.S[i]], [ao, sun] = centre ? [Math.max(.35, light(p, q)[0]), 1] : light(p, q); for (let a = 0; a < 3; a++) { PB[o * 4 + a] = Math.round((p[a] - (centre ? centre[a] : 0)) / reach * 32767); NB[o * 4 + a] = Math.round(q[a] * 127); CB[o * 4 + a] = Math.round(255 * Math.pow(Math.min(1, s.color[a]), 1 / 2.2)); } CB[o * 4 + 3] = (s.lamp || 0) * 16; SB[o * 4] = Math.round(s.rough * 255); SB[o * 4 + 1] = Math.round(s.metal * 255); SB[o * 4 + 2] = Math.round(ao * 255); SB[o * 4 + 3] = Math.round(sun * 255); }
    const enc = (a, size) => push(Buffer.from(ENC.encodeVertexBuffer(new Uint8Array(a.buffer), count, size)));
    meta.parts[label] = { verts: count, tris: I.length / 3, reach, pos: enc(PB, 8), nor: enc(NB, 4), col: enc(CB, 4), srf: enc(SB, 4), idx: push(Buffer.from(ENC.encodeIndexBuffer(new Uint8Array(I.buffer, I.byteOffset, I.byteLength), I.length, 4))) };
    console.log(' ', label, before, '->', I.length / 3, 'triangles, error', e.toFixed(5));
  };
  const B = src.budget || {}; emit('body', parts.body, B.body || 26000, .004); if (parts.glass.I.length) emit('glass', parts.glass, B.glass || 1600, .004); if (near) meta.radius = +near.r.toFixed(4); if (near) emit('wheel', parts[near.q], B.wheel || 3800, .006, near.c);
  meta.shade.at = push(shade); const j = Buffer.from(JSON.stringify(meta)), head = Buffer.alloc(4); head.writeUInt32LE(j.length); const pad = Buffer.alloc((4 - (j.length % 4)) % 4, 32); head.writeUInt32LE(j.length + pad.length);
  fs.mkdirSync(OUT, { recursive: true }); const all = Buffer.concat([head, j, pad, ...chunks]); fs.writeFileSync(`${OUT}/${name}.bin`, all); console.log(name, meta.length, 'x', meta.width, 'x', meta.height, 'm,', wheels.length, 'wheels', JSON.stringify(meta.wheels), Math.round(all.length / 1024), 'KB');
}
for (const n of only.length ? only : Object.keys(SOURCES)) await pack(n);
