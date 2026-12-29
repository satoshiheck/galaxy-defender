// Stream Arcade sound: original music and sound effects made in code (no recordings, no copyrighted audio).
// Use: SFX.music('space'|'battle'|'menu'), SFX.phase(0|1|2), SFX.stopMusic(), SFX.play('shoot'|'boom'|'big'|'power'|'join'|'win'|'lose'|'click'|'tick'|'freeze')
// Link options: ?vol=0-100  ?music=off  ?sfx=off  ?icon=gift|bolt     Key S = mute / unmute, Key G = ⚡ or 🎁 icons
(function(){
  const P=new URLSearchParams(location.search);
  let ctx=null,master,musicGain,sfxGain,noiseBuf,muted=false;
  try{muted=localStorage.getItem('arcadeMuted')==='1'}catch(e){}
  const VOL=Math.max(0,Math.min(100,Number(P.get('vol')??70)))/100;
  const MUSIC_ON=P.get('music')!=='off',SFX_ON=P.get('sfx')!=='off';

  function init(){
    if(ctx)return true;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();
    master=ctx.createGain();master.gain.value=muted?0:VOL;master.connect(ctx.destination);
    musicGain=ctx.createGain();musicGain.gain.value=.22;musicGain.connect(master);
    sfxGain=ctx.createGain();sfxGain.gain.value=.5;sfxGain.connect(master);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    return true;
  }
  function wake(){if(init()&&ctx.state==='suspended')ctx.resume().catch(()=>{})}
  // browsers may block sound until a click: try now, on any click/key, and every 2 seconds
  for(const ev of ['pointerdown','keydown','touchstart'])addEventListener(ev,wake,{capture:true});
  setInterval(wake,2000);wake();

  // ---------- building blocks ----------
  function tone(freq,t,dur,type,vol,out,slideTo){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);
  }
  function noise(t,dur,vol,out,hp,lp){
    const s=ctx.createBufferSource();s.buffer=noiseBuf;
    const f=ctx.createBiquadFilter();f.type=hp?'highpass':'lowpass';f.frequency.value=hp||lp||1000;
    const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.05);
  }
  const N=n=>440*Math.pow(2,(n-69)/12); // midi note to Hz

  // ---------- sound effects ----------
  const last={};
  const LIMIT={shoot:.07,boom:.06,tick:.05,join:.08};
  const FX={
    shoot:t=>tone(rand(900,1300),t,.08,'square',.05,sfxGain,300),
    boom:t=>{noise(t,.35,.35,sfxGain,0,900);tone(120,t,.3,'sine',.3,sfxGain,40)},
    big:t=>{noise(t,1.1,.6,sfxGain,0,600);tone(90,t,1,'sine',.5,sfxGain,25);tone(N(48),t,.8,'sawtooth',.08,sfxGain,N(36))},
    power:t=>[0,4,7,12].forEach((n,i)=>tone(N(72+n),t+i*.06,.25,'triangle',.18,sfxGain)),
    freeze:t=>[24,19,16,12].forEach((n,i)=>tone(N(72+n),t+i*.05,.35,'sine',.14,sfxGain)),
    join:t=>{tone(N(79),t,.1,'square',.06,sfxGain);tone(N(84),t+.07,.14,'square',.06,sfxGain)},
    click:t=>tone(N(84),t,.06,'triangle',.15,sfxGain),
    tick:t=>tone(N(96),t,.04,'square',.05,sfxGain),
    win:t=>[0,4,7,12,16,19,24].forEach((n,i)=>tone(N(67+n),t+i*.09,.4,'square',.09,sfxGain)),
    lose:t=>[7,4,0,-5].forEach((n,i)=>tone(N(60+n),t+i*.18,.45,'triangle',.18,sfxGain)),
  };
  function rand(a,b){return a+Math.random()*(b-a)}
  function play(name){
    if(!SFX_ON||!FX[name])return;wake();if(!ctx||ctx.state!=='running')return;
    const now=ctx.currentTime;if(LIMIT[name]&&now-(last[name]||0)<LIMIT[name])return;last[name]=now;
    FX[name](now);
  }

  // ---------- music: original phonk-style loops, 3 intensity phases ----------
  // phase 0 = calm (filtered, light drums), 1 = hype (full beat), 2 = intense (fast hats, double cowbell, distorted 808)
  const STYLES={
    space:{bpm:130,key:50,bass:[0,0,-2,-4], riff:[0,null,3,null,7,null,5,3, 0,null,-2,null,0,null,null,null, 0,null,3,null,7,null,10,7, 5,null,3,null,2,null,null,null]},
    battle:{bpm:145,key:52,bass:[0,-4,-2,-5],riff:[0,0,null,3,null,0,7,null, 5,null,3,null,0,null,-2,null, 0,0,null,3,null,0,10,null, 8,null,7,null,5,null,3,null]},
    menu:{bpm:120,key:48,bass:[0,-3,-5,-2],riff:[7,null,5,null,3,null,0,null, 3,null,null,null,null,null,null,null, 7,null,10,null,7,null,5,null, 3,null,null,null,0,null,null,null],fixedPhase:1},
  };
  let song=null,step=0,nextT=0,timer=null,phase=0,shaper=null,filt=null;
  function curve(k){const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=(1+k)*x/(1+k*Math.abs(x))}return c}
  function chain(){
    if(filt)return;
    filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=1800;filt.connect(musicGain);
    shaper=ctx.createWaveShaper();shaper.curve=curve(4);
    const g=ctx.createGain();g.gain.value=.6;shaper.connect(g);g.connect(filt);
  }
  function music(style){
    if(!MUSIC_ON)return;
    song=STYLES[style]||STYLES.menu;step=0;
    if(!timer)timer=setInterval(schedule,40);
  }
  function setPhase(n){phase=Math.max(0,Math.min(2,n|0));const ph=song&&song.fixedPhase!=null?song.fixedPhase:phase;if(filt&&ctx)filt.frequency.setTargetAtTime(ph===0?900:ph===1?3500:9000,ctx.currentTime,.4)}
  function stopMusic(){song=null;clearInterval(timer);timer=null}
  function cowbell(f,t,vol,out){ // two detuned squares through a band filter
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*1.6;bp.Q.value=3;
    const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);
    for(const m of [1,1.48]){const o=ctx.createOscillator();o.type='square';o.frequency.value=f*m;o.connect(bp);o.start(t);o.stop(t+.3)}
    bp.connect(g);g.connect(out);
  }
  function b808(f,t,dur,vol,out,slide){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';
    o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.04);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur*.9);
    g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(.0001,t+dur*.7,dur*.15);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.2);
  }
  function schedule(){
    if(!song||!ctx||ctx.state!=='running')return;
    chain();
    const ph=song.fixedPhase??(song.calmOnly?0:phase),s16=60/song.bpm/4; // sixteenth note
    if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
    while(nextT<ctx.currentTime+.2){
      const i=step%16,bar=Math.floor(step/16),t=nextT,root=song.key+song.bass[bar%4];
      const out=ph===2?shaper:filt;
      // 808 bass on the beat pattern, slide into the next bar in hype/intense
      if(i===0||i===10||(ph>0&&i===7))b808(N(root-12),t,s16*(i===0?6:3),ph===0?.45:.6,out,(ph>0&&i===10&&bar%2)?N(root-10):0);
      // kick
      if(ph>0&&(i===0||i===10))tone(160,t,.16,'sine',.55,filt,40);
      // clap / snare on 2 and 4
      if(ph>0&&(i===4||i===12)){noise(t,.16,.35,filt,1200);noise(t+.012,.1,.2,filt,2500)}
      // hats: 8ths when calm, 16ths hype, rolls when intense
      if(i%2===0||ph>0)noise(t,.03,ph===0?.05:.09,filt,8000);
      if(ph===2&&(i===14||i===15)){noise(t+s16/3,.02,.07,filt,9000);noise(t+2*s16/3,.02,.07,filt,9000)}
      // cowbell riff (2 bars long), octave doubled when intense
      const r=song.riff[(step%32)];
      if(r!==null&&r!==undefined&&(ph>0||i%4===0)){cowbell(N(song.key+12+r),t,ph===0?.08:.13,filt);if(ph===2)cowbell(N(song.key+24+r),t,.06,filt)}
      // soft pad note on calm
      if(ph===0&&i===0)tone(N(root+12),t,s16*14,'triangle',.05,filt);
      nextT+=s16;step++;
    }
  }

  // ---------- mute control ----------
  function setMuted(m){muted=m;try{localStorage.setItem('arcadeMuted',m?'1':'0')}catch(e){}
    if(master)master.gain.value=m?0:VOL;if(btn)btn.textContent=m?'🔇':'🔊'}
  addEventListener('keydown',e=>{if(e.key==='s'||e.key==='S')setMuted(!muted)});
  // ---------- power-up icon: ⚡ (default) or 🎁 ----------
  let gift=P.get('icon')?P.get('icon')==='gift':false;
  if(!P.get('icon'))try{gift=localStorage.getItem('arcadeIcon')==='gift'}catch(e){}
  const swap=t=>gift&&typeof t==='string'&&t.indexOf('⚡')>=0?t.split('⚡').join('🎁'):t;
  const C2=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
  if(C2)for(const f of ['fillText','strokeText','measureText']){const o=C2[f];C2[f]=function(t,...a){return o.call(this,swap(t),...a)}}
  function setIcon(g){gift=g;try{localStorage.setItem('arcadeIcon',g?'gift':'bolt')}catch(e){}if(ibtn)ibtn.textContent=g?'🎁':'⚡'}
  addEventListener('storage',e=>{if(e.key==='arcadeIcon')setIcon(e.newValue==='gift');if(e.key==='arcadeMuted')setMuted(e.newValue==='1')});
  addEventListener('keydown',e=>{if(e.key==='g'||e.key==='G')setIcon(!gift)});

  // ---------- buttons (show when the mouse moves) + start-music hint ----------
  let btn=null,ibtn=null,hint=null;
  addEventListener('DOMContentLoaded',()=>{
    const css='position:fixed;bottom:10px;z-index:9;font-size:20px;width:44px;height:44px;border-radius:50%;border:1px solid #fff4;background:#000a;color:#fff;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .3s';
    btn=document.createElement('button');btn.textContent=muted?'🔇':'🔊';btn.title='Sound on/off (S)';btn.style.cssText=css+';left:10px';btn.onclick=()=>setMuted(!muted);
    ibtn=document.createElement('button');ibtn.textContent=gift?'🎁':'⚡';ibtn.title='Power-up icon: ⚡ or 🎁 (G)';ibtn.style.cssText=css+';left:62px';ibtn.onclick=()=>setIcon(!gift);
    const show=()=>{for(const b of [btn,ibtn]){b.style.opacity=1;b.style.pointerEvents='auto';clearTimeout(b.t);b.t=setTimeout(()=>{b.style.opacity=0;b.style.pointerEvents='none'},3000)}};
    addEventListener('mousemove',show);addEventListener('touchstart',show,{passive:true});
    document.body.appendChild(btn);document.body.appendChild(ibtn);
    if(MUSIC_ON){hint=document.createElement('div');hint.textContent='🎵 Click once to start the music';
      hint.style.cssText='position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:9;font:800 16px Rubik,system-ui,sans-serif;color:#fff;background:#000c;border:1px solid #ffd25d88;border-radius:99px;padding:10px 18px;display:none;pointer-events:none;white-space:nowrap';
      document.body.appendChild(hint);
      setInterval(()=>{const stuck=!muted&&song&&(!ctx||ctx.state!=='running');hint.style.display=stuck?'block':'none'},1000)}
  });

  window.SFX={out:()=>init()?{ctx,out:sfxGain,noise:noiseBuf}:null,play,music,stopMusic,setMuted,setIcon,phase:setPhase};
})();
