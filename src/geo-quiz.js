// title: Geo Quiz
// about: World capitals and places, answer A B C or D
// tag: Quiz
// search: Geo Quiz is a world geography quiz for a TikTok LIVE stream. Each round asks about a capital city, landmark or country and viewers answer A, B, C or D in chat, with faster answers scoring more. Lightning power-ups add time, remove wrong answers and give double points. A geography trivia overlay.
// art: <rect width="100" height="100" fill="#0e4a6e"/><circle cx="50" cy="46" r="28" fill="#2a8ac0"/><path d="M32 36 Q40 30 46 38 Q50 44 44 50 Q36 52 32 46Z M54 30 Q64 28 70 38 Q66 46 58 44 Q52 40 54 30Z M52 56 Q60 54 64 62 Q58 70 52 66Z" fill="#5dd65d"/><text x="50" y="92" font-size="11" text-anchor="middle" fill="#ffd25d" font-family="Bungee">A B C D</text>
const A=Arcade,{W,H,rand,clamp,txt,rr,panel}=A;
let ctx;
const Q=[["Capital of France?","Paris","Lyon","Nice","Marseille"],["Capital of Japan?","Tokyo","Osaka","Kyoto","Nagoya"],["Capital of Australia?","Canberra","Sydney","Melbourne","Perth"],
["Capital of Canada?","Ottawa","Toronto","Vancouver","Montreal"],["Capital of Brazil?","Brasília","Rio de Janeiro","São Paulo","Salvador"],["Capital of Egypt?","Cairo","Alexandria","Giza","Luxor"],
["Capital of Italy?","Rome","Milan","Venice","Naples"],["Capital of Spain?","Madrid","Barcelona","Seville","Valencia"],["Capital of South Korea?","Seoul","Busan","Incheon","Daegu"],
["Capital of the Philippines?","Manila","Cebu","Davao","Quezon"],["Capital of Indonesia?","Jakarta","Bali","Surabaya","Bandung"],["Capital of Thailand?","Bangkok","Phuket","Chiang Mai","Pattaya"],
["Capital of Germany?","Berlin","Munich","Hamburg","Frankfurt"],["Capital of Mexico?","Mexico City","Cancún","Guadalajara","Monterrey"],["Capital of India?","New Delhi","Mumbai","Kolkata","Chennai"],
["Capital of Turkey?","Ankara","Istanbul","Izmir","Antalya"],["Capital of Argentina?","Buenos Aires","Córdoba","Rosario","Mendoza"],["Capital of Kenya?","Nairobi","Mombasa","Kisumu","Nakuru"],
["Capital of Vietnam?","Hanoi","Ho Chi Minh City","Da Nang","Hue"],["Capital of Malaysia?","Kuala Lumpur","Penang","Johor Bahru","Malacca"],["Capital of Nigeria?","Abuja","Lagos","Kano","Ibadan"],
["Which country has the Eiffel Tower?","France","Italy","Spain","Belgium"],["Which country has the pyramids of Giza?","Egypt","Mexico","Peru","Sudan"],["Where is the Great Wall?","China","Japan","Mongolia","Korea"],
["Which is the largest country by area?","Russia","Canada","China","USA"],["Longest river in the world (commonly)?","Nile","Amazon","Yangtze","Mississippi"],["Which continent is Kenya in?","Africa","Asia","South America","Europe"],
["Where is Machu Picchu?","Peru","Chile","Bolivia","Ecuador"],["Which country is shaped like a boot?","Italy","Greece","Portugal","Croatia"],["Where is the Taj Mahal?","India","Pakistan","Nepal","Bangladesh"],
["Smallest country in the world?","Vatican City","Monaco","Malta","San Marino"],["Which ocean is the biggest?","Pacific","Atlantic","Indian","Southern"],["Where are kangaroos from?","Australia","New Zealand","South Africa","Brazil"],
["Capital of Portugal?","Lisbon","Porto","Faro","Braga"],["Capital of Greece?","Athens","Thessaloniki","Sparta","Patras"],["Capital of Sweden?","Stockholm","Oslo","Gothenburg","Malmö"]];
const COLS=['#ff5d8f','#3fa9ff','#ffb02e','#2bd67b'],L='ABCD';
let q,ans,timeLeft,phase,phaseT,dbl=0,removed,score=new Map(),names=new Map(),fastest=[];
function next(){const row=Q[Math.floor(rand(0,Q.length))];const order=[1,2,3,4].sort(()=>Math.random()-.5);q={text:row[0],opts:order.map(i=>row[i]),correct:order.indexOf(1)};ans=new Map();removed=new Set();timeLeft=15;phase='ask';phaseT=0;fastest=[]}
A.start({
  title:'Geo Quiz',music:'space',howto:'Type A, B, C or D · faster answers score more',
  chatWords:()=>L[Math.floor(rand(0,4))],
  powers:[['+5 SECONDS','more time'],['REMOVE ONE','one wrong answer goes'],['DOUBLE POINTS','x2 for 30s'],['50 : 50','two wrong answers go']],
  bannerY:1480,legendY:1640,reset:next,
  onChat(u,text){if(phase!=='ask')return;const m=text.trim().toUpperCase().match(/^([ABCD])\b/);if(!m)return;const a=L.indexOf(m[1]);if(removed.has(a))return;names.set(u.id,u.name);if(!ans.has(u.id)){ans.set(u.id,{a,t:timeLeft});A.sfx('tick')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(phase!=='ask')return;const wrong=[0,1,2,3].filter(i=>i!==q.correct&&!removed.has(i));
    if(tier===0)timeLeft=Math.min(timeLeft+5,25);else if(tier===1){if(wrong.length>1)removed.add(wrong[0])}else if(tier===2)dbl=30;else wrong.slice(0,2).forEach(i=>removed.add(i));
    A.banner(`⚡ ${u.name}: ${['+5 SECONDS','REMOVE ONE','DOUBLE POINTS','50 : 50'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);phaseT+=dt;
    if(phase==='ask'){timeLeft-=dt;A.phase(timeLeft<5?2:1);if(timeLeft<=0){phase='reveal';phaseT=0;
      for(const [id,{a,t}] of ans)if(a===q.correct){score.set(id,(score.get(id)||0)+Math.round((50+t*10)*(dbl>0?2:1)));if(fastest.length<3)fastest.push(names.get(id))}A.sfx(fastest.length?'win':'lose')}}
    else{A.phase(0);if(phaseT>5)next()}},
  draw(){
    ctx=A.ctx;A.bg('#0e4a6e','#041a28');A.title('GEO QUIZ',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`${Math.ceil(Math.max(0,timeLeft))}s`);A.howto();
    panel(60,380,W-120,200,'#ffffff14');txt(q.text,W/2,480,A.fit(q.text,W-180,54),'#fff');
    const counts=[0,0,0,0];for(const {a} of ans.values())counts[a]++;const total=Math.max(1,ans.size);
    q.opts.forEach((o,i)=>{const x=60+(i%2)*(W/2-30),y=620+Math.floor(i/2)*170,w=W/2-90,h=140;const dim=removed.has(i)||(phase==='reveal'&&i!==q.correct);
      ctx.globalAlpha=dim?.3:1;panel(x,y,w,h,COLS[i]);if(phase==='reveal'){ctx.fillStyle='#0004';rr(x,y+h-14,w*counts[i]/total,14,7);ctx.fill()}
      txt(L[i],x+50,y+h/2,56,'#fff','center','Bungee',400);txt(o,x+w/2+30,y+h/2,A.fit(o,w-130,38),'#fff');ctx.globalAlpha=1});
    if(phase==='reveal')txt(fastest.length?`Fastest: ${fastest.join(', ')}`:'Nobody got it!',W/2,1000,A.fit(`Fastest: ${fastest.join(', ')}`,W-120,34),'#5dffb0');
    A.board(score,names,240,1060,W-480,'🌍 GLOBETROTTERS',5);
  }
});
