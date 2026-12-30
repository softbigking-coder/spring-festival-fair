'use strict';
const greetings=[
 ['小满','我踮起脚，就能看见狮子眨眼啦！','你也想吃一条糖做的小鱼吗？'],
 ['阿棠','我娘说，福字得留到最后贴。','瞧，年画里那条鱼快游出来了。'],
 ['圆圆','我把纸折了三回，剪出八朵花！','借我一双巧手，剪个春字吧。'],
 ['柳婶','围巾拢一拢，夜里风大。','今儿的窗花，隔着半条街都看得见。'],
 ['阿旺','刚才狮子朝我点头了！','等它一甩头，咱们一起叫好！'],
 ['豆豆','嘘，我在数狮子跳了几下。','哎呀，说着说着又数丢了！'],
 ['小青','红脸的面具一戴，我就是大将军！','哪张脸谱最像我？'],
 ['春桃','你听，鼓点又快起来了。','我爹在戏台边给我留了座。'],
 ['顾先生','一声锣响，好戏要开场喽。','戏看完了，我还想考考年画摊的掌柜。'],
 ['陈伯','去年这个时候，这儿还在下大雪呢。','今年带了孙女来，她净惦记那串糖人。'],
 ['阿梨','我想拿压岁钱买盏荷花灯。','白天看着像朵花，夜里一亮，花心里还有只小蛙！'],
 ['福叔','借过，刚买的年货还热乎着呢。','给你拜年啦！祝你出门遇喜。'],
 ['芸娘','我家窗子还缺一对喜鹊。','等剪好了，一边一只，正好。'],
 ['石头','我在等人，约好了在灯下见。','这么多盏灯，我忘了问是哪盏。'],
 ['阿喜','瞧那金鱼灯，尾巴跟真的似的！','我也想提一盏回去照路。'],
 ['少安','年画摊那道题，我想了一路。','只要画上有刀痕，就一定是手刻的吗？']
];
const speech=$('#npcTalk'),turns=walkers.map(()=>0),sellerId=walkers.length;
let speaking=-1,talkTimer;
const seller={hits:0,age:2,run:-1,gone:false,x:3.82,y:-6.32,z:0,heading:-.32,stride:0,lean:0,lift:0};
function projectFair(x,y,z){
 if(in3D){
  const p=at(x,y,z).project(camera);
  return [(1+p.x)*width/2,(1-p.y)*height/2]
 }
 const s=Math.sin(34*rad),c=Math.cos(34*rad),scale=1240*33/34/(33+y*c-(z-2.3)*s);
 return [flatX+flatScale*(660+x*scale),flatY+flatScale*(620-(y*s+(z-2.3)*c)*scale)]
}
function headPoint(i){
 if(i===sellerId){
  const {x,y,z,heading,lean}=seller;
  return projectFair(x+Math.sin(heading)*lean,y-Math.cos(heading)*lean,z+1.21)
 }
 const [bone,x,y,z,path]=walkers[i];
 if(!in3D){
  const f=(film.classList.contains('show')?film.currentTime:0)*6%72;
  const a=2*Math.floor(f),b=(a+2)%path.length;
  return [flatX+flatScale*mix(path[a],path[b],f%1),flatY+flatScale*mix(path[a+1],path[b+1],f%1)]
 }
 const row=j=>palette[j]*x+palette[j+1]*y+palette[j+2]*z+palette[j+3];
 return projectFair(row(12*bone),row(12*bone+4),row(12*bone+8))
}
function personScale(i,y){
 const z=i===sellerId?1.21:walkers[i][3];
 const unit=in3D?height/view.d:flatScale*1240/34;
 return unit*z*(1+clamp((y/height-.5)*1.3,-.24,.36))
}
function personAt(x,y){
 if(!ready)return -1;
 let score=1,who=-1;
 for(let i=0;i<=sellerId;i++){
  if(i===sellerId&&seller.gone)continue;
  const [px,py]=headPoint(i),h=personScale(i,py);
  const d=((x-px)/Math.max(11,.39*h))**2+((y-py-.31*h)/Math.max(14,.71*h))**2;
  if(d<score){score=d;who=i}
 }
 return who
}
function quietTalk(){clearTimeout(talkTimer);speaking=-1;speech.hidden=true}
function placeTalk(){
 if(speaking<0)return;
 const [x,y]=headPoint(speaking),w=speech.offsetWidth,h=speech.offsetHeight;
 const left=clamp(x-w/2,7,width-7-w),top=y-.36*personScale(speaking,y)-h-11;
 speech.style.visibility=x<0||x>width||y<0||y>height?'hidden':'visible';
 speech.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(Math.max(6,top))+'px,0)';
 speech.style.setProperty('--tail',clamp(x-left-7,12,w-26)+'px')
}
function say(i,name,line){
 quietTalk();speaking=i;speech.hidden=false;
 speech.className=i===sellerId?'shout':'';
 speech.querySelector('b').textContent=name;speech.querySelector('span').textContent=line;
 placeTalk();speech.classList.add('pop');talkTimer=setTimeout(quietTalk,3400)
}
function talkTo(i){
 if(i===sellerId){visit('shop',6);lampTap();return}
 const [name,...lines]=greetings[i];
 say(i,name,lines[turns[i]++%lines.length])
}
const lanternLines=[
 '城管来了，不卖了！',
 '嘘，先把灯吹了！',
 '买灯？我这是照路用的。',
 '价签？那是我写的灯谜！',
 '这几盏？全是我家的！',
 '别指了，人家往这儿看呢！',
 '劳驾，帮我挡一下！',
 '谁把我扁担藏起来了？',
 '坏了，真往这边走了！',
 '灯送你了，我先走一步！'
];
function lampLabel(){return seller.gone?'已收摊':'问摊主'}
function lampTap(){
 if(seller.gone)return;
 if(seller.run>=0){if(!playing)$('#pause').click();return}
 seller.hits++;seller.age=0;
 if(seller.hits===lanternLines.length){
  if(!playing)$('#pause').click();
  seller.run=0
 }
 if(!stamps.has(6))mark(6);
 refresh();say(sellerId,'花灯摊主',lanternLines[seller.hits-1])
}
function stepSeller(dt){
 const v=seller;
 if(v.gone)return;
 v.age+=dt;
 v.z=v.age<.38?.16*Math.sin(Math.PI*v.age/.38):0;
 v.lift=Math.max(0,1-v.age/.75);
 if(v.run<0)return;
 v.run+=dt;
 const t=Math.max(0,v.run-.32);
 if(t>2.4){
   v.gone=true;if(speaking===sellerId)quietTalk();refresh();return
 }
 const u=t/2.4,e=u*u*(2-u);
 v.x=3.82+5.35*e-.52*Math.sin(u*Math.PI);
 v.y=-6.32-4.24*u*(2-u);
 v.heading=mix(-.32,1.52,Math.min(1,u*1.5));
 v.lean=.29*Math.min(1,t*6);
 v.stride=Math.sin(t*21)*Math.min(1,t*8);
 v.z+=.13*Math.abs(v.stride)+.44*Math.sin(Math.PI*Math.min(1,t/.64));
 if(t>.61&&speaking===sellerId)quietTalk()
}
// Swing each limb in its original local plane before turning the whole body.
function poseSeller(){
 if(!groups[12]||!groups[12].visible&&seller.gone)return;
 if(seller.run<0&&seller.age>1&&groups[12].userData.atRest)return;
 groups[12].userData.atRest=seller.run<0&&seller.age>1;
 const v=seller;
 const shift=(...p)=>new T.Matrix4().makeTranslation(...p);
 const base=shift(v.x,v.y,v.z).multiply(new T.Matrix4().makeRotationZ(v.heading+32*rad))
   .multiply(new T.Matrix4().makeRotationAxis(at(.84805,-.52992,0).normalize(),-v.lean))
   .multiply(shift(-5.385,4.93,0));
 const swing=[null,[5.28,-4.82,.38,.94*v.stride],[5.51,-4.97,.38,-.94*v.stride],
   [5.19,-4.81,.78,-v.stride-.68*v.lift],[5.56,-5.08,.87,v.stride-.97*v.lift]];
 swing.forEach((pivot,i)=>{
  const obj=groups[i+12];obj.visible=!v.gone;obj.matrixAutoUpdate=false;
  obj.matrix.copy(base);
  if(pivot){
   const [x,y,z,r]=pivot;
   obj.matrix.multiply(shift(x,y,z)).multiply(new T.Matrix4().makeRotationAxis(at(.84805,-.52992,0).normalize(),r)).multiply(shift(-x,-y,-z))
  }
  obj.matrixWorldNeedsUpdate=true
 })
}

// The preview is pre-rendered. Draw the moving seller on its transparent effects canvas.
function drawPeople(){
 const v=seller,g=pen;
 if(!v.gone&&(!in3D||v.run>.32)){
  const [px,py]=projectFair(v.x,v.y,0),u=personScale(sellerId,py)/1.21;
  const oval=(x,y,a,b,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()};
  g.save();g.translate(px,py);g.scale(u,u);
  if(v.run>.32){
   for(let j=0;j<6;j++){
    const t=((v.run-.32)*2.8+j/6)%1;
    g.globalAlpha=.64*(1-t);
    oval(-Math.sin(v.heading)*t*1.65+.14*Math.sin(j*5),-Math.cos(v.heading)*t*1.1-t*.24,.05+.12*t,.05+.08*t,'#ffedce')
   }
   g.globalAlpha=1
  }
  if(!in3D){
   oval(0,0,.38,.1,'#36132a60');g.translate(0,-v.z);g.rotate(v.lean*.68);
   for(const side of [-1,1]){
    g.save();g.translate(.1*side,-.39);g.rotate(-side*v.stride);
    oval(0,.18,.094,.2,'#43475d');oval(.025,.34,.13,.073,'#322639');g.restore();
    g.save();g.translate(.22*side,-.79);g.rotate(-side*(.25-v.stride+v.lift*1.6));
    oval(0,.14,.1,.22,'#ae4661');oval(0,.35,.09,.09,'#ffcea1');g.restore()
   }
   oval(0,-.58,.29,.35,'#ae4055');oval(0,-.86,.29,.086,'#f2ad42');
   for(let i=0;i<3;i++)oval(0,-.72+i*.14,.027,.027,'#ffd161');
   oval(0,-1.22,.36,.36,'#312338');oval(.05*Math.sin(v.heading),-1.12,.31,.286,'#ffd2a5');
   oval(-.035,-1.34,.30,.13,'#302137');
   for(const side of [-1,1]){
    oval(.33*side,-1.17,.074,.118,'#bd3841');
    oval(.115*side+.11*Math.sin(v.heading),-1.12,.026,.042,'#401d28');
    oval(.18*side,-1.04,.05,.026,'#f48271')
   }
   oval(.08*Math.sin(v.heading),-.992,.042,.024+v.lift*.04,'#9c372f')
  }
  g.restore()
 }
 placeTalk()
}
