// title: Treasure Dig
// about: Dig the map together, type a spot like B4
// tag: Co-op · Explore
// search: Treasure Dig is a co-op digging game for a TikTok LIVE stream. A sandy map hides treasure chests, and viewers type a spot like B4 to dig there, with numbers showing how close the treasure is. Taps dig random spots. Lightning power-ups reveal a row, drop a treasure radar and dig a whole area. A minesweeper style treasure hunt overlay.
// art: <rect width="100" height="100" fill="#e0b46a"/><g stroke="#b88a40" stroke-width="1"><line x1="25" y1="0" x2="25" y2="100"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="75" y1="0" x2="75" y2="100"/><line x1="0" y1="25" x2="100" y2="25"/><line x1="0" y1="50" x2="100" y2="50"/><line x1="0" y1="75" x2="100" y2="75"/></g><rect x="52" y="54" width="20" height="16" rx="2" fill="#a0522d"/><rect x="52" y="54" width="20" height="5" fill="#ffd25d"/><text x="12" y="20" font-size="12" font-family="Bungee" fill="#fff">2</text>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const N=8,CELL=110,GX=(W-N*CELL)/2,GY=420,LET='ABCDEFGH';
let cells,chests,found,map=1,diggers=new Map(),names=new Map(),fx=[],over=0;
function reset(){cells=Array(N*N).fill(0);chests=new Set();while(chests.size<4)chests.add(Math.floor(rand(0,N*N)));found=0;over=0}
function near(i){const x=i%N,y=(i/N)|0;let best=99;for(const c of chests){const d=Math.max(Math.abs(c%N-x),Math.abs(((c/N)|0)-y));best=Math.min(best,d)}return best}
function dig(i,u){if(over||i<0||i>=N*N||cells[i])return;cells[i]=1;fx.push({i,t:.5});
  if(u){names.set(u.id,u.name);diggers.set(u.id,(diggers.get(u.id)||0)+1)}
  if(chests.has(i)){found++;A.sfx('win');if(u)diggers.set(u.id,(diggers.get(u.id)||0)+20);A.banner(`💰 ${u?u.name:'Someone'} found a TREASURE!`,'#ffd25d');if(found>=chests.size){over=7;A.banner(`MAP ${map} CLEARED!`,'#5dffb0')}}else A.sfx('tick')}
A.start({
  title:'Treasure Dig',music:'space',howto:'Type a spot like B4 to dig · numbers = how far the treasure is',
  chatWords:()=>LET[Math.floor(rand(0,N))]+(1+Math.floor(rand(0,N))),
  powers:[['SHOVEL','dig 3 spots'],['RADAR','glows near a treasure'],['ROW BLAST','dig a whole row'],['EXCAVATOR','dig a 3x3 area x2']],
  bannerY:1580,legendY:1650,reset,
  onChat(u,text){const m=text.trim().toUpperCase().match(/^([A-H])\s?([1-8])\b/);if(m)dig((+m[2]-1)*N+LET.indexOf(m[1]),u)},
  onLike(u,n){if(Math.random()<Math.min(1,n/15)){const free=cells.map((v,i)=>v?-1:i).filter(i=>i>=0);if(free.length)dig(free[Math.floor(rand(0,free.length))],u)}},
  onPower(u,total,tier){names.set(u.id,u.name);const free=()=>cells.map((v,i)=>v?-1:i).filter(i=>i>=0);
    if(tier===0)for(let k=0;k<3;k++){const f=free();if(f.length)dig(f[Math.floor(rand(0,f.length))],u)}
    else if(tier===1){const c=[...chests].find(c=>!cells[c]);if(c!==undefined){const x=c%N,y=(c/N)|0;fx.push({i:clamp(y+Math.round(rand(-1,1)),0,N-1)*N+clamp(x+Math.round(rand(-1,1)),0,N-1),t:6,radar:1})}}
    else if(tier===2){const c=[...chests].find(c=>!cells[c]);const row=c!==undefined&&Math.random()<.5?(c/N)|0:Math.floor(rand(0,N));for(let x=0;x<N;x++)dig(row*N+x,u)}
    else for(let k=0;k<2;k++){const cx=1+Math.floor(rand(0,N-2)),cy=1+Math.floor(rand(0,N-2));for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)dig((cy+dy)*N+cx+dx,u)}
    A.banner(`⚡ ${u.name}: ${['SHOVEL','RADAR','ROW BLAST','EXCAVATOR'][tier]}!`,'#ffd25d')},
  update(dt){for(const f of fx)f.t-=dt;fx=fx.filter(f=>f.t>0);
    if(over){over-=dt;A.phase(0);if(over<=0){map++;reset()}}else A.phase(found>=chests.size-1?2:found?1:0)},
  draw(c){
    A.bg('#f0cf8a','#b88a40');A.title('TREASURE DIG',`MAP ${map} · ${found}/${chests.size} FOUND`);A.howto();
    for(let i=0;i<N*N;i++){const x=GX+(i%N)*CELL,y=GY+((i/N)|0)*CELL;
      if(!cells[i]){c.fillStyle=(i+((i/N)|0))%2?'#e0b46a':'#d6a85c';c.fillRect(x,y,CELL,CELL)}
      else{c.fillStyle='#8a6030';c.fillRect(x,y,CELL,CELL);
        if(chests.has(i)){c.fillStyle='#a0522d';A.rr(x+20,y+30,CELL-40,CELL-50,8);c.fill();c.fillStyle='#ffd25d';c.fillRect(x+20,y+30,CELL-40,16)}
        else{const d=near(i);txt(String(d),x+CELL/2,y+CELL/2,48,d<=1?'#ff5d5d':d<=2?'#ffd25d':'#fff','center','Bungee',400)}}
      c.strokeStyle='#00000022';c.strokeRect(x,y,CELL,CELL)}
    for(let k=0;k<N;k++){txt(LET[k],GX+k*CELL+CELL/2,GY-30,34,'#5a3a10','center','Bungee',400);txt(String(k+1),GX-34,GY+k*CELL+CELL/2,34,'#5a3a10','center','Bungee',400)}
    for(const f of fx){const x=GX+(f.i%N)*CELL,y=GY+((f.i/N)|0)*CELL;c.strokeStyle=f.radar?'#5dffb0':'#fff';c.lineWidth=8;c.strokeRect(x+4,y+4,CELL-8,CELL-8)}
    if(over){panel(80,700,W-160,200,'#000c');txt('ALL TREASURE FOUND!',W/2,800,60,'#ffd25d','center','Bungee',400)}
    A.board(diggers,names,200,1340,W-400,'⛏️ TOP DIGGERS',3);
  }
});
