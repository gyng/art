// The town behind the window: Singapore in three layers, drawn pixel by pixel. x and y are picture pixels; the horizon is y = 178.
// Layer 0: the business district, the towers with the deck, the ships. 1: the near shore. 2: the two blocks of flats.
import {hs} from './maths.js';
// The big wheel turns, so the shader draws it: centre and radius of the rim. Its foot stands on the near shore
export const FLY=[284,180.5,17],SHORE=[196,202],SHIP=[0,246],LION=[376,204]; // waterlines of the far and the near shore; where the picture of the moving ship lies in layer 0
// what a pixel is. The shader gives it a colour (LAND in shaders.js)
export const K={wall:1,side:2,roof:3,window:4,red:5,crown:10,lamp:11,deck:12,digit:13,ripple:14,trunk:15,hull:16,box:17,bridge:18,signal:19,laundry:9,corridor:7,park:20,white:21,cream:22,blue:23,mint:24,brick:25,tile:26,awning:27,panel:28,glass:29,edge:30,hull2:31};
// ships at anchor. x: the stern, y: the waterline, dir: where the bow points
export const ships=set=>{
 return(x,y,L,kind,id,dir=1)=>{const p=(i,j,f,s=0)=>set(dir>0?x+i:x+L-1-i,y-j,f,s,id),H=kind=='tank'?2:3;
  for(let j=1;j<=H;j++)for(let i=j==1?1:0;i<L-(j==1?2:j==2?1:0);i++)p(i,j,16,j==1?.9:.2);
  const br=(i0,g,e)=>{for(let j=1;j<=e;j++)for(let i=0;i<g;i++)p(i0+i,H+j,18,j==e-1&&i<g?.9:.1)};
  if(kind=='box'){br(2,3,5);p(1,H+4,16);p(1,H+3,16);for(let i=6;i<L-3;i++){const c=(i-6)>>1,t=2+Math.floor(hs(c,id+40)*2.6);for(let j=1;j<=t;j++)p(i,H+j,17,hs(c*3+j,id+7))}p(3,H+7,19,.05);p(L-2,H+3,19,.05);p(5,H+3,19,.3)}
  if(kind=='tank'){br(1,3,4);for(let i=5;i<L-2;i++)if(i%3)p(i,H+1,16,.5);p((L*.55)|0,H+2,16,.5);p((L*.55)|0,H+3,16,.5);p(2,H+6,19,.05);p(L-2,H+3,19,.05);p(4,H+2,19,.65)}
  if(kind=='bulk'){br(1,3,5);for(let c=0;c<3;c++){const i=7+c*Math.round((L-10)/3);for(let j=1;j<=6;j++)p(i,H+j,18,.4);for(let j=1;j<=4;j++)p(i+j,H+3+(j>>1)+1,18,.4);p(i+2,H+1,19,.9);for(let k=1;k<3;k++)p(i+k,H+1,16,.6)}p(2,H+7,19,.05);p(L-1,H+3,19,.05);p(4,H+3,19,.3)}
  // their lights and hulls on the water
  for(let j=0;j<3;j++)for(let i=1+j;i<L-2-j;i++)if((i*7+j*5)%(3+j)<2)p(i,-j,14,.2+.3*j)};};
// the park at our feet: grass, a footpath, a covered way and clipped hedges
export const ground=(set,box)=>{
 for(let x=20;x<640;x++){const p=257+2.2*Math.sin(x*.035)+1.2*Math.sin(x*.011+2);for(let y=251;y<292;y++)set(x,y,20,y==251?.18:.44+.20*hs(x>>3,y>>1)+(hs(x,y)<.10?.22:0));for(let j=0;j<2;j++)set(x,p+j,22,.45);if(x%21==4)for(let j=0;j<7;j++)set(x+j*.4,251+j,22,.35)}
 box(206,247,111,1,21,.6);for(let x=208;x<316;x+=7)box(x,248,1,5,21,.3);
 for(const [x,y,g] of [[158,252,16],[196,253,14],[334,252,12],[366,253,18],[414,252,14],[446,253,20]])for(let i=0;i<g;i++){const h=i==0||i==g-1?1:2;for(let j=0;j<=h;j++)set(x+i,y-j+1,20,j==h?.95:.04+.12*hs(i,j))}};
// towers of the business district
export const towers=(set,box)=>{let n=0;const r=()=>hs(++n,77);
 const tower=(l,x,bw,top,kind,dens=.6,foot=292)=>{const side=Math.max(2,Math.round(bw*.24)),right=x<300,cut=(i)=>kind==1?Math.round(i*.55):kind==2?(i<bw*.28?5:i>bw*.74?9:0):kind==4?Math.round(Math.pow(Math.abs(i-bw/2)/(bw/2),2.4)*6):kind==5?Math.round((bw-i)*.7):0;
  for(let i=0;i<bw;i++)for(let y=top+cut(i);y<foot;y++)set(l,x+i,y,(right?i>=bw-side:i<side)?2:l&&y-top-cut(i)<1?3:1);if(kind==3){box(l,x+(bw>>1),top-9,1,9,1);set(l,x+(bw>>1),top-10,5,r())}
  const sx=[2,3,3][l],sy=[3,3,4][l],wh=[1,1,2][l];for(let y=top+3;y<foot-2;y+=sy)for(let i=right?1:side+1;i<bw-(right?side:0)-1;i+=sx)if(y>top+cut(i)+1&&hs(i+x*3,y+l*999)<dens)box(l,x+i,y,1,wh,4,hs(i+x*5+l,y*3+l))};
 return tower};
export function skyline(){const w=720,h=176,d=new Uint8Array(w*h*3*4);let n=0;const r=()=>hs(++n,77);
 // f: what it is, s: its variation 0..1, b: number of the ship
 const set=(l,x,y,f,s=0,b=0)=>{x=Math.round(x)+32;y=Math.round(y)-118;if(x<0||y<0||x>=w||y>=h)return;const o=((l*h+y)*w+x)*4;d[o]=f;d[o+1]=s*255;d[o+2]=b;d[o+3]=255},box=(l,x,y,g,e,f,s=0,b=0)=>{for(let j=0;j<e;j++)for(let i=0;i<g;i++)set(l,x+i,y+j,f,s,b)};
 const tower=towers(set,box);

 const ship=ships((x,y,f,s,b)=>set(0,x,y,f,s,b));ship(268,187,22,'bulk',2,-1);ship(415,185,28,'box',1);ship(SHIP[0],SHIP[1],20,'tank',4);

 // ---- far: the business district on the left, on its quay
 for(const [x,g,t,k] of [[146,11,163,0],[156,10,150,1],[165,12,141,2],[177,9,155,0],[185,12,134,4],[196,13,146,5],[208,10,138,3],[217,14,133,0],[92,14,160,0],[108,12,152,2],[122,16,158,1],[60,20,164,0],[474,14,166,0],[490,18,160,1],[512,14,168,0],[530,22,163,2]])tower(0,x,g,t,k,.62,SHORE[0]-1);
 box(0,40,SHORE[0]-3,200,3,20,.2);for(let x=60;x<238;x+=5)set(0,x,SHORE[0]-3,11,.2);box(0,472,SHORE[0]-3,120,3,20,.2);
 // ---- far: the gardens on the land behind the towers, with the trees of steel: a trunk that opens smoothly into fine curved branches with a flat, open top; plants climb on it
 const steel=(x,foot,H,R)=>{const top=foot-H,q=H*.55;for(let y=top+2;y<foot;y++){const v=Math.max(0,1-(y-top)/q),g=.6+R*.16*Math.pow(v,1.5)+.5*Math.pow((y-top)/H,3);if(v<.72)for(let i=-Math.floor(g);i<=Math.floor(g);i++)set(0,x+i,y,15,hs(x+i,y)*.8+.1)}
  const m=R/3;for(let b=-m;b<=m;b++)for(let u=0;u<=1;u+=.03)set(0,x+b/m*(.4+(R-.4)*Math.pow(u,2.2)),top+q*(1-u),10,hs(x,1));for(let i=-R;i<=R;i++)if((i+R)%2==0)set(0,x+i,top,10,hs(x,1))};
 for(let x=300;x<346;x++)for(let y=SHORE[0]-3-Math.round(1.7*hs(x>>1,6));y<SHORE[0];y++)set(0,x,y,20,hs(x>>1,y));
 steel(311,193,12,4);steel(332,193,11,3);for(let x=312;x<=322;x++)set(0,x,188+(x>314&&x<320?1:0),12);steel(322,194,16,6);
 // ---- far: the highway, on a long bridge behind the wheel and then between the gardens and the hotel. ROAD: the row on which the cars stand
 const ROAD=x=>187-Math.round(2.6*Math.exp(-(((x-285)/46)**2)));for(let x=238;x<474;x++){const y=ROAD(x)+1;set(0,x,y,21,.75);set(0,x,y+1,2,.3);if(x%13==5)for(let j=y+2;j<SHORE[0]-1;j++)set(0,x,j,1,.4);if(x%26==5)set(0,x,y-4,11,.2)}
 // ---- far: the hotel. Three towers, each of two thin slabs that lean on each other: the glass face, and at its left end the two legs with light between them. One deck like a boat lies on top and stands out far to the left
 const B=SHORE[0];[[356,12,7.5,.47],[381,12,6.4,.51],[406,11,5.4,.56]].forEach(([x,g,out,join],n)=>{for(let y=149;y<B-2;y++){const v=(y-149)/(B-151),sp=out*Math.pow(v,1.9),a=Math.round(x-sp),gap=v>join?(v-join)/(1-join)*(out-1.6):0,e=Math.round(x+3+1.2*v*v),z=Math.round(x+3+g+1.6*v*v);
   for(let i=a;i<e;i++)if(!(gap>.4&&i>=a+3&&i<Math.min(e-2,a+3+gap+1)))set(0,i,y,30,i<a+3&&i<a+3&&(gap>.4||i<e-3)?.2:.7);for(let i=e;i<=z;i++)set(0,i,y,29,(i-e)/(z-e)*.98,n*20)}});
 for(let i=0;i<=94;i++){const x=334+i,u=i/94,up=Math.round(1.6*Math.pow(u-.55,2)/.3),hi=145-(u<.12?1:0)+(u>.8?1:0),t=5.4*Math.min(1,Math.pow(i/27,.62))*Math.min(1,Math.pow((95-i)/7,.5)),lo=Math.round(hi+t-up*.4);for(let y=hi;y<=lo;y++)set(0,x,y,31,y==hi?1:y==lo&&t>2?.05:.65-.4*(y-hi)/5);
  if(i>9&&i<90&&hs(i>>1,5)<.5)set(0,x,hi-1,20,.3+.5*hs(i,6));if(i>9&&i<90&&hs(i>>2,15)<.28)set(0,x,hi-2,20,.4)}
 box(0,362,142,6,2,31,.9);box(0,411,141,7,4,31,.9);box(0,385,143,4,1,31,.8);
 // at its foot the glass halls under two flat arches, and the quay. The lotus of the museum was tried and does not read at this size
 for(let x=352;x<474;x++){const c=x<430?(x-352)%39/39:(x-430)/44,t=B-3-Math.round((x<430?3.4:4.6)*Math.pow(Math.sin(Math.PI*c),.7));if(x<462)for(let y=t;y<B-1;y++)set(0,x,y,y==t?31:(x%3&&(y-t)%2)?4:1,y==t?.9:hs(x,y)*.6);else box(0,x,B-4,1,3,20,hs(x>>1,9))}
 for(let x=330;x<474;x++){set(0,x,B-1,20,.2);if(x%6==0)set(0,x,B-1,11,.2)}

 // ---- near: the low building under the wheel, on its own piece of land
 {const x=FLY[0],y=SHORE[1];for(let i=-22;i<=30;i++){set(1,x+i,y-1,20,.15);if(i<-14||i>13)set(1,x+i,y-2-(hs(i>>1,2)*2|0),20,hs(i>>1,4))}box(1,x-13,y-4,27,3,1);box(1,x-14,y-5,29,1,3);for(let i=-12;i<13;i+=2)box(1,x+i,y-3,1,1,4,hs(i,8)*.6)}
 // the next block, further away in pale green, and the park
 {const x0=478,top=199;box(1,x0,top,90,93,24,.35);box(1,x0,top,90,1,21,.8);box(1,x0+12,top-4,9,5,21,.5);for(let y=top+3;y<290;y+=5)for(let x=x0+2;x<552;x+=1){const c=(x-x0)%11;if(c==9)set(1,x,y,21,.6),set(1,x,y+1,21,.6);else if(c%3!=2&&c<8){const v=hs((x/3|0)*7,y);box(1,x,y,1,2,v<.6?4:28,hs((x/3|0)*3,y*5))}}}
 // one more of them between the two near blocks. The monitor hides it as long as nobody moves, so it stays below the top of the monitor
 {const x0=202,top=222,w=146;box(1,x0,top,w,91,24,.35);box(1,x0,top,w,1,21,.8);box(1,x0+30,top-4,9,5,21,.5);for(let y=top+3;y<290;y+=5)for(let x=x0+2;x<x0+w-2;x++){const c=(x-x0)%11;if(c==9)set(1,x,y,21,.6),set(1,x,y+1,21,.6);else if(c%3!=2&&c<8){const v=hs((x/3|0)*7,y);box(1,x,y,1,2,v<.6?4:28,hs((x/3|0)*3,y*5))}}}
 for(let x=200;x<560;x++){if(x>345&&x<440)continue;const t=(x>440?226:212)-Math.round(2.4*hs(x>>2,31)+1.2*hs(x,32))+(x<262?2:0);for(let y=t;y<292;y++)if(!(x>201&&x<348&&y>217&&y<250))set(1,x,y,20,.25+.75*hs((x+((y>>1)&1))>>1,y>>1))}

 // ---- the middle distance: a few things in the water between the flats and the far quay. Small, so that the water and what it mirrors stay open
 // treetops at both edges
 for(const[x,y,g,e]of[[236,210,16,5],[424,211,16,6],[438,210,22,8]])for(let i=0;i<g;i++){const u=(i+.5)/g*2-1,t=y-Math.round(e*Math.sqrt(1-u*u)+.9*hs(x+i,3)-.4);for(let j=t;j<216;j++)set(1,x+i,j,20,Math.min(1,.10+.75*hs((x+i+((j>>1)&1))>>1,j>>1)+(j-t<2?.25:0)))}
 // the lion with the tail of a fish, on its jetty. It looks to the left, over the water; the number 9 tells the shader that lamps shine on it at night
 {const[x,y]=LION,S=['...###.....','..#####....','.######d...','.#o####dd..','#######dd..','.oo####dd..','..####ddd..','...###dd...','...####d...','...#o##dd..','..##o##dd..','..#o###odd.','.##o##oddd.','#o##o##oddd'];
  S.forEach((r,j)=>[...r].forEach((c,i)=>c!='.'&&set(1,x+i,y-15+j,21,c=='#'?1:c=='d'?.22:0,9)));box(1,x-5,y-1,20,1,21,.7);for(let i=-4;i<15;i+=3)set(1,x+i,y,7,.3);set(1,x-5,y-2,11,.3);set(1,x+14,y-2,11,.3)}

 // ---- close: two blocks of flats, seven rows to a floor: three of the corridor, three of the parapet, one line of colour
 const D5={2:[14,1,1,6,8,8,15],0:[6,9,9,9,9,9,6],3:[14,1,1,6,1,1,14],5:[15,8,14,1,1,9,6]},digits=(x,y,t,gap)=>[...t].forEach((c,k)=>D5[c].forEach((b,j)=>{for(let i=0;i<4;i++)if(b>>(3-i)&1)set(2,x+i,y+k*gap+j,13)}));
 const lit=(x,y,g,e)=>box(2,x,y,g,e,4,hs(x*3+1,y*5));
 // 203: a long white slab, blue and mint lines, a white end wall with the number from top to bottom, a thin blue edge at the roof
 {const x0=112,x1=205,xe=220,top=214;box(2,x0,top,xe-x0,78,21,.7);
  for(let k=0,y=top+2;y<291;y+=7,k++){box(2,x0,y,82,3,7,.5);for(let x=x0+2;x<x0+80;x+=4){const c=(x-x0)%12;if(c==2)set(2,x+1,y+1,28,.2),set(2,x+1,y+2,28,.2);else if(hs(x,y)<.8)lit(x,y+1,2,2)}
   box(2,x0,y+3,xe-x0-14,3,21,.7);for(let x=x0+13;x<194;x+=14)box(2,x,y+3,1,3,21,.45);box(2,x0,y+6,xe-x0-14,1,k%3==1?24:23,.6);
   box(2,193,y,2,4,25,.6);box(2,195,y,11,3,21,.7);lit(196,y,4,2);lit(202,y,3,2)}
  box(2,206,top,14,78,21,1);box(2,206,top+1,1,77,21,.35);box(2,x0,top,xe-x0+1,1,23,.5);for(let x=x0;x<xe;x++)if(x%3==0)set(2,x,top-2,23,.3);box(2,x0,top-3,xe-x0,1,23,.3);digits(211,218,'203',9);
  // the lift tower at the far end
  box(2,140,top-9,11,20,21,.85);box(2,142,top-7,4,16,23,.6);box(2,140,top-10,12,1,21,.5)}
 // 205: white and cream, broken up; the tall banded tower with its white cap, red posts and a red diamond stands above the roof
 {const top=212,F=y=>top+3+7*y;box(2,316,top+3,32,78,21,.75);box(2,360,top,114,80,22,.6);
  for(let k=0;k<11;k++){const y=F(k);
   box(2,316,y,30,3,7,1);for(let x=318;x<344;x+=5)lit(x,y+1,3,2);box(2,316,y+3,30,3,21,.8);box(2,330,y,2,7,22,.9);
   box(2,360,y,114,3,7,1);for(let x=362;x<472;x+=4){const c=(x-360)%12;if(c==2)set(2,x+1,y+1,28,.8),set(2,x+1,y+2,28,.8);else if(hs(x,y+9)<.78)lit(x,y+1,2,2)}
   for(let x=360;x<474;x++)box(2,x,y+3,1,3,((x-360)/16+k|0)%2?22:21,(x-360)%16==0?.35:.8);box(2,360,y+6,114,1,25,.6);box(2,474,y,1,7,21,.3)}
  box(2,314,top+1,34,2,21,.5);box(2,360,top-1,115,1,21,.4);box(2,360,top,115,2,21,1);box(2,392,top-6,17,5,22,.7);box(2,391,top-7,19,1,21,1);
  // the tower
  const x=345,g=16,t=top-13;box(2,x,t,g,93,22,1);for(let y=t+9;y<291;y+=7){box(2,x,y-1,g,1,21,1);box(2,x,y,g,1,25,.7)}box(2,x+g-3,t+10,3,81,22,.55);for(let y=t+9;y<291;y+=7)box(2,x+g-3,y,3,1,25,.4);
  box(2,x,t+1,g,7,22,.75);for(const i of [1,5,10,14])box(2,x+i,t+1,1,7,25,.8);set(2,x+7,t+2,25,1);box(2,x+6,t+3,3,1,25,1);set(2,x+7,t+4,25,1);
  for(let j=0;j<4;j++)box(2,x-2+j*2,t-j,g+4-j*4,1,21,j==0?.5:1);
  [...'205'].forEach((c,k)=>{const f={2:[14,1,6,8,15],0:[6,9,9,9,6],5:[15,8,14,1,14]}[c];f.forEach((b,j)=>{for(let i=0;i<4;i++)if(b>>(3-i)&1)set(2,x+4+i,t+10+7*k+j,13)})})}
 // their open ground floors: posts, and dark between them; then the ground with grass, a footpath, a covered way and clipped hedges
 box(2,40,244,166,7,7,.2);box(2,316,244,158,7,7,.2);for(const [a,b] of [[112,206],[316,345],[362,474]])for(let x=a;x<b;x+=6){box(2,x,245,1,6,21,.35);if(x%12==0)set(2,x+3,245,4,hs(x,4)*.6)}box(2,112,243,94,1,21,.6);box(2,316,243,158,1,21,.6);
 ground((...a)=>set(2,...a),(...a)=>box(2,...a));
 // laundry on poles, out from the parapets
 for(const [x,y] of [[366,220],[384,227],[411,220],[368,234],[152,224],[172,231],[158,238],[181,224]]){box(2,x,y,11,1,28,.5);for(let i=1;i<10;i+=3)box(2,x+i,y+1,2,2+((x+i)&1),9,hs(x+i,y)*.74)}
 // what moves there: river boats, sails, and the jet of the lion. bg: the water without them
 const rect=[{x:200+32,y:h+190-118,w:260,h:24}],R0=rect[0],row=j=>((R0.y+j)*w+R0.x)*4,bg=new Uint8Array(R0.w*R0.h*4);for(let j=0;j<R0.h;j++)bg.set(d.subarray(row(j),row(j)+R0.w*4),j*R0.w*4);
 const on=(x,y,f,s,b)=>{x=Math.round(x);if(x>=200&&x<460&&y>=190&&y<214&&!d[((h+y-118)*w+x+32)*4])set(1,x,y,f,s,b)};

 // on the highway: small cars and the green buses. They pass behind the hotel
 const R1={x:238+32,y:180-118,w:236,h:8},at1=j=>((R1.y+j)*w+R1.x)*4,bg1=new Uint8Array(R1.w*R1.h*4);for(let j=0;j<R1.h;j++)bg1.set(d.subarray(at1(j),at1(j)+R1.w*4),j*R1.w*4);rect.push(R1);
 const way=t=>{for(let j=0;j<R1.h;j++)d.set(bg1.subarray(j*R1.w*4,(j+1)*R1.w*4),at1(j));const dot=(x,y,f,s)=>{if(x<238||x>=474)return;const v=d[((y-118)*w+x+32)*4];if(v<29||v>31)set(0,x,y,f,s)};
  for(let i=0;i<15;i++){const D=i%3?1:-1,q=t/[27,29][i&1]*D+i/15+.03*hs(i,4),k=Math.floor(q),x=Math.round(232+(q-k)*248),h=hs(k,i+60),bus=h<.2,y=ROAD(x);if(h>.85)continue;
   if(bus){for(let e=0;e<6;e++){dot(x+e,y-2,24,1);dot(x+e,y-1,e%5?4:24,e%5?.9:1);dot(x+e,y,24,.8)}}else for(let e=0;e<3;e++)dot(x+e,y,h<.5?21:h<.7?25:23,.9);dot(D>0?x+(bus?6:3):x-1,y,11,.2)}};
 const live=t=>{way(t);for(let j=0;j<R0.h;j++)d.set(bg.subarray(j*R0.w*4,(j+1)*R0.w*4),row(j));
  for(let i=0;i<9;i++){const u=i/8;for(let k=0;k<2;k++)if(hs(i+k*9,Math.floor(t*10)-i)<.85-.3*u)on(LION[0]-1-i,Math.round(LION[1]-10+10*u*u)+k,21,1,9)}for(let i=0;i<4;i++)if(hs(i,Math.floor(t*8))<.6)on(LION[0]-11+i,LION[1]+(i&1),21,.9,9);
  // a river boat: a low dark hull with a high bow, a roof on posts, a warm lamp under it
  for(const[p,y,v]of[[60,209,2.2],[190,207,-1.7],[245,208,1.3]]){const x=Math.floor(200+(((p+v*t)%290)+290)%290)-20,D=v>0,q=(i,j,f,s)=>on(D?x+i:x+14-i,y-j,f,s);
   for(let i=1;i<14;i++)q(i,1,16,.9);for(let i=0;i<15;i++)q(i,2,16,.2);q(14,3,16,.9);q(0,3,16,.2);for(let i=2;i<11;i++){q(i,5,26,.8);if(i%3==2)q(i,4,7,.3);else q(i,4,11,.3);if(i%3!=2)q(i,3,11,.3)}q(13,4,19,.05);
   for(let j=0;j<3;j++)for(let i=1+j;i<13-j;i++)if((i*7+j*5+Math.floor(t*1.5))%(2+j)==0)q(i,-j,14,.9)}
  // sails
  for(const[p,y,v,H]of[[128,206,.5,8],[146,204,.4,6]]){const x=Math.floor(200+(p+v*t)%240);for(let j=0;j<H;j++)for(let i=0;i<=(H-j)*.55;i++)on(x+1+i,y-2-j+0,21,i?.95:.6);for(let j=0;j<H-2;j++)if(j<H-3)on(x-1-(j<2?1:0),y-2-j,21,.55);for(let i=-2;i<5;i++)on(x+i,y-1,16,.2);for(let j=0;j<3;j++)for(let i=-1;i<3;i++)if((i+j+Math.floor(t*2))%2)on(x+i,y+j,14,.2)}};
 live(0);
 return{w,h:h*3,d,rect,live}}
