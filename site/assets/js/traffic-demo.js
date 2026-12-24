// "Try it yourself" on the driver index page: the same traffic as the picture above it, but the visitor can take
// the wheel, or click any car to read its score. Every number comes from the simulation, frame by frame.
const LABELS = [['Speed', 'km/h'], ['Acceleration', 'm/s²'], ['Gap ahead', 'm'], ['Lane position', 'm']];
const SPAN = 24; // seconds shown in the chart

export default function demo(root, { simulation, picture, MODEL, rgb, NAMES, clamp }) {
  const motion = document.documentElement.classList.contains('motion');
  const max = (k) => Math.round(100 * MODEL[k].w);
  const why = [`Up to ${max('speed')} points. It grows with the square of the speed.`, `Up to ${max('accel')} points, for pressing the gas or the brake hard.`, `Up to ${max('gap')} points, for being close in metres and in seconds.`, `Up to ${max('drift')} points, for driving away from the middle of the lane.`];
  const pad = (k, label, d) => `<button type="button" class="td-pad" data-pad="${k}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</button>`;
  root.innerHTML = `<div class="td">
    <div class="td-road"><canvas tabindex="0" role="img" aria-label="Traffic seen from above. Drive the white car with the arrow keys, or click any car to read its score."></canvas></div>
    <div class="td-controls">
      <div class="td-group"><span class="td-hint" data-hint>You drive. Hold a button<span class="td-keys"> or use the arrow keys</span>.</span><div class="td-pads">${pad('gas', 'Gas', 'M5 12h13M12.500 6l6 6-6 6')}${pad('brake', 'Brake', 'M19 12H6M11.500 6l-6 6 6 6')}${pad('left', 'Steer left', 'M12 19V6M6 11.500l6-6 6 6')}${pad('right', 'Steer right', 'M12 5v13M6 12.500l6 6 6-6')}</div></div>
      <div class="td-group td-auto"><span class="td-hint">Or let it drive itself</span><div class="seg" role="group" aria-label="How the white car drives itself">${NAMES.map((n, i) => `<button type="button" data-mood="${i}" aria-pressed="false">${n}</button>`).join('')}</div></div>
    </div>
    <div class="td-read">
      <div class="td-score">
        <p class="td-who"><span data-who>White car</span><button type="button" data-back hidden>Back to the white car</button></p>
        <p class="td-num"><b data-num>0</b><em>out of 100</em></p>
        <div class="td-scale" aria-hidden="true"><div class="td-stack">${LABELS.map((_, i) => `<i class="s${i}"></i>`).join('')}</div><p class="td-ends"><span>0, calm</span><span>100, aggressive</span></p></div>
      </div>
      <figure class="td-chart"><canvas role="img" aria-label="The score over the last ${SPAN} seconds"></canvas><figcaption>Score over the last ${SPAN} seconds</figcaption></figure>
    </div>
    <dl class="td-parts">${LABELS.map(([n], i) => `<div><dt><i class="s${i}"></i>${n}</dt><dd><b data-val></b><span data-pts></span><small>${why[i]}</small></dd></div>`).join('')}</dl>
  </div>`;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const cv = $('.td-road canvas'), ch = $('.td-chart canvas'), g = cv.getContext('2d'), h = ch.getContext('2d'), font = getComputedStyle(document.body).fontFamily;
  const S = simulation({ mixed: true }), me = S.me; S.numbers = true; S.focus = me; S.pan = 0;
  let W = 0, H = 0, CW = 0, CH = 0, ppm = 20, dpr = 1, seen = false, last = null, shown = -1, picked = false;
  const AT = () => (W < 640 ? .3 : .36);

  /* ---------------- controls */
  const moods = $$('[data-mood]'), pads = $$('[data-pad]'), held = new Set();
  const auto = (i) => { S.hands = false; S.aim = i / 2; moods.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); }); };
  const hands = () => { if (!S.hands) { S.hands = true; moods.forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); } look(me); };
  const input = () => { S.gas = (held.has('gas') ? 1 : 0) - (held.has('brake') ? 1 : 0); S.wheel = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); pads.forEach((b) => b.classList.toggle('on', held.has(b.dataset.pad))); };
  const press = (k) => { hands(); held.add(k); input(); if (!motion) { advance(.5); held.delete(k); input(); render(); } };
  const lift = (k) => { held.delete(k); input(); };
  pads.forEach((b) => {
    const k = b.dataset.pad;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch (_) { /* the pointer is already gone */ } press(k); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => b.addEventListener(t, () => lift(k)));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(k); } });
    b.addEventListener('keyup', () => lift(k)); b.addEventListener('blur', () => lift(k));
  });
  const KEYS = { ArrowRight: 'gas', ArrowLeft: 'brake', ArrowUp: 'left', ArrowDown: 'right' };
  root.addEventListener('keydown', (e) => { const k = KEYS[e.key]; if (!k || e.target.closest('.seg')) return; e.preventDefault(); if (!e.repeat) press(k); });
  root.addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k) lift(k); });
  window.addEventListener('blur', () => { held.clear(); input(); });
  moods.forEach((b, i) => b.addEventListener('click', () => { auto(i); look(me); if (!motion) { advance(8); render(); } }));

  /* ---------------- which car is being read */
  const look = (c) => { if (S.focus === c) return; const was = S.focus.z + S.pan; S.focus = c; S.pan = was - c.z; if (S.pan > 104) S.pan -= 208; if (S.pan < -104) S.pan += 208; picked = c !== me; $('[data-back]').hidden = !picked; $('[data-who]').textContent = picked ? 'The car you picked' : 'White car'; shown = -1; if (!motion) { S.pan = 0; render(); } };
  $('[data-back]').addEventListener('click', () => look(me));
  const hit = (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, eye = S.focus.z + S.pan; let best = null, d = 1e9; S.cars.forEach((c) => { const dx = (x - (W * AT() + (eye - c.z) * ppm)) / ppm, dy = (y - (H / 2 + c.x * ppm)) / ppm, q = Math.hypot(dx * .7, dy * 1.3); if (Math.abs(dx) < 3.4 && Math.abs(dy) < 1.7 && q < d) { d = q; best = c; } }); return best; };
  cv.addEventListener('click', (e) => { const c = hit(e); if (c) look(c); });
  cv.addEventListener('pointermove', (e) => { cv.style.cursor = hit(e) ? 'pointer' : ''; });

  /* ---------------- drawing */
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ppm = H / 16.6; CW = ch.clientWidth; CH = ch.clientHeight; ch.width = Math.round(CW * dpr); ch.height = Math.round(CH * dpr); };
  const chart = () => {
    const L = S.focus.hist, x = (t) => CW - 34 - (S.clock - t) / SPAN * (CW - 34), y = (v) => 6 + (1 - v / 100) * (CH - 12); h.setTransform(dpr, 0, 0, dpr, 0, 0); h.clearRect(0, 0, CW, CH);
    h.font = `500 13px ${font}`; h.textBaseline = 'middle'; h.fillStyle = '#5c5c61'; h.strokeStyle = '#c9c9cf'; h.lineWidth = 1;
    [0, 50, 100].forEach((v) => { h.setLineDash(v === 50 ? [4, 4] : []); h.beginPath(); h.moveTo(0, Math.round(y(v)) + .5); h.lineTo(CW - 34, Math.round(y(v)) + .5); h.stroke(); h.fillText(v, CW - 26, clamp(y(v), 8, CH - 8)); }); h.setLineDash([]);
    if (L.length < 2) return; h.lineJoin = h.lineCap = 'round';
    const V = L.filter((a) => x(a[0]) > -8); h.fillStyle = rgb(S.focus.ai); h.globalAlpha = .16; h.beginPath(); h.moveTo(Math.max(0, x(V[0][0])), y(0)); V.forEach((a) => h.lineTo(Math.max(0, x(a[0])), y(a[1]))); h.lineTo(x(V[V.length - 1][0]), y(0)); h.fill(); h.globalAlpha = 1; h.lineWidth = 3;
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], x1 = x(b[0]); if (x1 < 0) continue; const x0 = Math.max(0, x(a[0])); h.strokeStyle = rgb(b[1]); h.beginPath(); h.moveTo(x0, y(a[1])); h.lineTo(x1, y(b[1])); h.stroke(); }
  };
  const num = $('[data-num]'), stack = $$('.td-stack i'), vals = $$('[data-val]'), pts = $$('[data-pts]');
  const read = () => {
    const c = S.focus, p = S.parts(c, c.gap), sum = p.reduce((a, b) => a + b, 0), fit = sum > 100 ? 100 / sum : 1, v = Math.round(Math.min(100, c.ai));
    num.textContent = v; root.style.setProperty('--ai', rgb(v));
    stack.forEach((e, i) => { e.style.width = `${p[i] * fit}%`; });
    const off = MODEL.drift.max * p[3] / max('drift'), text = [Math.round(c.v * 3.6), Math.abs(c.a).toFixed(1), c.gap < 90 ? Math.max(0, Math.round(c.gap)) : null, off.toFixed(1)];
    vals.forEach((e, i) => { e.innerHTML = text[i] === null ? 'Clear' : `${text[i]}<small>${LABELS[i][1]}</small>`; }); pts.forEach((e, i) => { e.textContent = `adds ${Math.round(p[i])}`; });
  };
  const render = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); picture(g, S, W, H, { ppm, at: AT(), cy: H / 2, font, labels: true }); chart(); read(); };
  let mark = 0;
  const advance = (dt) => { for (let left = dt; left > 1e-4; left -= 1 / 60) { S.step(Math.min(left, 1 / 60)); if (S.clock - mark > .12) { mark = S.clock; S.cars.forEach((c) => { c.hist.push([S.clock, c.ai]); if (c.hist.length > 215) c.hist.shift(); }); } } };

  auto(1); advance(SPAN); size(); render();
  new ResizeObserver(() => { size(); render(); }).observe(root);
  document.fonts && document.fonts.ready.then(render);
  if (!motion) { $('[data-hint]').textContent = 'You drive. Each press moves half a second.'; return; }
  const frame = (now) => {
    if (!seen) { last = null; return; }
    const t = now / 1000, dt = last === null ? 0 : clamp(t - last, 0, .1); last = t; advance(dt); S.pan *= Math.exp(-dt * 3.2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); picture(g, S, W, H, { ppm, at: AT(), cy: H / 2, font, labels: true }); if (t - shown > .1 || shown < 0) { shown = t; chart(); read(); }
    requestAnimationFrame(frame);
  };
  new IntersectionObserver((en) => { const on = en[en.length - 1].isIntersecting; if (on && !seen) { seen = true; requestAnimationFrame(frame); } else if (!on) seen = false; }, { rootMargin: '60px' }).observe(cv);
}
