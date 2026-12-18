// title: Stair Climb
// about: The whole chat climbs 1000 stairs together before they crumble
// tag: Co-op
// search: Stair Climb is a team challenge for a TikTok LIVE stream. Every tap and every CLIMB in chat moves the climber up a giant staircase toward 1000 steps, but the stairs crumble if the chat goes quiet. Lightning power-ups give boosts, an elevator or a jetpack. Top climbers show on the board.
// art: <rect width="100" height="100" fill="#ff9a5d"/><path d="M0 100 L0 80 L20 80 L20 60 L40 60 L40 40 L60 40 L60 20 L80 20 L80 0 L100 0 L100 100 Z" fill="#5a3a7a"/><circle cx="50" cy="30" r="6" fill="#fff"/><rect x="46" y="34" width="8" height="8" fill="#3fa9ff"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
let step,goal,level,shown,idle,jet,party,help=new Map(),names=new Map(),clouds=Array.from({length:8},()=>({x:rand(0,W),y:rand(300,1400),s:rand(.5,1.2)}));
function reset(){step=0;level=1;goal=1000;shown=0;idle=0;jet=0;party=0}
function up(u,n){names.set(u.id,u.name);if(party>0)return;step=Math.min(goal,step+n);idle=0;if(!A.isCpu(u.id))help.set(u.id,(help.get(u.id)||0)+n);
  if(Math.floor((step-n)/100)<Math.floor(step/100)&&step<goal){A.sfx('win');A.banner(`🚩 CHECKPOINT ${Math.floor(step/100)*100}!`,'#ffd25d')}
  if(step>=goal){party=8;A.sfx('win');A.banner(`🏆 THE CHAT CLIMBED ${goal} STAIRS!`,'#2bd67b')}}
A.start({
  title:'Stair Climb',music:'space',howto:'Tap or type CLIMB to go up · if chat goes quiet, stairs crumble!',
  chatWords:['climb','CLIMB','up','go up'],cpuPace:.7,
  powers:[['+10 STEPS','a little boost'],['+40 STEPS','big boost'],['ELEVATOR','+120 steps'],['JETPACK','+250 steps']],
  bannerY:1380,legendY:1640,reset,
  onChat(u,text){if(/climb|up|go|🧗|⬆/i.test(text))up(u,2)},
  onLike(u,n){up(u,Math.max(1,Math.round(Math.min(n,30)/3)))},
  onPower(u,total,tier){const n=[10,40,120,250][tier];if(tier>=2)jet=3;up(u,n);A.banner(`⚡ ${u.name}: ${['+10 STEPS','+40 STEPS','ELEVATOR','JETPACK'][tier]}!`,'#ffd25d')},
  update(dt){shown+=(step-shown)*Math.min(1,dt*4);jet=Math.max(0,jet-dt);for(const c of clouds){c.x-=dt*20*c.s;if(c.x<-200){c.x=W+200;c.y=rand(300,1400)}}
    if(party>0){A.phase(1);party-=dt;if(party<=0){level++;goal=1000*level;}return}
    idle+=dt;if(idle>4&&step>0&&step%100!==0){step=Math.max(Math.floor(step/100)*100,step-dt*3)} // crumbles back to the last checkpoint
    A.phase(goal-step<150?2:idle>4?0:1)},
  draw(c){
    const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,`hsl(${220-level*20},70%,${40-Math.min(20,shown/goal*20)}%)`);sky.addColorStop(1,'#ff9a5d');c.fillStyle=sky;c.fillRect(0,0,W,H);
    for(const cl of clouds){c.fillStyle='#ffffff55';c.beginPath();c.arc(cl.x,cl.y,60*cl.s,0,7);c.arc(cl.x+60*cl.s,cl.y+10,45*cl.s,0,7);c.arc(cl.x-55*cl.s,cl.y+12,40*cl.s,0,7);c.fill()}
    A.title('STAIR CLIMB',`LEVEL ${level} · ${Math.floor(step)} / ${goal}`);A.howto();
    // staircase scrolls so the climber stays in view
    const SW=120,SH=60,base=Math.floor(shown);
    for(let k=-6;k<10;k++){const s=base+k;if(s<0)continue;const x=W/2-80+k*SW-(shown-base)*SW,y=1250-k*SH+(shown-base)*SH;
      c.fillStyle=s%100===0?'#ffd25d':s%2?'#5a3a7a':'#6b4a8e';c.fillRect(x,y,SW,H);c.fillStyle='#ffffff22';c.fillRect(x,y,SW,8);
      if(s%10===0)txt(String(s),x+SW/2,y+34,26,'#fff','center','Bungee',400);
      if(s%100===0&&s>0){c.fillStyle='#fff';c.fillRect(x+SW/2-3,y-120,6,120);c.fillStyle='#ff5d5d';c.beginPath();c.moveTo(x+SW/2+3,y-120);c.lineTo(x+SW/2+60,y-100);c.lineTo(x+SW/2+3,y-80);c.fill()}}
    // climber
    const cx=W/2-20,cy=1250-6,b=Math.abs(Math.sin(performance.now()/120))*(idle<1?14:2);
    if(jet>0){for(let i=0;i<6;i++){c.fillStyle=i%2?'#ffd25d':'#ff5d2d';c.beginPath();c.arc(cx-10+rand(-8,8),cy-40+i*14,14-i*2,0,7);c.fill()}}
    c.fillStyle='#3fa9ff';A.rr(cx-26,cy-120-b,52,70,16);c.fill();c.fillStyle='#ffd2b0';c.beginPath();c.arc(cx,cy-150-b,30,0,7);c.fill();
    c.fillStyle='#ff5d5d';c.beginPath();c.arc(cx,cy-160-b,30,Math.PI,0);c.fill();c.fillStyle='#222';c.beginPath();c.arc(cx+10,cy-150-b,5,0,7);c.fill();
    c.strokeStyle='#23203a';c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(cx-10,cy-55-b);c.lineTo(cx-20+b,cy);c.moveTo(cx+10,cy-55-b);c.lineTo(cx+26-b,cy-20);c.stroke();
    // progress bar
    panel(60,1300,W-120,56,'#0008');c.fillStyle='#2bd67b';A.rr(66,1306,(W-132)*clamp(shown/goal,0,1),44,22);c.fill();txt(`${Math.round(shown/goal*100)}%`,W/2,1329,30,'#fff','center','Bungee',400);
    if(idle>4&&party<=0&&step%100!==0)txt('⚠️ STAIRS CRUMBLING! KEEP TAPPING!',W/2,330+0*Math.sin(performance.now()/100),40,'#ff5d5d','center','Bungee',400);
    if(party>0){panel(80,700,W-160,250,'#000c');txt('🎉 SUMMIT! 🎉',W/2,780,80,'#ffd25d','center','Bungee',400);txt(`next: ${1000*(level+1)} stairs`,W/2,880,44,'#fff')}
    A.board(help,names,200,1480,W-400,'🧗 TOP CLIMBERS',3);
  }
});
