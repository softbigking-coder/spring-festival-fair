'use strict';
// The fallback animation is rendered from the same Blender transforms as the interactive view.
const still=$('#still'), enterEarly=$('#enterEarly'), sceneState=$('#sceneState');
const filmStage=$('#filmStage'),film=$('#fairFilm');
let filmTimer,filmStarted=false;
still.onerror=()=>{still.onerror=null;still.src='assets/fair-preview.jpg'};
function playFilm(){
 if(in3D||!entered||!playing||document.hidden||sheet.open)return;
 if(!filmStarted){
   film.muted=true;film.defaultMuted=true;film.playsInline=true;
   film.src=film.dataset.film;filmStarted=true
 }
 if(film.paused&&!film.error)film.play()?.catch(()=>{})
}
function syncFilm(){
 if(!playing||document.hidden||sheet.open||in3D)film.pause();
 else if(filmStarted||!loading3d)playFilm()
}
function endFilm(){
 clearTimeout(filmTimer);
 if(!filmStarted)return;
 film.pause();film.removeAttribute('src');film.load();filmStarted=false;
 film.classList.remove('show')
}
film.addEventListener('playing',()=>{if(!in3D)film.classList.add('show')});
film.addEventListener('error',()=>{
 film.classList.remove('show');
 if(!in3D)filmStarted=false
});
document.addEventListener('visibilitychange',syncFilm);
document.addEventListener('WeixinJSBridgeReady',syncFilm);
for(const name of ['pointerup','click','touchend'])document.addEventListener(name,()=>{
 if(!in3D&&entered&&film.paused&&(!loading3d||filmStarted))playFilm()
},{passive:true});
sheet.addEventListener('close',syncFilm);
const lightMode=new URLSearchParams(location.search).get('lite')==='1';
const wechat=/MicroMessenger/i.test(navigator.userAgent);
const lightSpots=[[464,569,61,54],[578,562,57,58],[439,657,68,53],[417,770,83,67],[816,573,64,60],[880,651,73,60],[890,771,84,64],[732,800,99,66],[660,477,130,65]];
let oldTransform='',flatScale=1,flatX=0,flatY=0,entered=false,loading3d=false,step3d=0,entryTimer;
function placePreview(){
 const portrait=width<height;
 flatScale=portrait?Math.min(width/578,height/1060):Math.max(height/990,Math.min(width/1320,height/822));
 const offset=clamp(view.a/31,-1,1)*Math.max(0,Math.min(164*flatScale,(1320*flatScale-width)/2));
 flatX=width/2-660*flatScale-offset;
 flatY=height*.51-630*flatScale;
 const transform='translate3d('+flatX+'px,'+flatY+'px,0) scale('+flatScale+')';
 if(transform!==oldTransform){filmStage.style.transform=transform;oldTransform=transform}
}
function hitPreview(x,y){
 const u=(x-flatX)/flatScale,v=(y-flatY)/flatScale;
 let closest=0,best=1.22;
 lightSpots.forEach(([px,py,rx,ry],i)=>{
   const dist=((u-px)/rx)**2+((v-py)/ry)**2;
   if(dist<best){closest=i+1;best=dist}
 });
 return closest
}
function enter(){
 if(entered)return;
 entered=ready=true;clearTimeout(entryTimer);clearTimeout(window.fairWait);
 document.body.classList.add('ready');
 fairSound.playMusic();
 if(!in3D){
   sceneState.hidden=false;
   if(loading3d&&step3d>=79)filmTimer=setTimeout(playFilm,900);
   else playFilm()
 }
 requestAnimationFrame(loop)
}
function progress3D(value,msg){
 step3d=Math.max(step3d,Math.round(value));
 if(!entered)fairStep(step3d,msg);
 sceneState.style.setProperty('--done',step3d+'%');
 sceneState.textContent='3D 加载中 '+step3d+'%'
}
function lightView(label){
 in3D=false;
 document.body.classList.remove('in3d');
 placePreview();
 sceneState.disabled=false;sceneState.textContent=label;
 sceneState.hidden=false;
 enter();playFilm()
}
function nextPaint(){return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))}
function loadThree(){
 if(window.THREE)return Promise.resolve(window.THREE);
 return new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   let settled=false;
   function done(error){
     if(settled)return;
     settled=true;clearTimeout(timer);s.remove();
     if(error||!window.THREE)reject(Error('3D script unavailable'));
     else resolve(window.THREE)
   }
   const timer=setTimeout(()=>done(true),16000);
   s.async=true;s.src='assets/three160.min.js';s.onload=()=>done(false);s.onerror=()=>done(true);
   document.head.appendChild(s)
 })
}
function readScene(name,onProgress,attempt=0){
 if(window.offlineFair){
   const raw=atob(window.offlineFair[name]),bytes=new Uint8Array(raw.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
   onProgress(1);return Promise.resolve(bytes)
 }
 return new Promise((resolve,reject)=>{
   const req=new XMLHttpRequest();
   req.open('GET','assets/'+name+'.bin?v='+(name==='actors'?8:2)+(attempt?'&retry='+attempt:''));
   req.responseType='arraybuffer';
   const size={fair:590463,dance:928804,actors:735472}[name];
   // A progressing transfer can outlive a slow network. Only retry a stalled one.
   let timer;
   const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>req.abort(),18000)};
   req.onloadend=()=>clearTimeout(timer);
   req.onprogress=e=>{
     watch();onProgress(Math.min(1,e.loaded/(e.lengthComputable&&e.total?e.total:size)))
   };
   req.onerror=req.ontimeout=req.onabort=()=>reject(Error(name+' not reachable'));
   req.onload=()=>{
     if(req.status<200||req.status>=300||!req.response)return reject(Error(name+' HTTP '+req.status));
     onProgress(1);resolve(new Uint8Array(req.response))
   };
   watch();req.send()
 })
}
async function unpack(name,onProgress=()=>{}){
 const expected=name==='fair'?1356842:1366560;
 for(let attempt=0;attempt<2;attempt++){
   try{
     const bytes=await readScene(name,onProgress,attempt);
     const out=bytes[0]===31&&bytes[1]===139?window.fairInflate(bytes):bytes;
     if(out.byteLength!==expected)throw Error(name+' data incomplete');
     return out.byteOffset===0&&out.buffer.byteLength===expected?out.buffer:out.slice().buffer
   }catch(e){
     if(attempt||navigator.onLine===false)throw e;
     await new Promise(resolve=>setTimeout(resolve,350))
   }
 }
}
async function animationData(report){
 try{return {buf:await unpack('actors',report),packed:true}}
 catch(e){
   if(window.offlineFair||navigator.onLine===false)throw e;
   return {buf:await unpack('dance',report),packed:false}
 }
}
function createContext(options){
 const modern=canvas.getContext('webgl2',options);
 if(modern)return modern;
 const legacy=canvas.getContext('webgl',options);
 if(legacy&&legacy.getParameter(legacy.MAX_VERTEX_TEXTURE_IMAGE_UNITS)>0&&
   ['OES_texture_float','WEBGL_depth_texture','OES_element_index_uint','OES_standard_derivatives'].every(ext=>legacy.getExtension(ext)))return legacy;
 throw Error('WebGL unavailable')
}
let restoreByReload=false,loadAttempt=0;
function lost3D(){
 restoreByReload=true;lightView('重试 3D')
}
async function start3D(){
 if(loading3d||in3D)return;
 const task=++loadAttempt;
 loading3d=true;step3d=0;sceneState.disabled=true;
 progress3D(24,'点亮街灯');
 try{
   const options={alpha:true,antialias:true,powerPreference:'high-performance'};
   if(!window.WebGL2RenderingContext&&!window.WebGLRenderingContext)throw Error('WebGL unavailable');
   await nextPaint();
   const gl=createContext(options);
   let engineReady=false,download=0,poses=0;
   function report(){
     if(!loading3d||task!==loadAttempt)return;
     const stage=!engineReady?'点亮街灯':download<1?'装点摊位':'迎接游人';
     progress3D(24+(engineReady?12:0)+download*19+poses*23,stage)
   }
   const [engine,buf,data]=await Promise.all([
     loadThree().then(lib=>{engineReady=true;report();return lib}),
     unpack('fair',p=>{download=Math.max(download,p);report()}),
     animationData(p=>{poses=Math.max(poses,p);report()})
   ]);
   T=engine;
   progress3D(79,'搭起戏台');
   await nextPaint();
   if(gl.isContextLost())throw Error('WebGL context lost');
   restoreByReload=true;
   renderer=new T.WebGLRenderer({...options,canvas,context:gl});
   renderer.debug.onShaderError=()=>{throw Error('Shader not supported')};
   scene=new T.Scene();camera=new T.PerspectiveCamera(30,1,4,75);camera.up.set(0,0,1);
   resize();await build(buf);
   progress3D(96,'舞狮登场');
   motion(data.buf,data.packed);
   await nextPaint();
   clock=filmStarted&&film.currentTime?film.currentTime:0;
   aim();drawWorld();
   if(gl.isContextLost())throw Error('WebGL context lost');
   await nextPaint();
   if(gl.isContextLost())throw Error('WebGL context lost');
   in3D=true;endFilm();
   document.body.classList.add('in3d');
   progress3D(100,'庙会开场');
   sceneState.hidden=true;clearTimeout(entryTimer);
   if(!entered)setTimeout(enter,160)
 }catch(e){
   console.warn('使用动画版',e);
   lightView('重试 3D')
 }finally{loading3d=false}
}
function init(){
 $('#reload').hidden=true;
 if(typeof sheet.showModal!=='function'){
   sheet.classList.add('legacy');
   sheet.showModal=()=>{sheet.open=true;sheet.setAttribute('open','')};
   sheet.close=()=>{sheet.open=false;sheet.removeAttribute('open')};
 }
 canvas.addEventListener('webglcontextlost',lost3D);
 sceneState.onclick=()=>{
   if(restoreByReload){location.reload();return}
   start3D()
 };
 enterEarly.hidden=false;enterEarly.onclick=enter;
 resize();
 if(lightMode){lightView('开启 3D');return}
 entryTimer=setTimeout(enter,wechat?3200:smallScreen?3600:4500);
 start3D()
}
