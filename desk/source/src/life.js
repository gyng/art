// What lives outside: mynahs by day, a bat at dusk, somebody in a corridor of the block, and after rain the drops that still fall from the tree and glitter in it.
// One thing at a time and with long pauses. put(x, y, width, height, depth, colour) draws a small box; x and y are picture pixels. Depth 0: outside the window, -2: only on the tree
import {cl,fr,ss,hs,mul,dot} from './maths.js';
const slot=(a,len,k)=>{const n=Math.floor(a/len);return[(a/len-n)*len,hs(n,k),hs(n,k+1),hs(n,k+2)]};
function life(a,L,par,put){const lu=.10+.5*dot(L.sky[2],[.3,.5,.2]),dry=1-ss(.03,.2,L.rain),calm=dry*(1-L.storm);
 // two or three mynahs cross with quick wings and short glides; the white patch shows when a wing goes up
 if(calm>.5&&L.night<.35){const[s,r,r2,r3]=slot(a,23,41);if(r<.62)for(let i=0;i<2+(r3>.5);i++){const t=s-i*.55-.4*r3,dir=r2<.5?1:-1,x=(dir>0?215:500)+dir*(t*40+i*3),y=128-26*r3+t*(r2-.62)*7+7*Math.sin(t*1.9+i*2)+i*5;if(t<0||x<200||x>505)continue;
   const beat=fr(t*2.1+i*.37)<.62?Math.sin(t*44+i*2):.25,up=beat>.45?-1:beat<-.45?1:0,d=[.016*lu,.012*lu,.022*lu],w=mul([.55,.52,.50],lu);put(x,y,3,1,0,d);put(x+(dir>0?3:-1),y,1,1,0,mul([.5,.24,.03],lu));if(up){put(x+1,y+up,1,1,0,up<0?w:d);put(x+1,y+up*2,1,1,0,d)}}}
 // one bat, dark against the last light: two wings that fold, and sudden turns
 if(calm>.5&&L.night>.25&&L.night<.97){const[s,r,r2]=slot(a,9,57);if(r<.6&&s<6.5){const x=470-s*36+13*Math.sin(s*2.7+r2*9)+6*Math.sin(s*6.1),y=92+30*r2+15*Math.sin(s*1.7+r*7)+6*Math.sin(s*5.3+1),f=Math.sin(s*26)>0,d=[.010,.006,.016];put(x,y,2,1,0,d);put(x-2,y+(f?-1:1),2,1,0,d);put(x+2,y+(f?-1:1),2,1,0,d)}}
 // somebody walks along a corridor, stops, and goes on
 {const[s,r,r2,r3]=slot(a,37,73);if(r<.7){const k=1+Math.floor(r2*3),go=s<7?s:s<11?7:s-4,x0=362+(r3>.5?84:0),x=x0+(r3>.5?-1:1)*go*5.2;if(x>361&&x<449){const y=215+7*k,l=.10+.55*lu*(1-L.night)+.34*L.night,c=[[.62,.20,.16],[.20,.40,.55],[.75,.62,.36]][Math.floor(hs(Math.floor(a/37),9)*3)],p=-Math.round(par*.4);put(x+p,y,1,1,0,mul([.30,.17,.11],l));put(x+p,y+1,1,2,0,mul(c,l))}}}
 // after rain
 const w=L.after;if(w>.08){const g=dot(L.sc,[.4,.4,.2])*(1-L.night)*(1-.6*L.cov)+.10*lu;for(let i=0;i<16;i++){const T=.5+.5*hs(i,3),n=Math.floor(a/T+i*.37),u=fr(a/T+i*.37);if(hs(n,i+90)>w*.9)continue;put(136+Math.pow(hs(n,i*2+5),1.3)*92,52+hs(n,i*2+6)*118,1,1,-2,mul([1.5,1.25,.85],Math.sin(u*Math.PI)*(.25+g*1.5)))}
  for(let i=0;i<5;i++){const T=1.7+1.6*hs(i,8),n=Math.floor(a/T+i*.29),t=fr(a/T+i*.29)*T;if(hs(n,i+30)>w)continue;const x=140+hs(n,i+31)*88,y=112+hs(n,i+32)*56+280*t*t;if(t<.05||y>262)continue;put(x,y,1,1+Math.min(3,Math.round(9*t)),0,mul([.60,.66,.72],.25*lu+.25*g+.03))}}}
export {life};
