/* Smart Lab: the real desk rules. The desks, what they have, the distances and the score are the ones of the program. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, slider, bindSliders, svgEl } = window.DEMO;

  // position in metres and what stands there: P power, V fume extraction, S sink, I set apart, H fit for dangerous work, X near the exit
  const DESKS = [[0, 0, 'P'], [2, 0, 'P'], [4, 0, 'PV'], [6, 0, 'PVX'], [0, 2, 'P'], [2, 2, ''], [4, 2, 'P'], [6, 2, 'PX'], [0, 4, 'VSIH'], [2, 4, 'VSH'], [4, 4, 'PVIH'], [6, 4, 'PX']].map(([x, y, has], i) => ({ n: i + 1, x, y, has }));
  const WORDS = { P: 'power', V: 'fume extraction', S: 'a sink', I: 'a place set apart' };
  const COST = { P: 1, I: 2, V: 3, S: 3, H: 4 };
  const JOBS = [
    ['I need to solder a board', 'soldering', 'PV', 0, 'Soldering'],
    ['I will mix chemicals that give off fumes', 'chemicals', 'VSI', 1, 'Chemicals'],
    ['I want to test a motor driver', 'electronics', 'P', 0, 'Electronics'],
    ['I will look at bacteria samples', 'biology', 'VSI', 0, 'Biology'],
    ['I want to cut some plastic parts', 'fabrication', 'PVI', 0, 'Cutting'],
    ['I will write code on my laptop', 'computing', 'P', 0, 'Coding'],
    ['I just want to study', 'study', '', 0, 'Study'],
  ];
  const APART = [['chemicals', 'soldering'], ['chemicals', 'fabrication'], ['biology', 'fabrication'], ['biology', 'chemicals']];
  const clash = (a, b) => APART.some((p) => p.includes(a) && p.includes(b) && a !== b);
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  demos.smartlab = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage sl"><svg viewBox="0 0 640 520" data-plan role="img" aria-label="Floor plan of the lab with 12 desks"></svg>
        <p class="dm-key"><span><b>P</b>power</span><span><b>V</b>fume extraction</span><span><b>S</b>sink</span><span><b>I</b>set apart</span></p></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">What do you want to do?</span><div class="ed-q" data-jobs>${JOBS.map((j, i) => `<button type="button" data-i="${i}">${j[0]}</button>`).join('')}</div></div>
        <div class="dm-out" aria-live="polite"><p class="dm-say" data-say></p><p class="ed-from" data-why></p></div>
        <div class="dm-row"><button class="dm-btn" data-clear>Everybody leaves</button></div>
        ${slider('sl-t', 'Temperature', 18, 42, 1, 24, ' °C')}${slider('sl-h', 'Humidity', 30, 95, 1, 50, '%')}
        <p class="dm-status sl-state" data-state></p>
      </div></div>`);
    const plan = $('[data-plan]'), U = 132, X = (x) => 62 + x * U * .62 + 12, Y = (y) => 74 + y * 72;
    plan.innerHTML = '<rect x="10" y="10" width="620" height="500" rx="16" fill="#fff" stroke="#1d1d1f" stroke-width="5"/><path d="M632 190v110" stroke="#fbfbfd" stroke-width="10"/><path d="M628 300a108 108 0 0 0-104-110" fill="none" stroke="#b9b9c0" stroke-width="2.5" stroke-dasharray="6 7"/><text x="606" y="250" text-anchor="end" font-size="17" fill="#5c5c61">Exit</text>';
    const room = svgEl('g', {}, plan);
    const lamp = svgEl('g', {}, plan); lamp.innerHTML = '<circle cx="320" cy="484" r="13" data-lamp/><text x="342" y="490" font-size="17" fill="#3a3a3f" data-lampt></text>';
    const desks = DESKS.map((d) => {
      const g = svgEl('g', { transform: `translate(${X(d.x)} ${Y(d.y)})`, class: 'sl-desk' }, room);
      g.innerHTML = `<rect width="92" height="96" rx="12"/><text class="sl-n" x="12" y="26" font-size="17" font-weight="600">${d.n}</text><text class="sl-has" x="12" y="82" font-size="16">${[...d.has].filter((c) => 'PVSI'.includes(c)).join(' ')}</text><g class="sl-man"><circle cx="66" cy="36" r="11"/><path d="M46 72a20 20 0 0 1 40 0Z"/></g><title>Desk ${d.n}</title>`;
      return g;
    });
    let taken = [], level = 0;
    const paint = (out = {}, pick = null) => DESKS.forEach((d, i) => {
      const t = taken.find((x) => x.d === d), g = desks[i];
      g.setAttribute('class', `sl-desk${t ? ' used' : ''}${t && t.d === pick ? ' pick' : ''}${out[d.n] && !t ? ' no' : ''}`);
      g.querySelector('title').textContent = `Desk ${d.n}${t ? `, ${t.j[4].toLowerCase()}` : out[d.n] ? `, ${out[d.n]}` : ', free'}`;
    });
    const ask = (j) => {
      const [, act, needs, high] = j, out = {}, say = $('[data-say]'), why = $('[data-why]');
      if (level === 2) { say.textContent = 'No desk while the light is red.'; why.textContent = 'Lower the temperature or the humidity first.'; return; }
      const free = DESKS.filter((d) => {
        if (taken.some((t) => t.d === d)) { out[d.n] = 'taken'; return false; }
        const lacks = [...needs].find((c) => !d.has.includes(c)); if (lacks) { out[d.n] = `no ${WORDS[lacks].replace(/^a /, '')}`; return false; }
        if (high && !d.has.includes('H')) { out[d.n] = 'not built for dangerous work'; return false; }
        const near = taken.find((t) => far(t.d, d) < (clash(act, t.j[1]) ? 4.5 : high || t.j[3] ? 3 : 1.5)); if (near) { out[d.n] = `too close to ${near.j[4].toLowerCase()}`; return false; }
        return true;
      });
      if (!free.length) { paint(out); say.textContent = 'No desk is safe for this right now.'; const r = {}; Object.values(out).forEach((v) => (r[v] = (r[v] || 0) + 1)); why.textContent = Object.entries(r).map(([k, n]) => `${n} ${k}`).join(', ') + '.'; return; }
      const score = (d) => 10 * [...d.has].filter((c) => COST[c] && !needs.includes(c) && !(c === 'H' && high)).reduce((a, c) => a + COST[c], 0) - Math.min(6, ...taken.map((t) => far(t.d, d))) - (high && d.has.includes('X') ? 5 : 0);
      const d = free.reduce((a, b) => (score(b) < score(a) - 1e-9 ? b : a));
      const next = taken.length ? Math.min(...taken.map((t) => far(t.d, d))) : 0;
      taken.push({ d, j }); paint(out, d);
      say.textContent = `Desk ${d.n}.`;
      why.textContent = `${needs ? `It has ${[...needs].map((c) => WORDS[c]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. ` : 'You need no equipment, so the plain table is enough. '}${high ? 'It is built for dangerous work. ' : ''}${next ? `The nearest person is ${next.toFixed(1)} m away. ` : ''}${12 - free.length} of the 12 desks were ruled out.`;
      air();
    };
    const air = () => {
      const t = +$('#sl-t').value, h = +$('#sl-h').value; $('#sl-t-o').textContent = `${t} °C`; $('#sl-h-o').textContent = `${h}%`;
      level = t >= 35 || h >= 80 ? 2 : t >= 30 || h >= 70 ? 1 : 0;
      const vent = t >= 30 || taken.some((x) => x.j[2].includes('V'));
      $('[data-lamp]').setAttribute('fill', ['#1f9d4c', '#f2b400', '#e5261f'][level]); $('[data-lampt]').textContent = ['Green', 'Yellow', 'Red'][level];
      $('.sl').classList.toggle('red', level === 2);
      $('[data-state]').textContent = `${['The room is safe.', 'Warning: getting close to the limit.', 'Red light, the buzzer rings and no new desks are given.'][level]} The vent is ${vent ? 'open' : 'closed'}.`;
    };
    $('[data-jobs]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('[data-jobs] button').forEach((x) => x.classList.toggle('is-on', x === b)); ask(JOBS[+b.dataset.i]); });
    $('[data-clear]').addEventListener('click', () => { taken = []; paint(); air(); $$('[data-jobs] button').forEach((x) => x.classList.remove('is-on')); $('[data-say]').textContent = 'The lab is empty.'; $('[data-why]').textContent = 'Pick something to do.'; });
    bindSliders(air); air(); ask(JOBS[0]); $('[data-jobs] button').classList.add('is-on');
  };
})();
