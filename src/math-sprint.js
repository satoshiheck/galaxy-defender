// title: Math Sprint
// about: Quick sums, first right answer scores
// tag: Brain
// search: Math Sprint is a quick maths race for a TikTok LIVE stream. A sum appears and the first viewers to type the right answer in chat score points, with a streak bonus. Lightning power-ups add time, make the next sum easier or give double points. A mental math challenge overlay.
// art: <rect width="100" height="100" fill="#3b1d6e"/><text x="50" y="45" font-size="22" text-anchor="middle" fill="#fff" font-family="Bungee">7×8</text><rect x="26" y="56" width="48" height="24" rx="6" fill="#ffd25d"/><text x="50" y="75" font-size="18" text-anchor="middle" fill="#3b1d6e" font-family="Bungee">56</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
let q,t,state,stT,first,correct,easy=0,dbl=0,streak=new Map(),score=new Map(),names=new Map(),round=0;
const ri=(a,b)=>Math.floor(rand(a,b+1));
function make(){
  round++;const lvl=easy>0?0:Math.min(3,Math.floor(round/5));let a,b,op;
  const kind=pick(lvl===0?['+','-']:lvl===1?['+','-','×']:['+','-','×','×','÷']);
  if(kind==='+'){a=ri(2,10+lvl*30);b=ri(2,10+lvl*30);op=a+b}
  else if(kind==='-'){a=ri(5,15+lvl*30);b=ri(1,a);op=a-b}
  else if(kind==='×'){a=ri(2,6+lvl*3);b=ri(2,9+lvl);op=a*b}
  else{b=ri(2,9);op=ri(2,12);a=b*op}
  easy=Math.max(0,easy-1);
  q={text:`${a} ${kind} ${b}`,ans:op};t=15;state='play';first=[];correct=new Set();
}
A.start({
  title:'Math Sprint',music:'battle',howto:'Type the answer · fastest 3 score, streaks give bonus',
  chatWords:()=>String(Math.random()<.3?q.ans:q.ans+ri(-3,3)),cpuPace:1.2,
  powers:[['+5 SECONDS','more time'],['EASY MODE','next 3 sums are easy'],['DOUBLE POINTS','x2 for 60s'],['MATH STORM','x2 + easy + time']],
  bannerY:1360,legendY:1620,reset:make,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;const n=Number(text.trim().replace(/[^\d-]/g,''));
    if(text.trim()===''||isNaN(n)||correct.has(u.id))return;
    if(n===q.ans){correct.add(u.id);if(first.length<3){first.push(u.name);const st=(streak.get(u.id)||0)+1;streak.set(u.id,st);
      const pts=Math.round(([30,20,10][first.length-1]+st*5)*(dbl>0?2:1));score.set(u.id,(score.get(u.id)||0)+pts);A.sfx(first.length===1?'power':'tick')}}
    else streak.set(u.id,0)},
  onLike(){},
  onPower(u,total,tier){
    if(tier===0){t+=5;A.banner(`⚡ ${u.name}: +5 SECONDS!`,'#5dd5ff')}
    else if(tier===1){easy=3;A.banner(`⚡ ${u.name}: EASY MODE x3!`,'#5dffb0')}
    else if(tier===2){dbl=60;A.banner(`⚡ ${u.name}: DOUBLE POINTS!`,'#ffd25d')}
    else{dbl=60;easy=3;t+=5;A.banner(`⚡ ${u.name}: MATH STORM!`,'#ff8c42')}},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='play'){t-=dt;A.phase(t<5?2:1);if(t<=0||first.length>=3&&t<12){state='show';stT=3;A.sfx(first.length?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)make()}},
  draw(c){
    A.bg('#3b1d6e','#12082a');A.title('MATH SPRINT',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`ROUND ${round}`);A.howto();
    panel(100,380,W-200,300,'#ffffff12');txt(`${q.text} = ?`,W/2,500,A.fit(`${q.text} = ?`,W-260,140),'#fff','center','Bungee',400);
    c.fillStyle='#ffffff20';A.rr(140,620,W-280,24,12);c.fill();c.fillStyle=t<5?'#ff5d5d':'#ffd25d';A.rr(140,620,(W-280)*clamp(t/15,0,1),24,12);c.fill();
    ['🥇','🥈','🥉'].forEach((m,i)=>{panel(140,730+i*90,W-280,76,'#0008');txt(`${m} ${first[i]||'...'}`,W/2,768+i*90,38,'#fff')});
    if(state==='show')txt(`Answer: ${q.ans}`,W/2,1030,56,'#5dffb0','center','Bungee',400);
    A.board(score,names,200,1100,W-400,'🧠 TOP BRAINS',4);
  }
});
