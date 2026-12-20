"""Rebuilds every web image from the original Facebook downloads in src/fb/.
Full size: long side capped at 2000, WebP q86.  -sm: long side 900, WebP q80 (spiral cards).
ba-1 / ba-2: square crops of the two first-grade cakes for the comparison slider.  og.jpg: link preview."""
from PIL import Image
import glob, os
SRC, OUT = 'src/fb', 'assets/img'
for f in glob.glob(f'{OUT}/p*.webp'): os.remove(f)

def save(im, path, q, long_side=None):
    im = im.convert('RGB')
    if long_side and max(im.size) > long_side:
        im.thumbnail((long_side, long_side), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6)
    return im.size

for f in sorted(glob.glob(f'{SRC}/p*.jpg')):
    n = os.path.basename(f)[:-4]
    im = Image.open(f)
    print(n, save(im, f'{OUT}/{n}.webp', 86, 2000), save(im, f'{OUT}/{n}-sm.webp', 80, 900))

def square(n, top_frac, out):
    im = Image.open(f'{SRC}/{n}.jpg').convert('RGB'); w, h = im.size; t = int(h * top_frac)
    im.crop((0, t, w, t + w)).save(f'{OUT}/{out}.webp', 'WEBP', quality=86, method=6)

square('p036', .12, 'ba-1')     # "Ready for 1st grade"
square('p281', .07, 'ba-2')     # "First grade, here I come"

og = Image.open(f'{SRC}/p016.jpg').convert('RGB'); w, h = og.size; t = int(w * 630 / 1200); y0 = int(h * .40)
og.crop((0, y0, w, y0 + t)).resize((1200, 630), Image.LANCZOS).save(f'{OUT}/og.jpg', quality=88)
print('ba/og done')
