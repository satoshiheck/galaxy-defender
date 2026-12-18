// title: Fortune Orb
// about: Type FORTUNE and the crystal ball tells your silly future
// tag: Just for fun
// search: Fortune Orb is a just for fun crystal ball for a TikTok LIVE stream. Viewers type FORTUNE and the glowing orb reveals a silly prediction with their name. Taps make the orb glow brighter. Lightning power-ups give a golden fortune, a lucky number or a fortune for everyone. No winners, just laughs between games.
// art: <rect width="100" height="100" fill="#2a1452"/><circle cx="50" cy="44" r="28" fill="#b07bff"/><circle cx="42" cy="36" r="8" fill="#fff8"/><path d="M28 72 L72 72 L64 84 L36 84Z" fill="#c98a1a"/><text x="78" y="22" font-size="14">✨</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const F=['will find a snack you forgot about','is going to laugh so hard today','will win the next game','will get a text that makes them smile','is secretly the main character','will dance when nobody is looking','will find money in an old jacket','is about to have a lucky week','will meet a very friendly dog','will sing in the shower tonight','will beat their high score','is the best chatter in this LIVE','will finally finish that thing','is going to have the best dream tonight','will trip but look cool doing it','will be famous for a tiny thing','will get the last slice of pizza','has a new talent waiting to be found','will say something legendary today','will make someone smile without trying','is going on an adventure soon','will hear their favorite song today','will get a compliment from a stranger','is going to ace the next quiz','will have a super chill weekend'];
const GOLD=['🌟 is destined for GREATNESS','🌟 will be the legend of this stream','🌟 has a golden week ahead','🌟 is luckier than everyone in chat today'];
let queue=[],cur=null,curT=0,glow=0,stars=[],read=new Map(),names=new Map(),cool=new Map();
function ask(u,gold,extra){names.set(u.id,u.name);if(!gold&&(cool.get(u.id)||0)>performance.now())return;cool.set(u.id,performance.now()+60000);if(queue.length>12)return;queue.push({u,text:gold?pick(GOLD):pick(F),gold,extra});A.sfx('join')}
A.start({
  title:'Fortune Orb',music:'menu',howto:'Type FORTUNE to hear your future · tap to make the orb glow',
  chatWords:['fortune','FORTUNE','!fortune'],cpuPace:3,
  powers:[['GOLDEN FORTUNE','a rare golden reading'],['LUCKY NUMBER','fortune + lucky number'],['FOR EVERYONE','fortunes for 5 chatters'],['LEGEND','golden + lucky number']],
  bannerY:1440,legendY:1640,reset(){},
  onChat(u,text){names.set(u.id,u.name);if(/fortune|future|🔮/i.test(text))ask(u,false)},
  onLike(u,n){glow=Math.min(1,glow+n*.01)},
  onPower(u,total,tier){if(tier===0)ask(u,true);if(tier===1)ask(u,false,Math.floor(rand(1,100)));if(tier===2){ask(u,false);[...names.entries()].filter(([id])=>id!==u.id).slice(-4).forEach(([id,n])=>ask({id,name:n},false))}
    if(tier===3)ask(u,true,Math.floor(rand(1,100)));A.banner(`⚡ ${u.name}: ${['GOLDEN FORTUNE','LUCKY NUMBER','FOR EVERYONE','LEGEND'][tier]}!`,'#ffd25d')},
  update(dt){glow=Math.max(0,glow-dt*.15);if(cur){curT-=dt;if(curT<=0)cur=null}if(!cur&&queue.length){cur=queue.shift();curT=6.5;if(!A.isCpu(cur.u.id))read.set(cur.u.id,(read.get(cur.u.id)||0)+1);A.sfx(cur.gold?'win':'power')}
    A.phase(queue.length>3?1:0);if(Math.random()<dt*6)stars.push({x:W/2+rand(-260,260),y:820+rand(-200,200),t:1.5});for(const s of stars){s.t-=dt;s.y-=dt*30}stars=stars.filter(s=>s.t>0)},
  draw(c){
    A.bg('#2a1452','#0a0418');A.title('FORTUNE ORB',queue.length?`${queue.length} waiting`:'type FORTUNE');A.howto();
    const pulse=Math.sin(performance.now()/400)*.5+.5,R=250,cx=W/2,cy=820,gold=cur&&cur.gold;
    const halo=c.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.8);halo.addColorStop(0,gold?'#ffd25d88':'#b07bff88');halo.addColorStop(1,'#0000');c.globalAlpha=.5+glow*.5+pulse*.2;c.fillStyle=halo;c.beginPath();c.arc(cx,cy,R*1.8,0,7);c.fill();c.globalAlpha=1;
    const g=c.createRadialGradient(cx-80,cy-90,20,cx,cy,R);g.addColorStop(0,'#fff');g.addColorStop(.25,gold?'#ffe9a0':'#d9b8ff');g.addColorStop(1,gold?'#c98a1a':'#5a2a9e');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,7);c.fill();
    c.save();c.beginPath();c.arc(cx,cy,R,0,7);c.clip();for(let i=0;i<5;i++){const a=performance.now()/1500+i*1.3;c.fillStyle='#ffffff22';c.beginPath();c.ellipse(cx+Math.cos(a)*90,cy+Math.sin(a*1.3)*70,120,50,a,0,7);c.fill()}c.restore();
    c.fillStyle='#c98a1a';c.beginPath();c.moveTo(cx-200,cy+R-30);c.lineTo(cx+200,cy+R-30);c.lineTo(cx+150,cy+R+70);c.lineTo(cx-150,cy+R+70);c.fill();c.fillStyle='#8a5a0a';c.fillRect(cx-170,cy+R+60,340,26);
    for(const s of stars){c.globalAlpha=clamp(s.t,0,1);txt('✦',s.x,s.y,30,gold?'#ffd25d':'#fff');c.globalAlpha=1}
    if(cur){const a=clamp((6.5-curT)*2,0,1);c.globalAlpha=a;txt('🔮',cx,cy-40,110,'#fff');panel(60,1170,W-120,250,'#000c');
      txt(cur.u.name,W/2,1225,A.fit(cur.u.name,W-160,48),gold?'#ffd25d':'#d9b8ff','center','Bungee',400);
      const line=cur.text;let words=line.split(' '),rows=[''];c.font='800 42px Rubik';for(const w of words){const tt=(rows[rows.length-1]+' '+w).trim();if(c.measureText(tt).width>W-180&&rows[rows.length-1])rows.push(w);else rows[rows.length-1]=tt}
      rows.forEach((r,i)=>txt(r,W/2,1290+i*50,42,'#fff'));if(cur.extra)txt(`🍀 lucky number ${cur.extra}`,W/2,1390,32,'#2bd67b');c.globalAlpha=1}
    else txt('✨ Type FORTUNE ✨',W/2,1260,56,'#d9b8ff','center','Bungee',400);
    A.board(read,names,200,1500,W-400,'🔮 FORTUNES READ',3);
  }
});
