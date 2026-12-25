// Two covers that move: the fire reporting chat and the ByteMed intake. Drawn on a 1200 by 900 sheet.
// The same drawing, finished, is the still picture (tools/render/covers.html), so both always match.

export const FIRE = `<canvas></canvas><div class="cv-ph cv-chat"><div class="cv-top">Fire reports</div>
  <p class="me" data-s>Fire near the pine trees</p><p data-s>Where are you?</p><p class="me" data-s>Next to the school gate</p><p data-s>Is anyone inside?</p><p class="me" data-s>No</p><p data-s>Help is on the way</p></div>`;

export const BYTEMED = `<div class="cv-say" style="left:30px;top:300px;width:560px" data-s>I’m so tired lately, and I’m always freezing.</div>
  <div class="cv-say pink" style="left:110px;top:470px;width:480px" data-s>My hair is dry and I gained 5 kg.</div>
  <svg style="left:200px;top:640px" width="420" height="150" viewBox="0 0 420 150" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" data-s><path d="M10 20C60 120 200 140 390 96" class="cv-arc"/><path class="cv-tip" d="M350 62l42 33-30 43"/></svg>
  <div class="cv-ph cv-card"><h3>Patient record</h3><p style="background:#ffeeb8"><b>Age</b> 28</p><p style="background:#ffd3df" data-s><b>Complaint</b> tired, always cold<span data-s>, weight gain, dry hair, for 1 month</span></p><p style="background:#e9e6f5" data-s><b>History</b> no medication, thyroid issue in the family</p>
  <h3 data-s>Suggested labs</h3><p style="background:#dff3e4" data-s><b>Thyroid panel</b><br>TSH, Free T3, Free T4</p></div>`;

export const CSS = `.cv-sheet{position:absolute;left:0;top:0;width:1200px;height:900px;transform-origin:0 0;font-family:"Instrument Sans","IS",sans-serif}.cv-sheet>*{position:absolute;margin:0}.cv-sheet p,.cv-sheet h3{margin:0}
.cv-sheet>canvas{left:0;top:0;width:1200px;height:900px}
.cv-ph{overflow:hidden;box-sizing:border-box;background:#fff;border:15px solid #111113;border-radius:70px;color:#1f1f24}
.cv-chat{left:415px;top:26px;width:450px;height:850px;transform:rotate(6deg);display:flex;flex-direction:column;gap:13px;background:linear-gradient(#111113 104px,#fff 104px);font:600 34px/42px "Instrument Sans","IS",sans-serif;letter-spacing:-.02em}
.cv-top{flex:none;height:104px;padding:40px 32px 0;background:#111113;color:#fff;font-size:37px}
.cv-chat p{max-width:345px;padding:15px 24px;box-sizing:border-box;text-wrap:balance;border-radius:32px 32px 32px 8px;background:#ececf0;align-self:flex-start;margin:0 18px}.cv-chat p.me{align-self:flex-end;border-radius:32px 32px 8px 32px;background:#d6300f;color:#fff}
.cv-say{box-sizing:border-box;padding:30px 38px;border-radius:44px 44px 6px 44px;background:#ffb84d;color:#1b0710;font:600 42px/50px "Instrument Sans","IS",sans-serif;letter-spacing:-.02em}.cv-say.pink{background:#ff8fb3}
.cv-card{left:640px;top:34px;width:470px;height:832px;transform:rotate(5deg);font-size:27px;line-height:34px;padding:72px 22px 0}.cv-card::before{content:"";position:absolute;left:50%;top:16px;width:116px;height:32px;margin-left:-58px;border-radius:20px;background:#111113}
.cv-card p{border-radius:16px;padding:14px 18px;margin-bottom:12px}.cv-card h3{font-size:36px;font-weight:600;line-height:40px;font-stretch:88%;letter-spacing:-.02em;margin:24px 0 14px}.cv-card h3:first-child{margin-top:6px}.cv-card b{font-weight:600}
.cv-sheet [data-s]{transition:opacity .4s,translate .6s cubic-bezier(.2,.9,.25,1),scale .6s cubic-bezier(.2,.9,.25,1)}.cv-sheet .off{opacity:0;translate:0 26px;scale:.94}.cv-sheet span[data-s].off{translate:0;scale:1}
.cv-sheet svg{transition:none}.cv-sheet svg.off{opacity:1;translate:0;scale:1}.cv-sheet .cv-arc{stroke-dasharray:470;transition:stroke-dashoffset .8s ease}.cv-sheet .cv-tip{transition:opacity .25s .6s}.cv-sheet .off .cv-arc{stroke-dashoffset:480;transition-duration:.01s}.cv-sheet .off .cv-tip{opacity:0;transition-delay:0s}`;

// flames made of dots: their size follows a plume of noise that climbs. `heat` runs from 0 (out) to 1
export function flames(cv, wide = 1200) {
  const x = cv.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, G = Float32Array.from({ length: 4096 }, r);
  const n = (a, b) => { const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, F = f * f * (3 - 2 * f), H = g * g * (3 - 2 * g), h = (p, o) => G[((p & 63) << 6) | (o & 63)]; return (h(i, j) * (1 - F) + h(i + 1, j) * F) * (1 - H) + (h(i, j + 1) * (1 - F) + h(i + 1, j + 1) * F) * H; };
  const fb = (a, b) => n(a, b) * 0.6 + n(a * 2.1, b * 2.1) * 0.28 + n(a * 4.3, b * 4.3) * 0.12, step = 10.5, c = Math.cos(0.5), d = Math.sin(0.5), dots = [];
  for (let i = -90; i < 90; i++) for (let j = -90; j < 90; j++) { const X = 600 + (i * c - j * d) * step, Y = 450 + (i * d + j * c) * step; if (X > -10 && Y > -10 && X < 1210 && Y < 910) dots.push([X, Y]); }
  return (t, heat = 1) => {
    const k = cv.width / wide; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 1200, 900); x.fillStyle = '#ff3b1d'; x.beginPath();
    for (const [X, Y] of dots) {
      const u = (X - 600) / 600, v = 1 - Y / 900, V = v / Math.max(0.05, 0.35 + 0.65 * heat), w = (fb(X / 165, Y / 310 + 3 + t * 0.55) - 0.5) * 2;
      const side = 1 - Math.abs(u + w * 0.34 * (0.3 + V)) / (0.98 - 0.62 * V); if (side <= 0 || V > 1.5) continue;
      const e = Math.min(1, (Math.pow(side, 0.75) * 1.5 - V * (0.72 + 0.9 * fb(X / 105 + 9, Y / 450 + t * 0.95))) * 1.05 + 0.02 - (1 - heat) * 0.35); if (e < 0.02) continue;
      const q = Math.sqrt(e) * step * 0.72; x.moveTo(X + q, Y); x.arc(X, Y, q, 0, 6.2832);
    }
    x.fill();
  };
}

// each step shows one more part; times are in milliseconds after the step before
const PLAN = {
  fire: { html: FIRE, steps: [500, 1100, 1300, 1100, 1200, 1500], hold: 4200 },
  bytemed: { html: BYTEMED, steps: [500, 1700, 1000, 1000, 900, 900, 900, 250], order: [0, 3, 1, 4, 2, 5, 6, 7], hold: 4600 },
};

function play(el) {
  const plan = PLAN[el.dataset.cover], box = document.createElement('div'); if (!plan) return;
  box.className = 'cv-sheet'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = plan.html; el.append(box);
  const all = [...box.querySelectorAll('[data-s]')], parts = plan.order ? plan.order.map((i) => all[i]) : all, cv = box.querySelector('canvas');
  const fit = () => { const w = el.clientWidth; box.style.transform = `scale(${w / 1200})`; if (cv) { cv.width = Math.min(1800, Math.round(w * Math.min(2, devicePixelRatio || 1))); cv.height = cv.width * 0.75; draw && draw(clock, heat); } };
  let draw = cv && flames(cv), clock = 0, heat = 1, seen = false, was = 0, drawn = 0, at = 0, left = plan.steps[0], out = false;
  parts.forEach((p) => p.classList.add('off')); fit(); new ResizeObserver(fit).observe(el);
  const frame = (now) => {
    if (!seen) return; requestAnimationFrame(frame); const dt = Math.min(100, now - was); was = now; left -= dt;
    if (left <= 0) {
      if (at < parts.length) { parts[at++].classList.remove('off'); left = at < parts.length ? plan.steps[at] : plan.hold; }
      else { parts.forEach((p) => p.classList.add('off')); at = 0; left = plan.steps[0] + 500; }
    }
    // help arrives and the fire goes down; with the next report it is back
    if (draw) { clock += dt / 1000; out = at === parts.length; heat += ((out ? 0.12 : 1) - heat) * (1 - Math.exp(-dt / (out ? 1100 : 500))); if (now - drawn > 40) { drawn = now; draw(clock, heat); } }
  };
  new IntersectionObserver((en) => { const on = en[en.length - 1].isIntersecting; if (on && !seen) { seen = true; was = performance.now(); requestAnimationFrame(frame); } else if (!on) seen = false; }, { threshold: 0.15 }).observe(el);
  document.fonts.ready.then(() => el.classList.add('live'));
}

if (typeof document !== 'undefined' && document.documentElement.classList.contains('motion')) {
  const list = document.querySelectorAll('[data-cover]');
  if (list.length) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), { rootMargin: '700px' }); list.forEach((e) => io.observe(e)); }
}
