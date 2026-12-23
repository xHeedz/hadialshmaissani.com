// Prints the list of link preview cards (one per page and project) as JSON.
import * as C from '../../src/content.mjs';
const P = C.projects.map((p) => ({ ...p, ...C.looks[p.slug] }));
const KEEP = ['RISC-V', 'RED-V', 'NCA-GENL', 'NCA-AIIO', 'Cortex-M'];
const nod = (s) => { let t = String(s); KEEP.forEach((k, i) => (t = t.split(k).join(`\u0001${i}\u0001`))); t = t.replace(/([\p{L}\d])-(?=[\p{L}\d])/gu, '$1 '); KEEP.forEach((k, i) => (t = t.split(`\u0001${i}\u0001`).join(k))); return t; };
const out = [
  { id: 'home', bg: '#000000', dark: 1, k: 'Electrical and Computer Engineering, AUB', t: 'HADI AL SHMAISSANI', s: 'AI systems, digital hardware and the infrastructure they run on.', img: 'assets/img/render/hero.webp', big: 1 },
  { id: 'projects', bg: '#f5f5f7', dark: 0, k: 'Hadi Al Shmaissani', t: 'Projects', s: `${P.length} projects across AI, hardware, control and systems.`, imgs: ['driver-index', 'gantry', 'chip'].map((x) => `assets/img/render/${x}.webp`) },
  { id: 'about', bg: '#f5f5f7', dark: 0, k: 'Hadi Al Shmaissani', t: 'About', s: 'Third year Electrical and Computer Engineering at AUB.', img: 'assets/img/portrait.jpg', photo: 1, accent: '#c2410c' },
  { id: 'skills', bg: '#f5f5f7', dark: 0, k: 'Hadi Al Shmaissani', t: 'Skills', s: 'Every skill, linked to the projects that used it.', graph: 1, accent: '#15803d' },
  { id: 'courses', bg: '#f5f5f7', dark: 0, k: 'Hadi Al Shmaissani', t: 'Courses', s: 'From transfer credits to graduation, every course.', blocks: 1, accent: '#7c3aed' },
  { id: 'contact', bg: '#000000', dark: 1, k: 'Hadi Al Shmaissani', t: 'Contact', s: 'Beirut now. Barcelona from spring 2027.', img: 'assets/img/render/globe.webp' },
  ...P.map((p) => ({ id: p.slug, bg: p.bg, dark: p.dark ? 1 : 0, k: 'Hadi Al Shmaissani', t: nod(p.title), s: nod(p.tagline), img: p.coverImg ? `assets/img/work/${p.coverImg}.jpg` : `assets/img/render/${p.render || p.slug}.webp`, cover: p.coverImg ? 1 : 0, accent: p.accent })),
];
console.log(JSON.stringify(out));
