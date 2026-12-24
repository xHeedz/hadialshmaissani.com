"""Draws the site icon, HS in the condensed letters of the headlines: favicon.svg and apple-touch-icon.png.
usage: python3 tools/render/icon.py      needs fonttools, brotli, playwright"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); IMG = f'{ROOT}/site/assets/img'
PAPER, INK, HEIGHT, GAP = '#ff6a2b', '#0b0b0d', 40, 3.4

f = instantiateVariableFont(TTFont(f'{ROOT}/site/assets/fonts/instrument-sans.woff2'), {'wght': 700, 'wdth': 75}); gs, cmap = f.getGlyphSet(), f.getBestCmap()
def box(c): p = BoundsPen(gs); gs[cmap[ord(c)]].draw(p); return p.bounds
H, S = box('H'), box('S'); k = HEIGHT / (H[3] - H[1]); wh, ws = (H[2] - H[0]) * k, (S[2] - S[0]) * k; x = (64 - wh - ws - GAP) / 2; base = 32 + HEIGHT / 2
pen = SVGPathPen(gs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
for c, b, at in (('H', H, x), ('S', S, x + wh + GAP)): gs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, at - b[0] * k, base)))
svg = lambda r: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="{r}" fill="{PAPER}"/><path fill="{INK}" d="{pen.getCommands()}"/></svg>'
open(f'{IMG}/favicon.svg', 'w').write(svg(14) + '\n')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); g = b.new_page(viewport={'width': 180, 'height': 180})
    g.set_content(f'<style>body{{margin:0}}svg{{display:block;width:180px;height:180px}}</style>{svg(0)}'); g.screenshot(path=f'{IMG}/apple-touch-icon.png'); b.close()
