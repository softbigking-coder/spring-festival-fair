'use strict';
const fairSound=(()=>{
 const buttons=[...document.querySelectorAll('.soundToggle')];
 const key='changan-muted';
 let muted=false,ctx,gain,decoded,nextHit=0;
 try{muted=localStorage.getItem(key)==='1'}catch{}
 const bytes=window.offlineFair?.bounce
   ?Promise.resolve(Uint8Array.from(atob(window.offlineFair.bounce),c=>c.charCodeAt(0)).buffer)
   :fetch('assets/bounce.wav?v=3').then(r=>{if(r.ok)return r.arrayBuffer()}).catch(()=>null);
 function unlock(){
   if(muted||document.hidden)return;
   if(!ctx){
     const Context=window.AudioContext||window.webkitAudioContext;
     if(!Context)return;
     try{
       ctx=new Context({latencyHint:'interactive'});
       gain=ctx.createGain();gain.gain.value=.73;gain.connect(ctx.destination);
       decoded=bytes.then(data=>data&&ctx.decodeAudioData(data)).catch(()=>null)
     }catch{return}
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function merge(level,combo){
   if(muted||document.hidden||!ctx||!decoded)return;
   const created=performance.now();
   decoded.then(buffer=>{
     if(!buffer||muted||document.hidden||performance.now()-created>350)return;
     const sound=ctx.createBufferSource(),volume=ctx.createGain();
     const at=Math.max(ctx.currentTime,Math.min(nextHit,ctx.currentTime+.15));
     nextHit=at+.055;
     sound.buffer=buffer;
     sound.playbackRate.value=2**((2.5-level*.75+Math.min(5,combo-1)*1.25)/12);
     volume.gain.value=at>ctx.currentTime+.01 ? .52 : .82;
     sound.connect(volume);volume.connect(gain);sound.start(at)
   })
 }
 function refreshSound(){
   const off=muted||document.hidden;
   if(gain)gain.gain.setTargetAtTime(off?0:.73,ctx.currentTime,.009);
   buttons.forEach(b=>{
     b.title=muted?'开启声音':'静音';
     b.setAttribute('aria-pressed',String(!muted));
     b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M15.5 8.5a5 5 0 0 1 0 7M18 5a9.4 9.4 0 0 1 0 14')+'"/></svg>'
   })
 }
 function setMuted(value){
   muted=value;
   try{localStorage.setItem(key,muted?'1':'0')}catch{}
   unlock();refreshSound()
 }
 buttons.forEach(b=>b.onclick=()=>setMuted(!muted));
 for(const name of ['pointerdown','pointerup','keydown','click'])document.addEventListener(name,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',refreshSound);
 refreshSound();
 return {merge}
})();
