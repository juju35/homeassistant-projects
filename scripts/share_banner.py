#!/usr/bin/env python3
"""Recompose the juju35/juju35 banner (2172×510) into the backdrops of the site's thumbnails.

Same drawing, squarer: the house and the living room side by side on the shelf, more sky above and the banner's cream
strip below, where src/lib/og.ts (share pictures) and video/scene.html (intro and poster) write their live figures.
Run it again when the banner changes: python3 scripts/share_banner.py [banner-light.png]
- src/assets/share-banner.png: the home page
- src/assets/share-room.png, share-sky.png: the projects, without the sun (the title takes its place); the capture stands
  in front of the bare sky, the living room is kept for a project without a capture
- src/assets/banner-name.svg, banner-line.svg: « juju35 » and « Home Assistant projects », traced to stay sharp when
  enlarged (banner-logo.svg, beside them, is the official Home Assistant logo, not made here)
- video/assets/intro.jpg: the video's intro
"""
import io, sys, urllib.request
from pathlib import Path
import numpy as np
import potrace  # pip install potracer
from PIL import Image, ImageFilter

URL = "https://raw.githubusercontent.com/juju35/juju35/main/banner-light.png"
ROOT = Path(__file__).resolve().parent.parent
ROW = 374    # the shelf's lower edge in the banner
ROOM = 1352  # first column of the living room
FADE = 36    # width of the cross-fade between the house and the living room

data = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urllib.request.urlopen(URL).read()
src = np.asarray(Image.open(io.BytesIO(data)).convert("RGB")).astype(float)


def trace(box, out):
    """Trace a flat drawing of the banner into an SVG, sharp at any size: its red is far below the sky's."""
    x0, y0, x1, y1 = box
    part = src[y0:y1, x0:x1]
    red = part[..., 0]
    sky, ink = np.percentile(red, 90), np.percentile(red, 2)
    k = 8
    big = Image.fromarray(np.clip((sky - red) / (sky - ink) * 255, 0, 255).astype("uint8"))
    big = np.asarray(big.resize((big.width * k, big.height * k), Image.BICUBIC).filter(ImageFilter.GaussianBlur(k * 0.45)))
    f = lambda p: f"{p.x / k:.2f} {p.y / k:.2f}"
    d = ""
    for curve in potrace.Bitmap(big < 128).trace(turdsize=k * k * 4, alphamax=1.1, opttolerance=0.8):
        d += f"M{f(curve.start_point)}"
        for s in curve.segments:
            d += f"L{f(s.c)}L{f(s.end_point)}" if s.is_corner else f"C{f(s.c1)} {f(s.c2)} {f(s.end_point)}"
        d += "z"
    colour = "#%02x%02x%02x" % tuple(np.median(part[red < ink + 12], axis=0).round().astype(int))
    out.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{(x1 - x0) * 2}" height="{(y1 - y0) * 2}" '
                   f'viewBox="0 0 {x1 - x0} {y1 - y0}"><path fill="{colour}" fill-rule="evenodd" d="{d}"/></svg>\n')


def wipe(im, x0, y0, x1, y1, across=False):
    """Erase a drawing from the sky: blend from one side of its box to the other."""
    if across:
        v = np.linspace(0, 1, x1 - x0)[None, :, None]
        im[y0:y1, x0:x1] = im[y0:y1, x0 - 1:x0] * (1 - v) + im[y0:y1, x1:x1 + 1] * v
    else:
        v = np.linspace(0, 1, y1 - y0)[:, None, None]
        im[y0:y1, x0:x1] = im[y0 - 1:y0, x0:x1] * (1 - v) + im[y1:y1 + 1, x0:x1] * v


def backdrop(art, left, join, size, shelf, scale=1.0):
    """The house from column `left`, the living room from `join`, on a shelf at row `shelf` of the picture."""
    w, rows = round(size[0] / scale), round(shelf / scale)
    t = np.clip((np.arange(w) - join + FADE / 2) / FADE, 0, 1)[None, :, None]
    a = art[:ROW, left:left + w]
    b = art[:ROW, np.clip(np.arange(w) - join + ROOM, 0, art.shape[1] - 1)]
    scene = a * (1 - t) + b * t
    edge = np.pad(scene[:4].mean(axis=0), ((60, 60), (0, 0)), mode="edge")
    edge = np.stack([np.convolve(edge[:, c], np.ones(121) / 121, "valid") for c in range(3)], axis=1)
    picture = Image.fromarray(np.vstack([np.repeat(edge[None], rows - ROW, axis=0), scene]).round().astype("uint8"))
    im = Image.new("RGBA", size, tuple(np.median(src[380:388], axis=(0, 1)).round().astype(int)) + (255,))
    im.paste(picture.resize((size[0], shelf), Image.LANCZOS), (0, 0))
    return im


sky = src.copy()
wipe(sky, 1310, 272, 1350, 324)  # the end of the subtitle, where the cross-fade would show it
wipe(sky, 655, 90, 875, 142)     # the cloud that the cross-fade would cut
home = backdrop(sky, 36, 722, (1200, 630), 500)

no_sun = sky.copy()
wipe(no_sun, 262, 20, 402, 142, across=True)
bare = no_sun.copy()
wipe(bare, 780, 0, ROOM, ROW - 14, across=True)

(ROOT / "video/assets").mkdir(exist_ok=True)
home.convert("RGB").save(ROOT / "src/assets/share-banner.png")
backdrop(no_sun, 36, 722, (1200, 630), 520).convert("RGB").save(ROOT / "src/assets/share-room.png")
backdrop(bare, 36, 1300, (1200, 630), 520).convert("RGB").save(ROOT / "src/assets/share-sky.png")
backdrop(sky, 44, 692, (1920, 1080), 830, 1.3).convert("RGB").save(ROOT / "video/assets/intro.jpg", quality=92)
trace((890, 160, 1290, 272), ROOT / "src/assets/banner-name.svg")
trace((800, 274, 1352, 320), ROOT / "src/assets/banner-line.svg")
