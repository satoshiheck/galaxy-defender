// title: Arm Wrestle
// about: Team LEFT vs team RIGHT, tap to win the arm wrestle
// tag: Team battle
// search: Arm Wrestle is a two team battle for a TikTok LIVE stream. Viewers type LEFT or RIGHT to join a side, and taps push the giant arms toward a win. Best of three rounds. Lightning power-ups give power, stamina or a comeback surge, capped so one boost never wins alone. An arm wrestling showdown overlay.
// art: <rect width="100" height="100" fill="#3a2410"/><rect x="0" y="62" width="100" height="38" fill="#6a4020"/><path d="M8 70 Q30 40 46 40" stroke="#ffb07a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M92 70 Q70 40 54 40" stroke="#c98a5a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="50" cy="38" r="9" fill="#e09a6a"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const S=[{n:'LEFT',c:'#3fa9ff',skin:'#ffc49a'},{n:'RIGHT',c:'#ff5d5d',skin:'#c98a5a'}];
let pos,shown,team=new Map(),names=new Map(),score=new Map(),rounds=[0,0],state,stT,stam=[0,0],surge=[0,0];
function reset(){pos=0;shown=0;state='ready';stT=4;rounds=[0,0]}
function newRound(){pos=0;state='ready';stT=3}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const l=[...team.values()].filter(v=>v===0).length,r=team.size-l;team.set(u.id,l<=r?0:1)}return team.get(u.id)}
function push(s,n,u){if(state!=='go')return;n=Math.min(n,14)*(surge[s]>0?2:1)*(stam[s]>0?1.3:1);pos=clamp(pos+(s===0?-n:n),-100,100);if(u)score.set(u.id,(score.get(u.id)||0)+n);
  if(Math.abs(pos)>=100){const w=pos<0?0:1;rounds[w]++;A.sfx('win');A.banner(`${S[w].n} takes the round!`,S[w].c);state=rounds[w]>=2?'match':'between';stT=rounds[w]>=2?8:4}}
A.start({
  title:'Arm Wrestle',music:'battle',howto:'Type LEFT or RIGHT to join · tap to push your arm',
  chatWords:['left','right'],
  powers:[['POWER PUSH','a strong push'],['STAMINA','taps x1.3 for 20s'],['SURGE','taps x2 for 10s'],['COMEBACK','big push + surge']],
  bannerY:1470,legendY:1640,reset,
  onChat(u,text){if(/\b(left|l)\b|⬅/i.test(text)){team.set(u.id,0);names.set(u.id,u.name)}else if(/\b(right|r)\b|➡/i.test(text)){team.set(u.id,1);names.set(u.id,u.name)}},
  onLike(u,n){push(side(u),n*.35,u);A.sfx('tick')},
  onPower(u,total,tier){const s=side(u);
    if(tier===0)push(s,8,u);else if(tier===1)stam[s]=20;else if(tier===2)surge[s]=10;else{push(s,14,u);surge[s]=10}
    A.banner(`⚡ ${u.name}: ${['POWER PUSH','STAMINA','SURGE','COMEBACK'][tier]} for ${S[s].n}!`,S[s].c)},
  update(dt){shown+=(pos-shown)*Math.min(1,dt*6);for(const i of [0,1]){stam[i]=Math.max(0,stam[i]-dt);surge[i]=Math.max(0,surge[i]-dt)}
    if(state!=='go'){stT-=dt;A.phase(0);if(stT<=0){if(state==='match')reset();else state='go'}}
    else A.phase(Math.abs(pos)>65?2:1);
    if(state==='go'&&A.warm()&&Math.random()<dt*3)push(Math.random()<.5?0:1,rand(1,4))},
  draw(c){
    A.bg('#3a2410','#140a04');A.title('ARM WRESTLE',`LEFT ${rounds[0]} - ${rounds[1]} RIGHT · best of 3`);A.howto();
    c.fillStyle='#6a4020';c.fillRect(0,1050,W,400);c.fillStyle='#4a2a10';c.fillRect(0,1050,W,30);
    const ang=shown/100*0.9,px=W/2,py=1050;
    c.save();c.translate(px,py);c.rotate(ang);
    c.lineCap='round';c.lineWidth=110;c.strokeStyle=S[0].skin;c.beginPath();c.moveTo(-420,40);c.quadraticCurveTo(-200,-30,-40,-300);c.stroke();
    c.strokeStyle=S[1].skin;c.beginPath();c.moveTo(420,40);c.quadraticCurveTo(200,-30,40,-300);c.stroke();
    c.fillStyle='#e09a6a';c.beginPath();c.arc(0,-320,90,0,7);c.fill();c.restore();
    for(const i of [0,1]){const x=i?W-60:60;const al=i?'right':'left';txt(S[i].n,x,400,52,S[i].c,al,'Bungee',400);
      txt(`${[...team.values()].filter(v=>v===i).length} players`,x,460,30,'#fff',al);
      if(surge[i]>0)txt(`SURGE ${Math.ceil(surge[i])}s`,x,510,28,'#ffd25d',al);else if(stam[i]>0)txt(`STAMINA ${Math.ceil(stam[i])}s`,x,510,28,'#5dffb0',al)}
    panel(60,560,W-120,60);c.fillStyle=S[0].c;A.rr(70,570,(W-140)*(50-shown/2)/100,40,20);c.fill();c.fillStyle=S[1].c;const rw=(W-140)*(50+shown/2)/100;A.rr(W-70-rw,570,rw,40,20);c.fill();
    if(state==='ready'||state==='between')txt(state==='ready'?'READY…':'NEXT ROUND',W/2,750,80,'#fff','center','Bungee',400);
    if(state==='match'){const w=rounds[0]>rounds[1]?0:1;panel(80,700,W-160,200,'#000d');txt(`${S[w].n} WINS!`,W/2,800,90,S[w].c,'center','Bungee',400)}
    A.board(score,names,200,1180,W-400,'💪 STRONGEST',3);
  }
});
