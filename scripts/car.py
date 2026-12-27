"""The owner's green car, the same everywhere on the site: the garage of the house (house.py, so the banner too) and the
road of the « car » category (scenes.py). Seen from the side, nose to the right: x from 53 to 490, wheels on y = 288.
In the drawings below, « @ » stands for the prefix of the ids, so that each picture has its own.
"""
GROUND, LEFT = 288, 53
DEFS = (
    '<linearGradient id="@green" x2="0" y2="1"><stop stop-color="#6cd756"/><stop offset=".29" stop-color="#139044"/><stop offset=".43" stop-color="#21a842"/><stop offset=".51" stop-color="#56cd51"/><stop offset=".6" stop-color="#18af41"/><stop offset="1" stop-color="#04723e"/></linearGradient>'
    '<linearGradient id="@window" x2=".3" y2="1"><stop stop-color="#112039"/><stop offset="1" stop-color="#28465b"/></linearGradient>'
    '<linearGradient id="@metal" x2=".4" y2="1"><stop stop-color="#f6f9fa"/><stop offset=".55" stop-color="#95a7b0"/><stop offset="1" stop-color="#d5dde1"/></linearGradient>'
    '<clipPath id="@cut"><path d="M 138 84 L 139 84 156 114 Q 217 111 269 113 C 304 114 313 126 369 158 L 374 159 376 161 Q 413 165 447 173 Q 468 177 476 190 L 485 202 488 213 487 218 Q 491 228 485 244 L 487 251 490 256 490 258 467 263 454 261 C 449 277 434 288 415 288 Q 392 288 382 273 L 369 269 366 265 338 265 333 266 185 265 162 265 159 270 146 274 Q 134 288 115 288 C 95 288 81 276 76 255 L 69 254 Q 56 246 54 239 L 52.5 213 62 206 63 187 61 186 63 181 72 170 82 156 94 147 99 147 114 132 127 123 108 125 Q 102 121 132 117 L 154 114 Z"/></clipPath>'
)
BODY = (
    '<path d="M50 80H491V290H50Z" fill="#0c1726"/>'
    '<path d="M50 80H491V259L360 256 193 253 54 262Z" fill="url(#@green)"/>'
    '<path d="M136 83L155 117H159L139 83Z" fill="#112334"/>'
    '<path d="M103 124Q159 113 273 117Q296 117 318 130L369 162 356 163Q307 132 292 130L151 126 116 156 90 154 126 124Z" fill="#112134"/>'
    '<path d="M105 121Q171 111 272 114Q300 114 319 128L371 160" fill="none" stroke="#a2e779" stroke-width="2"/>'
    '<path d="M98 148L124 126 146 124 117 149Z" fill="#24434c"/>'
    '<path d="M124 159L126 153 148 128Q152 123 161 123L266 122Q289 122 306 132L355 164 331 166Z" fill="url(#@window)" stroke="#0c1828" stroke-width="2"/>'
    '<path d="M126 157L148 130 150 158ZM212 123H240L247 162H218Z" fill="#172238"/>'
    '<path d="M159 157L178 134H193L177 158ZM264 160L284 132 296 135 276 161Z" fill="#668291" opacity=".43"/>'
    '<path d="M120 159L333 166" stroke="#91d587" fill="none"/>'
    '<path d="M79 171Q147 168 160 178L182 194Q186 186 203 188L365 195Q421 174 468 203Q452 183 422 181L327 176 115 170Z" fill="#a3e672" opacity=".5"/>'
    '<path d="M75 171Q122 170 142 175M367 178Q445 180 456 192" fill="none" stroke="#cdf5ac" stroke-width="2"/>'
    '<path d="M64 217Q97 175 148 202L161 221 160 253H64ZM364 219Q400 174 450 203L468 226V255H364Z" fill="#108643"/>'
    '<path d="M124 153Q113 175 121 195M224 121L234 166Q241 195 238 249M354 164Q375 178 357 256" fill="none" stroke="#115335" stroke-width="1.25"/>'
    '<path d="M164 255L197 245 335 248 360 254 367 264H161Z" fill="#1c2a39"/>'
    '<path d="M174 255L196 249 336 252 352 256Z" fill="#455166"/>'
    '<path d="M61 253V240A54 54 0 0 1 169 245V267H61ZM361 264V245A54 54 0 0 1 469 245V264Z" fill="#1d2735"/>'
    '<path d="M66 261V248A49 49 0 0 1 164 248V270H66ZM366 264V248A49 49 0 0 1 464 248V264Z" fill="#0d1523"/>'
    '<path d="M167 236Q161 194 117 193M365 224Q386 178 450 198" fill="none" stroke="#75ce6d" stroke-width="1.5"/>'
    '<path d="M61 188L61 179 93 147H104L86 165 73 187Z" fill="#151d2b"/>'
    '<path d="M458 181Q476 187 482 201L467 198Z" fill="#152234"/>'
    '<path d="M475 217H492V246L475 243Z" fill="#122230"/>'
    '<path d="M478 241V224H484V233" fill="none" stroke="#f3faff" stroke-width="2"/>'
    '<path d="M464 260L472 251H490V261Z" fill="#364451"/>'
    '<path d="M241 182Q255 175 271 183L267 187H246Z" fill="#0b6335"/>'
    '<path d="M247 182H265" stroke="#71cd6e" stroke-width="3" stroke-linecap="round"/>'
    '<path d="M316 167L326 158Q317 145 330 147Q344 149 345 160L361 164 359 169 334 166Z" fill="#102130"/>'
    '<path d="M323 154Q326 143 341 155Z" fill="url(#@metal)"/>'
)
LAMPS = (
    '<path d="M63 183L69 175 76 175 71 183ZM75 169L93 150H99L81 169Z" fill="#ef3a32"/>'
    '<path d="M462 184L476 191 481 198 470 195Z" fill="#fff5cf"/>'
)
TYRE = (
    '<circle r="40" fill="#121c2c"/>'
    '<circle r="36" fill="none" stroke="#293447"/>'
    '<circle r="31" fill="#354153"/>'
    '<circle r="29" fill="#101825" stroke="url(#@metal)" stroke-width="2"/>'
)
SPOKE = '<path d="M-1 -29H1L2 -18H-2Z" fill="url(#@metal)"'
HUB = (
    '<circle r="19" fill="url(#@metal)" stroke="#404e5b"/>'
    '<circle r="11" fill="#172333"/>'
    '<circle r="8" fill="#a2afb7"/>'
    '<circle r="5" fill="#132030"/>'
    '<path d="M0 -4L2 0 0 4 -2 0Z" fill="none" stroke="#fff"/>'
)


def car(prefix):
    """The car and, apart, its lamps (they stay bright at night)."""
    wheel = TYRE + "".join(f'{SPOKE} transform="rotate({i * 22.5:g})"/>' for i in range(16)) + HUB
    wheels = "".join(f'<g transform="translate({x} 248)">{wheel}</g>' for x in (115, 415))
    body = f'<defs>{DEFS}</defs><g clip-path="url(#@cut)">{BODY}{wheels}</g>'
    return body.replace("@", prefix), LAMPS


def place(x, ground, k, c):
    """`c` at the scale `k`, its rear bumper at x and its wheels on y = ground."""
    return f'<g transform="translate({x - LEFT * k:.1f} {ground - GROUND * k:.1f}) scale({f"{k:g}".lstrip("0")})">{c}</g>'
