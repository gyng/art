// Packs the raw layers into two images: geo.webp (lossless: albedo, normal + id, depth) and light.webp (the soft light, square-root coded).
// node pack.mjs <raw dir> <out dir> [quality]
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {png} from './look.mjs';import {paint} from './cat.mjs';
const GX=process.env.WIDE?152:40,W=process.env.WIDE?960:696,GY=process.env.WIDE?0:64,H=576+GY,[raw,out,Q='80']=process.argv.slice(2),rd=n=>new Float32Array(fs.readFileSync(`${raw}/${n}.f32`).buffer.slice(0));
const alb=rd('alb'),nrm=rd('nrm'),dep=rd('dep'),id=i=>Math.round(alb[i*4+3]);
paint(alb.subarray(GY*W*4),dep.subarray(GY*W*4),W,GX);
{const g=new Uint8Array(W*H*3*3);for(let i=0;i<W*H;i++){const k=id(i);for(let c=0;c<3;c++)g[i*3+c]=Math.round(255*Math.sqrt(Math.min(1,alb[i*4+c]))/3)*3; // steps of 3 are far below the palette step
  let [x,y,z]=[nrm[i*4],nrm[i*4+1],nrm[i*4+2]];const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}
  const o=(W*H+i)*3;g[o]=k?Math.round((x*.5+.5)*85)*3:0;g[o+1]=k?Math.round((y*.5+.5)*85)*3:0;g[o+2]=k*16;
  const d=k?Math.round(65535*Math.min(1,Math.max(0,(1/dep[i*4]-.22)/.62))):0,p=(W*H*2+i)*3;g[p]=d>>8;g[p+1]=d&255;g[p+2]=0}
 fs.writeFileSync(`${raw}/geo.png`,png(W,H*3,3,g));execFileSync('cwebp',['-quiet','-lossless','-z','9','-exact',`${raw}/geo.png`,'-o',`${out}/geo.webp`])}
const names=['sky0','sky1','sky2',...Array.from({length:9},(_,i)=>'sun'+i),'lamp0','lamp1','lamp2','scr0','scr1','scr2'],C=3,R=6,o=new Uint8Array(W*C*H*R*3),scale=[];
names.forEach((n,q)=>{const b=rd(n),v=new Float32Array(W*H*3),ok=new Uint8Array(W*H),all=[];for(let i=0;i<W*H;i++)if(id(i)){ok[i]=1;for(let c=0;c<3;c++){v[i*3+c]=b[i*4+c]/b[i*4+3];all.push(v[i*3+c])}}
 all.sort((a,b)=>a-b);const m=all[Math.floor(all.length*.9985)];scale.push(+m.toFixed(4));
 // fill the pixels outside the room from their neighbours, so that the coder sees no hard edge there
 let todo=[];for(let i=0;i<W*H;i++)if(!ok[i])todo.push(i);while(todo.length){const nx=[],set=[];for(const i of todo){const x=i%W,y=(i/W)|0;let s=[0,0,0],k=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*W+X;if(X>=0&&Y>=0&&X<W&&Y<H&&ok[j]==1){for(let c=0;c<3;c++)s[c]+=v[j*3+c];k++}}if(k)set.push([i,s.map(a=>a/k)]);else nx.push(i)}for(const [i,s] of set){for(let c=0;c<3;c++)v[i*3+c]=s[c];ok[i]=1}todo=nx}
 const ox=(q%C)*W,oy=((q/C)|0)*H;for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++)o[((oy+y)*W*C+ox+x)*3+c]=Math.round(255*Math.sqrt(Math.min(1,v[(y*W+x)*3+c]/m)))});
fs.writeFileSync(`${raw}/light.png`,png(W*C,H*R,3,o));execFileSync('cwebp',['-quiet','-q',Q,'-m','6','-sharp_yuv',`${raw}/light.png`,'-o',`${out}/light.webp`]);
fs.writeFileSync(`${out}/scale.json`,JSON.stringify(scale));console.log('scale',JSON.stringify(scale),'geo',fs.statSync(`${out}/geo.webp`).size,'light',fs.statSync(`${out}/light.webp`).size);
