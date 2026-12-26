// Everything that moves when it is touched. No page, no GPU and no clock in here: step(dt) runs fixed steps of 1/120 s,
// so 30 and 120 pictures a second give the same movement, and a test can step it without waiting.
const TAU=Math.PI*2,H=1/120,lim=(a,l,u)=>a<l?l:a>u?u:a;
// a spring by its own frequency w (rad/s) and damping z (1 = no overshoot)
const sp=(w,z,x=0)=>({x,v:0,to:x,w,z}),spStep=(s,h)=>{const e=s.to-s.x;s.v+=(e*s.w*s.w*(1+e*e*.6)-2*s.z*s.w*s.v)*h;s.x+=s.v*h},hit=(s,dv,max)=>{s.v=lim(s.v+dv,-max,max)},calmS=(s,e)=>Math.abs(s.v)<e*s.w&&Math.abs(s.x-s.to)<e;

// where the spoon's bowl lies when nobody stirs
export const REST=[-.008,.006];
// ---- the kopi. A height field on a disc for the surface, and a vertical slice of the body with the swirl as third speed; the milk is a dye in the slice
const N=32,CEL=.088/N,RL=.0365,GR=9.81,M=40,DX=2*RL/M,GX=.02,EX=2;
export function kopi(){const n2=N*N,m2=M*M,h=new Float32Array(n2),hv=new Float32Array(n2),mask=new Uint8Array(n2),r2=new Float32Array(n2);let area=0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*CEL-.044,y=(j+.5)*CEL-.044,r=x*x+y*y,k=j*N+i;r2[k]=r;if(r<RL*RL){mask[k]=1;area++}}
 // slice: u on the upright faces, v on the level faces (upwards), w the swirl and d the milk in the cells; row 0 is the bottom
 const u=new Float32Array((M+1)*M),v=new Float32Array(M*(M+1)),w=new Float32Array(m2),d=new Float32Array(m2),p=new Float32Array(m2),u1=new Float32Array(u.length),v1=new Float32Array(v.length),w1=new Float32Array(m2),fx=new Float32Array(u.length),fy=new Float32Array(v.length),rest=new Float32Array(m2);
 for(let y=0;y<M;y++)for(let x=0;x<M;x++){const q=(y+.5)/M+.012*Math.sin(x*.55),t=lim((q-.13)/.14,0,1);rest[y*M+x]=.002+.93*(1-t*t*(3-2*t))}d.set(rest);
 const K={h,mask,d,rest,om:0,awake:false,still:0,t:0,dirty:true,mix:0,sinkT:99,kin:0};
 const mass=()=>{let s=0;for(let i=0;i<m2;i++)s+=d[i];return s},vol=()=>{let s=0;for(let i=0;i<n2;i++)if(mask[i])s+=h[i];return s/area};K.mass=mass;K.vol=vol;
 K.energy=()=>{let e=0;for(let i=0;i<m2;i++)e+=w[i]*w[i];for(let y=0;y<M;y++)for(let x=0;x<M;x++)e+=.5*(u[y*(M+1)+x]**2+u[y*(M+1)+x+1]**2+v[y*M+x]**2+v[(y+1)*M+x]**2);return e/m2};
 K.max=()=>{let a=0;for(const f of [u,v,w,d,h,hv])for(let i=0;i<f.length;i++){const q=Math.abs(f[i]);if(!(q<=a))a=q}return a};
 K.push=(x,y,vx,vy)=>{K.awake=true;K.still=0;const R=.0085,s=Math.hypot(vx,vy);if(s<.004)return;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!mask[k])continue;const a=(i+.5)*CEL-.044-x,b=(j+.5)*CEL-.044-y,g=a*a+b*b;if(g>R*R*6)continue;hv[k]+=(a*vx+b*vy)/R*Math.exp(-g/(R*R))*.10}};
 K.knock=a=>{K.awake=true;K.still=0;for(let k=0;k<n2;k++)if(mask[k])hv[k]+=a*Math.sin(Math.sqrt(r2[k])*330)};
 K.surface=(om,hh)=>{ // waves that run back from the glass, around the hollow of the spin
  const c2=.30*.30/(CEL*CEL),q=om*om/(2*GR)*1.25;let m=0;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!mask[k])continue;const e=h[k]-q*r2[k];let a=0;if(mask[k-1])a+=h[k-1]-q*r2[k-1]-e;if(mask[k+1])a+=h[k+1]-q*r2[k+1]-e;if(mask[k-N])a+=h[k-N]-q*r2[k-N]-e;if(mask[k+N])a+=h[k+N]-q*r2[k+N]-e;hv[k]+=(a*c2-hv[k]*3.4)*hh}
  let top=0;for(let k=0;k<n2;k++)if(mask[k]){h[k]+=hv[k]*hh;m+=h[k]}m/=area;for(let k=0;k<n2;k++)if(mask[k]){h[k]-=m;if(h[k]>top)top=h[k];if(h[k]>.017){h[k]=.017;hv[k]*=-.2}if(h[k]<-.02){h[k]=-.02;hv[k]*=-.2}}K.top=top;K.dirty=true};
 const S=(f,W,HH,x,y)=>{x=lim(x,0,W-1.001);y=lim(y,0,HH-1.001);const i=x|0,j=y|0,a=x-i,b=y-j,k=j*W+i;return(f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+W]*(1-a)+f[k+W+1]*a)*b};
 K.body=(om,sx,sv,dt)=>{const s=dt/DX,X=M+1;
  // the spoon drags the liquid round; the swirl hangs back at the bottom and at the glass
  for(let y=0;y<M;y++){const bot=1-Math.exp(-(y+.5)/3.2),fr=dt*(.22+5.5*Math.exp(-y/1.6));for(let x=0;x<M;x++){const k=y*M+x,r=Math.abs(x+.5-M/2)*DX,to=om*r*lim((RL-r)/.006,0,1)*bot;w[k]+=(to-w[k])*lim(dt*2.6,0,1)*(om>.05?1:0);w[k]*=1-lim(fr,0,.9)}}
  // away from the middle by the swirl, milk is heavier, and the spoon itself where it cuts the slice
  for(let y=0;y<M;y++)for(let x=1;x<M;x++){const a=w[y*M+x-1],b=w[y*M+x],r=(x-M/2)*DX,q=(a+b)*.5;u[y*X+x]+=dt*lim(q*q/(r+(r<0?-1:1)*DX*.6),-9,9)*1.0}
  for(let y=1;y<M;y++)for(let x=0;x<M;x++)v[y*M+x]-=dt*.10*((d[y*M+x]+d[(y-1)*M+x])*.5);
  if(Math.abs(sv)>.01){const cx=sx/DX+M/2;for(let y=1;y<M;y++){const g=Math.exp(-((((y/M)-.20)/.22)**2));for(let x=Math.max(1,cx-4|0);x<Math.min(M,cx+5);x++){const e=Math.exp(-(((x-cx)/2.2)**2))*g;v[y*M+x]+=dt*e*Math.abs(sv)*7*((x&1)?1:.55);u[y*X+x]+=dt*e*sv*5}}}
  // the spoon turns the whole cup over: two rolls that wander with it, so the milk is folded into the kopi in streaks
  if(om>.4){const g=dt*GX*om*om,ph=K.t*2.1,q=.5+.22*Math.sin(K.t*1.3);for(let y=1;y<M;y++){const b=Math.sin(Math.PI*y/M);for(let x=0;x<M;x++){const z=(x+.5)/M;v[y*M+x]+=g*b*(z<q?Math.sin(Math.PI*z/q):-Math.sin(Math.PI*(z-q)/(1-q)))*(1+.5*Math.sin(ph+z*9))}}}K.t+=dt;
  const cap=.42/s;for(let i=0;i<u.length;i++)u[i]=lim(u[i],-cap,cap);for(let i=0;i<v.length;i++)v[i]=lim(v[i],-cap,cap);
  // pressure: what flows into a cell flows out of it
  for(let it=0;it<11;it++)for(let c=0;c<2;c++)for(let y=0;y<M;y++)for(let x=(y+c)&1;x<M;x+=2){const k=y*M+x,L=x>0,Rr=x<M-1,B=y>0,T=y<M-1,n=L+Rr+B+T,dv=(Rr?u[y*X+x+1]:0)-(L?u[y*X+x]:0)+(T?v[(y+1)*M+x]:0)-(B?v[y*M+x]:0);const g=((L?p[k-1]:0)+(Rr?p[k+1]:0)+(B?p[k-M]:0)+(T?p[k+M]:0)-dv)/n;p[k]+=(g-p[k])*1.65}
  for(let y=0;y<M;y++){u[y*X]=u[y*X+M]=0;for(let x=1;x<M;x++)u[y*X+x]-=p[y*M+x]-p[y*M+x-1]}for(let x=0;x<M;x++){v[x]=v[M*M+x]=0;for(let y=1;y<M;y++)v[y*M+x]-=p[y*M+x]-p[(y-1)*M+x]}for(let k=0;k<m2;k++)p[k]*=.6;
  // milk goes from cell to cell through the faces, so none is lost; a limiter keeps the streaks sharp
  const Lm=(a,b,c)=>{const e=b-a,f=c-b;return e*f<=0?0:2*e*f/(e+f)};
  for(let y=0;y<M;y++)for(let x=1;x<M;x++){const c=lim(u[y*X+x]*s,-.48,.48),k=y*M+x;fx[y*X+x]=c>0?c*(d[k-1]+.5*(1-c)*(x>1?Lm(d[k-2],d[k-1],d[k]):0)):c*(d[k]-.5*(1+c)*(x<M-1?Lm(d[k-1],d[k],d[k+1]):0))}
  for(let y=1;y<M;y++)for(let x=0;x<M;x++){const c=lim(v[y*M+x]*s,-.48,.48),k=y*M+x;fy[k]=c>0?c*(d[k-M]+.5*(1-c)*(y>1?Lm(d[k-2*M],d[k-M],d[k]):0)):c*(d[k]-.5*(1+c)*(y<M-1?Lm(d[k-M],d[k],d[k+M]):0))}
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const k=y*M+x;d[k]+=fx[y*X+x]-fx[y*X+x+1]+(y?fy[k]:0)-(y<M-1?fy[k+M]:0)}
  // small eddies wipe out what the grid cannot show; they grow with the speed and swap equal parts, so no milk is lost
  {const e=lim(EX*om*dt,0,.22);if(e>.0005){for(let y=0;y<M;y++)for(let x=1;x<M;x++)fx[y*X+x]=(d[y*M+x-1]-d[y*M+x])*e;for(let y=1;y<M;y++)for(let x=0;x<M;x++)fy[y*M+x]=(d[y*M+x-M]-d[y*M+x])*e;for(let y=0;y<M;y++)for(let x=0;x<M;x++){const k=y*M+x;d[k]+=(x?fx[y*X+x]:0)-(x<M-1?fx[y*X+x+1]:0)+(y?fy[k]:0)-(y<M-1?fy[k+M]:0)}}}
  // the flow carries itself
  for(let y=0;y<M;y++)for(let x=1;x<M;x++){const a=u[y*X+x],b=y<M-1||1?.25*(v[y*M+x-1]+v[y*M+x]+v[(y+1)*M+x-1]+v[(y+1)*M+x]):0;u1[y*X+x]=S(u,X,M,x-a*s,y-b*s)}
  for(let y=1;y<M;y++)for(let x=0;x<M;x++){const b=v[y*M+x],a=.25*(u[y*X+x]+u[y*X+x+1]+u[(y-1)*X+x]+u[(y-1)*X+x+1]);v1[y*M+x]=S(v,M,M+1,x-a*s,y-b*s)}
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const a=.5*(u[y*X+x]+u[y*X+x+1]),b=.5*(v[y*M+x]+v[(y+1)*M+x]);w1[y*M+x]=S(w,M,M,x-a*s,y-b*s)}
  const vis=1-dt*1.5;for(let i=0;i<u.length;i++)u[i]=u1[i]*vis;for(let i=0;i<v.length;i++)v[i]=v1[i]*vis;w.set(w1);
  let e=0;for(let i=0;i<u.length;i+=3)e=Math.max(e,Math.abs(u[i]));for(let i=0;i<v.length;i+=3)e=Math.max(e,Math.abs(v[i]));K.kin=e;let mm=0;for(let k=0;k<m2;k++)mm+=Math.abs(d[k]-rest[k]);K.mix=lim(mm/m2/.24,0,1)};
 // when it is calm the milk goes back to the bottom in some forty seconds, four pictures a second. Both fields hold the same milk, so every mix of them does
 K.settle=dt=>{if(K.mix<.004||(K.sinkT+=dt)<26)return;const k=1-Math.exp(-.25/9);K.acc=(K.acc||0)+dt;if(K.acc<.25)return;K.acc-=.25;const a=mass();let b=0;for(let i=0;i<m2;i++){d[i]+=(rest[i]-d[i])*k;b+=d[i]}const f=a/b;for(let i=0;i<m2;i++)d[i]*=f;K.mix*=1-k;K.dirty=true};
 K.even=()=>{const a=mass()/m2;d.fill(a);K.mix=1;K.sinkT=0;K.dirty=true};
 K.sleep=()=>{h.fill(0);hv.fill(0);u.fill(0);v.fill(0);w.fill(0);p.fill(0);K.awake=false;K.sinkT=0;K.dirty=true;K.kin=0};
 return K}

export function world(seed=1){let acc=0,rs=seed*7919%2147483647||1;const rnd=()=>(rs=rs*48271%2147483647)/2147483647;const ev=[];
 const W={t:0,ev,kopi:kopi(),
  s:{sq:sp(17,.20),head:sp(9,.5),nod:sp(8,.45),lean:sp(6,.75),rise:sp(7.5,.52),ear:sp(27,.11),ear2:sp(23,.12),aim:sp(8.5,.26),tilt:sp(10,.30),orch:sp(5.2,.13),fern:sp(4.3,.13),mon:sp(3.3,.14),tree:sp(2.7,.20),tap:sp(46,.10),bright:sp(9,.42),dip:sp(12,.32),nd:sp(7.7,.58,1.5),cal:sp(13,.20),spoon:sp(30,.12),corner:sp(9,.16)},page:{f:0,v:0},paw:{x:0,to:0,left:0},
  tail:{a:new Float32Array(8),v:new Float32Array(8)},idle:null,heat:1,lampOn:1,purr:0,purrTo:0,held:0,
  // the spoon: angle, speed and what the hand asks for
  sp:{on:false,ph:0,om:0,ask:0,hand:null,k:0,rho:.016,out:false,last:-9,gl:0,gx:0,gz:0,n:0,x:0,z:0},
  wheel:{a:0,v:.05},rpm:0,rpmTo:0,boost:0,green:0,greenTo:0,amber:0,wave:-1,pull:0,shimmer:0,warm:0,warmTo:0,job:0,keys:[],bits:[],drops:[],clicks:{n:0,at:-9,cool:-9},meow:-1};
 const S=W.s,X=W.sp;
 const bit=o=>{if(W.bits.length>30)W.bits.shift();W.bits.push({age:0,rest:0,sp:rnd()*TAU,...o})};
 W.hit=hit;
 // ---- what a person does
 W.pokeCat=()=>{hit(S.sq,-1.5,3.2);hit(S.ear,13,26);hit(S.ear2,-7,20);W.tail.v[0]=lim(W.tail.v[0]+13,-26,26);const c=W.clicks;c.n=W.t-c.at<=.4?c.n+1:1;c.at=W.t;if(c.n>=10&&W.t>c.cool){c.n=0;c.cool=W.t+7;W.meow=0;ev.push({k:'meow',v:rnd()})}return c.n};
 W.stir=()=>{X.on=true;X.ask=Math.min(X.ask+3.0,17);X.n++;ev.push({k:'stirclick',ask:X.ask})};
 W.hand=(ph)=>{X.on=true;X.hand=ph};W.letGo=()=>{X.hand=null;X.ask=lim(Math.abs(X.om),0,17)*(X.om<0?-1:1)};
 W.orchid=()=>{hit(S.orch,4.6,11);if(rnd()<.55&&W.bits.filter(b=>b.k=='petal').length<5)bit({k:'petal',x:-.80+rnd()*.10,y:1.15+rnd()*.07,z:.47+rnd()*.05,vx:.05+rnd()*.10,vy:.05,vz:.05+rnd()*.12})};
 W.gust=a=>{hit(S.corner,1.6*a,3);hit(S.tree,2.4*a,5);hit(S.orch,.9*a,3);hit(S.fern,.5*a,2);hit(S.mon,.4*a,2)};W.plant=(k,dir)=>hit(S[k],dir*(k=='fern'?3.4:2.8),6);
 W.leaves=()=>{for(let i=0;i<3;i++)bit({k:'leaf',x:-1.55+rnd()*.7,y:1.95+rnd()*.35,z:-1.4,vx:.12+rnd()*.15,vy:0,vz:0})};
 W.sparks=(x,y)=>{for(let i=0;i<4;i++)bit({k:'spark',x:x+rnd()*3,y,z:0,vx:20+rnd()*46,vy:-10-rnd()*26,vz:0})};
 W.spin=a=>{W.wheel.v=lim(W.wheel.v+a,-3.2,3.2)};
 W.turbo=t=>{W.boost=Math.max(W.boost,t)};
 W.knock=a=>{hit(S.tap,a*2.6,5);W.kopi.knock(.035*a)};
 W.flip=()=>{const g=W.page;g.f=Math.max(g.f,.0011);g.v=Math.min(g.v+1.5,5)};W.pawFor=t=>{W.paw.to=1;W.paw.left=t};
 W.key=(x,z)=>{W.keys.push({x,z,a:0});if(W.keys.length>4)W.keys.shift()};
 const tick=h=>{W.t+=h;for(const k in S)spStep(S[k],h);
  // the tail: eight joints, each pulled by its own muscle and by its two neighbours, so a push runs along it
  {const a=W.tail.a,v=W.tail.v,g=W.idle;for(let i=0;i<8;i++){const L=i?a[i-1]:0,R=i<7?a[i+1]:a[i],to=g?g(i/7):0;v[i]+=((to-a[i])*46+((i?L-a[i]:0)+R-a[i])*760-v[i]*(1.9+.5*i))*h}for(let i=0;i<8;i++)a[i]=lim(a[i]+v[i]*h,-2.4,2.4)}
  W.heat+=(W.lampOn-W.heat)*h/(W.lampOn>W.heat?.11:.20);W.purr+=(W.purrTo-W.purr)*h*(W.purrTo>W.purr?1.1:.7);
  W.wheel.v+=(.05-W.wheel.v)*h*.42;W.wheel.a+=W.wheel.v*h;
  // the computer: the fan and the clock go up quickly and run down slowly
  if(W.boost>0)W.boost-=h;const rt=W.boost>0?1:W.rpmTo;W.rpm+=(rt-W.rpm)*h*(rt>W.rpm?6.5:1.5);if(W.rpm<.001&&!rt)W.rpm=0;W.job+=W.rpm*W.rpm*h*13;W.warm+=(W.warmTo-W.warm)*h*5;W.green+=lim(W.greenTo-W.green,-h*2.5,h*2.4);if(W.wave>=0){W.wave+=h*1.9;if(W.wave>1.4&&!W.greenTo)W.wave=-1}W.pull+=((W.greenTo?1:0)-W.pull)*h*(W.greenTo?5:2);if(W.amber>0)W.amber=Math.max(0,W.amber-h*.16);
  if(W.rpm>.12){hit(S.tap,(rnd()-.5)*W.rpm*.5,2);if(!W.kopi.awake||W.kopi.still>.1)W.kopi.knock(.0016*W.rpm)}
  if(W.meow>=0){W.meow+=h;S.rise.to=W.meow<1.5?1:0;if(W.meow>2.6)W.meow=-1}
  // a page: the hand gives it speed, the air under the sheet takes some of it, and its weight brings it down on the other side
  {const g=W.page;if(g.f>0){g.v+=((g.f<.45?2.6:3.4)-g.v)*h*5;g.f+=g.v*h;if(g.f>=1){g.f=1;g.v=0;hit(S.corner,1.2,3)}}const q=W.paw;if(q.left>0&&(q.left-=h)<=0)q.to=0;q.x+=(q.to-q.x)*h*(q.to?11:4)}
  S.corner.to=.55*W.rpm;if(W.rpm>.1)hit(S.corner,(rnd()-.5)*W.rpm*3,4);
  for(const k of W.keys)k.a+=h;while(W.keys.length&&W.keys[0].a>.5)W.keys.shift();
  // things that fall: weight, and air that brakes them more when they lie flat, so they rock and turn
  for(const b of W.bits){b.age+=h;if(b.k=='spark'){b.vy+=150*h;b.x+=b.vx*h;b.y+=b.vy*h;continue}if(b.rest)continue;const f=Math.sin(b.sp),dr=b.k=='leaf'?3.4:4.2;b.sp+=(3.2+b.vx*6)*h;b.vy+=(-9.81*.32-b.vy*dr*(1.3+.9*f*f))*h;b.vx+=((.05+.16*Math.cos(b.sp))*(b.k=='leaf'?2:1)-b.vx)*h*1.6;b.vz+=((b.k=='leaf'?0:.10)-b.vz)*h*1.4;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;if(b.k!='leaf'&&b.y<.744){b.y=.744;b.rest=1;b.at=b.age}}
  W.bits=W.bits.filter(b=>b.age<(b.k=='spark'?.42:b.k=='leaf'?4:b.rest?b.at+24:9));
  // ---- the spoon and the kopi
  const K=W.kopi;if(X.gl>0)X.gl=Math.max(0,X.gl-h*9);
  if(X.on){const px=X.x,pz=X.z;
   if(X.hand!==null){let e=(X.hand-X.ph)%TAU;if(e>Math.PI)e-=TAU;if(e<-Math.PI)e+=TAU;X.om+=(lim(e*14,-19,19)-X.om)*h*16;X.k+=(1-X.k)*h*9}
   else{X.ask*=1-h*.40;X.om+=(X.ask-X.om)*h*7;X.k+=((Math.abs(X.ask)>1.1?1:0)-X.k)*h*7}
   X.ph+=X.om*h;
   // the hand leads the spoon on an oval that grows with speed; where it is wider than the glass, steel meets glass
   const a=Math.abs(X.om),want=Math.min(.0126+.00095*a,.0218)+(.0040+.00012*a)*Math.cos(2*X.ph+.7)+.0010*Math.cos(X.ph-1.1),WALL=.0246,out=want>WALL;
   if(out&&!X.out&&X.k>.3){const v=lim((a-6)/11,.05,1);if(W.t-X.last>.085){X.last=W.t;X.gl=1;X.gx=Math.cos(X.ph)*.0405;X.gz=Math.sin(X.ph)*.0405;ev.push({k:'clink',v,at:((X.ph%TAU)+TAU)%TAU,fill:.84+.1*rnd()});hit(S.spoon,v*2,3)}}
   X.out=out;X.rho=Math.min(want,WALL);X.x=Math.cos(X.ph)*X.rho*X.k+REST[0]*(1-X.k);X.z=Math.sin(X.ph)*X.rho*X.k+REST[1]*(1-X.k);
   const vx=(X.x-px)/h,vz=(X.z-pz)/h;K.awake=true;K.push(X.x,X.z,vx,vz);if(Math.abs(X.x)>.006&&Math.abs(X.z)<.012)X.cut=vz;else X.cut=0;
   if(X.hand===null&&X.k<.04&&Math.abs(X.ask)<1.1){X.on=false;X.k=0;X.x=REST[0];X.z=REST[1];X.om=0;X.ask=0;X.n=0;hit(S.spoon,1.1,3);X.gl=.7;X.gx=.032;X.gz=.004;ev.push({k:'clink',v:.10,at:0,fill:.9,last:true})}}
  if(K.awake){const om=X.on?X.om*X.k:0;K.om+=(om*.78-K.om)*h*(X.on&&Math.abs(om)>Math.abs(K.om)?1.9:.95);K.om=lim(K.om,-13,13);K.surface(K.om,h/2);K.surface(K.om,h/2);
   if((W.n=(W.n|0)+1)&1)K.body(K.om,X.x,X.on?X.cut||0:0,2*h);
   if(K.top>.0088&&Math.abs(K.om)>8&&W.drops.length<5&&rnd()<h*1.6){const a=rnd()*TAU;W.drops.push({x:Math.cos(a)*(.050+.02*rnd()),z:Math.sin(a)*(.050+.02*rnd())*.9+.012,a:0})}
   if(!X.on&&Math.abs(K.om)<.12&&K.kin<.0035&&K.top<.00045){K.still+=h;if(K.still>.5)K.sleep()}else K.still=0}else K.settle(h);
  for(const q of W.drops)q.a+=h/16;while(W.drops.length&&W.drops[0].a>1)W.drops.shift()};
 W.step=dt=>{acc+=dt;let n=0;while(acc>=H-1e-9&&!(W.page.f>=1)){tick(H);acc-=H;n++}return n};
 W.calm=()=>W.page.f==0&&Object.values(S).every(s=>calmS(s,.012))&&!W.kopi.awake&&!X.on&&W.rpm<.01&&!W.keys.length;
 return W}
