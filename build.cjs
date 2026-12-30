// npm install && node build.cjs. The normal entry works even if every subrequest stalls.
const fs=require('node:fs'),path=require('node:path');
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const binary=f=>fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
function build(offline=false,modules=__dirname){
 const bundler=require(require.resolve('esbuild',{paths:[modules]}));
 const target=['chrome64','safari12'];
 const gzip=bundler.buildSync({stdin:{contents:"import {gunzipSync} from 'fflate';window.fairInflate=gunzipSync;",resolveDir:modules},bundle:true,minify:true,target,write:false}).outputFiles[0].text;
 const scripts=['audio.js','world.js','sugar.js','games.js','fair.js','entry.js','locations.js','people.js'].map(source).join('\n;\n');
 // Keep classic script bindings so the inline start call can run after the preview arrives.
 const js=bundler.transformSync(scripts,{target,minifyWhitespace:true,minifySyntax:true,charset:'utf8'}).code;
 const style=['fair.css','games.css','people.css'].map(source).join('\n').replace(/[^{};]+:[^{};]*?dvh[^{};]*(?=[;}])/g,value=>value.replace(/dvh/g,'vh')+';'+value);
 const css=bundler.transformSync(style,{loader:'css',target,minify:true,charset:'utf8'}).code;
 const payload=offline?'window.offlineFair='+JSON.stringify({fair:binary('fair.bin'),actors:binary('actors.bin'),bounce:binary('bounce.wav')})+';\n'+source('assets/three160.min.js')+'\n':'';
 let html=source('page.template')
   .replace('/*FAIR_STYLES*/',()=>css)
   .replace('/*FAIR_APP*/',()=>payload+'\n'+gzip+'\n;'+js)
   .replace('COVER_WEBP',()=>binary('fair-poster.webp'));
 if(offline)html=html.replace('data-film="assets/fair-motion.mp4?v=8"',()=> 'data-film="data:video/mp4;base64,'+binary('fair-motion.mp4')+'"').replace(/src="assets\/gong-xi-fa-cai\.mp3[^"]*"/,()=> 'src="data:audio/mpeg;base64,'+binary('gong-xi-fa-cai.mp3')+'"');
 return html;
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'index.html'),build());
module.exports=build;
