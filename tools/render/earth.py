"""earth.py BLUE_MARBLE NIGHT_LIGHTS RELIEF CLOUDS : the pictures of the globe on Contact, written to site/assets/img/earth/.

Everything is in the public domain. Each source is a world map with longitude and latitude as x and y:
  BLUE_MARBLE   NASA Blue Marble, 4096 wide or more (three-globe on GitHub has example/img/earth-blue-marble.jpg)
  NIGHT_LIGHTS  NASA city lights, 4096 wide (three-globe, example/img/earth-night.jpg)
  RELIEF        Natural Earth II, NE2_HR_LC_SR_W.tif, 21600 wide (naturalearth.s3.amazonaws.com/10m_raster). Gives the sharp coasts and mountains.
  CLOUDS        fair_clouds_4k.png by Tom Patterson (turban/webgl-earth on GitHub)
Only the part of the world that the page can show is kept. The same numbers are in earth() in models.js.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

Image.MAX_IMAGE_PIXELS = None
WEST, EAST, SOUTH, NORTH = -95, 135, -2, 82
OUT = Path(__file__).resolve().parents[2] / 'site/assets/img/earth'


def cut(path, per_degree, mode='RGB'):
    im = Image.open(path)
    if im.mode == 'P':
        im = im.convert('RGBA')
    d = im.width / 360
    im = im.crop((round((WEST + 180) * d), round((90 - NORTH) * d), round((EAST + 180) * d), round((90 - SOUTH) * d)))
    if im.mode == 'RGBA' and mode == 'L':
        im = im.getchannel('A')
    return im.convert(mode).resize((round((EAST - WEST) * per_degree), round((NORTH - SOUTH) * per_degree)), Image.LANCZOS)


def main(marble, night, relief, clouds):
    OUT.mkdir(parents=True, exist_ok=True)
    fine = 20
    day, sharp = cut(marble, fine), cut(relief, fine, 'L')
    # the relief lends its fine detail (what a blur takes away) to the colours of the satellite picture
    soft = sharp.filter(ImageFilter.GaussianBlur(fine / 11.4 * 1.3))
    more, less = ImageChops.subtract(sharp, soft).point(lambda v: v * .85), ImageChops.subtract(soft, sharp).point(lambda v: v * .85)
    day = ImageChops.subtract(ImageChops.add(day, Image.merge('RGB', [more] * 3)), Image.merge('RGB', [less] * 3))
    size = lambda im, k: im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    day.save(OUT / 'day.webp', quality=76, method=6)
    size(day, .55).save(OUT / 'day-s.webp', quality=74, method=6)
    lights = cut(night, 11)
    lights.save(OUT / 'night.webp', quality=74, method=6)
    size(lights, .6).save(OUT / 'night-s.webp', quality=72, method=6)
    cut(clouds, 9, 'L').save(OUT / 'clouds.webp', quality=60, method=6)
    for f in sorted(OUT.glob('*.webp')):
        print(f.name, Image.open(f).size, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:5])
