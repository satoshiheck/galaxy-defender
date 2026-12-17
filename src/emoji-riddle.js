// title: Emoji Riddle
// about: Guess the word from the emojis
// tag: Word game
// search: Emoji Riddle is a guessing game for a TikTok LIVE stream. A few emojis appear that together make a word, like sun plus flower for sunflower, and the first viewers to type the word score. Lightning power-ups give letter hints, add time and double points. An emoji puzzle quiz overlay.
// art: <rect width="100" height="100" fill="#ff7a59"/><text x="30" y="52" font-size="24" text-anchor="middle">🌞</text><text x="50" y="50" font-size="16" text-anchor="middle" fill="#fff" font-family="Bungee">+</text><text x="70" y="52" font-size="24" text-anchor="middle">🌻</text><rect x="20" y="66" width="60" height="16" rx="5" fill="#fff"/><text x="50" y="78" font-size="10" text-anchor="middle" fill="#ff7a59" font-family="Bungee">?????</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const R=[['☀️ 🌻','SUNFLOWER'],['⭐ 🐟','STARFISH'],['🐝 🏠','BEEHIVE'],['☀️ 👓','SUNGLASSES'],['🔥 🚒','FIRETRUCK'],['🌙 💡','MOONLIGHT'],['🍿 🎬','MOVIE'],['❄️ ⛄','SNOWMAN'],['🌧️ 🌈','RAINBOW'],
['🐶 🏠','DOGHOUSE'],['⭐ 🌙','NIGHT'],['🍳 🥓','BREAKFAST'],['⚽ 🥅','GOAL'],['📚 🐛','BOOKWORM'],['🏠 🔑','HOUSEKEY'],['🦶 ⚽','FOOTBALL'],['🌊 🏄','SURF'],['🎂 🎉','BIRTHDAY'],
['💧 🍉','WATERMELON'],['🧈 🪰','BUTTERFLY'],['🌞 🌅','SUNSET'],['🍓 🍰','CHEESECAKE'],['🔑 ⌨️','KEYBOARD'],['⏰ 🌅','MORNING'],['🐴 👟','HORSESHOE'],['☁️ 🏙️','SKYSCRAPER'],
['👁️ 💧','TEAR'],['🍕 🎉','PIZZAPARTY'],['🌍 🌍','WORLD'],['🎸 🤘','ROCK'],['🧊 🍦','ICECREAM'],['🏖️ ⚽','BEACHBALL'],['🌟 🎤','POPSTAR'],['👑 🐸','FROGPRINCE'],['🎃 👻','HALLOWEEN']];
let cur,shown,t,state,stT,first,dbl=0,round=0,score=new Map(),names=new Map();
function next(){round++;cur=pick(R);shown=new Set();t=25;state='go';first=[]}
A.start({
  title:'Emoji Riddle',music:'menu',howto:'Guess the word the emojis make · type it in chat',
  chatWords:()=>Math.random()<.2?cur[1].toLowerCase():pick(R)[1].toLowerCase(),cpuPace:1.6,
  powers:[['LETTER HINT','one letter shows'],['+10 SECONDS','more time'],['DOUBLE POINTS','x2 for 60s'],['BIG HINT','half the letters show']],
  bannerY:1400,legendY:1620,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='go'||first.some(f=>f.id===u.id))return;
    if(text.toUpperCase().replace(/[^A-Z]/g,'')===cur[1]){first.push(u);score.set(u.id,(score.get(u.id)||0)+Math.round([30,20,10][first.length-1]*(dbl>0?2:1)));A.sfx(first.length===1?'power':'tick');if(first.length>=3){state='done';stT=4;A.sfx('win')}}},
  onLike(){},
  onPower(u,total,tier){const reveal=n=>{for(let i=0;i<cur[1].length&&n>0;i++){const k=Math.floor(rand(0,cur[1].length));if(!shown.has(k)){shown.add(k);n--}}};
    if(tier===0)reveal(1);else if(tier===1)t+=10;else if(tier===2)dbl=60;else reveal(Math.ceil(cur[1].length/2));
    A.banner(`⚡ ${u.name}: ${['LETTER HINT','+10 SECONDS','DOUBLE POINTS','BIG HINT'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='go'){t-=dt;A.phase(t<6?2:1);if(t<=0){state='done';stT=4;A.sfx(first.length?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#ff7a59','#7a2414');A.title('EMOJI RIDDLE',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`${Math.ceil(Math.max(0,t))}s`);A.howto();
    panel(60,380,W-120,300,'#ffffff20');txt(cur[0],W/2,530,170,'#fff','center','Rubik',400);
    const L=cur[1].length,sz=Math.min(90,(W-120)/L-8),x0=W/2-(L*(sz+8)-8)/2;
    for(let i=0;i<L;i++){const x=x0+i*(sz+8);panel(x,730,sz,sz*1.2,'#fff');if(shown.has(i)||state==='done')txt(cur[1][i],x+sz/2,730+sz*.6,sz*.7,'#ff7a59','center','Bungee',400)}
    ['🥇','🥈','🥉'].forEach((m,i)=>{panel(140,900+i*84,W-280,70,'#0006');txt(`${m} ${first[i]?first[i].name:'...'}`,W/2,935+i*84,34,'#fff')});
    A.board(score,names,200,1170,W-400,'🧩 RIDDLE MASTERS',4);
  }
});
