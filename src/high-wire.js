// title: High Wire
// about: Real 3D balancing between skyscrapers, viewers HELP or TROLL
// tag: You vs Gravity · 3D balance
// search: High Wire is a realistic 3D balancing game that a streamer plays live with viewers. The streamer walks a tightrope between skyscrapers holding a long pole, with real lean, weight and wind physics. Viewers pick team Help or team Troll, land birds and crates on the pole, send gusts, storms, balloons or a helicopter, and tap to pull the walker back up after a slip. A tightrope walking simulator for streams.
// art: <defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6fae"/><stop offset="1" stop-color="#ffc38a"/></linearGradient></defs><rect width="100" height="100" fill="url(#hw)"/><rect x="0" y="34" width="24" height="66" fill="#39445c"/><rect x="78" y="22" width="22" height="78" fill="#2c364d"/><rect x="30" y="60" width="14" height="40" fill="#7c7386"/><rect x="58" y="54" width="14" height="46" fill="#6c6679"/><path d="M24 70 Q50 77 78 68" stroke="#141824" stroke-width="1.6" fill="none"/><path d="M22 54 L80 46" stroke="#e9e2d0" stroke-width="2"/><circle cx="51" cy="37" r="4.5" fill="#1b1f2b"/><path d="M51 41 L50 58 M50 58 L46 74 M50 58 L54 74 M51 46 L43 52 M51 46 L60 49" stroke="#d9601f" stroke-width="4.5" stroke-linecap="round"/>
//
// Controls: left / right (or A / D, or drag) shift your weight, up runs, down crouches. Mash SPACE to climb back up after a slip. C changes the camera.
// Balance model: an upside-down pendulum. Lean pulls you further over, birds and crates add real torque on the pole, wind pushes, the wire sways.
const A=Arcade,{W,H,rand,clamp,pick,txt,panel,rr}=A;
const TIERS=[1,5,10,30,100,300,1000],RAIN=['#ff4d6d','#ffb02e','#ffe27a','#5dffb0','#5dd5ff','#b18cff'];
const HELP=['Bird on light side','Steady hands','Long pole','Calm wire','Slow motion','Balloons','Helicopter'];
const TROLL=['Pigeon','Wind gust','Shaky wire','Heavy crate','Storm','Earthquake','Jet flyby'];
const FALL=.86; // radians of lean where the feet slip
const LOOKS=[
 {name:'GOLDEN HOUR',top:'#33609f',mid:'#f3a869',low:'#ffd9a6',sun:'#fff0c8',sunDir:[-.55,.2,-1],fog:'#eeb98d',far:430,light:'#ffcf9a',li:2.6,hemi:['#a9c4ec','#8a6a5a',1.5],glow:.12,cloud:.55},
 {name:'CITY NIGHT',top:'#040714',mid:'#1b2547',low:'#46406e',sun:'#e8efff',sunDir:[.5,.5,-1],fog:'#262a4c',far:400,light:'#9db4ff',li:.9,hemi:['#5a6aa8','#3a3044',1.1],glow:1.5,cloud:.25},
 {name:'STORM',top:'#252d36',mid:'#4c5860',low:'#7a878c',sun:null,sunDir:[.2,.7,-.6],fog:'#69757b',far:260,light:'#c5d3dc',li:1,hemi:['#9fb0ba','#4e5355',1.5],glow:.55,cloud:1,rain:1,wind:1},
 {name:'MISTY MORNING',top:'#8db2cc',mid:'#d7dfe2',low:'#f3ece2',sun:'#ffffff',sunDir:[.4,.35,-1],fog:'#dfe3e3',far:170,light:'#fff3e0',li:1.7,hemi:['#dfeaf2','#a0a09a',1.9],glow:.05,cloud:.4},
 {name:'SNOW DAY',top:'#7f97ae',mid:'#c3d0da',low:'#e8eef2',sun:null,sunDir:[-.3,.8,-.6],fog:'#cfdae2',far:240,light:'#eef5ff',li:1.4,hemi:['#e6eff7','#b5bec8',1.9],glow:.25,cloud:.8,snow:1,wind:.5}];

// ---------- state ----------
let mode='title',th=0,om=0,u=0,wob=0,wobV=0,dist=0,level=0,seg,t=0,modeT=0,step=0,speed=0,noise=0,noiseV=0,push=[],loads=[],fx,hang,fallV,fallY,spin,total=0,best=0,falls=0,cam=0,shakeA=0,clock=0,flash=0,pend=[],pendT=0,cine=[],slowAt=-99,quality=1,bolt=0,beat=0,record=false,saves=0,round=new Map(),fade=0;
try{best=+localStorage.getItem('wireBest')||0}catch(e){}
const side=new Map(),names=new Map(),pts={help:new Map(),troll:new Map()},charge={help:0,troll:0},need={help:60,troll:60},lastTeam={help:-9,troll:-9},wins={help:0,troll:0},faces=new Map();
const ROOF=9,segLen=l=>44+Math.min(l,8)*8; // metres of wire, then a rooftop
function reset(){th=0;om=0;u=0;wob=wobV=0;dist=0;level=0;seg={from:0,to:segLen(0)};t=0;step=0;speed=0;noise=noiseV=0;push=[];clearLoads();fx={steady:0,pole:0,calm:0,shaky:0,slow:0,balloons:0,heli:0,storm:0,quake:0};falls=0;saves=0;cine=[];need.help=need.troll=60;charge.help=charge.troll=0;lastTeam.help=lastTeam.troll=-9;round=new Map();record=false;fallY=0}
function play(){reset();applyLook(0);mode='walk';modeT=0;A.sfx('join');A.banner('REACH THE NEXT ROOF OR THE TROLLS WIN!','#ffd25d')}
const metres=()=>Math.floor(total=dist);

// ---------- viewers ----------
function face(u){if(!u.pic||faces.has(u.id))return;if(faces.size>150)faces.delete(faces.keys().next().value);faces.set(u.id,null);
  const im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d');x.beginPath();x.arc(64,64,64,0,7);x.clip();x.drawImage(im,0,0,128,128);faces.set(u.id,k)};im.src=u.pic}
function score(s,u,n){if(!u.cpu)pts[s].set(u.id,(pts[s].get(u.id)||0)+n)}
function join(u,s,loud){names.set(u.id,u.name);face(u);const old=side.get(u.id);side.set(u.id,s);if(!old)score(s,u,1);
  if(loud&&old!==s&&!u.cpu){A.sfx('join');A.banner(s==='help'?`😇 ${u.name} is on your side`:`😈 ${u.name} joined the trolls`,s==='help'?'#5dffb0':'#ff7a9c')}}
function smaller(){let h=0,k=0;for(const s of side.values())s==='help'?h++:k++;return k<h?'troll':'help'}
function tap(u,n){
  if(!side.has(u.id))join(u,smaller(),true);const s=side.get(u.id);score(s,u,n*.1);
  if(mode==='hang'){hang.up=Math.max(0,hang.up+(s==='help'?Math.min(3,n*.12):-Math.min(1,n*.03)));return}
  if(mode!=='walk')return;charge[s]+=n;
  if(charge[s]>=need[s]&&t-lastTeam[s]>7){charge[s]=0;lastTeam[s]=t;need[s]=Math.min(600,need[s]*1.3);act(s,pick([0,1]),s==='help'?'TEAM HELP':'TEAM TROLL')}
}
const more=(k,n,max)=>{fx[k]=Math.min(max,fx[k]+n)};
// ---------- gifts pop in, show who sent what, then fly out into the walker ----------
const ICONS=[[/rose|flower|bouquet/i,'🌹'],[/heart|love|amor/i,'💖'],[/dough?nut|donut/i,'🍩'],[/ice cream/i,'🍦'],[/cake|birthday/i,'🎂'],[/coffee/i,'☕'],[/perfume/i,'🧴'],[/cap|hat/i,'🧢'],[/crown|king|queen/i,'👑'],[/lion/i,'🦁'],[/whale/i,'🐳'],[/dragon/i,'🐉'],[/panda/i,'🐼'],[/corgi|dog|puppy/i,'🐶'],[/cat|kitten/i,'🐱'],[/bear/i,'🧸'],[/swan|bird/i,'🦢'],[/unicorn/i,'🦄'],[/rocket|galaxy|planet|universe/i,'🚀'],[/car|drift|racing/i,'🏎️'],[/yacht|ship|boat/i,'🛥️'],[/plane|jet|flight/i,'✈️'],[/castle/i,'🏰'],[/firework/i,'🎆'],[/confetti|party/i,'🎉'],[/money|cash|coin/i,'💰'],[/diamond|gem|ring/i,'💎'],[/star/i,'⭐'],[/fire|flame/i,'🔥'],[/hand|high five/i,'🙌'],[/glasses/i,'😎'],[/gg|game/i,'🎮'],[/mic|music|song/i,'🎤'],[/ball/i,'⚽'],[/mishka/i,'🧸']];
const icon=g=>(ICONS.find(([q])=>q.test((g&&g.name)||''))||[0,'🎁'])[1];
// real gift pictures: the address comes with the gift, or from lib/gifts.json by gift name. They load straight from TikTok; emoji is the backup.
let giftBook=null;const giftPics=new Map();
const TIER_GIFTS=['rose','finger heart','watermelon','doughnut','confetti','anniversary cake','galaxy'];
const picOf=n=>{const k=giftBook&&giftBook.gifts[String(n||'').trim().toLowerCase()];return k?giftBook.base+k+giftBook.end:''};
function giftPic(g){const u=(/^https:\/\//.test((g&&g.pic)||'')&&g.pic)||picOf(g&&g.name);if(!u)return null;let im=giftPics.get(u);if(!im){if(giftPics.size>200)giftPics.delete(giftPics.keys().next().value);im=new Image();im.onerror=()=>{im.bad=true};im.src=u;giftPics.set(u,im)}return im}
const picReady=im=>im&&!im.bad&&im.complete&&im.naturalWidth>0;
function drawGift(c,im,emoji,sz){ // centred on 0,0
  if(picReady(im)){const k=sz*1.25/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;c.drawImage(im,-w/2,-h/2,w,h);return}
  c.font=`${Math.round(sz)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(emoji,0,0)}
fetch('../../lib/gifts.json').then(r=>r.json()).then(j=>{giftBook=j;TIER_GIFTS.forEach(name=>giftPic({name}))}).catch(()=>{});
const popQ={help:[],troll:[]};
function giftPop(s,name,id,label,g){const q=popQ[s];if(q.length<12)q.push({name,id,label,icon:icon(g),pic:giftPic(g),wait:0,gift:g&&g.name&&g.name!=='Gift'?g.name:'Gift',n:(g&&g.count)||1,t:0})}
function giftPops(c,dt){
  for(const s of ['help','troll']){
    const q=popQ[s],e=q[0];if(!e||(cine.length&&cine[0].t>0&&!e.t))continue; // wait while a big entrance is on screen
    if(!e.t&&e.pic&&!e.pic.bad&&!picReady(e.pic)&&e.wait<1.2){e.wait+=dt;continue} // give the picture a moment to load
    if(!e.t)A.sfx('join');e.t+=dt;const hold=q.length>3?.7:q.length>1?1.1:1.9,a=clamp(e.t/.4,0,1),o=clamp((e.t-.4-hold)/.4,0,1);if(o>=1){q.shift();continue}
    const d=s==='help'?-1:1,back=1+2.7*Math.pow(a-1,3)+1.7*Math.pow(a-1,2),oe=o*o,col=d<0?'#12966a':'#c81e45',cx=W/2+d*292,cy=640,ox=d*((1-back)*560+oe*620);
    c.save();c.translate(cx+ox,cy);c.scale(.6+.4*back,.6+.4*back);
    c.fillStyle='#120a2e';rr(-232,-82,464,164,34);c.fill();c.fillStyle=col;rr(-225,-75,450,150,28);c.fill();c.fillStyle='#ffffff24';rr(-225,-75,450,52,28);c.fill();
    const has=faces.get(e.id),tx=-62;txt(e.name,tx,-44,A.fit(e.name,270,32),'#fff','left');const gt=e.gift+(e.n>1?` x${e.n}`:'');txt(gt,tx,3,A.fit(gt,270,38),'#fff','left');txt(e.label,tx,48,A.fit(e.label,270,28),'#ffe27a','left');
    if(has)facePic(c,e.id,188,-62,34,'#fff');c.restore();
    // the gift itself: drops in with a bounce, then shoots into the walker
    const sz=118*(a<1?back:1+Math.sin(e.t*7)*.05)*(1-oe*.65),ix=cx-150+(d*(1-back)*560),iy=cy-(1-a)*260,fx1=ix+(W/2-ix)*oe,fy=iy+(1010-iy)*oe-Math.sin(o*Math.PI)*90;
    if(sz>4){c.save();c.translate(fx1,fy);c.rotate(Math.sin(e.t*5)*.12+(1-a)*2.5+oe*5);drawGift(c,e.pic,e.icon,sz);c.restore()}
  }
}
function act(s,lv,name,n=1,id,g){
  const help=s==='help',label=(help?HELP:TROLL)[lv].toUpperCase(),low=Math.abs(th)>.05?Math.sign(th):Math.random()<.5?-1:1;
  if(mode==='hang'&&help)hang.up+=[2,3,5,8,14,30,60][lv];
  if(help){
    if(lv===0)addLoad('dove',-low,.55,11,name,id);
    else if(lv===1)more('steady',7,14);else if(lv===2)more('pole',11,22);
    else if(lv===3){more('calm',12,24);wobV*=.2;fx.shaky=0}
    else if(lv===4)more('slow',7,14);else if(lv===5)more('balloons',13,26);
    else{more('heli',5,10);th*=.3;om=0}
  }else{
    if(lv===0)for(let i=0;i<Math.min(3,n);i++)addLoad('pigeon',i%2?-low:low,.5,10,name,id);
    else if(lv===1){push.push({d:low,a:2.5,t:0,len:1.1});sound('gust')}
    else if(lv===2)more('shaky',8,16);
    else if(lv===3)addLoad('crate',low,1.25,11,name,id);
    else if(lv===4){more('storm',11,20);flash=1;A.sfx('big')}
    else if(lv===5){more('quake',9,16);A.sfx('big')}
    else{jetT=-1.5;for(let i=0;i<3;i++)push.push({d:i%2?-low:low,a:3,t:-2.4-i*1.25,len:1});setTimeout(()=>sound('jet'),1100)}
  }
  if(lv>=4){if(cine.length<6)cine.push({s,name,id,label,t:0,icon:id&&icon(g),pic:id&&giftPic(g)});A.sfx('big')}
  else if(id)giftPop(s,name,id,label+(!help&&!lv&&n>1?' x'+Math.min(3,n):''),g);
  else A.banner(`⚡ ${name}: ${label}${!help&&!lv&&n>1?' x'+Math.min(3,n):''}!`,help?'#5dffb0':'#ff7a9c');
}
function power(u,total,tier,g){
  const lv=TIERS.filter(x=>total>=x).length-1;join(u,side.get(u.id)||'help');const s=side.get(u.id);score(s,u,total);
  if(mode==='walk'||mode==='hang')act(s,lv,u.name,total,u.id,g);
  else if(pend.length<30){pend.push([s,lv,u.name,total,u.id,g]);if(mode!=='roof')A.banner(`⚡ ${u.name}: saved for next round!`,'#ffd25d')}
}

// ---------- controls ----------
const key={l:0,r:0,up:0,dn:0};let drag=null,touch=false;
function press(){
  if(mode==='hang')hang.up++;
  else if(mode==='title'||(mode==='over'&&modeT>1.2))play();
}
const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName||'');
const KEYS={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'up',w:'up',arrowdown:'dn'};
// If the test chat box is selected but empty, game keys still work: leave the box and play.
addEventListener('keydown',e=>{const t=e.target;if(t.id==='tchat'&&!t.value&&(e.key===' '||/^Arrow/.test(e.key)))t.blur()},true);
addEventListener('keydown',e=>{if((typing(e)&&document.activeElement===e.target)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(KEYS[k]){key[KEYS[k]]=1;if(!e.repeat&&mode==='title')press()}else if(k===' '||k==='enter'){if(!e.repeat)press()}else if(k==='c'){if(!e.repeat)cam=(cam+1)%3}else return;e.preventDefault()});
addEventListener('keyup',e=>{const k=KEYS[e.key.toLowerCase()];if(k)key[k]=0});
addEventListener('blur',()=>{key.l=key.r=key.up=key.dn=0;drag=null});
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,input,#panel'))return;if(e.pointerType==='touch')touch=true;drag={x:e.clientX,id:e.pointerId,v:0};press()});
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)drag.v=clamp((e.clientX-drag.x)/(Math.min(innerWidth,innerHeight*.56)*.22),-1,1)});
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(drag&&e.pointerId===drag.id)drag=null});
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)b.blur()});
document.head.insertAdjacentHTML('beforeend','<style>canvas{touch-action:none;user-select:none;-webkit-user-select:none}#wrap{background:#8fa6bd}#gl{position:absolute;inset:0}#c{position:relative}</style>');

// ---------- wind sound, made in code ----------
let windGain=null,windFilt=null;
function sound(k){const o=window.SFX&&SFX.out&&SFX.out();if(!o||o.ctx.state!=='running')return;const c=o.ctx,now=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),len=k==='jet'?4:1.5;
  s.buffer=o.noise;s.loop=true;f.type=k==='jet'?'lowpass':'bandpass';f.frequency.setValueAtTime(k==='jet'?300:350,now);f.frequency.linearRampToValueAtTime(k==='jet'?2600:950,now+len*.4);f.frequency.linearRampToValueAtTime(200,now+len);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(k==='jet'?.9:.6,now+len*.4);g.gain.exponentialRampToValueAtTime(.0001,now+len);s.connect(f);f.connect(g);g.connect(o.out);s.start();s.stop(now+len+.1)}
function windLoop(v){const o=window.SFX&&SFX.out&&SFX.out();if(!o||o.ctx.state!=='running')return;
  if(!windGain){const s=o.ctx.createBufferSource();s.buffer=o.noise;s.loop=true;windFilt=o.ctx.createBiquadFilter();windFilt.type='bandpass';windFilt.Q.value=.8;windGain=o.ctx.createGain();windGain.gain.value=0;s.connect(windFilt);windFilt.connect(windGain);windGain.connect(o.out);s.start()}
  windGain.gain.setTargetAtTime(.05+v*.3,o.ctx.currentTime,.3);windFilt.frequency.setTargetAtTime(260+v*500,o.ctx.currentTime,.3)}

// ---------- physics ----------
const loadTorque=()=>clamp(loads.reduce((a,l)=>a+(l.on?l.r/1.45*l.m:0),0),-2,2);
function wireAt(d){const f=clamp((d-seg.from)/(seg.to-seg.from),0,1),b=Math.sin(Math.PI*f);return{x:wob*b,y:-1.1*4*f*(1-f)-(fx&&fx.balloons>0?-.15*b:0),b}}
let gust=0;
function physics(dt){
  t+=dt;for(const k in fx)fx[k]=Math.max(0,fx[k]-dt);
  const want=key.r-key.l||(drag?drag.v:0);u+=(want-u)*Math.min(1,dt*8);
  const look=LOOKS[level%LOOKS.length],hard=Math.min(1.6,1+level*.12),windy=(look.wind||0)*.6+(fx.storm>0?1.3:0);
  // speed: up is faster and shakier, down is slow and steady
  const v=fx.heli>0?6.5:key.up?2.7:key.dn?.45:1.55;speed+=(v-speed)*Math.min(1,dt*3);dist+=speed*dt;step+=speed*dt/1.12;
  // random body sway
  noiseV+=(rand(-1,1)*26*hard*(key.up?1.5:key.dn?.6:1)-noise*3-noiseV*2.2)*dt;noise+=noiseV*dt;
  gust=0;for(const g of push){g.t+=dt;if(g.t>0)gust+=g.d*g.a*Math.sin(Math.PI*clamp(g.t/g.len,0,1))}push=push.filter(g=>g.t<g.len);
  gust+=windy*(Math.sin(t*1.3)*.5+Math.sin(t*2.9+1)*.45);
  // the wire swings like a spring
  const shake=(fx.shaky>0?1:0)+(fx.quake>0?1.5:0),b=wireAt(dist).b;
  wobV+=((-wob*22-wobV*1.1)+(fx.calm>0?-wobV*8:shake*13*Math.sin(t*4.4)+gust*1.1))*dt;wob+=wobV*dt;wob=clamp(wob,-.55,.55);
  const calm=fx.calm>0?0:1;
  let acc=3.1*Math.sin(th)*(fx.balloons>0?.35:1)+u*4.5+loadTorque()+(noise+gust)*calm-wobV*1.1*b*calm-om*(1+(fx.steady>0?3:0)+(key.dn?1.1:0)+(fx.balloons>0?1.2:0));
  if(fx.pole>0)acc*=.55; // a longer pole is harder to tip over
  if(fx.heli>0)acc=-th*12-om*5;
  om+=acc*dt;th+=om*dt;
  for(const l of loads){l.t+=dt;if(!l.on&&l.t>.8){l.on=1;om+=l.r/1.45*l.m*.16;A.sfx('tick')}}
  loads=loads.filter(l=>{if(l.t<l.dur+.8)return true;if(l.on){l.on=0;l.out=0}l.out+=dt;if(l.out>1){dropMesh(l);return false}return true});
  if(Math.abs(th)>.45){beat-=dt;if(beat<=0){beat=.5-Math.abs(th)*.25;A.sfx('tick')}}
  A.phase(Math.abs(th)>.5||fx.quake>0||fx.storm>0?2:level>0?1:0);
  if(dist>=seg.to)return arrive();
  if(Math.abs(th)>FALL)slip();
}
function slip(){mode='hang';modeT=0;falls++;hang={up:0,need:14+saves*7,left:8};A.sfx('lose');shakeA=.5;clearLoads();push=[]}
function arrive(){mode='roof';modeT=0;wins.help++;level++;A.sfx('win');confettiN=90;cine.push({s:'help',name:`ROOF ${level} REACHED`,label:'HELPERS WIN!',t:0});clearLoads();push=[];for(const k in fx)if(k!=='slow')fx[k]=0;fx.slow=0}
function die(){mode='fall';modeT=0;fallV=0;fallY=0;spin=0;clearLoads();sound('gust');A.sfx('big')}
function over(){mode='over';modeT=0;wins.troll++;const m=metres();record=m>best;if(record){best=m;try{localStorage.setItem('wireBest',best)}catch(e){}}A.phase(0);A.sfx('lose')}
function update(real){
  clock+=real;modeT+=real;shakeA=Math.max(0,shakeA-real);flash=Math.max(0,flash-real*2.5);fade=Math.max(0,fade-real*1.6);
  if(cine.length){const e=cine[0];if(!e.t&&clock-slowAt>10)slowAt=clock;e.t+=real;if(e.t>2.4)cine.shift()}
  let dt=real*(fx.slow>0?.5:1);if(mode==='walk'&&clock-slowAt<.8)dt*=.4;
  if(!T3)return;
  if(mode==='walk'){pendT-=real;if(pend.length&&pendT<=0){pendT=1.8;act(...pend.shift())}
    const n=Math.ceil(dt/.012);for(let i=0;i<n&&mode==='walk';i++)physics(dt/n)}
  else if(mode==='hang'){t+=dt;wobV+=(-wob*22-wobV*1.5+Math.sin(t*3)*2)*dt;wob+=wobV*dt;hang.left-=dt;
    if(hang.up>=hang.need){mode='walk';saves++;th=0;om=0;pendT=2.5;fx.steady=Math.max(fx.steady,5);A.sfx('win');A.banner('BACK ON THE WIRE!','#5dffb0')}else if(hang.left<=0)die()}
  else if(mode==='roof'){th*=.9;om=0;wob*=.95;speed+=((modeT<1.5?1.4:modeT>3.6?1.4:0)-speed)*Math.min(1,real*6);
    if(modeT<1.5||modeT>3.6){dist=Math.min(seg.to+ROOF,dist+speed*real);step+=speed*real/1.12}
    if(modeT>2.6&&!seg.next){seg.next=1;fade=1;applyLook(level);A.banner(`WIRE ${level+1}: ${LOOKS[level%LOOKS.length].name}`,'#ffd25d')}
    if(dist>=seg.to+ROOF-.05){const f=seg.to+ROOF;seg={from:f,to:f+segLen(level)};mode='walk';th=0;om=0;u=0}}
  else if(mode==='fall'){const open=modeT>1.9;fallV+=(open?(-7-fallV)*4:-13)*real;fallY+=fallV*real;spin+=open?0:real*2.4;if(open)spin*=.9;if(modeT>4.4)over()}
  windLoop(clamp(Math.abs(gust)*.3+(mode==='fall'?1:0)+(fx.storm>0?.6:0)+(LOOKS[level%5].wind||0)*.3,0,1.3));
  render(real);
}

// ---------- 3D ----------
let T3=null,gl,scene3,cam3,sun,hemi,city,cars,wire,wireGeo,walker,parts3={},roofs=[],posts=[],heli,rotor,jet,jetT=9,balloons,chute,facade=[],skyTex=[],pm,envs=[],labels=[],confettiN=0,conf=[],slowFrames=0;
const P=260,GY=-150;
const canvasTex=(w,h,f,rep)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const x=new T3.CanvasTexture(k);x.colorSpace=T3.SRGBColorSpace;if(rep)x.wrapS=x.wrapT=T3.RepeatWrapping;x.anisotropy=4;return x};
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// soft cloud noise for the sky
function makeSky(i){
  const L=LOOKS[i],w=768,h=384,k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d'),im=c.createImageData(w,h),R=seeded(i*999+17),G=64,g=Array.from({length:G*G},R);
  const n2=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,q=y-b,s=f*f*(3-2*f),v=q*q*(3-2*q),at=(m,n)=>g[((n%G+G)%G)*G+((m%G)+G)%G];return(at(a,b)*(1-s)+at(a+1,b)*s)*(1-v)+(at(a,b+1)*(1-s)+at(a+1,b+1)*s)*v};
  const hex=s=>[1,3,5].map(j=>parseInt(s.slice(j,j+2),16)),top=hex(L.top),mid=hex(L.mid),low=hex(L.low),sc=L.sun&&hex(L.sun),sd=L.sunDir,sl=Math.hypot(...sd);
  for(let y=0;y<h;y++){const el=(.5-y/h)*Math.PI,up=Math.sin(el);
    for(let x=0;x<w;x++){const az=(x/w-.5)*Math.PI*2,dx=Math.cos(el)*Math.cos(az),dz=Math.cos(el)*Math.sin(az),a=clamp(up*2.4,0,1),b=clamp(up*7,0,1);
      let col=[0,1,2].map(j=>{const m=low[j]+(mid[j]-low[j])*b;return m+(top[j]-m)*Math.pow(a,.7)});
      if(up>.01){const s=1.1/(up+.13),px=dx*s,pz=dz*s;let f=0,am=.5,q=1.6;for(let o=0;o<5;o++){f+=am*n2(px*q+9,pz*q+4);am*=.5;q*=2.03}
        const cl=clamp((f-.62+L.cloud*.24)*3.6,0,1)*clamp(up*9,0,1)*.85,lit=clamp(1.25-f*.9,.25,1);for(let j=0;j<3;j++)col[j]+=((low[j]*.55+(i===1?20:110)*lit+(i===2?-25:0))-col[j])*cl}
      if(sc){const d=clamp((dx*sd[0]+up*sd[1]+dz*sd[2])/sl,-1,1),gl=Math.pow(Math.max(0,d),i===1?900:60)*.6+Math.pow(Math.max(0,d),6)*(i===1?.08:.3),disc=d>(i===1?.9991:.9985)?1:0;for(let j=0;j<3;j++)col[j]+=(sc[j]-col[j])*clamp(gl+disc,0,1)}
      if(i===1&&up>.05&&R()>.9982)col=[230,235,255];
      const o=(y*w+x)*4;im.data[o]=col[0];im.data[o+1]=col[1];im.data[o+2]=col[2];im.data[o+3]=255}}
  c.putImageData(im,0,0);const x=new T3.CanvasTexture(k);x.colorSpace=T3.SRGBColorSpace;x.mapping=T3.EquirectangularReflectionMapping;return x;
}
function applyLook(l){
  const i=l%LOOKS.length,L=LOOKS[i];level=l;if(!T3)return;
  if(!skyTex[i]){skyTex[i]=makeSky(i);envs[i]=pm.fromEquirectangular(skyTex[i]).texture}
  scene3.background=skyTex[i];scene3.environment=envs[i];scene3.environmentIntensity=i===1?1.6:.8;
  scene3.fog.color.set(L.fog);scene3.fog.near=30;scene3.fog.far=L.far;
  sun.color.set(L.light);sun.intensity=L.li;sun.position.set(...L.sunDir).multiplyScalar(100);if(i===0)sun.position.set(-60,55,30);
  hemi.color.set(L.hemi[0]);hemi.groundColor.set(L.hemi[1]);hemi.intensity=L.hemi[2];
  for(const m of facade){m.emissiveIntensity=L.glow;m.color.set(i===1?'#7f86a8':i===4?'#f2f6fa':'#ffffff')}
  // at night the walker keeps a little light of their own, so viewers can always see them
  walker.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=i===1?.34:i===2?.12:0}});
  if(cars)cars.material.emissiveIntensity=i===1?1.4:i===2?.5:0;
}
function build(){
  const T=T3,V=(x,y,z)=>new T.Vector3(x,y,z);
  const cv=document.createElement('canvas');cv.id='gl';document.getElementById('wrap').prepend(cv);
  gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;
  scene3=new T.Scene();scene3.fog=new T.Fog('#fff',30,400);cam3=new T.PerspectiveCamera(60,W/H,.1,1200);
  pm=new T.PMREMGenerator(gl);hemi=new T.HemisphereLight('#fff','#888',1);sun=new T.DirectionalLight('#fff',2);scene3.add(hemi,sun,sun.target);
  // --- city
  city=new T.Group();scene3.add(city);const R=seeded(4242);
  const styles=[['#8c98a6','#2c3a4c','#51667c',1],['#b7a48e','#3a4048','#6a7683',0],['#8d5a47','#33363c','#7d8790',0],['#4a5562','#1c2733','#3d5268',1]];
  styles.forEach(([wall,g1,g2,glass],si)=>{
    const r=seeded(si*71+9),lit=[],nx=6,ny=8,cw=256/nx,ch=512/ny;
    const map=canvasTex(256,512,(c,w,h)=>{c.fillStyle=wall;c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=r()>.5?'#ffffff0c':'#0000000e';c.fillRect(r()*w,r()*h,r()*16+2,r()*12+2)}
      if(si===2){c.fillStyle='#00000022';for(let y=0;y<h;y+=6)c.fillRect(0,y,w,1)}
      for(let y=0;y<ny;y++){for(let x=0;x<nx;x++){const mx=glass?2:cw*.2,my=glass?4:ch*.2,X=x*cw+mx,Y=y*ch+my,ww=cw-mx*2,hh=ch-my*2-(glass?6:2),g=c.createLinearGradient(X,Y,X+ww*.6,Y+hh);g.addColorStop(0,g2);g.addColorStop(.55,g1);g.addColorStop(1,r()>.6?g2:g1);c.fillStyle=g;c.fillRect(X,Y,ww,hh);
        if(!glass){c.fillStyle='#ffffff30';c.fillRect(X-3,Y+hh,ww+6,4);c.fillStyle='#00000045';c.fillRect(X,Y,ww,4);c.fillStyle='#00000040';c.fillRect(X+ww/2-1,Y,2,hh)}
        if(r()>.58)lit.push([X,Y,ww,hh,r()])}c.fillStyle='#00000030';c.fillRect(0,(y+1)*ch-3,w,3)}},true);
    const em=canvasTex(256,512,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);for(const [x,y,a,b,q] of lit){c.fillStyle=q>.82?'#a8c8ff':q>.4?'#ffcf85':'#d98f45';c.globalAlpha=.45+q*.5;c.fillRect(x,y,a,b)}},true);
    facade.push(new T.MeshStandardMaterial({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:.1,roughness:glass?.28:.85,metalness:glass?.35:0}));
  });
  const boxGeo=(w,h,d)=>{const g=new T.BoxGeometry(w,h,d);g.translate(0,h/2,0);const uv=g.attributes.uv,s=[d,d,0,0,w,w];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;if(s[f])uv.setXY(k,uv.getX(k)*Math.max(1,Math.round(s[f]/18*1.3)),uv.getY(k)*h/27);else uv.setXY(k,.005,.002)}return g};
  const kinds=[];for(let i=0;i<8;i++)kinds.push({g:boxGeo(18+R()*8,100+i*13,20+R()*6),m:facade[i%4],at:[],h:100+i*13});
  for(let row=0;row<3;row++)for(const s of [-1,1])for(let z=0;z<P;z+=26){const near=row===0,k=kinds[Math.floor(R()*(near?6:8))],sc=near?.72+R()*.45:.8+R()*.65;k.at.push([s*(30+row*34+R()*7),z+R()*3,sc])}
  const M=new T.Matrix4(),Q=new T.Quaternion();
  for(const k of kinds){const im=new T.InstancedMesh(k.g,k.m,k.at.length*3);im.frustumCulled=false;let n=0;for(const [x,z,s] of k.at)for(let q=-1;q<2;q++)im.setMatrixAt(n++,M.compose(V(x,GY,-z-q*P),Q,V(1,s,1)));city.add(im)}
  // roof clutter: water tanks and AC boxes on the near row
  const clutter=new T.InstancedMesh(new T.BoxGeometry(5,3.5,5),new T.MeshStandardMaterial({color:'#8b9095',roughness:.9}),kinds.reduce((a,k)=>a+k.at.length*3,0));clutter.frustumCulled=false;let cn=0;
  for(const k of kinds)for(const [x,z,s] of k.at)for(let q=-1;q<2;q++)clutter.setMatrixAt(cn++,M.compose(V(x+(z%7)-3,GY+k.h*s+1.7,-z-q*P+(z%5)-2),Q,V(1,1,1)));city.add(clutter);
  // --- street far below
  const road=canvasTex(512,1024,(c,w,h)=>{c.fillStyle='#9b9790';c.fillRect(0,0,w,h);c.fillStyle='#3d4046';c.fillRect(90,0,w-180,h);const r=seeded(55);for(let i=0;i<2600;i++){c.fillStyle=r()>.5?'#ffffff0a':'#00000014';c.fillRect(r()*w,r()*h,3,8)}
    c.fillStyle='#e9e4d6';for(let y=0;y<h;y+=64){c.fillRect(170,y,5,34);c.fillRect(337,y,5,34)}c.fillStyle='#e3b341';c.fillRect(250,0,5,h);c.fillRect(260,0,5,h);
    for(let i=0;i<9;i++)for(const y of [20,560]){c.fillStyle='#e9e4d6';c.fillRect(100+i*36,y,20,44)}},true);road.repeat.set(1,P*3/80);
  const street=new T.Mesh(new T.PlaneGeometry(40,P*3),new T.MeshStandardMaterial({map:road,roughness:.95}));street.rotation.x=-Math.PI/2;street.position.set(0,GY+.6,-P/2);city.add(street);
  const ground=new T.Mesh(new T.PlaneGeometry(700,P*3),new T.MeshStandardMaterial({color:'#6f6d6a',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(0,GY,-P/2);city.add(ground);
  const trees=new T.InstancedMesh(new T.IcosahedronGeometry(2.6,1),new T.MeshStandardMaterial({color:'#4f7a3f',roughness:1}),120);trees.frustumCulled=false;for(let i=0;i<120;i++)trees.setMatrixAt(i,M.compose(V((i%2?1:-1)*15.6,GY+4,P-(i>>1)*13),Q,V(1,1.2+R()*.4,1)));city.add(trees);
  cars=new T.InstancedMesh(new T.BoxGeometry(1.9,1.5,4.4),new T.MeshStandardMaterial({color:'#fff',emissive:'#ffb86b',emissiveIntensity:0,roughness:.35,metalness:.3}),70);cars.frustumCulled=false;cars.d=[];
  for(let i=0;i<70;i++){const s=i%2?1:-1;cars.d.push({x:s*(3+(i%4>1?6.4:0)),z:R()*P*2.4,v:s*(9+R()*7)});cars.setColorAt(i,new T.Color(pick(['#f2f2f2','#22252b','#b3261e','#2b5fb0','#d9a520','#9aa3ad'])))}scene3.add(cars);
  // --- rooftops at both ends of the wire
  const roofTop=new T.MeshStandardMaterial({map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#77756f';c.fillRect(0,0,w,h);const r=seeded(8);for(let i=0;i<3000;i++){c.fillStyle=r()>.5?'#ffffff14':'#00000018';c.fillRect(r()*w,r()*h,2,2)}c.strokeStyle='#0002';c.lineWidth=2;for(let i=0;i<4;i++)c.strokeRect(i*64,0,64,256)},true),roughness:1});
  const conc=new T.MeshStandardMaterial({color:'#a39d92',roughness:.95}),steel=new T.MeshStandardMaterial({color:'#5a6068',roughness:.4,metalness:.8});
  for(let i=0;i<2;i++){const g=new T.Group(),b=new T.Mesh(boxGeo(11,-GY-.02,ROOF),facade[1]);b.position.y=GY;g.add(b);
    const top=new T.Mesh(new T.PlaneGeometry(11,ROOF),roofTop);top.rotation.x=-Math.PI/2;top.position.y=.001;g.add(top);
    for(const s of [-1,1]){const w=new T.Mesh(new T.BoxGeometry(.3,.7,ROOF),conc);w.position.set(s*5.35,.35,0);g.add(w);for(const e of [-1,1]){const f=new T.Mesh(new T.BoxGeometry(4.2,.55,.28),conc);f.position.set(s*3.3,.27,e*(ROOF/2-.14));g.add(f)}}
    const ac=new T.Mesh(new T.BoxGeometry(2.4,1.5,2),steel);ac.position.set(-3.6,.75,.6);g.add(ac);const tank=new T.Mesh(new T.CylinderGeometry(1.3,1.3,2.6,16),new T.MeshStandardMaterial({color:'#7a5a3c',roughness:.9}));tank.position.set(3.7,2.3,0);g.add(tank);for(const [x,z] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){const l=new T.Mesh(new T.CylinderGeometry(.06,.06,1.1,6),steel);l.position.set(3.7+x,.5,z);g.add(l)}
    for(const e of [-1,1]){const p=new T.Mesh(new T.CylinderGeometry(.07,.09,.5,10),steel);p.rotation.x=e*.35;p.position.set(0,-.08,e*(ROOF/2-.12));g.add(p)}
    scene3.add(g);roofs.push(g)}
  // --- the wire: a thin tube bent every frame
  const N=60,S=6;wireGeo=new T.BufferGeometry();wireGeo.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*S*3),3));wireGeo.setAttribute('normal',new T.BufferAttribute(new Float32Array((N+1)*S*3),3));const ix=[];for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}wireGeo.setIndex(ix);wire=new T.Mesh(wireGeo,new T.MeshStandardMaterial({color:'#3b3f45',roughness:.45,metalness:.7}));wire.frustumCulled=false;wire.N=N;wire.S=S;scene3.add(wire);
  buildWalker(V);buildThings(V);
  size();addEventListener('resize',size);
  for(let i=0;i<conf.length;i++);
  applyLook(0);
}
const mat=(color,roughness=.8,metalness=0,x={})=>new T3.MeshStandardMaterial({color,roughness,metalness,...x});
function mesh(g,m,x=0,y=0,z=0,p){const o=new T3.Mesh(g,m);o.position.set(x,y,z);if(p)p.add(o);return o}
function buildWalker(){
  const T=T3,B=parts3;walker=new T.Group();scene3.add(walker);
  const jac=mat('#c4541c',.75),jacD=mat('#8f3a12',.8),jean=mat('#2a3a57',.9),skin=mat('#c98d68',.6),shoe=mat('#e9e6df',.7),sole=mat('#26282c',.9),hair=mat('#17181d',.95);
  B.upper=new T.Group();walker.add(B.upper);
  // jacket turned on a lathe, flattened front to back
  const prof=[[0,.0],[.150,.0],[.168,.03],[.160,.12],[.166,.24],[.192,.36],[.196,.44],[.165,.51],[.085,.555],[0,.56]].map(p=>new T.Vector2(...p));
  const tor=mesh(new T.LatheGeometry(prof,20),jac,0,.90,0,B.upper);tor.scale.z=.68;B.torso=tor;
  const hem=mesh(new T.CylinderGeometry(.158,.155,.05,20),jacD,0,.92,0,B.upper);hem.scale.z=.70;
  const hood=mesh(new T.TorusGeometry(.085,.042,8,18),jacD,0,1.455,.035,B.upper);hood.rotation.x=1.25;
  const strap=mesh(new T.BoxGeometry(.2,.3,.1),mat('#23262d',.9),0,1.22,.145,B.upper);strap.geometry=new T.CapsuleGeometry(.095,.15,4,12);strap.scale.set(1.05,1,.62); // small backpack (the parachute)
  mesh(new T.CylinderGeometry(.045,.05,.1,12),skin,0,1.49,0,B.upper);
  B.head=new T.Group();B.head.position.set(0,1.63,-.01);B.head.scale.setScalar(1.08);B.upper.add(B.head);
  const hd=mesh(new T.SphereGeometry(.105,20,16),skin,0,0,0,B.head);hd.scale.set(.9,1.15,1);
  const bean=mesh(new T.SphereGeometry(.116,20,12,0,7,0,1.75),hair,0,.02,.006,B.head);bean.scale.set(.93,1.12,1.02);const rim=mesh(new T.TorusGeometry(.107,.018,8,22),mat('#23252d',.95),0,.02,.006,B.head);rim.rotation.x=1.57;rim.scale.set(.96,1.03,1);
  for(const s of [-1,1])mesh(new T.SphereGeometry(.022,8,8),skin,s*.095,-.015,.01,B.head);
  mesh(new T.SphereGeometry(.018,8,8),skin,0,-.02,-.108,B.head);for(const s of [-1,1])mesh(new T.SphereGeometry(.013,8,8),mat('#111',.3),s*.036,.005,-.096,B.head);
  const cyl=(a,b)=>new T.CylinderGeometry(a,b,1,12),ball=r=>new T.SphereGeometry(r,12,10);
  B.pelvis=mesh(new T.SphereGeometry(.155,18,12),jean,0,.92,0,walker);B.pelvis.scale.set(1.03,.8,.78);
  B.legs=[-1,1].map(s=>({s,th:mesh(cyl(.062,.088),jean,0,0,0,walker),ca:mesh(cyl(.043,.062),jean,0,0,0,walker),kn:mesh(ball(.063),jean,0,0,0,walker),hp:mesh(ball(.092),jean,0,0,0,walker),ft:(()=>{const g=new T.Group();const a=mesh(new T.CapsuleGeometry(.043,.15,4,10),shoe,0,.045,-.045,g);a.rotation.x=1.57;a.scale.z=.95;const b=mesh(new T.CapsuleGeometry(.045,.155,4,10),sole,0,.02,-.045,g);b.rotation.x=1.57;b.scale.z=.45;walker.add(g);return g})()}));
  B.arms=[-1,1].map(s=>({s,up:mesh(cyl(.043,.058),jac,0,0,0,walker),fo:mesh(cyl(.034,.045),jac,0,0,0,walker),el:mesh(ball(.046),jac,0,0,0,walker),sh:mesh(ball(.064),jac,0,0,0,walker),ha:mesh(ball(.043),skin,0,0,0,walker)}));
  B.pole=new T.Group();walker.add(B.pole);const rod=mesh(new T.CylinderGeometry(.017,.017,3.1,10),mat('#d8d2c4',.35,.5),0,0,0,B.pole);rod.rotation.z=1.5708;B.rod=rod;for(const s of [-1,1]){const g=mesh(new T.CylinderGeometry(.024,.024,.26,10),mat('#c0392b',.6),s*1.42,0,0,B.pole);g.rotation.z=1.5708}
}
const v3=(x,y,z)=>new T3.Vector3(x,y,z);
function limb(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a),l=d.length();m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(v3(0,1,0),d.multiplyScalar(-1/l))}
// two-bone reach: where the knee or elbow goes
function joint(a,b,l1,l2,hint){const d=b.clone().sub(a),l=Math.min(d.length(),l1+l2-.002);d.normalize();const x=(l1*l1-l2*l2+l*l)/(2*l),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=hint.clone().addScaledVector(d,-hint.dot(d)).normalize();return a.clone().addScaledVector(d,x).addScaledVector(n,h)}
function pose(){
  const B=parts3,hanging=mode==='hang',falling=mode==='fall'||mode==='over',air=hanging||falling,crouch=air?0:(key.dn&&mode==='walk'?.16:.03)+Math.abs(th)*.12,hy=.92-crouch,counter=air?0:th*.55;
  B.upper.rotation.set(-.05-crouch*.7,0,counter);B.upper.position.set(-Math.sin(counter)*0,hy-.9,0);
  B.head.rotation.set(air?-.3:.12,0,air?0:th*.3);B.pelvis.position.set(0,hy+.005,.005);B.pelvis.rotation.z=counter*.5;
  const about=(x,y,z)=>{const e=v3(x,y-.0,z);e.applyEuler(B.upper.rotation);return e.add(B.upper.position)};
  const pa=th*.25-u*.42; // the pole tips against the lean, like a real walker
  const walkP=step%1;
  for(const L of B.legs){
    const hip=v3(L.s*.085,hy+.01,0);let foot,fr=0;
    if(hanging){const sw=Math.sin(clock*5+L.s)*.16;foot=v3(L.s*.1,.1,sw+.05);fr=.5}
    else if(falling){foot=modeT>1.9||mode==='over'?v3(L.s*.12,.1,.08+Math.sin(clock*2+L.s)*.04):v3(L.s*(.32+Math.sin(clock*9)*.1),.2,Math.sin(clock*11+L.s*2)*.35);fr=.4}
    else{const ph=(walkP*1+(L.s>0?.5:0))%1,stride=clamp(speed*.36,0,.62),on=mode!=='roof';
      if(ph<.6){const f=ph/.6;foot=v3(on?0:L.s*.08,0,(f-.5)*stride*1.0);fr=f>.75?-(f-.75)*1.6:0}
      else{const f=(ph-.6)/.4,e=f*f*(3-2*f);foot=v3((on?0:L.s*.08)+L.s*Math.sin(f*Math.PI)*.11,Math.sin(f*Math.PI)*.1,(.5-e)*stride);fr=-.4*(1-f)+.15*f}
      if(speed<.15)foot=v3(on?0:L.s*.08,0,L.s*.17);
      // the free leg swings out when close to falling
      if(on&&Math.abs(th)>.4&&L.s===-Math.sign(th)){const k=clamp((Math.abs(th)-.4)*2.4,0,1);foot.x+=L.s*.5*k;foot.y+=.3*k}}
    const ank=foot.clone().add(v3(0,.075,.03)),kn=joint(hip,ank,.44,.43,v3(L.s*.25,0,-1));limb(L.th,hip,kn);limb(L.ca,kn,ank);L.kn.position.copy(kn);L.hp.position.copy(hip);L.ft.position.copy(foot);L.ft.rotation.set(fr,0,0);
  }
  const reach=air;B.pole.visible=!reach;const pc=about(0,1.10,-.31);B.pole.position.copy(pc);B.pole.rotation.z=pa;B.rod.scale.y+=((fx.pole>0?1.5:1)-B.rod.scale.y)*.1;
  for(const a of B.arms){const sh=about(a.s*.195,1.395,0);let h;
    if(hanging)h=v3(a.s*.16,2.0,-.02);else if(falling)h=modeT>1.9||mode==='over'?v3(a.s*.34,1.95,0):v3(a.s*(.55+Math.sin(clock*13+a.s)*.1),1.6+Math.sin(clock*10+a.s*2)*.3,.1);
    else h=pc.clone().add(v3(a.s*.33*Math.cos(pa),a.s*.33*Math.sin(pa),0));
    const l=sh.distanceTo(h),k=Math.max(1,l/.56),el=joint(sh,h,.29*k,.28*k,reach?v3(a.s,-.2,.3):v3(a.s*.9,-.7,.7));limb(a.up,sh,el);limb(a.fo,el,h);a.el.position.copy(el);a.sh.position.copy(sh);a.ha.position.copy(h)}
}
// ---------- things viewers send ----------
function bird(white){
  const g=new T3.Group(),b=mat(white?'#f4f1ea':'#737b86',.8),d=mat(white?'#dcd8cf':'#4a515c',.8),s=new T3.SphereGeometry(1,14,10);
  const bo=mesh(s,b,0,.13,0,g);bo.scale.set(.075,.08,.14);bo.rotation.x=.35;const nk=mesh(s,white?b:mat('#3f6b5d',.4,.3),0,.215,-.085,g);nk.scale.set(.045,.075,.05);const hd=mesh(s,b,0,.275,-.11,g);hd.scale.set(.045,.045,.05);
  const bk=mesh(new T3.ConeGeometry(.013,.05,6),mat('#d98b3a',.6),0,.268,-.17,g);bk.rotation.x=-1.57;for(const q of [-1,1]){mesh(s,mat('#111',.2),q*.038,.285,-.125,g).scale.setScalar(.009);mesh(new T3.CylinderGeometry(.007,.007,.08,5),mat('#c9674a'),q*.03,.04,0,g)}
  const tl=mesh(new T3.BoxGeometry(.07,.012,.14),d,0,.1,.18,g);tl.rotation.x=.25;g.w=[-1,1].map(q=>{const w=new T3.Group();w.position.set(q*.06,.17,.01);const f=mesh(s,d,q*.13,0,.02,w);f.scale.set(.15,.012,.085);g.add(w);w.q=q;return w});g.scale.setScalar(1.45);return g;
}
function crate(){const g=new T3.Group(),m=mat('#a87943',.9),k=mat('#7d5628',.9);mesh(new T3.BoxGeometry(.42,.42,.42),m,0,-.42,0,g);for(const y of [-.61,-.23])mesh(new T3.BoxGeometry(.46,.06,.46),k,0,y,0,g);for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])mesh(new T3.BoxGeometry(.06,.42,.06),k,x*.2,-.42,z*.2,g);mesh(new T3.CylinderGeometry(.01,.01,.24,5),mat('#d9cfa8'),0,-.1,0,g);return g}
function addLoad(k,s,m,dur,name,id){
  if(!T3)return;
  if(mode==='hang'){if(pend.length<30)pend.push([k==='dove'?'help':'troll',k==='crate'?3:0,name,1,id]);return} // lands once you are back up
  const same=loads.filter(l=>Math.sign(l.r)===s&&l.out===undefined);if(same.length>=4){Object.assign(same[0],{t:1,name,id});return}
  const used=same.map(l=>Math.abs(l.r)),r=[1.42,1.12,.82,.62].find(x=>!used.some(q=>Math.abs(q-x)<.1))||.62,o=k==='crate'?crate():bird(k==='dove');
  parts3.pole.add(o);loads.push({k,r:s*r,m,dur,name,id,t:0,on:0,o});
}
function dropMesh(l){parts3.pole.remove(l.o);l.o.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
function clearLoads(){for(const l of loads)dropMesh(l);loads=[]}
function buildThings(){
  const T=T3;balloons=new T.Group();const cols=['#e0453a','#2f7fd6','#f0b429','#38a169','#a855c7','#ef6c9a','#f07f2e'];for(let i=0;i<7;i++){const a=i*2.4,r=.24+.07*i,x=Math.cos(a)*r,z=Math.sin(a)*r*.7,y=2.75+(i%3)*.28,b=mesh(new T.SphereGeometry(.2,18,14),mat(cols[i],.2,0,{transparent:true,opacity:.93}),x,y,z,balloons);b.scale.y=1.2;const s=mesh(new T.CylinderGeometry(.004,.004,1,4),mat('#eee'),0,0,0,balloons);limb(s,v3(x,y-.24,z),v3(0,1.35,.14))}walker.add(balloons);
  heli=new T.Group();const hb=mat('#b3261e',.35,.3),gls=mat('#1d2a38',.1,.6);const bd=mesh(new T.SphereGeometry(1,20,14),hb,0,0,0,heli);bd.scale.set(.85,.85,1.6);const wn=mesh(new T.SphereGeometry(.86,18,12),gls,0,.08,-.75,heli);wn.scale.set(.9,.85,.95);const tb=mesh(new T.CylinderGeometry(.1,.24,3.2,10),hb,0,.25,2.7,heli);tb.rotation.x=1.5;mesh(new T.BoxGeometry(.08,.9,.5),hb,0,.6,4.2,heli);for(const s of [-1,1]){const k=mesh(new T.CylinderGeometry(.045,.045,2.4,8),mat('#333'),s*.7,-1.1,0,heli);k.rotation.x=1.57}mesh(new T.CylinderGeometry(.06,.06,.5,8),mat('#333'),0,1.05,0,heli);rotor=new T.Group();rotor.position.y=1.3;for(const a of [0,1.57]){mesh(new T.BoxGeometry(6.4,.03,.2),mat('#24272c'),0,0,0,rotor).rotation.y=a}heli.add(rotor);const ln=mesh(new T.CylinderGeometry(.015,.015,3.3,5),mat('#ddd'),0,-2.5,0,heli);heli.scale.setScalar(.8);scene3.add(heli);
  jet=new T.Group();const jm=mat('#7d8791',.35,.6),f=mesh(new T.CylinderGeometry(.5,.75,9,12),jm,0,0,0,jet);f.rotation.x=1.57;const nc=mesh(new T.ConeGeometry(.5,2.6,12),jm,0,0,-5.8,jet);nc.rotation.x=-1.57;mesh(new T.SphereGeometry(.45,12,8),gls,0,.45,-2.6,jet).scale.z=2.4;const wg=new T.Shape();wg.moveTo(0,-1.5);wg.lineTo(4.8,2.4);wg.lineTo(4.8,3.3);wg.lineTo(0,2.6);for(const s of [1,-1]){const m=mesh(new T.ShapeGeometry(wg),mat('#6d7780',.4,.5,{side:T.DoubleSide}),0,0,0,jet);m.rotation.x=1.57;m.scale.x=s;const e=mesh(new T.SphereGeometry(.35,10,8),new T.MeshBasicMaterial({color:'#ffb35c'}),s*.42,0,4.6,jet);e.scale.z=3;const q=mesh(new T.BoxGeometry(.08,1.7,1.4),jm,s*.7,.9,3.6,jet);q.rotation.z=-s*.25}scene3.add(jet);
  chute=new T.Group();const cp=mesh(new T.SphereGeometry(1.7,20,8,0,Math.PI*2,0,1.25),mat('#e8622c',.7,0,{side:T.DoubleSide}),0,3.3,0,chute);cp.scale.y=.62;for(let i=0;i<8;i++){const a=i*Math.PI/4;const s=mesh(new T.CylinderGeometry(.006,.006,1,4),mat('#eee'),0,0,0,chute);limb(s,v3(Math.cos(a)*1.6,3.65,Math.sin(a)*1.6),v3(0,1.5,.1))}walker.add(chute);
}
function size(){const b=document.getElementById('wrap').getBoundingClientRect();if(!gl||!b.width)return;gl.setPixelRatio(1);const k=quality*Math.min(1.5,devicePixelRatio||1,1920/b.height*1.2);gl.setSize(Math.max(180,Math.round(b.width*k)),Math.max(320,Math.round(b.height*k)),false)}
let camP=null,camL=null,look=0;
function render(dt){
  // slow PC? draw the 3D part a bit smaller until it runs smoothly
  slowFrames+=(dt>.034?1:dt<.024?-.35:0);if(slowFrames>40&&quality>.45&&!A.P.has('hd')){quality*=.82;slowFrames=0;size()}slowFrames=clamp(slowFrames,-20,60);
  const w=wireAt(dist),onRoof=mode==='roof'||mode==='title',quake=fx.quake>0?1:0;let y=onRoof?0:w.y+.03,x=onRoof?0:w.x,z=-dist;
  const L=LOOKS[level%LOOKS.length];
  // wire
  const p=wireGeo.attributes.position,n=wireGeo.attributes.normal;for(let i=0;i<=wire.N;i++){const d=seg.from+(seg.to-seg.from)*i/wire.N,a=wireAt(d),near=Math.max(0,1-Math.abs(d-dist)/3)*(mode==='walk'||mode==='hang'?.05:0);for(let j=0;j<wire.S;j++){const q=j/wire.S*6.283,c=Math.cos(q),s=Math.sin(q),k=i*wire.S+j;p.setXYZ(k,a.x+c*.028,a.y-near+s*.028,-d);n.setXYZ(k,c,s,0)}}p.needsUpdate=n.needsUpdate=true;
  roofs[0].position.set(0,0,-(seg.from-ROOF/2));roofs[1].position.set(0,0,-(seg.to+ROOF/2));
  city.position.z=-Math.floor(dist/P)*P;city.position.x=quake*Math.sin(clock*31)*.35;for(const r of roofs)r.position.x=quake*Math.sin(clock*31)*.12;
  const M=new T3.Matrix4();cars.d.forEach((c,i)=>{const cz=((c.z+c.v*clock)%(P*2)+P*2)%(P*2)-P*.3;M.makeTranslation(c.x,GY+1.6,-dist-cz);cars.setMatrixAt(i,M)});cars.instanceMatrix.needsUpdate=true;
  // walker
  pose();
  const lean=mode==='walk'||mode==='roof'?th:0;walker.rotation.set(0,0,-lean);walker.position.set(x,y,z);
  if(mode==='hang'){const pull=clamp(hang.up/hang.need,0,1);walker.position.set(x,y-2.0+pull*.5,z);walker.rotation.set(0,0,Math.sin(clock*2.3)*.14)}
  if(mode==='fall'||mode==='over'){walker.position.set(x+Math.sign(th||1)*Math.min(3,modeT*1.4+(mode==='over'?3:0)),y-2+fallY-(mode==='over'?modeT*6:0),z);walker.rotation.set(spin*.8,0,mode==='over'?0:spin*.5)}
  chute.visible=(mode==='fall'&&modeT>1.9)||mode==='over';if(chute.visible)chute.scale.setScalar(clamp((mode==='over'?9:modeT-1.9)*2.5,.05,1));
  balloons.visible=fx.balloons>0;balloons.rotation.z=lean*.8+Math.sin(clock*1.7)*.05;
  for(const l of loads){const f=l.out!==undefined?l.out:null,a=clamp(l.t/.8,0,1),e=1-Math.pow(1-a,3),bd=l.k!=='crate',s=Math.sign(l.r);
    if(f!==null)l.o.position.set(l.r+s*f*(bd?3:.4),bd?.02+f*3.5:-f*f*14,bd?-f*3:0);else l.o.position.set(l.r+s*(1-e)*2.4,.02+(1-e)*(bd?2.2:3),(1-e)*-2.5);
    l.o.rotation.z=l.on?-parts3.pole.rotation.z*.6+lean*.9:0;if(bd){const fl=f!==null||a<1?Math.sin(clock*38)*1:l.t<1.6||Math.abs(om)>.9?Math.sin(clock*30)*.7:null;for(const q of l.o.w){q.rotation.z=q.q*(fl===null?-.1:fl);q.scale.x=fl===null?.35:1}}}
  heli.visible=fx.heli>0;if(heli.visible){const k=clamp(Math.min(fx.heli,1)*1.2,0,1);heli.position.set(x,y+4.7+(1-k)*8,z);heli.rotation.set(-.12,Math.sin(clock)*.06,Math.sin(clock*1.4)*.04);rotor.rotation.y=clock*31}
  jetT+=dt;jet.visible=jetT>0&&jetT<2.6;if(jet.visible){jet.position.set(-65+jetT*75,-1.5+jetT*3,z-24);jet.rotation.set(0,-1.5708,-.35);if(Math.abs(jetT-.8)<.3)shakeA=.7}
  sun.target.position.set(0,0,-dist);const sd=level%5===0?[-60,55,40]:L.sunDir.map(q=>q*100);sun.position.set(sd[0],sd[1],sd[2]-dist);
  if(L.rain||fx.storm>0){bolt-=dt;if(bolt<=0){bolt=rand(3,8);flash=1;A.sfx('boom')}}
  hemi.intensity=L.hemi[2]*(1+flash*2.2);
  // camera: behind, close side, or from the front
  const views=[[0,3.15,5.6,0,.42,-2.6],[3.6,1.9,2.9,0,.85,-.7],[-.7,2.1,-5.2,0,.75,1]],q=mode==='title'?[2.2,2.3,-4.9,0,1.0,1]:mode==='hang'?[1.9,.9,3.8,0,-1.05,-.6]:(mode==='fall'&&modeT>1.9)||mode==='over'?[2.4,4.4,9.5,0,1.9,-1]:mode==='fall'?[0,6.2,3.4,0,-2,-.4]:fx.heli>0?[1.6,3.5,8.6,0,1.9,-2]:views[cam];
  const fx0=mode==='fall'||mode==='over'?walker.position.x-x*.5:0;const fy=mode==='fall'||mode==='over'?walker.position.y+2-y:0,cp=v3(x*.5+fx0+q[0]-lean*.35,y+q[1]+fy*.93,z+q[2]),cl=v3(x*.6+fx0+q[3]+lean*.25,y+q[4]+fy,z+q[5]);if(mode==='title')cp.x+=Math.sin(clock*.25)*1.6;
  if(!camP||fade>.95){camP=cp.clone();camL=cl.clone()}const e=1-Math.exp(-dt*(mode==='fall'?9:5));camP.x+=(cp.x-camP.x)*e;camP.y+=(cp.y-camP.y)*e;camL.x+=(cl.x-camL.x)*e;camL.y+=(cl.y-camL.y)*e;
  // follow forward exactly, ease only the offset
  look+=((q[2])-look)*e;camP.z=z+look;camL.z+=(cl.z-camL.z)*Math.min(1,e*3);
  const sh=shakeA*.12+quake*.05+(fx.storm>0?.015:0);cam3.position.copy(camP).add(v3(rand(-1,1)*sh,rand(-1,1)*sh,0));cam3.up.set(Math.sin(lean*.22),1,0);cam3.lookAt(camL);
  gl.render(scene3,cam3);
  // where names go on the flat layer
  labels=loads.filter(l=>l.on||l.t<l.dur).map(l=>{const o=l.o.getWorldPosition(v3(0,0,0));o.y+=l.k==='crate'?-.8:.62;o.project(cam3);return{x:(o.x+1)*W/2,y:(1-o.y)*H/2-(l.k!=='crate'&&Math.abs(l.r)<1.3&&Math.abs(l.r)>1?40:0),l}});
}

// ---------- flat layer: weather, names, HUD ----------
const drops=Array.from({length:150},()=>[Math.random(),Math.random(),rand(.5,1)]);
function weather(c){
  const L=LOOKS[level%LOOKS.length],rain=L.rain||fx.storm>0,g=clamp(gust*.5,-1.4,1.4);
  if(rain){c.strokeStyle='#dfeaf566';c.lineWidth=2.5;c.beginPath();for(const d of drops){d[1]+=.055*d[2];d[0]+=g*.006;if(d[1]>1){d[1]=-.05;d[0]=Math.random()}d[0]=(d[0]+1)%1;const x=d[0]*W,y=d[1]*H;c.moveTo(x,y);c.lineTo(x+g*16,y+58*d[2])}c.stroke()}
  if(L.snow&&!rain){c.fillStyle='#ffffffd8';for(const d of drops){d[1]+=.0045*d[2];d[0]+=Math.sin(clock+d[2]*20)*.0006+g*.004;if(d[1]>1){d[1]=-.02;d[0]=Math.random()}d[0]=(d[0]+1)%1;c.beginPath();c.arc(d[0]*W,d[1]*H,d[2]*6,0,7);c.fill()}}
  if(Math.abs(gust)>1.2){c.strokeStyle='#ffffff70';c.lineWidth=5;c.lineCap='round';const s=Math.sign(gust);for(let i=0;i<9;i++){const x=((i*197+clock*2300*s)%1500+1500)%1500-200,y=520+i*83;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*90,y-16,x+s*190,y+6);c.stroke()}}
  if(flash>0){c.fillStyle=`rgba(235,242,255,${flash*.5})`;c.fillRect(0,0,W,H)}
  // danger: the edges close in when you are about to fall
  const dz=mode==='walk'?clamp((Math.abs(th)-.38)*2.2,0,1):mode==='hang'?.6:0;if(dz>0){const q=c.createRadialGradient(W/2,H/2,520,W/2,H/2,1080);q.addColorStop(0,'#b0000000');q.addColorStop(1,`rgba(150,0,16,${dz*(.55+Math.sin(clock*9)*.12)})`);c.fillStyle=q;c.fillRect(0,0,W,H)}
}
function facePic(c,id,x,y,rad,col){const f=faces.get(id);if(!f)return false;c.fillStyle=col;c.beginPath();c.arc(x,y,rad+5,0,7);c.fill();c.drawImage(f,x-rad,y-rad,rad*2,rad*2);return true}
function gauge(c){
  const x=W/2,y=452,r=128;c.lineCap='butt';c.lineWidth=26;const arc=(a,b,col)=>{c.strokeStyle=col;c.beginPath();c.arc(x,y,r,-Math.PI/2+a,-Math.PI/2+b);c.stroke()};
  c.lineWidth=38;arc(-1.36,1.36,'#120a2ecc');c.lineWidth=24;arc(-1.32,-.8,'#e5484d');arc(-.8,-.38,'#f5b83d');arc(-.38,.38,'#35c27a');arc(.38,.8,'#f5b83d');arc(.8,1.32,'#e5484d');
  const a=clamp(th/FALL,-1,1)*1.32;c.strokeStyle='#120a2e';c.lineWidth=16;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r);c.stroke();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x,y,13,0,7);c.fill();
}
function hud(c){
  panel(30,70,W-60,120,'#120a2ecc');const left=Math.max(0,Math.ceil(seg.to-dist));
  txt(`${metres()}m`,W/2,116,66,'#ffd25d','center','Bungee',400);txt(mode==='roof'?'SAFE ON THE ROOF':`next roof ${left}m`,W/2,168,28,'#fff');
  txt(`Wire ${level+1}`,60,112,36,'#fff','left');txt(LOOKS[level%LOOKS.length].name,60,154,24,'#ffffffcc','left','Rubik',700);txt(`best ${best}m`,W-60,112,34,'#ffe27a','right');txt(`saves ${saves}`,W-60,154,26,'#ffffffcc','right','Rubik',700);
  const bar=(x,s,label,col)=>{panel(x,204,500,64,'#120a2ecc');const f=clamp(charge[s]/need[s],0,1);if(f>.05){c.fillStyle=col;rr(x+8,212,484*f,48,20);c.fill()}txt(label,x+250,237,28,'#fff')};
  bar(30,'help',`😇 ${wins.help}  ·  type HELP + tap`,'#16a46a');bar(W-530,'troll',`😈 ${wins.troll}  ·  type TROLL + tap`,'#d6305a');
  if(A.topOf(pts.help).length)A.board(pts.help,names,30,284,330,'😇 TOP HELP',3,'#5dffb0');if(A.topOf(pts.troll).length)A.board(pts.troll,names,W-360,284,330,'😈 TOP TROLLS',3,'#ff9db1');
  if(mode==='walk'){gauge(c);
    const on=[[fx.storm,'⛈ STORM','#ff9db1'],[fx.quake,'🌋 EARTHQUAKE','#ff9db1'],[fx.shaky,'〰️ SHAKY WIRE','#ff9db1'],[fx.steady,'✋ STEADY HANDS','#5dffb0'],[fx.pole,'📏 LONG POLE','#5dffb0'],[fx.calm,'🧘 CALM WIRE','#5dffb0'],[fx.slow,'⏱ SLOW MOTION','#5dffb0'],[fx.balloons,'🎈 BALLOONS','#5dffb0'],[fx.heli,'🚁 HELICOPTER','#5dffb0']].filter(e=>e[0]>0);on.forEach(([a,n,col],i)=>txt(`${n} ${Math.ceil(a)}s`,W/2,520+i*42,32,col))}
  for(const {x,y,l} of labels){const ok=l.k==='dove',has=facePic(c,l.id,x,y-38,30,ok?'#5dffb0':'#ff3d5e');txt(l.name,clamp(x,110,W-110),has?y+14:y,27,ok?'#a8ffd3':'#ffb3c2')}
}
function entrance(c){
  const e=cine[0];if(!e||e.t<=0)return;const x=(e.t<.25?(e.t/.25-1):e.t>2.1?(e.t-2.1)/.3:0)*W*1.2,col=e.s==='help'?'#12966a':'#c81e45',Y=690;
  c.save();c.translate(x,Y-740);c.fillStyle='#120a2e';c.fillRect(-60,618,W+120,244);c.fillStyle=col;c.beginPath();c.moveTo(-60,640);c.lineTo(W+60,618);c.lineTo(W+60,842);c.lineTo(-60,862);c.fill();
  const has=facePic(c,e.id,150,740,92,'#fff'),mid=has?W/2+120:W/2,w=has?W-330:W-90;txt(e.name,mid,690,A.fit(e.name,w,56),'#fff');if(e.icon){const b=e.t<.6?1+Math.sin(e.t/.6*Math.PI)*.7:1+Math.sin(e.t*7)*.05;c.save();c.translate(W-105,628);c.rotate(Math.sin(e.t*5)*.14);drawGift(c,e.pic,e.icon,150*b);c.restore()}let z=92;c.font=`400 ${z}px Bungee`;while(z>30&&c.measureText(e.label).width>w)c.font=`400 ${z-=4}px Bungee`;txt(e.label,mid,780,z*(1+Math.max(0,.45-e.t)*.8),'#ffe27a','center','Bungee',400);c.restore();
}
// ⚡ list: 10 seconds out of every 40, like the other games
function legend(c){const o=A.P.get('legend');if(o==='off'||mode==='hang')return;const lt=clock%40,la=o==='always'||mode==='title'||mode==='over'?1:clamp(Math.min(lt,10-lt)*2,0,1);if(la<=0)return;
  c.globalAlpha=la;panel(60,1510,W-120,344,'#000c');txt('😇 HELP',330,1544,30,'#5dffb0','left');txt('😈 TROLL',W-100,1544,30,'#ff9db1','right');TIERS.forEach((q,i)=>{const y=1586+i*39;const im=giftPic({name:TIER_GIFTS[i]});if(picReady(im)){c.save();c.translate(112,y-2);drawGift(c,im,'',30);c.restore();txt(`${q}+`,142,y,28,'#ffd25d','left')}else txt(`⚡ ${q}+`,100,y,28,'#ffd25d','left');txt(HELP[i],330,y,28,'#fff','left');txt(TROLL[i],W-100,y,28,'#fff','right')});c.globalAlpha=1}
function draw(c){
  c.clearRect(0,0,W,H);
  if(!T3){A.title('HIGH WIRE');txt(failed||'Loading the city…',W/2,H/2,failed?34:46,'#fff');return}
  weather(c);if(fade>0){c.fillStyle=`rgba(255,255,255,${fade})`;c.fillRect(0,0,W,H)}
  if(mode!=='title')hud(c);
  if(confettiN>0){for(let i=0;i<confettiN;i++)conf.push({x:rand(0,W),y:rand(-600,0),v:rand(350,700),s:rand(10,20),col:pick(RAIN),r:rand(0,6)});confettiN=0}
  for(const q of conf){q.y+=q.v/60;c.save();c.translate(q.x+Math.sin(q.y/60+q.r)*24,q.y);c.rotate(q.y/70+q.r);c.fillStyle=q.col;c.fillRect(-q.s/2,-q.s/4,q.s,q.s/2);c.restore()}conf=conf.filter(q=>q.y<H);
  if(mode==='title'){
    txt('HIGH WIRE',W/2,300,140,'#fff','center','Bungee',400);txt('Walk between skyscrapers. Don\'t look down.',W/2,404,40,'#fff');txt('Chat keeps you steady 😇 or tips you over 😈',W/2,462,36,'#ffe27a');
    panel(80,1300,W-160,176,'#000b');txt(touch?'Drag left / right to balance':'◀ ▶ balance    ▲ run    ▼ crouch',W/2,1346,36,'#fff');txt(touch?'TAP TO START':'CLICK OR PRESS SPACE',W/2,1420,56,Math.floor(clock*2)%2?'#5dffb0':'#ffe27a','center','Bungee',400);
  }
  if(mode==='hang'){const f=clamp(hang.up/hang.need,0,1);panel(80,1400,W-160,290,'#000c');txt(touch?'TAP TAP TAP!':'MASH SPACE!',W/2,1462,84,Math.floor(clock*8)%2?'#ffe27a':'#fff','center','Bungee',400);txt('Helpers: tap to pull them up!',W/2,1540,40,'#5dffb0');c.fillStyle='#ffffff26';rr(130,1580,W-260,46,23);c.fill();c.fillStyle='#35c27a';if(f>.05){rr(130,1580,(W-260)*f,46,23);c.fill()}txt(`${Math.ceil(Math.max(0,hang.left))}s before the grip slips`,W/2,1658,32,'#ffb3c2')}
  if(mode==='over'){const a=A.topOf(pts.help)[0],b=A.topOf(pts.troll)[0];panel(70,560,W-140,640,'#120a2eee');
    txt('YOU FELL!',W/2,650,96,'#ff8a5c','center','Bungee',400);txt('(the parachute worked)',W/2,722,32,'#ffffffcc');txt(`${metres()}m`,W/2,816,120,'#ffd25d','center','Bungee',400);txt(record?'NEW RECORD!':`best ${best}m`,W/2,904,42,record?'#ff8fc0':'#fff');
    if(a)txt(`😇 Best helper: ${names.get(a[0])}`,W/2,972,36,'#5dffb0');if(b)txt(`😈 Biggest troll: ${names.get(b[0])}`,W/2,1024,36,'#ff9db1');txt(`😇 ${wins.help} : ${wins.troll} 😈`,W/2,1084,40,'#fff');if(modeT>1.2&&Math.floor(clock*2)%2)txt(touch?'TAP TO TRY AGAIN':'PRESS SPACE TO TRY AGAIN',W/2,1150,44,'#5dffb0','center','Bungee',400)}
  legend(c);if(mode!=='over'&&mode!=='title')giftPops(c,Math.min(.05,clock-popClock));popClock=clock;entrance(c);
}
let failed='',popClock=0;
reset();
if(A.P.has('test'))window.WIRE={get s(){return{mode,th,om,dist,seg,level,fx,loads:loads.length,saves,hang,quality,pend:pend.length,wins,u,torque:loadTorque(),gust,wob,noise,jet:jet&&jet.visible&&jet.position.x>-14}},key,press,jump(d){dist=d},jet(v){jetT=v},power,look:applyLook,get gl(){return gl}};
A.start({
  title:'High Wire',clean:true,music:'space',chatWords:['help','troll','HELP 😇','TROLL 😈'],cpuPace:2.2,cpuCount:5,bannerY:1300,update,draw,
  onChat(u,x){if(/troll|😈/i.test(x))join(u,'troll',true);else if(/help|😇/i.test(x))join(u,'help',true);else if(!side.has(u.id))return;tap(u,2)},
  onLike:tap,onJoin(u){if(!side.has(u.id))join(u,'help',true);tap(u,15)},onPower:power
});
for(const n of [5,30,300]){const b=document.createElement('button');b.textContent='⚡ '+n;b.onclick=e=>{e.stopPropagation();b.blur();const who=pick(['NovaKid','LunaBee','MoonMax','CosmoJay']);power({id:who.toLowerCase(),name:who},n,0,{name:pick({5:['Finger Heart'],30:['Doughnut'],300:['Anniversary Cake']}[n]),count:1})};document.getElementById('panel').insertBefore(b,document.getElementById('autoBtn'))}
import('../../lib/three/three.module.min.js').then(m=>{T3=m;try{build()}catch(e){T3=null;throw e}}).catch(e=>{console.error(e);failed='3D could not start. Turn on graphics acceleration in Chrome settings.'});
