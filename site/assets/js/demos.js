/* Project demos. Each one mounts into [data-demo="key"]. Data comes from the project repositories. */
(() => {
  'use strict';
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const key = root.dataset.demo;
  const motion = document.documentElement.classList.contains('motion');
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  const mount = (html) => { root.innerHTML = html; };
  const fill = (inp) => { const p = ((inp.value - inp.min) / (inp.max - inp.min)) * 100; inp.style.setProperty('--p', p + '%'); };
  const slider = (id, label, min, max, step, val, unit = '') => `<div class="dm-slider"><label for="${id}">${label}</label><output id="${id}-o">${val}${unit}</output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  const bindSliders = (fn) => $$('input[type=range]').forEach((i) => { fill(i); i.addEventListener('input', () => { fill(i); fn(); }); });
  const svgEl = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
  const tween = (from, to, dur, step, ease) => {
    if (!motion) { step(to); return; }
    const t0 = performance.now(); const f = ease || ((t) => 1 - Math.pow(1 - t, 3));
    const run = (now) => { const t = Math.min(1, (now - t0) / dur); step(from + (to - from) * f(t)); if (t < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  };
  const settle = (window.HAS && window.HAS.settle) ? window.HAS.settle(0.55, 9) : (t) => t;

  const demos = {};

  /* ============================================================ 3ayn: distance, direction and when to speak */
  demos.announcer = () => {
    mount(`<div class="dm">
      <div class="dm-stage" style="touch-action:none"><svg viewBox="0 0 520 420" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Last thing 3ayn said</span><p class="dm-say" data-say style="font-size:1.35rem;font-weight:650;font-stretch:108%;line-height:1.25;min-height:2.6em">Nothing yet.</p><p class="dm-say-ar" lang="ar" dir="rtl" data-say-ar style="font-family:var(--ar);font-size:1.2rem;color:var(--c)"></p></div>
        <div class="dm-mono" data-geo>distance 0.00 m, angle 0°</div>
        <div class="dm-row"><label class="dm-check"><input type="checkbox" data-stale> Camera frame arrives 2 s late</label></div>
        <div class="dm-row"><label class="dm-check"><input type="checkbox" data-voice> Speak aloud</label></div>
        <div class="dm-mono" data-count>frames 0, spoken 0</div>
        <p class="dm-status" data-status>The wearer faces 12 o’clock. Each ring is two steps of 0.7 m.</p>
      </div></div>`);
    const st = $('[data-st]'), cx = 260, cy = 212, PX_PER_M = 28, STEP = 0.7;
    const c1 = css('--ch1'), ink3 = css('--ink-3'), line = css('--line-3');
    svgEl('path', { d: `M${cx} ${cy} L${cx - 150} ${cy - 200} A250 250 0 0 1 ${cx + 150} ${cy - 200} Z`, fill: c1, opacity: 0.05 }, st);
    for (let k = 1; k <= 4; k++) svgEl('circle', { cx, cy, r: k * 2 * STEP * PX_PER_M, fill: 'none', stroke: line, 'stroke-dasharray': '3 6' }, st);
    for (let hr = 1; hr <= 12; hr++) {
      const a = (hr / 12) * Math.PI * 2, R = 182;
      const t = svgEl('text', { x: cx + Math.sin(a) * R, y: cy - Math.cos(a) * R + 4, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-size': 12, fill: ink3 }, st); t.textContent = hr;
    }
    svgEl('circle', { cx, cy, r: 9, fill: c1 }, st);
    svgEl('path', { d: `M${cx} ${cy - 22} l-6 10 h12 z`, fill: c1 }, st);
    const ray = svgEl('line', { x1: cx, y1: cy, stroke: c1, 'stroke-width': 2 }, st);
    const chair = svgEl('g', { style: 'cursor:grab' }, st);
    svgEl('rect', { x: -14, y: -14, width: 28, height: 28, rx: 4, fill: css('--bg'), stroke: c1, 'stroke-width': 2 }, chair);
    svgEl('path', { d: 'M-7 -6 h14 M-7 0 h14 M-7 6 h14', stroke: c1, 'stroke-width': 1.5 }, chair);
    const lab = svgEl('text', { 'font-family': 'JetBrains Mono, monospace', 'font-size': 12, fill: css('--ink-2') }, st);
    let ox = cx + 80, oy = cy - 90, drag = false;
    const toLocal = (e) => { const p = st.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(st.getScreenCTM().inverse()); };
    st.addEventListener('pointerdown', (e) => { drag = true; st.setPointerCapture(e.pointerId); const p = toLocal(e); ox = p.x; oy = p.y; frameIn(); });
    st.addEventListener('pointermove', (e) => { if (!drag) return; const p = toLocal(e); ox = Math.max(20, Math.min(500, p.x)); oy = Math.max(20, Math.min(400, p.y)); frameIn(); });
    st.addEventListener('pointerup', () => (drag = false));

    // announcer state, as in steps/announcer.py: hysteresis on both quantities, a rate limit, a staleness guard
    let saidClock = null, saidSteps = null, lastSpoke = 0, frames = 0, spoken = 0;
    const HYST_DEG = 7, HYST_M = 0.2, MIN_GAP = 1400;
    const arNum = (n) => n.toLocaleString('ar-EG');
    const arSteps = (n) => (n === 1 ? 'خطوة واحدة' : n === 2 ? 'خطوتان' : n <= 10 ? `${arNum(n)} خطوات` : `${arNum(n)} خطوة`);
    const frameIn = () => {
      frames++;
      const dx = (ox - cx) / PX_PER_M, dy = (cy - oy) / PX_PER_M;
      const dist = Math.hypot(dx, dy);
      let ang = (Math.atan2(dx, dy) * 180) / Math.PI; if (ang < 0) ang += 360;
      chair.setAttribute('transform', `translate(${ox} ${oy})`);
      ray.setAttribute('x2', ox); ray.setAttribute('y2', oy);
      lab.setAttribute('x', ox + 20); lab.setAttribute('y', oy - 16);
      const rawClock = ((Math.round(ang / 30) + 11) % 12) + 1;
      const rawSteps = Math.max(1, Math.round(dist / STEP));
      lab.textContent = `${rawSteps} steps, ${rawClock} o’clock`;
      $('[data-geo]').textContent = `distance ${dist.toFixed(2)} m, angle ${ang.toFixed(0)}°, ${rawSteps} steps`;
      const status = $('[data-status]');
      if ($('[data-stale]').checked) { status.textContent = 'Frame is 2.0 s old. Staying quiet: a stale answer is worse than no answer.'; count(); return; }
      // hysteresis: only accept a new clock position once the angle is clearly past the boundary
      let clock = saidClock;
      if (saidClock === null) clock = rawClock;
      else {
        const centre = (saidClock % 12) * 30; let diff = Math.abs(ang - centre); diff = Math.min(diff, 360 - diff);
        if (diff > 15 + HYST_DEG) clock = rawClock;
      }
      let steps = saidSteps;
      if (saidSteps === null || Math.abs(dist - saidSteps * STEP) > STEP / 2 + HYST_M) steps = rawSteps;
      const changed = clock !== saidClock || steps !== saidSteps;
      const now = performance.now();
      if (!changed) { status.textContent = 'Nothing meaningful changed. Silent.'; count(); return; }
      if (now - lastSpoke < MIN_GAP) { status.textContent = 'Changed, but it spoke less than 1.4 s ago. Holding.'; count(); setTimeout(() => { if (!drag) frameIn(); }, MIN_GAP - (now - lastSpoke) + 30); return; }
      saidClock = clock; saidSteps = steps; lastSpoke = now; spoken++;
      const en = `Chair, ${steps} step${steps === 1 ? '' : 's'}, ${clock} o’clock.`;
      $('[data-say]').textContent = en;
      $('[data-say-ar]').textContent = `كرسي، ${arSteps(steps)}، على الساعة ${arNum(clock)}`;
      status.textContent = 'Spoke, because the position changed past the hysteresis band.';
      if ($('[data-voice]').checked && 'speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(en)); }
      count();
    };
    const count = () => ($('[data-count]').textContent = `frames ${frames}, spoken ${spoken}`);
    $('[data-stale]').addEventListener('change', frameIn);
    frameIn();
  };

  /* ============================================================ Driver-aggressiveness index (model/aggressiveness_model.py) */
  demos.index = () => {
    const W = { s: 0.5, a: 0.2, p: 0.8, w: 0.4 };
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 600 360" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Aggressiveness Index</span><span class="dm-big" data-ai>0</span><span class="dm-label" data-cat></span></div>
        <div class="dm-row" data-presets><button class="dm-btn" data-p="c">Conservative</button><button class="dm-btn is-on" data-p="n">Normal</button><button class="dm-btn" data-p="g">Aggressive</button></div>
        ${slider('sp', 'Speed', 0, 150, 1, 92, ' km/h')}
        ${slider('ac', 'Acceleration, absolute', 0, 5, 0.1, 1.4, ' m/s²')}
        ${slider('gp', 'Gap to the lead car', 2, 60, 1, 26, ' m')}
        ${slider('wv', 'Lateral drift', 0, 1.5, 0.05, 0.3, ' m')}
        <div class="dm-mono" data-terms></div>
      </div></div>`);
    const st = $('[data-st]');
    const ink3 = css('--ink-3'), line = css('--line-3');
    [70, 290].forEach((y) => svgEl('line', { x1: 0, y1: y, x2: 600, y2: y, stroke: line }, st));
    const dash = svgEl('line', { x1: 0, y1: 180, x2: 600, y2: 180, stroke: ink3, 'stroke-dasharray': '18 16' }, st);
    const lead = svgEl('rect', { width: 46, height: 24, rx: 5, fill: 'none', stroke: ink3, 'stroke-width': 2 }, st);
    const ell = svgEl('ellipse', { 'fill-opacity': 0.12, 'stroke-width': 2 }, st);
    const ego = svgEl('rect', { width: 46, height: 24, rx: 5, 'stroke-width': 2 }, st);
    const gapL = svgEl('line', { stroke: ink3, 'stroke-dasharray': '2 4' }, st);
    const gapT = svgEl('text', { 'font-family': 'JetBrains Mono, monospace', 'font-size': 12, fill: ink3, 'text-anchor': 'middle' }, st);
    const P = { c: [55, 0.6, 50, 0.1], n: [92, 1.4, 26, 0.3], g: [138, 3.8, 6, 1.1] };
    let shown = 0, cur = { ai: 0, sp: 92, drift: 0.3, gap: 26 }, t = 0, off = 0;
    const colFor = (ai) => (ai < 35 ? css('--ch4') : ai < 70 ? css('--ch1') : '#ff6b5a');
    const compute = () => {
      const sp = +$('#sp').value, ac = +$('#ac').value, gp = +$('#gp').value, wv = +$('#wv').value;
      $('#sp-o').textContent = sp + ' km/h'; $('#ac-o').textContent = ac.toFixed(1) + ' m/s²'; $('#gp-o').textContent = gp + ' m'; $('#wv-o').textContent = wv.toFixed(2) + ' m';
      const n = { s: Math.min(1, sp / 150), a: Math.min(1, ac / 5), p: gp < 50 ? 1 - gp / 50 : 0, w: Math.min(1, wv / 1.5) };
      const terms = { s: W.s * n.s * n.s, a: W.a * n.a, p: W.p * n.p * n.p, w: W.w * n.w };
      const ai = Math.min(100, 100 * (terms.s + terms.a + terms.p + terms.w));
      const cat = ai < 35 ? 'Conservative' : ai < 70 ? 'Normal' : 'Aggressive';
      $('[data-cat]').textContent = `${cat}. Below 35 is conservative, 70 and up is aggressive.`;
      $('[data-terms]').innerHTML = `speed² ${(100 * terms.s).toFixed(1)}  accel ${(100 * terms.a).toFixed(1)}<br>prox² ${(100 * terms.p).toFixed(1)}  drift ${(100 * terms.w).toFixed(1)}`;
      const from = shown; tween(from, ai, 700, (v) => { shown = v; $('[data-ai]').textContent = Math.round(v); }, settle);
      cur = { ai, sp, drift: wv, gap: gp };
      root.style.setProperty('--c', colFor(ai));
    };
    const draw = () => {
      const egoX = 120, laneY = 225;
      const gapPx = 40 + cur.gap * 6.2;
      const leadX = Math.min(540, egoX + 46 + gapPx);
      t += 0.04 + cur.sp / 2000;
      const wob = Math.sin(t * 1.7) * cur.drift * 18;
      lead.setAttribute('x', leadX); lead.setAttribute('y', laneY - 12);
      ego.setAttribute('x', egoX); ego.setAttribute('y', laneY - 12 + wob);
      const c = colFor(cur.ai);
      ego.setAttribute('stroke', c); ego.setAttribute('fill', c); ego.setAttribute('fill-opacity', 0.25);
      const rx = 40 + cur.sp * 0.55 + cur.ai * 0.9, ry = 22 + cur.ai * 0.32;
      ell.setAttribute('cx', egoX + 23 + rx * 0.55); ell.setAttribute('cy', laneY + wob); ell.setAttribute('rx', rx); ell.setAttribute('ry', ry);
      ell.setAttribute('fill', c); ell.setAttribute('stroke', c);
      gapL.setAttribute('x1', egoX + 50); gapL.setAttribute('x2', leadX - 4); gapL.setAttribute('y1', laneY + 38); gapL.setAttribute('y2', laneY + 38);
      gapT.setAttribute('x', (egoX + 50 + leadX) / 2); gapT.setAttribute('y', laneY + 52); gapT.textContent = cur.gap + ' m';
      off = (off + cur.sp / 30) % 34; dash.setAttribute('stroke-dashoffset', off);
      if (motion) requestAnimationFrame(draw);
    };
    bindSliders(() => { $$('[data-presets] .dm-btn').forEach((b) => b.classList.remove('is-on')); compute(); });
    $('[data-presets]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      const [a, c, g, w] = P[b.dataset.p]; $('#sp').value = a; $('#ac').value = c; $('#gp').value = g; $('#wv').value = w;
      $$('input[type=range]').forEach(fill);
      $$('[data-presets] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); compute();
    });
    compute(); draw();
  };

  /* ============================================================ MEDAIGENCY severity (src/SeverityCalculator.java) */
  demos.severity = () => {
    const EV = {
      FIRE: { w: [0.35, 0.30, 0.20, 0.15], pd: 0.4, ind: { injured: 0.3, trapped: 0.4, fire_spreading: 0.4, heavy_smoke: 0.3, vulnerable: 0.3 } },
      FLOOD: { w: [0.35, 0.35, 0.20, 0.10], pd: 0.5, ind: { trapped: 0.4, water_in_homes: 0.4, fast_water: 0.5, vehicles_swept: 0.4, vulnerable: 0.3 } },
      EARTHQUAKE: { w: [0.35, 0.40, 0.15, 0.10], pd: 0.6, ind: { buildings_collapsed: 0.5, trapped: 0.5, structural_damage: 0.4, aftershocks: 0.3, vulnerable: 0.3 } },
      BOMBING: { w: [0.40, 0.35, 0.15, 0.10], pd: 0.5, ind: { injured: 0.4, trapped: 0.5, building_damage: 0.4, major_explosion: 0.5, secondary_fire: 0.3 } },
    };
    const pretty = (k) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 520 380" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-row" data-ev>${Object.keys(EV).map((k, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-e="${k}">${pretty(k.toLowerCase())}</button>`).join('')}</div>
        <div class="dm-row" data-role><button class="dm-btn is-on" data-r="1">I am affected</button><button class="dm-btn" data-r="0.8">I am a bystander</button></div>
        <div class="dm-row" data-urg><button class="dm-btn" data-u="0.3">Not sure</button><button class="dm-btn is-on" data-u="0.7">Urgent</button><button class="dm-btn" data-u="1">Life threatening</button></div>
        <div class="dm-row" data-ppl><button class="dm-btn" data-pp="">People unknown</button><button class="dm-btn is-on" data-pp="0.3">1 or 2</button><button class="dm-btn" data-pp="0.7">3 to 10</button><button class="dm-btn" data-pp="1">More than 10</button></div>
        <div class="dm-ind" data-ind style="display:grid;gap:.45rem"></div>
        <div class="dm-mono" data-f></div>
      </div></div>`);
    const st = $('[data-st]'), cx = 260, cy = 270, R = 180;
    const arc = (a0, a1, r) => { const p = (a) => [cx + Math.cos(Math.PI * (1 - a)) * r, cy - Math.sin(Math.PI * (1 - a)) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`; };
    const bands = [[0, 0.4, css('--ch4')], [0.4, 0.65, css('--ch1')], [0.65, 0.85, '#ff9f43'], [0.85, 1, '#ff5a4f']];
    bands.forEach(([a, b, c]) => svgEl('path', { d: arc(a + 0.004, b - 0.004, R), stroke: c, 'stroke-width': 14, fill: 'none', opacity: 0.85 }, st));
    [0, 40, 65, 85, 100].forEach((v) => { const a = Math.PI * (1 - v / 100); const t = svgEl('text', { x: cx + Math.cos(a) * (R + 26), y: cy - Math.sin(a) * (R + 26) + 4, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-size': 12, fill: css('--ink-3') }, st); t.textContent = v; });
    const needle = svgEl('line', { x1: cx, y1: cy, x2: cx - R + 20, y2: cy, stroke: css('--ink'), 'stroke-width': 3, 'stroke-linecap': 'round' }, st);
    svgEl('circle', { cx, cy, r: 8, fill: css('--ink') }, st);
    const val = svgEl('text', { x: cx, y: cy + 68, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-size': 54, fill: css('--ink') }, st);
    const colT = svgEl('text', { x: cx, y: cy + 96, 'text-anchor': 'middle', 'font-family': 'Archivo, sans-serif', 'font-size': 15, 'font-weight': 600, fill: css('--ink-2') }, st);
    let ev = 'FIRE', role = 1, urg = 0.7, ppl = 0.3, ind = new Set(['fire_spreading']), shown = 0;
    const renderInd = () => {
      $('[data-ind]').innerHTML = Object.entries(EV[ev].ind).map(([k, w]) => `<label class="dm-check"><input type="checkbox" value="${k}"${ind.has(k) ? ' checked' : ''}> ${pretty(k)} <span class="dm-mono" style="margin-left:auto">+${w}</span></label>`).join('');
      $$('[data-ind] input').forEach((i) => i.addEventListener('change', () => { i.checked ? ind.add(i.value) : ind.delete(i.value); calc(); }));
    };
    const calc = () => {
      const E = EV[ev];
      const D = Math.min(1, [...ind].reduce((s, k) => s + (E.ind[k] || 0), 0));
      const P = ppl === '' ? E.pd : +ppl;
      const [a, b, c, d] = E.w;
      const sev = Math.max(0, Math.min(100, 100 * (a * urg + b * D + c * P + d * role)));
      const color = sev >= 85 ? 'Red' : sev >= 65 ? 'Orange' : sev >= 40 ? 'Yellow' : 'Green';
      $('[data-f]').innerHTML = `100 × (${a}·U ${urg} + ${b}·D ${D.toFixed(1)} + ${c}·P ${P} + ${d}·R ${role})<br>= ${sev.toFixed(1)}  →  ${color.toUpperCase()}`;
      tween(shown, sev, 900, (v) => {
        shown = v; const ang = Math.PI * (1 - v / 100);
        needle.setAttribute('x2', cx + Math.cos(ang) * (R - 24)); needle.setAttribute('y2', cy - Math.sin(ang) * (R - 24));
        val.textContent = v.toFixed(0);
      }, settle);
      colT.textContent = `${color}: ${color === 'Red' ? 'dispatch immediately' : color === 'Orange' ? 'dispatch with priority' : color === 'Yellow' ? 'dispatch and monitor' : 'log and follow up'}`;
    };
    const group = (sel, fn) => $(sel).addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$(sel + ' .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); fn(b); calc(); });
    group('[data-ev]', (b) => { ev = b.dataset.e; ind = new Set([Object.keys(EV[ev].ind)[1]]); renderInd(); });
    group('[data-role]', (b) => (role = +b.dataset.r));
    group('[data-urg]', (b) => (urg = +b.dataset.u));
    group('[data-ppl]', (b) => (ppl = b.dataset.pp === '' ? '' : +b.dataset.pp));
    renderInd(); calc();
  };

  /* ============================================================ AutoML results (README, held out data) */
  demos.automl = () => {
    const D = {
      cls: { m: 'macro F1', mean: [0.877, 0.855], rows: [['Telco churn', 0.735, 0.713], ['AI4I maintenance', 0.877, 0.855], ['Breast cancer', 0.962, 0.938], ['Wine, messy', 1.0, 0.983], ['Digits, 10 classes', 0.989, 0.982], ['Synthetic 85/10/5, messy', 0.676, 0.613], ['XOR and sine, messy', 0.853, 0.849], ['Synthetic 40k rows', 0.922, 0.91]] },
      reg: { m: 'R²', mean: [0.792, 0.754], rows: [['House Prices', 0.893, 0.857], ['Bike Sharing hourly', 0.96, 0.947], ['Diabetes', 0.397, 0.277], ['Friedman #1, messy', 0.807, 0.788], ['Prices with city category', 0.807, 0.778], ['Synthetic 50k rows', 0.891, 0.876]] },
      clu: { m: 'ARI', mean: [0.879, 0.611], rows: [['Iris', 0.904, 0.62], ['Wine', 0.947, 0.897], ['Breast cancer', 0.711, 0.654], ['Digits', 0.593, 0.468], ['Blobs + 6 irrelevant columns', 0.998, 0.318], ['Blobs + informative category', 0.984, 0.48], ['Anisotropic blobs', 1.0, 0.616], ['Unequal sizes and spreads', 0.921, 0.411], ['Two moons', 0.496, 0.482], ['6 blobs in 12 dims + noise', 0.999, 0.998], ['Different spreads', 0.986, 0.976], ['Overlapping blobs', 0.89, 0.889], ['Mall like, with distractors', 0.986, 0.263], ['Iris, messy', 0.96, 0.505], ['Mixed numeric and category', 0.807, 0.59]] },
    };
    mount(`<div class="dm" style="grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr)">
      <div class="dm-stage" style="background-image:none;padding:1.2rem 1.4rem;overflow:auto"><div data-chart></div></div>
      <div class="dm-side">
        <div class="dm-row" data-fam><button class="dm-btn is-on" data-f="cls">Classification</button><button class="dm-btn" data-f="reg">Regression</button><button class="dm-btn" data-f="clu">Clustering</button></div>
        <div class="dm-out"><span class="dm-label" data-ml></span><span class="dm-big" data-gain></span><span class="dm-label" data-mm></span></div>
        <div class="dm-mono"><span style="color:var(--c)">●</span> solver &nbsp; <span style="color:var(--ink-3)">○</span> baseline</div>
        <p class="dm-status">Scores on held out rows from a fixed 30% split, and against true groups for clustering. Weak spots are shown, not hidden: two moons and very different covariance shapes.</p>
      </div></div>`);
    const draw = (k) => {
      const d = D[k];
      const lo = Math.min(...d.rows.map((r) => Math.min(r[1], r[2]))), x0 = Math.floor(lo * 10) / 10;
      const X = (v) => ((v - x0) / (1 - x0)) * 100;
      $('[data-chart]').innerHTML = `<div style="display:grid;gap:.15rem">${d.rows.map(([n, s, b]) => `
        <div style="display:grid;grid-template-columns:minmax(120px,13rem) 1fr 3.4rem;gap:.8rem;align-items:center;font-size:13px;padding:.3rem 0;border-bottom:1px solid var(--line-2)">
          <span style="color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</span>
          <span style="position:relative;height:14px">
            <i data-bar style="position:absolute;top:6px;height:2px;left:${X(Math.min(s, b))}%;width:0;background:color-mix(in srgb,var(--c) 45%,transparent)" data-w="${Math.abs(X(s) - X(b))}"></i>
            <i style="position:absolute;top:2px;width:10px;height:10px;margin-left:-5px;border-radius:50%;border:1.5px solid var(--ink-3);left:${X(b)}%"></i>
            <i data-dot style="position:absolute;top:2px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--c);left:${X(b)}%" data-l="${X(s)}"></i>
          </span>
          <span class="dm-mono" style="text-align:right;color:var(--ink)">${s.toFixed(3)}</span>
        </div>`).join('')}</div>
        <p class="dm-mono" style="margin-top:.8rem;color:var(--ink-3)">axis ${x0.toFixed(1)} to 1.0</p>`;
      requestAnimationFrame(() => {
        $$('[data-bar]').forEach((b) => { b.style.transition = motion ? 'width .9s cubic-bezier(.16,1,.3,1)' : 'none'; b.style.width = b.dataset.w + '%'; });
        $$('[data-dot]').forEach((dt, i) => { dt.style.transition = motion ? `left 1s var(--settle) ${i * 40}ms` : 'none'; dt.style.left = dt.dataset.l + '%'; });
      });
      $('[data-ml]').textContent = `Mean ${d.m}, ${d.rows.length} tables`;
      $('[data-gain]').innerHTML = `+${(d.mean[0] - d.mean[1]).toFixed(3)}`;
      $('[data-mm]').textContent = `${d.mean[0].toFixed(3)} against a baseline of ${d.mean[1].toFixed(3)}`;
    };
    $('[data-fam]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-fam] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); draw(b.dataset.f); });
    draw('cls');
  };

  /* ============================================================ ByteMed: four handoffs */
  demos.bytemed = () => {
    const S = [
      ['Patient intake', 'Streamlit chat with Gemini', `<div class="bm-chat">
        <p class="bm-b bot">Hi, I’m here to get you seen faster. What brought you in today?</p>
        <p class="bm-b me">My chest feels tight and I get out of breath on the stairs. Since yesterday.</p>
        <p class="bm-b bot">Thank you. Any fever, or a history of heart or lung problems?</p>
        <p class="bm-b me">Slight fever last night. I have asthma.</p></div>`],
      ['Structured record', 'FastAPI turns the chat into a patient record', `<pre class="p-code" style="margin:0">{
  "chief_complaint": "chest tightness, dyspnoea on exertion",
  "onset": "1 day",
  "symptoms": ["chest tightness", "shortness of breath", "fever"],
  "history": ["asthma"],
  "recommended_labs": ["CBC", "CRP", "chest X ray"],
  "session": "qr-7f3a"
}</pre>`],
      ['Nurse portal', 'Scanning the QR code opens the summary', `<div style="display:grid;grid-template-columns:120px 1fr;gap:1.2rem;align-items:start">
        <div data-qr style="aspect-ratio:1;display:grid;grid-template-columns:repeat(11,1fr);gap:2px;padding:8px;border:1px solid var(--line-3)"></div>
        <div style="display:grid;gap:.5rem"><strong style="font-size:1.1rem">Adult, asthma history</strong><span style="color:var(--ink-2)">Chest tightness and exertional breathlessness for one day, low grade fever.</span><span class="dm-mono">Suggested labs: CBC, CRP, chest X ray</span></div></div>`],
      ['Results portal', 'Lab values read against the symptoms', `<table class="pipe" style="font-size:13px"><thead><tr><th style="text-align:left;padding-left:.7rem">Test</th><th>Value</th><th>Range</th><th>Flag</th></tr></thead><tbody>
        <tr><th>WBC</th><td>13.8</td><td>4.0 to 11.0</td><td style="color:var(--c)">high</td></tr>
        <tr><th>CRP</th><td>42</td><td>under 5</td><td style="color:var(--c)">high</td></tr>
        <tr><th>Hemoglobin</th><td>14.1</td><td>13.5 to 17.5</td><td>normal</td></tr></tbody></table>
        <p class="dm-mono" style="margin-top:.8rem">Raised markers fit the reported fever. Suggested follow up: pulmonology.</p>`],
    ];
    mount(`<div class="dm">
      <div class="dm-stage" style="background-image:none;padding:1.6rem"><div data-view></div></div>
      <div class="dm-side">
        <ol data-steps style="display:grid;gap:.4rem">${S.map(([t, s], i) => `<li><button class="dm-btn${i ? '' : ' is-on'}" data-i="${i}" style="width:100%;text-align:left;height:auto;padding:.6rem .8rem"><span class="dm-mono">${i + 1}</span> ${t}<br><span style="font-weight:400;color:var(--ink-3)">${s}</span></button></li>`).join('')}</ol>
        <div class="dm-row"><button class="dm-btn" data-prev>Back</button><button class="dm-btn" data-next>Next handoff</button></div>
        <p class="dm-status">Illustrative session written for this demo. No real patient data.</p>
      </div></div>
      <style>.bm-chat{display:grid;gap:.6rem}.bm-b{max-width:80%;padding:.6rem .85rem;border-radius:10px;font-size:14px;line-height:1.45}.bm-b.bot{background:var(--bg-3);color:var(--ink)}.bm-b.me{justify-self:end;background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--ink)}</style>`);
    let i = 0;
    const show = (n) => {
      i = Math.max(0, Math.min(S.length - 1, n));
      const v = $('[data-view]'); v.innerHTML = `<p class="dm-label" style="margin-bottom:1rem">${S[i][1]}</p>${S[i][2]}`;
      $$('[data-steps] .dm-btn').forEach((b, k) => b.classList.toggle('is-on', k === i));
      const qr = $('[data-qr]');
      if (qr) { let s = 31; for (let k = 0; k < 121; k++) { s = (s * 16807) % 2147483647; const r = Math.floor(k / 11), c = k % 11; const fixed = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3); const e = document.createElement('i'); e.style.background = fixed || s % 3 === 0 ? 'var(--ink)' : 'transparent'; qr.appendChild(e); } }
      if (motion && window.gsap) gsap.from(v.children, { opacity: 0, y: 10, duration: 0.5, stagger: 0.06, ease: 'power3.out' });
      $('[data-prev]').disabled = i === 0; $('[data-next]').disabled = i === S.length - 1;
    };
    $('[data-steps]').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); b && show(+b.dataset.i); });
    $('[data-prev]').addEventListener('click', () => show(i - 1));
    $('[data-next]').addEventListener('click', () => show(i + 1));
    show(0);
  };

  /* ============================================================ Leak localizer: real cross correlation */
  demos.leak = () => {
    const MAT = { HDPE: { c: 380, a: 0.08 }, PVC: { c: 480, a: 0.14 }, 'Cast iron': { c: 1250, a: 0.55 } };
    mount(`<div class="dm">
      <div class="dm-stage"><canvas data-cv></canvas></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Estimated leak position</span><span class="dm-big" data-est>0<small>m</small></span><span class="dm-label" data-err></span></div>
        <div class="dm-row" data-mat>${Object.keys(MAT).map((k, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-m="${k}">${k}</button>`).join('')}</div>
        ${slider('lp', 'True leak position', 5, 95, 1, 62, ' m')}
        ${slider('nz', 'Ambient noise', 0, 100, 1, 30, '%')}
        <p class="dm-status" data-status></p>
      </div></div>`);
    const cv = $('[data-cv]'), g = cv.getContext('2d');
    const L = 100, fs = 2000, N = 2048;
    let mat = 'HDPE', seed = 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
    const run = () => {
      const d = +$('#lp').value, nz = +$('#nz').value / 100; $('#lp-o').textContent = d + ' m'; $('#nz-o').textContent = Math.round(nz * 100) + '%';
      const { c, a } = MAT[mat];
      const tA = d / c, tB = (L - d) / c, maxLag = Math.ceil((L / c) * fs);
      seed = 7;
      const tot = N + maxLag * 2 + 4, src = new Float32Array(tot);
      let y = 0; for (let n = 0; n < tot; n++) { y += a * (rnd() - y); src[n] = y; }
      const offA = Math.round(tA * fs), offB = Math.round(tB * fs);
      const A = new Float32Array(N), B = new Float32Array(N);
      let sy = 0, sa = 0, sb = 0; for (let n = 0; n < N; n++) { sy += src[n] * src[n]; }
      const amp = Math.sqrt(sy / N);
      let na = 0, nb = 0;
      for (let n = 0; n < N; n++) {
        na += a * 1.6 * (rnd() - na); nb += a * 1.6 * (rnd() - nb);
        A[n] = src[n + maxLag + 2 - offA] + nz * 3.2 * amp * (na * 3 + rnd() * 0.6);
        B[n] = src[n + maxLag + 2 - offB] + nz * 3.2 * amp * (nb * 3 + rnd() * 0.6);
      }
      // corr(tau) = sum A[n] B[n + tau], tau = tB - tA at the peak
      const lags = [], cr = [];
      let best = -Infinity, bi = 0;
      for (let t = -maxLag; t <= maxLag; t++) {
        let s = 0; const n0 = Math.max(0, -t), n1 = Math.min(N, N - t);
        for (let n = n0; n < n1; n++) s += A[n] * B[n + t];
        s /= (n1 - n0); lags.push(t); cr.push(s); if (s > best) { best = s; bi = cr.length - 1; }
      }
      const tau = lags[bi] / fs;
      const est = Math.max(0, Math.min(L, (L - c * tau) / 2));
      const mean = cr.reduce((p, q) => p + q, 0) / cr.length, sd = Math.sqrt(cr.reduce((p, q) => p + (q - mean) ** 2, 0) / cr.length);
      const prom = (best - mean) / (sd + 1e-9);
      const ok = prom > 4.5;
      $('[data-est]').innerHTML = `${est.toFixed(1)}<small>m</small>`;
      $('[data-err]').textContent = `Error ${Math.abs(est - d).toFixed(1)} m. Sound speed in ${mat}: about ${c} m/s.`;
      $('[data-status]').innerHTML = ok ? `Peak prominence ${prom.toFixed(1)}σ. <strong style="color:var(--ch4)">Located.</strong>` : `Peak prominence ${prom.toFixed(1)}σ, below 4.5. <strong style="color:var(--ch1)">Not trustworthy, reposition the sensors.</strong>`;
      plot(cr, bi, d, est, ok);
    };
    const plot = (cr, bi, d, est, ok) => {
      const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      const w = r.width, h = Math.max(300, r.height); cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const pad = 28, pipeY = h - 70, top = 30, cH = pipeY - 80;
      const mx = Math.max(...cr.map(Math.abs)) || 1;
      g.strokeStyle = css('--line-3'); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top + cH / 2); g.lineTo(w - pad, top + cH / 2); g.stroke();
      g.strokeStyle = css('--ch3'); g.lineWidth = 1.6; g.beginPath();
      cr.forEach((v, i) => { const x = pad + (i / (cr.length - 1)) * (w - 2 * pad), y = top + cH / 2 - (v / mx) * (cH / 2); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      const px = pad + (bi / (cr.length - 1)) * (w - 2 * pad);
      g.setLineDash([3, 5]); g.strokeStyle = ok ? css('--ch4') : css('--ch1'); g.beginPath(); g.moveTo(px, top); g.lineTo(px, pipeY); g.stroke(); g.setLineDash([]);
      g.font = '11px JetBrains Mono, monospace'; g.fillStyle = css('--ink-3'); g.fillText('cross correlation of sensor A and B', pad, 18);
      g.fillStyle = css('--line-3'); g.fillRect(pad, pipeY - 4, w - 2 * pad, 8);
      const X = (m) => pad + (m / L) * (w - 2 * pad);
      g.fillStyle = css('--ink'); g.fillRect(X(0) - 8, pipeY - 12, 16, 24); g.fillRect(X(L) - 8, pipeY - 12, 16, 24);
      g.fillStyle = css('--ink-2'); g.fillText('A', X(0) - 4, pipeY + 30); g.fillText('B', X(L) - 4, pipeY + 30);
      g.strokeStyle = css('--ch3'); [8, 16, 24].forEach((rr) => { g.beginPath(); g.arc(X(d), pipeY, rr, Math.PI, 2 * Math.PI); g.stroke(); });
      g.fillStyle = css('--ch3'); g.fillText(`leak ${d} m`, X(d) - 22, pipeY + 30);
      g.fillStyle = ok ? css('--ch4') : css('--ch1'); g.beginPath(); g.moveTo(X(est), pipeY - 14); g.lineTo(X(est) - 6, pipeY - 26); g.lineTo(X(est) + 6, pipeY - 26); g.fill();
      g.fillText(`estimate ${est.toFixed(1)} m`, Math.min(w - 120, X(est) - 30), pipeY - 32);
    };
    let tm; const sched = () => { clearTimeout(tm); tm = setTimeout(run, 30); };
    bindSliders(sched);
    $('[data-mat]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; mat = b.dataset.m; $$('[data-mat] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); run(); });
    window.addEventListener('resize', sched); window.addEventListener('themechange', run);
    run();
  };

  /* ============================================================ Dual-issue pipeline */
  demos.cpu = () => {
    const PROG = ['addi x1, x0, 5', 'addi x2, x0, 10', 'add  x3, x1, x2', 'sw   x3, 0(x0)', 'lw   x4, 0(x0)', 'addi x5, x4, 1', 'beq  x5, x0, +8', 'sub  x6, x5, x1'];
    const BASE = [[1, 0, 'A'], [2, 0, 'A'], [3, 0, 'A'], [4, 0, 'A'], [5, 0, 'A'], [6, 1, 'A'], [8, 0, 'A'], [9, 0, 'A']];
    const DUAL = [[1, 0, 'A'], [1, 0, 'B'], [2, 0, 'A'], [3, 0, 'A'], [4, 0, 'A'], [5, 1, 'A'], [7, 0, 'A'], [8, 0, 'A']];
    const EV = {
      base: { 7: ['load use hazard on x4: stall, bubble into EX', 'warn'], 11: ['beq resolves in EX: flush', 'warn'] },
      dual: { 1: ['two independent ALU ops: dual issue', 'ok'], 2: ['lane B reads what lane A writes (x1, x2): single issue', 'warn'], 3: ['RAW on x3: single issue', 'warn'], 6: ['load use hazard: both lanes stall', 'warn'], 7: ['branch in lane A: single issue', 'warn'] },
    };
    const ST = 'FDEMW';
    mount(`<div class="dm" style="grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr)">
      <div class="dm-stage" style="background-image:none;padding:1rem;overflow:auto"><table class="pipe" data-t></table></div>
      <div class="dm-side">
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="base">Single issue</button><button class="dm-btn" data-m="dual">Dual issue</button></div>
        <div class="dm-row"><button class="dm-btn" data-step>Step</button><button class="dm-btn" data-run>Run</button><button class="dm-btn" data-reset>Reset</button></div>
        <div class="dm-out"><span class="dm-label">Cycle</span><span class="dm-big" data-cyc>0</span><span class="dm-label" data-cpi></span></div>
        <div class="dm-log" data-log><span class="dim">Issue and hazard events appear here.</span></div>
      </div></div>`);
    let mode = 'base', cyc = 0, timer = null;
    const sch = () => (mode === 'base' ? BASE : DUAL);
    const total = () => Math.max(...sch().map(([s, st]) => s + st + 4));
    const stageAt = (i, c) => { const [s, stall] = sch()[i]; const rel = c - s; if (rel < 0) return null; if (stall && rel === 1) return 'D'; if (stall && rel === 2) return '-'; const k = stall && rel > 2 ? rel - 1 : rel; return k < 5 ? ST[k] : null; };
    const render = () => {
      const T = total(); let h = '<thead><tr><th style="text-align:left;padding-left:.7rem">Instruction</th>';
      for (let c = 1; c <= T; c++) h += `<th class="${c === cyc ? 'now' : ''}">${c}</th>`;
      h += '</tr></thead><tbody>';
      PROG.forEach((p, i) => {
        const lane = sch()[i][2];
        h += `<tr><th>${p}${mode === 'dual' ? `<span class="lane lane-${lane}">${lane}</span>` : ''}</th>`;
        for (let c = 1; c <= T; c++) { const s = c <= cyc ? stageAt(i, c) : null; h += `<td class="${s === '-' ? 'bub' : s ? 'st st-' + s : ''}">${s && s !== '-' ? s : ''}</td>`; }
        h += '</tr>';
      });
      $('[data-t]').innerHTML = h + '</tbody>';
      $('[data-cyc]').textContent = cyc;
      $('[data-cpi]').textContent = cyc >= T ? `Finished in ${T} cycles, CPI ${(T / PROG.length).toFixed(2)} on this program` : `${mode === 'base' ? 'Baseline' : 'Dual issue'}, ${T} cycles to finish`;
    };
    const step = () => {
      if (cyc >= total()) return false; cyc++; render();
      const ev = EV[mode][cyc]; if (ev) { const d = document.createElement('div'); d.innerHTML = `<span class="dim">cycle ${cyc}</span> <span class="${ev[1]}">${ev[0]}</span>`; const lg = $('[data-log]'); if (lg.querySelector('.dim') && lg.children.length === 1) lg.innerHTML = ''; lg.appendChild(d); lg.scrollTop = lg.scrollHeight; }
      return cyc < total();
    };
    const reset = () => { clearInterval(timer); timer = null; cyc = 0; $('[data-log]').innerHTML = '<span class="dim">Issue and hazard events appear here.</span>'; $('[data-run]').textContent = 'Run'; render(); };
    $('[data-mode]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; mode = b.dataset.m; $$('[data-mode] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); reset(); });
    $('[data-step]').addEventListener('click', () => { clearInterval(timer); timer = null; $('[data-run]').textContent = 'Run'; step(); });
    $('[data-run]').addEventListener('click', (e) => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = 'Run'; return; } if (cyc >= total()) reset(); e.target.textContent = 'Pause'; timer = setInterval(() => { if (!step()) { clearInterval(timer); timer = null; e.target.textContent = 'Run'; } }, 600); });
    $('[data-reset]').addEventListener('click', reset);
    render();
    if (motion) setTimeout(() => $('[data-run]').click(), 600);
  };

  /* ============================================================ Fourier: sampling and aliasing */
  demos.alias = () => {
    mount(`<div class="dm">
      <div class="dm-stage"><canvas data-cv></canvas></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">What the samples say the frequency is</span><span class="dm-big" data-fa>3.0<small>Hz</small></span><span class="dm-label" data-msg></span></div>
        ${slider('f0', 'Signal frequency', 1, 8, 0.5, 3, ' Hz')}
        ${slider('fs', 'Sample rate', 2, 30, 0.5, 10, ' Hz')}
        <div class="dm-mono" style="line-height:1.9">From tests.m, task 3 test signal<br>fs 10 Hz → MSE 5.7e-4<br>fs 4.5 Hz → MSE 4.6e-3<br>fs 3 Hz → MSE 2.2e-1<br>Task 4, my voice<br>fs 8 kHz → MSE 1.3e-8<br>fs 5 kHz → MSE 2.5e-5</div>
      </div></div>`);
    const cv = $('[data-cv]'), g = cv.getContext('2d');
    const draw = () => {
      const f0 = +$('#f0').value, fs = +$('#fs').value; $('#f0-o').textContent = f0 + ' Hz'; $('#fs-o').textContent = fs + ' Hz';
      let fa = Math.abs(f0 - fs * Math.round(f0 / fs));
      const ok = fs > 2 * f0;
      $('[data-fa]').innerHTML = `${fa.toFixed(1)}<small>Hz</small>`;
      $('[data-msg]').textContent = ok ? `Above the Nyquist rate of ${2 * f0} Hz, so the reconstruction matches.` : `Below ${2 * f0} Hz. The samples fit a ${fa.toFixed(1)} Hz wave just as well, and that is what comes back.`;
      root.style.setProperty('--c', ok ? css('--ch4') : css('--ch3'));
      const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = r.width, h = Math.max(300, r.height);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const T = 2, mid = h / 2, A = h * 0.32, X = (t) => (t / T) * w;
      g.strokeStyle = css('--ink-3'); g.globalAlpha = 0.6; g.lineWidth = 1.2; g.beginPath();
      for (let px = 0; px <= w; px++) { const t = (px / w) * T; const y = mid - A * Math.sin(2 * Math.PI * f0 * t); px ? g.lineTo(px, y) : g.moveTo(px, y); } g.stroke(); g.globalAlpha = 1;
      const n = Math.floor(T * fs) + 1, sm = []; for (let k = 0; k < n + 8; k++) sm.push(Math.sin(2 * Math.PI * f0 * (k / fs)));
      // ideal sinc reconstruction from the samples
      g.strokeStyle = ok ? css('--ch4') : css('--ch3'); g.lineWidth = 2.2; g.beginPath();
      for (let px = 0; px <= w; px += 2) { const t = (px / w) * T; let s = 0; for (let k = -8; k < n + 8; k++) { const tk = k / fs, u = fs * (t - tk); const v = Math.sin(2 * Math.PI * f0 * tk); s += v * (u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)); } const y = mid - A * s; px ? g.lineTo(px, y) : g.moveTo(px, y); }
      g.stroke();
      g.fillStyle = css('--ch1'); g.strokeStyle = css('--ch1'); g.lineWidth = 1;
      for (let k = 0; k < n; k++) { const t = k / fs, x = X(t), y = mid - A * sm[k]; g.beginPath(); g.moveTo(x, mid); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); }
      g.font = '11px JetBrains Mono, monospace'; g.fillStyle = css('--ink-3'); g.fillText('grey: real signal   dots: samples   colour: rebuilt from samples', 14, 20);
    };
    bindSliders(draw); window.addEventListener('resize', draw); window.addEventListener('themechange', draw);
    draw();
  };

  /* ============================================================ FPGA / RED-V */
  demos.fpga = () => {
    mount(`<div class="dm">
      <div class="dm-stage" style="display:grid;place-items:center;padding:1.5rem;gap:1.5rem">
        <div data-lcd style="width:min(100%,420px);padding:14px 18px;border-radius:6px;background:#1f3b18;box-shadow:inset 0 0 0 6px #142810;font-family:var(--mono);font-size:24px;letter-spacing:.18em;color:#b8f27a;line-height:1.5;min-height:96px"><div data-r1>&nbsp;</div><div data-r2>&nbsp;</div></div>
        <div style="display:flex;align-items:center;gap:1.4rem"><svg viewBox="0 0 70 120" width="70" data-seg></svg><div data-bits style="display:flex;gap:8px"></div></div>
      </div>
      <div class="dm-side">
        <div class="dm-row"><button class="dm-btn" data-replay>Replay LCD.S</button></div>
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="basic">sevensegment.S</button><button class="dm-btn" data-m="incdec">inc_dec</button><button class="dm-btn" data-m="reset">inc_dec_reset</button></div>
        <div class="dm-row"><button class="dm-btn" data-inc disabled>Increment</button><button class="dm-btn" data-dec disabled>Decrement</button><button class="dm-btn" data-rst disabled>Reset</button></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    const segs = { a: 'M12 6h46l-6 6H18z', b: 'M60 8v46l-6-4V14z', c: 'M60 66v46l-6-6V70z', d: 'M12 114h46l-6-6H18z', e: 'M10 66v46l6-6V70z', f: 'M10 8v46l6-4V14z', g: 'M14 60l6-5h30l6 5-6 5H20z' };
    const HEX = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
    const sv = $('[data-seg]'); const P = {}; Object.entries(segs).forEach(([k, d]) => (P[k] = svgEl('path', { d }, sv)));
    const bits = $('[data-bits]'); for (let i = 3; i >= 0; i--) { const b = document.createElement('i'); b.dataset.b = i; b.style.cssText = 'width:14px;height:14px;border-radius:50%;border:1.5px solid var(--line-3)'; bits.appendChild(b); }
    let v = 0, mode = 'basic', tmr = null;
    const show = () => { const on = HEX[v & 15]; Object.entries(P).forEach(([k, p]) => p.setAttribute('fill', on.includes(k) ? css('--c') : css('--line-2'))); $$('[data-b]', bits).forEach((b) => { const lit = (v >> +b.dataset.b) & 1; b.style.background = lit ? css('--c') : 'transparent'; b.style.borderColor = lit ? css('--c') : css('--line-3'); }); };
    const msg = { basic: 'Polls the mtime register in a loop and steps the 4 bit output each time it passes the threshold of 32768. No interrupts, no OS timer.', incdec: 'Same polling loop, but an input bit now chooses whether the count goes up or down.', reset: 'Adds a reset input that zeroes the count.' };
    const setMode = (m) => {
      mode = m; v = 0; show(); clearInterval(tmr);
      $('[data-inc]').disabled = m === 'basic'; $('[data-dec]').disabled = m === 'basic'; $('[data-rst]').disabled = m !== 'reset';
      $('[data-status]').textContent = msg[m];
      if (m === 'basic') tmr = setInterval(() => { v = (v + 1) & 15; show(); }, 650);
    };
    $('[data-mode]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-mode] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); setMode(b.dataset.m); });
    $('[data-inc]').addEventListener('click', () => { v = (v + 1) & 15; show(); });
    $('[data-dec]').addEventListener('click', () => { v = (v + 15) & 15; show(); });
    $('[data-rst]').addEventListener('click', () => { v = 0; show(); });
    let lt = [];
    const typeLcd = () => {
      lt.forEach(clearTimeout); lt = [];
      const r1 = $('[data-r1]'), r2 = $('[data-r2]'); r1.innerHTML = '&nbsp;'; r2.innerHTML = '&nbsp;';
      const go = (el, word, d0) => word.split('').forEach((ch, i) => lt.push(setTimeout(() => (el.textContent = word.slice(0, i + 1)), d0 + i * 300)));
      go(r1, 'HADI', 300); go(r2, 'JAWAD', 300 + 4 * 300 + 500);
    };
    $('[data-replay]').addEventListener('click', typeLcd);
    setMode('basic'); typeLcd();
  };

  /* ============================================================ ARM vs RISC-V (visuals/visuals.py) */
  demos.arm = () => {
    mount(`<div class="dm">
      <div class="dm-stage" style="background-image:none;padding:1.4rem"><div data-chart style="height:100%;min-height:300px"></div></div>
      <div class="dm-side">
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="tco">Total cost</button><button class="dm-btn" data-m="aes">AES 256 time</button><button class="dm-btn" data-m="tcb">Trusted code base</button></div>
        <div class="dm-out"><span class="dm-big" data-big></span><span class="dm-label" data-lbl></span></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    const fmt = (n) => n.toLocaleString('en-US');
    const bars = (groups, max, unit) => `<div style="display:flex;gap:2rem;align-items:flex-end;height:260px;padding-top:1rem">${groups.map(([name, segs]) => {
      const tot = segs.reduce((s, x) => s + x[1], 0);
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:.6rem;height:100%;justify-content:flex-end">
        <div class="dm-mono" style="color:var(--ink)">${unit(tot)}</div>
        <div data-col style="width:min(120px,100%);height:${Math.max(1.5, (tot / max) * 100)}%;display:flex;flex-direction:column-reverse;transform-origin:50% 100%">${segs.map(([l, v, c]) => `<div title="${l}" style="height:${(v / tot) * 100}%;background:${c};border-top:1px solid var(--bg-2)"></div>`).join('')}</div>
        <div style="font-weight:600;font-stretch:110%">${name}</div></div>`;
    }).join('')}</div>`;
    const V = {
      tco: () => { const arm = [['Verification', 100000, 'var(--ink-3)'], ['Licensing', 2000000, 'var(--c)'], ['Royalties', 500000, 'color-mix(in srgb,var(--c) 55%,var(--ink) 45%)']], rv = [['Verification', 150000, 'var(--ink-3)'], ['Licensing', 0, 'var(--c)'], ['Royalties', 0, 'var(--c)']];
        return [bars([['ARM', arm], ['RISC-V', rv]], 2600000, (n) => '$' + fmt(n)) + `<p class="dm-mono" style="margin-top:1rem">Grey is verification, solid is licensing, mixed is royalties.</p>`, '5.8%', 'RISC-V’s cost as a share of ARM’s', 'From the TCO model: verification costs RISC-V more ($150,000 against $100,000), but there are no licence fees or royalties.']; },
      aes: () => { const L = ['1 KB', '10 KB', '50 KB'], a = [4.2, 38.5, 192.1], r = [1.1, 8.2, 41.3];
        return [`<div style="display:grid;gap:1.1rem;padding-top:1rem">${L.map((l, i) => `<div style="display:grid;grid-template-columns:4rem 1fr;gap:1rem;align-items:center"><span class="dm-mono">${l}</span><div style="display:grid;gap:4px"><div data-hb style="height:16px;width:${(a[i] / 192.1) * 100}%;background:var(--ink-3)"></div><div data-hb style="height:16px;width:${(r[i] / 192.1) * 100}%;background:var(--c)"></div><span class="dm-mono">ARM ${a[i]} ms · RISC-V ${r[i]} ms</span></div></div>`).join('')}</div>`, '4.7×', 'longer on ARM at 10 KB payloads', 'AES 256 under emulation: ARM on QEMU, RISC-V on Spike. Emulator timing, so the ratio matters more than the milliseconds.']; },
      tcb: () => [bars([['ARM TrustZone', [['Lines', 2000000, 'var(--ink-3)']]], ['RISC-V', [['Lines', 5000, 'var(--c)']]]], 2000000, (n) => fmt(n) + ' lines') + `<p class="dm-mono" style="margin-top:1rem">The RISC-V bar is real: 5,000 is 0.25% of 2,000,000.</p>`, '400×', 'smaller trusted code base on RISC-V', 'A smaller base anyone can audit, but its security depends on the team getting it right. That trade off is why the report lands on a hybrid.'],
    };
    const show = (m) => {
      const [html, big, lbl, st] = V[m](); $('[data-chart]').innerHTML = html; $('[data-big]').textContent = big; $('[data-lbl]').textContent = lbl; $('[data-status]').textContent = st;
      if (motion && window.gsap) { gsap.from($$('[data-col]'), { scaleY: 0, duration: 1.1, ease: settle, stagger: 0.1 }); gsap.from($$('[data-hb]'), { scaleX: 0, transformOrigin: '0 50%', duration: 1, ease: settle, stagger: 0.05 }); }
    };
    $('[data-mode]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-mode] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); show(b.dataset.m); });
    show('tco');
  };

  /* ============================================================ 8-bit computer: one bus, one driver */
  demos.bus = () => {
    const MODS = [['PC', 0], ['MAR', 1], ['RAM', 2], ['IR', 3], ['A', 4], ['ALU', 5], ['B', 6], ['OUT', 7]];
    const STEPS = [
      ['PC', 'MAR', 3, 'Fetch: the program counter puts address 3 on the bus, the memory address register latches it.'],
      ['RAM', 'IR', 0x1e, 'RAM drives the byte at address 3 onto the bus, the instruction register latches it: LDA 14.'],
      ['PC', 'PC', 4, 'The program counter increments to 4. Nothing else touches the bus.'],
      ['IR', 'MAR', 14, 'Execute: the instruction register’s low four bits, 14, go to the memory address register.'],
      ['RAM', 'A', 0x2a, 'RAM drives the value at address 14, 42, and register A latches it.'],
    ];
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 620 360" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">On the bus</span><span class="dm-big" data-val>0</span><span class="dm-mono" data-bin>0000 0000</span></div>
        <div class="dm-row" data-steps>${STEPS.map((s, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-i="${i}">T${i}</button>`).join('')}</div>
        <p class="dm-status" data-status></p>
        <p class="dm-mono">A typical instruction cycle on this kind of machine, shown for LDA 14.</p>
      </div></div>`);
    const st = $('[data-st]'), lines = [], boxes = {};
    for (let b = 0; b < 8; b++) lines.push(svgEl('line', { x1: 30, x2: 590, y1: 158 + b * 6, y2: 158 + b * 6, 'stroke-width': 2 }, st));
    MODS.forEach(([n, i]) => {
      const col = i % 4, top = i < 4, x = 40 + col * 142, y = top ? 40 : 250;
      const g = svgEl('g', {}, st);
      const r = svgEl('rect', { x, y, width: 112, height: 64, rx: 4, fill: 'none', 'stroke-width': 1.5 }, g);
      const t = svgEl('text', { x: x + 56, y: y + 38, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-size': 15 }, g); t.textContent = n;
      const w = svgEl('line', { x1: x + 56, x2: x + 56, y1: top ? y + 64 : 200, y2: top ? 158 : y, 'stroke-width': 2 }, g);
      boxes[n] = { r, t, w };
    });
    const show = (i) => {
      const [src, dst, val, msg] = STEPS[i];
      const c = css('--ch1'), dim = css('--line-3'), ink = css('--ink-2'), c2 = css('--ch2');
      lines.forEach((l, b) => { const lit = (val >> (7 - b)) & 1 && src !== dst; l.setAttribute('stroke', lit ? c : dim); l.setAttribute('opacity', lit ? 1 : 0.5); });
      Object.entries(boxes).forEach(([n, o]) => {
        const role = n === src && n === dst ? 'self' : n === src ? 'out' : n === dst ? 'in' : '';
        o.r.setAttribute('stroke', role === 'out' ? c : role === 'in' ? c2 : role === 'self' ? c : dim);
        o.r.setAttribute('fill', role ? 'color-mix(in srgb, ' + (role === 'in' ? c2 : c) + ' 12%, transparent)' : 'none');
        o.t.setAttribute('fill', role ? css('--ink') : ink);
        o.w.setAttribute('stroke', role === 'out' ? c : role === 'in' ? c2 : dim);
      });
      $('[data-val]').textContent = src === dst ? '·' : val;
      $('[data-bin]').textContent = src === dst ? 'bus idle' : val.toString(2).padStart(8, '0').replace(/(\d{4})/, '$1 ');
      $('[data-status]').innerHTML = `<span style="color:var(--ch1)">${src} out</span>${src !== dst ? `, <span style="color:var(--ch2)">${dst} in</span>` : ''}. ${msg}`;
      $$('[data-steps] .dm-btn').forEach((b, k) => b.classList.toggle('is-on', k === i));
    };
    $('[data-steps]').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); b && show(+b.dataset.i); });
    show(0);
  };

  /* ============================================================ Homelab: follow a request */
  demos.route = () => {
    const SVC = {
      Vaultwarden: 'Password vault', Nextcloud: 'Files and calendar', Joplin: 'Notes sync', Immich: 'Photo library', 'This website': 'Static site',
    };
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 640 340" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-row" data-svc>${Object.keys(SVC).map((k, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-s="${k}">${k}</button>`).join('')}</div>
        <div class="dm-log" data-log></div>
        <p class="dm-status">Simplified. The laptop joins the VPS over a WireGuard tunnel, so services on either machine sit behind the same domain.</p>
      </div></div>`);
    const st = $('[data-st]'), ink3 = css('--ink-3'), line = css('--line-3'), ink = css('--ink-2');
    const box = (x, y, w, h, label, sub) => { svgEl('rect', { x, y, width: w, height: h, rx: 4, fill: 'none', stroke: line, 'stroke-width': 1.5 }, st); const t = svgEl('text', { x: x + 12, y: y + 22, 'font-family': 'JetBrains Mono, monospace', 'font-size': 13, fill: ink }, st); t.textContent = label; if (sub) { const s = svgEl('text', { x: x + 12, y: y + 40, 'font-family': 'JetBrains Mono, monospace', 'font-size': 11, fill: ink3 }, st); s.textContent = sub; } };
    box(14, 140, 100, 60, 'internet', 'https');
    box(160, 30, 300, 290, 'VPS', 'docker network');
    box(180, 140, 100, 56, 'nginx', 'TLS edge');
    box(320, 140, 120, 56, 'caddy', 'reverse proxy');
    box(500, 120, 126, 120, 'laptop', 'over WireGuard');
    const ctr = {};
    Object.keys(SVC).forEach((k, i) => { const y = 228 + Math.floor(i / 2) * 36, x = i % 2 ? 330 : 190; svgEl('rect', { x, y, width: 116, height: 26, rx: 3, fill: 'none', stroke: line }, st); const t = svgEl('text', { x: x + 8, y: y + 17, 'font-family': 'JetBrains Mono, monospace', 'font-size': 11, fill: ink3 }, st); t.textContent = k.toLowerCase().replace(' ', '-'); ctr[k] = [x + 58, y + 13, t]; });
    svgEl('path', { d: 'M460 180 H500', stroke: css('--c'), 'stroke-dasharray': '4 4', 'stroke-width': 2 }, st);
    const path = svgEl('path', { fill: 'none', stroke: css('--c'), 'stroke-width': 2.2 }, st);
    const dot = svgEl('circle', { r: 6, fill: css('--c') }, st);
    let raf;
    const go = (k) => {
      Object.values(ctr).forEach(([, , t]) => t.setAttribute('fill', ink3));
      const [cx, cy, t] = ctr[k]; t.setAttribute('fill', css('--ink'));
      const pts = [[114, 170], [180, 170], [280, 170], [320, 170], [440, 170], [cx + 60, cy], [cx, cy]];
      path.setAttribute('d', `M${pts.map((p) => p.join(' ')).join(' L')}`);
      const len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      const log = $('[data-log]'); log.innerHTML = '';
      const lines = [`HTTPS request for ${k === 'This website' ? 'hadialshmaissani.com' : k}`, 'nginx: TLS terminated at the edge', `caddy: proxy to ${k.toLowerCase().replace(' ', '-')} on the docker network`, `${SVC[k]}: 200 OK`];
      cancelAnimationFrame(raf); const t0 = performance.now(), dur = motion ? 1400 : 1;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur); path.style.strokeDashoffset = len * (1 - p);
        const pt = path.getPointAtLength(len * p); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        const shown = Math.min(lines.length, Math.floor(p * lines.length) + 1);
        while (log.children.length < shown) { const k = log.children.length; const dv = document.createElement('div'); dv.innerHTML = `<span class="${k === lines.length - 1 ? 'ok' : 'dim'}">›</span> ${lines[k]}`; log.appendChild(dv); }
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    $('[data-svc]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-svc] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); go(b.dataset.s); });
    go('Vaultwarden');
  };

  /* ============================================================ Digital safe (safe_fsm.v, keypad_encoder.sv) */
  demos.safe = () => {
    const CODE = [1, 2, 3, 4];
    mount(`<div class="dm">
      <div class="dm-stage" style="display:grid;place-items:center;padding:1.5rem">
        <div style="display:grid;gap:1.2rem;justify-items:center">
          <div data-disp style="display:flex;gap:10px">${[0, 1, 2, 3].map(() => `<span style="width:52px;height:70px;display:grid;place-items:center;border:1px solid var(--line-3);border-radius:4px;font-family:var(--mono);font-size:34px;color:var(--c);background:var(--bg-2)">·</span>`).join('')}</div>
          <div data-lock class="dm-mono" style="font-size:14px;letter-spacing:.1em">LOCKED</div>
          <div data-keys style="display:grid;grid-template-columns:repeat(3,64px);gap:10px">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'].map((k) => `<button class="dm-btn" style="height:56px;font-size:18px;font-family:var(--mono)" data-k="${k}">${k}</button>`).join('')}</div>
        </div></div>
      <div class="dm-side">
        <p class="dm-status" data-status style="margin-top:0;border-top:0;padding-top:0">Enter the four digit code.</p>
        <div class="dm-out"><span class="dm-label">Dual key policy, if 3 and 7 are pressed together</span></div>
        <div class="dm-row" data-pol><button class="dm-btn is-on" data-p="0">Lowest wins</button><button class="dm-btn" data-p="1">Highest wins</button><button class="dm-btn" data-p="2">Invalid</button></div>
        <div class="dm-mono" data-enc></div>
        <div class="dm-mono">Testbenches: 12 single key and 66 dual key cases, all self checking.</div>
      </div></div>`);
    const boxes = $$('[data-disp] span'); let ent = [], locked = true;
    const clear = () => { ent = []; boxes.forEach((b) => { b.textContent = '·'; b.style.borderColor = ''; }); };
    $('[data-keys]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
      if (k === 'C') { clear(); $('[data-status]').textContent = 'Cleared.'; return; }
      if (k === '↵' || ent.length >= 4) return;
      boxes[ent.length].textContent = k; ent.push(+k);
      if (ent.length < 4) { $('[data-status]').textContent = `Digit ${ent.length} of 4 entered.`; return; }
      const ok = ent.every((v, i) => v === CODE[i]);
      boxes.forEach((x) => (x.style.borderColor = ok ? css('--ch4') : '#ff5a4f'));
      if (ok) { locked = !locked; $('[data-lock]').textContent = locked ? 'LOCKED' : 'UNLOCKED'; $('[data-lock]').style.color = locked ? '' : css('--ch4'); }
      $('[data-status]').textContent = ok ? `Correct code. The FSM toggles the lock: ${locked ? 'locked' : 'unlocked'}.` : 'Wrong code. err asserts and the digit count returns to 0.';
      setTimeout(clear, 1100);
    });
    const enc = (p) => { $('[data-enc]').innerHTML = p === 2 ? 'code = BLANK<br>valid = 0' : `code = ${p === 0 ? 3 : 7}<br>valid = 1`; };
    $('[data-pol]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-pol] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); enc(+b.dataset.p); });
    enc(0);
  };

  /* ============================================================ SOC pipeline: noise removed per stage */
  demos.soc = () => {
    const STAGES = [
      ['Read firewall CSV', 10000, 'Rows ingested from the firewall export.'],
      ['Clean columns', 9640, 'Malformed and duplicate rows dropped, columns normalised.'],
      ['Severity: medium or high', 2310, 'Low severity traffic never reaches a model.'],
      ['Anomaly, action, traffic type', 412, 'High anomaly score, blocked, and a relevant protocol.'],
      ['Unique source IPs', 37, 'One lookup per address, not per event.'],
      ['Enrich: AbuseIPDB, VirusTotal, OTX, GeoIP', 37, 'Batched with waits between calls to respect rate limits.'],
      ['Three agents write triage', 3, 'GPT, Gemini and DeepSeek each produce a report document.'],
    ];
    mount(`<div class="dm" style="grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr)">
      <div class="dm-stage" style="background-image:none;padding:1.4rem"><div data-bars style="display:grid;gap:.7rem"></div></div>
      <div class="dm-side">
        <div class="dm-row"><button class="dm-btn is-on" data-run>Run the batch</button></div>
        <div class="dm-out"><span class="dm-label">Reaching the models</span><span class="dm-big" data-pct>100%</span><span class="dm-label" data-sub>of the rows ingested</span></div>
        <p class="dm-status" data-status>Illustrative batch. The stage order and the services match the exported n8n workflow.</p>
      </div></div>`);
    const bars = $('[data-bars]'); const max = Math.log10(10000);
    bars.innerHTML = STAGES.map(([n, v]) => `<div style="display:grid;grid-template-columns:minmax(150px,16rem) 1fr 4.5rem;gap:1rem;align-items:center;font-size:13px">
      <span style="color:var(--ink-2)">${n}</span><span style="height:12px;background:var(--line-2);position:relative"><i data-b style="position:absolute;inset:0 auto 0 0;width:0;background:var(--c)" data-w="${(Math.log10(v) / max) * 100}"></i></span><span class="dm-mono" data-n style="text-align:right">0</span></div>`).join('') + `<p class="dm-mono" style="color:var(--ink-3)">log scale</p>`;
    let tms = [];
    const run = () => {
      tms.forEach(clearTimeout); tms = [];
      $$('[data-b]', bars).forEach((b) => { b.style.transition = 'none'; b.style.width = '0'; });
      $$('[data-n]', bars).forEach((n) => (n.textContent = '0'));
      STAGES.forEach(([, v, msg], i) => tms.push(setTimeout(() => {
        const b = $$('[data-b]', bars)[i]; b.style.transition = motion ? 'width .8s var(--settle)' : 'none'; b.style.width = b.dataset.w + '%';
        $$('[data-n]', bars)[i].textContent = v.toLocaleString('en-US');
        $('[data-status]').textContent = msg;
        const reach = i >= 3 ? 412 : v; $('[data-pct]').textContent = ((reach / 10000) * 100).toFixed(reach < 1000 ? 1 : 0) + '%';
      }, motion ? i * 520 : 0)));
    };
    $('[data-run]').addEventListener('click', run);
    run();
  };

  if (demos[key]) {
    const start = () => { try { demos[key](); } catch (e) { root.innerHTML = '<p class="demo-noscript">This demo could not start in this browser.</p>'; console.error(e); } };
    if ('IntersectionObserver' in window) {
      const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ob.disconnect(); start(); } }, { rootMargin: '200px' });
      ob.observe(root);
    } else start();
  }
})();
