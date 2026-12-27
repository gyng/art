// The desk at night: a live scene for the sign-in page.
// mountDesk(canvas, options): the whole scene on one canvas. Only piece.js and the tests call it; other pages use the piece
// The bounced light and the geometry buffers come from bake/ (geo.webp, light.webp).
// The sun, the moon, the lamp, the shadows, the light in the air, the sky and the city are computed live in WebGL2.
import {PLACE,PX3,H,F,CX,CY,EYE,PI,SCALE,PAL,CAL,PHOTO,BTN,DIAL,WX,ODDS,HX,HY,LEAF,BARK,GLOW,PALE,LEAFP,DAWN} from './look.js';
import {cl,ss,mx,mul,fr,add,dot,cross,nrm,hs,vn,mm,lin,ramp} from './maths.js';
import {shapes,lampPose,movingMeshes} from './shapes.js';
import {skyline,FLY} from './skyline.js';import {port} from './port.js';import {street} from './street.js';
import {STARS} from './stars.js';
import {NV,noise3,setNoise,makeNoise,wx,cloudType,sunThrough,skyTime,sidereal,moonAge} from './sky.js';
import {SW,SH,prog,done,drawScreen,news,LET} from './screen.js';
import {load,strip,wayOf} from './load.js';
import {pics,PICS} from './pics.js';
import * as G from './shaders.js';
import {loadTree,TREES,KIND} from './tree.js';
import {grove,EST,SHAPE} from './grove.js';
import {world,REST} from './phys.js';
import {drapes,NS,NY} from './cloth.js';
import {life} from './life.js';
import {palette,DITHER} from './dither.js';
import {monitor,onStill} from './notice.js';
import {pacer} from './pace.js';
import {isMode,MODES,wall,sceneAt,nearest,dayFor,moment} from './clock.js';
import * as FW from './fire.js';
import {frame as shown,corners,openings} from './frame.js';
import {drawers,DRAWER} from './drawers.js';import {MW,MH} from './things.js';
import {sound,slide,knock as knock_,rattle,tick as tick_,roll,thump,crackle,clink,meow,lamp,paper,stir,key,boom,horn,cloth as rustle} from './sound.js';
const [MGX,MGZ]=PLACE.mug; // the glass of kopi
const MUGP=PX3([MGX,.80,MGZ]); // where the mug stands in the picture
// opt.tell(type, detail): 'ready' {still}, 'failed' {message}, 'quiet' {quiet}
export function mountDesk(canvas,opt={}){
 // a wider bake of the same room can take the place of the usual one: its width, how far it reaches to the left of it, the strength of its light layers
 const {w:W,x:GX,y:GY=0,scale:LIGHT}=opt.room||{w:696,x:40,y:64,scale:SCALE},GH=H+GY; // GX, GY: what the picture has more on the left and above
 const files=opt.files||{geo:new URL('./geo.webp',import.meta.url).href,light:new URL('./light.webp',import.meta.url).href,tree:new URL('./tree.bin',import.meta.url).href,still:new URL('./still.webp',import.meta.url).href};
 const tell=(t,d={})=>{if(!dead&&opt.tell)opt.tell(t,d)};let held_=false,idle=false;const calm=v=>{if(v!=idle){idle=v;tell('quiet',{quiet:v})}},asleep=()=>held_||stopped||still()||document.hidden||!seen;
 const quiet=matchMedia('(prefers-reduced-motion: reduce)'),bg=opt.background||'#09090b',BG=[1,3,5].map(i=>parseInt(bg.substr(i,2),16)/255),OWN=[BG,...PAL.slice(1)],look={o:null,dither:null};let pal=OWN,leafP=LEAFP.flat(),own=true;canvas.style.background=bg;canvas.style.opacity='0';canvas.style.transition='none';canvas.setAttribute('aria-hidden','true');
 let gl=null,R=null,img=null,dead=false,raf=0,clock=opt.time??9,last=0,pace=.4,drawn=0,seen=true,stopped=false,pix=opt.pixel??true,playing=!opt.still,mode='cycle',speed=1,day=0,stay=0,minute=0,cost=0,tick=0,jump=null,dtL=0;
 const st={lamp:1,lampT:1,sock:[1,1],pw:1,pwD:0,snap:0,on:0,wx:null,x1:1.5,x2:1.5,x3:1.5,sunny:0,wet:0,sn:0,dep:0,W:WX[1],ndT:1.5,aimT:0,tiltT:0,px:0,py:0,tx:0,ty:0,ptr:[-999,-999],pv:[0,0],stir:[0,0],eye:0,eyeT:0,ear:9,drag:false,flick:9,vel:0,skip:0,wake:0,stroke:0,near:0,calm:0,arc:0,gust:0,gA:99,gO:[-6,4],nodA:9,puff:0,job:0,jobT:0,call:99,hue:0,hueA:99,ship:0,shipA:9,steelA:99,dr:0,drv:0,hov:null,hovK:0,earP:0,eyeEnd:0,nc:0,ncA:0,auto:null,cov:null,covM:0,sunK:1};
 const wo=world(opt.seed??7),S=wo.s,KP=wo.kopi,snd=sound(),mon=monitor(opt),dr=drapes(),DW=drawers(opt.seed??Math.floor(Math.random()*1e6)),wipe={d:new Uint8Array(86*54*4),on:false},SF=new Float32Array(32*32*4),MD=new Uint8Array(40*40*4);let runs=[],bolts=-1,thunder=0,flips=[],page=0,letters=0,evenK=0,stirN=0;
 const idleTail=u=>{const x=(clock-st.skip)-u*.5,c=fr(x/19);return .34*ss(0,.07,c)*(1-ss(.26,.40,c))*Math.sin(c*19*1.15)};wo.idle=u=>still()?0:idleTail(u);
 // where the product name lies on the picture: x, y, half width, half height, in picture pixels
 const name=()=>{if(opt.name===false)return[-999,-999,1,1];const n=opt.nameAt||(canvas.clientWidth<560?[78,32,58,10]:[106,60,58,10]);return n.map(v=>v/R.css)};
 const real=()=>mode=='singapore'||mode=='local',held=()=>mode!='cycle';
 const still=()=>stopped||quiet.matches||!!opt.still&&!playing;
 const listen=[],on=(e,n,f,o)=>{e.addEventListener(n,f,o);listen.push([e,n,f,o])};
 // The still that stands in would hide a fault, so a fault always speaks: in the console, in info.phase and info.error
 let phase='loading',error=null;const fail=x=>{run++;dismiss();/* a start that is still under way ends at its next step, or its next error would cover this one */if(gl&&gl.isContextLost())x=Error('the WebGL context was lost');phase='failed';error=String(x&&x.message||x||'unknown');tell('failed',{message:error});console.error('Desk scene stopped, the still stands in:',x);snd.stop();up=false;R=null;canvas.style.opacity='0';poster();if(performance.now()-liveAt>6e4)fails=0;if(!fails++)redo(5000)};
 // A start that fails is tried once more. A lost context comes back by its own event, so that is waited for
 let startAt=0,fails=0,liveAt=1e12,redoAt=0;const redo=ms=>{clearTimeout(redoAt);redoAt=setTimeout(()=>{if(dead||phase!='failed'&&phase!='still')return;if(gl&&gl.isContextLost())redo(5000);else start()},ms)};

 // Everything heavy is cut in slices with a rest between them, so that the page stays quick. A slice that wakes up in an old run stops there
 let covered=false,lean=false,late=0,run=0,up=false,frozen=false,rev=1,rev0=0,net=null;const revAt=()=>{const x=(performance.now()-rev0)/1000/pace;return x>=1?1:x};const HALT={},ch=new MessageChannel(),wait_=[],rest=async(id,ms=0)=>{await new Promise(f=>ms?setTimeout(f,ms):(wait_.push(f),ch.port2.postMessage(0)));if(dead||id!==run)throw HALT};
 // The programs. first: what the first picture needs. The others are built one after the other while the scene moves already, and each fades in.
 // A driver that sees them for the first time compiles for long, and Metal builds each one at its first draw, whatever COMPLETION_STATUS says; so only one new program is drawn in a frame
 const def=(s,...d)=>s.replace('\n','\n'+d.map(v=>`#define ${v}\n`).join('')),PROG={sh:[G.SHV,G.SHF],seek:[G.VS,G.SEEK],where:[G.VS,def(G.SCENE,'WHERE')],land:[G.VS,G.LAND],landP:[G.VS,def(G.LAND,'PORTS')],landS:[G.VS,def(G.LAND,'STREETS')],steps:[G.VS,G.STEPS],sky:[G.VS,def(G.SCENE,'SKYP')],sea:[G.VS,def(G.SCENE,'SEAP')],out:[G.VS,def(G.SCENE,'DRY','SPLIT')],view:[G.VS,def(G.SCENE,'SPLIT','VIEW')],outW:[G.VS,def(G.SCENE,'PANE')],outS:[G.VS,def(G.SCENE,'PANE','SNOWS')],cloth:[G.VS,def(G.SCENE,'CLOTH')],room:[G.VS,def(G.room(),'ROOM')],roomN:[G.VS,def(G.room(true),'ROOM')],cloud:[G.VS,G.CLOUD],box:[G.VS,G.BOX],mugMap:[G.VS,G.MUGMAP],lamp:[G.LAMPV,G.LAMPF],lampM:[G.LAMPV,G.LAMPM],tree:[G.TREEV,G.TREEF],treeS:[G.TREESV,G.SHF],treeR:[G.VS,G.TREER],leaf:[G.LEAFV,G.LEAFF],treeL:[G.TREEL,G.TREELF],lut:[G.VS,G.LUT],final:[G.VS,G.FINAL],blit:[G.VS,G.BLIT],mug:[G.VS,G.MUGF],air:[G.VS,G.AIR],down:[G.VS,G.DOWN],up:[G.VS,G.UP],star:[G.STARV,G.STARF],ghost:[G.GHOSTV,G.GHOSTF],glass:[G.VS,G.GLASS],steam:[G.VS,G.STEAM],dust:[G.DUSTV,G.DUSTF],bit:[G.BITV,G.BITF],page:[G.PAGEV,G.PAGEF],drawer:[G.VS,G.DRAWERF],fire:[FW.FIREV(G.HEAD,G.COMMON),FW.FIREF],fglow:[G.VS,FW.FGLOW(G.HEAD,G.COMMON)]};
 const FIRST=['lut','sky','sea','steps','seek','where','land','final','cloud','leaf','tree','treeR','treeL','treeS','blit','box','mugMap','sh'],ROOMS=['roomN','room'],INSIDE=['lamp','down','up','air',...ROOMS,'cloth','mug'],LATER=['star','ghost','steam','dust','bit','page','glass','drawer','view','outW'];
 const renderer=()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))};let d3d=false;/* see SHADE in shaders.js */
 let built=[],progs={},par=null,on_={},whole_=false;/* the text of a program: only what the machine and the size of the bake decide may go in, never the hour, the opening or the size of the window. The browser finds what it has built by this text */const text=s=>s.replace('\n',`\n${d3d?'#define D3D\n':''}#define GX ${GX}\n#define GW ${W}\n#define GY ${GY}\n#define GH ${GH}\n`),sh_=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,text(s));gl.compileShader(o);return o};
 const link=(n,vs=PROG[n][0],fs=PROG[n][1])=>{const p=gl.createProgram();gl.attachShader(p,sh_(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh_(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);progs[n]={p};if(!par){progs[n].f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}};
 const names=k=>{const o=progs[k],p=o.p;if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(gl.isContextLost())return;throw Error('desk shader '+k+': '+gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n'))}o.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');o.u[nm]={l:gl.getUniformLocation(p,a.name),t:a.type,a:a.size>1}}};
 // the driver compiles in its own threads; nobody asks for a result before it is there. Without the extension that tells it (Firefox) a fence behind the program does
 // Some drivers never say that a program is done, or only for one that was asked for its result. Then the start would wait for ever, so the wait is counted, only while the page is seen and the loop runs:
 // a tiny program goes first, and one that is not done after 3 s means that this driver does not say it; after 12 s without news the same counts without it. From then on each program is asked for its result, which waits for the driver
 let mute=false,tiny=null,waited=0,look_=0,asked=[];const said=p=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR),compiled=p=>!par||mute||said(p),heard_=()=>{waited=0;look_=performance.now()};
 const linked=async(id,n)=>{const p=progs[n].p;while(!gl.isContextLost()&&!compiled(p)){const t=performance.now();if(!document.hidden)waited+=Math.min(t-look_,50);look_=t;if(tiny&&said(tiny)){gl.deleteProgram(tiny);tiny=null}
   if(waited>(tiny?3000:12000)){const others=Object.values(progs).some(o=>o.p!==p&&!o.u&&said(o.p));if(others&&tiny){tiny=null;continue}if(others){gl.getProgramParameter(p,gl.LINK_STATUS);break}mute=true;console.warn('Desk scene: the driver does not say when a program is done')}else await rest(id,8)}
  heard_();if(mute&&!progs[n].u)await rest(id,30);/* the page shows how far it is before the next wait */const f=progs[n].f;if(f){progs[n].f=null;await answer(id,f,8)}if(!progs[n].u)names(n)};
 // has: it may be drawn. grown: how far it has faded in. need: somebody wants it now; it comes when it is ready, or at once in a picture that stands still
 const has=n=>on_[n]!==undefined,grown=n=>{const t=on_[n];return t===undefined?0:t<0?1:ss(0,1,(performance.now()-t)/600)};
 // two pictures later, and when the driver has finished with them
 const drew=async id=>{const t=tick,e=performance.now()+400;while(tick<t+2&&performance.now()<e)await rest(id,8);const a=performance.now();await fence(id);await rest(id,performance.now()-a>30?20:0)};
 // the snow is drawn once in one point before it may be seen, so that the driver builds it before the flakes come and not with the first of them
 const due=new Set,need=(...l)=>{let ok=true;for(const n of l)if(!has(n)){if(still()){if(!progs[n])link(n);names(n);on_[n]=-1;continue}ok=false;if(!progs[n]&&!due.has(n)){due.add(n);const id=run;(async()=>{if(gentle)await ahead(id,[n]);if(!progs[n])link(n);heard_();await linked(id,n);if(n=='outS'&&R){R.warm=n;await drew(id)}on_[n]=performance.now()})().catch(x=>{if(x!==HALT)fail(x)})}}return ok};
 // The gentle start: the still stands until all of the first picture is there, and the page never waits for a program. A worker (warm.js) builds them first; after that the page has each one from the browser's cache, not more than one in a frame.
 // Without a worker, or when it fails or says nothing for a minute, the page builds them itself, in the same small steps
 const gentle=!!opt.gentle,nextFrame=async id=>{await new Promise(f=>{const t=setTimeout(f,100)/* a hidden page has no frames */;requestAnimationFrame(()=>{clearTimeout(t);f()})});await rest(id)},made=new Set;let mate=null,alone=false;
 const dismiss=()=>{if(mate){const m=mate;mate=null;m.end()}},ahead=async(id,list)=>{const here=()=>{if(dead||id!==run)throw HALT};
  while(mate){await mate.done;here()}list=list.filter(n=>!made.has(n)&&!progs[n]);
  if(!list.length||alone||!files.warm||typeof Worker!='function'||typeof OffscreenCanvas!='function')return;
  await new Promise(done=>{let w,quietAt;const end=()=>{clearTimeout(quietAt);if(w)w.terminate();if(mate===me)mate=null;tell_();done()},give=()=>{alone=true;end()},listen_=()=>{clearTimeout(quietAt);quietAt=setTimeout(give,60000)};let tell_;const me={end,done:new Promise(f=>tell_=f)};mate=me;
   try{w=new Worker(files.warm);w.onerror=e=>{e.preventDefault();give()};w.onmessage=({data:x})=>{if(x===true)end();else if(x===false)give();else{made.add(x);listen_()}};listen_();
    w.postMessage({attributes:ATTR,programs:list.flatMap(n=>[PROG[n][1],...!own&&(n=='lut'||n=='final')?[styled(PROG[n][1])]:[]].map(s=>[n,text(PROG[n][0]),text(s),TARGET[n]??16,POINTS.includes(n)]))})}catch{give()}});
  if(alone)console.warn('Desk scene: no worker could build the programs, the page does it');here()};
 // the room comes in over the still when its programs have drawn once, with the light in the air and the glow; until then the view does not turn
 let fadeEnd=0,inAt=-1,used=-1e9;/* the dearest program waits for a pause of the hands; the still, which shows the same rain, stands so long */const typing=()=>performance.now()-used<400&&performance.now()-startAt<6000;const inK=()=>inAt<0?1:inAt==0?0:Math.min(1,(performance.now()-inAt)/350),clear_=()=>{if(covered&&rev>=1&&inK()>=1&&performance.now()>=fadeEnd)bare()};
 async function later(id,list){
  if(gentle)await ahead(id,list);for(const n of list)if(!progs[n]){link(n);await(gentle?nextFrame:rest)(id)}heard_();
  for(const n of list){if(!has(n)){await linked(id,n);if(n=='view'||n=='outW'&&!has('out'))for(let k=0;k<60&&performance.now()-used<1500;k++)await rest(id,250); // the dearest one waits until nobody types, but not for ever
   if(gl.isContextLost())return;on_[n]=n=='lamp'||INSIDE.indexOf(n)>3?-1:performance.now();R.warm=n;await drew(id)}if(n=='mug'&&inAt==0)inAt=performance.now()}
  await more(id);whole_=true;if(!playing)once()}
 // the second layer, what stands behind the near things: only a turned view shows it
 async function more(id){if(!files.geo2||!files.light2||R.two)return;if(!img.geo2){const[a,b]=await Promise.all([load(files.geo2),load(files.light2)]).catch(x=>{console.warn('Desk scene: without its second layer:',x);return[]});await rest(id);if(!b)return;img.geo2=a;img.light2=b}await fill(id,'geo',img.geo.h,img.geo2);await fill(id,'light',img.light.h,img.light2);R.two=1}
 // an upload holds the page for as long as the driver still builds programs, so each strip waits for it first. On D3D such a wait takes 250 ms, and the first picture waits for all strips: there only as long as one of the first programs is not done, and 60 ms at most
 let way=2;const fill=async(id,k,y,m)=>{for(let i=0;i<m.n;i++){const send=await strip(way,m,i*256,Math.min(256,m.h-i*256));if(!d3d)await fence(id);else if(asked.some(n=>progs[n]&&!progs[n].u&&!compiled(progs[n].p)))await fence(id,60);else await rest(id);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,(R||{})[k]?R[k].t:m.to);send(gl,y+i*256);await rest(id)}};
 // A driver finishes a program at its first draw. So each full-screen program draws one point as soon as it is linked, into a texture of the kind it will use, while the pictures still load.
 // With a fence behind each, the page has its turn between two. ready: the pictures are here, and what is left waits for oneByOne
 const KINDS={steps:8,glass:8,final:8,sky:33,sea:33,view:33,seek:35,where:32},TARGET={...KINDS,lut:8,blit:8,sh:24,treeS:24},POINTS=['treeL','leaf','dust','bit','star','fire'],FULL=['out','outW','outS','cloth',...ROOMS,'land','landP','landS','cloud','treeR','box','mugMap','air','down','up','mug',...Object.keys(KINDS)];
 async function warm(id,list,ready){const all=[],bind=(k,t,u)=>{const x=gl.createTexture();all.push(x);gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(k,x);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(k,p,gl.NEAREST);if(k==gl.TEXTURE_3D)gl.texStorage3D(k,1,t,1,1,1);else gl.texStorage2D(k,1,t,1,1);return x},F={},
   // one empty texture for each kind of sampler, each on a unit of its own
   UNIT={[gl.SAMPLER_2D]:0,[gl.SAMPLER_2D_SHADOW]:1,[gl.SAMPLER_3D]:2,[gl.INT_SAMPLER_2D]:3,[gl.UNSIGNED_INT_SAMPLER_2D]:4};
  bind(gl.TEXTURE_2D,gl.RGBA8,0);bind(gl.TEXTURE_2D,gl.DEPTH_COMPONENT24,1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);bind(gl.TEXTURE_3D,gl.R8,2);bind(gl.TEXTURE_2D,gl.RG32I,3);bind(gl.TEXTURE_2D,gl.RGBA32UI,4);
  const left=list.filter(n=>FULL.includes(n));try{while(left.length&&!ready()&&!gl.isContextLost()&&!mute){const i=left.findIndex(n=>compiled(progs[n].p));if(i<0){await rest(id,8);continue}
   const n=left.splice(i,1)[0],o=progs[n],k=KINDS[n]??16;if(!o.u)names(n);if(!o.u)break;if(!F[k]){const x=bind(gl.TEXTURE_2D,{8:gl.RGBA8,16:gl.RGBA16F,32:gl.RG32I,33:gl.RGBA32UI,35:gl.R32I}[k],5);F[k]=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,F[k]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0)}
   gl.bindFramebuffer(gl.FRAMEBUFFER,F[k]);gl.viewport(0,0,1,1);gl.useProgram(o.p);const S=Object.values(o.u).filter(u=>u.t in UNIT);for(const u of S)gl.uniform1i(u.l,UNIT[u.t]);gl.drawArrays(gl.TRIANGLES,0,3);for(const u of S)gl.uniform1i(u.l,0);o.drawn=true;await fence(id)}}
  finally{for(const x of all)gl.deleteTexture(x);for(const k in F)gl.deleteFramebuffer(F[k])}}
 // the context and the first programs: the driver works on them while the pictures load
 const ATTR={alpha:true,antialias:false,depth:false,powerPreference:'low-power',preserveDrawingBuffer:!!opt.keep,failIfMajorPerformanceCaveat:opt.lite!==false};
 async function prepare(id,first){gl=canvas.getContext('webgl2',ATTR);if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return false;units();gl.getExtension('OES_texture_float_linear');d3d=/Direct3D|D3D1/.test(renderer())||/Windows/.test(navigator.userAgent);par=gl.getExtension('KHR_parallel_shader_compile');
  // Keep the single dry draw for a fair start. The worker and Firefox build the wet programs anyway.
  if(!first.includes('outW')&&!first.includes('outS'))first.push(par&&!gentle?'out':'outW');
  if(!first.includes('out')&&!first.includes('view'))first.push('view');
  /* the dearest ones first, as the first picture waits for them */{const h=['roomN','room','out','view','mug','land','landP','landS','sea','sky'].filter(n=>first.includes(n));first=[...h,...first.filter(n=>!h.includes(n))]}way=await wayOf(gl);await rest(id);mute=told=false;unheard=0;owed=null;tiny=null;progs={};on_={};due.clear();whole_=false;await rest(id);
  // Firefox builds one program after the other, in the queue that draws as well: one that comes later would stop the picture for seconds. So there all of them come first, in one go, and nothing else is asked of the queue until they are done: a full queue holds the page as well
  if(!par)first=[...new Set([...first,...INSIDE,...LATER])];asked=first;if(gentle)await ahead(id,[...new Set([...first,...INSIDE,...LATER])]);/* all of them: a worker that builds while the scene moves makes it stop */if(par){tiny=gl.createProgram();gl.attachShader(tiny,sh_(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(0,0,0,1);}'));gl.attachShader(tiny,sh_(gl.FRAGMENT_SHADER,'#version 300 es\nprecision lowp float;out vec4 o;void main(){o=vec4(1);}'));gl.linkProgram(tiny)}for(const n of first){link(n);await(gentle?nextFrame:rest)(id)}heard_();if(!par)for(const n of first){await linked(id,n);if(gentle)await nextFrame(id)}else await warm(id,first,()=>img);return true}
 async function build(id){
  const tex=(w,h,f,flt,data=null)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const T={32:[gl.RG32I,gl.RG_INTEGER,gl.INT],35:[gl.R32I,gl.RED_INTEGER,gl.INT],33:[gl.RGBA32UI,gl.RGBA_INTEGER,gl.UNSIGNED_INT],3:[gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE],8:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],16:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT],34:[gl.R32F,gl.RED,gl.FLOAT],36:[gl.RGBA32F,gl.RGBA,gl.FLOAT],24:[gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT]}[f];gl.texImage2D(gl.TEXTURE_2D,0,T[0],w,h,0,T[1],T[2],data);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,flt?gl.LINEAR:gl.NEAREST);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return{t,w,h,f}};
  const target=(w,h,f,flt)=>{const t=tex(w,h,f,flt),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);if(f==24){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.t,0);gl.drawBuffers([gl.NONE])}else gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.t,0);return{...t,fb}};
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  const c=town();await rest(id);const im={};for(const k of ['geo','light']){const m=img[k],t=im[k]=tex(m.w,m.h*(files[k+'2']?2:1),3,0);m.to=t.t;await rest(id);await fill(id,k,0,m)}townT=-1;const r={cityD:c.d,town:c,...c.depth?{pz:tex(720,176,34,0,c.depth),lie:tex(800,472,8,0,c.lie)}:{},progs,tex,target,geo:im.geo,light:im.light,city:tex(c.w,c.h,8,0,c.d),land:target(c.w,c.h,16,0),scr:tex(SW,SH,8,0,new Uint8Array(SW*SH*4)),scrD:new Uint8Array(SW*SH*4),sun:target(1024,1024,24,0),lampS:target(512,512,24,0),mugMap:target(2*G.MW,G.MT,16,1),lut:target(2304,48,8,0),c0:target(360,156,16,1),c1:target(360,156,16,1),c2:target(360,156,16,1),ctmp:target(360,156,16,0),ct:-9,gls:target(344,216,8,0),steps:target(W,GH*(files.geo2?2:1),8,0),bgT:tex(80,56,16,1),milk:tex(40,40,8,1),pics:tex(...PICS,36,0,pics()),news:tex(72,36,8,0),wipe:tex(86,54,8,1,wipe.d),surf:tex(32,32,16,1),cloth:tex(NS,NY*2,16,1),clothV:-1};{const m=gl.createSampler();gl.samplerParameteri(m,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.samplerParameteri(m,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.samplerParameteri(m,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.samplerParameteri(m,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);r.mip=m}
  const bw=Math.ceil(W/G.BLOCK);r.stepRows=target(bw,GH,16,0);r.bounds=target(bw,Math.ceil(GH/G.BLOCK),16,0);r.crown=target(350,226,16,0);
  const smp=gl.createSampler();for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(smp,a,b);r.smp=smp;
  await rest(id);if(!noise3){const n=makeNoise();let k;while(!(k=n.next()).done)await rest(id);setNoise(k.value)}await rest(id);{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,NV,NV,NV,0,gl.RED,gl.UNSIGNED_BYTE,noise3);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.REPEAT);r.n3={t,d3:1}}await rest(id);const sv=shapes();await rest(id);r.nS=sv.length/3;r.vS=gl.createVertexArray();gl.bindVertexArray(r.vS);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,sv,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  // Give the last draws time to finish. Each VAO sees the same offsets in its own third of one buffer.
  {const m=r.mesh=movingMeshes();r.nA=m.split/7;r.nL=m.data.length/7;r.tail=m.samples;m.points=Array(24);m.joints=new Float32Array(8);m.tailV=m.lampV=0;m.slot=-1;
   r.bL=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,r.bL);gl.bufferData(gl.ARRAY_BUFFER,3*m.data.byteLength,gl.DYNAMIC_DRAW);
   m.slots=Array.from({length:3},(_,j)=>{const vao=gl.createVertexArray(),offset=j*m.data.byteLength;gl.bindVertexArray(vao);
    for(const [i,n,o] of [[0,3,0],[1,3,12],[2,1,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,offset+o)}
    return{vao,offset}
   })
  }
  r.lh=new Float32Array(16);r.viewL=new Float32Array(16);r.sunM=new Float32Array(16);r.sunH=new Float32Array(16);
  {const g=img.tree,t=r.tr={near:g.near,far:g.far>>1,nw:g.ix.length,u:{uBoxA:g.at,uBoxS:g.span,uDens:g.dens,uTr:TREES.flatMap(p=>p.slice(0,4)),uYaw:TREES.map(p=>p[4]),uGrow:1,uI:0}};
   // cards are drawn as instances: all that are near, every second one for the shadow, the few large ones for the trees far away; the limbs are a mesh
   const vao=(b,first,step,inst)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const [i,k,o] of [[0,3,0],[1,3,12],[2,4,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,40*step,o+first*40);gl.vertexAttribDivisor(i,inst)}return a},buf=(k,d)=>{const b=gl.createBuffer();gl.bindBuffer(k,b);gl.bufferData(k,d,gl.STATIC_DRAW);return b};
   const cb=buf(gl.ARRAY_BUFFER,g.v),wb=buf(gl.ARRAY_BUFFER,g.w);t.vN=vao(cb,0,1,1);t.vS=vao(cb,0,2,1);t.vF=vao(cb,g.far0,2,1);t.vW=vao(wb,0,1,0);buf(gl.ELEMENT_ARRAY_BUFFER,g.ix);{const o=grove();t.est=[0,o.rain,o.palm].map(k=>{if(!k)return 0;const c=buf(gl.ARRAY_BUFFER,k.v),b=buf(gl.ARRAY_BUFFER,k.w),v=vao(c,0,1,1),w=vao(b,0,1,0);buf(gl.ELEMENT_ARRAY_BUFFER,k.ix);return{v,w,n:k.n,m:k.ix.length}})}gl.bindVertexArray(null);t.lt=target(1024,60,16,0);t.leaf=tex(g.tile,g.tile*2,8,1,g.leaf);t.hi=target(G.TW[2]*3,G.TW[3]*3,8,0);t.hiZ=tex(t.hi.w,t.hi.h,24,0);gl.bindFramebuffer(gl.FRAMEBUFFER,t.hi.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.hiZ.t,0);
   const d=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,d);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,...g.grid,0,gl.RED,gl.UNSIGNED_BYTE,g.density);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);t.den={t:d,d3:1}}
  {const b=Uint8Array.from(atob(STARS),c=>c.charCodeAt(0));r.nT=b.length/6;r.vT=gl.createVertexArray();gl.bindVertexArray(r.vT);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);for(const [i,t,o] of [[0,gl.UNSIGNED_SHORT,0],[1,gl.UNSIGNED_BYTE,4]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,t,true,6,o);gl.vertexAttribDivisor(i,1)}}
  // which object lies under each pixel, read back without a wait
  {const f=gl.createFramebuffer(),b=gl.createBuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r.geo.t,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.bufferData(gl.PIXEL_PACK_BUFFER,W*GH*8,gl.STREAM_READ);gl.readPixels(0,GH,W,2*GH,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteFramebuffer(f);await fence(id);
   const a=new Uint8Array(W*GH*8);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,a);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteBuffer(b);r.ids=new Uint8Array(W*GH);r.iz=new Float32Array(W*GH);for(let i=0,z=W*GH*4;i<W*GH;i++){r.ids[i]=Math.round(a[i*4+2]/16);r.iz[i]=.22+.62*(a[z+i*4]*256+a[z+i*4+1])/65535;if(i%95000==94999)await rest(id)}}
  r.gho=target(260,112,16,0);{const z=tex(260,112,24,0);gl.bindFramebuffer(gl.FRAMEBUFFER,r.gho.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z.t,0)}
  r.v0=gl.createVertexArray();R=r;if(r.town!==town())swap();r.link=(n,s,v=G.VS)=>{link(n,v,s);names(n)};for(const n in progs){if(!own||n=='lut')await linked(id,n);if(gl.isContextLost()){R=null;return false}on_[n]=-1}if(own)lut();else dress();R.w=0;return true}
 const lut=()=>{use('lut',{uPal:pal.flat(),uN:pal.length});pass(R.lut)};
 // another palette or dither: two small programs and one table are made again. Our own look has neither the table nor the extra tests
 const styled=s=>s.replace('\n',`\n${look.o?'#define OTHER\n':''}${DITHER[look.dither]?'#define TABLE\n':''}`);
 function dress(){const d=DITHER[look.dither],o=look.o;pal=o?o.pal:OWN;leafP=(o?o.leaf:LEAFP).flat();own=!d&&!o;for(const [n,s] of [['lut',G.LUT],['final',G.FINAL]]){gl.deleteProgram(R.progs[n].p);R.link(n,styled(s))}
  if(R.th)gl.deleteTexture(R.th.t);R.th=null;if(d){const [w,h,v]=d();gl.activeTexture(gl.TEXTURE0);R.th=R.tex(w,h,8,0,Uint8Array.from({length:w*h*4},(_,i)=>i%4?255:v[i>>2]*255))}lut()}
 const setLook=v=>{if(v.palette!==undefined)look.o=v.palette?palette(v.palette,LEAFP):null;if(v.dither!==undefined){if(v.dither&&!Object.hasOwn(DITHER,v.dither))throw Error('dither: '+Object.keys(DITHER).join(', '));look.dither=v.dither||null}own=!look.o&&!look.dither;if(up&&R){dress();if(!playing||still())once();else wake()}};
 // Firefox sends its queue late, so each such wait takes more than a second there. Its programs are all built before the first picture, and nothing else in the queue is long
 // unheard: for how long no fence at all was answered while somebody waited for one. Each answer starts it anew, because a slow driver may need half a minute for its programs and is not stuck.
 // After 60 s behind a program (Firefox), or 15 s behind an upload or a picture, the start goes on without the answer. The fence that is owed is looked at again: once it is answered, the driver was only slow, and all waits are as before
 let unheard=0,seenAt=0,owed=null,told=false;const heard=f=>gl.clientWaitSync(f,0,0)!=gl.TIMEOUT_EXPIRED,/* most: a wait that may end without the answer, and says nothing about the driver */answer=async(id,f,nap,most)=>{const t=performance.now();while(!gl.isContextLost()&&!heard(f)){if(owed&&heard(owed)){gl.deleteSync(owed);owed=null;unheard=0}const n=performance.now();if(most){if(n-t>most)break;await rest(id,n-t<12?0:4);continue}if(!document.hidden)unheard+=Math.min(n-seenAt,50);seenAt=n;
  if(unheard>(par?15000:60000)){if(!told)console.warn('Desk scene: the driver does not answer a fence');told=true;if(owed)gl.deleteSync(f);else owed=f;return}await rest(id,nap??(n-t<12?0:4))}if(!most)unheard=0;gl.deleteSync(f)},fence=async(id,most)=>{if(!par)return rest(id);const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();await answer(id,f,undefined,most)};
 // set uniforms by their type
 let cur;function use(name,o){cur=R.progs[name];if(only&&!cur.u){const c=only.n||compiled(cur.p);if(only.n||!c||(name=='view'||name=='outW')&&par&&lean&&typing()){if(!c)only.late??=name;only.wait=skip=true;cur=NONE;return}names(name)}if(only)skip=!(cur.drawn||only.n)?(only.n=name,cur.drawn=true,false):only.n!=name;gl.useProgram(cur.p);set(o)}
 // The driver builds a program at its first draw, on the thread that also paints the page: nothing that is typed or pressed shows until it is done. So the first picture is made in as many goes as it has programs.
 // Each go draws with one new program that the driver has linked by now and leaves out all others, and between two the page has its turn
 let only=null,skip=false;const NONE={u:{}};const DRAWS=['drawArrays','drawArraysInstanced','drawElements','drawElementsInstanced'];
 async function oneByOne(id){size();const t0=tick,own_={...R},tr={...R.tr};
  // a go leaves no trace: what it noted as drawn is forgotten
  const forget=()=>{tick=t0;for(const [o,was] of [[R,own_],[R.tr=own_.tr,tr]]){for(const k in o)if(!(k in was))delete o[k];Object.assign(o,was)}R.fresh=true};
  for(const k of DRAWS){const f=gl[k];gl[k]=function(...a){if(!skip)f.apply(gl,a)}}
  try{do{only={};const a=performance.now();render(clock,true);forget();if(!only.wait&&lean)for(const n of INSIDE)if(!progs[n])link(n);if(only.n)await fence(id);else if(only.late)await linked(id,only.late);/* nothing else to draw: wait for this one, with its limit */if(gentle)await nextFrame(id);else if(!only.n||performance.now()-a>40)await rest(id,8)}while((only.n||only.wait)&&!gl.isContextLost())}
  finally{only=null;skip=false;for(const k of DRAWS)delete gl[k]}
  for(const n in progs)if(on_[n]&&!progs[n].u)await linked(id,n)}
 // Most programs read the same textures, and each would hang all of its own up again. What hangs on a unit is noted here, where every call goes through, those of the uploads too: what hangs there already is not sent, and a unit is chosen only when something is done with it. A new context starts with nothing noted
 function units(){const G=Object.getPrototypeOf(gl),flat=[],deep=[],smp=[];let at=G.getParameter.call(gl,gl.ACTIVE_TEXTURE),is=at;const choose=()=>{if(is!==at)G.activeTexture.call(gl,is=at)};
  gl.activeTexture=u=>{at=u};
  for(const k in G)if(/^(tex|copyTex|compressedTex|generateMipmap|getTexParameter|getParameter)/.test(k))gl[k]=(...a)=>{choose();return G[k].apply(gl,a)};
  gl.bindTexture=(k,t)=>{const l=k==gl.TEXTURE_3D?deep:flat,u=at&31;if(l[u]!==t){choose();l[u]=t;G.bindTexture.call(gl,k,t)}};
  gl.bindSampler=(u,s)=>{if(smp[u]!==s){smp[u]=s;G.bindSampler.call(gl,u,s)}};
  gl.deleteTexture=t=>{for(const l of [flat,deep])for(const u in l)if(l[u]===t)delete l[u];G.deleteTexture.call(gl,t)};
  gl.deleteSampler=s=>{for(const u in smp)if(smp[u]===s)delete smp[u];G.deleteSampler.call(gl,s)}}
 // a value that the program has already is not sent again
 const fresh=(u,v)=>{const c=u.c;if(c&&c.length==v.length){let i=0;while(i<v.length&&c[i]===v[i])i++;if(i==v.length)return false;for(;i<v.length;i++)c[i]=v[i];return true}u.c=Array.from(v);return true};
 function set(o){for(const k in o){const u=cur.u[k];if(!u)continue;const v=o[k];switch(u.t){case gl.FLOAT:if(u.a){if(fresh(u,v))gl.uniform1fv(u.l,v)}else if(u.c!==v)gl.uniform1f(u.l,u.c=v);break;case gl.FLOAT_VEC2:if(fresh(u,v))gl.uniform2fv(u.l,v);break;case gl.FLOAT_VEC3:if(fresh(u,v))gl.uniform3fv(u.l,v);break;case gl.FLOAT_VEC4:if(fresh(u,v))gl.uniform4fv(u.l,v);break;case gl.INT:if(u.c!==v)gl.uniform1i(u.l,u.c=v);break;case gl.INT_VEC2:if(fresh(u,v))gl.uniform2iv(u.l,v);break;case gl.FLOAT_MAT4:if(fresh(u,v))gl.uniformMatrix4fv(u.l,false,v);break;default:{if(!v)break;gl.activeTexture(gl.TEXTURE0+v[0]);gl.bindTexture(v[1].d3?gl.TEXTURE_3D:gl.TEXTURE_2D,v[1].t);gl.bindSampler(v[0],v[2]||null);if(u.c!==v[0])gl.uniform1i(u.l,u.c=v[0])}}}}
 function pass(t,n=3){gl.bindVertexArray(R.v0);gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.fb:null);gl.viewport(0,0,t?t.w:canvas.width,t?t.h:canvas.height);gl.drawArrays(gl.TRIANGLES,0,n)}

 // the part of the picture that shows: frame.js, or
 // fit 'scene': the whole composition in every shape, from the top of the window to the front edge of the desk (345 rows), and at least the columns from the monitor to the cat (234). What a wide window has more is room at the sides
 function whole(){const b=canvas.getBoundingClientRect(),d=window.devicePixelRatio||1,cw=Math.max(1,Math.round(b.width*d)),ch=Math.max(1,Math.round(b.height*d));let s=Math.max(1,Math.floor(Math.min(ch/345,cw/234)*(opt.zoom||1)));while(Math.ceil(cw/s)>W-8||Math.ceil(ch/s)>H-4)s++;const w=Math.ceil(cw/s),h=Math.ceil(ch/s);return{s,d,cw,ch,w,h,crop:[Math.round(cl(CX-3-w/2+18*ss(420,234,w),4-GX,W-GX-w-4)),Math.round(cl(36-(h-345)*.25,2,H-h))]}}
 // the fade at the foot starts below the newspaper, the glass and the cat, whose lowest row is 338
 const FOOT=(crop,h)=>(340-crop[1])/h;
 const PICT={W,H,GX,GY};function grid(){if(opt.fit=='scene')return whole();const b=canvas.getBoundingClientRect();return shown(b.width,b.height,window.devicePixelRatio||1,opt.safe,PICT,opt.scale)}
 function size(){const {s,d,cw,ch,w,h,crop}=grid();if(canvas.width!=cw||canvas.height!=ch){canvas.width=cw;canvas.height=ch}
  if(R.w!=w||R.h!=h){for(const k of ['wh','sk','skyT','seaT','outT','star','tree','hdr','base','base2','air','b1','b2','b3','b4','u1','u2','u3','out'])if(R[k]){if(R[k].z)gl.deleteRenderbuffer(R[k].z);gl.deleteTexture(R[k].t);gl.deleteFramebuffer(R[k].fb)}const T=(a,f=16,l=1)=>R.target(Math.max(1,Math.ceil(w/a)),Math.max(1,Math.ceil(h/a)),f,l);Object.assign(R,{w,h,tree:T(1,16,0),star:T(1,16,0),wh:T(1,32,0),sk:R.target(w+2*G.RIM,h+2*G.RIM,35,0),skyT:T(1,33,0),seaT:T(1,33,0),outT:null,hdr:T(1),base:T(1),base2:T(1),fresh:true,at:null,air:T(2),b1:T(2),b2:T(4),b3:T(8),b4:T(16),u1:T(2),u2:T(4),u3:T(8),out:T(1,8)})}
  if(!R.outT&&has('view'))R.outT=R.target(w,h,33,0);
  R.s=s;R.home=crop;R.css=s/d;R.crop=crop.map((v,i)=>v+st.pan[i])}

 // what the sky does by itself: the seed of the visit, the month and the day choose; one event a day at most
 let seed=opt.seed??Math.floor(Math.random()*1e6),month=new Date(opt.date??Date.now()).getMonth();
 function auto(t){const u=t*.032+.27+.5,d=Math.floor(u-1/24),h=(u-1/24-d)*24+2,o=ODDS(month),r=hs(d+seed,31),x0=1.2+.6*hs(d+seed,32);let a=0;
  // once in a while it snows over Singapore, which it never did: three days in a hundred, from the morning or from the evening. Not by itself where its program would hold up the picture and is not there yet
  if(hs(d+seed,77)<.03&&(par||!up||has('outS'))){const e=h-(hs(d+seed,78)<.5?5:15);return e<0?{x:x0,sun:0,on:0}:{x:x0+(2-x0)*ss(0,2,e),sun:0,on:ss(0,2,e)*(1-ss(6,8,e)),snow:ss(0,2,e)*(1-ss(6,8,e))}}
  const k=o.findIndex(v=>r<(a+=v)),at=k<0?0:(scenic([12.4,3.2,14.2,7.4][k]+1.6*hs(d+seed,33))+22)%24+2,e=h-at;if(k<0||e<0)return{x:x0,sun:0,on:0};
  const w=k==3?ss(0,3,e)*(1-ss(11,15,e)):k==2?ss(0,1.6,e)*(1-ss(3,4.6,e)):ss(0,2.4,e)*(1-ss(4.6,7.2,e));return{x:x0+([4,4,2.9,0][k]-x0)*w,sun:k==2?1:0,on:w}}
 // snow in the first hundred seconds: a browser that stands still while it builds had better do that while it loads
 const soon=()=>{if(!st.wx)for(let k=0;k<100;k+=4)if(auto(clock-st.skip+k).snow)return true;return false};
 const named=v=>v==null||v==='auto'?null:typeof v=='object'?v:v==='shower'?{x:2.9,sun:1}:v==='after'?{x:1.5,wet:.95}:v==='snow'?{x:2,snow:1}:v==='fair'?{x:1.5}:{x:!isNaN(v)?cl(+v,0,4):Math.max(0,DIAL.indexOf(v))};
 const want=t=>{if(st.wx)return st.wx;const a=auto(t);return st.calm>.01?{x:a.x+((st.open??1.5)-a.x)*st.calm,sun:a.sun,on:a.on,snow:(a.snow||0)*(1-st.calm)}:a};
 // snow comes from one low even deck, with little wind. So it takes the place of the weather that the dial says, by the share that falls
 const snowW=W=>!st.sn?W:W.map((v,i)=>v+([.24,.30,0,0,.16,0][i]-v)*st.sn);
 const state=(x1,x2,x3,sun)=>{const a=[...wx(x1)];if(st.wind!=null)a[4]=st.wind;const b=wx(x2),c=wx(x3),r=Math.min(b[2],c[2]);return[b[0]+(.43-b[0])*sun*ss(1.8,2.6,x2),b[1]*(1-.86*sun),r,b[3],a[4],c[5]*(b[5]>0?1:0)]};
 // wind and light first, then cloud, then rain, and the wet glass last; it dries when the rain is over
 function weather(t,dt){const w=want(t);st.wt=w;if(up&&has('view')&&!has('outS')&&(w.snow||!st.wx&&auto(t+8).snow))need('outS');if(dt===null){st.x1=st.x2=st.x3=w.x;st.sunny=w.sun||0;st.sn=w.snow||0;st.dep=st.sn*.9;st.W=snowW(state(w.x,w.x,w.x,st.sunny));let m=w.wet??0;if(!st.wx&&st.calm<.99)for(let k=0;k<24;k++)m=Math.max(m,cl(wx(auto(t-k*.35).x)[2]*2.2)*(1-k*.35/7));st.wet=Math.max(m,cl(st.W[2]*2.2));S.nd.x=st.ndT=w.x;S.nd.v=0}
  else{const e=k=>1-Math.exp(-dt*k);st.x1+=(w.x-st.x1)*e(1.9);st.x2+=(st.x1-st.x2)*e(1.5);st.x3+=(st.x2-st.x3)*e(1.25);st.sunny+=((w.sun||0)-st.sunny)*e(1.2);st.sn+=((has('outS')&&w.snow||0)-st.sn)*e(.75);if(st.sn<.002&&!w.snow)st.sn=0;st.W=snowW(state(st.x1,st.x2,st.x3,st.sunny));const r=st.W[2],warm=(1-st.sn)*(.05+.10*r+.05*(1-st.W[1]));
   // it settles fast at first, and later the ground cools no further. When it is over it melts, for this is Singapore, and the water drips and runs like after rain
   st.dep=cl(st.dep+dt*(st.sn*.15*(1.02-st.dep)-warm*(st.dep>0?1:0)));if(st.dep>.02&&st.sn<.3)st.wet=Math.max(st.wet,Math.min(.75,(1-st.sn)*(1.2-st.dep)*.8*ss(0,.12,st.dep)));
   st.wet=r>.02?Math.min(1,st.wet+dt*Math.min(.9,r*1.1)*(1-st.wet)*1.6):Math.max(w.wet??0,st.wet-dt*.13);st.ndT=st.wx||jump?w.x:auto(t+1.6).x}}
 // fireworks. On other days: one comparison with the clock of the machine in each picture, and nothing is made
 // egg: how long the show goes on that somebody asked for with three quick taps on the water in front of the hotel. big: the midnight of the new year, seconds since
 let occ=opt.occasion??'date',day0=null,occNext=0,fire=null,egg=0,eggK=null,eggH=false,big=-1,home0=null,knocks=[],fdt=0;
 const occasion=()=>egg>0?eggK:occ=='date'?day0:occ=='none'?null:occ,stay_=()=>home0!==null||eggH; // the fast day waits while such a show is on
 const midnight=()=>{const now=Date.now();occNext=FW.nextChange(now);day0=FW.occasionAt(now);const c=occ=='none'?null:FW.countAt(now),was=big;mon.count=!c?null:c.left?still()?null:String(c.left):c.since<20?String(c.year):null;big=c?c.since??-.5:-1;
  // in the last seconds it becomes night outside, whatever the hour is there; afterwards the scene goes back to its own hour
  if(c&&up&&!still()&&(!c.left||c.left<=4)&&home0===null){home0=clock;if(light(clock).night<.9){if(real()){stay=FW.BIG+8;st.away=true}fly(nearest(22,clock+8),3.2,{home:true})}}
  if(!c&&home0!==null){const h=home0;home0=null;if(mode!='cycle'&&!real()&&up)soft(nearest(hourAt(h),clock))}};
 function sparks(dt,L){if((still()||!up)&&Date.now()>=occNext)midnight();const k=occasion();if(!k&&!fire)return null;const ok=L.night>.55&&L.storm<.35&&!dr.shut(),dim=(1-.5*Math.min(1,L.rain*1.6))*(1-.45*L.haze)*ss(.5,.8,L.night)*(1-ss(.2,.45,L.storm));
  if(!fire){if(!ok||!k||!need('fire','fglow'))return null;fire=FW.show(seed%89);}
  if(still()){if(!ok||!k){fire=null;return null}if(fire.shells.length<2){fire=FW.show(4);FW.STILL.forEach(a=>fire.add(k,true,a))}}
  else if(!fire.step(dt,{on:ok&&!!k,set:k,big:big>=0,left:big>=0?FW.BIG-big:99,wind:L.wind})&&(!ok||!k)){fire=null;return null}
  for(const s of fire.ev.splice(0)){const v=(big>=0?.9:.65)*(.7+.3*hs(s.seed,5));snd.play(thump,v,.55+.35*hs(s.seed,6));if(s.kind==3)snd.play(crackle,v,.55);if(!fire.seen){fire.seen=true;S.ear.v=8;st.eyeT=.8;st.eyeEnd=2.2}}
  const l=fire.light(dim);l.dim=dim;return l}
 // hours of the clock from the time of the scene, and back
 const lerpT=(X,Y,v)=>{let i=0;while(i<X.length-2&&v>X[i+1])i++;return Y[i]+(v-X[i])/(X[i+1]-X[i])*(Y[i+1]-Y[i])};
 const hourAt=t=>{let q=fr(t*.032+.52)*24;if(q>22.2)q-=24;return(lerpT(HX,HY,q)+31)%24},scenic=h=>{let q=(h-7+48)%24;if(q>23.58)q-=24;return(lerpT(HY,HX,q)+31)%24};
 // everything that depends on the hour
 // a click on the window or the tree sends a gust from that place, seen in the plane of the tree
 const blowAt=h=>{st.gust=1;st.gA=0;const [x,y]=h.g?[h.g[0]+138,h.g[1]+50]:[190,140];st.gO=[(x-CX)/F*18+EYE[0],(CY-y)/F*18+EYE[1]]};
 function light(t,a=t,live=false){const u=fr(t*.032+.27),th=(u-.75)*2*PI;const day=fr(u+.25)*2*PI,wp=a=>a-.32*Math.sin(2*a);const A=wp(day),B=wp(day-PI),dir=(a,top,east)=>{const s=Math.sin(a),el=top*Math.sign(s)*Math.pow(Math.abs(s),1.25),az=-(Math.cos(a)>0?east:.33)*Math.cos(a)-.035;const e=el+(.175-el)*ss(-.06,.0,el)*(top>.5&&el<.175?1:0);return{el,az,d:[Math.sin(az)*Math.cos(e),Math.sin(e),-Math.cos(az)*Math.cos(e)],px:[CX+Math.tan(az)*F,CY-Math.tan(el)/Math.cos(az)*F]}};
  // A cheat: the light of a low sun comes from 10 degrees (.175) above the horizon at least, while the sun itself stays lower in the picture.
  // Without it the window sill would keep the last light off the desk
  const S=dir(A,.60,DAWN[0]),M=dir(B,.20,DAWN[1]),night=1-ss(-.085,.035,S.el),up=ss(-.02,.55,S.el);
  const day_=Math.floor(t*.032+.27+.5-1/24),hr=hourAt(t),ho=fr(t*.032+.27+.5+1/24)*24,[,st_,,hz_]=st.W,after=st.wet*(1-ss(0,.25,st.W[2])),noon=ss(.34,.56,S.el)*(1-st_)*(1-.8*hz_);
  const ty=cloudType(hr,st.W);let cov=1-sunThrough(S.px,a,ty,a+st.dr),covM=1-sunThrough(M.px,a,ty,a+st.dr);if(live&&st.cov!==null){const e=1-Math.exp(-dtL*3.2);cov=st.cov+=(cov-st.cov)*e;covM=st.covM+=(covM-st.covM)*e}else if(live){st.cov=cov;st.covM=covM}const dim=(1-.80*cov*ss(.03,.12,S.el))*(1-.90*st_)*(1+.30*after)*(1-.93*st.sn);
  const hzT=el=>[.62,.84,1.22].map(b=>Math.exp(-b*.42*hz_/Math.max(Math.sin(Math.max(el,0)),.09)));const sunUp=ss(-.012,.060,S.el),k=ss(.02,.45,S.el),sc=mul(mx(mx([1,.31,.085],[1,.66,.40],k),[1,.86,.68],noon),(3.0-1.1*k)*sunUp*dim).map((v,i)=>v*hzT(S.el)[i]*[1+.16*after,1-.10*after,1-.38*after][i]),mo=mul([.34,.46,.95],.50*ss(.02,.10,M.el)*night*(1-.6*covM)*(1-.8*st_)).map((v,i)=>v*hzT(M.el)[i]);const moon=dot(mo,[1,1,1])>dot(sc,[1,1,1]);
  const hv=(x,y)=>{const hz=(y-30)/(CY-30),ds=Math.hypot(x-S.px[0],y-S.px[1])/1.5;return .55+hz*.75+up*1.15*(.55+.45*hz)+(1-night)*.95*ss(.55,1,hz)+3.0*Math.exp(-ds/58)*ss(-.09,.03,S.el)};const sk=(x,y,g)=>{const c=mx(lin(ramp(hv(x,y)+.25)),[.62,.74,.98],noon*.8);return mul(add(mx(c,[.10,.085,.15],st_*.75),[.006,.007,.020]),g*(1-.25*cov)*(1-.35*st_))},g=1.55+.9*up;
  // the sky lights the room in three parts; at night the town adds a little warm light from below
  const sky=[add(sk(190,150,g),[.020,.010,.008],night),add(sk(470,150,g),[.020,.010,.008],night),sk(330,55,g*1.05)];
  // lying snow throws the light of the sky back up into the room, cool by day; at night it is the light of the town
  if(st.sn+st.dep>0)for(let i=0;i<3;i++){const y=dot(sky[i],[.35,.5,.15]);sky[i]=add(mx(sky[i],[y*.94,y,y*1.16],.55*Math.max(st.sn,st.dep*.6)).map(v=>v*(1+.38*st.dep+.15*st.sn)),mul([.030,.022,.030],night*Math.max(st.sn,st.dep*.6)))}
  const m=mul(add(add(sky[0],sky[1]),sky[2]),1/3/g),lu=dot(m,[.35,.5,.15]),dawn=ss(4.4,6.2,ho)*(1-ss(7.6,9.6,ho));
  // the light in the air: rain is grey, haze takes the blue away, mist at dawn keeps the colour of the sky
  const air={med:[st.W[2]*.95,hz_*.42,(dawn*.55*(1-hz_)+after*.20)*(1-st_)],R:mx([.150,.172,.215],[.036,.034,.060],night).map(v=>v*(.55+.75*Math.min(1,lu*2.6+night))),H:mx(mul([1,.90,.72],lu*.78),[.070,.043,.026],night),M:mx(add(mul(m,.62),[.05,.045,.06]),[.030,.028,.050],night),S:mul(sc.map((v,i)=>v*(1-night)),.030),g:.74};
  if(hz_>0){const a=mul([1,.86,.62],lu*.35*hz_*(1-night));for(let i=0;i<3;i++)sky[i]=add(mx(sky[i],Array(3).fill(dot(sky[i],[.35,.5,.15])).map((v,j)=>v*[1.1,.95,.72][j]),.6*hz_),a)}
  return{ty,air,haze:hz_,wind:st.W[4],rain:st.W[2],elec:st.W[5],wet:st.wet,snow:st.sn,dep:st.dep,u,S,M,night,up,moon,sun:moon?M:S,sc:moon?mo:sc,sky,ex:mx([1.02],[1.75],night)[0]*(1-.18*up+.16*noon),noon,moonK:ss(.0,.075,M.el),cov,storm:st_,after,hr,...flashAt(a)}}
 // lightning: at most one flash in each five seconds, a quick rise and a slow fall, no flicker. None while time runs or with reduced motion
 function flashAt(a){const i=Math.floor(a/5),r=hs(i,seed%97+3),h=a-i*5-.4-2.6*hs(i,8);let b=0;if(opt.bolt!=null)b=opt.bolt;else if(!still()&&!jump&&st.W[5]>.15&&r<.25+.65*st.W[5]&&h>0)b=ss(0,.08,h)*Math.exp(-h*2.9)*(.55+.45*hs(i,9))*ss(.1,.6,st.W[5]);const far=opt.boltAt!=null?opt.boltAt:hs(i,10);return{bolt:b,bx:185+hs(i,6)*250,by:far>.62?96:66+hs(i,7)*44,bs:far>.62?1:0,bi:i%50}}
 function sunMat(L){const n=mul(L,-1),u=nrm(cross([0,1,0],n)),v=cross(n,u),c=[0,1.55,-.13];let a=0,b=0;for(const x of [-1.16,1.16])for(const y of [-.77,.77]){a=Math.max(a,Math.abs(u[0]*x+u[1]*y));b=Math.max(b,Math.abs(v[0]*x+v[1]*y))}const D=17,m=R.sunM;
  for(let i=0;i<3;i++){m[i*4]=u[i]/a;m[i*4+1]=v[i]/b;m[i*4+2]=n[i]*2/D}m[12]=-dot(u,c)/a;m[13]=-dot(v,c)/b;m[14]=-dot(n,c)*2/D-1+2*13/D;m[15]=1;const h=R.sunH;h.set(m);for(let i=0;i<4;i++)for(let r=0;r<3;r++)h[i*4+r]=m[i*4+r]*.5+(i==3?.5:0);return{m,h,e:[a*2,b*2]}}
 const nearL=.04,farL=1.5,kL=1/Math.tan(1.13),projL=new Float32Array([kL,0,0,0,0,kL,0,0,0,0,-(farL+nearL)/(farL-nearL),-1,0,0,-2*farL*nearL/(farL-nearL),0]);
 function lampMat(p){const f=p.d,s=nrm(cross(f,[0,0,1])),u=cross(s,f),e=p.h,V=R.viewL;V.set([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,e),-dot(u,e),dot(f,e),1]);mm(projL,V,R.lh)}

 // t: the hour. a_: the time of everything that moves by itself. They differ after somebody clicked the sun
 function render(t,force){view();size();if(still())st.pw=power();weather(t,force&&!keepWx?null:dtL);keepWx=false;const a_=t-st.skip,{w,h,crop,home}=R,L=light(t,a_,!force),F1=sparks(force?0:fdt,L);fdt=0;let gi=1;
  if(F1)L.sky=L.sky.map((c,i)=>add(c,F1.sum.map(v=>Math.round(v*24)/24),i==2?.034:.052));
  // behind a drawn curtain the sky lights the room through the cloth: weaker, warmer, and the sun on the cloth makes it a lamp of its own
  const cv=dr.cover(),cvA=(cv[0]+cv[1])/2,shut=dr.shut(),skyO=L.sky,sunCl=mul([1,.86,.68],Math.max(0,-L.sun.d[2])*.13);L.sky=L.sky.map((c,i)=>{const k=i==2?cvA:cv[i];return add(c.map((v,j)=>v*(1-k*(1-[.40,.35,.28][j]))),L.sc.map((v,j)=>v*sunCl[j]),k)});L.ex*=1+.30*cvA*(1-L.night);
  const sunSeen=dr.at(EYE[0]+(L.sun.px[0]-CX)*2.855/F,EYE[1]-(L.sun.px[1]-CY)*2.855/F)<0?1:0;st.sunK=force?sunSeen:st.sunK+(sunSeen-st.sunK)*(1-Math.exp(-dtL*9));
  // the lamp: warms up, flickers once when it comes on, dims when the day comes
  const au=.10+.90*Math.max(L.night,L.storm*.80,L.haze*.45);if(force||st.auto===null)st.auto=au;else st.auto+=(au-st.auto)*(1-Math.exp(-dtL*(au>st.auto?1.5:3)));const auto_=st.auto;const mv=still()?0:1,ht=cl(wo.heat),lampK=(st.lamp>.99&&lampTo()>.5&&ht>.985?1:Math.pow(ht,1.7))*auto_*(1+.30*wo.warm)*(1-.42*cl(S.dip.x,-.2,1)*mv);
  const warm=mx([1,.26,.035],mx([1,.60,.27],[1,.55,.21],wo.warm*.7),cl(.28*lampK+.95*Math.pow(ht,2.4)-.23)),lampC=mul(warm,1.35*lampK),ax=mv?S.aim.x:st.aimT,tx=mv?S.tilt.x:st.tiltT,pose=lampPose(ax,tx);
  // the tail: a slow curl of the tip with long rests; a click adds a swish that dies away
  const TA=wo.tail.a,swA=mv*Math.min(1,Math.abs(TA[7]-idleTail(1))*.5),sy=mv?u=>{const x=cl(u)*7,k=Math.min(6,x|0);return TA[k]+(TA[k+1]-TA[k])*(x-k)}:()=>0,bend=u=>{const v=sy(u);return v>0?v:v*.22},lift=u=>u*u*(.030*Math.max(0,sy(1))+.022*Math.abs(sy(u)));
  const lk=[pose.h,pose.d].flat().map(v=>v.toFixed(3)).join(),key=!force&&R.key&&tick&1&&swA<.02&&lk==R.lk?R.key:lk+[bend(.5),bend(1),lift(1)*20].map(v=>v.toFixed(3)).join();gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  if(key!=R.key||force){
   const m=R.mesh,turn=force||lk!=R.lk;R.key=key;R.lk=lk;if(turn)lampMat(pose);
   const lamp=m.lk!=lk;let tail=m.mv!==mv;
   if(lamp){m.lampMesh(pose);m.lk=lk;m.lampV++}
   // The key samples only two places. A lamp turn also picks up smaller changes anywhere along the tail.
   if(mv)for(let i=0;i<8;i++)if(m.joints[i]!=TA[i])tail=true;
   if(tail){m.tailMesh(bend,lift);m.joints.set(TA);m.mv=mv;m.tailV++;for(let i=0;i<8;i++)for(let j=0;j<3;j++)m.points[3*i+j]=m.samples[i][j]}
   if(lamp||tail){
    m.slot=(m.slot+1)%3;const slot=m.slots[m.slot],start=slot.lampV===m.lampV?m.split:slot.lampV?m.fixed:0,end=slot.tailV===m.tailV?m.split:m.data.length;
    if(end>start){gl.bindBuffer(gl.ARRAY_BUFFER,R.bL);gl.bufferSubData(gl.ARRAY_BUFFER,slot.offset+4*start,m.data,start,end-start)}
    slot.lampV=m.lampV;slot.tailV=m.tailV
   }
   R.vL=m.slots[m.slot].vao;
   gl.bindFramebuffer(gl.FRAMEBUFFER,R.lampS.fb);gl.viewport(0,0,512,512);gl.clear(gl.DEPTH_BUFFER_BIT);use('sh',{uM:R.lh});gl.bindVertexArray(R.vS);gl.drawArrays(gl.TRIANGLES,0,R.nS);gl.bindVertexArray(R.vL);gl.drawArrays(gl.TRIANGLES,R.nA,R.nL-R.nA)}
  // the shadows from the sun are new in every second picture, those without the pass for the air; they keep the direction they were made with
  const shN=tick&1||force||!R.sm||R.smMoon!=L.moon,sm=R.sm=shN?sunMat(L.sun.d):R.sm;R.smMoon=L.moon;if(shN){gl.bindFramebuffer(gl.FRAMEBUFFER,R.sun.fb);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);use('sh',{uM:sm.m});gl.bindVertexArray(R.vS);gl.drawArrays(gl.TRIANGLES,0,R.nS);gl.bindVertexArray(R.vL);gl.drawArrays(gl.TRIANGLES,0,R.nL)}
  const wt=still()?0:Math.floor(a_*11)/11,gi_=Math.floor(a_/8),blow=.10+.14*(1-L.night)+.62*L.wind,tr0={...R.tr.u,uDen:[13,R.tr.den],uLeaf:[10,R.tr.leaf],uWind:[wt,.10+.10*(1-L.night)+.5*L.wind,.04+.05*(1-L.night)+.10*L.wind+.12*L.rain],uGust:still()?[0,0,0,0,0,0,0,0]:[-14,3,a_-gi_*8,blow*(.45+.55*hs(gi_,71)),...st.gO,st.gA,st.gA<9?.85:0]};if(shN&&opt.tree!==false){use('treeS',{...tr0,uM:sm.m});gl.bindVertexArray(R.tr.vS);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.tr.near>>1);gl.bindVertexArray(R.tr.vW);gl.drawElements(gl.TRIANGLES,R.tr.nw,gl.UNSIGNED_SHORT,0)}gl.disable(gl.DEPTH_TEST);
  const rpm=wo.rpm*(mv||.55),sr=drawScreen(R.scrD,a_,1,st.job+wo.job,{r:rpm,g:wo.green,a:wo.amber,h:real()?L.hr:-1,n:mon.now(R.css<1.6,!mv),j:mv*mon.jit});gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.scr.t);if(!sr.same||R.scrNew!==R.scr){R.scrNew=R.scr;gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SW,SH,gl.RGBA,gl.UNSIGNED_BYTE,R.scrD)}
  const scB=opt.safe?1+.8*(1-ss(.15,.6,(276-home[0])/w)):1; // where words and a scrim lie over the left half, the monitor shines more
  const sb=1.7*scB*st.pw*(1+.75*rpm+.9*cl(S.bright.x,-.3,1)*mv)*(1-.45*cl(S.dip.x,-.2,1)*mv),scr=sr.sum.map(s=>add(mul(s,sb),[.10,.75,.28],sr.flash*1.1*st.pw)).map(c=>mx(c,Array(3).fill(dot(c,[.35,.5,.15])),Math.max(.5*cl(wo.green),.65*(1-L.night)))); // by day the glow of the screen is hardly a colour
  // where the present sun is on the baked path, for its bounced light
  const a=Math.acos(cl(-(L.sun.az+.035)/.33,-1,1))/PI,si=cl((a-.03)/.94*8,0,7.999),s0=si|0,sf=si-s0,li=cl(pose.h[0]*0+cl(ax,-1,1)+1,0,1.999),l0=li|0,lf=li-l0;
  if(L.bolt>0){const f=[.62,.60,.95].map(v=>v*L.bolt),x=cl((L.bx-190)/240);L.sky=L.sky.map((c,i)=>add(c,f,i==2?1.0:i?2.6*x+.3:2.6*(1-x)+.3));if(L.bolt>.4&&bolts!==L.bi){bolts=L.bi;if(mv){S.ear.v=12;const far=hs(L.bi,12);thunder=1.1+2.9*far;snd.play(boom,1-far,thunder)}}}
  const sh=st.sh,shK=sh.join(),slid=shK!=R.shK,by=R.at?crop.map((v,i)=>v-R.at[i]):[0,0];R.shK=shK;R.at=[...crop];
  const X=wo.sp,sk=X.on?X.k:0,tr_=S.spoon.x*.006,KU={uSpA:[X.on?X.x:REST[0],.016,X.on?X.z:REST[1]],uSpB:[.045+(.034+.012*Math.cos(X.ph)-.045)*sk+tr_,.176+.008*sk,-.004+.013*Math.sin(X.ph)*sk+tr_],uMk:cl(KP.mix)};
  // the kopi: milk and surface from the simulation, only when they changed
  if(KP.dirty||R.kp!==1){R.kp=1;KP.dirty=false;for(let i=0;i<1600;i++){MD[i*4]=cl(KP.d[i])*255;MD[i*4+3]=255}for(let j=0;j<32;j++)for(let i=0;i<32;i++){let k=j*32+i;if(!KP.mask[k]){const a=i-15.5,b=j-15.5,r=12.8/Math.hypot(a,b);k=Math.round(15.5+b*r)*32+Math.round(15.5+a*r)}SF[(j*32+i)*4]=KP.h[k]}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.milk.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,40,40,gl.RGBA,gl.UNSIGNED_BYTE,MD);gl.bindTexture(gl.TEXTURE_2D,R.surf.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,32,32,gl.RGBA,gl.FLOAT,SF)}
  if(R.pg!==page){R.pg=page;const d=new Uint8Array(72*36*4);news(d,0,page);news(d,18,page+1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.news.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,72,36,gl.RGBA,gl.UNSIGNED_BYTE,d)}
  // drops on the pane, fifteen pictures a second, and only while it is wet
  if(R.clothV!=dr.rev){R.clothV=dr.rev;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.cloth.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NS,NY*2,gl.RGBA,gl.FLOAT,dr.T)}
  const gw=st.wet>.012&&!shut&&has('glass');if(R.warm=='glass'&&!gw){use('glass',{uT:0,uGl:[0,0],uWipe:[6,R.wipe]});pass(R.gls)}if(gw){const k=still()?1:Math.floor(a_*15);if(R.gk!==k&&!(tick&1)||force){R.gk=k;if(wipe.on){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,R.wipe.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,86,54,gl.RGBA,gl.UNSIGNED_BYTE,wipe.d)}use('glass',{uT:still()?37:k/15,uGl:[st.wet,L.rain],uWipe:[6,R.wipe],uRun:Array.from({length:4},(_,i)=>runs[i]?[runs[i].x,runs[i].y,runs[i].r]:[0,0,0]).flat()});pass(R.gls);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,R.gls.t);gl.generateMipmap(gl.TEXTURE_2D)}}
  const T={...KU,uGls:[13,R.gls,R.mip],uGlsOn:gw?1:0,uSoft:1+2.6*L.haze+.8*L.storm,uGeo:[0,R.geo],uSunS:[1,R.sun,R.smp],uLampS:[2,R.lampS,R.smp],uSunZ:[3,R.sun],uLampZ:[4,R.lampS]};
  const br=still()?.5:.5+.5*Math.sin(a_*1.5),ear=still()?0:cl(S.ear.x*1.7+(fr(a_*.083)<.035?Math.sin(fr(a_*.083)*180):st.earP),-1.2,1.2);
  const base={...T,uView:VIEWS.indexOf(outer),uSnow:[L.snow,L.dep],uCur:dr.edge.subarray(0,4),uCurV:dr.edge.subarray(4,6),uCrop:crop,uSize:[w,h],uCS:[a_+st.dr,.34*(1-L.night)*(1-L.storm)*(1-L.rain)*(1-L.haze)*ss(.02,.16,L.S.el)],uPar:sh[10],uCSh:sh[6],uPan:st.pan,uT:a_,uExp:L.ex,uNoon:L.noon,uNight:L.night,uUp:L.up,uSunD:L.sun.d,uSunC:mul(L.sc,gi),uSunPx:L.S.px,uMoonPx:L.M.px,uSunM:sm.h,uSunE:sm.e,uLampM:R.lh,uLampP:pose.h,uLampD:pose.d,uLampC:mul(lampC,gi),uTaps:12,uSky:L.sky.map(c=>mul(c,gi)).flat()};
  // Each light keeps its own strip and turn. Compare with the last draw so slow changes add up.
  const uMugOn=[+(dot(base.uSunC,[1,1,1])>.0005),+(base.uLampC[0]>.001)],uMugAxes=[];
  {const half=(i,k,v)=>{const old=R[k],a=[...v,...KU.uSpA,...KU.uSpB,KU.uMk],on=uMugOn[i];
    const draw=on&&(force||!old||a.some((x,j)=>Math.abs(x-old[j])>(j<3?.0008:j<9?.0005:.005)));
    if(draw||!on)R[k]=on?a:null;
    const b=R[k]||a,x=b[0]-(i?MGX:0),z=b[2]-(i?MGZ:0),l=Math.hypot(x,z);uMugAxes.push(l?x/l:1,l?z/l:0);return draw},
   sun=half(0,'mugSun',L.sun.d),lamp=half(1,'mugLamp',pose.h);
   // Even in the dark the first run must find the uniforms for when a light comes on.
   if(sun||lamp||only)use('mugMap',{...KU,uSunD:L.sun.d,uLampP:pose.h,uMugAxes});
   if((sun||lamp)&&!skip){if(!sun||!lamp){gl.enable(gl.SCISSOR_TEST);gl.scissor(sun?0:G.MW,0,G.MW,G.MT)}
    pass(R.mugMap);gl.disable(gl.SCISSOR_TEST);R.todo=2}}
  const tr=fr(a_/17),train=outer!='bay'?-1e3:st.call<7.2?-190+st.call/7.14*860:tr<.42&&st.call>17?-190+tr/.42*860:-1e3;
  // clouds: six pictures a second, and a cross-blend between the last two
  const CR=1/6;if(!shut){const k=Math.floor(a_/CR),
   // the next picture grows in strips over the frames before it is needed, so that no frame carries all of it. Its light is fixed when it begins, or the strips would show
   setup=n=>{const ct=n*CR,j=jump,z=j&&Math.min(1,(j.t+ct-a_)/j.T),l=light(j?j.x+z*(j.c[1]+z*(j.c[2]+z*(j.c[3]+z*(j.c[4]+z*j.c[5])))):ct+st.skip,ct);return{n,y:0,u:{uN:[5,R.n3],uL:l.sun.d,uCT:ct,uDr:ct+st.dr+(ct-a_)*st.drv,uCov:l.ty.cov+.03*Math.sin(ct*.11),uTy:[l.ty.H,l.ty.an,l.ty.w,l.ty.b],uOut:[R.ctmp.w,R.ctmp.h]}}},
   rows=(c,y)=>{y=Math.min(R.ctmp.h,Math.ceil(y));if(y<=c.y)return;use('cloud',c.u);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,c.y,R.ctmp.w,y-c.y);pass(R.ctmp);gl.disable(gl.SCISSOR_TEST);c.y=y},
   end=(c,o)=>{if(c.done)return;rows(c,1e3);use('box',{uTex:[5,R.ctmp]});pass(o);c.done=true};
   if(force||R.ct!=k&&R.ct!=k-1){end(setup(k),R.c0);end(setup(k+1),R.c1);R.ct=k;R.cn=null}
   else if(R.ct==k-1){const o=R.c0;end(R.cn||setup(k+1),R.c2);R.c0=R.c1;R.c1=R.c2;R.c2=o;R.ct=k;R.cn=null}
   else if(!(tick&1)){const c=R.cn??=setup(k+2);if(c.y<R.ctmp.h)rows(c,(a_/CR-k+.5)*R.ctmp.h);else end(c,R.c2)}}
  // the tree outside, with small ones by the blocks
  // They are drawn again only when the wind or the light has moved on: the mesh in an odd picture, with the bloom, and its look in the even one after it, with the light in the air. The other way round the slowest pictures took 0.5 ms more (tools/peaks.mjs)
  const TB={...base,uPar:[0,0],uCrop:[136,46],uSize:[R.crown.w,R.crown.h]};{const tk=[shut?Math.floor(a_*6):jump||st.gA<4?tick>>1:wt,opt.tree===false,outer,Math.round(st.dep*24)].join(),on=opt.tree!==false,sunL=dot(L.sc,[.33,.33,.33]),ws=cl(L.moon?sunL*1.5:sunL*1.1,0,1)*(L.moon?.8:1);
   const now=force||(tick&1)&&tk!=R.tr.key,red=force||R.tr.todo;R.tr.todo=now&&!force;if(now){R.tr.key=tk;R.tr.wind=tr0;gl.bindFramebuffer(gl.FRAMEBUFFER,R.tr.hi.fb);gl.viewport(0,0,R.tr.hi.w,R.tr.hi.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(on){const each=(k,n,wood)=>{for(let i=0;i<TREES.length;i++){if(i==6&&opt.corner===false)continue;const e=R.tr.est[KIND[i]];if(e&&outer=='street')continue;set({uI:i,uGrow:i==6?1.7:1,uEst:SHAPE[KIND[i]]});gl.bindVertexArray(e?e.v:i?R.tr.vF:R.tr.vN);gl.drawArraysInstanced(k,0,n,e?e.n:i==6?Math.round(R.tr.far*.62):i?R.tr.far:R.tr.near);if(e&&n>1){gl.bindVertexArray(e.w);gl.drawElements(gl.TRIANGLES,e.m,gl.UNSIGNED_SHORT,0)}}};
    const sk=L.sun.d.map(v=>Math.round(v*150)).join();if(sk!=R.tr.sk){R.tr.sk=sk;gl.bindFramebuffer(gl.FRAMEBUFFER,R.tr.lt.fb);gl.viewport(0,0,1024,60);use('treeL',{...base,...tr0});each(gl.POINTS,1)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.tr.hi.fb);gl.viewport(0,0,R.tr.hi.w,R.tr.hi.h);gl.enable(gl.DEPTH_TEST);use('tree',{...base,...tr0,uWs:ws,uLt:[14,R.tr.lt]});each(gl.TRIANGLE_STRIP,4);gl.bindVertexArray(R.tr.vW);for(const i of opt.corner===false?[0]:[0,6]){set({uI:i,uGrow:1,uEst:SHAPE[0]});gl.drawElements(gl.TRIANGLES,R.tr.nw,gl.UNSIGNED_SHORT,0)}gl.disable(gl.DEPTH_TEST)}}
   // the picture of the tree follows one frame after the mesh, so that no frame has to carry both. It is drawn in a place of its own (crown), whose corner is the point 136, 46 of the bake
   if(red){// which tones: noon, low sun, the time without sun, night, grey weather
   const el=L.S.el,day=ss(.0,.10,el)*(L.hr>12?.75:1),low=1-ss(.10,.30,el),g=cl(L.storm+.8*L.haze),mixT=T=>T.noon.map((_,i)=>mx(mx(mx(mx(T.noon[i],T.low[i],low),T.dusk[i],1-day),T.night[i],L.night),T.grey[i],g*(1-L.night)*.9));
   const tone={uRamp:mixT(LEAF).flat(),uBark:mixT(BARK).flat(),uGlow:mixT(GLOW).flat(),uPale:mixT(PALE).flat(),uFar:mx(ramp(.9),[.42,.36,.46],1-L.night*.6).map(v=>v*(1-.6*L.night)),uFarK:.22,uGlint:mul(L.sc,(1-L.night)*(1-L.cov)*(1-g)*1.6)};use('treeR',{...TB,...tone,uHi:[10,R.tr.hi]});pass(R.crown);
    if(on){gl.enable(gl.DEPTH_TEST);use('leaf',{...TB,...R.tr.wind,...tone,uWs:ws,uHiZ:[12,R.tr.hiZ],uLt:[14,R.tr.lt]});gl.bindFramebuffer(gl.FRAMEBUFFER,R.crown.fb);gl.bindVertexArray(R.tr.vN);gl.drawArraysInstanced(gl.POINTS,0,4,R.tr.near);if(opt.corner!==false){set({uI:6});set({uGrow:1.7});gl.bindVertexArray(R.tr.vF);gl.drawArraysInstanced(gl.POINTS,0,4,Math.round(R.tr.far*.62))}gl.disable(gl.DEPTH_TEST)}}
   // when only the view has turned, the same picture goes to its new place
   const at=[0,1].map(i=>TB.uCrop[i]-crop[i]-sh[TREE][i]),pk=at.join();if(red||pk!=R.tr.pk||R.tr.on!=R.tree){R.tr.pk=pk;R.tr.on=R.tree;const [x,y]=at,c=R.crown,a=Math.max(0,x),b=Math.max(0,y),e=Math.min(w,x+c.w),f=Math.min(h,y+c.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.tree.fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(e>a&&f>b){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,c.fb);gl.blitFramebuffer(a-x,b-y,e-x,f-y,a,b,e,f,gl.COLOR_BUFFER_BIT,gl.NEAREST)}}}
  // stars: a point each, and an arc behind it while time runs fast
  const sT=real()?moment(t,L.hr,day):skyTime(L.hr,opt.date),lit=.5-.5*Math.cos(moonAge(sT)*2*PI),arc=still()?0:st.arc;gl.bindFramebuffer(gl.FRAMEBUFFER,R.star.fb);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
  if(R.warm=='star'&&L.night<=.02&&R.nT){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use('star',{...base,uLst:0,uArc:0,uSeg:0,uStill:1});gl.bindVertexArray(R.vT);gl.bindFramebuffer(gl.FRAMEBUFFER,R.star.fb);gl.viewport(0,0,w,h);gl.drawArraysInstanced(gl.POINTS,0,1,1);gl.disable(gl.BLEND)}
  if(L.night>.02&&R.nT&&has('star')){const o={...base,uLst:sidereal(sT),uArc:arc,uSeg:arc?26:0,uStill:still()?0:1};gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use('star',o);gl.bindVertexArray(R.vT);if(arc)gl.drawArraysInstanced(gl.LINES,0,52,Math.min(R.nT,150));set({uSeg:0});gl.drawArraysInstanced(gl.POINTS,0,1,R.nT);gl.disable(gl.BLEND)}
  // the town: one of its three layers in each frame
  if(!shut||force)moveTown();{const o={...base,uCity:[6,R.city],uPz:[5,R.pz||R.city],uLie:[7,R.lie||R.city],uEs:EST.flatMap(e=>e.px),uStorm:L.storm,uWT:a_,uWet:st.wet,uHum:[damp(L),.5*Math.min(1,L.after)+1.1*st.wet*(1-L.night*.5)+.8*L.air.med[2],(.34+.4*L.haze)*(1-.8*Math.min(1,st.wet+L.after))],uFx:[0,wo.wave>=0&&wo.greenTo?wo.wave:-1,0,0],uSteel:Math.exp(-st.steelA*1.1)*(1+L.night),uShipB:[st.ship,st.shipA<1.8?.5+.5*Math.sin(st.shipA*7-1.6):0]},n=force?0:tick%3,m=force?3:1;if(!shut||force){use(LANDS[outer],o);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,n*176,720,m*176);pass(R.land);gl.disable(gl.SCISSOR_TEST)}}
  let pageOn=false;const pw=S.lean.x+.35*S.nod.x;
  // the room in the pane, only when it is darker outside than here, and only when the light or the lamp has changed
  const gh=opt.glass===false||shut||!has('ghost')?0:grown('ghost')*.08*ss(.02,.5,Math.max(lampK*L.night,L.night*.8,L.storm*.5)),gk=[key,lampK.toFixed(2),scr.flat().map(v=>v.toFixed(2))].join();if(R.warm=='ghost'||gh>.001&&(force||gk!=R.ghK&&tick%3==0)){R.ghK=gk;gl.bindFramebuffer(gl.FRAMEBUFFER,R.gho.fb);gl.viewport(0,0,260,112);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use('ghost',{...base,uGlow:mul(lampC,.42),uLampC:lampC,uScrC:scr.flat()});gl.bindVertexArray(R.vS);gl.vertexAttrib1f(2,-1);gl.drawArrays(gl.TRIANGLES,0,R.nS);gl.bindVertexArray(R.vL);gl.drawArrays(gl.TRIANGLES,0,R.nL);gl.disable(gl.DEPTH_TEST)}
  // the swing of the large plants in steps of a third of a pixel, so that a calm leaf costs no picture
  const leaf=()=>{const q=v=>Math.round(mv*cl(v,-1.4,1.4)*10)/10,g=.10+.34*st.gust+.18*L.wind,s=(p,w,d)=>q(p.x-p.v*d+g*Math.sin(a_*w-d*w*2.2)*(.6+.4*Math.sin(a_*.31)));return[s(S.fern,1.5,0),s(S.fern,1.5,.16),s(S.mon,1.1,0),s(S.mon,1.1,.22)]};
  const U={uMugOn,uMugAxes,uMugMap:[24,R.mugMap],uWhere:[16,R.wh],uSkyT:[17,R.skyT],uSeaT:[18,R.seaT],...R.outT&&{uOutT:[22,R.outT]},uStep:[19,R.steps],uTwo:R.two?1:0,uScB:scB,uSkyO:skyO.map(c=>mul(c,gi)).flat(),uCloth:[10,R.cloth],uGustL:mv*cl(.55+.8*st.gust+1.1*st.W[4],0,1.7),uNam:name(),uVeil:opt.name===false?0:mx([1],[.62],L.night)[0],uGh:gh*gi,uGhP:sh[MIRROR].map(v=>-v),uGho:[15,R.gho],uCatB:[mv*(cl(S.sq.x,-.16,.16)+.007*wo.purr*Math.sin(a_*67)),mv*cl(S.head.x,-.3,1.3),mv*(S.lean.x*4+S.nod.x*5),mv*cl(S.rise.x,-.2,1.2)],uKb:[wo.wave>=0?wo.wave*.34:9,mv*(wo.wave>=0?1:0),rpm*.7,0],uFx:[rpm*mv,wo.wave>=0&&wo.greenTo?wo.wave:-1,wo.paw.x*mv,wo.meow>=0&&wo.meow<1.5||letters>0?1:0],uBtn:[...BTN,1,cl(wo.rpm*1.4)],uKeys:[0,1,2,3].flatMap(i=>{const k=wo.keys[i];return k?[k.x,k.z,k.a<.10?.45:1+.35*Math.exp(-(k.a-.1)*9),1]:[0,0,1,0]}),uDrops:[0,1,2,3,4].flatMap(i=>{const q=wo.drops[i];return q?[q.x,q.z,Math.max(.001,q.a)]:[0,0,0]}),uPage:[mv*wo.page.f,0,0],uNews:[14,R.news],uPics:[23,R.pics],uStar:[12,R.star],uMoonO:[1.6,-(2.*8.2*Math.max(lit,.20)+.4)],uTree:[11,R.tree],...base,uPar:sh[TOWN],uVol:1,uMix:fr(a_/CR),uCl0:[8,R.c0,R.lin],uCl1:[9,R.c1,R.lin],uStorm:L.storm,uRain:L.rain,uBolt:L.bolt,uBoltP:[L.bx,L.by,L.bs,L.bi],uMed:L.air.med,uAirR:L.air.R,uAirH:L.air.H,uAirM:L.air.M,uAirS:L.air.S,uAirG:L.air.g,uSlant:.05+.26*L.wind,uFall:still()?0:1,uDeps:3,uRefr:1,uWet:st.wet,uSock:[...st.sock,st.pw],uBar:[...CAL,leaf_(),mv?S.cal.x*6:0],uWheel:mv?wo.wheel.a:a_*.05,uWT:a_,uMoonK:L.moonK,uCi:[L.ty.ci,L.ty.an],uDirt:(1-.85*ss(.02,.25,st.wet))*(1-L.storm),uWK:[...[[.30,.10,.42],[.05,.34,.42],[.42,.24,.05],[.06,.40,.20],[.45,.08,.16]][st.hue%5],st.hueA<9?.8*(1-ss(6,9,st.hueA)):0],uTail:R.mesh.points,uHov:st.hov?[st.hov.id[0],st.hov.id[1],st.hovK,st.hov.x]:[0,0,0,0],uLf:leaf(),uNod:[mv*(cl(S.orch.x*1.25,-1.6,1.6)+.24*st.gust*Math.sin(a_*2.1)),0],uSunD:L.sun.d,uLight:[5,R.light],uLand:[6,R.land],uShipX:shipX(a_),uScr:[7,R.scr],uScale:LIGHT,uScrC:scr.map(c=>mul(c,gi)).flat(),uSunB:mul(mx(L.sc,Array(3).fill(dot(L.sc,[.33,.33,.33])),.35),gi*1.25*(1-cvA)),uLampB:mul(lampC,gi*1.15),uSunI:[s0,s0+1],uSunW:[1-sf,sf],uLampI:[l0,Math.min(2,l0+1)],uLampW:[1-lf,lf],uCat:[.045*br,ear,st.eye,st.ptr[0]>-900?cl((st.ptr[0]+crop[0]-382)/26,-1,1):0],uShift:sh.slice(0,28).flat(),uSlid:sh.some(v=>v[0]||v[1])?1:0,uTrain:train,uFlash:sr.flash*gi*st.pw};
  // A program that nothing needs yet is drawn once in one point, so that the driver builds it now and not in the moment when it is wanted
  const fresh1=R.warm,dot1=()=>{gl.enable(gl.SCISSOR_TEST);gl.scissor(0,h-1,1,1)};R.warm=null;
  // What lies outside is drawn in every second picture, or in every one while it rains, flashes, or time runs. The room is drawn in two halves that take turns, and only when its light or something in it has changed; the cat has its own small part
  const far=Math.abs(by[0])>w*.6||Math.abs(by[1])>h*.6,full=force||R.fresh||slid||far,CAT=[318,224,172,116],cut=(x,y,w_,h_,to=R.base)=>{const x0=Math.max(0,x-crop[0]),y0=Math.max(0,y-crop[1]),x1=Math.min(w,x+w_-crop[0]),y1=Math.min(h,y+h_-crop[1]);if(x1<=x0||y1<=y0)return;gl.scissor(x0,y0,x1-x0,y1-y0);pass(to)},
   moved=(k,v,e)=>{const c=R[k];let d=!c||c.length!=v.length;if(!d)for(let i=0;i<v.length;i++)if(Math.abs(v[i]-c[i])>e*(Math.abs(c[i])+.02)){d=true;break}if(d)R[k]=v;return d};
  // Until both halves are ready keep the dry picture. After a snowy start the snow pane can draw rain too.
  const wet=L.storm>.69||L.rain>0||L.bolt>0||st.wet>0||L.haze>0||L.air.med[0]>0,
   OUT=has('outS')&&L.snow+L.dep>0?'outS':has('out')&&(!wet||!has('outW'))?'out':has('outW')?'outW':'outS',indoors=f=>{for(const n of ROOMS)if(has(n)){use(n,U);f()}},same=(k,o)=>o&&k.every((v,i)=>v===o[i]||Math.abs(v-o[i])<1e-5/* a spring that fades never quite arrives */),
   // The cat breathes in each picture. When nothing else has moved, only its own part (CAT) is looked up again
   place=()=>{
    const bake=!R.stepOn||force||R.stepOn!=1+U.uTwo;
    if(bake){R.stepOn=1+U.uTwo;use('steps',{uGeo:[0,R.geo],uSource:[20,R.geo],uAxis:0});pass(R.steps)}
    // Leave a few points for the next turn.
    let x=0,y=0;for(let i=2;i<28;i++){x=Math.max(x,Math.abs(sh[i][0]));y=Math.max(y,Math.abs(sh[i][1]))}
    if(bake||x>R.reachX||y>R.reachY){
     if(R.reachX==null||x>R.reachX)R.reachX=Math.ceil(x)+4;
     if(R.reachY==null||y>R.reachY)R.reachY=Math.ceil(y)+4;
     use('steps',{uGeo:[0,R.geo],uSource:[20,R.steps],uAxis:1,uReach:R.reachX,uTwo:U.uTwo});pass(R.stepRows);
     set({uSource:[20,R.stepRows],uAxis:2,uReach:R.reachY});pass(R.bounds)}
    U.uBounds=[20,R.bounds];U.uSeek=[21,R.sk];
    const k=[U.uTwo,sh.flat(),crop,st.pan,U.uSlid,U.uLf,U.uNod,U.uCSh,...U.uCur,...U.uCurV].flat(),c=[U.uCat,U.uCatB,U.uFx[2]].flat(),all=force||R.fresh||!same(k,R.whK);if(!all&&same(c,R.whC))return;if(all)R.whK=k;R.whC=c;if(all&&(U.uSlid>.5||bake)){use('seek',U);pass(R.sk)}use('where',U);if(all)pass(R.wh);else{gl.enable(gl.SCISSOR_TEST);cut(...CAT,R.wh);gl.disable(gl.SCISSOR_TEST)}},PARTS=[['sky',R.skyT],['sea',R.seaT],...OUT!='out'?[['view',R.outT]]:[]],split=()=>{for(const [n,t] of PARTS){use(n,U);pass(t)}},outside=()=>{R.outer=OUT;split();use(OUT,U);pass(R.base);if(!has('cloth'))return;use('cloth',U);const e=dr.edge,X=v=>(v-EYE[0])*F/2.855+CX-crop[0]-sh[6][0],at=(i,f)=>f(...[0,.25,.5,.75,1].map(v=>X(e[i]+e[i+2]*v+e[i+4]*v*v))),a=Math.ceil(at(0,Math.max))+3,b=Math.floor(at(1,Math.min))-3;gl.enable(gl.SCISSOR_TEST);if(a>0){gl.scissor(0,0,Math.min(w,a),h);pass(R.base)}if(b<w){const l=Math.max(0,b,a);if(l<w){gl.scissor(l,0,w-l,h);pass(R.base)}}gl.disable(gl.SCISSOR_TEST)};
  if(inK()<1&&(R.fresh||R.wait0!==R.base)){R.wait0=R.base;gl.bindFramebuffer(gl.FRAMEBUFFER,R.base.fb);gl.clearBufferfv(gl.COLOR,0,[0,0,0,-9]);R.fresh=true}
  place();
  // the view has turned: what is drawn already moves on, and only what comes in at the edge is drawn
  if(!full&&(by[0]||by[1])){const[dx,dy]=by,o=R.base2;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.base.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,o.fb);const a=Math.max(0,dx),b=Math.max(0,dy),c=Math.min(w,w+dx),e=Math.min(h,h+dy);gl.blitFramebuffer(a,b,c,e,a-dx,b-dy,c-dx,e-dy,gl.COLOR_BUFFER_BIT,gl.NEAREST);R.base2=R.base;R.base=o;
   gl.enable(gl.SCISSOR_TEST);for(const n of [OUT,'cloth',...ROOMS]){if(!has(n))continue;for(const [m,t] of n==OUT?[...PARTS,[n,R.base]]:[[n,R.base]]){use(m,U);if(dx){gl.scissor(dx>0?w-dx:0,0,Math.abs(dx),h);pass(t)}if(dy){gl.scissor(0,dy>0?h-dy:0,w,Math.abs(dy));pass(t)}}}gl.disable(gl.SCISSOR_TEST)}
  if(full||!(tick&1)||L.rain>.02||L.snow>.02||L.bolt>.01||jump||train>-300||rpm>.03||down&&down.h&&down.h.k=='cloth')outside();
  if(fresh1=='view'&&OUT=='out'||(fresh1=='outW'||fresh1=='outS')&&OUT!=fresh1){dot1();use(fresh1,U);pass(fresh1=='view'?R.outT:R.base2);gl.disable(gl.SCISSOR_TEST)}
  {if(!sr.same)R.scrN=(R.scrN||0)+1;const cat=[U.uCat,U.uCatB,U.uFx,U.uTail,U.uHov].flat(),all=[L.ex,L.night,L.sc,L.sun.d,U.uSky,lampC,pose.h,pose.d,U.uScrC,U.uFlash,U.uKb,U.uBtn,U.uKeys,U.uDrops,U.uPage,U.uNod,U.uLf,U.uBar,U.uSock,U.uHov,U.uSpA,U.uSpB,U.uMk,L.bolt,st.wet].flat(),hard=[R.scrN,R.pg,gw?R.gk:0,R.clothV,L.sc[0]+L.sc[2]>.002?wt:0];
   if(moved('kRoom',all,.012)|moved('kHard',hard,0))R.todo=2;const catN=moved('kCat',cat,.02);
   const nR=ROOMS.filter(has).length;if(!nR);else if(full||R.inner!==R.base||R.nR!=nR){R.inner=R.base;R.nR=nR;indoors(()=>pass(R.base));R.todo=0}else{gl.enable(gl.SCISSOR_TEST);let top=-1;if(R.todo>0){R.todo--;top=R.half=1-(R.half||0);indoors(()=>top?cut(-GX,-GY,W,296+GY):cut(-GX,296,W,H-296))}if(catN){indoors(()=>{if(top!=1)cut(346,232,128,64);if(top!=0)cut(346,296,128,37)})}gl.disable(gl.SCISSOR_TEST)}R.fresh=false}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.base.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.hdr.fb);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  if(DW.open())for(const d of DW.s){if(d.x<=.0005||!shelf())continue;const zf=DRAWER.z+d.x,k=F/(EYE[2]-zf),s5=sh[14],X=v=>CX+(v-EYE[0])*k-crop[0]-s5[0],x0=Math.max(0,Math.floor(Math.min(X(DRAWER.x[d.i]-DRAWER.w),CX+(DRAWER.x[d.i]-DRAWER.w-EYE[0])*F/(EYE[2]-DRAWER.z)-crop[0]-s5[0]))-2),x1=Math.min(w,Math.ceil(Math.max(X(DRAWER.x[d.i]+DRAWER.w),CX+(DRAWER.x[d.i]+DRAWER.w-EYE[0])*F/(EYE[2]-DRAWER.z)-crop[0]-s5[0]))+2),y0=Math.max(0,336-crop[1]-s5[1]),y1=Math.min(h,Math.ceil(CY-(.61-EYE[1])*k-crop[1]-s5[1])+2);if(x1<=x0||y1<=y0)continue;
   const g=DW.relief(d.i),t=d.on&&d.L.P.find(v=>v.n=='torch');if(R.sheet.rev[d.i]!==g.rev){R.sheet.rev[d.i]=g.rev;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,R.sheet.t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,MH*d.i,MW,MH,gl.RGBA,gl.UNSIGNED_BYTE,g.m.c)}
   gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,x1-x0,y1-y0);use('drawer',{...base,uPar:s5,uScrC:scr.flat(),uBase:[5,R.base],uSheet:[6,R.sheet],uDr:[DRAWER.x[d.i],d.x,st.snap,d.i],uTorch:t?[t.x+8.6*Math.cos(t.a),t.y+8.6*Math.sin(t.a),t.a,1]:[0,0,0,0]});pass(R.hdr);gl.disable(gl.SCISSOR_TEST)}
  if(fresh1=='drawer'&&shelf()){dot1();use('drawer',{...base,uBase:[5,R.base],uSheet:[6,R.sheet]});pass(R.hdr);gl.disable(gl.SCISSOR_TEST)}
  // the glass of kopi, over a copy of the picture behind it
  {const m=PX3([MGX,.74,MGZ]),x=Math.round(m[0])-40-crop[0]-sh[10][0],y=Math.round(m[1])-47-crop[1]-sh[10][1];if(has('mug')&&x>-60&&x<w&&y>-40&&y<h){const x0=Math.max(0,x),y0=Math.max(0,y);gl.bindFramebuffer(gl.FRAMEBUFFER,R.hdr.fb);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,R.bgT.t);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,x0-x,y0-y,x0,y0,Math.min(80,w-x0),Math.min(56,h-y0));
   gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,Math.min(80,w-x0),Math.min(56,h-y0));use('mug',{...base,...KU,uScrC:scr.flat(),uBk:[5,R.bgT],uMilk:[6,R.milk],uSurf:[7,R.surf],uBolt:L.bolt,uGlint:wo.sp.gl*mv,uGlP:[wo.sp.gx,wo.sp.gz]});pass(R.hdr);gl.disable(gl.SCISSOR_TEST)}}
  if(mv&&has('page')&&(wo.page.f>.001||S.corner.x>.02)){gl.enable(gl.DEPTH_TEST);pageOn=true}
  // lamp, drawn over the picture where nothing hides it
  gl.enable(gl.DEPTH_TEST);if(!R.zb||R.zb.w!=w||R.zb.h!=h){if(R.zb)gl.deleteRenderbuffer(R.zb.r);const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);R.zb={r,w,h};gl.bindFramebuffer(gl.FRAMEBUFFER,R.hdr.fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.hdr.fb);gl.clear(gl.DEPTH_BUFFER_BIT);use(has('lamp')?'lamp':'lampM',{...base,uPar:sh[LAMP],uGlow:mul(lampC,gi*.42),uMet:opt.metal=='silver'?[.70,.71,.74]:[.74,.42,.19]});gl.bindVertexArray(R.vL);gl.drawArrays(gl.TRIANGLES,0,R.nA);set({uPar:sh[10]});gl.drawArrays(gl.TRIANGLES,R.nA,R.nL-R.nA);if(pageOn){use('page',{...base,uPage:[wo.page.f,cl(S.corner.x),0],uNews:[5,R.news],uScrC:scr.flat()});gl.bindVertexArray(R.v0);gl.drawArrays(gl.TRIANGLES,0,672)}else if(fresh1=='page'){dot1();use('page',{...base,uNews:[5,R.news],uScrC:scr.flat()});gl.bindVertexArray(R.v0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);const mg=[...PX3([MGX,.846,MGZ])];gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.max(0,Math.round(mg[0]-crop[0]-34)-sh[10][0]),Math.max(0,Math.round(mg[1]-crop[1]-78)-sh[10][1]),68,80);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(has('steam')){use('steam',{...base,uIn:grown('steam'),uMug:mg,uPuff:st.puff,uBend:[mv*(cl(st.stir[0],-14,14)*.9*st.wake-11*wo.rpm),mv*cl(KP.om/9,-1,1),a_*7]});pass(R.hdr)}gl.disable(gl.SCISSOR_TEST);
  gl.blendFunc(gl.ONE,gl.ONE);if(has('dust')){use('dust',{...base,uIn:grown('dust'),uPar:[st.px*460*EYE_,st.py*230*EYE_],uPtr:[st.ptr[0],st.ptr[1],st.stir[0],st.stir[1]],uSwish:swA,uAirW:[mv*wo.rpm,mv*wo.pull,mv*cl(st.gust*1.2+(st.gA<4?Math.exp(-st.gA*.8)*.8:0))]});gl.bindVertexArray(R.v0);gl.drawArrays(gl.POINTS,0,opt.dust===false?0:360)}
  if(F1&&!shut){use('fglow',{...base,uPar:sh[TOWN],uTree:[11,R.tree],uLand:[6,R.land],uBase:[5,R.base],uFc:F1.c,uFp:F1.p,uSm:[0,1,2,3,4].flatMap(i=>{const m=fire.smoke[i];return m?[m.x,m.y,m.r,m.a]:[0,0,1,0]}),uT2:a_});pass(R.hdr);
   use('fire',{...base,uPar:sh[TOWN],uTree:[11,R.tree],uLand:[6,R.land],uDim:F1.dim});for(const s of fire.shells){const n=s.kind==1?420:s.kind==2?135:s.kind==3?450:560;set({uS:[s.x,s.y,s.t,s.seed],uK:[s.kind,n,s.R*(s.kind==1?1.25:1),L.wind],uA:s.a,uB:s.burst?s.b:[s.x0,s.y0,0]});gl.drawArrays(gl.POINTS,0,s.burst?n:6)}}
  gl.disable(gl.BLEND);
  {const B=[],C=[],put=(x,y,w,h_,z,c)=>{if(B.length<288){B.push(x,y,w+8*h_,z);C.push(...c)}},ll=lampK*.9,amb=.12+.5*dot(L.sky[1],[.3,.5,.2]);if(mv)for(const b of wo.bits){if(b.k=='spark'){put(b.x-crop[0],b.y-crop[1],1,1,0,mul([6,3.4,1.2],Math.exp(-b.age*5)));continue}const p=proj([b.x,b.y,b.z]),iz=1/(EYE[2]-b.z),e=Math.abs(Math.cos(b.sp)),fade=b.rest?1-ss(20,24,b.age-b.at):1;if(fade<.02)continue;
     if(b.k=='petal'){const near=Math.exp(-Math.hypot(b.x-.38,b.z-.56)*2);put(p[0],p[1],b.rest||e>.4?2:1,b.rest?1:e<.6?2:1,iz,mul([.62,.16,.27],(amb+ll*(.25+near)+dot(L.sc,[.2,.2,.2])*.35)*fade+.02))}else put(p[0],p[1],e>.5?2:1,1,0,mul(L.night>.5?[.05,.055,.035]:[.10,.16,.05],.5+L.up*2+(1-L.night)))}
   if(F1&&!shut)for(const [x,y] of FW.BARGES){put(x-3-crop[0],y-crop[1],7,1,0,add([.012,.010,.016],F1.sum,.02));put(x-1-crop[0],y-1-crop[1],3,1,0,add([.018,.013,.018],F1.sum,.03));put(x+3-crop[0],y-1-crop[1],1,1,0,[.9,.16,.08])}
   if(mv&&!shut&&opt.life!==false)life(a_+(opt.life||0),L,sh[TOWN][0],(x,y,w,h,z,c)=>put(x-crop[0],y-crop[1],w,h,z,c));
   const mt=letters>0?.8:wo.meow;if(mt>=0&&mt<1.6){let x=372-crop[0]-sh[10][0],n=0;const y0=244-crop[1]-sh[10][1]-Math.min(9,mt*9);for(const ch of 'meow'){const w=Math.max(...LET[ch].map(v=>v[0]))+1;if(mt>.10+n*.12)for(const [a,b] of LET[ch])if(mt<1.3||bayN(a,b+n)>(mt-1.3)/.3)put(x+a,y0+b+Math.round(1.5*Math.sin(n*1.3+mt*3)),1,1,9,[1.1,.86,.62]);x+=w+2;n++}}
   if(fresh1=='bit'&&!B.length)put(-99,-99,1,1,0,[0,0,0]);if(B.length&&has('bit')){const n=B.length/4;while(B.length<288)B.push(0,0,0,0);while(C.length<216)C.push(0,0,0);use('bit',{...base,uTree:[11,R.tree],uB:B,uBc:C});gl.bindVertexArray(R.v0);gl.drawArrays(gl.POINTS,0,n)}}
  // the light in the air and the bloom take turns: each is new in every second picture
  if(has('air')&&(!(tick&1)||force||!R.airAt)){use('air',{uTree:[11,R.tree],...base,uPar:sh[7],uSteps:16,
   // two or three shafts through the crown at a low morning sun, best when rain has just gone. They keep to the left, away from the cat
   uShaft:L.moon||L.sun.d[0]>.05?0:ss(.05,.14,L.sun.el)*(1-ss(.26,.40,L.sun.el))*Math.min(6,3.8*damp(L))*(1-L.rain)*(1-L.cov*.6)*st.sunK,uDust:(1+(shut?0:cvA*(.5+2*ss(.12,.4,L.sun.el))))*(1+1.5*L.haze+.35*L.after)*(1-.5*L.rain),uRayPx:L.sun.px,uFl:[st.sunK*(L.moon?.55*L.moonK:1)*Math.pow(1-L.cov,2)*(1-L.storm)*(1-L.haze)*(1-Math.min(1,L.rain*2.5)),0,st.px*5.6,st.py*2.4]});pass(R.air);R.airAt=[...crop]}
  if(has('up')&&has('down')&&(tick&1||force||!R.blAt)){const px=(t,o)=>({uPx:[1/t.w,1/t.h],...o});use('down',px(R.b1,{uTex:[5,R.hdr],uTh:.9}));pass(R.b1);use('down',px(R.b2,{uTex:[5,R.b1],uTh:0}));pass(R.b2);use('down',px(R.b3,{uTex:[5,R.b2]}));pass(R.b3);use('down',px(R.b4,{uTex:[5,R.b3]}));pass(R.b4);
  use('up',px(R.u3,{uTex:[5,R.b4],uAdd:[6,R.b3],uK:.9}));pass(R.u3);use('up',px(R.u2,{uTex:[5,R.u3],uAdd:[6,R.b2],uK:.8}));pass(R.u2);use('up',px(R.u1,{uTex:[5,R.u2],uAdd:[6,R.b1],uK:.7}));R.bl=1;pass(R.u1);R.blAt=[...crop]}
  use('final',{uIn:inK(),uLate:[grown('air'),grown('up')],uHdr:[0,R.hdr],uAir:[1,R.air],uBloom:[2,R.u1],uLut:[3,R.lut],uBase:[5,R.base],uPal:pal.flat(),uLeafP:leafP,uTh:R.th&&[4,R.th],uShade:look.o?look.o.shade:BG,uNight:L.night,uSize:[w,h],uPan:st.pan,uShift:sh.slice(0,28).flat(),uLag:[R.airAt||crop,R.blAt||crop].flatMap(c=>[(crop[0]-c[0])/w,(crop[1]-c[1])/h]),uMg:[mg[0]-crop[0]-sh[10][0],mg[1]-crop[1]-sh[10][1]],uRev:rev,uPix:pix?1:0,uBg:BG,uFade:opt.fade===false?[.9999,1,0]:[cl(FOOT(home,h),0,.985),2,canvas.clientWidth<560?0:cl(Math.max(.80,(462-home[0])/w),0,.995)],uName:name(),uNameK:1-.9*ss(0,.12,cv[0])});pass(R.out);
  use('blit',{uTex:[0,R.out],uOut:[canvas.width,canvas.height],uSize:[w,h],uS:R.s,uOff:st.off,uSpan:span(),uKey:[-(st.pan[0]+st.fr[0])/F/F/R.s,(CY-home[1])*R.s,canvas.width/2],uSmooth:pix?0:1});pass(null);tick++;if(up&&!turning&&canvas.style.opacity!='1')canvas.style.opacity='1'}

 snd.live=()=>up;snd.feed=()=>{const mv=still()?0:1,tr=fr((clock-st.skip)/17),tx=outer!='bay'?-1e3:st.call<7.2?-190+st.call/7.14*860:tr<.42&&st.call>17?-190+tr/.42*860:-1e3;const cv=dr.cover(),mu=1-.25*(cv[0]+cv[1]);return{rain:cl(st.W[2])*mu,wind:cl(st.W[4])*mu,gust:cl(st.gust),drip:st.W[2]<.02?cl(st.wet*1.5):0,train:mv&&tx>-300?ss(560,60,Math.abs(tx+80-300)):0,fan:cl(wo.rpm),purr:cl(wo.purr)}};
 function advance(dt){dtL=dt;fdt=Math.min(1,fdt+dt);if(Date.now()>=occNext)midnight();if(egg>0&&(egg-=dt)<=0)eggH=false;const ck=clock;if(jump){jump.t+=dt;const j=jump,z=Math.min(1,j.t/j.T),c1=j.x+z*(j.c[1]+z*(j.c[2]+z*(j.c[3]+z*(j.c[4]+z*j.c[5]))));st.skip+=c1-clock-(playing&&mode=='cycle'?dt:0);clock=c1;if(z>=1){if(!j.soft&&!j.home&&real()){stay=20;st.away=true}jump=null}}else if(held()||stay_())st.skip-=dt;else if(playing){clock+=dt*speed;st.skip+=dt*(speed-1)}if(real()&&!jump&&playing){if(stay>0)stay-=dt;else follow()}
  // the low clouds go a little faster in the wind. The way is added up, so a change of the wind does not move them
  if(playing||held()){st.drv=1.3*Math.max(0,st.W[4]-.25);st.dr+=st.drv*dt}st.calm+=((jump&&!jump.soft||st.calm>.02&&auto(clock).on>.02?1:0)-st.calm)*(1-Math.exp(-dt*(jump?5:1.5)));S.nd.to=st.ndT;S.aim.to=st.aimT+(st.held||st.drag?0:.36*wo.warmTo);S.tilt.to=st.tiltT;wo.lampOn=lampTo();if(mon.step(dt)=='welcome')hear('reset');wo.step(dt);if(wo.page.f>=1){wo.page.f=0;page++}for(const e of wo.ev.splice(0))if(e.k=='clink'){if(!e.last)stirN=1;if(!e.last||stirN)snd.play(clink,e);if(e.last)stirN=0}else if(e.k=='meow')snd.play(meow,e.v);if(thunder>0&&(thunder-=dt)<=0){wo.knock(1);loose(3)}glassStep(dt);
  if(dt>0)st.vel+=((clock-ck)/dt-st.vel)*(1-Math.exp(-dt*14));
  {const g=Math.sign(st.vel)*cl((Math.abs(st.vel)-1.5)/6)*3.1/12*PI;st.arc+=(g-st.arc)*(1-Math.exp(-dt*(Math.abs(g)>Math.abs(st.arc)?9:2.2)))}
  if(still())dr.jump();else{dr.step(dt,.5*st.gust+1.1*Math.max(0,st.W[4]-.5)*(.6+.4*Math.sin(clock*2.1)));for(const v of dr.ev.splice(0))snd.play(paper);
   // the cat had the sun: when the cloth takes it away it opens one eye, looks, and sleeps on
   const s=!dr.calm()?catSun():null;if(s!==null){if(st.catSun&&!s&&!st.eyeEnd){st.eyeT=.8;st.eyeEnd=1.7}st.catSun=s}else st.catSun=undefined}st.snap=st.snap>.01?st.snap*Math.exp(-dt*9):0;DW.moves=DW.step(dt);for(const v of DW.ev.splice(0))if(v.k=='knock'){snd.play(knock_,v.v)}else if(v.k=='tick'&&v.v>.04)snd.play(tick_,v.v);else if(v.k=='roll')snd.play(roll,v.v);st.call+=dt;st.hueA+=dt;st.ncA+=dt;st.shipA+=dt;st.steelA+=dt;st.gA+=dt;st.gust*=Math.exp(-dt*.55);if(st.gust<.004)st.gust=0;st.puff*=Math.exp(-dt*.9);if(st.puff<.01)st.puff=0;if(st.job!=st.jobT){const d=st.jobT-st.job;st.job+=Math.min(d,dt*(1.2+5*d))}if(st.eyeEnd&&(st.eyeEnd-=dt)<=0){st.eyeEnd=0;st.eyeT=0}st.hovK+=((st.hov&&st.hovOn?1:0)-st.hovK)*(1-Math.exp(-dt*9));st.earP+=((st.near??0)-st.earP)*(1-Math.exp(-dt*5));if(st.hovOn&&st.hov&&st.hov.id[0]==3&&!st.eyeEnd){st.rest=(st.rest||0)+dt;st.eyeT=st.rest>.8?1:0}
  const e=(k)=>1-Math.exp(-dt*k);if(still()||inK()<1)st.tx=st.ty=0;else if(inAt>0){inAt=-1;st.tx=bend(st.mx);st.ty=st.my||0}for(const a of ['x','y'])glide(a,dt);{const g=mon.now(false,false)?1:0,k=st.say+(g-st.say)*e(4);const k1=Math.abs(g-k)<.01?g:k;if(k1!=st.say){st.say=k1;if(st.mx)st.tx=bend(st.mx)}}st.wake+=(ss(20,60,90-Math.hypot(st.ptr[0]+(R?R.crop[0]:0)-MUGP[0],st.ptr[1]+(R?R.crop[1]:0)-MUGP[1]))-st.wake)*e(4);wo.purrTo=st.stroke>0?1:0;st.stroke=Math.max(0,(st.stroke||0)-dt);S.lean.to=st.stroke>0?cl(st.near*1.6,-1,1):0;st.eye+=(st.eyeT-st.eye)*e(9);st.lamp=lampTo();{const p=power();if(p>st.pw&&(st.pwD-=dt)>0);else st.pw=Math.abs(p-st.pw)<.01?p:st.pw+(p-st.pw)*e(p?7:24)}st.stir=st.stir.map((v,i)=>v+(cl(st.pv[i]*1.2,-14,14)-v)*e(3));st.pv=st.pv.map(v=>v*Math.exp(-dt*6));}
 // the pane: a hand wipes the drops away, a tap shakes some loose; they run down and take the others with them
 const wipeAt=(x,y,r)=>{wipe.on=true;const a=x/4,b=y/4,q=r/4;for(let j=Math.max(0,Math.floor(b-q));j<=Math.min(53,b+q);j++)for(let i=Math.max(0,Math.floor(a-q));i<=Math.min(85,a+q);i++)if((i+.5-a)**2+(j+.5-b)**2<=q*q+.3)wipe.d[(j*86+i)*4]=255};
 const loose=(n,x,y)=>{if(st.wet<.05)return;for(let i=0;i<n;i++)if(runs.length<4)runs.push({x:x===undefined?30+Math.random()*290:x+(Math.random()-.5)*16,y:y===undefined?20+Math.random()*60:y+(Math.random()-.5)*8,r:2.2+Math.random()*1.1,v:0,p:Math.random()*9})};
 const glassStep=dt=>{if(!wipe.on&&!runs.length)return;for(const r of runs){r.v+=((20+34*r.r*(.5+.5*Math.sin(r.y*.13+r.p)))-r.v)*Math.min(1,dt*5);r.y+=r.v*dt;r.x+=Math.sin(r.y*.11+r.p)*dt*7;r.r=Math.min(4,r.r+dt*.35);wipeAt(r.x,r.y-r.r*1.2,4.2)}runs=runs.filter(r=>r.y<222);wipe.acc=(wipe.acc||0)+dt;if(wipe.acc>.1){const k=Math.round(wipe.acc*24);wipe.acc=0;let any=0;for(let i=0;i<wipe.d.length;i+=4)if(wipe.d[i])any|=wipe.d[i]=Math.max(0,wipe.d[i]-k);wipe.on=!!any||runs.length>0}};
 const bayN=(a,b)=>fr(a*.618+b*.382);
 function frame(m){raf=0;PC.screen(m/1000-rafAt);rafAt=m/1000;if(dead||!R||!up||frozen)return;if(held_){calm(true);return}const now=m/1000,real=Math.max(0,now-last),dt=Math.min(.1,real);const busy=rev<1||st.drag||DW.moves||st.px!=st.tx||st.py!=st.ty;
  if(now-last<PC.gap(busy)){raf=requestAnimationFrame(frame);return}last=now;
  const c0=performance.now();if(rev<1)rev=revAt();clear_();advance(dt);
  try{render(clock)}catch(x){fail(x);return}cost=cost*.95+(performance.now()-c0)*.05;
  // A weak or busy machine first gives up the 60 pictures of a view that turns. If it has no 30 either, the scene stands still, and tries again later (pace.js)
  if(rev>=1&&PC.took(real,now,busy)){stopped=PC.stopped;if(stopped){calm(asleep());once();again();return}}
  wake()}
 const rate=v=>v=='screen'?Infinity:+v||60,PC=pacer(rate(opt.fps)),sec=()=>performance.now()/1000;let trial=0,rafAt=0;
 // the next trial: pictures of the same moment, at the usual pace. The canvas shows no change, whatever comes out of it
 function again(asked){clearTimeout(trial);if(dead||!stopped)return;const out=()=>dead||!up||!R||frozen||held_||quiet.matches||opt.still&&!playing||document.hidden||!seen;if(out())return;const n=sec();if(!PC.begin(n,asked)){trial=setTimeout(()=>again(asked),Math.max(.1,(asked?Math.min(PC.next,n+2):PC.next)-n)*1000);return}
  let l=0;const f=m=>{const n=m/1000;if(out()){PC.drop(n);if(!document.hidden&&seen)trial=setTimeout(again,1000);return}if(l&&n-l<PC.gap(false)){requestAnimationFrame(f);return}
   if(l&&PC.took(n-l,n)){stopped=PC.stopped;if(stopped)again();else{last=n;wake()}return}l=n;try{render(clock)}catch(x){fail(x);return}requestAnimationFrame(f)};requestAnimationFrame(f)}
 function wake(){if(dead||!R||!up||frozen)return;calm(asleep());if(raf||idle)return;raf=requestAnimationFrame(frame)}
 const kick=()=>{if(still()){once();again()}else wake()};
 function once(){if(!R||!up||held_)return;rev=1;clear_();st.auto=st.cov=null;try{render(clock,true)}catch(x){fail(x)}}
 // Without WebGL2, on a weak machine or when the person saves data: a small still of the same room at the same scale
 // Without a graphics card the browser would hold the page for seconds to make and ask such a context, so it is refused at once (lite:false allows it)
 // It also stands in while a slow machine still prepares the scene; the scene then comes in over it, pixel by pixel
 // It has its own element behind the canvas, because Chromium did not repaint a background that came to a hidden WebGL canvas
 let shade=null;
 // What the monitor says stands on the still as well, drawn without WebGL. The screen is a flat field of SW by SH points at SIGN; the yellow note hangs over its corner
 const SIGN=[221,218];const words=()=>{if(!shade)return;const g=grid(),n=mon.now(g.s/g.d<1.6,true),e=shade.children[0];e.style.display=n?'block':'none';if(!n)return;const x=e.getContext('2d');if(!x)return;const m=x.createImageData(SW,SH);onStill(m.data,n);x.putImageData(m,0,0)};
 // where the still lies in the picture: its first column and row, its width and height. A wider bake brings a still of its own, with all that a window can show of the room
 const LIES=opt.room?[4-GX,2,W-8,H-4]:[0,-60,640,636];
 const cover=()=>{const g=grid(),c=g.s/g.d,o=shade.style;o.left=canvas.offsetLeft+'px';o.top=canvas.offsetTop+'px';o.width=canvas.clientWidth+'px';o.height=canvas.clientHeight+'px';{const e=shade.children[0].style;e.left=(SIGN[0]-g.crop[0])*c+'px';e.top=(SIGN[1]-g.crop[1])*c+'px';e.width=SW*c+'px';e.height=SH*c+'px'}words();shade.children[1].style.background=`${opt.fade===false?'':`linear-gradient(${bg}00 ${Math.round(100*FOOT(g.crop,g.h))}%,${bg} 99%),${g.w*c<560?'':`linear-gradient(90deg,${bg}00 82%,${bg}),`}`}${corners}`;o.background=`url("${files.still}") ${(LIES[0]-g.crop[0])*c}px ${(LIES[1]-g.crop[1])*c}px / ${LIES[2]*c}px ${LIES[3]*c}px no-repeat ${bg}`};
 // await_: with opt.intro 'fade' the still comes at once and waits for the scene, which fades in over it until fadeEnd. Only when the scene cannot run does that still count as the first picture
 const dark_=opt.intro=='dark'&&!gentle,/* no still at the start, only the background: for a start whose still would show another hour, weather or view */fades=opt.intro=='fade'||dark_||gentle;let await_=false;const hush=()=>{if(!await_)return;await_=false;tell('ready',{still:true})};
 function poster(){if(covered&&phase!='loading')hush();if(!files.still||dead||up||covered)return;const m=new Image();m.onload=()=>{if(dead||up||covered||!canvas.parentNode)return;covered=true;shade=document.createElement('div');shade.setAttribute('aria-hidden','true');shade.style.cssText='position:absolute;pointer-events:none;overflow:hidden;image-rendering:pixelated;opacity:0;transition:opacity '+(fades?.8:.4)+'s';{const e=document.createElement('canvas'),v=document.createElement('div');e.width=SW;e.height=SH;e.style.cssText='position:absolute;image-rendering:pixelated';v.style.cssText='position:absolute;inset:0';shade.append(e,v)}cover();canvas.before(shade);canvas.style.background='transparent';shade.offsetWidth;shade.style.opacity='1';if(fades&&phase=='loading'&&(gentle||!still()))await_=true;else tell('ready',{still:true})};m.src=files.still}
 const bare=()=>{covered=await_=false;if(shade)shade.remove();shade=null;canvas.style.background=bg};
 // The first full picture is drawn while nobody sees it. When the GPU has it, it comes in pixel by pixel, and only then does time start
 async function start(){const id=++run;startAt=performance.now();up=false;asked=[];phase='loading';error=null;cancelAnimationFrame(raf);raf=0;R=null;if(!covered)canvas.style.opacity='0';clearTimeout(late);dismiss();if(!gentle&&(!dark_||still()))late=setTimeout(()=>{if(!up&&id===run&&!await_){console.warn('Desk scene is slow to start, the still stands in');poster(true)}},opt.wait??3000);const nc=navigator.connection;
  ch.port1.onmessage=()=>wait_.shift()();
  try{if(opt.lite??(nc&&nc.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2)){clearTimeout(late);phase='still';error=opt.lite?'only the still was asked for':'weak machine or data saver';poster();return}
   // The still shows the hour of this opening, so the scene can begin with what lies outside, over it. Without such a still all of the picture has to be there first
   lean=opt.opening!=null&&!!files.still&&!still()&&opt.fit!='scene'&&!gentle&&!dark_;if(lean||gentle||fades&&!dark_&&!still())poster();await rest(id);weather(clock,null);outer=wish;/* a view asked for from here on comes when the scene is up */const wet=st.wet>0||st.W[1]>.69||st.W[2]>0||st.W[5]>0,hr=hourAt(clock),dark=hr<7.2||hr>17.8,FIRST_=FIRST.map(n=>n=='land'?LANDS[outer]:n),first=still()?[...FIRST_,...INSIDE,...LATER,...st.sn>0?['outS']:[]]:[...FIRST_,...lean?['lampM']:INSIDE,...wet?['outW','glass']:[],...st.sn>0||!par&&soon()?['outS']:[],...dark?['star']:[]];
   const go=prepare(id,first);go.catch(()=>{});
   if(!img){net=new AbortController();const [geo,light,tree]=await Promise.all([load(files.geo,net.signal),load(files.light,net.signal),loadTree(files.tree,net.signal)]);if(dead||id!==run)return;img={geo,light,tree}}
   if(!await go||!await build(id)){if(dead||id!==run)return;R=null;if(!gl){phase='still';error='no graphics card';console.warn('Desk scene: no WebGL2 on a graphics card, the still stands in');poster();if(!fails++)redo(5000)}else fail('the scene could not be built');return}
   if(lean&&!covered&&!still()){for(const n of INSIDE)if(!progs[n])link(n);for(const n of INSIDE){await linked(id,n);on_[n]=-1}lean=false}inAt=lean?0:-1;
   if(still()&&opt.time===undefined&&quiet.matches&&(mode=='cycle'||mode=='hold'))clock=DUSK;st.auto=st.cov=null;weather(clock,null);await rest(id);rev=1;await oneByOne(id);render(clock,true);await fence(id);await rest(id);
   up=true;phase='live';liveAt=performance.now();built=Object.keys(progs);clearTimeout(late);tell('ready',{still:still()});if(wish!=outer)setView(wish);
   if(st.fail0)setTimeout(()=>hear('failed'),still()?0:700);
   if(still()){canvas.style.transition=quiet.matches?'opacity .3s':'none';once()}else{const f=fades;canvas.style.transition=f?'opacity 1.2s ease-in-out':'none';if(f){fadeEnd=performance.now()+1300;setTimeout(()=>{if(up&&id===run)clear_()},1330)}rev=f?1:0;render(clock);last=(rev0=performance.now())/1000;wake();
    // the entrance ends by the clock on the wall, also when hardly a picture is made
    setTimeout(()=>{if(up&&id===run&&rev<1){rev=1;clear_();try{render(clock)}catch(x){fail(x)}}},pace*1000+30)}
   later(id,[...INSIDE,...LATER]).catch(x=>{if(x!==HALT&&!dead&&id===run)fail(x)});
  }catch(x){if(x===HALT||dead||id!==run)return;fail(x)}}
 st.wx=named(opt.weather);if(opt.look)setLook(opt.look);const DUSK=60.1;if(opt.clock!=null)setClock(opt.clock);
 // each visit opens at one of eight good moments: dawn, morning, afternoon clouds, low sun, sunset, dusk with the lamp, moon, and now and then rain
 if(opt.time===undefined&&(!opt.still||opt.opening!=null)&&mode=='cycle'){const k=opt.opening??Math.floor(Math.random()*openings.length),[h,wet]=openings[k];if(opt.opening!=null&&opt.weather==null){st.calm=1;st.open=wet?3:1.5}clock=nearest(h,9);if(opt.seed===undefined)for(let i=0;i<300;i++){const x=auto(clock).x;if(wet?x>2.7:x>1.1&&x<2)break;seed=Math.floor(Math.random()*1e6)}}
 // pointer. What lies under it comes from the object buffer, the lamp and tail shapes and the skyline, so it stays right in every crop
 const stepOf=(iz,id)=>id==3?10:id==4||id==5||id==16?7:Math.floor(cl((iz-.26)/.0185+2,2,27));
 // The person moves the head a little: how many points each step of depth moves when the pointer is at the edge of the page, and half of that up and down.
 // Behind the ten steps come the tree, the near blocks and the room that the pane mirrors. The sky and the far town stay
 // The eye goes EYE_ metres aside and keeps looking at the monitor, so what is nearer goes one way and what is further the other
 const IZ_=i=>.2692+(i-2)*.0185;
 // TO_: how far the look has to turn for that. Sky and town follow the turn alone, all other sheets stand nearer and go by their depth
 const EYE_=.096,AT_=.372,TO_=-460*EYE_*AT_,go_=iz=>460*EYE_*iz,WAY=[go_(0),go_(0),...Array.from({length:26},(_,k)=>go_(k==8?.415:k==5?.372:IZ_(k+2))),go_(.15),go_(0),go_(AT_*2-.2)],LAMP=8,TREE=28,TOWN=29,MIRROR=30;st.sh=WAY.map(()=>[0,0]);st.say=st.mx=0;
 // and the head turns, with the pointer at the left and at the right edge of the page, by so many points: that is in a window of 1440 px, where 171 and 129 are out of sight.
 // Another window turns by the same part of what it does not show. Up and down it goes little. The monitor and the cat stay whole (first and last column). Where the monitor stands near the edge at rest, its frame may leave, and its words stay
 const TURN=opt.turn||[58,40],SPARE=[171,129],WHOLE=[214,460],WORDS=228;
 st.pan=[0,0];st.fr=[0,0];st.off=Array(56).fill(0);
 // the drawers' own program and sheet are made when somebody comes near one
 const shelf=()=>{if(!R||!up&&!R.sheet)return false;if(!need('drawer'))return false;if(!R.sheet){DW.warm();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,MW,MH*3,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);R.sheet={t,w:MW,h:MH*3,rev:[]}}return true};
 // what lies below others: the small thing on it is meant
 const BIG=new Set('tray,tin,carton,lid,biscuit,cloth,folder,paper,paperB,graph,kraft,map'.split(','));
 // a drawer under a point: 0 to 2, and which of its things
 const drawerAt=p=>{const a=p[0]-st.fr[0]+R.crop[0]+st.sh[14][0]+st.off[28]/R.s,b=p[1]-st.fr[1]+R.crop[1]+st.sh[14][1]+st.off[29]/R.s;for(const d of DW.s){const X=DRAWER.x[d.i],f=(x,y,z)=>{const k=F/(EYE[2]-z);return[CX+(x-EYE[0])*k,CY-(y-EYE[1])*k]},z=DRAWER.z+d.x,[l,t]=f(X-DRAWER.w,DRAWER.y+DRAWER.h,z),[r_,u]=f(X+DRAWER.w,DRAWER.y-DRAWER.h,z);
   if(a>=l&&a<r_&&b>=t&&b<u)return{k:'drawer',i:d.i};if(d.x<.05)continue;const top=f(X,.695,.94)[1],back=[-1,1].map(v=>f(X+v*DRAWER.w,.69,.9)[0]);/* the way back leans to the middle of the picture */if(a>=Math.min(l,back[0])&&a<Math.max(r_,back[1])&&b>=top-1&&b<t){const m=DW.relief(d.i).m;
     // the way of the eye through the relief, as in the shader
     const at=(a,b)=>{const rx=(a+.5-CX)/F,ry=(b+.5-CY)/F;if(ry<=0)return 0;for(let i=0,h=6.25;i<64;h=6.25-++i*.1){const q=(EYE[1]-DRAWER.floor-h/100)/ry,u=Math.floor((EYE[0]+rx*q-X+.305)*400),v=Math.floor((z-.022-EYE[2]+q)*400);if(v<0||v>=MH||u<0||u>=MW)continue;const o=v*MW+u;if(m.h[o]>=h)return m.id[o]}return 0};
     // a finger needs more than the points of a thin thing: a little round it counts too
     const M=cl(Math.ceil(9/R.css),1,4),A=Math.floor(a),B=Math.floor(b);let id=at(A,B);for(let r=1;r<=M&&(!id||BIG.has(d.set[id-1][0]));r++)for(const[x,y]of[[r,0],[-r,0],[0,r],[0,-r]]){const k=at(A+x,B+y);if(k&&!BIG.has(d.set[k-1][0])){id=k;break}}if(id)return{k:'thing',i:d.i,j:id-1,n:d.set[id-1][0]};if(a>=l&&a<r_)return{k:'drawer',i:d.i}}}return null};
 const room=(i,d)=>{const c=R.home[i],n=i?R.h:R.w;if(i)return Math.max(0,Math.min(5,d>0?H-n-c-5:c+GY-5));
  const a=d>0?W-GX-n-c:c+GX,k=d>0?Math.max(WHOLE[0]-c-4,Math.min(20,WORDS-c-4)):c+n-WHOLE[1]-4;return Math.max(0,Math.min(a-5,a*TURN[+(d>0)]/SPARE[+(d>0)],opt.turn?1e3:k))};
 // Everything is drawn in whole points. What is left over for each sheet, less than a point, goes into the last pass in device pixels (off), so that the picture glides
 const view=()=>{if(!R.home)size();const P=[st.px,st.py].map((v,i)=>v?v*(room(i,v)+TO_/(1+i)):0);st.pan=P.map(v=>Math.round(v)||0);st.fr=P.map((v,i)=>v-st.pan[i]);
  st.sh=WAY.map((g,i)=>[st.px*g,st.py*g*.5].map((v,k)=>{const t=P[k]+v,n=Math.round(t)-st.pan[k];if(i<28){const o=(t-st.pan[k]-n)*R.s;st.off[i*2+k]=(k?o:Math.round(o))||0}return n||0}))};
 // where the view goes for a place of the pointer, both from -1 to 1. The middle, and the way to the button of the sign-in card, move it little; the edges of the page move it to the end. While the monitor has a message it waits longer
 const bend=v=>{const a=Math.min(1,Math.abs(v)/.97),k=.14*(1-st.say);return Math.sign(v)*(k*a+(1-k)*a**(4+6*st.say))};
 // a head has weight: it starts slowly, and it comes to rest without a swing
 const glide=(a,dt)=>{const p='p'+a,v='v'+a,w=4.4,d=st[p]-st['t'+a],b=(st[v]||0)+w*d,f=Math.exp(-w*dt);st[p]=st['t'+a]+(d+b*dt)*f;st[v]=(st[v]||0)*f-w*b*dt*f;if(Math.abs(st[p]-st['t'+a])<.0004&&Math.abs(st[v])<.002){st[p]=st['t'+a];st[v]=0}};
 const toQ=e=>{const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/R.css+st.fr[0],c=CY-R.home[1],K=-(st.pan[0]+st.fr[0])/F/F;const y0=(e.clientY-b.top)/R.css;let y=c+(y0-c)/(1+K*(x-st.fr[0]-R.w/2));if(y>y0)y+=(y0-y)*ss(.7,1,y0*R.css/b.height);return[x,y+st.fr[1]]},proj=(p,k)=>{const z=EYE[2]-p[2],s=st.sh[k??stepOf(1/z)];return[CX+(p[0]-EYE[0])/z*F-R.crop[0]-s[0],CY-(p[1]-EYE[1])/z*F-R.crop[1]-s[1]]};
 const SP=[0,0,0,0],span=()=>{for(let k=0;k<2;k++){let a=1e9,b=-1e9;for(let i=k;i<56;i+=2)if(i>>1!=1){const v=st.off[i];if(v<a)a=v;if(v>b)b=v}SP[k]=a;SP[k+2]=b}return SP};
 const ids=()=>R.ids;
 const inTri=(p,a,b,c)=>{const s=(u,v)=>(v[0]-u[0])*(p[1]-u[1])-(v[1]-u[1])*(p[0]-u[0]),x=s(a,b),y=s(b,c),z=s(c,a);return x>=0&&y>=0&&z>=0||x<=0&&y<=0&&z<=0};
 function pick(p,click){const I=ids(),c=R.crop;{const h=drawerAt(p);if(h)return h}{const v=R.mesh.data;for(const o of [[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const m=[p[0]+o[0],p[1]+o[1]];for(let i=0;i<R.mesh.split;i+=21){const P=k=>proj([v[i+k],v[i+k+1],v[i+k+2]],LAMP);if(inTri(m,P(0),P(7),P(14)))return{k:'lamp'}}}}
  for(const t of R.tail.slice(1)){const l=proj(t,4);if(Math.hypot(p[0]-l[0],p[1]-l[1])<7)return{k:'cat',id:[3,3],x:.5}}
  {const a=proj([MGX,.799,MGZ],10),b=proj([MGX+.045,.928,MGZ-.004],10),c=proj([MGX+.024,.858,MGZ],10),w=[b[0]-c[0],b[1]-c[1]],t=cl(((p[0]-c[0])*w[0]+(p[1]-c[1])*w[1])/(w[0]**2+w[1]**2));if(p[0]>a[0]-18&&p[0]<a[0]+12&&Math.abs(p[1]-a[1])<14||Math.hypot(p[0]-c[0]-w[0]*t,p[1]-c[1]-w[1]*t)<5)return{k:'cup',id:[7,7],x:MGX}}
  // the same way through the sheets as in the shader: S is the point of the picture that one sees here, G the point of the pane
  const T=st.sh,G=[Math.floor(p[0])+c[0]+T[6][0],Math.floor(p[1])+c[1]+T[6][1]];let id=0,X=0,IZ=0,S=G;for(let i=27;i>1;i--){const x=cl(Math.floor(p[0])+c[0]+T[i][0],-GX,W-GX-1),y=cl(Math.floor(p[1])+c[1]+T[i][1],-GY,H-1),j=(y+GY)*W+x+GX;if(I[j]&&stepOf(R.iz[j],I[j])==i){id=I[j];IZ=R.iz[j];X=EYE[0]+(x+.5-CX)/F/IZ;S=[x,y];break}}
  if(opt.views!==false&&id==10&&X<-1.64&&X>-2.18&&S[1]<230)return{k:'print',id:[10,10],x:-1.91};
  if(!id||IZ<.351||id==10){let s=IZ<.351?clothAt(p,-5):-1;if(s!=0){s=IZ<.351?clothAt(p,5):-1;if(s!=1)s=-1}const g=26/R.css;if(s<0&&S[1]<246)s=p[0]<g?0:p[0]>R.w-g?1:-1; // a narrow panel cuts the open cloth off: its margin takes the hand
  if(s>=0)return{k:'cloth',s,id:[8,8],x:s?1:-1}}
  // the double socket: each half has one switch, and at least 24 pixels of the page to hit
  if(opt.plug!==false&&IZ<.36&&id!=2&&id!=11&&Math.abs(S[1]-370)<Math.max(11,12/R.css)&&Math.abs(S[0]-392.5)<Math.max(18,24/R.css))return{k:'sock',i:S[0]<392.5?0:1,id:[10,13],x:.53};
  if(id==3)return{k:'cat',id:[3,3],x:.5};{const b=[S[0]-BTN[0],S[1]-BTN[1]];if(Math.hypot(...b)<5.5)return{k:'turbo'};const g=Math.max(6,13/R.css);if(Math.abs(S[0]-332)<g&&Math.abs(S[1]-271)<g)return{k:'memo',id:[16,16],x:0}}if(id==5||id==4)return{k:'screen',id:[4,4],x:-.16};if(id==9&&(X<-1.5||X>1.2))return{k:X<0?'fern':'mon',d:S[0]<(X<0?-19:664)?1:-1};if((id==9||id==15||id==13)&&X<-.6&&X>-1.3)return{k:'orchid',id:[9,15],x:-.9};if(opt.views!==false&&S[0]<191.5&&id!=9&&id!=15&&Math.abs(S[0]-PHOTO[0])<Math.max(9,20/R.css)&&Math.abs(S[1]-PHOTO[1])<Math.max(13,20/R.css))return{k:'print',id:[12,12],x:-.700};if(id==12&&IZ<.412&&X>-.632&&X<-.48)return{k:'cal',id:[12,12],x:-.562};if(id==6&&X>.85)return{k:'lamp'};if(id==13&&Math.abs(X-PLACE.kb[0])<.235&&IZ>.42)return{k:'keys',x:X,z:EYE[2]-1/IZ};if(id==2||id==3||id==13){const Z=EYE[2]-1/IZ,a=X-PLACE.news[0],b=Z-PLACE.news[1],C=Math.cos(PLACE.news[2]),Q=Math.sin(PLACE.news[2]);if(id==2&&IZ>.40&&Math.abs(C*a+Q*b)<.165&&Math.abs(-Q*a+C*b)<.108)return{k:'news'}}if(id)return null;
  const x=Math.floor(p[0]+c[0]),y=Math.floor(p[1]+c[1]);if(click){const b=new Float32Array(4);try{gl.bindFramebuffer(gl.FRAMEBUFFER,R.tree.fb);gl.readPixels(cl(Math.floor(p[0]),0,R.w-1),cl(Math.floor(p[1]),0,R.h-1),1,1,gl.RGBA,gl.FLOAT,b)}catch{}if(b[3]>.5)return{k:'tree',g:onPane(...G)}}
  const sky=light(clock,clock-st.skip),far=o=>Math.hypot(x-o.px[0],y-o.px[1]),o=sky.S.el>-.04?sky.S:sky.M,seen_=o.px[0]>88&&o.px[0]<560&&o.px[1]>54&&o.px[1]<CY+6;if(far(o)<34)return{k:'sun'};const g=onPane(...G);
  if(outer=='bay'&&x>304&&x<342&&y>174&&y<197)return{k:'steel'};
  if(outer=='street'&&y>118){const i=R.town.at(x,y);if(i!==null)return{k:'shut',i};if(y>150)return{k:'town',g}}else{const D=R.cityD,sx=x-shipX(clock-st.skip);if(sx>-3&&sx<23&&Math.abs(y-179)<6)return{k:'ship',n:4};let s=0,sd=26;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const o=((y-118+j)*720+x+32+i)*4,f=D[o];if(f>15&&f<20&&i*i+j*j<sd){sd=i*i+j*j;s=D[o+2]}}if(s)return{k:'ship',n:s}}
  if(outer=='port'&&y>118&&y<205){const i=R.town.at(x,y);if(i!==null)return{k:'crane',i}}if(outer=='bay'&&Math.abs(y-CY-67)<9)return{k:'train'};if(outer=='bay'){const px=T[TOWN][0],D=R.cityD;let best=null,bd=9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const cx=x+32+px+i,cy=y-118+j;if(cx<0||cy<0||cx>=720||cy>=176)continue;if(D[((352+cy)*720+cx)*4]==4&&i*i+j*j<bd){bd=i*i+j*j;best=[cx,cy]}}if(best)return{k:'home',at:best}}
  if(outer=='bay'&&Math.hypot(x-FLY[0],y-FLY[1])<FLY[2]+4)return{k:'wheel'};if(y<CY+3)return{k:'sky',on:!seen_,g};return{k:'town',g}}
 // what lies outside the window. Each town is drawn when somebody sees it for the first time, and kept
 const VIEWS=['bay','port','street'],TOWNS={bay:skyline,port,street},LANDS={bay:'land',port:'landP',street:'landS'};let outer=opt.view||'bay',wish=outer,turning=false,keepWx=false,townT=-1;const drawnT={},town=()=>drawnT[outer]??=TOWNS[outer]();
 const putTown=(r)=>{gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,R.city.t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,720);for(const a of r){gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,a.x);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,a.y);gl.texSubImage2D(gl.TEXTURE_2D,0,a.x,a.y,a.w,a.h,gl.RGBA,gl.UNSIGNED_BYTE,R.cityD)}if(R.town.depth){if(!R.pz){for(const k of [gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_PIXELS,gl.UNPACK_SKIP_ROWS])gl.pixelStorei(k,0);R.pz=R.tex(720,176,34,0,R.town.depth);R.lie=R.tex(800,472,8,0,R.town.lie)}else{const a=r[0],y=a.y%176,h=Math.min(a.h,176);gl.bindTexture(gl.TEXTURE_2D,R.pz.t);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,a.x);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,a.x,y,a.w,h,gl.RED,gl.FLOAT,R.town.depth)}}for(const k of [gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_PIXELS,gl.UNPACK_SKIP_ROWS])gl.pixelStorei(k,0)};
 // what moves in the town moves ten times a second
 const moveTown=()=>{const c=R.town;if(!c.live)return;const t=still()?3:Math.floor((clock-st.skip+4e3)*10)/10;if(t===townT)return;const dt=townT<0?0:cl(t-townT,0,.5);townT=t;c.live(t,dt);putTown(c.rect)};
 const swap=()=>{townT=-1;const c=R.town=town();R.cityD=c.d;putTown([{x:0,y:0,w:c.w,h:c.h}]);R.fresh=true};
 // wish: the view that was asked for last. The picture changes in the middle of the fade, and then it takes whatever is wished by then. What a finger holds in the old view is let go, and the weather goes on as it was
 const setView=v=>{if(!VIEWS.includes(v))throw Error('view: '+VIEWS.join(', '));wish=v;if(!R||!up||turning||v==outer)return;turning=true;
  // each view has a program of its own for the land. It is built when somebody asks for the view, and until it is there the old view stays
  const go=()=>{if(dead||!R){turning=false;return}if(up&&wish==outer){turning=false;return}if(!up||!need(LANDS[wish])){setTimeout(go,60);return}
   fadeTo(()=>{turning=false;if(wish==outer)return;if(!has(LANDS[wish])){setView(wish);return}outer=wish;swap();if(down&&down.h&&/^(crane|shut|home|ship|train|wheel|steel)$/.test(down.h.k))down=null;keepWx=!still();if(playing&&!still())wake()},.35)};go()};
 // the water in the air, in which one sees the shafts of light, outside in the street and under the tree: .42 on a clear day, more in haze, in mist and after rain
 const damp=L=>.42+1.1*L.haze+.8*Math.min(1,L.after)+.35*st.wet+.9*L.air.med[2];
 // the ship under way takes some minutes for the strait
 const shipX=a=>Math.floor(196+fr(a/430+.36)*300);
 // which curtain lies under a point of the picture
 const clothAt=(p,m=0)=>dr.at(EYE[0]+(p[0]+R.crop[0]+st.sh[6][0]-CX+m)*2.855/F,EYE[1]-(p[1]+R.crop[1]+st.sh[6][1]-CY)*2.855/F);
 const onPane=(x,y)=>x>138&&x<482&&y>50&&y<266?[x-138,y-50]:null;
 // sun to moon and back: the clock itself runs, with a smooth start and end, also when it turns round half way
 function turn(){const j=jump,hr=fr(clock*.032+.27+.5+1/24)*24,aim=()=>(((hr>6.6&&hr<19.2?hr>17?23.5:22.5:hr>4?10:8)-hr)%24+24)%24*31.25/24;if(still()){canvas.style.transition='opacity .3s';canvas.style.opacity='.02';setTimeout(()=>{if(dead||!R)return;clock+=aim();stay=20;once();canvas.style.opacity='1'},300);return}
  fly(j?j.from:clock+aim(),j?1.1+1.7*Math.min(1,j.t/j.T):3.1)}
 // a run of the clock to another hour that begins with the speed it has
 function fly(to,T,how){const j=jump;let v=playing&&mode=='cycle'?speed:0,a=0;const v1=v;if(j){const z=j.t/j.T,c=j.c;v=(c[1]+z*(2*c[2]+z*(3*c[3]+z*(4*c[4]+z*5*c[5]))))/j.T;a=(2*c[2]+z*(6*c[3]+z*(12*c[4]+z*20*c[5])))/j.T/j.T}
  const D=to-clock-v*T-a*T*T/2,V=(v1-v)*T-a*T*T,A=-a*T*T;jump={...how,x:clock,from:j?j.to:clock,to,t:0,T,c:[0,v*T,a*T*T/2,10*D-4*V+A/2,-15*D+7*V-A,6*D-3*V+A/2]};wake()}
 // go to an hour softly: a short way runs, a long way fades, and nobody sees a whole day pass
 function soft(to){if(!up||!R){clock=to;return}if(still()){fadeTo(()=>clock=to);return}if(Math.abs((hourAt(to)-hourAt(clock)+36)%24-12)<=3&&Math.abs(to-clock)<16)fly(to,2.4,{soft:true});else{jump=null;fadeTo(()=>{st.skip+=to-clock;clock=to;weather(clock,null)},1.1)}}
 // the real hour. Once a minute the light takes a small step; after sleep or a change of the zone it goes there softly
 function follow(){if(fading)return;const w=wall(mode);let to=sceneAt(w,day);if(Math.abs(to-clock)>31){day=dayFor(w,clock);to=sceneAt(w,day)}const d=to-clock;if(d){if(Math.abs(d)<.12){clock=to;st.skip+=d}else if(st.away&&Math.abs(d)>.12){st.away=false;fly(to,3.1,{home:true})}else soft(to)}}
 function setClock(m){if(typeof m=='string'&&m&&!isNaN(m))m=+m;if(!isMode(m))throw Error('clock: '+MODES.join(', ')+' or an hour from 0 to 23.99');mode=m;stay=0;st.away=false;clearInterval(minute);
  if(real()){day=dayFor(wall(mode),clock);if(up)jump=null;const go=sceneAt(wall(mode),day);if(go!=clock)soft(go);minute=setInterval(()=>{if(!still()||!up||document.hidden)return;if(stay>0){stay--;return}const to=sceneAt(wall(mode),day);if(to!=clock){if(Math.abs(to-clock)>.12)fadeTo(()=>clock=to);else{clock=to;once()}}},1000)}
  else if(typeof m=='number'){jump=null;soft(nearest(m,clock))}last=performance.now()/1000;if(!still())wake()}
 // the person's choice stays for the visit
 // which page of the calendar shows: haze, sun, cloud, rain, storm. Fair weather is 1.5 and shows the sun
 const leaf_=()=>(st.wx?st.wx.snow:st.sn>.4)?5:[.6,1.7,2.5,3.5].filter(v=>st.ndT>=v).length;
 function setWx(v){const w=named(v);if(!still()){st.wx=w;wake();return}canvas.style.transition='opacity .3s';canvas.style.opacity='.02';setTimeout(()=>{if(dead||!R)return;st.wx=w;once();canvas.style.opacity='1'},300)}
 // three quick taps on the water in front of the hotel, where the barges lie: a show for half a minute on any day, in the colours of the next occasion
 const knock=d=>{const x=d.p[0]+R.crop[0],y=d.p[1]+R.crop[1],n=performance.now();if(x<334||x>448||y<192||y>213||!d.h||!['town','sky','ship'].includes(d.h.k)){knocks=[];return}knocks=knocks.filter(t=>n-t<1100);knocks.push(n);if(knocks.length<3)return;knocks=[];eggK=occ=='date'||occ=='none'?FW.comingUp(Date.now()):occ;egg=34;
  if(still()){if(light(clock).night<.9)fadeTo(()=>clock=nearest(21.5,clock));else once();return}eggH=mode=='cycle';if(light(clock).night<.9){if(real()){stay=36;st.away=true}fly(nearest(21.5,clock+8),2.6,{home:true})}wake()};
 // the lamp needs its own switch and the one at the socket. A message on the screen shows also when somebody has cut its power
 function lampTo(){return st.lampT*st.sock[1]}
 function power(){return st.sock[0]||mon.now(false,false)?1:0}
 function tap(h){if(!h)return;const q0=still();switch(h.k){
  case'drawer':if(!shelf())return;DW.pull(h.i,q0);DW.ev.splice(0);snd.play(slide,DW.s[h.i].to?1:.8);if(!DW.s[h.i].to&&q0)snd.play(knock_,.4);break;
  case'thing':{const n=DW.touch(h.i,h.j,q0);if(/^(paper|graph|folder|note|env|air|kraft|card[SHC]|photo|map|stamps|red|clipb|cloth)/.test(h.n))snd.play(paper);else snd.play(rattle,.8);if(q0){if(n=='kitten'){once();setTimeout(()=>{DW.s[h.i].wake=0;if(up)once()},3000);return}}
   if(n=='torch')snd.play(lamp,DW.s[h.i].on);else if(n=='camera'){snd.play(lamp,true);if(!q0)st.snap=1}else if(n=='kitten')snd.play(meow,1);
   // the cat knows this toy: an ear turns, and one eye opens
   else if(n=='mouse'){if(q0){st.eye=1;setTimeout(()=>{st.eye=0;if(up)once()},2000)}else{S.ear.v=9;st.eyeT=1;st.eyeEnd=2.2}}break}
  case'cat':if(q0){st.eye=st.eye>.5?0:1;const w=performance.now();st.nc=w-st.ncA<400?st.nc+1:1;st.ncA=w;if(st.nc>=10&&!letters){st.nc=0;letters=1;st.eye=1;snd.play(meow,.5);setTimeout(()=>{letters=0;if(up&&still())once()},1500)}break}
   {const n=wo.pokeCat();if(n>=3&&n%3==0){st.eyeT=1;st.eyeEnd=3}if(wo.meow==0){st.eyeT=1;st.eyeEnd=2.4}for(const e of wo.ev.splice(0))if(e.k=='meow')snd.play(meow,e.v);else if(e.k=='clink')snd.play(clink,e)}break;
  case'lamp':st.lampT=st.lampT>.5?0:1;if(!still())S.tilt.v+=2.4;snd.play(lamp,st.lampT>.5);if(q0)st.lamp=wo.heat=wo.lampOn=lampTo();break;
  case'sock':{const on=st.sock[h.i]=st.sock[h.i]?0:1;snd.play(lamp,!!on);if(h.i){if(q0)st.lamp=wo.heat=wo.lampOn=lampTo()}else if(q0)st.pw=power();else if(on){st.pwD=.35;S.bright.v=3}break}
  // the note on the monitor has the password: the right way in
  case'memo':if(mon.login()){snd.play(paper);hear('signin',true);if(q0)calm_()}break;
  case'turbo':if(q0){wo.rpm=1;once();setTimeout(()=>{wo.rpm=0;if(up)once()},2000);return}wo.turbo(2);S.dip.v=Math.min(6,S.dip.v+3);break;
  case'keys':if(mon.type())refuse();if(q0){once();calm_()}else{wo.key(h.x,h.z);snd.play(key);st.jobT+=.06;S.bright.v=Math.min(3,S.bright.v+.6)}break;
  case'news':if(q0){fadeTo(()=>page++);snd.play(paper);return}flip();break;
  case'screen':if(st.pw<.5)break;if(mon.tap()&&q0||mon.real||mon.play){if(q0){once();calm_()}break}{const T=prog(clock-st.skip)+st.jobT,n=Math.floor(T);if(st.jobT-st.job<.05){done.add(n);st.jobT+=Math.max(0,n+1.12-T);if(q0)st.job=st.jobT;else{S.bright.v=Math.min(7,S.bright.v+3.2);S.head.v=Math.min(2,S.head.v+.7)}}break}
  case'cal':S.cal.v=12;snd.play(paper);setWx(leaf_()<5&&Math.random()<.10?'snow':(leaf_()+1)%5);return;case'cup':if(q0){fadeTo(()=>KP.even());if(++evenK%4==0)snd.play(clink,{v:.25,at:1,fill:.9});return}wo.stir();snd.play(stir);st.puff=Math.min(1,st.puff+.45);break;case'orchid':wo.orchid();break;case'fern':case'mon':wo.plant(h.k,h.d);snd.play(paper,{v:.10,at:1});break;case'tree':case'town':blowAt(h);wo.gust(1);if(h.g)tapPane(h.g);else if(h.k=='tree')wo.leaves();if(h.k=='tree'&&h.g)wo.leaves();break;case'sun':turn();return;case'sky':if(h.on){turn();return}blowAt(h);wo.gust(.7);if(h.g)tapPane(h.g);break;
  case'cloth':pullCl();return;case'train':if(st.call>7.2)st.call=0;else if(!q0)wo.sparks(-190+st.call/7.14*860+172,CY+74);break;case'steel':st.steelA=0;break;case'shut':putTown(R.town.toggle(h.i));snd.play(knock_,.4);break;case'crane':R.town.cranes[h.i].fast=9;snd.play(knock_,.5);break;case'print':snd.play(h.id[0]==12?knock_:slide,h.id[0]==12?.35:.8);setView(VIEWS[(VIEWS.indexOf(wish)+1)%VIEWS.length]);return;case'ship':st.ship=h.n;st.shipA=0;snd.play(horn,h.n);break;case'wheel':st.hue++;st.hueA=0;if(!q0)wo.spin(1.1);break;
  case'home':{const D=R.cityD,at=(x,y)=>((352+y)*720+x)*4,e=at(...h.at),s=D[e+1]/255,L=light(clock,clock-st.skip),nt=cl(L.night*1.5-s*.5),b=D[e+2],lit=b?b<200:fr(s*7.13+Math.floor((clock-st.skip)*.05+s*9)*.37)>=1-.46*Math.max(nt,L.storm*.5);const z=[h.at];for(let i=0;i<z.length&&i<9;i++)for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=z[i][0]+a,y=z[i][1]+c;if(D[at(x,y)]==4&&D[at(x,y)+1]==D[e+1]&&!z.some(r=>r[0]==x&&r[1]==y))z.push([x,y])}for(const r of z)D[at(...r)+2]=lit?255:128;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.city.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,720,528,gl.RGBA,gl.UNSIGNED_BYTE,D)}}kick()}
const catSun=()=>{const L=light(clock,clock-st.skip);if(L.moon||L.night>.5||L.S.el<.03)return false;const k=.45/Math.max(.2,-L.S.d[2]);return dr.at(.5+L.S.d[0]*k,.85+L.S.d[1]*k)<0};
 const pullCl=()=>{dr.pull();if(still())fadeTo(()=>dr.jump());else{snd.play(paper);wake()}};
const tapPane=g=>{if(st.wet<.05||still())return;wipeAt(g[0],g[1],9);loose(2,g[0],g[1]+6)};
 let fading=0;const fadeTo=(f,s=.3)=>{fading++;canvas.style.transition=`opacity ${s}s`;canvas.style.opacity='.02';setTimeout(()=>{fading--;if(dead||!R){turning=false;return}f();once();if(!fading)canvas.style.opacity='1'},s*1000)};
 // too many pages in a row: the cat puts a paw on the paper, and the sheet falls back
 const flip=()=>{const w=wo.t;flips=flips.filter(x=>w-x<5);if(wo.paw.to>.5){S.corner.v=3;return}flips.push(w);if(flips.length>4){flips=[];wo.pawFor(3.2);S.ear.v=9;S.corner.v=2.4;return}wo.flip();snd.play(paper)};
 // the lamp leans to the card, the computer wakes up, the job is done: what the page around the picture tells
 const hear=(w,play)=>{const q0=still();if(w=='signin'&&!play)mon.clear();if(w=='reset'||w=='leave'){wo.warmTo=0;wo.rpmTo=0;if(w=='reset'){wo.greenTo=wo.green=0;wo.wave=-1;wo.amber=0;S.head.to=S.nod.to=0;st.eyeT=0;st.eyeEnd=0}if(q0)wo.rpm=wo.warm=0}
  else if(w=='busy'){wo.warmTo=.6;wo.rpmTo=.55;if(q0)wo.rpm=.55}else if(w=='attend'){wo.warmTo=1;if(!wo.greenTo)wo.rpmTo=0;if(q0)wo.warm=1;else S.ear.v=Math.min(20,S.ear.v+7)}else if(w=='press'){wo.rpmTo=.55;if(!q0)S.dip.v=Math.min(7,S.dip.v+4.6)}
  else if(w=='signin'){wo.rpmTo=1;wo.greenTo=1;if(q0)wo.green=wo.rpm=1;else{wo.wave=0;S.head.to=1;S.head.v=4;S.bright.v=6;st.eyeT=1;st.eyeEnd=0;st.puff=1;S.corner.v=3;S.ear2.v=9}}
  else if(w=='failed'){wo.amber=1;if(q0)st.eye=1;else{st.eyeT=1;st.eyeEnd=2.6;S.nod.to=1;S.head.to=.5;setTimeout(()=>{S.nod.to=S.head.to=0},2300)}}if(R&&up){if(q0)once();else wake()}};
 // the cat looks up when somebody is turned away
 const refuse=()=>{if(still()){st.eye=1;return}st.eyeT=1;st.eyeEnd=2.8;S.nod.to=1;S.head.to=.6;S.ear.v=9;setTimeout(()=>{S.nod.to=S.head.to=0},2600)};
 // without movement nothing counts the seconds of what somebody has played, so a slow clock does it
 let slowly=0;const calm_=()=>{clearInterval(slowly);slowly=setInterval(()=>{if(dead||!still())return clearInterval(slowly);const k=mon.step(.5);if(k=='welcome')hear('reset');if(!mon.busy()){clearInterval(slowly);st.eye=0}if(up)once()},500)};
 let down=null;const host=opt.pointer||canvas;
 // over the whole page: the sign-in card is next to the scene
 on(window,'pointermove',e=>{if(e.pointerType!='mouse'||!up||still())return;st.mx=cl(e.clientX/innerWidth*2-1,-1,1);st.tx=bend(st.mx);st.ty=st.my=cl(e.clientY/innerHeight*2-1,-1,1);wake()},{passive:true});on(document.documentElement,'pointerleave',()=>{st.tx=st.ty=st.mx=0;wake()});
 on(host,'pointermove',e=>{mon.awake();if(!up||!R)return;const p=toQ(e);if(st.ptr[0]>-900)st.pv=[st.pv[0]*.6+(p[0]-st.ptr[0])*.9,st.pv[1]*.6+(p[1]-st.ptr[1])*.9];if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>7)down.moved=true;
  if(down&&down.lamp&&down.moved&&!still()){st.drag=true;st.aimT=cl(down.a+(p[0]-down.p[0])/70,-1,1);st.tiltT=cl(down.b+(p[1]-down.p[1])/60,-1,1)}
  if(down&&down.h&&down.h.k=='cloth'&&down.moved){const i=down.h.s;const at=p[0]+R.crop[0]+st.sh[6][0];if(down.x0===undefined){down.x0=dr.s[i].x;down.at=at-(p[0]-down.p[0])}dr.grab(i,down.x0+(at-down.at)*2.855/F);{const n=performance.now(),v=Math.abs(p[0]-(down.lx??p[0]));if(n-(down.ls||0)>150&&v>1){snd.play(rustle,Math.min(1,v/40));down.ls=n;down.lx=p[0]}down.lx??=p[0]}if(still()){dr.move(i);once()}else wake()}
  else if(!down&&!still()&&st.ptr[0]>-900){const dt=(e.timeStamp-st.ptrT)/1e3,x=EYE[0]+(p[0]+R.crop[0]-CX)*2.855/F;if(dt>0&&dt<.1&&clothAt(p)>=0)dr.brush(x,EYE[1]-(p[1]+R.crop[1]-CY)*2.855/F,(p[0]-st.ptr[0])*2.855/F/dt)}st.ptrT=e.timeStamp;
  if(e.pointerType!='mouse')return;
  st.ptr=p;if(!st.held&&!down)st.aimT=cl(p[0]/R.w*2-1,-1,1)*.22;if(down&&down.h&&down.h.k=='cup'&&down.moved&&!still()){wo.hand(Math.atan2((p[1]-down.c[1])*2.4,p[0]-down.c[0]));wake()}if(down&&down.h&&down.h.g&&down.moved&&!still()&&st.wet>.03){const g=onPane(p[0]+R.crop[0]+st.sh[6][0],p[1]+R.crop[1]+st.sh[6][1]),l=down.w||g;if(g){for(let i=0;i<=6;i++)wipeAt(l[0]+(g[0]-l[0])*i/6,l[1]+(g[1]-l[1])*i/6,6);down.w=g;if(Math.random()<.05)loose(1,g[0],g[1]+5)}}const h=st.drag?{k:'lamp'}:pick(p);if(h&&h.id){st.hov=h;st.hovOn=true}else st.hovOn=false;if(h&&h.k=='cat'&&!down){const v=Math.hypot(...st.pv);if(v>.25&&v<16)st.stroke=.7}if(!h||h.k!='cat'){st.rest=0;if(!st.eyeEnd)st.eyeT=0}const hd=[381-R.crop[0]-st.sh[10][0],290-R.crop[1]-st.sh[10][1]],r=Math.hypot(p[0]-hd[0],p[1]-hd[1]);st.near=r<75?cl((p[0]-hd[0])/30,-1,1)*.55:0;
  canvas.style.cursor=!h||h.k=='town'||h.k=='sky'&&!h.on?'':h.k=='lamp'?(st.drag||down&&down.moved?'grabbing':'grab'):'pointer';if(!still())wake()});
 on(host,'pointerleave',()=>{st.near=0;st.hovOn=false;st.rest=0;if(!st.eyeEnd)st.eyeT=0;st.ptr=[-999,-999];if(!st.held&&!st.drag)st.aimT=0});
 on(host,'pointerdown',()=>again(true));on(host,'pointerdown',e=>{mon.awake();if(!up||!R||e.button>0)return;const p=toQ(e),h=pick(p,true);down={p,h,x:e.clientX,y:e.clientY,at:performance.now(),lamp:h&&h.k=='lamp',c:proj([MGX,.835,MGZ]),a:st.aimT,b:st.tiltT};if(down.lamp||h&&(h.k=='cup'||h.k=='cloth'||h.g&&st.wet>.03&&e.pointerType=='mouse'))try{canvas.setPointerCapture(e.pointerId)}catch{}});
 on(window,'pointerup',()=>{const d=down;down=null;if(!d)return;if(d.h&&d.h.k=='cloth')dr.drop(d.h.s);if(wo.sp.hand!==null)wo.letGo();if(d.h&&d.h.k=='wheel'&&d.moved&&!still()&&R){wo.spin(cl(st.pv[0]*.25,-2.4,2.4));wake()}if(st.drag){st.held=true;st.drag=false}else if(!d.moved&&performance.now()-d.at<700&&R){knock(d);tap(d.h)}});
 on(host,'wheel',e=>{if(!up||!R||e.ctrlKey)return;const h=pick(toQ(e));if(!h||h.k!='cal')return;e.preventDefault();const x=cl((st.wx?st.wx.x:S.nd.x)+cl(e.deltaY,-60,60)*.006,0,4);st.wx={x};if(still())once();else wake()},{passive:false});
 on(window,'pointercancel',()=>{if(down&&down.h&&down.h.k=='cloth')dr.drop(down.h.s);down=null;if(wo.sp.hand!==null)wo.letGo();st.drag=false});
 for(const e of ['keydown','pointerdown'])on(window,e,()=>{used=performance.now()});on(document,'visibilitychange',()=>{PC.away();last=performance.now()/1000;wake();if(!document.hidden)again(true)});on(quiet,'change',()=>still()?once():wake());
 on(canvas,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;if(phase!='failed')fail('the WebGL context was lost')});on(canvas,'webglcontextrestored',start);
 const ro=new ResizeObserver(()=>{if(covered)cover();if(R&&(still()||stopped||!playing))once()});ro.observe(canvas);const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;PC.away();last=performance.now()/1000;wake();if(seen)again(true)});io.observe(canvas);
 const ready=start().catch(fail).then(()=>up);
 return{ready,
  // no work and no sound until it is false again; before the first picture it also stops the loading
  hold(v){if(dead||held_===!!v)return;held_=!!v;snd.hush(held_);if(!up){if(held_){if(net&&phase=='loading'){run++;dismiss();clearTimeout(late);net.abort();net=null}}else if(phase=='loading'&&!net)start().catch(fail)}else if(held_){cancelAnimationFrame(raf);raf=0;calm(true)}else{PC.away();last=performance.now()/1000;still()?once():wake();again(true)}},
  freeze(v){frozen=v},rev(k){rev=k;render(clock)},
  // what the page around the picture does. 'signin' before the picture is there stops all of its loading; 'reset' begins again
  // 'expired', 'refused', 'down', or null when all is well again. It may come before the picture is there. A picture only: the page must say it in words
  setNotice(k){mon.set(k);words();if(k=='refused'&&up)refuse();if(up){if(still())once();else wake()}},
  notice(w){if(w=='failed'&&!up){st.fail0=true}else if(w=='signin'&&!up){run++;clearTimeout(late);if(net)net.abort();R=null}else if(w=='reset'&&!up&&!dead)start().catch(fail);else hear(w)},destroy(){if(dead)return;dead=true;ch.port1.close();/* an open port would hold the whole scene */clearInterval(slowly);clearInterval(minute);clearTimeout(trial);clearTimeout(redoAt);if(shade)shade.remove();run++;dismiss();snd.close();clearTimeout(late);if(net)net.abort();cancelAnimationFrame(raf);ro.disconnect();io.disconnect();for(const [e,n,f,o] of listen)e.removeEventListener(n,f,o);if(gl){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}canvas.style.opacity='0';R=null},
  look:setLook,
  // the desk lamp: 'bronze' or 'silver'
  plug(v){opt.plug=v},
  views(v){opt.views=v},
  // what lies outside the window: 'bay', 'port' or 'street'
  view(v){if(v!==undefined)setView(v);return wish},
  metal(v){opt.metal=v;if(up){if(!playing||still())once();else wake()}},
  // fireworks: 'date' by the calendar of Singapore, 'none', or one of the occasions now
  occasion(v){if(!FW.OCCASIONS.includes(v))throw Error('occasion: '+FW.OCCASIONS.join(', '));occ=v;occNext=0;fire=null;if(up){if(!playing||still())once();else wake()}},
  // 'cycle' the fast day, 'hold' this hour, 'singapore' or 'local' the real hour, or a number from 0 to 24. Clouds, water, ships and stars always go on
  clock:setClock,
  // shows an hour at once, as a slider needs it, and stays there
  hour(h){if(mode!='hold')setClock('hold');const t=nearest(((h%24)+24)%24,clock);st.skip+=t-clock;clock=t;jump=null;st.arc=0;st.vel=0;if(!playing||still())once();else{R&&(R.fresh=true);wake()}},
  // how fast the fast day goes: 1 is a day in about half a minute
  // pictures a second while the view turns: a number or 'screen'
  fps(v){PC.cap=rate(v)},
  speed(v){if(v!==undefined)speed=cl(+v||1,.1,8);return speed},
  // 0 calm to 1 strong, or null: the weather decides
  wind(v){if(v!==undefined){st.wind=v===null?null:cl(+v);if(still())once();else wake()}return st.wind??null},
  // the picture as it is now, as a PNG of whole points
  // a person wants the scene also without a graphics card. Gives the phase that came out of it
  force(){opt.lite=false;fails=1;clearTimeout(redoAt);return start().then(()=>phase)},
  picture(){try{render(clock)}catch{return Promise.resolve(null)}return new Promise(f=>canvas.toBlob(f,'image/png'))},setTime(t){if(real())setClock('hold');clock=t;jump=null;st.arc=0;st.skip=st.calm=0;if(!playing||still())once()},weather(v){if(v===undefined)return st.wx?st.wx.snow?'snow':st.wx.x:null;st.wx=named(v);if(!playing||still())once();else wake()},play(v){playing=v;last=performance.now()/1000;v?wake():0},pixel(v){pix=v;if(!playing||still())once()},lamp(v,now){st.lampT=v?1:0;if(v)st.sock[1]=1;if(v)st.flick=now?9:0;if(now){st.lamp=wo.heat=wo.lampOn=lampTo();if(!playing)once()}},aim(a,b=0){S.aim.x=st.aimT=a;S.tilt.x=st.tiltT=b;st.held=true;if(!playing)once()},poke(o){Object.assign(st,o);if(!playing)once()},retry(){if(stopped)again(true);else if(!up&&phase!='loading'){opt.lite=false;start()}},get info(){return{phase,loading:phase=='loading'?{done:asked.filter(n=>progs[n]&&(progs[n].u||par&&!mute&&compiled(progs[n].p))).length,of:asked.length,pictures:!!img,seconds:(performance.now()-startAt)/1000}:null,built,programs:Object.keys(progs),outer:R&&R.outer,whole:whole_,late:!up&&performance.now()-startAt>3000,covered,next:stopped&&!PC.trial?Math.max(0,PC.next-sec()):null,level:PC.level,mode,lamp:st.lampT>.5,sockets:[...st.sock],wet:st.wet,dial:S.nd.x,windNow:st.W[4],snow:[st.sn,st.dep],covers:dr.cover(),fire:fire?{set:occasion(),up:fire.shells.length,n:fire.n,sum:fire.light(1).sum}:null,occasion:occasion(),home:home0,says:mon.now(false,false)?.kind??null,error,clock,cost,w:R&&R.w,h:R&&R.h,stopped,hour:hourAt(clock)/24,state:{...st,turning:!!jump}}},at:()=>st.pan[0]+st.fr[0]+st.px*WAY[7],reach:()=>[-1,1].map(v=>room(0,v)),drawers:DW,drawerPull:i=>{shelf();DW.pull(i);wake()},drawerAt:(x,y)=>{const b=canvas.getBoundingClientRect();return drawerAt(toQ({clientX:b.left+x,clientY:b.top+y}))},pick:(x,y)=>pick([x/R.css,y/R.css],true),where:p=>proj(p).map(v=>v*R.css),turn,light,auto,wo,snd,sound:{wish:snd.wish,get volume(){return snd.volume},set volume(v){snd.volume=v},get on(){return snd.on},get want(){return snd.want},set:snd.set,change:snd.change},tapFor:k=>tap({k,x:-.2,z:.75}),tapPane,wipeAt,flip,dr,curtains(l,r){dr.place(l,r);if(!playing)once()},step(dt,draw=true){advance(dt);if(draw)render(clock)},gl:()=>gl,get parts(){return R},render}}
