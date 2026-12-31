/* Exam reminders, weekly backup reminder, compact phone menu, update notice. */
(function(){
'use strict';
const WEEK=7*864e5;
const h=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA');
const num=n=>S.lang==='bn'?n.toLocaleString('bn-BD'):String(n);
const daysTo=d=>Math.round((Date.parse(d)-Date.parse(today()))/864e5);
const upcoming=()=>(S.exams||[]).filter(e=>daysTo(e.d)>=0).sort((a,b)=>a.d.localeCompare(b.d));
const left=e=>{const n=daysTo(e.d);return n===0?bi('Today','আজ'):n===1?bi('Tomorrow','আগামীকাল'):bi(num(n)+' days left',num(n)+' দিন বাকি')};
const row=(e,del)=>`<div class="ex-row${daysTo(e.d)<=3?' soon':''}"><div><b>${h(e.n)}</b><small>${new Date(e.d+'T00:00').toLocaleDateString(S.lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'short',year:'numeric'})}</small></div><strong>${left(e)}</strong>${del?`<button class="b" aria-label="${h(bi('Delete','মুছো')+' '+e.n)}" onclick="exDel('${h(e.id)}')">✕</button>`:''}</div>`;

/* ---------- exams on Dashboard and Tests ---------- */
const examCard=()=>`<section class="card ex-card"><h3>📅 ${bi('Upcoming exams','আসন্ন পরীক্ষা')}</h3>${upcoming().map(e=>row(e,true)).join('')||`<p class="mut">${bi('Add an exam date and you will be reminded each time you open the app.','পরীক্ষার তারিখ যোগ করো, অ্যাপ খুললেই মনে করিয়ে দেওয়া হবে।')}</p>`}<form class="ex-form" onsubmit="exAdd(event)"><input name="n" required maxlength="60" placeholder="${bi('Exam name','পরীক্ষার নাম')}" aria-label="${bi('Exam name','পরীক্ষার নাম')}"><input name="d" type="date" required min="${today()}" aria-label="${bi('Exam date','পরীক্ষার তারিখ')}"><button class="b">${bi('Add exam','পরীক্ষা যোগ করো')}</button></form></section>`;
window.exAdd=ev=>{ev.preventDefault();const f=ev.target,n=f.elements.n.value.trim(),d=f.elements.d.value;if(!n||!d||daysTo(d)<0)return;(S.exams=S.exams||[]).push({id:Date.now().toString(36),n,d});save();R()};
window.exDel=id=>{S.exams=(S.exams||[]).filter(e=>e.id!==id);save();R()};

/* ---------- popup when the app is opened ---------- */
let shown='';
function popup(){
 const list=upcoming();if(!S.p||!list.length||document.getElementById('ex-pop'))return;
 shown=today();
 const o=document.createElement('div');o.id='ex-pop';
 o.innerHTML=`<div class="ex-box card" role="dialog" aria-modal="true" aria-labelledby="ex-title"><h3 id="ex-title">⏰ ${bi('Upcoming exams','আসন্ন পরীক্ষা')}</h3>${list.slice(0,5).map(e=>row(e,false)).join('')}<button class="b" id="ex-ok">${bi('Got it','বুঝেছি')}</button></div>`;
 const close=()=>{o.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};
 o.onclick=e=>{if(e.target===o||e.target.id==='ex-ok')close()};
 document.addEventListener('keydown',key);document.body.appendChild(o);o.querySelector('#ex-ok').focus();
}
/* an app left in the background counts as opened again on a new day */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown&&shown!==today())popup()});

/* ---------- weekly backup reminder ---------- */
if(!S.bkSince){S.bkSince=Date.now();save()}
const backupDue=()=>S.p&&[S.ses,S.tasks,S.att,S.exams||[]].some(a=>a.length)&&Date.now()-Math.max(S.bkAt||0,S.bkSince||0,S.bkSnooze||0)>=WEEK;
const backupCard=()=>backupDue()?`<section class="card bk-card"><b>💾 ${bi('Time to back up your data','ডেটা ব্যাকআপ নেওয়ার সময় হয়েছে')}</b><p class="mut">${bi('Your data is only in this browser. Save a copy so you do not lose it.','তোমার ডেটা শুধু এই ব্রাউজারে আছে। হারিয়ে না যেতে একটি কপি রাখো।')}</p><div><button class="b" onclick="dlB();R()">${bi('Download backup','ব্যাকআপ ডাউনলোড')}</button><button class="b" onclick="bkLater()">${bi('Remind me next week','পরের সপ্তাহে মনে করাও')}</button></div></section>`:'';
const download=window.dlB;window.dlB=()=>{download();S.bkAt=Date.now();save()};
window.bkLater=()=>{S.bkSnooze=Date.now();save();R()};

const dash=V.dash;V.dash=()=>backupCard()+examCard()+dash();
const test=V.test;V.test=()=>test()+(typeof TQ!=='undefined'&&TQ?'':examCard());

/* ---------- phone menu: 4 items + More ---------- */
const MAIN=['dash','subj','plan','test'];let more=false;
function menu(){
 const links=document.querySelector('nav .links');if(!links||links.querySelector('.more-btn'))return;
 let inside=false;
 links.querySelectorAll('button').forEach(b=>{const k=(b.getAttribute('onclick')||'').split("'")[1];if(!MAIN.includes(k)){b.classList.add('extra');if(b.classList.contains('on'))inside=true}});
 const m=document.createElement('button');m.type='button';m.className='more-btn'+(inside?' on':'');
 m.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" style="stroke-width:3.5"/></svg><span>${bi('More','আরও')}</span>`;
 const paint=()=>{links.classList.toggle('open',more);m.setAttribute('aria-expanded',more)};
 m.onclick=()=>{more=!more;paint()};links.appendChild(m);paint();
}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('nav .links button:not(.more-btn)'))more=false},true);
new MutationObserver(menu).observe(document.getElementById('app'),{childList:true});

/* ---------- chess in the arcade ---------- */
const arcade=V.arcade;V.arcade=function(){
 const card=`<div style="margin-top:14px;padding:20px 16px;border-radius:16px;text-align:center;background:#101c36;color:#f1f5ff;border:2px solid #6ea8ff"><div style="font-size:46px;line-height:1" aria-hidden="true">♚</div><h2 style="margin:8px 0 6px;color:#f1f5ff">TIAMOK Chess</h2><p style="margin:0 0 14px;color:#f1f5ff">${bi('Play real chess against TIAMOK AI, at three levels. Blitz and rapid, 5 games a day.','TIAMOK AI-এর সাথে আসল দাবা খেলো, তিনটি স্তরে। ব্লিটজ ও র‍্যাপিড, দিনে ৫টি খেলা।')}</p><a class="b" style="display:inline-block;text-decoration:none;padding:12px 22px" href="chess.html">${bi('Play chess','দাবা খেলো')}</a></div>`;
 const html=arcade.apply(this,arguments),m='</section><aside class="arcade-rail">';
 return html.includes(m)?html.replace(m,()=>card+m):html+card};

/* ---------- update notice ---------- */
if('serviceWorker'in navigator&&location.protocol!=='file:'){
 let asked=false;
 const offer=w=>{if(document.getElementById('up-bar'))return;const d=document.createElement('div');d.id='up-bar';d.setAttribute('role','status');
  d.innerHTML=`<span>${bi('Update available','নতুন আপডেট এসেছে')}</span><button class="b">${bi('Update','আপডেট করো')}</button>`;
  d.querySelector('button').onclick=()=>{asked=true;w.postMessage('update')};document.body.appendChild(d)};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
 navigator.serviceWorker.register('sw.js').then(reg=>{
  if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
 }).catch(()=>{});
}

document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.ex-card,.bk-card{margin-bottom:14px}
.ex-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bd)}
.ex-row>div{flex:1;min-width:0;overflow-wrap:anywhere}.ex-row small{display:block;color:var(--mut)}
.ex-row.soon strong{color:var(--gold)}
.ex-form{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ex-form input{flex:1 1 140px;min-width:0}
.bk-card div{display:flex;flex-wrap:wrap;gap:8px}
#ex-pop{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.65)}
#ex-pop .ex-box{width:min(420px,100%);max-height:85vh;overflow:auto;background:var(--bg)}#ex-ok{width:100%;margin-top:14px}
#up-bar{position:fixed;left:50%;transform:translateX(-50%);top:70px;z-index:90;display:flex;align-items:center;gap:12px;white-space:nowrap;padding:8px 8px 8px 16px;border:1px solid var(--bd);border-radius:99px;background:var(--raise);color:var(--ink)}
nav .links .more-btn{display:none}
@media(max-width:720px){
nav .links{grid-template-columns:repeat(5,minmax(0,1fr))!important}
nav .links .more-btn{display:flex}
nav .links:not(.open) button.extra{display:none}
nav .links.open .more-btn{order:1}
nav .links button{font-size:11px!important}
}`}));

R();popup();
})();
