// title: Color Wars
// about: 4 teams paint the map, most tiles wins
// tag: Team battle
// search: Color Wars is a four team territory game for a TikTok LIVE stream. Viewers type RED, BLUE, GREEN or YELLOW to join a team, and every tap paints tiles on a shared grid. Lightning power-ups paint bigger areas and shield tiles. A paint the map battle overlay.
// art: <rect width="100" height="100" fill="#111"/><g><rect x="6" y="6" width="20" height="20" fill="#ff4d6d"/><rect x="28" y="6" width="20" height="20" fill="#ff4d6d"/><rect x="50" y="6" width="20" height="20" fill="#3fa9ff"/><rect x="72" y="6" width="20" height="20" fill="#3fa9ff"/><rect x="6" y="28" width="20" height="20" fill="#ff4d6d"/><rect x="28" y="28" width="20" height="20" fill="#2bd67b"/><rect x="50" y="28" width="20" height="20" fill="#3fa9ff"/><rect x="72" y="28" width="20" height="20" fill="#ffd23f"/><rect x="6" y="50" width="20" height="20" fill="#2bd67b"/><rect x="28" y="50" width="20" height="20" fill="#2bd67b"/><rect x="50" y="50" width="20" height="20" fill="#ffd23f"/><rect x="72" y="50" width="20" height="20" fill="#ffd23f"/><rect x="6" y="72" width="20" height="20" fill="#2bd67b"/><rect x="28" y="72" width="20" height="20" fill="#ffd23f"/><rect x="50" y="72" width="20" height="20" fill="#ffd23f"/><rect x="72" y="72" width="20" height="20" fill="#3fa9ff"/></g>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const TEAMS=[{k:'red',n:'RED',c:'#ff4d6d',re:/\b(red|r)\b|❤/i},{k:'blue',n:'BLUE',c:'#3fa9ff',re:/\b(blue|b)\b|💙/i},{k:'green',n:'GREEN',c:'#2bd67b',re:/\b(green|g)\b|💚/i},{k:'yellow',n:'YELLOW',c:'#ffd23f',re:/\b(yellow|y)\b|💛/i}];
const COLS=12,ROWS=12,CELL=78,GX=(W-COLS*CELL)/2,GY=420;
let grid,shield,team=new Map(),names=new Map(),score=new Map(),t,over,wins=[0,0,0,0],flash=[];
function reset(){grid=Array(COLS*ROWS).fill(-1);shield=Array(COLS*ROWS).fill(0);t=120;over=0;score=new Map()}
function teamOf(u){names.set(u.id,u.name);if(!team.has(u.id)){const c=[0,1,2,3].map(i=>[...team.values()].filter(v=>v===i).length);team.set(u.id,c.indexOf(Math.min(...c)))}return team.get(u.id)}
function paint(ti,n,u){
  if(over)return;
  for(let k=0;k<n;k++){
    // grow from own tiles: pick a random tile next to the team's area, else random
    let idx=-1;
    for(let tries=0;tries<12;tries++){const i=Math.floor(rand(0,grid.length));const x=i%COLS,y=(i/COLS)|0;
      const nb=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const xx=x+dx,yy=y+dy;return xx>=0&&yy>=0&&xx<COLS&&yy<ROWS&&grid[yy*COLS+xx]===ti});
      if(grid[i]!==ti&&!shield[i]&&(nb||tries>8)){idx=i;break}}
    if(idx<0)continue;grid[idx]=ti;flash.push({i:idx,t:.4});if(u)score.set(u.id,(score.get(u.id)||0)+1);
  }
}
function counts(){const c=[0,0,0,0];for(const g of grid)if(g>=0)c[g]++;return c}
A.start({
  title:'Color Wars',music:'battle',howto:'Type RED, BLUE, GREEN or YELLOW · tap to paint',
  chatWords:['red','blue','green','yellow'],
  powers:[['SPLASH','paint 6 tiles'],['BUCKET','paint 15 tiles'],['SHIELD','your tiles locked 15s'],['FLOOD','paint 40 tiles']],
  bannerY:1550,legendY:1660,reset,
  onChat(u,text){const i=TEAMS.findIndex(x=>x.re.test(text));if(i>=0){const had=team.get(u.id);team.set(u.id,i);names.set(u.id,u.name);if(had!==i){A.sfx('join');if(!u.cpu)A.banner(`${u.name} joined ${TEAMS[i].n}!`,TEAMS[i].c)}}},
  onLike(u,n){const ti=teamOf(u);paint(ti,Math.ceil(n/3),u);A.sfx('tick')},
  onPower(u,total,tier){const ti=teamOf(u),T=TEAMS[ti];
    if(tier===0){paint(ti,6,u);A.banner(`⚡ ${u.name}: SPLASH for ${T.n}!`,T.c)}
    else if(tier===1){paint(ti,15,u);A.banner(`⚡ ${u.name}: BUCKET for ${T.n}!`,T.c)}
    else if(tier===2){grid.forEach((g,i)=>{if(g===ti)shield[i]=15});A.banner(`⚡ ${u.name} SHIELDED ${T.n}!`,T.c)}
    else{paint(ti,40,u);A.banner(`⚡ ${u.name}: FLOOD for ${T.n}!`,T.c)}},
  update(dt){
    for(let i=0;i<shield.length;i++)if(shield[i]>0)shield[i]=Math.max(0,shield[i]-dt);
    for(const f of flash)f.t-=dt;flash=flash.filter(f=>f.t>0);
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    t-=dt;A.phase(t<20?2:1);
    if(t<=0){const c=counts(),best=c.indexOf(Math.max(...c));if(!A.warm())wins[best]++;over=8;A.sfx('win');A.banner(`${TEAMS[best].n} WINS THE MAP!`,TEAMS[best].c)}
  },
  draw(c){
    A.bg('#16112e','#07050f');
    A.title('COLOR WARS',`${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`);
    A.howto();
    const cnt=counts(),tot=COLS*ROWS;
    TEAMS.forEach((T,i)=>{const x=60+i*((W-120)/4),w=(W-120)/4-12;panel(x,300,w,92,'#0009');
      c.fillStyle=T.c;A.rr(x,380,w*cnt[i]/tot,12,6);c.fill();
      A.txt(`${T.n}`,x+w/2,330,24,T.c);A.txt(`${Math.round(cnt[i]/tot*100)}% · ${wins[i]}W`,x+w/2,362,24,'#fff')});
    for(let i=0;i<grid.length;i++){const x=GX+(i%COLS)*CELL,y=GY+((i/COLS)|0)*CELL;
      c.fillStyle=grid[i]<0?'#ffffff10':TEAMS[grid[i]].c;A.rr(x+3,y+3,CELL-6,CELL-6,12);c.fill();
      if(shield[i]>0){c.strokeStyle='#fff';c.lineWidth=4;c.stroke()}}
    for(const f of flash){const x=GX+(f.i%COLS)*CELL,y=GY+((f.i/COLS)|0)*CELL;c.fillStyle=`rgba(255,255,255,${f.t*1.5})`;A.rr(x+3,y+3,CELL-6,CELL-6,12);c.fill()}
    if(over){const best=cnt.indexOf(Math.max(...cnt));panel(80,820,W-160,260,'#000d');A.txt(`${TEAMS[best].n} WINS!`,W/2,910,90,TEAMS[best].c,'center','Bungee',400);
      const mvp=A.topOf(score).filter(([id])=>team.get(id)===best)[0];if(mvp)A.txt(`MVP: ${names.get(mvp[0])}`,W/2,1010,44,'#ffd25d')}
    A.board(score,names,60,1380,W-120,'🎨 TOP PAINTERS',1);
  }
});
