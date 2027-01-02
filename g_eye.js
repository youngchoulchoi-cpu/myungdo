'use strict';
/* 진짜 안구: 입체 생성기는 눈을 얼굴 살에 그림으로 눌러 붙여 동공이 없고 흐린 눈이 됨.
   눈꺼풀 선대로 얼굴에 눈구멍을 열고(eyeCut) 그 안에 둥근 안구를 넣음(eyeGeo·eyeMat). 얼굴에 덧칠하지 않음.
   자료 E 는 얼굴 파일 d.h.ey: {c:[눈 사이 x,y], ip:눈동자 사이, e:[왼쪽, 오른쪽]}, 눈 하나는
   {u:[[x,y,z]…위 선], l:[[x,y,z]…아래 선](둘 다 바깥→안 또는 안→바깥으로 x 가 커지는 순서), i:[x,y] 홍채 가운데}. x,y 는 c 에서 잰 거리/ip*100, z 도 같은 자 */
const EYR=10,EYB=19;
const eyAt=(L,x)=>{const n=L.length;if(x<=L[0][0])return L[0];for(let i=1;i<n;i++)if(x<=L[i][0]){const a=L[i-1],b=L[i],t=(x-a[0])/(b[0]-a[0]||1);return[x,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}return L[n-1]};
/* 꺾이지 않는 선으로 촘촘하게 */
const eySm=L=>{const o=[],n=L.length,g=i=>L[Math.max(0,Math.min(n-1,i))];for(let i=0;i<n-1;i++)for(let k=0;k<6;k++){const t=k/6,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1,2].map(j=>.5*((2*b[j])+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(L[n-1]);return o};
const EYW=80,EYH=20;/* 눈구멍 그림이 덮는 넓이(눈 사이 가운데에서) */
function eyeMask(E){if(E.mt)return E.mt;const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d',{willReadFrequently:true}),X=v=>(v+EYW)/EYW*512,Y=v=>128-v/EYH*128,path=()=>{for(const e of E.e){x.beginPath();eySm(e.u).forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));eySm(e.l).reverse().forEach(p=>x.lineTo(X(p[0]),Y(p[1])));x.closePath();x.fill()}};
 x.fillStyle='#000';x.fillRect(0,0,1024,256);x.fillStyle='#fff';path();const a=x.getImageData(0,0,1024,256);x.fillStyle='#000';x.fillRect(0,0,1024,256);x.fillStyle='#fff';x.filter='blur(11px)';path();x.filter='none';const b=x.getImageData(0,0,1024,256);for(let i=0;i<a.data.length;i+=4)a.data[i+1]=b.data[i];x.putImageData(a,0,0);
 const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;return E.mt=t}
/* 얼굴 점마다 눈 자리 좌표. 뒤통수는 제외 */
function eyeAttr(g,E){const p=g.attributes.position,n=p.count,a=new Float32Array(n*3),D=new Float32Array(n*4),F=new Float32Array(n*4),z0=Math.min(...E.e.flatMap(e=>e.u.concat(e.l).map(q=>q[2])))*E.ip/100-E.ip*.12,s=E.ip/100,S=E.e.map(e=>({u:eySm(e.u),l:eySm(e.l),e,zc:eyZc(e)})),gs=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let i=0;i<n;i++){const x=a[i*3]=(p.getX(i)-E.c[0])/s,y=a[i*3+1]=(p.getY(i)-E.c[1])/s,z=p.getZ(i)/s,ok=p.getZ(i)>z0?1:0;a[i*3+2]=ok;if(!ok)continue;
  /* 눈꺼풀: 위 눈꺼풀이 안구를 타고 내려와 아래 선에 닿음. 눈썹 쪽으로 갈수록 덜 움직임 */S.forEach((q,k)=>{const x0=q.u[0][0],x1=q.u[q.u.length-1][0];if(x<x0-4||x>x1+4||y<-32||y>40)return;const u=eyAt(q.u,x),l=eyAt(q.l,x),h=Math.max(0,u[1]-l[1]),en=ss(x0-4,x0+2,x)*(1-ss(x1-2,x1+4,x));let w,dy;if(y>=u[1]){/* 속눈썹 띠(위 선에서 5칸)는 좁게 접혀 내려오고, 그 위의 맨살이 펴져 눈알을 덮음 */const q_=y-u[1],LB=4,LT_=11,b0=l[1]+h*.1-.7;w=1-ss(0,LT_,q_);if(q_<LT_){let g;if(q_<=LB)g=.3*q_;else{const d=LT_-LB,k=(q_-LB)/d,y0=.3*LB,y1=h*.9+.7+LT_;g=(2*k*k*k-3*k*k+1)*y0+(k*k*k-2*k*k+k)*d*1.3+(3*k*k-2*k*k*k)*y1+(k*k*k-k*k)*d}dy=b0+g-y}else dy=0;if(w>0)w=Math.max(w,.05)}else if(y>=l[1]){const r=(y-l[1])/(h||1);w=1;dy=-h*(.9*r-.1*(1-r))-.7*r}else{w=1-ss(0,9,l[1]-y);dy=h*.1*w}const ny=y+dy*en,zs=eySf(q,x,ny)+.9;/* 안구보다 늘 앞 */D[i*4]=0;D[i*4+1]=dy*en;D[i*4+2]=w>0?clamp(zs-z,0,9)*Math.min(1,w*2.2)*en:0;D[i*4+3]=k?1:-1});
  /* 표정: x=눈썹 올림, y=눈썹 모음(안쪽 아래), z=입꼬리 올림, w=볼이 밀려 올라감 */const X=Math.abs(x);F[i*4]=gs(X,y,50,28,42,16);F[i*4+1]=gs(X,y,30,24,22,13);if(E.m){const[mw,my]=E.m;F[i*4+2]=gs(X,y,mw,my,15,15);F[i*4+3]=gs(X,y,mw+12,my+34,24,20)}}
 g.setAttribute('eyp',new T.BufferAttribute(a,3));g.setAttribute('eyd',new T.BufferAttribute(D,4));g.setAttribute('eyf',new T.BufferAttribute(F,4));g.userData.eys=s}
/* 안구 가운데 깊이: 눈꺼풀 바로 뒤 */
const eyZc=e=>{let z=1e9;for(const q of eySm(e.u).concat(eySm(e.l))){const d=EYB*EYB-(q[0]-e.i[0])**2-(q[1]-e.i[1])**2;if(d>36)z=Math.min(z,q[2]-.5-Math.sqrt(d))}return z};
/* 안구 겉면의 깊이. 안구와 눈꺼풀이 같은 식을 써야 감을 때 서로 뚫지 않음 */
const eySf=(q,x,y)=>{const u=eyAt(q.u,x),l=eyAt(q.l,x),t=clamp((y-l[1]+1)/(u[1]-l[1]+2),0,1),zb=l[2]+(u[2]-l[2])*t-1.6,d=EYB*EYB-(x-q.e.i[0])**2-(y-q.e.i[1])**2,zs=d>0?q.zc+Math.sqrt(d):-1e9,k=1.2,g=Math.abs(zs-zb);return Math.max(zs,zb)+(g<k?(k-g)**2/(4*k):0)};
/* 얼굴 하나의 움직임 값(사람마다 따로): b=감은 정도[왼,오른], g=시선, f=[눈썹 올림, 찌푸림, 미소, 볼] */
const eyeU=()=>({eyB:{value:new T.Vector2()},eyG:{value:new T.Vector2()},eyF:{value:new T.Vector4()},eyS:{value:1}});
/* 얼굴 재질에 눈구멍을 냄 */
function eyeCut(mt,E,UU){const f=mt.onBeforeCompile,t=eyeMask(E);mt.onBeforeCompile=(q,r)=>{f&&f(q,r);q.uniforms.eyM={value:t};Object.assign(q.uniforms,UU);q.vertexShader='attribute vec3 eyp;attribute vec4 eyd,eyf;uniform vec2 eyB;uniform vec4 eyF;uniform float eyS;varying vec3 vEy;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEy=eyp;{float b=eyd.w<0.?eyB.x:eyB.y;transformed+=eyS*b*vec3(0.,eyd.y,eyd.z);float q=sign(eyp.x);transformed+=eyS*(vec3(0.,5.5,.3)*eyf.x*eyF.x+vec3(-q*3.2,-4.,.6)*eyf.y*eyF.y+vec3(q*4.2,5.2,-1.2)*eyf.z*eyF.z+vec3(0.,2.6,2.)*eyf.w*eyF.w);}');q.fragmentShader='uniform sampler2D eyM;varying vec3 vEy;\n'+q.fragmentShader.replace('#include <map_fragment>',`if(vEy.z>.99&&abs(vEy.y)<${EYH}.&&abs(vEy.x)<${EYW}.&&texture2D(eyM,vec2(vEy.x/${EYW*2}.+.5,vEy.y/${EYH*2}.+.5)).r>.5)discard;\n#include <map_fragment>\n/* 눈구멍 가장자리: 속눈썹 그늘로 자른 자리의 계단을 덮음 */if(vEy.z>.99&&abs(vEy.y)<${EYH}.&&abs(vEy.x)<${EYW}.)diffuseColor.rgb*=mix(1.,.38,smoothstep(.16,.48,texture2D(eyM,vec2(vEy.x/${EYW*2}.+.5,vEy.y/${EYH*2}.+.5)).g));`)};const k=mt.customProgramCacheKey;mt.customProgramCacheKey=function(){return(k?k.call(this):'')+'eye'};mt.needsUpdate=true;return mt}
/* 안구 겉면: 가운데는 공 모양, 눈꼬리 쪽은 눈꺼풀 바로 뒤로 이어짐 */
function eyeGeo(E){const P=[],N=[],Q=[],I=[],s=E.ip/100,nx=36,ny=20;for(const e of E.e){const U=eySm(e.u),L=eySm(e.l),x0=Math.min(U[0][0],L[0][0])-1.5,x1=Math.max(U[U.length-1][0],L[L.length-1][0])+1.5,b0=P.length/3,[ix,iy]=e.i;const q={u:U,l:L,e,zc:eyZc(e)},sp=(x,y)=>{const d=EYB*EYB-(x-ix)**2-(y-iy)**2;return d>0?Math.sqrt(d):-1};
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,u=eyAt(U,x),l=eyAt(L,x),t=j/ny*1.3-.15,y=l[1]-1+(u[1]-l[1]+2)*t,h=sp(x,y),z=eySf(q,x,y);P.push(E.c[0]+x*s,E.c[1]+y*s,z*s);const n=V((x-ix)/EYB,(y-iy)/EYB,Math.max(.35,(h>0?h:0)/EYB)).normalize();N.push(n.x,n.y,n.z);Q.push(x-ix,y-iy,x)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=b0+j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,b,a+1,b+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('eyq',new T.Float32BufferAttribute(Q,3));const ey=[];for(let i=0;i<Q.length/3;i++)ey.push(Q[i*3+2],(P[i*3+1]-E.c[1])/s);g.setAttribute('eyw',new T.Float32BufferAttribute(ey,2));g.setIndex(I);return g}
function eyeMat(E,UU){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:0,envMapIntensity:.6}),t=eyeMask(E),c=E.col||[.085,.042,.024];/* 물건 질감(matUp)을 입히지 않음 */m.userData.mx=1;m.onBeforeCompile=q=>{q.uniforms.eyM={value:t};q.uniforms.eyC={value:V(c[0],c[1],c[2])};Object.assign(q.uniforms,UU);q.vertexShader='attribute vec3 eyq;attribute vec2 eyw;varying vec3 vQ;varying vec2 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=eyq;vW=eyw;');
  q.fragmentShader=`uniform sampler2D eyM;uniform vec3 eyC;uniform vec2 eyG;uniform vec2 eyB;varying vec3 vQ;varying vec2 vW;float eyI;
float eH(float n){return fract(sin(n*12.9898)*43758.5453);}float eN(float a,float s){float i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(eH(i+s),eH(i+1.+s),f);}
`+q.fragmentShader.replace('#include <map_fragment>',`{vec2 p=vQ.xy-eyG;float r=length(p),a=atan(p.y,p.x)*6.;
 /* 흰자: 눈꼬리로 갈수록 옅은 살빛 */float ed=texture2D(eyM,vec2(vW.x/${EYW*2}.+.5,vW.y/${EYH*2}.+.5)).g;vec3 w=mix(vec3(.40,.32,.30),vec3(.52,.49,.475),smoothstep(.35,.8,ed));w=mix(w,vec3(.46,.27,.24),smoothstep(15.,22.,abs(p.x))*.55);
 /* 홍채: 결, 동공 둘레의 밝은 띠, 바깥 어두운 테 */float k=r/${EYR.toFixed(1)},f=eN(a*3.3,1.)*.5+eN(a*7.1,7.)*.3+eN(a*13.,3.)*.2;vec3 c=eyC*(.62+.75*f)*mix(1.55,.85,smoothstep(.38,.9,k));c*=1.+.35*smoothstep(.3,-.8,p.y/${EYR.toFixed(1)});c*=1.-.72*smoothstep(.80,1.,k);c=mix(vec3(.004),c,smoothstep(.33,.40,k));
 eyI=1.-smoothstep(.95,1.04,k);vec3 col=mix(w,c,eyI);
 /* 위 눈꺼풀과 속눈썹이 드리우는 그늘 */float sh=texture2D(eyM,vec2(vW.x/${EYW*2}.+.5,(vW.y+3.2)/${EYH*2}.+.5)).g;col*=mix(.42,1.,smoothstep(.12,.72,sh));diffuseColor.rgb=col;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 /* 각막은 흰자보다 볼록함 */{vec2 b=(vQ.xy-eyG)/${EYR.toFixed(1)};float e=1.-smoothstep(.8,1.15,length(b));normal=normalize(normal+vec3(b*.28*e,0.));}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.12,eyI);').replace('#include <output_fragment>',`{/* 눈에 맺힌 빛 하나. 둘레가 어두우면 같이 약해짐 */vec3 v=normalize(vViewPosition),h=normalize(v+normalize(vec3(.32,.62,.72)));float dh=dot(normal,h),wd=fwidth(dh),s=smoothstep(.988-wd*2.,.9985+wd,dh)*eyI*clamp(.006/max(wd,.006),.25,1.),l=dot(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.02);outgoingLight+=vec3(.95,.97,1.)*s*clamp(l*.9,.08,.85);}
#include <output_fragment>`)};m.customProgramCacheKey=()=>'eyeball';return m}
/* ── 게임 속 눈 ── 사람마다 값(o.eyU)이 따로라 저마다 다른 때에 깜빡임 */
function eyeFace(o,t,mt){if(!t.ey)return mt;const U=o.eyU=eyeU();U.eyS.value=t.eys;let m=mt;if(mt===t.hm){m=mt.clone();m.onBeforeCompile=mt.onBeforeCompile;m.customProgramCacheKey=mt.customProgramCacheKey;m.userData.mx=1}return eyeCut(m,t.ey,U)}
function eyeOn(o,t){if(!t.eg||!o.eyU)return;const m=o.eyb=new T.Mesh(t.eg,eyeMat(t.ey,o.eyU)),b=o.bones.head;m.name='eyb';m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrix.copy(b.matrixWorld).invert();b.add(m);o.eyT={b:1+Math.random()*3,g:1,f:2,t:0,q:[],G:[0,0],F:[0,0,0,0],W:null}}
/* 시킬 수 있는 표정(두 눈꺼풀은 늘 같은 값. 한쪽만 감는 표정은 두지 않음): smile 미소, frown 노려봄, shut 눈 감음, wide 놀람. 길이는 초 */
const EYX={smile:[3.4,.07,[.15,0,.65,.4]],frown:[2.8,.07,[-.1,.55,0,.1]],calm:[3,.06,[0,0,.15,.1]],shut:[1.6,1,[0,.1,0,0]],wide:[1.3,-.05,[.7,0,0,0]]};
function eyeDo(o,k,s){const T_=o&&o.eyT,e=EYX[k];if(T_&&e)T_.W={e,t:0,d:s||e[0]}}
/* 깜빡임: 감을 때 빠르게(.07초), 뜰 때 조금 천천히(.14초) */
const eyBl=t=>t<.06?ss(0,.06,t):t<.085?1:1-ss(.085,.19,t);
function eyeTick(o,dt){const E=o.eyT,U=o.eyU;if(!E)return;E.t+=dt;const r=Math.random,dead=!!o.dead||o.cur==='die',act=o.hit||o.cur;
 if(!E.bt&&E.t>E.b){E.bt=1e-4;E.b=E.t+(r()<.16?.30:2+r()*4)}let b=0;if(E.bt){b=eyBl(E.bt);E.bt+=dt;if(E.bt>.19)E.bt=0}
 if(E.t>E.g){E.g=E.t+.7+r()*2.2;E.gt=r()<.55?[0,0]:[(r()-.5)*5,(r()-.5)*2]}/* 시선은 툭 옮겨 감 */const g=E.gt||[0,0],kg=1-Math.exp(-dt*28);for(let i=0;i<2;i++)E.G[i]+=(g[i]-E.G[i])*kg;
 if(E.cu!==act){E.cu=act;if(act==='hit')eyeDo(o,'shut',.28);else if(/^(sword|spell|shoot|punch|aim)$/.test(act||''))eyeDo(o,'frown',.9)}
 let sh=0,F=[0,0,0,0];const W=E.W;if(W){W.t+=dt;const h=Math.min(.55,W.d*.4),k=ss(0,h,W.t)*(1-ss(W.d-h,W.d,W.t));sh=W.e[1]*k;F=W.e[2].map(v=>v*k);if(W.t>=W.d)E.W=null}if(dead){sh=1;b=0}
 const kf=1-Math.exp(-dt*16);for(let i=0;i<4;i++)E.F[i]+=(F[i]-E.F[i])*(W?1:kf);/* 눈을 내리뜨면 눈꺼풀도 따라옴 */const lo=.07+clamp(-E.G[1]*.035,-.05,.08);const q_=clamp(Math.max(b,sh+lo),-.08,1);U.eyB.value.set(q_,q_);U.eyG.value.set(E.G[0],E.G[1]);U.eyF.value.set(...E.F)}
/* 인물 고르는 화면에서 마주 섰을 때의 표정. 직업 성격대로, 몇 초마다 하나씩 */
const EYS={ama:['smile','calm'],ass:['frown','calm'],bar:['frown','smile'],dru:['smile','calm'],nec:['frown','calm'],pal:['calm','smile'],sor:['smile','calm']};let eySt=0;
function eyeSel(e){clearTimeout(eySt);let k=0;const f=()=>{if(!SEL.on||SEL.e!==e||!e.o)return;const L=EYS[e.id]||['smile'];if(e.o.g.visible)eyeDo(e.o,L[k++%L.length]);eySt=setTimeout(f,6500+Math.random()*4500)};eySt=setTimeout(f,2300)}