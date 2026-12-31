'use strict';
const HALF=['##########','#o........','#.##.###.#','#.........','#.##.#.###','#....#...#','####.###.#','####.#....','####.#.## ','.......#  ','####.#.###','####.#....','####.#.###','#........#','#.##.###.#','#o.#...... ','##.#.#.###','#....#...#','#.######.#','#.........','##########'];
const W=19,H=HALF.length,S=30,$=id=>document.getElementById(id);
const cv=$('c');cv.height=H*S;const g=cv.getContext('2d');
const FOES=[['♛','#e8505b',17,1,0],['♜','#4cc9f0',1,1,3],['♝','#90d26d',17,19,6],['♚','#f4a259',1,19,9]];
let map,me,foes,score,lives,level,dots,eaten,power,combo,clock,bonus,cool,state='start',muted=false,ac,best=0;
try{best=+localStorage.getItem('tiamokChessBest')||0}catch(e){}

function beep(f,d=.06){if(muted)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),v=ac.createGain();o.type='square';o.frequency.value=f;v.gain.value=.04;o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const wall=(x,y)=>y<0||y>=H||map[y][(x+W)%W]==='#';
const actor=(x,y)=>({x,y,dx:0,dy:0,p:0});
let fx,crown,chain,chainT,item,itemT,shake,parts=[];
const THEMES=[['#6b4a86','#241a3a','#2b2044'],['#2f7d6d','#10262a','#153036'],['#a0522d','#2a1712','#321d17'],['#3b5fa8','#111a33','#16213f']];
const ITEMS={freeze:['❄','#9ee7ff','Freeze!'],smash:['♜','#ff9f43','Wall smash!'],magnet:['✦','#ff7ad9','Magnet!'],life:['♥','#ff5d73','Extra life!']};
function burst(x,y,col,n=8,text=''){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*90;parts.push({x:(x+.5)*S,y:(y+.5)*S,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.5,col})}if(text)parts.push({x:(x+.5)*S,y:(y+.5)*S,vx:0,vy:-35,t:1,col,text})}
const blocked=(a,x,y)=>wall(x,y)&&!(a===me&&fx.smash>0&&x>0&&x<W-1&&y>0&&y<H-1);
function scare(t){power=Math.max(power,t);combo=0;foes.forEach(f=>{if(!f.scared&&f.p){f.x=(f.x+f.dx+W)%W;f.y+=f.dy;f.p=1-f.p;f.dx*=-1;f.dy*=-1}f.scared=true})}
function collect(x,y){
  const c=map[y][x];if(c!=='.'&&c!=='o')return;
  map[y][x]=' ';dots--;eaten++;chain=chainT>0?chain+1:1;chainT=.6;
  const m=Math.min(5,1+(chain/10|0));gain((c==='o'?50:10)*m);beep(c==='o'?220:420+m*90,c==='o'?.25:.03);
  if(chain%10===0&&m>1)burst(x,y,'#ffd166',6,'x'+m);
  if(c==='o'){scare(Math.max(2,8-level*.5));shake=.25;burst(x,y,'#ffd166',16)}
  if(++crown>=45){crown=0;fx.queen=7;scare(7);shake=.4;beep(990,.35);burst(x,y,'#fff',24,'QUEEN!')}
  if(eaten===60||eaten===130)bonus=9;
}
function extras(dt){
  for(const k in fx)fx[k]=Math.max(0,fx[k]-dt);
  chainT=Math.max(0,chainT-dt);
  if((itemT-=dt)<=0){
    if(item){item=null;itemT=7}
    else{const free=[];map.forEach((r,y)=>r.forEach((c,x)=>{if(c!=='#'&&Math.hypot(x-me.x,y-me.y)>5)free.push([x,y])}));
      const [x,y]=free[Math.random()*free.length|0],keys=['freeze','smash','magnet'];
      item={x,y,k:Math.random()<.06?'life':keys[Math.random()*3|0]};itemT=9}
  }
  if(item&&me.x===item.x&&me.y===item.y){
    const [,col,name]=ITEMS[item.k];burst(item.x,item.y,col,18,name);beep(760,.2);
    if(item.k==='life')lives++;else fx[item.k]=item.k==='freeze'?4:6;
    item=null;itemT=9;
  }
  if(fx.magnet)for(let y=me.y-2;y<=me.y+2;y++)for(let x=me.x-2;x<=me.x+2;x++)if(map[y]&&map[y][x])collect(x,y);
}
function board(){map=HALF.map(r=>{r=r.slice(0,10);return [...r+[...r.slice(0,9)].reverse().join('')]});dots=map.flat().filter(c=>c==='.'||c==='o').length;eaten=0;bonus=0}
function spawn(){me=Object.assign(actor(9,15),{want:[0,0]});foes=FOES.map(([ch,col,cx,cy,wait],i)=>Object.assign(actor(9,9),{ch,col,cx,cy,wait,i,scared:false}));power=clock=cool=0;fx={queen:0,freeze:0,smash:0,magnet:0};chain=chainT=shake=0;item=null;itemT=8;parts=[]}
function start(){score=0;lives=3;level=1;crown=0;board();spawn();state='play'}

function steer(a,dt,speed,choose){
  if(!a.p){choose(a);if(blocked(a,a.x+a.dx,a.y+a.dy)){a.dx=a.dy=0}}
  if(!a.dx&&!a.dy)return;
  a.p+=speed*dt;
  if(a.p>=1){a.x=(a.x+a.dx+W)%W;a.y+=a.dy;a.p=0}
}
function turn(a){const[x,y]=a.want;if((x||y)&&!blocked(a,a.x+x,a.y+y)){a.dx=x;a.dy=y}}
function target(f){
  if(!power&&clock%27<7)return[f.cx,f.cy];
  const{x,y,dx,dy}=me;
  if(f.i===1)return[x+dx*4,y+dy*4];
  if(f.i===2)return[2*(x+dx*2)-foes[0].x,2*(y+dy*2)-foes[0].y];
  if(f.i===3&&Math.hypot(f.x-x,f.y-y)<6)return[f.cx,f.cy];
  return[x,y];
}
function think(f){
  let opts=[[0,-1],[-1,0],[0,1],[1,0]].filter(([x,y])=>!wall(f.x+x,f.y+y));
  const fwd=opts.filter(([x,y])=>x!==-f.dx||y!==-f.dy);if(fwd.length)opts=fwd;
  if(f.scared)opts=[opts[Math.random()*opts.length|0]];
  else{const[tx,ty]=target(f),d=([x,y])=>Math.hypot(f.x+x-tx,f.y+y-ty);opts.sort((a,b)=>d(a)-d(b))}
  [f.dx,f.dy]=opts[0];
}
const pos=a=>[a.x+a.dx*a.p,a.y+a.dy*a.p];
function gain(n){if(score<10000&&score+n>=10000){lives++;beep(1200,.3)}score+=n;if(score>best){best=score;try{localStorage.setItem('tiamokChessBest',best)}catch(e){}}}

function update(dt){
  clock+=dt;cool=Math.max(0,cool-dt);bonus=Math.max(0,bonus-dt);
  if(power&&(power-=dt)<=0){power=0;foes.forEach(f=>f.scared=false)}
  const[wx,wy]=me.want;
  if(me.p&&wx===-me.dx&&wy===-me.dy){me.x=(me.x+me.dx+W)%W;me.y+=me.dy;me.dx=wx;me.dy=wy;me.p=1-me.p}
  steer(me,dt,fx.queen?8:6.5,turn);
  if(map[me.y][me.x]==='#'){map[me.y][me.x]=' ';shake=.15;burst(me.x,me.y,'#ff9f43',10);beep(110,.08)}
  collect(me.x,me.y);extras(dt);
  if(bonus&&me.x===9&&me.y===11){bonus=0;gain(100*level);beep(900,.2)}
  for(const f of foes){
    if(f.wait>0){f.wait-=dt;continue}
    if(!fx.freeze)steer(f,dt,(f.scared?3.5:5.2+Math.min(level,8)*.2)+(f.i===0&&dots<40?.6:0),think);
    const[ax,ay]=pos(me),[bx,by]=pos(f);
    if(Math.hypot(ax-bx,ay-by)<.7){
      if(f.scared){const pts=200<<Math.min(combo++,4);gain(pts);beep(800,.15);shake=.2;burst(f.x,f.y,f.col,18,'+'+pts);Object.assign(f,actor(9,9),{scared:false,wait:3})}
      else if(!fx.freeze){beep(90,.5);if(--lives){spawn();state='ready'}else state='over';return}
    }
  }
  if(!dots){level++;board();spawn();state='ready'}
}
function leap(){
  if(state!=='play'||cool)return;
  const[x,y]=me.want,nx=(me.x+x*2+W)%W,ny=me.y+y*2;
  if((x||y)&&!wall(nx,ny)){Object.assign(me,{x:nx,y:ny,p:0});cool=8;beep(660,.12)}
}
function piece(ch,col,[x,y],size=28){g.fillStyle=col;g.font=size+'px serif';for(const o of [0,-W,W])g.fillText(ch+'\uFE0E',(x+o+.5)*S,(y+.55)*S)}
function draw(){
  const [wc,c1,c2]=THEMES[((level||1)-1)%THEMES.length];
  g.save();if(shake>0&&state==='play')g.translate((Math.random()-.5)*shake*20,(Math.random()-.5)*shake*20);
  g.textAlign='center';g.textBaseline='middle';
  map.forEach((r,y)=>r.forEach((c,x)=>{
    g.fillStyle=c==='#'?wc:(x+y)%2?c1:c2;g.fillRect(x*S,y*S,S,S);
    if(c==='.'){g.fillStyle='#f6ecd2';g.fillRect(x*S+13,y*S+13,4,4)}
    if(c==='o')piece('♕','#ffd166',[x,y],24);
  }));
  if(item)piece(ITEMS[item.k][0],ITEMS[item.k][1],[item.x,item.y],24+Math.sin(clock*8)*4);
  if(bonus)piece('★','#ffd166',[9,11]);
  foes.forEach(f=>piece(f.ch,fx.freeze?'#9ee7ff':f.scared?(power<2&&(clock*6|0)%2?'#fff':'#5565d8'):f.col,pos(f)));
  g.save();g.shadowBlur=fx.queen||fx.smash||fx.magnet?22:8;g.shadowColor=fx.queen?'#ffd166':fx.smash?'#ff9f43':fx.magnet?'#ff7ad9':'#fff';
  piece(fx.queen?'♛':'♞',fx.queen?'#ffd166':'#fff',pos(me),fx.queen?36:32);g.restore();
  g.font='bold 18px Georgia';for(const q of parts){g.fillStyle=q.col;if(q.text)g.fillText(q.text,q.x,q.y);else g.fillRect(q.x-2,q.y-2,4,4)}
  g.restore();
  g.fillStyle='#ffd166';g.fillRect(0,0,cv.width*(crown||0)/45,5);
  const msg={start:'Tap or press Space to start',ready:'Level '+level+'. Tap to continue',pause:'Paused',over:'Game over. Tap to play again'}[state];
  if(msg){g.fillStyle='#000c';g.fillRect(0,270,570,60);g.fillStyle='#f6ecd2';g.font='bold 24px Georgia';g.fillText(msg,285,300)}
  $('hud').textContent=`Score ${score||0}, best ${best}, lives ${lives??3}, level ${level||1}, queen ${crown||0}/45, leap ${cool?Math.ceil(cool)+'s':'ready'}`;
}
function go(){if(state==='start'||state==='over')start();else if(state==='ready'||state==='pause')state='play'}
function dir(x,y){go();me.want=[x,y]}
const KEYS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
const pause=()=>{if(state==='play')state='pause';else go()};
addEventListener('keydown',e=>{const k=KEYS[e.key];if(k){e.preventDefault();dir(...k)}else if(e.key===' '){e.preventDefault();state==='play'?leap():go()}else if(e.key==='p')pause()});
document.querySelectorAll('[data-d]').forEach(b=>b.onpointerdown=()=>dir(...b.dataset.d.split(',').map(Number)));
let sx,sy;
cv.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;go()};
cv.onpointermove=e=>{if(sx==null)return;const x=e.clientX-sx,y=e.clientY-sy;if(Math.max(Math.abs(x),Math.abs(y))>18){Math.abs(x)>Math.abs(y)?dir(Math.sign(x),0):dir(0,Math.sign(y));sx=e.clientX;sy=e.clientY}};
cv.onpointerup=cv.onpointercancel=()=>{sx=null};
$('leap').onclick=leap;$('pause').onclick=pause;
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Sound off':'Sound on'};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')state='pause'});
board();spawn();
let last=0;
requestAnimationFrame(function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(state==='play'){update(dt);shake=Math.max(0,shake-dt);parts=parts.filter(q=>(q.t-=dt)>0);parts.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt})}draw();requestAnimationFrame(loop)});
