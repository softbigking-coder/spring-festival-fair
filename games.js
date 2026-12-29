'use strict';
const gameNames={0:'合成糖人',1:'叠叠消',3:'剪窗花',5:'脸谱消消乐'};
const stash={};
const pickN=n=>Math.floor(Math.random()*n);
function shuffled(arr){let b=[...arr];for(let i=b.length-1;i>0;i--){let k=pickN(i+1);[b[i],b[k]]=[b[k],b[i]]}return b}
function mark(i){
 stamps.add(i);try{localStorage.setItem('changan-stamps-v1',JSON.stringify([...stamps]))}catch{}
 refresh()
}
function playStall(i){
 const title={0:'合成大糖人',1:'年货叠叠消',3:'巧手剪窗花',5:'脸谱消消乐'}[i];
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
 if(i===0)sugarGame(area,i,replay,finish);
 if(i===3)cutPaper(area,i,replay);
 if(i===5)matchMasks(area,i,replay,finish);
 if(i===1)stackGoods(area,i,replay,finish)
}
function cutPaper(area,id,replay){
 const st=stash[id]??={cuts:[],tool:0,open:false};
 area.innerHTML='<p id="cutInfo"></p><div class="cutboard"><canvas id="paperArt" width="1024" height="1024" aria-label="在折好的红纸上点按或划剪，按回车也可剪一刀" tabindex="0"></canvas></div><div id="cutTools" class="buttons">'+['柳叶','菱花','圆孔'].map((x,i)=>'<button data-tool="'+i+'"><b></b>'+x+'</button>').join('')+'</div><div id="cutBtns" class="buttons"><button id="undoCut">撤销</button><button id="newCut">重剪</button><button class="red" id="unfold">展开窗花</button><button id="cutExit">继续逛</button></div>';
 const el=$('#paperArt'),g=el.getContext('2d'),leaf=document.createElement('canvas');
 leaf.width=512;leaf.height=420;
 const c=leaf.getContext('2d',{willReadFrequently:true}),pi=Math.PI,A=pi/8,S=1.73,Y=930;
 let start=null,pointer=-1,moving=false;
 function sector(temp){
  c.resetTransform();c.clearRect(0,0,512,420);c.translate(0,210);
  const red=c.createLinearGradient(0,0,470,100);
  red.addColorStop(0,'#a20c1b');red.addColorStop(.51,'#ef3a26');red.addColorStop(1,'#be0d1b');
  c.fillStyle=red;c.beginPath();c.moveTo(0,0);
  for(let j=0;j<=120;j++){
    let a=A*(j/60-1),r=465+18*Math.cos(16*a)-7*Math.cos(32*a);
    c.lineTo(r*Math.cos(a),r*Math.sin(a))
  }
  c.closePath();c.fill();
  if(!sector.outline){
   sector.outline=document.createElement('canvas');sector.outline.width=512;sector.outline.height=420;
   sector.outline.getContext('2d').drawImage(leaf,0,0)
  }
  c.save();
  c.globalCompositeOperation='destination-out';c.fillStyle='#fff';
  function hole(x,y,u,v,t){
    let dx=u-x,dy=v-y,l=Math.hypot(dx,dy),w=l<12?[42,26,17][t]:l/2+8;
    c.save();c.translate((x+u)/2,(y+v)/2);c.rotate(l>12?Math.atan2(dy,dx):Math.atan2(y,x)+.26);
    c.beginPath();
    if(!t){c.moveTo(-w,0);c.quadraticCurveTo(0,26,w,0);c.quadraticCurveTo(0,-26,-w,0)}
    else if(t===1){c.moveTo(-w,0);c.lineTo(0,-18);c.lineTo(w,0);c.lineTo(0,18)}
    else c.ellipse(0,0,w,l<12?17:12,0,0,2*pi);
    c.closePath();c.fill();c.restore()
  }
  c.beginPath();c.ellipse(54,0,32,7,0,0,pi*2);c.fill();
  for(let a of [-.204,.204]){
    c.beginPath();c.ellipse(407*Math.cos(a),407*Math.sin(a),9,22,a,0,2*pi);c.fill()
  }
  for(let a of [-A,0,A]){
    c.beginPath();c.arc(440*Math.cos(a),440*Math.sin(a),8,0,2*pi);c.fill()
  }
  for(const cut of st.cuts)hole(...cut);
  if(temp)hole(...temp);
  c.restore()
 }
 function foldView(){
  g.resetTransform();g.clearRect(0,0,1024,1024);g.translate(512,Y);g.rotate(-pi/2);g.scale(S,S);
  for(let j=4;j>0;j--){
   g.save();g.rotate(-j*.022);g.translate(j*2,0);g.shadowColor='#58041388';g.shadowBlur=9;g.shadowOffsetX=3;g.shadowOffsetY=4;
   g.drawImage(leaf,0,-210);g.restore()
  }
  // All folded layers share the top cut, including the paper behind it.
  g.save();g.globalCompositeOperation='destination-out';g.drawImage(sector.outline,0,-210);g.restore();
  g.drawImage(leaf,0,-210);
  g.save();g.globalCompositeOperation='source-atop';
  const shine=g.createLinearGradient(205,-100,205,100);
  shine.addColorStop(0,'#ff950a00');shine.addColorStop(.49,'#ffcd8f40');shine.addColorStop(.5,'#70031620');shine.addColorStop(1,'#720e1510');
  g.fillStyle=shine;g.fillRect(0,-200,490,400);g.restore();
 }
 function openView(t){
  g.resetTransform();g.clearRect(0,0,1024,1024);
  let shift=Math.min(1,t/.25);shift=shift*shift*(3-2*shift);
  g.translate(512,Y+(512-Y)*shift);g.rotate(-pi/2);let scale=S-(S-1)*shift;g.scale(scale,scale);
  function layers(n){
    if(!n){g.drawImage(leaf,-.45,-210,513,420);return}
    layers(n-1);
    const u=Math.max(0,Math.min(1,(t-.25*n)*4));
    if(!u)return;
    let hinge=A*(2**n-1),x=Math.cos(pi*u);
    if(Math.abs(x)<.00001)return;
    g.save();g.rotate(hinge);g.scale(1,x);g.rotate(-hinge);
    g.globalAlpha=.72+.28*Math.abs(x);layers(n-1);g.restore()
  }
  layers(3)
 }
 function point(e){
   const r=el.getBoundingClientRect(),x=(Y-(e.clientY-r.top)/r.height*1024)/S,y=((e.clientX-r.left)/r.width*1024-512)/S;
   return [x,y]
 }
 function valid([x,y]){return x>=-2&&Math.abs(y)<Math.tan(A)*x+10&&Math.hypot(x,y)<489}
 function sync(){
   $('#cutInfo').textContent=st.open?'「喜」字福印已收下，可以保存你的窗花了。':'在折好的红纸上点按或划剪。已剪 '+st.cuts.length+' 刀'+(st.cuts.length<3?'，满 3 刀可展开。':'，可以展开了。');
   $('#cutTools').hidden=$('#undoCut').hidden=st.open;$('#cutExit').hidden=!st.open;$('#undoCut').disabled=!st.cuts.length;
   $('#cutExit').textContent=stamps.size===7?'看七福':'继续逛';
   $('#unfold').disabled=st.cuts.length<3;$('#unfold').textContent=st.open?'保存窗花':'展开窗花';
   allEls('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tool===st.tool));
   sector();if(st.open)openView(1);else foldView()
 }
 function add(cut){
  sector();let a=c.getImageData(0,0,512,420).data;
  sector(cut);let b=c.getImageData(0,0,512,420).data,count=0;
  for(let j=3;j<b.length;j+=4)if(a[j]>100&&b[j]<100)count++;
  if(count>=32){st.cuts.push(cut);sync()}
  else{sector();foldView();$('#cutInfo').textContent='这里剪空了，换块红色的地方试试。'}
 }
 el.onpointerdown=e=>{
   if(st.open||start||moving)return;
   let p=point(e);if(!valid(p)){$('#cutInfo').textContent='请在折好的红纸上落剪。';return}
   el.setPointerCapture(e.pointerId);pointer=e.pointerId;start=p
 };
 el.onpointermove=e=>{if(start&&pointer===e.pointerId){sector([...start,...point(e),st.tool]);foldView()}};
 el.onpointerup=e=>{if(start&&pointer===e.pointerId){add([...start,...point(e),st.tool]);start=null}};
 el.onpointercancel=()=>{if(start){start=null;sync()}};
 el.onkeydown=e=>{if(!moving&&!st.open&&['Enter',' '].includes(e.key)){e.preventDefault();let x=115+Math.random()*255,y=x*(Math.random()-.5)*.67;add([x,y,x,y,st.tool])}};
 allEls('[data-tool]').forEach(b=>b.onclick=()=>{st.tool=+b.dataset.tool;sync()});
 $('#newCut').onclick=replay;$('#undoCut').onclick=()=>{st.cuts.pop();sync()};
 $('#cutExit').onclick=()=>stamps.size===7?book():sheet.close();
 $('#unfold').onclick=()=>{
   if(moving)return;
   if(st.open){let link=document.createElement('a');link.download='喜迎新春-我的窗花.png';link.href=el.toDataURL('image/png');link.click();return}
   moving=true;st.open=true;mark(id);sector();
   $('#cutInfo').textContent='展开窗花…';$('#cutTools').hidden=true;$('#undoCut').hidden=true;$('#unfold').disabled=true;
   let then=performance.now();
   function turn(now){
     if(!area.isConnected)return;
     let t=Math.min(1,Math.max(0,(now-then)/1440));
     openView(t);
     if(t<1)requestAnimationFrame(turn);else{moving=false;sync()}
   }
   requestAnimationFrame(turn)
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
const goodNames=['灯笼','金元宝','福橘','铜钱','锦鲤','梅花','如意结','团扇','福卷','锦囊','糖果','腰鼓'];
const goods=[
'<path fill="#af1a14" d="M23 4h18v51H23z"/><path stroke="#cb5218" stroke-width="3" d="M26 50v10m6-10v12m6-12v10"/><rect x="8" y="10" width="48" height="38" rx="18" fill="#ef351a"/><ellipse cx="32" cy="29" rx="13" ry="19" stroke="#ffb336" stroke-width="3" fill="#fe6623"/><path stroke="#ffdb57" stroke-width="3" d="M32 11v35"/>',
'<path fill="#e59714" stroke="#a64b1b" stroke-width="2" d="M4 19Q14 38 60 19L47 50Q32 58 17 50Z"/><ellipse fill="#ffdc51" cx="32" cy="25" rx="29" ry="11"/><path fill="#f5a411" d="M9 25q23-13 46 0-23 15-46 0"/><circle fill="#ffcb35" cx="32" cy="21" r="14"/><ellipse cx="28" cy="16" rx="6" ry="4" fill="#fff8a2"/>',
'<circle cx="31" cy="36" r="22" fill="#f07e10"/><ellipse cx="27" cy="31" rx="17" ry="16" fill="#ffac13"/><path fill="#247657" d="M31 18Q35 1 54 6Q51 24 31 18M33 18Q15 18 15 5Q28 3 33 18"/><circle cx="19" cy="29" r="4" fill="#ffe781"/>',
'<circle cx="32" cy="32" r="25" fill="#b27a37" stroke="#6a4826" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="#e8ae47" stroke="#ffe490" stroke-width="3"/><path d="M24 24h16v16H24Z" fill="#684225" stroke="#ffdf73" stroke-width="3"/><path stroke="#a05320" stroke-width="4" d="M28 16h8m-8 32h8M16 28v8m32-8v8"/>',
'<path d="M10 24L4 13Q22 14 23 26Q34 13 57 32Q37 55 21 39Q16 49 3 50L10 36Z" fill="#df3a25"/><path d="M20 27Q33 9 53 28L60 32Q38 46 20 37Z" fill="#fd7043"/><path stroke="#ffe0a2" stroke-width="6" d="M29 20q10 11 0 20M40 21q9 10 0 18"/><circle fill="#392231" cx="51" cy="30" r="3"/>',
'<g fill="#ea5681">'+[0,72,144,216,288].map(a=>'<ellipse cx="32" cy="16" rx="12" ry="13" transform="rotate('+a+' 32 32)"/>').join('')+'</g><circle cx="32" cy="32" r="11" fill="#ffce52"/><circle cx="32" cy="32" r="6" fill="#af1d43"/>',
'<path d="M22 45v14m20-14v14" stroke="#b62629" stroke-width="7"/><path stroke="#bd2a24" stroke-width="6" fill="none" d="M32 5L54 27 32 49 10 27Z M21 16l22 22m-22 0 22-22"/><circle cx="32" cy="27" r="8" fill="#e78816" stroke="#ffe78d" stroke-width="3"/>',
'<path stroke="#8f4121" stroke-width="6" d="M32 26v36"/><circle cx="32" cy="25" r="21" fill="#258888" stroke="#154b50" stroke-width="3"/><path fill="#fff6dc" d="M11 24L24 13l11 13 5-5 12 11Q31 47 11 24"/><circle cx="40" cy="15" r="5" fill="#fbbc34"/>',
'<rect x="12" y="10" width="39" height="43" rx="4" fill="#e33423"/><path d="M8 10h48M8 53h48" stroke="#7e391f" stroke-width="7" stroke-linecap="round"/><path d="M32 15l15 17-15 16-15-16Z" fill="#ffdc70"/><text x="32" y="39" font-size="17" font-weight="bold" text-anchor="middle" fill="#9c1d0a">福</text>',
'<path fill="#6551b5" d="M24 22 17 6l30 1-8 15C68 51 47 57 32 57S-2 49 24 22"/><path d="M21 20h23" stroke="#efad38" stroke-width="6"/><circle fill="#ffcd57" cx="32" cy="38" r="12"/><path fill="#814225" d="M27 33h10v10H27z"/>',
'<path fill="#51a5d8" d="M4 11 27 28 8 39ZM57 52 36 36 52 24Z"/><g transform="rotate(-31 32 32)"><rect x="17" y="15" width="30" height="34" rx="11" fill="#1672b1"/><path d="M21 23h22m-22 9h22m-22 9h22" stroke="white" stroke-width="5"/></g>',
'<rect fill="#a71f2c" x="7" y="21" width="50" height="28" rx="8"/><ellipse cx="32" cy="45" rx="25" ry="10" fill="#f95434"/><path fill="#c43123" d="M7 24v18q25 17 50 0V24"/><ellipse cx="32" cy="24" rx="25" ry="13" stroke="#b56925" stroke-width="3" fill="#ffdfa3"/><path stroke="#653725" stroke-width="4" stroke-linecap="round" d="M10 6l24 18M53 6 29 28"/><path d="M17 39l3 6 4-5m15 0 4 5 4-6" fill="none" stroke="#ffd34d" stroke-width="3"/>'
].map(art);
function blocks(a,b){return a.z>b.z&&Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1}
function newGoods(){
 const pieces=[];
 function tile(x,y,z){pieces.push({x,y,z,id:pieces.length})}
 for(let y=0;y<5;y++)for(let x=0;x<6;x++)tile(x,y,0);
 for(let y=0;y<4;y++)for(let x=0;x<5;x++)if(x!==2||y===0||y===3)tile(x+.5,y+.5,1);
 for(let y=1;y<=3;y++)for(let x=1;x<=4;x++)tile(x,y,2);
 for(let x of [.5,1.5,3.5,4.5])for(let y of [1.5,2.5])tile(x,y,3);
 for(let x of [1,2,3,4])tile(x,2,4);
 // Generate a legal path first, then assign the goods without exceeding six occupied slots.
 let rest=[...pieces],types=Array.from({length:goods.length},(_,k)=>k);
 for(let pass=0;pass<2;pass++){
   let deck=shuffled(types);
   for(let batch=0;batch<3;batch++){
     let [a,b,c,d]=deck.splice(0,4);
     const order=pickN(2)?[a,b,c,d,b,a,b,c,a,d,d,c]:[a,b,c,b,d,c,c,d,a,a,b,d];
     for(let k of order){
       let open=rest.filter(p=>!rest.some(upper=>blocks(upper,p)));
       let p=open[pickN(open.length)];p.k=k;p.order=pieces.length-rest.length;
       rest=rest.filter(q=>q!==p)
     }
   }
 }
 return {pieces,order:[],undo:2}
}
function stackGoods(area,id,replay,finish){
 const st=stash[id]??=newGoods();
 let ended=false;
 area.innerHTML='<p>五层年货，凑齐 3 件相同的装箱。只能拿没被压住的，7 格装满就输了。</p><div id="tileBoard"></div><div id="rack"></div><div class="score"><span id="packed"></span><span id="capacity"></span></div><div class="buttons"><button id="startOver">重开</button><button id="undoTile" class="red"></button></div>';
 const board=$('#tileBoard'),rack=$('#rack');
 function undo(){
    if(!st.undo||!st.order.length)return;
    ended=false;stash[id]=st;area.querySelector('.finish')?.remove();st.order.pop();st.undo--;draw()
 }
 function draw(){
  let left=st.pieces.filter(p=>!st.order.includes(p.id)),tray=[];
  for(let n of st.order){
    let k=st.pieces[n].k;
    tray.push(k);if(tray.filter(x=>x===k).length===3)tray=tray.filter(x=>x!==k)
  }
  const available=left.filter(p=>!left.some(other=>blocks(other,p)));
  board.innerHTML=left.map(p=>{
   let enabled=available.includes(p);
   return '<button '+(enabled?'':'disabled ')+'style="left:'+((.7+p.x)*100/6.4)+'%;top:'+((.88+p.y-.075*p.z)*100/5.6)+'%;z-index:'+(p.z+1)+'" data-good="'+p.id+'" aria-label="'+goodNames[p.k]+'">'+goods[p.k]+'</button>'
  }).join('');
  tray.sort((a,b)=>a-b);
  rack.innerHTML=Array.from({length:7},(_,i)=>'<span>'+ (goods[tray[i]]||'')+'</span>').join('');
  $('#packed').textContent='装箱 '+(st.order.length-tray.length)/3+' / '+st.pieces.length/3;
  $('#capacity').textContent='空位 '+(7-tray.length)+' / 7';
  $('#undoTile').disabled=!st.order.length||!st.undo;
  $('#undoTile').textContent='撤回（剩 '+st.undo+' 次）';
  if(!left.length){ended=true;return finish(true,'二十四箱年货都备齐了，祝你新岁平安！')}
  if(tray.length>=7){
    ended=true;finish(false,st.undo?'格子满了，还可撤回 '+st.undo+' 次。':'格子满了，试试先清掉挡住两层的牌。');
    if(st.undo){
     let back=document.createElement('button');back.textContent='撤回一步';back.className='takeBack';
     area.querySelector('.finish').append(back);back.onclick=undo
    }
  }
 }
 board.onclick=e=>{let b=e.target.closest('button');if(!b||b.disabled||ended)return;st.order.push(+b.dataset.good);draw()};
 $('#startOver').onclick=replay;$('#undoTile').onclick=undo;
 draw()
}
