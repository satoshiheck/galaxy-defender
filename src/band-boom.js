// title: Band Boom
// about: Add rubber bands to the melon, whoever pops it wins
// tag: Party
// search: Band Boom is a suspense party game for a TikTok LIVE stream. Viewers type BAND or tap to wrap rubber bands around a giant melon. Nobody knows when it will burst, and whoever adds the band that pops it wins the round. Lightning power-ups add extra bands but never pop it.
// art: <rect width="100" height="100" fill="#1d2a14"/><ellipse cx="50" cy="52" rx="34" ry="30" fill="#3aa845"/><path d="M30 30 Q40 52 30 76 M50 22 Q56 52 50 82 M70 30 Q60 52 70 76" stroke="#1f6e2a" stroke-width="4" fill="none"/><g stroke-width="4" fill="none"><ellipse cx="50" cy="50" rx="33" ry="5" stroke="#ff5d8f"/><ellipse cx="50" cy="56" rx="33" ry="5" stroke="#3fa9ff"/><ellipse cx="50" cy="44" rx="32" ry="5" stroke="#ffd25d"/></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const BC=['#ff5d8f','#3fa9ff','#ffd25d','#2bd67b','#b07bff','#ff8c42','#5dfff0','#ffffff'];
let bands,popAt,state,stT,winner,bits,tapAcc=new Map(),added=new Map(),wins=new Map(),names=new Map(),shake=0;
function reset(){bands=[];popAt=Math.round(rand(45,130));state='play';winner=null;bits=[];added=new Map()}
function add(u,n,free){names.set(u.id,u.name);if(state!=='play')return;
  for(let i=0;i<n;i++){if(!free&&bands.length>=popAt-1)break;bands.push({col:pick(BC),off:rand(-1,1)});added.set(u.id,(added.get(u.id)||0)+1);
    if(bands.length>=popAt){boom(u);return}}
  shake=Math.min(1,.15+bands.length/popAt*.4);A.sfx('click')}
function boom(u){state='boom';stT=7;winner=u;if(!A.isCpu(u.id))wins.set(u.id,(wins.get(u.id)||0)+1);A.sfx('big');
  for(let i=0;i<140;i++){const a=rand(0,6.3),v=rand(300,1300);bits.push({x:W/2,y:900,vx:Math.cos(a)*v,vy:Math.sin(a)*v-300,r:rand(8,24),col:Math.random()<.6?'#ff3b4f':Math.random()<.5?'#3aa845':'#1a1a1a',life:rand(1,2.5)})}}
A.start({
  title:'Band Boom',music:'battle',howto:'Type BAND or tap to add rubber bands · pop it to win!',
  chatWords:['band','BAND','+1','band!'],cpuPace:.8,
  powers:[['+3 BANDS','never pops it'],['+6 BANDS','never pops it'],['+12 BANDS','never pops it'],['+25 BANDS','never pops it']],
  bannerY:1470,legendY:1640,reset,
  onChat(u,text){if(/band|\+1|🍉/i.test(text))add(u,1,true)},
  onLike(u,n){const a=(tapAcc.get(u.id)||0)+Math.min(n,30);tapAcc.set(u.id,a%10);if(a>=10)add(u,Math.floor(a/10),true)},
  onPower(u,total,tier){add(u,[3,6,12,25][tier],false);A.banner(`⚡ ${u.name}: +${[3,6,12,25][tier]} BANDS!`,'#ffd25d')},
  update(dt){shake=Math.max(0,shake-dt*.8);
    if(state==='play')A.phase(bands.length/popAt>.75?2:bands.length/popAt>.35?1:0);
    else{A.phase(0);stT-=dt;for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=1400*dt;b.vx*=.99;b.life-=dt}bits=bits.filter(b=>b.life>0);if(stT<=0)reset()}},
  draw(c){
    A.bg('#22341a','#0b1208');A.title('BAND BOOM',`${bands.length} bands`);A.howto();
    if(state==='play'){
      const p=bands.length/popAt,waist=clamp(bands.length*1.6,0,150),sx=(Math.random()-.5)*shake*24*p,sy=(Math.random()-.5)*shake*14*p,cx=W/2+sx,cy=900+sy;
      // melon squeezed in the middle: top and bottom bulge out
      c.save();c.fillStyle='#3aa845';
      const RX=330+p*60,RY=300;c.beginPath();
      for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,y=Math.sin(a)*RY,squeeze=Math.exp(-Math.pow(y/90,2))*waist,bulge=1+(1-Math.exp(-Math.pow(y/90,2)))*p*.15;
        const x=Math.cos(a)*(RX*bulge)-Math.sign(Math.cos(a))*squeeze;i?c.lineTo(cx+x,cy+y):c.moveTo(cx+x,cy+y)}c.closePath();c.fill();c.clip();
      c.strokeStyle='#1f6e2a';c.lineWidth=22;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(cx+k*95,cy-RY);c.quadraticCurveTo(cx+k*120,cy,cx+k*95,cy+RY);c.stroke()}
      c.fillStyle='#ffffff22';c.beginPath();c.ellipse(cx-150,cy-170,80,40,-.5,0,7);c.fill();c.restore();
      // bands around the waist
      const shownB=bands.slice(-60);shownB.forEach((b,i)=>{const y=cy-30+(i/Math.max(1,shownB.length-1)-.5)*Math.min(90,shownB.length*3)+b.off*4,w=RX-waist+8;
        c.strokeStyle=b.col;c.lineWidth=9;c.beginPath();c.ellipse(cx,y,w,16,0,0,Math.PI);c.stroke()});
      if(p>.6){c.strokeStyle='#ffffff66';c.lineWidth=4;for(let k=0;k<Math.floor(p*8);k++){const a=k*1.7;c.beginPath();c.moveTo(cx+Math.cos(a)*200,cy-170+Math.sin(a)*30);c.lineTo(cx+Math.cos(a)*230,cy-200+Math.sin(a)*30);c.stroke()}}
      txt(p>.75?'😱 IT COULD POP ANY SECOND!':p>.4?'😬 getting tight…':'🍉 keep adding bands!',W/2,1290,40,p>.75?'#ff5d5d':'#fff');
    }else{
      for(const b of bits){c.globalAlpha=clamp(b.life,0,1);c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill()}c.globalAlpha=1;
      txt('💥 POP!',W/2,760,140,'#ff3b4f','center','Bungee',400);txt(`${winner.name} popped it!`,W/2,940,A.fit(`${winner.name} popped it!`,W-120,64),'#ffd25d','center','Bungee',400);txt(`after ${bands.length} bands`,W/2,1040,40,'#fff');
    }
    const top=[...added.entries()].filter(([id])=>!A.isCpu(id)).sort((a,b)=>b[1]-a[1]).slice(0,3);
    A.board(wins,names,200,1520,W-400,'💥 MELON POPPERS',2);
  }
});
