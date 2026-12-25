// What is loose in a drawer: it stays behind when the drawer is pulled, slides or rolls, knocks against walls and other things, and stays where it stops.
// Flat seen from above, in centimetres and seconds. Each thing is a row of circles along its length, so that a pencil turns when one end meets the wall
const H=1/120,{hypot,abs,sqrt,max,min,sin,cos,PI,floor}=Math;
// kind: [r: rolls across its length, b: a ball, s: slides, p: a sheet; how strongly the floor holds it, in cm/s2]
const KIND={},put=(k,g,n)=>n.split(' ').forEach(v=>KIND[v]=[k,g]);
put('r',30,'penBlue penRed penBlack fountain marker cell film spoolL');put('r',42,'pencilY pencilG pencilR needle');put('r',95,'torch');put('b',22,'marbleB marbleG marbleO marbleP');put('b',75,'wool');
put('s',300,'eraser sharpener clipS clipR clipB button buttonB five fiveG key tag spoolR spoolB spoolY spoolW spoolG cushion bandR bandG bandB');put('s',390,'cards cassette charger glass case_ mouse tape steel ruler scissors');put('s',470,'camera stapler');put('p',560,'card photo stamps cardSea cardHill cardCity airmail envelope');
// the places inside a box in which its things stay: x, y, half width, half length; or a circle: x, y, radius
const IN={tray:[[-4.75,-3.7,14.4,7.9],[-4.75,8.3,14.4,3.3],[14.7,5.6,4.4,6],[14.7,-6.5,4.4,5.2]],carton:[[0,0,9.5,6.5]],lid:[[0,0,7.55,5.55]],tin:[[0,0,4.2]],biscuit:[[0,0,9.4]]};
// what stands fast and is so high that things knock against it: half width, half length, or a radius
const FAST={tray:[20,12.5],carton:[10,7],lid:[8,6],tin:[4.7],biscuit:[10.4],noteG:[7.5,10.5],noteP:[6.5,9],noteK:[8.5,12],noteR:[5,7.5],cable:[7],cableW:[6],cloth:[13.5,8.5],kitten:[11,7.5],clipboard:[12,16]};
const turn=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
// set: rows of name, x, y, degrees. size(name): width and length. under(j): on which thing j lies, -1: the floor
function loose(set,size,under){
 const P=set.map(([n,x,y,a=0],j)=>{const k=KIND[n],[w,l]=size(n),L=max(w,l),r=min(w,l)/2*(k&&(k[0]=='s'||k[0]=='p')?.92:1),m=k?max(.4,w*l/9)*(k[0]=='p'?.3:1):0;
  const c=[],half=max(0,L/2-r),N=half<.2?1:max(2,min(5,Math.round(half/max(1.6,r))+1));for(let i=0;i<N;i++)c.push(N<2?0:-half+2*half*i/(N-1));
  return{n,x,y,a:a*PI/180,vx:0,vy:0,w:0,p:(j*2.4)%6.28,hop:0,hv:0,kind:k?k[0]:'',g:k?k[1]*(.72+.56*((j*.618+x*.13)%1)):0,r,L,half,c,along:l>w?PI/2:0,im:k?1/m:0,ii:k?12/(m*(L*L+4*r*r)):0,cell:null,on:-1,ride:-1,rx:0,ry:0,ra:0,j}});
 const world=[30.5,18.5,30.3,18.2,0],ends=b=>{const t=b.a+b.along,X=cos(t),Y=sin(t);return b.c.map(s=>[b.x+X*s,b.y+Y*s,X*s,Y*s])},
  // only its two ends: enough against a wall round it
  tips=b=>{const s=b.c[b.c.length-1],t=b.a+b.along,X=cos(t)*s,Y=sin(t)*s;return s?[[b.x-X,b.y-Y,-X,-Y],[b.x+X,b.y+Y,X,Y]]:[[b.x,b.y,0,0]]},still=b=>!b.vx&&!b.vy&&!b.w;
 // how deep a circle at x, y stands in the wall of a place, and the way back
 const wall=([cx,cy,hw,hl,a],x,y,r)=>{if(hl===undefined){const d=hypot(x-cx,y-cy),q=d+r-hw;return q>0?[[-(x-cx)/(d||1),-(y-cy)/(d||1),q]]:[]}const[u,v]=turn(x-cx,y-cy,-a),o=[];if(abs(u)+r>hw)o.push([...turn(-Math.sign(u),0,a),abs(u)+r-hw]);if(abs(v)+r>hl)o.push([...turn(0,-Math.sign(v),a),abs(v)+r-hl]);return o};
 const block=(b,f,x,y,r)=>{if(f.length<2){const d=hypot(x-b.x,y-b.y),q=f[0]+r-d;return q>0?[(x-b.x)/(d||1),(y-b.y)/(d||1),q]:null}const[u,v]=turn(x-b.x,y-b.y,-b.a),px=max(-f[0],min(f[0],u)),py=max(-f[1],min(f[1],v)),dx=u-px,dy=v-py,d=hypot(dx,dy);
  if(d>=r)return null;if(d>1e-6)return[...turn(dx/d,dy/d,b.a),r-d];const ex=f[0]-abs(u),ey=f[1]-abs(v);return ex<ey?[...turn(Math.sign(u)||1,0,b.a),ex+r]:[...turn(0,Math.sign(v)||1,b.a),ey+r]};
 const fits=(b,c)=>{const e=ends(b);return e.every(([x,y])=>wall(c,x,y,b.r).every(w=>w[2]<1.1))};
 for(const b of P)if(b.im){
  // the last box laid before it, inside which it lies as a whole. What lies across an edge keeps still
  for(const q of P)if(q.j<b.j&&IN[q.n])for(const[cx,cy,...h]of IN[q.n]){const[u,v]=turn(cx,cy,q.a),c=h.length>1?[q.x+u,q.y+v,...h,q.a]:[q.x+u,q.y+v,h[0]];if(fits(b,c)){b.cell=c;b.at=q.j}}
  const u=under(b.j);b.on=u;
  if(!b.cell){if(u>=0&&IN[P[u].n]){b.im=b.ii=0}else b.cell=world}
  if(b.im&&u>=0){const q=P[u];if(q.im){b.ride=u;b.im=b.ii=0}else if(!IN[q.n]){b.g=b.kind=='s'||b.kind=='p'?b.g*1.25:b.g*2.4;b.home=[b.x,b.y]}}}
 // out of the walls before anybody sees it
 const live=P.filter(b=>b.im),push=(b,n,q,X,Y)=>{const t=X*n[1]-Y*n[0],k=b.im+t*t*b.ii;b.x+=n[0]*q*b.im/k;b.y+=n[1]*q*b.im/k;b.a+=t*q*b.ii/k};
 for(let i=0;i<30;i++)for(const b of live)for(const[x,y,X,Y]of ends(b))for(const w of wall(b.cell,x,y,b.r))push(b,w,w[2],X,Y);
 for(const b of P)if(b.ride>=0){const q=P[b.ride],[u,v]=turn(b.x-q.x,b.y-q.y,-q.a);b.rx=u;b.ry=v;b.ra=b.a-q.a}
 // where two rods come closest: always at an end of one of them, unless they cross. Point and arm for each: x, y, from the middle
 const closest=(a,b)=>{const A=tips(a),B=tips(b),p=[A[0],A.at(-1)],q=[B[0],B.at(-1)];let m=1e9,h;
  const at=(e,s,flip)=>{const dx=s[1][0]-s[0][0],dy=s[1][1]-s[0][1],l=dx*dx+dy*dy,t=l?max(0,min(1,((e[0]-s[0][0])*dx+(e[1]-s[0][1])*dy)/l)):0,x=s[0][0]+dx*t,y=s[0][1]+dy*t,d=hypot(e[0]-x,e[1]-y);if(d<m){m=d;const o=[x,y,s[0][2]+dx*t,s[0][3]+dy*t];h=flip?[o,e]:[e,o]}};
  at(p[0],q);at(p[1],q);at(q[0],p,1);at(q[1],p,1);
  const c=(o,u,v)=>(u[0]-o[0])*(v[1]-o[1])-(u[1]-o[1])*(v[0]-o[0]);if(p[0]!==p[1]&&q[0]!==q[1]&&c(p[0],p[1],q[0])*c(p[0],p[1],q[1])<0&&c(q[0],q[1],p[0])*c(q[0],q[1],p[1])<0)m=-m;return[m,h]};
 const near=(a,b)=>closest(a,b)[0]-a.r-b.r;
 // two things that lie one on the other from the start do not push each other
 const pairs=[],stops=[];for(const a of live)for(const b of P){if(a==b)continue;if(b.im){if(b.j>a.j&&near(a,b)>-.25)pairs.push([a,b])}else if(!b.kind&&FAST[b.n]&&a.at!==b.j&&a.cell==world&&!ends(a).some(([x,y])=>{const k=block(b,FAST[b.n],x,y,a.r);return k&&k[2]>.5}))stops.push([a,b,FAST[b.n]])}
 let busy=false;
 const hit=(ev,a,b,n,X,Y,U,V)=>{ // a pulse at the point where they touch
  const ta=X*n[1]-Y*n[0],tb=b?U*n[1]-V*n[0]:0,v=(a.vx-a.w*Y)*n[0]+(a.vy+a.w*X)*n[1]-(b?(b.vx-b.w*V)*n[0]+(b.vy+b.w*U)*n[1]:0);if(v>=0)return;
  const k=a.im+ta*ta*a.ii+(b?b.im+tb*tb*b.ii:0),e=v<-6?.28:0,j=-(1+e)*v/k;a.vx+=n[0]*j*a.im;a.vy+=n[1]*j*a.im;a.w+=ta*j*a.ii;if(b){b.vx-=n[0]*j*b.im;b.vy-=n[1]*j*b.im;b.w-=tb*j*b.ii}
  if(v<-7&&!(a.quiet>0)&&a.kind!='p'){a.quiet=.07;ev.push({k:'tick',v:min(1,-v/70)*min(1,.35+.12/a.im),n:a.n})}};
 return{P,pairs,stops,H,get busy(){return busy},
  // dv: by how much the drawer changed its speed in this small step, cm/s. What is loose keeps its own
  step(dv,ev){busy=false;const s=.36*dv;for(const b of live){b.quiet-=H;
    const t=b.a+b.along,X=cos(t),Y=sin(t),f=b.g*H;
    if(b.kind=='s'||b.kind=='p'){b.vy+=s;const v=hypot(b.vx,b.vy),q=v<=f?0:1-f/v;b.vx*=q;b.vy*=q;const wf=f*3/max(1.5,b.L);b.w=abs(b.w)<=wf?0:b.w-Math.sign(b.w)*wf}
    else{ // half of the pull goes into the turning of a round thing; along its length a pencil slides like all others
     b.vy+=s*.55;let u=-b.vx*Y+b.vy*X,q=b.vx*X+b.vy*Y;const o=b.kind=='b'?f:330*H;u=abs(u)<=f?0:u-Math.sign(u)*f;q=abs(q)<=o?0:q-Math.sign(q)*o;b.vx=X*q-Y*u;b.vy=Y*q+X*u;b.p+=(b.kind=='b'?b.vy:u)*H/b.r;const run=abs(u)>11||b.kind=='b'&&abs(b.vy)>11;if(run&&!b.run)ev.push({k:'roll',v:min(1,abs(u||b.vy)/40),n:b.n});b.run=run||b.run&&(b.vx||b.vy);const wf=(b.kind=='b'?900:260)*H/max(1,b.L);b.w=abs(b.w)<=wf?0:b.w-Math.sign(b.w)*wf}
    if(!b.vx&&!b.vy&&!b.w)continue;busy=true;b.x+=b.vx*H;b.y+=b.vy*H;b.a+=b.w*H;b.moved=true;
    if(b.home){const x=b.x-b.home[0],y=b.y-b.home[1],d=hypot(x,y),m=b.kind=='p'?.8:1.6;if(d>m){b.x-=x*(1-m/d);b.y-=y*(1-m/d);b.vx=b.vy=0}}}
   if(busy)for(let i=0;i<5;i++){
    for(const[a,b]of pairs){if(still(a)&&still(b))continue;const far=a.half+b.half+a.r+b.r,X=a.x-b.x,Y=a.y-b.y;if(X*X+Y*Y>far*far)continue;const[d,[p,q]]=closest(a,b),m=a.r+b.r-d;
     if(m>0&&d>0){const n=[(p[0]-q[0])/d,(p[1]-q[1])/d],ka=a.im/(a.im+b.im);hit(ev,a,b,n,p[2],p[3],q[2],q[3]);push(a,n,m*ka,p[2],p[3]);push(b,[-n[0],-n[1]],m*(1-ka),q[2],q[3])}}
    for(const[a,b,f]of stops)if(!still(a))for(const[x,y,X,Y]of ends(a)){const k=block(b,f,x,y,a.r);if(k){hit(ev,a,null,k,X,Y);push(a,k,k[2],X,Y)}}
    for(const b of live)if(!still(b))for(const[x,y,X,Y]of tips(b))for(const w of wall(b.cell,x,y,b.r)){hit(ev,b,null,w,X,Y);push(b,w,w[2],X,Y)}}
   for(const b of P){if(b.ride>=0){const q=P[b.ride],[u,v]=turn(b.rx,b.ry,q.a);b.x=q.x+u;b.y=q.y+v;b.a=q.a+b.ra}
    if(b.hop||b.hv){busy=true;b.hv-=550*H;b.hop+=b.hv*H;if(b.hop<=0){const v=-b.hv;b.hop=0;b.hv=v>18?v*.35:0;ev.push({k:'tick',v:min(1,v/50),n:b.n})}}}
   return busy},
  // a finger: a round thing rolls a short way, another one hops
  nudge(j){let b=P[j];if(b.ride>=0)b=P[b.ride];if(b.im&&(b.kind=='r'||b.kind=='b')){const t=b.a+b.along,s=(b.cell[1]-b.y)*(b.kind=='b'?1:cos(t))>=0?1:-1,v=sqrt(2*b.g*3.2);if(b.kind=='b'){b.vy+=s*v;b.vx+=v*.3}else{b.vx+=-sin(t)*s*v;b.vy+=cos(t)*s*v}busy=true}else if(b.im&&b.kind=='s'){b.hv=42;busy=true}return b.kind},
  // for the tests: how far each thing stands in a wall or in another one
  worst(){let w=0,o=0;for(const b of live)for(const[x,y]of ends(b))for(const v of wall(b.cell,x,y,b.r))w=max(w,v[2]);for(const[a,b]of pairs)o=max(o,-near(a,b));for(const[a,b,f]of stops)for(const[x,y]of ends(a)){const k=block(b,f,x,y,a.r);if(k)o=max(o,k[2])}return[w,o]}}}
export {loose,KIND,H as STEP};
