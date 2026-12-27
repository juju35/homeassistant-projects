"""The owner's green car, the same everywhere on the site: the garage of the house (house.py, so the banner too) and the
road of the « car » category (scenes.py). Seen from the side, nose to the right: x from 53 to 489, wheels on y = 288.
"""
PAINT = ("#56cf76", "#2ab65b", "#098343")  # top, middle (48 %), bottom of the body
RIM = ("#bccad4", "#627281")
GROUND, LEFT = 288, 53


def car(paint, rim):
    """The car and, apart, its lamps (they stay bright at night); `paint` and `rim` are the fills of the two gradients."""
    p = lambda d, f: f'<path d="{d}" fill="{f}"/>'
    s = lambda d, c, w: f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    wheel = '<circle r="40" fill="#192230"/><circle r="34" fill="none" stroke="#394653"/>' + f'<circle r="29" fill="{rim}"/><g fill="#394957">'
    wheel += "".join(f'<path d="M-3 -5L-7 -23Q0 -25 7 -23L3 -5Z" transform="rotate({a})"/>' for a in range(0, 360, 60)) + '</g><circle r="6.5" fill="#e0e8ee"/>'
    body = (
        s("M156 118L139 85", "#162740", 2.6)
        + p("M55 227H489L487 253Q487 263 475 263H68Q54 260 54 246Z", "#14253e")
        + p("M53 241V216Q53 211 61 207L64 185Q67 174 97 147L128 123L108 124Q104 120 121 118Q173 110 259 113C305 113 318 127 371 161Q426 166 457 178Q474 184 483 202Q489 212 489 226V245H53Z", paint)
        + p("M107 123Q147 113 249 115C302 115 308 123 371 161L350 160Q310 128 275 127Q222 123 144 128L112 151H92L127 123Z", "#142640")
        + p("M124 158L149 132Q154 128 166 128L223 127L227 161ZM235 127L270 128Q301 129 344 163L240 161Z", "#152840")
        + p("M153 156L173 130H186L166 156ZM264 159L285 132L295 135L277 159Z", "#536477")
        + p("M156 245L181 232H336L354 245Z", "#108046")
        + s("M78 172Q116 168 232 171L356 174Q426 176 461 188", "#8be49c", 2.6)
        + s("M228 127L235 168Q240 191 238 245M123 160Q114 176 120 193M358 166Q369 184 360 245", "#0a7145", 2)
        + p("M321 164Q321 149 329 149H337Q349 150 351 165Z", "#13623e")
        + s("M247 183H269", "#d0f7d8", 5)
        + p("M476 218H489V239H476Q472 239 472 235V222Q472 218 476 218Z", "#14253e")
        + '<rect x="477" y="222" width="6" height="13" rx="3" fill="#dae8eb"/>'
        + p("M65 248a50 50 0 0 1 100 0M365 248a50 50 0 0 1 100 0", "#0b182a")
        + "".join(f'<g transform="translate({x} 248)">{wheel}</g>' for x in (115, 415))
    )
    lamps = (
        p("M61 187Q66 174 76 174H87L81 184Q79 188 73 188H61ZM76 170L91 154H100L87 170Z", "#e74527")
        + p("M455 183Q474 188 483 205L469 203Q463 202 455 183Z", "#fff5ce")
    )
    return body, lamps


def place(x, ground, k, c):
    """`c` at the scale `k`, its rear bumper at x and its wheels on y = ground."""
    return f'<g transform="translate({x - LEFT * k:.1f} {ground - GROUND * k:.1f}) scale({f"{k:g}".lstrip("0")})">{c}</g>'
