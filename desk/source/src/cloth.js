// The two curtains: each is a sheet of 20 points along the rail and 7 down. No page and no GPU in here.
// The top row are the rings: the hand or a tap moves the first one, and the pleats push and pull the others along the rail, one after another.
// Every other row hangs from the row above it (tension = weight below it, the hem is heavy), is coupled to its neighbours by the pleats, and moves through air that has drag and wind.
// Points close together mean deep folds. The shader reads only the table T: for a place across the cloth its place in the material, how dense the folds are there, and how far the cloth stands into the room.
import {cl,vn} from './maths.js';
export const OPEN=[-1.0,1.02],MEET=-.024,NS=64,NY=7; // MEET: the right one lies over the left one by five centimetres
const NX=20,WALL=[-1.5,1.54],TOP=2.42,DY=1.97/(NY-1),H=1/120;
const PULL=[95,14.2],RAIL=[5200,17],PLEAT=[900,5],DRAG=4.9,HEM=3,WIDE=.112; // run after a tap; rings; pleats further down; air; weight of the hem in rows; widest gap between two points
const TEN=Float32Array.from({length:NY+1},(_,j)=>j<1||j>=NY?0:9.8*(NY-1-j+HEM)/DY); // tension over DY in the piece above row j, for mass 1
export function drapes(){const N=NX*NY,D={s:OPEN.map(x=>({x,v:0,to:null,hold:null,q:new Float32Array(N),p:new Float32Array(N),z:new Float32Array(N),w:new Float32Array(N)})),T:new Float32Array(NS*NY*2*4),edge:new Float32Array(6),ev:[],awake:false,rev:0};
 let shutting=false,rest=0,still=0,clock=0;const hand={x:0,y:0,v:0};
 const lay=()=>{D.s.forEach((c,i)=>{for(let j=0;j<NY;j++)for(let k=0;k<NX;k++){const n=j*NX+k;c.q[n]=WALL[i]+(c.x-WALL[i])*k/(NX-1);c.p[n]=c.z[n]=c.w[n]=0}});table()};
 // how much of the window each side covers beyond its place at the wall, 0..1
 D.cover=()=>D.s.map((c,i)=>cl(Math.abs(c.x-OPEN[i])/Math.abs(OPEN[i])));D.shut=()=>D.s[1].x-D.s[0].x<.05;
 // is the point x,y in the plane of the cloth behind it? 0: left, 1: right, -1: none. The same curve as clEd in the shader
 const lead=(i,y)=>{const v=cl(1-(y-.45)/1.97),e=D.edge;return e[i]+e[i+2]*v+e[i+4]*v*v};D.at=(x,y)=>x<lead(0,y)?0:x>lead(1,y)?1:-1;
 D.wake=()=>{D.awake=true;still=0};
 // a tap: both sides run by themselves. A second tap on the way turns them round, from where they are and with the speed they have
 D.pull=()=>{const k=D.cover(),runs=D.s.some(c=>c.to!==null);shutting=runs?!shutting:k[0]+k[1]<=1;D.s.forEach((c,i)=>{c.to=shutting?(i?MEET:-MEET):OPEN[i];c.hold=null});D.wake();return shutting};
 D.place=(l,r)=>{D.s[0].x=OPEN[0]*(1-l)-MEET*l;D.s[1].x=OPEN[1]*(1-r)+MEET*r;for(const c of D.s){c.to=c.hold=null;c.v=0}lay();D.awake=false};
 D.jump=()=>{for(const c of D.s){if(c.to!==null)c.x=c.to;c.to=null;c.v=0}lay();D.awake=false};
 D.move=i=>{const c=D.s[i];c.x=cl(c.hold,i?MEET:OPEN[0],i?OPEN[1]:-MEET);c.hold=null;c.v=0;lay();D.awake=false}; // without motion
 D.grab=(i,x)=>{D.s[i].to=null;D.s[i].hold=x;D.wake()};D.drop=i=>{D.s[i].hold=null};
 // the pointer brushes the cloth: place and speed in metres
 D.brush=(x,y,v)=>{hand.x=x;hand.y=y;hand.v=cl(v,-3,3);if(Math.abs(v)>.15)D.wake()};
 function step(wind){clock+=H;const hv=hand.v;hand.v*=.90;for(let i=0;i<2;i++){const c=D.s[i],{q,p,z,w}=c;
   if(c.hold===null){if(c.to!==null){c.v+=((c.to-c.x)*PULL[0]-c.v*PULL[1])*H;c.x+=c.v*H;if(Math.abs(c.to-c.x)<.0015&&Math.abs(c.v)<.02){c.x=c.to;c.v=0;c.to=null}}else if(c.v){c.v*=Math.exp(-H*2.6);if(Math.abs(c.v)<.004)c.v=0;c.x+=c.v*H}
    const give=c.to===null?0:.07,lo=(i?MEET:OPEN[0])-give,hi=(i?OPEN[1]:-MEET)+give;if(c.x<lo||c.x>hi){c.x=cl(c.x,lo,hi);if(Math.abs(c.v)>.25)D.ev.push(Math.abs(c.v));c.v*=-.32}}
   const dir=i?-1:1,gap=(c.x-WALL[i])/(NX-1);q[NX-1]=c.x;p[NX-1]=c.v;q[0]=WALL[i];
   for(let k=1;k<NX-1;k++)p[k]+=((q[k+1]-2*q[k]+q[k-1])*RAIL[0]-(p[k]-(p[k-1]+p[k+1])*.35)*RAIL[1])*H;for(let k=1;k<NX-1;k++)q[k]+=p[k]*H;
   for(let j=1;j<NY;j++){const a=TEN[j],b=TEN[j+1],m=j==NY-1?1/HEM:1,yy=TOP-j*DY,o=j*NX;for(let k=0;k<NX;k++){const n=o+k,l=k?n-1:n,r=k<NX-1?n+1:n;
      let fx=(q[n-NX]-q[n])*a,fz=(z[n-NX]-z[n])*a;if(j<NY-1){fx+=(q[n+NX]-q[n])*b;fz+=(z[n+NX]-z[n])*b}
      fx=fx*m+PLEAT[0]*(k==0?0:k<NX-1?q[r]-2*q[n]+q[l]:q[l]+gap-q[n]);fz=fz*m+PLEAT[0]*.35*(z[r]-2*z[n]+z[l]);
      if(wind)fz+=wind*(5+8*vn(q[n]*1.7+clock*1.3+i*9,yy+clock*.8));fz+=.9*Math.abs(p[n]);
      if(hv){const dx=q[n]-hand.x,dy=yy-hand.y,g=Math.exp(-(dx*dx+dy*dy)*22);if(g>.02){fx+=hv*g*16;fz-=Math.abs(hv)*g*5}}
      if(k)p[n]+=(fx-DRAG*p[n]-PLEAT[1]*(p[n]-(p[l]+p[r])*.5))*H;w[n]+=(fz-(DRAG+1.4)*w[n])*H}
     for(let k=0;k<NX;k++){const n=o+k;if(k)q[n]+=p[n]*H;z[n]+=w[n]*H;const hi=yy<.80?.05:.30;if(z[n]<-.07){z[n]=-.07;w[n]*=-.2}else if(z[n]>hi){z[n]=hi;w[n]*=-.2}}
     // cloth does not stretch, and the pleats have a thickness: three rounds from the wall to the free edge
     for(let t=0;t<3;t++)for(let k=1;k<NX;k++){const n=o+k,d=(q[n]-q[n-1])*dir,e=d>WIDE?d-WIDE:d<.006?d-.006:0;if(e){const s=e*dir*(k>1?.5:1);q[n]-=s;p[n]-=s*18;if(k>1){q[n-1]+=s;p[n-1]+=s*18}}}}}}
 // rows of points to a table that the shader can read across the width of the cloth: place in the material, density of the folds, distance, its slope
 function table(){const T=D.T,E=D.edge;for(let i=0;i<2;i++){const{q,z}=D.s[i],x0=WALL[i],dir=i?-1:1;const e0=q[NX-1],e1=q[(NY>>1)*NX+NX-1],e2=q[N-1];E[i]=e0;E[i+4]=2*(e2-e0)-4*(e1-e0);E[i+2]=e2-e0-E[i+4];
   for(let j=0;j<NY;j++){const o=j*NX,W=Math.max(.05,(q[o+NX-1]-x0)*dir);let k=0;for(let s=0;s<NS;s++){const X=s/(NS-1)*W;while(k<NX-2&&(q[o+k+1]-x0)*dir<X)k++;const a=(q[o+k]-x0)*dir,b=(q[o+k+1]-x0)*dir,g=Math.max(b-a,.002),f=cl((X-a)/g),l=k?a-(q[o+k-1]-x0)*dir:g,r=k<NX-2?(q[o+k+2]-x0)*dir-b:g,d0=(l+g)*.5,d1=(g+r)*.5,t=((i*NY+j)*NS+s)*4;
     T[t]=(k+f)/(NX-1);T[t+1]=cl(W/(NX-1)/Math.max(.004,d0+(d1-d0)*f),.4,3);T[t+2]=z[o+k]+(z[o+k+1]-z[o+k])*f;T[t+3]=(z[o+k+1]-z[o+k])/Math.max(g,.02)*dir}}}D.rev++}
 D.step=(dt,wind)=>{wind=Math.abs(wind)<.03?0:wind;if(wind)D.wake();if(!D.awake)return;for(let i=0;i<2;i++){const c=D.s[i];if(c.hold===null||dt<=0)continue;const x=cl(c.hold,i?MEET:OPEN[0],i?OPEN[1]:-MEET);c.v+=((x-c.x)/dt-c.v)*(1-Math.exp(-dt*45));c.x=x} // in the hand: no delay
  rest=Math.min(rest+dt,.1);while(rest>=H){step(wind);rest-=H}
  let m=Math.abs(D.s[0].v)+Math.abs(D.s[1].v);for(const c of D.s){if(c.hold!==null||c.to!==null)m=1;for(let n=0;n<N;n+=3)m=Math.max(m,Math.abs(c.p[n]),Math.abs(c.w[n]))}still=m<.006?still+dt:0;
  if(still>.25){D.awake=false;lay()}else table()};
 D.calm=()=>!D.awake;lay();return D}
