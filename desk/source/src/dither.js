// Other looks than our own: a list of colours, and a table of thresholds. Nothing here runs until somebody picks one
const lab=h=>{const c=[0,2,4].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2)),[l,m,s]=[[.4122,.5363,.0515],[.2119,.6807,.1074],[.0883,.2817,.6300]].map(r=>Math.cbrt(r[0]*c[0]+r[1]*c[1]+r[2]*c[2]));return[.2105*l+.7936*m-.0041*s,1.9780*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
const rgb=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255),luma=c=>.3*c[0]+.59*c[1]+.11*c[2],hexOf=c=>c.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
// a palette from a text or a list of hex colours: the colours, the nearest one for each tone of the leaves, and the brightest one that a white name can stand on
export function palette(v,leaves){const h=(typeof v=='string'?v.trim().split(/\s+/):v).map(x=>x.replace('#','').toLowerCase());if(h.length<2||h.length>52||!h.every(x=>/^[0-9a-f]{6}$/.test(x)))throw Error('palette: 2 to 52 colours like 1d2b53');
 const L=h.map(lab),near=c=>{const t=lab(hexOf(c));let b=0,e=9;L.forEach((q,i)=>{const d=(q[0]-t[0])**2+(q[1]-t[1])**2+(q[2]-t[2])**2;if(d<e){e=d;b=i}});return rgb(h[b])},dark=h.map(rgb).sort((a,b)=>luma(a)-luma(b));
 return{pal:h.map(rgb),leaf:leaves.map(near),shade:dark.filter(c=>luma(c)<.36).pop()||dark[0]}}
// thresholds as ranks 0..1, a square that repeats; it stays on the screen, so nothing crawls: width, height, values
const rank=v=>{const o=[...v.keys()].sort((a,b)=>v[a]-v[b]),r=new Float32Array(v.length);o.forEach((i,k)=>r[i]=(k+.5)/v.length);return r};
export const DITHER={
 none:()=>[1,1,[.5]],
 coarse:()=>[2,2,[.125,.625,.875,.375]],
 lines:()=>[1,4,[.125,.625,.375,.875]],
 dots:()=>{const v=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)v.push(Math.cos((x+y)*Math.PI/4)+Math.cos((x-y)*Math.PI/4)+x*1e-4+y*1e-5);return[8,8,rank(v)]},
 // white noise loses its slow waves and is ranked again, many times: points that keep their distance
 blue:()=>{const n=64;let s=7,v=Float32Array.from({length:n*n},()=>(s=s*16807%2147483647)/2147483647);const K=[-4,-3,-2,-1,0,1,2,3,4],g=K.map(k=>Math.exp(-k*k/7.2)),sum=g.reduce((a,b)=>a+b),t=new Float32Array(n*n),w=new Float32Array(n*n);
  for(let r=0;r<24;r++){for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(const k of K)a+=v[y*n+(x+k+n)%n]*g[k+4];t[y*n+x]=a/sum}for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(const k of K)a+=t[(y+k+n)%n*n+x]*g[k+4];w[y*n+x]=v[y*n+x]-a/sum}v=rank(w)}return[n,n,v]}};
