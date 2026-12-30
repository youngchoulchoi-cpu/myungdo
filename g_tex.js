'use strict';
/* 물건 질감: 조각마다 나무·돌·쇠·나무껍질·옹기·회벽을 가려 사진풍 그림과 요철을 입힘. 그림은 바닥·벽과 같은 tx_ 를 같이 써서 더 받는 것이 없음 */
/* 조각 색으로 재질을 정함. 0 그대로(눈·불빛·구슬) 1 나무 2 돌 3 쇠·놋쇠 4 나무껍질 5 옹기 6 회벽·종이 7 짚·흙 8 뼈·초 9 단청칠한 나무 10 물 11 천 12 바위 13 잔디(봉분) */
const MATC={0x4a2a18:5,0x3a2014:5,0x5a3420:5,0xb08838:3,0xc09030:3,0x9a8448:3,0x2c2824:3,0x3a3630:3,0x33363c:3,0x3a3a3e:3,0x44444a:3,0x34343a:2,0x7a2418:9,0x8a2618:9,0x2a5a4a:9,0x8a3a2a:11,0x5c5a34:13,0x6a6240:13,0x8a7448:7,0x80693e:7,0x937d50:7,0x6a5630:7,
 0xb8ab90:6,0xcabf9e:6,0x5a4a4a:6,0xb0a484:8,0xa89c7c:8,0xe0d8c0:8,0xffd890:0,0xffc070:0,0xff6a20:0,0xe8e0c8:0,0xd8ccb0:0,0x100c08:0,0x0a0806:0,0x000000:0,0x9a4a2a:0,0xc0a050:0,0x4a6a5a:0,0x7a7a80:0,0x1a3a48:10,0xbfe4ff:0,0x86c0f0:0,0x5a4a40:2,0x2c1c12:4,0x2a1c16:12};
const _hs={},matOf=c=>{if(typeof c!=='number')return 0;if(MATC[c]!==undefined)return MATC[c];new T.Color(c).getHSL(_hs);return _hs.s<.2?2:_hs.h>.2&&_hs.h<.5?5:1};
/* 조각마다 제 자리표를 만듦: 긴 쪽이 y 라서 나뭇결이 기둥을 따라감. 크기는 땅 길이와 같아 그림이 늘어나지 않음 */
let _pi=0;function locA(g,s,id){const p=g.attributes.position,n=g.attributes.normal,c=p.count,L=new Float32Array(c*4),N=new Float32Array(c*3);g.computeBoundingBox();const b=g.boundingBox,D=[(b.max.x-b.min.x)*s[0],(b.max.y-b.min.y)*s[1],(b.max.z-b.min.z)*s[2]],l=D[1]>=Math.max(D[0],D[2])*.98?1:D[0]>D[2]?0:2,a=l===0?1:0,e=l===2?1:2,k=_pi++,ox=k*.377%7,oy=k*.713%5,P=[p.getX.bind(p),p.getY.bind(p),p.getZ.bind(p)],Q_=[n.getX.bind(n),n.getY.bind(n),n.getZ.bind(n)];
 for(let i=0;i<c;i++){L[i*4]=P[a](i)*s[a]+ox;L[i*4+1]=P[l](i)*s[l]+oy;L[i*4+2]=P[e](i)*s[e]+ox;L[i*4+3]=id;const x=Q_[a](i)/(s[a]||1),y=Q_[l](i)/(s[l]||1),z=Q_[e](i)/(s[e]||1),q=Math.hypot(x,y,z)||1;N[i*3]=x/q;N[i*3+1]=y/q;N[i*3+2]=z/q}
 g.setAttribute('lp',new T.BufferAttribute(L,4));g.setAttribute('ln',new T.BufferAttribute(N,3));return g}
/* 모서리를 깎은 상자: 점은 24개 그대로, 면만 늘어남. 깎인 자리에 빛이 걸림 */
function cBox(s){const m=Math.min(...s);if(m<.06)return BX;const w=Math.min(.035,m*.16),h=s.map(v=>.5-w/v),P=[],N=[],X=[],at={};for(let a=0;a<3;a++)for(const d of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const p=[0,0,0],n=[0,0,0],b=(a+1)%3,c=(a+2)%3;p[a]=d*.5;p[b]=u*h[b];p[c]=v*h[c];n[a]=d;const S=[0,0,0];S[a]=d;S[b]=u;S[c]=v;at[a+S.join()]=P.length/3;P.push(...p);N.push(...n)}
 const id=(a,S)=>at[a+S.join()],tri=(i,j,k,o)=>{const A=[i,j,k].map(q=>P.slice(q*3,q*3+3)),e=A[1].map((v,q)=>v-A[0][q]),f=A[2].map((v,q)=>v-A[0][q]),c=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];c[0]*o[0]+c[1]*o[1]+c[2]*o[2]>0?X.push(i,j,k):X.push(i,k,j)},sg=[-1,1];
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,S=(d,u,v)=>{const q=[0,0,0];q[a]=d;q[b]=u;q[c]=v;return q};for(const d of sg){const o=S(d,0,0),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>id(a,S(d,u,v)));tri(q[0],q[1],q[2],o);tri(q[0],q[2],q[3],o);/* 면과 면 사이 */for(const u of sg){const o2=S(d,u,0),k=[id(a,S(d,u,-1)),id(a,S(d,u,1)),id(b,S(d,u,1)),id(b,S(d,u,-1))];tri(k[0],k[1],k[2],o2);tri(k[0],k[2],k[3],o2)}}}
 for(const x of sg)for(const y of sg)for(const z of sg){const S=[x,y,z];tri(id(0,S),id(1,S),id(2,S),S)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(X);return g}
/* ── 칠하기 ── */
/* 세 방향에서 비춰 섞음. 휴대전화는 가장 가까운 한 방향만 써서 가볍게 */
const TEXF=`varying vec4 vLp;varying vec3 vLn;uniform sampler2D tW,tWn,tR,tRn,tG;vec3 gG;float gR,gM;
void tri(sampler2D A,sampler2D B,vec3 p,vec3 n,out vec3 c,out vec3 g){vec3 w=pow(abs(n)+.001,vec3(6.));
#ifdef LOWT
float m=max(w.x,max(w.y,w.z));w=m==w.y?vec3(0.,1.,0.):m==w.x?vec3(1.,0.,0.):vec3(0.,0.,1.);vec2 u=w.y>.5?p.xz:w.x>.5?p.zy:p.xy;c=texture2D(A,u).rgb;vec2 b=texture2D(B,u).xy*2.-1.;g=w.y>.5?vec3(b.x,0.,b.y):w.x>.5?vec3(0.,b.y,b.x):vec3(b,0.);
#else
w/=w.x+w.y+w.z;c=texture2D(A,p.zy).rgb*w.x+texture2D(A,p.xz).rgb*w.y+texture2D(A,p.xy).rgb*w.z;vec2 x=texture2D(B,p.zy).xy*2.-1.,y=texture2D(B,p.xz).xy*2.-1.,z=texture2D(B,p.xy).xy*2.-1.;g=vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z,0.)*w.z;
#endif
}
`;
/* 바위 그림(rk_a·rk_n)은 밝아서 예전 어두운 그림의 밝기로 맞춰 씀 */
const TRIR='void triR(vec3 p,vec3 n,out vec3 c,out vec3 g){tri(tR,tRn,p,n,c,g);c*=.284;}\n';
const COLF=`{float id=floor(vLp.w+.5);
#ifdef ROCKT
id=12.;
#endif
vec3 p=vLp.xyz,n=normalize(vLn+vec3(0.,1e-4,0.)),c=vec3(1.),g=vec3(0.),q;gG=vec3(0.);gR=.8;gM=0.;vec3 k=diffuseColor.rgb;float l;vec3 z1=texture2D(nz,vWp.xz*.23+vWp.y*.19).rgb,z2=texture2D(nz,p.xy*1.9+p.z*1.3).rgb;
if(id>12.5){/* 봉분 잔디: 사진 풀결에 마른 자리와 이끼 */tri(tG,tG,p*.55,n,c,g);l=c.g*8.;k*=(.2+l*.85)*(.4+z1.r*.75)*(.6+.8*z2.b);k=mix(k,k*vec3(1.12,1.,.78),smoothstep(.45,.7,z1.g));gG=vec3(z2.r-.5,0.,z2.g-.5)*.8;gR=1.;}
else if(id>11.5){/* 바위: 큰 결 위에 잔결을 겹치고, 비 자국·이끼·눈·젖은 자리·흙때를 얹음 */triR(p*.34,n,c,g);
#ifndef LOWT
{vec3 c2,g2;triR(p*1.55+.37,n,c2,g2);c*=clamp(.12+.88*c2.g*26.,.25,2.6);g=g*1.2+g2*.9;}
#endif
float up=normalize(vWn).y,st=texture2D(nz,vec2((vWp.x+vWp.z)*.7,vWp.y*.11)).r;k=mix(k,vec3(dot(k,vec3(.333))),.4)*(.13+c*11.);k*=(.66+.68*z1.r)*(.74+.52*z2.b);k*=mix(vec3(1.07,1.,.9),vec3(.92,1.,1.08),z1.b);k*=1.-.42*smoothstep(.5,.72,st)*(1.-max(up,0.));gG=-g*1.7;gR=.93-min(.18,c.g*1.6);gR=mix(gR,.38,rk.z*smoothstep(.42,.68,z1.r)*.8);
float ms=smoothstep(.50,.72,up*.42+z1.g*.55+z2.r*.28-.08)*rk.x;k=mix(k,vec3(.030,.038,.014)*(.3+1.5*z2.g),ms*.75);gG=mix(gG,vec3(z2.r-.5,0.,z2.g-.5)*.5,ms*.7);gR=mix(gR,1.,ms);
float sn=smoothstep(.42,.62,up+(z2.r-.5)*1.1+(z1.r-.5)*.7-.12)*rk.y;k=mix(k,vec3(.27,.31,.37)*(.55+.8*z2.g),sn);gG*=1.-.85*sn;gR=mix(gR,.75,sn);
float dt=smoothstep(.55,0.,vWp.y+z2.r*.5-.22);k=mix(k,vec3(.04,.032,.024)*(.5+z2.g),dt*.6*(1.-rk.y));
if(rk.w>0.)totalEmissiveRadiance+=vec3(1.,.2,.03)*rk.w*smoothstep(.03,.0,c.g)*smoothstep(1.1,.0,vWp.y)*(.5+.5*z1.r)*1.3;}
else if(id<.5){gR=.5;}
else if(id<1.5||(id>8.5&&id<9.5)){q=p*vec3(.62,.5,.62);tri(tW,tWn,q,n,c,g);l=dot(c,vec3(.4,.4,.2))*22.;float f=texture2D(nz,vec2(p.x*7.+p.z*7.,p.y*.55)).r;if(id<2.){k=mix(k,vec3(dot(k,vec3(.333))),.4)*(.18+l*.56)*(.6+f*.7);gR=.86-l*.1;}else{float w=smoothstep(.56,.7,z2.r*.55+f*.45);k=mix(k*(.55+l*.35),vec3(.11,.075,.05)*(.4+l*.6),w);gR=mix(.42,.9,w);}gG=-g*vec3(1.3,.8,1.3);}
else if(id<2.5){q=p*1.15;triR(q,n,c,g);l=pow(clamp(c.g*30.,0.,3.),.55);k*=(.3+l*.36)*(.68+z2.g*.55);gG=-g*.6;gR=.93-l*.12;}
else if(id<3.5){float r=smoothstep(.38,.6,z2.r*.6+z1.g*.4);k=mix(mix(k,vec3(dot(k,vec3(.333))),.25)*(.45+z2.b*.5),vec3(.1,.045,.02)*(.5+z2.g),r*.62);gR=mix(.36,.9,r);gM=mix(.72,.1,r);gG=vec3(z2.r-.5,z2.g-.5,z2.b-.5)*.22;}
else if(id<4.5){q=p*vec3(1.7,.6,1.7);/* 껍질: 갈라진 줄이 줄기를 따라 서도록 그림을 돌려 씀 */triR(q.yxz,n.yxz,c,g);g=g.yxz;l=clamp(c.g*30.,0.,3.);k=mix(k,vec3(dot(k,vec3(.333))),.35)*(.28+l*.62);gG=-g*vec3(1.7,.6,1.7);gR=.95;}
else if(id<5.5){float a=smoothstep(.42,.66,z2.r*.5+z1.r*.5);k=mix(k,vec3(dot(k,vec3(.333))),.45)*(.36+z2.g*.45)*(.75+.5*texture2D(nz,vec2(.3,p.y*1.6)).r);k=mix(k,vec3(.10,.08,.06)*(.5+z2.g),a*.5);gR=.38+a*.45;gG=vec3(0.,texture2D(nz,vec2(.7,p.y*3.)).g-.5,0.)*.25;}
else if(id<6.5){q=p*.8;triR(q,n,c,g);float r6=pow(clamp(c.g*30.,0.,3.),.4),st=texture2D(nz,vec2((p.x+p.z)*2.1,p.y*.17)).r,pl=smoothstep(.60,.66,z1.r*.55+z2.r*.5),cr=(1.-smoothstep(.0,.028,abs(z2.b-.5)))*smoothstep(.45,.6,z1.b);
k*=(.5+r6*.2)*(.62+z1.r*.45);k*=mix(vec3(1.),vec3(.62,.55,.46),smoothstep(.45,.75,st)*.75);k*=1.-cr*.55;/* 벗겨진 자리에 짚 섞인 흙벽 */vec3 md=vec3(.15,.095,.055)*(.55+r6*.5)*(.6+.8*texture2D(nz,p.xy*vec2(9.,2.)+p.z*5.).r);k=mix(k,md,pl);gG=-g*mix(.22,.7,pl)+vec3(0.,cr*.2,0.);gR=.96;}
else if(id<7.5){float a=texture2D(nz,vec2(p.x*5.+p.y*.7,p.z*.8)).r,b=texture2D(nz,vec2(p.x*13.,p.z*1.7+p.y)).g;k*=.25+a*.75+b*.65;gG=vec3((a-.5)*1.1,0.,(b-.5)*.8);gR=1.;}
else if(id<8.5){k*=.6+z2.r*.65;gR=.6;gG=(z2-.5)*.25;}
else if(id<10.5){k*=.5;gR=.05;gM=.1;gG=vec3(sin(p.x*9.+gt_*1.7),0.,cos(p.z*8.-gt_*1.4))*.05;}
else{vec2 u=p.xy*vec2(26.,26.)+p.z*26.;float a=smoothstep(.4,.7,z1.r*.6+z2.r*.4);k=mix(k,vec3(dot(k,vec3(.333))),.5)*(.3+z1.g*.55)*(.84+.16*sin(u.x)*sin(u.y));k=mix(k,vec3(.05,.042,.034),a*.55);gR=.95;gG=vec3(cos(u.x)*.12+(z1.r-.5)*.5,cos(u.y)*.12,0.);}
/* 땅에 닿은 쪽의 흙때, 돌과 껍질 위쪽의 이끼 */
if(id>.5&&id<9.6){float d=smoothstep(.55,0.,vWp.y+z1.r*.35-.12);k=mix(k,vec3(.045,.036,.026)*(.6+z2.r),d*.62);gR=mix(gR,.95,d);gM*=1.-d;if(id>1.5&&id<4.6&&gM<.05){float m=smoothstep(.5,.66,z1.g*.65+z2.r*.35)*MOSS;k=mix(k,vec3(.05,.065,.02)*(.5+z2.g*1.2),m*.7);}}
/* 눈 고장에서는 윗면에 눈이 쌓임 */if(rk.y>.5&&id>.5&&id<9.6){float s=smoothstep(.45,.72,normalize(vWn).y+(z2.r-.5)*.6)*rk.y*smoothstep(.28,.5,vWp.y);k=mix(k,vec3(.27,.31,.37)*(.6+.7*z2.g),s);gG*=1.-.8*s;gM*=1.-s;gR=mix(gR,.8,s);}
diffuseColor.rgb=k;}`;
const NRMF=`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dh=vec2(dot(gG,dFdx(vLp.xyz)),dot(gG,dFdy(vLp.xyz)));vec3 v=abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2);float L=length(v);if(L>1e-12)normal=v/L;}`;
/* wPatch 로 만든 재질에 덧씌움 */
function texM(m,rock){const f=m.onBeforeCompile,low=TOUCH||Q<.7;m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,{tW:{value:txG('tx_wood.jpg',1)},tWn:{value:txG('tx_wood_n.jpg')},tR:{value:txG('rk_a.webp',1)},tRn:{value:txG('rk_n.webp')},tG:{value:txG('gs_a.webp',1)}});
 s.vertexShader='attribute vec4 lp;attribute vec3 ln;varying vec4 vLp;varying vec3 vLn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=lp;vLn=ln;\n#ifdef USE_INSTANCING\nvLp.xyz=lp.xyz*length(instanceMatrix[0].xyz)+instanceMatrix[3].xyz*.37;\n#endif');
 s.fragmentShader=(low?'#define LOWT\n':'')+(rock?'#define ROCKT\n':'')+'#define MOSS smoothstep(.1,.75,normalize(vWn).y)\n'+s.fragmentShader.replace('void main() {',TEXF+TRIR+'void main() {').replace('#include <color_fragment>','#include <color_fragment>\n'+COLF).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <normal_fragment_maps>',NRMF)};m.customProgramCacheKey=()=>'tex'+(rock?1:0)+(low?1:0);return m}
