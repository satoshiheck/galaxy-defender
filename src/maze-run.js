// title: Maze Run
// about: Chat steers the hero with U D L R, reach the exit
// tag: Chat controls
// search: Maze Run is a crowd controlled maze game for a TikTok LIVE stream. Viewers type U, D, L or R and every couple of seconds the hero moves in the most voted direction, trying to reach the exit before time runs out. Lightning power-ups show the path, add time and give a teleport. A chat plays maze overlay.
// art: <rect width="100" height="100" fill="#1a2a1a"/><g stroke="#7bff7b" stroke-width="4" fill="none"><path d="M10 10 H90 V90 H10 Z"/><path d="M30 10 V60 H50"/><path d="M70 30 V90"/><path d="M10 40 H20"/><path d="M50 30 H70"/></g><circle cx="20" cy="80" r="6" fill="#ffd25d"/><rect x="78" y="14" width="8" height="8" fill="#ff5d8f"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const N=11,S=86,X0=(W-N*S)/2,Y0=400;
let walls,hero,exit,votes,stepT,t,state,stT,path=null,lvl=1,names=new Map(),steer=new Map();
function gen(){walls=[];for(let i=0;i<N*N;i++)walls.push([1,1,1,1]); // top right bottom left
  const seen=new Set([0]),st=[0];while(st.length){const c=st[st.length-1],x=c%N,y=(c/N)|0;const nb=[[0,-1,0,2],[1,0,1,3],[0,1,2,0],[-1,0,3,1]].filter(([dx,dy])=>{const xx=x+dx,yy=y+dy;return xx>=0&&yy>=0&&xx<N&&yy<N&&!seen.has(yy*N+xx)});
    if(!nb.length){st.pop();continue}const [dx,dy,w,o]=nb[Math.floor(rand(0,nb.length))];const n=(y+dy)*N+x+dx;walls[c][w]=0;walls[n][o]=0;seen.add(n);st.push(n)}}
function reset(){gen();hero=N*(N-1);exit=N-1;votes={U:0,D:0,L:0,R:0};stepT=2;t=90;state='play';path=null}
function solve(){const prev=new Map([[hero,-1]]),q=[hero];while(q.length){const c=q.shift();if(c===exit)break;const x=c%N,y=(c/N)|0;
  [[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]].forEach(([dx,dy,w])=>{if(walls[c][w])return;const n=(y+dy)*N+x+dx;if(!prev.has(n)){prev.set(n,c);q.push(n)}})}
  const p=[];let c=exit;while(c!==-1&&c!==undefined){p.push(c);c=prev.get(c)}return p}
function move(d){const x=hero%N,y=(hero/N)|0,w={U:0,R:1,D:2,L:3}[d],dx={U:0,R:1,D:0,L:-1}[d],dy={U:-1,R:0,D:1,L:0}[d];if(!walls[hero][w]){hero=(y+dy)*N+x+dx;A.sfx('tick')}}
A.start({
  title:'Maze Run',music:'space',howto:'Type U, D, L or R · the hero follows the most votes',
  chatWords:()=>{const p=solve();if(p.length>1&&Math.random()<.6){const n=p[p.length-2],dx=n%N-hero%N,dy=((n/N)|0)-((hero/N)|0);return dx>0?'r':dx<0?'l':dy>0?'d':'u'}return 'udlr'[Math.floor(rand(0,4))]},
  powers:[['PEEK','path shows for 5s'],['+15 SECONDS','more time'],['DASH','hero moves 4 steps on the path'],['TELEPORT','jump halfway to the exit']],
  bannerY:1690,legendY:1650,reset,
  onChat(u,text){names.set(u.id,u.name);const m=text.trim().toUpperCase().match(/^(U|D|L|R|UP|DOWN|LEFT|RIGHT)\b/);if(m&&state==='play'){votes[m[1][0]]++;steer.set(u.id,(steer.get(u.id)||0)+1)}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);const p=solve();
    if(tier===0)path={p,t:5};else if(tier===1)t+=15;else if(tier===2){hero=p[Math.max(0,p.length-5)]}else hero=p[Math.floor(p.length/2)];
    A.banner(`⚡ ${u.name}: ${['PEEK','+15 SECONDS','DASH','TELEPORT'][tier]}!`,'#ffd25d')},
  update(dt){if(path){path.t-=dt;if(path.t<=0)path=null}
    if(state!=='play'){stT-=dt;A.phase(0);if(stT<=0){if(state==='won')lvl++;reset()}return}
    t-=dt;stepT-=dt;A.phase(t<20?2:1);
    if(stepT<=0){stepT=1.6;const best=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];if(best[1]>0)move(best[0]);votes={U:0,D:0,L:0,R:0}}
    if(hero===exit){state='won';stT=5;A.sfx('win')}else if(t<=0){state='lost';stT=5;A.sfx('lose')}},
  draw(c){
    A.bg('#1a2a1a','#080f08');A.title('MAZE RUN',`LEVEL ${lvl} · ${Math.ceil(Math.max(0,t))}s`);A.howto();
    c.fillStyle='#0d170d';c.fillRect(X0,Y0,N*S,N*S);
    if(path){c.fillStyle='#ffd25d33';for(const p of path.p)c.fillRect(X0+(p%N)*S+10,Y0+((p/N)|0)*S+10,S-20,S-20)}
    c.fillStyle='#ff5d8f';A.rr(X0+(exit%N)*S+14,Y0+((exit/N)|0)*S+14,S-28,S-28,10);c.fill();
    c.strokeStyle='#7bff7b';c.lineWidth=8;c.lineCap='round';c.beginPath();
    for(let i=0;i<N*N;i++){const x=X0+(i%N)*S,y=Y0+((i/N)|0)*S,[tp,r,b,l]=walls[i];if(tp){c.moveTo(x,y);c.lineTo(x+S,y)}if(r){c.moveTo(x+S,y);c.lineTo(x+S,y+S)}if(b){c.moveTo(x,y+S);c.lineTo(x+S,y+S)}if(l){c.moveTo(x,y);c.lineTo(x,y+S)}}c.stroke();
    c.fillStyle='#ffd25d';c.beginPath();c.arc(X0+(hero%N)*S+S/2,Y0+((hero/N)|0)*S+S/2,S/2-14,0,7);c.fill();
    const tot=Math.max(1,votes.U+votes.D+votes.L+votes.R);const yb=Y0+N*S+50;
    ['U','D','L','R'].forEach((k,i)=>txt(`${k} ${Math.round(votes[k]/tot*100)}%`,140+i*((W-280)/3),yb,40,'#fff','center','Bungee',400));
    if(state!=='play'){panel(80,800,W-160,200,'#000d');txt(state==='won'?'ESCAPED!':"TIME'S UP!",W/2,900,90,state==='won'?'#5dffb0':'#ff5d5d','center','Bungee',400)}
    A.board(steer,names,200,yb+50,W-400,'🧭 TOP NAVIGATORS',2);
  }
});
