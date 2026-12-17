// title: Count Up
// about: Count to 100 as a chat, one number each, no mistakes
// tag: Co-op · Chat
// search: Count Up is a chat teamwork game for a TikTok LIVE stream. The chat counts up together one number at a time, but the same person cannot count twice in a row and a wrong number resets the count. Lightning power-ups protect the count, skip ahead and double the next numbers. A counting challenge overlay.
// art: <rect width="100" height="100" fill="#1d3a5e"/><text x="50" y="58" font-size="30" text-anchor="middle" fill="#fff" font-family="Bungee">42</text><text x="50" y="80" font-size="9" text-anchor="middle" fill="#5dffb0" font-family="Rubik">next: 43</text><circle cx="50" cy="48" r="30" fill="none" stroke="#ffd25d" stroke-width="3"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let n,lastId,best=0,goal,shield=0,flash=0,fail='',counts=new Map(),names=new Map(),feed=[];
function reset(){n=0;lastId=null;goal=100}
function breakCount(u,why){if(shield>0){shield--;A.banner(`🛡️ Shield saved the count! (${u.name} ${why})`,'#5dd5ff');return}
  fail=`${u.name} ${why}! Back to 0`;flash=2;best=Math.max(best,n);n=0;lastId=null;A.sfx('lose')}
A.start({
  title:'Count Up',music:'menu',howto:'Type the next number · not twice in a row · mistakes reset!',
  chatWords:()=>String(n+(Math.random()<.85?1:2)),cpuPace:.8,
  powers:[['SHIELD','blocks one mistake'],['SKIP +5','count jumps 5'],['TRIPLE SHIELD','blocks 3 mistakes'],['SKIP +20','count jumps 20 + shield']],
  bannerY:1580,legendY:1650,reset,
  onChat(u,text){names.set(u.id,u.name);const m=text.trim().match(/^(\d+)$/);if(!m)return;const v=+m[1];
    if(v!==n+1){if(Math.abs(v-n)<10)breakCount(u,`said ${v}`);return}
    if(u.id===lastId){breakCount(u,'counted twice');return}
    n=v;lastId=u.id;counts.set(u.id,(counts.get(u.id)||0)+1);feed.unshift(`${u.name}: ${v}`);feed=feed.slice(0,5);A.sfx('tick');
    if(n>=goal){A.sfx('win');A.banner(`🎉 THE CHAT HIT ${goal}!`,'#ffd25d');goal+=100}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0)shield++;else if(tier===1){n+=5;lastId=null}else if(tier===2)shield+=3;else{n+=20;shield++;lastId=null}
    A.banner(`⚡ ${u.name}: ${['SHIELD','SKIP +5','TRIPLE SHIELD','SKIP +20'][tier]}!`,'#ffd25d')},
  update(dt){flash=Math.max(0,flash-dt);A.phase(n>goal-15?2:n>10?1:0)},
  draw(c){
    A.bg(flash>0?'#5e1d1d':'#1d3a5e','#0a1526');A.title('COUNT UP',`GOAL ${goal} · BEST ${Math.max(best,n)}`);A.howto();
    c.strokeStyle='#ffffff20';c.lineWidth=30;c.beginPath();c.arc(W/2,620,220,0,7);c.stroke();
    c.strokeStyle='#ffd25d';c.beginPath();c.arc(W/2,620,220,-1.57,-1.57+6.283*((n%100)/100||0));c.stroke();
    txt(String(n),W/2,620,180,'#fff','center','Bungee',400);
    txt(`next: ${n+1}`,W/2,900,50,'#5dffb0');
    if(shield)txt(`🛡️ x${shield}`,W/2,960,40,'#5dd5ff');
    if(flash>0)txt(fail,W/2,1020,A.fit(fail,W-120,40),'#ff5d5d');
    feed.forEach((f,i)=>txt(f,W/2,1070+i*40,30,i?'#ffffff88':'#fff','center','Rubik',700));
    A.board(counts,names,200,1290,W-400,'🔢 TOP COUNTERS',3);
  }
});
