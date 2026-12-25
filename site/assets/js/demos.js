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
        <div class="dm-out"><span class="dm-label">Last thing 3ayn said</span><p class="dm-say" data-say >Nothing yet.</p></div>
        <div class="dm-mono" data-geo></div>
        <div class="dm-row"><label class="dm-check"><input type="checkbox" data-stale> The picture arrives 2 seconds late</label></div>
        <div class="dm-row"><label class="dm-check"><input type="checkbox" data-voice> Speak aloud</label></div>
        <div class="dm-mono" data-count></div>
        <p class="dm-status" data-status>The wearer faces 12 o’clock.</p>
      </div></div>`);
    const st = $('[data-st]'), cx = 260, cy = 212, PX_PER_M = 28, STEP = 0.7;
    
    st.innerHTML = `<rect x="14" y="14" width="492" height="392" rx="10" fill="#fff" stroke="#1d1d1f" stroke-width="7"/><path d="M190 406h92" stroke="#fff" stroke-width="12"/><path d="M190 406a92 92 0 0 1 92-80v80" fill="none" stroke="#b9b9c0" stroke-width="2.500"/>
      <rect x="20" y="20" width="84" height="150" rx="12" fill="#e9e4f7"/><rect x="29" y="29" width="66" height="34" rx="10" fill="#fff" stroke="#c9bfe8" stroke-width="2"/><text x="62" y="112" text-anchor="middle" font-size="16" fill="#5b4b8a">Bed</text>
      <rect x="410" y="318" width="90" height="82" rx="12" fill="#f1e2cf"/><text x="455" y="364" text-anchor="middle" font-size="16" fill="#7a5524">Table</text>
      <path d="M${cx} ${cy}L${cx - 116} 22H${cx + 116}Z" fill="#ff6a2b" opacity=".13"/>${[2, 4, 6].map((n) => `<circle cx="${cx}" cy="${cy}" r="${n * STEP * PX_PER_M}" fill="none" stroke="#a5a5ad" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/><text x="${cx}" y="${cy + n * STEP * PX_PER_M - 5}" text-anchor="middle" font-size="15" font-weight="500" fill="#5c5c61" stroke="#fff" stroke-width="5" paint-order="stroke">${n} steps</text>`).join('')}`;
    for (let hr = 1; hr <= 12; hr++) { const a = (hr / 12) * Math.PI * 2, t = svgEl('text', { x: cx + Math.sin(a) * 168, y: cy - Math.cos(a) * 168 + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600, fill: '#1d1d1f', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }, st); t.textContent = hr; }
    const ray = svgEl('line', { x1: cx, y1: cy, stroke: '#d9480f', 'stroke-width': 4, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' }, st);
    const you = svgEl('g', {}, st); you.innerHTML = `<ellipse cx="${cx}" cy="${cy + 5}" rx="31" ry="14" fill="#2b3040"/><circle cx="${cx}" cy="${cy}" r="14" fill="#5a3a26"/><path d="M${cx - 15} ${cy - 9}h30M${cx - 14} ${cy - 9}v10M${cx + 14} ${cy - 9}v10" stroke="#ff6a2b" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const chair = svgEl('g', { style: 'cursor:grab' }, st); chair.innerHTML = '<circle r="34" fill="transparent"/><rect x="-19" y="-17" width="38" height="36" rx="8" fill="#ff9d6e" stroke="#1d1d1f" stroke-width="3"/><rect x="-21" y="-25" width="42" height="12" rx="6" fill="#d9480f" stroke="#1d1d1f" stroke-width="3"/>';
    const lab = svgEl('text', { 'font-size': 18, 'font-weight': 600, fill: '#1d1d1f', stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }, st);
    let ox = cx + 80, oy = cy - 90, drag = false;
    const toLocal = (e) => { const p = st.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(st.getScreenCTM().inverse()); };
    st.addEventListener('pointerdown', (e) => { drag = true; st.setPointerCapture(e.pointerId); const p = toLocal(e); ox = p.x; oy = p.y; frameIn(); });
    st.addEventListener('pointermove', (e) => { if (!drag) return; const p = toLocal(e); ox = Math.max(46, Math.min(476, p.x)); oy = Math.max(48, Math.min(376, p.y)); frameIn(); });
    st.addEventListener('pointerup', () => (drag = false));

    // announcer state, as in steps/announcer.py: hysteresis on both quantities, a rate limit, a staleness guard
    let saidClock = null, saidSteps = null, lastSpoke = 0, frames = 0, spoken = 0;
    const HYST_DEG = 7, HYST_M = 0.2, MIN_GAP = 1400;
    const frameIn = () => {
      frames++;
      const dx = (ox - cx) / PX_PER_M, dy = (cy - oy) / PX_PER_M;
      const dist = Math.hypot(dx, dy);
      let ang = (Math.atan2(dx, dy) * 180) / Math.PI; if (ang < 0) ang += 360;
      chair.setAttribute('transform', `translate(${ox} ${oy})`);
      ray.setAttribute('x2', ox); ray.setAttribute('y2', oy);
      const left = ox > 330; lab.setAttribute('text-anchor', left ? 'end' : 'start'); lab.setAttribute('x', ox + (left ? -30 : 30)); lab.setAttribute('y', oy + 6);
      const rawClock = ((Math.round(ang / 30) + 11) % 12) + 1;
      const rawSteps = Math.max(1, Math.round(dist / STEP));
      lab.textContent = `${rawSteps} steps, ${rawClock} o’clock`;
      $('[data-geo]').textContent = `The chair is ${dist.toFixed(1)} m away.`;
      const status = $('[data-status]');
      if ($('[data-stale]').checked) { status.textContent = 'The picture is 2 seconds old. 3ayn says nothing, because a late answer is worse than no answer.'; count(); return; }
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
      if (!changed) { status.textContent = 'The answer is still the same, so it stays silent.'; count(); return; }
      if (now - lastSpoke < MIN_GAP) { status.textContent = 'The answer changed, but it spoke a moment ago. It waits.'; count(); setTimeout(() => { if (!drag) frameIn(); }, MIN_GAP - (now - lastSpoke) + 30); return; }
      saidClock = clock; saidSteps = steps; lastSpoke = now; spoken++;
      const en = `Chair, ${steps} step${steps === 1 ? '' : 's'}, ${clock} o’clock.`;
      $('[data-say]').textContent = en;
      status.textContent = 'It spoke, because the answer changed.';
      if ($('[data-voice]').checked && 'speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(en)); }
      count();
    };
    const count = () => ($('[data-count]').textContent = `Looked ${frames} time${frames === 1 ? '' : 's'}, spoke ${spoken} time${spoken === 1 ? '' : 's'}.`);
    $('[data-stale]').addEventListener('change', frameIn);
    frameIn();
  };

  /* ============================================================ MEDAIGENCY severity (src/SeverityCalculator.java) */
  demos.severity = () => {
    const EV = {
      FIRE: { w: [0.35, 0.30, 0.20, 0.15], pd: 0.4, ind: { injured: 0.3, trapped: 0.4, fire_spreading: 0.4, heavy_smoke: 0.3, vulnerable: 0.3 } },
      FLOOD: { w: [0.35, 0.35, 0.20, 0.10], pd: 0.5, ind: { trapped: 0.4, water_in_homes: 0.4, fast_water: 0.5, vehicles_swept: 0.4, vulnerable: 0.3 } },
      EARTHQUAKE: { w: [0.35, 0.40, 0.15, 0.10], pd: 0.6, ind: { buildings_collapsed: 0.5, trapped: 0.5, structural_damage: 0.4, aftershocks: 0.3, vulnerable: 0.3 } },
      BOMBING: { w: [0.40, 0.35, 0.15, 0.10], pd: 0.5, ind: { injured: 0.4, trapped: 0.5, building_damage: 0.4, major_explosion: 0.5, secondary_fire: 0.3 } },
    };
    const pretty = (k) => ({ vulnerable: 'Children or elderly people', secondary_fire: 'A second fire' }[k] || k).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 520 380" data-st></svg></div>
      <div class="dm-side">
        <div class="dm-row" data-ev>${Object.keys(EV).map((k, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-e="${k}">${pretty(k.toLowerCase())}</button>`).join('')}</div>
        <div class="dm-row" data-role><button class="dm-btn is-on" data-r="1">I am affected</button><button class="dm-btn" data-r="0.8">I am a bystander</button></div>
        <div class="dm-row" data-urg><button class="dm-btn" data-u="0.3">Not sure</button><button class="dm-btn is-on" data-u="0.7">Urgent</button><button class="dm-btn" data-u="1">Life threatening</button></div>
        <div class="dm-row" data-ppl><button class="dm-btn" data-pp="">People unknown</button><button class="dm-btn is-on" data-pp="0.3">1 or 2</button><button class="dm-btn" data-pp="0.7">3 to 10</button><button class="dm-btn" data-pp="1">More than 10</button></div>
        <div class="dm-ind" data-ind style="display:grid;gap:.45rem"></div>
        <div class="dm-sum" data-f></div>
      </div></div>`);
    const st = $('[data-st]'), cx = 260, cy = 270, R = 180;
    const arc = (a0, a1, r) => { const p = (a) => [cx + Math.cos(Math.PI * (1 - a)) * r, cy - Math.sin(Math.PI * (1 - a)) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`; };
    const bands = [[0, 0.4, css('--ch4')], [0.4, 0.65, css('--ch1')], [0.65, 0.85, '#ff9f43'], [0.85, 1, '#ff5a4f']];
    bands.forEach(([a, b, c]) => svgEl('path', { d: arc(a + 0.004, b - 0.004, R), stroke: c, 'stroke-width': 14, fill: 'none', opacity: 0.85 }, st));
    [0, 40, 65, 85, 100].forEach((v) => { const a = Math.PI * (1 - v / 100); const t = svgEl('text', { x: cx + Math.cos(a) * (R + 26), y: cy - Math.sin(a) * (R + 26) + 4, 'text-anchor': 'middle', 'font-family': 'Instrument Sans', 'font-size': 15, fill: css('--ink-3') }, st); t.textContent = v; });
    const needle = svgEl('line', { x1: cx, y1: cy, x2: cx - R + 20, y2: cy, stroke: css('--ink'), 'stroke-width': 3, 'stroke-linecap': 'round' }, st);
    svgEl('circle', { cx, cy, r: 8, fill: css('--ink') }, st);
    const val = svgEl('text', { x: cx, y: cy + 68, 'text-anchor': 'middle', 'font-family': 'Instrument Sans', 'font-size': 60, 'font-weight': 600, fill: css('--ink') }, st);
    const colT = svgEl('text', { x: cx, y: cy + 96, 'text-anchor': 'middle', 'font-family': 'Instrument Sans', 'font-size': 15, 'font-weight': 600, fill: css('--ink-2') }, st);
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
      $('[data-f]').innerHTML = `<span>Urgency <b>${(100 * a * urg).toFixed(1)}</b></span><span>Danger <b>${(100 * b * D).toFixed(1)}</b></span><span>People <b>${(100 * c * P).toFixed(1)}</b></span><span>Reporter <b>${(100 * d * role).toFixed(1)}</b></span>`;
      tween(shown, sev, 900, (v) => {
        shown = v; const ang = Math.PI * (1 - v / 100);
        needle.setAttribute('x2', cx + Math.cos(ang) * (R - 24)); needle.setAttribute('y2', cy - Math.sin(ang) * (R - 24));
        val.textContent = Math.round(v + 1e-6);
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
    mount(`<div class="dm dm-wide">
      <div class="dm-stage" style="padding:1.2rem 1.4rem;overflow:auto"><div data-chart></div></div>
      <div class="dm-side">
        <div class="dm-row" data-fam><button class="dm-btn is-on" data-f="cls">Classification</button><button class="dm-btn" data-f="reg">Regression</button><button class="dm-btn" data-f="clu">Clustering</button></div>
        <div class="dm-out"><span class="dm-label" data-ml></span><span class="dm-big" data-gain></span><span class="dm-label" data-mm></span></div>
        <p class="dm-key"><span><i style="background:var(--c)"></i>Our solver</span><span><i style="box-shadow:inset 0 0 0 2.5px var(--ink-3)"></i>Baseline</span></p>
        <p class="dm-status">Each row is one table. Further right is better, and 1.0 is perfect. Scored on rows held back from training.</p>
      </div></div>`);
    const draw = (k) => {
      const d = D[k];
      const lo = Math.min(...d.rows.map((r) => Math.min(r[1], r[2]))), x0 = Math.floor(lo * 10) / 10;
      const X = (v) => ((v - x0) / (1 - x0)) * 100;
      const ticks = Array.from({ length: Math.round((1 - x0) * 10) + 1 }, (_, i) => x0 + i / 10).filter((_, i, A) => A.length < 7 || i % 2 === (A.length - 1) % 2);
      $('[data-chart]').innerHTML = `<div class="au-row" style="margin-bottom:.4rem;font-size:15px;color:var(--ink-3)"><span>Table</span><span style="position:relative;height:1.5em">${ticks.map((t) => `<i style="position:absolute;left:${X(t)}%;translate:-50% 0;font-style:normal">${t.toFixed(1)}</i>`).join('')}</span><span style="text-align:right">Score</span></div><div style="display:grid;gap:.15rem">${d.rows.map(([n, s, b]) => `
        <div class="au-row" style="align-items:center;font-size:15px;padding:.3rem 0;border-bottom:1px solid var(--line-2)">
          <span style="color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</span>
          <span style="position:relative;height:14px">
            <i data-bar style="position:absolute;top:6px;height:4px;left:${X(Math.min(s, b))}%;width:0;background:color-mix(in srgb,var(--c) 45%,transparent)" data-w="${Math.abs(X(s) - X(b))}"></i>
            <i style="position:absolute;top:0;width:16px;height:16px;margin-left:-8px;border-radius:50%;border:2.5px solid var(--ink-3);left:${X(b)}%"></i>
            <i data-dot style="position:absolute;top:0;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--c);left:${X(b)}%" data-l="${X(s)}"></i>
          </span>
          <span class="dm-mono" style="text-align:right;color:var(--ink)">${s.toFixed(3)}</span>
        </div>`).join('')}</div>`;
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
      ['Results portal', 'Lab values read against the symptoms', `<table class="pipe" style="font-size:15px"><thead><tr><th style="text-align:left;padding-left:.7rem">Test</th><th>Value</th><th>Range</th><th>Flag</th></tr></thead><tbody>
        <tr><th>WBC</th><td>13.8</td><td>4.0 to 11.0</td><td style="color:var(--c)">high</td></tr>
        <tr><th>CRP</th><td>42</td><td>under 5</td><td style="color:var(--c)">high</td></tr>
        <tr><th>Hemoglobin</th><td>14.1</td><td>13.5 to 17.5</td><td>normal</td></tr></tbody></table>
        <p class="dm-mono" style="margin-top:.8rem">Raised markers fit the reported fever. Suggested follow up: pulmonology.</p>`],
    ];
    mount(`<div class="dm">
      <div class="dm-stage" style="padding:1.6rem"><div data-view></div></div>
      <div class="dm-side">
        <ol data-steps style="display:grid;gap:.4rem">${S.map(([t, s], i) => `<li><button class="dm-btn${i ? '' : ' is-on'}" data-i="${i}" style="width:100%;text-align:left;height:auto;padding:.6rem .8rem"><span class="dm-mono">${i + 1}</span> ${t}<br><span style="font-weight:400;color:var(--ink-3)">${s}</span></button></li>`).join('')}</ol>
        <div class="dm-row"><button class="dm-btn" data-prev>Back</button><button class="dm-btn" data-next>Next handoff</button></div>
        <p class="dm-status">Illustrative session written for this demo. No real patient data.</p>
      </div></div>
      <style>.bm-chat{display:grid;gap:.6rem}.bm-b{max-width:80%;padding:.6rem .85rem;border-radius:10px;font-size:16px;line-height:1.45}.bm-b.bot{background:var(--bg-3);color:var(--ink)}.bm-b.me{justify-self:end;background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--ink)}</style>`);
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
        ${slider('lp', 'Where the leak really is', 5, 95, 1, 62, ' m')}
        ${slider('nz', 'Noise around the pipe', 0, 100, 1, 30, '%')}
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
      $('[data-err]').textContent = `${Math.abs(est - d).toFixed(1)} m from the real leak. Sound moves at about ${c} m/s in ${mat} pipe.`;
      $('[data-status]').innerHTML = ok ? `<strong style="color:#157a3a">Leak found.</strong> The best match stands out clearly.` : `<strong style="color:#a35a00">Not sure enough.</strong> No match stands out, so it asks you to move the sensors.`;
      plot(cr, bi, d, est, ok);
    };
    const plot = (cr, bi, d, est, ok) => {
      const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      const w = r.width, h = Math.max(300, r.height); cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const pad = 28, pipeY = h - 62, top = 40, cH = pipeY - 118;
      const mx = Math.max(...cr.map(Math.abs)) || 1;
      g.strokeStyle = css('--line-3'); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top + cH / 2); g.lineTo(w - pad, top + cH / 2); g.stroke();
      g.strokeStyle = css('--ch3'); g.lineWidth = 2.4; g.beginPath();
      cr.forEach((v, i) => { const x = pad + (i / (cr.length - 1)) * (w - 2 * pad), y = top + cH / 2 - (v / mx) * (cH / 2); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      const px = pad + (bi / (cr.length - 1)) * (w - 2 * pad);
      g.setLineDash([3, 5]); g.strokeStyle = ok ? css('--ch4') : css('--ch1'); g.beginPath(); g.moveTo(px, top); g.lineTo(px, pipeY - 66); g.stroke(); g.setLineDash([]);
      g.font = '500 15px Instrument Sans'; g.fillStyle = css('--ink-3'); g.fillText('How well the two recordings match', pad, 22); g.fillStyle = css('--ink'); g.font = '600 15px Instrument Sans'; g.textAlign = px > w / 2 ? 'right' : 'left'; g.fillText('Best match', px + (px > w / 2 ? -12 : 12), top + 22); g.textAlign = 'left';
      g.fillStyle = '#e5442f'; g.beginPath(); g.roundRect(pad, pipeY - 11, w - 2 * pad, 22, 8); g.fill(); g.strokeStyle = '#1d1d1f'; g.lineWidth = 2; g.stroke();
      const X = (m) => pad + (m / L) * (w - 2 * pad);
      g.fillStyle = css('--ink'); [0, L].forEach((m) => { g.beginPath(); g.roundRect(X(m) - 11, pipeY - 19, 22, 38, 6); g.fill(); });
      g.fillStyle = css('--ink-2'); g.fillText('Sensor A', X(0) - 11, pipeY + 40); g.textAlign = 'right'; g.fillText('Sensor B', X(L) + 11, pipeY + 40); g.textAlign = 'center';
      g.lineWidth = 2.5; g.strokeStyle = '#1d1d1f'; [16, 25, 34].forEach((rr) => { g.beginPath(); g.arc(X(d), pipeY, rr, Math.PI, 2 * Math.PI); g.stroke(); });
      g.fillStyle = '#1d1d1f'; if (d > 18 && d < 82) g.fillText(`Leak at ${d} m`, X(d), pipeY + 40);
      g.fillStyle = ok ? css('--ch4') : css('--ch1'); g.beginPath(); g.moveTo(X(est), pipeY - 12); g.lineTo(X(est) - 9, pipeY - 30); g.lineTo(X(est) + 9, pipeY - 30); g.fill();
      g.fillText(`Found at ${est.toFixed(1)} m`, Math.min(w - 80, Math.max(80, X(est))), pipeY - 42); g.textAlign = 'left';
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
      base: { 7: ['it waits for x4 to arrive from memory', 'warn'], 11: ['the branch is decided here', 'warn'] },
      dual: { 1: ['two instructions start together', 'ok'], 2: ['the next one needs both results, so it goes alone', 'warn'], 3: ['it needs x3 first, so it goes alone', 'warn'], 6: ['it waits for the value from memory', 'warn'], 7: ['a branch always goes alone', 'warn'] },
    };
    const ST = 'FDEMW';
    mount(`<div class="dm dm-wide">
      <div class="dm-stage" style="padding:1rem;overflow:auto"><table class="pipe" data-t></table><p class="pipe-key"><span><i class="st-F">F</i>Fetch</span><span><i class="st-D">D</i>Decode</span><span><i class="st-E">E</i>Execute</span><span><i class="st-M">M</i>Memory</span><span><i class="st-W">W</i>Write</span></p></div>
      <div class="dm-side">
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="base">Single issue</button><button class="dm-btn" data-m="dual">Dual issue</button></div>
        <div class="dm-row"><button class="dm-btn" data-step>Step</button><button class="dm-btn" data-run>Run</button><button class="dm-btn" data-reset>Reset</button></div>
        <div class="dm-out"><span class="dm-label">Cycle</span><span class="dm-big" data-cyc>0</span><span class="dm-label" data-cpi></span></div>
        <div class="dm-log" data-log><span class="dim">What happens in each cycle shows up here.</span></div>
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
        for (let c = 1; c <= T; c++) { const s = stageAt(i, c), done = c <= cyc; h += `<td class="${s === '-' ? (done ? 'bub' : '') : s ? (done ? 'st st-' + s : 'st-ghost') : ''}">${s && s !== '-' ? s : ''}</td>`; }
        h += '</tr>';
      });
      $('[data-t]').innerHTML = h + '</tbody>';
      $('[data-cyc]').textContent = cyc;
      $('[data-cpi]').textContent = cyc >= T ? `Finished in ${T} cycles, ${(T / PROG.length).toFixed(2)} for each instruction` : `${T} cycles to finish the program`;
    };
    const step = () => {
      if (cyc >= total()) return false; cyc++; render();
      const ev = EV[mode][cyc]; if (ev) { const d = document.createElement('div'); d.innerHTML = `<span class="dim">cycle ${cyc}</span> <span class="${ev[1]}">${ev[0]}</span>`; const lg = $('[data-log]'); if (lg.querySelector('.dim') && lg.children.length === 1) lg.innerHTML = ''; lg.appendChild(d); lg.scrollTop = lg.scrollHeight; }
      return cyc < total();
    };
    const reset = () => { clearInterval(timer); timer = null; cyc = 0; $('[data-log]').innerHTML = '<span class="dim">What happens in each cycle shows up here.</span>'; $('[data-run]').textContent = 'Run'; render(); };
    $('[data-mode]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; mode = b.dataset.m; $$('[data-mode] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); reset(); });
    $('[data-step]').addEventListener('click', () => { clearInterval(timer); timer = null; $('[data-run]').textContent = 'Run'; step(); });
    $('[data-run]').addEventListener('click', (e) => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = 'Run'; return; } if (cyc >= total()) reset(); e.target.textContent = 'Pause'; timer = setInterval(() => { if (!step()) { clearInterval(timer); timer = null; e.target.textContent = 'Run'; } }, 600); });
    $('[data-reset]').addEventListener('click', reset);
    render();
    if (motion) setTimeout(() => $('[data-run]').click(), 600); else while (step());
  };

  /* ============================================================ Fourier: sampling and aliasing */
  demos.alias = () => {
    mount(`<div class="dm">
      <div class="dm-stage"><canvas data-cv></canvas></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">The samples say this wave has</span><span class="dm-big" data-fa>3.0<small>Hz</small></span><span class="dm-label" data-msg></span></div>
        <p class="dm-key"><span><i style="background:#8e8e93"></i>Real wave</span><span><i style="background:var(--ch1)"></i>Samples</span><span><i style="background:var(--c)"></i>Rebuilt</span></p>
        ${slider('f0', 'Frequency of the wave', 1, 8, 0.5, 3, ' Hz')}
        ${slider('fs', 'Samples a second', 2, 30, 0.5, 10)}
        <p class="dm-status">In my own tests on a test signal, the error was 0.0006 with 10 samples a second and 0.22 with only 3.</p>
      </div></div>`);
    const cv = $('[data-cv]'), g = cv.getContext('2d');
    const draw = () => {
      const f0 = +$('#f0').value, fs = +$('#fs').value; $('#f0-o').textContent = f0 + ' Hz'; $('#fs-o').textContent = fs;
      let fa = Math.abs(f0 - fs * Math.round(f0 / fs));
      const ok = fs > 2 * f0;
      $('[data-fa]').innerHTML = `${fa.toFixed(1)}<small>Hz</small>`;
      $('[data-msg]').textContent = ok ? `More than ${2 * f0} samples a second, so the wave comes back right.` : `Fewer than ${2 * f0} samples a second. A ${fa.toFixed(1)} Hz wave fits the same dots, and that is what comes back.`;
      root.style.setProperty('--c', ok ? css('--ch4') : css('--ch3'));
      const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = r.width, h = Math.max(300, r.height);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const T = 2, mid = h / 2, A = h * 0.32, X = (t) => (t / T) * w;
      g.strokeStyle = css('--ink-3'); g.globalAlpha = 0.8; g.lineWidth = 2; g.beginPath();
      for (let px = 0; px <= w; px++) { const t = (px / w) * T; const y = mid - A * Math.sin(2 * Math.PI * f0 * t); px ? g.lineTo(px, y) : g.moveTo(px, y); } g.stroke(); g.globalAlpha = 1;
      const n = Math.floor(T * fs) + 1, sm = []; for (let k = 0; k < n + 8; k++) sm.push(Math.sin(2 * Math.PI * f0 * (k / fs)));
      // ideal sinc reconstruction from the samples
      g.strokeStyle = ok ? css('--ch4') : css('--ch3'); g.lineWidth = 4; g.beginPath();
      for (let px = 0; px <= w; px += 2) { const t = (px / w) * T; let s = 0; for (let k = -8; k < n + 8; k++) { const tk = k / fs, u = fs * (t - tk); const v = Math.sin(2 * Math.PI * f0 * tk); s += v * (u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)); } const y = mid - A * s; px ? g.lineTo(px, y) : g.moveTo(px, y); }
      g.stroke();
      g.fillStyle = css('--ch1'); g.strokeStyle = css('--ch1'); g.lineWidth = 1;
      for (let k = 0; k < n; k++) { const t = k / fs, x = X(t), y = mid - A * sm[k]; g.beginPath(); g.moveTo(x, mid); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
      g.font = '500 15px Instrument Sans'; g.fillStyle = css('--ink-3'); 
    };
    bindSliders(draw); window.addEventListener('resize', draw); window.addEventListener('themechange', draw);
    draw();
  };

  /* ============================================================ FPGA / RED-V */
  demos.fpga = () => {
    mount(`<div class="dm">
      <div class="dm-stage fp-stage">
        <figure class="fp"><figcaption>LCD screen</figcaption><canvas data-lcd width="1164" height="300" role="img" aria-label="The LCD writes HADI and JAWAD, one letter at a time"></canvas></figure>
        <div class="fp-row"><figure class="fp"><figcaption>Seven segment digit</figcaption><div class="fp-seg"><svg viewBox="0 0 70 120" width="70" data-seg></svg></div></figure><figure class="fp"><figcaption>The same number in 4 bits</figcaption><div data-bits class="fp-bits"></div></figure></div>
      </div>
      <div class="dm-side">
        <div class="dm-row"><button class="dm-btn" data-replay>Write on the screen again</button></div>
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="basic">Count by itself</button><button class="dm-btn" data-m="incdec">Up and down</button><button class="dm-btn" data-m="reset">With a reset</button></div>
        <div class="dm-row"><button class="dm-btn" data-inc disabled>Up</button><button class="dm-btn" data-dec disabled>Down</button><button class="dm-btn" data-rst disabled>Reset</button></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    const segs = { a: 'M12 6h46l-6 6H18z', b: 'M60 8v46l-6-4V14z', c: 'M60 66v46l-6-6V70z', d: 'M12 114h46l-6-6H18z', e: 'M10 66v46l6-6V70z', f: 'M10 8v46l6-4V14z', g: 'M14 60l6-5h30l6 5-6 5H20z' };
    const HEX = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
    const sv = $('[data-seg]'); const P = {}; Object.entries(segs).forEach(([k, d]) => (P[k] = svgEl('path', { d }, sv)));
    const bits = $('[data-bits]'); for (let i = 3; i >= 0; i--) { const b = document.createElement('span'); b.dataset.b = i;  bits.appendChild(b); }
    let v = 0, mode = 'basic', tmr = null;
    const show = () => { const on = HEX[v & 15]; Object.entries(P).forEach(([k, p]) => p.setAttribute('fill', on.includes(k) ? '#ff3b30' : '#3a1512')); $$('[data-b]', bits).forEach((b) => { const lit = (v >> +b.dataset.b) & 1; b.textContent = lit; b.classList.toggle('on', !!lit); }); };
    const msg = { basic: 'The program reads the chip’s clock again and again, and adds one every 32,768 ticks. No interrupts and no operating system.', incdec: 'The same loop, but a button now chooses if the count goes up or down.', reset: 'Adds a reset input that zeroes the count.' };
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
    // a character LCD: five by seven dots for every letter
    const GLYPH = { H: '10001100011000111111100011000110001', A: '01110100011000111111100011000110001', D: '11110100011000110001100011000111110', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', W: '10001100011000110101101011010101010' };
    const lcd = (rows) => { const g = $('[data-lcd]').getContext('2d'); g.fillStyle = '#b9d62f'; g.fillRect(0, 0, 1164, 300); for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) for (let k = 0; k < 35; k++) { const on = GLYPH[(rows[r] || '')[c]]?.[k] === '1'; g.fillStyle = on ? '#1c2a05' : 'rgba(60,80,10,.09)'; g.fillRect(36 + c * 69 + (k % 5) * 12, 30 + r * 126 + Math.floor(k / 5) * 16, 10, 14); } };
    let lt = [];
    const typeLcd = () => {
      lt.forEach(clearTimeout); lt = [];
      const W1 = 'HADI', W2 = 'JAWAD', show2 = (a, b) => lcd([W1.slice(0, a), W2.slice(0, b)]); if (!motion) { show2(4, 5); return; } show2(0, 0);
      for (let i = 1; i <= 4; i++) lt.push(setTimeout(() => show2(i, 0), i * 300)); for (let i = 1; i <= 5; i++) lt.push(setTimeout(() => show2(4, i), 1700 + i * 300));
    };
    $('[data-replay]').addEventListener('click', typeLcd);
    setMode('basic'); typeLcd();
  };

  /* ============================================================ ARM vs RISC-V (visuals/visuals.py) */
  demos.arm = () => {
    mount(`<div class="dm">
      <div class="dm-stage" style="padding:1.4rem"><div data-chart style="height:100%;min-height:300px"></div></div>
      <div class="dm-side">
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="tco">Total cost</button><button class="dm-btn" data-m="aes">Encryption time</button><button class="dm-btn" data-m="tcb">Code to trust</button></div>
        <div class="dm-out"><span class="dm-big" data-big></span><span class="dm-label" data-lbl></span></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    const fmt = (n) => n.toLocaleString('en-US');
    const bars = (groups, max, unit) => `<div style="display:flex;gap:2rem;align-items:flex-end;height:360px;padding-top:.5rem">${groups.map(([name, segs]) => {
      const tot = segs.reduce((s, x) => s + x[1], 0);
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:.6rem;height:100%;justify-content:flex-end">
        <div class="dm-mono" style="color:var(--ink)">${unit(tot)}</div>
        <div data-col style="width:min(170px,100%);height:${Math.max(1.5, (tot / max) * 100)}%;display:flex;flex-direction:column-reverse;transform-origin:50% 100%">${segs.map(([l, v, c]) => `<div style="height:${(v / tot) * 100}%;background:${c};border-top:2px solid #fff"></div>`).join('')}</div>
        <div style="font-weight:600;font-stretch:110%">${name}</div></div>`;
    }).join('')}</div>`;
    const V = {
      tco: () => { const arm = [['Verification', 100000, 'var(--ink-3)'], ['Licensing', 2000000, 'var(--c)'], ['Royalties', 500000, 'color-mix(in srgb,var(--c) 55%,var(--ink) 45%)']], rv = [['Verification', 150000, 'var(--ink-3)'], ['Licensing', 0, 'var(--c)'], ['Royalties', 0, 'var(--c)']];
        return [bars([['ARM', arm], ['RISC-V', rv]], 2600000, (n) => '$' + fmt(n)) + `<p class="dm-key" style="margin-top:1.2rem"><span><i style="background:var(--c)"></i>Licence</span><span><i style="background:color-mix(in srgb,var(--c) 55%,var(--ink) 45%)"></i>Royalties</span><span><i style="background:var(--ink-3)"></i>Testing the chip</span></p>`, '5.8%', 'RISC-V’s cost as a share of ARM’s', 'RISC-V costs more to test, $150,000 against $100,000, but it has no licence fee and no royalties.']; },
      aes: () => { const L = ['1 KB', '10 KB', '50 KB'], a = [4.2, 38.5, 192.1], r = [1.1, 8.2, 41.3];
        return [`<div style="display:grid;gap:1.1rem;padding-top:1rem">${L.map((l, i) => `<div style="display:grid;grid-template-columns:4rem 1fr;gap:1rem;align-items:center"><span class="dm-mono">${l}</span><div style="display:grid;gap:4px"><div data-hb style="height:26px;border-radius:0 6px 6px 0;width:${(a[i] / 192.1) * 100}%;background:var(--ink-3)"></div><div data-hb style="height:26px;border-radius:0 6px 6px 0;width:${(r[i] / 192.1) * 100}%;background:var(--c)"></div><span class="dm-mono">ARM ${a[i]} ms · RISC-V ${r[i]} ms</span></div></div>`).join('')}</div>`, '4.7×', 'longer on ARM at 10 KB payloads', 'Time to encrypt a message with AES 256, measured in emulators. Trust the ratio more than the milliseconds.']; },
      tcb: () => [bars([['ARM TrustZone', [['Lines', 2000000, 'var(--ink-3)']]], ['RISC-V', [['Lines', 5000, 'var(--c)']]]], 2000000, (n) => fmt(n) + ' lines') + `<p class="dm-mono" style="margin-top:1rem">Drawn to scale: 5,000 lines is a sliver of 2,000,000.</p>`, '400×', 'less code to trust on RISC-V', 'A smaller base anyone can audit, but its security depends on the team getting it right. That trade off is why the report lands on a hybrid.'],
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
    const MODS = [['PC', 0], ['MAR', 1], ['RAM', 2], ['IR', 3], ['A', 4], ['ALU', 5], ['B', 6], ['OUT', 7]], FULL = { PC: 'Counter', MAR: 'Address', RAM: 'Memory', IR: 'Instruction', A: 'Register A', ALU: 'Adder', B: 'Register B', OUT: 'Display' };
    const STEPS = [
      ['PC', 'MAR', 3, 'The counter says which instruction is next. It sends the address 3.'],
      ['RAM', 'IR', 0x1e, 'Memory sends back what is stored at address 3. It means: load the number at address 14.'],
      ['PC', 'PC', 4, 'The counter goes up to 4, ready for the next instruction. Nothing is on the bus.'],
      ['IR', 'MAR', 14, 'The instruction sends the address it wants, 14.'],
      ['RAM', 'A', 0x2a, 'Memory sends the number at address 14, which is 42. Register A keeps it.'],
    ];
    mount(`<div class="dm">
      <div class="dm-stage"><svg viewBox="0 0 640 400" data-st role="img" aria-label="Eight parts of the computer joined by one bus of eight wires"></svg></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">On the bus</span><span class="dm-big" data-val>0</span><span class="dm-mono" data-bin>0000 0000</span></div>
        <div class="dm-row" data-steps>${STEPS.map((s, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-i="${i}">Step ${i + 1}</button>`).join('')}</div>
        <p class="dm-say" data-status aria-live="polite"></p>
        <p class="dm-status">These five steps load the number 42 from memory.</p>
      </div></div>`);
    const st = $('[data-st]'), wires = [], bits = [], boxes = {}, OFF = '#d2d2d7', OUT = '#c2410c', IN = '#0062e6';
    for (let b = 0; b < 8; b++) wires.push(svgEl('line', { x1: 34, x2: 632, y1: 151 + b * 14, y2: 151 + b * 14, 'stroke-width': 4, 'stroke-linecap': 'round' }, st));
    for (let b = 0; b < 8; b++) { const t = svgEl('text', { x: 14, y: 156 + b * 14, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600 }, st); bits.push(t); }
    MODS.forEach(([n, i]) => {
      const col = i % 4, top = i < 4, x = 34 + col * 152, y = top ? 16 : 304, g = svgEl('g', {}, st);
      const w = svgEl('line', { x1: x + 71, x2: x + 71, y1: top ? y + 80 : 263, y2: top ? 137 : y, 'stroke-width': 8 }, g);
      const a = svgEl('path', { transform: `translate(${x + 71} ${top ? 120 : 284})` }, g);
      const r = svgEl('rect', { x, y, width: 142, height: 80, rx: 14, 'stroke-width': 3 }, g);
      const t = svgEl('text', { x: x + 71, y: y + 36, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600 }, g); t.textContent = FULL[n];
      const u = svgEl('text', { x: x + 71, y: y + 60, 'text-anchor': 'middle', 'font-size': 15 }, g);
      boxes[n] = { r, t, u, w, a, top, n };
    });
    const show = (i) => {
      const [src, dst, val, msg] = STEPS[i], idle = src === dst;
      wires.forEach((l, b) => { const on = !idle && (val >> (7 - b)) & 1; l.setAttribute('stroke', on ? OUT : OFF); bits[b].textContent = idle ? '' : on ? 1 : 0; bits[b].setAttribute('fill', on ? OUT : '#5c5c61'); });
      Object.values(boxes).forEach(({ r, t, u, w, a, top, n }) => {
        const c = n === src ? OUT : n === dst ? IN : '', name = n === 'A' || n === 'B' ? 'one number' : n;
        r.setAttribute('fill', c || '#fff'); r.setAttribute('stroke', c || OFF); t.setAttribute('fill', c ? '#fff' : '#1d1d1f'); u.setAttribute('fill', c ? '#fff' : '#5c5c61');
        u.textContent = idle && n === src ? 'counts up' : n === src ? 'sends' : n === dst ? 'receives' : name; w.setAttribute('stroke', c && !idle ? c : OFF);
        const down = (n === src) === top; a.setAttribute('d', c && !idle ? (down ? 'M-13-8h26L0 12z' : 'M-13 8h26L0-12z') : ''); a.setAttribute('fill', c || 'none');
      });
      $('[data-val]').textContent = idle ? 'Nothing' : val;
      $('[data-bin]').textContent = idle ? '' : 'In binary: ' + val.toString(2).padStart(8, '0').replace(/(\d{4})/, '$1 ');
      $('[data-status]').textContent = msg;
      $$('[data-steps] .dm-btn').forEach((b, k) => b.classList.toggle('is-on', k === i));
    };
    $('[data-steps]').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); b && show(+b.dataset.i); });
    show(0);
  };

  /* ============================================================ Homelab: follow a request through the machines it crossed */
  demos.route = () => {
    const SVC = {
      Vaultwarden: ['a saved password', 'vps'], Nextcloud: ['a file', 'vps'], Joplin: ['a note', 'vps'], Immich: ['a photo', 'vps'], 'Open WebUI': ['an answer from a local model', 'gpu'],
    };
    const stop = (k, t, s) => `<div class="rt-stop" data-at="${k}"><b>${t}</b><span>${s}</span></div>`;
    mount(`<div class="rt">
      <p class="rt-ask">Open <span class="dm-row" data-svc>${Object.keys(SVC).map((k, i) => `<button class="dm-btn${i ? '' : ' is-on'}" data-s="${k}">${k}</button>`).join('')}</span></p>
      <div class="rt-map" data-map>
        <div class="rt-col">${stop('phone', 'My phone', 'anywhere in the world')}</div>
        <div class="rt-box"><p>Rented server</p>
          <div class="rt-row">${stop('nginx', 'nginx', 'the front door')}${stop('caddy', 'Caddy', 'picked the right app')}</div>
          <div class="rt-row rt-apps">${Object.keys(SVC).filter((k) => SVC[k][1] === 'vps').map((k) => stop(k, k, { Vaultwarden: 'passwords', Nextcloud: 'files', Joplin: 'notes', Immich: 'photos' }[k])).join('')}</div>
        </div>
        <div class="rt-box"><p>Laptop at home</p>${stop('Open WebUI', 'Open WebUI', 'private AI chat')}${stop('ollama', 'Ollama', 'ran the model')}</div>
        <svg data-wire aria-hidden="true"><path data-line/><circle data-dot r="9"/></svg>
      </div>
      <p class="rt-say" data-say aria-live="polite"></p>
    </div>`);
    const map = $('[data-map]'), line = $('[data-line]'), dot = $('[data-dot]'), say = $('[data-say]'); let raf, cur = 'Vaultwarden';
    const at = (k) => $(`[data-at="${k}"]`);
    const go = (k, quick) => {
      cur = k; cancelAnimationFrame(raf);
      const [what, where] = SVC[k], stops = ['phone', 'nginx', 'caddy', k, ...(where === 'gpu' ? ['ollama'] : [])], r0 = map.getBoundingClientRect(), stacked = r0.width < 700;
      const words = ['The request left my phone, encrypted.', 'nginx was the front door. It read only the name and passed the request on, still encrypted.', 'Caddy held the certificate, opened the request and picked the right app.', where === 'gpu' ? 'This app was on the laptop at home, so the request went through a private WireGuard tunnel.' : `${k} ran in its own container and sent back ${what}.`, 'Ollama ran the model on the laptop’s own graphics card and sent back the answer.'];
      const B = stops.map((x) => { const r = at(x).getBoundingClientRect(); return { l: r.left - r0.left, r: r.right - r0.left, t: r.top - r0.top, b: r.bottom - r0.top, x: (r.left + r.right) / 2 - r0.left, y: (r.top + r.bottom) / 2 - r0.top }; });
      let d = ''; B.slice(1).forEach((q, i) => { const p = B[i]; if (stacked || q.t > p.b) { const y = (p.b + q.t) / 2; d += `M${p.x} ${p.b}V${y}H${q.x}V${q.t}`; } else { const x = q.l - 14; d += `M${p.r} ${p.y}H${x}V${q.y}H${q.l}`; } });
      line.setAttribute('d', d); const len = line.getTotalLength(), dur = motion && !quick ? 900 * (stops.length - 1) : 1, t0 = performance.now();
      line.style.strokeDasharray = len; const lit = (n) => { $$('[data-at]').forEach((e) => { const i = stops.indexOf(e.dataset.at); e.classList.toggle('on', i >= 0 && i <= n); e.classList.toggle('now', i === n); }); say.textContent = words[n]; };
      let was = -1; const step = (now) => { const p = Math.min(1, (now - t0) / dur), n = Math.floor(p * (stops.length - 1) + .02), pt = line.getPointAtLength(len * p); line.style.strokeDashoffset = len * (1 - p); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); if (n !== was) { was = n; lit(n); } if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    $('[data-svc]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-svc] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); go(b.dataset.s); });
    let w = 0; new ResizeObserver(() => { const n = map.clientWidth; if (w && Math.abs(n - w) > 2) go(cur, true); w = n; }).observe(map);
    go(cur);
  };

  /* ============================================================ Digital safe (safe_fsm.v, keypad_encoder.sv) */
  demos.safe = () => {
    const CODE = [1, 2, 3, 4], TWO = ['It reads 3. The lower key wins.', 'It reads 7. The higher key wins.', 'It reads nothing and waits for one key.'];
    mount(`<div class="dm">
      <div class="dm-stage sf-stage"><div class="sf" data-sf>
        <svg viewBox="0 0 200 330" aria-hidden="true"><g class="sf-bolts" fill="#8e8e93"><rect x="180" y="50" width="26" height="26" rx="5"/><rect x="180" y="152" width="26" height="26" rx="5"/><rect x="180" y="254" width="26" height="26" rx="5"/></g><rect x="4" y="4" width="184" height="322" rx="20" fill="#3a4252" stroke="#15181f" stroke-width="5"/><rect x="20" y="20" width="152" height="290" rx="12" fill="none" stroke="#5b657a" stroke-width="3"/>
          <g class="sf-wheel"><circle cx="96" cy="165" r="46" fill="none" stroke="#e8eaf0" stroke-width="9"/>${[0, 60, 120].map((r) => `<path d="M96 104v122" transform="rotate(${r} 96 165)" stroke="#e8eaf0" stroke-width="9" stroke-linecap="round"/>`).join('')}<circle cx="96" cy="165" r="15" fill="#e8eaf0"/></g></svg>
        <div class="sf-pad"><div class="sf-lcd" data-disp>${'<span></span>'.repeat(4)}</div><p data-lock>Locked</p>
          <div class="sf-keys" data-keys>${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0'].map((k) => `<button data-k="${k}"${k === 'C' ? ' aria-label="Clear"' : ''}>${k}</button>`).join('')}</div></div>
      </div></div>
      <div class="dm-side">
        <p class="dm-say" data-status aria-live="polite">Type 1 2 3 4 to open it.</p>
        <div class="dm-out" style="gap:.7rem"><span class="dm-label">What if someone presses 3 and 7 together?</span>
        <div class="dm-row" data-pol><button class="dm-btn is-on" data-p="0">Take the lower</button><button class="dm-btn" data-p="1">Take the higher</button><button class="dm-btn" data-p="2">Ignore both</button></div>
        <p class="dm-mono" data-enc></p></div>
        <p class="dm-status">Every key alone and every pair of keys was tested, 78 cases in total.</p>
      </div></div>`);
    const boxes = $$('[data-disp] span'), sf = $('[data-sf]'), lcd = $('[data-disp]'); let ent = [], locked = true, wait;
    const clear = () => { clearTimeout(wait); ent = []; lcd.className = 'sf-lcd'; boxes.forEach((b) => { b.textContent = ''; }); };
    $('[data-keys]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, say = $('[data-status]');
      if (k === 'C') { clear(); say.textContent = 'Cleared. Type four digits.'; return; }
      if (ent.length >= 4) clear();
      boxes[ent.length].textContent = k; ent.push(+k);
      if (ent.length < 4) { say.textContent = ent.length === 3 ? 'One more digit.' : `${4 - ent.length} more digits.`; return; }
      const ok = ent.every((v, i) => v === CODE[i]); lcd.classList.add(ok ? 'ok' : 'bad');
      if (ok) { locked = !locked; $('[data-lock]').textContent = locked ? 'Locked' : 'Open'; sf.classList.toggle('open', !locked); }
      if (!ok && window.HAS.motion) { const pad = $('[data-keys]'); pad.classList.remove('shake'); void pad.offsetWidth; pad.classList.add('shake'); }
      say.textContent = ok ? (locked ? 'Right code. The safe is locked again.' : 'Right code. The safe is open. Type it again to lock it.') : 'Wrong code. It starts again from the first digit.';
      wait = setTimeout(clear, 1400);
    });
    const enc = (p) => { $('[data-enc]').textContent = TWO[p]; };
    $('[data-pol]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-pol] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); enc(+b.dataset.p); });
    enc(0);
  };

  if (demos[key]) {
    const start = () => { try { demos[key](); } catch (e) { root.innerHTML = '<p class="demo-noscript">This demo could not start in this browser.</p>'; console.error(e); } };
    if ('IntersectionObserver' in window) {
      const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ob.disconnect(); start(); } }, { rootMargin: '200px' });
      ob.observe(root);
    } else start();
  }
})();
