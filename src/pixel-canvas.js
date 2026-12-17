// title: Pixel Canvas
// about: Paint pixel art together, type a spot and a color
// tag: Creative
// search: Pixel Canvas is a shared pixel art board for a TikTok LIVE stream. Viewers type a spot and a color like C5 red to paint a pixel, and the whole chat creates art together, with taps adding sparkles to random pixels. Lightning power-ups paint a big brush, a rainbow row and a fill. A collaborative pixel painting overlay.
// art: <rect width="100" height="100" fill="#fff"/><g><rect x="20" y="20" width="12" height="12" fill="#ff4d4d"/><rect x="32" y="20" width="12" height="12" fill="#ff4d4d"/><rect x="56" y="20" width="12" height="12" fill="#ff4d4d"/><rect x="68" y="20" width="12" height="12" fill="#ff4d4d"/><rect x="20" y="32" width="60" height="12" fill="#ff4d4d"/><rect x="32" y="44" width="36" height="12" fill="#ff4d4d"/><rect x="44" y="56" width="12" height="12" fill="#ff4d4d"/></g><rect x="10" y="80" width="80" height="10" fill="#3fa9ff"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const N=16,S=58,X0=(W-N*S)/2,Y0=420,LET='ABCDEFGHIJKLMNOP';
const PAL={red:'#ff4d4d',orange:'#ff8c42',yellow:'#ffd23f',green:'#2bd67b',blue:'#3fa9ff',purple:'#b07bff',pink:'#ff7ac8',white:'#ffffff',black:'#222222',brown:'#8a5a3a'};
let px,painters=new Map(),names=new Map(),fx=[],count=0;
function reset(){px=Array(N*N).fill('#1b1b2a')}
function paint(i,col,u){if(i<0||i>=N*N)return;px[i]=col;count++;fx.push({i,t:.5});if(u){names.set(u.id,u.name);painters.set(u.id,(painters.get(u.id)||0)+1)}}
A.start({
  title:'Pixel Canvas',music:'menu',howto:'Type a spot + color, like C5 red · paint together!',
  chatWords:()=>`${LET[Math.floor(rand(0,N))]}${1+Math.floor(rand(0,N))} ${pick(Object.keys(PAL))}`,cpuPace:.7,
  powers:[['BIG BRUSH','paint a 3x3 block'],['RAINBOW ROW','a rainbow row'],['FILL','fill 5x5 with your color'],['MASTERPIECE','a rainbow heart']],
  bannerY:305,legendY:1640,reset,
  onChat(u,text){const m=text.trim().toUpperCase().match(/^([A-P])\s?(\d{1,2})\s+([A-Z]+)/);if(!m)return;const y=+m[2]-1,x=LET.indexOf(m[1]),col=PAL[m[3].toLowerCase()];if(!col||y<0||y>=N)return;
    paint(y*N+x,col,u);A.sfx('tick');names.set(u.id,u.name);lastCol.set(u.id,col)},
  onLike(u,n){names.set(u.id,u.name)},
  onPower(u,total,tier){const col=lastCol.get(u.id)||pick(Object.values(PAL)),cx=1+Math.floor(rand(0,N-2)),cy=1+Math.floor(rand(0,N-2));
    if(tier===0)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)paint((cy+dy)*N+cx+dx,col,u);
    else if(tier===1){const rb=Object.values(PAL).slice(0,7);for(let x=0;x<N;x++)paint(cy*N+x,rb[x%7],u)}
    else if(tier===2){const x0=clamp(cx-2,0,N-5),y0=clamp(cy-2,0,N-5);for(let dy=0;dy<5;dy++)for(let dx=0;dx<5;dx++)paint((y0+dy)*N+x0+dx,col,u)}
    else{const heart=['.XX...XX.','XXXX.XXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..','...XXX...','....X....'];const rb=Object.values(PAL).slice(0,7);
      heart.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='X')paint((4+y)*N+3+x,rb[y%7],u)}))}
    A.banner(`⚡ ${u.name}: ${['BIG BRUSH','RAINBOW ROW','FILL','MASTERPIECE'][tier]}!`,'#ffd25d')},
  update(dt){for(const f of fx)f.t-=dt;fx=fx.filter(f=>f.t>0);A.phase(fx.length>10?1:0)},
  draw(c){
    A.bg('#2a2a3a','#101018');A.title('PIXEL CANVAS',`${count} pixels painted`);A.howto();
    for(let i=0;i<N*N;i++){c.fillStyle=px[i];c.fillRect(X0+(i%N)*S,Y0+((i/N)|0)*S,S-2,S-2)}
    for(const f of fx){c.strokeStyle='#fff';c.lineWidth=4;c.globalAlpha=f.t*2;c.strokeRect(X0+(f.i%N)*S,Y0+((f.i/N)|0)*S,S-2,S-2)}c.globalAlpha=1;
    for(let k=0;k<N;k++){txt(LET[k],X0+k*S+S/2,Y0-24,24,'#fff','center','Bungee',400);txt(String(k+1),X0-26,Y0+k*S+S/2,22,'#fff','center','Bungee',400)}
    const keys=Object.keys(PAL),yb=Y0+N*S+30;keys.forEach((k,i)=>{const x=80+(i%5)*((W-160)/5),y=yb+Math.floor(i/5)*50;c.fillStyle=PAL[k];c.beginPath();c.arc(x+16,y+16,16,0,7);c.fill();txt(k,x+42,y+16,24,'#fff','left','Rubik',700)});
    A.board(painters,names,200,yb+95,W-400,'🎨 TOP ARTISTS',2);
  }
});
const lastCol=new Map();
