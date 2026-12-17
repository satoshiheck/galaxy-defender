// title: Tic Tac Chat
// about: The whole chat plays X against the CPU, vote 1 to 9
// tag: Chat vs CPU
// search: Tic Tac Chat is a crowd versus computer game for a TikTok LIVE stream. The whole chat plays as X by voting a square from 1 to 9, and the most voted square is played before the computer answers as O. Lightning power-ups give extra vote weight, a hint and a CPU skip. A tic tac toe chat vote overlay.
// art: <rect width="100" height="100" fill="#11314a"/><g stroke="#fff" stroke-width="3"><line x1="37" y1="12" x2="37" y2="88"/><line x1="63" y1="12" x2="63" y2="88"/><line x1="12" y1="37" x2="88" y2="37"/><line x1="12" y1="63" x2="88" y2="63"/></g><g stroke="#ff5d8f" stroke-width="4"><line x1="17" y1="17" x2="32" y2="32"/><line x1="32" y1="17" x2="17" y2="32"/><line x1="68" y1="68" x2="83" y2="83"/><line x1="83" y1="68" x2="68" y2="83"/></g><circle cx="50" cy="50" r="8" fill="none" stroke="#5dd5ff" stroke-width="4"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let b,votes,voters,t,state,stT,result='',score={chat:0,cpu:0,draw:0},hint=-1,skip=false,names=new Map(),helpers=new Map(),bonus=new Map();
function reset(){b=Array(9).fill('');newTurn()}
function newTurn(){votes=Array(9).fill(0);voters=new Map();t=15;state='vote';hint=-1}
function win(p){return LINES.some(l=>l.every(i=>b[i]===p))}
function cpuMove(){const free=b.map((v,i)=>v?-1:i).filter(i=>i>=0);
  const tryWin=p=>{for(const i of free){b[i]=p;const w=win(p);b[i]='';if(w)return i}return -1};
  let m=tryWin('O');if(m<0&&Math.random()<.8)m=tryWin('X');if(m<0&&!b[4]&&Math.random()<.7)m=4;if(m<0)m=free[Math.floor(rand(0,free.length))];b[m]='O'}
function check(){if(win('X')){result='CHAT WINS!';score.chat++;A.sfx('win');return true}if(win('O')){result='CPU WINS!';score.cpu++;A.sfx('lose');return true}
  if(b.every(v=>v)){result="IT'S A DRAW!";score.draw++;return true}return false}
A.start({
  title:'Tic Tac Chat',music:'battle',howto:'Chat is X · vote a square 1 to 9 · beat the CPU!',
  chatWords:()=>String(1+Math.floor(rand(0,9))),
  powers:[['VOTE x5','your vote counts 5 times'],['HINT','best square glows'],['CPU SKIPS','CPU misses its next turn'],['MASTERMIND','hint + skip']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='vote')return;const n=parseInt(text.trim());if(!(n>=1&&n<=9)||b[n-1])return;
    if(voters.has(u.id))votes[voters.get(u.id)]-=bonus.get(u.id)||1;voters.set(u.id,n-1);votes[n-1]+=bonus.get(u.id)||1;A.sfx('tick')},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);helpers.set(u.id,(helpers.get(u.id)||0)+1);
    if(tier===0)bonus.set(u.id,5);if(tier===1||tier===3){const free=b.map((v,i)=>v?-1:i).filter(i=>i>=0);let best=-1;for(const i of free){b[i]='X';if(win('X'))best=i;b[i]=''}
      if(best<0)for(const i of free){b[i]='O';if(win('O'))best=i;b[i]=''}hint=best>=0?best:(b[4]?free[0]:4)}
    if(tier>=2)skip=true;A.banner(`⚡ ${u.name}: ${['VOTE x5','HINT','CPU SKIPS','MASTERMIND'][tier]}!`,'#ffd25d')},
  update(dt){
    if(state==='vote'){t-=dt;A.phase(t<4?2:1);if(t<=0){let m=votes.indexOf(Math.max(...votes));if(votes[m]<=0){const f=b.map((v,i)=>v?-1:i).filter(i=>i>=0);m=f[Math.floor(rand(0,f.length))]}
      b[m]='X';A.sfx('power');if(check()){state='end';stT=5}else{state='cpu';stT=1.2}}}
    else if(state==='cpu'){stT-=dt;if(stT<=0){if(skip){skip=false;A.banner('CPU skipped its turn!','#5dffb0')}else cpuMove();if(check()){state='end';stT=5}else newTurn()}}
    else{A.phase(0);stT-=dt;if(stT<=0){bonus.clear();reset()}}},
  draw(c){
    A.bg('#11314a','#051420');A.title('TIC TAC CHAT',`CHAT ${score.chat} · CPU ${score.cpu} · DRAW ${score.draw}`);A.howto();
    const S=240,x0=W/2-S*1.5,y0=380;const tot=Math.max(1,votes.reduce((a,v)=>a+v,0));
    for(let i=0;i<9;i++){const x=x0+(i%3)*S,y=y0+Math.floor(i/3)*S;panel(x+8,y+8,S-16,S-16,i===hint?'#ffd25d44':'#ffffff10');
      if(b[i]==='X'){c.strokeStyle='#ff5d8f';c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(x+60,y+60);c.lineTo(x+S-60,y+S-60);c.moveTo(x+S-60,y+60);c.lineTo(x+60,y+S-60);c.stroke()}
      else if(b[i]==='O'){c.strokeStyle='#5dd5ff';c.lineWidth=26;c.beginPath();c.arc(x+S/2,y+S/2,S/2-60,0,7);c.stroke()}
      else{txt(String(i+1),x+S/2,y+S/2-14,70,'#ffffff55','center','Bungee',400);if(state==='vote')txt(`${Math.round(votes[i]/tot*100)}%`,x+S/2,y+S-50,32,'#ffd25d')}}
    txt(state==='vote'?`VOTE! ${Math.ceil(t)}s · ${voters.size} voters`:state==='cpu'?'CPU is thinking…':result,W/2,y0+S*3+50,44,state==='end'?'#ffd25d':'#fff','center','Bungee',400);
    A.board(helpers,names,200,1200,W-400,'⚡ TOP HELPERS',3);
  }
});
