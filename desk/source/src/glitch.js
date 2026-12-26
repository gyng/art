// The start, while the driver builds the scene: the still as a picture that is not received well yet. First in two dark tones, then its colours come block by block, as far as the work has come, and the monitor on it shows a bar.
// It is drawn without WebGL, in coarse steps, so a page that is held for a moment does not show it. Only narrow rows move and nothing flashes over the whole picture
const bay=(x,y)=>{let v=0;for(let b=0;b<3;b++){const a=x>>b&1,c=y>>b&1;v|=((a^c)<<5-2*b)|(c<<4-2*b)}return(v+.5)/64},TH=Float32Array.from({length:64},(_,i)=>bay(i&7,i>>3));
const hash=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const DARK=[9,9,11],DIM=[48,30,58],LINE=[139,240,160],STEP=80;
// how much of the picture stands there after a part k of the work; and the rows that slip in step n: from, to, how far, and how far red and blue part
export const known=(x,y,k)=>hash(x>>4,(y>>3)+977)<k;
export const slips=(n,h,wild)=>{const o=[];if(!wild&&hash(n>>2,5)<.35)return o;const m=wild?7:1+Math.floor(hash(n,1)*3);for(let i=0;i<m;i++){const y=Math.floor(hash(n,10+i)*h),t=2+Math.floor(hash(n,30+i)*(wild?26:12)),d=Math.round((hash(n,50+i)-.5)*(wild?70:28));o.push([y,Math.min(h,y+t),d,1+Math.floor(hash(n,70+i)*4)])}return o};
// img: the still. at(): the part of it that shows. work(): 0 to 1. wild(): the scene comes in. go(): it may move. sign: the place of the monitor on the still
export function glitch(img,{at,work,wild,go,sign}){
 const e=document.createElement('canvas'),x=e.getContext('2d',{willReadFrequently:true}),t0=performance.now();e.style.cssText='position:absolute;left:0;top:0;image-rendering:pixelated';let k=0,key='',src=null,out=null,seen=false;
 const draw=()=>{const {w,h,c,crop}=at(),now=[w,h,...crop].join();if(key!=now){key=now;e.width=w;e.height=h;x.fillStyle='#09090b';x.fillRect(0,0,w,h);x.drawImage(img,-crop[0],-60-crop[1],640,636);src=x.getImageData(0,0,w,h).data;out=x.createImageData(w,h)}
  e.style.width=w*c+'px';e.style.height=h*c+'px';
  // the bar never goes back, and it always creeps a little, so one sees that it goes on
  const to=work();k=Math.min(1,Math.max(k,k+(to-k)*.3,Math.min(k+.0012,to+.06)));const n=Math.floor((performance.now()-t0)/STEP),W=wild(),o=out.data,S=slips(n,h,W);
  for(let y=0;y<h;y++){let d=0,s=0;for(const b of S)if(y>=b[0]&&y<b[1]){d=b[2];s=b[3]}const Y=y*w;
   for(let q=0;q<w;q++){const a=(q+d%w+w)%w,i=(Y+a)*4,j=(Y+q)*4;if(known(a+crop[0]+512,y+crop[1]+512,.04+k*.96)){o[j]=src[(Y+(a+s)%w)*4];o[j+1]=src[i+1];o[j+2]=src[(Y+(a-s+w)%w)*4+2]}
    else{const l=(src[i]*.3+src[i+1]*.59+src[i+2]*.11)/150,z=l>TH[(q&7)+(y&7)*8]?DIM:DARK;o[j]=z[0];o[j+1]=z[1];o[j+2]=z[2]}o[j+3]=255}}
  // the monitor: a frame with cells
  const [sx,sy,sw,sh]=sign,X=sx-crop[0],Z=sy-crop[1],bw=Math.min(68,sw-12),bx=X+(sw-bw>>1),by=Z+(sh>>1)-4,put=(u,v,p)=>{if(u<0||v<0||u>=w||v>=h)return;const j=(v*w+u)*4;o[j]=p[0];o[j+1]=p[1];o[j+2]=p[2]};
  for(let v=0;v<sh;v++)for(let u=0;u<sw;u++)put(X+u,Z+v,[20,15,34]);let off=0;for(const b of S)if(by+4>=b[0]&&by+4<b[1])off=Math.sign(b[2])*2;
  for(let v=0;v<9;v++)for(let u=0;u<bw;u++){const edge=v==0||v==8||u==0||u==bw-1,cell=v>1&&v<7&&u>1&&u<bw-2&&(u-2)%4<3&&(u-2)/(bw-4)<k;if(edge||cell)put(bx+u+(v>3?off:0),by+v,edge?[92,72,120]:LINE)}
  x.putImageData(out,0,0)};
 const tick=()=>{if(seen&&!e.isConnected)return;seen=e.isConnected;if(go()&&!document.hidden)draw();setTimeout(tick,STEP)};draw();setTimeout(tick,STEP);return e}
