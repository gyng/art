// The start with graphics drivers that are made up, on the built page: npm run build, then node --test start.test.mjs
// A driver may be slow to say that a program is done, or never say it. The scene has to come in every case
import {test,before,after} from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from '@playwright/test';
const D=path.join(import.meta.dirname,'dist'),TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};let server,browser,at;
before(async()=>{assert.ok(fs.existsSync(path.join(D,'index.html')),'npm run build comes first');
 server=http.createServer((q,r)=>{if(q.url=='/mount'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!doctype html><style>body{margin:0}</style><div id=place></div>')}const f=path.join(D,path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/\/$/,'/index.html'));if(!f.startsWith(D)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPE[path.extname(f)]??'application/octet-stream'});r.end(fs.readFileSync(f))});
 await new Promise(f=>server.listen(0,'127.0.0.1',f));at=`http://127.0.0.1:${server.address().port}/`;
 browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist',...process.platform=='darwin'?['--use-angle=metal']:[]]})});
after(async()=>{await browser?.close();server?.close()});
// what the driver answers to COMPLETION_STATUS_KHR. truth: whether the program is done; asked: whether somebody asked this very program for LINK_STATUS
const DRIVERS={'says it as it is':'truth','never says it':'false','says it only for a program that was asked for its result':'truth&&asked','says it five seconds late':'truth&&performance.now()>5000'};
for(const [name,rule] of Object.entries(DRIVERS))test(`the scene comes when the driver ${name}`,{timeout:60000},async t=>{const p=await browser.newPage({viewport:{width:1280,height:800}});
 await p.addInitScript(rule=>{const P=WebGL2RenderingContext.prototype,get=P.getProgramParameter,was=new WeakSet,say=new Function('truth','asked','return '+rule);
  P.getProgramParameter=function(o,k){const r=get.call(this,o,k);if(k===0x91B1)return say(r,was.has(o));if(k===this.LINK_STATUS)was.add(o);return r}},rule);
 await p.goto(at);await p.waitForFunction(()=>window.desk?.info.phase=='live',null,{timeout:40000}).catch(()=>{});
 const i=await p.evaluate(()=>({phase:desk.info.phase,error:desk.info.error,loading:desk.info.loading,at:Math.round(performance.now())}));await p.close();
 if(i.error=='no graphics card')return t.skip('no graphics card here');assert.equal(i.phase,'live',JSON.stringify(i));t.diagnostic(`live after ${i.at} ms`)});
// a fence that is never answered may hold the start for some seconds, but not for ever
// without: the browser has no KHR_parallel_shader_compile, as Firefox. There a fence behind each program tells when it is done
for(const [name,never,without] of [['the driver never answers a fence',true,false],['the browser does not tell when a program is done',false,true],['it does not tell, and never answers a fence',true,true]])test(`the scene comes whole when ${name}`,{timeout:75000},async t=>{const p=await browser.newPage({viewport:{width:1280,height:800}});
 await p.addInitScript(([never,without])=>{const P=WebGL2RenderingContext.prototype,get=P.getExtension;if(never)P.clientWaitSync=function(){return this.TIMEOUT_EXPIRED};if(without)P.getExtension=function(n){return n=='KHR_parallel_shader_compile'?null:get.call(this,n)}},[never,without]);
 await p.goto(at);await p.waitForFunction(()=>window.desk?.info.phase=='live'&&desk.info.whole,null,{timeout:45000}).catch(()=>{});
 const i=await p.evaluate(()=>({phase:desk.info.phase,whole:desk.info.whole,error:desk.info.error,at:Math.round(performance.now())}));await p.close();
 if(i.error=='no graphics card')return t.skip('no graphics card here');assert.equal(i.phase,'live',JSON.stringify(i));assert.ok(i.whole,JSON.stringify(i));t.diagnostic(`whole after ${i.at} ms`)});
// the pictures have to arrive byte for byte, also where the browser does not cut a picture as it should: Firefox sends the whole picture for a part that was cut out of an unpacked one
const CUTS={'cuts as it should':'','sends the whole picture for a cut one, as Firefox':'cut','does so and ignores the rows to leave out':'cut rows'};let bytes=null;
for(const [name,wrong] of Object.entries(CUTS))test(`the pictures are right in a browser that ${name}`,{timeout:60000},async t=>{const p=await browser.newPage({viewport:{width:1280,height:800}});
 await p.addInitScript(wrong=>{const P=WebGL2RenderingContext.prototype,cut=window.createImageBitmap,sub=P.texSubImage2D;window.sent={errors:0,cut:0,rows:0,file:0};
  window.createImageBitmap=function(s,...a){if(s instanceof ImageBitmap){sent.cut++;if(wrong.includes('cut'))return cut(s,a.at(-1))}else if(a.length>3)sent.file++;return cut(s,...a)};
  P.texSubImage2D=function(...a){const picture=a.at(-1) instanceof ImageBitmap,rows=picture&&a.length==9;if(picture)this.getError();if(rows){sent.rows++;if(wrong.includes('rows'))this.pixelStorei(this.UNPACK_SKIP_ROWS,0)}const r=sub.apply(this,a);if(picture&&a[5]!=1&&a.at(-1).width>1&&this.getError())sent.errors++;return r}},wrong);
 await p.goto(at);await p.waitForFunction(()=>window.desk?.info.phase=='live'||window.desk?.info.error,null,{timeout:40000});
 const i=await p.evaluate(async()=>{if(desk.info.error)return{error:desk.info.error};const gl=desk.gl(),f=gl.createFramebuffer(),sums=[];for(const k of ['geo','light']){const x=desk.parts[k],a=new Uint8Array(x.w*x.h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x.t,0);gl.readPixels(0,0,x.w,x.h,gl.RGBA,gl.UNSIGNED_BYTE,a);
   let h=2166136261;for(const v of a)h=Math.imul(h^v,16777619);sums.push([k,x.w,x.h,h>>>0].join())}return{sums:sums.join(' '),...sent}});await p.close();
 if(i.error=='no graphics card')return t.skip('no graphics card here');assert.equal(i.error,undefined);assert.equal(i.errors,0,JSON.stringify(i));if(!wrong)bytes=i.sums;assert.equal(i.sums,bytes);
 assert.ok(wrong?wrong=='cut'?i.rows>10&&!i.file:i.file>10:i.cut>10&&!i.rows&&!i.file,'the way it took: '+JSON.stringify(i))});
// The gentle start: a worker builds the programs, the still stands until all of the first picture is there, and the page builds the same texts again
const visit=async(o={},{init,wait=true,size=[1280,800]}={})=>{const p=await browser.newPage({viewport:{width:size[0],height:size[1]}});
 await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype,src=P.shaderSource,link=P.linkProgram,post=Worker.prototype.postMessage,end=Worker.prototype.terminate;window.seen={page:[],worker:[],workers:0,ended:0,links:0,ready:[],early:0};
  P.shaderSource=function(o,t){seen.page.push(t);return src.call(this,o,t)};P.linkProgram=function(o){seen.links++;return link.call(this,o)};
  Worker.prototype.postMessage=function(m){seen.workers++;for(const [n,v,f] of m.programs)seen.worker.push([n,v+f]);return post.call(this,m)};Worker.prototype.terminate=function(){seen.ended++;return end.call(this)}});
 if(init)await p.addInitScript(init);await p.goto(at+'mount');
 await p.evaluate(async([o,w,h])=>{const {mount}=await import('/desk.js'),{room}=await import('/room.js'),place=document.getElementById('place');place.style.cssText=`width:${w}px;height:${h}px`;window.piece=mount(place,{options:{room,fit:'scene',occasion:'none',start:'gentle',...o},on:e=>{if(e.type=='ready')seen.ready.push([!!e.still,seen.links])}});window.desk=piece.desk},[o,...size]);
 if(wait)await p.waitForFunction(()=>desk.info.phase=='live'&&desk.info.whole||desk.info.error,null,{timeout:45000}).catch(()=>{});return p};
const see=p=>p.evaluate(()=>({...seen,phase:desk.info.phase,whole:desk.info.whole,error:desk.info.error})),brief=i=>JSON.stringify({...i,page:i.page.length,worker:i.worker.map(v=>v[0])});
const good=(t,i)=>{if(i.error=='no graphics card'){t.skip('no graphics card here');return false}assert.equal(i.phase,'live',brief(i));assert.ok(i.whole,brief(i));assert.equal(i.ready.length,1,brief(i));assert.equal(i.ready[0][0],false,brief(i));return true};
test('the gentle start builds the same programs at every visit, in the worker and on the page',{timeout:110000},async t=>{const all=new Map;
 for(const [o,size] of [[{opening:0,hour:12,weather:'fair'},[1280,800]],[{opening:5,hour:22,weather:'snow'},[700,900]],[{view:'port',hour:18.5,weather:'rain'},[1600,700]],[{view:'street',hour:3,weather:'storm',palette:['#1a1c2c','#5d275d','#f4f4f4'],dither:'dots'},[1000,600]]]){const p=await visit(o,{size}),i=await see(p);await p.close();if(!good(t,i))return;
  assert.ok(i.worker.length>25,brief(i));assert.equal(new Set(i.worker.map(v=>v[1])).size,i.worker.length,'a program went to the worker twice');
  for(const [n,s] of i.worker){const k=n+(/\n#define (OTHER|TABLE)\n/.test(s)?' with another look':'');assert.equal(all.get(k)??s,s,`the text of ${k} depends on the visit`);all.set(k,s)}
  // each text of the page is one that the worker had, but for the little program that asks whether the driver tells
  const sent=i.worker.map(v=>v[1]).join('\0'),own=[...new Set(i.page)].filter(s=>!sent.includes(s));assert.ok(own.length<=2,'the page builds what the worker did not have:\n'+own.map(s=>s.slice(0,300)).join('\n---\n'));assert.ok(own.join('').length<400)}
 t.diagnostic(`${all.size} programs`)});
const NO={'there is no Worker':()=>{delete window.Worker},'there is no OffscreenCanvas':()=>{delete window.OffscreenCanvas},'the file of the worker is not there':()=>{const W=Worker;window.Worker=function(){return new W('/nothing.js')};window.Worker.prototype=W.prototype},
 'the worker has no WebGL2':()=>{const W=Worker;window.Worker=function(){return new W(URL.createObjectURL(new Blob(['onmessage=()=>postMessage(false)'])))};window.Worker.prototype=W.prototype},
 'the worker says nothing':()=>{const W=Worker,wait=setTimeout;window.Worker=function(){return new W(URL.createObjectURL(new Blob([''])))};window.Worker.prototype=W.prototype;window.setTimeout=(f,ms,...a)=>wait(f,ms==20000?300:ms,...a)}};
for(const [name,init] of Object.entries(NO))test(`the gentle start comes without the worker when ${name}`,{timeout:60000},async t=>{const p=await visit({},{init}),i=await see(p);await p.close();if(good(t,i))assert.ok(i.workers<2,'it asked again: '+brief(i))});
test('who leaves in the middle of a gentle start ends the worker, and nothing is built after that',{timeout:60000},async t=>{for(const when of ['workers>0','links>3']){const p=await visit({},{wait:false}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.waitForFunction(w=>new Function('return seen.'+w)()||desk.info.error,when,{timeout:40000,polling:5});if((await p.evaluate(()=>desk.info.error))=='no graphics card'){await p.close();return t.skip('no graphics card here')}
  const a=await p.evaluate(async()=>{piece.destroy();const n=seen.links,w=seen.workers;await new Promise(f=>setTimeout(f,1500));return{after:seen.links-n,more:seen.workers-w,workers:seen.workers,ended:seen.ended,ready:seen.ready.length}});await p.close();
  assert.deepEqual([a.after,a.more,a.ended,a.ready],[0,0,a.workers,0],JSON.stringify(a));assert.deepEqual(errors,[])}});
test('a lost context ends the worker of a gentle start, and the next start is whole',{timeout:60000},async t=>{const p=await visit({},{wait:false});await p.waitForFunction(()=>seen.workers>0||desk.info.error,null,{timeout:40000,polling:5});if((await p.evaluate(()=>desk.info.error))=='no graphics card'){await p.close();return t.skip('no graphics card here')}
 const a=await p.evaluate(async()=>{const x=desk.gl().getExtension('WEBGL_lose_context');x.loseContext();await new Promise(f=>setTimeout(f,300));const r=[desk.info.phase,seen.workers-seen.ended];x.restoreContext();return r});assert.deepEqual(a,['failed',0]);
 await p.waitForFunction(()=>desk.info.phase=='live'&&desk.info.whole,null,{timeout:40000}).catch(()=>{});const i=await see(p);await p.close();assert.equal(i.phase,'live',brief(i));assert.ok(i.whole,brief(i))});
test('the usual start asks for no worker',{timeout:60000},async t=>{const p=await visit({start:'usual'}),i=await see(p);await p.close();if(i.error=='no graphics card')return t.skip('no graphics card here');assert.equal(i.phase,'live',brief(i));assert.equal(i.workers,0)});
