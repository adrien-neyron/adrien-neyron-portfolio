"""Plan macro de la goutte (transition 3 → 4, goutte héroïne) à partir d'une image nocturne générée par IA (1408 x 768).
Nuit : image d'origine, légèrement resserrée vers le marine de la charte. Jour : même photo étalonnée en clair
(la luminance est inversée puis teintée entre un ciel pâle et l'encre ardoise : la goutte se lit comme une goutte
sur fond lumineux, cerclée de sombre). Aucun hasard : déterministe.
Ne retire PAS les marqueurs de provenance invisibles éventuels de l'image d'origine (voir docs/admin-boucle.md).
Outils : numpy + sips (macOS) + cwebp. Pas de PIL/OpenCV.
Usage : python3 -I hero-macro.py <nuit.jpg> <dossier_sortie>
Produit macro-drop-{dark,light}{,-m}.webp (1408 et 800 px de large)."""
import os
import subprocess
import sys
import tempfile

import numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]


def read_bmp(path):
    b = open(path, 'rb').read()
    off = int.from_bytes(b[10:14], 'little')
    w = int.from_bytes(b[18:22], 'little', signed=True)
    h = int.from_bytes(b[22:26], 'little', signed=True)
    bpp = int.from_bytes(b[28:30], 'little')
    assert bpp in (24, 32), bpp
    n = bpp // 8
    row = (w * n + 3) // 4 * 4
    a = np.frombuffer(b, np.uint8, count=row * abs(h), offset=off).reshape(abs(h), row)[:, :w * n].reshape(abs(h), w, n)
    a = a[:, :, 2::-1] if n == 3 else a[:, :, [2, 1, 0]]
    return (a[::-1] if h > 0 else a).astype(np.float32) / 255


def write_webp(img, path, width):
    with tempfile.TemporaryDirectory() as d:
        ppm = os.path.join(d, 'x.ppm')
        h, w, _ = img.shape
        with open(ppm, 'wb') as f:
            f.write(b'P6\n%d %d\n255\n' % (w, h))
            f.write((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8).tobytes())
        subprocess.run(['cwebp', '-quiet', '-q', '80', '-m', '6', '-resize', str(width), '0', ppm, '-o', path], check=True)


def hexc(s):
    return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


with tempfile.TemporaryDirectory() as d:
    bmp = os.path.join(d, 'src.bmp')
    subprocess.run(['sips', '-s', 'format', 'bmp', SRC, '--out', bmp], check=True, capture_output=True)
    img = read_bmp(bmp)

lum = img @ np.array([.2126, .7152, .0722], np.float32)
lo, hi = np.percentile(lum, 1), np.percentile(lum, 99.6)
t = np.clip((lum - lo) / (hi - lo), 0, 1)

# nuit : on garde la photo, ombres tirées vers le marine de la charte (#070A14 → #182C42)
navy = hexc('#0B1424')
night = img * .9 + navy * (1 - t[..., None]) * .1

# jour : luminance inversée, teinte entre ciel pâle et encre ardoise ; légère courbe pour garder la goutte nette
pale, ink = hexc('#E9EFF2'), hexc('#1E3446')
k = np.power(t, .72)[..., None]
day = pale * (1 - k) + ink * k

os.makedirs(OUT, exist_ok=True)
for name, im in (('dark', night), ('light', day)):
    write_webp(im, os.path.join(OUT, f'macro-drop-{name}.webp'), 1408)
    write_webp(im, os.path.join(OUT, f'macro-drop-{name}-m.webp'), 800)
print('ok')
