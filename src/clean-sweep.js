// title: Clean Sweep
// about: Wipe the dirty window together to reveal the picture behind it
// tag: Co-op
// search: Clean Sweep is a satisfying cleaning game for a TikTok LIVE stream. A window is covered in mud, snow or paint, and every tap and every WIPE in chat scrubs part of it clean to reveal the picture behind. Lightning power-ups give a big sponge, a squeegee or a power washer.
// art: <rect width="100" height="100" fill="#5dd5ff"/><circle cx="70" cy="30" r="14" fill="#ffd25d"/><path d="M0 70 Q30 55 60 70 T100 66 L100 100 L0 100Z" fill="#2bd67b"/><path d="M0 0 L100 0 L100 45 Q60 60 40 40 Q20 25 0 50Z" fill="#6b4a2a" opacity=".85"/><text x="40" y="85" font-size="20">🧽</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const X=90,Y=330,WW=900,WH=1000,G=30,CW=WW/G,CH=WH/G;
const DIRT=[['MUD','#6b4a2a','#4a3018'],['SNOW','#e8f4ff','#c8dcf0'],['PAINT','#ff5d8f','#b03a6e'],['SLIME','#7bdc3a','#4a9a1a'],['SOOT','#3a3a44','#22222a']];
const SCENES=['🏝️🌴☀️🐬','🏰🐉✨🌙','🚀🪐⭐👽','🍩🍰🧁🍭','🐶🐱🐰🐼','🌋🦖🌿🥚','🎡🎢🎠🎈','⚽🏀🏆🥇'];
let cells,clean,dirt,scene,layer,lc,state,stT,count=0,sponges=[],help=new Map(),names=new Map();
function reset(){cells=new Uint8Array(G*G);clean=0;dirt=DIRT[count%DIRT.length];scene=SCENES[count%SCENES.length];state='play';sponges=[];
  layer=document.createElement('canvas');layer.width=WW;layer.height=WH;lc=layer.getContext('2d');
  lc.fillStyle=dirt[1];lc.fillRect(0,0,WW,WH);for(let i=0;i<260;i++){lc.fillStyle=Math.random()<.5?dirt[2]:dirt[1];lc.globalAlpha=rand(.3,.9);lc.beginPath();lc.arc(rand(0,WW),rand(0,WH),rand(10,70),0,7);lc.fill()}lc.globalAlpha=1;
  lc.font='800 60px Rubik';lc.textAlign='center';lc.fillStyle='#00000033';lc.fillText(`${dirt[0]}!`,WW/2,WH/2)}
function wipe(u,n,r){names.set(u.id,u.name);if(state!=='play')return;let got=0;
  for(let k=0;k<n;k++){const x=rand(0,WW),y=rand(0,WH);
    // aim most wipes at dirty spots so the window always gets cleaner
    let tx=x,ty=y;if(Math.random()<.75){for(let tries=0;tries<12;tries++){const i=Math.floor(rand(0,G*G));if(!cells[i]){tx=(i%G+.5)*CW;ty=(Math.floor(i/G)+.5)*CH;break}}}
    lc.globalCompositeOperation='destination-out';lc.beginPath();lc.arc(tx,ty,r,0,7);lc.fill();lc.globalCompositeOperation='source-over';
    for(let gy=0;gy<G;gy++)for(let gx=0;gx<G;gx++){const i=gy*G+gx;if(!cells[i]&&Math.hypot((gx+.5)*CW-tx,(gy+.5)*CH-ty)<r){cells[i]=1;clean++;got++}}
    sponges.push({x:X+tx,y:Y+ty,t:.5})}
  if(!A.isCpu(u.id))help.set(u.id,(help.get(u.id)||0)+got);A.sfx('click');
  if(clean/(G*G)>=.92){state='done';stT=6;count++;A.sfx('win');lc.clearRect(0,0,WW,WH)}}
A.start({
  title:'Clean Sweep',music:'menu',howto:'Tap or type WIPE to scrub the window clean!',
  chatWords:['wipe','WIPE','clean','scrub'],cpuPace:.6,
  powers:[['BIG SPONGE','a wide wipe'],['SQUEEGEE','cleans a strip'],['POWER WASHER','huge clean'],['SUPER WASH','cleans almost all of it']],
  bannerY:1420,legendY:1640,reset,
  onChat(u,text){if(/wipe|clean|scrub|🧽|🧼/i.test(text))wipe(u,1,60)},
  onLike(u,n){wipe(u,Math.max(1,Math.round(Math.min(n,30)/6)),45)},
  onPower(u,total,tier){if(state!=='play')return;
    if(tier===0)wipe(u,3,90);if(tier===1)wipe(u,8,80);if(tier===2)wipe(u,12,140);if(tier===3){wipe(u,30,150)}
    A.banner(`⚡ ${u.name}: ${['BIG SPONGE','SQUEEGEE','POWER WASHER','SUPER WASH'][tier]}!`,'#5dd5ff')},
  update(dt){for(const s of sponges)s.t-=dt;sponges=sponges.filter(s=>s.t>0);if(state==='play')A.phase(clean/(G*G)>.7?2:1);else{A.phase(0);stT-=dt;if(stT<=0)reset()}},
  draw(c){
    A.bg('#2a6e9a','#0e2236');A.title('CLEAN SWEEP',`${Math.round(clean/(G*G)*100)}% clean`);A.howto();
    // the picture behind the glass
    const sky=c.createLinearGradient(0,Y,0,Y+WH);sky.addColorStop(0,'#5dd5ff');sky.addColorStop(1,'#c8f0ff');c.fillStyle=sky;c.fillRect(X,Y,WW,WH);
    const em=[...scene];const pos=[[.3,.3,260],[.72,.28,200],[.68,.7,240],[.28,.72,220]];
    em.forEach((e,i)=>{const p=pos[i%4];c.font=`${p[2]}px serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(e,X+p[0]*WW,Y+p[1]*WH+Math.sin(performance.now()/500+i)*8)});
    c.drawImage(layer,X,Y);
    c.strokeStyle='#e8e8f0';c.lineWidth=22;c.strokeRect(X,Y,WW,WH);c.lineWidth=12;c.beginPath();c.moveTo(X+WW/2,Y);c.lineTo(X+WW/2,Y+WH);c.moveTo(X,Y+WH/2);c.lineTo(X+WW,Y+WH/2);c.stroke();
    for(const s of sponges){c.globalAlpha=s.t*2;c.font='70px serif';c.fillText('🧽',s.x,s.y);c.globalAlpha=1}
    if(state==='done'){panel(120,700,W-240,200,'#000c');txt('✨ SPARKLING! ✨',W/2,770,70,'#5dffb0','center','Bungee',400);txt('next window coming…',W/2,850,36,'#fff')}
    A.board(help,names,200,1480,W-400,'🧽 TOP CLEANERS',3);
  }
});
