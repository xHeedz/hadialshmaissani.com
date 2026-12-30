// Generates every page from content.mjs into ../site. Run: node src/build.mjs
import { MARK } from '../site/assets/js/mark.js';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './content.mjs';
import { diagrams } from './diagrams.mjs';
import { figures, labPics } from './figures.mjs';
import { charts } from './charts.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(root, '../site');
// cache key for css and js: changes only when those files change, so rebuilds without asset edits leave the HTML untouched
const assetDir = path.join(out, 'assets');
const V = crypto.createHash('md5').update(['css/site.css', 'js/site.js', 'js/demos.js', 'js/scenes.js', 'js/models.js', 'js/stage.js', 'js/traffic.js', 'js/traffic-demo.js', 'js/traffic-cars.js', 'js/traffic-3d.js', ...fs.readdirSync(path.join(assetDir, 'models/cars')).map((f) => `models/cars/${f}`), 'img/render/cars.webp', 'js/print.js', 'js/fx.js', 'js/ui.js', 'js/viewer.js', 'js/macbook.js', 'js/mark.js', 'js/covers.js', 'css/demos.css', ...fs.readdirSync(path.join(assetDir, 'js/demos')).map((f) => `js/demos/${f}`)].map((f) => fs.readFileSync(path.join(assetDir, f))).join('')).digest('hex').slice(0, 8);
// modules imported by other modules get the version too, or a visitor could run a new scene with an old model
const IMPORTS = JSON.stringify({ imports: { three: './assets/vendor/three/three.module.js', 'three/addons/': './assets/vendor/three/addons/', ...Object.fromEntries(['stage', 'models', 'macbook', 'print', 'mark', 'traffic-demo', 'traffic-cars', 'traffic-3d'].map((m) => [`./assets/js/${m}.js`, `./assets/js/${m}.js?v=${V}`])) } });

// visible text never shows a hyphen; names that need one are kept
const KEEP = ['RISC-V', 'RED-V', 'NCA-GENL', 'NCA-AIIO', 'Cortex-M'];
const nod = (s) => {
  let t = String(s);
  KEEP.forEach((k, i) => (t = t.split(k).join(`\u0001${i}\u0001`)));
  t = t.replace(/([\p{L}\d])-(?=[\p{L}\d])/gu, '$1 ');
  KEEP.forEach((k, i) => (t = t.split(`\u0001${i}\u0001`).join(k)));
  return t;
};
const esc = (s = '') => nod(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isExt = (h) => /^https?:/.test(h) || /\.(pdf|jpe?g|png)$/i.test(h);
// links to files Hadi has not sent yet stay off the page until the file is in site/
const ready = (h) => !!h && (/^(https?:|mailto:|tel:|#)/.test(h) || /\.html(#|$)/.test(h) || fs.existsSync(path.join(out, h)));
const attrs = (h) => (isExt(h) ? ' target="_blank" rel="noopener"' : '');
const P = Object.fromEntries(C.projects.map((p) => [p.slug, { ...p, ...C.looks[p.slug], links: p.links.filter(([, h]) => ready(h)) }]));
const all = Object.values(P);
const sorted = [...all].sort((a, b) => b.sort - a.sort);
const featured = all.filter((p) => p.featured).sort((a, b) => a.featured - b.featured);
const work = (n) => `assets/img/work/${n}.jpg`;
// width over height of a jpg, read from its header, so a gallery picture gets a frame of its own shape
const shape = (n, file = work(n)) => { const b = fs.readFileSync(path.join(out, file)); let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc3) i += 2 + b.readUInt16BE(i + 2); return b.readUInt16BE(i + 7) / b.readUInt16BE(i + 5); };
const renderSrc = (p) => `assets/img/render/${p.render || p.slug}.webp`;
// the first colour holds until the words end; `side` on a project turns the gradient sideways on wide heroes, so the words stay on it there too
const gradient = (p, dir = '180deg') => p.grad ? `linear-gradient(${dir}, ${p.grad[0]} 32%, ${p.grad[1]} 56%, ${p.grad[2]} 78%, ${p.grad[3]})` : p.bg;
const paint = (p) => `--tile:${gradient(p, 'var(--dir,180deg)')};--flat:${p.bg}`;
const tileClass = (p) => `${p.grad ? ' grain' : ''}${p.fill ? ' fill' : ''}${/^#0[0-9a-f]0[0-9a-f]0[0-9a-f]$/.test(p.bg) ? ' tile-black' : ''}`;
const small = (p) => renderSrc(p).replace('render/', 'render/s/');
const thumb = (p, w, h) => `<img src="${small(p)}" alt="" loading="lazy" width="${w}" height="${h}" style="background:${gradient(p)}">`;
const tone = (p) => (p.dark ? 'dark' : 'light');
const titleHtml = (p) => esc(p.title);

const NAV = [['projects.html', 'Projects'], ['about.html', 'About'], ['skills.html', 'Skills'], ['courses.html', 'Courses'], ['contact.html', 'Contact']];
const I = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: I('<path class="i-roof" d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.4V20h12.4V9.4"/><path class="i-door" d="M10 20v-5.5h4V20"/>'),
  projects: I('<rect class="i-a" x="4" y="4" width="7" height="7" rx="1.6"/><rect class="i-b" x="13" y="4" width="7" height="7" rx="1.6"/><rect class="i-c" x="4" y="13" width="7" height="7" rx="1.6"/><rect class="i-d" x="13" y="13" width="7" height="7" rx="1.6"/>'),
  about: I('<circle class="i-head" cx="12" cy="8" r="3.8"/><path d="M4.8 20c.6-4 3.4-6 7.2-6s6.6 2 7.2 6"/>'),
  skills: I('<path d="M7.2 7.200l9.6 3.400M7.2 8l4 8.6"/><circle class="i-a" cx="5.6" cy="6.4" r="2.3"/><circle class="i-b" cx="18.4" cy="11.2" r="2.3"/><circle class="i-c" cx="12" cy="18.6" r="2.3"/>'),
  courses: I('<path d="M4 6.200c3-1 5.6-.8 8 .8 2.4-1.6 5-1.8 8-.8V19c-3-1-5.6-.8-8 .8-2.4-1.6-5-1.8-8-.8Z"/><path class="i-page" d="M12 7v12.8"/>'),
  contact: I('<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path class="i-flap" d="m4 7 8 6.200L20 7"/>'),
  search: I('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.7 4.7"/>'),
  close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const themeSwitch = () => `<button class="switch" type="button" role="switch" data-theme-btn aria-label="Dark mode" aria-checked="false"><span class="knob"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2.800v2.200M12 19v2.200M2.800 12H5M19 12h2.200M5.500 5.500l1.550 1.550M16.950 16.950l1.550 1.550M5.500 18.500l1.550-1.550M16.950 7.050l1.550-1.550" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></g><path class="moon" d="M20.300 14.600A8.700 8.700 0 1 1 9.400 3.700a7 7 0 0 0 10.900 10.900Z" fill="currentColor"/></svg></span></button>`;
const searchBox = (where) => `<div class="find" data-find="${where}" role="search"><button type="button" class="find-open" data-find-open aria-label="Search the site" aria-expanded="false">${ICON.search}</button><input type="search" placeholder="Projects, skills, courses" aria-label="Search the site" autocomplete="off" spellcheck="false" tabindex="-1"><button type="button" class="find-close" data-find-close aria-label="Close search" tabindex="-1">${ICON.close}</button><div class="find-list" data-find-list hidden></div></div>`;

/* ------------------------------------------------------------ media */
const renderImg = (p, eager = false) => `<img class="render" src="${renderSrc(p)}" alt="" width="1200" height="900" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;

// a live three.js scene with the static render underneath as fallback
const TEMPERS = ['Conservative', 'Normal', 'Aggressive'];
const readout = () => `<div class="drive wrap">
  <p class="drive-ai" aria-hidden="true"><span class="roll" data-ai>00</span><em>out of 100</em></p>
  <dl class="drive-terms" aria-hidden="true">${[['speed', 'Speed'], ['accel', 'Acceleration'], ['gap', 'Gap ahead'], ['drift', 'Lateral drift']].map(([k, l]) => `<div data-gauge="${k}"><dt>${l}</dt><dd><b></b><span><i></i></span></dd></div>`).join('')}</dl>
  <div class="seg" data-glide role="group" aria-label="How the white car drives">${TEMPERS.map((t, i) => `<button type="button" data-temper aria-pressed="${!i}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
</div>`;
const road = '<div class="road"><canvas data-traffic role="img" aria-label="A motorway seen from above. One white car changes how it drives, and its aggressiveness index is measured from its speed, acceleration, gap and lateral drift."></canvas></div>';
const scene = (p, mode, eager) => `<div class="scene" data-scene="${p.scene}" data-mode="${mode}">${renderImg(p, eager)}<canvas aria-hidden="true"></canvas></div>`;

// a screen with a looping recording from the project demo
const screen = (name, label) => `<figure class="screen"><div class="screen-glass"><video data-loop muted playsinline loop preload="none" poster="assets/video/${name}.jpg" aria-label="${esc(label)}"><source src="assets/video/${name}.mp4" type="video/mp4"></video></div><div class="screen-base" aria-hidden="true"></div></figure>`;

// on Home every project moves: some covers are drawn by covers.js, some are live scenes
const MOVING = { 'fire-reporting': 'fire', bytemed: 'bytemed' };
const moving = (p) => MOVING[p.slug] ? `<div class="cover" data-cover="${MOVING[p.slug]}">${renderImg(p)}</div>` : p.slug === 'gantry' ? `<div class="scene" data-scene="gantry" data-mode="view"><img class="under" src="assets/img/render/gantry-sun.webp" alt="" width="1200" height="900" loading="lazy">${renderImg(p)}<canvas aria-hidden="true"></canvas></div>` : p.scene ? scene(p, 'view') : renderImg(p);

function heroMedia(p, where) {
  if (p.scene === 'traffic') return road;
  if (p.scene) return scene(p, 'view', where === 'page');
  return renderImg(p, where === 'page');
}

const btn = (label, href, cls = '') => !ready(href) ? '' : `<a class="btn${cls ? ` ${cls}` : ''}" href="${href}"${attrs(href)}>${esc(label)}</a>`;

/* ------------------------------------------------------------ tiles */
const HEART = (id) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><clipPath id="h-${id}"><path d="M12 20.3C5.6 15.9 2.9 12.6 2.9 9A4.9 4.9 0 0 1 12 6.7 4.9 4.9 0 0 1 21.1 9c0 3.6-2.7 6.9-9.1 11.3Z"/></clipPath><g clip-path="url(#h-${id})"><path class="liquid" d="M-24 24V2q6-4 12 0t12 0 12 0 12 0 12 0 12 0V34H-24Z"/></g><path class="rim" d="M12 20.3C5.6 15.9 2.9 12.6 2.9 9A4.9 4.9 0 0 1 12 6.7 4.9 4.9 0 0 1 21.1 9c0 3.6-2.7 6.9-9.1 11.3Z"/></svg>`;
const heart = (p) => `<button class="heart" type="button" data-save="${p.slug}" data-name="${esc(p.title)}" aria-pressed="false" aria-label="Save ${esc(p.title)}">${HEART(p.slug)}</button>`;

function featureTile(p) {
  const drive = p.scene === 'traffic';
  const copy = `<div class="tile-copy">
      <h3 class="tile-title"><a href="${p.file}">${titleHtml(p)}</a></h3>
      <p class="tile-tag">${esc(p.tagline)}</p>
      <div class="actions">${btn('View project', p.file, 'solid')}${p.demo ? `<a class="more" href="${p.file}#try">Try the demo</a>` : ''}</div>
    </div>`;
  return `<section class="tile tile-xl${tileClass(p)}${drive ? ' tile-drive' : p.behind ? ' tile-behind' : ''}"${drive ? ' data-drive' : ''} data-tone="${tone(p)}" style="${paint(p)}">
    ${p.behind ? `<span class="giant" aria-hidden="true">${titleHtml(p)}</span>` : ''}${copy}
    <div class="tile-media">${drive ? road : moving(p)}</div>
    ${drive ? readout() : ''}
  </section>`;
}

function cardTile(p, home = false) {
  return `<article class="tile tile-card${tileClass(p)}" data-tone="${tone(p)}" data-cat="${p.cat}" data-slug="${p.slug}" style="${paint(p)}">
    <div class="tile-copy">
      <h3 class="tile-title"><a href="${p.file}">${titleHtml(p)}</a></h3>
      <p class="tile-tag">${esc(p.tagline)}</p>
      <p class="tile-meta">${esc(p.result)}, ${esc(p.year)}</p>
    </div>
    ${heart(p)}
    <div class="tile-media">${home ? moving(p) : renderImg(p)}</div>
  </article>`;
}

/* ------------------------------------------------------------ shell */
// darken a colour until it reads at AA contrast against a background
const lum = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const readable = (hex, bg, need = 4.6) => {
  if (!hex) return hex;
  let k = 1, out = hex;
  const mix = (t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  while (ratio(out, bg) < need && k > 0.3) { k -= 0.02; out = mix(k); }
  return out;
};

const blend = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

const LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: C.site.name,
  url: C.site.url,
  image: `${C.site.url}/assets/img/portrait.jpg`,
  email: `mailto:${C.site.email}`,
  jobTitle: 'Electrical and Computer Engineering student',
  affiliation: { '@type': 'CollegeOrUniversity', name: 'American University of Beirut' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'American University of Beirut' },
  address: { '@type': 'PostalAddress', addressLocality: 'Beirut', addressCountry: 'LB' },
  knowsAbout: ['Machine learning', 'Reinforcement learning', 'Autonomous driving', 'Digital hardware', 'RISC-V', 'Control systems', 'Self hosted infrastructure'],
  sameAs: [C.site.linkedin, C.site.github],
};

function head({ title, desc = C.site.description, page, file, three = false, accent = null, og = null }) {
  const full = title ? `${title} | ${C.site.name}` : `${C.site.name} | Electrical and Computer Engineering`;
  const url = `${C.site.url}/${file === 'index.html' ? '' : file}`;
  const isProject = page === 'project';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f5f5f7">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${isProject ? 'article' : 'website'}">
<meta property="og:site_name" content="${C.site.name}">
<meta property="og:image" content="${C.site.url}/assets/img/og/${og || 'home'}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title || C.site.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${C.site.url}/assets/img/og/${og || 'home'}.jpg">
<meta name="author" content="${C.site.name}">${page === 'nf' ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="assets/img/favicon.svg?v=${V}" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v=${V}">${page === 'home' || page === 'about' ? `
<script type="application/ld+json">${JSON.stringify(LD)}</script>` : ''}
<link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v=${V}">${isProject ? `\n<link rel="stylesheet" href="assets/css/demos.css?v=${V}">` : ''}
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*.*"}}]},"eagerness":"moderate"}]}</script>
<script type="importmap">${IMPORTS}</script>
<script>${page === 'nf' ? '' : `if(location.hostname==='${new URL(C.site.url).hostname}'&&/\\.html$/.test(location.pathname))history.replaceState(null,'',location.pathname.replace(/(index)?\\.html$/,'')+location.search+location.hash);`}(function(d){d.classList.add('js');addEventListener('pagereveal',function(e){var v=e.viewTransition;if(v){v.ready.catch(function(){});v.finished.catch(function(){})}});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');try{if(localStorage.getItem('theme')==='dark')d.classList.add('theme-dark');var g=sessionStorage.getItem('go');if(g){d.classList.add('go-'+g);sessionStorage.removeItem('go')}}catch(e){}})(document.documentElement);</script>
</head>
<body data-page="${page}" id="top"${accent ? ` style="--accent:${accent[0]};--accent-l:${accent[0]};--accent-d:${accent[1]}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="nav${isProject ? ' nav-static' : ''}" data-nav>
  <div class="nav-in wrap">
    <a class="logo" href="index.html"><svg viewBox="6 6 52 52" aria-hidden="true"><path d="${MARK.over}"/><path d="${MARK.under}"/></svg>Hadi Shmaissani</a>
    <nav class="nav-links" aria-label="Main">${NAV.map(([h, l]) => `<a href="${h}"${file === h || (h === 'projects.html' && isProject) ? ' class="on" aria-current="page"' : ''}>${l}${h === 'projects.html' ? '<b class="saved-n" data-saved-n hidden></b>' : ''}</a>`).join('')}</nav>
    <span class="nav-title" data-nav-title aria-hidden="true">${esc(isProject ? '' : title || '')}</span>
    <div class="nav-tools">${searchBox('top')}${themeSwitch()}</div>
  </div>
</header>
<main id="main">`;
}

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14.5" fill="#0b0b0d"/><g transform="matrix(.76 0 0 .76 7.68 7.68)"><path fill="#fff" d="${MARK.over}"/><path fill="#ff6a2b" d="${MARK.under}"/></g></svg>\n`;

const DOCK = [['index.html', 'Home', 'home'], ['projects.html', 'Projects', 'projects'], ['about.html', 'About', 'about'], ['skills.html', 'Skills', 'skills'], ['courses.html', 'Courses', 'courses'], ['contact.html', 'Contact', 'contact']];
const HOLD = { 'projects.html': Object.entries(C.categories).map(([k, l]) => [`projects.html#${k}`, l]), 'about.html': [['about.html#experience', 'Experience'], ['about.html#awards-and-honors', 'Awards'], ['about.html#certificates', 'Certificates']], 'contact.html': [[`mailto:${C.site.email}`, 'Email me'], [C.site.phoneHref, 'Call'], [C.site.linkedin, 'LinkedIn']] };

function foot({ scripts = [], three = false, traffic = false, hardware = false, covers = false, page, file = '' }) {
  const s = ['assets/vendor/gsap.min.js', 'assets/vendor/ScrollTrigger.min.js', 'assets/vendor/lenis.min.js', 'assets/js/site.js', 'assets/js/ui.js', 'assets/js/fx.js', ...scripts];
  const at = page === 'project' ? 'projects.html' : file;
  return `</main>
<footer class="foot">
  <div class="foot-in wrap">
    <a class="foot-name" href="index.html"><svg viewBox="6 6 52 52" aria-hidden="true"><path d="${MARK.over}"/><path d="${MARK.under}"/></svg>${C.site.name}</a>
    <nav class="foot-pages" aria-label="Footer">${NAV.map(([h, l]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
    ${page === 'contact' ? '' : `<div class="foot-out"><a href="mailto:${C.site.email}">Email</a><a href="${C.site.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${C.site.github}" target="_blank" rel="noopener">GitHub</a>${ready('cv.pdf') ? '<a href="cv.pdf" target="_blank" rel="noopener">CV</a>' : ''}</div>`}
    <a class="foot-top" href="#top" data-jump>Back to top</a>
  </div>
</footer>
<nav class="dock" data-dock aria-label="Pages">
  <div class="dock-grow" data-dock-grow id="dock-menu" hidden>
    <div class="dock-links">${[['index.html', 'Home'], ...NAV].map(([h, l]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div>
    <div class="dock-list" data-find-list hidden></div>
    <div class="dock-foot"><input type="search" placeholder="Projects, skills, courses" aria-label="Search the site" autocomplete="off" spellcheck="false" data-dock-search>${themeSwitch()}</div>
  </div>
  <div class="dock-bar"><span class="dock-pill" aria-hidden="true"></span>${DOCK.map(([h, l, i]) => `<a href="${h}" class="dock-i${h === at ? ' on' : ''}"${h === file ? ' aria-current="page"' : ''} data-hold='${JSON.stringify(HOLD[h] || [])}'>${ICON[i]}<span>${l}</span>${i === 'projects' ? '<b class="saved-n" data-saved-n hidden></b>' : ''}</a>`).join('')}<button type="button" class="dock-i dock-more" data-dock-more aria-expanded="false" aria-controls="dock-menu" aria-label="Search and menu">${ICON.search}</button></div>
</nav>
${s.map((x) => `<script src="${x}?v=${V}" defer></script>`).join('\n')}
${three ? `<script type="module" src="assets/js/scenes.js?v=${V}"></script>\n` : ''}${traffic ? `<script type="module" src="assets/js/traffic.js?v=${V}"></script>\n` : ''}${covers ? `<script type="module" src="assets/js/covers.js?v=${V}"></script>\n` : ''}${hardware ? `<script type="module" src="assets/js/viewer.js?v=${V}"></script>\n` : ''}</body>
</html>`;
}

function rows(list, cls = '') {
  return `<ul class="rows ${cls}">${list.map(([a, b, c0, h0]) => { const href = ready(h0) ? h0 : null, c = c0 === 'View' && !href ? '' : c0; return `<li>${href ? `<a href="${href}"${attrs(href)}>` : '<div>'}<span class="r1">${esc(a)}</span><span class="r2">${esc(b)}</span>${c ? `<span class="r3">${esc(c)}</span>` : ''}${href ? '</a>' : '</div>'}</li>`; }).join('')}</ul>`;
}
const block = (title, inner, cls = '') => `<section class="block wrap${cls ? ` ${cls}` : ''}" id="${title.toLowerCase().replace(/[^a-z]+/g, '-')}"><h2 class="block-title">${title}</h2><div class="block-body">${inner}</div></section>`;
const pageHead = (title, sub = '', extra = '', cls = '') => `<header class="page-head wrap${cls}">${extra}<h1 class="page-title">${title}</h1>${sub ? `<p class="page-sub">${sub}</p>` : ''}</header>`;

/* ------------------------------------------------------------ home */
function home() {
  const grid = featured.slice(4);
  return head({ page: 'home', file: 'index.html', three: true }) + `
<section class="hero" data-hero>
  <div class="hero-pin">
    <div class="hero-copy" data-hero-copy>
      <h1 class="hero-name" aria-label="Hadi Shmaissani">${((n) => 'HADI SHMAISSANI'.split(' ').map((w) => `<span class="hn" aria-hidden="true">${[...w].map((c) => `<i style="--n:${n++}">${c}</i>`).join('')}</span>`).join(' '))(0)}</h1>
      <p class="hero-role">Electrical and Computer Engineering at the American University of Beirut</p>
    </div>
    <div class="scene hero-scene" data-scene="laptop" data-mode="hero"><img class="render" src="assets/img/render/hero.webp" alt="" width="1200" height="900" loading="eager"><canvas aria-hidden="true"></canvas></div>
    <div class="hero-after" data-hero-after>
      <p class="hero-intro">I build AI systems, digital hardware and the infrastructure they run on.</p>
      <div class="actions">${btn('View projects', 'projects.html', 'solid')}${btn('Contact', 'contact.html')}</div>
    </div>
  </div>
</section>

<div class="hero-fade" aria-hidden="true"></div>
<section class="intro wrap" data-intro>
  <canvas class="mark" data-mark="${MARK.over}|${MARK.under}" aria-hidden="true"></canvas>
  <p class="statement" data-words>Third year at AUB, on the Dean’s Honor List every term. Research in autonomous driving, privacy and 6G. Two podium finishes in 2026.</p>
  <dl class="figures">
    <div><dt>GPA through summer 2026</dt><dd data-count>4.0</dd></div>
    <div><dt>AI4Purpose hackathon</dt><dd data-count>1st</dd></div>
    <div><dt>Amazon Industry Program</dt><dd data-count>2nd</dd></div>
    <div><dt>Projects on this site</dt><dd data-count>${all.length}</dd></div>
  </dl>
</section>

<section class="showcase" aria-labelledby="sel">
  <h2 class="sr" id="sel">Selected projects</h2>
  ${featured.slice(0, 4).map(featureTile).join('\n  ')}
  <div class="cards">${grid.map((p) => cardTile(p, true)).join('')}</div>
  <p class="showcase-more">${btn(`See all ${all.length} projects`, 'projects.html', 'solid')}</p>
</section>

${block('What I’m working on', rows(C.now), 'now-sec')}
` + foot({ three: true, traffic: true, covers: true, page: 'home', file: 'index.html' });
}

/* ------------------------------------------------------------ work */
function workPage() {
  const counts = Object.fromEntries(Object.keys(C.categories).map((k) => [k, all.filter((p) => p.cat === k).length]));
  return head({ title: 'Projects', page: 'work', file: 'projects.html', og: 'projects', desc: `${all.length} projects by Hadi Shmaissani.` }) + `
${pageHead('Projects', 'Research, hackathon builds, coursework and personal projects. Drag the ring or scroll down for the full list.')}
<section class="ring-stage" data-ring aria-label="All projects">
  <div class="ring">${sorted.map((p, i) => `<a class="ring-card${tileClass(p)}" href="${p.file}" data-tone="${tone(p)}" style="${paint(p)};--i:${i}"><span class="rc-name">${esc(p.title)}</span><span class="rc-year">${esc(p.year)}</span><span class="rc-media">${renderImg(p)}</span></a>`).join('')}</div>
</section>
<div class="wrap work-tools">
  <div class="filters" data-glide role="group" aria-label="Filter projects">
    <button type="button" class="chip on" data-filter="all" aria-pressed="true">All <sup>${all.length}</sup></button>
    ${Object.entries(C.categories).map(([k, l]) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="false">${l} <sup>${counts[k]}</sup></button>`).join('')}
    <button type="button" class="chip" data-filter="saved" data-saved-chip aria-pressed="false" hidden>Saved <sup data-saved-n></sup></button>
  </div>
  <div class="seg" data-glide role="group" aria-label="Layout"><button type="button" class="on" data-view="grid" aria-pressed="true">Grid</button><button type="button" data-view="list" aria-pressed="false">List</button></div>
</div>
<section class="showcase showcase-work"><div class="cards" data-grid>${sorted.map((p) => cardTile(p)).join('')}</div></section>
${block('Smaller builds', rows(C.smaller.map(([t, d, w]) => [w, t, d])))}
` + foot({ page: 'work', file: 'projects.html' });
}

/* ------------------------------------------------------------ project */
// the chip from above; the lens shows the blocks of the core underneath
const xray = () => {
  const B = [[0, 0, 26, 30, 'Fetch', 'two instructions'], [28, 0, 30, 30, 'Decode A', ''], [60, 0, 40, 30, 'Execute A', 'ALU, branch'], [28, 32, 30, 26, 'Decode B', ''], [60, 32, 40, 26, 'Execute B', 'ALU'], [0, 32, 26, 26, 'Issue', 'six rules'], [0, 60, 40, 40, 'Registers', '32 x 32'], [42, 60, 26, 40, 'Memory', ''], [70, 60, 30, 40, 'Write back', '']];
  return `<figure class="xray" data-xray tabindex="0"><img src="assets/img/render/chip-top.webp" alt="The chip package from above" width="1200" height="900" loading="lazy"><div class="xray-in" aria-hidden="true"><svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">${`<g transform="translate(337 187) scale(5.26)"><rect class="bg" x="-1.5" y="-1.5" width="103" height="103" rx="2"/>${B.map(([x, y, w, h, a, b]) => `<rect x="${x + .4}" y="${y + .4}" width="${w - .8}" height="${h - .8}"/>${Array.from({ length: Math.floor((h - 13) / 2.2) }, (_, i) => `<path d="M${x + 2.5} ${(y + 11.5 + i * 2.2).toFixed(1)}h${w - 5}" stroke-dasharray="${(1.5 + (i * 7 + x) % 5).toFixed(1)} ${(.8 + (i * 3 + y) % 2).toFixed(1)}"/>`).join('')}<text x="${x + 2.5}" y="${y + 5.4}">${a}</text>${b ? `<text class="s" x="${x + 2.5}" y="${y + 9}">${b}</text>` : ''}`).join('')}</g>`}</svg></div><figcaption>The blocks inside the core, two lanes side by side. A sketch, not the real layout.</figcaption></figure>`;
};
// a filmed clip: plays by itself while on screen, with the browser's own controls
const film = ([name, label]) => `<video data-loop controls muted playsinline loop preload="none" poster="assets/video/${name}.jpg" aria-label="${esc(label)}">${ready(`assets/video/${name}-s.mp4`) ? `<source src="assets/video/${name}-s.mp4" type="video/mp4" media="(max-width: 700px)">` : ''}<source src="assets/video/${name}.mp4" type="video/mp4"></video>`;
// the 3ayn hardware, drawn live by viewer.js
const viewer = (parts) => `<section class="hw wrap" id="hardware">
    <h2 class="sec-title">The hardware, in 3D</h2>
    <div class="hw-card" data-viewer data-glb="assets/models/3ayn-glasses.glb">
      <div class="hw-stage"><img src="assets/img/render/3ayn.webp" alt="The 3ayn smart glasses" width="1200" height="900" loading="lazy"><canvas tabindex="0" role="img" aria-label="A 3D model of the 3ayn hardware. Drag, or use the arrow keys, to turn it."></canvas></div>
      <div class="hw-bar">
        <div class="seg" data-glide role="group" aria-label="Part">${parts.map(([k, l, d], i) => `<button type="button" data-hw="${k}" data-note="${esc(d)}" aria-pressed="${!i}"${i ? '' : ' class="on"'}>${esc(l)}</button>`).join('')}</div>
        <p data-hw-note>${esc(parts[0][2])}</p>
        <div class="hw-zoom"><button type="button" class="round" data-hw-out aria-label="Zoom out">−</button><button type="button" class="round" data-hw-in aria-label="Zoom in">+</button></div>
      </div>
    </div>
  </section>`;
// one entry of "In depth": text, or a picture, chart, table, list of labs or chat that sits between two texts
const table = ({ title, head, rows }) => `<figure class="d-table"><figcaption>${esc(title)}</figcaption><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td data-h="${esc(head[i])}">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></figure>`;
const labs = (groups) => groups.map(([t, sub, list]) => `<section class="labs"><h3>${esc(t)}</h3><p>${esc(sub)}</p><ol>${list.map(([n, name, pic, what, how]) => `<li>${labPics[pic]()}<div><p class="lab-n">${esc(n)}</p><h4>${esc(name)}</h4><p>${esc(what)}</p><p class="lab-how">${esc(how)}</p></div></li>`).join('')}</ol></section>`).join('');
const phone = ({ title, lines }) => `<figure class="d-chat"><div>${lines.map(([who, t]) => `<p class="${who === 'me' ? 'me' : ''}">${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}</div><figcaption>${esc(title)}</figcaption></figure>`;
const depthItem = (d) => {
  if (d.fig) return `<figure class="dg-fig" data-dg><div class="dg-scroll">${figures[d.fig]()}</div><figcaption>${esc(d.cap)}</figcaption></figure>`;
  if (d.chart) return `<div class="charts">${charts[d.chart]}</div>`;
  if (d.table) return table(d.table);
  if (d.labs) return labs(d.labs);
  if (d.phone) return phone(d.phone);
  const [h, body] = d;
  return `<div class="depth-row"><h3>${esc(h)}</h3><div class="depth-body">${Array.isArray(body) ? `<ul>${body.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${esc(body)}</p>`}</div></div>`;
};
function project(p) {
  const next = sorted[(sorted.indexOf(p) + 1) % sorted.length];
  const drive = p.scene === 'traffic', live = !!p.scene && !drive;
  const shots = [];
  (p.clips || []).forEach((c) => shots.push(['film', ...c]));
  if (p.cover === 'img' && ready(`assets/img/work/${p.slug}.jpg`)) shots.push(['img', p.slug, p.shotCaption || `${p.title}, from the project`]);
  (p.gallery || []).forEach(([n, c]) => shots.push(['img', n, c]));
  if (p.video) shots.push(['video', p.video, p.videoCaption || p.title]);
  const local = [['#overview', 'Overview'], ...((C.details[p.slug] || []).length ? [['#depth', 'In depth']] : []), ...(p.hardware ? [['#hardware', 'Hardware']] : []), ...(shots.length ? [['#shots', 'Gallery']] : []), ...(p.demo ? [['#try', 'Try it']] : []), ['#specs', 'Specs']];
  const primary = p.links[0];
  const specs = [['Year', esc(p.year[0].toUpperCase() + p.year.slice(1))], ...(p.role ? [['Role', esc(p.role)]] : []), ...(p.team ? [['Team', esc(p.team)]] : []), ['Context', esc(p.context)], ['Outcome', esc(p.result)], ['Built with', `<span class="pills">${p.stack.map((t) => `<span>${esc(t)}</span>`).join('')}</span>`]];
  if (p.credits) specs.push([p.credits[0], `${esc(p.credits[1])} <a href="${p.credits[2]}">Licence</a>`]);
  if (p.links.length) specs.push(['Links', p.links.map(([l, h]) => `<a href="${h}"${attrs(h)}>${esc(l)}</a>`).join('<br>')]);

  return head({ title: p.title, page: 'project', file: p.file, desc: `${p.title}. ${p.summary}`, three: live, accent: [readable(p.accent, '#f5f5f7'), p.accentD], og: p.slug }) + `
<nav class="local" aria-label="${esc(p.title)}">
  <div class="local-in wrap">
    <button type="button" class="all-btn" data-drawer-open aria-expanded="false" aria-controls="drawer">${ICON.projects}<span>All projects</span></button><a class="local-title" href="#top">${esc(p.title)}</a>
    <div class="local-links">${local.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}${primary ? `<a class="btn solid sm" href="${primary[1]}"${attrs(primary[1])}>${esc(primary[0])}</a>` : ''}</div>
  </div>
  <span class="local-progress" data-progress aria-hidden="true"></span>
</nav>
<article class="project">
  <header class="p-hero${tileClass(p)}${drive ? ' p-hero-drive' : ''}${p.behind ? ' p-hero-behind' : ''}${p.side ? ' side' : ''}"${drive ? ' data-drive' : ''} data-tone="${tone(p)}" style="${paint(p)}">
    ${heart(p)}${p.behind ? `<span class="giant" aria-hidden="true">${titleHtml(p)}</span>` : ''}
    <div class="p-hero-copy wrap">
      <h1 class="p-title">${titleHtml(p)}</h1>
      <p class="p-tag">${esc(p.tagline)}</p>
      <p class="p-result">${esc(p.result)}<span>${esc(p.context)}</span></p>
    </div>
    <div class="p-hero-media">${heroMedia(p, 'page')}</div>
    ${drive ? readout() : ''}
  </header>

  ${p.clip ? `<figure class="p-clip wrap">${film(p.clip)}<figcaption>${esc(p.clip[1])}</figcaption></figure>` : ''}

  <section class="p-overview wrap" id="overview">
    <p class="lead">${esc(p.overview)}</p>
    <ul class="highlights">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  </section>

  ${(C.details[p.slug] || []).length ? `<section class="p-depth wrap" id="depth">
    <h2 class="sec-title">In depth</h2>
    ${p.xray ? xray() : ''}${diagrams[p.slug] ? `<figure class="dg-fig" data-dg><div class="dg-scroll">${diagrams[p.slug][1]()}</div><figcaption>${esc(diagrams[p.slug][0])}</figcaption></figure>` : ''}
    <div class="depth">${C.details[p.slug].map(depthItem).join('')}</div>
  </section>` : ''}

  ${p.hardware ? viewer(p.hardware) : ''}

  ${p.stats ? `<section class="p-stats wrap"><dl class="figures">${p.stats.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd data-count>${esc(v)}</dd></div>`).join('')}</dl></section>` : ''}

  ${shots.length ? `<section class="p-shots" id="shots" aria-label="Gallery">
    <div class="shots${shots.length === 1 ? ' one' : ''}" data-shots>${shots.map(([k, n, c]) => `<figure class="shot${k === 'film' ? (shape(n, `assets/video/${n}.jpg`) > 1 ? ' film' : ' film tall') : k === 'img' && shape(n) > 1.3 && !n.startsWith('render-') ? ' long' : ''}" style="--ar:${k === 'video' ? 9 : shape(n, k === 'film' ? `assets/video/${n}.jpg` : undefined).toFixed(3)}">${k === 'video' ? screen(n, c) : k === 'film' ? `<div class="shot-film">${film([n, c])}</div>` : `<div class="shot-img sk-wait" data-zoom tabindex="0" role="button" aria-label="Enlarge: ${esc(c)}"><img src="${work(n)}" alt="${esc(c)}" loading="lazy" decoding="async"></div>`}<figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
    ${shots.length > 1 ? `<div class="shots-nav wrap"><button type="button" class="round" data-shots-prev aria-label="Previous image">‹</button><button type="button" class="round" data-shots-next aria-label="Next image">›</button></div>` : ''}
  </section>` : ''}

  ${p.demo ? `<section class="p-try${tileClass(p)}" id="try" data-tone="${tone(p)}" style="${paint(p)}">
    <div class="p-try-head wrap"><h2 class="p-try-title">Try it yourself</h2></div>
    <div class="wrap"><div class="demo-card"><div class="demo-bar"><h3>${esc(p.demo.title)}</h3><p>${esc(p.demo.hint)}</p></div><div class="demo" data-demo="${p.demo.key}"><noscript><p class="demo-noscript">This demo needs JavaScript.</p></noscript></div></div></div>
  </section>` : ''}

  ${p.audio ? `<section class="block wrap"><h2 class="block-title">Listen</h2><div class="block-body"><div class="audio">${p.audio.map(([l, s]) => `<figure><figcaption>${esc(l)}</figcaption><audio controls preload="none" src="${s}"></audio></figure>`).join('')}</div></div></section>` : ''}

  <section class="block wrap" id="specs">
    <h2 class="block-title">Specs</h2>
    <div class="block-body"><dl class="specs">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  </section>

  <nav class="p-next" aria-label="Next project">
    <a class="tile tile-next${tileClass(next)}${next.side ? ' side' : ''}" href="${next.file}" data-tone="${tone(next)}" style="${paint(next)}">
      <div class="tile-copy"><span class="tile-meta">Next project</span><span class="tile-title">${titleHtml(next)}</span><span class="tile-tag">${esc(next.tagline)}</span></div>
      <div class="tile-media">${renderImg(next)}</div>
    </a>
  </nav>
</article>
<aside class="drawer" id="drawer" data-drawer aria-label="All projects" hidden><div class="drawer-in"><div class="drawer-top"><h2>All projects</h2><button type="button" class="round" data-drawer-close aria-label="Close">${ICON.close}</button></div><ul>${sorted.map((x) => `<li><a href="${x.file}"${x === p ? ' aria-current="page"' : ''}>${thumb(x, 56, 42)}<span>${esc(x.title)}<small>${esc(x.result)}, ${esc(x.year)}</small></span></a></li>`).join('')}</ul></div></aside>` + foot({ scripts: p.demo ? ['assets/js/demos.js', `assets/js/demos/${p.demo.key}.js`].filter((f) => fs.existsSync(path.join(out, f))) : [], three: live, traffic: drive, hardware: !!p.hardware, page: 'project', file: p.file });
}

/* ------------------------------------------------------------ about */
// Education drawn on one time line: school first, then the degree term by term, with a line for today.
function educationMap() {
  const start = Date.UTC(2024, 8, 1), end = Date.UTC(2028, 5, 30), at = (t) => (((t - start) / (end - start)) * 100).toFixed(2);
  const years = [2025, 2026, 2027, 2028].map((y) => `<span style="--x:${at(Date.UTC(y, 0, 1))}%">${y}</span>`).join('');
  return `<section class="edu wrap" id="education" data-edu data-from="${start}" data-to="${end}" style="--now:${at(Date.now())}%">
  <h2 class="sec-title">Education</h2>
  <div class="edu-map">
    <div class="edu-axis" aria-hidden="true"><span class="edu-early">School</span><div>${years}<i class="edu-today">Today</i></div></div>
    <ol>${C.education.map((e) => `<li class="edu-${e.kind}"><div class="edu-t"><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p>${e.note ? `<p class="edu-n">${esc(e.note)}</p>` : ''}</div><div class="edu-track"><div class="edu-bar" style="${e.kind === 'school' ? '' : `--a:${at(Date.UTC(...e.from))}%;--b:${at(Date.UTC(...e.to))}%`}"><span>${esc(e.when)}</span></div></div></li>`).join('')}</ol>
  </div>
</section>`;
}
function aboutPage() {
  const A = C.about;
  return head({ title: 'About', page: 'about', file: 'about.html', og: 'about', desc: 'About Hadi Shmaissani: education, experience, research, clubs, awards and certificates.' }) + `
<section class="about wrap">
  <div class="about-text">
    <h1 class="about-line">${esc(A.line)}</h1>
    ${A.bio.map((t) => `<p>${esc(t)}</p>`).join('')}
    <dl class="about-facts">${A.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="actions">${btn('Download CV', 'cv.pdf', 'solid')}${btn('Portfolio PDF', 'portfolio.pdf')}${btn('Get in touch', 'contact.html', ready('cv.pdf') ? '' : 'solid')}</div>
  </div>
  <figure class="portrait" data-parallax><img src="assets/img/portrait.jpg" alt="Hadi Shmaissani" width="720" height="900" loading="eager" onerror="this.parentNode.classList.add('none')"><span aria-hidden="true">HS</span></figure>
</section>
<nav class="wrap about-nums" aria-label="In numbers"><ul>${[[3, 'research groups', '#experience'], [A.orgs.length, 'clubs and organizations', '#clubs-and-organizations'], [A.certificates.length, 'certificates', '#certificates'], [all.length, 'projects', 'projects.html']].map(([n, l, h]) => `<li><a href="${h}"><b data-count>${n}</b><span>${l}</span></a></li>`).join('')}</ul></nav>
${educationMap()}
${block('Experience', `<ol class="tl" data-timeline><span class="tl-fill" aria-hidden="true"></span>${C.experience.map(([role, org, when, det]) => `<li><span class="tl-dot" aria-hidden="true"></span><p class="tl-when">${esc(when)}</p><h3 class="tl-role">${esc(role)}</h3><p class="tl-org">${esc(org)}</p>${det ? `<p class="tl-det">${esc(det)}</p>` : ''}</li>`).join('')}</ol>`)}
${block('Clubs and organizations', `<ul class="orgs">${A.orgs.map(([org, role, det]) => `<li><strong>${esc(org)}</strong><div><span>${esc(role)}</span>${det ? `<small>${esc(det)}</small>` : ''}</div></li>`).join('')}</ul>`)}
${block('Awards and honors', `<ul class="awards">${C.honors.map(([y, t, by, h0]) => { const h = ready(h0) ? h0 : null; const m = t.match(/^(\d+(st|nd|rd|th))\b/); const big = m ? m[1] : y.replace(' to now', ''); return `<li>${h ? `<a href="${h}"${attrs(h)}>` : '<div>'}<span class="aw-big">${esc(big)}</span><span class="aw-t">${esc(m ? t.slice(m[0].length).replace(/^[ ,]+/, '').replace(/^place, /, '') : t)}</span><span class="aw-by">${esc(by)}${m || / to /.test(y) ? `, ${esc(y)}` : ''}</span>${h ? '</a>' : '</div>'}</li>`; }).join('')}</ul>`)}
${block('Hackathons and programs', rows(C.events))}
${block('Writing', rows(C.writing.map(([k, t, h]) => [k, t, 'LinkedIn', h])))}
${block('Certificates', `<div class="ctabs" data-ctabs>
  <div class="seg" data-glide role="group" aria-label="Certificates">${[['earned', 'Earned', A.certificates.length], ['progress', 'In progress', A.working.length], ['ws', 'Workshops', A.workshops.length]].map(([k, l, n], i) => `<button type="button" data-ct="${k}" aria-pressed="${!i}"${i ? '' : ' class="on"'}>${l} <sup>${n}</sup></button>`).join('')}</div>
  <div class="ct-panel on" data-cp="earned"><h3 class="ct-h">Earned</h3>${rows(A.certificates.map(([t, y, h]) => [y, t, 'View', h]))}</div>
  <div class="ct-panel" data-cp="progress"><h3 class="ct-h">In progress</h3>${rows(A.working.map(([t, s]) => [s, t, '']))}</div>
  <div class="ct-panel" data-cp="ws"><h3 class="ct-h">Workshops</h3><p class="pills">${A.workshops.map((o) => `<span>${esc(o)}</span>`).join('')}</p></div>
</div>`)}
` + foot({ page: 'about', file: 'about.html' });
}

/* ------------------------------------------------------------ skills */
function skillsPage() {
  const slug = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  const nSkills = C.skills.reduce((a, [, l]) => a + l.length, 0);
  const used = new Set(C.skills.flatMap(([, l]) => l.flatMap(([, u]) => u)));
  return head({ title: 'Skills', page: 'skills', file: 'skills.html', og: 'skills', desc: 'Skills and tools of Hadi Shmaissani, each linked to the projects that used it.' }) + `
${pageHead('Skills', 'Pick an area to see where I used each skill.')}
<section class="wrap"><dl class="figures figures-left"><div><dt>Skills and tools</dt><dd data-count>${nSkills}</dd></div><div><dt>Projects they connect to</dt><dd data-count>${used.size}</dd></div><div><dt>Areas</dt><dd data-count>${C.skills.length}</dd></div></dl></section>
<div class="wrap"><div class="skill-tabs" data-glide role="tablist" aria-label="Skill areas">${C.skills.map(([g], i) => `<button type="button" role="tab" id="tab-${slug(g)}" aria-controls="panel-${slug(g)}" aria-selected="${!i}" class="${i ? '' : 'on'}" data-tab="${slug(g)}">${esc(g)}</button>`).join('')}</div></div>
<div class="wrap skill-panels">
${C.skills.map(([g, list], i) => {
    const projs = [...new Set(list.flatMap(([, u]) => u))];
    return `<section class="skill-panel${i ? '' : ' on'}" id="panel-${slug(g)}" role="tabpanel" aria-labelledby="tab-${slug(g)}" data-panel="${slug(g)}">
  <h2 class="skill-group">${esc(g)}</h2>
  <div class="sgraph" data-sgraph>
    <ul class="sg-skills">${list.map(([sk, u, note]) => `<li tabindex="0" data-links="${u.join(' ')}"><span>${esc(sk)}</span><small>${u.length ? `${u.length} project${u.length > 1 ? 's' : ''}` : esc(note || 'Coursework')}</small></li>`).join('')}</ul>
    <svg class="sg-lines" aria-hidden="true"></svg>
    <ul class="sg-projects">${projs.map((u) => `<li data-p="${u}"><a href="${P[u].file}">${thumb(P[u], 56, 42)}<span>${esc(P[u].title)}</span></a></li>`).join('')}</ul>
  </div>
  <ul class="skills sk-list">${list.map(([sk, u, note]) => `<li><span class="sk">${esc(sk)}</span><span class="sk-used">${u.length ? u.map((x) => `<a href="${P[x].file}">${thumb(P[x], 28, 21)}${esc(P[x].title)}</a>`).join('') : `<em>${esc(note || 'Coursework')}</em>`}</span></li>`).join('')}</ul>
</section>`;
  }).join('\n')}
</div>
` + foot({ page: 'skills', file: 'skills.html' });
}

/* ------------------------------------------------------------ courses */
function coursesPage() {
  const cat = { ece: 'ECE', math: 'Math', sci: 'Science', gen: 'General' };
  return head({ title: 'Courses', page: 'courses', file: 'courses.html', og: 'courses', desc: 'Courses Hadi Shmaissani has taken and plans to take in Electrical and Computer Engineering at AUB.' }) + `
${pageHead('Courses', 'My courses by term. Open one for a short description.')}
<section class="wrap"><dl class="figures figures-left">${C.coursesMeta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<dl class="facts">${C.tracks.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
${(() => {
  const total = 173, done = C.terms.filter(([, st]) => st !== 'In progress').reduce((a, [, , l]) => a + l.reduce((b, c) => b + (Number(c[2]) || 0), 0), 0);
  const now = C.terms.filter(([, st]) => st === 'In progress').reduce((a, [, , l]) => a + l.reduce((b, c) => b + (Number(c[2]) || 0), 0), 0);
  const left = total - done - now;
  const pct = (n) => ((n / total) * 100).toFixed(2);
  return `<section class="wrap degree" data-degree>
  <h2 class="sec-title">Degree progress</h2>
  <div class="degree-bar" role="img" aria-label="${done} of ${total} credits completed, ${now ? `${now} in progress, ` : ''}${left} to go"><i class="d-done" style="--w:${pct(done)}%"></i>${now ? `<i class="d-now" style="--w:${pct(now)}%"></i>` : ''}</div>
  <dl class="degree-key"><div><dt><i class="d-done"></i>Completed</dt><dd>${done}</dd></div>${now ? `<div><dt><i class="d-now"></i>This term</dt><dd>${now}</dd></div>` : ''}<div><dt><i class="d-left"></i>To go</dt><dd>${left}</dd></div><div><dt>Total credits</dt><dd>${total}</dd></div></dl>
</section>`;
})()}
${(() => {
  const catOf = (code) => (/^(EECE|CMPS|VIPP)/.test(code) ? 'ece' : /^(MATH|STAT)/.test(code) ? 'math' : /^(PHYS|CHEM)/.test(code) ? 'sci' : 'gen');
  const cols = [...C.terms].reverse().map(([name, status, list]) => ({ label: name, state: status === 'In progress' ? 'now' : 'done', items: list.map(([code, t, cr, c]) => ({ code, t, cat: c })) }))
    .concat(C.plan.map(([name, , list]) => ({ label: name, state: 'plan', items: list.map(([code, t]) => ({ code: code || (/Hardware/.test(t) ? 'Hardware' : 'Elective'), t, cat: code ? catOf(code) : (/Hardware/.test(t) ? 'ece' : 'gen') })) })));
  let n = 0;
  return `<section class="wrap cmap-sec">
  <h2 class="sec-title">Curriculum map</h2>
  <p class="page-sub">One block for each course, from transfer credits to graduation.</p>
  <p class="cmap-legend"><span><i class="cat-ece"></i>ECE</span><span><i class="cat-math"></i>Math</span><span><i class="cat-sci"></i>Science</span><span><i class="cat-gen"></i>General</span>${cols.some((c) => c.state === 'now') ? '<span><i class="lg-now"></i>This term</span>' : ''}<span><i class="lg-plan"></i>Planned</span></p>
  <div class="cmap" data-cmap>${cols.map((col) => `<div class="cm-col cm-${col.state}"><div class="cm-stack">${col.items.map((it) => `<span class="cm-b cat-${it.cat}${it.code.length > 9 ? ' long' : ''}" style="--d:${(n++ * 0.012).toFixed(3)}s" title="${esc(it.code + ', ' + it.t)}"><b>${esc(it.code)}</b></span>`).join('')}</div><p class="cm-term">${esc(col.label.replace('Transferred', 'Transfer'))}</p></div>`).join('')}</div>
</section>`;
})()}
<section class="wrap plan">
  <h2 class="sec-title">Plan to graduation</h2>
  <div class="plan-grid">${C.plan.map(([term, note, list]) => `<div class="plan-term"><h3>${term}</h3><p class="plan-note">${esc(note)}</p><ul>${list.map(([code, t, d]) => `<li>${code ? `<span class="cc">${code}</span>` : ''}<span class="ct">${esc(t)}</span>${d ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>
</section>
<section class="wrap c-head"><h2 class="sec-title">${C.terms.some(([, st]) => st === 'In progress') ? 'Completed and in progress' : 'Completed'}</h2></section>
<section class="wrap c-tools">
  <div class="filters" data-glide role="group" aria-label="Category">${[['all', 'All'], ...Object.entries(cat)].map(([k, l], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-cfilter="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div>
  <input class="search" type="search" placeholder="Search courses" aria-label="Search courses" data-csearch>
</section>
<div data-terms>
${C.terms.map(([name, status, list]) => `<section class="block wrap term" data-term><h2 class="block-title">${name}${status ? `<small>${status}</small>` : ''}</h2><div class="block-body"><ul class="courses">${list.map(([code, t, cr, c, d]) => `<li data-cat="${c}" data-q="${esc((code + ' ' + t).toLowerCase())}">${d ? `<details><summary><span class="cc">${code}</span><span class="ct">${esc(t)}</span><span class="cr">${cr} cr</span></summary><p>${esc(d)} <a href="${C.courseLink(code)}" target="_blank" rel="noopener">Catalogue</a></p></details>` : `<div class="crow"><span class="cc">${code}</span><span class="ct">${esc(t)}</span><span class="cr">${cr} cr</span></div>`}</li>`).join('')}</ul></div></section>`).join('')}
<p class="wrap empty" data-cempty hidden>No course matches that search.</p>
</div>
` + foot({ page: 'courses', file: 'courses.html' });
}

/* ------------------------------------------------------------ journey */
const redirect = (to) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${C.site.name}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${C.site.url}/${to}"></head><body><p><a href="${to}">Continue</a></p></body></html>`;

function journeyPage() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${C.site.name}</title><meta http-equiv="refresh" content="0; url=about.html"><link rel="canonical" href="${C.site.url}/about.html"></head><body><p><a href="about.html">About</a></p></body></html>`;
}

/* ------------------------------------------------------------ contact */
const WAY = {
  linkedin: I('<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.8v5.7M8 7.5v.1M12 16.5v-5.7M12 13.3c0-1.5 1-2.5 2.2-2.5s2.1.9 2.1 2.5v3.2"/>'),
  github: I('<path d="M9.3 20.5v-3.2c-3 .7-3.7-1.4-3.7-1.4M14.7 20.5v-3.7c0-1-.3-1.6-.7-2 2.7-.3 5-1.3 5-5.2 0-1.2-.4-2.2-1.1-3 .1-.4.5-1.5-.1-3 0 0-1.1-.2-3 1.1a10.6 10.6 0 0 0-5.6 0c-1.9-1.3-3-1.1-3-1.1-.6 1.5-.2 2.6-.1 3a4.3 4.3 0 0 0-1.1 3c0 3.9 2.3 4.9 5 5.2-.4.4-.6.9-.7 1.5"/>'),
  phone: I('<path d="M8.2 3.8 10 8 7.8 9.7a12 12 0 0 0 6.5 6.5L16 14l4.2 1.8v3a1.7 1.7 0 0 1-1.9 1.7C10.5 19.9 4.1 13.5 3.5 5.7a1.7 1.7 0 0 1 1.7-1.9Z"/>'),
  gmail: ICON.contact,
};
function contactPage() {
  const [user, host] = C.site.email.split('@');
  const letters = (t) => [...t].map((c) => `<i>${c}</i>`).join('');
  const ways = [['linkedin', 'LinkedIn', C.site.name, C.site.linkedin], ['github', 'GitHub', C.site.github.split('/').pop(), C.site.github], ['phone', 'Phone', C.site.phone, C.site.phoneHref], ['gmail', 'Gmail', C.site.email2, `mailto:${C.site.email2}`]];
  return head({ title: 'Contact', page: 'contact', file: 'contact.html', three: true, og: 'contact', desc: 'Contact Hadi Shmaissani. Open to summer 2027 internships and research.' }) + `
<section class="reach wrap">
  <header class="reach-top"><h1>Contact</h1><p>Open to summer 2027 internships and research. I reply within a day.</p></header>
  <div class="reach-mail"><a class="mail" href="mailto:${C.site.email}" aria-label="${C.site.email}" data-mail><span aria-hidden="true">${letters(user)}<i class="at">@</i></span><span aria-hidden="true">${letters(host)}</span></a>
    <button class="btn solid" type="button" data-copy="${C.site.email}">Copy</button></div>
  <ul class="reach-list">${ways.map(([k, l, t, h]) => `<li><a href="${h}"${h.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}>${WAY[k]}<span>${l}</span><strong>${esc(t)}</strong></a></li>`).join('')}</ul>
  ${ready('cv.pdf') || ready('portfolio.pdf') ? `<div class="actions">${btn('Download CV', 'cv.pdf', 'solid')}${btn('Portfolio PDF', 'portfolio.pdf')}</div>` : ''}
</section>
<div class="earth" data-scene="globe" role="img" aria-label="A globe with a line from Beirut, where I am now, to Barcelona, where I study from spring 2027"><canvas aria-hidden="true"></canvas><p class="pin" data-pin><span class="pin-in"><b>Beirut</b><small data-clock>now</small></span></p><p class="pin left" data-pin><span class="pin-in"><b>Barcelona</b><small>from spring 2027</small></span></p></div>
` + foot({ page: 'contact', file: 'contact.html', three: true });
}

function notFound() {
  return head({ title: 'Not found', page: 'nf', file: '404.html' }) + `
${pageHead('Page not found', 'This page moved or never existed.')}
<div class="wrap actions nf">${btn('Home', 'index.html', 'solid')}${btn('Projects', 'projects.html')}</div>` + foot({ page: 'nf', file: '404.html' });
}

const pages = { 'index.html': home(), 'projects.html': workPage(), 'work.html': redirect('projects.html'), 'about.html': aboutPage(), 'skills.html': skillsPage(), 'courses.html': coursesPage(), 'journey.html': journeyPage(), 'contact.html': contactPage(), '404.html': notFound() };
all.forEach((p) => (pages[p.file] = project(p)));
// RISC-V stays on one line inside headings and leads
const keepWhole = (h) => h.replace(/<(?:h[1-3]\b[^>]*|p class="lead")>[\s\S]*?<\/(?:h[1-3]|p)>/g, (t) => t.replace(/RISC-V(?![^<]*>)/g, '<span class="nb">RISC-V</span>'));
// addresses go out without .html: GitHub Pages answers /projects with projects.html, and the old addresses still open
const clean = (h) => h.replace(/(["'/=])([\w-]+)\.html(?=["'#])/g, (_, q, n) => (n !== 'index' ? q + n : q === '/' ? q : `${q}./`));
for (const [f, h] of Object.entries(pages)) fs.writeFileSync(path.join(out, f), clean(keepWhole(h)));
// what the search field looks through
const find = [...sorted.map((p) => ({ t: nod(p.title), s: nod(p.tagline), h: p.file, k: 'Project', i: small(p), b: p.bg, q: nod([p.stack.join(' '), p.context, C.categories[p.cat]].join(' ')).toLowerCase() })),
  ...C.skills.flatMap(([g, l]) => l.map(([sk, u]) => ({ t: nod(sk), s: nod(g), h: 'skills.html', k: 'Skill', q: u.map((x) => nod(P[x].title)).join(' ').toLowerCase() }))),
  ...C.terms.flatMap(([, , l]) => l.map(([code, t]) => ({ t: nod(t), s: code, h: 'courses.html', k: 'Course', q: '' }))),
  ...[['index.html', 'Home'], ...NAV].map(([h, l]) => ({ t: l, s: '', h, k: 'Page', q: '' }))];
fs.writeFileSync(path.join(out, 'assets/img/favicon.svg'), FAVICON);
fs.writeFileSync(path.join(out, 'assets/data/search.json'), clean(JSON.stringify(find)));
const indexed = ['index.html', 'projects.html', 'about.html', 'skills.html', 'courses.html', 'contact.html', ...all.map((p) => p.file)];
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((f) => `  <url><loc>${C.site.url}/${f === 'index.html' ? '' : f.replace('.html', '')}</loc><priority>${f === 'index.html' ? '1.0' : f.startsWith('project-') ? '0.7' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${C.site.url}/sitemap.xml\n`);
console.log(`built ${Object.keys(pages).length} pages`);
