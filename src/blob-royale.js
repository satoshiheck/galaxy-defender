// title: Blob Royale
// about: Join as a blob, eat smaller blobs, be the biggest to win
// tag: Battle royale
// search: Blob Royale is an eat or be eaten battle royale for a TikTok LIVE stream. Viewers type JOIN to spawn a blob with their name. Blobs eat food and smaller blobs to grow. Taps feed your blob and lightning power-ups give growth, speed or a shield. Biggest blob at the end wins.
// art: <rect width="100" height="100" fill="#0e2a24"/><circle cx="40" cy="50" r="24" fill="#2bd67b"/><circle cx="74" cy="34" r="12" fill="#ff5d8f"/><circle cx="72" cy="74" r="8" fill="#ffd25d"/><g fill="#fff8"><circle cx="15" cy="20" r="3"/><circle cx="85" cy="55" r="3"/><circle cx="20" cy="85" r="3"/></g>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const X0=40,X1=W-40,Y0=300,Y1=1460,COL=['#2bd67b','#ff5d8f','#3fa9ff','#ffd25d','#b07bff','#ff8c42','#5dfff0','#ff5df0','#c0ff5d','#ff4040'];
let blobs,food,state,stT,winner,names=new Map(),wins=new Map();
const rad=b=>Math.sqrt(b.m)*5.2;
function reset(){blobs=new Map();food=Array.from({length:70},()=>({x:rand(X0+20,X1-20),y:rand(Y0+20,Y1-20)}));state='join';stT=15;winner=null}
function join(u){names.set(u.id,u.name);if(blobs.has(u.id)||blobs.size>=24||state==='done')return;
  blobs.set(u.id,{id:u.id,x:rand(X0+80,X1-80),y:rand(Y0+80,Y1-80),vx:0,vy:0,m:state==='play'?12:20,col:COL[blobs.size%COL.length],tx:0,ty:0,tt:0,fast:0,shield:state==='play'?3:0});A.sfx('join')}
A.start({
  title:'Blob Royale',music:'battle',howto:'Type JOIN to spawn a blob · tap to feed it · eat smaller blobs!',
  chatWords:['join','JOIN'],cpuCount:8,
  powers:[['GROW','+15 size'],['SPEED','fast for 6s'],['SHIELD','can\'t be eaten 8s'],['GIANT','+40 size + shield']],
  bannerY:370,legendY:1690,reset,
  onChat(u,text){if(/join|in\b|🙋/i.test(text))join(u)},
  onLike(u,n){if(!blobs.has(u.id))join(u);const b=blobs.get(u.id);if(b&&state==='play')b.m=Math.min(b.m+Math.min(n,20)*.08,400)},
  onPower(u,total,tier){if(!blobs.has(u.id))join(u);const b=blobs.get(u.id);if(!b)return;
    if(tier===0)b.m+=15;if(tier===1)b.fast=6;if(tier===2)b.shield=8;if(tier===3){b.m+=40;b.shield=8}
    A.banner(`⚡ ${u.name}: ${['GROW','SPEED','SHIELD','GIANT'][tier]}!`,b.col)},
  update(dt){stT-=dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(blobs.size>=2){state='play';stT=90}else stT=8}}
    if(state==='done'){A.phase(0);if(stT<=0)reset();return}
    const list=[...blobs.values()];
    for(const b of list){b.fast=Math.max(0,b.fast-dt);b.shield=Math.max(0,b.shield-dt);b.tt-=dt;
      if(b.tt<=0){b.tt=rand(.6,1.4);let best=null,bd=1e9;
        for(const o of list)if(o!==b&&o.m*1.2<b.m&&!o.shield){const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<bd&&d<420){bd=d;best=o}}
        if(!best)for(const f of food){const d=Math.hypot(f.x-b.x,f.y-b.y);if(d<bd){bd=d;best=f}}
        let threat=null;for(const o of list)if(o!==b&&b.m*1.2<o.m&&Math.hypot(o.x-b.x,o.y-b.y)<260)threat=o;
        if(threat){b.tx=b.x-(threat.x-b.x);b.ty=b.y-(threat.y-b.y)}else if(best){b.tx=best.x;b.ty=best.y}else{b.tx=rand(X0,X1);b.ty=rand(Y0,Y1)}}
      const sp=(b.fast?2:1)*clamp(260/Math.sqrt(b.m/10),70,260),a=Math.atan2(b.ty-b.y,b.tx-b.x);
      b.vx+=(Math.cos(a)*sp-b.vx)*dt*3;b.vy+=(Math.sin(a)*sp-b.vy)*dt*3;b.x=clamp(b.x+b.vx*dt,X0+rad(b),X1-rad(b));b.y=clamp(b.y+b.vy*dt,Y0+rad(b),Y1-rad(b));
      for(let i=food.length-1;i>=0;i--){const f=food[i];if(Math.hypot(f.x-b.x,f.y-b.y)<rad(b)){food.splice(i,1);b.m+=1.5}}
      if(state==='play')b.m=Math.max(10,b.m-b.m*.004*dt);}
    while(food.length<70)food.push({x:rand(X0+20,X1-20),y:rand(Y0+20,Y1-20)});
    if(state==='play'){for(const a of list)for(const b of list){if(a===b||!blobs.has(a.id)||!blobs.has(b.id))continue;
      if(a.m>b.m*1.2&&!b.shield&&Math.hypot(a.x-b.x,a.y-b.y)<rad(a)-rad(b)*.4){a.m+=b.m*.8;blobs.delete(b.id);A.sfx('boom');A.banner(`${names.get(a.id)} ate ${names.get(b.id)}!`,a.col)}}
      const left=[...blobs.values()];A.phase(stT<15||left.length<=3?2:1);
      if(left.length<=1||stT<=0){state='done';stT=8;winner=left.sort((x,y)=>y.m-x.m)[0]||null;if(winner&&!A.isCpu(winner.id))wins.set(winner.id,(wins.get(winner.id)||0)+1);A.sfx('win')}}},
  draw(c){
    A.bg('#0e2a24','#06120f');A.title('BLOB ROYALE',state==='join'?`JOIN NOW · ${Math.ceil(stT)}s · ${blobs.size} in`:state==='play'?`${blobs.size} LEFT · ${Math.ceil(stT)}s`:'');A.howto();
    panel(X0,Y0,X1-X0,Y1-Y0,'#0a1f1acc');c.strokeStyle='#ffffff0d';c.lineWidth=2;for(let x=X0;x<X1;x+=60){c.beginPath();c.moveTo(x,Y0);c.lineTo(x,Y1);c.stroke()}for(let y=Y0;y<Y1;y+=60){c.beginPath();c.moveTo(X0,y);c.lineTo(X1,y);c.stroke()}
    for(const f of food){c.fillStyle='#ffffffaa';c.beginPath();c.arc(f.x,f.y,6,0,7);c.fill()}
    const list=[...blobs.values()].sort((a,b)=>a.m-b.m);
    for(const b of list){const r=rad(b),wob=Math.sin(performance.now()/200+b.x)*2;c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,r+wob,0,7);c.fill();c.lineWidth=6;c.strokeStyle=b.shield?'#5dd5ff':'#0006';c.stroke();
      c.fillStyle='#fff';for(const s of [-1,1]){c.beginPath();c.arc(b.x+s*r*.3,b.y-r*.15,r*.18,0,7);c.fill()}c.fillStyle='#111';for(const s of [-1,1]){c.beginPath();c.arc(b.x+s*r*.3+b.vx*.01,b.y-r*.15+b.vy*.01,r*.09,0,7);c.fill()}
      txt(names.get(b.id)||'',b.x,b.y+r*.4,clamp(r*.35,16,40),'#fff')}
    if(state==='join'&&!blobs.size)txt('Type JOIN!',W/2,880,90,'#2bd67b','center','Bungee',400);
    if(state==='done'){panel(80,760,W-160,240,'#000e');txt(winner?'BIGGEST BLOB!':'NO WINNER',W/2,840,66,'#ffd25d','center','Bungee',400);if(winner)txt(names.get(winner.id),W/2,930,56,winner.col)}
    A.board(wins,names,200,1500,W-400,'🏆 BLOB KINGS',2);
  }
});
