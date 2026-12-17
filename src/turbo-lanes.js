// title: Turbo Lanes
// about: Chat GO to join the race, tap to boost your car
// tag: Race
// search: Turbo Lanes is a racing game for a TikTok LIVE stream. Viewers type GO to put a car with their name on the track, and taps boost their car forward. Lightning power-ups give nitro, slow the leader or launch a rocket boost. A top-down drag race overlay.
// art: <rect width="100" height="100" fill="#22252e"/><g stroke="#fff" stroke-dasharray="6 5" stroke-width="1.5"><line x1="0" y1="28" x2="100" y2="28"/><line x1="0" y1="52" x2="100" y2="52"/><line x1="0" y1="76" x2="100" y2="76"/></g><rect x="88" y="0" width="6" height="100" fill="#fff" opacity=".8"/><rect x="60" y="10" width="22" height="12" rx="4" fill="#ff5d8f"/><rect x="35" y="34" width="22" height="12" rx="4" fill="#3fa9ff"/><rect x="48" y="58" width="22" height="12" rx="4" fill="#ffd25d"/><rect x="20" y="82" width="22" height="12" rx="4" fill="#2bd67b"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const COLORS=['#ff5d8f','#3fa9ff','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ff5df0'];
const LANES=8,TOP=420,LH=120,START=150,FINISH=980;
let cars,names=new Map(),wins=new Map(),state,stT,winner;
function reset(){cars=new Map();state='join';stT=20;winner=null}
function car(u){names.set(u.id,u.name);let c=cars.get(u.id);
  if(!c&&cars.size<LANES&&state!=='done'){c={id:u.id,lane:cars.size,x:0,v:0,col:COLORS[cars.size%COLORS.length],nitro:0,slow:0};cars.set(u.id,c);A.sfx('join')}
  return c}
function boost(c,a){if(!c||state!=='race')return;c.v+=a*(c.nitro>0?2:1)*(c.slow>0?.5:1)}
A.start({
  title:'Turbo Lanes',music:'battle',howto:'Type GO to join the race · tap to boost your car',
  chatWords:['go','GO','go go'],cpuCount:8,
  powers:[['NITRO','x2 boost for 6s'],['ROCKET','big jump forward'],['OIL SLICK','the leader slows 5s'],['MEGA NITRO','rocket + nitro 12s']],
  bannerY:1560,legendY:1600,reset,
  onChat(u,text){if(/\bgo+\b|🏁|🚗/i.test(text)){const c=car(u);if(c&&state==='join'&&!u.cpu)A.banner(`🏁 ${u.name} is on lane ${c.lane+1}!`,c.col)}},
  onLike(u,n){const c=cars.get(u.id)||(state==='join'?car(u):null);boost(c,n*.9)},
  onPower(u,total,tier){const c=cars.get(u.id)||car(u);if(!c)return;
    if(tier===0){c.nitro=6;A.banner(`⚡ ${u.name}: NITRO!`,c.col)}
    else if(tier===1){c.x=Math.min(c.x+60,FINISH-40);A.banner(`⚡ ${u.name}: ROCKET!`,c.col)}
    else if(tier===2){const lead=[...cars.values()].filter(x=>x!==c).sort((a,b)=>b.x-a.x)[0];if(lead){lead.slow=5;A.banner(`⚡ ${u.name} dropped OIL on ${names.get(lead.id)}!`,'#ffd25d')}}
    else{c.x=Math.min(c.x+60,FINISH-40);c.nitro=12;A.banner(`⚡ ${u.name}: MEGA NITRO!`,c.col)}},
  update(dt){
    stT-=dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(cars.size>=2){state='count';stT=3}else stT=10}}
    else if(state==='count'){A.phase(1);if(stT<=0){state='race';A.sfx('power')}}
    else if(state==='race'){
      let lead=0;for(const c of cars.values()){c.nitro=Math.max(0,c.nitro-dt);c.slow=Math.max(0,c.slow-dt);c.x+=c.v*dt*(c.slow>0?.5:1)+dt*4;c.v*=Math.pow(.25,dt);lead=Math.max(lead,c.x);
        if(c.x>=FINISH&&!winner){winner=c;state='done';stT=8;if(!A.isCpu(c.id))wins.set(c.id,(wins.get(c.id)||0)+1);A.sfx('win')}}
      A.phase(lead>FINISH*.75?2:1);
    } else if(state==='done'){A.phase(0);if(stT<=0)reset()}
  },
  draw(c){
    A.bg('#1b1e27','#0b0c10');
    A.title('TURBO LANES',state==='join'?`JOIN NOW · starts in ${Math.ceil(stT)}`:state==='count'?`${Math.ceil(stT)}`:state==='race'?'GO GO GO!':'');
    A.howto();
    for(let i=0;i<LANES;i++){const y=TOP+i*LH;c.fillStyle=i%2?'#2a2e3a':'#252833';c.fillRect(0,y,W,LH);
      c.strokeStyle='#ffffff30';c.setLineDash([30,24]);c.lineWidth=4;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();c.setLineDash([])}
    for(let k=0;k<16;k++){c.fillStyle=k%2?'#fff':'#111';c.fillRect(START+FINISH-40+(k%2)*0,TOP+k*LH*LANES/16,30,LH*LANES/16)}
    for(const car of cars.values()){const x=START-100+car.x,y=TOP+car.lane*LH+LH/2;
      if(car.nitro>0){c.fillStyle='#ffb02e';c.beginPath();c.moveTo(x-60,y);c.lineTo(x-100-Math.random()*40,y-14);c.lineTo(x-100-Math.random()*40,y+14);c.fill()}
      c.fillStyle=car.col;A.rr(x-60,y-30,120,60,18);c.fill();c.fillStyle='#0008';A.rr(x-10,y-22,40,44,10);c.fill();
      c.fillStyle='#111';for(const [dx,dy] of [[-40,-34],[30,-34],[-40,26],[30,26]]){A.rr(x+dx,y+dy,24,10,4);c.fill()}
      if(car.slow>0)txt('🛢️',x,y-50,40);
      txt(names.get(car.id)||'',Math.max(x,140),y-44,26,'#fff')}
    if(!cars.size)txt('Type GO to grab a lane!',W/2,TOP+LH*4,50,'#fff');
    if(state==='done'&&winner){panel(80,820,W-160,240,'#000d');txt('WINNER!',W/2,890,70,'#ffd25d','center','Bungee',400);txt(names.get(winner.id)||'',W/2,980,60,winner.col)}
    A.board(wins,names,60,1390,W-120,'🏆 RACE WINS',3);
  }
});
