// title: Hoop Duel
// about: Team SUN vs team MOON, taps shoot hoops
// tag: Team battle · Sports
// search: Hoop Duel is a two team basketball battle for a TikTok LIVE stream. Viewers type SUN or MOON to join, and taps shoot basketballs at their team's hoop, with swishes adding to the score in a 2 minute game. Lightning power-ups give hot hands, three pointers and a fast break. A basketball shootout overlay.
// art: <rect width="100" height="100" fill="#c96f2a"/><rect x="0" y="0" width="100" height="30" fill="#2a1a40"/><rect x="18" y="22" width="20" height="3" fill="#ff5d2e"/><rect x="62" y="22" width="20" height="3" fill="#ff5d2e"/><circle cx="50" cy="60" r="13" fill="#ff8c2e"/><path d="M37 60 H63 M50 47 V73" stroke="#222" stroke-width="1.5"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
const T=[{n:'SUN',c:'#ffb02e',hx:260},{n:'MOON',c:'#7a8cff',hx:W-260}];
let pts,balls,t,over,hot=[0,0],fast=[0,0],team=new Map(),names=new Map(),made=new Map(),wins=[0,0];
function reset(){pts=[0,0];balls=[];t=120;over=0}
function side(u){names.set(u.id,u.name);if(!team.has(u.id)){const a=[...team.values()].filter(v=>v===0).length;team.set(u.id,a<=team.size-a?0:1)}return team.get(u.id)}
function shoot(s,u,val=2){if(over||balls.length>60)return;const acc=hot[s]>0?.85:.5;balls.push({s,x:W/2+rand(-200,200),y:1600,t:0,make:Math.random()<acc,val,by:u&&u.id})}
A.start({
  title:'Hoop Duel',music:'battle',howto:'Type SUN or MOON to join · tap to shoot hoops',
  chatWords:['sun','moon'],
  powers:[['THREE POINTER','a sure 3 points'],['HOT HAND','85% shots for 15s'],['FAST BREAK','x2 shots for 15s'],['ALLEY-OOP','5 sure baskets']],
  bannerY:1480,legendY:1640,reset,
  onChat(u,text){if(/sun|☀/i.test(text)){team.set(u.id,0);names.set(u.id,u.name)}else if(/moon|🌙/i.test(text)){team.set(u.id,1);names.set(u.id,u.name)}},
  onLike(u,n){const s=side(u);for(let i=0;i<Math.min(4,Math.ceil(n/5))*(fast[s]>0?2:1);i++)shoot(s,u)},
  onPower(u,total,tier){const s=side(u);
    if(tier===0){balls.push({s,x:W/2,y:1600,t:0,make:true,val:3,by:u.id})}else if(tier===1)hot[s]=15;else if(tier===2)fast[s]=15;
    else for(let i=0;i<5;i++)balls.push({s,x:W/2+rand(-200,200),y:1600,t:-i*.2,make:true,val:2,by:u.id});
    A.banner(`⚡ ${u.name}: ${['THREE POINTER','HOT HAND','FAST BREAK','ALLEY-OOP'][tier]} for ${T[s].n}!`,T[s].c)},
  update(dt){hot=hot.map(h=>Math.max(0,h-dt));fast=fast.map(h=>Math.max(0,h-dt));
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    t-=dt;A.phase(t<20?2:1);
    if(A.warm()&&Math.random()<dt*3)shoot(Math.random()<.5?0:1);
    for(const b of balls){b.t+=dt*1.2;if(b.t>=1&&!b.done){b.done=1;if(b.make){pts[b.s]+=b.val;if(b.by)made.set(b.by,(made.get(b.by)||0)+b.val);A.sfx('tick')}}}
    balls=balls.filter(b=>b.t<1.4);
    if(t<=0){over=8;const w=pts[0]===pts[1]?-1:pts[0]>pts[1]?0:1;if(w>=0&&!A.warm())wins[w]++;A.sfx('win');A.banner(w<0?"IT'S A TIE!":`${T[w].n} WINS!`,w<0?'#fff':T[w].c)}},
  draw(c){
    A.bg('#2a1a40','#c96f2a');c.fillStyle='#c96f2a';c.fillRect(0,1150,W,800);c.strokeStyle='#fff6';c.lineWidth=6;c.beginPath();c.arc(W/2,1700,260,Math.PI,0);c.stroke();
    A.title('HOOP DUEL',`${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`);A.howto();
    for(const s of [0,1]){const hx=T[s].hx;c.fillStyle='#fff';c.fillRect(hx-110,560,220,150);c.strokeStyle=T[s].c;c.lineWidth=8;c.strokeRect(hx-50,620,100,70);
      c.fillStyle='#ff5d2e';c.fillRect(hx-70,708,140,12);c.strokeStyle='#fff';c.lineWidth=3;for(let k=0;k<5;k++){c.beginPath();c.moveTo(hx-60+k*30,720);c.lineTo(hx-45+k*22,790);c.stroke()}
      txt(T[s].n,hx,380,52,T[s].c,'center','Bungee',400);txt(String(pts[s]),hx,470,90,'#fff','center','Bungee',400);
      if(hot[s]>0)txt(`🔥 HOT ${Math.ceil(hot[s])}s`,hx,830,30,'#ffd25d');else if(fast[s]>0)txt(`💨 FAST ${Math.ceil(fast[s])}s`,hx,830,30,'#5dd5ff')}
    txt(`${wins[0]} - ${wins[1]}`,W/2,470,40,'#fff','center','Bungee',400);
    for(const b of balls){if(b.t<0)continue;const tt=Math.min(1,b.t),hx=T[b.s].hx+(b.make?0:rand(-6,6)+(b.s?-90:90)*(tt>.9?1:0)),x=b.x+(hx-b.x)*tt,y=b.y+(714-b.y)*tt-Math.sin(tt*Math.PI)*500;
      c.fillStyle='#ff8c2e';c.beginPath();c.arc(x,y,30,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(x-30,y);c.lineTo(x+30,y);c.moveTo(x,y-30);c.lineTo(x,y+30);c.stroke()}
    if(over){const w=pts[0]===pts[1]?-1:pts[0]>pts[1]?0:1;panel(80,900,W-160,200,'#000c');txt(w<0?"TIE GAME!":`${T[w].n} WINS!`,W/2,1000,90,w<0?'#fff':T[w].c,'center','Bungee',400)}
    A.board(made,names,200,1180,W-400,'🏀 TOP SCORERS',3);
  }
});
