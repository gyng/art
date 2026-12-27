// All sound of the scene, made here from noise and oscillators. It is off until the person switches it on, and before that no AudioContext exists
// steel on thick glass: a tick and five partials that do not fit together; the high ones die first and the coffee damps them all
export function clink(ac,out,t,e){const f0=2750*(1-.09*(e.fill-.8))*(1+.045*Math.sin(e.at)+.02*Math.sin(e.at*3+1)),g0=.018+.055*e.v,rest=e.last?.6:1;
 [[1,1,.17],[1.71,.62,.13],[2.33,.45,.10],[2.94,.26,.075],[3.27,.18,.06]].forEach(([r,g,d],i)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f0*r*(1+.012*Math.sin(e.at*(i+2)));a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g0*g*(.75+.25*Math.cos(e.at*(i+1)))*rest,t+.0012);a.gain.exponentialRampToValueAtTime(1e-5,t+d*(.6+.5*e.v)*1.6);o.connect(a).connect(out);o.start(t);o.stop(t+.35)});
 const n=Math.floor(ac.sampleRate*.006),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),h=ac.createBiquadFilter(),a=ac.createGain();s.buffer=b;h.type='highpass';h.frequency.value=3200;a.gain.value=g0*.7*rest;s.connect(h).connect(a).connect(out);s.start(t);return .35}
// a cat: a voiced source whose pitch goes up and falls, through three formants that move as the mouth opens and shuts
export function meow(ac,out,t,v){const T=.56+.14*v,p=470+130*v,o=ac.createOscillator(),o2=ac.createOscillator(),src=ac.createGain(),mix=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o2.type='triangle';
 for(const x of [o,o2]){x.frequency.setValueAtTime(p*.92,t);x.frequency.linearRampToValueAtTime(p*1.42,t+T*.30);x.frequency.linearRampToValueAtTime(p*1.30,t+T*.55);x.frequency.exponentialRampToValueAtTime(p*.78,t+T)}lf.frequency.value=6.5+2*v;lg.gain.value=9;lf.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);o.connect(src);o2.connect(src);src.gain.value=.5;
 for(const [q,g,f] of [[3,1,[380,980,860,420]],[5,1.5,[1250,2350,1500,900]],[7,1.1,[2700,3300,2900,2500]]]){const b=ac.createBiquadFilter(),a=ac.createGain();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f[0],t);b.frequency.linearRampToValueAtTime(f[1],t+T*.28);b.frequency.linearRampToValueAtTime(f[2],t+T*.60);b.frequency.linearRampToValueAtTime(f[3],t+T);a.gain.value=g;src.connect(b).connect(a).connect(mix)}
 mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(.10,t+.06);mix.gain.linearRampToValueAtTime(.34,t+T*.30);mix.gain.linearRampToValueAtTime(.24,t+T*.65);mix.gain.exponentialRampToValueAtTime(1e-4,t+T+.06);mix.connect(out);for(const x of [o,o2,lf]){x.start(t);x.stop(t+T+.1)}return T+.1}
const noise=(ac,sec)=>{const n=Math.floor(ac.sampleRate*sec),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=.96*p+.2*w;d[i]=.5*w+.5*p}// the end runs into the start, so that the loop has no click
 const m=Math.floor(ac.sampleRate*.05);for(let i=0;i<m;i++){const k=i/m;d[n-m+i]=d[n-m+i]*(1-k)+d[i]*k*.999}return b};
// a short piece of filtered noise: type, frequency from and to, Q, level, attack, length
const puff=(ac,out,t,ty,f0,f1,Q,g,at,T)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=ac.nz||(ac.nz=noise(ac,3));s.loop=true;b.type=ty;b.Q.value=Q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+T);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+at);a.gain.exponentialRampToValueAtTime(1e-4,t+T);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*2);s.stop(t+T+.02);return T};
export const lamp=(ac,out,t,on)=>{puff(ac,out,t,'bandpass',on?2600:2000,1500,3,.16,.001,.022);puff(ac,out,t+.026,'bandpass',on?3400:1700,1200,4,.09,.001,.018);return .1};
export const paper=(ac,out,t)=>{for(let i=0;i<5;i++)puff(ac,out,t+i*.055+Math.random()*.03,'bandpass',1500+900*Math.random(),3200+1500*Math.random(),.8,.030+.030*Math.random(),.012,.09+.08*Math.random());return .5};
// a curtain that a hand moves, v from 0 to 1
export const cloth=(ac,out,t,v)=>puff(ac,out,t,'bandpass',620+500*v,430,.6,.018+.05*v,.07,.26);
// a drawer: wood on wood, with the small jerks of it; the soft knock when it meets the desk; and what rolls about inside
export const slide=(ac,out,t,v)=>{puff(ac,out,t,'bandpass',v>.9?260:340,v>.9?420:210,1.1,.11*v,.09,.42);for(let i=0;i<5;i++)puff(ac,out,t+.04+i*.055+.02*Math.random(),'bandpass',700+500*Math.random(),480,3,.018*v,.004,.05);return .5};
export const knock=(ac,out,t,v)=>{puff(ac,out,t,'lowpass',240,90,.9,.12+.14*v,.002,.10);puff(ac,out,t,'bandpass',820,520,2.5,.05*v,.001,.035);return .15};
// one small thing meets wood or tin; and something round that runs over the floor of the drawer
export const tick=(ac,out,t,v)=>{puff(ac,out,t,'bandpass',1500+1500*Math.random(),1100,4,.05*v,.001,.03);puff(ac,out,t,'bandpass',620,420,2,.03*v,.001,.03);return .1};
export const roll=(ac,out,t,v)=>{for(let i=0;i<6;i++)puff(ac,out,t+i*.045+.012*Math.random(),'bandpass',420+260*Math.random(),320,2.2,.016*v*(1-i*.13),.012,.05);return .4};
export const rattle=(ac,out,t,v)=>{for(let i=0;i<4;i++)puff(ac,out,t+i*(.028+.03*Math.random()),'bandpass',1700+2100*Math.random(),1300,5,.035*v*(1-i*.2),.001,.022);return .2};
// a spoon in coffee: a soft round swish
export const stir=(ac,out,t)=>puff(ac,out,t,'bandpass',420,760,1.6,.045,.10,.42);
export const key=(ac,out,t)=>puff(ac,out,t,'bandpass',1900+700*Math.random(),1300,2.2,.05,.001,.030);
// thunder: a dull body when it is near, then rolls that get lower and slower; it swells, it never starts hard. v is 1 near and 0 far
// a ship far out: two low tones a little apart, soft at both ends
export const horn=(ac,out,t,n)=>{const T=1.7,f0=[0,92,74,82,104][n]||88,h=ac.createBiquadFilter(),g=ac.createGain();h.type='lowpass';h.frequency.value=330;h.Q.value=.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17,t+.22);g.gain.setValueAtTime(.17,t+T-.35);g.gain.linearRampToValueAtTime(0,t+T);for(const [k,a] of [[1,.6],[1.26,.4]]){const o=ac.createOscillator(),v=ac.createGain();o.type='sawtooth';o.frequency.value=f0*k;v.gain.value=a;o.connect(v).connect(h);o.start(t);o.stop(t+T+.05)}h.connect(g).connect(out);return T+.2};
// the warning of a crane that begins to move, from across the yard: three short tones
export const beep=(ac,out,t)=>{const o=ac.createOscillator(),h=ac.createBiquadFilter(),g=ac.createGain();o.type='square';o.frequency.value=940;h.type='lowpass';h.frequency.value=1500;g.gain.setValueAtTime(0,t);for(let i=0;i<3;i++){const a=t+i*.34;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.022,a+.015);g.gain.setValueAtTime(.022,a+.17);g.gain.linearRampToValueAtTime(0,a+.21)}o.connect(h).connect(g).connect(out);o.start(t);o.stop(t+1);return 1};
// fireworks across the bay: a soft thump that comes late, and the crackle of small sparks
export const thump=(ac,out,t,v)=>{puff(ac,out,t,'lowpass',210,48,.6,.20*v,.014,.55);puff(ac,out,t+.05,'lowpass',90,38,.8,.16*v,.05,1.1);return 1.4},crackle=(ac,out,t,v)=>{for(let i=0;i<16;i++)puff(ac,out,t+.5+i*.07+.07*Math.random(),'bandpass',2600+2200*Math.random(),1500,2.2,.020*v*Math.random(),.002,.03);return 2};
export const boom=(ac,out,t,v)=>{if(v>.6)puff(ac,out,t+.08,'lowpass',520,120,.5,.09*v,.28,1.1);for(let i=0;i<4;i++)puff(ac,out,t+i*(.35+.4*Math.random()),'lowpass',150-22*i+40*v,46,.7,(.30+.22*v)*(1-.18*i),.34+.5*(1-v)+.12*i,2.1+.6*i);return 5.6};
const drop=(ac,out,t,g)=>{const f=2300+2600*Math.random();puff(ac,out,t,'bandpass',f,f*.7,5,g*(.3+.7*Math.random()),.001,.018+.02*Math.random())};
// the beds that run all the time: each a loop of noise through its own filter, with a level that follows the scene
const BEDS={glass:['highpass',2600,.5],ledge:['bandpass',620,.45],far:['lowpass',340,.4],leaves:['bandpass',2100,.45],rail:['bandpass',210,.8],fan:['bandpass',540,1.3],purr:['lowpass',210,.7],town:['lowpass',130,.4]};
export function beds(ac,out){const b=noise(ac,3),B={};ac.nz=b;let i=0;for(const k in BEDS){const [ty,f,Q]=BEDS[k],s=ac.createBufferSource(),h=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=1-.045*i;h.type=ty;h.frequency.value=f;h.Q.value=Q;g.gain.value=0;s.connect(h).connect(g);if(k=='purr'){const am=ac.createGain(),o=ac.createOscillator(),d=ac.createGain();am.gain.value=.5;o.frequency.value=25;d.gain.value=.5;o.connect(d).connect(am.gain);o.start();g.connect(am).connect(out)}else g.connect(out);s.start(0,(i++*.37)%3);B[k]=g}
 let last=ac.currentTime;return e=>{const t=ac.currentTime,to=(k,v,q=.35)=>B[k].gain.setTargetAtTime(v,t,q),r=e.rain;to('glass',.026*r*r+.010*r);to('ledge',.048*r*r+.016*r);to('far',.07*r);to('leaves',.004+.050*e.wind*e.wind+.045*e.gust);to('rail',.10*e.train,.25);to('fan',.055*e.fan,.18);to('purr',.17*e.purr,.2);to('town',.018*(1-.6*r));
  const dt=Math.min(.3,t-last);last=t;let n=dt*(r>.01?2+34*r:e.drip*2.2);while(n>0){if(Math.random()<n)drop(ac,out,t+Math.random()*dt+.01,.020+.030*r);n--}}}
// one level for everything, then a limiter
export const master=ac=>{const g=ac.createGain(),c=ac.createDynamicsCompressor(),o=ac.createGain();g.gain.value=0;c.threshold.value=-20;c.knee.value=8;c.ratio.value=16;c.attack.value=.002;c.release.value=.15;o.gain.value=.62;g.connect(c).connect(o).connect(ac.destination);return g};
// want: what the person chose; the page may keep it. on: sound can really be heard. After a reload with want set, browsers still ask for a gesture:
// then `on` stays false, and the first click or key anywhere (not on the button itself, and not on something marked data-quiet) starts it
export function sound(){let vol=1,mute=false,ac=null,out=null,bed=null,tick=0,want=false,tell=()=>{},off=0,gone=false;
 const level=(v,s)=>{const t=ac.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(v,t+s)};
 const shut=()=>{clearTimeout(off);clearInterval(tick);if(ac){const a=ac;ac=out=bed=null;a.close().catch(()=>{})}};
 const start=()=>{if(gone||mute||!S.live()||typeof AudioContext=='undefined')return;clearTimeout(off);disarm();if(!ac){try{ac=new AudioContext();out=master(ac);bed=beds(ac,out);clearInterval(tick);tick=setInterval(()=>{if(S.on&&S.feed)bed(S.feed())},120)}catch{ac=null;return}}const a=ac;a.resume().then(()=>{if(ac===a&&want&&!document.hidden){level(vol,.12);tell(S.on)}},()=>{})};
 const first=e=>{if(e.isTrusted===false||e.key=='Tab'||e.key=='Escape'||e.target&&e.target.closest&&e.target.closest('[data-quiet]'))return;start()},disarm=()=>{for(const n of ['pointerup','keydown'])removeEventListener(n,first,true)},arm=()=>{disarm();if(want&&!gone)for(const n of ['pointerup','keydown'])addEventListener(n,first,true)};
 const hide=()=>{if(!ac)return;if(document.hidden){out.gain.cancelScheduledValues(0);out.gain.value=0;ac.suspend().catch(()=>{});tell(S.on)}else if(want)start()},leave=()=>{shut();tell(false)},back=e=>{if(e.persisted)arm()};
 document.addEventListener('visibilitychange',hide);addEventListener('pagehide',leave);addEventListener('pageshow',back);arm();
 const S={get on(){return !!ac&&want&&ac.state=='running'},get want(){return want},get made(){return !!ac},
  // only from a click or a key on the button
  set(v){want=!!v;if(want)start();else{disarm();if(ac){level(0,.1);clearTimeout(off);off=setTimeout(shut,180)}tell(false)}},
  get volume(){return vol},set volume(v){vol=Math.max(0,Math.min(1,+v||0));if(S.on)level(vol,.08)},
  // wanted from the start: the first click or key anywhere begins it
  wish(){want=true;arm()},
  change(f){tell=f;f(S.on)},play(f,e,wait=0){if(S.on&&!document.hidden)f(ac,out,ac.currentTime+.004+wait,e)},feed:null,live:()=>true,stop(){shut();tell(false);arm()},
  // while the piece is paused nothing can be heard
  hush(v){mute=v;if(!ac)return;if(v){out.gain.cancelScheduledValues(0);out.gain.value=0;ac.suspend().catch(()=>{});tell(S.on)}else if(want)start()},
  close(){gone=true;disarm();shut();document.removeEventListener('visibilitychange',hide);removeEventListener('pagehide',leave);removeEventListener('pageshow',back)}};return S}
