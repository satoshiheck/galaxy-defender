// title: Word Search
// about: Find the hidden words in the letter grid, type them in chat
// tag: Word
// search: Word Search is a word find puzzle for a TikTok LIVE stream. A grid of letters hides six words on a theme, going across, down or diagonal. Viewers type a word in chat when they spot it and score points. Lightning power-ups flash a first letter, add time or reveal a word.
// art: <rect width="100" height="100" fill="#f3ead2"/><g font-family="Bungee" font-size="12" fill="#3a2a1a" text-anchor="middle"><text x="20" y="30">C</text><text x="40" y="30">A</text><text x="60" y="30">T</text><text x="80" y="30">Q</text><text x="20" y="55">X</text><text x="40" y="55">D</text><text x="60" y="55">O</text><text x="80" y="55">G</text><text x="20" y="80">M</text><text x="40" y="80">P</text><text x="60" y="80">L</text><text x="80" y="80">K</text></g><rect x="10" y="18" width="60" height="16" rx="8" fill="none" stroke="#ff5d8f" stroke-width="3"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const THEMES=[['ANIMALS',['TIGER','HORSE','PANDA','SHARK','EAGLE','ZEBRA','SNAKE','KOALA','MOUSE','LLAMA']],['FOOD',['PIZZA','BREAD','PASTA','SUSHI','TACO','CAKE','CANDY','RICE','APPLE','MANGO']],
 ['SPACE',['MOON','STAR','COMET','ORBIT','ALIEN','PLANET','ROCKET','MARS','SUN','GALAXY']],['SPORTS',['GOAL','SKATE','TENNIS','BOXING','RUGBY','GOLF','SWIM','SURF','JUDO','DUNK']],
 ['WEATHER',['RAIN','SNOW','STORM','CLOUD','SUNNY','WINDY','FOGGY','HAIL','FROST','THUNDER']],['MUSIC',['DRUM','PIANO','GUITAR','SONG','BEAT','BASS','FLUTE','VIOLIN','RAP','DANCE']]];
const N=11,DIRS=[[1,0],[0,1],[1,1],[1,-1]];
let grid,words,found,theme,t,state,stT,flash,pts=new Map(),names=new Map();
function place(w){for(let tries=0;tries<200;tries++){const [dx,dy]=pick(DIRS),x0=Math.floor(rand(0,N)),y0=Math.floor(rand(0,N)),x1=x0+dx*(w.length-1),y1=y0+dy*(w.length-1);
  if(x1<0||x1>=N||y1<0||y1>=N)continue;let ok=true;for(let i=0;i<w.length;i++){const g=grid[y0+dy*i][x0+dx*i];if(g&&g!==w[i]){ok=false;break}}
  if(!ok)continue;for(let i=0;i<w.length;i++)grid[y0+dy*i][x0+dx*i]=w[i];return{w,x0,y0,dx,dy}}return null}
function reset(){const th=pick(THEMES);theme=th[0];grid=Array.from({length:N},()=>Array(N).fill(''));words=[];
  for(const w of [...th[1]].sort(()=>Math.random()-.5)){if(words.length>=6)break;const p=place(w);if(p)words.push(p)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!grid[y][x])grid[y][x]='ABCDEFGHIJKLMNOPRSTUVWY'[Math.floor(rand(0,23))];
  found=new Map();t=150;state='play';flash=null}
function get(u,w,free){const i=words.findIndex(p=>p.w===w);if(i<0||found.has(i))return;found.set(i,u);if(!free&&!A.isCpu(u.id))pts.set(u.id,(pts.get(u.id)||0)+w.length);A.sfx('power');
  if(!free)A.banner(`✅ ${u.name} found ${w}! +${w.length}`,'#2bd67b');if(found.size===words.length){state='done';stT=6;A.sfx('win')}}
A.start({
  title:'Word Search',music:'menu',howto:'Spot a hidden word in the grid · type it in chat to score',
  chatWords:()=>Math.random()<.25&&words?pick(words).w.toLowerCase():pick(['cat','dog','star','moon','rain']),cpuPace:1.8,
  powers:[['FLASH','a first letter glows'],['+20 SECONDS','more time'],['REVEAL','shows one word'],['MEGA REVEAL','2 words + 20s']],
  bannerY:1440,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;const w=text.trim().toUpperCase().replace(/[^A-Z]/g,'');if(w.length>=3)get(u,w,false)},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(state!=='play')return;const open=words.map((_,i)=>i).filter(i=>!found.has(i));
    if(tier===0&&open.length){flash={i:pick(open),t:5}}if(tier===1||tier===3)t+=20;
    if(tier>=2){for(let k=0;k<(tier===3?2:1)&&open.length>1;k++)get({id:'reveal',name:'⚡ hint'},words[open.splice(Math.floor(rand(0,open.length)),1)[0]].w,true)}
    A.banner(`⚡ ${u.name}: ${['FLASH','+20 SECONDS','REVEAL','MEGA REVEAL'][tier]}!`,'#ffd25d')},
  update(dt){if(flash){flash.t-=dt;if(flash.t<=0)flash=null}
    if(state==='play'){t-=dt;A.phase(t<20?2:1);if(t<=0){state='done';stT=8;A.sfx('lose')}}else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#5a3a1a','#201408');A.title('WORD SEARCH',state==='play'?`${theme} · ${Math.ceil(t)}s`:theme);A.howto();
    const S=82,ox=W/2-N*S/2,oy=320;panel(ox-20,oy-20,N*S+40,N*S+40,'#f3ead2');
    // found words get a colored pill behind the letters
    const cols=['#ff5d8f','#3fa9ff','#2bd67b','#ffd25d','#b07bff','#ff8c42'];
    words.forEach((p,i)=>{if(!found.has(i)&&state==='play')return;c.save();c.strokeStyle=cols[i%6]+(found.has(i)?'cc':'66');c.lineWidth=60;c.lineCap='round';c.beginPath();
      c.moveTo(ox+p.x0*S+S/2,oy+p.y0*S+S/2);c.lineTo(ox+(p.x0+p.dx*(p.w.length-1))*S+S/2,oy+(p.y0+p.dy*(p.w.length-1))*S+S/2);c.stroke();c.restore()});
    if(flash){const p=words[flash.i];c.fillStyle=`rgba(255,210,93,${.5+Math.sin(performance.now()/120)*.4})`;c.beginPath();c.arc(ox+p.x0*S+S/2,oy+p.y0*S+S/2,38,0,7);c.fill()}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){c.font='400 50px Bungee';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3a2a1a';c.fillText(grid[y][x],ox+x*S+S/2,oy+y*S+S/2+3)}
    words.forEach((p,i)=>{const x=150+(i%3)*300,y=1290+Math.floor(i/3)*70,f=found.get(i);
      txt(f||state!=='play'?p.w:`${p.w.length} letters`,x,y,f?36:30,f?cols[i%6]:'#ffffffaa','center',f?'Bungee':'Rubik',f?400:700);if(f)txt(f.name,x,y+32,20,'#fff')});
    if(state==='done'){panel(120,700,W-240,160,'#000d');txt(found.size===words.length?'ALL FOUND!':"TIME'S UP!",W/2,780,64,found.size===words.length?'#2bd67b':'#ff5d5d','center','Bungee',400)}
    A.board(pts,names,200,1500,W-400,'🔎 TOP FINDERS',3);
  }
});
