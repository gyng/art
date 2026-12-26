// The shaders of the desk scene. All logical targets are stored top row first.
import {PLACE,PX3,PHOTO} from './look.js';
import {FLY,SHORE,SHIP,LION} from './skyline.js';import {SW as LW,ROWS,LS,LN,CRANES} from './port.js';import {ALLEY} from './street.js';
const f=v=>{const s=String(v);return s.includes('.')?s:s+'.'};
export const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
// SHADE: how light a point of a shadow map is. Direct3D (every browser on Windows) builds textureLod of a shadow map as an instruction that needs the slope of its place. A vertex shader has none, so the dust did not build there and
// the browser lost its whole GPU process; and in a loop it forces the compiler to unroll, which it gave up on, so the room ran without any optimisation. A slope of zero asks for the same point without that. Others keep textureLod
export const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
#ifdef D3D
#define SHADE(s,p) textureGrad(s,p,vec2(0),vec2(0))
#else
#define SHADE(s,p) textureLod(s,p,0.)
#endif
`;
export const COMMON=`
#define PI 3.14159265
const vec3 EYE=vec3(.12,1.42,2.95);
// where a curtain ends at its wall side; the usual room has nothing to show behind it, so there it goes on
#if GX>99
const float CLL=-1.5,CLR=1.54;
#else
const float CLL=-99.,CLR=99.;
#endif
const float F=460.,CX=328.,CY=178.;
uniform vec2 uCrop,uSize,uPar,uCSh,uPan;uniform float uT,uExp,uNight,uUp;uniform vec3 uSunD,uSunC;uniform vec2 uSunPx,uMoonPx;uniform float uNoon;
uniform int uView; // which town lies outside: 0 the bay, 1 the port, 2 the street
uniform mat4 uSunM,uLampM;uniform vec2 uSunE;uniform vec3 uLampP,uLampD,uLampC;uniform int uTaps;uniform float uSoft,uGlsOn;uniform sampler2D uGls;
uniform sampler2D uGeo;uniform sampler2DShadow uSunS,uLampS;uniform sampler2D uSunZ,uLampZ;
float hs(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13))*1274126177u;h^=h>>16;return float(h&0xffffffu)/16777216.;}
// fur at its edge: a wide soft glow, stronger towards the light and most with the light behind it. n, to the eye, to the light
float halo(vec3 n,vec3 V,vec3 L){float g=1.-max(dot(n,V),0.);return(1.2*pow(g,1.8)+1.4*pow(g,4.))*smoothstep(-.7,.45,dot(n,L))*(.60+.90*pow(max(-dot(V,L),0.),2.))*(1.-.5*uNoon);}
// the four corners at once, with the same numbers as four calls of hs: Direct3D builds the large programs in half the time
float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);uvec4 h=uvec4(ivec4(i.x,i.x+1,i.x,i.x+1))*374761393u+uvec4(ivec4(i.y,i.y,i.y+1,i.y+1))*668265263u;h=(h^(h>>13))*1274126177u;h^=h>>16;vec4 v=vec4(h&0xffffffu)/16777216.;v.xy=mix(v.xz,v.yw,f.x);return mix(v.x,v.y,f.y);}
float bay(ivec2 p){int x=p.x&7,y=p.y&7,v=0;for(int b=0;b<3;b++){int a=(x>>b)&1,c=(y>>b)&1;v|=((a^c)<<(5-2*b))|(c<<(4-2*b));}return (float(v)+.5)/64.;}
// the second layer: what lies behind the near things, along their edges. It stands under the first one in the same pictures
int gO=0;int idAt(ivec2 q){return int(texelFetch(uGeo,q+ivec2(GX,GH+GY+gO*3*GH),0).b*255./16.+.5);}
float invZ(ivec2 q){vec2 d=texelFetch(uGeo,q+ivec2(GX,2*GH+GY+gO*3*GH),0).rg;return .22+.62*(d.r*65280.+d.g*255.)/65535.;}
vec3 posAt(vec2 q,float iz){float z=1./iz;return EYE+vec3((q.x+.5-CX)/F*z,-(q.y+.5-CY)/F*z,-z);}
// The curtains hang in the plane z = .095. uCur, uCurV: their leading edges, as a curve from the rail to the hem. A direct beam does not get through the cloth: its light comes out soft (SCENE, cloth)
uniform vec4 uCur;uniform vec2 uCurV;vec2 clEd(float y){float v=clamp(1.-(y-.45)/1.97,0.,1.);return uCur.xy+uCur.zw*v+uCurV*v*v;}
float curtain(vec3 P,vec3 L){if(P.z<.11||L.z>-.01)return 1.;vec3 q=P+L*((P.z-.095)/-L.z);if(q.y<.45||q.y>2.42)return 1.;vec2 e=clEd(q.y);return 1.-.93*max(smoothstep(e.x+.005,e.x-.005,q.x),smoothstep(e.y-.005,e.y+.005,q.x));}
float sunVis(vec3 P,float ang){vec3 s=(uSunM*vec4(P,1)).xyz;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 0.;
 float R=.021,zb=0.,n=0.;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.),a=float(i)*2.39996+ang;float z=textureLod(uSunZ,s.xy+vec2(cos(a),sin(a))*r*R*1.3/uSunE,0.).r;if(z<s.z-.00064){zb+=z;n++;}}
 if(n<.5)return 1.;float d=(s.z-zb/n)*17.;float w=clamp(d*.022*uSoft,.0016,.034*uSoft),v=0.;for(int i=0;i<uTaps;i++){float r=sqrt((float(i)+.5)/float(uTaps)),a=float(i)*2.39996+ang;v+=SHADE(uSunS,vec3(s.xy+vec2(cos(a),sin(a))*r*w/uSunE,s.z-.00053));}return v/float(uTaps);}
float lampPro(vec3 P){vec3 d=P-uLampP;float l2=dot(d,d);return .30*smoothstep(.45,.80,dot(d,uLampD)/sqrt(l2))/max(l2,.003);}
float lampVis(vec3 P,float ang){vec4 c=uLampM*vec4(P,1);if(c.w<=0.)return 0.;vec3 s=c.xyz/c.w*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 0.;
 float L=c.w,zb=0.,n=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),a=float(i)*2.39996+ang;float z=textureLod(uLampZ,s.xy+vec2(cos(a),sin(a))*r*.022,0.).r;float zl=(2.*1.5*.04)/(1.54-(z*2.-1.)*1.46);if(zl<L-.012){zb+=zl;n++;}}
 if(n<.5)return 1.;zb/=n;float w=clamp(.022*(L-zb)/zb/L*.55,.002,.05),v=0.;float bz=(1.54-.12/(L-.007))/1.46*.5+.5;for(int i=0;i<uTaps;i++){float r=sqrt((float(i)+.5)/float(uTaps)),a=float(i)*2.39996+ang;v+=SHADE(uLampS,vec3(s.xy+vec2(cos(a),sin(a))*r*w,bz));}return v/float(uTaps);}
// every drop on the pane takes light out of the beam and gathers it beside its shadow
float glassSun(vec3 P){if(uGlsOn<.5||uSunD.z>-.01)return 1.;vec3 w=P+uSunD*((P.z+.13)/-uSunD.z);float k=F/(EYE.z+.13);vec2 u=(vec2(CX+(w.x-EYE.x)*k,CY-(w.y-EYE.y)*k)-vec2(138.,50.))/vec2(344.,216.);if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return 1.;float l=clamp((P.z+.13)*1.1,.6,1.8);return 1.-.62*textureLod(uGls,u,l).b+.42*textureLod(uGls,u,l+1.7).b;}
// The glass of kopi stands at MG. What a ray towards the light keeps after it went through glass, coffee and the spoon; the round body gathers it to a warm line behind the glass
const vec3 MG=vec3(${f(PLACE.mug[0])},.74,${f(PLACE.mug[1])});const float MH=.109,ML=.0927,MB=.0112,M0=.0352,M1=.0088;uniform vec3 uSpA,uSpB;uniform float uMk;
float mR(float y){return M0+M1*y/MH;}
// The handle, in the plane through its middle: a slim D that leans. x away from the wall, y up. Gives the way to its middle line, and the side: outside is above 0
const vec2 HD[9]=vec2[9](vec2(-.002,.0815),vec2(.011,.0830),vec2(.0215,.0800),vec2(.0285,.0720),vec2(.0305,.0590),vec2(.0275,.0440),vec2(.0205,.0300),vec2(.0100,.0190),vec2(-.002,.0145));
vec2 ear(vec2 p){vec2 r=vec2(1.);for(int i=0;i<8;i++){vec2 b=HD[i+1]-HD[i],w=p-HD[i];w-=b*clamp(dot(w,b)/dot(b,b),0.,1.);float l=length(w);if(l<r.x)r=vec2(l,b.x*w.y-b.y*w.x);}return r;}
vec3 mugT(vec3 P,vec3 L){vec3 w=P-MG;if(dot(w.xz,w.xz)>.45||w.y>.2)return vec3(1.);float hl=length(L.xz);vec2 h=L.xz/max(hl,1e-4);float a=-dot(w.xz,h),s=(w.x*h.y-w.z*h.x);if(a<-.02)return vec3(1.);float y=w.y+a*L.y/max(hl,.05),r=mR(clamp(y,0.,MH));vec3 T=vec3(1.);
 float in_=smoothstep(r+.0025,r-.0025,abs(s))*smoothstep(MH+.004+.05*a,MH-.004-.03*a,y);if(in_>0.){float u=s/r,e=exp(-u*u/(.05+.05*a));vec3 k=mix(vec3(.42,.17,.05),vec3(.50,.30,.16),uMk*.8)*(.22+3.8*e*exp(-a*1.6));vec3 c=vec3(.62+1.5*e);float cof=smoothstep(MB-.004,MB+.004,y)*smoothstep(ML+.004,ML-.004,y);T=mix(vec3(1.),mix(c,k,cof),in_);T*=1.-.45*in_*smoothstep(.72,.95,abs(u));}
 {vec3 A=uSpA,b=uSpB-uSpA,q=w-A;float bb=dot(b,b),bl=dot(b,L),qb=dot(q,b),ql=dot(q,L),D=max(bb-bl*bl,1e-6);float t=clamp((qb-bl*ql)/D,0.,1.),k=t*bl-ql;if(k>0.){float d=length(q+L*k-b*t);T*=1.-.62*smoothstep(.0052+.010*k,.0015,d)*smoothstep(.45,.55,t);}}
 if(abs(L.z)>.02){float t=-w.z/L.z;if(t>0.){vec2 e=vec2(-(w.x+L.x*t)-mR(w.y+L.y*t),w.y+L.y*t);if(e.x>-.003&&e.x<.045&&e.y>0.&&e.y<.1)T*=1.-.34*smoothstep(.0062+.02*t,.0025,ear(e).x);}}
 return T;}
// the newspaper: middle, half size and turn on the desk
const vec3 NC=vec3(${f(PLACE.news[0])},.7415,${f(PLACE.news[1])});const vec2 NH=vec2(.165,.108);const float NA=${f(PLACE.news[2])};vec2 nLoc(vec2 p){p-=NC.xz;float c=cos(NA),s=sin(NA);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}
// a soft sheen on the coat. The hairs lie back along the body and down; the sheen runs in short streaks along them and shifts a little with each breath
uniform vec4 uCat;float sheen(vec3 n,vec3 V,vec3 L,vec3 P){vec3 t=normalize(P.x<.40?vec3(.3,.8,-.3):vec3(.85,-.55,.1));t=normalize(t-n*dot(t,n));float a=dot(t,normalize(L+V))+(vn(vec2(P.x*60.+P.y*36.,P.y*150.-P.x*70.))-.5)*.5-uCat.x*2.2;return pow(max(1.-a*a,0.),14.)*smoothstep(.0,.5,dot(n,L))*.34*smoothstep(.76,.84,P.y);}
vec3 nWor(vec3 l){float c=cos(NA),s=sin(NA);return NC+vec3(c*l.x-s*l.z,l.y,s*l.x+c*l.z);}
const vec2 KB=vec2(${f(PLACE.kb[0])},${f(PLACE.kb[1])});
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 itm(vec3 y){y=min(y,.985);vec3 a=2.51-2.43*y,b=.03-.59*y,c=-.14*y;return (-b+sqrt(b*b-4.*a*c))/(2.*a);}
vec3 ramp(float s){vec3 k[7]=vec3[7](vec3(11,10,20),vec3(31,23,62),vec3(76,48,130),vec3(158,70,140),vec3(234,104,84),vec3(251,164,92),vec3(255,236,190));s=clamp(s,0.,5.999);int i=int(s);return mix(k[i],k[i+1],s-float(i))/255.;}
float heat(vec2 q){float ds=length(q-uSunPx)/1.5,hz=(q.y-30.)/(CY-30.);return .55+(1.-uNight)*.95*smoothstep(.55,1.,hz)+hz*.75+uUp*1.15*(.55+.45*hz)+3.0*exp(-ds/58.)*smoothstep(-.09,.03,uSunD.y*(1.-2.*uNight)+.02*uNight)+0.*ds;}
// the clear sky, linear. Near noon it leaves the evening ramp and turns to a pale cool blue
vec3 skyC(vec2 q){float hz=clamp((q.y-30.)/(CY-30.),0.,1.);vec3 c=toLin(ramp(heat(q)));return mix(c,toLin(mix(vec3(.33,.47,.72),vec3(.74,.82,.92),pow(hz,1.3))),uNoon*.92);}
// shadows of the clouds on the town and the water: how much light is left. uCS: drift, strength
uniform vec2 uCS;float cloudShade(vec2 q){return uCS.y<.01?1.:1.-uCS.y*smoothstep(.40,.66,vn(vec2(q.x*.011+uCS.x*.055,(q.y-178.)*.045+3.))*.7+vn(vec2(q.x*.031+uCS.x*.12,(q.y-178.)*.09))*.3);}
// snow. uSnow: how much falls, how deep it lies. snowAir: the light inside the falling snow, which is the sky mixed evenly; at night a low cloud of snow gives the town its own light back. snowLie: fresh snow, by how much sky it sees
uniform vec2 uSnow;
vec3 snowAir(){return mix(toLin(mix(vec3(.315,.30,.39),vec3(.415,.465,.545),smoothstep(.02,.40,uSunD.y))),toLin(vec3(.22,.185,.27)),uNight);}
vec3 snowLie(float open){return mix(mix(toLin(vec3(.45,.51,.62)),toLin(vec3(.84,.87,.92)),open)*mix(.62,1.,smoothstep(.0,.35,uSunD.y)),mix(toLin(vec3(.17,.175,.27)),toLin(vec3(.37,.38,.49)),open),uNight)+uSunC*.10*open*(1.-uSnow.x);}
#define HZ vec2 hp=vec2(float(q.x),CY-3.);vec3 hz=mix(toLin(ramp(heat(hp)+.1)),skyC(hp)*.92,uNoon);hz=mix(hz,toLin(mix(vec3(.38,.43,.51),vec3(.27,.23,.36),uNight))*mix(1.,.4,uNight),min(uStorm*1.5,.85));hz=mix(hz,snowAir(),uSnow.x*.85);
`;
// The town as a picture of three layers, one under the other: colour, and in alpha what it is. One layer a frame, so it follows the light without a cost that one sees
export const LAND=HEAD+COMMON+`uniform sampler2D uCity,uPz,uLie;uniform float uWT,uStorm,uWet;uniform vec4 uFx,uEs[8];uniform vec2 uShipB;uniform float uSteel;uniform vec3 uHum;out vec4 o;
// The shadows of the port. at: along the quay, across it, up, in metres; L: the way to the sun in the same axes. First the yard, the ship and the sheds, step by step over their map of heights; then the cranes, as shapes that the light crosses
const float CR[${CRANES.length}]=float[${CRANES.length}](${CRANES.map(v=>v.toFixed(1))});
#ifdef PORTS
float shade(vec3 p,vec3 L){float t=2.;for(int i=0;i<30;i++){vec3 a=p+L*t;if(a.y>34.5)break;ivec2 c=ivec2((a.xz-vec2(${LS}.,${LN}.))/1.5);if(c.x<0||c.y<0||c.x>=${LW}||c.y>=${ROWS})break;if(texelFetch(uLie,c,0).r*60.>a.y+.4)return 0.;t+=max(1.5,t*.085);}
 float v=1.;if(abs(L.x)>.02)for(int i=0;i<${CRANES.length};i++){float s=abs(CR[i]);for(int k=-1;k<2;k++){float d=(s+float(k)*8.5-p.x)/L.x;if(d<1.5)continue;vec3 a=p+L*d;ivec2 c=ivec2(floor(vec2(a.z+60.,a.y)));if(c.x<0||c.x>127||c.y<0||c.y>111)continue;vec3 m=texelFetch(uLie,ivec2(c.x,c.y+${ROWS}),0).rgb;if((k!=0?m.r:CR[i]>0.?m.g:m.b)>.5)v=min(v,k!=0?.04:.10);}}
 return v;}
#endif
vec3 hue(float g){int i=int(g*8.);return i==0?vec3(.80,.30,.24):i==1?vec3(.86,.62,.26):i==2?vec3(.30,.52,.62):i==3?vec3(.78,.74,.72):i==4?vec3(.62,.32,.52):vec3(.36,.56,.38);}
// the paints of the street, from code 64 (ST in street.js)
const vec3 STREET[30]=vec3[30](vec3(.80,.40,.26),vec3(.62,.27,.20),vec3(.98,.96,.92),vec3(.40,.39,.45),vec3(.74,.70,.66),vec3(.17,.12,.17),vec3(.13,.13,.17),vec3(.34,.56,.24),vec3(.97,.87,.70),vec3(.95,.50,.72),vec3(.70,.90,.66),vec3(.56,.62,.72),vec3(.97,.62,.44),vec3(.40,.70,.94),vec3(.78,.70,.94),vec3(1.,.82,.40),
 vec3(.86,.60,.16),vec3(.62,.88,.98),vec3(.18,.40,.82),vec3(.18,.48,.36),vec3(.58,.18,.16),vec3(.93,.96,.98),vec3(.20,.22,.32),vec3(.98,.80,.24),vec3(.13,.38,.22),vec3(.86,.18,.13),vec3(.74,.50,.38),vec3(.16,.34,.76),vec3(.22,.18,.24),vec3(1.,.86,.58));
// the paints of the two blocks, from code 20: park, white, cream, blue, mint, brick, tile, awning, panel
// the paints of the port, from code 32 (PT in port.js)
const vec3 PORT[16]=vec3[16](vec3(.66,.63,.61),vec3(.27,.25,.32),vec3(.13,.29,.70),vec3(.24,.52,.20),vec3(.96,.76,.24),vec3(.98,.97,.95),vec3(.62,.16,.38),vec3(.48,.20,.17),vec3(.72,.27,.19),vec3(.22,.40,.72),vec3(.18,.55,.45),vec3(.92,.53,.18),vec3(.82,.82,.80),vec3(.16,.21,.45),vec3(.78,.28,.52),vec3(1.));
const vec3 PAINT[9]=vec3[9](vec3(.34,.50,.30),vec3(1.),vec3(1.,.87,.62),vec3(.36,.52,.98),vec3(.44,.95,.74),vec3(.90,.24,.18),vec3(.74,.38,.28),vec3(.92,.24,.22),vec3(.40,.36,.46));
void main(){ivec2 p=ivec2(gl_FragCoord.xy);int l=p.y/176;ivec2 q=ivec2(p.x-32,p.y-l*176+118);vec4 k=texelFetch(uCity,p,0);int f=int(k.r*255.+.5);if(f==0){o=vec4(0);return;}float hy=float(q.y)-CY;if(l==0&&q.y>232)hy-=60.;HZ
 if(f==13){o=vec4(itm(toLin(mix(vec3(.30,.36,.50),vec3(.52,.54,.68),uNight))),13.);return;}
 float haze=l==0?.05:l==1?.10:.06;haze+=clamp((hy+30.)/110.,0.,1.)*(l==0?.30:l==1?.16:.08)+(f==10||f==15?.10:0.);
 vec3 b=(1.+uNoon*1.1)*toLin(l==0?vec3(.235,.13,.31):l==1?vec3(.18,.105,.25):vec3(.135,.085,.19));float side=sign(uSunPx.x-float(q.x)),dry=1.-uStorm;
 if(f==2)b=side>0.&&(q.y+q.x/5)%4!=0&&hs(ivec2(q.x/3,q.y/4))>.22?mix(b,toLin(mix(vec3(.80,.46,.38),vec3(.93,.90,.86),uNoon)),.34*(1.-uNight)*dry*smoothstep(.0,.10,uSunD.y)):b*.72;if(f==1)b*=side<0.?1.18:1.;if(f==3){b*=1.7;if(uWet>.01)b+=uWet*(hz*.22*(1.-uNight)+vec3(.9,.46,.2)*.10*uNight*smoothstep(.5,.8,vn(vec2(float(q.x)*.23,float(l)))));}
 float nk=.42;if(f==7){b=toLin(vec3(.17,.105,.20));nk=.24;}if(f==9){b=toLin(hue(k.g)*.95);nk=.24;}if(f==12)b*=1.35;
 if(f>=20&&f<29){vec3 wall=toLin(mix(mix(vec3(.60,.42,.46),vec3(.40,.34,.44),uNight),vec3(.90,.89,.87),uNoon));b=wall*(f==21||f==23||f==24?mix(vec3(1.),vec3(.72,.92,1.30),uNight):f>21?mix(vec3(1.),vec3(1.12,.94,.74),uNight):vec3(1.))*pow(PAINT[f-20],vec3(1.6))*(f==20?.55+.9*k.g:.55+.50*k.g);nk=f==20?.30:.26;if(f==20)b*=mix(1.,.62,uNoon);if(f==20&&l==2){b=toLin(mix(vec3(.10,.21,.16),vec3(.50,.63,.27),k.g))*mix(mix(vec3(.80,.62,.42),vec3(1.12),uNoon),vec3(1.),uNight);nk=.16;}}
 // the port: each side of a thing has its own light from the sun, and the masts light the yard at night
 int B=int(k.b*255.+.5);float fl=0.,gl=0.;
#ifdef PORTS
 if(f>=32&&f<48){int s=B&3;fl=float(B>>2)/63.;vec3 N=s==0?vec3(0,1,0):s==1?vec3(-.839,0,.545):s==2?vec3(.545,0,.839):normalize(vec3(-.25,.5,.8));vec3 P=pow(PORT[f-32],vec3(2.1))*(.42+1.45*k.g)*mix(1.,.66,uNoon*dry);
  float mo=smoothstep(.55,.95,uNight),up_=(1.-uNight+mo)*dry*(1.-.85*uSnow.x)*smoothstep(-.02,.10,uSunD.y),low_=max(1.-smoothstep(.25,.75,uSunD.y),mo),dl=max(dot(N,uSunD),0.),vis=1.;
  // a low sun stands before us: it grazes the roofs and the ground, makes a path of light on them and glows along the steel
  float sh_=0.;if(up_>.01&&l==1){float Z=1./max(texelFetch(uPz,ivec2(p.x,p.y-176),0).r,1e-5);vec2 w=vec2((float(q.x)+.5-328.)*Z/460.-60.,Z-410.);vec3 at=vec3(dot(w,vec2(-.545,.839)),38.-(float(q.y)+.5-178.)*Z/460.,dot(w,vec2(.839,.545))),L=vec3(dot(uSunD.xz,vec2(-.545,-.839)),uSunD.y,dot(uSunD.xz,vec2(.839,-.545)));
   vis=shade(at+(s==0?vec3(0,.3,0):s==1?vec3(0,0,-.8):s==2?vec3(-.8,0,0):vec3(0,1.,0)),L);float dx=(float(q.x)-mix(uSunPx.x,uMoonPx.x,step(.5,uNight)))/95.;sh_=s==0?exp(-dx*dx)*.75+.25:s==3?.06+.34*exp(-dx*dx*4.):0.;}
  if(s==0)dl=mix(dl,sqrt(dl)*.95+sh_*.60,low_);else if(s==3)dl=mix(dl,sh_,low_);dl*=vis*up_;vec3 am=(s==0?1.:s==1?.62:.72)*mix(toLin(vec3(.52,.38,.46)),toLin(vec3(.70,.72,.77)),uNoon);am*=1.-(s==0?.52:s==3?.62:.34)*low_*(1.-mo)*(1.-uNight)*dry*(1.-uSnow.x);b=P*(am+dl*mix(mix(vec3(1.55,.70,.30),vec3(.80,.74,.62),uNoon)*mix(vec3(1.40,.66,.36),vec3(1.),smoothstep(.17,.34,uSunD.y)),vec3(1.5,2.3,4.2)*(1.-.6*uWet),mo));nk=.16;haze=.01+.26*k.a;
  if(f==32&&uWet>.01)b=mix(b,b*.5+hz*.30*(1.-uNight),.7*uWet);}
#endif
 // the street. The sun of the picture stands behind these houses, and then only their roofs and the road catch it. When it is high or out of the picture to one side, it falls along the fronts: the eaves and the pillars throw their shadows by its height and its side
#ifdef STREETS
 if(f>=64){int i=f-64;gl=k.a;float ry=float(B>>4)*.25,rx=float(B&15)*.25,mo=smoothstep(.55,.95,uNight),up_=(1.-uNight+mo)*dry*(1.-.85*uSnow.x)*smoothstep(-.02,.10,uSunD.y),lz=max(abs(uSunD.z),.30),fr=max(smoothstep(.45,1.1,abs(uSunD.x)/max(-uSunD.z,.05)),smoothstep(.42,.62,uSunD.y)),low_=1.-smoothstep(.17,.45,uSunD.y);
  vec3 P=pow(STREET[i],vec3(i>7&&i<16?2.9:2.1))*(.40+1.15*k.g)*mix(1.,.86,uNoon*dry)*mix(vec3(1.),vec3(.62,.86,1.55),uNight),am=mix(toLin(vec3(.54,.40,.50)),toLin(vec3(.70,.72,.78)),uNoon)*.92;float dl=0.;
  if(i<2){dl=max(.87*uSunD.y+.5*lz*fr,0.);dl=mix(dl,.30+.55*exp(-pow((float(q.x)-mix(uSunPx.x,uMoonPx.x,step(.5,uNight)))/110.,2.)),low_*(1.-fr));}
  else if(i==3||i==4||i==23){dl=uSunD.y*smoothstep(-1.5,1.5,uSunD.y/lz*(float(q.y)-232.)-9.*(1.-fr));
   // a low sun shines through the alleys and lies on the road in long bright strips, and a little of it grazes the rest
   float x=mod(float(q.x)+max(float(q.y)-234.,0.)*4.3*uSunD.x/lz-${f(ALLEY[0]+1)},${f(ALLEY[2])});dl=mix(dl,.14+2.3*smoothstep(0.,3.,x)*smoothstep(${f(ALLEY[1]+3)},${f(ALLEY[1])},x),low_*(1.-fr));}
  else{float v=ry>3.6?1.:smoothstep(-.12,.12,ry-uSunD.y/lz);if(uSunD.x<0.&&rx<3.6)v*=smoothstep(-.12,.12,rx+uSunD.x/lz);dl=v*fr*(.35+.65*lz);
   // and it runs along the fronts: whatever stands out catches it, more on the side of the sun
   float e=smoothstep(.60,.84,k.g);dl=max(dl,low_*(1.-fr)*(1.-uNight*.6)*(.16+.80*e)*(.35+.65*exp(-abs(float(q.x)-uSunPx.x)/130.)));am*=mix(.58,1.,smoothstep(0.,1.6,ry));}
  b=P*(am+dl*up_*mix(mix(vec3(1.60,.80,.40),vec3(.86,.78,.64),uNoon),vec3(1.2,1.9,3.4),mo));if(i==22||i==28)b=mix(b,hz*vec3(.55,.62,.75),i==22?.38*(1.-uNight):.0);nk=.17;haze=.02;
  if((i==3||i==4)&&uWet>.01)b=mix(b,b*.40+hz*.24*(1.-uNight),.8*uWet);}
#endif
 if(f==15){b=toLin(k.g<.45?vec3(.28,.50,.24):k.g<.72?vec3(.50,.62,.28):vec3(.66,.30,.62))*(.9+.5*uNoon);}
 if(f==16)b=k.g>.7?toLin(vec3(.44,.17,.17)):b*(.8+.5*k.g);if(f==17)b=toLin(hue(k.g)*.80)*(.7+.6*uNoon);if(f==18)b=toLin(mix(vec3(.62,.48,.52),vec3(.90,.90,.90),uNoon))*(k.g>.8?.25:1.-.5*k.g);if(f>=14&&f<=18&&f!=15)nk=.10;
 // the hotel. 29: the glass face, with the sky in it and a line for each floor; 30: the ends of the slabs, one of them turned to the sun; 31: the deck, light above and dark in its belly
 float lowS=smoothstep(-.03,.05,uSunD.y)*(1.-smoothstep(.22,.55,uSunD.y))*dry*(1.-uNight);
 if(f==29){vec3 gl=mix(toLin(vec3(.20,.18,.33)),hz*vec3(.62,.72,.92),.50);b=gl*mix(.66,.46,lowS)*(q.y%3==0?.62:1.)*(k.g<.3?1.12:k.g<.7?1.:.84)*mix(1.,side>0.?1.10:.86,lowS);nk=.30;}
 if(f==30){vec3 c=toLin(mix(vec3(.62,.50,.56),vec3(.80,.80,.84),uNoon));b=c*(k.g<.5?mix(.40,1.30,uNoon):mix(.80,.55,uNoon))*(side<0.?mix(1.,1.45,lowS):mix(1.,.62,lowS));if(side<0.)b*=mix(vec3(1.),vec3(1.25,.92,.72),lowS);nk=mix(.22,.07,uNoon);}
 if(f==31){b=toLin(mix(vec3(.62,.48,.55),vec3(.88,.87,.88),uNoon))*(.16+.84*k.g);nk=.26;}
 // under the trees of the estate: a shadow on the grass that runs away from the sun, and less sky on the wall behind a crown
 if(l==2&&q.y>228){float s=0.,g=step(251.,float(q.y));for(int i=0;i<8;i++){vec4 e=uEs[i];vec2 c=vec2(q);if(g>0.){float k=e.w*.75/max(uSunD.y,.30);c-=e.xy+vec2(clamp(-uSunD.x*k,-26.,26.),clamp(-uSunD.z*k*.10,-1.,4.));s=max(s,smoothstep(1.15,.75,length(c/vec2(e.z,2.6)))*(.55+.45*step(.30,hs(q))));}else s=max(s,.42*smoothstep(1.25,.8,length((c-e.xy+vec2(0,e.w*.72))/vec2(e.z*1.08,e.w*.42))));}b*=1.-s*mix(.62,.40,uNight);}
 b*=mix(1.,nk,uNight)*cloudShade(vec2(q));b*=1.-.35*uStorm;b=mix(b,vec3(dot(b,vec3(.35,.5,.15)))*vec3(.86,1.,1.22),min(uStorm*1.6,f>20?.45:.8)*(1.-uNight));
 if(fl>0.)b+=uNight*(1.-.35*uStorm)*pow(PORT[f-32],vec3(1.5))*(.55+.9*k.g)*vec3(1.,.70,.40)*fl*(uWet>.05&&f<34?1.15:.95);
#ifdef STREETS
 if(f>=64)b+=max(uNight,uStorm*.7)*gl*pow(STREET[f-64],vec3(1.4))*(.35+.9*k.g)*vec3(1.45,.80,.34);
#endif
 if(uView<1&&f==7)b+=uNight*(k.g<.75?vec3(.030,.052,.070):vec3(.085,.050,.022));
 if(f==10){float t=.5+.5*sin(uT*.55+k.g*6.-hy*.09),u=.5+.5*sin(uT*.37+k.g*9.+float(q.x)*.12);b=mix(toLin(mix(vec3(.72,.42,.56),vec3(.60,.38,.62),uNoon)),mix(mix(vec3(.34,.10,.72),vec3(.85,.14,.52),t),vec3(.12,.34,.90),u*u*.8)*.85,uNight);b*=1.+uSteel*(.6+.8*step(.5,fract(uT*1.3+k.g*3.)));}
 if(f==15)b+=uNight*vec3(.42,.12,.48)*(.35+.65*smoothstep(196.,182.,float(q.y)))*(.5+.6*k.g);
 vec3 v=mix(b,hz,haze*(f==10?1.-uNight*.8:mix(1.,.55,uNight)));
#ifdef STREETS
 // Shafts. The sun stands low behind the houses, and its light comes to us through the alleys. All its rays run away from the point where it stands, so the way from there to this point shows through which alley they came and how high over the ground;
 // the crowns at the far end cut them into beams that drift a little, and since the sun is a disc, the edges of a beam get softer the further it goes. Behind a house wall there is none.
 // One sees a beam only by what floats in it. uHum: the water in the air, the mist low over a warm wet road, the dust. The more there is the brighter the beam, up to a limit; it hangs in slow swathes; and drops and dust throw most of the light on forwards, so it is strongest towards the sun
 if(l==1&&dry>.01&&uSnow.x<.9){float mo=smoothstep(.55,.95,uNight),ray=0.;vec2 S=mix(uSunPx,uMoonPx,step(.5,uNight)),D=vec2(q)-S;float w=(1.-uNight+mo*.35)*dry*(1.-uSnow.x)*smoothstep(-.02,.06,uSunD.y)*(1.-smoothstep(.30,.55,uSunD.y));
  if(w>.01){for(int i=-3;i<3;i++){float g=${f(ALLEY[0]+1+ALLEY[1]/2)}+float(i)*${f(ALLEY[2])},t=(g-S.x)/(abs(D.x)<.5?.5:D.x);if(t<=0.||t>=1.)continue;float y=S.y+D.y*t,far=abs(float(q.x)-g),e=.12+far*.0020,k_=D.y/max(abs(D.x),1.)*mix(24.,12.,smoothstep(.10,.28,uSunD.y))*(uNight>.5?.6:1.)+float(i)*7.,
     // broad beams of unlike strength between the crowns, and in them the thin shadows of single branches, which are gone after a short way
     n=vn(vec2(k_*.55+uT*.02,uT*.05)),thin=mix(smoothstep(.30-e,.30+e,vn(vec2(k_*1.9+uT*.07,uT*.13+9.))),.8,smoothstep(20.,120.,far));
    ray+=smoothstep(122.,134.,y)*smoothstep(214.,196.,y)*smoothstep(.34-e,.54+e,n)*(.45+.75*vn(vec2(k_*.23+40.,3.)))*(.35+.65*thin)*1.25*exp(-far/mix(150.,90.,min(uHum.x,1.)))*smoothstep(0.,5.,far);}
   ray=min(ray,.75);if(ray>.01){float hv=float(q.y),x=float(q.x),swathe=.45+1.1*vn(vec2(x*.022-uT*.10,hv*.045+uT*.02)),low=exp(-max(234.-hv,0.)/15.)*(.3+1.4*vn(vec2(x*.05-uT*.16,hv*.12-uT*.05))),den=uHum.x*swathe+uHum.y*low;
    float c=1./sqrt(1.+dot(D,D)/211600.),hg=min(pow(1.56-1.5*c,-1.5)*.0225,1.);vec3 L_=mix(mix(vec3(1.10,.56,.26),vec3(.62,.56,.44),uNoon),vec3(.10,.17,.34),mo);
    v+=w*ray*(1.-exp(-den*1.5))*L_*mix(1.0,.58,smoothstep(.10,.28,uSunD.y))*(.55+.75*hg)*(uSunPx.x<328.?.6:1.);
    // the dust: single specks that sink and drift, and shine only while they are in the light
    ivec2 m=q-ivec2(floor(uT*1.1),floor(uT*.45)),k_=ivec2(floor(vec2(m)/11.));float h=hs(k_);if(h<uHum.z){ivec2 at=k_*11+ivec2(vec2(hs(k_+31),hs(k_+77))*11.);if(m==at)v+=w*min(ray*1.6,1.)*L_*.60*(.5+.5*sin(uT*(1.+h*9.)+h*60.));}}}}
#endif
 if(f==4){float s=k.g;float nt=clamp(uNight*1.5-s*.5,0.,1.);float on=step(1.-.46*max(nt,uStorm*.5),fract(s*7.13+floor(uWT*.05+s*9.)*.37));bool hand=k.b>.25;if(hand)on=k.b<.75?1.:0.;if(uFx.y>=0.&&float(q.x)>640.-uFx.y*560.+s*70.)on=1.;vec3 wc=s<.62?vec3(1.,.55,.20):s<.86?vec3(1.,.78,.46):vec3(.42,.66,.95);v=mix(l==2?v*.7:v*.80,wc*(l==0?.40:l==1?.52:.72),on*(hand?max(uNight,.75):max(max(uNight,uStorm*.5),uFx.y>=0.?.5:0.)));if(uNight<.5&&uStorm<.2&&fract(s*31.7)>.90)v=mix(v,hz*1.5+vec3(.12,.05,.02),.6);}
 if(f==29){float t=floor(k.b*12.8+.5),h=hs(ivec2(q.x+int(t)*7,q.y/3)),dim=.45+.55*hs(ivec2(q.x/5,q.y/9));if(q.y%3!=0&&h<.36*dim+.03)v=mix(v,mix(vec3(1.,.62,.28),vec3(1.,.82,.52),hs(ivec2(q.y/3,q.x/2)))*(.16+.60*h),clamp(uNight*1.4-h*.8,0.,1.));
  float gu=fract(uSunPx.x*.011+t*.31),gv=smoothstep(.13,.0,abs(k.g-gu-(float(q.y)-170.)*.006));gv*=smoothstep(26.,8.,abs(float(q.y)-160.-t*9.));v+=vec3(1.,.62,.34)*gv*lowS*.55+vec3(.9,.95,1.)*gv*uNoon*dry*.10;}
#ifdef STREETS
 if(f==86||f==92){float s=k.g,nt=clamp(uNight*1.5-s*.5,0.,1.),on=s>.99?nt:step(1.-.60*max(nt,uStorm*.5),fract(s*7.13+floor(uWT*.05+s*9.)*.37));v=mix(v,mix(vec3(1.,.55,.20),vec3(1.,.78,.44),s)*(f==86?.80:.42),on*max(nt,uStorm*.5));}if(f==93)v=mix(v,vec3(1.,.84,.54),max(uNight,uStorm*.6));
#endif
 if(f==48){float a=.72+.28*sin(uT*17.+k.g*4.);v=mix(v,mix(vec3(1.,.80,.42),vec3(1.,.42,.12),k.g),.75+.25*uNight)*a;}
 if(f==31&&k.g<.1)v=mix(v,vec3(1.,.72,.42)*.85,uNight);
 if(f==21&&B==9&&uNight<1.)v*=mix(1.,.45+.75*k.g,1.-uNight);if(f==21&&B==9)v=mix(v,vec3(1.,.90,.72)*(.08+.50*k.g),max(uNight,uStorm*.5));
 if(f==5)v=mix(v,vec3(1.,.10,.08),uNight*step(.0,sin(uT*2.2+k.g*20.)));if(f==11)v=mix(v,vec3(1.,.74,.40),max(uNight,.25));if(f==12)v+=vec3(.55,.36,.62)*uNight*.30;
 // snow lies on what is open to the sky: the upper edges of everything, the roofs, and the grass, where it comes in patches first
 if(uSnow.y>.02&&f!=19&&f!=13&&f!=14&&f!=10){float n=hs(ivec2(q.x/2,q.y)),d=uSnow.y,K=0.;int m=l==2?3:l==1?2:1;for(int i=1;i<=m;i++)if(p.y-i>=l*176&&texelFetch(uCity,p-ivec2(0,i),0).r<.002){K=smoothstep(float(i-1)*.30,float(i-1)*.30+.35,d+.25*(n-.5));break;}
#ifdef STREETS
  if(f==64||f==65||f==67||f==68)K=max(K,smoothstep(.05,.55,d+.30*(n-.5)-(f==67?.12:0.))*(f==67?.80:.96));if(f>=66&&f!=86&&f!=92&&f!=93&&(B>>4)==0&&k.g>.7)K=max(K,step(.4,d));if(f==71)K=max(K,step(.45,n)*d*.8);
#endif
  if(f==3)K=max(K,smoothstep(.1,.5,d));if(f>=32&&f<48&&(B&3)==0)K=max(K,smoothstep(.10,.55,d+.35*(n-.5))*(f==33?.55:.95));if(f==48)K=0.;if(f==26||f==27)K=max(K,smoothstep(.15,.6,d+.3*(n-.5))*.9);if(f==20&&l==2)K=max(K,smoothstep(.0,.22,d-.62*vn(vec2(q)*vec2(.13,.42))));if(f==15)K=max(K,step(.5,n)*d*.8);if(f==4||f==5||f==11)K=0.;
  v=mix(v,mix(snowLie(f==20?.80:1.)+(l==2?vec3(.16,.075,.030)*uNight*smoothstep(210.,250.,float(q.y)):vec3(0)),hz,haze*.8),K);}
 // ships: by night only their lights, and they blink when somebody hails them
 if(f==19){float hail=abs(k.b*255.-uShipB.x)<.5?uShipB.y:0.;vec3 L=k.g<.2?vec3(1.,.93,.80):k.g<.5?vec3(1.,.12,.08):k.g<.8?vec3(.10,.90,.35):vec3(.95,.62,.28)*.7;v=mix(v,L*(1.+hail),max(max(uNight,uStorm*.7)*(hail>.0?.35+.65*hail:1.),hail));}
 if(f==14)v=mix(v,vec3(.80,.55,.30)*.5,uNight*step(.5,k.g)*.6);
 // the edge towards a low sun takes its light, so a tower stands free of the cloud behind it
 if(l==0&&(f<13||f==30||f==31)&&uNight<.9){int s=int(sign(uSunPx.x-float(q.x)));float e=texelFetch(uCity,p+ivec2(s,0),0).r<.002?1.:f==3?.8:0.;v=mix(v,mix(vec3(1.,.50,.34),vec3(.95,.93,.90),uNoon)*.85,e*.62*(1.-uNight)*(1.-uStorm)*smoothstep(-.02,.08,uSunD.y)*(1.-.55*uNoon));}
 v+=vec3(.30,.11,.05)*uNight*exp(-pow((hy-88.)/34.,2.))*.30;o=vec4(itm(clamp(v,0.,.97)),float(f));}`;
const STEP=`int step_(ivec2 q){int id=idAt(q);return id==0?-1:id==3?10:id==4||id==5||id==16?7:int(clamp((invZ(q)-.26)/.0185+2.,2.,27.));}`;
export const BLOCK=16; // points in a block of the map of bounds
// which sheet each point of the bake belongs to, made once: 0 for the window, else the sheet + 1. The second layer stands under the first
export const STEPS=HEAD+COMMON+STEP+`out vec4 o;uniform int uAxis,uReach;uniform float uTwo;uniform sampler2D uSource;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);
 if(uAxis==0){gO=p.y/GH;o=vec4(float(step_(p-ivec2(GX,GY+gO*GH))+1)/255.);return;}
 // First across both layers, then down the rows. An empty span keeps hi at zero.
 bool x=uAxis==1;int start=(x?p.x:p.y)*${BLOCK},end=min(start+${BLOCK}+uReach,x?GW:GH),hi=0,lo=28;
 for(int i=max(0,start-uReach);i<end;i++){ivec2 q=x?ivec2(i,p.y):ivec2(p.x,i);vec2 v=texelFetch(uSource,q,0).rg;
  if(x){int a=int(v.r*255.+.5)-1,b=uTwo>.5?int(texelFetch(uSource,q+ivec2(0,GH),0).r*255.+.5)-1:-1;
   hi=max(hi,max(a,b));lo=min(lo,min(a>0?a:28,b>0?b:28));}
  else{hi=max(hi,int(v.r));lo=min(lo,int(v.g));}}
 o=vec4(hi,lo,0,0);}`;
// SEEK: which sheet one sees at each point, from the near ones to the far ones, and where in the bake that is: -1 through the window, -2 a place that nothing covers now.
// It goes RIM points further than the picture on each side, so that WHERE finds there what its neighbours see and does not have to search again for each of them
export const RIM=19;
const INSIDE=`ivec2 inside(ivec2 q){return clamp(q,ivec2(-GX,-GY),ivec2(GW-GX-1,575));}
`,STEPOF=`uniform sampler2D uStep;int stepOf(ivec2 q){return int(texelFetch(uStep,q+ivec2(GX,GY+gO*GH),0).r*255.+.5)-1;}
`;
export const SEEK=HEAD+COMMON+INSIDE+STEPOF+`uniform vec2 uShift[28];uniform float uTwo;uniform sampler2D uBounds;out int so;
void sheets(ivec2 p,out ivec2 q,out int a,inout int b){q=inside(p);gO=0;a=stepOf(q);if(uTwo>.5){gO=1;b=stepOf(q);}}
int seek(ivec2 p,out ivec2 q){ivec2 r=ivec2(texelFetch(uBounds,(inside(p)+ivec2(GX,GY))/${BLOCK},0).rg);
 int hi=min(27,r.x),lo=max(2,r.y-3),a=0,b=-3;ivec2 l=ivec2(0);
 for(int j=0;j<26;j++){int i=hi-j;if(i<lo)break;ivec2 s=ivec2(uShift[i]);if(j==0||s!=l){l=s;sheets(p+s,q,a,b);}if(a==i){gO=0;return i;}if(b==i){gO=1;return i;}
  if(uTwo>.5&&b<0&&a>i&&a-i<4){vec2 m=texelFetch(uGeo,q+ivec2(GX,4*GH+GY),0).rg;if(m.r>.5&&m.g>.5){gO=0;return -2;}}} // a small thing stood here, right on another that nobody has seen
 if(lo>2||hi<2)sheets(p+ivec2(uShift[2]),q,a,b);
 gO=0;if(a<0)return -1;if(uTwo>.5&&b<0&&texelFetch(uGeo,q+ivec2(GX,4*GH+GY),0).r<.5){gO=1;return -1;}return -2;}
void main(){ivec2 q;int i=seek(ivec2(gl_FragCoord.xy)-${RIM}+ivec2(uCrop),q);so=(q.x+512)|(q.y+512)<<12|gO<<24|(i+2)<<25;}`;
export const SCENE=HEAD+COMMON+`
uniform sampler2D uLight,uLand,uScr;uniform float uShipX;uniform float uScale[18];uniform vec3 uSky[3],uScrC[3],uSunB,uLampB;uniform ivec2 uSunI,uLampI;uniform vec2 uSunW,uLampW;uniform vec3 uMed,uAirR,uAirH,uAirM,uAirS;uniform float uAirG,uSlant,uFall,uDeps,uRefr;uniform vec4 uBar;uniform vec3 uSock;uniform vec2 uShift[28];uniform float uSlid;uniform float uWT,uTrain,uFlash,uVol,uMix,uStorm,uBolt,uWheel,uWet,uRain;uniform sampler2D uCl0,uCl1,uTree;uniform float uMoonK,uDirt,uGh;uniform float uGustL;uniform ivec2 uGhP;uniform sampler2D uGho;uniform vec2 uCi;uniform vec2 uMoonO;uniform sampler2D uStar;uniform vec4 uBoltP,uWK;uniform vec3 uTail[8];uniform vec4 uHov;uniform vec2 uNod;uniform float uScB;uniform vec4 uLf;uniform vec4 uCatB,uKb,uFx,uBtn;uniform vec4 uKeys[4];uniform vec3 uDrops[5];uniform vec3 uPage;uniform sampler2D uNews;
// DRY: the same picture for the hours without rain, the front of a storm, lightning or a wet pane. It builds in half the time, so the scene can start with it
#ifdef DRY
#define uWet 0.
#define uRain 0.
#define FRONT 0.
#define uBolt 0.
#define uGlsOn 0.
#define MEDR 0.
#else
#define MEDR uMed.x
#ifdef LEAN
#define FRONT 0.
#else
#define FRONT uStorm
#endif
#endif
// SNOWS: flakes, the drift on the ledge and the ice on the panes. Snow is rare, so this one is built only when some is on its way
// LEAN: SNOWS without falling rain, drips and the storm, none of which snow has. For browsers that stand still while they build: it takes about half the time
#if (defined(SPLIT)||defined(PANE))&&!defined(SNOWS)
#define uSnow vec2(0.)
#endif
// VIEW and PANE: out in two programs, for any weather but snow. VIEW is all that stands outside, PANE what falls in front of it and what the glass shows. For browsers that stand still while they build: outW, the dearest one, is not needed there
// WHERE says for each point which point of the bake it shows, whether the curtain, the room or the view outside is there, and what the search found, in whole numbers. The other programs of this family read it. So the long search is built once, and made only when something moved
// SKYP and SEAP draw the sky and the water by themselves, and SPLIT reads both: three programs that are built side by side are ready long before one that has it all. The numbers go over as they are, bit by bit
#ifdef WHERE
#define ROOM
out ivec2 wo;vec4 o;
#elif defined(SKYP)||defined(SEAP)||defined(VIEW)
out uvec4 wo;vec4 o;uniform highp isampler2D uWhere;
#else
out vec4 o;uniform highp isampler2D uWhere;
#endif
#ifdef SPLIT
uniform highp usampler2D uSkyT,uSeaT;
#endif
#ifdef PANE
uniform highp usampler2D uOutT;
#endif
vec3 lay(int i,ivec2 q){vec3 v=texelFetch(uLight,q+ivec2((i%3)*GW+GX,(i/3+gO*6)*GH+GY),0).rgb;return v*v*uScale[i];}
float gD=20.;
#ifndef ROOM
// One medium for haze, dawn mist and rain: extinction for each colour, density that falls with height, and light scattered towards the eye (Henyey-Greenstein). d in km
float hAvg(float h,float H){float e=.04;return abs(h-e)<.002?exp(-e/H):H*(exp(-e/H)-exp(-h/H))/(h-e);}
float sheet(vec2 q){float x=q.x+q.y*(uSlant*1.6+.10);float s=vn(vec2(x*.017-uT*.50,q.y*.004-uT*.10))*.62+vn(vec2(x*.050-uT*1.05,q.y*.007+9.))*.38;return smoothstep(.28,.70,s);}
vec3 medium(vec3 c,vec2 q,float d){if(MEDR+uMed.y+uMed.z<.004)return c;vec3 v=normalize(vec3((q.x-CX)/F,(CY-q.y)/F,-1.));float h=.04+d*v.y;if(d>19.){h=6.;d=min(5.96/max(v.y,.02),26.);}h=max(h,.001);
 // the curtain of rain comes from the west, and the far town has it first
 float fr=smoothstep(.0,.75,MEDR*1.8-(1.-q.x/656.)*.8+.12*min(d,3.)*MEDR);vec3 tr=vec3(MEDR*fr*(.14+.80*sheet(q))*min(d,5.)*exp(-max(h-1.2,0.)*.5)*(1.-uStorm*(d>19.?.88:.62*smoothstep(1.5,6.,d))));
 vec3 th=vec3(.62,.84,1.22)*uMed.y*d*hAvg(h,1.2),tm=vec3(uMed.z*d*hAvg(h,.075)*(.55+.9*vn(vec2(q.x*.03-uT*.12,q.y*.09))));vec3 t=tr+th+tm;
 float g=uAirG,hg=(1.-g*g)/pow(1.+g*g-2.*g*dot(v,uSunD),1.5);vec3 S=(uAirR*tr+(uAirH+uAirS*hg)*th+(uAirM+uAirS*hg*.5)*tm)/max(t,vec3(1e-4));vec3 T=exp(-t);return c*T+S*(1.-T);}
float clouds(vec2 p){return .58*vn(vec2(p.x*.017+uT*.10,p.y*.070))+.28*vn(vec2(p.x*.041+uT*.13+9.,p.y*.15))+.14*vn(vec2(p.x*.10+uT*.16+3.,p.y*.34));}
// What lies on the pane: a film of dust, dried drops and runs near the lower corners, two arcs of a cloth, a finger. It only shows where light comes through it
float dirt(vec2 q){float lo=smoothstep(120.,250.,q.y),side=max(smoothstep(60.,0.,abs(q.x-262.)),max(smoothstep(70.,0.,q.x-138.),smoothstep(90.,0.,476.-q.x))),d=.20+.34*vn(q*.055)*(.5+.5*lo);
 ivec2 g=ivec2(q)/11;if(hs(g+ivec2(3,57))<.05+.42*lo*(.35+.65*side)){vec2 c=vec2(g*11)+3.+4.*vec2(hs(g+ivec2(1,9)),hs(g+ivec2(8,2)));float r=1.+1.9*hs(g+ivec2(4,4)),l=length(q-c);if(abs(l-r)<.55)d+=.75;}
 float hx=hs(ivec2(int(q.x),91));if(hx<.05*(.2+side)&&q.y>250.-90.*hs(ivec2(int(q.x),92)))d+=.42*step(.3,hs(ivec2(int(q.x),int(q.y)/3)));
 float a=abs(length(q-vec2(300.,330.))-168.),b=abs(length(q-vec2(312.,336.))-196.);d+=.34*step(a,.7)*step(.42,vn(q*.09))+.26*step(b,.7)*step(.46,vn(q*.08+3.));
 vec2 f=(q-vec2(443.,205.))*vec2(1.,.72);float l=length(f);if(l<5.&&fract(l*.55+.18*sin(atan(f.y,f.x)*2.))<.45)d+=.40;return d;}
vec4 cloudAt(vec2 q){vec2 u=(q-vec2(84.,0.))/vec2(480.,208.);return mix(textureLod(uCl0,u,0.),textureLod(uCl1,u,0.),uMix);}
vec3 sky(vec2 q,ivec2 px){
 {float ds=length(q-uSunPx)/1.5,s=heat(q),hz=(q.y-30.)/(CY-30.);vec3 c=skyC(q);vec4 k=cloudAt(q);float T=k.a;
  {float b=vn(vec2(q.x*.010+uT*.05,q.y*.040))*.6+vn(vec2(q.x*.027+uT*.09,q.y*.085+5.))*.4,hy=clamp(q.y/CY,0.,1.);c=mix(c,mix(toLin(vec3(.13,.15,.21)),toLin(vec3(.42,.47,.56)),smoothstep(.25,.80,b*.75+hy*hy*.45))*mix(1.,.16,uNight),uStorm*.88);}
  // high thin ice cloud, in long combed strands; it keeps the last colour of the day
  if(uCi.x>.01&&q.y<150.){vec2 u=vec2(q.x*.0085+q.y*.010+uT*.006,q.y*.050-q.x*.011);float n=vn(u*vec2(1.,1.)+vn(u*2.1)*.8)*.6+vn(u*vec2(2.2,3.6)+7.)*.4;n=smoothstep(.50,.86,n)*uCi.x*smoothstep(150.,90.,q.y);float nr=exp(-ds/170.);c=mix(c,mix(mix(toLin(vec3(.74,.40,.50)),toLin(vec3(.99,.62,.42)),nr),toLin(vec3(.93,.95,.98)),max(uNoon,smoothstep(.2,.45,uSunD.y)))*mix(1.,.05,uNight),n*.62*(1.-uStorm));}
  c=itm(min(c,.97));vec3 c0=c;
  if(uNight<.98){float d=ds-8.6;float on=smoothstep(-.06,.02,uSunD.y*(1.-2.*uNight)+uNight);if(d<0.)c=mix(c,mix(vec3(9.,6.2,3.2),vec3(3.4,1.25,.42),clamp(uMed.y*2.4,0.,1.)),1.-uStorm*.9);else c+=vec3(.75,.28,.09)*exp(-d/9.)*(1.-uNight)*(1.-uStorm);}
  if(uNight>.02){float dm=length(q-uMoonPx)/1.5;vec2 r0=(q-uMoonPx)/1.5-uMoonO;if(dm<8.2){float dk=smoothstep(8.3,7.9,length(r0));vec3 m=mix(vec3(1.9,1.85,1.75)*(.86+.2*vn(q*.35)),c+vec3(.012,.014,.028),dk);c=mix(c,m,uNight*uMoonK);}else c+=vec3(.10,.11,.20)*uMoonK*exp(-(dm-8.2)/4.5)*uNight*smoothstep(2.,9.,length(r0));
   if(dm>9.5)c+=texelFetch(uStar,clamp(px-ivec2(uCrop),ivec2(0),ivec2(uSize)-1),0).rgb*uNight*1.15;}
  // clouds: r light from the sun or moon, g light from the sky, b light from the town below, a what shines through
  float av=max(1.-T,.001),gl=exp(-ds/75.),R=k.r/av,Gk=k.g/av;
  // the colour belongs to the side that faces the sun; the rest is mauve and grey, darker at the flat base, paler with the distance
  float D=k.b/av,hh=clamp((Gk-.12)/.88,0.,1.),sy=uSunD.y,near=exp(-ds/150.);
  vec3 sunc=mix(mix(toLin(vec3(.93,.42,.34)),toLin(vec3(1.,.80,.58)),smoothstep(.04,.30,sy)),toLin(vec3(1.,.985,.95)),max(uNoon,smoothstep(.25,.45,sy)));
  vec3 shd=mix(toLin(mix(vec3(.30,.23,.40),vec3(.46,.38,.52),smoothstep(.0,.25,sy))),toLin(vec3(.62,.67,.77)),max(uNoon,smoothstep(.25,.45,sy)))*mix(.50,1.12,hh);
  float L=smoothstep(.12,.92,R*(.72+.40*hh))*mix(clamp(.18+near*1.25,0.,1.),1.,max(uNoon,smoothstep(.12,.36,sy)));
  vec3 dayc=mix(shd,sunc,L)+sunc*exp(-ds/46.)*T*(1.-T)*2.4*(1.-.6*uNoon);
  vec3 hzc=skyC(vec2(q.x,CY-14.));dayc=mix(dayc,hzc,D*.50);
  vec3 nc=vec3(.018,.016,.050)*(.6+.9*hh)+vec3(.20,.25,.50)*R*R*.62*(uMoonK*.7+.3)+vec3(.36,.155,.070)*(1.-hh)*.34*(1.-.5*D)+vec3(.35,.40,.62)*exp(-length(q-uMoonPx)/40.)*T*(1.-T)*uMoonK*1.6;vec3 cc=mix(dayc,nc,uNight);
  vec3 g0=mix(vec3(.045,.056,.080),vec3(.215,.250,.305),clamp(hh*.70+R*.45,0.,1.))*mix(1.,.3,uNight);cc=mix(cc,g0,uStorm*.85);
  float bd=length((q-uBoltP.xy)*vec2(1.,1.5));if(uBolt>.01){float nb=vn(q*vec2(.045,.085)+uBoltP.w)*.65+vn(q*vec2(.12,.2)+3.)*.35;cc+=vec3(.66,.55,.74)*uBolt*(exp(-bd/44.)*.95*smoothstep(.15,.85,nb+.25*exp(-bd/18.))+.07);}
  float dm2=length(q-uMoonPx)/1.5;float hid=ds<8.6?smoothstep(.35,.95,T):1.;
  // the moon fades as one disc: the cloud in front of it is averaged, so no bright rags are left
  float Tm=T;if(uNight>.02&&dm2<8.4){float w=0.;for(int i=0;i<7;i++){float a=float(i)*2.4,r=i==0?0.:4.+float(i);w+=cloudAt(uMoonPx+vec2(cos(a),sin(a))*r*1.3).a;}w/=7.;Tm=mix(w,w*w*(.55+.45*T),uNight);hid=mix(1.,Tm/max(T,.02),uNight);}
  cc+=vec3(.16,.18,.30)*uNight*uMoonK*exp(-dm2*dm2/190.)*T*2.;cc+=vec3(.9,.42,.16)*(1.-uNight)*(1.-uNoon*.8)*(1.-uStorm)*exp(-ds*ds/150.)*T*1.2;c=c0*T+(c-c0)*T*hid+itm(clamp(cc,0.,.95))*(1.-T);
  // the front of a storm from Sumatra: a dark shelf from the right, lowest there, with a ragged edge and a paler sky of rain below it. A bolt lights it from inside
  {float sg=smoothstep(.70,.98,FRONT);if(sg>.01){float X=float(q.x),e=152.-(482.-X)*.17-(1.-sg)*110.+(vn(vec2(X*.035+uT*.05,2.))-.5)*16.+(vn(vec2(X*.13+uT*.07,7.))-.5)*7.,up=e-float(q.y);
   c=mix(c,itm(mix(vec3(.52,.57,.60),vec3(.17,.16,.24),uNight)*(.72+.28*smoothstep(60.,0.,CY-float(q.y)))),sg*.80*(1.-smoothstep(-2.,3.,up)));
   if(up>0.){float lay=.5+.5*sin(up*.21+vn(vec2(X*.012,up*.03))*5.);c=mix(c,itm(mix(vec3(.018,.026,.044),vec3(.075,.095,.130),clamp(up/95.,0.,1.)*.75+lay*.14)*mix(1.,.34,uNight)+vec3(.50,.52,.66)*uBolt*exp(-length(vec2(q)-uBoltP.xy)/62.)),sg*.86*smoothstep(0.,4.,up));}}}
  if(uSnow.x>.004){float b=vn(vec2(q.x*.008+uT*.03,q.y*.030))*.6+vn(vec2(q.x*.023+uT*.05,q.y*.070+5.))*.4,h=clamp(q.y/CY,0.,1.);c=mix(c,snowAir()*(.66+.34*h+.30*(b-.5))+snowAir()*vec3(.55,.42,.28)*exp(-ds/60.)*(1.-uNight)*.5+vec3(.055,.028,.018)*uNight*h*h,uSnow.x);}
  if(uCi.y>.02&&q.y>150.&&q.y<CY){float x=q.x-379.-(q.y-150.)*.25,w=smoothstep(30.,8.,abs(x))*(.45+.55*vn(vec2(x*.24,uT*.10)))*smoothstep(150.,160.,q.y);c=mix(c,mix(toLin(vec3(.47,.50,.58)),vec3(.012,.012,.028),uNight),w*uCi.y*.62);}
  if(uBoltP.z>.5&&uBolt>.02&&q.y>uBoltP.y&&q.y<CY){float y=q.y-uBoltP.y,x=uBoltP.x+(vn(vec2(y*.07,uBoltP.w))-.5)*46.+(vn(vec2(y*.31,uBoltP.w+4.))-.5)*11.,dx=abs(q.x-x);c+=vec3(.85,.80,1.)*uBolt*(dx<.6?2.6:0.)+vec3(.35,.30,.60)*uBolt*exp(-dx/5.)*.5;}
  return c;}

}
bool gInk=false,gLeaf=false,gWood=false;
// The big wheel at d from its hub: 1 rim and hub, 2 spoke, 3 cabin, 4 legs
const vec3 FLY=vec3(${FLY.map(f)});const float SH0=${f(SHORE[0])},SH1=${f(SHORE[1])};
// the glow of the wheel and the gardens on glass, cloth and water; the port has the warm one of its masts there
vec3 GLOW(vec3 v){return uView>0?vec3(.46,.27,.12):v+uWK.rgb*uWK.w;}
int wheelAt(vec2 d){if(uView>0)return 0;float r=length(d);if(d.y>0.&&d.y<18.&&abs(abs(d.x)-d.y*.52)<.95)return 4;if(r>FLY.z+3.)return 0;float a=fract((atan(d.y,d.x)+uWheel)/6.2832*14.),s=abs(a-.5)*r*6.2832/14.;if(r>FLY.z+.4&&r<FLY.z+2.9&&abs(a)<=1.&&s>(3.1416/14.*r-1.15))return 3;if(abs(r-FLY.z)<.8||r<2.)return 1;return s<.40&&r<FLY.z?2:0;}
vec3 wheelC(int k,vec3 hz){vec3 b=toLin(vec3(.25,.13,.32));if(k==4)return mix(b*.8,hz,.05);if(k==3)return mix(mix(b*.6,vec3(.80,.78,.80),.25+.45*uNoon),vec3(.55,.75,1.),uNight*.85);return mix(b,hz,k==1?.04:.30)+(k==1?max(uNight*1.2,uWK.w)*uWK.rgb:vec3(0));}
vec4 land(ivec2 p){return texelFetch(uLand,p,0);}
// The water: it mirrors the sky above the horizon, the more of the high dark sky the nearer it is. Ripples get wider towards us. Sun and moon lay a path of glints on it, towers and lamps stand in it as broken streaks
vec3 sea(ivec2 q,float hy,vec3 hz){vec2 Q=vec2(q);
 // the street has no water: here is what its wet road mirrors. In the puddles the fronts stand on their heads, and only a ripple moves them; on the rough wet ground between them each light is drawn out into a long upright streak
 if(uView>1){float e=Q.y-237.;if(e<0.||uWet<.02)return hz;float wv=vn(vec2(Q.x*.05+uT*.25,Q.y*.42-uT*.8))-.5,pud=smoothstep(.56,.66,vn(vec2(Q.x*.024+4.,Q.y*.085))+.10*uWet-.05);int x=int(Q.x+round(wv*(1.4+e*.04)))+32;float y=234.-e*1.2;
  vec3 m=min(land(ivec2(x,int(y+round(wv*2.))+58)).rgb,vec3(1.2)),a=vec3(0);float w=0.;for(int i=0;i<10;i++){float d=float(i)*5.-32.,g=exp(-abs(d)/(d<0.?15.:10.));int Y=int(min(y+d,234.));vec3 c=min(land(ivec2(x,Y+58)).rgb,vec3(1.2));a+=c*c*c*g;w+=g;}
  a=pow(a/w,vec3(1./3.));a*=mix(vec3(1.),smoothstep(.07,.40,max(a.r,max(a.g,a.b)))*vec3(1.35)+vec3(.07,.12,.26),uNight)*(.86+.14*vn(vec2(Q.x*.7,Q.y*.35-uT*.6)));return mix(a,m*1.1,pud*.8)*mix(1.,1.25,uNight);}
 float f=clamp(hy/36.,0.,1.),wind=clamp(.35+uGustL*.3,.3,1.);vec3 s=mix(skyC(vec2(Q.x,CY-3.-hy*3.4)),hz,min(.25+uStorm*1.5,.9));
 vec3 w=s*mix(vec3(.80),vec3(.30,.40,.46),sqrt(f))+toLin(vec3(.10,.24,.28))*f*.35*(1.-uNight);w=mix(w,vec3(.007,.009,.024)+s*.28,uNight);
 w*=cloudShade(Q);float r=vn(vec2(Q.x/(2.2+hy*.42)+uT*.30+uT*wind*.2,Q.y*1.27-uT*.55));w*=.84+.20*step(.40,r)+.26*step(.70,r);
 {vec2 P=mix(uSunPx,uMoonPx,step(.5,uNight));float dx=Q.x-P.x,wd=3.5+hy*.60,g=exp(-dx*dx/(wd*wd));if(g>.03){float sp=vn(vec2(Q.x*.85+uT*.55,Q.y*1.9-uT*.8));w+=min(uSunC,vec3(2.))*mix(.55,.40,uNight)*g*(.10+step(.86-.40*g,sp))*(1.-.9*uStorm);}
  // a low sun also touches the crests to its sides
  float lo=(1.-uNoon)*(1.-uNight)*exp(-abs(dx)/85.);if(lo>.05)w+=min(uSunC,vec3(1.6))*lo*(.06+.42*step(.70,vn(vec2(Q.x*.33+uT*.4,Q.y*1.9-uT*.6))))*(1.-uStorm);}
 float S=uView>0?183.:Q.x>=FLY.x-24.&&Q.x<FLY.x+32.?SH1:SH0,dy=Q.y-S;
 if(dy>=0.){float calm=1.-smoothstep(.08,.42,uRain),fade=smoothstep(mix(9.,19.,uNight),0.,dy)*calm*mix(.55,.95,uNight);if(fade>.02){float sh=round((vn(vec2(Q.y*.9-uT*1.4,Q.x*.06))-.5)*(1.4+dy*.28)*(1.+wind)),k=mix(3.6,3.,uNight);vec4 a=vec4(0);
   for(int i=0;i<4;i++){float y=S-1.5-(dy+float(i)*.5)*k;ivec2 m=ivec2(int(Q.x+sh),int(y));if(S==SH1){int j=wheelAt(vec2(m)+.5-FLY.xy);if(j>0){a+=vec4(wheelC(j,hz)*(1.+uNight),1.);continue;}}if(y<119.)continue;vec4 t=land(m+ivec2(32,-118));if(t.a>.5&&t.a<13.5)a+=vec4(min(t.rgb,vec3(1.4))*(1.+1.2*uNight),1.);}
   if(a.a>0.)w=mix(w,a.rgb/a.a,min(a.a*.32,1.)*fade*step(.22+.022*dy,vn(vec2(Q.x*.24+uT*.25,Q.y*1.5-uT*.9))));}
  // the lion on its jetty stands nearer, so it has a mirror line of its own
  if(uView<1&&Q.y>=${f(LION[1])}&&abs(Q.x-${f(LION[0]+5)})<13.){float e=Q.y-${f(LION[1])},sh=round((vn(vec2(Q.y*.9-uT*1.4,Q.x*.06))-.5)*(1.6+e*.4)*(1.+wind));vec4 t=land(ivec2(int(Q.x+sh)+32,int(${f(LION[1]-1)}-e*2.1)+58));if(t.a>20.5)w=mix(w,min(t.rgb,vec3(1.4)),calm*mix(.45,.75,uNight)*step(.20+.04*e,vn(vec2(Q.x*.24+uT*.25,Q.y*1.5-uT*.9))));}
  // the lamps along the quay
  if(uNight>.05&&calm>.02){float a=vn(vec2(Q.x*.33,3.))*vn(vec2(Q.x*.09+7.,1.)),b=.35+.65*vn(vec2(Q.x*.5,Q.y*(.9-.6*uWet)+uT*.8));w+=(vec3(1.,.55,.26)*smoothstep(.30,.75,a)*(.05+.14*uWet)+GLOW(vec3(.30,.12,.44))*(.06+.20*uWet)*exp(-abs(Q.x-FLY.x)/9.))*b*uNight*calm*smoothstep(26.,2.,dy);}}
 if(uRain>.03&&uFall>.5&&hs(ivec2(q.x/2+int(floor(uT*7.))*31,q.y*5))<uRain*.10*smoothstep(2.,20.,hy))w=w*1.25+mix(vec3(.10,.12,.15),vec3(.03,.025,.05),uNight);
 return w*mix(vec3(1.),mix(vec3(1.35),vec3(.16,.18,.26),smoothstep(0.,16.,hy)),min(uRain*1.6,1.));}
// Everything outside in front of the sky. What does not move comes from a picture that LAND draws when the light has changed
vec3 city(ivec2 q,vec2 par,vec3 sk){vec3 c=sk,rf=vec3(0);float hy=float(q.y)-CY;HZ gD=20.;gInk=false;
 if(hy>-1.&&hy<(uView>1?90.:uView>0?62.:40.)){float far=clamp(hy/22.,0.,1.);
#ifdef SPLIT
vec3 w=uintBitsToFloat(texelFetch(uSeaT,ivec2(gl_FragCoord.xy),0).rgb);
#else
vec3 w=itm(clamp(sea(q,hy,hz),0.,.97));
#endif
rf=w;c=mix(c,w,mix(1.,smoothstep(-2.,5.,hy),min(uRain*2.,1.)));gD=mix(mix(14.,5.,min(uRain*2.,1.)),mix(1.6,.5,min(uRain*2.,1.)),far);}
 if(hy>-14.&&hy<8.){int x=q.x-int(uShipX);if(x>=0&&x<20){vec4 t=land(ivec2(x+${32+SHIP[0]},q.y+${SHIP[1]-182-118}));if(t.a>.5){c=t.a>13.5&&t.a<14.5?mix(c,t.rgb,.5):t.rgb;gD=8.;}}}
 // at night the gardens glow between the dark towers
 if(uView==1&&uNight>.05&&hy>-90.&&hy<4.){vec2 g=(vec2(q)-vec2(330.,186.))/vec2(1.9,1.);c+=uNight*(1.+.8*uRain+.7*uSnow.x)*vec3(.115,.062,.030)*exp(-dot(g,g)/2400.)*(.8+.4*bay(q.yx+3));}
 if(uView<1&&uNight>.05&&hy>-26.&&hy<22.){vec2 g=vec2(q)-vec2(322.,186.),k=vec2(q)-vec2(376.,187.);c+=uNight*(1.-.5*uRain)*(mix(vec3(.060,.022,.120),vec3(.100,.022,.070),.5+.5*sin(uT*.4))*exp(-dot(g,g)/220.)+vec3(.035,.024,.100)*exp(-dot(k,k)/300.))*(.7+.6*bay(q.yx+3));}
 for(int l=0;l<3;l++){if(l==1&&hy<24.&&hy>-22.){int k=wheelAt(vec2(q)+.5-FLY.xy);if(k>0){c=itm(clamp(wheelC(k,hz)*(1.-.45*uRain),0.,.97));gD=1.1;}}
  ivec2 p=ivec2(q.x+32+(l==2?int(uPar.x):0),q.y-118+l*176);if(q.y<118)break;if(p.x<0||p.x>=720)continue;float dk=l==0?2.6:l==1?mix(1.4,.8,min(uRain*2.,1.)):.42;
  if(l==2&&uView<2){int X=q.x+int(uPar.x);float y=float(q.y)-(CY+67.);bool pil=y>=8.5&&(X+400)%46<4;if(y>-3.5&&y<=5.5){float x=float(X)-uTrain;if(x>0.&&x<176.){float m=mod(x,44.);if(m>1.5){vec3 v=toLin(mix(vec3(.80,.66,.70),vec3(.20,.17,.30),uNight));if(y>2.5)v=toLin(mix(vec3(.72,.20,.22),vec3(.34,.08,.14),uNight));if(y<-2.5)v*=.7;if(y>-1.6&&y<1.6&&mod(m-3.,5.)<3.6)v=mix(toLin(vec3(.18,.12,.24)),vec3(1.,.66,.32),max(uNight,uStorm*.6));c=itm(clamp(v,0.,.97));gD=dk;continue;}}}
   if(y>5.5&&y<8.5||pil){vec3 v=toLin(y<6.6?vec3(.44,.34,.42):vec3(.27,.19,.29));v*=mix(1.,.40,uNight);v=mix(v,hz,.10*(1.-uNight));if(uWet>.01&&y<6.6){float a=smoothstep(.45,.8,vn(vec2(float(X)*.19,5.)));v+=uWet*(hz*.30*(1.-uNight)+vec3(1.,.52,.20)*.30*a*uNight);}if(!pil&&y<6.6)v=mix(v,snowLie(1.),smoothstep(.1,.5,uSnow.y));c=itm(clamp(v,0.,.97));gD=dk;continue;}}
  vec4 t=land(p);if(l==2&&uGustL>.0){ivec2 s=ivec2(int(round(sin(uT*2.1+float(q.y)*.55+floor(float(q.x)/14.)*2.)*uGustL)),0);vec4 m=land(p+s);if(abs(m.a-9.)<.5||abs(t.a-9.)<.5&&m.a>5.5)t=m;} // laundry in the wind
  if(l==0&&t.a<.5&&q.x>302&&q.x<396&&q.y>175&&q.y<196){float e=0.;for(int i=0;i<4;i++){float k=land(p+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0)).a;if(abs(k-10.)<.5||abs(k-15.)<.5)e=1.;}if(e>.5){c=mix(c,itm(vec3(.030,.018,.050)),.55);gD=2.2;}}
  if(uView>1&&l==1&&uWet>.02&&abs(t.a-67.)<.5)t.rgb=mix(t.rgb,rf,uWet*mix(.44,.82,uNight));
  if(t.a<.5||l==0&&q.y>230)continue;if(abs(t.a-10.)<.5||abs(t.a-15.)<.5){c=t.rgb;gD=2.2;gInk=false;continue;}c=t.a>13.5&&t.a<14.5?mix(c,t.rgb,.5):t.rgb;gLeaf=l==2&&abs(t.a-20.)<.5;gInk=gLeaf||abs(t.a-13.)<.5;gD=dk;}
 return c;}
// The cloth of a day curtain: light comes through it, less where it lies in two or three layers. On it: the soft shadow of the frame, the limbs and the leaves, the sun as a bright spot, and at night the town as dim colours
uniform vec3 uSkyO[3];uniform sampler2D uCloth;uniform vec4 uNam;uniform float uVeil;
bool cloth(ivec2 q,ivec2 px){vec2 w=EYE.xy+vec2(float(q.x)+.5-CX,CY-float(q.y)-.5)*(2.855/F),e=clEd(w.y);bool l=w.x<e.y;if(l&&w.x>e.x||w.y>2.42||w.x<CLL||w.x>CLR)return false; // the right one hangs in front
 float ed=l?e.x-w.x:w.x-e.y,un=l?w.x-e.y+.035:-1.;
 // the sheet of points (cloth.js): here, how far it stands into the room, which material lies here and how deep its folds are
 float x0=l?-1.5:1.54,W=abs((l?e.x:e.y)-x0),v=(w.y-.45)/1.97,ry=((l?0.:7.)+.5+clamp((1.-v)*6.,0.,6.))/14.;vec4 K=textureLod(uCloth,vec2((.5+abs(w.x-x0)/W*63.)/64.,ry),0.);if(abs(K.z)>.002)K=textureLod(uCloth,vec2((.5+clamp(abs(w.x-(w.x-EYE.x)*K.z*.35-x0)/W,0.,1.)*63.)/64.,ry),0.);
 float u=K.x,fu=2.1/W*K.y,S=min(sqrt(2.*max(fu*fu-1.,.12)),3.4),b=K.z*6.,ph=6.2832*(9.*u+.30*sin(v*2.1+u*5.)+(l?.2:.6));
 float sl=S*cos(ph)*(.72+.28*sin(ph*.37+1.))*(1.-.35*uNight)+K.w*1.6,th=sqrt(1.+sl*sl)+smoothstep(2.0,3.0,fu)*.9*smoothstep(.1,.6,sin(ph)),T=.60*exp(-.80*(th-1.));vec3 n=normalize(vec3(-sl,-b*.25,1.)),P=vec3(w,.095);float hem=w.y+.012*sin(ph)*(.6+.4*sin(ph*.23+2.)); // a fold that comes forward hangs lower in the picture
 // what comes in from outside
 float in_=smoothstep(-1.15,-1.03,w.x)*smoothstep(1.15,1.03,w.x)*smoothstep(.80,.90,w.y)*smoothstep(2.31,2.20,w.y),tg=0.;for(int i=0;i<14;i++){ivec2 t=px+ivec2(vec2(cos(float(i)*2.4+.4),sin(float(i)*2.4+.4))*(1.5+float(i)*1.05));tg+=all(greaterThanEqual(t,ivec2(0)))&&t.x<int(uSize.x)&&t.y<int(uSize.y)&&texelFetch(uTree,t,0).a>.5?0.:1.;}tg/=14.;
 float bar=1.-.42*exp(-pow((w.x+.33)/.055,2.))-(w.x>-.33?.36*exp(-pow((w.y-1.91)/.05,2.)):0.);
 vec3 c=(mix(uSkyO[0],uSkyO[1],smoothstep(-.7,.7,w.x))*.42+uSkyO[2]*.30*v)*mix(mix(1.,.62,uNoon),.30,uNight)*mix(mix(.55,.34,uNoon),1.,tg)*bar*in_;
 if(uNight>.02){vec2 g=vec2(q);c+=uNight*in_*bar*(vec3(1.,.52,.20)*.040*smoothstep(176.,246.,g.y)*(.55+.7*vn(vec2(g.x*.035,3.)))+GLOW(vec3(.42,.14,.60))*.075*exp(-length(g-vec2(${f(FLY[0])},${f(FLY[1])}))/20.)+vec3(1.,.66,.34)*.045*exp(-length((g-vec2(385.,165.))/vec2(1.5,1.))/22.)+vec3(.45,.55,.95)*uMoonK*.15*exp(-length(g-uMoonPx)/15.))*(.70+.60*bay((px+ivec2(uPan)).yx+3));} // a grain of its own, because these glows are so soft that the palette would draw them as rings
 c+=uBolt*vec3(.62,.62,.90)*.75*mix(.30,1.,tg)*bar*in_;
 if(dot(uSunC,vec3(1))>.0005){float vis=sunVis(vec3(w,.055),bay(px+ivec2(uPan+uCSh))*6.283),ls=length(vec2(q)-uSunPx);c+=uSunC*vis*(mix(.36,.09,uNight)*max(dot(n,vec3(-uSunD.xy,-uSunD.z)),.25)+(1.-uNight)*(1.5*exp(-ls*ls/180.)+.42*exp(-ls/34.)));}
 c/=1.+.62*max(dot(c,vec3(.3,.5,.2))*uExp-.25,0.);c*=T*1.12*vec3(1.,.90,.76);
 // the heart of the crown lies over the upper left corner: a deep soft shadow with a few gaps. The name stands in it
 if(l){vec2 m=vec2(px),g=(m-uNam.xy)/vec2(uNam.z+46.,uNam.w+30.);float n=vn(m*.070+vec2(sin(uT*.5)*.35,sin(uT*.7)*.25))*.55+vn(m*.17+vec2(sin(uT*.9)*.4,3.))*.45,r=dot(g,g),d=r+(n-.5)*2.6*smoothstep(.12,1.1,r),gap=smoothstep(.60,.70,vn(m*.135+vec2(7.+sin(uT*.6)*.3,sin(uT*.8)*.3)))*smoothstep(.30,.62,r)*smoothstep(1.7,1.1,r)*(1.-uNight);c*=(1.-.87*uVeil*smoothstep(1.7,.35,d)*(1.-.75*gap))*(1.+.7*gap);}
 // the sun has bleached it where it hangs before the glass
 c*=mix(vec3(1.),vec3(1.13,1.09,1.0),smoothstep(1.16,.98,abs(w.x))*smoothstep(.75,1.05,w.y));
 // the hem just above the floor, two layers thick with a seam; it follows the folds, and it stands in its own shadow
 if(hem<.062)c*=hem>.053?.55:hem<.012?.30:.84;
 // the folded hem, and the shadow of the upper cloth on the one under it
 c*=1.-.34*smoothstep(.020,.014,ed)+.95*step(ed,.0065)*(l?.4:1.);if(!l&&w.x<e.x)c*=.58;if(un>-.05)c*=1.-.45*smoothstep(-.045,.0,un);c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.02,.90,1.10),.55*uNight);
 // by day the cloth glows, but less than the desk
 c*=mix(.60,.72,uNight)*mix(.45,1.,smoothstep(1.5,1.05,abs(w.x)));{float l=smoothstep(.30,.18,uSunD.y)*(1.-uNight*uNight);c=mix(c,vec3(dot(c,vec3(.4,.45,.15)))*vec3(1.35,.82,.86),.5*l)*(1.-.48*l);}
 // the side of the room
 vec3 d=uLampP-P;float dl=length(d);d/=dl;c+=vec3(.52,.42,.36)*(uLampC*(lampPro(P)*max(dot(n,d),0.)*lampVis(P+n*.03,.5)+.05*max(dot(n,d),0.)/max(dl*dl,.2))+mix(vec3(dot(uScrC[0]+uScrC[1]+uScrC[2],vec3(.35,.4,.25)))*vec3(.92,.80,1.10),uScrC[0]+uScrC[1]+uScrC[2],exp(-dot(P.xy-vec2(-.16,1.02),P.xy-vec2(-.16,1.02))/.30))*.036*max(dot(n,normalize(vec3(-.16,1.02,.9)-P)),0.)+(uSky[0]+uSky[1])*.05+vec3(.004,.004,.008));
 // the screen may tint the cloth only beside it; the dark folds elsewhere would turn green in the palette
 {vec2 m=P.xy-vec2(-.16,1.02);c.g=min(c.g,max(c.r,c.b)*(.94+.30*exp(-dot(m,m)/.12)));}
 if(uHov.x>7.5&&uHov.x<8.5&&(uHov.w<0.)==l)c+=uHov.z*(.06*c+vec3(.012,.010,.008)/uExp);

#if GY>0
 c*=mix(vec3(.022,.025,.042),vec3(1.),smoothstep(0.,84.,float(q.y)));
#endif
 o=vec4(c*uExp,.35);return true;}
#endif
// SCENE is four programs: WHERE, then what lies outside, with CLOTH the curtains, and with ROOM the things in the room, which are drawn less often. Together they fill the picture
bool onCloth(ivec2 q){vec2 w=EYE.xy+vec2(float(q.x)+.5-CX,CY-float(q.y)-.5)*(2.855/F),e=clEd(w.y);if(w.y>2.42||!(w.x<=e.x&&w.x>CLL||w.x>=e.y&&w.x<CLR))return false;if(w.y>.05)return true;bool l=w.x<e.y;float u=l?(w.x+1.5)/(e.x+1.5):(1.54-w.x)/(1.54-e.y);return w.y>.022-.008*sin(6.2832*(9.*u+.30*sin(u*5.-.45)+(l?.2:.6)));} // the hem hangs free of the floor, lower where a fold comes forward
// The view moves with the pointer: each step of depth is a sheet that moves by whole points, uShift. Things stay in one piece: the cat is one sheet, and so is the monitor
${INSIDE}${STEP}
${STEPOF}
#ifdef WHERE
uniform highp isampler2D uSeek;int seen(ivec2 p,out ivec2 q){int v=texelFetch(uSeek,p-ivec2(uCrop)+${RIM},0).r;q=ivec2(v&4095,v>>12&4095)-512;gO=v>>24&1;return(v>>25)-2;} // what SEEK found
#endif
uniform float uTwo;
void main(){ivec2 px=ivec2(gl_FragCoord.xy),q0=px+ivec2(uCrop),q,qs;bool paw=false;
#ifdef WHERE
 q=inside(q0);
 if(uSlid>.5&&seen(q0,q)<-1){ // it shows what stands next to it and further back
  int own=stepOf(q),far=own;for(int s=1;s<=${RIM}&&far>=own-1;s++)for(int k=0;k<4;k++){ivec2 t;int was=gO,b=seen(q0+(k==0?ivec2(s,0):k==1?ivec2(-s,0):k==2?ivec2(0,s):ivec2(0,-s)),t);if(k==3&&t.y<401&&q0.y+int(uShift[6].y)>=401){gO=was;continue;} /* on the floor it never takes the wall above */if(b>-2&&b<far&&(b>-1||uTwo<.5&&far==own)){far=b;q=t;}else gO=was;}} // the view through the window only when nothing else was found first
 qs=q-ivec2(uCrop-uPan); // for the grain, which stays with the thing
#if GX>99
 // the leaves of the two large plants swing on their stalks, the tips later and further. uLf: fern now and a moment ago, monstera now and a moment ago
 if(q.x<104||q.x>540){bool l=q.x<104;vec2 r=vec2(q)-(l?vec2(-19.,282.):vec2(664.,404.));float h=min(length(r)/(l?95.:165.),1.),s=mix(l?uLf.x:uLf.z,l?uLf.y:uLf.w,h)*h*(.75+.5*vn(vec2(q)*.045+7.));ivec2 m=ivec2(int(round(s*3.2)),int(round(abs(s)*r.x/(l?95.:120.)*-1.3)));
  if(m!=ivec2(0)&&r.y<6.){ivec2 a=q-m;int ia=idAt(a),i0=idAt(q);if(ia==9)q=a;else if(i0==9){int g=m.x<0?1:-1;for(int s=1;s<9;s++){int ib=idAt(q+ivec2(s*g,0));if(ib!=9){q+=ivec2(s*g,0);break;}}}}}
#endif
 // the cat moves in the places of its own sheet. What lies beside it asks there too, and keeps its own place when no cat comes
 ivec2 qw=q;int gw=gO;bool ask=uSlid>.5&&idAt(q)!=3&&stepOf(q)<10&&q0.x+int(uShift[10].x)>330;if(ask){q=inside(q0+ivec2(uShift[10]));gO=0;if(idAt(q)==3){q=qw;gO=gw;ask=false;}}
 // the cat breathes: rows of its back rise by a pixel. uCat = breath, ear, eye, -
 // uCatB = squash, head up, lean or tilt, stretch. What it gains in height it loses in width
 if(q.x>346&&q.x<474&&q.y>232&&q.y<322){float X=float(q.x),Y=float(q.y),by=313.;float wx=smoothstep(388.,410.,X)*smoothstep(464.,446.,X),hd=smoothstep(408.,390.,X),up=clamp((by-Y)/52.,0.,1.);
  float k=1.+uCat.x*wx+uCatB.x*.9+uCatB.y*.11*hd-uCatB.w*.07*wx;ivec2 r=ivec2(int(floor(412.+(X-412.-uCatB.z*up*(.35+.65*hd))/(1.-uCatB.x*.45)+.5)),int(floor(by-(by-Y)/k+.5)));
  // the stretch before the call: the head goes forward and up as a whole, the body between it and the tail gets longer and lower
  if(uCatB.w>.02){float a=smoothstep(424.,392.,X);r+=ivec2(round(vec2(5.*a,5.*a*smoothstep(304.,293.,Y))*uCatB.w));}
  if(r!=q&&Y<by){if(idAt(r)==3)q=r;else if(idAt(q)==3&&Y<302.)for(int s=1;s<16;s++)if(idAt(q-ivec2(0,s))!=3){q.y-=s;break;}}}
 if(q.x>358&&q.x<468&&q.y>240&&q.y<320){  float h=float(281-q.y)/12.;if(abs(uCat.y)>.01&&h>0.&&h<1.3&&q.x>372&&q.x<395){int sx=int(round(uCat.y*h*3.));if(sx!=0){ivec2 a=q-ivec2(sx,0);if(idAt(a)==3&&a.x>376&&a.x<390)q=a;else if(idAt(q)==3&&q.x>375&&q.x<388&&q.y<279){for(int s=1;s<9;s++)if(idAt(q+ivec2(s*sign(-sx),0))!=3){q+=ivec2(s*sign(-sx),0);break;}}}}}
 if(abs(uNod.x)>.004){for(int s=0;s<1;s++){float h=clamp((255.-float(q.y))/50.,0.,1.);if(q.x>60&&q.x<150&&q.y>150&&q.y<258){int sx=int(round(uNod.x*h*h*6.));if(sx!=0){ivec2 a=q-ivec2(sx,0);int ia=idAt(a),i0=idAt(q);if(ia==9||ia==13)q=a;else if(i0==9||i0==13)for(int s=1;s<9;s++){int ib=idAt(q+ivec2(s*sign(-sx),0));if(ib!=9&&ib!=13){q+=ivec2(s*sign(-sx),0);break;}}}}}}
 // a paw reaches out over the paper: the end of the front paw, moved, and its wrist drawn out behind it
 if(uFx.z>.03&&q.x>345&&q.x<392&&q.y>300&&q.y<332){vec2 m=vec2(5.,13.)*uFx.z;float t=clamp((float(q.y)-301.)/(4.+m.y),0.,1.);ivec2 r=q-ivec2(round(m*t));if(idAt(r)==3&&r.y>299&&idAt(q)!=3){q=r;paw=true;}}
 if(ask&&idAt(q)!=3){q=qw;gO=gw;}
 int id=idAt(q),kind=(id==0||invZ(q)<.351)&&onCloth(q0+ivec2(uCSh))?1:id==0?0:2;
 wo=ivec2((q.x+512)|(q.y+512)<<12|kind<<24|gO<<26|(paw?1:0)<<27,(qs.x+4096)|(qs.y+4096)<<14);
#else
 {ivec2 w=texelFetch(uWhere,px,0).rg;q=ivec2(w.x&4095,w.x>>12&4095)-512;qs=ivec2(w.y&16383,w.y>>14&16383)-4096;gO=w.x>>26&1;paw=(w.x>>27&1)==1;int kind=w.x>>24&3;
 if(kind==1){
#ifdef CLOTH
 o=vec4(0);cloth(q0+ivec2(uCSh),px);return;
#else
 discard;
#endif
 }
#ifdef CLOTH
 }discard;
#else
#ifndef ROOM
 if(kind!=0)discard;}ivec2 qp=inside(q0+ivec2(uCSh));q=q0; // qp: the point of the pane, q: what stands behind it
 {ivec2 qq=q;if(uFx.x>.03&&q.y>158&&q.y<250&&q.x>250&&q.x<410){float a=uFx.x*smoothstep(158.,205.,float(q.y))*smoothstep(80.,45.,abs(float(q.x)-330.));qq.x+=int(round(sin(float(q.y)*.75+uT*17.+sin(float(q.x)*.21)*1.6)*a*1.7));}
#ifdef SKYP
  wo=floatBitsToUint(vec4(sky(vec2(qq),qq),1.));return;}
#elif defined(SEAP)
  float hy=float(qq.y)-CY;if(hy<=-1.||hy>=(uView>1?90.:uView>0?62.:40.))discard;ivec2 k=q;q=qq;HZ q=k;wo=floatBitsToUint(vec4(itm(clamp(sea(qq,hy,hz),0.,.97)),1.));return;}
#else
#ifndef VIEW
  vec4 gs=vec4(.5,0,0,0);if(uGlsOn>.5){ivec2 g=qp-ivec2(138,50);if(g.x>=0&&g.y>=0&&g.x<344&&g.y<216)gs=texelFetch(uGls,g,0);}bool dr=gs.b>.5;
#endif
#ifdef PANE
  vec4 vw=uintBitsToFloat(texelFetch(uOutT,px,0));vec3 c=vw.rgb;gInk=vw.a<-.5;gLeaf=vw.a<-1.5;gWood=vw.a<-2.5;
#else

#ifdef SPLIT
  vec3 c=uintBitsToFloat(texelFetch(uSkyT,px,0).rgb),
#else
  vec3 c=sky(vec2(qq),qq),
#endif
  c1=c;c=city(qq,uPar,c);
 // the rising sun outshines the edge of the towers, so its disc stays round
 if(uSunPx.x<258.&&uNight<.5&&qq.y<int(CY)&&c!=c1)c=mix(c,vec3(9.,6.2,3.2),smoothstep(9.,8.2,length(vec2(qq)-uSunPx)/1.5)*(1.-uStorm)*step(.02,uSunB.r));
 if(uMoonPx.x<258.&&uNight>.5&&qq.y<int(CY))c=mix(c,c1,smoothstep(9.,8.4,length(vec2(qq)-uMoonPx)/1.5)*uMoonK);float tk=1.;{vec4 tr=texelFetch(uTree,clamp(px+qq-q,ivec2(0),ivec2(uSize)-1),0);if(tr.a>.5){c=tr.rgb;gInk=true;gLeaf=true;gWood=tr.a<.9;if(tr.a>.90&&tr.a<.96)gLeaf=false;gD=.03;tk=.3;}}
  if(gInk&&MEDR+uMed.y>.3)gInk=false;
  // falling snow hides the far things first, in slow curtains
  if(uSnow.x>.004&&gD<19.){float t=1.-exp(-gD*uSnow.x*(.10+.30*vn(vec2(float(qq.x)*.012-uT*.16,float(qq.y)*.006+uT*.07))));c=mix(c,snowAir()*.92,t);if(t>.25)gInk=false;}
  c=medium(c,vec2(qq),gD);if(gD>19.&&uMed.y>.02){ // haze: brighter towards the sun, dull above the horizon, and a pale disc without rays
   float hk=smoothstep(.02,.35,uMed.y),d=length(vec2(qq)-uSunPx)/1.5,y=clamp(float(qq.y)/CY,0.,1.);c*=mix(vec3(1.),(mix(vec3(1.42,1.36,1.28),vec3(.74,.70,.78),smoothstep(-.1,1.05,y))+.35*exp(-d/80.)*(1.-uNight))*(.90+.20*bay((px+ivec2(uPan)).yx+3)),hk);if(uNight<.6&&d<8.6)c=mix(c,c*vec3(1.75,1.55,1.30),hk*(1.-uStorm));}
#endif
#ifdef VIEW
  wo=floatBitsToUint(vec4(c,gInk?gLeaf?gWood?-3.:-2.:-1.:0.));return;}
#else
  float gx=float(q.x),gy=float(q.y);vec3 rl=mix(vec3(.36,.42,.50),vec3(.115,.120,.185),uNight)+uAirS*2.+uNight*(vec3(.50,.25,.09)*smoothstep(190.,245.,gy)*.75+GLOW(vec3(.34,.16,.48))*exp(-length(vec2(q)-vec2(${f(FLY[0])},${f(FLY[1])}))/34.)*.75)+vec3(.9,.95,1.3)*uBolt;
#ifndef LEAN
  if(MEDR>.005&&uFall>.5){float sh=sheet(vec2(q)),wv=.35+1.3*vn(vec2(gx*.011-uT*.9,uT*.45)),r=0.;
   // the middle: thin and faint, many. near: few, long and fast. Both stay in their column of whole points, so nothing blinks between two columns
   for(int k=0;k<2;k++){if(float(k)>=uDeps)break;float len=k==0?9.:30.,sl=uSlant*(k==0?1.:1.25)+.03,v=k==0?170.:430.,xx=gx+gy*sl+float(k)*37.;int cx=int(floor(xx));float h=hs(ivec2(cx,k*31+5)),cel=len*(k==0?5.:9.),y=gy-uT*v*(.88+.24*h)+h*900.,n=floor(y/cel),f=(y-n*cel)/(len*(.6+.4*h));if(f>1.)continue;
     float d=(k==0?.26:.045)*MEDR*(.25+MEDR)*(k==0?(.4+.9*sh):1.)*wv;if(hs(ivec2(cx+int(n)*17,k+40))<d)r+=(k==0?.11:.15)*(1.+1.2*uNight)*(.35+.65*f);}
   // water that runs off the top of the frame, and off the leaves for a while after the rain
   c=mix(c,max(c,rl*.9+c*.3),min(r,.55));}
#endif
  // the light on snow near the window: the sky, the street below, and what the desk lamp sends out through the glass
  if(uSnow.x+uSnow.y>.004){vec3 S0=mix(snowLie(1.),snowLie(1.)*.80,uNight)+uNight*(vec3(.42,.20,.075)*smoothstep(150.,250.,gy)+GLOW(vec3(.20,.08,.26))*exp(-length(vec2(q)-vec2(${f(FLY[0])},${f(FLY[1])}))/34.))+vec3(.9,.95,1.3)*uBolt;
   vec3 O=EYE+vec3((gx+.5-CX)/F,(CY-gy-.5)/F,-1.)*3.20,ld=O-uLampP;vec3 S1=S0+uLampC*(lampPro(O)*.9+.055/max(dot(ld,ld),.05));
   // four depths of flakes. Each one falls at its own speed, swings as it falls, and a gust carries the near ones further. They are whole points: one far away, two or three at the glass
   if(uSnow.x>.004)for(int k=0;k<4;k++){float z=float(k),s=k==0?7.:k==1?11.:k==2?19.:34.,sp=k==0?9.:k==1?17.:k==2?31.:58.;int w=k<2?1:k==2?2:3;
    float wx=uT*sp*(.30+.25*uGustL)+(vn(vec2(uT*.23+z*7.,gy*.006))-.5)*s*2.2,fy=gy-uT*sp;vec2 g=vec2(gx-wx,fy);
    for(int j=-1;j<1;j++){ivec2 C=ivec2(floor(g/s))+ivec2(j,0);float h=hs(C+ivec2(k*57,k*131)),h2=hs(C+ivec2(91,k*17+5));if(h>uSnow.x*(k==0?.80:k==1?.62:k==2?.46:.30))continue;
     vec2 a=(vec2(C)+vec2(.2+.6*h2,.15+.5*hs(C+ivec2(7,k*29+3))))*s;a.x+=sin(uT*(1.1+1.3*h2)+h*40.)*s*.22;ivec2 d=ivec2(floor(vec2(gx-wx,fy)-a+.5));if(d.x<0||d.y<0||d.x>=w||d.y>=w)continue;if(w==3&&(d.x!=1&&d.y!=1))continue;
     c=mix(c,(k<2?S0:S1)*(k==0?.72:k==1?.88:1.)+(k<2?vec3(0):uSunC*.12),(k==0?.55:k==1?.80:.95)*(w==3&&d!=ivec2(1)?.75:1.));gInk=false;}}
   // it drifts up on the ledge outside, higher in the corners, and a thin line lies on the bar of the window. Ferns of ice grow from the lower corners of the panes
   if(uSnow.y>.03){float side=1.-min(smoothstep(0.,46.,gx-138.),min(smoothstep(0.,46.,476.-gx),smoothstep(0.,26.,abs(gx-262.)))),hh=uSnow.y*(q.y>200?3.2+2.6*vn(vec2(gx*.045,3.))+5.*side*side:1.6);
    for(int i=1;i<11;i++){if(float(i)>hh+.5)break;if(idAt(qp+ivec2(0,i))==10){float o_=clamp((float(i)+1.2)/(hh+.5),0.,1.);c=mix(S1*.52,S1,smoothstep(.45,1.,o_));gInk=false;break;}}
    float lo=smoothstep(150.,252.,gy),e=side*lo*uSnow.y,fe=abs(fract((gx*.7+gy*.45)*.11+vn(vec2(gx,gy)*.10)*1.6)-.5)*2.;if(e>.05&&vn(vec2(gx,gy)*.33)*.55+fe*.55<e*1.05){c=mix(c,S1*.85,.18+.34*e);gInk=false;}}}
#ifndef LEAN
  if(uWet>.05&&uFall>.5){for(int k=0;k<2;k++){int w=k==0?19:27,cx=q.x/w;if(k==1&&q.x>255)break;float T=mix(.9,2.6,hs(ivec2(cx,71+k))),ph=uT/T+hs(ivec2(cx,72+k));float am=k==0?uWet*(.25+.75*min(uRain*2.,1.)):uWet*.55;if(hs(ivec2(cx,int(ph)+73))>am||q.x-cx*w!=3+int(hs(ivec2(cx,int(ph)*3))*float(w-6)))continue;float t=fract(ph)*T,y=(k==0?57.:110.+90.*hs(ivec2(cx,int(ph)+9)))+190.*t*t,l=1.+18.*t;if(gy<y&&gy>y-l)c=mix(c,max(c,rl),.55);}
   // splashes on the ledge outside and on the rail
   int by=q.y<200?0:idAt(qp+ivec2(0,1))==10?1:idAt(qp+ivec2(0,2))==10?2:0;float ry=gy-(CY+67.);if(ry>3.6&&ry<=5.5)by=ry>4.6?1:2;if(by>0&&uRain>.03){float t=floor(uT*11.)+floor(gx/3.)*.37;if(hs(ivec2(q.x/2+int(t)*7,int(t)*13+by))<uRain*(by==1?.20:.07))c=mix(c,rl*1.25,.75);}}
#endif
  // the lit room in the pane. Both faces of the glass mirror it, so it is doubled; it only shows where the view is darker, and water breaks it up
  if(uGh>.01&&!dr){ivec2 g=q-ivec2(240,160)-uGhP;if(uWet>.05)g.x+=int(round((vn(vec2(q.x/3,q.y)*vec2(.5,.23))-.5)*7.*uWet));vec3 r=vec3(0);if(g.x>1&&g.y>0&&g.x<260&&g.y<112)r=texelFetch(uGho,g,0).rgb+texelFetch(uGho,g-ivec2(3,1),0).rgb*.5;
   vec2 m=max(abs(vec2(q-uGhP)-vec2(292.,229.))-vec2(40.,24.),0.);r+=(uScrC[0]+uScrC[1]+uScrC[2])*.15*exp(-length(m)/15.)*smoothstep(0.,5.,length(m));
   r*=uGh*(1.-.65*gs.g)/(1.+9.*dot(c,vec3(.3,.5,.2))*uExp);if(r.r>c.r*.7+.004/uExp){gInk=false;gLeaf=false;}c+=r;}
  // dust and old drops on the pane, lit by what stands behind them. Water hides them; they stay away from the name
  if(uDirt>.01){float ls=length(vec2(q)-uSunPx),lm=length(vec2(q)-uMoonPx),lb=length(vec2(q)-uBoltP.xy);vec3 k=uSunB*uDirt*exp(-ls/75.)*.055*(1.+.8*smoothstep(.45,.12,uSunD.y))*(1.-uNight)+vec3(.30,.34,.50)*uMoonK*uNight*exp(-lm/34.)*.085*uDirt+vec3(.5,.5,.62)*uBolt*exp(-lb/80.)*.30;
   if(dot(k,vec3(1))>.004)c+=k*dirt(vec2(qp))*((q.x<258&&q.y<100)?.0:1.);}
  // the pane itself: a fine mist lifts the view a little, water gathers at its lower edge, and the beads
  if(uGlsOn>.5&&!dr){c=mix(c,rl*.62,gs.g*(.05+.07*smoothstep(225.,252.,gy)));}
  if(dr){if(gs.r<.5)c*=mix(.30,1.,gs.r*2.);else c=mix(c,max(c*1.25,rl*1.25+c*.35),(gs.r-.5)*2.*(gs.a<.3?.62:1.));gInk=false;}
  o=vec4(c,gInk?gLeaf?gWood?-3.:-2.:-1.:0.);return;}
#endif
#endif
#else
 if(kind!=2)discard;}int id=idAt(q);
 vec3 alb=texelFetch(uGeo,q+ivec2(GX,GY+gO*3*GH),0).rgb;alb*=alb;vec4 nn=texelFetch(uGeo,q+ivec2(GX,GH+GY+gO*3*GH),0);vec3 n;n.xy=nn.xy*2.-1.;n.z=1.-abs(n.x)-abs(n.y);if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);
 // the two switches of the socket: on, the upper end is in and shows its red mark; off, the lower end is in. uSock: left, right, and the power of the screen
 float neon=0.;
 // the picture on the wall shows the other view; a click on it changes the two
 if(id==10&&q.x<36){ivec2 w=ivec2(q.x-12,147-q.y);if(abs(w.x)<=22&&abs(w.y)<=31){float x=float(w.x),y=float(w.y);vec3 a=mix(vec3(.40,.24,.24),vec3(.17,.14,.28),clamp((y+8.)/34.,0.,1.));if(length(vec2(x+6.,y-14.))<6.)a=vec3(.62,.32,.16);if(y<-9.)a=mod(y+x*.13,3.)<1.?vec3(.24,.20,.34):vec3(.15,.14,.27);
   if(uView<1){bool c=false;for(int i=0;i<2;i++){float X=x-(i==0?-9.:8.),t=i==0?9.:13.;c=c||y>-14.&&y<2.&&(X==-3.||X==3.)||y>=2.&&y<t&&abs(X)<=(t-y)*.18||y==2.&&X>-7.&&X<11.||y>2.&&y<t&&abs(X-(t-y)*.85)<.6;}if(c)a=vec3(.10,.17,.36);if(y<=-14.){int h=(w.x+40)/4*7+(w.y+60)/3;h=(h*5+h/3)%4;a=y<-28.?vec3(.09,.08,.14):h==0?vec3(.48,.17,.12):h==1?vec3(.13,.24,.42):h==2?vec3(.50,.31,.12):vec3(.14,.32,.28);}}
   else if(uView<2){int h=(w.x+40)/11,u=(w.x+40)%11;if(y<8.)a=u==0?vec3(.50,.42,.40):h==2?vec3(.30,.46,.52):h==3?vec3(.52,.30,.36):h==4?vec3(.50,.42,.26):vec3(.34,.46,.34);if(y>=8.&&y<14.)a=mod(x,2.)<1.?vec3(.42,.18,.12):vec3(.34,.13,.10);if(y>-6.&&y<4.&&u>1&&u!=4&&u!=7)a=vec3(.14,.17,.26);if(y<-12.&&y>-24.&&u>1)a=vec3(.13,.09,.13);if(y<-25.)a=vec3(.22,.20,.26);}
   else{float R=length(vec2(x+11.,y+2.));if(abs(R-7.)<.8||R<1.||y<-2.&&y>-12.&&abs(abs(x+11.)-(-2.-y)*.5)<.6)a=vec3(.50,.40,.56);if(y>-12.&&y<8.&&x>1.&&x<20.&&mod(x-1.,7.)<4.)a=vec3(.12,.12,.25);if(y>=8.&&y<=10.&&x>-3.&&x<22.)a=vec3(.54,.47,.50);if(y<-18.)a=mod(y+40.,4.)<1.?vec3(.40,.16,.14):mod(x+40.,5.)<1.?vec3(.22,.18,.27):vec3(.50,.45,.46);}
   alb=a;}}

 // and so does the photo on the desk, as small as it is
 if(id==12&&abs(q.x-${PHOTO[0]})<9&&abs(q.y-${PHOTO[1]})<12&&alb.b>alb.r*.6){float x=float(q.x-${PHOTO[0]}),y=float(${PHOTO[1]}-q.y);vec3 a=mix(vec3(.80,.50,.36),vec3(.30,.34,.56),clamp((y+3.)/11.,0.,1.));if(y<-3.)a=vec3(.20,.30,.42);
  if(uView<1){if(y<=-6.)a=(int(x+30.)/3+int(y+30.)/2)%3==0?vec3(.60,.18,.12):(int(x+30.)/3+int(y+30.)/2)%3==1?vec3(.14,.32,.52):vec3(.66,.42,.14);if(x==0.&&y<6.&&y>-6.||y==0.&&abs(x)<6.||y>0.&&y<6.&&abs(abs(x)-(5.-y))<.6||x==-3.&&y<0.&&y>-6.)a=vec3(.08,.12,.30);}
  else if(uView<2){int h=(q.x+3)/5,u=(q.x+3)%5;if(y<5.)a=h%3==0?vec3(.88,.48,.66):h%3==1?vec3(.95,.82,.55):vec3(.50,.76,.86);if(y>=3.&&y<6.)a=vec3(.70,.28,.18);if(y>-3.&&y<2.&&(u==1||u==3))a=vec3(.16,.26,.42);if(y<-5.&&y>-9.&&u>0)a=vec3(.20,.12,.16);if(y<=-9.)a=vec3(.34,.32,.38);}
  else{if(abs(length(vec2(x+3.,y+1.))-2.8)<.55||y<-3.&&y>-6.&&abs(x+3.)==1.)a=vec3(.42,.20,.46);if(y>-5.&&y<4.&&x>1.&&x<7.&&mod(x,2.)==0.)a=vec3(.16,.15,.30);if(y==4.&&x>0.)a=vec3(.88,.82,.78);if(y<-6.)a=vec3(.24,.36,.22);}
  alb=a;}
 if(id==10&&q.x>373&&q.x<412&&q.y>357&&q.y<383)alb*=1.75; // it stands in the darkest place of the room, and white plastic must not turn into wood there
 if(id==10&&q.y>364&&q.y<369)for(int i=0;i<2;i++){int a=q.x-(i==0?383:399),b=q.y-365;if(a>=0&&a<3){bool on=(i==0?uSock.x:uSock.y)>.5;alb=on?b==0?vec3(.72,.05,.03):b==3?vec3(.90,.86,.80):vec3(.66,.62,.58):b==0?vec3(.92,.88,.82):b==3?vec3(.10,.08,.10):vec3(.50,.46,.45);if(on&&b==0)neon=1.;}}
 // the desk calendar: a page on rings, with a red strip, the weather as a picture and the days in rows. uBar: the middle of its upper edge, which page, and how many points the foot of the page is up when somebody has touched it; the next page lies below
 if(id==12&&abs(float(q.x)-uBar.x)<13.&&abs(float(q.y)-uBar.y-9.)<13.){const int A[60]=int[60](0,460,562,0,460,562,0,460,562,0,32,546,260,112,1787,248,112,260,546,32,0,112,508,1020,1022,2047,2047,1022,0,0,112,508,1022,2047,1022,0,0,0,0,0,112,508,1022,2047,1022,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0),B[60]=int[60](0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,292,584,146,292,0,0,0,0,0,112,224,496,96,128,32,292,168,112,1022,112,168,292,32,0);
  ivec2 e=q-ivec2(uBar.xy)+ivec2(12,0);int up=int(round(abs(uBar.w)));bool under=e.y>18-up;if(up>0&&!under)e.y=int(float(e.y)*18./float(18-up)+.5);
  if(e.x>=0&&e.x<24&&e.y>=0&&e.y<19){alb=under?vec3(.44,.39,.33):e.y>0&&e.y<4?vec3(.50,.045,.05):e.y==18||e.x==23?vec3(.46,.40,.33):vec3(.74,.68,.58);if(e.y==0)alb=(e.x&3)==1||(e.x&3)==2?vec3(.10,.08,.10):vec3(.60,.55,.48);
   ivec2 k=e-ivec2(2,6);int g=int(uBar.z);if(!under&&k.x>=0&&k.x<11&&k.y>=0&&k.y<10){int b=1<<(10-k.x);if((A[g*10+k.y]&b)!=0)alb=g==1?vec3(.72,.22,.02):g==0?vec3(.34,.24,.20):g==4?vec3(.13,.10,.20):vec3(.25,.27,.40);if((B[g*10+k.y]&b)!=0)alb=g==4?vec3(.74,.40,.02):vec3(.05,.17,.45);}
   if(!under&&e.x>14&&e.x<22&&(e.x&1)==1&&e.y>5&&e.y<16&&(e.y&1)==0)alb=e.x==21?vec3(.58,.09,.07):vec3(.30,.26,.27);}}
 // the face, pixel by pixel: closed eyes, nose, mouth, and one eye that opens
 if(id==3&&q.x<390&&q.y>282&&q.y<296){bool two=uCatB.w>.3||uFx.w>.5||uCat.z>.9;for(int k=0;k<2;k++){ivec2 e=q-(k==0?ivec2(379,287):ivec2(365,290));if(e.x<0||e.x>5)continue;bool op=k==0?uCat.z>.35||two:two;
   if(!op){if(e.y==(e.x==5?0:e.x==0||e.x==4?1:2))alb=vec3(.035,.012,.010);continue;}e.y+=e.x>3?1:0;
   int up=uCat.z>.7||two?-1:0,pu=2+int(round(uCat.w));if(e.y==up-1&&e.x>0&&e.x<5||e.y==3&&e.x>0&&e.x<5)alb=vec3(.035,.012,.010);
   if(e.y>=up&&e.y<=2&&!((e.y==up||e.y==2)&&(e.x==0||e.x==5))){o=vec4(itm(toLin(e.x==pu||e.x==pu+1&&two?vec3(.09,.06,.08):e.y==2?vec3(.243,.455,.282):vec3(.525,.937,.675))*mix(1.,.8,uNight)),-1.);return;}}}
 float iz=invZ(q);vec3 P=posAt(vec2(q),iz),V=normalize(EYE-P);float ang=bay(qs)*6.283;bool news=false;float nsh=1.;
#if GX>99
 // the rings of the curtains slide on the rod: nine to each, spread over the width that the cloth has now
 if(q.y<22){vec2 w=EYE.xy+vec2(float(q.x)+.5-CX,CY-float(q.y)-.5)*(2.855/F),e=clEd(2.42);bool l=w.x<e.x;float L=l?e.x-CLL:CLR-e.y,s=l?w.x-CLL:CLR-w.x;if(s>0.&&s<L&&abs(w.y-2.430)<.021&&abs(fract(s/L*9.)-.5)*L/9.<.0088){alb=vec3(.62,.42,.22)*(w.y>2.436?1.5:.8);n=normalize(vec3(0,.6,.8));}}
#endif
 if(id==2&&P.y>.735&&P.y<.75){vec2 l=nLoc(P.xz);vec2 b=abs(l)-NH;float ed=max(b.x,b.y);if(ed<0.){news=true;vec2 u=l/NH*.5+.5;alb=toLin(texelFetch(uNews,ivec2(u*vec2(72.,18.))+ivec2(0,uPage.x>.001?18:0),0).rgb);
    // the sheets lie a little apart at the front edge; the fold and old creases catch the light
    n=normalize(vec3(.05*sin(l.x*38.)+.10*smoothstep(.006,0.,abs(l.x-.012))*sign(l.x-.012),1.,.06*sin(l.y*47.+l.x*9.)));if(l.y>NH.y-.0085)alb*=l.y>NH.y-.0042?.52:.80;if(uPage.x>.001){float xc=NH.x*2.*(1.-uPage.x)-NH.x;nsh=1.-.55*smoothstep(-.012,.0,l.x-xc)*smoothstep(.055,.0,l.x-xc);}}
   else if(ed<.016)nsh=1.-.45*exp(-ed/.0055)*(l.y>0.||l.x<0.?1.:.6);
   for(int i=0;i<5;i++)if(uDrops[i].z<1.&&uDrops[i].z>0.){float r=length(P.xz-MG.xz-uDrops[i].xy);if(r<.0062)alb*=mix(.30,1.,smoothstep(.2,1.,uDrops[i].z));}}
 vec3 irr=lay(0,q)*uSky[0]+lay(1,q)*uSky[1]+lay(2,q)*uSky[2];irr+=(lay(3+uSunI.x,q)*uSunW.x+lay(3+uSunI.y,q)*uSunW.y)*uSunB;irr+=(lay(12+uLampI.x,q)*uLampW.x+lay(12+uLampI.y,q)*uLampW.y)*uLampB;
 vec3 sc=lay(15,q)*uScrC[0]+lay(16,q)*uScrC[1]+lay(17,q)*uScrC[2];irr+=sc;
 // soft light that comes back from the room behind the viewer: cool by day, warm from the lamp at night
 if(id!=1&&id!=2&&id!=8&&id!=14){float f=max(dot(n,normalize(vec3(-.25,.35,1.))),0.)*(id==10?.30:1.);float low=dot(uSunC,vec3(.33))*(1.-uNight);irr+=(uLampC*.16+uSky[2]*.10+vec3(.20,.21,.42)*(.10+.42*low))*f*(id==3?1.:.8);}
 if(id==3||id==13||id==7)irr+=vec3(.10,.95,.34)*uFlash*(id==3?.16*max(dot(n,normalize(vec3(-1.,.25,.25))),0.)+.05*max(n.z,0.):.10*max(n.y,0.));
 // below the desk top: what the lamp, the screen and the sky throw back from the room, so that the wood and the boards still show
 if(P.y<.76&&(id==2||id==14||id==12||id==13||id==6||id==11)){float w=smoothstep(.75,.62,P.y)*(id==11?smoothstep(.75,.15,P.y)*.5:1.),up=mix(.50,1.,smoothstep(0.,.7,P.y));irr*=1.+.5*w;irr+=(uLampC*vec3(.075,.062,.055)+(uSky[0]+uSky[1])*.045+uSky[2]*.045+dot(uSunC,vec3(.33))*vec3(.07,.045,.045)+uScrC[1]*.17+vec3(.005,.005,.010))*w*up*(.40+.60*max(n.z,n.y));}
 if(id==13&&P.y<.72)irr*=.45;
#if GX>99
 // the wide room: beyond the curtains the walls live from the light that the cloth, the desk and the room behind the viewer throw back
 if(id==1)alb*=mix(vec3(1.07,.89,1.05),vec3(1.12,.82,1.12),uNight);
 if(P.x<-1.2||P.x>1.45||id==1){float dk=P.y<.76&&abs(P.x)<1.4?.22:1.,w=dk*smoothstep(3.0,.2,max(abs(P.x)-1.2,0.)*1.15+max(P.y-1.7,0.)*.55),l=length(uLampP-P);irr+=((uSky[0]+uSky[1])*.10+uSky[2]*.16+dot(uSunC,vec3(.33))*vec3(.085,.060,.055)*(1.-.7*uNight)+vec3(.013,.013,.030))*(id==1?.46*dk+.20*w:.35*dk+.65*w)*max(n.z,.45)+dk*uLampC*vec3(.27,.23,.24)/(1.+1.5*l*l);}
#endif
#if GX>99
 // a plain wall takes the brightness of the light and little of its hue: else the palette makes rings of brown, plum and slate
 if(id==1&&(P.x<-1.2||P.x>1.45))irr=mix(vec3(dot(irr,vec3(.3,.55,.15)))*vec3(1.08,.93,1.06),irr,.12);
#endif
 // One key light, and the desk is where it falls. Bounced light dies quickly towards the walls and corners, so the room sinks into plum; what stands there keeps a thin rim of the window
 float fo;{vec3 w=(P-vec3(.22,.86,.55))*vec3(P.x<.22?.66:.78,P.y>1.1?.62:.95,.55);fo=1.-smoothstep(.42,1.45,length(w));float tw=smoothstep(.30,.18,uSunD.y)*(1.-uNight*uNight);fo=mix((id==1?mix(.13,.22,uNight):mix(.20,.34,uNight))+(id==1?.03:.14)*tw,1.+.55*tw+1.1*uNight*step(uLampC.r,.001),fo*fo);}irr*=fo;bool big=id==9&&(P.x>1.2||P.x<-1.5);
#if GX>99
 // the two large plants. The window stands behind them: a thin leaf lets its light through, yellow-green, and the veins stay dark in it; the baked light has the shadow of one leaf on the other. Its upper side is waxy
 if(big){vec3 dw=normalize(vec3(P.x>0.?.75:-.75,1.6,-.02)-P);float low=smoothstep(.50,.15,uSunD.y)*(1.-uNight),th=smoothstep(-.10,.60,-dot(n,dw)),gz=pow(1.-max(dot(n,V),0.),3.),hl=smoothstep(.72,.97,dot(reflect(-V,n),dw));
  irr=mix(irr,vec3(dot(irr,vec3(.35,.5,.15)))*vec3(.96,1.04,.74),.88*low);irr*=(1.45+th*mix(.45,2.4,low))*mix(1.,.8,uNight);alb=mix(alb,alb*vec3(1.75,1.45,.42),th*(.30+.70*low)*(1.-uNight));irr+=((uSky[0]+uSky[1])*.42+uSky[2]*.25)*(hl*.9+gz*.35)*(1.-.4*uNoon);}
#endif
 alb=mix(vec3(dot(alb,vec3(.35,.5,.15)))*vec3(1.04,.92,1.08),alb,id==3||id==5||big?1.:min(1.,.55+.6*fo));if(id==8)irr*=mix(.16,1.,smoothstep(.04,.80,P.y));
 if(id==9||id==12||id==15||id==13||id==2&&P.x>1.3){float e=pow(1.-max(dot(n,V),0.),3.)*smoothstep(-.35,.5,dot(n,normalize(vec3(-sign(P.x)*1.,.55,-.35))))*(1.-fo);irr+=e*((uSky[0]+uSky[1])*1.0+uSky[2]*.55+uLampC*.22+vec3(.05,.06,.11)*uNight);}
 // the floor throws warm light up the foot of the wall
 if((id==1||id==10)&&P.y<.75)irr+=(dot(uSunC,vec3(.33))*vec3(.115,.060,.040)*(1.-uNight)+uLampC*vec3(.085,.040,.024))*exp(-P.y/.17)*smoothstep(1.7,.6,abs(P.x-.15));
#if GX>99
 // the edges of the shelves catch the window, more at the end that is near it
 if(id==2&&P.x>1.55&&P.y>1.){float e=min(abs(P.y-1.543),abs(P.y-1.123));irr+=smoothstep(.0062,.002,e)*((uSky[0]+uSky[1])*.55+uSky[2]*.35+uLampC*.10+vec3(.03,.036,.07)*uNight)*smoothstep(2.5,1.6,P.x);}
 // glazed clay: one long light of the window on the side that looks to it
 if(id==15&&P.x>1.2){vec3 r=reflect(-V,n);irr+=smoothstep(.55,.95,dot(r,normalize(vec3(-.8,.25,-.45))))*mix(vec3(dot(uSky[0]+uSky[1],vec3(.12))),(uSky[0]+uSky[1])*.40+uSky[2]*.30,.35+.65*uNoon);}
#endif
 // a low sun stands behind the cat: the side to the viewer goes into a cool red, the sill behind it a step darker, and the light runs along its back
 float lo=smoothstep(.30,.18,uSunD.y)*(1.-uNight)*step(dot(uLampC,vec3(1)),.5);if(id==3){irr*=mix(vec3(1.),alb.b>.30?vec3(.62,.50,.60):vec3(.50,.37,.72),lo);irr+=uSunC*lo*vec3(.40,.27,.08)*smoothstep(.42,.72,P.x)*smoothstep(-.1,.8,n.x+.35*n.y);} // and the lit wood beside it throws gold on hip and tail
 if(id==10&&P.y<.83&&P.x>0.)irr*=1.-.42*lo;
 // the window behind the cat: a thin cool edge, by lightning a hard one
 bool thin=id==3&&q.y<286&&alb.b>alb.g*.62&&alb.r>.4;if(id==3)irr+=((uSky[0]+uSky[1])*.20+uSky[2]*.12)*(uLampC.r>.001?.35:1.)*halo(n,V,normalize(vec3(.15,.55,-1.)))*(1.-.4*uNoon);
 if(id==3)irr*=mix(vec3(1.),vec3(1.05,1.,.80),smoothstep(.25,.5,alb.b)); // cream fur stays cream under a blue sky
 irr*=nsh;vec3 spec=vec3(0);float rough=id==2?.30:id==7?.16:id==4?.28:id==6?.25:id==13?.35:id==9?.35:id==10?.42:id==15?.35:.6,sp=id==2||id==4||id==7||id==6?1.:id==9||id==10||id==13||id==15?.7:0.;if(news){sp=0.;rough=.6;}
 // under the glass: less light close to it, and a faint wet ring
 if(id==2&&P.y>.735){vec2 m=P.xz-MG.xz;float r=length(m);if(r<.12){irr*=1.-.74*exp(-max(r-.034,0.)/.015);float w=smoothstep(.0045,.0015,abs(length(m-vec2(.010,.012))-.0365))*step(.035,r);alb*=1.-.45*w;irr*=1.+.25*w;}}
 if(dot(uSunC,vec3(1))>.0005){float nl=dot(n,uSunD);vec3 sC=uSunC*mugT(P,uSunD);if(big)sC=mix(sC,vec3(dot(sC,vec3(.35,.5,.15)))*vec3(1.15,1.,.45),.72);float tr=id==8?.62:id==9?.55:0.;bool fur=id==3||id==11||id==7;float v=0.;if(nl>0.||tr>0.||fur){vec3 B=nl>0.?n:-n;v=sunVis(P+B*(nl>0.?.004:.0)+uSunD*(tr>0.?.028:fur?.022:.008),ang);if(id!=8)v*=curtain(P,uSunD);v*=glassSun(P);}
  float fl=pow(max(nl,0.),.68)+tr*max(-nl,0.)*(id==8?1.:.9);if(fur){float nv=1.-max(dot(n,V),0.);fl=max(fl,max(nl+.25,0.)/1.25);irr+=sC*v*(id==3?halo(n,V,uSunD)*(2.+8.*lo):1.5*pow(nv,2.2)*smoothstep(-.75,.35,nl));if(id==3){fl*=1.-.45*lo;if(thin)irr+=sC*v*vec3(1.5,.42,.24)*max(-nl,0.);}}
  irr+=sC*fl*v*(id==2?mix(.46-.24*smoothstep(.60,.80,P.x),.52,smoothstep(.15,.40,uSunD.y)):1.)*(id==9&&nl<0.?vec3(.9,1.1,.3):vec3(1));
  if(id==3)irr+=sC*v*sheen(n,V,uSunD,P)*(1.-.6*uNoon);
  if(sp>0.&&nl>0.){vec3 h=normalize(uSunD+V);float a=rough*rough;if(id==2)a*=.8+.7*vn(P.xz*vec2(9.,170.));float nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.,D=a*a/(PI*d*d),fr=.04+.96*pow(1.-max(dot(V,h),0.),5.),nv=max(dot(n,V),.05),g=1./max(4.*max(nl*(nv*(1.-a*.5)+a*.5),nv*(nl*(1.-a*.5)+a*.5))*1.,.02);spec+=sC*PI*min(D*fr*g*nl,.60)*sp*v*mix(.12,.30,smoothstep(.40,.12,uSunD.y))*(id==2?mix(1.,.16,lo*smoothstep(.60,.80,P.x)):1.);}}
 if(uLampC.r>.001){vec3 d=uLampP-P;float l=length(d);d/=l;vec3 lC=uLampC*mugT(P,d);if(big)lC=mix(lC,vec3(dot(lC,vec3(.35,.5,.15)))*vec3(1.1,1.,.6),.45);float nl=dot(n,d);if(id==3){float e=lampPro(P)*lampVis(P+n*.004+d*.016,ang);irr+=lC*e*(halo(n,V,d)*.85+sheen(n,V,d,P)*.55);if(thin)irr+=lC*e*vec3(1.5,.42,.24)*.6*max(-nl+.25,0.);}if(id==3)nl=(nl+.2)/1.2;if(id==8||id==9)nl=max(nl,-nl*.5);if(id==9&&dot(n,d)<0.)lC*=vec3(1.7,1.75,.45);if(nl>0.){float v=lampVis(P+n*.004,ang),e=lampPro(P)*v*(id==1||id==10?.42:1.);irr+=lC*e*nl;if(sp>0.){vec3 h=normalize(d+V);float a=rough*rough,nh=max(dot(n,h),0.),k=nh*nh*(a*a-1.)+1.,D=a*a/(PI*k*k),fr=.04+.96*pow(1.-max(dot(V,h),0.),5.);spec+=lC*e*nl*min(D*fr*3.1*.6,5.)*sp;}}}
 if((id==2||id==12)&&P.x>.30&&P.x<.78&&P.z>.58&&P.z<.86){float m=1.;for(int i=0;i<7;i++){vec3 a=uTail[i],b=uTail[i+1]-a,w=P-a;float t=clamp(dot(w,b)/dot(b,b),0.,1.);m=min(m,length(w-b*t)-.019);}irr*=1.-.55*exp(-max(m,0.)/.013);}
 // the polished desk mirrors the glass a little, more when the air is wet
 if(id==2&&!news&&P.y>.735&&abs(P.x-MG.x)<.06&&P.z>MG.z&&P.z<MG.z+.2){vec2 e=normalize(P.xz-EYE.xz),m=P.xz-MG.xz;float b=dot(m,e),g=b*b-dot(m,m)+M0*M0;if(g>0.&&b<0.){float t=-b-sqrt(g),y=t*(EYE.y-P.y)/length(P.xz-EYE.xz);vec3 k=y<MB?vec3(.5):y<MB+.020*(1.+3.*uMk)?mix(vec3(.80,.70,.55),vec3(.45,.27,.14),uMk):mix(vec3(.10,.035,.014),vec3(.45,.27,.14),uMk);spec+=k*((uSky[0]+uSky[1])*.20+uLampC*.35+uScrC[1]*.15)*(.30+.35*uWet)*exp(-t/.035);}}
 if(id==3){float l=dot(irr,vec3(.3,.5,.2))*uExp;irr/=1.+.42*max(l-1.1,0.);alb*=mix(vec3(1.),vec3(1.06,.90,.78),smoothstep(1.,3.5,l));}
 // at sunset the cat's side to the room is in the cool light of the room, so that it does not drown in the red desk
 if(id==3){float w=smoothstep(.30,.12,uSunD.y)*(1.-uNight)*smoothstep(.15,-.45,dot(n,uSunD));irr*=mix(vec3(1.),vec3(.66,.86,1.36),w*.6);}
 if(id==11){float rm=pow(1.-max(dot(n,V),0.),2.2)*max(.25+n.y,0.)*(P.y>.445&&P.y<.48&&n.y>.5?.12:1.);irr+=rm*(uLampC*.40*smoothstep(1.5,.3,length(P-uLampP))+(uSky[0]+uSky[1])*.42+uSky[2]*.25+vec3(.030,.034,.060)*uNight);}
 vec3 c=max(alb,vec3(.0025))*irr+spec+vec3(.055,.004,.002)*neon/uExp;if(uHov.x>0.&&(id==int(uHov.x)||id==int(uHov.y))&&(int(uHov.x)!=10||P.y<.26&&P.y>.10&&P.z<.09&&abs(P.x-uHov.w)<.11)&&abs(P.x-uHov.w)<(id==12?.08:.45))c+=uHov.z*((id==3?vec3(.20,.105,.045):vec3(.16,.12,.10))*pow(1.-max(dot(n,V),0.),1.6)+max(alb,.03)*.10);
 if(id==13&&P.y>.735&&P.y<.79&&abs(P.x-KB.x)<.24&&abs(P.z-KB.y)<.095){float d=abs(P.x-KB.x);c+=alb*vec3(.55,.42,1.5)*(uKb.y*exp(-pow((d-uKb.x)/.045,2.))*2.2+uKb.z*.55)+vec3(.05,.035,.14)*uKb.z;for(int i=0;i<4;i++)if(uKeys[i].w>0.&&abs(P.x-uKeys[i].x)<.0105&&abs(P.z-uKeys[i].y)<.0095)c*=uKeys[i].z;}
 if(uBtn.z>.5){ivec2 e=q-ivec2(uBtn.xy);float d=length(vec2(e));if(abs(e.x)<=1&&(e.y==0||e.y==1)){c=e.y==1?vec3(.10,.012,.012)/uExp:mix(vec3(.16,.022,.020),vec3(1.9,.16,.10),uBtn.w)/uExp;}else if(d<9.)c+=(alb+.02)*vec3(1.4,.10,.07)*uBtn.w*exp(-d/2.6)/uExp;}
  // the screen has a point of its own for each column (221 is its left edge), so no letter loses a stroke
 if(id==5){int y0=int(floor(CY+(EYE.y-1.197)*F*iz+.5));ivec2 st=ivec2(clamp(q.x-221,0,111),clamp(q.y-y0,0,61));vec4 s=texelFetch(uScr,st,0)*uSock.z;if(s.a>.5){o=vec4(itm(min(toLin(s.rgb)*uScB,1.)*.93),-iz-40.);return;}c=c*.8+toLin(s.rgb)*.9/uExp;}
 // above the window no light comes in: rail, curtains and wall sink into the dark together, so the frame of the sign-in page has a quiet top
#if GY>0
 c*=mix(.03,1.,smoothstep(0.,74.,float(q.y)));
#endif
 o=vec4(c*uExp,id==3?iz+10.:id==1?iz+20.:id==4||id==5||id==16?iz+40.:iz);
#endif
#endif
#endif
}`;
// The room is two programs: the wood with the cat (near: 2 and 3), and all others. Where an object cannot come the compiler drops what belongs to it, so each is built sooner than one for all. Wood and cat were two; together they take hardly longer to build than one of them
export const room=near=>{const a='if(kind!=2)discard;}int id=idAt(q);',i=SCENE.indexOf(a),[ids,no]=near?[/\bid(==|!=)(?![23]\b)\d+\b/g,'id!=2&&id!=3']:[/\bid(==|!=)[23]\b/g,'id==2||id==3'];return SCENE.slice(0,i)+a+`if(${no}){discard;return;}`+SCENE.slice(i+a.length).replace(ids,(_,o)=>o=='!=')};
// Light in the air: a few steps along the ray with shadow tests.
export const AIR=HEAD+COMMON+`uniform int uSteps;uniform float uDust,uShaft;uniform vec4 uFl;uniform vec2 uRayPx;uniform sampler2D uTree;out vec4 o;
bool onCl(vec2 q){vec2 w=EYE.xy+vec2(q.x+.5-CX,CY-q.y-.5)*(2.855/F),e=clEd(w.y);return w.x<e.x&&w.x>CLL||w.x>e.y&&w.x<CLR;}
void main(){ivec2 p2=ivec2(gl_FragCoord.xy);ivec2 q=p2*2+ivec2(uCrop);q=clamp(q,ivec2(-GX,-GY),ivec2(GW-GX-1,575));ivec2 pn=ivec2(uCSh),g0=clamp(q+ivec2(uPar),ivec2(-GX,-GY),ivec2(GW-GX-1,575));int id=idAt(g0);float iz=invZ(g0);if((id==0||iz<.351)&&onCl(vec2(q+pn))){id=8;iz=.35;}float z=id==0?3.08:1./iz;vec3 E=posAt(vec2(g0),1./z),d=E-EYE;float t0=clamp(.95/(-d.z),0.,1.);float J=float(((p2.x&3)*4+(p2.y&3)*7)%16)/16.;
 vec3 a=vec3(0);float L=length(d)*(1.-t0),dt=L/float(uSteps);vec3 r=normalize(d);float cs=dot(r,uSunD);float ph=.22+2.6*pow(max(cs,0.),14.)+.55*pow(max(cs,0.),3.);
 for(int i=0;i<uSteps;i++){float k=(float(i)+J)/float(uSteps);vec3 P=EYE+d*mix(t0,1.,k);float dn=.75+.5*vn(vec2(P.x*3.+uT*.05,P.y*4.-uT*.03)+P.z*2.);
  if(uSunC.r+uSunC.b>.002){vec3 s=(uSunM*vec4(P,1)).xyz;if(all(greaterThan(s,vec3(0)))&&all(lessThan(s,vec3(1))))a+=uSunC*ph*dn*SHADE(uSunS,s)*curtain(P,uSunD);}
  if(uLampC.r>.001){float e=lampPro(P);if(e>.001){vec4 c=uLampM*vec4(P,1);vec3 s=c.xyz/c.w*.5+.5;a+=uLampC*min(e,3.)*.34*dn*SHADE(uLampS,s);}}}
 a*=dt*.0125*(1.+.35*smoothstep(.55,.12,uSunD.y)*(1.-.55*uNight));
 if(id==0)a*=.22;
 // Beams. Towards the sun the picture is searched for the frame, the wall and the curtains: they cut the light.
 // So does the crown of the tree, with the gaps that it shows.
 if(uSunC.r+uSunC.b>.002){vec2 dq=uRayPx-vec2(q);float l=length(dq),m=0.,w=0.;vec2 st=dq*min(1.,430./max(l,1.))/20.;for(int i=0;i<20;i++){vec2 s=vec2(q)+st*(float(i)+J);ivec2 k=ivec2(s)+pn;float e=1.-float(i)/40.;if(k.x<-GX||k.x>GW-GX-1||k.y>575||k.y<-GY){w+=e;continue;}int g=k.y<54?1:idAt(k);if(onCl(vec2(k))&&(g==0||invZ(k)<.351)){w+=e;continue;}if(g==0){ivec2 u=k-pn-ivec2(uCrop);m+=e*(all(greaterThanEqual(u,ivec2(0)))&&u.x<int(uSize.x)&&u.y<int(uSize.y)&&texelFetch(uTree,u,0).a>.5?.10:1.);w+=e;}else if(g==8){m+=e*.10;w+=e;}else if(g==10||g==1)w+=e*(g==10&&k.y<270?4.5:.5);}m/=max(w,1.);
  float zf=id==0?.10:id==10?.35:id==8?.55:clamp((z-.6)/1.6,.45,1.15);float low=smoothstep(.66,.16,uSunD.y);
  a+=uSunC*smoothstep(.02,.75,m)*mix(.62,.40,uNight)*(.35*exp(-l/90.)+.65*exp(-l/480.))*.085*zf*low*(1.-.6*uNight);}
 // Shafts: from the sun the ray to this point crosses the crown. Where the crown is open there, a shaft comes down; so each begins at a gap that one can see
 if(uShaft>.01){vec2 dq=vec2(q)-uRayPx;float l=length(dq);vec2 u=dq/max(l,1.);float g=0.,n=0.;for(int i=0;i<12;i++){vec2 s=uRayPx+u*(14.+float(i)*7.);if(length(s-uRayPx)>l)break;ivec2 k=ivec2(s)+pn,t=k-pn-ivec2(uCrop);if(k.x<0||k.y<54||idAt(k)!=0||any(lessThan(t,ivec2(0)))||t.x>=int(uSize.x)||t.y>=int(uSize.y))continue;n+=1.;g+=1.-step(.5,texelFetch(uTree,t,0).a);}
  float e=n>2.?smoothstep(.34,.62,g/n):0.;a+=uSunC*e*uShaft*.095*(.5+vn(vec2(float(q.x)*.022-uT*.10,float(q.y)*.045+uT*.02)))*smoothstep(60.,150.,l)*exp(-l/330.)*smoothstep(345.,270.,float(q.x))*smoothstep(.45,.75,u.y)*(id==0?.55:1.);}
 a*=uDust;
 // the panel stays dark: the light in front of it is one soft patch
 if(id==4||id==5){vec2 g=vec2(g0)-vec2(320.,226.);a*=.14+.62*exp(-dot(g,g)/420.);}
 // The lens: a soft glow, a short streak and two very faint soft ghosts on the line through the middle. Leaves, bars and walls before the sun cut it by the part they cover
 if(uFl.x>.01){float v=0.;for(int i=0;i<9;i++){float t=float(i)*2.4;vec2 s=uRayPx+vec2(cos(t),sin(t))*sqrt(float(i))*2.7;ivec2 k=ivec2(s)+pn,e=k-pn-ivec2(uCrop);if(k.x<-GX||k.y<-GY||k.x>GW-GX-1||k.y>575||idAt(k)!=0)continue;if(all(greaterThanEqual(e,ivec2(0)))&&e.x<int(uSize.x)&&e.y<int(uSize.y)&&texelFetch(uTree,e,0).a>.5)continue;v+=1./9.;}
  if(v>.02&&q.x<505&&q.y<300){vec2 c=vec2(306.,158.)+uFl.zw,D=c-uRayPx,p=vec2(q)-uRayPx;float l=length(p);vec3 sc=uSunC*pow(max(dot(uSunC,vec3(.33)),1e-3),-.65);vec3 f=sc*(exp(-l/24.)*.050+exp(-abs(p.y+p.x*.05)/1.6)*exp(-abs(p.x)/60.)*.045);
   float g1=length(vec2(q)-c+D*.42),g2=length(vec2(q)-c-D*.06);
   f+=dot(sc,vec3(.33))*mix(28.,13.,uNight)*(vec3(.95,.42,.36)*exp(-g1*g1/40.)*.0022+vec3(.55,.34,.90)*exp(-g2*g2/14.)*.0030);
   a+=f*v*uFl.x*smoothstep(505.,470.,float(q.x))*smoothstep(300.,262.,float(q.y));}}
 o=vec4(a*uExp,1);}`;
// The clouds over the strait, marched in kilometres. All stand on one flat base, so that the bases line up towards the horizon. uTy: height of the towers, anvil, wind side of a storm, base.
// r light of the sun, g light of the sky (higher is brighter), b distance, a what shines through. The large shape has a copy in scene.js (sunThrough), which dims the room
export const CLOUD=HEAD+`precision highp sampler3D;uniform sampler3D uN;uniform vec3 uL;uniform vec4 uTy;uniform float uCT,uDr,uCov,uSt;uniform vec2 uOut;out vec4 o;
float N(vec3 p){return textureLod(uN,p,0.).r;}
// round billows with sharp creases between them
float puff(float n){return min(abs(n-.5)*3.6,1.);}
float den(vec3 p,bool fine){float y=(p.y-uTy.w)/uTy.x;if(y<0.||p.y>4.7)return 0.;vec3 w=p+vec3(uDr*.055,0,-uDr*.012);
 float c=min(((N(vec3(w.x*.043,.5+uCT*.0007,w.z*.040))*.50+N(vec3(w.x*.115+.3,.2,w.z*.10))*.50-uCov)*4.6)+uTy.z*p.x/max(-p.z,1.)*2.2,1.15)-(1.-uSt)*1.6*smoothstep(11.5,8.5,-p.z);
 float s=c-y*(.50+.62*y);
 if(uTy.y>.01){vec3 a=p-vec3(1.7,0.,-17.);float r=length(a.xz);s=max(s,uTy.y*1.5-.3-max(r/(1.75-.16*p.y)-.2,0.)-smoothstep(3.5,3.9,p.y)*2.);s=max(s,(uTy.y*1.1-.1-length((p-vec3(2.3,3.72+.10*abs(p.x-1.7)*.4,-17.))/vec3(4.4,.40,4.)))*1.6);}
 if(s<-.62)return 0.;float e=smoothstep(0.,.10,y)*(1.-.55*step(.01,uTy.y)*smoothstep(3.0,3.5,p.y));
 s+=(puff(N(w*vec3(.20,.25,.20)+vec3(0,-uCT*.006,0)))-.42)*.62*e;
 if(fine)s+=(puff(N(w*.55+vec3(0,-uCT*.012,0)))-.42)*.30*e+(puff(N(w*1.35+vec3(.3,-uCT*.02,0)))-.42)*.15*e;
 return clamp(s*11.,0.,1.)*smoothstep(0.,.05,y);}
void main(){vec2 q=vec2(84.,0.)+gl_FragCoord.xy/uOut*vec2(480.,208.);vec3 d=vec3((q.x+.5-328.)/460.,(178.-q.y-.5)/460.,-1.);if(d.y<.012){o=vec4(0,0,0,1);return;}
 float top=uTy.y>.01?4.6:min(uTy.w+uTy.x*1.35,4.6),s0=max(mix(8.6,4.6,uSt),uTy.w/d.y),s1=min(34.,top/d.y);if(s1<=s0){o=vec4(0,0,0,1);return;}ivec2 g=ivec2(gl_FragCoord.xy);float J=float((g.x&1)*2+(g.y&1)*(3-(g.x&1)*2))/4.;
 // steps grow with the distance, as a point of the picture does
 const int M=54;float T=1.,k=pow(s1/s0,1./float(M)),s=s0*pow(k,J),cs=dot(normalize(d),uL);vec3 a=vec3(0);vec3 L=normalize(vec3(uL.x*2.,uL.y*.8+.34,uL.z*.30+mix(.40,1.,smoothstep(.05,.40,uL.y))));
 for(int i=0;i<M;i++){float ds=s*(k-1.);vec3 p=d*s;float e=den(p,true);if(e>.01){float od=0.;for(int j=0;j<4;j++){float r=.10*pow(1.95,float(j));od+=den(p+L*r,j<1)*r;}
   float li=exp(-od*6.5)+exp(-od*1.6)*.12,ab=exp(-e*ds*5.5),w=T*(1.-ab),h=clamp((p.y-uTy.w)/1.7,0.,1.);a+=w*vec3(li*(1.-.35*exp(-e*4.)),.12+.88*smoothstep(0.,1.,h),smoothstep(9.,32.,s));T*=ab;if(T<.02)break;}s*=k;}
 float far=smoothstep(.012,.035,d.y);o=vec4(a*far,mix(1.,T,far));}`;
// The pane, one texel for each picture pixel: r shade (.5 clear, below darker, above brighter), g mist, b water, a size. Beads sit in loose groups with dry gaps, many of one pixel, few of three;
// now and then one is heavy enough to run: it stops and starts, bends, takes the others with it and leaves a clean path with a few tiny beads, which fills again
export const GLASS=HEAD+COMMON+`uniform vec2 uGl;uniform sampler2D uWipe;uniform vec3 uRun[4];out vec4 o;
float run(float y,float c,float i){return floor((c+.5)*23.+(vn(vec2(y*.030,c*7.3+i*3.1))-.5)*17.+(vn(vec2(y*.12,c*3.3+i))-.5)*3.5);}
// a bead of n by n whole points: dark above, one bright point below, for it shows the view upside down
void bead(ivec2 d,int n,inout vec4 r){if(d.x<0||d.y<0||d.x>=n||d.y>=(n>3?n+1:n))return;int m=n>3?n:n-1;if(n>2&&(d.x==0||d.x==n-1)&&(d.y==0||d.y==m))return;
 float v=n==1?.66:n==2?(d.y==0?.36:d.x==0?.60:.86):d.y==0?.22:d.y==m?(d.x==n/2?.97:.70):d.x==0?.38:d.x==n-1?.54:.46;r=vec4(v,0,1,float(n)/4.);}
void main(){ivec2 P=ivec2(gl_FragCoord.xy);vec2 p=vec2(P);vec4 r=vec4(.5,0,0,0);float clean=0.;
 for(int k=-1;k<=1;k++){int c=int(floor(p.x/23.))+k;float T=mix(5.,12.,hs(ivec2(c+9,3))),ph=uT/T+hs(ivec2(c+9,4))*7.,i=floor(ph),f=fract(ph);float on=smoothstep(0.,.1,uGl.y*1.05-.06-hs(ivec2(c+9,int(i)+50)));if(on<=0.)continue;
  float st=f*6.,fs=floor(st),w0=.15+.6*hs(ivec2(c+int(fs)*7,int(i)+21)),y=floor((fs+smoothstep(w0,1.,fract(st)))/6.*250.-8.);float x=run(y,float(c),i);int n=hs(ivec2(c+9,int(i)+80))>.35?3:4;bead(P-ivec2(int(x)-1,int(y)-n),n,r);
  float up=y-float(n)-p.y;if(up>0.&&r.b<.5){float X=run(p.y,float(c),i),dx=p.x-X;if(abs(dx)<2.6&&up<130.){clean=max(clean,1.-up/130.);if(dx==0.){float h=hs(ivec2(c*5+int(i),P.y/2));float keep=.55*exp(-up/16.)+.16*exp(-up/70.);if(h<keep)r=vec4((P.y&1)==1?.80:.58,0,1,.2);}}}}
 if(r.b<.5){float grp=smoothstep(.34,.66,vn(p*vec2(.040,.034)+4.)*.6+vn(p*.11+9.)*.4),wet=uGl.x*(.18+1.15*grp);
  if(clean<hs(P/3)*.9+.05){
   {ivec2 g=P/11;float T=mix(9.,24.,hs(g*ivec2(3,5)+7)),ph=uT/T+hs(g+ivec2(7,2))*9.;int i=int(ph);float f=fract(ph);if(hs(g+ivec2(i*13,i*7))<wet*.30){int n=f<.25?1:f<.55?2:3;ivec2 c=ivec2(vec2(hs(g+ivec2(i,91)),hs(g+ivec2(83,i)))*7.99);bead(P-g*11-c,n,r);}}
   if(r.b<.5){ivec2 g=P/4;float T=mix(6.,19.,hs(g+3)),ph=uT/T+hs(g+ivec2(5,8))*9.;int i=int(ph);float f=fract(ph);if(hs(g+ivec2(i*11,i*5))<wet*.34){int n=hs(g+ivec2(i*3,41))>.76&&f>.3?2:1;ivec2 c=ivec2(vec2(hs(g+ivec2(i,17)),hs(g+ivec2(29,i)))*2.99);bead(P-g*4-c,n,r);}}}
  r.g=uGl.x*(.35+.65*grp)*(1.-clean);}
 if(textureLod(uWipe,(p+.5)/vec2(344.,216.),0.).r>.35)r=vec4(.5,0,0,0);
 for(int i=0;i<4;i++)if(uRun[i].z>.3){int n=int(clamp(uRun[i].z+.5,2.,4.));bead(P-ivec2(uRun[i].xy)+n/2,n,r);}
 o=r;}`;
export const BOX=HEAD+`uniform sampler2D uTex;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(uTex,0)-1;o=.25*(texelFetch(uTex,p,0)+texelFetch(uTex,min(p+ivec2(1,0),m),0)+texelFetch(uTex,min(p+ivec2(0,1),m),0)+texelFetch(uTex,min(p+1,m),0));}`;
// before the room is there: only the place of the lamp and the tail, which stays free for the still
export const LAMPM=`#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(0,0,0,-9);}`;
export const LAMPV=HEAD+COMMON+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aK;out vec3 vP,vN;flat out float vK;
void main(){vP=aP;vN=aN;vK=aK;float z=EYE.z-aP.z;vec2 q=vec2(CX+(aP.x-EYE.x)/z*F,CY-(aP.y-EYE.y)/z*F)-uCrop-uPar;gl_Position=vec4(q/uSize*2.-1.,1.-1./z,1.);}`;
export const LAMPF=HEAD+COMMON+`uniform vec3 uSky[3];uniform vec3 uGlow,uMet,uScrC[3];in vec3 vP,vN;flat in float vK;out vec4 o;
void main(){ivec2 px=ivec2(gl_FragCoord.xy),q=px+ivec2(uCrop)+ivec2(uPar);if(q.x>=-GX&&q.x<GW-GX&&q.y>=-GY&&q.y<576&&idAt(q)!=0&&invZ(q)>1./(EYE.z-vP.z)+.006)discard;
 if(vK>2.5){vec3 V=normalize(EYE-vP),n=normalize(vN);float ang=bay(px+ivec2(uPan+uPar))*6.283,nv=1.-max(dot(n,V),0.);vec3 alb=vK>4.5?vec3(.80,.68,.56):mix(vec3(.64,.28,.10),vec3(.37,.13,.042),(vK-3.)*.8);
  vec3 irr=((uSky[0]*max(.25-.75*n.x,0.)+uSky[1]*max(.25+.75*n.x,0.))*.26+uSky[2]*(.12+.20*max(n.y,0.)))*(.55+.45*n.y);float low=dot(uSunC,vec3(.33))*(1.-uNight),f=max(dot(n,normalize(vec3(-.25,.35,1.))),0.);irr+=(uLampC*.16+uSky[2]*.10+vec3(.20,.21,.42)*(.10+.42*low))*f;
  float nl=dot(n,uSunD),v=sunVis(vP+uSunD*.024,ang)*curtain(vP,uSunD);irr+=uSunC*v*(max(pow(max(nl,0.),.68),max(nl+.25,0.)/1.25)+2.*halo(n,V,uSunD));
  vec3 d=uLampP-vP;d=normalize(d);float ll=(dot(n,d)+.2)/1.2;if(ll>0.)irr+=uLampC*lampPro(vP)*lampVis(vP+n*.022,ang)*(ll+.85*halo(n,V,d));irr+=vec3(.10,.95,.34)*uGlow.z*0.;
  o=vec4(alb*irr*uExp,1./(EYE.z-vP.z)+10.);return;}
 // the lamp. Metal has no colour of its own light: it shows the sky, the desk and the lights, in its own tint
 vec3 V=normalize(EYE-vP),n=normalize(vN);bool bar=vK<.1,shd=vK>.9&&vK<1.6,ins=shd&&dot(n,V)<-.08&&dot(vP-uLampP,uLampD)>-.04;if(!bar&&dot(n,V)<0.)n=-n;float ang=bay(px+ivec2(uPan+uPar))*6.283,g=dot(vP-uLampP,uLampD),v=sunVis(vP+uSunD*.03,ang)*curtain(vP,uSunD);
 vec3 F0=vK>.22&&vK<.35?vec3(.66,.63,.58):uMet;float ls=1.-smoothstep(.10,.50,uSunD.y),sd=mix(.62,.15,ls*(1.-uNight));vec3 s0=mix(uSky[0],vec3(dot(uSky[0],vec3(.35,.5,.15))),sd),s1=mix(uSky[1],vec3(dot(uSky[1],vec3(.35,.5,.15))),sd),s2=mix(uSky[2],vec3(dot(uSky[2],vec3(.35,.5,.15))),sd);float day=mix(mix(.36,1.25,ls),1.,uNight);s0*=day;s1*=day;s2*=day;vec3 sky=s0+s1,wood=vec3(.50,.25,.115)*(uLampC*.62*exp(-3.*length(vP.xz-vec2(.55,.60)))+uSunC*.05+sky*.16+s2*.10),room=sky*.045+s2*.10+vec3(.014,.011,.013);
 if(vK>1.6){o=vec4((uGlow*vec3(5.,3.2,1.5)+vec3(.10,.09,.08)*sky)*uExp,1./(EYE.z-vP.z)+60.);return;}
 if(vK>.35&&vK<.5){o=vec4(vec3(.030,.024,.030)*(sky+uSunC*v+uLampC*.1)*uExp,1./(EYE.z-vP.z)+60.);return;}
 if(ins){float w=smoothstep(-.10,.04,g);o=vec4((vec3(.80,.76,.68)*(sky*.10+uSky[2]*.10+uSunC*.05+vec3(.004,.004,.008))+uGlow*vec3(1.9,1.25,.62)*(1.5-.5*w))*uExp,1./(EYE.z-vP.z)+60.);return;}
 vec3 c;if(bar){ // a thin bar: over its round side it sees everything around it
  vec3 h=normalize(uSunD+V),l=normalize(vec3(.35,.76,.50)-vP),k=normalize(l+V);float s=dot(n,h),t=dot(n,k);
  c=F0*(sky*.15+s2*.12+room+wood*.45+uSunC*v*(.035*sqrt(max(1.-dot(n,uSunD)*dot(n,uSunD),0.))+.50*pow(max(1.-s*s,0.),22.))+uLampC*.10*pow(max(1.-t*t,0.),6.));c*=mix(vec3(1.),vec3(1.10,1.60,1.25),ls*(1.-uNight));c+=vec3(.80,.52,.26)*ls*(1.-uNight)*(sky*.30+uSunC*.16)*step(1.5,vK*20.);}
 else{vec3 r=reflect(-V,n),h=normalize(uSunD+V);float rim=pow(1.-max(dot(n,V),0.),3.),nh=max(dot(n,h),0.);
  c=F0*(room+mix(s0,s1,.5+.5*r.x)*(.42*smoothstep(.35,-.7,r.z)+.13*smoothstep(-.1,.9,r.y))+wood*smoothstep(.25,-.75,r.y)+vec3(.085,.075,.085)*uNight*smoothstep(.80,.98,dot(r,normalize(vec3(-.55,.25,.80))))+(sky*.24+s2*.20)*smoothstep(.72,.97,dot(r,normalize(vec3(-.55,.25,.80))))
   +(uScrC[0]+uScrC[1]+uScrC[2])*.10*smoothstep(.2,.95,dot(r,normalize(vec3(-.16,1.02,.42)-vP)))+uSunC*v*(.9*pow(nh,26.)+.05*max(dot(n,uSunD),0.)))+mix(F0,vec3(1),.35)*(sky*.35+uSunC*v*(.30+1.3*ls*(1.-uNight))*smoothstep(-.8,.2,dot(n,uSunD)))*rim;c*=mix(vec3(1.),vec3(.58,.76,1.25),ls*(1.-uNight)*smoothstep(-.15,.45,n.z)*(shd||vK<.22?1.:0.));
  if(vK>.27&&vK<.35)c*=.80+.40*step(.5,fract(vP.y*52.));
  if(shd){c+=uGlow*vec3(1.6,.80,.28)*smoothstep(.030,.037,g);if(vK>1.3){vec3 a=vP-uLampP-uLampD*g;float q=atan(a.z,a.x)*3.2;c+=uGlow*vec3(1.8,1.05,.45)*step(.35,sin(q))*(1.-smoothstep(-.156,-.152,g))*step(-.1655,g);}}}
 o=vec4(c*uExp,1./(EYE.z-vP.z)+60.);}`;
// Stars. Real places, turned by the sidereal time; a stereographic view to the south keeps the shapes of the constellations. The window shows about 38 degrees above the sea.
export const STARV=HEAD+COMMON+`layout(location=0) in vec2 aS;layout(location=1) in vec2 aM;uniform float uLst,uArc,uStill;uniform int uSeg;out vec3 vC;flat out float vS;
void main(){float dec=aS.y*PI-PI*.5,mag=aM.x*255./40.-2.,bv=aM.y*255./80.-.5,u=0.;if(uSeg>0)u=float((gl_VertexID+1)/2)/float(uSeg);float H=uLst-aS.x*2.*PI-uArc*u,la=1.29*PI/180.;
 vec3 d=vec3(cos(dec)*sin(H),sin(dec)*sin(la)+cos(dec)*cos(la)*cos(H),-(sin(dec)*cos(la)-cos(dec)*sin(la)*cos(H)));vec2 q=vec2(CX,CY)+vec2(d.x,-d.y)*2.*180./(1.+d.z);
 float al=asin(d.y),b=pow(10.,-.4*(mag-1.))*1.;b=min(pow(b,.62),2.4)*smoothstep(4.2,2.9,mag)*smoothstep(.015,.20,al);
 float tw=1.-uStill*.35*smoothstep(.55,.05,al)*(.5+.5*sin(uT*(5.+3.*fract(aS.x*91.))+aS.x*700.));vec3 c=mix(mix(vec3(.70,.80,1.),vec3(1.,.97,.92),smoothstep(-.2,.5,bv)),vec3(1.,.66,.40),smoothstep(.6,1.7,bv));
 vC=c*b*(uSeg>0?(.75+.85*b)*smoothstep(0.,.05,u)*pow(1.-u,.9)*min(1.,abs(uArc)*5.)/max(b,.02)*smoothstep(.02,.12,b):tw*(1.-.85*min(1.,abs(uArc)*4.)));vS=uSeg>0?0.:mag<1.45?3.:1.;gl_PointSize=max(vS,1.);bool off=d.z<.05||d.y<-.01||b<.02;vec2 p=floor(q-uCrop)+.5;gl_Position=off?vec4(9,9,9,1):vec4((uSeg>0?q-uCrop:p)/uSize*2.-1.,0,1);}`;
export const STARF=HEAD+`in vec3 vC;flat in float vS;out vec4 o;void main(){float k=1.;if(vS>2.){vec2 p=abs(gl_PointCoord-.5);k=max(p.x,p.y)<.2?1.:min(p.x,p.y)<.2?.30:0.;}o=vec4(vC*k,0);}`;
// The trees outside, from the mesh of tree.js. First they are drawn at three times the size of the picture's pixels (TREEV, TREEF), as a level of
// light and not as a colour; then TREER makes each picture pixel from nine by nine of those points and gives it one of six tones.
export const TW=[140,50,342,218]; // the part of the picture that shows them
const TREE=`precision highp sampler3D;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aK; // aK: size of the card (0: wood), a number of its own, billow, tone
uniform int uI;uniform float uGrow;
uniform vec4 uTr[10],uGust[2],uEst;uniform float uYaw[10];uniform vec3 uWind;uniform sampler3D uDen;uniform vec3 uBoxA,uBoxS;uniform float uDens;
vec3 rot(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
float own(float k){return fract(sin(k*12.9898)*43758.55);}
// The front of a gust runs through the crown at some metres a second. Each billow is bent when it arrives, swings back in its own time and comes to rest
float gGust;
vec3 treeAt(vec3 off){vec4 t=uTr[uI];vec3 w=t.xyz+rot(aP,uYaw[uI])*t.w,m=vec3(0);float k=clamp(length(vec3(aP.x,max(aP.y-8.,0.)*.7,aP.z))/14.,0.,1.),o=own(aK.z);k*=k;gGust=0.;
 for(int g=0;g<2;g++){vec4 G=uGust[g];vec2 d=w.xy-G.xy;float l=length(d),u=G.z-l/(g==0?6.:9.);if(u<=0.||G.w<=0.)continue;float e=G.w*(g==0?1.:exp(-l*.10)),push=(1.-exp(-u*6.))*exp(-u*1.15),sw=exp(-u*1.05)*sin(u*(4.0+2.2*o)+o)*.55;gGust+=e*push;
  m+=vec3(g==0?vec2(1.,-.20):d/max(l,.5),.25)*e*(push+sw)*(.05+.62*k);}
 float a=uWind.x;m+=vec3(sin(a*(.7+.5*o)+o*6.3),.45*sin(a*(.6+.4*o)+o*9.),.3)*uWind.y*(.02+.35*k);return w+m+rot(off,uYaw[uI])*t.w;}
// the two edges of a card, turned about the normal in its own way
void edges(out vec3 u,out vec3 v){float a=aK.y*50.3;vec3 n=normalize(aN+.45*vec3(sin(a*3.1),cos(a*4.7),sin(a*7.9)));u=normalize(cross(n,vec3(cos(a),sin(a*1.7),sin(a))));v=cross(n,u);u*=aK.x*uGrow;v*=aK.x*uGrow;}
vec2 tile(vec2 q){if(fract(aK.y*7.)>.5)q.x=1.-q.x;return vec2(q.x,(q.y+floor(aK.y*1.999))*.5);}
// leaves in the way of the light, in square metres for each square metre
float deep(vec3 p,vec3 l){if(uEst.w>0.){vec3 r=vec3(uEst.y,uEst.z,uEst.y),o=(p-vec3(0,uEst.x,0))/r,d=l/r;float a=dot(d,d),b=dot(o,d),k=b*b-a*(dot(o,o)-1.);return k<=0.?0.:max(0.,sqrt(k)-b)/a*uEst.w;}float s=0.,h=.55;for(int i=0;i<11;i++){p+=l*h;vec3 u=(p-uBoxA)/uBoxS;if(any(lessThan(u,vec3(0)))||any(greaterThan(u,vec3(1))))break;s+=textureLod(uDen,u,0.).r*h;h*=1.17;}return s*uDens;}
`;
// The light on a leaf: x by its surface, y through it. L: how much sun comes to it, how much sky, how much sun through the leaves around it
const PX=`vec2 px(vec3 P){float z=EYE.z-P.z;return vec2(CX+(P.x-EYE.x)/z*F,CY-(P.y-EYE.y)/z*F);}
`;
const LEAFL=`uniform float uWs;vec2 leafL(vec3 n,vec3 L,float y,int i){float nl=dot(n,uSunD),low=smoothstep(.60,.12,uSunD.y),sky=(.26+.74*smoothstep(-.4,.8,n.y))*(.10+.90*L.y),sun=L.x*max(nl,0.),thr=L.z*(.22+.78*smoothstep(-.45,.8,nl))*(.60+.70*low);
 float a=mix(sky*5.0,sky*4.7+sun*2.6,uWs),b=thr*uWs;if(uNight>.01){a=mix(a,sky*3.0+pow(1.-abs(n.z),3.)*max(nl,0.)*L.x*uWs*2.6,uNight);b=mix(b,smoothstep(.25,-.7,n.y)*smoothstep(8.5,2.5,y)*.62,uNight);}if(i==6){a*=.5;b*=.55;}return vec2(a,b);}
vec3 lightAt(vec3 Q){float od=deep(Q,rot(uSunD,-uYaw[uI]));return vec3(exp(-od*.75),exp(-deep(Q,rot(vec3(0,.86,.51),-uYaw[uI]))*.42),exp(-od*.55));}
`;
// the light of each card, one texel for each: it is found again only when the sun has moved
export const TREEL=HEAD+COMMON+TREE+LEAFL+PX+`flat out vec3 vC;void main(){vC=lightAt(aP+aN*.35);int k=gl_InstanceID;gl_PointSize=1.;gl_Position=vec4((float(k%1024)+.5)/512.-1.,(float(k/1024+uI*6)+.5)/30.-1.,0.,1.);}`;
export const TREELF=`#version 300 es
precision highp float;flat in vec3 vC;out vec4 o;void main(){o=vec4(vC,1);}`;
export const TREEV=HEAD+COMMON+TREE+LEAFL+PX+`uniform sampler2D uLt;out vec2 vL;out vec3 vN;out vec2 vU;out float vK,vS;
void main(){vec3 u=vec3(0),v=u,L;vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vU=vec2(-1,aK.y);if(aK.x>0.){edges(u,v);vU=tile(q);L=texelFetch(uLt,ivec2(gl_InstanceID%1024,gl_InstanceID/1024+uI*6),0).rgb;}else L=lightAt(aP+aN*.5);
 vec3 P=treeAt(u*(q.x-.5)+v*(q.y-.5));float z=EYE.z-P.z;vec4 w=vec4(140.,50.,342.,218.);gl_Position=vec4((px(P)-w.xy)/w.zw*2.-1.,1.-2./z,1.);
 vN=rot(normalize(aN),uYaw[uI]);vL=leafL(vN,L,aP.y*.45,uI);if(uI==6&&aK.x>0.&&px(P).x<466.&&px(P).y<92.)gl_Position=vec4(9,9,9,1);vS=aK.x>0.?aK.y:L.x;vK=aK.w;if(aK.x<=0.)vL.y=aP.y;}`;
export const TREEF=HEAD+COMMON+`uniform sampler2D uLeaf;uniform float uWs;uniform int uI;in vec2 vL;in vec3 vN;in vec2 vU;in float vK,vS;out vec4 o;
void main(){bool leaf=vU.x>=0.;float a,b=0.,far=uI>0&&uI!=6?1.:0.;if(leaf){vec4 k=texture(uLeaf,vU);if(k.a<.40)discard;a=vL.x+(k.r-.5)*2.2+(vK-.4)*1.6;b=vL.y*(.45+1.1*fract(vS*7.31))*(.6+.8*k.r);if(far>0.){a+=1.5*(vK-.42)+.55*smoothstep(.2,.9,vN.y)*(1.-uNight);b*=1.75;}}
 else{ // bark: round, with long dark cracks, and light along the side of the sun
  vec3 n=normalize(vN);float cr=sin(vU.y*38.)*.5+.5;a=.7+1.6*smoothstep(-.4,1.,dot(n,normalize(vec3(sign(uSunD.x+.001)*.8,.35,.55))))+2.2*uWs*vS*max(dot(n,uSunD),0.);a-=.9*smoothstep(.78,.95,cr);a-=.5*smoothstep(7.,14.,vL.y)*(1.-uNight);b=uI==0&&vL.y<5.4-3.*cr&&vU.y>.12?1.:0.;}
 o=vec4(clamp(a/8.,0.,1.),b,leaf?far*.25:.5+far*.25,1);}`;
const TONES=`uniform vec3 uRamp[6],uBark[4],uGlow[3],uPale,uFar;uniform float uFarK;vec3 leafC(float a,float b){return b>.30?uGlow[b>.66?2:b>.46?1:0]:uRamp[int(clamp(floor(a),0.,5.))];}
`;
export const TREER=HEAD+COMMON+TONES+`uniform sampler2D uHi;uniform vec3 uGlint;out vec4 o;
void main(){ivec2 q=ivec2(gl_FragCoord.xy)+ivec2(uCrop)+ivec2(uPar)-ivec2(140,50);o=vec4(0);if(q.x<1||q.y<1||q.x>=341||q.y>=217)return;
 // how much of the pixel is tree, and what most of it is
 float n=0.,bark=0.,far=0.;for(int y=0;y<3;y++)for(int x=0;x<3;x++){vec4 k=texelFetch(uHi,q*3+ivec2(x,y),0);if(k.a<.5)continue;n+=1.;if(k.b>.4)bark+=1.;if(fract(k.b*2.)>.25)far+=1.;}
 // the masses are calm: their tone comes from the neighbours too. The single leaves come after this, one by one
 bool wood=bark>n*.5;float s=0.,w=0.,b=0.,all=0.;for(int y=-3;y<6;y++)for(int x=-3;x<6;x++){vec4 k=texelFetch(uHi,q*3+ivec2(x,y),0);all+=k.a;if(k.a<.5||k.b>.4!=wood)continue;float e=x>=0&&x<3&&y>=0&&y<3?2.2:1.;if(wood&&(x<0||x>2))e=.0;s+=k.r*e;b+=k.g*e;w+=e;}
 // the sun in a small hole between the leaves
 if(n<4.){float l=length(vec2(q)+vec2(140.5,50.5)-uSunPx);if(n<2.&&all>26.&&l<44.&&dot(uGlint,vec3(1))>.1)o=vec4(uGlint*mix(1.,.45,l/44.),1);return;}
 if(all<11.)return;float v=s/w*8.;b/=w;vec3 c=wood?b>.5?uRamp[v>2.?3:2]:uBark[int(clamp(floor(v),0.,3.))]:leafC(min(v-.55,3.99),b*.86);
 if(far>n*.5)c=mix(c,uFar,uFarK);vec3 L=toLin(c);bool sn=false;
 // snow stays where a clump looks up: the sky is open above it, or it is lighter than what hangs below it
 if(uSnow.y>.02){float up=0.,dn=0.,wd=0.;ivec2 hm=textureSize(uHi,0),hp=q*3+ivec2(1,0);if(hp.x<hm.x)for(int i=1;i<7;i++){int y=hp.y-i*2;vec4 k=y<0?vec4(0):texelFetch(uHi,ivec2(hp.x,y),0);up+=k.a<.5?1.:0.;y=hp.y+i*3;k=y>=hm.y?vec4(0):texelFetch(uHi,ivec2(hp.x,y),0);if(k.a>.5){dn+=k.r;wd+=1.;}}float g=wd>0.?s/w-dn/wd:.12,e=up/6.*.75+smoothstep(.0,.13,g)*.55+.42*(vn(vec2(q)*.21)-.5)+.06*(hs(q)-.5);if(wood)e=up/6.*.95-.10;
  float a=uSnow.y*1.25+e-1.33;if(a>0.){L=snowLie(smoothstep(.0,.42,a));sn=true;}}
 o=vec4(itm(L),sn?.93:wood?.8:1.);}`;
// One leaf: a shape of two to five pixels. It shows where it differs from the mass behind it: light on dark in the lit parts, dark in between, few in the heart
export const LEAFV=HEAD+COMMON+TREE+LEAFL+PX+TONES+`uniform highp sampler2D uHiZ;uniform sampler2D uLeaf,uLt;flat out vec3 vC;flat out int vM;flat out float vA;
void main(){vA=1.;float sd=fract(aK.y*(17.3+float(gl_VertexID)*7.1)),s2=fract(sd*91.7),s3=fract(sd*517.3),s4=fract(sd*2791.1);gl_Position=vec4(9,9,9,1);gl_PointSize=5.;vC=vec3(0);vM=0;
 vec2 e=vec2(0);bool ok=false;for(int i=0;i<4&&!ok;i++){e=.12+.76*fract(vec2(sd,s2)*(1.+float(i)*3.7));ok=textureLod(uLeaf,tile(e),0.).a>.5;}if(!ok)return;
 vec3 eu,ev;edges(eu,ev);vec3 P=treeAt(eu*(e.x-.5)+ev*(e.y-.5));float z=EYE.z-P.z;vec2 q=px(P);ivec2 h=ivec2((q-vec2(140.,50.))*3.);
 if(h.x<0||h.y<0||h.x>=1026||h.y>=654)return;if(1.-1./z>texelFetch(uHiZ,h,0).r+.45/(z*z))return;
 vec3 L=texelFetch(uLt,ivec2(gl_InstanceID%1024,gl_InstanceID/1024+uI*6),0).rgb,n=rot(normalize(aN),uYaw[uI]);vec3 r=normalize(n+(vec3(sd,s2,s3)-.5)*1.7);vec2 l=leafL(r,L,aP.y*.45,uI),m=leafL(n,L,aP.y*.45,uI);m.x+=(aK.w-.4)*1.6;float a=l.x+(aK.w-.4)*1.6+(s4-.5)*1.5,b=l.y*(.65+.75*s2);
 // wind: a leaf in the gust jumps by one pixel and shows its pale under-side for a moment
 float act=min(gGust*2.2+uWind.z,1.),f=sin(uWind.x*(5.+4.*s3)+sd*44.);bool flip=f>1.-act*.75;vec2 mv=flip?vec2(1.,s4>.5?1.:0.):vec2(0);
 // leaves next to the moon get a cold rim, and the last sun touches single leaves on its side
 float mo=min(L.z*2.4,1.)*exp(-length(q-uMoonPx)/27.)*uNight*smoothstep(.02,.12,uWs);a+=8.*mo;float lw=smoothstep(.45,.15,uSunD.y)*(1.-uNight);if(L.x*max(dot(n,uSunD),0.)*lw*uWs>.10&&s2>.70&&uI==0)b=max(b,.52);if(m.y>.34&&s4<.4)b*=.2;
 float d=abs(a-m.x);bool glow=b>.34;// not every leaf: a leaf shows best with a calm neighbour
 if(!flip&&s3>(glow?.55:mo>.2?.5:m.x<1.2?.06:m.x>2.4?.44:.30))return;if(!glow&&m.y<.34&&d<.6&&!(flip&&s2>.80))return;vec3 c=leafC(a,b);if(flip&&s2>.80&&m.x>1.4)c=uPale;
 vec3 lc=toLin(c);if(uSnow.y>.02&&s4<uSnow.y*.75){if(n.y>.35){lc=snowLie(.45+.55*s3);vA=.93;}}vC=itm(lc);vM=int(s2*11.99);vec2 k=floor(q-uCrop-uPar)+mv;gl_Position=vec4((k+.5)/uSize*2.-1.,1.-2./z,1.);}`;
export const LEAFF=`#version 300 es
precision highp float;precision highp int;flat in vec3 vC;flat in int vM;flat in float vA;out vec4 o;
// twelve leaves, five by five points, the lowest bit at the upper left
const int M[12]=int[12](0x0011080,0x0003180,0x0410880,0x0021080,0x0088400,0x000E180,0x0861000,0x0110880,0x0043000,0x000C600,0x0208400,0x0046080);
void main(){ivec2 k=ivec2(gl_PointCoord*5.);if(((M[vM]>>(k.y*5+k.x))&1)==0)discard;o=vec4(vC,vA);}`;
export const TREESV=`#version 300 es
precision highp float;precision highp int;uniform mat4 uM;`+TREE+`void main(){vec3 u=vec3(0),v=u;if(aK.x>0.)edges(u,v);vec4 p=uM*vec4(treeAt((u*(float(gl_VertexID&1)-.5)+v*(float((gl_VertexID>>1)&1)-.5))*.55),1);p.z=max(p.z,-.998);gl_Position=p;}`;
// What the pane mirrors at night: the lamp, the cat, the chair in the light of the screen, seen from behind, as if they stood outside. x 240..500, y 160..272 of the picture
export const GHOSTV=HEAD+COMMON+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aK;out vec3 vP,vN;flat out float vK;
void main(){vP=aP;vN=aN;vK=aK;float z=EYE.z+.26+aP.z;vec2 q=vec2(CX+(aP.x-EYE.x)/z*F,CY-(aP.y-EYE.y)/z*F)-vec2(240.,160.);gl_Position=vec4(q/vec2(260.,112.)*2.-1.,(z-4.2)*.9,1.);}`;
export const GHOSTF=HEAD+COMMON+`uniform vec3 uGlow,uScrC[3];in vec3 vP,vN;flat in float vK;out vec4 o;
void main(){if(vK<0.&&(vP.z<.10||vP.y<.70))discard;vec3 V=normalize(vec3(EYE.xy,-.26-EYE.z)-vP),n=vK<0.?normalize(cross(dFdx(vP),dFdy(vP))):normalize(vN);float s=dot(n,V);if(s<0.)n=-n;
 bool cat=vK>2.5||vK<0.&&vP.x>.24&&vP.x<.80&&vP.y<.965&&vP.y>.752&&vP.z>.36&&vP.z<.76;vec3 l=normalize(uLampP-vP),alb=cat?vec3(.70,.30,.10)*(vP.x>.42&&sin(vP.x*130.)>.45?.55:1.):vec3(.16,.12,.13);
 vec3 c=alb*uLampC*lampPro(vP)*lampVis(vP+n*.022,.5)*(.25+.75*max(dot(n,l),0.));if(cat)c*=.35+5.*pow(1.-abs(s),2.);if(vP.z>1.)c+=alb*(uScrC[0]+uScrC[1]+uScrC[2])*.5*max(-n.z,0.);
 if(vK>.5&&vK<1.5)c=uGlow*(s<0.?vec3(2.6,1.55,.62):vec3(.60,.22,.06));if(vK>1.5&&vK<2.5)c=uGlow*vec3(5.,3.2,1.5);o=vec4(c,1);}`;
export const SHV=`#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uM;void main(){gl_Position=uM*vec4(aP,1);}`;
export const SHF=`#version 300 es
precision lowp float;void main(){}`;
export const DUSTV=HEAD+COMMON+`uniform vec4 uPtr;uniform float uSwish;uniform vec3 uAirW;out vec4 vC;flat out float vR;
float r1(int i,int k){return hs(ivec2(i*7+k*131,k*17+i));}
void main(){int i=gl_VertexID;float big=r1(i,9);vec3 b=vec3(r1(i,1),r1(i,2),r1(i,3)),s=vec3(r1(i,4),r1(i,5),r1(i,6))-.5;float t=uT;vec3 P;P.x=-1.15+2.3*fract(b.x+t*.0050*s.x);P.y=.76+1.05*fract(b.y+t*(.0035*s.y-.0022));P.z=.02+1.75*b.z;float bg=r1(i,9);if(bg>.90)P.z=1.0+.75*b.z;P+=vec3(sin(t*(.13+.2*b.y)+b.x*40.),sin(t*(.11+.17*b.z)+b.y*40.),0.)*.018;
 float z=EYE.z-P.z;vec2 q=vec2(CX+(P.x-EYE.x)/z*F,CY-(P.y-EYE.y)/z*F)-uCrop,sh=uPar/z;q-=sh;vec2 d=q-uPtr.xy;q+=uPtr.zw*exp(-dot(d,d)/1100.)*(.5+b.x);d=q+uCrop-vec2(400.,305.);{vec2 e=q+uCrop-vec2(330.,250.);q+=vec2(sign(e.x)*7.,-15.)*uAirW.x*exp(-dot(e,e)/9000.)*(.4+b.z+.5*sin(t*13.+b.x*40.));q+=vec2(46.,-6.)*uAirW.y*(.3+b.y);}q+=(vec2(5.,-7.)*sin(b.x*9.+t*1.5)+vec2(-d.y,d.x)*.22)*uSwish*exp(-dot(d,d)/2600.);q+=vec2(9.*sin(b.y*20.+t*.9),-5.*cos(b.x*17.+t*.7))*uAirW.z*(.4+b.z);
 float sun=0.;vec3 w=(uSunM*vec4(P,1)).xyz;if(all(greaterThan(w,vec3(0)))&&all(lessThan(w,vec3(1)))){float a=SHADE(uSunS,w),b=0.;for(int k=0;k<4;k++)b+=SHADE(uSunS,w+vec3(k<2?float(k*2-1)*.012:0.,k<2?0.:float(k*2-5)*.012,0.))*.25;sun=a*(1.+2.2*(1.-b))*curtain(P,uSunD);}vec4 c=uLampM*vec4(P,1);vec3 l=c.xyz/max(c.w,.01)*.5+.5;float lv=c.w>0.?SHADE(uLampS,l)*min(lampPro(P),2.5):0.;{float e=dot(normalize(P-uLampP),uLampD);lv*=1.+1.6*smoothstep(.60,.66,e)*smoothstep(.80,.70,e);}
 float cs=max(dot(normalize(P-EYE),uSunD),0.);float tw=.55+.45*sin(t*(.4+b.z)+b.x*50.);bool nr=big>.90;vR=nr?3.:big>.80?2.:1.;float amp=(nr?.34:vR>1.?.42:.95)*tw;vC=vec4((uSunC*sun*(.45+1.9*pow(cs,6.))+uLampC*lv*.32)*amp*uExp,1);
 ivec2 g=ivec2(q+uCrop+round(sh));if(idAt(clamp(g,ivec2(-GX,-GY),ivec2(GW-GX-1,575)))==0)vC.rgb*=g.x<258&&g.y<104?0.:max(uNight*step(.02,lv),.55*smoothstep(.45,.15,uSunD.y)*(1.-uNight));if(g.x>=-GX&&g.x<GW-GX&&g.y>=-GY&&g.y<576&&idAt(g)!=0&&invZ(g)>1./z)vC=vec4(0);gl_Position=vec4((floor(q)+(vR==2.?vec2(0):vec2(.5)))/uSize*2.-1.,0,dot(vC.rgb,vec3(1))<.002?0.:1.);if(dot(vC.rgb,vec3(1))<.002)gl_Position=vec4(9,9,9,1);gl_PointSize=vR;}`;
export const DUSTF=HEAD+`in vec4 vC;flat in float vR;uniform float uIn;out vec4 o;void main(){vec2 p=abs(gl_PointCoord-.5);float k=uIn;if(vR>2.)k*=max(p.x,p.y)<.2?1.:min(p.x,p.y)<.2?.55:.18;o=vec4(vC.rgb*k,0);}`;
// The glass of kopi, traced for each pixel: wall, rim, heavy base, coffee over milk, the surface, the handle and the spoon. uBk holds the picture behind it, which the glass shows upside down
export const MUGF=HEAD+COMMON+`uniform sampler2D uBk,uMilk,uSurf;uniform vec3 uSky[3],uScrC[3];uniform float uBolt,uGlint;uniform vec2 uGlP;out vec4 o;const vec2 B0=vec2(${f(PX3([PLACE.mug[0],.74,PLACE.mug[1]]).map(Math.round)[0]-40)},${f(PX3([PLACE.mug[0],.74,PLACE.mug[1]]).map(Math.round)[1]-47)}),BS=vec2(80.,56.);
vec3 bg(vec2 q){return textureLod(uBk,clamp((q-B0)/BS,.01,.99),0.).rgb/uExp;}
// milk nearly white, kopi dark and reddish, and the tan of the mixture between them
vec3 kopi(float m){m=clamp(m,0.,1.);return m<.2?mix(vec3(.032,.0155,.0085),vec3(.205,.100,.043),pow(m/.2,.7)):mix(vec3(.205,.100,.043),vec3(.92,.86,.74),smoothstep(.2,.8,m));}
float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}
// light inside the kopi: scattered many times, so it loses most of its colour, and the eye sees it nearly the same by day and by night
vec3 soak(vec3 E){float l=max(lum(E)*uExp,1e-3);return mix(vec3(l),E*uExp,.14)*pow(l,-.78)*.72/uExp;}
float surf(vec2 p){return textureLod(uSurf,p/.088+.5,0.).r;}
vec2 px(vec3 p){p+=MG;float z=EYE.z-p.z;return vec2(CX+(p.x-EYE.x)/z*F,CY-(p.y-EYE.y)/z*F);}
vec3 Ls,Ll,La,dl;float body=0.;
// what a reflected ray meets: the window with its cross bar, the sun or moon in it, the lamp, or the dim room
vec3 env(vec3 p,vec3 r){vec3 c=La*.10+uLampC*.02;if(r.z<-.02){vec3 w=p+MG+r*((p.z+MG.z+.13)/-r.z);if(abs(w.x)<1.12&&w.y>.83&&w.y<2.27&&abs(w.x+.33)>.045&&(w.x<-.33||abs(w.y-1.91)>.03)){c=mix(uSky[0],uSky[1],smoothstep(-.8,.8,w.x))*1.5+uSky[2]*.4+vec3(.03,.035,.075)*uNight;c+=uSunC*.55*smoothstep(.86,.99,dot(r,uSunD));c+=uBolt*vec3(.9,.85,1.2);}}
 c+=uLampC*3.2*smoothstep(.955,.985,dot(r,normalize(uLampP-(p+MG))));return c;}
// the surface of the kopi: a thin golden film with small gaps, thicker at the glass. w: the ray meets it
vec4 top_(vec3 O,vec3 d){float h=ML+surf(vec2(0));vec3 pl=O+d*((h-O.y)/d.y);h=ML+surf(pl.xz);pl=O+d*((h-O.y)/d.y);float r=length(pl.xz),Rl=mR(ML)-.0036;if(r>Rl)return vec4(0);
 vec3 al=kopi(textureLod(uMilk,vec2(pl.x/.0790+.5,.97),0.).r);al=mix(al,vec3(.72,.42,.10),.92*smoothstep(.74,.90,r/Rl)+.12*smoothstep(.45,.7,vn(pl.xz*230.)));float e=.0036;vec3 n=normalize(vec3(surf(pl.xz-vec2(e,0))-surf(pl.xz+vec2(e,0)),2.*e,surf(pl.xz-vec2(0,e))-surf(pl.xz+vec2(0,e))));
 vec3 rf=reflect(d,n);float fr=.04+.96*pow(1.-max(dot(n,-d),0.),5.);return vec4(al*mix(soak(La+Ls*1.6*max(dot(n,uSunD),0.)+Ll*.8),La+Ls+Ll*.8,.06)*(1.-fr)+env(pl,rf)*fr*.28*(1.-.8*(1.-uNight)*uNoon),1.);}
void main(){vec2 q=floor(gl_FragCoord.xy)+uCrop+uPar+.5;vec3 O=EYE-MG,d=normalize(vec3((q.x-CX)/F,(CY-q.y)/F,-1.));vec3 P0=MG+vec3(0,.060,0);
 float sv=dot(uSunC,vec3(1))>.0005?SHADE(uSunS,(uSunM*vec4(P0+uSunD*.07,1)).xyz)*curtain(P0,uSunD)*glassSun(P0):0.;dl=normalize(uLampP-P0);Ls=uSunC*sv;Ll=uLampC*lampPro(P0+dl*.05)*lampVis(P0+dl*.07,1.)+uLampC*.05;La=(uSky[0]+uSky[1])*.30+uSky[2]*.28+uLampC*.05+vec3(.012,.011,.018);
 vec3 V=-d;vec2 Vh=normalize(V.xz);bool hit=false;vec3 c=vec3(0);
 float a=M0,b=M1/MH,A=dot(d.xz,d.xz)-b*b*d.y*d.y,Bq=dot(O.xz,d.xz)-b*d.y*(a+b*O.y),C=dot(O.xz,O.xz)-(a+b*O.y)*(a+b*O.y),D=Bq*Bq-A*C;float tw=D>0.?(-Bq-sqrt(D))/A:-1.;vec3 p=O+d*tw;float tt=(MH-O.y)/d.y;vec3 pt=O+d*tt;float rt=length(pt.xz),Ro=mR(MH),Ri=Ro-.0038;
 vec2 mc=px(vec3(0,.055,0));vec2 fl=vec2(mc.x-(q.x-mc.x)*1.7,mc.y+(mc.y-q.y)*1.0-5.);
 vec2 sa=px(uSpA),sb=px(uSpB),sd=sb-sa;float st=clamp(dot(q-sa,sd)/dot(sd,sd),0.,1.),sl=(sd.x*(q.y-sa.y)-sd.y*(q.x-sa.x))/length(sd);vec3 sp=mix(uSpA,uSpB,st);vec3 steel=La*(sl<0.?1.9:.55)+Ll*(sl<0.?.95:.22)+Ls*(sl<0.?.9:.15)+vec3(.5,.5,.7)*uBolt*.4;float sw=st>.93?1.1:.72;
 vec2 rn=pt.xz/max(rt,1e-5);float mpp=(EYE.z-MG.z)/F*length(vec2(rn.x,rn.y/max(-d.y,.05)));if(rt<Ro){hit=true;if(Ro-rt<mpp){float day=smoothstep(.10,.28,lum(bg(q))*uExp),lit=step(.35,dot(rn,normalize(vec2(.9,-.45))));c=mix(bg(q)*.55+La*.55+Ll*.16+Ls*.30+lit*(La*.4+Ll*.45+Ls*.45),mix(bg(q)*.58,La*1.1+Ls*.3,lit),day);}
  else{vec4 k=top_(O,d);if(k.w>0.)c=k.rgb;
   else{vec3 rf=reflect(d,normalize(vec3(-pt.x,.0,-pt.z)));c=bg(q)*.80+env(pt,rf)*.10+vec3(.04,.02,.01)*Ll;}}}
 else if(tw>0.&&p.y>0.&&p.y<MH){hit=true;vec2 n=normalize(p.xz);vec3 N=normalize(vec3(n.x,-b,n.y));float nv=clamp(dot(N,V),0.,1.),s=n.x*Vh.y-n.y*Vh.x,as=abs(s),y=p.y;float fr=.045+.955*pow(1.-nv,4.2);vec3 flip=bg(fl);
  float top=ML+surf(p.xz*.95);float E1=max(dot(N,dl),0.),E2=max(dot(N,uSunD),0.);vec3 E=La*1.15+Ls*(.30+.7*E2)+Ll*(.22+.95*E1);vec3 clear=flip*.92+La*.05;
  if(y>top){vec4 k=top_(O,d);c=k.w>0.?k.rgb*.94:mix(bg(q),clear,.18)*.90;}
  else if(y<MB){ // the heavy foot: clear, with short upright facets that take turns in the light
   float th=atan(n.x,n.y)*24./6.2832,fi=floor(th);float g=fract(sin(fi*12.99)*43758.5);c=mix(clear*.42,La*.95+Ll*.35+Ls*.35,step(.92,cos((s+.12)*9.5))*step(as,.8))+uBolt*vec3(.3,.3,.45)*g;}
  else{float path=.070*sqrt(max(1.-s*s,0.)),m=textureLod(uMilk,vec2(s*.5+.5,(y-MB)/(top-MB)),0.).r;vec3 T=exp(-path*vec3(48.,80.,140.)*(1.+9.*m));float fw=pow(max(dot(d,uSunD),0.),3.);c=kopi(m)*mix(soak(E),E,.75*smoothstep(.35,.8,m))+T*(flip*.45+Ls*fw*.30+La*.10)*vec3(1.,.92,.8);body=1.-smoothstep(.12,.45,m);
   // kopi is always clearly darker than what stands behind it, or the glass reads as empty
   float cap=max(lum(bg(q))*.34,.05/uExp);c*=mix(min(1.,cap/max(lum(c),1e-4)),1.,smoothstep(.12,.45,m));
   if(top-y<.0045)c=mix(c,vec3(.70,.44,.14)*E,.80);
   // the spoon in the coffee: shifted by the refraction, dim in the dark
   vec2 qs=vec2(mc.x+(q.x-mc.x)*.80-1.2,q.y);float s2=clamp(dot(qs-sa,sd)/dot(sd,sd),0.,1.);float dd=length(qs-sa-sd*s2);float bw=s2<.10?2.0:.72;if(dd<bw)c=mix(c,(La*.8+Ll*.4)*vec3(.9,.7,.5),.20);}
  // the wall: clear glass at both edges, a faint line for its inner side, and the room, window and lamp that it mirrors
  float ed=smoothstep(.89,.94,as)*(s>0.?1.:.62),day=smoothstep(.10,.28,lum(bg(q))*uExp);vec3 dk=(vec3(.034,.018,.020)+.02*flip*uExp)/uExp;c=mix(c,mix(flip*.6+La*.36+Ls*.20+Ll*.06,s>0.?La*.8+Ls*.3:bg(q)*.6,day),ed*mix(.80,.92,day));if(y>MB&&s>0.)c+=La*.10*smoothstep(.05,.0,abs(as-.84));
  c+=env(p,reflect(d,N))*fr*(y<MB?.6:1.)*(1.-day*max(ed,.75));if(s<-.55)c+=(uScrC[0]*.2+uScrC[1]*.5+uScrC[2]*.4)*smoothstep(.7,.97,-s)*.30;
  // the back wall of the glass shows the window once more, tall and bent, with its bar
  if(y>MB){float x=(s+.50)/.155,yy=(y-MB)/(MH-MB);float w=step(abs(x-1.4*(yy-.5)*(yy-.5)+.2),.62)*smoothstep(.14,.2,yy)*smoothstep(.97,.9,yy)*step(.045,abs(yy-.66));c+=(uSky[0]*.55+uSky[2]*.12+vec3(.012,.016,.045)*uNight+uBolt*vec3(.5,.5,.7))*w*.34;
   vec2 hv=normalize(Vh+dl.xz*1.1);c+=Ll*pow(max(dot(n,hv),0.),190.)*1.35*smoothstep(.30,.42,yy)*smoothstep(.99,.88,yy);}}
 // the handle: slim clear glass, a light line outside and a thin one inside; the desk shows through it and through its hole
 {vec3 w=O+d*(O.z/-d.z);vec2 h=vec2(-w.x-mR(w.y),w.y),e=ear(h);if(e.x<.0050&&h.x>-.001&&!(tw>0.&&p.y>0.&&p.y<MH)&&rt>Ro){hit=true;bool outer=e.y>0.||e.x<.0019;float k=min(e.x/.0050,1.);vec3 b=bg(q),N=normalize(vec3(-.7*k*(outer?1.:-1.),.4*k,1.-.6*k));float dy=max(smoothstep(.09,.22,lum(b)*uExp),(1.-uNight)*smoothstep(.2,.4,uSunD.y));c=outer?mix(b*.7+La*.34+Ls*.35+Ll*.10,min(b*.34,vec3(.085,.060,.055)/uExp),dy):mix(b*.85+La*.08,b*.75+La*.55,dy);c+=env(w,reflect(d,N))*.10*(1.-dy)+Ll*pow(max(dot(N,normalize(V+dl)),0.),24.)*.9;}}
 // spoon above the coffee
 if(abs(sl)<sw&&sp.y>ML-.002&&st<1.&&st>0.){bool ins=sp.y<MH&&length(sp.xz)<Ri;hit=true;c=ins?mix(c,steel,.72):steel;}
 if(uGlint>.01){float gd=length(q-px(vec3(uGlP.x,MH,uGlP.y)));if(gd<1.6){hit=true;c+=vec3(1.,.93,.80)*uGlint*(gd<.8?2.2:.6);}}
 if(!hit)discard;c+=uBolt*vec3(.05,.05,.08);// under a pink sky the glass would shine magenta, which nobody takes for coffee: its warm lights stay amber and cream
 c.b=mix(c.b,min(c.b,max(c.g*.94,c.r*.30)),smoothstep(.95,1.25,c.r/max(c.g,1e-4)));c.g=max(c.g,c.r*.40);
 o=vec4(c*uExp,body>.5?2.:.4184);}`; // 2: kopi, over which FINAL lays less of the haze and the glare
// Steam: two thin wisps that leave the coffee, curl, spread and are gone after one and a half heights of the glass. In front light nearly nothing is seen of them, against a low sun or by lamp more. The spoon stays free
export const STEAM=HEAD+COMMON+`uniform vec3 uSky[3];uniform vec2 uMug;uniform float uPuff,uIn;uniform vec3 uBend;out vec4 o;
void main(){vec2 q=gl_FragCoord.xy;vec2 m=uMug-uCrop-uPar;float h=m.y+3.-q.y,H=44.+20.*uPuff;if(h<0.||h>H)discard;float k=h/H,a=0.;
 float drift=7.*(vn(vec2(uT*.16,3.))-.42)*k*k+4.*k*k+uBend.x*k*(1.+k)+uBend.y*sin(k*7.-uBend.z)*(1.-k)*3.;
 for(int i=0;i<2;i++){float s=float(i),c=(i==0?-3.2:1.4)*(1.-.35*k)+drift+(vn(vec2(h*.075-uT*.62,s*9.+uT*.07))-.5)*(1.5+15.*k)+(vn(vec2(h*.21-uT*1.1,s*5.+20.))-.5)*5.*k,w=1.15+4.2*k*k+2.*k,x=(q.x-m.x-c)/w;
  a+=exp(-x*x)*(.30+.70*smoothstep(.22,.70,vn(vec2(h*.060-uT*.50,s*13.+4.))))*(i==0?1.:.75)/(1.+1.1*k);}
 float d=a*smoothstep(0.,.10,k)*pow(1.-k,1.25)*(1.+1.1*uPuff);if(d<.012)discard;
 // the spoon
 {vec3 A=MG+uSpA,B=MG+uSpB;float za=EYE.z-A.z,zb=EYE.z-B.z;vec2 u=vec2(CX+(A.x-EYE.x)/za*F,CY-(A.y-EYE.y)/za*F),b=vec2(CX+(B.x-EYE.x)/zb*F,CY-(B.y-EYE.y)/zb*F)-u,w=q+uCrop+uPar-u;d*=smoothstep(.6,2.6,length(w-b*clamp(dot(w,b)/dot(b,b),0.,1.)));}
 float see=mix(.30,1.,max(uNight,smoothstep(.36,.18,uSunD.y)));
 vec3 P=vec3(MG.x,.88+h/F*2.39,MG.z);float v=sunVis(P,0.)*curtain(P,uSunD);vec3 c=mix(uSunC,vec3(dot(uSunC,vec3(.4))),.45)*v*.42+(uSky[0]*.5+uSky[1]*.4)*.55+uLampC*.10;float al=min(d*.62*see,.7);if(idAt(ivec2(q+uCrop+uPar))!=0&&invZ(ivec2(q+uCrop+uPar))>.435)al=0.;al*=uIn;o=vec4(c*uExp*al,al*.55);}`;
export const DOWN=HEAD+`uniform sampler2D uTex;uniform vec2 uPx;uniform float uTh;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 c=vec3(0);for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec3 s=textureLod(uTex,u+(vec2(x,y)-.5)*uPx*.5,0.).rgb;s=min(s,vec3(14));float l=max(s.r,max(s.g,s.b));c+=s*(uTh>0.?smoothstep(uTh,uTh*3.,l):1.);}o=vec4(c/16.,1);}`;
export const UP=HEAD+`uniform sampler2D uTex,uAdd;uniform vec2 uPx;uniform float uK;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 c=vec3(0);vec2 e=1./vec2(textureSize(uTex,0));for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=textureLod(uTex,u+vec2(x,y)*e,0.).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.*uK+textureLod(uAdd,u,0.).rgb,1);}`;
export const LUT=HEAD+`uniform vec3 uPal[52];uniform int uN;out vec4 o;
vec3 lab(vec3 c){c=pow(c,vec3(2.2));vec3 l=pow(mat3(.4122,.2119,.0883,.5363,.6807,.2817,.0515,.1074,.6300)*c,vec3(1./3.));return mat3(.2105,1.9780,.0259,.7936,-2.4286,.7828,-.0041,.4506,-.8087)*l;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=vec3(p.x%48,p.y,p.x/48)/47.;vec3 t=lab(c);float best=1e9;
 ivec2 bi=ivec2(0);vec3 L[52];for(int i=0;i<uN;i++)L[i]=lab(uPal[i]);
 bool olive=c.g>=c.r*.99,green=c.g>max(c.r,c.b)*1.03; // greens are for leaves and the screen: brown wood in a bluish shade is not to turn green
 for(int i=0;i<uN;i++)for(int j=i;j<uN;j++){
#ifndef OTHER
 if(!olive&&(i==40||j==40||i==41||j==41)||!green&&(i==45||j==45||i==36||j==36||i==37||j==37||i==46||j==46||i==47||j==47))continue;
#endif
 vec3 d=L[j]-L[i];float dd=dot(d,d);float k=dd>0.?clamp(dot(t-L[i],d)/dd,0.,1.):0.;vec3 m=L[i]+d*k-t;m.yz*=1.25;
#ifdef OTHER
 float e=dot(m,m)+k*(1.-k)*dd*.20;
#else
 float e=dot(m,m)+(dd*.12+dot(d.yz,d.yz)*.45)*(.25+4.*k*(1.-k));
#endif
 if(e<best){best=e;bi=ivec2(i,j);}}
 if(L[bi.x].x>L[bi.y].x)bi=bi.yx;o=vec4(vec2(bi)/255.,0,1);}`;
export const FINAL=HEAD+`
#if GX>99
#define VIG .38
#else
#define VIG .55
#endif
uniform sampler2D uHdr,uAir,uBloom,uLut,uBase;uniform vec2 uShift[28],uMg;uniform vec4 uLag;uniform vec3 uPal[52];uniform vec2 uSize,uPan;uniform vec4 uName;uniform float uNameK,uRev,uPix,uNight,uIn;uniform vec2 uLate;uniform vec3 uFade,uBg;uniform vec3 uLeafP[41],uShade;out vec4 o;
#ifdef TABLE
uniform sampler2D uTh;
#define TH(p) texelFetch(uTh,(p)%textureSize(uTh,0),0).r
#else
#define TH(p) bay(p)
#endif

vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 lab(vec3 c){c=pow(c,vec3(2.2));vec3 l=pow(mat3(.4122,.2119,.0883,.5363,.6807,.2817,.0515,.1074,.6300)*c,vec3(1./3.));return mat3(.2105,1.9780,.0259,.7936,-2.4286,.7828,-.0041,.4506,-.8087)*l;}
float bay(ivec2 p){int x=p.x&7,y=p.y&7,v=0;for(int b=0;b<3;b++){int a=(x>>b)&1,c=(y>>b)&1;v|=((a^c)<<(5-2*b))|(c<<(4-2*b));}return (float(v)+.5)/64.;}
// which sheet a point belongs to, 0 for all outside, from what the passes leave in the alpha: depth, + 10 the cat and its tail, + 60 the lamp, + 20 the wall, 2 the kopi. Steam mixes it, so there the room behind counts, or the glass
int sheetAt(ivec2 p,float h){if(h>50.)return 8;if(h==2.)return 10;vec2 m=vec2(p)-uMg;float b=texelFetch(uBase,p,0).a;if(h==-1.||abs(m.x)<34.&&m.y<2.&&m.y>-78.)h=abs(m.x+3.)<13.&&m.y>-5.&&h!=b?.4184:b;
 if(abs(h)>35.)return 7;if(h>15.)h-=20.;if(h>5.)return 10;h=abs(h);return h>.2&&h<.95?int(clamp((h-.26)/.0185+2.,2.,27.)):0;}
int sheet;void paint();
void main(){ivec2 p=ivec2(gl_FragCoord.xy);
 // the start: outside first. Where the room is still to come, the still behind the canvas shows
 if(uIn<1.){float a=texelFetch(uBase,p,0).a,h=texelFetch(uHdr,p,0).a;if(h==-9.||a!=-9.&&abs(a)>.2&&a!=-1.&&a!=-2.&&a!=-3.&&bay(p)>=uIn){o=vec4(0);return;}}
 sheet=sheetAt(p,texelFetch(uHdr,p,0).a);paint();o.a=o.a<.5?0.:.5+float(sheet)/60.;}
void paint(){ivec2 p=ivec2(gl_FragCoord.xy),g=(p+ivec2(uPan+uShift[sheet])+64)&1023; // the grain belongs to the thing, so nothing crawls when the view turns
 vec2 u=gl_FragCoord.xy/uSize;vec4 h=texelFetch(uHdr,p,0);if(h.a>50.)h.a-=60.;else if(h.a<-35.)h.a+=40.;vec3 c=h.rgb;bool ink=h.a<0.;bool wall=h.a>15.&&h.a<35.;float sf=h.a>5.&&h.a<35.?1.9:1.22;vec2 e=1./vec2(textureSize(uAir,0));vec3 a=vec3(0);for(int y=0;y<2;y++)for(int x=0;x<2;x++)a+=textureLod(uAir,u+uLag.xy+(vec2(x,y)*2.-1.)*e,0.).rgb;a*=uLate.x;bool wood=abs(h.a+3.)<.004,leaf=abs(h.a+2.)<.004||wood;
 // steam in front of the tree: neutral, whatever is behind it
 if(h.a<-1.01&&!leaf){ink=false;c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(.95,1.,1.10),.72);}if(leaf)c+=a*.16;if(!ink)c+=(a*.25+textureLod(uBloom,u+uLag.zw,0.).rgb*.11*uLate.y)*(h.a==2.?.35:1.);
 vec2 v=u-vec2(.5,.55);if(!ink)c*=1.-VIG*smoothstep(.25,.95,wall?.25+.7*u.y*abs(v.x)*1.4:dot(v,v)*2.1);c=pow(tm(c),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));if(!ink)c=clamp(mix(vec3(l),c,1.10),0.,1.);
 // the upper left corner of the room lies in shade, so that the name can be read
 float nm=smoothstep(2.6,.4,length(max(abs(uSize*u-uName.xy)-uName.zw,0.))/uName.w);c*=mix(vec3(1.),vec3(.60,.57,.66),nm*uNameK);
 // the room sinks into the page: less and less light towards the lower edge and the right one, in linear light and before the dither
 float fk=pow(smoothstep(1.,uFade.x,u.y),uFade.y);if(uFade.z>0.)fk*=smoothstep(1.,uFade.z,u.x);c=pow(mix(pow(uBg,vec3(2.2)),pow(c,vec3(2.2)),fk),vec3(1./2.2));
 // behind the words no light goes above what their contrast allows; darker tones stay as they are
 float cap;{float l=dot(c,vec3(.3,.59,.11));cap=mix(1.,.15+.36*fk,smoothstep(1.,.88,fk)*smoothstep(.80,.64,u.x));cap=min(cap,mix(1.,.37,smoothstep(.25,.85,nm)));if(l>cap*.8)c*=(cap*.8+cap*.2*(1.-exp(-(l-cap*.8)/(cap*.2))))/l;}
 // the entrance: each pixel is off or on, the bright ones a little earlier
 if(uRev<1.&&uRev<.72*bay(g)+.02+.26*(1.-smoothstep(.05,.55,dot(c,vec3(.3,.59,.11))))){o=vec4(0);return;}
 if(uPix<.5){o=vec4(c,1);return;}
 if(leaf){vec3 t=lab(c);float best=9.;for(int i=wood?26:0;i<(wood?41:uNight>.3?26:24);i++){if(nm>.6&&dot(uLeafP[i],vec3(.24,.66,.10))>.43)continue;vec3 d=lab(uLeafP[i])-t;float e=dot(d,d);if(e<best){best=e;o=vec4(uLeafP[i],1);}}
#ifdef OTHER
 if(nm>.4&&dot(o.rgb,vec3(.3,.59,.11))>.42)o.rgb=uShade;
#endif
 return;}
#ifndef OTHER
 // a plain wall has one row of plums, next to each other in brightness, and the dither goes all the way from one to the next: no edge anywhere
 if(wall){const int R[8]=int[8](0,1,2,8,28,29,30,31);float y=lab(c).x;int i=0;for(;i<6;i++)if(y<lab(uPal[R[i+1]]).x)break;float y0=lab(uPal[R[i]]).x,y1=lab(uPal[R[i+1]]).x,ds=smoothstep(.02,.34,fk);o=vec4(ds<1.&&bay(g.yx+3)>ds?uBg:(y-y0)/(y1-y0)>TH(g)?uPal[R[i+1]]:uPal[R[i]],1);return;}
#endif
 ivec3 gc=ivec3(clamp(c,0.,1.)*47.+.5);ivec2 ij=ivec2(texelFetch(uLut,ivec2(gc.r+gc.b*48,gc.g),0).rg*255.+.5);vec3 A=lab(uPal[ij.x]),B=lab(uPal[ij.y]),d=B-A;float k=ij.x==ij.y?0.:clamp(dot(lab(c)-A,d)/max(dot(d,d),1e-6),0.,1.);k=clamp((k-.5)*sf+.5,0.,1.);if(ink)k=step(.5,k);
#ifdef TABLE
 k=clamp((k-.5)*(ink?1.:.84)+.5,0.,1.);
#endif
 float th=TH(g);float ds=smoothstep(.02,.34,fk);if(ds<1.&&bay(g.yx+3)>ds){o=vec4(uBg,1);return;}o=vec4(k>th?uPal[ij.y]:uPal[ij.x],1);if(nm>.6&&dot(o.rgb,vec3(.24,.66,.10))>.43){float a=dot(uPal[ij.x],vec3(1)),b=dot(uPal[ij.y],vec3(1));o.rgb=a<b?uPal[ij.x]:uPal[ij.y];}
#ifdef OTHER
 if(cap<.6&&dot(o.rgb,vec3(.3,.59,.11))>cap+.07)o.rgb=uShade;
#endif
}`;
// Out in device pixels. Each sheet stands where the turn of the view puts it, to one device pixel, though it is drawn in whole points: uOff is what the points leave over.
// At most one point is open beside a near thing: there one sees on what lies next to it and further back
export const BLIT=HEAD+`uniform sampler2D uTex;uniform vec2 uOut,uSize,uOff[28];uniform vec4 uSpan;uniform float uS,uSmooth;uniform vec3 uKey;out vec4 o;
int sh(vec4 c){return int(c.a*60.-29.5);}
ivec2 to(vec2 p){p=floor(p);p.y=p.y<0.?-1.-p.y:p.y;return ivec2(clamp(floor(p/uS),vec2(0),uSize-1.));} // above the picture stands its mirror: a few rows, only where a turned view is smaller
vec4 at(vec2 p){return texelFetch(uTex,to(p),0);}
void main(){vec2 p=vec2(gl_FragCoord.x,uOut.y-gl_FragCoord.y);
 float py=p.y;p.y=uKey.y+(p.y-uKey.y)/(1.+uKey.x*(p.x-uKey.z)); // rounded once, together with the way of the sheet; a turned view: what is on the side one turns to is smaller
 if(p.y>py)p.y=mix(p.y,py,smoothstep(.70,1.,py/uOut.y)); // but there are no rows under the lowest one, so this ends there (the same in toQ, scene.js)
 if(uSmooth>.5)o=textureLod(uTex,(p+uOff[0])/uS/uSize,0.);
 else{
  // Each sheet has its own part of a point left over (uOff, from uSpan.xy to uSpan.zw, less than a point). So this place shows one of at most four points of the picture, and mostly all four are the same one.
  // A point is right when the way of its own sheet leads to it; of several the nearest sheet wins
  ivec2 a=to(p+uSpan.xy),b=to(p+uSpan.zw);o=texelFetch(uTex,a,0);
  if(a!=b){vec4 c[4]=vec4[4](o,texelFetch(uTex,ivec2(b.x,a.y),0),texelFetch(uTex,ivec2(a.x,b.y),0),texelFetch(uTex,b,0));
   if(min(min(c[0].a,c[1].a),min(c[2].a,c[3].a))<.4){ // at the start a place can still be empty: from the nearest sheet to the furthest
    vec2 l=vec2(999);bool ok=false;for(int i=27;i>=0;i--){if(i==1)continue;if(uOff[i]!=l){l=uOff[i];o=at(p+l);if(o.a<.4){ok=true;break;}}if(sh(o)==i){ok=true;break;}}if(ok){o.a=step(.4,o.a);o.rgb*=o.a;return;}o=at(p+uOff[0]);}
   else{int n=-1;vec4 f=vec4(0);for(int i=0;i<4;i++){int k=sh(c[i]);if(k>n&&to(p+uOff[k])==ivec2((i&1)==0?a.x:b.x,i<2?a.y:b.y)){n=k;f=c[i];}}if(n>=0){o=f;o.a=1.;return;}o=at(p+uOff[0]);}
   int m=sh(o);for(int k=0;k<4;k++){vec4 c=at(p+uOff[0]+uS*(k==0?vec2(1,0):k==1?vec2(-1,0):k==2?vec2(0,1):vec2(0,-1)));if(sh(c)<m){o=c;break;}}}}
 o.a=step(.4,o.a);o.rgb*=o.a;}`;

// A drawer that stands open, over the picture of the room: its front, the edge of it, the side, the floor and what lies there. All by the ray through each point; no mesh.
// uBase: the room, whose a says how far each point is. uDr: middle x, how far it is out, light of a flash, torch on. uIt: a thing on the screen, x, y, width, height; uAt: its place in the sheet and its z
export const DRAWERF=HEAD+COMMON+`uniform sampler2D uBase,uSheet;uniform vec4 uDr,uTorch;uniform vec3 uSky[3],uScrC[3];out vec4 o;
// the drawer glides as one sheet, the one that scene.js draws it with (sh[14]): all of it carries the depth of that sheet
const float SH=.491;
const float W=.325,Y0=.610,Y1=.686,FL=.634,Z=.887;
// the relief of what lies inside: q in centimetres from the left and from the front board; colour, height
vec4 rel(vec2 q){return texelFetch(uSheet,ivec2(clamp(q*4.,vec2(0),vec2(243,147)))+ivec2(0,148*int(uDr.w)),0);}
float ht(vec2 q){return rel(q).a*6.375;}
// the light that comes round the desk into the room, never so dark that one sees nothing; and lamp and sun where they really reach
// gather() is the dear part, with both shadows, and stands here once: find() says first what a point shows, then it is lit
vec3 lA,lS,lL;float lK;
void gather(vec3 P,vec3 n){vec3 a=(uSky[0]+uSky[1])*.045+uSky[2]*.09+uLampC*vec3(.10,.075,.06)+dot(uSunC,vec3(.33))*vec3(.09,.060,.055)+uScrC[1]*.10+vec3(.006,.006,.011);float l=dot(a,vec3(.3,.5,.2));a*=max(1.,mix(.46,.34,uNight)/uExp/max(l,1e-5));lA=a;lK=.62+.38*max(n.y,0.)+.25*max(n.z,0.);lS=lL=vec3(0);
 if(dot(uSunC,vec3(1))>.0005){float d=dot(n,uSunD);if(d>0.)lS=uSunC*d*sunVis(P+n*.004,bay(ivec2(gl_FragCoord.xy)+ivec2(uPan+uPar))*6.283)*curtain(P,uSunD)*glassSun(P);}
 if(uLampC.r>.001){vec3 d=uLampP-P;float l=length(d),k=dot(n,d)/l;if(k>0.)lL=uLampC*lampPro(P)*lampVis(P+n*.004,bay(ivec2(gl_FragCoord.xy)+ivec2(uPan+uPar))*6.283)*k;}
}
vec3 light(float open){vec3 a=lA*(open*lK);a+=lS;a+=lL;return a+uDr.z*vec3(1.6,1.7,2.)/uExp;}
// the upper edges are worn pale by many hands and catch the light of the room, so that one sees a box
vec3 wood_(vec2 p,float k){float g=vn(vec2(p.x*7.,p.y*95.))*.6+vn(vec2(p.x*21.,p.y*230.))*.4;return mix(vec3(.105,.046,.023),vec3(.205,.098,.047),g)*k;}
vec3 edge(vec3 P){return max(wood_(P.xz,3.2)*light(1.25)*uExp,mix(vec3(.30,.150,.062),vec3(.27,.125,.050),uNight)*(.8+.4*vn(P.xz*vec2(9.,60.))));}
vec3 P,n,c,al;vec2 qq;float iz,op,hh,wall;bool got;
// light falls in over the edge of the desk and dies towards the back; the front board shades what lies close behind it
float deep(vec3 p,float zf){return mix(.10,1.,smoothstep(.72,1.02,p.z))*mix(.55,1.,smoothstep(.015,.10,zf-p.z+(p.y-FL)*1.5));}
// what stands close by takes light away, most from the back and the left, where the light comes from
float shade(){if(wall>0.)return wall;float a=0.,s=0.;for(int i=0;i<8;i++){vec2 d=vec2(cos(float(i)*.785+.4),sin(float(i)*.785+.4));a+=clamp((ht(qq+d*.8)-hh)*.9,0.,1.)+.6*clamp((ht(qq+d*2.)-hh)*.4,0.,1.);}for(int i=1;i<=7;i++){float l=float(i)*.45;s=max(s,(ht(qq+vec2(-.62,.78)*l)-hh-l*.62)*2.4);}return (1.-.62*clamp(a/5.,0.,1.))*(1.-.62*clamp(s,0.,1.));}
vec3 torch(vec2 q){if(uTorch.w<.5)return vec3(0);vec2 d=q-uTorch.xy,e=vec2(cos(uTorch.z),sin(uTorch.z));float a=dot(d,e),b=abs(dot(d,vec2(-e.y,e.x)));if(a<0.)return vec3(0);float v=1.;for(int i=1;i<9;i++)if(ht(mix(uTorch.xy,q,float(i)/10.))>max(2.6,hh+.4))v=.15;return vec3(3.4,2.4,1.1)*v*exp(-a/14.)*smoothstep(a*.5+3.,a*.25+.6,b)/uExp;}
// 0 nothing, 1 the front, 2 its upper edge, 3 the outer side, 4 the edge of a side, 5 a thing, 6 the inside, 7 the hole
int find(){ivec2 px=ivec2(gl_FragCoord.xy);vec2 u=vec2(px)+uCrop+uPar+.5;vec2 r=vec2((u.x-CX)/F,(CY-u.y)/F);float s=uDr.y,cx=uDr.x,zf=Z+s,gz=texelFetch(uBase,px,0).a;gz=gz>15.?gz-20.:gz>5.?gz-10.:abs(gz);
 #define AT(Q_) (EYE+vec3(r,-1.)*(EYE.z-(Q_)))
 vec3 C=AT(Z);bool hole=abs(C.x-cx)<W&&C.y>Y0&&C.y<Y1&&abs(gz-1./(EYE.z-Z))<.0095;if(hole)gz=0.;iz=0.;c=vec3(0);
 P=AT(zf);
 if(abs(P.x-cx)<W&&P.y>Y0&&P.y<Y1){iz=1./(EYE.z-zf);if(gz>iz+.004)return 0;
  // the face is the one of the closed drawer in the same light, knob and grain and all, taken from the picture of the room. Where the chair hides it there, from the other half
  got=false;for(int k=0;k<2;k++){vec2 l=vec2(k==0?P.x:2.*cx-P.x,P.y);ivec2 e=ivec2(floor(vec2(CX+(l.x-EYE.x)/(EYE.z-Z)*F,CY-(l.y-EYE.y)/(EYE.z-Z)*F)-uCrop-uPar));if(any(lessThan(e,ivec2(0)))||e.x>=int(uSize.x)||e.y>=int(uSize.y))continue;vec4 b=texelFetch(uBase,e,0);if(abs(abs(b.a)-1./(EYE.z-Z))<.0095){c=b.rgb;got=true;break;}}
  n=vec3(0,0,1);return 1;}
 float dn=-r.y,k=(EYE.y-Y1)/max(dn,1e-4),z=EYE.z-k;
 // the upper edge of the front, two centimetres thick
 if(z<zf&&z>zf-.022){P=AT(z);if(abs(P.x-cx)<W){iz=1./k;if(gz>iz+.004)return 0;n=vec3(0,1,0);return 2;}}
 // the outer side that looks to the viewer
 {float X=cx>EYE.x?cx-W+.012:cx+W-.012;if(abs(cx-EYE.x)>W){float q=(X-EYE.x)/r.x;P=EYE+vec3(r,-1.)*q;if(q>0.&&P.z<zf-.02&&P.z>.70&&P.y>.614&&P.y<.674){iz=1./q;if(gz>iz+.004)return 0;n=vec3(sign(EYE.x-cx),0,0);return 3;}}}
 // through the opening
 {float kt=(EYE.y-.674)/max(dn,1e-4);P=AT(EYE.z-kt);if(abs(P.x-cx)<W&&abs(P.x-cx)>W-.020&&P.z<zf&&P.z>.70){iz=1./kt;if(gz>iz+.004)return 0;n=vec3(0,1,0);return 4;}if(abs(P.x-cx)<W-.012&&P.z<zf&&P.z>.60){
   float kf=(EYE.y-FL)/dn,X=r.x>0.?cx+W-.020:cx-W+.020,ks=(X-EYE.x)/r.x;bool side=ks>0.&&ks<kf;float q=side?ks:kf;P=EYE+vec3(r,-1.)*q;iz=1./q;
   // the ray comes down into the drawer and meets the first thing that is higher than itself
   {vec3 d=vec3(r,-1.);for(int i=0;i<64;i++){float h=6.25-float(i)*.1,e=(EYE.y-FL-h*.01)/dn;vec3 p=EYE+d*e;vec2 u=vec2((p.x-cx+.305)*100.,(zf-.022-p.z)*100.);if(u.y<0.||e>q)continue;if(u.x<0.||u.x>=61.||u.y>=37.)break;vec4 t=rel(u);float H=t.a*6.375;if(H<h)continue;if(H<.02)break;
     iz=1./e;if(gz>iz+.004)return 0;P=p;qq=u;hh=H;al=toLin(t.rgb);float a=ht(u+vec2(.3,0))-ht(u-vec2(.3,0)),b=ht(u+vec2(0,.3))-ht(u-vec2(0,.3));
     wall=H-h>.45?.62+.38*smoothstep(0.,2.4,h):0.;n=wall>0.?normalize(vec3(-a*.1,.35,1.)):normalize(vec3(-clamp(a*1.6,-2.,2.),1.,clamp(b*1.6,-2.,2.)));op=deep(P,zf);return 5;}}
   if(gz>iz+.004)return 0;n=side?vec3(-sign(r.x),0,0):vec3(0,1,0);op=deep(P,zf)*(side?1.1+.7*smoothstep(.622,.674,P.y):mix(.55,1.,smoothstep(.0,.05,W-.020-abs(P.x-cx))));
   qq=vec2((P.x-cx+.305)*100.,(zf-.022-P.z)*100.);hh=0.;wall=0.;al=side?wood_(P.zy,.9):toLin(rel(qq).rgb);
   return 6;}}
 if(hole){P=C;iz=1./(EYE.z-Z);n=vec3(0,0,1);return 7;}return 0;}
void main(){o=vec4(0);int m=find();if(m==0)discard;gather(P,n);float s=uDr.y;
 if(m==1){if(!got)c=wood_(P.xy,.8)*light(1.)*uExp;
  // out in the room it catches more light, most at its upper edge
  c*=1.+1.1*s+.55*smoothstep(.0075,.002,Y1-P.y);c+=wood_(P.xy,.6)*light(.35)*uExp*smoothstep(.0,.2,s)+uDr.z*.15*c;o=vec4(c,SH);}
 else if(m==2)o=vec4(edge(P),SH);
 else if(m==3)o=vec4(wood_(P.zy*vec2(1.,1.),.55)*light(.55)*uExp,SH);
 else if(m==4)o=vec4(edge(P)*.62*smoothstep(.86,1.02,P.z),SH);
 else{vec3 L=m==7?vec3(0):light(op)*shade()+(m==5||n.y>.5?torch(qq):vec3(0));if(m==5){o=vec4(al*L*uExp*.98,-SH);if(uTorch.w>.5&&length(qq-uTorch.xy)<1.6)o.rgb=vec3(9.,7.5,4.6);}else if(m==6)o=vec4(al*L*uExp*.92,SH);
 else o=vec4(wood_(P.xy,.10)*light(.4)*uExp,SH);}}`;
// Small loose things: petals, leaves, sparks and the letters. xy place, z width and height, w depth (0: outside the window)
export const BITV=HEAD+COMMON+`uniform sampler2D uTree;uniform vec4 uB[72];uniform vec3 uBc[72];flat out vec3 vC;flat out vec2 vS;
void main(){vec4 b=uB[gl_VertexID];vC=uBc[gl_VertexID];vS=vec2(mod(b.z,8.),floor(b.z/8.));vec2 q=floor(b.xy);ivec2 g=clamp(ivec2(q+uCrop+(b.w<=0.?uCSh:uPar)),ivec2(-GX,-GY),ivec2(GW-GX-1,575));vec2 cw=EYE.xy+vec2(float(g.x)+.5-CX,CY-float(g.y)-.5)*(2.855/F),ce=clEd(cw.y);bool hid=b.w<=0.?idAt(g)!=0||cw.x<ce.x&&cw.x>CLL||cw.x>ce.y&&cw.x<CLR||b.w<-1.&&texelFetch(uTree,ivec2(q),0).a<.5:b.w<9.&&idAt(g)!=0&&invZ(g)>b.w+.006;float m=max(vS.x,vS.y);gl_Position=hid?vec4(9,9,9,1):vec4((q+m*.5)/uSize*2.-1.,0,1);gl_PointSize=m;}`;
export const BITF=HEAD+`flat in vec3 vC;flat in vec2 vS;out vec4 o;void main(){vec2 p=gl_PointCoord*max(vS.x,vS.y);if(p.x>vS.x||p.y>vS.y)discard;o=vec4(vC,-1.);}`;
// The page that turns: a sheet that rolls up around a cylinder and goes away over the fold. uPage = way, lift of the corner, -
export const PAGEV=HEAD+COMMON+`uniform vec3 uPage;out vec3 vP,vN;out vec2 vU;
void main(){int k=gl_VertexID/6,c=gl_VertexID%6;int gx=k%28,gz=k/28;ivec2 e=c==0?ivec2(0):c==1||c==3?ivec2(1,0):c==2||c==5?ivec2(0,1):ivec2(1);if(c==3)e=ivec2(1,0);float s=float(gx+e.x)/28.,v=float(gz+e.y)/4.;float L=NH.x*2.,x=s*L,r=.017,xc=uPage.x>.001?L*(1.-uPage.x)+.03*(v-.5)*sin(uPage.x*3.1416):L-uPage.y*.075*max(v-.15,0.);
 vec3 p=vec3(x,.0015,0),n=vec3(0,1,0);if(x>xc){float a=(x-xc)/r,am=uPage.x>.001?PI:.9;if(a<am){p=vec3(xc+sin(a)*r,.0015+(1.-cos(a))*r,0);n=vec3(-sin(a),cos(a),0);}else{float b=x-xc-am*r;p=vec3(xc+sin(am)*r+cos(am)*b,.0015+(1.-cos(am))*r+sin(am)*b,0);n=vec3(-sin(am),cos(am),0);}}
 if(p.x<0.){p.y=max(p.y+p.x*1.5,-.01);p.x*=.15;}
 vU=vec2(s,v);vP=nWor(vec3(p.x-NH.x,p.y,(v*2.-1.)*NH.y));float ca=cos(NA),sa=sin(NA);vN=vec3(ca*n.x,n.y,sa*n.x);float z=EYE.z-vP.z;vec2 q=vec2(CX+(vP.x-EYE.x)/z*F,CY-(vP.y-EYE.y)/z*F)-uCrop-uPar;gl_Position=vec4(q/uSize*2.-1.,1.-1./z,1.);}`;
export const PAGEF=HEAD+COMMON+`uniform sampler2D uNews;uniform vec3 uSky[3],uScrC[3];in vec3 vP,vN;in vec2 vU;out vec4 o;
void main(){vec3 n=normalize(vN),V=normalize(EYE-vP);bool back=dot(n,V)<0.;vec3 alb=toLin(texelFetch(uNews,ivec2(min(vU,vec2(.999))*vec2(72.,18.)),0).rgb);if(back){n=-n;alb=mix(vec3(.50,.44,.34),alb,.22);}
 vec3 irr=(uSky[0]+uSky[1])*.13*(.6+.4*n.y)+uSky[2]*.12*(.5+.5*n.z)+uLampC*.05+uScrC[1]*.10+vec3(.006);
 for(int i=0;i<2;i++){vec3 L=i==0?uSunD:normalize(uLampP-vP);float d=dot(n,L),k=max(d,0.)+.30*max(-d,0.);if(i==0){if(dot(uSunC,vec3(1))>.0005)irr+=uSunC*k*SHADE(uSunS,(uSunM*vec4(vP+n*.01+L*.02,1)).xyz)*curtain(vP,L)*glassSun(vP);}else irr+=uLampC*lampPro(vP)*lampVis(vP+n*.01+L*.02,1.)*k;}
 o=vec4(alb*irr*uExp,1./(EYE.z-vP.z));}`;
