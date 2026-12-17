// title: Ghost Hunt
// about: Ghosts peek from windows, type the window number to catch
// tag: Reaction
// search: Ghost Hunt is a spooky but cute reaction game for a TikTok LIVE stream. Little ghosts peek out of the numbered windows of a haunted house and viewers type the window number to catch them before they hide. Lightning power-ups light the house, slow the ghosts and give a ghost vacuum. A whack a mole style overlay.
// art: <rect width="100" height="100" fill="#1a0f2e"/><rect x="18" y="30" width="64" height="62" fill="#3a2a55"/><polygon points="12,32 50,8 88,32" fill="#2a1a40"/><rect x="26" y="42" width="16" height="16" fill="#ffd25d"/><rect x="58" y="42" width="16" height="16" fill="#0b0618"/><path d="M60 58 Q60 46 66 46 Q72 46 72 58 L70 55 L68 58 L66 55 L64 58 L62 55Z" fill="#fff"/><rect x="42" y="68" width="16" height="24" fill="#0b0618"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const NW=12,COLS=4,WX=150,WY=560,WS=200;
let ghosts,lights=0,slow=0,caughtN,escaped,round,names=new Map(),caught=new Map(),pops=[];
function reset(){ghosts=Array(NW).fill(null);caughtN=0;escaped=0;round=1}
function catchAt(i,u){const g=ghosts[i];if(!g)return;ghosts[i]=null;caughtN++;names.set(u.id,u.name);caught.set(u.id,(caught.get(u.id)||0)+(g.gold?5:1));pops.push({i,t:.8,name:u.cpu?'':u.name});A.sfx(g.gold?'power':'tick')}
A.start({
  title:'Ghost Hunt',music:'space',howto:'Type the window number to catch the ghost!',
  chatWords:()=>{const on=ghosts.map((g,i)=>g?i:-1).filter(i=>i>=0);return String((on.length&&Math.random()<.6?on[Math.floor(rand(0,on.length))]:Math.floor(rand(0,NW)))+1)},
  powers:[['FLASHLIGHT','catch 2 ghosts'],['LIGHTS ON','ghosts stay longer 15s'],['SLOW SPOOK','ghosts slow 15s'],['GHOST VACUUM','catch every ghost']],
  bannerY:1520,legendY:1640,reset,
  onChat(u,text){const n=parseInt(text.trim());if(n>=1&&n<=NW)catchAt(n-1,u)},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);const on=()=>ghosts.map((g,i)=>g?i:-1).filter(i=>i>=0);
    if(tier===0)on().slice(0,2).forEach(i=>catchAt(i,u));else if(tier===1)lights=15;else if(tier===2)slow=15;else on().forEach(i=>catchAt(i,u));
    A.banner(`⚡ ${u.name}: ${['FLASHLIGHT','LIGHTS ON','SLOW SPOOK','GHOST VACUUM'][tier]}!`,'#ffd25d')},
  update(dt){lights=Math.max(0,lights-dt);slow=Math.max(0,slow-dt);
    const rate=(.8+round*.15)*(slow>0?.5:1);
    if(Math.random()<dt*rate){const free=ghosts.map((g,i)=>g?-1:i).filter(i=>i>=0);if(free.length){const i=free[Math.floor(rand(0,free.length))];ghosts[i]={t:Math.max(1.6,4-round*.15)*(lights>0?1.8:1),gold:Math.random()<.1}}}
    for(let i=0;i<NW;i++){const g=ghosts[i];if(g){g.t-=dt*(slow>0?.5:1);if(g.t<=0){ghosts[i]=null;escaped++}}}
    for(const p of pops)p.t-=dt;pops=pops.filter(p=>p.t>0);
    if(caughtN>=round*25){round++;A.sfx('win');A.banner(`NIGHT ${round}! More ghosts!`,'#b07bff')}
    A.phase(ghosts.filter(Boolean).length>4?2:1)},
  draw(c){
    A.bg(lights>0?'#3a2a65':'#1a0f2e','#0b0618');A.title('GHOST HUNT',`NIGHT ${round} · CAUGHT ${caughtN} · ESCAPED ${escaped}`);A.howto();
    c.fillStyle='#fff8d8';c.beginPath();c.arc(W-140,380,60,0,7);c.fill();
    c.fillStyle='#2a1a40';c.beginPath();c.moveTo(80,WY-40);c.lineTo(W/2,WY-220);c.lineTo(W-80,WY-40);c.fill();
    c.fillStyle='#3a2a55';c.fillRect(110,WY-40,W-220,WS*3+120);
    for(let i=0;i<NW;i++){const x=WX+(i%COLS)*WS,y=WY+Math.floor(i/COLS)*WS,g=ghosts[i];
      c.fillStyle=lights>0?'#ffd25d':g?'#0b0618':'#ffd25d';c.globalAlpha=g||lights>0?1:.35;c.fillRect(x,y,160,160);c.globalAlpha=1;
      c.strokeStyle='#1a0f2e';c.lineWidth=8;c.strokeRect(x,y,160,160);
      if(g){const bob=Math.sin(performance.now()/150+i)*8;c.fillStyle=g.gold?'#ffd700':'#fff';c.beginPath();c.arc(x+80,y+70+bob,48,Math.PI,0);c.lineTo(x+128,y+140+bob);
        for(let k=0;k<4;k++)c.lineTo(x+128-k*24-12,y+(k%2?140:125)+bob);c.lineTo(x+32,y+140+bob);c.fill();
        c.fillStyle='#222';c.beginPath();c.arc(x+64,y+70+bob,8,0,7);c.arc(x+96,y+70+bob,8,0,7);c.fill()}
      txt(String(i+1),x+80,y+188,30,'#fff','center','Bungee',400)}
    for(const p of pops){const x=WX+(p.i%COLS)*WS+80,y=WY+Math.floor(p.i/COLS)*WS+40-(.8-p.t)*80;c.globalAlpha=p.t;txt(p.name?`👻 ${p.name}`:'👻',x,y,28,'#5dffb0');c.globalAlpha=1}
    A.board(caught,names,200,1300,W-400,'👻 GHOST HUNTERS',3);
  }
});
