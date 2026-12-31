(function(){
'use strict';
const {Game}=TiamokChess,$=id=>document.getElementById(id);
let bn=false;try{bn=JSON.parse(localStorage.getItem('shikkha')||'{}').lang==='bn'}catch(e){}
const bi=(a,b)=>bn?b:a,NAME=['',bi('pawn','বড়ে'),bi('knight','ঘোড়া'),bi('bishop','গজ'),bi('rook','নৌকা'),bi('queen','মন্ত্রী'),bi('king','রাজা')];
/* saved: the game in progress and the record */
let st={moves:[],you:1,over:null,w:0,d:0,l:0,tc:5,lv:'intermediate',time:null,since:0};
try{st=Object.assign(st,JSON.parse(localStorage.getItem('shikkha-chess')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('shikkha-chess',JSON.stringify(st))}catch(e){}};
/* time controls in minutes, and the daily limit shared by all of them */
const TC={3:bi('3 min Blitz','৩ মিনিট ব্লিটজ'),5:bi('5 min Blitz','৫ মিনিট ব্লিটজ'),10:bi('10 min Rapid','১০ মিনিট র‍্যাপিড')},DAILY=5;
const LV={beginner:[bi('Beginner','সহজ'),1000,bi('1000','১০০০')],intermediate:[bi('Intermediate','মাঝারি'),1700,bi('1700','১৭০০')],advanced:[bi('Advanced','কঠিন'),2260,bi('2260','২২৬০')]};
let pickLv='intermediate';
const today=()=>new Date().toLocaleDateString('en-CA');
/* read fresh each time, so a second tab cannot get extra games */
const used=()=>{try{const x=JSON.parse(localStorage.getItem('shikkha-chess-day'));return x&&x.day===today()?x.n:0}catch(e){return 0}};
const count=()=>{try{localStorage.setItem('shikkha-chess-day',JSON.stringify({day:today(),n:used()+1}))}catch(e){}};
const left=()=>Math.max(0,DAILY-used());
const blocked=()=>!st.moves.length&&!left();
const full=()=>({1:st.tc*6e4,'-1':st.tc*6e4});
let g,sel=null,worker=null,job=0,thinking=false,armed=false,pick=5,view='setup',side='w',promo=null,animate=false;
function restore(){g=new Game();for(const u of st.moves){const m=g.find(u);if(m===undefined){st.moves=[];st.over=null;g=new Game();break}g.make(m)}
 if(!TC[st.tc])st.tc=5;
 if(st.moves.length&&!st.time){st.moves=[];st.over=null;g=new Game()}
 if(!st.time)st.time=full();
 if(!LV[st.lv])st.lv='intermediate';
 pick=st.tc;pickLv=st.lv}
/* the clocks start with the first move and keep running if the app is closed */
const running=()=>!st.over&&st.moves.length>0;
const remain=side=>Math.max(0,st.time[side]-(running()&&g.side===side?Date.now()-st.since:0));
const mmss=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function clocks(){for(const [id,side] of [['top',-st.you],['bottom',st.you]]){const e=$(id),ms=remain(side);
 e.querySelector('b').textContent=mmss(ms);e.className='clock'+(running()&&g.side===side?' on':'')+(ms<=3e4?' low':'');
 e.querySelector('span').textContent=side===st.you?bi('You','তুমি'):'TIAMOK AI · '+LV[st.lv][0]}}
function flag(){
 if(!running()||remain(g.side)>0)return false;
 st.time[g.side]=0;const winner=-g.side;
 /* a lone king, or king with one knight or bishop, cannot win on time */
 const own=g.b.filter((p,s)=>!(s&0x88)&&p*winner>0&&p*winner<6).map(Math.abs);
 job++;promo=null;
 finish({winner:!own.length||own.length===1&&(own[0]===2||own[0]===3)?0:winner,why:'time'});save();draw();return true}

const BASE='<path d="M11 36h23q2 0 2 2v3H9v-3q0-2 2-2z"/>';
const SHAPE=['',
 '<path d="M17 20h11l-2 3c0 6 4 8 5 13H14c1-5 5-7 5-13z"/><circle cx="22.5" cy="14" r="6.5"/>',
 '<path d="M14 36c0-9 10-11 9-17l-4 3c-2 3-7 4-9 1-1-2 1-4 3-6l6-8 1-5 4 4c10 1 13 10 12 19l-1 9z"/><circle class="x" cx="20" cy="14" r="1.6"/>',
 '<path d="M22.5 9c6 5 9 9 9 14 0 4-3 6-5 7l3 6H16l3-6c-2-1-5-3-5-7 0-5 3-9 8.500-14z"/><circle cx="22.500" cy="7" r="3"/><path class="l" d="M25 15l-5 8"/>',
 '<path d="M11 8h6v4h3V8h5v4h3V8h6v10l-4 3 1 11 3 4H11l3-4 1-11-4-3z"/><path class="l" d="M15 21h15M14 32h17"/>',
 '<path d="M13 36l1-6L7 14l9 9 2-14 4.500 13L27 9l2 14 9-9-7 16 1 6z"/><circle cx="7" cy="13" r="2.800"/><circle cx="18" cy="8" r="2.800"/><circle cx="27" cy="8" r="2.800"/><circle cx="38" cy="13" r="2.800"/><path class="l" d="M15 31h15"/>',
 '<path d="M21 3h3v4h4v3h-4v6h-3v-6h-4V7h4z"/><path d="M22.500 18c4-7 16-4 14 5-1 5-7 7-7 10v3H16v-3c0-3-6-5-7-10-2-9 9.500-12 13.500-5z"/><path class="l" d="M16 31h13"/>'];
function piece(t,white){const f=white?'#fbf6e6':'#2a2c3a',o=white?'#35291a':'#0b0c12',l=white?'#35291a':'#cfc8b4';
 return `<svg viewBox="0 0 45 45" aria-hidden="true"><g fill="${f}" stroke="${o}" stroke-width="1.6" stroke-linejoin="round">${(SHAPE[t]+BASE).replace(/class="x"/g,`fill="${l}" stroke="none"`).replace(/class="l"/g,`fill="none" style="stroke:${l}" stroke-linecap="round"`)}</g></svg>`}
const el=(tag,props)=>Object.assign(document.createElement(tag),props);
const why=()=>({mate:bi('by checkmate','চেকমেটে'),stalemate:bi('by stalemate','স্টেলমেটে'),repetition:bi('same position three times','একই অবস্থান তিনবার'),fifty:bi('by the 50-move rule','৫০ চালের নিয়মে'),material:bi('not enough pieces to mate','চেকমেটের মতো ঘুঁটি নেই'),resign:bi('by resignation','হার মেনে নেওয়ায়'),time:bi('on time','সময় শেষে')})[st.over.why];
function players(){
 const count=c=>{const n=[0,0,0,0,0,0,0];g.b.forEach((p,s)=>{if(!(s&0x88)&&p*c>0)n[p*c]++});return n};
 const full=[0,8,2,2,2,1,1],have={1:count(1),'-1':count(-1)},score=c=>[0,1,3,3,5,9,0].reduce((a,v,i)=>a+v*have[c][i],0);
 for(const [id,c] of [['top',-st.you],['bottom',st.you]]){
  let taken='';for(const t of [1,2,3,4,5])for(let i=have[-c][t];i<full[t];i++)taken+=piece(t,-c>0);
  const lead=score(c)-score(-c),mine=c===st.you;
  $(id).innerHTML=`<div class="face">${piece(mine?6:2,c>0)}</div><div class="who"><b>${mine?bi('You','তুমি'):'TIAMOK AI · '+LV[st.lv][0]}</b><div class="taken">${taken}${lead>0?`<em>+${lead}</em>`:''}</div></div><div class="time"></div>`}
 clocks()}
function clocks(){for(const [id,c] of [['top',-st.you],['bottom',st.you]]){const e=$(id),ms=remain(c),t=e.querySelector('.time');if(!t)continue;
 t.textContent=mmss(ms);e.className='player'+(running()&&g.side===c?' on':'')+(ms<=3e4&&running()?' low':'')}}
function drawBoard(){
 let pos=g;if(ply!==null){pos=new Game();for(const u of st.moves.slice(0,ply))pos.make(pos.find(u))}
 const board=$('board'),had=document.activeElement&&document.activeElement.dataset.s;board.textContent='';
 const legal=sel===null?[]:pos.legal().filter(m=>(m&127)===sel),last=pos.stack.length?pos.stack[pos.stack.length-1].m:null,chk=pos.inCheck()?(pos.side>0?pos.wk:pos.bk):-1;
 const at=s=>{const r=s>>4,f=s&7;return st.you>0?[f,r]:[7-f,7-r]};
 for(let i=0;i<64;i++){const j=st.you>0?i:63-i,r=j>>3,f=j&7,s=r*16+f,p=pos.b[s],name='abcdefgh'[f]+(8-r),to=legal.some(m=>(m>>7&127)===s);
  const b=el('button',{type:'button',className:((r+f)%2?'d':'')+(last!==null&&(s===(last&127)||s===(last>>7&127))?' last':'')+(s===sel?' sel':'')+(s===chk?' check':'')+(to?' to'+(p?' cap':''):'')});
  b.dataset.s=s;b.setAttribute('aria-label',name+(p?' '+bi(p>0?'white':'black',p>0?'সাদা':'কালো')+' '+NAME[Math.abs(p)]:''));
  if(p)b.innerHTML=piece(Math.abs(p),p>0);
  if(i%8===0)b.appendChild(el('span',{className:'coord r',textContent:8-r}));
  if(i>=56)b.appendChild(el('span',{className:'coord f',textContent:'abcdefgh'[f]}));
  b.onclick=()=>tap(s);board.appendChild(b);
  if(String(s)===had)b.focus({preventScroll:true});
  if(animate&&!dropped&&last!==null&&s===(last>>7&127)&&p){const [x1,y1]=at(last&127),[x2,y2]=at(s),v=b.querySelector('svg');
   if(v.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.animate([{transform:`translate(${(x1-x2)*106}%,${(y1-y2)*106}%)`},{transform:'none'}],{duration:180,easing:'ease-out'})}}
 animate=false}
function overlay(){
 const o=$('over');o.textContent='';o.hidden=!(promo||st.over&&!peek);if(o.hidden)return;
 const box=el('div',{});o.appendChild(box);
 if(promo){const row=el('div',{id:'promo'});box.appendChild(row);for(const m of promo){const b=el('button',{type:'button',innerHTML:piece(m>>14&7,st.you>0)});b.setAttribute('aria-label',NAME[m>>14&7]);b.onclick=()=>{promo=null;play(g.uci(m))};row.appendChild(b)}return}
 const w=st.over.winner;
 box.appendChild(el('b',{textContent:w===0?bi('Draw','ড্র'):w===st.you?bi('You won!','তুমি জিতেছ!'):bi('TIAMOK AI wins','TIAMOK AI জিতেছে')}));
 box.appendChild(el('p',{textContent:why()}));
 const next=el('button',{type:'button',className:'main',textContent:bi('New game','নতুন খেলা')});next.onclick=()=>{view='setup';draw()};
 const look=el('button',{type:'button',textContent:bi('See the board','বোর্ড দেখো')});look.onclick=()=>{peek=true;o.hidden=true};
 box.append(next,look)}
function draw(){
 $('setup').hidden=view!=='setup';$('game').hidden=view!=='game';
 $('left').innerHTML=Array.from({length:DAILY},(_,i)=>`<s class="${i<left()?'on':''}"></s>`).join('')+`<span>${bi(left()+' left today','আজ বাকি '+left())}</span>`;
 if(view==='setup'){
  for(const [id,v] of [['lv',pickLv],['tc',String(pick)],['side',side]])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===v);
  $('play').disabled=!left();$('play').textContent=left()?bi('Play','খেলো'):bi('Come back tomorrow','আগামীকাল এসো');
  $('record').textContent=bi(`Your record: ${st.w} won · ${st.d} drawn · ${st.l} lost`,`তোমার ফল: ${st.w} জয় · ${st.d} ড্র · ${st.l} হার`);return}
 drawBoard();players();overlay();
 $('status').textContent=st.over?(st.over.winner===0?bi('Draw','ড্র'):st.over.winner===st.you?bi('You won','তুমি জিতেছ'):bi('TIAMOK AI won','TIAMOK AI জিতেছে'))+' '+why():
  thinking?bi('TIAMOK AI is thinking…','TIAMOK AI ভাবছে…'):(g.inCheck()?bi('Check! ','কিস্তি! '):'')+bi('Your move','তোমার চাল');
 if(ply!==null)$('status').textContent=bi(`Looking back: move ${ply} of ${st.moves.length}`,`পেছনের চাল দেখছ: ${st.moves.length}টির মধ্যে ${ply}`);
 const shown=ply===null?st.moves.length:ply;
 $('first').disabled=$('prev').disabled=!shown;$('next').disabled=$('last').disabled=ply===null;
 const list=$('moves');list.textContent='';for(let i=0;i<st.moves.length;i+=2){const s=el('span',{});s.appendChild(el('i',{textContent:i/2+1+'.'}));for(let k=i;k<Math.min(i+2,st.moves.length);k++){const m=st.moves[k],b=el('button',{type:'button',className:k===shown-1?'cur':'',textContent:m.slice(0,2)+'–'+m.slice(2)});b.onclick=()=>go(k+1);s.appendChild(b)}list.appendChild(s)}const cur=list.querySelector('.cur');list.scrollLeft=cur?cur.offsetLeft-list.clientWidth/2:0;
 const r=$('res'),idle=st.over||!st.moves.length;r.className=armed?'armed':'';
 r.textContent=st.over?bi('New game','নতুন খেলা'):idle?bi('Change settings','সেটিং বদলাও'):armed?bi('Tap again to resign','নিশ্চিত করতে আবার চাপো'):bi('Resign','হার মানো')}
/* sounds are generated here, so there are no audio files and they work offline */
let ac=null,muted=false,warned=false;
try{muted=localStorage.getItem('shikkha-chess-mute')==='1'}catch(e){}
function unlock(){if(muted)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 try{if(!ac)ac=new A();if(ac.state==='suspended')ac.resume()}catch(e){}}
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,unlock,true);
function tone(freq,at,len,type,vol){const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,t);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+len)}
/* a short wooden knock: a burst of filtered noise plus a low thump */
function knock(at,pitch,vol){const n=Math.floor(ac.sampleRate*.05),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);
 const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),v=ac.createGain();src.buffer=buf;fl.type='bandpass';fl.frequency.value=pitch;fl.Q.value=1.4;v.gain.value=vol;
 src.connect(fl);fl.connect(v);v.connect(ac.destination);src.start(ac.currentTime+at);tone(pitch/7,at,.07,'sine',vol*.25)}
function sound(kind){
 if(muted||!ac)return;
 try{if(kind==='move')knock(0,1300,1.2);
  else if(kind==='capture'){knock(0,2100,1.5);knock(.06,900,1.2)}
  else if(kind==='check'){knock(0,1300,1);tone(880,.03,.18,'triangle',.22);tone(1175,.12,.22,'triangle',.22)}
  else if(kind==='low'){tone(1000,0,.09,'square',.08);tone(1000,.16,.09,'square',.08)}
  else{const notes={win:[523,659,784,1047],loss:[440,370,294,220],draw:[494,494,392]}[kind];notes.forEach((f,i)=>tone(f,.12+i*.13,.28,'triangle',.22))}}catch(e){}}
/* looking back: ply is null on the live position, otherwise the number of moves shown */
let ply=null,peek=false;
function go(n){
 const total=st.moves.length,now=ply===null?total:ply;n=Math.max(0,Math.min(total,n));if(n===now)return;
 animate=n===now+1;ply=n===total?null:n;sel=null;armed=false;peek=true;draw()}
function finish(r){ply=null;peek=false;sound(r.winner===0?'draw':r.winner===st.you?'win':'loss');st.over=r;promo=null;st[r.winner===0?'d':r.winner===st.you?'w':'l']++;thinking=false;sel=null}
function play(u){
 if(flag())return;
 const now=Date.now(),side=g.side;
 if(st.moves.length)st.time[side]=remain(side);else count();
 g.make(g.find(u));st.moves.push(u);animate=true;ply=null;st.since=now;sel=null;armed=false;const r=g.result();
 sound(g.inCheck()?'check':g.stack[g.stack.length-1].cap?'capture':'move');if(r)finish(r);save();draw();if(!st.over&&g.side!==st.you)ai()}
/* How long TIAMOK AI appears to think, in ms. Pacing only: it does not change how strongly it plays. */
function pace(u){
 const rnd=Math.random,ms=remain(g.side),n=st.moves.length;
 const taken=n&&g.stack[n-1].cap,recapture=taken&&u.slice(2,4)===st.moves[n-1].slice(2,4);
 /* about 2 s a move in 3 min, 4 s in 5 min, 8 s in 10 min, with a lot of variety */
 let t=st.tc*750*(.4+rnd()*1.2);
 if(n<12)t*=.35;                      /* opening moves come quickly */
 else if(rnd()<.12)t*=2.5;            /* now and then a long think */
 if(recapture)t*=.4;
 if(g.legal().length===1)t=600;
 /* speed up as its own clock runs down */
 return Math.min(Math.max(500,t),ms/(ms<3e4?40:15))}
function ai(){
 thinking=true;draw();const id=++job,t=Date.now();
 const done=u=>{if(id!==job||st.over)return;setTimeout(()=>{if(id!==job||st.over)return;thinking=false;play(u)},Math.max(0,pace(u)-(Date.now()-t)))};
 /* never spend more than a thirtieth of the AI's remaining time on one move, so slow phones do not lose on time */
 const budget=Math.max(150,remain(g.side)/30);
 const here=()=>setTimeout(()=>{if(id===job)done(g.uci(g.think(Object.assign({ms:budget},TiamokChess.LEVELS[st.lv]))))},50);
 if(!window.Worker)return here();
 if(!worker){worker=new Worker('chess-engine.js')}
 worker.onmessage=e=>{if(e.data.id===id)done(e.data.move)};worker.onerror=()=>{worker=null;here()};
 worker.postMessage({id,moves:st.moves,lv:st.lv,ms:budget});
}

function tap(s){
 if(ply!==null){ply=null;return draw()}
 if(flag()||st.over||thinking||blocked()||g.side!==st.you)return;armed=false;
 const opts=sel===null?[]:g.legal().filter(m=>(m&127)===sel&&(m>>7&127)===s);
 if(opts.length>1){promo=opts;return draw()}
 if(opts.length)return play(g.uci(opts[0]));
 sel=g.b[s]*st.you>0&&s!==sel?s:null;draw()}
/* drag and drop, for mouse and touch. A press that does not move stays an ordinary tap. */
let drag=null,dropped=false;
const squareAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest('#board button');return b?+b.dataset.s:null};
function endDrag(){if(drag&&drag.ghost){drag.ghost.remove();const b=$('board').querySelector(`[data-s="${drag.from}"]`);if(b)b.classList.remove('lifted')}drag=null}
$('board').addEventListener('pointerdown',e=>{
 if(drag||!e.isPrimary||e.button>0||ply!==null||st.over||thinking||promo||blocked()||g.side!==st.you)return;
 const b=e.target.closest('button');if(!b)return;const s=+b.dataset.s;
 if(g.b[s]*st.you>0)drag={from:s,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null}});
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.ghost){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  sel=drag.from;armed=false;draw();
  const b=$('board').querySelector(`[data-s="${drag.from}"]`),size=b.offsetWidth*1.2;
  drag.ghost=el('div',{id:'ghost',innerHTML:piece(Math.abs(g.b[drag.from]),st.you>0)});drag.ghost.style.width=drag.ghost.style.height=size+'px';
  b.classList.add('lifted');document.body.appendChild(drag.ghost)}
 /* on touch screens the piece rides above the finger, so it stays visible */
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=(e.clientY-(e.pointerType==='touch'?drag.ghost.offsetHeight*.45:0))+'px'});
window.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const moved=drag.ghost,from=drag.from,to=moved?squareAt(e):null;endDrag();
 if(to!==null&&to!==from&&sel===from&&g.legal().some(m=>(m&127)===from&&(m>>7&127)===to)){dropped=true;tap(to);dropped=false}});
window.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)endDrag()});
function fresh(){
 if(!left())return draw();
 job++;thinking=false;sel=null;promo=null;armed=false;st.moves=[];st.over=null;warned=false;ply=null;peek=false;
 st.you=side==='w'?1:side==='b'?-1:Math.random()<.5?1:-1;st.lv=pickLv;st.tc=pick;st.time=full();st.since=0;view='game';save();restore();draw();scrollTo(0,0);if(st.you<0)ai()}
function option(box,v,html,set){const b=el('button',{type:'button',innerHTML:html});b.dataset.v=v;b.onclick=()=>{set();draw()};$(box).appendChild(b)}
for(const [l,t] of [['beginner',1],['intermediate',2],['advanced',5]])option('lv',l,piece(t,true)+`<b>${LV[l][0]}</b><small>${bi('about ','প্রায় ')+LV[l][2]}</small>`,()=>{pickLv=l});
for(const m of [3,5,10])option('tc',String(m),`<b>${bi(m+' min',(m===3?'৩':m===5?'৫':'১০')+' মিনিট')}</b><small>${m<10?bi('Blitz','ব্লিটজ'):bi('Rapid','র‍্যাপিড')}</small>`,()=>{pick=m});
for(const [v,html] of [['w',piece(6,true)+`<b>${bi('White','সাদা')}</b>`],['r','<svg viewBox="0 0 45 45" aria-hidden="true"><text x="22.5" y="33" text-anchor="middle" font-size="32" font-weight="700" fill="#e3b657">?</text></svg>'+`<b>${bi('Random','যেকোনো')}</b>`],['b',piece(6,false)+`<b>${bi('Black','কালো')}</b>`]])option('side',v,html,()=>{side=v});
$('h-lv').textContent=bi('Opponent','প্রতিপক্ষ');$('h-tc').textContent=bi('Time for each player','প্রত্যেকের সময়');$('h-side').textContent=bi('Play as','যে রঙে খেলবে');
$('play').onclick=fresh;
const shownNow=()=>ply===null?st.moves.length:ply;
$('first').onclick=()=>go(0);$('prev').onclick=()=>go(shownNow()-1);$('next').onclick=()=>go(shownNow()+1);$('last').onclick=()=>go(st.moves.length);
for(const [id,a,b] of [['first','First move','প্রথম চাল'],['prev','Previous move','আগের চাল'],['next','Next move','পরের চাল'],['last','Latest move','সর্বশেষ চাল']])$(id).setAttribute('aria-label',bi(a,b));
document.addEventListener('keydown',e=>{if(view!=='game'||promo)return;const k={ArrowLeft:shownNow()-1,ArrowRight:shownNow()+1,Home:0,End:st.moves.length}[e.key];if(k!==undefined){e.preventDefault();go(k)}});
$('res').onclick=()=>{
 if(st.over||!st.moves.length){view='setup';armed=false;return draw()}
 if(!armed){armed=true;return draw()}
 armed=false;job++;thinking=false;sel=null;finish({winner:-st.you,why:'resign'});save();draw()};
setInterval(()=>{if(running()&&!flag()){clocks();
 const low=remain(st.you)<=1e4;if(low&&!warned&&g.side===st.you)sound('low');if(low&&g.side===st.you)warned=true}},200);
function speaker(){const b=$('snd');b.textContent=muted?'🔇':'🔊';b.setAttribute('aria-pressed',!muted);b.setAttribute('aria-label',muted?bi('Turn sound on','শব্দ চালু করো'):bi('Turn sound off','শব্দ বন্ধ করো'))}
$('snd').onclick=()=>{muted=!muted;try{localStorage.setItem('shikkha-chess-mute',muted?'1':'0')}catch(e){}speaker();if(!muted){unlock();sound('move')}};
speaker();
restore();
if(running())view='game';
/* time spent with the app closed is never charged to TIAMOK AI */
if(running()&&g.side!==st.you){st.since=Date.now();save()}
if(!flag()){draw();if(running()&&g.side!==st.you)ai()}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
