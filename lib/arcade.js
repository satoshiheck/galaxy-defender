// Stream Arcade game kit: shared code for every game.
// Handles: 1080x1920 canvas, live events from the helper (START.bat) or TikFinity, test panel,
// ⚡ power-up legend, banners, warm-up CPU players, music phases and sound effects.
//
// A game calls Arcade.start({...}) with:
//   title, music ('space'|'battle'|'menu'), howto (one short line), powers: [[name,desc] x4 for ⚡1+, ⚡10+, ⚡100+, ⚡1000+],
//   chatWords: example chat messages (used by test mode and warm-up CPU players),
//   reset(), update(dt), draw(ctx),
//   onChat(u,text), onLike(u,n), onPower(u,total,tier 0-3,{name,count,pic}), onJoin(u) (follow/share, optional)
// Users look like {id, name, pic, cpu}. CPU players never use ⚡ power-ups and should be left off leaderboards (Arcade.isCpu).
(function(){
  const W=1080,H=1920,P=new URLSearchParams(location.search);
  const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
  const CPU_NAMES=['Blaze','Nova','Vortex','Echo','Rex','Zippy','Pixel','Ace','Storm','Mochi','Kai','Luna'];
  const FAKE=['NovaKid','StarLily','CosmoJay','LunaBee','RocketRay','PixelMia','AstroLeo','ZaraZoom','MoonMax','GalaxyGus','OrbitOli','CometCat'];
  let cfg,ctx,cv,banners=[],lastReal=-1e9,curPhase=-1;

  // ---------- page setup ----------
  function setup(){
    const css=document.createElement('style');
    css.textContent=`:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}html,body{margin:0;height:100%;background:#0d0a24;overflow:hidden}
body{display:grid;place-items:center;font:16px/1.4 Rubik,system-ui,sans-serif;color:#fff}body.clear{background:transparent}
#wrap{position:relative;aspect-ratio:9/16;height:100vh;max-width:100vw}canvas{display:block;width:100%;height:100%}
.pill{position:absolute;top:1%;font:700 clamp(10px,1.3vh,15px) Rubik,sans-serif;padding:.4em .8em;border-radius:99px;background:#0009;transition:opacity 1s}
#status{right:2%}#status.on{color:#5dffb0}#status.off{color:#ffb35d}#status.hide{opacity:0}
#warm{left:2%;color:#ffd25d;display:none}#warm.show{display:block}
#panel{position:absolute;left:2%;right:2%;bottom:1.2%;display:none;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px;border-radius:14px;background:#120a2ecc;border:1px solid #ffffff22}
#panel.show{display:flex}#panel b{width:100%;text-align:center;font-size:12px;color:#c9b8ff}
#panel button,#panel input{font:700 13px Rubik,sans-serif;color:#fff;background:#2b1a63;border:1px solid #6d4cff;border-radius:10px;padding:8px 10px;min-height:40px}
#panel input{width:9em;background:#0b0628;font-size:16px}#panel button{cursor:pointer}#panel button:hover{background:#3d2690}
#panel button:focus-visible,#panel input:focus-visible{outline:2px solid #5dffb0}#panel button.on{background:#0f7a4f;border-color:#5dffb0}`;
    document.head.appendChild(css);
    if(P.get('bg')==='clear')document.body.classList.add('clear');
    document.body.insertAdjacentHTML('afterbegin',`<div id="wrap"><canvas id="c" width="${W}" height="${H}"></canvas>
<div id="status" class="pill off">Connecting…</div><div id="warm" class="pill">WARM-UP ROUND</div>
<div id="panel"><b>Test mode (press T to hide/show)</b><small id="tstat"></small><input id="tchat" placeholder="chat text" aria-label="Chat text"><button data-t="chat">💬 Send chat</button>
<button data-t="like">❤️ 15 taps</button><button data-t="p1">⚡ 1</button><button data-t="p10">⚡ 10</button><button data-t="p100">⚡ 100</button><button data-t="p1000">⚡ 1000</button>
<button data-t="auto" id="autoBtn">🤖 Fake viewers: off</button></div></div>`);
    cv=document.getElementById('c');ctx=cv.getContext('2d');
  }

  // ---------- drawing helpers ----------
  function txt(t,x,y,size,col,align='center',font='Rubik',weight=800){
    ctx.font=`${weight} ${size}px ${font},Rubik,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.lineWidth=size/5;ctx.strokeStyle='#000b';ctx.lineJoin='round';ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y);
  }
  function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
  function panel(x,y,w,h,col){ctx.fillStyle=col||'#000a';rr(x,y,w,h,26);ctx.fill()}
  function bg(top,bottom){
    if(P.get('bg')==='clear'){ctx.clearRect(0,0,W,H);return}
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  function fit(t,maxW,size){ctx.font=`800 ${size}px Rubik,sans-serif`;while(size>14&&ctx.measureText(t).width>maxW){size-=2;ctx.font=`800 ${size}px Rubik,sans-serif`}return size}
  function title(t,sub){txt(t,W/2,92,fit(t,W-120,64),'#ffd25d','center','Bungee',400);if(sub)txt(sub,W/2,158,34,'#fff','center','Bungee',400)}
  function howto(y=232){panel(50,y-46,W-100,92);const t=cfg.howto||'';txt(t,W/2,y,fit(t,W-140,30),'#fff','center','Rubik',700)}
  // leaderboard of a Map id->score, CPU players left out
  function board(map,names,x,y,w,label,n=5,col='#ffd25d'){
    const list=[...map.entries()].filter(([id])=>!isCpu(id)).sort((a,b)=>b[1]-a[1]).slice(0,n);
    panel(x,y,w,70+Math.max(1,list.length)*48);
    txt(label||'🏆 TOP PLAYERS',x+24,y+36,28,col,'left');
    if(!list.length)txt('Be the first!',x+24,y+90,26,'#ffffffaa','left','Rubik',700);
    list.forEach(([id,sc],i)=>{txt(`${i+1}. ${names.get(id)||id}`,x+24,y+90+i*48,27,i?'#fff':col,'left','Rubik',700);txt(String(Math.round(sc)),x+w-24,y+90+i*48,27,'#5dffb0','right')});
    return list;
  }
  function topOf(map){return[...map.entries()].filter(([id])=>!isCpu(id)).sort((a,b)=>b[1]-a[1])}

  // ---------- overlays the kit draws for every game ----------
  function banner(text,col){banners.push({text,col:col||'#fff',t:3.2});if(banners.length>3)banners.shift()}
  function overlays(dt){
    const by=cfg.bannerY||900;
    for(const b of banners)b.t-=dt;banners=banners.filter(b=>b.t>0);
    banners.forEach((b,i)=>{const y=by+i*72;ctx.globalAlpha=clamp(b.t*2,0,1);panel(60,y-32,W-120,64,'#000c');txt(b.text,W/2,y,fit(b.text,W-160,31),b.col);ctx.globalAlpha=1});
    // ⚡ power-up list: shows 10 seconds out of every 40 (keeps the screen calm). ?legend=always or ?legend=off
    if(cfg.powers&&P.get('legend')!=='off'){
      const lt=(performance.now()/1000)%40,la=P.get('legend')==='always'?1:clamp(Math.min(lt,10-lt)*2,0,1);
      if(la>0){const y=cfg.legendY||1560;ctx.globalAlpha=la;panel(60,y,W-120,230,'#000d');txt('⚡ POWER-UPS',W/2,y+40,32,'#ffd25d');
        ['⚡ 1+','⚡ 10+','⚡ 100+','⚡ 1000+'].forEach((a,i)=>{const [n,d]=cfg.powers[i]||['',''];const yy=y+90+i*36;
          txt(a,100,yy,28,'#ffd25d','left');txt(n,290,yy,28,'#fff','left');txt(d,W-100,yy,fit(d,380,24),'#ffffffcc','right','Rubik',700)});
        ctx.globalAlpha=1}
    }
    document.getElementById('warm').classList.toggle('show',warm());
  }

  // ---------- warm-up CPU players ----------
  // When nobody has played for 45 seconds, CPU characters keep the game moving and a WARM-UP ROUND tag shows.
  // They never use ⚡ power-ups and stop the moment a real viewer plays. ?bots=off turns them off.
  // A game with clean:true has no CPU players (so no tag) and shows the connection status only in the test panel, which opens with T.
  const warm=()=>P.get('bots')!=='off'&&!cfg.clean&&performance.now()-lastReal>45000;
  const isCpu=id=>String(id).startsWith('cpu:');
  let cpuT=0;
  function cpuTick(dt){
    if(!warm())return;cpuT-=dt;if(cpuT>0)return;cpuT=rand(.5,1.3)*(cfg.cpuPace||1);
    const i=Math.floor(rand(0,cfg.cpuCount||6)),u={id:'cpu:'+i,name:CPU_NAMES[i%CPU_NAMES.length],cpu:true};
    if(cfg.cpu)return cfg.cpu(u);
    if(Math.random()<.4&&cfg.chatWords)cfg.onChat&&cfg.onChat(u,typeof cfg.chatWords==='function'?cfg.chatWords(u):pick(cfg.chatWords));
    else cfg.onLike&&cfg.onLike(u,Math.round(rand(2,8)));
  }

  // ---------- live connection: helper first, then TikFinity ----------
  let ws,connected=false,retry=1000,ti=0,hideT;
  const FROM_HELPER=/^(localhost|127\.0\.0\.1)(:|$)/.test(location.host)&&location.protocol==='http:';
  const TARGETS=P.get('ws')?[[P.get('ws'),'Custom']]:FROM_HELPER?[['ws://'+location.host+'/','Helper']]:[['ws://localhost:21214/','Helper'],['ws://localhost:21213/','TikFinity']];
  function showStatus(text,ok){const st=document.getElementById('status');st.textContent=text;const ts=document.getElementById('tstat');if(cfg.clean&&ts)ts.textContent=text;st.className='pill '+(ok?'on':'off');clearTimeout(hideT);if(ok)hideT=setTimeout(()=>st.classList.add('hide'),5000)}
  function connect(){
    const [url,src]=TARGETS[ti];
    try{ws=new WebSocket(url)}catch(e){return later()}
    ws.onopen=()=>{connected=true;retry=1000;if(src!=='Helper')showStatus(src+' connected ✓',true);if(!P.has('test'))document.getElementById('panel').classList.remove('show')};
    ws.onclose=()=>{const was=connected;connected=false;showStatus(TARGETS.length>1?'Start your helper (START.bat) or TikFinity · test mode':src+' not connected',false);if(!was)ti=(ti+1)%TARGETS.length;later()};
    ws.onerror=()=>{};
    ws.onmessage=e=>{try{handle(JSON.parse(e.data))}catch(err){}};
  }
  function later(){setTimeout(connect,retry);retry=Math.min(retry*1.3,4000)}
  function user(d){const id=String(d.uniqueId||d.userId||d.user?.uniqueId||'viewer');return{id,name:String(d.nickname||d.user?.nickname||id).slice(0,16),pic:String(d.profilePictureUrl||d.user?.profilePictureUrl||d.user?.profilePicture?.urls?.[0]||'')}}
  function handle(msg){
    const ev=msg.event,d=msg.data||{};
    if(ev==='status')return showStatus(String(d.text||''),!!d.live);
    if(!/^(chat|like|gift|follow|share)$/.test(ev))return;
    lastReal=performance.now();
    const u=user(d);
    if(ev==='chat')cfg.onChat&&cfg.onChat(u,String(d.comment||''));
    else if(ev==='like')cfg.onLike&&cfg.onLike(u,clamp(Number(d.likeCount)||1,1,100));
    else if(ev==='follow'||ev==='share')cfg.onJoin&&cfg.onJoin(u,ev);
    else if(ev==='gift'){
      if(d.giftType===1&&!d.repeatEnd)return;
      const coins=Number(d.diamondCount??d.extendedGiftInfo?.diamond_count??d.gift?.diamond_count)||1;
      const total=coins*clamp(Number(d.repeatCount)||1,1,999);
      const tier=total>=1000?3:total>=100?2:total>=10?1:0;
      sfx(tier>=2?'big':'power');
      cfg.onPower&&cfg.onPower(u,total,tier,{name:String(d.giftName||'').slice(0,24),count:clamp(Number(d.repeatCount)||1,1,999),pic:String(d.giftPictureUrl||d.extendedGiftInfo?.image?.url_list?.[0]||'')});
    }
  }

  // ---------- test panel ----------
  let auto=false,autoT=0;
  function fake(){const n=pick(FAKE);return{uniqueId:n.toLowerCase(),nickname:n}}
  function testSetup(){
    const panelEl=document.getElementById('panel'),inp=document.getElementById('tchat');
    const words=()=>typeof cfg.chatWords==='function'?cfg.chatWords({id:'test'}):pick(cfg.chatWords||['hi']);
    const act={chat:()=>{handle({event:'chat',data:{...fake(),comment:inp.value||words()}})},
      like:()=>handle({event:'like',data:{...fake(),likeCount:15}}),
      p1:()=>handle({event:'gift',data:{...fake(),diamondCount:1,repeatCount:3,repeatEnd:true,giftType:1}}),
      p10:()=>handle({event:'gift',data:{...fake(),diamondCount:10,repeatCount:1,giftType:2}}),
      p100:()=>handle({event:'gift',data:{...fake(),diamondCount:100,repeatCount:1,giftType:2}}),
      p1000:()=>handle({event:'gift',data:{...fake(),diamondCount:1000,repeatCount:1,giftType:2}})};
    panelEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.t==='auto'){auto=!auto;b.textContent='🤖 Fake viewers: '+(auto?'on':'off');b.classList.toggle('on',auto)}else act[b.dataset.t]()});
    inp.addEventListener('keydown',e=>{if(document.activeElement!==inp)return;if(e.key==='Enter'){act.chat();inp.value=''}e.stopPropagation()});
    addEventListener('keydown',e=>{if(e.key==='t'||e.key==='T')panelEl.classList.toggle('show')});
    if(P.get('test')!=='0')setTimeout(()=>{if((!connected&&!window.CLOUD_MODE&&!cfg.clean)||P.has('test'))panelEl.classList.add('show')},2500);
    return dt=>{if(!auto)return;autoT-=dt;if(autoT>0)return;autoT=rand(.2,.7);const r=Math.random();
      if(r<.45)handle({event:'chat',data:{...fake(),comment:words()}});else if(r<.93)act.like();else if(r<.98)act.p1();else act.p10()};
  }

  // ---------- sound ----------
  const sfx=n=>window.SFX&&SFX.play(n);
  function phase(n){if(n!==curPhase){curPhase=n;window.SFX&&SFX.phase(n)}}

  // ---------- start ----------
  function start(c){
    cfg=c;setup();if(c.clean)document.getElementById('status').style.display='none';const autoTick=testSetup();
    cfg.reset&&cfg.reset();
    connect();window.SFX&&SFX.music(cfg.music||'battle');
    let last=performance.now();
    function loop(now){
      const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
      try{autoTick(dt);cpuTick(dt);cfg.update&&cfg.update(dt);
        ctx.save();cfg.draw&&cfg.draw(ctx);ctx.restore();overlays(dt);}
      catch(e){console.error(e);ctx.restore()}
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  window.Arcade={W,H,P,rand,clamp,pick,start,txt,rr,panel,bg,fit,title,howto,board,topOf,banner,sfx,phase,isCpu,warm,get ctx(){return ctx}};
})();
