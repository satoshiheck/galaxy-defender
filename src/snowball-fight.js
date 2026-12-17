// title: Snowball Fight
// about: Team FROST vs team FLURRY, tap to throw snowballs
// tag: Team battle
// search: Snowball Fight is a two team battle for a TikTok LIVE stream. Viewers type FROST or FLURRY to join a fort, and taps throw snowballs that knock down the other team's snow fort. Lightning power-ups rebuild walls, throw a snow barrage and build a snowman guard. A winter snowball battle overlay.
// art: <rect width="100" height="100" fill="#cfe8ff"/><rect x="0" y="70" width="100" height="30" fill="#fff"/><rect x="6" y="54" width="26" height="18" fill="#3fa9ff"/><rect x="68" y="54" width="26" height="18" fill="#b07bff"/><circle cx="44" cy="40" r="5" fill="#fff" stroke="#9cc" /><circle cx="58" cy="32" r="5" fill="#fff" stroke="#9cc"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const T=[{n:'FROST',c:'#3fa9ff',re:/frost|❄|blue/i},{n:'FLURRY',c:'#b07bff',re:/flurry|☃|purple/i}];
let fort,balls,team=new Map(),names=new Map(),hits=new Map(),wins=[0,0],over,guard=[0,0];
function reset(){fort=[100,100];balls=[];over=0;guard=[0,0]}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const a=[...team.values()].filter(v=>v===0).length;team.set(u.id,a<=team.size-a?0:1)}return team.get(u.id)}
function throwBall(s,u,dmg=1){if(over||balls.length>80)return;balls.push({s,x:s?W-200:200,y:1150,t:0,dmg,by:u&&u.id});A.sfx('shoot')}
A.start({
  title:'Snowball Fight',music:'battle',howto:'Type FROST or FLURRY to join · tap to throw snowballs',
  chatWords:['frost','flurry'],
  powers:[['BARRAGE','throw 8 snowballs'],['REBUILD','your fort +20%'],['SNOWMAN GUARD','blocks hits 15s'],['AVALANCHE','big hit + rebuild']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){const i=T.findIndex(t=>t.re.test(text));if(i>=0){team.set(u.id,i);names.set(u.id,u.name);A.sfx('join')}},
  onLike(u,n){const s=side(u);for(let i=0;i<Math.min(3,Math.ceil(n/5));i++)throwBall(s,u)},
  onPower(u,total,tier){const s=side(u),o=1-s;
    if(tier===0)for(let i=0;i<8;i++)throwBall(s,u);else if(tier===1)fort[s]=Math.min(100,fort[s]+20);else if(tier===2)guard[s]=15;
    else{throwBall(s,u,12);fort[s]=Math.min(100,fort[s]+20)}
    A.banner(`⚡ ${u.name}: ${['BARRAGE','REBUILD','SNOWMAN GUARD','AVALANCHE'][tier]} for ${T[s].n}!`,T[s].c)},
  update(dt){guard=guard.map(g=>Math.max(0,g-dt));
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    for(const b of balls){b.t+=dt*1.4;if(b.t>=1&&!b.hit){b.hit=1;const o=1-b.s;if(guard[o]>0)continue;fort[o]=Math.max(0,fort[o]-1.2*b.dmg);if(b.by)hits.set(b.by,(hits.get(b.by)||0)+b.dmg);A.sfx('tick')}}
    balls=balls.filter(b=>b.t<1.2);
    if(A.warm()&&Math.random()<dt*4)throwBall(Math.random()<.5?0:1);
    for(const s of [0,1])if(fort[s]<=0&&!over){over=8;const w=1-s;if(!A.warm())wins[w]++;A.sfx('win');A.banner(`${T[w].n} WINS THE SNOWBALL FIGHT!`,T[w].c)}
    A.phase(Math.min(...fort)<30?2:1)},
  draw(c){
    A.bg('#9ccfff','#e8f4ff');A.title('SNOWBALL FIGHT',`FROST ${wins[0]} - ${wins[1]} FLURRY`);A.howto();
    c.fillStyle='#fff';c.fillRect(0,1250,W,700);
    for(const s of [0,1]){const x=s?W-260:60,h=300*fort[s]/100;c.fillStyle=T[s].c;A.rr(x,1250-h,200,h,20);c.fill();
      c.fillStyle='#ffffff55';for(let k=0;k<h;k+=50)c.fillRect(x,1250-h+k,200,6);
      if(guard[s]>0){c.fillStyle='#fff';c.beginPath();c.arc(x+100+(s?-180:180),1180,60,0,7);c.arc(x+100+(s?-180:180),1080,45,0,7);c.fill();c.fillStyle='#ff8c42';c.fillRect(x+100+(s?-200:180),1075,20,8)}
      txt(T[s].n,x+100,1300,44,T[s].c,'center','Bungee',400);txt(`${Math.ceil(fort[s])}%`,x+100,1360,40,'#333','center','Bungee',400);
      txt(`${[...team.values()].filter(v=>v===s).length} players`,x+100,1410,28,'#333')}
    for(const b of balls){const x0=b.s?W-200:200,x1=b.s?200:W-200,x=x0+(x1-x0)*Math.min(1,b.t),y=1150-Math.sin(Math.min(1,b.t)*Math.PI)*450;
      c.fillStyle='#fff';c.strokeStyle='#9cc';c.lineWidth=4;c.beginPath();c.arc(x,y,b.dmg>1?50:22,0,7);c.fill();c.stroke()}
    if(over){const w=fort[0]>0?0:1;panel(80,600,W-160,200,'#000c');txt(`${T[w].n} WINS!`,W/2,700,90,T[w].c,'center','Bungee',400)}
    A.board(hits,names,60,330,400,'❄️ TOP THROWERS',3);
  }
});
