/* Anti sway gantry: a cart, a hanging load and two ways to drive it. A simulation with made up sizes; the ideas are the ones of the project. */
(() => {
  if (!window.DEMO) return;
  const { demos, root, $, $$, mount } = window.DEMO;
  const G = 9.81, LEN = .6, RAIL = 1, FULL = 7, DT = .002; // metres and seconds; the cart can pull at most 7 m/s2

  demos.gantry = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage gn"><svg viewBox="0 0 720 650" data-rig role="img" aria-label="A cart on a rail with a load hanging from it, and the angle of the load over the last ten seconds"></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Move the load to</span><div class="dm-row" data-to><button class="dm-btn is-on" data-x="-.7" aria-pressed="true">Left</button><button class="dm-btn" data-x="0" aria-pressed="false">Middle</button><button class="dm-btn" data-x=".7" aria-pressed="false">Right</button></div></div>
        <div class="dm-out"><span class="dm-label">The controller watches</span><div class="dm-row" data-ctl><button class="dm-btn" data-c="cart" aria-pressed="false">Only the cart</button><button class="dm-btn is-on" data-c="both" aria-pressed="true">Cart and load</button></div></div>
        <div class="dm-out"><span class="dm-label">Disturb it</span><div class="dm-row"><button class="dm-btn" data-push>Push the load</button><button class="dm-btn" data-up>Balance it upside down</button></div></div>
        <div class="fa-tiles"><div><b data-ang>0°</b><span data-angl>from hanging straight</span></div><div><b data-max>0°</b><span>widest swing of this move</span></div></div>
        <p class="dm-status" data-say aria-live="polite">Pick a place, then try the same move with the other controller.</p>
      </div></div>`);
    const svg = $('[data-rig]'), X = (x) => 360 + x * 245, Y0 = 204, PX = 245, C = 536, H = 62, S = 660 / 10;
    svg.innerHTML = `<rect x="58" y="${Y0 - 6}" width="604" height="12" rx="6" fill="#c5c8d0"/><rect x="52" y="${Y0 - 26}" width="10" height="52" rx="4" fill="#1d1d1f"/><rect x="658" y="${Y0 - 26}" width="10" height="52" rx="4" fill="#1d1d1f"/>
      <g data-goal><path d="M0 ${Y0 + 26}V${Y0 + 172}" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="3 9" stroke-linecap="round"/><text y="${Y0 + 200}" text-anchor="middle" font-size="17" font-weight="600" fill="var(--accent)">Target</text></g>
      <g data-cart><rect x="-44" y="${Y0 - 22}" width="88" height="40" rx="9" fill="#1d1d1f"/><circle cx="-24" cy="${Y0 - 22}" r="9" fill="#55585f"/><circle cx="24" cy="${Y0 - 22}" r="9" fill="#55585f"/><g data-rod><path d="M0 ${Y0}V${Y0 + LEN * PX}" stroke="#1d1d1f" stroke-width="5"/><circle cx="0" cy="${Y0}" r="7" fill="#fbfbfd"/><rect x="-27" y="${Y0 + LEN * PX - 27}" width="54" height="54" rx="9" fill="#e8590c"/></g></g>
      <text x="30" y="${C - H - 14}" font-size="16" fill="#5c5c61">Angle of the load, last ten seconds</text><path d="M30 ${C}H690" stroke="#9a9ca4" stroke-width="1.5"/><path d="M30 ${C - H}H690M30 ${C + H}H690" stroke="#e1e2e6"/>
      <text x="690" y="${C - H - 14}" text-anchor="end" font-size="16" fill="#5c5c61" data-top>+45°</text><text x="690" y="${C + H + 24}" text-anchor="end" font-size="16" fill="#5c5c61" data-bot>45° the other way</text><path data-trace fill="none" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>`;
    const cart = $('[data-cart]'), rod = $('[data-rod]'), goal = $('[data-goal]'), trace = $('[data-trace]');
    let x = -.7, v = 0, th = 0, w = 0, to = -.7, both = true, up = false, caught = false, widest = 0, still = 0, log = [], tick = 0, raf = 0, last = 0, here = true, state = '';
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const lim = (a) => Math.max(-FULL, Math.min(FULL, a));
    // hanging: the place of the load is x + L sin(th). Its fourth derivative is what the cart can set, so all four errors go to zero together
    const drive = () => {
      if (up) {
        const p = wrap(th - Math.PI); // the angle from standing up
        if (!caught && Math.abs(p) < .3 && Math.abs(w) < 2.6) caught = true; if (caught && Math.abs(p) > .7) caught = false;
        if (caught) { const k = 4.6, y = x - LEN * p, vy = v - LEN * w, f = -(k ** 4) * (y - to * .6) - 4 * k ** 3 * vy + 6 * k * k * G * p + 4 * k * G * w; return Math.max(-14, Math.min(14, -(LEN / G) * f - G * p)); }
        const e = .5 * LEN * LEN * w * w + G * LEN * (1 - Math.cos(th)) - 2 * G * LEN, s = Math.sign(w * Math.cos(th)) || 1; return lim(4.6 * Math.max(-1, Math.min(1, e * .8)) * s - 2.2 * x - .8 * v);
      }
      if (!both) return Math.max(-2.6, Math.min(2.6, 16 * (to - x) - 7 * v));
      const k = 4.4, y = x + LEN * th, vy = v + LEN * w, f = -(k ** 4) * (y - to) - 4 * k ** 3 * vy + 6 * k * k * G * th + 4 * k * G * w; return lim((LEN / G) * f - G * th);
    };
    const step = () => {
      let a = drive(); if ((x > RAIL && a > 0 && v >= 0) || (x < -RAIL && a < 0 && v <= 0)) { a = 0; v = 0; x = Math.sign(x) * RAIL; }
      w += (-(G / LEN) * Math.sin(th) - (a / LEN) * Math.cos(th) - .05 * w) * DT; th += w * DT; v += a * DT; x += v * DT;
    };
    const say = (s, t) => { if (state !== s) { state = s; $('[data-say]').textContent = t; } };
    const draw = () => {
      const a = up ? wrap(th - Math.PI) : wrap(th), deg = (a * 180) / Math.PI, span = up ? 180 : 45; cart.setAttribute('transform', `translate(${X(x).toFixed(2)} 0)`); rod.setAttribute('transform', `rotate(${((-th * 180) / Math.PI).toFixed(2)} 0 ${Y0})`); goal.setAttribute('transform', `translate(${X(up ? to * .6 : to)} 0)`);
      $('[data-ang]').textContent = `${Math.abs(deg).toFixed(Math.abs(deg) < 9.95 ? 1 : 0)}°`; $('[data-max]').textContent = `${Math.round(widest)}°`;
      let d = ''; const n = log.length; for (let i = 0; i < n; i++) d += `${d && Math.abs(log[i] - log[i - 1]) < 180 ? 'L' : 'M'}${(690 - (n - 1 - i) * S * .04).toFixed(1)} ${(C - Math.max(-1.05, Math.min(1.05, log[i] / span)) * H).toFixed(1)}`; trace.setAttribute('d', d);
    };
    const run = (now) => {
      raf = 0; if (!here) return; let gap = Math.min(.05, (now - last) / 1000 || .016); last = now; tick += gap;
      while (gap > 0) { step(); gap -= DT; }
      const a = ((up ? wrap(th - Math.PI) : wrap(th)) * 180) / Math.PI; if (!up || caught) widest = Math.max(widest, Math.abs(a));
      if (tick > .04) { tick %= .04; log.push(a); if (log.length > 250) log.shift(); }
      const calm = Math.abs(w) < .01 && Math.abs(v) < .003 && Math.abs(a) < .15 && Math.abs((up ? to * .6 : to) - x) < .01; still = calm ? still + 1 : 0;
      if (up) say(caught ? 'held' : 'swing', caught ? 'Balanced. The cart keeps moving under the load, like a broom on a hand. Push it.' : 'Swinging it up: every pass adds a little energy, until the load is almost on top.');
      else if (calm) say(both ? 'a' : 'b', both ? 'There, and the load is still. The cart slowed down early and let the load catch up.' : 'It finally stopped swinging, on its own.');
      else if (!both && Math.abs(to - x) < .03) say('c', 'The cart is there, but nobody told it about the load. The crane has to wait.');
      draw(); if (still < 60 || log.some((q) => Math.abs(q) > .3)) go(true);
    };
    const go = (keep) => { if (!keep) { still = 0; if (!raf) last = performance.now(); } if (!raf && here) raf = requestAnimationFrame(run); };
    const press = (sel, b) => $$(`${sel} .dm-btn`).forEach((q) => { q.classList.toggle('is-on', q === b); q.setAttribute('aria-pressed', String(q === b)); });
    $('[data-to]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; press('[data-to]', b); to = +b.dataset.x; widest = 0; say('go', up ? 'Moving while it balances.' : 'Moving.'); go(); });
    $('[data-ctl]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; press('[data-ctl]', b); both = b.dataset.c === 'both'; widest = 0; say('ctl', both ? 'It now measures the angle of the load too, and moves the cart to stop the swing.' : 'It now only cares about where the cart is.'); go(); });
    $('[data-push]').addEventListener('click', () => { w += (Math.random() < .5 ? -1 : 1) * (up ? 1.1 : 2.2); widest = 0; say('push', 'Pushed.'); go(); });
    $('[data-up]').addEventListener('click', (e) => { up = !up; caught = false; widest = 0; log = []; if (!up) th = wrap(th); else if (Math.abs(w) < .1) w = .4; e.currentTarget.textContent = up ? 'Let it hang again' : 'Balance it upside down'; e.currentTarget.classList.toggle('is-on', up); $('[data-angl]').textContent = up ? 'from standing straight up' : 'from hanging straight'; $('[data-top]').textContent = up ? '+180°' : '+45°'; $('[data-bot]').textContent = `${up ? 180 : 45}° the other way`; $$('[data-ctl] .dm-btn').forEach((b) => (b.disabled = up)); state = ''; if (!up) say('hang', 'Hanging again.'); go(); });
    new IntersectionObserver(([e]) => { here = e.isIntersecting; if (here) go(); }).observe(root); draw();
  };
})();
