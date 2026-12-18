// title: Gap Words
// about: Letters are missing, type the full word first to win
// tag: Word
// search: Gap Words is a missing letters word game for a TikTok LIVE stream. A word shows with some letters hidden, like B _ N _ N A, with a category hint. Viewers type the full word in chat and the first one right scores. Words get harder as the streak goes on. Lightning power-ups fill in letters or add time.
// art: <rect width="100" height="100" fill="#0e3a3a"/><g font-family="Bungee" font-size="16" fill="#fff" text-anchor="middle"><text x="16" y="58">B</text><text x="32" y="58" fill="#5dffb0">_</text><text x="48" y="58">N</text><text x="64" y="58" fill="#5dffb0">_</text><text x="80" y="58">N</text></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const WL={FRUIT:['BANANA','ORANGE','CHERRY','GRAPES','MANGO','LEMON','PAPAYA','KIWI','PEACH','COCONUT','STRAWBERRY','PINEAPPLE','WATERMELON'],ANIMAL:['GIRAFFE','PENGUIN','KANGAROO','DOLPHIN','ELEPHANT','CHEETAH','OCTOPUS','HAMSTER','FLAMINGO','CROCODILE','BUTTERFLY','SQUIRREL'],
 COUNTRY:['JAPAN','BRAZIL','CANADA','FRANCE','MEXICO','EGYPT','INDIA','SPAIN','ITALY','KOREA','PHILIPPINES','AUSTRALIA','GERMANY'],JOB:['TEACHER','DOCTOR','PILOT','CHEF','FARMER','DANCER','SINGER','NURSE','ENGINEER','ASTRONAUT','FIREFIGHTER','DETECTIVE'],
 THING:['CAMERA','PILLOW','BLANKET','WINDOW','LADDER','BICYCLE','HELMET','BACKPACK','UMBRELLA','KEYBOARD','TOOTHBRUSH','HEADPHONES']};
let word,cat,mask,t,state,stT,winner,streak=0,pts=new Map(),names=new Map();
function reset(){const cats=Object.keys(WL);cat=pick(cats);const pool=WL[cat].filter(w=>streak<3?w.length<=7:true);word=pick(pool);
  const hide=Math.min(word.length-2,Math.max(2,Math.round(word.length*(.35+Math.min(streak,6)*.05))));const idx=[...word].map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,hide);mask=new Set(idx);
  t=35;state='play';winner=null}
function fill(n){const m=[...mask];for(let k=0;k<n&&m.length>1;k++){const i=m.splice(Math.floor(rand(0,m.length)),1)[0];mask.delete(i)}}
A.start({
  title:'Gap Words',music:'menu',howto:'Type the full word in chat · first right answer scores',
  chatWords:()=>Math.random()<.15&&word?word.toLowerCase():pick(WL.FRUIT).toLowerCase(),cpuPace:1.6,
  powers:[['ONE LETTER','fills a gap'],['+10 SECONDS','more time'],['TWO LETTERS','fills 2 gaps'],['BIG HELP','2 gaps + 10s']],
  bannerY:1300,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;if(text.trim().toUpperCase().replace(/[^A-Z]/g,'')===word){state='win';stT=4;winner=u;streak++;if(!A.isCpu(u.id))pts.set(u.id,(pts.get(u.id)||0)+mask.size);A.sfx('win')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='play')return;if(tier===0)fill(1);if(tier===2||tier===3)fill(2);if(tier===1||tier===3)t+=10;
    A.banner(`⚡ ${u.name}: ${['ONE LETTER','+10 SECONDS','TWO LETTERS','BIG HELP'][tier]}!`,'#ffd25d')},
  update(dt){if(state==='play'){t-=dt;A.phase(t<8?2:1);if(t<=0){state='lose';stT=4;streak=0;A.sfx('lose')}}else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#0e3a3a','#041414');A.title('GAP WORDS',`streak ${streak}`);A.howto();
    panel(W/2-220,320,440,90,'#ffffff18');txt(`📂 ${cat}`,W/2,366,42,'#5dffb0','center','Bungee',400);
    const n=word.length,bw=Math.min(96,(W-100)/n);
    [...word].forEach((ch,i)=>{const x=W/2-(n*bw)/2+i*bw,hid=mask.has(i)&&state==='play';panel(x+4,560,bw-8,bw*1.2,hid?'#ffffff10':state==='lose'&&mask.has(i)?'#ff5d5d':'#ffffff26');
      txt(hid?'?':ch,x+bw/2,560+bw*.62,bw*.62,hid?'#5dffb0':'#fff','center','Bungee',400)});
    c.fillStyle='#ffffff20';A.rr(140,800,W-280,24,12);c.fill();c.fillStyle=t<8?'#ff5d5d':'#5dffb0';A.rr(140,800,(W-280)*clamp(t/35,0,1),24,12);c.fill();
    txt(`${mask.size} missing · ${Math.ceil(Math.max(0,t))}s`,W/2,870,34,'#fff');
    if(state==='win'){panel(100,960,W-200,170,'#000c');txt(`✅ ${winner.name}`,W/2,1010,A.fit(`✅ ${winner.name}`,W-240,52),'#2bd67b','center','Bungee',400);txt(`+${mask.size} points`,W/2,1080,38,'#fff')}
    if(state==='lose'){panel(100,960,W-200,170,'#000c');txt("⏰ TIME'S UP",W/2,1010,52,'#ff5d5d','center','Bungee',400);txt(`it was ${word}`,W/2,1080,38,'#fff')}
    A.board(pts,names,200,1380,W-400,'🏆 GAP MASTERS',4);
  }
});
