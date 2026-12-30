'use strict';
const icons={
home:'M2 10q6 0 10-7 4 7 10 7l-2 2H4z M6 13v7m12-7v7M3 21h18M10 20v-5h4v5 M12 1v2',
lion:'M5 6C1 0 0 10 3 10m16-4c4-6 5 4 2 4M4 17C1 13 2 6 8 6l4-4 4 4c6 0 7 7 4 11M8 9a3 3 0 1 1-.1 0m8 0a3 3 0 1 1-.1 0 M6 16q6-3 12 0l-1 4q-5 3-10 0zM9 18h6 M12 6v1',
fan:'M12 21 1 9Q12-3 23 9zM9 21l10-15M15 21 5 6m7 14V4 M5 13q7-7 14 0',
shop:'M3 10l2-6h14l3 6q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1z M4 14v7h16v-7 M9 20v-5h6v5 M8 9l1-4m7 4-1-4',
fire:'M12 2v5M4 5l4 4M2 13h5m-2 7 3-4m4 6v-5m7 3-3-4m6-3h-5m3-8-4 4M12 10l1 2-1 2-1-2zM16 3v.3M8 3v.3M3 17v.3M21 17v.3',
pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M9 9a3 3 0 1 1 4 3q-1 .3-1 2m0 3v.2',
plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1M5 12l4 1M15 10l4-1M15 13l4-1'};
function icon(el,name){el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='pause'?2.7:1.65)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
allEls('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const shops=[
 ['糖人摊','甜','日子甜甜，岁岁如意',-6,4,1.47,26],
 ['杂货摊','安','出入平安，万事顺遂',-2.55,4.78,1.52,-8],
 ['年画摊','丰','五谷丰登，年年有余',-6.06,-.6,1.48,30],
 ['剪纸窗花摊','喜','喜上眉梢，好事成双',-5.86,-5.3,1.5,35],
 ['玩具摊','乐','常怀童心，长乐无忧',4.74,3.76,1.48,-27],
 ['面具摊','勇','心有勇气，前路生花',6.01,-.56,1.65,-22],
 ['花灯小摊','明','灯火长明，所愿皆成',5.55,-5.31,1.48,-32]];
let stamps=new Set();
try{stamps=new Set(JSON.parse(localStorage.getItem('changan-stamps-v1')||'[]').filter(n=>n>=0&&n<7))}catch{}
const sky=$('#sky'),sctx=sky.getContext('2d');
let seed=1033;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function skyPaint(){
 seed=1033;
 const g=sctx,w=width,h=height;
 const bg=g.createLinearGradient(0,0,0,h);for(let [t,c] of [[0,'#100f2c'],[.23,'#382147'],[.48,'#9e424b'],[.75,'#422541'],[1,'#141528']])bg.addColorStop(t,c);
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 function haze(x,y,r,c){let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'transparent');g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<300;i++){g.fillStyle='rgba(255,220,160,'+(.17+rand()*.62)+')';let r=rand()*1.65;g.fillRect(rand()*w,rand()*h*.55,r,r)}
 let x=w*(w<h?.72:.673),y=h*(w<h?.155:.071),r=Math.min(w*.056,h*.039);
 haze(x,y,r*4,'#ffc75e55');haze(x,y,r*1.6,'#ffd77a99');
 g.fillStyle='#fff2c5';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 for(let i=0;i<240;i++){let a=rand()*6.28,d=r*.91*Math.sqrt(rand());g.fillStyle='#d28e3020';g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rand()*r*.09,0,6.29);g.fill()}
 for(let layer=0;layer<3;layer++){
  let fill=['#52223e','#351d38','#211831'][layer];
  for(let j=-50;j<w+40;){
    let size=(.035+rand()*.068)*h,base=h*(.38+.13*layer+rand()*.16),levels=rand()>.83?4:1;
    for(let l=0;l<levels;l++){
      let y=base-l*size*.36,b=size*(1-.135*l);
      g.fillStyle=fill;g.fillRect(j-b*.41,y,b*.82,l===0?h:b*.8);
      g.beginPath();g.moveTo(j-b*.61,y-.09*b);g.quadraticCurveTo(j-b*.4,y+.04*b,j,y-b*.34);g.quadraticCurveTo(j+b*.4,y+.04*b,j+b*.61,y-.09*b);g.lineTo(j+b*.48,y+.05*b);g.lineTo(j-b*.48,y+.05*b);g.fill();
      for(let u=-2;u<3;u++){
       g.fillStyle=rand()>.34?'#ff9c4970':'#ff9c4916';g.fillRect(j+b*(u*.13-.036),y+b*.105,b*.063,b*.116)
      }
    }
    j+=size*(.8+rand()*.6)
  }
 }
 const fade=g.createLinearGradient(0,h*.55,0,h);fade.addColorStop(0,'transparent');fade.addColorStop(1,'#100d20');g.fillStyle=fade;g.fillRect(0,h*.55,w,h*.45)
}
function framing(){
 let a=width/height;
 return {x:0,y:0,z:a<.9?2.3:2.42,d:Math.max(17.9,Math.min(35,17.45/a)),p:a<.85?34:25,a:target.a,depth:33};
}
function resize(){
 width=document.documentElement.clientWidth||innerWidth;height=document.documentElement.clientHeight||innerHeight;const cap=lowMemory?1500000:smallScreen?2600000:3300000;
 dpr=Math.min(Math.max(devicePixelRatio||1,smallScreen?1.75:1.25),lowMemory?2:smallScreen?2.75:2,Math.sqrt(cap/(width*height)));
 for(let el of [fx,sky]){el.width=width*dpr;el.height=height*dpr;el.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
 skyPaint();if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(width,height,false)}
 Object.assign(target,framing());Object.assign(view,target);if(camera)aim();placePreview();

}
addEventListener('resize',resize);
let toastTimer;
function tell(msg){
 clearTimeout(toastTimer);$('#notice').textContent=msg;$('#notice').style.opacity=1;
 toastTimer=setTimeout(()=>$('#notice').style.opacity=0,2400)
}
function refresh(){
 $('#total').textContent=stamps.size+' / 7';
 $('#stallName').textContent=shops[chosen][0];$('#blessing').textContent=shops[chosen][2];
 $('#collect').textContent=chosen===6?lampLabel():gameNames[chosen]||(stamps.has(chosen)?'已盖印':'盖福印');
}
const guideToggle=$('#guideToggle');
function setGuideOpen(open){
 $('#tray').classList.toggle('folded',!open);
 guideToggle.setAttribute('aria-expanded',String(open));
 guideToggle.title=open?'收起指引栏':'展开指引栏';
 guideToggle.setAttribute('aria-label',guideToggle.title)
}
guideToggle.onclick=()=>setGuideOpen(guideToggle.getAttribute('aria-expanded')!=='true');
function visit(m,id=0){
 quietTalk();mode=m;chosen=(id+7)%7;
 if(m==='all'||m==='stage')target.a=0;
 if(m==='lion')target.a=9;
 if(m==='lion'||m==='stage'){
   if(!playing)$('#pause').click();
   if(!in3D)playFilm()
 }
 $('#stall').hidden=m!=='shop';
 // Reveal the action for stalls that need the tray to collect their stamp.
 if(m==='shop'&&!gameNames[chosen]&&chosen!==6)setGuideOpen(true);
 allEls('nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===m));
 refresh();
}
$('#next').onclick=()=>visit('shop',chosen+1);$('#back').onclick=()=>visit('shop',chosen-1);
function loop(now){
 if(smallScreen&&now-prev<30){requestAnimationFrame(loop);return}
 const dt=Math.min(.2,(now-prev)/1000);prev=now;
 if(sheet.open||document.hidden){requestAnimationFrame(loop);return}
 if(playing){clock+=dt;stepSeller(dt)}
 if(!playing&&Math.abs(view.a-target.a)<.01&&!sparks.length&&loop.lastHover===hover&&loop.lastMode===mode+chosen&&loop.lastSize===width+':'+height&&loop.lastAngle===target.a){requestAnimationFrame(loop);return}
 loop.lastAngle=target.a;loop.lastHover=hover;loop.lastMode=mode+chosen;loop.lastSize=width+':'+height;
 for(let k in view)view[k]=Math.abs(view[k]-target[k])<.001?target[k]:mix(view[k],target[k],1-Math.exp(-dt*6.3));
 if(in3D){try{aim();drawWorld()}catch(e){console.warn(e);lost3D()}}
 else placePreview();
 effects(dt);drawPeople();requestAnimationFrame(loop)
}
const sparks=[],snow=Array.from({length:150},()=>[rand(),rand(),rand()]),lamps=Array.from({length:25},()=>[rand(),rand(),rand()]);
function burst(x,y){
 let c=['#ffca5e','#ff6951','#ff9f79','#ffe1a3','#ff616e'][Math.floor(Math.random()*5)];
 for(let j=0;j<65;j++){
  let t=j*6.283/65,v=(.44+Math.random()*.56)*Math.min(width,height)*.27;
  sparks.push({x,y,u:Math.cos(t)*v,v:Math.sin(t)*v,c,t:0,l:.8+Math.random()*.84})
 }
}
function celebrate(){for(let i=0;i<5;i++)setTimeout(()=>burst((.14+Math.random()*.72)*width,(.14+Math.random()*.27)*height),i*330)}
function effects(dt){
 let g=pen;
 g.clearRect(0,0,width,height);
 g.save();g.globalCompositeOperation='lighter';
 for(let [a,b,c] of lamps){
   let x=(a+.012*Math.sin(clock*.19+7*c))*width,y=(.45-((b+clock*.009*(c+.35))%1)*.53)*height;
   if(y>height*.15&&Math.abs(x-width/2)<width*.33)continue;
   let size=2+c*5;g.save();g.translate(x,y);g.rotate(Math.sin(clock*.4+c*5)*.17);
   g.shadowColor='#ff6318';g.shadowBlur=size*2.2;g.fillStyle='#f55619dd';g.fillRect(-size/2,-size,size,size*1.24);g.fillStyle='#ffd074';g.fillRect(-size*.34,0,size*.68,size*.26);g.restore()
 }
 for(let [a,b,c]of snow){
  let x=(a+.027*Math.sin(clock*.4+c*20))*width,y=((b+clock*(.018+.045*c))%1)*height;
  g.fillStyle='rgba(225,235,255,'+(.15+.46*c)+')';g.beginPath();g.arc(x,y,.38+c*c*1.07,0,Math.PI*2);g.fill()
 }
 for(let i=sparks.length-1;i>=0;i--){
   let p=sparks[i];p.t+=dt;if(p.t>p.l){sparks.splice(i,1);continue}
   g.globalAlpha=Math.min(1,2*(1-p.t/p.l));g.strokeStyle=p.c;g.lineWidth=1.5;
   g.beginPath();for(let t of [p.t,Math.max(0,p.t-.07)]){
    let k=1-Math.exp(-t*2.2);g.lineTo(p.x+p.u*k,p.y+p.v*k+62*t*t)
   }g.stroke()
 }
 g.restore()
}
const sheet=$('#sheet'),paper=$('#paper');
function modal(html,game=false){quietTalk();sheet.classList.toggle('game',game);paper.innerHTML=html;if(!sheet.open)sheet.showModal();syncFilm();sheet.scrollTop=0}
function book(){
 let done=stamps.size===7;
 modal('<h2>新春集福册</h2><p>'+(done?'七福齐聚，愿你新岁常欢喜！':'已集 '+stamps.size+' / 7 枚福印，点一枚印章去逛摊。')+'</p><div class="seals">'+shops.map(([name,word],i)=>'<button data-id="'+i+'" class="'+(stamps.has(i)?'got':'')+'"><b>'+word+'</b>'+name.replace('窗花','')+'</button>').join('')+'</div><button class="red" id="gift">'+(done?'保存新春福笺':'去集福')+'</button>');
 allEls('.seals button').forEach(b=>b.onclick=()=>{sheet.close();visit('shop',+b.dataset.id);if(chosen===6)lampTap();else if(gameNames[chosen])playStall(chosen)});
 $('#gift').onclick=()=>{if(done)return card();sheet.close();visit('shop',shops.findIndex((_,j)=>!stamps.has(j)))}
}
function card(){
 let c=document.createElement('canvas');c.width=1080;c.height=1620;let g=c.getContext('2d');
 g.fillStyle='#841a1b';g.fillRect(0,0,1080,1620);g.strokeStyle='#edc17b';g.lineWidth=4;g.strokeRect(32,32,1016,1556);g.strokeRect(46,46,988,1528);
 g.textAlign='center';g.fillStyle='#ffe4a2';g.font='52px KaiTi,serif';g.fillText('长 安 灯 市　·　新 春 庙 会',540,164);
 g.font='bold 126px KaiTi,serif';g.fillText('七 福 迎 春',540,360);
 let arr=[...stamps];arr.forEach((i,k)=>{let y=520+k*124;
 g.strokeRect(206,y-57,82,82);g.font='bold 58px KaiTi,serif';g.fillText(shops[i][1],247,y+4);g.font='48px KaiTi,serif';g.fillText(shops[i][2],619,y)});
 g.font='40px KaiTi,serif';g.fillText('✦　愿你新岁常欢喜　✦',540,1482);
 let a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='七福迎春.png';a.click()
}
$('#close').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}};
$('#book').onclick=book;$('#help').onclick=()=>{
 modal('<h2>逛庙会</h2><section><b>看看四周</b><br>左右拖动或按方向键转动视角，点「全景」回正。<br><br><b>赏表演</b><br>点舞狮换个角度看表演，点戏台打亮舞台，点夜空放烟花。<br><br><b>集七福</b><br>点摊位，或用「逛摊」左右切换。点行人聊聊，再点换一句。年画摊累计答对 3 道判断题可得「丰」字福印。糖人、剪纸、面具和杂货摊可玩游戏赢福印。集齐七枚后可保存新春福笺。进度保存在本机浏览器。</section><button id="go" class="red">开始游览</button>');$('#go').onclick=()=>sheet.close()
};
$('#collect').onclick=()=>{
 if(chosen===6)return lampTap();
 if(gameNames[chosen])return playStall(chosen);
 if(stamps.has(chosen))return book();
 mark(chosen);
 refresh();burst(width*.5,height*.34);
 if(stamps.size===7){celebrate();book()}else tell('收下「'+shops[chosen][1]+'」字福印')
};
$('#pause').onclick=()=>{
 playing=!playing;syncFilm();let el=$('#pause');el.title=playing?'暂停动画':'继续播放';el.setAttribute('aria-label',el.title);icon(el,playing?'pause':'play')
};
allEls('nav button').forEach(el=>el.onclick=()=>{let v=el.dataset.view;
 if(v==='fire')return celebrate();
 if(v==='shop')visit('shop',mode==='shop'?chosen+1:Math.max(0,shops.findIndex((_,j)=>!stamps.has(j))));else visit(v)
});
function hit(x,y){
 if(!ready)return 0;
 if(!in3D)return hitPreview(x,y);
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/width*2-1,1-y/height*2),camera);
 let hits=ray.intersectObjects(groups.slice(1,8),false);
 if(hits.length)return hits[0].object.userData.id;
 // Also accept a tap in the open space between a stall's sign and counter.
 let near=0,best=1;
 shops.forEach((shop,i)=>{
  const [cx,cy]=projectFair(shop[3],shop[4],shop[5]);
  const radius=Math.max(15,height/view.d);
  const score=((x-cx)/radius)**2+((y-cy)/(.83*radius))**2;
  if(score<best){near=i+1;best=score}
 });
 if(near)return near;
 let pt=new T.Vector3();
 ray.ray.intersectPlane(new T.Plane(at(0,0,1),-1.6),pt);
 if(pt.y<-4.9&&pt.y>-9&&pt.x>-2.1&&pt.x<3.6)return 8;
 if(pt.y>6&&Math.abs(pt.x)<4.8&&pt.y<15)return 9;
 return 0
}
let fingers=new Map(),drag;
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY;fingers.set(e.pointerId,{x,y});hover=0;
 if(fingers.size===1)drag={x,y,a:target.a,p:target.p,moved:false};
 else drag.moved=true;
};
canvas.onpointermove=e=>{
 let x=e.clientX,y=e.clientY;
 if(!fingers.has(e.pointerId)){if(e.pointerType==='mouse'&&(!window.lastHover||performance.now()-window.lastHover>90)){window.lastHover=performance.now();hover=hit(x,y);canvas.style.cursor=hover||personAt(x,y)!==-1?'pointer':'grab'}return}
 fingers.set(e.pointerId,{x,y});
 if(fingers.size>1)return;
 let dx=x-drag.x,dy=y-drag.y;
 if(Math.abs(dx)+Math.abs(dy)>5){drag.moved=true;target.a=clamp(drag.a-dx*90/Math.max(width,420),-31,31)}
};
function endTouch(e){
 if(!fingers.has(e.pointerId))return;
 fingers.delete(e.pointerId);
 if(fingers.size){let p=[...fingers.values()][0];drag={...p,a:target.a,p:target.p,moved:true};return}
 if(!drag.moved&&e.type==='pointerup'){
  const who=personAt(e.clientX,e.clientY);
  if(who>=0)return talkTo(who);
  quietTalk();
  let n=hit(e.clientX,e.clientY);
  if(n>0&&n<=7){visit('shop',n-1);if(n===7)lampTap();else if(gameNames[n-1])playStall(n-1)}
  else if(n===8||n===9)visit(n===8?'lion':'stage');
  else if(e.clientY<height*.46)burst(e.clientX,e.clientY)
 }
}
canvas.onpointerup=canvas.onpointercancel=endTouch;
addEventListener('keydown',e=>{
 if(sheet.open)return;
 if(e.key==='Escape'||e.key==='Home')visit('all');
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){let d=e.key==='ArrowLeft'?-1:1;target.a=clamp(target.a+8*d,-31,31)}
});
