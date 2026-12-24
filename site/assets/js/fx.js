/* Set pieces: the logo and the chip lens. */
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
    const go = () => { if (!motion) { r = to; x = tx; y = ty; } if (!raf) raf = requestAnimationFrame(run); }, size = () => pic.clientWidth * .2, rest = () => pic.clientWidth * .5, at = (e) => { const q = pic.getBoundingClientRect(); tx = clamp((e.clientX - q.left) / q.width); ty = clamp((e.clientY - q.top) / q.height); };
    box.addEventListener('pointerenter', (e) => { at(e); if (r < 2) { x = tx; y = ty; } to = size(); go(); }); box.addEventListener('pointermove', (e) => { at(e); to = size(); go(); });
    box.addEventListener('pointerleave', () => { to = rest(); tx = .5; ty = .5; go(); }); box.addEventListener('focus', () => { tx = .5; ty = .5; to = rest(); go(); }); box.addEventListener('blur', () => { to = rest(); go(); });
    new IntersectionObserver((en) => { if (en[0].isIntersecting && !to) { to = rest(); tx = .5; ty = .5; x = .5; y = .5; go(); } }, { threshold: .4 }).observe(box);
  });
  if (!motion) return;

  /* home: the logo, made of loose pieces that part around the cursor */
  const mark = $('[data-mark]');
  if (mark && mark.offsetWidth) {
    let [g, W, H, D] = fit(mark); const o = document.createElement('canvas'), S = 7; o.width = W; o.height = H; const c = o.getContext('2d', { willReadFrequently: true }); const [over, under] = mark.dataset.mark.split('|').map((d) => new Path2D(d));
    const P = [], build = () => { const k = Math.min(W, H) / 54; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(k, 0, 0, k, W / 2 - 32 * k, H / 2 - 32 * k); c.fillStyle = '#fff'; c.fill(over); c.fillStyle = '#000'; c.fill(under); const im = c.getImageData(0, 0, W, H).data; P.length = 0; for (let y = S / 2; y < H; y += S) for (let x = S / 2; x < W; x += S) if (im[((y | 0) * W + (x | 0)) * 4 + 3] > 128) P.push({ hx: x, hy: y, x: W * Math.random(), y: H * (Math.random() * 2 - .5), vx: 0, vy: 0, k: Math.random(), under: im[((y | 0) * W + (x | 0)) * 4] < 128 }); };
    const COL = ['#ff6a2b', '#ffd02e']; let mx = -999, my = -999, seen = false;
    build(); loop(mark, () => {
      const ink = getComputedStyle(mark).color; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy), R = 78; if (d < R) { const f = (1 - d / R) * 3.4; p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f; } p.vx = (p.vx + (p.hx - p.x) * .045) * .84; p.vy = (p.vy + (p.hy - p.y) * .045) * .84; p.x += p.vx; p.y += p.vy; const off = Math.hypot(p.x - p.hx, p.y - p.hy); g.fillStyle = off > 3 ? COL[p.k > .5 ? 1 : 0] : p.under ? COL[0] : ink; const z = S * .74; g.fillRect(p.x - z / 2, p.y - z / 2, z, z); }
    });
    addEventListener('pointermove', (e) => { const r = mark.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    new ResizeObserver(() => { const [, w] = [0, mark.clientWidth]; if (!w || w === W) return; [g, W, H, D] = fit(mark); o.width = W; o.height = H; build(); }).observe(mark);
  }
})();
