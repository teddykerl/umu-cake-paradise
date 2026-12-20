"""Downloads the chosen Facebook photos (docs/picks-compact.json) into src/fb/pNNN.jpg.
The number is the photo's position in the page's photo grid (newest first) when it was collected.
Then run docs/build_images.py to make the web versions."""
import json, os, time, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = 'https://scontent.fmlw2-1.fna.fbcdn.net/v/t39.30808-6/'
def decode(s):
    s = (s.replace('~S', 'stp=dst-jpg_tt6&').replace('~M', '_nc_map=urlgen_bucketless&ccb=1-7&')
          .replace('~H', '&_nc_ht=scontent.fmlw2-1.fna'))
    return P + s[1:] if s.startswith('~') else s

rows = json.load(open(os.path.join(ROOT, 'docs', 'picks-compact.json'), encoding='utf-8'))
os.makedirs(os.path.join(ROOT, 'src', 'fb'), exist_ok=True)
ok, bad = 0, []
for i, w, h, s in rows:
    raw = os.path.join(ROOT, 'src', 'fb', f'p{i:03d}.jpg')
    if not os.path.exists(raw):
        try:
            req = urllib.request.Request(decode(s), headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=30) as r, open(raw, 'wb') as f:
                f.write(r.read())
            time.sleep(.15)
        except Exception as e:
            bad.append((i, str(e))); continue
    if Image.open(raw).size != (w, h):
        bad.append((i, f'size {Image.open(raw).size} != {(w, h)}'))
    ok += 1
print(f'done: {ok} ok, {len(bad)} problems')
for b in bad: print('PROBLEM', *b)
