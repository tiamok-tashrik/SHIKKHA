/* Scientific calculator (991 CW type). Own parser, no eval, works offline. */
(function(){
'use strict';
let mode='calc',ang='D',expr='',out='0',val=0,ans=0,frac=false,shift=false,done=false,hist=[];const vars={A:0,B:0,C:0,D:0,x:0,y:0,M:0};
const toR=v=>ang==='D'?v*Math.PI/180:ang==='G'?v*Math.PI/200:v,frR=v=>ang==='D'?v*180/Math.PI:ang==='G'?v*200/Math.PI:v;
const snap=v=>Math.abs(v)<1e-14?0:v;
const fact=n=>{if(n<0||n%1||n>170)throw 0;let r=1;for(let i=2;i<=n;i++)r*=i;return r};
const F={sin:a=>snap(Math.sin(toR(a))),cos:a=>snap(Math.cos(toR(a))),tan:a=>{if(Math.abs(Math.cos(toR(a)))<1e-14)throw 0;return snap(Math.tan(toR(a)))},
'sin⁻¹':a=>frR(Math.asin(a)),'cos⁻¹':a=>frR(Math.acos(a)),'tan⁻¹':a=>frR(Math.atan(a)),sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,
log:(a,b)=>b===undefined?Math.log10(a):Math.log(b)/Math.log(a),ln:Math.log,'√':Math.sqrt,'∛':Math.cbrt,Abs:Math.abs};
function run(src,v){
 const t=src.match(/sin⁻¹|cos⁻¹|tan⁻¹|sinh|cosh|tanh|sin|cos|tan|log|ln|Abs|Ans|⁻¹|\d*\.?\d+(?:E-?\d+)?|\S/g)||[];let i=0;
 const eat=x=>t[i]===x&&++i;
 const starts=k=>k!==undefined&&(/^[\d.πe(√∛ABDxyM]/.test(k)||k==='Ans'||(k!=='C'&&F[k]));
 const expression=()=>{let a=term();for(;;){if(eat('+'))a+=term();else if(eat('-')||eat('−'))a-=term();else return a}};
 const term=()=>{let a=implied();for(;;){if(eat('×'))a*=implied();else if(eat('÷'))a/=implied();else return a}};
 const implied=()=>{let a=unary();while(starts(t[i]))a*=perm();return a};
 const unary=()=>eat('-')||eat('−')?-unary():perm();
 const perm=()=>{let a=power();if(eat('P'))return fact(a)/fact(a-power());if(eat('C')){const r=power();return fact(a)/fact(r)/fact(a-r)}return a};
 const power=()=>{const a=postfix();return eat('^')?Math.pow(a,unary()):a};
 const postfix=()=>{let a=primary();for(;;){if(eat('!'))a=fact(a);else if(eat('%'))a/=100;else if(eat('²'))a*=a;else if(eat('⁻¹'))a=1/a;else return a}};
 const primary=()=>{const k=t[i++];if(k===undefined)throw 0;
  if(/^\.?\d/.test(k))return Number(k);if(k==='π')return Math.PI;if(k==='e')return Math.E;if(k==='Ans')return ans;if(k in v)return v[k];
  if(k==='('){const a=expression();eat(')');return a}
  if(F[k]){if(k==='√'||k==='∛'){if(t[i]!=='(')return F[k](power())}if(!eat('('))throw 0;const a=expression(),b=eat(',')?expression():undefined;eat(')');return F[k](a,b)}
  throw 0};
 const r=expression();if(i<t.length||!isFinite(r))throw 0;return r;
}
const num=v=>{v=+v.toPrecision(10);return String(v).replace('e+','E').replace('e','E')};
function fraction(v){let a=v,h=1,hp=0,k=0,kp=1;for(let n=0;n<20;n++){const f=Math.floor(a);[h,hp]=[f*h+hp,h];[k,kp]=[f*k+kp,k];if(k>10000)return null;if(Math.abs(v-h/k)<1e-11*Math.max(1,Math.abs(v)))return k>1?h+'/'+k:null;a=1/(a-f)}return null}
function exact(v){if(!v)return null;const p=fraction(v/Math.PI)||(Math.abs(v/Math.PI-Math.round(v/Math.PI))<1e-11?String(Math.round(v/Math.PI)):null);if(p&&p!=='0'){const[a,b]=p.split('/');return(a==='1'?'':a==='-1'?'-':a)+'π'+(b?'/'+b:'')}
 for(let d=1;d<=12;d++){const q=(v*d)**2,n=Math.round(q);if(n>1&&n<10000&&Math.abs(q-n)<1e-8*n){let out=1,inn=n;for(let f=2;f*f<=inn;f++)while(inn%(f*f)===0){inn/=f*f;out*=f}if(inn>1)return(v<0?'-':'')+(out>1?out:'')+'√'+inn+(d>1?'/'+d:'')}}return null}
const show=()=>{const i=document.getElementById('cl-in'),o=document.getElementById('cl-out');if(i)i.value=expr;if(o)o.textContent=out;pv()};
const live=()=>{try{return'= '+num(run(expr,vars))}catch(_){return''}};
const pv=()=>{const p=document.getElementById('cl-pv');if(p)p.textContent=done?'':live()};
function ins(s){if(done){done=false;expr=/^([+−×÷^²!%PC]|⁻¹)/.test(s)?'Ans':'';out='0';const e=document.getElementById('cl-in');e.value=expr;e.setSelectionRange(expr.length,expr.length)}const i=document.getElementById('cl-in'),a=i.selectionStart??expr.length,b=i.selectionEnd??a;expr=expr.slice(0,a)+s+expr.slice(b);show();i.setSelectionRange(a+s.length,a+s.length)}
function equals(){try{val=run(expr,vars);ans=val;frac=false;out=num(val);done=true;if(expr!==(hist[0]||[])[0])hist=[[expr,out],...hist].slice(0,5)}catch(_){out=bi('Math ERROR','গাণিতিক ভুল')}show();if(done)R()}
window.clKey=k=>{
 const i=document.getElementById('cl-in');
 if(navigator.vibrate)navigator.vibrate(8);
 if(shift&&k!=='SHIFT'){shift=false;setTimeout(R)}
 if(k==='DEL'||k==='AC')done=false;
 if(k==='SHIFT'){shift=!shift;R();return}
 if(k==='AC'){expr='';out='0';val=0}
 else if(k==='DEL'){const a=i.selectionStart??expr.length;if(a){const m=expr.slice(0,a).match(/(sin⁻¹|cos⁻¹|tan⁻¹|sinh|cosh|tanh|sin|cos|tan|log|ln|Abs)\($|Ans$|⁻¹$|.$/)[0];expr=expr.slice(0,a-m.length)+expr.slice(a);show();i.setSelectionRange(a-m.length,a-m.length)}}
 else if(k==='=')return equals();
 else if(k==='S⇔D'){const f=fraction(val)||exact(val);if(f){frac=!frac;out=frac?f:num(val)}}
 else if(k==='ENG'){if(val){const e=Math.floor(Math.log10(Math.abs(val))/3)*3;out=num(val/10**e)+'E'+e}}
 else if(k==='ANG'){ang=ang==='D'?'R':ang==='R'?'G':'D';R();return}
 else if(k==='STO'){const n=document.getElementById('cl-var').value;vars[n]=val;out=n+' = '+num(val)}
 else if(k==='M+'){vars.M+=val;out='M = '+num(vars.M)}
 else return ins(k);
 show();
};
const KEYS=[['SHIFT','ANG','S⇔D','ENG','DEL','AC'],['sin(','cos(','tan(','log(','ln(',','],['x','^','²','√(','⁻¹','!'],['(',')','π','e','P','C'],['7','8','9','÷','%','A'],['4','5','6','×','Abs(','B'],['1','2','3','−','M','M+'],['0','.','E','+','Ans','=']];
const ALT={'sin(':'sin⁻¹(','cos(':'cos⁻¹(','tan(':'tan⁻¹(','log(':'sinh(','ln(':'cosh(',',':'tanh(','√(':'∛(',P:'y',C:'D'};
const calc=()=>`<div class="cl-screen"><small><span>${shift?'<b>S</b> ':''}${ang==='D'?'DEG':ang==='R'?'RAD':'GRA'}</span><span>${vars.M?'M':''}</span></small><input id="cl-in" inputmode="none" autocomplete="off" spellcheck="false" placeholder="0" aria-label="Expression" value="${esc(expr)}" oninput="clType(this.value)" onkeydown="if(event.key==='Enter')clKey('=');if(event.key==='Escape')clKey('AC')"><div id="cl-pv">${done?'':live()}</div><output id="cl-out">${out}</output></div>
<div class="cl-keys">${KEYS.flat().map(k=>{const a=ALT[k],u=shift&&a||k;return`<button class="${/^[\d.]$/.test(k)?'n':k==='='?'eq':k==='AC'||k==='DEL'?'del':k==='SHIFT'?'sh':''}" onclick="clKey('${u}')"><i>${a?a.replace(/\($/,''):'&nbsp;'}</i>${k.replace(/\($/,'')}</button>`}).join('')}</div>
<div class="cl-row"><select id="cl-var" aria-label="Variable">${Object.keys(vars).map(n=>`<option>${n}</option>`).join('')}</select><button class="b" onclick="clKey('STO')">STO</button></div>
${hist.length?`<div class="cl-hist">${hist.map((h,i)=>`<button onclick="clHist(${i})"><span>${esc(h[0])}</span><b>${h[1]}</b></button>`).join('')}</div>`:''}`;
window.clHist=i=>{expr=hist[i][0];done=false;out='0';R()};
window.clType=v=>{done=false;expr=v.replace(/\*/g,'×').replace(/\//g,'÷');pv()};

/* ---------- other modes ---------- */
const list=s=>s.split(/[\s,]+/).filter(Boolean).map(x=>run(x,vars));
const root=r=>r.map(num).join(', ');
function quad(a,b,c){const d=b*b-4*a*c,p=-b/(2*a),q=Math.sqrt(Math.abs(d))/(2*a);return d>=0?[num(p+q),num(p-q)]:[num(p)+' + '+num(Math.abs(q))+'i',num(p)+' − '+num(Math.abs(q))+'i']}
const M={
 stat:{label:['Data (separate with commas)'],go([s]){const d=list(s).sort((a,b)=>a-b),n=d.length;if(!n)throw 0;const sum=d.reduce((a,b)=>a+b,0),m=sum/n,ss=d.reduce((a,b)=>a+(b-m)**2,0),med=a=>(a[(a.length-1)>>1]+a[a.length>>1])/2,h=n>>1;
  return Object.entries({n,'x̄':m,'Σx':sum,'Σx²':d.reduce((a,b)=>a+b*b,0),'σx':Math.sqrt(ss/n),sx:n>1?Math.sqrt(ss/(n-1)):0,min:d[0],Q1:med(d.slice(0,h||1)),Med:med(d),Q3:med(d.slice(-(h||1))),max:d[n-1]}).map(([k,v])=>k+' = '+num(v)).join('\n')}},
 eq:{label:['Coefficients: 3 = quadratic, 4 = cubic (e.g. 1, -5, 6)'],go([s]){const c=list(s);if(!c[0])throw 0;if(c.length===3)return'x = '+quad(...c).join('\nx = ');if(c.length!==4)throw 0;
  const [a,b,d,e]=c,f=x=>((a*x+b)*x+d)*x+e;let B=1+Math.max(...c.map(v=>Math.abs(v/a))),lo=-B,hi=B;for(let i=0;i<200;i++){const x=(lo+hi)/2;(f(x)>0)===(a>0)?hi=x:lo=x}
  const r=+((lo+hi)/2).toPrecision(12),q=b+a*r;return'x = '+[num(r),...quad(a,q,d+q*r)].join('\nx = ')}},
 sim:{label:['Equation 1: a, b, (c,) result','Equation 2','Equation 3 (leave empty for 2 unknowns)'],go(rows){const m=rows.filter(r=>r.trim()).map(list),n=m.length;if(n<2||m.some(r=>r.length!==n+1))throw 0;
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(m[r][i])>Math.abs(m[p][i]))p=r;[m[i],m[p]]=[m[p],m[i]];if(Math.abs(m[i][i])<1e-12)throw 0;for(let r=0;r<n;r++)if(r!==i){const k=m[r][i]/m[i][i];m[r]=m[r].map((v,j)=>v-k*m[i][j])}}
  return m.map((r,i)=>'xyz'[i]+' = '+num(snap(r[n]/r[i]))).join('\n')}},
 base:{label:['Number','Its base (2, 8, 10 or 16)'],go([s,b]){b=+(b||10);s=s.trim().toUpperCase();if(![2,8,10,16].includes(b)||!s||[...s].some(c=>!'0123456789ABCDEF'.slice(0,b).includes(c)))throw 0;const n=BigInt({2:'0b',8:'0o',10:'',16:'0x'}[b]+s);return[['BIN',2],['OCT',8],['DEC',10],['HEX',16]].map(([k,r])=>k+': '+n.toString(r).toUpperCase()).join('\n')}},
 table:{label:['f(x), e.g. x²+1','Start','End','Step'],go([f,a,b,s]){const x0=run(a,vars),x1=run(b,vars),st=run(s,vars);if(!st||(x1-x0)/st<0||(x1-x0)/st>50)throw 0;let r=[];for(let i=0;i<=Math.floor((x1-x0)/st+1e-9);i++){const x=x0+i*st;let y;try{y=num(run(f,{...vars,x}))}catch(_){y='ERROR'}r.push('x = '+num(x)+'   f(x) = '+y)}return r.join('\n')}}
};
const mat=s=>{const m=s.split(';').filter(r=>r.trim()).map(list);if(!m.length||m.some(r=>r.length!==m[0].length))throw 0;return m};
const pm=m=>m.map(r=>r.map(v=>num(snap(v))).join('   ')).join('\n');
function gauss(m){const n=m.length;if(m[0].length!==n)throw 0;const a=m.map((r,i)=>[...r,...r.map((_,j)=>+(i===j))]);let det=1;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;if(Math.abs(a[p][i])<1e-12)return{det:0};if(p!==i){[a[i],a[p]]=[a[p],a[i]];det=-det}const d=a[i][i];det*=d;a[i]=a[i].map(v=>v/d);for(let r=0;r<n;r++)if(r!==i){const k=a[r][i];a[r]=a[r].map((v,j)=>v-k*a[i][j])}}return{det,inv:a.map(r=>r.slice(n))}}
M.calc2={label:['f(x), e.g. x² or sin(x)','From a (also the point for d/dx)','To b'],go([f,a,b]){const F1=x=>run(f,{...vars,x}),p=run(a,vars),h=1e-5,d='d/dx at x = '+num(p)+' : '+num(+((F1(p+h)-F1(p-h))/(2*h)).toPrecision(7));if(!b.trim())return d;const q=run(b,vars),n=1000,w=(q-p)/n;let t=F1(p)+F1(q);for(let i=1;i<n;i++)t+=(i%2?4:2)*F1(p+i*w);return'∫ = '+num(snap(+(t*w/3).toPrecision(9)))+'\n'+d}};
M.mat={label:['Matrix A (rows split by ; e.g. 1,2;3,4)','Matrix B (optional)'],go([x,y]){const A=mat(x);if(y.trim()){const B=mat(y),same=A.length===B.length&&A[0].length===B[0].length,o=[];if(same)o.push('A + B\n'+pm(A.map((r,i)=>r.map((v,j)=>v+B[i][j]))),'A − B\n'+pm(A.map((r,i)=>r.map((v,j)=>v-B[i][j]))));if(A[0].length===B.length)o.push('A × B\n'+pm(A.map(r=>B[0].map((_,j)=>r.reduce((t,v,k)=>t+v*B[k][j],0)))));if(!o.length)throw 0;return o.join('\n\n')}
 const T='Transpose\n'+pm(A[0].map((_,j)=>A.map(r=>r[j])));if(A.length!==A[0].length)return T;const g=gauss(A);return'det = '+num(g.det)+'\n\n'+(g.inv?'Inverse\n'+pm(g.inv):'No inverse')+'\n\n'+T}};
/* ---------- countdown timer ---------- */
let ac=null;
const cdLeft=()=>{const c=S.cd||{};return c.end?Math.max(0,c.end-Date.now()):c.left||0};
const cdBox=()=>`<div class="cd"><div class="cd-time">${fmt(cdLeft())}</div><div class="cd-row">${[1,5,10,25,45].map(n=>`<button onclick="cdStart(${n*60})">${n} min</button>`).join('')}</div><div class="cd-row"><input class="cd-m" type="number" min="0" max="599" placeholder="min" aria-label="Minutes"><input class="cd-s" type="number" min="0" max="59" placeholder="sec" aria-label="Seconds"><button onclick="cdCustom(this)">${bi('Start','শুরু')}</button></div><div class="cd-row"><button onclick="cdPause()">${S.cd&&S.cd.end?bi('Pause','বিরতি'):bi('Resume','আবার চালাও')}</button><button onclick="cdStart(0)">${bi('Reset','রিসেট')}</button></div></div>`;
const wake=()=>{try{ac=ac||new AudioContext();ac.resume()}catch(_){}};
window.cdStart=sec=>{wake();S.cd=sec>0?{end:Date.now()+sec*1e3}:{};save();R()};
window.cdCustom=b=>{const p=b.parentNode,sec=(+p.querySelector('.cd-m').value||0)*60+(+p.querySelector('.cd-s').value||0);if(sec>0)cdStart(sec)};
window.cdPause=()=>{wake();const l=cdLeft();if(!l)return;S.cd=S.cd.end?{left:l}:{end:Date.now()+l};save();R()};
setInterval(()=>{if(S.cd&&S.cd.end&&!cdLeft()){S.cd={};save();try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300]);if(ac)[0,.4,.8,1.2].forEach(w=>{const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=880;g.gain.value=.2;o.start(ac.currentTime+w);o.stop(ac.currentTime+w+.25)})}catch(_){}const d=document.createElement('button');d.className='cd-done';d.textContent=bi('⏰ Time is up! Tap to close','⏰ সময় শেষ! বন্ধ করতে চাপো');d.onclick=()=>d.remove();document.body.appendChild(d)}
 document.querySelectorAll('.cd-time').forEach(e=>e.textContent=fmt(Math.ceil(cdLeft()/1e3)*1e3))},250);
const timerPage=V.timer;V.timer=()=>timerPage()+`<section class="card"><h2>${bi('Countdown timer','কাউন্টডাউন টাইমার')}</h2>${cdBox()}</section>`;
const keep={};
window.clSolve=()=>{const v=[...document.querySelectorAll('.cl-field')].map((e,i)=>keep[mode+i]=e.value);let r;try{r=M[mode].go(v)}catch(_){r=bi('Check your input','ইনপুট ঠিক আছে কি না দেখো')}document.getElementById('cl-res').textContent=r};
window.clKeep=(i,v)=>keep[mode+i]=v;
window.clMode=m=>{mode=m;R()};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const tabs=()=>[['calc','Calculate','হিসাব'],['stat','Statistics','পরিসংখ্যান'],['eq','Equation','সমীকরণ'],['sim','Simultaneous','সহসমীকরণ'],['base','Base-N','সংখ্যা পদ্ধতি'],['table','Table','টেবিল'],['calc2','∫ d/dx','ক্যালকুলাস'],['mat','Matrix','ম্যাট্রিক্স'],['timer','Timer','টাইমার']].map(([k,a,b])=>`<button class="${mode===k?'on':''}" aria-pressed="${mode===k}" onclick="clMode('${k}')">${bi(a,b)}</button>`).join('');
D.calc=['Calculator','ক্যালকুলেটর'];
IC.calc='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>';
V.calc=()=>`<h1>${t('calc')}</h1><div class="cl"><div class="cl-tabs">${tabs()}</div>${mode==='calc'?calc():mode==='timer'?cdBox():M[mode].label.map((l,i)=>`<label>${l}<input class="cl-field" value="${esc(keep[mode+i])}" oninput="clKeep(${i},this.value)"></label>`).join('')+`<button class="b" onclick="clSolve()">${bi('Solve','সমাধান করো')}</button><pre id="cl-res" aria-live="polite"></pre>`}</div>`;
NAV.splice(4,0,'calc');
window.clRun=run;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.cd{text-align:center}.cd-time{font-size:48px;font-weight:700;font-variant-numeric:tabular-nums}.cd-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}.cd button{min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--bd);background:#303a52;color:#fff;cursor:pointer}.cd input{width:80px;border-radius:8px;border:1px solid var(--bd);padding:8px}.cd-done{position:fixed;inset:auto 16px 90px;z-index:120;padding:18px;border:0;border-radius:14px;background:#b63d3d;color:#fff;font-size:18px}
.cl{max-width:430px;margin:auto;background:#1b2130;color:#f3f6ff;border-radius:20px;padding:14px}
.cl button{cursor:pointer;font:inherit}.cl-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.cl-tabs button{background:#303a52;color:inherit;border:0;border-radius:99px;padding:6px 12px}.cl-tabs button.on{background:#f3f6ff;color:#111}
.cl-screen{background:#dce7da;color:#14201a;border-radius:10px;padding:8px 10px;text-align:right}.cl-screen small{display:flex;justify-content:space-between}#cl-pv{min-height:22px;opacity:.6}.cl-hist button{display:flex;justify-content:space-between;gap:10px;width:100%;background:none;border:0;border-top:1px solid #303a52;color:inherit;padding:8px 2px}.cl-hist span{overflow-wrap:anywhere;text-align:left}
.cl-screen input{width:100%;background:none;border:0;color:inherit;font-size:20px;padding:4px 0}.cl-screen output{display:block;font-size:30px;font-weight:700;overflow-wrap:anywhere}
.cl-keys{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:12px 0}
.cl-keys i{display:block;font-size:10px;font-style:normal;color:#ffd166;line-height:1.1}.cl-keys .n i,.cl-keys .eq i{display:none}.cl-keys .sh{background:#ffd166;color:#111}.cl-keys button:active{transform:scale(.94)}.cl-keys button{min-height:48px;border:0;border-radius:10px;background:#303a52;color:#fff;padding:0}
.cl-keys .n{background:#e9edf5;color:#111;font-weight:700}.cl-keys .del{background:#b63d3d}.cl-keys .eq{background:#1d5fe3}
.cl-row{display:flex;gap:8px}.cl label{display:block;margin-bottom:8px}.cl-field{display:block;width:100%;padding:10px;border-radius:8px;border:0}
.cl pre{white-space:pre-wrap;font-size:16px}`}));
R();
})();
