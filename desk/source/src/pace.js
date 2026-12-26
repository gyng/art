// How fast the scene runs on a machine. It hears how long each picture took to come, and says how long to wait for the next, and when to stop
// It keeps no clock of its own: every call brings the time, in seconds. So a test can run through hours at once
// A view that turns has 60 pictures a second, or as many as a person chooses (cap; Infinity: each step of the screen). Anything else has 30. A screen shows pictures only at its own steps, so the rate is the nearest that comes evenly, and never under 30
// Down: when more than one picture in four comes late, twice in a row over a second and a half each. One late picture changes nothing. From a rate over 60 it goes to 60, from there to 30. The chosen rate is tried again after 15 seconds, and each time that fails the wait doubles, up to five minutes. When it has held for a minute the wait is short again
// From 30 to the still: when 30 do not come for four seconds, too few or too uneven. Then a trial after 5, 15, 45, 120 and each 300 seconds: 60 pictures of the same moment, so nobody sees them. Not fewer: a browser may let some wait in line, and then the first look good on any chip. Only when they come in time does the scene go on
const WAIT=[5,15,45,120,300],HOLE=1,LATE=1/30+.01,SLOW=.0375,mid=l=>l.slice().sort((a,b)=>a-b)[l.length>>1];
export function pacer(cap=60){
 let step=1/60,steps=[],at=0,tries=0,next=0,endAt=-1e9,runAt=-1e9,bad=0,holes=0,half=-1e9,low=0,wait=15,fails=0,held=0,was=false;
 // the pictures of a view that turns are counted apart from the others: how many, how many late, and how long they took
 const none=()=>({n:0,late:0,T:0,max:0}),s={stopped:false,trial:false,get next(){return next},get level(){return s.stopped?3:at<half?low:0},get cap(){return cap},set cap(v){if(v===cap)return;cap=v;half=-1e9;low=0;wait=15;held=0;clear()}};let turn=none(),rest=none();
 const clear=()=>{turn=none();rest=none();holes=fails=bad=0;was=false},count=(w,dt,late)=>{w.n++;w.T+=dt;w.max=Math.max(w.max,dt);if(dt>late)w.late++;return w.T>=1.5&&w.n>=3},often=w=>w.late>w.n/4;
 const stop=now=>{s.stopped=true;s.trial=false;next=now+WAIT[Math.min(tries++,4)];endAt=now;clear()};
 // the steps of the screen, from one to the next. Work makes them longer, so a longer one is believed only when it is quite even, and not over a 40th
 s.screen=dt=>{if(!(dt>.003&&dt<HOLE))return;steps.push(dt);if(steps.length<31)return;const l=steps.sort((a,b)=>a-b),m=l[15];steps=[];if(m<step||m<=.0255&&l[27]-l[3]<.002)step=m};
 // how many steps of the screen to one picture, at rest and while the view turns
 const near=v=>Math.max(1,Math.round(1/v/step)),k30=()=>Math.max(1,Math.floor(.0345/step)),kT=()=>{const n=at<half?low:0;return n>1?k30():Math.min(k30(),n?near(60):near(cap))};
 // the least time from one picture to the next. A little less than it should be, so that a step that comes early is taken. Not much less: under load the steps come at odd times, and one in between would do
 s.gap=moving=>(moving?kT():k30())*step-Math.min(.004,step/2);
 // the time from one picture to the next, the time now, and whether the view turns. Says whether the scene stops or goes on
 s.took=(dt,now,moving=false)=>{at=now;if(s.stopped&&!s.trial)return false;if(dt>=HOLE){if(++holes<3)return false}else holes=0;
  if(s.trial){const l=s.trial;l.push(dt);const T=l.reduce((a,b)=>a+b);if(l.length<4||T<1)return false;if(mid(l)>LATE){stop(now);return true}if(l.length<60)return false;if((T-Math.max(...l))/(l.length-1)>SLOW){stop(now);return true}s.stopped=s.trial=false;runAt=now;clear();return true}
  const first=moving!=was;was=moving;if(first)return false;
  if(moving&&kT()<k30()){if(!count(turn,dt,kT()*step+Math.max(step/2,Math.min(.006,step*.9))))return false;const w=turn;turn=none();
   if(!often(w)){fails=0;if(now>=half)held+=w.T;if(held>60)wait=15;return false}held=0;if(++fails<2)return false;fails=0;low=now>=half&&near(60)>near(cap)?1:2;half=now+wait;wait=Math.min(300,wait*2);rest=none();return false}
  if(!count(rest,dt,LATE))return false;const w=rest;rest=none();if(often(w)||(w.T-w.max)/(w.n-1)>SLOW/* without its longest: one gap says nothing */){bad+=w.T;if(bad<4)return false;stop(now);return true}
  bad=0;if(now-runAt>60)tries=0;return false};
 // a trial: when its time has come, or at once when somebody asks for it. But never one right after the other
 s.begin=(now,asked)=>{if(!s.stopped||s.trial||now<(asked?endAt+2:next))return false;s.trial=[];return true};
 // the page went away in the middle of it
 s.drop=now=>{if(s.trial){s.trial=false;next=now}clear()};s.away=()=>{clear();steps=[]};return s}
