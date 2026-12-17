// title: True or False
// about: Fun facts, type T or F, keep your streak alive
// tag: Quiz
// search: True or False is a rapid fire fact quiz for a TikTok LIVE stream. A surprising statement appears and viewers type T or F, building streaks with each right answer. Lightning power-ups give a hint, save a streak or double points. A fun facts quiz overlay.
// art: <rect width="50" height="100" fill="#2bd67b"/><rect x="50" width="50" height="100" fill="#ff5d5d"/><text x="25" y="62" font-size="34" text-anchor="middle" fill="#fff" font-family="Bungee">T</text><text x="75" y="62" font-size="34" text-anchor="middle" fill="#fff" font-family="Bungee">F</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const F=[['Octopuses have three hearts',1],['Bananas grow on trees',0],['Honey never goes bad',1],['The sun is a planet',0],['Sharks are older than trees',1],['Humans have 4 lungs',0],
['A group of flamingos is called a flamboyance',1],['Lightning never hits the same place twice',0],['Cows have best friends',1],['Goldfish only remember 3 seconds',0],['Venus is hotter than Mercury',1],
['Penguins live at the North Pole',0],['Snails can sleep for 3 years',1],['The Great Wall is visible from the Moon with bare eyes',0],['Wombat poop is cube shaped',1],['Bats are blind',0],
['A day on Venus is longer than its year',1],['Tomatoes are vegetables in science',0],['Sea otters hold hands while sleeping',1],['Ostriches hide their heads in sand',0],
['Hot water can freeze faster than cold water',1],['Spiders are insects',0],['Koalas sleep up to 20 hours a day',1],['Mount Everest is the tallest mountain from base to peak',0],
['Butterflies taste with their feet',1],['Humans only use 10 percent of their brain',0],['An ant can lift many times its weight',1],['Chameleons change color only to hide',0],['Peanuts are not nuts',1],['Dolphins are fish',0]];
let cur,ans,t,state,stT,dbl=0,hint=false,saves=new Set(),streak=new Map(),best=new Map(),names=new Map();
function next(){cur=pick(F);ans=new Map();t=12;state='ask';hint=false}
A.start({
  title:'True or False',music:'battle',howto:'Type T for true or F for false · build a streak',
  chatWords:()=>Math.random()<.5?'t':'f',
  powers:[['HINT','the crowd leans… shown'],['STREAK SAVER','keep your streak once'],['DOUBLE POINTS','streak counts x2 60s'],['GENIUS','saver + x2']],
  bannerY:1400,legendY:1630,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='ask')return;const m=text.trim().toUpperCase().match(/^(T|F|TRUE|FALSE)\b/);if(m&&!ans.has(u.id)){ans.set(u.id,m[1][0]==='T'?1:0);A.sfx('tick')}},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);if(tier===0)hint=true;if(tier===1||tier===3)saves.add(u.id);if(tier>=2)dbl=60;
    A.banner(`⚡ ${u.name}: ${['HINT','STREAK SAVER','DOUBLE POINTS','GENIUS'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='ask'){t-=dt;A.phase(t<4?2:1);if(t<=0){state='show';stT=4;let ok=0;
      for(const [id,a] of ans){if(a===cur[1]){ok++;const s=(streak.get(id)||0)+(dbl>0?2:1);streak.set(id,s);best.set(id,Math.max(best.get(id)||0,s))}else if(saves.has(id))saves.delete(id);else streak.set(id,0)}
      A.sfx(ok>ans.size/2?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#22223a','#0a0a16');A.title('TRUE OR FALSE',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`${Math.ceil(Math.max(0,t))}s`);A.howto();
    panel(60,380,W-120,320,state==='show'?(cur[1]?'#2bd67b55':'#ff5d5d55'):'#ffffff12');
    const words=cur[0].split(' ');let lines=[''];c.font='800 58px Rubik';for(const w of words){const tt=(lines[lines.length-1]+' '+w).trim();if(c.measureText(tt).width>W-200&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=tt}
    lines.forEach((l,i)=>txt(l,W/2,540+(i-(lines.length-1)/2)*66,58,'#fff'));
    const cnt=[0,0];for(const a of ans.values())cnt[a]++;const tot=Math.max(1,ans.size);
    [['TRUE',1,'#2bd67b'],['FALSE',0,'#ff5d5d']].forEach(([l,v,col],i)=>{const x=80+i*(W/2-40),w=W/2-120;panel(x,760,w,170,col+(state==='show'&&cur[1]!==v?'44':''));
      txt(l,x+w/2,820,60,'#fff','center','Bungee',400);if(state==='show'||hint)txt(`${Math.round(cnt[v]/tot*100)}%`,x+w/2,890,40,'#fff')});
    if(state==='show')txt(cur[1]?'It is TRUE!':'It is FALSE!',W/2,990,60,cur[1]?'#2bd67b':'#ff5d5d','center','Bungee',400);
    A.board(best,names,200,1060,W-400,'🔥 BEST STREAKS',5);
  }
});
