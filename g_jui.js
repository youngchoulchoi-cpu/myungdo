'use strict';
/* ══ 때리는 맛 (JUI) ══ 모든 직업이 나눠 쓰는 층. 보이고 들리는 것만 다루고 피해·때·드롭·적의 행동은 절대 바꾸지 않음
   ─ 직업 파일(g_vk_*.js)이 부르는 것은 두 개뿐 ─
   JUI.cast(lv,o)        기술을 놓는 순간 한 번.  lv 0 잔기술(아무 일 없음) · 1 보통 · 2 큰 기술 · 3 궁극(24~30레벨 기술)
                         o = {dir, el}  모두 안 적어도 됨. dir 은 나가는 쪽(라디안, Math.atan2(dx,dz). 안 적으면 주인공이 보는 쪽)
   JUI.peak(x,z,pw,o)    기술의 가장 센 순간(내리꽂힘·폭발·마지막 일격) 한 번.  pw 0~1 (.3 작은 터짐 · .6 큰 터짐 · 1 화면이 울리는 한 방)
                         o = {dir, el, ring}  ring:0 이면 땅 고리 없음(기술에 제 고리가 있을 때)
   ─ 바탕(g_core·g_fxx)이 스스로 부르므로 직업 파일에서 부르지 말 것 (두 번 울림) ─
   JUI.hit(u,{dir,power,el,crit})   적이 실제로 맞을 때마다 한 번.  power = 피해/그 적의 최대 체력 (0~1)
   JUI.kill(u,{dir,over,el,n})      적이 죽을 때 한 번.  over = 남은 체력을 넘친 피해/최대 체력
   ─ 규칙 ─
   · el = 'phys' 'fire' 'cold' 'ltn' 'pois' 'mag' 'holy'
   · 돌면서 계속 때리는 기술(회오리)은 시작에 cast 한 번, 마무리가 있으면 peak 한 번. 프레임마다 부르지 말 것(불러도 0.08초 안의 것은 센 것 하나만 남음)
   · G.shake, G.slow 를 직접 올리지 말고 peak 를 부를 것. 몇 번 불러도 흔들림·소리·빛은 정해진 만큼만
   · 타수·피해·때·범위·적의 행동은 이 층에서 바뀌지 않음. 화면 흔들림은 설정과 「움직임 줄이기」를 따름 */
/* 무엇으로 쳤나·무엇을 쳤나: 소리(HSD)와 모습이 같은 답을 씀
   JUI.wk(src,D,o) → blade 날 · blunt 둔기 · spear 찌름 · arrow 화살 · claw 발톱 · hand 맨손 · spell 술법   (모두 안 적으면 주인공이 든 것)
   JUI.mat(u)      → flesh 살 · bone 뼈 · armour 쇠 · stone 돌·얼음 · wood 나무 · ghost 넋 · shell 껍데기·비늘 */
const JWK={sword:'blade',axe:'blade',pole:'blade',knife:'blade',throw:'blade',mace:'blunt',scep:'blunt',staff:'blunt',wand:'blunt',orb:'blunt',spear:'spear',jav:'spear',bow:'arrow',xbow:'arrow',claw:'claw',none:'hand'},JMT={};
for(const[m,L]of Object.entries({bone:'skel skarch skmage skelP skelM',armour:'spear oblv deathm bulga heuk grim gIron merc',stone:'tombg iceg gClay',wood:'puppet jangs scare vine vineP vineC vineS tent oak barb totem',ghost:'ghost wraithf frosth eoduk shadow shadow2 decoy swolf wolv',shell:'scarab turtle crab cent lizard spider gangc imugi'}))for(const k of L.split(' '))JMT[k]=m;
const jWk=(src,D,o)=>{const H=G.H;if(D){let e=0;for(const k in D)if(k!=='phys'&&typeof D[k]==='number'&&EC[k]&&D[k]>e)e=D[k];if(!(o&&o.melee)&&e>(D.phys||0))return'spell'}if(!src||src===H){if(G.form)return'claw';const t=G.S&&G.S.ty||'none',k=JWK[t]||'hand';return k==='arrow'&&o&&o.melee?'blunt':k}
 const M=src.M,k=src.k||'';if(o&&o.rg||M&&M.shot==='arrow'&&!(o&&o.melee))return'arrow';if(!M)return'hand';if(/spear/.test(k))return'spear';if(M.f==='b'||/wolf|bear|vault|jangsan|samdu|bulgae|succ|ghost|wraith|zombie|drown/.test(k))return'claw';if(/hulk|minot|siege|tombg|snowy|corpser|jangs|iceg|dkg|smith|bulga|fallen|imp|gClay|gIron|gBlood|gFire|mummy|gmum/.test(k))return'blunt';return'blade'};
const jMat=u=>!u||u===G.H?'flesh':JMT[u.k]||(u.M&&u.M.m&&u.M.m.k==='ghost'?'ghost':'flesh');
const JUI=(()=>{
const X={on:1,wk:jWk,mat:jMat,zm:1,ms:0},RM=matchMedia('(prefers-reduced-motion: reduce)'),LOW=Q<1||matchMedia('(pointer:coarse)').matches,R1=Math.random;
const EI={phys:0,fire:1,cold:2,ltn:3,pois:4,mag:5,holy:6},EL=['phys','fire','cold','ltn','pois','mag','holy'];
const calm=()=>OPT.shk===0||RM.matches;
/* 피해 꾸러미에서 가장 센 속성. 넋 기술 가운데 누런 것은 빛 */
const elOf=(D,o)=>{let e='phys',v=(D.phys||0)*.6;for(const k in EI)if(k!=='phys'&&D[k]>v){v=D[k];e=k}if(e==='mag'){const s=o&&o.sk||VFX.sk;if(s&&elS(s)==='holy')e='holy'}return e};
/* ══ 화면 ══ 세게 맞은 쪽으로 밀렸다가 돌아오고(kx,kz), 떨림은 T 로 셈해 금방 잦아듦. 잇달아 오면 지쳐서(ft) 덜 움직임 */
const C={T:0,kx:0,kz:0,ux:0,uz:0,P:0,ft:0,t:0},OUT={x:0,y:0,z:0};
function shake(v,a,k=1){if(calm())return;const q=1/(1+C.ft*.7);C.ft=Math.min(3,C.ft+v*1.1);v*=q;C.T=Math.min(.8,Math.max(C.T,v)+v*.15);if(a!==undefined&&k>0){const p=v*q*k*5.2;C.ux+=Math.sin(a)*p;C.uz+=Math.cos(a)*p;const l=Math.hypot(C.ux,C.uz);if(l>4){C.ux*=4/l;C.uz*=4/l}}}
const push_=v=>{if(!calm())C.P=Math.min(1,Math.max(C.P,v/(1+C.ft*.5)))};
X.cam=dt=>{const d=Math.min(.05,dt);let T_=C.T;if(G.shake>0){G.shake-=dt;T_=Math.max(T_,Math.min(.6,G.shake*1.5))}if(calm()){C.T=C.P=C.kx=C.kz=C.ux=C.uz=0;X.zm=1;OUT.x=OUT.y=OUT.z=0;return OUT}
 C.t+=d;C.T=Math.max(0,C.T-d*(1.5+C.T*2.6));C.ft=Math.max(0,C.ft-d*1.8);C.P*=Math.exp(-d*5.5);if(C.P<.002)C.P=0;X.zm=1-.045*C.P;
 for(let i=0,n=d>.02?2:1,h=d/n;i<n;i++){C.ux+=(-520*C.kx-34*C.ux)*h;C.uz+=(-520*C.kz-34*C.uz)*h;C.kx+=C.ux*h;C.kz+=C.uz*h}
 const a=.22*Math.pow(T_,1.4),t=C.t,nx=Math.sin(t*71)*.6+Math.sin(t*113+1.3)*.4,ny=Math.sin(t*83+2)*.6+Math.sin(t*127+.4)*.4;OUT.x=C.kx+nx*a;OUT.z=C.kz-nx*a;OUT.y=ny*a;return OUT};
/* ══ 몸 ══ 마리마다 작은 셈표 하나(u.j_). 그리는 행렬과 빛깔만 바꾸고 참 자리와 체력은 건드리지 않음 */
const jOf=u=>u.j_||(u.j_={fl:0,fe:0,st:0,db:0,sg:0,rx:0,rz:0,vx:0,vz:0,q:0,vq:0,m:0,k:0,a:0,ov:0,sd:R1(),hc:0,em:0,hx:0,hz:0,hd:0,T:0,n:0,bg:0});
/* 마리마다의 빛깔 숫자 넷은 그리는 행렬의 안 쓰는 넷째 줄에 실어 보냄: 꼭짓점 자리가 16개뿐이라 새 자리를 만들 수 없음 */
const IM_=`mat4 jI_(){mat4 m=instanceMatrix;m[0].w=0.;m[1].w=0.;m[2].w=0.;m[3].w=1.;return m;}vec4 jE_(){return vec4(instanceMatrix[0].w,instanceMatrix[1].w,instanceMatrix[2].w,instanceMatrix[3].w-1.);}
#define instanceMatrix jI_()
`;
const GV_=`varying vec4 vE;varying vec3 vJp;
`;
const GF=b=>`{if(abs(vE.w)>.01){float jc_=vJp.y+vJp.x*.45;if(vE.w>0.?jc_<vE.w:jc_>-vE.w)discard;outgoingLight=mix(outgoingLight,vec3(.085,.006,.004),smoothstep(.07,.0,abs(jc_-abs(vE.w))));}
if(vE.x>0.||vE.z>0.){float lm=dot(outgoingLight,vec3(.3,.5,.2)),rm=${b?'.45':'1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.)'};vec3 K=vE.y<.5?vec3(1.,.66,.38):vE.y<1.5?vec3(1.,.40,.09):vE.y<2.5?vec3(.50,.80,1.):vE.y<3.5?vec3(.60,.72,1.):vE.y<4.5?vec3(.50,.74,.15):vE.y<5.5?vec3(.60,.46,.92):vec3(1.,.80,.42);float fx_=vE.x;
if(vE.z>0.){float n=jn(vJp*7.5)*.64+jn(vJp*19.)*.36,z=vE.z;
if(vE.y<1.5){outgoingLight*=1.-.72*smoothstep(0.,.3,z);float f=z*1.5-n*.75-.10;if(z>.62&&n<(z-.62)*1.0)discard;outgoingLight=mix(outgoingLight,vec3(.016,.013,.012)+lm*.07,smoothstep(0.,.16,f));float em=exp(-pow((f-.03)/.032,2.))*step(z,.985)*(1.-z*.45),cq=smoothstep(.026,0.,abs(jn(vJp*13.+3.)-.5))*fx_;outgoingLight+=vec3(1.,.24,.035)*(em*1.5+cq*1.15)+vec3(.9,.5,.16)*(em*em*.8+cq*cq*.35);fx_=0.;}
else if(vE.y<2.5){outgoingLight=mix(outgoingLight,vec3(.30,.50,.66)*(lm*1.5+.10),z*(.55+.4*n));outgoingLight+=vec3(.55,.80,1.)*(pow(rm,2.5)*.75+smoothstep(.022,0.,abs(n-.5))*.55)*z;}
else if(vE.y<3.5){outgoingLight=mix(outgoingLight,vec3(.020,.019,.022)+lm*.09,smoothstep(.28,.6,n+z*.45-.15)*z);outgoingLight+=K*smoothstep(.035,0.,abs(n-.49))*fx_*3.2;fx_*=.25;}
else if(vE.y<4.5){float h=z*.44-.04;if(n<h)discard;outgoingLight=mix(outgoingLight,vec3(.10,.14,.03)*(min(lm,.5)*1.3+.22),min(1.,z*1.6)*.9);outgoingLight+=vec3(.20,.27,.05)*smoothstep(h+.10,h,n)*z*.7+vec3(.5,.6,.3)*pow(rm,4.)*z*.25;}
else if(vE.y<5.5){float h=z*.66-.04;if(n<h)discard;outgoingLight=mix(outgoingLight,vec3(lm*.42)+vec3(.018,.014,.03),z*.85);outgoingLight+=K*smoothstep(h+.07,h,n)*z*(1.-z)*3.;}
else{float h=z*.70-.04;if(n<h)discard;outgoingLight=mix(outgoingLight,vec3(lm*.55)+vec3(.05,.04,.03),z*.7);outgoingLight+=K*(smoothstep(h+.08,h,n)*(1.-z)*3.+smoothstep(.04,0.,abs(n-.5))*fx_*2.);fx_*=.2;}}
float fq=min(fx_,1.2);outgoingLight=mix(outgoingLight,K*(lm/(1.+lm*.8)+.10),fq*.38);outgoingLight+=K*fq*(rm*rm*.85+.30*lm/(1.+lm*3.)+.03);}}
`;
const GN=`float jh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float jn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(jh(i),jh(i+vec3(1.,0.,0.)),f.x),mix(jh(i+vec3(0.,1.,0.)),jh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(jh(i+vec3(0.,0.,1.)),jh(i+vec3(1.,0.,1.)),f.x),mix(jh(i+vec3(0.,1.,1.)),jh(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
`;
function jMatP(m,dep){const f=m.onBeforeCompile,k=m.customProgramCacheKey,b=m.isMeshBasicMaterial;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.vertexShader=GV_+IM_+s.vertexShader.replace('#include <project_vertex>','vJp=transformed;vE=jE_();\n#include <project_vertex>');s.fragmentShader=GV_+(dep?'':GN)+(dep?s.fragmentShader.replace('#include <map_fragment>','if(abs(vE.w)>.01){float c_=vJp.y+vJp.x*.45;if(vE.w>0.?c_<vE.w:c_>-vE.w)discard;}\n#include <map_fragment>'):s.fragmentShader.replace('#include <output_fragment>',GF(b)+'#include <output_fragment>'))};m.customProgramCacheKey=()=>'ju'+(dep?'d':b?'b':'s')+k.call(m)}
{const bk=bakeCrowd;bakeCrowd=function(t,cap=CAP){const C=bk(t,cap);let d=0;for(const q of C.ms){jMatP(q.material,0);if(!d){d=1;jMatP(q.customDepthMaterial,1)}}return C}}
/* 얼어 깨진 몸이 남긴 얼음 더미: 물건 하나(그리기 한 번)를 나눠 씀 */
const PL={m:null,n:0,cap:LOW?16:32};
function pileInit(){const L=[],n=19;for(let i=0;i<n;i++){const q=new T.Object3D(),a=i*2.4,r=Math.sqrt(i/n)*.5,s=.2*(1-.5*i/n)*(.7+.6*((i*7)%5)/5);q.position.set(Math.cos(a)*r,s*.1,Math.sin(a)*r);q.rotation.set(1.45+.25*Math.sin(i*2.1),a*1.7,.3*Math.cos(i*1.7),"YXZ");q.scale.set(s*.95,s*.95,s*.8);L.push(q)}const g=cryMerge(L),m=new T.MeshStandardMaterial({color:0x4d7c96,roughness:.22,metalness:0,transparent:true,opacity:.8,envMapIntensity:.7,flatShading:true});PL.m=new T.InstancedMesh(g,m,PL.cap);PL.m.instanceMatrix.setUsage(T.DynamicDrawUsage);PL.m.frustumCulled=false;PL.m.castShadow=false;PL.m.receiveShadow=true;PL.m.count=1;PL.m.instanceMatrix.array.fill(0,0,16)}
const mK=new T.Matrix4(),mR=new T.Matrix4(),mS=new T.Matrix4(),mB=new T.Matrix4(),vA=new T.Vector3();
/* 그려진 행렬에 밀림·기울기·찌그러짐을 얹음. (px,py,pz) 를 축으로 a 쪽으로 th 만큼 눕힘 */
function bendM(C,i,px,py,pz,a,th,sx,sy,ox,oy,oz){if(th)mR.makeRotationAxis(vA.set(Math.cos(a),0,-Math.sin(a)),th);else mR.identity();mK.copy(mR);if(sx!==1||sy!==1)mK.multiply(mS.makeScale(sx,sy,sx));const e=mK.elements;e[12]=px+ox-(e[0]*px+e[4]*py+e[8]*pz);e[13]=py+oy-(e[1]*px+e[5]*py+e[9]*pz);e[14]=pz+oz-(e[2]*px+e[6]*py+e[10]*pz);const A=C.im.array,k=i*16;mB.fromArray(A,k).premultiply(mK).toArray(A,k)}
const setE=(C,i,a,b,c,d)=>{const A=C.im.array,o=i*16;A[o+3]=a;A[o+7]=b;A[o+11]=c;A[o+15]=1+d};
const ease=(a,b,x)=>{x=clamp01((x-a)/(b-a));return x*x*(3-2*x)},FZ=.17;
{const cp=crowdPut;crowdPut=function(C,u,dt){const i=C.n,j=u.j_;
 if(!j||!u.dead&&j.m){if(j)j.m=0;cp(C,u,dt);return}
 let d=dt;const s=u.sc||1,y0=u.y||0;j.k+=dt;
 /* 멈칫: 이 몸만 거의 멎었다가 밀린 몫을 빨리 따라잡음 */
 if(j.st>0){j.st-=dt;j.db+=dt*.94;d=dt*.06;if(!j.hd){j.hd=1;j.hx=u.x;j.hz=u.z}}else{if(j.db>0){const e=Math.min(j.db,dt*1.3);j.db-=e;d+=e}if(j.hd){const k=1-Math.exp(-dt*26);j.hx+=(u.x-j.hx)*k;j.hz+=(u.z-j.hz)*k;if(Math.abs(u.x-j.hx)+Math.abs(u.z-j.hz)<.02)j.hd=0}}
 if(j.sg>0)j.sg-=dt;
 if(dt>0){const h=Math.min(.05,dt);for(let n=h>.02?2:1,q=h/n;n--;){j.vx+=(-340*j.rx-24*j.vx)*q;j.vz+=(-340*j.rz-24*j.vz)*q;j.rx+=j.vx*q;j.rz+=j.vz*q;j.vq+=(-620*j.q-26*j.vq)*q;j.q+=j.vq*q}j.fl=j.fl>.01?j.fl*Math.exp(-h*(j.st>0?6:17)):0}
 if(j.m===2&&j.k>FZ){/* 얼음으로 깨진 뒤: 몸 대신 더미 */if(!(u.used&&u.dt>1.2)&&PL.m&&PL.n<PL.cap){const g=ease(FZ,FZ+.25,j.k)*(1-.45*ease(8,44,j.k))*Math.min(1.7,s)*(1+j.sd*.25);mK.makeRotationY(j.sd*6.28).scale(vA.set(g,g,g)).setPosition(u.x,hgt(u.x,u.z),u.z).toArray(PL.m.instanceMatrix.array,PL.n++*16)}return}
 if(j.m===2)d=0;else if(j.m===7)d=j.k<.09?d:0;
 const t0=u.tint;if(u.hitT>0&&!u.dead)u.tint=u.frT>0?TI.f:u.chT>0?TI.c:u.po?TI.p:u.tn;else if(u.dead&&j.m)u.tint=null;
 cp(C,u,d);u.tint=t0;if(C.n<=i)return;
 const hx=j.hd?j.hx-u.x:0,hz=j.hd?j.hz-u.z:0;let ox=j.rx+hx,oz=j.rz+hz,oy=0,sx=1+j.q*.55,sy=1-j.q,z=0,x=j.fl,w=0;const r=Math.hypot(j.rx,j.rz);let th=u.dead?0:Math.min(.3,r*1.1),a=r>.002?Math.atan2(j.rx,j.rz):0;
 if(j.m){const k=j.k,cap=j.bg?.5:1;
  if(j.m===1){z=Math.min(cap,ease(.02,1.5,k));x=Math.max(j.fl,(.55+.45*Math.sin(k*9+j.sd*9)*Math.sin(k*5.3))*(1-ease(1.6,5,k))*ease(.3,.8,k))}
  else if(j.m===2){z=1;x=j.fl*.6;ox+=Math.sin(k*190)*.018;sy*=1.01}
  else if(j.m===3){z=ease(0,.18,k)*cap;const q=k<.75&&(k*13+j.sd*3)%1<.55?1-k/.9:0;x=Math.max(j.fl,q*.9);if(k<.6){ox+=Math.sin(k*120+j.sd*9)*.045*(1-k/.6);oz+=Math.cos(k*97)*.045*(1-k/.6);th=.07*Math.sin(k*88)*(1-k/.6);a=j.a}}
  else if(j.m===4){z=ease(.1,2.2,k)*cap;if(!j.bg){sy*=1-.45*ease(.5,2.6,k);sx*=1+.12*ease(.5,2.6,k)}}
  else if(j.m===5)z=ease(.1,1.7,k)*cap;
  else if(j.m===6){z=ease(.15,1.6,k)*cap;x=Math.max(j.fl,(1-ease(.7,1.5,k))*.9)}
  else if(j.m===7){/* 두 동강: 위는 미끄러져 떨어지고 아래는 무너짐 */w=-j.hc;const q=ease(.16,.62,k),th2=q*1.42;bendM(C,i,u.x,y0,u.z,j.a+j.sd*1.2-.6,th2,1,1,ox,Math.sin(th2)*.13*s,oz);setE(C,i,j.fl*.5,0,0,w);
   if(C.n<C.cap){const i2=C.n;u.tint=null;cp(C,u,0);u.tint=t0;if(C.n>i2){const t=Math.max(0,k-.05),Y=j.hc*s,g=Y+j.up*t-7*t*t,fl=.17*s,hit=g<fl,L=j.L*(1-Math.exp(-t*4.2)),sl=Math.min(.16,t*1.2)*s;j.th=hit?j.th+(1.5-j.th)*Math.min(1,dt*14):Math.min(1.5,t*j.w);if(hit&&!j.ld){j.ld=1;landed(u,j,u.x+Math.sin(j.a)*L,u.z+Math.cos(j.a)*L)}bendM(C,i2,u.x,y0+Y,u.z,j.a,j.th,1,1,ox+Math.sin(j.a)*(L+sl),Math.max(fl,g)-Y,oz+Math.cos(j.a)*(L+sl));setE(C,i2,j.fl*.5,0,0,j.hc)}}return}
 }
 if(ox||oz||oy||th||sx!==1||sy!==1)bendM(C,i,u.x,y0,u.z,a,th,sx,sy,ox,oy,oz);
 setE(C,i,x,x||z?(j.m?[0,1,2,3,4,5,6][j.m]:j.fe):0,z,w)}}
const TI={f:[.45,.75,1,.85],c:[.45,.65,1,.5],p:[.45,.8,.25,.42]};
/* 그릴 차례마다 얼음 더미 수를 맞춤 */
{const f=drawUnits;drawUnits=function(dt){if(!PL.m)pileInit();const w=PL.w;PL.n=0;f(dt);const m=PL.m;if(m.parent!==sc)sc.add(m);if(!w){PL.w=1;m.count=1;m.visible=true;return}m.count=PL.n;m.visible=PL.n>0;if(PL.n){m.instanceMatrix.updateRange.count=PL.n*16;m.instanceMatrix.needsUpdate=true}}}
/* ══ 부딪힌 자리 ══ 몸 겉면의 점. 작은 짐승은 낮게, 큰 놈은 허리께 */
const P_={x:0,y:0,z:0,s:1,sa:0};
function touch(u,a){const H=u===G.H,c=!H&&TPL[u.k]&&TPL[u.k].c,s=u.sc||1,h=H?1.75:(c&&c.h||1.75)*s,b=c&&c.ft&&c.ft.b,r=H?.24:b?Math.min(.9,Math.max(.16,Math.min(b[2],b[3])*.8)*s):.24*s;P_.s=Math.max(.6,Math.min(1.7,h/1.75));P_.y=(u.y||0)+hgt(u.x,u.z)+(c&&c.fly?1.2*s:0)+h*rf(.5,.74);P_.x=u.x-Math.sin(a)*r;P_.z=u.z-Math.cos(a)*r;/* 몸에 가리지 않게 보는 쪽으로 당김 */const E_=cam.matrixWorld.elements,f_=(.16+r)*Math.min(1.3,s);P_.x+=E_[8]*f_;P_.y+=E_[9]*f_;P_.z+=E_[10]*f_;
 const dx=Math.sin(a),dz=Math.cos(a);P_.sa=Math.atan2(-(dx*CAMD.sn+dz*CAMD.cs)*.75,dx*CAMD.cs-dz*CAMD.sn);return P_}
let sw=0;
/* 피는 g_vk_bar 의 VFX.blood(휘어지는 핏줄기). 그 통은 모두가 나눠 쓰므로 수를 적게. 장사 기술은 제 피를 이미 뿌리므로 절반(g) */
const gore=(x,y,z,o)=>{const q=o.g||1;if(!VFX.blood)return VFX.drops(x,y,z,{...o,n:o.n*q,w:.03});VFX.blood(x,y,z,{a:o.a,v:Math.min(8,o.v),wd:o.wd,n:Math.min(12,o.n*.7*q),f:Math.min(3,o.n*.2*q),c:o.c,s:o.s||1,cu:o.cu,sp:o.sp?o.sp*q:0})};
/* 무엇으로 무엇을 쳤는지 보여 줌. 1 을 돌려주면 g_fxx 의 예전 모습을 하지 않음.  a 밀리는 쪽, big 0~1 피해 몫 */
X.blow=(u,D,src,tot,o,a,big,cr)=>{if(!X.on)return 0;const V=VFX,wk=o&&o.wk||jWk(src,D,o||{}),mt=jMat(u),p=touch(u,a),{x,y,z,s,sa}=p,sx=Math.sin(a),sz=Math.cos(a),me=src===G.H,hero=u===G.H,g=me&&G.c.cls===2&&o&&o.sk?.5:1,k=(me||hero?1:.55)*(cr?1.35:1)*(hero?.75:1),bc=bcOf(u);
 sw^=1;
 /* 친 것의 모양 */
 if(wk==='blade'){const t=sa+(sw?.72:-.78)+rf(-.2,.2),L=(1.45+big*.8)*s*(cr?1.3:1),E_=cam.matrixWorld.elements,f=.8*s;/* 벤 줄은 몸통 앞을 가로질러야 보임 */V.cut(x+sx*.22*s+E_[8]*f,y+E_[9]*f,z+sz*.22*s+E_[10]*f,L,t,{w:cr?.13:.115,c:0xffe2b4,life:cr?.25:.2});
  /* 벤 길을 따라 부채처럼 퍼지는 것 */if(mt==='flesh'&&bc)gore(x,y,z,{n:(5+big*12)*k,a,wd:.75,v:5+big*3,c:bc,cu:sw?1:-1,sp:big>.15||cr?2:0,g})}
 else if(wk==='claw')for(let i=-1;i<2;i++)V.cut(x+i*.11*Math.cos(a),y+i*.10*s,z-i*.11*sz,(.95+big*.5)*s*(i?.8:1),sa+(sw?1.05:-1.05),{w:cr?.075:.05,c:0xf4e4d0,life:.15+.03*(i+1)});
 else if(wk==='spear'||wk==='arrow'){const L=(wk==='spear'?1.0:.7)*(1+big*.5)*s;V.line(x-sx*L*.8,y+.06,z-sz*L*.8,x+sx*L,y-.05,z+sz*L,{w:cr?.11:.07,c:0xfff2e0,life:cr?.2:.14});/* 뒤로 뚫고 나감 */if(bc&&mt==='flesh')gore(x+sx*.45*s,y,z+sz*.45*s,{n:(4+big*9)*k,a,wd:.18,v:6+big*3,c:bc,sp:1,g})}
 else{/* 둔기·맨손: 공기가 눌리고 먼지가 밀림 */V.air(x,y,z,{s:(.55+big*.75)*s*(cr?1.3:1),c:0xe8e0d4,al:.34,life:.16});V.smoke(x,y,z,{n:(wk==='hand'?1:2)*k,a,wd:.7,v:2.6+big*2,s:(.42+big*.3)*s,c:mt==='flesh'?0x8a7c6e:VFX.dustC(),al:.4,life:.5});if(big>.25)V.dust(u.x,u.z,{r:.45*s+big*.35,n:4})}
 /* 맞은 것의 속 */
 if(mt==='flesh'){if(bc){if(wk==='blunt'||wk==='hand'||wk==='claw')gore(x,y,z,{n:(4+big*11)*k,a,wd:wk==='claw'?.5:1,v:4.5+big*3,c:bc,sp:big>.15?1:0,g});if(R1()<(cr?1:.2+big*.6)*(me||hero?1:.4))V.decal('bloodd',u.x+sx*(.45+big*.4),u.z+sz*(.45+big*.4),{r:(.5+big*.6)*s*(hero?.8:1),c:bc,rot:1.571-a,life:10})}if(wk==='blade'||wk==='spear')V.sparks(x,y,z,{a,n:(5+big*5)*k,v:7,wd:.6,c:0xffcf90,life:.24,w:.013})}
 else if(mt==='bone'){V.frag(x,y,z,{n:(6+big*9)*k,mat:2,a,wd:.75,v:4.6+big*2,s:(.085+big*.04)*s});V.smoke(x,y,z,{n:1.4*k,a,v:1.4,s:(.45+big*.3)*s,c:0xbcb098,al:.34,life:.6})}
 else if(mt==='armour'){V.sparks(x,y,z,{a:a+Math.PI,n:(7+big*13)*k,wd:1.25,v:9+big*4,up:.7,c:0xffb860,life:.5,w:.02});V.glow(x,y,z,{s:(.5+big*.4)*s,c:0xffd090,life:.07,al:.75});if(bc&&big>.12)V.drops(x,y,z,{n:5*k,a,wd:.5,v:3.6,c:bc})}
 else if(mt==='stone'){V.frag(x,y,z,{n:(4+big*8)*k,mat:u.k==='iceg'?0:1,a:a+(R1()<.5?Math.PI:0),wd:1.1,v:4.2,s:(.10+big*.06)*s});V.smoke(x,y,z,{n:2*k,a,v:1.3,s:(.5+big*.4)*s,c:u.k==='iceg'?0xc4d8e6:0x9c958a,al:.42,life:.8});V.sparks(x,y,z,{a:a+Math.PI,n:(3+big*5)*k,wd:1,v:8,c:0xffc070,life:.28,w:.014})}
 else if(mt==='wood'){const vn=/vin/.test(u.k);V.frag(x,y,z,{n:(4+big*7)*k,mat:2,a,wd:.7,v:4.8,s:(.085+big*.04)*s,c:vn?0x55662c:0x8a6236});V.smoke(x,y,z,{n:1*k,a,v:1.2,s:.4*s,c:vn?0x6a7448:0x9a7c58,al:.34,life:.55});if(vn)V.paper(x,y,z,{n:3*k,kd:'leaf',v:2,s:.08})}
 else if(mt==='ghost'){/* 찢어진 안개 */V.smoke(x,y,z,{n:(2.4+big*3)*k,a,wd:.45,v:3.4+big*2,s:(.6+big*.4)*s,c:bc||0x8fa8b8,al:.42,up:.3,life:.75});V.wisp(x+sx*.3,y-.2,z+sz*.3,{n:(1+big*2)*k,s:.7*s,c:bc||0x9fc0d8,up:.8,v:1.4,life:.7})}
 else{/* 껍데기: 쪼개진 조각과 진물 */V.frag(x,y,z,{n:(4+big*6)*k,mat:1,a,wd:.8,v:4.8,s:(.085+big*.04)*s,c:0x6a6248});V.sparks(x,y,z,{a:a+Math.PI,n:3*k,wd:.9,v:7,c:0xffc880,life:.25,w:.013});if(bc||big>.1)V.drops(x,y,z,{n:(3+big*8)*k,a,wd:.6,v:3.4,c:bc||0x5a7030})}
 /* 치명타: 아주 짧게 환한 닿은 점 + 길고 가는 한 줄 + 뒤로 쏠린 굵은 뿜음 */
 if(cr){V.glow(x,y,z,{s:.75*s,c:0xfff0d8,life:.06,al:1});V.cut(x,y,z,3*s,sa+(sw?.18:-.18),{w:.055,c:0xffe6c0,life:.13});V.sparks(x,y,z,{a,n:10+big*8,v:13,wd:.34,up:.35,c:0xffb458,life:.42,w:.024});if(bc&&mt==='flesh')gore(x,y,z,{n:7+big*6,a,wd:.34,v:8,c:bc,s:1.2,sp:2,g});V.shock(x,y,z,1.15*s,.45);V.light(x,y+.5,z,0xffc078,5,.14)}
 return 1};
/* ══ 적이 맞음 ══ */
X.hit=(u,o={})=>{if(!X.on||!u||u===G.H)return;const j=jOf(u),pw=Math.min(1,o.power||0),cr=o.crit,me=o.me!==0,a=o.dir===undefined?rf(0,TAU):o.dir,hv=cr||pw>.22,soft=(u.boss?.3:u.M&&u.M.big||(u.sc||1)>1.3?.5:jMat(u)==='stone'?.45:1)*(me?1:.6);
 j.fe=EI[o.el]||0;/* 몰려 맞을 때는 저마다의 번쩍임을 낮춤 */HF+=1;j.fl=Math.max(j.fl,Math.min(1.3,(cr?1:.42)+pw*.9)*(me?1:.6)/(1+Math.max(0,HF-3)*.14));const v=(1.7+pw*6+(cr?1.6:0))*soft;j.vx=clamp(j.vx+Math.sin(a)*v,-7,7);j.vz=clamp(j.vz+Math.cos(a)*v,-7,7);j.vq=clamp(j.vq+(1.6+pw*3+(cr?1.2:0))*soft,-5,5);
 if(hv&&me&&!(j.sg>0)){j.st=.03+.06*Math.min(1,pw*1.3+(cr?.3:0));j.sg=.3;if(o.melee&&HS.g<=0&&!RM.matches){HS.st=j.st*.8;HS.g=.24}}
 if(me&&(hv||pw>.08))shake(cr?.20+pw*.25:pw*.55,a,o.melee?1:.6);
 if(cr&&me&&o.tot)num(u,o.tot,j.fe,pw)};
/* ══ 적이 죽음 ══ */
let HF=0;const DL=[],KS={n:0,t:9,f:0,x:0,z:0,top:0,big:0};
const landed=(u,j,x,z)=>{if(!inSight(u))return;VFX.dust(x,z,{r:.6*(u.sc||1),n:5});const bc=bcOf(u);if(bc)VFX.decal('blood',x,z,{r:.75*(u.sc||1),c:bc,life:11})};
X.kill=(u,o={})=>{if(!X.on||!u||u.pet||u===G.H)return;const j=jOf(u),e=EI[o.el]||0,s=u.sc||1,ov=Math.min(1.5,o.over||0),a=o.dir===undefined?rf(0,TAU):o.dir,me=o.me!==0,big=u.boss||u.M&&u.M.big,C_=TPL[u.k]&&TPL[u.k].c,hm=C_&&C_.cl.die2&&!(u.M&&u.M.m.k==='ghost'),mt=jMat(u),near=inSight(u);
 if(o.pre!==undefined)j.pre=o.pre;j.k=0;j.a=a;j.ov=ov;j.m=0;j.fe=e;j.bg=u.boss||u.rk>=4?1:0;j.fl=Math.max(j.fl,1/(1+Math.max(0,HF-3)*.14));j.ld=0;j.em=0;j.ag=0;
 if(e)j.m=e===2&&(j.bg||u.rk>=3)?0:e;
 if(e===2&&j.m){/* 꽁꽁 언 채 잠깐 버티다 깨짐 */j.st=0}
 else if(!e&&j.pre){KS.cut++;j.m=7;j.hc=rf(.92,1.22);j.L=.35+ov*1.5;j.up=1.2+ov*1.4;j.w=3+ov*2;j.th=0;j.st=.04;const bc=bcOf(u);if(near&&bc)gore(u.x,j.hc*s,u.z,{n:10,a,wd:.9,v:5,c:bc,sp:3,g:1})}
 else j.st=me&&(ov>.15||o.crit)?.05:0;
 if(ov>.25&&!j.bg&&!big&&j.m!==2){/* 남는 힘만큼 더 날아감 */j.T=.01;j.L2=j.m?0:(ov-.25)*.8;j.lz=0}else j.T=0;
 if((j.m&&j.m<7||j.T)&&near){if(DL.length>=(LOW?14:26))DL.shift();DL.push(u)}
 KS.f++;KS.x+=u.x;KS.z+=u.z;KS.me|=me?1:0;if(me)KS.big=Math.max(KS.big,ov+(u.boss?1:u.rk>=2?.4:0));if(me)shake(.16+Math.min(.3,ov*.3)+(u.boss?.35:0),a,1)};
/* 날아가는 거리(g_voc 의 deathFling)를 죽는 모습에 맞춤: 얼면 그 자리, 베여 갈리면 제자리, 타고 그을면 짧게 */
const cutQ=(u,D,src,tot)=>{const c=TPL[u.k]&&TPL[u.k].c,mt=jMat(u);return elOf(D,X.o_)==='phys'&&c&&c.cl.die2&&!(u.boss||u.rk>=4||u.M.big)&&mt!=='ghost'&&mt!=='armour'&&mt!=='stone'&&KS.cut<4&&(tot/(u.mhp||1)>.5||D.cr)&&src===G.H&&jWk(src,D,X.o_||{})==='blade'&&R1()<.7};
{const f=deathFling;deathFling=function(u,src,D){if(!X.on||u===G.H||u.pet)return f(u,src,D);let t=0;for(const k of EK)t+=D[k]||0;const j=jOf(u);j.pre=cutQ(u,D,src,t)?1:0;const e=elOf(D,X.o_),q=j.pre?.02:{cold:.04,fire:.4,ltn:.4,pois:.1,mag:.3,holy:.3}[e]||1;if(q===1)return f(u,src,D);const E={};for(const k of EK)E[k]=(D[k]||0)*q*Math.min(1,(u.mhp||1)/(t||1));return f(u,src,E)}}
/* 죽은 몸에서 이어지는 것: 타는 불, 기는 번개, 녹은 웅덩이, 깨지는 얼음 */
function deadTick(u,dt){const j=u.j_;if(!u.dead||!j||(j.ag+=dt)>6)return 0;const k=j.k,s=Math.min(1.8,u.sc||1),x=u.x,z=u.z,V=VFX,y=hgt(x,z);
 if(j.T>0){const p=j.T;j.T=Math.min(.42,j.T+dt);const e=q=>1-(1-q/.42)**2,d=(e(j.T)-e(p))*j.L2,X_=x+Math.sin(j.a)*d,Z_=z+Math.cos(j.a)*d;if(G.m.ok(X_,Z_,.3)){u.x=X_;u.z=Z_}if(j.T>=.42){j.T=0;if(j.m!==7)landed(u,j,u.x,u.z);if(j.ov>.6)V.decal('crack',u.x,u.z,{r:.9*s,c:0x6a5a48,glow:0,life:4})}}
 j.em-=dt;const go=j.em<=0;
 if(j.m===1){if(go&&k<2.2){j.em=.09;const r=.45*s*(k<.5?.6:1),h=k<.45?rf(.3,1.3)*s:rf(.05,.35);V.fire(x,y+h,z,{n:1,r,s:rf(.4,.75)*s*(1-k*.28),life:.5,up:.5});if(R1()<.5)V.ash(x,y+h,z,{n:2});if(R1()<.3)V.smoke(x,y+h+.3,z,{n:1,r,s:.7*s,c:0x2e2824,al:.4,up:1.1,life:1.1})}return k<2.2||j.T>0}
 if(j.m===2){if(k<FZ)return 1;if(!j.ld){j.ld=1;const h=(TPL[u.k]&&TPL[u.k].c&&TPL[u.k].c.h||1.75)*s;for(let i=0;i<3;i++)V.frag(x,y+h*(.2+i*.28),z,{n:LOW?4:7,mat:0,a:j.a,wd:i===1?1.3:2.4,v:3.2+j.ov*3+i*.6,up:.7,s:(.15-.02*i)*s,life:1.25});V.frag(x,y+h*.5,z,{n:LOW?4:8,mat:0,v:5.5,s:.05*s});V.smoke(x,y+h*.4,z,{n:3,r:.3,v:2,s:.9*s,c:0xc8dcea,al:.42,up:.1,life:.9});V.glow(x,y+h*.5,z,{s:1*s,c:0xcfeaff,life:.07,al:.6});V.decal('frost',x,z,{r:1.1*s,glow:.3,life:7});V.motes(x,y+.3,z,{n:5,r:.6,up:.6,c:0xd8eeff,w:.012})}return j.T>0}
 if(j.m===3){if(go&&k<.8){j.em=.07;const h=k<.35?1.2:.4;for(let i=0;i<2;i++){const b=rf(0,TAU),r=rf(.3,.7)*s;V.bolt(x+Math.sin(b)*r*.5,y+rf(.1,h)*s,z+Math.cos(b)*r*.5,x-Math.sin(b)*r,y+rf(.05,h)*s,z-Math.cos(b)*r,{w:.05,jag:.17,br:1,life:.11})}}else if(go&&k<2){j.em=.16;V.smoke(x,y+.25,z,{n:1,r:.35*s,s:.55*s,c:0x54565e,al:.34,up:.9,life:1.1})}return k<2||j.T>0}
 if(j.m===4){if(go&&k<2.4){j.em=.14;V.drops(x+rf(-.3,.3),y+rf(.1,k<.6?1.1:.35)*s,z+rf(-.3,.3),{n:2,v:.9,up:1.2,c:0x6f9a1c,w:.026});if(R1()<.45)V.smoke(x,y+.25,z,{n:1,r:.3,s:.6*s,c:0x6a8c3a,al:.36,up:.45,life:1.1})}if(!j.ld&&k>.55){j.ld=1;V.decal('blood',x,z,{r:1.15*s,c:0x6c8f1e,life:10});V.decal('blood',x+rf(-.5,.5),z+rf(-.5,.5),{r:.6*s,c:0x4f6c16,life:8})}return k<2.4||j.T>0}
 if(j.m===5||j.m===6){const h=j.m===6;if(go&&k<1.7){j.em=.1;const q=k<.5?1.1:.4;h?V.motes(x,y+.1,z,{n:3,r:.4*s,h:q,up:1.6,c:0xffe0a0,life:1}):V.wisp(x,y+rf(.05,q)*s,z,{n:1,r:.3*s,s:.6*s,c:0x8c7cb8,up:1.3,life:.8});if(!h&&R1()<.5)V.ash(x,y+q*.5,z,{n:2,c:0x24212a})}return k<1.7||j.T>0}
 return j.T>0}
/* ══ 잇달아 쓰러뜨림 ══ 1초 안에 3·6·10·15 를 넘을 때만 한 번씩. 그 위로는 더 커지지 않음 */
const KT=[3,6,10,15];
function killTick(dt){HF*=Math.exp(-dt*5);KS.cut=Math.max(0,KS.cut-dt*5);KS.t+=dt;if(KS.t>1)KS.n=KS.top=0;if(!KS.f)return;const n0=KS.f,x=KS.x/n0,z=KS.z/n0;if(KS.me){KS.n+=n0;KS.t=0;let i=0;while(i<4&&KS.n>=KT[i])i++;if(i>KS.top){KS.top=i;X.multi=KS.n;const r=1.8+i*1.05;VFX.ring(x,z,{r,c:0xf0d4a4,glow:.65+.1*i,life:.5,al:1});if(i>1)VFX.ring(x,z,{r:r*1.35,c:0xd8c4a0,glow:.6,life:.6,al:.8,d:.07});VFX.dust(x,z,{r:r*.5,n:6+i*3});VFX.light(x,1.8,z,0xffc890,3.5+i*1.5,.22+.05*i);if(i>1){VFX.shock(x,.6,z,r*.9,.4+.12*i);VFX.smoke(x,hgt(x,z)+.3,z,{n:3+i,r:r*.35,v:r*.9,s:1.1,c:VFX.dustC(),al:.3,up:.3,life:.9})}shake(.2+.09*i);push_(.25*i);HS.st=Math.max(HS.st,i>1?.05:0)}}KS.f=KS.x=KS.z=KS.me=KS.big=0}
/* ══ 큰 기술 ══ */
X.cast=(lv=1,o={})=>{if(!G.H||lv<2)return;const a=o.dir===undefined?G.H.ry:o.dir;if(lv>=3){shake(.22,a,-0+.7);push_(.6);if(typeof HSD!=='undefined'&&HSD.peak)HSD.peak(G.H.x,G.H.z,.35,o.el||'phys')}else shake(.1,a,.6)};
const PK={t:-9,p:0};
X.peak=(x,z,pw=.5,o={})=>{if(!G.H)return;pw=clamp01(pw);if(Math.abs(G.t-PK.t)<.08&&pw<=PK.p)return;const d=Math.hypot(x-G.H.x,z-G.H.z);if(d>20)return;PK.t=G.t;PK.p=pw;const f=1-.6*clamp01((d-4)/14),N=VFX.EN[o.el]||VFX.EN.phys;shake((.14+.5*pw)*f,o.dir,o.dir===undefined?0:1);if(pw>=.55)push_(pw*f);if(pw>=.5){HS.st=Math.max(HS.st,.03+.04*pw);VFX.shock(x,.5,z,1.6+pw*2,.4+.5*pw)}
 if(o.ring!==0){VFX.ring(x,z,{r:1.4+pw*2.6,c:o.el&&o.el!=='phys'?N.c:0xd8ccb8,glow:.5,life:.42});VFX.dust(x,z,{r:.7+pw*.9,n:5+pw*7})}VFX.light(x,1.6,z,N.l,3+pw*6,.2+.15*pw);if(typeof HSD!=='undefined'&&HSD.peak)HSD.peak(x,z,pw,o.el||'phys')};
/* ══ 치명타 숫자 ══ 열 개를 돌려씀. 같은 적의 것은 0.35초 안에 하나로 모으고, 몰리면 가까운 것끼리 비켜 섬 */
const NM=[],NC=['#f6ead2','#ffc08a','#c4e6ff','#ccd8ff','#cfe29a','#d6c8f2','#ffe6b0'];let nb=null;
/* 글자를 작은 그림판에 그림: 글을 바꿀 때마다 화면 짜임을 다시 셈하지 않게 */
const draw=(n,t,c)=>{const x=n.g||(n.g=n.b.getContext('2d'));x.clearRect(0,0,400,88);if(!n.f)n.f='700 60px '+getComputedStyle(document.body).fontFamily;x.font=n.f;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';x.lineWidth=9;x.strokeStyle='rgba(18,10,6,.9)';x.strokeText(t,200,66,380);x.fillStyle=c;x.fillText(t,200,66,380)};
function num(u,v,e,pw){if(OPT.num===0)return;if(!nb){nb=document.createElement('div');nb.setAttribute('aria-hidden','true');nb.style.cssText='position:absolute;inset:0;pointer-events:none;contain:strict';for(let i=0;i<(LOW?4:8);i++){const b=document.createElement('canvas');b.width=400;b.height=88;b.style.cssText='position:absolute;left:0;top:0;width:200px;height:44px;will-change:transform,opacity;visibility:hidden';nb.append(b);NM.push({b,t:9,u:0,v:0,x:0,y:0,z:0,r:0,ox:0,oy:0})}}if(nb.parentNode!==$('fly'))$('fly').append(nb);
 let n=NM.find(q=>q.t<.35&&q.u===u.u);if(n){n.v+=v;n.t=Math.min(n.t,.03)}else{n=NM[0];for(const q of NM)if(q.t>n.t)n=q;if(n.t<.25||nG>0)return;nG=LOW?.13:.05;n.v=v;n.t=0;n.u=u.u;n.r=rf(-5,5);n.ox=rf(-14,14);n.oy=0}
 n.x=u.x;n.z=u.z;n.y=(u.y||0)+Math.min(3.4,(TPL[u.k]&&TPL[u.k].c&&TPL[u.k].c.h||1.75)*(u.sc||1)*.95);draw(n,String(Math.round(n.v)).replace(/\B(?=(\d{3})+$)/g,','),NC[e]||NC[0]);n.z0=(22+Math.min(1,pw*1.4)*13)/30}
const S_={},vN=new T.Vector3();/* innerWidth 를 읽으면 그때마다 화면 짜임을 다시 셈하므로 적어 둠 */let VW=innerWidth,VH=innerHeight;addEventListener('resize',()=>{VW=innerWidth;VH=innerHeight});
let nA=0,nF=0,nG=0;/* 글자 자리를 바꾸는 값이 가장 비싸므로 손가락 화면에서는 두 장에 한 번, 다른 곳에서는 막 뜬 것이 없으면 두 장에 한 번 */
function numTick(dt){nA+=dt;nG-=dt;nF^=1;let fr=0;for(const n of NM)if(n.t<.12)fr=1;if(nF&&(LOW||!fr))return 0;dt=nA;nA=0;let k=0;for(const n of NM){if(n.t>8)continue;n.t+=dt;if(n.t>.85){n.t=9;n.on=0;n.b.style.visibility='hidden';continue}vN.set(n.x,n.y,n.z).project(cam);S_.x=(vN.x+1)/2*VW;S_.y=(1-vN.y)/2*VH;S_.b=vN.z>1;if(S_.b){n.on=0;n.b.style.visibility='hidden';n.t=9;continue}for(const q of NM)if(q!==n&&q.t<n.t&&q.t<.85&&Math.abs(q.sx-S_.x)<58&&Math.abs(q.sy-(S_.y+n.oy))<22)n.oy-=dt*150;n.sx=S_.x;n.sy=S_.y+n.oy;const t=n.t,sc_=t<.05?2.1-t*20:t<.11?1.1-.16*Math.sin((t-.05)/.06*3.14):1,up=Math.max(0,t-.3)*34;if(!n.on){n.on=1;n.b.style.visibility='visible'}{const o=t>.6?((1-(t-.6)/.25)*10|0)/10:1;if(o!==n.op)n.b.style.opacity=n.op=o}n.b.style.transform=`translate(${(n.sx+n.ox).toFixed(1)}px,${(n.sy-up).toFixed(1)}px) translate(-50%,-100%) rotate(${(n.r*(t<.1?1.6:1)).toFixed(1)}deg) scale(${(sc_*n.z0).toFixed(3)})`;k++}return k}
/* ══ 주인공 ══ 밀림·멈칫은 그리는 자리와 몸짓에만. 조작과 판정은 그대로 */
const HS={st:0,g:0,db:0,rx:0,rz:0,vx:0,vz:0,el:0,et:0,em:0};
/* 화면 가장자리: 맞은 쪽(x,y)만 붉어짐 v, 잠깐 빛깔이 빠짐 d, 낮은 체력의 맥박 b. 밝게 번쩍이는 것은 없음 */
const VG={x:0,y:0,v:0,d:0,b:0,ph:0,g:0,sv:0,w:new T.Vector4(),u:{value:null},q:{value:new T.Vector2()}};VG.u.value=VG.w;
{const M=GFX.fin,a='c=mix(c,vec3(.42,.02,.01)*(l+.25),hurt*smoothstep(.3,1.3,v));';if(M&&M.fragmentShader.includes(a)){M.uniforms.jv=VG.u;M.uniforms.jw=VG.q;M.uniforms.jz={value:noiseT};M.fragmentShader=M.fragmentShader.replace('uniform sampler2D n;','uniform sampler2D n;uniform vec4 jv;uniform vec2 jw;uniform sampler2D jz;').replace(a,`{float jl=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(jl)*vec3(.94,.97,1.02),jv.w);
/* 맞은 쪽: 그쪽 가장자리에서만 안으로 번짐 */float jd=dot(q,jv.xy),je=max(abs(q.x),abs(q.y)),jk=texture2D(jz,u*vec2(.9,.6)+.13).r;float ja=smoothstep(.40,1.05,jd+(jk-.5)*.35)*smoothstep(.58,1.0,je)*jv.z;c=mix(c,vec3(.58,.035,.018)*(jl*.9+.30),ja*.92);
/* 낮은 체력: 가장자리 그늘이 맥박에 맞춰 조여 옴 */float jb=smoothstep(.55,1.35,v+(jk-.5)*.5);c=mix(c,vec3(.50,.022,.014)*(jl*.8+.14+.20*jw.y),jb*(jw.x*.42+jw.y*.50));}`);M.needsUpdate=true;X.vg=1}}
X.got=(D,src,tot,o={})=>{if(!X.on)return;const H=G.H,S=G.S,k=clamp01(tot/S.mhp),a=src&&src.x!==undefined&&src!==H?Math.atan2(H.x-src.x,H.z-src.z):rf(0,TAU),e=EI[elOf(D,o)]||0;if(k<.004)return;const v=1.6+Math.min(1,k*4)*4.2;HS.vx=clamp(HS.vx+Math.sin(a)*v,-6,6);HS.vz=clamp(HS.vz+Math.cos(a)*v,-6,6);if(G.form&&H.fu){const j=jOf(H.fu);j.fl=Math.max(j.fl,.5+k);j.fe=e;j.vx+=Math.sin(a)*v;j.vz+=Math.cos(a)*v}
 if(e&&k>.015){HS.el=e;HS.et=Math.max(HS.et,.25+Math.min(.45,k*3))}
 /* 0.36초에 한 번만 새로 밝아짐(1초에 세 번 밑). 그사이에는 쪽만 바뀜 */const dx=-Math.sin(a),dz=-Math.cos(a),x=dx*CAMD.cs-dz*CAMD.sn,y=-(dx*CAMD.sn+dz*CAMD.cs)*.85,l=Math.hypot(x,y)||1,w=Math.min(.9,.26+k*3);if(VG.g<=0||w>VG.v+.25&&VG.g<.2){VG.x=x/l;VG.y=y/l;VG.v=Math.max(VG.v,w);VG.g=.36}
 if(k>.12&&VG.dg<=0){VG.d=Math.min(.75,.3+k*1.4);VG.dg=1}
 /* 겨우 살아남음 */const was=(H.hp+tot)/S.mhp,nw=H.hp/S.mhp;if(H.hp>0&&nw<.2&&was>.32&&VG.sv<=0){VG.sv=14;VG.d=.85;VG.dg=1.2;VG.ph=0;push_(.9)}
 if(k>.03)shake(.1+Math.min(.42,k*1.5),a,1)};
/* 막음: 방패 앞에서 쇳불이 부챗살로, 뒤로 한 발 밀림 */
const SD={t:-9};
X.block=src=>{const H=G.H;if(!H)return;const b=src&&src.x!==undefined?(src.vx!==undefined&&!src.M?Math.atan2(-src.vx,-src.vz):Math.atan2(src.x-H.x,src.z-H.z)):H.ry,sx=Math.sin(b),sz=Math.cos(b),x=H.x+sx*.46,z=H.z+sz*.46,y=hgt(H.x,H.z)+1.15;HS.vx-=sx*3.2;HS.vz-=sz*3.2;if(G.t-SD.t<.07)return;SD.t=G.t;VFX.sparks(x,y,z,{a:b,n:15,wd:1.25,v:9,up:.75,c:0xffc070,life:.42,w:.02});VFX.glow(x,y,z,{s:.6,c:0xffdca8,life:.07,al:.8});VFX.air(x,y,z,{s:.8,c:0xe8dcc8,al:.34,life:.17});VFX.smoke(H.x,hgt(H.x,H.z)+.12,H.z,{n:2,a:b+Math.PI,wd:.3,v:1.8,s:.5,c:VFX.dustC(),al:.36,up:.2,life:.55});shake(.13,b+Math.PI,1)};
/* 빗나감: 바람 가른 자국이 비껴 지나감. ev 는 몸을 틀어 피한 것 */
X.miss=(src,ev)=>{const H=G.H;if(!H||G.t-SD.m<.12)return;SD.m=G.t;const b=src&&src.x!==undefined?Math.atan2(H.x-src.x,H.z-src.z):H.ry,d=R1()<.5?1:-1,c=Math.cos(b),s=Math.sin(b),x=H.x+c*.42*d,z=H.z-s*.42*d,y=hgt(H.x,H.z)+rf(1.1,1.5);VFX.line(x-s*.8,y+.25,z-c*.8,x+s*.85,y-.3,z+c*.85,{w:.05,c:0xd8d4cc,life:.16,al:.55});VFX.smoke(x,y,z,{n:1,a:b,wd:.2,v:2.4,s:.34,c:0xb8b0a4,al:.24,life:.35});if(ev){HS.vx-=c*3*d;HS.vz+=s*3*d;VFX.dust(H.x,H.z,{r:.35,n:3})}};
function heroTick_(dt){const H=G.H;if(HS.g>0)HS.g-=dt;if(VG.g>0)VG.g-=dt;VG.dg=Math.max(0,(VG.dg||0)-dt);if(VG.sv>0)VG.sv-=dt;for(let n=dt>.02?2:1,q=Math.min(.05,dt)/n;n--;){HS.vx+=(-300*HS.rx-23*HS.vx)*q;HS.vz+=(-300*HS.rz-23*HS.vz)*q;HS.rx+=HS.vx*q;HS.rz+=HS.vz*q}
 VG.v*=Math.exp(-dt*(VG.g>.24?1.5:6.5));if(VG.v<.004)VG.v=0;VG.d*=Math.exp(-dt*(VG.sv>13.4?2:6));if(VG.d<.004)VG.d=0;
 let lo=H&&!H.dead&&G.S?clamp01(1-H.hp/G.S.mhp/.32):0;if(lo>0)lo=Math.min(1,lo*4,.5+lo*.55);VG.lo=(VG.lo||0)+(lo-(VG.lo||0))*Math.min(1,dt*4);/* 쿵쿵, 쉼. 1.05~1.3초에 한 번 */VG.ph=(VG.ph+dt/(1.3-.25*lo))%1;const p=VG.ph,be=RM.matches?.35:Math.exp(-(((p-.08)/.05)**2))+.62*Math.exp(-(((p-.27)/.065)**2));const q=RM.matches?.5:1;VG.w.set(VG.x,VG.y,VG.v*q,VG.d*q);VG.q.value.set(VG.lo,VG.lo*be);
 /* 몸에 남는 속성 */if(HS.et>0&&H&&!H.dead){HS.et-=dt;if((HS.em-=dt)<=0){HS.em=.07;const E_=cam.matrixWorld.elements,x=H.x+HS.rx+rf(-.2,.2)+E_[8]*.5,z=H.z+HS.rz+rf(-.2,.2)+E_[10]*.5,y=hgt(H.x,H.z)+rf(.3,1.2)+E_[9]*.5,V=VFX,e=HS.el;if(e===1){V.fire(x,y,z,{n:2,r:.15,s:rf(.4,.62),life:.42,up:.8});V.sparks(x,y,z,{n:1,v:2,c:0xffa040,life:.4})}else if(e===2){V.smoke(x,y,z,{n:2,r:.2,s:.55,c:0xc8dcea,al:.5,up:-.4,life:.7});V.motes(x,y,z,{n:1,up:-.6,c:0xd4eeff,w:.014,life:.6})}else if(e===3){const b=rf(0,TAU);V.bolt(x,y,z,H.x+Math.sin(b)*.35,y+rf(-.6,.5),H.z+Math.cos(b)*.35,{w:.04,jag:.18,br:1,life:.1})}else if(e===4)V.drops(x,y,z,{n:1,v:.5,up:.2,c:0x6f9a1c,w:.024}),V.smoke(x,y,z,{n:.6,s:.34,c:0x6f9438,al:.34,up:.3,life:.6});else V.wisp(x,y-.2,z,{n:1,s:.4,c:e===6?0xffd890:0x9a86d8,up:1,life:.45})}}}
{const f=drawHero;drawHero=function(dt,sp){f(dt,sp);const o=G.H&&G.H.o;if(o&&(HS.rx||HS.rz)){o.g.position.x+=HS.rx;o.g.position.z+=HS.rz}}}
/* 다른 파일이 모두 덧입힌 뒤에 맨 바깥에서 감쌈 */
let ini=0;function init(){ini=1;if(OPT.shk===undefined)OPT.shk=1;if(OPT.num===undefined)OPT.num=1;const f=anim;anim=function(o,sp,t,dt){if(G.H&&o===G.H.o&&dt>0&&!o.dead){if(HS.st>0){HS.st-=dt;HS.db+=dt*.92;dt*=.08;HS.cr=-.7}else if(HS.db>0||HS.cr<0){/* 멈춘 만큼 따라잡되 서서히 빨라짐: 갑자기 두 배로 풀면 손에 든 것이 튐 */HS.cr=Math.min(.6,(HS.cr||0)+dt*16);const e=HS.cr<0?HS.cr*dt:Math.min(HS.db,dt*HS.cr);HS.db-=e;dt+=e}}return f(o,sp,t,dt)}}
/* ══ 바탕에 잇기 ══ */
{const f=hurt;hurt=function(u,D,src,o={}){const was=u.dead,h0=u.hp,sl=G.slow||0,hero=u===G.H;X.o_=o;const r=f(u,D,src,o);
 /* 치명타 때 놀이 시간까지 늦추던 것을 거둠(우두머리를 쓰러뜨릴 때의 긴 것은 그대로) */if(G.slow>sl&&G.slow<.2)G.slow=sl;
 const mu=VFX.mu;VFX.mu=0;try{if(hero){if(r>0&&!o.quiet)X.got(D,src,r,o)}else if(r>0){const died=!was&&u.dead;if(!o.quiet||died){const me=src===G.H,dir=src&&src!==u&&src.x!==undefined?Math.atan2(u.x-src.x,u.z-src.z):undefined,el=elOf(D,o),cr=D.cr&&me?1:0,P={dir,el,crit:cr,me:me?1:0,melee:o.melee,power:r/(u.mhp||1),tot:r};if(!o.quiet)X.hit(u,P);if(died&&!u.pet){P.over=Math.max(0,r-h0)/(u.mhp||1);P.wk=el==='phys'?jWk(src,D,o):'spell';X.kill(u,P)}}}}catch(e){fxErr(e)}finally{VFX.mu=mu}return r}}
/* 독·피 흘림으로 죽을 때는 hurt 를 거치지 않으므로 여기서 이음 */
{const f=dots;dots=function(u,dt){const was=u.dead,p=u.po;f(u,dt);if(!was&&u.dead&&!u.pet){const el=p?'pois':'phys';X.kill(u,{el,over:0,me:1});if(typeof HSD!=='undefined'&&HSD.kill)HSD.kill({u,el,weapon:'spell',material:jMat(u),over:0,x:u.x,z:u.z})}}}
function tick(dt){if(!ini)init();if(!G.H||!G.m)return;const t=performance.now();for(let i=DL.length;i--;)if(!deadTick(DL[i],dt))DL.splice(i,1);killTick(dt);numTick(dt);heroTick_(dt);X.ms+=(performance.now()-t-X.ms)*.05}
{const f=fxTick;fxTick=function(dt){f(dt);try{tick(dt)}catch(e){fxErr(e)}}}
/* 지역을 옮기면 비움 */
{const f=enter;enter=async function(...a){DL.length=0;KS.f=KS.n=KS.top=0;HS.st=HS.db=HS.rx=HS.rz=HS.vx=HS.vz=HS.et=0;VG.v=VG.d=0;C.T=C.P=C.ft=0;return f(...a)}}
KS.cut=0;X.stat=()=>({dl:DL.length,pile:PL.n,num:NM.filter(n=>n.t<1).length,T:+C.T.toFixed(3),ft:+C.ft.toFixed(2),ks:KS.n,ms:+X.ms.toFixed(3)});X._={C,HS,VG,KS,DL,PL};
return X})();
