#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal;using namespace raytracing;
struct Par{uint w,h,mode,idx,spp,frame;float f,cx,cy;float ex,ey,ez;float ax,ay,az;float bx,by,bz;uint pad;};
// modes: 0 buffers, 1 sky band, 2 bounced sun, 3 bounced lamp, 4 screen part
struct Rng{uint s;float n(){s=s*747796405u+2891336453u;uint w=((s>>((s>>28)+4))^s)*277803737u;w=(w>>22)^w;return float(w>>8)/16777216.0;}};
struct Hit{bool ok,fr;float t;float3 p,n,ng,c;uint m;};
struct Scene{primitive_acceleration_structure as;device const packed_float3*pos;device const packed_float3*nrm;device const packed_float3*col;device const uint*idx;device const uint*mat;};
static Hit trace(thread const Scene&S,float3 o,float3 d,float tmax){ray r(o,d,0.0004,tmax);intersector<triangle_data> I;I.assume_geometry_type(geometry_type::triangle);auto q=I.intersect(r,S.as);Hit h;h.ok=q.type!=intersection_type::none;if(!h.ok)return h;
 uint k=q.primitive_id;uint3 v(S.idx[k*3],S.idx[k*3+1],S.idx[k*3+2]);float2 b=q.triangle_barycentric_coord;float3 w(1-b.x-b.y,b.x,b.y);float3 a=S.pos[v.x],e=S.pos[v.y],g=S.pos[v.z];h.t=q.distance;h.p=o+d*h.t;h.ng=normalize(cross(e-a,g-a));if(dot(h.ng,d)>0)h.ng=-h.ng;
 h.n=normalize(float3(S.nrm[v.x])*w.x+float3(S.nrm[v.y])*w.y+float3(S.nrm[v.z])*w.z);h.fr=dot(h.n,d)<0;if(dot(h.n,h.ng)<0)h.n=-h.n;if(dot(h.n,d)>-.02)h.n=normalize(h.n-d*(dot(h.n,d)+.02));h.c=float3(S.col[v.x])*w.x+float3(S.col[v.y])*w.y+float3(S.col[v.z])*w.z;h.m=S.mat[k];return h;}
// The second layer (BEHIND=1): what the eye would see if the nearest thing were not there: the ray goes on through it to the first outer side that lies clearly further back
#ifdef BEHIND
static Hit peel(thread const Scene&S,float3 o,float3 d){Hit a=trace(S,o,d,40);if(!a.ok)return a;float t=a.t;for(int i=0;i<40;i++){Hit b=trace(S,o+d*(t+.0008),d,40);if(!b.ok)return b;t+=.0008+b.t;b.t=t;if(b.fr&&1/(a.t*-d.z)-1/(t*-d.z)>.022&&!(b.m==a.m&&t-a.t<.35))return b;}a.ok=false;return a;}
#else
static Hit peel(thread const Scene&S,float3 o,float3 d){return trace(S,o,d,40);}
#endif
static bool vis(thread const Scene&S,float3 o,float3 d,float tmax){ray r(o,d,0.0006,tmax);intersector<> I;I.assume_geometry_type(geometry_type::triangle);I.accept_any_intersection(true);return I.intersect(r,S.as).type==intersection_type::none;}
static float3 cosHemi(float3 n,thread Rng&g){float a=g.n()*6.2831853,z=g.n()*2-1,r=sqrt(max(0.0,1-z*z));return normalize(n+float3(r*cos(a),r*sin(a),z)*.9999);}
// sky bands: 0 low left, 1 low right, 2 high
static float band(uint i,float3 d){if(d.z>-.02)return 0;float el=d.y/length(d.xz);float low=exp(-max(el,0.)*max(el,0.)/.075);float dn=el<0?mix(1.,.30,smoothstep(0.,-.25,el)):1;float r=smoothstep(-.5,.5,d.x/-d.z*1.1);return i==0?low*dn*(1-r):i==1?low*dn*r:1-low;}
static float2 mats(uint m){switch(m){case 2:return float2(.75,.24);case 4:return float2(.8,.25);case 5:return float2(1,.10);case 7:return float2(1,.12);case 9:return float2(.6,.30);case 10:return float2(.6,.3);case 6:return float2(1,.25);case 13:return float2(.7,.32);case 15:return float2(.6,.3);case 14:return float2(.5,.3);case 11:return float2(.7,.28);default:return float2(0,1);}}
static float3 direct(constant Par&P,thread const Scene&S,thread Rng&g,float3 p,float3 n,bool first){float3 o=p;
 if(P.mode==1){float3 q(mix(-1.15,1.15,g.n()),mix(.80,2.30,g.n()),-.13);float3 d=q-o;float l=length(d);d/=l;float c=dot(n,d);if(c<=0||d.z>=0)return 0;float L=band(P.idx,d);if(L<=0||!vis(S,o,d,(l+.3)))return 0;return L*c*(-d.z)/(l*l)*(2.3*1.5)/M_PI_F;}
 if(P.mode==2){if(first)return 0;float3 s(P.ax,P.ay,P.az);float a=g.n()*6.283,r=.02*sqrt(g.n());float3 u=normalize(cross(s,float3(0,1,0))),v=cross(u,s);s=normalize(s+(u*cos(a)+v*sin(a))*r);float c=dot(n,s);if(c<=0||!vis(S,o,s,60))return 0;return c;}
 if(P.mode==3){float3 h(P.ax,P.ay,P.az),ax(P.bx,P.by,P.bz);h+=(float3(g.n(),g.n(),g.n())-.5)*.04;float3 d=h-o;float l=length(d);d/=l;float c=dot(n,d);if(c<=0)return 0;float pr=smoothstep(.45,.80,-dot(d,ax));float w=(first?0:pr)+.010;if(!vis(S,o,d,l-.01))return 0;return min(.30*w*c/(l*l),8.);}
 if(P.mode==4){float ya=.13;float2 q(mix(-.305,.305,g.n()),.177-.35*(P.idx+g.n())/3.);float3 r(q,.003);float3 t(cos(ya)*r.x+sin(ya)*r.z,r.y,-sin(ya)*r.x+cos(ya)*r.z);t+=float3(-.16,1.02,.40);float3 nn(sin(ya),0,cos(ya));float3 d=t-o;float l=length(d);d/=l;float c=dot(n,d),e=-dot(nn,d);if(c<=0||e<=0||!vis(S,o,d,l-.002))return 0;return min(c*e/(l*l)*(.61*.1167)/M_PI_F,8.);}
 return 0;}
static float emit(constant Par&P,Hit h,float3 d){if(P.mode==4&&h.m==5&&h.ng.z>0){float v=(1.197-h.p.y)/.35*3;return uint(clamp(v,0.,2.99))==P.idx?1:0;}return 0;}
kernel void render(uint2 id[[thread_position_in_grid]],constant Par&P[[buffer(0)]],primitive_acceleration_structure as[[buffer(1)]],device const packed_float3*pos[[buffer(2)]],device const packed_float3*nrm[[buffer(3)]],device const packed_float3*col[[buffer(4)]],device const uint*idx[[buffer(5)]],device const uint*mat[[buffer(6)]],device float4*A[[buffer(7)]],device float4*B[[buffer(8)]],device float4*C[[buffer(9)]]){
 if(id.x>=P.w||id.y>=P.h)return;uint k=id.y*P.w+id.x;Scene S{as,pos,nrm,col,idx,mat};Rng g{(k*1973u+P.frame*9277u+P.mode*26699u+P.idx*7919u)|1u};for(int i=0;i<3;i++)g.n();
 float3 eye(P.ex,P.ey,P.ez);auto dir=[&](float2 q){return normalize(float3((q.x-P.cx)/P.f,-(q.y-P.cy)/P.f,-1));};
 float2 c0=float2(id)+.5;Hit H=peel(S,eye,dir(c0));
 if(P.mode==0){if(!H.ok){A[k]=float4(0);B[k]=float4(0);C[k]=float4(0);return;}float3 a=0,n=0;float w=0;for(uint s=0;s<P.spp;s++){float3 d=dir(float2(id)+float2(g.n(),g.n()));Hit h=peel(S,eye,d);if(h.ok&&h.m==H.m&&fabs(h.t-H.t)<.03){a+=h.c;n+=h.n;w++;}}if(w<1){a=H.c;n=H.n;w=1;}A[k]=float4(a/w,H.m);B[k]=float4(normalize(n),0);C[k]=float4(eye.z-H.p.z,0,0,1);return;}
 if(!H.ok)return;
 float3 acc=0;for(uint s=0;s<P.spp;s++){float3 o=eye,d;Hit h;bool ok=false;for(int t=0;t<4&&!ok;t++){d=dir(float2(id)+float2(g.n(),g.n()));h=peel(S,eye,d);ok=h.ok&&h.m==H.m&&fabs(h.t-H.t)<.05;}if(!ok){h=H;d=dir(c0);}
  float3 thr=1,L=0;float3 c1=max(h.c,.05);
  for(int b=0;b<7;b++){float2 m=mats(h.m);float cv=max(dot(h.n,-d),.02);float F=m.x>0?m.x*(.04+.96*pow(1-cv,5.)*(1-m.y*.8)):0;float ps=m.x>0?clamp(F*2,.08,.8):0;bool first=b==0;
   if(g.n()<ps){thr*=F/ps;if(first)thr/=c1;float a=m.y*m.y;float u=g.n(),ph=g.n()*6.2831853;float ct=sqrt((1-u)/(1+(a*a-1)*u)),st=sqrt(max(0.,1-ct*ct));float3 t=normalize(cross(fabs(h.n.y)<.9?float3(0,1,0):float3(1,0,0),h.n)),bt=cross(h.n,t);float3 hv=t*(st*cos(ph))+bt*(st*sin(ph))+h.n*ct;float3 r=reflect(d,hv);if(dot(r,h.ng)<=0)break;o=h.p+h.ng*.0005;d=r;
     Hit q=trace(S,o,d,40);if(!q.ok){if(P.mode==1)L+=thr*band(P.idx,d);break;}L+=thr*emit(P,q,d);h=q;}
   else{thr*=(1-F)/(1-ps);if(!first)thr*=h.c;float3 n=h.n,ng=h.ng;float tr=h.m==8?.40:h.m==9?.35:0;if(tr>0){float pt=.45;if(g.n()<pt){n=-n;ng=-ng;thr*=tr/pt;}else thr*=(1-tr*.6)/(1-pt)*.8;}
     float3 p=h.p+ng*.0008;L+=thr*direct(P,S,g,p,n,first);o=p;d=cosHemi(n,g);if(dot(d,ng)<=0)break;Hit q=trace(S,o,d,40);if(!q.ok)break;h=q;}
   if(b>2){float r=clamp(max(thr.x,max(thr.y,thr.z)),.05,.95);if(g.n()>r)break;thr/=r;}}
  acc+=min(L,float3(6));}
 A[k]+=float4(acc,P.spp);}
