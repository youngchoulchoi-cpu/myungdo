'use strict';
/* 요괴의 살아 있는 몸짓. 두 겹으로 나눔.
   ① 구울 때: 종류마다 무게와 버릇을 자세에 더함(mvWarp, mvHum) — 그리는 값은 늘지 않음
   ② 그릴 때: 마리마다 고개로 바라보기·쏠림·맞은 쪽으로 꺾임·발 빠르기를 따로 줌(crowdPut 을 감쌈). 숫자 넷(aM)만 더 올림
   때리는 순간·빠르기·사거리 같은 규칙은 건드리지 않음 */
const mvSty=m=>m.fl?'fl':/^sk/.test(m.m)?'skel':m.m==='puppet'?'pup':m.zom||m.m==='gmum3'?'zom':/^(fallen2|imp2|imp5|exped)$/.test(m.m)?'imp':(m.dur||1)>=1.15||(m.sc||1)>1.35?'big':'man';
/* 시간을 비틈: 해골은 뚝뚝 끊기고, 시체는 한 발을 끌며, 큰 놈은 발을 디딘 뒤 잠깐 머묾 */
function mvWarp(st,k,t){const mv=k==='walk'||k==='run',w=t*TAU;if(st==='skel'&&(mv||k==='idle'||k==='atk')){const N=k==='idle'?6:8,x=t*N,f=Math.floor(x);return t*.4+.6*(f+ss(0,.55,x-f))/N}if(st==='zom'&&mv)return t+.05*Math.sin(w);if(st==='big'&&mv)return t+.022*Math.sin(w*2);return t}
/* 사람꼴에 더하는 돌림. A: 뼈 제 축 기준, W: 몸통 축 기준(팔 벌림). 앞으로 숙임이 x+, 오른손 든 어깨를 뒤로 빼는 것이 y- */
function mvHum(st,k,t,ab,m){const A={},W={},S=Math.sin,w=t*TAU,mv=k==='walk'||k==='run',rn=k==='run',big=st==='big',O={A,W,y:0,z:0};let aL=ab?ab.L:0,aR=ab?ab.R:0;
 if(k==='idle'){const b=S(w);A.chest=qX(-.026*b*(big?1.5:1),0,0);A.head=qX(.022*b,0,.02*S(w-.9));A.spine=qX(0,0,.022*S(w+.6));aL+=.022*b;aR+=.022*b}
 if(st==='man'&&mv){A.spine=qX(rn?.10:.02,0,0);A.head=qX(rn?-.09:0,0,0)}
 if(big){aL+=.10;aR+=.10;if(mv){/* 디딘 발 쪽으로 몸이 실림 */A.spine=qX(.07,0,.065*S(w+.5));A.chest=qX(.05+.03*S(w*2),.05*S(w),.03*S(w));A.head=qX(-.10-.03*S(w*2-.7),-.04*S(w),-.08*S(w+.4))}}
 if(st==='imp'){aL+=.22;aR+=.22;A.spine=qX(.20,0,0);A.head=qX(-.20+.05*S(w*2),0,.06*S(w));if(mv){A.chest=qX(0,.12*S(w),0);O.y=.05*Math.abs(S(w))}else O.y=0}
 if(st==='zom'&&(k==='idle'||mv)){A.spine=qX(.07+.05*S(w*2),0,.09*S(w));A.chest=qX(.06,.07*S(w),.05*S(w-.5));A.head=qX(.10*S(w*2-.9),.10*S(w-1.2),.13*S(w-.9))}
 if(st==='skel'){if(k==='idle'||mv){const q=S(w*3)>0?1:-1;A.chest=qX(0,.05*S(w),0);A.head=qX(.04*S(w*2),.07*q*Math.abs(S(w*3))**.4,.05*S(w*2-1))}}
 if(st==='pup'&&(k==='idle'||mv)){/* 실에 매달린 듯 팔꿈치가 들리고 고개가 늦게 덜렁거림 */aL+=.42+.12*S(w);aR+=.42-.12*S(w);W.farmL=qX(0,0,-.75-.16*S(w-1));W.farmR=qX(0,0,.75-.16*S(w-1));A.spine=qX(.03,0,.07*S(w));A.head=qX(.12+.06*S(w*2),0,.24*S(w-1.1));if(mv)O.y=.03*Math.abs(S(w))}
 if(k==='atk'&&!m.bow){/* 움츠렸다가 내지르고, 무게가 뒤늦게 돌아옴 */const b=ss(0,.24,t)*(1-ss(.30,.46,t)),a=ss(.34,.5,t)*(1-ss(.62,.98,t)),g=big?1.35:st==='imp'?1.2:1,c=(big?.34:.2)*b+.10*a;A.spine=qX((-.15*b+.07*a)*g,-.12*b-.10*a,0);A.chest=qX((-.06*b+.02*a)*g,(-.18*b-.20*a)*g,0);A.head=qX(.12*b-.16*a,.24*b+.22*a,0);/* 뒤로 치솟던 왼팔은 내려 균형을 잡음 */W.uarmL=qX(-.55*a,0,0);for(const s of'LR'){A['thigh'+s]=qX(-c,0,0);A['shin'+s]=qX(c*2,0,0);A['foot'+s]=qX(-c,0,0)}O.z=(-.05*b+.09*a)*g}
 if(k==='cast'){const b=ss(0,.34,t)*(1-ss(.44,.60,t)),a=ss(.46,.6,t)*(1-ss(.68,1,t));A.spine=qX(-.13*b+.15*a,0,0);A.head=qX(-.10*b+.05*a,0,0)}
 if(k==='shoot'){const a=ss(.30,.5,t)*(1-ss(.55,1,t));A.chest=qX(-.10*a,0,0)}
 if(k==='hit'){const u=S(t*3.14);A.spine=qX(-.14*u,0,0);A.head=qX(-.20*u,.08*u,.06*u)}
 if(aL){W.uarmL=W.uarmL?W.uarmL.multiply(qX(0,0,aL)):qX(0,0,aL)}if(aR)W.uarmR=qX(0,0,-aR);return O}
/* 몸통 폭: 높이마다 몸통에 붙은 점이 얼마나 나와 있나. 팔이 배를 파고들면 그만큼 벌림 */
function mvTorso(d,geo,NM){const p=geo.attributes.position,j=geo.attributes.skinIndex.array,w=geo.attributes.skinWeight.array,N=18,X=new Float32Array(N),Z=new Float32Array(N),bd=NM.map(n=>/^(hips|spine|chest)$/.test(n));for(let i=0;i<p.count;i++){let s=0;for(let k=0;k<4;k++)if(bd[j[i*4+k]])s+=w[i*4+k];if(s<.75)continue;const b=clamp(p.getY(i)/d.hi[1]*N|0,0,N-1),x=Math.abs(p.getX(i)),z=Math.abs(p.getZ(i));if(x>X[b])X[b]=x;if(z>Z[b])Z[b]=z}return(v)=>{const b=clamp(v.y/d.hi[1]*N|0,0,N-1);if(Math.abs(v.z)>Z[b]*.8)return 0;return Math.max(0,X[b]*.86+.03-Math.abs(v.x))}}
/* 고개 무게: 목은 반쯤, 머리는 다 따라 돎 */
function mvHead(d,geo,NM,J){const N=NM.length,W=NM.map((n,i)=>d.t==='chy'?ss(.55,.95,i/(N-1)):d.t==='spi'||d.t==='chz'?0:n==='head'?1:n==='neck'?.45:0);if(!W.some(x=>x>0))return null;const i0=d.t==='chy'?Math.round((N-1)*.72):NM.includes('neck')?NM.indexOf('neck'):NM.indexOf('head'),j=geo.attributes.skinIndex.array,w=geo.attributes.skinWeight.array,n=geo.attributes.position.count,o=new Float32Array(n);for(let i=0;i<n;i++)for(let k=0;k<4;k++)o[i]+=W[j[i*4+k]]*w[i*4+k];return{w:o,p:J[i0].clone()}}
/* ── 그릴 때 ── */
const MV_V=`attribute vec4 aM;attribute float aHw;uniform vec3 mvh;
vec3 mvR(vec3 d){float a=aM.x*aHw,b=aM.y*aHw,c=cos(b),s=sin(b);d.yz=vec2(d.y*c-d.z*s,d.y*s+d.z*c);c=cos(a);s=sin(a);d.xz=vec2(d.x*c+d.z*s,d.z*c-d.x*s);return d;}
vec3 mvP(vec3 v){return aHw>.001?mvR(v-mvh)+mvh:v;}
vec3 mvQ(vec3 v){float y=max(v.y,0.);v.xz+=aM.zw*(y*y/(y+.6));return v;}
`;
function mvMat(m,hp){const f=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.mvh={value:hp};s.vertexShader=MV_V+s.vertexShader.replace('objectNormal=mat3(bM)*objectNormal;','objectNormal=mat3(bM)*mvR(objectNormal);').replace('transformed=(bM*vec4(transformed,1.)).xyz;','transformed=mvQ((bM*vec4(mvP(transformed),1.)).xyz);').replace('transformed=(bAll()*vec4(transformed,1.)).xyz;','transformed=mvQ((bAll()*vec4(mvP(transformed),1.)).xyz);')};m.customProgramCacheKey=()=>'mv'+k.call(m)}
{const bk=bakeCrowd;bakeCrowd=function(t,cap=CAP){const C=bk(t,cap),v=t.mv;if(!v||OPT.mv===0)return C;const a=C.aM=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage),hp=v.hd?v.hd.p:V();C.mv=v;let dep=0;for(const q of C.ms){const g=q.geometry,n=g.attributes.position.count;g.setAttribute('aM',a);g.setAttribute('aHw',new T.BufferAttribute(v.hd&&v.hd.w.length===n?v.hd.w:new Float32Array(n),1));mvMat(q.material,hp);if(!dep){dep=1;mvMat(q.customDepthMaterial,hp)}}return C}}
const mvM=new T.Matrix4(),mvN=new T.Matrix4();
{const cp=crowdPut;crowdPut=function(C,u,dt){const v=C.mv;if(!v)return cp(C,u,dt);if(C.n>=C.cap)return;
  let q=u.mv_;if(!q){const r=Math.sin((u.u||u.x*7.3+u.z*3.1)*12.9898)*43758.5453,f=r-Math.floor(r);q=u.mv_={x:u.x,z:u.z,p:f,j:.92+.16*((f*7.13)%1),vx:0,vz:0,sx:0,sz:0,lx:0,lz:0,dx:0,dz:0,a:0,b:0,hp:u.hp,ph:0}}
  const H=G.H,big=u.boss||u.M&&u.M.big,c=C.cl[u.an]||C.cl.idle,sw=u.an_!==u.an||u.anR,D=Math.min(dt,.05),fz=u.frT>0&&!u.dead,s=u.sc||1,near=H?Math.abs(u.x-H.x)+Math.abs(u.z-H.z):0,mv=u.an==='walk'||u.an==='run';
  if(D>1e-5&&!fz){let vx=(u.x-q.x)/dt,vz=(u.z-q.z)/dt;const sp=Math.hypot(vx,vz);/* 순간이동·밀려남은 걸음이 아님 */if(sp>16)vx=vz=0;q.x=u.x;q.z=u.z;const k=1-Math.exp(-D*14),k2=1-Math.exp(-D*4);q.vx+=(vx-q.vx)*k;q.vz+=(vz-q.vz)*k;q.sx+=(q.vx-q.sx)*k2;q.sz+=(q.vz-q.sz)*k2;
   /* 발 빠르기를 실제로 나아간 거리에 맞춤(땅에서 미끄러지지 않게) */const st=v.st&&v.st[u.an];if(mv&&st&&u.anS>.31&&!u.dead)u.anS=clamp(Math.hypot(q.vx,q.vz)/(st*s),.4,big||s>1.35?1.5:v.sl?1.7:u.an==='run'?1.9:2.1)/* 큰 놈은 종종걸음 대신 조금 미끄러짐 */;
   if(near<24||big){const cs=Math.cos(u.ry||0),sn=Math.sin(u.ry||0),loc=(x,z)=>[x*cs-z*sn,x*sn+z*cs];
    /* 쏠림: 나아가려는 쪽·도는 안쪽으로 기울고, 멈추면 뒤로 젖혔다 돌아옴 */const G_=big?.55:1,[tx,tz]=u.dead?[0,0]:loc((q.vx-q.sx)*.075*G_+q.vx*.012,(q.vz-q.sz)*.075*G_+q.vz*.012);
    if(u.hp!==undefined){const L=q.hp-u.hp;if(L>u.mhp*.012){const e=u.last&&u.last.x!==undefined&&u.last!==u?u.last:H,l=e?dst(e,u)||1:1,p=Math.min(1,.35+L/u.mhp*2.6)*4.6*(u.boss?.28:big?.5:1)*(u.dead?.5:1);if(e){const[x,z]=loc((u.x-e.x)/l*p,(u.z-e.z)/l*p);q.dx+=x;q.dz+=z;q.b-=.12}}q.hp=u.hp}
    const n=D>.02?2:1,h=D/n,K=big?48:85,B=big?8:10.5;for(let i=0;i<n;i++){q.dx+=(K*(tx-q.lx)-B*q.dx)*h;q.dz+=(K*(tz-q.lz)-B*q.dz)*h;q.lx=clamp(q.lx+q.dx*h,-.36,.36);q.lz=clamp(q.lz+q.dz*h,-.36,.36)}
    /* 바라보기: 깬 놈은 주인공을, 쉬는 놈은 이따금 두리번 */let ya=0,pi=0;if(!u.dead&&v.hd){const t=G.t+q.p*50,o=u.mvT||H;if(H&&(u.wake||!u.M)&&u.side!==0&&!H.dead&&near<(u.M?20:6)){const a=angD(u.ry||0,Math.atan2(o.x-u.x,o.z-u.z)),d=Math.max(1,dst(u,o));if(Math.abs(a)<2.1){ya=clamp(a,-.95,.95);pi=clamp(Math.atan((v.hd.p.y*s+(u.y||0)-1.35)/d)*.75,-.3,.42)}}else{const g=Math.sin(t*.43)*Math.sin(t*1.07+2);ya=g*.75*ss(.12,.4,Math.abs(g));pi=.10*Math.sin(t*.61)}if(u.an==='atk'||u.an==='cast'||u.an==='shoot'){ya*=.4;pi*=.6}}
    const r=1-Math.exp(-D*(big?4:v.sk?13:7));q.a+=(ya-q.a)*r;q.b+=(pi-q.b)*r}
   else if(q.a||q.lx||q.lz||q.b){const r=Math.exp(-D*6);q.a*=r;q.b*=r;q.lx*=r;q.lz*=r}}
  const lp=c.lp,i=C.n;cp(C,u,lp?dt*q.j:dt);/* 같은 떼가 발맞춰 걷지 않게 시작점을 다르게 */if(sw&&lp)u.at+=q.p*c.d;
  if(big&&mv&&!u.dead&&v.ct&&near<17&&!v.fl){const f=(u.at/c.d)%1,o=q.ph;q.ph=f;for(let e=0;e<2;e++){const g=(v.ct+e*.5)%1;if(o<f?o<g&&f>=g:f>=g||o<g){const a=u.ry||0,z=e?1:-1;dust(u.x+Math.cos(a)*z*.16*s,u.z-Math.sin(a)*z*.16*s,.22+.10*s,u.boss?5:3)}}}
  const A=C.aM.array,o=i*4;A[o]=q.a;A[o+1]=q.b;if(v.bd){A[o+2]=A[o+3]=0;const w=clamp(-q.lx*2.2,-.6,.6);if(Math.abs(w)>.004){const e=C.im.array,k=i*16,y=v.bd;mvM.fromArray(e,k).multiply(mvN.makeTranslation(0,y,0)).multiply(mvN.makeRotationZ(w)).multiply(mvN.makeTranslation(0,-y,0));e.set(mvM.elements,k)}}else{A[o+2]=q.lx;A[o+3]=q.lz}
  const U=C.aM;U.updateRange.offset=0;U.updateRange.count=C.n*4;U.needsUpdate=true}}
