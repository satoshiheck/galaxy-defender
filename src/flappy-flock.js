// title: Flappy Flock
// about: Every tap flaps the bird, the crowd flies it through pipes
// tag: Co-op · Arcade
// search: Flappy Flock is a crowd controlled flying game for a TikTok LIVE stream. Every tap from viewers makes a little bird flap upward, and the whole chat tries to keep it flying through gaps in the pipes. Lightning power-ups give a shield, slow motion and a rocket boost through pipes. A flappy bird style co-op overlay.
// art: <rect width="100" height="100" fill="#7fd4ff"/><rect x="64" y="0" width="18" height="34" fill="#2bd67b"/><rect x="64" y="62" width="18" height="38" fill="#2bd67b"/><ellipse cx="38" cy="48" rx="13" ry="10" fill="#ffd25d"/><circle cx="43" cy="45" r="3" fill="#fff"/><circle cx="44" cy="45" r="1.5" fill="#222"/><polygon points="50,48 57,50 50,52" fill="#ff8c42"/><ellipse cx="33" cy="50" rx="6" ry="4" fill="#ffb02e"/>
const A=Arcade,{W,H,rand,clamp,txt,panel}=A;
let by,vy,pipes,score,best=0,shield=0,slow=0,rocket=0,over=0,flaps=new Map(),names=new Map(),t=0,pending=0;
function reset(){by=900;vy=0;pipes=[];score=0;over=0}
A.start({
  title:'Flappy Flock',music:'battle',howto:'Every tap flaps the bird · chat FLAP to flap too',
  chatWords:['flap','FLAP','flap!'],cpuPace:.4,
  powers:[['SHIELD','survive one crash'],['SLOW-MO','pipes slow 10s'],['ROCKET','fly straight 5s'],['SUPER BIRD','shield + rocket']],
  bannerY:1600,legendY:1640,reset,
  onChat(u,text){if(/flap|🐦|fly/i.test(text)){pending++;names.set(u.id,u.name);flaps.set(u.id,(flaps.get(u.id)||0)+1)}},
  onLike(u,n){pending+=Math.min(n,6)*.5;names.set(u.id,u.name);flaps.set(u.id,(flaps.get(u.id)||0)+n)},
  onPower(u,total,tier){names.set(u.id,u.name);if(tier===0||tier===3)shield=1;if(tier===1)slow=10;if(tier>=2)rocket=5;
    A.banner(`⚡ ${u.name}: ${['SHIELD','SLOW-MO','ROCKET','SUPER BIRD'][tier]}!`,'#ffd25d')},
  update(dt){t+=dt;slow=Math.max(0,slow-dt);rocket=Math.max(0,rocket-dt);
    if(over){over-=dt;A.phase(0);if(over<=0)reset();return}
    // auto-pilot gently helps when the crowd flaps (each flap is a small lift toward the next gap)
    if(pending>0&&vy>-200){vy=-520;pending=Math.max(0,pending-1);A.sfx('tick')}
    if(rocket>0){const p=pipes.find(p=>p.x>200)||{gap:900};by+=(p.gap-by)*dt*4;vy=0}else{vy+=1500*dt;by+=vy*dt}
    const sp=(slow>0?220:360)+score*4;
    if(!pipes.length||pipes[pipes.length-1].x<W-460)pipes.push({x:W+100,gap:rand(650,1350),done:0});
    for(const p of pipes){p.x-=sp*dt;if(!p.done&&p.x<240){p.done=1;score++;A.sfx('power');if(score>best)best=score}}
    pipes=pipes.filter(p=>p.x>-200);
    const hit=by<330||by>1700||pipes.some(p=>Math.abs(p.x-280)<90&&Math.abs(by-p.gap)>170);
    if(hit&&rocket<=0){if(shield){shield=0;by=clamp(by,500,1500);vy=-300;pipes.forEach(p=>{if(Math.abs(p.x-280)<120)p.x-=200});A.banner('🛡️ Shield saved the bird!','#5dd5ff')}else{over=4;A.sfx('lose')}}
    A.phase(score>15?2:score>4?1:0)},
  draw(c){
    A.bg('#7fd4ff','#c9efff');
    for(let k=0;k<6;k++){c.fillStyle='#ffffffaa';const x=(k*260-t*40)%(W+300);c.beginPath();c.arc(x<-150?x+W+300:x,450+k%3*90,60,0,7);c.arc((x<-150?x+W+300:x)+60,440+k%3*90,50,0,7);c.fill()}
    for(const p of pipes){c.fillStyle='#2bd67b';c.fillRect(p.x-80,300,160,p.gap-170-300);c.fillRect(p.x-80,p.gap+170,160,1720-p.gap-170);c.fillStyle='#1fa060';c.fillRect(p.x-90,p.gap-210,180,40);c.fillRect(p.x-90,p.gap+170,180,40)}
    c.fillStyle='#d6b06a';c.fillRect(0,1720,W,200);
    c.save();c.translate(280,by);c.rotate(clamp(vy/1200,-.5,.8));
    if(shield){c.strokeStyle='#5dd5ff';c.lineWidth=8;c.beginPath();c.arc(0,0,80,0,7);c.stroke()}
    if(rocket>0){c.fillStyle='#ff8c42';c.beginPath();c.moveTo(-50,0);c.lineTo(-120,-20);c.lineTo(-120,20);c.fill()}
    c.fillStyle='#ffd25d';c.beginPath();c.ellipse(0,0,60,46,0,0,7);c.fill();c.fillStyle='#ffb02e';c.beginPath();c.ellipse(-20,10+Math.sin(t*20)*10,28,18,0,0,7);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(24,-14,16,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(28,-14,7,0,7);c.fill();c.fillStyle='#ff8c42';c.beginPath();c.moveTo(50,0);c.lineTo(84,8);c.lineTo(50,16);c.fill();c.restore();
    A.title('FLAPPY FLOCK',`SCORE ${score} · BEST ${best}`);A.howto();
    if(over){panel(80,800,W-160,200,'#000c');txt('BONK!',W/2,880,90,'#ff5d5d','center','Bungee',400);txt(`Score ${score}`,W/2,960,40,'#fff')}
    A.board(flaps,names,620,330,400,'🐦 TOP FLAPPERS',3);
  }
});
