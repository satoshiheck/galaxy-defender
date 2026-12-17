// title: Tower Stack
// about: Every tap stacks a block, build the tallest tower
// tag: Co-op · Build
// search: Tower Stack is a co-op building game for a TikTok LIVE stream. Taps from viewers drop blocks onto a swaying tower, and the crowd tries to reach record heights before the wind knocks it down. Lightning power-ups add glue, steel beams and a calm wind. A stacking blocks challenge overlay.
// art: <rect width="100" height="100" fill="#87c5ff"/><rect x="0" y="88" width="100" height="12" fill="#5aa84a"/><rect x="30" y="74" width="40" height="14" fill="#ff5d8f"/><rect x="33" y="60" width="36" height="14" fill="#ffd25d"/><rect x="29" y="46" width="38" height="14" fill="#3fa9ff"/><rect x="35" y="32" width="34" height="14" fill="#2bd67b"/><rect x="31" y="18" width="36" height="14" fill="#b07bff"/>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const COL=['#ff5d8f','#ffd25d','#3fa9ff','#2bd67b','#b07bff','#ff8c42','#5dfff0'];
let blocks,sway,wobble,glue,calm,fall,best=0,builders=new Map(),names=new Map(),queue=0,dropT=0;
function reset(){blocks=[];sway=0;wobble=0;glue=0;calm=0;fall=0;queue=0}
function add(u,n){if(fall)return;queue+=n;if(u){names.set(u.id,u.name);builders.set(u.id,(builders.get(u.id)||0)+n)}}
A.start({
  title:'Tower Stack',music:'menu',howto:'Tap to drop blocks · chat BUILD to add one · reach the sky!',
  chatWords:['build','BUILD','stack'],
  powers:[['GLUE','tower steadier 15s'],['STEEL BEAM','+5 solid blocks'],['CALM WIND','no wobble 20s'],['SKYSCRAPER','+15 blocks + glue']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){if(/build|stack|🧱/i.test(text))add(u,1)},
  onLike(u,n){add(u,Math.ceil(n/4))},
  onPower(u,total,tier){
    if(tier===0)glue=15;else if(tier===1)add(u,5);else if(tier===2)calm=20;else{add(u,15);glue=20}
    A.banner(`⚡ ${u.name}: ${['GLUE','STEEL BEAM','CALM WIND','SKYSCRAPER'][tier]}!`,'#ffd25d')},
  update(dt){glue=Math.max(0,glue-dt);calm=Math.max(0,calm-dt);
    if(fall){fall-=dt;A.phase(0);if(fall<=0)reset();return}
    dropT-=dt;if(queue>0&&dropT<=0){queue--;dropT=.18;const w=rand(220,300);blocks.push({w,off:rand(-30,30)+sway*.4,col:pick(COL)});A.sfx('tick');
      if(blocks.length>best){best=blocks.length;if(best%10===0){A.sfx('win');A.banner(`NEW RECORD: ${best} blocks!`,'#ffd25d')}}}
    const h=blocks.length;wobble+=dt*(1+h*.05);
    sway=calm>0?0:Math.sin(wobble)*h*(glue>0?.8:2.2);
    // too much lean knocks it down
    let lean=0;for(const b of blocks)lean+=b.off;lean=Math.abs(lean/Math.max(1,h)+sway*.5);
    if(h>8&&lean>120&&glue<=0&&calm<=0){fall=5;A.sfx('big');A.banner(`CRASH! The tower fell at ${h} blocks`,'#ff5d5d')}
    A.phase(h>30?2:h>10?1:0)},
  draw(c){
    A.bg('#87c5ff','#d8f0ff');
    c.fillStyle='#5aa84a';c.fillRect(0,1700,W,220);
    const bh=44,visible=Math.floor(1100/bh),startI=Math.max(0,blocks.length-visible);
    blocks.slice(startI).forEach((b,k)=>{const i=startI+k,lvl=i/Math.max(1,blocks.length);const x=W/2+b.off+sway*lvl+(fall?(i*i*.05*(5-fall)*(sway>=0?1:-1)):0),y=1700-(k+1)*bh+(fall?(5-fall)*i*8:0);
      c.fillStyle=b.col;A.rr(x-b.w/2,y,b.w,bh-4,8);c.fill();c.fillStyle='#0002';c.fillRect(x-b.w/2,y+bh-14,b.w,10)});
    A.title('TOWER STACK',`${blocks.length} BLOCKS · RECORD ${best}`);A.howto();
    if(glue>0)txt(`GLUE ${Math.ceil(glue)}s`,W/2,330,32,'#ff8c42');if(calm>0)txt(`CALM WIND ${Math.ceil(calm)}s`,W/2,370,32,'#3fa9ff');
    if(queue>0)txt(`+${queue} coming`,W/2,420,30,'#fff');
    A.board(builders,names,60,460,400,'🧱 TOP BUILDERS',4);
  }
});
