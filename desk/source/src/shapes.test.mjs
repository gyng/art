import test from 'node:test';
import assert from 'node:assert/strict';
import {movingMeshes,lampPose} from './shapes.js';
import {PI} from './look.js';
import {ss,mul,add,sub,dot,cross,nrm,roty} from './maths.js';

// Reference from before the parts were made in local axes.
function lampMesh(p){const v=[],F=[1.0,.7385,.29],B=[1.0,.862,.29],d=p.d,side=nrm(sub([1,.25,-.15],mul(d,dot([1,.25,-.15],d)))),neck=add(p.h,d,-.118),hub=add(neck,side,.050),l1=.40,l2=.42;const push=(q,n,k)=>v.push(q[0],q[1],q[2],n[0],n[1],n[2],k);
 const ax=sub(hub,B),D=Math.min(Math.hypot(...ax),l1+l2-.002),x=nrm(ax),up=nrm(sub([1,.1,-.1],mul(x,dot([1,.1,-.1],x)))),c=(l1*l1+D*D-l2*l2)/(2*D),s=Math.sqrt(Math.max(0,l1*l1-c*c)),E=add(add(B,x,c),up,s);
 const tube=(a,b,ra,rb,k,n=6)=>{const d=nrm(sub(b,a)),u=nrm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u),N=i=>add(mul(u,Math.cos(i/n*2*PI)),w,Math.sin(i/n*2*PI));for(let i=0;i<n;i++){const m=N(i),o=N(i+1),A=add(a,m,ra),C=add(a,o,ra),P=add(b,m,rb),Q=add(b,o,rb),e=k>.1?m:d,f=k>.1?o:d;push(A,e,k);push(C,f,k);push(Q,f,k);push(A,e,k);push(Q,f,k);push(P,e,k)}};
 const ball=(c,r,k)=>{const P=(i,j)=>{const a=i/8*2*PI,b=j/5*PI;return[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]};for(let i=0;i<8;i++)for(let j=0;j<5;j++)for(const [q,w] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const n=P(i+q,j+w);push(add(c,n,r),n,k)}};
 const lathe=(o,d,pr,kf,n)=>{const u=nrm(cross(d,[0,0,1])),w=cross(d,u),e=i=>add(mul(u,Math.cos(i/n*2*PI)),w,Math.sin(i/n*2*PI)),P=(i,k)=>add(add(o,d,pr[k][0]),e(i),pr[k][1]),T=k=>{const a=pr[Math.max(0,k-1)],b=pr[Math.min(pr.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},N=(i,k)=>{const t=T(k);return add(mul(e(i),t[0]),d,-t[1])};
  for(let i=0;i<n;i++)for(let k=0;k+1<pr.length;k++)for(const [q,z] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])push(P(i+q,k+z),N(i+q,k+z),kf(k))};
 // foot: wide and flat, a slight dome; the post
 lathe(F,[0,1,0],[[0,.0925],[.007,.0935],[.0125,.088],[.021,.055],[.026,.017],[.032,.0085],[.10,.0085]],()=>.2,22);
 // two arms of two bars each, side by side in the plane of the arms; the plates and bolts of the joints
 const pair=(a,b,g)=>{const t=nrm(sub(b,a)),q=nrm(sub(up,mul(t,dot(up,t))));for(const o of [-g,g])tube(add(a,q,o),add(b,q,o),.0046,.0046,o>0?.08:0)};
 pair(B,E,.0125);pair(E,hub,.0095);ball(E,.0175,.2);ball(B,.0165,.2);ball(hub,.0115,.25);tube(hub,neck,.0075,.0075,.25);ball(add(E,[0,0,1],.013),.0068,.25);ball(add(B,[0,0,1],.013),.0064,.25);
 // springs from the post to the lower arm, and the cable
 {const t=nrm(sub(E,B)),q=nrm(sub(up,mul(t,dot(up,t))));for(const o of [-1,1])tube(add(add(F,[0,1,0],.052),[1,0,0],o*.020),add(add(B,t,.085),q,o*.024),.0062,.0062,.3,6)}
 {const a=add(E,up,.012),b=[1.115,.742,.17];let l=a;for(let i=1;i<=9;i++){const u=i/9,q=[a[0]+(b[0]-a[0])*u+.035*Math.sin(PI*u),a[1]+(b[1]-a[1])*(1-(1-u)**1.5),a[2]+(b[2]-a[2])*u];tube(l,q,.0024,.0024,.4,4);l=q}}
 // the shade: a narrow neck and a bell
 lathe(p.h,d,[[-.166,.004],[-.166,.029],[-.160,.0345],[-.090,.0375],[-.072,.043],[-.050,.056],[-.024,.071],[.006,.081],[.034,.0855],[.038,.0850]],k=>k<3?1.4:1,24);ball(add(p.h,d,-.004),.024,2);
 return{data:new Float32Array(v)}}

// ---- the free end of the cat's tail. bend(u) and lift(u) for u = 0..1 along it. Kinds 3..4 are fur with stripes, 5 is the white tip
function tailMesh(bend,lift){const C=[.50,.74,.50],k=1.16,pt=[[.222,.022,.07],[.190,.019,.125],[.125,.018,.158],[.050,.018,.170],[-.015,.018,.172],[-.05,.018,.172]],N=22,M=10,P=[],q0=[],v=[];
 for(let i=0;i<=N;i++){const x=Math.min(i/N*3,2.9999),j=x|0,f=x-j,[a,b,c,d]=pt.slice(j,j+4),h=[0,1,2].map(n=>.5*(2*b[n]+(c[n]-a[n])*f+(2*a[n]-5*b[n]+4*c[n]-d[n])*f*f+(3*b[n]-a[n]-3*c[n]+d[n])*f*f*f));q0.push(h)}
 let ang=0,p=add(C,q0[0],k);P.push(p);for(let i=1;i<=N;i++){const u=i/N;ang+=bend(u)*ss(.05,.8,u)*2/N;const d=roty(mul(sub(q0[i],q0[i-1]),k),ang);p=add(p,d);P.push(p)}for(let i=1;i<=N;i++)P[i]=[P[i][0],P[i][1]+lift(i/N),P[i][2]];
 const ring=i=>{const d=nrm(sub(P[Math.min(N,i+1)],P[Math.max(0,i-1)])),u=nrm(cross(d,[0,1,0])),w=cross(u,d),r=(.0173-.0042*i/N)*k*(i==N?.72:1);return Array.from({length:M+1},(_,j)=>{const a=j/M*2*PI,n=add(mul(u,Math.cos(a)),w,Math.sin(a));return[add(P[i],n,r),n]})};
 const push=([q,n],c)=>v.push(q[0],q[1],q[2],n[0],n[1],n[2],c);let A=ring(0);for(let i=0;i<N;i++){const B=ring(i+1),x=q0[i][0],c=x<.012?5:3+ss(0,.5,Math.sin(x*120+q0[i][2]*80));for(let j=0;j<M;j++)for(const e of [A[j],A[j+1],B[j+1],A[j],B[j+1],B[j]])push(e,c);A=B}
 const e=nrm(sub(P[N],P[N-1])),t=[add(P[N],e,.009*k),e];for(let j=0;j<M;j++){push(A[j],5);push(A[j+1],5);push(t,5)}
 return{v,P:[0,3,6,9,12,15,18,22].map(i=>P[i])}}

test('moving vertices, in draw order, and tail hit points',()=>{
 const mesh=movingMeshes(),{data,split}=mesh;
 function check(v,start){
  for(let i=0;i<v.length;i++){
   const a=data[start+i],b=Math.fround(v[i]);
   if(!(Math.abs(a-b)<=(i%7==6?0:2**-23)))assert.fail(`float ${start+i}: ${a} vs ${b}`)
  }
 }
 for(let i=0;i<121;i++){
  const x=i%11/5-1,y=(i/11|0)/5-1,p=lampPose(x,y),bend=u=>x+y*Math.sin(7*u),lift=u=>.05*u*u*Math.abs(bend(u));
  const lamp=lampMesh(p),tail=tailMesh(bend,lift);
  assert.equal(split,lamp.data.length);assert.equal(data.length,split+tail.v.length);
  mesh.lampMesh(p);mesh.tailMesh(bend,lift);
  check(lamp.data,0);check(tail.v,split);assert.deepEqual(mesh.samples,tail.P)
 }
})

test('each update leaves the other draw range alone',()=>{
 const m=movingMeshes(),{data,split,fixed}=m;
 m.lampMesh(lampPose(-1));m.tailMesh(u=>u,()=>0);
 const before=data.slice();
 m.lampMesh(lampPose(1));
 assert.deepEqual(data.subarray(0,fixed),before.subarray(0,fixed));
 assert.deepEqual(data.subarray(split),before.subarray(split));
 const lamp=data.slice(0,split);
 m.tailMesh(u=>-u,u=>.03*u);
 assert.deepEqual(data.subarray(0,split),lamp)
})
