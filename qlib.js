/* Question library UI for SHIKKHA: import a question-bank PDF (or pasted text) into a chosen
   subject + chapter, review/fix every parsed question, browse/delete the library, and export
   the library or a full backup as JSON. Loaded before the main script; uses S, R, bi, e, uid, dlB. */
(function(){
'use strict';
const st=document.createElement('style');
st.textContent=`
.ql-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 10px}.ql-bar .b{margin:0}
.ql-stat{display:flex;gap:18px;flex-wrap:wrap;margin:2px 0 12px}.ql-stat div{min-width:90px}.ql-stat b{display:block;font-size:24px;color:var(--cy);line-height:1.1}.ql-stat span{font-size:12px;color:var(--mut)}
.ql-panel{border:1px dashed var(--bd);border-radius:14px;padding:14px;margin:10px 0;background:rgba(70,112,190,.05);animation:shikkha-rise .35s both}
.ql-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.ql-steps label{display:block;font-size:12px;color:var(--mut);font-weight:600}.ql-steps select,.ql-steps input[type=text]{width:100%;margin-top:4px;color:var(--ink)}
.ql-drop{display:flex;align-items:center;justify-content:center;gap:10px;flex-direction:column;text-align:center;border:2px dashed var(--bd);border-radius:14px;padding:22px 12px;margin:12px 0;cursor:pointer;color:var(--mut);transition:border-color .2s,background .2s}.ql-drop:hover,.ql-drop.over{border-color:var(--cy);background:rgba(34,211,238,.06)}.ql-drop b{color:var(--ink)}.ql-drop input{display:none}
.ql-busy{display:flex;gap:10px;align-items:center;color:var(--cy);font-weight:600;margin:10px 0}.ql-busy:before{content:"";width:16px;height:16px;border:2px solid var(--bd);border-top-color:var(--cy);border-radius:50%;animation:ql-spin .8s linear infinite}@keyframes ql-spin{to{transform:rotate(360deg)}}
.ql-err{color:var(--bad);margin:8px 0;font-weight:600}.ql-ok{color:var(--ok);margin:8px 0;font-weight:600}
.qi-item{border:1px solid var(--bd);border-radius:12px;padding:10px;margin:8px 0;background:var(--card)}.qi-item.need{border-color:#f59e0b;background:rgba(245,158,11,.07)}
.qi-head{display:flex;gap:8px;align-items:flex-start}.qi-head textarea{min-height:0;flex:1;resize:vertical}.qi-n{font-weight:800;color:var(--cy);min-width:26px;padding-top:7px}
.qi-opt{display:flex;gap:8px;align-items:center;margin:6px 0 0 34px}.qi-opt input[type=text]{flex:1;min-width:0}.qi-opt .lt{width:20px;text-align:center;color:var(--mut);font-weight:700}
.qi-flag{margin:6px 0 0 34px;font-size:12px;color:#f59e0b;font-weight:700}.qi-item:not(.need) .qi-flag{display:none}
.ql-sticky{position:sticky;bottom:0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;background:linear-gradient(transparent,var(--bg) 25%)}
.ql-lib details{border:1px solid var(--bd);border-radius:12px;margin:8px 0;background:var(--card)}.ql-lib summary{cursor:pointer;padding:10px 12px;font-weight:700;display:flex;gap:8px;align-items:center;justify-content:space-between}.ql-lib summary .n{color:var(--cy);font-variant-numeric:tabular-nums}
.ql-lib .in{padding:0 12px 10px}.ql-lib .ch{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--bd)}.ql-lib .qline{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px dashed var(--bd);font-size:13px}.ql-lib .qline span{flex:1;min-width:0;overflow-wrap:anywhere}
.ql-x{background:none;border:0;color:var(--mut);cursor:pointer;font-size:16px;padding:2px 6px;border-radius:6px}.ql-x:hover{color:var(--bad);background:rgba(248,113,113,.1)}
`;
document.head.appendChild(st);

const QI={open:0,busy:'',err:'',info:'',sub:'',ch:'',nsub:'',nch:'',qs:[],file:'',text:''};
const norm=s=>String(s).toLowerCase().replace(/\s+/g,' ').trim();
const num=n=>typeof nf==='function'?nf(n):n;
const $=id=>document.getElementById(id);
function subName(){if(QI.sub==='__new')return QI.nsub.trim();let s=S.subs.find(x=>x.id==QI.sub);return s?s.name:''}
function chapName(){if(QI.ch==='__new')return QI.nch.trim();if(QI.ch==='-')return'—';let s=S.subs.find(x=>x.id==QI.sub),c=s&&s.ch.find(x=>x.id==QI.ch);return c?c.t:''}
const ready=q=>q.a>=0&&String(q.q).trim()&&q.opts.filter(o=>String(o).trim()).length>=2;
function saveStrict(){try{localStorage.setItem('shikkha',JSON.stringify(S));return true}catch(_){return false}}
function dlJSON(name,obj){let b=new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
const stamp=()=>new Date().toISOString().slice(0,16).replace('T','-').replace(':','');

/* ---------- panel actions ---------- */
window.qiOpen=()=>{QI.open=1;QI.err=QI.info='';R()};
window.qiClose=()=>{QI.open=0;QI.qs=[];QI.file=QI.text=QI.busy='';QI.err='';R()};
window.qiSub=v=>{QI.sub=v;QI.ch='';R()};
window.qiCh=v=>{QI.ch=v;R()};
window.qiNew=(k,v)=>{QI[k]=v};
window.qiEdit=(i,k,v)=>{let q=QI.qs[i];if(!q)return;if(k==='q')q.q=v;else q.opts[k]=v;qiRefresh()};
window.qiAns=(i,j)=>{QI.qs[i].a=j;qiRefresh()};
window.qiDel=i=>{QI.qs.splice(i,1);R()};
function summary(){let n=QI.qs.filter(ready).length,m=QI.qs.length-n;return bi(`${n} ready to add`,`${num(n)}টি যোগ করার জন্য প্রস্তুত`)+(m?` · <span style="color:#f59e0b">${bi(m+' need an answer (they will be skipped)',num(m)+'টির উত্তর বাছাই বাকি (বাদ যাবে)')}</span>`:'')}
function qiRefresh(){let s=$('qi-sum');if(s)s.innerHTML=summary();let b=$('qi-add');if(b){let n=QI.qs.filter(ready).length;b.disabled=!n;b.textContent=bi(`Add ${n} question${n==1?'':'s'} to library`,`লাইব্রেরিতে ${num(n)}টি প্রশ্ন যোগ করো`)}
  document.querySelectorAll('.qi-item').forEach((el,i)=>{let q=QI.qs[i];if(q)el.classList.toggle('need',!ready(q))})}
function parseInto(text){let p=QBI.parse(text);QI.qs=p.qs;QI.text=text;QI.err='';
  if(!p.qs.length)QI.err=bi('No multiple-choice questions were recognised. Check that options are labelled (a) (b) (c) (d) or ক খ গ ঘ, or fix the text below and press “Read pasted text”.','কোনো MCQ চেনা যায়নি। অপশনগুলো (a) (b) (c) (d) বা ক খ গ ঘ দিয়ে লেখা আছে কিনা দেখো, অথবা নিচের লেখা ঠিক করে “পেস্ট করা লেখা পড়ো” চাপো।');
  else QI.info=bi(`Found ${p.qs.length} questions`,`${num(p.qs.length)}টি প্রশ্ন পাওয়া গেছে`)+(p.keyFound?bi(' · answer key matched',' · উত্তরমালা মেলানো হয়েছে'):'')+(p.skipped?bi(` · ${p.skipped} incomplete skipped`,` · ${num(p.skipped)}টি অসম্পূর্ণ বাদ`):'')}
window.qiFile=async function(inp){let f=inp.files&&inp.files[0];if(!f)return;QI.err=QI.info='';QI.qs=[];QI.file=f.name;
  if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){QI.err=bi('Please choose a PDF file.','অনুগ্রহ করে একটি PDF ফাইল বাছাই করো।');R();return}
  if(f.size>60*1048576){QI.err=bi('That PDF is over 60 MB. Split it into smaller parts.','PDF ৬০ MB-এর বেশি। ছোট অংশে ভাগ করো।');R();return}
  QI.busy=bi('Reading PDF…','PDF পড়া হচ্ছে…');R();
  try{let r=await QBI.pdfToText(f,(p,n)=>{let el=$('qi-busy');if(el)el.textContent=bi(`Reading page ${p} of ${n}…`,`${num(n)} পৃষ্ঠার মধ্যে ${num(p)} পড়া হচ্ছে…`)});
    QI.text=r.text;
    if(r.scanned)QI.err=bi('This PDF has no selectable text (it looks like a scan or photo). Use a text-based PDF, or type/paste the questions below.','এই PDF-এ বাছাইযোগ্য লেখা নেই (স্ক্যান বা ছবি মনে হচ্ছে)। লেখা-ভিত্তিক PDF ব্যবহার করো, অথবা নিচে প্রশ্ন টাইপ/পেস্ট করো।');
    else parseInto(r.text)}
  catch(err){QI.err=bi('Could not read this PDF: ','এই PDF পড়া যায়নি: ')+String(err&&err.message||err)+bi('. Open the app through the server (http://localhost:3000), not as a file.','। অ্যাপটি সার্ভারের মাধ্যমে খোলো (http://localhost:3000), ফাইল হিসেবে নয়।')}
  QI.busy='';R()};
window.qiParseText=function(){let v=($('qi-paste')||{}).value||'';QI.qs=[];QI.info='';parseInto(v);R()};
window.qiAdd=function(){
  let sn=subName(),cn=chapName();
  if(!sn){QI.err=bi('Choose a subject (or type a new one).','একটি বিষয় বাছাই করো (বা নতুন নাম লেখো)।');R();return}
  if(QI.ch===''||!cn){QI.err=bi('Choose which chapter these questions belong to.','প্রশ্নগুলো কোন অধ্যায়ের তা বাছাই করো।');R();return}
  let rd=QI.qs.filter(ready);if(!rd.length){QI.err=bi('No question is ready: pick the correct answer for each one.','কোনো প্রশ্ন প্রস্তুত নয়: প্রতিটির সঠিক উত্তর বাছাই করো।');R();return}
  let beforeQb=S.qb.length,newSub=null,newCh=null,sub=S.subs.find(x=>x.id==QI.sub);
  if(QI.sub==='__new'){sub=newSub={id:uid(),name:sn,ch:[]};S.subs.push(sub)}
  if(QI.ch==='__new'){newCh={id:uid(),t:cn,st:0};sub.ch.push(newCh)}
  let have=new Set(S.qb.filter(x=>x.sub==sn&&x.topic==cn).map(x=>norm(x.q))),add=0,dup=0;
  rd.forEach(q=>{let k=norm(q.q);if(have.has(k)){dup++;return}have.add(k);
    let o=q.opts.map(x=>String(x).trim()),a=q.a;if(o.some(x=>!x)){let keep=o.map((x,i)=>x?i:-1).filter(i=>i>=0);a=keep.indexOf(q.a);o=o.filter(Boolean)}
    S.qb.push({id:uid(),sub:sn,topic:cn,q:String(q.q).trim(),opts:o,a,why:String(q.why||'').trim(),src:'pdf',file:QI.file||''});add++});
  if(!saveStrict()){S.qb.length=beforeQb;if(newCh)sub.ch.pop();if(newSub)S.subs.pop();QI.err=bi('Your browser storage is full, so nothing was added. Download a backup, then remove old questions.','ব্রাউজারের স্টোরেজ ভরে গেছে, তাই কিছু যোগ হয়নি। ব্যাকআপ নামিয়ে পুরনো প্রশ্ন মুছে ফেলো।');R();return}
  QI.open=0;QI.qs=[];QI.file=QI.text='';QI.err='';QI.ch='';
  QI.info=bi(`Added ${add} question${add==1?'':'s'} to ${sn} › ${cn}`+(dup?` (${dup} duplicate${dup==1?'':'s'} skipped)`:'')+'. You can now take a test on this chapter.',`${sn} › ${cn}-এ ${num(add)}টি প্রশ্ন যোগ হয়েছে`+(dup?` (${num(dup)}টি ডুপ্লিকেট বাদ)`:'')+'। এখন এই অধ্যায়ের পরীক্ষা দিতে পারো।');
  R()};

/* ---------- library actions ---------- */
window.qlDel=id=>{let i=S.qb.findIndex(q=>q.id===id);if(i>=0){S.qb.splice(i,1);save();R()}};
window.qlDelGroup=(sub,topic)=>{let n=S.qb.filter(q=>q.sub===sub&&q.topic===topic).length;if(!confirm(bi(`Delete ${n} questions from ${sub} › ${topic}?`,`${sub} › ${topic} থেকে ${num(n)}টি প্রশ্ন মুছবে?`)))return;S.qb=S.qb.filter(q=>!(q.sub===sub&&q.topic===topic));save();R()};
window.qlExport=function(){if(!S.qb.length){QI.err=bi('The library is empty — nothing to export yet.','লাইব্রেরি খালি — এখনো এক্সপোর্ট করার কিছু নেই।');R();return}
  dlJSON('shikkha-question-library-'+stamp()+'.json',S.qb.map(q=>({sub:q.sub,topic:q.topic,q:q.q,opts:q.opts,a:q.a,why:q.why||''})));QI.err='';QI.info=bi('Library file downloaded. You can import it again below or on another device.','লাইব্রেরি ফাইল নামানো হয়েছে। নিচে বা অন্য ডিভাইসে আবার ইম্পোর্ট করতে পারো।');R()};
window.qlBackup=function(){dlB();QI.err='';QI.info=bi('Full backup downloaded (profile, subjects, tasks, study time, tests and your question library). Restore it any time in Settings › Restore from file.','সম্পূর্ণ ব্যাকআপ নামানো হয়েছে (প্রোফাইল, বিষয়, কাজ, পড়ার সময়, পরীক্ষা ও প্রশ্ন লাইব্রেরি)। সেটিংস › ফাইল থেকে রিস্টোর থেকে যেকোনো সময় ফিরিয়ে আনতে পারো।');R()};
window.qlImportFile=function(inp){let f=inp.files&&inp.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let j=JSON.parse(r.result);if(!Array.isArray(j))throw 0;
  j.forEach(x=>{if(!x||!x.q||!Array.isArray(x.opts)||x.opts.length<2||!(x.a>=0&&x.a<x.opts.length))throw 0});
  let seen=new Set(S.qb.map(q=>q.sub+'|'+q.topic+'|'+norm(q.q))),add=0,before=S.qb.length;
  j.forEach(x=>{let sub=String(x.sub||''),topic=String(x.topic||'—'),k=sub+'|'+topic+'|'+norm(x.q);if(seen.has(k))return;seen.add(k);S.qb.push({id:uid(),sub,topic,q:String(x.q),opts:x.opts.map(String),a:+x.a,why:String(x.why||'')});add++});
  if(!saveStrict()){S.qb.length=before;QI.err=bi('Storage is full; nothing was imported.','স্টোরেজ ভরে গেছে; কিছু ইম্পোর্ট হয়নি।')}else{QI.err='';QI.info=bi(`Imported ${add} question${add==1?'':'s'} (${j.length-add} already in the library).`,`${num(add)}টি প্রশ্ন ইম্পোর্ট হয়েছে (${num(j.length-add)}টি আগে থেকেই ছিল)।`)}
  }catch(_){QI.err=bi('That file is not a valid question-library JSON.','এটি বৈধ প্রশ্ন-লাইব্রেরি JSON ফাইল নয়।')}R()};r.readAsText(f)};

/* ---------- render ---------- */
function importPanel(){
  if(!QI.open)return'';
  if(!S.subs.some(x=>x.id==QI.sub)&&QI.sub!=='__new')QI.sub=S.subs.length?S.subs[0].id:'__new';
  let sub=S.subs.find(x=>x.id==QI.sub);
  let subOpts=S.subs.map(s=>`<option value="${e(s.id)}"${QI.sub==s.id?' selected':''}>${e(s.name)}</option>`).join('')+`<option value="__new"${QI.sub==='__new'?' selected':''}>＋ ${bi('New subject…','নতুন বিষয়…')}</option>`;
  let chOpts=`<option value=""${QI.ch===''?' selected':''} disabled>${bi('Select chapter…','অধ্যায় বাছাই করো…')}</option>`+(sub?sub.ch.map(c=>`<option value="${e(c.id)}"${QI.ch==c.id?' selected':''}>${e(c.t)}</option>`).join(''):'')+`<option value="-"${QI.ch==='-'?' selected':''}>${bi('No specific chapter','নির্দিষ্ট অধ্যায় নেই')}</option><option value="__new"${QI.ch==='__new'?' selected':''}>＋ ${bi('New chapter…','নতুন অধ্যায়…')}</option>`;
  let h=`<div class="ql-panel"><div class="row" style="justify-content:space-between;margin:0 0 8px"><b>${bi('Import a question bank PDF','প্রশ্নব্যাংক PDF ইম্পোর্ট')}</b><button class="chip" onclick="qiClose()">✕ ${bi('Close','বন্ধ')}</button></div>
  <div class="ql-steps"><label>① ${bi('Subject','বিষয়')}<select onchange="qiSub(this.value)">${subOpts}</select>${QI.sub==='__new'?`<input type="text" placeholder="${bi('Subject name','বিষয়ের নাম')}" value="${e(QI.nsub)}" oninput="qiNew('nsub',this.value)" style="margin-top:6px">`:''}</label>
  <label>② ${bi('Chapter','অধ্যায়')}<select onchange="qiCh(this.value)">${chOpts}</select>${QI.ch==='__new'?`<input type="text" placeholder="${bi('Chapter name','অধ্যায়ের নাম')}" value="${e(QI.nch)}" oninput="qiNew('nch',this.value)" style="margin-top:6px">`:''}</label></div>
  <label class="ql-drop" id="qi-drop" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');qiFile({files:event.dataTransfer.files})"><span style="font-size:26px">📄</span><b>③ ${bi('Choose or drop the PDF','PDF বাছাই করো বা এখানে ছেড়ে দাও')}</b><span>${QI.file?e(QI.file):bi('Text-based PDF with multiple-choice questions · English or Bangla','লেখা-ভিত্তিক PDF, বহুনির্বাচনি প্রশ্নসহ · ইংরেজি বা বাংলা')}</span><input type="file" accept="application/pdf,.pdf" onchange="qiFile(this)"></label>
  ${QI.busy?`<div class="ql-busy"><span id="qi-busy">${QI.busy}</span></div>`:''}${QI.err?`<div class="ql-err">${QI.err}</div>`:''}${QI.info&&QI.qs.length?`<div class="ql-ok">${QI.info}</div>`:''}`;
  if(QI.qs.length){
    h+=`<p class="mut">${bi('Check each question. Pick the correct option where none is selected; fix any text the PDF reader got wrong; remove what you don’t want.','প্রতিটি প্রশ্ন দেখো। যেখানে উত্তর বাছাই নেই সেখানে সঠিক অপশন বাছাই করো; ভুল পড়া লেখা ঠিক করো; অপ্রয়োজনীয় প্রশ্ন সরাও।')}</p><div class="mut" id="qi-sum" style="margin-bottom:4px">${summary()}</div>`;
    h+=QI.qs.map((q,i)=>`<div class="qi-item${ready(q)?'':' need'}"><div class="qi-head"><span class="qi-n">${num(i+1)}</span><textarea rows="2" onchange="qiEdit(${i},'q',this.value)" aria-label="${bi('Question','প্রশ্ন')} ${i+1}">${e(q.q)}</textarea><button class="ql-x" onclick="qiDel(${i})" title="${bi('Remove','সরাও')}" aria-label="${bi('Remove','সরাও')}">✕</button></div>${q.opts.map((o,j)=>`<label class="qi-opt"><input type="radio" name="qa${i}" ${q.a===j?'checked':''} onchange="qiAns(${i},${j})" aria-label="${bi('Correct answer','সঠিক উত্তর')}"><span class="lt">${'abcde'[j]||j+1}</span><input type="text" value="${e(o)}" onchange="qiEdit(${i},${j},this.value)"></label>`).join('')}<div class="qi-flag">⚠ ${bi('Select the correct answer','সঠিক উত্তর বাছাই করো')}</div></div>`).join('');
    let n=QI.qs.filter(ready).length;
    h+=`<div class="ql-sticky"><button class="b" id="qi-add" onclick="qiAdd()" ${n?'':'disabled'}>${bi(`Add ${n} question${n==1?'':'s'} to library`,`লাইব্রেরিতে ${num(n)}টি প্রশ্ন যোগ করো`)}</button><span class="mut">${bi('Into','যাবে')}: <b>${e(subName()||'—')}</b> › <b>${e(chapName()||'—')}</b></span></div>`;
  }
  h+=`<details style="margin-top:10px" ${QI.err&&QI.text?'open':''}><summary class="mut" style="cursor:pointer">${bi('No PDF? Paste the question text instead','PDF নেই? প্রশ্নের লেখা পেস্ট করো')}</summary><textarea id="qi-paste" style="margin-top:8px;min-height:140px" placeholder="1. What is the SI unit of force?&#10;(a) joule (b) newton (c) watt (d) pascal&#10;Ans: b">${e(QI.text)}</textarea><div class="row"><button class="b g" onclick="qiParseText()">${bi('Read pasted text','পেস্ট করা লেখা পড়ো')}</button><span class="mut">${bi('Answers: “Ans: b”, a ✓ after the option, or an “Answer Key” at the end.','উত্তর: “Ans: b”, অপশনের পরে ✓, বা শেষে “উত্তরমালা”।')}</span></div></details></div>`;
  return h;
}
function library(){
  if(!S.qb.length)return`<p class="mut">${bi('Your library is empty. Import a PDF to fill it — every question you add shows up in the chapter tests above.','তোমার লাইব্রেরি খালি। PDF ইম্পোর্ট করে ভরো — যোগ করা প্রতিটি প্রশ্ন উপরের অধ্যায়ভিত্তিক পরীক্ষায় আসবে।')}</p>`;
  let g={};S.qb.forEach(q=>{let s=q.sub||bi('Unsorted','অবিন্যস্ত'),t2=q.topic||'—';((g[s]=g[s]||{})[t2]=g[s][t2]||[]).push(q)});
  return`<div class="ql-lib">`+Object.keys(g).map(s=>{let tot=Object.values(g[s]).reduce((a,b)=>a+b.length,0);
    return`<details><summary><span>${e(s)}</span><span class="n">${num(tot)} ${bi('questions','প্রশ্ন')}</span></summary><div class="in">`+Object.keys(g[s]).map(c=>`<details style="margin:6px 0"><summary><span>${e(c)}</span><span class="n">${num(g[s][c].length)}</span></summary><div class="in"><div class="ch"><span class="mut">${bi('Questions in this chapter','এই অধ্যায়ের প্রশ্ন')}</span><button class="chip" onclick="qlDelGroup(${JSON.stringify(s).replace(/"/g,'&quot;')},${JSON.stringify(c).replace(/"/g,'&quot;')})">🗑 ${bi('Delete all','সব মুছো')}</button></div>${g[s][c].slice(0,150).map(q=>`<div class="qline"><span>${e(q.q)}<br><span class="mut">✓ ${e(q.opts[q.a]||'')}</span></span><button class="ql-x" onclick="qlDel('${e(q.id)}')" aria-label="${bi('Delete','মুছো')}">✕</button></div>`).join('')}${g[s][c].length>150?`<div class="mut">… ${num(g[s][c].length-150)} ${bi('more','আরও')}</div>`:''}</div></details>`).join('')+`</div></details>`}).join('')+`</div>`;
}
window.qlibUI=function(){
  let subs=new Set(S.qb.map(q=>q.sub)).size;
  return`<h2>${bi('Question library','প্রশ্ন লাইব্রেরি')}</h2><div class="card"><div class="ql-stat"><div><b>${num(S.qb.length)}</b><span>${bi('your questions','তোমার প্রশ্ন')}</span></div><div><b>${num(subs)}</b><span>${bi('subjects','বিষয়')}</span></div></div>
  <div class="ql-bar"><button class="b" onclick="qiOpen()">📄 ${bi('Import PDF question bank','PDF প্রশ্নব্যাংক ইম্পোর্ট')}</button><button class="b g" onclick="qlExport()">⬇ ${bi('Export library (JSON)','লাইব্রেরি এক্সপোর্ট (JSON)')}</button><button class="b g" onclick="qlBackup()">💾 ${bi('Backup everything (JSON)','সব ব্যাকআপ (JSON)')}</button><label class="b g" style="cursor:pointer;margin:0">⬆ ${bi('Import library JSON','লাইব্রেরি JSON ইম্পোর্ট')}<input type="file" accept=".json,application/json" hidden onchange="qlImportFile(this)"></label></div>
  ${QI.err&&!QI.open?`<div class="ql-err">${QI.err}</div>`:''}${QI.info&&!QI.open?`<div class="ql-ok">${QI.info}</div>`:''}${importPanel()}${library()}</div>`;
};
})();
