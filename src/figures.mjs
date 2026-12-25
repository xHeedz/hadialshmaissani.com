// Pictures that sit next to the text on a project page. Same style as diagrams.mjs, drawn by the build.
// Plain words only: no dashes in visible text.
import { node, wire, label, svg, row } from './diagrams.mjs';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const txt = (x, y, t, cls = 'dg-s', a = 'middle') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;

/* ------------------------------------------------------------ Smart Lab: which part sits on which pin of the Pi */
const wiring = () => {
  const px = (pin) => 170 + Math.floor((pin - 1) / 2) * 34, used = { 11: 'Button', 12: 'Echo', 13: 'Trigger', 15: 'DHT11', 16: 'Buzzer', 19: 'Blue', 21: 'Green', 23: 'Red', 24: 'Vent' };
  const pins = range(40).map((i) => { const p = i + 1, top = p % 2 === 0, on = used[p]; return `<g class="fg-pin${on ? ' on' : ''}"><rect x="${px(p) - 13}" y="${top ? 176 : 212}" width="26" height="26" rx="6"/>${on ? txt(px(p), top ? 194 : 230, p, 'fg-n') : ''}</g>`; }).join('');
  const w = (d, i) => `<path class="dg-w" d="${d}" pathLength="1" style="--w:${i}"/>`;
  return svg(980, 420, [
    '<rect class="fg-board" x="140" y="150" width="700" height="114" rx="18"/>', pins, txt(860, 213, 'Raspberry Pi 4', 'dg-t', 'start'),
    node(170, 14, 240, 78, 'Distance sensor', ['trigger 13, echo 12']), node(450, 14, 190, 78, 'Buzzer', ['pin 16']), node(690, 14, 210, 78, 'Vent motor', ['pin 24']),
    node(30, 330, 200, 78, 'Push button', ['pin 11']), node(280, 330, 256, 78, 'Temperature, humidity', ['DHT11, pin 15']), node(580, 330, 250, 78, 'Colour light', ['pins 19, 21 and 23']),
    w('M340 176V92', 0), w('M374 212H391V92', 1), w('M408 176V122H545V92', 2), w('M544 176V138H795V92', 3),
    w('M340 238V290H130V330', 4), w('M408 238V330', 5), w('M476 238V306H630V330', 6), w('M510 238V294H705V330', 7), w('M544 238V282H780V330', 8),
  ].join(''), 'The nine pins of the Raspberry Pi that the Smart Lab uses, and the part on each one');
};
const alarms = () => {
  const bar = (y, name, unit, lo, hi, a, b) => { const X = (v) => 250 + ((v - lo) / (hi - lo)) * 690; return `${txt(8, y + 26, name, 'dg-t', 'start')}<rect class="fg-ok" x="250" y="${y}" width="${X(a) - 252}" height="40" rx="8"/><rect class="fg-warn" x="${X(a)}" y="${y}" width="${X(b) - X(a) - 2}" height="40" rx="8"/><rect class="fg-bad" x="${X(b)}" y="${y}" width="${940 - X(b)}" height="40" rx="8"/>${txt(X(a), y + 64, `${a}${unit}`)}${txt(X(b), y + 64, `${b}${unit}`)}`; };
  return svg(960, 250, [txt(262, 20, 'Green: safe', 'dg-s', 'start'), txt(700, 20, 'Yellow: warning', 'dg-s'), txt(940, 20, 'Red and buzzer', 'dg-s', 'end'), bar(40, 'Temperature', ' °C', 15, 40, 30, 35), bar(136, 'Humidity', '%', 30, 95, 70, 80)].join(''), 'Temperature turns yellow at 30 degrees and red at 35. Humidity turns yellow at 70 percent and red at 80.');
};

/* ------------------------------------------------------------ Digital Safe */
const safeParts = () => row([['12 keys', ['pressed one at a', 'time, or together']], ['Key encoder', ['turns the press', 'into one number']], ['Lock', ['remembers four', 'digits, compares']], ['Display driver', ['lights the right', 'segments']], ['Digit', ['0 to 9, E, r', 'or nothing'], 'dg-end']], 'From the keys to the digit: encoder, lock, display driver, display');
const safeStates = () => {
  const s = (x, t, l, c = '') => node(x, 96, 150, 84, t, [l], c);
  return svg(980, 316, [
    s(8, 'Waiting', 'no digits yet'), s(214, 'One digit', 'kept'), s(420, 'Two digits', 'kept'), s(626, 'Three digits', 'kept'), node(826, 96, 146, 84, 'Compare', ['on the fourth'], 'dg-end'),
    ...[160, 366, 572, 778].map((x, i) => wire(`M${x} 138H${x + (i === 3 ? 43 : 49)}`, '', i)),
    ...[187, 393, 599].map((x) => label(x, 78, 'new key')),
    wire('M899 94V42H83V91', 'dg-fb', 4), label(490, 32, 'right code: the lock flips, open or closed'),
    wire('M899 182V250H83V185', 'dg-fb', 5), label(490, 278, 'wrong code: the error light turns on, until the next first digit'),
  ].join(''), 'The states of the lock: four digits are collected, then compared. A right code flips the lock, a wrong one turns on the error.');
};
const safeTests = () => {
  const c = 30, x0 = 60, y0 = 36, K = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  const cells = range(12).map((r) => range(r + 1).map((k) => `<rect class="${r === k ? 'fg-one' : 'fg-two'}" x="${x0 + k * c}" y="${y0 + r * c}" width="${c - 3}" height="${c - 3}" rx="6"/>`).join('')).join('');
  const L = (y, cls, n, t) => `<rect class="${cls}" x="520" y="${y}" width="27" height="27" rx="6"/>${txt(566, y + 20, n, 'dg-t', 'start')}${txt(610, y + 20, t, 'dg-s', 'start')}`;
  return svg(980, 430, [
    cells, K.map((k, i) => txt(x0 - 12, y0 + i * c + 19, k, 'dg-s', 'end') + txt(x0 + i * c + 13, y0 + 12 * c + 18, k)).join(''),
    L(70, 'fg-one', 12, 'one key on its own'), L(118, 'fg-two', 66, 'two keys together, every pair'), L(166, 'fg-none', 10, 'three or four keys together'), L(214, 'fg-none', 1, 'all twelve keys at once'), L(262, 'fg-none', 1, 'no key at all'),
    txt(520, 338, '90 checks', 'fg-big', 'start'), txt(520, 368, 'run and marked by the test itself', 'dg-s', 'start'),
  ].join(''), 'Every key alone and every pair of keys was tested: 12 single presses, 66 pairs, 10 presses of three or four keys, all twelve at once and none. 90 checks in all.');
};

/* ------------------------------------------------------------ dual issue CPU: the first test program, read from the simulation file (cycles 4 to 11, execute stage) */
const cpuTrace = () => {
  const C = [['x1 = 5', 'x2 = 10', 'two at once'], ['x3 = x1 + x2', '', 'the next one', 'needs x3'], ['store x3', '', 'one memory', 'port'], ['load x4', '', 'the next one', 'needs x4'], ['', '', 'waits for', 'the load'], ['x5 = x4 + 1', '', 'the next one', 'needs x5'], ['branch?', '', 'branches', 'go alone'], ['x6 = x5 - x1'.replace('-', '−'), '', 'nothing left', 'to pair']];
  const w = 108, X = (i) => 90 + i * 112, box = (i, y, t) => `<rect class="${t ? 'fg-one' : 'fg-none'}" x="${X(i)}" y="${y}" width="${w}" height="62" rx="10"/>${t ? txt(X(i) + w / 2, y + 37, t, 'fg-on') : ''}`;
  return svg(990, 290, [txt(8, 72, 'Lane A', 'dg-t', 'start'), txt(8, 144, 'Lane B', 'dg-t', 'start'), ...C.map((c, i) => [txt(X(i) + w / 2, 20, `Cycle ${i + 1}`), box(i, 36, c[0]), box(i, 108, c[1]), txt(X(i) + w / 2, 204, c[2]), c[3] ? txt(X(i) + w / 2, 226, c[3]) : ''].join('')), txt(90, 270, 'Why the second lane stays empty is written under each cycle', 'dg-s', 'start')].join(''), 'The execute stage over eight clock cycles. Two instructions run together in the first cycle, then dependencies, the single memory port, a load and a branch keep the second lane empty.');
};

/* ------------------------------------------------------------ 8 bit computer */
const busMap = () => {
  const B = (x, y, t, l, up) => node(x, y, 210, 92, t, l) + `<path class="dg-w" d="M${x + 105} ${up ? 112 : 230}V${up ? 146 : 186}" pathLength="1" style="--w:${x / 240}"/>`;
  return svg(980, 340, [
    B(8, 20, 'Program counter', ['which instruction', 'comes next'], 1), B(258, 20, 'Memory address', ['which cell to', 'read or write'], 1), B(508, 20, 'Memory', ['the program and', 'its numbers'], 1), B(758, 20, 'Instruction', ['the one running', 'right now'], 1),
    '<rect class="fg-bus" x="8" y="148" width="960" height="38" rx="19"/>', txt(488, 173, 'One bus, eight wires. One part speaks at a time.', 'fg-buslabel'),
    B(8, 230, 'Register A', ['holds one', 'number'], 0), B(258, 230, 'Adder', ['adds register A', 'and register B'], 0), B(508, 230, 'Register B', ['holds the', 'other number'], 0), B(758, 230, 'Display', ['shows the', 'result'], 0),
  ].join(''), 'The parts of the computer hang on one shared bus of eight wires');
};

/* ------------------------------------------------------------ Homelab */
const machines = () => {
  const box = (x, w, t, s) => `<rect class="fg-frame" x="${x}" y="8" width="${w}" height="330" rx="22"/>${txt(x + 24, 44, t, 'dg-t', 'start')}${txt(x + 24, 68, s, 'dg-s', 'start')}`;
  return svg(980, 348, [
    box(8, 560, 'Rented server', 'always on, open to the internet'), box(720, 252, 'Laptop at home', 'graphics card, no open ports'),
    node(30, 92, 250, 70, 'nginx, then Caddy', ['front door and certificates']), node(296, 92, 250, 70, 'n8n', ['Alfred, my assistant']),
    node(30, 176, 250, 66, 'Vaultwarden', ['passwords']), node(296, 176, 250, 66, 'Nextcloud', ['files and calendar']), node(30, 256, 250, 66, 'Joplin', ['notes and to dos']), node(296, 256, 250, 66, 'Immich', ['photos']),
    node(740, 92, 212, 92, 'Open WebUI', ['private AI chat']), node(740, 230, 212, 92, 'Ollama', ['runs the models']),
    '<path class="fg-tunnel" d="M572 172H716"/>', txt(644, 150, 'WireGuard', 'dg-t'), txt(644, 206, 'encrypted tunnel'), wire('M846 186V225', '', 3),
  ].join(''), 'What ran where: the apps on a rented server, the AI models on a laptop at home, joined by an encrypted WireGuard tunnel');
};

/* ------------------------------------------------------------ Leak localizer */
const leakPipe = () => svg(980, 330, [
  '<path class="fg-ground" d="M8 96H972"/>', txt(16, 84, 'street', 'dg-s', 'start'),
  '<rect class="fg-pipe" x="8" y="186" width="964" height="54" rx="10"/>', txt(956, 270, 'plastic water pipe', 'dg-s', 'end'),
  '<path class="fg-leak" d="M610 240q-10 26 0 44M628 240q0 30 0 52M646 240q10 26 0 44"/><circle class="fg-dot" cx="628" cy="214" r="9"/>', txt(628, 320, 'leak', 'dg-t'),
  ...[36, 62, 88].map((r) => `<path class="fg-wave" d="M${628 - r} ${214 - r * 0.42}q${-r * 0.28} ${r * 0.42} 0 ${r * 0.84}M${628 + r} ${214 - r * 0.42}q${r * 0.28} ${r * 0.42} 0 ${r * 0.84}"/>`),
  node(80, 14, 170, 60, 'Sensor 1'), node(800, 14, 170, 60, 'Sensor 2'),
  wire('M165 76V181', '', 0), wire('M885 76V181', '', 1),
  '<path class="dg-band" d="M165 140V152M165 146H622M622 140V152M634 140V152M634 146H885M885 140V152"/>', txt(394, 134, 'longer way: heard later'), txt(760, 134, 'short way: heard first'),
].join(''), 'Two sensors on a buried pipe. The sound of the leak reaches the nearer one first, and the delay gives the position.');

/* ------------------------------------------------------------ Unknown Dataset Solver */
const budget = () => {
  const X = (s) => 20 + s * 15.4, seg = (a, b, t, cls) => `<rect class="${cls}" x="${X(a)}" y="60" width="${X(b) - X(a) - 3}" height="64" rx="10"/>${txt((X(a) + X(b)) / 2, 98, t, 'fg-seg')}`;
  return svg(980, 214, [
    seg(0, 5, 'Read', 'fg-a1'), seg(5, 10, 'Time test', 'fg-a1'), seg(10, 44, 'Train the models that fit in the time left', 'fg-a2'), seg(44, 56, 'Blend the best', 'fg-a1'), `<rect class="fg-stop" x="${X(56)}" y="60" width="${X(60) - X(56)}" height="64" rx="10"/>`,
    ...[0, 10, 20, 30, 40, 50, 60].map((s) => txt(X(s), 152, `${s} s`)),
    wire(`M${X(14)} 24V55`, '', 1), txt(X(14) + 12, 32, 'first valid answer is already saved', 'dg-s', 'start'), wire(`M${X(56)} 24V55`, '', 2), txt(X(56) - 12, 32, 'stops itself here', 'dg-s', 'end'), txt(490, 194, 'The order is real. The lengths change with every table.'),
  ].join(''), 'How the 60 seconds are spent: read the table, time a few models, train the ones that fit, blend the best, and stop four seconds early');
};

/* ------------------------------------------------------------ Black hole: u'' = 3u^2 - u, with the mass set to 1 */
export const ray = (b, r0 = 26, steps = 5200, h = 0.004) => {
  let u = 1 / r0, phi = Math.asin(Math.min(1, b / r0)), du = Math.sqrt(Math.max(0, 1 / (b * b) - u * u * (1 - 2 * u))); const p = [];
  const f = (x) => 3 * x * x - x;
  for (let i = 0; i < steps; i++) {
    if (i % 8 === 0) p.push([-Math.cos(phi) / u, Math.sin(phi) / u]);
    const k1 = du, l1 = f(u), k2 = du + h / 2 * l1, l2 = f(u + h / 2 * k1), k3 = du + h / 2 * l2, l3 = f(u + h / 2 * k2), k4 = du + h * l3, l4 = f(u + h * k3);
    u += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); du += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); phi += h;
    if (u >= 0.5) { p.push([-Math.cos(phi) / u, Math.sin(phi) / u]); return { p, fell: true }; }
    if (u <= 1 / 40) break;
  }
  return { p, fell: false };
};
const rays = () => {
  const S = 17, X = (x) => 470 + x * S, Y = (y) => 210 - y * S;
  const line = (b, sgn) => { const r = ray(b); return `<path class="${r.fell ? 'fg-fell' : 'fg-ray'}" d="M${r.p.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y * sgn).toFixed(1)}`).join('L')}"/>`; };
  return svg(980, 420, [
    '<clipPath id="bh"><rect width="980" height="420" rx="16"/></clipPath><g clip-path="url(#bh)">', ...[2, 3.6, 4.8, 5.3, 6, 7.4, 9, 11].flatMap((b) => [line(b, 1), line(b, -1)]), '</g>',
    `<circle class="fg-photon" cx="${X(0)}" cy="${Y(0)}" r="${3 * S}"/><circle class="fg-hole" cx="${X(0)}" cy="${Y(0)}" r="${2 * S}"/>`,
    txt(20, 34, 'light comes in from the left', 'dg-s', 'start'),
  ].join(''), 'Rays of light passing a black hole. The far ones bend, and the ones aimed too close fall in.');
};

/* ------------------------------------------------------------ small pictures, one for each lab */
const SEG = { a: 'M12 6h46l-6 6H18z', b: 'M60 8v46l-6-4V14z', c: 'M60 66v46l-6-6V70z', d: 'M12 114h46l-6-6H18z', e: 'M10 66v46l6-6V70z', f: 'M10 8v46l6-4V14z', g: 'M14 60l6-5h30l6 5-6 5H20z' };
const HEX = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
const digit = (n, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-10" width="90" height="140" rx="12" fill="#1d1d1f"/>${Object.entries(SEG).map(([k, d]) => `<path d="${d}" fill="${HEX[n].includes(k) ? '#ff4b3e' : '#3c2320'}"/>`).join('')}</g>`;
const pic = (body) => `<svg class="lab-pic" viewBox="0 0 240 180" aria-hidden="true">${body}</svg>`;
const T = (x, y, t, s = 16, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="600" class="lp-t">${t}</text>`;
const light = (x, y, on) => `<rect x="${x}" y="${y}" width="34" height="92" rx="14" fill="#1d1d1f"/>${['#ff4b3e', '#ffc233', '#34c759'].map((c, i) => `<circle cx="${x + 17}" cy="${y + 18 + i * 28}" r="10" fill="${i === on ? c : '#46464a'}"/>`).join('')}`;
export const labPics = {
  hex: () => pic(['1010', '', ''].map((b) => (b ? [...b].map((v, i) => `<circle cx="34" cy="${36 + i * 36}" r="13" class="${v === '1' ? 'lp-on' : 'lp-off'}"/>${T(34, 41 + i * 36, v, 15)}`).join('') : '')).join('') + '<path class="lp-w" d="M56 36H88M56 72H88M56 108H88M56 144H88M88 36V144M88 90H120"/>' + digit(10, 140, 26, 1.02)),
  adder: () => pic([0, 1, 2].map((i) => `<rect class="lp-box" x="${160 - i * 72}" y="62" width="56" height="56" rx="12"/>${T(188 - i * 72, 96, '+', 26)}<path class="lp-w" d="M${176 - i * 72} 34V62M${200 - i * 72} 34V62M${188 - i * 72} 118V146"/>`).join('') + '<path class="lp-w" d="M160 90H144M88 90H72M16 90H2"/>' + T(120, 24, 'carry moves left', 15) + T(120, 170, 'sum', 15)),
  clock: () => pic(`<path class="lp-thin" d="M12 60${range(18).map(() => 'v-26h6v26h6').join('')}"/><path class="lp-w" d="M12 146v-44h108v44h108v-44"/>${T(120, 24, '100 million ticks a second', 15)}${T(120, 172, '1 tick a second', 15)}`),
  traffic: () => pic([[2, 0], [1, 0], [0, 2], [0, 1]].map(([a, b], i) => `<g transform="translate(${6 + i * 59} 34)"><g transform="scale(.72)">${light(0, 0, a)}${light(38, 0, b)}</g></g>`).join('') + '<path class="lp-w" d="M30 116v18h180v-18"/><path class="lp-w" d="M22 124l8-10 8 10"/>' + T(120, 160, 'four states, then again', 15)),
  midterm: () => { const P = [[40, 90, 'A'], [98, 38, 'B'], [166, 38, 'C'], [212, 90, 'D'], [98, 142, 'E'], [166, 142, 'F']]; return pic('<path class="lp-w" d="M54 76L84 50M114 38H150M180 48L202 76M54 104L84 130M114 142H150M180 132L202 104M196 90H58"/>' + P.map(([x, y, t]) => `<circle class="lp-box" cx="${x}" cy="${y}" r="17"/>${T(x, y + 6, t, 17)}`).join('')); },
  blink: () => pic([['#2f6bff', 'blue'], ['#34c759', 'green'], ['#ffc233', 'yellow']].map(([c, n], i) => `<circle cx="${50 + i * 70}" cy="74" r="24" fill="${c}"/><circle cx="${50 + i * 70}" cy="74" r="34" fill="none" stroke="${c}" stroke-width="3" opacity=".5"/>${T(50 + i * 70, 140, n, 15)}`).join('')),
  timer: () => pic(`<circle class="lp-box" cx="78" cy="80" r="50"/><path class="lp-w" d="M78 80V48M78 80h22"/><circle class="lp-on" cx="186" cy="54" r="18"/><rect class="lp-box" x="160" y="96" width="52" height="38" rx="10"/><circle class="lp-off" cx="186" cy="115" r="10"/>${T(78, 164, 'mtime', 15)}${T(186, 164, 'light, button', 15)}`),
  calc: () => pic(`<rect class="lp-box" x="8" y="22" width="96" height="58" rx="12"/>${T(56, 57, 'C', 20)}<rect class="lp-box" x="136" y="22" width="96" height="58" rx="12"/>${T(184, 57, 'Assembly', 16)}<path class="lp-w" d="M106 40h26M134 64h-26"/><rect class="lp-dark" x="40" y="108" width="160" height="46" rx="10"/><text x="120" y="138" text-anchor="middle" font-size="19" font-weight="600" fill="#fff">25 + 4 = 29</text>`),
  count: () => pic(digit(7, 34, 30, .96) + '<path class="lp-w" d="M170 80V36M156 50l14-14 14 14M170 104v44M156 134l14 14 14-14"/>' + T(204, 62, 'up', 15) + T(212, 132, 'down', 15)),
  lcd: () => pic('<rect x="8" y="42" width="224" height="96" rx="12" fill="#1d1d1f"/><rect x="20" y="54" width="200" height="72" rx="5" fill="#b9d62f"/><text x="30" y="84" font-size="25" font-weight="600" fill="#1c2a05" letter-spacing="5">hadi</text><text x="30" y="115" font-size="25" font-weight="600" fill="#1c2a05" letter-spacing="5">jawad</text>'),
};

/* ------------------------------------------------------------ leak and fire detectors: spike, hold time, two limits */
const fairSignal = () => {
  let q = 20160518; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647), noise = () => (rnd() + rnd() + rnd() - 1.5) * 13, X0 = 150, X1 = 960, Y = (v) => 292 - v * 2.4;
  const HI = 62, LO = 40, level = (x) => 16 + 66 * Math.exp(-(((x - 285) / 13) ** 2)) + (x > 420 ? 66 * (1 - Math.exp(-(x - 420) / 52)) : 0) * (x > 770 ? Math.exp(-(x - 770) / 46) : 1);
  const pts = []; for (let x = X0; x <= X1; x += 4) pts.push([x, level(x) + noise()]);
  const cross = 484, on = cross + 74, off = 832, line = (y, t) => `<path class="fs-lim" d="M${X0} ${Y(y)}H${X1}"/>${txt(X0 - 14, Y(y) + 6, t, 'dg-s', 'end')}`;
  return svg(980, 420, [
    `<rect class="fs-hold" x="${cross}" y="${Y(100)}" width="74" height="${Y(0) - Y(100)}"/>`, line(HI, 'Upper limit'), line(LO, 'Lower limit'), txt(X0 - 14, Y(16) + 6, 'Reading', 'dg-t', 'end'),
    `<path class="dg-w fs-line" d="M${pts.map(([x, v]) => `${x} ${Y(v).toFixed(1)}`).join('L')}" pathLength="1" style="--w:0"/>`,
    txt(285, 34, 'Spike: too short', 'dg-s'), txt(cross + 37, 34, 'Hold time', 'dg-s'), txt(700, 34, 'The event', 'dg-s'),
    txt(X0 - 14, 366, 'Alarm', 'dg-t', 'end'), `<path class="fs-base" d="M${X0} 360H${X1}"/>`, `<rect class="fs-on" x="${on}" y="340" width="${off - on}" height="40" rx="8"/>`, txt((on + off) / 2, 366, 'On', 'fs-ont'), txt(on + 10, 408, 'starts after the hold time', 'dg-s'), txt(966, 408, 'stops under the lower limit', 'dg-s', 'end'),
  ].join(''), 'A noisy reading with a spike that is ignored, then an event. The alarm starts after the hold time and stops only when the reading falls under the lower limit.');
};

export const figures = {
  wiring, alarms, safeParts, safeStates, safeTests, busMap, machines, leakPipe, budget, rays,
  consent: () => row([['Guardian asks', ['to see through', 'the camera']], ['Wearer agrees', ['out loud, on', 'their own phone']], ['Every frame', ['the server checks', 'consent again']], ['Wearer stops', ['or takes the', 'permission back']], ['Cut off', ['the next frame', 'is refused'], 'dg-end']], 'Guardian access: ask, agree, check every frame, stop, cut off'),
  meeting: () => row([['Recording', ['a meeting, or a', 'scanned page']], ['To text', ['Whisper for voice,', 'EasyOCR for paper']], ['Qwen2.5', ['reads the text', 'on the laptop']], ['Files', ['minutes, tasks in', 'Excel, dates in a', 'calendar'], 'dg-end']], 'From a recording to minutes, tasks and calendar dates'),
  aim: () => row([['Visitor', ['opens the AIM', 'page on AUB Sites']], ['Divi', ['a small script in', 'the theme options']], ['Netlify', ['sends the real', 'pages, already built']], ['The page', ['appears inside', 'the AUB site'], 'dg-end']], 'How the AIM AI Weekend site loads: AUB Sites, Divi, Netlify'),
  fairSignal: () => fairSignal(),
  cpuTrace,
};
