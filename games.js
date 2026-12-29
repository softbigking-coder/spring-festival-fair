'use strict';
const gameNames={1:'叠叠消',3:'剪窗花',5:'脸谱消消乐'};
const stash={};
const pickN=n=>Math.floor(Math.random()*n);
function shuffled(arr){let b=[...arr];for(let i=b.length-1;i>0;i--){let k=pickN(i+1);[b[i],b[k]]=[b[k],b[i]]}return b}
function mark(i){
 stamps.add(i);try{localStorage.setItem('changan-stamps-v1',JSON.stringify([...stamps]))}catch{}
 refresh()
}
function playStall(i){
 const title={1:'年货叠叠消',3:'巧手剪窗花',5:'脸谱消消乐'}[i];
 modal('<article id="game"><small class="kicker">◆　'+shops[i][0]+'　◆</small><h2 id="gameName">'+title+'</h2><div id="gameArea"></div></article>',true);
 const area=$('#gameArea');
 function replay(){delete stash[i];playStall(i)}
 function finish(won,txt){
   if(won)mark(i);
   let result=area.querySelector('.finish');
   if(!result){result=document.createElement('div');result.className='finish';area.append(result)}
   result.innerHTML='<div class="award">'+(won?shops[i][1]:'再')+'</div><h3>'+(won?'已收下「'+shops[i][1]+'」字福印':'再试一次')+'</h3><p>'+txt+'</p><div class="buttons"><button class="again">再玩一局</button><button class="red leave">'+(won&&stamps.size===7?'查看七福':'继续逛庙会')+'</button></div>';
   $('.again').onclick=replay;$('.leave').onclick=()=>{if(won&&stamps.size===7)book();else sheet.close()};
   delete stash[i];$('.leave').focus({preventScroll:true})
 }
 if(i===3)cutPaper(area,i,replay);
 if(i===5)matchMasks(area,i,replay,finish);
 if(i===1)stackGoods(area,i,replay,finish)
}
function cutPaper(area,id,replay){
 let st=stash[id]??={cuts:[],tool:0,open:false};
 area.innerHTML='<p id="cutInfo"></p><div class="cutboard"><canvas id="paperArt" width="1024" height="1024" aria-label="在红纸上点按或拖动剪出对称图案" tabindex="0"></canvas></div><div id="cutTools" class="buttons">'+['柳叶','菱花','圆孔'].map((x,i)=>'<button data-tool="'+i+'"><b></b>'+x+'</button>').join('')+'</div><div id="cutBtns" class="buttons"><button id="undoCut">撤销</button><button id="newCut">重剪</button><button class="red" id="unfold">展开窗花</button></div>';
 let el=$('#paperArt'),g=el.getContext('2d'),start=null,drag=null;
 const pi=Math.PI;
 function pattern(c){
   const [x,y,u,v,t]=c,dx=u-x,dy=v-y,dist=Math.hypot(dx,dy);
   for(let i=0;i<6;i++)for(let sign of [-1,1]){
     g.save();g.rotate(pi*i/3);g.scale(1,sign);
     g.translate((x+u)/2,(y+v)/2);g.rotate(dist>15?Math.atan2(dy,dx):Math.atan2(y,x)+.21);
     const l=dist<15?(t===0?58:36):dist*.5+12;
     g.beginPath();
     if(t===0){g.moveTo(-l,0);g.quadraticCurveTo(0,42,l,0);g.quadraticCurveTo(0,-42,-l,0)}
     if(t===1){g.moveTo(-l,0);g.lineTo(0,-26);g.lineTo(l,0);g.lineTo(0,26)}
     if(t===2)g.ellipse(0,0,dist<15?26:l,dist<15?26:18,0,0,pi*2);
     g.closePath();g.fill();g.restore()
   }
 }
 function paint(temp){
   g.resetTransform();g.clearRect(0,0,1024,1024);g.translate(512,512);
   let red=g.createRadialGradient(-110,-160,0,0,0,500);red.addColorStop(0,'#f74024');red.addColorStop(1,'#b91019');
   g.fillStyle=red;g.beginPath();
   for(let i=0;i<360;i++){
     let a=pi*i/180,r=464+22*Math.cos(12*a)-9*Math.cos(24*a);g.lineTo(r*Math.cos(a),r*Math.sin(a))
   }
   g.closePath();g.fill();
   g.save();g.clip();
   if(!st.open){
    for(let i=0;i<12;i++){
     g.rotate(pi/6);g.beginPath();g.moveTo(0,0);g.arc(0,0,510,0,pi/6);g.closePath();
     g.fillStyle=i%2?'#ffd18924':'#67051822';g.fill();g.strokeStyle='#ffd0918a';g.lineWidth=2;g.stroke()
    }
   }
   g.restore();g.save();g.globalCompositeOperation='destination-out';g.fillStyle='black';
   for(let j=0;j<12;j++){
     g.rotate(pi/6);g.beginPath();g.ellipse(428,0,18,41,0,0,pi*2);g.fill();
     g.beginPath();g.ellipse(390,66,10,10,0,0,pi*2);g.fill();
     g.beginPath();g.ellipse(68,0,39,10,0,0,pi*2);g.fill()
   }
   st.cuts.forEach(pattern);if(temp)pattern(temp);g.restore()
 }
 function point(e){
   let r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1024-512,y=(e.clientY-r.top)/r.height*1024-512;
   let l=Math.hypot(x,y),t=Math.min(1,470/Math.max(1,l));return [x*t,y*t]
 }
 function sync(){
   $('#cutInfo').textContent=st.open?'「喜」字福印已收下，窗花可以保存了。':'点按或划过红纸，剪出对称花纹。已剪 '+st.cuts.length+' 刀，满 3 刀可展开。';
   $('#cutTools').hidden=st.open;$('#undoCut').hidden=st.open;$('#undoCut').disabled=!st.cuts.length;
   $('#unfold').disabled=st.cuts.length<3;$('#unfold').textContent=st.open?'保存窗花':'展开窗花';
   $$('[data-tool]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.tool===st.tool)});
   paint()
 }
 function add(c){
   let before=g.getImageData(0,0,1024,1024).data;
   paint(c);let after=g.getImageData(0,0,1024,1024).data,diff=0;
   for(let j=3;j<after.length;j+=4)if(before[j]>100&&after[j]<100)diff++;
   if(diff>80){st.cuts.push(c);sync()}else{$('#cutInfo').textContent='这里已经剪空了，换个红色的地方试试。';paint()}
 }
 el.onpointerdown=e=>{if(st.open||start)return;el.setPointerCapture(e.pointerId);start=point(e);drag=e.pointerId};
 el.onpointermove=e=>{if(start&&e.pointerId===drag)paint([...start,...point(e),st.tool])};
 el.onpointerup=e=>{if(start&&e.pointerId===drag){let c=[...start,...point(e),st.tool];start=null;paint();add(c)}};
 el.onpointercancel=()=>{start=null;paint()};
 el.onkeydown=e=>{if(!st.open&&['Enter',' '].includes(e.key)){e.preventDefault();let a=Math.random()*6.28,d=110+Math.random()*260,x=d*Math.cos(a),y=d*Math.sin(a);add([x,y,x,y,st.tool])}};
 $$('[data-tool]').forEach(b=>b.onclick=()=>{st.tool=+b.dataset.tool;sync()});
 $('#newCut').onclick=replay;$('#undoCut').onclick=()=>{st.cuts.pop();sync()};
 $('#unfold').onclick=()=>{
   if(st.open){let link=document.createElement('a');link.download='喜迎新春-我的窗花.png';link.href=el.toDataURL('image/png');link.click();return}
   st.open=true;mark(id);sync();
   el.animate([{transform:'scale(.56) rotate(-45deg)'},{transform:'scale(1.04) rotate(3deg)'},{transform:'none'}],{duration:570,easing:'ease-out'});
   let exit=document.createElement('button');exit.textContent=stamps.size===7?'看七福':'继续逛';exit.onclick=()=>stamps.size===7?book():sheet.close();$('#cutBtns').append(exit);
   delete stash[id]
 };
 sync()
}
const art=content=>'<svg viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
const maskNames=['朱红','靛蓝','青绿','金黄','紫黑'];
const masks=['#d3291c','#2551ba','#088064','#ee9914','#542260'].map((color,k)=>{
 const emblem=['M32 6l7 11-7 10-7-10Z','M19 12l13 13 13-13-7 2-6 5-6-5Z','M32 7q11 12 0 17-11-5 0-17','M23 11l3 11h12l3-11-6 6-3-8-3 8Z','M32 7l3 5 6 2-5 4 1 6-5-3-5 3 1-6-5-4 6-2Z'][k];
 let half='<path d="M10 15Q15 23 25 24L30 34Q21 41 12 31Q17 45 26 43L20 50Q6 40 10 15" fill="#ffedca"/><path d="M10 19Q18 25 25 25L29 33Q18 38 12 28L22 31Z" fill="#251625"/><path d="M15 28Q22 26 26 32Q19 33 15 28" fill="white"/><circle cx="22" cy="30" r="2.6" fill="#271224"/><path d="M11 34q9 9 16 4l-9 5" fill="#271224"/>';
 return art('<path d="M8 17Q10 3 32 3T56 17Q59 41 42 55Q32 65 22 55Q5 41 8 17Z" fill="'+color+'" stroke="#47131b" stroke-width="2.3"/>'+half+'<g transform="translate(64 0) scale(-1 1)">'+half+'</g><path d="'+emblem+'" fill="'+(k===3?'#b91e1a':'#ffe59a')+'"/><path d="M31 26L27 40Q32 45 37 40L33 26M22 47Q32 42 42 47L36 56H28Z" fill="#241125"/><path d="M26 48Q32 50 38 48Q32 56 26 48" fill="white"/>')
});
function scan(a){
 let found=new Set;
 for(let i=0;i<36;i++)for(let step of [1,6]){
  if(a[i]==null||(step===1&&i%6>=4)||i+2*step>=36)continue;
  if(a[i]===a[i+step]&&a[i]===a[i+2*step]){found.add(i);found.add(i+step);found.add(i+2*step)}
 }
 return [...found]
}
function swap(a,i,j){[a[i],a[j]]=[a[j],a[i]]}
function possible(a){
 let best=[],b=0;
 for(let i=0;i<36;i++)for(let j of [i+1,i+6]){
  if(j>=36||(j===i+1&&i%6===5))continue;
  swap(a,i,j);let n=scan(a).length;swap(a,i,j);
  if(n>b){best=[i,j];b=n}
 }
 return best
}
function freshMasks(){
 let a=[];
 for(let i=0;i<36;i++){
  do{a[i]=pickN(5)}while(i%6>=2&&a[i]===a[i-1]&&a[i]===a[i-2]||i>=12&&a[i]===a[i-6]&&a[i]===a[i-12])
 }
 return possible(a).length?a:freshMasks()
}
function matchMasks(area,id,replay,finish){
 let st=stash[id]??={a:freshMasks(),turns:15,hits:0};
 let selected=-1,busy=false,down=-1;
 const goal=30;
 area.innerHTML='<p>点选或滑动交换相邻脸谱，横竖连成 3 个即可消除。</p><div class="score"><span id="goal"></span><span id="steps"></span></div><div id="maskGrid"></div><div id="cue" role="status"></div><div class="buttons"><button id="resetMasks">重开</button><button id="hintMask" class="red">提示一步</button></div>';
 const grid=$('#maskGrid'),cue=$('#cue');
 function paint(){
  area.querySelector('#goal').textContent='已消 '+st.hits+' / '+goal;area.querySelector('#steps').textContent='剩余 '+st.turns+' 步';
  grid.innerHTML=st.a.map((k,i)=>'<button aria-label="第'+((i/6|0)+1)+'行第'+(i%6+1)+'列'+maskNames[k]+'脸谱" data-cell="'+i+'" class="'+(i===selected?'picked':'')+'">'+masks[k]+'</button>').join('')
 }
 function resolve(i,j){
   if(busy)return;
   busy=true;selected=-1;
   let a=[...st.a];swap(a,i,j);let hit=scan(a);
   if(!hit.length){
     busy=false;cue.textContent='这步没有连成三个，不扣步数。';
     paint();[i,j].forEach(n=>grid.children[n].animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:230}));return
   }
   let stages=[],gained=0;
   while(hit.length){
    stages.push({a:[...a],hit});gained+=hit.length;
    hit.forEach(n=>a[n]=null);
    for(let x=0;x<6;x++){
      let col=Array.from({length:6},(_,y)=>a[6*y+x]).filter(v=>v!=null);
      while(col.length<6)col.unshift(pickN(5));
      col.forEach((v,y)=>a[6*y+x]=v)
    }
    hit=scan(a)
   }
   let reshuffle=!possible(a).length;
   st.a=reshuffle?freshMasks():a;st.turns--;st.hits+=gained;
   for(let [round,r] of stages.entries()){
     setTimeout(()=>{
       if(!area.isConnected)return;
       cue.textContent=(round?round+1+' 连消！ ':'消除 ')+r.hit.length+' 个';
       for(let n=0;n<36;n++)grid.children[n].innerHTML=masks[r.a[n]];
       r.hit.forEach(n=>grid.children[n].className='popping')
     },round*245)
   }
   setTimeout(()=>{
     if(!area.isConnected)return;
     paint();busy=false;
     cue.textContent=reshuffle?'没有可走的步数，已重新洗牌。':stages.length>1?'连消 '+gained+' 个！':'';
     if(st.hits>=goal)finish(true,'好眼力！共消除了 '+st.hits+' 个脸谱。');
     else if(st.turns<=0)finish(false,'消除了 '+st.hits+' 个脸谱，还差 '+(goal-st.hits)+' 个。')
   },245*stages.length)
 }
 function choose(n){
  if(busy)return;
  if(n===selected){selected=-1;paint();return}
  if(selected>=0&&Math.abs(n%6-selected%6)+Math.abs((n/6|0)-(selected/6|0))===1)return resolve(selected,n);
  selected=n;cue.textContent='';paint()
 }
 grid.onpointerdown=e=>{
  let b=e.target.closest('button');if(!b||busy)return;
  down={x:e.clientX,y:e.clientY,i:+b.dataset.cell};grid.setPointerCapture(e.pointerId)
 };
 grid.onpointerup=e=>{
  if(down===-1||busy)return;let {x,y,i}=down;down=-1;
  let dx=e.clientX-x,dy=e.clientY-y;
  if(Math.hypot(dx,dy)<13)return choose(i);
  let j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*6);
  if(j<0||j>=36||Math.abs(j%6-i%6)>1)return;
  resolve(i,j)
 };
 grid.onpointercancel=()=>down=-1;
 grid.onclick=e=>{if(e.detail===0&&e.target.closest('button'))choose(+e.target.closest('button').dataset.cell)};
 $('#resetMasks').onclick=replay;
 $('#hintMask').onclick=()=>{
   if(busy)return;selected=-1;paint();
   possible(st.a).forEach(i=>grid.children[i].classList.add('picked'));cue.textContent='试试交换这两个脸谱。'
 };
 paint();
 if(st.hits>=goal||!st.turns)finish(st.hits>=goal,'本局消除了 '+st.hits+' 个脸谱。')
}
const goodNames=['灯笼','金元宝','福橘','铜钱','锦鲤','梅花','如意结','团扇'];
const goods=[
'<path fill="#af1a14" d="M23 4h18v51H23z"/><path stroke="#cb5218" stroke-width="3" d="M26 50v10m6-10v12m6-12v10"/><rect x="8" y="10" width="48" height="38" rx="18" fill="#ef351a"/><ellipse cx="32" cy="29" rx="13" ry="19" stroke="#ffb336" stroke-width="3" fill="#fe6623"/><path stroke="#ffdb57" stroke-width="3" d="M32 11v35"/>',
'<path fill="#e59714" stroke="#a64b1b" stroke-width="2" d="M4 19Q14 38 60 19L47 50Q32 58 17 50Z"/><ellipse fill="#ffdc51" cx="32" cy="25" rx="29" ry="11"/><path fill="#f5a411" d="M9 25q23-13 46 0-23 15-46 0"/><circle fill="#ffcb35" cx="32" cy="21" r="14"/><ellipse cx="28" cy="16" rx="6" ry="4" fill="#fff8a2"/>',
'<circle cx="31" cy="36" r="22" fill="#f07e10"/><ellipse cx="27" cy="31" rx="17" ry="16" fill="#ffac13"/><path fill="#247657" d="M31 18Q35 1 54 6Q51 24 31 18M33 18Q15 18 15 5Q28 3 33 18"/><circle cx="19" cy="29" r="4" fill="#ffe781"/>',
'<circle cx="32" cy="32" r="25" fill="#b27a37" stroke="#6a4826" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="#e8ae47" stroke="#ffe490" stroke-width="3"/><path d="M24 24h16v16H24Z" fill="#684225" stroke="#ffdf73" stroke-width="3"/><path stroke="#a05320" stroke-width="4" d="M28 16h8m-8 32h8M16 28v8m32-8v8"/>',
'<path d="M10 24L4 13Q22 14 23 26Q34 13 57 32Q37 55 21 39Q16 49 3 50L10 36Z" fill="#df3a25"/><path d="M20 27Q33 9 53 28L60 32Q38 46 20 37Z" fill="#fd7043"/><path stroke="#ffe0a2" stroke-width="6" d="M29 20q10 11 0 20M40 21q9 10 0 18"/><circle fill="#392231" cx="51" cy="30" r="3"/>',
'<g fill="#ea5681">'+[0,72,144,216,288].map(a=>'<ellipse cx="32" cy="16" rx="12" ry="13" transform="rotate('+a+' 32 32)"/>').join('')+'</g><circle cx="32" cy="32" r="11" fill="#ffce52"/><circle cx="32" cy="32" r="6" fill="#af1d43"/>',
'<path d="M22 45v14m20-14v14" stroke="#b62629" stroke-width="7"/><path stroke="#bd2a24" stroke-width="6" fill="none" d="M32 5L54 27 32 49 10 27Z M21 16l22 22m-22 0 22-22"/><circle cx="32" cy="27" r="8" fill="#e78816" stroke="#ffe78d" stroke-width="3"/>',
'<path stroke="#8f4121" stroke-width="6" d="M32 26v36"/><circle cx="32" cy="25" r="21" fill="#258888" stroke="#154b50" stroke-width="3"/><path fill="#fff6dc" d="M11 24L24 13l11 13 5-5 12 11Q31 47 11 24"/><circle cx="40" cy="15" r="5" fill="#fbbc34"/>'
].map(art);
function blocks(a,b){return a.z>b.z&&Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1}
function newGoods(){
 const pieces=[];
 function tile(x,y,z){pieces.push({x,y,z,id:pieces.length})}
 for(let y=0;y<5;y++)for(let x=0;x<6;x++)if(!((x===0||x===5)&&(y===0||y===4)))tile(x,y,0);
 for(let y of [.5,2.5])for(let x of [.5,1.5,2.5,3.5,4.5])tile(x,y,1);
 for(let x of [1,2.5,4])tile(x,1,2);
 for(let x of [1,2.5,4])tile(x,3,2);
 // Assign sets along a legal removal order, interleaving two or three sets at a time.
 let rest=[...pieces],sets=[...shuffled([0,1,2,3,4,5,6,7]),...shuffled([0,1,2,3,4,5,6,7]).slice(0,6)];
 for(let size of [2,3,2,3,2,2]){
   let deal=shuffled(sets.splice(0,size).flatMap(k=>[k,k,k]));
   for(let k of deal){
    const free=rest.filter(b=>!rest.some(a=>blocks(a,b)));
    let t=free[pickN(free.length)];t.k=k;t.order=pieces.length-rest.length;rest=rest.filter(a=>a!==t)
   }
 }
 return {pieces,order:[]}
}
function stackGoods(area,id,replay,finish){
 const st=stash[id]??=newGoods();
 let ended=false;
 area.innerHTML='<p>点选没被压住的年货，凑齐 3 件相同的就能装箱。别让 7 个格子装满！</p><div id="tileBoard"></div><div id="rack"></div><div class="score"><span id="packed"></span><span id="capacity"></span></div><div class="buttons"><button id="startOver">重开</button><button id="undoTile">撤回</button><button id="tileHint" class="red">提示</button></div>';
 let board=$('#tileBoard'),rack=$('#rack');
 function draw(){
  let left=st.pieces.filter(p=>!st.order.includes(p.id)),tray=[];
  for(let n of st.order){
    let k=st.pieces[n].k;
    tray.push(k);if(tray.filter(x=>x===k).length===3)tray=tray.filter(x=>x!==k)
  }
  const available=left.filter(p=>!left.some(other=>blocks(other,p)));
  board.innerHTML=left.map(p=>{
   let enabled=available.includes(p);
   return '<button '+(enabled?'':'disabled ')+'style="left:'+((.7+p.x)*100/6.4)+'%;top:'+((.8+p.y-.08*p.z)*100/5.6)+'%;z-index:'+(p.z+1)+'" data-good="'+p.id+'" aria-label="'+goodNames[p.k]+'">'+goods[p.k]+'</button>'
  }).join('');
  tray.sort((a,b)=>a-b);
  rack.innerHTML=Array.from({length:7},(_,i)=>'<span>'+ (goods[tray[i]]||'')+'</span>').join('');
  $('#packed').textContent='装箱 '+(st.order.length-tray.length)/3+' / 14';
  $('#capacity').textContent='空位 '+(7-tray.length)+' / 7';
  $('#undoTile').disabled=!st.order.length;
  if(!left.length){ended=true;return finish(true,'十四箱年货都备齐了，祝你新岁平安！')}
  if(tray.length>=7){
    ended=true;finish(false,'格子装满了，撤回最后一件再想想。');
    let back=document.createElement('button');back.textContent='撤回一步';back.className='takeBack';
    area.querySelector('.finish').append(back);
    back.onclick=()=>{ended=false;stash[id]=st;area.querySelector('.finish').remove();st.order.pop();draw()};return
  }
  $('#tileHint').onclick=()=>{
    let rank=p=>tray.filter(k=>k===p.k).length*500+available.filter(b=>b.k===p.k).length*50-p.order;
    let b=available.sort((a,b)=>rank(b)-rank(a))[0];
    $$('[data-good]').forEach(el=>el.classList.toggle('spot',+el.dataset.good===b.id))
  }
 }
 board.onclick=e=>{let b=e.target.closest('button');if(!b||b.disabled||ended)return;st.order.push(+b.dataset.good);draw()};
 $('#startOver').onclick=replay;$('#undoTile').onclick=()=>{if(!ended){st.order.pop();draw()}};
 draw()
}
