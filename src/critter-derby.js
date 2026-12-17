// title: Critter Derby
// about: Cheer for a runner 1 to 6, taps make it faster
// tag: Race
// search: Critter Derby is a racing game for a TikTok LIVE stream where six cartoon critters race to the finish. Viewers type 1 to 6 to cheer for a runner and their taps speed it up. Lightning power-ups give sprints, stumbles for the leader and super speed. A cute animal race overlay.
// art: <rect width="100" height="100" fill="#6bbf59"/><g stroke="#fff" stroke-width="1.2" opacity=".7"><line x1="0" y1="33" x2="100" y2="33"/><line x1="0" y1="66" x2="100" y2="66"/></g><rect x="86" y="0" width="5" height="100" fill="#fff"/><circle cx="62" cy="18" r="9" fill="#ff8c42"/><circle cx="40" cy="50" r="9" fill="#a0a0ff"/><circle cx="70" cy="82" r="9" fill="#ffd25d"/><circle cx="65" cy="15" r="2" fill="#222"/><circle cx="43" cy="47" r="2" fill="#222"/><circle cx="73" cy="79" r="2" fill="#222"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const R=[['FOX','#ff8c42'],['BUNNY','#f0f0ff'],['FROG','#5dd65d'],['DUCK','#ffd25d'],['PANDA','#ddd'],['PIG','#ff9ec4']];
let pos,vel,cheer,fans,state,stT,winner,sprint,stumble,names=new Map(),wins=[0,0,0,0,0,0],pts=new Map();
function reset(){pos=R.map(()=>0);vel=R.map(()=>0);cheer=R.map(()=>0);fans=new Map();state='pick';stT=15;winner=-1;sprint=R.map(()=>0);stumble=R.map(()=>0)}
const runnerOf=u=>fans.has(u.id)?fans.get(u.id):-1;
A.start({
  title:'Critter Derby',music:'battle',howto:'Type 1 to 6 to cheer a runner · tap to make it faster',
  chatWords:()=>String(1+Math.floor(rand(0,6))),
  powers:[['SPRINT','your runner sprints 5s'],['CARROT','your runner jumps ahead'],['BANANA PEEL','the leader stumbles 4s'],['SUPER SPEED','big jump + sprint 10s']],
  bannerY:1460,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);const m=text.trim().match(/^([1-6])\b/);if(m&&state!=='done'){fans.set(u.id,+m[1]-1);A.sfx('tick')}},
  onLike(u,n){const r=runnerOf(u);if(r<0||state!=='race')return;vel[r]+=n*.7;cheer[r]+=n},
  onPower(u,total,tier){names.set(u.id,u.name);let r=runnerOf(u);if(r<0){r=Math.floor(rand(0,6));fans.set(u.id,r)}
    if(tier===0){sprint[r]=5;A.banner(`⚡ ${u.name}: ${R[r][0]} SPRINTS!`,R[r][1])}
    else if(tier===1){pos[r]=Math.min(pos[r]+50,760);A.banner(`⚡ ${u.name} fed ${R[r][0]} a CARROT!`,R[r][1])}
    else if(tier===2){const lead=pos.indexOf(Math.max(...pos.filter((_,i)=>i!==r)));stumble[lead]=4;A.banner(`⚡ ${u.name}: ${R[lead][0]} slips on a BANANA!`,'#ffd25d')}
    else{pos[r]=Math.min(pos[r]+60,760);sprint[r]=10;A.banner(`⚡ ${u.name}: ${R[r][0]} SUPER SPEED!`,R[r][1])}},
  update(dt){stT-=dt;
    if(state==='pick'){A.phase(0);if(stT<=0){state='race';A.sfx('power')}}
    else if(state==='race'){let lead=0;
      for(let i=0;i<6;i++){sprint[i]=Math.max(0,sprint[i]-dt);stumble[i]=Math.max(0,stumble[i]-dt);
        const sp=(12+vel[i])*(sprint[i]>0?2:1)*(stumble[i]>0?.2:1)+rand(0,8);pos[i]+=sp*dt;vel[i]*=Math.pow(.3,dt);lead=Math.max(lead,pos[i]);
        if(pos[i]>=800&&winner<0){winner=i;state='done';stT=8;if(!A.warm())wins[i]++;for(const [id,r] of fans)if(r===i)pts.set(id,(pts.get(id)||0)+10);A.sfx('win')}}
      A.phase(lead>600?2:1)}
    else{A.phase(0);if(stT<=0)reset()}},
  draw(c){
    A.bg('#6bbf59','#2f6b26');A.title('CRITTER DERBY',state==='pick'?`PICK A RUNNER · ${Math.ceil(stT)}s`:state==='race'?'RACE!':'');A.howto();
    const top=380,lh=150,x0=150;
    for(let i=0;i<6;i++){const y=top+i*lh;c.fillStyle=i%2?'#5aa84a':'#62b352';c.fillRect(0,y,W,lh);
      const x=x0+pos[i],yy=y+lh/2+Math.sin(performance.now()/90+i)*(state==='race'?8:0);
      txt(String(i+1),50,y+lh/2,50,'#fff','center','Bungee',400);
      c.fillStyle=R[i][1];c.beginPath();c.ellipse(x,yy,56,44,0,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(x+26,yy-12,7,0,7);c.fill();
      if(stumble[i]>0)txt('💫',x,yy-60,40);if(sprint[i]>0)txt('💨',x-80,yy,44);
      txt(R[i][0],x,yy+62,24,'#fff');
      const nf=[...fans.values()].filter(v=>v===i).length;txt(`${nf} fans · ${wins[i]}W`,W-40,y+30,22,'#fff','right','Rubik',700)}
    c.fillStyle='#fff';c.fillRect(x0+800,top,14,lh*6);
    if(state==='done'&&winner>=0){panel(80,820,W-160,200,'#000d');txt(`${R[winner][0]} WINS!`,W/2,900,80,R[winner][1],'center','Bungee',400);txt('Fans get +10 points',W/2,975,34,'#fff')}
    A.board(pts,names,200,1300,W-400,'🏆 TOP FANS',3);
  }
});
