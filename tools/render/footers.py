"""Turns three renders of the Raouche scene (coast.py) into the footer pictures.
usage: python3 tools/render/footers.py <dir with day.png, back.png, side.png> [name ...]
Needs numpy, scipy and Pillow."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), '../../site/assets/img/foot')
W, H = 2000, 1040
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def load(n):
    im = Image.open(f'{SRC}/{n}.png').convert('RGB').resize((W, H), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255
    big = np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB').getchannel(1))
    up = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), np.float32) / 255
    return boat(a[..., 0].copy(), up(big > 175), up(big > 60))   # light, rock and boat, everything but sky

def boat(l, k, a):
    """the stand in for the boat is painted out and a drawn one put in its place: a fisherman standing with a rod"""
    from PIL import ImageDraw
    ys, xs = np.nonzero(k[:, :int(W * .42)] > .5); x0, x1, y1 = xs.min(), xs.max(), ys.max()
    if len(np.unique(xs)) > 260: lab, n = nd.label(k[:, :int(W * .42)] > .5); sl = max((o for o in nd.find_objects(lab) if o[0].stop - o[0].start > 60), key=lambda o: -o[1].start); x0, x1, y1 = sl[1].start, sl[1].stop, sl[0].stop
    m = np.zeros((H, W), bool); m[y1 - 190:y1 + 8, x0 - 14:x1 + 14] = True; m &= nd.binary_dilation(k > .05, iterations=5); rows = np.nonzero(m.any(1))[0]; side = np.r_[x0 - 120:x0 - 20]
    for r in rows: q = np.nonzero(m[r])[0]; l[r, q] = l[r, side[q % len(side)]]; a[r, q] = a[r, side[q % len(side)]]; k[r, q] = 0
    z = 4; bw, bh = 330, 250; cx, base = 130, 226; shape, tone = Image.new('L', (bw * z, bh * z), 0), Image.new('L', (bw * z, bh * z), 0); ds, dt = ImageDraw.Draw(shape), ImageDraw.Draw(tone)
    P = lambda pts: [((cx + px) * z, (base + py) * z) for px, py in pts]
    def fill(pts, v): ds.polygon(P(pts), fill=255); dt.polygon(P(pts), fill=int(v * 255))
    def rod(pts, w, v): ds.line(P(pts), fill=255, width=int(w * z), joint='curve'); dt.line(P(pts), fill=int(v * 255), width=int(w * z), joint='curve')
    def ball(px, py, r, v): b = [(cx + px - r) * z, (base + py - r) * z, (cx + px + r) * z, (base + py + r) * z]; ds.ellipse(b, fill=255); dt.ellipse(b, fill=int(v * 255))
    t = np.linspace(0, 1, 30); top = [(-112 + 224 * u, -44 + 92 * u * (1 - u) + 8 * u) for u in t]; hull = top + [(100, -14), (84, 2), (-84, 2), (-104, -20)]
    fill([(-26, -24), (-30, -58), (-27, -80), (-9, -80), (-7, -58), (-8, -24), (-15, -24), (-18, -52), (-20, -24)], .16)   # legs
    fill([(-29, -76), (-32, -104), (-27, -117), (-10, -118), (-4, -106), (-7, -76)], .92); ball(-17, -129, 10, .5); fill([(-28, -132), (-24, -141), (-11, -142), (-6, -134), (3, -132), (3, -130)], .1)   # shirt, head, cap
    rod([(-14, -108), (0, -92), (18, -98)], 7, .8); rod([(-2, -86), (18, -99), (128, -190)], 2.6, .1); rod([(128, -190), (150, -14)], 1.1, .1)
    fill(hull, .14); fill(top + [(px, py + 9) for px, py in top[::-1]], .95); fill([(40, -27), (58, -28), (58, -40), (40, -39)], .6)
    sh, tn = [np.asarray(i.resize((bw, bh), Image.LANCZOS), np.float32) / 255 for i in (shape, tone)]; ox, oy = int((x0 + x1) / 2) - cx, y1 - base; sl = np.s_[oy:oy + bh, ox:ox + bw]
    tn = np.where(sh > .02, tn / np.maximum(sh, .02), 0); l[sl] = l[sl] * (1 - sh) + tn * sh; k[sl] = np.maximum(k[sl], sh); a[sl] = np.maximum(a[sl], sh)
    refl = np.s_[y1 + 3:y1 + 46, ox + 26:ox + 236]; l[refl] *= .72
    return l, k, a

hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def ramp(v, stops):
    x = [s[0] for s in stops]; c = np.array([hexc(s[1]) for s in stops]); return np.stack([np.interp(v, x, c[:, i]) for i in range(3)], -1).astype(np.float32)
mix = lambda a, b, m: a + (b - a) * (m[..., None] if np.ndim(m) == 2 else m)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); y, x = Y / H, X / W
HZ = float(np.argmax((np.asarray(Image.open(f'{SRC}/day.png').convert('RGB').resize((W, H)))[:, 5, 1] > 60))) / H
grain = lambda s=.03: rng.normal(0, s, (H, W, 1)).astype(np.float32)
def save(n, rgb, alpha=None, q=82):
    a = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
    if alpha is not None: a = np.dstack([a, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    im = Image.fromarray(a); im.save(f'{OUT}/{n}.webp', quality=q, method=6); print(n, os.path.getsize(f'{OUT}/{n}.webp') // 1024, 'KB')
foam = lambda m, px: nd.binary_dilation(m > .5, iterations=px)

def sky():   # sky swap: rocks in halftone, sea in ruled lines, the sky cut out for whatever the page paints behind it
    s = 2; l, k, a = load('day'); up = lambda m: np.asarray(Image.fromarray(np.float32(m)).resize((W * s, H * s), Image.BICUBIC)); L = nd.gaussian_filter(l, 2.2); lo = nd.gaussian_filter(l, 26)
    G = np.clip(.5 + (up(L) - .40) * 1.25 + up(L - lo) * 1.1, 0, 1); K, A = up(k), up(a); yy, xx = np.mgrid[0:H * s, 0:W * s].astype(np.float32); cell = 13.; c, d = np.cos(.52), np.sin(.52); u, v = (xx * c + yy * d) / cell, (yy * c - xx * d) / cell
    r = np.hypot(u % 1 - .5, v % 1 - .5); q = np.hypot((u + .5) % 1 - .5, (v + .5) % 1 - .5); t = 1 - G; dots = np.where(t < .5, np.clip((np.sqrt(t) * .56 - r) * cell / 2 + .5, 0, 1), 1 - np.clip((np.sqrt(1 - t) * .56 - q) * cell / 2 + .5, 0, 1)); dots = np.where(t < .04, 0, dots)
    f = np.abs((yy / 11) % 1 - .5) * 2; sea = np.clip((.30 + .95 * (1 - up(nd.gaussian_filter(l, (.6, 5)))) - f) * 11 / 4 + .5, 0, 1); e = np.clip(np.hypot(nd.sobel(K, 0), nd.sobel(K, 1)) * 1.6 - .2, 0, 1); e = nd.grey_dilation(e, size=(3, 3))
    ink = np.where(K > .5, dots, sea); ink = np.maximum(ink, e); ink = np.asarray(Image.fromarray(np.float32(ink)).resize((W, H), Image.LANCZOS)); save('sky', mix(np.broadcast_to(hexc('#ffffff'), (H, W, 3)), hexc('#232428'), ink), a, q=72)

def highkey():
    l, k, a = load('day'); g = np.where(k > .5, .5 + .52 * np.clip(l * 1.2, 0, 1), .84 + .16 * l); fog = np.clip((y - HZ) / (1 - HZ), 0, 1) ** 1.2
    g = mix(g[..., None], np.float32(1), np.where(k > .5, .1, .25 + .75 * fog)); c = ramp(g[..., 0], [(.4, '#5f7480'), (.7, '#b4c5cd'), (.88, '#e9f0f3'), (1, '#ffffff')]); s = mix(hexc('#ffffff'), hexc('#e4eef3'), (y / HZ).clip(0, 1) ** 2.2); save('highkey', mix(s, c, a) + grain(.008))

def speed():
    l, k, a = load('day'); cx, cy = 1330., H * HZ * .98; dx, dy = X - cx, (Y - cy); ang = np.arctan2(dy, dx); r = np.hypot(dx, dy * 1.15)
    n = 1500; t = (ang / (2 * np.pi) + .5) * n; i = np.floor(t).astype(int) % n; f = np.abs(t - np.floor(t) - .5) * 2
    on = rng.random(n) < .55; ln = rng.uniform(.0, 1, n) ** 1.6; wd = rng.uniform(.25, 1, n); start = 470 + 520 * ln[i]; body = np.clip((r - start) / 900, 0, 1) ** .6 * wd[i]
    line = on[i] * np.clip((body - f) * r * 2 * np.pi / n / 2 + .5, 0, 1) * (r > start)
    ink, blue, white = hexc('#0b0b10'), hexc('#0a49ff'), hexc('#ffffff'); c = mix(np.broadcast_to(blue, (H, W, 3)), hexc('#0527a0'), line)
    # the rocks in flat ink with cut paper light
    s = nd.gaussian_filter(l, 1.4); shade = np.clip((s - .30) * 9 + .5, 0, 1); streak = np.clip((nd.gaussian_filter(rng.random((H, W)).astype(np.float32), (0.7, 26)) - .5) * 40 + .3, 0, 1); mid = np.clip((s - .14) * 9 + .5, 0, 1) * streak
    rock = mix(np.broadcast_to(ink, (H, W, 3)), white, np.maximum(shade, mid)); edge = foam(k, 4).astype(np.float32) * (1 - k); edge = nd.gaussian_filter(edge, .7)
    sea = np.clip((nd.gaussian_filter(l, (.5, 7)) - .56) * 12 + .5, 0, 1); seac = mix(np.broadcast_to(ink, (H, W, 3)), blue, .85 * np.ones((H, W), np.float32)); seac = mix(seac, white, sea * .9 * np.clip(1.2 - (y - HZ) / (1 - HZ), 0, 1))
    c = mix(c, seac, a * (1 - k)); c = mix(c, white, edge); c = mix(c, rock, k); save('speed', c, q=86)

def golden():
    l, k, a = load('back'); sx, sy = 720., H * HZ - 26; r = np.hypot(X - sx, (Y - sy) * 1.0); rr = np.hypot((X - sx) * .72, (Y - sy)) / H
    s = ramp(np.clip(rr * 1.02 + .0, 0, 1.4), [(0, '#ffe9a8'), (.09, '#ffc45c'), (.19, '#ff8f33'), (.33, '#d64c21'), (.56, '#a5301c'), (.95, '#5f1715')]); clouds = nd.gaussian_filter(rng.random((H, W)).astype(np.float32), (5, 130)); clouds = (clouds - clouds.mean()) / clouds.std(); s = s * (1 + .055 * np.clip(clouds, -1.6, 1.6) * np.clip((.55 - np.abs(y - .42)) * 3, 0, 1))[..., None]
    s = mix(s, hexc('#fff3cf'), np.clip((46 - r) / 1.5 + .5, 0, 1)); s += np.exp(-r / 130)[..., None] * hexc('#ff9a3c') * .35
    d = np.clip((y - HZ) / (1 - HZ), 0, 1); path = np.exp(-(((X - sx) / (60 + 330 * d)) ** 2)); g = nd.gaussian_filter(l, (0, 1)); sea = ramp(np.clip(g * (.62 - .35 * d) + path * (g > .45) * (1.0 - .35 * d), 0, 1), [(0, '#2a0b10'), (.25, '#6e1d1a'), (.55, '#d4552a'), (.8, '#ffa446'), (1, '#ffe7ae')])
    rock = ramp(np.clip(l * 2.2, 0, 1), [(0, '#1b070b'), (.3, '#3d1216'), (1, '#a43a22')]); rim = np.clip(nd.gaussian_filter(k, 3) * -1 + 1, 0, 1) * k * np.exp(-np.abs(X - 860) / 260); rock = mix(rock, hexc('#ff9d47'), np.clip(rim * 2.6, 0, 1))
    c = mix(s, sea, a * (1 - k)); c = mix(c, rock, k); save('golden', c + grain(.022))

def duotone():   # grey here; the page lays its two colours over it
    l, k, a = load('side'); s = .30 + .34 * np.clip(y / HZ, 0, 1) ** 1.7; g = np.where(k > .5, np.clip(l * 1.25, 0, 1), .10 + .70 * l * (1 - .6 * np.clip((y - HZ) / (1 - HZ), 0, 1))); g = s * (1 - a) + g * a; save('duotone', np.repeat(g[..., None], 3, -1) + grain(.02), q=74)

def night():
    l, k, a = load('side'); c = ramp(np.clip(y / HZ, 0, 1), [(0, '#03050d'), (.55, '#0a1330'), (.86, '#1b2c58'), (1, '#45608f')]); px, py = 1360., 250.
    out = Image.new('RGB', (W, H)); from PIL import ImageDraw; dr = ImageDraw.Draw(out)
    big = Image.new('RGB', (W * 2, H * 2)); dr = ImageDraw.Draw(big)
    for _ in range(620):   # the sky turning round the pole during one long exposure
        R = 26 + 1500 * rng.random() ** .8; t0 = rng.uniform(0, 360); sp = rng.uniform(13, 17); v = rng.uniform(.18, 1) ** 1.8; tint = [(1, .93, .84), (.86, .92, 1), (1, 1, 1)][rng.integers(3)]; dr.arc([2 * (px - R), 2 * (py - R), 2 * (px + R), 2 * (py + R)], t0, t0 + sp, fill=tuple(int(255 * v * q) for q in tint), width=int(rng.integers(2, 5)))
    st = np.asarray(big.resize((W, H), Image.LANCZOS), np.float32) / 255; c = c + st * (1 - np.clip((y - HZ * .55) / (HZ * .5), 0, 1) ** 1.3)[..., None] * np.clip(.3 + x * 1.4, 0, 1)[..., None]
    sea = ramp(np.clip(l * (1 - .6 * np.clip((y - HZ) / (1 - HZ), 0, 1)), 0, 1), [(0, '#02040b'), (.5, '#0f1d3f'), (1, '#4d6a9c')]); rock = ramp(np.clip(l * 1.1, 0, 1), [(0, '#05070f'), (.4, '#1b2745'), (1, '#93a9cf')])
    lamp = np.hypot(X - LAMP[0], Y - LAMP[1]); c = mix(c, sea, a * (1 - k)); c = mix(c, rock, k); c += (np.exp(-lamp / 7) * 1.4 + np.exp(-lamp / 60) * .3)[..., None] * hexc('#ffc46b'); d = np.clip((Y - LAMP[1]), 0, None); c += (np.exp(-np.abs(X - LAMP[0]) / (6 + d * .05)) * np.exp(-d / 110) * (Y > LAMP[1]) * (l > .3) * .7 * a)[..., None] * hexc('#ffb350'); save('night', c + grain(.014))

def hatching():   # steel engraving: line spacing never changes, line weight carries the tone
    s = 2; l, k, a = load('day'); L = nd.gaussian_filter(l, 1.6); g = np.where(k > .5, np.clip((L - .02) * 1.15, 0, 1), np.where(a > .5, .28 + .72 * L, 1.0))
    sky = 1 - .36 * np.clip(1 - y / HZ, 0, 1) ** 1.1 * np.clip(x * 1.7 - .12, .12, 1); g = np.where(a > .5, g, sky); up = lambda m: np.asarray(Image.fromarray(np.float32(m)).resize((W * s, H * s), Image.BICUBIC)); G, K, A = up(g), up(k), up(a)
    yy, xx = np.mgrid[0:H * s, 0:W * s].astype(np.float32); bend = up(nd.gaussian_filter(l, 16)) * 60; wob = np.sin(xx / 260) * 6
    def rule(field, period, t, aa=1.0): f = np.abs((field / period) % 1 - .5) * 2; return np.clip((t - f) * period / (2 * aa) + .5, 0, 1)
    t = 1 - G; rockl = np.maximum(rule(yy * .94 + xx * .34 + bend, 10.5, t * 1.05), rule(yy * .5 - xx * .87 + bend, 10.5, (t - .42) * 1.5)); sea = rule(yy + wob * .3, 9.5, t * .95); skyl = rule(yy + wob, 12, t * .95)
    ink = np.where(K > .5, rockl, np.where(A > .5, sea, skyl)); e = np.hypot(nd.sobel(K, 0), nd.sobel(K, 1)); ink = np.maximum(ink, np.clip(e * 1.6 - .2, 0, 1)); ink = np.asarray(Image.fromarray(np.float32(ink)).resize((W, H), Image.LANCZOS))
    save('hatching', np.broadcast_to(hexc('#2b1263'), (H, W, 3)), ink, q=70)

def oil():
    l, k, a = load('day'); d = np.clip((y - HZ) / (1 - HZ), 0, 1); n1 = nd.gaussian_filter(rng.random((H, W)).astype(np.float32), (26, 90)); n1 = (n1 - n1.mean()) / n1.std()
    s = ramp(np.clip(y / HZ + n1 * .13, 0, 1), [(0, '#7db2de'), (.4, '#b9d6e6'), (.7, '#f0c9a2'), (.88, '#f3a36b'), (1, '#ee8b62')]); s = mix(s, hexc('#fff0dc'), np.clip(n1 - .55, 0, 1) * .75)
    sea = ramp(np.clip(l * (1 - .3 * d), 0, 1), [(0, '#0d3247'), (.45, '#1d6d80'), (.75, '#6bb3ad'), (1, '#f6d9b4')]); rock = ramp(np.clip(l * 1.05, 0, 1), [(0, '#2a2140'), (.25, '#5c3d58'), (.5, '#b0694f'), (.78, '#eaa868'), (1, '#ffe2ab')]); c = mix(mix(s, sea, a * (1 - k)), rock, k)
    # brush: thousands of short strokes, big ones first, each taking the colour under it and following the form
    from PIL import ImageDraw; im = Image.fromarray((np.clip(nd.gaussian_filter(c, (6, 6, 0)), 0, 1) * 255).astype(np.uint8)); dr = ImageDraw.Draw(im); L = nd.gaussian_filter(l * a + s.mean(-1) * (1 - a), 5); gx, gy = nd.sobel(L, 1), nd.sobel(L, 0); C = nd.gaussian_filter(c, (2, 2, 0)); det = nd.gaussian_filter(np.abs(nd.sobel(nd.gaussian_filter(l + k * .6, 1.5), 1)) + np.abs(nd.sobel(k, 0)), 6)
    for w, ln, n in ((26, 90, 7000), (14, 52, 16000), (7, 28, 34000), (4, 15, 42000)):
        xs, ys = rng.integers(0, W, n), rng.integers(0, H, n)
        for px, py in zip(xs, ys):
            if w < 10 and det[py, px] < .16 and rng.random() < .8: continue
            rk = k[py, px] > .5; th = 0. if not rk else np.arctan2(gx[py, px], -gy[py, px]) if abs(gx[py, px]) + abs(gy[py, px]) > .12 else 1.3
            if not rk: th = rng.normal(0, .10 if a[py, px] > .5 else .22)
            if rk and w > 14: continue
            q = np.clip(C[py, px] * rng.normal(1, .07) + rng.normal(0, .018, 3), 0, 1); cx, cy = np.cos(th) * ln / 2, np.sin(th) * ln / 2; col = tuple(int(v * 255) for v in q); bend = rng.normal(0, ln * .06); dr.line([(px - cx, py - cy), (px + bend * .5, py + bend), (px + cx, py + cy)], fill=col, width=int(w * rng.uniform(.6, 1.15)), joint='curve')
            if w > 6 and rng.random() < .7: h = tuple(min(255, int(v * 255 * 1.10)) for v in q); dr.line([(px - cx * .9, py - cy * .9 - w * .28), (px + cx * .8, py + cy * .8 - w * .28)], fill=h, width=max(1, w // 7))
    o = np.asarray(im, np.float32) / 255; h = nd.gaussian_filter(o.mean(-1), .8); em = nd.sobel(h, 0) * .5 + nd.sobel(h, 1) * .25; weave = .012 * (np.sin(X * 1.9) + np.sin(Y * 1.9)); save('oil', o + np.clip(em, -.14, .14)[..., None] + weave[..., None], q=80)

l, k, a = load('day'); left = (X < W * .36) * k; ys, xs = np.nonzero(left > .5); LAMP = (xs.min() + 18., ys.max() - 34.) if len(xs) else (600., 760.)
todo = sys.argv[2:] or ['sky', 'highkey', 'speed', 'golden', 'duotone', 'night', 'hatching', 'oil']
for n in todo: globals()[n]()
