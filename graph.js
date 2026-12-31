/* Tiamok Lab — Function Grapher. Type one or more formulas (separated by ;) and see them plotted live.
   Safe recursive-descent parser (no eval). Drag = pan, wheel / buttons = zoom, hover = read values. */
(function(){
'use strict';
const W=640,H=400,COL=['#4b8bff','#ffb454','#34d399','#ff6fae','#c5a6ff','#22d3ee'];
const F={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign,max:Math.max,min:Math.min,pow:Math.pow};
function parse(src){
 let s=src.toLowerCase().replace(/π/g,'pi').replace(/\s+/g,'').replace(/^(y|f\(x\))=/,'');
 if(!s)throw 0;let t=s.match(/\d*\.?\d+(?:e[+-]?\d+)?|[a-z]+|[-+*/^(),]/g)||[];if(t.join('')!==s)throw 0;t=t.flatMap(k=>/^[a-z]+$/.test(k)&&!F[k]&&k!='pi'&&k!='x'&&k!='e'?k.split(''):[k]);
 let i=0;const pk=()=>t[i],nx=()=>t[i++];
 function E(){let a=T();while(pk()=='+'||pk()=='-'){let o=nx(),b=T(),l=a;a=o=='+'?x=>l(x)+b(x):x=>l(x)-b(x)}return a}
 function T(){let a=U();for(;;){let k=pk();if(k=='*'||k=='/'){nx();let b=U(),l=a;a=k=='*'?x=>l(x)*b(x):x=>l(x)/b(x)}else if(k&&(/^[\d.a-z]/.test(k)||k=='(')){let b=U(),l=a;a=x=>l(x)*b(x)}else return a}}
 function U(){if(pk()=='-'){nx();let a=U();return x=>-a(x)}if(pk()=='+'){nx();return U()}return P()}
 function P(){let a=A();if(pk()=='^'){nx();let b=U(),l=a;return x=>Math.pow(l(x),b(x))}return a}
 function A(){let k=nx();if(k==null)throw 0;
  if(k=='('){let a=E();if(nx()!=')')throw 0;return a}
  if(/^[\d.]/.test(k)){let v=+k;return()=>v}
  if(k=='x')return x=>x;if(k=='pi')return()=>Math.PI;if(k=='e')return()=>Math.E;
  if(F[k]){if(nx()!='(')throw 0;let ar=[E()];while(pk()==','){nx();ar.push(E())}if(nx()!=')')throw 0;let f=F[k];return x=>f(...ar.map(g=>g(x)))}
  if(/^[a-z]$/.test(k)){used.add(k);return()=>G.p[k]==null?1:G.p[k]}
  throw 0}
 let r=E();if(i!==t.length)throw 0;return r}
const used=new Set();
const G=window._gf={src:'a*sin(b*x); x^2/4 - 2',v:{cx:0,cy:0,s:40},p:{a:1,b:1}};
const nice=v=>{let p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p};
const fmt=n=>+n.toFixed(3)+'';
let cv,cx,hov=null;
function draw(){
 if(!cv||!cv.isConnected)return;const v=G.v,s=v.s,x=cx;x.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 const sx=u=>W/2+(u-v.cx)*s,sy=u=>H/2-(u-v.cy)*s;
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1228');g.addColorStop(1,'#10224f');x.fillStyle=g;x.fillRect(0,0,W,H);
 let st=nice(60/s),x0=Math.floor((v.cx-W/2/s)/st)*st,y0=Math.floor((v.cy-H/2/s)/st)*st;
 x.font='600 10px system-ui,sans-serif';x.lineWidth=1;
 for(let u=x0;sx(u)<=W;u+=st){let X=Math.round(sx(u))+.5;x.strokeStyle=Math.abs(u)<st/2?'rgba(190,210,255,.75)':'rgba(120,160,230,.12)';x.beginPath();x.moveTo(X,0);x.lineTo(X,H);x.stroke();if(Math.abs(u)>st/2){x.fillStyle='rgba(150,172,214,.85)';x.textAlign='center';x.fillText(fmt(u),X,Math.min(H-4,Math.max(12,sy(0)+13)))}}
 for(let u=y0;sy(u)>=0;u+=st){let Y=Math.round(sy(u))+.5;x.strokeStyle=Math.abs(u)<st/2?'rgba(190,210,255,.75)':'rgba(120,160,230,.12)';x.beginPath();x.moveTo(0,Y);x.lineTo(W,Y);x.stroke();if(Math.abs(u)>st/2){x.fillStyle='rgba(150,172,214,.85)';x.textAlign='left';x.fillText(fmt(u),Math.min(W-30,Math.max(4,sx(0)+5)),Y-3)}}
 const fs=G.fs||[];
 fs.forEach((f,k)=>{if(!f)return;x.save();x.strokeStyle=COL[k%6];x.lineWidth=2.6;x.shadowColor=COL[k%6];x.shadowBlur=8;x.beginPath();let pen=false,py=0;
  for(let px=0;px<=W;px+=1){let u=v.cx+(px-W/2)/s,y=f(u),Y=sy(y);if(!isFinite(Y)||Math.abs(Y)>4000||(pen&&Math.abs(Y-py)>H*1.2)){pen=false;continue}pen?x.lineTo(px,Y):x.moveTo(px,Y);pen=true;py=Y}
  x.stroke();x.restore()});
 if(hov){let u=v.cx+(hov[0]-W/2)/s;x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([4,4]);x.beginPath();x.moveTo(hov[0],0);x.lineTo(hov[0],H);x.stroke();x.setLineDash([]);
  let lines=['x = '+fmt(u)];fs.forEach((f,k)=>{if(!f)return;let y=f(u);if(isFinite(y)){lines.push('f'+(k+1)+' = '+fmt(y));x.fillStyle=COL[k%6];x.beginPath();x.arc(hov[0],sy(y),5,0,6.3);x.fill()}});
  let bx=hov[0]>W-120?hov[0]-112:hov[0]+10;x.fillStyle='rgba(8,14,32,.85)';x.fillRect(bx,8,102,8+lines.length*15);x.textAlign='left';lines.forEach((l,i)=>{x.fillStyle=i?COL[(i-1)%6]:'#dbe6ff';x.font='700 11px system-ui,sans-serif';x.fillText(l,bx+7,24+i*15)})}
}
function compile(){used.clear();let parts=G.src.split(';').map(a=>a.trim()).filter(Boolean).slice(0,6),errs=[];G.fs=parts.map((p,i)=>{try{return parse(p)}catch(_){errs.push('f'+(i+1)+': '+p);return null}});
 let e=document.getElementById('gf-err');if(e)e.textContent=errs.length?bi('Cannot read: ','বুঝতে পারছি না: ')+errs.join('  |  '):'';
 let sl=document.getElementById('gf-sl');if(sl){let ks=[...used].sort();sl.innerHTML=ks.map(k=>{if(G.p[k]==null)G.p[k]=1;return `<div class="sl" style="display:flex;align-items:center;gap:10px;padding:5px 0"><b style="width:18px;color:#ffb454">${k}</b><input type="range" min="-10" max="10" step="0.1" value="${G.p[k]}" style="flex:1" oninput="gfP('${k}',this.value,this)" aria-label="${k}"><output style="width:42px;text-align:right;font-variant-numeric:tabular-nums">${G.p[k]}</output></div>`}).join('')}
 let lg=document.getElementById('gf-leg');if(lg)lg.innerHTML=parts.map((p,i)=>`<span style="color:${COL[i%6]};font-weight:700;margin-right:12px">● f${i+1} = ${p.replace(/</g,'&lt;')}</span>`).join('')}
window.gfP=function(k,v,el){G.p[k]=+v;if(el&&el.nextElementSibling)el.nextElementSibling.value=(+v).toFixed(1).replace(/\.0$/,'');draw()};
window.gfSet=function(v){G.src=v;compile();draw()};
window.gfZoom=function(k){G.v.s=Math.min(4000,Math.max(2,G.v.s*k));draw()};
window.gfReset=function(){G.v={cx:0,cy:0,s:40};draw()};
function pos(ev){let r=cv.getBoundingClientRect();return[(ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*H/r.height]}
function bind(){if(cv._g)return;cv._g=1;let drag=null;
 cv.addEventListener('pointerdown',ev=>{let p=pos(ev);drag={id:ev.pointerId,x:p[0],y:p[1]};try{cv.setPointerCapture(ev.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',ev=>{let p=pos(ev);if(drag&&ev.pointerId===drag.id&&ev.pointerType!=='mouse'||drag&&ev.buttons){G.v.cx-=(p[0]-drag.x)/G.v.s;G.v.cy+=(p[1]-drag.y)/G.v.s;drag.x=p[0];drag.y=p[1];hov=null}else hov=p;draw()});
 const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{hov=null;draw()});
 cv.addEventListener('wheel',ev=>{ev.preventDefault();let p=pos(ev),v=G.v,ux=v.cx+(p[0]-W/2)/v.s,uy=v.cy-(p[1]-H/2)/v.s,k=ev.deltaY<0?1.15:1/1.15;v.s=Math.min(4000,Math.max(2,v.s*k));v.cx=ux-(p[0]-W/2)/v.s;v.cy=uy+(p[1]-H/2)/v.s;draw()},{passive:false})}
function mount(){cv=document.getElementById('gf-cv');if(!cv)return;cx=cv.getContext('2d');bind();compile();draw()}
const EX=['a*x^2+b*x+c','a*sin(b*x)','sin(x)','x^2-4','1/x','sqrt(x)','tan(x)','e^(-x^2)','ln(x)','sin(x)/x'];
const V0=V.lab;
V.lab=function(){let h=V0(),i=h.lastIndexOf('<h2>');
 let card=`<h2>📈 ${bi('Function Graph','ফাংশন গ্রাফ')}</h2><div class="card"><div class="row"><input id="gf-in" style="flex:1;min-width:200px" value="${G.src.replace(/"/g,'&quot;')}" oninput="gfSet(this.value)" placeholder="${bi('Type a function, e.g. sin(x); x^2-4','ফাংশন লেখো, যেমন sin(x); x^2-4')}" aria-label="Function" autocomplete="off" spellcheck="false"></div><div class="row" style="margin-top:8px;gap:6px">${EX.map(e=>`<button class="b g" style="padding:4px 10px;min-height:0" onclick="document.getElementById('gf-in').value='${e}';gfSet('${e}')">${e}</button>`).join('')}</div><div id="gf-sl"></div><div id="gf-leg" style="margin:10px 0 4px;font-size:12px"></div><div id="gf-err" style="color:#f87171;font-size:12px;min-height:16px"></div><canvas id="gf-cv" width="1280" height="800" style="width:100%;height:auto;aspect-ratio:640/400;border-radius:14px;touch-action:none;cursor:crosshair" aria-label="Function graph"></canvas><div class="row" style="margin-top:8px"><button class="b g" onclick="gfZoom(1.4)">＋ ${bi('Zoom in','বড় করো')}</button><button class="b g" onclick="gfZoom(1/1.4)">－ ${bi('Zoom out','ছোট করো')}</button><button class="b g" onclick="gfReset()">⟲ ${bi('Reset','রিসেট')}</button></div><p class="mut" style="font-size:12px">${bi('Any other letter (a, b, c, k…) becomes a slider, like a*x^2+b*x+c. Use ; for several graphs. Supports + − * / ^ ( ), sin cos tan asin acos atan sqrt abs ln log exp floor ceil max min, and the constants pi and e. Drag to move, scroll or buttons to zoom, hover to read values.','অন্য যেকোনো অক্ষর (a, b, c, k…) স্লাইডার হয়ে যায়, যেমন a*x^2+b*x+c। একাধিক গ্রাফের জন্য ; ব্যবহার করো। চলবে: + − * / ^ ( ), sin cos tan sqrt abs ln log exp ইত্যাদি এবং pi, e। টেনে সরাও, স্ক্রল বা বোতামে জুম, হোভারে মান দেখো।')}</p></div>`;
 return i<0?h+card:h.slice(0,i)+card+h.slice(i)};
const LA=window.labAuto;window.labAuto=function(){LA();mount()};
})();
