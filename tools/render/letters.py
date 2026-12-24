"""Films the clips that play inside the letters of the home page name: site/assets/video/letters.mp4 (6 by 3 cells).
usage: python3 tools/render/letters.py     needs playwright, Pillow and ffmpeg"""
import asyncio, base64, functools, http.server, io, os, subprocess, tempfile, threading
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); CW, CH, N = 160, 210, 72

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def main():
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=h.serve_forever, daemon=True).start(); strips = [None] * 18
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def work(k):
            g = await b.new_page(); g.on('pageerror', lambda e: print('ERR', e)); await g.goto(f'http://127.0.0.1:{h.server_port}/tools/render/letters.html'); await g.wait_for_function('window.ready')
            for i in range(k, 18, 3): strips[i] = Image.open(io.BytesIO(base64.b64decode((await g.evaluate('i => clip(i)', i)).split(',')[1]))).convert('RGB')
        await asyncio.gather(*[work(k) for k in range(3)]); await b.close()
    out = f'{ROOT}/site/assets/video/letters.mp4'; ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{CW * 6}x{CH * 3}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', '-an', out], stdin=subprocess.PIPE)
    for f in range(N):
        im = Image.new('RGB', (CW * 6, CH * 3))
        for i, s in enumerate(strips): x, y = (f % 12) * CW, (f // 12) * CH; im.paste(s.crop((x, y, x + CW, y + CH)), ((i % 6) * CW, (i // 6) * CH))
        ff.stdin.write(im.tobytes())
        if f == 0: im.save('/tmp/letters.jpg', quality=88)
    ff.stdin.close(); ff.wait(); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-c:v', 'libvpx-vp9', '-crf', '47', '-b:v', '0', '-row-mt', '1', '-cpu-used', '2', '-an', out.replace('.mp4', '.webm')]); print(os.path.getsize(out) // 1024, 'KB')

asyncio.run(main())
