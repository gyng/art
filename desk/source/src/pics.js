// The wall picture and the photo on the desk. Each shows another view, by uView: 0 the bay, 1 the port, 2 the street.
// They are painted once into a small texture. As code in the shader of the room they took D3D 0.6 to 0.9 s of its time to build it.
// One block for each view, one below the other: 63 rows of 45 points for the wall, then 23 rows of 17 for the photo. x goes to the right and y up, both from the middle
import {PHOTO} from './look.js';
const mod=(a,b)=>a-b*Math.floor(a/b),{abs,trunc,hypot,fround}=Math,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),cl=v=>v<0?0:v>1?1:v;
const wall=(view,x,y)=>{let a=mix([.40,.24,.24],[.17,.14,.28],cl((y+8)/34));if(hypot(x+6,y-14)<6)a=[.62,.32,.16];if(y<-9)a=mod(y+x*.13,3)<1?[.24,.20,.34]:[.15,.14,.27];
 if(view<1){let c=false;for(let i=0;i<2;i++){const X=x-(i==0?-9:8),t=i==0?9:13;c=c||y>-14&&y<2&&(X==-3||X==3)||y>=2&&y<t&&abs(X)<=(t-y)*.18||y==2&&X>-7&&X<11||y>2&&y<t&&abs(fround(X-fround((t-y)*fround(.85))))<fround(.6)}if(c)a=[.10,.17,.36];if(y<=-14){let h=trunc((x+40)/4)*7+trunc((y+60)/3);h=(h*5+trunc(h/3))%4;a=y<-28?[.09,.08,.14]:h==0?[.48,.17,.12]:h==1?[.13,.24,.42]:h==2?[.50,.31,.12]:[.14,.32,.28]}}
 else if(view<2){const h=trunc((x+40)/11),u=(x+40)%11;if(y<8)a=u==0?[.50,.42,.40]:h==2?[.30,.46,.52]:h==3?[.52,.30,.36]:h==4?[.50,.42,.26]:[.34,.46,.34];if(y>=8&&y<14)a=mod(x,2)<1?[.42,.18,.12]:[.34,.13,.10];if(y>-6&&y<4&&u>1&&u!=4&&u!=7)a=[.14,.17,.26];if(y<-12&&y>-24&&u>1)a=[.13,.09,.13];if(y<-25)a=[.22,.20,.26]}
 else{const R=hypot(x+11,y+2);if(abs(R-7)<.8||R<1||y<-2&&y>-12&&abs(abs(x+11)-(-2-y)*.5)<.6)a=[.50,.40,.56];if(y>-12&&y<8&&x>1&&x<20&&mod(x-1,7)<4)a=[.12,.12,.25];if(y>=8&&y<=10&&x>-3&&x<22)a=[.54,.47,.50];if(y<-18)a=mod(y+40,4)<1?[.40,.16,.14]:mod(x+40,5)<1?[.22,.18,.27]:[.50,.45,.46]}
 return a};
const photo=(view,x,y)=>{let a=mix([.80,.50,.36],[.30,.34,.56],cl((y+3)/11));if(y<-3)a=[.20,.30,.42];
 if(view<1){if(y<=-6){const h=(trunc((x+30)/3)+trunc((y+30)/2))%3;a=h==0?[.60,.18,.12]:h==1?[.14,.32,.52]:[.66,.42,.14]}if(x==0&&y<6&&y>-6||y==0&&abs(x)<6||y>0&&y<6&&abs(abs(x)-(5-y))<.6||x==-3&&y<0&&y>-6)a=[.08,.12,.30]}
 else if(view<2){const q=x+PHOTO[0]+3,h=trunc(q/5),u=q%5;if(y<5)a=h%3==0?[.88,.48,.66]:h%3==1?[.95,.82,.55]:[.50,.76,.86];if(y>=3&&y<6)a=[.70,.28,.18];if(y>-3&&y<2&&(u==1||u==3))a=[.16,.26,.42];if(y<-5&&y>-9&&u>0)a=[.20,.12,.16];if(y<=-9)a=[.34,.32,.38]}
 else{if(abs(hypot(x+3,y+1)-2.8)<.55||y<-3&&y>-6&&abs(x+3)==1)a=[.42,.20,.46];if(y>-5&&y<4&&x>1&&x<7&&mod(x,2)==0)a=[.16,.15,.30];if(y==4&&x>0)a=[.88,.82,.78];if(y<-6)a=[.24,.36,.22]}
 return a};
// Below the views, six calendar pages and the sheet underneath. From the upper left, y down.
// Two inks for the weather, one bit per point, with the second ink on top.
const A=[0,460,562,0,460,562,0,460,562,0,32,546,260,112,1787,248,112,260,546,32,0,112,508,1020,1022,2047,2047,1022,0,0,112,508,1022,2047,1022,0,0,0,0,0,112,508,1022,2047,1022,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 B=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,292,584,146,292,0,0,0,0,0,112,224,496,96,128,32,292,168,112,1022,112,168,292,32,0];
const page=(g,x,y)=>{
 if(!y)return (x&3)==1||(x&3)==2?[.10,.08,.10]:[.60,.55,.48];
 if(g==6)return [.44,.39,.33];
 if(y<4)return [.50,.045,.05];
 if(y==18||x==23)return [.46,.40,.33];
 if(y>=6&&y<16){
  if(x>=2&&x<13){const i=g*10+y-6,b=1<<(12-x);if(B[i]&b)return g==4?[.74,.40,.02]:[.05,.17,.45];
   if(A[i]&b)return g==1?[.72,.22,.02]:g==0?[.34,.24,.20]:g==4?[.13,.10,.20]:[.25,.27,.40]}
  if(x>14&&x<22&&(x&1)&&!(y&1))return x==21?[.58,.09,.07]:[.30,.26,.27]}
 return [.74,.68,.58]};
const PICS=[45,258+7*19],pics=()=>{const d=new Float32Array(PICS[0]*PICS[1]*4);
 for(let v=0;v<3;v++)for(const [f,w,h,at] of [[wall,22,31,0],[photo,8,11,63]])for(let y=-h;y<=h;y++)for(let x=-w;x<=w;x++)d.set(f(v,x,y),((v*86+at+y+h)*45+x+w)*4);
 for(let g=0;g<7;g++)for(let y=0;y<19;y++)for(let x=0;x<24;x++)d.set(page(g,x,y),((258+g*19+y)*45+x)*4);
 return d};
export {pics,PICS};
