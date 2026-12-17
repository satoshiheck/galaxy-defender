// title: Bubble Pop
// about: Tap to pop bubbles together, chain combos
// tag: Co-op · Chill
// search: Bubble Pop is a relaxing co-op game for a TikTok LIVE stream. Bubbles float up and every tap from viewers pops one, building a crowd combo. Chatting POP pops a bubble with your name. Lightning power-ups release golden bubbles, a pop storm and a rainbow bubble. A cute bubble popping overlay.
// art: <rect width="100" height="100" fill="#1d6fa3"/><circle cx="30" cy="60" r="16" fill="#ffffff30" stroke="#fff" stroke-width="2"/><circle cx="64" cy="40" r="20" fill="#ff9ec430" stroke="#ff9ec4" stroke-width="2"/><circle cx="70" cy="78" r="10" fill="#ffd25d40" stroke="#ffd25d" stroke-width="2"/><circle cx="24" cy="26" r="8" fill="#5dffb030" stroke="#5dffb0" stroke-width="2"/><circle cx="58" cy="32" r="4" fill="#fff" opacity=".7"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const COLS=['#ffffff','#ff9ec4','#5dffb0','#5dd5ff','#ffd25d','#b07bff'];
let bubs,pops,combo,comboT,best,total,goal,lvl,storm=0,names=new Map(),popped=new Map();
function reset(){bubs=[];pops=[];combo=0;comboT=0;best=0;total=0;goal=150;lvl=1}
function spawn(kind){bubs.push({x:rand(80,W-80),y:H+80,r:kind==='gold'?90:kind==='rainbow'?150:rand(40,80),vy:rand(60,140),wob:rand(0,6),col:kind==='gold'?'#ffd25d':pick(COLS),kind})}
function pop(u,n=1){for(let k=0;k<n;k++){const b=bubs.filter(b=>b.y<H-100).sort((a,b)=>a.y-b.y)[Math.floor(rand(0,3))]||bubs[0];if(!b)return;
  bubs.splice(bubs.indexOf(b),1);const v=b.kind==='gold'?10:b.kind==='rainbow'?30:1;total+=v;combo++;comboT=2;best=Math.max(best,combo);
  if(u){names.set(u.id,u.name);popped.set(u.id,(popped.get(u.id)||0)+v)}pops.push({x:b.x,y:b.y,r:b.r,col:b.col,t:.4,name:u&&!u.cpu&&k===0?u.name:''});A.sfx('tick');
  if(b.kind==='rainbow')for(let i=0;i<12;i++)spawn('gold');
  if(total>=goal){lvl++;goal=Math.round(goal*1.6);A.sfx('win');A.banner(`LEVEL ${lvl}! The crowd popped ${total}!`,'#ffd25d')}}}
A.start({
  title:'Bubble Pop',music:'menu',howto:'Tap to pop bubbles · type POP to pop one with your name',
  chatWords:['pop','POP','pop pop'],
  powers:[['GOLDEN BUBBLE','worth 10 pops'],['5 GOLDEN','five golden bubbles'],['POP STORM','auto-pop for 15s'],['RAINBOW BUBBLE','worth 30 + gold shower']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){if(/pop|🫧|💥/i.test(text))pop(u)},
  onLike(u,n){pop(u,Math.min(n,10))},
  onPower(u,total2,tier){names.set(u.id,u.name);
    if(tier===0){spawn('gold');A.banner(`⚡ ${u.name}: GOLDEN BUBBLE!`,'#ffd25d')}
    else if(tier===1){for(let i=0;i<5;i++)spawn('gold');A.banner(`⚡ ${u.name}: 5 GOLDEN BUBBLES!`,'#ffd25d')}
    else if(tier===2){storm=15;A.banner(`⚡ ${u.name}: POP STORM!`,'#5dd5ff')}
    else{spawn('rainbow');A.banner(`⚡ ${u.name}: RAINBOW BUBBLE!`,'#ff9ec4')}},
  update(dt){
    if(bubs.length<40&&Math.random()<dt*6)spawn();
    for(const b of bubs){b.y-=b.vy*dt;b.wob+=dt*2}bubs=bubs.filter(b=>b.y>-200);
    for(const p of pops)p.t-=dt;pops=pops.filter(p=>p.t>0);
    comboT-=dt;if(comboT<=0)combo=0;
    if(storm>0){storm-=dt;if(Math.random()<dt*10)pop(null)}
    A.phase(storm>0||combo>40?2:combo>10?1:0)},
  draw(c){
    A.bg('#1d6fa3','#0a2a45');
    for(const b of bubs){const x=b.x+Math.sin(b.wob)*20;c.fillStyle=b.col+'30';c.strokeStyle=b.kind==='rainbow'?`hsl(${performance.now()/5%360},90%,65%)`:b.col;c.lineWidth=b.kind?10:5;
      c.beginPath();c.arc(x,b.y,b.r,0,7);c.fill();c.stroke();c.fillStyle='#ffffffaa';c.beginPath();c.arc(x-b.r*.35,b.y-b.r*.35,b.r*.15,0,7);c.fill()}
    for(const p of pops){c.strokeStyle=p.col;c.lineWidth=6;c.globalAlpha=p.t*2.5;c.beginPath();c.arc(p.x,p.y,p.r*(1.4-p.t),0,7);c.stroke();if(p.name)txt(p.name,p.x,p.y,26,'#fff')}c.globalAlpha=1;
    A.title('BUBBLE POP',`LEVEL ${lvl} · ${total} / ${goal}`);A.howto();
    if(combo>2)txt(`${combo} COMBO!`,W/2,400,combo>40?90:64,combo>40?'#ffd25d':'#fff','center','Bungee',400);
    if(storm>0)txt(`POP STORM ${Math.ceil(storm)}s`,W/2,480,36,'#5dd5ff');
    A.board(popped,names,200,1250,W-400,'🫧 TOP POPPERS',3);
  }
});
