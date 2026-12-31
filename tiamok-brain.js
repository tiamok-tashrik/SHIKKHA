/* TIAMOK AI — on-device command engine for SHIKKHA (Tiamok Technology).
   Ten fixed commands. Each reads the student's recorded data (tests, chapters, study sessions, tasks)
   and writes a report. Nothing is sent anywhere. Input: run(key, ctx, extra, lang). */
(function(){
'use strict';
const COMMANDS=[
 {k:'lack',icon:'🔎',en:'Find my lackings',bn:'আমার দুর্বলতা খুঁজে দাও'},
 {k:'how',icon:'🧠',en:'How should I study?',bn:'কীভাবে পড়বো?'},
 {k:'today',icon:'📅',en:'Plan my today',bn:'আজকের প্ল্যান'},
 {k:'week',icon:'🗓️',en:'My 7-day plan',bn:'আমার ৭ দিনের প্ল্যান'},
 {k:'wrong',icon:'❌',en:'Explain my mistakes',bn:'আমার ভুলগুলো বুঝিয়ে দাও'},
 {k:'prog',icon:'📈',en:'My progress report',bn:'আমার অগ্রগতির রিপোর্ট'},
 {k:'rev',icon:'🔁',en:'What to revise next',bn:'এরপর কী রিভিশন দেবো'},
 {k:'strong',icon:'💪',en:'My strengths',bn:'আমার শক্তির জায়গা'},
 {k:'time',icon:'⏱️',en:'Study time analysis',bn:'পড়ার সময়ের বিশ্লেষণ'},
 {k:'tasks',icon:'✅',en:'Tasks & deadlines',bn:'কাজ ও সময়সীমা'},
 {k:'exam',icon:'🎯',en:'Am I exam-ready?',bn:'পরীক্ষার জন্য কতটা প্রস্তুত?'},
 {k:'chapters',icon:'📚',en:'Chapter completion audit',bn:'অধ্যায় শেষের হিসাব'},
 {k:'balance',icon:'⚖️',en:'Subject balance check',bn:'বিষয়ভিত্তিক ভারসাম্য'},
 {k:'consistency',icon:'🔥',en:'Consistency check',bn:'পড়ার ধারাবাহিকতা'},
 {k:'testnext',icon:'🧪',en:'Build my next test strategy',bn:'পরের পরীক্ষার কৌশল'}
];

const bnDigits=s=>String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
const diffDays=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const kind=n=>{n=String(n).toLowerCase();
 if(/math|গণিত|physics|পদার্থ|chem|রসায়ন|ict|আইসিটি|accounting|হিসাব|statistic|পরিসংখ্যান|higher/.test(n))return 'calc';
 if(/bangla|বাংলা|english|ইংরেজি|literature|সাহিত্য|grammar|ব্যাকরণ|arabic|আরবি/.test(n))return 'lang';
 return 'fact'};

function run(key,ctx,extra,lang){
 ctx=ctx||{};extra=extra||{};
 const bn=lang==='bn',L=(a,b)=>bn?b:a;
 const P=ctx.progress||{},weak=ctx.weakTopics||[],strong=ctx.strongTopics||[],bySub=ctx.bySubject||[],
  study=ctx.studyMinutesLast7Days||[],tests=ctx.recentTests||[],tasks=ctx.openTasks||[],
  goal=ctx.dailyGoalMin>0?ctx.dailyGoalMin:60,today=ctx.today||new Date().toLocaleDateString('en-CA'),
  chapters=extra.chapters||[],wrong=extra.wrong||[];
 const pending=chapters.filter(c=>c.st<3),inProg=chapters.filter(c=>c.st===1),inRev=chapters.filter(c=>c.st===2),fresh=chapters.filter(c=>c.st===0);
 const noData=!P.testsTaken&&!chapters.length&&!study.length&&!tasks.length;
 const method=k=>k==='calc'
  ?L('study one worked example, cover the solution and redo it yourself, then solve 5 fresh problems; write down every formula you forgot.','একটি সমাধান করা উদাহরণ পড়ো, সমাধান ঢেকে নিজে আবার করো, তারপর ৫টি নতুন অঙ্ক করো; যে সূত্র ভুলেছ তা লিখে রাখো।')
  :k==='lang'
  ?L('read the rule or passage, write 3 sentences or a short summary in your own words, then check against the book.','নিয়ম বা অনুচ্ছেদটি পড়ো, নিজের ভাষায় ৩টি বাক্য বা ছোট সারসংক্ষেপ লেখো, তারপর বইয়ের সাথে মেলাও।')
  :L('active recall: close the book and write or say everything you remember, check what you missed, then answer 5 questions.','অ্যাকটিভ রিকল: বই বন্ধ করে যা মনে আছে লেখো বা বলো, কী বাদ পড়ল দেখো, তারপর ৫টি প্রশ্নের উত্তর দাও।');
 const lines=[];const out=()=>{let t=lines.join('\n');return bn?bnDigits(t):t};
 const add=(...a)=>lines.push(...a);
 const needTest=L('Take a test with at least 3 questions in a topic (Tests page) so I can measure it.','কোনো টপিকে অন্তত ৩টি প্রশ্নসহ একটি পরীক্ষা দাও (টেস্ট পেজ), তাহলে আমি তা মাপতে পারব।');
 const emptyAll=L('I do not have enough recorded data yet. Add your subjects, study with the Timer and take a short test, then ask me again.','আমার কাছে এখনো যথেষ্ট রেকর্ড করা ডেটা নেই। বিষয় যোগ করো, টাইমার দিয়ে পড়ো এবং ছোট একটি পরীক্ষা দাও, তারপর আবার জিজ্ঞেস করো।');
 const tl=(s,t)=>`${s} · ${t}`;

 switch(key){
 case 'lack':{
  add('**'+L('Your lackings report','তোমার দুর্বলতার রিপোর্ট')+'**','');
  if(noData){add(emptyAll);return out()}
  if(weak.length){
   add('**'+L('1) Weak topics (from your test answers)','১) দুর্বল টপিক (তোমার পরীক্ষার উত্তর থেকে)')+'**');
   weak.slice(0,5).forEach((w,i)=>add(`${i+1}. ${tl(w.subject,w.topic)} — ${w.accuracy}% (${w.answers} ${L('answers','উত্তর')}) · ${w.accuracy<40?L('needs urgent work','জরুরি মনোযোগ দরকার'):L('needs more practice','আরও অনুশীলন দরকার')}`));
  }else{
   add('**'+L('1) Weak topics','১) দুর্বল টপিক')+'**');
   add(P.testsTaken?L('No topic is clearly weak right now. Good sign.','এই মুহূর্তে কোনো টপিক স্পষ্টভাবে দুর্বল নয়। ভালো লক্ষণ।'):needTest);
   if(ctx.topicsWithTooFewAnswers)add(L(`${ctx.topicsWithTooFewAnswers} topics have fewer than 3 answers, so I cannot judge them yet.`,`${ctx.topicsWithTooFewAnswers}টি টপিকে ৩টির কম উত্তর আছে, তাই এখনই বিচার করতে পারছি না।`));
  }
  const lowSub=bySub.filter(s=>s.answers>=5).sort((a,b)=>a.accuracy-b.accuracy)[0];
  if(lowSub)add('',L(`Lowest subject by accuracy: **${lowSub.subject}** (${lowSub.accuracy}% over ${lowSub.answers} answers).`,`নির্ভুলতায় সবচেয়ে কম বিষয়: **${lowSub.subject}** (${lowSub.answers}টি উত্তরে ${lowSub.accuracy}%)।`));
  const studied=new Set(study.filter(s=>s.minutes>0).map(s=>s.subject));
  const neglected=(ctx.subjects||[]).filter(s=>!studied.has(s));
  if(neglected.length)add('','**'+L('2) Not studied in the last 7 days','২) গত ৭ দিনে পড়া হয়নি')+'**',neglected.slice(0,6).map(s=>'• '+s).join('\n'));
  if(pending.length){const by={};pending.forEach(c=>by[c.sub]=(by[c.sub]||0)+1);
   const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);
   add('','**'+L('3) Unfinished chapters','৩) অসমাপ্ত অধ্যায়')+'**',top.map(([s,n])=>`• ${s}: ${n} ${L('chapter(s) left','অধ্যায় বাকি')}`).join('\n'));}
  add('','**'+L('Next step','পরবর্তী ধাপ')+'**');
  add(weak.length?L(`Study ${tl(weak[0].subject,weak[0].topic)} for 25 minutes, then answer 5 new questions on it.`,`${tl(weak[0].subject,weak[0].topic)} ২৫ মিনিট পড়ো, তারপর এর ৫টি নতুন প্রশ্নের উত্তর দাও।`):needTest);
  return out()}

 case 'how':{
  add('**'+L('How you should study','তোমার কীভাবে পড়া উচিত')+'**','');
  const subs=[...new Set(weak.map(w=>w.subject))].slice(0,3);
  if(subs.length){add(L('Based on your weak areas:','তোমার দুর্বল জায়গা অনুযায়ী:'));subs.forEach(s=>add(`• **${s}** — ${method(kind(s))}`));add('')}
  else add(L('I cannot see weak topics yet, so here is a method that works for most students:','আমি এখনো দুর্বল টপিক দেখতে পাচ্ছি না, তাই বেশিরভাগ শিক্ষার্থীর জন্য কার্যকর পদ্ধতি দিলাম:'),'');
  add('**'+L('4 habits that work','৪টি কার্যকর অভ্যাস')+'**',
   L('1. Focus blocks: 25 minutes of study, 5 minutes break (use the Timer).','১. ফোকাস ব্লক: ২৫ মিনিট পড়া, ৫ মিনিট বিরতি (টাইমার ব্যবহার করো)।'),
   L('2. Spaced revision: revise the same day, then after 1 day, 3 days and 7 days.','২. ব্যবধান দিয়ে রিভিশন: একই দিনে, তারপর ১ দিন, ৩ দিন ও ৭ দিন পরে।'),
   L('3. Error log: write each mistake and the correct idea in one line; reread it weekly.','৩. ভুলের খাতা: প্রতিটি ভুল ও সঠিক ধারণা এক লাইনে লেখো; প্রতি সপ্তাহে পড়ো।'),
   L('4. Test yourself before you feel ready; practice questions beat rereading.','৪. প্রস্তুত মনে হওয়ার আগেই নিজেকে পরীক্ষা করো; বারবার পড়ার চেয়ে প্র্যাকটিস প্রশ্ন বেশি কার্যকর।'),'',
  '**'+L('Simple weekly routine','সহজ সাপ্তাহিক রুটিন')+'**',
   L(`• ${goal} minutes a day, 6 days a week, 1 lighter day.`,`• দিনে ${goal} মিনিট, সপ্তাহে ৬ দিন, ১ দিন হালকা।`),
   L('• Day 7: a short test, then update your error log.','• ৭ম দিন: ছোট একটি পরীক্ষা, তারপর ভুলের খাতা হালনাগাদ।'),'',
  '**'+L('Mistake to avoid','যে ভুল এড়াবে')+'**',L('Only rereading notes. It feels productive but you remember less.','শুধু নোট বারবার পড়া। এটি কাজের মনে হলেও মনে থাকে কম।'));
  return out()}

 case 'today':{
  add('**'+L('Your plan for today','আজকের জন্য তোমার প্ল্যান')+'** ('+L(`about ${goal} min`,`প্রায় ${goal} মিনিট`)+')','');
  const items=[];
  tasks.filter(t=>t.due&&t.due<=addDays(today,1)).slice(0,2).forEach(t=>items.push({w:3,label:L('Task: ','কাজ: ')+t.title+(t.subject?` (${t.subject})`:''),how:L('finish it, then tick it in Planner.','শেষ করো, তারপর প্ল্যানারে টিক দাও।')}));
  weak.slice(0,2).forEach(w=>items.push({w:4,label:`${tl(w.subject,w.topic)} (${w.accuracy}%)`,how:method(kind(w.subject))}));
  const ch=inProg[0]||inRev[0]||fresh[0];
  if(ch)items.push({w:3,label:tl(ch.sub,ch.t),how:L('read the chapter, make short notes, then answer 3 questions.','অধ্যায়টি পড়ো, ছোট নোট করো, তারপর ৩টি প্রশ্নের উত্তর দাও।')});
  if(!items.length){add(emptyAll);return out()}
  items.push({w:1,label:L('Quick recall','দ্রুত স্মরণ'),how:L('without looking, write 3 things you learned today.','না দেখে আজ যা শিখেছ তার ৩টি জিনিস লেখো।')});
  const sum=items.reduce((a,b)=>a+b.w,0);
  items.forEach((it,i)=>add(`${i+1}. **${Math.max(10,Math.round(goal*it.w/sum/5)*5)} ${L('min','মিনিট')}** · ${it.label} — ${it.how}`));
  add('',L('Work in 25-minute focus blocks with 5-minute breaks.','২৫ মিনিট ফোকাস ও ৫ মিনিট বিরতি দিয়ে পড়ো।'),'',L('**Self-check tonight:** what is one thing I could not explain today?','**আজ রাতের প্রশ্ন:** আজ কোন জিনিসটি আমি ব্যাখ্যা করতে পারলাম না?'));
  return out()}

 case 'week':{
  add('**'+L('Your 7-day plan','তোমার ৭ দিনের প্ল্যান')+'**','');
  const pool=weak.length?weak.map(w=>({label:tl(w.subject,w.topic),k:kind(w.subject)})):pending.map(c=>({label:tl(c.sub,c.t),k:kind(c.sub)}));
  const pool2=pending.map(c=>tl(c.sub,c.t));
  if(!pool.length&&!pool2.length){add(emptyAll);return out()}
  for(let i=0;i<7;i++){
   const d=addDays(today,i),name=new Date(d+'T12:00:00').toLocaleDateString(bn?'bn-BD':'en-US',{weekday:'long'});
   add(`**${L('Day','দিন')} ${i+1} · ${name} (${d})**`);
   if(i===6){add(L('• 20 min: short test on your weakest topics (Tests page).','• ২০ মিনিট: দুর্বলতম টপিকে ছোট পরীক্ষা (টেস্ট পেজ)।'),L('• 10 min: update your error log and compare accuracy with last week.','• ১০ মিনিট: ভুলের খাতা হালনাগাদ করো এবং গত সপ্তাহের নির্ভুলতার সাথে তুলনা করো।'))}
   else if(i===3){add(L(`• ${Math.round(goal*.6/5)*5} min light revision of earlier topics.`,`• ${Math.round(goal*.6/5)*5} মিনিট আগের টপিকগুলোর হালকা রিভিশন।`))}
   else{
    if(pool.length)add(`• ${Math.round(goal*.6/5)*5} ${L('min','মিনিট')} · ${pool[i%pool.length].label} — ${method(pool[i%pool.length].k)}`);
    if(pool2.length)add(`• ${Math.round(goal*.4/5)*5} ${L('min','মিনিট')} · ${pool2[i%pool2.length]}`);
   }
   tasks.filter(t=>t.due===d).forEach(t=>add(`• ${L('Due today','আজ জমা')}: ${t.title}`));
   add('');
  }
  add(L('Tip: revisit a topic 1 day, 3 days and 7 days after you study it.','টিপ: কোনো টপিক পড়ার ১ দিন, ৩ দিন ও ৭ দিন পরে আবার দেখো।'));
  return out()}

 case 'wrong':{
  add('**'+L('Your mistakes explained','তোমার ভুলগুলোর ব্যাখ্যা')+'**','');
  if(!wrong.length){add(extra.hasTest?L('You answered everything correctly in your last test. Excellent!','শেষ পরীক্ষায় সব উত্তর ঠিক হয়েছে। চমৎকার!'):L('Finish a test first. Then I will explain every question you got wrong.','আগে একটি পরীক্ষা শেষ করো। তারপর যে প্রশ্নগুলো ভুল হয়েছে সেগুলো বুঝিয়ে দেব।'));return out()}
  wrong.forEach((w,i)=>{
   add(`${i+1}. **${tl(w.subject,w.topic)}**${w.source==='arcade'?' 🎮 '+L('(Arcade)','(আর্কেড)'):''}`,L('Question: ','প্রশ্ন: ')+w.question,
    L('Your answer: ','তোমার উত্তর: ')+(w.skipped?L('(skipped)','(উত্তর দাওনি)'):w.chose)+'   '+L('Correct: ','সঠিক: ')+w.correct,
    L('Why: ','কেন: ')+(w.why||L('Compare the correct option with the one you chose and find the exact word, step or formula that differs.','সঠিক অপশনটির সাথে তোমার বাছাই করা অপশন মিলিয়ে কোন শব্দ, ধাপ বা সূত্রটি আলাদা তা খুঁজে বের করো।')),'');
  });
  const sk=wrong.filter(w=>w.skipped).length,cnt={};wrong.forEach(w=>cnt[w.topic]=(cnt[w.topic]||0)+1);
  const rep=Object.entries(cnt).filter(e=>e[1]>=2)[0];
  add('**'+L('Pattern','প্যাটার্ন')+'**');
  if(rep)add(L(`• You missed ${rep[1]} questions in "${rep[0]}". Revise this topic first.`,`• "${rep[0]}" টপিকে ${rep[1]}টি প্রশ্ন ভুল হয়েছে। আগে এটি রিভিশন দাও।`));
  if(sk)add(L(`• You skipped ${sk} question(s). Next time remove the options you know are wrong, then choose.`,`• ${sk}টি প্রশ্নে উত্তর দাওনি। পরেরবার ভুল অপশন বাদ দিয়ে তারপর বাছাই করো।`));
  add(L('• Redo these questions tomorrow without looking at the answers.','• কাল উত্তর না দেখে এই প্রশ্নগুলো আবার করো।'));
  return out()}

 case 'prog':{
  add('**'+L('Your progress report','তোমার অগ্রগতির রিপোর্ট')+'**','');
  if(noData){add(emptyAll);return out()}
  const xpNext=250-((P.xp||0)%250),h=Math.floor((P.studyMinutesTotal||0)/60),m=(P.studyMinutesTotal||0)%60;
  add(L(`• Level ${P.level} · ${P.xp} XP (${xpNext} XP to the next level)`,`• লেভেল ${P.level} · ${P.xp} XP (পরের লেভেলে ${xpNext} XP বাকি)`),
   L(`• Study streak: ${P.streak} day(s)`,`• পড়ার ধারা: ${P.streak} দিন`),
   L(`• Total study time: ${h} h ${m} min`,`• মোট পড়ার সময়: ${h} ঘণ্টা ${m} মিনিট`),
   L(`• Chapters done: ${P.chaptersDone} of ${P.chaptersTotal}`+(P.chaptersTotal?` (${Math.round(P.chaptersDone/P.chaptersTotal*100)}%)`:''),`• সম্পন্ন অধ্যায়: ${P.chaptersTotal}টির মধ্যে ${P.chaptersDone}টি`+(P.chaptersTotal?` (${Math.round(P.chaptersDone/P.chaptersTotal*100)}%)`:'')),
   L(`• Tests taken: ${P.testsTaken}`,`• দেওয়া পরীক্ষা: ${P.testsTaken}টি`));
  const n=bySub.reduce((a,s)=>a+s.answers,0);
  if(n)add(L(`• Overall accuracy: ${Math.round(bySub.reduce((a,s)=>a+s.accuracy*s.answers,0)/n)}% over ${n} answers`,`• মোট নির্ভুলতা: ${n}টি উত্তরে ${Math.round(bySub.reduce((a,s)=>a+s.accuracy*s.answers,0)/n)}%`));
  if(tests.length>=2){
   add('','**'+L('Recent test scores','সাম্প্রতিক পরীক্ষার স্কোর')+'**',tests.map(t=>`• ${t.daysAgo===0?L('today','আজ'):L(t.daysAgo+' day(s) ago',t.daysAgo+' দিন আগে')}: ${t.scorePercent}% (${t.questions} ${L('questions','প্রশ্ন')})`).join('\n'));
   const half=Math.floor(tests.length/2),avg=a=>a.reduce((x,y)=>x+y.scorePercent,0)/a.length,d=avg(tests.slice(-half))-avg(tests.slice(0,half));
   add('',d>=5?L('Trend: improving. Keep your current routine.','ধারা: উন্নতি হচ্ছে। বর্তমান রুটিন ধরে রাখো।'):d<=-5?L('Trend: scores are dropping. Revise your weak topics and check your sleep and focus time.','ধারা: স্কোর কমছে। দুর্বল টপিক রিভিশন দাও এবং ঘুম ও মনোযোগের সময় দেখো।'):L('Trend: steady. Add more practice on weak topics to move up.','ধারা: স্থির আছে। উপরে উঠতে দুর্বল টপিকে আরও অনুশীলন করো।'));
  }
  return out()}

 case 'rev':{
  add('**'+L('What to revise next','এরপর কী রিভিশন দেবে')+'**','');
  const list=[];
  inRev.slice(0,3).forEach(c=>list.push(`• ${tl(c.sub,c.t)} — ${L('marked for revision','রিভিশনের জন্য চিহ্নিত')}`));
  weak.slice(0,3).forEach(w=>list.push(`• ${tl(w.subject,w.topic)} — ${L('weak','দুর্বল')} (${w.accuracy}%)`));
  (ctx.arcadeMissTopics||[]).filter(m=>!weak.slice(0,3).some(w=>w.subject===m.subject&&w.topic===m.topic)).slice(0,2).forEach(m=>list.push(`• ${tl(m.subject,m.topic)} — ${L('missed in the Arcade','আর্কেডে ভুল হয়েছে')} (${m.misses}×)`));
  inProg.slice(0,2).forEach(c=>list.push(`• ${tl(c.sub,c.t)} — ${L('in progress','চলমান')}`));
  if(!list.length){add(chapters.length?L('Nothing is marked for revision. Mark chapters as "revise" in Subjects, or take a test so I can find weak topics.','রিভিশনের জন্য কিছু চিহ্নিত নেই। বিষয় পেজে অধ্যায় "রিভিশন" চিহ্নিত করো, অথবা পরীক্ষা দাও যাতে আমি দুর্বল টপিক খুঁজে পাই।'):emptyAll);return out()}
  add(list.join('\n'),'','**'+L('Revision schedule','রিভিশনের সময়সূচি')+'**',L('Today → after 1 day → after 3 days → after 7 days. Spend 15–20 minutes each time, and test yourself instead of rereading.','আজ → ১ দিন পর → ৩ দিন পর → ৭ দিন পর। প্রতিবার ১৫–২০ মিনিট দাও এবং আবার পড়ার বদলে নিজেকে পরীক্ষা করো।'));
  return out()}

 case 'strong':{
  add('**'+L('Your strengths','তোমার শক্তির জায়গা')+'**','');
  const best=bySub.filter(s=>s.answers>=5&&s.accuracy>=70).sort((a,b)=>b.accuracy-a.accuracy).slice(0,3);
  if(!strong.length&&!best.length&&!P.streak&&!P.chaptersDone){add(L('I cannot see clear strengths yet. Keep studying and take tests, and I will find them for you.','আমি এখনো স্পষ্ট শক্তির জায়গা দেখতে পাচ্ছি না। পড়তে থাকো ও পরীক্ষা দাও, আমি খুঁজে দেব।'));return out()}
  if(strong.length)add('**'+L('Strong topics','শক্তিশালী টপিক')+'**',strong.map(s=>`• ${tl(s.subject,s.topic)} — ${s.accuracy}% (${s.answers} ${L('answers','উত্তর')})`).join('\n'),'');
  if(best.length)add('**'+L('Best subjects','সেরা বিষয়')+'**',best.map(s=>`• ${s.subject} — ${s.accuracy}% (${s.answers} ${L('answers','উত্তর')})`).join('\n'),'');
  if(P.streak>=2)add(L(`• ${P.streak}-day study streak`,`• ${P.streak} দিনের পড়ার ধারা`));
  if(P.chaptersDone)add(L(`• ${P.chaptersDone} chapter(s) completed`,`• ${P.chaptersDone}টি অধ্যায় সম্পন্ন`));
  add('',L('Keep them strong with one short revision every week, and use them to build confidence for harder topics.','প্রতি সপ্তাহে একটি ছোট রিভিশন দিয়ে এগুলো ধরে রাখো এবং কঠিন টপিকের জন্য আত্মবিশ্বাস বাড়াতে ব্যবহার করো।'));
  return out()}

 case 'time':{
  add('**'+L('Study time analysis (last 7 days)','পড়ার সময়ের বিশ্লেষণ (গত ৭ দিন)')+'**','');
  const total=study.reduce((a,s)=>a+s.minutes,0);
  if(!total){add(L('No study time was recorded in the last 7 days. Start the Timer when you study so I can analyse it.','গত ৭ দিনে কোনো পড়ার সময় রেকর্ড হয়নি। পড়ার সময় টাইমার চালু করো, আমি বিশ্লেষণ করব।'));return out()}
  study.slice().sort((a,b)=>b.minutes-a.minutes).forEach(s=>add(`• ${s.subject}: ${s.minutes} ${L('min','মিনিট')} (${Math.round(s.minutes/total*100)}%)`));
  const avg=Math.round(total/7),pct=Math.round(total/(goal*7)*100);
  add('',L(`Total: ${total} min · average ${avg} min/day · ${pct}% of your weekly goal (${goal*7} min)`,`মোট: ${total} মিনিট · গড় ${avg} মিনিট/দিন · সাপ্তাহিক লক্ষ্যের (${goal*7} মিনিট) ${pct}%`),'');
  const studied=new Set(study.map(s=>s.subject)),miss=(ctx.subjects||[]).filter(s=>!studied.has(s));
  if(miss.length)add(L('Not studied this week: ','এই সপ্তাহে পড়া হয়নি: ')+miss.slice(0,6).join(', '));
  add(pct<50?L('Advice: add 10 minutes a day this week, then build up slowly.','পরামর্শ: এই সপ্তাহে দিনে ১০ মিনিট বাড়াও, তারপর ধীরে ধীরে বাড়াও।'):pct<100?L('Advice: you are close to your goal. One extra focus block on your busiest day will reach it.','পরামর্শ: লক্ষ্যের কাছাকাছি আছ। সবচেয়ে ব্যস্ত দিনে একটি অতিরিক্ত ফোকাস ব্লক যোগ করলেই পৌঁছে যাবে।'):L('Advice: goal reached. Protect your sleep and keep one lighter day.','পরামর্শ: লক্ষ্য পূরণ হয়েছে। ঘুম ঠিক রাখো এবং একটি দিন হালকা রাখো।'));
  return out()}

 case 'tasks':{
  add('**'+L('Tasks & deadlines','কাজ ও সময়সীমা')+'**','');
  if(!tasks.length){add(L('You have no open tasks. Add tasks with due dates in Planner and I will track them.','তোমার কোনো খোলা কাজ নেই। প্ল্যানারে সময়সীমাসহ কাজ যোগ করো, আমি নজর রাখব।'));return out()}
  const rows=tasks.slice().sort((a,b)=>(a.due||'9999')<(b.due||'9999')?-1:1);
  rows.forEach(t=>{
   let tag;
   if(!t.due)tag=L('no date','তারিখ নেই');
   else{const d=diffDays(t.due,today);tag=d<0?L(`OVERDUE by ${-d} day(s)`,`${-d} দিন দেরি`):d===0?L('due TODAY','আজই শেষ'):d===1?L('due tomorrow','কাল শেষ'):L(`due in ${d} days (${t.due})`,`${d} দিন পরে (${t.due})`)}
   add(`• ${t.title}${t.subject?` (${t.subject})`:''} — ${tag}`)});
  const od=rows.filter(t=>t.due&&t.due<today).length;
  add('',od?L(`Start with the ${od} overdue task(s), then the ones due soonest.`,`আগে ${od}টি দেরি হয়ে যাওয়া কাজ করো, তারপর যেগুলোর সময় সবচেয়ে কাছে।`):L('Nothing is overdue. Do the earliest deadline first.','কিছু দেরি হয়নি। সবচেয়ে কাছের সময়সীমার কাজ আগে করো।'));
  return out()}

 case 'exam':{
  add('**'+L('Exam readiness check','পরীক্ষার প্রস্তুতি যাচাই')+'**','');
  const total=chapters.length,done=chapters.filter(c=>c.st===3).length,rev=chapters.filter(c=>c.st===2).length;
  const recent=tests.slice(-3),avg=recent.length?Math.round(recent.reduce((a,t)=>a+t.scorePct,0)/recent.length):null;
  if(!total&&!tests.length){add(emptyAll);return out()}
  if(total)add(L(`Chapter completion: ${done}/${total} (${Math.round(done/total*100)}%).`, `অধ্যায় সম্পন্ন: ${done}/${total} (${Math.round(done/total*100)}%)।`));
  if(avg!==null)add(L(`Average of your latest ${recent.length} tests: ${avg}%.`,`সর্বশেষ ${recent.length}টি পরীক্ষার গড়: ${avg}%।`));
  add('',L('Readiness is not a prediction of your exam result. Use this checklist:','এটি পরীক্ষার ফলাফলের ভবিষ্যদ্বাণী নয়। এই তালিকা অনুসরণ করো:'));
  add(L('• Finish remaining chapters.','• বাকি অধ্যায় শেষ করো।'),L('• Revisit every chapter marked for revision.','• রিভিশন চিহ্নিত প্রতিটি অধ্যায় আবার দেখো।'),L('• Take a timed mixed-topic test and review every error.','• সময় ধরে মিশ্র টপিকে পরীক্ষা দাও এবং প্রতিটি ভুল বিশ্লেষণ করো।'));
  if(avg!==null&&avg<60)add(L('Priority: strengthen understanding before increasing test speed.','অগ্রাধিকার: পরীক্ষার গতি বাড়ানোর আগে ধারণা মজবুত করো।'));
  return out()}
 case 'chapters':{
  add('**'+L('Chapter completion audit','অধ্যায় শেষের হিসাব')+'**','');
  if(!chapters.length){add(L('Add chapters in Subjects first.','আগে বিষয় বিভাগে অধ্যায় যোগ করো।'));return out()}
  const groups={};chapters.forEach(c=>(groups[c.sub]||(groups[c.sub]=[])).push(c));
  Object.entries(groups).forEach(([sub,arr])=>{const d=arr.filter(c=>c.st===3).length,r=arr.filter(c=>c.st===2).length,p=arr.filter(c=>c.st===1).length;add(`**${sub}** — ${d}/${arr.length} ${L('completed','সম্পন্ন')}`,L(`• ${p} in progress · ${r} to revise · ${arr.length-d-p-r} not started`,`• ${p}টি চলমান · ${r}টি রিভিশন বাকি · ${arr.length-d-p-r}টি শুরু হয়নি`))});
  add('',L('Next: complete one in-progress chapter, then test yourself on it.','পরবর্তী কাজ: একটি চলমান অধ্যায় শেষ করো, তারপর নিজেকে পরীক্ষা করো।'));
  return out()}
 case 'balance':{
  add('**'+L('Subject balance check','বিষয়ভিত্তিক ভারসাম্য')+'**','');
  if(!ctx.subjects||!ctx.subjects.length){add(emptyAll);return out()}
  const mins={};study.forEach(x=>mins[x.subject]=(mins[x.subject]||0)+x.minutes);
  const rows=ctx.subjects.map(s=>({s,m:mins[s]||0})).sort((a,b)=>a.m-b.m);
  rows.forEach(x=>add(`• ${x.s}: ${x.m} ${L('min this week','মিনিট এই সপ্তাহে')}`));
  const low=rows.filter(x=>x.m===rows[0].m).map(x=>x.s);
  add('',L(`Give a little extra attention to: ${low.join(', ')}. Keep time realistic and rotate subjects across the week.`,`একটু বেশি সময় দাও: ${low.join(', ')}। বাস্তবসম্মত সময় রাখো এবং সপ্তাহজুড়ে বিষয় ঘুরিয়ে পড়ো।`));
  return out()}
 case 'consistency':{
  add('**'+L('Study consistency check','পড়ার ধারাবাহিকতা যাচাই')+'**','');
  const total=study.reduce((a,x)=>a+x.minutes,0),days=new Set(study.filter(x=>x.minutes>0).map(x=>x.date||x.day||x.subject)).size;
  add(L(`Recorded study time in the last 7 days: ${total} minutes.`,`গত ৭ দিনে রেকর্ড করা পড়ার সময়: ${total} মিনিট।`));
  add(L(`Current recorded study streak: ${P.streak||0} days.`,`বর্তমান রেকর্ড করা পড়ার ধারাবাহিকতা: ${P.streak||0} দিন।`));
  if(!total)add(L('Start a timer session today so future reports can identify your pattern.','আজ টাইমার দিয়ে পড়া শুরু করো, তাহলে পরের রিপোর্টে অভ্যাস বোঝা যাবে।'));
  else add(total>=goal*5?L('Good weekly effort. Keep a sustainable pace and protect your sleep.','সপ্তাহে ভালো পরিশ্রম হয়েছে। টেকসই গতি রাখো এবং ঘুম ঠিক রাখো।'):L('Try a small, repeatable study block on most days instead of one long catch-up session.','একদিনে অনেকক্ষণ পড়ার বদলে বেশিরভাগ দিন অল্প কিন্তু নিয়মিত পড়ার চেষ্টা করো।'));
  return out()}
 case 'testnext':{
  add('**'+L('Your next test strategy','তোমার পরের পরীক্ষার কৌশল')+'**','');
  if(!weak.length&&!chapters.length){add(needTest);return out()}
  const topics=weak.slice(0,3);
  if(topics.length){add(L('Include these topics first:','প্রথমে এই টপিকগুলো রাখো:'));topics.forEach(w=>add(`• ${tl(w.subject,w.topic)} — ${w.accuracy}%`))}
  else add(L('Choose one completed chapter and one chapter marked for revision.','একটি সম্পন্ন অধ্যায় এবং একটি রিভিশন চিহ্নিত অধ্যায় বেছে নাও।'));
  add('',L('Suggested structure: 10 questions, mixed difficulty; attempt without notes, mark uncertain answers, then review every mistake.','প্রস্তাবিত কাঠামো: ১০টি প্রশ্ন, সহজ-মাঝারি-কঠিন মিশ্র; নোট ছাড়া উত্তর দাও, অনিশ্চিত উত্তর চিহ্নিত করো, তারপর সব ভুল পর্যালোচনা করো।'));
  return out()}
 }
 return L('Unknown command.','অজানা কমান্ড।');
}
window.TBRAIN={commands:COMMANDS,run};
})();
