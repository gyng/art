// The hour outside. The scene has its own time: 31.25 units are a day, slow at sunrise and sunset. Here a real hour and date become scene time and back
import {HX,HY} from './look.js';
const DAY=864e5,L=31.25,fr=x=>x-Math.floor(x);
const at=h=>{let q=(h-7+48)%24;if(q>23.58)q-=24;let i=0;while(i<5&&q>HY[i+1])i++;return fr((HX[i]+(q-HY[i])/(HY[i+1]-HY[i])*(HX[i+1]-HX[i]))/24-.52)*L},T0=at(0);
export const MODES=['cycle','hold','singapore','local'];
export const isMode=v=>MODES.includes(v)||typeof v=='number'&&v>=0&&v<24;
// the wall clock as if it were UTC, in whole minutes: a step of the light once a minute is not seen, and it lets the light rest in between
export const wall=m=>{const n=Date.now();return Math.floor((m=='local'?n-new Date(n).getTimezoneOffset()*6e4:n+288e5)/6e4)*6e4};
// scene time of that moment; day is the date that stands at scene time T0
export const sceneAt=(w,day)=>T0+fr((at(w%DAY/36e5)-T0)/L)*L+(Math.floor(w/DAY)-day)*L;
// scene time of an hour, the one nearest to t
export const nearest=(h,t)=>{const x=at(h);return x+Math.round((t-x)/L)*L};
// the date that makes the moment w lie nearest to t
export const dayFor=(w,t)=>{const x=sceneAt(w,Math.floor(w/DAY));return Math.floor(w/DAY)-Math.round((t-x)/L)};
// the moment in Singapore for a scene time and its hour, for the stars and the moon
export const moment=(t,h,day)=>(day+Math.round((t-T0)/L-h/24))*DAY+(h-8)*36e5;
