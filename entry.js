'use strict';
// The preview uses the same scene as the 3D view. Buttons, stamps and games work independently.
const still=$('#still'), enterEarly=$('#enterEarly'), sceneState=$('#sceneState');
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
 if(transform!==oldTransform){still.style.transform=transform;oldTransform=transform}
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
 if(!in3D)fairStep(100,'灯市已开');
 entered=ready=true;clearTimeout(entryTimer);clearTimeout(window.fairWait);
 document.body.classList.add('ready');
 if(!in3D)sceneState.hidden=false;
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
 enter()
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
   req.open('GET','assets/'+name+'.bin?v=2'+(attempt?'&retry='+attempt:''));
   req.responseType='arraybuffer';
   const size={fair:590463,dance:928804,show:241092,crowd:687218}[name];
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
async function loadDance(){
 if(loadDance.complete||!in3D||loadDance.active)return;
 loadDance.active=true;
 try{
   if(smallScreen&&!window.offlineFair){
     if(!sequence)motion(await unpack('show'));
     if(!in3D)return;
     sceneState.hidden=true;
     motion(await unpack('crowd'))
   }else motion(await unpack('dance'));
   loadDance.complete=true;
   if(in3D)sceneState.hidden=true
 }catch(e){
   console.warn('舞狮动作暂未载入',e);
   if(in3D){sceneState.hidden=false;sceneState.disabled=false;sceneState.textContent=sequence?'重试游客动画':'重试舞狮动画'}
 }finally{loadDance.active=false}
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
   const options={alpha:true,antialias:!smallScreen,powerPreference:smallScreen?'default':'high-performance'};
   if(!window.WebGL2RenderingContext)throw Error('WebGL 2 unavailable');
   let engineReady=false,download=0;
   const report=()=>loading3d&&task===loadAttempt&&progress3D(24+(engineReady?22:0)+download*32,engineReady?'装点摊位':'点亮街灯');
   const [engine,buf]=await Promise.all([
     loadThree().then(lib=>{engineReady=true;report();return lib}),
     unpack('fair',fraction=>{download=Math.max(download,fraction);report()})
   ]);
   T=engine;
   progress3D(79,'搭起戏台');
   await nextPaint();
   const gl=canvas.getContext('webgl2',options);
   if(!gl||gl.isContextLost())throw Error('WebGL 2 unavailable');
   restoreByReload=true;
   renderer=new T.WebGLRenderer({...options,canvas,context:gl});
   renderer.debug.onShaderError=()=>{throw Error('Shader not supported')};
   scene=new T.Scene();camera=new T.PerspectiveCamera(30,1,.1,90);camera.up.set(0,0,1);
   resize();await build(buf);
   progress3D(96,'点亮庙会');
   await nextPaint();aim();drawWorld();
   if(gl.isContextLost())throw Error('WebGL context lost');
   await nextPaint();
   if(gl.isContextLost())throw Error('WebGL context lost');
   in3D=true;
   document.body.classList.add('in3d');
   progress3D(100,'庙会开场');
   sceneState.hidden=true;clearTimeout(entryTimer);
   if(!entered)setTimeout(enter,170);
   loadDance()
 }catch(e){
   console.warn('使用轻量版',e);
   lightView('轻量版 · 重试 3D')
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
   if(in3D){sceneState.disabled=true;sceneState.textContent='动画载入中';loadDance();return}
   if(restoreByReload){location.reload();return}
   start3D()
 };
 enterEarly.hidden=false;enterEarly.onclick=enter;
 resize();
 if(lightMode){lightView('开启 3D');return}
 entryTimer=setTimeout(enter,wechat?1500:smallScreen?2400:3500);
 start3D()
}
