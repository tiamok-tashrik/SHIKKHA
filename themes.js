/* Scenic themes. Art is drawn here as SVG, so it works offline. */
(function(){
'use strict';
let s=9;const R=(a,b)=>a+(s=(s*16807)%2147483647)/2147483647*(b-a);
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const C=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const line=(d,c,w)=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
const hill=(y,f)=>P(`M0 ${y}Q200 ${y-70} 420 ${y}T800 ${y-20}V500H0Z`,f);
const pine=(x,y,h,f)=>P(`M${x} ${y-h}l${h*.2} ${h*.35}h${-h*.08}l${h*.22} ${h*.33}h${-h*.1}l${h*.24} ${h*.32}h${-h*.96}l${h*.24} ${-h*.32}h${-h*.1}l${h*.22} ${-h*.33}h${-h*.08}z`,f);
const stars=n=>many(n,()=>C(R(0,800),R(0,330),R(.5,1.8),'#fff',R(.3,.9)));
const T={
forest:{name:'🌿 Lime Forest',c:['#07170d','#12351b','#10281a','#19391f','#5f8c14','#bef264','#3f6b32'],art:()=>
 C(650,90,48,'#d9f99d',.5)+hill(370,'#1d4a22')+many(16,i=>pine(i*55+R(-15,15),R(360,400),R(90,170),'#26602a'))+hill(440,'#123018')+
 many(9,i=>pine(i*100+R(-20,20),R(450,490),R(130,230),i%2?'#0d2614':'#163d1c'))+
 many(70,()=>{const x=R(0,800);return line(`M${x} 500q${R(-8,8)} -25 ${R(-18,18)} ${R(-55,-25)}`,'#84cc16',3)})+many(25,()=>C(R(0,800),R(180,440),R(1.5,3),'#ecfccb',.8))},
ocean:{name:'🐠 Deep Ocean',c:['#062a45','#03101f','#0a2438','#10344d','#0e7490','#67e8f9','#1f5973'],art:()=>
 many(5,i=>P(`M${i*180+40} 0h60l${R(40,120)} 500h-130z`,'#7dd3fc','opacity=".06"'))+hill(460,'#0b2b3b')+
 many(14,i=>{const x=i*62+R(0,30);return line(`M${x} 500q-30 -45 0 -90t0 ${R(-110,-50)}`,i%3?'#0f766e':'#be5a6b',9)})+
 many(9,()=>{const x=R(30,760),y=R(70,350);return P(`M${x} ${y}q18 -14 36 0q-18 14 -36 0l-12 -9v18z`,'#fbbf24','opacity=".75"')})+many(30,()=>C(R(0,800),R(0,450),R(2,6),'#bae6fd',.25))},
galaxy:{name:'🪐 Galaxy',c:['#070617','#1d1244','#161233','#231c4a','#6d4bd8','#c4b5fd','#3b3170'],art:()=>
 stars(150)+C(620,120,55,'#8b5cf6')+`<ellipse cx="620" cy="120" rx="95" ry="18" fill="none" stroke="#f0abfc" stroke-width="5" transform="rotate(-18 620 120)"/>`+C(150,210,22,'#22d3ee',.8)+hill(450,'#2a1f55')+hill(485,'#150f2e')},
sakura:{name:'🌸 Sakura Dusk',c:['#2a1030','#6b2d55','#3a1a3a','#4a2449','#be3d72','#fbcfe8','#6d3a63'],art:()=>
 C(400,330,90,'#fda4af',.55)+P('M120 500L400 250L680 500Z','#4c2350')+P('M352 293L400 250L448 293l-25 -8l-23 18l-24 -18z','#fce7f3')+hill(450,'#2b0f2c')+
 line('M-10 40Q130 90 260 70M90 72q40 50 100 70M810 120Q690 140 600 100','#1f0a1e',9)+
 many(110,i=>{const [x,y]=i<75?[R(0,270),R(30,150)]:[R(590,800),R(70,170)];return C(x,y,R(4,9),i%2?'#f9a8d4':'#fbcfe8',.9)})+many(30,()=>C(R(0,800),R(150,480),R(2,4),'#f9a8d4',.7))},
desert:{name:'🌵 Desert Sunset',c:['#2b1140','#b4532a','#35182a','#4a2333','#c2561f','#fdba74','#73414a'],art:()=>
 stars(40)+C(560,300,75,'#fcd34d',.9)+hill(390,'#9a4a2a')+hill(440,'#6e2f25')+hill(485,'#3d1a1f')+
 many(5,i=>{const x=[70,190,450,680,755][i],y=R(440,480),h=R(80,150);return line(`M${x} ${y}v${-h}M${x} ${y-h*.4}h-22v-30M${x} ${y-h*.6}h22v-28`,'#14532d',13)})}
};
const css=Object.entries(T).map(([k,t])=>{const [a,b,card,raise,ac,cy,bd]=t.c;s=9;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice">${t.art()}</svg>`;
 return `html[data-scene=${k}]{--bg:${card};--card:${card}e8;--raise:${raise};--ac:${ac};--cy:${cy};--bd:${bd};--gold:${cy};--ink:#f5f8f2;--mut:#c3cfc6;background:linear-gradient(${a},${b}) fixed}
html[data-scene=${k}] body{background:transparent}
html[data-scene=${k}] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent(svg)}") center bottom/cover no-repeat}
html[data-scene=${k}] .dash-hero{background:var(--card)}
html[data-scene=${k}] nav{background:linear-gradient(180deg,${a}e6,${card}f2);border-color:var(--bd);backdrop-filter:blur(14px);scrollbar-color:${bd} transparent}
html[data-scene=${k}] nav::-webkit-scrollbar-thumb{background:var(--bd)}
html[data-scene=${k}] nav .brand img{background:var(--bg)}
html[data-scene=${k}] nav .links button.on{background:linear-gradient(100deg,${ac}66,${ac}1f);border-color:${ac}99;color:var(--ink)}`}).join('\n')+`
html[data-theme=dark]:not([data-scene]) nav{background:var(--bg);border-color:var(--bd)}
#tp{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:50;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
#tp button{border:1px solid var(--bd);background:var(--raise);color:var(--ink);border-radius:99px;padding:9px 14px;font:inherit;cursor:pointer}
#tp button[aria-pressed=true]{border-color:var(--cy)}
@media(max-width:720px){#tp{top:calc(8px + env(safe-area-inset-top,0px));bottom:auto;right:10px;flex-direction:column-reverse}
#tp>button{width:42px;height:42px;padding:0;font-size:0}
#tp>button::before{content:"🎨";font-size:19px}
header.top{padding-right:62px!important}}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
const el=document.documentElement,box=Object.assign(document.createElement('div'),{id:'tp'}),list=document.createElement('div');
list.style.cssText='display:none;flex-direction:column;gap:6px';
let cur='forest',prev=el.getAttribute('data-theme');
try{cur=localStorage.getItem('shikkha-scene')||cur}catch(e){}
const dark=()=>{const v=el.getAttribute('data-theme');if(el.dataset.scene&&v!=='dark'){prev=v;el.setAttribute('data-theme','dark')}};
function set(k){cur=T[k]?k:'classic';
 if(T[cur]){el.dataset.scene=cur;dark()}else if(el.dataset.scene){delete el.dataset.scene;prev?el.setAttribute('data-theme',prev):el.removeAttribute('data-theme')}
 try{localStorage.setItem('shikkha-scene',cur)}catch(e){}
 list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===cur))}
[...Object.entries(T).map(([k,t])=>[k,t.name]),['classic','📓 Classic']].forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=n;b.onclick=()=>{set(k);list.style.display='none'};list.appendChild(b)});
const open=Object.assign(document.createElement('button'),{type:'button',textContent:'🎨 Themes',title:'Themes',onclick:()=>list.style.display=list.style.display==='none'?'flex':'none'});
box.append(list,open);document.body.appendChild(box);
new MutationObserver(dark).observe(el,{attributes:true,attributeFilter:['data-theme']});
set(cur);
})();
