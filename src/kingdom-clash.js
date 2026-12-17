// title: Kingdom Clash
// about: 4 castles, join one, tap to attack the others
// tag: Team battle
// search: Kingdom Clash is a four team castle battle for a TikTok LIVE stream. Viewers type FIRE, ICE, LEAF or STORM to join a kingdom, and taps launch attacks at the strongest rival castle. The last castle standing wins. Lightning power-ups repair walls, raise a magic shield and cast a meteor, capped so no single boost wins alone. A castle siege overlay.
// art: <rect width="100" height="100" fill="#2a3a5a"/><g><rect x="8" y="20" width="22" height="22" fill="#ff5d2e"/><rect x="70" y="20" width="22" height="22" fill="#5dd5ff"/><rect x="8" y="62" width="22" height="22" fill="#5dd65d"/><rect x="70" y="62" width="22" height="22" fill="#b07bff"/></g><circle cx="50" cy="50" r="6" fill="#ffd25d"/><path d="M30 31 L44 46 M70 31 L56 46" stroke="#ffd25d" stroke-width="2"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const K=[{n:'FIRE',c:'#ff5d2e',re:/\bfire\b|🔥/i,x:270,y:620},{n:'ICE',c:'#5dd5ff',re:/\bice\b|🧊|❄/i,x:W-270,y:620},{n:'LEAF',c:'#5dd65d',re:/\bleaf\b|🍃|🌿/i,x:270,y:1120},{n:'STORM',c:'#b07bff',re:/\bstorm\b|⚡|🌩/i,x:W-270,y:1120}];
let hp,shield,shots,team=new Map(),names=new Map(),dmg=new Map(),wins=[0,0,0,0],over=0;
function reset(){hp=[100,100,100,100];shield=[0,0,0,0];shots=[];over=0}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const c=[0,1,2,3].map(i=>[...team.values()].filter(v=>v===i).length);team.set(u.id,c.indexOf(Math.min(...c)))}return team.get(u.id)}
function target(s){const alive=[0,1,2,3].filter(i=>i!==s&&hp[i]>0);if(!alive.length)return -1;return alive.sort((a,b)=>hp[b]-hp[a])[0]}
function attack(s,u,power=1){if(over||hp[s]<=0||shots.length>80)return;const t=target(s);if(t<0)return;shots.push({s,t,p:0,power,by:u&&u.id})}
A.start({
  title:'Kingdom Clash',music:'battle',howto:'Type FIRE, ICE, LEAF or STORM · tap to attack!',
  chatWords:['fire','ice','leaf','storm'],
  powers:[['VOLLEY','5 attacks'],['REPAIR','your castle +15%'],['MAGIC SHIELD','blocks attacks 12s'],['METEOR','a big hit (max 12%) + repair']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){const i=K.findIndex(k=>k.re.test(text));if(i>=0){team.set(u.id,i);names.set(u.id,u.name);A.sfx('join')}},
  onLike(u,n){const s=side(u);for(let i=0;i<Math.min(3,Math.ceil(n/5));i++)attack(s,u)},
  onPower(u,total,tier){const s=side(u);if(hp[s]<=0)return;
    if(tier===0)for(let i=0;i<5;i++)attack(s,u);else if(tier===1)hp[s]=Math.min(100,hp[s]+15);else if(tier===2)shield[s]=12;else{attack(s,u,10);hp[s]=Math.min(100,hp[s]+15)}
    A.banner(`⚡ ${u.name}: ${['VOLLEY','REPAIR','MAGIC SHIELD','METEOR'][tier]} for ${K[s].n}!`,K[s].c)},
  update(dt){shield=shield.map(x=>Math.max(0,x-dt));
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    if(A.warm()&&Math.random()<dt*4)attack(Math.floor(rand(0,4)));
    for(const sh of shots){sh.p+=dt*1.5;if(sh.p>=1&&!sh.done){sh.done=1;if(hp[sh.t]>0&&shield[sh.t]<=0){const d=Math.min(12,1.1*sh.power);hp[sh.t]=Math.max(0,hp[sh.t]-d);if(sh.by)dmg.set(sh.by,(dmg.get(sh.by)||0)+d);A.sfx(sh.power>1?'big':'tick');
      if(hp[sh.t]<=0)A.banner(`${K[sh.t].n} has fallen!`,K[sh.t].c)}}}
    shots=shots.filter(s=>!s.done);
    const alive=[0,1,2,3].filter(i=>hp[i]>0);A.phase(alive.length<=2?2:1);
    if(alive.length===1){over=8;if(!A.warm())wins[alive[0]]++;A.sfx('win');A.banner(`${K[alive[0]].n} RULES THE LAND!`,K[alive[0]].c)}},
  draw(c){
    A.bg('#2a3a5a','#0e1424');A.title('KINGDOM CLASH',K.map((k,i)=>`${k.n} ${wins[i]}`).join(' · '));A.howto();
    for(let i=0;i<4;i++){const k=K[i],dead=hp[i]<=0,h=dead?60:220;c.globalAlpha=dead?.35:1;
      c.fillStyle=k.c;c.fillRect(k.x-140,k.y+120-h,280,h);for(let t=0;t<5;t++)c.fillRect(k.x-140+t*64,k.y+120-h-36,40,36);
      c.fillStyle='#0005';A.rr(k.x-30,k.y+40,60,80,30);c.fill();
      if(shield[i]>0){c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.arc(k.x,k.y,200,0,7);c.stroke()}
      txt(k.n,k.x,k.y+170,44,k.c,'center','Bungee',400);
      c.fillStyle='#0008';A.rr(k.x-130,k.y+205,260,26,13);c.fill();c.fillStyle=k.c;A.rr(k.x-130,k.y+205,260*hp[i]/100,26,13);c.fill();
      txt(`${Math.ceil(hp[i])}% · ${[...team.values()].filter(v=>v===i).length} players`,k.x,k.y+260,24,'#fff');c.globalAlpha=1}
    for(const s of shots){const a=K[s.s],b=K[s.t],x=a.x+(b.x-a.x)*s.p,y=a.y+(b.y-a.y)*s.p-Math.sin(s.p*Math.PI)*160;c.fillStyle=a.c;c.beginPath();c.arc(x,y,s.power>1?40:14,0,7);c.fill()}
    if(over){const w=[0,1,2,3].find(i=>hp[i]>0);panel(80,800,W-160,180,'#000d');txt(`${K[w].n} WINS!`,W/2,890,80,K[w].c,'center','Bungee',400)}
    A.board(dmg,names,200,1400,W-400,'⚔️ TOP ATTACKERS',2);
  }
});
