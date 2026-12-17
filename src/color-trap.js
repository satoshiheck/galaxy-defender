// title: Color Trap
// about: Type the COLOR of the word, not the word
// tag: Brain
// search: Color Trap is a brain teaser for a TikTok LIVE stream based on the color word trick. A color name appears in a different ink color and viewers must type the ink color, not the word. Fast right answers score points. Lightning power-ups give slow motion, a hint or double points. A tricky color word challenge overlay.
// art: <rect width="100" height="100" fill="#181818"/><text x="50" y="44" font-size="20" text-anchor="middle" fill="#3fa9ff" font-family="Bungee">RED</text><text x="50" y="74" font-size="20" text-anchor="middle" fill="#2bd67b" font-family="Bungee">BLUE</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const C=[['RED','#ff4d4d'],['BLUE','#3fa9ff'],['GREEN','#2bd67b'],['YELLOW','#ffd23f'],['PURPLE','#b07bff'],['ORANGE','#ff8c42'],['PINK','#ff7ac8']];
let word,ink,t,state,stT,first,hint=false,dbl=0,slow=0,round=0,score=new Map(),names=new Map();
function next(){round++;word=Math.floor(rand(0,C.length));do{ink=Math.floor(rand(0,C.length))}while(ink===word);t=Math.max(5,10-round*.2);state='go';first=[];hint=false}
A.start({
  title:'Color Trap',music:'battle',howto:'Type the INK COLOR you see · not the word!',
  chatWords:()=>Math.random()<.4?C[ink][0].toLowerCase():pick(C)[0].toLowerCase(),cpuPace:1.2,
  powers:[['HINT','a color swatch shows'],['SLOW-MO','more time 10s'],['DOUBLE POINTS','x2 for 60s'],['BRAIN BOOST','hint + x2 + slow']],
  bannerY:1400,legendY:1620,reset:next,
  onChat(u,text){names.set(u.id,u.name);if(state!=='go'||first.some(f=>f.id===u.id))return;
    const g=text.trim().toUpperCase();if(!C.some(x=>x[0]===g))return;
    if(g===C[ink][0]){first.push(u);const pts=Math.round([30,20,10][first.length-1]*(dbl>0?2:1));score.set(u.id,(score.get(u.id)||0)+pts);A.sfx('tick');if(first.length>=3){state='done';stT=2.5}}},
  onLike(){},
  onPower(u,total,tier){
    if(tier===0||tier===3)hint=true;if(tier===1||tier===3)slow=10;if(tier===2||tier===3)dbl=60;
    A.banner(`⚡ ${u.name}: ${['HINT','SLOW-MO','DOUBLE POINTS','BRAIN BOOST'][tier]}!`,'#ffd25d')},
  update(dt){dbl=Math.max(0,dbl-dt);slow=Math.max(0,slow-dt);
    if(state==='go'){t-=dt*(slow>0?.5:1);A.phase(t<3?2:1);if(t<=0){state='done';stT=2.5;A.sfx(first.length?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#181818','#050505');A.title('COLOR TRAP',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`ROUND ${round}`);A.howto();
    panel(60,380,W-120,360,'#ffffff0c');
    c.font='400 170px Bungee,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=C[ink][1];c.fillText(C[word][0],W/2,560);
    if(hint){c.fillStyle=C[ink][1];c.beginPath();c.arc(W/2,700,26,0,7);c.fill()}
    c.fillStyle='#ffffff20';A.rr(120,770,W-240,24,12);c.fill();c.fillStyle='#ffd25d';A.rr(120,770,(W-240)*clamp(t/10,0,1),24,12);c.fill();
    if(state==='done')txt(`It was ${C[ink][0]}!`,W/2,850,50,C[ink][1],'center','Bungee',400);
    ['🥇','🥈','🥉'].forEach((m,i)=>{panel(140,920+i*80,W-280,68,'#0008');txt(`${m} ${first[i]?first[i].name:'...'}`,W/2,954+i*80,34,'#fff')});
    A.board(score,names,200,1170,W-400,'🧠 SHARPEST EYES',4);
  }
});
