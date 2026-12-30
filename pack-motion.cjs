// Repack every 24 fps pose without any resampling or float conversion.
// Keep the original minima and scales, and group high and low derivative bytes.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const asset=name=>path.join(__dirname,'assets',name);
const input=z.gunzipSync(fs.readFileSync(asset('dance.bin')));
const frames=288,channels=input.length/(8+2*frames);
if(!Number.isInteger(channels))throw Error('Unexpected pose layout');
const result=Buffer.from(input),start=channels*8,count=channels*frames;
for(let i=0;i<channels;i++){
 let last=0,diff=0;
 for(let f=0;f<frames;f++){
   const p=i*frames+f;
   const speed=input.readInt16LE(start+2*p);
   const delta=speed-last;
   const change=((delta-diff)<<16)>>16;
   const signed=(change<<1)^(change>>15);
   result[start+p]=signed&255;
   result[start+count+p]=signed>>>8;
   diff=delta;last=speed
 }
}
const output=z.gzipSync(result,{level:9});
fs.writeFileSync(asset('actors.bin'),output);
console.log('Actors',channels/12,'Frames',frames,'Bytes',output.length);
