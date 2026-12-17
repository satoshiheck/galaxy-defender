// title: Four in a Row
// about: Team RED vs team GOLD vote columns, connect four to win
// tag: Team battle · Strategy
// search: Four in a Row is a team strategy battle for a TikTok LIVE stream. Viewers type RED or GOLD to join a team, then vote a column from 1 to 7 on their team's turn, and the most voted column drops a disc. First team to line up four wins. Lightning power-ups give vote weight, an extra turn and a hint. A connect four team vote overlay.
// art: <rect width="100" height="100" fill="#1b3a8a"/><g><circle cx="20" cy="80" r="7" fill="#ff4d4d"/><circle cx="36" cy="80" r="7" fill="#ffd23f"/><circle cx="52" cy="80" r="7" fill="#ff4d4d"/><circle cx="36" cy="64" r="7" fill="#ff4d4d"/><circle cx="52" cy="64" r="7" fill="#ffd23f"/><circle cx="52" cy="48" r="7" fill="#ff4d4d"/><circle cx="68" cy="80" r="7" fill="#ffd23f"/><circle cx="68" cy="32" r="7" fill="#0b1a4a"/><circle cx="20" cy="64" r="7" fill="#0b1a4a"/></g>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const C=7,R=6,T=[{n:'RED',c:'#ff4d4d',re:/\bred\b|🔴/i},{n:'GOLD',c:'#ffd23f',re:/\bgold\b|🟡|yellow/i}];
let g,turn,votes,voted,t,state,stT,winLine=null,team=new Map(),names=new Map(),weight=new Map(),extra=[0,0],hintCol=-1,wins=[0,0];
function reset(){g=Array(C*R).fill(-1);turn=Math.random()<.5?0:1;newTurn();winLine=null}
function newTurn(){votes=Array(C).fill(0);voted=new Map();t=15;state='vote';hintCol=-1}
const at=(x,y)=>x<0||y<0||x>=C||y>=R?-2:g[y*C+x];
function drop(col,p){for(let y=R-1;y>=0;y--)if(g[y*C+col]<0){g[y*C+col]=p;return y}return -1}
function lineFrom(x,y,p){for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let cells=[[x,y]];for(const s of [1,-1]){let k=1;while(at(x+dx*k*s,y+dy*k*s)===p){cells.push([x+dx*k*s,y+dy*k*s]);k++}}if(cells.length>=4)return cells}return null}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const a=[...team.values()].filter(v=>v===0).length;team.set(u.id,a<=team.size-a?0:1)}return team.get(u.id)}
A.start({
  title:'Four in a Row',music:'battle',howto:'Type RED or GOLD to join · on your turn vote a column 1-7',
  chatWords:()=>Math.random()<.2?(Math.random()<.5?'red':'gold'):String(1+Math.floor(rand(0,7))),
  powers:[['VOTE x5','your vote counts 5 times'],['HINT','a good column glows'],['EXTRA TURN','your team goes twice'],['MASTER MOVE','hint + extra turn']],
  bannerY:1450,legendY:1640,reset,
  onChat(u,text){const i=T.findIndex(x=>x.re.test(text));if(i>=0){team.set(u.id,i);names.set(u.id,u.name);return}
    const n=parseInt(text.trim());if(state!=='vote'||!(n>=1&&n<=7)||g[n-1]>=0)return;if(side(u)!==turn)return;
    if(voted.has(u.id))votes[voted.get(u.id)]-=weight.get(u.id)||1;voted.set(u.id,n-1);votes[n-1]+=weight.get(u.id)||1;A.sfx('tick')},
  onLike(){},
  onPower(u,total,tier){const s=side(u);if(tier===0)weight.set(u.id,5);
    if(tier===1||tier===3){let best=-1;for(let x=0;x<C&&best<0;x++){if(g[x]>=0)continue;const y=drop(x,s);if(y>=0){if(lineFrom(x,y,s))best=x;g[y*C+x]=-1}}
      for(let x=0;x<C&&best<0;x++){if(g[x]>=0)continue;const y=drop(x,1-s);if(y>=0){if(lineFrom(x,y,1-s))best=x;g[y*C+x]=-1}}hintCol=best>=0?best:3}
    if(tier>=2)extra[s]++;A.banner(`⚡ ${u.name}: ${['VOTE x5','HINT','EXTRA TURN','MASTER MOVE'][tier]} for ${T[s].n}!`,T[s].c)},
  update(dt){
    if(state==='vote'){t-=dt;A.phase(t<4?2:1);if(t<=0){let col=votes.indexOf(Math.max(...votes));if(votes[col]<=0||g[col]>=0){const f=[...Array(C).keys()].filter(x=>g[x]<0);col=f[Math.floor(rand(0,f.length))]}
      const y=drop(col,turn);A.sfx('power');const line=lineFrom(col,y,turn);
      if(line){winLine=line;state='end';stT=7;if(!A.warm())wins[turn]++;A.sfx('win')}else if(g.every(v=>v>=0)){state='end';stT=5}
      else{if(extra[turn]>0)extra[turn]--;else turn=1-turn;newTurn()}}}
    else{A.phase(0);stT-=dt;if(stT<=0){weight.clear();reset()}}},
  draw(c){
    A.bg('#0b1a4a','#050b20');A.title('FOUR IN A ROW',`RED ${wins[0]} - ${wins[1]} GOLD`);A.howto();
    const S=130,x0=W/2-S*C/2,y0=440;panel(x0-20,y0-20,S*C+40,S*R+40,'#1b3a8a');
    for(let y=0;y<R;y++)for(let x=0;x<C;x++){const v=g[y*C+x];c.fillStyle=v<0?'#0b1a4a':T[v].c;c.beginPath();c.arc(x0+x*S+S/2,y0+y*S+S/2,S/2-12,0,7);c.fill()}
    if(winLine){c.strokeStyle='#fff';c.lineWidth=14;c.beginPath();for(const [x,y] of winLine){c.moveTo(x0+x*S+S/2+40,y0+y*S+S/2);c.arc(x0+x*S+S/2,y0+y*S+S/2,40,0,7)}c.stroke()}
    const tot=Math.max(1,votes.reduce((a,v)=>a+v,0));
    for(let x=0;x<C;x++){txt(String(x+1),x0+x*S+S/2,y0-60,44,x===hintCol?'#5dffb0':'#fff','center','Bungee',400);if(state==='vote'&&votes[x])txt(`${Math.round(votes[x]/tot*100)}%`,x0+x*S+S/2,y0+S*R+50,28,T[turn].c)}
    txt(state==='vote'?`${T[turn].n}'s TURN · ${Math.ceil(t)}s`:winLine?`${T[g[winLine[0][1]*C+winLine[0][0]]].n} WINS!`:'DRAW!',W/2,y0+S*R+120,50,state==='vote'?T[turn].c:'#fff','center','Bungee',400);
    for(const i of [0,1])txt(`${T[i].n}: ${[...team.values()].filter(v=>v===i).length}`,i?W-80:80,y0+S*R+180,30,T[i].c,i?'right':'left');
  }
});
