// The cars of the driver index road in live 3D: real models (assets/models/cars, prepared by tools/cars/pack.mjs), drawn from the
// camera of the road, each kind in a few draw calls. The wheels turn with the speed, the front ones steer, and the body leans.
// The soft light and the sun are baked into the corners of the models and into a picture of the ground under each car.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { FLAT, RISE, KIND, CARS } from './traffic-cars.js';

const MAX = 16; // cars of one kind in the picture
const here = new URL(import.meta.url);
async function read(kind) {
  const at = new URL(`../models/cars/${kind}.bin`, here); at.search = here.search;
  const res = await fetch(at); if (!res.ok) throw new Error(kind); const b = await res.arrayBuffer(); await MeshoptDecoder.ready;
  const n = new DataView(b).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), bytes = ([o, l]) => new Uint8Array(b, 4 + n + o, l);
  const vertex = (p, k, size) => { const out = new Uint8Array(p.verts * size); MeshoptDecoder.decodeVertexBuffer(out, p.verts, size, bytes(p[k])); return out.buffer; };
  const geo = (p) => {
    const g = new THREE.BufferGeometry(), ix = new Uint8Array(p.tris * 12); MeshoptDecoder.decodeIndexBuffer(ix, p.tris * 3, 4, bytes(p.idx));
    const four = (a) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), 3, 0, true);
    g.setAttribute('position', four(new Int16Array(vertex(p, 'pos', 8)))); g.setAttribute('normal', four(new Int8Array(vertex(p, 'nor', 4))));
    g.setAttribute('tint', new THREE.BufferAttribute(new Uint8Array(vertex(p, 'col', 4)), 4, true)); g.setAttribute('surf', new THREE.BufferAttribute(new Uint8Array(vertex(p, 'srf', 4)), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix.buffer), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); g.userData.reach = p.reach; return g;
  };
  return { meta, geo: Object.fromEntries(Object.entries(meta.parts).map(([k, p]) => [k, geo(p)])), shade: bytes(meta.shade.at) };
}

// one material for everything solid. tint.a says what a corner belongs to: 1 paint, 2 brake light, 3 left signal, 4 right signal, 5 head light
const HEAD_V = 'attribute vec4 tint, surf; attribute vec4 paint, lamps; varying vec4 vTint, vSurf, vPaint, vLamps;\n';
const patch = (m) => { m.onBeforeCompile = (s) => {
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTint = tint; vSurf = surf; vPaint = paint; vLamps = lamps;');
  s.fragmentShader = 'varying vec4 vTint, vSurf, vPaint, vLamps;\n' + s.fragmentShader
    .replace('#include <color_fragment>', `float part = floor(vTint.a * 255. / 16. + .5); bool painted = part == 1.; diffuseColor.rgb = pow(vTint.rgb, vec3(2.2)); if (painted) diffuseColor.rgb = vPaint.rgb;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = painted ? .42 : vSurf.r;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = painted ? vPaint.a : vSurf.g;')
    .replace('#include <emissivemap_fragment>', `if (part == 2.) totalEmissiveRadiance = vec3(1., .03, .02) * (.22 + 2.6 * vLamps.x); if (part == 3.) totalEmissiveRadiance = vec3(1., .36, .02) * 2.6 * vLamps.y; if (part == 4.) totalEmissiveRadiance = vec3(1., .36, .02) * 2.6 * vLamps.z; if (part == 5.) totalEmissiveRadiance = vec3(.9, .95, 1.) * .55;`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = painted ? 1. : 0.;')
    .replace('#include <aomap_fragment>', `float open = vSurf.b, sunlit = vSurf.a; reflectedLight.directDiffuse *= sunlit; reflectedLight.directSpecular *= sunlit; reflectedLight.indirectDiffuse *= open; float shut = smoothstep(.12, .75, open); reflectedLight.indirectSpecular *= shut; clearcoatSpecularDirect *= sunlit; clearcoatSpecularIndirect *= shut;`);
}; return m; };

// what the cars reflect: a bright sky with a broad cloud, a darker horizon, and the road below
function sky(renderer) {
  const s = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 d; void main() { vec3 n = normalize(d); float h = n.y;
    vec3 c = mix(vec3(.95, .98, 1.02), vec3(.42, .56, .82), smoothstep(.02, .9, h)) * 1.0;
    float cloud = smoothstep(.16, .5, h) * smoothstep(.98, .6, h) * smoothstep(-.35, .5, sin(n.x * 5. + n.z * 2.4 + 1.) * .5 + .3 * sin(n.x * 11. - n.z * 7.)); c = mix(c, vec3(1.7), cloud * .75);
    c = mix(vec3(.075, .078, .086), c, smoothstep(-.02, .03, h)); c = mix(c, vec3(.16, .17, .18), smoothstep(.1, .02, h) * smoothstep(-.02, .02, h)); gl_FragColor = vec4(c, 1.); }` }));
  s.add(dome); const gen = new THREE.PMREMGenerator(renderer), t = gen.fromScene(s, 0, .1, 100).texture; gen.dispose(); return t;
}

export async function cars3d(kinds = Object.keys(KIND)) {
  const canvas = document.createElement('canvas'); let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) { return null; }
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.setClearColor(0, 0); renderer.setPixelRatio(1);
  const models = await Promise.all(kinds.map(read)), scene = new THREE.Scene(); scene.environment = sky(renderer); scene.environmentIntensity = .8;
  const sun = new THREE.DirectionalLight('#fff3e2', 2.3); sun.position.set(...models[0].meta.sun).multiplyScalar(20); scene.add(sun);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120); cam.position.set(0, FLAT, RISE).multiplyScalar(60); cam.up.set(0, RISE, -FLAT); cam.lookAt(0, 0, 0);
  const solid = patch(new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .03 }));
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0a0d11', roughness: .03, metalness: 0, transparent: true, opacity: .78, ior: 2.1, depthWrite: false });
  const kit = {}, M = new THREE.Matrix4(), B = new THREE.Matrix4(), T = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3(), scale = new THREE.Vector3();
  models.forEach(({ meta, geo, shade }, i) => {
    const mesh = (g, m, n, order) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.renderOrder = order; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); return o; };
    const k = (kit[kinds[i]] = { meta, reach: {} }), extra = (g, n) => ['paint', 'lamps'].map((name) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; });
    k.body = mesh(geo.body, solid, MAX, 1); [k.paint, k.lamps] = extra(geo.body, MAX);
    if (meta.rims) { const from = models[kinds.indexOf(meta.rims)]; if (from) { geo.wheel = from.geo.wheel.clone(); k.rim = from.meta.wheels[0][3]; } }
    if (geo.wheel) { k.wheel = mesh(geo.wheel, solid, MAX * 4, 1); extra(geo.wheel, MAX * 4); }
    if (geo.glass) k.glass = mesh(geo.glass, glass, MAX, 3);
    const t = new THREE.DataTexture(shade, meta.shade.w, meta.shade.h, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    const [w, h] = meta.shade.box, plane = new THREE.PlaneGeometry(w * 2, h * 2).rotateX(-Math.PI / 2);
    // drawn before the cars (custom blending keeps it out of the see through pass). The ground: how much of the sky and of the sun the car takes away
    k.shade = mesh(plane, new THREE.ShaderMaterial({ blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, depthWrite: false, depthTest: false, uniforms: { map: { value: t } }, vertexShader: 'varying vec2 u; void main() { u = vec2(uv.x, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { vec2 s = texture2D(map, u).rg; float k = 1. - (1. - .62 * s.r) * (1. - .58 * s.g); vec2 e = smoothstep(vec2(0.), vec2(.05), min(u, 1. - u)); gl_FragColor = vec4(.012, .014, .02, k * e.x * e.y); }' }), MAX, 0);
  });
  const paints = Object.fromEntries(Object.entries(CARS).map(([n, [, hex, , metal = .25]]) => { const c = new THREE.Color(hex); return [n, [c.r, c.g, c.b, metal]]; }));
  let w = 0, h = 0;
  // list: { car, kind, x, y (metres from the left edge, and across the road from the middle), yaw, roll, pitch, turn, steer, brake, left, right, size }
  // cy: where the middle of the road is, in pixels from the top
  const draw = (list, W, H, ppm, cy) => {
    if (W !== w || H !== h) { renderer.setSize(W, H, false); w = W; h = H; }
    cam.left = 0; cam.right = W / ppm; cam.top = cy / ppm; cam.bottom = (cy - H) / ppm; cam.updateProjectionMatrix();
    const n = {}; for (const k in kit) n[k] = 0;
    for (const c of list) {
      const k = kit[c.kind]; if (!k || n[c.kind] >= MAX) continue; const i = n[c.kind]++, s = c.size || 1;
      M.compose(V.set(c.x, 0, c.y), Q.setFromEuler(E.set(0, -c.yaw, 0)), scale.set(s, s, s)); k.shade.setMatrixAt(i, M);
      // the body leans round the height of the axles; the wheels stay on the road
      B.compose(V.set(0, .35, 0), Q.setFromEuler(E.set(c.roll || 0, 0, c.pitch || 0)), one).multiply(T.makeTranslation(0, -.35, 0)).premultiply(M);
      k.body.setMatrixAt(i, T.copy(B).scale(V.setScalar(k.body.geometry.userData.reach))); if (k.glass) k.glass.setMatrixAt(i, T.copy(B).scale(V.setScalar(k.glass.geometry.userData.reach)));
      k.paint.setXYZW(i, ...paints[c.car]); k.lamps.setXYZW(i, c.brake || 0, c.left || 0, c.right || 0, 1);
      if (k.wheel) k.meta.wheels.forEach(([x, y, z, radius], j) => { const r = k.wheel.geometry.userData.reach * (k.rim ? radius / k.rim : 1), far = z < 0 ? -1 : 1; E.set(0, x > 0 ? -(c.steer || 0) : 0, -(c.turn || 0) * far, 'YXZ'); B.compose(V.set(x, y, z), Q.setFromEuler(E), scale.set(r, r, r)); E.order = 'XYZ'; if (far < 0) B.multiply(T.makeRotationY(Math.PI)); k.wheel.setMatrixAt(i * 4 + j, B.premultiply(M)); });
    }
    for (const key in kit) { const k = kit[key], c = n[key]; k.body.count = k.shade.count = c; if (k.glass) k.glass.count = c; if (k.wheel) k.wheel.count = c * 4; [k.body, k.shade, k.glass, k.wheel].forEach((o) => o && (o.instanceMatrix.needsUpdate = true)); k.paint.needsUpdate = k.lamps.needsUpdate = true; }
    renderer.render(scene, cam); return canvas;
  };
  // for the still pictures: only the cars, only the ground under them, or both
  let shown = 'both'; const show = (what) => { const was = shown; shown = what; for (const k of Object.values(kit)) { k.shade.visible = what !== 'cars'; [k.body, k.glass, k.wheel].forEach((o) => o && (o.visible = what !== 'ground')); } return was; };
  await renderer.compileAsync(scene, cam);
  return { draw, show, ok: () => !renderer.getContext().isContextLost() };
}
