// title: Hot Potato
// about: Pass the bomb before it blows, last one standing wins
// tag: Party
// search: Hot Potato is a party game for a TikTok LIVE stream. Viewers type IN to join, the bomb jumps between players, and the holder must type PASS to throw it on before the fuse runs out. Lightning power-ups give shields, add fuse time or pass the bomb instantly. A hot potato elimination overlay.
// art: <rect width="100" height="100" fill="#2b1206"/><circle cx="50" cy="58" r="26" fill="#222"/><rect x="46" y="24" width="8" height="12" fill="#555"/><path d="M50 24 Q58 12 66 14" stroke="#c97b5a" stroke-width="3" fill="none"/><circle cx="67" cy="13" r="5" fill="#ffd25d"/><circle cx="67" cy="13" r="2.5" fill="#ff5d2e"/><circle cx="42" cy="50" r="5" fill="#fff" opacity=".3"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
let players,holder,fuse,fuseMax,state,stT,out,names=new Map(),wins=new Map(),shield=new Map(),boomT=0,lastBoom='';
function reset(){players=[];holder=null;state='join';stT=25;out=[];boomT=0}
function join(u){names.set(u.id,u.name);if(state!=='join'||players.includes(u.id)||players.length>=16)return;players.push(u.id);A.sfx('join')}
function give(id){holder=id;A.sfx('tick')}
function pass(from){const others=players.filter(p=>p!==from);if(!others.length)return;give(pick(others))}
function newFuse(){fuseMax=rand(7,13)-Math.min(4,out.length*.4);fuse=fuseMax}
function explode(){
  if((shield.get(holder)||0)>0){shield.set(holder,0);A.banner(`🛡️ ${names.get(holder)}'s shield blocked the blast!`,'#5dd5ff');pass(holder);newFuse();return}
  A.sfx('big');boomT=1;lastBoom=names.get(holder);out.push(holder);players=players.filter(p=>p!==holder);
  if(players.length<=1){state='done';stT=8;const w=players[0];if(w&&!A.isCpu(w))wins.set(w,(wins.get(w)||0)+1);A.sfx('win');return}
  give(pick(players));newFuse();
}
A.start({
  title:'Hot Potato',music:'battle',howto:'Type IN to join · if you hold the bomb, type PASS!',
  chatWords:u=>pick(['in','pass','PASS','in!']),cpuCount:8,cpuPace:.8,
  powers:[['SHIELD','survive one blast'],['FUSE +5','more time on the fuse'],['INSTANT PASS','throw it right away'],['DOUBLE SHIELD','shield + pass now']],
  bannerY:1500,legendY:1630,reset,
  onChat(u,text){
    if(/\b(in|join|me)\b|🙋/i.test(text))join(u);
    if(state==='play'&&u.id===holder&&/\b(pass|throw|p)\b|👉/i.test(text)){pass(u.id);A.banner(`${u.name} passed it to ${names.get(holder)}!`,'#ffd25d')}
  },
  onLike(u){if(state==='join')join(u)},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0||tier===3){shield.set(u.id,1);A.banner(`⚡ ${u.name} got a SHIELD!`,'#5dd5ff')}
    if(tier===1&&state==='play'){fuse=Math.min(fuse+5,fuseMax+5);A.banner(`⚡ ${u.name}: FUSE +5!`,'#ffd25d')}
    if((tier===2||tier===3)&&state==='play'&&holder===u.id){pass(u.id);A.banner(`⚡ ${u.name}: INSTANT PASS!`,'#ff8c42')}
    else if(tier===2)A.banner(`⚡ ${u.name}: pass ready (use when you hold it)`,'#ff8c42');
  },
  update(dt){
    stT-=dt;boomT=Math.max(0,boomT-dt);
    if(state==='join'){A.phase(0);if(stT<=0){if(players.length>=3){state='play';give(pick(players));newFuse()}else stT=10}}
    else if(state==='play'){fuse-=dt;A.phase(fuse<3?2:1);if(fuse<=0)explode();
      if(A.isCpu(holder)&&Math.random()<dt*.5)pass(holder);}
    else{A.phase(0);if(stT<=0)reset()}
  },
  draw(c){
    A.bg('#2b1206','#120602');
    A.title('HOT POTATO',state==='join'?`JOIN NOW · ${Math.ceil(Math.max(0,stT))}s · ${players.length} in`:state==='play'?`${players.length} LEFT`:'');
    A.howto();
    const cx=W/2,cy=900,R=360,n=players.length;
    players.forEach((id,i)=>{const a=i/n*6.283-1.57,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.9;
      c.fillStyle=id===holder?'#ff5d2e':'#ffffff20';c.beginPath();c.arc(x,y,48,0,7);c.fill();
      if((shield.get(id)||0)>0){c.strokeStyle='#5dd5ff';c.lineWidth=8;c.stroke()}
      txt((names.get(id)||'?')[0].toUpperCase(),x,y+2,40,'#fff','center','Bungee',400);txt(names.get(id)||'',x,y+72,26,'#fff')});
    if(state==='play'&&holder){const i=players.indexOf(holder),a=i/n*6.283-1.57,bx=cx+Math.cos(a)*(R-130),by=cy+Math.sin(a)*(R-130)*.9;
      const pulse=1+.15*Math.sin(performance.now()/(fuse<3?60:160));
      c.save();c.translate(bx,by);c.scale(pulse,pulse);c.fillStyle='#222';c.beginPath();c.arc(0,0,70,0,7);c.fill();c.fillStyle='#555';c.fillRect(-12,-92,24,26);
      c.fillStyle='#ffd25d';c.beginPath();c.arc(20,-104,14,0,7);c.fill();c.restore();
      txt(fuse.toFixed(1),cx,cy,90,fuse<3?'#ff5d5d':'#fff','center','Bungee',400);
      txt(`${names.get(holder)} has the bomb! TYPE PASS`,cx,cy+80,A.fit(`${names.get(holder)} has the bomb! TYPE PASS`,560,30),'#ffd25d')}
    if(state==='join'&&!players.length)txt('Type IN to join!',cx,cy,60,'#fff');
    if(boomT>0){c.fillStyle=`rgba(255,140,40,${boomT*.6})`;c.fillRect(0,0,W,H);txt(`💥 ${lastBoom} is OUT!`,W/2,cy-460,56,'#fff')}
    if(state==='done'){panel(80,800,W-160,220,'#000d');txt('SURVIVOR!',W/2,870,70,'#ffd25d','center','Bungee',400);txt(names.get(players[0])||'',W/2,960,56,'#fff')}
    A.board(wins,names,60,1360,W-120,'🏆 SURVIVORS',2);
  }
});
