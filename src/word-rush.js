// title: Word Rush
// about: Unscramble the word, first to type it wins
// tag: Word game
// search: Word Rush is a word scramble game for a TikTok LIVE stream. A scrambled word appears and the first viewer to type the right word in chat wins the round. Lightning power-ups reveal letters, add time or give double points. An unscramble race overlay.
// art: <rect width="100" height="100" fill="#0d4a3a"/><g font-family="Bungee" font-size="16" text-anchor="middle" fill="#0d4a3a"><rect x="8" y="38" width="18" height="22" rx="3" fill="#ffd25d"/><text x="17" y="55">R</text><rect x="29" y="38" width="18" height="22" rx="3" fill="#ffd25d"/><text x="38" y="55">W</text><rect x="50" y="38" width="18" height="22" rx="3" fill="#ffd25d"/><text x="59" y="55">D</text><rect x="71" y="38" width="18" height="22" rx="3" fill="#ffd25d"/><text x="80" y="55">O</text></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const WORDS=['PLANET','ROCKET','DRAGON','PIZZA','GUITAR','JUNGLE','CASTLE','PIRATE','WINTER','SUMMER','BANANA','COOKIE','MONKEY','PENCIL','TURTLE','ORANGE','SPIDER','GARDEN','BRIDGE','WIZARD','CAMERA','HAMMER','POCKET','JACKET','SILVER','GOLDEN','FOREST','ISLAND','TIGER','ZEBRA','HONEY','CLOUD','STORM','LEMON','MANGO','BEACH','OCEAN','RIVER','QUEEN','KNIGHT','SHADOW','FLOWER','PUZZLE','ROBOT','MAGNET','PEPPER','CANDLE','BUTTER','PARROT','RABBIT','DONUT','SOCCER','HOCKEY','TENNIS','BOWLING','MUSIC','DANCE','PHONE','LAPTOP','SNOWMAN','RAINBOW','THUNDER','VOLCANO','DIAMOND','TREASURE','BALLOON','PENGUIN','DOLPHIN','CHEETAH','GIRAFFE'];
let word,mix,shown,t,state,stT,winner,dbl=0,score=new Map(),names=new Map();
function shuffle(w){let m;do{m=w.split('').sort(()=>Math.random()-.5).join('')}while(m===w);return m}
function next(){word=pick(WORDS);mix=shuffle(word);shown=new Set();t=30;state='play';winner=null}
A.start({
  title:'Word Rush',music:'battle',howto:'Unscramble the word · first to type it wins!',
  chatWords:()=>Math.random()<.15?word:pick(WORDS),cpuPace:1.3,
  powers:[['HINT','reveal one letter'],['+10 SECONDS','more time'],['DOUBLE POINTS','x2 for 60s'],['BIG HINT','reveal half the word']],
  bannerY:1340,legendY:1600,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;
    if(text.trim().toUpperCase().replace(/[^A-Z]/g,'')===word){winner=u;state='won';stT=4;const pts=Math.round((10+t)*(dbl>0?2:1));score.set(u.id,(score.get(u.id)||0)+pts);A.sfx('win')}},
  onLike(){},
  onPower(u,total,tier){if(state!=='play')return;
    const reveal=n=>{for(let i=0;i<word.length&&n>0;i++)if(!shown.has(i)){shown.add(i);n--}};
    if(tier===0){reveal(1);A.banner(`⚡ ${u.name}: HINT!`,'#5dffb0')}
    else if(tier===1){t+=10;A.banner(`⚡ ${u.name}: +10 SECONDS!`,'#5dd5ff')}
    else if(tier===2){dbl=60;A.banner(`⚡ ${u.name}: DOUBLE POINTS!`,'#ffd25d')}
    else{reveal(Math.ceil(word.length/2));A.banner(`⚡ ${u.name}: BIG HINT!`,'#ff8c42')}},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='play'){t-=dt;A.phase(t<8?2:1);if(t<=0){state='timeout';stT=4;A.sfx('lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#0d4a3a','#04150f');A.title('WORD RUSH',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`${Math.ceil(Math.max(0,t))} SECONDS`);A.howto();
    const L=word.length,size=Math.min(130,(W-120)/L-14),x0=W/2-(L*(size+14)-14)/2;
    const letters=state==='play'?mix:word;
    for(let i=0;i<L;i++){const x=x0+i*(size+14);panel(x,420,size,size*1.2,'#1fa07a');txt(letters[i],x+size/2,420+size*.6,size*.7,'#fff','center','Bungee',400)}
    // hint row
    if(state==='play'){for(let i=0;i<L;i++){const x=x0+i*(size+14);panel(x,620,size,size*1.0,'#ffffff18');if(shown.has(i))txt(word[i],x+size/2,620+size*.5,size*.6,'#5dffb0','center','Bungee',400)}}
    if(state==='won'){panel(80,780,W-160,200,'#000c');txt(`${winner.name} GOT IT!`,W/2,850,A.fit(`${winner.name} GOT IT!`,W-200,64),'#5dffb0','center','Bungee',400);txt(word,W/2,930,44,'#fff')}
    if(state==='timeout'){panel(80,780,W-160,200,'#000c');txt("TIME'S UP!",W/2,850,64,'#ff5d5d','center','Bungee',400);txt(`It was ${word}`,W/2,930,44,'#fff')}
    A.board(score,names,200,1000,W-400,'🏆 WORD MASTERS',5);
  }
});
