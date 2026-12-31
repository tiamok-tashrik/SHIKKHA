/* ICT for Classes 6-10 (11-12 already has it) with built-in questions. Row: chapter,question,answer,3 wrong. */
(function(){
'use strict';
const N='Information and Communication Technology',BN='তথ্য ও যোগাযোগ প্রযুক্তি';
const CH={
'6':['Introduction to ICT|তথ্য ও যোগাযোগ প্রযুক্তি পরিচিতি','ICT Devices|তথ্য ও যোগাযোগ প্রযুক্তি সংশ্লিষ্ট যন্ত্রপাতি','Safe Use of ICT|তথ্য ও যোগাযোগ প্রযুক্তির নিরাপদ ব্যবহার','Word Processing|ওয়ার্ড প্রসেসিং','Introduction to the Internet|ইন্টারনেট পরিচিতি'],
'7':['ICT in Daily Life|প্রাত্যহিক জীবনে তথ্য ও যোগাযোগ প্রযুক্তি','Computer Devices|কম্পিউটার সংশ্লিষ্ট যন্ত্রপাতি','Safe and Ethical Use|নিরাপদ ও নৈতিক ব্যবহার','Word Processing|ওয়ার্ড প্রসেসিং','Use of the Internet|ইন্টারনেটের ব্যবহার'],
'8':['Importance of ICT|তথ্য ও যোগাযোগ প্রযুক্তির গুরুত্ব','Computer Networks|কম্পিউটার নেটওয়ার্ক','Safe and Ethical Use|নিরাপদ ও নৈতিক ব্যবহার','Spreadsheets|স্প্রেডশিটের ব্যবহার','Internet in Education and Daily Life|শিক্ষা ও দৈনন্দিন জীবনে ইন্টারনেট'],
'9-10':['ICT and Our Bangladesh|তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ','Computer and User Security|কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা','The Internet in My Education|আমার শিক্ষায় ইন্টারনেট','My Writing and Accounts|আমার লেখালেখি ও হিসাব','Multimedia and Graphics|মাল্টিমিডিয়া ও গ্রাফিক্স','Using Databases|ডেটাবেজ-এর ব্যবহার']};
const Q={
'6':`0;What does ICT stand for?;Information and Communication Technology;Internet and Computer Tools;Information Control Technique;Internal Computer Technology
0;Which of these is processed data with meaning?;Information;Signal;Hardware;Keyboard
1;Which is an input device?;Keyboard;Monitor;Printer;Speaker
1;Which part is called the brain of a computer?;Processor;Monitor;Mouse;Scanner
2;Which is the safest password?;R7#kp!92Lm;123456;your name;password
2;What protects a computer from viruses?;Antivirus software;A screen cover;A speaker;A longer cable
3;Which software is used to write a letter?;Word processor;Media player;Web browser;Calculator
3;Which shortcut saves a document?;Ctrl+S;Ctrl+P;Ctrl+Z;Ctrl+A
4;What is used to visit websites?;Web browser;Text editor;Compiler;File manager
4;What is Google mainly used as?;Search engine;Operating system;Printer;Antivirus`,
'7':`0;Which service sends money using a mobile phone?;Mobile banking;Word processing;Defragmentation;Scanning
0;Learning through the internet is called?;E-learning;E-waste;Hacking;Formatting
1;Which is an output device?;Printer;Mouse;Scanner;Microphone
1;Which memory loses data when power is off?;RAM;ROM;Hard disk;Pen drive
2;Copying software without permission is called?;Piracy;Networking;Browsing;Editing
2;What should you do if a stranger asks for your password?;Refuse and tell a trusted adult;Share it once;Send half of it;Post it online
3;Which shortcut copies selected text?;Ctrl+C;Ctrl+V;Ctrl+X;Ctrl+B
3;Changing the look of text is called?;Formatting;Saving;Printing;Booting
4;Which is an email address?;rahim@example.com;www.example.com;example.com/rahim;#rahim
4;What does URL identify?;The address of a web resource;The size of a monitor;A type of virus;A printer model`,
'8':`0;Government services delivered using ICT are called?;E-governance;E-waste;E-reader;Encryption only
0;Which helps people work from home?;The internet;A typewriter;A gramophone;A compass
1;Which device connects different networks?;Router;Scanner;Plotter;Webcam
1;A network inside one building is usually a?;LAN;WAN;MAN across cities;Satellite
2;A fake message made to steal passwords is?;Phishing;Booting;Debugging;Compiling
2;What limits unwanted network access?;Firewall;Projector;Joystick;Toner
3;A box where a row and column meet is a?;Cell;Slide;Field code;Margin
3;Which formula adds cells A1 to A5?;=SUM(A1:A5);=ADD A1 A5;SUM=A1-A5;=A1:A5
4;Which is used for online classes?;Video conferencing;Disk cleanup;A spreadsheet cell;BIOS
4;Saving a file from the internet to your device is?;Downloading;Uploading;Deleting;Printing`,
'9-10':`0;E-commerce means?;Buying and selling online;Repairing computers;Writing programs;Printing money
1;Which is a type of malware?;Trojan horse;Spreadsheet;Browser tab;Pixel
1;What does a CAPTCHA check?;That the user is human;Internet speed;Disk space;Screen size
2;A very large online collection of knowledge anyone can edit is?;Wikipedia;Notepad;Paint;BIOS
3;In a spreadsheet, which function finds the mean?;AVERAGE;COUNT;MAX;ROUND
3;A spreadsheet formula starts with?;=;#;@;&
4;The smallest unit of a digital image is?;Pixel;Byte;Cell;Frame rate
4;Which is used to make slide presentations?;PowerPoint;Excel;Access;Notepad
5;A column in a database table is called a?;Field;Record;Query;Report
5;Which key uniquely identifies each record?;Primary key;Shift key;Space key;Escape key`,
'11-12':`0;Which field combines biology with information technology?;Bioinformatics;Cryosurgery;Robotics;Virtual reality
0;Identifying a person by fingerprint is?;Biometrics;Nanotechnology;Telemedicine;Multiplexing`};
if(typeof PACKS==='undefined'||typeof BANK==='undefined')return;
for(const [cl,rows] of Object.entries(Q)){
 const b=BANK[cl]=BANK[cl]||{};
 b[N]=(b[N]||[]).concat(rows.split('\n').map((l,i)=>{const [c,q,ans,...w]=l.split(';'),o=w.slice(),a=i%4;o.splice(a,0,ans);return{c:+c,q,o,a,w:'Answer: '+ans}}));
 const p=PACKS[cl];
 if(CH[cl]&&p&&!p.s.some(x=>(x.en||x.name)===N))p.s.push({en:N,bn:BN,ch:CH[cl].map(t=>{const [bn,en]=[t.split('|')[1],t.split('|')[0]];return{en,bn}})});
}
/* students who already have a profile get ICT once */
if(S.p&&S.p.c<11){
 const k=pkey(S.p.c,S.p.g),cl=S.p.c>=9?'9-10':String(S.p.c);
 if(CH[cl]&&!S.subs.some(s=>s.pid===N&&s.pk===k)){
  S.subs.push({id:uid(),pid:N,pk:k,name:S.lang==='bn'?BN:N,ch:CH[cl].map(t=>({id:uid(),t:t.split('|')[S.lang==='bn'?1:0],st:0}))});save();
 }
}
R();
})();
