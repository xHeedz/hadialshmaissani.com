"""Renders the three views of the Raouche scene (coast.html) that footers.py works from. Slow without a GPU.
usage: python3 tools/render/coast.py <dir>      writes day.png, back.png and side.png"""
import asyncio, base64, os, sys
from playwright.async_api import async_playwright

VIEWS = {'day': ([-.7, .5, .6], .28), 'back': ([.35, .32, -.8], .10), 'side': ([-.95, .22, .25], .12)}


async def main(out):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = await b.new_page()
        await g.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'coast.html')))
        for name, (sun, ambient) in VIEWS.items():
            url = await g.evaluate('([w, h, s, a]) => coast(w, h, s, a)', [3200, 1664, sun, ambient])
            with open(f'{out}/{name}.png', 'wb') as f:
                f.write(base64.b64decode(url.split(',')[1]))
        await b.close()

asyncio.run(main(sys.argv[1]))
