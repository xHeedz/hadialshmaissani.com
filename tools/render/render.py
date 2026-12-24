"""Draws the project covers in site/assets/img/render: printed stills of the models, then the composed ones.
usage: python3 tools/render/render.py [slug ...]      needs playwright, numpy, scipy and Pillow"""
import asyncio, base64, functools, http.server, io, os, sys, threading
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
TMP, OUT = f'{ROOT}/tools/render/out', f'{ROOT}/site/assets/img/render'
K, W = '#111113', '#ffffff'

def still(name, m, ink=K, paper=None, spot=None, invert=False, rot=(0, -.5, 0), frm=(0, .6, 1), fit=.9, cell=8, line=2, gain=1.35, gamma=1, hatch=False, angle=.52, **k):
    return name, dict(m=m, rot=rot, **{'from': frm}, fit=fit, print=dict(ink=ink, paper=paper, spot=spot, invert=invert, cell=cell, line=line, gain=gain, gamma=gamma, hatch=hatch, angle=angle), **k)

STILLS = dict([
    still('3ayn', 'glasses', rot=(0, -.42, 0), frm=(0, .28, 1), gain=2.6, gamma=.8, fit=.94, floor=False),
    still('fire-phone', 'phone', paper=W, spot=W, rot=(0, -.35, 0), frm=(0, .1, 1), fitY=.9, floor=False),
    still('smart-lab', 'piBoard', paper=W, spot='#ff5a1f'),
    still('homelab', 'serverStack', ink=W, invert=True, spot='#8CEAEF', hatch=True, angle=0, gain=1.2),
    still('leak-localizer', 'pipe', paper=W, spot='#ff3b30', rot=(0, -.35, 0), frm=(0, .35, 1), fit=.95),
    still('fpga-labs', 'fpgaBoard', paper=W, spot='#e5261f', gain=1.7),
    still('arm-riscv', 'mcuBoard', ink=W, invert=True, spot='#9db4ff'),
    still('chip-still', 'chip', ink=W, invert=True, spot='#5a9fff', gain=.8, gamma=1.6, frm=(0, .8, 1)),
    still('8-bit', 'breadboard', ink=W, invert=True, line=2.2, gain=.5, gamma=2.4, frm=(0, .8, 1)),
    still('digital-safe', 'keypad', spot=W, rot=(0, -.4, 0), frm=(0, 1.1, 1), gain=2.6, fitY=.92),
    still('science-fair', 'mcuBoard', paper=W, spot='#e5261f', rot=(0, .5, 0)),
    still('gantry-still', 'gantry', ink='#14040a', gain=.75, spot=None, rot=(0, -.3, 0), frm=(0, .12, 1), fit=.86),
    still('edge-llm', 'edgeBox', ink='#04160d', paper=W, fitY=.9, gain=1.5),
    still('automl', 'clusters', paper=W, gain=1.2),
    still('fourier', 'spectrum', ink='#1d0a2a', rot=(0, -.3, 0), frm=(0, .3, 1), fit=.95, gain=1.1),
    still('club-still', 'clubSites', paper=W, rot=(0, .12, 0), frm=(0, .12, 1), fit=.92),
    still('black-hole', 'blackHole', ink=W, invert=True, rot=(0, 0, 0), frm=(0, .2, 1), fit=0, zoom=.72),
    still('globe', 'globe', rot=(0, 0, 0), frm=(0, 0, 1), fit=0, zoom=.92, plain=True, floor=False),
    still('hero', 'laptopPro', ink=W, invert=True, rot=(0, 0, 0), frm=(0, .16, 1), fit=.9, gain=.8, floor=False),
])
COMPOSED = {'bytemed': None, 'chip-top': None, 'driver-index': None, 'fire-reporting': 'fire-phone', 'soc-pipeline': None, 'chip': 'chip-still', 'club-websites': 'club-still', 'gantry': 'gantry-still'}

def foil(im):
    """white line art turned into holographic foil: hue runs across the sheet and shifts with the shade"""
    a = np.asarray(im.convert('RGBA'), np.float32) / 255; h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    n = nd.gaussian_filter(np.random.default_rng(3).random((h, w)), 60); n = (n - n.mean()) / n.std(); t = x / w * 1.6 + y / h * .9 + n * .16; stops = np.array([[.55, .95, 1], [.78, .72, 1], [1, .66, .86], [1, .86, .6], [.7, 1, .8], [.55, .95, 1]]); u = (t % 1) * 5; i = u.astype(int); f = (u - i)[..., None]
    rgb = stops[i] * (1 - f) + stops[(i + 1) % 6] * f; return Image.fromarray((np.dstack([np.clip(rgb * 1.04, 0, 1), a[..., 3]]) * 255).astype(np.uint8))

def save(name, im): im.save(f'{OUT}/{name}.webp', quality=84, method=6); print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def main(names):
    os.makedirs(TMP, exist_ok=True); h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=h.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{h.server_port}/tools/render'
    want = names or [n for n in STILLS if not n.endswith(('-still', '-phone'))] + list(COMPOSED)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = await b.new_page(viewport={'width': 1200, 'height': 900}); g.on('pageerror', lambda e: print('ERR', e))
        need = [n for n in want if n in STILLS] + [COMPOSED[n] for n in want if COMPOSED.get(n)]
        if need: await g.goto(f'{base}/stills.html'); await g.wait_for_function('window.ready')
        for n in need:
            raw = base64.b64decode((await g.evaluate('j => still(j)', {**STILLS[n], 'w': 1600, 'h': 1200})).split(',')[1]); im = Image.open(io.BytesIO(raw)).resize((1200, 900), Image.LANCZOS)
            if n.endswith(('-still', '-phone')): im.save(f'{TMP}/{n}.png')
            else: save(n, foil(im) if n == '8-bit' else im)
        comp = [n for n in want if n in COMPOSED]
        if comp: await g.goto(f'{base}/covers.html'); await g.wait_for_function('window.ready')
        for n in comp: await g.evaluate('n => show(n)', n); save(n, Image.open(io.BytesIO(await g.screenshot(omit_background=True))))
        await b.close()

asyncio.run(main(sys.argv[1:]))
