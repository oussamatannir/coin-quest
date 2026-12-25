"""Crop the portraits so that every face sits in the centre, and give them one common warm grey tone.

usage: python tools/portraits.py SOURCE_FOLDER OUTPUT_FOLDER    (source files named <key>.img)
"""
import sys
from PIL import Image, ImageOps

# centre of the face (x, y) as fractions of the source, then the crop width as a fraction of the source width
FACE = {'leibniz': (.52, .32, .56), 'jbernoulli': (.50, .29, .50), 'euler': (.46, .21, .44), 'hardy': (.47, .23, .40),
        'macmahon': (.445, .33, .80), 'ramanujan': (.50, .40, .76), 'polya': (.50, .43, .92), 'ono': (.615, .44, .68)}
DARK, LIGHT = (24, 21, 19), (250, 248, 243)


def crop(im, cx, cy, width, ratio):
    """A crop of the given width and height ratio, moved inside the picture when it would leave it."""
    w, h = im.size
    cw = min(w * width, w)
    ch = min(cw * ratio, h)
    x = max(0, min(w - cw, cx * w - cw / 2))
    y = max(0, min(h - ch, cy * h - ch / 2))
    return im.crop((round(x), round(y), round(x + cw), round(y + ch)))


def tone(im):
    return ImageOps.colorize(ImageOps.autocontrast(im.convert('L'), cutoff=.5), DARK, LIGHT)


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    for key, (cx, cy, width) in FACE.items():
        im = Image.open(f'{src}/{key}.img').convert('RGB')
        tone(crop(im, cx, cy, width, 1)).resize((320, 320), Image.LANCZOS).save(f'{out}/{key}-face.webp', quality=84, method=6)
        big = crop(im, cx, cy + .04, min(1, width * 1.35), 1.2)
        big.thumbnail((560, 672), Image.LANCZOS)
        tone(big).save(f'{out}/{key}.webp', quality=82, method=6)
