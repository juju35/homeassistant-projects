#!/usr/bin/env python3
"""Recompose the juju35/juju35 banner (2172×510) into the backdrop of the home page's share picture (1200×630).

Same drawing, squarer: the house and the living room side by side on the shelf, the logo and the name enlarged in the
sky, and the cream strip left empty for the counts that src/lib/og.ts writes on it at every build.
Run it again when the banner changes: python3 scripts/share_banner.py [banner-light.png]  → src/assets/share-banner.png
"""
import io, sys, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image

URL = "https://raw.githubusercontent.com/juju35/juju35/main/banner-light.png"
OUT = Path(__file__).resolve().parent.parent / "src/assets/share-banner.png"
W, H, SHELF = 1200, 630, 500      # SHELF: where the shelf's lower edge (row 374 of the banner) lands
ROW = 374
LEFT, RIGHT, FADE = 36, 1352, 36  # first column kept on each side, and the width of their cross-fade
JOIN = 722                        # column of the picture where the living room takes over

data = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urllib.request.urlopen(URL).read()
src = np.asarray(Image.open(io.BytesIO(data)).convert("RGB")).astype(float)


def key(box, opaque_rows=False):
    """Cut a flat drawing out of the sky with its soft edges: its red is far below the sky's."""
    x0, y0, x1, y1 = box
    part = src[y0:y1, x0:x1]
    red = part[..., 0]
    sky, ink = np.percentile(red, 90), np.percentile(red, 2)
    a = np.clip((sky - 45 - red) / (sky - 45 - ink - 8), 0, 1)
    if opaque_rows:  # the logo: its white branches belong to it
        for r in a:
            on = np.flatnonzero(r > 0.95)
            if len(on):
                r[on[0]:on[-1] + 1] = 1
    colour = part.copy()
    if not opaque_rows:  # one flat colour, so no sky is left in the edges
        colour[:] = np.median(part[a > 0.98], axis=0)
    return Image.fromarray(np.dstack([colour, a * 255]).round().astype("uint8"), "RGBA")


def paste(im, art, cx, top, scale):
    art = art.resize((round(art.width * scale), round(art.height * scale)), Image.LANCZOS)
    im.alpha_composite(art, (round(cx - art.width / 2), top))


# The two halves on one shelf, joined in the sky between the bush and the sofa
sky = src.copy()
v = np.linspace(0, 1, 52)[:, None, None]  # the end of the subtitle, wiped where the cross-fade would show it
sky[272:324, 1310:1350] = sky[271:272, 1310:1350] * (1 - v) + sky[324:325, 1310:1350] * v
t = np.clip((np.arange(W) - JOIN + FADE / 2) / FADE, 0, 1)[None, :, None]
a = sky[:ROW, LEFT:LEFT + W]
b = sky[:ROW, np.clip(np.arange(W) - JOIN + RIGHT, 0, src.shape[1] - 1)]
canvas = a * (1 - t) + b * t
# More sky on top, then the banner's cream strip under the shelf
edge = np.pad(canvas[:4].mean(axis=0), ((60, 60), (0, 0)), mode="edge")
edge = np.stack([np.convolve(edge[:, c], np.ones(121) / 121, "valid") for c in range(3)], axis=1)
top = np.repeat(edge[None], SHELF - ROW, axis=0)
cream = np.broadcast_to(np.median(src[380:388], axis=(0, 1)), (H - SHELF, W, 3))
im = Image.fromarray(np.vstack([top, canvas, cream]).round().astype("uint8")).convert("RGBA")

paste(im, key((996, 10, 1174, 158), True), 474, 26, 1.12)
paste(im, key((890, 160, 1290, 272)), 808, 52, 1.12)
paste(im, key((800, 274, 1352, 320)), 716, 186, 1.06)
OUT.parent.mkdir(exist_ok=True)
im.convert("RGB").save(OUT)
