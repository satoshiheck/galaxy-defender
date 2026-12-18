// title: Sketch Guess
// about: A picture draws itself line by line, guess it first in chat
// tag: Guessing
// search: Sketch Guess is a drawing guessing game for a TikTok LIVE stream. A picture draws itself one line at a time and viewers type what they think it is. First correct guess wins the round. Lightning power-ups reveal letters or speed up the drawing.
// art: <rect width="100" height="100" fill="#fdf6e3"/><path d="M20 50 L50 22 L80 50 M26 46 L26 85 L74 85 L74 46 M44 85 L44 64 L56 64 L56 85" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/><text x="84" y="22" font-size="18">✏️</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const PI=Math.PI;
const PICS=[
 ['HOUSE',['HOME'],[['p',20,50,50,22,80,50],['p',26,46,26,85,74,85,74,46],['p',44,85,44,64,56,64,56,85],['p',32,56,40,56,40,64,32,64,32,56]]],
 ['SUN',[],[['c',50,50,18],['p',50,10,50,24],['p',50,76,50,90],['p',10,50,24,50],['p',76,50,90,50],['p',22,22,32,32],['p',68,68,78,78],['p',78,22,68,32],['p',22,78,32,68]]],
 ['TREE',[],[['p',44,90,44,62,56,62,56,90],['c',50,40,24],['c',32,54,12],['c',68,54,12]]],
 ['FISH',[],[['p',20,50,35,35,60,35,75,50,60,65,35,65,20,50],['p',75,50,90,35,90,65,75,50],['c',32,46,3]]],
 ['STAR',[],[['p',50,10,61,38,92,38,67,57,76,88,50,70,24,88,33,57,8,38,39,38,50,10]]],
 ['HEART',['LOVE'],[['p',50,85,15,50,15,30,25,20,38,20,50,32,62,20,75,20,85,30,85,50,50,85]]],
 ['UMBRELLA',[],[['a',50,50,35,PI,2*PI],['p',15,50,85,50],['p',50,50,50,82],['a',44,82,6,0,PI]]],
 ['CAR',[],[['p',10,70,10,55,25,55,35,40,65,40,75,55,90,55,90,70,10,70],['c',28,72,8],['c',72,72,8],['p',38,44,48,44,48,55,33,55,38,44],['p',52,44,62,44,70,55,52,55,52,44]]],
 ['CUP',['MUG','COFFEE','TEA'],[['p',25,30,30,80,65,80,70,30,25,30],['a',70,52,12,-PI/2,PI/2],['p',40,22,44,14,40,6],['p',54,22,58,14,54,6]]],
 ['CAT',['KITTEN','KITTY'],[['c',50,55,28],['p',26,42,28,15,44,30],['p',56,30,72,15,74,42],['c',40,50,4],['c',60,50,4],['p',46,62,50,66,54,62],['p',18,60,38,62],['p',18,68,38,66],['p',82,60,62,62],['p',82,68,62,66]]],
 ['ROCKET',['SPACESHIP'],[['p',50,8,64,30,64,70,36,70,36,30,50,8],['c',50,38,7],['p',36,56,24,76,36,70],['p',64,56,76,76,64,70],['p',44,72,50,90,56,72]]],
 ['APPLE',[],[['c',50,58,28],['p',50,30,52,16],['p',52,22,64,16,60,26,52,22]]],
 ['FLOWER',[],[['c',50,35,8],['c',50,20,7],['c',65,35,7],['c',50,50,7],['c',35,35,7],['p',50,57,50,92],['p',50,74,64,64,60,78,50,74]]],
 ['BALLOON',[],[['c',50,38,24],['p',50,62,46,67,54,67,50,62],['p',50,67,44,76,56,84,48,94]]],
 ['ICE CREAM',['ICECREAM','ICE-CREAM','CONE'],[['p',30,45,50,92,70,45],['a',50,45,20,PI,2*PI],['p',30,45,70,45],['p',38,58,62,58],['p',42,70,58,70]]],
 ['SNOWMAN',[],[['c',50,72,20],['c',50,40,14],['c',45,37,2],['c',55,37,2],['p',50,42,62,44,50,46],['p',32,64,14,52],['p',68,64,86,52]]],
 ['BOAT',['SAILBOAT','SHIP'],[['p',15,60,85,60,72,78,28,78,15,60],['p',50,60,50,15],['p',50,18,78,52,50,52]]],
 ['KEY',[],[['c',26,50,14],['p',40,50,88,50],['p',76,50,76,62],['p',86,50,86,60]]],
 ['GLASSES',['SUNGLASSES'],[['c',32,52,14],['c',68,52,14],['p',46,50,54,50],['p',18,48,8,40],['p',82,48,92,40]]],
 ['MOUNTAIN',['MOUNTAINS'],[['p',5,85,35,30,55,62,70,42,95,85,5,85],['p',27,45,35,30,43,45]]]];
let cur,t,speed,state,stT,winner,shown,used=[],wins=new Map(),names=new Map(),last=new Map();
const DRAW=28;
function reset(){if(used.length>=PICS.length)used=[];do{cur=pick(PICS)}while(used.includes(cur[0]));used.push(cur[0]);t=0;speed=1;state='draw';winner=null;shown=new Set([...cur[0]].map((ch,i)=>ch===' '?i:-1).filter(i=>i>=0))}
function hint(n){const idx=[...cur[0]].map((_,i)=>i).filter(i=>!shown.has(i));for(let k=0;k<n&&idx.length>1;k++)shown.add(idx.splice(Math.floor(rand(0,idx.length)),1)[0])}
const norm=s=>s.toUpperCase().replace(/[^A-Z ]/g,'').trim();
A.start({
  title:'Sketch Guess',music:'menu',howto:'Guess the drawing in chat · first right answer wins',
  chatWords:()=>Math.random()<.12&&cur?cur[0].toLowerCase():pick(PICS)[0].toLowerCase(),cpuPace:1.8,
  powers:[['LETTER','shows a letter'],['FAST DRAW','draws 2x faster'],['TWO LETTERS','shows 2 letters'],['BIG HINT','letters + fast draw']],
  bannerY:1440,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='draw')return;const g=norm(text);if(!g)return;
    if(g===cur[0]||cur[1].includes(g)||g.replace(/ /g,'')===cur[0].replace(/ /g,'')){state='win';stT=6;winner=u;if(!A.isCpu(u.id))wins.set(u.id,(wins.get(u.id)||0)+1);A.sfx('win')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='draw')return;if(tier===0)hint(1);if(tier===1||tier===3)speed=2;if(tier===2)hint(2);if(tier===3)hint(2);
    A.banner(`⚡ ${u.name}: ${['LETTER','FAST DRAW','TWO LETTERS','BIG HINT'][tier]}!`,'#ffd25d')},
  update(dt){if(state==='draw'){t+=dt*speed;A.phase(t>DRAW?2:t>DRAW*.5?1:0);if(t>DRAW+15){state='lose';stT=6;A.sfx('lose')}}else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#2a2346','#120e22');A.title('SKETCH GUESS',state==='draw'?(t<DRAW?'drawing…':`${Math.ceil(DRAW+15-t)}s to guess`):'');A.howto();
    const S=7,ox=W/2-350,oy=330;panel(ox-20,oy-20,740,740,'#fdf6e3');
    const shapes=cur[2],done=state!=='draw'?shapes.length:clamp(t/DRAW,0,1)*shapes.length;
    c.save();c.strokeStyle='#222';c.lineWidth=9;c.lineCap='round';c.lineJoin='round';
    shapes.forEach((s,i)=>{if(i>=done)return;const f=clamp(done-i,0,1);c.beginPath();
      if(s[0]==='c')c.arc(ox+s[1]*S,oy+s[2]*S,s[3]*S,-PI/2,-PI/2+2*PI*f);
      else if(s[0]==='a')c.arc(ox+s[1]*S,oy+s[2]*S,s[3]*S,s[4],s[4]+(s[5]-s[4])*f);
      else{const pts=[];for(let k=1;k<s.length;k+=2)pts.push([s[k],s[k+1]]);const segs=pts.length-1,upto=f*segs;c.moveTo(ox+pts[0][0]*S,oy+pts[0][1]*S);
        for(let k=1;k<=segs;k++){const g=clamp(upto-(k-1),0,1);if(g<=0)break;const [x0,y0]=pts[k-1],[x1,y1]=pts[k];c.lineTo(ox+(x0+(x1-x0)*g)*S,oy+(y0+(y1-y0)*g)*S)}}
      c.stroke()});
    if(state==='draw'&&done<shapes.length){const pen=Math.sin(performance.now()/90);txt('✏️',ox+620+pen*10,oy+80,60,'#fff')}
    c.restore();
    // blanks
    const word=cur[0],n=word.length,bw=Math.min(84,880/n);
    [...word].forEach((ch,i)=>{const x=W/2-(n*bw)/2+i*bw+bw/2,y=1170;if(ch===' ')return;
      txt(state!=='draw'||shown.has(i)?ch:'_',x,y,Math.min(64,bw*.8),state!=='draw'||shown.has(i)?'#ffd25d':'#fff','center','Bungee',400)});
    txt(`${word.replace(/ /g,'').length} letters`,W/2,1250,28,'#c9b8ff','center','Rubik',700);
    if(state!=='draw'){panel(80,1300,W-160,110,'#000e');txt(state==='win'?`✅ ${winner.name} got it!`:"⏰ Nobody got it!",W/2,1355,A.fit(state==='win'?`✅ ${winner.name} got it!`:'',W-200,50),state==='win'?'#2bd67b':'#ff5d5d')}
    A.board(wins,names,200,1500,W-400,'🏆 TOP GUESSERS',3);
  }
});
