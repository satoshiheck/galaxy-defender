// title: Tank Tussle
// about: Join as a tank, blast the others, last tank rolling wins
// tag: Battle royale
// search: Tank Tussle is a tank battle royale for a TikTok LIVE stream. Viewers type JOIN to roll a tank with their name into the arena. Tanks aim and fire at each other on their own, and taps fire extra shells. Lightning power-ups repair, give rapid fire or a shield. Last tank standing wins.
// art: <rect width="100" height="100" fill="#3a4a2a"/><rect x="22" y="50" width="40" height="24" rx="4" fill="#7bdc3a"/><circle cx="42" cy="52" r="11" fill="#5aa02a"/><rect x="42" y="48" width="34" height="7" fill="#5aa02a"/><circle cx="84" cy="51" r="5" fill="#ffd25d"/><rect x="18" y="72" width="48" height="6" rx="3" fill="#222"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const X0=50,X1=W-50,Y0=310,Y1=1440,COL=['#7bdc3a','#ff5d8f','#3fa9ff','#ffd25d','#b07bff','#ff8c42','#5dfff0','#ff5df0','#c0ff5d','#ffffff'];
let tanks,shells,booms,state,stT,winner,names=new Map(),wins=new Map(),rocks=[];
function reset(){tanks=new Map();shells=[];booms=[];state='join';stT=18;winner=null;rocks=Array.from({length:6},()=>({x:rand(X0+150,X1-150),y:rand(Y0+150,Y1-150),r:rand(40,70)}))}
function join(u){names.set(u.id,u.name);if(state!=='join'||tanks.has(u.id)||tanks.size>=14)return;
  tanks.set(u.id,{id:u.id,x:rand(X0+60,X1-60),y:rand(Y0+60,Y1-60),a:rand(0,6.3),ta:0,hp:100,col:COL[tanks.size%COL.length],cool:rand(1,2),rapid:0,shield:0,tx:0,ty:0,mt:0});A.sfx('join')}
function fire(t){if(!t||t.hp<=0||state!=='fight')return;shells.push({x:t.x+Math.cos(t.ta)*50,y:t.y+Math.sin(t.ta)*50,vx:Math.cos(t.ta)*700,vy:Math.sin(t.ta)*700,from:t.id,life:1.6});A.sfx('shoot')}
A.start({
  title:'Tank Tussle',music:'battle',howto:'Type JOIN to roll in · tap to fire extra shells!',
  chatWords:['join','JOIN','fire'],cpuCount:8,
  powers:[['REPAIR','+30 health'],['RAPID FIRE','fires fast 6s'],['SHIELD','blocks hits 6s'],['FORTRESS','repair + shield']],
  bannerY:370,legendY:1690,reset,
  onChat(u,text){if(/join|in\b|🙋/i.test(text))join(u);else if(/fire|boom|shoot/i.test(text))fire(tanks.get(u.id))},
  onLike(u,n){if(state==='join')join(u);const t=tanks.get(u.id);if(t&&t.cool>.35)t.cool=.35},
  onPower(u,total,tier){const t=tanks.get(u.id);if(!t){join(u);return}if(t.hp<=0)return;
    if(tier===0||tier===3)t.hp=Math.min(100,t.hp+30);if(tier===1)t.rapid=6;if(tier===2||tier===3)t.shield=6;
    A.banner(`⚡ ${u.name}: ${['REPAIR','RAPID FIRE','SHIELD','FORTRESS'][tier]}!`,t.col)},
  update(dt){stT-=dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(tanks.size>=2){state='fight';stT=90}else stT=10}return}
    if(state==='done'){A.phase(0);for(const b of booms)b.t-=dt;if(stT<=0)reset();return}
    const live=[...tanks.values()].filter(t=>t.hp>0);
    for(const t of live){t.rapid=Math.max(0,t.rapid-dt);t.shield=Math.max(0,t.shield-dt);t.mt-=dt;
      if(t.mt<=0){t.mt=rand(1.5,3);t.tx=rand(X0+60,X1-60);t.ty=rand(Y0+60,Y1-60)}
      let tg=null,bd=1e9;for(const o of live)if(o!==t){const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}}
      const ma=Math.atan2(t.ty-t.y,t.tx-t.x);let da=((ma-t.a+Math.PI*3)%(Math.PI*2))-Math.PI;t.a+=clamp(da,-2*dt,2*dt);
      const nx=t.x+Math.cos(t.a)*110*dt,ny=t.y+Math.sin(t.a)*110*dt;if(!rocks.some(r=>Math.hypot(r.x-nx,r.y-ny)<r.r+36)){t.x=clamp(nx,X0+40,X1-40);t.y=clamp(ny,Y0+40,Y1-40)}else t.mt=0;
      if(tg){const want=Math.atan2(tg.y-t.y,tg.x-t.x);let d2=((want-t.ta+Math.PI*3)%(Math.PI*2))-Math.PI;t.ta+=clamp(d2,-3*dt,3*dt)}
      t.cool-=dt;if(t.cool<=0){fire(t);t.cool=t.rapid>0?.3:rand(1.4,2.2)}}
    for(const s of shells){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.x<X0||s.x>X1||s.y<Y0||s.y>Y1)s.life=0;
      if(rocks.some(r=>Math.hypot(r.x-s.x,r.y-s.y)<r.r)){s.life=0;booms.push({x:s.x,y:s.y,t:.3,r:30})}
      for(const t of live){if(t.id===s.from||s.life<=0)continue;if(Math.hypot(t.x-s.x,t.y-s.y)<38){s.life=0;booms.push({x:s.x,y:s.y,t:.4,r:45});if(!t.shield){t.hp-=14;A.sfx('boom');if(t.hp<=0){booms.push({x:t.x,y:t.y,t:.8,r:110});A.sfx('big');A.banner(`💥 ${names.get(s.from)} took out ${names.get(t.id)}!`,'#ff8c42')}}}}}
    shells=shells.filter(s=>s.life>0);for(const b of booms)b.t-=dt;booms=booms.filter(b=>b.t>0);
    const alive=[...tanks.values()].filter(t=>t.hp>0);A.phase(alive.length<=3?2:1);
    if(alive.length<=1||stT<=0){state='done';stT=8;winner=alive.sort((a,b)=>b.hp-a.hp)[0]||null;if(winner&&!A.isCpu(winner.id))wins.set(winner.id,(wins.get(winner.id)||0)+1);A.sfx('win')}},
  draw(c){
    A.bg('#3a4a2a','#141a0e');A.title('TANK TUSSLE',state==='join'?`JOIN NOW · ${Math.ceil(stT)}s · ${tanks.size} in`:state==='fight'?`${[...tanks.values()].filter(t=>t.hp>0).length} LEFT · ${Math.ceil(stT)}s`:'');A.howto();
    panel(X0,Y0,X1-X0,Y1-Y0,'#4a5a32');c.fillStyle='#55683a';for(let i=0;i<40;i++){c.beginPath();c.arc(X0+((i*197)%(X1-X0)),Y0+((i*331)%(Y1-Y0)),18,0,7);c.fill()}
    for(const r of rocks){c.fillStyle='#7a7a6a';c.beginPath();c.arc(r.x,r.y,r.r,0,7);c.fill();c.fillStyle='#9a9a88';c.beginPath();c.arc(r.x-r.r*.3,r.y-r.r*.3,r.r*.4,0,7);c.fill()}
    for(const t of tanks.values()){if(t.hp<=0){c.fillStyle='#222a';c.beginPath();c.arc(t.x,t.y,30,0,7);c.fill();continue}
      c.save();c.translate(t.x,t.y);c.rotate(t.a);c.fillStyle='#222';c.fillRect(-36,-30,72,12);c.fillRect(-36,18,72,12);c.fillStyle=t.col;A.rr(-32,-22,64,44,8);c.fill();c.restore();
      c.save();c.translate(t.x,t.y);c.rotate(t.ta);c.fillStyle='#0005';c.fillRect(0,-6,52,12);c.fillStyle=t.col;c.beginPath();c.arc(0,0,18,0,7);c.fill();c.restore();
      if(t.shield){c.strokeStyle='#5dd5ff';c.lineWidth=6;c.beginPath();c.arc(t.x,t.y,50,0,7);c.stroke()}
      c.fillStyle='#0008';c.fillRect(t.x-36,t.y-62,72,10);c.fillStyle=t.hp>50?'#2bd67b':t.hp>25?'#ffd25d':'#ff5d5d';c.fillRect(t.x-36,t.y-62,72*t.hp/100,10);txt(names.get(t.id)||'',t.x,t.y-80,22,'#fff')}
    for(const s of shells){c.fillStyle='#ffd25d';c.beginPath();c.arc(s.x,s.y,8,0,7);c.fill()}
    for(const b of booms){c.globalAlpha=clamp(b.t*2.5,0,1);c.fillStyle='#ff8c42';c.beginPath();c.arc(b.x,b.y,b.r*(1.3-b.t),0,7);c.fill();c.globalAlpha=1}
    if(state==='join'&&!tanks.size)txt('Type JOIN!',W/2,880,90,'#7bdc3a','center','Bungee',400);
    if(state==='done'){panel(80,760,W-160,240,'#000e');txt(winner?'LAST TANK ROLLING!':'NO WINNER',W/2,840,54,'#ffd25d','center','Bungee',400);if(winner)txt(names.get(winner.id),W/2,930,56,winner.col)}
    A.board(wins,names,200,1490,W-400,'🏆 TANK ACES',2);
  }
});
