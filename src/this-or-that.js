// title: This or That
// about: Fun choices, chat 1 or 2 and see the crowd vote
// tag: Vote
// search: This or That is a voting game for a TikTok LIVE stream. Two fun choices appear and viewers type 1 or 2 in chat, with live bars showing how the crowd votes. Lightning power-ups add bonus votes, skip the question or start a hype round. A would you rather poll overlay.
// art: <rect width="50" height="100" fill="#ff8c42"/><rect x="50" width="50" height="100" fill="#5d5dff"/><text x="25" y="58" font-size="26" text-anchor="middle" fill="#fff" font-family="Bungee">1</text><text x="75" y="58" font-size="26" text-anchor="middle" fill="#fff" font-family="Bungee">2</text><circle cx="50" cy="50" r="12" fill="#fff"/><text x="50" y="55" font-size="9" text-anchor="middle" fill="#222" font-family="Bungee">OR</text>
const A=Arcade,{W,H,rand,clamp,txt,panel,pick}=A;
const QS=[['Pizza','Burgers'],['Beach','Mountains'],['Cats','Dogs'],['Summer','Winter'],['Fly','Be invisible'],['Sneakers','Slides'],['Morning','Night'],['Sweet','Salty'],
['Movies','Series'],['Ice cream','Cake'],['Texting','Calling'],['Coffee','Tea'],['Rain','Sunshine'],['Sushi','Tacos'],['Past','Future'],['Fries','Onion rings'],
['Rich','Famous'],['Books','Games'],['Car','Motorbike'],['City','Countryside'],['Spicy','Mild'],['Dance','Sing'],['Space trip','Ocean dive'],['Chocolate','Vanilla'],
['Big party','Small hangout'],['Phone','Laptop'],['Superpower: speed','Superpower: strength'],['Hoodie','Jacket'],['Breakfast','Dinner'],['Theme park','Water park'],
['Pancakes','Waffles'],['Talk to animals','Speak every language'],['Never sleep','Never eat'],['Snow day','Pool day'],['Concert','Festival'],['Robots','Aliens']];
const COL=['#ff8c42','#5d5dff'];
let cur,votes,t,state,stT,hype=0,voted;
function next(){cur=pick(QS);votes=[0,0];voted=new Map();t=20;state='vote'}
A.start({
  title:'This or That',music:'menu',howto:'Type 1 or 2 to vote · see what the crowd picks',
  chatWords:()=>pick(['1','2','1','2','2']),cpuPace:.8,
  powers:[['+3 VOTES','3 bonus votes for your pick'],['+10 VOTES','10 bonus votes'],['SKIP','new question now'],['HYPE ROUND','all votes x3 for 30s']],
  bannerY:1300,legendY:1600,reset:next,
  onChat(u,text){if(state!=='vote')return;const m=text.trim().match(/^([12])\b/);if(!m)return;const i=+m[1]-1;
    if(voted.has(u.id)){if(voted.get(u.id)===i)return;votes[voted.get(u.id)]-=hype>0?3:1}
    voted.set(u.id,i);votes[i]+=hype>0?3:1;A.sfx('tick')},
  onLike(){},
  onPower(u,total,tier){const pickd=voted.has(u.id)?voted.get(u.id):null;
    if(tier<=1&&state==='vote'){if(pickd===null){A.banner(`⚡ ${u.name}: vote 1 or 2 first to use your bonus!`,'#ffd25d');return}votes[pickd]+=tier===0?3:10;A.banner(`⚡ ${u.name}: +${tier===0?3:10} votes for ${cur[pickd]}!`,COL[pickd])}
    else if(tier===2){next();A.banner(`⚡ ${u.name} SKIPPED the question!`,'#5dffb0')}
    else if(tier===3){hype=30;A.banner(`⚡ ${u.name}: HYPE ROUND!`,'#ff5d8f')}},
  update(dt){hype=Math.max(0,hype-dt);
    if(state==='vote'){t-=dt;A.phase(hype>0||t<5?2:1);if(t<=0){state='result';stT=5;A.sfx('win')}}
    else{A.phase(0);stT-=dt;if(stT<=0)next()}},
  draw(c){
    A.bg('#1d1540','#0a0718');A.title('THIS OR THAT',hype>0?`HYPE ROUND x3 · ${Math.ceil(hype)}s`:state==='vote'?`${Math.ceil(t)}s to vote`:'RESULTS');A.howto();
    const tot=Math.max(1,votes[0]+votes[1]);
    [0,1].forEach(i=>{const x=60+i*(W/2-30),w=W/2-90,y=380,h=560;
      panel(x,y,w,h,COL[i]);c.fillStyle='#0003';A.rr(x,y+h-h*votes[i]/tot,w,h*votes[i]/tot,26);c.fill();
      txt(String(i+1),x+w/2,y+90,110,'#fff','center','Bungee',400);
      const words=cur[i].split(' ');let line='',lines=[];c.font='800 52px Rubik';for(const wd of words){const tt=(line+' '+wd).trim();if(c.measureText(tt).width>w-40&&line){lines.push(line);line=wd}else line=tt}lines.push(line);
      lines.forEach((l,k)=>txt(l,x+w/2,y+260+k*60-(lines.length-1)*30,A.fit(l,w-40,52),'#fff'));
      txt(`${Math.round(votes[i]/tot*100)}%`,x+w/2,y+h-70,72,'#fff','center','Bungee',400)});
    txt('OR',W/2,660,56,'#fff','center','Bungee',400);
    txt(`${voted.size} voters`,W/2,1000,34,'#c9b8ff');
    if(state==='result'){const w=votes[0]===votes[1]?-1:votes[0]>votes[1]?0:1;panel(80,1060,W-160,150,'#000d');txt(w<0?"IT'S A TIE!":`The crowd picks ${cur[w]}!`,W/2,1135,A.fit(w<0?"IT'S A TIE!":`The crowd picks ${cur[w]}!`,W-200,50),w<0?'#fff':COL[w])}
  }
});
