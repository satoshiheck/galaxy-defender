// title: Odd One Out
// about: Find the different emoji in the grid, type its number
// tag: Spot it
// search: Odd One Out is a spot the difference game for a TikTok LIVE stream. A grid of matching emojis hides one that is different, and viewers type its number to score. Grids get bigger and trickier each round. Lightning power-ups highlight a row, add time or give double points. A find the odd emoji overlay.
// art: <rect width="100" height="100" fill="#0d3b4a"/><g font-size="14" text-anchor="middle"><text x="22" y="30">🐶</text><text x="50" y="30">🐶</text><text x="78" y="30">🐶</text><text x="22" y="58">🐶</text><text x="50" y="58">🐱</text><text x="78" y="58">🐶</text><text x="22" y="86">🐶</text><text x="50" y="86">🐶</text><text x="78" y="86">🐶</text></g><circle cx="50" cy="53" r="11" fill="none" stroke="#ffd25d" stroke-width="2"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const PAIRS=[['🐶','🐱'],['🍎','🍅'],['😀','😃'],['🌕','🌝'],['⭐','🌟'],['🍩','🥯'],['🐸','🐢'],['❤️','🧡'],['🔵','🟣'],['🍋','🍌'],['🐻','🐨'],['⚽','🏀'],['😎','🤓'],['🌸','🌺'],['🍪','🥠'],['🐟','🐠']];
let n,odd,pair,t,state,stT,first,rowHint=-1,dbl=0,round=0,score=new Map(),names=new Map();
function next(){round++;n=Math.min(8,3+Math.floor(round/3));odd=Math.floor(rand(0,n*n));pair=pick(PAIRS);t=15;state='go';first=[];rowHint=-1}
A.start({
  title:'Odd One Out',music:'menu',howto:'Find the different emoji · type its number',
  chatWords:()=>String(Math.random()<.3?odd+1:1+Math.floor(rand(0,n*n))),cpuPace:1.3,
  powers:[['ROW HINT','its row lights up'],['+8 SECONDS','more time'],['DOUBLE POINTS','x2 for 60s'],['EAGLE EYE','hint + x2']],
  bannerY:1520,legendY:1640,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='go'||first.some(f=>f.id===u.id))return;const k=parseInt(text.trim());if(k===odd+1){first.push(u);
    score.set(u.id,(score.get(u.id)||0)+Math.round([30,20,10][first.length-1]*(dbl>0?2:1)));A.sfx('tick');if(first.length>=3){state='done';stT=3}}},
  onLike(){},
  onPower(u,total,tier){
    if(tier===0||tier===3)rowHint=Math.floor(odd/n);if(tier===1)t+=8;if(tier>=2)dbl=60;
    A.banner(`⚡ ${u.name}: ${['ROW HINT','+8 SECONDS','DOUBLE POINTS','EAGLE EYE'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='go'){t-=dt;A.phase(t<5?2:1);if(t<=0){state='done';stT=3;A.sfx(first.length?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#0d3b4a','#03141a');A.title('ODD ONE OUT',`${n}x${n} · ${Math.ceil(Math.max(0,t))}s`+(dbl>0?' · x2':''));A.howto();
    const size=Math.floor((W-120)/n),x0=(W-size*n)/2,y0=320;
    for(let i=0;i<n*n;i++){const x=x0+(i%n)*size,y=y0+Math.floor(i/n)*size;
      c.fillStyle=Math.floor(i/n)===rowHint?'#ffd25d33':(state==='done'&&i===odd)?'#5dffb0':'#ffffff10';A.rr(x+4,y+4,size-8,size-8,14);c.fill();
      txt(i===odd?pair[1]:pair[0],x+size/2,y+size/2+4,size*.5,'#fff','center','Rubik',400);
      c.font=`800 ${Math.max(14,size*.16)}px Rubik`;c.fillStyle='#ffffffaa';c.textAlign='left';c.fillText(String(i+1),x+12,y+size*.16)}
    const yb=y0+size*n+30;
    txt(first.length?`🥇 ${first.map(f=>f.name).join('  ')}`:'',W/2,yb+20,A.fit(`🥇 ${first.map(f=>f.name).join('  ')}`,W-120,34),'#ffd25d');
    A.board(score,names,200,yb+60,W-400,'👀 SHARP EYES',3);
  }
});
