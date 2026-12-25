// The trees of the estate at the foot of the two blocks: rain trees with wide flat crowns on forked trunks, and palms. They are grown here, nothing is downloaded for them.
// They use the leaf cards, the light and the wind of the big Tembusu. One metre in here is one unit; EST says where they stand
import {hs,cl} from './maths.js';
const GROUND=-6.2,F=460;
// picture x and y of the foot, width of the crown in picture pixels, turn, 1: rain tree, 2: palm. The numbers on the blocks and the monitor stay free
const A=[[186,260,42,.4,1],[167,254,28,2.2,1],[353,258,32,1.3,1],[376,254.5,17,.2,2],[408,261,52,4.4,1],[438,253,27,3.1,1],[391,253,14,1.9,2],[467,262,48,5.3,1]];
export const EST=A.map(([x,y,w,a,k])=>{const d=(1.42-GROUND)*F/(y-178);return{k,at:[.12+(x-328)*d/F,GROUND,2.95-d,w*d/F/(k==1?34:13),a],px:[x,y,w/2,k==1?w*.36:w*1.15]}});
export const SHAPE=[[0,1,1,0],[12.4,17,5,.17],[15.5,6.5,3.5,.07]]; // the crown as a flat ball for the light: middle, radius, half height, leaf in a metre
export function skin(tubes){const w=[],ix=[],M=6;for(const T of tubes){const b0=w.length/10;T.forEach((r,k)=>{const e=T[Math.min(k+1,T.length-1)],s=T[Math.max(k-1,0)];let u=[0,1,2].map(q=>e[q]-s[q]),l=Math.hypot(...u)||1;u=u.map(x=>x/l);let c=Math.abs(u[1])>.8?[0,-u[2],u[1]]:[-u[2],0,u[0]];l=Math.hypot(...c);c=c.map(x=>x/l);const f=[u[1]*c[2]-u[2]*c[1],u[2]*c[0]-u[0]*c[2],u[0]*c[1]-u[1]*c[0]];
  for(let j=0;j<M;j++){const x=Math.cos(j/M*6.2832),y=Math.sin(j/M*6.2832),q=c.map((h,z)=>h*x+f[z]*y);w.push(r[0]+q[0]*r[3],r[1]+q[1]*r[3],r[2]+q[2]*r[3],...q,0,j/M,0,0);if(k){const a=b0+k*M+j,b=b0+k*M+(j+1)%M;ix.push(a,b,a-M,b,b-M,a-M)}}})}return[w,ix]}
const bow=(a,b,c,r0,r1,n=6)=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=[0,1,2].map(k=>a[k]*(1-t)*(1-t)+2*b[k]*t*(1-t)+c[k]*t*t);return[...q,r0+(r1-r0)*t]});
export function grove(){const card=[],rnd=(i,j)=>hs(i,j+300),out={};
 {const T=[bow([0,0,0],[.2,2.5,0],[0,5,0],.85,.62,4)],v=[];
  for(let c=0;c<15;c++){const u=c?Math.sqrt((c+.3)/15):0,an=c*2.39996,R=15*u*(.88+.24*rnd(c,1)),p=[Math.cos(an)*R,16.4-4.6*u*u+1.6*(rnd(c,2)-.5),Math.sin(an)*R],r=3.6+1.5*rnd(c,3)-.7*u;
   if(c<6){T.push(bow([0,4.6,0],[p[0]*.25,8,p[2]*.25],[p[0]*.62,p[1]-3.4,p[2]*.62],.50,.24))}const q=c<6?[p[0]*.62,p[1]-3.4,p[2]*.62]:(()=>{const s=T[1+c%5+1].at(-1);return s.slice(0,3)})();T.push(bow(q,[(q[0]+p[0])/2,q[1]+1.2,(q[2]+p[2])/2],[p[0],p[1]-.6,p[2]],.24,.12,4));
   const n=Math.round(20*r/3.6);for(let i=0;i<n;i++){const y=1-1.25*(i+.5)/n,h=Math.sqrt(1-y*y),a=i*2.39996+c,N=[Math.cos(a)*h,y,Math.sin(a)*h],g=.80+.3*rnd(i,c+9);v.push(p[0]+N[0]*r*g,p[1]+N[1]*r*.66*g,p[2]+N[2]*r*g,...N,2.0+1.1*rnd(i,c+40),rnd(i,c+70),c+1,.25+.5*rnd(i,c+99)+.16*y)}}
  const[w,ix]=skin(T);out.rain={v,w,ix}}
 {const v=[],T=[bow([0,0,0],[1.6,8,0],[.4,15.2,0],.52,.34,7)];
  for(let f=0;f<13;f++){const a=f*2.39996,up=1.05-.085*f,L=6.6-.1*f;for(let i=1;i<8;i++){const t=i/7*L,x=Math.cos(up)*t+.02*t*t,y=Math.sin(up)*t-.115*t*t;v.push(.4+Math.cos(a)*x,15.2+y,Math.sin(a)*x,.2*Math.cos(a),.9,.2*Math.sin(a)+.3,1.75-.10*i,rnd(i,f+200),f+1,.35+.4*rnd(f,220)-.04*i)}}
  const[w,ix]=skin(T);out.palm={v,w,ix}}
 for(const k of ['rain','palm']){const o=out[k];for(let i=0;i<o.v.length;i+=10){const l=Math.hypot(o.v[i+3],o.v[i+4],o.v[i+5]);for(let j=3;j<6;j++)o.v[i+j]/=l}out[k]={v:new Float32Array(o.v),w:new Float32Array(o.w),ix:new Uint16Array(o.ix),n:o.v.length/10}}
 return out}
