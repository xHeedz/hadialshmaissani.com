"""Draws the eight print patterns that the large name in the footer is cut from, into site/assets/img/foot.
Each one is a mask: opaque where ink lands on the letters. Colours live in site.css.
usage: python3 tools/render/names.py      needs numpy, scipy and Pillow"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../site/assets/img/foot'))
W, H = 2400, 380
y, x = np.mgrid[0:H, 0:W].astype(np.float32); v = np.clip((y / H - .38) / .62, 0, 1)  # v runs down the letters, 0 at the top


def save(name, a):
    im = np.zeros((H, W, 4), np.uint8); im[..., 3] = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    f = f'{OUT}/{name}.webp'; Image.fromarray(im).save(f, quality=60, alpha_quality=70, method=6); print(name, os.path.getsize(f) // 1024, 'KB')


def dots(tone, cell=20., angle=.52):  # halftone: past half tone the dots touch and leave holes of paper
    c, s = np.cos(angle), np.sin(angle); p, q = (x * c + y * s) / cell, (y * c - x * s) / cell
    f = (np.cos(2 * np.pi * p) + np.cos(2 * np.pi * q)) / 4 + .5; t = np.clip(tone, 0, 1)
    return np.clip((f - (1 - t)) * cell / 3.2 + .5, 0, 1) * (t > .02) + (t > .97)


def noise(sx, sy, seed): n = nd.gaussian_filter(np.random.default_rng(seed).random((H, W)), (sy, sx)); return (n - n.min()) / (n.max() - n.min())


def strokes(n, seed, line):  # a sheet of ink with strokes cut out of it
    r = np.random.default_rng(seed); im = Image.new('L', (W * 2, H * 2), 255); d = ImageDraw.Draw(im)
    for _ in range(n): line(d, r)
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255


def arc(d, r):
    R = r.uniform(300, 4200); a = r.uniform(20, 170); w = int(r.choice([3, 5, 8, 12])); d.arc([3300 - R, -500 - R, 3300 + R, -500 + R], a, a + r.uniform(8, 34), fill=0, width=w)


def dash(d, r):
    a, b, l, w = r.uniform(-300, W * 2), r.uniform(0, H * 2), r.uniform(160, 900), int(r.choice([3, 5, 8, 14])); d.line([a, b, a + l, b - l * .16], fill=0, width=w)


def daub(d, r):
    a, b, t, l = r.uniform(0, W * 2), r.uniform(0, H * 2), r.normal(.5, .5), r.uniform(30, 90)
    for k in range(4): o = (k - 1.5) * 9; d.line([a - o * np.sin(t), b + o * np.cos(t), a + l * np.cos(t) - o * np.sin(t), b + l * np.sin(t) + o * np.cos(t)], fill=0, width=3)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    save('sky', dots(1.12 - .72 * v))
    save('speed', strokes(420, 4, dash))
    save('golden', dots(1.3 - .85 * np.hypot((x - W * .5) / (W * .5), (v - 1) * .5)))
    save('night', strokes(230, 7, arc))
    f = np.abs(((y + 9 * np.sin(x / 210)) / 17) % 1 - .5) * 2; t = .56 + .34 * np.sin(x / 260 + v * 2.2) * np.cos(x / 610)
    save('hatching', np.clip((t - f) * 17 / 2.4 + .5, 0, 1))
    save('highkey', dots(1.25 - .85 * x / W))
    save('duotone', dots(.68 + .42 * np.sin(x / 190 + v * 2.6), 24))
    save('oil', strokes(1500, 5, daub))
