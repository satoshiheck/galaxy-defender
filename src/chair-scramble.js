// title: Chair Scramble
// about: Walk round the chairs, when the music stops type SIT fast
// tag: Party
// search: Chair Scramble is a musical chairs game for a TikTok LIVE stream. Viewers type JOIN and walk around a ring of chairs while the music plays. When the music stops everyone types SIT, and whoever is too slow is out. Type too early and you trip. Last one sitting wins. Lightning power-ups give a second chance.
// art: <rect width="100" height="100" fill="#3a1d5e"/><g fill="#ffd25d"><rect x="20" y="40" width="14" height="14"/><rect x="66" y="40" width="14" height="14"/><rect x="43" y="20" width="14" height="14"/><rect x="43" y="62" width="14" height="14"/></g><circle cx="30" cy="22" r="7" fill="#ff5d8f"/><circle cx="74" cy="72" r="7" fill="#3fa9ff"/><text x="70" y="22" font-size="16">🎵</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const CX=W/2,CY=860,RC=250,RP=380,COL=['#ff5d8f','#3fa9ff','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ff5df0','#c0ff5d','#ffffff','#ff4040','#40ffa0'];
let ps,chairs,state,stT,ang,winner,round,out,wins=new Map(),names=new Map(),msg='';
function reset(){ps=new Map();state='join';stT=20;ang=0;winner=null;round=0;out=[];msg=''}
function join(u){names.set(u.id,u.name);if(state!=='join'||ps.has(u.id)||ps.size>=16)return;ps.set(u.id,{id:u.id,col:COL[ps.size%COL.length],seat:-1,trip:0,lives:0,a:0});A.sfx('join')}
function music(){state='music';stT=rand(5,11);chairs=Math.max(1,ps.size-1);for(const p of ps.values()){p.seat=-1;p.trip=0}round++;msg='';window.SFX&&SFX.music('battle')}
function sit(p){if(p.seat>=0||p.trip>0)return;const taken=new Set([...ps.values()].map(q=>q.seat));for(let i=0;i<chairs;i++)if(!taken.has(i)){p.seat=i;A.sfx('click');return}}
function judge(){const left=[...ps.values()].filter(p=>p.seat<0);for(const p of left){if(p.lives>0){p.lives--;msg=`🛟 ${names.get(p.id)} used a second chance!`;continue}ps.delete(p.id);out.push(p.id)}
  if(!msg)msg=left.length?`❌ ${left.map(p=>names.get(p.id)).slice(0,3).join(', ')} out!`:'Everyone sat!';A.sfx(left.length?'boom':'tick');
  window.SFX&&SFX.music('menu');if(ps.size<=1){state='done';stT=8;winner=[...ps.values()][0]||null;if(winner&&!A.isCpu(winner.id))wins.set(winner.id,(wins.get(winner.id)||0)+1);A.sfx('win')}else{state='result';stT=3.5}}
A.start({
  title:'Chair Scramble',music:'battle',howto:'Type JOIN · when the music STOPS type SIT · too early = you trip!',
  chatWords:()=>state==='join'?'join':'sit',cpuCount:10,
  cpu(u){if(state==='join'){join(u);return}const p=ps.get(u.id);if(p&&state==='stop'&&Math.random()<.5)sit(p)},
  powers:[['SECOND CHANCE','survive one round'],['DOUBLE CHANCE','survive two rounds'],['TRIPLE CHANCE','survive three'],['CROWN','4 chances']],
  bannerY:1440,legendY:1640,reset,
  onChat(u,text){if(/join|in\b|🙋/i.test(text))join(u);const p=ps.get(u.id);if(!p||!/\bsit\b|🪑/i.test(text))return;
    if(state==='music'){p.trip=2;A.sfx('lose')}else if(state==='stop')sit(p)},
  onLike(u){if(state==='join')join(u)},
  onPower(u,total,tier){const p=ps.get(u.id);if(!p){join(u);return}p.lives+=tier+1;A.banner(`⚡ ${u.name}: ${['SECOND CHANCE','DOUBLE CHANCE','TRIPLE CHANCE','CROWN'][tier]}!`,p.col)},
  update(dt){stT-=dt;
    if(state==='join'){A.phase(0);if(stT<=0){if(ps.size>=2)music();else stT=10}return}
    if(state==='music'){ang+=dt*1.4;A.phase(2);if(stT<=0){state='stop';stT=4;window.SFX&&SFX.stopMusic();A.sfx('freeze')}}
    else if(state==='stop'){for(const p of ps.values())p.trip=Math.max(0,p.trip-dt);if(stT<=0||[...ps.values()].filter(p=>p.seat>=0).length>=chairs)judge()}
    else if(state==='result'){if(stT<=0)music()}
    else if(state==='done'&&stT<=0){reset();window.SFX&&SFX.music('battle')}
    for(const p of ps.values())p.trip=Math.max(0,p.trip-dt)},
  draw(c){
    A.bg('#3a1d5e','#120822');
    A.title('CHAIR SCRAMBLE',state==='join'?`JOIN NOW · ${Math.ceil(stT)}s · ${ps.size} in`:state==='done'?'WINNER!':`ROUND ${round} · ${ps.size} left`);A.howto();
    c.fillStyle='#ffffff10';c.beginPath();c.arc(CX,CY,RP+70,0,7);c.fill();
    const n=state==='join'?Math.max(1,ps.size-1):chairs||1;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,x=CX+Math.cos(a)*RC,y=CY+Math.sin(a)*RC;c.fillStyle='#ffd25d';A.rr(x-34,y-34,68,68,10);c.fill();c.fillStyle='#c98a1a';c.fillRect(x-34,y-46,68,16)}
    const list=[...ps.values()];list.forEach((p,i)=>{let x,y;
      if(p.seat>=0){const a=p.seat/n*Math.PI*2-Math.PI/2;x=CX+Math.cos(a)*RC;y=CY+Math.sin(a)*RC-20}
      else{const a=ang+i/list.length*Math.PI*2;x=CX+Math.cos(a)*RP;y=CY+Math.sin(a)*RP+(state==='music'?Math.sin(performance.now()/90+i)*8:0)}
      c.fillStyle=p.col;c.beginPath();c.arc(x,y,30,0,7);c.fill();if(p.lives){c.strokeStyle='#5dd5ff';c.lineWidth=6;c.stroke()}
      txt(p.trip>0?'😵':(names.get(p.id)||'?')[0].toUpperCase(),x,y+2,30,'#fff','center','Bungee',400);txt(names.get(p.id)||'',x,y-48,22,'#fff')});
    if(state==='music')txt('🎵 MUSIC PLAYING… 🎵',CX,CY,54,'#ff8cd0','center','Bungee',400);
    if(state==='stop')txt('🛑 SIT NOW!',CX,CY,80,'#ff5d5d','center','Bungee',400);
    if(state==='result'||state==='stop')txt(msg,CX,1350,A.fit(msg,W-120,40),'#fff');
    if(state==='join'&&!ps.size)txt('Type JOIN!',CX,CY,90,'#ffd25d','center','Bungee',400);
    if(state==='done'){panel(80,740,W-160,240,'#000e');txt('LAST ONE SITTING!',W/2,820,56,'#ffd25d','center','Bungee',400);if(winner)txt(names.get(winner.id),W/2,910,56,winner.col)}
    A.board(wins,names,200,1500,W-400,'🪑 CHAMPIONS',3);
  }
});
