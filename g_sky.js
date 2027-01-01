'use strict';
/* 하늘: 화면을 덮는 네모 하나에 그림. 내려다볼 때는 아예 그리지 않으므로 평소 화면과 빠르기는 그대로.
   땅 끝의 안개색에서 시작해 수묵화처럼 겹친 산줄기, 구름, 별, 달(낮에는 해)로 이어짐.
   색은 화면에 나오는 값 그대로 적음(배경색·안개색과 같은 방식이라 땅 끝과 이음매가 없음) */
const SKY={q:null,th:null,b:new T.Color(),h:new T.Color(),v:new T.Color()};
/* z 머리 위, m 산 위, h 땅 끝 안개, l 달빛 받은 구름, d 구름 그늘, r 산, c [구름이 시작되는 값(작을수록 많음),번짐,빠르기,별],
   o 달·해 [왼쪽으로 몇 도,높이 몇 도,크기,갈래 0 달 1 해 2 가려진 달 3 없음], k 달빛색, g [빛무리,달무리 고리,은하수], u 산 [높이,거칠기,밑불] */
const SKT={
moor:{z:0x0b1322,m:0x263449,h:0x252e3b,l:0x8494ac,d:0x161d2a,r:0x0c121c,c:[.47,.30,1.2,.7],o:[13,27,.046,0],k:0xf2ead2,g:[.62,0,0],u:[.17,.25,0]},
grave:{z:0x0a1120,m:0x223047,h:0x232d3c,l:0x8a9ab4,d:0x131a27,r:0x0b111b,c:[.55,.26,.7,1],o:[12,24,.056,0],k:0xe8ecf0,g:[.7,.16,.15],u:[.15,.2,0]},
pine:{z:0x081418,m:0x1d3238,h:0x1d2a2b,l:0x6c8a90,d:0x101c1f,r:0x081012,c:[.52,.28,.8,1],o:[14,28,.044,0],k:0xe6f0e2,g:[.6,0,.2],u:[.21,.35,0]},
marsh:{z:0x0a1516,m:0x24382f,h:0x25332c,l:0x7c9484,d:0x131f1b,r:0x0b1512,c:[.47,.32,.5,.5],o:[12,23,.05,0],k:0xdfe8bc,g:[.72,.14,0],u:[.10,.15,0]},
dry:{z:0x4c6378,m:0xb08c60,h:0x86684a,l:0xf0cf98,d:0x8a6a4e,r:0x5a4432,c:[.56,.34,1.6,0],o:[15,22,.034,1],k:0xffe2a6,g:[.9,0,0],u:[.13,.55,0]},
swamp:{z:0x0c1c1e,m:0x2c463e,h:0x2b3d36,l:0x8cac9c,d:0x172622,r:0x0e1a17,c:[.45,.32,1,.4],o:[13,26,.046,0],k:0xe0f0d4,g:[.66,0,0],u:[.13,.2,0]},
ruin:{z:0x0c1a1e,m:0x29413f,h:0x293a37,l:0x86a8a0,d:0x15231f,r:0x0d1918,c:[.47,.3,1,.5],o:[13,26,.046,0],k:0xe4f0dc,g:[.64,0,0],u:[.17,.3,0]},
temple:{z:0x0a1020,m:0x242f48,h:0x242b3a,l:0x8c98b4,d:0x141a28,r:0x0b101b,c:[.56,.26,.8,1],o:[13,28,.05,0],k:0xf4e8cc,g:[.64,0,.2],u:[.19,.3,0]},
hell:{z:0x060b16,m:0x1c2c44,h:0x1c2738,l:0x6484ac,d:0x0e1624,r:0x070c15,c:[.42,.34,2.2,.15],o:[12,25,.06,0],k:0xb4d0f4,g:[.6,.3,0],u:[.2,.8,0]},
lava:{z:0x0d0302,m:0x4a1408,h:0x3c1208,l:0xb4421a,d:0x1a0705,r:0x120403,c:[.40,.34,1.6,0],o:[12,20,.05,3],k:0xff7a30,g:[0,0,0],u:[.2,.9,.8]},
snow:{z:0x0e1a33,m:0x3c5170,h:0x3a4a60,l:0xb4c8e4,d:0x28364c,r:0x43556e,c:[.57,.28,1.4,1.2],o:[13,27,.05,0],k:0xf0f4ff,g:[.72,.14,.7],u:[.24,.7,0]},
void:{z:0x07040f,m:0x281a4a,h:0x1a1230,l:0x7458b8,d:0x100a20,r:0x0a0614,c:[.50,.40,.6,1.5],o:[13,28,.075,2],k:0xc0a8ff,g:[.5,0,1],u:[0,0,0]}};
function skyInit(){const C=()=>({value:new T.Color()}),V3=()=>({value:new T.Vector3()}),V4=()=>({value:new T.Vector4()});
 const M=new T.ShaderMaterial({depthWrite:false,toneMapped:false,defines:TOUCH?{LO:1}:{},uniforms:{n:{value:noiseT},t:FT,fl:{value:0},dk:{value:new T.Vector2(1,0)},fc:C(),zc:C(),mc:C(),cl:C(),cd:C(),rc:C(),kc:C(),cv:V4(),ms:V4(),ga:V4(),rg:V4(),mo:V3(),mr:V3(),mu:V3()},
  /* 가장 먼 깊이(1)에 그려 땅과 물건에 가린 곳은 셈하지 않음 */vertexShader:'varying vec3 w;void main(){vec2 p=position.xy;w=vec3(p.x/projectionMatrix[0][0],p.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(p,1.,1.);}',
  fragmentShader:`varying vec3 w;uniform sampler2D n;uniform float t,fl;uniform vec3 fc,zc,mc,cl,cd,rc,kc,mo,mr,mu;uniform vec4 cv,ms,ga,rg;uniform vec2 dk;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float star(vec2 p,float k){vec2 i=floor(p),f=fract(p)-.5;float h=hs(i),b=hs(i+17.3);if(h>k)return 0.;vec2 o=(vec2(hs(i+3.1),hs(i+9.7))-.5)*.7;float r=length(f-o),s=.05+.07*b*b;return smoothstep(s,0.,r)*(.35+.65*b*b)*(.75+.25*sin(t*(1.+3.*b)+h*400.));}
void main(){vec3 d=normalize(w);float y=d.y;if(y<-.001){gl_FragColor=vec4(fc,1.);return;}float h=max(y,0.);
 vec3 c=mix(mc,zc,smoothstep(.04,.66,h));
 /* 달·해: q 는 달을 가운데 둔 자리(반지름 1) */vec2 q=vec2(dot(d,mr),dot(d,mu))/ms.x;float r=length(q);if(dot(d,mo)<0.)r=2./ms.x-r;float disc=ms.w<2.5?(1.-smoothstep(.97,1.03,r))*dk.x:0.;
 /* 별과 은하수 */if(cv.w>0.){vec2 s=d.xz/(1.+y);float m=dot(d,vec3(.52,.30,-.80)),b=exp(-m*m*22.)*ga.z,k=star(s*38.,.24)+.6*star(s*83.+7.,.22+b*.5);if(b>.01){float e=texture2D(n,s*.9).r,g=texture2D(n,s*2.1+.3).r;c+=mix(vec3(.16,.2,.32),vec3(.34,.28,.26),e)*b*smoothstep(.34,.8,e*.6+g*.4)*.9;}c+=vec3(.86,.92,1.)*k*cv.w*smoothstep(.04,.3,h)*(1.-disc)*smoothstep(1.,7.,r);}
 float gl=ga.x*(.60*exp(-max(r-1.,0.)*.62)+.34*exp(-r*.17)+.10*exp(-r*.05));
 if(ms.w<.5){/* 달: 바다 무늬와 둥근 그늘, 가장자리 */float e=texture2D(n,q*.15+.37).r,g=texture2D(n,q*.33+.11).r,a=texture2D(n,q*.8+.2).g,z=sqrt(max(0.,1.-r*r));vec3 k=kc*(1.06-.34*smoothstep(.40,.66,e*.7+g*.3))*(.80+.24*z);k*=.97+.06*a;c=mix(c,k,disc);}
 else if(ms.w<1.5)c=mix(c,mix(vec3(1.,.97,.86),kc*1.25,dk.y),disc);
 else if(ms.w<2.5){/* 먹힌 달: 검은 원 둘레로 새는 빛 */float e=texture2D(n,vec2(atan(q.y,q.x)*.3183,r*.06-t*.006)).r;c=mix(c,vec3(.012,.008,.03),disc);gl=disc>0.?0.:ga.x*(1.5*exp(-(r-1.)*5.5)+(.35+.7*e)*.62*exp(-(r-1.)*.85)+.10*exp(-r*.09));}
 /* 구름: 세 겹 무늬. 달 쪽이 옅으면 밝게 */vec2 p=d.xz/(h+.17),v=vec2(t*.0011,-t*.0006)*cv.z,p1=p*.085+v,p2=p*.23+v*1.9;float n1=texture2D(n,p1).r,n2=texture2D(n,p2).r,k=n1*.60+n2*.27
#ifdef LO
 +.065;
#else
 +texture2D(n,p*.71-v*1.3).r*.13;
#endif
 float u=smoothstep(cv.x,cv.x+cv.y,k);vec2 l=mo.xz/(mo.y+.17)-p;l=l/(length(l)+.4)*.022;float lt=clamp(.42+(n1*.65+n2*.35-texture2D(n,p1+l).r*.65-texture2D(n,p2+l*2.).r*.35)*3.6,0.,1.);
 float al=u*.94*smoothstep(.0,.2,h)*(1.-.6*smoothstep(3.5,.9,r)),nr=exp(-r*.10);vec3 cc=mix(cd,cl,lt*(.55+.45*nr)*(1.-.35*u));cc+=kc*nr*ga.x*(1.-u)*.45*(1.-.7*disc);c=mix(c,cc,al);c+=kc*gl*(1.-.62*al)*(1.-.92*disc);
 if(ga.y>0.){/* 달무리 */float e=(r-6.2)*.95;c+=kc*ga.y*.5*exp(-e*e)*(.6+.8*n1);}
 c+=mix(vec3(.5,.56,.7),cl,.4)*fl*(.25+.75*u)*.8;
 /* 땅 끝으로 갈수록 안개색 */c=mix(c,fc,exp(-h*6.)*.9);
 /* 산줄기 셋: 먼 산은 옅고 가까운 산은 짙음. 산 아래는 안개에 잠김 */if(rg.x>0.&&y<rg.x*1.5){vec2 a=normalize(d.xz);for(int i=0;i<3;i++){float f=float(i);vec2 o=vec2(f*.37+.13,f*.21);float e=texture2D(n,a*(.34+f*.16)+o).r,g=texture2D(n,a*(1.25+f*.5)+o).r,j=texture2D(n,a*(.9+f*.4)+o).g;
  float H=rg.x*(1.-f*.27)*clamp((e-.28)*1.9+(g-.5)*.26+(j-.5)*.5*rg.y,.04,1.5),z=H-y,m=smoothstep(-.0016,.0016,z),s=exp(-max(z,0.)*(17.+f*7.))*smoothstep(0.,.07,h);vec3 k=mix(fc,mix(mix(mc,rc,.35),rc,.2+f*.3),s*.68);k+=vec3(1.,.30,.05)*rg.z*(exp(-max(z,0.)*90.)*.35+exp(-h*16.)*.22*(1.-f*.3));c=mix(c,k,m);}}
 c=mix(fc,c,smoothstep(-.001,.012,y));
 /* 색 띠가 지지 않게 */c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.008;gl_FragColor=vec4(c,1.);}`});
 const q=SKY.q=new T.Mesh(new T.PlaneGeometry(2,2),M);q.frustumCulled=false;q.renderOrder=90;q.visible=false;sc.add(q);SKY.U=M.uniforms}
function skySet(th){if(!SKY.q)skyInit();SKY.th=th;SKY.b.copy(sc.fog.color);const S=SKY.S=th.in?null:SKT[thKey(th)];if(!S)return;/* 밤하늘은 색감 처리에서 어두워지는 만큼 미리 밝힘 */const e_=th.day?1.2:1.55,U=SKY.U,Z=(k,v)=>U[k].value.set(v).multiplyScalar(k==='kc'?1:e_);SKY.h.set(S.h).multiplyScalar(th.day?1:1.3);Z('zc',S.z);Z('mc',S.m);Z('cl',S.l);Z('cd',S.d);Z('rc',S.r);Z('kc',S.k);U.cv.value.set(...S.c);U.cv.value.w*=1.5;U.ms.value.set(S.o[2],0,0,S.o[3]);U.ga.value.set(...S.g,0);U.rg.value.set(...S.u,0);
 /* 처음 보는 쪽(북서)의 왼편 위. 땅의 그림자를 만드는 빛도 왼편에서 옴 */const a=-Math.PI*3/4+S.o[0]*.75*Math.PI/180,e=S.o[1]*Math.PI/180;U.mo.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));U.mr.value.set(-Math.cos(a),0,Math.sin(a));U.mu.value.crossVectors(U.mr.value,U.mo.value)}
/* 하늘이 화면에 걸릴 때만 그림. 눈높이로 내려올수록 먼 땅이 검은 끝이 아니라 밤안개에 잠기게 안개색을 옮겼다가 그린 뒤 되돌림 */
{const f=gRender;gRender=function(){const S=SKY.S,k=CAMD.low;if(!S||!G.m||!(k>0))return f();const q=SKY.q,F=sc.fog.color,B=sc.background;F.copy(SKY.b).lerp(SKY.h,k);SKY.U.fc.value.copy(F);SKY.U.fl.value=WX.fl>0?WX.fl*WX.fl:0;sc.background=SKY.v.copy(F);q.visible=CAMD.g-cam.fov*Math.PI/360<.03;try{f()}finally{q.visible=false;F.copy(SKY.b);sc.background=B}}}
{const f=themeLights;themeLights=function(th,b){f(th,b);try{skySet(th)}catch(e){fxErr(e)}}}
