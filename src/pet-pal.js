// title: Pet Pal
// about: Raise a pet together, feed, play and level up
// tag: Co-op · Cute
// search: Pet Pal is a virtual pet game for a TikTok LIVE stream that the whole chat raises together. Viewers type FEED, PLAY or PET to keep its hunger, fun and love bars full, and taps give hearts. The pet grows and evolves as it levels up. Lightning power-ups give a feast, a party and a glow-up. A cute tamagotchi style overlay.
// art: <rect width="100" height="100" fill="#ffd6e8"/><ellipse cx="50" cy="60" rx="28" ry="24" fill="#ff9ec4"/><circle cx="40" cy="54" r="4" fill="#222"/><circle cx="60" cy="54" r="4" fill="#222"/><path d="M44 66 Q50 71 56 66" stroke="#222" stroke-width="2" fill="none"/><ellipse cx="30" cy="38" rx="7" ry="12" fill="#ff9ec4"/><ellipse cx="70" cy="38" rx="7" ry="12" fill="#ff9ec4"/><text x="80" y="24" font-size="12">💖</text>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const FORMS=[['EGG BUDDY','#fff0c8'],['BLOB','#ff9ec4'],['FLUFFLING','#b0e0ff'],['STAR PUP','#ffd25d'],['MOON CAT','#c9b0ff'],['GALAXY DRAGON','#7bffcf']];
let st={hunger:80,fun:80,love:80},xp,lvl,hearts=[],carers=new Map(),names=new Map(),mood='happy',party=0,t=0,glow=0;
function reset(){xp=0;lvl=0}
function care(u,k,n){st[k]=Math.min(100,st[k]+n);xp+=n;if(u){names.set(u.id,u.name);carers.set(u.id,(carers.get(u.id)||0)+n)}
  if(xp>=need()){xp=0;lvl=Math.min(FORMS.length-1,lvl+1);glow=3;A.sfx('win');A.banner(`✨ Your pet evolved into ${FORMS[lvl][0]}!`,FORMS[lvl][1])}}
const need=()=>200*(lvl+1);
A.start({
  title:'Pet Pal',music:'menu',howto:'Type FEED, PLAY or PET · taps send hearts',
  chatWords:['feed','play','pet','feed','pet'],
  powers:[['TREAT','hunger +30'],['TOY BOX','fun +50'],['FEAST','all bars full'],['GLOW-UP','all full + big XP']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){if(/feed|food|eat|🍖|🍕/i.test(text))care(u,'hunger',8);else if(/play|ball|game|⚽/i.test(text))care(u,'fun',8);else if(/pet|love|hug|cute|💖|❤/i.test(text))care(u,'love',8)},
  onLike(u,n){care(u,'love',n*.3);for(let i=0;i<Math.min(4,n);i++)hearts.push({x:W/2+rand(-200,200),y:1100,vy:rand(150,300),t:1.5})},
  onPower(u,total,tier){
    if(tier===0)care(u,'hunger',30);else if(tier===1)care(u,'fun',50);else if(tier===2){care(u,'hunger',100);care(u,'fun',100);care(u,'love',100);party=10}else{care(u,'hunger',100);care(u,'fun',100);care(u,'love',100);care(u,'love',need()*.5);party=15}
    A.banner(`⚡ ${u.name}: ${['TREAT','TOY BOX','FEAST','GLOW-UP'][tier]}!`,'#ff9ec4')},
  update(dt){t+=dt;party=Math.max(0,party-dt);glow=Math.max(0,glow-dt);
    for(const k in st)st[k]=Math.max(0,st[k]-dt*(1.2+lvl*.2));
    for(const h of hearts){h.y-=h.vy*dt;h.t-=dt}hearts=hearts.filter(h=>h.t>0);
    const low=Math.min(st.hunger,st.fun,st.love);mood=low<20?'sad':low<50?'ok':'happy';A.phase(party>0?2:mood==='happy'?1:0)},
  draw(c){
    A.bg(party>0?`hsl(${t*60%360},70%,80%)`:'#ffd6e8','#fff4f9');
    A.title('PET PAL',`${FORMS[lvl][0]} · LEVEL ${lvl+1}`);A.howto();
    const [,col]=FORMS[lvl],bob=Math.sin(t*(mood==='happy'?4:1.5))*20,s=1+glow*.1;
    c.save();c.translate(W/2,850+bob);c.scale(s,s);
    if(glow>0){c.fillStyle='#fff8';c.beginPath();c.arc(0,0,360,0,7);c.fill()}
    c.fillStyle=col;if(lvl>=1){c.beginPath();c.ellipse(-150,-190,50,90,-.3,0,7);c.ellipse(150,-190,50,90,.3,0,7);c.fill()}
    c.beginPath();c.ellipse(0,0,260,230,0,0,7);c.fill();
    if(lvl>=3){c.fillStyle='#ffd25d';c.beginPath();for(let k=0;k<5;k++){const a=k*1.2566-1.57;c.lineTo(Math.cos(a)*60,-250+Math.sin(a)*60);c.lineTo(Math.cos(a+.63)*25,-250+Math.sin(a+.63)*25)}c.fill()}
    c.fillStyle='#222';const blink=Math.sin(t*3)>.97?4:30;c.beginPath();c.ellipse(-80,-30,22,blink,0,0,7);c.ellipse(80,-30,22,blink,0,0,7);c.fill();
    c.strokeStyle='#222';c.lineWidth=10;c.beginPath();if(mood==='sad')c.arc(0,90,50,3.6,5.8);else c.arc(0,30,50,.3,2.8);c.stroke();
    c.fillStyle='#ff7aa8';c.beginPath();c.arc(-150,40,26,0,7);c.arc(150,40,26,0,7);c.fill();
    c.restore();
    for(const h of hearts){c.globalAlpha=clamp(h.t,0,1);txt('💖',h.x,h.y,50,'#fff','center','Rubik',400)}c.globalAlpha=1;
    [['🍖 HUNGER','hunger','#ff8c42'],['🎾 FUN','fun','#3fa9ff'],['💖 LOVE','love','#ff5d8f']].forEach(([l,k,cl],i)=>{const y=1170+i*80;panel(80,y,W-160,64,'#0004');c.fillStyle=cl;A.rr(300,y+14,(W-420)*st[k]/100,36,18);c.fill();txt(l,100,y+32,30,'#fff','left')});
    c.fillStyle='#0003';A.rr(80,1420,W-160,20,10);c.fill();c.fillStyle='#ffd25d';A.rr(80,1420,(W-160)*xp/need(),20,10);c.fill();txt(`XP to evolve`,W/2,1460,24,'#7a4a6a','center','Rubik',700);
    if(mood==='sad')txt('Your pet is sad! Feed, play and pet it!',W/2,420,36,'#ff5d5d');
    A.board(carers,names,620,330,400,'💖 TOP CARERS',3);
  }
});
