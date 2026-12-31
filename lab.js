/* Tiamok Lab — real-time animated physics/chemistry/maths lab for SHIKKHA.
   Every scene is driven by a fixed physical model (not a looping GIF):
   projectile = exact kinematics, pendulum = numerical ODE, ohm = charge flow ∝ I,
   dilution = conserved H⁺ count in a growing volume, orbit = Kepler period, etc.
   Loaded before the main script; uses globals L, LP, S, t(), bi(), f2() defined there. */
(function(){
'use strict';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const P={bg1:'#0a1228',bg2:'#10224f',grid:'rgba(120,160,230,.10)',ax:'rgba(170,190,230,.6)',tx:'#dbe6ff',mut:'rgba(150,172,214,.8)',ac:'#4b8bff',cy:'#22d3ee',warm:'#ffb454',ok:'#34d399',bad:'#f87171',pink:'#ff6fae'};
const W=600,H=300,FONT='system-ui,"Noto Sans Bengali","Kalpurush",sans-serif';
let world=null,worldEx='',lastRes='';
const reduce=()=>{try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}};

/* ---------- small drawing helpers ---------- */
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function txt(x,s,X,Y,col,size,al,wt){x.font=(wt||'600')+' '+(size||12)+'px '+FONT;x.fillStyle=col||P.tx;x.textAlign=al||'left';x.textBaseline='alphabetic';x.fillText(s,X,Y)}
function line(x,a,b,c,d,col,w,dash){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.strokeStyle=col;x.lineWidth=w||1;x.setLineDash(dash||[]);x.stroke();x.setLineDash([])}
function arrow(x,a,b,c,d,col,w){let dx=c-a,dy=d-b,l=Math.hypot(dx,dy);if(l<2)return;line(x,a,b,c,d,col,w||2);let u=Math.atan2(dy,dx);x.fillStyle=col;x.beginPath();x.moveTo(c,d);x.lineTo(c-8*Math.cos(u-.4),d-8*Math.sin(u-.4));x.lineTo(c-8*Math.cos(u+.4),d-8*Math.sin(u+.4));x.closePath();x.fill()}
function glowDot(x,X,Y,r,col,blur){x.save();x.shadowColor=col;x.shadowBlur=blur||14;x.fillStyle=col;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.restore()}
function backdrop(x,grid){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,P.bg1);g.addColorStop(1,P.bg2);x.fillStyle=g;x.fillRect(0,0,W,H);if(grid){x.strokeStyle=P.grid;x.lineWidth=1;x.beginPath();for(let i=0;i<=W;i+=30){x.moveTo(i+.5,0);x.lineTo(i+.5,H)}for(let j=0;j<=H;j+=30){x.moveTo(0,j+.5);x.lineTo(W,j+.5)}x.stroke()}}
function chip(x,s,X,Y,al){x.font='700 11px '+FONT;let w=x.measureText(s).width+14;let L0=al==='right'?X-w:X;rr(x,L0,Y-13,w,19,9);x.fillStyle='rgba(255,255,255,.07)';x.fill();txt(x,s,L0+7,Y,P.tx,11,'left','700')}
const niceStep=v=>{let p=Math.pow(10,Math.floor(Math.log10(Math.max(v,1e-9)))),m=v/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p};
const seeded=(n=>()=>(n=(n*1664525+1013904223)>>>0)/4294967296)(12345);

/* ---------- scenes ---------- */
const SC={};

/* 1) Projectile motion: exact kinematics, FIXED zoom (8 px per metre) + following camera,
   so a larger v really looks faster and a smaller v looks slower. Playback is real time
   (only flights longer than 25 s are sped up, and the chip says so). */
const PS=8,PX=190; /* px per metre; max screen x of the ball while the camera follows */
function pg(){let r=L.a*Math.PI/180,vx=L.v*Math.cos(r),vy=L.v*Math.sin(r),g=L.g,h=L.h,T=Math.max((vy+Math.sqrt(vy*vy+2*g*h))/g,.05),R=vx*T,hm=h+vy*vy/(2*g),gy=H-34,x0=34;return{r,vx,vy,g,h,T,R,hm,s:PS,gy,x0,v0:L.v,ts:Math.max(1,T/25)}}
/* position of the ball in metres at time q */
const pxy=(G,q)=>[G.vx*q,Math.max(0,G.h+G.vy*q-.5*G.g*q*q)];
/* camera (metres): follows the ball right/up once it would leave the screen */
function pcam(G,q){let p=pxy(G,q);return{x:Math.max(0,p[0]-(PX-G.x0)/G.s),y:Math.max(0,p[1]-(G.gy-70)/G.s)}}
SC.proj={
 calc(){let G=pg();return{r:[[t('range'),f2(G.R),'m'],[t('tof'),f2(G.T),'s'],[t('hmax'),f2(G.hm),'m']],s:`v=${L.v}, θ=${L.a}°, g=${L.g}, h=${L.h}`}},
 init(){return{tm:0,trail:[],hold:0,parts:[],rip:0}},
 step(w,dt){let G=pg();
  w.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;p.a-=dt*1.1});w.parts=w.parts.filter(p=>p.a>0&&p.y<G.gy+4);
  if(w.rip>0)w.rip-=dt;
  if(w.hold>0){w.hold-=dt;if(w.hold<=0){w.tm=0;w.trail=[]}return}
  w.tm+=dt*G.ts;
  if(w.tm>=G.T){w.tm=G.T;w.hold=1.2;w.rip=1;let c=pcam(G,G.T),px=G.x0+(G.R-c.x)*G.s,py=G.gy+c.y*G.s;for(let i=0;i<22;i++){let a=-Math.PI*(.1+.8*seeded()),sp=40+120*seeded();w.parts.push({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,a:.9})}}
  w.trail.push(pxy(G,w.tm));if(w.trail.length>70)w.trail.shift()},
 draw(x,w){let G=pg(),tt=w.tm,cm=pcam(G,tt),s=G.s;
  const sx=X=>G.x0+(X-cm.x)*s,sy=Y=>G.gy+(cm.y-Y)*s;
  backdrop(x,0);
  /* world-anchored grid: it scrolls past, so the speed of the ball is visible */
  let st=niceStep(70/s);x.strokeStyle=P.grid;x.lineWidth=1;x.beginPath();
  for(let d=Math.floor((cm.x-G.x0/s)/st)*st;sx(d)<=W;d+=st){let X=Math.round(sx(d))+.5;x.moveTo(X,0);x.lineTo(X,H)}
  for(let d=0;sy(d)>=0;d+=st){let Y=Math.round(sy(d))+.5;if(Y<=H){x.moveTo(0,Y);x.lineTo(W,Y)}}x.stroke();
  /* ground + distance ticks */
  if(sy(0)<H+4){let gg=x.createLinearGradient(0,sy(0),0,sy(0)+80);gg.addColorStop(0,'#1a3a2e');gg.addColorStop(1,'#0c1c1a');x.fillStyle=gg;x.fillRect(0,sy(0),W,Math.max(0,H-sy(0)));line(x,0,sy(0),W,sy(0),'rgba(110,231,183,.7)',2)}
  for(let d=Math.max(0,Math.ceil((cm.x-G.x0/s)/st)*st);sx(d)<=W;d+=st){let X=sx(d),Y=sy(0);if(Y<H-10&&Y>0){line(x,X,Y,X,Y+6,P.ax,1);if(X>10&&X<W-20)txt(x,String(+d.toFixed(2)),X,Y+19,P.mut,10,'center','500')}}
  /* height ticks on the left edge */
  for(let d=st;sy(d)>=12;d+=st){let Y=sy(d);if(Y<H-8)txt(x,String(+d.toFixed(2))+' m',4,Y-3,P.mut,9,'left','500')}
  /* predicted path */
  x.beginPath();for(let i=0;i<=200;i++){let q=G.T*i/200,p=pxy(G,q),X=sx(p[0]),Y=sy(p[1]);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.strokeStyle='rgba(120,170,255,.3)';x.lineWidth=1.5;x.setLineDash([5,6]);x.stroke();x.setLineDash([]);
  /* apex + landing markers */
  let tA=G.vy>0?G.vy/G.g:0,aX=sx(G.vx*tA),aY=sy(G.hm);
  if(G.vy>0&&aX>-40&&aX<W+40){line(x,aX,aY,aX,sy(0),'rgba(255,180,84,.3)',1,[3,4]);txt(x,'H='+f2(G.hm)+' m',aX+6,aY-6,P.warm,10,'left','600')}
  let lx=sx(G.R);if(lx>-40&&lx<W+40){line(x,lx,sy(0)-10,lx,sy(0),P.ok,2);txt(x,'R='+f2(G.R)+' m',lx,sy(0)-14,P.ok,10,'center','600')}
  else if(lx>=W+40)txt(x,'R = '+f2(G.R)+' m →',W-14,H-8,P.ok,10,'right','700');
  /* platform + launcher (at world x = 0) */
  let lX=sx(0),lY=sy(G.h);
  if(lX>-60&&lX<W+60){if(G.h>0){let pgd=x.createLinearGradient(0,lY,0,sy(0));pgd.addColorStop(0,'#35507f');pgd.addColorStop(1,'#1b2a49');x.fillStyle=pgd;x.fillRect(lX-16,lY,32,Math.max(0,sy(0)-lY))}
   x.save();x.translate(lX,lY);x.rotate(-G.r);rr(x,-4,-6,34,12,5);x.fillStyle='#6f87b6';x.fill();x.strokeStyle='#a9bde6';x.lineWidth=1;x.stroke();x.restore();
   x.beginPath();x.arc(lX,lY,11,Math.PI,0);x.fillStyle='#3d5688';x.fill()}
  /* trail (stored in metres, drawn through the camera) */
  w.trail.forEach((p,i)=>{let a=i/w.trail.length;x.globalAlpha=a*.6;x.fillStyle=P.cy;x.beginPath();x.arc(sx(p[0]),sy(p[1]),1+3*a,0,TAU);x.fill()});x.globalAlpha=1;
  /* ball, shadow, vectors */
  let bp=pxy(G,tt),bx=sx(bp[0]),by=sy(bp[1]),vyT=G.vy-G.g*tt,sp=Math.hypot(G.vx,vyT);
  if(sy(0)<H){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(bx,sy(0)+2,9/(1+bp[1]*.015),2.5,0,0,TAU);x.fill()}
  let k=56/Math.max(G.v0,1),done=w.hold>0;
  if(!done){arrow(x,bx,by,bx+G.vx*k,by,P.cy,2);arrow(x,bx,by,bx,by-vyT*k,P.warm,2);arrow(x,bx,by,bx+G.vx*k,by-vyT*k,'#fff',2)}
  glowDot(x,bx,by,8,done?P.ok:P.cy,18);x.fillStyle='#fff';x.beginPath();x.arc(bx-2,by-2,2.5,0,TAU);x.fill();
  /* impact */
  if(w.rip>0){let rx=sx(G.R),q=1-w.rip;x.strokeStyle='rgba(110,231,183,'+(1-q)+')';x.lineWidth=2;x.beginPath();x.ellipse(rx,sy(0),8+q*46,2+q*8,0,0,TAU);x.stroke()}
  w.parts.forEach(p=>{x.globalAlpha=clamp(p.a,0,1);x.fillStyle='#9fe6c4';x.fillRect(p.x,p.y,2.5,2.5)});x.globalAlpha=1;
  /* readouts */
  chip(x,'t = '+f2(tt)+' s'+(G.ts>1?'  (×'+G.ts.toFixed(1)+' '+bi('faster','দ্রুত')+')':''),12,22);
  txt(x,'x = '+f2(bp[0])+' m',W-14,22,P.cy,11,'right');txt(x,'y = '+f2(bp[1])+' m',W-14,37,P.warm,11,'right');txt(x,'v = '+f2(sp)+' m/s',W-14,52,P.tx,11,'right');
  txt(x,bi('grid = ','ঘর = ')+(+st.toFixed(2))+' m',12,H-8,P.mut,10,'left','600');
}
};

/* 2) Ohm's law: charges flow around a real loop, speed ∝ current, resistor heats with P=VI */
const OP=[[60,72],[150,72],[260,72],[360,72],[360,150],[360,228],[60,228],[60,160],[60,72]];
const OL=(()=>{let a=[0];for(let i=1;i<OP.length;i++)a.push(a[i-1]+Math.hypot(OP[i][0]-OP[i-1][0],OP[i][1]-OP[i-1][1]));return a})();
function opath(u){let d=(u%1+1)%1*OL[OL.length-1],i=1;while(i<OL.length-1&&OL[i]<d)i++;let k=(d-OL[i-1])/(OL[i]-OL[i-1]||1);return[OP[i-1][0]+(OP[i][0]-OP[i-1][0])*k,OP[i-1][1]+(OP[i][1]-OP[i-1][1])*k,i]}
SC.ohm={
 calc(){let I=L.V/L.R;return{r:[[t('cur'),f2(I*1e3),'mA'],[t('pow'),f2(L.V*I),'W']],s:`V=${L.V}, R=${L.R}`}},
 init(){return{tm:0,u:Array.from({length:30},(_,i)=>i/30),ph:0}},
 step(w,dt){let I=L.V/L.R,sp=I<=0?0:.035+.42*(1-Math.exp(-I/.45));w.tm+=dt;w.ph+=dt;w.u=w.u.map(u=>u+sp*dt)},
 draw(x,w){let I=L.V/L.R,Pw=L.V*I,heat=1-Math.exp(-Pw/6);backdrop(x,1);
  /* wires */
  x.lineWidth=5;x.lineJoin='round';x.strokeStyle='rgba(120,160,230,.35)';x.beginPath();x.moveTo(60,160);x.lineTo(60,72);x.lineTo(150,72);x.moveTo(260,72);x.lineTo(360,72);x.lineTo(360,124);x.moveTo(360,176);x.lineTo(360,228);x.lineTo(60,228);x.lineTo(60,172);x.stroke();
  /* battery */
  line(x,40,160,80,160,P.ok,4);line(x,50,172,70,172,P.bad,4);txt(x,'+',88,164,P.ok,14,'left','800');txt(x,'−',88,180,P.bad,14,'left','800');txt(x,L.V+' V',26,205,P.tx,12,'left','700');
  /* resistor zig-zag with heat glow */
  let hr=Math.round(110+145*heat),hg=Math.round(160-80*heat),hb=Math.round(255-200*heat);let hc='rgb('+hr+','+hg+','+hb+')';
  x.save();x.shadowColor=hc;x.shadowBlur=6+30*heat;x.strokeStyle=hc;x.lineWidth=4;x.beginPath();x.moveTo(150,72);for(let i=0;i<7;i++)x.lineTo(150+(i+.5)*110/7,72+(i%2?10:-10));x.lineTo(260,72);x.stroke();x.restore();
  txt(x,L.R+' Ω',205,52,P.tx,12,'center','700');
  if(Pw>.01)for(let i=0;i<4;i++){let q=(w.ph*.6+i/4)%1;x.globalAlpha=(1-q)*heat*.8;x.fillStyle='#ffd7a0';x.beginPath();x.arc(165+i*28+Math.sin(w.ph*3+i)*4,60-q*26,2.4,0,TAU);x.fill()}x.globalAlpha=1;
  /* ammeter */
  let ar=I>=1?25:I>=.1?1:I>=.01?.1:.01;ar=I>=1?(I>25?100:25):ar;
  x.fillStyle='#0b1733';x.strokeStyle=P.ax;x.lineWidth=2;x.beginPath();x.arc(360,150,28,0,TAU);x.fill();x.stroke();
  for(let i=0;i<=6;i++){let a=-Math.PI*.82+i*Math.PI*.64/6*1;let c=Math.cos(a+Math.PI/2*0),s2=Math.sin(a);x.strokeStyle=P.mut;x.lineWidth=1;x.beginPath();x.moveTo(360+Math.cos(a)*21,150+Math.sin(a)*21);x.lineTo(360+Math.cos(a)*25,150+Math.sin(a)*25);x.stroke()}
  let fr=clamp(I/ar,0,1),na=-Math.PI*.82+fr*Math.PI*.64,nw=Math.sin(w.tm*30)*.01*(I>0);x.strokeStyle=P.warm;x.lineWidth=2.5;x.beginPath();x.moveTo(360,162);x.lineTo(360+Math.cos(na+nw)*22,150+Math.sin(na+nw)*22+8*0);x.stroke();
  x.fillStyle=P.warm;x.beginPath();x.arc(360,162,2.5,0,TAU);x.fill();txt(x,'A',360,143,P.tx,10,'center','800');
  txt(x,f2(I)+' A',360,196,P.cy,12,'center','800');
  /* charges */
  let ok=I>0;w.u.forEach((u,i)=>{let p=opath(u),jx=0,jy=0;if(p[2]===2){let k=Math.min(1,I*3+.2);jx=Math.sin(w.tm*18+i*3)*2.2*k;jy=Math.cos(w.tm*21+i*5)*3*k}
   let nx=p[0]+jx,ny=p[1]+jy+(p[2]===1||p[2]===2||p[2]===3?0:0);if(p[0]>=332&&p[0]<=388&&p[1]>=120&&p[1]<=180)return;
   glowDot(x,nx,ny,3.4,ok?P.cy:'rgba(120,160,210,.5)',ok?10:0)});
  /* conventional-current direction chevrons */
  txt(x,bi('conventional current →','প্রচলিত তড়িৎপ্রবাহ →'),210,100,P.mut,10,'center','500');
  /* V–I graph */
  let gx=420,gy=40,gw=160,gh=150,mxI=24/L.R;rr(x,gx-6,gy-14,gw+22,gh+44,10);x.fillStyle='rgba(255,255,255,.04)';x.fill();
  txt(x,bi('V–I graph','V–I লেখচিত্র'),gx+gw/2,gy-2,P.tx,11,'center','700');
  line(x,gx,gy+gh,gx+gw,gy+gh,P.ax,1.5);line(x,gx,gy,gx,gy+gh,P.ax,1.5);txt(x,'V',gx+gw+4,gy+gh+4,P.mut,10,'left');txt(x,'I',gx-4,gy+8,P.mut,10,'right');
  line(x,gx,gy+gh,gx+gw,gy+4,P.ac,2.5);let dx=gx+L.V/24*gw,dy=gy+gh-clamp(I/mxI,0,1)*(gh-4);line(x,dx,dy,dx,gy+gh,'rgba(34,211,238,.4)',1,[3,3]);line(x,gx,dy,dx,dy,'rgba(34,211,238,.4)',1,[3,3]);glowDot(x,dx,dy,5+Math.sin(w.tm*5)*1,P.cy,14);
  txt(x,bi('slope = 1/R','ঢাল = 1/R'),gx+gw/2,gy+gh+24,P.mut,10,'center','500');
  txt(x,'P = '+f2(Pw)+' W',gx+gw/2,gy+gh+37,P.warm,11,'center','700')}
};

/* 3) Simple pendulum: real equation θ'' = −(g/L)·sin θ integrated numerically */
SC.pen={
 calc(){let th=L.th*Math.PI/180,T0=2*Math.PI*Math.sqrt(L.len/L.g),Tc=T0*(1+th*th/16+11*th**4/3072);return{r:[[t('per'),f2(T0),'s'],[t('perc'),f2(Tc),'s'],[t('frq'),f2(1/Tc),'Hz']],s:`L=${L.len}, g=${L.g}, θ₀=${L.th}°`}},
 init(){let th=L.th*Math.PI/180;return{th,om:0,tm:0,trail:[],hist:[],cross:[],Tm:0}},
 step(w,dt){let k=L.g/L.len,n=Math.max(1,Math.ceil(dt*400)),h=dt/n;for(let i=0;i<n;i++){let prev=w.th;w.om-=k*Math.sin(w.th)*h/2;w.th+=w.om*h;w.om-=k*Math.sin(w.th)*h/2;w.tm+=h;if(prev<0&&w.th>=0){w.cross.push(w.tm);if(w.cross.length>1)w.Tm=w.cross[w.cross.length-1]-w.cross[w.cross.length-2];if(w.cross.length>3)w.cross.shift()}}
  let T0=2*Math.PI*Math.sqrt(L.len/L.g);w.hist.push([w.tm,w.th]);let win=T0*3;while(w.hist.length&&w.hist[0][0]<w.tm-win)w.hist.shift()},
 draw(x,w){backdrop(x,1);let T0=2*Math.PI*Math.sqrt(L.len/L.g),th0=L.th*Math.PI/180,px=180,py=34,l=Math.min(215,L.len*70+40);
  /* support */
  rr(x,px-70,py-12,140,10,5);x.fillStyle='#41598c';x.fill();for(let i=-60;i<=60;i+=15)line(x,px+i,py-12,px+i-8,py-20,'rgba(170,190,230,.35)',1.5);
  /* extreme ghosts and arc */
  x.beginPath();x.arc(px,py,l,Math.PI/2-th0,Math.PI/2+th0);x.strokeStyle='rgba(120,170,255,.25)';x.lineWidth=1.5;x.setLineDash([4,5]);x.stroke();x.setLineDash([]);
  [-th0,th0].forEach(q=>{x.globalAlpha=.25;line(x,px,py,px+l*Math.sin(q),py+l*Math.cos(q),P.ac,1.5);glowDot(x,px+l*Math.sin(q),py+l*Math.cos(q),7,P.ac,0)});x.globalAlpha=1;
  line(x,px,py,px,py+l+16,'rgba(170,190,230,.3)',1,[2,4]);
  /* motion trail */
  w.trail.forEach((p,i)=>{x.globalAlpha=i/w.trail.length*.45;x.fillStyle=P.cy;x.beginPath();x.arc(p[0],p[1],2+4*i/w.trail.length,0,TAU);x.fill()});x.globalAlpha=1;
  let bx=px+l*Math.sin(w.th),by=py+l*Math.cos(w.th);w.trail.push([bx,by]);if(w.trail.length>22)w.trail.shift();
  /* angle arc */
  x.beginPath();x.arc(px,py,34,Math.PI/2-w.th,Math.PI/2,w.th<0);x.strokeStyle=P.warm;x.lineWidth=2;x.stroke();txt(x,'θ='+Math.round(w.th*180/Math.PI)+'°',px+(w.th>=0?-12:12),py+58,P.warm,11,w.th>=0?'right':'left','700');
  line(x,px,py,bx,by,'#b9cdf2',3);x.fillStyle='#8fb0f5';x.beginPath();x.arc(px,py,5,0,TAU);x.fill();
  let sg=x.createRadialGradient(bx-4,by-4,2,bx,by,14);sg.addColorStop(0,'#e8fbff');sg.addColorStop(.35,P.cy);sg.addColorStop(1,'#0e7490');x.save();x.shadowColor=P.cy;x.shadowBlur=20;x.fillStyle=sg;x.beginPath();x.arc(bx,by,13,0,TAU);x.fill();x.restore();
  /* graph θ(t) */
  let gx=345,gy=44,gw=235,gh=86;rr(x,gx-8,gy-26,gw+16,gh+50,10);x.fillStyle='rgba(255,255,255,.04)';x.fill();txt(x,bi('Angle θ against time','কোণ θ বনাম সময়'),gx,gy-10,P.tx,11,'left','700');
  line(x,gx,gy+gh/2,gx+gw,gy+gh/2,P.ax,1);line(x,gx,gy,gx,gy+gh,P.ax,1);
  let win=T0*3,t1=w.tm,t0=t1-win;x.beginPath();let first=1;w.hist.forEach(p=>{let X=gx+(p[0]-t0)/win*gw,Y=gy+gh/2-p[1]/Math.max(th0,.05)*(gh/2-4);first?x.moveTo(X,Y):x.lineTo(X,Y);first=0});x.strokeStyle=P.ac;x.lineWidth=2.2;x.stroke();
  let cy2=gy+gh/2-w.th/Math.max(th0,.05)*(gh/2-4);glowDot(x,gx+gw,cy2,4.5,P.cy,12);
  txt(x,'t = '+f2(w.tm)+' s',gx+gw,gy+gh+16,P.mut,10,'right','600');
  /* energy bars */
  let pe=clamp((1-Math.cos(w.th))/Math.max(1-Math.cos(th0),1e-6),0,1),ke=1-pe,by2=gy+gh+34;
  [[bi('Potential','স্থিতিশক্তি'),pe,P.warm],[bi('Kinetic','গতিশক্তি'),ke,P.cy]].forEach((e2,i)=>{let Y=by2+i*17;txt(x,e2[0],gx,Y+9,P.mut,10,'left','600');rr(x,gx+66,Y,gw-66,10,5);x.fillStyle='rgba(255,255,255,.08)';x.fill();rr(x,gx+66,Y,Math.max(2,(gw-66)*e2[1]),10,5);x.fillStyle=e2[2];x.fill()});
  txt(x,bi('Measured T','মাপা T')+': '+(w.Tm?f2(w.Tm)+' s':'…'),12,H-12,P.ok,11,'left','700')}
};

/* 4) Dilution: fixed number of H⁺ ions spreading into a growing volume; pH colour follows C₁V₁=C₂V₂ */
const phCol=(p,a)=>{let h=p<=7?p/7*120:120+(p-7)/7*155;return`hsla(${h},78%,52%,${a})`};
function phAt(V){let V1=L.V1,V2=Math.max(L.V1,L.V2),vv=clamp(V,V1,V2),C=L.C1*V1/vv,h=(C+Math.sqrt(C*C+4e-14))/2;return{C,pH:-Math.log10(h)}}
SC.ph={
 calc(){let V2=Math.max(L.V1,L.V2),C2=L.C1*L.V1/V2,h=(C2+Math.sqrt(C2*C2+4e-14))/2;return{r:[[t('c2'),C2.toPrecision(3),'M'],[t('pH'),f2(-Math.log10(h)),'']],s:`C₁=${L.C1}, V₁=${L.V1}, V₂=${V2}`}},
 init(){return{tm:0,drops:[],rip:[],ions:Array.from({length:44},()=>({x:seeded(),y:seeded()}))}},
 step(w,dt){let cyc=1.4+5.5+2.6;w.tm+=dt;if(w.tm>cyc){w.tm=0;w.drops=[];w.rip=[]}
  w.ions.forEach(i=>{i.x=clamp(i.x+(seeded()-.5)*.045,.02,.98);i.y=clamp(i.y+(seeded()-.5)*.06,.03,.97)});
  w.drops.forEach(d=>d.y+=250*dt);w.rip.forEach(r=>r.a-=dt*1.4);w.rip=w.rip.filter(r=>r.a>0)},
 draw(x,w){backdrop(x,0);let V1=L.V1,V2=Math.max(L.V1,L.V2),f=clamp((w.tm-1.4)/5.5,0,1),e=f*f*(3-2*f),V=V1+(V2-V1)*e,ph=phAt(V),bx=345,bw=140,bt=104,bb=252,hMax=bb-bt-6,surf=bb-3-hMax*(V/V2);
  /* burette */
  rr(x,bx+bw/2-9,14,18,62,6);x.fillStyle='rgba(180,210,255,.16)';x.fill();x.strokeStyle='rgba(180,210,255,.5)';x.lineWidth=1.5;x.stroke();rr(x,bx+bw/2-6,30+(1-(V2>V1?1-f:1))*0,12,40,3);x.fillStyle='rgba(120,200,255,.35)';x.fill();
  line(x,bx+bw/2-3,76,bx+bw/2,86,'rgba(180,210,255,.6)',2);line(x,bx+bw/2+3,76,bx+bw/2,86,'rgba(180,210,255,.6)',2);txt(x,'H₂O',bx+bw/2,10,P.mut,10,'center','700');
  /* drops */
  if(V2>V1&&f>0&&f<1&&w.drops.length<4&&(!w.drops.length||w.drops[w.drops.length-1].y>surf-120))w.drops.push({y:88});
  w.drops=w.drops.filter(d=>{if(d.y>=surf){w.rip.push({x:bx+bw/2,y:surf,a:1});return false}return true});
  w.drops.forEach(d=>{x.fillStyle='rgba(120,210,255,.95)';x.beginPath();x.moveTo(bx+bw/2,d.y-7);x.quadraticCurveTo(bx+bw/2+5,d.y+2,bx+bw/2,d.y+5);x.quadraticCurveTo(bx+bw/2-5,d.y+2,bx+bw/2,d.y-7);x.fill()});
  /* beaker liquid */
  x.save();x.beginPath();x.moveTo(bx+4,bt);x.lineTo(bx+10,bb-4);x.quadraticCurveTo(bx+12,bb,bx+20,bb);x.lineTo(bx+bw-20,bb);x.quadraticCurveTo(bx+bw-12,bb,bx+bw-10,bb-4);x.lineTo(bx+bw-4,bt);x.clip();
  let lg=x.createLinearGradient(0,surf,0,bb);lg.addColorStop(0,phCol(ph.pH,.55));lg.addColorStop(1,phCol(ph.pH,.85));x.fillStyle=lg;x.beginPath();x.moveTo(bx,bb);x.lineTo(bx,surf);for(let i=0;i<=bw;i+=4)x.lineTo(bx+i,surf+Math.sin(w.tm*4+i*.09)*1.6);x.lineTo(bx+bw,bb);x.closePath();x.fill();
  /* ions: normalised inside liquid so the same ions visibly thin out as volume grows */
  let dep=bb-surf-6;w.ions.forEach((i,k)=>{let X=bx+12+i.x*(bw-24),Y=surf+6+i.y*dep;x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(X,Y,3.1,0,TAU);x.fill();x.fillStyle=P.bad;x.beginPath();x.arc(X,Y,2,0,TAU);x.fill()});
  w.rip.forEach(r=>{x.strokeStyle='rgba(255,255,255,'+r.a*.7+')';x.lineWidth=1.5;x.beginPath();x.ellipse(r.x,r.y+1,(1-r.a)*38+3,(1-r.a)*5+1,0,0,TAU);x.stroke()});x.restore();
  /* glass outline + graduations */
  x.strokeStyle='rgba(190,215,255,.7)';x.lineWidth=2.5;x.beginPath();x.moveTo(bx+4,bt-6);x.lineTo(bx+4,bt);x.lineTo(bx+10,bb-4);x.quadraticCurveTo(bx+12,bb,bx+20,bb);x.lineTo(bx+bw-20,bb);x.quadraticCurveTo(bx+bw-12,bb,bx+bw-10,bb-4);x.lineTo(bx+bw-4,bt);x.lineTo(bx+bw-4,bt-6);x.stroke();
  for(let i=1;i<=4;i++){let Y=bb-3-hMax*i/4;line(x,bx+bw-4-(i%2?10:16),Y,bx+bw-4,Y,'rgba(190,215,255,.55)',1.5);if(i%2==0)txt(x,Math.round(V2*i/4)+'',bx+bw+6,Y+3,P.mut,9,'left','500')}
  txt(x,'mL',bx+bw+6,bt-8,P.mut,9,'left','600');
  /* readouts and pH scale */
  txt(x,'pH',24,44,P.mut,11,'left','700');txt(x,f2(Math.abs(ph.pH)<.005?0:ph.pH),24,86,'#fff',40,'left','800');
  for(let i=0;i<14;i++){x.fillStyle=phCol(i+.5,1);x.fillRect(24+i*15.2,112,15.2,22)}rr(x,24,112,213,22,4);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1;x.stroke();
  for(let i=0;i<=14;i+=7)txt(x,String(i),24+i*15.2,150,P.mut,9,'center','600');
  let mx=24+clamp(ph.pH,0,14)/14*213;x.fillStyle='#fff';x.beginPath();x.moveTo(mx,108);x.lineTo(mx-6,98);x.lineTo(mx+6,98);x.closePath();x.fill();
  txt(x,'C = '+ph.C.toPrecision(3)+' M',24,180,P.cy,13,'left','700');txt(x,'V = '+Math.round(V)+' mL',24,200,P.tx,13,'left','700');
  txt(x,'C₁V₁ = C₂V₂',24,226,P.mut,11,'left','600');txt(x,bi('Same ions, more water → lower [H⁺]','একই আয়ন, বেশি পানি → [H⁺] কমে'),24,244,P.mut,10,'left','500');
  x.fillStyle=P.bad;x.beginPath();x.arc(24+4,268,3.2,0,TAU);x.fill();txt(x,'H⁺ ('+w.ions.length+bi(' ions – constant',' আয়ন – স্থির')+')',36,272,P.mut,10,'left','500')}
};

/* 5) Quadratic: curve is drawn live, then a point travels along it with tangent and drop-line */
const qx=u=>W/2+u*28,qy=v=>H/2-v*4.5;
SC.fn={
 calc(){let a=L.qa,b=L.qb,c=L.qc,Dd=b*b-4*a*c,rs=[];if(a==0){if(b!=0)rs=[-c/b]}else if(Dd>=0)rs=[(-b+Math.sqrt(Dd))/(2*a),(-b-Math.sqrt(Dd))/(2*a)];let r=rs.length?rs.map((u,i)=>[t('r'+(i+1)),f2(u),'']):[[t('r1'),t('noR'),'']];if(a!=0)r.push([t('vx'),`(${f2(-b/(2*a))}, ${f2(c-b*b/(4*a))})`,'']);return{r,s:`a=${a}, b=${b}, c=${c}`,rs}},
 init(){return{tm:0}},
 step(w,dt){w.tm+=dt},
 draw(x,w){backdrop(x,0);let a=L.qa,b=L.qb,c=L.qc,f=v=>a*v*v+b*v+c;
  x.strokeStyle=P.grid;x.lineWidth=1;x.beginPath();for(let u=-10;u<=10;u++){x.moveTo(qx(u),0);x.lineTo(qx(u),H)}for(let v=-30;v<=30;v+=10){x.moveTo(0,qy(v));x.lineTo(W,qy(v))}x.stroke();
  line(x,0,H/2,W,H/2,P.ax,1.5);line(x,W/2,0,W/2,H,P.ax,1.5);for(let u=-10;u<=10;u+=2)if(u)txt(x,String(u),qx(u),H/2+13,P.mut,9,'center','500');for(let v=-30;v<=30;v+=10)if(v)txt(x,String(v),W/2+5,qy(v)+3,P.mut,9,'left','500');
  /* curve revealed progressively */
  let rev=clamp(w.tm/1.5,0,1),ue=-10+20*rev;x.save();x.shadowColor=P.ac;x.shadowBlur=10;x.beginPath();let on=0;for(let u=-10;u<=ue+1e-9;u+=.05){let v=f(u);if(Math.abs(v)>33){on=0;continue}on?x.lineTo(qx(u),qy(v)):x.moveTo(qx(u),qy(v));on=1}x.strokeStyle=P.ac;x.lineWidth=3;x.stroke();x.restore();
  let C=SC.fn.calc();
  /* axis of symmetry + vertex */
  if(a!=0&&rev>=1){let vx=-b/(2*a),vyv=f(vx);line(x,qx(vx),0,qx(vx),H,'rgba(255,180,84,.3)',1,[5,5]);if(Math.abs(vyv)<33){let p=.5+.5*Math.sin(w.tm*3);x.save();x.translate(qx(vx),qy(vyv));x.rotate(Math.PI/4);x.fillStyle=P.warm;x.shadowColor=P.warm;x.shadowBlur=8+8*p;x.fillRect(-5,-5,10,10);x.restore();txt(x,'V',qx(vx)+10,qy(vyv)+(a>0?16:-8),P.warm,11,'left','800')}}
  /* roots with expanding rings */
  if(rev>=1)C.rs.forEach(u=>{let q=(w.tm*.9)%1;x.strokeStyle='rgba(34,211,238,'+(1-q)+')';x.lineWidth=2;x.beginPath();x.arc(qx(u),qy(0),5+q*16,0,TAU);x.stroke();glowDot(x,qx(u),qy(0),5,P.cy,12);txt(x,f2(u),qx(u),qy(0)+(f(u+.1)>f(u-.1)?-12:20),P.cy,10,'center','700')});
  /* travelling point + tangent */
  if(rev>=1){let ph=((w.tm-1.5)/7)%2,u=ph<1?-10+20*ph:10-20*(ph-1),v=f(u),sl=2*a*u+b;if(Math.abs(v)<33){let dx=3,ax1=u-dx,ay1=v-sl*dx,ax2=u+dx,ay2=v+sl*dx;line(x,qx(u),qy(v),qx(u),qy(0),'rgba(34,211,238,.35)',1,[3,3]);line(x,qx(ax1),qy(ay1),qx(ax2),qy(ay2),'rgba(255,111,174,.75)',2);glowDot(x,qx(u),qy(v),7,'#fff',16);glowDot(x,qx(u),qy(0),3,P.cy,6)}
   chip(x,'x = '+f2(u)+'   y = '+f2(v)+'   dy/dx = '+f2(sl),12,22)}
  txt(x,'y = '+(a==1?'':a==-1?'−':f2(a))+'x² '+(b<0?'− ':'+ ')+f2(Math.abs(b))+'x '+(c<0?'− ':'+ ')+f2(Math.abs(c)),W-12,22,P.tx,12,'right','700');txt(x,'D = '+f2(b*b-4*a*c),W-12,38,P.mut,11,'right','600')}
};

/* 6) Orbit: Kepler period (T ∝ r^1.5) with a fixed time-compression and a spinning Earth */
const stars=Array.from({length:70},()=>({x:seeded()*W,y:seeded()*H,r:.4+seeded()*1.2,p:seeded()*TAU}));
function og(){let alt=L.alt*1e3,R=6371e3+alt,GM=3.986e14,v=Math.sqrt(GM/R),T=TAU*Math.sqrt(R**3/GM),T0=TAU*Math.sqrt((6371e3+200e3)**3/GM);return{R,v,T,rp:50+L.alt/40000*100,warp:T0/5}}
SC.orb={
 calc(){let G=og();return{r:[[t('ov'),f2(G.v/1e3),'km/s'],[t('op'),f2(G.T/60),'min'],[t('ev'),f2(G.v*Math.SQRT2/1e3),'km/s']],s:`alt=${L.alt} km`}},
 init(){return{tm:0,ang:-Math.PI/2,trail:[],rot:0}},
 step(w,dt){let G=og();w.tm+=dt;w.ang+=TAU/G.T*G.warp*dt;w.rot+=TAU/86164*G.warp*dt},
 draw(x,w){let G=og(),cx=W/2+70,cy=H/2,g=x.createRadialGradient(cx,cy,10,cx,cy,300);g.addColorStop(0,'#10204a');g.addColorStop(1,'#04070f');x.fillStyle=g;x.fillRect(0,0,W,H);
  stars.forEach(s=>{x.globalAlpha=.45+.45*Math.sin(w.tm*1.6+s.p);x.fillStyle='#fff';x.beginPath();x.arc(s.x,s.y,s.r,0,TAU);x.fill()});x.globalAlpha=1;
  /* orbit ring */
  x.strokeStyle='rgba(120,180,255,.32)';x.lineWidth=1.3;x.setLineDash([4,7]);x.beginPath();x.arc(cx,cy,G.rp,0,TAU);x.stroke();x.setLineDash([]);
  /* Earth with atmosphere and drifting continents */
  x.save();x.shadowColor='rgba(80,170,255,.8)';x.shadowBlur=26;x.fillStyle='#0f4c9b';x.beginPath();x.arc(cx,cy,34,0,TAU);x.fill();x.restore();
  x.save();x.beginPath();x.arc(cx,cy,34,0,TAU);x.clip();let eg=x.createRadialGradient(cx-10,cy-12,4,cx,cy,36);eg.addColorStop(0,'#3b9bff');eg.addColorStop(1,'#0b3a7a');x.fillStyle=eg;x.fillRect(cx-40,cy-40,80,80);
  x.fillStyle='rgba(52,190,110,.88)';[[0,-8,13,9],[1.9,6,16,11],[3.8,-14,11,8],[5.1,10,9,7],[2.7,-24,9,5]].forEach(c=>{let a=c[0]+w.rot,X=cx+Math.sin(a)*30,vis=Math.cos(a);if(vis>-.15){x.beginPath();x.ellipse(X,cy+c[1],c[2]*Math.max(.25,vis),c[3],0,0,TAU);x.fill()}});
  let sh=x.createLinearGradient(cx-34,cy,cx+34,cy);sh.addColorStop(0,'rgba(255,255,255,.14)');sh.addColorStop(.5,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,10,.55)');x.fillStyle=sh;x.fillRect(cx-40,cy-40,80,80);x.restore();
  /* satellite */
  let sx=cx+Math.cos(w.ang)*G.rp,sy=cy+Math.sin(w.ang)*G.rp;w.trail.push([sx,sy]);if(w.trail.length>46)w.trail.shift();
  w.trail.forEach((p,i)=>{x.globalAlpha=i/w.trail.length*.55;x.fillStyle=P.cy;x.beginPath();x.arc(p[0],p[1],1+2.2*i/w.trail.length,0,TAU);x.fill()});x.globalAlpha=1;
  let tx=-Math.sin(w.ang),ty=Math.cos(w.ang);arrow(x,sx,sy,sx+tx*34,sy+ty*34,P.warm,2);arrow(x,sx,sy,sx-Math.cos(w.ang)*26,sy-Math.sin(w.ang)*26,P.pink,2);
  x.save();x.translate(sx,sy);x.rotate(w.ang+Math.PI/2);x.fillStyle='#cfe0ff';rr(x,-4,-4,8,8,2);x.fill();x.fillStyle='#4b8bff';x.fillRect(-17,-2,11,4);x.fillRect(6,-2,11,4);x.shadowColor=P.cy;x.shadowBlur=14;x.strokeStyle=P.cy;x.lineWidth=1;x.strokeRect(-4,-4,8,8);x.restore();
  txt(x,'v',sx+tx*40,sy+ty*40+4,P.warm,11,'center','800');txt(x,'g',sx-Math.cos(w.ang)*34,sy-Math.sin(w.ang)*34+4,P.pink,11,'center','800');
  /* HUD */
  let simMin=w.tm*G.warp/60;chip(x,bi('Sim time','সিমুলেশন সময়')+' '+Math.floor(simMin/60)+'h '+String(Math.floor(simMin%60)).padStart(2,'0')+'m',12,22);
  txt(x,bi('1 s on screen = '+Math.round(G.warp/60)+' min','১ সেকেন্ড = '+Math.round(G.warp/60)+' মিনিট'),12,40,P.mut,10,'left','500');
  txt(x,'v = '+f2(G.v/1e3)+' km/s',W-14,22,P.warm,12,'right','700');txt(x,'T = '+f2(G.T/60)+' min',W-14,38,P.tx,12,'right','700');txt(x,bi('not to scale','স্কেল অনুযায়ী নয়'),W-14,H-10,P.mut,10,'right','500')}
};

/* a bright pulse train travelling along a ray (list of points) at a steady speed */
function pulses(x,pts,tm,col){const gap=90,len=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
 for(let d=(tm*110)%gap;;d+=gap){let r=d,i=0;while(i<len.length&&r>len[i])r-=len[i++];if(i>=len.length)break;let a=pts[i],b=pts[i+1],q=r/len[i];glowDot(x,a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,3,col,10)}}
/* 7) Lenses and mirrors. Signed f: + converging, − diverging. 1/f = 1/v + 1/u, v + means a real image. */
function optic(mirror,sign){
 const g=()=>{const u=L.u,f=sign*L.f,inf=Math.abs(u-f)<.01,v=inf?Infinity:u*f/(u-f);return{u,f,v,inf,m:-v/u}};
 return{
 calc(){const G=g(),a=Math.abs(G.m);return{r:[[bi('Image distance v','প্রতিবিম্বের দূরত্ব v'),G.inf?'∞':f2(G.v),'cm'],[bi('Magnification','বিবর্ধন'),G.inf?'∞':f2(a),'×'],[bi('Image','প্রতিবিম্ব'),G.inf?bi('at infinity','অসীমে'):(G.v>0?bi('real, inverted','বাস্তব, উল্টো'):bi('virtual, upright','অবাস্তব, সোজা'))+', '+(Math.abs(a-1)<.01?bi('same size','সমান'):a>1?bi('bigger','বড়'):bi('smaller','ছোট')),'']],s:`u=${G.u}, f=${Math.abs(G.f)}`}},
 init(){return{tm:0}},step(w,dt){w.tm+=dt},
 draw(x,w){backdrop(x,1);const G=g(),k=4,cx=300,y=150,h=40,top=y-h,ox=cx-G.u*k,out=mirror?0:W;line(x,0,y,W,y,P.ax,1);
  x.beginPath();
  if(mirror){const d=sign>0?-22:22;x.moveTo(cx+d,y-110);x.quadraticCurveTo(cx-d,y,cx+d,y+110);x.strokeStyle=P.cy;x.lineWidth=4;x.stroke();for(let t=.05;t<1;t+=.075){const px=cx+d*(1-4*t*(1-t)),py=y-110+220*t;line(x,px+2,py,px+10,py+7,P.mut,1)}}
  else{x.moveTo(cx-(sign>0?0:15),y-105);if(sign>0){x.quadraticCurveTo(cx+26,y,cx,y+105);x.quadraticCurveTo(cx-26,y,cx,y-105)}else{x.lineTo(cx+15,y-105);x.quadraticCurveTo(cx-3,y,cx+15,y+105);x.lineTo(cx-15,y+105);x.quadraticCurveTo(cx+3,y,cx-15,y-105)}x.closePath();x.fillStyle='rgba(34,211,238,.2)';x.fill();x.strokeStyle=P.cy;x.lineWidth=1;x.stroke()}
  const mark=(X,s,col)=>{glowDot(x,X,y,3.5,col);txt(x,s,X,y+18,col,12,'center','800')};
  if(mirror){const side=sign>0?-1:1;mark(cx,'P','#ffffff');mark(cx+side*L.f*k,'F',P.warm);mark(cx+side*2*L.f*k,'C',P.cy)}
  else{mark(cx,'O','#ffffff');[-1,1].forEach(d=>{mark(cx+d*L.f*k,'F',P.warm);mark(cx+d*2*L.f*k,'2F',P.cy)})}
  const ix=mirror?cx-G.v*k:cx+G.v*k,iy=y-G.m*h,hit=[[top,P.warm],[y,P.pink]];if(!G.inf)hit.push([iy,P.ok]);
  hit.forEach(([py,col])=>{const s=G.inf?h/(G.u*k):(iy-py)/(ix-cx)*(mirror?-1:1),path=[[ox,top],[cx,py],[out,py+s*Math.abs(out-cx)]];
   for(let i=1;i<path.length;i++)line(x,path[i-1][0],path[i-1][1],path[i][0],path[i][1],col,2);
   if(!G.inf&&G.v<0)line(x,cx,py,ix,iy,col,1,[5,5]);
   pulses(x,path,w.tm,col)});
  arrow(x,ox,y,ox,top,P.ok,3);txt(x,bi('Object','বস্তু'),ox,y+34,P.ok,11,'center');
  if(!G.inf){arrow(x,ix,y,ix,iy,P.bad,3);txt(x,bi('Image','প্রতিবিম্ব'),ix,y+48,P.bad,11,'center')}
 }};
}
SC.lens=optic(false,1);SC.clens=optic(false,-1);SC.cmir=optic(true,1);SC.vmir=optic(true,-1);
/* 8) Travelling wave: v = f·λ */
SC.wave={
 calc(){return{r:[[bi('Wave speed v','তরঙ্গ বেগ v'),f2(L.fr*L.wl),'m/s'],[t('per'),f2(1/L.fr),'s']],s:`f=${L.fr}, λ=${L.wl}`}},
 init(){return{tm:0}},step(w,dt){w.tm+=dt},
 draw(x,w){backdrop(x,1);const Y=X=>150-L.am*Math.sin(TAU*(X/(L.wl*100)-L.fr*w.tm));line(x,0,150,W,150,P.ax,1,[4,4]);
  x.beginPath();for(let X=0;X<=W;X+=3)X?x.lineTo(X,Y(X)):x.moveTo(X,Y(X));x.strokeStyle=P.cy;x.lineWidth=3;x.stroke();
  for(let X=20;X<W;X+=40)glowDot(x,X,Y(X),4,X===300?P.warm:P.tx,8);
  txt(x,bi('Each dot only moves up and down','প্রতিটি বিন্দু শুধু ওঠানামা করে'),12,22,P.mut,12)}
};
/* 9) Photosynthesis: simplified saturation model */
const phRate=()=>40*(L.li/(L.li+30))*(L.co/(L.co+.04));
SC.photo={
 calc(){return{r:[[bi('Oxygen bubbles (model)','অক্সিজেন বুদবুদ (মডেল)'),f2(phRate()),bi('per min','প্রতি মিনিটে')]],s:`light=${L.li}%, CO₂=${L.co}%`}},
 init(){return{tm:0,b:0}},step(w,dt){w.tm+=dt;w.b+=dt*phRate()/60},
 draw(x,w){backdrop(x);glowDot(x,70,60,26,'rgba(255,214,90,'+(.15+L.li/120)+')',L.li/2);
  rr(x,210,40,180,240,12);x.fillStyle='rgba(56,160,220,.25)';x.fill();line(x,300,275,300,130,'#3f8f3a',5);
  for(let i=0;i<6;i++){x.beginPath();x.ellipse(300+(i%2?24:-24),255-i*23,27,9,i%2?-.4:.4,0,TAU);x.fillStyle='#65c94a';x.fill()}
  if(L.li>0)for(let i=0;i<10;i++){let p=w.b-i*.1;if(p>0){p%=1;x.beginPath();x.arc(300+Math.sin(i*4+p*9)*14,135-p*85,4,0,TAU);x.strokeStyle='#e0f7ff';x.lineWidth=1.5;x.stroke()}}}
};

/* ---------- engine ---------- */
let RUN=false,RAF=0,LAST=0,USERPAUSED=false;
function cv(){return document.getElementById('cv')}
function ctx(c){let d=Math.min(2,window.devicePixelRatio||1),pw=Math.round(W*d);if(c.width!==pw){c.width=pw;c.height=Math.round(H*d)}let x=c.getContext('2d');x.setTransform(c.width/W,0,0,c.height/H,0,0);return x}
function ensure(){if(!world||worldEx!==L.ex){world=SC[L.ex].init();worldEx=L.ex}return world}
function frame(){let c=cv();if(!c)return;let w=ensure(),x=ctx(c);x.save();SC[L.ex].draw(x,w);x.restore()}
function results(){let c=SC[L.ex].calc();LR=c.r;LS=c.s;let h='<table>'+LR.map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b> ${r[2]}</td></tr>`).join('')+'</table>';let el=document.getElementById('res');if(el&&h!==lastRes){el.innerHTML=h;lastRes=h}}
/* restart-type scenes begin again when a parameter changes; continuous ones keep flowing */
const RESTART={proj:1,pen:1,ph:1};
window.labDraw=function(){let c=cv();if(!c)return;lastRes='';if(!world||worldEx!==L.ex||RESTART[L.ex]){world=SC[L.ex].init();worldEx=L.ex}results();frame()};
function loop(now){if(!RUN)return;let dt=LAST?Math.min((now-LAST)/1000,.05):0;LAST=now;LABTIME+=dt;if(cv()){SC[L.ex].step(ensure(),dt);frame()}RAF=requestAnimationFrame(loop)}
function setBtn(){let b=document.getElementById('lab-run');if(b)b.textContent=RUN?t('pauselab'):t('runlab')}
window.labStart=function(){if(RUN)return;RUN=true;LAST=0;setBtn();RAF=requestAnimationFrame(loop)};
window.labStop=function(){RUN=false;if(RAF)cancelAnimationFrame(RAF);RAF=0;LAST=0;setBtn()};
window.labToggle=function(){if(RUN){USERPAUSED=true;labStop()}else{USERPAUSED=false;labStart()}};
window.labReset=function(){world=SC[L.ex].init();worldEx=L.ex;LABTIME=0;results();frame()};
window.labPick=function(k){labStop();L.ex=k;LABTIME=0;world=null;USERPAUSED=false;R()};
/* called by R() after the lab view is painted */
window.labAuto=function(){labDraw();setBtn();if(!USERPAUSED&&!reduce())labStart()};
window.labRec=function(){S.labs.push({ex:L.ex,v:LS,r:LR.map(r=>r[1]+' '+r[2]).join(', ')});if(S.labs.length>60)S.labs.shift();save();R()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)LAST=0});
})();
