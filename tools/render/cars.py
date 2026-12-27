"""Draws the models of the driver index road (site/assets/models/cars) into one sheet, site/assets/img/render/cars.webp (plan: site/assets/js/traffic-cars.js).
usage: python3 tools/render/cars.py      needs playwright and Pillow. Then run render.py driver-index"""
import base64, functools, http.server, io, os, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = f'{ROOT}/site/assets/img/render/cars.webp'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=h.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('error', e)); pg.on('console', lambda m: m.type == 'error' and print(m.text))
    pg.goto(f'http://127.0.0.1:{h.server_port}/tools/render/cars.html'); pg.wait_for_function("document.title === 'done'", timeout=280000)
    raw = pg.evaluate("document.getElementById('sheet').toDataURL('image/png').split(',')[1]"); b.close()
im = Image.open(io.BytesIO(base64.b64decode(raw))); im.save(OUT, quality=88, method=6); print(im.size, os.path.getsize(OUT) // 1024, 'KB')
