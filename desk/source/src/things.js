// What lies in the drawers, as a relief seen from above: each thing says for a place on it how high it is there, and its colour. All sizes in centimetres, all heights from its own underside.
// The camera of the scene looks at the relief (DRAWERF in shaders.js), so perspective, overlap and shadow come by themselves
const MW=244,MH=148,Q=.25; // 61 cm from left to right and 37 from the front board to where the desk hides the rest, four points to a centimetre
const {hypot,abs,sqrt,max,min,floor,sin,cos,PI,atan2}=Math;
let K=0; // the colour of the last place
const c=(k,h)=>(K=k,h),no=-1,hs=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)},mod=(a,b)=>a-b*floor(a/b);
const mix=(a,b,t)=>{const f=s=>((a>>s&255)*(1-t)+(b>>s&255)*t)|0;return f(16)<<16|f(8)<<8|f(0)},dim=(a,t)=>mix(0,a,t);
const round=(x,y,w,l,r)=>hypot(max(0,abs(x)-w/2+r),max(0,abs(y)-l/2+r))<=r; // a rectangle with round corners
const bar=(y,r)=>abs(y)<r?r+sqrt(r*r-y*y):no; // a round bar that lies along x
// a sheet of paper or card with a soft shade at its border, so that one sees where it ends
const sheet=(w,l,h,k,f)=>[w,l,(x,y)=>{if(abs(x)>w/2||abs(y)>l/2)return no;const e=min(w/2-abs(x),l/2-abs(y));return c(e<.3?dim(k,.80):f?f(x,y,k)??k:k,h)}];
// writing that nobody can read: grey lines of words
const lines=(gap,ink,m=1.6)=>(x,y,k)=>{const n=floor(y/gap);return abs(mod(y,gap)-gap/2)<.16&&x>-m*3.4+hs(n,3)*.6&&x<m*(1.2+2.2*hs(n,1))&&hs(floor(x/.9),n)>.16?ink:k};
const book=(w,l,h,cov,page,band)=>[w,l,(x,y)=>{if(!round(x,y,w,l,.5))return no;if(x>w/2-.5||abs(y)>l/2-.35)return c(page,h-.35);if(band&&abs(x-w*.32)<.32)return c(band,h+.08);if(x<-w/2+1.3)return c(dim(cov,.72),h);return c(cov,h)}];
const box=(w,l,h,k,rim=.6,floor_=.4,in_=k)=>[w,l,(x,y)=>round(x,y,w,l,.5)?abs(x)>w/2-rim||abs(y)>l/2-rim?c(k,h):c(in_,floor_):no];
const pen=(body,cap,L=14,r=.62)=>[L,2*r,(x,y,p=0)=>{if(abs(x)>L/2)return no;const q=x>L/2-1.4?r*(.35+.65*(L/2-x)/1.4):r,h=bar(y,q);if(h<0)return no;return c(x<-L/2+5.2?(abs(x+L/2-5)<.3||x<-L/2+4.6&&x>-L/2+.6&&abs(y-r*.8*sin(p))<.24&&cos(p)>-.2?0xd8b070:cap):x>L/2-1.4?0x9aa4ac:body,h+(x<-L/2+4.6&&x>-L/2+.6&&abs(y-r*.8*sin(p))<.2&&cos(p)>-.2?.3*max(0,cos(p)):0))}];
const pencil=(k,L=17)=>[L,1.1,(x,y,p=0)=>{if(abs(x)>L/2)return no;const t=L/2-x,r=t<2?.55*(.15+.85*t/2):.55,h=bar(y,r);if(h<0)return no;return c(t<.5?0x2c2a34:t<2?0xd8b48a:x<-L/2+.9?0xc87878:x<-L/2+1.7?0xb8a878:abs(y-.4*sin(p))<.17&&cos(p)>0||abs(y+.4*sin(p))<.17&&cos(p)<0?mix(k,cos(p)>0?0xffffff:0,.38):k,h)}];
const ring=(x,y,R,r)=>{const d=abs(hypot(x,y)-R);return d<r?r+sqrt(r*r-d*d):no};
const ball=(k,r=.95)=>[2*r,2*r,(x,y,p=0)=>{const d=hypot(x,y);if(d>=r)return no;const z=sqrt(r*r-d*d),v=y*cos(p)-z*sin(p);return c(hypot(x+.25,y-.3)<.28?0xfff4e0:abs(x*.6+v)<.32?mix(k,0xffffff,.5):k,r*.8+z)}];
const spool=(k,r=1.5)=>[2*r,2*r,(x,y)=>{const d=hypot(x,y);return d<r?c(d<.4?0x3a2a24:d<r*.7?0xc8a070:k,d<r*.7?2.4:2.1):no}];
const clip=k=>[3.2,.9,(x,y)=>ring(max(0,abs(x)-1.15),y,.34,.15)>0?c(k,.25):no];
const rubber=(k,R=2.2)=>[2*R+1,2*R+1,(x,y)=>{const a=atan2(y,x),q=ring(x*(1+.12*sin(2*a+1)),y*1.15,R,.17);return q>0?c(k,q):no}];
const five=(a,b,s)=>[3.4,3.4,(x,y)=>abs(x)+abs(y)<2.1?c(x+s*y>0?a:b,2.2-.9*(abs(x)+abs(y))):no];
const THINGS={
 // left: to write with
 tray:()=>[40,25,(x,y)=>{if(!round(x,y,40,25,.8))return no;const g=.93+.07*sin(y*5+sin(x*.3)*1.2),rim=abs(x)>19.2||abs(y)>11.7||x>9.6&&x<10.3||x<9.7&&y>4.2&&y<4.9||x>10.2&&y>-1.2&&y<-.5;return rim?c(dim(0xbc8850,g),1.9):c(dim(0xa06e44,g),.4)}],
 penBlue:()=>pen(0x33558e,0x26406e),penRed:()=>pen(0xa83c38,0x8a2c30),penBlack:()=>pen(0x3a3f4e,0x2c3040),fountain:()=>pen(0x2e5a4c,0x24483e,13.5,.65),
 pencilY:()=>pencil(0xd89a3c),pencilG:()=>pencil(0x4e8458,13),pencilR:()=>pencil(0xb84a3c,10),
 marker:()=>pen(0xd8c85a,0xb8a83c,12,.8),
 ruler:()=>[30,3,(x,y)=>abs(x)<15&&abs(y)<1.5?c(y>.5&&mod(x,1)<.3?0x6a4a30:hypot(x+14,y)<.3?0x4a3020:0xe0b878,.3):no],
 steel:()=>[21,2.4,(x,y)=>abs(x)<10.5&&abs(y)<1.2?c(y>.4&&mod(x,1)<.3?0x586470:0xb4c0c8,.2):no],
 eraser:()=>[5.4,2.6,(x,y)=>round(x,y,5.4,2.6,.4)?c(x>.6?0xe8e2dc:0x4a72a4,1.3):no],
 sharpener:()=>[2.6,1.7,(x,y)=>round(x,y,2.6,1.7,.2)?c(hypot(x,y)<.5?0x586470:0xa8b4bc,1.2):no],
 tin:()=>[9.4,9.4,(x,y)=>{const d=hypot(x,y);return d<4.7?d>4.2?c(0xc2a878,2.5):c(0x7a6850,.3):no}],
 clipS:()=>clip(0xc8d0d4),clipR:()=>clip(0xc45048),clipB:()=>clip(0x5c84bc),bandR:()=>rubber(0xb84c3c,1.9),bandG:()=>rubber(0x6c9060,1.6),bandB:()=>rubber(0xc89c60,2.5),
 scissors:()=>[18,8,(x,y)=>{for(const s of [-1,1]){const r=ring(x+6.2,(y-s*2.1)*1.15,1.7,.42);if(r>0)return c(0xc85e34,r+.1);if(x>-4.6&&x<9&&abs(y-s*(-.10*(x-1)+(x<1?.35:0)))<.55*(1-max(0,x-5)/4.4))return c(hypot(x-1,y)<.4?0x586470:s>0?0xc8d2d8:0x94a0aa,s>0?.55:.35)}return no}],
 tape:()=>[8.4,8.4,(x,y)=>{const d=hypot(x,y);return d<4.2&&d>2.4?c(d<2.8?0xe8dcc8:0xc89c5c,1.9):no}],
 stapler:()=>[13,3.4,(x,y)=>round(x,y,13,3.4,1)?abs(y)<1.2&&x<5.6?c(abs(y)<.35?0xb85a50:0x963c3c,3.2+x*.12):c(0x3a3a48,.8):no],
 glass:()=>[17,8,(x,y)=>{const u=x-4.4,d=hypot(u,y);if(d<4){if(d>3.45)return c(0xc8a45c,.9);return c(u-y*.7<-.6&&u-y*.7>-2?0xd4e0e4:0x8ca4ac,.4)}return x<.6&&abs(y)<.65?c(x<-7.6?0xc8a45c:0x5a3024,bar(y,.65)):no}],
 case_:()=>[17,6.4,(x,y)=>{if(!round(x,y,17,6.4,2.6))return no;const e=min(3.2-abs(y),8.5-abs(x));return c(abs(y-.3)<.2&&abs(x)<7.4?0xc8b070:0x48587c,min(2.6,1+e*1.1))}],
 // middle: paper
 paper:()=>sheet(21,29.7,.12,0xe0d6c6,lines(1.15,0x9c94a4,2.6)),paperB:()=>sheet(21,29.7,.12,0xc8ccd2,lines(1.15,0x848ca4,2.6)),
 graph:()=>sheet(21,29.7,.12,0xd8dccc,(x,y,k)=>mod(x,1.5)<.25||mod(y,1.5)<.25?0xb0c0b4:k),
 folder:()=>[24,32,(x,y)=>abs(x)>12||abs(y)>16||y>14.8&&x>-3?no:c(min(12-abs(x),16-abs(y))<.35?0xa07c4c:0xc89e66,.35)],
 noteG:()=>book(15,21,1.6,0x3e6258,0xe0d4bc,0x8a3c3c),noteP:()=>book(13,18,1.4,0x6c4468,0xe0d4bc,0xc8a050),noteK:()=>book(17,24,1.9,0x3a4668,0xd8ccb4),noteR:()=>book(10,15,1.1,0xa4483e,0xe8dcc4,0x3a3040),
 envelope:()=>sheet(22,11,.25,0xe8dcc4,(x,y,k)=>abs(y-5.5+abs(abs(x)-11)*.62)<.28?0xb4a48c:k),
 airmail:()=>sheet(22,11,.25,0xe4e2da,(x,y,k)=>{const e=min(11-abs(x),5.5-abs(y));if(e<.95){const s=mod(x+y,3.6);return s<1.2?0xb84848:s>1.8&&s<3?0x44689c:k}return x>7&&x<9.6&&y>1.2&&y<4.2?(hypot(x-8.3,y-2.8)<.9?0xd8a050:0x54886c):x<2&&x>-5&&mod(y,1.3)<.3&&y<1.5&&y>-2.8?0x8890a0:k}),
 kraft:()=>sheet(24,17,.4,0xb48858,(x,y,k)=>y>4.5&&y<4.8?0x8c6640:hypot(x,y-5)<.9?0xa84c3c:k),
 cardSea:()=>sheet(15,10.5,.15,0xe8dcc8,(x,y,k)=>abs(x)>6.8||abs(y)>4.6?k:y>1&&hypot(x-2,y-1)<1.5?0xffd890:y>3?0x7c5c94:y>1.6?0xd87c74:y>.6?0xeca868:hs(floor(x*2),floor(y*3))>.8?0xd8a070:0x3c6488),
 cardHill:()=>sheet(15,10.5,.15,0xe8dcc8,(x,y,k)=>abs(x)>6.8||abs(y)>4.6?k:y<-1+sin(x*.7)*1.1?0x5c8450:y<.8+sin(x*.45+2)*1.4?0x3c6860:y<3?0xa8c4cc:0x7ca0bc),
 cardCity:()=>sheet(15,10.5,.15,0xe8dcc8,(x,y,k)=>abs(x)>6.8||abs(y)>4.6?k:y<-2.6?0x34506c:y<-2.2+hs(floor(x/1.3),2)*4.6?(hs(floor(x*2),floor(y*2))>.7?0xf0c070:0x3c3458):0x8c5c84),
 photo:()=>sheet(9,9.5,.12,0xe8e0d2,(x,y,k)=>abs(x)<3.8&&y>-2.6&&y<4?hypot(x+.6,y+.2)<1.5||hypot(x+.6,y-1.8)<.9?0xc87c44:y<-.8?0x5c7850:0x88a8b8:k),
 map:()=>[23,15,(x,y)=>{if(abs(x)>11.5||abs(y)>7.5)return no;const v=sin(x*.55+sin(y*.6)*1.4)+cos(y*.7-x*.2),f=mod(x,5.75);return c(f<.35||abs(y)<.18?0xb8b098:abs(v)<.16?0xd8a058:v>1?0x94b47c:v<-.9?0x7ca4bc:0xd8d0b0,.4+.3*abs(f/5.75-.5))}],
 stamps:()=>sheet(10,8,.12,0xe0d8c8,(x,y,k)=>{const a=mod(x+5,2.5),b=mod(y+4,2);return a<.4||b<.4?k:[0xb85c50,0x5c84a8,0x6c9464,0xc8984c][floor(hs(floor((x+5)/2.5),floor((y+4)/2)*3+1)*4)]}),
 red:()=>[9,17,(x,y)=>round(x,y,9,17,.3)?c(abs(hypot(x,y+.5)-1.9)<.4||hypot(x,y+.5)<.7||abs(y-6)<.22?0xe0ac58:0xb03a34,.3):no],
 clipboard:()=>[24,32,(x,y)=>round(x,y,24,32,1)?abs(x)<4.5&&y>13?c(0xa8b4bc,1.6):abs(x)<10.6&&y<13&&y>-15?c(abs(mod(y,1.2)-.6)<.15&&x>-8.6&&x<2+6*hs(floor(y/1.2),4)?0xa09ca8:0xe0d8c8,.7):c(0x7a5030,.5):no],
 // right: odds and ends
 carton:()=>box(20,14,3.2,0xb08a5c,.5,.35,0x8a6844),lid:()=>box(16,12,1.1,0x4c6c8c,.45,.2,0xb4a488),
 biscuit:()=>[21,21,(x,y)=>{const d=hypot(x,y);return d<10.4?d>9.8?c(0x88a4bc,4.3):d>9.4?c(0x3c5c88,4.1):c(0x8c949c,.4):no}],
 spoolR:()=>spool(0xa8443c),spoolB:()=>spool(0x44689c),spoolY:()=>spool(0xd0a048),spoolW:()=>spool(0xe0d4c4),spoolG:()=>spool(0x5c8458),
 button:()=>[1.8,1.8,(x,y)=>hypot(x,y)<.9?c(hypot(abs(x)-.25,abs(y)-.25)<.16?0x3a2a2c:0xd8c0a0,.35):no],buttonB:()=>[2.2,2.2,(x,y)=>hypot(x,y)<1.1?c(hypot(abs(x)-.3,abs(y)-.3)<.18?0x1c2440:0x5474a8,.4):no],
 spoolL:()=>[3,2.6,(x,y,p=0)=>{const e=abs(x)>1.05,h=abs(x)<1.5?bar(y,e?1.3:1.05):no;return h<0?no:c(e?0xc8a070:abs(y-.9*sin(p)-x*.3)<.26&&cos(p)>-.3?0xf0c878:0xb84c50,h+(e?0:.2))}],
 cushion:()=>[6,6,(x,y)=>{const d=hypot(x,y);return d>3?no:c(hs(floor(x*1.6),floor(y*1.6))>.82?0xe8e0d0:0xb0484c,1.2+1.8*sqrt(1-d*d/9))}],
 cable:()=>[17,14,(x,y)=>{let h=no;for(let i=0;i<4;i++){const q=ring(x+1.4-.55*i+.2*i*i,(y-.35*i)*1.12,4.9-.35*i,.33);if(q>0)h=max(h,q+i*.42)}if(h>0)return c(0x4a5066,h);if(x>4&&x<7&&abs(y+3+(x-4)*.5)<.33)return c(0x4a5066,.6);if(x>=7&&x<8.4&&abs(y+4.6)<.7)return c(0xb4bcc4,.7);return hypot(x+1.2,y-5.4)<.9?c(0xc89c60,2.2):no}],
 cableW:()=>[15,12,(x,y)=>{let h=no;for(let i=0;i<3;i++){const q=ring((x+.5*i)*.86,y-.4*i,4.2-.3*i,.3);if(q>0)h=max(h,q+i*.4)}if(h>0)return c(0xd4ccc4,h);return x>4.6&&x<7.2&&abs(y-2)<1.2?c(0xe0d8d0,1.8):no}],
 camera:()=>[13,9,(x,y)=>{const d=hypot(x-.4,y+.1);if(d<3.1)return c(d<1.5?hypot(x+.3,y-.5)<.6?0xd4ecf4:0x3c6488:d<2.1?0x2c2c3c:d<2.6?0xd0d8dc:0x343444,d<1.5?3.9:d<2.6?4.5:4.2);if(!round(x,y,13,8,.9))return no;return c(y>2.4||y<-3.4?0xb8c0c4:abs(x)>5.9?0x9ca4ac:hs(floor(x*3),floor(y*3))>.7?0x5c4034:0x6c4a3a,3.1)}],
 strap:()=>[22,14,(x,y)=>abs(hypot(x*.62,y)-5.4+sin(x*.7)*.4)<.6&&!(y<-2&&abs(x)<4)?c(0x6a4430,.35):no],
 torch:()=>[17,4.2,(x,y,p=0)=>{if(abs(x)>8.5)return no;const r=x>5.4?2.1:x>4?1.4+.5*(x-4):1.4,h=bar(y,r);if(h<0)return no;return c(x>8?0xe8e0c8:x>5.4?0x94a0a8:abs(x-1.6)<.8&&abs(y-1.2*sin(p))<.5&&cos(p)>0?0xb84c3c:mod(x,1.1)<.4&&x<-1?0x3c4c5c:0x64788a,h)}],
 cassette:()=>[10,6.4,(x,y)=>round(x,y,10,6.4,.3)?c(hypot(abs(x)-2.1,y)<.6?0xd8d0c4:abs(x)<4.3&&y<2.4&&y>-1.6?(abs(y)<.9&&abs(x)<3?0x2c2834:y>1.2?0xc86c4c:0xd8c8a4):0x6a6474,1.2):no],
 film:()=>[5,2.6,(x,y,p=0)=>{const h=abs(x)<2.5?bar(y,abs(x)>2.1?1.3:1.2):no;return h<0?no:c(abs(x)>2.1?0x8c98a0:abs(y-1.1*sin(p))<.34&&cos(p)>0?0xf4e4c0:x>.6?0xb84c3c:0xd8ac4c,h)}],
 cell:()=>[5,1.4,(x,y,p=0)=>{const h=abs(x)<2.5?bar(y,x>2.2?.3:.7):no;return h<0?no:c(x>1.2?0xc88848:abs(y-.6*sin(p))<.24&&cos(p)>0?0xd8dce0:0x3c4454,h)}],
 key:()=>[7.4,3,(x,y)=>ring(x+2.4,y,1,.32)>0?c(0xcca050,.4):x>-1.3&&x<3.6&&(abs(y)<.3||y<0&&y>-1&&(abs(x-3)<.35||abs(x-2)<.3))?c(0xcca050,.35):no],
 tag:()=>[5,2.6,(x,y)=>round(x,y,5,2.6,.6)?c(hypot(x+1.9,y)<.35?0x3a3040:0x6c9c84,.4):no],
 marbleB:()=>ball(0x4478b0),marbleG:()=>ball(0x54946c),marbleO:()=>ball(0xc87840),marbleP:()=>ball(0xa85c8c),
 mouse:()=>[6.4,11,(x,y)=>{const d=hypot(x/3.1,y/5.4);return d>1?no:c(y>1.4&&abs(x)<.16||abs(y-1.4)<.16?0x7c7480:hypot(x,y-3)<.5?0x5c5868:0xc8bcac,1.2+2.2*sqrt(1-d*d))}],
 five:()=>five(0xb84c54,0x4c7ca0,1),fiveG:()=>five(0x5c9060,0xd8a84c,-1),
 cards:()=>[9,6.2,(x,y)=>round(x,y,9,6.2,.5)?c(abs(x)>3.9||abs(y)>2.5?0xe4dccc:mod(x+y,1.2)<.4||mod(x-y,1.2)<.4?0xd89088:0xa84444,1.7):no],
 card:()=>[9,6.2,(x,y)=>round(x,y,9,6.2,.5)?c(abs(x)<2.6&&(hypot(mod(x,1.8)-.9,y-1.3)<.5||hypot(mod(x,1.8)-.9,y+1.3)<.5)?0xb04040:0xe8e0d0,.12):no],
 wool:()=>[5.8,5.8,(x,y,p=0)=>{const d=hypot(x,y);if(d>2.9)return no;const z=2.9*sqrt(1-d*d/8.41),v=y*cos(p)-z*sin(p),u=x<-.4?x*.9+v*.5:x*.35-v;return c(mod(u,1.5)<.5?0x8c3440:0xc8505c,1.1+z)}],needle:()=>[24,1.2,(x,y)=>abs(x)>12?no:x<-11?c(0xd89c50,bar(y,.6)):abs(y)<.3?c(0xe0c898,.6):no],
 charger:()=>[6,5,(x,y)=>round(x,y,6,5,.7)?c(abs(x)<1.6&&abs(y)<.4?0xa49c98:0xdcd4cc,2.4):no],
 cloth:()=>[27,17,(x,y)=>round(x,y,27,17,1.5)?c(abs(abs(x)-9.6)<.7||abs(abs(x)-11.4)<.3?0xb86c60:hs(floor(x*2),floor(y*2))>.7?0xd0c4b4:0xdcd0c0,1.1+.25*sin(x*.8+y*.25)+.2*sin(y*.9)):no],
 // asleep in a ring, the tail round the paws; awake the head is up and the eyes are open
 kitten:(up)=>[22,15,(x,y)=>{const hx=x+5.4,hy=y+2.6,H=hypot(hx,hy*1.05),z=up?.9:0,e=min(hypot(hx+2.2,(hy-1.7)*1.2),hypot(hx-2.2,(hy-1.7)*1.2));
  if(e<1.25)return c(e<.6?0xd89888:0x8c8490,4.2+z-e*.3);
  if(H<3.5){const g=1.6+z+2.6*sqrt(max(0,1-H*H/12.6));if(hypot(abs(hx)-1.35,(hy+1.6)*(up?1:2.2))<(up?.75:.55))return c(up?(abs(abs(hx)-1.35)<.22?0x1c2030:0xc8d870):0x2c2834,g);if(hypot(hx,hy+2.5)<.5)return c(0xd88c84,g);
   return c(hy<-1.9||abs(hx)<.4&&hy<0?0xe8e0d8:abs(hx)<.35||abs(abs(hx)-1.1)<.28&&hy>.2?0x5c5464:0xa49ca4,g)}
  const a=atan2(y,x),t=hypot(x/10.6,(y+.4)/7.2);if(y<-2.4&&t<1&&t>.76)return c(mod(a*7,1.6)<.6?0x5c5464:0xa49ca4,2);
  const d=hypot((x-1.4)/8.8,(y-.8)/6);return d>1?no:c(mod(x+y*.25,2.6)<.95&&y>-3.6?0x5c5464:0xa49ca4,.8+3.4*sqrt(1-d*d))}]};
const made={},thing=(n,up)=>made[n+(up?1:'')]??=THINGS[n](up);
// Lays a thing at a place (x from the left, y from the front board), turned by a. It lies on what is under it; a long one leans on what is under each of its halves. lift: how high it is thrown. roll: how far a round one has turned
const AO=new Int32Array(MW*MH),AP=new Float32Array(MW*MH),AH=new Float32Array(MW*MH),AK=new Int32Array(MW*MH),CA=new Uint16Array(70),CB=new Uint16Array(70);
// the height under two thirds of the places: what only touches an edge does not lift
const top=(c,n)=>{let k=n*.66,i=0;while(i<69&&(k-=c[i])>=0)i++;return n?i/10:0};
function lay(m,id,n,x,y,a=0,lift=0,up=0,roll=0){const[w,l,f]=thing(n,up),C=cos(a),S=sin(a),X=abs(w*C)/2+abs(l*S)/2+.3,Y=abs(w*S)/2+abs(l*C)/2+.3,x0=max(0,floor((x-X)/Q)),x1=min(MW-1,floor((x+X)/Q)+1),y0=max(0,floor((y-Y)/Q)),y1=min(MH-1,floor((y+Y)/Q)+1),W=m.h;let N=0,na=0,nb=0;CA.fill(0);CB.fill(0);
 for(let j=y0;j<=y1;j++){const v=(j+.5)*Q-y;for(let i=x0;i<=x1;i++){const u=(i+.5)*Q-x,p=u*C+v*S,h=f(p,v*C-u*S,roll);if(h<0)continue;const o=j*MW+i;AO[N]=o;AP[N]=p;AH[N]=h;AK[N++]=K;const b=(W[o]*10+.5)|0;if(p<0){CA[b]++;na++}else{CB[b]++;nb++}}}
 let a0=top(CA,na),b0=top(CB,nb);if(w<=9)a0=b0=max(a0,b0);
 for(let k=0;k<N;k++){const o=AO[k],h=min(6.2,a0+(b0-a0)*min(1,max(0,AP[k]/w+.5))+AH[k]+lift);if(h<=W[o])continue;const q=AK[k];W[o]=h;m.id[o]=id;m.c[o*4]=q>>16;m.c[o*4+1]=q>>8&255;m.c[o*4+2]=q&255;m.c[o*4+3]=h*40}}
// an empty drawer, lined with old paper
let empty;const fresh=()=>({h:new Float32Array(MW*MH),id:new Uint8Array(MW*MH),c:new Uint8Array(MW*MH*4)}),bare=()=>{if(!empty)empty=lining();const m=fresh();copy(m,empty);return m};
const lining=()=>{const m=fresh();for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const o=(j*MW+i)*4,x=i*Q,y=j*Q,s=hs(floor(x),floor(y))*8,k=hypot(mod(x+(floor(y/3)&1)*1.7,3.4)-1.7,mod(y,3)-1.5)<.55;m.c[o]=(k?104:126)+s;m.c[o+1]=(k?96:114)+s;m.c[o+2]=(k?96:102)+s}return m};
const copy=(a,b)=>{a.h.set(b.h);a.id.set(b.id);a.c.set(b.c)};
const size=n=>thing(n);
export {size,MW,MH,Q,THINGS,lay,bare,copy};
