/* Search, the phone bar, drawer, gallery, hearts, the message form and the small controls. */
(() => {
  'use strict';
  const doc = document.documentElement, body = document.body;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const HAS = window.HAS || {}, motion = !!HAS.motion, gs = window.gsap;
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } } };
  const hold = (on) => HAS.hold && HAS.hold(on);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const KIND = { Skill: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.2 7.2l9.6 3.4M7.2 8l4 8.6"/><circle cx="5.6" cy="6.4" r="2.3"/><circle cx="18.4" cy="11.2" r="2.3"/><circle cx="12" cy="18.6" r="2.3"/></svg>', Course: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.2c3-1 5.6-.8 8 .8 2.4-1.6 5-1.8 8-.8V19c-3-1-5.6-.8-8 .8-2.4-1.6-5-1.8-8-.8ZM12 7v12.8"/></svg>', Page: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h7l4 4V20.5H7ZM14 3.5v4h4"/></svg>' };
  // pull past the end and the thing resists more the further it goes
  const rubber = (d, w = 260) => Math.sign(d) * (1 - 1 / (Math.abs(d) * .55 / w + 1)) * w;

  /* ------------------------------------------------ search */
  let index = null, loading = null;
  const load = () => loading || (loading = fetch('assets/data/search.json').then((r) => r.json()).then((d) => (index = d)).catch(() => (index = [])));
  const find = (q) => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!words.length || !index) return [];
    return index.map((x) => { const t = x.t.toLowerCase(), all = `${t} ${x.s.toLowerCase()} ${x.q}`; if (!words.every((w) => all.includes(w))) return null; let n = x.k === 'Project' ? 3 : x.k === 'Page' ? 2.5 : 1; words.forEach((w) => { n += t.startsWith(w) ? 6 : t.includes(w) ? 4 : 0; }); return [n, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 7).map((x) => x[1]);
  };
  const wire = (input, list, onEmpty) => {
    let at = 0;
    const mark = () => $$('a', list).forEach((a, i) => a.classList.toggle('on', i === at));
    const draw = () => {
      const q = input.value.trim(); if (!q) { list.hidden = true; list.innerHTML = ''; onEmpty && onEmpty(true); return; }
      onEmpty && onEmpty(false); const r = find(q); at = 0; list.hidden = false;
      list.innerHTML = r.length ? r.map((x) => `<a href="${x.h}">${x.i ? `<img src="${x.i}" alt="" width="52" height="40" style="background:${x.b}">` : `<span class="find-k">${KIND[x.k] || ''}</span>`}<span><strong>${esc(x.t)}</strong>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span><em>${x.k}</em></a>`).join('') : `<p class="find-none">Nothing found for “${esc(q)}”.</p>`; mark();
    };
    input.addEventListener('focus', () => load().then(() => input.value && draw())); input.addEventListener('input', () => (index ? draw() : load().then(draw)));
    input.addEventListener('keydown', (e) => { const n = $$('a', list).length; if (!n) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); $$('a', list)[at].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') { e.preventDefault(); $$('a', list)[at].click(); } });
    return draw;
  };
  $$('[data-find]').forEach((box) => {
    const input = $('input', box), list = $('[data-find-list]', box), open = $('[data-find-open]', box), close = $('[data-find-close]', box), draw = wire(input, list);
    const set = (on) => { box.classList.toggle('open', on); open.setAttribute('aria-expanded', String(on)); input.tabIndex = close.tabIndex = on ? 0 : -1; if (on) { load(); input.focus(); } else { input.value = ''; draw(); input.blur(); } };
    open.addEventListener('pointerenter', load, { once: true }); open.addEventListener('click', () => (box.classList.contains('open') ? input.focus() : set(true))); close.addEventListener('click', () => { set(false); open.focus(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) { set(false); open.focus(); } if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && box.offsetParent) { e.preventDefault(); set(true); } });
    document.addEventListener('pointerdown', (e) => { if (box.classList.contains('open') && !box.contains(e.target)) set(false); });
  });

  /* ------------------------------------------------ the phone bar */
  const dock = $('[data-dock]'), phone = matchMedia('(max-width: 860px)');
  if (dock) {
    const bar = $('.dock-bar', dock), pill = $('.dock-pill', dock), items = $$('a.dock-i', dock), more = $('[data-dock-more]', dock), grow = $('[data-dock-grow]', dock);
    const on = () => $('.dock-i.on', dock);
    const place = (el, animate) => { if (!el || !el.offsetWidth) return; pill.style.opacity = 1; pill.style.transition = animate && motion ? 'transform .45s var(--spring), width .45s var(--ease)' : 'none'; pill.style.width = `${el.offsetWidth}px`; pill.style.transform = `translateX(${el.offsetLeft}px)`; };
    place(on()); new ResizeObserver(() => place(on())).observe(bar);
    // shrinks on the way down, comes back on the way up
    let last = scrollY, acc = 0; addEventListener('scroll', () => { const d = scrollY - last; last = scrollY; acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; if (!dock.classList.contains('open')) { if (acc > 40 && scrollY > 120) dock.classList.add('small'); if (acc < -24 || scrollY < 80) dock.classList.remove('small'); } }, { passive: true });
    let shade = null, timer = 0;
    const input = $('[data-dock-search]', dock), list = $('.dock-list', dock), links = $('.dock-links', dock);
    const fit = () => { if (dock.classList.contains('open')) grow.style.height = `${[...grow.children].reduce((a, c) => a + (c.hidden ? 0 : c.offsetHeight), 0)}px`; };
    wire(input, list, (empty) => { links.hidden = !empty; links.style.display = empty ? '' : 'none'; requestAnimationFrame(fit); });
    const set = (open) => {
      clearTimeout(timer); more.setAttribute('aria-expanded', String(open)); more.innerHTML = open ? X : more.dataset.i;
      if (open) { closePop(); grow.hidden = false; grow.getBoundingClientRect(); dock.classList.remove('small'); dock.classList.add('open'); fit(); load(); shade = document.createElement('div'); shade.className = 'shade'; shade.style.zIndex = 59; shade.addEventListener('pointerdown', () => set(false)); body.append(shade); }
      else { dock.classList.remove('open'); grow.style.height = '0'; input.blur(); input.value = ''; input.dispatchEvent(new Event('input')); timer = setTimeout(() => (grow.hidden = true), motion ? 500 : 0); shade && shade.remove(); shade = null; }
      hold(open);
    };
    more.dataset.i = more.innerHTML; more.addEventListener('click', () => set(!dock.classList.contains('open')));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && dock.classList.contains('open')) { set(false); more.focus(); } });
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { const k = innerHeight - visualViewport.height - visualViewport.offsetTop; dock.style.transform = k > 80 ? `translateY(${-k}px)` : ''; });
    // flick the open bar down to close it
    let g0 = null; grow.addEventListener('pointerdown', (e) => { if (e.target.closest('.dock-list, input, button')) return; g0 = { y: e.clientY, t: e.timeStamp, h: grow.offsetHeight }; });
    addEventListener('pointermove', (e) => { if (!g0) return; const d = e.clientY - g0.y; if (Math.abs(d) < 5) return; g0.moved = 1; grow.style.transition = 'none'; grow.style.height = `${d > 0 ? g0.h - d : g0.h + rubber(-d, 90)}px`; });
    addEventListener('pointerup', (e) => { if (!g0) return; const d = e.clientY - g0.y, v = d / Math.max(1, e.timeStamp - g0.t); grow.style.transition = ''; const m = g0.moved; g0 = null; if (!m) return; (d > 110 || v > .5) ? set(false) : fit(); });
    grow.addEventListener('click', (e) => { if (g0 && g0.moved) e.preventDefault(); }, true);

    // press and hold a tab for shortcuts
    let pop = null, press = 0, held = false; const closePop = () => { pop && pop.remove(); pop = null; };
    items.forEach((a) => {
      const opts = JSON.parse(a.dataset.hold || '[]');
      const show = () => { held = true; closePop(); if (!opts.length) return; navigator.vibrate && navigator.vibrate(12); pop = document.createElement('div'); pop.className = 'hold-pop'; pop.innerHTML = opts.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join(''); dock.append(pop); const c = a.offsetLeft + a.offsetWidth / 2, w = pop.offsetWidth, x = Math.max(0, Math.min(dock.offsetWidth - w, c - w / 2)); pop.style.left = `${x}px`; pop.style.setProperty('--ox', `${c - x}px`); };
      a.addEventListener('contextmenu', (e) => e.preventDefault());
      a.addEventListener('pointerdown', () => { held = false; press = setTimeout(show, 420); a.classList.remove('hit'); void a.offsetWidth; a.classList.add('hit'); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => a.addEventListener(n, () => clearTimeout(press)));
      a.addEventListener('click', (e) => { if (held) { e.preventDefault(); held = false; return; } closePop(); if (a.classList.contains('on') && a.getAttribute('aria-current')) { e.preventDefault(); HAS.top ? HAS.top() : scrollTo({ top: 0, behavior: 'smooth' }); return; } items.forEach((x) => x.classList.toggle('on', x === a)); place(a, true); const i = items.indexOf(a), was = items.findIndex((x) => x.getAttribute('aria-current')); if (was >= 0) go(i > was ? 'next' : 'prev'); });
      a.setAttribute('draggable', 'false');
    });
    document.addEventListener('pointerdown', (e) => { if (pop && !pop.contains(e.target)) closePop(); });
  }

  /* ------------------------------------------------ phone: swipe sideways between pages, or back from a project */
  const go = (dir) => { try { sessionStorage.setItem('go', dir); } catch (e) { /* storage off */ } };
  {
    const order = ['index.html', 'projects.html', 'about.html', 'skills.html', 'courses.html', 'contact.html'], here = location.pathname.split('/').pop() || 'index.html', project = body.dataset.page === 'project';
    const i = order.indexOf(here), to = project ? { prev: 'projects.html' } : i < 0 ? {} : { prev: order[i - 1], next: order[i + 1] }, main = $('main');
    const scrolls = (el) => { for (; el && el !== main && el !== body; el = el.parentElement) { if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; if (el.matches('canvas, input, textarea, .ring-stage, .demo, .xray, .seg, [data-shots]')) return true; } return false; };
    let s = null;
    addEventListener('touchstart', (e) => { const t = e.touches[0]; s = null; if (!phone.matches || e.touches.length > 1 || body.classList.contains('drawer-open') || t.clientX < 24 || t.clientX > innerWidth - 24 || e.target.closest('.dock, .box, .nav, .local, .drawer, .hw-stage') || scrolls(e.target)) return; s = { x: t.clientX, y: t.clientY, t: e.timeStamp, lock: 0 }; }, { passive: true });
    addEventListener('touchmove', (e) => { if (!s) return; const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; if (!s.lock) { if (Math.hypot(dx, dy) < 12) return; if (Math.abs(dx) < Math.abs(dy) * 1.6) { s = null; return; } s.lock = 1; hold(true); main.style.transition = 'none'; } s.dx = dx; main.style.translate = `${(to[dx > 0 ? 'prev' : 'next'] ? dx * .55 : rubber(dx, 90))}px 0`; }, { passive: true });
    const end = (e) => { if (!s || !s.lock) { s = null; return; } const { dx, t } = s, dir = dx > 0 ? 'prev' : 'next', v = Math.abs(dx) / Math.max(1, e.timeStamp - t); s = null; hold(false); if (to[dir] && (Math.abs(dx) > innerWidth * .32 || (v > .55 && Math.abs(dx) > 50))) { go(dir); location.href = to[dir]; return; } main.style.transition = motion ? 'translate .5s var(--spring)' : ''; main.style.translate = '0 0'; setTimeout(() => { main.style.translate = ''; main.style.transition = ''; }, 520); };
    addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', () => { if (s && s.lock) { hold(false); main.style.translate = ''; } s = null; }, { passive: true });
    addEventListener('pageshow', () => { if (main) main.style.translate = ''; });
  }

  /* phone: the page title shrinks into the bar */
  const h1 = $('.page-head .page-title, .about .page-title'), nav = $('[data-nav]');
  if (h1 && nav) { const f = () => { if (!phone.matches) { h1.style.scale = ''; nav.classList.remove('titled'); return; } const k = Math.min(1, Math.max(0, scrollY / Math.max(1, h1.offsetTop + h1.offsetHeight - 60))); if (motion && !h1.closest('.about')) h1.style.scale = (1 - k * .62).toFixed(3); nav.classList.toggle('titled', h1.getBoundingClientRect().bottom < 46); }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f(); }

  /* ------------------------------------------------ project pages: every project in a drawer */
  const drawer = $('[data-drawer]');
  if (drawer) {
    document.body.append(drawer); const btn = $('[data-drawer-open]'); let shade = null, d0 = null;
    const set = (on) => { if (on === body.classList.contains('drawer-open')) return; drawer.hidden = false; drawer.getBoundingClientRect(); body.classList.toggle('drawer-open', on); btn.setAttribute('aria-expanded', String(on)); hold(on); body.style.removeProperty('--dx'); if (on) { shade = document.createElement('div'); shade.className = 'shade'; shade.addEventListener('click', () => set(false)); body.append(shade); const c = $('[aria-current]', drawer); c && c.scrollIntoView({ block: 'center' }); $('[data-drawer-close]').focus({ preventScroll: true }); } else { shade && shade.remove(); btn.focus({ preventScroll: true }); setTimeout(() => { if (!body.classList.contains('drawer-open')) drawer.hidden = true; }, 560); } };
    btn.addEventListener('click', () => set(true)); $('[data-drawer-close]').addEventListener('click', () => set(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    // follow the finger; a flick is enough to close it
    addEventListener('pointerdown', (e) => { if (body.classList.contains('drawer-open') && e.pointerType !== 'mouse') d0 = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
    addEventListener('pointermove', (e) => { if (!d0) return; const dx = e.clientX - d0.x; if (!d0.on) { if (Math.abs(e.clientY - d0.y) > 12) { d0 = null; return; } if (Math.abs(dx) < 10) return; d0.on = 1; body.classList.add('dragging'); } body.style.setProperty('--dx', `${dx > 0 ? rubber(dx, 60) : dx}px`); });
    const up = (e) => { if (!d0) return; const dx = e.clientX - d0.x, v = dx / Math.max(1, e.timeStamp - d0.t), on = d0.on; d0 = null; body.classList.remove('dragging'); if (!on) return; if (dx < -120 || v < -.45) set(false); else body.style.setProperty('--dx', '0px'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ------------------------------------------------ gallery */
  const shots = $('[data-shots]');
  $$('.sk-wait').forEach((w) => { const im = $('img', w), done = () => w.classList.remove('sk-wait'); if (im.complete && im.naturalWidth) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); } });
  if (shots) {
    const prev = $('[data-shots-prev]'), next = $('[data-shots-next]'), step = () => (shots.querySelector('.shot')?.getBoundingClientRect().width || 600) + 20, max = () => shots.scrollWidth - shots.clientWidth;
    const upd = () => { if (!prev) return; prev.disabled = shots.scrollLeft < 8; next.disabled = shots.scrollLeft > max() - 8; };
    prev && prev.addEventListener('click', () => shots.scrollBy({ left: -step(), behavior: 'smooth' })); next && next.addEventListener('click', () => shots.scrollBy({ left: step(), behavior: 'smooth' })); shots.addEventListener('scroll', upd, { passive: true }); upd();
    let g = null, dragged = false;
    shots.addEventListener('dragstart', (e) => e.preventDefault()); // the browser's own picture drag would cut ours short
    shots.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; g = { x: e.clientX, s: shots.scrollLeft, lx: e.clientX, lt: e.timeStamp, v: 0 }; dragged = false; });
    addEventListener('pointermove', (e) => { if (!g) return; const d = g.x - e.clientX; if (!dragged && Math.abs(d) < 5) return; dragged = true; shots.classList.add('grab'); g.v = (g.lx - e.clientX) / Math.max(1, e.timeStamp - g.lt); g.lx = e.clientX; g.lt = e.timeStamp; const want = g.s + d, m = max(), over = want < 0 ? want : want > m ? want - m : 0; shots.scrollLeft = want; shots.style.setProperty('--pull', `${-rubber(over, 150)}px`); });
    addEventListener('pointerup', () => { if (!g) return; const v = g.v; g = null; if (!dragged) return; const o = { p: parseFloat(shots.style.getPropertyValue('--pull')) || 0 }; const back = () => shots.style.setProperty('--pull', `${o.p}px`); if (gs && motion) gs.to(o, { p: 0, duration: .7, ease: 'elastic.out(1, .7)', onUpdate: back }); else { o.p = 0; back(); } const w = step(), i = Math.round((shots.scrollLeft + v * 260) / w); shots.scrollTo({ left: i * w, behavior: motion ? 'smooth' : 'auto' }); setTimeout(() => { shots.classList.remove('grab'); dragged = false; }, 420); });

    // open a picture where it stands, throw it any way to close it
    const open = (w) => {
      const im = $('img', w), box = document.createElement('div'); box.className = 'box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', im.alt);
      const big = new Image(); big.src = im.src; big.alt = im.alt; big.draggable = false; const x = document.createElement('button'); x.className = 'round'; x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = X; const cap = document.createElement('p'); cap.textContent = im.alt; box.append(big, x, cap); hold(true); body.append(box); x.focus();
      const a = im.getBoundingClientRect(), z = () => { const b = big.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, s: Math.min(a.width / Math.max(1, b.width), a.height / Math.max(1, b.height)) }; };
      const M = (p) => `translate(${p.x}px, ${p.y}px) scale(${p.s || 1}) rotate(${p.r || 0}deg)`;
      if (motion) big.decode().catch(() => 0).then(() => { const p = z(); big.animate([{ transform: M(p) }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.22, 1, .36, 1)' }); box.animate([{ background: 'rgba(8,8,10,0)' }, {}], { duration: 300 }); });
      let shut = false; const close = (v) => { if (shut) return; shut = true; removeEventListener('keydown', key); hold(false); w.focus({ preventScroll: true }); if (!motion) return box.remove(); const from = getComputedStyle(big).transform, to = v ? M({ x: v.x + v.vx * 420, y: v.y + v.vy * 420, s: .8, r: v.vx * 9 }) : M(z()); box.animate([{}, { background: 'rgba(8,8,10,0)' }], { duration: 260, fill: 'forwards' }); big.animate([{ transform: from, opacity: 1 }, { transform: to, opacity: v ? 0 : 1 }], { duration: v ? 280 : 340, easing: 'cubic-bezier(.3, .6, .3, 1)', fill: 'forwards' }).onfinish = () => box.remove(); };
      const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { e.preventDefault(); x.focus(); } }; addEventListener('keydown', key); x.addEventListener('click', () => close());
      let p = null, moved = 0; box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; p = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, vx: 0, vy: 0 }; moved = 0; box.setPointerCapture(e.pointerId); });
      box.addEventListener('pointermove', (e) => { if (!p) return; const dt = Math.max(1, e.timeStamp - p.t); p.vx = p.vx * .4 + (e.clientX - p.lx) / dt * .6; p.vy = p.vy * .4 + (e.clientY - p.ly) / dt * .6; p.lx = e.clientX; p.ly = e.clientY; p.t = e.timeStamp; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved = Math.max(moved, Math.hypot(dx, dy)); big.style.transform = M({ x: dx, y: dy, s: 1 - Math.min(.2, moved / 2400), r: dx * .012 }); box.style.setProperty('--k', String(1 - Math.min(.6, moved / 700))); });
      box.addEventListener('pointerup', (e) => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, v = Math.hypot(p.vx, p.vy), q = p; p = null; if (moved < 6) return close(); if (v > .55 || Math.hypot(dx, dy) > 190) return close({ x: dx, y: dy, vx: q.vx || dx / 300, vy: q.vy || dy / 300 }); box.style.setProperty('--k', '1'); const f = big.style.transform; big.style.transform = ''; motion && big.animate([{ transform: f }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.3, 1.4, .4, 1)' }); });
    };
    $$('[data-zoom]').forEach((w) => { w.addEventListener('click', () => !dragged && open(w)); w.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(w); } }); });
  }

  /* ------------------------------------------------ hearts: saved projects travel to the contact page */
  const saved = () => store.get('saved', []);
  const badges = (bump) => { const n = saved().length; $$('[data-saved-n]').forEach((b) => { b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', `${n} saved`); if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }); };
  badges(); $$('[data-save]').forEach((b) => {
    b.setAttribute('aria-pressed', String(saved().some((x) => x[0] === b.dataset.save)));
    b.addEventListener('click', (e) => {
      e.preventDefault(); const l = saved(), on = !l.some((x) => x[0] === b.dataset.save); store.set('saved', on ? [...l, [b.dataset.save, b.dataset.name]] : l.filter((x) => x[0] !== b.dataset.save)); b.setAttribute('aria-pressed', String(on));
      const to = $$('[data-saved-n]').map((n) => n.parentElement).find((n) => n.offsetWidth); if (!on || !motion || !to) return badges(on);
      if (nav && !nav.classList.contains('nav-static')) nav.classList.remove('hide');
      const a = b.getBoundingClientRect(), z = to.getBoundingClientRect(), f = document.createElement('div'); f.className = 'flyer'; f.innerHTML = `<svg viewBox="0 0 24 24">${$('.rim', b).outerHTML.replace('class="rim"', '')}</svg>`; body.append(f); const x0 = a.left + 11, y0 = a.top + 11, x1 = z.left + z.width / 2 - 13, y1 = z.top + z.height / 2 - 13;
      const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t, cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 60; return { transform: `translate(${u * u * x0 + 2 * u * t * cx + t * t * x1}px, ${u * u * y0 + 2 * u * t * cy + t * t * y1}px) scale(${1 + Math.sin(t * Math.PI) * .5 - t * .4})` }; });
      setTimeout(() => (f.animate(P, { duration: 760, easing: 'cubic-bezier(.5, 0, .4, 1)', fill: 'both' }).onfinish = () => { f.remove(); badges(true); }), 260); f.style.opacity = 0; setTimeout(() => (f.style.opacity = 1), 265);
    });
  });

  /* ------------------------------------------------ write to me */
  const comp = $('[data-compose]');
  if (comp) {
    let topic = 'Internship'; const subjects = { Internship: 'Internship opportunity', Research: 'Research collaboration', 'A project': 'Project idea', 'Something else': 'Hello' };
    const name = $('[data-cname]', comp), msg = $('[data-cmsg]', comp), send = $('[data-csend]', comp), note = $('[data-send-note]', comp), clear = $('[data-hold-clear]', comp), mark = $('[data-postmark]', comp), box = $('[data-saved]', comp), label = send.innerHTML;
    $$('[data-topic]', comp).forEach((b) => b.addEventListener('click', () => { topic = b.dataset.topic; $$('[data-topic]', comp).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); }));
    const chips = () => { const l = saved(); box.hidden = !l.length; $('ul', box).innerHTML = l.map(([s, t]) => `<li><button type="button" data-drop="${esc(s)}" aria-label="Remove ${esc(t)}">${esc(t)}${X}</button></li>`).join(''); }; chips();
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-drop]'); if (!b) return; store.set('saved', saved().filter((x) => x[0] !== b.dataset.drop)); chips(); badges(); });
    const typed = () => { clear.hidden = !(name.value || msg.value); }; [name, msg].forEach((f) => f.addEventListener('input', () => { typed(); note.textContent = ''; })); typed();
    const wait = (ms) => new Promise((r) => setTimeout(r, motion ? ms : 0));
    send.addEventListener('click', async () => {
      const m = msg.value.trim(), n = name.value.trim();
      if (!m) { note.textContent = 'Write a few words first.'; msg.classList.remove('shake'); void msg.offsetWidth; if (motion) msg.classList.add('shake'); msg.focus(); return; }
      const list = saved(), subject = subjects[topic] + (n ? `, from ${n}` : ''), text = m + (list.length ? `\n\nProjects I saved: ${list.map((x) => x[1]).join(', ')}` : '') + (n ? `\n\n${n}` : '');
      // the button shows each step while it happens
      send.classList.add('busy'); const say = (t, d) => { $('span', send).textContent = t; send.style.setProperty('--done', d); };
      // a small wind up before it goes
      if (motion) send.animate([{ scale: '1' }, { scale: '.92 .96', offset: .55 }, { scale: '1.03 1', offset: .8 }, { scale: '1' }], { duration: 420, easing: 'ease-in-out' });
      await wait(230);
      say('Adding your topic', .3); await wait(360); if (list.length) { say('Adding saved projects', .6); await wait(360); } say('Opening your email app', 1); await wait(420);
      location.href = `mailto:${comp.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      send.classList.add('sent'); send.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M4.5 12.8l4.9 4.9L19.5 7"/></svg></span>'; send.setAttribute('aria-label', 'Opened');
      const d = new Date(); $('[data-pm-day]', mark).textContent = d.toLocaleDateString('en-GB', { timeZone: 'Asia/Beirut', day: 'numeric', month: 'short' }).toUpperCase(); $('[data-pm-year]', mark).textContent = d.toLocaleDateString('en-GB', { timeZone: 'Asia/Beirut', year: 'numeric' }); mark.classList.add('on'); note.textContent = 'It is ready in your email app. Press send there.';
      setTimeout(() => { send.classList.remove('sent', 'busy'); send.innerHTML = label; send.removeAttribute('aria-label'); send.style.setProperty('--done', 0); }, 3600);
    });
    // hold for a second to clear, let go to keep
    let t = 0; const down = (e) => { if (e.type === 'keydown' && (e.repeat || !/^( |Enter)$/.test(e.key))) return; if (e.type === 'keydown') e.preventDefault(); clear.classList.add('down'); clearTimeout(t); t = setTimeout(() => { name.value = msg.value = ''; clear.classList.remove('down'); typed(); mark.classList.remove('on'); note.textContent = 'Cleared.'; msg.focus(); }, 1000); }, off = () => { clearTimeout(t); clear.classList.remove('down'); };
    clear.addEventListener('pointerdown', down); clear.addEventListener('keydown', down); ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((n) => clear.addEventListener(n, off)); clear.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* back to top: the footer dips, then the page goes up */
  $$('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
    if (!motion || !HAS.top) return;
    e.preventDefault(); e.stopImmediatePropagation();
    a.closest('.foot').animate([{ transform: 'none' }, { transform: 'translateY(22px)', offset: .5 }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.4, 0, .4, 1)' });
    setTimeout(HAS.top, 200);
  }, true));

  /* phone: the curriculum map opens on this term */
  const map = $('[data-cmap]'), now = map && $('.cm-now', map);
  if (now && map.scrollWidth > map.clientWidth + 8) map.scrollLeft = now.offsetLeft - map.offsetLeft - (map.clientWidth - now.offsetWidth) / 2;

  /* ------------------------------------------------ sliders: the value leans with the speed of the hand */
  let bub = null;
  document.addEventListener('pointerdown', (e) => {
    const r = e.target.closest && e.target.closest('input[type="range"]'); if (!r || !motion) return;
    bub && bub.el.remove(); const el = document.createElement('div'); el.className = 'bubble'; el.setAttribute('aria-hidden', 'true'); body.append(el); const b = (bub = { el, r, x: null, a: 0, v: 0, live: true }), out = r.closest('.dm-slider') && $('output', r.closest('.dm-slider'));
    const run = () => { if (!el.isConnected) return; const q = r.getBoundingClientRect(), k = (r.value - r.min) / ((r.max || 100) - r.min || 1), x = q.left + 10 + k * (q.width - 20); if (b.x === null) b.x = x; const dv = x - b.x; b.x = x; const want = Math.max(-34, Math.min(34, -dv * 2.6)); b.v = (b.v + (want - b.a) * .22) * .74; b.a += b.v; el.textContent = out ? out.textContent : r.value; const w = el.offsetWidth; el.style.transform = `translate(${x - w / 2}px, ${q.top - 40}px) rotate(${b.a.toFixed(1)}deg)`; requestAnimationFrame(run); }; run();
    el.animate([{ scale: .4, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3, 1.5, .5, 1)' });
    const end = () => { removeEventListener('pointerup', end); removeEventListener('pointercancel', end); setTimeout(() => (el.animate([{ opacity: 1 }, { opacity: 0, scale: .6 }], { duration: 180, fill: 'forwards' }).onfinish = () => el.remove()), 260); }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });
})();
