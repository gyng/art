// What the monitor and the newspaper show
import {cl,ss,hs} from './maths.js';
import {phase,draw} from './notice.js';
// ---- the screen: a session that goes on, line by line
const SW=112,SH=62,ROW=6,ROWS=9,INK=[[192,132,252],[253,186,116],[134,239,172],[232,226,236],[125,211,252],[150,120,190]];
const prog=t=>t*1.45+1.25*Math.sin(t*1.05)+.35*Math.sin(t*2.7);
const done=new Set();const line=id=>{const k=done.has(id)?9:((id%13)+13)%13;if(k==9)return{ok:1,ind:0,w:[[0,88,2]]};if(k==10||k==5)return{w:[],ind:0};const ind=Math.floor(hs(id,1)*3.4)*5,w=[];let p=0;const n=1+Math.floor(hs(id,2)*4);for(let q=0;q<n;q++){const l=5+Math.round(hs(id,q+3)*17);if(p+l+ind>90)break;w.push([p,l,q?Math.floor(hs(id,q+9)*6):(k==8?1:Math.floor(hs(id,9)*6))]);p+=l+3}return{w,ind}};
// the figures 0 to 9, three by five points
const NUM=[31599,11415,29671,29647,23497,31183,31215,29257,31727,31695];
const LUT=Float32Array.from({length:256},(_,i)=>Math.pow(i/255,2.2));
// a click on the glass pushes some rows aside for a moment
const shake=(to,j,t)=>{if(j<.02)return;const p=Math.floor(t*24),row=new Uint32Array(SW);for(let y=0;y<SH;y++){const r=hs(y>>2,p);if(r>j*.8)continue;const k=Math.round((hs(y>>2,p+7)-.5)*j*22);row.set(to.subarray(y*SW,y*SW+SW));for(let x=0;x<SW;x++)to[y*SW+x]=row[cl(x+k,0,SW-1)]}};
// fx: r speed of the computer 0..1, g lines that turned green from below 0..1, a amber line
// A picture of the empty screen is copied, and only the bars go on top as whole points. When nothing has changed since the last call it says so (same)
const px=(c,a,hot)=>((hot?255:60)<<24|c[2]*a<<16|c[1]*a<<8|c[0]*a)>>>0,EMPTY=new Uint32Array(SW*SH),P=INK.map(c=>px(c,1,1)),AMB=[253,186,116],LIN=[...INK,AMB].map(c=>c.map(v=>Math.pow(v/255,2.2)));
{const put=(x,y,c)=>{EMPTY[y*SW+x]=c};for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)put(x,y,px(y<5?[46,34,70]:x<7?[30,22,48]:[22,16,38],1,0));for(let q=0;q<3;q++)for(let a=0;a<2;a++)put(3+q*4,2,px(INK[q],.7,1));for(let q=0;q<6;q++)for(let a=2;a<5;a++)put(a,10+q*7,px(q==2?INK[0]:[88,70,120],1,q==2))}
const DIM=px([80,64,108],1,0),DARK=px([24,60,40],1,1),WHITE=px([255,255,255],1,1),HOUR=px([214,200,236],1,1),RED=px([248,92,84],1,1),OFF=px([70,54,96],1,0),AMBER=px(AMB,1,1);
function drawScreen(d,t,on,sk=0,fx={r:0,g:0,a:0,h:-1}){const jk=fx.j>.02?Math.floor(t*24)+'j':'';
 if(fx.n){const m=drawScreen.m,key=[fx.n.kind,fx.n.text,fx.n.small,phase(fx.n),jk].join(),to=d.w32??=new Uint32Array(d.buffer);if(m&&m.d===d&&m.key==key)return{same:true,sum:m.sum,flash:0};draw(to,SW,SH,fx.n);shake(to,fx.j||0,t);
  const s=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<SW*SH*4;i+=4)if(d[i+3]>200){const z=s[Math.min(2,Math.floor(i/4/SW/SH*3))];z[0]+=LUT[d[i]];z[1]+=LUT[d[i+1]];z[2]+=LUT[d[i+2]]}const sum=s.map(z=>z.map((v,i)=>(v/(SW*SH/3)*3.4+[.020,.012,.040][i])*on));drawScreen.m={d,key,sum};return{same:false,sum,flash:0}}
 const T=prog(t)+sk,n0=Math.floor(T),f=T-n0,sum=[[0,0,0],[0,0,0],[0,0,0]],sc=fx.r>.35?Math.round((1-f)*ROW):f<.22?Math.round((1-f/.22)*ROW):0,vis=cl((f-.12)*1.35)*96,blink=f>.9||Math.sin(t*9)>-.4,sm=fx.r>.45?1:0,gauge=fx.r>.02?Math.ceil(fx.r*10.4-.2):0,min=fx.h>=0?Math.floor(fx.h*60+.01)%1440:-1,green=fx.g>0?SH*(1-fx.g*1.12):999;
 const key=[n0,sc,Math.ceil(vis),blink,sm,gauge,fx.r>.02,min,Math.floor(green),fx.a>0,done.size,jk].join(),m=drawScreen.m,same=!!m&&m.d===d&&m.key==key,to=same?null:d.w32??=new Uint32Array(d.buffer);if(to)to.set(EMPTY);
 const bar=(x,y,n,c)=>{if(y<0||y>=SH)return;const o=y*SW,e=Math.min(SW,x+n);for(let i=x;i<e;i++)to[o+i]=c};
 let flash=0;for(let k=0;k<=ROWS;k++){const id=n0-ROWS+k,L=line(id),y=8+(k-1)*ROW+sc,cur=k==ROWS;if(y<6||y>SH-4)continue;if(to&&!L.ok&&L.w.length)bar(10,y+1,2,DIM);
   for(const [p,l,c] of L.w){const m=Math.min(l,(cur?vis:999)-p-L.ind),amb=fx.a>0&&k==ROWS-1,ci=amb?6:y>green?2:c,n=Math.ceil(m);if(to&&n>0)for(let b=L.ok?-1:-sm;b<(L.ok?4:3+sm);b++){bar(15+L.ind+p,y+b,n,ci==6?AMBER:P[ci]);if(L.ok&&b>-1&&b<3)for(let i=4;i<34&&i<n;i++)if(i%7<5)bar(15+L.ind+p+i,y+b,1,DARK)}const z=sum[Math.min(2,Math.floor(y/SH*3))],a=Math.max(0,m)*(L.ok?5:3),v=LIN[ci];for(let q=0;q<3;q++)z[q]+=v[q]*a}
   const e=L.w.at(-1)||[0,0];if(to&&cur&&blink&&(vis>=e[0]+e[1]||!vis)){const x=17+L.ind+(vis?e[0]+e[1]:0);for(let b=-1;b<4;b++)bar(x,y+b,2,WHITE)}
   if(L.ok){const age=T-id-.15;if(age>0)flash=Math.max(flash,Math.exp(-age*1.1)*ss(0,.25,age))}}
 // the gauge: ten small bars that run into the red
 if(to&&fx.r>.02)for(let i=0;i<10;i++)for(let b=0;b<(i>7?4:3);b++)bar(78+i*3,3-b,2,i<gauge?i<5?P[2]:i<8?P[1]:RED:OFF);
 // the real hour, when the scene follows it
 else if(to&&min>=0){let x=88;for(const n of [min/600|0,(min/60|0)%10,-1,(min%60)/10|0,min%10]){for(let b=0;b<5;b++)for(let a=0;a<3;a++)if(n<0?a==0&&b%2:NUM[n]>>(14-b*3-a)&1)bar(x+a,1+b,1,HOUR);x+=n<0?2:4}}
 if(to&&jk)shake(to,fx.j,t);drawScreen.m={d,key};return{same,sum:sum.map(s=>s.map((v,i)=>(v/(SW*SH/3)*3.4+[.020,.012,.040][i])*on)),flash}}

// ---- the newspaper, 72 by 18 points for each page: a head, a heavy line, a photo, columns and the fold. Lines that look like print; no letter and no name in it
function news(d,o,n){const set=(x,y,c)=>{if(x<0||y<0||x>71||y>17)return;const k=((o+y)*72+x)*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255},r=(a,b)=>hs(n*37+a,b+61),ink=[58,46,54],grey=[150,136,122];
 for(let y=0;y<18;y++)for(let x=0;x<72;x++){const v=1-.05*r(x>>2,y>>1)-(x==38?.10:0);set(x,y,[232*v,222*v,198*v])}
 let y0=1;if(n%4==0){for(let x=13;x<59;x++)if(x!=26&&x!=27&&x!=44&&x!=45)for(let y=1;y<4;y++)set(x,y,[38,30,46]);for(let x=2;x<70;x++)set(x,5,grey);y0=6}
 // a photo with a low sun, water or towers, in the ink of the paper
 const pw=20+Math.floor(r(1,1)*9),px=r(2,1)<.5?3:69-pw,ph=16-y0-(n%4?2:3),py=y0+(n%4?1:3);const hd=n%4?0:1;for(let j=0;j<2-(n%4?1:0);j++)for(let x=3;x<69;x++)if(hd&&r(x>>2,9)>.16&&x%9)set(x,y0+j,ink);
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const u=x/pw,v=y/ph,tw=1-v<.25+.55*r(Math.floor(u*7),n+3)&&n%3!=1,sun=Math.hypot((u-.68)*pw,(v-.35)*ph*2)<2.6;set(px+x,py+y,tw?[70,56,74]:sun?[236,214,178]:v>.7?[112,96,112]:[176-60*v,150-50*v,150-30*v])}
 const a=px<9?px+pw+2:3,b=px<9?69:px-2;for(let c=a;c<b-5;c+=11)for(let y=y0+(n%4?1:3);y<17;y++)if(y%2||r(y,c)>.8)for(let x=c;x<Math.min(b,c+9-(r(y,c+1)<.25?4:0));x++)set(x,y,r(x>>1,y+c)<.14?[205,194,172]:grey)}

// ---- the four letters, three by five points
const LET={m:[[0,1],[0,2],[0,3],[0,4],[1,1],[2,2],[2,3],[2,4],[3,1],[4,2],[4,3],[4,4]],e:[[1,1],[0,2],[2,2],[0,3],[1,3],[2,3],[0,4],[1,5],[2,5]],o:[[1,1],[0,2],[2,2],[0,3],[2,3],[1,4]],w:[[0,1],[0,2],[0,3],[1,4],[2,3],[2,2],[3,4],[4,1],[4,2],[4,3]]};LET.e=[[0,1],[1,1],[0,2],[2,2],[0,3],[1,3],[0,4],[1,4],[2,4]];
export {SW,SH,prog,done,drawScreen,news,LET};
