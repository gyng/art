// Small helpers: numbers, vectors, colours and the noise that the shaders use too
const cl=(a,l=0,u=1)=>Math.max(l,Math.min(u,a)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),mul=(a,k)=>a.map(v=>v*k),fr=x=>x-Math.floor(x);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const hs=(x,y=0)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;h^=h>>>16;return (h&0xffffff)/16777216};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const roty=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*p[0]+s*p[2],p[1],-s*p[0]+c*p[2]]};
const mm=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const lin=c=>c.map(v=>Math.pow(v,2.2)),RAMP=[[11,10,20],[31,23,62],[76,48,130],[158,70,140],[234,104,84],[251,164,92],[255,236,190]].map(c=>c.map(v=>v/255)),ramp=s=>{s=cl(s,0,5.999);const i=s|0;return mx(RAMP[i],RAMP[i+1],s-i)};
export {cl,ss,mx,mul,fr,add,sub,dot,cross,nrm,hs,vn,roty,mm,lin,ramp};
