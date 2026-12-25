// Path tracer for the room, on Metal ray tracing. Usage: bake <out dir> [samples] [only: gbuf,sky,sun,lamp,screen]
#import <Metal/Metal.h>
#include "room.h"
#include <cstdio>
#include <string>
#include <cstring>
#include <fstream>
#include <sstream>
struct Par{uint32_t w,h,mode,idx,spp,frame;float f,cx,cy,ex,ey,ez,ax,ay,az,bx,by,bz;uint32_t pad;};
static const int LEFT=getenv("WIDE")?152:40,W=getenv("WIDE")?960:696,TOP=getenv("WIDE")?0:64,Hh=576+TOP; // WIDE=1: the same room with more at both sides, for a page that is all scene
static void save(std::string p,const void*d,size_t n){FILE*f=fopen(p.c_str(),"wb");fwrite(d,1,n,f);fclose(f);}
int main(int ac,char**av){@autoreleasepool{std::string out=av[1];int spp=ac>2?atoi(av[2]):512;std::string only=ac>3?av[3]:"gbuf,sky,sun,lamp,screen";
 Mesh M;build(M);printf("%zu triangles\n",M.idx.size()/3);
 id<MTLDevice> D=MTLCreateSystemDefaultDevice();id<MTLCommandQueue> Q=[D newCommandQueue];NSError*e=nil;std::string src(av[0]);src=src.substr(0,src.rfind('/')+1)+"trace.metal";std::ifstream fs(src);std::stringstream s;if(getenv("BEHIND"))s<<"#define BEHIND 1\n";s<<fs.rdbuf(); // BEHIND=1: the second layer, what lies behind the near things
 id<MTLLibrary> lib=[D newLibraryWithSource:[NSString stringWithUTF8String:s.str().c_str()] options:nil error:&e];if(!lib){printf("%s\n",e.description.UTF8String);return 1;}
 id<MTLComputePipelineState> ps=[D newComputePipelineStateWithFunction:[lib newFunctionWithName:@"render"] error:&e];if(!ps){printf("%s\n",e.description.UTF8String);return 1;}
 auto buf=[&](const void*p,size_t n){return [D newBufferWithBytes:p length:n options:MTLResourceStorageModeShared];};
 id<MTLBuffer> bp=buf(M.pos.data(),M.pos.size()*4),bn=buf(M.nrm.data(),M.nrm.size()*4),bc=buf(M.col.data(),M.col.size()*4),bi=buf(M.idx.data(),M.idx.size()*4),bm=buf(M.mat.data(),M.mat.size()*4);
 MTLAccelerationStructureTriangleGeometryDescriptor*g=[MTLAccelerationStructureTriangleGeometryDescriptor descriptor];g.vertexBuffer=bp;g.vertexStride=12;g.vertexFormat=MTLAttributeFormatFloat3;g.indexBuffer=bi;g.indexType=MTLIndexTypeUInt32;g.triangleCount=M.idx.size()/3;g.opaque=YES;
 MTLPrimitiveAccelerationStructureDescriptor*ad=[MTLPrimitiveAccelerationStructureDescriptor descriptor];ad.geometryDescriptors=@[g];MTLAccelerationStructureSizes z=[D accelerationStructureSizesWithDescriptor:ad];id<MTLAccelerationStructure> as=[D newAccelerationStructureWithSize:z.accelerationStructureSize];id<MTLBuffer> scr=[D newBufferWithLength:z.buildScratchBufferSize options:MTLResourceStorageModePrivate];
 {id<MTLCommandBuffer> c=[Q commandBuffer];id<MTLAccelerationStructureCommandEncoder> k=[c accelerationStructureCommandEncoder];[k buildAccelerationStructure:as descriptor:ad scratchBuffer:scr scratchBufferOffset:0];[k endEncoding];[c commit];[c waitUntilCompleted];}
 size_t n=(size_t)W*Hh*16;id<MTLBuffer> A=[D newBufferWithLength:n options:MTLResourceStorageModeShared],B=[D newBufferWithLength:n options:MTLResourceStorageModeShared],C=[D newBufferWithLength:n options:MTLResourceStorageModeShared];
 auto run=[&](Par P,int total,std::string name){memset(A.contents,0,n);int per=P.mode?8:64;double t0=CFAbsoluteTimeGetCurrent();for(int f=0;f<total;f+=per){@autoreleasepool{P.spp=per;P.frame=f+1;id<MTLCommandBuffer> c=[Q commandBuffer];id<MTLComputeCommandEncoder> k=[c computeCommandEncoder];[k setComputePipelineState:ps];[k setBytes:&P length:sizeof P atIndex:0];[k setAccelerationStructure:as atBufferIndex:1];[k setBuffer:bp offset:0 atIndex:2];[k setBuffer:bn offset:0 atIndex:3];[k setBuffer:bc offset:0 atIndex:4];[k setBuffer:bi offset:0 atIndex:5];[k setBuffer:bm offset:0 atIndex:6];[k setBuffer:A offset:0 atIndex:7];[k setBuffer:B offset:0 atIndex:8];[k setBuffer:C offset:0 atIndex:9];
    [k dispatchThreads:MTLSizeMake(W,Hh,1) threadsPerThreadgroup:MTLSizeMake(8,8,1)];[k endEncoding];[c commit];[c waitUntilCompleted];if(c.error)printf("gpu: %s\n",c.error.description.UTF8String);}}
   if(!P.mode){save(out+"/alb.f32",A.contents,n);save(out+"/nrm.f32",B.contents,n);save(out+"/dep.f32",C.contents,n);}else save(out+"/"+name+".f32",A.contents,n);printf("%s %.1fs\n",name.c_str(),CFAbsoluteTimeGetCurrent()-t0);fflush(stdout);};
 Par P{};P.w=W;P.h=Hh;P.f=460;P.cx=LEFT+328;P.cy=178+TOP;P.ex=.12f;P.ey=1.42f;P.ez=2.95f;if(getenv("ZOOM")){float z=atof(getenv("ZOOM")),u=atof(getenv("ZX")),v=atof(getenv("ZY"));P.f*=z;P.cx=(P.cx-u)*z+W/2.f;P.cy=(P.cy-v)*z+Hh/2.f;}auto has=[&](const char*k){return only.find(k)!=std::string::npos;};
 if(has("gbuf")){P.mode=0;run(P,256,"gbuf");}
 if(has("sky"))for(int i=0;i<3;i++){P.mode=1;P.idx=i;run(P,spp,"sky"+std::to_string(i));}
 // sun path: the same formula is in scene/desk.js (sunDir)
 if(has("sun"))for(int i=0;i<9;i++){P.mode=2;P.idx=i;float a=3.14159265f*(.03f+.94f*i/8.f),az=-.33f*cosf(a)-.035f,el=.60f*powf(sinf(a),1.25f);V d=norm(V(sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)));P.ax=d.x;P.ay=d.y;P.az=d.z;run(P,spp,"sun"+std::to_string(i));}
 if(has("lamp"))for(int i=0;i<3;i++){P.mode=3;P.idx=i;float a=i-1;V h(.68f+.08f*a,1.28f,.58f),t(.38f+.5f*a,.74f,.72f);V d=norm(t-h);P.ax=h.x;P.ay=h.y;P.az=h.z;P.bx=d.x;P.by=d.y;P.bz=d.z;run(P,spp,"lamp"+std::to_string(i));}
 if(has("screen"))for(int i=0;i<3;i++){P.mode=4;P.idx=i;run(P,spp,"scr"+std::to_string(i));}
}}
