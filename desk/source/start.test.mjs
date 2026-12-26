// The start with graphics drivers that are made up, on the built page: npm run build, then node --test start.test.mjs
// A driver may be slow to say that a program is done, or never say it. The scene has to come in every case
import {test,before,after} from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {chromium} from '@playwright/test';
const D=path.join(import.meta.dirname,'dist'),TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};let server,browser,at;
before(async()=>{assert.ok(fs.existsSync(path.join(D,'index.html')),'npm run build comes first');
 server=http.createServer((q,r)=>{const f=path.join(D,path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/\/$/,'/index.html'));if(!f.startsWith(D)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPE[path.extname(f)]??'application/octet-stream'});r.end(fs.readFileSync(f))});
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
