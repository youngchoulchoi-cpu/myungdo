'use strict';
/* 요괴 겉모습: 살·뼈·털·껍질·돌·천·나무를 한 식으로 셈함. 무엇을 얼마나 섞을지는 숫자(uniform)로만 바꿔 셰이더 종류가 늘지 않음.
   무늬는 처음 자세의 자리로 읽어 몸을 움직여도 미끄러지지 않고, 마리마다 자리·빛깔이 조금씩 다름 */
/* fl 썩은 살 · sk 살결 · bo 뼈 · fu 털 · sh 껍질 · sc 비늘 · st 돌 · cl 천 · wd 나무 · mt 녹슨 쇠 · ds 빛깔 가라앉힘 · mo 이끼 · we 젖음 · fd 털 방향(0 등을 따라 뒤로, 1 아래로) · mu 흙때 · ro 거칠기 · va 마리마다 다름 · b 밝기 */
const MXK={zombie2:{fl:.9,cl:.6,we:.35,ds:.25,mu:.8},fallen2:{sk:1,cl:.2,ds:.3,mu:.7,va:1.3,b:.9},fshaman3:{sk:.9,cl:.5,ds:.38,mu:.7,b:.72},crow2:{fu:.75,fd:1,ro:.5,mu:0,b:1.25},wolf:{fu:1,fd:0,mu:.7,b:1.35},
skel:{bo:1,cl:.4,mt:1,mo:.35,ds:.15,b:.86},skmage:{bo:.8,cl:.9,mt:.6,ds:.1,b:1.1},bandit:{sk:.4,cl:.8,mt:.9,mu:1,ds:.15,b:.86},spear3:{sk:.3,cl:.8,mt:1,mu:.8,b:1.1},ghost:{cl:.9,mu:.9,ds:.15,we:.2,b:.8},
boar:{fu:1,fd:0,mu:1,ds:.35,b:1.05},hulk:{sk:1,cl:.25,ds:.2,mu:.7,b:.85},bat:{sk:.6,fu:.45,fd:1,ds:.2,b:1.3},spider:{sh:.8,fu:.4,fd:0,mu:.4,ds:.2,b:.85},bride3:{cl:1,fl:.35,mu:1,ds:.2,b:.75},
mummy:{cl:1,fl:.35,mu:1,ds:.3,b:.66},scarab:{sh:1,mu:.4,ro:.24,b:1.2},lizard:{sc:.8,mu:.5,ds:.3,ro:.42,b:.75},tiger:{fu:1,fd:0,mu:.7,ds:.2,b:.66},tombg4:{st:1,mo:.8,mu:.5,b:1.15},gmum3:{cl:.7,bo:.6,fl:.3,mt:.6,mu:.8,ds:.25,b:.75},
vulture2:{fu:.9,fd:1,mu:.3,ds:.35,b:.66},sand:{cl:.9,sk:.3,mt:.8,mu:.8,ds:.42,b:.62},imp2:{sk:1,we:.55,mo:.25,ds:.35,mu:.5,b:.78,va:1.3},impsh3:{sk:.6,cl:.8,mu:.8,ds:.4,b:.8},drown:{fl:.8,cl:.7,we:.85,mo:.5,ds:.2,b:.9},
frog:{sk:.9,we:.8,ds:.25,mu:.5,b:.9},mosq:{sh:.7,ds:.2,b:.5},vine:{sk:.35,sc:.2,we:.35,ds:.4,mu:.7,b:.72},zeal3:{cl:1,sk:.35,mt:.7,mu:.8,ds:.15,b:.85},priest3:{cl:1,sk:.3,mt:.5,mu:.8,b:1.5},turtle:{sc:.35,st:.35,mo:.9,mu:.7,ds:.25,b:.75},
oblv:{mt:1,cl:.4,b:1.25},vault2:{sk:1,cl:.3,mt:.6,ds:.46,mu:.6,b:.95},venom:{sk:.8,mt:.9,cl:.3,ds:.2,mu:.4},wraithf:{cl:1,ds:.1},corpser:{fl:.8,sk:.5,we:.5,cl:.3,ds:.35,mu:.7,b:.75},spawnl:{fl:.5,sh:.55,we:.7,ds:.3,b:.9},
enslv:{sk:.3,cl:.7,mt:1,mu:.8,ds:.1,b:.85},snowy:{fu:1,fd:1,ds:.5,mu:.8,b:.62},frosth:{cl:.8,we:.3,ds:.25,b:.75},imp5:{sk:1,cl:.3,ds:.15,mu:.5,b:1.15},siege:{sk:.9,mt:1,mu:.9,ro:.72,b:1.1},deathm3:{mt:1,cl:.6,mu:.5,b:1.2},
minot:{sk:.7,fu:.35,fd:1,mt:1,cl:.3,mu:.6,ds:.2,b:1},succ:{fu:1,fd:0,ds:0,mu:.35,b:.34},exped:{sk:.8,cl:.4,mt:.6,ds:.4,mu:.7,b:.75},scare:{wd:.7,cl:.8,mu:1,ds:.3,b:.68},jangsan2:{fu:1,fd:1,mu:.8,b:.72},egg:{cl:1,mu:.6,ds:0,b:.95},
puppet:{wd:.9,cl:.5,ds:.35,mu:.6,b:.75},bulga:{sk:.7,mt:1,sc:.25,mu:.7,b:1.1},inmyeon2:{fu:.9,fd:1,ds:.35,b:.8},crab:{sh:1,we:.5,mo:.4,mu:.4,ds:.3,ro:.34,b:.75},cent2:{sh:1,ds:.4,mu:.4,ro:.32,b:.62},bulgae:{fu:.7,fd:0,sk:.4,ds:.15,b:1},
samdu2:{fu:.55,fd:0,mt:.6,mu:.4,we:.2,b:1.2},jangs:{wd:1,mo:.8,mu:.8,ds:.15,b:.9},iceg:{ic:1,ds:.15,ro:.16,b:.26},cowk:{fu:.7,fd:1,sk:.3,mt:.9,cl:.4,mu:.8,ds:.2,b:.9},
mama3:{cl:1,fl:.7,mt:.4,we:.2,mu:.8,b:1.35},drfire4:{sc:1,ds:.25,ro:.38,b:.95},eoduk:{sk:.8,fl:.3,we:.3},heuk:{sk:.8,mt:1,cl:.4,ds:.15,b:1.05},drice4:{sc:1,ds:.3,we:.3,ro:.34,b:.75},grim:{mt:1,cl:.8,mu:.5,b:1.15},smith:{sk:1,cl:.4,mt:1,ds:.48,mu:.5,b:.75},
/* 2027-01 새로 빚은 것: 그림에 재질이 이미 있으므로 덧무늬는 옅게, 밝기만 밤 장면에 맞춤 */
zombie4:{fl:.5,cl:.25,we:.4,ds:.2,mu:.6,va:.8,b:.5,co:.35},dokk4:{sk:.25,cl:.15,mu:.5,ds:.05,va:1,b:.36},bandit4:{cl:.15,mt:.5,mu:.5,va:.8,b:.72},wolf4:{fu:.85,fd:0,mu:.6,ds:.4,b:.46},
/* 우두머리와 새로 빚은 저승 요괴 */bmama4:{cl:.15,mu:.2,ds:0,va:0,b:.55,ri:1.3,co:.35},beoduk4:{cl:.3,va:0},bheuk4:{cl:.15,ds:.1,mu:.2,va:0,b:.72},bgrim4:{mt:.5,cl:.1,mu:.2,ds:.7,va:0,b:.72},bsmith4:{sk:.15,mt:.2,mu:.3,va:0,b:.7},oblv4:{mt:.7,ds:.75,mu:.35,va:.6,b:.8},nelder:{cl:.2,mu:.35,va:0,b:.34},frost5:{ic:.3,cl:.15,ds:.1,mu:0,va:.4,b:.4,ri:1.3,co:1},frost6:{cl:.1,ds:0,mu:0,va:.3,b:.3,ri:1.2,co:.9},cowk5:{cl:.15,mu:.5,va:1.1,b:.62,ri:.7},cowf5:{cl:.15,mu:.4,va:1.1,b:.55,ri:.5},cowl5:{cl:.15,mu:.3,ds:.05,va:0,b:.5,ri:1,co:.5},oblv5:{mt:.35,mu:.2,va:.5,b:.85,ri:1.2,co:.7},vault5:{sk:.3,mu:.35,ds:.2,va:.5,b:.4,ri:1.2,co:.7},hulk5:{sk:.2,mo:.25,mu:.3,va:.7,ds:0,b:.55,ri:1,co:.55},corpser5:{fl:.4,we:.9,mu:.45,va:.6,ds:0,b:.35,ri:1,co:.55},minot5:{fu:.25,mu:.2,va:.5,b:.55,ri:1.1,co:.15},bgrim5:{mt:.3,mu:.1,ds:.1,va:0,b:.6,ri:1.2,co:.7},bsmith5:{sk:.4,mt:.15,mu:.35,ds:.1,va:0,b:.43,ri:1,co:.45},venom4:{sk:.1,va:.6,ds:.35,mu:.2,b:.5},minot4:{fu:.25,mt:.15,mu:.4,ds:.1,va:.7,b:.62},vault4:{sk:.2,va:.8,mu:.4,ds:.1,b:.66},hulk4:{mo:.2,sk:.2,fu:.15,mu:.6,va:.8,ds:.25,b:.42},corpser4:{fl:.4,we:.3,mu:.5,va:.7,ds:.1,b:.44},
/* 장터 도깨비 */dkg_club:{sk:.15,mu:.4,va:.7,b:.5,ri:1,co:.15,hv:1},dkg_wres:{sk:.45,mo:.45,mu:.55,ds:.3,va:.6,b:.27,ri:1,co:.1,hv:.7},dkg_fire:{cl:.15,mu:.3,va:.6,b:.5,ri:1,co:.3,hv:.35},dkg_one:{sk:.15,mu:.35,va:.8,b:.55,ri:1,co:.15,hv:.6},dkg_king:{cl:.05,sk:.03,mu:.15,ds:.05,va:0,b:.44,ri:1.3,co:.25},
/* 쇠붙이를 걸친 마을 사람 */scare7:{cl:.1,mu:.12,va:.6,ds:.25,b:.34,ri:1,co:.55},crow7:{fu:.25,fd:1,mu:0,va:.4,ds:.1,b:.95,ri:.9,co:.35},jangs7:{wd:.15,mo:.2,mu:.2,va:.6,ds:.25,b:.46,ri:1,co:.5},egg7:{mu:.1,va:.4,b:.85,ri:1.1,co:.5},boar7:{fu:.45,fd:0,mu:.15,va:.5,ds:.3,b:1.35,ri:1.1,co:.42},bat7:{sk:.1,mu:0,va:.7,b:1.1,ri:.45,co:.35},spider7:{sh:.45,ro:.3,mu:0,va:.7,ds:.15,b:.85,ri:1.1,co:.4},succ7:{fu:.25,fd:0,mu:.03,va:.06,b:1.45,ri:1.45,co:.5},bride7:{mu:.06,va:.25,ds:.45,b:1.2,ri:1.15,co:.5},vulture7:{fl:.2,mu:.08,va:.3,b:.95,ri:1,co:.25},samdu7:{fu:.3,mu:.1,va:.4,b:.52,ri:1.1,co:.35},puppet7:{wd:0,mu:.1,va:.4,b:.7,ri:1,co:.35},jangsan7:{fu:.3,fd:0,mu:.05,va:.2,b:1.0,ri:1.2,co:.35},bulgae7:{fu:.15,ro:.2,mu:0,va:.3,b:.9,ri:1,co:.1},inmyeon7:{fl:.2,mu:.06,va:.3,b:.9,ri:1,co:.25},cent7:{sh:.35,we:.35,mu:.05,va:.4,b:.9,ri:1.1,co:.3},iceg7:{ic:.15,ds:.15,mu:.02,va:.2,b:.8,ri:1.2,co:.5},mosq7:{sh:.25,mu:0,va:.2,b:1,ri:1.2,co:.3},tiger7:{fu:.3,mu:.05,va:.2,b:.9,ri:1.1,co:.3},bulga7:{mt:.3,ds:.2,mu:.05,va:.3,b:1.35,ri:1.4,co:.4},vine7:{wd:.1,mo:.3,mu:.1,va:.4,ds:.2,b:.55,ri:1.1,co:.3},drown7:{we:.95,mu:.05,va:.3,b:.5,ri:1.35,co:.5},scarab7:{sh:.3,ro:.28,mu:.05,va:.5,ds:0,b:.75,ri:1.1,co:.1},crab7:{sh:.15,we:.5,mo:.2,mu:.15,va:.6,b:.32,ri:1,co:.55},tombg7:{st:.25,mo:.15,mu:.15,va:.4,ds:.1,b:.95,ri:1.1,co:.6},frog7:{sk:.1,we:.7,mu:.1,va:.6,ds:.2,b:.55,ri:1,co:.5},ghost6:{mu:.05,va:.2,b:.3,ri:1.1,co:.6},siege6:{sk:.2,fu:.2,mu:.12,ds:.1,va:.3,b:.32,ri:1.1,co:.3},skel6:{mu:.12,va:.7,b:.36,ri:1,co:.35},skmage6:{mu:.12,va:.5,b:.34,ri:1,co:.45},enslv6:{sk:.1,mu:.1,va:.6,b:.46,ri:1,co:.35},imp6:{sk:.06,we:1,mu:.05,ds:.5,va:.8,b:.42,ri:1.1,co:.55},ember6:{mu:.04,va:.5,b:.42,ri:.9},exped6:{sk:.04,mu:.12,va:.5,b:.46,ri:1,co:.1},sand6:{mu:.15,va:.7,b:.32,ri:.9},mummy6:{fl:.03,mu:.2,va:.6,b:.24,ri:1,co:.35},wraithf6:{va:.1,mu:0,ds:.1,b:.4,ri:.8,co:.25},fshaman6:{sk:.04,mu:.1,va:.3,b:.4,ri:1,co:.15},impsh6:{sk:.04,we:1,mu:.05,va:.3,b:.55,ri:1.1,co:.3},spear6:{sk:.1,mu:.1,va:.5,b:.44,ri:1,co:.35},deathm6:{mt:.35,mu:.05,va:.1,b:.55,ri:1.2,co:.1},gmum6:{fl:.03,mu:.12,va:.2,b:.46,ri:1,co:.35},priest6:{mu:.08,va:.3,b:.62,ri:1.1,co:.35},snowy6:{fu:.2,fd:1,mu:.1,va:.3,b:.3,ri:1.1,co:.35},zeal6:{sk:.1,mu:.15,va:.7,b:.3,ri:.9,co:.15},
/* 쇠붙이 */nmerc4:{mt:.6,cl:.1,mu:.35,va:0,b:.75},nmerc1:{mt:.3,cl:.2,mu:.35,va:0,b:.7}};
const MXN={cl:.2,mu:.35,va:0};/* 마을 사람(n…) 모두 */
/* 틈새 그늘과 튀어나온 정도를 점마다 재어 색 자리에 담음(r 그늘, g 볼록함). 점들이 만드는 작은 칸을 더듬어 앞이 막혔는지 봄 */
function mxAO(g){const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,n=P.length/3,C=new Float32Array(n*3).fill(1);g.computeBoundingBox();const b=g.boundingBox,sx=b.max.x-b.min.x,sy=b.max.y-b.min.y,sz=b.max.z-b.min.z,S=Math.max(sx,sy,sz)||1,G=56,k=G/S,X0=b.min.x-S/G*2,Y0=b.min.y-S/G*2,Z0=b.min.z-S/G*2,D=G+5,O=new Uint8Array(D*D*D),at=(x,y,z)=>{const i=(x-X0)*k|0,j=(y-Y0)*k|0,l=(z-Z0)*k|0;return i<0||j<0||l<0||i>=D||j>=D||l>=D?0:O[(l*D+j)*D+i]};
 /* 면 가운데도 찍어 구멍이 없게 */for(let i=0;i<I.length;i+=3){const a=I[i]*3,c=I[i+1]*3,e=I[i+2]*3;for(const[u,v,w]of[[1,0,0],[0,1,0],[0,0,1],[.34,.33,.33]]){const x=P[a]*u+P[c]*v+P[e]*w,y=P[a+1]*u+P[c+1]*v+P[e+1]*w,z=P[a+2]*u+P[c+2]*v+P[e+2]*w;O[(((z-Z0)*k|0)*D+((y-Y0)*k|0))*D+((x-X0)*k|0)]=1}}
 /* 같은 자리의 점은 한 점으로(그림 이음매에서 그늘이 끊기지 않게) */const M=new Map(),id=new Int32Array(n);let m=0;for(let i=0;i<n;i++){const q=Math.round((P[i*3]-X0)*2048/S)+4096*(Math.round((P[i*3+1]-Y0)*2048/S)+4096*Math.round((P[i*3+2]-Z0)*2048/S));let r=M.get(q);if(r===undefined)M.set(q,r=m++);id[i]=r}
 let A=new Float32Array(m),B=new Float32Array(m);const W=new Float32Array(m),NN=new Float32Array(m*3),PP=new Float32Array(m*3);for(let i=0;i<n;i++){const r=id[i];W[r]++;for(let c=0;c<3;c++){NN[r*3+c]+=N[i*3+c];PP[r*3+c]=P[i*3+c]}}
 const s=S/G,DR=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];for(let r=0;r<m;r++){let x=NN[r*3],y=NN[r*3+1],z=NN[r*3+2],l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;NN[r*3]=x;NN[r*3+1]=y;NN[r*3+2]=z;/* 법선에 곧은 두 방향 */let ux,uy,uz;if(Math.abs(y)<.8){ux=-z;uy=0;uz=x}else{ux=0;uy=z;uz=-y}l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;const vx=y*uz-z*uy,vy=z*ux-x*uz,vz=x*uy-y*ux;let o=0;for(const[p,q]of DR){const dx=x+(ux*p+vx*q)*.8,dy=y+(uy*p+vy*q)*.8,dz=z+(uz*p+vz*q)*.8;for(const t of[2.2,3.6,5.6,8.5])if(at(PP[r*3]+dx*t*s,PP[r*3+1]+dy*t*s,PP[r*3+2]+dz*t*s)){o+=1-t*.085;break}}A[r]=1-o/4.2}
 const V_=new Float32Array(m),K=new Float32Array(m);for(let pass=0;pass<2;pass++){B.set(A);V_.fill(1);for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=id[I[i+e]],c=id[I[i+(e+1)%3]];B[a]+=A[c];V_[a]++;B[c]+=A[a];V_[c]++;if(!pass){const dx=PP[c*3]-PP[a*3],dy=PP[c*3+1]-PP[a*3+1],dz=PP[c*3+2]-PP[a*3+2],l=Math.hypot(dx,dy,dz)||1;K[a]-=(dx*NN[a*3]+dy*NN[a*3+1]+dz*NN[a*3+2])/l;K[c]+=(dx*NN[c*3]+dy*NN[c*3+1]+dz*NN[c*3+2])/l}}for(let r=0;r<m;r++)A[r]=B[r]/V_[r];if(!pass)for(let r=0;r<m;r++)K[r]/=V_[r]-1||1}
 for(let i=0;i<n;i++){const r=id[i];C[i*3]=Math.max(0,Math.min(1,A[r]));C[i*3+1]=Math.max(0,Math.min(1,.5+K[r]*1.6))}g.setAttribute('color',new T.BufferAttribute(C,3))}
const MXV='attribute vec3 color;varying vec3 vRq,vRn,vXa;varying float vSd;\n',MXV2='#include <begin_vertex>\nvRq=position;vRn=normal;vXa=color;vSd=.37;',
/* 앞머리: 세 방향에서 읽어 이음매 없는 무늬. 휴대전화는 가장 마주 보는 한 방향만 */
MXH=`uniform float gt_;uniform sampler2D nz;uniform vec4 kA,kB,kC,kD,kE,kF,eM;varying vec3 vRq,vRn,vXa;varying float vSd;
float xH,xAO,xRim,xSt;
vec3 mxN(float z,vec3 o){vec3 p=(vRq+o)*z,w=abs(vRn);
#ifdef MXL
return texture2D(nz,w.y>w.x&&w.y>w.z?p.xz:w.x>w.z?p.zy:p.xy).rgb;
#else
w=w*w*w+.001;w/=w.x+w.y+w.z;return texture2D(nz,p.zy).rgb*w.x+texture2D(nz,p.xz).rgb*w.y+texture2D(nz,p.xy).rgb*w.z;
#endif
}
/* 털 가닥: 누운 방향으로 길게 늘인 결. 등·옆은 뒤로, 다리는 아래로 */
float mxG(vec2 q){return texture2D(nz,vec2(q.x*13.,q.y*1.1)).r*.62+texture2D(nz,vec2(q.x*31.+.3,q.y*2.6)).r*.62-.12;}
float mxF(float o,float o2,float y){vec3 p=vRq+vSd*vec3(2.,3.,1.),w=abs(vRn);bool dn=kD.x>.5||y<.42;vec2 A=dn?vec2(p.z+o,p.y):vec2(p.y*.62-p.z*.78+o,p.y*.78+p.z*.62),B=dn?vec2(p.x+o,p.z):vec2(p.x+o,p.z),C=vec2(p.x+o+o2,p.y);
#ifdef MXL
return clamp(mxG(w.y>w.x&&w.y>w.z?B:w.x>w.z?A:C),0.,1.3);
#else
w=w*w*w+.001;w/=w.x+w.y+w.z;return clamp((mxG(A)*w.x+mxG(B)*w.y+mxG(C)*w.z-.5)*1.35+.5,0.,1.3);
#endif
}
`,
MXF=`
xAO=1.;xRim=1.;xH=0.;xSt=.5;
if(kF.w>.5){vec3 c=diffuseColor.rgb,sd=vec3(vSd*3.1,vSd*1.7,vSd*5.3),n1=mxN(.9,sd),n2=mxN(3.7,sd),w=abs(vRn);float r=roughnessFactor,mt=metalnessFactor,cv=vXa.g*2.-1.,lm=dot(mc,vec3(.3,.59,.11));
xAO=mix(.22,1.,smoothstep(.12,.92,vXa.r));
#ifdef USE_ROUGHNESSMAP
if(kD.w>.5){xAO*=mix(.35,1.,texelRoughness.r);/* 새 모형은 그늘 그림도 함께 있음. 쇠가 없는 몸은 번들거리지 않게 */mt*=min(1.,kC.x*1.6);r=max(r,mix(.5,.3,min(1.,kC.x*1.6)));}
#endif
#ifndef USE_ROUGHNESSMAP
if(kD.w>.5)r=.93;/* 먼 몸 */
#endif
float cav=1.-xAO,blot=smoothstep(.42,.66,n1.r),
/* 맨살로 보이는 자리와 옷감 자리를 그림 색으로 나눔 */
sk=smoothstep(.07,.2,mc.r-mc.b)*smoothstep(.22,.4,mc.r),onS=mix(1.,sk,step(.3,kB.z)),onC=mix(1.,1.-sk*.8,step(.15,kA.y+kA.x));if(kD.w>.5){/* 마른 천·털은 무디게, 살갗은 기름지게, 쇠는 그대로 */float me=smoothstep(.3,.7,mt);r=mix(r,max(r,.94),(1.-sk*.9)*(1.-me));r=mix(r,.44+.22*n2.r,sk*(1.-me)*.7);}
c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.-kC.y)*kF.z;
/* 마리마다 다른 빛깔 */{float v=kF.y;c*=1.+(fract(vSd*7.31)-.5)*.42*v;c*=mix(vec3(1.),mix(vec3(1.12,.99,.86),vec3(.88,1.,1.1),fract(vSd*13.7)),v*.6);}
if(kE.w>0.){/* 도깨비: 마리마다 살빛 셋(흙, 이끼, 재)과 머리빛 셋(검정, 녹슨 빛, 잿빛). 가까운 몸과 먼 몸이 같은 씨를 읽음 */float a=fract(vSd*5.17)*3.,b=fract(vSd*9.43)*3.,h=(1.-smoothstep(.20,.34,lm))*smoothstep(1.02,1.14,vRq.y);vec3 t=a<1.?vec3(1.08,.98,.90):a<2.?vec3(.70,.96,.62):vec3(.92,.97,1.05),g=b<1.?vec3(.62):b<2.?vec3(1.9,.95,.52):vec3(1.9,1.95,1.95);if(a>=2.)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.45);c*=mix(vec3(1.),mix(t,g,h),kE.w);}
xH+=(lm-.5)*.006*(1.-kA.w*.8)*vXa.b;/* vXa.b: 늘 1, 용병만 0(g_mrc.js) */
if(kA.x>0.){/* 썩은 살: 푸르죽죽한 얼룩, 비치는 핏줄, 짓무른 상처 */float k=kA.x*onS,ve=smoothstep(.55,.85,n2.g)*smoothstep(.35,.6,n1.r),wo=smoothstep(.5,.62,n2.r*.6+n1.g*.75-.12);c=mix(c,c*vec3(.46,.68,.38)+vec3(.006,.012,.004),blot*k*.95);c=mix(c,c*vec3(.75,.5,.62),smoothstep(.55,.35,n1.r)*k*.6);c=mix(c,vec3(.035,.014,.03),ve*k*.5);c=mix(c,vec3(.085,.008,.006),wo*k*.75);r=mix(r,mix(.62,.2,max(wo,blot*.4)),k*.8);xH+=(ve*.004-wo*.007)*k;}
if(kA.y>0.){/* 살결: 붉은 기가 고르지 않고 힘줄·주름·모공이 있음 */float k=kA.y*onS,wr=n2.g;c*=1.+(n1.r-.5)*vec3(.55,.75,.8)*k;c*=1.-smoothstep(.62,.9,wr)*.34*k;c=mix(c,c*vec3(1.12,.82,.78),smoothstep(.35,.9,cv*.5+.5)*.4*k);r=mix(r,.6-.18*n2.r+cav*.2,k*.8);
#ifndef MXL
vec3 n3=mxN(15.,sd);xH-=smoothstep(.35,.0,n3.b)*.0022*k;xH+=n3.r*.002*k;r+=(n3.r-.5)*.22*k;
#endif
xH-=smoothstep(.6,.95,wr)*.006*k;}
if(kA.z>0.){/* 마른 뼈: 틈에 낀 누런 때, 가는 금 */float bn=smoothstep(.34,.6,lm)*smoothstep(.45,.15,mc.r-mc.b),k=kA.z*bn,cr=smoothstep(.7,.92,n2.g)*smoothstep(.4,.6,n1.g);c=mix(c,c*vec3(.55,.40,.22),clamp(cav*1.1+blot*.55,0.,1.)*k);c*=1.-cr*.65*k;r=mix(r,.66+.2*n1.r,k);xH-=cr*.006*k;}
if(kA.w>0.){/* 털: 몸을 따라 누운 가닥, 뭉친 털, 밝은 끝 */float k=kA.w;xSt=mxF((n1.r-.5)*.13,(n2.r-.5)*.02,vRq.y+(n1.r-.5)*.3);c*=mix(1.,.5+.95*xSt,k);c+=c*vec3(1.1,1.,.85)*smoothstep(.62,1.,xSt)*.55*k;c*=1.-.25*k*smoothstep(.55,.3,n2.r);r=mix(r,.78-.25*smoothstep(.6,1.1,xSt),k*.9);mt*=1.-k*.7;xH+=xSt*.0055*k;xRim=mix(1.,.5+1.5*xSt,k);}
if(kB.x>0.){/* 껍질: 등은 반들, 틈은 먼지 끼어 무딤 */float k=kB.x,du=clamp(blot*.5+cav*.8,0.,1.);r=mix(r,mix(kD.z,.75,du),k);c=mix(c,c*.7+vec3(.022,.018,.012),du*.6*k);c*=1.-smoothstep(.72,.92,n2.g)*.35*k;c*=mix(vec3(1.),vec3(.9,1.02,1.12),(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.))*k);xH+=n2.r*.004*k;}
if(kB.w>0.){/* 비늘: 겹친 칸마다 밝기와 윤기가 다름 */float k=kB.w,e=mxN(1.55,vec3(0.)).b,g=smoothstep(.62,.88,e);c*=1.+(.42*(1.-e)-.16)*k;c*=1.-g*.5*k;r=mix(r,mix(kD.z,.8,max(g,blot*.45)),k);xH+=(1.-e)*.012*k;}
if(kB.y>0.){/* 돌: 얽은 자국·금·모서리 닳음 */float k=kB.y,cr=smoothstep(.72,.93,n1.g*.55+n2.g*.5);c*=mix(1.,.62+.8*n2.r,k);c=mix(c,c*1.5+.012,smoothstep(.58,.8,vXa.g)*k*.7);c*=1.-cr*.6*k;r=mix(r,.93,k);mt*=1.-k;xH+=(n2.r*.011-cr*.014)*k;}
if(kB.z>0.){/* 헌 천: 바랜 자리, 얼룩, 올 */float k=kB.z*onC*(1.-smoothstep(.3,.7,mt)*.8),f=texture2D(nz,vec2(vRq.x+vRq.z,vRq.y*.12)*11.).r*1.3-texture2D(nz,vec2((vRq.x-vRq.z)*.3,vRq.y)*15.+.4).r*.6-.35;c*=mix(1.,.68+.7*n1.r,k);c*=1.-smoothstep(.5,.72,n2.r*.5+n1.g*.45)*.35*k;c*=1.+f*.38*k;r=mix(r,.9-.12*n1.r,k*.85);xH+=(f*.004+n1.r*.01)*k;}
if(kD.y>0.){/* 나무: 세로결과 갈라진 틈 */float k=kD.y*onC,g=texture2D(nz,vec2(vRq.x+vRq.z*1.3+(n1.r-.5)*.1,vRq.y*.07)*4.6).g,cr=smoothstep(.8,.98,g);c*=mix(1.,.55+.75*g,k);c*=1.-cr*.65*k;r=mix(r,.84,k);xH+=(g*.006-cr*.012)*k;}
if(kE.x>0.){/* 얼음: 속이 비치는 푸른 덩어리, 하얀 금과 서리 */float k=kE.x,cr=smoothstep(.72,.95,n2.g),fr=smoothstep(.5,.75,n1.r+cav*.2);c=mix(c,c*vec3(.45,.75,.95),(1.-fr)*.8*k);c+=vec3(.10,.13,.15)*cr*k;r=mix(r,mix(kD.z,.7,fr),k);mt*=1.-k;xH+=n2.r*.01*k;}
if(kC.x>0.){/* 녹슨 쇠: 틈부터 번진 녹, 닳아 빛나는 모서리 */float k=kC.x*smoothstep(.35,.65,mt),ru=smoothstep(.54,.74,n1.r*.65+n2.r*.35+cav*.35-max(cv,0.)*.3)*k;c=mix(c,vec3(.085,.036,.017)*(.4+n2.r),ru*.6);c=mix(c,c*1.7+.03,smoothstep(.62,.85,vXa.g)*k*(1.-ru)*.5);mt=mix(mt,.15,ru*.85);r=mix(clamp(r+(n2.r-.5)*.3,.22,1.),.9,ru);xH-=ru*n2.r*.006;}
if(kC.z>0.){float m=smoothstep(.42,.72,(vRn.y*.3+.12+cav*.45)+n1.r*.6-.12)*smoothstep(.3,.5,n2.r)*kC.z;c=mix(c,mix(vec3(.028,.045,.012),vec3(.075,.095,.03),n2.r),m*.8);r=mix(r,.96,m);mt*=1.-m;xH+=m*n2.r*.01;}
/* 발치의 흙때 */{float m=smoothstep(.5,.0,vRq.y+(n1.r-.5)*.5)*kC.w;c=mix(c,vec3(.045,.033,.022)*(.6+.8*n2.r),m*.65);r=mix(r,.95,m*.7);}
/* 젖은 윤기 */if(kF.x>0.)r=mix(r,.2+.35*n2.r,kF.x*smoothstep(.35,.6,n1.g+.1)*.8);
c*=mix(vec3(1.),vec3(.70,1.,1.45),kE.z);/* 횃불빛에 누렇게 묻히지 않게 미리 차게 */c*=mix(vec3(.42,.36,.34),vec3(1.),xAO);c*=1.+clamp(cv,-.5,.6)*.35;
if(kD.w>.5){float l=dot(c,vec3(.3,.59,.11));c*=mix(.38,1.,smoothstep(.0,.045,l))*mix(.55,1.,smoothstep(.15,.75,xAO));/* 깊은 어둠은 남김 */c/=1.+max(0.,l-.07)*5.;}/* 한낮에 흰 옷이 하얗게 타지 않게 */
diffuseColor.rgb=max(c,0.);roughnessFactor=clamp(r,.12,1.);metalnessFactor=clamp(mt,0.,1.);}`,
/* 높낮이로 면을 흔듦 + 털은 가장자리를 가닥대로 끊음 */
MXB=`
if(kF.w>.5){vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),a=cross(Y,normal),b=cross(normal,X);float d=dot(X,a)*faceDirection;vec3 g=sign(d)*(dFdx(xH)*a+dFdy(xH)*b);normal=normalize(abs(d)*normal-g*1.5);
#ifndef MXL
if(kA.w>.6){float e=dot(normalize(vNormal)*faceDirection,normalize(vViewPosition));if(e<.24&&e<(xSt-.45)*-.34+.06)discard;}
#endif
}`;
/* l9: 그림의 밝은 쪽 세기(만들 때 재어 둠). 흰 옷이 횃불에 하얗게 날아가지 않고 검은 옷이 묻히지 않게 맞춤 */
const mxU=(m,nm,l9)=>{const k=MXK[m.replace(/~f$/,'')]||(l9?MXN:null),b9=l9?Math.max(.2,Math.min(k===MXN?.75:1.2,.36*l9**-.42,.24*l9**-.8)):1,v=(...a)=>({value:new T.Vector4(...a.map(x=>x||0))}),q=k||{};return{kA:v(q.fl,q.sk,q.bo,q.fu),kB:v(q.sh,q.st,q.cl,q.sc),kC:v(q.mt,q.ds,q.mo,q.mu),kD:v(q.fd,q.wd,q.ro||.4,nm||l9?1:0),kE:v(q.ic,q.ri===undefined?(k===MXN?.3:1):q.ri,q.co,q.hv),kF:v(q.we,q.va===undefined?1:q.va,q.b===undefined?b9:q.b,k?1:0)}};

/* 눈빛 자리 [왼 x, y, 오른 x, y, 크기, 빛깔, 세기]. 그림 위에 칠하지 않고 그 자리에서 빛만 냄. 깊이는 모형의 앞면에서 찾음 */
const MXY={bulga7:[.02,1.077,.292,1.083,.035,0xff8a30,2.2,6],ghost6:[-.022,1.596,.046,1.596,.012,0xa8d8ff,1,6],siege6:[-.178,.80,.165,.80,.03,0xff8a30,1.8],skel6:[-.022,1.569,.025,1.569,.012,0x90c8ff,1.2,6],skmage6:[-.025,1.472,.028,1.472,.016,0x80b0ff,1.8,6],ember6:[-.029,1.532,.036,1.532,.014,0xff7a20,2,6],wraithf6:[-.032,1.615,.026,1.615,.018,0xff6a18,3,6],mummy6:[.021,1.608,0,0,.013,0xc8ffd0,1,6],fshaman6:[-.021,1.536,.0375,1.536,.011,0xffb060,.9,6],impsh6:[-.043,1.608,.032,1.618,.014,0x60ffa0,1.6,6],spear6:[-.018,1.579,.042,1.579,.011,0xff3020,1,6],deathm6:[.021,1.475,.081,1.475,.014,0xff2818,2.2,6],gmum6:[-.046,1.632,.017,1.632,.015,0x90ffb0,1.6,6],snowy6:[-.019,1.551,.058,1.551,.013,0xb0e0ff,1.2,6],exped6:[-.021,1.476,.035,1.479,.011,0xffa040,.8,6],imp6:[-.09,1.575,.118,1.578,.022,0xd8ff70,.9,6],dkg_club:[-.044,1.498,.045,1.5,.019,0xffd070,1.6],dkg_wres:[-.028,1.556,.04,1.556,.015,0xffb850,1.4],dkg_fire:[-.07,1.517,-.01,1.528,.019,0x60b8ff,2.2],dkg_one:[-.054,1.549,.017,1.56,.018,0xffb040,2],dkg_king:[-.027,1.547,.025,1.545,.016,0x70c8ff,2.6,6],bmama4:[-.013,1.557,.039,1.557,.022,0x70ff50,3],dokk4:[-.058,1.573,.043,1.573,.026,0xffb030,1.1],zombie4:[-.04,1.568,.037,1.568,.024,0xa8ffc8,1],cowf5:[-.079,1.478,.088,1.487,.05,0xffa030,1.6],cowk5:[-.079,1.478,.088,1.487,.026,0xffa030,1.2],cowl5:[-.064,1.433,.076,1.433,.034,0x60ffb0,2],frost6:[-.033,1.546,.042,1.543,.03,0x50b8ff,5],frost5:[-.028,1.535,.042,1.535,.026,0x70d0ff,3],hulk5:[-.037,1.535,.033,1.535,.022,0xffb020,2.6],vault5:[-.018,1.744,.052,1.744,.034,0xff3418,3],corpser5:[-.086,1.66,.076,1.66,.036,0xd0e8a0,1],minot5:[-.082,1.522,.068,1.522,.045,0xff3a14,5],oblv5:[-.014,1.582,.065,1.582,.05,0x2a8cff,6],bgrim5:[-.023,1.589,.036,1.589,.026,0xb080ff,3],bsmith5:[.026,1.594,0,0,.03,0xff5a14,4]},
/* 빛나는 자리(em)를 새 모형에 맞게 다시 정함 */MXE={iceg7:[''],mosq7:[''],tiger7:[''],bulga7:[''],vine7:[''],samdu7:[''],boar7:[''],spider7:[''],bheuk4:['warm',1.1],bsmith5:['warm',1.15],oblv5:[''],bgrim5:[''],minot5:[''],frost5:[''],frost6:[''],dkg_fire:['cool',4.5],'dkg_fire~f':['cool',5]},
mxEye=(n,g)=>{const e=MXY[mmN(n).replace(/~f$/,'')];if(!e)return null;const P=g.attributes.position.array,at=(x,y,r)=>{let z=-9,b=-9;/* e[7]: 코나 눈썹이 아니라 눈 자리에 가장 가까운 겉면을 고름 */for(let i=0;i<P.length;i+=3){const h=Math.hypot(P[i]-x,P[i+1]-y),q=P[i+2]-h*(e[7]||0);if(h<.03&&q>b){b=q;z=P[i+2]}}return[x,y,z,z<-8?0:r]};return[at(e[0],e[1],e[4]),e[3]?at(e[2],e[3],e[4]):[0,-9,0,.0001],e[5],e[6]]};