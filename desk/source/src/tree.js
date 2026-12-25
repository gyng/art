// The Tembusu outside the window: reads tree.bin (made by bake/tree.mjs) and says where the trees stand.
// x, y, z of the foot, size, turn. The first is the tree at the left edge, the frame of the picture; number 6 stands at the right and only hangs some leaves into the upper corner;
// all others are the trees of the estate (grove.js)
import {EST} from './grove.js';
const E=EST.map(e=>e.at);
export const TREES=[[-6.75,-1.45,-15.05,.335,0],...E.slice(0,5),[6.45,2.15,-11,.24,3.3],...E.slice(5)],KIND=TREES.map((_,i)=>i==0||i==6?0:EST[i<6?i-1:i-2].k);
import {file} from './load.js';
const GRID=[24,20,24];
export async function loadTree(src,signal){
 let b=file(src,signal);
 const a=await new Response((await b).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
 const [g0,g1,g2,tubes,rings,tile]=new Uint16Array(a,0,6),box=new Float32Array(a,16,6),d=new Uint8Array(a),n=g0+g1+g2;let o=48;const lens=d.slice(o,o+=tubes);
 const plane=n=>{const s=d[o++],p=d.slice(o,o+=n);if(s)for(let i=1;i<n;i++)p[i]+=p[i-1];return p},axes=(n,m,top)=>[0,1,2].map(k=>{const h=plane(n),q=plane(n);return i=>box[k]+(h[i]*m+q[i])/top*(box[k+3]-box[k])});
 let sd=7;const rnd=()=>(sd=sd*48271%2147483647)/2147483647;
 // cards: middle, normal, size, a number of its own, billow, tone
 const P=axes(n,2,511),nx=plane(n),nz=plane(n),size=plane(n),tone=plane(n),billow=plane(n),v=new Float32Array(n*10);
 for(let i=0;i<n;i++){let x=nx[i]/31*2-1,z=nz[i]/31*2-1,y=1-Math.abs(x)-Math.abs(z);if(y<0)[x,z]=[(1-Math.abs(z))*(x<0?-1:1),(1-Math.abs(x))*(z<0?-1:1)];const l=Math.hypot(x,y,z);v.set([P[0](i),P[1](i),P[2](i),x/l,y/l,z/l,size[i]/15*2.6,rnd(),billow[i]+1,(tone[i]/15)**2*1.44],i*10)}
 // limbs: a skin around the rings. For wood the third number is the place around the limb
 const R=axes(rings,16,4095),rad=plane(rings),w=[],ix=[],M=8;for(let t=0,r=0;t<tubes;r+=lens[t++])for(let k=0;k<lens[t];k++){const i=r+k,p=j=>R.map(f=>f(j)),e=p(Math.min(i+1,r+lens[t]-1)),s=p(Math.max(i-1,r));let u=e.map((x,q)=>x-s[q]),l=Math.hypot(...u)||1;u=u.map(x=>x/l);
  let c=Math.abs(u[1])>.8?[0,-u[2],u[1]]:[-u[2],0,u[0]];l=Math.hypot(...c);c=c.map(x=>x/l);const f=[u[1]*c[2]-u[2]*c[1],u[2]*c[0]-u[0]*c[2],u[0]*c[1]-u[1]*c[0]],m=p(i);
  for(let j=0;j<M;j++){const x=Math.cos(j/M*6.2832),y=Math.sin(j/M*6.2832),q=c.map((h,z)=>h*x+f[z]*y);w.push(...m.map((h,z)=>h+q[z]*rad[i]/150),...q,0,j<=M/2?j/M:1-j/M,0,0);if(k){const A=i*M+j,B=i*M+(j+1)%M;ix.push(A,B,A-M,B,B-M,A-M)}}}
 const leaf=new Uint8Array(tile*tile*8);let cover=0;for(let i=0;i<tile*tile*2;i++){const x=d[o+i];leaf[i*4]=(x&15)*17;leaf[i*4+3]=(x>>4)*17;cover+=x>111?.5/tile/tile:0}
 // how much leaf there is in each part of the crown, to find how deep the light must go through it. One empty cell around the crown
 const cell=[0,1,2].map(k=>(box[k+3]-box[k])/(GRID[k]-3)),g=new Float32Array(GRID[0]*GRID[1]*GRID[2]),vol=cell[0]*cell[1]*cell[2];
 for(let i=0;i<n;i++){const s=v[i*10+6],q=[0,1,2].map(k=>(v[i*10+k]-box[k])/cell[k]+1),c=q.map(Math.floor);for(let e=0;e<8;e++){let W=s*s*cover/vol,at=0,m=1;for(let k=0;k<3;k++){const b=e>>k&1;W*=b?q[k]-c[k]:1-q[k]+c[k];at+=(c[k]+b)*m;m*=GRID[k]}if(at<g.length)g[at]+=W}}
 let top=0;for(const x of g)top=Math.max(top,x);
 return{v,near:g0+g1,far0:g0,far:g1+g2,w:new Float32Array(w),ix:new Uint16Array(ix),leaf,tile,density:Uint8Array.from(g,x=>x/top*255),grid:GRID,at:cell.map((c,k)=>box[k]-1.5*c),span:cell.map((c,k)=>c*GRID[k]),dens:top}}
