// Packs one exported tree (mesh, leaf cut-outs) into tree.bin, which src/tree.js reads: node tree.mjs <folder with heritage-N.json and heritage-atlas.png> <N> [list]
// Deflated. A header, one plane of bytes for each value of the leaf cards (each byte the difference to the one before), the rings of the limbs, the leaf tiles.
import fs from 'node:fs';import zlib from 'node:zlib';import {execFileSync} from 'node:child_process';
const [dir,v,list]=process.argv.slice(2),o=JSON.parse(fs.readFileSync(`${dir}/heritage-${v}.json`)),W=o.wood,Lf=o.leaf,L=64;
const at=(a,i)=>a.slice(3*i,3*i+3),sub=(a,b)=>a.map((x,i)=>x-b[i]),len=a=>Math.hypot(...a),mean=l=>[0,1,2].map(a=>l.reduce((s,p)=>s+p[a],0)/l.length);
// a leaf card is a square: its middle, its size, the normal of its billow and its tone. Which way it is turned about the normal does not show
let cards=[];for(let i=0;i<Lf.positions.length/3;i+=4)cards.push({p:mean([0,1,2,3].map(k=>at(Lf.positions,i+k))),s:len(sub(at(Lf.positions,i+1),at(Lf.positions,i))),n:at(Lf.normals,i),t:Lf.tones[3*i+1]});
// the billows: the cards sit in heaps around the ends of the limbs
const K=30,far=(a,b)=>(a[0]-b[0])**2+1.6*(a[1]-b[1])**2+(a[2]-b[2])**2;let C=[cards[0].p];while(C.length<K){let b=0,w;for(const c of cards){const d=Math.min(...C.map(x=>far(x,c.p)));if(d>b){b=d;w=c.p}}C.push(w)}
for(let r=0;r<25;r++){for(const c of cards)c.b=C.reduce((m,x,i)=>far(x,c.p)<far(C[m],c.p)?i:m,0);C=C.map((x,i)=>{const l=cards.filter(c=>c.b==i);return l.length?mean(l.map(c=>c.p)):x})}
if(list)C.map((c,i)=>[i,...c.map(x=>+x.toFixed(1)),cards.filter(x=>x.b==i).length]).sort((a,b)=>b[2]-a[2]).forEach(x=>console.log(x.join('\t')));
// the limbs: every tube of the export is a row of rings; the roots stay behind the sill. The two stems meet in a collar, which gets a slope instead of a step
const f=[...Array(W.positions.length/3).keys()],root=x=>{while(f[x]!=x)x=f[x]=f[f[x]];return x};for(let i=0;i<W.indices.length;i+=3){f[root(W.indices[i])]=root(W.indices[i+1]);f[root(W.indices[i+1])]=root(W.indices[i+2])}
const parts={};f.forEach((_,i)=>(parts[root(i)]??=[]).push(i));const tubes=[];for(const l of Object.values(parts)){const m=l.length>70?11:5;if(l.length==45)continue;const T=[];for(let i=0;i+m<=l.length;i+=m){const r=l.slice(i,i+m-1).map(k=>at(W.positions,k)),c=mean(r);T.push([...c,r.reduce((s,p)=>s+len(sub(p,c)),0)/r.length])}
 const top=Math.max(...T.map(r=>r[1]));if(top>21)continue;if(l.length==176)for(const r of T)r[3]*=.60+.40*Math.min(1,Math.max(0,(r[1]-4)/3));tubes.push(T)}
// the low limb of the Tembusu: in the model it leaves the trunk level, thick and bare, and from here it looks like a log in the air. It starts lower, climbs in a bow, gets thin and carries sprigs
{const T=tubes.find(t=>t.length==13&&t[0][1]<14&&t[12][0]-t[0][0]>6&&t[0][3]>.40);if(!T)throw new Error('the low limb is not there');T.forEach((r,i)=>{const s=i/12;r[1]-=1.75*Math.pow(1-s,1.6)-.55*Math.sin(Math.PI*s)*s;r[3]*=.74-.30*s});
 for(let k=0;k<46;k++){const h=n=>{const x=Math.sin(k*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)},s=.26+.60*h(1),i=Math.min(11,Math.floor(s*12)),q=T[i].map((x,j)=>x+(T[i+1][j]-x)*(s*12-i)),up=h(2)<.68,n=[h(3)-.5,up?.9:.15,.5+h(4)*.5],l=len(n);cards.push({p:[q[0]+(h(5)-.5)*.7,q[1]+(up?.15+.95*h(6)*(1.1-Math.abs(s-.55)):-.75*h(6)),q[2]+(h(7)-.4)*.8],s:.8+.5*h(8),n:n.map(x=>x/l),t:.45+.4*h(9),b:C.reduce((m,x,j)=>far(x,q)<far(C[m],q)?j:m,0),keep:1})}}
// The frame: the left third of the crown lies behind the wall, and some billows at the right give way to the sky and the towers. The trees far away use every fourth card of all
const GONE=JSON.parse(process.env.GONE||'[0,9,16,21,29]'),CUT=-6.5;cards.sort((a,b)=>a.b-b.b||a.p[1]-b.p[1]);cards.forEach((c,i)=>{c.near=c.keep||c.p[0]>CUT&&!GONE.includes(c.b);c.far=i%4==0});
const G=[cards.filter(c=>c.near&&!c.far),cards.filter(c=>c.near&&c.far),cards.filter(c=>!c.near&&c.far)];
const mort=(c)=>{let r=0;const q=c.p.map(x=>Math.floor((x+16)*.8));for(let b=5;b>=0;b--)for(const a of [1,0,2])r=r*2+(q[a]>>b&1);return r};for(const g of G)g.sort((a,b)=>a.b-b.b||mort(a)-mort(b));cards=G.flat();
const all=[...cards.map(c=>c.p),...tubes.flat().map(r=>r.slice(0,3))],lo=[0,1,2].map(a=>Math.min(...all.map(p=>p[a]))),hi=[0,1,2].map(a=>Math.max(...all.map(p=>p[a])));
const q=(x,a,n)=>Math.round((x-lo[a])/(hi[a]-lo[a])*n),oct=N=>{const s=N.reduce((a,b)=>a+Math.abs(b),0);N=N.map(x=>x/s);if(N[1]<0)N=[(1-Math.abs(N[2]))*(N[0]<0?-1:1),N[1],(1-Math.abs(N[0]))*(N[2]<0?-1:1)];return[N[0],N[2]].map(x=>Math.round((x*.5+.5)*31))};
const planes=[],plane=(l,g)=>planes.push(Uint8Array.from(l,g));for(let a=0;a<3;a++){plane(cards,c=>q(c.p[a],a,511)>>1);plane(cards,c=>q(c.p[a],a,511)&1)}
plane(cards,c=>oct(c.n)[0]);plane(cards,c=>oct(c.n)[1]);plane(cards,c=>Math.round(Math.min(1,c.s/2.6)*15));plane(cards,c=>Math.round(Math.sqrt(Math.min(1,c.t/1.44))*15));plane(cards,c=>c.b);
const rings=tubes.flat();for(let a=0;a<3;a++){plane(rings,r=>q(r[a],a,4095)>>4);plane(rings,r=>q(r[a],a,4095)&15)}plane(rings,r=>Math.min(255,Math.round(r[3]*150)));
// two leaf tiles, one above the other: cover and shade, four bits each
const px=execFileSync('magick',[`${dir}/heritage-atlas.png`,'-crop','256x512+512+0','+repage','-filter','box','-resize',`${L}x${2*L}!`,'-depth','8','rgba:-'],{maxBuffer:1e8});
const leafs=Uint8Array.from({length:2*L*L},(_,k)=>(px[4*k+3]>>4)<<4|px[4*k+1]>>4);
const delta=a=>Uint8Array.from(a,(x,i)=>x-(i?a[i-1]:0)),head=new ArrayBuffer(48);new Uint16Array(head,0,8).set([...G.map(g=>g.length),tubes.length,rings.length,L]);new Float32Array(head,16,6).set([...lo,...hi]);
const best=planes.map(p=>{const d=delta(p),z=x=>zlib.deflateRawSync(x,{level:9}).length;return z(d)<z(p)?[1,...d]:[0,...p]});
const raw=Buffer.concat([new Uint8Array(head),Uint8Array.from(tubes,t=>t.length),...best.map(b=>Uint8Array.from(b)),leafs].map(b=>Buffer.from(b))),z=zlib.deflateRawSync(raw,{level:9,memLevel:9});
fs.writeFileSync(new URL('../tree.bin',import.meta.url),z);console.log('cards',G.map(g=>g.length).join(' '),'tubes',tubes.length,'rings',rings.length,'raw',raw.length,'packed',z.length,'planes',best.map(b=>zlib.deflateRawSync(Uint8Array.from(b)).length).join(' '));
