// The third view: a row of shophouses in Joo Chiat, seen from the upper floor across the road, after the houses of Koon Seng Road. It fills the same sheets as skyline.js.
// x and y are picture pixels; nine and a half of them are a metre. A pixel is: r the paint (64 + ST), g how light it is, b the shadow (upper four bits: how far below an edge that stands out, lower four: how far right of a pier, in quarters of its depth, 15 is open), a the light of the lamps at night
import {hs,cl} from './maths.js';import {towers} from './skyline.js';
// the paints, see STREET in shaders.js
export const ST={tile:0,cap:1,white:2,road:3,pave:4,dark:5,iron:6,leaf:7,cream:8,pink:9,mint:10,grey:11,terra:12,sky:13,lilac:14,sun:15,ochre:16,ice:17,blue:18,green:19,ox:20,pale:21,glass:22,line:23,bin:24,red:25,skin:26,cab:27,slit:28,lamp:29,bus:30};
const W=720,H=176,P=ST;
// wall, shutters, trim of the eaves, arched windows, a raised roof
const HOUSE=[[P.mint,P.white,P.white,0,1],[P.pink,P.ice,P.ice,0,0],[P.cream,P.blue,P.blue,0,0],[P.grey,P.ice,P.sky,0,1],[P.terra,P.ox,P.ox,0,0],[P.lilac,P.pale,P.white,1,1],[P.sky,P.pale,P.sky,0,0],[P.sun,P.green,P.white,1,0]];
// pink, yellow and cream stand in the open pane
const ORDER=[7,2,0,3,5,6,4,1];
// Two houses stand together, then comes an alley. ALLEY: where one of them begins, how wide it is, and how far it is to the next. The sun goes down behind the houses to the right of this one, and only its light comes through
export const ALLEY=[400,14,118];
const G=52,N=16,KERB=237,XH=k=>ALLEY[0]+ALLEY[1]-5*ALLEY[2]+ALLEY[2]*(k>>1)+G*(k&1);
export function street(){const n4=W*H,d=new Uint8Array(n4*3*4);let lim=null;
 const put=(l,x,y,f,g=.5,ry=9,rx=9,a=0)=>{x=Math.round(x)+32;y=Math.round(y)-118;if(x<0||y<0||x>=W||y>=H||lim&&(l!=1||y<lim[0]||y>=lim[1]))return;const o=((l*H+y)*W+x)*4;d[o]=f<0?-f:64+f;d[o+1]=cl(g,0,1)*255;d[o+2]=cl(Math.round(ry*4),0,15)<<4|cl(Math.round(rx*4),0,15);d[o+3]=cl(a,0,1)*255};
 // ---- far: a few blocks in the haze above the roofs
 const far=towers((l,x,y,f,s=0)=>{x=Math.round(x)+32;y=Math.round(y)-118;if(x<0||y<0||x>=W||y>=H)return;const o=(y*W+x)*4;d[o]=f;d[o+1]=s*255;d[o+3]=255},(l,x,y,g,e,f,s=0)=>{for(let j=0;j<e;j++)for(let i=0;i<g;i++){const X=x+i+32,Y=y+j-118;if(X<0||Y<0||X>=W||Y>=H)continue;const o=(Y*W+X)*4;d[o]=f;d[o+1]=s*255;d[o+3]=255}});
 for(const[x,g,t,k]of[[20,16,122,0],[60,12,120,2],[96,18,124,0],[150,14,121,4],[176,20,125,0],[222,13,120,1],[246,17,124,0],[286,12,121,0],[301,16,125,2],[352,20,122,0],[376,11,119,4],[500,14,121,0],[530,20,124,1],[580,16,121,0]])far(0,x,g,t,k,.5,150);
 // ---- the houses
 // open: windows that somebody has opened; ajar: how far each one has swung, 0 to 1
 const open=new Set(),ajar=new Map(),glow=(x,y,k)=>Math.exp(-((x-26)**2+((y-206)*1.15)**2)/170)*1.0;
 // the room behind an open window: a wall in its own colour, dark by day and lit by the lamp under the ceiling at night, curtains that are pushed aside, and one of four things that somebody keeps there
 const inside=(q,a,x,y,g,foot,s,mid)=>{const v=Math.floor(hs(s,71)*4),wall=[P.cream,P.sky,P.mint,P.terra][Math.floor(hs(s,72)*4)],lx=g>>1,l=Math.exp(-((x-lx)**2*1.6+(y-169)**2)/(mid?210:150)),p=(f,b,e=l)=>q(a+x,y,f,b,0,0,e),fl=foot-(mid?4:2);
  if(x==lx&&y<167)return p(P.iron,.1,0);if(Math.abs(x-lx)<2&&y==167)return p(P.lamp,.7,1);if(x==lx&&y==168)return p(P.lamp,1,1);
  if(x==0||x==g-1||y<178&&(x==1||x==g-2)&&y%5<3)return q(a+x,y,P.white,(x+y)%3?.55:.25,1.2,.6,l*.7);if(y==164)return p(P.dark,.1,0);
  if(mid&&y>=foot-10&&(y==foot-10||y==foot-1||x%2==0))return q(a+x,y,P.iron,.3,3,3,l*.15);if(y>=fl)return p(P.ox,.35,l*.8);
  const c=x-lx,h=fl-y;
  if(v==0){if(c>=0&&h<11)return p(h==10||h%4==0?P.ochre:[P.red,P.blue,P.sun,P.green][(x*3+h)%4],h%4==0?.2:.35)}
  else if(v==1){if(h<3&&Math.abs(c)<2)return p(P.terra,.6);if(h>=2&&h<9&&Math.abs(c)<=(h<4?1:3)&&hs(x+s,y)<.72)return p(P.leaf,.3+.5*hs(y,x+s),Math.max(l,.25))}
  else if(v==2){const m=c+1;if(h>=8&&h<12&&m>=0&&m<3)return p(h>10||m==0&&h>9?P.iron:P.skin,h>10?.1:.6,Math.max(l,.4));if(h<8&&m>=-1&&m<4)return p([P.ice,P.red,P.sun,P.lilac][s%4],m==-1?.3:.55,Math.max(l,.35))}
  else if(h>7&&h<13&&c>-4&&c<0)return p(h==8||h==12||c==-3||c==-1?P.ochre:P.blue,.45);
  p(wall,y<166?.02:.12+.05*hs(x,y))};
 const house=k=>{const x0=XH(k),[wall,shut,trim,arch,jack]=HOUSE[ORDER[k%8]],q=(x,y,f,g,ry,rx,a)=>put(1,x0+x,y,f,g,ry,rx,a),id=k*7;
  // the roof leans towards the middle of the picture as it goes back; a wall that keeps fire off the neighbour stands out of it
  const lean=(330-x0)/330*7,sh=y=>Math.round(lean*(147-y)/19);
  if(jack)for(let y=121;y<130;y++)for(let x=9;x<43;x++){const s=sh(y);if(y<126){if(x>=9+(126-y)*.6&&x<43-(126-y)*.6)q(x+s,y,y==121?P.cap:P.tile,y==121?.85:.40+.22*((x+s)%3!=0)+.12*hs(x>>2,y+id))}else q(x+s,y,y<127?trim:P.dark,y<127?.3:x%5==0?.7:.15,y<127?9:0)}
  for(let y=128;y<147;y++){const s=sh(y);for(let x=0;x<G;x++){const c=x%3,r=(y-128)%4;q(x+s,y,P.tile,y==128?.95:(c==0?.16:c==1?.50:.68)-(r==3?.10:0)+.22*(hs((x/3|0)+k*31,(y-128)>>2)-.5)-(hs((x>>3)+k*5,y>>3)<.18?.14:0))}for(let x=0;x<2;x++)q(x+s,y-2,x?P.cap:P.white,x?.35:.75);q(G+s,y-2,P.cap,.3)}
  // wall first, then everything on it. e: pixels below the eaves
  const E=y=>(y-149)/8,L=y=>(y-196)/3.5;
  for(let y=147;y<197;y++)for(let x=0;x<G;x++)q(x,y,wall,.66+.05*hs(x>>2,y>>2),E(y));
  for(let x=-1;x<=G;x++){q(x,147,trim,.85);q(x,148,trim,.35);if(x%2==0||x%4==1)q(x,149,trim,.6);if(x%4==0)q(x,150,trim,.45,.2)}
  for(let x=0;x<G;x++){q(x,151,P.white,x%3?.45:.12,E(151));q(x,152,wall,.75,E(152));const u=(x-4)%14/14,g=Math.round(154+2.2*Math.sin(u*3.14));if(x>3&&x<48){q(x,g,P.white,.62,E(g));if(x%7==4)q(x,g+1,P.white,.5,E(g+1))}}
  // the pillars between the houses and between the windows, each with a capital
  for(const[a,g]of[[0,3],[17,2],[33,2],[49,3]])for(let y=153;y<195;y++)for(let i=0;i<g;i++)q(a+i,y,y<157?P.white:wall,y<157?(y&1?.75:.40):i==0?.80:i==g-1?.30:.66,E(y),9);
  for(const a of[3,4,19,20,35,36])for(let y=157;y<194;y++)q(a,y,wall,.46,E(y),(a==3||a==19||a==35?.15:.8));
  // three windows: small panes on top, louvres below; the one in the middle goes to the floor
  [[6,10],[21,11],[37,10]].forEach(([a,g],w)=>{const mid=w==1,foot=mid?192:183,s=hs(id+w,5)*.96,f=ajar.get(k*3+w)||0,op=f>0,C=Math.cos(Math.PI*f*f*(3-2*f)); // C: how wide a leaf looks. It hangs on the outer edge, opens towards us and comes to lie on the wall
   for(let y=157;y<=foot;y++)for(let x=-1;x<=g;x++){if(arch&&y<159&&(x<1&&y-157<1-x||x>g-2&&y-157<x-g+2))continue;const edge=x<0||x==g||y==157||y==foot,rx=(x+1)/2.4,ry=Math.min(E(y),(y-157)/2);
    if(edge){q(a+x,y,shut==P.white||shut==P.pale?P.white:shut,.85,E(y));continue}
    if(y<163)q(a+x,y,x%3==2||y==160?shut:P.glass,x%3==2||y==160?.6:s,ry,rx);else if(y==163)q(a+x,y,shut,.8,ry,rx);
    else{const half=g/2,c=x<half?x:g-1-x,seam=x==Math.floor(half)-(g%2?0:1)&&g%2==0||g%2&&x==Math.floor(half);
     if(op){const u=C>0?c/C:9;if(u>=half-.25)inside(q,a,x,y,g,foot,id+w,mid);else{const b=.45+.55*C,l=u<.5||u>=half-1.5||y==173||!(y&1);q(a+x,y,l?shut:P.slit,(l?u<.5||y==173?.7:.62:s*.6)*b,ry,rx)}}
     else if(seam||y==173)q(a+x,y,shut,seam?.05:.7,ry,rx);else if(c==0)q(a+x,y,shut,.75,ry,rx);else q(a+x,y,(y&1)?P.slit:shut,(y&1)?s:.62,ry,rx)}}
   if(C<-.25)for(let y=164;y<foot;y++)for(const x of C<-.7?[-3,-2,g+1,g+2]:[-2,g+1])q(a+x,y,shut,(y&1)?.25:.65,E(y));
   // below the short ones a panel of flowered tiles
   if(!mid)for(let y=185;y<193;y++)for(let x=0;x<g;x++){const e=x==0||x==g-1||y==185||y==192,t=(x+y*3)%5;q(a+x,y,e?P.white:t==0?P.green:t==2?P.red:t==3?P.sun:P.pale,e?.55:.6,E(y))}});
  // the moulding under the upper floor and the beam of the porch
  for(let x=0;x<G;x++){q(x,194,P.white,.75,E(194));q(x,195,P.white,.55,E(195));q(x,196,P.white,.15,0);for(let y=197;y<201;y++)q(x,y,wall,y==200?.25:.55,L(y))}
  // the porch: its back wall in the shade, a door with a window at each side, a lamp under the ceiling
  for(let y=201;y<234;y++)for(let x=0;x<G;x++){const a=glow(x,y,k);q(x,y,x<3||x>48?wall:y<203?P.dark:wall,x<3||x>48?.62:y<203?.2:.16,x<3||x>48?Math.min(3,(y-196)/3.5):0,x<3?9:0,x<3||x>48?a*.45:a)}
  for(let x=3;x<49;x++){const u=Math.min(x-3,48-x);if(u<4)for(let y=201;y<205-u;y++)q(x,y,P.white,.5,.4,9,.15)}
  for(let y=207;y<234;y++)for(let x=20;x<33;x++){const e=x==20||x==32||y==207;q(x,y,e?P.white:shut,e?.4:x==26?.02:(x-21)%5==0||y==219?.55:.30,0,0,glow(x,y,k))}
  for(const a of[7,37])for(let y=208;y<222;y++)for(let x=0;x<9;x++){const e=x==0||x==8||y==208||y==221;q(a+x,y,e?P.white:x%2==0?P.iron:P.glass,e?.35:x%2==0?.3:hs(id,a),0,0,glow(a+x,y,k)*.8)}
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)q(25+i,204+j,P.lamp,1,0,0,1);
  // the wall of the small front yard, its four posts with caps, the gate of iron, what grows behind it
  const plant=hs(k,61);
  if(plant<.45){const cx=plant<.2?9:43,R=9;for(let y=204;y<226;y++)for(let x=cx-11;x<cx+11;x++){const r=Math.hypot((x-cx)/1.15,(y-214)),v=hs((x+((y>>1)&1)+k*60)>>1,y>>1);if(r<R-2.6*v)q(x,y,v>.93&&k%2?P.pink:P.leaf,.12+.55*v+(y<211?.25:0)-(y>218?.1:0),9,9,glow(cx,212,k)*.35)}for(let y=219;y<226;y++)q(cx,y,P.iron,.6)}
  for(let y=223;y<236;y++)for(let x=3;x<49;x++){if(x>19&&x<33){if(y<224)continue;const bar=x%3==0||y==224||y==229||y==234;if(bar)q(x,y,k%3==0?P.sun:k%3==1?P.white:P.iron,.45,9,9,glow(x,y,k)*.3);continue}const p=y>225&&y<233&&(x>6&&x<16||x>36&&x<46);q(x,y,p?P.white:wall,y==223?.9:p?(x+y)%2?.55:.12:.55,9,9,0)}
  for(const a of[2,17,32,46])for(let y=217;y<236;y++){const c=y<221;for(let i=c?-1:0;i<(c?5:4);i++){if(y==217&&(i<1||i>2))continue;q(a+i,y,c?P.white:wall,c?(y==220?.25:.8):i==0?.85:i==3?.30:.62,9,9,0)}}
  if(hs(k,62)<.6){const a=hs(k,63)<.5?10:39;q(a,226,P.red,.8);q(a+1,226,P.red,.8);q(a+2,226,P.red,.6);for(let i=0;i<3;i++)q(a+i,227,P.red,.4)}
  // rain pipe between two houses
  for(let y=150;y<217;y++)q(0,y,trim,y%13==0?.95:.35,E(y))};
 for(let k=0;k<N;k++)house(k);
 for(let i=-4;i<3;i++){const a=ALLEY[0]+i*ALLEY[2],b=a+ALLEY[1],m=(a+b)/2,q=(x,y,f,g,ry,rx,l)=>put(1,x,y,f,g,ry,rx,l),w=HOUSE[ORDER[(9+i*2)%8]][0];
  // the end wall of the left house, turned to the alley; trees behind; the ground that comes to us; a low gate
  for(let y=126;y<236;y++)for(let x=a;x<a+3;x++){const t=y-126-(a+3-x)*3;if(t>=0)q(x,y,t<2?P.cap:w,t<2?.7:x==a+2?.98:.80)}
  for(let x=a+3;x<b;x++){const h=Math.round(183-2.5*hs(x>>1,8+i)-(x-a)*.2);for(let y=h;y<206;y++)q(x,y,P.leaf,.10+.55*hs((x+((y>>1)&1))>>1,y>>1));for(let y=200;y<235;y++)q(x,y,P.road,.5+.12*hs(x,y>>1));for(let y=197;y<202;y++)q(x,y,y==197?P.white:P.cream,y==197?.8:.45);
   for(let y=222;y<235;y++)if(x%2==0||y==222||y==228)q(x,y,P.iron,.35)}
  q(a+6,207,P.lamp,1,9,9,1);q(a+6,208,P.lamp,1,9,9,1);for(let y=209;y<228;y++)for(let x=a+3;x<b;x++){const o=((H+y-118)*W+x+32)*4;if(x+32>=0&&x+32<W)d[o+3]=150*Math.exp(-((x-a-6)**2+(y-212)**2)/90)}}
 // ---- the pavement, the kerb in black and white, the road. g of the road: how far a dot is from the houses
 for(let x=-32;x<688;x++){for(let y=234;y<KERB;y++)put(1,x,y,P.pave,.55+.12*hs(x>>3,y)-(x%16==0?.2:0));put(1,x,KERB,(x/9|0)%2?P.white:P.iron,.6);put(1,x,KERB+1,(x/9|0)%2?P.white:P.iron,.25);
  for(let y=KERB+2;y<294;y++)put(1,x,y,P.road,.40+.10*hs(x>>2,y)+.10*hs(x>>5,y>>2));put(1,x,KERB+3,P.sun,.35);if(((x+400)%46)<22){put(1,x,252,P.white,.6);put(1,x,253,P.white,.5)}}
 // bins of the town at two gates, a bicycle at a post
 for(const[x,f]of[[318,P.bin],[324,P.blue],[424,P.bin],[212,P.bin]])for(let y=226;y<236;y++)for(let i=0;i<5;i++)put(1,x+i,y,f,y<228?.75:i==0?.6:i==4?.15:.4);
 {const x=388,y=235,c=(cx,r)=>{for(let a=0;a<40;a++)put(1,cx+Math.cos(a/40*6.283)*r,y-r+Math.sin(a/40*6.283)*r,P.iron,.05)};c(x,4.4);c(x+13,4.4);const l=(a,b,e,f,p)=>{for(let i=0;i<=16;i++)put(1,x+a+(e-a)*i/16,y+b+(f-b)*i/16,p,.7)};l(0,-4,4,-11,P.red);l(4,-10,11,-11,P.red);l(5,-9,7,-4,P.red);l(7,-4,11,-10,P.red);l(0,-4,7,-4,P.red);l(13,-4,11,-13,P.red);l(9,-13,12,-13,P.iron);l(2,-12,5,-12,P.iron)}
 // ---- what moves: people on the pavement, a bicycle and cars on the road. Drawn over a copy, only in this strip
 const A=206-118,B=262-118,o0=(H+A)*W*4,o1=(H+B)*W*4,rect=[{x:0,y:H+A,w:W,h:B-A}];let keep=d.slice(o0,o1),T=0;
 const man=(x,D,t,k)=>{const s=[P.sun,P.red,P.ice,P.white,P.lilac][k%5],b=[P.iron,P.blue,P.pale,P.ox][k%4],w=Math.sin(t*7+k),y=237,p=(i,j,f,g=.5)=>put(1,x+D*i,y-j,f,g);p(0,15,P.iron,.1);p(1,15,P.iron,.1);p(0,14,P.skin);p(1,14,P.skin,.7);for(let j=8;j<13;j++)for(let i=0;i<3;i++)p(i-.5,j,s,i==0?.35:.65);p(1+(w>0?1:-1),9,P.skin);for(let j=0;j<8;j++){const e=j<5?Math.round(w*(5-j)*.42):0;p(e,j,j<3?P.skin:b,.45);p(1-e,j,j<3?P.skin:b,.25)}if(k%4==1){for(let i=-5;i<7;i++)p(i,17+(Math.abs(i-.5)<3.5?1:0),P.red,.6);p(1,16,P.iron)}};
 const car=(x,D,k,y)=>{const c=[P.cab,P.white,P.red,P.grey][k%4],L=44,p=(i,j,f,g=.5,a=0)=>put(1,x+(D>0?i:L-1-i),y-j,f,g,9,9,a);
  for(let j=2;j<9;j++)for(let i=(j>7?1:0);i<L-(j>6?2:j>4?1:0);i++)p(i,j,c,j==8?.95:j<4?.18:.5);for(let j=9;j<15;j++){const a=7+(j-9)*.9,b=33-(j-9)*1.5;for(let i=Math.round(a);i<b;i++){const m=i==20||i==21||i<a+1||i>b-2||j==14;p(i,j,m?c:P.glass,m?(j==14?.9:.45):.02)}}
  for(const w of[9,34])for(let j=-1;j<5;j++)for(let i=-3;i<4;i++)if(i*i+(j-2)*(j-2)<11)p(w+i,j,P.iron,i*i+(j-2)*(j-2)<3?.9:.05);for(let i=3;i<L-3;i++)p(i,-1,P.iron,.1);if(k%4==0)for(let i=17;i<24;i++)p(i,15,P.lamp,.6,1);p(L-1,6,P.lamp,1,1);p(L-2,6,P.lamp,1,1);p(0,6,P.red,.9,.8);for(let i=1;i<26;i++)for(let j=0;j<3;j++)if(hs(i>>1,j)>i/30)p(L+i,j-1,P.road,.5,(1-i/26)*.6)};
 // a bus in the green of Singapore: one deck or two, dark glass all along, the number of its line in lights over the windscreen
 const bus=(x,D,k,y)=>{const L=106,two=hs(k,61)<.5,H=two?41:29,p=(i,j,f,g=.5,a=0)=>put(1,x+(D>0?i:L-1-i),y-j,f,g,9,9,a),seat=hs(k,8);
  for(let j=2;j<H;j++)for(let i=j>H-3?1:0;i<L-(j>H-3?2:j>H-5?1:0);i++){const v=j==H-1?.95:j<5?.14:j<9?.42:.60;p(i,j,j==9||two&&j==24?P.white:P.bus,j==9||two&&j==24?.7:v,j<5?.1:.55)}
  const row=(a,b)=>{for(let j=a;j<b;j++)for(let i=3;i<L-1;i++){const post=i%15==2,e=j==b-1;p(i,j,post?P.iron:P.glass,post?.12:e?.97:hs((i/15|0)+k*9,b)<seat&&j<a+4&&i%15>5&&i%15<10?.30:.93,post?.1:.45)}};row(12,22);if(two)row(27,37);
  for(let j=4;j<21;j++)for(const i of[80,81,87,88,94])p(i,j,i==87?P.iron:P.glass,i==87?.1:.06,.35);for(let j=two?22:23;j<(two?25:27);j++)for(let i=L-22;i<L-3;i++)p(i,j,i>L-10&&(i*3+j*2)%5<3?P.lamp:P.iron,i>L-10?.9:.05,i>L-10?1:0);
  for(let i=26;i<62;i++)for(let j=4;j<8;j++)p(i,j,P.pale,j==4?.35:.55,.4);for(let i=30;i<56;i++)if(hs(i>>2,k)<.6)p(i,6,P.red,.5);
  for(const w of[22,76])for(let j=-1;j<8;j++)for(let i=-5;i<6;i++){const r=i*i+(j-3)*(j-3);if(r<24)p(w+i,j,P.iron,r<6?.9:.05)}for(let i=3;i<L-3;i++)p(i,-1,P.iron,.1);for(const j of[5,6]){p(L-1,j,P.lamp,1,1);p(L-2,j,P.lamp,1,1);p(0,j,P.red,.9,.8)}for(let i=1;i<30;i++)for(let j=0;j<4;j++)if(hs(i>>1,j)>i/34)p(L+i,j-1,P.road,.5,(1-i/30)*.6)};
 let busy=false;const live=t=>{T=t;busy=false;d.set(keep,o0);lim=[A,B];for(let i=0;i<4;i++){const D=i&1?-1:1,q=t/[96,120,140,110][i]+hs(i,3),k=Math.floor(q),u=q-k;man(D>0?-40+u*740:700-u*740,D,t,k*3+i)}
  // each lane has a place for a car or a bus every ten seconds or so, and some places stay empty. All run at one speed, so nothing overtakes
  for(let i=0;i<2;i++){const D=i?1:-1,Q=[13,10.5][i],q=t/Q+.45*i+.2,V=88;for(let e=2;e>=0;e--){const k=Math.floor(q)-e,x=(q-k)*Q*V,h=hs(k,i+50);if(x>1010||h>.78)continue;busy=true;(h<.24?bus:car)(Math.round(D>0?-150+x:750-x),D,k+i*2,D>0?258:249)}}lim=null};
 live(3);
 // a click on a window opens or closes its shutters: they swing for half a second. Only the houses that move are drawn again, and only their windows go to the graphics card
 const at=(x,y)=>{if(y<155||y>193)return null;for(let k=0;k<N;k++){const r=x-XH(k);if(r>=0&&r<G)return k*3+(r<18?0:r<34?1:2)}return null};
 const redraw=l=>{d.set(keep,o0);const r=[...new Set(l.map(i=>Math.floor(i/3)))].map(k=>{house(k);const x=Math.max(0,XH(k)+32);return{x,y:H+155-118,w:Math.min(W,XH(k)+32+G)-x,h:40}});d.set(keep,o0);live(T);return r.filter(a=>a.w>0)};
 const turning=new Set(),toggle=(i,now)=>{open.has(i)?open.delete(i):open.add(i);turning.add(i);return swing(now?9:0)};
 const swing=dt=>{if(!turning.size)return null;const l=[...turning];for(const i of l){const to=open.has(i)?1:0,f=ajar.get(i)||0,n=to?Math.min(1,f+dt/.6):Math.max(0,f-dt/.5);ajar.set(i,n);if(n==to)turning.delete(i)}return redraw(l)};
 return{w:W,h:H*3,d,rect,live,at,toggle,swing,/* something fast is on the road: draw it twice as often */get busy(){return busy}}}
