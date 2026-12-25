#!/usr/bin/env python3
"""The street of the contributions page (src/pages/contributing.astro), written to public/scenes/street/, by day and by night.

    git clone --depth 1 https://github.com/juju35/ha-seasons ../ha-seasons
    python3 scripts/street.py ../ha-seasons

The houses, trees, flowers, clouds and the moon are the drawings of juju35/ha-seasons (its scripts/ folder), so the site
and the theme share one hand; the SVGs are committed, the clone is only needed to draw them again. Added here: the
town houses out of the snow, the countryside that tiles behind every row of houses, the gardens, and the coffee kiosk.
Edit this file and run it, never the SVGs.
"""
import math
import random
import re
import sys
from pathlib import Path

if len(sys.argv) != 2 or not (Path(sys.argv[1]) / "scripts" / "scenery.py").exists():
    sys.exit(__doc__)
sys.path.insert(0, str(Path(sys.argv[1]).resolve() / "scripts"))
import holidays  # noqa: E402
import houses as H  # noqa: E402
import props  # noqa: E402
import scenery as SC  # noqa: E402
import street as ST  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "public" / "scenes" / "street"
n, grad, rect, oval = H.n, props.grad, H.rect, H.oval


def p(d, fill="none", stroke="", w=1, extra=""):
    """props.p, which rounds the ends of its strokes by itself."""
    return props.p(d, fill, stroke, w, extra.replace('stroke-linecap="round"', "").strip())


def still(s):
    """Without the animations: a background picture shows the drawing at rest."""
    return re.sub(r"<animate(Transform)?\b[^>]*/>|<!--.*?-->", "", s)


def save(name, dark, box, body):
    x, y, w, h = box
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}" fill="none">{still(body)}</svg>\n'
    s = re.sub(r"(\.\d)\d+", r"\1", s) if name not in ("sky",) else s
    (OUT / f"{name}-{'dark' if dark else 'light'}.svg").write_text(s)


# ---------------------------------------------------------------- town houses, in the good season
# wall, quoins, roof, shutters, storeys, width
TOWN = {
    "cottage-0": ("#f0d9a8", "#c9a877", "#b5532f", "#3f7a78", 1, 170), "cottage-1": ("#e8b7a0", "#c08a72", "#7a4334", "#4a5f86", 1, 164),
    "cottage-2": ("#bcd3e6", "#8ba5bd", "#4d5a72", "#b2503f", 1, 172), "cottage-3": ("#f3eee2", "#cfc4ac", "#a8492e", "#2f6fa8", 1, 176), "cottage-4": ("#cfe0bd", "#9fb588", "#8a4a36", "#7a5038", 1, 166),
    "town-0": ("#f2cf8e", "#cba266", "#a8492e", "#3d6b58", 2, 168), "town-1": ("#e9a68c", "#bf7a62", "#6d4436", "#3f5f8a", 2, 160), "town-2": ("#c9d9ea", "#96aec6", "#51607c", "#8a3f4a", 2, 172),
    "town-3": ("#f4ead6", "#d0bd98", "#b5532f", "#2f7f8c", 2, 164), "town-4": ("#dcc3e0", "#ad8fb4", "#5d4a68", "#4f7a52", 2, 170),
    "tall-0": ("#f6dfb0", "#cfae78", "#a8492e", "#35708a", 3, 160), "tall-1": ("#e6b49a", "#b9836a", "#74402f", "#4b6b48", 3, 164), "tall-2": ("#bfd2c4", "#8ea796", "#4f5d64", "#9a4a3c", 3, 158),
}
BLOOMS = ["#e5484f", "#f06a9a", "#ffffff", "#f7b52c", "#c23b58"]


def town(name, on):
    """ha-seasons' town house (props.town_house) without its snow: tiles on the slopes, geraniums on the sills, a climbing
    rose or a vine by the door, a doorstep, a gutter and its downpipe."""
    wall, stone, roof, blind, storeys, w = TOWN[name]
    k = list(TOWN).index(name)
    r, u = H.Rng(71 + k * 13), f"tn{k}"
    h, x = 44 + storeys * 52, -w / 2
    top, rise = -h, w * .44
    joints = "".join(f"M{n(x + 12 + r() * (w - 40))} {n(-14 - r() * (h - 24))}h{n(8 + r() * 14)}" for _ in range(24))
    quoin = "".join(rect(x if s < 0 else -x - (13 if q % 2 else 9), top + q * 11, 13 if q % 2 else 9, 9.6) for s in (-1, 1) for q in range(int(h // 11)))
    o = (f'<defs>{grad(u, [(0, "#0b1424", .26), (.16, "#0b1424", .06), (.5, "#ffffff", .1), (1, "#0b1424", 0)], True)}</defs>' + p(rect(x, top, w, h), wall) + p(joints, stroke=stone, w=3, extra='opacity=".5"')
         + p(rect(x, -16, w, 16), stone, extra='opacity=".75"') + p("".join(f"M{n(x + 6 + q * 21)} -8h15" for q in range(int(w // 21))), stroke="#5a4a3a", w=1, extra='opacity=".35"') + p(quoin, stone))
    # the wall itself: coursed stone, half-timbering over a stone foot, or bricks showing through the render
    tints = [SC._blend(wall, c, a) for c, a in (("#000000", .05), ("#ffffff", .14), (stone, .3), ("#000000", .1), ("#ffffff", .05), (stone, .14))]
    look = k % 3
    if look == 0:
        o += H.stones(x, top, w, h, 21 + k, tints, 22, 11, SC._blend(wall, stone, .75)) + p(quoin, stone) + p(quoin.replace("v9.6", "v1.4"), "#ffffff", extra='opacity=".3"')
    elif look == 1:
        o += H.stones(x, -40, w, 40, 21 + k, [SC._blend(stone, c, a) for c, a in (("#000000", .06), ("#ffffff", .2), ("#ffffff", .08), ("#000000", .14))], 24, 10, SC._blend(stone, "#ffffff", .3))
        beam, d = "#6b4a34", ""
        for f in range(storeys + 1):
            y = top + f * 52 + (3 if f == 0 else 0)
            if y < -38:
                d += rect(x, y, w, 7)
        d += rect(x, -44, w, 7) + rect(x, top, 7, h - 40) + rect(-x - 7, top, 7, h - 40) + rect(-3.5, top, 7, h - 40)
        brace = "".join(f"M{n(s * 4)} {n(top + f * 52 + 10)}L{n(s * w * .1)} {n(min(-44, top + f * 52 + 52))}" for f in range(storeys) for s in (-1, 1)) + "".join(f"M{n(s * (w / 2 - 6))} {n(min(-44, top + f * 52 + 50))}L{n(s * (w / 2 - 14))} {n(top + f * 52 + 10)}" for f in range(storeys) for s in (-1, 1))
        o += p(brace, stroke=beam, w=5) + p(d, beam) + p(d.replace("v7h", "v1.4h"), "#ffffff", extra='opacity=".18"')
    else:
        rb, bricks = random.Random(k), H.Ink()
        for _ in range(9 + storeys * 4):  # patches where the render has gone
            a, b, m = rb.uniform(x + 16, -x - 50), rb.uniform(top + 8, -26), rb.randrange(2, 5)
            for i in range(m):
                for j in range(rb.randrange(2, 4)):
                    bricks.add(rb.choice(["#b9684c", "#c77a5a", "#a85a40", "#cf8a68"]), rect(a + j * 12 + (6 if i % 2 else 0), b + i * 6, 11, 5))
        o += p("".join(f"M{n(x + 14)} {n(top + 22 + q * 26)}H{n(-x - 14)}" for q in range(int(h // 26) - 1)), stroke=stone, w=1, extra='opacity=".45"') + bricks.fill(' opacity=".8"') + H.stones(x, -18, w, 18, 3 + k, tints[2:], 20, 9, stone) + p(quoin, stone)
    # chimney: bricks, a slab and two pots
    cx, cy, ch = w * .2, top - rise * .98, rise * .6
    chim = (p(rect(cx, cy, 22, ch), "#a5644a") + p("".join(f"M{n(cx)} {n(cy + q * 6)}h22" for q in range(1, int(ch // 6) + 1)) + "".join(f"M{n(cx + (6 if q % 2 else 13))} {n(cy + q * 6)}v6" for q in range(int(ch // 6))), stroke="#e0b9a0", w=.8, extra='opacity=".6"')
            + p(rect(cx + 15, cy, 7, ch), "#000000", extra='opacity=".14"') + p(rect(cx - 3, cy - 5, 28, 6), "#cfc4b4") + p(rect(cx + 2, cy - 14, 7, 9) + rect(cx + 13, cy - 14, 7, 9), "#b5532f"))
    gable = p(f"M{n(x)} {top}L0 {n(top - rise)}L{n(-x)} {top}Z", wall) + p(f"M{n(x)} {top}L0 {n(top - rise)}L{n(-x)} {top}Z", "#ffffff", extra='opacity=".12"')
    if look == 1:
        gable += p(f"M0 {n(top - rise + 6)}V{top}M{n(x * .5)} {n(top - rise * .48)}V{top}M{n(-x * .5)} {n(top - rise * .48)}V{top}M{n(x * .5)} {n(top - rise * .46)}H{n(-x * .5)}M{n(x * .84)} {top}L{n(x * .5)} {n(top - rise * .3)}M{n(-x * .84)} {top}L{n(-x * .5)} {n(top - rise * .3)}", stroke="#6b4a34", w=5)
    else:
        gable += p("".join(f"M{n(x * (1 - (q + 1) / 8) + 6)} {n(top - rise * q / 8)}H{n(-x * (1 - (q + 1) / 8) - 6)}" for q in range(7)), stroke=stone, w=1.4, extra='opacity=".6"') + p("".join(f"M{n(x * (1 - (q + 1) / 8) + 14 + j * 24 + (q % 2) * 10)} {n(top - rise * q / 8)}v{n(-rise / 8)}" for q in range(6) for j in range(max(0, int((w * (1 - (q + 1) / 8) - 20) // 24)))), stroke=stone, w=1.2, extra='opacity=".5"')
    oeil = p(oval(0, top - rise * .5, 10.5, 10.5), stone) + p(oval(0, top - rise * .5, 7.5, 7.5), "#ffe08a" if on else "#5b7086") + p(f"M-7.5 {n(top - rise * .5)}h15M0 {n(top - rise * .5 - 7.5)}v15", stroke="#f1ece0", w=1.6)
    # the slopes: a board under a row of canal tiles, each with its light and its shadow
    o += chim + gable + oeil + p(f"M{n(x - 12)} {top + 7}L0 {n(top - rise - 7)}L{n(-x + 12)} {top + 7}L{n(-x + 3)} {top + 9}L0 {n(top - rise + 9)}L{n(x - 3)} {top + 9}Z", "#6e4a34")
    run = math.hypot(w / 2 + 12, rise + 12)
    m = int(run // 9)
    for s in (-1, 1):
        for q in range(m):
            t = (q + .5) / m
            tx, ty = s * (w / 2 + 12) * (1 - t), top + 5 - (rise + 13) * t
            a = -s * math.degrees(math.atan2(rise + 13, w / 2 + 12))
            shade = SC._blend(roof, "#ffffff" if r() > .5 else "#000000", r() * .16)
            o += f'<g transform="translate({n(tx)} {n(ty)}) rotate({n(a)})"><path d="M-6 3V-3Q-6 -6 0 -6T6 -3V3Q0 5.5 -6 3Z" fill="{shade}"/><path d="M-4.5 -3.400Q0 -5.2 4.5 -3.4" stroke="#fff" stroke-width="1" opacity=".35"/><path d="M{5 * -s} -3V3" stroke="#000" stroke-width="1.2" opacity=".25"/></g>'
    o += p(f"M-7 {n(top - rise - 6)}q7 -9 14 0l-2 6h-10Z", SC._blend(roof, "#ffffff", .12))
    cols = (-w * .27, w * .27)
    for f in range(storeys):
        y = top + 16 + f * 52
        for cx in cols if f < storeys - 1 else cols[1:]:
            lit = on and r() < .75
            o += (p(rect(cx - 24, y, 9, 34) + rect(cx + 15, y, 9, 34), blind) + p("".join(f"M{n(cx + a)} {y + 5 + q * 4}h7" for a in (-23, 16) for q in range(8)), stroke="#10181c", w=1, extra='opacity=".3"')
                  + p(f"M{n(cx - 24)} {y}v34M{n(cx + 15)} {y}v34", stroke="#ffffff", w=1, extra='opacity=".35"') + p(rect(cx - 14, y - 4, 28, 40), "#f1ece0") + p(rect(cx - 11, y, 22, 33), "#ffe08a" if lit else "#6d8fae")
                  + ("" if lit else p(f"M{n(cx - 11)} {y + 22}L{n(cx + 6)} {y}h5V{y + 6}L{n(cx - 8)} {y + 33}h-3Z", "#c4dcee", extra='opacity=".6"'))
                  + p(f"M{n(cx - 11)} {y}h7q0 18 -7 26ZM{n(cx + 11)} {y}h-7q0 18 7 26Z", "#ffb44a" if lit else "#f4f8fa", extra='opacity=".7"')
                  + p(f"M{n(cx)} {y}v33M{n(cx - 11)} {y + 11}h22M{n(cx - 11)} {y + 22}h22", stroke="#f1ece0", w=2) + p(f"M{n(cx - 11)} {y + 1}h22", stroke="#000000", w=2.4, extra='opacity=".18"') + p(rect(cx - 17, y + 34, 34, 4), "#e3dac8")
                  + p(rect(cx - 15, y + 36, 30, 5), "#8a5a3a") + H.flowers(cx - 17, y + 38, 34, 13, 5 + k * 7 + f * 3 + round(cx), BLOOMS))
    dx = -w * .24
    o += (p(f"M{n(dx - 19)} 0V-50Q{n(dx)} -66 {n(dx + 19)} -50V0Z", stone) + p("".join(f"M{n(dx - 19)} {-9 - q * 10}h6M{n(dx + 13)} {-9 - q * 10}h6" for q in range(4)), stroke="#5a4a3a", w=1, extra='opacity=".4"')
          + p(f"M{n(dx - 13)} 0V-46Q{n(dx)} -58 {n(dx + 13)} -46V0Z", blind) + p(f"M{n(dx - 9)} -34V-43Q{n(dx)} -51 {n(dx + 9)} -43V-34Z", "#ffe08a" if on else "#7f9db8") + p(f"M{n(dx)} -34V-49", stroke=blind, w=2)
          + p(rect(dx - 9, -29, 7.5, 12) + rect(dx + 1.5, -29, 7.5, 12) + rect(dx - 9, -14, 18, 9), stroke="#10181c", w=1.1, extra='opacity=".4"') + p(oval(dx + 9.5, -22, 1.5, 1.5), "#f0cf80")
          + p(rect(dx + 24, -50, 7, 11), "#ffe39a" if on else "#dfe6ec", "#2b313c", 1.6) + p(f"M{n(dx + 22)} -50l5.5 -5l5.5 5Z", "#2b313c") + p(rect(dx - 20, -3, 40, 4), "#d8d0c0") + p(f"M{n(dx - 20)} -3h40", stroke="#ffffff", w=1, extra='opacity=".6"'))
    # gutter, downpipe, and what climbs the wall
    o += p(f"M{n(-x - 4)} {top + 8}V-4q0 4 5 4", stroke="#7d8790", w=3.4) + p(f"M{n(-x - 5)} {top + 8}V-6", stroke="#c4ccd2", w=1) + p(rect(x, top, w, h), f"url(#{u})")
    climb, rr = [], random.Random(k)
    for q in range(54):
        t = rr.random() ** 1.3
        climb.append((x + 4 + rr.gauss(0, 3.4) + t * t * 20, -2 - t * (h * .82), rr.uniform(2.6, 4.6)))
    o += p(f"M{n(x + 5)} 0C{n(x)} {n(-h * .3)} {n(x + 12)} {n(-h * .5)} {n(x + 22)} {n(-h * .8)}", stroke="#6b4c34", w=2)
    for c, dd in (("#3f7d3a", 0), ("#5c9f4c", -1)):
        o += p("".join(oval(a + dd, b + dd, q - (1.2 if dd else 0), (q - (1.2 if dd else 0)) * .8) for a, b, q in climb), c)
    if k % 3 != 1:
        c = ["#f06a9a", "#fff1f4", "#e5484f", "#a56ad6"][k % 4]
        o += p("".join(oval(a, b, 2.4, 2.4) for a, b, _q in climb[::3]), c) + p("".join(oval(a - .7, b - .7, .9, .9) for a, b, _q in climb[::3]), "#ffffff", extra='opacity=".7"')
    # an iron balcony on the taller ones, a bench under the window of the small ones
    if storeys > 1:
        y, bx = top + 16 + 34, -w * .27
        o += p(rect(bx - 25, y + 1, 50, 4), "#8f8678") + p(f"M{n(bx - 24)} {y - 13}h48M{n(bx - 24)} {y}h48", stroke="#262b36", w=2) + p("".join(f"M{n(bx - 24 + q * 4)} {y - 13}v13" for q in range(13)), stroke="#262b36", w=1) + p(f"M{n(bx - 20)} {y + 5}q0 8 8 8M{n(bx + 20)} {y + 5}q0 8 -8 8", stroke="#262b36", w=2)
    else:
        bx = w * .27
        o += p(rect(bx - 24, -17, 48, 4) + rect(bx - 24, -30, 48, 3.4) + rect(bx - 24, -24, 48, 3.4), "#9c6a40") + p(f"M{n(bx - 24)} -16h48M{n(bx - 24)} -29.4h48", stroke="#d9a873", w=1) + p(f"M{n(bx - 19)} -30V0M{n(bx + 19)} -30V0", stroke="#4a3222", w=3)
    # pots on the doorstep
    for q, px in enumerate((dx - 27, dx + 26)):
        o += p(f"M{n(px - 6)} -9h12l-2 10h-8Z", "#c8693f") + p(rect(px - 7, -11, 14, 3), "#dd8559") + H.flowers(px - 9, -8, 18, 16, 40 + k * 3 + q, BLOOMS[q:] + BLOOMS[:q])
    return o


def summer(svg):
    """A drawing out of the snow: its white patches go."""
    for c in ("#ffffff",):
        svg = re.sub(rf'<path [^>]*fill="{c}"[^>]*/>', "", svg)
    return svg


# ---------------------------------------------------------------- the countryside behind the houses
SW, SH = 1600, 300


def waves(base, *parts):
    return lambda x: base + sum(math.sin(x / SW * math.tau * k + q) * a for k, a, q in parts)


def ridge(yfn, fill, extra=""):
    return p("M0 300" + "".join(f"L{x} {n(yfn(x))}" for x in range(0, SW + 1, 8)) + f"L{SW} 300Z", fill, extra=extra)


def sky(dark):
    c = {"top": "#0a1230", "mid": "#1a2c5a", "low": "#46507e", "far": "#26345f", "h1": "#1d3a4a", "h2": "#1f4537", "h3": "#24502f", "h4": "#2b5a35"} if dark else \
        {"top": "#5fb0ee", "mid": "#a6d6f7", "low": "#eef5ee", "far": "#a9c4dc", "h1": "#b4d6c6", "h2": "#a3d394", "h3": "#8ec978", "h4": "#7fbe69"}
    o = f'<defs>{SC.lin("sk", [(0, c["top"]), (.45, c["mid"]), (.72, c["low"])])}</defs>' + p(f"M0 0H{SW}V{SH}H0Z", "url(#sk)")
    if dark:
        r = random.Random(8)
        band = lambda x: 92 - math.sin(x / SW * math.tau) * 48  # noqa: E731 — the Milky Way
        for q, (count, spread, size, op) in enumerate(((900, 30, .45, .34), (420, 17, .5, .5), (330, 0, .6, .8), (90, 0, 1, .95))):
            d = ""
            for _ in range(count):
                x = r.uniform(3, SW - 3)
                y = band(x) + r.gauss(0, spread) if spread else r.uniform(0, 1) ** 1.3 * 190
                if 1 < y < 200:
                    d += f"M{n(x)} {n(y)}h0"
            o += p(d, stroke=["#c9d6ff", "#e6ecff", "#ffffff", "#ffffff"][q], w=size * 2, extra=f'stroke-linecap="round" opacity="{op}"')
        o += p("".join(f"M{n(r.uniform(5, SW - 5))} {n(r.uniform(4, 150))}h0" for _ in range(26)), stroke="#ffd9a8", w=2, extra='stroke-linecap="round"')
        for x, y in ((214, 46), (690, 28), (1120, 70), (1420, 34)):
            o += p(f"M{x} {y - 6}L{x + .9} {y - .9}L{x + 6} {y}L{x + .9} {y + .9}L{x} {y + 6}L{x - .9} {y + .9}L{x - 6} {y}L{x - .9} {y - .9}Z", "#ffffff")
    tone, op = ("#5d6c9c", .62) if dark else ("#ffffff", .97)
    for x, y, s in ((170, 116, 1.05), (470, 111, .6), (760, 128, .8), (1050, 112, 1.15), (1300, 134, .55), (1475, 113, .75)):
        o += SC.cloud(x, y, s, tone, op, 0)
    far, h1, h2, h3, h4 = waves(196, (3, 14, .4), (7, 7, 2), (13, 3, 1)), waves(212, (2, 9, 1), (5, 6, 3)), waves(232, (3, 8, 2.4), (6, 3, .7)), waves(252, (2, 6, 4), (5, 3, 1.6)), waves(276, (3, 4, .9), (4, 2, 2.2))
    air = "#d8ecf2" if not dark else "#16233f"
    o += ridge(far, c["far"]) + ridge(h1, c["h1"]) + f'<g>{SC.grove(lambda x: h1(x) + 3, 14, 700, dark, air, 6)}{SC.grove(lambda x: h1(x) + 3, 860, SW - 20, dark, air, 9)}</g>'
    o += ridge(h2, c["h2"])
    # ploughed and flowering fields, their furrows running to the ridge
    for k, x in enumerate((90, 520, 900, 1330)):
        y, tint = h2(x) + 8, (["#e8cf6a", "#b79ad8", "#d9c07a", "#f0d560"] if not dark else ["#5b5a34", "#4a4470", "#555038", "#5e5c36"])[k]
        o += p(f"M{x} {n(y + 16)}Q{x + 70} {n(y - 5)} {x + 150} {n(y + 2)}L{x + 176} {n(y + 22)}Q{x + 80} {n(y + 12)} {x} {n(y + 16)}Z", tint, extra='opacity=".85"')
        o += p("".join(f"M{x + 22 + q * 15} {n(y + 15 - q * .2)}L{x + 48 + q * 11} {n(y + 3 - (1 if 3 < q < 8 else 0))}" for q in range(9)), stroke="#000000", w=1, extra='opacity=".13"')
    place = lambda name, x, s, dy=3, y=h2: SC.art(name, x, y(x) + dy, s, dark)  # noqa: E731
    o += place("cypress", 330, .34) + place("cypress", 342, .4) + place("cypress", 1180, .36)
    church = summer(H.DRAWINGS["country-church"](dark))
    church = H.night(church) if dark else church
    o += f'<g transform="translate(1030 {n(h2(1030) + 6)}) scale(.17)">{church}</g>'
    for x, k, s in ((985, "cottage-3", .13), (1003, "town-0", .13), (1072, "cottage-1", .13), (1096, "town-3", .13), (1118, "cottage-0", .14)):
        t = town(k, dark)
        o += f'<g transform="translate({x} {n(h2(x) + 7)}) scale({s})">{re.sub(r"tn(\d+)", rf"v{x}t\1", H.night(t) if dark else t)}</g>'
    o += f'<g transform="translate(196 {n(h2(250) + 7 - 333 * .15)}) scale(.15)">{H.drawing("farmhouse", dark)}</g>'
    o += ridge(h3, c["h3"]) + f'<g>{SC.grove(lambda x: h3(x) + 4, 380, 860, dark, air, 21)}{SC.grove(lambda x: h3(x) + 4, 1200, SW - 20, dark, air, 23)}</g>'
    o += "".join(place("sheep", x, .1, dy, h3) for x, dy in ((120, 12), (140, 16), (166, 11), (930, 13), (951, 10)))
    o += ridge(h4, c["h4"]) + place("green", 60, .34, 6, h4) + place("cherry", 620, .36, 8, h4) + place("green", 1240, .4, 8, h4) + place("cherry", 1510, .3, 6, h4)
    return o


# ---------------------------------------------------------------- the gardens in front
GW, GH = 900, 340


def tufts(seed, count, colors, h, y0=16):
    r, d = random.Random(seed), {c: "" for c in colors}
    for _ in range(count):
        x, y, hh, lean = r.uniform(8, GW - 8), r.uniform(y0, GH - 3), r.uniform(*h), r.uniform(-4, 4)
        d[r.choice(colors)] += f"M{n(x)} {n(y)}q{n(lean * .3)} {n(-hh * .6)} {n(lean)} {n(-hh)}"
    return "".join(p(v, stroke=c, w=1.8, extra='stroke-linecap="round"') for c, v in d.items())


def garden(dark):
    cols = ["#3b6a3e", "#2f5734", "#467a46", "#58905a"] if dark else ["#5fa34d", "#4c8f3e", "#79b85e", "#a5d886"]
    o = tufts(3, 900, cols, (5, 11)) + tufts(43, 420, cols[:3], (9, 18), 22)
    r, spots, items = random.Random(41), [], []
    for _ in range(5000):  # flowers in drifts, never one on top of another
        x, y = r.uniform(18, GW - 18), r.uniform(28, GH - 8)
        dense = .5 + .5 * math.sin(x / GW * math.tau * 3 + 1) * math.sin(y / GH * math.tau * 2)
        if r.random() < .25 + dense * .75 and all((x - a) ** 2 + (y - b) ** 2 > 21 ** 2 for a, b in spots):
            spots.append((x, y))
    for x, y in spots:
        items.append((y, SC.spring_flower(x, y, r.uniform(.72, 1.12), r, dark)))
    o += '<g stroke-linecap="round">' + "".join(s for _y, s in sorted(items, key=lambda i: i[0])) + "</g>"
    if dark:  # fireflies: sparks, no disc of light around them
        o += p("".join(f"M{n(r.uniform(10, GW - 10))} {n(r.uniform(12, GH - 12))}h0" for _ in range(46)), stroke="#f2ff9e", w=2.6, extra='stroke-linecap="round"')
    else:
        for x, y, c in ((90, 60, "#f6a623"), (270, 190, "#6aa7e8"), (430, 70, "#f4f0e0"), (560, 250, "#f6a623"), (700, 90, "#ef7fae"), (820, 210, "#6aa7e8")):
            o += f'<g transform="translate({x} {y}) rotate({(x * 7) % 60 - 30}) scale(1.15) translate({-x} {-y})">{holidays.butterfly(x, y, c, 9, 0)}</g>'
    return o


def edge(dark):
    """The grass that leans over the pavement."""
    r, cols = random.Random(5), ["#3b6a3e", "#2f5734", "#467a46"] if dark else ["#6cb356", "#4c8f3e", "#8fcb72"]
    d = {c: "" for c in cols}
    for q in range(520):
        x, h, lean = 4 + q % 260 * 1.52, r.uniform(7, 20), r.uniform(-5, 5)
        d[r.choice(cols)] += f"M{n(x - 1.2)} 26q{n(lean * .3)} {n(-h * .6)} {n(lean)} {n(-h)}q{n(1.6 - lean * .4)} {n(h * .5)} {n(2.4 - lean)} {n(h)}Z"
    return "".join(p(v, c) for c, v in d.items())


# ---------------------------------------------------------------- the coffee kiosk
def cup(x, y, s, steam=True, on=False):
    """A take-away cup: sleeve, lid, its heart, and the steam above."""
    o = (p("M-17 0L-22 -52H22L17 0Q0 5 -17 0Z", "#fffaf0") + p("M17 0L22 -52H11L9 2Q14 1.5 17 0Z", "#000000", extra='opacity=".1"') + p("M-18.4 -14L-20.8 -39Q0 -34 20.8 -39L18.4 -14Q0 -9 -18.4 -14Z", "#ffdd00")
         + p("M-18.4 -14L-20.8 -39Q0 -34 20.8 -39L18.4 -14Q0 -9 -18.4 -14Z", stroke="#d9b800", w=1.2) + p("M0 -17l-7 -7q-3 -6 2.5 -8q3 0 4.5 3q1.5 -3 4.5 -3q5.5 2 2.5 8Z", "#0d0c22")
         + p("M-24 -52H24L22 -59H-22Z", "#3b2a20") + p("M-20 -59L-17 -65H17L20 -59Z", "#4d382b") + p("M-22 -53.500H22", stroke="#8a6a54", w=1.4) + p(rect(3, -64, 7, 2), "#1d130d"))
    if steam:
        o += p("M-8 -70c-7 -8 6 -12 -1 -22M3 -70c-8 -10 8 -15 0 -28M13 -70c-6 -8 6 -11 0 -20", stroke="#ffffff" if not on else "#dfe6f5", w=3.4, extra='stroke-linecap="round" opacity=".75"')
    return f'<g transform="translate({n(x)} {n(y)}) scale({s})">{o}</g>'


def table(x):
    """A round bistro table and two folding chairs, two cups steaming."""
    o = p(oval(0, 1, 62, 5), "#0b2239", extra='opacity=".18"')
    for s in (-1, 1):
        o += p(f"M{s * 34} -34L{s * 52} 0M{s * 54} -34L{s * 36} 0M{s * 54} -34L{s * 58} -74", stroke="#1f6b62", w=3.4) + p(f"M{s * 30} -36h{s * 28}", stroke="#2f8c80", w=5) + p(f"M{s * 56} -72h{s * 3}M{s * 55} -62h{s * 3}M{s * 54} -52h{s * 3}", stroke="#2f8c80", w=6)
    o += p("M0 -46V-6M-15 0Q0 -12 15 0", stroke="#3a4350", w=4) + p(oval(0, -48, 27, 5), "#e9e4d8") + p("M-27 -48q27 9 54 0v3q-27 9 -54 0Z", "#b9b2a2")
    return f'<g transform="translate({x} 0)">{o}{cup(-10, -49, .24)}{cup(9, -48, .24)}</g>'


def parasol(x, c="#ffdd00"):
    o = p("M-2 0V-158h4V0Z", "#8a6a4a") + p("M-14 0h28l-4 -7h-20Z", "#59636e")
    for q in range(6):
        a, b = -74 + q * 148 / 6, -74 + (q + 1) * 148 / 6
        o += p(f"M0 -172Q{n(a * .8)} -164 {n(a)} -128Q{n((a + b) / 2)} -120 {n(b)} -128Q{n(b * .8)} -164 0 -172Z", c if q % 2 else "#fffaf0")
    return f'<g transform="translate({x} 0)">{o}{p("M-74 -128Q0 -118 74 -128", stroke="#000000", w=2, extra=chr(111) + "pacity=" + chr(34) + ".12" + chr(34))}{p(oval(0, -174, 3, 3), "#59636e")}</g>'


def kiosk(on):
    """A wooden kiosk with a giant cup on its roof: counter, espresso machine, pastries, shelves, a slate, bunting and bulbs."""
    r = random.Random(12)
    o = f'<defs>{H.spill_def("kk")}{grad("kin", [(0, "#ffd94a" if on else "#7a5640", 1), (1, "#ffb44a" if on else "#573b2c", 1)])}</defs>' + p(oval(0, 2, 170, 9), "#0b2239", extra='opacity=".2"')
    # inside: back wall, shelves of bags, cups and bottles
    o += p(rect(-138, -196, 276, 130), "url(#kin)") + p("".join(f"M{-138 + q * 23} -196v130" for q in range(1, 12)), stroke="#000000", w=1, extra='opacity=".12"')
    for y in (-150, -112):
        o += p(rect(-126, y, 252, 5), "#a8743f") + p(rect(-126, y + 5, 252, 3), "#000000", extra='opacity=".25"')
        x = -120
        while x < 114:
            t = r.randrange(4)
            if t == 0:
                c = r.choice(["#7a4a2c", "#2f6f63", "#b5432f", "#d9a441"])
                o += p(f"M{x} {y}v-22l3 -5h11l3 5v22Z", c) + p(rect(x + 3, y - 17, 11, 9), "#fff3dc") + p(oval(x + 8.5, y - 12.5, 2.4, 3.2), "#5a3420")
                x += 21
            elif t == 1:
                o += p("".join(f"M{x} {y - q * 7}h13l-2 6h-9Z" for q in range(1, 4)), "#fffaf0") + p("".join(f"M{x} {y - q * 7}h13" for q in range(1, 4)), stroke="#c9b99a", w=1)
                x += 18
            elif t == 2:
                c = r.choice(["#8a3f5c", "#c98a2e", "#4f7f55"])
                o += p(f"M{x} {y}v-17q0 -3 3 -4v-7h4v7q3 1 3 4v17Z", c) + p(rect(x + 1, y - 13, 8, 7), "#fff3dc")
                x += 14
            else:
                o += p(rect(x, y - 16, 14, 16), "#cfe0e6", extra='opacity=".85"') + p(rect(x + 1, y - 11, 12, 10), "#6b3f24") + p(rect(x - 1, y - 19, 16, 4), "#b98247")
                x += 19
    # the espresso machine and the grinder
    o += (p("M-36 -66v-40q0 -7 7 -7H33q7 0 7 7v40Z", "#c9d1d9") + p("M-36 -84h76v-8h-76Z", "#8a96a2") + p(rect(-30, -106, 64, 11), "#2b313c") + p("M-22 -100h9M-6 -100h9M10 -100h9", stroke="#ffdd00" if on else "#e8b84a", w=3)
          + p(rect(-26, -84, 12, 5) + rect(16, -84, 12, 5), "#2b313c") + p("M-20 -79v5M22 -79v5", stroke="#3b2a20", w=3) + p("M-26 -72h12l-2 6h-8ZM16 -72h12l-2 6h-8Z", "#fffaf0") + p("M38 -96q10 6 6 22", stroke="#8a96a2", w=3)
          + p("M-32 -109h20", stroke="#ffffff", w=2.4, extra='opacity=".8"') + p(rect(-28, -119, 14, 6) + rect(-10, -119, 14, 6) + rect(8, -119, 14, 6), "#fffaf0"))
    o += p("M54 -66v-26h20v26Z", "#b5432f") + p("M50 -110h28l-6 18H56Z", "#d7e4ea", extra='opacity=".9"') + p("M52 -104h24l-4 12H56Z", "#5a3420") + p(rect(48, -114, 32, 4), "#2b313c")
    # pastries under a glass bell
    o += p("M88 -66v-14q0 -20 21 -20t21 20v14Z", "#e6f2f7", extra='opacity=".55"') + p(oval(109, -101, 3, 3), "#8a96a2") + "".join(p(f"M{a} -67q2 -10 11 -9q8 0 9 9q-4 -4 -10 -4t-10 4Z", "#d98f3f") + p(f"M{a + 5} -73l2 5M{a + 11} -74v5", stroke="#9c5c20", w=1.4) for a in (89, 108)) + p("M99 -75q2 -10 11 -9q8 0 9 9q-4 -4 -10 -4t-10 4Z", "#e5a050") + p("M94 -92q3 -5 8 -6", stroke="#ffffff", w=2)
    o += cup(-62, -66, .42) + cup(-88, -66, .42, False)
    # counter: planks, a brass rail, the front slate
    o += p(rect(-146, -62, 292, 62), "#b9793f")
    for q in range(12):
        x = -146 + q * 24.33
        o += p(rect(x, -62, 24.3, 62), ["#bd7d43", "#b0713a", "#c58a4e"][q % 3]) + p(f"M{n(x + 5)} -56q4 24 -1 50M{n(x + 14)} -58q-3 20 2 54", stroke="#7d4a20", w=.9, extra='opacity=".4"') + p(f"M{n(x)} -62v62", stroke="#6b3d1a", w=1.2, extra='opacity=".7"')
    o += p(rect(-154, -70, 308, 10), "#dca55f") + p("M-154 -69h308", stroke="#ffffff", w=1.6, extra='opacity=".5"') + p(rect(-154, -60, 308, 4), "#000000", extra='opacity=".2"') + p(rect(-146, -8, 292, 8), "#7d4a20")
    # posts and awning
    o += p(rect(-146, -206, 9, 140) + rect(137, -206, 9, 140), "#8a5a34") + p("M-145 -206v140M138 -206v140", stroke="#c58a4e", w=2)
    for q in range(14):
        a, b = -168 + q * 24, -168 + (q + 1) * 24
        t0, t1 = -146 + q * 292 / 14, -146 + (q + 1) * 292 / 14
        c = "#ffdd00" if q % 2 == 0 else "#fffaf0"
        o += p(f"M{n(t0)} -226L{a} -188v10q12 11 24 0v-10L{n(t1)} -226Z", c) + p(f"M{a} -188h24v10q-12 11 -24 0Z", "#000000", extra='opacity=".08"')
    o += p("M-168 -188H168", stroke="#000000", w=1.4, extra='opacity=".18"') + p("M-146 -178H146V-166Q0 -158 -146 -166Z", "#000000", extra='opacity=".22"')
    # fascia with the sign, then the cup on the roof
    o += p(rect(-150, -240, 300, 16), "#0d0c22") + p(rect(-150, -240, 300, 2.4), "#ffdd00") + p(rect(-34, -252, 68, 13), "#6b3d1a") + cup(0, -250, 1.42, True, on)
    # bulbs along the eaves
    d = "M-164 -176" + "".join(f"q20.5 13 41 0" for _ in range(8))
    o += p(d, stroke="#2b313c", w=1.4) + p("".join(oval(-143.5 + q * 41, -166.5, 3.6, 4.6) for q in range(8)), "#ffe39a" if on else "#f7e9b8") + p("".join(rect(-145 + q * 41, -172.5, 3, 3) for q in range(8)), "#2b313c")
    if on:
        o += H.spill(-120, 240, 0, 16, "kk")
    # the slate on the pavement
    o += (f'<g transform="translate(-186 0)">{p("M-26 2L-20 -66H20L26 2h-6L16 -4H-16L-20 2Z", "#8a5a34")}{p("M-17 -61H17L21 -9H-21Z", "#26302c")}{p("M-11 -52h22M-9 -25h18M-10 -18h20", stroke="#e8efe9", w=1.8)}'
          f'{p("M-7 -45h12v6q0 6 -6 6t-6 -6ZM5 -43q5 0 4 4t-5 3", stroke="#ffdd00", w=1.8)}</g>')
    return o


# ---------------------------------------------------------------- everything, written
def deck(on):
    """The kiosk and its terrace."""
    return parasol(262) + table(262) + kiosk(on) + f'<g transform="translate(-262 2) scale(.42)">{H.drawing("retriever", on)}</g>' + f'<g transform="translate(-318 0) scale(.5)">{H.drawing("tulip-tub", on)}</g><g transform="translate(362 0) scale(.42)">{H.drawing("tulip-tub", on)}</g>'


BOX = {}  # name -> (x, y, w, h), printed for src/lib/street.ts
for name, (*_c, storeys, w) in TOWN.items():
    BOX[name] = (-w / 2 - 16, -(44 + storeys * 52) - round(w * .44) - 24, w + 32, 44 + storeys * 52 + round(w * .44) + 28)
BOX |= {"farmhouse": (30, 20, 640, 330), "longhouse": (25, 60, 665, 352), "pub": (-178, -236, 356, 242), "cherry": (-112, -218, 224, 226), "green": (-104, -210, 208, 218), "cypress": (-15, -128, 30, 132),
        "lavender": (-14, -36, 124, 42), "hydrangea": (-2, -40, 78, 44), "lamp": (-28, -320, 56, 322), "retriever": (-80, -140, 156, 144), "tulips": (-86, -142, 172, 146)}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for dark in (False, True):
        dusk = H.night if dark else (lambda s: s)
        save("sky", dark, (0, 0, SW, SH), sky(dark))
        save("garden", dark, (0, 0, GW, GH), garden(dark))
        save("edge", dark, (0, 0, 400, 26), edge(dark))
        for name in TOWN:
            save(name, dark, BOX[name], dusk(town(name, dark)))
        for name, art in (("farmhouse", "farmhouse"), ("longhouse", "longhouse"), ("pub", "pub"), ("cherry", "cherry"), ("green", "green"), ("cypress", "cypress"), ("lavender", "lavender"),
                          ("hydrangea", "hydrangea"), ("retriever", "retriever"), ("tulips", "tulip-tub")):
            save(name, dark, BOX[name], H.drawing(art, dark))
        save("lamp", dark, BOX["lamp"], dusk(summer(props.city_lamp(dark))))
        save("kiosk", dark, (-372, -366, 780, 374), deck(False) if not dark else H.night(deck(True), lamplight=True))
    save("moon", True, (-64, -64, 128, 128), props.lunar(0, 0, 60, "#f6ecc8", SC._blend("#f6ecc8", "#6a6f8c", .5)))
    for f in sorted(OUT.glob("*.svg")):
        print(f"{f.name:24} {f.stat().st_size // 1024} KiB")
