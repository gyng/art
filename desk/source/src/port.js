// The second view: the container port of Pasir Panjang, seen from a block on the hill. It fills the same sheets as skyline.js, so the shader, the weather and the light stay the same.
// The port is built in metres and projected by the camera of the room: s runs along the quay away from us, n from the yard across the quay to the ship, y up from the quay
import {hs,cl} from './maths.js';import {ships,ground,towers,SHIP} from './skyline.js';
// the map of heights begins at LS along and LN across the quay; CRANES: where the cranes stand, a negative one has its boom up
export const SW=800,ROWS=360,SH_=ROWS+112,LS=-300,LN=-300,CRANES=[26,192,-275,350,450,-560,690];
const W=720,H=176,EYE_=38,X0=60,D0=410,A=[-.545,.839],N=[.839,.545];
// the paints, see PORT in shaders.js
export const PT={slab:0,road:1,blue:2,green:3,yellow:4,white:5,hull:6,keel:7,box:8,bus:15};
export function port(){let done=false;const n4=W*H,d=new Uint8Array(n4*3*4),zb=new Float32Array(n4);
 // For the shadows (LAND in shaders.js). Above: the yard from the air, how high it is built up, a cell is 1.5 m, 255 is 60 m. Below: the shape of a quay crane from its side, a cell is a metre; r: the frames of its legs, g: the boom and its stays between them, b: the same with the boom up
 const lie=new Uint8Array(SW*SH_*4),high=(s,n,S,M,h)=>{for(let j=Math.round((n-LN)/1.5);j<Math.round((n+M-LN)/1.5);j++)for(let i=Math.round((s-LS)/1.5);i<Math.round((s+S-LS)/1.5);i++)if(i>=0&&j>=0&&i<SW&&j<ROWS){const o=(j*SW+i)*4;lie[o]=Math.max(lie[o],h/60*255)}};
 const shape=(a,b,c,w=1)=>{const k=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))*2;for(let i=0;i<=k;i++){const x=Math.floor(a[0]+(b[0]-a[0])*i/k+60),y=Math.floor(a[1]+(b[1]-a[1])*i/k);for(let j=-1;j<=w;j++)for(let e=0;e<=w;e++)if(x+j>=0&&x+j<128&&y+e>=0&&y+e<112)lie[((ROWS+y+e)*SW+x+j)*4+c]=255}};
 // lim: for each layer the part where things move (R below). They draw only there, because only that is wiped and sent again
 let lim=null;const off=(l,x,y)=>lim&&(x<lim[l][0]||y<lim[l][1]||x>=lim[l][2]||y>=lim[l][3]);
 const put=(l,x,y,f,s=0,b=0,a=255)=>{x=Math.round(x)+32;y=Math.round(y)-118;if(x<0||y<0||x>=W||y>=H||off(l,x,y))return;const o=((l*H+y)*W+x)*4;d[o]=f;d[o+1]=s*255;d[o+2]=b;d[o+3]=a};
 const box2=(l,x,y,g,e,f,s=0,b=0)=>{for(let j=0;j<e;j++)for(let i=0;i<g;i++)put(l,x+i,y+j,f,s,b)};
 const cam=(s,n,y)=>{const Z=D0+A[1]*s+N[1]*n;return[328+460*(X0+A[0]*s+N[0]*n)/Z+32,178+460*(EYE_-y)/Z-118,1/Z,s,n,y]};
 // the lamps on tall masts, that light the yard at night
 const MAST=[[-150,-141],[-150,-77],[-20,-141],[-20,-45],[110,-110],[110,-45],[-175,30],[-150,95],[250,-77],[400,-77],[60,-215]];
 const flood=(s,n,y,f)=>{let v=0;for(const[a,b]of MAST){const e=[a-s,b-n,34-y],q=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=Math.sqrt(q);if(r>150)continue;const c=f==0?e[2]/r:f==1?-e[1]/r:-e[0]/r;v+=Math.max(c,.10)*900/(q+500)}return cl(v,0,1)};
 // a dot of the port: the paint, how it varies, the side it shows (0 up, 1 to the yard, 2 to us along the quay, 3 a thin bar) with the light of the masts on it, and how far it is
 const dot=(i,iz,p,v,f,L)=>{if(iz<=zb[i]||off(1,i%W,i/W|0))return;zb[i]=iz;const o=(n4+i)*4;d[o]=32+p;d[o+1]=cl(v,0,1)*255;d[o+2]=f|Math.round(L*63)<<2;d[o+3]=cl(1/iz/1500,0,1)*255};
 const tri=(a,b,c,f,ink)=>{const D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-6)return;const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((x+.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+.5-a[1]))/D,v=((b[0]-a[0])*(y+.5-a[1])-(x+.5-a[0])*(b[1]-a[1]))/D,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;const iz=a[2]*w+b[2]*u+c[2]*v,i=y*W+x;if(iz<=zb[i])continue;const g=k=>(a[k]*a[2]*w+b[k]*b[2]*u+c[k]*c[2]*v)/iz,s=g(3),n=g(4),h=g(5),[p,q]=ink(s,n,h,f);dot(i,iz,p,q,f,flood(s,n,h,f))}};
 const quad=(a,b,c,e,f,ink)=>{const p=[a,b,c,e].map(q=>cam(...q));tri(p[0],p[1],p[2],f,ink);tri(p[0],p[2],p[3],f,ink)};
 const solid=(s,n,y,S,M,Y,ink,low=true)=>{const i=typeof ink=='function'?ink:()=>[ink,.5];if(!done&&low&&y<16)high(s,n,S,M,y+Y);if(y+Y<EYE_)quad([s,n,y+Y],[s+S,n,y+Y],[s+S,n+M,y+Y],[s,n+M,y+Y],0,i);quad([s,n,y],[s+S,n,y],[s+S,n,y+Y],[s,n,y+Y],1,i);quad([s,n,y],[s,n+M,y],[s,n+M,y+Y],[s,n,y+Y],2,i)};
 // a bar of steel, w points wide
 const bar=(a,b,p,v=.5,w=1)=>{const P=cam(...a),Q=cam(...b),k=Math.max(1,Math.ceil(Math.max(Math.abs(P[0]-Q[0]),Math.abs(P[1]-Q[1]))));for(let i=0;i<=k;i++){const t=i/k,x=Math.floor(P[0]+(Q[0]-P[0])*t),y=Math.floor(P[1]+(Q[1]-P[1])*t),q=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t);for(let j=0;j<w;j++)if(x+j>=0&&x+j<W&&y>=0&&y<H)dot(y*W+x+j,(P[2]+(Q[2]-P[2])*t)*1.004,p,v,3,Math.min(1,flood(...q,1)+.25*flood(...q,2)))}};
 const light=(s,n,y,f,v)=>{const p=cam(s,n,y),x=Math.floor(p[0]),q=Math.floor(p[1]),i=q*W+x;if(x<0||q<0||x>=W||q>=H||off(1,x,q)||p[2]*1.01<zb[i])return;zb[i]=p[2]*1.01;put(1,x-32,q+118,f,v)};
 const col=(i,j)=>{const h=hs(i,j);return PT.box+(h<.24?0:h<.44?1:h<.56?2:h<.70?3:h<.82?4:h<.93?5:6)};
 // boxes in stacks: each box has a colour of its own, and a dark line between two tiers where they are near
 const stack=(s,n,y,S,M,t,id,c0=col(id,3))=>solid(s,n,y,S,M,t*2.6,(a,b,h,f)=>{const k=f==0?t-1:cl(Math.floor((h-y)/2.6),0,t-1),r=(h-y)/2.6-k;const own=hs(id,k+5)<.16;return[own?col(id*7+k,id+k*31):c0,f==0?.66:(r<.30?.12:.52)+.14*hs(id,k)]});

 // ---- far: the refinery on its island, green islands, ships at anchor
 const W0=183,far_=towers((l,x,y,...a)=>put(0,x,y,...a),(l,...a)=>box2(0,...a));for(const[x,g,t,k]of[[232,7,171,0],[240,6,166,1],[247,8,161,2],[256,6,169,0],[263,7,158,4],[271,8,164,5],[280,6,160,3],[287,8,167,0],[297,6,172,1],[305,9,170,2],[316,7,175,0]])far_(0,x,g,t,k,.5,183);
 for(let x=262;x<338;x++)for(let k=1;k<=1+2.6*Math.sin((x-262)/76*3.14)+hs(x>>2,3)*1.2;k++)put(0,x,W0-k,20,.2+.4*hs(x>>1,k));for(let x=150;x<240;x++)for(let k=1;k<=2+3*Math.sin((x-150)/90*3.14);k++)put(0,x,W0-k,20,.2+.4*hs(x>>1,k));
 for(let x=384;x<560;x++){put(0,x,W0-1,1);if(hs(x>>2,8)<.4)put(0,x,W0-2,20,.3)}
 for(let i=0;i<24;i++){const x=388+i*7+Math.floor(hs(i,1)*3),k=hs(i,2);if(k<.5){const g=4+(hs(i,3)*3|0),e=2+(hs(i,4)*2|0);box2(0,x,W0-1-e,g,e,21,.75);box2(0,x,W0-1-e,1,e,21,.3);if(hs(i,5)<.5)put(0,x+g-1,W0-2-e,11,.2)}else{const e=5+(hs(i,6)*8|0);box2(0,x+1,W0-1-e,k>.8?2:1,e,1);if(k>.66)box2(0,x+3,W0-e+2,1,e-3,2);for(let j=2;j<e;j+=2)if(hs(i,j+20)<.75)put(0,x+1,W0-1-j,11,.2);if(e>8)put(0,x+1,W0-2-e,5,hs(i,9))}}
 const FL=[419,W0-17];box2(0,FL[0],FL[1]+1,1,16,1);const ship=ships((x,y,f,s,b)=>put(0,x,y,f,s,b));ship(392,190,28,'box',1,-1);ship(352,185,20,'tank',2);ship(236,185,20,'bulk',3);ship(SHIP[0],SHIP[1],20,'tank',4);

 // ---- the ground of the port: slabs of concrete, roads between the blocks, the yellow line at the edge of the quay
 const lane=n=>{const k=((n+30)%32+32)%32;return k>21},slab=(s,n)=>{const e=n>-34&&n<0?.62:.46;if(s<-1&&n>-162&&n<62)return[PT.slab,.58];if((n<-34||s<-70)&&(lane(n)||((s+235)%150+150)%150>128))return[PT.road,.42+.12*hs(Math.floor(s/7),Math.floor(n/3))];return[PT.slab,e+.10*hs(Math.floor(s/12),Math.floor(n/12))]};
 // in tiles, because a sheet that reaches behind the eye would lie over everything
 for(let s=-300;s<900;s+=s<-70?23:s<0?70:60)for(let n=-420;n<(s<-70?330:0);n+=30){const S=s<-70?23:s<0?70:60;if(D0+A[1]*s+N[1]*n>45)quad([s,n,0],[s+S,n,0],[s+S,n+30,0],[s,n+30,0],0,slab)}
 quad([-70,0,-5],[900,0,-5],[900,0,0],[-70,0,0],1,()=>[PT.road,.1]);
 // rails and painted lines as bars, because they are thinner than a point
 const line=(a,b,p,v)=>{const k=12;for(let i=0;i<k;i++)bar([a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k,.5],[a[0]+(b[0]-a[0])*(i+1)/k,a[1]+(b[1]-a[1])*(i+1)/k,.5],p,v)};
 line([-68,-1],[700,-1],PT.yellow,.5);line([-68,-33],[700,-33],PT.road,.35);line([-68,-1],[-68,240],PT.yellow,.5);for(const n of[-66,-98])line([-190,n],[-4,n],PT.white,.2);
 // the yard: blocks of boxes, seven wide, with the big cranes that stand over them
 const block=(s0,n0,k)=>{for(let b=0;b<9;b++)for(let r=0;r<7;r++){const v=hs(b+k*17,r+k*5),t=hs(b,k+70)<.12?0:1+Math.floor(4.4*(.25+.75*hs(b>>1,k*3+9))*(.80+.20*v)+.3);if(t)stack(s0+b*13.4,n0+r*2.8,0,12.2,2.5,Math.min(5,t),k*97+b*11+r*3,col(k*5+(b/3|0),r>>2))}};let kb=0;
 for(let s=-235;s<760;s+=150)for(let n=-190;n<=-62;n+=32){++kb;if(s>0||n<-180)block(s,n+.6,kb)}for(let n=66;n<240;n+=32)block(-235,n+.6,++kb);
 // the open place in front of the quay, where the shadows of the cranes lie. Some trailers wait on it
 for(const[s,n,k]of[[-118,-120,1],[-118,-113,2],[-118,-106,0],[-60,-140,3],[-60,-133,1],[-176,-40,4],[-176,-33,2],[-40,-52,5],[-150,18,6]]){solid(s,n,1.2,12.2,2.5,k?2.7:.5,()=>[k?col(k,61):PT.road,.55]);if(k&1)solid(s+12.8,n,.6,2.8,2.5,2.9,()=>[PT.white,.6])}
 const yard=(s,n0,p)=>{const T=21;for(const a of[0,9])for(const b of[-2,23]){bar([s+a,n0+b,0],[s+a,n0+b,T],p,.55,s<60?2:1)}for(const a of[0,9])bar([s+a,n0-2,T],[s+a,n0+23,T],p,.7,2),bar([s+a,n0-2,T-1.6],[s+a,n0+23,T-1.6],p,.3,1);for(const b of[-2,23])bar([s,n0+b,3],[s+9,n0+b,3],p,.4),bar([s,n0+b,T],[s+9,n0+b,T],p,.5);for(const a of[0,9])for(const b of[-2,23])high(s+a-.7,n0+b-.7,1.5,1.5,T);light(s,n0+4,T-1.8,11,.2);light(s,n0+17,T-1.8,11,.2)};
 yard(40,-62,PT.white);yard(-130,66,PT.white);yard(150,-94,PT.white);yard(290,-62,PT.white);
 // sheds at the road
 for(const[s,n,S,M,Y]of[[-70,-292,110,60,13],[70,-290,130,66,12],[-20,-225,60,24,8]])solid(s,n,0,S,M,Y,(a,b,h,f)=>f==0?[PT.white,.55-.12*(Math.floor(a/6)&1)]:[h>Y-3?PT.blue:PT.white,h<5&&((a+b)%14+14)%14<8?.12:.5]);

 // ---- the ship at the quay, her stern to us: hull, house, funnel, the bays full of boxes
 const S0=96,L=330,B=[4,48];{const hull=(s,n,h,f)=>h<-1.5?[PT.keel,.4]:h>13?[PT.white,.5]:[PT.hull,f==2&&h>9&&h<10.4&&n>14&&n<38?.95:.45];
  solid(S0,B[0],-5,L-46,B[1]-B[0],19,hull);quad([S0+L-46,B[0],-5],[S0+L,26,-5],[S0+L+8,26,17],[S0+L-46,B[0],14],1,hull);
  for(let b=0;b<20;b++){const s=S0+4+b*14.2;if(b==4||b==13)continue;const e=b<1?4:b>17?4:5+Math.floor(1.9*hs(b,55));for(let r=0;r<17;r++)stack(s,B[0]+.6+r*2.52,14,12.6,2.4,Math.max(1,Math.min(8,e-(hs(b,r>>1)<.18?1:0))),3000+b*40+r*3,col(b+400,r>>2))}
  const sF=S0+4+4*14.2,sH=S0+4+13*14.2;solid(sF,18,14,10,14,28,(a,b,h)=>h>33&&h<39?[PT.hull,.7]:[PT.white,h>40?.1:.5]);solid(sH,B[0]+1,14,11,B[1]-B[0]-2,31,(a,b,h,f)=>[PT.white,h>40&&h<43?.06:.6]);for(let h=17;h<40;h+=3)for(let n=7;n<46;n+=5)if(hs(h,n)<.6)light(sH,n,h,4,hs(h*3,n));light(sF,25,43,5,.3);light(S0,B[0]+1,15,11,.2);light(S0,B[1]-1,15,11,.2);bar([S0,26,14],[S0,26,20],PT.white,.7);light(S0,26,21,11,.2)}

 // ---- the cranes of the quay: a portal on four legs, the long boom over the ship, a tall frame that holds it by its stays. The one that waits has its boom up
 const CR=CRANES.map(s=>({s:Math.abs(s),up:s<0,p:PT.green})),T=47,TOP=87;
 // As the real ones: dark green all over, the tip of the boom ochre, one long brace across the legs, a platform on the mast, and the white house of the machines at the back end of the beam.
 // The near ones are built of girders, so that each has a lit and a dark side and stands out from the boxes; the far ones of thin bars. Only the stays on our side are drawn: two sets make a net
 const steel=(p,v)=>(a,b,h,f)=>[p,f==0?.95:f==1?v:v*.35];
 CR.forEach((c,i)=>{const s=c.s,p=c.p,near=s<300,w=s<400?2:1,a=9,far=62,u=c.up?1.34:0,b=(r,h=0)=>[s,2+Math.cos(u)*r-Math.sin(u)*h,T+2+Math.sin(u)*r+Math.cos(u)*h],off_=(q,e)=>[q[0]+e,q[1],q[2]];
  if(near){const g=(s0,n,y,S,M,Y,v=.62)=>solid(s0,n,y,S,M,Y,steel(p,v),false);
   for(const e of[-a,a])for(const n of[-34.5,-4.5]){g(s+e-1.5,n,0,3,3,T);solid(s+e-2.2,n-.8,0,4.4,4.6,2.2,()=>[PT.yellow,.35],false)}
   for(const n of[-34,-4])g(s-a,n,14,a*2,2,3);for(const e of[-a,a]){g(s+e-1.2,-34,14,2.4,32,3);g(s+e-1.2,-34,T-3,2.4,32,3)}
   // the boom and the beam behind it: one deep girder, with a light upper edge
   g(s-3.2,-56,T,6.4,58,4,.72);if(!c.up)g(s-3.2,2,T,6.4,far,4,.72);else for(const e of[-3,-1.5,0,1.5,3])for(const h of[0,1.3])bar(off_(b(0,h),e),off_(b(far,h),e),p,.34,2);
   for(const e of[-4.5,4.5]){bar([s+e,-5,T+3],[s+e*.4,-6,TOP],p,e<0?.65:.25,2);if(e<0)bar([s+e,-31,T+3],[s+e*.4,-7,TOP],p,.4,s<100?2:1)}bar([s-3,-6,T+20],[s+3,-6,T+20],p,.3,2);g(s-5,-9,TOP-1.4,10,6,1.6);bar([s-a-1.4,-33,17],[s-a-1.4,-5,T-3],p,.62,2);if(!c.up)solid(s-3.3,far-3,T-.1,6.6,5.2,4.2,()=>[PT.yellow,.28],false)}
  else{for(const e of[-a,a]){bar([s+e,-3,0],[s+e*.8,-3,T],p,.45,w);bar([s+e,-33,0],[s+e*.8,-33,T],p,.35,w);bar([s+e,-33,15],[s+e,-3,15],p,.5,w)}
   bar([s-a,-3,15],[s+a,-3,15],p,.4);bar([s-a,-33,15],[s+a,-33,15],p,.4);
   for(const e of[-3,3]){for(const h of[.4,2])bar([s+e,-56,T+h],[s+e,2,T+h],p,.45);bar([s+e*2,-4,T],[s+e*.4,-6,TOP],p,.5,e>0?w:1);if(e>0)bar([s+e*2,-32,T],[s+e*.4,-7,TOP],p,.35);bar(off_(b(0),e),off_(b(far),e),p,.5,c.up?w:1);bar(off_(b(0,-1.6),e),off_(b(far,-1.6),e),p,.35)}bar([s-a,-33,16],[s-a,-4,T-2],p,.45)}
  if(c.up)bar(b(far-5,1),b(far,1),PT.yellow,.3,near?3:2);bar([s,-6,TOP],[s,-54,T+3],p,.25);bar([s,-6,TOP],b(38),p,.3);if(!c.up)bar([s,-6,TOP],b(58),p,.3);
  // the house of the machines, the cab under the beam, and the lamps: in a row under the boom, at the cab and at the legs
  solid(s-4.5,-55,T+(near?4:3),9,15,7,(a,b,h,f)=>[PT.white,f==1&&near&&h<T+8&&h>T+6?.12:f==1?1:.6]);if(near&&!c.up)solid(s-6,3,T-5,4,4,4.5,(a,b,h,f)=>f&&h<T-1.6?[PT.road,.2]:[PT.white,.6]);
  light(s,-6,TOP+1.5,5,hs(i,3));light(...b(far+1),5,hs(i,4));if(!c.up)for(let r=6;r<60;r+=13)light(s-3.4,2+r,T-.8,11,.2);light(s-a,-18,14,11,.2);if(near)for(const n of[-33,-3])for(const y of[T-5,T-6,18,17,7,6])light(s-a-2,n,y,11,.2);if(near&&!c.up)for(let k=0;k<4;k++)for(const y of[T-2.4,T-3.4])light(s-6.6,3.4+k,y,11,.2)});
 for(const x of[-3,-33])shape([x,0],[x,T],0,2);shape([-33,15],[-3,15],0,2);shape([-33,17],[-5,T-3],0);shape([-33,T],[-3,T],0,2);shape([-33,T-2],[-3,16],0);
 for(const c of[1,2]){shape([-56,T+2],[4,T+2],c,2);shape([-56,T+1],[4,T+1],c,2);shape([-4,T],[-6,TOP],c,2);shape([-32,T],[-7,TOP],c);shape([-6,TOP],[-54,T+3],c);for(let k=0;k<8;k++)shape([-30,T+2+k],[-17,T+2+k],c)}for(const k of[1,2])shape([2,T+k],[64,T+k],1);shape([-6,TOP],[36,T+2],1);shape([-6,TOP],[60,T+2],1);for(const k of[0,1.5])shape([2-k,T+2],[2+Math.cos(1.34)*62-k,T+2+Math.sin(1.34)*62],2,2);
 for(const[s,n]of MAST){high(s-.7,n-.7,1.5,1.5,34);bar([s,n,0],[s,n,34],PT.slab,.4);light(s,n,35,11,.2);light(s,n+2.4,35,11,.2);light(s,n-2.4,35,11,.2)}

 // a barge at the berth of the nearest crane, with stacks fore and aft. The place between them is what the crane fills and empties again
 const BAY=[4.6,7.6,10.6],DECK=1.6;solid(-9,3.4,-5,68,11.4,6.6,(a,b,h,f)=>f==0?[PT.slab,.3]:h>.2?[PT.white,.9]:h<-3?[PT.keel,.5]:[PT.blue,.7],false);BAY.forEach((n,j)=>{for(const[s,t]of[[-6,2],[7,1],[33,2],[46,j?1:2]])stack(s,n,DECK,12.2,2.5,t,5000+s*5+j)});solid(57,5,DECK,1.6,8,5,(a,b,h)=>[PT.white,h>4.6&&h<5.8?.1:.6],false);light(56,4.4,8.2,11,.2);light(-8,4,3,5,.4);

 // ---- close: the park at the road, with the expressway of the shader above it
 for(let x=20;x<640;x++)for(let y=250;y<252;y++)put(2,x,y,20,.12);ground((x,y,f,s)=>put(2,x,y,f,s),(x,y,g,e,f,s)=>box2(2,x,y,g,e,f,s));

 // What moves: the crabs of the cranes with their boxes, lorries on the quay and on the expressway, the flame of the refinery. It is drawn over a copy of the port, and only these parts of the sheet go to the graphics card again
 const R=[[169,160,391,107,1],[-32,240,672,11,2],[FL[0]-3,FL[1]-7,8,8,0]],keep=d.slice(),kz=zb.slice(),rect=R.map(([x,y,w,h,l])=>({x:x+32,y:l*H+y-118,w,h})),cyc=CR.map((_,i)=>i*4.3);
 const back=()=>rect.forEach((r,k)=>{for(let j=0;j<r.h;j++){const a=(r.y+j)*W+r.x;d.set(keep.subarray(a*4,(a+r.w)*4),a*4);if(k==0){const b=a-n4;zb.set(kz.subarray(b,b+r.w),b)}}}),e=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*e(cl(t,0,1));
 const lorry=(s,n,to,id,load)=>{const f=to>0?1:-1;solid(s,n,1.2,12.2,2.5,load?2.7:.5,load?()=>[col(id,5),.6]:()=>[PT.road,.3]);solid(f>0?s+12.8:s-3.4,n,.6,2.8,2.5,2.9,()=>[PT.white,.6]);light(f>0?s+15.8:s-3.6,n+1.2,1.4,f>0?5:11,.2)};
 function live(t,dt){back();CR.forEach((c,i)=>{if(c.up)return;c.v=(c.v||1)+((c.fast>0?5:1)-(c.v||1))*(1-Math.exp(-dt*3));cyc[i]+=dt*c.v;if(c.fast>0)c.fast=Math.max(0,c.fast-dt);const q=cyc[i]/(i?15:19),k=Math.floor(q),j=k%6,back=!i&&j>2,u=back?1-q+k:q-k,m=back?5-j:j,nS=i?9+34*hs(k,i+90):BAY[m]+1.2,nQ=-18,low=i?36.5:DECK+2.6,paint=i?col(k,i):col(m+k-j,77);let n,h,box=u<.62;if(u<.16){n=nQ;h=mix(4,43,u/.16)}else if(u<.42){n=mix(nQ,nS,(u-.16)/.26);h=43}else if(u<.55){n=nS;h=mix(43,low,(u-.42)/.13)}else if(u<.62){n=nS;h=low}else if(u<.72){n=nS;h=mix(low,44,(u-.62)/.1)}else if(u<.9){n=mix(nS,nQ,(u-.72)/.18);h=44}else{n=nQ;h=mix(44,7,(u-.9)/.1)}
   const s=c.s;solid(s-3,n-2,T-.6,6,4,2.4,()=>[PT.white,.7]);solid(s+3,n+2.5,T-4,3,3,3,()=>[PT.white,.3]);for(const a of[-5,5])bar([s+a*.5,n,T-.6],[s+a,n,h+.6],PT.road,.1);solid(s-6.1,n-1.2,h,12.2,2.5,.7,()=>[PT.yellow,.8]);if(box)solid(s-6.1,n-1.2,h-2.6,12.2,2.5,2.6,()=>[paint,.7]);if(!i){const a=k-j;for(let e=0;e<(box?m:m+1);e++)solid(s-6.1,BAY[e],DECK,12.2,2.5,2.6,(x,y,z,f)=>[col(e+a,77),f==0?.7:.5])}if(u>.86||u<.06)lorry(s-6,-19.2,1,k,false);
   if(c.fast>0&&(t*5&1))for(const[e,m,y]of[[-10,-34,17],[-10,-4,17],[-4,62,T-3],[-4,n-1,T+2]]){const p=cam(s+e-1.6,m,y+1.3),z=i?0:1;for(let a=0;a<=z;a++)for(let b=0;b<=z;b++){const X=Math.floor(p[0])+a,Y=Math.floor(p[1])+b,o=Y*W+X;if(X>=0&&Y>=0&&X<W&&Y<H&&p[2]*1.03>zb[o])put(1,X-32,Y+118,11,1)}}});
  for(let i=0;i<5;i++){const T_=46,q=t/T_+i/5,k=Math.floor(q);lorry(-60+(q-k)*760,-10.5,1,k*5+i,hs(k,i)<.6)}for(let i=0;i<4;i++){const q=t/52+i/4,k=Math.floor(q);lorry(700-(q-k)*930,-39.5,-1,k*7+i,hs(k,i+9)<.6)}
  // on the expressway: lorries with boxes to the right, cars and a bus to the left. y 250 is the lowest row above the deck
  const road=(x,k)=>{x=Math.round(x);const h=hs(k,41);if(h<.55){const c=32+col(k,8);for(let i=0;i<27;i++)for(let j=0;j<7;j++)put(2,x+i,242+j,c,j==0?.9:i%4==0?.38:.6,1|6<<2,40);box2(2,x,249,28,1,7,.2);for(const w of[2,5,19,30])box2(2,x+w,249,2,2,7,.1);for(let j=0;j<7;j++)for(let i=0;i<6;i++)if(!(j<2&&i>4))put(2,x+28+i,243+j,37,j>0&&j<3&&i>2?.05:.6,1|6<<2,40);put(2,x+34,248,11,.2);put(2,x,248,19,.3)}else if(h<.75){const two=h<.65,H=two?10:8,w=j=>j>0&&j<3||two&&j>4&&j<7;for(let i=0;i<30;i++)for(let j=0;j<H;j++){const g=w(j)&&i%5!=4&&i>0;put(2,x+i,250-H+j,g?4:j==3||two&&j==7&&i<18?37:47,g?.3:j==0?1:.8,g?255:2|6<<2,g?255:40)}for(const e of[4,22])box2(2,x+e,249,3,2,7,.1);put(2,x+30,248,11,.2);put(2,x,248,19,.3)}else{const c=[37,35,34,44][k&3];box2(2,x+2,246,6,2,28,.2);for(let i=0;i<11;i++)for(let j=0;j<2;j++)put(2,x+i,248+j,c,.6,1|6<<2,40);put(2,x+3,250,7,.1);put(2,x+8,250,7,.1);put(2,x+11,248,11,.2);put(2,x,248,19,.3)}};
  for(let i=0;i<7;i++){const q=t/19+i/7+.03*hs(i,2),k=Math.floor(q);road(-45+(q-k)*650,k*7+i)}
  const g=1.5+2.2*hs(Math.floor(t*7),3);for(let j=0;j<=g;j++)for(let i=0;i<(j<g-1?2:1);i++)put(0,FL[0]+i+(j>1?Math.round(hs(Math.floor(t*7),j)):0),FL[1]-j,48,j/4)}
 // a hand on a crane: anywhere on its steel, or between its legs. It then works faster for a while, with the warning lights on
 const SHAPE=[[-33,0,-33,T],[-3,0,-3,T],[-18,4,-18,T],[-56,T+2,64,T+2],[-6,T,-6,TOP],[-6,TOP,60,T+2],[-6,TOP,-54,T+3]],at=(x,y)=>{let b=null,m=5.5;CR.forEach((c,i)=>{if(c.up)return;for(const[n,h,e,f]of SHAPE){const p=cam(c.s,n,h),q=cam(c.s,e,f),u=q[0]-p[0],v=q[1]-p[1],X=x+32-p[0],Y=y-118-p[1],k=cl((X*u+Y*v)/(u*u+v*v),0,1),r=Math.hypot(X-u*k,Y-v*k)/(n==-18?2.2:1)/(i?1:2);if(r<m){m=r;b=i}}});return b};
 const work=(i,now)=>{if(now)cyc[i]+=3.4;else CR[i].fast=9};
 done=true;lim=[];R.forEach(([x,y,w,h,l])=>lim[l]=[x+32,y-118,x+32+w,y-118+h]);live(3,0);
 return{lie,depth:zb,w:W,h:H*3,d,rect,live,cranes:CR,at,work,get busy(){return CR.some(c=>c.fast>0)}}}
