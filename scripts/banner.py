#!/usr/bin/env python3
"""The juju35 banner, written to public/banner/: the site's house, cut in half, beside the name; by day and by night.

    npm ci && npm i --no-save @fontsource/sora && pip install fonttools
    git clone --depth 1 https://github.com/juju35/ha-seasons ../ha-seasons
    python3 scripts/banner.py ../ha-seasons

site-*    top of every page (src/components/Banner.astro)
readme-*  the README of juju35/juju35, which shows them from the site's address
phone-*   both, on phones

The rooms are the ones of the home page (src/assets/house/, drawn by scripts/house.py), the trees, the dog, the sun and
the moon those of juju35/ha-seasons. The lettering is traced, so the pictures need no font. Edit this file and run it,
never the SVGs.
"""
import math
import random
import re
import sys
from pathlib import Path

if len(sys.argv) != 2 or not (Path(sys.argv[1]) / "scripts" / "scenery.py").exists():
    sys.exit(__doc__)
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(sys.argv[1]).resolve() / "scripts"))
import houses as H  # noqa: E402
import scenery as SC  # noqa: E402
from fontTools.pens.svgPathPen import SVGPathPen  # noqa: E402
from fontTools.pens.transformPen import TransformPen  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RA = ROOT / "src" / "assets" / "house"
F = ROOT / "node_modules" / "@fontsource"
OUT = ROOT / "public" / "banner"

fonts = {}
def font(k):
  if k not in fonts:
    n,w=k;fonts[k]=TTFont(F/n/'files'/f'{n}-latin-{w}-normal.woff')
  return fonts[k]
def text(s,x,y,size,k=('sora',700),anchor='start',track=0):
  f=font(k);gs=f.getGlyphSet();cm=f.getBestCmap();e=size/f['head'].unitsPerEm
  adv=[gs[cm[ord(c)]].width*e+track for c in s];w=sum(adv)-track
  x-= w/2 if anchor=='middle' else w if anchor=='end' else 0;out=[]
  for c,a in zip(s,adv):
    p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'));gs[cm[ord(c)]].draw(TransformPen(p,(e,0,0,-e,x,y)));out.append((p.getCommands(),x,a));x+=a
  return out,w
def T(s,x,y,size,fill,k=('sora',700),anchor='start',track=0,extra=''):
  return f'<path d="{"".join(d for d,_,_ in text(s,x,y,size,k,anchor,track)[0])}" fill="{fill}" {extra}/>'
def mix(a,b,t):
  A=[int(a[i:i+2],16) for i in(1,3,5)];B=[int(b[i:i+2],16) for i in(1,3,5)];return '#'+''.join(f'{round(x+(y-x)*t):02x}' for x,y in zip(A,B))
def R(x,y,w,h,f,r=0,e=''):return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{f}"'+(f' rx="{r}"' if r else '')+f' {e}/>'
def P(d,f='none',e=''):return f'<path d="{d}" fill="{f}" {e}/>'
def lg(i,a,b,x2=0,y2=1,mid=''):return f'<linearGradient id="{i}" x2="{x2}" y2="{y2}"><stop stop-color="{a}"/>{mid}<stop offset="1" stop-color="{b}"/></linearGradient>'
def logo(x,y,s):return f'<g transform="translate({x} {y}) scale({s*4.1667:.3f}) translate(0 -.308)">'+'''<path d="M12 3.5 21 13.5V17L12.95 22.5V23.687H10.7L5 20.5 3.5 18V15z" fill="#fff"/><path fill="#03bcff" d="M22.939 10.627 13.061.749a1.505 1.505 0 0 0-2.121 0l-9.879 9.878C.478 11.21 0 12.363 0 13.187v9c0 .826.675 1.5 1.5 1.5h9.227l-4.063-4.062a2.034 2.034 0 0 1-.664.113c-1.13 0-2.05-.92-2.05-2.05s.92-2.05 2.05-2.05 2.05.92 2.05 2.05c0 .233-.041.456-.113.665l3.163 3.163V9.928a2.05 2.05 0 0 1-1.15-1.84c0-1.13.92-2.05 2.05-2.05s2.05.92 2.05 2.05a2.05 2.05 0 0 1-1.15 1.84v8.127l3.146-3.146A2.051 2.051 0 0 1 18 12.239c1.13 0 2.05.92 2.05 2.05s-.92 2.05-2.05 2.05c-.25 0-.488-.047-.709-.13L12.9 20.602v3.088h9.6c.825 0 1.5-.675 1.5-1.5v-9c0-.825-.477-1.977-1.061-2.561z"/>'''+'</g>'
def sun(x,y,s,dark):
  if dark:return f'<g transform="translate({x} {y}) scale({s})">{SC.moon(0,0,30,"#f7eccb","#f7eccb")}</g>'
  return f'<radialGradient id="sg"><stop stop-color="#fff3c0" stop-opacity=".85"/><stop offset=".3" stop-color="#ffe28a" stop-opacity=".45"/><stop offset=".6" stop-color="#ffe9b0" stop-opacity=".15"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient><radialGradient id="so" cx=".38" cy=".35"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#ffc83c"/></radialGradient><g transform="translate({x} {y}) scale({s})"><circle r="110" fill="url(#sg)"/><circle r="28" fill="url(#so)"/></g>'
def stars(W,H,n,seed):
  r=random.Random(seed);return ''.join(f'<circle cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,H):.0f}" r="{r.choice([.8,1.1,1.5])}" fill="#fff" opacity="{r.uniform(.4,.95):.2f}"{" class=tw style=animation-delay:-%.1fs"%r.uniform(0,5) if r.random()<.25 else ""}/>' for _ in range(n)).replace('class=tw','class="tw"').replace('style=animation-delay:','style="animation-delay:').replace('s/>','s"/>')
CSS = '''.tw{animation:tw 5s ease-in-out infinite}.dr{animation:dr 40s ease-in-out infinite alternate}.dr2{animation:dr 55s ease-in-out infinite alternate-reverse}
@keyframes tw{50%{opacity:.25}}@keyframes dr{to{transform:translateX(46px)}}@keyframes sp{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}'''
def svg(W,Ht,body,r=22):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{Ht}" viewBox="0 0 {W} {Ht}" role="img" aria-label="juju35, Home Assistant projects"><style>{CSS}</style><clipPath id="all"><rect width="{W}" height="{Ht}" rx="{r}"/></clipPath><g clip-path="url(#all)">{body}</g></svg>'
def cloud(x,y,s,dark,c='dr'):
  f,g=('#33457a','#28376a') if dark else ('#ffffff','#dcebf8')
  return f'<g transform="translate({x} {y}) scale({s})"><g class="{c}">'+P('M8 44a19 19 0 0 1 5 -37a29 29 0 0 1 53 -9a24 24 0 0 1 39 13a17 17 0 0 1 6 33z',f)+P('M8 44a19 19 0 0 1 -13 -23q8 12 25 9q14 11 32 3q18 8 34 1q14 4 38 -9a17 17 0 0 1 -13 19z',g)+'</g></g>'
def hills(W,G,dark,ph=0):
  c=['#2a4273','#203863','#183253'] if dark else ['#b9dcf0','#9fd0b4','#7fc07d'];o=''
  for k,(h,l) in enumerate(((92,520),(62,410),(34,330))):
    d=f'M0 {G}V{G-h}';x=0;s=1
    while x<W:d+=f'q{l/4} {-26*s} {l/2} 0';x+=l/2;s=-s
    o+=P(d+f'V{G}z',c[k])
  return o


def inner(n):
  s=(RA/f'{n}.svg').read_text();return s[s.index('>')+1:s.rindex('</svg>')]
def room_css(dark):
  sky,h1,h2=('#14224a','#1f4040','#173230') if dark else ('#aedafe','#8ccf6b','#5ba83f')
  return f'''text{{font-family:Roboto,Arial,sans-serif}}.{'h-day' if dark else 'h-night'}{{display:none}}.h-glow{{opacity:{1 if dark else .25}}}.h-wall{{fill:{'#3a5080' if dark else '#40597c'}}}.h-sky{{fill:{sky}}}.h-hill{{fill:{h1}}}.h-hill2{{fill:{h2}}}.h-heat{{animation:hh 2.4s ease-in-out infinite}}.h-led{{animation:tw 1.6s infinite}}.h-spin{{animation:sp 2.5s linear infinite;transform-origin:0 0}}.h-robot{{animation:hr 11s ease-in-out infinite}}.h-shutter{{animation:hs 14s ease-in-out infinite}}.h-head{{animation:hd 2.2s ease-in-out infinite alternate}}.smk circle{{animation:sm 5s ease-out infinite}}.smk circle+circle{{animation-delay:-1.7s}}.smk circle+circle+circle{{animation-delay:-3.3s}}@keyframes hh{{0%,100%{{opacity:.35}}}}@keyframes hr{{0%,12%,100%{{transform:none}}50%,62%{{transform:translateX(-150px)}}}}@keyframes hs{{0%,25%,100%{{transform:none}}50%,75%{{transform:translateY(-82px)}}}}@keyframes hd{{to{{transform:translateX(14px)}}}}@keyframes sm{{0%{{transform:translateY(14px);opacity:0}}30%{{opacity:.6}}100%{{transform:translateY(-22px);opacity:0}}}}'''
def cut_house(dark):
  c=lambda a,b:b if dark else a
  out,slab,r1,r2=c('#40597c','#3a5080'),c('#c98a4c','#a06c3a'),c('#f0531f','#b83c14'),c('#c93a10','#8a2708')
  pat='opacity="'+('.045' if dark else '.32')+'"'
  S=.4;w=437;h=112;t=9;b=12
  o='<defs>'+f'<pattern id="pu" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.3" fill="#fff" {pat}/></pattern><pattern id="pl" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0h9v18h-9z" fill="#fff" {pat}/></pattern><pattern id="pk" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0h18v1h-17v17h-1z" fill="#fff" {pat}/></pattern><pattern id="pa" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 0h1v26h-1z" fill="#784614" opacity=".2"/></pattern>'
  o+='<pattern id="ti" width="17" height="13" patternUnits="userSpaceOnUse"><path d="M0 0v3.500a8.500 7.500 0 0 0 17 0V0M-8.500 6.500v3.500a8.500 7.500 0 0 0 17 0v-3.500M8.500 6.500v3.500a8.500 7.500 0 0 0 17 0v-3.500" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.2"/></pattern><pattern id="bk" width="13" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h13M0 5h13M4 0v5M10 5v5" stroke="#fff" stroke-opacity=".25"/></pattern>'.replace('.500','.5')+lg('br','#c8674a','#8f3d27',1,0)
  o+=f'<clipPath id="ru"><rect x="{b}" y="0" width="{w}" height="{h}"/></clipPath>'
  # heights, from the ground up: living, upstairs, attic under the gable
  y1=-t-h;y2=y1-t-h;yr=y2-t;W=w+2*b;mid=W/2;ov=34;rh=136
  tri=f'M{mid} {yr-rh+27}L{W+ov-62} {yr}H{62-ov}z'
  o+=f'<clipPath id="gb"><path d="{tri}"/></clipPath></defs>'
  o+=f'<ellipse cx="{W*.75}" cy="4" rx="{W*.86}" ry="13" fill="#0b2239" opacity=".17"/>'
  def slabr(x,y,ww):return R(x,y,ww,t,slab)+R(x,y,ww,2,'#fff',0,'opacity=".25"')+R(x,y+t-2,ww,2,'#000',0,'opacity=".18"')
  # the garage wing: the right part of the kitchen floor
  gx=W;gw=236;gh=112
  o+=R(gx,-t-gh-t,gw,gh+2*t,out)+f'<svg x="{gx}" y="{-t-gh}" width="{gw-b}" height="{gh}" viewBox="622 0 470 280" preserveAspectRatio="xMidYMax slice">'+R(500,0,600,280,c('#dcefe6','#23514c'))+f'<g transform="scale(2.5)">{R(200,0,240,112,"url(#pk)")}</g>'+f'<g opacity="{c(1,.93)}">{inner("kitchen")}</g>'+inner('kitchen-lit')+'</svg>'
  o+=slabr(gx,-t,gw)+slabr(gx,-2*t-gh,gw+8)
  gy=-2*t-gh;o+=P(f'M{gx} {gy-46}L{gx+gw+24} {gy}H{gx}z',r1)+P(f'M{gx} {gy-46}L{gx+gw+24} {gy}H{gx}z','url(#ti)')+P(f'M{gx} {gy-32}L{gx+gw-28} {gy}H{gx}z',r2)
  # the house
  o+=R(0,y2-t,W,-(y2-t),out)
  for n,y,bg,pt in(('upstairs',y2,c('#d9e6f7','#32457a'),'pu'),('living',y1,c('#f6e6d8','#573a4c'),'pl')):
    o+=f'<g transform="translate(0 {y})" clip-path="url(#ru)">'+R(b,0,w,h,bg)+R(b,0,w,h,f'url(#{pt})')+f'<g transform="translate({b} 0) scale({w/1092:.4f})"><g opacity="{c(1,.93)}">{inner(n)}</g>{inner(n+"-lit")}</g></g>'
  o+=slabr(0,-t,W)+slabr(b,y1-t,w)
  # chimney, roof, attic
  cx=mid+118
  o+=f'<g class="smk" fill="{c("#ffffff","#8fa3cf")}">'+''.join(f'<circle cx="{cx+17+k*4}" cy="{yr-rh-10-k*8}" r="{5+k*1.5}"/>' for k in range(3))+'</g>'
  o+=P(f'M{cx} {yr-rh+8}h34v92h-34z','url(#br)')+P(f'M{cx} {yr-rh+8}h34v92h-34z','url(#bk)')+R(cx-5,yr-rh+4,44,8,'#9aa6b2',2)+P(f'M{cx+3} {yr-rh+4}l1 -9h10l1 9zM{cx+19} {yr-rh+4}l1 -9h10l1 9z','#c8674a')
  g=f'M{mid} {yr-rh}L{W+ov} {yr}H{-ov}z';o+=P(g,r1)+P(g,'url(#ti)')+P(f'M{mid} {yr-rh+18}L{W+ov-42} {yr}H{42-ov}z',r2)
  o+=f'<g clip-path="url(#gb)">'+R(0,yr-rh,W,rh,c('#f3dfc3','#5a4335'))+R(0,yr-rh,W,rh,'url(#pa)')+f'<g transform="translate({mid-546*.335} {yr-280*.335}) scale(.335)"><g opacity="{c(1,.93)}">{inner("attic")}</g>{inner("attic-lit")}</g></g>'+P(tri,'none',f'stroke="{slab}" stroke-width="5" stroke-linejoin="round"')
  a=math.degrees(math.atan2(rh,W/2+ov));L=math.hypot(rh,W/2+ov)
  for f in(0,1):
    o+=f'<g transform="{f"translate({W} 0) scale(-1 1) " if f else ""}translate({-ov} {yr}) rotate({-a:.1f})">'+P(f'M50 -3H{124 if f else 200}','none','stroke="#66737f" stroke-width="3"')
    for i in range(4 if not f else 2):
      x=54+i*36;o+=R(x,-25,33,21,'#163a86',2,'stroke="#c3ccd6" stroke-width="1.3"')+P(f'M{x+8.2} -24v19M{x+16.500} -24v19M{x+24.7} -24v19M{x+1} -18h31M{x+1} -11h31','none','stroke="#7fa8f0" stroke-width=".7"')+P(f'M{x+3} -6l9 -17h5l-9 17z','#fff','opacity=".18"')
    o+='</g>'
  o+=slabr(-6,yr,W+12)
  return o
def banner(dark, kind):
  ph=kind=='phone';wide=kind=='site';dx,hx=(80,230) if wide else (0,0)
  W,Ht=(800,500) if ph else (1900 if wide else 1600,440);G=Ht-34
  o='<defs>'+(lg('sk','#0a1535','#2c4a86') if dark else lg('sk','#7cc4f9','#e2f3ff'))+lg('gr','#1f4a3c' if dark else '#b2e196','#12302c' if dark else '#a3d986')+'</defs>'+f'<style>{room_css(dark)}</style>'+R(0,0,W,Ht,'url(#sk)')
  if dark:o+=stars(W,G-90,100 if not ph else 60,4)
  o+=sun(*((706,82,1) if ph else (742+dx*1.7,92,1.2)),dark)
  o+=cloud(*((650,150,.6) if ph else (560+dx,28,.8)),dark)+cloud(*((20,186,.6) if ph else (1420+hx,84,.95)),dark,'dr2')
  o+=hills(W,G+6,dark)
  tr=lambda nme,x,k:H.art(nme,x,G+2,k,dark)
  o+=(tr('pine',62,.62)+tr('pine-left',752,.5)) if ph else (tr('pine',790+hx,.85)+tr('pine-left',1580+hx,.75))
  o+=P(f'M0 {Ht}V{G-3}Q{W*.3} {G-14} {W*.55} {G-3}T{W} {G-5}V{Ht}z','url(#gr)')
  o+=f'<g transform="translate({108 if ph else 842+hx} {G+4}) scale({.8 if ph else 1})">{cut_house(dark)}</g>'
  r=random.Random(8)
  for _ in range(120 if not ph else 60):
    x=r.uniform(0,W);y=r.uniform(G+14,Ht-1) if x>(100 if ph else 830+hx) else r.uniform(G+2,Ht-1);k=r.choice(['#ffffff','#ff8fb3','#ffd23f','#a78bfa',0,0,0])
    o+=P(f'M{x:.0f} {y:.0f}q-1 -8 -4 -11M{x:.0f} {y:.0f}q0 -9 1 -14M{x:.0f} {y:.0f}q1 -7 5 -10','none',f'stroke="{"#2c6b52" if dark else "#4a9a4a"}" stroke-width="1.6" stroke-linecap="round"')+(f'<circle cx="{x+1:.0f}" cy="{y-14:.0f}" r="2.8" fill="{mix(k,"#0d1b3e",.4) if dark else k}"/>' if k else '')
  if not ph:o+=H.art('retriever',806+hx,G+16,.42,dark)
  ink,sub=('#ffffff','#b9d3f5') if dark else ('#07256b','#24508f')
  if ph:o+=logo(40,24,.72)+T('juju35',126,88,78,ink,('sora',800),track=-2)+T('Home Assistant projects',44,146,27,sub,('sora',600))
  else:o+=logo(84+dx,104,1.22)+T('juju35',226+dx,218,140,ink,('sora',800),track=-4)+T('Home Assistant projects',88+dx,310,42,sub,('sora',600))
  # The ground bar of the illustrated headers (global.css, .ground-grass), about 9 px high at the size the banner is shown,
  # a little darker by day to stand out from the lawn
  bar=21 if ph else 15 if wide else 17;u=bar/9.5;a,b=(mix('#6bb548','#000000',.26),mix('#5aa53a','#000000',.26)) if dark else ('#5fae3d','#468f2b')
  o+=R(0,Ht,W,bar,b)+''.join(R(x,Ht,18*u,bar,a) for x in (k*36*u for k in range(int(W/(36*u))+1)))+R(0,Ht,W,1.6*u,'#000000',0,'opacity=".16"')
  return svg(W,Ht+bar,o,0 if wide else 22)

OUT.mkdir(parents=True, exist_ok=True)
for kind in ("site", "readme", "phone"):
    for dark in (False, True):
        s = re.sub(r"(\d\.\d\d)\d+", r"\1", banner(dark, kind))
        (OUT / f"{kind}-{'dark' if dark else 'light'}.svg").write_text(s + "\n")
