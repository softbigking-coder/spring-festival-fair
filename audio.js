'use strict';
const fairSound=(()=>{
 const buttons=[...document.querySelectorAll('.soundToggle')];
 // Start each new visit with sound enabled. Mute lasts for this page only.
 let muted=false,ctx,gain,decoded,nextHit=0;
 const bytes=window.offlineFair?.bounce
   ?Promise.resolve(Uint8Array.from(atob(window.offlineFair.bounce),c=>c.charCodeAt(0)).buffer)
   :fetch('assets/bounce.wav?v=3').then(r=>{if(r.ok)return r.arrayBuffer()}).catch(()=>null);
 const music=document.getElementById('fairMusic'),musicLevel=.56;
 const mobileMusic=!window.offlineFair&&(matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<=600);
 let musicGain,blocked=false;
 music.volume=musicLevel;
 music.autoplay=!document.hidden;
 music.src=mobileMusic?'assets/music-mobile.mp3?v=7':music.dataset.src;

 // Keep native playback available before Web Audio has permission to run.
 function playMusic(){
   if(muted||document.hidden||!music.paused||music.error)return;
   music.play()?.catch(error=>{
     if(error.name==='NotAllowedError'&&music.paused&&!muted&&!document.hidden){
       blocked=true;showState();retryInWeChat()
     }
   })
 }
 music.addEventListener('playing',()=>{
   if(muted||document.hidden){music.pause();return}
   if(blocked){blocked=false;showState()}
 });
 // Some WeChat versions expose the bridge before this script executes.
 let bridgeTried=false;
 function retryInWeChat(){
   const bridge=window.WeixinJSBridge;
   if(bridgeTried||!bridge||typeof bridge.invoke!=='function'||muted||document.hidden||!music.paused)return;
   bridgeTried=true;
   try{bridge.invoke('getNetworkType',{},()=>playMusic())}catch{}
 }
 function connectMusic(){
   if(musicGain||ctx.state!=='running')return;
   try{
     const bus=ctx.createGain();bus.gain.value=musicLevel;bus.connect(ctx.destination);
     ctx.createMediaElementSource(music).connect(bus);
     musicGain=bus;music.volume=1
   }catch{} // Native player remains available if routing is unsupported.
 }
 function unlock(event){
   if(muted||document.hidden||event?.target?.closest?.('.soundToggle'))return;
   playMusic();
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!ctx&&Context){
     try{
       ctx=new Context({latencyHint:'interactive'});
       gain=ctx.createGain();gain.gain.value=.73;gain.connect(ctx.destination);
       decoded=bytes.then(data=>data&&ctx.decodeAudioData(data)).catch(()=>null);
       ctx.addEventListener('statechange',connectMusic);
       connectMusic()
     }catch{return}
   }
   if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function softenMusic(at){
   if(!musicGain||music.paused)return;
   const g=musicGain.gain;
   g.cancelScheduledValues(ctx.currentTime);
   g.setTargetAtTime(.34,ctx.currentTime,.022);
   g.setTargetAtTime(musicLevel,at+.22,.14)
 }
 function merge(level,combo){
   if(muted||document.hidden||!ctx||!decoded)return;
   const created=performance.now();
   decoded.then(buffer=>{
     if(!buffer||muted||document.hidden||performance.now()-created>350)return;
     const sound=ctx.createBufferSource(),volume=ctx.createGain();
     const at=Math.max(ctx.currentTime,Math.min(nextHit,ctx.currentTime+.15));
     nextHit=at+.055;softenMusic(at);
     sound.buffer=buffer;
     sound.playbackRate.value=2**((2.5-level*.75+Math.min(5,combo-1)*1.25)/12);
     volume.gain.value=at>ctx.currentTime+.01 ? .52 : .82;
     sound.connect(volume);volume.connect(gain);sound.start(at)
   })
 }
 function showState(){
   const icon=muted?'M16 9l6 6m0-6-6 6':blocked?'M16 8l6 4-6 4Z':'M15.5 8.5a5 5 0 0 1 0 7M18 5a9.4 9.4 0 0 1 0 14';
   buttons.forEach(b=>{
     b.title=muted?'开启声音':blocked?'播放音乐':'静音';
     b.setAttribute('aria-label',b.title);
     b.setAttribute('aria-pressed',String(!muted&&!blocked));
     b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+icon+'"/></svg>'
   })
 }
 function refreshSound(){
   const off=muted||document.hidden;
   if(gain)gain.gain.setTargetAtTime(off?0:.73,ctx.currentTime,.009);
   music.autoplay=!off;
   if(off)music.pause();else playMusic();
   showState()
 }
 buttons.forEach(b=>b.onclick=()=>{
   muted=!(muted||blocked);blocked=false;
   refreshSound();
   if(!muted)unlock()
 });
 for(const name of ['pointerdown','pointerup','touchstart','touchend','keydown','click'])document.addEventListener(name,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',refreshSound);
 document.addEventListener('WeixinJSBridgeReady',()=>{playMusic();retryInWeChat()},{once:true});
 window.addEventListener('pagehide',()=>music.pause());
 window.addEventListener('pageshow',event=>{if(event.persisted)refreshSound()});
 return {merge,start:refreshSound,playMusic}
})();
