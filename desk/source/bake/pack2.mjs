// Packs the second layer, what lies behind the near things: node pack2.mjs <raw of the first layer> <raw of the second> <out dir> [quality] [band across, 26] [band up, 8]
// Only a band along the edges of near things is kept: more can never come into view. Outside of it blue is 0 and red 255 in the normals: nothing known. Blue 0 and red 0: the view through the window
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {png} from './look.mjs';
const W=696,H=640,N=W*H,[r1,r2,out,Q='72',BX='26',BY='8']=process.argv.slice(2),rd=(d,n)=>new Float32Array(fs.readFileSync(`${d}/${n}.f32`).buffer.slice(0)),scale=JSON.parse(fs.readFileSync(new URL('../scale.json',import.meta.url)));
const a1=rd(r1,'alb'),d1=rd(r1,'dep'),alb=rd(r2,'alb'),nrm=rd(r2,'nrm'),dep=rd(r2,'dep'),iz=i=>Math.round(a1[i*4+3])?1/d1[i*4]:0,id=i=>Math.round(alb[i*4+3]);
// kept: a point whose neighbour within the reach lies clearly further back. The reach is what the greatest move of the eye opens between the two
const E=+(process.env.EYE||.11)*460,keep=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,z=iz(i);if(!z)continue;for(let s=1;s<=+BX&&!keep[i];s++)for(const g of [-s,s]){const X=x+g;if(X<0||X>=W)continue;const v=iz(y*W+X);if(z-v>.012&&(z-Math.max(v,.0))*E+2.5>=s)keep[i]=1}for(let s=1;s<=+BY&&!keep[i];s++)for(const g of [-s,s]){const Y=y+g;if(Y<0||Y>=H)continue;const v=iz(Y*W+x);if(z-v>.012&&(z-v)*E*.5+2>=s)keep[i]=1}}
// A small thing that lies on another, as the latch on the frame: the bake looks past both. Green 255 says so, and the page takes what stands next to it
const on=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,z=iz(i);if(!keep[i]||z<.25||z>.36)continue;for(let v=-9;v<=9&&!on[i];v++)for(let u=-9;u<=9;u++){const X=x+u,Y=y+v;if(X<0||X>=W||Y<0||Y>=H)continue;const n=iz(Y*W+X);if(n&&z-n>.006&&z-n<.05&&(!id(i)&&!v||id(i)&&1/dep[i*4]<n-.03)){on[i]=1;break}}}
// and the wood right under the keyboard is black, so there too the page takes the wood beside it
for(let i=0;i<N;i++)if(on[i]||keep[i]&&id(i)&&[2,12,13].includes(Math.round(a1[i*4+3]))&&(i/W|0)>335){keep[i]=0;on[i]=1}
const g=new Uint8Array(N*9),n=keep.reduce((a,v)=>a+v,0);
for(let i=0;i<N;i++){const o=(N+i)*3,p=(N*2+i)*3;if(!keep[i]){g[o]=255;if(on[i])g[o+1]=255;continue}const k=id(i);if(!k)continue;for(let c=0;c<3;c++)g[i*3+c]=Math.round(255*Math.sqrt(Math.min(1,alb[i*4+c]))/3)*3;
 let [x,y,z]=[nrm[i*4],nrm[i*4+1],nrm[i*4+2]];const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}g[o]=Math.round((x*.5+.5)*85)*3;g[o+1]=Math.round((y*.5+.5)*85)*3;g[o+2]=k*16;const d=Math.round(65535*Math.min(1,Math.max(0,(1/dep[i*4]-.22)/.62)));g[p]=d>>8;g[p+1]=d&255}
fs.writeFileSync(`${r2}/geo.png`,png(W,H*3,3,g));execFileSync('cwebp',['-quiet','-lossless','-z','9','-exact',`${r2}/geo.png`,'-o',`${out}/geo2.webp`]);
const names=['sky0','sky1','sky2',...Array.from({length:9},(_,i)=>'sun'+i),'lamp0','lamp1','lamp2','scr0','scr1','scr2'],o=new Uint8Array(N*18*3);
names.forEach((nm,q)=>{const b=rd(r2,nm),v=new Float32Array(N*3),ok=new Uint8Array(N);for(let i=0;i<N;i++)if(keep[i]&&id(i)&&b[i*4+3]){ok[i]=1;for(let c=0;c<3;c++)v[i*3+c]=b[i*4+c]/b[i*4+3]}
 // the light runs on a few points past the band, so that the coder sees no hard edge there; beyond it is flat
 for(let r=0;r<9;r++){const set=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(ok[i])continue;const s=[0,0,0];let k=0;for(const j of [x&&i-1,x<W-1&&i+1,y&&i-W,y<H-1&&i+W])if(j&&ok[j]){for(let c=0;c<3;c++)s[c]+=v[j*3+c];k++}if(k)set.push([i,s.map(a=>a/k)])}for(const [i,s] of set){for(let c=0;c<3;c++)v[i*3+c]=s[c];ok[i]=1}}
 const ox=(q%3)*W,oy=((q/3)|0)*H;for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++)o[((oy+y)*W*3+ox+x)*3+c]=Math.round(255*Math.sqrt(Math.min(1,v[(y*W+x)*3+c]/scale[q])))});
fs.writeFileSync(`${r2}/light.png`,png(W*3,H*6,3,o));execFileSync('cwebp',['-quiet','-q',Q,'-m','6','-sharp_yuv',`${r2}/light.png`,'-o',`${out}/light2.webp`]);
console.log('kept',(n/N*100).toFixed(1),'% of the points; geo2',fs.statSync(`${out}/geo2.webp`).size,'light2',fs.statSync(`${out}/light2.webp`).size);
