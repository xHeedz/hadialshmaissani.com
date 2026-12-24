"""Draws the project covers in site/assets/img/render: printed stills of the models, then the composed ones.
usage: python3 tools/render/render.py [slug ...]      needs playwright and Pillow"""
import asyncio, base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
TMP, OUT = f'{ROOT}/tools/render/out', f'{ROOT}/site/assets/img/render'
K, W = '#111113', '#ffffff'

def still(name, m, ink=K, paper=None, spot=None, invert=False, rot=(0, -.5, 0), frm=(0, .6, 1), fit=.9, cell=8, line=2, gain=1.35, gamma=1, hatch=False, angle=.52, **k):
    return name, dict(m=m, rot=rot, **{'from': frm}, fit=fit, print=dict(ink=ink, paper=paper, spot=spot, invert=invert, cell=cell, line=line, gain=gain, gamma=gamma, hatch=hatch, angle=angle), **k)

STILLS = dict([
    still('3ayn', 'glasses', rot=(0, -.42, 0), frm=(0, .28, 1), gain=2.6, gamma=.8, fit=.94, floor=False),
    still('fire-phone', 'phone', paper=W, spot=W, rot=(0, -.35, 0), frm=(0, .1, 1), fitY=.9, floor=False),
    still('leak-still', 'pipe', paper=W, spot='#ff3b30', rot=(0, -.35, 0), frm=(0, .35, 1), fit=.95),
    still('fpga-labs', 'fpgaBoard', paper=W, spot='#e5261f', gain=1.7),
    still('chip-still', 'chip', ink=W, invert=True, spot='#5a9fff', gain=.8, gamma=1.6, frm=(0, .8, 1)),
    still('digital-safe', 'keypad', spot=W, rot=(0, -.4, 0), frm=(0, 1.1, 1), gain=2.6, fitY=.92),
    still('science-still', 'mcuBoard', paper=W, spot='#e5261f', rot=(0, .5, 0)),
    still('gantry-still', 'gantry', ink='#14040a', gain=.75, spot=None, rot=(0, -.3, 0), frm=(0, .12, 1), fit=.86),
    still('globe', 'globe', rot=(0, 0, 0), frm=(0, 0, 1), fit=0, zoom=.92, plain=True, floor=False),
    still('hero', 'macbook', rot=(0, 0, 0), frm=(0, .16, 1), fit=.9, plain=True, floor=False),
])
COMPOSED = {'bytemed': None, 'edge-llm': None, 'homelab': None, 'smart-lab': None, 'arm-riscv': None, 'automl': None, '8-bit': None, 'fourier': None, 'leak-localizer': 'leak-still', 'science-fair': 'science-still', 'chip-top': None, 'driver-index': None, 'fire-reporting': 'fire-phone', 'soc-pipeline': None, 'chip': 'chip-still', 'club-websites': None, 'gantry': 'gantry-still'}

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
            else: save(n, im)
        comp = [n for n in want if n in COMPOSED]
        if comp: await g.goto(f'{base}/covers.html'); await g.wait_for_function('window.ready')
        for n in comp: await g.evaluate('n => show(n)', n); save(n, Image.open(io.BytesIO(await g.screenshot(omit_background=True))))
        await b.close()

asyncio.run(main(sys.argv[1:]))
