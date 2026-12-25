// Draws a three.js scene the way a printer would: ink lines on every edge, halftone dots for shade, one spot colour.
import * as THREE from 'three';

const quad = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const normals = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { raw: { value: 0 } },
  vertexShader: `varying vec3 n; varying float d;
    void main(){ vec4 p = vec4(position, 1.0); vec3 q = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
      vec4 m = modelViewMatrix * p; n = normalMatrix * q; d = -m.z; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec3 n; varying float d; uniform float raw;
    void main(){ vec3 k = normalize(n) * (gl_FrontFacing ? 1.0 : -1.0); gl_FragColor = vec4(raw > .5 ? vec3(0.0) : k * .5 + .5, d); }`,
});

const press = {
  tColor: { value: null }, tNormal: { value: null }, px: { value: new THREE.Vector2() }, cell: { value: 5 }, line: { value: 1.2 },
  ink: { value: new THREE.Color() }, paper: { value: new THREE.Vector4() }, spot: { value: new THREE.Vector4() },
  invert: { value: 0 }, gain: { value: 1 }, gamma: { value: 1 }, angle: { value: .52 }, hatch: { value: 0 },
};
const fragment = `
  varying vec2 v; uniform sampler2D tColor, tNormal; uniform vec2 px; uniform float cell, line, invert, gain, gamma, angle, hatch;
  uniform vec3 ink; uniform vec4 paper, spot;
  float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
  vec3 srgb(vec3 c){ return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
  vec4 col(vec2 u){ vec4 c = texture2D(tColor, u); return vec4(c.a > .001 ? c.rgb / c.a : vec3(0.0), clamp(c.a, 0.0, 1.0)); }
  float tone(vec2 u){ vec4 c = col(u); float l = pow(clamp(lum(srgb(c.rgb)) * gain, 0.0, 1.0), gamma); return c.a * mix(1.0 - l, l, invert); }
  float sat(vec3 c){ float a = max(c.r, max(c.g, c.b)), b = min(c.r, min(c.g, c.b)); return a < .02 ? 0.0 : (a - b) / a; }
  void main(){
    vec4 c = col(v), n = texture2D(tNormal, v);
    // edges: where the surface turns or one part passes in front of another
    vec2 o = line / px; float e = 0.0, near = n.a;
    for (int i = 0; i < 4; i++) {
      vec2 k = i == 0 ? vec2(o.x, 0.0) : i == 1 ? vec2(0.0, o.y) : i == 2 ? o * .7 : vec2(o.x, -o.y) * .7;
      vec4 a = texture2D(tNormal, v + k), b = texture2D(tNormal, v - k); near = min(near, min(a.a, b.a));
      e = max(e, smoothstep(.25, .6, length(a.rgb - b.rgb))); e = max(e, smoothstep(.035, .08, abs(a.a + b.a - 2.0 * n.a) / max(near, .1)));
    }
    bool raw = n.a < 500.0 && dot(n.rgb, n.rgb) < .001;
    // shade: dots on a turned grid, or ruled lines
    vec2 p = v * px; float s = sin(angle), q = cos(angle); mat2 r = mat2(q, -s, s, q); vec2 g = r * p / cell; float dots;
    if (hatch > .5) { float t = tone(v); float y = abs(fract(g.y) - .5) * 2.0; dots = t < .03 ? 0.0 : 1.0 - smoothstep(t - 1.6 / cell, t + 1.6 / cell, y + .06); }
    else {
      vec2 id = floor(g) + .5; float t = tone((id * r) * cell / px); t = clamp((t - .07) * 1.12, 0.0, 1.0);
      float rad = sqrt(t) * .74; dots = t <= 0.0 ? 0.0 : 1.0 - smoothstep(rad - .9 / cell, rad + .9 / cell, length(fract(g) - .5));
    }
    float isSpot = spot.a * smoothstep(.42, .55, sat(srgb(c.rgb))) * smoothstep(.12, .3, max(c.r, max(c.g, c.b))) * smoothstep(.4, .6, c.a);
    dots *= mix(1.0, .55, isSpot);
    float mark = clamp(max(dots, e), 0.0, 1.0);
    float body = smoothstep(.4, .6, c.a) * step(n.a, 500.0) * paper.a;
    vec3 base = mix(paper.rgb, spot.rgb, isSpot); float cover = max(body, isSpot);
    vec3 pr = mix(base * cover, ink, mark); float al = mark + cover * (1.0 - mark);
    if (raw) { pr = srgb(c.rgb) * c.a; al = c.a; }
    else pr = mix(base * cover, ink, mark) + 0.0;
    gl_FragColor = raw ? vec4(pr, al) : vec4(ink * mark + base * cover * (1.0 - mark), al);
  }`;

export function printer(renderer, { ink = '#111113', paper = null, spot = null, invert = false, gain = 1, gamma = 1, cell = 5, line = 1.1, angle = .52, hatch = false } = {}) {
  const opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: 4 };
  const color = new THREE.WebGLRenderTarget(4, 4, opt), normal = new THREE.WebGLRenderTarget(4, 4, { ...opt, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, samples: 0 });
  const over = normals(), uniforms = THREE.UniformsUtils.clone(press);
  // plain sRGB numbers: the last pass writes straight to the canvas
  const rgb = (h) => { const c = parseInt(h.slice(1), 16); return [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]; };
  const set = (o) => {
    if (o.ink) uniforms.ink.value.fromArray(rgb(o.ink));
    if ('paper' in o) uniforms.paper.value.set(...(o.paper ? rgb(o.paper) : [0, 0, 0]), o.paper ? 1 : 0);
    if ('spot' in o) uniforms.spot.value.set(...(o.spot ? rgb(o.spot) : [0, 0, 0]), o.spot ? 1 : 0);
    if ('invert' in o) uniforms.invert.value = o.invert ? 1 : 0;
    ['gain', 'gamma', 'angle'].forEach((k) => { if (k in o) uniforms[k].value = o[k]; });
    if ('hatch' in o) uniforms.hatch.value = o.hatch ? 1 : 0;
  };
  set({ ink, paper, spot, invert, gain, gamma, angle, hatch });
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: quad, fragmentShader: fragment, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); mesh.frustumCulled = false;
  const flat = new THREE.Scene(); flat.add(mesh);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), buf = new THREE.Vector2(), clear = new THREE.Color();
  uniforms.tColor.value = color.texture; uniforms.tNormal.value = normal.texture;

  const render = (scene, camera) => {
    renderer.getDrawingBufferSize(buf);
    if (color.width !== buf.x || color.height !== buf.y) { color.setSize(buf.x, buf.y); normal.setSize(buf.x, buf.y); }
    const dpr = renderer.getPixelRatio();
    uniforms.px.value.copy(buf); uniforms.cell.value = cell * dpr; uniforms.line.value = line * dpr;
    renderer.setRenderTarget(color); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera);
    // second look: only solid parts, as directions and distances
    const hidden = []; scene.traverse((o) => { if (o.visible && (o.isPoints || o.isLine || o.isSprite || (o.isMesh && o.material.transparent && !o.userData.solid))) { o.visible = false; hidden.push(o); } else if (o.isMesh && !o.userData.press) { o.userData.press = 1; o.onBeforeRender = (_r, _s, _c, _g, m) => { if (m === over) { over.uniforms.raw.value = o.userData.raw ? 1 : 0; over.uniformsNeedUpdate = true; } }; } });
    const env = scene.background; scene.background = null; scene.overrideMaterial = over;
    renderer.setRenderTarget(normal); renderer.setClearColor(clear.setRGB(.5, .5, .5), 1000); renderer.clear(); renderer.render(scene, camera);
    scene.overrideMaterial = null; scene.background = env; hidden.forEach((o) => (o.visible = true));
    renderer.setRenderTarget(null); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(flat, cam);
  };
  return { render, set, uniforms };
}
