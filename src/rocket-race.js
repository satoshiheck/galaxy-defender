// title: Rocket Race
// about: Team STAR vs team COMET race rockets to the moon
// tag: Team battle · Race
// search: Rocket Race is a two team race for a TikTok LIVE stream. Viewers type STAR or COMET to join a team, and taps fuel their team's rocket as both race up toward the moon. First to land wins the round. Lightning power-ups give a booster, a shield from space rocks and a warp, capped so no single boost wins alone. A space race overlay.
// art: <rect width="100" height="100" fill="#0b0b2a"/><circle cx="50" cy="12" r="9" fill="#eee"/><path d="M30 80 Q36 60 30 44 Q24 60 30 80Z" fill="#ffd25d"/><path d="M70 66 Q76 46 70 30 Q64 46 70 66Z" fill="#5dd5ff"/><polygon points="27,80 33,80 30,92" fill="#ff8c42"/><polygon points="67,66 73,66 70,78" fill="#ff8c42"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const T=[{n:'STAR',c:'#ffd25d',x:W/2-220,re:/\bstar\b|⭐/i},{n:'COMET',c:'#5dd5ff',x:W/2+220,re:/\bcomet\b|☄/i}];
let h,shield=[0,0],rocks=[],team=new Map(),names=new Map(),fuel=new Map(),wins=[0,0],over=0,stars=[];
function reset(){h=[0,0];rocks=[];over=0;stars=Array.from({length:80},()=>({x:rand(0,W),y:rand(0,H),z:rand(.3,1)}))}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const a=[...team.values()].filter(v=>v===0).length;team.set(u.id,a<=team.size-a?0:1)}return team.get(u.id)}
function up(s,n,u){if(over)return;n=Math.min(n,12);h[s]=Math.min(100,h[s]+n);if(u)fuel.set(u.id,(fuel.get(u.id)||0)+n);
  if(h[s]>=100){over=8;if(!A.warm())wins[s]++;A.sfx('win');A.banner(`${T[s].n} LANDS ON THE MOON!`,T[s].c)}}
A.start({
  title:'Rocket Race',music:'space',howto:'Type STAR or COMET to join · tap to fuel your rocket',
  chatWords:['star','comet'],
  powers:[['BOOSTER','your rocket +6%'],['ROCK SHIELD','no slowdowns 20s'],['WARP','your rocket +12%'],['HYPER DRIVE','+12% + shield']],
  bannerY:720,legendY:1640,reset,
  onChat(u,text){const i=T.findIndex(t=>t.re.test(text));if(i>=0){team.set(u.id,i);names.set(u.id,u.name);A.sfx('join')}},
  onLike(u,n){up(side(u),n*.06,u)},
  onPower(u,total,tier){const s=side(u);if(tier===0)up(s,6,u);else if(tier===1)shield[s]=20;else if(tier===2)up(s,12,u);else{up(s,12,u);shield[s]=20}
    A.banner(`⚡ ${u.name}: ${['BOOSTER','ROCK SHIELD','WARP','HYPER DRIVE'][tier]} for ${T[s].n}!`,T[s].c)},
  update(dt){shield=shield.map(x=>Math.max(0,x-dt));for(const s of stars){s.y+=dt*40*s.z;if(s.y>H)s.y=0}
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    if(A.warm()&&Math.random()<dt*3)up(Math.random()<.5?0:1,rand(.2,.8));
    if(Math.random()<dt*.5)rocks.push({s:Math.random()<.5?0:1,y:300,t:0});
    for(const r of rocks){r.t+=dt;const ry=1380-h[r.s]*8.6;r.y+=dt*500;if(!r.done&&r.y>ry-60){r.done=1;if(shield[r.s]<=0){h[r.s]=Math.max(0,h[r.s]-3);A.sfx('boom')}}}
    rocks=rocks.filter(r=>r.y<1700&&!r.done);A.phase(Math.max(...h)>75?2:1)},
  draw(c){
    A.bg('#0b0b2a','#1a1040');for(const s of stars){c.fillStyle=`rgba(255,255,255,${s.z})`;c.fillRect(s.x,s.y,3,3)}
    c.fillStyle='#eee';c.beginPath();c.arc(W/2,380,120,0,7);c.fill();c.fillStyle='#ccc';c.beginPath();c.arc(W/2-40,360,22,0,7);c.arc(W/2+30,410,16,0,7);c.fill();
    A.title('ROCKET RACE',`STAR ${wins[0]} - ${wins[1]} COMET`);A.howto();
    for(const s of [0,1]){const x=T[s].x,y=1380-h[s]*8.6;
      c.fillStyle='#ffffff15';c.fillRect(x-4,520,8,1000);
      c.fillStyle='#ff8c42';c.beginPath();c.moveTo(x-30,y+90);c.lineTo(x,y+150+rand(0,40));c.lineTo(x+30,y+90);c.fill();
      c.fillStyle=T[s].c;c.beginPath();c.moveTo(x,y-90);c.quadraticCurveTo(x+60,y,x+45,y+90);c.lineTo(x-45,y+90);c.quadraticCurveTo(x-60,y,x,y-90);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(x,y-10,20,0,7);c.fill();
      if(shield[s]>0){c.strokeStyle='#5dffb0';c.lineWidth=6;c.beginPath();c.arc(x,y,110,0,7);c.stroke()}
      txt(T[s].n,x,1560,48,T[s].c,'center','Bungee',400);txt(`${Math.floor(h[s])}%`,x,1620,40,'#fff','center','Bungee',400);
      txt(`${[...team.values()].filter(v=>v===s).length} crew`,x,1670,28,'#fff')}
    for(const r of rocks){c.fillStyle='#8a7a6a';c.beginPath();c.arc(T[r.s].x+30,r.y,28,0,7);c.fill()}
    if(over){const w=h[0]>=100?0:1;panel(80,800,W-160,200,'#000d');txt(`${T[w].n} WINS!`,W/2,900,90,T[w].c,'center','Bungee',400)}
    A.board(fuel,names,200,1790,W-400,'🚀 TOP FUEL',1);
  }
});
