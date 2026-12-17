// title: Fishing Frenzy
// about: Type CAST to fish, catch rare fish for points
// tag: Chill · Collect
// search: Fishing Frenzy is a relaxed fishing game for a TikTok LIVE stream. Viewers type CAST to drop a line with their name and reel in fish of different sizes, while taps make lines reel faster. Lightning power-ups bring a fish school, a golden hour with bigger fish for everyone and a whale event. A cozy fishing pond overlay.
// art: <rect width="100" height="100" fill="#ffcf8a"/><rect x="0" y="40" width="100" height="60" fill="#1d6fa3"/><path d="M0 40 Q12 36 25 40 T50 40 T75 40 T100 40" stroke="#bfe6ff" stroke-width="2" fill="none"/><line x1="60" y1="8" x2="60" y2="70" stroke="#333" stroke-width="1"/><ellipse cx="42" cy="72" rx="12" ry="6" fill="#ff8c42"/><polygon points="30,72 24,66 24,78" fill="#ff8c42"/><circle cx="47" cy="70" r="1.5" fill="#222"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const FISH=[['Minnow','#c0c0c0',1,60],['Clownfish','#ff8c42',3,70],['Bluegill','#3fa9ff',5,80],['Pufferfish','#ffd25d',8,90],['Rainbow trout','#ff9ec4',12,100],['Swordfish','#5d7bff',20,130],['Golden koi','#ffd700',40,120]];
let lines=new Map(),fish=[],catches=new Map(),names=new Map(),pops=[],golden=0,school=0,whale=0,t=0;
function reset(){}
function cast(u){names.set(u.id,u.name);if(lines.has(u.id)||lines.size>=10)return;lines.set(u.id,{x:rand(100,W-100),depth:0,target:rand(900,1550),reel:0,fish:null,wait:rand(2,5)});A.sfx('click')}
function rollFish(){const luck=golden>0?2:0;const i=Math.min(FISH.length-1,Math.floor(Math.pow(Math.random(),1.8)*(FISH.length-luck))+luck);return FISH[i]}
A.start({
  title:'Fishing Frenzy',music:'menu',howto:'Type CAST to fish · taps reel your line faster',
  chatWords:['cast','CAST','cast!'],cpuCount:6,
  powers:[['BAIT BUCKET','your next catch is bigger'],['FISH SCHOOL','lots of fish 20s'],['GOLDEN HOUR','bigger fish for all 30s'],['WHALE EVENT','a whale gives everyone points']],
  bannerY:620,legendY:1640,reset,
  onChat(u,text){if(/cast|fish|🎣/i.test(text))cast(u)},
  onLike(u,n){const l=lines.get(u.id);if(l)l.reel+=n*.08;else cast(u)},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0){cast(u);const l=lines.get(u.id);if(l)l.bait=1}else if(tier===1)school=20;else if(tier===2)golden=30;
    else{whale=6;for(const id of lines.keys())catches.set(id,(catches.get(id)||0)+15)}
    A.banner(`⚡ ${u.name}: ${['BAIT BUCKET','FISH SCHOOL','GOLDEN HOUR','WHALE EVENT'][tier]}!`,'#ffd25d')},
  update(dt){t+=dt;golden=Math.max(0,golden-dt);school=Math.max(0,school-dt);whale=Math.max(0,whale-dt);
    if(fish.length<(school>0?30:12)&&Math.random()<dt*3){const f=rollFish();fish.push({f,x:Math.random()<.5?-80:W+80,y:rand(900,1600),vx:0})}
    for(const f of fish){if(!f.vx)f.vx=(f.x<0?1:-1)*rand(60,140);f.x+=f.vx*dt}fish=fish.filter(f=>f.x>-120&&f.x<W+120);
    for(const [id,l] of lines){
      if(!l.fish){l.depth=Math.min(l.target,l.depth+dt*400);l.wait-=dt*(1+l.reel);if(l.wait<=0){let f=l.bait?FISH[Math.min(FISH.length-1,3+Math.floor(rand(0,3)))]:rollFish();l.fish=f;A.sfx('tick')}}
      else{l.depth-=dt*(250+l.reel*400);if(l.depth<=0){const [n,col,pts]=l.fish;catches.set(id,(catches.get(id)||0)+pts);pops.push({x:l.x,y:820,text:`${names.get(id)}: ${n} +${pts}`,col,t:2});if(pts>=20)A.sfx('win');else A.sfx('power');lines.delete(id)}}
      l.reel=Math.max(0,l.reel-dt)}
    for(const p of pops){p.y-=dt*50;p.t-=dt}pops=pops.filter(p=>p.t>0);
    A.phase(whale>0||golden>0?2:lines.size>3?1:0)},
  draw(c){
    A.bg(golden>0?'#ffb347':'#ffcf8a','#ffe8c0');
    c.fillStyle=golden>0?'#2a7ab0':'#1d6fa3';c.fillRect(0,860,W,H-860);
    c.strokeStyle='#bfe6ff';c.lineWidth=6;c.beginPath();for(let x=0;x<=W;x+=30)c.lineTo(x,860+Math.sin(x/50+t*2)*8);c.stroke();
    for(const {f,x,y,vx} of fish){const [,col,,size]=f;c.save();c.translate(x,y);c.scale(vx<0?-1:1,1);c.fillStyle=col;c.beginPath();c.ellipse(0,0,size*.6,size*.32,0,0,7);c.fill();
      c.beginPath();c.moveTo(-size*.55,0);c.lineTo(-size*.9,-size*.3);c.lineTo(-size*.9,size*.3);c.fill();c.fillStyle='#222';c.beginPath();c.arc(size*.35,-size*.06,5,0,7);c.fill();c.restore()}
    if(whale>0){c.fillStyle='#34527a';c.beginPath();c.ellipse(W/2,1350,380,150,0,0,7);c.fill();txt('🐋 WHALE! +15 for everyone fishing',W/2,1350,36,'#fff')}
    for(const [id,l] of lines){c.strokeStyle='#333';c.lineWidth=3;c.beginPath();c.moveTo(l.x,700);c.lineTo(l.x,860+l.depth);c.stroke();
      c.fillStyle='#ff5d5d';c.beginPath();c.arc(l.x,860+l.depth,10,0,7);c.fill();
      if(l.fish){const [,col]=l.fish;c.fillStyle=col;c.beginPath();c.ellipse(l.x,860+l.depth+20,30,16,1.57,0,7);c.fill()}
      txt(names.get(id)||'',l.x,680,24,'#5a3a10','center','Rubik',800)}
    for(const p of pops){c.globalAlpha=clamp(p.t,0,1);txt(p.text,p.x,p.y,A.fit(p.text,500,30),p.col)}c.globalAlpha=1;
    A.title('FISHING FRENZY',golden>0?`GOLDEN HOUR ${Math.ceil(golden)}s`:school>0?`FISH SCHOOL ${Math.ceil(school)}s`:'');A.howto();
    A.board(catches,names,60,300,420,'🎣 TOP ANGLERS',3);
    const list=FISH.map(f=>f[0]+' '+f[2]).join(' · ');txt(list,W/2,1870,A.fit(list,W-60,22),'#fff','center','Rubik',700);
  }
});
