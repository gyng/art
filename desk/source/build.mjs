// Joins src/ into one module (desk.js) and a folder with a page that is all scene (dist/).
// When a page for a console stands beside this folder (../app), its pages with everything inside are built too.
// Needs rolldown: from node_modules here, or from ../../web when that is there. `node build.mjs --plain` keeps the code readable, for the tests that break it on purpose.
import fs from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const D=import.meta.dirname,read=f=>fs.readFileSync(`${D}/${f}`,'utf8'),plain=process.argv.includes('--plain');
const find=n=>{for(const u of ['package.json','../../web/package.json'])try{return createRequire(new URL(u,import.meta.url)).resolve(n)}catch{}throw Error(`${n} is missing: npm install`)},{rolldown}=await import(pathToFileURL(find('rolldown')).href);

// shader text: no comments, no space that GLSL does not need; a line that starts with # keeps its end
const glsl=s=>s.replace(/\/\/[^\n]*/g,'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l[0]=='#'?`\n${l}\n`:l+' ').join('').replace(/\n\n+/g,'\n').replace(/ *([{}();,=+*\/<>?:&|]) */g,(m,c)=>c).replace(/^\n(?=#version)/,'');
const shaders={name:'glsl',transform:(code,id)=>id.endsWith('shaders.js')&&!plain?code.replace(/`[^`]*`/g,t=>'`'+glsl(t.slice(1,-1))+'`'):null};
const b=await rolldown({input:`${D}/src/piece.js`,plugins:[shaders]});const {output:[{code}]}=await b.generate({format:'es',minify:plain?false:{mangle:true,codegen:true,compress:false},comments:false});await b.close();
// the version says which sources and pictures made it: the number from package.json and the start of a checksum over them
const sha=b=>createHash('sha256').update(b).digest('hex'),pics=['geo.webp','light.webp','tree.bin','still.webp','geo2.webp','light2.webp',...Array.from({length:8},(_,i)=>`still-${i}.webp`)],sum=sha([...fs.readdirSync(`${D}/src`).filter(f=>/\.js$/.test(f)).sort().map(f=>`src/${f}`),...pics].map(f=>f+sha(fs.readFileSync(`${D}/${f}`))).join()),version=`${JSON.parse(read('package.json')).version}+${sum.slice(0,12)}`;
if(!code.includes('@version@'))throw Error('no place for the version');
const mod=`// Desk ${version}, a piece as piece.d.ts describes it. MIT, see LICENSE and CREDITS.md. Built from src/ by build.mjs\n${code.replace('@version@',version)}`;fs.writeFileSync(`${D}/desk.js`,mod);fs.copyFileSync(`${D}/src/frame.js`,`${D}/frame.js`);fs.copyFileSync(`${D}/src/warm.js`,`${D}/warm.js`);

// the scene alone in a window: a folder that works from any address, with the wider room when it is there
{const O=`${D}/dist`,w=fs.existsSync(`${D}/wide/geo.webp`);fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O);for(const f of ['index.html','page.js','measure.js','looks.js','panel.js','panel.css','icon.svg','icon-180.png','preview.png'])fs.copyFileSync(`${D}/alone/${f}`,`${O}/${f}`);fs.writeFileSync(`${O}/desk.js`,mod);fs.copyFileSync(`${D}/src/warm.js`,`${O}/warm.js`);for(const f of [...pics.slice(0,4),...pics.slice(6)])fs.copyFileSync(`${D}/${w&&f!='tree.bin'?'wide/':''}${f}`,`${O}/${f}`);
 fs.writeFileSync(`${O}/room.js`,`// written by build.mjs: the size of the pictures and the strength of their light layers\nexport const room=${w?JSON.stringify({w:960,x:152,scale:JSON.parse(read('wide/scale.json'))}):'undefined'};\n`);console.log('dist',fs.readdirSync(O).reduce((a,f)=>a+fs.statSync(`${O}/${f}`).size,0),version)}
// what another web app takes: the module, its types, its pictures and the licences, with their checksums
fs.writeFileSync(`${D}/files.json`,JSON.stringify({name:'desk',version,files:Object.fromEntries(['desk.js','frame.js','warm.js','piece.d.ts','LICENSE','CREDITS.md',...pics].map(f=>[f,sha(fs.readFileSync(`${D}/${f}`))]))},null,1)+'\n');
if(fs.existsSync(`${D}/../app/page.html`)){
// two pages: demo.html asks for the module and the images as files, as the console does; desk.html has them inside, behind the page itself
const inside=f=>`data:${f.endsWith('webp')?'image/webp':'application/octet-stream'};base64,${fs.readFileSync(`${D}/${f}`).toString('base64')}`;
const frame=read('src/frame.js').replace(/^\s*\/\/.*\n/gm,'').replace(/^export /gm,'');
const files={geo:'geo.webp',light:'light.webp',tree:'tree.bin',still:'still.webp',geo2:'geo2.webp',light2:'light2.webp'},page=read('../app/page.html'),boot=read('../app/boot.js').replace(/^\s*\/\/.*\n/gm,'');
// Pages in one file: the module becomes a function in a script of the page, the images are text. No object address, no import, no request, so they also start in a frame with a strict content policy
const ends=/export\s*\{([^}]*)\}\s*;?\s*$/.exec(mod),body=mod.slice(0,ends.index);if(/(^|[;\n}])\s*(import\s*[{\w*"']|export\s)/.test(body))throw Error('more module syntax than one export at the end');
const whole=`<script type="module">window.deskModule=()=>{${body}\nreturn{${ends[1].split(',').map(x=>{const a=x.trim().split(' as ');return a.at(-1)+':'+a[0]})}}}</script>\n<script type="text/plain" id="img">${JSON.stringify(Object.fromEntries(Object.entries(files).filter(([k])=>k!='still').map(([k,f])=>[k,inside(f)])))}</script>`;if(/<\/script/.test(body))throw Error('</script in the module');
const make=(imp,files,scene,hint='',stills,early='')=>page.replace('/*EARLY*/',()=>early).replace('/*SCENE*/',()=>scene).replace('/*BOOT*/',()=>boot.replace('/*FRAME*/',()=>frame).replace('/*IMPORT*/',()=>imp).replace('/*FILES*/',()=>files).replace('/*STILLS*/',()=>stills).replace('/*HINT*/',()=>hint));
fs.writeFileSync(`${D}/demo.html`,make("import('./desk.js')","{geo:'./geo.webp',light:'./light.webp',tree:'./tree.bin',still:'./still.webp',geo2:'./geo2.webp',light2:'./light2.webp'}",'',"for(const f of ['geo.webp','light.webp','tree.bin']){const l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='anonymous';l.href='./'+f;document.head.append(l)}",JSON.stringify(Array.from({length:8},(_,i)=>`./still-${i}.webp`))));
fs.writeFileSync(`${D}/../desk.html`,make("(async()=>{if(document.readyState=='loading')await new Promise(f=>addEventListener('DOMContentLoaded',f));return deskModule()})()","JSON.parse($('img').textContent)",whole,'',"JSON.parse($('stills').textContent)",`<script type="text/plain" id="stills">${JSON.stringify(Object.fromEntries((process.env.TRY?[0,1,2,3,4,5,6,7]:[5]).map(i=>[i,inside(`still-${i}.webp`)])))}</script>\n`));
for(const f of ['scene/desk.js','desk.html'])console.log(f,fs.statSync(`${D}/../${f}`).size);
if(!plain&&fs.statSync(`${D}/../desk.html`).size>(process.env.TRY?9e9:1e6))throw Error("desk.html is over its limit of 1 000 000 bytes");}
