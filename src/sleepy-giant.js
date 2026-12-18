// title: Sleepy Giant
// about: Make enough noise together to wake the snoring giant
// tag: Co-op
// search: Sleepy Giant is a noisy team game for a TikTok LIVE stream. A giant creature is snoring and the chat has to wake it up. Every tap and every BOO or WAKE UP in chat fills the noise meter, but it keeps drifting back to sleep. Whoever makes the noise that wakes it gets the alarm clock crown. Lightning power-ups bring drums, trumpets and air horns.
// art: <rect width="100" height="100" fill="#1a2a4a"/><ellipse cx="50" cy="70" rx="40" ry="24" fill="#7bdc3a"/><circle cx="34" cy="56" r="14" fill="#7bdc3a"/><path d="M26 56 L34 58 M38 56 L44 58" stroke="#1a3a1a" stroke-width="3"/><text x="60" y="34" font-size="18" fill="#fff" font-family="Bungee">Zz</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const NOISE=['📢','🥁','🎺','🔔','📯','💥','🗣️','🎸'];
let noise,state,stT,winner,count=0,notes=[],zz=[],loud=new Map(),wake=new Map(),names=new Map(),shakeT=0;
function reset(){noise=0;state='sleep';winner=null;notes=[]}
function boo(u,amt,cap){names.set(u.id,u.name);if(state!=='sleep')return;noise=Math.min(cap?95:100,noise+amt);if(!A.isCpu(u.id))loud.set(u.id,(loud.get(u.id)||0)+amt);
  notes.push({x:rand(80,W-80),y:rand(1250,1400),e:pick(NOISE),t:1.2,name:u.name});if(notes.length>24)notes.shift();
  if(noise>=100){state='awake';stT=8;winner=u;count++;shakeT=1.5;if(!A.isCpu(u.id))wake.set(u.id,(wake.get(u.id)||0)+1);A.sfx('big')}}
A.start({
  title:'Sleepy Giant',music:'space',howto:'Type BOO or WAKE UP, or tap · fill the meter to wake the giant!',
  chatWords:['boo','BOO','wake up','WAKE UP!'],cpuPace:.6,
  powers:[['DRUM','+6 noise'],['TRUMPET','+14 noise'],['AIR HORN','+30 noise'],['MARCHING BAND','+55 noise']],
  bannerY:1480,legendY:1640,reset,
  onChat(u,text){if(/boo|wake|hey|loud|📢|🔔/i.test(text))boo(u,1.6,false)},
  onLike(u,n){boo(u,Math.min(n,30)*.12,false)},
  onPower(u,total,tier){boo(u,[6,14,30,55][tier],true);A.banner(`⚡ ${u.name}: ${['DRUM','TRUMPET','AIR HORN','MARCHING BAND'][tier]}!`,'#ffd25d')},
  update(dt){for(const n of notes){n.t-=dt;n.y-=dt*80}notes=notes.filter(n=>n.t>0);shakeT=Math.max(0,shakeT-dt);
    if(state==='sleep'){noise=Math.max(0,noise-dt*(3+noise*.06));A.phase(noise>70?2:noise>30?1:0);
      if(Math.random()<dt*1.2)zz.push({x:330,y:900,t:2.5,s:rand(40,80)})}
    else{A.phase(2);stT-=dt;if(stT<=0)reset()}
    for(const z of zz){z.t-=dt;z.y-=dt*60;z.x+=dt*30}zz=zz.filter(z=>z.t>0)},
  draw(c){
    A.bg('#1a2a4a','#080d1a');A.title('SLEEPY GIANT',`woken up ${count} times`);A.howto();
    const sx=shakeT>0?rand(-14,14):0,sy=shakeT>0?rand(-10,10):0,awake=state==='awake',p=noise/100,cx=W/2+sx,cy=960+sy,breathe=Math.sin(performance.now()/700)*10;
    c.fillStyle='#0d1a10';c.beginPath();c.ellipse(W/2,1140,440,50,0,0,7);c.fill();
    // body
    c.fillStyle=awake?'#ff8c42':'#5aa845';c.beginPath();c.ellipse(cx+60,cy+60,340,170+breathe,0,0,7);c.fill();
    c.fillStyle=awake?'#ffb07a':'#7bdc3a';c.beginPath();c.ellipse(cx+60,cy+110,240,90,0,0,7);c.fill();
    for(let i=0;i<5;i++){c.fillStyle=awake?'#e06a22':'#3a8a2a';c.beginPath();c.moveTo(cx-80+i*90,cy-90-breathe+(i===2?-10:0));c.lineTo(cx-40+i*90,cy-170-breathe);c.lineTo(cx+0+i*90,cy-90-breathe);c.fill()}
    // head
    const hx=cx-260,hy=cy+20+(awake?-80:0);c.fillStyle=awake?'#ff8c42':'#5aa845';c.beginPath();c.ellipse(hx,hy,170,130,awake?-.2:0,0,7);c.fill();
    if(awake){c.fillStyle='#fff';for(const e of [[-60,-40],[30,-50]]){c.beginPath();c.arc(hx+e[0],hy+e[1],34,0,7);c.fill()}c.fillStyle='#111';for(const e of [[-60,-40],[30,-50]]){c.beginPath();c.arc(hx+e[0],hy+e[1],14,0,7);c.fill()}
      c.fillStyle='#5a0a1a';c.beginPath();c.ellipse(hx-20,hy+50,90,50,0,0,Math.PI);c.fill();c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.moveTo(hx-100+i*36,hy+50);c.lineTo(hx-84+i*36,hy+76);c.lineTo(hx-68+i*36,hy+50);c.fill()}
      txt('ROOOAAAR!',W/2,620,100,'#ff5d2d','center','Bungee',400)}
    else{c.strokeStyle='#1a3a1a';c.lineWidth=10;c.lineCap='round';const tw=p>.6?Math.sin(performance.now()/60)*6:0;
      for(const e of [[-60,-40],[30,-50]]){c.beginPath();c.arc(hx+e[0],hy+e[1]+tw,26,.2,Math.PI-.2);c.stroke()}
      c.beginPath();c.ellipse(hx-20,hy+50,30+breathe,14+breathe*.6,0,0,7);c.fillStyle='#1a3a1a';c.fill();
      for(const z of zz){c.globalAlpha=clamp(z.t/2.5,0,1);txt('Z',z.x,z.y-200,z.s,'#cfe3ff','center','Bungee',400);c.globalAlpha=1}}
    // noise meter
    panel(100,1190,W-200,70,'#0008');const g=c.createLinearGradient(110,0,W-110,0);g.addColorStop(0,'#2bd67b');g.addColorStop(.6,'#ffd25d');g.addColorStop(1,'#ff5d5d');
    c.fillStyle=g;A.rr(110,1200,(W-220)*(awake?1:p),50,25);c.fill();txt(awake?'AWAKE!':`NOISE ${Math.round(noise)}%`,W/2,1226,32,'#fff','center','Bungee',400);
    for(const n of notes){c.globalAlpha=clamp(n.t,0,1);txt(n.e,n.x,n.y,50,'#fff');c.globalAlpha=1}
    if(awake){panel(120,330,W-240,150,'#000c');txt(`⏰ ${winner.name} woke the giant!`,W/2,405,A.fit(`⏰ ${winner.name} woke the giant!`,W-280,46),'#ffd25d')}
    A.board(loud,names,90,1540,W/2-110,'📢 LOUDEST',3);A.board(wake,names,W/2+20,1540,W/2-110,'⏰ WAKE CROWNS',3);
  }
});
