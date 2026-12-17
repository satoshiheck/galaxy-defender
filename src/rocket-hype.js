// title: Rocket Hype
// about: Fuel the rocket together, reach new planets
// tag: Community goal
// search: Rocket Hype is a community goal game for a TikTok LIVE stream. Every tap and chat adds fuel to a rocket, and when the tank is full it launches to the next planet. Lightning power-ups add big fuel, double fuel for a while or launch a booster stage. A rocket launch progress meter overlay.
// art: <rect width="100" height="100" fill="#0b1a3a"/><circle cx="18" cy="16" r="1" fill="#fff"/><circle cx="80" cy="24" r="1.2" fill="#fff"/><circle cx="70" cy="70" r="1" fill="#fff"/><path d="M50 10 Q64 30 62 60 L38 60 Q36 30 50 10Z" fill="#eee"/><circle cx="50" cy="36" r="7" fill="#3fa9ff"/><polygon points="38,50 26,66 38,62" fill="#ff5d5d"/><polygon points="62,50 74,66 62,62" fill="#ff5d5d"/><polygon points="42,60 50,88 58,60" fill="#ffb02e"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const PLANETS=['MOON','MARS','JUPITER','SATURN','NEPTUNE','PLUTO','NEW GALAXY'];
let fuel,need,stage=0,boost=0,launchT=0,fuelers=new Map(),names=new Map(),stars,parts=[];
function reset(){need=300;fuel=0;stars=Array.from({length:120},()=>({x:rand(0,W),y:rand(0,H),z:rand(.2,1)}))}
function add(u,n){if(launchT>0)return;n*=boost>0?2:1;fuel+=n;names.set(u.id,u.name);fuelers.set(u.id,(fuelers.get(u.id)||0)+n);
  for(let i=0;i<Math.min(6,n);i++)parts.push({x:W/2+rand(-60,60),y:1500,vy:-rand(200,500),t:1});
  if(fuel>=need){fuel=need;launchT=6;A.sfx('win');A.banner(`🚀 LAUNCH! Next stop: ${PLANETS[stage%PLANETS.length]}!`,'#ffd25d')}}
A.start({
  title:'Rocket Hype',music:'space',howto:'Tap and chat to fuel the rocket · full tank = LAUNCH',
  chatWords:['fuel','🚀','go rocket','lets go'],
  powers:[['FUEL CAN','+5% fuel'],['FUEL TRUCK','+15% fuel'],['DOUBLE FUEL','x2 fuel for 30s'],['BOOSTER','+40% fuel + x2 for 30s']],
  bannerY:1440,legendY:1640,reset,
  onChat(u,text){add(u,3)},
  onLike(u,n){add(u,n)},
  onPower(u,total,tier){
    if(tier===0){add(u,need*.05);A.banner(`⚡ ${u.name}: FUEL CAN!`,'#5dffb0')}
    else if(tier===1){add(u,need*.15);A.banner(`⚡ ${u.name}: FUEL TRUCK!`,'#5dffb0')}
    else if(tier===2){boost=30;add(u,need*.05);A.banner(`⚡ ${u.name}: DOUBLE FUEL 30s!`,'#ffd25d')}
    else{boost=30;add(u,need*.4);A.banner(`⚡ ${u.name}: BOOSTER STAGE!`,'#ff5d8f')}},
  update(dt){
    boost=Math.max(0,boost-dt);
    for(const s of stars)s.y+=dt*(launchT>0?900:30)*s.z,s.y>H&&(s.y=0,s.x=rand(0,W));
    for(const p of parts){p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);
    if(launchT>0){launchT-=dt;A.phase(2);if(launchT<=0){stage++;need=Math.round(need*1.5);fuel=0}}
    else A.phase(fuel/need>.75?2:fuel/need>.3?1:0);
  },
  draw(c){
    A.bg('#0b1a3a','#02040c');
    for(const s of stars){c.fillStyle=`rgba(255,255,255,${s.z})`;c.fillRect(s.x,s.y,s.z*4,launchT>0?s.z*40:s.z*4)}
    A.title('ROCKET HYPE',`STAGE ${stage+1} · NEXT: ${PLANETS[stage%PLANETS.length]}`);A.howto();
    const ry=launchT>0?1100-(6-launchT)*260:1100+Math.sin(performance.now()/120)*(fuel/need)*6;
    c.save();c.translate(W/2,ry);
    c.fillStyle='#eee';c.beginPath();c.moveTo(0,-300);c.quadraticCurveTo(130,-120,110,160);c.lineTo(-110,160);c.quadraticCurveTo(-130,-120,0,-300);c.fill();
    c.fillStyle='#3fa9ff';c.beginPath();c.arc(0,-90,52,0,7);c.fill();c.fillStyle='#ff5d5d';
    c.beginPath();c.moveTo(-100,60);c.lineTo(-210,220);c.lineTo(-100,180);c.fill();c.beginPath();c.moveTo(100,60);c.lineTo(210,220);c.lineTo(100,180);c.fill();
    if(launchT>0||fuel>0){c.fillStyle='#ffb02e';c.beginPath();c.moveTo(-70,160);c.lineTo(0,160+80+(launchT>0?240:fuel/need*120)*rand(.8,1.1));c.lineTo(70,160);c.fill()}
    c.restore();
    for(const p of parts){c.globalAlpha=p.t;c.fillStyle='#ffd25d';c.beginPath();c.arc(p.x,p.y,8,0,7);c.fill()}c.globalAlpha=1;
    // fuel gauge
    const gx=W-150,gy=420,gh=900;panel(gx-20,gy-20,100,gh+40);c.fillStyle='#ffffff15';A.rr(gx,gy,60,gh,30);c.fill();
    c.fillStyle=boost>0?'#ffd25d':'#5dffb0';const fh=gh*fuel/need;A.rr(gx,gy+gh-fh,60,fh,30);c.fill();
    txt(`${Math.floor(fuel/need*100)}%`,gx+30,gy+gh+60,40,'#fff','center','Bungee',400);
    if(boost>0)txt(`x2 FUEL ${Math.ceil(boost)}s`,W/2,420,36,'#ffd25d','center','Bungee',400);
    A.board(fuelers,names,60,420,420,'⛽ TOP FUELERS',5);
  }
});
