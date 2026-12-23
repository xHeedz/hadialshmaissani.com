"""Regenerates link preview images into site/assets/img/og/.

Usage (from the repo root):
  pip install playwright pillow && python -m playwright install chromium
  python3 tools/og/render.py            # every card
  python3 tools/og/render.py home,bytemed
"""
import asyncio, functools, http.server, json, os, shutil, subprocess, sys, threading
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

REPO = Path(__file__).resolve().parents[2]
SITE = REPO / 'site'
OUT = SITE / 'assets/img/og'
PORT = 8137

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

def serve():
    handler = functools.partial(Quiet, directory=str(SITE))
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

async def main():
    spec = json.loads(subprocess.check_output(['node', str(REPO / 'tools/og/spec.mjs')]))
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    card = SITE / '_og.html'
    shutil.copy(REPO / 'tools/og/card.html', card)
    httpd = serve()
    OUT.mkdir(parents=True, exist_ok=True)
    try:
        async with async_playwright() as p:
            kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
            b = await p.chromium.launch(**kw)
            pg = await b.new_page(viewport={'width': 1200, 'height': 630})
            await pg.goto(f'http://127.0.0.1:{PORT}/_og.html')
            for d in spec:
                if only and d['id'] not in only:
                    continue
                await pg.evaluate('(d) => window.go(d)', d)
                await pg.wait_for_timeout(150)
                png = OUT / f"{d['id']}.png"
                await pg.screenshot(path=str(png))
                Image.open(png).convert('RGB').save(OUT / f"{d['id']}.jpg", quality=86, optimize=True, progressive=True)
                png.unlink()
                print('wrote', d['id'])
            await b.close()
    finally:
        httpd.shutdown()
        card.unlink(missing_ok=True)

asyncio.run(main())
