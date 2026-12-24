// The driver aggressiveness scene: a small traffic simulation in metres and seconds, drawn flat from above.
// One car changes temper. Its index comes from its own simulated speed, acceleration, gap and drift,
// with the fall 2026 formula of the research model: 100 (0.35 v² + 0.15 a + 0.40 g² + 0.10 l), where g² is half distance
// (nothing from 50 m) and half time (nothing from 3 s) to the car ahead. MODEL is the only place in the scripts with the numbers.
export const MODEL = { speed: { w: .35, max: 150 }, accel: { w: .15, max: 5 }, gap: { w: .4, max: 50, time: 3 }, drift: { w: .1, max: 1.5 } };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const LANES = [-5.4, -1.8, 1.8, 5.4], LEN = 4.6, PERIOD = 208, LANE_KMH = [106, 96, 86, 78];
const ROAD = '#1f2126', MARK = '#f5f5f7', PAINT = ['#8ecbff', '#ff9fb8', '#d5d9e0', '#7f8cff', '#4fd1a1', '#ff8a4c', '#b79cff', '#9aa1ad'];
export const NAMES = ['Conservative', 'Normal', 'Aggressive'];
export const rgb = (v) => { const S = [[0, [52, 211, 120]], [34, [52, 211, 120]], [44, [255, 196, 46]], [62, [255, 176, 32]], [74, [255, 76, 56]], [100, [255, 45, 45]]]; let i = 1; while (i < S.length - 1 && v > S[i][0]) i++; const [a, p] = S[i - 1], [b, q] = S[i], t = clamp((v - a) / (b - a)); return `rgb(${p.map((c, k) => Math.round(lerp(c, q[k], t))).join(' ')})`; };

/* ------------------------------------------------ the traffic */
export function simulation({ mixed = false } = {}) {
  let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const others = [];
  LANES.forEach((x, l) => { for (let i = 0; i < 4; i++) others.push({ paint: PAINT[(l * 3 + i * 2 + (i > 1 ? 1 : 0)) % PAINT.length], van: (l * 4 + i) % 7 === 5, lane: l, x, z: -PERIOD / 2 + i * 52 + rnd() * 14 + l * 11, v: LANE_KMH[l] / 3.6, want: LANE_KMH[l] / 3.6, ai: 20, a: 0, vx: 0, brake: 0, gap: 60, lead: null, hist: [] }); });
  const me = { paint: '#ffffff', me: true, lane: 2, x: LANES[2], z: 0, v: 24, hold: 2, ai: 20, a: 0, vx: 0, brake: 0, gap: 60, lead: null, hist: [] };
  others.forEach((o) => { if (o.lane === me.lane && Math.abs(o.z) < 16) o.z = -30; });
  if (mixed) [[1, .95], [5, .15], [6, .8], [9, 1], [10, .3], [14, .6]].forEach(([i, k]) => { others[i].temper = k; others[i].hold = 1; others[i].van = false; });
  const cars = [me, ...others], S = { cars, me, others, lead: null, gap: 60, travelled: 0, clock: 0, temper: 0, aim: 0, trail: [] };
  const wrap = (z) => ((z + PERIOD / 2) % PERIOD + PERIOD) % PERIOD - PERIOD / 2;
  const ahead = (c, x, width) => { let best = null, d = 1e9; cars.forEach((o) => { if (o === c || Math.abs(o.x - x) > width) return; const s = wrap(c.z - o.z); if (s > 0 && s < d) { d = s; best = o; } }); return [best, d - LEN]; };
  const follow = (v, want, g, vl, T, s0, aMax, b) => { const s = s0 + Math.max(0, v * T + (v * (v - vl)) / (2 * Math.sqrt(aMax * b))); return clamp(aMax * (1 - Math.pow(v / want, 4) - Math.pow(s / Math.max(.6, g), 2)), -7.5, aMax); };
  const M = MODEL, sq = (v) => { const u = clamp(v); return u * u; };
  // the points each signal adds: speed, acceleration, gap, distance from the middle of the lane
  S.parts = (c, g) => [M.speed.w * sq(c.v * 3.6 / M.speed.max), M.accel.w * clamp(Math.abs(c.a) / M.accel.max), M.gap.w * (.5 * sq(1 - g / M.gap.max) + .5 * sq(1 - g / Math.max(.5, c.v) / M.gap.time)), M.drift.w * clamp(Math.min(...LANES.map((l) => Math.abs(c.x - l))) / M.drift.max)].map((v) => v * 100);
  const score = (c, g) => Math.min(100, S.parts(c, g).reduce((p, q) => p + q, 0));
  // a driver with a temper from 0 to 1: how fast, how close, how hard and how often they change lane
  const drive = (c, k, dt) => {
    [c.lead, c.gap] = ahead(c, c.x, 2.15);
    const [tl, tg] = ahead(c, LANES[c.lane], 1.7);
    const want = lerp(84, 146, k) / 3.6, T = lerp(1.5, .22, k), aMax = lerp(1.2, 4.8, k), b = lerp(1.8, 5, k), s0 = lerp(5, 2, k);
    c.a += (Math.min(c.lead ? follow(c.v, want, c.gap, c.lead.v, T, s0, aMax, b) : aMax, tl ? follow(c.v, want, tg, tl.v, T, s0, aMax, b) : aMax) - c.a) * Math.min(1, dt * 7);
    c.hold -= dt;
    if (c.hold < 0 && Math.abs(c.x - LANES[c.lane]) < .5) {
      const free = (l) => {
        if (l < 0 || l > 3) return -1;
        let f = 99, r = 99; cars.forEach((o) => { if (o === c || Math.abs(o.x - LANES[l]) > (S.hands ? 2.7 : 2)) return; const s = wrap(c.z - o.z); if (s >= 0) f = Math.min(f, s - LEN); else r = Math.min(r, -s - LEN); });
        return f > lerp(28, 7, k) && r > lerp(16, 5, k) ? f : -1;
      };
      const l = c.lane, blocked = tl && tg < lerp(26, 15, k) && tl.v < want;
      if (blocked) { const [a, e] = [free(l - 1), free(l + 1)], best = Math.max(a, e); if (best > tg + 5) { c.lane = a >= e ? l - 1 : l + 1; c.hold = lerp(5, 1.1, k); } }
      else if (k < .4 && l < 2 && free(l + 1) > 45) { c.lane = l + 1; c.hold = 5; }
    }
    const w = lerp(1.5, 4.4, k), sway = lerp(.03, .3, k) * Math.sin(S.clock * lerp(.7, 2.1, k));
    c.vx += (w * w * (LANES[c.lane] + sway - c.x) - 2 * w * c.vx) * dt; c.x += c.vx * dt;
  };
  // a person at the wheel: gas and steer from -1 to 1. The car brakes by itself before it hits anything
  S.gas = 0; S.wheel = 0; S.hands = false;
  const steer = (dt) => {
    [me.lead, me.gap] = ahead(me, me.x, 2.05);
    const wish = S.gas > 0 ? 4.2 * S.gas * (1 - Math.pow(me.v / 43, 4)) : S.gas < 0 ? 6.5 * S.gas : -.25;
    me.a += (Math.min(wish, me.lead ? follow(me.v, 60, me.gap, me.lead.v, .12, 1.4, 6, 7) : 9) - me.a) * Math.min(1, dt * 7);
    let l = 0; LANES.forEach((x, i) => { if (Math.abs(x - me.x) < Math.abs(LANES[l] - me.x)) l = i; }); me.lane = l;
    let to = S.wheel ? S.wheel * 3.4 : (LANES[l] - me.x) * 1.6; if ((me.x < -6.3 && to < 0) || (me.x > 6.3 && to > 0)) to = 0;
    if (to && cars.some((o) => o !== me && Math.abs(wrap(me.z - o.z)) < LEN + 2 && Math.abs(o.x - me.x) < 2.5 && (o.x - me.x) * to > 0)) to = 0;
    me.vx += (to - me.vx) * Math.min(1, dt * 6); me.x += me.vx * dt;
  };
  S.step = (dt) => {
    S.clock += dt; S.temper += (S.aim - S.temper) * Math.min(1, dt * 1.6);
    others.forEach((o) => { if (o.temper !== undefined) return drive(o, o.temper, dt); const [l, g] = ahead(o, o.x, 1.9); o.lead = l; o.gap = g; o.a = l ? follow(o.v, o.want, g, l.v, 1.1, 3, 1.6, 2.4) : 1; });
    S.hands ? steer(dt) : drive(me, S.temper, dt);
    S.lead = me.lead; S.gap = me.gap;
    cars.forEach((c) => { c.v = Math.max(8, c.v + c.a * dt); if (mixed && c.lead && c.gap < .9) c.v = Math.min(c.v, Math.max(6, c.lead.v - (.9 - c.gap) * 4)); c.z -= c.v * dt; });
    S.travelled += me.v * dt;
    const at = S.focus || me; cars.forEach((o) => { if (o !== at) o.z = at.z + wrap(o.z - at.z); });
    cars.forEach((c) => { const g = c.gap; c.ai += (score(c, g) - c.ai) * Math.min(1, dt * (c === me ? 3.2 : 2)); c.brake += ((c.a < -.7 ? 1 : 0) - c.brake) * Math.min(1, dt * 9); });
    const T0 = S.trail, end = T0[T0.length - 1];
    if (!end || S.travelled - end.d > .8) { T0.push({ d: S.travelled, x: me.x, ai: me.ai, t: S.clock }); if (T0.length > 220) T0.shift(); }
  };
  for (let i = 0; i < 240; i++) S.step(1 / 30);
  return S;
}

/* ------------------------------------------------ one car from above, nose to the right, drawn in metres */
const P = (d) => new Path2D(d);
const CAR = {
  tyre: P('M-1.72-.98h.66v.2h-.66zM1.08-.98h.66v.2h-.66zM-1.72.78h.66v.2h-.66zM1.08.78h.66v.2h-.66z'),
  body: P('M-2.28-.62C-2.26-.8-2.1-.87-1.9-.89C-1-.94.9-.94 1.6-.88C2-.84 2.24-.62 2.3-.34C2.33-.14 2.33.14 2.3.34C2.24.62 2 .84 1.6.88C.9.94-1 .94-1.9.89C-2.1.87-2.26.8-2.28.62C-2.32.3-2.32-.3-2.28-.62Z'),
  glass: P('M-1.5-.6C-1.56-.3-1.56.3-1.5.6C-1.2.76-.6.8 0 .8C.4.8.7.78.94.7C1.06.4 1.06-.4.94-.7C.7-.78.4-.8 0-.8C-.6-.8-1.2-.76-1.5-.6Z'),
  roof: P('M-1.02-.6C-1.08-.3-1.08.3-1.02.6C-.7.68-.1.68.28.62C.36.3.36-.3.28-.62C-.1-.68-.7-.68-1.02-.6Z'),
  lines: P('M1.14-.62C1.5-.6 1.9-.56 2.16-.46M1.14.62C1.5.6 1.9.56 2.16.46M-1.62-.56L-2.18-.5M-1.62.56L-2.18.5M-.36-.79V-.64M-.36.79V.64'),
  mirror: P('M.62-.9L.52-1.08H.74L.84-.9ZM.62.9L.52 1.08H.74L.84.9Z'),
  head: P('M2.06-.74C2.2-.66 2.27-.52 2.29-.38L2.12-.42C2.1-.54 2.05-.64 1.96-.72ZM2.06.74C2.2.66 2.27.52 2.29.38L2.12.42C2.1.54 2.05.64 1.96.72Z'),
  tail: P('M-2.27-.7H-2.12V-.3H-2.3ZM-2.27.7H-2.12V.3H-2.3Z'),
};
const VAN = { ...CAR, body: P('M-2.3-.84C-2.3-.92-2.24-.96-2.16-.96H1.5C1.9-.94 2.2-.78 2.28-.5C2.32-.2 2.32.2 2.28.5C2.2.78 1.9.94 1.5.96H-2.16C-2.24.96-2.3.92-2.3.84Z'), glass: P('M.9-.8C1.3-.76 1.62-.66 1.78-.54C1.86-.2 1.86.2 1.78.54C1.62.66 1.3.76.9.8C1.02.4 1.02-.4.9-.8Z'), roof: P('M-2.1-.78H.62V.78H-2.1Z'), lines: P('M-1.6-.78V.78M-1-.78V.78M-.4-.78V.78M.2-.78V.78') };

function drawCar(g, c, ppm) {
  const S = c.van ? VAN : CAR, ink = '#111216';
  g.save(); g.translate(.16, .3); g.fillStyle = 'rgba(0,0,0,.42)'; g.fill(S.body); g.restore();
  g.fillStyle = ink; g.fill(S.tyre); g.fillStyle = c.paint; g.fill(S.mirror); g.fill(S.body);
  g.lineWidth = Math.max(.045, 1.1 / ppm); g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(S.body);
  g.fillStyle = c.van ? '#2b3040' : '#2b3040'; g.fill(S.glass);
  if (!c.van) { g.save(); g.clip(S.glass); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(.42, .9); g.lineTo(.72, .9); g.lineTo(1.02, -.9); g.lineTo(.72, -.9); g.fill(); g.beginPath(); g.moveTo(-1.5, .9); g.lineTo(-1.3, .9); g.lineTo(-1.06, -.9); g.lineTo(-1.26, -.9); g.fill(); g.restore(); }
  g.fillStyle = c.paint; g.fill(S.roof); g.lineWidth = Math.max(.03, .7 / ppm); g.globalAlpha = c.van ? .35 : .55; g.stroke(S.lines); g.globalAlpha = 1;
  g.fillStyle = '#fff6d6'; g.fill(CAR.head); g.fillStyle = c.brake > .3 ? '#ff2d2d' : '#b3202a'; g.fill(CAR.tail);
  if (c.brake > .15) { g.globalAlpha = c.brake; g.fillStyle = '#ff2d2d'; [-.5, .5].forEach((y) => { for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(-2.36 - i * .26, y + Math.sin(i) * .03, .115 - i * .019, 0, 7); g.fill(); } }); g.globalAlpha = 1; }
}

/* ------------------------------------------------ the picture: ppm is pixels per metre, at is where the white car sits */
export function picture(g, S, W, H, { ppm = 24, at = .32, cy = H / 2, full = false, labels = true, font = 'sans-serif' } = {}) {
  const { me, cars } = S, F = S.focus || me, eye = F.z + (S.pan || 0), travelled = S.travelled, X = (z) => W * at + (eye - z) * ppm, Y = (x) => cy + x * ppm, half = 8.6 * ppm;
  g.clearRect(0, 0, W, H); g.fillStyle = ROAD; full ? g.fillRect(0, 0, W, H) : g.fillRect(0, cy - half, W, half * 2);
  // markings
  g.fillStyle = MARK; const thin = Math.max(1.5, .13 * ppm); [-7.5, 7.5].forEach((x) => g.fillRect(0, Y(x) - thin / 2, W, thin));
  const off = (((travelled + me.z - eye) % 9) + 9) % 9 * ppm; g.globalAlpha = .82; for (let x = -off + ((W * at) % (9 * ppm)) - 9 * ppm; x < W + 9 * ppm; x += 9 * ppm) [-3.6, 0, 3.6].forEach((l) => g.fillRect(x, Y(l) - thin / 2, 3 * ppm, thin)); g.globalAlpha = 1;
  // where the white car has been, coloured by what it scored there; the ticks are one second apart
  const T = S.trail; g.lineCap = 'butt';
  const px = (p) => X(me.z) - (travelled - p.d) * ppm;
  for (let i = 1; i < T.length; i++) { const x1 = px(T[i]); if (x1 < -30 || x1 > W + 60) continue; const x0 = px(T[i - 1]); g.strokeStyle = rgb(T[i].ai); g.globalAlpha = .95; g.lineWidth = .34 * ppm; g.beginPath(); g.moveTo(x0 - .6, Y(T[i - 1].x)); g.lineTo(x1 + .6, Y(T[i].x)); g.stroke(); if (Math.floor(T[i].t) !== Math.floor(T[i - 1].t)) { g.lineWidth = Math.max(1.5, .12 * ppm); g.beginPath(); g.moveTo(x1, Y(T[i].x) - .62 * ppm); g.lineTo(x1, Y(T[i].x) + .62 * ppm); g.stroke(); } } g.globalAlpha = 1;
  // influence zone: dots that grow with the index, denser toward the car
  const zone = (c, dots) => {
    const hw = c === F ? 1.95 + c.ai * .011 : 1.55, hl = c === F ? 3.9 + c.ai * .034 : 3.2 + c.ai * .012, x = X(c.z) + (hl - 3.2) * .8 * ppm, y = Y(c.x), col = rgb(c.ai);
    if (dots) { const st = Math.max(5, .3 * ppm), R = st * .62; g.fillStyle = col; g.beginPath(); for (let i = Math.ceil((x - hl * ppm) / st); i * st < x + hl * ppm; i++) for (let j = Math.ceil((y - hw * ppm) / st); j * st < y + hw * ppm; j++) { const u = i * st + (j & 1 ? st / 2 : 0), v = j * st, d = Math.hypot((u - x) / (hl * ppm), (v - y) / (hw * ppm)); if (d >= 1) continue; const r = R * clamp((.22 + c.ai * .0075) * (.35 + .9 * d * d)); g.moveTo(u + r, v); g.arc(u, v, r, 0, 7); } g.fill(); }
    g.strokeStyle = col; g.globalAlpha = dots ? 1 : .5; g.lineWidth = dots ? Math.max(2, .1 * ppm) : Math.max(1, .05 * ppm); g.beginPath(); g.ellipse(x, y, hl * ppm, hw * ppm, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
  };
  const seen = cars.filter((c) => X(c.z) > -4 * ppm && X(c.z) < W + 4 * ppm);
  seen.forEach((c) => { if (c !== F) zone(c, false); }); zone(F, true);
  // the measured gap
  const L = F.lead, gap = F.gap;
  if (L && gap < 50 && gap > 1) {
    const x0 = X(F.z) + 2.36 * ppm, x1 = X(L.z) - 2.36 * ppm, y = Y((F.x + L.x) / 2), lw = Math.max(1.5, .07 * ppm); g.globalAlpha = clamp((50 - gap) / 10); g.fillStyle = MARK; g.fillRect(x0, y - lw / 2, x1 - x0, lw); [x0, x1].forEach((x) => g.fillRect(x - lw / 2, y - .5 * ppm, lw, ppm));
    const t = `${Math.round(gap)} m`, fs = clamp(.72 * ppm, 11, 18); g.font = `600 ${fs}px ${font}`; const w = g.measureText(t).width + fs * .9, mid = Math.min((x0 + x1) / 2, W - w / 2 - 8);
    if (x1 - x0 > w + 10) { g.beginPath(); g.roundRect(mid - w / 2, y - fs * .8, w, fs * 1.6, fs * .8); g.fill(); g.fillStyle = ROAD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, mid, y + fs * .06); } g.globalAlpha = 1;
  }
  seen.forEach((c) => { g.save(); g.translate(X(c.z), Y(c.x)); g.rotate(c.vx ? clamp(c.vx / c.v * 1.5, -.3, .3) : 0); g.scale(ppm, ppm); drawCar(g, c, ppm); g.restore(); });
  if (labels) { const fs = clamp(.56 * ppm, 11, 15); g.font = `600 ${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; seen.forEach((c) => { if (c === me && !S.numbers) return; g.fillStyle = '#111216'; g.fillText(Math.round(c.ai), X(c.z) - (c.van ? .7 : .37) * ppm, Y(c.x) + fs * .06); }); }
}

/* ------------------------------------------------ on the page */
function mount(cv) {
  const box = cv.closest('[data-drive]'), motion = document.documentElement.classList.contains('motion'), g = cv.getContext('2d'); if (!g || !g.roundRect) return;
  const S = simulation(), font = getComputedStyle(document.body).fontFamily; let W = 0, H = 0, dpr = 1, at = .32;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const paint = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); const ppm = Math.max(W < 640 ? 12.5 : 17, H / 17.2); picture(g, S, W, H, { ppm, at: at + clamp(S.me.a, -4, 4) * .004, cy: H / 2, font, labels: ppm > 15 }); };
  const q = (s) => box.querySelector(s), num = q('[data-ai]');
  const bars = ['speed', 'accel', 'gap', 'drift'].map((x) => { const r = q(`[data-gauge="${x}"]`); return r && { v: r.querySelector('b'), i: r.querySelector('i') }; });
  const btns = [...box.querySelectorAll('[data-temper]')]; let auto = true, phase = 0, next = 7, last = null, shown = -1, seen = false;
  const set = (i) => { S.aim = i / 2; phase = i; btns.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', String(i === j)); }); };
  const roll = window.HAS && window.HAS.roll;
  const readout = (t) => {
    if (!num || t - shown < .16) return; shown = t; const v = Math.round(S.me.ai);
    roll ? roll(num, String(v).padStart(2, '0')) : (num.textContent = v); box.style.setProperty('--ai', rgb(v));
    const d = Math.min(...LANES.map((l) => Math.abs(S.me.x - l))), m = S.me, gap = S.gap;
    [[Math.round(m.v * 3.6) + ' km/h', m.v * 3.6 / 150], [Math.abs(m.a).toFixed(1) + ' m/s²', Math.abs(m.a) / 5], [gap < 50 ? Math.max(0, gap).toFixed(0) + ' m' : 'Clear', gap < 50 ? 1 - gap / 50 : 0], [d.toFixed(1) + ' m', d / 1.5]].forEach(([s, f], i) => { if (!bars[i]) return; bars[i].v.textContent = s; bars[i].i.style.transform = `scaleX(${clamp(f).toFixed(3)})`; });
  };
  const HOLD = [6, 6, 11];
  btns.forEach((b, i) => b.addEventListener('click', () => { auto = false; set(i); if (!motion) { for (let k = 0; k < 420; k++) S.step(1 / 60); paint(); readout(k0 += 1); } })); let k0 = 0;
  size(); set(0); box.classList.add('live');
  new ResizeObserver(() => { size(); paint(); }).observe(cv);
  if (!motion) { set(2); for (let k = 0; k < 700; k++) S.step(1 / 60); paint(); readout(0); return; }
  paint(); readout(0);
  const frame = (now) => {
    if (!seen) { last = null; return; }
    const t = now / 1000, dt = last === null ? 0 : clamp(t - last, 0, .1); last = t;
    if (auto) { next -= dt; if (next < 0) { set((phase + 1) % 3); next = HOLD[phase]; } }
    for (let left = dt; left > 1e-4; left -= 1 / 60) S.step(Math.min(left, 1 / 60));
    paint(); readout(t); requestAnimationFrame(frame);
  };
  new IntersectionObserver((en) => { const on = en[en.length - 1].isIntersecting; if (on && !seen) { seen = true; requestAnimationFrame(frame); } else if (!on) seen = false; }, { rootMargin: '80px' }).observe(cv);
}
if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-traffic]').forEach(mount);
  const demo = document.querySelector('[data-demo="index"]');
  if (demo) import('./traffic-demo.js').then((m) => m.default(demo, { simulation, picture, MODEL, rgb, NAMES, clamp }));
}
