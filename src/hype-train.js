// title: Hype Train
// about: Keep the train moving with taps, reach every station
// tag: Community goal
// search: Hype Train is a community goal game for a TikTok LIVE stream. Taps and chats shovel coal into a cartoon train, keeping its speed up as it travels between named stations, and the train slows down if the chat goes quiet. Lightning power-ups add coal, a turbo boiler and an express jump. A hype meter train journey overlay.
// art: <rect width="100" height="100" fill="#ffb86b"/><rect x="0" y="74" width="100" height="6" fill="#6a4a2a"/><rect x="14" y="46" width="40" height="24" rx="3" fill="#ff5d5d"/><rect x="40" y="36" width="14" height="14" fill="#ff5d5d"/><rect x="20" y="34" width="8" height="12" fill="#333"/><circle cx="24" cy="72" r="6" fill="#333"/><circle cx="46" cy="72" r="6" fill="#333"/><rect x="58" y="50" width="28" height="20" rx="3" fill="#3fa9ff"/><circle cx="64" cy="72" r="5" fill="#333"/><circle cx="80" cy="72" r="5" fill="#333"/><circle cx="24" cy="26" r="5" fill="#fff" opacity=".8"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const ST=['Hype Hills','Vibe Valley','Lit Lake','Bop Bay','Turbo Town','Legend Land','Mega Metro','Galaxy Gate'];
let speed,dist,stationLen,station,turbo=0,smoke=[],coal=new Map(),names=new Map(),t=0,arrive=0;
function reset(){speed=0;dist=0;stationLen=600;station=0}
function shovel(u,n){speed=Math.min(100,speed+n*(turbo>0?2:1));if(u){names.set(u.id,u.name);coal.set(u.id,(coal.get(u.id)||0)+n)}}
A.start({
  title:'Hype Train',music:'battle',howto:'Tap and chat to shovel coal · keep the train moving!',
  chatWords:['choo choo','hype','🚂','lets go'],
  powers:[['COAL SACK','speed +20'],['FULL STEAM','max speed'],['TURBO BOILER','coal x2 for 30s'],['EXPRESS','jump to next station']],
  bannerY:1600,legendY:1640,reset,
  onChat(u){shovel(u,2)},
  onLike(u,n){shovel(u,n*.5)},
  onPower(u,total,tier){if(tier===0)shovel(u,20);else if(tier===1)shovel(u,100);else if(tier===2)turbo=30;else dist=stationLen-1;
    names.set(u.id,u.name);A.banner(`⚡ ${u.name}: ${['COAL SACK','FULL STEAM','TURBO BOILER','EXPRESS'][tier]}!`,'#ffd25d')},
  update(dt){t+=dt;turbo=Math.max(0,turbo-dt);arrive=Math.max(0,arrive-dt);
    speed=Math.max(0,speed-dt*(4+station*.6));dist+=speed*dt*.6;
    if(dist>=stationLen){dist=0;station++;stationLen=Math.round(stationLen*1.25);arrive=4;A.sfx('win');A.banner(`🚉 Arrived at ${ST[(station-1)%ST.length]}!`,'#ffd25d')}
    if(speed>5&&Math.random()<dt*speed*.2)smoke.push({x:330,y:1040,r:20,t:2});for(const s of smoke){s.x-=dt*(60+speed*3);s.y-=dt*60;s.r+=dt*30;s.t-=dt}smoke=smoke.filter(s=>s.t>0);
    A.phase(speed>70?2:speed>25?1:0)},
  draw(c){
    A.bg('#ffb86b','#ffe2b0');A.title('HYPE TRAIN',`NEXT: ${ST[station%ST.length]}`);A.howto();
    const off=(t*speed*6)%200;c.fillStyle='#e8a05a';for(let k=-1;k<7;k++){c.beginPath();c.moveTo(k*200-off,1250);c.lineTo(k*200+100-off,1000);c.lineTo(k*200+200-off,1250);c.fill()}
    c.fillStyle='#8a6a4a';c.fillRect(0,1250,W,700);c.fillStyle='#6a4a2a';c.fillRect(0,1240,W,18);for(let k=-1;k<20;k++){c.fillRect(k*70-(t*speed*6)%70,1258,30,20)}
    for(const s of smoke){c.globalAlpha=s.t/2*.7;c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill()}c.globalAlpha=1;
    const bounce=Math.sin(t*speed*.3)*3;c.save();c.translate(0,bounce);
    c.fillStyle='#ff5d5d';A.rr(200,1080,320,140,16);c.fill();A.rr(440,1000,100,100,10);c.fill();c.fillStyle='#333';c.fillRect(300,1030,50,60);
    c.fillStyle='#3fa9ff';A.rr(-20,1110,200,110,14);c.fill();
    c.fillStyle='#222';for(const x of [250,330,470,30,120]){c.beginPath();c.arc(x,1235,30,0,7);c.fill()}c.restore();
    panel(80,420,W-160,90);c.fillStyle=speed>70?'#ff5d5d':speed>25?'#ffd25d':'#5dffb0';A.rr(95,435,(W-190)*speed/100,60,30);c.fill();txt(`SPEED ${Math.round(speed)}`,W/2,465,36,'#fff','center','Bungee',400);
    panel(80,540,W-160,70);c.fillStyle='#fff';A.rr(95,555,(W-190)*dist/stationLen,40,20);c.fill();txt(`${Math.floor(dist/stationLen*100)}% to ${ST[station%ST.length]}`,W/2,575,28,'#333','center','Rubik',800);
    if(turbo>0)txt(`TURBO BOILER x2 · ${Math.ceil(turbo)}s`,W/2,650,34,'#ff5d5d');
    if(arrive>0)txt(`🚉 ${ST[(station-1)%ST.length].toUpperCase()}!`,W/2,800,70,'#fff','center','Bungee',400);
    txt(`Stations reached: ${station}`,W/2,1330,40,'#fff','center','Bungee',400);
    A.board(coal,names,200,1380,W-400,'🔥 TOP STOKERS',2);
  }
});
