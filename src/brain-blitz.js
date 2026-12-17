// title: Brain Blitz
// about: Quiz rounds, answer A B C or D in chat
// tag: Quiz
// search: Brain Blitz is a fast quiz game for a TikTok LIVE stream. Viewers answer each question by typing A, B, C or D in chat and score points for speed. Lightning power-ups add time, remove wrong answers or double points. A trivia quiz show overlay.
// art: <rect width="100" height="100" fill="#2a0d6e"/><text x="50" y="40" font-size="30" text-anchor="middle" fill="#ffd25d" font-family="Bungee,sans-serif">?</text><rect x="10" y="52" width="38" height="16" rx="4" fill="#ff5d8f"/><rect x="52" y="52" width="38" height="16" rx="4" fill="#3fa9ff"/><rect x="10" y="72" width="38" height="16" rx="4" fill="#ffb02e"/><rect x="52" y="72" width="38" height="16" rx="4" fill="#2bd67b"/><text x="29" y="64" font-size="10" text-anchor="middle" fill="#fff" font-family="Bungee">A</text><text x="71" y="64" font-size="10" text-anchor="middle" fill="#fff" font-family="Bungee">B</text><text x="29" y="84" font-size="10" text-anchor="middle" fill="#fff" font-family="Bungee">C</text><text x="71" y="84" font-size="10" text-anchor="middle" fill="#fff" font-family="Bungee">D</text>
const A=Arcade,{W,H,rand,clamp,txt,rr,panel}=A;
let ctx;
// [question, correct answer, wrong, wrong, wrong]
const Q=[
["How many legs does a spider have?","8","6","10","12"],["What planet is known as the Red Planet?","Mars","Venus","Jupiter","Saturn"],
["How many days are in a leap year?","366","365","364","367"],["What is the largest ocean?","Pacific","Atlantic","Indian","Arctic"],
["How many sides does a hexagon have?","6","5","7","8"],["What gas do plants take in?","Carbon dioxide","Oxygen","Helium","Nitrogen"],
["Which animal is the tallest?","Giraffe","Elephant","Camel","Horse"],["What is frozen water called?","Ice","Steam","Fog","Dew"],
["How many minutes in an hour?","60","100","30","90"],["What color do you get mixing blue and yellow?","Green","Purple","Orange","Brown"],
["Which is the largest planet?","Jupiter","Earth","Mars","Neptune"],["What do bees make?","Honey","Milk","Silk","Wax paper"],
["How many continents are there?","7","5","6","8"],["What is 9 x 9?","81","72","99","89"],
["Which bird is a symbol of peace?","Dove","Crow","Eagle","Parrot"],["What is the fastest land animal?","Cheetah","Lion","Horse","Gazelle"],
["How many strings does a standard guitar have?","6","4","5","8"],["Which shape has 3 sides?","Triangle","Square","Circle","Pentagon"],
["What is the boiling point of water in Celsius?","100","90","120","80"],["Which is a mammal?","Dolphin","Shark","Salmon","Octopus"],
["How many hours in a day?","24","12","20","48"],["What is the opposite of north?","South","East","West","Up"],
["What fruit is dried to make raisins?","Grapes","Plums","Cherries","Figs"],["Which instrument has 88 keys?","Piano","Violin","Flute","Drum"],
["What is 15 + 27?","42","32","52","41"],["How many players on a soccer team on the field?","11","9","10","12"],
["What do caterpillars turn into?","Butterflies","Bees","Beetles","Spiders"],["Which star is closest to Earth?","The Sun","Sirius","Polaris","Vega"],
["What is the main language spoken in Brazil?","Portuguese","Spanish","English","French"],["How many zeros in one million?","6","5","7","9"],
["Which organ pumps blood?","Heart","Lungs","Liver","Brain"],["What is H2O?","Water","Salt","Air","Sugar"],
["How many wheels does a tricycle have?","3","2","4","1"],["Which season comes after winter?","Spring","Summer","Autumn","Monsoon"],
["What is 100 divided by 4?","25","20","40","30"],["Which animal is known as the king of the jungle?","Lion","Tiger","Bear","Gorilla"],
["What color is a ripe banana?","Yellow","Blue","Red","Purple"],["How many bones in an adult human body?","206","106","306","216"],
["What is the capital of Japan?","Tokyo","Osaka","Kyoto","Seoul"],["Which metal is liquid at room temperature?","Mercury","Iron","Gold","Copper"],
];
const COLS=['#ff5d8f','#3fa9ff','#ffb02e','#2bd67b'],L='ABCD';
const score=new Map(),names=new Map();
let q,ans,answered,timeLeft,phase,phaseT,double=0,removed,order,fiftyUsed,streakHint='';
function next(){
  const row=Q[Math.floor(rand(0,Q.length))];
  order=[1,2,3,4].sort(()=>Math.random()-.5);
  q={text:row[0],opts:order.map(i=>row[i]),correct:order.indexOf(1)};
  ans=new Map();answered=[];removed=new Set();timeLeft=15;phase='ask';phaseT=0;
}
function award(){
  let rank=0;
  for(const [id,{a,t}] of ans){if(a===q.correct){const pts=Math.round((50+Math.max(0,t)*10)*(double>0?2:1));score.set(id,(score.get(id)||0)+pts);if(rank++<3)answered.push(names.get(id))}}
  A.sfx(rank?'win':'lose');
}
A.start({
  title:'Brain Blitz',music:'battle',howto:'Type A, B, C or D to answer · fast = more points',
  chatWords:()=>L[Math.floor(rand(0,4))],
  powers:[['+5 SECONDS','more time to answer'],['REMOVE ONE','one wrong answer goes'],['DOUBLE POINTS','x2 points for 30s'],['50 : 50','two wrong answers go']],
  bannerY:1480,legendY:1640,
  reset:next,
  onChat(u,text){
    if(phase!=='ask')return;
    const m=text.trim().toUpperCase().match(/^([ABCD])\b/);if(!m)return;
    const a=L.indexOf(m[1]);if(removed.has(a))return;
    names.set(u.id,u.name);if(!ans.has(u.id)){ans.set(u.id,{a,t:timeLeft});A.sfx('tick')}
  },
  onLike(){},
  onPower(u,total,tier){
    names.set(u.id,u.name);
    if(phase!=='ask')return;
    const wrong=[0,1,2,3].filter(i=>i!==q.correct&&!removed.has(i));
    if(tier===0){timeLeft=Math.min(timeLeft+5,25);A.banner(`⚡ ${u.name}: +5 SECONDS!`,'#5dd5ff')}
    else if(tier===1){if(wrong.length>1)removed.add(wrong[0]);A.banner(`⚡ ${u.name} removed a wrong answer!`,'#ffb02e')}
    else if(tier===2){double=30;A.banner(`⚡ ${u.name}: DOUBLE POINTS for 30s!`,'#ffd25d')}
    else{wrong.slice(0,2).forEach(i=>removed.add(i));double=30;A.banner(`⚡ ${u.name}: 50:50 + DOUBLE POINTS!`,'#ffd25d')}
  },
  update(dt){
    double=Math.max(0,double-dt);phaseT+=dt;
    if(phase==='ask'){timeLeft-=dt;A.phase(timeLeft<5?2:1);if(timeLeft<=0){phase='reveal';phaseT=0;award()}}
    else if(phase==='reveal'){A.phase(0);if(phaseT>5)next()}
  },
  draw(){
    A.bg('#2a0d6e','#120634');
    A.title('BRAIN BLITZ',double>0?`DOUBLE POINTS ${Math.ceil(double)}s`:'');
    A.howto();
    // timer ring
    const cx=W/2,cy=380,r=70;ctx=A.ctx;
    ctx.lineWidth=16;ctx.strokeStyle='#ffffff22';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
    ctx.strokeStyle=timeLeft<5?'#ff5d5d':'#ffd25d';ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+6.283*clamp(timeLeft/15,0,1));ctx.stroke();
    txt(phase==='ask'?String(Math.ceil(timeLeft)):'✓',cx,cy+4,64,'#fff','center','Bungee',400);
    // question
    panel(60,480,W-120,200,'#ffffff14');
    wrap(q.text,W/2,580,W-180,50);
    // answers
    const counts=[0,0,0,0];for(const {a} of ans.values())counts[a]++;
    const total=Math.max(1,ans.size);
    q.opts.forEach((o,i)=>{
      const x=60+(i%2)*(W/2-30),y=720+Math.floor(i/2)*170,w=W/2-90,h=140;
      const dim=removed.has(i)||(phase==='reveal'&&i!==q.correct);
      ctx.globalAlpha=dim?.3:1;panel(x,y,w,h,COLS[i]);
      if(phase==='reveal'){ctx.fillStyle='#0004';rr(x,y+h-14,w*counts[i]/total,14,7);ctx.fill()}
      txt(L[i],x+50,y+h/2,56,'#fff','center','Bungee',400);
      txt(o,x+w/2+30,y+h/2,A.fit(o,w-130,38),'#fff');
      if(phase==='reveal')txt(`${counts[i]}`,x+w-30,y+28,26,'#fff','right');
      ctx.globalAlpha=1;
    });
    txt(`${ans.size} answers`,W/2,1080,30,'#c9b8ff');
    if(phase==='reveal'){const t=answered.length?`Fastest: ${answered.join(', ')}`:'Nobody got it!';txt(t,W/2,1130,A.fit(t,W-120,34),'#5dffb0')}
    const names2=names;A.board(score,names2,240,1170,W-480,'🏆 QUIZ CHAMPS',5);
  }
});
function wrap(t,x,y,maxW,size){
  const c=A.ctx;c.font=`800 ${size}px Rubik,sans-serif`;const words=t.split(' ');let lines=[''];
  for(const w of words){const test=(lines[lines.length-1]+' '+w).trim();if(c.measureText(test).width>maxW&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=test}
  if(lines.length>2)return wrap(t,x,y,maxW,size-6);
  lines.forEach((l,i)=>txt(l,x,y+(i-(lines.length-1)/2)*size*1.15,size,'#fff'));
}
