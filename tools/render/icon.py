"""Draws apple-touch-icon.png from the site icon. The build writes favicon.svg; the logo itself is MARK in src/build.mjs.
usage: python3 tools/render/icon.py      needs playwright"""
import os, re
from playwright.sync_api import sync_playwright

IMG = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../site/assets/img'))
svg = re.sub(r' rx="[^"]*"', '', open(f'{IMG}/favicon.svg').read())  # square corners: phones round them
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); g = b.new_page(viewport={'width': 180, 'height': 180})
    g.set_content(f'<style>body{{margin:0}}svg{{display:block;width:180px;height:180px}}</style>{svg}'); g.screenshot(path=f'{IMG}/apple-touch-icon.png'); b.close()
