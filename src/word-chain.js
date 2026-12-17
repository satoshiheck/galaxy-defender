// title: Word Chain
// about: Next word must start with the last letter, keep the chain going
// tag: Word game
// search: Word Chain is a chat word game for a TikTok LIVE stream. The chat builds a chain of words where each new word must start with the last letter of the previous one, with no repeats. The chain resets if the timer runs out. Lightning power-ups add time, change the letter and protect the chain. A word chain challenge overlay.
// art: <rect width="100" height="100" fill="#4a1d5e"/><rect x="8" y="22" width="40" height="18" rx="5" fill="#ffd25d"/><text x="28" y="35" font-size="9" text-anchor="middle" fill="#4a1d5e" font-family="Bungee">APPLE</text><rect x="52" y="44" width="40" height="18" rx="5" fill="#5dd5ff"/><text x="72" y="57" font-size="9" text-anchor="middle" fill="#4a1d5e" font-family="Bungee">EAGLE</text><rect x="20" y="66" width="40" height="18" rx="5" fill="#ff9ec4"/><text x="40" y="79" font-size="9" text-anchor="middle" fill="#4a1d5e" font-family="Bungee">EARTH</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const START=['APPLE','ROCKET','TIGER','MUSIC','PIZZA','OCEAN','CANDY','LEMON','DRAGON','SUNNY'];
const CPU_WORDS={A:'ANT',B:'BEAR',C:'CAT',D:'DOG',E:'EGG',F:'FISH',G:'GOAT',H:'HAT',I:'ICE',J:'JAM',K:'KITE',L:'LION',M:'MOON',N:'NEST',O:'OWL',P:'PIG',Q:'QUEEN',R:'RAIN',S:'SUN',T:'TREE',U:'UMBRELLA',V:'VAN',W:'WOLF',X:'XYLOPHONE',Y:'YAK',Z:'ZEBRA'};
let chain,used,t,best=0,shield=0,score=new Map(),names=new Map(),fail='',failT=0;
function reset(){const w=pick(START);chain=[{w,name:'start'}];used=new Set([w]);t=20}
const need=()=>{const w=chain[chain.length-1].w;return w[w.length-1]};
A.start({
  title:'Word Chain',music:'menu',howto:'Type a word starting with the last letter · no repeats!',
  chatWords:()=>{const l=need();return Math.random()<.6?CPU_WORDS[l]+(Math.random()<.5?'S':''):pick(START)},cpuPace:1.6,
  powers:[['+10 SECONDS','more time'],['NEW LETTER','an easier letter'],['CHAIN SHIELD','survives one timeout'],['SUPER CHAIN','+20s + shield']],
  bannerY:1500,legendY:1640,reset,
  onChat(u,text){names.set(u.id,u.name);const w=text.trim().toUpperCase();if(!/^[A-Z]{3,15}$/.test(w))return;if(w[0]!==need()||used.has(w))return;
    used.add(w);chain.push({w,name:u.name});t=Math.max(8,20-chain.length*.2);score.set(u.id,(score.get(u.id)||0)+w.length);best=Math.max(best,chain.length-1);A.sfx('tick');
    if((chain.length-1)%10===0){A.sfx('win');A.banner(`🔗 CHAIN OF ${chain.length-1}!`,'#ffd25d')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0)t+=10;else if(tier===1){const w=pick(['STAR','SEA','TEA','MAP','CAT']);chain.push({w,name:'⚡'});used.add(w)}else if(tier===2)shield++;else{t+=20;shield++}
    A.banner(`⚡ ${u.name}: ${['+10 SECONDS','NEW LETTER','CHAIN SHIELD','SUPER CHAIN'][tier]}!`,'#ffd25d')},
  update(dt){failT=Math.max(0,failT-dt);t-=dt;A.phase(t<5?2:chain.length>10?1:0);
    if(t<=0){if(shield>0){shield--;t=15;A.banner('🛡️ The shield saved the chain!','#5dd5ff')}else{fail=`Chain broke at ${chain.length-1}!`;failT=3;A.sfx('lose');reset()}}},
  draw(c){
    A.bg('#4a1d5e','#1a0824');A.title('WORD CHAIN',`CHAIN ${chain.length-1} · BEST ${best}`);A.howto();
    panel(W/2-200,380,400,260,'#ffd25d');txt(need(),W/2,545,150,'#4a1d5e','center','Bungee',400);txt('next word starts with',W/2,410,26,'#4a1d5e','center','Rubik',800);
    c.fillStyle='#ffffff20';A.rr(140,670,W-280,24,12);c.fill();c.fillStyle=t<5?'#ff5d5d':'#5dffb0';A.rr(140,670,(W-280)*clamp(t/20,0,1),24,12);c.fill();
    if(shield)txt(`🛡️ x${shield}`,W/2,730,36,'#5dd5ff');
    chain.slice(-7).reverse().forEach((k,i)=>{const y=800+i*72;c.globalAlpha=1-i*.12;panel(140,y-30,W-280,60,'#ffffff14');txt(k.w,180,y,36,'#fff','left','Bungee',400);txt(k.name==='start'?'':k.name,W-180,y,26,'#c9b8ff','right','Rubik',700);c.globalAlpha=1});
    if(failT>0)txt(fail,W/2,760,44,'#ff5d5d');
    A.board(score,names,200,1310,W-400,'🔗 TOP LINKERS',3);
  }
});
