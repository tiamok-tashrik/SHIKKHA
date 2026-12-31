/* QBI — turns a question-bank PDF (or pasted text) into MCQs for the SHIKKHA library.
   Reads text with the bundled PDF.js (./vendor), rebuilds lines (handles two-column pages and
   strips repeated headers / page numbers), then parses English and Bangla multiple-choice layouts:
     1. Question?  (a) x (b) y (c) z (d) w      ← options inline or one per line
     ১। প্রশ্ন?   ক) x  খ) y  গ) z  ঘ) w
   Answers are picked up from "Ans: b", "উত্তর: খ", ✓ marks, or an Answer Key table at the end. */
(function(root){
'use strict';
const BN='০১২৩৪৫৬৭৮৯',dn=s=>String(s).replace(/[০-৯]/g,c=>BN.indexOf(c));
const LAB='abcdeABCDEকখগঘঙ',lab=ch=>{let i=LAB.indexOf(ch);return i<0?-1:i%5};
const L1='[a-eA-Eক-ঙ]',NUM='[0-9০-৯]{1,3}';
const RE_Q=new RegExp('^(?:Q(?:uestion)?\\.?\\s*|প্রশ্ন\\s*)?('+NUM+')(?:\\s*।\\s*|\\s*[.):\\-–]\\s+|\\s*[.):\\-–]$)(.*)$','i');
const RE_ANS=new RegExp('(?:^|\\s)(?:Ans(?:wer)?|Correct\\s+(?:answer|option)|Right\\s+answer|সঠিক\\s*উত্তর|উত্তর)\\s*[:：\\-–=.]\\s*[(\\[]?\\s*('+L1+'|[1-5১-৫])\\s*[)\\]]?(?=\\s|$|[.,;])','i');
const RE_WHY=/(?:^|\s)(?:Explanation|Solution|Reason|ব্যাখ্যা|সমাধান)\s*[:：\-–]\s*(.*)$/i;
const RE_KEYHEAD=/^(?:answer\s*(?:key|sheet)s?|answers|key|উত্তরমালা|উত্তর\s*(?:মালা|পত্র|সমূহ))\s*[:：]?\s*(.*)$/i;
const RE_PAIR=new RegExp('('+NUM+')\\s*[-–—.):=]*\\s*[(\\[]?\\s*('+L1+')\\s*[)\\]]?(?![a-zA-Z\\u0980-\\u09FF])','g');
const MARKS=/[✓✔☑]|\(correct\)|\[correct\]/i;

/* find option markers (a) a) A. ক) (1) … that appear in order starting from `expect` */
function markers(line,expect){
  let found=[],re=/(^|\s)(?:[(\[]\s*([a-eA-Eক-ঙ১-৫1-5])\s*[)\]]|([a-eA-Eক-ঙ])\s*[).]|([a-eA-Eক-ঙ])\s*।)\s*/g,m,next=expect;
  while((m=re.exec(line))){
    let ch=m[2]||m[3]||m[4],i=/[1-5১-৫]/.test(ch)?+dn(ch)-1:lab(ch);
    if(m[2]===undefined&&/[1-5১-৫]/.test(ch))continue;       /* bare digits are question numbers, not options */
    if(i!==next)continue;
    let start=m.index+m[1].length;
    found.push({i,start,end:m.index+m[0].length});next++;
  }
  return found;
}

function parse(text){
  let lines=String(text||'').split(/\r?\n/).map(l=>l.replace(/[ \t\u00a0]+/g,' ').trim()).filter(Boolean);
  /* locate an answer-key section (after at least some questions) */
  let key={},keyAt=-1;
  for(let i=0;i<lines.length;i++){
    let m=RE_KEYHEAD.exec(lines[i]);if(!m||(m[1]&&!/^[0-9০-৯]/.test(m[1])))continue;
    let blob=[m[1]].concat(lines.slice(i+1)).join(' '),pairs={},c=0,p;
    RE_PAIR.lastIndex=0;
    while((p=RE_PAIR.exec(blob))){let n=+dn(p[1]);if(!(n in pairs)){pairs[n]=lab(p[2]);c++}}
    if(c>=2&&i>=Math.min(3,lines.length-1)){key=pairs;keyAt=i;break}
  }
  if(keyAt>=0)lines=lines.slice(0,keyAt);
  let qs=[],cur=null,last=0,skipped=0;
  const finish=()=>{if(!cur)return;
    cur.q=cur.q.replace(/\s+/g,' ').trim();cur.opts=cur.opts.map(o=>o.replace(/\s+/g,' ').trim());cur.why=cur.why.replace(/\s+/g,' ').trim();
    if(cur.q.length>=3&&cur.opts.length>=2&&cur.opts.every(o=>o))qs.push(cur);else skipped++;cur=null};
  for(let raw of lines){
    let line=raw,m=RE_Q.exec(line);
    if(m){let n=+dn(m[1]);
      if(!cur||n===last+1||n===1||(cur.opts.length>=2&&cur.mode!=='why')){finish();cur={num:n,q:'',opts:[],a:-1,why:'',mode:'q'};last=n;line=m[2]}}
    if(!cur)continue;
    /* answer / explanation markers anywhere in the line */
    let w=RE_WHY.exec(line);if(w){cur.why+=' '+w[1];line=line.slice(0,w.index);cur.mode='why'}
    let a=RE_ANS.exec(line);
    if(a){let ch=a[1],i=/[1-5১-৫]/.test(ch)?+dn(ch)-1:lab(ch);cur.a=i;line=(line.slice(0,a.index)+' '+line.slice(a.index+a[0].length)).trim()}
    if(cur.mode==='why'&&!w){cur.why+=' '+line;continue}
    if(!line)continue;
    /* option markers */
    let ms=markers(line,cur.opts.length);
    if(ms.length){
      let pre=line.slice(0,ms[0].start).trim();
      if(pre){if(cur.mode==='opt'&&cur.opts.length)cur.opts[cur.opts.length-1]+=' '+pre;else cur.q+=' '+pre}
      ms.forEach((mk,k)=>{let o=line.slice(mk.end,k+1<ms.length?ms[k+1].start:undefined).trim();
        if(MARKS.test(o)){cur.a=mk.i;o=o.replace(new RegExp(MARKS.source,'gi'),'').trim()}
        cur.opts.push(o)});
      cur.mode='opt';continue;
    }
    if(cur.mode==='opt'&&cur.opts.length){let k=cur.opts.length-1;if(MARKS.test(line)){cur.a=k;line=line.replace(new RegExp(MARKS.source,'gi'),'').trim()}cur.opts[k]+=' '+line}
    else cur.q+=' '+line;
  }
  finish();
  qs.forEach(q=>{if(q.a<0&&q.num in key)q.a=key[q.num];if(q.a>=q.opts.length)q.a=-1;delete q.mode});
  return{qs,skipped,keyFound:keyAt>=0,keyCount:Object.keys(key).length};
}

/* ---- PDF text extraction (browser only) ---- */
function toLines(items,pw){
  items=items.filter(i=>i.str!=='').map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0,h:Math.abs(i.height)||Math.hypot(i.transform[0],i.transform[1])||10}));
  if(!items.length)return[];
  /* two-column page? look for an empty vertical gutter in the middle band that no line crosses */
  let cols=[items],bins=Math.ceil(pw/3),cover=new Uint16Array(bins+2);
  items.forEach(i=>{let a=Math.max(0,Math.floor(i.x/3)),b=Math.min(bins,Math.ceil((i.x+i.w)/3));for(let k=a;k<=b;k++)cover[k]++});
  let best=null,run=0;
  for(let k=Math.floor(bins*.38);k<=Math.ceil(bins*.62);k++){if(cover[k]<=2){run++;if(!best||run>best.n)best={n:run,end:k}}else run=0}
  if(best&&best.n>=3){let g=(best.end-best.n/2)*3,Lc=items.filter(i=>i.x+i.w/2<g),Rc=items.filter(i=>i.x+i.w/2>=g);if(Lc.length>=8&&Rc.length>=8)cols=[Lc,Rc]}
  let out=[];
  cols.forEach(col=>{
    col.sort((a,b)=>b.y-a.y||a.x-b.x);let rows=[];
    col.forEach(it=>{let r=rows[rows.length-1];if(r&&Math.abs(r.y-it.y)<=Math.max(2.5,it.h*.45))r.items.push(it);else rows.push({y:it.y,items:[it]})});
    rows.forEach(r=>{r.items.sort((a,b)=>a.x-b.x);let s='',prev=null;
      r.items.forEach(it=>{if(prev){let gap=it.x-(prev.x+prev.w);if(gap>it.h*.18&&!/\s$/.test(s)&&!/^\s/.test(it.s))s+=' '}s+=it.s;prev=it});
      out.push(s.replace(/\s+/g,' ').trim())});
  });
  return out.filter(Boolean);
}
async function pdfToText(file,onProgress){
  const lib=await import(new URL('./vendor/pdf.min.mjs',document.baseURI).href);
  lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href;
  const doc=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
  let pages=[],chars=0;
  for(let p=1;p<=doc.numPages;p++){
    if(onProgress)onProgress(p,doc.numPages);
    const pg=await doc.getPage(p),tc=await pg.getTextContent(),vp=pg.getViewport({scale:1});
    const ls=toLines(tc.items,vp.width);ls.forEach(l=>chars+=l.length);pages.push(ls);
  }
  /* strip running headers/footers and bare page numbers */
  const norm=l=>dn(l).replace(/\d+/g,'#').toLowerCase(),cnt={};
  if(pages.length>=3)pages.forEach(ls=>{new Set(ls.slice(0,2).concat(ls.slice(-2)).map(norm)).forEach(k=>cnt[k]=(cnt[k]||0)+1)});
  const lim=Math.max(3,Math.ceil(pages.length*.5));
  const text=pages.map(ls=>ls.filter((l,i)=>{if(/^[-–—\s]*(?:page\s*)?[0-9০-৯]{1,4}(?:\s*(?:of|\/)\s*[0-9০-৯]{1,4})?[-–—\s]*$/i.test(l))return false;
    if(pages.length>=3&&(i<2||i>=ls.length-2)&&cnt[norm(l)]>=lim)return false;return true}).join('\n')).join('\n');
  return{text,pages:doc.numPages,chars,scanned:chars<15*doc.numPages};
}
const api={parse,pdfToText,toLines};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QBI=api;
})(typeof window!=='undefined'?window:globalThis);
