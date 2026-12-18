// title: Marble Mayhem
// about: Drop your marble, bounce through the pegs, first to the bottom wins
// tag: Race
// search: Marble Mayhem is a marble race for a TikTok LIVE stream. Viewers type JOIN to drop a marble with their name, then it bounces down a board of pegs and spinners. Taps give your marble a nudge and lightning power-ups give boosts, a ghost mode or a turbo drop. First marble to the finish wins.
// art: <rect width="100" height="100" fill="#10243a"/><g fill="#5d7a99"><circle cx="20" cy="30" r="4"/><circle cx="50" cy="30" r="4"/><circle cx="80" cy="30" r="4"/><circle cx="35" cy="52" r="4"/><circle cx="65" cy="52" r="4"/><circle cx="20" cy="74" r="4"/><circle cx="50" cy="74" r="4"/><circle cx="80" cy="74" r="4"/></g><circle cx="42" cy="18" r="7" fill="#ff5d8f"/><circle cx="58" cy="40" r="7" fill="#3fa9ff"/><circle cx="28" cy="62" r="7" fill="#ffd25d"/><rect y="90" width="100" height="10" fill="#fff"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const TOP=330,FIN=1440,GR=520,MR=22,COL=['#ff5d8f','#3fa9ff','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ff5df0','#c0ff5d','#ffffff','#ff4040','#40ffa0'];
const pegs=[];for(let r=0;r<11;r++)for(let i=0;i<(r%2?8:9);i++)pegs.push({x:90+i*112+(r%2?56:0),y:TOP+130+r*90,r:13});
const spin=[{x:300,y:TOP+560,a:0,s:1.6},{x:780,y:TOP+760,a:1,s:-1.9}];
let ms,state,stT,winner,names=new Map(),wins=new Map();
function reset(){ms=new Map();state='join';stT=15;winner=null}
function join(u){names.set(u.id,u.name);if(state!=='join'||ms.has(u.id)||ms.size>=30)return;ms.set(u.id,{id:u.id,x:rand(120,W-120),y:TOP+rand(10,60),vx:rand(-40,40),vy:0,col:COL[ms.size%COL.length],ghost:0,turbo:0});A.sfx('join')}
function nudge(m,p){if(!m||state!=='race')return;m.vx+=rand(-1,1)*p;m.vy+=p*.6}
A.start({
  title:'Marble Mayhem',music:'battle',howto:'Type JOIN to drop a marble · tap to nudge it',
  chatWords:['join','JOIN','go'],cpuCount:8,
  powers:[['BOOST','a strong push down'],['GHOST','pass through pegs 3s'],['TURBO','falls faster 4s'],['MEGA BOOST','ghost + turbo']],
  bannerY:370,legendY:1690,reset,
  onChat(u,text){if(/join|go|in\b|🙋/i.test(text))join(u)},
  onLike(u,n){if(state==='join')join(u);nudge(ms.get(u.id),Math.min(n,15)*14)},
  onPower(u,total,tier){let m=ms.get(u.id);if(!m){join(u);return}if(state!=='race')return;
    if(tier===0)m.vy+=300;if(tier===1||tier===3)m.ghost=3;if(tier===2||tier===3)m.turbo=4;
    A.banner(`⚡ ${u.name}: ${['BOOST','GHOST','TURBO','MEGA BOOST'][tier]}!`,m.col)},
  update(dt){stT-=dt;
    for(const s of spin)s.a+=s.s*dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(ms.size>=2){state='race';stT=60}else stT=8}return}
    if(state==='done'){A.phase(0);if(stT<=0)reset();return}
    const steps=3,h=dt/steps;let lead=TOP;
    for(let k=0;k<steps;k++)for(const m of ms.values()){if(m.done)continue;
      m.ghost=Math.max(0,m.ghost-h);m.turbo=Math.max(0,m.turbo-h);
      m.vy+=GR*(m.turbo>0?1.8:1)*h;const vmax=m.turbo>0?520:330;const sp=Math.hypot(m.vx,m.vy);if(sp>vmax){m.vx*=vmax/sp;m.vy*=vmax/sp}
      m.x+=m.vx*h;m.y+=m.vy*h;
      if(m.x<40+MR){m.x=40+MR;m.vx=Math.abs(m.vx)*.6}if(m.x>W-40-MR){m.x=W-40-MR;m.vx=-Math.abs(m.vx)*.6}
      if(!m.ghost){for(const p of pegs){const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy),mn=MR+p.r;if(d<mn&&d>0){const nx=dx/d,ny=dy/d;m.x=p.x+nx*mn;m.y=p.y+ny*mn;const vn=m.vx*nx+m.vy*ny;if(vn<0){m.vx-=1.55*vn*nx;m.vy-=1.55*vn*ny;m.vx+=rand(-25,25)}}}
        for(const s of spin){for(const sg of [-1,1]){const ex=s.x+Math.cos(s.a)*130*sg,ey=s.y+Math.sin(s.a)*130*sg;const t=clamp(((m.x-s.x)*(ex-s.x)+(m.y-s.y)*(ey-s.y))/(130*130),0,1),px=s.x+(ex-s.x)*t,py=s.y+(ey-s.y)*t,dx=m.x-px,dy=m.y-py,d=Math.hypot(dx,dy);
          if(d<MR+8&&d>0){const nx=dx/d,ny=dy/d;m.x=px+nx*(MR+8);m.y=py+ny*(MR+8);const vn=m.vx*nx+m.vy*ny;if(vn<0){m.vx-=1.7*vn*nx;m.vy-=1.7*vn*ny}m.vx+=-ny*s.s*60;m.vy+=nx*s.s*60}}}}
      // marbles bump each other
      for(const o of ms.values()){if(o===m||o.done)continue;const dx=m.x-o.x,dy=m.y-o.y,d=Math.hypot(dx,dy);if(d<MR*2&&d>0){const nx=dx/d,ny=dy/d,ov=(MR*2-d)/2;m.x+=nx*ov;m.y+=ny*ov;o.x-=nx*ov;o.y-=ny*ov}}
      if(m.y>FIN&&!m.done){m.done=true;if(!winner){winner=m;if(!A.isCpu(m.id))wins.set(m.id,(wins.get(m.id)||0)+1);A.sfx('win');state='done';stT=7}}
      if(A.isCpu(m.id)&&Math.random()<h*.3)nudge(m,120);
    }
    for(const m of ms.values())lead=Math.max(lead,m.y);A.phase(lead>FIN-300?2:1);
    if(stT<=0&&state==='race'){state='done';stT=6;A.sfx('lose')}},
  draw(c){
    A.bg('#10243a','#060f1a');A.title('MARBLE MAYHEM',state==='join'?`JOIN NOW · ${Math.ceil(stT)}s · ${ms.size} in`:state==='race'?'GO GO GO!':'');A.howto();
    panel(30,TOP-10,W-60,FIN-TOP+40,'#0b1a2bcc');
    for(const p of pegs){c.fillStyle='#5d7a99';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();c.fillStyle='#ffffff55';c.beginPath();c.arc(p.x-4,p.y-4,4,0,7);c.fill()}
    for(const s of spin){c.save();c.translate(s.x,s.y);c.rotate(s.a);c.fillStyle='#ff8c42';A.rr(-130,-8,260,16,8);c.fill();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,12,0,7);c.fill()}
    for(let i=0;i<20;i++){c.fillStyle=i%2?'#fff':'#111';c.fillRect(40+i*50,FIN,50,24)}txt('FINISH',W/2,FIN+48,34,'#fff','center','Bungee',400);
    for(const m of ms.values()){if(m.done&&m!==winner)continue;c.globalAlpha=m.ghost>0?.45:1;c.fillStyle=m.col;c.beginPath();c.arc(m.x,m.y,MR,0,7);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.arc(m.x-7,m.y-7,7,0,7);c.fill();c.globalAlpha=1;
      if(m.turbo>0){c.strokeStyle='#ffd25d';c.lineWidth=5;c.beginPath();c.arc(m.x,m.y,MR+6,0,7);c.stroke()}
      txt(names.get(m.id)||'',m.x,m.y-MR-16,20,'#fff')}
    if(state==='join'&&!ms.size)txt('Type JOIN!',W/2,800,90,'#ffd25d','center','Bungee',400);
    if(state==='done'){panel(80,700,W-160,240,'#000e');txt(winner?'WINNER!':'NO FINISH',W/2,780,70,'#ffd25d','center','Bungee',400);if(winner)txt(names.get(winner.id),W/2,870,56,winner.col)}
    A.board(wins,names,200,1545,W-400,'🏆 MARBLE CHAMPS',2);
  }
});
