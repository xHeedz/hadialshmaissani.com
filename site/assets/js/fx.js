/* Set pieces: clips inside the letters of the name, the monogram, the picture trail, the pixel ball and the chip lens. */
(() => {
  'use strict';
  const HAS = window.HAS || {}, motion = !!HAS.motion, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // run a drawing loop only while its element is on screen
  const loop = (el, fn) => { let on = false; const f = (t) => { if (!on) return; fn(t); requestAnimationFrame(f); }; new IntersectionObserver((en) => { const s = en[en.length - 1].isIntersecting; if (s && !on) { on = true; requestAnimationFrame(f); } else if (!s) on = false; }).observe(el); };
  const fit = (cv, max = 2) => { const d = Math.min(max, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); return [cv.getContext('2d'), w, h, d]; };

  /* the lens over the chip works by keyboard and touch too, so it does not wait for motion */
  $$('[data-xray]').forEach((box) => {
    const pic = $('.xray-in', box); let r = 0, to = 0, x = .62, y = .44, tx = x, ty = y, raf = 0;
    const run = () => { r += (to - r) * .16; x += (tx - x) * .2; y += (ty - y) * .2; box.style.setProperty('--s', `${r.toFixed(1)}px`); box.style.setProperty('--x', `${(x * 100).toFixed(2)}%`); box.style.setProperty('--y', `${(y * 100).toFixed(2)}%`); raf = Math.abs(to - r) + Math.abs(tx - x) + Math.abs(ty - y) > .01 ? requestAnimationFrame(run) : 0; };
    const go = () => { if (!motion) { r = to; x = tx; y = ty; } if (!raf) raf = requestAnimationFrame(run); }, size = () => pic.clientWidth * .17, at = (e) => { const q = pic.getBoundingClientRect(); tx = clamp((e.clientX - q.left) / q.width); ty = clamp((e.clientY - q.top) / q.height); };
    box.addEventListener('pointerenter', (e) => { at(e); if (r < 2) { x = tx; y = ty; } to = size(); go(); }); box.addEventListener('pointermove', (e) => { at(e); to = size(); go(); });
    box.addEventListener('pointerleave', () => { to = size() * .55; tx = .56; ty = .46; go(); }); box.addEventListener('focus', () => { tx = .5; ty = .5; to = pic.clientWidth * .4; go(); }); box.addEventListener('blur', () => { to = size() * .55; go(); });
    new IntersectionObserver((en) => { if (en[0].isIntersecting && !to) { to = size() * .55; tx = .56; ty = .46; go(); } }, { threshold: .4 }).observe(box);
  });
  if (!motion) return;

  /* home: every letter of the name is a window onto a different project */
  const name = $('[data-letters]');
  if (name) {
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' }); v.setAttribute('muted', ''); v.innerHTML = '<source src="assets/video/letters.mp4" type="video/mp4"><source src="assets/video/letters.webm" type="video/webm">';
    const cv = document.createElement('canvas'), ls = $$('i', name); let g, W, H, D, boxes = []; name.append(cv);
    const size = () => { [g, W, H, D] = fit(cv); const b = name.getBoundingClientRect(); boxes = ls.map((l) => { const p = l.parentElement.getBoundingClientRect(); return [l.offsetLeft, p.top - b.top, l.offsetWidth, p.height]; }); if (ls[0].offsetParent !== name) boxes = ls.map((l, i) => { const r = l.getBoundingClientRect(); return [r.left - b.left, boxes[i][1], r.width, boxes[i][3]]; }); };
    const draw = () => {
      if (!v.videoWidth) return; const cw = v.videoWidth / 6, ch = v.videoHeight / 3; g.setTransform(D, 0, 0, D, 0, 0);
      boxes.forEach(([x, y, w, h], i) => { const k = Math.min(cw / w, ch / h), sw = w * k, sh = h * k; g.drawImage(v, (i % 6) * cw + (cw - sw) / 2, Math.floor(i / 6) * ch + (ch - sh) / 2, sw, sh, x - .5, y + 1, w + 1, h - 2); });
    };
    const start = () => { size(); draw(); name.classList.add('on'); loop(name, draw); new ResizeObserver(() => { size(); draw(); }).observe(name); new IntersectionObserver((en) => (en[0].isIntersecting ? v.play().catch(() => {}) : v.pause())).observe(name); };
    v.addEventListener('canplay', () => setTimeout(start, 500), { once: true }); v.load();
  }

  /* home: the monogram, made of loose pieces that part around the cursor */
  const mark = $('[data-mark]');
  if (mark && mark.offsetWidth) {
    let [g, W, H, D] = fit(mark); const o = document.createElement('canvas'), S = 7; o.width = W; o.height = H; const c = o.getContext('2d', { willReadFrequently: true }); c.font = `700 ${H * 1.18}px "Instrument Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const P = [], build = () => { c.clearRect(0, 0, W, H); c.fillText('HA', W / 2, H * .54); const im = c.getImageData(0, 0, W, H).data; P.length = 0; for (let y = S / 2; y < H; y += S) for (let x = S / 2; x < W; x += S) if (im[((y | 0) * W + (x | 0)) * 4 + 3] > 128) P.push({ hx: x, hy: y, x: W * Math.random(), y: H * (Math.random() * 2 - .5), vx: 0, vy: 0, k: Math.random() }); };
    const COL = ['#ff6a2b', '#ffd02e', '#5aa2ff', '#ff7fa3', '#5fd39a', '#a98bf0']; let mx = -999, my = -999, seen = false;
    (document.fonts ? document.fonts.load('700 100px "Instrument Sans"') : Promise.resolve()).then(() => { build(); loop(mark, () => {
      const ink = getComputedStyle(mark).color; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy), R = 78; if (d < R) { const f = (1 - d / R) * 3.4; p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f; } p.vx = (p.vx + (p.hx - p.x) * .045) * .84; p.vy = (p.vy + (p.hy - p.y) * .045) * .84; p.x += p.vx; p.y += p.vy; const off = Math.hypot(p.x - p.hx, p.y - p.hy); g.fillStyle = off > 3 ? COL[(p.k * 6) | 0] : ink; const z = S * .74; g.fillRect(p.x - z / 2, p.y - z / 2, z, z); }
    }); });
    addEventListener('pointermove', (e) => { const r = mark.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    new ResizeObserver(() => { const [, w] = [0, mark.clientWidth]; if (!w || w === W) return; [g, W, H, D] = fit(mark); o.width = W; o.height = H; c.font = `700 ${H * 1.18}px "Instrument Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; build(); }).observe(mark);
  }

  /* project covers tumble out behind the cursor on the title */
  const field = $('.has-trail');
  if (field && fine) {
    const list = ['3ayn', 'gantry', 'chip', 'smart-lab', 'edge-llm', 'digital-safe', 'black-hole', 'fire-reporting', 'homelab', '8-bit', 'soc-pipeline', 'fourier'], T = { '3ayn': '#ff6a2b', gantry: '#8d2016', chip: '#0b3bff', 'smart-lab': '#cff367', 'edge-llm': '#d72f92', 'digital-safe': '#d81f1a', 'black-hole': '#703dc6', 'fire-reporting': '#bfe0ff', homelab: '#2e4ad1', '8-bit': '#0a0a0c', 'soc-pipeline': '#19c3b2', fourier: '#f0936a' };
    let i = 0, lx = null, ly = 0, ready = false; const imgs = {};
    field.addEventListener('pointerenter', () => { if (ready) return; ready = true; list.forEach((n) => { const m = new Image(); m.src = `assets/img/render/${n}.webp`; imgs[n] = m; }); }, { once: true });
    field.addEventListener('pointermove', (e) => {
      const q = field.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; if (lx === null) { lx = x; ly = y; return; } const dx = x - lx, dy = y - ly; if (Math.hypot(dx, dy) < 120) return; lx = x; ly = y;
      const n = list[i++ % list.length], im = imgs[n]; if (!im || !im.complete) return; const el = document.createElement('div'); el.className = 'trail'; el.setAttribute('aria-hidden', 'true'); el.style.background = T[n]; el.append(im.cloneNode()); field.append(el);
      const r = clamp(dx * .12, -20, 20), at = (px, py, s, a) => `perspective(900px) translate(${px - 105}px, ${py - 78}px) scale(${s}) rotateX(${a}deg) rotateY(${r * 1.6 - a * .4}deg) rotate(${r * .5}deg)`;
      el.animate([{ transform: at(x - dx, y - dy, .4, 70), opacity: 0 }, { transform: at(x, y, 1, 0), opacity: 1, offset: .24, easing: 'linear' }, { transform: at(x + dx * .12, y + dy * .12, 1, -4), opacity: 1, offset: .66, easing: 'cubic-bezier(.6, 0, .9, .4)' }, { transform: at(x + dx * .2, y + 150, .7, -62), opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.2, .9, .3, 1)' }).onfinish = () => el.remove();
    });
  }

  /* skills: a ball of pixels that bursts as the page scrolls and gathers again on the way back */
  const storm = $('[data-storm]');
  if (storm && storm.offsetWidth) {
    let [g, W, H, D] = fit(storm, 1.75); const N = W < 500 ? 700 : 1500, P = Array.from({ length: N }, (_, i) => { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, s: .5 + Math.random(), d: Math.random(), w: Math.random() * 6.28 }; }), COL = ['#15803d', '#34c759', '#cff367', '#ffd02e', '#5aa2ff', '#ff7fa3']; let k = 0, mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true }); new ResizeObserver(() => { if (storm.clientWidth) [g, W, H, D] = fit(storm, 1.75); }).observe(storm);
    loop(storm, (t) => {
      t /= 1000; const want = clamp(scrollY / 420); k += (want - k) * .09; rx += (my * .9 - rx) * .05; ry += (mx * 1.4 - ry) * .05; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      const R = W < 500 ? 60 : W < 600 ? 84 : 168, cx = W < 500 ? W - 92 : W < 600 ? W - 150 : W * .62, cy = W < 500 ? 112 : W < 600 ? 138 : 258, ca = Math.cos(t * .25 + ry), sa = Math.sin(t * .25 + ry), cb = Math.cos(.35 + rx), sb = Math.sin(.35 + rx), dark = document.documentElement.classList.contains('theme-dark');
      for (let i = 0; i < N; i++) { const p = P[i], e = clamp(k * 1.5 - p.d * .5), burst = 1 + e * e * (1.2 + p.s * 2.6), sw = e * Math.sin(t * .9 + p.w) * .25; let x = p.x * ca + p.z * sa, z = p.z * ca - p.x * sa, y = p.y * cb - z * sb; z = z * cb + p.y * sb; const f = 2.8 / (2.8 - z * burst * .55); if (f < 0 || f > 9) continue; const wave = 1 + Math.sin(p.y * 5 + t * 1.4) * .035, px = cx + (x * burst * wave + sw) * R * f, py = cy + (y * burst * wave + sw) * R * f, q = (1.6 + p.s * 2.2) * f; g.globalAlpha = clamp((.25 + (z + 1) * .42) * (1 - e * .55)); g.fillStyle = i % 7 ? (dark ? '#34c759' : '#15803d') : COL[(i / 7 | 0) % 6]; g.fillRect(px - q / 2, py - q / 2, q, q); }
      g.globalAlpha = 1;
    });
  }
})();
