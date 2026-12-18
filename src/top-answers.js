// title: Top Answers
// about: Guess the most popular answers to a survey question
// tag: Quiz
// search: Top Answers is a survey guessing game for a TikTok LIVE stream. A question like name something you take to the beach appears with six hidden answers. Viewers type guesses in chat, and the first one to name each answer gets its points. Lightning power-ups reveal letters or add time.
// art: <rect width="100" height="100" fill="#1a2a6e"/><g fill="#ffd25d"><rect x="12" y="20" width="76" height="14" rx="4"/><rect x="12" y="40" width="76" height="14" rx="4" fill="#3a4a9e"/><rect x="12" y="60" width="76" height="14" rx="4" fill="#3a4a9e"/></g><text x="18" y="31" font-size="10" font-family="Bungee" fill="#1a2a6e">1 SUN 38</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
// [question, [[answer, points, ...words that count]]]
const Q=[
 ['Name something you take to the beach',[['TOWEL',30],['SUNSCREEN',24,'SUNBLOCK','SUNSCREAM'],['SWIMSUIT',16,'BIKINI','TRUNKS','SWIMWEAR'],['UMBRELLA',12],['SUNGLASSES',10,'SHADES','GLASSES'],['BALL',8,'BEACHBALL','VOLLEYBALL']]],
 ['Name a pet people have',[['DOG',38,'PUPPY'],['CAT',30,'KITTEN'],['FISH',12,'GOLDFISH'],['BIRD',9,'PARROT'],['HAMSTER',6],['RABBIT',5,'BUNNY']]],
 ['Name a fruit that is yellow',[['BANANA',45],['LEMON',25],['PINEAPPLE',12],['MANGO',8],['APPLE',5],['PEAR',3]]],
 ['Name something people do on their phone',[['TEXT',30,'CHAT','MESSAGE'],['CALL',22,'TALK'],['GAMES',16,'GAME','PLAY'],['TIKTOK',12,'SCROLL','SOCIAL'],['PHOTOS',10,'PICTURES','SELFIE','CAMERA'],['MUSIC',6]]],
 ['Name a food you eat with your hands',[['PIZZA',35],['BURGER',25,'HAMBURGER'],['FRIES',14,'CHIPS'],['CHICKEN',10,'WINGS'],['SANDWICH',8],['TACO',6,'TACOS']]],
 ['Name something that is cold',[['ICE',40],['SNOW',22],['ICE CREAM',14,'ICECREAM'],['FRIDGE',10,'FREEZER'],['WINTER',8],['WATER',4]]],
 ['Name a sport played with a ball',[['BASKETBALL',32],['FOOTBALL',26,'SOCCER'],['VOLLEYBALL',14],['TENNIS',10],['BASEBALL',8],['GOLF',5]]],
 ['Name something you see in the sky',[['SUN',32],['MOON',22],['STARS',16,'STAR'],['CLOUDS',14,'CLOUD'],['BIRDS',8,'BIRD'],['PLANE',6,'AIRPLANE']]],
 ['Name a color of the rainbow',[['RED',28],['BLUE',22],['GREEN',16],['YELLOW',14],['ORANGE',10],['PURPLE',8,'VIOLET']]],
 ['Name something you find in a kitchen',[['FRIDGE',30,'REFRIGERATOR'],['STOVE',22,'OVEN'],['SINK',14],['KNIFE',12,'KNIVES'],['PLATES',10,'PLATE','DISHES'],['SPOON',6]]],
 ['Name an animal at the zoo',[['LION',30],['ELEPHANT',24],['MONKEY',16,'APE'],['GIRAFFE',12],['TIGER',10],['ZEBRA',6]]],
 ['Name something people are scared of',[['SPIDERS',30,'SPIDER'],['SNAKES',22,'SNAKE'],['HEIGHTS',16],['DARK',14,'THE DARK'],['GHOSTS',10,'GHOST'],['CLOWNS',6,'CLOWN']]],
 ['Name a breakfast food',[['EGGS',34,'EGG'],['PANCAKES',22,'PANCAKE'],['CEREAL',16],['BACON',12],['TOAST',10,'BREAD'],['WAFFLES',6,'WAFFLE']]],
 ['Name something with wheels',[['CAR',40],['BIKE',22,'BICYCLE'],['BUS',12],['TRUCK',10],['SKATEBOARD',8],['TRAIN',5]]]];
let q,found,t,state,stT,used=[],pts=new Map(),names=new Map(),hints=new Set(),flash=[];
function reset(){if(used.length>=Q.length)used=[];do{q=pick(Q)}while(used.includes(q[0]));used.push(q[0]);found=new Map();t=60;state='play';hints=new Set()}
const norm=s=>s.toUpperCase().replace(/[^A-Z ]/g,'').replace(/\s+/g,' ').trim();
function check(u,text){const g=norm(text);if(!g)return;q[1].forEach((a,i)=>{if(found.has(i))return;const ok=[a[0],...a.slice(2)].some(w=>g===w||g===w+'S'||g+'S'===w||g.split(' ').includes(w));
  if(ok){found.set(i,u);if(!A.isCpu(u.id))pts.set(u.id,(pts.get(u.id)||0)+a[1]);flash.push({i,t:1});A.sfx(i===0?'win':'power');A.banner(`✅ ${u.name}: ${a[0]} +${a[1]}`,'#2bd67b');
    if(found.size===q[1].length){state='done';stT=6}}})}
A.start({
  title:'Top Answers',music:'menu',howto:'Type answers in chat · first to name each one gets the points',
  chatWords:()=>Math.random()<.35&&q?pick(q[1])[0].toLowerCase():pick(['pizza','dog','sun','red','car','ice','eggs','lion']),cpuPace:1.4,
  powers:[['FIRST LETTER','hints an answer'],['+15 SECONDS','more time'],['TWO HINTS','2 answers hinted'],['MEGA HINT','3 hints + 15s']],
  bannerY:1310,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state==='play')check(u,text)},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='play')return;const open=q[1].map((_,i)=>i).filter(i=>!found.has(i)&&!hints.has(i));
    const n=[1,0,2,3][tier];for(let k=0;k<n&&open.length;k++)hints.add(open.splice(Math.floor(rand(0,open.length)),1)[0]);if(tier===1||tier===3)t+=15;
    A.banner(`⚡ ${u.name}: ${['FIRST LETTER','+15 SECONDS','TWO HINTS','MEGA HINT'][tier]}!`,'#ffd25d')},
  update(dt){for(const f of flash)f.t-=dt;flash=flash.filter(f=>f.t>0);
    if(state==='play'){t-=dt;A.phase(t<10?2:1);if(t<=0){state='done';stT=8;A.sfx('lose')}}else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#1a2a6e','#0a1030');A.title('TOP ANSWERS',state==='play'?`${Math.ceil(t)}s`:found.size===q[1].length?'ALL FOUND!':"TIME'S UP");A.howto();
    panel(60,310,W-120,150,'#ffffff14');txt(q[0],W/2,385,A.fit(q[0],W-160,44),'#fff');
    q[1].forEach((a,i)=>{const y=490+i*120,got=found.get(i),open=got||state!=='play',fl=flash.find(f=>f.i===i);
      panel(80,y,W-160,100,open?(got?'#e89a20':'#ffffff30'):'#2a3a8e');if(fl){c.globalAlpha=fl.t;panel(80,y,W-160,100,'#fff');c.globalAlpha=1}
      c.fillStyle='#0a1030';c.beginPath();c.arc(140,y+50,32,0,7);c.fill();txt(String(i+1),140,y+52,36,'#ffd25d','center','Bungee',400);
      if(open){txt(a[0],200,y+50,46,'#fff','left','Bungee',400);txt(String(a[1]),W-120,y+50,46,'#fff','right','Bungee',400);if(got)txt(got.name,W-200,y+50,24,'#fff','right','Rubik',700)}
      else if(hints.has(i))txt(a[0][0]+' '+'_ '.repeat(a[0].length-1).trim(),200,y+50,40,'#ffd25d','left','Bungee',400)});
    A.board(pts,names,200,1490,W-400,'🏆 TOP SCORES',3);
  }
});
