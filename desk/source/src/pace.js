// How much a machine can do. It hears how long each picture took and says how much to draw: level 0 everything, 3 the least, and stopped when even that is too slow.
// It keeps no clock of its own: every call brings the time, in seconds. So a test can run through hours at once
// Down: when the middle picture of a second or two comes too late. One long gap is no slow machine: something else held the page, or the tab was away. Three of them in a row are
// Up again: one level after some fast seconds. A fall within a minute after a rise doubles that wait, up to five minutes
// Stopped: after 4 slow seconds at the least level. Then a trial after 5, 15 and 45 seconds, and then each minute: a few pictures of the same moment, so nobody sees them. Only when they are fast does the scene go on
const LATE=[.045,.045,.0675,.0675],WAIT=[5,15,45,60],HOLE=1;
export function pacer(){
 let win=[],T=0,holes=0,bad=0,good=0,rise=6,roseAt=0,held=true,runAt=-1e9,tries=0,next=0,endAt=-1e9;const s={level:0,stopped:false,trial:false,get next(){return next}};
 const clear=()=>{win=[];T=0;holes=0},mid=()=>win.slice().sort((a,b)=>a-b)[win.length>>1];
 const stop=now=>{s.stopped=true;s.trial=false;next=now+WAIT[Math.min(tries++,3)];endAt=now;clear();bad=good=0};
 // the time from one picture to the next, and the time now. Says whether something has changed
 s.took=(dt,now)=>{if(s.stopped&&!s.trial)return false;if(dt>=HOLE){if(++holes<3)return false}else holes=0;win.push(dt);T+=dt;const m=()=>mid();
  if(s.trial){if(win.length<4||T<1&&win.length<12)return false;const fast=m()<=LATE[3];if(!fast){stop(now);return true}if(T<1&&win.length<20)return false;s.stopped=s.trial=false;s.level=3;runAt=now;clear();return true}
  if(win.length<45&&(T<1.5||win.length<3))return false;const md=m(),t=T;clear();
  if(md>LATE[s.level]){good=0;if(s.level==3){bad+=t;if(bad<4)return false;stop(now);return true}if(!held)rise=Math.min(300,rise*2);held=true;s.level=md>.12?3:s.level+1;return true}
  bad=0;good+=t;if(!held&&now-roseAt>60){held=true;rise=6}if(now-runAt>60)tries=0;if(s.level&&good>=rise){s.level--;roseAt=now;held=false;good=0;return true}return false};
 // a trial: when its time has come, or at once when somebody asks for it. But never one right after the other
 s.begin=(now,asked)=>{if(!s.stopped||s.trial||now<(asked?endAt+2:next))return false;s.trial=true;clear();return true};
 // the page went away in the middle of it
 s.drop=now=>{if(s.trial){s.trial=false;next=now;clear()}};s.away=clear;return s}
