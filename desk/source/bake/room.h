// The room. Metres. x to the right, y up, z towards the viewer; the window wall is z = 0.
// The live part (scene/desk.js, SHAPES) holds simple copies of the shapes that throw shadows. Change both.
#pragma once
#include "geom.h"
#include "plants.h"
#include "place.h" // written by bake.sh from PLACE in src/look.js
static const V MONC(-.16f,1.02f,.40f);static const float MONYAW=.13f;static const V CATO(.50f,.74f,.50f);static const float CATS=1.16f;
static inline V monL(V p){return ry(p-MONC,-MONYAW);} // world to monitor
static inline V monW(V p){return ry(p,MONYAW)+MONC;}
struct Cat{ // local units, before the scale. It sleeps with its chin on its front paws, the face to the viewer, the body to the right.
 static constexpr float HS=1.22f;static V hd(V p){p=p-V(-.124f,.091f,.104f);p=ry(p,-.13f);p=rz(p,-.215f);p=rx(p,.17f);return p*(1/HS);}
 static float ear(V q,float s){V a(s*.0320f,.0255f,-.006f),t(s*.0490f,.068f,-.006f);V d=norm(t-a);float h=dot(q-a,d),L=len(t-a);V r=q-a-d*h;float k=cl(h/L);float w=mixf(.0255f,.0024f,k*k*.35f+k*.65f);float rad=std::sqrt(r.x*r.x+r.y*r.y+(r.z*2.3f)*(r.z*2.3f));
  float o=(rad-w)*.5f;o=smax(o,-h-.012f,.006f);o=smax(o,h-L,.003f);V in=q-a-V(0,.003f,.0105f);float hi=dot(in,d);V ri=in-d*hi;float ii=(std::sqrt(ri.x*ri.x+ri.y*ri.y+ri.z*ri.z*1.2f)-mixf(.0165f,.001f,cl(hi/(L*.88f))))*.6f;return smax(o,-ii,.003f);}
 static float head(V p){V q=hd(p);float d=sEll(q,{.0545f,.0445f,.046f});V s(fabsf(q.x),q.y,q.z);
  d=smin(d,sEll(s-V(.027f,-.013f,.012f),{.0275f,.0215f,.0250f}),.022f); // cheeks
  d=smin(d,sEll(s-V(.038f,-.010f,-.008f),{.0160f,.0160f,.0220f}),.014f); // cheek fur, it lies over the shoulder
  d=smin(d,sEll(q-V(0,-.004f,.042f),{.0095f,.013f,.012f}),.012f); // bridge of the nose
  d=smin(d,sEll(s-V(.0095f,-.0180f,.0455f),{.0125f,.0098f,.0115f}),.0055f); // two muzzle cushions
  d=smin(d,sEll(q-V(0,-.0285f,.038f),{.0105f,.0075f,.0105f}),.006f); // chin
  d=smax(d,-sEll(s-V(.0225f,.003f,.052f),{.011f,.0065f,.008f}),.010f); // the eyes lie a little deeper
  d=smin(d,std::min(ear(q,1),ear(q,-1)),.008f);return d*HS;}
 static float thigh(V p){V q=rz(p-V(.112f,.052f,.064f),.34f);return sEll(q,{.070f,.050f,.039f});}
 static float legs(V p){float b=9;
  b=std::min(b,smin(sCap(p,{-.084f,.026f,.090f},{-.150f,.0170f,.140f},.020f,.0148f),sEll(ry(p-V(-.158f,.0168f,.147f),.70f),{.0172f,.0164f,.0215f}),.008f)); // the far one
  b=std::min(b,smin(sCap(p,{-.026f,.030f,.088f},{-.084f,.0190f,.152f},.024f,.0168f),sEll(ry(p-V(-.094f,.0188f,.161f),.75f),{.0200f,.0184f,.0250f}),.008f));return b;}
 static float hind(V p){return smin(sCap(p,{.130f,.018f,.104f},{.058f,.0165f,.120f},.019f,.0160f),sEll(p-V(.044f,.0180f,.122f),{.0240f,.0175f,.0185f}),.008f);}
 static float trunk(V p){float b=sEll(p-V(.008f,.062f,-.008f),{.104f,.071f,.081f}); // ribs
  b=smin(b,sEll(p-V(.064f,.063f,-.004f),{.076f,.066f,.077f}),.034f);     // loin
  b=smin(b,sEll(p-V(.104f,.068f,.000f),{.082f,.082f,.088f}),.040f);     // pelvis
  b=smin(b,sEll(p-V(.150f,.047f,.002f),{.062f,.054f,.074f}),.040f);     // the hip falls round into the root of the tail
  b=smin(b,sEll(p-V(-.052f,.062f,.042f),{.052f,.058f,.046f}),.026f);     // shoulder, before the ribs
  b=smin(b,sEll(p-V(-.100f,.048f,.066f),{.042f,.042f,.038f}),.026f);     // chest
  b=smin(b,sCap(p,{-.030f,.074f,.004f},{-.104f,.082f,.056f},.044f,.040f),.030f);return b;} // neck
 // the fixed part of the tail: thick at the root, the free end from point 3 on is live: see tailMesh in scene.js
 static float tail(V p){V t[]={{.176f,.040f,-.022f},{.216f,.029f,.012f},{.224f,.022f,.066f},{.190f,.019f,.125f}};float r[]={.0330f,.0262f,.0212f,.0178f},d=1;for(int i=0;i<3;i++)d=smin(d,sCap(p,t[i],t[i+1],r[i],r[i+1]),.010f);return d;}
 static float at(V p){float b=trunk(p);b=smin(b,tail(p),.022f);b=smin(b,legs(p),.012f);b=smin(b,thigh(p),.014f);b=smin(b,hind(p),.008f);
  // behind and above the head melts into the neck; the chin stays free of the paws
  float k=.004f+.024f*ss(-.128f,-.078f,p.x)*ss(.040f,.075f,p.y),d=smin(b,head(p),k);
  // fur: tufts that lie back along the body. They only matter at the outline
  float tuft=vn(V(p.x*120-p.y*70,p.y*60,p.z*60));d+=.0032f*(tuft-.5f)*ss(.03f,.07f,p.y);return smax(d,-p.y,.004f);}
 static V col(V p){V q=hd(p);V o(.60f,.255f,.085f),dk(.21f,.058f,.022f),w(.86f,.74f,.58f);float h=head(p),bt=trunk(p),lg=legs(p),hi=hind(p),th=thigh(p),tl=tail(p);float n=fbm(p*34);V c=mix(o*.92f,o*1.16f,n);bool H=h<std::min(std::min(bt,lg),std::min(th,hi))&&h<.004f;
  if(H){float ax=fabsf(q.x);
   if(ear(q,q.x>0?1:-1)<.002f&&q.y>.030f){V a((q.x>0?1:-1)*.0320f,.0255f,-.006f),t((q.x>0?1:-1)*.0490f,.068f,-.006f);V d=norm(t-a);float hh=dot(q-a,d);V r=q-a-d*hh;float in=mixf(.0150f,.001f,cl(hh/.042f));if(q.z>-.004f&&fabsf(r.x)<in)c=V(.62f,.25f,.21f);return c;}
   // the face itself is drawn point by point in cat.mjs
   if(q.y<-.030f&&ax<.020f)c=mix(c,w,.8f);return c;}
  float st=0,cx=p.x+.35f*p.z,brk=vn(V(p.x*26,p.y*34,p.z*30));
  if(lg<bt&&lg<th&&lg<.006f){float e=std::min(len(p-V(-.158f,.0168f,.147f)),len(p-V(-.094f,.0188f,.161f)));c=mix(w,c,ss(.028f,.038f,e));st=ss(.35f,.75f,sinf(e*250-1.2f))*ss(.038f,.048f,e);}
  else if(hi<bt&&hi<th&&hi<.006f){float e=len(p-V(.044f,.018f,.122f));c=mix(w,c,ss(.026f,.036f,e));st=ss(.35f,.8f,sinf(e*210-1.f))*ss(.040f,.050f,e);}
  else if(tl<bt+.002f&&p.x>.170f){float e=p.x>.205f?p.z*1.f:-.06f+(p.x-.17f)*1.4f;st=ss(.25f,.65f,sinf((e+p.z*.5f)*150));}
  else if(th<bt+.004f){V k=p-V(.124f,.026f,0);float r=std::sqrt(k.x*k.x+k.y*k.y*.85f);st=ss(.42f,.80f,sinf(r*190+1.6f*vn(p*26)-.9f))*ss(.034f,.050f,r)*ss(.18f,.42f,brk);}
  else{ // ribs: they start at the line of the spine, bend back over the round side, get thin towards the belly and break here and there
   float v=cl((p.y-.030f)/.105f),u=p.x+.050f*(1-v)*(1-v)-.012f*v+.006f*vn(p*20);float ph=u*2*3.14159f/.0375f+.9f*vn(V(p.x*12,3,0)),thin=mixf(.90f,.14f,ss(.08f,.95f,v));
   st=ss(thin,std::min(.99f,thin+.30f),sinf(ph))*ss(.034f,.060f,p.y)*(brk<.24f+.22f*(1-v)?.15f:1.f);st=std::max(st,ss(.016f,.008f,fabsf(p.z+.012f))*ss(.112f,.126f,p.y)*.9f);}
  (void)cx;c=mix(c,dk,st*.92f);
  float ch=ss(.050f,.030f,len((p-V(-.118f,.036f,.092f))*V(.9f,.9f,1)));if(!(lg<bt))c=mix(c,w,ch*.8f);
  c=mix(c,mix(c,w,.30f),ss(.045f,.025f,p.y)*(th>bt)*(lg>bt)); // a paler belly
  // where fur meets fur it is darker: below the cheek, before the thigh, over the legs
  float cr=ss(.022f,.001f,h)*.55f*ss(.100f,.050f,p.y);if(!(th<bt+.004f))cr=std::max(cr,ss(.012f,.001f,th)*.34f);if(!(lg<bt))cr=std::max(cr,ss(.010f,.001f,lg)*.40f);if(!(hi<bt))cr=std::max(cr,ss(.010f,.001f,hi)*.40f);
  return mix(c,c*V(.42f,.30f,.28f),cr);}
};
static inline V wood(V p,float s){float r=p.x*1.4f+fbm(V(p.x*1.1f,3,p.z*7))*1.4f;float g=fbm(V(p.x*5,1,p.z*150))*.6f+fbm(V(p.x*2,7,p.z*46))*.55f;float ring=.5f+.5f*sinf((p.z*24+r*2.4f)*2.2f);int pl=floorf((p.z+.02f)/.195f);float t=hsh(pl,5)*.25f;float seam=fabsf((p.z+.02f)/.195f-roundf((p.z+.02f)/.195f))*.195f;V a(.42f,.205f,.105f),b(.20f,.082f,.044f);V c=mix(a,b,cl(g*.75f+ring*.32f-.12f+t));c=c*(seam<.0016f?.45f:1);return c*s;}
static void build(Mesh&M){
 if(getenv("PLANT")){char k=getenv("PLANT")[0];if(k=='m')monstera(M,V(2.02f,.255f,.52f),1.f);else nestFern(M,V(-2.06f,.795f,.23f),.42f);return;}
 if(getenv("CAT")){M.sdf(CATO+V(-.32f,-.01f,-.18f),CATO+V(.34f,.28f,.29f),.0018f,CAT,[](V p){return Cat::at((p-CATO)*(1/CATS))*CATS;},[](V p,V){return Cat::col((p-CATO)*(1/CATS));});return;} // only the cat, for cat.mjs
 const V plum(.40f,.33f,.38f),frame(.50f,.43f,.44f);auto K=[](V c){return [c](V,V){return c;};};
 // room shell, wall with the opening x -1.15..1.15, y .80..2.30
 const float X=2.35f,H=2.75f,Z=4.4f;M.box({-X-.1f,-.1f,-.24f},{-1.15f,H,0},plum,WALL);M.box({1.15f,-.1f,-.24f},{X+.1f,H,0},plum,WALL);M.box({-1.15f,-.1f,-.24f},{1.15f,.775f,0},plum,WALL);M.box({-1.15f,2.30f,-.24f},{1.15f,H,0},plum,WALL);
 M.box({-X-.1f,-.1f,-.24f},{-X,H,Z},plum,WALL);M.box({X,-.1f,-.24f},{X+.1f,H,Z},plum,WALL);M.box({-X,-.1f,Z},{X,H,Z+.1f},plum*.8f,WALL);M.box({-X,H,-.24f},{X,H+.1f,Z},V(.62f,.56f,.56f),WALL);M.box({-X,-.1f,0},{X,-.004f,Z},V(.24f,.13f,.09f),FLOOR);M.sheet(getenv("WIDE")?960:640,480,FLOOR,[=](float u,float v){return getenv("WIDE")?V(-2.35f+4.7f*u,0,2.4f*(1-v)):V(-1.55f+3.2f*u,0,2.4f*(1-v));},[](V p,V){const float w=.115f;int k=floorf(p.z/w);float L=.70f+.65f*hsh(k,5),off=hsh(k,3)*1.3f;int j=floorf((p.x+off)/L);float t=.62f+.62f*hsh(k,j+9),g=fbm(V(p.x*2.2f+j*7.f,k*3.f,p.z*70));float s1=fabsf(p.z/w-roundf(p.z/w))*w,s2=fabsf((p.x+off)/L-roundf((p.x+off)/L))*L;V c=mix(V(.36f,.185f,.115f),V(.30f,.17f,.12f),hsh(k,j+31));return c*(t*(.70f+.55f*g))*(s1<.0032f||s2<.0024f?.30f:1.f);});
 // window frame, mullion, transom and sill
 M.sdf({-1.2f,.76f,-.21f},{1.2f,2.36f,-.05f},.004f,FRAME,[](V p){V q(p.x,p.y-1.55f,p.z+.13f);float o=sBox(q,{1.16f,.76f,.04f},.006f),i=sBox(q,{1.095f,.695f,.2f},.01f);float d=smax(o,-i,.01f);V a(p.x+.33f,q.y,q.z);d=smin(d,sBox(a,{.026f,.74f,.034f},.008f),.008f);V b(p.x-.36f,q.y-.36f,q.z);d=std::min(d,sBox(b-V(.03f,0,0),{.725f,.018f,.026f},.007f));V in(p.x+.33f,q.y,q.z);(void)in;return d;},K(frame));
 M.sdf({-1.27f,.74f,-.15f},{1.27f,.82f,.08f},.004f,FRAME,[](V p){return smin(sBox(p-V(0,.784f,-.03f),{1.24f,.016f,.09f},.014f),sBox(p-V(0,.758f,.030f),{1.215f,.014f,.012f},.005f),.006f);},[=](V p,V){return frame*(1.02f+.12f*(fbm(V(p.x*3,0,p.z*60))-.5f));});
 // skirting board, a trim round the opening, and the catch of the casement
 for(int s=0;s<2;s++){float h=s?.078f:.098f,z=s?.022f:.013f;M.box({-X,0,0},{X,h,z},V(.50f,.38f,.40f),FRAME);M.box({-X,0,0},{-X+z,h,Z},V(.50f,.38f,.40f),FRAME);M.box({X-z,0,0},{X,h,Z},V(.50f,.38f,.40f),FRAME);}
 M.sdf({-1.24f,.80f,-.02f},{1.24f,2.40f,.04f},.004f,FRAME,[](V p){V q(p.x,p.y-1.55f,p.z-.004f);float o=sBox(q,{1.215f,.815f,.018f},.006f),i=sBox(q,{1.15f,.75f,.2f},.004f);return std::max(smax(o,-i,.006f),.815f-p.y);},K(frame*.95f));
 M.sdf({-.37f,1.38f,-.11f},{-.29f,1.56f,-.02f},.002f,FRAME,[](V p){V q=p-V(-.33f,1.50f,-.085f);float d=sBox(q,{.0125f,.042f,.012f},.004f);d=smin(d,sCap(q,{0,.005f,.01f},{0,.005f,.034f},.008f,.008f),.004f);return smin(d,sCap(q,{0,.005f,.034f},{.006f,-.085f,.040f},.0085f,.0070f),.005f);},K({.46f,.33f,.17f}));
 // a double socket under the desk, white, as in Britain and Singapore (BS 1363), half as large again as a real one so that it can be read. Two black plugs with round shoulders; the cable leaves below. The left one feeds the screen, the right one the lamp. The switches above them are drawn live (shaders.js, uSock)
 {const V o(.53f,.187f,0);auto side=[=](V p){V q=p-o;q.x=fabsf(q.x)-.050f;return q;};
  M.sdf({.415f,.115f,-.01f},{.645f,.260f,.03f},.0025f,FRAME,[=](V p){V q=side(p);float d=sBox(p-o-V(0,0,.004f),{.102f,.058f,.010f},.005f);return std::min(d,sBox(q-V(0,.037f,.012f),{.011f,.013f,.007f},.002f));},[=](V p,V n){V q=p-o;return std::max(fabsf(q.x)-.0975f,fabsf(q.y)-.0535f)>0||n.y<-.5f?V(.40f,.37f,.37f):V(.88f,.85f,.82f);});
  M.sdf({.44f,.105f,.0f},{.62f,.215f,.07f},.0022f,PLAS,[=](V p){V q=side(p)-V(0,-.017f,.030f);float w=.0275f-.0085f*ss(-.004f,.027f,q.y);float d=smax(sBox(q,{.0275f,.0255f,.018f},.006f),fabsf(q.x)-w,.006f);d=smax(d,q.z-.018f+.12f*std::max(0.f,q.y+.004f),.003f);return smin(d,sCap(q,{0,-.022f,-.002f},{0,-.042f,-.004f},.0085f,.0055f),.003f);},[=](V p,V n){return n.y>.5f?V(.16f,.13f,.16f):V(.055f,.045f,.06f);});}
 // desk
 M.sdf({-1.2f,.68f,.12f},{1.24f,.76f,.98f},.004f,DESK,[](V p){float d=sBox(p-V(.02f,.7175f,.545f),{1.16f,.0225f,.395f},.007f);return smax(d,(p.y+(p.z>.545f?p.z-.94f:.15f-p.z)-.740f+.011f)*.707f,.004f);},[](V p,V){V c=wood(p,1);float a=fabsf(len(V(p.x+.47f,0,(p.z-.80f)))-.037f),sc=fabsf((p.z-.845f)-.10f*(p.x-.02f));if(p.y>.73f){c=mix(c,c*V(1.45f,1.45f,1.5f),.75f*ss(.0045f,.0015f,a)*(vn(p*30)>.33f));if(p.x>-.03f&&p.x<.10f&&sc<.0022f)c=c*1.6f;c=mix(c,c*1.35f,ss(.022f,.0f,.94f-p.z)*(.4f+.6f*vn(V(p.x*14,0,1))));}if(p.z>.927f&&p.y>.7275f)c=c*(1.7f+.9f*vn(V(p.x*11,2,1)));return c;});
 for(float x:{-1.06f,1.10f})for(float z:{.22f,.86f})M.sdf({x-.05f,-.01f,z-.05f},{x+.05f,.72f,z+.05f},.004f,DESK,[=](V p){float k=.021f+.013f*cl(p.y/.60f);return sBox(p-V(x,.35f,z),{k,.35f,k},.009f)*.95f;},[](V p,V){return wood(V(p.y*.6f,0,p.x+p.z*.7f),.62f);});
 // the front of the desk with a drawer in the middle, two at the side, and a bar of brass on two posts as the handle of each
 M.sdf({-1.12f,.50f,.70f},{1.14f,.70f,.94f},.004f,DESK,[](V p){float d=sBox(p-V(.02f,.648f,.86f),{1.07f,.048f,.012f},.004f);for(int i=0;i<3;i++){float cx=-.69f+.70f*i;d=std::min(d,sBox(p-V(cx,.648f,.876f),{.325f,.038f,.011f},.006f));}return d;},[](V p,V n){float e=9;for(int i=0;i<3;i++)e=std::min(e,fabsf(sBox(V(p.x-(-.69f+.70f*i),p.y-.648f,0),{.325f,.038f,1},.006f)+.001f));return wood(V(p.x+floorf((p.x+1.04f)/.70f)*.9f,0,p.y*1.3f+.4f),.85f)*(e<.0042f?.30f:n.y>.6f?1.25f:1.f);});
 for(int i=0;i<3;i++){float cx=-.69f+.70f*i;M.sdf({cx-.05f,.63f,.87f},{cx+.05f,.67f,.92f},.002f,LAMP,[=](V p){V q(fabsf(p.x-cx),p.y-.650f,p.z);return std::min(sCap(q,{0,0,.909f},{.036f,0,.909f},.0062f,.0062f),sCap(q,{.028f,0,.88f},{.028f,0,.909f},.0055f,.0055f));},K({.46f,.29f,.12f}));}
 // slippers wait under the desk
 for(int i=0;i<2;i++){V o(-.34f+.15f*i,0,1.02f+.03f*i);float a=i?-.22f:.10f;M.sdf(o-V(.10f,.01f,.17f),o+V(.10f,.09f,.17f),.0025f,PLAS,[=](V p){V q=ry(p-o,-a);float sole=smax(sEll(q-V(0,.008f,0),{.047f,.05f,.128f}),fabsf(q.y-.011f)-.010f,.004f);float top=smax(sEll(q-V(0,.018f,-.045f),{.049f,.052f,.082f}),-sEll(q-V(0,.016f,-.030f),{.040f,.040f,.085f}),.004f);top=smax(top,-q.y,.003f);return std::min(sole,top)*.8f;},[=](V p,V n){return n.y>.8f&&p.y<.03f?V(.62f,.50f,.44f):V(.40f,.16f,.22f);});}
 // monitor
 M.sdf({-.56f,.70f,.12f},{.24f,1.26f,.60f},.003f,MON,[](V p){V q=monL(p);float d=sBox(q-V(0,0,-.012f),{.318f,.190f,.0135f},.008f);d=std::min(d,smax(sBox(q-V(0,-.01f,-.040f),{.20f,.11f,.030f},.02f),q.z+.02f,.01f));d=smax(d,-sBox(q-V(0,.002f,.004f),{.306f,.176f,.0045f},.001f),.001f);
   {float k=.024f+.016f*ss(.12f,-.24f,q.y+.10f);d=std::min(d,sBox(q-V(0,-.155f,-.056f),{k,.125f,.0085f},.0075f)*.9f);}{V f(q.x,p.y-.7385f,q.z+.030f);float e=std::sqrt(f.x*f.x/(.132f*.132f)+f.z*f.z/(.092f*.092f)),h=.0085f+.0065f*ss(1.f,.1f,e);float u=(e-1)*.088f;d=smin(d,smax(smax(u,f.y-h,.004f),.0012f-f.y,.001f),.010f);}return d;},K({.055f,.048f,.062f}));
 {V a=monW({-.305f,-.173f,.0005f}),b=monW({.305f,-.173f,.0005f}),c=monW({.305f,.177f,.0005f}),d=monW({-.305f,.177f,.0005f});M.quad(a,b,c,d,{.03f,.028f,.04f},SCREEN);}
 // sticky notes on the frame
 for(int i=0;i<STICKY;i++){V c=i?V(.70f,.26f,.33f):V(.80f,.52f,.14f);float x0=i?.232f:.262f,y0=i?-.150f:-.095f;M.sheet(8,8,PAPER,[=](float u,float v){float w=.052f;V q((u-.5f)*w,(v-.5f)*w,.004f+.010f*(1-v)*(1-v));q=rz(q,i?.10f:-.06f);return monW(q+V(x0+.03f,y0,0));},K(c));}
 // keyboard and mouse
 {V o(KBX,.74f,KBZ);float yaw=KBA;M.sdf(o-V(.26f,.005f,.115f),o+V(.26f,.035f,.115f),.0022f,PLAS,[=](V p){V q=ry(p-o,-yaw);q=rx(q,.05f);float d=sBox(q-V(0,.008f,0),{.222f,.007f,.069f},.005f);
   float u=(q.x+.212f)/.0303f,v=(q.z+.060f)/.0240f;int i=cl(floorf(u),0,13),j=cl(floorf(v),0,4);float w=.0135f,cx=-.212f+(i+.5f)*.0303f;if(j==4&&i>=4&&i<=8){cx=-.212f+6.5f*.0303f;w=.074f;}V k(q.x-cx,q.y-.0165f,q.z+.060f-(j+.5f)*.0240f);return std::min(d,sBox(k,{w,.0055f,.0100f},.003f));},
   [=](V p,V){V q=rx(ry(p-o,-yaw),.05f);if(q.y<.0135f)return V(.10f,.075f,.12f);float u=(q.x+.212f)/.0303f,v=(q.z+.060f)/.0240f;int i=u,j=v;if(j==0&&i==0)return V(.72f,.22f,.20f);if((j==2&&i==13)||(j==3&&i>=12))return V(.42f,.27f,.50f);return V(.50f,.43f,.50f);});
  if(MOUSE)M.sdf({MOX-.06f,.735f,MOZ-.075f},{MOX+.06f,.79f,MOZ+.075f},.0025f,PLAS,[](V p){return smax(sEll(ry(p-V(MOX,.742f,MOZ),-MOA),{.031f,.034f,.052f}),-(p.y-.741f),.004f);},K({.46f,.40f,.46f}));}
 // cables
 {auto tube=[&](std::vector<V> k,float r,V c,int m){k.insert(k.begin(),k[0]);k.push_back(k.back());std::vector<V> q;for(size_t i=1;i+2<k.size();i++)for(int s=0;s<12;s++){float t=s/12.f;V a=k[i-1],b=k[i],d=k[i+1],e=k[i+2];q.push_back((b*2+(d-a)*t+(a*2-b*5+d*4-e)*(t*t)+(b*3-a-d*3+e)*(t*t*t))*.5f);}V lo(9,9,9),hi(-9,-9,-9);for(V p:q){lo=V(std::min(lo.x,p.x),std::min(lo.y,p.y),std::min(lo.z,p.z));hi=V(std::max(hi.x,p.x),std::max(hi.y,p.y),std::max(hi.z,p.z));}
   M.sdf(lo-V(.02f,.02f,.02f),hi+V(.02f,.02f,.02f),.0022f,m,[=](V p){float d=1;for(size_t i=0;i+1<q.size();i++)d=std::min(d,sCap(p,q[i],q[i+1],r,r));return d;},K(c));};
  // the cable of the keyboard goes straight under the foot of the screen
  tube({{KBX+.02f,.744f,KBZ},{KBX+.02f,.744f,KBZ-.075f},{-.178f,.744f,.56f},{-.165f,.744f,.46f},{-.15f,.744f,.36f},{-.15f,.744f,.28f}},.0032f,{.09f,.07f,.10f},PLAS);
  tube({{1.03f,.746f,.34f},{1.07f,.746f,.30f},{1.12f,.746f,.26f},{1.13f,.744f,.20f},{1.13f,.70f,.12f}},.0032f,{.09f,.07f,.10f},PLAS);
  // both cables hang down behind the desk to the plugs, and come to them from below
  tube({{1.125f,.70f,.12f},{1.09f,.42f,.06f},{.97f,.20f,.040f},{.80f,.085f,.045f},{.665f,.050f,.050f},{.594f,.070f,.036f},{.580f,.132f,.026f}},.0046f,{.06f,.05f,.075f},FRAME);
  tube({{-.145f,.70f,.11f},{-.13f,.30f,.055f},{-.02f,.045f,.050f},{.18f,.012f,.055f},{.36f,.018f,.052f},{.464f,.058f,.038f},{.480f,.132f,.026f}},.0046f,{.06f,.05f,.075f},FRAME);}
 // the glass of kopi, its teaspoon, the light through them and the wet ring are live: MUG in shaders.js
 // a packet of tissues: the seat is taken
 {V o(TIX,.752f,TIZ);float a=TIA;M.sdf(o-V(.08f,.02f,.07f),o+V(.08f,.022f,.07f),.002f,PAPER,[=](V p){V q=ry(p-o,-a);float puff=.0035f*(1-powf(q.x/.054f,2))*(1-powf(q.z/.036f,2));float d=sBox(q,{.052f,.0105f+std::max(0.f,puff),.036f},.006f);return std::min(d*.8f,sBox(q,{.0575f,.0016f,.034f},.001f));},[=](V p,V){V q=ry(p-o,-a);if(fabsf(q.x)>.0525f)return V(.70f,.74f,.76f);if(fabsf(q.z+.004f)<.0045f&&fabsf(q.x)<.036f)return V(.86f,.84f,.80f);if(q.x<-.020f)return V(.10f,.42f,.46f);if(q.x<-.014f)return V(.84f,.80f,.74f);return V(.55f,.72f,.74f);});}
 // books, with the plant on top
 {struct B{V c;V h;float a;V col;};B b[]={{{-.90f,.762f,.44f},{.125f,.021f,.088f},.10f,{.16f,.10f,.30f}},{{-.905f,.800f,.44f},{.115f,.016f,.082f},-.07f,{.62f,.30f,.10f}},{{-.90f,.829f,.435f},{.105f,.0125f,.078f},.16f,{.10f,.24f,.27f}}};
  for(auto&k:b)M.sdf(k.c-V(.15f,.03f,.13f),k.c+V(.15f,.03f,.13f),.0025f,PAPER,[=](V p){V q=ry(p-k.c,-k.a);float o=sBox(q,k.h,.003f);float cut=sBox(q-V(0,0,.0f),{k.h.x*2,k.h.y-.0046f,k.h.z-.004f},.001f);V s=q-V(0,0,k.h.z);float spine=q.z-(k.h.z-.006f);float d=std::max(o,-std::max(cut,spine));float pg=sBox(q-V(0,0,-.002f),{k.h.x-.0085f,k.h.y-.002f,k.h.z-.008f},.001f);(void)s;return std::min(d,pg);},
    [=](V p,V n){V q=ry(p-k.c,-k.a);if(q.z<k.h.z-.006f&&fabsf(q.y)<k.h.y-.003f)return V(.74f,.64f,.52f)*(.86f+.14f*vn(V(0,p.y*900,0)));if(n.z>.6f&&(fabsf(fabsf(q.x)-.07f)<.004f))return V(.80f,.62f,.34f);if(n.z>.6f&&fabsf(q.x)<.035f&&fabsf(q.y)<k.h.y*.35f)return V(.78f,.62f,.42f);return k.col;});
  V o(-.90f,.8425f,.43f);M.sdf(o-V(.08f,.005f,.08f),o+V(.08f,.12f,.08f),.002f,POT,[=](V p){V q=p-o;float r=std::sqrt(q.x*q.x+q.z*q.z);float R=.040f+.013f*cl(q.y/.09f);float d=smax(r-R,fabsf(q.y-.045f)-.045f,.006f);d=smin(d,smax(r-R-.004f,fabsf(q.y-.083f)-.009f,.004f),.003f);d=smax(d,-smax(r-R+.006f,-(q.y-.078f),.002f),.002f);return d;},[=](V p,V n){return n.y>.7f&&p.y-o.y<.085f?V(.05f,.03f,.025f):V(.66f,.52f,.46f);});
  V base=o+V(0,.075f,0);
  // orchid: strap leaves below, two arching stems with flowers. scene.js has the same numbers
  for(int i=0;i<8;i++){float a=i*2.39996f+.5f,L=.10f+.05f*hsh(i,3),up=1.0f-.07f*i,w=.0185f;V dir(cosf(a),0,sinf(a)*.8f),side=norm(cross(V(0,1,0),dir)),v0=dir*cosf(up)+V(0,sinf(up),0);V gc=mix(V(.10f,.27f,.12f),V(.17f,.34f,.12f),hsh(i,8));
   leafSheet(M,14,40,[=](float x,float v){float t=v*L,W=w*powf(cl(1-powf(cl(v),3.2f)),.62f)*(.50f+.50f*ss(0,.35f,v));return base+dir*(.006f+t*t*2.2f)+v0*t+V(0,-4.2f*t*t,0)+side*(x*W)+V(0,fabsf(x)*W*.62f,0);},[](float,float){return true;},[=](float x,float v,bool under){float a=fabsf(x);V g=gc*(.88f+.24f*vn(V(x*3,v*8,i)))*(.80f+.30f*ss(.1f,.7f,v));if(a<.16f)g=g*.55f;else if(a>.80f)g=mix(g,V(.40f,.50f,.20f),.45f);return under?mix(g,V(.28f,.34f,.20f),.4f):g;});}
  for(int s=0;s<2;s++){V d=s?V(-.115f,.27f,.02f):V(.150f,.335f,.045f);auto st=[=](float t){return base+V(d.x*t*t*1.15f,d.y*(1.55f*t-.55f*t*t*t),d.z*t);};M.sdf(base+V(-.18f,-.01f,-.03f),base+V(.21f,.38f,.08f),.0022f,PLAS,[=](V p){float m=1;for(int k=0;k<14;k++)m=std::min(m,sCap(p,st(k/14.f),st((k+1)/14.f),.0030f,.0026f));return m;},K({.16f,.24f,.09f}));
   int nf=s?5:7;for(int f=0;f<nf;f++){float t=1-f*.092f;V c=st(t)+V((f&1?1:-1)*.017f,-.004f,.010f+.004f*(f&1));float R=.0225f*(f==0?.72f:1);V n=norm(V((f&1?.35f:-.35f)+.2f,.10f,1)),X=norm(cross(V(0,1,0),n)),Y=cross(n,X);
    for(int q=0;q<5;q++){float an=1.5708f+q*1.25664f;V e=X*cosf(an)+Y*sinf(an),g=X*-sinf(an)+Y*cosf(an);float wd=(q==1||q==4)?.62f:.40f;M.sheet(4,6,LEAF,[=](float u,float v){return c+e*(R*v)+g*((u-.5f)*2*R*wd*sinf(3.14159f*powf(cl(v,.001f,.999f),.8f)))+n*(.004f*v*v);},[=](V p,V){float z=len(p-c)/R;return mix(V(.80f,.42f,.62f),V(.62f,.075f,.34f),ss(.15f,.6f,z));});}
    M.sdf(c-V(.012f,.012f,.006f),c+V(.012f,.012f,.014f),.0016f,LEAF,[=](V p){return sEll(p-c-n*.004f+Y*.003f,{.0052f,.0062f,.0062f});},K({.78f,.52f,.14f}));}}}
 // notebook and pen
 {V o(NOX,.7525f,NOZ);float a=NOA;M.sdf(o-V(.16f,.015f,.13f),o+V(.16f,.03f,.13f),.0025f,PAPER,[=](V p){V q=ry(p-o,-a);float d=sBox(q-V(0,-.0102f,0),{.120f,.0023f,.082f},.0015f);q.y-=.0045f*ss(.03f,.114f,fabsf(q.x))*(q.x>0?1.f:.45f);d=std::min(d,sBox(q-V(0,.0f,0),{.114f,.0100f,.077f},.004f));d=smax(d,-(std::sqrt(q.x*q.x+(q.y-.0115f)*(q.y-.0115f))-.0062f),.004f);return d;},[=](V p,V n){V q=ry(p-o,-a);if(q.y<-.0080f)return V(.30f,.10f,.16f);if(fabsf(q.x)<.0045f&&n.y>.3f)return V(.36f,.30f,.30f);float ln=q.z/.0125f;if(n.y>.8f&&fabsf(q.x)<.10f&&fabsf(q.x)>.014f&&fabsf(q.z)<.062f&&fabsf(ln-roundf(ln))<.17f&&hsh(roundf(ln)+9,q.x>0)*.09f+.02f>(q.x>0?q.x-.014f:q.x+.10f))return V(.34f,.28f,.40f);return V(.80f,.71f,.60f);});
  V c=o+V(.052f,.0160f,.012f);V d=ry(V(.066f,0,-.020f),.25f);M.sdf(c-V(.09f,.02f,.05f),c+V(.09f,.02f,.05f),.0018f,PLAS,[=](V p){return std::min(sCap(p,c-d,c+d,.0046f,.0046f),sCap(p,c-d*1.16f,c-d,.0012f,.0044f));},[=](V p,V){float t=dot(p-c,norm(d));return t>.03f?V(.75f,.50f,.18f):V(.10f,.07f,.16f);});}
 // the cat
 M.sdf(CATO+V(-.32f,-.01f,-.18f),CATO+V(.34f,.28f,.29f),.0018f,CAT,[](V p){return Cat::at((p-CATO)*(1/CATS))*CATS;},[](V p,V){return Cat::col((p-CATO)*(1/CATS));});
 // lamp base only: the arms and the head are drawn live, because they move
 M.sdf({.89f,.735f,.18f},{1.11f,.86f,.40f},.0025f,LAMP,[](V p){V q=p-V(1.0f,.7385f,.29f);float d=sCyl(q-V(0,.004f,0),.0915f,.0035f,.002f);d=smin(d,sEll(q-V(0,.004f,0),{.088f,.019f,.088f}),.006f);d=smax(d,-q.y,.001f);return std::min(d,sCap(q,{0,.01f,0},{0,.10f,0},.0075f,.0075f));},K({.30f,.18f,.10f}));
 // a small photo in a frame beside the calendar, turned a little to the middle; it leans on a strut. The photo is drawn live (shaders.js, PHOTO in look.js)
 {V o(-.700f,.7405f,.405f);M.sdf(o-V(.07f,.005f,.06f),o+V(.07f,.15f,.03f),.0016f,PAPER,[=](V p){V q=p-o;const float A=.20f,L=.17f;V a(q.x*cosf(A)-q.z*sinf(A),q.y,q.x*sinf(A)+q.z*cosf(A));V c(a.x,a.y*cosf(L)-a.z*sinf(L)-.0625f,a.y*sinf(L)+a.z*cosf(L));float e=std::max(fabsf(c.x)-.0365f,fabsf(c.y)-.0505f);
   float d=smax(sBox(c,{.0465f,.0615f,.0055f},.002f),std::min(c.z-.001f,-e)*.9f,.001f);return std::min(d,sCap(a,{0,.085f,-.018f},{0,.002f,-.050f},.0035f,.0035f));},[=](V p,V n){V q=p-o;const float A=.20f,L=.17f;V a(q.x*cosf(A)-q.z*sinf(A),q.y,q.x*sinf(A)+q.z*cosf(A));float x=a.x,y=a.y*cosf(L)-a.z*sinf(L)-.0625f;return fabsf(x)<.0365f&&fabsf(y)<.0505f?V(.42f,.38f,.36f):V(.46f,.29f,.12f);});}
 // desk calendar between the books and the screen: a folded card that stands like a tent, with a rod for the rings along its top. Its page is drawn live (shaders.js, CAL in look.js), 24 by 19 points, and the card is just as large
 {V o(-.562f,.74f,.42f);const float a=.19f,h=.0940f,w=.0630f;M.sdf(o-V(.10f,.01f,.06f),o+V(.10f,.16f,.06f),.0016f,PAPER,[=](V p){V q=p-o;float d=9;for(float s:{1.f,-1.f}){V b=q-V(0,h,0);V c=rx(b,s*a);d=std::min(d,sBox(c-V(0,-(h+.004f)*.5f,0),{w,(h+.004f)*.5f,.0016f},.0008f));}d=std::min(d,sBox(q-V(0,.0025f,0),{w,.0016f,.022f},.0008f));return std::min(d,sCap(q,{-w+.001f,h+.001f,0},{w-.001f,h+.001f,0},.0034f,.0034f));},[=](V p,V n){return n.z>.3f?V(.60f,.54f,.45f):V(.16f,.11f,.13f);});}
 // the rod. The curtains are live: cloth in shaders.js
 M.sdf({-1.65f,2.38f,.04f},{1.65f,2.48f,.14f},.004f,FRAME,[](V p){return std::min(sCap(p,{-1.56f,2.43f,.095f},{1.56f,2.43f,.095f},.011f,.011f),std::min(len(p-V(-1.58f,2.43f,.095f)),len(p-V(1.58f,2.43f,.095f)))-.022f);},K({.30f,.20f,.16f}));
 // the chair: bent wood, as in a coffee shop. It stands before the keyboard, pushed back and turned, as if somebody just got up. The same numbers are in src/shapes.js
 {V o(-.17f,0,1.36f);float a=.42f;V red(.27f,.105f,.055f);M.sdf({-.52f,-.01f,1.0f},{.18f,.95f,1.76f},.004f,CHAIR,[=](V p){V q=ry(p-o,-a);V s(fabsf(q.x),q.y,q.z);float d=9;
   // the seat with its ring, and a thin cushion
   d=smax(std::sqrt(q.x*q.x+q.z*q.z)-.200f,fabsf(q.y-.430f)-.016f,.012f);d=smin(d,sEll(q-V(0,.452f,0),{.172f,.022f,.172f}),.004f);
   // two hoops for the back; the outer one runs down into the back legs
   auto hoop=[&](float w,float top,float r){float lean=.155f+.20f*(q.y-.43f);float yc=top-w*.92f,e=q.y>yc?std::sqrt(q.x*q.x+(q.y-yc)*(q.y-yc)/(.92f*.92f)):fabsf(q.x);float u=e-w,v=(q.z-lean)*.98f;return smax((std::sqrt(u*u+v*v)-r)*.9f,.42f-q.y,.01f);};
   d=std::min(d,hoop(.182f,.905f,.0145f));d=std::min(d,hoop(.100f,.800f,.0082f));
   d=std::min(d,sCap(s,{.182f,.44f,.155f},{.200f,0,.215f},.0150f,.0125f));d=std::min(d,sCap(s,{.150f,.42f,-.130f},{.182f,0,-.180f},.0160f,.0125f));
   {float u=std::sqrt(q.x*q.x+q.z*q.z)-.176f,v=q.y-.215f;d=std::min(d,std::sqrt(u*u+v*v)-.0085f);}return smax(d,-q.y,.002f);},
   [=](V p,V){V q=ry(p-o,-a);float r=std::sqrt(q.x*q.x+q.z*q.z);if(q.y>.4455f&&q.y<.48f&&r<.170f)return V(.075f,.040f,.052f)*(.9f+.2f*vn(p*200));return red*(.80f+.45f*vn(V(p.x*60,p.y*14,p.z*60)));});}
 // a shelf on the right and a picture on the left, seen only on wide panels
 auto shelf=[&](float x1,float y){M.sdf({1.60f,y-.05f,-.01f},{x1+.02f,y+.01f,.23f},.004f,DESK,[=](V p){return sBox(p-V((1.62f+x1)/2,y-.017f,.105f),{(x1-1.62f)/2,.015f,.105f},.009f);},[](V p,V n){return wood(V(p.x*1.3f,0,p.z*1.2f+p.y),.62f)*(n.z>.6f?1.15f:1.f);});
  for(float x:{1.745f,2.215f})M.sdf({x-.015f,y-.17f,-.01f},{x+.015f,y-.025f,.18f},.003f,DESK,[=](V p){float d=sBox(p-V(x,y-.095f,.007f),{.010f,.062f,.007f},.002f);d=std::min(d,sBox(p-V(x,y-.040f,.080f),{.010f,.006f,.080f},.002f));return std::min(d,sCap(p,{x,y-.135f,.012f},{x,y-.045f,.135f},.006f,.006f));},[](V,V){return V(.10f,.075f,.085f);});};
 shelf(2.35f,1.545f);
 M.sdf({-2.16f,1.30f,.0f},{-1.66f,1.94f,.05f},.004f,FRAME,[](V p){V q=p-V(-1.91f,1.62f,.018f-.022f*(1.62f-p.y));float e=std::max(fabsf(q.x)-.196f,fabsf(q.y)-.266f),h=.006f+.011f*ss(.0f,.013f,e)-.006f*ss(.016f,.028f,e);return smax(sBox(q,{.224f,.294f,.018f},.003f),q.z-h,.002f)*.8f;},[](V p,V){V q=p-V(-1.91f,1.62f,.015f);if(fabsf(q.x)>.2f||fabsf(q.y)>.27f)return V(.22f,.13f,.11f);if(fabsf(q.x)>.15f||fabsf(q.y)>.21f)return V(.40f,.35f,.33f);float s=len(V(q.x+.03f,q.y-.05f,0));if(s<.07f)return V(.44f,.24f,.15f);float hl=-.06f+.03f*sinf(q.x*24)+.01f*sinf(q.x*70);if(q.y<hl)return q.y<hl-.06f?V(.09f,.06f,.16f):V(.26f,.12f,.28f);return mix(V(.33f,.21f,.23f),V(.18f,.13f,.23f),cl((q.y+.05f)*4));});
 // more room at both sides, only for the wide picture: on the left a low cabinet with a plant and a radio, on the right a second shelf and a standing plant
 if(getenv("WIDE")){auto wd=[&](float k){return [=](V p,V){return wood(V(p.x*1.1f+3,0,p.y*1.6f+p.z),k);};};
  auto book=[&](V c,V h,float lean,V col,int k){M.sdf(c-V(h.x+.07f,.005f,h.z+.01f),c+V(h.x+.07f,h.y*2+.02f,h.z+.01f),.003f,PAPER,[=](V p){V q=rz(p-c,lean)-V(0,h.y,0);bool up=h.y>h.x;q=ry(q-V(0,0,.012f*(hsh(k,77)-.5f)),(hsh(k,78)-.5f)*(up?.10f:.22f));if(!up){float o=sBox(q,h,.0025f),pg=sBox(q-V(0,0,.0f),{h.x-.007f,h.y-.0032f,h.z+.01f},.001f);return smax(o,-smax(pg,-smax(fabsf(q.x)-h.x+.007f,q.z-h.z+.007f,.001f),.001f),.001f);}float rd=.0075f*(q.x*q.x)/(h.x*h.x);float o=sBox(q+V(0,0,rd),h,.003f),pg=sBox(q-V(0,h.y,-.005f),{h.x-.0032f,.007f,h.z-.006f},.001f);return smax(o,-pg,.001f);},
   [=](V p,V n){V q=rz(p-c,lean)-V(0,h.y,0);if(h.x>h.y){if(n.z>.5f&&fabsf(q.x)<h.x*.8f&&fabsf(q.y)<.0035f)return V(.42f,.34f,.25f);return col;}float t=q.y/h.y*.5f+.5f;V o=col*(.85f+.3f*vn(V(p.x*90,p.y*9,k)));if(t>.955f||t<.03f)o=mix(o,V(.46f,.40f,.35f),.55f);if(k%3!=1&&t>.76f&&t<.80f||k%3==0&&t>.84f&&t<.87f)return V(.42f,.34f,.25f);if(k%3==1&&t>.38f&&t<.70f&&fabsf(q.x)<h.x*.45f)return V(.36f,.30f,.25f);if(n.y>.7f)return V(.42f,.37f,.32f);return o;});};
  V pal[]={{.15f,.12f,.30f},{.42f,.15f,.09f},{.46f,.39f,.33f},{.09f,.23f,.24f},{.48f,.34f,.14f},{.30f,.08f,.13f}};
  // a row stands from x0 to x1; the book after the gap leans on its neighbour
  auto books=[&](float x0,float x1,float y,int seed,int gap){float x=x0;for(int i=0;x<x1;i++){float w=.017f+.026f*hsh(i,seed),h=.145f+.10f*hsh(i,seed+1),d=.11f+.04f*hsh(i,seed+2);V c=pal[(int)(hsh(i,seed+3)*6)%6];float lean=i==gap?.30f:0;if(i==gap)h=.19f;book(V(x+w/2,y,.035f+d/2),V(w/2-.0008f,h/2,d/2),lean,c,i+seed);x+=w+(i==gap?h*.285f:0);}};
  auto pile=[&](float x,float y,int n,int seed){for(int i=0;i<n;i++){float h=.013f+.010f*hsh(i,seed),w=.085f-.010f*i;book(V(x+.012f*(hsh(i,seed+1)-.5f),y,.095f),V(w,h,.066f),0,pal[(int)(hsh(i,seed+2)*6)%6],i);y+=h*2+.0008f;}};
  auto pot=[&](V c,float r,float h,V col){M.sdf(c-V(r*1.35f,.01f,r*1.35f),c+V(r*1.35f,h+.02f,r*1.35f),.004f,POT,[=](V p){V q=p-c-V(0,h/2,0);float o=sCyl(q,r*(.82f+.18f*(p.y-c.y)/h),h/2,.008f);o=smin(o,sCyl(q-V(0,h*.43f,0),r*1.075f,h*.075f,.005f),.002f);o=smax(o,-sCyl(q-V(0,h*.5f,0),r*.88f,h*.12f,.004f),.004f);V t=p-c-V(0,.009f,0);float u=std::sqrt(t.x*t.x+t.z*t.z);return std::min(o,smax(smax(u-r*1.02f-t.y*.7f,fabsf(t.y)-.011f,.003f),-smax(u-r*.94f-t.y*.7f,-.002f-t.y,.002f),.002f));},[=](V p,V n){V q=p-c;float l=std::sqrt(q.x*q.x+q.z*q.z);if(q.y>h*.80f&&l<r*.87f)return V(.07f,.045f,.035f);if(q.y>h*.80f)return col*1.35f;return col*(.82f+.3f*vn(V(q.x*9,q.y*26,q.z*9)));});};
  // left
  M.sdf({-2.34f,.0f,.0f},{-1.32f,.70f,.48f},.005f,DESK,[](V p){float d=sBox(p-V(-1.83f,.38f,.235f),{.47f,.26f,.20f},.010f);d=std::min(d,sBox(p-V(-1.83f,.650f,.24f),{.495f,.016f,.225f},.008f));for(int i=0;i<2;i++)d=smax(d,-(sBox(p-V(-2.065f+.47f*i,.38f,.44f),{.226f,.235f,.012f},.004f)),.003f);for(int i=0;i<2;i++)d=std::min(d,sBox(p-V(-2.065f+.47f*i,.38f,.428f),{.218f,.227f,.010f},.006f));for(int i=0;i<2;i++)d=smax(d,-sBox(p-V(-2.065f+.47f*i,.38f,.440f),{.172f,.180f,.007f},.003f),.003f);for(int i=0;i<2;i++)d=std::min(d,len(p-V(-1.875f+.09f*i,.40f,.450f))-.015f);for(float x:{-2.25f,-1.41f})for(float z:{.09f,.38f})d=std::min(d,sCap(p,V(x,.13f,z),V(x,.0f,z),.018f,.012f));return d;},[=](V p,V n){V c=wood(V(p.x*1.1f+3,0,p.y*1.6f+p.z),.80f);if(p.z<.405f||p.y>.63f||p.y<.11f)return c;
   for(int i=0;i<2;i++)if(len(p-V(-1.875f+.09f*i,.40f,.450f))<.0175f)return V(.46f,.29f,.12f);
   // the frame of a door is paler than its panel, and the gaps are dark: the cabinet stands in the dimmest light of the picture, where the shape alone does not show
   float x=fabsf(fabsf(p.x+1.83f)-.235f),y=fabsf(p.y-.38f),o=std::max(x-.220f,y-.229f),q=std::max(x-.174f,y-.182f);if(o>0&&o<.010f)return c*.25f;if(o>0)return c*1.1f;return q>.004f?c*1.75f:q>-.004f?c*.40f:c*1.05f;});
  pot(V(-1.93f,.666f,.23f),.085f,.15f,V(.36f,.33f,.36f));nestFern(M,V(-1.93f,.795f,.23f),.42f);
  M.sdf({-1.78f,.65f,.10f},{-1.42f,.90f,.32f},.0035f,PLAS,[](V p){V q=p-V(-1.60f,.752f,.21f);float d=sBox(q,{.145f,.085f,.055f},.022f);d=smax(d,-(std::sqrt((q.x+.055f)*(q.x+.055f)+q.y*q.y)-.058f>0?1.f:-(q.z-.050f)),.003f);d=std::min(d,sCap(q,{.045f,-.036f,.05f},{.045f,-.036f,.062f},.015f,.013f));d=std::min(d,sCap(q,{.100f,-.036f,.05f},{.100f,-.036f,.062f},.015f,.013f));d=std::min(d,sCap(q,{.10f,.08f,-.02f},{.158f,.150f,-.02f},.0050f,.0042f));d=smax(d,-(q.y+.078f),.004f);for(float x:{-.115f,.115f})for(float z:{-.035f,.035f})d=std::min(d,sCap(q,{x,-.074f,z},{x,-.085f,z},.011f,.009f));return d;},[](V p,V){V q=p-V(-1.60f,.752f,.21f);if(q.z>.045f&&q.x*q.x+0<9&&std::sqrt((q.x+.055f)*(q.x+.055f)+q.y*q.y)<.060f)return V(.16f,.13f,.13f)*(fabsf(q.y/.0165f-roundf(q.y/.0165f))<.24f?.18f:1.7f);if(q.z>.050f&&q.x>.012f&&q.x<.132f&&q.y>.012f&&q.y<.062f){if(fabsf(q.x-.088f)<.0032f)return V(.50f,.13f,.08f);if(q.y<.036f&&fabsf(q.x/.0185f-roundf(q.x/.0185f))<.17f)return V(.12f,.09f,.09f);return V(.46f,.38f,.26f);}if(q.z>.056f&&q.y<0)return V(.40f,.33f,.25f);if(q.y>.078f)return V(.38f,.20f,.15f);return V(.27f,.12f,.09f);});
  // right
  shelf(2.35f,1.125f);books(1.90f,2.05f,1.125f,31,9);pile(2.17f,1.125f,4,51);books(1.655f,1.93f,1.545f,21,6);pile(2.14f,1.545f,2,61);
  M.sdf({1.66f,1.12f,.03f},{1.88f,1.36f,.19f},.003f,POT,[](V p){V q=p-V(1.76f,1.125f,.11f);const float Y[]={-.02f,.0f,.030f,.078f,.125f,.160f,.185f,.203f,.22f},R[]={.026f,.031f,.050f,.063f,.044f,.021f,.018f,.027f,.034f};float y=cl(q.y,0,.2029f);int i=1;while(y>=Y[i+1])i++;float t=(y-Y[i])/(Y[i+1]-Y[i]),a=R[i-1],b=R[i],c=R[i+1],e=R[i+2],w=.5f*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t),u=std::sqrt(q.x*q.x+q.z*q.z);float d=smax((u-w)*.75f,fabsf(q.y-.1015f)-.1015f,.004f);return smax(d,-smax(u-.020f,.194f-q.y,.002f),.002f);},[](V p,V){float y=p.y-1.125f;return fabsf(y-.112f)<.0045f?V(.42f,.36f,.26f):V(.15f,.24f,.27f)*(.85f+.3f*vn(V(p.x*20,p.y*60,p.z*20)));});
  pot(V(1.82f,.0f,.60f),.15f,.28f,V(.33f,.19f,.13f));monstera(M,V(1.82f,.255f,.60f),1.f);}
}
