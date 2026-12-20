"""Draws the Umu Cake Paradise logo: a line-drawn cupcake with a heart on top (their own logo has
cupcake icons), 'Umu' in a connected script, and CAKE PARADISE in spaced capitals between two rules.
Their real logo is a round badge around a stock photo, so it can't be cut out cleanly.
Fonts (SIL Open Font License, github.com/google/fonts): Dancing Script, Outfit."""
from PIL import Image, ImageDraw, ImageFont
import math
F = 'src/fonts/'
PINK = (228, 39, 143)          # their logo's hot pink
S = 3                                   # supersample
W, H = 1000 * S, 1100 * S
m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
STROKE = 10 * S

def bez(p0, p1, p2, p3, n=60):
    return [tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*e for a, b, c, e in zip(p0, p1, p2, p3))
            for t in (i / n for i in range(n + 1))]
def stroke(pts, w=STROKE):
    """A round brush stamped every pixel along the path: smooth edges at any curve."""
    pts = [(x * S, y * S) for x, y in pts]; r = w / 2
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0)))
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n; y = y0 + (y1 - y0) * i / n
            d.ellipse([x - r, y - r, x + r, y + r], fill=255)

# ---- the cupcake (units = final pixels; centred on x=500), after the cupcake icons in their own logo ----
CX = 500
# paper case: a tapered cup with pleats
stroke([(CX - 118, 214), (CX - 86, 338)]); stroke([(CX + 118, 214), (CX + 86, 338)])
stroke(bez((CX - 86, 338), (CX - 40, 350), (CX + 40, 350), (CX + 86, 338)))
for k in (-2, -1, 0, 1, 2):
    stroke([(CX + k * 40, 226), (CX + k * 29, 336)], int(STROKE * .7))
# rim of the case, a soft wave
stroke(bez((CX - 134, 214), (CX - 60, 236), (CX + 60, 192), (CX + 134, 214)))
# frosting: three stacked swirls, each narrower than the last
stroke(bez((CX - 134, 214), (CX - 170, 170), (CX - 120, 148), (CX - 70, 160)))
stroke(bez((CX - 70, 160), (CX - 10, 176), (CX + 120, 150), (CX + 134, 214)))
stroke(bez((CX - 100, 156), (CX - 120, 112), (CX - 70, 96), (CX - 30, 106)))
stroke(bez((CX - 30, 106), (CX + 20, 118), (CX + 110, 100), (CX + 104, 150)))
stroke(bez((CX - 62, 102), (CX - 70, 66), (CX - 20, 50), (CX + 10, 60)))
stroke(bez((CX + 10, 60), (CX + 50, 70), (CX + 76, 70), (CX + 70, 104)))
# base swoosh, running out past the right like a flourish
stroke(bez((CX - 190, 360), (CX - 60, 378), (CX + 120, 364), (CX + 232, 392)))
# heart on top (outline)
hx, hy, k = CX + 4, 22, 1.25
heart = []
for i in range(121):
    t = i / 120 * 2 * math.pi
    x = 16 * math.sin(t) ** 3
    y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
    heart.append((hx + x * k, hy - y * k))
stroke(heart, int(STROKE * .9))

# ---- lettering ----
def font(file, size, wght):
    f = ImageFont.truetype(F + file, size * S); f.set_variation_by_axes([wght]); return f
umu = font('DancingScript.ttf', 300, 700)
l, t, r, b = d.textbbox((0, 0), 'Umu', font=umu)
d.text(((W - (r - l)) / 2 - l, 400 * S - t), 'Umu', font=umu, fill=255)
umu_bottom = 400 * S + (b - t)

mark_mask = m.copy()                     # cake + 'Umu' only, for the particle hero
caps = font('Outfit.ttf', 54, 500); TRACK = 54 * S * .16
word = 'CAKE PARADISE'
widths = [d.textlength(ch, font=caps) for ch in word]
total = sum(widths) + TRACK * (len(word) - 1)
x = (W - total) / 2; y = umu_bottom + 40 * S
_, ct, _, cb = d.textbbox((0, 0), 'CAKES', font=caps)
for ch, w in zip(word, widths):
    d.text((x, y - ct), ch, font=caps, fill=255); x += w + TRACK
mid = y + (cb - ct) / 2
for sgn in (-1, 1):
    inner = (W - total) / 2 - 30 * S if sgn < 0 else (W + total) / 2 + 30 * S
    d.line([(inner, mid), (inner + sgn * 84 * S, mid)], fill=255, width=6 * S)

# ---- crop, downsample, colour ----
bb = m.getbbox(); pad = 10 * S
m = m.crop((bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad))
m = m.resize((m.width // S, m.height // S), Image.LANCZOS)
out = Image.new('RGBA', m.size, PINK + (0,)); out.putalpha(m)
out.save('assets/img/umu-logo.png', optimize=True)
print('logo', out.size)
mk = mark_mask.crop(mark_mask.getbbox()); mk = mk.resize((mk.width // S, mk.height // S), Image.LANCZOS)
mark = Image.new('RGBA', mk.size, PINK + (0,)); mark.putalpha(mk); mark.save('assets/img/umu-mark.png', optimize=True)
print('mark', mark.size)

# favicon + touch icon: the cake drawing on its own, on the site's night colour
icon = out.crop((0, 0, out.width, int(out.height * .5)))
icon = icon.crop(icon.getbbox())
sq = Image.new('RGBA', (512, 512), (26, 8, 22, 255))
ic = icon.copy(); ic.thumbnail((380, 380), Image.LANCZOS); sq.alpha_composite(ic, ((512 - ic.width) // 2, (512 - ic.height) // 2))
sq.resize((180, 180), Image.LANCZOS).save('assets/img/favicon.png')
sq.save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print('icons done')
