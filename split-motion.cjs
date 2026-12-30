// Keep the Blender matrices lossless. Mobile loads the lion and stage before the crowd.
// Every part uses the original channel layout. Zero step denotes an omitted channel.
const fs=require('node:fs'),z=require('node:zlib'),path=require('node:path'),dir=path.join(__dirname,'assets');
const inflate=f=>z.gunzipSync(fs.readFileSync(path.join(dir,f+'.bin')));
const scene=inflate('fair'),all=inflate('dance');
const n=scene.readUInt32LE(12)*12;
if(all.length!==n*(8+288*2))throw Error('Unexpected animation layout');
let p=16;const performers=new Set();
for(let i=0;i<scene.readUInt32LE(0);i++)p+=9+6*(scene.readUInt32LE(p)+scene.readUInt32LE(p+4));
for(let i=0;i<scene.readUInt32LE(4);i++,p+=57){
 if([8,9].includes(scene[p+4]))performers.add(scene.readUInt16LE(p+2))
}
const parts=[Buffer.alloc(all.length),Buffer.alloc(all.length)];
for(let j=0;j<n;j++){
 const which=performers.has(Math.floor(j/12))?0:1;
 if(!all.readFloatLE(4*n+4*j))throw Error('Invalid animation step');
 for(const [start,length] of [[4*j,4],[4*n+4*j,4],[8*n+576*j,576]]){
    all.copy(parts[which],start,start,start+length)
 }
 if([0,5,10].includes(j%12))parts[1-which].writeFloatLE(1,4*j)
}
for(let [k,f] of ['show','crowd'].entries()){
 const data=z.gzipSync(parts[k],{level:9});fs.writeFileSync(path.join(dir,f+'.bin'),data);
 console.log(f,data.length)
}
