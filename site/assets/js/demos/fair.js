/* Leak and fire detectors: a simulated sensor, a limit, a hold time and averaging. All values are made up; the method is real. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, slider, bindSliders, motion } = window.DEMO;
  const RATE = 10, LONG = 60, START = 25; // ten readings a second, one minute on screen, the event starts at 25 s
  const KIND = { fire: { name: 'Fire', to: 58, tau: 4, spike: 44, every: 24 }, leak: { name: 'Leak', to: 38, tau: 13, spike: 30, every: 34 } };
  const maker = (seed) => { let q = seed; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); return { r, n: () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()) }; };
  // one record: a slow drift, noise, short spikes (steam, a splash) and, if asked, the event itself
  const record = (k, seconds, seed, event, spikes) => {
    const { r, n } = maker(seed), out = new Float32Array(seconds * RATE); let next = 6 + r() * k.every, left = 0, size = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / RATE; if (spikes && t > next) { left = .5 + r() * 1.3; size = k.spike * (.6 + r() * .5); next = t + k.every * (.5 + r()); } if (left > 0) left -= 1 / RATE;
      out[i] = 22 + 2.5 * Math.sin(t / 9 + seed) + 6 * n() + (left > 0 ? size : 0) + (event && t > START ? k.to * (1 - Math.exp(-(t - START) / k.tau)) : 0);
    }
    return out;
  };
  const smooth = (x, m) => { const o = new Float32Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s += x[i]; if (i >= m) s -= x[i - m]; o[i] = s / Math.min(m, i + 1); } return o; };
  // the detector: over the limit for the whole hold time starts it, ten under the limit stops it
  const detect = (x, limit, hold) => { const need = Math.round(hold * RATE) + 1, on = []; let run = 0, open = -1; for (let i = 0; i < x.length; i++) { run = x[i] > limit ? run + 1 : 0; if (open < 0 && run >= need) open = i; else if (open >= 0 && x[i] < limit - 10) { on.push([open, i]); open = -1; } } if (open >= 0) on.push([open, x.length]); return on; };

  demos.fair = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage fa"><svg data-plot role="img" aria-label="One minute of sensor readings with the limit and the alarm"></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">What should it notice?</span><div class="dm-row" data-kind><button class="dm-btn is-on" data-k="fire" aria-pressed="true">Fire</button><button class="dm-btn" data-k="leak" aria-pressed="false">Water leak</button></div></div>
        ${slider('fa-l', 'Limit', 26, 75, 1, 38)}${slider('fa-h', 'Hold time', 0, 6, .5, 0, ' s')}
        <div class="dm-out"><span class="dm-label">Average the last</span><div class="dm-row" data-avg><button class="dm-btn is-on" data-n="1" aria-pressed="true">1 reading</button><button class="dm-btn" data-n="4" aria-pressed="false">4</button><button class="dm-btn" data-n="16" aria-pressed="false">16</button></div></div>
        <div class="fa-tiles" aria-live="polite"><div><b data-late></b><span>from the start of the event to the alarm</span></div><div><b data-false></b><span>false alarms in a normal hour</span></div></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    const slim = innerWidth < 760, full = slim ? 400 : 760, svg = $('[data-plot]'), L = slim ? 42 : 58, W = full - (slim ? 6 : 16), T = 40, B = 340, X = (t) => L + (t / LONG) * (W - L), Y = (v) => B - (Math.max(0, Math.min(100, v)) / 100) * (B - T);
    let kind = 'fire', avg = 1, data;
    const load = () => { const k = KIND[kind]; data = { show: record(k, LONG, 4211, 1, 1), hour: record(k, 3600, 90017, 0, 1), runs: Array.from({ length: 30 }, (_, i) => record(k, LONG, 1300 + i * 977, 1, 0)) }; };
    svg.setAttribute('viewBox', `0 0 ${full} 470`);
    svg.innerHTML = `<g font-size="16" fill="#5c5c61">${[0, 50, 100].map((v) => `<path d="M${L} ${Y(v)}H${W}" stroke="#e1e2e6"/><text x="${L - 10}" y="${Y(v) + 6}" text-anchor="end">${v}</text>`).join('')}<text x="${L}" y="22">Sensor reading</text></g>
      <path d="M${X(START)} 8V${B}" stroke="#1d1d1f" stroke-width="2"/><text x="${X(START) + 9}" y="22" font-size="17" font-weight="600" fill="#1d1d1f" data-start></text>
      <path fill="none" stroke="#2f343d" stroke-width="2" stroke-linejoin="round" data-line pathLength="1"/><path stroke="#c2410c" stroke-width="3" data-limit/><text font-size="17" font-weight="600" fill="#b03a09" text-anchor="end" x="${W}" data-limt>Limit</text>
      <text x="${L}" y="${B + 42}" font-size="16" fill="#5c5c61">Alarm</text><rect x="${L}" y="${B + 54}" width="${W - L}" height="34" rx="8" fill="#ececf0"/><g data-on></g>
      <g font-size="16" fill="#5c5c61" text-anchor="middle">${[0, 20, 40].map((t) => `<text x="${X(t) + (t ? 0 : 10)}" y="${B + 114}">${t} s</text>`).join('')}<text x="${W - 14}" y="${B + 114}">60 s</text></g>`;
    const draw = () => {
      const limit = +$('#fa-l').value, hold = +$('#fa-h').value; $('#fa-l-o').textContent = limit; $('#fa-h-o').textContent = `${hold} s`;
      const x = smooth(data.show, avg), on = detect(x, limit, hold); let d = ''; for (let i = 0; i < x.length; i += 2) d += `${d ? 'L' : 'M'}${X(i / RATE).toFixed(1)} ${Y(x[i]).toFixed(1)}`;
      $('[data-line]').setAttribute('d', d); $('[data-limit]').setAttribute('d', `M${L} ${Y(limit)}H${W}`); $('[data-limt]').setAttribute('y', Y(limit) - 9); $('[data-start]').textContent = `${KIND[kind].name} starts`;
      $('[data-on]').innerHTML = on.map(([a, b]) => { const early = a / RATE < START; return `<rect x="${X(a / RATE).toFixed(1)}" y="${B + 54}" width="${Math.max(7, X(b / RATE) - X(a / RATE)).toFixed(1)}" height="34" rx="6" fill="${early ? '#8a5cf0' : '#e5261f'}"><title>${early ? 'False alarm' : 'Alarm'}</title></rect>`; }).join('');
      const fake = detect(smooth(data.hour, avg), limit, hold).length;
      const late = data.runs.map((r) => detect(smooth(r, avg), limit, hold).find(([, b]) => b / RATE > START)).map((o) => (o ? Math.max(0, o[0] / RATE - START) : null)), hit = late.filter((v) => v !== null), mean = hit.reduce((a, b) => a + b, 0) / (hit.length || 1), lost = hit.length < late.length / 2;
      $('[data-late]').textContent = lost ? 'Missed' : `${mean.toFixed(1)} s`; $('[data-false]').textContent = fake;
      $('[data-status]').textContent = lost ? 'The limit is higher than the event ever gets, so the alarm stays silent.' : fake > 20 ? 'It is fast, but it rings for noise and short spikes. After a day nobody would listen to it.' : fake > 0 ? 'Better. A few spikes still get through. Try a longer hold time, or average more readings.' : mean > (kind === 'fire' ? 6 : 15) ? 'No false alarms, but it is slow. Lower the limit or shorten the hold time.' : 'Well tuned: quick, and quiet when nothing is happening.';
    };
    const pick = (sel, fn) => $(sel).addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$(`${sel} .dm-btn`).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); fn(b); draw(); });
    pick('[data-kind]', (b) => { kind = b.dataset.k; load(); }); pick('[data-avg]', (b) => (avg = +b.dataset.n));
    load(); bindSliders(draw); draw();
    if (motion) { const l = $('[data-line]'); l.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 1600, easing: 'ease-in-out' }); }
  };
})();
