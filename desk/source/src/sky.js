// Clouds, weather, and the stars over Singapore
import {W,F,CX,CY,PI,WX,TYP} from './look.js';
import {cl,ss,fr,hs} from './maths.js';
// ---- the clouds: a small tiling block of noise, and the same density here to know when the sun is covered
const NV=32;let noise3;const setNoise=v=>{noise3=v};
// round billows: the distance to the nearest of some points, in three sizes, that tile
function*makeNoise(){const a=new Uint8Array(NV**3),sets=[[4,.58],[8,.28],[16,.14]].map(([p,g],k)=>{const f=new Float32Array(p**3*3);for(let i=0;i<f.length;i++)f[i]=hs(i*3+k*977,41+k);return[p,g,f]});let i=0;
 for(let z=0;z<NV;z++){if(z&1)yield;for(let y=0;y<NV;y++)for(let x=0;x<NV;x++){let s=0;for(const [p,g,f] of sets){const X=(x+.5)/NV*p,Y=(y+.5)/NV*p,Z=(z+.5)/NV*p,I=X|0,J=Y|0,K=Z|0;let m=9;for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let e=-1;e<2;e++){const o=((((K+c+p)%p)*p+(J+b+p)%p)*p+(I+e+p)%p)*3,u=I+e+f[o]-X,v=J+b+f[o+1]-Y,w=K+c+f[o+2]-Z,q=u*u+v*v+w*w;if(q<m)m=q}s+=(1-Math.min(1,Math.sqrt(m)))*g}a[i++]=cl((s-.18)/.62)*255}}return a}
const n3=(x,y,z)=>{x=fr(x)*NV-.5;y=fr(y)*NV-.5;z=fr(z)*NV-.5;const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,g=(a,b,c)=>noise3[(((k+c)&31)*32+((j+b)&31))*32+((i+a)&31)]/255;let s=0;for(let q=0;q<8;q++){const a=q&1,b=q>>1&1,c=q>>2;s+=g(a,b,c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w)}return s};
const wx=x=>{x=cl(x,0,4);const i=Math.min(3,x|0),f=x-i;return WX[i].map((v,k)=>v+(WX[i+1][k]-v)*f)};
const cloudType=(hr,W)=>{let i=0;while(i<TYP.length-2&&hr>TYP[i+1][0])i++;const a=TYP[i],b=TYP[i+1],f=ss(0,1,(hr-a[0])/(b[0]-a[0])),v=a.map((x,k)=>x+(b[k]-x)*f),deck=ss(.52,.42,W[0])*(1-W[1]),st=W[1];return{H:v[1]+(1.05-v[1])*deck+(2.6-v[1])*st,cov:W[0]+v[2]*(1-deck)*(1-st),an:v[3]*(1-deck)*(1-st),ci:v[4]*(1-deck)*(1-st),w:st*(1-st)*4,st,b:.80-.35*st}};
const puff=n=>Math.min(Math.abs(n-.5)*3.6,1);
function sunThrough(px,ct,ty,dr=ct){const dx=(px[0]-CX)/F,dy=(CY-px[1])/F;if(dy<.02)return 1;const s0=Math.max(8.6-4*ty.st,ty.b/dy),s1=Math.min(34,Math.min(ty.b+ty.H*1.35,4.6)/dy),cv=ty.cov+.03*Math.sin(ct*.11);if(s1<=s0)return 1;let T=1;const N=16,k=Math.pow(s1/s0,1/N);let s=s0*Math.sqrt(k);for(let i=0;i<N&&T>.02;i++,s*=k){const w=[dx*s+dr*.055,dy*s,-s-dr*.012],y=(w[1]-ty.b)/ty.H;const c=Math.min(1.15,(n3(w[0]*.043,.5+ct*.0007,w[2]*.040)*.50+n3(w[0]*.115+.3,.2,w[2]*.10)*.50-cv)*4.6+ty.w*dx*2.2)-(1-ty.st)*1.6*ss(11.5,8.5,s),e=c-y*(.50+.62*y);if(e<-.62)continue;const r=cl((e+(puff(n3(w[0]*.20,w[1]*.25-ct*.006,w[2]*.20))-.42)*.62*ss(0,.10,y))*11)*ss(0,.05,y);T*=Math.exp(-r*s*(k-1)*5.5)}return T}

// ---- the real sky over Singapore, looking south. Table from bake/stars: stars.js
// the visitor's own date with the hour of the scene; the date turns at noon, when nobody sees it
const skyTime=(hr,date)=>{const d=new Date(date??Date.now());return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())+((hr<12?hr+24:hr)-8)*36e5};
const sidereal=t=>fr((280.46061837+360.98564736629*(t/864e5+2440587.5-2451545)+103.85)/360)*2*PI,moonAge=t=>fr((t/864e5+2440587.5-2451550.1)/29.530588853);
export {NV,noise3,setNoise,makeNoise,wx,cloudType,sunThrough,skyTime,sidereal,moonAge};
