/* TIAMOK: ESCAPE — first-person 3D horror maze (raycasting). Replaces Tiamok Nova. Uses the same play-time bank. */
(function(){
'use strict';
const RW=320,RH=200,FOV=Math.PI/3,TAU=Math.PI*2,rnd=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),B=(a,b)=>S.lang=='bn'?b:a;
if(!document.getElementById('hz-css')){const st=document.createElement('style');st.id='hz-css';st.textContent=`#hz-root{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#hz-canvas{width:min(100vw,160dvh);height:auto;aspect-ratio:8/5;image-rendering:pixelated;touch-action:none;display:block}#hz-root .hz-btn{position:absolute;width:46px;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(20,30,50,.5);color:#fff;font-size:20px;touch-action:none;padding:0;z-index:4;-webkit-tap-highlight-color:transparent}#hz-root .hz-btn:active{background:rgba(75,139,255,.6)}#hz-root .hz-pad{position:absolute;left:14px;bottom:12px;width:138px;height:92px;z-index:4}#hz-root .hz-act{position:absolute;right:14px;bottom:12px;display:flex;gap:8px;z-index:4}#hz-root .hz-act .hz-btn{position:static;width:38px;height:38px;border-radius:50%;font-size:16px}#hz-root .hz-menu{display:none;position:absolute;inset:0;z-index:6;background:rgba(0,0,0,.6);align-items:center;justify-content:center}#hz-root.hz-p .hz-menu{display:flex}#hz-root .hz-card{display:flex;flex-direction:column;gap:10px;align-items:center;padding:16px 22px;border-radius:16px;background:rgba(14,18,34,.92);border:1px solid rgba(255,255,255,.2)}#hz-root .hz-t{color:#fff;font:800 18px system-ui,sans-serif}#hz-root .hz-mb{min-width:190px;height:44px;border-radius:12px;border:0;background:#2b4bb8;color:#fff;font:700 15px system-ui,sans-serif;touch-action:manipulation}#hz-root .hz-mb.hz-ex{background:#8a1f2a}#hz-root .hz-x{top:8px;right:10px;width:34px;height:34px;border-radius:50%;font-size:14px}#hz-root .hz-clock{position:absolute;top:6px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,.65);font:700 11px system-ui,sans-serif;z-index:4;pointer-events:none}#hz-root .hz-rot{display:none;position:absolute;inset:0;z-index:10;background:#000;color:#fff;align-items:center;justify-content:center;font:700 18px system-ui,sans-serif;text-align:center;padding:20px}@media (orientation:portrait){#hz-root .hz-rot{display:flex}}@media (pointer:fine){#hz-root .hz-pad{display:none}}#hz-story{position:fixed;inset:0;z-index:2147483100;background:radial-gradient(circle at 50% 35%,#1d0808,#000 72%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#ddd;font-family:system-ui,'Noto Sans Bengali',sans-serif;text-align:center;padding:16px;overflow:hidden}.hs-sc{font-size:min(20vh,84px);height:24vh;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 18px rgba(255,80,40,.35))}.hs-tx{max-width:min(92vw,640px);font-size:clamp(14px,3.3vh,20px);line-height:1.5;min-height:6.5em;white-space:pre-line}.hs-nx{background:#8a1f2a;color:#fff;border:0;border-radius:12px;padding:10px 26px;font:700 15px system-ui,sans-serif}.hs-sk{position:absolute;top:10px;right:12px;background:none;border:0;color:#aaa;font:600 13px system-ui,sans-serif;padding:8px}.hz-flick{animation:hzf 1.4s infinite}.hz-pulse{animation:hzp 1.8s ease-in-out infinite}.hz-fall{animation:hzd 2.8s ease-in infinite}.hz-eyes{animation:hze 2.2s ease-in-out infinite}@keyframes hzf{0%,100%{opacity:1}40%{opacity:.35}60%{opacity:.9}80%{opacity:.5}}@keyframes hzp{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.18);filter:brightness(1.6)}}@keyframes hzd{0%{transform:translateY(-14vh) rotate(0);opacity:1}100%{transform:translateY(16vh) rotate(300deg);opacity:0}}@keyframes hze{0%,100%{opacity:0;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}`;document.head.appendChild(st)}
let cv,cx,raf=0,Z=null,lt=0,AC=null,K={},P={},hb=0,fs=0,vg=null,zb=new Float32Array(RW),sprint=0;
function tone(f,d,ty,v,sl){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();let o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,sl),n+d);g.gain.setValueAtTime(v||.05,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(_){}}
const buzz=p=>{try{arcadeBuzz(p)}catch(_){}};
const TH=[{n:['The Crypt','ক্রিপ্ট'],w:[86,70,60],fl:'#1d120c',ce:'#030103',rooms:0,br:.33},{n:['The Asylum','অ্যাসাইলাম'],w:[96,112,104],fl:'#10181a',ce:'#050808',rooms:6,br:.25},{n:['The Catacombs','ক্যাটাকম্ব'],w:[100,98,112],fl:'#14141c',ce:'#020206',rooms:3,br:.6},{n:['The Rot','দ্য রট'],w:[112,52,60],fl:'#220c10',ce:'#080204',rooms:2,br:.4}];
const CR=[{n:['The Stalker','স্টকার'],sp:1,lt:1.08,sc:.4,h:1,wf:1,col:'#070203',ey:'#ff1a1a'},{n:['The Crawler','ক্রলার'],sp:1.2,lt:1.08,sc:.4,h:.5,wf:1.5,col:'#0c0b03',ey:'#ffd000',rs:1},{n:['The Wraith','রেথ'],sp:.8,lt:1.3,sc:.6,h:1.05,wf:1,col:'rgba(150,170,210,.55)',ey:'#7dfcff'},{n:['The Brute','ব্রুট'],sp:.9,lt:1.08,sc:.4,h:1.3,wf:1.3,col:'#1a0a0a',ey:'#ff7a00',ch:1}];
function gen(n,th){const w=2*n+1,m=Array.from({length:w},()=>Array(w).fill(1)),st=[[1,1]];m[1][1]=0;
 while(st.length){let[x,y]=st[st.length-1],d=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>m[y+b]&&m[y+b][x+a]===1).sort(()=>rnd()-.5);if(!d.length){st.pop();continue}let[a,b]=d[0];m[y+b/2][x+a/2]=0;m[y+b][x+a]=0;st.push([x+a,y+b])}
 for(let i=0;i<n*n*th.br;i++){let x=1+(rnd()*(w-2)|0),y=1+(rnd()*(w-2)|0);if(m[y][x]&&((m[y][x-1]===0&&m[y][x+1]===0)!==(m[y-1][x]===0&&m[y+1][x]===0)))m[y][x]=0}for(let k=0;k<th.rooms;k++){let rx=1+2*(rnd()*(n-1)|0),ry=1+2*(rnd()*(n-1)|0);for(let a=0;a<3;a++)for(let b=0;b<3;b++)m[ry+b][rx+a]=0}return m}
function bfs(m,sx,sy){const w=m.length,d=Array.from({length:w},()=>Array(w).fill(-1)),q=[[sx,sy]];d[sy][sx]=0;for(let i=0;i<q.length;i++){let[x,y]=q[i];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){let X=x+a,Y=y+b;if(m[Y]&&m[Y][X]===0&&d[Y][X]<0){d[Y][X]=d[y][x]+1;q.push([X,Y])}}}return d}
function newLevel(L,keep){const th=TH[(L-1)%4],cr=CR[(L-1)%4],n=Math.min(10+L*3,22),m=gen(n,th),w=m.length,d=bfs(m,1,1),cells=[];
 for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++)if(m[y][x]===0&&d[y][x]>n)cells.push([x,y,d[y][x]]);cells.sort(()=>rnd()-.5);
 const keys=[];for(const c of cells){if(keys.length<3&&keys.every(k=>Math.abs(k.x-c[0])+Math.abs(k.y-c[1])>n/1.5)&&!(c[0]==w-2&&c[1]==w-2))keys.push({x:c[0]+.5,y:c[1]+.5,got:0})}
 const used=new Set(keys.map(k=>(k.x|0)+','+(k.y|0)));const rest=cells.filter(c=>!used.has(c[0]+','+c[1]));const nl=Math.min(9,3+L),nb=Math.min(7,3+L),lk=rest.slice(0,nl).map(c=>({x:c[0]+.5,y:c[1]+.5})),bt=rest.slice(nl,nl+nb).map(c=>({x:c[0]+.5,y:c[1]+.5,got:0}));
 let far=cells.reduce((a,c)=>c[2]>a[2]?c:a,[1,1,0]);
 Z={m,w,L,x:1.5,y:1.5,a:0,keys,got:0,th,cr,lk,bt,oc:cells,on:1,bat:1,lf:1,hid:0,hc:0,hx:1.5,hy:1.5,mon:{x:far[0]+.5,y:far[1]+.5,sp:(.85+L*.1)*cr.sp,wake:7,f:null,ft:0,sn:0,wp:null,wt:0,tc:0,rest:0},ex:{x:w-1.5,y:w-1.5},st:1,t:0,fl:1,danger:0,msg:B('Level '+L+' · '+th.n[0]+' · '+cr.n[0]+' hunts you','লেভেল '+L+' · '+th.n[1]+' · '+cr.n[1]+' তোমাকে খুঁজছে'),mt:5,over:false,flash:0,best:keep||0}}
const wall=(x,y)=>Z.m[y|0][x|0]!==0,free=(x,y)=>{const r=.22;return!wall(x-r,y-r)&&!wall(x+r,y-r)&&!wall(x-r,y+r)&&!wall(x+r,y+r)};
function step(dt){const z=Z;z.t+=dt;if(z.mt>0)z.mt-=dt;if(z.flash>0)z.flash-=dt*1.5;z.fl=rnd()<.03?.35+rnd()*.4:Math.min(1,z.fl+dt*6);if(z.hc>0)z.hc-=dt;if(z.on){z.bat=Math.max(0,z.bat-dt*.011);if(z.bat<=0){z.on=0;z.msg=B('Battery dead… find a battery','ব্যাটারি শেষ… ব্যাটারি খোঁজো');z.mt=3}}z.lf=z.on&&z.bat<.2&&rnd()<.15?.35:1;
 let fw=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0),sd=(K.d?1:0)-(K.a?1:0);if(K.arrowleft)z.a-=1.9*dt;if(K.arrowright)z.a+=1.9*dt;
 for(const k in P){const p=P[k];if(p.z=='m'){fw+=-p.vy;sd+=p.vx}}
 if(z.hid){fw=0;sd=0}let l=Math.hypot(fw,sd);if(l>1){fw/=l;sd/=l}
 let run=(K.shift||sprint)&&z.st>0&&l>.2;z.st=cl(z.st+(run?-.25:.18)*dt,0,1);if(z.st<=0)sprint=0;
 let v=(run?3.5:2.2)*dt,c=Math.cos(z.a),s=Math.sin(z.a),mx=(c*fw-s*sd)*v,my=(s*fw+c*sd)*v;
 if(free(z.x+mx,z.y))z.x+=mx;if(free(z.x,z.y+my))z.y+=my;
 if(l>.2){fs-=dt;if(fs<=0){fs=run?.28:.45;tone(80+rnd()*25,.06,'square',.012)}}
 for(const k of z.keys)if(!k.got&&Math.hypot(k.x-z.x,k.y-z.y)<.55){k.got=1;z.got++;z.msg=B('Key '+z.got+'/3 found','চাবি '+z.got+'/৩ পাওয়া গেছে');z.mt=2.5;tone(900,.3,'triangle',.07,1500);buzz(30);if(z.got==3){z.msg=B('The gate is open! Run!','গেট খুলেছে! দৌড়াও!');tone(200,.8,'sawtooth',.05,90)}}
for(const b of z.bt)if(!b.got&&Math.hypot(b.x-z.x,b.y-z.y)<.55){b.got=1;z.bat=Math.min(1,z.bat+.5);z.msg=B('Battery found','ব্যাটারি পাওয়া গেছে');z.mt=2;tone(700,.2,'triangle',.06,1000)}
 if(Math.hypot(z.ex.x-z.x,z.ex.y-z.y)<.7){if(z.got==3){let nl=z.L+1,b=Math.max(z.best,z.L);let a=S.arcade;if(a&&b>(a.hbest||0)){a.hbest=b;save()}newLevel(nl,b);Z.msg=B('Escaped! ','পালিয়েছ! ')+Z.msg;Z.mt=4;tone(440,.6,'triangle',.07,880);return}else if(z.mt<=0){z.msg=B('The gate is sealed… find all 3 keys','গেট বন্ধ… ৩টি চাবিই খোঁজো');z.mt=2}}
 const M=z.mon;if(z.cr.rs){M.tc+=dt;if(M.tc>9){M.tc=0;M.rest=1.8}}if(M.rest>0)M.rest-=dt;if(z.t<M.wake){M.wake-=0}else{M.ft-=dt;if(M.ft<=0){M.ft=.25;if(z.hid){M.wt-=.25;if(!M.wp||M.wt<=0||Math.hypot(M.wp[0]+.5-M.x,M.wp[1]+.5-M.y)<.8){M.wp=z.oc[rnd()*z.oc.length|0];M.wt=6}M.f=bfs(z.m,M.wp[0],M.wp[1])}else M.f=bfs(z.m,z.x|0,z.y|0)}
  if(M.f){let cxm=M.x|0,cym=M.y|0,best=null,bd=M.f[cym][cxm];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){let X=cxm+a,Y=cym+b;if(z.m[Y][X]===0&&M.f[Y][X]>=0&&M.f[Y][X]<bd){bd=M.f[Y][X];best=[X+.5,Y+.5]}}
   let tx=best?best[0]:(z.hid?M.x:z.x),ty=best?best[1]:(z.hid?M.y:z.y),dx=tx-M.x,dy=ty-M.y,d=Math.hypot(dx,dy)||1,sp=M.sp*(Math.hypot(M.x-z.x,M.y-z.y)<2.5?1.25:1)*(z.on?z.cr.lt:1)*(z.cr.ch&&Math.hypot(M.x-z.x,M.y-z.y)<3.5?1.35:1)*(M.rest>0?0:1)*dt;M.x+=dx/d*Math.min(sp,d);M.y+=dy/d*Math.min(sp,d)}}
 let md=Math.hypot(M.x-z.x,M.y-z.y);z.danger=z.t<M.wake?0:cl(1-md/7,0,1);if(z.hid&&md<1.2){M.sn+=dt;if(M.sn>2.2){M.sn=0;if(rnd()<z.cr.sc)md=0;else{M.wp=null;tone(70,.7,'sawtooth',.06,40)}}}else M.sn=0;
 if(z.t>=M.wake&&!M.seen){M.seen=1;tone(70,1.2,'sawtooth',.06,35);z.msg=B('Something is awake…','কিছু একটা জেগে উঠেছে…');z.mt=3}
 hb-=dt;if(hb<=0&&z.danger>0){hb=1.1-z.danger*.75;tone(62,.14,'sine',.14,38);setTimeout(()=>tone(55,.12,'sine',.1,35),160);buzz(z.danger>.6?25:0)}
 if(md<(z.hid?.3:.55)){z.over=true;z.flash=1;let b=Math.max(z.best,z.L-1),a=S.arcade;if(a&&b>(a.hbest||0)){a.hbest=b;save()}tone(120,1,'sawtooth',.12,25);tone(900,.5,'square',.06,60);buzz([300])}}
function render(run){const z=Z,x=cx;
 x.fillStyle=z.th.ce;x.fillRect(0,0,RW,RH/2);let g=x.createLinearGradient(0,RH/2,0,RH);g.addColorStop(0,'#000');g.addColorStop(1,z.th.fl);x.fillStyle=g;x.fillRect(0,RH/2,RW,RH/2);
 for(let c=0;c<RW;c++){let a=z.a+(c/RW-.5)*FOV,dx=Math.cos(a),dy=Math.sin(a),mx=z.x|0,my=z.y|0,ddx=Math.abs(1/dx),ddy=Math.abs(1/dy),sx=dx<0?-1:1,sy=dy<0?-1:1,sdx=(dx<0?z.x-mx:mx+1-z.x)*ddx,sdy=(dy<0?z.y-my:my+1-z.y)*ddy,side=0;
  while(z.m[my][mx]===0){if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}}
  let raw=side?sdy-ddy:sdx-ddx,d=Math.max(.05,raw*Math.cos(a-z.a)),wx=(side?z.x+raw*dx:z.y+raw*dy);wx-=Math.floor(wx);zb[c]=d;
  let h=RH/d,li=cl(z.on?1.7/(1+d*d*.28)*(1+.9*Math.max(0,1-Math.abs(c-RW/2)/(RW*.3)))*z.fl*z.lf:.3/(1+d*d*.7),0,1.15)*(side?.72:1),mo=(wx*5%1)<.08?.5:1,hs=((mx*73856093^my*19349663)>>>0)%9,bl=hs==0&&wx>.15&&wx<.85;
  let W3=z.th.w,r=(bl?120:W3[0])*mo*li,gg=(bl?10:W3[1])*mo*li,b2=(bl?8:W3[2])*mo*li;x.fillStyle=`rgb(${r|0},${gg|0},${b2|0})`;x.fillRect(c,(RH-h)/2,1,h);
  if(bl){x.fillStyle=`rgba(80,0,0,${.7*li})`;x.fillRect(c,(RH-h)/2+h*.3,1,h*.35*(.4+(wx*7%1)))}}
 const sp=[{k:'g',x:z.ex.x,y:z.ex.y}];for(const k of z.keys)if(!k.got)sp.push({k:'k',x:k.x,y:k.y});if(z.t>=z.mon.wake||1)sp.push({k:'m',x:z.mon.x,y:z.mon.y});
 for(const l of z.lk)if(!(z.hid&&Math.hypot(l.x-z.x,l.y-z.y)<.3))sp.push({k:'l',x:l.x,y:l.y});for(const b of z.bt)if(!b.got)sp.push({k:'b',x:b.x,y:b.y});
 sp.forEach(s=>s.d=Math.hypot(s.x-z.x,s.y-z.y));sp.sort((a,b)=>b.d-a.d);
 for(const s of sp){let df=Math.atan2(s.y-z.y,s.x-z.x)-z.a;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)>FOV*.8)continue;
  let pd=s.d*Math.cos(df),sz=RH/Math.max(.1,pd),sxp=(.5+df/FOV)*RW,sw=sz*(s.k=='m'?.9*z.cr.wf:.5),x0=sxp-sw/2,mid=RH/2,lit=cl(1.7/(1+pd*pd*.28),0,1);
  for(let i=0;i<sw;i++){let col=(x0+i)|0;if(col<0||col>=RW||zb[col]<pd)continue;let u=i/sw-.5,au=Math.abs(u)*2;
   if(s.k=='m'){let T=mid+sz*.45-sz*.95*z.cr.h,Hh=sz*.95*z.cr.h,R=(t0,t1,f)=>{x.fillStyle=f;x.fillRect(col,T+t0*Hh,1,(t1-t0)*Hh)};
    if(au<.28)R(0,.17,z.cr.col);if(au<.45)R(.17,.62,z.cr.col);if(au>=.4&&au<.95)R(.2,.7+(au-.45)*.5,z.cr.col);if(au<.4&&au>.08)R(.62,1,z.cr.col);
    if(au<.2)R(.04,.15,`rgb(${150*lit+40|0},${140*lit+36|0},${128*lit+32|0})`);if(au>.05&&au<.13)R(.065,.1,z.cr.ey)}
   else if(s.k=='k'){let cy=mid+sz*.15+Math.sin(z.t*3+s.x)*sz*.03,hh=sz*.14*(1-au);x.fillStyle='rgba(255,215,80,.14)';x.fillRect(col,cy-sz*.3,1,sz*.6);x.fillStyle='#ffd54a';x.fillRect(col,cy-hh,1,hh*2)}
   else if(s.k=='l'){x.fillStyle=`rgb(${30*lit+14|0},${44*lit+18|0},${52*lit+22|0})`;x.fillRect(col,mid-sz*.42,1,sz*.9);if(i%7<1){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(col,mid-sz*.42,1,sz*.9)}}
   else if(s.k=='b'){let cy=mid+sz*.3+Math.sin(z.t*4+s.y)*sz*.02,hh=sz*.12;x.fillStyle='rgba(90,255,150,.16)';x.fillRect(col,cy-sz*.2,1,sz*.4);x.fillStyle='#4be28a';x.fillRect(col,cy-hh,1,hh*2)}
   else{x.fillStyle=z.got==3?`rgba(60,255,140,${.55+.25*Math.sin(z.t*5)})`:'rgba(120,10,10,.75)';x.fillRect(col,mid-sz*.45,1,sz*.95)}}}
 if(!vg){vg=x.createRadialGradient(RW/2,RH/2,RH*.25,RW/2,RH/2,RW*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.92)')}
 x.fillStyle=vg;x.fillRect(0,0,RW,RH);
 if(z.danger>0){x.fillStyle=`rgba(140,0,0,${z.danger*.22*(.6+.4*Math.sin(z.t*10))})`;x.fillRect(0,0,RW,RH)}
 x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<70;i++)x.fillRect(rnd()*RW,rnd()*RH,1,1);
if(z.hid){x.fillStyle='#050302';x.fillRect(0,0,RW,RH*.42);x.fillRect(0,RH*.58,RW,RH*.42);x.fillRect(0,0,34,RH);x.fillRect(RW-34,0,34,RH);x.fillStyle='rgba(70,58,52,.4)';for(let i=34;i<RW-34;i+=6)x.fillRect(i,RH*.42,1,RH*.16)}
 if(z.flash>0){x.fillStyle=`rgba(200,0,0,${z.flash})`;x.fillRect(0,0,RW,RH)}
 const T=(s,X,Y,sz,c,al)=>{x.font='700 '+sz+'px system-ui,"Noto Sans Bengali",sans-serif';x.fillStyle=c;x.textAlign=al||'left';x.fillText(s,X,Y)};
 T('🗝 '+z.got+'/3   LV '+z.L,6,12,10,'#ffd54a');x.fillStyle='rgba(255,255,255,.2)';x.fillRect(6,RH-10,60,4);x.fillStyle=z.st<.25?'#ff5d5d':'#9be7ff';x.fillRect(6,RH-10,60*z.st,4);
if(!z.hid&&!z.over){let tg=z.got<3?z.keys.filter(k=>!k.got).sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y))[0]:z.ex;if(tg){let df=Math.atan2(tg.y-z.y,tg.x-z.x)-z.a;x.save();x.translate(RW/2,18);x.rotate(df);x.fillStyle='rgba(255,213,74,.55)';x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(-5,5);x.closePath();x.fill();x.restore()}}
 T('🔦',70,RH-5,9,z.on?'#ffe9a0':'#666');x.fillStyle='rgba(255,255,255,.2)';x.fillRect(82,RH-10,50,4);x.fillStyle=z.bat<.2?'#ff5d5d':'#ffe9a0';x.fillRect(82,RH-10,50*z.bat,4);
 if(!z.hid&&!z.over&&z.lk.some(l=>Math.hypot(l.x-z.x,l.y-z.y)<.9))T(B('Press E / tap HIDE to hide','লুকাতে E চাপো / HIDE ট্যাপ করো'),RW/2,RH-34,10,'#9be7ff','center');if(z.hid)T(B('Hiding… stay quiet (E / HIDE to leave)','লুকিয়ে আছ… চুপ (বের হতে E / HIDE)'),RW/2,RH-34,10,'#9be7ff','center');
 if(z.mt>0&&!z.over)T(z.msg,RW/2,RH-22,10,'rgba(235,235,235,'+cl(z.mt,0,1)+')','center');
 if(z.over||!run){x.fillStyle='rgba(0,0,0,.78)';x.fillRect(0,0,RW,RH);
  if(z.over){T(B('IT CAUGHT YOU','ওটা তোমাকে ধরে ফেলেছে'),RW/2,85,22,'#e11','center');T(B('Reached level ','লেভেল ')+z.L,RW/2,108,11,'#ddd','center');T(B('Tap to try again','আবার চেষ্টা করতে ট্যাপ করো'),RW/2,135,11,'#ffd54a','center')}
  else{T('⏸ '+B('PAUSED','বিরতি'),RW/2,100,22,'#ddd','center')}}}
function loop(n){raf=requestAnimationFrame(loop);if(!cv||!cv.isConnected){cancelAnimationFrame(raf);raf=0;return}
 let dt=Math.min((n-lt)/1000||0,.05);lt=n;let run=!!(S.arcade&&S.arcade.run&&view==='arcade');if(run&&!Z.over)step(dt);render(run);const rt=document.getElementById('hz-root');if(rt)rt.classList.toggle('hz-p',!run&&!Z.over)}
function bind(){if(cv._h)return;cv._h=1;cv.style.touchAction='none';
 cv.addEventListener('pointerdown',ev=>{if(!S.arcade||!S.arcade.run)return;if(Z.over){newLevel(Z.L,Z.best);return}
  let r=cv.getBoundingClientRect(),X=ev.clientX-r.left;P[ev.pointerId]={z:'l',x:ev.clientX,y:ev.clientY,ox:ev.clientX,oy:ev.clientY,vx:0,vy:0};try{cv.setPointerCapture(ev.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',ev=>{let p=P[ev.pointerId];if(!p)return;if(p.z=='m'){let dx=(ev.clientX-p.ox)/45,dy=(ev.clientY-p.oy)/45,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}p.vx=dx;p.vy=dy}else{Z.a+=(ev.clientX-p.x)*.012;p.x=ev.clientX}});
 const up=ev=>{delete P[ev.pointerId]};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
if(!window._hzKeys){window._hzKeys=1;
 addEventListener('keydown',ev=>{if(view!=='arcade'||!S.arcade||!S.arcade.run||!Z)return;let k=ev.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))ev.preventDefault();if(Z.over&&k=='enter'){newLevel(Z.L,Z.best);return}if(k=='e')HZe();if(k=='f')HZf();K[k]=1});
 addEventListener('keyup',ev=>{K[ev.key.toLowerCase()]=0});addEventListener('blur',()=>{K={};P={};sprint=0})}
const SL=[{e:'📚🕯️',a:'hz-flick',t:['Tiamok loved to study late at night, alone in his little room.','টিয়ামোক রাতে একা নিজের ছোট্ট ঘরে পড়তে ভালোবাসত।']},{e:'📖',a:'hz-pulse',t:['One night his old book began to glow. The pages turned by themselves…','এক রাতে তার পুরনো বইটা জ্বলে উঠল। পাতাগুলো নিজে নিজেই উল্টাতে লাগল…']},{e:'🧑‍🎓',a:'hz-fall',t:['The floor vanished. Tiamok fell, and fell, into the dark.','মেঝে মিলিয়ে গেল। টিয়ামোক পড়তে পড়তে অন্ধকারে হারিয়ে গেল।']},{e:'👁️ 👁️',a:'hz-eyes',t:['He woke up in a maze that changes every time. And something here is hunting him.','সে জেগে উঠল এক গোলকধাঁধায়, যা প্রতিবার বদলে যায়। আর কিছু একটা তাকে শিকার করছে।']},{e:'🗝️🚪',a:'hz-pulse',t:['The only way out: find 3 keys and open the gate. The more you study, the more time you give Tiamok to escape.','বেরোনোর একটাই পথ: ৩টি চাবি খুঁজে গেট খোলা। তুমি যত পড়বে, টিয়ামোক পালানোর তত বেশি সময় পাবে।']},{e:'🎮',a:'hz-pulse',t:['HOW TO PLAY\n◀ ▲ ▼ ▶  move and turn · drag the screen to look\n🏃 sprint (uses stamina) · 🔦 flashlight (battery!)\n🫥 hide in blue lockers · green boxes = batteries\n🗝 find 3 keys, then run to the green gate\nThe arrow at the top points to your goal.','কীভাবে খেলবে\n◀ ▲ ▼ ▶  চলা ও ঘোরা · স্ক্রিনে টেনে চারদিক দেখো\n🏃 দৌড় (শক্তি খরচ) · 🔦 টর্চ (ব্যাটারি!)\n🫥 নীল লকারে লুকাও · সবুজ বাক্স = ব্যাটারি\n🗝 ৩টি চাবি খুঁজে সবুজ গেটে দৌড়াও\nওপরের তীরটা লক্ষ্যের দিক দেখায়।']}];
function showStory(done){if(document.getElementById('hz-story'))return;let i=0,tm=0,ty=0,full=[];const d=document.createElement('div');d.id='hz-story';d.innerHTML='<div class="hs-sc"></div><div class="hs-tx"></div><button class="hs-nx"></button><button class="hs-sk"></button>';document.body.appendChild(d);document.body.style.overflow='hidden';
 const sc=d.querySelector('.hs-sc'),tx=d.querySelector('.hs-tx'),nx=d.querySelector('.hs-nx'),sk=d.querySelector('.hs-sk');sk.textContent=B('Skip ›','এড়াও ›');
 const fin=()=>{clearInterval(ty);clearTimeout(tm);d.remove();if(!document.getElementById('hz-root'))document.body.style.overflow='';done&&done()};
 const nxt=()=>{if(i>=SL.length-1)return fin();i++;show()};
 const show=()=>{clearInterval(ty);clearTimeout(tm);const e=SL[i];full=Array.from(B(e.t[0],e.t[1]));sc.className='hs-sc '+e.a;sc.textContent=e.e;tx.textContent='';nx.textContent=i==SL.length-1?B('▶ Play','▶ খেলো'):B('Next ›','পরে ›');let k=0;ty=setInterval(()=>{k+=2;tx.textContent=full.slice(0,k).join('');if(k>=full.length){clearInterval(ty);if(i<SL.length-1)tm=setTimeout(nxt,2800)}},30)};
 const adv=()=>{if(tx.textContent.length<full.join('').length){clearInterval(ty);tx.textContent=full.join('');if(i<SL.length-1)tm=setTimeout(nxt,2800)}else{clearTimeout(tm);nxt()}};
 d.onclick=adv;nx.onclick=e=>{e.stopPropagation();adv()};sk.onclick=e=>{e.stopPropagation();fin()};show()}
window.HZstory=()=>showStory(()=>{});
function openGame(){if(document.getElementById('hz-root'))return;if(!Z)newLevel(1,0);const d=document.createElement('div');d.id='hz-root';
 const kb=([k,t,X,Y])=>`<button class="hz-btn" style="left:${X}px;top:${Y}px" onpointerdown="HZk('${k}',1)" onpointerup="HZk('${k}',0)" onpointerleave="HZk('${k}',0)" onpointercancel="HZk('${k}',0)" oncontextmenu="return false">${t}</button>`;
 d.innerHTML=`<canvas id="hz-canvas" width="320" height="200"></canvas><div class="hz-clock" id="hz-clock"></div><div class="hz-pad">${[['arrowup','▲',46,0],['arrowleft','◀',0,46],['arrowdown','▼',46,46],['arrowright','▶',92,46]].map(kb).join('')}</div><div class="hz-act"><button class="hz-btn" onpointerdown="HZs(1)" onpointerup="HZs(0)" onpointerleave="HZs(0)" onpointercancel="HZs(0)" oncontextmenu="return false">🏃</button><button class="hz-btn" onclick="HZf()">🔦</button><button class="hz-btn" onclick="HZe()">🫥</button></div><button class="hz-btn hz-x" style="right:52px" onclick="HZp()">⏸</button><button class="hz-btn hz-x" onclick="arcadeEnd(false)">✕</button><div class="hz-menu"><div class="hz-card"><div class="hz-t">⏸ ${B('PAUSED','বিরতি')}</div><button class="hz-mb" onclick="arcadeStart()">▶ ${B('Resume','চালিয়ে যাও')}</button><button class="hz-mb" style="background:#3a3a4a" onclick="HZstory()">📖 ${B('Story','গল্প')}</button><button class="hz-mb hz-ex" onclick="arcadeEnd(false)">✕ ${B('Exit game','গেম থেকে বের হও')}</button></div></div><div class="hz-rot">↻ ${B('Rotate your phone to landscape','ফোনটি আড়াআড়ি (ল্যান্ডস্কেপ) করো')}</div>`;
 document.body.appendChild(d);document.body.style.overflow='hidden';cv=document.getElementById('hz-canvas');cx=cv.getContext('2d');vg=null;bind();cancelAnimationFrame(raf);lt=0;raf=requestAnimationFrame(loop);arcadeHUD()}
function closeGame(){const d=document.getElementById('hz-root');if(d)d.remove();document.body.style.overflow='';cancelAnimationFrame(raf);raf=0;K={};P={};sprint=0}
const touch=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(_){return false}};
window.HZk=(k,v)=>{K[k]=v};
function enterFS(){if(!touch())return;const e=document.documentElement,rq=e.requestFullscreen||e.webkitRequestFullscreen;try{const lk=()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}};const pr=rq&&rq.call(e);if(pr&&pr.then)pr.then(lk).catch(()=>{});else lk()}catch(_){}}
function exitFS(){try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(_){}try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(_){}}
const oS=window.arcadeStart,oE=window.arcadeEnd;
window.arcadeStart=function(){if(S.arcade&&!S.arcade.storySeen&&!document.getElementById('hz-story')){enterFS();showStory(()=>{S.arcade.storySeen=1;save();window.arcadeStart()});return}const r=oS.apply(this,arguments);if(S.arcade&&S.arcade.run){openGame();enterFS()}return r};
window.arcadeEnd=function(){const r=oE.apply(this,arguments);closeGame();exitFS();return r};
window.HZp=()=>{if(S.arcade&&S.arcade.run)oE(false)};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&touch()&&S.arcade&&S.arcade.run&&view==='arcade')arcadeEnd(false)});
window.HZs=v=>{sprint=v};const live=()=>Z&&!Z.over&&S.arcade&&S.arcade.run;
window.HZf=()=>{if(live()&&Z.bat>0){Z.on=Z.on?0:1;tone(Z.on?600:300,.05,'square',.03)}};
window.HZe=()=>{if(!live())return;let z=Z;if(z.hid){z.hid=0;z.hc=1;z.x=z.hx;z.y=z.hy;tone(130,.12,'square',.04,70)}else if(z.hc<=0){let l=z.lk.find(l=>Math.hypot(l.x-z.x,l.y-z.y)<.9);if(l){z.hid=1;z.hx=z.x;z.hy=z.y;z.x=l.x;z.y=l.y;tone(150,.15,'square',.04,80)}else{z.msg=B('No hiding spot here','এখানে লুকানোর জায়গা নেই');z.mt=1.5}}};window.NovaDash=()=>{};
window.arcadeHUD=function(){if(!Z)return;const s=(i,v)=>{let e=document.getElementById(i);if(e)e.textContent=v};let r=arcadeRemaining(),a=S.arcade||{};
 s('h-lv',nf(Z.L));s('h-keys',Z.got+'/3');s('h-best',nf(a.hbest||0));s('a-clock',fmt(r));s('hz-clock','⏱ '+fmt(r));s('a-bank',nf(Math.ceil(r/6e4))+'/'+nf(arcadeEarnedMin())+' min')};
window.arcadeMount=function(){if(!Z)newLevel(1,0);arcadeHUD()};
window.arcadeReset=function(){closeGame();exitFS();newLevel(1,0);let a=S.arcade;if(a){a.spent=(a.spent||0)+(a.run?Date.now()-a.started:0);a.run=false;a.started=0;save()}R()};
const O=V.arcade;
V.arcade=function(){if(!Z)newLevel(1,0);let h=O(),a=S.arcade||{};
 h=h.replace('<h1>TIAMOK NOVA</h1>','<h1>TIAMOK: ESCAPE</h1>').replace(/TIAMOK ORIGINAL ·[\s\S]*?<\/div>/,`TIAMOK ORIGINAL · ${bi('HORROR 3D MAZE','হরর থ্রিডি গোলকধাঁধা')}</div>`)
 .replace(/<\/h1><p>[\s\S]*?<\/p>/,`</h1><p>${bi('Tiamok is trapped in a dark maze with something that hunts by sound. Find 3 keys, open the gate and escape. Every level the maze grows and the creature gets faster.','টিয়ামোক এক অন্ধকার গোলকধাঁধায় আটকা, সাথে এমন কিছু যা শব্দে শিকার করে। ৩টি চাবি খুঁজে গেট খুলে পালাও। প্রতি লেভেলে গোলকধাঁধা বড় আর প্রাণীটা দ্রুত হয়।')}</p>`)
 .replace(/<div class="arcade-stats">[\s\S]*?<\/div><\/section>/,`<div class="arcade-stats"><div class="arcade-stat"><small>LEVEL</small><b id="h-lv">${nf(Z.L)}</b></div><div class="arcade-stat"><small>KEYS</small><b id="h-keys">${Z.got}/3</b></div><div class="arcade-stat"><small>BEST LEVEL</small><b id="h-best">${nf(a.hbest||0)}</b></div><div class="arcade-stat"><small>PLAY TIME</small><b id="a-bank">${nf(Math.ceil(arcadeRemaining()/6e4))}/${nf(arcadeEarnedMin())} min</b></div></div></section>`)
 .replace(/<canvas id="arcade-canvas"[^>]*><\/canvas>/,`<div style="aspect-ratio:8/5;border-radius:14px;background:radial-gradient(circle at 50% 40%,#2b0a0a,#000);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16px"><div style="font-size:42px">🔦</div><div style="font:800 24px system-ui,sans-serif;color:#d22;letter-spacing:1px">TIAMOK: ESCAPE</div><div style="color:#bbb;font-size:13px;margin-top:8px">${bi('Opens full screen. Best played in landscape.','ফুল স্ক্রিনে খুলবে। আড়াআড়ি ধরে খেললে ভালো।')}</div></div>`)
 .replace('VOID ARENA','THE DARK MAZE').replace('মহাশূন্য আখড়া','অন্ধকার গোলকধাঁধা')
 .replace(/<button class="b" style="width:100%;margin-top:8px" onclick="NovaDash\(\)">[\s\S]*?<\/button>/,`<div class="hz-row" style="display:flex;gap:8px;margin-top:8px"><button class="b" style="flex:1;touch-action:none" onpointerdown="HZs(1)" onpointerup="HZs(0)" onpointerleave="HZs(0)" onpointercancel="HZs(0)">🏃 ${bi('SPRINT','দৌড়')}</button><button class="b g" style="flex:1" onclick="HZf()">🔦 ${bi('LIGHT','টর্চ')}</button><button class="b g" style="flex:1" onclick="HZe()">🫥 ${bi('HIDE','লুকাও')}</button></div>`)
 .replace(/<div class="arcade-stagefoot">[\s\S]*?<\/div>/,`<div class="arcade-stagefoot"><span>${bi('WASD MOVE · ←/→ TURN · SHIFT SPRINT · F LIGHT · E HIDE · PHONE: ARROW BUTTONS MOVE, DRAG TO LOOK','WASD চলা · ←/→ ঘোরা · SHIFT দৌড় · ফোন: তীর বোতামে চলা, টেনে ঘোরা')}</span></div>`)
 .replace(/<h3>[\s\S]*?<\/ul>/,`<h3>${bi('Escape the dark','অন্ধকার থেকে পালাও')}</h3><ul><li>${bi('Find all 3 glowing keys to open the green gate','৩টি জ্বলন্ত চাবি পেলে সবুজ গেট খুলবে')}</li><li>${bi('The creature hunts you — a heartbeat means it is close','প্রাণীটা তোমাকে খোঁজে — হৃদস্পন্দন মানে কাছে')}</li><li>${bi('Hide in blue lockers when it gets close — it may still sniff you out','কাছে এলে নীল লকারে লুকাও — তবু ও খুঁজে পেতে পারে')}</li><li>${bi('Your flashlight drains its battery; green batteries recharge it. Light can attract the creature','টর্চের ব্যাটারি কমে; সবুজ ব্যাটারিতে চার্জ হয়। আলো প্রাণীটাকে টানতে পারে')}</li><li>${bi('Sprinting is faster but drains stamina','দৌড়ালে দ্রুত যাবে কিন্তু শক্তি কমবে')}</li></ul>`);
 h=h.replace(/<div class="hz-row"[\s\S]*?<\/div>/,'');
 return h};
})();

/* Tiamok Chase sits directly under the game above, highlighted. */
(function(){const O=V.arcade;V.arcade=function(){
const card=`<div style="margin-top:14px;padding:20px 16px;border-radius:16px;text-align:center;background:#1d1430;color:#f6ecd2;border:3px solid #d9a441;box-shadow:0 0 22px rgba(217,164,65,.55)"><div style="font-size:46px;line-height:1" aria-hidden="true">♞</div><h2 style="margin:8px 0 6px;color:#f6ecd2;font:700 26px Georgia,serif">Tiamok Chase</h2><p style="margin:0 0 14px;color:#f6ecd2">${bi('Clear the maze and dodge the chess pieces chasing you.','গোলকধাঁধা পরিষ্কার করো আর তাড়া করা দাবার ঘুঁটি এড়িয়ে চলো।')}</p><a href="tiamok-chase.html" style="display:block;padding:18px;border-radius:12px;background:#d9a441;color:#1d1430;font:800 22px system-ui,sans-serif;text-decoration:none">▶ ${bi('PLAY NOW','এখনই খেলো')}</a></div>`;
const h=O.apply(this,arguments),m='</section><aside class="arcade-rail">';
return h.includes(m)?h.replace(m,()=>card+m):h+card}})();

/* Entry point for the Listen (read aloud) page. */
(function(){const O=V.dash;V.dash=function(){return `<div class="card"><a class="b" style="display:block;text-align:center;text-decoration:none;padding:16px" href="listen.html">🎧 ${bi('Listen to a PDF','PDF শোনো')}</a></div>`+O.apply(this,arguments)}})();

/* Study reminders: alert while SHIKKHA is open; calendar file for when it is closed. */
(function(){
const list=()=>S.rem||(S.rem=[]),today=()=>new Date().toLocaleDateString('en-CA'),hm=()=>new Date().toTimeString().slice(0,5);
window.remAdd=()=>{const daily=document.getElementById('rem-daily').checked,date=daily?'':day,t=document.getElementById('rem-t').value.trim(),at=document.getElementById('rem-at').value;if(!at)return alert(bi('Choose a time','সময় বেছে নাও'));
 if(date&&(date<today()||(date===today()&&at<=hm())))return alert(bi('That time has passed','সেই সময় পার হয়ে গেছে'));
 list().push({date,id:uid(),t:t||bi('Time to study','পড়ার সময়'),at,last:at<=hm()?today():''});save();R();
 if('Notification'in window&&Notification.permission==='default')Notification.requestPermission()};
window.remDel=id=>{S.rem=list().filter(r=>r.id!==id);save();R()};
let month=new Date(),day=today();
window.remMonth=n=>{month=new Date(month.getFullYear(),month.getMonth()+n,1);R()};
window.remDay=d=>{day=d;R()};
const on=(r,d)=>!r.date||r.date===d;
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),loc=S.lang==='bn'?'bn-BD':'en-US';
 let c=[0,1,2,3,4,5,6].map(i=>`<small style="text-align:center">${new Date(2023,0,1+i).toLocaleDateString(loc,{weekday:'narrow'})}</small>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
 for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n).toLocaleDateString('en-CA'),has=list().some(r=>r.date===d);
  c+=`<button class="${d===day?'b':'chip'}" style="padding:8px 0;min-width:0${d===today()?';outline:2px solid #d9a441':''}" aria-label="${d}${has?', '+bi('has reminder','রিমাইন্ডার আছে'):''}" aria-pressed="${d===day}" onclick="remDay('${d}')">${nf(n)}${has?' •':''}</button>`}
 return `<div class="row"><button class="chip" aria-label="${bi('Previous month','আগের মাস')}" onclick="remMonth(-1)">◀</button><b>${month.toLocaleDateString(loc,{month:'long',year:'numeric'})}</b><button class="chip" aria-label="${bi('Next month','পরের মাস')}" onclick="remMonth(1)">▶</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:8px 0">${c}</div>`;
}
function notify(text){
 const plain=()=>alert('⏰ '+text);
 if(!('Notification'in window)||Notification.permission!=='granted')return plain();
 if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.ready.then(g=>g.showNotification('SHIKKHA',{body:text,icon:'icon-192.png'})).catch(plain);
 else try{new Notification('SHIKKHA',{body:text})}catch(_){plain()}
}
function check(){const now=hm(),d=today();list().forEach(r=>{if(on(r,d)&&r.last!==d&&r.at<=now){r.last=d;save();notify(r.t)}})}
const O=V.dash;V.dash=function(){return O.apply(this,arguments)+`<div class="card"><h2 style="margin-top:0">⏰ ${bi('Reminder calendar','রিমাইন্ডার ক্যালেন্ডার')}</h2>${calendar()}<p><b>${day}</b></p><input id="rem-t" aria-label="${bi('Reminder name','রিমাইন্ডারের নাম')}" placeholder="${bi('Study Physics','পদার্থবিজ্ঞান পড়ো')}" style="width:100%;box-sizing:border-box"><div class="row" style="margin-top:8px"><input id="rem-at" type="time" aria-label="${bi('Time','সময়')}"><button class="b" onclick="remAdd()">${bi('Add','যোগ করো')}</button></div><label><input id="rem-daily" type="checkbox"> ${bi('Repeat every day','প্রতিদিন')}</label>${list().filter(r=>on(r,day)).map(r=>`<div class="row" style="margin-top:8px"><span><b>${r.at}</b> ${e(r.t)}</span><button class="chip" onclick="remDel('${r.id}')">${bi('Delete','মুছো')}</button></div>`).join('')}<p class="mut">${bi('Alerts work while SHIKKHA is open.','অ্যাপ খোলা থাকলে অ্যালার্ট আসবে।')}</p></div>`};
setInterval(check,20000);R();setTimeout(check,1500);
})();
