// Which part of the room a place shows. The scene uses it, and a page that lays the still under it uses it too, so both stand on the same point. Nothing else is needed for this file
// The usual picture: W x H points, and GX, GY points more on the left and above. Rows and columns below are points of the picture
export const PIC={W:696,H:576,GX:40,GY:64};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// safe: the part of the place that words and a scrim leave free, as [left, top, right, bottom] from 0 to 1. The desk from the monitor to the lamp (columns 216 to 521, rows 176 to 339) goes to its middle;
// where that is too wide, its right end stands at the right edge of the free part, so that lamp, cat and glass keep free and the monitor goes into the dark first.
// The shade of the lamp (from column 418) does not go left of the free part. In a narrow place the arm of the lamp leaves the picture for that
export function frame(width,height,dpr=1,safe=null,{W,H,GX,GY}=PIC,scale=0){const S=typeof safe=='function'?safe(width,height):safe,cw=Math.max(1,Math.round(width*dpr)),ch=Math.max(1,Math.round(height*dpr));
 // whole device pixels per point: about 2 CSS px, finer on a phone. A place without words beside the desk shows it as large as it fits
 let s=Math.max(1,Math.round((scale||(width<560?1:2))*dpr));if(S&&!scale&&S[2]-S[0]>.9)s=Math.max(s,Math.min(Math.floor(cw/300),Math.floor(ch/215)));while(Math.ceil(cw/s)>W-8||Math.ceil(ch/s)>H+GY-4)s++;
 const w=Math.ceil(cw/s),h=Math.ceil(ch/s);let x=338-w/2,y=Math.max(41,390-h);
 if(S){const x0=S[0]*w,x1=S[2]*w,lo=339-S[3]*h,hi=Math.max(lo,176-S[1]*h);x=x1-x0>296?368-(x0+x1)/2:Math.min(521-x1,418-x0);y=cl(y,lo,hi)}
 return{s,d:dpr,cw,ch,w,h,crop:[Math.round(cl(x,4-GX,W-GX-w-4)),Math.round(cl(y,-GY,H-h))]}}
// The place and size of still.webp (640 x 636 points from column 0, row -60) in CSS px, for the same place
export function still(width,height,dpr=1,safe=null){const f=frame(width,height,dpr,safe),k=f.s/f.d;return{left:-f.crop[0]*k,top:(-60-f.crop[1])*k,width:640*k,height:636*k}}
// The darker corners of the live picture, as a CSS background over the still. They follow the size of the place, so still.webp has only a part of them. The strength is measured: tools/still-live.mjs
export const corners='radial-gradient(67% 67% at 50% 55%,#0000 51%,#00000008 60%,#0000001c 75%,#00000038 90%,#0000003d)';
// Two rules for a sign-in page. hero: words at the left, in the middle of the height, up to 496 px from the left, and a footer line 48 px above the bottom:
// the desk stands below the words, and beside them from 990 px. Below 700 px the shade of the lamp stands to the right of the words, which end 480 px from the left. strip: no words over it, the page fades the last quarter
export const hero=(w,h)=>w<990?[w<700?Math.min(480/w,1-84/w):.5,(h/2+(w<600?64:w<770?44:84))/h,1-12/w,(h-(w<600?44:64))/h]:[.5,.06,1-16/w,.5+60/h];
export const strip=(w,h)=>[0,.42,1,h<230?.82:.73];
// Each visit opens at one of these moments: the hour, and whether it rains. A page can choose one, lay the still of that moment under the scene (still-0.webp and so on) and tell the scene its number as the option "opening"
export const openings=[[7.3],[8.6],[15.5],[17.6],[18.8],[19.3],[21.5],[17.2,1]];
