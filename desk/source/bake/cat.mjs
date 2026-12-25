// The cat, touched up point by point at the size of the picture. A model cannot draw a face that is 30 points wide. The eyes are live: see SCENE in shaders.js
// Alone, "node cat.mjs <out.png>" bakes only the cat and shows it large, in three lights and as a black shape
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {png} from './look.mjs';
export function paint(alb,dep,W,GX){const id=i=>Math.round(alb[i*4+3]);
const at=(x,y)=>y*W+x+GX,cat=i=>id(i)==3,mix=(x,y,c,k)=>{x=Math.round(x);y=Math.round(y);const i=at(x,y);if(cat(i))for(let j=0;j<3;j++)alb[i*4+j]+=(c[j]-alb[i*4+j])*k},mul=(i,c)=>{for(let j=0;j<3;j++)alb[i*4+j]*=c[j]};
 const line=(c,k,...p)=>{for(let n=0;n+1<p.length;n++){const [a,b]=[p[n],p[n+1]],m=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))||1;for(let t=n?1:0;t<=m;t++)mix(a[0]+(b[0]-a[0])*t/m,a[1]+(b[1]-a[1])*t/m,c,k)}};
 // where one form lies before another, the one behind is darker; the fur along the outline catches light
 const z=i=>dep[i*4],dark=[],edge=[];for(let y=230;y<325;y++)for(let x=340;x<480;x++){const i=at(x,y);if(!cat(i))continue;let d=0;for(const [a,b,k] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,.8],[2,0,.45],[-2,0,.45],[0,2,.45]]){const n=at(x+a,y+b);if(cat(n)&&z(i)-z(n)>.012*(Math.abs(a+b)))d=Math.max(d,k)}if(d)dark.push([i,d]);else if(!cat(at(x,y-1))&&y<300)edge.push(i)}
 // the cheek lies softly on the shoulder, so the edge there is weak; under the chin and between the paws it is strong
 for(const [i,d0] of dark){const x=i%W-GX,y=(i/W)|0,d=d0*(x>382&&x<398&&y<299?.42:1);mul(i,[1-.58*d,1-.70*d,1-.72*d])}for(const i of edge)for(let j=0;j<3;j++)alb[i*4+j]+=([.86,.55,.28][j]-alb[i*4+j])*.45;
 const dk=[.24,.075,.025],w=[.90,.79,.66],soft=[.42,.22,.16],nose=[.46,.10,.11],fur=[.62,.28,.10];
 // The head leans, so the whole face is drawn in one tilted frame: u to the right along the eyes, v down to the chin, from the point between the eyes
 const A=.215,at_=(u,v)=>[374.6+u*Math.cos(A)+v*Math.sin(A),289.6-u*Math.sin(A)+v*Math.cos(A)],face=(c,k,...p)=>line(c,k,...p.map(q=>at_(...q)));
 // muzzle: two pads, the bridge of the nose, a small paler chin
 for(let y=286;y<308;y++)for(let x=362;x<390;x++){const dx=x-374.6,dy=y-289.6,u=dx*Math.cos(A)-dy*Math.sin(A),v=dx*Math.sin(A)+dy*Math.cos(A),e=(cu,cv,a,b)=>Math.hypot((u-cu)/a,(v-cv)/b),m=Math.min(e(-3.3,7.4,3.9,2.7),e(3.3,7.4,3.9,2.7),e(0,10.6,3.2,2.0),e(0,3.6,1.6,2.6));if(m<1)mix(x,y,w,m<.8?1:.6);else if(v>4&&m<1.8)mix(x,y,fur,.5)}
 face(nose,1,[-1,4.4],[1,4.4]);face(nose,1,[0,5.2],[0,5.2]);face(dk,.88,[0,6.4],[0,7.4]);face(dk,.88,[-.8,8.4],[-2.2,8.4],[-3.1,7.4]);face(dk,.88,[.8,8.4],[2.2,8.4],[3.1,7.4]);
 // the M on the forehead, three lines over the skull, two dashes on each cheek
 for(let n=0;n<2;n++)for(const [o,k] of [[0,.95],[1,.70]]){face(dk,k,[-7+o,-3.5],[-6.5+o,-7]);face(dk,k,[6+o,-3.5],[5.5+o,-7]);face(dk,k,[-3,-7.5+o],[0,-4.5+o]);face(dk,k,[0,-4.5+o],[3,-7.5+o]);for(const u of [-3.5,0,3.5])face(dk,k*.9,[u+o,-9.5],[u+o,-13])}
 face(dk,.50,[-14.5,3],[-11.5,4]);face(dk,.50,[-13.5,7],[-10.5,7]);face(dk,.50,[11.5,4],[14.5,3]);face(dk,.50,[10.5,7],[13.5,7]);
 // single tufts along the outline, at cheek, chest and back: they catch the light. No full line
 for(let y=258;y<316;y++)for(let x=350;x<462;x++){const i=at(x,y);if(cat(i)&&(!cat(at(x-1,y))||!cat(at(x,y-1)))&&((x*7+y*13)*2654435761>>>0)/4294967296<(x<392?.24:.13))for(let j=0;j<3;j++)alb[i*4+j]+=([.95,.70,.42][j]-alb[i*4+j])*.55}
 // two toes on each paw, three on the near one
 for(const [x,y] of [[366,312],[370,312],[381,313],[385,313],[411,310],[414,311]])line(soft,.85,[x,y],[x,y+2])}
// the eyes: their upper left points, and the points of a closed lid, a gentle curve that leans with the head. The shader has the same numbers
export const EYES=[[379,287],[365,290]],LID=[[0,1],[1,2],[2,2],[3,2],[4,1],[5,0]];
if(process.argv[1]==fileURLToPath(import.meta.url)){const D=new URL('.',import.meta.url).pathname,R=D+'../../tools/raw/cat/',W=656;fs.mkdirSync(R,{recursive:true});
 execFileSync('bash',['-c','node place.mjs; clang++ -std=c++17 -O3 -ffast-math -fobjc-arc -framework Metal -framework Foundation bake.mm -o bake && CAT=1 ./bake '+R+' 64 gbuf'],{cwd:D});const rd=n=>new Float32Array(fs.readFileSync(R+n+'.f32').buffer.slice(0)),alb=rd('alb'),nrm=rd('nrm'),dep=rd('dep');paint(alb,dep,W,0);
 const x0=335,y0=225,w=140,h=100,S=6,o=new Uint8Array(w*S*2*h*S*2*3),un=(a,b)=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 const L=[[un([-.05,.6,-.8]),[1.9,1.7,1.4],[.55,.62,.8],[.72,.6,.5]],[un([.35,.25,-.9]),[1.7,.7,.3],[.42,.22,.26],[.35,.18,.16]],[un([.35,.85,.35]),[1.9,1.25,.7],[.12,.10,.16],[.06,.03,.05]]];
 // the closed eyes as the shader draws them
 for(const [ex,ey] of EYES)for(const [x,y] of LID){const i=(ey+y)*W+ex+x;alb[i*4]=.035;alb[i*4+1]=.012;alb[i*4+2]=.01}
 for(let q=0;q<4;q++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+y0)*W+x+x0,c=Math.round(alb[i*4+3])==3;let v=q==3?[230,230,230]:[70,52,46];if(c){if(q==3)v=[0,0,0];else{const n=[0,1,2].map(k=>nrm[i*4+k]),nl=Math.max(0,n[0]*L[q][0][0]+n[1]*L[q][0][1]+n[2]*L[q][0][2]),up=.5+.5*n[1];v=[0,1,2].map(k=>255*Math.pow(Math.min(1,1-Math.exp(-1.5*alb[i*4+k]*(L[q][1][k]*nl+L[q][2][k]*up+L[q][3][k]*Math.max(n[2],0)))),1/2.2))}}
  for(let a=0;a<S;a++)for(let b=0;b<S;b++){const X=(q&1)*w*S+x*S+b,Y=(q>>1)*h*S+y*S+a;for(let k=0;k<3;k++)o[(Y*w*S*2+X)*3+k]=v[k]}}
 fs.writeFileSync(process.argv[2]||R+'cat.png',png(w*S*2,h*S*2,3,o))}
