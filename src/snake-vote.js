// title: Snake Vote
// about: Chat steers a snake with U D L R, eat fruit, grow long
// tag: Chat controls
// search: Snake Vote is a crowd controlled snake game for a TikTok LIVE stream. Viewers type U, D, L or R and the snake turns toward the most voted direction, eating fruit to grow longer without hitting itself. Lightning power-ups slow the snake, add golden fruit and give a ghost mode. A chat plays snake overlay.
// art: <rect width="100" height="100" fill="#123a12"/><g fill="#7bff5d"><rect x="20" y="60" width="12" height="12" rx="3"/><rect x="32" y="60" width="12" height="12" rx="3"/><rect x="44" y="60" width="12" height="12" rx="3"/><rect x="44" y="48" width="12" height="12" rx="3"/><rect x="44" y="36" width="12" height="12" rx="3"/></g><circle cx="74" cy="30" r="7" fill="#ff4d4d"/><rect x="73" y="20" width="2" height="5" fill="#5a3"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const N=18,S=56,X0=(W-N*S)/2,Y0=400;
let snake,dir,votes,stepT,fruit,gold,slow=0,ghost=0,best=0,over=0,steer=new Map(),names=new Map();
function reset(){snake=[{x:9,y:12},{x:9,y:13},{x:9,y:14}];dir='U';votes={U:0,D:0,L:0,R:0};stepT=.5;fruit=place();gold=null;over=0}
function place(){let p;do{p={x:Math.floor(rand(0,N)),y:Math.floor(rand(0,N))}}while(snake&&snake.some(s=>s.x===p.x&&s.y===p.y));return p}
const opp={U:'D',D:'U',L:'R',R:'L'};
A.start({
  title:'Snake Vote',music:'battle',howto:'Type U, D, L or R · the snake turns to the top vote',
  chatWords:()=>{const h=snake[0],t=gold||fruit;const dx=t.x-h.x,dy=t.y-h.y;const want=Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U');return Math.random()<.7?want:'UDLR'[Math.floor(rand(0,4))]},
  powers:[['SLOW-MO','snake slows 10s'],['GOLDEN FRUIT','worth 5'],['GHOST MODE','pass through itself 10s'],['FEAST','gold fruit + slow + ghost']],
  bannerY:1520,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);const m=text.trim().toUpperCase().match(/^(U|D|L|R|UP|DOWN|LEFT|RIGHT)\b/);if(m){votes[m[1][0]]++;steer.set(u.id,(steer.get(u.id)||0)+1)}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(tier===0||tier===3)slow=10;if(tier===1||tier===3)gold=place();if(tier>=2)ghost=10;
    A.banner(`⚡ ${u.name}: ${['SLOW-MO','GOLDEN FRUIT','GHOST MODE','FEAST'][tier]}!`,'#ffd25d')},
  update(dt){slow=Math.max(0,slow-dt);ghost=Math.max(0,ghost-dt);
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    stepT-=dt;A.phase(snake.length>20?2:snake.length>8?1:0);
    if(stepT>0)return;stepT=slow>0?.6:Math.max(.22,.45-snake.length*.005);
    const top=Object.entries(votes).filter(([k])=>k!==opp[dir]).sort((a,b)=>b[1]-a[1])[0];if(top[1]>0)dir=top[0];votes={U:0,D:0,L:0,R:0};
    const h=snake[0],n={x:(h.x+(dir==='R')-(dir==='L')+N)%N,y:(h.y+(dir==='D')-(dir==='U')+N)%N};
    if(ghost<=0&&snake.some(s=>s.x===n.x&&s.y===n.y)){over=5;best=Math.max(best,snake.length);A.sfx('lose');return}
    snake.unshift(n);
    if(gold&&n.x===gold.x&&n.y===gold.y){gold=null;for(let i=0;i<4;i++)snake.push({...snake[snake.length-1]});A.sfx('power')}
    else if(n.x===fruit.x&&n.y===fruit.y){fruit=place();A.sfx('tick')}else snake.pop();
    if(snake.length>best)best=snake.length},
  draw(c){
    A.bg('#123a12','#061806');A.title('SNAKE VOTE',`LENGTH ${snake.length} · BEST ${best}`);A.howto();
    c.fillStyle='#0b260b';c.fillRect(X0,Y0,N*S,N*S);
    c.fillStyle='#ff4d4d';c.beginPath();c.arc(X0+fruit.x*S+S/2,Y0+fruit.y*S+S/2,S/2-6,0,7);c.fill();
    if(gold){c.fillStyle='#ffd700';c.beginPath();c.arc(X0+gold.x*S+S/2,Y0+gold.y*S+S/2,S/2-2,0,7);c.fill()}
    snake.forEach((s,i)=>{c.fillStyle=ghost>0?'#bfffbf88':i?'#5dd65d':'#7bff5d';A.rr(X0+s.x*S+3,Y0+s.y*S+3,S-6,S-6,12);c.fill()});
    const h=snake[0];c.fillStyle='#000';c.beginPath();c.arc(X0+h.x*S+S/2-10,Y0+h.y*S+S/2-6,5,0,7);c.arc(X0+h.x*S+S/2+10,Y0+h.y*S+S/2-6,5,0,7);c.fill();
    const tot=Math.max(1,votes.U+votes.D+votes.L+votes.R),yb=Y0+N*S+40;
    ['U','D','L','R'].forEach((k,i)=>txt(`${k} ${Math.round(votes[k]/tot*100)}%`,140+i*((W-280)/3),yb,38,k===dir?'#7bff5d':'#fff','center','Bungee',400));
    if(over){panel(80,800,W-160,200,'#000d');txt('OUCH!',W/2,880,90,'#ff5d5d','center','Bungee',400);txt(`Length ${snake.length}`,W/2,960,40,'#fff')}
    A.board(steer,names,200,yb+40,W-400,'🐍 TOP STEERERS',2);
  }
});
