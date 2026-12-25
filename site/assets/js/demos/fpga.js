/* FPGA and RISC-V labs: the traffic light of lab 5, the LCD lab and the counter of the RED-V board. States and rules are those of the lab files. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, svgEl, motion } = window.DEMO;
  const TABS = [['light', 'Traffic light'], ['lcd', 'LCD screen'], ['count', 'Counter']];

  demos.fpga = () => {
    mount(`<div class="fp-tabs" role="tablist" aria-label="Which lab">${TABS.map(([k, t], i) => `<button type="button" role="tab" id="fp-t-${k}" aria-controls="fp-${k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tab="${k}">${t}</button>`).join('')}</div>
    <div class="dm" id="fp-light" role="tabpanel" aria-labelledby="fp-t-light">
      <div class="dm-stage cx"><svg viewBox="0 0 640 470" data-road role="img" aria-label="A crossing seen from above, with a light for the main road and one for the side road"></svg></div>
      <div class="dm-side">
        <div class="dm-out" aria-live="polite"><span class="dm-label" data-code></span><p class="dm-say" data-name></p><p class="ed-from" data-rule></p></div>
        <div class="dm-row"><button class="dm-btn" data-car>Send a car on the side road</button><button class="dm-btn" data-reset>Reset</button></div>
        <div class="dm-out"><span class="dm-label" data-tname>Timer</span><div class="cx-bar"><i data-bar></i></div></div>
        <p class="dm-status">The sensor and the timer are the only two inputs. The chip keeps two bits of memory, and those two bits decide both lights.</p>
      </div></div>
    <div class="dm" id="fp-lcd" role="tabpanel" aria-labelledby="fp-t-lcd" hidden>
      <div class="dm-stage fp-stage"><figure class="fp"><figcaption>LCD screen</figcaption><canvas data-lcd width="1164" height="300" role="img" aria-label="The LCD writes hadi and jawad, one letter at a time"></canvas></figure>
        <ol class="fp-send" data-send><li>First half on four wires</li><li>Pulse on E</li><li>Second half on four wires</li><li>Pulse on E</li></ol></div>
      <div class="dm-side"><div class="dm-out"><span class="dm-label">Letter on the wires</span><p class="dm-big" data-ch></p><p class="ed-from" data-chb></p></div>
        <div class="dm-row"><button class="dm-btn" data-replay>Write it again</button></div>
        <p class="dm-status">The screen has no idea of words. It gets one letter at a time, in two halves because only four wires carry data, and the program waits after each half.</p></div></div>
    <div class="dm" id="fp-count" role="tabpanel" aria-labelledby="fp-t-count" hidden>
      <div class="dm-stage fp-stage"><div class="fp-row"><figure class="fp"><figcaption>Seven segment digit</figcaption><div class="fp-seg"><svg viewBox="0 0 70 120" width="70" data-seg></svg></div></figure><figure class="fp"><figcaption>The same number in 4 bits</figcaption><div data-bits class="fp-bits"></div></figure></div></div>
      <div class="dm-side">
        <div class="dm-row" data-mode><button class="dm-btn is-on" data-m="basic">Count by itself</button><button class="dm-btn" data-m="incdec">Up and down</button><button class="dm-btn" data-m="reset">With a reset</button></div>
        <div class="dm-row"><button class="dm-btn" data-inc disabled>Up</button><button class="dm-btn" data-dec disabled>Down</button><button class="dm-btn" data-rst disabled>Reset</button></div>
        <p class="dm-status" data-status></p></div></div>`);
    let open = 'light';

    // lab 5: GR, YR, RG, RY. The first letter is the main road, the second the side road
    const STATES = [
      { code: '00', main: 2, side: 0, name: 'Main road green', rule: 'Stays here until a car waits on the side road and the long time is over.' },
      { code: '01', main: 1, side: 0, name: 'Main road yellow', rule: 'Waits for the short time.' },
      { code: '10', main: 0, side: 2, name: 'Side road green', rule: 'Waits for the long time.' },
      { code: '11', main: 0, side: 1, name: 'Side road yellow', rule: 'Waits for the short time, then back to the start.' },
    ];
    const LONG = 5, SHORT = 1.4, road = $('[data-road]'), lamp = (x, y, id, t, ty) => `<g transform="translate(${x} ${y})"><rect width="50" height="134" rx="14" fill="#1d1d1f"/>${[0, 1, 2].map((i) => `<circle cx="25" cy="${27 + i * 40}" r="15" data-${id}="${i}"/>`).join('')}<text x="25" y="${ty}" text-anchor="middle" font-size="17" font-weight="600" fill="#1d1d1f">${t}</text></g>`;
    road.innerHTML = `<rect width="640" height="470" fill="#dfe6dc"/><path d="M0 268H640M330 268V470" stroke="#5a5e66" stroke-width="112"/><path d="M0 268H262M398 268H640" stroke="#fff" stroke-width="3" stroke-dasharray="18 16"/><path d="M330 340V470" stroke="#fff" stroke-width="3" stroke-dasharray="18 16"/><path d="M262 270v52M398 214v52M332 336h52" stroke="#fff" stroke-width="7"/>
      <rect x="336" y="346" width="44" height="66" rx="8" fill="none" stroke="#ffd02e" stroke-width="3" stroke-dasharray="7 6"/><text x="400" y="376" font-size="16" fill="#1d1d1f"><tspan x="402">Sensor under</tspan><tspan x="402" dy="1.25em">the road</tspan></text><g data-cars></g>${lamp(168, 26, 'm', 'Main road', 156).replace('<text x="25" y="156" text-anchor="middle"', '<text x="-12" y="72" text-anchor="end"')}${lamp(434, 26, 's', 'Side road', 156).replace('<text x="25" y="156" text-anchor="middle"', '<text x="62" y="72" text-anchor="start"')}`;
    const cars = $('[data-cars]'), body = (c) => `<rect x="-26" y="-14" width="52" height="28" rx="8" fill="${c}"/><rect x="-2" y="-11" width="13" height="22" rx="3" fill="#dfe8f5"/><rect x="-20" y="-11" width="9" height="22" rx="3" fill="#dfe8f5"/>`;
    const fleet = [[1, 'm', 60, '#f4f5f7'], [1, 'm', -150, '#e8590c'], [-1, 'm', 560, '#2f6fde'], [-1, 'm', 800, '#f4f5f7']].map(([dir, r, x, c]) => ({ dir, r, x, el: svgEl('g', {}, cars), c })); fleet.forEach((c) => (c.el.innerHTML = body(c.c)));
    let st = 0, ts = 1, clock = 0, side = null, here = true, last = 0, raf = 0;
    const COL = ['#ff453a', '#ffd02e', '#32d060'], show = () => { const s = STATES[st]; $$('[data-m]', road).forEach((c) => c.setAttribute('fill', +c.dataset.m === s.main ? COL[+c.dataset.m] : '#3b3c41')); $$('[data-s]', road).forEach((c) => c.setAttribute('fill', +c.dataset.s === s.side ? COL[+c.dataset.s] : '#3b3c41')); $('[data-code]').textContent = `State ${s.code}`; $('[data-name]').textContent = s.name; $('[data-rule]').textContent = s.rule; };
    const wants = () => !!side && !side.gone, clocked = () => { const n = st === 0 && wants() && !ts ? 1 : st === 1 && ts ? 2 : st === 2 && !ts ? 3 : st === 3 && ts ? 0 : st; if (n !== st) { st = n; show(); } };
    const run = (now) => {
      raf = 0; if (!here || open !== 'light') return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt; const full = ts ? LONG : SHORT; if (clock > full) { clock = 0; ts = ts ? 0 : 1; } clocked();
      $('[data-bar]').style.transform = `scaleX(${Math.min(1, clock / (ts ? LONG : SHORT)).toFixed(3)})`; $('[data-tname]').textContent = ts ? 'Timer: long time' : 'Timer: short time'; $('.cx-bar').classList.toggle('short', !ts);
      const free = STATES[st].main === 2; [1, -1].forEach((dir) => { const row = fleet.filter((c) => c.dir === dir).sort((a, b) => (b.x - a.x) * dir); row.forEach((c, i) => { const stop = dir > 0 ? 232 : 428, before = (stop - c.x) * dir >= -2, ahead = row[i - 1]; let room = 400; if (!free && before) room = (stop - c.x) * dir; if (ahead && (ahead.x - c.x) * dir > 0) room = Math.min(room, (ahead.x - c.x) * dir - 74); const v = Math.max(0, Math.min(150, room * 2.4)); c.x += dir * v * dt; if (c.x * dir > (dir > 0 ? 690 : 50)) { const min = Math.min(-60, ...row.filter((o) => o !== c).map((o) => (dir > 0 ? o.x : 640 - o.x) - 120)); c.x = dir > 0 ? min : 640 - min; } c.el.setAttribute('transform', `translate(${c.x.toFixed(1)} ${dir > 0 ? 296 : 240})${dir < 0 ? ' rotate(180)' : ''}`); }); });
      if (side) { const go = STATES[st].side === 2 && (side.t > 0 || !fleet.some((c) => c.x > 260 && c.x < 400)); if (side.y > 378) side.y = Math.max(378, side.y - 130 * dt); else if (go || side.t > 0) { side.t += dt * 1.15; side.gone = side.t > .25; } const q = Math.min(1, side.t); if (!side.t) side.el.setAttribute('transform', `translate(358 ${side.y.toFixed(1)}) rotate(-90)`); else if (q < 1) { const a = q * Math.PI / 2; side.el.setAttribute('transform', `translate(${(440 - 82 * Math.cos(a)).toFixed(1)} ${(378 - 82 * Math.sin(a)).toFixed(1)}) rotate(${(-90 + q * 90).toFixed(1)})`); } else { const x = 440 + (side.t - 1) * 150; side.el.setAttribute('transform', `translate(${x.toFixed(1)} 296)`); if (x > 690) { side.el.remove(); side = null; $('[data-car]').disabled = false; } } }
      raf = requestAnimationFrame(run);
    };
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(run); } };
    $('[data-car]').addEventListener('click', (e) => { if (side) return; side = { y: 500, t: 0, el: svgEl('g', {}, cars) }; side.el.innerHTML = body('#ffd02e'); e.currentTarget.disabled = true; go(); });
    $('[data-reset]').addEventListener('click', () => { st = 0; ts = 1; clock = 0; show(); });
    show(); new IntersectionObserver(([e]) => { here = e.isIntersecting; if (here) go(); }).observe($('.demo-card') || document.querySelector('.demo-card')); go();

    const segs = { a: 'M12 6h46l-6 6H18z', b: 'M60 8v46l-6-4V14z', c: 'M60 66v46l-6-6V70z', d: 'M12 114h46l-6-6H18z', e: 'M10 66v46l6-6V70z', f: 'M10 8v46l6-4V14z', g: 'M14 60l6-5h30l6 5-6 5H20z' };
    const HEX = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
    const sv = $('[data-seg]'); const P = {}; Object.entries(segs).forEach(([k, d]) => (P[k] = svgEl('path', { d }, sv)));
    const bits = $('[data-bits]'); for (let i = 3; i >= 0; i--) { const b = document.createElement('span'); b.dataset.b = i;  bits.appendChild(b); }
    let v = 0, tmr = null;
    const digit = () => { const on = HEX[v & 15]; Object.entries(P).forEach(([k, p]) => p.setAttribute('fill', on.includes(k) ? '#ff3b30' : '#3a1512')); $$('[data-b]', bits).forEach((b) => { const lit = (v >> +b.dataset.b) & 1; b.textContent = lit; b.classList.toggle('on', !!lit); }); };
    const msg = { basic: 'The program reads the chip’s clock again and again, and adds one every 32,768 ticks. No interrupts and no operating system.', incdec: 'The same loop, but a button now chooses if the count goes up or down.', reset: 'Adds a reset input that zeroes the count.' };
    const setMode = (m) => {
      v = 0; digit(); clearInterval(tmr);
      $('[data-inc]').disabled = m === 'basic'; $('[data-dec]').disabled = m === 'basic'; $('[data-rst]').disabled = m !== 'reset';
      $('[data-status]').textContent = msg[m];
      if (m === 'basic') tmr = setInterval(() => { v = (v + 1) & 15; digit(); }, 650);
    };
    $('[data-mode]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; $$('[data-mode] .dm-btn').forEach((x) => x.classList.toggle('is-on', x === b)); setMode(b.dataset.m); });
    [['inc', 1], ['dec', 15]].forEach(([k, n]) => $(`[data-${k}]`).addEventListener('click', () => { v = (v + n) & 15; digit(); })); $('[data-rst]').addEventListener('click', () => { v = 0; digit(); });

    // a character LCD: five by seven dots for every letter
    const GLYPH = { h: '10000100001011011001100011000110001', a: '00000000000111000001011111000101111', d: '00001000010110110011100011000101111', i: '00100000000110000100001000010001110', j: '00010000000011000010000101001001100', w: '00000000001000110001101011010101010' };
    const lcd = (rows) => { const g = $('[data-lcd]').getContext('2d'); g.fillStyle = '#b9d62f'; g.fillRect(0, 0, 1164, 300); for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) for (let k = 0; k < 35; k++) { const on = GLYPH[(rows[r] || '')[c]]?.[k] === '1'; g.fillStyle = on ? '#1c2a05' : 'rgba(60,80,10,.09)'; g.fillRect(36 + c * 69 + (k % 5) * 12, 30 + r * 126 + Math.floor(k / 5) * 16, 10, 14); } };
    let lt = [];
    const typeLcd = () => {
      lt.forEach(clearTimeout); lt = []; const W1 = 'hadi', W2 = 'jawad', all = [...W1, ...W2], steps = $$('[data-send] li');
      const at = (n, k) => { const c = all[n]; $('[data-ch]').textContent = c; const code = c.charCodeAt(0).toString(2).padStart(8, '0'); $('[data-chb]').textContent = `The code of ${c} is ${code.slice(0, 4)} ${code.slice(4)}. On the wires now: ${k < 2 ? code.slice(0, 4) : code.slice(4)}.`; steps.forEach((s, i) => s.classList.toggle('on', i === k)); if (k === 3) lcd([W1.slice(0, n + 1), W2.slice(0, Math.max(0, n - 3))]); };
      if (!motion) { at(all.length - 1, 3); return; } lcd(['', '']);
      all.forEach((_, n) => [0, 1, 2, 3].forEach((k) => lt.push(setTimeout(() => at(n, k), 300 + n * 1000 + k * 250))));
    };
    $('[data-replay]').addEventListener('click', typeLcd);

    const tabs = $$('[data-tab]'), pick = (k) => { open = k; tabs.forEach((t) => { const on = t.dataset.tab === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }); TABS.forEach(([n]) => ($(`#fp-${n}`).hidden = n !== k)); clearInterval(tmr); lt.forEach(clearTimeout); if (k === 'light') go(); if (k === 'lcd') typeLcd(); if (k === 'count') setMode($('[data-mode] .is-on').dataset.m); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t.dataset.tab)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n.dataset.tab); }); });
  };
})();
