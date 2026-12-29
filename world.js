'use strict';
const T=THREE, $=s=>document.querySelector(s), allEls=s=>[...document.querySelectorAll(s)];
const canvas=$('#world'), fx=$('#fx'), pen=fx.getContext('2d');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t, rad=Math.PI/180;
let width=innerWidth,height=innerHeight,dpr=1,ready=false,playing=true,clock=0,prev=0,mode='all',chosen=0,hover=0;
let renderer,camera,scene,groups=[],mat,tex,palette,sequence,bones,halos,shadow,shcam,shade,shadowN=0;
const target={x:0,y:0,z:2.5,d:18,p:26,a:0},view={...target};
const at=(x,y,z)=>new T.Vector3(x,y,z);
const vertex=`
attribute vec4 tint;
attribute vec2 meta;
uniform highp sampler2D poses;
uniform float boneN;
varying vec4 pigment;
varying vec3 w,norm;
varying float soft;
void main(){
 vec3 p=position;
 vec3 n=normal;
 if(meta.x>.5){
 float v=(meta.x+.5)/boneN;
 vec4 a=texture2D(poses,vec2(.16666667,v)),b=texture2D(poses,vec2(.5,v)),c=texture2D(poses,vec2(.83333333,v));
 vec4 P=vec4(p,1.);
 p=vec3(dot(a,P),dot(b,P),dot(c,P));
 n=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));
 }
 w=p;norm=n;soft=meta.y;pigment=tint;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragment=`
varying vec4 pigment;
varying vec3 w,norm;
varying float soft;
uniform mat4 sunVP;
uniform sampler2D depthImg;
uniform float lit;
float shade(vec3 p){
 vec3 uv=(sunVP*vec4(p,1.)).xyz*.5+.5;
 vec2 dx=vec2(.00062,0.);
 float l=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 l+=step(uv.z-.00095,texture2D(depthImg,uv.xy+dx*float(i)+dx.yx*float(j)).x);
 }
 return l/9.;
}
float pool(vec2 v){return 1./(1.+dot(v,v));}
void main(){
 vec3 N=normalize(cross(dFdx(w),dFdy(w)));
 if(soft>.5 && dot(norm,norm)>.001)N=normalize(norm)*(gl_FrontFacing?1.:-1.);
 vec3 E=normalize(cameraPosition-w);
 float k=pigment.a;vec3 c=pigment.rgb;
 float ao=shade(w+N*.018);
 float up=max(0.,N.z);
 float key=max(0.,dot(N,normalize(vec3(-.42,-.66,1.))));
 float moon=max(0.,dot(N,normalize(vec3(.53,.52,.82))));
 float rim=pow(1.-max(0.,dot(N,E)),3.);
 vec2 q=vec2(abs(w.x),w.y);
 float warm=pool((q-vec2(4.7,-6.4))*.65)+pool((q-vec2(4.9,-1.2))*.64)+pool((q-vec2(4.8,3.))*.65)+pool((q-vec2(2.4,7.))*.57);
 warm*=1.1-smoothstep(2.,6.4,w.z);
 vec3 ambient=vec3(.47,.43,.56)+vec3(.06,.10,.19)*up;
 vec3 light=ambient+vec3(.58,.47,.32)*key*(.16+.84*ao)+vec3(.19,.24,.34)*moon*moon;
 light+=vec3(.48,.21,.075)*warm*(.52+.48*ao);
 vec3 col=c*light+vec3(.032,.012,.030)+vec3(.22,.16,.18)*rim*(.20+moon);
 col+=vec3(.15,.055,.012)*warm*warm*max(0.,N.z);
 if(k>3.5 && k<4.5){
 float grain=fract(sin(dot(floor(w.xy*75.),vec2(25.17,17.71)))*15.07);
 col=c*(vec3(.55,.58,.86)*(.66+.37*ao)+warm*vec3(.59,.27,.12)*(.55+.45*ao))+vec3(.03,.01,.04)+.016*grain;
 col+=vec3(.18,.09,.035)*exp(-2.2*abs(q.x-2.42))*(.6+.4*cos(7.*w.y))*warm;
 }
 if(k>0.5&&k<3.5){
 float bright=pow(max(dot(N,E),0.),1.6);
 col=k<1.5?vec3(1.,.17,.025)+bright*vec3(.2,.41,.105):vec3(1.,.45,.075)+bright*vec3(.2,.36,.25);
 if(k>2.5)col=vec3(1.,.72,.31);
 }
 if(k>4.5)col=c*1.1;
 col+=lit*vec3(.18,.1,.02);
 gl_FragColor=vec4(col,1.);
}`;
async function unpack(name){
 let bytes;
 if(window.offlineFair){bytes=Uint8Array.from(atob(offlineFair[name]),ch=>ch.charCodeAt(0))}
 else {
   let r;
   for(let j=0;j<3;j++){
     try {r=await fetch('assets/'+name+'.bin?v=2');if(!r.ok)throw Error(r.status);bytes=new Uint8Array(await r.arrayBuffer());break;}
     catch(e){if(j===2)throw e;await new Promise(res=>setTimeout(res,300*(j+1)))}
   }
 }
 if(bytes[0]===31&&bytes[1]===139)return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 return bytes.buffer
}
function build(buf){
 let dv=new DataView(buf),ptr=0;
 const u=()=>dv.getUint8(ptr++),s=()=>dv.getUint16((ptr+=2)-2,true),i=()=>dv.getUint32((ptr+=4)-4,true),f=()=>dv.getFloat32((ptr+=4)-4,true);
 const count=i(),total=i(),lightCount=i();bones=i();
 const mesh=[],buckets=Array.from({length:12},()=>[]);
 for(let m=0;m<count;m++){
  const n=i(),t=i(),sm=u(),xyz=new Float32Array(n*3),idx=new Uint16Array(t*3);
  for(let j=0;j<xyz.length;j++)xyz[j]=s()/65535;
  for(let j=0;j<idx.length;j++)idx[j]=s();
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeVertexNormals();
  mesh.push({n,xyz,idx,sm,norm:geo.attributes.normal.array});
 }
 for(let j=0;j<total;j++){
  let g=mesh[s()],b=s(),id=u(),col=[u()/255,u()/255,u()/255,u()];
  let M=new T.Matrix4().set(f(),f(),f(),f(),f(),f(),f(),f(),f(),f(),f(),f(),0,0,0,1);
  buckets[id].push({g,b,col,M})
 }
 palette=new Float32Array(bones*12);
 for(let j=0;j<bones;j++)palette[j*12]=palette[j*12+5]=palette[j*12+10]=1;
 tex=new T.DataTexture(palette,3,bones,T.RGBAFormat,T.FloatType);tex.needsUpdate=true;
 shadow=new T.WebGLRenderTarget(1536,1536,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 shadow.depthTexture=new T.DepthTexture(1536,1536,T.UnsignedIntType);
 shcam=new T.OrthographicCamera(-17,17,17,-17,.1,62);
 shcam.up.set(0,0,1);shcam.position.set(-10,-16,24);shcam.lookAt(0,0,0);shcam.updateMatrixWorld();
 const uniforms={poses:{value:tex},boneN:{value:bones},depthImg:{value:shadow.depthTexture},sunVP:{value:new T.Matrix4().multiplyMatrices(shcam.projectionMatrix,shcam.matrixWorldInverse)},lit:{value:0}};
 shade=new T.ShaderMaterial({uniforms:{poses:uniforms.poses,boneN:uniforms.boneN},vertexShader:vertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide,colorWrite:false});
 for(let j=0;j<buckets.length;j++){
  let records=buckets[j],num=0,len=0;
  for(let {g} of records){num+=g.n;len+=g.idx.length}
  if(!num)continue;
  let xyz=new Float32Array(num*3),nn=new Float32Array(num*3),meta=new Float32Array(num*2),cols=new Float32Array(num*4),index=new Uint32Array(len);
  let off=0,k=0;
  const v=new T.Vector3(),nM=new T.Matrix3();
  for(let {g,b,col,M} of records){
   nM.getNormalMatrix(M);
   for(let l=0;l<g.n;l++){
    let a=l+off;
    v.fromArray(g.xyz,l*3).applyMatrix4(M).toArray(xyz,a*3);
    v.fromArray(g.norm,l*3).applyNormalMatrix(nM).toArray(nn,a*3);
    cols.set(col,a*4);meta[a*2]=b;meta[a*2+1]=g.sm;
   }
   const flip=M.determinant()<0;
   for(let l=0;l<g.idx.length;l+=3){index[k++]=off+g.idx[l];index[k++]=off+g.idx[l+(flip?2:1)];index[k++]=off+g.idx[l+(flip?1:2)]}
   off+=g.n;
  }
  let geo=new T.BufferGeometry();
  for(let [key,arr,dim] of [['position',xyz,3],['normal',nn,3],['tint',cols,4],['meta',meta,2]])geo.setAttribute(key,new T.BufferAttribute(arr,dim));
  geo.setIndex(new T.BufferAttribute(index,1));
  let m=new T.ShaderMaterial({uniforms:{...uniforms,lit:{value:0}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
  const obj=new T.Mesh(geo,m);obj.frustumCulled=false;obj.userData.id=j;
  groups[j]=obj;scene.add(obj);
 }
 const pos=[],color=[];
 for(let j=0;j<lightCount;j++){
  let x=f(),y=f(),z=f(),l=u(),id=u(); if(id===10)continue;
  pos.push(x,y-.24,z+.11);color.push(1,l===1?.21:.48,l===1?.035:.09)
 }
 const dots=new T.BufferGeometry();
 dots.setAttribute('position',new T.Float32BufferAttribute(pos,3));dots.setAttribute('glow',new T.Float32BufferAttribute(color,3));
 halos=new T.Points(dots,new T.ShaderMaterial({uniforms:{scale:{value:1}},vertexShader:`
 uniform float scale;attribute vec3 glow;varying vec3 hue;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;hue=glow;gl_PointSize=clamp(scale/-p.z,6.,300.);}`,
 fragmentShader:`varying vec3 hue;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(hue,.57*pow(max(0.,1.-r),3.2));}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 halos.renderOrder=2;scene.add(halos);
}
function motion(buf){
 const n=bones*12,low=new Float32Array(buf,0,n),step=new Float32Array(buf,n*4,n),d=new Uint16Array(buf,n*8);
 sequence=new Float32Array(n*288);
 for(let j=0;j<n;j++){
  let q=0;
  for(let a=0;a<288;a++){q=(q+d[j*288+a])&65535;sequence[a*n+j]=low[j]+step[j]*q}
 }
}
function aim(){
 camera.aspect=width/height;
 const D=view.depth||33,ang=view.a*rad,pitch=view.p*rad,xy=D*Math.cos(pitch);
 camera.position.set(view.x+Math.sin(ang)*xy,view.y-Math.cos(ang)*xy,view.z+D*Math.sin(pitch));
 camera.lookAt(view.x,view.y,view.z);
 camera.fov=2*Math.atan(view.d/(2*D))/rad;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(halos)halos.material.uniforms.scale.value=2.8*height*dpr*D/view.d
}
function drawWorld(){
 if(sequence&&playing){
  let a=clock*24%288,n=bones*12,p=(a|0)*n,q=((a|0)+1)%288*n,u=a%1;
  for(let j=0;j<n;j++)palette[j]=mix(sequence[p+j],sequence[q+j],u);
  tex.needsUpdate=true
 }
 for(let j=1;j<=9;j++){
  let active=(mode==='shop'&&chosen+1===j)||(j===8&&mode==='lion')||(j===9&&mode==='stage');
  groups[j].material.uniforms.lit.value=j===hover?.8:active?.6+.27*Math.sin(clock*4):0
 }
 if(shadowN++%3===0){
   scene.overrideMaterial=shade;halos.visible=false;renderer.setRenderTarget(shadow);renderer.render(scene,shcam);
   renderer.setRenderTarget(null);scene.overrideMaterial=null;halos.visible=true;
 }
 renderer.render(scene,camera)
}
async function init(){
 try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  scene=new T.Scene();camera=new T.PerspectiveCamera(30,width/height,.1,90);camera.up.set(0,0,1);
  resize();
  let shape=unpack('fair'),data=unpack('dance');
  build(await shape);ready=true;aim();drawWorld();
  document.body.classList.add('ready');
  requestAnimationFrame(loop);
  motion(await data)
 }catch(e){
  console.error(e);$('#load').innerHTML='<span>庙会加载遇到困难</span><button onclick="location.reload()">重新加载</button>';
  $('#load').style.cssText='opacity:1;visibility:visible;pointer-events:auto'
 }
}
