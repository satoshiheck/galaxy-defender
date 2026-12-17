// title: Zombie Siege
// about: Join the wall, tap to shoot zombies, survive waves
// tag: Co-op · Survival
// search: Zombie Siege is a co-op survival game for a TikTok LIVE stream. Viewers type JOIN to man a turret on the wall, taps fire at the cartoon zombies, and the crowd survives wave after wave. Lightning power-ups repair the wall, drop airstrikes and call a tank. A tower defense style overlay.
// art: <rect width="100" height="100" fill="#2a3a2a"/><rect x="0" y="76" width="100" height="10" fill="#8a7a6a"/><circle cx="20" cy="30" r="8" fill="#7bbf6a"/><circle cx="55" cy="22" r="8" fill="#7bbf6a"/><circle cx="80" cy="42" r="8" fill="#7bbf6a"/><circle cx="17" cy="28" r="2" fill="#f22"/><circle cx="23" cy="28" r="2" fill="#f22"/><circle cx="52" cy="20" r="2" fill="#f22"/><circle cx="58" cy="20" r="2" fill="#f22"/><rect x="30" y="66" width="10" height="10" fill="#3fa9ff"/><rect x="60" y="66" width="10" height="10" fill="#ff5d8f"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const WALL=1350,COL=['#3fa9ff','#ff5d8f','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ffffff'];
let zs,shots,parts,gun,wall,wave,toSpawn,spT,over,tank,names=new Map(),kills=new Map();
function reset(){zs=[];shots=[];parts=[];gun=new Map();wall=100;wave=1;toSpawn=8;spT=1;over=0;tank=0}
function turret(u){names.set(u.id,u.name);let g=gun.get(u.id);if(!g&&gun.size<8){g={id:u.id,x:120+gun.size*120,col:COL[gun.size],ammo:0,cd:0};gun.set(u.id,g);A.sfx('join')}return g}
function fire(g,dmg=1){let t=null,best=1e9;for(const z of zs){const d=Math.hypot(z.x-g.x,z.y-WALL)-z.y;if(d<best){best=d;t=z}}
  if(!t)return;const a=Math.atan2(t.y-WALL,t.x-g.x);shots.push({x:g.x,y:WALL-40,vx:Math.cos(a)*1600,vy:Math.sin(a)*1600,by:g.id,dmg,col:g.col});A.sfx('shoot')}
function kill(z,by){z.hp=0;A.sfx('boom');for(let i=0;i<10;i++)parts.push({x:z.x,y:z.y,vx:rand(-200,200),vy:rand(-200,200),t:.6});if(by)kills.set(by,(kills.get(by)||0)+1)}
A.start({
  title:'Zombie Siege',music:'space',howto:'Type JOIN to get a turret · tap to shoot the zombies',
  chatWords:['join','JOIN','shoot'],cpuCount:5,
  powers:[['REPAIR','fix the wall +15%'],['AIRSTRIKE','hits every zombie'],['BARRICADE','wall +40%, zombies slow'],['TANK','tank blasts for 20s']],
  bannerY:860,legendY:1600,reset,
  onChat(u,text){if(/join|in|turret|🔫/i.test(text))turret(u);else{const g=gun.get(u.id);if(g)g.ammo+=2}},
  onLike(u,n){const g=gun.get(u.id)||turret(u);if(g)g.ammo+=Math.min(n,30)},
  onPower(u,total,tier){
    if(tier===0){wall=Math.min(100,wall+15);A.banner(`⚡ ${u.name}: WALL REPAIRED!`,'#5dffb0')}
    else if(tier===1){for(const z of zs){z.hp-=3;if(z.hp<=0)kill(z,u.id)}A.sfx('big');A.banner(`⚡ ${u.name}: AIRSTRIKE!`,'#ff8c42')}
    else if(tier===2){wall=Math.min(100,wall+40);for(const z of zs)z.sp*=.5;A.banner(`⚡ ${u.name}: BARRICADE!`,'#ffd25d')}
    else{tank=20;wall=Math.min(100,wall+25);A.banner(`⚡ ${u.name} called a TANK!`,'#ff5d8f')}
    names.set(u.id,u.name)},
  update(dt){
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    if(toSpawn>0){spT-=dt;if(spT<=0){toSpawn--;spT=Math.max(.3,1.5-wave*.08);const big=wave%5===0&&toSpawn===0;zs.push({x:rand(80,W-80),y:400,hp:big?40+wave*4:1+Math.floor(wave/3),max:big?40+wave*4:1+Math.floor(wave/3),sp:rand(40,70)+wave*3,big})}}
    else if(!zs.length){wave++;toSpawn=8+wave*2;wall=Math.min(100,wall+5);A.banner(`WAVE ${wave}!`,'#fff')}
    for(const z of zs){z.y+=z.sp*dt;if(z.y>=WALL-60){z.y=WALL-60;wall-=dt*(z.big?8:2)}}
    for(const g of gun.values()){g.cd-=dt;if(g.cd<=0&&g.ammo>0&&zs.length){g.ammo--;g.cd=.12;fire(g)}else if(g.cd<=0&&zs.length){g.cd=1.5;fire(g)}}
    if(tank>0){tank-=dt;if(Math.random()<dt*8&&zs.length)fire({x:W/2,id:null,col:'#ffd25d'},3)}
    for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;for(const z of zs)if(z.hp>0&&Math.hypot(s.x-z.x,s.y-z.y)<(z.big?90:50)){z.hp-=s.dmg;s.y=-99;if(z.hp<=0)kill(z,s.by);break}}
    shots=shots.filter(s=>s.y>300&&s.x>0&&s.x<W);zs=zs.filter(z=>z.hp>0);
    A.phase(zs.some(z=>z.big)||wall<30?2:zs.length>4?1:0);
    if(wall<=0){wall=0;over=7;A.sfx('lose')}
  },
  draw(c){
    A.bg('#2a3a2a','#121a12');A.title('ZOMBIE SIEGE',`WAVE ${wave}`);A.howto();
    for(const z of zs){const r=z.big?90:46,bob=Math.sin(performance.now()/150+z.x)*6;
      c.fillStyle='#7bbf6a';c.beginPath();c.arc(z.x,z.y+bob,r,0,7);c.fill();c.fillStyle='#4d8a40';c.fillRect(z.x-r*.6,z.y+bob+r*.4,r*1.2,r*.5);
      c.fillStyle='#f22';c.beginPath();c.arc(z.x-r*.35,z.y+bob-r*.15,r*.18,0,7);c.arc(z.x+r*.35,z.y+bob-r*.15,r*.18,0,7);c.fill();
      if(z.max>1){c.fillStyle='#000a';c.fillRect(z.x-r,z.y-r-20,r*2,10);c.fillStyle='#f55';c.fillRect(z.x-r,z.y-r-20,r*2*z.hp/z.max,10)}}
    for(const s of shots){c.strokeStyle=s.col;c.lineWidth=7;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*.02,s.y-s.vy*.02);c.stroke()}
    for(const p of parts){c.globalAlpha=p.t;c.fillStyle='#7bbf6a';c.fillRect(p.x,p.y,10,10)}c.globalAlpha=1;
    c.fillStyle='#8a7a6a';c.fillRect(0,WALL,W,70);c.fillStyle='#6a5a4a';for(let x=0;x<W;x+=90)c.fillRect(x,WALL,80,30);
    for(const g of gun.values()){c.fillStyle=g.col;A.rr(g.x-40,WALL-50,80,60,12);c.fill();txt(names.get(g.id)||'',g.x,WALL+100,22,'#fff')}
    if(tank>0){c.fillStyle='#556b2f';A.rr(W/2-110,WALL-110,220,90,20);c.fill();txt(`TANK ${Math.ceil(tank)}s`,W/2,WALL-140,30,'#ffd25d')}
    panel(260,1480,W-520,56);c.fillStyle=wall<30?'#ff5d5d':'#5dffb0';A.rr(270,1490,(W-540)*wall/100,36,18);c.fill();txt(`WALL ${Math.ceil(wall)}%`,W/2,1508,26,'#fff');
    if(!gun.size)txt('Type JOIN to grab a turret!',W/2,WALL+150,40,'#fff');
    if(over){panel(80,800,W-160,220,'#000d');txt('THE WALL FELL!',W/2,870,70,'#ff5d5d','center','Bungee',400);txt(`Survived to wave ${wave}`,W/2,960,44,'#fff')}
    A.board(kills,names,60,300+260,380,'🧟 TOP SLAYERS',3);
  }
});
