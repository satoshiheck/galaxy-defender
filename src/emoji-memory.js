// title: Emoji Memory
// about: Remember the emoji order, then type the numbers
// tag: Memory
// search: Emoji Memory is a memory game for a TikTok LIVE stream. A row of emojis flashes, then hides, and viewers must remember where one emoji was and type its position number. Rows get longer as the crowd wins. Lightning power-ups replay the row, slow the flash or give double points. A memory challenge overlay.
// art: <rect width="100" height="100" fill="#3a1d5e"/><g font-size="16" text-anchor="middle"><rect x="8" y="38" width="18" height="24" rx="4" fill="#ffffff22"/><rect x="30" y="38" width="18" height="24" rx="4" fill="#ffffff22"/><rect x="52" y="38" width="18" height="24" rx="4" fill="#ffffff22"/><rect x="74" y="38" width="18" height="24" rx="4" fill="#ffffff22"/><text x="17" y="56">🍕</text><text x="39" y="56" fill="#fff" font-family="Bungee">?</text><text x="61" y="56">⭐</text><text x="83" y="56" fill="#fff" font-family="Bungee">?</text></g>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const E=['🍕','⭐','🐸','🎮','🍩','🚀','🌈','🐱','🎧','🍉','⚽','👑','🔥','🍔','🦄','🎲'];
let row,ask,state,stT,len=4,guess,dbl=0,slowShow=false,score=new Map(),names=new Map(),streakAll=0;
function next(){row=[...E].sort(()=>Math.random()-.5).slice(0,len);ask=Math.floor(rand(0,len));state='show';stT=slowShow?len*1.1+2:len*.7+1.5;slowShow=false;guess=new Map()}
A.start({
  title:'Emoji Memory',music:'menu',howto:'Remember the row · then type where the emoji was (1, 2, 3…)',
  chatWords:()=>String(1+Math.floor(rand(0,len))),
  powers:[['REPLAY','show the row again'],['SLOW FLASH','next row shows longer'],['DOUBLE POINTS','x2 for 60s'],['MIND READER','replay + x2']],
  bannerY:1400,legendY:1620,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='ask')return;const n=parseInt(text.trim());if(n>=1&&n<=len&&!guess.has(u.id)){guess.set(u.id,n-1);A.sfx('tick')}},
  onLike(){},
  onPower(u,total,tier){
    if((tier===0||tier===3)&&state==='ask'){state='show';stT=2}
    if(tier===1)slowShow=true;if(tier>=2)dbl=60;
    A.banner(`⚡ ${u.name}: ${['REPLAY','SLOW FLASH','DOUBLE POINTS','MIND READER'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);stT-=dt;
    if(state==='show'){A.phase(0);if(stT<=0){state='ask';stT=12}}
    else if(state==='ask'){A.phase(stT<4?2:1);if(stT<=0){state='reveal';stT=4;let right=0;
      for(const [id,g] of guess)if(g===ask){right++;score.set(id,(score.get(id)||0)+len*(dbl>0?2:1))}
      if(right>guess.size/2&&guess.size){len=Math.min(8,len+1);A.sfx('win')}else{len=Math.max(3,len-1);A.sfx('lose')}}}
    else{A.phase(0);if(stT<=0)next()}},
  draw(c){
    A.bg('#3a1d5e','#140829');A.title('EMOJI MEMORY',`${len} EMOJIS`+(dbl>0?` · x2 ${Math.ceil(dbl)}s`:''));A.howto();
    const sz=Math.min(140,(W-120)/len-14),x0=W/2-(len*(sz+14)-14)/2;
    row.forEach((e,i)=>{const x=x0+i*(sz+14);panel(x,420,sz,sz*1.3,i===ask&&state==='reveal'?'#5dffb0':'#ffffff1c');
      txt(state==='ask'?'?':e,x+sz/2,420+sz*.62,sz*.6,'#fff','center',state==='ask'?'Bungee':'Rubik',400);txt(String(i+1),x+sz/2,420+sz*1.3+36,32,'#c9b8ff')});
    if(state==='show')txt('MEMORIZE!',W/2,780,70,'#ffd25d','center','Bungee',400);
    if(state!=='show'){txt('Where was',W/2,770,44,'#fff');txt(row[ask],W/2,880,130,'#fff','center','Rubik',400);txt(state==='ask'?`${Math.ceil(stT)}s`:`Spot ${ask+1}!`,W/2,1000,48,'#ffd25d','center','Bungee',400)}
    const cnt=Array(len).fill(0);for(const g of guess.values())cnt[g]++;
    if(state==='reveal')row.forEach((e,i)=>txt(String(cnt[i]),x0+i*(sz+14)+sz/2,380,30,'#fff'));
    A.board(score,names,200,1080,W-400,'🧠 MEMORY MASTERS',5);
  }
});
