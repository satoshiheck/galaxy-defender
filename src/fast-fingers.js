// title: Fast Fingers
// about: A word flashes, first to type it exactly wins
// tag: Typing race
// search: Fast Fingers is a typing race for a TikTok LIVE stream. A word or short phrase flashes on screen and the first three viewers to type it exactly in chat score points. Words get longer as rounds go on. Lightning power-ups slow the clock, give double points or make the next word short. A speed typing challenge overlay.
// art: <rect width="100" height="100" fill="#20203a"/><rect x="10" y="56" width="80" height="30" rx="5" fill="#33335a"/><g fill="#5dd5ff"><rect x="15" y="61" width="10" height="8" rx="2"/><rect x="28" y="61" width="10" height="8" rx="2"/><rect x="41" y="61" width="10" height="8" rx="2"/><rect x="54" y="61" width="10" height="8" rx="2"/><rect x="67" y="61" width="10" height="8" rx="2"/><rect x="25" y="73" width="50" height="8" rx="2"/></g><text x="50" y="40" font-size="16" text-anchor="middle" fill="#ffd25d" font-family="Bungee">TYPE!</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const SHORT=['cat','sun','sky','fox','jam','zip','pop','yes','wow','hug','owl','ice','sea','map','bee'];
const MID=['banana','rocket','castle','purple','galaxy','pickle','turtle','sunset','hoodie','sprint','thunder','cookies','vibes','legend','shadow','dragon'];
const LONG=['lets go team','no way bro','super fast','pizza party','good vibes only','main character','big brain move','golden hour','send it','touch grass','level up now','on fire today'];
let word,t,state,stT,first,round=0,dbl=0,shortNext=0,slow=0,score=new Map(),names=new Map();
function next(){round++;word=shortNext>0?pick(SHORT):round<4?pick(MID):pick(Math.random()<.5?MID:LONG);shortNext=Math.max(0,shortNext-1);t=12;state='go';first=[]}
A.start({
  title:'Fast Fingers',music:'battle',howto:'Type the word exactly · fastest 3 score',
  chatWords:()=>Math.random()<.25?word:pick(MID),cpuPace:1.4,
  powers:[['SLOW CLOCK','timer runs half speed 10s'],['SHORT WORD','next 2 words are short'],['DOUBLE POINTS','x2 for 60s'],['TURBO ROUND','x2 + slow clock']],
  bannerY:1400,legendY:1620,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='go'||first.some(f=>f.id===u.id))return;
    if(text.trim().toLowerCase().replace(/\s+/g,' ')===word){first.push(u);const pts=Math.round([30,20,10][first.length-1]*(dbl>0?2:1));score.set(u.id,(score.get(u.id)||0)+pts);A.sfx(first.length===1?'power':'tick');if(first.length>=3){state='done';stT=3}}},
  onLike(){},
  onPower(u,total,tier){
    if(tier===0){slow=10;A.banner(`⚡ ${u.name}: SLOW CLOCK!`,'#5dd5ff')}
    else if(tier===1){shortNext=2;A.banner(`⚡ ${u.name}: SHORT WORDS next!`,'#5dffb0')}
    else if(tier===2){dbl=60;A.banner(`⚡ ${u.name}: DOUBLE POINTS!`,'#ffd25d')}
    else{dbl=60;slow=10;A.banner(`⚡ ${u.name}: TURBO ROUND!`,'#ff8c42')}},
  update(dt){dbl=Math.max(0,dbl-dt);slow=Math.max(0,slow-dt);
    if(state==='go'){t-=dt*(slow>0?.5:1);A.phase(t<4?2:1);if(t<=0){state='done';stT=3;A.sfx(first.length?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#20203a','#0b0b16');A.title('FAST FINGERS',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`ROUND ${round}`);A.howto();
    panel(60,400,W-120,280,'#ffffff10');txt(word,W/2,540,A.fit(word,W-180,120),'#5dd5ff','center','Bungee',400);
    c.fillStyle='#ffffff20';A.rr(120,700,W-240,24,12);c.fill();c.fillStyle=t<4?'#ff5d5d':'#ffd25d';A.rr(120,700,(W-240)*clamp(t/12,0,1),24,12);c.fill();
    if(slow>0)txt(`SLOW CLOCK ${Math.ceil(slow)}s`,W/2,760,30,'#5dd5ff');
    ['🥇','🥈','🥉'].forEach((m,i)=>{panel(140,800+i*90,W-280,76,'#0008');txt(`${m} ${first[i]?first[i].name:'...'}`,W/2,838+i*90,38,'#fff')});
    A.board(score,names,200,1100,W-400,'⌨️ FASTEST FINGERS',5);
  }
});
