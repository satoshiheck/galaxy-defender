// title: Word Five
// about: Guess the secret 5 letter word, colors show how close you are
// tag: Word
// search: Word Five is a five letter word guessing game for a TikTok LIVE stream. Viewers type any five letter word in chat and the board shows green for the right letter in the right spot and yellow for a right letter in the wrong spot. First to crack the word wins. Lightning power-ups reveal letters.
// art: <rect width="100" height="100" fill="#14142b"/><g font-family="Bungee" font-size="14" text-anchor="middle" fill="#fff"><rect x="6" y="36" width="16" height="16" fill="#2bd67b"/><text x="14" y="49">W</text><rect x="24" y="36" width="16" height="16" fill="#3a3a5a"/><text x="32" y="49">O</text><rect x="42" y="36" width="16" height="16" fill="#e8b923"/><text x="50" y="49">R</text><rect x="60" y="36" width="16" height="16" fill="#2bd67b"/><text x="68" y="49">D</text><rect x="78" y="36" width="16" height="16" fill="#3a3a5a"/><text x="86" y="49">S</text></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const WORDS='APPLE BEACH BRAIN BREAD CANDY CHAIR CLOUD CROWN DANCE DREAM EARTH FLAME FROST GHOST GRAPE HEART HONEY HOUSE JELLY LEMON LIGHT MAGIC MANGO MONEY MOUSE MUSIC NIGHT OCEAN PARTY PIANO PIZZA PLANE PLANT QUEEN RIVER ROBOT SALAD SHARK SHINE SKATE SMILE SNAKE SPACE SPOON STORM SUGAR TIGER TOAST TRAIN WATER WHALE WORLD ZEBRA LUCKY FRESH SWEET BRAVE HAPPY STONE GREEN'.split(' ');
let word,rows,known,keys,t,state,stT,winner,hint,last=new Map(),wins=new Map(),names=new Map();
function reset(){word=pick(WORDS);rows=[];known=[...'.....'];keys={};t=150;state='play';winner=null;hint=''}
function score(g){const res=Array(5).fill(0),left={};for(let i=0;i<5;i++){if(g[i]===word[i])res[i]=2;else left[word[i]]=(left[word[i]]||0)+1}
  for(let i=0;i<5;i++)if(res[i]!==2&&left[g[i]]){res[i]=1;left[g[i]]--}return res}
function reveal(n){ // power-ups never show more than 3 letters
const idx=[0,1,2,3,4].filter(i=>known[i]==='.');for(let k=0;k<n&&idx.length>2;k++){const i=idx.splice(Math.floor(rand(0,idx.length)),1)[0];known[i]=word[i]}}
function guess(u,g){const now=performance.now();if((last.get(u.id)||0)>now-1500)return;last.set(u.id,now);
  if(rows.some(r=>r.g===g))return;const res=score(g);rows.push({g,res,name:u.name});if(rows.length>6)rows.shift();
  for(let i=0;i<5;i++){const k=g[i];keys[k]=Math.max(keys[k]??-1,res[i]);if(res[i]===2)known[i]=g[i]}
  A.sfx('tick');if(g===word){state='win';stT=6;winner=u;if(!A.isCpu(u.id))wins.set(u.id,(wins.get(u.id)||0)+1);A.sfx('win')}}
A.start({
  title:'Word Five',music:'menu',howto:'Type any 5 letter word · 🟩 right spot · 🟨 wrong spot',
  chatWords:u=>Math.random()<.08&&state==='play'?word:pick(WORDS),cpuPace:1.6,
  powers:[['LETTER HINT','shows one letter'],['TWO LETTERS','shows two letters'],['CLEAR KEYS','greys 6 wrong letters'],['BIG HINT','3 letters + clue']],
  bannerY:1430,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;const g=text.trim().toUpperCase();if(/^[A-Z]{5}$/.test(g))guess(u,g)},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='play')return;
    if(tier===0)reveal(1);if(tier===1)reveal(2);if(tier===3)reveal(3);
    if(tier===2||tier===3){const no=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(k=>!word.includes(k)&&keys[k]===undefined);for(let i=0;i<6&&no.length;i++)keys[no.splice(Math.floor(rand(0,no.length)),1)[0]]=0}
    A.banner(`⚡ ${u.name}: ${['LETTER HINT','TWO LETTERS','CLEAR KEYS','BIG HINT'][tier]}!`,'#ffd25d')},
  update(dt){if(state==='play'){t-=dt;A.phase(t<20?2:rows.length>3?1:0);if(t<=0){state='lose';stT=6;A.sfx('lose')}}else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#1b1b3a','#0a0a18');A.title('WORD FIVE',state==='play'?`${Math.ceil(t)}s left`:'');A.howto();
    // hint row
    for(let i=0;i<5;i++){const x=W/2-290+i*120;panel(x,310,100,100,known[i]!=='.'?'#2bd67b':'#ffffff14');txt(known[i]!=='.'?known[i]:'?',x+50,362,60,'#fff','center','Bungee',400)}
    // guesses
    for(let r=0;r<6;r++){const row=rows[r],y=450+r*118;
      for(let i=0;i<5;i++){const x=W/2-290+i*120;panel(x,y,100,100,row?['#3a3a5a','#e8b923','#2bd67b'][row.res[i]]:'#ffffff0c');if(row)txt(row.g[i],x+50,y+52,56,'#fff','center','Bungee',400)}
      if(row)txt(row.name,W/2+330,y+50,24,'#c9b8ff','left','Rubik',700)}
    // keyboard
    ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((line,ri)=>[...line].forEach((k,i)=>{const x=W/2-(line.length*84)/2+i*84,y=1180+ri*86,s=keys[k];
      panel(x,y,76,76,s===undefined?'#ffffff22':['#14142b','#e8b923','#2bd67b'][s]);txt(k,x+38,y+40,34,s===0?'#555':'#fff','center','Bungee',400)}));
    if(state!=='play'){panel(80,560,W-160,300,'#000e');txt(state==='win'?`${winner.name} GOT IT!`:'OUT OF TIME!',W/2,650,fit2(state==='win'?`${winner.name} GOT IT!`:'',60),state==='win'?'#2bd67b':'#ff5d5d','center','Bungee',400);txt(`The word was ${word}`,W/2,760,52,'#ffd25d')}
    A.board(wins,names,200,1500,W-400,'🏆 WORD MASTERS',3);
  }
});
function fit2(t,s){return A.fit(t,W-200,s)}
