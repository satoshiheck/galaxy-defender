// title: Stick Brawl
// about: Join the line, beat the champion, stay king of the ring
// tag: Battle
// search: Stick Brawl is a king of the ring fighting game for a TikTok LIVE stream. Viewers type FIGHT to join the line, then two stick fighters battle while their fans tap to power their punches. The winner stays on as champion and the next challenger steps up. Lightning power-ups heal, give a power punch or a super move.
// art: <rect width="100" height="100" fill="#2a1a1a"/><g stroke-width="5" stroke-linecap="round" fill="none"><g stroke="#ff5d5d"><circle cx="30" cy="30" r="8"/><path d="M30 38 L30 62 L22 82 M30 62 L38 82 M30 46 L48 42"/></g><g stroke="#3fa9ff"><circle cx="70" cy="30" r="8"/><path d="M70 38 L70 62 L62 82 M70 62 L78 82 M70 46 L54 50"/></g></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const FL=330,FR=750,GY=1080;
let line,f,state,stT,winner,crowns=new Map(),streak=new Map(),names=new Map(),hits=[],round=0;
function reset(){line=line||[];f=[null,null];state='wait';stT=3;winner=null}
function fighter(id,side){return{id,hp:100,x:side?FR:FL,side,pose:0,poseT:0,cool:rand(.4,.9),heal:0,power:0,stun:0}}
function enqueue(u){names.set(u.id,u.name);if(line.includes(u.id)||(f[0]&&f[0].id===u.id)||(f[1]&&f[1].id===u.id)||line.length>=20)return;line.push(u.id);A.sfx('join')}
function hit(a,b,dmg,kind){if(state!=='fight'||!a||!b)return;a.pose=kind;a.poseT=.25;dmg=Math.min(dmg,25);b.hp=Math.max(0,b.hp-dmg);b.x+=(b.side?1:-1)*dmg*1.5;b.stun=.15;
  hits.push({x:(a.x+b.x)/2,y:GY-250+rand(-30,30),t:.5,text:kind===3?'SUPER!':dmg>=10?'POW!':pick(['BAM','WHAM','THWACK','BOP'])});A.sfx(dmg>=10?'big':'boom');
  if(b.hp<=0){state='ko';stT=4;winner=a;const s=(streak.get(a.id)||0)+1;streak.set(a.id,s);if(!A.isCpu(a.id))crowns.set(a.id,Math.max(crowns.get(a.id)||0,s));streak.delete(b.id);A.banner(`🥊 ${names.get(a.id)} K.O.s ${names.get(b.id)}!`,'#ffd25d')}}
function mine(id){return f[0]&&f[0].id===id?0:f[1]&&f[1].id===id?1:-1}
A.start({
  title:'Stick Brawl',music:'battle',howto:'Type FIGHT to join the line · tap or type PUNCH to hit when it\'s your turn!',
  chatWords:()=>pick(['fight','punch','kick','punch']),cpuCount:8,cpuPace:.6,
  powers:[['HEAL','+20 health'],['POWER PUNCH','a big hit'],['SUPER MOVE','big hit + heal'],['ULTIMATE','two big hits + heal']],
  bannerY:1340,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(/fight|join|me\b|🥊/i.test(text))enqueue(u);const i=mine(u.id);if(i>=0&&/punch|kick|hit|pow/i.test(text))hit(f[i],f[1-i],rand(3,6),/kick/i.test(text)?2:1)},
  onLike(u,n){const i=mine(u.id);if(i>=0)hit(f[i],f[1-i],Math.min(n,20)*.35,1);else if(state==='wait'||line.length<2)enqueue(u)},
  onPower(u,total,tier){const i=mine(u.id);if(i<0){enqueue(u);return}const me=f[i],op=f[1-i];
    if(tier===0||tier>=2)me.hp=Math.min(100,me.hp+20);if(tier===1)hit(me,op,14,1);if(tier===2)hit(me,op,18,3);if(tier===3){hit(me,op,18,3);setTimeout(()=>hit(me,op,18,3),600)}
    A.banner(`⚡ ${u.name}: ${['HEAL','POWER PUNCH','SUPER MOVE','ULTIMATE'][tier]}!`,'#ffd25d')},
  update(dt){stT-=dt;for(const h of hits){h.t-=dt;h.y-=dt*60}hits=hits.filter(h=>h.t>0);
    if(state==='wait'){A.phase(0);if(stT<=0){if(!f[0]&&line.length)f[0]=fighter(line.shift(),0);if(!f[1]&&line.length)f[1]=fighter(line.shift(),1);if(f[0]&&f[1]){state='fight';stT=45;round++;A.sfx('power')}else stT=1}return}
    if(state==='ko'){A.phase(0);if(stT<=0){const keep=winner;f=[null,null];keep.hp=Math.max(keep.hp,60);keep.x=FL;keep.side=0;f[0]=keep;state='wait';stT=2}return}
    A.phase(Math.min(f[0].hp,f[1].hp)<30?2:1);
    for(const [i,me] of f.entries()){const op=f[1-i];me.poseT=Math.max(0,me.poseT-dt);me.stun=Math.max(0,me.stun-dt);
      const home=i?FR:FL;me.x+=(home-me.x)*dt*2;
      // both fighters swing on their own a little, so the ring is never still
      me.cool-=dt;if(me.cool<=0){me.cool=rand(.7,1.4);if(Math.random()<.7)hit(me,op,rand(1,3),Math.random()<.5?1:2)}}
    if(stT<=0){const w=f[0].hp>=f[1].hp?f[0]:f[1];hit(w,w===f[0]?f[1]:f[0],0,1);state='ko';stT=4;winner=w;const s=(streak.get(w.id)||0)+1;streak.set(w.id,s);if(!A.isCpu(w.id))crowns.set(w.id,Math.max(crowns.get(w.id)||0,s))}},
  draw(c){
    A.bg('#3a1a1a','#100606');A.title('STICK BRAWL',state==='fight'?`ROUND ${round} · ${Math.ceil(stT)}s`:line.length?`${line.length} in line`:'type FIGHT');A.howto();
    c.fillStyle='#d9b08a';c.beginPath();c.moveTo(80,GY);c.lineTo(W-80,GY);c.lineTo(W-20,GY+120);c.lineTo(20,GY+120);c.fill();
    c.strokeStyle='#fff';c.lineWidth=6;for(const y of [GY-300,GY-200,GY-100]){c.beginPath();c.moveTo(80,y);c.lineTo(W-80,y);c.stroke()}c.fillStyle='#8a5a3a';c.fillRect(60,GY-330,24,330);c.fillRect(W-84,GY-330,24,330);
    f.forEach((me,i)=>{if(!me)return;const col=i?'#3fa9ff':'#ff5d5d',dir=i?-1:1,x=me.x,ko=state==='ko'&&me!==winner,t=performance.now()/150;
      c.save();c.translate(x,GY);if(ko){c.rotate(dir*-1.3)}c.strokeStyle=col;c.lineWidth=14;c.lineCap='round';c.lineJoin='round';
      const bob=Math.sin(t+i)*6;c.beginPath();c.arc(0,-260+bob,34,0,7);c.stroke();
      c.beginPath();c.moveTo(0,-226+bob);c.lineTo(0,-110);c.moveTo(0,-110);c.lineTo(-40*dir,0);c.moveTo(0,-110);c.lineTo(me.pose===2&&me.poseT>0?110*dir:40*dir,me.pose===2&&me.poseT>0?-120:0);
      const punch=(me.pose===1||me.pose===3)&&me.poseT>0;c.moveTo(0,-200+bob);c.lineTo(punch?120*dir:46*dir,punch?-200:-170+bob);c.lineTo(punch?150*dir:60*dir,punch?-200:-215+bob);
      c.moveTo(0,-200+bob);c.lineTo(-30*dir,-150+bob);c.lineTo(20*dir,-200+bob);c.stroke();
      c.fillStyle=col;c.beginPath();c.arc(punch?150*dir:60*dir,punch?-200:-215+bob,16,0,7);c.fill();c.restore();
      const bx=i?W/2+30:60,bw=W/2-90;panel(bx,330,bw,120,'#000a');txt((streak.get(me.id)?'👑 ':'')+names.get(me.id),bx+bw/2,365,A.fit(names.get(me.id)||'',bw-60,32),col);
      c.fillStyle='#333';A.rr(bx+20,400,bw-40,30,15);c.fill();c.fillStyle=me.hp>30?'#2bd67b':'#ff5d5d';A.rr(bx+20,400,(bw-40)*me.hp/100,30,15);c.fill()});
    if(state==='fight')txt('VS',W/2,390,50,'#ffd25d','center','Bungee',400);
    for(const h of hits){c.globalAlpha=clamp(h.t*2.5,0,1);txt(h.text,h.x,h.y,h.text==='SUPER!'?90:60,'#ffd25d','center','Bungee',400);c.globalAlpha=1}
    if(state==='ko'){txt('K.O.!',W/2,640,160,'#ff5d5d','center','Bungee',400);txt(`${names.get(winner.id)} stays champion!`,W/2,770,A.fit(`${names.get(winner.id)} stays champion!`,W-120,48),'#fff')}
    if(state==='wait'&&!f[0]&&!line.length)txt('Type FIGHT!',W/2,700,100,'#ffd25d','center','Bungee',400);
    panel(60,1230,W-120,80,'#000a');txt(line.length?'NEXT UP: '+line.slice(0,4).map(id=>names.get(id)).join(' · '):'type FIGHT to join the line',W/2,1270,A.fit(line.length?'NEXT UP: '+line.slice(0,4).map(id=>names.get(id)).join(' · '):'type FIGHT to join the line',W-160,30),'#fff');
    A.board(crowns,names,200,1420,W-400,'👑 BEST WIN STREAKS',3);
  }
});
