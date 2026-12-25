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
    still('arduino-still', 'arduino', rot=(0, .42, 0), frm=(0, .95, 1), fit=.94, plain=True),
    still('pi-still', 'pi', rot=(0, -.32, 0), frm=(0, .85, 1), fit=.94, plain=True),
    still('computer-still', 'computer', rot=(0, -.38, 0), frm=(0, 1.15, 1), fit=.94, plain=True),
    still('fpga-still', 'fpga', rot=(0, -.5, 0), frm=(0, .95, 1), fit=.92, plain=True),
    still('3ayn', 'glasses', rot=(0, -.42, 0), frm=(0, .28, 1), fit=.94, plain=True, floor=False),
    still('fire-phone', 'phone', paper=W, spot=W, rot=(0, -.35, 0), frm=(0, .1, 1), fitY=.9, floor=False),
    still('leak-still', 'pipe', paper=W, spot='#ff3b30', rot=(0, -.35, 0), frm=(0, .35, 1), fit=.95),
    still('fpga-labs', 'fpga', rot=(0, -.42, 0), frm=(0, .85, 1), fit=.94, plain=True),
    still('8-bit', 'computer', rot=(0, -.34, 0), frm=(0, 1.05, 1), fit=.97, plain=True),
    still('chip-still', 'chip', ink=W, invert=True, spot='#5a9fff', gain=.8, gamma=1.6, frm=(0, .8, 1)),
    still('digital-safe', 'keypad', spot=W, rot=(0, -.4, 0), frm=(0, 1.1, 1), gain=2.6, fitY=.92),
    still('gantry-still', 'gantry', ink='#14040a', gain=.75, spot=None, rot=(0, -.3, 0), frm=(0, .12, 1), fit=.86),
    still('hero', 'macbook', rot=(0, 0, 0), frm=(0, .16, 1), fit=.9, plain=True, floor=False),
])
COMPOSED = {'bytemed': None, 'edge-llm': None, 'homelab': None, 'smart-lab': None, 'arm-riscv': None, 'automl': None, 'fourier': None, 'leak-localizer': 'leak-still', 'science-fair': 'arduino-still', 'chip-top': None, 'driver-index': None, 'fire-reporting': None, 'soc-pipeline': None, 'chip': 'chip-still', 'club-websites': None, 'gantry': 'gantry-still', 'gantry-sun': None}

# gallery pictures, on a plain background: name -> still, changes to its view, background from top to bottom
SHOTS = {
    'render-arduino': ('arduino-still', dict(rot=(0, -.5, 0), frm=(0, .5, 1), fit=1.7), '#e9ecee', '#c9ced3'),
    'render-pi': ('pi-still', dict(rot=(0, -.24, 0), frm=(0, .72, 1), fit=.88), '#eceae6', '#cfcbc4'),
    'render-computer': ('computer-still', dict(rot=(0, .32, 0), frm=(0, .5, 1), fit=2.2, sx=-.62, sy=.08), '#24262b', '#101114'),
    'render-fpga': ('fpga-still', dict(rot=(0, .35, 0), frm=(0, .55, 1), fit=1.8, sy=-.12), '#e6e8ee', '#c3c8d2'),
}
def shot(name, raw):
    im = Image.open(io.BytesIO(raw)).convert('RGBA').resize((1920, 1280), Image.LANCZOS); a, b = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in SHOTS[name][2:]]
    bg = Image.new('RGB', (1, 1280)); bg.putdata([tuple(round(a[k] + (b[k] - a[k]) * y / 1279) for k in range(3)) for y in range(1280)]); bg = bg.resize((1920, 1280)); bg.paste(im, (0, 0), im)
    out = f'{ROOT}/site/assets/img/work/{name}.jpg'; bg.save(out, quality=88, progressive=True); print(name, os.path.getsize(out) // 1024, 'KB')

def save(name, im): im.save(f'{OUT}/{name}.webp', quality=84, method=6); print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def main(names):
    os.makedirs(TMP, exist_ok=True); h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=h.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{h.server_port}/tools/render'
    want = names or [n for n in STILLS if not n.endswith(('-still', '-phone'))] + list(COMPOSED) + list(SHOTS) + ['room']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = await b.new_page(viewport={'width': 1200, 'height': 900}); g.on('pageerror', lambda e: print('ERR', e))
        need = [n for n in want if n in STILLS] + [COMPOSED[n] for n in want if COMPOSED.get(n)]
        if need or any(n in SHOTS or n == 'room' for n in want): await g.goto(f'{base}/stills.html'); await g.wait_for_function('window.ready')
        for n in need:
            raw = base64.b64decode((await g.evaluate('j => still(j)', {**STILLS[n], 'w': 1600, 'h': 1200})).split(',')[1]); im = Image.open(io.BytesIO(raw)).resize((1200, 900), Image.LANCZOS)
            if n.endswith(('-still', '-phone')): im.save(f'{TMP}/{n}.png')
            else: save(n, im)
        for n in [n for n in want if n in SHOTS]:
            shot(n, base64.b64decode((await g.evaluate('j => still(j)', {**STILLS[SHOTS[n][0]], **{('from' if k == 'frm' else k): v for k, v in SHOTS[n][1].items()}, 'w': 2400, 'h': 1600})).split(',')[1]))
        if 'room' in want:
            r = await g.evaluate('() => pano(4200, 1500)'); im = Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1]))).convert('RGB'); print('room marks', r['marks'])
            for n, w in (('room', 2800), ('room-s', 1500)): im.resize((w, round(w * 1500 / 4200)), Image.LANCZOS).save(f'{ROOT}/site/assets/img/work/{n}.webp', quality=82, method=6)
        comp = [n for n in want if n in COMPOSED]
        if comp: await g.goto(f'{base}/covers.html'); await g.wait_for_function('window.ready')
        for n in comp: await g.evaluate('n => show(n)', n); save(n, Image.open(io.BytesIO(await g.screenshot(omit_background=True))))
        await b.close()

asyncio.run(main(sys.argv[1:]))
