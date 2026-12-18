// Phone / cloud mode.
// When a TikTok username and a free Euler Stream key are saved on this device (see /phone/),
// every game reads your LIVE straight from the cloud, so no PC helper or TikFinity is needed.
// It works by standing in for the localhost connection the games already use, and turns the
// cloud events into the same {event, data} messages the helper sends.
(function(){
  const P=new URLSearchParams(location.search);
  let key='',user='';
  try{key=localStorage.getItem('cloud_key')||'';user=localStorage.getItem('cloud_user')||''}catch(e){}
  key=(P.get('key')||key).trim();user=(P.get('user')||user).trim().replace(/^@/,'');
  if(P.get('cloud')==='off'||!key||!user)return;
  window.CLOUD_MODE={user};

  const Native=window.WebSocket;
  let waitUntil=0,lastNote='',opened=0;
  const NOTES={4005:'Your LIVE ended',4400:'Check your username and key on the phone setup page',4401:'Your Euler key was not accepted, check the phone setup page',
    4403:'This key cannot read that LIVE',4404:'@'+user+' is not LIVE yet · waiting…',4429:'Too many connections open, close other game tabs'};
  function note(text){lastNote=text;setTimeout(()=>{const st=document.getElementById('status');if(st&&lastNote){st.textContent=lastNote;st.classList.remove('hide')}},30)}

  const pend=new Map();
  function who(d){const u=d.user||{};return{uniqueId:String(u.uniqueId||u.displayId||u.userId||d.uniqueId||'viewer'),nickname:String(u.nickname||d.nickname||u.uniqueId||'viewer')}}
  function convert(m,out){
    const t=String(m.type||''),d=m.data||m;
    if(/chat/i.test(t)){const c=d.comment??d.content;if(typeof c==='string'&&c)out({event:'chat',data:{...who(d),comment:c}})}
    else if(/like/i.test(t))out({event:'like',data:{...who(d),likeCount:Number(d.likeCount||d.count)||1}});
    else if(/gift/i.test(t)){
      const g=d.giftDetails||d.gift||{},u=who(d),coins=Number(g.diamondCount??g.diamond_count??d.diamondCount)||1,
        type=Number(g.giftType??g.type??d.giftType),cnt=Number(d.repeatCount??d.comboCount)||1,end=d.repeatEnd===true||d.repeatEnd===1||d.repeatEnd==='1';
      const k=u.uniqueId+':'+(d.giftId||g.id||coins),send=n=>out({event:'gift',data:{...u,diamondCount:coins,repeatCount:n,repeatEnd:true,giftType:2}});
      if(type===1&&!end){const p=pend.get(k);if(p)clearTimeout(p.t);pend.set(k,{n:cnt,t:setTimeout(()=>{pend.delete(k);send(cnt)},3000)})}
      else{const p=pend.get(k);if(p){clearTimeout(p.t);pend.delete(k)}send(cnt)}
    }
    else if(/social|follow|share/i.test(t)){
      const s=JSON.stringify(d.common?.displayText||d.displayType||d.action||t).toLowerCase();
      out({event:/share/.test(s)||d.action===3?'share':'follow',data:who(d)});
    }
  }

  function Cloud(){
    const self=this;this.readyState=0;this.onopen=this.onclose=this.onmessage=this.onerror=null;
    const fire=(name,ev)=>{try{self[name]&&self[name](ev)}catch(e){console.error(e)}};
    const emit=o=>fire('onmessage',{data:JSON.stringify(o)});
    const now=Date.now();
    if(now<waitUntil){setTimeout(()=>{self.readyState=3;fire('onclose',{code:1006});note(lastNote)},Math.min(waitUntil-now,4000));return}
    let r;
    try{r=new Native('wss://ws.eulerstream.com/?uniqueId='+encodeURIComponent(user)+'&apiKey='+encodeURIComponent(key)+'&schemaVersion=v2')}
    catch(e){setTimeout(()=>{self.readyState=3;fire('onclose',{code:1006})},0);return}
    this._r=r;
    r.onopen=()=>{self.readyState=1;opened=Date.now();fire('onopen',{});lastNote='';emit({event:'status',data:{text:'Connected to @'+user+' ✓',live:true}})};
    r.onmessage=e=>{if(typeof e.data!=='string')return;let f;try{f=JSON.parse(e.data)}catch(_){return}
      const list=Array.isArray(f.messages)?f.messages:Array.isArray(f)?f:[f];list.forEach(m=>convert(m,emit))};
    r.onerror=()=>{};
    r.onclose=e=>{self.readyState=3;const c=e.code;
      // fatal setup problems: stop asking the cloud until the page reloads; offline: check again in 30s
      if(c===4400||c===4401||c===4403)waitUntil=Infinity;else if(c===4404||c===4005)waitUntil=Date.now()+30000;else if(c===4429)waitUntil=Date.now()+60000;
      else waitUntil=Date.now()+(Date.now()-opened<10000?8000:2000);
      fire('onclose',{code:c});note(NOTES[c]||'Reconnecting to @'+user+'…')};
  }
  Cloud.prototype.send=function(){};
  Cloud.prototype.close=function(){try{this._r&&this._r.close()}catch(e){}};
  const isLocal=u=>/^wss?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(String(u));
  function Patched(url,proto){
    if(!isLocal(url))return proto?new Native(url,proto):new Native(url);
    // games try the helper and TikFinity in turn; only one cloud connection is needed
    return new Cloud();
  }
  Patched.prototype=Native.prototype;['CONNECTING','OPEN','CLOSING','CLOSED'].forEach((k,i)=>Patched[k]=i);
  window.WebSocket=Patched;
})();
