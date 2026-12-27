// Desk as a piece for any page: about and mount, as piece.d.ts says. Everything else stays inside. `test` and `desk` are for the tests and for the page of the piece itself
import {mountDesk} from './scene.js';
const FILES=['geo.webp','light.webp','tree.bin','still.webp','geo2.webp','light2.webp','warm.js'];
const n=(label,min,max,step,def,more)=>({label,type:'number',min,max,step,default:def,...more}),c=(label,choices,def,more)=>({label,type:'choice',choices,default:def,...more}),s=(label,def,more)=>({label,type:'switch',default:def,...more}),o=(label,def,more)=>({label,type:'other',default:def,...more}),own={nullable:true},host={host:true};
export const about={name:'desk',title:'Desk',version:'@version@',decorative:true,states:['attend','press','busy','boost','expired','refused','down'],files:FILES,options:{
 clock:c('Clock',{cycle:'Fast day',hold:'Stay at this hour',singapore:'Singapore time, now',local:'My time, now'},'cycle'),
 hour:n('Hour',0,24,.05,null,own),speed:n('Speed',.25,10,.25,1),
 weather:c('Weather',{fair:'Fair',shower:'Sun shower',after:'After the rain',rain:'Rain',storm:'Storm',haze:'Haze',snow:'Snow'},null,own),blend:n('Blend',0,4,.05,null,own),wind:n('Wind',0,1,.05,null,own),
 view:c('View',{bay:'Marina Bay',port:'Pasir Panjang port',street:'A street in Joo Chiat'},'bay'),
 curtainLeft:n('Left curtain',0,1,.02,0),curtainRight:n('Right curtain',0,1,.02,0),lamp:s('Lamp',true),metal:c('Metal of the lamp',{bronze:'Bronze',silver:'Silver'},'bronze'),plug:s('The switches of the socket react to a click',true,host),views:s('The photo on the desk and the picture on the wall change the view',true,host),
 sound:s('Sound',false),volume:n('Volume',0,1,.05,1),
 palette:o('Palette',null,own),dither:c('Dither',{none:'None',coarse:'Coarse grid',blue:'Film grain',dots:'Print dots',lines:'Scan lines'},null,own),pixels:s('Pixel look',true),fps:c('Pictures a second when the view turns',{30:'30',60:'60',72:'72',120:'120',144:'144',screen:'As many as the screen'},'60'),
 fit:c('Shape',{panel:'Cut around the monitor and the cat',scene:'The whole room'},'panel',host),fade:s('The foot fades into the page',true,host),shade:s('A darker place at the upper left for a name',true,host),safe:o('The part of the place that stays free of words, as [left, top, right, bottom] from 0 to 1, or a function of width and height',null,{...own,...host}),background:o('Colour of the page',"#09090b",host),
 occasion:c('Occasion',{date:'By date',none:'None',national:'National Day',labour:'Labour Day',newyear:"New Year's Eve"},'date'),
 opening:n('The moment at the start, the number of a still',0,7,1,null,{...own,...host}),
 intro:c('While the scene is built',{plain:'Nothing, then the still',fade:'The still at once, and the scene fades in over it',dark:'The background, and the scene fades in over it'},'plain',host),
 start:c('How it starts',{usual:'As soon as it can',gentle:'The still until all of the first picture is there; a worker builds the programs, so that the page is not held'},'usual',host),
 still:s('Only the still picture, for example for a person who asks for less motion',false,host),
 lockAfter:n('Seconds until the monitor locks itself',10,86400,1,null,{...own,...host}),texts:o('Words on the monitor',null,{...own,...host}),room:o('A wider bake',null,{...own,...host})}};
const LATER=['still','intro','start','opening','fit','safe','fade','shade','background','lockAfter','texts','room']; // only at mount
const hex=v=>typeof v=='string'&&/^#[0-9a-f]{6}$/i.test(v),plain=v=>!!v&&typeof v=='object'&&!Array.isArray(v);
const OTHER={safe:v=>typeof v=='function'||Array.isArray(v)&&v.length==4&&v.every(x=>typeof x=='number'&&x>=0&&x<=1)&&v[0]<v[2]&&v[1]<v[3],palette:v=>Array.isArray(v)&&v.length>1&&v.length<53&&v.every(hex),background:hex,texts:v=>plain(v)&&Object.entries(v).every(([k,x])=>['expired','refused','down','welcome','playedRefused','playedDown'].includes(k)&&/^[A-Z0-9 ]{1,15}$/.test(x)),room:v=>plain(v)&&v.w>0&&v.x>=0&&Array.isArray(v.scale)};
const wrong=(k,v)=>{const a=Object.hasOwn(about.options,k)?about.options[k]:null;if(!a)return`Desk has no option "${k}"`;if(v===null&&a.nullable)return'';
 const ok=a.type=='number'?typeof v=='number'&&v>=a.min&&v<=a.max:a.type=='choice'?typeof v=='string'&&Object.hasOwn(a.choices,v):a.type=='switch'?typeof v=='boolean':OTHER[k](v);return ok?'':`Desk: wrong value for "${k}"`};
const check=(v,start)=>{if(!plain(v))throw TypeError('Desk: options must be an object');for(const k in v){const w=wrong(k,v[k])||(!start&&LATER.includes(k)?`Desk: "${k}" can be set only at mount`:'');if(w)throw TypeError(w)}return v};
const known=v=>{if(v!==null&&!about.states.includes(v))throw TypeError(`Desk has no state "${v}"`);return v};

export function mount(place,{files,state=null,on,options={},test}={}){
 if(!(place instanceof Element))throw TypeError('Desk: the first argument must be an element');known(state);const v={};for(const k in about.options)v[k]=about.options[k].default;Object.assign(v,check(options,true));
 if(files)for(const f of FILES.slice(0,4))if(typeof files[f]!='string')throw TypeError(`Desk: files has no address for ${f}`);const at=f=>files?files[f]:new URL('./'+f,import.meta.url).href,at2=i=>files&&!files[FILES[i]]||v.fit=='scene'?undefined:at(FILES[i]),gentle=v.start=='gentle';
 const box=document.createElement('div'),canvas=document.createElement('canvas');box.style.cssText='position:relative;width:100%;height:100%;overflow:hidden';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:'+(v.fit=='scene'?'none':'pan-y');box.append(canvas);place.append(box);
 let d=null,gone=false,settle,up=false,shown=null,timers=[];const ready=new Promise(f=>settle=f);
 // a host that fails in its own callback must not stop the piece
 const tell=e=>{if(gone||!on)return;try{on(e)}catch(x){setTimeout(()=>{throw x})}};
 const look=()=>({palette:v.palette,dither:v.dither}),sky=()=>v.blend??v.weather,{welcome,playedRefused,playedDown,...said}=v.texts||{},T=v.texts||{};
 const act={attend:'attend',press:'press',busy:'busy',boost:'signin'},SAY=['expired','refused','down'];
 // from one state to the next. The words on the monitor stay while somebody is only at the button
 const go=k=>{const was=shown;if(k===was)return;shown=k;if(was=='boost'||k===null&&was&&act[was]&&was!='attend')d.notice('reset');else if(act[was]&&!act[k])d.notice('leave');if(says&&(k===null||k=='busy'||k=='boost')){says=false;d.setNotice(null)}if(k&&act[k])d.notice(act[k]);else if(k){says=true;d.setNotice(k)}};let says=false;
 let want=state;
 d=mountDesk(canvas,{files:{geo:at(FILES[0]),light:at(FILES[1]),tree:at(FILES[2]),still:at(FILES[3]),geo2:at2(4),light2:at2(5),warm:gentle&&(!files||files[FILES[6]])?at(FILES[6]):undefined},gentle,opening:v.opening??undefined,clock:v.hour===null?v.clock:v.hour%24,weather:sky(),look:look(),occasion:v.occasion,metal:v.metal,view:v.view,views:v.views,plug:v.plug,pixel:v.pixels,fps:v.fps,fit:v.fit=='scene'?'scene':undefined,safe:v.safe||undefined,fade:v.fade,intro:v.intro,name:v.shade,background:v.background,lock:v.lockAfter||0,texts:{...said,...welcome&&{welcome}},played:{...T.playedRefused&&{refused:T.playedRefused},...T.playedDown&&{down:T.playedDown}},room:v.room||undefined,lite:v.still||undefined,...test,
  tell(type,x){if(gone)return;if(type=='ready'&&!x.still||type=='ready'&&d&&d.info.phase=='live')first();tell({type,...x});if(type=='ready'||type=='failed')settle()}});
 // the still says it as well, while the scene is not there
 const hint=()=>d.setNotice(SAY.includes(want)?want:null);hint();
 // what cannot be given at mount comes just before the first picture is seen
 const first=()=>{if(up)return;up=true;d.speed(v.speed);d.wind(v.wind);if(v.curtainLeft||v.curtainRight)d.curtains(v.curtainLeft,v.curtainRight);if(!v.lamp)d.lamp(false,true);if(want){const k=want;want=null;go(k)}};
 d.sound.volume=v.volume;let heard=false;d.sound.change(x=>{if(!!x!==heard){heard=!!x;tell({type:'sound',on:heard})}});const loud=()=>{if(v.sound&&navigator.userActivation&&!navigator.userActivation.isActive)d.sound.wish();else d.sound.set(v.sound)};if(v.sound)d.sound.wish();
 d.ready.then(()=>settle());
 // a person can change some options in the picture itself. Look a moment after each hand, and when the curtain has come to rest
 const seen=()=>{if(gone||!up)return;const i=d.info,now={lamp:i.lamp,view:d.view(),curtainLeft:i.covers[0],curtainRight:i.covers[1],blend:d.weather(),...v.clock=='hold'&&v.hour!==null&&{hour:((i.hour*24)%24+24)%24}};if(now.blend==='snow'){delete now.blend;if(v.weather!='snow'||v.blend!==null){v.weather='snow';v.blend=null;tell({type:'option',name:'weather',value:'snow'})}}else if(now.blend===null)delete now.blend;else if(v.weather&&v.blend===null&&Math.abs(now.blend-weatherAt(v.weather))<.01)delete now.blend;
  for(const k in now)if(typeof now[k]=='number'?Math.abs(now[k]-(v[k]??-9))>.03:now[k]!==v[k]){v[k]=now[k];tell({type:'option',name:k,value:now[k]})}};
 const weatherAt=k=>({haze:0,fair:1.5,after:1.5,shower:2.9,rain:3,storm:4})[k];
 const hand=()=>{timers.forEach(clearTimeout);timers=[60,900,3600].map(t=>setTimeout(seen,t))};addEventListener('pointerup',hand);canvas.addEventListener('wheel',hand,{passive:true});
 return{ready,
  set(x){if(gone)return;check(x,false);const has=(...k)=>k.some(k=>k in x);x={...x};if(x.weather!==undefined&&!('blend' in x))x.blend=null;if(x.clock&&x.clock!='hold'&&!('hour' in x))x.hour=null;Object.assign(v,x);if(x.hour!=null)v.clock='hold';if(has('sound'))loud();if(has('volume'))d.sound.volume=v.volume;
   if(has('palette','dither'))d.look(look());if(has('pixels'))d.pixel(v.pixels);if(has('fps'))d.fps(v.fps);if(has('occasion'))d.occasion(v.occasion);if(has('metal'))d.metal(v.metal);if(has('plug'))d.plug(v.plug);if(has('views'))d.views(v.views);if(has('view'))d.view(v.view);if(has('weather','blend'))d.weather(sky());if(x.hour!=null)d.hour(v.hour%24);else if(has('clock'))d.clock(v.clock);
   if(!up)return;if(has('speed'))d.speed(v.speed);if(has('wind'))d.wind(v.wind);if(has('curtainLeft','curtainRight'))d.curtains(v.curtainLeft,v.curtainRight);if(has('lamp'))d.lamp(v.lamp)},
  show(k){if(gone)return;known(k);if(up)go(k);else{want=k;hint()}},pause(){if(!gone)d.hold(true)},resume(){if(!gone)d.hold(false)},
  destroy(){if(gone)return;gone=true;timers.forEach(clearTimeout);removeEventListener('pointerup',hand);d.destroy();box.remove();settle()},
  desk:d}}
