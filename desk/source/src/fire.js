// Fireworks over the bay on fixed days, from the clock of the visitor's machine; nothing is asked from a server. On every other day this file only compares two numbers
import {hs,cl,ss,mul} from './maths.js';
// One row for each date in Singapore: month, day, whose colours, and whether the midnight that ends the day is counted down on the monitor. Add a date here
export const DAYS=[[5,1,'labour'],[8,9,'national'],[12,31,'newyear',true],[1,1,'newyear']];
export const OCCASIONS=['date','none','national','labour','newyear'];
const H=36e5,D=24*H,Z=8*H,midnight=t=>Math.floor((t+Z)/D)*D-Z; // Singapore has no summer time
const row=t=>{const d=new Date(t+Z);return DAYS.find(r=>r[0]==d.getUTCMonth()+1&&r[1]==d.getUTCDate())};
export const occasionAt=t=>row(t)?.[2]??null;
// the seconds around a counted midnight: left 10 to 1 before it, since 0 to 90 after it
export const BIG=90;
export const STILL=[2.05,1.65]; // the second: the ages of the two bursts in a picture that stands still
export const countAt=t=>{const m=midnight(t),s=(t-m)/1e3;if(s<BIG&&row(m-1)?.[3])return{since:s,year:new Date(t+Z).getUTCFullYear()};const l=(m+D-t)/1e3;return l<=10&&row(t)?.[3]?{left:Math.ceil(l)}:null};
// when one of the two can change next
export const nextChange=t=>{const m=midnight(t),c=countAt(t);if(c)return t+100;const e=m+D;return row(t)?.[3]&&e-1e4>t?e-1e4:e};
// the occasion that comes next, for those who knock on the water on another day
export const comingUp=t=>{for(let i=0;i<370;i++){const k=occasionAt(t+i*D);if(k)return k}return'newyear'};
const RED=[1,.07,.05],WHITE=[1,.88,.74],GOLD=[1,.56,.15],JADE=[.12,.95,.42],SEA=[.10,.62,.95],LILAC=[.62,.28,1],PINK=[1,.22,.48],AMBER=[1,.38,.06];
// kinds: 0 a round one, 1 a willow, 2 a ring, 3 one that crackles
const SETS={national:{first:[[0,RED,RED],[0,WHITE,WHITE],[2,RED,WHITE]],then:[[0,RED,WHITE],[0,WHITE,RED],[2,WHITE,WHITE],[2,RED,RED],[1,WHITE,WHITE],[3,RED,WHITE],[1,GOLD,GOLD]]},
 labour:{first:[[0,AMBER,JADE],[2,JADE,JADE]],then:[[0,JADE,AMBER],[0,SEA,WHITE],[1,GOLD,GOLD],[2,AMBER,AMBER],[3,JADE,WHITE],[0,AMBER,AMBER]]},
 newyear:{first:[[1,GOLD,GOLD],[0,GOLD,WHITE]],then:[[1,GOLD,GOLD],[0,LILAC,PINK],[0,SEA,WHITE],[2,GOLD,GOLD],[3,GOLD,WHITE],[0,PINK,GOLD],[2,JADE,SEA],[0,GOLD,RED],[3,LILAC,WHITE]]}};
const LIFE=[2.3,3.9,2.1,2.7],RISE=1.15;
export const BARGES=[[354,200],[389,201],[424,200]]; // on the water in front of the hotel
// the show: shells with a start, a place and a kind. All that follows is a formula of their age, so nothing is made while it runs
export function show(seed=1){const F={shells:[],smoke:[],n:0,wait:.2,ev:[],loud:0},r=k=>hs(F.n*7+k,seed+500);
 // most of them over and beside the towers, high and low, small and large in turn, so that several stand in the sky at once
 F.add=(set,big,age=0)=>{const l=SETS[set],n=F.n,f=l.first[n]||l.then[Math.floor(r(1)*l.then.length)],b=BARGES[Math.floor(r(2)*3)],kind=f[0],size=(n%3==0?1.15:n%3==1?.62:.88)*(.9+.25*r(5))*(set=='labour'?.85:set=='newyear'?1.12:1)*(big?1.12:1),low=n%4==3;
  F.shells.push({kind,a:f[1],b:f[2],x0:b[0],y0:b[1],x:low?(r(3)<.5?292+26*r(4):428+10*r(4)):318+104*((n*.618+r(3)*.35)%1),y:low?116+14*r(4):kind==1?82+12*r(4):72+36*((n*.38+r(4)*.5)%1),R:(kind==1?36:kind==2?27:31)*size,seed:n%97,t:age-RISE,burst:age>RISE});F.n++};
 // how long until the next one starts: never less than .34 s, so there are no more than three in a second. A breath after each eighth, and never a dark sky for more than two seconds
 F.step=(dt,o)=>{F.wait-=dt;if(o.on&&F.wait<=0&&F.shells.length<11){F.add(o.set,o.big);const q=r(6);F.wait=o.left<14?.34+.06*q:o.big?.36+.34*q:o.set=='labour'?.75+.6*q:F.n%8==0?1.5:o.set=='newyear'?.38+.5*q:.45+.55*q}
  for(const s of F.shells){s.t+=dt;if(!s.burst&&s.t>=0){s.burst=true;F.ev.push(s);F.smoke.push({x:s.x,y:s.y+3,r:9,a:.9});if(F.smoke.length>5)F.smoke.shift()}}
  if(F.shells.some(s=>s.t>LIFE[s.kind]))F.shells=F.shells.filter(s=>s.t<=LIFE[s.kind]);
  for(const m of F.smoke){m.r+=dt*4.5;m.x+=dt*(1.5+9*o.wind);m.a*=Math.exp(-dt*.28)}if(F.smoke.length&&F.smoke[0].a<.03)F.smoke.shift();return F.shells.length>0||F.smoke.length>0};
 // how bright a burst is: it rises in a tenth of a second and falls slowly, so nothing flashes
 F.power=s=>s.t<0?0:ss(0,.11,s.t)*Math.exp(-s.t*(s.kind==1?.75:1.25));
 // the three strongest, as light with a colour and a place, and their sum
 F.light=k=>{const l=F.shells.map(s=>[F.power(s),s]).sort((a,b)=>b[0]-a[0]).slice(0,3),c=[],p=[],sum=[0,0,0];for(let i=0;i<3;i++){const [w,s]=l[i]||[0,null],v=s?s.a.map((x,j)=>(x*.7+s.b[j]*.3)*w*k):[0,0,0];c.push(...v);p.push(s?s.x:0,s?s.y+6*Math.max(0,s.t):0);v.forEach((x,j)=>sum[j]+=x)}return{c,p,sum}};
 return F}
// the sparks: points. Each stands on a ball, a ring or a willow, slows down in the air, falls, and leaves two or three weaker ones where it just was
export const FIREV=(HEAD,COMMON)=>HEAD+COMMON+`uniform sampler2D uTree,uLand;uniform vec4 uS,uK;uniform vec3 uA,uB;uniform float uDim;flat out vec3 vC;
bool behind(ivec2 g,bool town){ivec2 gp=g+ivec2(uCSh);if(idAt(gp)!=0)return true;vec2 w=EYE.xy+vec2(float(gp.x)+.5-CX,CY-float(gp.y)-.5)*(2.855/F),e=clEd(w.y);if(w.x<e.x&&w.x>CLL||w.x>e.y&&w.x<CLR)return true;ivec2 t=g-ivec2(uCrop);if(all(greaterThanEqual(t,ivec2(0)))&&t.x<int(uSize.x)&&t.y<int(uSize.y)&&texelFetch(uTree,t,0).a>.5)return true;
 if(town&&g.x>-32&&g.x<688&&g.y>=118&&g.y<294)for(int l=0;l<3;l++)if(texelFetch(uLand,ivec2(g.x+32+(l==2?int(uPar.x):0),g.y-118+l*176),0).a>.5)return true;return false;}
void main(){gl_Position=vec4(9,9,9,1);gl_PointSize=1.;vC=vec3(0);int kind=int(uK.x),L=kind==1?7:kind==2?3:5,i=gl_VertexID/L,l=gl_VertexID%L;float n=uK.y/float(L),h=hs(ivec2(i,int(uS.w))),h2=hs(ivec2(i+400,int(uS.w)));vec2 p;vec3 c;
 if(uS.z<0.){ // on its way up from the barge: one spark, and a few that fall from it
  if(gl_VertexID>5)return;float u=1.+uS.z/1.15,k=float(gl_VertexID);if(u<0.)return;float e=1.-(1.-u)*(1.-u);p=mix(uB.xy,uS.xy,e);if(k>0.){p+=vec2((h-.5)*2.4,1.5+k*1.6+2.*h2);if(h2<.3)return;}c=vec3(1.,.62,.30)*(k<1.?1.1:.45)*(1.-.4*u);
  if(behind(ivec2(floor(p)),false))return;vC=c*uDim;gl_Position=vec4((floor(p)-uCrop+.5)/uSize*2.-1.,0,1);return;}
 float a=uS.z-float(l)*(kind==1?.09:.05);if(a<0.)return;
 vec3 d;if(kind==2){float t=6.2832*float(i)/n;d=vec3(cos(t),sin(t)*.42,0.);float r=uS.w*.7;d.xy=vec2(d.x*cos(r)-d.y*sin(r),d.x*sin(r)+d.y*cos(r));}else{float z=1.-2.*(float(i)+.5)/n,t=float(i)*2.39996;d=vec3(sqrt(1.-z*z)*vec2(cos(t),sin(t)),z)*(.90+.16*h);}
 bool core=kind==0&&i%3==0;if(core)d*=.52;float k=kind==1?1.35:2.5,s=1.-exp(-k*a),life=kind==1?3.9:kind==3?2.7:2.2;p=uS.xy+d.xy*uK.z*s+vec2(uK.w*a*a*1.6,(kind==1?7.5:5.)*(a-s/k));
 float f=smoothstep(life*(.62+.38*h),life*.25,uS.z)*pow(kind==1?.80:.68,float(l));c=mix(core?uB:uA,vec3(1.,.93,.80),exp(-uS.z*4.5));
 // it cools: brighter colour first, then a deep red
 c=mix(c,c*vec3(.75,.22,.20),smoothstep(life*.45,life,uS.z));if(kind==3){float w=step(.55,fract(h*7.+uS.z*(3.+4.*h2)));f*=uS.z>.55?w*1.3:.8;if(uS.z>.55)c=mix(c,vec3(1.,.92,.8),.6);}else if(uS.z>life*.5)f*=.55+.45*step(.4,fract(h*9.+uS.z*3.));
 if(f<.04||behind(ivec2(floor(p)),true))return;vC=c*f*(2.3+3.5*exp(-uS.z*3.))*uDim;if(l==0&&uS.z<.75&&h2<.45)gl_PointSize=2.;gl_Position=vec4((floor(p)-uCrop+.5)/uSize*2.-1.,0,1);}`;
export const FIREF=`#version 300 es
precision highp float;flat in vec3 vC;out vec4 o;void main(){o=vec4(vC,0);}`;
// their light on what lies outside: the clouds in their own shape, long broken streaks on the water, a little on fronts and leaves, and the smoke of the last ones
export const FGLOW=(HEAD,COMMON)=>HEAD+COMMON+`uniform sampler2D uTree,uLand,uBase;uniform vec3 uFc[3];uniform vec2 uFp[3];uniform vec4 uSm[5];uniform float uT2;out vec4 o;
void main(){ivec2 px=ivec2(gl_FragCoord.xy),q=px+ivec2(uCrop);o=vec4(0);if(q.x<4||q.x>652||q.y<40||q.y>290)return;ivec2 gp=q+ivec2(uCSh);int id=idAt(gp);if(id!=0){if(id!=10&&id!=8)return;vec3 c=texelFetch(uBase,px,0).rgb;for(int i=0;i<3;i++){vec2 d=vec2(q)-uFp[i];o.rgb+=uFc[i]*(c*2.6+.012)*exp(-dot(d,d)/(id==8?5000.:3200.));}return;}vec2 w=EYE.xy+vec2(float(gp.x)+.5-CX,CY-float(gp.y)-.5)*(2.855/F),e=clEd(w.y);if(w.x<e.x&&w.x>CLL||w.x>e.y&&w.x<CLR)return;
 vec3 c=texelFetch(uBase,px,0).rgb,s=vec3(0);bool tree=texelFetch(uTree,px,0).a>.5,town=false;if(q.y>=118&&q.y<294)for(int l=0;l<3;l++)if(texelFetch(uLand,ivec2(q.x+32+(l==2?int(uPar.x):0),q.y-118+l*176),0).a>.5)town=true;float lum=dot(c,vec3(.3,.5,.2));bool sea=!town&&!tree&&float(q.y)>CY;
 for(int i=0;i<3;i++){vec2 d=vec2(q)-uFp[i];float r=dot(d,d),g=exp(-r/5200.);if(sea){float y=float(q.y)-CY,j=vn(vec2(float(q.x)*.09,float(q.y)*.9+uT2*1.7)),k=exp(-pow((d.x+(j-.5)*9.)/(5.+y*.42),2.));s+=uFc[i]*(k*smoothstep(.34,.62,vn(vec2(float(q.x)*.22-uT2*.5,float(q.y)*1.3+uT2*1.1)))*.95+g*.035);}
  else if(tree)s+=uFc[i]*(c*4.+.010)*g;else if(town)s+=uFc[i]*(c*2.8+.016)*g;else s+=uFc[i]*(.16*exp(-r/90.)+.034*exp(-r/900.)+min(lum,.30)*1.35*g);}
 if(!tree&&!town&&!sea)for(int i=0;i<5;i++){vec4 m=uSm[i];if(m.w<.02)continue;vec2 d=(vec2(q)-m.xy)/vec2(m.z*1.25,m.z*.8);float k=smoothstep(1.,.25,length(d)+(vn(vec2(q)*.11+m.w*3.)-.5)*1.1)*m.w;vec3 l=vec3(.012,.011,.018);for(int n=0;n<3;n++){vec2 z=m.xy-uFp[n];l+=uFc[n]*.085*exp(-dot(z,z)/2600.);}s+=l*k;}
 o=vec4(s,0);}`;
