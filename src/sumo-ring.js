// title: Sumo Ring
// about: Join as a ball, bump others out of the ring
// tag: Battle royale
// search: Sumo Ring is a bumper battle royale for a TikTok LIVE stream. Viewers type JOIN to drop a ball with their name into a ring, and taps give their ball a dash that bumps others. The last ball inside the ring wins. Lightning power-ups make your ball heavy, give a mega dash or a bounce shield. A bumper ball arena overlay.
// art: <rect width="100" height="100" fill="#3a1d1d"/><circle cx="50" cy="55" r="38" fill="#e8d2a6" stroke="#b03a2e" stroke-width="4"/><circle cx="38" cy="50" r="9" fill="#3fa9ff"/><circle cx="60" cy="60" r="9" fill="#ff5d8f"/><circle cx="55" cy="40" r="9" fill="#ffd25d"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const CX=W/2,CY=1000,RR=430,COL=['#3fa9ff','#ff5d8f','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ff5df0','#c0ff5d','#ffffff'];
let balls,state,stT,winner,names=new Map(),wins=new Map(),shrink=1;
function reset(){balls=new Map();state='join';stT=20;winner=null;shrink=1}
function join(u){names.set(u.id,u.name);if(state!=='join'||balls.has(u.id)||balls.size>=16)return;const a=rand(0,6.28),r=rand(0,RR*.6);
  balls.set(u.id,{id:u.id,x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,vx:0,vy:0,r:44,col:COL[balls.size%COL.length],heavy:0,shield:0,out:false});A.sfx('join')}
function dash(b,power){if(!b||b.out||state!=='fight')return;let t=null,bd=1e9;for(const o of balls.values())if(o!==b&&!o.out){const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<bd){bd=d;t=o}}
  const a=t?Math.atan2(t.y-b.y,t.x-b.x):rand(0,6.28);b.vx+=Math.cos(a)*power;b.vy+=Math.sin(a)*power}
A.start({
  title:'Sumo Ring',music:'battle',howto:'Type JOIN to enter the ring · tap to dash and bump!',
  chatWords:['join','JOIN'],cpuCount:8,
  powers:[['HEAVY','harder to push 10s'],['MEGA DASH','huge dash'],['BOUNCE SHIELD','bounce back from the edge once'],['TITAN','heavy + shield + dash']],
  bannerY:1600,legendY:1660,reset,
  onChat(u,text){if(/join|in|🙋/i.test(text))join(u)},
  onLike(u,n){if(state==='join')join(u);dash(balls.get(u.id),Math.min(n,20)*28)},
  onPower(u,total,tier){const b=balls.get(u.id);if(!b){join(u);return}
    if(tier===0||tier===3)b.heavy=10;if(tier===1||tier===3)dash(b,900);if(tier===2||tier===3)b.shield=1;
    A.banner(`⚡ ${u.name}: ${['HEAVY','MEGA DASH','BOUNCE SHIELD','TITAN'][tier]}!`,b.col)},
  update(dt){stT-=dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(balls.size>=2){state='fight';stT=60}else stT=10}return}
    if(state==='done'){A.phase(0);if(stT<=0)reset();return}
    shrink=Math.max(.45,1-(60-Math.max(0,stT))/60*.55);const R=RR*shrink;
    const live=[...balls.values()].filter(b=>!b.out);
    for(const b of live){b.heavy=Math.max(0,b.heavy-dt);if(A.isCpu(b.id)&&Math.random()<dt*.8)dash(b,rand(200,500));
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.pow(.4,dt);b.vy*=Math.pow(.4,dt);
      const d=Math.hypot(b.x-CX,b.y-CY);if(d>R){if(b.shield){b.shield=0;const a=Math.atan2(b.y-CY,b.x-CX);b.x=CX+Math.cos(a)*(R-10);b.y=CY+Math.sin(a)*(R-10);b.vx*=-1;b.vy*=-1}else{b.out=true;A.sfx('boom')}}}
    for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<a.r+b.r&&d>0){const nx=dx/d,ny=dy/d,ov=a.r+b.r-d,ma=a.heavy>0?3:1,mb=b.heavy>0?3:1;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const imp=-1.8*rv/(1/ma+1/mb);a.vx-=imp*nx/ma;a.vy-=imp*ny/ma;b.vx+=imp*nx/mb;b.vy+=imp*ny/mb;A.sfx('tick')}}}
    const alive=live.filter(b=>!b.out);A.phase(alive.length<=3?2:1);
    if(alive.length<=1){state='done';stT=8;winner=alive[0]||null;if(winner&&!A.isCpu(winner.id))wins.set(winner.id,(wins.get(winner.id)||0)+1);A.sfx('win')}},
  draw(c){
    A.bg('#3a1d1d','#120808');A.title('SUMO RING',state==='join'?`JOIN NOW · ${Math.ceil(stT)}s · ${balls.size} in`:state==='fight'?`${[...balls.values()].filter(b=>!b.out).length} LEFT`:'');A.howto();
    const R=RR*shrink;c.fillStyle='#e8d2a6';c.beginPath();c.arc(CX,CY,R+20,0,7);c.fill();c.strokeStyle='#b03a2e';c.lineWidth=16;c.beginPath();c.arc(CX,CY,R,0,7);c.stroke();
    for(const b of balls.values()){if(b.out)continue;c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,b.r*(b.heavy>0?1.25:1),0,7);c.fill();
      if(b.shield){c.strokeStyle='#5dd5ff';c.lineWidth=8;c.stroke()}txt((names.get(b.id)||'?')[0].toUpperCase(),b.x,b.y+2,36,'#fff','center','Bungee',400);txt(names.get(b.id)||'',b.x,b.y-b.r-20,24,'#fff')}
    if(state==='join'&&!balls.size)txt('Type JOIN!',CX,CY,80,'#b03a2e','center','Bungee',400);
    if(state==='done'){panel(80,880,W-160,220,'#000d');txt('CHAMPION!',W/2,950,70,'#ffd25d','center','Bungee',400);txt(winner?names.get(winner.id):'Nobody',W/2,1040,56,'#fff')}
    A.board(wins,names,200,1480,W-400,'🏆 CHAMPIONS',2);
  }
});
