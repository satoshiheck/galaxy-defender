// title: RPS Royale
// about: Rock paper scissors vs the boss, last hand standing wins
// tag: Battle
// search: RPS Royale is a rock paper scissors battle royale for a TikTok LIVE stream. Viewers type R, P or S to beat the boss hand each round. Lose and you are knocked out, last hands standing win. Taps fill a boss tell meter and lightning power-ups give extra lives or revives.
// art: <rect width="100" height="100" fill="#3a1d6e"/><text x="50" y="45" font-size="34" text-anchor="middle">✊</text><text x="25" y="88" font-size="30" text-anchor="middle">✋</text><text x="75" y="88" font-size="30" text-anchor="middle">✌️</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const EM={R:'✊',P:'✋',S:'✌️'},NM={R:'ROCK',P:'PAPER',S:'SCISSORS'},BEATS={R:'S',P:'R',S:'P'};
let state,t,round,boss,picks,alive,out,tell,tellM=0,wins=new Map(),names=new Map(),msg='',lastWin=[];
function reset(){state='lobby';t=15;round=0;picks=new Map();alive=new Map();out=[];tell=null;boss=null;msg=''}
function join(id){if(!alive.has(id))alive.set(id,1)}
function newRound(){round++;state='round';t=Math.max(6,10-round*.5);picks=new Map();boss=pick(['R','P','S']);tell=null;if(tellM>=1){giveTell();tellM=0}}
function giveTell(){const no=['R','P','S'].filter(k=>k!==boss);tell=pick(no)}
function reveal(){state='reveal';t=3.5;let lost=0;
  for(const [id,l] of [...alive]){const p=picks.get(id);let lose=!p||BEATS[boss]===p;
    if(lose){if(l>1)alive.set(id,l-1);else{alive.delete(id);out.push(id);lost++}}}
  msg=`Boss threw ${NM[boss]} · ${lost} knocked out`;A.sfx(lost?'boom':'win')}
function finish(){state='end';t=6;lastWin=[...alive.keys()];
  for(const id of lastWin)wins.set(id,(wins.get(id)||0)+1);
  msg=lastWin.length?`${lastWin.slice(0,3).map(id=>names.get(id)).join(', ')}${lastWin.length>3?` +${lastWin.length-3}`:''} WIN!`:'The boss wins this one!';
  A.sfx(lastWin.length?'win':'lose')}
A.start({
  title:'RPS Royale',music:'battle',howto:'Type R, P or S to beat the boss · lose and you are out',
  chatWords:()=>pick(['r','p','s','rock','paper','scissors']),cpuPace:.7,
  powers:[['EXTRA LIFE','survive one loss'],['BOSS TELL','shows a move the boss won\'t throw'],['REVIVE SQUAD','brings back 5 knocked out'],['KING HAND','+2 lives + boss tell']],
  bannerY:1430,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);const m=text.trim().toUpperCase().match(/^(R|P|S|ROCK|PAPER|SCISSORS)\b/);if(!m)return;const k=m[1][0];
    if(state==='lobby'){join(u.id);picks.set(u.id,k);A.sfx('join')}
    else if(state==='round'&&alive.has(u.id)&&!picks.has(u.id)){picks.set(u.id,k);A.sfx('tick')}},
  onLike(u,n){tellM=Math.min(1,tellM+n*.004);if(tellM>=1&&state==='round'&&!tell){giveTell();tellM=0;A.banner('👀 Taps cracked the BOSS TELL!','#5dd5ff')}},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0||tier===3){if(alive.has(u.id))alive.set(u.id,alive.get(u.id)+(tier===3?2:1));else if(state==='lobby'){alive.set(u.id,tier===3?3:2)}}
    if((tier===1||tier===3)&&state==='round')giveTell();
    if(tier===2){out.splice(-5).forEach(id=>alive.set(id,1))}
    A.banner(`⚡ ${u.name}: ${['EXTRA LIFE','BOSS TELL','REVIVE SQUAD','KING HAND'][tier]}!`,'#ffd25d')},
  update(dt){t-=dt;
    if(state==='lobby'){A.phase(0);if(t<=0){if(alive.size){const first=picks;newRound();picks=first;}else t=8}}
    else if(state==='round'){A.phase(t<3?2:1);if(alive.size&&picks.size>=alive.size)t=Math.min(t,1.5);if(t<=0)reveal()}
    else if(state==='reveal'){if(t<=0){if(alive.size<=1||round>=8)finish();else newRound()}}
    else if(state==='end'&&t<=0)reset()},
  draw(c){
    A.bg('#2a1452','#0c0620');
    A.title('RPS ROYALE',state==='lobby'?`JOIN NOW · ${Math.ceil(Math.max(0,t))}s`:state==='end'?'GAME OVER':`ROUND ${round} · ${alive.size} LEFT`);A.howto();
    // boss hand
    panel(W/2-190,370,380,300,'#ffffff12');txt('BOSS',W/2,410,30,'#ffd25d','center','Bungee',400);
    const bob=Math.sin(performance.now()/120)*12;
    if(state==='round')txt(['✊','✋','✌️'][Math.floor(performance.now()/180)%3],W/2,545+bob,150,'#fff');
    else if(state==='reveal'||state==='end')txt(boss?EM[boss]:'✊',W/2,545,150,'#fff');
    else txt('❔',W/2,545,130,'#fff');
    if(state!=='lobby')txt(state==='round'?`${Math.ceil(Math.max(0,t))}`:'',W/2,640,34,'#fff');
    if(tell&&state==='round')txt(`👀 boss WON'T throw ${NM[tell]}`,W/2,710,36,'#5dd5ff');
    else if(msg&&state!=='round')txt(msg,W/2,710,40,state==='end'?'#ffd25d':'#fff','center','Bungee',400);
    // pick bars
    const cnt={R:0,P:0,S:0};for(const p of picks.values())cnt[p]++;const tot=Math.max(1,picks.size);
    ['R','P','S'].forEach((k,i)=>{const x=70+i*((W-140)/3),w=(W-140)/3-20,win=(state==='reveal'||state==='end')&&boss&&BEATS[k]===boss,lose=(state==='reveal'||state==='end')&&boss&&BEATS[boss]===k;
      panel(x,770,w,220,win?'#2bd67b66':lose?'#ff5d5d44':'#ffffff14');txt(EM[k],x+w/2,840,70,'#fff');txt(NM[k],x+w/2,915,28,'#fff','center','Bungee',400);
      c.fillStyle='#ffffff20';A.rr(x+20,950,w-40,16,8);c.fill();c.fillStyle='#ffd25d';A.rr(x+20,950,(w-40)*cnt[k]/tot,16,8);c.fill()});
    // tell meter
    txt('👆 taps → boss tell',W/2,1035,26,'#c9b8ff','center','Rubik',700);c.fillStyle='#ffffff20';A.rr(200,1060,W-400,18,9);c.fill();c.fillStyle='#5dd5ff';A.rr(200,1060,(W-400)*tellM,18,9);c.fill();
    A.board(wins,names,200,1120,W-400,'👑 ROYALE WINS',4);
  }
});
