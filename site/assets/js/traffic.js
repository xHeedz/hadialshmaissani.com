// The driver aggressiveness scene: a small traffic simulation in metres and seconds, seen from above by a camera that leans back a little.
// The cars are 3D models drawn live (traffic-3d.js), or pictures of the same models (traffic-cars.js) where that cannot run;
// the road is drawn once as a long strip and slides under them.
// One car changes temper. Its index comes from its own simulated speed, acceleration, gap and drift,
// with the fall 2026 formula of the research model: 100 (0.35 v² + 0.15 a + 0.40 g² + 0.10 l), where g² is half distance
// (nothing from 50 m) and half time (nothing from 3 s) to the car ahead. MODEL is the only place in the scripts with the numbers.
import { PPM, FLAT, RISE, KIND, CARS, CELLS } from './traffic-cars.js';
export const MODEL = { speed: { w: .35, max: 150 }, accel: { w: .15, max: 5 }, gap: { w: .4, max: 50, time: 3 }, drift: { w: .1, max: 1.5 } };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const LANES = [-5.4, -1.8, 1.8, 5.4], PERIOD = 208, LANE_KMH = [96, 86, 76, 66];
const ROAD = '#1f2126', MARK = '#f5f5f7';
// who drives where, lane by lane from the fastest to the slowest
const WHO = ['blue', 'orange', 'navy', 'red', 'green', 'sky', 'silver', 'sand', 'mint', 'red', 'navy', 'silver', 'sand', 'blue', 'mint', 'green'];
export const NAMES = ['Conservative', 'Normal', 'Aggressive'];
export const rgb = (v) => { const S = [[0, [52, 211, 120]], [34, [52, 211, 120]], [44, [255, 196, 46]], [62, [255, 176, 32]], [74, [255, 76, 56]], [100, [255, 45, 45]]]; let i = 1; while (i < S.length - 1 && v > S[i][0]) i++; const [a, p] = S[i - 1], [b, q] = S[i], t = clamp((v - a) / (b - a)); return `rgb(${p.map((c, k) => Math.round(lerp(c, q[k], t))).join(' ')})`; };

/* ------------------------------------------------ the traffic */
export function simulation({ mixed = false } = {}) {
  let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const others = [], PER = 4, look = (car) => ({ car, kind: CARS[car][0], len: KIND[CARS[car][0]].len });
  LANES.forEach((x, l) => { for (let i = 0; i < PER; i++) others.push({ ...look(WHO[(l * 4 + i) % 16]), lane: l, x, z: -PERIOD / 2 + i * PERIOD / PER + rnd() * 14 + l * 11, v: LANE_KMH[l] / 3.6, want: LANE_KMH[l] / 3.6, ai: 20, a: 0, vx: 0, brake: 0, gap: 60, lead: null, hist: [] }); });
  const me = { ...look('white'), me: true, lane: 2, x: LANES[2], z: 0, v: 24, hold: 2, ai: 20, a: 0, vx: 0, brake: 0, gap: 60, lead: null, hist: [] };
  others.forEach((o) => { if (o.lane === me.lane && Math.abs(o.z) < 16) o.z = -30; });
  if (mixed) [[1, .95], [5, .15], [6, .8], [9, 1], [10, .3], [14, .6]].forEach(([i, k]) => { others[i].temper = k; others[i].hold = 1; });
  // in the picture a few of the others change lanes too
  else [[2, .5], [6, .72], [11, .6]].forEach(([i, k]) => { others[i].temper = k; others[i].hold = 1 + i % 4; });
  const cars = [me, ...others], S = { cars, me, others, lead: null, gap: 60, travelled: 0, clock: 0, temper: 0, aim: 0, trail: [] };
  const wrap = (z) => ((z + PERIOD / 2) % PERIOD + PERIOD) % PERIOD - PERIOD / 2;
  const ahead = (c, x, width) => { let best = null, d = 1e9; cars.forEach((o) => { if (o === c || Math.abs(o.x - x) > width) return; const s = wrap(c.z - o.z); if (s > 0 && s < d) { d = s; best = o; } }); return [best, best ? d - (c.len + best.len) / 2 : d]; };
  const follow = (v, want, g, vl, T, s0, aMax, b) => { const s = s0 + Math.max(0, v * T + (v * (v - vl)) / (2 * Math.sqrt(aMax * b))); return clamp(aMax * (1 - Math.pow(v / want, 4) - Math.pow(s / Math.max(.6, g), 2)), -7.5, aMax); };
  const M = MODEL, sq = (v) => { const u = clamp(v); return u * u; };
  // the points each signal adds: speed, acceleration, gap, distance from the middle of the lane
  S.parts = (c, g) => [M.speed.w * sq(c.v * 3.6 / M.speed.max), M.accel.w * clamp(Math.abs(c.a) / M.accel.max), M.gap.w * (.5 * sq(1 - g / M.gap.max) + .5 * sq(1 - g / Math.max(.5, c.v) / M.gap.time)), M.drift.w * clamp(Math.min(...LANES.map((l) => Math.abs(c.x - l))) / M.drift.max)].map((v) => v * 100);
  const score = (c, g) => Math.min(100, S.parts(c, g).reduce((p, q) => p + q, 0));
  // a driver with a temper from 0 to 1: how fast, how close, how hard and how often they change lane
  const drive = (c, k, dt) => {
    [c.lead, c.gap] = ahead(c, c.x, 2.15);
    const [tl, tg] = ahead(c, LANES[c.lane], 1.7);
    const want = lerp(84, 146, k) / 3.6, T = lerp(1.5, .22, k), aMax = lerp(1.2, 5.6, k), b = lerp(1.8, 9, k), s0 = lerp(5, 2, k);
    c.a += (Math.min(c.lead ? follow(c.v, want, c.gap, c.lead.v, T, s0, aMax, b) : aMax, tl ? follow(c.v, want, tg, tl.v, T, s0, aMax, b) : aMax) - c.a) * Math.min(1, dt * 7);
    c.hold -= dt;
    if (c.hold < 0 && Math.abs(c.x - LANES[c.lane]) < .5) {
      const free = (l) => {
        if (l < 0 || l > 3) return -1;
        let f = 99, r = 99; cars.forEach((o) => { if (o === c || (Math.abs(o.x - LANES[l]) > (S.hands ? 2.7 : 2) && (S.hands || o.lane !== l))) return; const s = wrap(c.z - o.z), len = (c.len + o.len) / 2; if (s >= 0) f = Math.min(f, s - len); else r = Math.min(r, -s - len); });
        return f > lerp(28, 6, k) && r > lerp(16, 2.2, k) ? f : -1;
      };
      const l = c.lane, blocked = tl && tg < lerp(28, 34, k) && tl.v < want;
      if (blocked) { const [a, e] = [free(l - 1), free(l + 1)], best = Math.max(a, e); if (best > tg + lerp(5, 3, k)) { c.lane = a >= e ? l - 1 : l + 1; c.hold = lerp(5, 1.1, k); } }
      else if (k < .4 && l < 2 && free(l + 1) > 45) { c.lane = l + 1; c.hold = 5; }
    }
    const w = lerp(1.5, 4.4, k), sway = lerp(.03, .3, k) * Math.sin(S.clock * lerp(.7, 2.1, k));
    c.signal = k < .62 && Math.abs(LANES[c.lane] - c.x) > .5 ? Math.sign(LANES[c.lane] - c.x) : 0;
    c.vx += (w * w * (LANES[c.lane] + sway - c.x) - 2 * w * c.vx) * dt; c.x += c.vx * dt;
  };
  // a person at the wheel: gas and steer from -1 to 1. The car brakes by itself before it hits anything
  S.gas = 0; S.wheel = 0; S.hands = false;
  const steer = (dt) => {
    [me.lead, me.gap] = ahead(me, me.x, 2.05);
    me.signal = 0; const wish = S.gas > 0 ? 4.2 * S.gas * (1 - Math.pow(me.v / 43, 4)) : S.gas < 0 ? 6.5 * S.gas : -.25;
    me.a += (Math.min(wish, me.lead ? follow(me.v, 60, me.gap, me.lead.v, .12, 1.4, 6, 7) : 9) - me.a) * Math.min(1, dt * 7);
    let l = 0; LANES.forEach((x, i) => { if (Math.abs(x - me.x) < Math.abs(LANES[l] - me.x)) l = i; }); me.lane = l;
    let to = S.wheel ? S.wheel * 3.4 : (LANES[l] - me.x) * 1.6; if ((me.x < -6.3 && to < 0) || (me.x > 6.3 && to > 0)) to = 0;
    if (to && cars.some((o) => o !== me && Math.abs(wrap(me.z - o.z)) < (me.len + o.len) / 2 + 2 && Math.abs(o.x - me.x) < 2.5 && (o.x - me.x) * to > 0)) to = 0;
    me.vx += (to - me.vx) * Math.min(1, dt * 6); me.x += me.vx * dt;
  };
  S.step = (dt) => {
    S.clock += dt; S.temper += (S.aim - S.temper) * Math.min(1, dt * 1.6);
    // an aggressive white car that is stuck pushes into the next lane: the cars there make room, some by going, some by braking
    me.stuck = !S.hands && S.temper > .6 && me.gap < 22 && Math.abs(me.x - LANES[me.lane]) < .5 ? (me.stuck || 0) + dt : 0;
    if (!me.stuck) me.side = 0; else if (!me.side || me.stuck > 5) { const room = (l) => (l < 0 || l > 3 ? -1 : Math.min(...cars.filter((o) => o.lane === l).map((o) => wrap(me.z - o.z)).filter((s) => s > 2), 60)); me.side = room(me.lane - 1) >= room(me.lane + 1) ? -1 : 1; me.stuck = .01; }
    others.forEach((o) => { if (o.temper !== undefined) return drive(o, o.temper, dt); const [l, g] = ahead(o, LANES[o.lane], 1.9);
      // a driver with the white car right behind them for a while gives way: into the next lane, or by going faster until it is past
      const pushed = me.lead === o && me.gap < 14 && S.temper > .6; o.push = pushed ? (o.push || 0) + dt : Math.max(0, (o.push || 0) - dt * .25); 
      // drivers do not like to sit beside each other: whoever is behind eases off, which leaves the openings that weaving needs
      const beside = cars.some((c) => { const s = wrap(o.z - c.z); return c !== o && c !== me && Math.abs(c.lane - o.lane) === 1 && s >= 0 && s < 17; });
      o.want = LANE_KMH[o.lane] / 3.6 * (1 + .3 * clamp(o.push - .8)) * (beside ? .88 : 1);
      if (me.stuck > .4 && o.lane === me.lane + me.side) { const s = wrap(me.z - o.z); if (s > 1 && s < 34) o.want *= 1.4; else if (s <= 1 && s > -14) o.want *= .7; }
      if (pushed && o.push > 1.2 && me.lane === o.lane && Math.abs(me.vx) < .3) { const to = [o.lane + 1, o.lane - 1].find((n) => n >= 0 && n < 4 && cars.every((c) => c === o || (Math.abs(c.x - LANES[n]) > 2.2 && c.lane !== n) || Math.abs(wrap(c.z - o.z)) > (c.len + o.len) / 2 + 5)); if (to !== undefined) { o.lane = to; o.push = 0; } }
      if (o.x !== LANES[o.lane]) { o.signal = Math.abs(LANES[o.lane] - o.x) > .5 ? Math.sign(LANES[o.lane] - o.x) : 0; o.vx += (4 * (LANES[o.lane] - o.x) - 4 * o.vx) * dt; o.x += o.vx * dt; } o.lead = l; o.gap = g; o.a = l ? follow(o.v, o.want, g, l.v, 1.1, 3, 1.6, 2.4) : 1; });
    S.hands ? steer(dt) : drive(me, S.temper, dt);
    S.lead = me.lead; S.gap = me.gap;
    cars.forEach((c) => { c.v = Math.max(8, c.v + c.a * dt); if (c.lead && c.gap < .9) c.v = Math.min(c.v, Math.max(6, c.lead.v - (.9 - c.gap) * 4)); c.z -= c.v * dt; });
    S.travelled += me.v * dt;
    // for the picture: how far the wheels have turned, and how the body answers to steering and braking.
    // At their real speed the spokes would jump from frame to frame and seem to stand still, so they turn at a sixth of it
    cars.forEach((c) => { const side = (c.vx - (c.vx0 || 0)) / dt; c.vx0 = c.vx; c.side = (c.side || 0) + (side - (c.side || 0)) * Math.min(1, dt * 9); c.dive = (c.dive || 0) + (c.a - (c.dive || 0)) * Math.min(1, dt * 6); c.turn = ((c.turn || 0) + c.v * dt * .16 / .34) % (Math.PI * 2); });
    const at = S.focus || me; cars.forEach((o) => { if (o !== at) o.z = at.z + wrap(o.z - at.z); });
    cars.forEach((c) => { const g = c.gap; c.ai += (score(c, g) - c.ai) * Math.min(1, dt * (c === me ? 3.2 : 2)); c.brake += ((c.a < -.7 ? 1 : 0) - c.brake) * Math.min(1, dt * 9); });
    const T0 = S.trail, end = T0[T0.length - 1];
    if (!end || S.travelled - end.d > .8) { T0.push({ d: S.travelled, x: me.x, ai: me.ai, t: S.clock }); if (T0.length > 220) T0.shift(); }
  };
  for (let i = 0; i < 240; i++) S.step(1 / 30);
  return S;
}

/* ------------------------------------------------ the cars, cut out of their sheet */
const sheet = typeof Image === 'undefined' ? null : new Image();
export const loaded = sheet ? new Promise((ok) => { sheet.onload = () => (sheet.decode ? sheet.decode().then(ok, ok) : ok()); sheet.onerror = ok; const at = new URL('../img/render/cars.webp', import.meta.url); at.search = new URL(import.meta.url).search; sheet.src = at.href; }) : Promise.resolve();
const cut = (g, key, alpha = 1) => { if (!sheet.naturalWidth || alpha <= 0) return; const c = CELLS[key], w = c.w / PPM, h = c.h / PPM; g.globalAlpha = alpha; g.drawImage(sheet, c.x, c.y, c.w, c.h, -w / 2, -h / 2, w, h); g.globalAlpha = 1; };

// the live cars arrive after the page is up; until then, and where there is no WebGL, the pictures stand in for them
let three = null, asked = null;
export const models = () => (asked ||= import('./traffic-3d.js').then((m) => m.cars3d()).then((r) => (three = r)).catch(() => null));

/* ------------------------------------------------ the road, drawn once: a strip STRIP metres long that repeats */
const STRIP = 72, EDGE = 7.5, RAIL = 8.35, BIG = (c) => (c.kind === 'lorry' ? 1 : 1.1); // cars are drawn a tenth larger than life
function strip(ppm, H, cy, res) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), k = ppm * res; cv.width = Math.round(STRIP * k); cv.height = Math.round(H * res);
  const sx = cv.width / STRIP, up = cy * res, Y = (x, h = 0) => up + (x * FLAT - h * RISE) * k; let q = 71; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  // everything is drawn three times, one strip apart, so the ends meet
  const thrice = (f) => [-1, 0, 1].forEach((i) => { g.save(); g.translate(i * cv.width, 0); f(); g.restore(); });
  const band = (x0, x1, c, h0 = 0, h1 = h0) => { g.fillStyle = c; g.fillRect(0, Y(x0, h0), cv.width, Y(x1, h1) - Y(x0, h0)); };
  const grad = (x0, x1, stops) => { const l = g.createLinearGradient(0, Y(x0), 0, Y(x1)); stops.forEach(([t, c]) => l.addColorStop(t, c)); return l; };
  g.fillStyle = '#2b2d32'; g.fillRect(0, 0, cv.width, cv.height);
  band(-EDGE, EDGE, '#303238');
  // stones in the asphalt, a little longer than wide
  const n = document.createElement('canvas'); n.width = n.height = 256; { const c = n.getContext('2d'), d = c.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(), w = rnd(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = w > .93 ? 34 : w * 15; } c.putImageData(d, 0, 0); }
  g.imageSmoothingEnabled = true; { const s = Math.max(1, k * .024), w = cv.width / Math.max(1, Math.round(cv.width / (256 * s * 2.4))); for (let x = 0; x < cv.width; x += w) for (let y = 0; y < cv.height; y += 256 * s) g.drawImage(n, x, y, w, 256 * s); }
  // the middle of a lane is stained, the two wheel tracks are polished
  LANES.forEach((l) => { band(l - .5, l + .5, grad(l - .5, l + .5, [[0, 'rgba(12,13,16,0)'], [.5, 'rgba(12,13,16,.3)'], [1, 'rgba(12,13,16,0)']])); [-.82, .82].forEach((t) => band(l + t - .42, l + t + .42, grad(l + t - .42, l + t + .42, [[0, 'rgba(190,196,210,0)'], [.5, 'rgba(190,196,210,.075)'], [1, 'rgba(190,196,210,0)']]))); });
  // sealed cracks, the marks of hard braking
  g.lineJoin = g.lineCap = 'round'; [[20, -7.2, 26, 7.3], [61, -7.3, 57, 2.2], [36, 1, 45, 6.9]].forEach(([x0, z0, x1, z1]) => { g.strokeStyle = 'rgba(10,11,13,.4)'; g.lineWidth = .055 * k; g.beginPath(); for (let i = 0; i <= 22; i++) { const t = i / 22; g.lineTo((x0 + (x1 - x0) * t + (rnd() - .5) * .7) * sx, Y(z0 + (z1 - z0) * t)); } g.stroke(); });
  thrice(() => [[30, LANES[1], 15], [63, LANES[2], 17], [2, LANES[0], 10]].forEach(([x, l, w]) => [-.78, .78].forEach((t) => { const f = g.createLinearGradient(x * sx, 0, (x + w) * sx, 0); f.addColorStop(0, 'rgba(8,8,10,0)'); f.addColorStop(.7, 'rgba(8,8,10,.42)'); f.addColorStop(1, 'rgba(8,8,10,.1)'); g.fillStyle = f; g.fillRect(x * sx, Y(l + t - .1), w * sx, .2 * FLAT * k); })));
  // paint, a little worn, with a reflector between the dashes
  const worn = (x, z, w, d) => { g.fillStyle = MARK; g.globalAlpha = .9; g.fillRect(x * sx, Y(z - d / 2), w * sx, Math.max(1.5 * res, d * FLAT * k)); g.globalAlpha = 1; g.fillStyle = 'rgba(48,50,56,.45)'; for (let i = 0; i < w * 6; i++) { const s = (.01 + rnd() * .03) * k; g.fillRect((x + rnd() * w) * sx, Y(z - d / 2 + rnd() * d), s * 2, s * .7); } };
  [-EDGE, EDGE].forEach((x) => worn(0, x, STRIP, .16)); [-3.6, 0, 3.6].forEach((l) => { for (let x = 0; x < STRIP; x += 9) { worn(x, l, 3, .15); g.fillStyle = 'rgba(8,8,10,.6)'; g.fillRect((x + 5.92) * sx, Y(l - .07), .2 * k, .2 * k); g.fillStyle = '#e9ecf2'; g.fillRect((x + 5.92) * sx, Y(l - .07), .16 * k, .13 * k); } });
  // rumble strips outside the lines
  g.fillStyle = 'rgba(8,8,10,.28)'; for (let x = 0; x < STRIP; x += .6) [-EDGE - .62, EDGE + .28].forEach((z) => g.fillRect(x * sx, Y(z), .2 * sx, .34 * FLAT * k));
  const post = 18;
  // far side: a concrete wall, dirt along its foot, ground behind it
  g.fillStyle = '#25272b'; g.fillRect(0, 0, cv.width, Math.max(0, Y(-RAIL - .3, .85))); band(-RAIL, -RAIL + .46, grad(-RAIL, -RAIL + .46, [[0, 'rgba(6,7,10,.5)'], [.3, 'rgba(6,7,10,.2)'], [1, 'rgba(6,7,10,0)']]));
  band(-RAIL - .3, -RAIL, '#c3c5c8', .85); band(-RAIL, -RAIL, '#96999e', .85, .3); band(-RAIL, -RAIL + .12, '#a9acb1', .3, 0);
  g.fillStyle = 'rgba(20,22,26,.55)'; for (let x = 0; x < STRIP; x += 6) g.fillRect(x * sx, Y(-RAIL - .3, .85), Math.max(1, .05 * k), Y(-RAIL + .12) - Y(-RAIL - .3, .85));
  thrice(() => [post, post + 36].forEach((x) => { const l = g.createLinearGradient((x - .12) * sx, 0, (x + .12) * sx, 0); l.addColorStop(0, '#e4e6ea'); l.addColorStop(1, '#7c8087'); g.fillStyle = l; g.fillRect((x - .11) * sx, 0, .22 * sx, Y(-RAIL - .15, .85)); }));
  // near side: gravel, and a steel rail on posts
  { const y = Y(RAIL + .1); g.fillStyle = '#3b3c3b'; g.fillRect(0, y, cv.width, cv.height - y); for (let i = 0; i < 5200; i++) { g.fillStyle = rnd() > .5 ? 'rgba(150,148,140,.22)' : 'rgba(12,12,12,.28)'; const s = (.02 + rnd() * .035) * k; g.fillRect(rnd() * cv.width, y + rnd() * (cv.height - y), s * 1.5, s); } }
  band(RAIL - .32, RAIL - .14, 'rgba(6,7,10,.4)'); for (let x = 1; x < STRIP; x += 4) { g.fillStyle = '#6d7177'; g.fillRect(x * sx, Y(RAIL + .06, .72), .13 * k, Y(RAIL + .06) - Y(RAIL + .06, .72)); }
  { const a = Y(RAIL, .78), b = Y(RAIL, .4), l = g.createLinearGradient(0, a, 0, b + .06 * k); [[0, '#eef0f3'], [.22, '#aeb3ba'], [.42, '#777c84'], [.55, '#d4d8dd'], [.8, '#8d929a'], [1, '#5b5f66']].forEach(([t, c]) => l.addColorStop(t, c)); g.fillStyle = l; g.fillRect(0, a, cv.width, b - a + .06 * k); g.fillStyle = 'rgba(20,22,26,.5)'; for (let x = 3; x < STRIP; x += 4) g.fillRect(x * sx, a, Math.max(1, .03 * k), b - a + .06 * k); }
  return cv;
}

/* ------------------------------------------------ the picture: ppm is pixels per metre, at is the part of the width where the white car sits when S.pan is 0 */
export function picture(g, S, W, H, { ppm = 24, at = .32, cy = H / 2, labels = true, font = 'sans-serif' } = {}) {
  const { me, cars } = S, F = S.focus || me, eye = F.z + (S.pan || 0), travelled = S.travelled, X = (z) => W * at + (eye - z) * ppm, Y = (x) => cy + x * FLAT * ppm, res = g.getTransform().a;
  // the road slides under the cars
  const key = [ppm, H, cy, res].map((v) => v.toFixed(3)).join(); if (S.stripKey !== key) { S.stripKey = key; S.strip = strip(ppm, H, cy, res); }
  const long = STRIP * ppm; for (let x = -((((travelled + me.z - eye) * ppm - W * at) % long) + long) % long; x < W; x += long) g.drawImage(S.strip, x, 0, long, H);
  // where the white car has been, coloured by what it scored there; the ticks are one second apart
  const T = S.trail; g.lineCap = 'butt';
  const px = (p) => X(me.z) - (travelled - p.d) * ppm;
  for (let i = 1; i < T.length; i++) { const x1 = px(T[i]); if (x1 < -30 || x1 > W + 60) continue; const x0 = px(T[i - 1]); g.strokeStyle = rgb(T[i].ai); g.globalAlpha = .95; g.lineWidth = .3 * ppm; g.beginPath(); g.moveTo(x0 - .6, Y(T[i - 1].x)); g.lineTo(x1 + .6, Y(T[i].x)); g.stroke(); if (Math.floor(T[i].t) !== Math.floor(T[i - 1].t)) { g.lineWidth = Math.max(1.5, .12 * ppm); g.beginPath(); g.moveTo(x1, Y(T[i].x - .62)); g.lineTo(x1, Y(T[i].x + .62)); g.stroke(); } } g.globalAlpha = 1;
  // influence zone: it grows with the index
  const zone = (c, main) => {
    const hw = main ? 1.95 + c.ai * .011 : 1.55, hl = (main ? 3.9 + c.ai * .034 : 3.2 + c.ai * .012) + (c.len - 4.6) / 2, x = X(c.z) + (hl - 3.2 - (c.len - 4.6) / 2) * .8 * ppm, col = rgb(c.ai);
    g.save(); g.translate(x, Y(c.x)); g.scale(hl * ppm, hw * FLAT * ppm); g.beginPath(); g.arc(0, 0, 1, 0, 7);
    if (main) { const f = g.createRadialGradient(0, 0, .3, 0, 0, 1), soft = (a) => col.replace(')', ` / ${a})`); f.addColorStop(0, soft(.1)); f.addColorStop(.7, soft(.24)); f.addColorStop(1, soft(.5)); g.fillStyle = f; g.fill(); } g.restore();
    g.strokeStyle = col; g.globalAlpha = main ? 1 : .6; g.lineWidth = main ? Math.max(2, .1 * ppm) : Math.max(1, .05 * ppm); g.stroke(); g.globalAlpha = 1;
  };
  const seen = cars.filter((c) => X(c.z) > -6 * ppm && X(c.z) < W + 6 * ppm).sort((a, b) => a.x - b.x);
  seen.forEach((c) => { if (c !== F) zone(c, false); }); zone(F, true);
  // each car turns on the ground, which the leaning camera sees a little flatter
  const live = three && three.ok() ? three : null, yaw = (c) => (c.vx ? clamp(c.vx / c.v * 1.3, -.16, .16) : 0), place = (c, draw) => { g.save(); g.translate(X(c.z), Y(c.x)); g.scale(ppm * BIG(c), ppm * BIG(c) * FLAT); g.rotate(yaw(c)); g.scale(1, 1 / FLAT); draw(); g.restore(); };
  seen.forEach((c) => place(c, () => {
    if (!live) cut(g, `${c.kind}-shadow`);
    if (c.brake > .05) { const x = -c.len / 2 - .5, f = g.createRadialGradient(x, 0, 0, x, 0, 1.5); f.addColorStop(0, `rgb(255 40 30 / ${.42 * c.brake})`); f.addColorStop(1, 'rgb(255 40 30 / 0)'); g.fillStyle = f; g.fillRect(x - 1.5, -1.5, 3, 3); }
  }));
  // the measured gap
  const L = F.lead, gap = F.gap;
  if (L && gap < 50 && gap > 1) {
    const x0 = X(F.z) + (F.len / 2 * BIG(F) + .06) * ppm, x1 = X(L.z) - (L.len / 2 * BIG(L) + .06) * ppm, y = Y((F.x + L.x) / 2), lw = Math.max(1.5, .07 * ppm); g.globalAlpha = clamp((50 - gap) / 10); g.fillStyle = MARK; g.fillRect(x0, y - lw / 2, x1 - x0, lw); [x0, x1].forEach((x) => g.fillRect(x - lw / 2, y - .5 * ppm, lw, ppm));
    const t = `${Math.round(gap)} m`, fs = clamp(.72 * ppm, 11, 18); g.font = `600 ${fs}px ${font}`; const w = g.measureText(t).width + fs * .9, mid = Math.min((x0 + x1) / 2, W - w / 2 - (W < 640 ? 28 : 8));
    if (x1 - x0 > w + 10) { g.beginPath(); g.roundRect(mid - w / 2, y - fs * .8, w, fs * 1.6, fs * .8); g.fill(); g.fillStyle = ROAD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, mid, y + fs * .06); } g.globalAlpha = 1;
  }
  const fs = clamp(.6 * ppm, 11, 16); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (live) {
    // drawn larger than shown, so the fine lines between the panels do not flicker
    const blink = S.clock * 1.6 % 1 < .55 ? 1 : 0, w = Math.round(W * res), h = Math.round(H * res), fine = clamp(Math.sqrt(5e6 / (w * h)), 1, 1.5), k = res * Math.round(w * fine) / w; g.save(); g.imageSmoothingQuality = 'high'; g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(live.draw(seen.map((c) => ({ car: c.car, kind: c.kind, x: X(c.z) / ppm, y: c.x, yaw: yaw(c), size: BIG(c), turn: c.turn, steer: clamp((c.side || 0) * .035 + yaw(c) * .25, -.16, .16), roll: clamp((c.side || 0) * -.006, -.035, .035), pitch: clamp((c.dive || 0) * .004, -.02, .014), brake: c.brake, left: c.signal < 0 ? blink : 0, right: c.signal > 0 ? blink : 0 })), Math.round(w * fine), Math.round(h * fine), ppm * k, cy * k), 0, 0, w, h); g.restore();
  }
  seen.forEach((c) => {
    if (!live) place(c, () => { cut(g, c.car); cut(g, `${c.kind}-brake`, c.brake > .15 ? c.brake : 0); if (c.signal && S.clock * 1.6 % 1 < .55) cut(g, `${c.kind}-${c.signal < 0 ? 'left' : 'right'}`); });
    if (!labels || (c === me && !S.numbers)) return; const [x, h] = KIND[c.kind].roof; g.font = `600 ${fs}px ${font}`; g.fillStyle = CARS[c.car][2]; g.fillText(Math.round(c.ai), X(c.z) + x * BIG(c) * ppm, Y(c.x) - h * RISE * BIG(c) * ppm + fs * .06);
  });
}
// which car is under a point of the picture
export const under = (S, x, y, W, { ppm, at, cy }) => { const F = S.focus || S.me, eye = F.z + (S.pan || 0); let best = null, d = 1e9; S.cars.forEach((c) => { const dx = (x - (W * at + (eye - c.z) * ppm)) / ppm, dy = (y - (cy + c.x * FLAT * ppm)) / ppm + .35, q = Math.hypot(dx * .7, dy * 1.3); if (Math.abs(dx) < c.len / 2 + 1 && Math.abs(dy) < 1.7 && q < d) { d = q; best = c; } }); return best; };

/* ------------------------------------------------ on the page */
function mount(cv) {
  const box = cv.closest('[data-drive]'), motion = document.documentElement.classList.contains('motion'), g = cv.getContext('2d'); if (!g || !g.roundRect) return;
  const S = simulation(), font = getComputedStyle(document.body).fontFamily; let W = 0, H = 0, dpr = 1, ppm = 20, slow = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ppm = Math.max(13, H / 13.9); };
  const paint = () => { if (!W) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); picture(g, S, W, H, { ppm, at: 0, cy: H / 2, font }); };
  // the camera rides with the traffic, not with the white car: the car pulls ahead when it speeds up and drops back when it brakes.
  // A calm driver sits at the back of the picture, an aggressive one works through to the front
  const spot = () => { const w = W / ppm; return w * (.2 + (w < 30 ? .16 : .32) * S.temper); };
  const step = (dt) => {
    S.step(dt); slow += (S.me.v - slow) * dt / 3; const w = W / ppm;
    S.pan += (S.me.v - slow - (S.pan - spot()) * .45) * dt; S.pan = clamp(S.pan, Math.min(3.2, w * .2), w * (w < 30 ? .5 : .74));
  };
  const q = (s) => box.querySelector(s), num = q('[data-ai]');
  const bars = ['speed', 'accel', 'gap', 'drift'].map((x) => { const r = q(`[data-gauge="${x}"]`); return r && { v: r.querySelector('b'), i: r.querySelector('i') }; });
  const btns = [...box.querySelectorAll('[data-temper]')]; let auto = true, phase = 0, next = 5, last = null, shown = -1, seen = false;
  const set = (i) => { S.aim = i / 2; phase = i; btns.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', String(i === j)); }); };
  const roll = window.HAS && window.HAS.roll;
  const readout = (t) => {
    if (!num || t - shown < .16) return; shown = t; const v = Math.round(S.me.ai);
    roll ? roll(num, String(v).padStart(2, '0')) : (num.textContent = v); box.style.setProperty('--ai', rgb(v));
    const d = Math.min(...LANES.map((l) => Math.abs(S.me.x - l))), m = S.me, gap = S.gap;
    [[Math.round(m.v * 3.6) + ' km/h', m.v * 3.6 / 150], [Math.abs(m.a).toFixed(1) + ' m/s²', Math.abs(m.a) / 5], [gap < 50 ? Math.max(0, gap).toFixed(0) + ' m' : 'Clear', gap < 50 ? 1 - gap / 50 : 0], [d.toFixed(1) + ' m', d / 1.5]].forEach(([s, f], i) => { if (!bars[i]) return; bars[i].v.textContent = s; bars[i].i.style.transform = `scaleX(${clamp(f).toFixed(3)})`; });
  };
  const HOLD = [7, 6, 14];
  btns.forEach((b, i) => b.addEventListener('click', () => { auto = false; set(i); if (!motion) { for (let k = 0; k < 420; k++) step(1 / 60); paint(); readout(k0 += 1); } })); let k0 = 0;
  size(); slow = S.me.v; S.pan = spot(); set(1); box.classList.add('live'); loaded.then(paint);
  // the models are fetched when the road comes near the screen
  new IntersectionObserver((en, me) => { if (!en.some((e) => e.isIntersecting)) return; me.disconnect(); models().then(paint); }, { rootMargin: '900px' }).observe(cv);
  new ResizeObserver(() => { size(); paint(); }).observe(cv);
  if (!motion) { set(2); for (let k = 0; k < 700; k++) step(1 / 60); paint(); readout(0); return; }
  paint(); readout(0);
  const frame = (now) => {
    if (!seen) { last = null; return; }
    const t = now / 1000, dt = last === null ? 0 : clamp(t - last, 0, .1); last = t;
    if (auto) { next -= dt; if (next < 0) { set((phase + 1) % 3); next = HOLD[phase]; } }
    for (let left = dt; left > 1e-4; left -= 1 / 60) step(Math.min(left, 1 / 60));
    paint(); readout(t); requestAnimationFrame(frame);
  };
  new IntersectionObserver((en) => { const on = en[en.length - 1].isIntersecting; if (on && !seen) { seen = true; requestAnimationFrame(frame); } else if (!on) seen = false; }, { rootMargin: '80px' }).observe(cv);
}
if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-traffic]').forEach(mount);
  const demo = document.querySelector('[data-demo="index"]');
  if (demo) import('./traffic-demo.js').then((m) => m.default(demo, { simulation, picture, under, loaded, models, MODEL, rgb, NAMES, clamp }));
}
