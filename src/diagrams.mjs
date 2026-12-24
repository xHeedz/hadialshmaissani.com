// Small diagrams for the flagship project pages, drawn as inline SVG.
// Plain words only: no dashes in visible text.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

let n = 0;
const node = (x, y, w, h, title, lines = [], cls = '') => {
  const i = n++;
  const cy = y + (lines.length ? 34 : h / 2 + 6);
  return `<g class="dg-node ${cls}" style="--n:${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/>`
    + `<text class="dg-t" x="${x + w / 2}" y="${cy}" text-anchor="middle">${esc(title)}</text>`
    + lines.map((l, k) => `<text class="dg-s" x="${x + w / 2}" y="${cy + 24 + k * 20}" text-anchor="middle">${esc(l)}</text>`).join('')
    + `</g>`;
};
const wire = (d, cls = '', i = 0) => `<path class="dg-w ${cls}" d="${d}" pathLength="1" style="--w:${i}" marker-end="url(#dg-a)"/>`;
const label = (x, y, t, anchor = 'middle', cls = '') => `<text class="dg-l ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${esc(t)}</text>`;
const defs = `<defs><marker id="dg-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" class="dg-head"/></marker></defs>`;
const svg = (w, h, body, title) => { n = 0; return `<svg class="dg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">${defs}${body}</svg>`; };

const bytemed = () => {
  const y = 60, h = 112, w = 168, gap = 28, xs = [0, 1, 2, 3, 4].map((k) => 16 + k * (w + gap));
  const body = [
    node(xs[0], y, w, h, 'Patient chat', ['Symptoms in', 'plain language']),
    node(xs[1], y, w, h, 'Gemini intake', ['Function calling into', 'a PatientContext']),
    node(xs[2], y, w, h, 'Nurse view', ['Typed record, labs', 'suggested, via QR']),
    node(xs[3], y, w, h, 'Results portal', ['Labs read against', 'the symptoms']),
    node(xs[4], y, w, h, 'Routing', ['Abnormal values', 'sent onward'], 'dg-end'),
    ...[0, 1, 2, 3].map((k) => wire(`M${xs[k] + w + 3} ${y + h / 2} H${xs[k + 1] - 5}`, '', k)),
    `<path class="dg-band" d="M${xs[0] + 12} ${y + h + 26} V${y + h + 40} H${xs[3] + w - 12} V${y + h + 26}"/>`,
    label((xs[0] + xs[3] + w) / 2, y + h + 70, 'Three Streamlit apps share one session handshake'),
    label(xs[4] + w / 2, y + h + 70, 'n8n webhook'),
  ].join('');
  return svg(992, 270, body, 'ByteMed flow: patient chat, Gemini intake, nurse view, results portal, routing');
};

const gantry = () => {
  const y = 60, h = 110;
  const body = [
    label(14, y + h / 2 - 12, 'Target', 'start', 'dg-in'), label(14, y + h / 2 + 12, 'position', 'start', 'dg-in'),
    `<g class="dg-node dg-sum" style="--n:0"><circle cx="150" cy="${y + h / 2}" r="22"/><text class="dg-t" x="150" y="${y + h / 2 + 7}" text-anchor="middle">+</text></g>`,
    node(214, y, 190, h, 'Controller', ['State feedback', 'every 10 ms']),
    node(444, y, 190, h, 'Gearmotor', ['12 V, 6.3 to 1', 'reduction']),
    node(674, y, 190, h, 'Cart and load', ['Linear guide,', 'hanging load'], 'dg-end'),
    wire(`M96 ${y + h / 2} H124`, '', 0),
    wire(`M174 ${y + h / 2} H210`, '', 1),
    wire(`M406 ${y + h / 2} H440`, '', 2),
    wire(`M636 ${y + h / 2} H670`, '', 3),
    wire(`M866 ${y + h / 2} H950`, '', 4),
    label(930, y + h / 2 - 14, 'position', 'middle', 'dg-out'),
    node(354, y + h + 70, 190, 84, 'Hall encoder', ['measures the cart']),
    node(574, y + h + 70, 190, 84, 'Angle sensor', ['measures the swing']),
    wire(`M910 ${y + h / 2} V${y + h + 112} H768`, 'dg-fb', 5),
    wire(`M572 ${y + h + 112} H548`, 'dg-fb', 6),
    wire(`M352 ${y + h + 112} H150 V${y + h / 2 + 26}`, 'dg-fb', 7),
    label(166, y + h / 2 + 52, 'minus', 'start'),
    label(769, y - 18, 'swing to cancel'),
  ].join('');
  return svg(980, 340, body, 'Anti sway gantry feedback loop: target, controller, gearmotor, cart and load, with feedback from the Hall encoder and the angle sensor');
};

const cpu = () => {
  const st = ['ID', 'EX', 'MEM', 'WB'], x0 = 478, sw = 100, sg = 24, ya = 60, yb = 210, sh = 72;
  const lane = (y, tag, base) => st.map((s, k) => node(x0 + k * (sw + sg), y, sw, sh, s, [], k === 1 ? 'dg-ex' : '')).join('')
    + st.slice(0, 3).map((s, k) => wire(`M${x0 + k * (sw + sg) + sw + 3} ${y + sh / 2} H${x0 + (k + 1) * (sw + sg) - 5}`, '', base + k)).join('')
    + label(x0 + 2, y - 14, tag, 'start', 'dg-lane');
  const exA = x0 + sw + sg, mid = exA + sw / 2;
  const body = [
    node(16, 112, 150, 96, 'Fetch two', ['instructions']),
    node(200, 92, 170, 136, 'Issue check', ['Six rules: hazards,', 'memory port, write', 'back, branch, load use'], 'dg-end'),
    wire('M168 160 H196', '', 0),
    wire(`M372 140 C430 140, 420 ${ya + sh / 2}, ${x0 - 5} ${ya + sh / 2}`, '', 1),
    wire(`M372 180 C430 180, 420 ${yb + sh / 2}, ${x0 - 5} ${yb + sh / 2}`, '', 2),
    lane(ya, 'Lane A', 3),
    lane(yb, 'Lane B', 6),
    `<path class="dg-w dg-fwd" d="M${mid} ${ya + sh + 4} V${yb - 8}" pathLength="1" style="--w:9" marker-end="url(#dg-a)"/>`,
    label(mid + 14, (ya + sh + yb) / 2 + 6, 'new forwarding path', 'start', 'dg-fwd-l'),
    label(285, 262, 'Not safe: issue one, hold one', 'middle'),
  ].join('');
  return svg(980, 310, body, 'Dual issue pipeline: fetch two, issue check with six rules, two lanes through decode, execute, memory and write back, with a forwarding path between the execute stages');
};

export const diagrams = {
  bytemed: ['How a case moves through ByteMed', bytemed],
  gantry: ['The control loop', gantry],
  'dual-issue-cpu': ['Two lanes, one issue check', cpu],
};
