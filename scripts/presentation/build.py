"""Draws the three presentation pictures of public/presentation/ (overview, integrations, cards), in the site's look,
for posts on forums: python3 scripts/presentation/build.py [chromium-path]. Needs PyYAML, Playwright and npm ci."""
import yaml,re,base64,pathlib,tempfile,urllib.request,sys
REPO=pathlib.Path(__file__).resolve().parents[2]
TMP=pathlib.Path(tempfile.mkdtemp())
OUT=REPO/'public/presentation'
d=yaml.safe_load(open(REPO/'src/data/projects.yaml'))
P={p['slug']:p for p in d['projects']}
from collections import Counter
cnt=Counter(p['category'] for p in d['projects']); kinds=Counter(p['kind'] for p in d['projects'])
mdi=open(REPO/'node_modules/@mdi/js/mdi.js').read()
def icon(n):
    m=re.search(r'var '+n+r' = "([^"]+)"',mdi); return m.group(1)
PL={'climate':(1,'grass',1000),'energy':(1,'grass',842),'home':(1,'grass',850),'outdoor':(1,'grass',976),'security':(1,'tile',928),'appliances':(0,'tile',836),'network':(0,'wood',1000),'servers':(0,'dark',869),'car':(1,'road',945),'family':(1,'road',797),'everyday':(1,'road',770),'maintenance':(0,'wood',780),'themes':(0,'wood',950)}
EX={'climate':'Weather Plus · Smart Comfort · Heating','energy':'Energy Hub · ZLinky · Solar Forecast','home':'House · House Rules · Room Cards','outdoor':'Pool · Mower · Chicken Coop','security':'Alarm · Security Panel · Smart Lock','appliances':'Smart Appliance · Vacuum · 3D Printer','network':'Network Panel · Zigbee · VPN','servers':'Homelab Panel · Proxmox · Docker','car':'Vehicle · EV Charger · Train Board','family':'Family Panel · School Canteen · Pronote','everyday':'Calendar · Meal · Parcel','maintenance':'System Hub · Starter · Maintenance','themes':'Seasons · Christmas · Liquid Glass'}
def uri(p,mime): return f"data:{mime};base64,"+base64.b64encode(open(p,'rb').read()).decode()
CSS=open(pathlib.Path(__file__).with_name('style.css')).read()
RAW='https://raw.githubusercontent.com/juju35/{}/main/{}'
def fetch(repo,path,name):
    f=TMP/name
    if not f.exists(): urllib.request.urlretrieve(RAW.format(repo,path),f)
    return f
ICON={'ha-smart-comfort':'smart_comfort','ha-system-hub':'system_hub','ha-energy-hub':'energy_hub','ha-notify-hub':'notify_hub','ha-house-rules':'house_rules','ha-starter':'starter'}
def ico(s): return fetch(s,f'custom_components/{ICON[s]}/brand/icon.png',f'icon-{s}.png')
def hero(s): return fetch(s,'screenshots/'+P[s]['hero']['src'],f'hero-{s}.png')
def page(body,w=1200): return f"<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body style='width:{w}px'>{body}</body></html>"
def scene(cat,title='',sub='',h=90):
    out,ground,focus=PL[cat]; c=[x for x in d['categories'] if x['id']==cat][0]
    svg=uri(REPO/f'public/scenes/{cat}-light.svg','image/svg+xml')
    return f"""<div class='illus {'outdoor' if out else 'room'}' style='--c:{c['accent']};--focus:{focus}px'>
<div class='illus-art' style="background-image:url('{svg}')"></div><div class='ground ground-{ground}'></div>
<div class='illus-row'><span class='pastille'><svg viewBox='0 0 24 24'><path d='{icon(c['icon'])}'/></svg></span><div class='titles'><div class='t'>{title}</div>{f"<div class='s'>{sub}</div>" if sub else ''}</div></div></div>"""
# ---------- image 1
tiles=''.join(f"<div class='tile'>{scene(c['id'])}<div class='body'><div class='bt'>{c['label']}<span class='n'>{cnt[c['id']]}</span></div><div class='ex'>{EX[c['id']]}</div></div></div>" for c in d['categories'])
tot=len(d['projects'])
img1=page(f"""<div class='wrap'>
<div class='kicker'>juju35 · Home Assistant projects</div>
<h1>{tot} open source projects, in {len(d['categories'])} categories</h1>
<div class='stats'><span><b>{kinds['card']}</b> cards</span><span><b>{kinds['integration']}</b> integrations</span><span><b>{kinds['theme']}</b> themes</span></div>
<div class='grid3'>{tiles}<div class='tile info'><div class='infol'>
<div>One-click install from the Marketplace</div><div>Light and dark themes</div><div>Visual editor, 20+ languages</div><div>MIT licence</div></div></div><div class='tile info'><div class='infol'><div class='url'>juju35.github.io/<br>homeassistant-projects</div><div class='small'>Docs, screenshots and changelog of every project</div></div></div></div></div>""")
# ---------- image 2
INT=[('ha-smart-comfort','Smart Comfort','One notification per problem, not one per threshold crossing',['Quiet hours and presence','Drives AC, fans, purifiers, lights','Finds rooms and sensors itself']),
('ha-system-hub','System Hub','A health score out of 100 for your instance',['Backups, database, silent devices','Security checks','Reloads crashed integrations']),
('ha-energy-hub','Energy Hub','Electricity, water, gas and solar panels: what it costs and why',['With or without solar panels','Budget and contracts','Production losses explained']),
('ha-notify-hub','Notify Hub','Who gets each notification, on which phone, and when',['Quiet hours per person','Digests of low priority','Critical alerts escalated']),
('ha-house-rules','House Rules','The small reflexes of the home as ready-made rules',['A wizard for 19 kinds of rules','Lights as if someone were home','A journal of what each rule did'])]
rows=''.join(f"""<div class='irow'><img class='ico' src='{uri(ico(s),"image/png")}'><div class='itext'><div class='iname'>{n}</div><div class='iline'>{l}</div><div class='chips'>{''.join(f"<span class='chip'>{c}</span>" for c in ch)}</div></div></div>""" for s,n,l,ch in INT)
img2=page(f"""<div class='wrap'><div class='kicker'>Integrations with their own sidebar panel</div><h1>Five integrations to look after the home</h1>
<div class='ilist'>{rows}</div>
<div class='foot'><img class='ico sm' src='{uri(ico("ha-starter"),"image/png")}'><div><b>New here?</b> Starter looks at your devices, recommends the projects that fit them, installs them and builds a first dashboard.</div></div></div>""")
# ---------- image 3
COLS=[[('ha-ev-charger-card','EV Charger'),('ha-water-heater-card','Water Heater')],[('ha-smart-appliance-card','Smart Appliance'),('ha-train-board-card','Train Board')],[('ha-cover-card','Cover'),('ha-chicken-coop-card','Chicken Coop')]]
cols=''.join("<div class='col'>"+''.join(f"<figure><img src='{uri(hero(s),'image/png')}'><figcaption>{n}</figcaption></figure>" for s,n in col)+"</div>" for col in COLS)
img3=page(f"""<div class='wrap'><div class='kicker'>Cards</div><h1>Cards whose picture follows the device</h1>
<div class='sub2'>Each card has an illustrated header that changes with the state: the car charging, the dishwasher running, the shutter closing.</div>
<div class='cols'>{cols}</div>
<div class='foot plain'>Several brands per card · light and dark themes · visual editor</div></div>""")
NAMES=['overview','integrations','cards']
for n,h in zip(NAMES,[img1,img2,img3]): (TMP/f'{n}.html').write_text(h)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':sys.argv[1]} if len(sys.argv)>1 else {}))
    pg=b.new_page(viewport={'width':1200,'height':800},device_scale_factor=2)
    for n in NAMES:
        pg.goto((TMP/f'{n}.html').as_uri()); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT/f'{n}.png'),full_page=True)
    b.close()
