// title: Lava Rise
// about: The lava keeps rising, tap together to cool it
// tag: Co-op · Survival
// search: Lava Rise is a co-op survival game for a TikTok LIVE stream. Lava rises toward a little village and every tap from viewers cools it back down, while chatting adds water. Each minute it rises faster. Lightning power-ups drop water bombs, freeze the lava and build a dam. A rising lava challenge overlay.
// art: <rect width="100" height="100" fill="#2a1030"/><rect x="0" y="60" width="100" height="40" fill="#ff5d1e"/><path d="M0 60 Q12 52 25 60 T50 60 T75 60 T100 60 V66 H0Z" fill="#ffb02e"/><rect x="38" y="28" width="24" height="18" fill="#c9a37a"/><polygon points="34,30 50,16 66,30" fill="#a0522d"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let lava,speed,time,frozen,dam,over,best=0,cool=new Map(),names=new Map(),drops=[];
function reset(){lava=0;speed=2;time=0;frozen=0;dam=0;over=0}
function cooldown(u,n){if(over)return;lava=Math.max(0,lava-n*(dam>0?1.5:1));if(u){names.set(u.id,u.name);cool.set(u.id,(cool.get(u.id)||0)+n)}if(drops.length<60)drops.push({x:rand(100,W-100),y:300,t:1})}
A.start({
  title:'Lava Rise',music:'space',howto:'Tap to cool the lava · chat WATER to splash · survive!',
  chatWords:['water','💧','WATER'],
  powers:[['WATER BOMB','lava drops 10%'],['ICE BLAST','lava frozen 10s'],['DAM','taps work x1.5 for 30s'],['MONSOON','lava drops 40% + freeze']],
  bannerY:860,legendY:1600,reset,
  onChat(u,text){if(/water|💧|splash|cool/i.test(text))cooldown(u,1.5)},
  onLike(u,n){cooldown(u,n*.25)},
  onPower(u,total,tier){
    if(tier===0){cooldown(u,10);A.banner(`⚡ ${u.name}: WATER BOMB!`,'#5dd5ff')}
    else if(tier===1){frozen=10;A.banner(`⚡ ${u.name}: ICE BLAST!`,'#bfefff')}
    else if(tier===2){dam=30;A.banner(`⚡ ${u.name} built a DAM!`,'#ffd25d')}
    else{cooldown(u,40);frozen=10;A.banner(`⚡ ${u.name}: MONSOON!`,'#5dd5ff')}},
  update(dt){
    for(const d of drops){d.y+=dt*900;d.t-=dt}drops=drops.filter(d=>d.t>0);
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    time+=dt;speed=2+time/60*1.2;frozen=Math.max(0,frozen-dt);dam=Math.max(0,dam-dt);
    if(frozen<=0)lava+=speed*dt;A.phase(lava>70?2:lava>35?1:0);
    if(lava>=100){lava=100;over=8;best=Math.max(best,time);A.sfx('lose')}},
  draw(c){
    A.bg('#2a1030','#100410');A.title('LAVA RISE',`SURVIVED ${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')} · BEST ${Math.floor(best)}s`);A.howto();
    // village
    const gy=1250;for(let i=0;i<5;i++){const x=150+i*190;c.fillStyle='#c9a37a';c.fillRect(x-60,gy-110,120,110);c.fillStyle='#a0522d';c.beginPath();c.moveTo(x-80,gy-100);c.lineTo(x,gy-180);c.lineTo(x+80,gy-100);c.fill();c.fillStyle='#ffd25d';c.fillRect(x-20,gy-80,40,40)}
    c.fillStyle='#5a4a3a';c.fillRect(0,gy,W,30);
    // lava rises from the bottom toward the village
    const top=H-(H-gy+40)*(lava/100)-120;
    c.fillStyle=frozen>0?'#7fb8d8':'#ff5d1e';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=40)c.lineTo(x,top+Math.sin(x/60+performance.now()/300)*14);c.lineTo(W,H);c.fill();
    c.fillStyle=frozen>0?'#bfefff':'#ffb02e';c.fillRect(0,top+14,W,10);
    for(const d of drops){c.fillStyle='#5dd5ff';c.beginPath();c.arc(d.x,d.y,10,0,7);c.fill()}
    panel(W-200,400,140,700);c.fillStyle=lava>70?'#ff3b1e':'#ff8c42';A.rr(W-180,420+660*(1-lava/100),100,660*lava/100,20);c.fill();txt(`${Math.floor(lava)}%`,W-130,1140,40,'#fff','center','Bungee',400);
    if(frozen>0)txt(`🧊 FROZEN ${Math.ceil(frozen)}s`,W/2,420,40,'#bfefff');if(dam>0)txt(`DAM x1.5 ${Math.ceil(dam)}s`,W/2,470,32,'#ffd25d');
    if(over){panel(80,700,W-160,220,'#000d');txt('THE LAVA WON!',W/2,770,70,'#ff5d1e','center','Bungee',400);txt(`Survived ${Math.floor(time)} seconds`,W/2,860,44,'#fff')}
    A.board(cool,names,60,520,420,'💧 TOP COOLERS',4);
  }
});
