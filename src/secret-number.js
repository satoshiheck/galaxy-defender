// title: Secret Number
// about: Guess the secret number 1 to 500, the range shrinks
// tag: Guessing
// search: Secret Number is a group guessing game for a TikTok LIVE stream. A secret number between 1 and 500 hides, every guess in chat narrows the range shown on screen, and whoever guesses it exactly wins. Lightning power-ups cut the range, show if it is odd or even, or give a hot or cold hint. A number hunt overlay.
// art: <rect width="100" height="100" fill="#2d1b4e"/><rect x="10" y="44" width="80" height="12" rx="6" fill="#ffffff22"/><rect x="34" y="44" width="30" height="12" rx="6" fill="#ffd25d"/><text x="50" y="34" font-size="16" text-anchor="middle" fill="#fff" font-family="Bungee">???</text><text x="50" y="78" font-size="9" text-anchor="middle" fill="#c9b8ff" font-family="Rubik">1 - 500</text>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let secret,lo,hi,guesses,state,stT,winner,hint='',wins=new Map(),names=new Map(),last=[];
function reset(){secret=1+Math.floor(rand(0,500));lo=1;hi=500;guesses=0;state='play';winner=null;hint='';last=[]}
A.start({
  title:'Secret Number',music:'space',howto:'Guess the secret number · the range shrinks with every guess',
  chatWords:()=>String(Math.floor(rand(lo,hi+1))),cpuPace:1.5,
  powers:[['ODD OR EVEN','is it odd or even?'],['CUT RANGE','range shrinks by half'],['HOT/COLD','within 25 or not'],['BIG CUT','range shrinks to a quarter']],
  bannerY:1340,legendY:1620,reset,
  onChat(u,text){names.set(u.id,u.name);if(state!=='play')return;const n=parseInt(text.trim());if(!(n>=1&&n<=500))return;guesses++;
    last.unshift({n,name:u.name,dir:n<secret?'▲':n>secret?'▼':'✓'});last=last.slice(0,6);
    if(n===secret){winner=u;state='won';stT=7;if(!u.cpu)wins.set(u.id,(wins.get(u.id)||0)+1);A.sfx('win')}
    else{if(n<secret)lo=Math.max(lo,n+1);else hi=Math.min(hi,n-1);A.sfx('tick')}},
  onLike(){},
  onPower(u,total,tier){if(state!=='play')return;
    const cut=f=>{const span=hi-lo,keep=Math.max(4,Math.round(span*f));const nlo=clamp(secret-Math.floor(rand(0,keep)),lo,hi);lo=nlo;hi=Math.min(hi,lo+keep)};
    if(tier===0)hint=`It is ${secret%2?'ODD':'EVEN'}`;else if(tier===1)cut(.5);else if(tier===2)hint=`It is ${Math.abs(secret-(lo+hi)/2)<25?'HOT (near the middle)':'COLD (near the edges)'}`;else cut(.25);
    A.banner(`⚡ ${u.name}: ${['ODD OR EVEN','CUT RANGE','HOT/COLD','BIG CUT'][tier]}!`,'#ffd25d')},
  update(dt){if(state==='won'){stT-=dt;A.phase(0);if(stT<=0)reset()}else A.phase(hi-lo<20?2:hi-lo<120?1:0)},
  draw(c){
    A.bg('#2d1b4e','#0e0820');A.title('SECRET NUMBER',`${guesses} guesses`);A.howto();
    panel(60,380,W-120,320,'#ffffff10');
    txt(state==='won'?String(secret):'???',W/2,500,150,state==='won'?'#5dffb0':'#fff','center','Bungee',400);
    txt(`Between ${lo} and ${hi}`,W/2,640,50,'#ffd25d');
    const bx=80,bw=W-160;c.fillStyle='#ffffff20';A.rr(bx,740,bw,40,20);c.fill();c.fillStyle='#ffd25d';A.rr(bx+bw*(lo-1)/500,740,Math.max(16,bw*(hi-lo+1)/500),40,20);c.fill();
    txt('1',bx,810,26,'#fff','left');txt('500',bx+bw,810,26,'#fff','right');
    if(hint)txt(`💡 ${hint}`,W/2,870,40,'#5dd5ff');
    last.forEach((g,i)=>txt(`${g.name}: ${g.n} ${g.dir}`,W/2,940+i*44,30,i?'#ffffffaa':'#fff','center','Rubik',700));
    if(state==='won'){panel(80,920,W-160,200,'#000d');txt(`${winner.name} FOUND IT!`,W/2,1020,A.fit(`${winner.name} FOUND IT!`,W-200,64),'#5dffb0','center','Bungee',400)}
    A.board(wins,names,200,1220,W-400,'🎯 NUMBER HUNTERS',3);
  }
});
