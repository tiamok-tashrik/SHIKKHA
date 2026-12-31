/* 25/5 focus mode, screen stays on while studying, a notepad for each subject. */
(function(){
'use strict';
const FOCUS=25*6e4,BREAK=5*6e4;
const h=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- focus mode ---------- */
let audio=null,lock=null,locking=false;
const beep=()=>{try{if(navigator.vibrate)navigator.vibrate([200,100,200]);if(!audio)return;[0,.3,.6].forEach(w=>{const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);g.gain.value=.15;o.start(audio.currentTime+w);o.stop(audio.currentTime+w+.18)})}catch(_){}};
document.addEventListener('click',()=>{try{if(S.focus){audio=audio||new AudioContext();audio.resume()}}catch(_){}});
window.focusToggle=()=>{S.focus=!S.focus;S.fcT=0;S.brk=0;save();R()};
const status=()=>!S.focus?bi('25 minutes study, then a 5 minute break.','২৫ মিনিট পড়া, তারপর ৫ মিনিট বিরতি।')
 :S.brk>Date.now()?bi('Break: ','বিরতি: ')+nf(fmt(S.brk-Date.now()).slice(3))
 :S.tm.run?bi('Next break in ','পরের বিরতি ')+nf(fmt(Math.max(0,(S.fcT||el()+FOCUS)-el())).slice(3))
 :bi('Press start when you are ready.','প্রস্তুত হলে শুরু করো।');
const timer=V.timer;V.timer=()=>timer()+`<section class="card bx"><div class="bx-row"><div><b>${bi('Focus mode','ফোকাস মোড')}</b><small id="bx-st">${status()}</small></div><button class="b" aria-pressed="${!!S.focus}" onclick="focusToggle()">${S.focus?bi('Turn off','বন্ধ করো'):bi('Turn on','চালু করো')}</button></div></section>`;

async function awake(){
 if(!('wakeLock'in navigator))return;
 if(S.tm.run&&!document.hidden){if(!lock&&!locking){locking=true;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}catch(_){}locking=false}}
 else if(lock){try{await lock.release()}catch(_){}lock=null}
}
setInterval(()=>{
 awake();
 if(!S.focus)return;
 if(S.tm.run){
  if(S.brk){S.brk=0;save()}
  if(!S.fcT||S.fcT>el()+FOCUS){S.fcT=el()+FOCUS;save()}
  if(el()>=S.fcT){S.fcT=0;S.brk=Date.now()+BREAK;tP();beep()}
 }else if(S.brk&&Date.now()>=S.brk){S.brk=0;save();beep()}
 const e=document.getElementById('bx-st');if(e)e.textContent=status();
},1000);

/* ---------- subject notes ---------- */
window.noteSave=(id,v)=>{S.notes=S.notes||{};S.notes[id]=v;save()};
const subj=V.subj;V.subj=()=>subj()+(S.subs.length?`<section class="card bx"><b>${bi('My notes','আমার নোট')}</b>${S.subs.map(s=>`<details><summary>${h(s.name)}</summary><textarea rows="4" aria-label="${h(s.name)}" oninput="noteSave('${h(s.id)}',this.value)">${h((S.notes||{})[s.id]||'')}</textarea></details>`).join('')}</section>`:'');

document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.bx{margin-bottom:14px}.bx summary{cursor:pointer;padding:8px 0}.bx textarea{width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--bd);border-radius:8px;padding:8px;font:inherit}.bx-row{display:flex;align-items:center;gap:10px;padding:8px 0}
.bx-row>div{flex:1;min-width:0;overflow-wrap:anywhere}.bx-row small{display:block;color:var(--mut)}`}));
R();
})();
