// The two plants of the wide room: a monstera in a pot on the floor and a bird's nest fern on the cabinet. A leaf is a thin curved sheet with its own cuts
#pragma once
#include "geom.h"
// a sheet on a grid of nu x nv, x from -1 to 1 and v from 0 to 1. Cells where keep() is false are left out. c gets x, v and whether the eye sees the underside
static void leafSheet(Mesh&M,int nu,int nv,std::function<V(float,float)> f,std::function<bool(float,float)> keep,std::function<V(float,float,bool)> c){
 const V eye(.12f,1.42f,2.95f);std::vector<uint32_t> id;const float e=.002f;for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){float x=2.f*i/nu-1,v=j/(float)nv;V p=f(x,v),n=norm(cross(f(x+e,v)-f(x-e,v),f(x,v+e)-f(x,v-e)));id.push_back(M.vert(p,n,c(x,v,dot(n,eye-p)<0)));}
 for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){if(!keep(2.f*(i+.5f)/nu-1,(j+.5f)/nv))continue;uint32_t a=id[j*(nu+1)+i],b=id[j*(nu+1)+i+1],d=id[(j+1)*(nu+1)+i],g=id[(j+1)*(nu+1)+i+1];M.tri(a,b,g,LEAF);M.tri(a,g,d,LEAF);}}
// a stalk: a round tube along a bent line from a to b, thicker at its foot
static void stalk(Mesh&M,V a,V k,V b,float r0,float r1,V col){auto at=[=](float t){return a*((1-t)*(1-t))+k*(2*t*(1-t))+b*(t*t);};std::vector<uint32_t> id;const int N=20,R=7;for(int j=0;j<=N;j++){float t=j/(float)N;V p=at(t),d=norm(at(t+.01f)-at(t-.01f)),x=norm(cross(d,V(.1f,.2f,1))),y=cross(d,x);for(int i=0;i<R;i++){float an=i*6.28318f/R;V n=x*cosf(an)+y*sinf(an);id.push_back(M.vert(p+n*mixf(r0,r1,t),n,col*(1.f+.35f*t)));}}
 for(int j=0;j<N;j++)for(int i=0;i<R;i++){uint32_t q=id[j*R+i],w=id[j*R+(i+1)%R],e=id[(j+1)*R+i],s=id[(j+1)*R+(i+1)%R];M.tri(q,w,s,LEAF);M.tri(q,s,e,LEAF);}}
// Monstera. at: where the stalk meets the blade, dir: towards the tip, up: the way its upper side looks, L: length, age 0 to 1, cuts: 0 a young whole leaf
static void monsteraLeaf(Mesh&M,V at,V dir,V up,float L,float age,int seed,V gc){dir=norm(dir);V n0=norm(up-dir*dot(up,dir)),side=cross(dir,n0);const bool young=age<.2f;const int NV=5;const float Wm=.47f*L*(young?.62f:1);
 // half width along the blade: v=0 is the back of the two lobes, the stalk meets it at v=.17
 auto W=[=](float v){float t=cl(young?v:.10f+.90f*v,.0001f,.9999f);return Wm*powf(sinf(3.14159f*powf(t,.62f)),.62f)*(1-.30f*ss(.72f,1.f,t));};
 // side veins leave the midrib and run forward; s counts them
 auto vein=[=](float x,float v){float a=fabsf(x);return (v-.13f-.10f*a-.13f*a*a)*NV/.80f+(x>0?.38f:0.f)+.22f*(hsh(seed,6)-.5f);};
 auto f=[=](float x,float v){float a=fabsf(x),w=W(v),t=(v-.17f)*L,h=hsh(seed,1),wave=.012f*L*sinf(vein(x,v)*6.2832f)*a;
  V p=at+dir*(t-(age>.2f?.10f:0.f)*L*a*a*(v<.17f?1.f:0.f))+side*(x*w*(1-.10f*a*a));
  // it hangs towards the tip, folds up a little along the midrib and curls down at the margin
  float sag=(.42f+.30f*h)*L*powf(std::max(v-.17f,0.f),2.f)+(young?0.f:.34f*w*ss(.45f,1.f,a)*(.7f+.6f*hsh(seed,2)))+.10f*L*powf(std::max(.17f-v,0.f)*5.f,2.f)*a;return p+n0*(w*(young?1.1f:.64f)*a*(1-.62f*a)-sag+wave);};
 auto keep=[=](float x,float v){float a=fabsf(x);if(a*W(v)>W(v)*.995f)return false;if(!young&&v<.17f){float e=(a-.56f)/.45f,g=(.17f-v)/.17f;if(e*e+g*g>1)return false;} // two round lobes and the notch of the heart
  if(young)return true;float s=vein(x,v),q=s-floorf(s),d=fabsf(q-.5f);int k=floorf(s)+(x>0?9:0);float deep=.26f+.34f*hsh(seed,k,3);if(s<.35f||s>NV-.25f)return true;
  float gap=(.070f+.17f*ss(deep,1.f,a))*(.8f+.6f*hsh(seed,k,5));if(a>deep&&d<gap)return false; // a deep cut between two veins
  if(age>.55f&&hsh(seed,k,7)<.42f&&deep>.40f){float e=(a-.20f)/.075f,g=d/.15f;if(e*e+g*g<1)return false;}return true;}; // and a hole near the midrib
 auto c=[=](float x,float v,bool under){float a=fabsf(x),s=vein(x,v),q=fabsf(s-roundf(s)),w=W(v);V g=gc*(.86f+.30f*vn(V(x*3+seed,v*5,seed*1.7f)));
  g=g*(1.f+.16f*(q<.5f?ss(.16f,.42f,q):1)); // the blade rises between its veins
  if(q<.060f&&a>.05f&&a<.93f&&v>.15f)g=young?mix(g,gc*1.5f,.4f):g*.52f;
  if(a*w<.0060f*(1.2f-v*.75f)&&v>.15f)g=mix(g,V(.40f,.46f,.17f),.85f);
  if(a>.94f)g=mix(g,V(.34f,.38f,.12f),.30f);if(under)g=mix(g,V(.24f,.31f,.17f),.55f);return g;};
 leafSheet(M,150,170,f,keep,c);}
static void monstera(Mesh&M,V b,float S){struct F{V at,dir,up;float L,age;};
 const F l[]={{{-.33f,.50f,.10f},{-.66f,-.42f,.30f},{.10f,.80f,.75f},.40f,.9f},{{.17f,.60f,.05f},{.46f,-.60f,.30f},{-.05f,.65f,.85f},.41f,.8f},{{-.10f,.70f,-.05f},{-.34f,-.62f,.42f},{.02f,.55f,.9f},.36f,1.f},
  {{-.41f,.27f,.22f},{-.66f,-.44f,.25f},{.22f,.72f,.75f},.26f,.6f},{{.32f,.38f,.20f},{.44f,-.72f,.24f},{.86f,.42f,.16f},.33f,.7f},{{-.13f,.32f,.30f},{-.12f,-.80f,.30f},{.05f,.45f,.95f},.28f,.6f},
  {{-.34f,.76f,-.16f},{-.80f,.02f,-.02f},{.10f,.95f,.42f},.30f,.7f},{{.10f,.84f,-.10f},{.16f,.62f,.12f},{-.55f,-.05f,.8f},.20f,.0f},{{.14f,.33f,.33f},{.22f,-.78f,.32f},{0,.5f,.95f},.25f,.5f}};
 int k=0;for(const F&q:l){V at=b+q.at*S;float h=hsh(k,41);V foot=b+V(.045f*cosf(k*2.4f),-.02f,.045f*sinf(k*2.4f)),mid=foot+(at-foot)*.30f+V(0,(at.y-foot.y)*.62f+.03f,0);
  V g=q.age<.2f?V(.20f,.37f,.075f):mix(V(.045f,.155f,.062f),V(.085f,.215f,.070f),h);stalk(M,foot,mid,at,.0125f*S,.0058f*S,q.age<.2f?V(.20f,.33f,.09f):V(.095f,.19f,.065f));monsteraLeaf(M,at,q.dir,q.up,q.L*S,q.age,k+3,g);k++;}}
// Bird's nest fern: long whole fronds with a wavy edge and a dark midrib, all from one heart, the young ones upright and light
static void nestFern(Mesh&M,V b,float S){const int N=15;for(int k=0;k<N;k++){float q=k/(float)(N-1),an=k*2.39996f+1.75f,up=mixf(1.45f,.72f,powf(q,.9f)),L=S*mixf(.70f,.98f,ss(0,.5f,q))*(.9f+.2f*hsh(k,71)),W=L*mixf(.105f,.140f,q);V d=norm(V(cosf(an),0,sinf(an)*.45f+.10f)),v0=d*cosf(up)+V(0,sinf(up),0),s=norm(cross(v0,V(0,1,.02f)));if(len(cross(v0,V(0,1,.02f)))<.05f)s=V(1,0,0);V n0=cross(s,v0);
  V g=mix(V(.215f,.40f,.095f),V(.085f,.245f,.075f),ss(0,.7f,q)*(.8f+.2f*hsh(k,72)));float ph=hsh(k,73)*6;
  leafSheet(M,16,54,[=](float x,float v){float a=fabsf(x),w=W*powf(sinf(3.14159f*powf(cl(v,.0001f,.9999f),.78f)),.62f)+.003f;V p=b+d*.012f+v0*(v*L)+V(0,-(.06f+.40f*q)*L*v*v*v,0)+d*(.12f*L*v*v);return p+s*(x*w)+n0*(w*(.55f*a*(1-.4f*a))+.10f*w*a*sinf(v*34+ph+(x>0?1.6f:0)));},[](float,float){return true;},
   [=](float x,float v,bool u){float a=fabsf(x);V o=g*(.88f+.24f*vn(V(x*3,v*7,k)))*(.72f+.40f*ss(0,.35f,v));if(a>.12f&&fabsf(sinf(v*62+a*2.2f))<.24f)o=o*.80f;if(a<.12f)o=mix(o,V(.055f,.045f,.030f),.80f);else if(a<.24f)o=o*1.22f;return u?mix(o,V(.22f,.32f,.15f),.45f):o;});}}
