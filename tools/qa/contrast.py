"""Finds text that fails WCAG AA contrast, in light and dark mode.

Usage (from the repo root): python3 tools/qa/contrast.py [page.html,...]
Prints one line per failing element style. No output after the header means every page passes.
Text over a gradient or a picture is measured against the pixels behind it (the darkest and lightest tenth are left out).
"""
import asyncio, io, os, sys
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
from serve import serve

PORT = int(os.environ.get('PORT', 8139))
DEFAULT = ','.join(sorted(f for f in os.listdir(os.path.join(os.path.dirname(__file__), '../../site')) if f.endswith('.html') and f not in ('work.html', 'journey.html')))

JS = r"""
() => {
  const parse = (c) => { const sm = c.match(/color\(srgb ([^)]+)\)/); if (sm) { const p = sm[1].split(/[ \/]+/).filter(Boolean).map(Number); return [p[0]*255, p[1]*255, p[2]*255, p.length > 3 ? p[3] : 1]; } const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const pill = e.parentElement?.matches('.gliding') && e.matches('.on, [aria-selected="true"]') && e.parentElement.querySelector('.glide'); if (pill) { const c = parse(getComputedStyle(pill).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } } const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } } let base = [255, 255, 255]; for (let i = layers.length - 1; i >= 0; i--) { const [r, g, b, a] = layers[i]; base = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a)]; } return base; };
  const out = [], pix = [], seen = new Set();
  document.querySelectorAll('body *').forEach((el) => {
    if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
    const txt = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!txt || el.closest('svg, .demo-card, [aria-hidden="true"], .menu')) return;
    const cs = getComputedStyle(el); let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
    if (op < 0.95) return;
    const c = parse(cs.color); if (!c) return;
    const over = (() => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (e.matches('.grad, .grain') || /gradient|url/.test(s.backgroundImage)) return true; const b = parse(s.backgroundColor); if (b && b[3] >= 1) return false; } return false; })();
    if (over) { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); const size = parseFloat(cs.fontSize); pix.push({ n: `${String(typeof el.className === 'string' && el.className || el.tagName).slice(0, 40)} "${txt.slice(0, 30)}"`, c, box: [b.left + scrollX, b.top + scrollY, b.width, b.height], need: size >= 24 || (size >= 18.66 && +cs.fontWeight >= 600) ? 3 : 4.5, size }); return; }
    const bg = bgOf(el);
    const fg = [0, 1, 2].map((i) => c[i] * c[3] + bg[i] * (1 - c[3]));
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 600);
    if (ratio < (large ? 3 : 4.5)) { const cls = (typeof el.className === 'string' && el.className) || el.tagName; const key = cls + cs.color + bg.join(); if (seen.has(key)) return; seen.add(key); out.push(`${String(cls).slice(0, 40)} "${txt.slice(0, 30)}" ${ratio.toFixed(2)} at ${size}px`); }
  });
  return { out, pix };
}
"""

def lum(a):
    a = a / 255
    a = np.where(a <= .03928, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    return a @ np.array([.2126, .7152, .0722])


def behind(shot, items):
    im = np.asarray(Image.open(io.BytesIO(shot)).convert('RGB'))
    out, seen = [], set()
    for it in items:
        x, y, w, h = [max(0, int(v)) for v in it['box']]
        px = im[y:y + h, x:x + w].reshape(-1, 3).astype(float)
        if len(px) < 20:
            continue
        L, f = np.percentile(lum(px), [10, 90]), lum(np.array(it['c'][:3], float))
        ratio = min((max(f, b) + .05) / (min(f, b) + .05) for b in L)
        if ratio < it['need'] and it['n'] not in seen:
            seen.add(it['n'])
            out.append(f"{it['n']} {ratio:.2f} at {it['size']}px over a picture")
    return out


async def main():
    pages = (sys.argv[1] if len(sys.argv) > 1 else DEFAULT).split(',')
    httpd = serve(PORT)
    print('contrast failures:')
    async with async_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = await p.chromium.launch(**kw)
        for theme in ('light', 'dark'):
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
            if theme == 'dark':
                await ctx.add_init_script("try{localStorage.setItem('theme','dark')}catch(e){}")
            pg = await ctx.new_page()
            for u in pages:
                await pg.goto(f'http://127.0.0.1:{PORT}/{u}')
                await pg.wait_for_timeout(600)
                res = await pg.evaluate(JS)
                if res['pix']:
                    await pg.add_style_tag(content='body *:not(svg):not(svg *) { color: transparent !important; -webkit-text-fill-color: transparent !important; } .nav, .local, .dock { visibility: hidden !important; }')
                    await pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; })")
                    await pg.wait_for_timeout(500)
                    res['out'] += behind(await pg.screenshot(full_page=True, type='jpeg', quality=92), res['pix'])
                for line in res['out']:
                    print(theme, u, line)
            await ctx.close()
        await b.close()
    httpd.shutdown()

asyncio.run(main())
