// Geometry helpers: vectors, signed distance shapes, and a surface-net mesher.
#pragma once
#include <cmath>
#include <vector>
#include <functional>
#include <thread>
#include <algorithm>
#include <cstdint>
#include <atomic>
struct V{float x=0,y=0,z=0;V(){}V(float a,float b,float c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V a){return std::sqrt(dot(a,a));}
static inline V norm(V a){float l=len(a);return l>1e-12f?a*(1/l):V(0,1,0);}
static inline float cl(float a,float l=0,float h=1){return std::min(h,std::max(l,a));}
static inline float mixf(float a,float b,float k){return a+(b-a)*k;}
static inline V mix(V a,V b,float k){return a+(b-a)*k;}
static inline float ss(float a,float b,float x){float t=cl((x-a)/(b-a));return t*t*(3-2*t);}
static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}
static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}
static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
static inline float hsh(int a,int b,int c=0){uint32_t h=a*374761393u+b*668265263u+c*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static inline float vn(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float u=p.x-i,v=p.y-j,w=p.z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 auto f=[&](int a,int b,int c){return hsh(i+a,j+b,k+c);};
 return mixf(mixf(mixf(f(0,0,0),f(1,0,0),u),mixf(f(0,1,0),f(1,1,0),u),v),mixf(mixf(f(0,0,1),f(1,0,1),u),mixf(f(0,1,1),f(1,1,1),u),v),w);}
static inline float fbm(V p){return .5f*vn(p)+.25f*vn(p*2.03f)+.125f*vn(p*4.1f)+.0625f*vn(p*8.3f)+.03f;}
// distances
static inline float sBox(V p,V b,float r){V q(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);V m(std::max(q.x,0.f),std::max(q.y,0.f),std::max(q.z,0.f));return len(m)+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
static inline float sEll(V p,V r){float k0=len({p.x/r.x,p.y/r.y,p.z/r.z}),k1=len({p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)});return k1<1e-6f?-std::min(r.x,std::min(r.y,r.z)):k0*(k0-1)/k1;}
static inline float sCap(V p,V a,V b,float ra,float rb){V pa=p-a,ba=b-a;float h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mixf(ra,rb,h);}
static inline float sCyl(V p,float r,float h,float rd){float dx=std::sqrt(p.x*p.x+p.z*p.z)-r+rd,dy=fabsf(p.y)-h+rd;return std::min(std::max(dx,dy),0.f)+std::sqrt(std::max(dx,0.f)*std::max(dx,0.f)+std::max(dy,0.f)*std::max(dy,0.f))-rd;}
static inline float smin(float a,float b,float k){float h=std::max(k-fabsf(a-b),0.f)/k;return std::min(a,b)-h*h*h*k/6;}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
typedef std::function<float(V)> Sdf;typedef std::function<V(V,V)> Col;
enum Id{OUT=0,WALL,DESK,CAT,MON,SCREEN,LAMP,MUG,CURTAIN,LEAF,FRAME,CHAIR,PAPER,PLAS,FLOOR,POT};
struct Mesh{std::vector<float> pos,nrm,col;std::vector<uint32_t> idx,mat;
 uint32_t vert(V p,V n,V c){uint32_t i=pos.size()/3;pos.insert(pos.end(),{p.x,p.y,p.z});nrm.insert(nrm.end(),{n.x,n.y,n.z});col.insert(col.end(),{c.x,c.y,c.z});return i;}
 void tri(uint32_t a,uint32_t b,uint32_t c,int m){idx.insert(idx.end(),{a,b,c});mat.push_back(m);}
 void quad(V a,V b,V c,V d,V col_,int m){V n=norm(cross(b-a,c-a));auto i=vert(a,n,col_),j=vert(b,n,col_),k=vert(c,n,col_),l=vert(d,n,col_);tri(i,j,k,m);tri(i,k,l,m);}
 void box(V lo,V hi,V c,int m){V a=lo,b=hi;quad({a.x,a.y,b.z},{b.x,a.y,b.z},{b.x,b.y,b.z},{a.x,b.y,b.z},c,m);quad({b.x,a.y,a.z},{a.x,a.y,a.z},{a.x,b.y,a.z},{b.x,b.y,a.z},c,m);
  quad({b.x,a.y,b.z},{b.x,a.y,a.z},{b.x,b.y,a.z},{b.x,b.y,b.z},c,m);quad({a.x,a.y,a.z},{a.x,a.y,b.z},{a.x,b.y,b.z},{a.x,b.y,a.z},c,m);quad({a.x,b.y,b.z},{b.x,b.y,b.z},{b.x,b.y,a.z},{a.x,b.y,a.z},c,m);quad({a.x,a.y,a.z},{b.x,a.y,a.z},{b.x,a.y,b.z},{a.x,a.y,b.z},c,m);}
 // smooth surface from a distance function, on a grid of step h
 void sdf(V lo,V hi,float h,int m,Sdf f,Col c){int nx=ceilf((hi.x-lo.x)/h)+1,ny=ceilf((hi.y-lo.y)/h)+1,nz=ceilf((hi.z-lo.z)/h)+1;std::vector<float> g((size_t)nx*ny*nz);
  const int B=8;int bz=(nz+B-1)/B;std::atomic<int> nb{0};std::vector<std::thread> T;auto at=[&](int i,int j,int k)->float&{return g[((size_t)k*ny+j)*nx+i];};auto P=[&](float i,float j,float k){return V(lo.x+i*h,lo.y+j*h,lo.z+k*h);};
  for(int t=0;t<4;t++)T.emplace_back([&]{for(int b;(b=nb++)<bz;)for(int y=0;y<ny;y+=B)for(int x=0;x<nx;x+=B){int z=b*B;float d=f(P(x+B*.5f,y+B*.5f,z+B*.5f));bool far=fabsf(d)>B*h*.87f*1.9f;for(int k=z;k<std::min(nz,z+B);k++)for(int j=y;j<std::min(ny,y+B);j++)for(int i=x;i<std::min(nx,x+B);i++)at(i,j,k)=far?d:f(P(i,j,k));}});
  for(auto&t:T)t.join();
  std::vector<uint32_t> id((size_t)nx*ny*nz,~0u);
  auto grad=[&](V p){float e=h*.4f;return norm(V(f(p+V(e,0,0))-f(p-V(e,0,0)),f(p+V(0,e,0))-f(p-V(0,e,0)),f(p+V(0,0,e))-f(p-V(0,0,e))));};
  for(int k=0;k<nz-1;k++)for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){int s=0;for(int q=0;q<8;q++)s+=at(i+(q&1),j+(q>>1&1),k+(q>>2))<0;if(!s||s==8)continue;
   V a;int n=0;for(int q=0;q<8;q++)for(int b=1;b<8;b<<=1)if(!(q&b)){int r=q|b;float da=at(i+(q&1),j+(q>>1&1),k+(q>>2)),db=at(i+(r&1),j+(r>>1&1),k+(r>>2));if((da<0)==(db<0))continue;float t=da/(da-db);V u((q&1),(q>>1&1),(q>>2)),v((r&1),(r>>1&1),(r>>2));a=a+u+(v-u)*t;n++;}
   a=a*(1.f/n);V p=P(i+a.x,j+a.y,k+a.z);V nn=grad(p);for(int it=0;it<2;it++){p=p-nn*cl(f(p),-h,h);nn=grad(p);}
   id[((size_t)k*ny+j)*nx+i]=vert(p,nn,c(p,nn));}
  auto I=[&](int i,int j,int k){return id[((size_t)k*ny+j)*nx+i];};
  auto Q=[&](uint32_t a,uint32_t b,uint32_t c_,uint32_t d,bool fl){if((a|b|c_|d)==~0u||a==~0u||b==~0u||c_==~0u||d==~0u)return;if(fl){tri(a,c_,b,m);tri(a,d,c_,m);}else{tri(a,b,c_,m);tri(a,c_,d,m);}};
  for(int k=1;k<nz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++){bool s=at(i,j,k)<0;
   if(s!=(at(i+1,j,k)<0))Q(I(i,j-1,k-1),I(i,j,k-1),I(i,j,k),I(i,j-1,k),!s);
   if(s!=(at(i,j+1,k)<0))Q(I(i-1,j,k-1),I(i-1,j,k),I(i,j,k),I(i,j,k-1),!s);
   if(s!=(at(i,j,k+1)<0))Q(I(i-1,j-1,k),I(i,j-1,k),I(i,j,k),I(i-1,j,k),!s);}
 }
 // a sheet from a function of (u,v)
 void sheet(int nu,int nv,int m,std::function<V(float,float)> f,Col c){std::vector<uint32_t> id;for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){float u=i/(float)nu,v=j/(float)nv,e=.002f;V p=f(u,v),n=norm(cross(f(u+e,v)-f(u-e,v),f(u,v+e)-f(u,v-e)));id.push_back(vert(p,n,c(p,n)));}
  for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){uint32_t a=id[j*(nu+1)+i],b=id[j*(nu+1)+i+1],d=id[(j+1)*(nu+1)+i],e=id[(j+1)*(nu+1)+i+1];tri(a,b,e,m);tri(a,e,d,m);}}
};
