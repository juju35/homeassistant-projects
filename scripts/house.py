#!/usr/bin/env python3
"""The rooms of the home page's house (src/components/House.astro), written to src/assets/house/.

    python3 scripts/house.py             # <room>.svg and <room>-lit.svg, 1092 x 280

Each function draws one floor, on a transparent background: the wall, its pattern and the slab are CSS. `r.a()` is what
stands in the room, darkened at night by a CSS filter on the whole picture; `r.l()` what stays bright (lamps, screens,
LEDs), drawn in a second picture on top. The pictures are inlined in the page, so they follow the theme and move:
.h-glow (halo of a lamp, stronger at night), .h-day / .h-night (shown in one theme only), .h-sky, .h-hill and .h-hill2
(what a window shows), .h-heat, .h-led, .h-spin, .h-robot, .h-shutter and .h-head (animations, see House.astro).
The floor line is y = 280. On a phone only a part of each room shows (`view` in House.astro).
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "house"
G = 280
GRAD = dict(wood=("#d09552", "#8c5526"), wood2=("#a9683a", "#6b3c1c"), pale=("#f0d3a4", "#cfa468"), white=("#ffffff", "#cdd5de"),
            steel=("#b4bfca", "#66737f"), dark=("#465365", "#1a212c"), purple=("#a862dc", "#672a99"), plum=("#8641b8", "#4f1f78"),
            pot=("#ff9450", "#cc4c17"), leaf=("#86d650", "#3a8729"), leaf2=("#5fae3c", "#2a6a22"), blue=("#5b98f7", "#2152b8"), navy=("#33507d", "#182a4a"),
            lamp=("#ffe894", "#f5a300"), red=("#ff7453", "#c42f12"), teal=("#38d9c3", "#0d8579"), copper=("#f4ae7c", "#ab5825"),
            oven=("#ffc15c", "#dd5518"), kraft=("#d3a066", "#a87440"), glass=("#d9f0fd", "#9dcdf0"), green=("#5cc27f", "#23754a"))


class Room:
    def __init__(s, name): s.p, s.art, s.lit = "h" + name[:2], [], []
    def a(s, *x): s.art += x
    def l(s, *x): s.lit += x
    def u(s, k): return f"url(#{s.p}-{k})"


def R(x, y, w, h, f, r=0, e=""): return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}"' + (f' rx="{r:g}"' if r else "") + f' fill="{f}" {e}/>'
def C(x, y, r, f, e=""): return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" {e}/>'
def E(x, y, a, b, f, e=""): return f'<ellipse cx="{x:g}" cy="{y:g}" rx="{a:g}" ry="{b:g}" fill="{f}" {e}/>'
def P(d, f, e=""): return f'<path d="{d}" fill="{f}" {e}/>'
def L(d, c, w=2, e=""): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
def g(x, y, c, k=1, rot=0, cls=""): return f'<g transform="translate({x:g} {y:g})' + (f" rotate({rot:g})" if rot else "") + (f" scale({k:g})" if k != 1 else "") + f'">{f"<g class={chr(34)}{cls}{chr(34)}>{c}</g>" if cls else c}</g>'
def sh(x, w, y=G - 1): return E(x, y, w, 4, "#000", 'opacity=".2"')
def T(x, y, t, s, c, w=700, e=""): return f'<text x="{x:g}" y="{y:g}" text-anchor="middle" font-size="{s}" font-weight="{w}" fill="{c}" {e}>{t}</text>'


def grain(x, y, w, h, n=3, c="#5b3213"):
    return "".join(L(f"M{x+4} {y+h*(i+1)/(n+1):.1f}q{w*.25:.1f} {-3 if i%2 else 3} {w*.5:.1f} 0t{w*.5-8:.1f} 0", c, 1, 'opacity=".28"') for i in range(n))
def baseboard(c="#ffffff", o=".55"): return R(0, 268, 1092, 12, c, 0, f'opacity="{o}"') + R(0, 266, 1092, 2, "#000", 0, 'opacity=".1"')
def socket(x, y=246): return R(x, y, 15, 15, "#fff", 3, 'stroke="#c6ced6"') + C(x + 7.5, y + 7.5, 4.6, "#e3e8ed") + C(x + 5.8, y + 7.5, .9, "#59636e") + C(x + 9.2, y + 7.5, .9, "#59636e")
def books(x, y, items):
    """Books standing on y, from x: (width, height, colour)."""
    o = ""
    for w, h, c in items:
        o += R(x, y - h, w, h, c, 1) + R(x, y - h + 4, w, 2, "#fff", 0, 'opacity=".55"') + R(x, y - 7, w, 1.6, "#000", 0, 'opacity=".25"') + R(x + w - 1.4, y - h, 1.4, h, "#000", 0, 'opacity=".18"')
        x += w + .6
    return o
def frame(r, x, y, w, h, inner, c="wood"):
    return L(f"M{x+w*.3:g} {y}L{x+w/2:g} {y-9}L{x+w*.7:g} {y}", "#7d6a58", 1) + R(x + 2, y + 3, w, h, "#000", 2, 'opacity=".16"') + R(x, y, w, h, r.u(c), 2) + R(x + 4, y + 4, w - 8, h - 8, "#fffaf0") + g(x + 7, y + 7, inner)
def window(r, x, y, w, h, bars=True, sill=True):
    o = R(x - 6, y - 6, w + 12, h + 12, r.u("white"), 4) + R(x, y, w, h, "#aedafe", 0, 'class="h-sky"')
    o += f'<g class="h-day">{C(x+w*.76, y+h*.24, h*.09, "#ffc02e")}{E(x+w*.3, y+h*.26, w*.13, h*.05, "#fff")}{E(x+w*.38, y+h*.22, w*.09, h*.05, "#fff")}</g>'
    o += f'<g class="h-night">{C(x+w*.74, y+h*.24, h*.085, "#fff4c9")}' + "".join(C(x + w * a, y + h * b, 1.1, "#fff") for a, b in ((.12, .16), (.3, .34), (.45, .12), (.56, .38), (.9, .44), (.2, .5))) + "</g>"
    o += P(f"M{x} {y+h}v{-h*.3:.1f}q{w*.22:.1f} {-h*.2:.1f} {w*.5:.1f} {-h*.04:.1f}t{w*.5:.1f} {-h*.06:.1f}V{y+h}z", "#8ccf6b", 'class="h-hill"') + P(f"M{x} {y+h}v{-h*.14:.1f}q{w*.3:.1f} {-h*.12:.1f} {w*.6:.1f} 0t{w*.4:.1f} {-h*.02:.1f}V{y+h}z", "#5ba83f", 'class="h-hill2"')
    if bars: o += R(x + w / 2 - 2, y, 4, h, "#fff") + R(x, y + h * .42, w, 3, "#fff")
    o += P(f"M{x+6} {y+h-6}L{x+w*.36:.1f} {y+6}h{w*.09:.1f}L{x+w*.16:.1f} {y+h-6}z", "#fff", 'opacity=".22"')
    if sill: o += R(x - 11, y + h + 5, w + 22, 7, r.u("white"), 2) + R(x - 11, y + h + 11, w + 22, 2, "#000", 0, 'opacity=".14"')
    return o
def curtain(x, y, w, h, c, d, flip=False):
    n = 4; s = w / n; o = P(f"M0 0H{w}" + "".join(f"Q{w-i*s-s*.5:.1f} {h*.5:.1f} {w*.8-(i+1)*s*.8:.1f} {h if i%2 else h-3}" if False else "" for i in range(n)) + f"Q{w*.98:.1f} {h*.5:.1f} {w*.72:.1f} {h}H0z", c)
    o += "".join(P(f"M{i*s+s*.55:.1f} 0h{s*.4:.1f}Q{(i*s+s*.7)*.95:.1f} {h*.5:.1f} {(i*s+s*.6)*.74:.1f} {h}h{-s*.3:.1f}Q{(i*s+s*.45)*.95:.1f} {h*.5:.1f} {i*s+s*.55:.1f} 0z", d, 'opacity=".55"') for i in range(n))
    o += L(f"M0 {h*.62:.1f}q{w*.4:.1f} 9 {w*.84:.1f} -2", "#ffe0a0", 3)
    return f'<g transform="translate({x} {y})' + (" scale(-1 1)" if flip else "") + f'">{o}</g>'
def rod(x, y, w): return R(x, y, w, 4, "#7b4a22", 2) + C(x, y + 2, 5, "#a9683a") + C(x + w, y + 2, 5, "#a9683a")
def halo(r, x, y, k): return C(x, y, k, r.u("glow"), 'class="h-glow"')
def pot(r, x, w, h, y=G, saucer=True):
    return (E(x, y - 2, w * .62, 4, "#a5441a") if saucer else "") + P(f"M{x-w/2} {y-h}h{w}l{-w*.13:.1f} {h-3}h{-w*.74:.1f}z", r.u("pot")) + R(x - w * .56, y - h - 4, w * 1.12, 10, r.u("pot"), 3) + R(x - w * .5, y - h + 6, w, 2, "#000", 0, 'opacity=".15"') + P(f"M{x-w*.36:.1f} {y-h+10}l{w*.06:.1f} {h-18}", "none", 'stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"') + E(x, y - h - 3, w * .46, 3, "#4a2a16")
def leafy(r, x, y, n, h, s):
    o = L(f"M{x} {y}q-6 {-h*.5:.0f} 0 {-h}", "#3b7426", 3.5)
    for i in range(n):
        yy, d = y - h * (i + .6) / n, 1 if i % 2 else -1; q = s * (1 - i / n * .35)
        o += f'<g transform="translate({x} {yy:.1f}) scale({d} 1) rotate(-22)">' + P(f"M0 0C{q*.25:.1f} {-q*.5:.1f} {q*.85:.1f} {-q*.42:.1f} {q} 0C{q*.75:.1f} {q*.3:.1f} {q*.25:.1f} {q*.28:.1f} 0 0z", r.u("leaf" if i % 3 else "leaf2")) + L(f"M2 0H{q*.88:.1f}M{q*.3:.1f} 0l{q*.14:.1f} {-q*.2:.1f}M{q*.52:.1f} 0l{q*.14:.1f} {-q*.18:.1f}M{q*.4:.1f} 0l{q*.14:.1f} {q*.13:.1f}", "#d7f3b8", 1, 'opacity=".6"') + "</g>"
    return o
def cat(x, y, c="#f0a04b", d="#c9742a", flip=False):
    o = L("M22 -6q20 2 17 -16q-2 -9 -9 -8", c, 7) + P("M-18 0q-6 -30 10 -36h12q22 6 20 36z", c) + P("M-13 0q-2 -16 8 -20q10 4 8 20z", "#ffe3bd") + C(-7, -42, 13, c) + P("M-19 -47l-1 -14l10 6zM5 -47l1 -14l-10 6z", c) + P("M-17 -49l-1 -7l5 3zM3 -49l1 -7l-5 3z", "#ffc9a5")
    o += L("M8 -28q7 2 10 7M10 -20q6 2 8 6M-12 -54l2 5M-7 -55v5M-2 -54l-2 5", d, 2.2) + E(-12, -43, 1.9, 2.6, "#243018") + E(-2, -43, 1.9, 2.6, "#243018") + P("M-9 -38h4l-2 2.500z", "#d9694f") + L("M-16 -37l-9 -1M-16 -35l-8 3M2 -37l9 -1M2 -35l8 3", "#fff", .8) + E(-11, -1, 6, 3.5, "#ffe3bd") + E(1, -1, 6, 3.5, "#ffe3bd")
    return f'<g transform="translate({x} {y})' + (" scale(-1 1)" if flip else "") + f'">{o}</g>'
def box(r, x, y, w, h, label=None):
    return R(x, y, w, h, r.u("kraft"), 2) + R(x, y, w, 5, "#fff", 0, 'opacity=".2"') + R(x + w / 2 - 6, y, 12, h * .55, "#ecd3a8") + R(x + w / 2 - 6, y, 12, 2, "#fff") + P(f"M{x+w-3} {y}v{h}h3v{-h}z", "#000", 'opacity=".12"') + L(f"M{x+7} {y+h-8}h10M{x+7} {y+h-12}h6", "#7a5128", 1.4) + (T(x + w * .74, y + h - 8, label, 8, "#6b4320") if label else "") + L(f"M{x+w-16} {y+12}v8M{x+w-19} {y+15}l3 -4l3 4", "#7a5128", 1.4)
def jar(r, x, y, w, h, c): return R(x, y - h, w, h, "#e8f4fb", 3, 'opacity=".85"') + R(x + 1.5, y - h * .68, w - 3, h * .64, c, 2) + R(x - 1, y - h - 4, w + 2, 6, r.u("wood2"), 2) + R(x + 3, y - h + 4, 2, h - 9, "#fff", 1, 'opacity=".7"')
def screw(*pts): return "".join(C(x, y, 1.6, "#8b97a3") + L(f"M{x-1} {y}h2", "#56616c", .6) for x, y in pts)


def attic(r):
    a, l, u = r.a, r.l, r.u
    # beams, braces and planks
    a(R(0, -16, 1092, 18, u("wood"), 0), grain(0, -16, 1092, 18, 2), R(0, 0, 1092, 3, "#000", 0, 'opacity=".22"'))
    for x in (0, 238, 532, 838, 1070):
        a(R(x, 0, 22, G, u("wood"), 0), grain(x, 0, 22, G, 9), R(x + 20, 0, 2, G, "#000", 0, 'opacity=".2"'), screw((x + 6, 14), (x + 16, 14)))
    a(P("M22 0h56L22 64zM238 0h-48l48 56zM260 0h50l-50 58zM532 0h-46l46 54z", u("wood2")), baseboard("#8c5526", ".7"))
    # round window
    a(C(156, 74, 47, u("wood2")), C(156, 74, 41, u("wood")), '<clipPath id="hat-rw"><circle cx="156" cy="74" r="35"/></clipPath><g clip-path="url(#hat-rw)">' + window(r, 121, 39, 70, 70, False, False) + "</g>", R(154, 39, 4, 70, u("wood")), R(121, 72, 70, 4, u("wood")), C(156, 74, 35, "none", 'stroke="#6b3c1c" stroke-width="2"'))
    # telescope
    a(sh(98, 66), L("M98 168L62 278", "#6b3c1c", 7), L("M98 168L136 278", "#8c5526", 7), L("M98 168V276", "#a9683a", 6), L("M78 232h42", "#6b3c1c", 3), "".join(C(x, 277, 4, "#2a323d") for x in (62, 98, 136)), C(98, 160, 11, u("steel")), C(98, 160, 5, "#5a6673"))
    a(g(98, 146, R(-76, -14, 112, 28, u("navy"), 6) + R(34, -18, 26, 36, u("steel"), 5) + R(60, -15, 5, 30, "#9dcdf0", 2) + R(-92, -9, 18, 18, u("dark"), 3) + R(-100, -6, 9, 12, "#12181f", 2) + R(-52, -16, 6, 32, "#e8b84a", 1) + R(6, -16, 6, 32, "#e8b84a", 1) + R(-70, -10, 100, 4, "#fff", 2, 'opacity=".28"') + R(-40, -27, 44, 9, u("dark"), 4) + R(-28, -19, 4, 6, "#66737f") + R(-6, -19, 4, 6, "#66737f"), 1, -27))
    # star chart and books
    a(R(186, 140, 46, 60, "#22345f", 2), "".join(C(x, y, 1.5, "#ffe9a8") for x, y in ((194, 150), (203, 160), (215, 156), (222, 170), (208, 178), (196, 186))), L("M194 150l9 10l12 -4l7 14l-14 8l-12 8", "#8fb3ff", .9), R(184, 138, 50, 4, u("wood2"), 1), R(184, 198, 50, 4, u("wood2"), 1))
    a(sh(210, 32), "".join(R(182 + dx, 268 - i * 10, w, 10, c, 2) + R(182 + dx + w - 7, 270 - i * 10, 7, 6, "#fff7e4") + R(182 + dx + 6, 268 - i * 10, 3, 10, "#fff", 0, 'opacity=".4"') for i, (dx, w, c) in enumerate(((0, 54, "#b5402a"), (4, 48, "#2f6f8f"), (-2, 50, "#d99a2b"), (5, 42, "#4b7f45")))))
    # open trunk full of things
    a(sh(346, 72), P("M284 196q2 -52 62 -52t62 52z", u("wood2")), P("M292 194q4 -42 54 -42t54 42z", "#3d2110"), C(372, 172, 22, u("blue")), P("M358 160q10 -8 16 -4q4 10 -6 14q-12 0 -10 -10zM376 178q10 -4 14 2q-2 10 -10 10z", "#6cc06a"), L("M350 172a22 22 0 0 0 42 10", "#e8b84a", 2.5), books(302, 198, ((9, 34, "#d9534f"), (8, 40, "#f0c24b"), (10, 30, "#3f8f6b"))), P("M334 198v-26q0 -8 8 -8t8 8v26z", "#f2ede2"), L("M338 166v32M346 166v32", "#d64c4c", 2))
    a(R(280, 196, 132, 82, u("wood"), 5), grain(280, 196, 132, 82, 5), R(280, 196, 132, 9, u("wood2"), 3), "".join(R(x, 196, 10, 82, u("steel"), 1) + screw((x + 5, 204), (x + 5, 236), (x + 5, 270)) for x in (300, 382)), "".join(P(f"M{x} {y}h{d*16}v6h{-d*10}v{e*10}h{-d*6}z", "#8b97a3") for x, y, d, e in ((280, 272, 1, -1), (412, 272, -1, -1))), R(335, 200, 22, 24, u("lamp"), 3), C(346, 211, 3, "#5b3a10"), R(345, 211, 2, 7, "#5b3a10"), L("M280 236q-8 8 0 16M412 236q8 8 0 16", "#5b3a10", 4))
    # string lights
    a(L("M22 26Q130 62 238 26T454 26T676 26T838 24T1070 26", "#3b4a3a", 1.6))
    for i in range(22):
        x = 34 + i * 48; c = ("#ffd34d", "#ff7a5c", "#6fc6ff", "#8be08b")[i % 4]
        y = 27 + 17 * abs(__import__("math").sin((x - 22) / 216 * 3.1416))
        l(C(x, y + 8, 13, u("glow"), 'class="h-glow"'), R(x - 2, y, 4, 4, "#3b4a3a"), E(x, y + 8, 3.6, 5, c))
    # electrical panel, inverter, battery
    a(R(462, 92, 58, 84, u("white"), 5), R(467, 98, 48, 72, "#e6ebf0", 2), "".join(R(470 + i * 7.2, 104 + j * 32, 6, 22, "#fff", 1, 'stroke="#b7c1cb" stroke-width=".6"') + R(471.5 + i * 7.2, 107 + j * 32, 3, 8, "#2f9e5b" if (i + j) % 5 else "#d9534f", .6) for i in range(6) for j in range(2)), R(470, 129, 42, 3, "#c9d2da"), L("M491 176V268", "#aab4be", 5), "".join(R(486, y, 10, 4, "#7d8894", 1) for y in (196, 232)))
    a(L("M600 0V84", "#ffb63d", 5), L("M614 0V84", "#d64c4c", 5), "".join(R(592, y, 30, 5, "#7d8894", 2) for y in (18, 54)), R(562, 84, 92, 88, u("white"), 8), R(562, 84, 92, 6, "#fff", 3), "".join(R(570 + i * 9, 162, 5, 8, "#aeb8c2", 1) for i in range(9)), R(570, 94, 76, 36, "#121a24", 4), screw((568, 90), (648, 90), (568, 158), (648, 158)), R(588, 172, 10, 12, "#66737f"), R(618, 172, 10, 12, "#66737f"), L("M654 128H700M520 134h42", "#ffb63d", 5))
    l(T(608, 119, "5.2 kW", 17, "#ffd34d", 700, 'class="h-day"'), T(608, 119, "0 W", 17, "#8fb3ff", 700, 'class="h-night"'), "".join(f'<g class="h-led" style="animation-delay:{-i*.4}s">{C(578+i*12, 146, 3.4, c)}</g>' for i, c in enumerate(("#3ddc84", "#3ddc84", "#ffb63d"))))
    a(sh(758, 62), R(700, 74, 118, 204, u("white"), 14), R(704, 78, 110, 5, "#fff", 2), P("M806 84v184q8 0 12 -8V90q-4 -6 -12 -6z", "#000", 'opacity=".07"'), R(748, 98, 22, 146, "#d3dbe3", 8), R(712, 256, 94, 12, "#c1cad3", 3), "".join(R(716 + i * 11, 259, 7, 6, "#8b97a3", 1) for i in range(8)), P("M734 116l-12 22h9l-4 18l15 -25h-9z", "#aab4be"))
    l("".join(R(751, 226 - i * 18, 16, 14, "#3ddc84" if i < 5 else "#5a6673", 3, f'class="h-led" style="animation-delay:{-i*.3:.1f}s"' if i == 4 else "") for i in range(8)))
    # boxes, baubles, cat, plant
    a(sh(930, 100), box(r, 862, 196, 78, 82, "BOOKS"), box(r, 872, 144, 60, 52), box(r, 942, 220, 84, 58, "XMAS"), P("M942 220l-14 -16h38l14 16zM1026 220l14 -16h-32l-10 16z", "#c08d52"), "".join(C(x, y, 9, u(c)) + R(x - 2.5, y - 12, 5, 4, "#e8b84a") + C(x - 3, y - 3, 2.4, "#fff", 'opacity=".7"') for x, y, c in ((966, 212, "red"), (984, 208, "teal"), (1002, 213, "lamp"))), L("M952 218q14 -8 20 2t22 -4t26 2", "#3a8729", 4))
    a(cat(904, 145), socket(676), socket(826), sh(1050, 26), leafy(r, 1050, 238, 7, 104, 42), pot(r, 1050, 42, 40))
    a(L("M1092 0L1040 0M1092 0L1050 30M1092 0L1076 44M1092 0V48M1056 0q2 12 8 22t28 14M1070 0q0 10 6 14t16 8", "#fff", 1, 'opacity=".55"'))


def upstairs(r):
    a, l, u = r.a, r.l, r.u
    a(baseboard(), "".join(R(i * 52, 206, 1.5, 60, "#000", 0, 'opacity=".07"') for i in range(21)), R(0, 200, 1092, 6, "#fff", 0, 'opacity=".6"'), R(0, 206, 1092, 2, "#000", 0, 'opacity=".09"'))
    # bed
    a(sh(182, 172), P("M24 278V150q0 -26 26 -26t26 26v128z", u("wood2")), P("M31 270V152q0 -19 19 -19t19 19v118z", u("wood")), L("M50 146v96M40 156v84M60 156v84", "#6b3c1c", 1.6, 'opacity=".6"'), C(50, 122, 7, u("wood")), R(334, 196, 16, 82, u("wood2"), 6), C(342, 194, 8, u("wood")), R(60, 236, 280, 24, u("wood"), 4), grain(60, 236, 280, 24, 3), R(76, 260, 10, 18, "#6b3c1c", 2), R(318, 260, 10, 18, "#6b3c1c", 2))
    a(R(90, 262, 60, 14, u("kraft"), 2), R(156, 264, 44, 12, u("teal"), 2), R(66, 202, 272, 40, u("white"), 12), L("M72 226h262", "#b7c4d2", 1.4), "".join(C(90 + i * 34, 233, 1.6, "#b7c4d2") for i in range(7)))
    a(P("M70 206q-6 -34 14 -38h46q18 4 12 38z", u("white")), P("M84 208q-6 -30 14 -34h42q16 4 10 34z", "#fdf3e1"), L("M96 184q14 6 34 0M94 194q16 6 40 0", "#dfcba6", 1.3), P("M138 200q8 -20 34 -18h122q42 0 44 34v22q-96 12 -204 0q-6 -20 4 -38z", u("blue")), P("M138 200q8 -20 34 -18h22q-22 12 -18 58q-24 0 -42 -2q-6 -20 4 -38z", "#dbe8ff"))
    a("".join(g(x, y, P("M0 -7l2 4.500l5 .5l-3.700 3.300l1.200 4.900l-4.500 -2.600l-4.500 2.600l1.200 -4.900l-3.700 -3.300l5 -.5z", "#ffe08a"), .8, i * 14) for i, (x, y) in enumerate(((204, 200), (232, 224), (254, 198), (284, 218), (310, 204), (216, 236), (322, 232), (270, 236)))), L("M196 184q30 14 60 4t70 10M190 214q50 12 140 0", "#17408f", 1.5, 'opacity=".35"'))
    a(P("M262 180h62q18 6 16 30l-2 36q-30 8 -62 4z", u("red"), 'opacity=".95"'), "".join(L(f"M{264+i*3} {190+i*13}q36 8 {72-i*2} 4", "#ffd9c9", 2, 'stroke-dasharray="5 4"') for i in range(4)), "".join(L(f"M{278+i*8} {250-i%2}v8", "#ff9f84", 2) for i in range(8)))
    # teddy
    a(g(112, 176, E(0, 6, 15, 16, "#b9763a") + E(0, 9, 9, 10, "#e8c08d") + C(-13, -28, 7, "#a5642c") + C(13, -28, 7, "#a5642c") + C(-13, -28, 3.6, "#e8c08d") + C(13, -28, 3.6, "#e8c08d") + C(0, -17, 16, "#c08243") + E(0, -11, 7.5, 6, "#efcfa2") + C(-6, -20, 2, "#2a1a10") + C(6, -20, 2, "#2a1a10") + E(0, -14, 3, 2, "#2a1a10") + L("M0 -12v3q-3 3 -5 0M0 -9q3 3 5 0", "#2a1a10", 1) + E(-15, 4, 5, 9, "#a5642c") + E(15, 4, 5, 9, "#a5642c") + P("M-7 -2l7 3l7 -3v7l-7 -3l-7 3z", "#d9534f")))
    # bedside table
    a(sh(398, 42), R(364, 214, 70, 8, u("wood2"), 2), R(368, 222, 62, 50, u("wood"), 3), grain(368, 222, 62, 50, 4), R(373, 227, 52, 18, "#fff", 2, 'opacity=".16" stroke="#6b3c1c"'), R(373, 249, 52, 18, "#fff", 2, 'opacity=".16" stroke="#6b3c1c"'), C(399, 236, 3, "#ffe0a8"), C(399, 258, 3, "#ffe0a8"), R(370, 272, 6, 7, "#6b3c1c"), R(422, 272, 6, 7, "#6b3c1c"))
    a(R(391, 206, 22, 8, u("teal"), 3), P("M396 206q-6 -14 6 -22q12 8 6 22z", u("teal")), R(400, 172, 4, 14, "#8b97a3"), R(366, 208, 20, 6, "#b5402a", 1), R(368, 203, 18, 5, "#e8b84a", 1), P("M419 214l-1.500 -16h11l-1.500 16z", "#dff1fb", 'opacity=".9"'), P("M419 214l-1 -9h9.500l-1 9z", "#8fc7ea"))
    l(halo(r, 402, 160, 104), P("M384 146h36l13 34h-62z", u("lamp")), L("M392 148l-8 30M402 148v30M412 148l8 30", "#d98b00", 1, 'opacity=".5"'), R(382, 144, 40, 3, "#fff3c4", 1), R(369, 178, 66, 3, "#fff3c4", 1))
    # window, its roller shutter moving, curtains
    a(window(r, 474, 44, 116, 118), '<clipPath id="hup-sh"><rect x="474" y="44" width="116" height="118"/></clipPath><g clip-path="url(#hup-sh)"><g class="h-shutter">' + "".join(R(474, 44 + i * 9, 116, 8.4, u("white"), 1) + R(474, 51 + i * 9, 116, 1.4, "#8b97a3", 0, 'opacity=".5"') for i in range(9)) + R(474, 125, 116, 6, "#8b97a3", 2) + "</g></g>", R(466, 26, 132, 18, u("white"), 4), R(466, 40, 132, 3, "#000", 0, 'opacity=".12"'))
    a(rod(446, 18, 172), curtain(450, 21, 46, 156, "#f6b9a3", "#d98a72"), curtain(614, 21, 46, 156, "#f6b9a3", "#d98a72", True))
    # radiator with its thermostatic valve
    a(sh(532, 84), "".join(R(462 + i * 15, 190, 13, 76, u("white"), 6) + R(465 + i * 15, 196, 2.5, 62, "#fff", 1) for i in range(9)), R(458, 194, 142, 6, "#c3ccd6", 3), R(458, 254, 142, 6, "#c3ccd6", 3), R(470, 266, 6, 13, "#8b97a3"), R(586, 266, 6, 13, "#8b97a3"), L("M600 257h14v23M458 257h-10v23", "#b57945", 4), R(606, 240, 17, 22, u("white"), 5), R(608, 244, 13, 8, "#121a24", 2))
    l(T(614.500, 250.500, "21°", 6.500, "#ff9a3d"), "".join(f'<g class="h-heat" style="animation-delay:{-i*.6:.1f}s">{L(f"M{488+i*30} 186q-6 -7 0 -14q6 -7 0 -14", "#ff8a4a", 3)}</g>' for i in range(4)))
    # pictures, bookcase with toys, rug, train
    a(frame(r, 104, 60, 58, 44, P("M0 30V18l12 -12l10 10l8 -7l14 13v8z", "#7fc46a") + C(34, 6, 4, "#ffc02e")), frame(r, 176, 44, 44, 58, E(15, 28, 11, 13, "#f0a04b") + P("M6 18l-2 -10l8 5zM24 18l2 -10l-8 5z", "#f0a04b") + C(11, 25, 1.500, "#222") + C(19, 25, 1.500, "#222"), "white"), frame(r, 234, 66, 46, 36, P("M0 22q8 -10 16 0t16 0v0H0z", "#4aa3e0") + P("M10 14h12l-3 6h-6zM16 2v11h7z", "#d9534f"), "wood2"))
    a(sh(728, 66), R(664, 92, 130, 186, u("wood2"), 4), R(671, 99, 116, 174, "#4a2810"), "".join(R(669, y, 120, 6, u("wood")) for y in (140, 184, 228, 270)), books(676, 140, ((8, 32, "#d9534f"), (7, 28, "#f0c24b"), (10, 34, "#3f77c9"), (8, 30, "#57a05a"), (9, 33, "#8a55c0"), (7, 27, "#e88b4a"))), g(752, 140, R(-14, -4, 28, 4, "#a9683a") + C(0, -18, 13, u("blue")) + P("M-8 -24q8 -6 12 -2q2 8 -6 10zM2 -14q8 -2 8 4q-4 6 -8 2z", "#6cc06a") + L("M-13 -12a14 14 0 0 0 22 6", "#e8b84a", 1.800)))
    a(R(678, 160, 24, 24, u("red"), 3), T(690, 178, "A", 15, "#fff"), R(704, 160, 24, 24, u("teal"), 3), T(716, 178, "B", 15, "#fff"), R(691, 144, 22, 16, u("lamp"), 3), g(758, 184, P("M-10 0q-3 -14 8 -16q-4 -10 4 -14q9 4 5 14q10 3 7 16z", "#9bb7ce") + C(-1, -25, 1.300, "#222") + L("M12 -8q12 -2 8 -14", "#9bb7ce", 4)), books(676, 228, ((12, 34, "#2f6f8f"), (12, 34, "#2f6f8f"), (12, 34, "#2f6f8f"), (8, 28, "#e2b23c"))), R(734, 206, 46, 22, u("kraft"), 2), R(748, 212, 18, 5, "#6b3c1c", 2), R(676, 242, 50, 28, u("blue"), 3), R(690, 250, 22, 6, "#fff", 2, 'opacity=".7"'), R(732, 242, 50, 28, u("purple"), 3), R(746, 250, 22, 6, "#fff", 2, 'opacity=".7"'))
    # wardrobe with a mirror, suitcase and hats on top
    a(sh(942, 100), R(846, 58, 190, 214, u("wood"), 5), R(840, 52, 202, 10, u("wood2"), 3), R(842, 262, 198, 12, u("wood2"), 2), R(852, 272, 14, 7, "#5b3213"), R(1016, 272, 14, 7, "#5b3213"), "".join(R(x, 70, 56, 186, "#fff", 3, 'opacity=".1"') + R(x + 5, 76, 46, 78, "none", 2, 'stroke="#6b3c1c" stroke-width="1.6"') + R(x + 5, 164, 46, 86, "none", 2, 'stroke="#6b3c1c" stroke-width="1.6"') + grain(x + 6, 78, 44, 74, 5) + grain(x + 6, 166, 44, 82, 5) for x in (852, 974)), R(912, 70, 58, 186, "#6b3c1c", 3), R(916, 74, 50, 178, u("glass")), P("M920 180l34 -100h8l-38 112z", "#fff", 'opacity=".45"'), C(904, 164, 3.500, "#ffe0a8"), C(978, 164, 3.500, "#ffe0a8"))
    a(R(860, 24, 76, 28, u("copper"), 5), R(876, 24, 5, 28, "#7b4a22"), R(914, 24, 5, 28, "#7b4a22"), L("M888 24q0 -8 10 -8t10 8", "#7b4a22", 3), E(990, 50, 34, 5, u("pale")), P("M972 48q0 -20 18 -20t18 20z", u("pale")), R(972, 43, 36, 5, "#b5402a"))
    a(sh(728, 40), g(728, 280, R(-2, -30, 34, 20, u("red"), 4) + R(16, -46, 18, 18, u("blue"), 2) + R(20, -42, 9, 8, "#dff1fb", 1) + R(2, -42, 7, 14, "#2a323d", 1) + R(-30, -24, 22, 14, u("lamp"), 2) + L("M-8 -15h8", "#2a323d", 2) + "".join(C(x, -6, 6, "#2a323d") + C(x, -6, 2.500, "#c3ccd6") for x in (-24, -13, 6, 26))))
    a(L("M820 0V24M812 24h16M812 24v18M828 24v30M820 24v44", "#8b97a3", 1.200), C(812, 46, 6, u("lamp")), C(828, 60, 8, u("teal")), E(828, 60, 13, 3, "none", 'stroke="#e8b84a" stroke-width="1.5"'), C(820, 74, 7, u("red")), socket(808))


def living(r):
    a, l, u = r.a, r.l, r.u
    a(baseboard())
    # window over the sofa
    a(window(r, 88, 20, 196, 96), R(184, 20, 4, 96, "#fff"), rod(56, -2, 262), curtain(60, 1, 52, 136, "#7fb8c9", "#4f8ea2"), curtain(312, 1, 52, 136, "#7fb8c9", "#4f8ea2", True))
    # rug
    a(E(236, 277, 232, 6, "#b5402a"), E(236, 276, 214, 4, "#f0c24b"), E(236, 275.500, 196, 3, "#b5402a"), "".join(L(f"M{4+i*3} {274+i%3}l-5 3", "#f3e3c3", 1.500) for i in range(3)))
    # sofa
    a(sh(186, 158), P("M44 270l-5 9h9l6 -9zM326 270l5 9h-9l-6 -9z", "#5b3416"), R(60, 146, 250, 86, u("purple"), 24), P("M74 158q110 -16 222 0", "none", 'stroke="#cf9bf0" stroke-width="3" opacity=".7" stroke-linecap="round"'), L("M143 150v66M228 150v66", "#4f1f78", 2, 'opacity=".6"'), "".join(C(x, 178, 3, "#4f1f78") + L(f"M{x-9} 172l8 5M{x+9} 172l-8 5M{x-8} 186l7 -6M{x+8} 186l-7 -6", "#4f1f78", 1, 'opacity=".5"') for x in (100, 186, 270)))
    a(R(76, 208, 108, 36, u("purple"), 12), R(186, 208, 108, 36, u("purple"), 12), L("M86 214h88M196 214h88", "#d5a8f3", 3, 'opacity=".7"'), R(66, 238, 238, 32, u("plum"), 8), L("M74 264h222", "#3a1259", 1.500), R(24, 170, 56, 102, u("purple"), 24), R(290, 170, 56, 102, u("purple"), 24), P("M34 186q16 -16 34 -4M300 186q16 -16 34 -4", "none", 'stroke="#d5a8f3" stroke-width="4" opacity=".7" stroke-linecap="round"'), L("M52 200v60M318 200v60", "#4f1f78", 1.500, 'opacity=".5"'))
    a(g(110, 194, R(-22, -22, 44, 42, u("lamp"), 9) + L("M-14 -14l28 26M14 -14l-28 26", "#d98b00", 1.500) + C(0, -1, 3.500, "#d98b00"), 1, -12), g(152, 198, R(-19, -19, 38, 36, u("teal"), 8) + "".join(L(f"M-15 {y}h30", "#fff", 2, 'opacity=".55"') for y in (-10, -1, 8)), 1, 10))
    a(P("M288 168q30 -14 52 8l4 44q-14 6 -26 0q-20 10 -34 -2z", "#f3e3c3"), "".join(L(f"M{290+i*2} {182+i*12}q26 -8 {52-i} 2", "#d9534f" if i % 2 else "#4f8ea2", 2.500) for i in range(3)), "".join(L(f"M{286+i*7} {219+i%2*2}v9", "#e3cfa6", 2) for i in range(8)))
    a(g(244, 212, P("M-30 0q-2 -22 24 -24q30 0 32 24z", "#59636e") + C(-22, -11, 11, "#59636e") + P("M-31 -16l-2 -10l9 5zM-14 -18l3 -9l-9 4z", "#59636e") + L("M-28 -10q3 3 5 0M-20 -10q3 3 5 0", "#1c232b", 1.300) + L("M24 -4q8 -2 6 -12", "#59636e", 6) + L("M-4 -20q6 4 6 10M6 -20q6 4 6 10", "#3c454f", 2)))
    # floor lamp and side table
    a(sh(388, 26), E(388, 275, 24, 5, u("steel")), R(385, 128, 6, 148, u("steel"), 3), C(388, 200, 5, "#e8b84a"), L("M400 136v22", "#e8b84a", 1.500), C(400, 160, 2.500, "#e8b84a"))
    l(halo(r, 388, 118, 130), P("M362 76h52l20 58q-46 9 -92 0z", u("lamp")), L("M372 78l-12 58M388 78v61M404 78l12 58", "#d98b00", 1.200, 'opacity=".5"'), R(360, 74, 56, 4, "#fff3c4", 2), P("M342 134q46 9 92 0l1 4q-47 9 -94 0z", "#fff3c4"))
    # robot vacuum and its dock
    a(sh(508, 22), R(488, 232, 40, 46, u("dark"), 6), R(493, 238, 30, 5, "#5a6673", 2), R(496, 262, 24, 12, "#0f141a", 2))
    l(C(508, 251, 2.600, "#3ddc84", 'class="h-led"'))
    a('<g class="h-robot">' + E(456, 278, 34, 3.500, "#000", 'opacity=".25"') + R(424, 258, 64, 18, u("dark"), 9) + E(456, 259, 30, 6, "#4d5b6d") + E(456, 256, 12, 4.500, "#1a212c") + E(456, 254, 12, 4, "#66737f") + R(428, 268, 56, 2, "#8b97a3", 1) + C(478, 264, 2.500, "#ff7a3d") + L("M424 275l-7 3M430 277l-4 3", "#c3ccd6", 1.500) + "</g>")
    # TV unit
    a(frame(r, 470, 44, 54, 66, P("M0 46V30l14 -16l12 12l14 -8v28z", "#e88b4a") + C(28, 10, 6, "#ffd34d"), "wood2"), frame(r, 470, 128, 54, 42, E(20, 14, 14, 9, "#57a05a") + L("M20 14v14", "#7b4a22", 3), "white"))
    a(sh(672, 118), R(552, 224, 240, 44, u("wood"), 5), R(548, 220, 248, 8, u("wood2"), 3), grain(552, 228, 240, 38, 4), R(560, 233, 66, 30, "#fff", 3, 'opacity=".14" stroke="#6b3c1c"'), R(718, 233, 66, 30, "#fff", 3, 'opacity=".14" stroke="#6b3c1c"'), C(618, 248, 2.500, "#ffe0a8"), C(726, 248, 2.500, "#ffe0a8"), R(634, 233, 76, 30, "#3d2110", 2), R(634, 247, 76, 2, u("wood")), R(640, 238, 40, 8, u("dark"), 2), R(640, 253, 30, 9, u("dark"), 2), books(684, 262, ((4, 11, "#d9534f"), (4, 11, "#f0c24b"), (4, 11, "#3f77c9"), (4, 11, "#57a05a"))), "".join(R(x, 268, 8, 11, "#5b3213", 1) for x in (566, 770)))
    l(C(676, 242, 1.600, "#5ec8ff", 'class="h-led"'))
    a(R(584, 98, 176, 106, u("dark"), 6), R(590, 104, 164, 92, "#0f1b3a", 2), R(658, 204, 28, 8, "#2a323d"), R(636, 211, 72, 5, "#2a323d", 2), R(610, 214, 124, 6, u("dark"), 3), g(778, 220, R(-7, -16, 14, 16, u("teal"), 3) + leafy(r, 0, -15, 5, 30, 15)), g(566, 220, R(-7, -26, 14, 26, "#efe6d6", 4) + L("M-3 -26q-6 -18 -2 -26M1 -26q2 -20 8 -24M0 -26v-28", "#c9a46a", 1.500)))
    l('<clipPath id="hli-tv"><rect x="590" y="104" width="164" height="92" rx="2"/></clipPath><g clip-path="url(#hli-tv)">' + R(590, 104, 164, 92, "#1b1f4b") + R(590, 146, 164, 26, "#5a2f86", 0, 'opacity=".6"') + C(706, 134, 17, "#ffb63d") + P("M590 176l30 -32l22 20l26 -34l34 36l20 -16l32 28v20h-164z", "#7a45c4") + P("M590 188l44 -20l36 14l40 -18l44 20v14h-164z", "#3c2275") + R(590, 184, 164, 12, "#000", 0, 'opacity=".45"') + R(598, 189, 100, 3, "#ffffff55", 1) + R(598, 189, 46, 3, "#ff5c5c", 1) + P("M604 118v12l10 -6z", "#fff") + "</g>", P("M596 104h40l-34 92h-12v-80z", "#fff", 'opacity=".07"'))
    # speaker
    a(sh(836, 26), R(812, 142, 50, 132, u("dark"), 7), R(816, 146, 42, 124, "#222b37", 5), "".join(C(x, y, k, "#59636e") + C(x, y, k - 3, "#141a22") + C(x, y, k * .35, "#66737f") for x, y, k in ((837, 166, 10), (837, 200, 14), (837, 240, 17))), "".join(R(x, 274, 7, 5, "#141a22", 1) for x in (816, 851)))
    l("".join(f'<g class="h-heat" style="animation-delay:{-i*.5}s">{L(f"M{870+i*10} {186-i*8}q{10+i*3} {30+i*8} 0 {60+i*16}", "#5ea0ff", 3)}</g>' for i in range(2)), P("M884 158v-16l10 -3v15", "none", 'stroke="#5ea0ff" stroke-width="2.5" class="h-heat"'), C(881, 158, 3.500, "#5ea0ff", 'class="h-heat"'))
    # plants: monstera, olive tree, lavender, hanging pothos
    a(sh(944, 32), leafy(r, 944, 232, 9, 138, 50), pot(r, 944, 52, 46), sh(1006, 22), L("M1006 240q-4 -30 2 -62M1006 214l-14 -20M1007 206l14 -22", "#6b4423", 5), "".join(C(1006 + x, 168 + y, k, u("leaf2" if i % 2 else "leaf")) for i, (x, y, k) in enumerate(((-20, 6, 15), (18, 4, 16), (0, -12, 18), (-10, 18, 12), (12, 20, 12), (-24, -10, 11), (22, -14, 11)))), "".join(E(1006 + x, 168 + y, 2, 3, "#4a3a6b") for x, y in ((-18, 0), (-4, -16), (10, 2), (22, 8), (-10, 16), (16, -14))), pot(r, 1006, 40, 38))
    a(sh(1060, 22), "".join(L(f"M1060 246q{x*.4:.0f} -22 {x} -44", "#5c8f46", 2) + "".join(E(1060 + x * (1 + k * .06), 202 - k * 6, 3.600, 3.600, "#8a6bea" if k % 2 else "#6d4fd0") for k in range(6)) for x in (-24, -15, -6, 4, 13, 23)), pot(r, 1060, 38, 32))
    a(L("M1040 0L1026 40M1040 0L1054 40", "#c9a46a", 1.500), P("M1022 40h36l-5 24h-26z", "#fff"), R(1020, 38, 40, 6, "#e3e8ed", 2), "".join(L(f"M{x} 42q{d*14} 14 {d*10} {h}", "#3a8729", 1.800) + "".join(E(x + d * (4 + k * 2.200), 52 + k * h / 5, 5, 3.600, u("leaf"), f'transform="rotate({d*30} {x+d*(4+k*2.2):.1f} {52+k*h/5:.1f})"') for k in range(5)) for x, d, h in ((1028, -1, 44), (1040, 1, 30), (1052, 1, 56))))
    a(C(908, 62, 25, u("wood2")), C(908, 62, 20, "#fffaf0"), "".join(g(908, 62, R(-1, -18, 2, 5, "#3d2110"), 1, i * 30) for i in range(12)), L("M908 62V48M908 62l10 6", "#3d2110", 2.500), C(908, 62, 2.500, "#b5402a"), socket(536), socket(796))


def kitchen(r):
    a, l, u = r.a, r.l, r.u
    # splashback, worktop units
    a("".join(R(20 + i * 26, 118 + j * 17, 24.500, 15.500, "#ffffff" if (i * 3 + j) % 4 else "#cfe9e0", 1.500, 'opacity=".72"') for i in range(18) for j in range(4)), baseboard("#cdd8d4", ".8"))
    a(sh(246, 232), R(18, 194, 9, 78, "#dfe5ea"), R(14, 184, 478, 12, u("wood"), 3), grain(14, 184, 478, 12, 2), R(14, 194, 478, 3, "#000", 0, 'opacity=".2"'), R(24, 268, 460, 11, "#4c5966"))
    # dishwasher, its arm turning
    a(R(26, 197, 100, 72, u("white"), 3), R(30, 200, 92, 11, "#e3e8ed", 2), "".join(R(36 + i * 9, 204, 6, 3, "#aab4be", 1) for i in range(4)), R(34, 214, 84, 50, "#2c3f52", 5), R(37, 217, 78, 44, "#bfe3f7", 4), "".join(f'<g transform="translate({46+i*11} 250)">{E(0, -9, 4, 11, "#fff", "stroke=" + chr(34) + "#8fb7cf" + chr(34))}</g>' for i in range(6)), L("M40 256h72M40 236h72", "#7d93a5", 1.500), "".join(P(f"M{44+i*15} 234v-9h9v9z", c) for i, c in enumerate(("#f0c24b", "#d9534f", "#fff", "#57a05a"))))
    l(T(98, 208.500, "0:48", 7, "#0f8d80"), C(115, 205.500, 1.800, "#3ddc84", 'class="h-led"'), "".join(f'<g class="h-heat" style="animation-delay:{-i*.5}s">{L(f"M{50+i*22} 222q5 6 0 12t0 12", "#4aa3e0", 1.600)}</g>' for i in range(3)))
    # drawers with cutlery, sink unit
    a(R(130, 197, 84, 72, "#e6ebf0", 3), "".join(R(134, 201 + i * 22, 76, 19, u("white"), 2, 'stroke="#b9c4ce" stroke-width=".8"') + R(160, 208 + i * 22, 24, 3.500, "#7d8894", 2) for i in range(3)), R(218, 197, 96, 72, "#e6ebf0", 3), "".join(R(x, 201, 42, 63, u("white"), 2, 'stroke="#b9c4ce" stroke-width=".8"') for x in (222, 268)), R(256, 226, 3.500, 16, "#7d8894", 2), R(272, 226, 3.500, 16, "#7d8894", 2), P("M234 204h22v18q-11 6 -22 0z", "#7fb8c9"), L("M234 212h22", "#fff", 2))
    a(P("M226 184h80l-5 9h-70z", u("steel")), L("M268 184v-24q0 -13 13 -13t13 13v5", "#8b97a3", 5), L("M260 180h16", "#66737f", 4), R(232, 170, 11, 14, u("teal"), 3), R(235, 164, 5, 6, "#fff"))
    # oven and hob, a stew cooking under the hood
    a(R(318, 197, 100, 72, u("dark"), 4), R(322, 200, 92, 12, "#10161d", 2), "".join(C(330 + i * 9, 206, 3, "#c3ccd6") + L(f"M{330+i*9} 206v-2.500", "#333", 1) for i in range(3)), R(326, 215, 84, 4, u("steel"), 2), R(328, 223, 80, 41, "#10161d", 4))
    l(T(394, 209.500, "180°", 7.500, "#ff9a3d"), R(331, 226, 74, 35, u("oven"), 3), "".join(L(f"M{334} {y}h68", "#8a3a0c", 1.200) for y in (236, 252)), P("M350 252q2 -14 18 -14t18 14z", "#a5561f"), L("M358 244q8 -4 16 0", "#f7c07c", 2), R(331, 226, 74, 4, "#fff3c4", 2, 'opacity=".7" class="h-heat"'))
    a(R(326, 180, 84, 4, "#10161d", 2), P("M340 178q-2 -26 4 -26h44q6 0 4 26z", u("red")), R(334, 148, 64, 6, "#a32509", 3), R(359, 142, 14, 6, "#2a323d", 2), R(327, 156, 14, 5, "#2a323d", 2), R(391, 156, 14, 5, "#2a323d", 2), L("M348 160v12", "#fff", 3, 'opacity=".4"'), P("M322 62h88l-16 -22h-56z", u("steel")), R(350, -200, 32, 240, u("steel")), R(320, 60, 92, 7, "#8b97a3", 2))
    l(R(336, 67, 60, 3, "#fff3c4", 1), P("M338 70h56l12 70h-80z", "#ffe9a8", 'opacity=".16"'), "".join(f'<g class="h-heat" style="animation-delay:{-i*.7}s">{L(f"M{354+i*12} 138q-6 -8 0 -16t0 -16", "#ffffff", 3, "opacity=" + chr(34) + ".75" + chr(34))}</g>' for i in range(3)))
    # cupboard at the end, shelf with jars, pans hanging, things on the worktop
    a(R(422, 197, 64, 72, "#e6ebf0", 3), R(426, 201, 56, 63, u("white"), 2, 'stroke="#b9c4ce" stroke-width=".8"'), R(431, 226, 3.500, 16, "#7d8894", 2))
    a(R(26, 88, 188, 7, u("wood"), 2), "".join(P(f"M{x} 95h5v12z", "#6b3c1c") for x in (44, 188)), "".join(jar(r, 32 + i * 21, 88, 16, h, c) for i, (h, c) in enumerate(((26, "#e8b84a"), (30, "#b5402a"), (24, "#7a4a22"), (28, "#f0e2c0")))), g(128, 88, R(-8, -14, 16, 14, u("pot"), 2) + leafy(r, 0, -13, 5, 24, 13)), books(146, 88, ((8, 30, "#3f8f6b"), (9, 34, "#d9534f"), (7, 28, "#f0c24b"))), R(182, 68, 20, 20, "#fff", 4), L("M202 73q8 0 8 5t-8 5", "#fff", 3), P("M192 76c-4 -5 -9 1 0 7c9 -6 4 -12 0 -7z", "#d9534f"))
    a(R(424, 100, 62, 4, u("steel"), 2), "".join(L(f"M{x} 104v8", "#66737f", 2) + c for x, c in ((434, L("M434 112v28", "#7b4a22", 3) + E(434, 146, 6, 9, "#a9683a")), (454, L("M454 112v22", "#8b97a3", 3) + C(454, 142, 9, u("steel"))), (474, L("M474 112v20", "#8b97a3", 3) + L("M467 132q7 26 14 0M471 132q3 22 6 0", "#8b97a3", 1.600)))))
    a(R(34, 134, 52, 50, u("dark"), 5), R(39, 138, 42, 12, "#10161d", 2), R(52, 152, 16, 7, "#66737f", 2), R(41, 178, 38, 5, "#66737f", 2), P("M53 178v-11h14v11z", "#fff"), L("M67 169q6 0 5 4t-5 3", "#fff", 2), C(74, 144, 2.500, "#c3ccd6"), R(44, 130, 30, 5, "#8b97a3", 2))
    l(R(43, 141, 18, 6, "#5ec8ff", 1, 'opacity=".85"'), f'<g class="h-heat">{L("M57 163q-3 -3 0 -6M63 163q3 -3 0 -6", "#fff", 1.400)}</g>')
    a(P("M98 176h48q-4 9 -14 9h-20q-10 0 -14 -9z", "#fff"), C(110, 170, 8, "#ff9a3d"), C(124, 168, 9, "#d9534f"), C(137, 171, 7, "#86c84a"), P("M112 160q14 -10 28 4q-16 4 -28 -4z", "#ffd34d"), L("M124 159q1 -4 4 -5", "#5b3213", 1.500), R(160, 158, 46, 26, u("copper"), 6), R(166, 155, 15, 5, "#3d2110", 2), R(185, 155, 15, 5, "#3d2110", 2), P("M168 157v-10q6 -5 11 0v10zM187 157v-10q6 -5 11 0v10z", "#e3b06a"), L("M206 168v8", "#3d2110", 3), C(168, 176, 2, "#3d2110"))
    a(R(432, 170, 46, 14, u("pale"), 2), P("M440 170q0 -14 18 -14t16 14z", "#c98a45"), L("M448 162l4 5M456 160l4 6M464 161l3 6", "#f3d9a8", 2))
    # pendant lamp
    a(L("M250 -18V40", "#3d4854", 2), R(240, -24, 20, 7, "#3d4854", 3))
    l(halo(r, 250, 66, 84), P("M228 66q2 -26 22 -26t22 26z", u("lamp")), E(250, 66, 22, 4, "#fff3c4"))
    # fridge
    a(sh(548, 46), R(502, 50, 94, 222, u("white"), 8), R(506, 272, 14, 7, "#4c5966"), R(578, 272, 14, 7, "#4c5966"), L("M502 132h94", "#9aa7b3", 2.500), R(510, 74, 5, 42, "#8b97a3", 2), R(510, 148, 5, 62, "#8b97a3", 2), R(588, 56, 5, 208, "#000", 2, 'opacity=".06"'), R(540, 66, 40, 34, "#121a24", 4), R(528, 146, 36, 30, "#fff", 1, 'transform="rotate(-5 546 160)" stroke="#d5dce3"'), g(533, 152, P("M0 18l8 -10l6 6l5 -4l8 8z", "#7fc46a") + C(21, 3, 3, "#ffc02e"), 1, -5), C(546, 146, 3, "#d9534f"), R(560, 184, 24, 32, "#fff6d8", 1), L("M564 192h16M564 198h12M564 204h14", "#8b97a3", 1.300), C(572, 184, 3, "#3f77c9"), g(526, 200, P("M0 -6c-4 -6 -11 1 0 9c11 -8 4 -15 0 -9z", "#e04f7a")), C(536, 226, 5, "#f0c24b"), C(536, 226, 2, "#b5402a"))
    l(T(560, 81, "4°C", 9.500, "#8fd4ff"), T(560, 94, "-18°C", 8, "#8fd4a8"))
    a(R(516, 28, 50, 22, u("kraft"), 2), L("M516 34h50M516 40h50", "#8c5a2b", 1), g(580, 50, R(-7, -14, 14, 14, u("teal"), 2) + leafy(r, 0, -13, 4, 20, 12)))
    # wall between the kitchen and the garage
    a(R(612, -6, 20, 288, "#40597c", 0, 'class="h-wall"'), R(604, -14, 36, 10, u("wood"), 3), "".join(R(612, i * 20, 20, 1.500, "#000", 0, 'opacity=".18"') + R(612 + (10 if i % 2 else 4), i * 20, 1.500, 20, "#000", 0, 'opacity=".14"') for i in range(14)))
    # garage: sectional door, tool board, shelf, bike
    a(R(650, 58, 300, 222, "#8d9aa6", 3), "".join(R(655, 63 + i * 43, 290, 40, "#dfe5ea" if i else "#cfd8e0", 2) + "".join(R(661 + k * 57, 69 + i * 43, 50, 28, "#000", 3, 'opacity=".05"') for k in range(5)) for i in range(5)), "".join(R(662 + k * 57, 71, 48, 24, "#aedafe", 3, 'class="h-sky"') + P(f"M{666+k*57} 93l14 -20h7l-14 20z", "#fff", 'opacity=".4"') for k in range(5)), R(780, 166, 40, 6, "#66737f", 3), R(640, 50, 320, 9, u("steel"), 3))
    a(sh(806, 148, 279), P("M664 256q-5 -28 6 -38l52 -14q42 -44 86 -44h26q48 0 86 46q42 4 54 20q8 14 2 30z", u("blue")), P("M722 204q42 -44 86 -44h26q48 0 86 46l-10 1q-36 -36 -76 -37h-24q-38 2 -72 36z", "#1d479f"), P("M738 206q32 -30 66 -31v32z", "#15263f"), P("M812 175h18q36 2 64 31l-82 1z", "#15263f"), P("M752 202l24 -20h12l-24 20zM830 202l14 -24h10l-12 24z", "#fff", 'opacity=".3"'))
    a(L("M808 172v74M738 208q-6 20 2 38M902 208q4 20 -6 38M740 246h156", "#17408f", 1.600), R(822, 216, 22, 4.500, "#dbe7ff", 2), R(752, 216, 22, 4.500, "#dbe7ff", 2), P("M888 200q12 -6 16 2v7h-16z", "#1d479f"), L("M670 222q120 -12 298 2", "#a9c7ff", 2, 'opacity=".7"'), R(664, 246, 316, 10, "#122238", 4), P("M962 220q14 0 16 12l-20 2q-6 -10 4 -14z", "#fff6d2"), P("M664 224h12v14h-14z", "#e2452a"), R(960, 238, 20, 6, "#0c1828", 2))
    for x in (722, 906):
        a(C(x, 252, 27, "#0f1720"), C(x, 252, 26, "#222b36"), C(x, 252, 18, u("steel")), "".join(g(x, 252, P("M-2.500 -3l-2 -13h9l-2 13z", "#465365"), 1, k * 72) for k in range(5)), C(x, 252, 4.500, "#1a212c"), C(x, 252, 17, "none", 'stroke="#fff" stroke-width="1" opacity=".5"'))
    a(R(1008, 126, 52, 76, u("white"), 11), R(1015, 135, 38, 24, "#121a24", 4), P("M1036 164l-10 17h8l-3 13l13 -18h-8z", "#2f9e5b"), R(1030, 202, 10, 8, "#465365", 2), L("M1035 208q4 58 -24 56q-20 -4 -26 -24q-4 -10 -16 -10", "#1a212c", 5), R(962, 224, 12, 11, "#1a212c", 3))
    l(T(1034, 151, "68 %", 10, "#3ddc84", 700, 'class="h-led"'), C(971, 229, 2.500, "#3ddc84", 'class="h-led"'))
    a(R(970, 40, 112, 66, u("pale"), 3), "".join(C(980 + i * 13, 50 + j * 13, 1.200, "#9c7440") for i in range(8) for j in range(4)), L("M986 56v30", "#8b97a3", 4), P("M980 50h12v8h-12z", "#66737f"), L("M1006 54l10 34", "#8b97a3", 4), C(1005, 52, 5, "none", 'stroke="#8b97a3" stroke-width="3.500"'), R(1026, 52, 7, 18, u("red"), 2), L("M1029.500 70v16", "#8b97a3", 2.500), R(1040, 52, 7, 18, u("lamp"), 2), L("M1043.500 70v16", "#8b97a3", 2.500), P("M1056 54h20l-4 10h-12zM1062 64h6v22h-6z", u("copper")))
    a(sh(1064, 24), "".join(E(1066, 270 - i * 14, 24, 9, "#1c242e") + E(1066, 267 - i * 14, 24, 8, "#2f3b48") + E(1066, 267 - i * 14, 11, 3.500, "#8b97a3") for i in range(3)))


def cellar(r):
    a, l, u = r.a, r.l, r.u
    # rough stones, pipes along the ceiling
    a("".join(R(x, y, w, h, "#fff" if i % 2 else "#000", 5, 'opacity=".08"') for i, (x, y, w, h) in enumerate(((248, 60, 48, 22), (520, 96, 44, 20), (560, 66, 40, 20), (1040, 60, 44, 24), (10, 6, 40, 20), (770, 30, 46, 20), (236, 150, 34, 18), (566, 190, 30, 18)))), baseboard("#6b7683", ".5"))
    a(L("M0 12H1092", "#b57945", 7), L("M0 10H1092", "#f0b98c", 1.600), L("M0 28H1092", "#7d8894", 9), L("M0 25.500H1092", "#c9d2da", 1.800), "".join(R(x, 4, 9, 32, "#5a6673", 2) + screw((x + 4.500, 8)) for x in (70, 330, 590, 850, 1060)), "".join(R(x, 21, 14, 14, "#66737f", 2) for x in (200, 700)))
    a(L("M560 28v26", "#7d8894", 6), C(560, 66, 15, "#fff", 'stroke="#66737f" stroke-width="3"'), L("M560 66l6 -7", "#d9534f", 2), "".join(g(560, 66, R(-.6, -12, 1.200, 3, "#333"), 1, k) for k in range(-120, 121, 40)), g(456, 28, R(-4, -4, 8, 22, "#7d8894") + C(0, 22, 9, "none", 'stroke="#d9534f" stroke-width="4"') + L("M-8 22h16M0 14v16", "#d9534f", 2.500)))
    # server racks
    for j, x in enumerate((28, 134)):
        a(sh(x + 48, 52), R(x, 48, 96, 228, u("dark"), 5), R(x + 6, 54, 84, 214, "#0f141a", 2), "".join(C(x + 9, 60 + i * 10.500, 1, "#66737f") + C(x + 87, 60 + i * 10.500, 1, "#66737f") for i in range(20)), "".join(R(x + dx, 276, 10, 4, "#0f141a", 1) for dx in (8, 78)))
        for i in range(9):
            y = 58 + i * 23; k = (i + j * 4) % 5
            a(R(x + 13, y, 70, 20, "#3b4858", 2), R(x + 13, y, 70, 2, "#66737f"))
            if k == 0: a("".join(R(x + 17 + c * 7.500, y + 5 + q * 7, 5.500, 5, "#10161d", 1) for c in range(6) for q in range(2)), "".join(L(f"M{x+20+c*15} {y+8}q{4 if c%2 else -4} 14 {6-c*3} 24", ("#ffb63d", "#5ea0ff", "#3ddc84")[c], 1.800) for c in range(3)))
            elif k == 1: a("".join(R(x + 17 + c * 11, y + 4, 9.500, 13, "#1a212c", 1) + R(x + 19 + c * 11, y + 13, 5.500, 1.600, "#66737f") for c in range(4)))
            elif k == 2: a("".join(L(f"M{x+18+c*4} {y+5}v10", "#1a212c", 1.600) for c in range(10)))
            elif k == 3: a(C(x + 30, y + 10, 7.500, "#1a212c"), g(x + 30, y + 10, "".join(P("M0 0q3 -7 7 -4q0 4 -7 4z", "#66737f", f'transform="rotate({t})"') for t in (0, 90, 180, 270)), 1, 0, "h-spin"), R(x + 42, y + 5, 18, 10, "#1a212c", 1))
            else: a(R(x + 17, y + 5, 42, 10, "#10161d", 1))
            l("".join(C(x + 67 + c * 6, y + 10, 1.900, ("#3ddc84", "#5ec8ff", "#ffb63d")[(i + c + j) % 3], f'class="h-led" style="animation-delay:{-((i*7+c*3+j*5)%16)/10}s"') for c in range(3)))
            if k == 4: l(T(x + 38, y + 13.500, ("42 %", "ONLINE")[j], 8, "#3ddc84"))
    a(L("M76 48V30M182 48V40H92V30", "#5ea0ff", 4), L("M206 48V40H296V150", "#ffb63d", 4), R(292, 112, 8, 6, "#5a6673", 1))
    # workbench: NAS, screen, keyboard, 3D printer
    a(sh(414, 150), R(262, 194, 300, 12, u("wood"), 2), grain(262, 194, 300, 12, 2), R(272, 206, 14, 72, u("wood2")), R(538, 206, 14, 72, u("wood2")), R(286, 246, 252, 8, u("wood")), L("M286 210l24 32M538 210l-24 32", "#6b3c1c", 5))
    a(R(272, 146, 62, 48, u("white"), 5), R(277, 151, 52, 34, "#1a212c", 2), "".join(R(279 + i * 12.500, 153, 11, 30, "#3b4858", 1.500) + "".join(L(f"M{282+i*12.5} {158+q*4}h5", "#1a212c", 1.200) for q in range(4)) for i in range(4)))
    l("".join(C(284.500 + i * 12.500, 178, 1.600, "#3ddc84", f'class="h-led" style="animation-delay:{-i*.35:.2f}s"') for i in range(4)), C(324, 190, 1.600, "#5ec8ff"))
    a(R(346, 126, 100, 58, u("dark"), 5), R(350, 130, 92, 48, "#0f1b3a", 2), R(390, 184, 12, 6, "#465365"), R(376, 189, 40, 5, "#465365", 2), R(350, 189, 24, 5, "#c3ccd6", 1), E(430, 191, 6, 3.500, "#c3ccd6"))
    l(R(350, 130, 92, 48, "#10254a", 2), L("M354 164h12l6 -16l9 24l7 -14h12", "#3ddc84", 2.200), "".join(R(408 + i * 6, 170 - h, 4, h, "#5ec8ff") for i, h in enumerate((12, 20, 15, 28, 22))), "".join(R(354, 135 + i * 5, w, 2, c) for i, (w, c) in enumerate(((26, "#ffb63d"), (18, "#8fb3ff")))))
    a(R(462, 112, 88, 82, u("dark"), 5), R(469, 120, 74, 62, "#202a36", 3), R(474, 174, 64, 5, u("steel"), 1), L("M480 124v48M532 124v48M480 128h52", "#8b97a3", 2), P("M494 174v-10h8v-8h8v-8h8v26z", u("pot")), L("M494 164h24M502 156h16M494 169h24", "#a5441a", .8), C(560, 128, 13, "#1a212c"), C(560, 128, 10, u("pot")), C(560, 128, 4, "#1a212c"), L("M560 115q-10 -14 -46 -6", "#ff9450", 1.400))
    a('<g class="h-head">' + R(496, 124, 18, 13, u("white"), 2) + P("M501 137h8l-3 7h-2z", "#c98a3c") + "</g>")
    l(R(474, 183, 30, 8, "#10161d", 1), T(489, 189.500, "47 %", 6.500, "#5ec8ff"), C(538, 187, 2, "#3ddc84", 'class="h-led"'))
    a(box(r, 292, 214, 56, 32), R(356, 222, 44, 24, u("green"), 3), R(366, 230, 24, 5, "#fff", 2, 'opacity=".7"'), R(412, 218, 60, 28, u("red"), 4), R(412, 228, 60, 3, "#7d1b08"), L("M430 218v-7h24v7", "#2a323d", 4), R(438, 226, 8, 8, "#ffd34d", 1), "".join(C(488 + i * 16, 240, 6.500, c) + C(488 + i * 16, 240, 2.500, "#fff") for i, c in enumerate(("#3f77c9", "#f0c24b", "#57a05a"))), box(r, 300, 256, 50, 22), R(368, 258, 70, 20, u("dark"), 3), R(376, 264, 30, 7, "#10161d", 1), sh(496, 22), P("M478 278l3 -20h32l3 20z", "#7d8894"), E(497, 258, 16, 3, "#465365"))
    l(T(391, 270, "UPS", 6, "#3ddc84"), C(428, 268, 2.500, "#3ddc84", 'class="h-led"'))
    # bulb hanging
    a(L("M632 32V66", "#1a212c", 2), R(627, 64, 10, 9, "#66737f", 2))
    l(halo(r, 632, 84, 96), C(632, 83, 11, u("lamp")), C(629, 80, 3, "#fff", 'opacity=".8"'))
    # washing machine
    a(sh(632, 46), R(586, 186, 92, 92, u("white"), 5), R(590, 190, 84, 14, "#e3e8ed", 2), R(594, 193, 26, 8, "#fff", 2, 'stroke="#aab4be" stroke-width=".8"'), C(634, 197, 5, "#8b97a3"), L("M634 197l3 -3", "#fff", 1.300), C(632, 240, 31, u("steel")), C(632, 240, 25, "#10161d"), C(632, 240, 23, "#7fb8dd"))
    a(g(632, 240, P("M-18 6q8 -16 20 -8t16 -4q0 22 -18 24t-18 -12z", "#d9534f") + P("M-14 -12q10 -8 18 0q-4 10 -14 8z", "#f0c24b") + P("M4 8q10 -2 12 6q-8 8 -14 2z", "#fff"), 1, 0, "h-spin"), P("M614 226q8 -12 22 -10", "none", 'stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"'), R(594, 172, 26, 14, u("blue"), 3), R(598, 166, 9, 7, "#fff", 2), P("M640 186l3 -18h26l3 18z", u("pale")), L("M643 174h27M642 180h29", "#a87440", 1), P("M644 168q6 -10 13 -4q7 -6 11 4z", "#7fb8c9"))
    l(T(660, 200.500, "0:32", 7.500, "#0f8d80"))
    # heat pump unit
    a(sh(754, 62), R(696, 160, 120, 112, u("white"), 8), R(702, 272, 16, 7, "#465365"), R(794, 272, 16, 7, "#465365"), C(744, 216, 41, "#465365"), C(744, 216, 38, "#222c38"), g(744, 216, "".join(P("M0 0q6 -28 28 -25q4 18 -28 25z", "#c9d2da", f'transform="rotate({t})"') for t in range(0, 360, 60)), 1, 0, "h-spin"), "".join(C(744, 216, k, "none", 'stroke="#8b97a3" stroke-width="1.300" opacity=".8"') for k in (13, 21, 29, 37)), L("M744 178v76M706 216h76", "#8b97a3", 1.300, 'opacity=".8"'), C(744, 216, 7, u("steel")), "".join(L(f"M792 {174+i*8}h16", "#aab4be", 2.500) for i in range(9)), screw((702, 166), (810, 166), (702, 266), (810, 266)))
    # hot water tank with its pipes
    a(L("M816 196h22V96h28", "#d9534f", 7), L("M816 194h20V94h30", "#ffb09a", 1.500), L("M816 242h50", "#3f88c9", 7), L("M816 240h50", "#a9d6f7", 1.500), R(826, 128, 24, 10, "#465365", 2), R(826, 176, 24, 10, "#465365", 2), sh(916, 58), R(862, 54, 108, 222, u("white"), 30), R(872, 64, 7, 190, "#fff", 3), P("M954 76v180q14 -4 16 -26V96q-2 -14 -16 -20z", "#000", 'opacity=".08"'), R(862, 96, 108, 3, "#aab4be"), R(862, 236, 108, 3, "#aab4be"), L("M900 54V28M932 54V12", "#d9534f", 6), R(894, 46, 12, 8, "#8b97a3", 2), R(926, 46, 12, 8, "#8b97a3", 2), R(884, 112, 64, 38, "#121a24", 6), P("M916 164q-20 28 -20 40a20 20 0 0 0 40 0q0 -12 -20 -40z", u("red")), P("M906 206a11 11 0 0 0 8 10", "none", 'stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"'), "".join(R(x, 274, 12, 5, "#465365", 1) for x in (878, 942)))
    l(T(916, 138, "54°", 22, "#ff9a3d"))
    # shelves: preserves, paint; wine rack; a mouse at its hole
    a("".join(R(986, y, 100, 6, u("wood"), 1) + P(f"M992 {y+6}h5v11zM1076 {y+6}h5v11z", "#6b3c1c") for y in (100, 154)), "".join(jar(r, 990 + i * 19, 100, 15, 24, c) for i, c in enumerate(("#b5402a", "#e88b4a", "#7a9f3a", "#8a3560", "#e8b84a"))), "".join(R(x, 130, 24, 24, u(c), 2) + R(x, 136, 24, 11, "#fff", 0, 'opacity=".85"') + E(x + 12, 130, 12, 3, "#c3ccd6") for x, c in ((992, "teal"), (1020, "purple"))), P("M1026 133q0 14 4 14t4 -14z", "#a862dc"), R(1050, 146, 28, 8, "#a9683a", 2), L("M1078 150h8", "#c3ccd6", 4))
    a(sh(1034, 52), R(984, 188, 102, 90, u("wood2"), 3), "".join(C(1001 + i * 23, 205 + j * 27, 10.500, "#2d1708") + C(1001 + i * 23, 205 + j * 27, 7.500, ("#2f6b3f", "#4a2036", "#2f6b3f", "#6b5a20")[(i + j * 3) % 4]) + C(1001 + i * 23, 205 + j * 27, 3.500, ("#b5402a", "#e8b84a", "#d8dde2")[(i * 2 + j) % 3]) for i in range(4) for j in range(3) if (i, j) != (2, 1)))
    a(P("M836 280v-10q0 -12 11 -12t11 12v10z", "#1c2128"), g(848, 280, E(0, -5, 9, 5, "#9aa4ae") + C(-8, -7, 4.500, "#9aa4ae") + C(-7, -11.500, 3, "#d9b3ae") + C(-10, -7.500, .9, "#222") + C(-12.500, -6, 1, "#d9694f") + L("M9 -4q8 1 9 -5", "#d9b3ae", 1.500)), L("M1092 40l-40 0M1092 40l-34 26M1092 40l-10 36M1062 40q2 12 10 18t18 12", "#fff", 1, 'opacity=".5"'))


def workshop(r):
    a, l, u = r.a, r.l, r.u
    a(baseboard("#33507d", ".55"))
    # bunting: the French and the Breton flags
    a(L("M0 6Q136 48 272 14T546 14T820 14T1092 6", "#7d6a58", 1.6))
    for i in range(20):
        x = 20 + i * 55; y = 10 + 17 * abs(__import__("math").sin(x / 273 * 3.1416))
        flag = R(0, 0, 10, 20, "#1f3f94") + R(10, 0, 10, 20, "#fff") + R(20, 0, 10, 20, "#e1343f") if i % 2 else R(0, 0, 30, 20, "#fff") + "".join(R(0, k * 4.444, 30, 2.222, "#1c1e21") for k in range(5)) + R(0, 0, 12, 10, "#fff") + "".join(P(f"M{2+c*3.6} {2+q*3.4}l1 2h-2z", "#1c1e21") for c in range(3) for q in range(2))
        a(g(x, y, flag + R(0, 0, 30, 20, "none", 0, 'stroke="#000" stroke-opacity=".18"'), 1, 4 if i % 3 else -4))
    # coat rack: a yellow raincoat, a striped jersey, boots
    a(R(22, 66, 150, 9, u("wood"), 3), grain(22, 66, 150, 9, 1), "".join(L(f"M{x} 74v8q0 5 6 4", "#8b97a3", 3) for x in (52, 128)))
    a(P("M34 92q18 -14 36 0l16 26l-10 8l-6 -8v78h-38v-78l-6 8l-10 -8z", u("lamp")), P("M42 90q10 -12 20 0q-2 12 -10 12t-10 -12z", "#d98b00"), L("M52 104v90M38 150h10M56 150h10", "#b87300", 1.600), "".join(C(56, y, 1.800, "#7a4d00") for y in (118, 138, 158, 178)), R(34, 158, 14, 14, "#f5a300", 2), R(56, 158, 14, 14, "#f5a300", 2))
    a('<clipPath id="hwo-j"><path d="M108 90q8 6 12 6h16q4 0 12 -6l18 14l-9 18l-8 -4v62h-42v-62l-8 4l-9 -18z"/></clipPath><g clip-path="url(#hwo-j)">' + R(84, 84, 90, 100, "#fbf7ee") + "".join(R(84, 100 + i * 9, 90, 4, "#22386b") for i in range(10)) + "</g>", P("M118 95q10 9 20 0", "none", 'stroke="#c9c2b0" stroke-width="2"'))
    a(sh(82, 60), "".join(g(x, 279, P("M-10 -52h20v34q14 2 14 12v6h-34z", u("green")) + R(-11, -54, 22, 6, "#1c6440", 2) + R(-10, -4, 34, 4, "#174d32", 1)) for x in (48, 92)), L("M140 279l10 -96", "#7b4a22", 4), P("M144 190q-4 -14 8 -26q10 12 4 28z", u("steel")))
    # framed lighthouse, tide clock, shelf
    a(frame(r, 214, 60, 104, 124, R(0, 0, 90, 110, "#a9dcf7") + R(0, 66, 90, 44, "#3f88c9") + "".join(L(f"M{x} {y}q5 -4 10 0t10 0", "#fff", 1.500, 'opacity=".8"') for x, y in ((4, 78), (58, 84), (10, 98), (62, 102))) + P("M20 88q10 -16 26 -16t28 18v20H14z", "#7d6a58") + P("M38 74l3 -46h12l3 46z", "#fff") + P("M38.700 64l.700 -11h15.200l.700 11zM40.200 42l.600 -9h12.400l.600 9z", "#d9382a") + R(39, 20, 16, 9, "#2a323d") + R(42, 21, 10, 7, "#ffe27a") + P("M38 20l9 -9l9 9z", "#d9382a") + P("M55 24l34 -10v22z", "#ffe27a", 'opacity=".55"') + E(16, 16, 10, 3.500, "#fff") + L("M64 44q4 -5 7 0q3 -5 7 0", "#33507d", 1.500), "wood2"))
    a(R(212, 204, 108, 7, u("wood"), 2), P("M224 211h5v12zM304 211h5v12z", "#6b3c1c"), books(218, 204, ((8, 22, "#22386b"), (7, 25, "#d9382a"), (9, 20, "#e8b84a"))), P("M250 192h22q0 12 -8 12h-6q-8 0 -8 -12z", "#fbf7ee"), L("M250 194h-4M272 194h4", "#fbf7ee", 4), L("M251 195h20", "#2357c4", 1.600), C(261, 199, 1.500, "#d9382a"), g(296, 204, R(-8, -13, 16, 13, u("teal"), 2) + leafy(r, 0, -12, 4, 0.1 + 20, 12)))
    a(sh(262, 46), R(226, 236, 74, 42, u("kraft"), 2), R(257, 236, 12, 24, "#ecd3a8"), T(284, 272, "v2.0", 8, "#6b4320"), R(236, 226, 52, 10, "#22386b", 1), R(240, 218, 44, 8, "#d9382a", 1))
    # corkboard with sketches of cards
    a(R(352, 56, 196, 88, u("wood"), 3), R(359, 63, 182, 74, "#d6a870"), "".join(C(364 + (i * 37) % 172, 67 + (i * 23) % 66, 1.100, "#a87440") for i in range(44)))
    for x, y, t, k in ((370, 72, -4, 0), (428, 70, 3, 1), (486, 74, -2, 2)):
        art = (P("M0 0h44v14h-44z", "#aedafe") + C(36, 6, 3.500, "#ffc02e") + L("M5 21h20M5 27h30M5 33h14", "#8b97a3", 2), R(0, 0, 44, 14, "#dcefe6") + "".join(R(4 + i * 7, 38 - h, 5, h, "#f5a300") for i, h in enumerate((8, 13, 18, 11, 15))), R(0, 0, 44, 14, "#f6d9cf") + C(22, 28, 8, "none", 'stroke="#2f9e5b" stroke-width="3.500" stroke-dasharray="36 50"'))[k]
        a(g(x, y, R(1, 2, 44, 44, "#000", 1, 'opacity=".18"') + R(0, 0, 44, 44, "#fff", 1) + art + C(22, 0, 3, ("#d9382a", "#2357c4", "#2f9e5b")[k]), 1, t))
    a(L("M414 74q8 10 14 4M474 80q6 8 12 2", "#d9382a", 1.200), R(420, 122, 34, 12, "#fff3a8", 0, 'transform="rotate(2 437 128)"'), T(437, 131, "TODO", 7, "#6b4320", 700, 'transform="rotate(2 437 128)"'))
    # desk: two screens, keyboard, mug, lamp, chair
    a(sh(572, 210), R(364, 204, 420, 11, u("wood"), 3), grain(364, 204, 420, 11, 2), R(376, 215, 12, 63, u("dark")), R(762, 215, 12, 63, u("dark")), R(690, 215, 72, 60, u("wood2"), 2), "".join(R(695, 219 + i * 19, 62, 16, "#fff", 2, 'opacity=".12"') + C(726, 227 + i * 19, 2.300, "#ffe0a8") for i in range(3)))
    a(R(420, 200, 60, 4, "#465365", 2), R(446, 184, 8, 18, "#465365"), R(566, 200, 70, 4, "#465365", 2), R(597, 184, 8, 18, "#465365"))
    l(R(386, 112, 126, 76, u("dark"), 5), R(391, 117, 116, 66, "#0f1524", 2), "".join(R(405 + d, 122 + i * 7, w, 3, c, 1) + R(395, 122 + i * 7, 4, 3, "#465365", 1) for i, (d, w, c) in enumerate(((0, 34, "#c792ea"), (6, 52, "#82aaff"), (12, 40, "#c3e88d"), (12, 62, "#f78c6c"), (6, 24, "#82aaff"), (0, 46, "#ffcb6b"), (6, 70, "#c3e88d"), (0, 12, "#c792ea")))), R(418, 171, 3, 5, "#fff", 0, 'class="h-led"'))
    l(R(524, 100, 156, 88, u("dark"), 5), R(529, 105, 146, 78, "#e9ecef", 2), R(529, 105, 146, 16, "#aedafe"), R(529, 119, 146, 3, "#58ad36"), P("M640 119v-7l8 -6l8 6v7z", "#40597c"), P("M637 113l11 -8l11 8z", "#f0531f"), C(664, 110, 3, "#ffc02e"), "".join(R(534 + i * 47, 127, 43, 24, "#fff", 3) + C(541 + i * 47, 135, 4, c) + R(548 + i * 47, 132, 22, 3, "#8b97a3", 1) + R(548 + i * 47, 138, 14, 3, c, 1) for i, c in enumerate(("#f5a300", "#2f9e5b", "#2357c4"))), R(534, 155, 90, 24, "#fff", 3), L("M539 173l12 -8l12 5l14 -11l14 7l14 -6l12 4", "#f5a300", 2), R(628, 155, 43, 24, "#fff", 3), C(649, 167, 7, "none", 'stroke="#2f9e5b" stroke-width="3" stroke-dasharray="30 60"'))
    a(P("M500 198h84l5 6h-94z", "#c3ccd6"), L("M504 200h76", "#8b97a3", 1, 'stroke-dasharray="3 1.500"'), E(604, 202, 7, 3.500, "#c3ccd6"), g(248, 0, R(400, 188, 14, 16, "#fff", 2) + L("M400 191h-3q-4 0 -4 4t4 4h3", "#fff", 2.500) + "".join(R(400, 190 + i * 4, 14, 1.800, "#1c1e21") for i in range(3))))
    l(f'<g class="h-heat">{L("M652 186q-3 -4 0 -8M658 186q3 -4 0 -8", "#fff", 1.600)}</g>')
    a(R(728, 199, 30, 5, u("steel"), 2), L("M743 200L752 150L712 118", "#8b97a3", 4), C(752, 150, 4, "#465365"), R(690, 190, 26, 14, u("red"), 2), R(694, 184, 20, 6, u("blue"), 1))
    l(halo(r, 700, 136, 78), P("M690 106l28 10l-10 24l-36 -12z", u("lamp")), P("M672 128l36 12l-2 4l-36 -12z", "#fff3c4"))
    a(sh(560, 36), R(556, 246, 8, 22, "#465365"), L("M560 266L532 275M560 266L588 275M560 266V276", "#2a323d", 5), "".join(C(x, 276, 3.500, "#10161d") for x in (532, 560, 588)), R(526, 234, 68, 13, u("navy"), 6), R(532, 184, 56, 48, u("navy"), 12), P("M540 190h40", "none", 'stroke="#8fb3ff" stroke-width="3" stroke-linecap="round" opacity=".5"'), L("M560 230v8", "#465365", 6))
    a(R(394, 236, 44, 42, u("white"), 4), R(400, 242, 32, 10, "#dfe5ea", 1), C(416, 264, 5, "#aab4be"))
    l(C(426, 272, 2, "#3ddc84", 'class="h-led"'))
    # tool wall and small electronics bench
    a(R(812, 60, 250, 96, "#5a7396", 4), "".join(C(822 + i * 15.500, 70 + j * 15.500, 1.400, "#33507d") for i in range(16) for j in range(6)), L("M836 76v44", "#c3ccd6", 5), P("M828 68h16v12h-16z", "#8b97a3"), L("M866 78l12 40", "#c3ccd6", 5), C(864, 74, 7, "none", 'stroke="#c3ccd6" stroke-width="5"'), "".join(R(x, 70, 9, 22, u(c), 3) + L(f"M{x+4.5} 92v24", "#c3ccd6", 3) for x, c in ((896, "red"), (914, "lamp"), (932, "green"))), C(976, 94, 20, u("lamp")), C(976, 94, 9, "#33507d"), C(976, 94, 20, "none", 'stroke="#b87300" stroke-width="1.500"'), L("M995 94h16", "#ffe27a", 5), P("M1024 72h26l-4 12h-18zM1033 84h8v34h-8z", u("copper")), "".join(L(f"M{836+i*30} 134q8 12 16 0", ("#ff6a4a", "#5ea0ff", "#3ddc84", "#ffb63d", "#a862dc", "#fff", "#ff6a4a")[i], 4) for i in range(7)))
    a(sh(930, 118), R(812, 208, 240, 10, u("wood2"), 2), R(822, 218, 11, 60, u("wood")), R(1030, 218, 11, 60, u("wood")), R(833, 250, 197, 7, u("wood")), R(846, 186, 60, 22, u("dark"), 3), C(894, 197, 6, "#c3ccd6"), L("M906 200q20 6 24 -6l12 -20", "#1a212c", 3), P("M938 178l14 -22l5 3l-12 22z", u("teal")), L("M954 158l6 -10", "#c3ccd6", 2.500), R(968, 200, 62, 7, "#1d6b45", 1), "".join(R(973 + i * 10, 196, 7, 5, "#10161d", 1) for i in range(5)), R(1012, 194, 12, 6, "#c3ccd6", 1))
    l(T(868, 201, "320°", 9, "#ff9a3d"), C(1027, 198, 1.800, "#3ddc84", 'class="h-led"'), C(1021, 198, 1.800, "#ff5c5c", 'class="h-led"'))
    a(box(r, 842, 222, 48, 28), "".join(R(898 + i * 22, 230, 19, 20, u(c), 2) + R(902 + i * 22, 235, 11, 5, "#fff", 1, 'opacity=".8"') for i, c in enumerate(("blue", "red", "lamp"))), R(972, 226, 44, 24, "#eef2f5", 2), "".join(R(975 + i * 13.500, 229 + j * 10, 11.500, 8, "#c3d3e2", 1) for i in range(3) for j in range(2)), box(r, 850, 257, 40, 21), R(904, 260, 60, 18, u("green"), 2))
    # hydrangea
    a(sh(1066, 24), "".join(P(f"M1062 244q{d*12} -26 {d*24} -22q-2 18 -{0 if d>0 else 0}{d*24} 22z", u("leaf2")) for d in (-1, 1)), "".join(C(1062 + x + dx, 206 + y + dy, 5, c) for x, y, c in ((-15, 8, "#7f9cf0"), (13, 4, "#a48be8"), (-1, -12, "#6c8fee")) for dx, dy in ((0, 0), (-7, -3), (6, -5), (-4, 6), (5, 5), (0, -9), (-10, 4), (10, 2))), pot(r, 1062, 40, 34))


def svg(r, body, lit):
    defs = "".join(f'<linearGradient id="{r.p}-{k}" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="{c[0]}"/><stop offset="1" stop-color="{c[1]}"/></linearGradient>' for k, c in GRAD.items() if f"{r.p}-{k})" in body)
    if f"{r.p}-glow)" in body: defs += f'<radialGradient id="{r.p}-glow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>'
    if lit: defs, body = defs.replace(f'id="{r.p}-', f'id="{r.p}l-'), body.replace(f"url(#{r.p}-", f"url(#{r.p}l-").replace(f'id="{r.p}-tv"', f'id="{r.p}l-tv"')
    out = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1092 280" aria-hidden="true" class="h-art{" h-lit" if lit else ""}"><defs>{defs}</defs>{body}</svg>'
    return out.replace(" />", "/>").replace('" >', '">')


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, draw in dict(attic=attic, upstairs=upstairs, living=living, kitchen=kitchen, cellar=cellar, workshop=workshop).items():
        room = Room(name)
        draw(room)
        for suffix, parts in (("", room.art), ("-lit", room.lit)):
            (OUT / f"{name}{suffix}.svg").write_text(svg(room, "".join(parts), bool(suffix)) + "\n", encoding="utf-8")
    print(f"rooms written to {OUT}")
