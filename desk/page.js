// Desk alone in a window. The panel comes from about.options, the choices stand in the address, and ?embed shows the piece without any control
import {about,mount} from './desk.js';
import {row} from './panel.js';
import {PALETTES} from './looks.js';
import {room} from './room.js';
const $=i=>document.getElementById(i),embed=new URLSearchParams(location.search).has('embed'),O=about.options;
// the special rows: palettes by name, and the states of the monitor
const EXTRA={palette:{label:'Palette',type:'choice',nullable:true,choices:Object.fromEntries(Object.entries(PALETTES).map(([k,v])=>[k,v[0]]))},state:{label:'Shows',type:'choice',nullable:true,choices:{expired:'Signed out',refused:'Refused',down:'Connection lost',busy:'Busy',boost:'Turbo'}},
 // short words for the narrow panel; the row says the whole label when the pointer rests on it
 fps:{...O.fps,label:'Frame rate',choices:{...O.fps.choices,screen:'Screen'}}};
const names=[...document.querySelectorAll('[data-rows]')].flatMap(f=>f.dataset.rows.split(' ')),NULL={weather:'Changing by itself',palette:'Ours',dither:'Fine grid',state:'Work'},spec=k=>EXTRA[k]??O[k],START=Object.fromEntries(names.map(k=>[k,EXTRA[k]?.nullable?null:O[k].default]));
// the address: a short name for each option
const KEY={hour:'t',clock:'clock',speed:'speed',weather:'w',blend:'w',occasion:'o',wind:'wind',lamp:'lamp',metal:'metal',view:'v',palette:'p',dither:'d',pixels:'px',fps:'fps',state:'m'},fit=(k,v)=>{const o=spec(k);if(v===null||v==='')return undefined;if(o.type=='number'){const n=+v;return isNaN(n)?undefined:Math.max(o.min,Math.min(o.max,n))}if(o.type=='switch')return v!=='0';return Object.hasOwn(o.choices,v)?v:undefined};
const read=()=>{const p=new URLSearchParams(location.hash.slice(1)),v={...START};for(const k in KEY)if(p.has(KEY[k]))v[k]=fit(k,p.get(KEY[k]))??START[k];if(v.blend!==null)v.weather=null;if(v.hour!==null)v.clock='hold';(p.get('c')??'').split(',').forEach((x,i)=>{const k=['curtainLeft','curtainRight'][i];if(k&&x)v[k]=fit(k,x)??0});return v};
const write=()=>{const p=new URLSearchParams(),r=v=>typeof v=='number'?String(+v.toFixed(2)):v===false?'0':v===true?'1':v;for(const k in KEY)if(v[k]!==null&&v[k]!==START[k]&&!(k=='clock'&&v.hour!==null))p.set(KEY[k],r(v[k]));if(v.curtainLeft||v.curtainRight)p.set('c',r(v.curtainLeft)+','+r(v.curtainRight));const h=p.toString().replaceAll('%2C',',');history.replaceState(null,'',h?'#'+h:location.pathname+location.search)};
let v=read();const options=()=>{const o={};for(const k in v)if(k!='state')o[k]=v[k];o.palette=v.palette?PALETTES[v.palette][1].split(' ').map(x=>'#'+x):null;return o};
// what the scene is doing while the still stands there, and why it stays when it stays
let looks=0,noted=0;const say=(t,play=false)=>{$('why').firstChild.textContent=t;$('play').hidden=!play;$('why').hidden=embed||!t};
const why=live=>{const e=d_().error;if(d_().phase=='loading')return;clearTimeout(noted);$('load').hidden=true;if(live){say(calm.matches?'Your device asks for less motion, so the picture stands still.':'');noted=setTimeout(()=>say(''),8000)}
 else if(e=='no graphics card')say('The moving picture could not start here. This is a still.',!calm.matches);else if(e=='weak machine or data saver')say('This is a still, because this device has little memory or saves data.',true);
 else say('The moving picture could not start here. This is a still.'+(e?' ('+e.slice(0,160)+')':''))};
const watch=()=>{clearInterval(looks);looks=setInterval(()=>{const l=d_().loading,b=$('load');b.hidden=embed||!l||l.seconds<1.5;if(!l){if(d_().phase=='live')clearInterval(looks);return}$('why').hidden=true;
 const all=l.of&&l.done==l.of;b.firstChild.textContent=(!l.of||!l.pictures&&all?'Loading the pictures':all?'Drawing the first picture':`Preparing the graphics, ${l.done} of ${l.of}`)+(l.seconds>12?'. The first visit takes longest':'');b.setAttribute('aria-valuenow',l.of?Math.round(100*l.done/l.of):0);b.querySelector('b').style.width=(l.of?100*l.done/l.of:0)+'%'},250)};
// Without a graphics card the browser needs seconds for the first picture and shows few after it, so a person has to ask for it
const calm=matchMedia('(prefers-reduced-motion: reduce)'),d_=()=>piece.desk.info;
// the moment that index.html has chosen, or null
const first=window.opening??null;
const piece=window.piece=mount($('place'),{files:Object.fromEntries(about.files.map(f=>[f,'./'+(f=='still.webp'&&first!==null?`still-${first}.webp`:f)])),state:v.state,options:{...options(),opening:first,fit:'scene',intro:window.fits?'fade':'dark',fade:false,shade:false,lockAfter:300,...room&&{room}},on(e){
 if(e.type=='ready'){const live=piece.desk.info.phase=='live';window.ok=live;why(live);$('open').hidden=embed||!live}
 if(e.type=='failed'){why(false);watch()}
 if(e.type=='option'){v[e.name]=e.value;if(e.name=='blend')v.weather=null;if(e.name=='weather')v.blend=null;if(e.name=='hour')v.clock='hold';write()}
 if(e.type=='sound')v.sound=e.on;show()}});
const d=window.desk=piece.desk;watch();
$('play').onclick=async()=>{const b=$('play'),t=$('why').firstChild;b.hidden=true;t.textContent='Starting. This can take a while.';await new Promise(f=>setTimeout(f,80));if(await d.force()!='live')t.textContent='The moving picture cannot run here. This is a still.'};

const hhmm=h=>{const m=Math.floor(h*60+.001)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},pc=x=>Math.round(x*100)+' %',hour=()=>((d.info.hour*24)%24+24)%24,rows={};
const change=(k,x)=>{v[k]=x;if(k=='clock')v.hour=x=='hold'?hour():null;if(k=='hour')v.clock='hold';if(k=='weather')v.blend=null;if(k=='blend')v.weather=null;if(k=='state')piece.show(x);else{const o=options(),s={[k]:o[k]};if(k=='clock'&&x=='hold')s.hour=v.hour;piece.set(s)}write();show()};
if(!embed)for(const f of document.querySelectorAll('[data-rows]'))for(const k of f.dataset.rows.split(' ')){const r=rows[k]=row(k,spec(k),change);if(NULL[k])r.input.options[0].textContent=NULL[k];f.append(r.box)}
if(!embed)rows.fps.box.title=O.fps.label;
if(!embed)rows.weather.input.append(Object.assign(new Option('Between','mix'),{hidden:true}));
// the panel shows what the piece does, also when somebody clicks in the picture
function show(){if(embed||$('panel').hidden)return;const i=d.info,[a,b]=i.covers,live={hour:hour(),blend:i.dial,wind:v.wind??i.windNow,curtainLeft:a,curtainRight:b,lamp:i.lamp,weather:v.blend!==null?'mix':v.weather},text={hour:hhmm(hour()),speed:'×'+v.speed,blend:['Haze','Sun','Cloud','Rain','Storm'][Math.round(Math.max(0,Math.min(4,i.dial)))],wind:v.wind===null?'Auto':pc(v.wind),curtainLeft:pc(a),curtainRight:pc(b),volume:pc(v.volume)};
 for(const k in rows)rows[k].show(k in live?live[k]:v[k],text[k]);rows.speed.box.hidden=v.clock!='cycle'}
if(!embed){let timer=0;const open=x=>{$('panel').hidden=!x;$('open').hidden=x;$('open').setAttribute('aria-expanded',x);clearInterval(timer);if(x){show();timer=setInterval(show,200);rows.clock.input.focus({preventScroll:true})}else $('open').focus({preventScroll:true})};
 $('open').onclick=()=>open(true);$('close').onclick=()=>open(false);$('panel').onsubmit=e=>e.preventDefault();
 const whole=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()?.catch?.(()=>{});if(!document.documentElement.requestFullscreen)$('full').hidden=true;$('full').onclick=whole;
 $('save').onclick=async()=>{const b=await d.picture();if(!b)return;const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=`desk-${hhmm(hour()).replace(':','')}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),2e3)};
 const all=()=>{piece.set(options());piece.show(v.state);write();show()};$('reset').onclick=()=>{v={...START};all()};addEventListener('hashchange',()=>{v=read();all()});
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!window.ok)return;const k=e.key.toLowerCase();if(k=='escape'&&!$('panel').hidden)open(false);else if(e.target.closest?.('select'))return;else if(k=='o')open($('panel').hidden);else if(k=='h'){if(!$('panel').hidden)open(false);$('open').hidden=!$('open').hidden}})}
