// title: Crown Grab
// about: Type CROWN to steal it, hold it the longest
// tag: King of the hill
// search: Crown Grab is a king of the hill game for a TikTok LIVE stream. Viewers type CROWN to steal the crown, and whoever holds it earns a point every second. Taps from others charge up a steal. Lightning power-ups lock the crown, double points or force a steal. A crown stealing overlay.
// art: <rect width="100" height="100" fill="#4a2a00"/><polygon points="20,66 24,30 38,48 50,24 62,48 76,30 80,66" fill="#ffd25d" stroke="#b8860b" stroke-width="2"/><rect x="20" y="66" width="60" height="10" fill="#e6b800"/><circle cx="50" cy="48" r="4" fill="#ff5d8f"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let king=null,kingName='',held=new Map(),names=new Map(),lock=0,dbl=0,cool=0,t=0,stealFx=0,charge=new Map();
function steal(u,force){names.set(u.id,u.name);if(u.id===king)return;if(!force&&(lock>0||cool>0))return;king=u.id;kingName=u.name;cool=2;stealFx=1;A.sfx('power')}
A.start({
  title:'Crown Grab',music:'battle',howto:'Type CROWN to steal it · holder gets points every second',
  chatWords:['crown','CROWN','crown!'],cpuPace:1.5,
  powers:[['QUICK STEAL','steal the crown now'],['LOCK 10s','nobody can steal it'],['DOUBLE TIME','x2 points 30s while king'],['ROYAL LOCK','steal + lock 20s']],
  bannerY:1340,legendY:1620,reset(){},
  onChat(u,text){if(/crown|👑|steal/i.test(text))steal(u)},
  onLike(u,n){names.set(u.id,u.name);const c=(charge.get(u.id)||0)+n;if(c>=30){charge.set(u.id,0);steal(u)}else charge.set(u.id,c)},
  onPower(u,total,tier){
    if(tier===0){steal(u,true);A.banner(`⚡ ${u.name}: QUICK STEAL!`,'#ffd25d')}
    else if(tier===1){if(king===u.id){lock=10;A.banner(`⚡ ${u.name} LOCKED the crown!`,'#5dd5ff')}else{steal(u,true);lock=5;A.banner(`⚡ ${u.name} stole + locked!`,'#5dd5ff')}}
    else if(tier===2){steal(u,true);dbl=30;A.banner(`⚡ ${u.name}: DOUBLE TIME!`,'#ff8c42')}
    else{steal(u,true);lock=20;A.banner(`⚡ ${u.name}: ROYAL LOCK!`,'#ff5d8f')}},
  update(dt){t+=dt;lock=Math.max(0,lock-dt);dbl=Math.max(0,dbl-dt);cool=Math.max(0,cool-dt);stealFx=Math.max(0,stealFx-dt*2);
    if(king){held.set(king,(held.get(king)||0)+dt*(dbl>0?2:1))}A.phase(king?(lock>0||dbl>0?2:1):0)},
  draw(c){
    A.bg('#4a2a00','#140b00');A.title('CROWN GRAB',lock>0?`🔒 LOCKED ${Math.ceil(lock)}s`:dbl>0?`x2 POINTS ${Math.ceil(dbl)}s`:'');A.howto();
    const y=650+Math.sin(t*2)*14,s=1+stealFx*.4;
    c.save();c.translate(W/2,y);c.scale(s,s);c.fillStyle='#ffd25d';c.strokeStyle='#b8860b';c.lineWidth=10;
    c.beginPath();c.moveTo(-220,120);c.lineTo(-200,-120);c.lineTo(-100,0);c.lineTo(0,-170);c.lineTo(100,0);c.lineTo(200,-120);c.lineTo(220,120);c.closePath();c.fill();c.stroke();
    c.fillStyle='#e6b800';c.fillRect(-220,120,440,60);for(const [x,col] of [[-120,'#ff5d8f'],[0,'#3fa9ff'],[120,'#2bd67b']]){c.fillStyle=col;c.beginPath();c.arc(x,150,20,0,7);c.fill()}
    if(lock>0){c.strokeStyle='#5dd5ff';c.lineWidth=14;c.beginPath();c.arc(0,0,300,0,7);c.stroke()}
    c.restore();
    txt(king?kingName:'Nobody yet!',W/2,960,A.fit(king?kingName:'Nobody yet!',W-160,90),'#fff','center','Bungee',400);
    txt(king?'is the KING 👑':'Type CROWN to grab it!',W/2,1050,44,'#ffd25d');
    if(king)txt(`${Math.floor(held.get(king)||0)} points`,W/2,1110,36,'#5dffb0');
    A.board(held,names,200,1180,W-400,'👑 LONGEST REIGNS',5);
  }
});
