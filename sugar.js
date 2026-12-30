'use strict';
// Physics uses a fixed 360-unit wide playfield independent of the display density.
const sweetR=[15,20,26,33,41,51,63,79],sweetNames=['星星糖','福橘','锦鲤','桃花猪','如意猫','小金虎','醒狮','大糖人'];
const sweetColors=['#ffa819','#ec6912','#da3323','#e56985','#7955c1','#cd5705','#c61b23','#e18106'];
const sweetW=360,sweetH=414,limitY=64,stepTime=1/120;
function spawnLevel(){let v=Math.random();return v<.38?0:v<.78?1:2}
function bowl(){return {balls:[],serial:0,score:0,combo:0,top:0,now:spawnLevel(),next:spawnLevel(),aim:180,cool:0,danger:0,done:0,bursts:[]}}
function dropSweet(st){
 if(st.cool>0||st.done)return false;
 const k=st.now,r=sweetR[k],x=Math.min(sweetW-r,Math.max(r,st.aim));
 if(st.balls.some(b=>Math.hypot(b.x-x,b.y-27)<r+b.r-2))return false;
 st.balls.push({x,y:27,k,r,vx:(Math.random()-.5)*4,vy:14,tilt:0,age:0,key:++st.serial});
 st.cool=.38;st.combo=0;st.now=st.next;st.next=spawnLevel();
 return true
}
function advanceCandy(st,onMerge){
 if(st.done)return;
 const dt=stepTime,b=st.balls;
 st.cool=Math.max(0,st.cool-dt);
 for(let i=st.bursts.length-1;i>=0;i--){let f=st.bursts[i];f.age+=dt;if(f.age>.64)st.bursts.splice(i,1)}
 for(let p of b){
   p.age+=dt;p.vy+=1020*dt;p.vx*=.998;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.tilt=Math.max(-.45,Math.min(.45,p.tilt*.982+p.vx*dt*.013))
 }
 function bounds(p){
   if(p.x<p.r){p.x=p.r;p.vx=Math.abs(p.vx)*.29}
   if(p.x>sweetW-p.r){p.x=sweetW-p.r;p.vx=-Math.abs(p.vx)*.29}
   if(p.y>sweetH-p.r){
     p.y=sweetH-p.r;p.vy=p.vy>53?-p.vy*.21:Math.min(0,p.vy);p.vx*=.89
   }
 }
 for(let iter=0;iter<6;iter++){
  for(let p of b)bounds(p);
  contacts:for(let i=b.length-1;i>0;i--){
   let a=b[i];
   for(let j=i-1;j>=0;j--){
     let o=b[j],dx=o.x-a.x,dy=o.y-a.y,min=a.r+o.r;
     if(Math.abs(dx)>min||Math.abs(dy)>min||dx*dx+dy*dy>min*min)continue;
     let d=Math.sqrt(dx*dx+dy*dy),nx=d>1e-6?dx/d:1,ny=d>1e-6?dy/d:0;
     if(a.k===o.k){
       let k=a.k+1,r=sweetR[k],x=Math.max(r,Math.min(sweetW-r,(o.x+a.x)/2)),y=Math.min(sweetH-r,(o.y+a.y)/2);
       b.splice(i,1);b[j]={k,r,x,y,vx:(a.vx+o.vx)*.35,vy:Math.min(0,(a.vy+o.vy)*.18)-45,tilt:0,age:0,key:++st.serial};
       st.combo++;let value=5*2**k*Math.min(st.combo,4);st.score+=value;st.top=Math.max(st.top,k);
       st.bursts.push({x,y,k,age:0,value,combo:st.combo,key:st.serial});
       onMerge?.(k,st.combo);
       if(k===sweetR.length-1){st.done=1;for(const obj of b)bounds(obj);return}
       continue contacts
     }
     let alpha=o.r*o.r/(a.r*a.r+o.r*o.r),beta=1-alpha;
     let dep=(min-d)*.94;
     a.x-=nx*dep*alpha;a.y-=ny*dep*alpha;o.x+=nx*dep*beta;o.y+=ny*dep*beta;
     let rvx=o.vx-a.vx,rvy=o.vy-a.vy,closing=nx*rvx+ny*rvy;
     if(closing<0){
       let normal=-closing*(closing<-65?1.18:1),slide=(-ny*rvx+nx*rvy)*.05;
       let ix=nx*normal+ny*slide,iy=ny*normal-nx*slide;
       a.vx-=ix*alpha;a.vy-=iy*alpha;o.vx+=ix*beta;o.vy+=iy*beta
     }
   }
  }
 }
 for(let p of b)bounds(p);
 let high=b.some(p=>p.age>.72&&p.y-p.r<limitY&&Math.abs(p.vy)<66);
 st.danger=high?st.danger+dt:Math.max(0,st.danger-dt*2);
 if(st.danger>1.12)st.done=-1
}
function sweetIcon(k){
 const eyes='<g fill="#3e1420"><ellipse cx="23" cy="34" rx="2.6" ry="3.8"/><ellipse cx="41" cy="34" rx="2.6" ry="3.8"/></g><path d="M29 40q3 5 6 0" fill="none" stroke="#77181a" stroke-width="2.4" stroke-linecap="round"/><path stroke="#f66747" stroke-width="4" stroke-linecap="round" d="M16 40h5m22 0h5"/>';
 const face='<circle cx="32" cy="33" r="23" fill="#fff0b6" stroke="#773213" stroke-width="2"/>';
 const designs=[
 '<path d="M32 4l8 17 19 3-14 13 4 19-17-9-17 9 4-19L5 24l19-3Z" fill="#fff186" stroke="#be5e10" stroke-width="3"/>'+eyes,
 '<ellipse cx="32" cy="36" rx="24" ry="21" fill="#ffbd26" stroke="#a1400d" stroke-width="2"/><path d="M32 20Q31 4 51 6Q49 21 32 20M32 20Q17 18 15 6Q30 4 32 20" fill="#42873b"/>'+eyes,
 '<path fill="#ffd355" stroke="#971828" stroke-width="2" d="M7 12q11 3 13 14Q23 8 34 9l4 7q12 0 22 16-12 18-23 16-8 8-17-7-8 10-15 9l6-18Z"/><path fill="#dc331b" d="M24 20q12 11 0 24 17-4 13-24l-9 3Z"/><circle cx="46" cy="29" r="5" fill="#591624"/><circle cx="47" cy="27" r="1.8" fill="#fff"/>',
 '<path d="M7 24Q3-1 22 13L32 9l10 4Q62 0 57 24" fill="#fa9c91" stroke="#ad3057" stroke-width="3"/>'+face+eyes+'<rect x="23" y="38" width="18" height="12" rx="6" fill="#fa8294"/><path d="M28 42v4m8-4v4" stroke="#ba2a52" stroke-width="3"/>',
 '<path d="M10 30 9 7l17 10h12L55 7l-1 24" fill="#ffe29c" stroke="#612969" stroke-width="2"/>'+face+'<path d="M17 17Q37 6 45 13L32 28 19 25Z" fill="#b992d9"/>'+eyes+'<path d="M18 35 5 32m13 7-13 3m41-7 13-3m-13 7 13 3" stroke="#723247" stroke-width="2"/>',
 '<g fill="#5e2921"><circle cx="14" cy="15" r="9"/><circle cx="50" cy="15" r="9"/></g><circle cx="32" cy="33" r="24" fill="#ffb328"/><ellipse cx="32" cy="42" rx="17" ry="12" fill="#ffe9b3"/><path d="M23 14h18m-15 6h12m-16 6h20M32 13v14M9 28l9 3m-9 7 7-1m39-9-9 3m9 7-7-1" fill="none" stroke="#7a2814" stroke-width="3"/>'+eyes,
 '<g fill="#ffd051" stroke="#952c13" stroke-width="2"><circle cx="11" cy="20" r="8"/><circle cx="53" cy="20" r="8"/><path d="M12 26q20-41 40 0v17Q32 71 12 43Z"/></g><path d="M16 39q16-5 32 0-3 18-16 16-14 1-16-16" fill="#66132a"/><path d="M22 46q10 9 20 0" stroke="#fa6757" fill="none" stroke-width="4"/><g stroke="#8c301b" stroke-width="2" fill="#fff0c4"><circle cx="19" cy="27" r="12"/><circle cx="45" cy="27" r="12"/></g><g fill="#422021"><circle cx="20" cy="27" r="7"/><circle cx="44" cy="27" r="7"/></g><g fill="white"><circle cx="22" cy="25" r="2.5"/><circle cx="46" cy="25" r="2.5"/></g><ellipse cx="32" cy="35" rx="7" ry="5" fill="#159684"/><circle cx="32" cy="10" r="5" fill="#ee4d23"/>',
 '<path d="M13 57Q32 28 51 57L32 63Z" stroke="#f8ce5d" stroke-width="3" fill="#b72122"/><g fill="#522021"><circle cx="13" cy="14" r="10"/><circle cx="51" cy="14" r="10"/></g><g transform="translate(3 -1) scale(.91)">'+face+eyes+'<path d="M8 30Q5 6 32 7t24 23Q39 28 33 18 30 29 8 30" fill="#562121"/><circle cx="32" cy="27" r="2.5" fill="#c32021"/></g><path d="M7 20l11-9m28 0 11 9" stroke="#ef2922" stroke-width="5"/><path d="M22 48l17 11m3-12L28 61" stroke="#fff1b2" stroke-width="3"/>'
 ];
 return '<span class="toffee" style="--syrup:'+sweetColors[k]+'">'+art(designs[k])+'</span>'
}
function sugarGame(area,id,replay,finish){
 const st=stash[id]??=bowl();
 area.innerHTML='<p>左右移动，松手落糖。相同糖人碰在一起就会合成，别让糖堆超过红线。</p><div class="score sugarScore"><span id="sugarScore"></span><span id="nextDrop"></span></div><div id="bowl" tabindex="0" aria-label="左右选择位置，松手或按空格落糖"><div class="dangerLine"></div><div id="sight"><i></i></div><div id="drops"></div></div><div class="chain">'+sweetR.map((_,i)=>sweetIcon(i)).join('<span>›</span>')+'</div><div class="buttons"><button id="newBowl">重开</button><button class="red" id="dropNow">落糖</button></div>';
 const box=$('#bowl'),next=$('#nextDrop'),aim=$('#sight'),drops=$('#drops'),score=$('#sugarScore'),drop=$('#dropNow');
 const nodes=new Map(),anim=new Map();
 let stamp=-1,prevTime=0,acc=0,doneAt=null;
 function aimTo(e){
  let r=box.getBoundingClientRect(),radius=sweetR[st.now];
  st.aim=Math.min(sweetW-radius,Math.max(radius,(e.clientX-r.left)*sweetW/r.width))
 }
 let hold=null;
 function progress(time){
  if(!prevTime)prevTime=time;
  if(time<=prevTime)return;
  acc+=Math.min(.65,(time-prevTime)/1000);prevTime=time;
  while(acc>=stepTime){advanceCandy(st,fairSound.merge);acc-=stepTime}
 }
 function release(){progress(performance.now());dropSweet(st);draw()}
 box.onpointerdown=e=>{if(e.isPrimary){hold=e.pointerId;box.setPointerCapture(e.pointerId);aimTo(e)}};
 box.onpointercancel=()=>hold=null;
 box.onpointermove=e=>{if(e.isPrimary)aimTo(e)};
 box.onpointerup=e=>{if(hold===e.pointerId){hold=null;aimTo(e);release()}};
 box.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();st.aim=Math.min(360,Math.max(0,st.aim+(e.key==='ArrowLeft'?-12:12)))}
   if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}
 };
 drop.onclick=release;
 $('#newBowl').onclick=replay;
 function draw(){
  if(stamp!==st.serial){
    stamp=st.serial;score.textContent='得分 '+st.score;
    next.innerHTML='下一颗　'+sweetIcon(st.next);
    aim.innerHTML=sweetIcon(st.now)+'<i></i>';aim.style.width=sweetR[st.now]/1.8+'%';
    const keys=new Set(st.balls.map(p=>p.key));
    for(let [k,el] of nodes)if(!keys.has(k)){el.remove();nodes.delete(k)}
    for(let p of st.balls)if(!nodes.has(p.key)){
      let item=document.createElement('div');item.className='sweet';item.style.width=p.r/1.8+'%';item.innerHTML=sweetIcon(p.k);drops.append(item);nodes.set(p.key,item)
    }
    let n=0;for(let el of area.querySelectorAll('.chain .toffee'))el.classList.toggle('grown',n++<=st.top)
  }
  for(let p of st.balls){
    let item=nodes.get(p.key);item.style.left=p.x/3.6+'%';item.style.top=p.y/4.14+'%';
    item.style.transform='translate(-50%,-50%) rotate('+p.tilt+'rad)'
  }
  for(let burst of st.bursts){
    if(anim.has(burst.key))continue;
    const node=document.createElement('strong');node.className='candyPop';node.textContent=(burst.combo>1?burst.combo+' 连合 ':'')+'+'+burst.value;
    node.style.left=Math.max(12,Math.min(88,burst.x/3.6))+'%';node.style.top=burst.y/4.14+'%';
    drops.append(node);anim.set(burst.key,true);node.onanimationend=()=>node.remove()
  }
  aim.style.left=Math.min(360-sweetR[st.now],Math.max(sweetR[st.now],st.aim))/3.6+'%';
  aim.style.opacity=st.done?0:st.cool>0?.24:1;drop.disabled=st.cool>0||!!st.done;box.classList.toggle('risk',st.danger>0)
 }
 function frame(time){
  if(!area.isConnected||!sheet.open)return;
  progress(time);
  draw();
  if(st.done){
    if(doneAt===null)doneAt=time;
    if(time-doneAt>780){
      finish(st.done>0,(st.done>0?'合出大糖人啦！':'糖堆过了红线。')+' 本局 '+st.score+' 分。');
      if(st.done>0){let badge=area.querySelector('.award');badge.className='king';badge.innerHTML=sweetIcon(7)}
      return
    }
  }
  requestAnimationFrame(frame)
 }
 draw();requestAnimationFrame(frame)
}
