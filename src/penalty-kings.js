// title: Penalty Kings
// about: Guess where the shot goes, L C or R
// tag: Sports
// search: Penalty Kings is a football penalty guessing game for a TikTok LIVE stream. Viewers are the keeper and type L, C or R to guess where each shot goes, scoring points for saves. Lightning power-ups give slow-mo hints, double points or a second guess. A soccer penalty shootout overlay.
// art: <rect width="100" height="100" fill="#1f7a3a"/><rect x="14" y="20" width="72" height="44" fill="none" stroke="#fff" stroke-width="3"/><g stroke="#ffffff55" stroke-width="1"><line x1="26" y1="20" x2="26" y2="64"/><line x1="38" y1="20" x2="38" y2="64"/><line x1="50" y1="20" x2="50" y2="64"/><line x1="62" y1="20" x2="62" y2="64"/><line x1="74" y1="20" x2="74" y2="64"/></g><circle cx="50" cy="82" r="8" fill="#fff"/><circle cx="50" cy="82" r="3" fill="#222"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const SIDES=['L','C','R'];
let shot,guesses,t,state,stT,ballT,hint=-1,dbl=0,extra=new Set(),score=new Map(),names=new Map(),saves=0,goals=0;
function next(){shot=Math.floor(rand(0,3));guesses=new Map();t=12;state='guess';hint=-1;extra=new Set()}
A.start({
  title:'Penalty Kings',music:'battle',howto:'You are the keeper · type L, C or R to dive',
  chatWords:()=>pick(SIDES),
  powers:[['SLOW-MO','one wrong side is shown'],['SECOND GUESS','you can pick 2 sides'],['DOUBLE POINTS','x2 for 60s'],['GOLDEN GLOVE','2 sides + x2 points']],
  bannerY:1580,legendY:1640,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='guess')return;const m=text.trim().toUpperCase().match(/^([LCR])\b|^(LEFT|CENTER|CENTRE|MIDDLE|RIGHT)\b/);if(!m)return;
    const w=m[1]||m[2][0].replace('M','C');const i=SIDES.indexOf(w);if(i<0)return;
    const g=guesses.get(u.id)||[];if(g.includes(i))return;if(g.length>=(extra.has(u.id)?2:1))return;g.push(i);guesses.set(u.id,g);A.sfx('tick')},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0||tier===3){if(state==='guess'){const wrong=[0,1,2].filter(i=>i!==shot);hint=pick(wrong);A.banner(`⚡ ${u.name}: SLOW-MO! Not ${SIDES[hint]}!`,'#5dd5ff')}}
    if(tier===1||tier===3){extra.add(u.id);A.banner(`⚡ ${u.name} can pick 2 sides!`,'#ffd25d')}
    if(tier===2||tier===3){dbl=60;A.banner(`⚡ ${u.name}: DOUBLE POINTS!`,'#ff8c42')}},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='guess'){t-=dt;A.phase(t<4?2:1);if(t<=0){state='kick';ballT=0}}
    else if(state==='kick'){ballT+=dt;if(ballT>1){state='result';stT=4;let n=0;
      for(const [id,g] of guesses)if(g.includes(shot)){n++;score.set(id,(score.get(id)||0)+(dbl>0?20:10))}
      if(n>guesses.size/2){saves++;A.sfx('win')}else{goals++;A.sfx('boom')}}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#1f7a3a','#0b3018');A.title('PENALTY KINGS',`SAVES ${saves} · GOALS ${goals}`);A.howto();
    const gx=140,gy=420,gw=W-280,gh=420;
    c.strokeStyle='#fff';c.lineWidth=16;c.strokeRect(gx,gy,gw,gh);c.strokeStyle='#ffffff30';c.lineWidth=2;
    for(let x=gx;x<gx+gw;x+=40){c.beginPath();c.moveTo(x,gy);c.lineTo(x,gy+gh);c.stroke()}for(let y=gy;y<gy+gh;y+=40){c.beginPath();c.moveTo(gx,y);c.lineTo(gx+gw,y);c.stroke()}
    const counts=[0,0,0];for(const g of guesses.values())g.forEach(i=>counts[i]++);const tot=Math.max(1,guesses.size);
    SIDES.forEach((s,i)=>{const x=gx+gw*(i+.5)/3;
      if(hint===i&&state==='guess'){c.fillStyle='#ff5d5d55';c.fillRect(gx+gw*i/3,gy,gw/3,gh);txt('✕',x,gy+gh/2,120,'#ff5d5d')}
      txt(s,x,gy+gh+70,70,'#fff','center','Bungee',400);txt(`${Math.round(counts[i]/tot*100)}%`,x,gy+gh+140,40,'#ffd25d')});
    // keeper dives to the crowd pick
    const pickSide=counts.indexOf(Math.max(...counts));const kp=state==='guess'?.5:(pickSide+.5)/3;const kx=gx+gw*kp;
    c.fillStyle='#ffd25d';A.rr(kx-50,gy+gh-230,100,200,40);c.fill();c.fillStyle='#ffe0b0';c.beginPath();c.arc(kx,gy+gh-270,50,0,7);c.fill();
    // ball
    const bt=state==='kick'?clamp(ballT,0,1):state==='result'?1:0;const bx=W/2+(gx+gw*(shot+.5)/3-W/2)*bt,by=1250-(1250-(gy+gh/2))*bt;
    c.fillStyle='#fff';c.beginPath();c.arc(bx,by,50-bt*18,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(bx,by,16-bt*6,0,7);c.fill();
    if(state==='guess')txt(`${Math.ceil(t)}`,W/2,1150,80,'#fff','center','Bungee',400);
    if(state==='result'){const saved=counts[shot]>tot/2;panel(80,1000,W-160,150,'#000d');txt(saved?'SAVED!':'GOAL!',W/2,1075,90,saved?'#5dffb0':'#ff5d5d','center','Bungee',400)}
    A.board(score,names,200,1330,W-400,'🧤 TOP KEEPERS',3);
  }
});
