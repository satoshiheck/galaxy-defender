// title: Quick Draw
// about: Wait for GO, then type BANG first. Too early and you're out
// tag: Reaction
// search: Quick Draw is a reaction game for a TikTok LIVE stream in a cartoon desert. Viewers wait for the GO signal and race to type BANG first, but anyone who types too early sits the round out. Lightning power-ups give a head start warning, an extra life and double points. A western style reaction duel overlay.
// art: <rect width="100" height="100" fill="#f2b263"/><circle cx="50" cy="38" r="16" fill="#ffe08a"/><rect x="0" y="70" width="100" height="30" fill="#c97b3a"/><rect x="14" y="44" width="6" height="26" fill="#3a8a3a"/><rect x="10" y="52" width="14" height="4" fill="#3a8a3a"/><text x="50" y="92" font-size="14" text-anchor="middle" fill="#fff" font-family="Bungee">BANG!</text>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let state,stT,goAt,first,early,lives=new Set(),warn=false,dbl=0,score=new Map(),names=new Map(),round=0,react=[];
function next(){round++;state='wait';stT=rand(3,8);first=[];early=new Set();warn=false;react=[]}
A.start({
  title:'Quick Draw',music:'space',howto:'Wait for GO… then type BANG first! Too early = out',
  chatWords:()=>state==='go'?'bang':Math.random()<.1?'bang':'ready',cpuPace:.9,
  powers:[['WARNING','GO flashes 1s early'],['EXTRA LIFE','too early does not count once'],['DOUBLE POINTS','x2 for 60s'],['SHARPSHOOTER','life + x2']],
  bannerY:1400,legendY:1630,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(!/^\s*bang\b|💥|🔫/i.test(text))return;
    if(state==='wait'){if(lives.has(u.id)){lives.delete(u.id);return}early.add(u.id);return}
    if(state!=='go'||early.has(u.id)||first.some(f=>f.id===u.id))return;
    first.push(u);react.push(((performance.now()-goAt)/1000).toFixed(2));score.set(u.id,(score.get(u.id)||0)+Math.round([30,20,10][Math.min(2,first.length-1)]*(dbl>0?2:1)));A.sfx(first.length===1?'big':'tick');if(first.length>=3){state='done';stT=4}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(tier===0)warn=true;if(tier===1||tier===3)lives.add(u.id);if(tier>=2)dbl=60;
    A.banner(`⚡ ${u.name}: ${['WARNING','EXTRA LIFE','DOUBLE POINTS','SHARPSHOOTER'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);stT-=dt;
    if(state==='wait'){A.phase(1);if(stT<=0){state='go';goAt=performance.now();stT=5;A.sfx('power')}}
    else if(state==='go'){A.phase(2);if(stT<=0){state='done';stT=3}}
    else{A.phase(0);if(stT<=0)next()}},
  draw(c){
    const go=state==='go';A.bg(go?'#ffdd55':'#f2b263','#c97b3a');
    c.fillStyle='#ffe08a';c.beginPath();c.arc(W/2,640,170,0,7);c.fill();c.fillStyle='#c97b3a';c.fillRect(0,1050,W,900);
    for(const x of [140,W-140]){c.fillStyle='#3a8a3a';A.rr(x-30,780,60,270,30);c.fill();A.rr(x-90,860,60,30,15);c.fill();A.rr(x+30,820,60,30,15);c.fill()}
    A.title('QUICK DRAW',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`ROUND ${round}`);A.howto();
    const pre=state==='wait'&&warn&&stT<1;
    txt(go?'GO!':state==='wait'?(pre?'GET READY…':'WAIT…'):'',W/2,640,go?220:110,go?'#ff3b3b':'#7a3a10','center','Bungee',400);
    if(go||state==='done')['🥇','🥈','🥉'].forEach((m,i)=>{panel(140,1100+i*86,W-280,72,'#0008');txt(`${m} ${first[i]?first[i].name+'  '+react[i]+'s':'...'}`,W/2,1136+i*86,34,'#fff')});
    if(early.size)txt(`Too early: ${early.size}`,W/2,1050,32,'#7a1010');
    A.board(score,names,200,1380,W-400,'🤠 FASTEST HANDS',2);
  }
});
