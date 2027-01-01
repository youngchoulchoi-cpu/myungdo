'use strict';
/* ── 화룡(도술사 기술 29) ── 녹은 땅을 뚫고 솟는 용 세 마리.
   몸은 바르코로 빚은 하나(mm/hwar.json, 약 4100면)를 모두가 나눠 쓰고, 목은 셰이더에서 굽은 선을 따라 휨.
   몇 마리든 몸·구멍·돌·불이 그리기 한 번씩. 불알갱이도 정해 둔 통 하나를 돌려 씀.
   피해·때·맞는 자리는 g_skill.js 의 것 그대로이고 여기는 보이는 것만 만듦 */
const HYM=32,HYF=Q<1?300:560,HYL=128,HY={on:0,ld:0,ok:0,t:{value:0},V:[],trio:0,tt:-9,w:0,lv:0,n:0,lT:-9,sT:0,sN:0,live:0};
const hyS=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/* 자세: 밑동에서 목 끝까지 여섯 점의 [앞, 위]. 마지막 둘이 머리의 방향을 정함 */
const HYP={idle:[0,-.75,.06,.28,-.62,.95,-.72,1.95,-.14,2.52,.42,2.34],rear:[0,-.75,-.02,.28,-.80,.85,-1.30,1.70,-1.04,2.62,-.46,2.66],hit:[0,-.75,.16,.28,-.20,1.00,.18,1.95,.72,2.22,1.32,1.94]};
/* ── 몸 ── */
const HYV=`attribute vec4 c0,c1,c2,c3,c4,c5,cs;attribute vec2 wk;uniform vec4 hg;uniform float ht;varying vec4 hV;varying vec3 hW,hR;
void hyB(inout vec3 p,inout vec3 n){float s=c0.w;hR=p;
 {/* 턱 다물기 */float a=wk.x*c1.w*hg.z,S=sin(a),C=cos(a);vec2 q=p.yz-hg.xy;p.yz=hg.xy+vec2(q.x*C+q.y*S,q.y*C-q.x*S);n.yz=vec2(n.y*C+n.z*S,n.z*C-n.y*S);}
 {/* 수염 */float k=wk.y*wk.y;p.x+=sin(ht*2.3+c5.w*40.-wk.y*4.+sign(p.x)*.6)*.16*k;p.y+=(sin(ht*1.9+c5.w*23.-wk.y*3.4)*.15+cs.w*.25)*k;p.z-=cs.w*.5*k;}
 float z=min(p.z,0.),t=clamp(1.+p.z/hg.w,0.,1.),o=1.-t;
 {/* 숨과 목을 타고 오르는 불덩이 */float b=exp(-pow((t-c2.w)*7.,2.))*c3.w;p.xy*=1.+.10*b*step(p.z,.02)+.025*sin(ht*2.1+c5.w*30.)*smoothstep(0.,.25,o);}
 float a=o*o*o*o*o,b=5.*o*o*o*o*t,c=10.*o*o*o*t*t,d=10.*o*o*t*t*t,e=5.*o*t*t*t*t,f=t*t*t*t*t;
 vec3 P=c0.xyz*a+c1.xyz*b+c2.xyz*c+c3.xyz*d+c4.xyz*e+c5.xyz*f;
 vec3 F=(c1.xyz-c0.xyz)*o*o*o*o+(c2.xyz-c1.xyz)*4.*o*o*o*t+(c3.xyz-c2.xyz)*6.*o*o*t*t+(c4.xyz-c3.xyz)*4.*o*t*t*t+(c5.xyz-c4.xyz)*t*t*t*t;F=normalize(F);
 vec3 B=vec3(cs.x,0.,cs.y);B=normalize(B-F*dot(B,F));vec3 U=cross(F,B);/* 머리 갸웃 */float r=cs.z*smoothstep(.5,1.,t),S=sin(r),C=cos(r);vec3 B2=B*C+U*S;U=U*C-B*S;B=B2;
 hV=vec4(t,c3.w,c4.w,c5.w);n=normalize(B*n.x+U*n.y+F*n.z);p=P+(B*p.x+U*p.y+F*(p.z-z))*s;}
`;
const HYC=`varying vec4 hV;varying vec3 hW,hR;uniform float ht;uniform sampler2D hn;uniform vec4 uH;uniform vec2 uC;
`,hyAsh=`{/* 주인공을 가리는 만큼만 성기게 */vec3 h=vec3(uH.x,1.,uH.y),c=cameraPosition-h;float l=length(c),s=clamp(dot(hW-h,c)/(l*l),0.,1.);vec3 q=hW-h-c*s;q.y*=.72;float k=(1.-smoothstep(.55,1.05,length(q)))*smoothstep(.03,.06,s)*.72;if(k>.02&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<k)discard;}
float hA=1.,hE=0.;if(hV.z>.001){float q=texture2D(hn,hR.zy*.34+hR.x*.21).r*.62+texture2D(hn,hR.zy*1.3+hR.x*.7).g*.38;float d=hV.z*1.12-.06;if(q<d)discard;hE=smoothstep(.10,.0,q-d);hA=1.-smoothstep(0.,.55,hV.z);}
`;
function hyMat(map,nm){const un=s=>{Object.assign(s.uniforms,{ht:HY.t,hg:HY.hg,hn:{value:noiseT},uH,uC})};
 const m=new T.MeshStandardMaterial({map,normalMap:nm,normalScale:new T.Vector2(1.5,1.5),roughness:.62,metalness:0,envMapIntensity:.9});
 m.onBeforeCompile=s=>{un(s);s.vertexShader=HYV+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,hP=position;hyB(hP,objectNormal);hW=hP;').replace('#include <begin_vertex>','vec3 transformed=hP;');
  s.fragmentShader=HYC+s.fragmentShader.replace('#include <clipping_planes_fragment>',hyAsh).replace('#include <map_fragment>',`#include <map_fragment>
 vec3 hC=diffuseColor.rgb;float hM=smoothstep(.10,.62,hC.r-hC.b*1.15-hC.g*.18)*hA;/* 비늘은 더 검게, 틈은 불로 */float hl=dot(hC,vec3(.3,.5,.2));diffuseColor.rgb=mix(hC*mix(1.0,1.45,smoothstep(.05,.45,hl)),hC*.30,hM);diffuseColor.rgb=mix(vec3(.10,.092,.088)*(.5+hl*2.),diffuseColor.rgb,hA);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.50,.78,smoothstep(.03,.22,hl)),.95,1.-hA);')
  .replace('#include <emissivemap_fragment>',`{float w=texture2D(hn,hR.zy*.55+vec2(ht*-.16,ht*.03)+hV.w).r;float ch=hV.y;
 float base=.55+.9*smoothstep(.35,.7,w),low=smoothstep(.45,.0,hV.x)*.7;float sm=smoothstep(.42,.98,hC.r+hC.g*.35);float k=hM*mix(.16,1.,sm)*(base+low+ch*1.9*smoothstep(.15,1.,hV.x));
 vec3 em=mix(vec3(1.,.085,.006),vec3(1.,.36,.045),clamp(sm*.75+ch*.35*hM+.3*(w-.5),0.,1.));totalEmissiveRadiance+=em*k*1.12;
 /* 입과 목구멍 안이 타오름 */totalEmissiveRadiance+=vec3(1.,.30,.035)*ch*ch*1.1*smoothstep(.16,.5,hC.r-hC.g*1.1)*smoothstep(.1,.5,hR.z);
 totalEmissiveRadiance+=vec3(1.,.33,.04)*hE*3.2;
 /* 밑동은 구멍의 불빛을 받음 */totalEmissiveRadiance+=vec3(1.,.20,.02)*(.05+hl*1.1)*smoothstep(1.15,.0,hW.y)*.85*hA;
 {float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.6);totalEmissiveRadiance+=(vec3(.20,.24,.34)*.34+vec3(1.,.22,.03)*ch*.35)*f*(.25+hl*2.2)*hA;}}`)};
 m.customProgramCacheKey=()=>'hyd';
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=s=>{un(s);s.vertexShader=HYV+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,hN=vec3(0.,1.,0.);hyB(transformed,hN);hW=transformed;');s.fragmentShader=HYC+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(hV.z>.5)discard;')};d.customProgramCacheKey=()=>'hydd';return[m,d]}
async function hyLoad(){if(HY.ld)return;HY.ld=1;try{const d=await(await FGET('mm/hwar.json')).json(),[map,nm]=await Promise.all([mmImg(d.tx,1),mmImg(d.nm)]),g=new T.InstancedBufferGeometry(),n=d.n,u=new Uint16Array(b64(d.p)),P=new Float32Array(n*3),w=new Uint8Array(b64(d.w)),k=new Uint8Array(b64(d.k)),W=new Uint8Array(n*2);
 for(let i=0;i<n*3;i++)P[i]=d.lo[i%3]+u[i]/65535*(d.hi[i%3]-d.lo[i%3]);for(let i=0;i<n;i++){W[i*2]=w[i];W[i*2+1]=k[i]}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b64(d.nr)),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b64(d.uv)),2,true));g.setAttribute('wk',new T.BufferAttribute(W,2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b64(d.i)),1));
 HY.a=['c0','c1','c2','c3','c4','c5','cs'].map(q=>{const a=new T.InstancedBufferAttribute(new Float32Array(HYM*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(q,a);return a});g.instanceCount=0;
 HY.hg={value:new T.Vector4(d.hg[0],d.hg[1],.42,-d.zB)};HY.mo=d.mth;const[m,dm]=hyMat(map,nm);HY.b=new T.Mesh(g,m);HY.b.customDepthMaterial=dm;HY.b.frustumCulled=false;HY.b.castShadow=!TOUCH;HY.b.receiveShadow=true;HY.b.visible=true;HY.wm=4;sc.add(HY.b);HY.ok=1}catch(e){HY.ld=0;HY.no=(HY.no||0)+1;if(HY.no>2)HY.ld=1;console.warn('화룡',e)}}
/* ── 구멍: 갈라져 녹은 땅 ── h0 자리·크기·열림, h1 씨·뜨거움 */
function hyInit(){HY.on=1;{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));g.setIndex([0,1,2,0,2,3]);HY.ha=['h0','h1'].map(q=>{const a=new T.InstancedBufferAttribute(new Float32Array(HYM*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(q,a);return a});g.instanceCount=0;
 const m=new T.ShaderMaterial({...PREM,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,uniforms:{t:HY.t,n:{value:noiseT},cr:{value:crackT}},vertexShader:`attribute vec4 h0,h1;varying vec2 p;varying vec4 k;varying vec3 e;void main(){p=position.xz;k=vec4(h0.w,h1.xyz);vec3 w=vec3(h0.x+p.x*h0.z,.045,h0.y+p.y*h0.z);e=normalize(cameraPosition-w);vec4 v=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*v;v.z+=.14;vec4 b=projectionMatrix*v;gl_Position.z=b.z/b.w*gl_Position.w;}`,
 fragmentShader:`varying vec2 p;varying vec4 k;varying vec3 e;uniform float t;uniform sampler2D n,cr;
vec3 F(float h){vec3 c=mix(vec3(.16,.012,.002),vec3(1.,.17,.014),smoothstep(.05,.45,h));c=mix(c,vec3(1.,.56,.09),smoothstep(.4,.8,h));return mix(c,vec3(1.,.9,.6),smoothstep(.85,1.2,h));}
void main(){float r=length(p);if(r>1.)discard;vec2 d=p/max(r,1e-4);float s=k.y*9.;float a=texture2D(n,d*.17+s).r*.6+texture2D(n,d*.46+s*1.7).g*.4;
 float ed=(.30+.34*a)*k.x,w=r-ed;/* 안쪽 벽: 보는 쪽에서 먼 벽이 드러남 */float back=dot(d,-e.xz);float in_=smoothstep(.012,-.012,w);
 vec2 q=p+e.xz*.16;float c2=texture2D(n,q*1.1-s+vec2(-t*.03,t*.02)).r,c1=texture2D(n,q*.62+s+vec2(t*.021,-t*.013)+(c2-.5)*.16).b;float lava=smoothstep(.44,.92,c1+(c2-.5)*.4)*.86+c2*.16;float wall=smoothstep(-.19-.10*back,-.02,w);
 vec3 L=F(lava*1.02*k.z-.04+.06*sin(t*3.+s))*.92;L=mix(L,F(.10+.38*c2*k.z)*.7,wall*.85);
 /* 땅 거죽: 그을음과 벌겋게 달은 금 */float sc=smoothstep(1.,.38,r+(a-.5)*.5)*.90*min(1.,k.x*1.4);float S=sin(s*5.),C=cos(s*5.);float cz=texture2D(cr,mat2(C,S,-S,C)*p*.5+.5).r*smoothstep(1.,.45,r)*k.x;float rim=smoothstep(.16,.0,w)*(.55+.45*c2);
 vec3 G=F(cz*(.55+.5*c2)*k.z+.0)*cz*1.25*k.z+F(.45+.4*c2)*rim*.55*k.z;vec3 o=mix(vec3(.011,.009,.008)*sc+G,L,in_);float al=mix(max(sc,clamp(cz*1.3,0.,1.)),1.,in_);
 gl_FragColor=vec4(o*k.w,al*k.w);}`});
 HY.h=new T.Mesh(g,m);HY.h.frustumCulled=false;HY.h.renderOrder=2;HY.h.visible=false;sc.add(HY.h)}
 /* 들린 돌 둘레 */{const P=[],h=(a,b)=>frH(a*3.1,b*1.7),b=new T.IcosahedronGeometry(1,1),B=b.attributes.position,c=new T.Vector3(),e=new T.Euler();for(let i=0;i<13;i++){const big=i<8,a=(big?i/8:i*.381)*TAU+(h(i,1)-.5)*.5,r=big?.50+.12*h(i,2):.68+.22*h(i,2),z=big?.11+.07*h(i,3):.035+.03*h(i,3),X=z*(.8+.7*h(i,4)),Y=z*(.45+.45*h(i,5)),Z=z*(1.1+.7*h(i,6));e.set(-.30-.5*h(i,7),a+(h(i,8)-.5)*.9,(h(i,9)-.5)*.7,'YXZ');
  for(let j=0;j<B.count;j++){c.fromBufferAttribute(B,j);const k=(x,y,z)=>frH(Math.round(x*9)+i*7,Math.round(y*9)*3+Math.round(z*9)*11),q=.66+.62*k(c.x,c.y,c.z);c.multiplyScalar(q);c.y=Math.max(-.5,Math.min(.62,c.y));c.set(c.x*X*1.35,c.y*Y*1.7,c.z*Z*1.35).applyEuler(e);P.push(c.x+Math.sin(a)*r*1.12,c.y+Y*.75,c.z+Math.cos(a)*r)}}
  const g=new T.BufferGeometry(),nv=P.length/3,Nn=new Float32Array(nv*3),uv=new Float32Array(nv*2),K={};g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();{/* 모난 면을 반쯤 누그러뜨림 */const q=g.attributes.normal.array;for(let i=0;i<nv;i++){const k=(P[i*3]*999|0)+','+(P[i*3+1]*999|0)+','+(P[i*3+2]*999|0),s=K[k]||(K[k]=[0,0,0]);for(let j=0;j<3;j++)s[j]+=q[i*3+j];uv[i*2]=P[i*3]*1.9+P[i*3+1]*1.3;uv[i*2+1]=P[i*3+2]*1.9-P[i*3+1]*1.1}for(let i=0;i<nv;i++){const s=K[(P[i*3]*999|0)+','+(P[i*3+1]*999|0)+','+(P[i*3+2]*999|0)],l=Math.hypot(...s)||1;for(let j=0;j<3;j++)Nn[i*3+j]=s[j]/l*.8+q[i*3+j]*.35}}g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));const m=new T.MeshStandardMaterial({color:0x241d19,roughness:.96,bumpMap:noiseT,bumpScale:.05});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{ht:HY.t,hn:{value:noiseT}});s.vertexShader='varying vec3 rP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrP=position;');s.fragmentShader='varying vec3 rP;uniform float ht;uniform sampler2D hn;\n'+s.fragmentShader.replace('#include <map_fragment>','float rq=texture2D(hn,rP.xz*1.7+rP.y*1.3).r,rg=texture2D(hn,rP.xy*4.1+rP.z*2.).g;diffuseColor.rgb*=.30+1.5*rq*rg+.3*rg;').replace('#include <emissivemap_fragment>','{float r=length(rP.xz);totalEmissiveRadiance+=vec3(1.,.17,.015)*(smoothstep(.62,.36,r)*smoothstep(.20,-.02,rP.y)*1.5+smoothstep(.56,.64,rg)*smoothstep(.75,.4,r)*.35)*(.75+.35*rq);}')};m.customProgramCacheKey=()=>'hydr';
  HY.r=new T.InstancedMesh(g,m,HYM);HY.r.count=0;HY.r.frustumCulled=false;HY.r.receiveShadow=true;HY.r.castShadow=!TOUCH;HY.r.visible=false;sc.add(HY.r);HY.mx=new T.Matrix4()}
 /* ── 불알갱이 ── a0 자리·태어난 때, a1 빠르기·목숨, a2 처음 크기·끝 크기·갈래·씨 */
 {const N=HYF+HYL,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);HY.f=['a0','a1','a2'].map(q=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(q,a);return a});g.instanceCount=N;
 const m=new T.ShaderMaterial({...PREM,uniforms:{t:HY.t,uH,n:{value:noiseT}},vertexShader:`attribute vec4 a0,a1,a2;uniform float t;uniform vec4 uH;varying vec2 p;varying vec4 k;
void main(){float ty=a2.z,lf=a1.w,ag=(t-a0.w)/max(lf,1e-4);p=position.xy;k=vec4(ty,ag,a2.w,1.);if(lf<=0.||ag<0.||ag>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float u=ag*lf,st=step(9.5,ty),dr=ty<.5?3.4:ty<1.5?1.5:ty<2.5?1.3:4.2,ex=exp(-dr*u);vec3 v=a1.xyz,w=a0.xyz;if(st<.5&&ty!=3.&&ty!=6.)w+=v*(1.-ex)/dr;if(ty<.5)w.y+=1.1*u*u;else if(ty<1.5)w.y+=.55*u;else if(ty<2.5)w.y-=4.2*u*u;
 if(ty==2.)w.y=max(w.y,.05);float s=mix(a2.x,a2.y,1.-(1.-ag)*(1.-ag));
 if(ty==3.||ty==6.||ty==13.){float A=a2.w*6.283,S=sin(A),C=cos(A);vec2 q=mat2(C,S,-S,C)*p;w=a0.xyz+vec3(q.x,0.,q.y)*s;vec4 z=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*z;z.z+=.22;z=projectionMatrix*z;gl_Position.z=z.z/z.w*gl_Position.w;return;}
 vec4 c=viewMatrix*vec4(w,1.);if(ty==2.||ty==5.||ty==11.){vec3 V_=v*(st>.5?1.:ex);if(ty==2.)V_.y-=8.4*u;vec2 d=(viewMatrix*vec4(V_,0.)).xy;float l=length(d);d=l>1e-3?d/l:vec2(0.,1.);float L=ty==2.?s+l*.030:ty==5.?s*(1.15+.95*min(1.6,l/max(.1,length(v))*1.6)):s*(1.+1.5*min(1.,l/24.));float o=ty==11.?-L*.52:0.;c.xy+=vec2(d.y,-d.x)*p.x*s+d*(p.y*L+o);}
 else{float A=a2.w*6.283+ag*(a2.w-.5)*2.2,S=sin(A),C=cos(A);c.xy+=mat2(C,S,-S,C)*p*s;}
 k.w=smoothstep(.2,1.,-c.z);/* 주인공 앞을 지나는 불과 연기는 옅게 */{vec3 h=(viewMatrix*vec4(uH.x,1.,uH.y,1.)).xyz;vec2 q=(c.xy-h.xy*(c.z/h.z));q.y*=.6;k.w*=1.-.72*smoothstep(.95,.35,length(q))*smoothstep(-.1,.15,c.z-h.z);}gl_Position=projectionMatrix*c;}`,fragmentShader:`varying vec2 p;varying vec4 k;uniform float t;uniform sampler2D n;
vec3 F(float h){vec3 c=mix(vec3(.13,.008,.002),vec3(.92,.10,.008),smoothstep(.02,.36,h));c=mix(c,vec3(1.,.40,.035),smoothstep(.30,.62,h));c=mix(c,vec3(1.,.76,.26),smoothstep(.58,.92,h));return mix(c,vec3(1.,.96,.80),smoothstep(.92,1.35,h));}
void main(){float ty=floor(k.x+.5),a=k.y,s=k.z*17.;vec2 q=p;vec4 o=vec4(0.);
 if(ty<.5){/* 불덩이: 속은 희고 겉은 붉다가 그을음으로 */vec2 w=texture2D(n,q*.19+s+vec2(t*.05,-t*.22)).rg-.5;q+=w*.75;float x=texture2D(n,q*.30+s*1.3+vec2(0.,-t*.10)).r*.62+texture2D(n,q*.83-s+vec2(t*.07,-t*.2)).g*.38,d=1.-length(q);float e=d*1.55+(x-.46)*2.1-a*1.05;float al=smoothstep(.02,.34,e)*smoothstep(1.,.86,length(p));float h=e*(1.35-1.25*a)+.10-a*.30;vec3 c=F(h)*(1.08-.5*a);c=mix(c,vec3(.030,.022,.018),smoothstep(.45,.95,a+(.5-x)*.5));al*=smoothstep(0.,.06,a)*smoothstep(1.,.72,a);o=vec4(c*al,al*mix(.55,.78,a));}
 else if(ty<1.5){/* 연기 */vec2 w=texture2D(n,q*.16+s+vec2(0.,-t*.05)).rg-.5;q+=w*.8;float x=texture2D(n,q*.27+s-vec2(0.,t*.06)).r*.6+texture2D(n,q*.7+s).g*.4,d=1.-length(q);float e=d*1.3+(x-.48)*1.7-a*.45;float al=smoothstep(.0,.6,e)*smoothstep(0.,.12,a)*smoothstep(1.,.3,a)*.40*smoothstep(1.,.8,length(p));o=vec4((mix(vec3(.05,.041,.036),vec3(.10,.088,.080),x)+vec3(.55,.10,.01)*smoothstep(.3,0.,a)*e)*al,al);}
 else if(ty==2.){float d=pow(max(0.,1.-abs(p.x)),1.6)*pow(max(0.,1.-abs(p.y)),.6);float l=smoothstep(1.,.55,a)*(.7+.3*sin(t*60.+s*9.));o=vec4(F(1.25-.8*a+d*.2)*d*l*1.5,0.);}
 else if(ty==3.||ty==13.){float d=max(0.,1.-dot(p,p));d*=d;float l=ty==3.?(1.-a)*(1.-a):1.;o=vec4(vec3(1.,.27,.035)*d*l*(ty==3.?.62:.21),0.);}
 else if(ty==4.||ty==12.||ty==14.){float r=length(p),d=pow(max(0.,1.-r),2.4)+.9*pow(max(0.,1.-r*2.6),2.);float l=ty==4.?(1.-a)*(1.-a):1.;o=vec4((ty==14.?vec3(1.,.42,.07)*.55:vec3(1.,.52,.14))*d*l*(ty==4.?1.5:.8),0.);}
 else if(ty==5.||ty==11.){/* 뿜는 불줄기와 날아가는 불머리 */float y=p.y*.5+.5,hd=ty==11.?1.:0.;vec2 w=texture2D(n,vec2(p.x*.22+s,y*.55-t*(1.1+hd)+s)).rg-.5;float X=p.x+w.x*(1.15-.55*y*hd),Y=p.y+w.y*.5;float W=hd>.5?(.14+.62*smoothstep(0.,.72,y))*sqrt(max(0.,1.-pow(max(0.,(y-.58)/.40),2.))):.34+.5*sin(3.1416*min(1.,y*.9+.1));
  float x=texture2D(n,vec2(p.x*.5-s,y*.75-t*(1.7+hd))).r*.55+texture2D(n,vec2(p.x*1.3+s,y*1.7-t*2.6)).g*.45;float d=1.-abs(X)/max(.05,W);float e=d*1.15+(x-.46)*1.7+(hd>.5?(y-.55)*.85:-a*.95+.12);float al=smoothstep(.02,.30,e)*smoothstep(0.,hd>.5?.35:.12,y)*smoothstep(1.,hd>.5?.86:.72,y)*smoothstep(1.,.8,abs(p.x));if(hd<.5)al*=smoothstep(1.,.5,a);float h=e*(hd>.5?1.1:1.12-.9*a);o=vec4(F(h)*al,al*.58);}
 else if(ty==6.){/* 그을린 자리와 남은 불씨 */float x=texture2D(n,p*.33+s).r,z=texture2D(n,p*.9+s).g,r=length(p);float e=smoothstep(1.,.30,r+(x-.5)*1.1);float al=e*.78*smoothstep(1.,.55,a)*smoothstep(1.,.85,r);float g=smoothstep(.52,.78,z)*e*pow(1.-a,2.2)*smoothstep(.95,.3,r);o=vec4(vec3(.012,.009,.008)*al+F(.35+g*.7*(1.-a))*g*1.25,al);}
 if(max(o.a,max(o.r,o.g))<.003)discard;gl_FragColor=o*k.w;}`});
 HY.fm=new T.Mesh(g,m);HY.fm.frustumCulled=false;HY.fm.renderOrder=7;HY.fm.layers.enable(1);HY.fm.visible=false;sc.add(HY.fm)}
 for(let i=0;i<HYM;i++)HY.V.push({on:0,tr:null,m:null,x:0,z:0,y0:0,yw:0,ph:0,t:0,en:-1,rr:0,st:9,br:0,ht:0,jw:1,wv:0,sl:0,sc:1,P:new Float32Array(18),mx:0,my:1.4,mz:0,dx:0,dy:0,dz:1,ty:0,tx:0,tz:0,em:0,sx:1,sz:0,fl:0,u:null})}
/* 알갱이 하나 */
function hyE(ty,x,y,z,vx,vy,vz,life,s0,s1){const i=HY.w=(HY.w+1)%HYF,k=i*4,[a,b,c]=HY.f;a.array[k]=x;a.array[k+1]=y;a.array[k+2]=z;a.array[k+3]=HY.t.value;b.array[k]=vx;b.array[k+1]=vy;b.array[k+2]=vz;b.array[k+3]=life;c.array[k]=s0;c.array[k+1]=s1;c.array[k+2]=ty;c.array[k+3]=Math.random();HY.dt=1;const e=HY.t.value+life;if(e>HY.live)HY.live=e}
/* 이번 장면에만 있는 것(날아가는 불머리, 입속 빛, 땅 불빛) */
function hyN(ty,x,y,z,vx,vy,vz,s,sd){if(HY.lv>=HYL)return;const k=(HYF+HY.lv++)*4,[a,b,c]=HY.f;a.array[k]=x;a.array[k+1]=y;a.array[k+2]=z;a.array[k+3]=HY.t.value-.5;b.array[k]=vx;b.array[k+1]=vy;b.array[k+2]=vz;b.array[k+3]=1;c.array[k]=c.array[k+1]=s;c.array[k+2]=ty;c.array[k+3]=sd}
/* 한꺼번에 쏠 때 양을 나눔: 0.2초에 쏜 수가 많을수록 하나가 가벼워짐 */
const hyB=()=>{const t=HY.t.value;if(t-HY.sT>.2){HY.sT=t;HY.sN=0}HY.sN++;return Math.max(.3,Math.min(1,5/HY.sN))*Math.max(.45,Q)},hyLit=(x,y,z,i,d)=>{const t=HY.t.value;if(t-HY.lT<.09)return;HY.lT=t;flash(x,y,z,0xff7a28,i,d)};
/* ── 부르기(g_skill.js 의 trap) ── */
function hydMk(s,l,x,z){if(!HY.on)hyInit();hyLoad();if(HY.tt!==G.t){HY.tt=G.t;HY.trio=0}else HY.trio++;const k=HY.trio%3,t={s,l,x,z,g:null,hy:true,shots:s.shots,t:s.t?s.t[0]:14,cd:.4+k*.15};let v=HY.V.find(v=>!v.on);if(!v){v=HY.V[0];for(const q of HY.V)if(q.en>v.en)v=q}
 const H=G.H;v.on=1;v.tr=t;v.m=G.m;v.x=x;v.z=z;v.ph=Math.random()*9;v.sl=k;v.t=-.10*k;v.en=-1;v.rr=0;v.st=9;v.br=0;v.ht=1;v.jw=0;v.sc=rf(.90,.94);v.cx=Math.cos(k*2.09);v.cz=Math.sin(k*2.09);v.tx=x+(x-H.x);v.tz=z+(z-H.z);v.yw=Math.atan2(x-H.x,z-H.z);v.u=null;v.fl=0;v.em=0;t.v=v;
 /* 땅이 터짐 */const q=Math.max(.5,Q),y=hgt(x,z);for(let i=0;i<9*q;i++){const a=rf(0,TAU),r=rf(.1,.45);hyE(5,x+Math.cos(a)*r,y+.3,z+Math.sin(a)*r,Math.cos(a)*1.6,rf(4,8.5),Math.sin(a)*1.6,rf(.35,.65),rf(.22,.36),rf(.34,.6))}
 for(let i=0;i<5*q;i++){const a=rf(0,TAU);hyE(0,x+Math.cos(a)*.3,y+.35,z+Math.sin(a)*.3,Math.cos(a)*rf(1,3),rf(1,3.4),Math.sin(a)*rf(1,3),rf(.5,.85),.3,rf(.55,.9))}for(let i=0;i<12*q;i++){const a=rf(0,TAU),p=rf(1.5,4.5);hyE(2,x,y+.2,z,Math.cos(a)*p,rf(4,9),Math.sin(a)*p,rf(.5,1),rf(.016,.03),.012)}
 for(let i=0;i<3*q;i++){const a=rf(0,TAU);hyE(1,x+Math.cos(a)*.4,y+.3,z+Math.sin(a)*.4,Math.cos(a)*1.4,rf(.6,1.6),Math.sin(a)*1.4,rf(1.1,1.7),.45,rf(1,1.4))}
 hyE(4,x,y+.5,z,0,0,0,.32,.9,1.9);hyE(3,x,y+.06,z,0,0,0,.9,1.4,2.3);if(!k){hyLit(x,y+1.2,z,10,.7);G.shake=Math.max(G.shake||0,.16);if(typeof envHit==='function'&&started)envHit(x,z,1.4,0xff6a18)}return t}
/* 겨누기: 맞는 자리와 때는 그대로, 고개만 */
function hydAim(t,u){const v=t.v;if(!v||v.tr!==t)return;v.u=u&&t.shots>0?u:null;if(u){v.tx=u.x;v.tz=u.z;v.ty=(u.y||0)+1.05*Math.min(1.6,u.sc||1)}}
/* ── 한 발 ── 셈하는 불덩이는 예전 그대로(t.x, 1.4, t.z 에서 나감). 보이는 것만 입에서 시작해 곧 제 길로 듦 */
const hyPre=()=>{if(!misP.some(p=>!p.visible&&p.userData.k==='hyd')){const q=new T.Group();q.userData.k='hyd';q.visible=false;misP.push(q);sc.add(q)}};
function hyTick(m,dt){const k=Math.max(0,1-m.t/.2),e=k*k,x=m.x+m.ox*e,y=m.y+m.oy*e,z=m.z+m.oz*e;m.vx_=x;m.vy_=y;m.vz_=z;if((m.ft-=dt)>0)return;m.ft=m.bu<.6?.034:.02;const b=rf(-.10,.10);
 hyE(0,x+b,y+rf(-.1,.1),z+rf(-.1,.1),m.vx*.16+rf(-.5,.5),rf(.1,.9),m.vz*.16+rf(-.5,.5),rf(.26,.46),rf(.26,.36),rf(.40,.62));if(Math.random()<.55*m.bu)hyE(2,x,y,z,m.vx*.2+rf(-2,2),rf(.5,3.2),m.vz*.2+rf(-2,2),rf(.35,.7),rf(.013,.022),.01);if(Math.random()<.22*m.bu)hyE(1,x,y+.1,z,m.vx*.05,rf(.3,.8),m.vz*.05,rf(.7,1.1),.2,rf(.5,.8))}
function hyBoom(m,u){const x=m.x,z=m.z,a=Math.atan2(m.vx,m.vz),g=hgt(x,z),y=u?g+1.05*Math.min(1.5,u.sc||1):m.y,b=m.bu,s=Math.sin(a),c=Math.cos(a),X=x-s*.25,Z=z-c*.25;
 hyE(6,x,g+.055,z,0,0,0,2.6,.5,.85);hyE(3,x,g+.07,z,0,0,0,.45,1.1,2.2);hyE(4,X,y,Z,0,0,0,.17,.75,1.6);
 for(let i=0,n=Math.ceil(8*b);i<n;i++){const q=rf(0,TAU),p=rf(1.6,4.6),w=rf(-.25,1);hyE(0,X,y+rf(-.15,.15),Z,Math.cos(q)*p+s*1.6,w*p*.8+.5,Math.sin(q)*p+c*1.6,rf(.34,.62),rf(.2,.32),rf(.5,.85))}
 for(let i=0,n=Math.ceil(4*b);i<n;i++){const q=rf(0,TAU);hyE(5,X,y-.2,Z,Math.cos(q)*3.4,rf(2.4,6),Math.sin(q)*3.4,rf(.26,.42),rf(.15,.24),rf(.24,.4))}
 for(let i=0,n=Math.ceil(13*b);i<n;i++){const q=a+Math.PI+rf(-1.7,1.7),p=rf(2,7.5);hyE(2,X,y,Z,Math.sin(q)*p,rf(1,7),Math.cos(q)*p,rf(.35,.85),rf(.013,.026),.01)}
 for(let i=0,n=Math.ceil(2*b);i<n;i++)hyE(1,X+rf(-.2,.2),y+.2,Z+rf(-.2,.2),rf(-.6,.6),rf(.8,1.6),rf(-.6,.6),rf(1,1.5),.4,rf(.95,1.3));hyLit(X,y+.4,Z,8,.3)}
function hyEnd(m){const b=m.bu;for(let i=0;i<4*b;i++)hyE(0,m.x,m.y,m.z,m.vx*.14+rf(-1,1),rf(-.2,1.4),m.vz*.14+rf(-1,1),rf(.3,.5),.24,.55);for(let i=0;i<5*b;i++)hyE(2,m.x,m.y,m.z,m.vx*.2+rf(-2,2),rf(0,3),m.vz*.2+rf(-2,2),rf(.3,.7),.018,.01)}
function hydShot(t,a,D){const v=t.v,ok=v&&v.tr===t,b=hyB();hyPre();const m=missile({x:t.x,z:t.z,y:1.4,tx:t.x+Math.sin(a)*8,tz:t.z+Math.cos(a)*8,src:G.H,e:'fire',D,sp:15,life:.9,size:.18,look:'hyd',quiet:1,notrail:1,boom:hyBoom,end:hyEnd,tick:hyTick});m.bu=b;m.ft=0;m.sd=Math.random();m.ox=m.oy=m.oz=0;m.vx_=m.x;m.vy_=m.y;m.vz_=m.z;
 if(!ok)return;const o=.35;m.ox=v.mx+v.dx*o-m.x;m.oy=v.my+v.dy*o-m.y;m.oz=v.mz+v.dz*o-m.z;if(v.st>.2)v.st=0;v.br=.26;v.bb=b;
 /* 입에서 터져 나오는 불 */const x=v.mx,y=v.my,z=v.mz,dx=v.dx,dy=v.dy,dz=v.dz;hyE(4,x+dx*.3,y+dy*.3,z+dz*.3,0,0,0,.2,.7,1.35);
 for(let i=0,n=Math.ceil(7*b);i<n;i++){const p=rf(4,11);hyE(5,x+dx*.15,y+dy*.15,z+dz*.15,dx*p+rf(-1.5,1.5),dy*p+rf(-1,1.7),dz*p+rf(-1.5,1.5),rf(.2,.36),rf(.13,.2),rf(.3,.5))}
 for(let i=0,n=Math.ceil(5*b);i<n;i++){const p=rf(2,7);hyE(0,x+dx*.3,y+dy*.3,z+dz*.3,dx*p+rf(-1.3,1.3),dy*p+rf(-.5,1.3),dz*p+rf(-1.3,1.3),rf(.32,.55),rf(.18,.26),rf(.45,.72))}
 for(let i=0,n=Math.ceil(10*b);i<n;i++){const p=rf(5,12);hyE(2,x,y,z,dx*p+rf(-2.6,2.6),dy*p+rf(-1,3.4),dz*p+rf(-2.6,2.6),rf(.3,.7),rf(.013,.024),.01)}hyE(1,x+dx*.5,y+.2,z+dz*.5,dx*1.5,.9,dz*1.5,1.1,.25,.85);hyLit(x+dx*.6,y+.3,z+dz*.6,8,.28)}
/* ── 그릴 때마다 ── */
const hyR=i=>{const v=HY.V[i],s=Math.min(1,v.op*1.15);HY.mx.makeRotationY(v.ph*3);HY.mx.elements[0]*=s*1.12;HY.mx.elements[2]*=s*1.12;HY.mx.elements[8]*=s*1.12;HY.mx.elements[10]*=s*1.12;HY.mx.elements[5]=s*v.hi;HY.mx.setPosition(v.x,hgt(v.x,v.z)-.05*(1-v.hi),v.z);return HY.mx};
function hydDraw(dt){if(!HY.on){if(G.c&&G.c.cls===6&&G.m){hyInit();hyLoad()}return}const T_=HY.t.value+=dt,V=HY.V;let n=0,h=0;HY.lv=0;const[a0,a1,a2,a3,a4,a5,a6]=HY.a||[],[h0,h1]=HY.ha;let act=0;for(const v of V)if(v.on)act++;const few=act?Math.min(1,6/act)*Math.max(.4,Q):1;
 for(let i=0;i<HYM;i++){const v=V[i];if(!v.on)continue;if(v.m!==G.m){v.on=0;v.tr=v.u=null;continue}const t=v.tr;v.t+=dt;if(v.en<0&&(!t||t.dead||!G.traps.includes(t))){v.en=0;v.u=null}if(v.en>=0)v.en+=dt;if(v.en>1.9){v.on=0;v.tr=null;if(t)t.v=null;continue}
  const age=v.t,cd=t?t.cd:1,u=v.en<0?v.u:null,end=v.en>=0?v.en:0;
  const ua=age<=0?0:Math.min(1,age/.62),up=1-(1-ua)**3+.16*Math.sin(ua*3.1416)*ua,dn=end?hyS(.15,1.25,end):0;v.op=hyS(-.1,.3,age+.1)*(1-hyS(1.25,1.9,end));v.hi=1-hyS(.9,1.7,end);
  /* 겨눔 */const aw=Math.atan2(v.tx-v.x,v.tz-v.z)+(u?0:Math.sin(T_*.55+v.ph)*.30);v.yw+=angD(v.yw,aw)*Math.min(1,dt*6.5);
  /* 젖힘 → 내지름 → 되튐 */const wr=u&&cd<.44&&cd>-.3?hyS(.44,.12,cd):0;v.rr+=(wr-v.rr)*Math.min(1,dt*(wr>v.rr?13:9));if(u&&cd<.07&&v.st>.3)v.st=-.055;v.st+=dt;const s=v.st,kk=s<0?hyS(-.06,0,s)*.75+.0:s<.05?.75+.25*s/.05:s<.17?1:Math.exp(-(s-.17)*6.2),rc=s>.17?Math.exp(-(s-.17)*4.5)*Math.sin((s-.17)*15)*.20:0,rr=v.rr*(1-kk);
  const jt=age<.75&&age>.1?1:s>-.05&&s<.34?1:.12+.07*Math.sin(T_*1.7+v.ph)+rr*.38;v.jw+=(1-jt-v.jw)*Math.min(1,dt*(jt>.6?26:8));
  const gl=Math.max(rr*1.0,s<.3&&s>-.06?1-Math.max(0,s)*2:0,age<.9?.95-age*.9:0);v.ht+=(gl*(end?0:1)-v.ht)*Math.min(1,dt*14);v.wv=.15+.85*hyS(.46,.06,cd);
  /* 목의 여섯 점 */const c=Math.cos(v.yw),q=Math.sin(v.yw),I=HYP.idle,A=HYP.rear,B=HYP.hit,P=v.P,la=v.cx*c-v.cz*q,fw=v.cx*q+v.cz*c,S=v.sc*(1-.13*fw),lean=la*1.2,sw=.17*(1-rr*.5)*(1-kk*.7);v.sx=c;v.sz=-q;
  for(let j=0;j<6;j++){const w=j/5,f=I[j*2]+(A[j*2]-I[j*2])*rr+(B[j*2]-I[j*2])*kk*(1+rc*.2)-rc*.9*w*w,y=I[j*2+1]+(A[j*2+1]-I[j*2+1])*rr+(B[j*2+1]-I[j*2+1])*kk+rc*.35*w;const l=(Math.sin(T_*1.15+v.ph-j*.85)*sw+lean*.42*w)*w*(j?1:0),b=Math.sin(T_*1.6+v.ph*2-j*.6)*.06*w,yy=(y+.75)*S*(.35+.65*Math.min(1,up))*(1-dn*.25)-.75*S-(1-up)*1.3*S*(1-w*.45)-dn*2.5*S*(1-w*.12)+b,ff=f*S*(.25+.75*Math.min(1.05,up))+dn*.35*w;P[j*3]=v.x+q*ff+c*l*S;P[j*3+1]=yy;P[j*3+2]=v.z+c*ff-q*l*S}
  /* 머리는 맞을 곳을 봄 */{let x=P[15]-P[12],y=P[16]-P[13],z=P[17]-P[14],L=Math.hypot(x,y,z)||1;if(u||kk>.05){let X=v.tx-P[15],Y=(v.ty||1)-P[16],Z=v.tz-P[17],M=Math.hypot(X,Y,Z)||1,k=.25+.6*Math.max(kk,rr*.6);if(M<1.2)k*=M/1.2;if(X*q+Z*c<0)k=0;x=x/L*(1-k)+X/M*k;y=y/L*(1-k)+Math.max(-.62,Y/M)*k;z=z/L*(1-k)+Z/M*k;const N=Math.hypot(x,y,z)||1;x*=L/N;y*=L/N;z*=L/N;P[12]=P[15]-x;P[13]=P[16]-y;P[14]=P[17]-z}
   L=Math.hypot(x,y,z)||1;const dx=v.dx=x/L,dy=v.dy=y/L,dz=v.dz=z/L;let d=c*dx-q*dz,bx=c-dx*d,by=-dy*d,bz=-q-dz*d;const N=Math.hypot(bx,by,bz)||1;bx/=N;by/=N;bz/=N;const ux=dy*bz-dz*by,uy=dz*bx-dx*bz,uz=dx*by-dy*bx,mo=HY.mo||[0,.8];v.mx=P[15]+(dx*mo[1]+ux*mo[0])*S;v.my=P[16]+(dy*mo[1]+uy*mo[0])*S;v.mz=P[17]+(dz*mo[1]+uz*mo[0])*S}
  const ds=end?hyS(.25,1.35,end):0;
  if(HY.ok){const o=n*4;for(let j=0;j<6;j++){const w=HY.a[j].array;w[o]=P[j*3];w[o+1]=P[j*3+1];w[o+2]=P[j*3+2]}a0.array[o+3]=S;a1.array[o+3]=v.jw;a2.array[o+3]=v.wv;a3.array[o+3]=v.ht;a4.array[o+3]=ds;a5.array[o+3]=(v.ph*.137)%1;const w=a6.array;w[o]=v.sx;w[o+1]=v.sz;w[o+2]=Math.sin(T_*.9+v.ph)*.12*(1-rr);w[o+3]=Math.max(0,kk);n++}
  {const o=h*4;h0.array[o]=v.x;h0.array[o+1]=v.z;h0.array[o+2]=1.28;h0.array[o+3]=v.op;h1.array[o]=(v.ph*.31)%1;h1.array[o+1]=(1+.25*v.ht)*(1-hyS(.5,1.7,end));h1.array[o+2]=1-hyS(1.5,1.9,end);HY.r.setMatrixAt(h,hyR(i));h++}
  /* 계속 나는 불과 빛 */if(v.op>.2&&!dt===false&&end<1){hyN(13,v.x,hgt(v.x,v.z)+.07,v.z,0,0,0,(1.9+.5*v.ht)*v.op,0);if(v.ht>.12){const g=v.ht;hyN(14,v.mx-v.dx*.35,v.my-v.dy*.35,v.mz-v.dz*.35,0,0,0,.22+.34*g,0)}}
  if(dt>0){if((v.em-=dt)<0&&end<.8){v.em=rf(.05,.11)/few;const a=rf(0,TAU),r=rf(.28,.46),x=v.x+Math.cos(a)*r,z=v.z+Math.sin(a)*r,g=hgt(x,z);if(Math.random()<.62)hyE(5,x,g+.12,z,rf(-.3,.3),rf(1.3,2.8),rf(-.3,.3),rf(.35,.6),rf(.10,.16),rf(.16,.26));else hyE(2,x,g+.1,z,rf(-.5,.5),rf(2.2,4.2),rf(-.5,.5),rf(.8,1.3),rf(.010,.018),.008)}
   if(v.br>0&&end<=0){v.br-=dt;v.fl-=dt;if(v.fl<=0){v.fl=.022/(v.bb||1);const p=rf(5,10);hyE(5,v.mx+v.dx*.1,v.my+v.dy*.1,v.mz+v.dz*.1,v.dx*p+rf(-1,1),v.dy*p+rf(-.6,1),v.dz*p+rf(-1,1),rf(.16,.3),rf(.11,.17),rf(.26,.42));if(Math.random()<.5)hyE(0,v.mx+v.dx*.5,v.my+v.dy*.5,v.mz+v.dz*.5,v.dx*p*.5,v.dy*p*.5+.5,v.dz*p*.5,rf(.28,.5),.16,rf(.4,.6))}}
   else if(Math.random()<dt*3*few&&!end)hyE(Math.random()<.5?1:2,v.mx,v.my,v.mz,v.dx*.8+rf(-.3,.3),rf(.4,1.2),v.dz*.8+rf(-.3,.3),.8,Math.random()<.5?.10:.014,.014);
   /* 재로 부서짐 */if(end>.2&&end<1.35&&Math.random()<dt*34*few){const j=hyI(1,5)*3,x=P[j]+rf(-.25,.25),y=Math.max(.1,P[j+1]+rf(-.2,.3)),z=P[j+2]+rf(-.25,.25);Math.random()<.45?hyE(2,x,y,z,rf(-.8,.8),rf(.8,2.6),rf(-.8,.8),rf(.7,1.2),rf(.012,.02),.008):hyE(1,x,y,z,rf(-.4,.4),rf(.3,.9),rf(-.4,.4),rf(.9,1.4),.25,.75)}}}
 for(const m of G.mis)if(m.look==='hyd'&&!m.dead){const x=m.vx_,y=m.vy_,z=m.vz_;hyN(13,x,hgt(x,z)+.08,z,0,0,0,1.15,0);hyN(12,x,y,z,0,0,0,.62,0);hyN(11,x+m.vx*.018,y,z+m.vz*.018,m.vx,-m.oy*.3,m.vz,.30,m.sd)}
 const pv=HY.pl||0;if(HY.lv||pv||HY.dt||HY.live>T_){const L=HY.f[1].array;for(let i=HY.lv;i<pv;i++)L[(HYF+i)*4+3]=0;HY.pl=HY.lv;HY.dt=0;for(const a of HY.f)a.needsUpdate=true}HY.fm.visible=HY.lv>0||HY.live>T_;
 if(HY.ok){HY.b.geometry.instanceCount=n;if(n)for(const a of HY.a){a.updateRange.count=n*4;a.needsUpdate=true}if(HY.wm>0)HY.wm--;HY.b.visible=n>0||HY.wm>0}
 HY.h.visible=HY.r.visible=h>0||HY.wm>0;HY.h.geometry.instanceCount=h;HY.r.count=h;if(h){for(const a of HY.ha){a.updateRange.count=h*4;a.needsUpdate=true}HY.r.instanceMatrix.needsUpdate=true}HY.n=act}
const hyI=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
{const f=drawUnits;drawUnits=function(dt){f(dt);try{hydDraw(dt)}catch(e){fxErr(e)}}}
