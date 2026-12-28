// title: Slime Escape
// about: You climb, viewers HELP or TROLL you while the slime rises
// tag: You vs Slime · Platformer
// search: Slime Escape is a platform jumping game that a streamer plays live with their viewers. The streamer runs and double jumps up an endless tower while green slime rises from below. Viewers pick team Help or team Troll in chat, tap to charge their team, and power-ups send bubbles, jetpacks, bombs, flipped controls or a giant King Slime. A rage climb game in the style of tower and obby games.
// art: <rect width="100" height="100" fill="#2b2a6e"/><circle cx="78" cy="18" r="9" fill="#ffe27a"/><rect x="10" y="60" width="34" height="8" rx="4" fill="#ff9d3d"/><rect x="54" y="42" width="34" height="8" rx="4" fill="#ff5fae"/><rect x="14" y="24" width="28" height="8" rx="4" fill="#5dd5ff"/><rect x="50" y="22" width="16" height="13" rx="5" fill="#ff4d4d"/><rect x="52" y="10" width="13" height="13" rx="4" fill="#ffd2b0"/><path d="M50 13 Q58 3 66 13 L71 14 L50 15Z" fill="#2f6dff"/><path d="M0 80 Q12 70 25 80 T50 80 T75 80 T100 80 V100 H0Z" fill="#54e04a"/><circle cx="36" cy="88" r="4" fill="#fff"/><circle cx="52" cy="88" r="4" fill="#fff"/><circle cx="37" cy="88" r="2" fill="#123"/><circle cx="53" cy="88" r="2" fill="#123"/>
//
// Controls: arrow keys or A/D to run, SPACE / W / up to jump (press again in the air to double jump), C changes the look.
// Phone: hold the left or right side to run, the hero hops alone, tap again in the air to double jump. Gamepads work too.
const A=Arcade,{W,H,rand,clamp,pick,txt,panel,rr}=A;
const GRAV=2700,JUMP=1190,DJUMP=1010,RUN=640,EYE=1050,GAP=800; // GAP: how far below you the slime likes to be
const ZONES=[['BACKYARD','#5cc3f5','#c8f0ff','#6cc04a'],['CANDY LAND','#ff8fc7','#ffe3f1','#ff5fae'],['ARCADE','#2a1466','#7a2bbf','#22d3ee'],['OUTER SPACE','#070418','#241155','#ffb02e'],['GLITCH WORLD','#06251c','#0c5a3f','#ff3d6e']];
const SKINS=[['#ff4d4d','#2f6dff'],['#22c55e','#ffb02e'],['#8b5cf6','#111827'],['#ffb02e','#ff3d8f']];
let mode='title',p,plats,coins,bombs,parts,buddies=[],trail,cam,slime,fx,genY,prevX,maxH,zone,money,hearts,queue=[],pend=[],pendT=0,shake,overT,bombT,ballT,time;
let best=0,skin=0;try{best=+localStorage.getItem('slimeBest')||0;skin=+localStorage.getItem('slimeSkin')||0}catch(e){}
const side=new Map(),names=new Map(),pts={help:new Map(),troll:new Map()},charge={help:0,troll:0},need={help:60,troll:60},lastTeam={help:-9,troll:-9}; // a full team bar fires at most every 6 seconds
const wrap=x=>((x%W)+W)%W, metres=()=>Math.max(0,Math.round(maxH/50));

// ---------- round ----------
function reset(){
  p={x:W/2,y:0,vx:0,vy:0,ground:true,jumps:2,coyote:0,buf:0,face:1,stun:0,inv:0,sq:0,bubble:1};
  plats=[{x:W/2,y:0,w:900,t:'solid',zone:0}];coins=[];bombs=[];parts=[];trail=[];queue=[];
  fx={flip:0,dark:0,freeze:0,king:0,jet:0,rocket:0};
  cam=-EYE;slime=520;genY=0;prevX=W/2;maxH=0;zone=0;money=0;hearts=3;shake=0;overT=0;bombT=0;ballT=0;time=0;
  need.help=need.troll=60;charge.help=charge.troll=0;lastTeam.help=lastTeam.troll=-9;
  while(genY>cam-400)gen();
}
function play(){reset();mode='play';A.sfx('join');A.banner('GO GO GO! CLIMB!','#ffd25d')}
function gen(){
  const h=-genY/50,hard=clamp(h/400,0,1);
  genY-=rand(150,175+hard*45);
  const z=Math.floor(-genY/50/100),newZone=z>Math.floor(h/100);
  if(newZone){plats.push({x:W/2,y:genY,w:760,t:'solid',zone:z});prevX=W/2;return}
  const x=clamp(prevX+(Math.random()<.5?-1:1)*rand(170,430),130,W-130),r=Math.random();
  const t=r<.09?'spring':r<.09+.1+hard*.15&&h>15?'crumble':r<.35+hard*.3&&h>30?'move':'solid';
  const w=t==='spring'?170:rand(210,270)-hard*70;
  plats.push({x:x===prevX?W-x:x,y:genY,w,t,vx:t==='move'?rand(110,190+hard*120)*(Math.random()<.5?-1:1):0,cr:0});
  if(Math.random()<.45)for(let i=-1;i<=1;i++)coins.push({x:x+i*56,y:genY-60});
  prevX=x;
}

// ---------- help and troll ----------
const HELP=[['😇 Bubble','blocks 1 hit'],['😇 Jetpack','fly 3s'],['😇 Freeze','slime stops 10s'],['😇 Rocket','blast off + ❤']];
const TROLL=['😈 Bombs','😈 Flip keys','😈 Lights out','😈 King Slime'];
function act(s,tier,name,n=1){
  const say=t=>A.banner(`⚡ ${name}: ${t}`,s==='help'?'#5dffb0':'#ff7a9c');
  if(s==='help'){
    if(tier===0){p.bubble=Math.min(3,p.bubble+Math.max(1,Math.min(3,n)));say('BUBBLE!')}
    else if(tier===1){fx.jet=Math.min(8,fx.jet+3);say('JETPACK!')}
    else if(tier===2){fx.freeze=Math.min(20,fx.freeze+10);p.bubble=3;A.sfx('freeze');say('SLIME FROZEN!')}
    else{fx.rocket=Math.min(8,fx.rocket+4.5);hearts=Math.min(5,hearts+1);shake=.5;say('ROCKET RIDE!')}
  }else{
    if(tier===0){bomb(name,Math.min(9,n));say(n>1?`${Math.min(9,n)} BOMBS!`:'BOMB!')}
    else if(tier===1){fx.flip=Math.min(12,fx.flip+6);say('KEYS FLIPPED!')}
    else if(tier===2){fx.dark=Math.min(16,fx.dark+9);bomb(name,6);say('LIGHTS OUT!')}
    else{fx.king=Math.min(25,fx.king+15);shake=.8;say('KING SLIME IS HERE!')}
  }
}
function bomb(name,n){for(let i=0;i<n&&queue.length<40;i++)queue.push(name)}
function pts_(s,u,n){if(!u.cpu)pts[s].set(u.id,(pts[s].get(u.id)||0)+n)}
function join(u,s,loud){
  names.set(u.id,u.name);const old=side.get(u.id);side.set(u.id,s);
  let b=buddies.find(b=>b.id===u.id);
  if(!old)pts_(s,u,1);
  if(!b){b={id:u.id,hue:[...String(u.id)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)};buddies.push(b);if(buddies.length>7)buddies.shift()}
  b.name=u.name;b.side=s;
  if(loud&&old!==s&&!u.cpu){A.sfx('join');A.banner(s==='help'?`😇 ${u.name} is on your side`:`😈 ${u.name} joined the trolls`,s==='help'?'#5dffb0':'#ff7a9c')}
}
// people who never picked get put on the smaller team
function auto(){let h=0,t=0;for(const s of side.values())s==='help'?h++:t++;return t<h?'troll':'help'}
function tap(u,n){
  if(!side.has(u.id))join(u,auto(),true);else if(!buddies.some(b=>b.id===u.id))join(u,side.get(u.id));
  const s=side.get(u.id);pts_(s,u,n*.1);
  if(mode!=='play')return;
  charge[s]+=n;
  if(charge[s]>=need[s]&&time-lastTeam[s]>6){charge[s]=0;lastTeam[s]=time;need[s]=Math.min(600,need[s]*1.3);
    if(s==='help'){if(Math.random()<.6)act('help',0,'TEAM HELP');else act('help',1,'TEAM HELP')}
    else if(Math.random()<.7)act('troll',0,'TEAM TROLL',3);else act('troll',1,'TEAM TROLL')}
}

// ---------- controls ----------
const key={l:0,r:0};let touch=false,padJ=false;const fingers=new Map();
function press(){if(mode==='play')p.buf=.13;else if(mode==='title'||overT>1.2)play()}
const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName||'');
addEventListener('keydown',e=>{
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')key.l=1;else if(k==='arrowright'||k==='d')key.r=1;
  else if(k===' '||k==='arrowup'||k==='w'){if(!e.repeat)press()}
  else if(k==='enter'){if(mode!=='play'&&!e.repeat)press()}
  else if(k==='c'){skin=(skin+1)%SKINS.length;try{localStorage.setItem('slimeSkin',skin)}catch(e){}}
  else return;
  e.preventDefault();
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')key.l=0;else if(k==='arrowright'||k==='d')key.r=0;
  else if((k===' '||k==='arrowup'||k==='w')&&p&&p.vy<-500&&p.cut){p.vy*=.55;p.cut=false}});
addEventListener('blur',()=>{key.l=key.r=0;fingers.clear()});
addEventListener('pointerdown',e=>{
  if(e.target.closest&&e.target.closest('button,input,#panel'))return;
  if(e.pointerType==='touch'){touch=true;fingers.set(e.pointerId,e.clientX<innerWidth/2?-1:1);if(mode!=='play'||!p.ground)press()}
  else if(mode!=='play')press()});
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>fingers.delete(e.pointerId));
// test buttons must not keep the keyboard, or SPACE would press them again
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)b.blur()});
document.head.insertAdjacentHTML('beforeend','<style>canvas{touch-action:none;user-select:none;-webkit-user-select:none}</style>');
function steer(){
  let d=key.r-key.l;for(const f of fingers.values())d=f;
  const g=navigator.getGamepads?[...navigator.getGamepads()].find(Boolean):null;
  if(g){const a=g.axes[0]||0;if(Math.abs(a)>.3)d=a;if(g.buttons[14]?.pressed)d=-1;if(g.buttons[15]?.pressed)d=1;
    const j=!!g.buttons[0]?.pressed;if(j&&!padJ)press();padJ=j}
  return clamp(d,-1,1)*(fx.flip>0?-1:1);
}

// ---------- update ----------
function puff(x,y,n,col,v=300){for(let i=0;i<n&&parts.length<220;i++)parts.push({x,y,vx:rand(-v,v),vy:rand(-v,v*.4),t:rand(.3,.8),col,s:rand(7,16)})}
function hurt(b){
  if(p.inv>0||fx.rocket>0||fx.jet>0)return;
  if(p.bubble>0){p.bubble--;p.inv=.8;A.sfx('join');puff(p.x,p.y-50,14,'#9be8ff');return}
  p.stun=.45;p.inv=1.3;p.vx=(p.x<b.x?-1:1)*650;p.vy=Math.max(p.vy,200);shake=.35;money=Math.max(0,money-5);A.sfx('boom');
}
function step(dt){
  const d=steer();time+=dt;
  for(const k in fx)fx[k]=Math.max(0,fx[k]-dt);
  for(const k of ['stun','inv','buf','coyote'])p[k]=Math.max(0,p[k]-dt);
  p.sq*=Math.pow(.0008,dt);
  // hero
  if(p.stun<=0){p.vx+=(d*RUN-p.vx)*Math.min(1,dt*(p.ground?16:9));if(Math.abs(d)>.1)p.face=d>0?1:-1}
  const fly=fx.rocket>0?-1500:fx.jet>0?-820:0;
  if(touch&&p.ground)p.buf=.1;
  if(p.buf>0&&!fly&&p.stun<=0){
    if(p.ground||p.coyote>0){p.vy=-JUMP;p.jumps=1;p.buf=0;p.coyote=0;p.cut=!touch;p.sq=-.28;puff(p.x,p.y,5,'#ffffffaa',160);A.sfx('click')}
    else if(p.jumps>0){p.vy=-DJUMP;p.jumps=0;p.buf=0;p.cut=!touch;p.sq=-.28;p.spin=1;puff(p.x,p.y,8,'#fff6a8',220);A.sfx('click')}
  }
  p.spin=Math.max(0,(p.spin||0)-dt*2.6);
  if(fly){p.vy+=(fly-p.vy)*Math.min(1,dt*8);p.jumps=1;if(Math.random()<dt*40)puff(p.x,p.y,1,fx.rocket>0?'#ffb02e':'#fff',140)}
  else p.vy=Math.min(1500,p.vy+GRAV*dt);
  const oy=p.y;p.x=wrap(p.x+p.vx*dt);p.y+=p.vy*dt;
  const was=p.ground;p.ground=false;
  for(const q of plats){
    if(q.t==='move'){q.x+=q.vx*dt;if(q.x<q.w/2||q.x>W-q.w/2){q.vx*=-1;q.x=clamp(q.x,q.w/2,W-q.w/2)}}
    if(q.cr>0){q.cr+=dt;if(q.cr>.55){q.y+=900*dt;continue}}
    if(p.vy>=0&&oy<=q.y+2&&p.y>=q.y&&Math.abs(p.x-q.x)<q.w/2+26){
      p.y=q.y;
      if(q.t==='spring'){p.vy=-1950;p.jumps=1;p.cut=false;p.sq=-.4;q.pop=1;A.sfx('power');break}
      if(!was)p.sq=Math.min(.35,p.vy/3000);
      p.vy=0;p.ground=true;p.jumps=2;p.coyote=.1;
      if(q.t==='move')p.x=wrap(p.x+q.vx*dt);
      if(q.t==='crumble'&&!q.cr)q.cr=.01;
      break;
    }
  }
  if(was&&!p.ground&&p.vy>0)p.jumps=Math.max(p.jumps,1);
  maxH=Math.max(maxH,-p.y);
  // coins: every 25 is a new heart
  coins=coins.filter(c=>{if(Math.abs(c.x-p.x)<62&&Math.abs(c.y-(p.y-50))<80){money++;A.sfx('tick');if(money%25===0){hearts=Math.min(5,hearts+1);A.sfx('win');A.banner('25 COINS = EXTRA ❤','#ffd25d')}return false}return c.y<slime+80});
  // zones
  const z=Math.floor(metres()/100);
  if(z>zone){zone=z;A.sfx('win');A.banner(`${metres()}m · ${ZONES[z%ZONES.length][0]}!`,'#ffd25d')}
  // bombs and slime balls
  bombT-=dt;if(queue.length&&bombT<=0){bombT=.42;bombs.push({x:clamp(p.x+rand(-260,260),60,W-60),y:cam+250,vx:0,vy:430,name:queue.shift()})}
  if(fx.king>0){ballT-=dt;if(ballT<=0){ballT=1.15;const dx=clamp(p.x-W/2,-350,350);bombs.push({x:W/2+dx*.3,y:slime,vx:dx*.6+rand(-120,120),vy:-1750,ball:true})}}
  bombs=bombs.filter(b=>{
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.ball?1900:260)*dt;
    if(Math.hypot(b.x-p.x,b.y-(p.y-50))<74){puff(b.x,b.y,18,b.ball?'#54e04a':'#ff9d3d',420);hurt(b);return false}
    return b.y<slime+60});
  // slime: speeds up with height, hurries if you leave it far behind
  const far=slime-p.y,calm=Math.min(230,55+metres()*.38);
  if(fx.freeze<=0&&!fly)slime-=dt*(far>GAP?Math.max(calm,(far-GAP)*2.2):calm*(fx.king>0?1.45:1));
  if(p.y>slime-6){
    hearts--;shake=.6;puff(p.x,slime,34,'#54e04a',560);A.sfx('big');
    if(hearts<=0)return end();
    p.y=slime-10;p.vy=-2150;p.vx=0;p.jumps=2;p.inv=2.5;p.stun=0;p.cut=false;slime+=280;
    A.banner(hearts===1?'LAST ❤! DON\'T FALL!':'SLIMED! -1 ❤','#8dff7a');
  }
  while(genY>Math.min(cam,p.y-EYE)-400)gen();
  plats=plats.filter(q=>q.y<slime+120);
  for(const q of plats)if(q.pop)q.pop=Math.max(0,q.pop-dt*4);
  trail.unshift({x:p.x,y:p.y,t:time});while(trail.length&&time-trail[trail.length-1].t>1.6)trail.pop();
  A.phase(far<330||fx.king>0?2:metres()>40?1:0);
}
function end(){
  mode='over';overT=0;A.phase(0);A.sfx('lose');
  const m=metres();p.record=m>best;if(p.record){best=m;try{localStorage.setItem('slimeBest',best)}catch(e){}}
}
function update(dt){
  shake=Math.max(0,shake-dt);
  if(mode==='play'){
    pendT-=dt;if(pend.length&&pendT<=0){pendT=1.6;act(...pend.shift())}
    const n=Math.ceil(dt/.017);for(let i=0;i<n&&mode==='play';i++)step(dt/n);
  }else{overT+=dt;steer()}
  cam+=(p.y-EYE-cam)*Math.min(1,dt*(fx.rocket>0?14:8));
  for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=700*dt;q.t-=dt}parts=parts.filter(q=>q.t>0);
}

// ---------- draw ----------
function hero(c,x,y,s,o={}){ // little kid: feet at x,y
  const [shirt,cap]=o.cols||SKINS[skin],sq=o.sq||0,run=o.run||0;
  c.save();c.translate(x,y);c.scale(s*(1+sq)*(o.face||1),s*(1-sq));
  if(o.spin){c.translate(0,-50);c.rotate(o.spin*Math.PI*2);c.translate(0,50)}
  c.lineWidth=5;c.strokeStyle='#1a1330';c.lineJoin='round';
  const leg=Math.sin(run)*12;
  c.fillStyle='#33408f';rr(-20+leg*.6,-24,17,24,6);c.fill();c.stroke();rr(3-leg*.6,-24,17,24,6);c.fill();c.stroke();
  c.fillStyle=shirt;rr(-27,-62,54,44,14);c.fill();c.stroke();
  c.fillStyle='#ffd2b0';const up=o.air?-24:0;rr(-38,-54+up,15,28,7);c.fill();c.stroke();rr(23,-54+up,15,28,7);c.fill();c.stroke();
  rr(-29,-112,58,54,20);c.fill();c.stroke();
  c.fillStyle='#1a1330';
  if(o.hurt){c.lineWidth=4;for(const ex of [2,20]){c.beginPath();c.moveTo(ex-5,-92);c.lineTo(ex+5,-82);c.moveTo(ex+5,-92);c.lineTo(ex-5,-82);c.stroke()}}
  else{c.beginPath();c.arc(3,-86,5.5,0,7);c.arc(20,-86,5.5,0,7);c.fill()}
  c.lineWidth=4;c.beginPath();if(o.scared){c.arc(12,-70,6,0,7);c.fill()}else{c.arc(12,-75,7,.2,2.9);c.stroke()}
  c.lineWidth=5;c.fillStyle=cap;c.beginPath();c.moveTo(-31,-96);c.quadraticCurveTo(-28,-130,2,-130);c.quadraticCurveTo(31,-128,31,-97);c.closePath();c.fill();c.stroke();
  rr(-52,-103,28,11,5);c.fill();c.stroke(); // backwards cap
  c.restore();
}
function buddy(c,b,x,y){
  const t=performance.now()/180+b.hue,hy=y-26-Math.abs(Math.sin(t))*12;
  c.fillStyle=`hsl(${((b.hue%360)+360)%360} 80% 62%)`;c.strokeStyle='#1a1330';c.lineWidth=5;
  c.beginPath();c.arc(x,hy,25,0,7);c.fill();c.stroke();
  c.fillStyle='#fff';c.beginPath();c.arc(x-8,hy-4,7,0,7);c.arc(x+9,hy-4,7,0,7);c.fill();c.fillStyle='#1a1330';c.beginPath();c.arc(x-7,hy-4,3,0,7);c.arc(x+10,hy-4,3,0,7);c.fill();
  if(b.side==='troll'){c.fillStyle='#ff3d5e';c.beginPath();c.moveTo(x-20,hy-16);c.lineTo(x-21,hy-38);c.lineTo(x-6,hy-24);c.moveTo(x+20,hy-16);c.lineTo(x+21,hy-38);c.lineTo(x+6,hy-24);c.fill()}
  else{c.strokeStyle='#ffe27a';c.beginPath();c.ellipse(x,hy-36,17,6,0,0,7);c.stroke()}
  txt(b.name,x,hy+40,21,'#fff','center','Rubik',700);
}
function scene(c){
  const z=ZONES[zone%ZONES.length],now=performance.now();
  A.bg(z[1],z[2]);
  // far away shapes, slow scroll
  const zi=zone%ZONES.length;
  for(let i=0;i<14;i++){
    const sp=.12+(i%3)*.08,x=(i*331+120)%W,y=((i*277-cam*sp)%2100+2100)%2100-90;
    if(zi===0){c.fillStyle='#ffffffb0';c.beginPath();c.arc(x,y,44,0,7);c.arc(x+48,y+8,34,0,7);c.arc(x-46,y+10,32,0,7);c.fill()}
    else if(zi===1){c.fillStyle=i%2?'#ffffff90':'#ff5fae50';c.beginPath();c.arc(x,y,38,0,7);c.fill();c.fillRect(x-4,y+38,8,80)}
    else if(zi===2){c.strokeStyle=i%2?'#22d3ee60':'#ff3d8f60';c.lineWidth=8;c.strokeRect(x-40,y-40,80,80)}
    else if(zi===3){c.fillStyle='#fff';for(let k=0;k<4;k++)c.fillRect((x+k*173)%W,(y+k*97)%H,6,6);if(i%5===0){c.fillStyle='#8b5cf680';c.beginPath();c.arc(x,y,60,0,7);c.fill()}}
    else{c.fillStyle=i%2?'#5dffb040':'#ff3d6e40';c.fillRect(x-110,y,220,18+i%4*12)}
  }
  c.save();if(shake>0)c.translate(rand(-1,1)*shake*30,rand(-1,1)*shake*30);
  c.translate(0,-cam);
  // platforms
  for(const q of plats){
    if(q.y<cam-60||q.y>cam+H+60)continue;
    const x=q.x-q.w/2+(q.cr>0&&q.cr<.55?rand(-5,5):0),pz=ZONES[Math.floor(-q.y/5000)%ZONES.length]||ZONES[0];
    const col=q.t==='crumble'?'#c8a27a':q.t==='move'?'#ffd25d':q.t==='spring'?'#ff5fae':pz[3];
    c.fillStyle='#1a1330';rr(x-5,q.y-5,q.w+10,44,18);c.fill();
    c.fillStyle=col;rr(x,q.y,q.w,34,14);c.fill();c.fillStyle='#ffffff66';rr(x+10,q.y+5,q.w-20,8,4);c.fill();
    if(q.t==='crumble'){c.strokeStyle='#5a3d22';c.lineWidth=4;c.beginPath();c.moveTo(x+q.w*.3,q.y);c.lineTo(x+q.w*.38,q.y+18);c.lineTo(x+q.w*.32,q.y+34);c.moveTo(x+q.w*.7,q.y);c.lineTo(x+q.w*.62,q.y+20);c.lineTo(x+q.w*.7,q.y+34);c.stroke()}
    if(q.t==='move')txt('◀ ▶',q.x,q.y+19,24,'#1a1330');
    if(q.t==='spring'){const h=18+(q.pop||0)*34;c.strokeStyle='#e5e7eb';c.lineWidth=8;c.beginPath();for(let i=0;i<=4;i++)c.lineTo(q.x+(i%2?26:-26),q.y-h*i/4);c.stroke();c.fillStyle='#ff3d5e';rr(q.x-46,q.y-h-12,92,16,8);c.fill()}
    if(q.zone)txt(`${q.zone*100}m · ${ZONES[q.zone%ZONES.length][0]}`,q.x,q.y+72,38,'#ffd25d','center','Bungee',400);
  }
  if(best>5&&-best*50>cam&&-best*50<cam+H){c.setLineDash([26,18]);c.strokeStyle='#ffd25d';c.lineWidth=6;c.beginPath();c.moveTo(0,-best*50);c.lineTo(W,-best*50);c.stroke();c.setLineDash([]);txt(`YOUR BEST ${best}m`,W-24,-best*50-28,30,'#ffd25d','right')}
  const wob=Math.abs(Math.cos(now/220));
  for(const o of coins){if(o.y<cam-40||o.y>cam+H)continue;c.fillStyle='#b97a00';c.beginPath();c.ellipse(o.x,o.y,20*wob+4,21,0,0,7);c.fill();c.fillStyle='#ffd83d';c.beginPath();c.ellipse(o.x,o.y,14*wob+3,15,0,0,7);c.fill()}
  // buddies follow your path
  if(mode==='play')buddies.forEach((b,i)=>{const at=trail[Math.min(trail.length-1,Math.floor((buddies.length-i)*trail.length/(buddies.length+1)))];if(at)buddy(c,b,at.x,at.y)});
  // hero
  if(!(p.inv>0&&p.stun<=0&&Math.floor(now/70)%2)){
    if(fx.jet>0||fx.rocket>0){const r=fx.rocket>0,l=r?150:90;c.fillStyle='#ff5d1e';c.beginPath();c.moveTo(p.x-26,p.y-10);c.lineTo(p.x,p.y+l*rand(.8,1.2));c.lineTo(p.x+26,p.y-10);c.fill();c.fillStyle='#ffe27a';c.beginPath();c.moveTo(p.x-13,p.y-10);c.lineTo(p.x,p.y+l*.6);c.lineTo(p.x+13,p.y-10);c.fill();
      if(r){c.fillStyle='#e5e7eb';c.strokeStyle='#1a1330';c.lineWidth=6;c.beginPath();c.moveTo(p.x-52,p.y);c.lineTo(p.x-52,p.y-60);c.lineTo(p.x+52,p.y-60);c.lineTo(p.x+52,p.y);c.lineTo(p.x+80,p.y+26);c.lineTo(p.x-80,p.y+26);c.closePath();c.fill();c.stroke()}
      else{c.fillStyle='#9ca3af';rr(p.x-36,p.y-66,72,50,12);c.fill()}}
    hero(c,p.x,p.y,1.12,{sq:p.sq,face:p.face,run:p.ground&&Math.abs(p.vx)>60?now/55:0,air:!p.ground,hurt:p.stun>0,scared:slime-p.y<330,spin:p.spin});
  }
  for(let i=0;i<p.bubble;i++){c.strokeStyle=['#9be8ff','#c9b8ff','#fff6a8'][i];c.lineWidth=6;c.beginPath();c.arc(p.x,p.y-66,92+i*11,0,7);c.stroke()}
  for(const b of bombs){
    if(b.ball){c.fillStyle='#54e04a';c.strokeStyle='#14591a';c.lineWidth=6;c.beginPath();c.arc(b.x,b.y,34,0,7);c.fill();c.stroke()}
    else{c.fillStyle='#1b1b2b';c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(b.x,b.y,36,0,7);c.fill();c.stroke();c.fillStyle=Math.floor(now/90)%2?'#ffd25d':'#ff3d5e';c.beginPath();c.arc(b.x+22,b.y-36,11,0,7);c.fill();txt(b.name,b.x,b.y+58,25,'#ff9db1')}}
  for(const q of parts){c.globalAlpha=clamp(q.t*2,0,1);c.fillStyle=q.col;c.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}c.globalAlpha=1;
  // slime
  const ice=fx.freeze>0,wv=x=>slime+Math.sin(x/90+(ice?0:now/260))*16;
  c.fillStyle=ice?'#8fd8ff':'#54e04a';c.beginPath();c.moveTo(-40,cam+H+60);for(let x=-40;x<=W+40;x+=40)c.lineTo(x,wv(x));c.lineTo(W+40,cam+H+60);c.fill();
  c.strokeStyle=ice?'#e6f8ff':'#c4ff8a';c.lineWidth=14;c.beginPath();for(let x=-40;x<=W+40;x+=40)c.lineTo(x,wv(x)+8);c.stroke();
  const k=fx.king>0,fs=k?2.1:1,fyy=slime+(k?-40:90),look=clamp((p.x-W/2)/40,-12,12);
  if(k){c.fillStyle='#54e04a';c.beginPath();c.ellipse(W/2,slime+40,330,210,0,Math.PI,0);c.fill();c.fillStyle='#ffd25d';c.strokeStyle='#1a1330';c.lineWidth=8;c.beginPath();c.moveTo(W/2-120,slime-150);c.lineTo(W/2-140,slime-270);c.lineTo(W/2-62,slime-210);c.lineTo(W/2,slime-300);c.lineTo(W/2+62,slime-210);c.lineTo(W/2+140,slime-270);c.lineTo(W/2+120,slime-150);c.closePath();c.fill();c.stroke()}
  for(const s of [-1,1]){c.fillStyle='#fff';c.beginPath();c.arc(W/2+s*60*fs,fyy,34*fs,0,7);c.fill();c.fillStyle='#0c2b10';c.beginPath();c.arc(W/2+s*60*fs+look*fs,fyy-8*fs,15*fs,0,7);c.fill()}
  c.fillStyle='#0c2b10';c.beginPath();c.ellipse(W/2,fyy+62*fs,44*fs,(ice?5:22+Math.sin(now/200)*8)*fs,0,0,7);c.fill();
  c.restore();
  // lights out: only a circle around you stays lit
  if(fx.dark>0){const x=p.x,y=p.y-cam-50,g=c.createRadialGradient(x,y,170,x,y,430);g.addColorStop(0,'#0000');g.addColorStop(1,`rgba(4,2,14,${.95*clamp(fx.dark*2,0,1)})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
}
function hud(){
  const c=A.ctx;
  panel(30,70,W-60,120,'#120a2ecc');
  txt(`${metres()}m`,W/2,132,76,'#ffd25d','center','Bungee',400);
  txt(hearts>0?'❤'.repeat(hearts):'💀',60,130,46,'#ff4d6d','left');txt(`${money} coins`,W-60,112,34,'#ffe27a','right');txt(`best ${best}m`,W-60,154,28,'#fff','right','Rubik',700);
  // team charge bars
  const bar=(x,s,label,col)=>{panel(x,204,500,64,'#120a2ecc');const f=clamp(charge[s]/need[s],0,1);if(f>.02){c.fillStyle=col;rr(x+8,212,484*f,48,20);c.fill()}txt(label,x+250,237,28,'#fff')};
  bar(30,'help','😇 type HELP + tap','#16a46a');bar(W-530,'troll','😈 type TROLL + tap','#d6305a');
  if(A.topOf(pts.help).length)A.board(pts.help,names,30,284,330,'😇 TOP HELP',3,'#5dffb0');
  if(A.topOf(pts.troll).length)A.board(pts.troll,names,W-360,284,330,'😈 TOP TROLLS',3,'#ff9db1');
  // running effects
  const on=[[fx.king,'👑 KING SLIME','#ff7a9c'],[fx.flip,'🔄 KEYS FLIPPED','#ff7a9c'],[fx.dark,'🌑 LIGHTS OUT','#ff7a9c'],[fx.freeze,'🧊 FROZEN','#9be8ff'],[fx.rocket||fx.jet,fx.rocket?'🚀 ROCKET':'🎒 JETPACK','#5dffb0']].filter(e=>e[0]>0);
  if(mode==='play')on.forEach(([t,n,col],i)=>txt(`${n} ${Math.ceil(t)}s`,W/2,316+i*50,36,col));
}
function card(y,h){panel(70,y,W-140,h,'#120a2ef2')}
function draw(c){
  scene(c);hud();
  if(mode==='title'){
    card(560,600);txt('SLIME ESCAPE',W/2,660,92,'#8dff7a','center','Bungee',400);
    txt('Climb the tower. Don\'t get slimed!',W/2,750,40,'#fff');
    txt('Chat decides if you live 😇 or suffer 😈',W/2,810,36,'#ffd25d');
    txt(touch?'Hold left / right to run · tap in air = double jump':'◀ ▶ run    SPACE jump    SPACE again = double jump',W/2,910,34,'#fff','center','Rubik',700);
    if(Math.floor(performance.now()/500)%2)txt(touch?'TAP TO START':'PRESS SPACE TO START',W/2,1050,58,'#5dffb0','center','Bungee',400);
  }
  if(mode==='over'){
    const mvp=A.topOf(pts.help)[0],bad=A.topOf(pts.troll)[0];
    card(560,620);txt('YOU GOT SLIMED!',W/2,650,80,'#8dff7a','center','Bungee',400);
    txt(`${metres()}m`,W/2,770,120,'#ffd25d','center','Bungee',400);
    txt(p.record?'NEW RECORD!':`best ${best}m`,W/2,864,42,p.record?'#ff5fae':'#fff');
    if(mvp)txt(`😇 Best helper: ${names.get(mvp[0])}`,W/2,940,38,'#5dffb0');
    if(bad)txt(`😈 Biggest troll: ${names.get(bad[0])}`,W/2,996,38,'#ff9db1');
    if(overT>1.2&&Math.floor(performance.now()/500)%2)txt(touch?'TAP TO TRY AGAIN':'PRESS SPACE TO TRY AGAIN',W/2,1100,50,'#5dffb0','center','Bungee',400);
  }
}
if(A.P.has('test'))window.SLIME={get s(){return{mode,p,plats,slime,cam,fx,bombs,hearts,m:metres(),pend,queue,parts}},key,press};
A.start({
  title:'Slime Escape',music:'battle',chatWords:['help','troll','HELP 😇','TROLL 😈'],cpuPace:2.2,cpuCount:5,
  powers:HELP.map(([n],i)=>[n,TROLL[i]]),bannerY:1262,legendY:1480,reset,update,draw,
  onChat(u,t){
    if(/troll|😈/i.test(t))join(u,'troll',true);else if(/help|😇/i.test(t))join(u,'help',true);
    else if(!side.has(u.id))return;
    tap(u,2);
  },
  onLike:tap,
  onJoin(u){if(!side.has(u.id))join(u,'help',true);tap(u,15)},
  onPower(u,total,tier){
    if(!side.has(u.id))join(u,'help');else join(u,side.get(u.id));
    const s=side.get(u.id);pts_(s,u,total);
    // between rounds nothing is wasted: it is saved for the next climb
    if(mode==='play')act(s,tier,u.name,total);
    else if(pend.length<30){pend.push([s,tier,u.name,total]);A.banner(`⚡ ${u.name}: saved for next round!`,'#ffd25d')}
  }
});
