// The year on GitHub as a garden, for the README of juju35/juju35 (src/pages/garden/[name].svg.ts, redrawn at every
// deployment): a flower per week, the busier the week the taller it grows and the more it blooms; every month has its own
// species. Above, the stars received, added up week after week; under, rolling counters.
// draw({ days: [{date, n}], stars: [{date, total}], counters: [{label, value}], theme, phone, font, background, dog, moon })
// → an animated SVG that needs neither script nor network: GitHub shows it as a plain picture.
const MONTHS="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
// A species per month, January first: its colours (one per plant, in turn), its rows of petals from the back to the front
// [how many, length, half width, tip], its heart, its leaves
const SPECIES=[
  {hues:["#e9dff0","#c98fb8","#f3f0e2"],rows:[[5,52,25,"round"],[5,47,23,"round"]],heart:"stamens",leaf:"oval",veins:1},                                    // hellebore
  {hues:["#7d55dd","#a888ee","#f1ecff"],rows:[[3,54,22,"round"],[3,50,20,"round"]],heart:"saffron",leaf:"blade",veins:1},                                  // crocus
  {hues:["#ffd21f","#ffe773","#fff6d2"],rows:[[3,55,20,"point"],[3,53,19,"point"]],heart:"trumpet",leaf:"blade",veins:1},                                  // daffodil
  {hues:["#e0457f","#7e5bd6","#f6f1fb"],rows:[[8,52,17,"round"],[7,44,15,"round"]],heart:"poppy",leaf:"lobed",veins:1},                                    // anemone
  {hues:["#f08db8","#fbd3e2","#d94f86"],rows:[[9,55,21,"notch"],[9,47,19,"notch"],[8,38,16,"notch"],[7,29,13,"notch"],[6,19,9,"notch"]],heart:"gold",leaf:"lobed"}, // peony
  {hues:["#e83a28","#f0603a","#d92a2f"],rows:[[3,56,37,"crinkle"],[3,50,34,"crinkle"]],heart:"poppy",leaf:"lobed",veins:1},                                // poppy
  {hues:["#ffb910","#ffc93a","#f59a12"],rows:[[19,59,8,"point"],[19,52,7.5,"point"]],heart:"seeds",leaf:"oval"},                                           // sunflower
  {hues:["#ee4d5e","#f7862f","#d9429a"],rows:[[15,52,10,"round"],[14,43,9.5,"round"],[12,33,8.5,"round"],[10,23,7,"round"]],heart:"disc",leaf:"oval"},     // zinnia
  {hues:["#8d6be0","#b79af2","#6f86e6"],rows:[[30,53,3.8,"round"],[26,45,3.6,"round"]],heart:"disc",leaf:"blade"},                                        // aster
  {hues:["#f0702a","#f7a63c","#e2483c"],rows:[[15,55,11,"point"],[15,48,10.5,"point"],[13,39,9.5,"point"],[11,30,8.5,"point"],[9,21,7,"point"],[6,12,5,"point"]],heart:"",leaf:"lobed"},  // dahlia
  {hues:["#cf3f86","#e98ab8","#a93a9a"],rows:[[24,56,6,"round"],[22,49,6,"round"],[20,41,5.6,"round"],[16,32,5.4,"round"],[12,23,5,"round"],[8,13,4,"round"]],heart:"",leaf:"lobed"},     // chrysanthemum
  {hues:["#d3202f","#e2414a","#f2b9b4"],rows:[[6,62,19,"point"],[6,50,16,"point"],[5,34,12,"point"]],heart:"berries",leaf:"oval",veins:1,green:1},         // poinsettia
];
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,k)=>"#"+rgb(a).map((v,i)=>Math.round(v*k+rgb(b)[i]*(1-k)).toString(16).padStart(2,"0")).join("");
const f1=v=>+v.toFixed(1);
// Petals pointing up from the heart: length, half width, and the shape of the tip
const petal=(L,w,tip)=>tip==="point"?`M0 0C${f1(-w*.7)} ${f1(-L*.12)} ${f1(-w*1.25)} ${f1(-L*.52)} 0 ${-L}C${f1(w*1.25)} ${f1(-L*.52)} ${f1(w*.7)} ${f1(-L*.12)} 0 0z`
  :tip==="notch"?`M0 0C${f1(-w*.8)} ${f1(-L*.25)} ${f1(-w*1.3)} ${f1(-L*.8)} ${f1(-w*.45)} ${f1(-L*.98)}Q${f1(-w*.12)} ${f1(-L*1.02)} 0 ${f1(-L*.88)}Q${f1(w*.12)} ${f1(-L*1.02)} ${f1(w*.45)} ${f1(-L*.98)}C${f1(w*1.3)} ${f1(-L*.8)} ${f1(w*.8)} ${f1(-L*.25)} 0 0z`
  :tip==="crinkle"?`M0 0C${f1(-w*.9)} ${f1(-L*.2)} ${f1(-w*1.35)} ${f1(-L*.62)} ${f1(-w*1.05)} ${f1(-L*.84)}Q${f1(-w*.8)} ${f1(-L*1.02)} ${f1(-w*.52)} ${f1(-L*.95)}Q${f1(-w*.28)} ${f1(-L*1.08)} 0 ${-L}Q${f1(w*.28)} ${f1(-L*1.08)} ${f1(w*.52)} ${f1(-L*.95)}Q${f1(w*.8)} ${f1(-L*1.02)} ${f1(w*1.05)} ${f1(-L*.84)}C${f1(w*1.35)} ${f1(-L*.62)} ${f1(w*.9)} ${f1(-L*.2)} 0 0z`
  :`M0 0C${f1(-w*.75)} ${f1(-L*.2)} ${f1(-w*1.3)} ${f1(-L*.86)} 0 ${-L}C${f1(w*1.3)} ${f1(-L*.86)} ${f1(w*.75)} ${f1(-L*.2)} 0 0z`;
// A whole flower, seen a little from above: the near petals longer than the far ones, none quite like its neighbour
const bloom=(sp,hue,seed,dim)=>{let z=seed*7919+13;const rnd=()=>(z=(z*16807)%2147483647)/2147483647,j=k=>(rnd()-.5)*k,out=[],deep=mix(hue,"#3a0a28",.55),id=`f${seed}-`,shade=[mix(hue,"#ffffff",.82),hue,mix(hue,"#5a0f30",.86)];
  const defs=shade.map((c,i)=>`<linearGradient id="${id}${i}" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${dim(mix(c,deep,.5))}"/><stop offset=".45" stop-color="${dim(c)}"/><stop offset="1" stop-color="${dim(mix(c,"#ffffff",.68))}"/></linearGradient>`).join("");
  if(sp.green)out.push(Array.from({length:6},(_,i)=>`<path d="${petal(64+j(8),17,"point")}" fill="${dim(i%2?"#2f7a3a":"#3f9448")}" transform="rotate(${f1(i*60+32+j(10))})"/>`).join(""));
  else out.push(Array.from({length:6},(_,i)=>`<path d="${petal(34,8,"point")}" fill="${dim("#4a9440")}" transform="rotate(${f1(i*60+j(12))})"/>`).join(""));
  sp.rows.forEach(([n,len,hw,tip],q)=>{const turn=q*(180/n)+j(8);if(q)out.push(`<circle r="${f1(len*.8)}" fill="${dim(deep)}" opacity=".13"/>`);
    // From the far petals to the near ones
    Array.from({length:n},(_,i)=>i*360/n+turn+j(150/n)).sort((x,y)=>Math.cos(y*Math.PI/180)-Math.cos(x*Math.PI/180)).forEach(an=>{const near=-Math.cos(an*Math.PI/180),L=len*(1+near*.1)*(1+j(.09)),w=hw*(1+j(.16)),c=Math.floor(rnd()*2.6);
      const v=sp.veins?`<path d="${[-.6,-.2,.2,.6].map(u=>`M${f1(u*w*.2)} ${f1(-L*.2)}Q${f1(u*w*.9)} ${f1(-L*.55)} ${f1(u*w*.75)} ${f1(-L*(.86-Math.abs(u)*.12))}`).join("")}" fill="none" stroke="${dim(deep)}" stroke-width=".9" stroke-opacity=".22"/>`:"";
      out.push(`<g transform="rotate(${f1(an)})${sp.veins?` skewX(${f1(j(9))})`:""}"><path d="${petal(+L.toFixed(1),w,tip)}" fill="url(#${id}${c})" stroke="${dim(deep)}" stroke-width=".8" stroke-opacity=".38"/>${v}</g>`)})});
  if(sp.heart)out.push(`<g transform="translate(0 -2)">${HEARTS[sp.heart](dim)}</g>`);
  return{defs,g:`<g id="${id}">${out.join("")}</g>`}};
const HEARTS={
  saffron:c=>`<circle r="7" fill="${c("#fff3c0")}"/><path d="M0 2C-4 -8 -11 -14 -13 -21M0 2C0 -10 -1 -18 0 -26M0 2C4 -8 11 -14 13 -21" fill="none" stroke="${c("#ff8a1c")}" stroke-width="5" stroke-linecap="round"/>`,
  gold:c=>`${ring(14,8,c("#c98a10"),c("#ffdc5e"),2.2)}`,
  stamens:c=>`<circle r="8" fill="${c("#c9d84a")}"/>${ring(16,13,c("#7a5a10"),c("#ffd84a"),2.6)}${ring(9,8,c("#7a5a10"),c("#fff0a0"),2.2)}`,
  poppy:c=>`<circle r="17" fill="${c("#2a1626")}" opacity=".85"/>${ring(20,17,c("#120a14"),c("#4a3350"),2.6)}<circle r="8" fill="${c("#a8bf6a")}"/><path d="M-6 0h12M0 -6v12M-4 -4l8 8M4 -4l-8 8" stroke="${c("#5d7030")}" stroke-width="1.6"/>`,
  trumpet:c=>`<path d="M-19 0Q-21 -9 -14 -12Q-10 -20 0 -17Q10 -20 14 -12Q21 -9 19 0Q21 9 14 12Q10 20 0 17Q-10 20 -14 12Q-21 9 -19 0z" fill="${c("#ff9a14")}" stroke="${c("#c96a00")}" stroke-width="1.6"/><circle r="11" fill="${c("#d97700")}"/><circle r="7" fill="${c("#a85500")}"/>${ring(5,4.5,c("#ffe27a"),c("#ffe27a"),1.8)}`,
  seeds:c=>`<circle r="24" fill="${c("#5a3212")}"/><circle r="24" fill="none" stroke="${c("#8a5620")}" stroke-width="3"/>${spiral(58,2.9,1.5,[c("#a87030"),c("#7d4a1a"),c("#c98f45")])}<circle r="8" fill="${c("#6d7a2a")}" opacity=".7"/>`,
  disc:c=>`<circle r="13" fill="${c("#f0a812")}"/>${spiral(34,2.1,1.5,[c("#ffd84a"),c("#c97b00"),c("#ffe88a")])}`,
  berries:c=>[[0,-7],[-7,2],[7,2],[0,7],[-4,-3],[5,-4],[0,1]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${c(i%2?"#f6d23a":"#c8d44a")}" stroke="${c("#6f7d1c")}" stroke-width="1"/><circle cx="${x-1}" cy="${y-1.3}" r="1.3" fill="#fff" opacity=".7"/>`).join("")};
const ring=(n,r,line,dot,s)=>Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n,q=r*(i%2?1:.84);return`<path d="M0 0L${f1(q*Math.cos(a))} ${f1(q*Math.sin(a))}" stroke="${line}" stroke-width="1"/><circle cx="${f1(q*Math.cos(a))}" cy="${f1(q*Math.sin(a))}" r="${s}" fill="${dot}"/>`}).join("");
const spiral=(n,g,s,cs)=>Array.from({length:n},(_,i)=>{const a=i*2.39996,q=g*Math.sqrt(i);return`<circle cx="${f1(q*Math.cos(a))}" cy="${f1(q*Math.sin(a))}" r="${s}" fill="${cs[i%cs.length]}"/>`}).join("");
const LEAVES={oval:["M0 0C8 -26 38 -38 66 -32C56 -8 28 8 0 0z","M0 0C24 -8 46 -19 66 -32C56 -8 28 8 0 0z","M0 0Q34 -12 66 -32M16 -6Q18 -16 26 -22M30 -12Q34 -22 43 -29M20 -7Q30 -3 36 -3M36 -15Q46 -12 51 -14"],
  blade:["M0 0C10 -30 36 -58 72 -66C54 -40 34 -12 0 0z","M0 0C28 -22 50 -44 72 -66C54 -40 34 -12 0 0z","M0 0Q38 -28 72 -66M8 -8Q26 -30 50 -48"],
  lobed:["M0 0C4 -12 8 -18 16 -20C16 -28 24 -34 32 -32C36 -40 50 -44 66 -38C62 -30 60 -26 52 -24C54 -16 46 -10 38 -12C34 -4 26 0 20 -4C14 2 6 4 0 0z","M0 0C24 -12 44 -26 66 -38C62 -30 60 -26 52 -24C54 -16 46 -10 38 -12C34 -4 26 0 20 -4C14 2 6 4 0 0z","M0 0Q34 -18 66 -38M14 -8L18 -19M30 -17L34 -30M22 -12L30 -5M40 -23L50 -19"]};
export function draw({days,stars=[],counters,theme="light",phone=false,font="",background="",dog="",moon=""}){
  const dark=theme==="dark",dim=c=>dark?mix(c,"#141c3c",.74):c,W=phone?880:1720,H=phone?1010:860,G=phone?690:640,o=[],css=[];
  const ink=dark?"#fff":"#2b1d08",panel=dark?"#16244a":"#fffdf6",wood=dark?"#8a5f33":"#a8743f";
  // Weeks (Sunday first, as on GitHub) since the first active one, a year at most
  let weeks=[];for(const d of days){const w=new Date(d.date+"T00:00Z").getUTCDay();if(!weeks.length||w===0)weeks.push([]);weeks.at(-1)[w]=d}
  const sum=w=>w.reduce((s,d)=>s+(d?.n??0),0);weeks=weeks.slice(Math.max(0,weeks.findIndex(sum)));weeks=weeks.slice(-(phone?13:53));
  const some=days.map(d=>d.n).filter(Boolean).sort((a,b)=>a-b),q=[.25,.5,.75].map(k=>some[Math.floor(some.length*k)]??1),level=n=>n?1+q.filter(x=>n>x).length:0;
  const max=Math.max(...weeks.map(sum),1),n=weeks.length,side=phone?52:90,step=(W-2*side)/n,size=Math.min(phone?.84:1.3,Math.max(step/88,Math.min(.54,step/56))),X=i=>side+step*(i+.5),today=days.at(-1).date;
  o.push(`<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="22"/></clipPath><clipPath id="d"><rect width="34" height="50"/></clipPath><radialGradient id="e"><stop stop-color="#ffd94a"/><stop offset=".7" stop-color="#e79a12"/><stop offset="1" stop-color="#9c5c0a"/></radialGradient><radialGradient id="sg"><stop stop-color="#fff3c0" stop-opacity=".75"/><stop offset=".3" stop-color="#ffe28a" stop-opacity=".4"/><stop offset=".6" stop-color="#ffe9b0" stop-opacity=".12"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient><radialGradient id="so" cx=".38" cy=".35"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#ffc83c"/></radialGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="${dim("#8a5a36")}"/><stop offset="1" stop-color="${dim("#5e3b22")}"/></linearGradient></defs><g clip-path="url(#c)"><image width="${W}" height="${H}" href="${background}"/>`);
  if(dark)o.push(Array.from({length:60},(_,i)=>`<circle cx="${(i*397+90)%W}" cy="${(i*79)%(phone?290:215)+6}" r="${1+(i%3)*.6}" fill="#fff" opacity=".75"/>`).join(""));
  // The sun and the moon of ha-seasons (scripts/scenery.py, summer): a golden disc in its glow, a full moon with its seas
  if(dark)o.push(`<g transform="translate(122 108) scale(1.6)">${moon}</g>`);
  else o.push(`<g transform="translate(122 108) scale(1.8)"><circle r="110" fill="url(#sg)"/><circle r="27" fill="url(#so)"/></g>`);
  // Fence and bed
  const pale=dark?"#6d7ba3":"#ffffff",edge=dark?"#4a5782":"#cfd6dd";
  o.push(`<g fill="${pale}" stroke="${edge}" stroke-width="2"><path d="M-4 ${G-92}h${W+8}v12h-${W+8}zM-4 ${G-46}h${W+8}v12h-${W+8}z"/>${Array.from({length:Math.ceil(W/43)},(_,i)=>`<path d="M${i*43+8} ${G-14}v-92l11 -15l11 15v92z"/>`).join("")}</g>`);
  o.push(`<path d="M0 ${G+2}Q${W/4} ${G-26} ${W/2} ${G-16}T${W} ${G-4}V${G+36}H0z" fill="url(#b)"/>${Array.from({length:Math.ceil(W/16)},(_,i)=>`<ellipse cx="${(i*71)%W}" cy="${G+2+(i*13)%26}" rx="${3+i%4}" ry="2.4" fill="${i%2?dim("#a9764c"):dim("#4a2d18")}" opacity=".7"/>`).join("")}`);
  // Flowers: a plant per week; the busier the week, the taller it grows and the more it blooms (one to three flowers)
  const blooms=new Map(),flower=(m,k)=>{const key=m*3+k%3;if(!blooms.has(key))blooms.set(key,bloom(SPECIES[m],SPECIES[m].hues[k%3],key+1,dim));return`<use href="#f${key+1}-"/>`};
  weeks.forEach((w,i)=>{const v=sum(w),m=+w.find(Boolean).date.slice(5,7)-1,sp=SPECIES[m],k=v/max,h=v?120+(phone?190:215)*Math.sqrt(k):40,s=size*.86,a=[],R=q=>((i*7919+q*104729)%1000)/1000-.5,lean=R(1)*34;
    // A point of the main stem, u from the foot (0) to the flower (1)
    const at=u=>[lean*u*u,-h*u],stem=(d,w)=>`<path d="${d}" fill="none" stroke="${dim("#33752f")}" stroke-width="${f1(w*s)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${dim("#79bf5a")}" stroke-width="${f1(w*.32*s)}" stroke-linecap="round" transform="translate(${f1(-w*.2*s)} 0)"/>`;
    const [L1,L2,L3]=LEAVES[sp.leaf],leafAt=(u,d,z,turn=0)=>{const[x,y]=at(u);return`<g transform="translate(${f1(x)} ${f1(y)}) scale(${(d*z*s).toFixed(2)} ${(z*s).toFixed(2)}) rotate(${f1(turn)})"><path d="${L1}" fill="url(#lf)"/><path d="${L2}" fill="${dim("#1f5f2c")}" opacity=".32"/><path d="${L3}" fill="none" stroke="${dim("#b4e08f")}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/></g>`};
    const heads=[];
    // Side stems, each with its own flower, then a bud
    const side=(u,d,rise,z,q)=>{const[x,y]=at(u),x2=x+d*(44+R(q)*12)*s,y2=y-rise;a.push(stem(`M${f1(x)} ${f1(y)}C${f1(x+d*22*s)} ${f1(y-rise*.25)} ${f1(x2)} ${f1(y2+rise*.45)} ${f1(x2)} ${f1(y2)}`,5));
      heads.push(z?`<g transform="translate(${f1(x2)} ${f1(y2)}) rotate(${f1(d*16)}) scale(${(z*s).toFixed(2)} ${(z*s*.86).toFixed(2)}) rotate(${f1(R(q+3)*80)})">${flower(m,i)}</g>`:`<g transform="translate(${f1(x2)} ${f1(y2)}) rotate(${d*14}) scale(${s.toFixed(2)})"><path d="M0 2C-13 -6 -11 -24 0 -32C11 -24 13 -6 0 2z" fill="${dim(sp.hues[i%3])}"/><path d="M0 -30Q-3 -18 0 -8Q3 -18 0 -30z" fill="#fff" opacity=".35"/><path d="M0 5C-13 1 -13 -11 -9 -17Q-6 -8 0 -6Q6 -8 9 -17C13 -11 13 1 0 5z" fill="${dim("#4f9e42")}"/></g>`)};
    const d=i%2?1:-1;if(n<30||k>.5){if(k>.22)side(.42,d,h*.2,k>.45?.62:0,4);if(k>.6)side(.55,-d,h*.17,k>.8?.54:0,6)}
    a.push(stem(`M0 0Q0 ${f1(-h*.55)} ${f1(lean)} ${f1(-h)}`,7),leafAt(.03,-1,.95,8),leafAt(.05,1,1.02,6),leafAt(.16,-d,.95,-4),leafAt(.27,d,.86,-10));if(h>190)a.push(leafAt(.38,-d,.7,-14));if(h>250)a.push(leafAt(.64,d,.5,-20));if(h>290)a.push(leafAt(.72,-d,.4,-24));
    heads.push(v?`<g transform="translate(${f1(lean)} ${f1(-h)}) rotate(${f1(lean*.55)}) scale(${s.toFixed(2)} ${(s*.88).toFixed(2)}) rotate(${f1(R(9)*60)})">${flower(m,i)}</g>`:`<g transform="translate(${f1(lean)} ${f1(-h)}) scale(${s.toFixed(2)})"><path d="M0 4C-11 -4 -9 -18 0 -25C9 -18 11 -4 0 4z" fill="${dim("#57ad48")}"/></g>`);
    o.push(`<g transform="translate(${f1(X(i))} ${G+4+(i%3)*7})"><g class="grow" style="animation-delay:${(i*.09).toFixed(2)}s"><g class="sw" style="animation-delay:-${((i*1.7)%6).toFixed(1)}s;animation-duration:${5+i%4}s">${a.join("")}${heads.join("")}</g></g></g>`)});
  // Low plants and pebbles at the foot of the flowers
  for(let i=0;i<Math.round(W/58);i++){const x=(i*58+(i*37)%31),y=G+20+(i*11)%12,c=["#4f9e42","#3c8a38","#6dbb55"][i%3];o.push(i%5===3?`<g transform="translate(${x} ${y})"><ellipse rx="11" ry="7" fill="${dim("#a7a198")}"/><ellipse cx="-3" cy="-2" rx="5" ry="2.5" fill="${dim("#cfcac1")}"/><ellipse cx="14" cy="3" rx="6" ry="4" fill="${dim("#8d877d")}"/></g>`:`<g transform="translate(${x} ${y}) scale(${(.8+(i%4)*.14).toFixed(2)})" fill="none" stroke="${dim(c)}" stroke-width="3" stroke-linecap="round"><path d="M0 4Q-4 -12 -15 -17M0 4Q-1 -14 -5 -25M0 4Q2 -14 7 -23M0 4Q5 -9 16 -14"/>${i%4===1?`<g stroke="none" fill="${dim(["#fff","#ffe27a","#c9a4ff"][i%3])}"><circle cx="-5" cy="-26" r="3.6"/><circle cx="7" cy="-24" r="3.6"/><circle cx="16" cy="-15" r="3"/></g>`:""}</g>`)}
  o.splice(1,0,`<defs>${[...blooms.values()].map(b=>b.defs+b.g).join("")}<linearGradient id="lf" x1="0" y1="1" x2="1" y2="0"><stop stop-color="${dim("#2f7a36")}"/><stop offset=".6" stop-color="${dim("#55a846")}"/><stop offset="1" stop-color="${dim("#8bcf62")}"/></linearGradient></defs>`);
  // A wooden label where each month begins
  let last="";weeks.forEach((w,i)=>{const m=w.find(Boolean).date.slice(0,7);if(m===last)return;last=m;const x=X(i)-step*.42;o.push(`<g transform="translate(${x.toFixed(1)} ${G+30})"><path d="M-4 0h8v34h-8z" fill="${dim("#8a5a2c")}"/><rect x="-35" y="-20" width="70" height="36" rx="5" fill="${dim("#e6b377")}" stroke="${dim("#8a5a2c")}" stroke-width="3"/><text y="7" text-anchor="middle" font-size="26" fill="${dark?"#fff":"#3a2412"}">${MONTHS[+m.slice(5)-1]}</text></g>`)});
  // Stars, added up week after week: a constellation, a big one at the end of each month
  const pts=weeks.map((w,i)=>{const e=w.filter(Boolean).at(-1).date,nx=weeks[i+1]?.find(Boolean)?.date;return{x:X(i),v:stars.findLast(z=>z.date<=e)?.total??0,m:!nx||nx.slice(0,7)!==w.find(Boolean).date.slice(0,7)}}).filter(p=>p.v);
  if(pts.length>1){const top=pts.at(-1).v,y=v=>(phone?250:232)-(phone?150:165)*v/top,st=(R,c)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.45:R;return`${i?"L":"M"}${(q*Math.cos(a)).toFixed(1)} ${(q*Math.sin(a)).toFixed(1)}`}).join("")}z" fill="${c}" stroke="${dark?"#7a5a10":"#b87300"}" stroke-width="2" stroke-linejoin="round"/>`;
    const len=pts.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-pts[i].x,y(p.v)-y(pts[i].v)),0).toFixed(0);css.push(`.cons{stroke-dasharray:${len};animation:dr 2.2s ease-out backwards}@keyframes dr{from{stroke-dashoffset:${len}}}`);
    o.push(`<path class="cons" d="${pts.map((p,i)=>`${i?"L":"M"}${p.x.toFixed(1)} ${y(p.v).toFixed(1)}`).join("")}" fill="none" stroke="${dark?"#ffe9a6":"#fff"}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
    pts.forEach((p,i)=>{const end=i===pts.length-1;o.push(`<g transform="translate(${p.x.toFixed(1)} ${y(p.v).toFixed(1)})"><g class="st" style="animation-delay:${(i*.14).toFixed(2)}s">${end?`<g class="big">${st(28,"#ffc400")}</g>`:p.m?st(18,"#ffd23f"):`<circle r="5.5" fill="${dark?"#ffe9a6":"#fff"}"/>`}</g>${end?`<text x="-40" y="-18" text-anchor="end" font-size="46" fill="${dark?"#ffe9a6":"#062464"}">${p.v.toLocaleString("en-US")} stars</text>`:""}</g>`)})}
  // Butterflies by day, fireflies by night; the dog by the bed
  if(dark)for(let i=0;i<14;i++)o.push(`<circle class="ff" style="animation-delay:-${(i*1.3).toFixed(1)}s;animation-duration:${5+i%4}s" cx="${(i*131+60)%W}" cy="${G-60-(i*53)%230}" r="4" fill="#fff3a0"/>`);
  else[["#ff8a3d",.2,G-250,17],["#5b9bff",.55,G-210,23],["#ffd23f",.8,G-290,20]].forEach(([c,x,y,s],i)=>o.push(`<g class="bf${i%2}" style="animation-duration:${s}s"><g transform="translate(${W*x} ${y})"><g class="wing"><path d="M0 0C-16 -20 -26 -8 -18 2C-24 12 -8 16 0 4z" fill="${c}"/></g><g class="wing"><path d="M0 0C16 -20 26 -8 18 2C24 12 8 16 0 4z" fill="${c}"/></g><path d="M0 -6v13" stroke="#2b1d08" stroke-width="3" stroke-linecap="round"/></g></g>`));
  if(dog)o.push(`<image href="${dog}" x="${W-104}" y="${G-28}" width="88" height="81"/>`);
  // Counters: rolling digits on wooden plates
  const cols=phone?2:counters.length,gap=20,cw=(W-40-gap*(cols-1))/cols,ch=108,ids=new Set();
  counters.forEach((c,i)=>{const x0=20+(i%cols)*(cw+gap),y0=H-20-ch-(phone&&i<2?ch+16:0),s=c.value.toLocaleString("en-US"),tw=[...s].reduce((a,z)=>a+(z===","?12:36),0);let dx=(cw-tw)/2,a="";
    [...s].forEach((z,j)=>{if(z===","){a+=`<text x="${dx+6}" y="58" text-anchor="middle" font-size="36" fill="${ink}">,</text>`;dx+=12;return}
      ids.add(+z);a+=`<g transform="translate(${dx+1} 12)"><rect width="34" height="50" rx="5" fill="${dark?"#0a1226":"#24303f"}"/><g clip-path="url(#d)"><g class="n${z}" style="animation-delay:${(j*.12+i*.15).toFixed(2)}s">${Array.from({length:+z+1},(_,k)=>`<text x="17" y="${39+k*50}" text-anchor="middle" font-size="38" fill="#fff">${k}</text>`).join("")}</g></g><path d="M0 25h34" stroke="#000" stroke-opacity=".35"/></g>`;dx+=36});
    o.push(`<g transform="translate(${x0.toFixed(1)} ${y0})"><rect width="${cw.toFixed(1)}" height="${ch}" rx="12" fill="${panel}" stroke="${wood}" stroke-width="7"/>${a}<text x="${(cw/2).toFixed(1)}" y="92" text-anchor="middle" font-size="25" fill="${ink}">${c.label}</text></g>`)});
  for(const v of ids)css.push(`.n${v}{transform:translateY(${-50*v}px);animation:n${v} 1.6s cubic-bezier(.2,.7,.2,1) backwards}@keyframes n${v}{from{transform:none}}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${counters.map(c=>`${c.value.toLocaleString("en-US")} ${c.label.toLowerCase()}`).join(", ")}"><style>${font}text{font-family:R,Roboto,Arial,sans-serif;font-weight:700}${css.join("")}
  .sw{animation:sw 6s ease-in-out infinite alternate}.grow{animation:gr 1.1s cubic-bezier(.2,.8,.3,1.1) backwards}.st{animation:pop .5s ease-out backwards}.big{animation:big 2.4s ease-in-out infinite}.wing{animation:wing .35s ease-in-out infinite alternate}.bf0{animation:bf 18s ease-in-out infinite alternate}.bf1{animation:bg 18s ease-in-out infinite alternate}.ff{animation:ff 6s ease-in-out infinite}
  @keyframes sp{to{transform:rotate(360deg)}}@keyframes sw{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}@keyframes gr{from{transform:scale(.1,0)}}@keyframes tw{50%{opacity:.35}}@keyframes pop{from{opacity:0;transform:scale(.2)}}@keyframes big{50%{transform:scale(1.18) rotate(8deg)}}@keyframes wing{to{transform:scaleX(.35)}}@keyframes bf{33%{transform:translate(90px,-40px)}66%{transform:translate(170px,30px)}to{transform:translate(260px,-20px)}}@keyframes bg{33%{transform:translate(-80px,30px)}66%{transform:translate(-190px,-40px)}to{transform:translate(-280px,20px)}}@keyframes ff{0%,100%{opacity:0;transform:none}50%{opacity:1;transform:translate(30px,-26px)}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${o.join("")}</g></svg>`;
}

/** Every day of the last 53 weeks up to `end`, from a Sunday on, with what was done that day. */
export function calendar(done,end){
  const last=Date.parse(`${end}T00:00Z`),days=[];
  for(let t=last-(new Date(last).getUTCDay()+52*7)*864e5;t<=last;t+=864e5){const date=new Date(t).toISOString().slice(0,10);days.push({date,n:done[date]??0})}
  return days;
}
