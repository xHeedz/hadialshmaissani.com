"""Screenshots of pages at a scroll position, plus any page errors.

Usage (from the repo root):
  python3 tools/qa/shots.py "index.html:0,about.html:2700" [--mobile] [--dark] [--reduce]
Writes tools/qa/out/<page>-<y>[-m][-d].png and prints page errors.
"""
import asyncio, os, sys
from pathlib import Path
from playwright.async_api import async_playwright
from serve import serve

PORT = 8138
OUT = Path(__file__).resolve().parent / 'out'

async def main():
    specs = sys.argv[1].split(',')
    mobile, dark, reduce = '--mobile' in sys.argv, '--dark' in sys.argv, '--reduce' in sys.argv
    W, H = (390, 844) if mobile else (1440, 900)
    OUT.mkdir(exist_ok=True)
    httpd = serve(PORT)
    errors = []
    async with async_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **kw)
        ctx = await b.new_context(viewport={'width': W, 'height': H}, reduced_motion='reduce' if reduce else 'no-preference')
        if dark:
            await ctx.add_init_script("try{localStorage.setItem('theme','dark')}catch(e){}")
        for spec in specs:
            page, y = (spec.split(':') + ['0'])[:2]
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, page=page: errors.append(f'{page}: {e}'))
            await pg.goto(f'http://127.0.0.1:{PORT}/{page}')
            await pg.wait_for_timeout(2500)
            if int(y):
                await pg.evaluate(f'window.scrollTo(0,{y})')
                await pg.wait_for_timeout(2200)
            name = f"{page.replace('.html', '')}-{y}{'-m' if mobile else ''}{'-d' if dark else ''}.png"
            await pg.screenshot(path=str(OUT / name))
            print('wrote', OUT / name)
            await pg.close()
        await b.close()
    httpd.shutdown()
    print('errors:', errors or 'none')

asyncio.run(main())
