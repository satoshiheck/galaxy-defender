// title: Titan Raid
// about: Everyone attacks one giant boss together
// tag: Co-op · Boss
// search: Titan Raid is a co-op boss fight for a TikTok LIVE stream. Taps from viewers hit a giant titan, chatting ATTACK lands a strike, and lightning power-ups do critical hits, freeze the titan or call a meteor. Each titan has more health than the last. A raid boss battle overlay.
// art: <rect width="100" height="100" fill="#3a0d1e"/><circle cx="50" cy="52" r="30" fill="#7a2a4a"/><circle cx="40" cy="46" r="6" fill="#ffd25d"/><circle cx="60" cy="46" r="6" fill="#ffd25d"/><path d="M36 64 Q50 56 64 64" stroke="#ffd25d" stroke-width="3" fill="none"/><polygon points="28,26 36,10 42,28" fill="#ffd25d"/><polygon points="72,26 64,10 58,28" fill="#ffd25d"/><rect x="15" y="88" width="70" height="6" rx="3" fill="#000"/><rect x="15" y="88" width="40" height="6" rx="3" fill="#ff5d5d"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const BOSSES=[['STONE TITAN','#8a8f9e'],['LAVA TITAN','#ff6a2e'],['FROST TITAN','#7fdcff'],['SHADOW TITAN','#8a5cff'],['GOLD TITAN','#ffc93c']];
let lvl=0,hp,max,dmg=new Map(),names=new Map(),hits=[],shake=0,freeze=0,rage=0,dead=0,t=0;
function spawn(){max=Math.round(400*Math.pow(1.6,lvl));hp=max;dmg=new Map();dead=0}
function hit(u,n,big){
  if(dead)return;n*=freeze>0?1.5:1;hp-=n;names.set(u.id,u.name);dmg.set(u.id,(dmg.get(u.id)||0)+n);
  shake=Math.min(1,shake+(big?.6:.08));if(hits.length<40)hits.push({x:W/2+rand(-220,220),y:900+rand(-200,120),n:Math.round(n),t:1,big});
  A.sfx(big?'big':'boom');
  if(hp<=0){hp=0;dead=6;A.sfx('win');const m=A.topOf(dmg)[0];A.banner(`${BOSSES[lvl%5][0]} DEFEATED!${m?' MVP '+names.get(m[0]):''}`,'#ffd25d')}
}
A.start({
  title:'Titan Raid',music:'battle',howto:'Tap to hit the titan · type ATTACK for a strike',
  chatWords:['attack','ATTACK','attack!!'],
  powers:[['CRIT HIT','x10 damage hit'],['FREEZE','titan takes +50% for 10s'],['METEOR','huge damage'],['ORBITAL STRIKE','massive damage + freeze']],
  bannerY:1430,legendY:1620,reset:spawn,
  onChat(u,text){if(/attack|⚔|hit|smash/i.test(text))hit(u,8)},
  onLike(u,n){hit(u,n*1.2)},
  onPower(u,total,tier){
    if(tier===0){hit(u,40,true);A.banner(`⚡ ${u.name}: CRIT HIT!`,'#ffd25d')}
    else if(tier===1){freeze=10;hit(u,60,true);A.banner(`⚡ ${u.name} FROZE the titan!`,'#7fdcff')}
    else if(tier===2){hit(u,Math.min(max*.15,600),true);A.banner(`⚡ ${u.name} called a METEOR!`,'#ff8c42')}
    else{freeze=10;hit(u,Math.min(max*.3,2000),true);A.banner(`⚡ ${u.name}: ORBITAL STRIKE!`,'#ff5d8f')}},
  update(dt){
    t+=dt;shake=Math.max(0,shake-dt*2);freeze=Math.max(0,freeze-dt);
    for(const h of hits){h.y-=dt*120;h.t-=dt}hits=hits.filter(h=>h.t>0);
    if(dead){dead-=dt;A.phase(0);if(dead<=0){lvl++;spawn();A.banner(`A stronger titan appears!`,'#ff5d5d')}return}
    A.phase(hp<max*.25?2:1);
  },
  draw(c){
    const [bn,bc]=BOSSES[lvl%5];
    A.bg('#2a0a18','#0c0308');
    A.title('TITAN RAID',`LEVEL ${lvl+1}`);A.howto();
    // health bar
    panel(60,310,W-120,100);txt(bn,W/2,340,32,bc,'center','Bungee',400);
    c.fillStyle='#ffffff20';A.rr(90,365,W-180,30,15);c.fill();c.fillStyle=hp<max*.25?'#ff5d5d':'#5dffb0';A.rr(90,365,(W-180)*hp/max,30,15);c.fill();
    txt(`${Math.ceil(hp)} / ${max}`,W/2,380,22,'#fff');
    // titan
    c.save();c.translate(W/2+(Math.random()-.5)*shake*40,900+Math.sin(t*2)*12);
    const s=dead?Math.max(.01,dead/6):1;c.scale(s,s);
    c.fillStyle=freeze>0?'#bfefff':bc;c.beginPath();c.arc(0,0,280,0,7);c.fill();
    c.fillStyle='#0003';c.beginPath();c.arc(60,80,200,0,7);c.fill();
    c.fillStyle='#ffd25d';for(const sx of [-1,1]){c.beginPath();c.moveTo(sx*170,-200);c.lineTo(sx*240,-380);c.lineTo(sx*90,-250);c.fill()}
    c.fillStyle='#1a0610';for(const sx of [-1,1]){c.beginPath();c.ellipse(sx*95,-40,56,40,sx*.3,0,7);c.fill()}
    c.fillStyle=hp<max*.25?'#ff3b3b':'#ffd25d';for(const sx of [-1,1]){c.beginPath();c.arc(sx*95,-35,20,0,7);c.fill()}
    c.strokeStyle='#1a0610';c.lineWidth=18;c.beginPath();c.moveTo(-110,120);c.quadraticCurveTo(0,60,110,120);c.stroke();
    c.restore();
    for(const h of hits){c.globalAlpha=clamp(h.t,0,1);txt(`-${h.n}`,h.x,h.y,h.big?80:44,h.big?'#ffd25d':'#fff','center','Bungee',400)}c.globalAlpha=1;
    if(freeze>0)txt(`🧊 FROZEN ${Math.ceil(freeze)}s · +50% damage`,W/2,470,32,'#7fdcff');
    A.board(dmg,names,60,1260,W-120,'⚔️ TOP DAMAGE',3);
  }
});
