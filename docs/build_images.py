"""Rebuilds every web image from the original Facebook downloads in src/fb/.
Three sizes per photo, so each screen downloads only what it shows (index.html uses srcset):
  pNNN.webp     1200 wide, WebP q80  (big screens, sharp screens)
  pNNN-md.webp   900 wide, WebP q78
  pNNN-sm.webp  fills a 480x640 box, WebP q74  (phones, spiral cards, blurred backgrounds)
ba-1 / ba-2: square crops of the two first-grade cakes for the comparison slider (1200 and -sm 640).
og.jpg: link preview.  Prints the srcset widths to paste into index.html."""
from PIL import Image
import glob, os
SRC, OUT = 'src/fb', 'assets/img'
for f in glob.glob(f'{OUT}/p*.webp'): os.remove(f)

def save(im, path, q, w=None, box=None):
    im = im.convert('RGB')
    if box:   # smallest size that still covers the box
        s = max(box[0] / im.width, box[1] / im.height)
        if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    elif w and im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6)
    return im.size

for f in sorted(glob.glob(f'{SRC}/p*.jpg')):
    n = os.path.basename(f)[:-4]
    im = Image.open(f)
    sm = save(im, f'{OUT}/{n}-sm.webp', 74, box=(480, 640))
    md = save(im, f'{OUT}/{n}-md.webp', 78, w=900)
    lg = save(im, f'{OUT}/{n}.webp', 80, w=1200)
    print(f'{n}: assets/img/{n}-sm.webp {sm[0]}w, assets/img/{n}-md.webp {md[0]}w, assets/img/{n}.webp {lg[0]}w')

def square(n, top_frac, out):
    im = Image.open(f'{SRC}/{n}.jpg').convert('RGB'); w, h = im.size; t = int(h * top_frac)
    sq = im.crop((0, t, w, t + w))
    sq.resize((1200, 1200), Image.LANCZOS).save(f'{OUT}/{out}.webp', 'WEBP', quality=80, method=6)
    sq.resize((640, 640), Image.LANCZOS).save(f'{OUT}/{out}-sm.webp', 'WEBP', quality=76, method=6)

square('p036', .12, 'ba-1')     # "Ready for 1st grade"
square('p281', .07, 'ba-2')     # "First grade, here I come"

og = Image.open(f'{SRC}/p016.jpg').convert('RGB'); w, h = og.size; t = int(w * 630 / 1200); y0 = int(h * .40)
og.crop((0, y0, w, y0 + t)).resize((1200, 630), Image.LANCZOS).save(f'{OUT}/og.jpg', quality=88)
print('ba/og done')
