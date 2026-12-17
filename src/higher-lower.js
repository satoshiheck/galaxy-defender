// title: Higher or Lower
// about: Will the next number be higher or lower? H or L
// tag: Guessing
// search: Higher or Lower is a guessing game for a TikTok LIVE stream. A number from 1 to 100 shows and viewers type H or L to guess the next one, building a streak with each right call. Lightning power-ups give hints, protect a streak or double points. A number guessing overlay with streaks.
// art: <rect width="100" height="100" fill="#14485e"/><rect x="28" y="28" width="44" height="44" rx="8" fill="#fff"/><text x="50" y="59" font-size="22" text-anchor="middle" fill="#14485e" font-family="Bungee">42</text><polygon points="50,6 60,20 40,20" fill="#5dffb0"/><polygon points="50,94 60,80 40,80" fill="#ff5d8f"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let cur,nxt,guess,t,state,stT,hint='',dbl=0,saves=new Set(),streak=new Map(),best=new Map(),names=new Map(),history=[];
const roll=()=>1+Math.floor(rand(0,100));
function next(first){if(first)cur=roll();else cur=nxt;do{nxt=roll()}while(nxt===cur);guess=new Map();t=12;state='guess';hint=''}
A.start({
  title:'Higher or Lower',music:'battle',howto:'Type H or L · is the next number higher or lower?',
  chatWords:()=>Math.random()<.5?'h':'l',
  powers:[['HINT','is it far or close?'],['STREAK SAVER','keep your streak once'],['DOUBLE POINTS','streaks count x2 for 60s'],['PEEK','see the next number range']],
  bannerY:1440,legendY:1620,reset:()=>next(true),
  onChat(u,text){names.set(u.id,u.name);if(state!=='guess')return;const m=text.trim().toUpperCase().match(/^(H|L|HIGHER|LOWER|HI|LO)\b/);if(!m)return;guess.set(u.id,m[1][0]);A.sfx('tick')},
  onLike(){},
  onPower(u,total,tier){names.set(u.id,u.name);
    if(tier===0&&state==='guess'){hint=Math.abs(nxt-cur)>30?'It is FAR away':'It is CLOSE';A.banner(`⚡ ${u.name}: HINT!`,'#5dd5ff')}
    else if(tier===1){saves.add(u.id);A.banner(`⚡ ${u.name}: STREAK SAVER ready!`,'#5dffb0')}
    else if(tier===2){dbl=60;A.banner(`⚡ ${u.name}: DOUBLE POINTS!`,'#ffd25d')}
    else if(tier===3&&state==='guess'){const lo=Math.max(1,nxt-10-Math.floor(rand(0,10))),hi=Math.min(100,lo+20);hint=`Between ${lo} and ${hi}`;A.banner(`⚡ ${u.name}: PEEK!`,'#ff8c42')}},
  update(dt){dbl=Math.max(0,dbl-dt);
    if(state==='guess'){t-=dt;A.phase(t<4?2:1);if(t<=0){state='show';stT=4;const right=nxt>cur?'H':'L';let n=0;
      for(const [id,g] of guess){if(g===right){n++;const s=(streak.get(id)||0)+(dbl>0?2:1);streak.set(id,s);best.set(id,Math.max(best.get(id)||0,s))}
        else if(saves.has(id))saves.delete(id);else streak.set(id,0)}
      history.unshift(nxt);history=history.slice(0,8);A.sfx(n?'win':'lose')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next(false)}},
  draw(c){
    A.bg('#14485e','#061a22');A.title('HIGHER OR LOWER',dbl>0?`DOUBLE POINTS ${Math.ceil(dbl)}s`:`${Math.ceil(Math.max(0,t))}s`);A.howto();
    const cnt={H:0,L:0};for(const g of guess.values())cnt[g]++;const tot=Math.max(1,guess.size);
    panel(W/2-330,400,300,380,'#2a7a9a');txt(String(cur),W/2-180,590,150,'#fff','center','Bungee',400);txt('NOW',W/2-180,450,30,'#fff');
    panel(W/2+30,400,300,380,state==='show'?(nxt>cur?'#5dffb0':'#ff5d8f'):'#ffffff22');txt(state==='show'?String(nxt):'?',W/2+180,590,150,'#fff','center','Bungee',400);txt('NEXT',W/2+180,450,30,'#fff');
    [['H','HIGHER ▲','#5dffb0'],['L','LOWER ▼','#ff5d8f']].forEach(([k,l,col],i)=>{const x=80+i*(W/2-40),w=W/2-120;panel(x,830,w,140,'#0009');
      c.fillStyle=col+'55';A.rr(x,830,w*cnt[k]/tot,140,26);c.fill();txt(`${k} = ${l}`,x+w/2,880,36,col);txt(`${Math.round(cnt[k]/tot*100)}%`,x+w/2,930,34,'#fff')});
    if(hint)txt(`💡 ${hint}`,W/2,1020,40,'#ffd25d');
    txt(history.length?'Last: '+history.join('  '):'',W/2,1080,30,'#ffffffaa','center','Rubik',700);
    A.board(best,names,200,1130,W-400,'🔥 BEST STREAKS',5);
  }
});
