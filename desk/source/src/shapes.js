// Meshes that only throw shadows, and the two shapes that move: the lamp and the tail of the cat
import {PI,PLACE} from './look.js';
import {cl,ss,mul,add,sub,dot,cross,nrm,hs,roty} from './maths.js';
// ---- simple copies of the shapes in bake/room.h: they only throw shadows
function shapes(){const v=[],tri=(a,b,c)=>v.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 const box=(c,h,f=p=>p)=>{const p=[];for(let i=0;i<8;i++)p.push(f(add(c,[i&1?h[0]:-h[0],i&2?h[1]:-h[1],i&4?h[2]:-h[2]])));for(const q of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(...q.map(i=>p[i]))};
 const ell=(c,r,f=p=>p)=>{const P=(i,j)=>{const a=i/12*2*PI,b=j/8*PI;return f([c[0]+r[0]*Math.sin(b)*Math.cos(a),c[1]+r[1]*Math.cos(b),c[2]+r[2]*Math.sin(b)*Math.sin(a)])};for(let i=0;i<12;i++)for(let j=0;j<8;j++)quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1))};
 const lathe=(o,pr,n=18)=>{const P=(i,k)=>{const a=i/n*2*PI;return[o[0]+pr[k][0]*Math.cos(a),o[1]+pr[k][1],o[2]+pr[k][0]*Math.sin(a)]};for(let i=0;i<n;i++)for(let k=0;k+1<pr.length;k++)quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1))};
 const tube=(ps,r,n=6)=>{for(let k=0;k+1<ps.length;k++){const d=nrm(sub(ps[k+1],ps[k])),u=nrm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u),P=(p,i)=>add(add(p,u,r*Math.cos(i/n*2*PI)),w,r*Math.sin(i/n*2*PI));for(let i=0;i<n;i++)quad(P(ps[k],i),P(ps[k],i+1),P(ps[k+1],i+1),P(ps[k+1],i))}};
 // wall around the opening, frame, mullion, transom, sill
 box([-2.4,1.3,-.12],[1.25,1.6,.115]);box([2.4,1.3,-.12],[1.25,1.6,.115]);box([0,3,-.12],[2,.70,.115]);box([0,.2,-.12],[2,.57,.115]);
 box([-1.125,1.55,-.13],[.028,.75,.036]);box([1.125,1.55,-.13],[.028,.75,.036]);box([0,2.273,-.13],[1.15,.028,.036]);box([0,.827,-.13],[1.15,.027,.036]);box([-.33,1.55,-.13],[.0255,.74,.032]);box([.39,1.91,-.13],[.725,.0175,.025]);box([0,.781,-.03],[1.23,.017,.088]);
 box([.02,.7165,.545],[1.157,.0215,.392]);
 const mon=p=>add(roty(p,.13),[-.16,1.02,.40]);box([0,0,-.013],[.316,.188,.011],mon);box([0,-.01,-.040],[.196,.106,.026],mon);box([0,-.155,-.056],[.030,.125,.0085],mon);{const m=mon([0,0,-.03]);lathe([0,0,0],[[0,.0],[1,.0],[.97,.008],[.3,.014],[0,.014]].map(q=>q));for(let i=v.length-18*4*18;i<v.length;i+=3){const q=add(roty([v[i]*.130,v[i+1],v[i+2]*.090],.13),[m[0],.739,m[2]]);v[i]=q[0];v[i+1]=q[1];v[i+2]=q[2]}}
 box([0,.010,0],[.22,.009,.067],p=>add(roty(p,PLACE.kb[2]),[PLACE.kb[0],.742,PLACE.kb[1]]));if(PLACE.mouse)ell([PLACE.mouse[0],.744,PLACE.mouse[1]],[.029,.030,.050]);
 // the photo beside it
 box([0,.0625,0],[.046,.061,.004],p=>add(roty([p[0],p[1]*Math.cos(.17)+p[2]*Math.sin(.17),p[2]*Math.cos(.17)-p[1]*Math.sin(.17)],.20),[-.700,.7405,.405]));
 // the desk calendar, two leaves that lean on each other
 for(const s of [-.19,.19])box([0,-.0453,0],[.0605,.0433,.0008],p=>[p[0]-.562,.8340+p[1]*Math.cos(s)-p[2]*Math.sin(s),.42+p[1]*Math.sin(s)+p[2]*Math.cos(s)]);
 box([0,0,0],[.050,.0105,.034],p=>add(roty(p,PLACE.tissue[2]),[PLACE.tissue[0],.752,PLACE.tissue[1]]));
 for(const [c,h,a] of [[[-.90,.762,.44],[.123,.0205,.086],.10],[[-.905,.800,.44],[.113,.0155,.080],-.07],[[-.90,.829,.435],[.103,.012,.076],.16]])box([0,0,0],h,p=>add(roty(p,a),c));
 lathe([-.90,.8425,.43],[[0,0],[.039,0],[.051,.074],[.055,.076],[.055,.091],[.047,.091],[.045,.07],[0,.07]]);
 {const o=[-.90,.9175,.43];
  for(let i=0;i<8;i++){const a=i*2.39996+.5,L=.10+.05*hs(i,3),up=1-.07*i,dir=[Math.cos(a),0,Math.sin(a)*.8],side=nrm(cross([0,1,0],dir)),v0=[dir[0]*Math.cos(up),Math.sin(up),dir[2]*Math.cos(up)],E=(v,x)=>{const t=v*L,W_=.0155*Math.sqrt(cl(1-v**5))*(.55+.45*ss(0,.3,v));return add(add(add(add(o,dir,.006+t*t*2.2),v0,t),[0,1,0],-4.2*t*t),side,x*W_)};for(let q=0;q<7;q++)quad(E(q/7,-1),E(q/7,1),E((q+1)/7,1),E((q+1)/7,-1))}
  for(const s of [0,1]){const d=s?[-.115,.27,.02]:[.150,.335,.045],st=t=>add(o,[d[0]*t*t*1.15,d[1]*(1.55*t-.55*t**3),d[2]*t]);tube(Array.from({length:11},(_,i)=>st(i/10)),.003,4);for(let f=0;f<(s?5:7);f++){const c=add(st(1-f*.092),[(f&1?1:-1)*.017,-.004,.010+.004*(f&1)]),R=.0225*(f?1:.72),n=nrm([(f&1?.35:-.35)+.2,.1,1]),X=nrm(cross([0,1,0],n)),Y=cross(n,X);for(let q=0;q<5;q++){const an=PI/2+q*1.25664,e=add(mul(X,Math.cos(an)),Y,Math.sin(an)),g=add(mul(X,-Math.sin(an)),Y,Math.cos(an)),w=(q==1||q==4?.62:.40)*R;quad(c,add(add(c,e,R*.55),g,w),add(c,e,R),add(add(c,e,R*.55),g,-w))}}}}
 box([0,-.001,0],[.114,.0100,.076],p=>add(roty(p,PLACE.note[2]),[PLACE.note[0],.7525,PLACE.note[1]]));
 // the cat, a little thinner than the real one
 {const k=1.16,o=[.50,.74,.50],T=p=>add(o,p,k),e=(c,r)=>ell(c,r.map(v=>v-.0035),T),t=(a,b,r)=>tube([a,b].map(T),(r-.0025)*k);
  e([.008,.062,-.008],[.106,.071,.080]);e([.064,.063,-.004],[.080,.067,.077]);e([.104,.068,0],[.084,.083,.087]);e([.150,.047,.002],[.066,.056,.074]);e([-.052,.062,.042],[.052,.058,.045]);e([-.100,.048,.066],[.042,.042,.037]);e([.112,.052,.062],[.066,.047,.038]);t([-.030,.074,.004],[-.104,.082,.056],.040);
  const HD=p=>{let [x,y,z]=p.map(v=>v*1.22),c=Math.cos(-.16),s=Math.sin(-.16);[y,z]=[c*y-s*z,s*y+c*z];c=Math.cos(.055);s=Math.sin(.055);[x,y]=[c*x-s*y,s*x+c*y];c=Math.cos(.08);s=Math.sin(.08);[x,z]=[c*x+s*z,-s*x+c*z];return T([x-.124,y+.089,z+.104])};
  ell([0,0,0],[.051,.0415,.042],HD);for(const q of [-1,1])ell([q*.031,-.015,.012],[.025,.019,.021],HD);ell([0,-.018,.042],[.017,.010,.010],HD);for(const q of [-1,1]){const b=[q*.031,.022,-.006],tp=HD([q*.045,.070,-.006]),r=[[-.021,0,-.006],[0,0,-.012],[.021,0,-.006],[0,0,.004]].map(d=>HD(add(b,d)));for(let i=0;i<4;i++)tri(r[i],r[(i+1)%4],tp)}
  t([-.084,.026,.090],[-.164,.0170,.150],.0155);t([-.026,.030,.088],[-.100,.0188,.163],.0185);t([.130,.018,.104],[.044,.0165,.122],.0165);const tl=[[.180,.044,-.030],[.217,.030,.015],[.222,.022,.07],[.190,.019,.125],[.125,.018,.158],[.050,.018,.170],[-.015,.018,.172]];tube(tl.map(T),.0165*k)}
 lathe([1.0,.7385,.29],[[0,.001],[.0925,.001],[.090,.011],[.055,.020],[.015,.025],[.008,.03],[.008,.12],[0,.12]]);
 // chair
 {const f=p=>add(roty(p,.42),[-.17,0,1.36]),hoop=(w,top)=>{const yc=top-w*.92,P=(x,y)=>f([x,y,.155+.2*(y-.43)]);return[P(-w,.43),...Array.from({length:9},(_,i)=>{const a=PI*(1-i/8);return P(w*Math.cos(a),yc+w*.92*Math.sin(a))}),P(w,.43)]};
  lathe(f([0,0,0]),[[0,.42],[.197,.42],[.197,.44],[.15,.465],[0,.468]]);tube(hoop(.182,.905),.012,5);tube(hoop(.1,.8),.0065,5)}
 return new Float32Array(v)}

// ---- the lamp follows the aim. a: -1..1
// An anglepoise. Kinds: 0 the bars of the arms (their "normal" is their direction: a highlight runs along a thin bar), .2 joints, foot and post, .3 springs, .4 cable, 1 shade, 1.4 its neck, 2 bulb
function lampPose(a,b=0){const h=[.68+.08*a,1.28+.03*b,.58],t=[.38+.5*a,.74,.72+.16*b];return{h,d:nrm(sub(t,h))}}

// Keep the working vectors too. The joints and the line used for picking stay in doubles.
const vec=()=>[0,0,0],put=(v,x,y,z)=>{v[0]=x;v[1]=y;v[2]=z;return v},
 along=(v,a,b,k)=>put(v,a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k),
 unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return put(v,v[0]/l,v[1]/l,v[2]/l)},
 perp=(v,a,b)=>unit(along(v,a,b,-dot(a,b))),
 outer=(v,a,b)=>put(v,a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],quad=[0,1,3,0,3,2];
function movingMeshes(){
 // Local z runs along a tube. Only the points stretch with it, even on a bar whose normal follows the axis.
 let size=0;
 const part=(n,m,point)=>{
  const a=new Float32Array(n*m*6*7),start=size;size+=a.length;let j=0;
  for(let i=0;i<n;i++)for(let k=0;k<m;k++)for(const q of quad){a.set(point(i+(q&1),k+(q>>1),k),j);j+=7}
  return (o,u,w,d,end=d)=>{
   for(let i=0,j=start;i<a.length;i+=7,j+=7){
    const x=a[i],y=a[i+1],z=a[i+2],l=a[i+3],m=a[i+4],n=a[i+5];
    for(let h=0;h<3;h++){data[j+h]=o[h]+u[h]*x+w[h]*y+end[h]*z;data[j+3+h]=u[h]*l+w[h]*m+d[h]*n}
    data[j+6]=a[i+6]
   }
  }
 };
 const u=vec(),w=vec(),d=vec(),span=vec();
 const tube=(r,k,n=6)=>{
  const draw=part(n,1,(i,j)=>{const a=i/n*2*PI,c=Math.cos(a),s=Math.sin(a);return[r*c,r*s,j,k>.1?c:0,k>.1?s:0,k>.1?0:1,k]});
  return (a,b)=>{along(span,b,a,-1);unit(put(d,span[0],span[1],span[2]));unit(outer(u,d,Math.abs(d[1])<.9?Y:X));draw(a,u,outer(w,d,u),d,span)}
 };
 const ball=(r,k)=>{
  const draw=part(8,5,(i,j)=>{const a=i/8*2*PI,b=j/5*PI,x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a);return[r*x,r*y,r*z,x,y,z,k]});
  return o=>draw(o,X,Y,Z)
 };
 const lathe=(pr,kf,n)=>{
  const draw=part(n,pr.length-1,(i,j,k)=>{
   const a=pr[Math.max(0,j-1)],b=pr[Math.min(pr.length-1,j+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y),c=Math.cos(i/n*2*PI),s=Math.sin(i/n*2*PI),[z,r]=pr[j];
   return[r*c,r*s,z,c*x/l,s*x/l,-y/l,kf(k)]
  });
  return (o,t)=>{unit(outer(u,t,Z));draw(o,u,outer(w,t,u),t)}
 };
 const F=[1,.7385,.29],B=[1,.862,.29],foot=lathe([[0,.0925],[.007,.0935],[.0125,.088],[.021,.055],[.026,.017],[.032,.0085],[.10,.0085]],()=>.2,22),fixed=size;
 const up=vec(),t=vec(),q=vec(),a=vec(),b=vec();
 const pair=g=>{
  const left=tube(.0046,0),right=tube(.0046,.08);
  return (p,r)=>{unit(along(t,r,p,-1));perp(q,up,t);left(along(a,p,q,-g),along(b,r,q,-g));right(along(a,p,q,g),along(b,r,q,g))}
 };
 const lower=pair(.0125),upper=pair(.0095),elbow=ball(.0175,.2),base=ball(.0165,.2),joint=ball(.0115,.25),post=tube(.0075,.25),bolt=ball(.0068,.25),pin=ball(.0064,.25);
 const springs=[tube(.0062,.3),tube(.0062,.3)],wire=Array.from({length:9},()=>tube(.0024,.4,4));
 const shade=lathe([[-.166,.004],[-.166,.029],[-.160,.0345],[-.090,.0375],[-.072,.043],[-.050,.056],[-.024,.071],[.006,.081],[.034,.0855],[.038,.0850]],k=>k<3?1.4:1,24),bulb=ball(.024,2);
 const side=vec(),neck=vec(),hub=vec(),x=vec(),E=vec(),axis=[1,.25,-.15],lean=[1,.1,-.1],l1=.40,l2=.42;
 function lampMesh(p){
  perp(side,axis,p.d);along(neck,p.h,p.d,-.118);along(hub,neck,side,.050);along(x,hub,B,-1);
  const D=Math.min(Math.hypot(x[0],x[1],x[2]),l1+l2-.002),c=(l1*l1+D*D-l2*l2)/(2*D),s=Math.sqrt(Math.max(0,l1*l1-c*c));
  unit(x);perp(up,lean,x);along(E,along(E,B,x,c),up,s);
  upper(E,hub);lower(B,E);elbow(E);joint(hub);post(hub,neck);bolt(along(a,E,Z,.013));
  // t and q still belong to the lower arm.
  for(let i=0;i<2;i++){const o=2*i-1;springs[i](along(a,along(a,F,Y,.052),X,o*.020),along(b,along(b,B,t,.085),q,o*.024))}
  along(a,E,up,.012);let last=a;
  for(let i=1;i<=9;i++){const f=i/9,next=i&1?b:q;put(next,a[0]+(1.115-a[0])*f+.035*Math.sin(PI*f),a[1]+(.742-a[1])*(1-(1-f)**1.5),a[2]+(.17-a[2])*f);wire[i-1](last,next);last=next}
  shade(p.h,p.d);bulb(along(a,p.h,p.d,-.004))
 }

 // Bend the steps of the resting spline. Each ring has its own frame once the tail lifts.
 const split=size,N=22,M=10,k=1.16,P=Array.from({length:N+1},vec),samples=[0,3,6,9,12,15,18,22].map(i=>P[i]);
 const data=new Float32Array(split+(N*6+3)*M*7),steps=[],rings=new Float32Array((N+1)*(M+1)*4),world=new Float32Array((N+1)*(M+1)*6+6),index=new Uint16Array((data.length-split)/7);
 foot(F,Y);base(B);pin(add(B,Z,.013));
 const pt=[[.222,.022,.07],[.190,.019,.125],[.125,.018,.158],[.050,.018,.170],[-.015,.018,.172],[-.05,.018,.172]],q0=[];
 for(let i=0;i<=N;i++){const x=Math.min(i/N*3,2.9999),j=x|0,f=x-j,[a,b,c,d]=pt.slice(j,j+4),h=[0,1,2].map(n=>.5*(2*b[n]+(c[n]-a[n])*f+(2*a[n]-5*b[n]+4*c[n]-d[n])*f*f+(3*b[n]-a[n]-3*c[n]+d[n])*f*f*f));q0.push(h)}
 along(P[0],[.50,.74,.50],q0[0],k);
 let count=0;
 const corner=(i,c)=>{data[split+count*7+6]=c;index[count++]=i*6};
 for(let i=0;i<=N;i++){
  if(i)steps[i]=mul(sub(q0[i],q0[i-1]),k);
  const r=(.0173-.0042*i/N)*k*(i==N?.72:1),x=q0[i][0],c=x<.012?5:3+ss(0,.5,Math.sin(x*120+q0[i][2]*80));
  for(let j=0;j<=M;j++){
   const l=i*(M+1)+j,a=j/M*2*PI,h=Math.cos(a),v=Math.sin(a);
   rings.set([r*h,r*v,h,v],l*4);
   if(j==M)continue;
   if(i<N)for(const q of quad)corner(l+(q&1)+(q>>1)*(M+1),c);
   else{corner(l,5);corner(l+1,5);corner(world.length/6-1,5)}
  }
 }
 function tailMesh(bend,lift){
  let ang=0,y=P[0][1];
  for(let i=1;i<=N;i++){
   const f=i/N,l=steps[i],p=P[i-1];ang+=bend(f)*ss(.05,.8,f)*2/N;
   const c=Math.cos(ang),s=Math.sin(ang);y+=l[1];put(P[i],p[0]+(c*l[0]+s*l[2]),y+lift(f),p[2]+(-s*l[0]+c*l[2]))
  }
  for(let i=0,j=0,z=0;i<=N;i++){
   unit(along(d,P[Math.min(N,i+1)],P[Math.max(0,i-1)],-1));unit(outer(u,d,Y));outer(w,u,d);
   for(let l=0;l<=M;l++,j+=6,z+=4)for(let h=0;h<3;h++){
    world[j+h]=P[i][h]+u[h]*rings[z]+w[h]*rings[z+1];world[j+h+3]=u[h]*rings[z+2]+w[h]*rings[z+3]
   }
  }
  // Close the tip along the last tangent. Adjacent stripes share points but differ in kind.
  world.set(along(a,P[N],d,.009*k),world.length-6);world.set(d,world.length-3);
  for(let i=0,j=split;i<index.length;i++,j+=7)for(let h=0;h<6;h++)data[j+h]=world[index[i]+h]
 }
 return{data,fixed,split,lampMesh,tailMesh,samples}
}
export {shapes,lampPose,movingMeshes};
