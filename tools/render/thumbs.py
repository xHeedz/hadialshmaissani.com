"""Small copies of the covers for lists and search, so a phone never decodes a full picture for a 56px square. Run after render.py."""
from pathlib import Path
from PIL import Image

R = Path(__file__).resolve().parents[2] / 'site/assets/img/render'
(R / 's').mkdir(exist_ok=True)
for f in (f for f in R.glob('*.webp') if f.name != 'cars.webp'):
    Image.open(f).resize((240, 180), Image.LANCZOS).save(R / 's' / f.name, quality=84, method=6)
