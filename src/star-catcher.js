// title: Star Catcher
// about: Stars fall, taps move the basket, catch them all
// tag: Co-op · Arcade
// search: Star Catcher is a co-op arcade game for a TikTok LIVE stream. Stars rain down and the crowd's taps make a basket chase the nearest star, while chatting LEFT or RIGHT nudges it. Catch enough stars to fill the night sky. Lightning power-ups widen the basket, slow time and bring a star shower. A falling stars catching overlay.
// art: <rect width="100" height="100" fill="#14143a"/><polygon points="30,20 33,28 41,28 35,33 37,41 30,36 23,41 25,33 19,28 27,28" fill="#ffd25d"/><polygon points="70,36 72,41 77,41 73,44 75,49 70,46 65,49 67,44 63,41 68,41" fill="#ffd25d"/><path d="M34 78 L66 78 L62 90 L38 90Z" fill="#c97b3a"/><rect x="32" y="74" width="36" height="5" fill="#e09a5a"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let stars,bx,target,wide=0,slow=0,caught,missed,goal,lvl,boost=0,catchers=new Map(),names=new Map(),sparks=[],lastHelper=null;
function reset(){stars=[];bx=W/2;target=W/2;caught=0;missed=0;goal=30;lvl=1}
function spawn(gold){stars.push({x:rand(80,W-80),y:300,vy:rand(220,380)+lvl*20,gold,rot:rand(0,6)})}
function star(c,x,y,r,col,rot){c.fillStyle=col;c.beginPath();for(let k=0;k<10;k++){const a=rot+k*Math.PI/5,rr=k%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}
A.start({
  title:'Star Catcher',music:'space',howto:'Taps steer the basket to stars · chat LEFT or RIGHT to nudge',
  chatWords:['left','right','catch'],
  powers:[['BIG BASKET','basket x2 wide 15s'],['SLOW TIME','stars fall slow 15s'],['STAR SHOWER','10 golden stars'],['MAGNET','big basket + slow + shower']],
  bannerY:620,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);lastHelper=u;if(/\b(left|l)\b|⬅/i.test(text))target=Math.max(100,target-160);else if(/\b(right|r)\b|➡/i.test(text))target=Math.min(W-100,target+160)},
  onLike(u,n){names.set(u.id,u.name);lastHelper=u;boost=Math.min(3,boost+n*.05);const s=stars.filter(s=>s.y<1600).sort((a,b)=>b.y-a.y)[0];if(s)target=s.x},
  onPower(u,total,tier){names.set(u.id,u.name);if(tier===0||tier===3)wide=15;if(tier===1||tier===3)slow=15;if(tier>=2)for(let i=0;i<10;i++)setTimeout(()=>spawn(true),i*200);
    A.banner(`⚡ ${u.name}: ${['BIG BASKET','SLOW TIME','STAR SHOWER','MAGNET'][tier]}!`,'#ffd25d')},
  update(dt){wide=Math.max(0,wide-dt);slow=Math.max(0,slow-dt);boost=Math.max(0,boost-dt*.5);
    if(Math.random()<dt*(1+lvl*.3))spawn(Math.random()<.08);
    bx+=(target-bx)*Math.min(1,dt*(2+boost*3));
    const bw=wide>0?360:200;
    for(const s of stars){s.y+=s.vy*dt*(slow>0?.4:1);s.rot+=dt;if(s.y>1600&&s.y<1660&&Math.abs(s.x-bx)<bw/2){s.done=1;caught+=s.gold?5:1;A.sfx(s.gold?'power':'tick');
      for(let i=0;i<8;i++)sparks.push({x:s.x,y:1620,vx:rand(-200,200),vy:rand(-300,-100),t:.6});if(lastHelper)catchers.set(lastHelper.id,(catchers.get(lastHelper.id)||0)+(s.gold?5:1))}
      else if(s.y>1700&&!s.done){s.done=1;missed++}}
    stars=stars.filter(s=>!s.done);for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}sparks=sparks.filter(p=>p.t>0);
    if(caught>=goal){lvl++;goal+=30+lvl*10;A.sfx('win');A.banner(`LEVEL ${lvl}! The sky is brighter!`,'#ffd25d')}
    A.phase(slow>0||wide>0?2:stars.length>6?1:0)},
  draw(c){
    A.bg('#14143a','#2a1a5a');for(let i=0;i<Math.min(caught,200);i++){c.fillStyle='#ffffffaa';c.fillRect((i*137)%W,300+((i*89)%900),4,4)}
    A.title('STAR CATCHER',`LEVEL ${lvl} · ${caught}/${goal}`);A.howto();
    for(const s of stars)star(c,s.x,s.y,s.gold?44:30,s.gold?'#ffd700':'#fff4a8',s.rot);
    for(const p of sparks){c.globalAlpha=p.t*1.5;c.fillStyle='#ffd25d';c.fillRect(p.x,p.y,8,8)}c.globalAlpha=1;
    const bw=wide>0?360:200;c.fillStyle='#c97b3a';c.beginPath();c.moveTo(bx-bw/2,1610);c.lineTo(bx+bw/2,1610);c.lineTo(bx+bw/2-30,1700);c.lineTo(bx-bw/2+30,1700);c.fill();c.fillStyle='#e09a5a';c.fillRect(bx-bw/2-10,1600,bw+20,20);
    if(slow>0)txt(`SLOW TIME ${Math.ceil(slow)}s`,W/2,330,32,'#5dd5ff');
    A.board(catchers,names,620,360,400,'⭐ TOP CATCHERS',3);
  }
});
