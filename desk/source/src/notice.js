// What the monitor says when it does not show work: signed out, refused, no connection, welcome, a login box. A picture for people who look; the page itself has to say it in words
import {cl} from './maths.js';
// letters of five by seven points, a row each in base 32; made for this scene
const FONT=Object.fromEntries('A ehhvhhh B uhhuhhu C ehggghe D uhhhhhu E vgguggv F vgguggg G ehgnhhf H hhhvhhh I e44444e J 72222ic K hikokih L ggggggv M hrllhhh N hpljhhh O ehhhhhe P uhhuggg Q ehhhlid R uhhukih S fgge11u T v444444 U hhhhhhe V hhhhha4 W hhhllla X hha4ahh Y hha4444 Z v1248gv 0 ehjlphe 1 4c4444e 2 eh1248v 3 v2421he 4 26aiv22 5 vgu11he 6 68guhhe 7 v124888 8 ehhehhe 9 ehhf12c . 00000cc ! 4444404 ? eh12404 \' 4480000 - 000v000'.split(' ').reduce((a,v,i)=>(i%2?a.at(-1).push([...v].map(c=>parseInt(c,32))):a.push([v]),a),[]));
export const TEXTS={expired:'SIGNED OUT',refused:'ACCESS DENIED',down:'CONNECTION LOST',welcome:'WELCOME BACK'};
const AMBER=[253,186,116],DUSK=[150,100,84],RED=[214,58,66],CREAM=[255,240,214],GREEN=[134,239,172],MOSS=[52,110,84],BG=[18,13,30],WINE=[38,13,28],PANE=[44,32,66],EDGE=[150,120,190],
 pack=(c,hot=1)=>((hot?255:60)<<24|c[2]<<16|c[1]<<8|c[0])>>>0;
// n: kind, text, t seconds since it came, small: too few pixels for letters, still: without movement, dots typed. A number that says which picture this is, so that an equal one is not drawn again
export const phase=n=>{const t=n.t;switch(n.kind){case'expired':return n.still?1:Math.floor(t/1.1)%2^1;case'refused':return n.still||t>=.3?99:Math.floor(t*20);case'down':return n.still?3:Math.floor(t/.42)%9;case'login':return n.dots*4+(n.still?1:Math.floor(t*2)%2);case'boot':return Math.floor(t*14);case'count':return n.text.length>3?100+(n.still?0:Math.floor(t*5)%8):+n.text;default:return 0}};
export function draw(to,W,H,n){const p=phase(n),box=(x,y,w,h,c)=>{for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)to[j*W+i]=c},C=W>>1,
 say=(s,y,c)=>{s=s.toUpperCase().slice(0,Math.floor(W/6)-1);let x=C-((s.length*6-1)>>1);for(const ch of s){(FONT[ch]||[]).forEach((r,j)=>{for(let i=0;i<5;i++)if(r>>(4-i)&1)box(x+i,y+j,1,1,c)});x+=6}},text=n.text??TEXTS[n.kind]??'';
 if(n.kind=='boot'){const k=cl(n.t/.22),h=Math.max(1,Math.round(k*k*H/2));box(0,0,W,H,pack([8,6,14],0));if(k<1)box(0,(H>>1)-h,W,h*2,pack(k<.6?EDGE:PANE));else{box(0,0,W,H,pack(BG,0));box(C-24,29,48,4,pack(PANE));box(C-23,30,Math.round(46*cl((n.t-.22)/.6)),2,pack(EDGE))}return}
 if(n.kind=='expired'){const c=pack(AMBER),d=pack(DUSK),k=n.small?1:0,y=n.small?16:9;box(0,0,W,H,pack(BG,0)); // a padlock
  const s=k+1;for(const [a,b,w,h] of [[-4,0,8,2],[-6,2,3,8],[3,2,3,8],[-5,1,2,2],[3,1,2,2]])box(C+a*s,y+b*s,w*s,h*s,d);box(C-9*s,y+9*s,18*s,12*s,c);box(C-1*s,y+13*s,2*s,4*s,pack(BG));box(C-2*s,y+12*s,4*s,3*s,pack(BG));
  if(!n.small){say(text,40,c);if(p)box(C-3,52,6,2,d)}return}
 if(n.kind=='refused'){box(0,0,W,H,pack(WINE,0));const r=pack(RED);box(0,n.small?14:21,W,n.small?34:19,r);box(0,n.small?11:18,W,1,r);box(0,n.small?50:42,W,1,r);if(n.small)box(C-17,27,34,8,pack(CREAM));else say(text,27,pack(CREAM));
  if(p<99){const src=to.slice();for(let y=0;y<H;y++){const b=Math.floor((y+p*5)/7),h=Math.sin((b*12.9+p*78.2))*43758.5,k=Math.round(((h-Math.floor(h))-.5)*(18-p*2.6));for(let x=0;x<W;x++)to[y*W+x]=src[y*W+cl(x+k,0,W-1)]}}return}
 if(n.kind=='down'){box(0,0,W,H,pack([20,16,32],0));for(let i=0;i<7;i++)box(12+(i*17)%23,8+i*7,20+(i*31)%44,2,pack([48,42,66],0));const w=n.small?84:100,h=n.small?44:36,x=C-(w>>1),y=(H-h)>>1,bad=p>=4&&p<7;box(x+2,y+2,w,h,pack([8,6,14],0));box(x,y,w,h,pack(EDGE,0));box(x+1,y+1,w-2,h-2,pack(PANE,0));box(x+1,y+1,w-2,5,pack(RED));for(const i of [0,1,2]){box(x+w-7+i,y+2+i,1,1,pack(CREAM));box(x+w-5-i,y+2+i,1,1,pack(CREAM))}
  if(!n.small)say(text,y+12,pack(CREAM));const s=n.small?9:4,g=n.small?20:9;for(let i=0;i<3;i++)box(C+(i-1)*g-(s>>1),y+(n.small?20:25),s,s,pack(bad?RED:i<p&&p<4?AMBER:[84,66,110],bad||i<p&&p<4?1:0));return}
 if(n.kind=='welcome'){box(0,0,W,H,pack([14,24,30],0));const g=pack(GREEN),s=n.small?2:1,y=n.small?20:12;for(let i=0;i<14;i++){const a=i<5?i:8-i;box(C+(i-6)*s,y+(i<5?5+i:14-i-0)*s,s,3*s,g)}if(!n.small)say(text,36,g);box(20,n.small?56:50,W-40,2,pack(MOSS));return}
 if(n.kind=='count'){box(0,0,W,H,pack(BG,0));const k=n.text.length>3?4:6,w=n.text.length*6*k-k;let x=C-(w>>1);const y=(H-7*k)>>1;for(const ch of n.text){(FONT[ch]||[]).forEach((r,j)=>{for(let i=0;i<5;i++)if(r>>(4-i)&1)box(x+i*k,y+j*k,k,k,pack(n.text.length>3?AMBER:CREAM))});x+=6*k}
  if(n.text.length>3)for(let i=0;i<22;i++){const a=(i*37+p*11)%W,b=(i*23+p*5)%H;if(b<y-3||b>y+7*k+2)box(a,b,1+(i+p&1),1,pack([RED,CREAM,GREEN,EDGE][i&3]))}else box(C-30,H-9,Math.round(60*n.text/10),2,pack(EDGE));return}
 if(n.kind=='login'){box(0,0,W,H,pack(BG,0));const w=n.small?92:76,x=C-(w>>1);box(C-5,8,10,8,pack(EDGE));box(C-9,18,18,6,pack(EDGE));box(x,34,w,15,pack(EDGE));box(x+1,35,w-2,13,pack([26,19,44],0));const s=n.small?5:3;for(let i=0;i<Math.min(n.dots,n.small?10:11);i++)box(x+6+i*(s+3),40-(s>>1)+1,s,s,pack(CREAM));if(p&1)box(x+6+Math.min(n.dots,11)*(s+3),37,1,9,pack(AMBER))}}
// Which of them stands there. A notice from the page wins and stays until the page takes it away. Those that a person plays by clicking end by themselves
export function monitor(opt={}){const words={...TEXTS,...opt.texts},played={...words,...opt.played},lock=opt.lock||0;
 const m={count:null,real:null,play:null,t:0,end:0,clicks:0,ago:9,dots:0,tries:0,typed:9,boot:9,locked:false,idle:0,jit:0};
 const show=(kind,secs)=>{m.play=kind;m.t=0;m.end=secs;m.typed=9;m.tries=m.dots=0};
 m.set=k=>{if(k!=null&&!['expired','refused','down'].includes(k))throw Error("notice: 'expired', 'refused', 'down' or null");if(k){if(m.real!==k)m.t=0;m.real=k;m.play=null}else if(m.real){m.real=null;m.boot=0}};
 m.clear=()=>{m.real=m.play=null;m.boot=m.typed=9;m.locked=false};
 m.awake=()=>{m.idle=0;if(m.locked){m.locked=false;m.boot=0}};
 m.tap=()=>{m.clicks=m.ago<.6?m.clicks+1:1;m.ago=0;m.jit=Math.min(1,.12+m.clicks*.11);if(m.real||m.play||m.clicks<8)return false;m.clicks=0;show('down',4);return true};
 m.type=()=>{if(m.real||m.play)return false;m.tries=m.typed<2.2?m.tries+1:1;if(m.tries==1)m.dots=0;m.dots+=3+m.tries%2;m.typed=0;if(m.tries<3)return false;show('refused',3);return true};
 m.login=()=>{if(m.real||m.play=='welcome')return false;show('welcome',2.6);return true};
 // gives the name of a played one that has just ended
 m.step=dt=>{m.t+=dt;m.ago+=dt;m.typed+=dt;m.boot+=dt;m.jit*=Math.exp(-dt*7);if(m.jit<.02)m.jit=0;if(lock&&!m.real&&!m.play&&(m.idle+=dt)>lock&&!m.locked){m.locked=true;m.t=0}if(m.play&&m.t>=m.end){const k=m.play;m.play=null;if(k=='down')m.boot=0;return k}return null};
 m.busy=()=>!!(m.play||m.typed<2.2||m.boot<.95);
 m.now=(small,still)=>{const k=m.real||m.play;if(k)return{kind:k,text:(m.real?words:played)[k],t:m.t,small,still};if(m.count)return{kind:'count',text:m.count,t:m.t,small,still};if(m.locked)return{kind:'expired',text:words.expired,t:m.t,small,still};if(m.typed<2.2)return{kind:'login',dots:m.dots,t:m.typed,small,still};if(m.boot<.95&&!still)return{kind:'boot',t:m.boot,small,still};return null};
 return m}

// The same words as points for the still picture, in the colours that the scene gives them: an amber letter always comes out as the same amber there
const SEEN=[[AMBER,[251,164,92]],[DUSK,[148,115,92]],[RED,[184,72,60]],[CREAM,[255,239,200]],[EDGE,[168,146,158]],[PANE,[74,52,80]],[WINE,[58,26,52]],[[48,42,66],[74,52,80]],[[8,6,14],[16,13,24]]],TINT=new Map(SEEN.map(([a,b])=>[pack(a)&0xffffff,pack(b)])),NIGHT=pack([25,19,39]);
export function onStill(data,n){const to=new Uint32Array(data.buffer),W=112,H=62;draw(to,W,H,{...n,t:9,still:true});for(let i=0;i<W*H;i++){const c=to[i]&0xffffff,b=(c>>16)<60;to[i]=TINT.get(c)??(b?NIGHT:(c|0xff000000)>>>0)}
 for(let j=43;j<53;j++)for(let i=104;i<(j==43?109:W);i++)to[j*W+i]=0} // here the yellow note hangs
