/* hadialshmaissani.com */
(() => {
  'use strict';
  const doc = document.documentElement, body = document.body;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const gs = window.gsap, ST = window.ScrollTrigger;
  let motion = doc.classList.contains('motion');
  if (!gs || !ST) { doc.classList.remove('motion'); motion = false; }
  window.HAS = { settle: () => (t) => 1 - Math.pow(1 - t, 3), motion };

  /* digits that turn like a counter: each figure is a column of 0 to 9 that rolls to its number */
  const roll = window.HAS.roll = (el, text) => {
    const t = String(text), shape = t.replace(/\d/g, '0');
    if (el.dataset.shape !== shape) {
      el.dataset.shape = shape; el.classList.add('roll');
      el.innerHTML = [...t].map((c) => /\d/.test(c) ? `<span class="dg-col"><b>${[...'0123456789'].map((d) => `<i>${d}</i>`).join('')}</b></span>` : `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
      el._cols = $$('.dg-col b', el);
    }
    const digits = t.match(/\d/g) || []; el._cols.forEach((c, i) => { c.style.transform = `translateY(${-digits[i]}em)`; });
  };

  /* smooth scroll */
  let lenis = null;
  window.HAS.hold = (stop) => { if (lenis) stop ? lenis.stop() : lenis.start(); };
  if (motion) {
    gs.registerPlugin(ST);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on('scroll', ST.update);
      gs.ticker.add((t) => lenis.raf(t * 1000));
      gs.ticker.lagSmoothing(0);
    }
  }

  /* in-page links scroll smoothly and clear the sticky bar */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const el = id === '#top' ? body : $(id);
    if (!el) return;
    e.preventDefault();
    const off = $('.local') ? 64 : 72;
    if (lenis) lenis.scrollTo(el === body ? 0 : el, { offset: -off, duration: 1.2 });
    else scrollTo({ top: el === body ? 0 : el.getBoundingClientRect().top + scrollY - off, behavior: motion ? 'smooth' : 'auto' });
  });
  if (/^#[a-z][\w-]*$/.test(location.hash) && $(location.hash)) setTimeout(() => { const el = $(location.hash); lenis ? lenis.scrollTo(el, { offset: -64, immediate: true }) : el.scrollIntoView(); }, 60);

  window.HAS.top = () => (lenis ? lenis.scrollTo(0, { duration: 1.2 }) : scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }));

  /* nav: dark over dark sections, hides on the way down */
  const nav = $('[data-nav]');
  const darks = $$('[data-tone="dark"]').filter((el) => !el.closest('.tile-card, .ring-card, .cards'));
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const over = darks.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 26 && r.bottom >= 26; });
    nav.classList.toggle('dark', over);
    if (!nav.classList.contains('nav-static') && !$('.find.open', nav)) nav.classList.toggle('hide', y > last && y > 400 && innerWidth > 860);
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* dark mode: the new colours open out of the switch that was pressed */
  let makeFade = null;
  const tbs = $$('[data-theme-btn]');
  const setTheme = (dark) => {
    doc.classList.toggle('theme-dark', dark);
    tbs.forEach((b) => b.setAttribute('aria-checked', String(dark)));
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* storage off */ }
    const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#0b0b0d' : '#f5f5f7');
    if (makeFade) makeFade();
    onScroll();
  };
  tbs.forEach((b) => {
    b.setAttribute('aria-checked', String(doc.classList.contains('theme-dark')));
    b.addEventListener('click', () => {
      const dark = !doc.classList.contains('theme-dark');
      if (!motion || !document.startViewTransition) return setTheme(dark);
      const q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      doc.classList.add('theming');
      const vt = document.startViewTransition(() => setTheme(dark));
      vt.ready.then(() => doc.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.5, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
      vt.finished.finally(() => doc.classList.remove('theming'));
    });
  });
  if (doc.classList.contains('theme-dark')) { const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#0b0b0d'); }

  /* a pill that glides to the chosen button */
  const gliders = $$('[data-glide]').map((box) => {
    const pill = document.createElement('span'); pill.className = 'glide'; pill.setAttribute('aria-hidden', 'true');
    let was = null;
    const move = (animate) => {
      const b = $('button.on', box); if (!b || !b.offsetWidth) return;
      const to = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight };
      const now = was && pill.getBoundingClientRect(), base = box.getBoundingClientRect();
      Object.assign(pill.style, { width: `${to.w}px`, height: `${to.h}px`, transform: `translate(${to.x}px, ${to.y}px)` });
      if (animate && motion && was) {
        // starts from wherever the pill is right now, so a second tap turns it around mid way
        const fx = now.left - base.left - box.clientLeft + box.scrollLeft, fy = now.top - base.top - box.clientTop;
        pill.getAnimations().forEach((a) => a.cancel());
        pill.animate([{ transform: `translate(${fx}px, ${fy}px)`, width: `${now.width}px`, height: `${now.height}px` }, { transform: `translate(${to.x}px, ${to.y}px)`, width: `${to.w}px`, height: `${to.h}px` }], { duration: 480, easing: 'cubic-bezier(.3, 1.25, .4, 1)' });
      }
      was = to;
    };
    box.prepend(pill); box.classList.add('gliding'); move(false);
    $$('button', box).forEach((b) => new MutationObserver(() => { if (b.classList.contains('on')) move(true); }).observe(b, { attributes: true, attributeFilter: ['class'] }));
    new ResizeObserver(() => move(false)).observe(box);
    return move;
  });
  if (document.fonts) document.fonts.ready.then(() => gliders.forEach((m) => m(false)));

  /* the picture on a tapped project tile is the one that grows into the next page */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="project-"]');
    if (!a || e.defaultPrevented) return;
    const pic = $('.tile-media, .rc-media', a.closest('.tile, .ring-card') || a);
    if (!pic || !pic.offsetWidth) return;
    $$('.p-hero-media, .tile-media, .rc-media').forEach((m) => (m.style.viewTransitionName = m === pic ? 'shot' : 'none'));
  });

  /* figures like 4.0, 2nd, +0.268, 29.3 s roll in from zero */
  const countUp = (el) => { const raw = el.dataset.v; if (raw) requestAnimationFrame(() => requestAnimationFrame(() => roll(el, raw))); };
  const io = (els, fn, margin = '0px 0px -12% 0px') => {
    const ob = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { ob.unobserve(x.target); fn(x.target); } }), { rootMargin: margin });
    els.forEach((el) => ob.observe(el));
  };

  const start = () => {
    if (!motion) return;

    // home hero: the chip turns while the name gives way to the intro
    const hero = $('[data-hero]');
    if (hero) {
      $('[data-hero-copy]').classList.add('in');
      gs.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
        .to('[data-hero-copy]', { yPercent: -60, opacity: 0, ease: 'power1.in', duration: 0.4 }, 0.05)
        .fromTo('[data-hero-after]', { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'power2.out', duration: 0.2 }, 0.76)
        .to({}, { duration: 0.04 });

      // below the hero the page fades from black to its own colour instead of cutting
      const intro = $('[data-intro]');
      let fade = null;
      makeFade = () => {
        if (fade) { fade.scrollTrigger && fade.scrollTrigger.kill(); fade.kill(); }
        body.style.backgroundColor = ''; intro.style.removeProperty('--ink'); intro.style.removeProperty('--ink-3'); intro.style.removeProperty('--line');
        const cs = getComputedStyle(doc), v = (n) => cs.getPropertyValue(n).trim();
        fade = gs.timeline({ scrollTrigger: { trigger: intro, start: 'top bottom', end: 'top 30%', scrub: true } })
          .fromTo(body, { backgroundColor: '#000000' }, { backgroundColor: v('--paper'), ease: 'none', duration: 1 }, 0)
          .fromTo(intro, { '--ink': '#f5f5f7', '--ink-3': '#a1a1a6', '--line': '#3a3a3c' }, { '--ink': v('--ink'), '--ink-3': v('--ink-3'), '--line': v('--line'), ease: 'none', duration: 1 }, 0)
          .fromTo('[data-hero-after] > *', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.45, immediateRender: false }, 0);
        ST.refresh();
      };
      if (intro) makeFade();
    }

    // statements light up word by word with the scroll
    $$('[data-words]').forEach((el) => {
      el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
      gs.fromTo($$('.w', el), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 } });
    });

    $$('[data-count]').forEach((el) => { const raw = el.textContent.trim(); if (!/\d/.test(raw) || / to /.test(raw)) return; el.dataset.v = raw; el.setAttribute('aria-label', raw); roll(el, raw.replace(/\d/g, '0')); $$('b', el).forEach((c, i) => (c.style.transitionDuration = `${1.1 + i * .22}s`)); });
    io($$('[data-count]'), countUp);

    // page titles rise once
    $$('.page-title').forEach((t) => { t.innerHTML = `<span class="pt">${t.innerHTML}</span>`; requestAnimationFrame(() => t.classList.add('in')); });
    $$('.page-sub').forEach((t) => requestAnimationFrame(() => t.classList.add('in')));

    // about: the experience timeline draws itself with the scroll
    const tl = $('[data-timeline]');
    if (tl) {
      const fill = $('.tl-fill', tl), items = $$('li', tl);
      ST.create({ trigger: tl, start: 'top 72%', end: 'bottom 60%', scrub: 0.4, onUpdate: (st) => {
        fill.style.transform = `scaleY(${st.progress})`;
        const reach = st.progress * tl.offsetHeight;
        items.forEach((li) => li.classList.toggle('on', li.offsetTop + 10 <= reach + 2));
      } });
    }

    // project pages: diagrams draw themselves in
    io($$('[data-dg]'), (el) => el.classList.add('in'), '0px 0px -20% 0px');

    // courses: course blocks drop into their terms
    io($$('[data-cmap]'), (el) => el.classList.add('in'), '0px 0px -15% 0px');

    // about: the portrait settles as the page scrolls
    $$('[data-parallax] img').forEach((img) => gs.fromTo(img, { scale: 1.14, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));

    // courses: degree progress fills when it comes into view
    io($$('[data-degree]'), (el) => el.classList.add('in'), '0px 0px -20% 0px');
    setTimeout(() => ST.refresh(), 400);
  };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve()).then(start);

  /* looping recordings play only while on screen */
  const vids = $$('video[data-loop]');
  if (vids.length) {
    if (!motion) vids.forEach((v) => (v.controls = true));
    else {
      const ob = new IntersectionObserver((en) => en.forEach((x) => {
        const v = x.target;
        if (x.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => (v.controls = true)); }
        else v.pause();
      }), { threshold: 0.25 });
      vids.forEach((v) => ob.observe(v));
    }
  }

  /* project pages: reading progress under the sticky bar */
  const prog = $('[data-progress]');
  if (prog) {
    const upd = () => { const h = doc.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* contact: local time in Beirut */
  const clock = $('[data-clock]');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: 'numeric', minute: '2-digit', hour12: true });
    const tick = () => { clock.textContent = `${f.format(new Date())} in Beirut right now`; };
    tick(); setInterval(tick, 20000);
  }

  /* about: certificates, one tab at a time */
  $$('[data-ctabs]').forEach((box) => {
    const btns = $$('[data-ct]', box), panels = $$('[data-cp]', box);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      panels.forEach((p) => p.classList.toggle('on', p.dataset.cp === b.dataset.ct));
      ST && ST.refresh && ST.refresh();
    }));
  });

  /* skills: lines from each skill to the projects that used it */
  const NS = 'http://www.w3.org/2000/svg';
  const drawGraph = (g, animate) => {
    if (!g || !g.offsetParent) return;
    const svg = $('.sg-lines', g), box = g.getBoundingClientRect();
    const projects = Object.fromEntries($$('.sg-projects li', g).map((li) => [li.dataset.p, li]));
    svg.innerHTML = '';
    g.classList.remove('drawn');
    $$('.sg-skills li', g).forEach((li, si) => {
      const a = li.getBoundingClientRect();
      (li.dataset.links || '').split(' ').filter(Boolean).forEach((slug, k) => {
        const pl = projects[slug]; if (!pl) return;
        const b = pl.getBoundingClientRect();
        const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top, dx = (x2 - x1) * 0.5;
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', `M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
        path.setAttribute('pathLength', '1');
        path.dataset.s = si; path.dataset.p = slug;
        path.style.transitionDelay = animate ? `${(si * 0.06 + k * 0.03).toFixed(2)}s` : '0s';
        svg.appendChild(path);
      });
    });
    if (animate && motion) requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('drawn')));
    else g.classList.add('drawn');
  };
  $$('[data-sgraph]').forEach((g) => {
    const skills = $$('.sg-skills li', g), projs = $$('.sg-projects li', g);
    const clear = () => { g.classList.remove('focus'); $$('.hl', g).forEach((x) => x.classList.remove('hl')); };
    const focusSkill = (si) => {
      clear(); g.classList.add('focus');
      skills[si].classList.add('hl');
      $$(`path[data-s="${si}"]`, g).forEach((p) => { p.classList.add('hl'); const pl = projs.find((x) => x.dataset.p === p.dataset.p); pl && pl.classList.add('hl'); });
    };
    const focusProject = (slug) => {
      clear(); g.classList.add('focus');
      projs.find((x) => x.dataset.p === slug).classList.add('hl');
      $$(`path[data-p="${slug}"]`, g).forEach((p) => { p.classList.add('hl'); skills[+p.dataset.s].classList.add('hl'); });
    };
    skills.forEach((li, i) => { li.addEventListener('mouseenter', () => focusSkill(i)); li.addEventListener('focus', () => focusSkill(i)); li.addEventListener('mouseleave', clear); li.addEventListener('blur', clear); });
    projs.forEach((li) => { li.addEventListener('mouseenter', () => focusProject(li.dataset.p)); li.addEventListener('mouseleave', clear); const a = $('a', li); a.addEventListener('focus', () => focusProject(li.dataset.p)); a.addEventListener('blur', clear); });
  });
  let gt = null;
  addEventListener('resize', () => { clearTimeout(gt); gt = setTimeout(() => $$('.skill-panel.on [data-sgraph]').forEach((g) => drawGraph(g, false)), 150); });

  /* skills: one group at a time */
  const tabs = $$('[data-tab]');
  if (tabs.length) {
    const show = (b, focus) => {
      tabs.forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
      $$('[data-panel]').forEach((p) => { const on = p.dataset.panel === b.dataset.tab; p.classList.toggle('on', on); if (!on) p.classList.remove('shown'); });
      const panel = $(`[data-panel="${b.dataset.tab}"]`);
      if (motion) { gs.fromTo(panel, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }); }
      requestAnimationFrame(() => drawGraph($('[data-sgraph]', panel), true));
      if (focus) b.focus();
      ST && ST.refresh();
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => show(b));
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); } });
    });
    show(tabs[0]);
  }

  /* projects: a ring of every project that turns with the scroll and can be dragged */
  const ringStage = $('[data-ring]');
  if (ringStage && motion) {
    const ring = $('.ring', ringStage), cards = $$('.ring-card', ringStage), step = 360 / cards.length;
    let open = 0, born = 0, tx = 0, ty = 0, mx = 0, my = 0; // the cards start as one stack, then fly out to their places
    let rot = 0, vel = 0, drag = null, moved = 0, visible = true, hover = false;
    const scrollRot = () => scrollY * 0.06;
    const paint = () => {
      const r = rot - scrollRot();
      ring.style.setProperty('--rot', `${r * open}deg`); ring.style.setProperty('--tx', `${(ty * -7).toFixed(2)}deg`); ring.style.setProperty('--ty', `${(tx * 9).toFixed(2)}deg`);
      cards.forEach((c, i) => { let a = ((i * step + r) % 360 + 540) % 360 - 180; const k = Math.max(0, 1 - Math.abs(a) / 100); c.style.opacity = open < 1 ? Math.min(1, .25 + .75 * k + (1 - open)).toFixed(3) : (0.25 + 0.75 * k).toFixed(3); if (open < 1) { const j = (i * 7) % 5 - 2; c.style.transform = `rotateY(${a * open - (r * open)}deg) translateZ(calc(var(--r) + ${(1 - open) * (cards.length - i) * 2}px)) rotateZ(${j * 3.5 * (1 - open)}deg)`; } else if (c.style.transform) c.style.transform = ''; });
    };
    const loop = () => {
      if (visible) {
        if (!born) born = performance.now() + 550; const g = Math.min(1, Math.max(0, (performance.now() - born) / 1500)); open = 1 - Math.pow(1 - g, 4); tx += (mx - tx) * .07; ty += (my - ty) * .07;
        if (!drag) { rot += vel; vel *= 0.94; if (!hover && Math.abs(vel) < 0.02) rot -= 0.04; }
        paint();
      }
      requestAnimationFrame(loop);
    };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(ringStage);
    ringStage.addEventListener('pointerenter', () => (hover = true));
    ringStage.addEventListener('pointerleave', () => { hover = false; mx = my = 0; });
    ringStage.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const q = ringStage.getBoundingClientRect(); mx = (e.clientX - q.left) / q.width * 2 - 1; my = (e.clientY - q.top) / q.height * 2 - 1; });
    ringStage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, rot }; moved = 0; vel = 0; ringStage.classList.add('dragging'); });
    addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); const nr = drag.rot + dx * 0.18; vel = nr - rot; rot = nr; });
    addEventListener('pointerup', () => { if (!drag) return; drag = null; ringStage.classList.remove('dragging'); });
    ringStage.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    cards.forEach((c, i) => c.addEventListener('focus', () => { rot = -i * step + scrollRot(); paint(); }));
    requestAnimationFrame(loop);
  }

  /* projects: filters with cards sliding into place, and a grid or list layout */
  const grid = $('[data-grid]');
  if (grid) {
    const cards = $$('.tile-card', grid);
    const flip = (mutate) => {
      const first = new Map(cards.filter((c) => !c.classList.contains('out')).map((c) => [c, c.getBoundingClientRect()]));
      mutate();
      if (!motion) return;
      cards.filter((c) => !c.classList.contains('out')).forEach((c) => {
        const a = first.get(c), b = c.getBoundingClientRect();
        if (a) gs.fromTo(c, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform' });
        else gs.fromTo(c, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out', clearProps: 'transform,opacity' });
      });
    };
    const pick = (b) => {
      const k = b.dataset.filter;
      $$('[data-filter]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      flip(() => cards.forEach((c) => c.classList.toggle('out', !(k === 'all' || c.dataset.cat === k))));
      ST && ST.refresh();
    };
    $$('[data-filter]').forEach((b) => b.addEventListener('click', () => pick(b)));
    // projects.html#hw opens on that filter
    const fromHash = () => { const b = $(`[data-filter="${location.hash.slice(1).replace(/[^a-z]/g, '')}"]`); if (b && location.hash) { pick(b); const y = $('.work-tools').getBoundingClientRect().top + scrollY - 80; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); } };
    addEventListener('hashchange', fromHash); setTimeout(fromHash, 80);
    const setView = (v, animate) => {
      grid.classList.toggle('list', v === 'list');
      $$('[data-view]').forEach((x) => { x.classList.toggle('on', x.dataset.view === v); x.setAttribute('aria-pressed', String(x.dataset.view === v)); });
      try { localStorage.setItem('projectsView', v); } catch (e) { /* storage off */ }
      if (animate && motion) gs.fromTo(cards.filter((c) => !c.classList.contains('out')), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', stagger: 0.025, clearProps: 'transform,opacity' });
      ST && ST.refresh();
    };
    $$('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view, true)));
    // list view: the project picture follows the cursor
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); body.appendChild(peek);
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const run = () => { x += (tx - x) * 0.16; y += (ty - y) * 0.16; peek.style.transform = `translate(${x}px, ${y}px)`; raf = peek.classList.contains('on') ? requestAnimationFrame(run) : 0; };
      const aim = (e) => { tx = Math.min(innerWidth - 320, e.clientX + 28); ty = Math.min(innerHeight - 245, Math.max(70, e.clientY - 110)); if (!motion) peek.style.transform = `translate(${tx}px, ${ty}px)`; };
      cards.forEach((c) => {
        const img = $('.render', c), src = img ? img.getAttribute('src') : '';
        c.addEventListener('pointerenter', (e) => {
          if (!grid.classList.contains('list') || !src) return;
          aim(e); if (!peek.classList.contains('on')) { x = tx; y = ty; }
          const im = new Image(); im.src = src; im.alt = '';
          peek.replaceChildren(im); peek.style.background = c.style.getPropertyValue('--tile'); peek.classList.add('on');
          if (motion && !raf) raf = requestAnimationFrame(run);
        });
        c.addEventListener('pointermove', aim);
      });
      grid.addEventListener('pointerleave', () => peek.classList.remove('on'));
      addEventListener('scroll', () => peek.classList.remove('on'), { passive: true });
    }
    let saved = 'grid'; try { saved = localStorage.getItem('projectsView') || 'grid'; } catch (e) { /* storage off */ }
    if (saved === 'list') setView('list', false);
  }

  /* courses */
  const terms = $$('[data-term]');
  if (terms.length) {
    let cat = 'all', q = '';
    const apply = () => {
      let total = 0;
      terms.forEach((t) => {
        let n = 0;
        $$('li', t).forEach((li) => { const ok = (cat === 'all' || li.dataset.cat === cat) && (!q || li.dataset.q.includes(q)); li.classList.toggle('out', !ok); n += ok; });
        t.classList.toggle('out', !n); total += n;
      });
      $('[data-cempty]').hidden = total > 0;
      ST && ST.refresh();
    };
    $$('[data-cfilter]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cfilter; $$('[data-cfilter]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); apply(); }));
    $('[data-csearch]').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
  }

  /* copy email: the button itself turns into the check */
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    if (b.classList.contains('ok')) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) { return; }
    b.classList.add('ok'); b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5" pathLength="1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Copied';
    setTimeout(() => { b.classList.remove('ok'); b.textContent = 'Copy'; }, 1600);
  }));

  /* footer: letters near the cursor stretch, then spring back */
  const name = $('[data-elastic]'), hover = matchMedia('(hover: hover)').matches;
  if (name && motion) {
    const ls = $$('i', name).map((n) => ({ n, s: 1, v: 0, to: 1 }));
    let raf = 0;
    window.HAS.jump = () => ls.forEach((l, i) => { l.to = .55; setTimeout(() => { l.v = .34; l.to = 1; go(); }, 190 + Math.abs(i - ls.length / 2) * 14); }) || go();
    const run = () => {
      let busy = false;
      ls.forEach((l) => { l.v = (l.v + (l.to - l.s) * 0.14) * 0.76; l.s += l.v; if (Math.abs(l.to - l.s) + Math.abs(l.v) > 0.002) busy = true; l.n.style.transform = `scaleY(${l.s.toFixed(3)})`; });
      raf = busy ? requestAnimationFrame(run) : 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(run); };
    name.addEventListener('pointermove', (e) => { ls.forEach((l) => { const r = l.n.getBoundingClientRect(), d = (e.clientX - r.left - r.width / 2) / (name.clientWidth * 0.09); l.to = 1 + 0.55 * Math.exp(-d * d); }); go(); });
    name.addEventListener('pointerleave', () => { ls.forEach((l) => (l.to = 1)); go(); });
  }

  /* the main button leans toward the cursor */
  if (motion && hover) $$('.foot .btn.solid, .hero .btn.solid').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gs.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.3, ease: 'power2.out' }); });
    b.addEventListener('pointerleave', () => gs.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' }));
  });
})();
