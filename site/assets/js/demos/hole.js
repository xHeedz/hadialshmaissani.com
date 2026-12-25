/* Black hole: the path of light, u'' = 3u² - u with u = 1/r and the mass set to 1. The same equation as stage one of the project. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, slider, bindSliders, motion, tween } = window.DEMO;
  const START = 20, EDGE = 34, CRIT = Math.sqrt(27);
  // one ray, step by step in angle. euler: the first method of the project, which drifts when the steps are big
  const path = (b, h, euler) => {
    let u = 1 / START, phi = Math.asin(Math.min(1, b / START)), du = Math.sqrt(Math.max(0, 1 / (b * b) - u * u * (1 - 2 * u))), turn = 0, head = null, fell = false; const pts = [];
    const f = (q) => 3 * q * q - q;
    for (let i = 0; i < 60 / h; i++) {
      const r = 1 / u, x = -r * Math.cos(phi), y = r * Math.sin(phi), p = pts[pts.length - 1]; if (p) { const a = Math.atan2(y - p[1], x - p[0]); if (head !== null) { let d = a - head; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; } head = a; } pts.push([x, y]);
      if (r <= 2) { fell = true; break; } if (r > EDGE) break;
      if (euler) { const nu = u + du * h; du += f(u) * h; u = nu; } else { const k1 = du, l1 = f(u), k2 = du + (h / 2) * l1, l2 = f(u + (h / 2) * k1), k3 = du + (h / 2) * l2, l3 = f(u + (h / 2) * k2), k4 = du + h * l3, l4 = f(u + h * k3); u += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); du += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4); }
      if (u <= 1 / EDGE) break; phi += h;
    }
    return { pts, fell, turn: Math.abs(turn) * 180 / Math.PI };
  };

  demos.hole = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage bh"><svg viewBox="0 0 720 560" data-sky role="img" aria-label="A ray of light passing a black hole"></svg></div>
      <div class="dm-side">
        ${slider('bh-b', 'Aim: distance from the middle', 1, 12, .05, 7)}
        <div class="dm-row" data-near><button class="dm-btn" data-b="9">Pass by</button><button class="dm-btn" data-b="5.2">Almost caught</button><button class="dm-btn" data-b="4.5">Fall in</button></div>
        <div class="dm-out" aria-live="polite"><p class="dm-big" data-turn></p><p class="ed-from" data-say></p></div>
        <label class="dm-check"><input type="checkbox" data-fan> Send many rays at once</label>
        <label class="dm-check"><input type="checkbox" data-rough> Calculate in big steps</label>
        <p class="dm-status" data-note></p>
      </div></div>`);
    const S = 21, CX = 400, CY = 290, X = (x) => CX + x * S, Y = (y) => CY - y * S, d = (p) => p.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('');
    const svg = $('[data-sky]');
    svg.innerHTML = `<rect width="720" height="560" fill="#0b0c10"/><g data-rays></g><path data-true fill="none" stroke="#8d92a0" stroke-width="2" stroke-dasharray="4 8"/><path data-ray fill="none" stroke="#ffc46b" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><g data-dots fill="#ffc46b"></g>
      <circle cx="${CX}" cy="${CY}" r="${3 * S}" fill="none" stroke="#ffc46b" stroke-width="1.5" stroke-dasharray="4 6" opacity=".8"/><circle cx="${CX}" cy="${CY}" r="${2 * S}" fill="#000" stroke="#fff" stroke-width="2"/>
      <g fill="#d6d9e2" font-size="17" stroke="#0b0c10" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><text x="${CX}" y="${CY + 6}" text-anchor="middle" fill="#fff" font-size="15" class="bh-n">nothing out</text><text x="${CX}" y="${CY + 3 * S + 28}" text-anchor="middle" class="bh-l">light can circle here</text><text x="20" y="534">Light comes in from the left</text></g><circle data-photon r="7" fill="#fff"/>`;
    const photon = $('[data-photon]'); let last = '';
    const draw = (first) => {
      const b = +$('#bh-b').value, rough = $('[data-rough]').checked, fan = $('[data-fan]').checked, good = path(b, .004), shown = rough ? path(b, .22, true) : good; $('#bh-b-o').textContent = b.toFixed(2).replace(/\.?0+$/, '');
      $('[data-ray]').setAttribute('d', d(shown.pts)); $('[data-true]').setAttribute('d', rough ? d(good.pts) : ''); $('[data-dots]').innerHTML = rough ? shown.pts.map((p) => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="5"/>`).join('') : '';
      if (fan !== !!$('[data-rays]').childElementCount) $('[data-rays]').innerHTML = fan ? [-11, -9.5, -8, -7, -6.2, -5.6, -5.25, -4.8, -4, -3, -2, 2, 3, 4, 4.8, 5.25, 5.6, 6.2, 7, 8, 9.5, 11].map((q) => { const r = path(Math.abs(q), .012); return `<path d="${d(r.pts.map(([x, y]) => [x, y * Math.sign(q)]))}" fill="none" stroke="${r.fell ? '#e5564a' : '#5f86c9'}" stroke-width="1.6"/>`; }).join('') : '';
      const loops = good.turn / 360; $('[data-turn]').innerHTML = good.fell ? 'Falls in' : `${Math.round(good.turn)}°<small>turned</small>`;
      $('[data-say]').textContent = good.fell ? `Aimed closer than ${CRIT.toFixed(2)}, light never comes back.` : loops > 1 ? 'It goes all the way around the black hole, then leaves.' : loops > .5 ? 'It goes more than half way around, then leaves.' : good.turn > 60 ? 'A strong bend. A little closer and it is caught.' : 'It bends and carries on.';
      $('[data-note]').textContent = rough ? 'Big steps drift away from the true path, the dashed line. Small steps cost more work. Every simulation has to make that choice.' : fan ? 'The rays drawn in red fall in. Together they make the shadow you see in pictures of black holes.' : 'Distances are counted in masses of the black hole: its edge is at 2, and the ring where light can circle is at 3.';
      const pts = shown.pts, key = `${b}${rough}`; if (key === last && !first) return; last = key; const out = pts.findIndex((q, i) => i > 9 && (q[0] > 14 || q[0] < -18 || Math.abs(q[1]) > 12.4)), end = () => { const p = pts[out < 0 ? pts.length - 1 : out]; photon.setAttribute('transform', `translate(${X(p[0])} ${Y(p[1])})`); photon.style.opacity = shown.fell ? 0 : 1; };
      if (!first || !motion) { end(); return; } photon.style.opacity = 1; tween(0, pts.length - 1, 1800, (v) => { if (key !== last) return; const p = pts[Math.max(0, Math.round(v))]; photon.setAttribute('transform', `translate(${X(p[0])} ${Y(p[1])})`); if (v >= pts.length - 1) end(); }, (t) => t);
    };
    bindSliders(() => draw()); $$('.dm-check input').forEach((i) => i.addEventListener('change', () => draw()));
    $('[data-near]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; const i = $('#bh-b'); i.value = b.dataset.b; i.style.setProperty('--p', `${((i.value - i.min) / (i.max - i.min)) * 100}%`); draw(true); });
    draw(true);
  };
})();
