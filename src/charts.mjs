// Result charts for the project pages, drawn as HTML and inline SVG in the page's own colours.
// Every value comes from the project's own data files. Plain words only: no dashes in visible text.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const tip = (t) => ` data-tip="${esc(t)}"`;

// one row per thing, a dot on a shared scale, the value beside it
export const dots = ({ min = 0, max = 100, unit = '%', floor, rows }) => {
  const at = (v) => (((v - min) / (max - min)) * 100).toFixed(2);
  return `<div class="ch-dots">${rows.map(([name, note, v, strong]) => `<div class="ch-row${strong ? ' strong' : ''}"${tip(`${name}: ${v}${unit}`)}><p>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</p><div class="ch-line"><i style="--v:${at(v)}%"></i></div><b>${v}${unit}</b></div>`).join('')}
    <div class="ch-row ch-scale" aria-hidden="true"><p></p><div><span>${floor || `${min}${unit}`}</span><span>${max}${unit}</span></div><b></b></div></div>`;
};

// bars from zero
export const bars = ({ max, unit = '', rows }) => `<div class="ch-dots ch-bars">${rows.map(([name, note, v, strong]) => `<div class="ch-row${strong ? ' strong' : ''}"${tip(`${name}: ${v}${unit}`)}><p>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</p><div class="ch-bar"><i style="--v:${((v / max) * 100).toFixed(2)}%"></i></div><b>${v}${unit}</b></div>`).join('')}</div>`;

// one bar cut into parts that add up to a whole
export const parts = (list) => `<div class="ch-parts">${list.map(([name, v], i) => `<div class="p${i}" style="--v:${v}"${tip(`${name}: ${v}%`)}><b>${v}%</b><span>${esc(name)}</span></div>`).join('')}</div>`;

// a table shaded by value: darker is higher
export const heat = ({ corner, cols, rows, lo, hi, unit = '%' }) => `<div class="ch-scroll"><table class="ch-heat"><thead><tr><th scope="col">${esc(corner)}</th>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(([name, note, ...v]) => `<tr><th scope="row">${esc(name)}<small>${esc(note)}</small></th>${v.map((x, i) => `<td style="--k:${Math.round(Math.max(0, Math.min(1, (x - lo) / (hi - lo))) * 88 + 8)}%"${tip(`${name}, ${cols[i].toLowerCase()}: ${x}${unit}`)}>${x}${unit}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// lines over a number axis. Drawn twice, wide and narrow, so the words keep their size on a phone.
export const lines = (o) => ['wide', 'slim'].map((k) => plot(o, k)).join('');
function plot({ series, xt, yt, x0 = 0, x1, y0, y1, xs, ys, xname, unit = '%', sayX = (x) => x, dot = 5, right = 190, left = 52, ends = true, every = 1 }, kind) {
  const wide = kind === 'wide', W = wide ? 1000 : 360, H = wide ? 400 : 330, L = left, R = wide ? right : 20, T = wide ? 16 : 54, B = 56;
  const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => T + ((y1 - y) / (y1 - y0)) * (H - T - B);
  const grid = ys.map((y) => `<path class="ch-grid" d="M${L} ${Y(y).toFixed(1)}H${W - R}"/><text class="ch-ax" x="${L - 10}" y="${(Y(y) + 5).toFixed(1)}" text-anchor="end">${y}${unit}</text>`).join('')
    + (wide ? xs : xs.filter((_, i) => i % 2 === 0)).map((x) => `<text class="ch-ax" x="${X(x).toFixed(1)}" y="${H - B + 24}" text-anchor="middle">${sayX(x)}</text>`).join('')
    + `<text class="ch-ax" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${esc(xname)}</text>`;
  const body = series.map((s, i) => {
    const pts = s.pts.map(([x, y]) => [X(x), Y(y), x, y]), last = pts[pts.length - 1];
    return `<g class="ch-s${s.strong ? ' strong' : ''}"><path class="ch-path" d="M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}" pathLength="1"/>${pts.filter((_, i) => i % every === 0).map((p) => `${dot ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${dot}"/>` : ''}<circle class="hit" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="15"${tip(`${s.name}: ${p[3]}${unit} at ${sayX(p[2])} ${xt}`)}/>`).join('')}`
      + (wide ? `<text class="ch-name" x="${last[0] + 16}" y="${last[1] + 5 + (s.dy || 0)}">${ends ? esc(s.name) : ''}</text>` : `<circle cx="${L + 6}" cy="${12 + i * 22}" r="6"/><text class="ch-name" x="${L + 20}" y="${17 + i * 22}">${esc(s.name)}</text>`) + '</g>';
  }).join('');
  return `<svg class="ch-svg ${kind}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(yt)}">${grid}${body}</svg>`;
}

const table = ([head, ...rows]) => `<details class="ch-table"><summary>See the numbers</summary><div class="ch-scroll"><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;
export const chart = ({ title, sub, body, data }) => `<figure class="chart" data-chart><h4>${esc(title)}</h4>${sub ? `<p>${esc(sub)}</p>` : ''}${body}${data ? table(data) : ''}</figure>`;

/* ------------------------------------------------------------ driver index: fall 2026 results */
const SEC = [3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180];
const ALONE = [75.5, 76.8, 77.1, 77.6, 78.9, 80, 81.7, 82.4, 84.7, 86.3, 88], CUES = [79.7, 80.8, 82.6, 83.4, 85.2, 86.8, 88, 89.2, 90.8, 91.8, 92.1];
const zip = (a, b) => a.map((x, i) => [x, b[i]]);
const driver = [
  chart({ title: 'Which version judges drivers best', sub: 'Balanced accuracy on real drivers it had never seen. Guessing gives 50%.',
    body: dots({ min: 50, floor: '50%, guessing', rows: [['Formula alone', 'watches for 60 seconds', 82.4], ['Formula with four more cues', '60 seconds, no memory', 88.8], ['Formula, cues and memory', '60 seconds, remembers five minutes', 90.2, 1], ['PPO agent', 'newest model, 31 seconds on average', 86.4, 1]] }) }),
  chart({ title: 'It works on every driver, not only on average', sub: 'Each driver was scored by a version that had never seen them. From the fall 2026 report.',
    body: dots({ min: 50, floor: '50%, guessing', rows: [['Driver 1', '', 83.3], ['Driver 2', '', 91], ['Driver 3', '', 93.7], ['Driver 4', '', 93.9], ['Driver 5', '', 90.5], ['Driver 6', '', 84.8]].map((r) => [...r, 1]) }) }),
  chart({ title: 'The longer it watches, the more often it is right', sub: 'Most of what it learns comes in the first minute. From the fall 2026 report.',
    body: lines({ xt: 'seconds', yt: 'Balanced accuracy against seconds watched, for the formula alone and with four more cues', xname: 'Seconds watched', x0: 0, x1: 180, y0: 70, y1: 95, ys: [70, 75, 80, 85, 90, 95], xs: [0, 30, 60, 90, 120, 150, 180], series: [{ name: 'With more cues', pts: zip(SEC, CUES), strong: 1 }, { name: 'Formula alone', pts: zip(SEC, ALONE) }] }),
    data: [['Seconds watched', 'Formula alone', 'With more cues'], ...SEC.map((s, i) => [s, `${ALONE[i]}%`, `${CUES[i]}%`])] }),
  chart({ title: 'Letting the agent choose when to stop beats a fixed time', sub: 'Both watched for about the same number of seconds on average.',
    body: dots({ min: 50, floor: '50%, guessing', rows: [['Real drivers, agent decides', '31 seconds on average', 86.4, 1], ['Real drivers, fixed time', '30 seconds', 77.7], ['Simulated roads, agent decides', '21 seconds on average', 94.1, 1], ['Simulated roads, fixed time', '21 seconds', 91.5]] }) }),
];
const driverRoads = chart({ title: 'The complete model on other kinds of road', sub: 'Balanced accuracy, and how long it watched each driver on average. Guessing gives 50%.',
  body: dots({ min: 50, floor: '50%, guessing', rows: [['Simulated roads, new drivers', '89 seconds', 96, 1], ['German motorways', 'rule broken later, 7 seconds', 92.2, 1], ['Delhi and Noida, India', 'rule broken later, 8 seconds', 81.6, 1]] }) });
const driverSpring = chart({ title: 'A few aggressive drivers change everyone', sub: 'Average score of the normal drivers on the same simulated road, from 0 to 100.',
  body: bars({ max: 50, rows: [['No aggressive drivers', '', 26.3], ['5% aggressive drivers', '', 33.1, 1]] }) });
const driverWhy = chart({ title: 'Why one driver scored higher on the aggressive trip', sub: 'The same person drove twice: 30.3 driving normally, 42.8 driving aggressively. This is where the difference came from.',
  body: parts([['Following closer', 67], ['Driving faster', 25], ['Acceleration and lane', 8]]) });
const driverNoise = chart({ title: 'What happens when the sensors lie', sub: 'How often the score keeps the same label, for nine kinds of sensor error. Paler means more labels changed.',
  body: heat({ corner: 'Kind of error', cols: ['Half', 'Normal', 'Double', 'Four times'], lo: 68, hi: 97, rows: [
    ['Random noise', 'readings jump around', 94, 93, 88, 75], ['Bias', 'always off by the same amount', 92, 91, 82, 70], ['Drift', 'the error grows with time', 94, 93, 89, 79], ['Slow noise', 'errors that last a while', 94, 93, 89, 80],
    ['Scale error', 'off by a percentage', 91, 90, 85, 74], ['Spikes', 'sudden wrong values', 94, 93, 91, 88], ['Rounding', 'coarse steps', 91, 91, 96, 88], ['Dropout', 'readings go missing', 95, 95, 95, 95], ['Delay', 'readings arrive late', 94, 94, 93, 92]] }) });

/* ------------------------------------------------------------ edge LLM */
const edge = chart({ title: 'Reading the right passage matters more than the size of the model', sub: '60 questions with known answers, 20 in each language.',
  body: bars({ max: 100, unit: '%', rows: [['Qwen2.5 7B', 'on the laptop, with the passages', 98.3, 1], ['Qwen2.5 3B', 'on the laptop, with the passages', 95, 1], ['GPT-4o-mini', 'in the cloud, with the passages', 96.7], ['GPT-4o-mini', 'in the cloud, question only', 10]] }) });

/* ------------------------------------------------------------ Unknown Dataset Solver */
const automl = chart({ title: 'Where it gained most: tables with useless columns', sub: 'How well the groups it found match the real ones. 1 is perfect. Ours against K means.',
  body: bars({ max: 1, rows: [['Iris, ours', '', 0.904, 1], ['Iris, K means', '', 0.62], ['Handwritten digits, ours', '', 0.593, 1], ['Handwritten digits, K means', '', 0.468], ['Six useless columns, ours', '', 0.998, 1], ['Six useless columns, K means', '', 0.318], ['Stretched groups, ours', '', 1, 1], ['Stretched groups, K means', '', 0.616]] }) });

const driverParts = chart({ title: 'What the score is made of', sub: 'How much each signal can add. The gap to the car ahead counts the most.', body: parts([['Gap to the car ahead', 40], ['Speed', 35], ['Acceleration', 15], ['Position in the lane', 10]]) });
const soc = chart({ title: 'What the risk level is made of', sub: 'Security risk level, 0 to 100.', body: parts([['How unusual it is', 40], ['How severe', 30], ['What the firewall did', 20], ['Kind of attack', 10]]) });

/* ------------------------------------------------------------ leak and fire detectors: textbook curves, calculated here */
const bell = (x, m) => Math.exp(-((x - m) ** 2) / 2);
const above = (x) => { const t = 1 / (1 + .2316419 * Math.abs(x)), q = .3989423 * Math.exp(-x * x / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? q : 1 - q; }; // share of a bell curve that lies over x
const bells = (wide) => {
  const W = wide ? 1000 : 360, H = wide ? 360 : 300, B = 52, T = 58, a = -3.2, b = 5.6, m = 2.4, cut = 1.35, X = (x) => 14 + ((x - a) / (b - a)) * (W - 28), Y = (y) => H - B - y * (H - B - T);
  const area = (c, x0, x1) => { const p = []; for (let x = x0; x <= x1 + 1e-6; x += .08) p.push(`${X(x).toFixed(1)} ${Y(bell(x, c)).toFixed(1)}`); return `M${X(x0).toFixed(1)} ${Y(0)}L${p.join('L')}L${X(x1).toFixed(1)} ${Y(0)}Z`; }, curve = (c) => area(c, a, b).replace(/^M[^L]*L/, 'M').replace(/L[^L]*Z$/, '');
  return `<svg class="ch-svg ${wide ? 'wide' : 'slim'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Two overlapping bell curves, normal readings and readings during an event, cut by one limit">
    <path class="be-n" d="${area(0, a, b)}"/><path class="be-e" d="${area(m, a, b)}"/><path class="be-fa" d="${area(0, cut, b)}"${tip(`False alarms: ${(above(cut) * 100).toFixed(0)}% of normal readings are over this limit`)}/><path class="be-miss" d="${area(m, a, cut)}"${tip(`Missed: ${((1 - above(cut - m)) * 100).toFixed(0)}% of the readings during an event are under this limit`)}/>
    <path class="be-l" d="${curve(0)}"/><path class="be-l strong" d="${curve(m)}"/><path class="be-cut" d="M${X(cut)} ${wide ? 34 : 44}V${Y(0)}"/><path class="ch-grid" d="M14 ${Y(0)}H${W - 14}"/>
    <text class="ch-name" x="${X(cut)}" y="${wide ? 24 : 34}" text-anchor="middle">Limit</text>
    ${wide ? `<text class="ch-name" x="${X(-.95)}" y="${Y(.86)}" text-anchor="end">Normal readings</text><text class="ch-name" x="${X(m + .95)}" y="${Y(.86)}">Readings during an event</text>` : `<text class="ch-name" x="14" y="${Y(1) - 8}">Normal</text><text class="ch-name" x="${W - 14}" y="${Y(1) - 8}" text-anchor="end">During an event</text>`}
    <text class="ch-ax" x="${W / 2}" y="${H - 8}" text-anchor="middle">Sensor reading, low to high</text></svg>`;
};
const swatch = (list) => `<p class="ch-key">${list.map(([c, t]) => `<span><i class="${c}"></i>${esc(t)}</span>`).join('')}</p>`;
const fairBell = chart({ title: 'Every limit makes two kinds of mistakes', sub: 'Calculated curves that show the principle, not measurements from the builds.', body: bells(1) + bells(0) + swatch([['k-fa', 'False alarm: a normal reading over the limit'], ['k-miss', 'Missed: a real event under the limit']]) });
const ROC = [.1, .5, 1, 2, 4, 7, 10, 15, 20], limitFor = (fa) => { let lo = -5, hi = 6; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; above(m) > fa / 100 ? (lo = m) : (hi = m); } return lo; };
const caught = (n) => ROC.map((fa) => [fa, +(above(limitFor(fa) - 2 * Math.sqrt(n)) * 100).toFixed(1)]);
const fairRoc = chart({ title: 'Averaging four readings catches far more events', sub: 'Calculated for an event twice as strong as the noise. At the same number of false alarms, the average sees almost every event.',
  body: lines({ xt: 'false alarms', yt: 'Share of events caught against share of false alarms, for one reading and for the mean of four', xname: 'Normal readings that ring by mistake', x0: 0, x1: 20, y0: 0, y1: 100, ys: [0, 25, 50, 75, 100], xs: [0, 5, 10, 15, 20], sayX: (x) => `${x}%`, series: [{ name: 'Mean of four', pts: caught(4), strong: 1 }, { name: 'One reading', pts: caught(1) }] }),
  data: [['False alarms', 'One reading', 'Mean of four'], ...ROC.map((f, i) => [`${f}%`, `${caught(1)[i][1]}%`, `${caught(4)[i][1]}%`])] });

/* ------------------------------------------------------------ gantry: read from the vector plot of the rig logs in the final report, every 0.05 s */
const every = (v, dt, x0 = 0) => v.map((y, i) => [+(x0 + i * dt).toFixed(3), y]);
const RIG_P = [0, 3.1, 9.3, 15.4, 18.8, 18.3, 14, 6.9, -.8, -8.1, -12.6, -13.6, -12, -8.6, -4.8, -1.6, .1, .2, -1.1, -3, -5, -6.3, -6.9, -6.5, -5.5, -3.8, -1.7, .5, 2.7, 4.5, 5.7, 6.1, 5.5, 4.2, 2.6, .9, -.7, -2.1, -3.3, -4, -4.3, -3.9, -3.1, -1.9, -.6, .7, 2, 3.3, 3.9, 4.2, 3.8, 3.1, 2.1, .9, -.4, -1.6, -2.4, -3, -3.2, -3, -2.4];
const RIG_L = [.4, 3.9, 10.6, 13.2, 11, 11.7, 8.8, 6.5, 4.8, 1.4, -.2, -2.4, -4.1, -5, -6.2, -6.5, -6.6, -6.4, -5.9, -5.4, -4.7, -4, -3.2, -2.5, -1.8, -1.1, -.2, .5, 1, 1.4, 1.6, 1.5, 1.5, 1.5, 1.3, 1.1, .8, .5, .1, -.2, -.4, -.5, -.5, -.3, -.1, .1, .3, .4, .5, .5, .5, .4, .3, .2, 0, 0, 0, 0, .1, .1, .1];
const SIM_L = [.1, 1.4, 5.8, 11.1, 12.2, 10.9, 9.6, 7.4, 4.9, 2.4, -.1, -2.4, -4.2, -5.7, -6.6, -7.2, -7.4, -7.2, -6.8, -6.1, -5.4, -4.5, -3.6, -2.7, -1.8, -.9, -.1, .8, 1.5, 1.7, 1.8, 1.8, 1.6, 1.4, 1.1, .7, .2, -.2, -.7, -1.1, -1.2, -1.2, -1.1, -.9, -.6, -.3, .1, .4, .8, 1, 1.1, 1, .9, .6, .3, -.1, -.4, -.7, -.9, -1, -1];
const swing = { xt: 'seconds', xname: 'Seconds after the cart starts', x0: 0, x1: 3, y0: -20, y1: 20, ys: [-20, -10, 0, 10, 20], xs: [0, .5, 1, 1.5, 2, 2.5, 3], unit: '°', dot: 0, every: 4 };
const gantry = chart({ title: 'The same 30 cm move, two controllers', sub: 'Angle of the load, measured on the rig. With the first one it still swings after three seconds. With the second it stays within 3 degrees after 1.1 seconds.',
    body: lines({ ...swing, right: 150, yt: 'Angle of the load against time for a proportional and a lag lead controller', series: [{ name: 'Lag lead', pts: every(RIG_L, .05), strong: 1, dy: -4 }, { name: 'Proportional', pts: every(RIG_P, .05), dy: 8 }] }) })
  + chart({ title: 'The simulation said the same before we built it', sub: 'The lag lead controller again: what the model predicted and what the rig did.',
    body: lines({ ...swing, right: 150, yt: 'Angle of the load against time, simulated and measured', series: [{ name: 'On the rig', pts: every(RIG_L, .05), strong: 1, dy: -6 }, { name: 'Simulated', pts: every(SIM_L, .05), dy: 12 }] }) });

/* ------------------------------------------------------------ Fourier: pulses calculated as in task 1, spectra measured from the four audio files on this page */
const T1 = Array.from({ length: 121 }, (_, i) => +(-3 + i * .05).toFixed(2));
const pulse = chart({ title: 'A sharp edge in frequency rings in time', sub: 'Two pulses that use the same band of frequencies, up to 2 Hz. One band stops suddenly, the other fades out.',
  body: lines({ xt: 'seconds', yt: 'Two pulses against time: one rings, one is a clean bump', xname: 'Time, seconds', x0: -3, x1: 3, y0: -1, y1: 4, ys: [-1, 0, 1, 2, 3, 4], xs: [-3, -2, -1, 0, 1, 2, 3], unit: '', dot: 0, every: 10, right: 40, ends: false, series: [{ name: 'Stops suddenly', pts: T1.map((t) => [t, +(t ? Math.sin(4 * Math.PI * t) / (Math.PI * t) : 4).toFixed(3)]) }, { name: 'Fades out', pts: T1.map((t) => [t, +(1.2533 * Math.exp(-(Math.PI ** 2) * t * t / 2)).toFixed(3)]), strong: 1 }] }) + swatch([['k-plain', 'Band stops suddenly: the pulse rings for a long time'], ['k-strong', 'Band fades out: one clean bump']]) });
const kHz = (x) => `${x} kHz`;
const VOICE = [-11.4, -4.2, -8.9, -17.3, -18.8, -18.2, -19.3, -14.8, -15.3, -27.1, -28.5, -23.5, -21.3, -19.9, -26.5, -28.2, -26.8, -27, -25.9, -24.8, -25.4, -26.2, -28.3, -31.9, -27.4, -25.9, -25.7, -26.3, -27.9, -27, -28.1, -29.1, -27.5, -26.4, -25.8, -23.9, -21.2, -23.6, -25.7, -24.3], CLEAN = [-11.4, -4.2, -8.9, -17.3, -18.8, -18.2, -19.3, -14.8, -15.3, -27.1, -28.5, -23.5, -21.3, -19.9, -26.5, -28.2, -28.1, -41.6, -80.1, -84.7, -84.9, -84.8, -84.8, -84.9, -84.8, -85, -85, -84.8, -84.9, -84.7, -85, -84.8, -84.9, -84.9, -84.9, -84.8, -85, -84.8, -85, -85];
const AT8 = [-22.1, -8.4, -3.5, -5.1, -9.8, -8.2, -15.5, -20.2, -18.8, -18.9, -16.1, -22.5, -18.9, -19.7, -15.5, -14.2, -13.4, -18.6, -25.1, -31, -32.3, -26.6, -24.3, -22.7, -21.3, -21.3, -18.6, -21.7, -25, -28.6, -27.5, -29, -27.6, -28.6, -38.8, -55.3, -78.3], AT5 = [-22, -8.5, -3.4, -5.2, -9.8, -8.1, -15.6, -20.2, -18.7, -18.9, -16.1, -22.4, -18.9, -19.6, -15.6, -14, -13.4, -17.7, -23.5, -25.9, -26.9, -23, -19.8, -17.7, -18.6, -31.5, -46.1, -52.5, -58.2, -63.9, -66.1, -64.8, -61.3, -57.2, -58.7, -61.8, -66.2];
const loud = { yt: 'Loudness against frequency', y0: -90, y1: 0, ys: [-80, -60, -40, -20, 0], unit: ' dB', dot: 0, sayX: kHz, left: 70 };
const voice = chart({ title: 'The filter keeps the voice and drops the hiss', sub: 'My voice before and after. The cut is at 3.4 kHz, where the voice has almost ended. Higher on the chart is louder.',
    body: lines({ ...loud, xt: '', xname: 'Frequency', x0: 0, x1: 8, xs: [0, 1, 2, 3, 4, 5, 6, 7, 8], every: 3, series: [{ name: 'Recording', pts: every(VOICE, .2, .1) }, { name: 'After the filter', pts: every(CLEAN, .2, .1), strong: 1 }] }) })
  + chart({ title: 'Too few samples, and the top of the voice is lost', sub: 'The filtered voice, rebuilt from samples. At 5,000 a second everything over 2.5 kHz disappears, and part of it comes back at the wrong pitch, just under that point.',
    body: lines({ ...loud, xt: '', xname: 'Frequency', x0: 0, x1: 3.7, xs: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], every: 3, right: 200, series: [{ name: '8,000 a second', pts: every(AT8, .1, .05).slice(0, 36), strong: 1 }, { name: '5,000 a second', pts: every(AT5, .1, .05).slice(0, 36) }] }) });

/* ------------------------------------------------------------ ARM and RISC-V: the numbers of our report */
const armAttack = chart({ title: 'Share of attacks each design stops', sub: 'From our report, for the four kinds of attack we compared.',
  body: bars({ max: 100, unit: '%', rows: [['Stealing keys by timing', 'ARM TrustZone', 90], ['', 'RISC-V Keystone', 80, 1], ['Buffer overflow', 'ARM TrustZone', 85], ['', 'RISC-V Keystone', 75, 1], ['A device reading memory', 'ARM TrustZone', 95], ['', 'RISC-V Keystone', 88, 1], ['Gaining admin rights', 'ARM TrustZone', 80], ['', 'RISC-V Keystone', 85, 1]] }) });
const armCode = chart({ title: 'Code you have to trust', sub: 'Lines of code that must be free of mistakes for the secure part to stay secure. Drawn to scale.',
  body: `<div class="ch-scale-sq"><div><i style="--s:100%"></i><p><b>2,000,000 lines</b>ARM TrustZone, with its secure operating system</p></div><div class="strong"><i style="--s:5%"></i><p><b>5,000 lines</b>RISC-V Keystone, only a small monitor</p></div></div>` });

/* ------------------------------------------------------------ driver index: the 785 cars of the NGSIM recording */
const driverHist = chart({ title: 'Real traffic is mostly calm', sub: 'How many cars got each score, out of 785 recorded on a US freeway. Each one is compared with the cars around it, and a high score stands out.',
  body: bars({ max: 442, unit: '', rows: [['0 to 5', '', 14], ['5 to 10', '', 256], ['10 to 15', '', 442, 1], ['15 to 20', '', 70], ['Over 20', '', 2]] }) });

export const charts = { gantry, pulse, voice, armAttack, armCode, driverHist,  fairBell, fairRoc, driverParts, soc, driver: driver.join(''), driverSpring, driverRoads, driverWhy, driverNoise, edge, automl };
