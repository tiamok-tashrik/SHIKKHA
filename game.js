/* TIAMOK NOVA — Void Survivors. Replaces the old maze. Still gated by the study-earned play-time bank.
   Wave-survival shooter: auto-aim cannons, dash, 10 stacking upgrades, 5 enemy types, boss every 5 waves. */
(function(){
'use strict';
const W=640,H=420,T=Math.PI*2,rnd=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),B=(a,b)=>S.lang=='bn'?b:a;
let cv,cx,raf=0,G=null,K={},J=null,lt=0,AC=null,shake=0,bound=0;
const stars=Array.from({length:70},()=>({x:rnd()*W,y:rnd()*H,z:.3+rnd()*1.2}));
const UP=[
 ['Rapid Fire','দ্রুত গুলি','+25% fire rate','গুলির গতি +২৫%',g=>g.rate*=1.25],
 ['Heavy Rounds','ভারী গুলি','+30% damage','ক্ষতি +৩০%',g=>g.dmg*=1.3],
 ['Twin Cannons','টুইন কামান','+1 projectile per shot','প্রতিবার +১ গুলি',g=>g.multi++],
 ['Piercing Shots','ভেদী গুলি','Bullets pierce +1 enemy','গুলি +১ শত্রু ভেদ করে',g=>g.pierce++],
 ['Ion Thrusters','আয়ন থ্রাস্টার','+15% move speed','গতি +১৫%',g=>g.spd*=1.15],
 ['Gem Magnet','চুম্বক','+60% pickup range','সংগ্রহের পরিসর +৬০%',g=>g.mag*=1.6],
 ['Orbit Blades','অরবিট ব্লেড','+1 spinning blade','+১টি ঘূর্ণি ব্লেড',g=>g.blades++],
 ['Nova Pulse','নোভা পালস','Shockwave blast, faster each time','শকওয়েভ, প্রতিবার দ্রুত',g=>g.nova++],
 ['Hull Plating','হাল প্লেটিং','+40 max hull and repair 40','+৪০ হাল ও ৪০ মেরামত',g=>{g.mhp+=40;g.hp=Math.min(g.mhp,g.hp+40)}],
 ['Overdrive Dash','ওভারড্রাইভ','Dash recharges 35% faster','ড্যাশ ৩৫% দ্রুত রিচার্জ',g=>g.dcd*=.65]
];
const newG=()=>({x:W/2,y:H/2,hp:100,mhp:100,spd:175,dmg:12,rate:2.4,multi:1,pierce:0,mag:70,blades:0,ba:0,nova:0,nt:0,nr:0,dcd:1.6,dc:0,dt:0,dx:0,dy:-1,lx:0,ly:-1,inv:0,xp:0,need:6,lv:1,score:0,kills:0,wave:0,q:0,sp:1,t:0,cd:0,E:[],Bu:[],Eb:[],Ge:[],Pa:[],pick:null,Pw:[],cb:0,ct:0,over:false,msg:'',mt:0,pulse:0});
const TY={0:{hp:18,sp:62,r:9,c:'#ff5d7a',n:5,d:10},1:{hp:26,sp:50,r:10,c:'#ffb454',n:4,d:8},2:{hp:90,sp:36,r:15,c:'#a78bfa',n:6,d:18},3:{hp:22,sp:55,r:8,c:'#22d3ee',n:3,d:14},9:{hp:700,sp:40,r:30,c:'#f472b6',n:8,d:25}};
function sfx(f,d,ty,v,sl){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();let o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,sl),n+d);g.gain.setValueAtTime(v||.03,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(_){}}
const buzz=p=>{try{arcadeBuzz(p)}catch(_){}};
function boom(g,x,y,c,n,sp){for(let i=0;i<n;i++){let a=rnd()*T,s=(.3+rnd())*sp;g.Pa.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.4+rnd()*.5,m:.9,c})}}
function spawn(g,t){let w=g.wave,s=rnd()*4|0,x=t==9?W/2:s<2?rnd()*W:s==2?-20:W+20,y=t==9?-40:s<2?(s?H+20:-20):rnd()*H,D=TY[t],m=t==9?70:t==2?10:3,hp=D.hp+w*m;
 g.E.push({x,y,t,hp,mh:hp,sp:D.sp+w*2,r:D.r,c:D.c,n:D.n,d:D.d,cd:1+rnd()*1.5,st:0,a:0,f:0,bh:0,ang:0})}
function nextWave(g){g.wave++;g.q=6+g.wave*3;g.msg=B('WAVE ','ওয়েভ ')+g.wave;g.mt=2.2;sfx(300,.4,'sawtooth',.04,600);if(g.wave%5==0){spawn(g,9);g.q=g.q>>1;g.msg=B('BOSS INCOMING','বস আসছে');buzz([60,40,60])}}
function pickType(w){let r=rnd();return w>=3&&r<.14?2:w>=2&&r<.34?3:w>=2&&r<.56?1:0}
function hurt(g,d){if(g.inv>0||g.over)return;g.hp-=d;g.inv=.8;shake=9;sfx(120,.25,'sawtooth',.06,50);buzz([40,30,40]);boom(g,g.x,g.y,'#ff8a8a',14,160);if(g.hp<=0){g.hp=0;g.over=true;let a=S.arcade;if(a&&g.score>(a.best||0)){a.best=g.score;save()}buzz([200]);boom(g,g.x,g.y,'#4b8bff',50,260)}}
function kill(g,e){g.cb++;g.ct=2.5;let mu=1+Math.min(4,Math.floor(g.cb/6));g.score+=((e.t==9?500:10*(e.t+1))+g.wave)*mu;g.kills++;if(e.t==9||rnd()<.07)g.Pw.push({x:e.x,y:e.y,k:rnd()*3|0,l:12});boom(g,e.x,e.y,e.c,e.t==9?60:14,e.t==9?300:170);sfx(e.t==9?70:200+rnd()*80,e.t==9?.6:.12,'square',.04,40);
 let n=e.t==9?24:e.t==2?3:1;for(let i=0;i<n;i++)g.Ge.push({x:e.x+(rnd()-.5)*30,y:e.y+(rnd()-.5)*30,v:e.t==9?2:1});if(e.t==9){shake=16;g.hp=Math.min(g.mhp,g.hp+25)}}
function hit(g,e,d){e.hp-=d;e.f=.08;if(e.hp<=0&&!e.dead){e.dead=1;kill(g,e)}}
function levelUp(g){g.lv++;g.xp-=g.need;g.need=Math.floor(g.need*1.35+3);let ix=UP.map((_,i)=>i).sort(()=>rnd()-.5).slice(0,3);g.pick=ix;sfx(520,.3,'triangle',.05,1040);buzz([20,30,20])}
function choose(i){let g=G;if(!g||!g.pick||i<0||i>2)return;UP[g.pick[i]][4](g);g.pick=null;g.inv=1;sfx(660,.2,'triangle',.05,990)}
window.NovaDash=function(){let g=G;if(!g||g.pick||g.over||!S.arcade||!S.arcade.run||g.dc>0)return;g.dt=.18;g.dx=g.lx;g.dy=g.ly;g.dc=g.dcd;g.inv=Math.max(g.inv,.35);sfx(400,.18,'sawtooth',.04,900);buzz(15)};
function step(g,dt){
 g.t+=dt;g.pulse+=dt;if(g.ct>0){g.ct-=dt;if(g.ct<=0)g.cb=0}for(const p of g.Pw){p.l-=dt;if((p.x-g.x)**2+(p.y-g.y)**2<324){p.l=0;sfx(700,.25,'triangle',.05,1400);buzz(20);if(p.k==0){g.hp=Math.min(g.mhp,g.hp+30)}else if(p.k==1){g.inv=5}else{shake=12;sfx(90,.5,'sawtooth',.07,30);for(const e of g.E)hit(g,e,80+g.dmg*3)}}}g.Pw=g.Pw.filter(p=>p.l>0);if(g.mt>0)g.mt-=dt;if(g.inv>0)g.inv-=dt;if(g.dc>0)g.dc-=dt;
 let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),iy=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);if(J){ix+=J.x;iy+=J.y}
 let l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l;l=1}if(l>.15){g.lx=ix/l;g.ly=iy/l}
 let sp=g.spd;if(g.dt>0){g.dt-=dt;ix=g.dx;iy=g.dy;sp=g.spd*3.6;if(rnd()<.8)g.Pa.push({x:g.x,y:g.y,vx:0,vy:0,l:.3,m:.3,c:'#8be5ff'})}
 g.x=cl(g.x+ix*sp*dt,12,W-12);g.y=cl(g.y+iy*sp*dt,12,H-12);
 /* waves */
 g.sp-=dt;if(g.q>0&&g.sp<=0&&g.E.length<60){spawn(g,pickType(g.wave));g.q--;g.sp=Math.max(.22,.85-g.wave*.035)}
 if(g.q==0&&!g.E.length)nextWave(g);
 /* auto-fire at nearest enemy */
 g.cd-=dt;if(g.cd<=0&&g.E.length){let b=null,bd=1e9;for(const e of g.E){let d=(e.x-g.x)**2+(e.y-g.y)**2;if(d<bd){bd=d;b=e}}
  if(b){let a=Math.atan2(b.y-g.y,b.x-g.x);for(let i=0;i<g.multi;i++){let o=a+(i-(g.multi-1)/2)*.15;g.Bu.push({x:g.x,y:g.y,vx:Math.cos(o)*460,vy:Math.sin(o)*460,l:1.1,d:g.dmg,p:g.pierce,h:[]})}g.cd=1/g.rate;sfx(780+rnd()*60,.05,'square',.012,300)}}
 for(const b of g.Bu){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;for(const e of g.E){if(e.dead||b.h.includes(e)||b.l<=0)continue;if((e.x-b.x)**2+(e.y-b.y)**2<(e.r+4)**2){b.h.push(e);hit(g,e,b.d);if(b.p-- <=0)b.l=0}}}
 g.Bu=g.Bu.filter(b=>b.l>0&&b.x>-10&&b.x<W+10&&b.y>-10&&b.y<H+10);
 /* blades + nova */
 g.ba+=dt*3.6;for(let i=0;i<g.blades;i++){let a=g.ba+i*T/g.blades,bx=g.x+Math.cos(a)*50,by=g.y+Math.sin(a)*50;for(const e of g.E){if(e.dead)continue;if(e.bh>0)e.bh-=dt/g.blades;if(e.bh<=0&&(e.x-bx)**2+(e.y-by)**2<(e.r+8)**2){hit(g,e,g.dmg*1.2+6);e.bh=.35}}}
 if(g.nova){g.nt+=dt;if(g.nt>=Math.max(2,7.5-g.nova*1.2)){g.nt=0;g.nr=.01;sfx(160,.5,'sawtooth',.06,40);shake=6;for(const e of g.E)if((e.x-g.x)**2+(e.y-g.y)**2<150*150)hit(g,e,40+g.dmg*2)}}
 if(g.nr>0){g.nr+=dt*2.2;if(g.nr>1)g.nr=0}
 /* enemies */
 for(const e of g.E){if(e.dead)continue;e.a+=dt*2;if(e.f>0)e.f-=dt;let dx=g.x-e.x,dy=g.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,s=e.sp,mx=ux,my=uy;
  if(e.t==1){if(d<125){mx=-ux;my=-uy}else if(d<175){mx=-uy;my=ux;s*=.7}e.cd-=dt;if(e.cd<=0&&d<420){e.cd=1.9;let a=Math.atan2(dy,dx);g.Eb.push({x:e.x,y:e.y,vx:Math.cos(a)*165,vy:Math.sin(a)*165,l:4})}}
  else if(e.t==3){e.cd-=dt;if(e.st==0&&e.cd<=0&&d<230){e.st=1;e.cd=.5;e.ang=Math.atan2(dy,dx)}else if(e.st==1){s=0;if(e.cd<=0){e.st=2;e.cd=.6}}else if(e.st==2){mx=Math.cos(e.ang);my=Math.sin(e.ang);s=360;if(e.cd<=0){e.st=0;e.cd=2}}}
  else if(e.t==9){e.cd-=dt;if(e.cd<=0){e.cd=2.2;e.ang+=.4;let n=14;for(let i=0;i<n;i++){let a=e.ang+i*T/n;g.Eb.push({x:e.x,y:e.y,vx:Math.cos(a)*130,vy:Math.sin(a)*130,l:5})}if(e.hp<e.mh*.5){let a=Math.atan2(dy,dx);for(let i=-1;i<=1;i++)g.Eb.push({x:e.x,y:e.y,vx:Math.cos(a+i*.2)*210,vy:Math.sin(a+i*.2)*210,l:4})}sfx(110,.3,'sawtooth',.05,60)}}
  e.x+=mx*s*dt;e.y+=my*s*dt;
  if(d<e.r+10)hurt(g,e.d)}
 g.E=g.E.filter(e=>!e.dead);
 for(const b of g.Eb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if((b.x-g.x)**2+(b.y-g.y)**2<100){b.l=0;hurt(g,8)}}
 g.Eb=g.Eb.filter(b=>b.l>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
 /* gems */
 for(const m of g.Ge){let dx=g.x-m.x,dy=g.y-m.y,d=Math.hypot(dx,dy)||1;if(d<g.mag||m.pull){m.pull=1;m.x+=dx/d*320*dt;m.y+=dy/d*320*dt}if(d<12){m.got=1;g.xp+=m.v;g.score+=2;sfx(900+g.xp*10,.05,'triangle',.02)}}
 g.Ge=g.Ge.filter(m=>!m.got);if(g.xp>=g.need&&!g.pick)levelUp(g);
 for(const p of g.Pa){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}g.Pa=g.Pa.filter(p=>p.l>0);
 if(g.Pa.length>400)g.Pa.splice(0,g.Pa.length-400);
}
function poly(x,y,r,n,a,col,fill){cx.beginPath();for(let i=0;i<n;i++){let b=a+i*T/n;i?cx.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r):cx.moveTo(x+Math.cos(b)*r,y+Math.sin(b)*r)}cx.closePath();cx.shadowColor=col;cx.shadowBlur=12;cx.fillStyle=fill||col;cx.fill();cx.shadowBlur=0}
function tx(s,x,y,sz,col,al,wt){cx.font=(wt||'700')+' '+sz+'px system-ui,"Noto Sans Bengali",sans-serif';cx.fillStyle=col;cx.textAlign=al||'left';cx.fillText(s,x,y)}
function card(x,y,w,h,col){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,12):cx.rect(x,y,w,h);cx.fillStyle='rgba(18,30,62,.95)';cx.fill();cx.strokeStyle=col;cx.lineWidth=2;cx.stroke()}
function draw(g,run){
 cx.setTransform(cv.width/W,0,0,cv.height/H,0,0);cx.clearRect(0,0,W,H);
 let bg=cx.createRadialGradient(W/2,H/2,40,W/2,H/2,420);bg.addColorStop(0,'#10204a');bg.addColorStop(1,'#04070f');cx.fillStyle=bg;cx.fillRect(0,0,W,H);
 cx.save();if(shake>.3){cx.translate((rnd()-.5)*shake,(rnd()-.5)*shake);shake*=.88}else shake=0;
 cx.fillStyle='#fff';for(const s of stars){let X=((s.x-g.x*.05*s.z)%W+W)%W,Y=((s.y+g.t*8*s.z-g.y*.05*s.z)%H+H)%H;cx.globalAlpha=.25+.3*s.z;cx.fillRect(X,Y,s.z*1.4,s.z*1.4)}cx.globalAlpha=1;
 cx.strokeStyle='rgba(120,160,230,.07)';cx.lineWidth=1;cx.beginPath();for(let i=0;i<=W;i+=40){cx.moveTo(i,0);cx.lineTo(i,H)}for(let j=0;j<=H;j+=40){cx.moveTo(0,j);cx.lineTo(W,j)}cx.stroke();
 for(const m of g.Ge)poly(m.x,m.y,m.v>1?6:4,4,g.t*3,'#34d399');
 for(const p of g.Pw){let c=['#34d399','#22d3ee','#ffb454'][p.k];poly(p.x,p.y,10,6,g.t*2,c,'rgba(10,20,40,.9)');tx(['+','S','B'][p.k],p.x,p.y+4,11,c,'center','800')}
 for(const p of g.Pa){cx.globalAlpha=cl(p.l/p.m,0,1);cx.fillStyle=p.c;cx.fillRect(p.x-1.5,p.y-1.5,3,3)}cx.globalAlpha=1;
 if(g.nr>0){cx.strokeStyle='rgba(139,229,255,'+(1-g.nr)+')';cx.lineWidth=4;cx.beginPath();cx.arc(g.x,g.y,150*g.nr,0,T);cx.stroke()}
 for(const e of g.E){let c=e.f>0?'#fff':e.c;if(e.t==3&&e.st==1)c=Math.floor(g.t*20)%2?'#fff':e.c;poly(e.x,e.y,e.r,e.n,e.t==3?e.ang:e.a,c);if(e.t==2||e.t==9){cx.fillStyle='rgba(0,0,0,.5)';cx.fillRect(e.x-e.r,e.y-e.r-9,e.r*2,4);cx.fillStyle='#34d399';cx.fillRect(e.x-e.r,e.y-e.r-9,e.r*2*e.hp/e.mh,4)}}
 for(const b of g.Bu){cx.shadowColor='#22d3ee';cx.shadowBlur=10;cx.strokeStyle='#bff6ff';cx.lineWidth=3;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(b.x-b.vx*.025,b.y-b.vy*.025);cx.stroke();cx.shadowBlur=0}
 for(const b of g.Eb)poly(b.x,b.y,4.5,8,0,'#ffb454');
 for(let i=0;i<g.blades;i++){let a=g.ba+i*T/g.blades;poly(g.x+Math.cos(a)*50,g.y+Math.sin(a)*50,8,3,a*3,'#c5a6ff')}
 if(!g.over&&(g.inv<=0||Math.floor(g.t*18)%2)){let a=Math.atan2(g.ly,g.lx);cx.save();cx.translate(g.x,g.y);cx.rotate(a);cx.shadowColor='#4b8bff';cx.shadowBlur=16;cx.fillStyle='#e8f1ff';cx.beginPath();cx.moveTo(14,0);cx.lineTo(-10,-9);cx.lineTo(-5,0);cx.lineTo(-10,9);cx.closePath();cx.fill();cx.fillStyle='#ffb454';cx.beginPath();cx.moveTo(-7,0);cx.lineTo(-16-rnd()*7,0);cx.lineTo(-8,3);cx.fill();cx.restore();cx.shadowBlur=0}
 cx.restore();
 /* HUD */
 cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(10,10,150,9);cx.fillStyle=g.hp<30?'#f87171':'#34d399';cx.fillRect(10,10,150*g.hp/g.mhp,9);
 cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(10,23,150,5);cx.fillStyle='#4b8bff';cx.fillRect(10,23,150*g.xp/g.need,5);
 tx('LV '+g.lv+'  ·  '+B('WAVE','ওয়েভ')+' '+g.wave,10,45,11,'#dbe6ff');tx(String(g.score).padStart(6,'0'),W-12,22,15,'#8be5ff','right','800');
 cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(W-92,30,80,5);cx.fillStyle=g.dc>0?'#6b7a99':'#ffb454';cx.fillRect(W-92,30,80*(g.dc>0?1-g.dc/g.dcd:1),5);tx('DASH',W-92,46,9,'#9fb4dc');if(g.cb>=6)tx('COMBO x'+(1+Math.min(4,Math.floor(g.cb/6))),W-12,64,13,'#ffb454','right','800');
 if(g.mt>0&&!g.over)tx(g.msg,W/2,H/2-60,28,'rgba(255,255,255,'+cl(g.mt,0,1)+')','center','800');
 if(g.pick){cx.fillStyle='rgba(4,8,20,.82)';cx.fillRect(0,0,W,H);tx(B('LEVEL UP — CHOOSE AN UPGRADE','লেভেল আপ — আপগ্রেড বেছে নাও'),W/2,80,20,'#8be5ff','center','800');
  g.pick.forEach((u,i)=>{let X=23+i*204,U=UP[u];card(X,110,190,190,i==1?'#c5a6ff':'#4b8bff');tx(String(i+1),X+95,142,22,'#ffb454','center','800');tx(B(U[0],U[1]),X+95,185,15,'#fff','center','800');
   let t=B(U[2],U[3]),ws=t.split(' '),ln='',y=215;for(const w of ws){if((ln+w).length>22){tx(ln,X+95,y,12,'#b9c9e8','center','500');ln='';y+=17}ln+=w+' '}tx(ln,X+95,y,12,'#b9c9e8','center','500')})}
 if(g.over){cx.fillStyle='rgba(4,8,20,.85)';cx.fillRect(0,0,W,H);tx(B('HULL DESTROYED','জাহাজ ধ্বংস'),W/2,150,32,'#f87171','center','800');tx(B('Score ','স্কোর ')+g.score+'  ·  '+B('Wave ','ওয়েভ ')+g.wave+'  ·  '+B('Kills ','হত্যা ')+g.kills,W/2,190,15,'#dbe6ff','center');tx(B('Best ','সেরা ')+((S.arcade&&S.arcade.best)||0),W/2,215,14,'#ffb454','center');tx(B('Tap or press Enter to launch again','আবার শুরু করতে ট্যাপ করো বা Enter চাপো'),W/2,260,13,'#8be5ff','center')}
 else if(!run){cx.fillStyle='rgba(4,8,20,.72)';cx.fillRect(0,0,W,H);tx('TIAMOK NOVA',W/2,170,34,'#8be5ff','center','800');tx(B('TAP HERE OR PRESS START','এখানে ট্যাপ করো বা স্টার্ট চাপো'),W/2,210,16,'#ffb454','center','800')}
}
function loop(n){raf=requestAnimationFrame(loop);if(!cv||!cv.isConnected){cancelAnimationFrame(raf);raf=0;return}
 let dt=Math.min((n-lt)/1000||0,.05);lt=n;let run=!!(S.arcade&&S.arcade.run&&view==='arcade');if(run&&!G.pick&&!G.over)step(G,dt);draw(G,run)}
function pos(ev){let r=cv.getBoundingClientRect();return[(ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*H/r.height]}
function bind(){if(cv._nv)return;cv._nv=1;
 cv.addEventListener('pointerdown',ev=>{let g=G,p=pos(ev);if(!S.arcade||!S.arcade.run){if(view==='arcade')arcadeStart();return}if(g.over){G=newG();return}
  if(g.pick){let i=Math.floor((p[0]-23)/204);if(i>=0&&i<3&&p[1]>110&&p[1]<300)choose(i);return}
  J={id:ev.pointerId,ox:p[0],oy:p[1],x:0,y:0};try{cv.setPointerCapture(ev.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',ev=>{if(!J||ev.pointerId!==J.id)return;let p=pos(ev),dx=(p[0]-J.ox)/40,dy=(p[1]-J.oy)/40,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}J.x=dx;J.y=dy});
 const up=ev=>{if(J&&ev.pointerId===J.id)J=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.style.touchAction='none'}
if(!window._novaKeys){window._novaKeys=1;
 addEventListener('keydown',ev=>{if(view==='arcade'&&S.arcade&&!S.arcade.run&&(ev.key==='Enter')&&!/INPUT|TEXTAREA|SELECT/.test((ev.target||{}).tagName||'')){arcadeStart();return}if(view!=='arcade'||!S.arcade||!S.arcade.run||!G)return;let k=ev.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))ev.preventDefault();
  if(G.pick&&'123'.includes(k)&&k.length==1){choose(+k-1);return}
  if(G.over&&k=='enter'){G=newG();return}
  if(k==' ')NovaDash();K[k]=1});
 addEventListener('keyup',ev=>{K[ev.key.toLowerCase()]=0});addEventListener('blur',()=>{K={};J=null})}
/* ---- overrides of the old maze hooks ---- */
window.arcadeMove=()=>{};
window.arcadeHUD=function(){if(!G)return;const s=(i,v)=>{let e=document.getElementById(i);if(e)e.textContent=v};let r=arcadeRemaining();
 s('a-score',nf(G.score));s('a-wave',nf(G.wave));s('a-kills',nf(G.kills));s('a-hull',Math.ceil(G.hp)+'/'+G.mhp);s('a-lv',nf(G.lv));s('a-clock',fmt(r));s('a-bank',nf(Math.ceil(r/6e4))+'/'+nf(arcadeEarnedMin())+' min')};
window.arcadeMount=function(){cv=document.getElementById('arcade-canvas');if(!cv)return;cx=cv.getContext('2d');if(!G)G=newG();bind();cancelAnimationFrame(raf);lt=0;raf=requestAnimationFrame(loop);arcadeHUD()};
window.arcadeReset=function(){G=newG();let a=S.arcade;if(a){a.spent=(a.spent||0)+(a.run?Date.now()-a.started:0);a.run=false;a.started=0;save()}R()};
V.arcade=function(){arcadeInit();let a=S.arcade,remain=arcadeRemaining(),earned=arcadeEarnedMin(),stu=arcadeStudyMin();if(!G)G=newG();
 return `<section class="arcade-hero deluxe"><div class="arcade-kicker">TIAMOK ORIGINAL · ${bi('SURVIVAL SHOOTER','সারভাইভাল শুটার')}</div><h1>TIAMOK NOVA</h1><p>${bi('Hold the void. Auto-cannons lock on, you steer and dash. Collect gems, level up, stack upgrades and survive wave after wave, with a boss every fifth wave.','মহাশূন্যে টিকে থাকো। কামান নিজে লক্ষ্য করে, তুমি চালাও আর ড্যাশ করো। জেম সংগ্রহ করো, আপগ্রেড জমাও, প্রতি ৫ম ওয়েভে বসের মুখোমুখি হও।')}</p><div class="arcade-stats"><div class="arcade-stat"><small>SCORE</small><b id="a-score">${nf(G.score)}</b></div><div class="arcade-stat"><small>WAVE</small><b id="a-wave">${nf(G.wave)}</b></div><div class="arcade-stat"><small>KILLS</small><b id="a-kills">${nf(G.kills)}</b></div><div class="arcade-stat"><small>HULL</small><b id="a-hull">${Math.ceil(G.hp)}/${G.mhp}</b></div><div class="arcade-stat"><small>LEVEL</small><b id="a-lv">${nf(G.lv)}</b></div><div class="arcade-stat"><small>PLAY TIME</small><b id="a-bank">${nf(Math.ceil(remain/6e4))}/${nf(earned)} min</b></div></div></section>
<div class="arcade-deluxe-grid"><section class="arcade-stage"><div class="arcade-stagebar"><span>◈ ${bi('VOID ARENA','মহাশূন্য আখড়া')}</span><span>${bi('PLAY TIME','খেলার সময়')} <b id="a-clock">${fmt(remain)}</b></span></div><canvas id="arcade-canvas" width="1280" height="840" style="width:100%;height:auto;aspect-ratio:640/420" aria-label="Space survival shooter game"></canvas>${a.run?`<button class="b" style="width:100%;margin-top:8px" onclick="NovaDash()">⚡ ${bi('DASH','ড্যাশ')}</button>`:remain>0?`<button class="b" id="nova-start" style="width:100%;margin-top:8px;padding:15px;font-size:18px;font-weight:800" onclick="arcadeStart()">▶ ${a.spent>0?bi('RESUME GAME','খেলা চালিয়ে যাও'):bi('START GAME','খেলা শুরু করো')}</button>`:`<button class="b g" style="width:100%;margin-top:8px" disabled>${bi('Used '+Math.round(a.spent/6e4)+' of '+earned+' min today — study 2 min and save to earn 1 more','আজ '+Math.round(a.spent/6e4)+'/'+earned+' মিনিট ব্যবহার হয়েছে — ২ মিনিট পড়ে সেভ করলে ১ মিনিট বাড়বে')}</button>`}<div class="arcade-stagefoot"><span>${bi('WASD / ARROWS · SPACE = DASH · DRAG TO STEER','WASD / তীর · SPACE = ড্যাশ · টেনে চালাও')}</span><span>${bi('BEST','সেরা')}: <b>${nf(a.best||0)}</b></span></div></section>
<aside class="arcade-rail"><div class="arcade-panel"><div class="arcade-panel-kicker">MISSION</div><h3>${bi('Survive the swarm','ঝাঁক থেকে টিকে থাকো')}</h3><ul><li>${bi('Cannons auto-aim at the nearest enemy','কামান কাছের শত্রুকে নিজে লক্ষ্য করে')}</li><li>${bi('Dash makes you invulnerable for a moment','ড্যাশে কিছুক্ষণ অক্ষত থাকো')}</li><li>${bi('Pick 1 of 3 upgrades each level (1/2/3 or tap)','প্রতি লেভেলে ৩টির মধ্যে ১টি আপগ্রেড (১/২/৩ বা ট্যাপ)')}</li><li>${bi('Shooters fire, dashers charge, tanks soak damage','শুটার গুলি ছোড়ে, ড্যাশার ছুটে আসে, ট্যাঙ্ক বেশি ক্ষতি সহে')}</li></ul></div>
<div class="arcade-panel"><div class="arcade-panel-kicker">PLAY TIME</div><h3>${bi('Earn it by studying','পড়ে অর্জন করো')}</h3><p>${bi(`Every ${ARC_RATIO} minutes of saved study gives 1 minute here (up to ${ARC_CAP_MIN} a day, ${ARC_FREE_MIN} free). Stop and save your study timer to bank the minutes.`,`প্রতি ${nf(ARC_RATIO)} মিনিট সেভ করা পড়ায় ১ মিনিট খেলা যায় (দিনে সর্বোচ্চ ${nf(ARC_CAP_MIN)}, ${nf(ARC_FREE_MIN)} মিনিট ফ্রি)। সময় জমা করতে স্টাডি টাইমার থামিয়ে সেভ করো।`)}</p><p class="mut">${bi('Studied today','আজ পড়েছ')}: <b>${nf(stu)}</b> ${bi('min','মিনিট')} · ${bi('Play time earned','অর্জিত খেলার সময়')}: <b>${nf(earned)}</b> ${bi('min','মিনিট')}</p>${(typeof el==='function'&&el()>=6e4)?`<p class="mut">⏱ ${bi('Your study timer has '+Math.floor(el()/6e4)+' min not saved yet. Open Timer, stop and save it to bank the play time.','স্টাডি টাইমারে '+Math.floor(el()/6e4)+' মিনিট সেভ হয়নি। খেলার সময় জমা করতে টাইমারে গিয়ে থামিয়ে সেভ করো।')}</p>`:''}<div class="maze-actions">${a.run?`<button class="b g" onclick="arcadeEnd(false)">${bi('Pause game','খেলা থামাও')}</button>`:remain>0?`<button class="b" onclick="arcadeStart()">${a.spent>0?bi('Resume expedition','অভিযান চালিয়ে যাও'):bi('Begin expedition','অভিযান শুরু')}</button>`:`<button class="b g" disabled>${bi('Study to earn more time','আরও সময় পেতে পড়াশোনা করো')}</button>`}<button class="b g" onclick="arcadeReset()">${bi('New run','নতুন রান')}</button>${navigator.vibrate?`<button class="b g" onclick="arcadeToggleHaptics()">${a.haptics!==false?bi('📳 Haptics: on','📳 ভাইব্রেশন: চালু'):bi('📳 Haptics: off','📳 ভাইব্রেশন: বন্ধ')}</button>`:''}</div></div></aside></div>`};
/* ---- phone-safe play time: charge only time the game was really open and visible ---- */
function settle(upTo){let a=S.arcade;if(!a||!a.run)return;let end=Math.min(Date.now(),upTo||Date.now());a.spent=(a.spent||0)+Math.max(0,end-a.started);a.run=false;a.started=0;a.last=0;save()}
try{if(S.arcade&&S.arcade.fx!==3){S.arcade.fx=3;S.arcade.run=false;S.arcade.started=0;if(S.arcade.day===arcadeDay())S.arcade.spent=0;save()}}catch(_){}
try{if(S.arcade&&S.arcade.run){settle(S.arcade.last||S.arcade.started);if(view==='arcade')R()}}catch(_){}
setInterval(()=>{let a=S.arcade;if(a&&a.run&&!document.hidden){a.last=Date.now();if((Date.now()/1000|0)%5==0)save()}},1000);
const away=()=>{let a=S.arcade;if(a&&a.run){settle();if(!document.hidden&&view==='arcade')R()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else if(view==='arcade')R()});
addEventListener('pagehide',away);
})();
