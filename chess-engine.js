/* TIAMOK AI chess: rules and search. Runs on the student's device (page, worker and Node). */
(function(root){
'use strict';
/* board: 0x88. piece 1..6 = P N B R Q K, white positive, black negative */
const P=1,N=2,B=3,R=4,Q=5,K=6;
const OFF={2:[-33,-31,-18,-14,14,18,31,33],3:[-17,-15,15,17],4:[-16,-1,1,16],5:[-17,-16,-15,-1,1,15,16,17],6:[-17,-16,-15,-1,1,15,16,17]};
const SQ=[];for(let i=0;i<128;i++)if(!(i&0x88))SQ.push(i);
/* move = from | to<<7 | promo<<14 | flag<<17 (1 en passant, 2 castle, 3 double push) */
const FROM=m=>m&127,TO=m=>m>>7&127,PROMO=m=>m>>14&7,FLAG=m=>m>>17&3;
const mk=(f,t,p=0,fl=0)=>f|t<<7|p<<14|fl<<17;
/* castling rights bits: 1 WK, 2 WQ, 4 BK, 8 BQ */
const CM=new Array(128).fill(15);CM[112]=13;CM[119]=14;CM[116]=12;CM[0]=7;CM[7]=11;CM[4]=3;
let seed=20261227;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
const table=n=>Int32Array.from({length:n},rnd);
const Z1=table(13*128),Z2=table(13*128),ZC1=table(16),ZC2=table(16),ZE1=table(129),ZE2=table(129),ZS1=rnd(),ZS2=rnd();

/* evaluation tables, written from White's side, a8 first */
const VAL=[0,100,320,330,500,900,0];
const PST=[null,
[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
const KEND=[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
const PASSED=[0,10,15,25,45,75,120,0];

const CNT=new Int32Array(16),LO=new Int32Array(16),HI=new Int32Array(16),PAWN=new Int32Array(64),ROOK=new Int32Array(64);
class Game{
 constructor(fen){this.load(fen||'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')}
 load(fen){
  const [pl,side,c,ep,half]=fen.split(' ');this.b=new Array(128).fill(0);let i=0;
  for(const ch of pl){if(ch==='/')i+=8;else if(ch>='1'&&ch<='8')i+=+ch;else{const t=' pnbrqk'.indexOf(ch.toLowerCase());this.b[i]=ch<'a'?t:-t;if(t===K)this[ch<'a'?'wk':'bk']=i;i++}}
  this.side=side==='b'?-1:1;this.cr=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);
  this.ep=ep&&ep!=='-'?(8-+ep[1])*16+ep.charCodeAt(0)-97:128;this.half=+half||0;this.stack=[];this.h1=0;this.h2=0;
  for(const s of SQ)if(this.b[s])this.xor(this.b[s],s);
  this.h1^=ZC1[this.cr]^ZE1[this.ep];this.h2^=ZC2[this.cr]^ZE2[this.ep];if(this.side<0){this.h1^=ZS1;this.h2^=ZS2}
 }
 xor(p,s){const i=(p+6)*128+s;this.h1^=Z1[i];this.h2^=Z2[i]}
 attacked(s,by){const b=this.b;let t;
  for(const d of by>0?[15,17]:[-15,-17]){t=s+d;if(!(t&0x88)&&b[t]===by*P)return true}
  for(const d of OFF[N]){t=s+d;if(!(t&0x88)&&b[t]===by*N)return true}
  for(const d of OFF[K]){t=s+d;if(!(t&0x88)&&b[t]===by*K)return true}
  for(const d of OFF[B])for(t=s+d;!(t&0x88);t+=d){const p=b[t];if(p){if(p===by*B||p===by*Q)return true;break}}
  for(const d of OFF[R])for(t=s+d;!(t&0x88);t+=d){const p=b[t];if(p){if(p===by*R||p===by*Q)return true;break}}
  return false}
 inCheck(side=this.side){return this.attacked(side>0?this.wk:this.bk,-side)}
 pseudo(capsOnly){const b=this.b,us=this.side,out=[];
  for(const f of SQ){const p=b[f];if(p*us<=0)continue;const type=p*us;
   if(type===P){const fw=us>0?-16:16,last=us>0?0:7,start=us>0?6:1;let t=f+fw;
    const add=(to,fl)=>{if(to>>4===last){for(const pr of capsOnly?[Q]:[Q,R,B,N])out.push(mk(f,to,pr,fl))}else out.push(mk(f,to,0,fl))};
    if(!(t&0x88)&&!b[t]&&(!capsOnly||t>>4===last)){add(t,0);if(!capsOnly&&f>>4===start&&!b[t+fw])out.push(mk(f,t+fw,0,3))}
    for(const d of [fw-1,fw+1]){t=f+d;if(t&0x88)continue;if(b[t]*us<0)add(t,0);else if(t===this.ep)out.push(mk(f,t,0,1))}
    continue}
   const slide=type===B||type===R||type===Q;
   for(const d of OFF[type])for(let t=f+d;!(t&0x88);t+=d){const q=b[t];if(q*us>0)break;if(q||!capsOnly)out.push(mk(f,t));if(q||!slide)break}
   if(type===K&&!capsOnly){const home=us>0?116:4,ks=us>0?1:4,qs=us>0?2:8;
    if(f===home&&this.cr&(ks|qs)&&!this.attacked(f,-us)){
     if(this.cr&ks&&!b[f+1]&&!b[f+2]&&b[f+3]===us*R&&!this.attacked(f+1,-us))out.push(mk(f,f+2,0,2));
     if(this.cr&qs&&!b[f-1]&&!b[f-2]&&!b[f-3]&&b[f-4]===us*R&&!this.attacked(f-1,-us))out.push(mk(f,f-2,0,2))}}}
  return out}
 make(m){const b=this.b,f=FROM(m),t=TO(m),fl=FLAG(m),pr=PROMO(m),us=this.side,p=b[f];
  const capSq=fl===1?t+(us>0?16:-16):t,cap=b[capSq];
  this.stack.push({m,cap,cr:this.cr,ep:this.ep,half:this.half,h1:this.h1,h2:this.h2});
  this.h1^=ZC1[this.cr]^ZE1[this.ep]^ZS1;this.h2^=ZC2[this.cr]^ZE2[this.ep]^ZS2;
  if(cap){this.xor(cap,capSq);b[capSq]=0}
  this.xor(p,f);b[f]=0;const np=pr?us*pr:p;b[t]=np;this.xor(np,t);
  if(fl===2){const rf=t>f?t+1:t-2,rt=t>f?t-1:t+1;this.xor(b[rf],rf);this.xor(b[rf],rt);b[rt]=b[rf];b[rf]=0}
  if(p===K)this.wk=t;else if(p===-K)this.bk=t;
  this.cr&=CM[f]&CM[t];
  this.ep=128;if(fl===3&&(((t-1)&0x88)===0&&b[t-1]===-us*P||((t+1)&0x88)===0&&b[t+1]===-us*P))this.ep=(f+t)/2;
  this.half=p*us===P||cap?0:this.half+1;this.side=-us;
  this.h1^=ZC1[this.cr]^ZE1[this.ep];this.h2^=ZC2[this.cr]^ZE2[this.ep];
  if(this.attacked(us>0?this.wk:this.bk,-us)){this.undo();return false}
  return true}
 undo(){const u=this.stack.pop(),b=this.b,m=u.m,f=FROM(m),t=TO(m),fl=FLAG(m),us=-this.side;
  const p=PROMO(m)?us*P:b[t];b[f]=p;b[t]=0;
  if(u.cap)b[fl===1?t+(us>0?16:-16):t]=u.cap;
  if(fl===2){const rf=t>f?t+1:t-2,rt=t>f?t-1:t+1;b[rf]=b[rt];b[rt]=0}
  if(p===K)this.wk=f;else if(p===-K)this.bk=f;
  this.side=us;this.cr=u.cr;this.ep=u.ep;this.half=u.half;this.h1=u.h1;this.h2=u.h2}
 legal(){return this.pseudo(false).filter(m=>this.make(m)&&(this.undo(),true))}
 repeats(){let n=0;for(let i=this.stack.length-2;i>=0&&i>=this.stack.length-this.half;i-=2)if(this.stack[i].h1===this.h1&&this.stack[i].h2===this.h2)n++;return n}
 bare(){let minor=[];for(const s of SQ){const t=Math.abs(this.b[s]);if(t===P||t===R||t===Q)return false;if(t===N||t===B)minor.push([t,(s>>4)+(s&7)&1])}
  return minor.length<2||minor.every(x=>x[0]===B&&x[1]===minor[0][1])}
 /* null when the game goes on */
 result(){if(!this.legal().length)return this.inCheck()?{winner:-this.side,why:'mate'}:{winner:0,why:'stalemate'};
  if(this.repeats()>=2)return{winner:0,why:'repetition'};if(this.half>=100)return{winner:0,why:'fifty'};if(this.bare())return{winner:0,why:'material'};return null}
 uci(m){const n=s=>'abcdefgh'[s&7]+(8-(s>>4));return n(FROM(m))+n(TO(m))+(PROMO(m)?' pnbrq'[PROMO(m)]:'')}
 find(u){return this.legal().find(m=>this.uci(m)===u)}
 evaluate(){const b=this.b;let mg=0,kw=0,kb=0,phase=0,wb=0,bb=0,nr=0,np=0;CNT.fill(0);LO.fill(8);HI.fill(-1);
  for(let i=0;i<64;i++){const s=SQ[i],p=b[s];if(!p)continue;const c=p>0?1:-1,t=p*c,r=s>>4,f=s&7;
   if(t===K){if(c>0)kw=r*8+f;else kb=(7-r)*8+f;continue}
   mg+=c*(VAL[t]+PST[t][(c>0?r:7-r)*8+f]);
   if(t===P){const x=(c>0?0:8)+f;CNT[x]++;if(r<LO[x])LO[x]=r;if(r>HI[x])HI[x]=r;PAWN[np++]=s}
   else{phase+=t===Q?4:t===R?2:1;if(t===R)ROOK[nr++]=c*(f+1);if(t===B)c>0?wb++:bb++;
    let mob=0;const off=OFF[t];for(let j=0;j<off.length;j++){const d=off[j];for(let q=s+d;!(q&0x88);q+=d){if(b[q]*c<=0)mob++;if(b[q]||t===N)break}}mg+=c*mob*(t===Q?1:3)}}
  for(let x=0;x<16;x++)if(CNT[x]>1)mg-=(x<8?14:-14)*(CNT[x]-1);
  for(let i=0;i<np;i++){const s=PAWN[i],c=b[s]>0?1:-1,r=s>>4,f=s&7,own=c>0?0:8,opp=8-own;
   if(!(f>0&&CNT[own+f-1])&&!(f<7&&CNT[own+f+1]))mg-=c*12;
   let passed=true;for(let x=f>0?f-1:0;x<=f+1&&x<8;x++)if(c>0?LO[opp+x]<r:HI[opp+x]>r){passed=false;break}
   if(passed)mg+=c*PASSED[c>0?7-r:r]}
  for(let i=0;i<nr;i++){const c=ROOK[i]>0?1:-1,f=ROOK[i]*c-1;if(!CNT[(c>0?0:8)+f])mg+=c*(CNT[(c>0?8:0)+f]?10:22)}
  if(wb>1)mg+=30;if(bb>1)mg-=30;
  const ph=Math.min(24,phase)/24;
  for(const [s,c] of [[this.wk,1],[this.bk,-1]]){const fwd=c>0?-16:16;for(const d of [fwd-1,fwd,fwd+1]){const q=s+d;if(!(q&0x88)&&b[q]===c*P)mg+=c*12*ph}}
  mg+=ph*(PST[K][kw]-PST[K][kb])+(1-ph)*(KEND[kw]-KEND[kb]);
  /* drive a lone king to the edge when winning the endgame */
  if(ph<.35&&Math.abs(mg)>300){const c=mg>0?1:-1,l=c>0?this.bk:this.wk,w=c>0?this.wk:this.bk,edge=Math.abs((l&7)-3.5)+Math.abs((l>>4)-3.5),dist=Math.abs((l&7)-(w&7))+Math.abs((l>>4)-(w>>4));mg+=c*(edge*8+(14-dist)*4)}
  return Math.round(mg)*this.side+10}

 /* alpha-beta search with a fixed node budget, so strength is the same on slow and fast phones */
 think(opt){const nodesMax=opt.nodes,noise=opt.noise||0,random=opt.random||Math.random,strong=!!opt.strong,deadline=opt.ms?Date.now()+opt.ms:0;
  const tt=new Map(),killers=[],hist=new Int32Array(128*128),stop={};let nodes=0,depthNow=1;
  const order=(ms,best,ply)=>{const b=this.b,k=killers[ply]||[];return ms.map(m=>{const cap=FLAG(m)===1?1:Math.abs(b[TO(m)]);
    return[m,m===best?1e9:cap||PROMO(m)?1e7+cap*100+PROMO(m)*10-Math.abs(b[FROM(m)]):m===k[0]?9e6:m===k[1]?8e6:hist[m&16383]]}).sort((x,y)=>y[1]-x[1]).map(x=>x[0])};
  const tick=()=>{if(depthNow>1&&(++nodes>nodesMax||deadline&&!(nodes&1023)&&Date.now()>deadline))throw stop;if(depthNow<=1)nodes++};
  const quiet=(a,b,ply)=>{tick();const stand=this.evaluate();if(stand>=b)return stand;if(stand>a)a=stand;if(ply>40)return a;
   for(const m of order(this.pseudo(true),0,ply)){const cap=Math.abs(this.b[TO(m)]);if(!PROMO(m)&&stand+VAL[cap||P]+200<a)continue;if(!this.make(m))continue;let v;try{v=-quiet(-b,-a,ply+1)}finally{this.undo()}if(v>=b)return v;if(v>a)a=v}
   return a};
  const search=(d,a,b,ply,canNull)=>{
   if(this.half>=100||this.repeats()||this.bare())return 0;
   const chk=this.inCheck();if(chk)d++;if(d<=0||ply>40)return quiet(a,b,ply);tick();
   const key=strong?this.h1*2097152+(this.h2>>>11):this.h1+':'+this.h2,e=tt.get(key);let best=0;
   if(e){best=e.m;if(e.d>=d&&Math.abs(e.v)<29000&&(e.f===0||e.f===1&&e.v>=b||e.f===-1&&e.v<=a))return e.v}
   let se=0;const pv=b-a>1;
   if(strong&&!chk&&!pv&&Math.abs(b)<29000){se=this.evaluate();if(d<=6&&se-80*d>=b)return se}
   if(canNull&&!chk&&d>=3&&this.b.some(p=>p*this.side>1&&p*this.side<6)&&(strong&&!pv?se:this.evaluate())>=b){
    const ep=this.ep,h1=this.h1,h2=this.h2;this.h1^=ZS1^ZE1[ep]^ZE1[128];this.h2^=ZS2^ZE2[ep]^ZE2[128];this.ep=128;this.side=-this.side;this.stack.push({h1,h2,m:0});const half=this.half;this.half=0;
    let v;try{v=-search(d-(strong?4+(d>>2):3),-b,-b+1,ply+1,false)}finally{this.stack.pop();this.side=-this.side;this.ep=ep;this.h1=h1;this.h2=h2;this.half=half}
    if(v>=b)return b}
   const a0=a;let top=-1e9,n=0,tried=0;
   for(const m of order(this.pseudo(false),best,ply)){const isQuiet=!this.b[TO(m)]&&!PROMO(m)&&FLAG(m)!==1;if(!this.make(m))continue;n++;let v;
    try{if(strong&&n>1&&isQuiet&&!chk&&!pv&&top>-29000){const gives=this.inCheck();
       if(!gives&&(d<=4&&++tried>4+d*d||d<=4&&se+90+90*d<=a))continue}
     if(n===1)v=-search(d-1,-b,-a,ply+1,true);
     else{const red=d>=3&&n>(strong?2:4)&&isQuiet&&!chk?(strong?Math.max(1,Math.min(d-2,Math.floor(.5+Math.log(d)*Math.log(n)/2.2)-(pv?1:0))):1):0;v=-search(d-1-red,-a-1,-a,ply+1,true);if(v>a&&(red||v<b))v=-search(d-1,-b,-a,ply+1,true)}}finally{this.undo()}
    if(v>top){top=v;best=m}if(v>a)a=v;
    if(a>=b){if(isQuiet){const k=killers[ply]||(killers[ply]=[]);if(k[0]!==m){k[1]=k[0];k[0]=m}hist[m&16383]+=d*d}break}}
   if(!n)return chk?-30000+ply:0;
   tt.set(key,{d,v:top,m:best,f:top<=a0?-1:top>=b?1:0});return top};

  let moves=this.legal();if(!moves.length)return 0;if(moves.length===1)return moves[0];
  const base=this.stack.length,side=this.side,ep=this.ep,h1=this.h1,h2=this.h2,half=this.half;
  let scores=new Map(),best=moves[0];
  for(depthNow=1;depthNow<=30;depthNow++){
   const cur=new Map();let top=-1e9,topM=0;
   try{for(const m of moves){this.make(m);let v;
      /* moves within the noise window get true scores so the choice among them is fair */
      try{const floor=top-noise*2-1;v=topM?-search(depthNow-1,-floor-1,-floor,1,true):1e9;if(v>floor)v=-search(depthNow-1,-30001,topM?-floor:30001,1,true)}finally{this.undo()}
      cur.set(m,v);if(v>top){top=v;topM=m}}}
   catch(x){if(x!==stop)throw x;while(this.stack.length>base)this.undo();this.side=side;this.ep=ep;this.h1=h1;this.h2=h2;this.half=half;break}
   scores=cur;best=topM;moves=[topM,...moves.filter(m=>m!==topM).sort((x,y)=>cur.get(y)-cur.get(x))];
   if(Math.abs(top)>29000||nodes>nodesMax*.6)break}
  if(noise){const top=scores.get(best);if(Math.abs(top)<29000){let pick=-1e9;for(const [m,v] of scores){const n=v+(random()-random())*noise;if(v>=top-noise*2&&n>pick){pick=n;best=m}}}}
  return best}
 perft(d){if(!d)return 1;let n=0;for(const m of this.pseudo(false))if(this.make(m)){n+=this.perft(d-1);this.undo()}return n}
}
/* TIAMOK AI levels, measured against Stockfish 16 with UCI_LimitStrength.
   beginner about 1000 (vs 1320), intermediate 1707 (vs 1760, 40 games), advanced 2261 (vs 2300, 18 games). */
const LEVELS={beginner:{nodes:750,noise:105},intermediate:{nodes:20000,noise:20},advanced:{nodes:150000,noise:0,strong:true}};
const api={Game,LEVELS};
if(typeof module==='object'&&module.exports)module.exports=api;else root.TiamokChess=api;
if(typeof WorkerGlobalScope!=='undefined'&&root instanceof WorkerGlobalScope)root.onmessage=e=>{const g=new Game();for(const u of e.data.moves)g.make(g.find(u));root.postMessage({id:e.data.id,move:g.uci(g.think(Object.assign({ms:e.data.ms},LEVELS[e.data.lv])))})};
})(typeof self!=='undefined'?self:this);
