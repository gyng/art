// The path tracer of bake.mm and trace.metal for the processor, for a computer without Metal. The same light, layers and random numbers; slow, so it is for previews and for small parts
// g++ -std=c++17 -O3 -ffast-math -march=native -pthread bake.cpp -o bakecpu; bakecpu <out dir> [samples] [only: gbuf,sky,sun,lamp,screen]. RECT=x0,y0,x1,y1 draws only this part; THREADS=n; WIDE, BEHIND and ZOOM as in bake.mm
#include "room.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <chrono>
struct Par{uint32_t w,h,mode,idx,spp,frame;float f,cx,cy,ex,ey,ez;V a,b;};
static const bool WD=getenv("WIDE"),BH=getenv("BEHIND");static const int LEFT=WD?152:40,W=WD?960:696,TOP=WD?0:64,Hh=576+TOP;
struct Rng{uint32_t s;float n(){s=s*747796405u+2891336453u;uint32_t w=((s>>((s>>28)+4))^s)*277803737u;w=(w>>22)^w;return float(w>>8)/16777216.f;}};
struct Hit{bool ok=false,fr=false;float t=0;V p,n,ng,c;int m=0;};
static float at(V v,int i){return i==0?v.x:i==1?v.y:v.z;}
struct Scene{struct Node{V lo,hi;int a,n;};struct Tri{V a,e,f;uint32_t k;};std::vector<Node> N;std::vector<Tri> T;const Mesh&M;
 V P(const std::vector<float>&v,uint32_t i)const{return{v[i*3],v[i*3+1],v[i*3+2]};}
 static V mn(V a,V b){return{std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}static V mx(V a,V b){return{std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
 static float area(V a,V b){V d=b-a;return d.x*d.y+d.y*d.z+d.z*d.x;}
 Scene(const Mesh&m):M(m){struct R{V lo,hi,c;Tri t;};std::vector<R> r(M.idx.size()/3);for(size_t k=0;k<r.size();k++){V a=P(M.pos,M.idx[k*3]),b=P(M.pos,M.idx[k*3+1]),c=P(M.pos,M.idx[k*3+2]);r[k]={mn(a,mn(b,c)),mx(a,mx(b,c)),(a+b+c)*(1/3.f),{a,b-a,c-a,(uint32_t)k}};}
  N.reserve(r.size());std::function<void(int,int,int)> go=[&](int at_,int b,int e){V lo(9e9f,9e9f,9e9f),hi=lo*-1,cl_=lo,ch=hi;for(int i=b;i<e;i++){lo=mn(lo,r[i].lo);hi=mx(hi,r[i].hi);cl_=mn(cl_,r[i].c);ch=mx(ch,r[i].c);}int n=e-b,mid=-1;
    if(n>4){float best=1e30f;int ax=0,cut=0;const int B=16;for(int x=0;x<3;x++){float o=at(cl_,x),s=at(ch,x)-o;if(s<1e-9f)continue;struct{V lo,hi;int n;}q[B];for(auto&z:q){z.lo=V(9e9f,9e9f,9e9f);z.hi=z.lo*-1;z.n=0;}for(int i=b;i<e;i++){auto&z=q[std::min(B-1,int((at(r[i].c,x)-o)/s*B))];z.lo=mn(z.lo,r[i].lo);z.hi=mx(z.hi,r[i].hi);z.n++;}
       float R_[B];{V l(9e9f,9e9f,9e9f),h=l*-1;int c=0;for(int i=B-1;i>0;i--){l=mn(l,q[i].lo);h=mx(h,q[i].hi);c+=q[i].n;R_[i]=c?area(l,h)*c:0;}}V l(9e9f,9e9f,9e9f),h=l*-1;int c=0;for(int i=0;i<B-1;i++){l=mn(l,q[i].lo);h=mx(h,q[i].hi);c+=q[i].n;if(!c||c==n)continue;float k=area(l,h)*c+R_[i+1];if(k<best){best=k;ax=x;cut=i;}}}
     if(best<1e29f){float o=at(cl_,ax),s=at(ch,ax)-o;mid=std::partition(r.begin()+b,r.begin()+e,[&](const R&z){return std::min(B-1,int((at(z.c,ax)-o)/s*B))<=cut;})-r.begin();}else mid=(b+e)/2;}
    N[at_].lo=lo;N[at_].hi=hi;if(mid<0){N[at_].a=b;N[at_].n=n;return;}int c=N.size();N.push_back({});N.push_back({});N[at_].a=c;N[at_].n=0;go(c,b,mid);go(c+1,mid,e);};
  N.push_back({});go(0,0,r.size());for(auto&z:r)T.push_back(z.t);}
 bool walk(V o,V d,float t0,float&t,uint32_t&k,float&u,float&v,bool any)const{auto iv=[](float x){return 1/(fabsf(x)<1e-9f?(x<0?-1e-9f:1e-9f):x);};V i(iv(d.x),iv(d.y),iv(d.z));int st[96],n=0;st[n++]=0;bool hit=false;
  auto box=[&](const Node&b){float x0=(b.lo.x-o.x)*i.x,x1=(b.hi.x-o.x)*i.x,y0=(b.lo.y-o.y)*i.y,y1=(b.hi.y-o.y)*i.y,z0=(b.lo.z-o.z)*i.z,z1=(b.hi.z-o.z)*i.z;float a=std::max(std::max(std::min(x0,x1),std::min(y0,y1)),std::max(std::min(z0,z1),t0)),e=std::min(std::min(std::max(x0,x1),std::max(y0,y1)),std::min(std::max(z0,z1),t));return a<=e*1.00001f?a:1e30f;};
  while(n){const Node&b=N[st[--n]];if(b.n){for(int j=b.a;j<b.a+b.n;j++){const Tri&q=T[j];V h=cross(d,q.f);float a=dot(q.e,h);if(fabsf(a)<1e-14f)continue;float f=1/a;V s=o-q.a;float U=f*dot(s,h);if(U<0||U>1)continue;V g=cross(s,q.e);float Z=f*dot(d,g);if(Z<0||U+Z>1)continue;float r=f*dot(q.f,g);if(r>t0&&r<t){t=r;k=q.k;u=U;v=Z;hit=true;if(any)return true;}}}
   else{float l=box(N[b.a]),r=box(N[b.a+1]);if(l<1e29f&&r<1e29f){bool s=l<r;st[n++]=s?b.a+1:b.a;st[n++]=s?b.a:b.a+1;}else if(l<1e29f)st[n++]=b.a;else if(r<1e29f)st[n++]=b.a+1;}}return hit;}
 Hit trace(V o,V d,float tm)const{Hit h;uint32_t k;float u,v;h.t=tm;if(!walk(o,d,.0004f,h.t,k,u,v,false))return h;h.ok=true;uint32_t x=M.idx[k*3],y=M.idx[k*3+1],z=M.idx[k*3+2];float w=1-u-v;V a=P(M.pos,x),e=P(M.pos,y),g=P(M.pos,z);h.p=o+d*h.t;h.ng=norm(cross(e-a,g-a));if(dot(h.ng,d)>0)h.ng=h.ng*-1;
  h.n=norm(P(M.nrm,x)*w+P(M.nrm,y)*u+P(M.nrm,z)*v);h.fr=dot(h.n,d)<0;if(dot(h.n,h.ng)<0)h.n=h.n*-1;if(dot(h.n,d)>-.02f)h.n=norm(h.n-d*(dot(h.n,d)+.02f));h.c=P(M.col,x)*w+P(M.col,y)*u+P(M.col,z)*v;h.m=M.mat[k];return h;}
 Hit peel(V o,V d)const{Hit a=trace(o,d,40);if(!BH||!a.ok)return a;float t=a.t;for(int i=0;i<40;i++){Hit b=trace(o+d*(t+.0008f),d,40);if(!b.ok)return b;t+=.0008f+b.t;b.t=t;if(b.fr&&1/(a.t*-d.z)-1/(t*-d.z)>.022f&&!(b.m==a.m&&t-a.t<.35f))return b;}a.ok=false;return a;}
 bool vis(V o,V d,float tm)const{uint32_t k;float u,v;return tm<=.0006f||!walk(o,d,.0006f,tm,k,u,v,true);}};
static V hemi(V n,Rng&g){float a=g.n()*6.2831853f,z=g.n()*2-1,r=std::sqrt(std::max(0.f,1-z*z));return norm(n+V(r*cosf(a),r*sinf(a),z)*.9999f);}
static float band(int i,V d){if(d.z>-.02f)return 0;float el=d.y/std::sqrt(d.x*d.x+d.z*d.z),up=std::max(el,0.f),low=expf(-up*up/.075f),dn=el<0?mixf(1,.30f,ss(0,-.25f,el)):1,r=ss(-.5f,.5f,d.x/-d.z*1.1f);return i==0?low*dn*(1-r):i==1?low*dn*r:1-low;}
static void mats(int m,float&x,float&y){x=0;y=1;switch(m){case 2:x=.75f;y=.24f;break;case 4:x=.8f;y=.25f;break;case 5:x=1;y=.10f;break;case 7:x=1;y=.12f;break;case 9:case 10:case 15:x=.6f;y=.3f;break;case 6:x=1;y=.25f;break;case 13:x=.7f;y=.32f;break;case 14:x=.5f;y=.3f;break;case 11:x=.7f;y=.28f;}}
static float direct(const Par&P,const Scene&S,Rng&g,V o,V n,bool first){
 if(P.mode==1){V q(mixf(-1.15f,1.15f,g.n()),0,-.13f);q.y=mixf(.80f,2.30f,g.n());V d=q-o;float l=len(d);d=d*(1/l);float c=dot(n,d);if(c<=0||d.z>=0)return 0;float L=band(P.idx,d);if(L<=0||!S.vis(o,d,l+.3f))return 0;return L*c*(-d.z)/(l*l)*(2.3f*1.5f)/3.14159265f;}
 if(P.mode==2){if(first)return 0;V s=P.a;float a=g.n()*6.283f,r=.02f*std::sqrt(g.n());V u=norm(cross(s,V(0,1,0))),v=cross(u,s);s=norm(s+(u*cosf(a)+v*sinf(a))*r);float c=dot(n,s);return c<=0||!S.vis(o,s,60)?0:c;}
 if(P.mode==3){V j;j.x=g.n();j.y=g.n();j.z=g.n();V h=P.a+(j-V(.5f,.5f,.5f))*.04f,d=h-o;float l=len(d);d=d*(1/l);float c=dot(n,d);if(c<=0)return 0;float w=(first?0:ss(.45f,.80f,-dot(d,P.b)))+.010f;return S.vis(o,d,l-.01f)?std::min(.30f*w*c/(l*l),8.f):0;}
 if(P.mode==4){float x=mixf(-.305f,.305f,g.n()),y=.177f-.35f*(P.idx+g.n())/3.f;V t=monW(V(x,y,.003f)),nn(sinf(.13f),0,cosf(.13f)),d=t-o;float l=len(d);d=d*(1/l);float c=dot(n,d),e=-dot(nn,d);if(c<=0||e<=0||!S.vis(o,d,l-.002f))return 0;return std::min(c*e/(l*l)*(.61f*.1167f)/3.14159265f,8.f);}
 return 0;}
static float emit(const Par&P,const Hit&h){if(P.mode==4&&h.m==5&&h.ng.z>0)return uint32_t(cl((1.197f-h.p.y)/.35f*3,0,2.99f))==P.idx?1:0;return 0;}
static void pixel(const Par&P,const Scene&S,int X,int Y,float*A,float*B,float*C){uint32_t k=Y*P.w+X;Rng g{(k*1973u+P.frame*9277u+P.mode*26699u+P.idx*7919u)|1u};for(int i=0;i<3;i++)g.n();V eye(P.ex,P.ey,P.ez);auto dir=[&](float x,float y){return norm(V((x-P.cx)/P.f,-(y-P.cy)/P.f,-1));};auto jit=[&]{float a=X+g.n();return dir(a,Y+g.n());};
 V d0=dir(X+.5f,Y+.5f);Hit H=S.peel(eye,d0);A+=k*4;
 if(!P.mode){B+=k*4;C+=k*4;for(int i=0;i<4;i++)A[i]=B[i]=C[i]=0;if(!H.ok)return;V a,n;float w=0;for(uint32_t s=0;s<P.spp;s++){Hit h=S.peel(eye,jit());if(h.ok&&h.m==H.m&&fabsf(h.t-H.t)<.03f){a=a+h.c;n=n+h.n;w++;}}if(w<1){a=H.c;n=H.n;w=1;}a=a*(1/w);n=norm(n);A[0]=a.x;A[1]=a.y;A[2]=a.z;A[3]=H.m;B[0]=n.x;B[1]=n.y;B[2]=n.z;C[0]=eye.z-H.p.z;C[3]=1;return;}
 if(!H.ok)return;V acc;for(uint32_t s=0;s<P.spp;s++){V o=eye,d;Hit h;bool ok=false;for(int t=0;t<4&&!ok;t++){d=jit();h=S.peel(eye,d);ok=h.ok&&h.m==H.m&&fabsf(h.t-H.t)<.05f;}if(!ok){h=H;d=d0;}
  V thr(1,1,1),L,c1(std::max(h.c.x,.05f),std::max(h.c.y,.05f),std::max(h.c.z,.05f));
  for(int b=0;b<7;b++){float mx,my;mats(h.m,mx,my);float cv=std::max(-dot(h.n,d),.02f),F=mx>0?mx*(.04f+.96f*powf(std::max(0.f,1-cv),5)*(1-my*.8f)):0,ps=mx>0?cl(F*2,.08f,.8f):0;bool first=b==0;
   if(g.n()<ps){thr=thr*(F/ps);if(first)thr=V(thr.x/c1.x,thr.y/c1.y,thr.z/c1.z);float a=my*my,u=g.n(),ph=g.n()*6.2831853f,ct=std::sqrt((1-u)/(1+(a*a-1)*u)),st=std::sqrt(std::max(0.f,1-ct*ct));V t=norm(cross(fabsf(h.n.y)<.9f?V(0,1,0):V(1,0,0),h.n)),bt=cross(h.n,t),hv=t*(st*cosf(ph))+bt*(st*sinf(ph))+h.n*ct,r=d-hv*(2*dot(d,hv));if(dot(r,h.ng)<=0)break;o=h.p+h.ng*.0005f;d=r;Hit q=S.trace(o,d,40);if(!q.ok){if(P.mode==1)L=L+thr*band(P.idx,d);break;}L=L+thr*emit(P,q);h=q;}
   else{thr=thr*((1-F)/(1-ps));if(!first)thr=thr*h.c;V n=h.n,ng=h.ng;float tr=h.m==8?.40f:h.m==9?.35f:0;if(tr>0){const float pt=.45f;if(g.n()<pt){n=n*-1;ng=ng*-1;thr=thr*(tr/pt);}else thr=thr*((1-tr*.6f)/(1-pt)*.8f);}V p=h.p+ng*.0008f;L=L+thr*direct(P,S,g,p,n,first);o=p;d=hemi(n,g);if(dot(d,ng)<=0)break;Hit q=S.trace(o,d,40);if(!q.ok)break;h=q;}
   if(b>2){float r=cl(std::max(thr.x,std::max(thr.y,thr.z)),.05f,.95f);if(g.n()>r)break;thr=thr*(1/r);}}
  acc=acc+V(std::min(L.x,6.f),std::min(L.y,6.f),std::min(L.z,6.f));}
 A[0]+=acc.x;A[1]+=acc.y;A[2]+=acc.z;A[3]+=P.spp;}
int main(int ac,char**av){std::string out=av[1];int spp=ac>2?atoi(av[2]):64;std::string only=ac>3?av[3]:"gbuf,sky,sun,lamp,screen";Mesh M;build(M);Scene S(M);printf("%zu triangles\n",M.idx.size()/3);fflush(stdout);
 int R[4]={0,0,W,Hh};if(getenv("RECT"))sscanf(getenv("RECT"),"%d,%d,%d,%d",R,R+1,R+2,R+3);const int nt=getenv("THREADS")?atoi(getenv("THREADS")):std::max(1u,std::thread::hardware_concurrency()*3/4);
 size_t n=(size_t)W*Hh*4;std::vector<float> A(n),B(n),C(n);auto save=[&](std::string f,const std::vector<float>&v){FILE*o=fopen((out+"/"+f+".f32").c_str(),"wb");fwrite(v.data(),4,n,o);fclose(o);};
 auto run=[&](Par P,int total,std::string name){std::fill(A.begin(),A.end(),0.f);auto t0=std::chrono::steady_clock::now();P.spp=total;P.frame=1;std::atomic<int> y{R[1]};std::vector<std::thread> T;for(int t=0;t<nt;t++)T.emplace_back([&]{for(int j;(j=y++)<R[3];)for(int i=R[0];i<R[2];i++)pixel(P,S,i,j,A.data(),B.data(),C.data());});for(auto&t:T)t.join();
  if(!P.mode){save("alb",A);save("nrm",B);save("dep",C);}else save(name,A);printf("%s %.1fs\n",name.c_str(),std::chrono::duration<float>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);};
 Par P{};P.w=W;P.h=Hh;P.f=460;P.cx=LEFT+328;P.cy=178+TOP;P.ex=.12f;P.ey=1.42f;P.ez=2.95f;if(getenv("ZOOM")){float z=atof(getenv("ZOOM")),u=atof(getenv("ZX")),v=atof(getenv("ZY"));P.f*=z;P.cx=(P.cx-u)*z+W/2.f;P.cy=(P.cy-v)*z+Hh/2.f;}auto has=[&](const char*k){return only.find(k)!=std::string::npos;};
 if(has("gbuf")){P.mode=0;run(P,64,"gbuf");}
 if(has("sky"))for(int i=0;i<3;i++){P.mode=1;P.idx=i;run(P,spp,"sky"+std::to_string(i));}
 if(has("sun"))for(int i=0;i<9;i++){P.mode=2;P.idx=i;float a=3.14159265f*(.03f+.94f*i/8.f),az=-.33f*cosf(a)-.035f,el=.60f*powf(sinf(a),1.25f);P.a=norm(V(sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)));run(P,spp,"sun"+std::to_string(i));}
 if(has("lamp"))for(int i=0;i<3;i++){P.mode=3;P.idx=i;float a=i-1;V h(.68f+.08f*a,1.28f,.58f),t(.38f+.5f*a,.74f,.72f);P.a=h;P.b=norm(t-h);run(P,spp,"lamp"+std::to_string(i));}
 if(has("screen"))for(int i=0;i<3;i++){P.mode=4;P.idx=i;run(P,spp,"scr"+std::to_string(i));}
}
