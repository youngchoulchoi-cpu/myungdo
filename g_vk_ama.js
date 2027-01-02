'use strict';
/* ══ 여궁사 기술의 모습 ══ 피해·범위·때는 건드리지 않음.
   화살과 창은 기술마다 모형이 다름: 넋살, 기름 먹인 불화살, 서리살, 유엽전, 신기전, 얼음 창, 매깃살, 편전, 대신기전, 얼음 송이 / 독창, 벼락창, 호리병창, 당파.
   날아가는 자국과 찌른 자국은 통 하나(살빛)에 담아 그리기 한 번. 재질은 화살 하나·살빛 하나뿐.
   모형은 misP 통에서 꺼내 쓰고 killMis 가 감추면 저절로 돌아옴. 흔들림과 멈칫은 JUI 가 맡음 */
{const X=VFX,S_=Math.sin,C_=Math.cos,R_=Math.random,LOW=Q<1||matchMedia("(pointer:coarse)").matches,U=X.iceM.uniforms,few=n=>Math.max(1,Math.round(n*(LOW||Q<1?.65:1)));
/* 때리는 맛: 놓을 때 JC, 가장 센 순간 PK */
const JO={dir:0,el:'phys',ring:1},JC=(n,el='phys')=>{JO.dir=G.H.ry;JO.el=el;JO.ring=1;JUI.cast(n,JO)},PK=(x,z,p,el='phys',ring=1,a=G.H.ry)=>{JO.dir=a;JO.el=el;JO.ring=ring;JUI.peak(x,z,p,JO)};
/* 활 쥔 손, 창 쥔 손의 참 자리. f·y 는 팔을 뻗은 자세(.55, 1.32)에서 얼마나 벗어나나 */
const ixHand=(f=.55,y=1.32,lo=.3)=>{const H=G.H,o=H.o,s=o&&o.slot,x=H.x+S_(H.ry)*f,z=H.z+C_(H.ry)*f;if(!s||f<0)return[x,y,z];const e=s.matrixWorld.elements,d=f-.55;
 if(!(Math.abs(e[12]-H.x)<1.3&&Math.abs(e[14]-H.z)<1.3&&e[13]>lo&&e[13]<2.8))return[x,y,z];return[e[12]+S_(H.ry)*d,e[13]+(y>1.5?.1:y-1.32),e[14]+C_(H.ry)*d]};
const HD=`
#define pow(a,b) pow(max(a,0.),b)
uniform float t,bl;uniform sampler2D n;`,LIT=`uniform vec3 L;uniform vec4 lp[2];uniform vec3 lc[2];vec3 lit(vec3 w){vec3 c=L;for(int i=0;i<2;i++){vec3 d=lp[i].xyz-w;c+=lc[i]*lp[i].w/(1.+dot(d,d)*.3);}return c;}`;
/* ── 살빛: 날아간 자국과 찌른 자국 ──
   i0 머리,때 | i1 꼬리,목숨 | i2 너비,종류+움직임*16,씨,진하기 | i3 색,길이(무늬)
   종류 0 쇠 1 불 2 서리 3 번개 4 독 5 넋 6 비단 · 움직임 0 제자리에서 스러짐 1 찌르며 뻗음 2 매 장면 고쳐 씀 */
const SLV=`attribute vec4 i0,i1,i2,i3;varying vec2 u;varying vec4 c,q;varying vec3 lt;varying float kd;${HD}${LIT}
void main(){float a=t-i0.w,k=a/i1.w;kd=mod(i2.y,16.);float md=floor(i2.y/16.);if(k<0.||k>=1.||(bl>.5&&(kd==4.||kd==6.))){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 H=i0.xyz,E=i1.xyz,D=H-E;if(md>.5&&md<1.5){float h=min(1.,k/.26);h=1.-(1.-h)*(1.-h);H=E+D*h;E+=D*.62*smoothstep(.22,1.,k);}else if(md>2.5){/* 뿌리는 두고 혀끝만 뻗음. 뿌리가 가장 뜨거움 */float h=min(1.,k/.34);h=1.-(1.-h)*(1.-h);vec3 B=E;E=B+D*h;H=B+D*.10*k;}D=H-E;float l=length(D);vec3 d=D/max(l,.001),p=E+D*position.y;
 if(md>3.5){/* 몸을 감도는 자락. H 가운데, E 처음 각·높이·도는 각, i3.w 반지름. 5 는 매 장면 고쳐 쓰는 것 */float g=md>4.5?1.:1.-pow(1.-min(1.,k*2.1),2.),Y=position.y*g;vec3 P[2];for(int i=0;i<2;i++){float y=Y+float(i)*.02,an=i1.x+y*i1.z,rr=i3.w*(1.-.55*y)*(1.+.13*sin(y*8.+t*2.6+i2.z*9.));P[i]=i0.xyz+vec3(sin(an)*rr,i1.y*(1.-y)+.10*sin(y*11.+t*3.4),cos(an)*rr);}p=P[0];d=normalize(P[1]-P[0]);l=i3.w*abs(i1.z);}
 vec3 sv=normalize(cross(d,cameraPosition-p)+1e-5);if(md>3.5)sv=normalize(sv+vec3(0.,.9*sin(position.y*7.+i2.z*20.+t*2.),0.));float w=max(i2.x,length(cameraPosition-p)*.0016);p+=sv*position.x*w;u=position.xy;c=vec4(i3.rgb,i2.w);q=vec4(md>1.5&&md<2.5||md>4.5?0.:k,i2.z,l/w,md>2.5?1.:0.);lt=lit(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
SLF=`varying vec2 u;varying vec4 c,q;varying vec3 lt;varying float kd;${HD}
vec3 bb(float h){return vec3(pow(smoothstep(.02,.52,h),1.5),pow(smoothstep(.10,1.08,h),1.35)*.90,pow(smoothstep(.55,1.5,h),1.8)*.72);}
vec3 rmp(float h,vec3 c){vec3 m=mix(c*c,c,.55);return m*smoothstep(0.,.55,h)*.62+c*smoothstep(.25,.85,h)*.5+vec3(.95)*pow(smoothstep(.55,1.3,h),1.5)*.75;}
void main(){float y=u.y,x=u.x,k=q.x,sd=q.y,S=y*q.z,fd=(1.-k)*(1.-k*.4);vec3 e=vec3(0.),b=vec3(0.);float A=0.;
 if(kd<.5){float w=y<.80?pow(y/.80,.75)*.92+.03:sqrt(max(0.,(1.-y)/.20))*.95;float r=abs(x)/max(w,.02);float s=texture2D(n,vec2(S*.040-k*.15+sd,x*1.05+sd)).g,s2=texture2D(n,vec2(S*.085+sd,x*2.6+sd)).r;float br=smoothstep(.30,.72,s*.6+s2*.5);
  float g=pow(1.-r,.8)*(.06+1.3*br)*smoothstep(0.,.30,y);float ed=smoothstep(.16,.02,abs(r-.86))*smoothstep(.45,.9,y)*(.3+s2),co=smoothstep(.20,.02,abs(x)+(s2-.5)*.12)*smoothstep(.30,.92,y)*smoothstep(1.,.97,y);
  e=c.rgb*(g*.68+ed*.40+co*.68)*fd*mix(.78,.52,smoothstep(.35,.95,lt.g));A=clamp(g*.42+co*.3,0.,.7)*fd;}
 else if(kd<1.5){float n1=texture2D(n,vec2(S*.055+t*1.5+sd,x*.35+sd)).r,n2=texture2D(n,vec2(S*.12+t*2.6+sd,x*.8)).g;float w=(.22+.78*smoothstep(0.,.75,y))*sqrt(smoothstep(1.,.86,y));w=mix(w,(.10+.55*pow(y,.6))*(.55+.9*n2),q.w);float r=abs(x+(n1-.5)*mix(1.1,2.6,q.w)*(1.-y))/max(w,.02);float g=max(0.,1.-r);float h=g*(.45+1.25*n2)*(.30+1.15*y)+pow(g,3.)*y*.5-(1.-y)*.95*(1.-n1);h=max(0.,h)*(1.-k);e=bb(h*1.55)*smoothstep(0.,.14,h);A=smoothstep(.01,.25,h)*.55;b=vec3(.06,.045,.04)*lt;}
 else if(kd<2.5){float n1=texture2D(n,vec2(S*.06+t*.9+sd,x*.5+sd)).r,n2=texture2D(n,vec2(S*.035+t*.35+sd,x*1.7+sd)).g;float w=(.30+.70*smoothstep(0.,.7,y))*sqrt(smoothstep(1.,.90,y));float r=abs(x+(n1-.5)*.6*(1.-y))/max(w,.02),g=max(0.,1.-r);float mi=pow(g,.8)*smoothstep(.22,.75,n1)*smoothstep(0.,.45,y),ne=smoothstep(.54,.70,n2)*g*smoothstep(.1,.6,y);b=mix(vec3(.56,.68,.78),vec3(.94,.98,1.),ne)*min(lt*1.25+.08,vec3(1.1));A=clamp(mi*.55+ne*.55,0.,.85)*fd;e=c.rgb*(ne*.45+pow(g,5.)*y*.6)*fd;}
 else if(kd<3.5){float j=floor(t*26.+sd*9.),ha=0.,co=0.,en=sqrt(max(0.,sin(3.1416*min(y,.985)))),al=smoothstep(0.,.25,y)*smoothstep(1.,.95,y);for(int i=0;i<4;i++){float f=float(i);float o=(texture2D(n,vec2(S*(f<.5?.026:.050)+j*.37+f*.31,sd+f*.17)).r-.5)*(f<.5?1.9:2.5)*en+(texture2D(n,vec2(S*.075+j*.61+f*.2,sd+f*.4)).r-.5)*.5*en,d=abs(x-o);float on=f<.5?1.:step(.34,fract(sin(j*12.9+f*7.7+sd*40.)*437.5))*.7;co+=smoothstep(f<.5?.075:.045,.01,d)*on;ha+=(exp(-d*d*(f<.5?40.:70.))*.34+exp(-d*5.)*.075)*on;}ha*=smoothstep(1.,.7,abs(x));e=(c.rgb*ha+mix(c.rgb,vec3(1.),.85)*min(co,1.2)*1.3)*al*(1.-k*k);}
 else if(kd<4.5){float n1=texture2D(n,vec2(S*.05+t*.8+sd,x*.45+sd)).r,n2=texture2D(n,vec2(S*.12+t*1.2+sd,x+sd)).g;float w=.35+.65*smoothstep(0.,.6,y);w*=sqrt(smoothstep(1.,.88,y));float g=max(0.,1.-abs(x+(n1-.5)*.9*(1.-y))/max(w,.02));float m=pow(g,.7)*smoothstep(.20,.62,n1*.6+n2*.5)*smoothstep(0.,.5,y);b=c.rgb*(.18+1.35*n2*g)*lt*1.3;A=m*.9*fd;}
 else if(kd<5.5){float g=0.;for(int i=0;i<4;i++){float f=float(i);float o=(texture2D(n,vec2(S*.022+t*.42+f*.23+sd,sd+f*.41)).r-.5)*2.6*(1.-y*.92);float d=abs(x-o);g+=exp(-d/(.045+.11*(1.-y)))*(1.-f*.18);}g*=smoothstep(0.,.55,y)*smoothstep(1.,.95,y)*smoothstep(1.,.75,abs(x));g*=.5+.8*texture2D(n,vec2(S*.05+t*.7,x*.5+sd)).g;g+=exp(-abs(x)*7.)*smoothstep(.5,1.,y)*smoothstep(1.,.97,y)*.8;e=rmp(g*.85*fd,c.rgb);A=min(1.,g)*.14*fd;}
 else{/* 비단 자락: 결을 따라 주름이 흐르고 속이 비침 */float f=texture2D(n,vec2(y*.9+sd-t*.05,x*.10+sd)).r,f2=texture2D(n,vec2(y*.35+sd,x*.42+f*.25+sd-t*.07)).g,tp=smoothstep(0.,.16,y)*smoothstep(1.,.80,y),r=abs(x)/max(.25+.75*tp,.05);b=c.rgb*(.16+1.15*smoothstep(.28,.72,f2))*min(lt*1.15+.10,vec3(.95));A=smoothstep(1.,.90,r)*tp*(.42+.5*smoothstep(.3,.7,f2))*(1.-smoothstep(.5,1.,k));e=c.rgb*(smoothstep(.10,.0,abs(r-.90))*.16+.04)*A;}
 e*=c.a;A=min(1.,A*c.a);if(bl>.5){gl_FragColor=vec4(e*.5,0.);return;}if(A+e.r+e.g+e.b<.008)discard;gl_FragColor=vec4(b*A+e,A);}`;
const SL=(()=>{const N=LOW?96:128,g=new T.InstancedBufferGeometry();{const P=[],I=[],M=LOW?20:30;for(let i=0;i<=M;i++){P.push(-1,i/M,0,1,i/M,0);if(i<M)I.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)}const a=new Float32Array(N*16),b=new T.InstancedInterleavedBuffer(a,16,1).setUsage(T.DynamicDrawUsage);for(let i=0;i<4;i++)g.setAttribute('i'+i,new T.InterleavedBufferAttribute(b,4,i*4));for(let i=0;i<N;i++){a[i*16+3]=-99;a[i*16+7]=.001}g.instanceCount=N;
 const m=new T.Mesh(g,new T.ShaderMaterial({...PREM,uniforms:U,vertexShader:SLV,fragmentShader:SLF}));m.frustumCulled=false;m.renderOrder=8;m.visible=false;m.layers.enable(1);sc.add(m);const p={nm:'살빛',a,b,N,S:16,i:0,end:0,lo:N,hi:-1,tk:N*.5,m,n:0};const o=X.pools.findIndex(q=>q.nm==='살빛');if(o>=0){sc.remove(X.pools[o].m);X.pools[o]=p}else X.pools.push(p);return p})();
const _c=new T.Color(),seg=(i,kd,md,hx,hy,hz,tx,ty,tz,life,w,c,al,sd,d)=>{const t0=FT.value+d,a=SL.a,o=i*16;if(i<SL.lo)SL.lo=i;if(i>SL.hi)SL.hi=i;if(t0+life>SL.end)SL.end=t0+life;a[o]=hx;a[o+1]=hy;a[o+2]=hz;a[o+3]=t0;a[o+4]=tx;a[o+5]=ty;a[o+6]=tz;a[o+7]=life;a[o+8]=w;a[o+9]=kd+md*16;a[o+10]=sd;a[o+11]=al;_c.set(c);a[o+12]=_c.r;a[o+13]=_c.g;a[o+14]=_c.b;a[o+15]=0},
 nx=()=>{const i=SL.i;SL.i=(i+1)%SL.N;SL.n++;return i};
/* 감도는 자락 한 가닥 */const sash=(x,y,z,r,h,a0,tn,o={})=>{const i=o.i===undefined?nx():o.i;seg(i,o.kd?ST[o.kd]:6,o.i===undefined?4:5,x,y,z,a0,h,tn,o.life||1,o.w||.16,o.c||0xffffff,o.al||1,o.sd===undefined?R_():o.sd,o.d||0);SL.a[i*16+15]=r};
const ST={steel:0,fire:1,cold:2,ltn:3,pois:4,soul:5,silk:6};
/* 두 점 사이에 남는 자국 */
const mark=(kd,x,y,z,X_,Y,Z,o={})=>seg(nx(),ST[kd],0,X_,Y,Z,x,y,z,o.life||.3,o.w||.3,o.c||0xffffff,o.al||1,R_(),o.d||0);
/* 찌름: (x,y,z) 에서 a 쪽으로 len 만큼 뻗었다가 끝으로 스러짐 */
const thrust=(kd,x,y,z,a,len,o={})=>seg(nx(),ST[kd],o.st?3:1,x+S_(a)*len,Math.max(.06,y+(o.up||0)*len),z+C_(a)*len,x,y,z,o.life||.3,o.w||.4,o.c||0xffffff,o.al||1,R_(),o.d||0);
/* 날아가는 것에 붙은 꼬리. 매 장면 같은 자리를 고쳐 씀 */
const tail=(m,kd,len,w,c,al=1,sl=0)=>{const ky=sl?'sB':'sA',kn=sl?'nB':'nA';if(m[ky]===undefined||SL.n-m[kn]>=SL.N){m[ky]=nx();m[kn]=SL.n;m.sd_=R_()}const sp=Math.hypot(m.vx,m.vz)||1,q=Math.min(len,m.t*sp+.5),f=.45,ux=m.vx/sp,uz=m.vz/sp;seg(m[ky],ST[kd],2,m.x+ux*f,m.y,m.z+uz*f,m.x-ux*q,m.y,m.z-uz*q,.08,w,c,al,m.sd_+sl*.37,0)};
/* 지나온 거리마다 1 을 돌려줌 */
const every=(m,g)=>{const d=Math.hypot(m.x-(m.ex===undefined?m.ex=m.x:m.ex),m.z-(m.ez===undefined?m.ez=m.z:m.ez));if(d<g*(LOW?1.4:1))return 0;m.ex=m.x;m.ez=m.z;return 1};
/* ── 화살과 창의 모형 ── 재질 하나, 모형 하나가 그리기 한 번. 앞이 +z */
const ARM=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`attribute vec4 cl;varying vec3 N,V,lt,P;varying vec4 c;${HD}${LIT}
void main(){vec4 w=modelMatrix*vec4(position,1.);N=mat3(modelMatrix)*normal;V=cameraPosition-w.xyz;P=position;lt=lit(w.xyz);c=cl;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`varying vec3 N,V,lt,P;varying vec4 c;${HD}
void main(){vec3 v=normalize(V),m=normalize(N);if(dot(m,v)<0.)m=-m;float g=max(0.,c.a),mt=max(0.,-c.a);float f=.7+.45*texture2D(n,vec2(P.z*.35+P.x*2.,P.y*2.+.3)).g;vec3 em=c.rgb*g*(.85+.3*sin(t*31.+P.z*9.));if(bl>.5){gl_FragColor=vec4(em*.55,1.);return;}
 float df=max(0.,dot(m,normalize(vec3(-.45,.85,.25))));vec3 h=normalize(v+normalize(vec3(-.45,.85,.25)));float sp=pow(max(0.,dot(m,h)),22.)*mt*1.3+pow(1.-max(0.,dot(m,v)),3.)*.22*mt;vec3 o=c.rgb*f*(.42+.85*df)*(lt*1.15+.13)+vec3(1.,.98,.94)*sp*(lt+.25);gl_FragColor=vec4(o*(1.-min(.7,g*.6))+em,1.);}`});
/* 모형 짓기: 점·법선·색(넷째 값은 +빛남, -쇠) */
const MB=()=>{const P=[],N=[],C=[],v=(x,y,z,a,b,c,q)=>{P.push(x,y,z);N.push(a,b,c);C.push(q[0],q[1],q[2],q[3])},co=(c,g=0)=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255,g].map((e,i)=>i<3?Math.pow(e,1.6):e);
 const o={tube(z0,r0,z1,r1,c,g,n=6,x=0,y=0,fl=1){const q=co(c,g);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=[[C_(a),S_(a)*fl],[C_(b),S_(b)*fl]],T_=[[0,z0,r0],[1,z0,r0],[1,z1,r1],[0,z0,r0],[1,z1,r1],[0,z1,r1]];for(const[j,z,r]of T_)v(x+p[j][0]*r,y+p[j][1]*r,z,p[j][0],p[j][1]/fl,(r0-r1)/Math.max(.05,Math.abs(z1-z0)),q)}return o},
 /* 마름모 날: 등이 서고 양날 */blade(z0,z1,w,h,c,g,x=0,rt=0,bk=.28){const q=co(c,g),zm=z0+(z1-z0)*bk,cr=C_(rt),sr=S_(rt),f=(a,b,z)=>[x+a*cr-b*sr,a*sr+b*cr,z],A=[f(0,0,z0),f(w,0,zm),f(0,h,zm),f(-w,0,zm),f(0,-h,zm),f(0,0,z1)],F=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]];for(const t of F){const[a,b,d]=t.map(i=>A[i]),e=b.map((k,i)=>k-a[i]),h_=d.map((k,i)=>k-a[i]);let nx_=e[1]*h_[2]-e[2]*h_[1],ny=e[2]*h_[0]-e[0]*h_[2],nz=e[0]*h_[1]-e[1]*h_[0];const l=Math.hypot(nx_,ny,nz)||1;for(const p of[a,b,d])v(...p,nx_/l,ny/l,nz/l,q)}return o},
 /* 깃 셋 */vane(z0,z1,h,c,c2,g=0,k=3){const n=5;for(let i=0;i<k;i++){const a=i/k*TAU+.5,X0=C_(a),Y0=S_(a);for(let j=0;j<n;j++){const u=j/n,w=(j+1)/n,H=e=>h*Math.pow(S_(3.1416*Math.min(1,.12+e*.80)),.7),q=co(j%2?c:c2,g),A=[X0*.02,Y0*.02,z0+(z1-z0)*u],B=[X0*.02,Y0*.02,z0+(z1-z0)*w],D=[X0*H(w),Y0*H(w),z0+(z1-z0)*w-h*.5],E=[X0*H(u),Y0*H(u),z0+(z1-z0)*u-h*.5];for(const p of[A,B,D,A,D,E])v(...p,-Y0,X0,0,q)}}return o},
 /* 천·술: 뒤로 나부끼는 가닥 */tuft(z,r,len,c,n=7,g=0){for(let i=0;i<n;i++){const a=i/n*TAU,w=.05,q=co(c,g),dx=C_(a),dy=S_(a),z1=z-len*(.75+.35*(i%3)/2);for(const p of[[dx*r-dy*w,dy*r+dx*w,z],[dx*r+dy*w,dy*r-dx*w,z],[dx*r*2.4,dy*r*2.4,z1]])v(...p,dx,dy,.3,q)}return o},
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('cl',new T.Float32BufferAttribute(C,4));return g}};return o};
const BAM=0xc49a5c,IRON=0xb8bec8,DKI=0x6a6e76,ASH=0x8a6844;
/* 얼음 모형은 결정 여럿을 하나로 합쳐 통의 얼음 재질을 씀 */
const iceG=L=>{const A=[];for(const[z,l,w,tx,ty,ox,oy]of L){const q=new T.Object3D();q.rotation.set(1.571+(tx||0),0,ty||0);q.scale.set(w,l,w);q.position.set(ox||0,oy||0,z);A.push(q)}return cryMerge(A)};
const shaft=(b,z0,z1,r=.026,c=BAM)=>{b.tube(z0,r,z1,r,c,0,6);for(let i=1;i<4;i++)b.tube(z0+(z1-z0)*i/4-.012,r*1.35,z0+(z1-z0)*i/4+.012,r*1.35,0x6e5028,0,6);return b};
const KIND={
 /* 보통 화살 */b:()=>shaft(MB(),-.75,.62).blade(.58,.95,.075,.026,IRON,-1).vane(-.72,-.34,.12,0xe6dcc4,0x6b5238).geo(),
 /* 보통 창: 물푸레 자루, 버들잎 날, 말총 */j:()=>MB().tube(-1.05,.034,.72,.038,ASH,0,7).tube(-1.12,.05,-1.02,.04,DKI,-1,7).tube(.58,.06,.74,.05,DKI,-1,7).blade(.70,1.38,.115,.036,IRON,-1).tuft(.60,.07,.36,0x3a3434,8).geo(),
 0:()=>MB().tube(-.72,.014,.6,.022,0xb4dce4,.9,5).blade(.5,1.05,.10,.03,0xdcf2f4,1.2).vane(-.74,-.30,.14,0xa4ccd0,0xd4ecec,.4).geo(),
 1:()=>shaft(MB(),-.78,.66).blade(.82,1.12,.075,.028,DKI,-1).tube(.42,.05,.54,.115,0x2a1710,0,7).tube(.54,.115,.72,.12,0xff7a20,1.3,7).tube(.72,.12,.86,.04,0xffb050,1.6,7).vane(-.76,-.36,.12,0xc08a50,0x4a3424).geo(),
 2:()=>shaft(MB(),-.76,.6,.026,0xb8ccd8).blade(.46,1.18,.13,.06,0xcdeaff,.55).blade(.40,.86,.07,.05,0xa8d4f0,.5,.07,.9).blade(.36,.80,.07,.05,0xa8d4f0,.5,-.07,-.7).vane(-.74,-.32,.13,0xeaf4fa,0xa0bccc,.05).geo(),
 3:()=>shaft(MB(),-.8,.64).blade(.58,1.02,.095,.028,IRON,-1).vane(-.78,-.34,.15,0xf0e8d6,0xc4ae8a).geo(),
 /* 신기전: 살대에 약통을 묶음 */4:()=>shaft(MB(),-1.1,.75,.028).blade(.72,1.06,.085,.03,IRON,-1).tube(-.02,.10,.52,.10,0xa8825a,0,8,.09,.02).tube(.08,.108,.14,.108,0x3a2a1c,0,8,.09,.02).tube(.38,.108,.44,.108,0x3a2a1c,0,8,.09,.02).tube(.52,.10,.62,.03,0x6a4a30,0,8,.09,.02).tube(-.10,.05,-.02,.085,0xffa040,1.9,8,.09,.02).vane(-1.06,-.66,.13,0xd8c8a8,0x5a4430).geo(),
 6:()=>shaft(MB(),-.86,.66,.026,0x9a8058).blade(.6,1.08,.07,.03,0xd8f0e0,.25).vane(-.86,-.30,.17,0xd4dcd8,0x98a4a0).tuft(-.1,.03,.34,0xa8d4d0,4,.3).geo(),
 /* 편전(애깃살): 짧고 굵은 쇠 */7:()=>MB().tube(-.34,.020,.2,.026,0x7a5a34,0,6).blade(.16,.66,.070,.040,0xd4dae4,-1).vane(-.34,-.08,.08,0x3a2e26,0x8a6a44).geo(),
 /* 대신기전 */8:()=>shaft(MB(),-1.7,1.0,.042).blade(.95,1.55,.16,.05,IRON,-1).tube(-.15,.20,.72,.20,0x9a7248,0,10).tube(-.02,.212,.07,.212,0x2e2018,0,10).tube(.30,.212,.37,.212,0x2e2018,0,10).tube(.60,.212,.67,.212,0x2e2018,0,10).tube(.72,.20,.96,.05,0x5a3c24,0,10).tube(-.30,.10,-.15,.18,0xffa040,2,10).vane(-1.66,-.95,.24,0xd8c8a8,0x4a3628).geo(),
 /* 독창: 삼베에 먹인 독이 흘러내림 */22:()=>MB().tube(-1.05,.034,.72,.038,0x5e5a34,0,7).tube(.12,.07,.62,.085,0x4a6a20,.12,7).tube(.5,.06,.74,.05,DKI,-1,7).blade(.68,1.42,.135,.042,0x8a9a58,-.6).tuft(.5,.07,.5,0x5a7a24,8,.1).tuft(.2,.07,.4,0x46621c,6,.05).geo(),
 24:()=>MB().tube(-1.05,.032,.72,.036,0x5a5c6a,0,7).tube(.56,.06,.74,.05,0xa8c4ff,1.1,7).blade(.68,1.62,.13,.045,0xd8e6ff,1.5).tuft(.58,.07,.4,0x8fb0ff,7,.8).geo(),
 /* 역병창: 호리병 둘을 매닮 */26:()=>MB().tube(-1.15,.036,.72,.04,0x4e4630,0,7).blade(.70,1.42,.13,.045,0x7c8450,-.5).tube(.02,.02,.14,.15,0x8a7a3a,0,9,.15,-.02).tube(.14,.15,.30,.15,0x8a7a3a,0,9,.15,-.02).tube(.30,.15,.40,.06,0x8a7a3a,0,9,.15,-.02).tube(.40,.06,.52,.10,0x9a8a44,0,9,.15,-.02).tube(.52,.10,.62,.03,0x9a8a44,0,9,.15,-.02).tube(-.02,.02,.10,.13,0x6c6a2c,0,9,-.14,.04).tube(.10,.13,.26,.13,0x6c6a2c,0,9,-.14,.04).tube(.26,.13,.34,.05,0x6c6a2c,0,9,-.14,.04).tube(.34,.05,.48,.09,0x7a7632,0,9,-.14,.04).tuft(.66,.08,.5,0x5a7a24,8,.15).geo(),
 /* 당파: 세 갈래 창 */29:()=>MB().tube(-1.25,.038,.66,.042,0x3c3a44,0,7).tube(.5,.07,.72,.06,0xbcd0ff,1.2,8).blade(.64,1.72,.125,.05,0xe0ecff,1.5).blade(.72,1.42,.085,.04,0xc8dcff,1.4,.27,0,.2).blade(.72,1.42,.085,.04,0xc8dcff,1.4,-.27,0,.2).blade(.66,.80,.30,.05,0xa8c0f4,1.1).tuft(.5,.08,.5,0x8fb0ff,9,.8).geo()};
const ICE={/* 얼음 창 */5:()=>iceG([[.15,2.3,.30],[-.35,1.5,.22,.16,.1,.05],[-.35,1.4,.2,-.14,-.14,-.06],[-.45,1.1,.2,.05,.2,.02,.05],[-.1,.9,.16,.3,0,0,-.08]]),
 /* 얼음 송이 */9:()=>{const L=[[.45,2.9,.42]];for(let i=0;i<7;i++){const a=i/7*TAU;L.push([-.05-.12*(i%2),1.5-.25*(i%3),.26,S_(a)*.55,-C_(a)*.55,C_(a)*.20,S_(a)*.20])}return iceG(L)}};
/* 매 날개 한 쪽(+x). 손목에서 펼친 칼깃 일곱과 팔에 붙은 둘째깃 넷. 접으면 살대에 붙음 */
const wingG=()=>{const P=[],N=[],C=[],A=[0xa4aca2,0x565e58].map(c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255].map(e=>Math.pow(e,1.6))),L=[];for(let i=0;i<7;i++)L.push([.27-.012*i,.30-.02*i,.30-i*.27,.56-.030*i]);for(let i=0;i<4;i++)L.push([.22-.05*i,.17-.01*i,-1.42-.04*i,.38-.02*i]);
 L.forEach(([x,z,a,l],q)=>{const dx=C_(a),dz=S_(a),w=.046,n=5,y=.004*q;for(let i=0;i<n;i++){const e=[i/n,(i+1)/n],W=e.map(s=>w*Math.pow(S_(3.1416*Math.min(1,.10+s*.88)),.6)),c=A[i>3||i===2&&q%2?1:0],bd=e.map(s=>-.10*s*s);const v=(j,g)=>{P.push(x+dx*l*e[j]-dz*W[j]*g,y-.03*e[j]*e[j],z+dz*l*e[j]+dx*W[j]*g+bd[j]);N.push(g*.35,.93,.1);C.push(c[0],c[1],c[2],.07)};v(0,-1);v(0,1);v(1,1);v(0,-1);v(1,1);v(1,-1)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('cl',new T.Float32BufferAttribute(C,4));return g};
let WG=null;const wing=q=>{WG=WG||wingG();for(const s of[1,-1]){const w=new T.Mesh(WG,ARM);w.frustumCulled=false;w.layers.enable(1);w.scale.set(s*.4,1,.5);w.rotation.y=s*1.35;q.add(w)}};
const GE={},mesh=(k,t='ama')=>{const id=t+k;let q=misP.find(p=>!p.visible&&p.userData.k===id);if(!q){const ic=!!ICE[k],g=GE[k]||(GE[k]=(ICE[k]||KIND[k])());q=new T.Mesh(g,ic?X.iceM:ARM);if(k===6)wing(q);q.userData.k=id;q.frustumCulled=false;q.layers.enable(1);q.rotation.order='YXZ';misP.push(q)}if(q.parent!==sc)sc.add(q);q.visible=true;q.scale.setScalar(1);q.rotation.set(0,0,0);return q};
/* 지역에 들어올 때 셰이더를 함께 준비하도록 하나 달아 둠 */
{const q=mesh('b');q.visible=false}
const wear_=(m,k,s=1)=>{m.q.visible=false;const q=mesh(k);q.scale.setScalar(s);q.position.set(m.x,m.y,m.z);q.rotation.y=Math.atan2(m.vx,m.vz);m.q=q;m.ak=k;m.as=s};
/* ── 꽂힌 살 ── 몸에 꽂히면 따라다니고 땅이나 벽에 꽂히면 잠시 남음 */
const SK=[];for(let i=0;i<(LOW?8:16);i++)SK.push({q:null,u:null,t:0,t0:0,x:0,y:0,z:0,a:0,p:0,s:1});let ski=0,skM=null;
const stick=(k,x,y,z,a,u,t=2.4,pit=.12,s=1)=>{const e=SK[ski=(ski+1)%SK.length];if(e.q)e.q.visible=false;e.q=mesh(k,'amaS');e.u=u||null;e.t=e.t0=t;e.a=a;e.p=pit;e.y=y;if(u){const s_=Math.min(1.7,u.sc||1);e.x=-S_(a)*(.62+.12*s_)+rf(-.13,.13);e.z=-C_(a)*(.62+.12*s_)+rf(-.13,.13)}else{e.x=x-S_(a)*.35;e.z=z-C_(a)*.35}e.s=Math.min(1.25,s)*.82;stk1(e)};
const stk1=e=>{const q=e.q,u=e.u,w=e.t0-e.t,j=w>0&&w<.35?S_(w*70)*.09*(1-w/.35):0;q.position.set(u?u.x+e.x:e.x,e.y+(u?(u.y||0):0),u?u.z+e.z:e.z);q.rotation.set(e.p+j,e.a+j*.6,0);q.scale.setScalar(w<0?.001:e.s*(e.t<.25?Math.max(.01,e.t/.25):1))};
/* ── 몸에 남는 것 ── 타고, 얼고, 저리고, 썩음 */
const AF=[];for(let i=0;i<(LOW?7:12);i++)AF.push({u:null,e:'',t:0,q:0,k:1});
const after=(u,e,t,k=1)=>{let b=AF[0];for(const a of AF){if(a.u===u&&a.e===e){a.t=Math.max(a.t,t);a.k=k;return}if(a.t<b.t)b=a}b.u=u;b.e=e;b.t=t;b.q=0;b.k=k};
const afTick=dt=>{for(const a of AF){if(a.t<=0)continue;a.t-=dt;const u=a.u;if(a.t<=0||u.dead&&a.e!=='fire'&&a.e!=='pois'){a.t=0;a.u=null;continue}if((a.q-=dt)>0)continue;const s=Math.min(1.7,u.sc||1),x=u.x+rf(-.22,.22)*s,z=u.z+rf(-.22,.22)*s,y=(u.dead?.1:rf(.25,1.15))*s,k=a.k*Math.min(1,a.t*2);
 if(a.e==='fire'){a.q=.11;X.fire(x,y,z,{s:rf(.35,.6)*k,life:.5,up:.7});if(R_()<.3)X.motes(x,y+.3,z,{n:1,c:0xff8a30,up:1.5,life:.8})}
 else if(a.e==='cold'){a.q=.2;X.smoke(x,y,z,{s:.5*k,c:0xc8dcea,al:.34,up:-.35,life:.7});if(R_()<.5)X.motes(x,y,z,{n:1,c:0xd8f0ff,up:-.4,life:.6,w:.012})}
 else if(a.e==='ltn'){a.q=.13;X.bolt(x,y,z,u.x+rf(-.4,.4)*s,rf(.1,1.4)*s,u.z+rf(-.4,.4)*s,{w:.045,jag:.18,br:0,life:.11});if(R_()<.35)X.sparks(x,y,z,{n:2,v:3,c:0xcfe0ff,life:.3,w:.013})}
 else{a.q=.17;X.smoke(x,y,z,{s:.55*k,c:VEN,al:.38,up:.3,life:.8});X.drops(x,y,z,{n:1,v:.5,up:.1,c:OOZ,w:.03,life:.8})}}};
/* ── 묶음 ── */
const snw=()=>X.dustC()>0xc8c8c8,UN=X.pools[0],br_=()=>{const th=G.m&&G.m.thm;return snw()?1.25:th&&th.day?1.15:2},lift=(i,k)=>{for(let n=(UN.i-i+UN.N)%UN.N;n>0;n--){const o=i*UN.S;UN.a[o+12]*=k;UN.a[o+13]*=k;UN.a[o+14]*=k;i=(i+1)%UN.N}},
 /* 밤에도 땅보다 환한 먼지와 화약 연기 */DU=(x,y,z,o)=>{const i=UN.i;if(o.c===undefined)o.c=snw()?X.dustC():0xbcaa8c;X.smoke(x,y,z,o);lift(i,br_()*(o.b||1))},DS=(x,z,o)=>{const i=UN.i;if(!snw())o.c=0xbcaa8c;X.dust(x,z,o);lift(i,br_())},PP=(x,y,z,o)=>{const i=UN.i;X.paper(x,y,z,o);lift(i,1.2*br_())};
const LH={t:-1,u:null,a:0,y:1};/* 방금 맞은 몸 */
const took=(u,a,y)=>{LH.t=FT.value;LH.u=u;LH.a=a;LH.y=y};
const body=()=>LH.t===FT.value?LH.u:null;
/* 피와 살: 뚫린 쪽으로 뿜어 나옴 */
const BO={a:0,wd:.34,v:7,n:7,f:2,s:1,c:0};const gore=(u,a,y,k)=>{const bc=bcOf(u);if(!bc){X.frag(u.x,y,u.z,{n:4*k,mat:2,a,wd:.6,v:5,s:.06});X.smoke(u.x,y,u.z,{n:1,a,v:2,s:.6,c:0x9a9284,al:.4,life:.5});return}if(X.blood){BO.a=a;BO.n=7*k;BO.f=2.2*k;BO.s=.8+.25*Math.min(2,k);BO.c=bc;X.blood(u.x+S_(a)*.2,y,u.z+C_(a)*.2,BO);return}X.drops(u.x+S_(a)*.2,y,u.z+C_(a)*.2,{n:9*k,a,wd:.28,v:7,up:.35,c:bc,w:.038});X.drops(u.x,y,u.z,{n:4*k,a:a+3.14,wd:.6,v:3,up:.7,c:bc,w:.032});X.smoke(u.x+S_(a)*.3,y,u.z+C_(a)*.3,{n:1,a,wd:.2,v:3,s:.5*k,c:bc,al:.55,up:.1,life:.34});if(R_()<.5*k)X.decal('bloodd',u.x+S_(a)*.9,u.z+C_(a)*.9,{r:.75*Math.min(1.5,k),c:bc,rot:1.571-a,life:8})};
/* 쓰러지거나 급소가 터졌을 때 속성마다 더 크게 */
const fin={t:-9};
const finish=(e,u,x,y,z,a,k)=>{if(G.t-fin.t<.05)return;fin.t=G.t;
 if(e==='fire'){tongues('fire',u.x,.5,u.z,1.9*k,5,.34,{life:.36});X.sparks(x,y,z,{n:12*k,v:10,up:1.1,life:.6})}
 else if(e==='cold'){tongues('cold',u.x,.5,u.z,1.9*k,5,.34,{c:0x9fdcff,life:.4});X.frag(x,y,z,{n:10*k,mat:0,v:7,up:1,s:.10,life:1.2})}
 else if(e==='ltn'){lash(u.x,u.z,1.9*k,6,BLU,{w:.09});X.bolt(u.x+rf(-1,1),8,u.z+rf(-1,1),u.x,0,u.z,{w:.2*k,jag:.06,br:3,life:.24,c:BLU})}
 else if(e==='pois'){tongues('pois',u.x,.5,u.z,1.7*k,5,.45,{c:VEN,life:.5});X.drops(x,y,z,{n:14*k,v:6,up:1.2,c:OOZ,w:.045})}
 else if(e==='mag'){tongues('soul',u.x,.7,u.z,1.8*k,5,.34,{c:0xa8d4e0,life:.45,al:.7});X.wisp(u.x,.2,u.z,{n:3,s:.9,c:0xa8d4e0,up:1.8})}
 else{for(const g of[.45,-.45])thrust('steel',u.x,y,u.z,a+g,2.2*k,{w:.2,c:0xffe4c4,life:.24});gore(u,a,y,.8*k)}};
/* 시위를 놓음: 공기가 갈라지고 발밑 먼지가 뒤로 */
const loose=(k=1,c=0xd8d4cc)=>{const H=G.H,a=H.ry,[x,y,z]=ixHand(.75,1.3,1.05);X.air(x,y,z,{s:.7*k,life:.16,al:.45,c});thrust('steel',x,y,z,a,2.1*k,{w:.17*k,c,al:.8,life:.18});DU(H.x-S_(a)*.2,.15,H.z-C_(a)*.2,{n:2*k,a:a+3.14,wd:.8,v:2.4*k,s:.55*k,al:.45,life:.55});return[x,y,z,a]};
/* 안으로 빨려 드는 결 */
const suck=(x,y,z,r,n,c,T_)=>{n=few(n);for(let i=0;i<n;i++){const a=rf(0,TAU),q=r*rf(.7,1.2),h=rf(-.7,.9);X.line(x+S_(a)*q,Math.max(.1,y+h),z+C_(a)*q,x,y,z,{w:.05,c,al:.7,life:.16,d:rf(0,T_)})}};
const lash=(x,z,r,n,c,o={})=>{/* 땅을 기는 번개 */n=few(n);const p=rf(0,6);for(let i=0;i<n;i++){const a=p+(i+rf(-.3,.3))/n*TAU,q=r*rf(.65,1.1);X.bolt(x,.14,z,x+S_(a)*q,.07,z+C_(a)*q,{w:o.w||.1,jag:.12,br:1,life:rf(.16,.34),c,d:(o.d||0)+rf(0,.06)})}};
/* 사방으로 뻗는 혓바닥 */
const tongues=(kd,x,y,z,r,n,w,o={})=>{n=few(n);const p=rf(0,6);for(let i=0;i<n;i++){const a=p+(i+rf(-.28,.28))/n*TAU;thrust(kd,x+S_(a)*.2,y,z+C_(a)*.2,a,r*(kd==='fire'?rf(.45,1.1):rf(.75,1.15)),{w:w*rf(.75,1.25),c:o.c||0xffffff,life:(o.life||.4)*rf(.85,1.15),up:o.up===undefined?(kd==='fire'?rf(.05,.95):rf(.05,.4)):o.up,al:o.al||1,st:kd!=='steel'&&kd!=='ltn',d:(o.d||0)+rf(0,.03)})}};
const AMC=i=>G.c&&G.c.cls===0&&G.S.sk&&G.S.sk[i]>0;
const D_={};/* 활을 당기는 동안 */
const B=(i,o)=>{o.solo=1;o.ama=1;if(o.draw)D_[i]=o.draw;const h=o.hit,e=o.fe||HERO[0].sk[i].e||'phys';if(h)o.hit=(u,D,t,x,y,z,a,b)=>{const r=h(u,D,t,x,y,z,a,b);if(u.dead)finish(e,u,x,y,z,a,1.15);else if(D.cr)finish(e,u,x,y,z,a,.8);return r};X.def('ama',i,o)};
/* 살이 닿은 자리에서 몸이면 꽂고 벽이면 벽에 꽂음. 몸이면 1 */
const seat=(m,x,z,t=2.2)=>{const a=Math.atan2(m.vx,m.vz),u=body();if(u){if(!u.dead)stick(m.ak,0,LH.y,0,a,u,t,rf(.02,.22),m.as);return 1}stick(m.ak,x,m.y,z,a,null,t+1,rf(-.05,.2),m.as);X.frag(x,m.y,z,{n:3,mat:1,a:a+3.14,wd:.8,v:3,s:.05});DU(x,m.y,z,{n:2,a:a+3.14,v:1.4,s:.5,al:.5,life:.6});return 0};
/* ── 혼줄 ── 살이 지나온 길이 공중에 한 가닥 비단처럼 남아 꼬이고, 도는 바깥쪽으로 실이 풀려 나감.
   i0 처음,때 | i1 끝,때 | i2 처음 쪽 방향,길이 | i3 끝 쪽 방향,길이 | i4 바깥,너비 | i5 바깥,목숨*100+씨. 통 하나, 그리기 한 번 */
const RBV=`attribute vec4 i0,i1,i2,i3,i4,i5;varying vec2 u;varying vec4 q;varying vec3 lt;${HD}${LIT}
void main(){float s=position.y,j=position.z,life=floor(i5.w)*.01,sd=fract(i5.w),k=(t-mix(i0.w,i1.w,s))/max(life,.01);if(t-i1.w>=life||bl>.5&&j>.5){gl_Position=vec4(2.,2.,2.,1.);return;}k=clamp(k,0.,1.);
 vec3 A=i0.xyz,B=i1.xyz;float l=max(.001,distance(A,B)),a=s*s,b=a*s;vec3 p=A*(2.*b-3.*a+1.)+B*(3.*a-2.*b)+(i2.xyz*(b-2.*a+s)+i3.xyz*(b-a))*l,d=normalize(mix(i2.xyz,i3.xyz,s)+1e-5),N=mix(i4.xyz,i5.xyz,s);float D=mix(i2.w,i3.w,s),w=i4.w*smoothstep(0.,3.,D),tw=1.,al=1.;
 vec3 sv=normalize(cross(d,cameraPosition-p)+1e-5),ub=cross(sv,d);p+=vec3(sin(D*.9+sd*31.+t*1.7),.6*sin(D*1.3+sd*17.+t*1.2)+.7,cos(D*1.1+sd*23.+t*1.5))*.34*k*k;
 if(j>.5){float f=fract(D*.23+j*.37+sd),an=D*1.9+j*2.1+sd*9.;p+=(sv*cos(an)+ub*sin(an))*w*(.75+.6*k)+N*(.10+1.25*sqrt(k))*f*(.55+.25*j);w=.022+.020*f;al=(1.-f*f)*smoothstep(0.,.1,f);}
 else{float th=D*1.15+sd*6.3+k*1.1;tw=cos(th);sv=sv*(tw<0.?-1.:1.)*max(abs(tw),.24)+ub*sin(th);w*=1.-.6*k;}
 w=max(w,length(cameraPosition-p)*(j>.5?.0011:.0018));p+=sv*position.x*w;u=vec2(position.x,D);q=vec4(k,j>.5?2.:tw,sd,al);lt=lit(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
RBF=`varying vec2 u;varying vec4 q;varying vec3 lt;${HD}
void main(){float x=u.x,k=q.x,ax=abs(x),fd=(1.-k)*(1.-k*.5);const vec3 M=vec3(.74,.90,1.),J=vec3(.46,.76,.72);vec3 e=vec3(0.),b=vec3(0.);float A=0.;
 if(q.y>1.5){float g=(1.-ax)*q.w*fd;e=mix(J,M,.55)*g*.85;A=g*.25;}
 else{float n1=texture2D(n,vec2(u.y*.10+q.z,x*.28+q.z-t*.06)).g,n2=texture2D(n,vec2(u.y*.05+q.z,x*.9+q.z)).r,er=smoothstep(k*1.15-.30,k*1.15+.02,n2*.7+n1*.35),ed=smoothstep(1.,.55,ax),F=.35+1.1*smoothstep(.30,.68,n2);vec3 c=mix(J,M,q.y*.5+.5);float h=pow(1.-k,5.);
  e=c*(F*.17*ed+smoothstep(.14,.0,abs(ax-.86))*.20+exp(-x*x*9.)*(.10+.62*h))*er*fd;A=(.12+.30*F)*ed*er*fd;b=c*.55*lt;}
 if(bl>.5){gl_FragColor=vec4(e*.26,0.);return;}if(A+e.r+e.g+e.b<.008)discard;gl_FragColor=vec4(b*A+e,A);}`;
const RB=(()=>{const N=LOW?110:220,S=24,g=new T.InstancedBufferGeometry(),P=[],I=[],M=LOW?4:6;for(let j=0;j<(LOW?3:4);j++)for(let i=0;i<=M;i++){const o=P.length/3;P.push(-1,i/M,j,1,i/M,j);if(i<M)I.push(o,o+1,o+3,o,o+3,o+2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const a=new Float32Array(N*S),b=new T.InstancedInterleavedBuffer(a,S,1).setUsage(T.DynamicDrawUsage);for(let i=0;i<6;i++)g.setAttribute('i'+i,new T.InterleavedBufferAttribute(b,4,i*4));for(let i=0;i<N;i++)a[i*S+3]=a[i*S+7]=-99;g.instanceCount=N;
 const m=new T.Mesh(g,new T.ShaderMaterial({...PREM,side:T.DoubleSide,uniforms:U,vertexShader:RBV,fragmentShader:RBF}));m.frustumCulled=false;m.renderOrder=8;m.visible=false;m.layers.enable(1);sc.add(m);const p={nm:'혼줄',a,b,N,S,i:0,end:0,lo:N,hi:-1,tk:N*.5,m,n:0};const o=X.pools.findIndex(q=>q.nm==='혼줄');if(o>=0){sc.remove(X.pools[o].m);X.pools[o]=p}else X.pools.push(p);return p})();
/* 줄의 붓: 점을 하나씩 받아 마디를 이어 감. 다 되지 않은 마디는 같은 자리를 고쳐 씀 */
const pen=(w,life)=>({w,lf:Math.round(life*100)+R_()*.98,i:-1,n:0,x:0,y:0,z:0,t:0,d:0,tx:0,ty:0,tz:0,nx:0,ny:0,nz:0,ok:0}),
 penTo=(r,x,y,z,fix)=>{const T0=FT.value;if(!r.ok){r.ok=1;r.x=x;r.y=y;r.z=z;r.t=T0;return 0}const X_=x-r.x,Y=y-r.y,Z=z-r.z,l=Math.hypot(X_,Y,Z);if(l<.02)return 0;const a=RB.a;if(r.i<0||RB.n-r.n>=RB.N){r.i=RB.i;RB.i=(r.i+1)%RB.N;r.n=RB.n++}
  /* 마디 끝의 방향: 처음 방향을 줄 위에서 되비춤 */let tx=X_/l,ty=Y/l,tz=Z/l;if(r.d>0){tx=tx*2-r.tx;ty=ty*2-r.ty;tz=tz*2-r.tz;const q=Math.hypot(tx,ty,tz)||1;tx=tx/q*.6+X_/l*.4;ty=ty/q*.6+Y/l*.4;tz=tz/q*.6+Z/l*.4;const e=Math.hypot(tx,ty,tz)||1;tx/=e;ty/=e;tz/=e}else{r.tx=tx;r.ty=ty;r.tz=tz}
  const g=-.9/Math.max(.5,l);let nx_=(tx-r.tx)*g,ny=(ty-r.ty)*g,nz=(tz-r.tz)*g;const m=Math.hypot(nx_,ny,nz);if(m>.9){nx_*=.9/m;ny*=.9/m;nz*=.9/m}nx_=nx_*.6+r.nx*.4;ny=ny*.6+r.ny*.4;nz=nz*.6+r.nz*.4;
  const o=r.i*24,T1=T0;a[o]=r.x;a[o+1]=r.y;a[o+2]=r.z;a[o+3]=r.t;a[o+4]=x;a[o+5]=y;a[o+6]=z;a[o+7]=T1;a[o+8]=r.tx;a[o+9]=r.ty;a[o+10]=r.tz;a[o+11]=r.d;a[o+12]=tx;a[o+13]=ty;a[o+14]=tz;a[o+15]=r.d+l;a[o+16]=r.nx;a[o+17]=r.ny;a[o+18]=r.nz;a[o+19]=r.w;a[o+20]=nx_;a[o+21]=ny;a[o+22]=nz;a[o+23]=r.lf;
  if(r.i<RB.lo)RB.lo=r.i;if(r.i>RB.hi)RB.hi=r.i;if(T1+r.lf*.01>RB.end)RB.end=T1+r.lf*.01;const k=m;if(fix||l>(r.d>18?2:r.d>5?1.1:.7)){r.x=x;r.y=y;r.z=z;r.t=T1;r.d+=l;r.tx=tx;r.ty=ty;r.tz=tz;r.nx=nx_;r.ny=ny;r.nz=nz;r.i=-1;return 2+k}return 0};
/* ── 쫓는 살 ── 참 자리는 규칙대로 곧게 가고, 보이는 살은 그 둘레를 휘어 맞는 순간에 꼭 겹침.
   p 는 다음에 닿을 몸까지 간 몫. 처음엔 머뭇거리고(뒤처짐) 보고 나서 내달음. nr 는 쥔 손에서 나온 자리를 이어 줌 */
const MNL=0xbfe2f2,hump=(p,a,b)=>p<=a||p>=b?0:S_(3.1416*(p-a)/(b-a));
const seeA=(m,ux,uz)=>{let b=99;for(const u of G.act_||[]){if(u.dead||u.und||m.hit&&m.hit.has(u.u))continue;let x=u.x-m.x,z=u.z-m.z;/* 걷는 놈은 살이 닿을 때의 자리로 봄 */const w=Math.hypot(x,z)/58;x+=(u.wx||0)*w;z+=(u.wz||0)*w;const f=x*ux+z*uz,r=(u.r||.4)+m.r;if(f>-.1&&f-r<b&&Math.abs(x*uz-z*ux)<r)b=Math.max(0,f-r)}const u=m.guided&&m.tg;if(b>90&&u&&!u.dead&&!(m.hit&&m.hit.has(u.u)))b=Math.max(0,Math.hypot(u.x-m.x,u.z-m.z)-.7);return b};
let sdS=1;const leg=(m,f,D,ux,uz)=>{/* 새 걸음: 빈 쪽으로 크게 돎 */const g=f.g,M=G.m,ok=s=>{const h=D*.5,x=m.x+ux*h+uz*s*f.A,z=m.z+uz*h-ux*s*f.A,c=M.at(x,z);return c!==0&&c!==3};f.D=D;f.tr=0;f.p=0;f.A=g?clamp(D*.23,.5,2.3):clamp(D*.075,.18,.62);sdS=-sdS;f.s=sdS;if(!ok(f.s)){if(ok(-f.s))f.s=-f.s;else f.A*=.35}};
const fly0=(m,g)=>{const[x,y,z]=ixHand(.9,1.32,.8),q=m.q;m.fw={g,A:0,D:0,tr:0,p:0,s:1,ix:x-m.x,iy:y-m.y,iz:z-m.z,x,y,z,a:Math.atan2(m.vx,m.vz),e:0,b:0,w:0,q:0,mx:0,hn:0,r:pen(g?.23:.13,g?(LOW?.85:1.1):.55),gd:0};if(Math.hypot(m.fw.ix,m.fw.iz)>2){m.fw.ix=m.fw.iy=m.fw.iz=0;m.fw.x=m.x;m.fw.y=m.y;m.fw.z=m.z}q.position.set(m.fw.x,m.fw.y,m.fw.z);penTo(m.fw.r,m.fw.x,m.fw.y,m.fw.z);/* 놓는 순간 이어져 있던 실은 끊겨 스러짐 */if(LK.a){const u=LK.u;if(u)mark('soul',x,y,z,u.x,1.05*Math.min(1.7,u.sc||1),u.z,{w:.10,c:MNL,al:.55,life:.16});LK.a=LK.u=null}};
const core=(m,f,ux,uy,uz,L,w,al)=>{if(m.sA===undefined||SL.n-m.nA>=SL.N){m.sA=nx();m.nA=SL.n;m.sd_=R_()}const q=Math.min(L,f.r.d+.3);seg(m.sA,5,2,f.x+ux*.62,f.y+uy*.62,f.z+uz*.62,f.x-ux*q,f.y-uy*q,f.z-uz*q,.08,w,MNL,al,m.sd_,0)};
const flyT=(m,dt)=>{const f=m.fw,sp=Math.hypot(m.vx,m.vz)||1,ux=m.vx/sp,uz=m.vz/sp,g=f.g,st=sp*dt,n=m.hit?m.hit.size:0;/* 시위 자리(g_mot)가 정해 준 데서 이어 받음 */if(m.bo){f.ix=m.bo[0];f.iy=m.bo[1];f.iz=m.bo[2];m.bo=null;f.x=m.x-ux*st+f.ix;f.y=m.y+f.iy;f.z=m.z-uz*st+f.iz;f.r.ok=0;penTo(f.r,f.x,f.y,f.z)}let D=seeA(m,ux,uz);
 if(n>f.hn){f.hn=n;leg(m,f,D>90?9:D,ux,uz);/* 꿰고 나가 되돌아 도는 자리가 또렷하게 */X.glow(f.x,f.y,f.z,{s:.7,c:MNL,life:.12,al:.6})}else if(!f.D)leg(m,f,D>90?13:D,ux,uz);
 if(D>90)D=Math.max(3.5,f.D-f.tr);f.tr+=st;const p0=f.p,p=f.p=Math.max(p0,Math.min(f.tr/(f.tr+D),p0+(1-p0)*Math.min(1,st*2.2/Math.max(.1,D))));{const A=(f.tr+D)*.25;if(g&&f.A>A)f.A+=(A-f.A)*Math.min(1,st)}
 let lt,up,lag;if(g){lt=f.A*f.s*(S_(3.1416*Math.pow(clamp((p-.10)/.90,0,1),1.12))-.42*hump(p,0,.30)-.85*hump(p,.70,1));up=f.A*(.42*hump(p,.1,.95)+.22*hump(p,0,.25));lag=f.D*p*(1-p)*.45}else{lt=f.A*f.s*(hump(p,.05,1)-.25*hump(p,0,.22));up=f.A*.45*hump(p,0,1);lag=f.D*p*(1-p)*.22}
 const i=Math.exp(-(f.r.d+st)*.38),fw=f.ix*ux+f.iz*uz,sx=(f.ix-ux*fw)*i,sz=(f.iz-uz*fw)*i,q_=f.q+=st,al=(f.mx=Math.max(f.mx,q_-lag+fw*i))-q_,x=m.x+ux*al+uz*lt+sx,z=m.z+uz*al-ux*lt+sz,y=Math.max(.35,m.y+up+f.iy*i);let vx=x-f.x,vy=y-f.y,vz=z-f.z;const l=Math.hypot(vx,vy,vz);f.x=x;f.y=y;f.z=z;
 if(l>.004){vx/=l;vy/=l;vz/=l;const a=Math.atan2(vx,vz),da=clamp(angD(f.a,a),-1,1);f.a=a;f.e=Math.asin(clamp(vy,-.98,.98));const k=Math.min(1,l*1.6);f.b+=(clamp(da/Math.max(l,.12)*1.5,-1.25,1.25)-f.b)*k;f.w+=((p>.80?0:Math.min(1,Math.abs(da)/Math.max(l,.12)*1.9+(p>.16&&p<.62?.25:0)))-f.w)*k;
  const q=m.q;q.position.set(x,y,z);q.rotation.set(-f.e,a,-f.b);if(g){const w=f.w,c=q.children;for(let j=0;j<2&&c[j];j++){const s=j?-1:1;c[j].rotation.set(0,s*(1.35-1.25*w),s*(.15+.35*w));c[j].scale.set(s*(.35+.65*w),1,.5+.5*w)}}
  core(m,f,vx,vy,vz,g?1.5:1.9,g?.20:.17,1.05);const r=penTo(f.r,x,y,z);
  if(r){if(g){const o=clamp(f.b,-1,1);/* 도는 바깥쪽으로 흩어지는 것 */X.motes(x,y,z,{n:1,r:.10,c:0xd4f0f4,up:.25,life:.8});if(Math.abs(o)>.55&&f.gd%2===0)PP(x-C_(a)*o*.2,y,z+S_(a)*o*.2,{n:1,kd:'feat',c:0xdce8e6,s:.10,v:.9,up:.5,life:.9})}else if(f.gd%2===0)X.motes(x,y,z,{n:1,r:.06,c:0xd4f0f4,up:.25,life:.6});if(f.gd++%2===0)X.decal('haze',x,z,{r:g?1.05:.7,c:0x9fd8d8,glow:g?.34:.24,life:g?.5:.35,al:.3})}
  ixLit(x,y-.25,z,0xa8dcec,g?1.5:1.1)}
 /* 바람 가르는 소리: 보고 내달을 때와 내리꽂을 때 음이 오름 */if(g&&p0<.24&&p>=.24)sfx('swing',.34,0,1.75);if(g&&p0<.72&&p>=.72)sfx('swing',.42,0,2.35)};
/* 살이 닿음: 줄을 몸까지 잇고, 몸 뒤로 두세 가닥이 말리며 터져 나감 */
const flyE=(m,x,z)=>{const f=m.fw,a=Math.atan2(m.vx,m.vz),u=body(),g=f.g;if(u){penTo(f.r,u.x-S_(a)*.25,LH.y,u.z-C_(a)*.25,1);f.r.i=-1;if(!(m.pierce>0)){const n=g?(LOW?2:3):1;for(let i=0;i<n;i++){const s=n<2?rf(-.3,.3):(i-(n-1)/2)*.62+rf(-.1,.1),L=g?rf(1.5,2.3):1.3,r=pen(g?.10:.07,g?.75:.45);r.d=1.2;let b=a+s*.35,X_=u.x,Y=LH.y,Z=u.z;r.tx=S_(b);r.tz=C_(b);penTo(r,X_,Y,Z);for(let j=0;j<4;j++){b+=s*.42;X_+=S_(b)*L*.25;Z+=C_(b)*L*.25;Y+=(j-1)*.12*(1+Math.abs(s));penTo(r,X_,Y,Z,1)}}}}
 else{penTo(f.r,x,f.y,z,1);f.r.i=-1;X.motes(x,f.y,z,{n:g?7:4,r:.2,c:0xd4f0f4,up:.6,life:.9});X.smoke(x,f.y,z,{s:.5,c:0xb8ccd0,al:.3,up:.3,life:.5});DU(x,f.y,z,{n:2,a:a+3.14,v:1.4,s:.5,al:.45,life:.6})}};
/* 맞은 몸: 빛이 살의 쪽으로 몸을 꿰뚫고, 꽂힌 살은 곧 티끌로 풀림 */
const flyH=(u,x,y,z,a,g)=>{took(u,a,y);const s=Math.min(1.6,u.sc||1),S=S_(a),C=C_(a);stick(g?6:0,0,y,0,a,u,g?.62:.42,.06,g?1:.95);thrust('soul',u.x-S*.7,y,u.z-C*.7,a,g?2.5:1.9,{w:(g?.44:.32)*s,c:MNL,life:g?.34:.26,al:.95});X.glow(u.x,y,u.z,{s:(g?1.15:.8)*s,c:MNL,life:.13,al:.75});X.glow(u.x+S*.55,y,u.z+C*.55,{s:.6*s,c:0xe8fbff,life:.2,al:.7});X.sparks(u.x+S*.4,y,u.z+C*.4,{n:g?11:6,a,wd:.75,v:g?8:6,up:.5,c:0xd6f2f0,life:.5,g:3,w:.016});PP(u.x+S*.5,y,u.z+C*.5,{n:g?5:2,kd:'feat',a,wd:.7,c:0xdce8e6,s:g?.13:.10,v:g?3.2:2.2,up:.9,life:1.2});later(()=>{if(G.m)X.motes(u.x-S*.3,y,u.z-C*.3,{n:g?8:4,r:.28,c:0xd4f0f4,up:.8,life:1})},g?.42:.28);X.decal('haze',u.x+S*.6,u.z+C*.6,{r:g?1.3:.9,c:0x9fd8d8,glow:.8,life:.6});X.light(x,y+.4,z,0xa8dcec,g?6:4,.24);gore(u,a,y,g?1:.5)};
/* 겨눔: 당기는 동안 살촉에서 적에게로 넋실이 이어져 몸을 한 바퀴 감고 조여 듦 */
const LK={a:null,u:null,g:0,i:-1,j:-1,n:0,t:0},lock=(g)=>{const H=G.H;if(LK.a===H.act)return;LK.a=H.act;LK.u=LKT.u;LK.g=g;LK.t=0;LK.i=nx();LK.j=nx();LK.n=SL.n},LKT={u:null};
const lockT=dt=>{const a=LK.a,u=LK.u;if(!a)return;if(G.H.act!==a||a.d||!u||u.dead||SL.n-LK.n>=SL.N-2){LK.a=LK.u=null;return}LK.t+=dt;const k=Math.min(1,LK.t/Math.max(.05,a.T*.30)),e=k*k*(3-2*k),[x,y,z]=ixHand(1.05,1.32,.8),s=Math.min(1.7,u.sc||1),Y=1.05*s,q=.25+.75*e;
 seg(LK.i,5,2,x+(u.x-x)*q,y+(Y-y)*q,z+(u.z-z)*q,x-(u.x-x)*q*.5,y-(Y-y)*q*.5,z-(u.z-z)*q*.5,.08,LK.g?.11:.08,MNL,(LK.g?.62:.42)*Math.min(1,k*3),.37,0);if(k>.35){const r=(1.25-.72*e)*s;sash(u.x,Y-.12,u.z,r,.26,LK.t*5+1,5.6,{i:LK.j,kd:'soul',w:LK.g?.10:.07,c:MNL,life:.08,sd:.6,al:(LK.g?1.1:.7)*e});if(LK.g&&R_()<.3)X.motes(x,y,z,{n:1,r:.12,c:0xd4f0f4,up:.2,life:.4})}};
/* ═══ 활 기술 ═══ */
/* 0 신령살: 넋으로 지은 곧은 살이 살아 있는 듯 살짝 휘어 몸에 듦 */
const SOUL=0x86b4ff;
B(0,{draw(H,k){lock(0);const[x,y,z]=ixHand(.8,1.32);X.motes(x,y,z,{n:1,r:.4,c:0xd4f0f4,up:.3,life:.4})},
 mis(m){wear_(m,0,.85);fly0(m,0)},
 cast(){const[x,y,z,a]=loose(.8,0xcfe4ea);X.shock(x,y,z,.7,.5);X.glow(x,y,z,{s:.6,c:MNL,life:.1,al:.55});X.sparks(x,y,z,{n:4,a,wd:.5,v:6,c:0xd6f2f0,life:.25,w:.014});JC(0,'mag');return 1},
 tick(m,dt){flyT(m,dt);return 1},
 land(m,x,z){flyE(m,x,z);return 1},
 hit(u,D,t,x,y,z,a){flyH(u,x,y,z,a,0);return 1}});
/* 1 불화살: 기름 먹인 솜뭉치에 불. 맞으면 옷과 살에 붙어 탐 */
B(1,{draw(H,k){const[x,y,z]=ixHand(.72,1.34);X.fire(x,y-.12,z,{s:.26+.3*k,life:.28,heat:1.2});X.sparks(x,y,z,{n:1.5,v:1.6,up:1,g:-1,life:.45,w:.013})},
 mis(m){wear_(m,1,1.1)},cast(){const[x,y,z,a]=loose(.9,0xffc890);X.jet(x,y,z,a,{n:3,v:6,s:.5,life:.28,wd:.3});X.sparks(x,y,z,{n:9,a,wd:.4,v:9,life:.4});JC(0,'fire');return 1},
 tick(m){tail(m,'fire',3,.38,0xff7a20,1.15);if(every(m,.9)){X.sparks(m.x,m.y,m.z,{n:1.4,v:1.8,life:.6,w:.016});X.fire(m.x,m.y-.1,m.z,{s:.3,life:.3});if(R_()<.5)X.smoke(m.x,m.y+.1,m.z,{s:.6,c:0x3a322c,al:.42,life:.9})}ixLit(m.x,m.y,m.z,0xff8a38,2);return 1},
 land(m,x,z){if(!seat(m,x,z,1.8)){X.hit('fire',x,m.y,z,Math.atan2(m.vx,m.vz)+3.14,.8)}return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);X.hit('fire',x,y,z,a,1.25);thrust('fire',x-S_(a)*.3,y,z-C_(a)*.3,a,1.9,{w:.55,life:.32});gore(u,a,y,.6);after(u,'fire',1.7);X.decal('scorch',u.x,u.z,{r:.7,glow:.8,life:3.5});X.light(x,y+.5,z,0xff8a38,6,.3);return 1}});
/* 2 서리 화살: 촉에 얼음이 엉김. 맞은 놈의 발밑이 얼어붙음 */
const ICEC=0x9fdcff;
B(2,{draw(H,k){const[x,y,z]=ixHand(.66,1.32);X.smoke(x,y,z,{s:.4+.3*k,c:0xc8dcea,al:.42,up:-.5,life:.5});X.motes(x,y,z,{n:2,r:.35,c:0xd8f0ff,up:-.2,life:.4,w:.014})},
 mis(m){wear_(m,2,1.15)},cast(){const[x,y,z,a]=loose(.9,0xcfe6f4);thrust('cold',x,y,z,a,2.2,{w:.42,c:ICEC,life:.35});X.frag(x,y,z,{n:4,mat:0,a,wd:.5,v:5,up:.2,s:.05,life:.5});JC(0,'cold');return 1},
 tick(m){tail(m,'cold',3.4,.38,ICEC,1.2);if(every(m,.9)){X.smoke(m.x,m.y,m.z,{s:.45,c:0xc8dcea,al:.36,up:-.4,life:.6});if(R_()<.6)X.frag(m.x,m.y,m.z,{n:1,mat:0,v:1,up:.1,s:.04,life:.6})}ixLit(m.x,m.y,m.z,0x86ccff,1.5);return 1},
 land(m,x,z){if(!seat(m,x,z)){X.hit('cold',x,m.y,z,Math.atan2(m.vx,m.vz)+3.14,.9)}return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);X.hit('cold',x,y,z,a,1.3);const n=few(5);for(let i=0;i<n;i++){const b=i/n*TAU+rf(-.3,.3);X.spike(u.x+S_(b)*.5,u.z+C_(b)*.5,{h:rf(.45,.85),a:b,tl:rf(.25,.6),life:1.1,d:i*.012})}X.decal('frost',u.x,u.z,{r:1.15,glow:.5,life:3.4});gore(u,a,y,.5);after(u,'cold',2.2);X.light(x,y+.4,z,0x86ccff,5,.22);return 1}});
/* 3 부채살: 화살 비. 부채로 퍼진 살이 공기를 찢고, 빗나간 살이 땅에 줄줄이 꽂힘 */
B(3,{draw(H,k){const[x,y,z]=ixHand(.5,1.3);if(k>.4)suck(x,y,z,1.1,4,0xe4d8c0,.02);if(k<.3)DU(H.x,.15,H.z,{n:3,r:.3,v:1.6,s:.7,al:.5,life:.6})},
 mis(m){wear_(m,3,1.1)},cast(s,l){const[x,y,z,a]=loose(1.4,0xe4dccc),H=G.H,n=cntOf(s.n,l),w=Math.min(1.5,n*.045);
  X.slash(x-S_(a)*.3,1.15,z-C_(a)*.3,{r:2.5,rot:a,el:'wind',c:0xd8ccb8,al:1.1,w:.8,life:.26});X.slash(x-S_(a)*.3,.6,z-C_(a)*.3,{r:3.4,rot:a,el:'wind',c:0xd0c4b0,al:.7,w:.8,life:.3,d:.03});
  const q=few(Math.min(11,n));for(let i=0;i<q;i++){const u=(i/(q-1||1)-.5)*2,b=a+u*w;thrust('steel',x,y+rf(-.1,.25),z,b,rf(5,7.5),{w:.13,c:0xe8dcc8,al:.85,life:.28,d:rf(0,.03)});if(i%2===0)DU(x+S_(b)*1.6,.15,z+C_(b)*1.6,{s:1.05,a:b,wd:.1,v:7,al:.6,life:.65,d:.02});
   /* 땅에 꽂히는 살 */if(i%2){const d=rf(5.2,8.5),X_=H.x+S_(b)*d,Z=H.z+C_(b)*d;if(G.m.at(X_,Z)===1&&G.m.los(H.x,H.z,X_,Z,0)){stick(3,X_,.42,Z,b,null,2.4,rf(.55,.95),1.05);SK[ski].t+=d/58;DU(X_,.1,Z,{s:.5,v:.9,al:.5,up:.8,life:.6,d:d/58});X.frag(X_,.1,Z,{n:1.5,mat:1,v:2.4,up:1.2,s:.045,d:d/58})}}}
  PP(x,y,z,{n:6,kd:'feat',c:0xd8c8a8,s:.12,v:2.4,up:1.6,life:1.1});X.sparks(x,y,z,{n:8,a,wd:w*.7,v:13,life:.25});JC(n>8?2:1);PK(x,z,n>8?.5:.35,'phys',0,a);return 1},
 tick(m){tail(m,'steel',3.2,.15,0xf0e8d8,1.3);return 1},land(m,x,z){seat(m,x,z,1.9);return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);thrust('steel',x-S_(a)*.5,y,z-C_(a)*.5,a,1.9,{w:.24,c:0xfff0d8,life:.2,al:1.2});X.sparks(x,y,z,{n:7,a,wd:.7,v:9,c:0xffc070,life:.3});gore(u,a,y,1);return 1}});
/* 4 폭렬 화살: 신기전. 약통이 불을 뿜고 흰 화약 연기가 길게 남다가 터짐 */
const PWD=0xb8b0a4;
const sgj=(m,k)=>{/* 약통에서 뒤로 뿜는 불 */const sp=Math.hypot(m.vx,m.vz)||1,ux=m.vx/sp,uz=m.vz/sp;if(every(m,.62)){const a=Math.atan2(-ux,-uz);DU(m.x-ux*1.1,m.y+.02,m.z-uz*1.1,{n:1,a,wd:.3,v:2,s:.72*k,c:PWD,al:.62,up:.5,life:1.15,b:.8});X.sparks(m.x-ux*.3,m.y,m.z-uz*.3,{n:2.4*k,a,wd:.35,v:11,up:.12,life:.34,w:.02,c:0xffc060})}};
/* 화약이 터짐: 속불 → 혓바닥 → 화약 연기 */
const burstF=(x,z,r,k)=>{X.blast('fire',x,.75,z,r*1.02);X.glow(x,1,z,{s:r*1.3,c:0xfff0c8,life:.1,al:1});X.sparks(x,.8,z,{n:16,v:15+3*k,up:.5,c:0xffd890,life:.5,w:.03});
 /* 불구름: 낮게 밀려 나가다 공기에 막혀 부풀고, 속에서 한 번 더 치밀어 오름 */{const m=few(6+k*2),q=rf(0,6);for(let i=0;i<m;i++){const a=q+(i+rf(-.3,.3))/m*TAU,e=rf(.15,.4)*r;X.fire(x+S_(a)*e,rf(.35,.8),z+C_(a)*e,{s:rf(.95,1.45)*(.8+.25*k),a,wd:.1,v:r*rf(3.2,4.8),up:rf(.3,1.1),drag:4.2,life:rf(.38,.6),heat:1.7})}X.fire(x,.9,z,{n:2+k,r:r*.22,s:1.2+.35*k,up:3.4,life:.62,d:.07,drag:2.2,heat:1.2});X.fire(x,1.7,z,{n:2+k,r:r*.3,s:1.1+.3*k,up:2.4,life:.7,d:.17,heat:.85});X.smoke(x,2.1,z,{n:2+k,r:r*.28,s:1.5+.3*k,c:0x2c2622,al:.6,up:2.3,life:1.7,d:.2,drag:1.1})}
 /* 쪼개진 약통 대쪽이 불꼬리를 끌고 흩어져 떨어진 데서 잠깐 더 탐 */{const m=few(4+k),q=rf(0,6);for(let i=0;i<m;i++){const a=q+(i+rf(-.3,.3))/m*TAU,L=r*rf(.75,1.25),vx=S_(a)*L/.5,vz=C_(a)*L/.5;X.dart(x,.9,z,vx,rf(-.2,.3),vz,.5,{h:.34,w:.05,mat:3,c:0x4a2c16});for(let j=1;j<5;j++)X.fire(x+vx*j*.1,.9+.5*S_(j*.63)-.12*j,z+vz*j*.1,{s:.34-.03*j,up:.3,life:.3,d:j*.1});X.fire(x+S_(a)*L,hgt(x,z),z+C_(a)*L,{s:rf(.5,.8),life:1.1,d:.5,sp:.3});X.fire(x+S_(a)*L,hgt(x,z),z+C_(a)*L,{s:rf(.35,.55),life:1,d:1.1});X.decal('scorch',x+S_(a)*L,z+C_(a)*L,{r:.45,glow:1,life:3.5,d:.48})}}const n=few(5+k*2),p=rf(0,6);for(let i=0;i<n;i++){const a=p+i/n*TAU;DU(x+S_(a)*r*.35,.5,z+C_(a)*r*.35,{n:1,a,wd:.2,v:r*1.5,s:1.1+.35*k,c:PWD,al:.55,up:.8,life:1.5,d:.10,b:.75})}X.frag(x,.6,z,{n:6*k,mat:3,v:6+k*1.5,up:1.2,s:.11,life:1.1});X.frag(x,.5,z,{n:5,mat:1,v:5,up:1.3,s:.09,c:0x6a4a2c});X.shock(x,.8,z,r*1.5,1);PK(x,z,k>1?1:.7,'fire',0)};
B(4,{draw(H,k){const[x,y,z]=ixHand(.5,1.32);X.sparks(x,y,z,{n:3,a:H.ry+3.14,wd:.6,v:4,up:.4,life:.28,w:.014,c:0xffd080});X.glow(x,y,z,{s:.3+.3*k,c:0xffa040,life:.08,al:.7})},
 mis(m){wear_(m,4,1.15)},cast(){const[x,y,z,a]=loose(1.1,0xffd8a0);X.jet(x,y,z,a+3.14,{n:3,v:5,s:.55,life:.3,wd:.4});DU(x,y,z,{n:4,a:a+3.14,wd:.7,v:2.4,s:.95,c:PWD,al:.6,up:.7,life:1.1,b:.8});X.sparks(x,y,z,{n:12,a:a+3.14,wd:.7,v:9,life:.42});X.light(x,y+.4,z,0xffa040,5,.2);JC(1,'fire');return 1},
 tick(m){tail(m,'fire',2.4,.34,0xff7a20,1.35);sgj(m,1);ixLit(m.x,m.y,m.z,0xffa048,2.6);return 1},land(m,x,z){return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);if(!D.phys){/* 터짐에 휩쓸린 몸 */X.fire(x,y-.2,z,{n:2,r:.2,s:.7,life:.6});after(u,'fire',1.1);return 1}gore(u,a,y,.9);after(u,'fire',1.5);return 1},
 boom(s,l,x,z){burstF(x,z,2.2,1);return 1}});
/* 얼음 기둥에 갇힘 */
const cage=(u,k)=>{const s=Math.min(1.7,u.sc||1)*k,x=u.x,z=u.z,n=few(7),p=rf(0,6);for(let i=0;i<n;i++){const b=p+i/n*TAU,r=.52*s;X.spike(x+S_(b)*r,z+C_(b)*r,{h:rf(1.25,2.1)*s,w:rf(.24,.34)*s,a:b,tl:rf(-.16,.16),life:1.5,d:i*.014})}for(let i=0;i<few(5);i++){const b=p+i*1.26+.4;X.spike(x+S_(b)*.85*s,z+C_(b)*.85*s,{h:rf(.5,.9)*s,a:b,tl:rf(.4,.8),life:1.3,d:.05+i*.012})}X.decal('frost',x,z,{r:1.5*s,glow:.6,life:4});X.smoke(x,.3,z,{n:4,r:.3,v:2.4,s:1.1,c:0xc4d8e6,al:.45,up:.05,life:1.3});X.glow(x,1,z,{s:1.3,c:0xbfe4ff,life:.12,al:.7});X.light(x,1.4,z,0x86ccff,6,.35);after(u,'cold',2.4,1.2)};
/* 5 얼음 화살: 살 전체가 얼음 창. 맞으면 얼음 기둥에 갇힘 */
B(5,{draw(H,k){const[x,y,z]=ixHand(.66,1.32);X.gather('cold',x,y,z,k*.9)},
 mis(m){wear_(m,5,1.05)},cast(){const[x,y,z,a]=loose(1,0xcfe6f4);thrust('cold',x,y,z,a,3,{w:.6,c:ICEC,life:.4});X.smoke(x,y-.1,z,{n:3,a,wd:.5,v:3.5,s:.75,c:0xc8dcea,al:.45,up:-.3,life:.8});X.frag(x,y,z,{n:6,mat:0,a,wd:.6,v:5,up:.4,s:.06});JC(1,'cold');return 1},
 tick(m){m.q.rotation.z+=.5;tail(m,'cold',4.2,.55,ICEC,1.35);if(every(m,.85)){X.smoke(m.x,m.y-.1,m.z,{s:.7,c:0xc8dcea,al:.42,up:-.5,life:.8});X.frag(m.x,m.y,m.z,{n:1,mat:0,v:1.4,up:.2,s:.05,life:.6});if(R_()<.5)X.decal('frost',m.x,m.z,{r:.6,glow:.3,life:1.8,al:.8})}ixLit(m.x,m.y,m.z,0x86ccff,2);return 1},
 land(m,x,z){if(!body())X.blast('cold',x,m.y,z,1);return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);cage(u,1);X.frag(x,y,z,{n:9,mat:0,a,wd:1.2,v:6,s:.09});X.shock(x,y,z,1.7,.7);gore(u,a,y,.6);PK(u.x,u.z,.5,'cold',0,a);return 1}});
/* 6 유도살: 살아 있는 살. 시위를 떠나 말리며 머뭇거리다 적을 보고 꺾어 내달음. 꺾을 때마다 빛 속에서 매가 날개를 폈다 접음 */
const JADE=0x8fe0bc;
B(6,{fe:'mag',draw(H,k){lock(1);const[x,y,z]=ixHand(.8,1.32);X.motes(x,y,z,{n:2,r:.5,c:0xd4f0f4,up:.3,life:.4});if(k>.6)PP(x,y,z,{n:1,kd:'feat',c:0xdce8e6,s:.09,v:.5,up:.6,life:.8})},
 mis(m){wear_(m,6,.82);fly0(m,1)},cast(){const[x,y,z,a]=loose(1.1,0xcfe4ea);X.shock(x,y,z,1.1,.8);X.glow(x,y,z,{s:.8,c:MNL,life:.1,al:.6});X.sparks(x,y,z,{n:7,a,wd:.7,v:7,c:0xd6f2f0,life:.28,w:.014});PP(x,y,z,{n:2,kd:'feat',c:0xdce8e6,s:.12,v:1.4,up:1,life:1.1});JC(1);return 1},
 tick(m,dt){flyT(m,dt);return 1},
 land(m,x,z){flyE(m,x,z);return 1},
 hit(u,D,t,x,y,z,a){flyH(u,x,y,z,a,1);return 1}});
/* 7 연환사: 편전 폭풍. 둘레에 바람이 감기고 살은 줄로만 보임. 마지막 한 발이 가장 셈 */
B(7,{draw(H,k){DU(H.x,.15,H.z,{n:1.5,r:.5,v:1.6,s:.8,al:.5,life:.6});X.slash(H.x,.4+.5*k,H.z,{r:1.4,rot:rf(0,6),el:'wind',c:0xd8d0c4,al:1.8,life:.3})},
 mis(m){wear_(m,7,1.5)},cast(){const H=G.H,a=H.ry,g=H.act,[x,y,z]=ixHand(.8,1.3),e=g&&g.f&&g.k>=g.f.length-1&&!g.am?(g.am=1):0;if(g&&!g.aj){g.aj=1;JC(2)}X.air(x,y,z,{s:e?1.3:.6,life:.12,al:.5,c:0xe8e4dc});thrust('steel',x,y,z,a,e?8:5.5,{w:e?.42:.24,c:0xf4f0e8,al:1.25,life:e?.3:.2});thrust('steel',x,y+.02,z,a,3,{w:.12,c:0xffe8c0,al:1.5,life:.14});for(const q of[1,-1])thrust('steel',x+C_(a)*q*.3,y+rf(-.3,.5),z-S_(a)*q*.3,a+q*rf(.02,.12),rf(3.5,5.5),{w:.11,c:0xe0d8c8,al:1,life:.22,d:rf(0,.02)});
  X.slash(H.x,.5+rf(0,1),H.z,{r:rf(1.3,1.9),rot:a+rf(-1,1)*1.5,el:'wind',c:0xd8d0c4,al:2,life:.28,roll:rf(-.3,.3)});DU(H.x,.15,H.z,{n:2,a:a+3.14,wd:1,v:4,s:.8,al:.55,life:.55});X.sparks(x,y,z,{n:e?12:4,a,wd:.25,v:12,life:.24});X.frag(H.x,.1,H.z,{n:1,mat:1,v:3,up:1.5,s:.05});if(e){DS(H.x,H.z,{r:1.5,n:8});PK(x,z,.55,'phys',0,a)}return 1},
 tick(m){tail(m,'steel',5.6,.18,0xf4f0e8,1.5);return 1},land(m,x,z){seat(m,x,z,1.5);return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);thrust('steel',x-S_(a)*.6,y,z-C_(a)*.6,a,2.4,{w:.28,c:0xfff4e4,life:.19,al:1.3});X.sparks(x,y,z,{n:10,a,wd:.5,v:12,c:0xffc070,life:.3});X.shock(x,y,z,.9,.35);gore(u,a,y,1.05);return 1}});
/* 8 화염지대 화살: 대신기전. 팔뚝만 한 약통이 불기둥을 끌고 가 땅을 태움 */
B(8,{draw(H,k){const[x,y,z]=ixHand(.5,1.35);X.jet(x,y,z,H.ry+3.14,{n:1.6,v:3+3*k,s:.35+.25*k,life:.26,wd:.3});DU(x,y,z,{n:1,a:H.ry+3.14,wd:.5,v:2,s:.8,c:PWD,al:.5,up:.5,life:.9,b:.8});ixLit(x,y,z,0xff9040,2+k*2)},
 mis(m){wear_(m,8,1)},cast(){const[x,y,z,a]=loose(1.5,0xffd8a0);X.jet(x,y,z,a+3.14,{n:6,v:8,s:.95,life:.42,wd:.5});DU(x,y-.1,z,{n:7,a:a+3.14,wd:.8,v:4,s:1.35,c:PWD,al:.62,up:.7,life:1.4,b:.8});X.sparks(x,y,z,{n:20,a:a+3.14,wd:.8,v:12,life:.5,w:.026});X.shock(x,y,z,2,.8);X.light(x,y+.4,z,0xffa040,8,.28);JC(3,'fire');return 1},
 tick(m){tail(m,'fire',4,.66,0xff7a20,1.4);tail(m,'fire',2.2,.4,0xff7a20,1.5,1);sgj(m,1.7);if((m.fq=(m.fq||0)+1)%2===0)X.fire(m.x,hgt(m.x,m.z),m.z,{s:.8,life:.6});ixLit(m.x,m.y,m.z,0xffa048,3.4);return 1},land(m){return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);X.fire(x,y-.3,z,{n:2,r:.25,s:.9,life:.7});after(u,'fire',2.2,1.3);if(D.phys)gore(u,a,y,1);return 1},
 boom(s,l,x,z){burstF(x,z,2.5,2);X.decal('scorch',x,z,{r:2.7,glow:1,life:7});const n=few(9),p=rf(0,6);for(let i=0;i<n;i++){const b=p+i/n*TAU;X.fire(x+S_(b)*1.9,hgt(x,z),z+C_(b)*1.9,{s:1.5,life:.9,d:.06+i*.01})}X.smoke(x,1.6,z,{n:3,r:.5,s:1.9,c:0x3a322c,al:.45,up:2.6,life:1.4,d:.18});X.light(x,2,z,0xff8a38,10,.6);return 1},
 field(f,dt){/* 둘레는 높고 안은 낮게 널름거림 */const R=f.r;if(!f.v8){f.v8=1;X.decal('scorch',f.x,f.z,{r:R*1.2,glow:1,life:f.t+2})}f.v1=(f.v1||0)+dt;const y=hgt(f.x,f.z),k=Math.min(1,f.t*1.6);while(f.v1>.055){f.v1-=.055;/* 타는 자리는 정해져 있고 거기서 잇달아 피어오름 */const i=R_()*(LOW?11:15)|0,o=i>5,a=i*2.4+f.x,r=(o?R*.9:R*.2*Math.sqrt(i+.5))+rf(-.12,.12);X.fire(f.x+S_(a)*r,y,f.z+C_(a)*r,{s:(o?rf(1.3,2.1):rf(.7,1.1))*k,life:.9,heat:1.25});if(R_()<.35)X.motes(f.x+S_(a)*r,y+.4,f.z+C_(a)*r,{n:1,c:0xff8a30,up:2.2,life:1.2,w:.022});if(R_()<.16)X.smoke(f.x+S_(a)*r*.6,y+1,f.z+C_(a)*r*.6,{s:1.3,c:0x2a2420,al:.42,up:1.5,life:1.4})}ixLit(f.x,1.3,f.z,0xff8030,2.2+.7*S_(FT.value*17));return 1}});
/* 9 빙결 화살: 얼음 송이가 꽂히면 땅에서 얼음 숲이 겹겹이 솟음 */
B(9,{draw(H,k){const[x,y,z]=ixHand(.66,1.35);X.gather('cold',x,y,z,k);suck(x,y,z,1.5,3,0xcfeaff,.02);X.smoke(H.x,.2,H.z,{n:1,r:.8,s:1,c:0xc8dcea,al:.35,up:.1,life:.8});ixLit(x,y,z,0x86ccff,1.5+k*2)},
 mis(m){wear_(m,9,1)},cast(){const[x,y,z,a]=loose(1.4,0xd8eefa);for(const q of[-.3,0,.3])thrust('cold',x,y,z,a+q,q?2.4:3.8,{w:q?.45:.8,c:ICEC,life:.45});X.smoke(x,y-.1,z,{n:6,a,wd:.6,v:4,s:1.1,c:0xc8dcea,al:.45,up:-.3,life:1});X.frag(x,y,z,{n:9,mat:0,a,wd:.7,v:6,up:.5,s:.08});X.shock(x,y,z,1.8,.7);X.light(x,y+.4,z,0x9fdcff,7,.25);JC(3,'cold');return 1},
 tick(m){m.q.rotation.z+=.28;tail(m,'cold',5.4,.95,ICEC,1.45);if(every(m,.8)){const a=Math.atan2(m.vx,m.vz);for(const s of[1,-1])X.spike(m.x+C_(a)*s*rf(.25,.6),m.z-S_(a)*s*rf(.25,.6),{h:rf(.4,.95),a:a+s*1.3,tl:rf(.2,.6),life:.9});X.smoke(m.x,m.y-.3,m.z,{s:1,c:0xc8dcea,al:.42,up:-.5,life:.9});X.decal('frost',m.x,m.z,{r:.85,glow:.4,life:2.4})}ixLit(m.x,m.y,m.z,0x86ccff,3);return 1},land(m){return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);X.frag(x,y,z,{n:5,mat:0,a,wd:1.2,v:5,s:.08});after(u,'cold',3,1.3);if(D.phys){gore(u,a,y,.8);return 1}const n=few(4),p=rf(0,6),s=Math.min(1.6,u.sc||1);for(let i=0;i<n;i++){const b=p+i/n*TAU;X.spike(u.x+S_(b)*.5*s,u.z+C_(b)*.5*s,{h:rf(1.1,1.7)*s,w:.22*s,a:b,tl:rf(-.12,.2),life:1.6,d:.08+i*.015})}return 1},
 boom(s,l,x,z){const R=3.3;for(let j=0;j<3;j++){const n=few([5,9,12][j]),r=R*[.28,.62,.95][j],p=rf(0,6);for(let i=0;i<n;i++){const b=p+(i+rf(-.2,.2))/n*TAU,X_=x+S_(b)*r,Z=z+C_(b)*r;if(G.m.at(X_,Z))X.spike(X_,Z,{h:[2.1,1.7,1.15][j]*rf(.75,1.2),w:[.42,.33,.25][j]*rf(.8,1.2),a:b,tl:[.16,.42,.72][j]+rf(-.1,.1),life:1.6,d:j*.055+rf(0,.025)})}}X.spike(x,z,{h:3.1,w:.62,life:1.8});tongues('cold',x,.35,z,R*1.35,11,.6,{c:ICEC,up:.03,life:.55});X.smoke(x,.35,z,{n:10,r:.7,v:R*1.5,s:1.9,c:0xc4d8e6,al:.5,up:.1,life:1.6});X.frag(x,1,z,{n:16,mat:0,v:8,up:1,s:.13,life:1.3});X.decal('frost',x,z,{r:R*1.25,glow:.6,life:6});X.ring(x,z,{r:R*1.4,c:0xcfe8f6,glow:.7,life:.42});X.glow(x,1,z,{s:2.2,c:0xcfeaff,life:.13,al:.8});X.motes(x,.5,z,{n:16,r:R*.8,up:.6,c:0xdcf2ff,life:1.8,w:.016});X.shock(x,.9,z,R*1.4,1.2);X.light(x,2.2,z,0x9fdcff,10,.6);PK(x,z,1,'cold',0);return 1}});
/* ═══ 몸놀림 ═══ */
/* 10 속내 보기: 등불 같은 빛이 땅을 훑고, 드러난 놈마다 빛이 내리꽂히며 몸의 틈이 비침 */
const LAMP=0xffdc98;
B(10,{gather(s,T_){const H=G.H;suck(H.x,1.6,H.z,1.3,6,LAMP,T_*.2);X.motes(H.x,1.5,H.z,{n:6,r:.3,c:LAMP,up:.4,life:.5});return 1},
 cast(s,l,H,x,z){const R=Math.min(9,rOf(s,l));JC(1,'holy');X.ring(x,z,{r:R,c:LAMP,glow:1.1,life:.7});X.ring(x,z,{r:R*.6,c:LAMP,glow:.6,life:.55});X.motes(x,.2,z,{n:16,r:R*.6,up:1.1,c:LAMP,life:1.5});X.shaft(H.x,H.z,{r:.9,h:5,c:LAMP,al:.6,life:.7});for(const u of NEARR(x,z,rOf(s,l)+.5,few(9))){const d=Math.hypot(u.x-x,u.z-z)*.03,y=Math.min(1.7,u.sc||1);X.shaft(u.x,u.z,{r:.75*y,h:6.5,c:LAMP,al:.5,life:1.1,d});X.decal('haze',u.x,u.z,{r:1.1*y,c:LAMP,glow:.9,life:2.4,d});X.glow(u.x,1.1*y,u.z,{s:1,c:LAMP,life:.2,al:.6,d});X.motes(u.x,.3,u.z,{n:5,r:.4,up:1.8,c:LAMP,life:1.1,d})}X.light(x,2.4,z,0xffe0a8,8,.6);return 1}});
/* 11·12·14·15·17·19 는 늘 걸려 있는 것이라 일이 생긴 순간에만 짧게 드러남 (아래 이어 붙이는 곳) */
/* 13 느린 화살막: 넋살 여럿이 날아들다 허공에서 멎음. 그 뒤로 적이 쏜 것마다 물속처럼 물결이 끌림 */
const SLOW=0x9cc8f0,GH=[];for(let i=0;i<(LOW?5:8);i++)GH.push({q:null,t:9,a:0,x:0,z:0,y:1,m:0});
const ghR=k=>7-4.6*(1-Math.pow(1-k,3)),ghT=(g,dt)=>{if(!g.q)return;g.t+=dt;const k=Math.max(0,g.t),T_=1.25;if(k>=T_){const r=ghR(1);X.motes(g.x+S_(g.a)*r,g.y,g.z+C_(g.a)*r,{n:4,r:.3,c:0xcfe4ff,up:-.3,life:.9});g.q.visible=false;g.q=null;return}const r=ghR(Math.min(1,k/.55)),q=g.q,a=g.a+3.14;q.position.set(g.x+S_(g.a)*r,g.y-Math.max(0,k-.8)*.5,g.z+C_(g.a)*r);q.rotation.set(Math.max(0,k-.6)*.6,a,k*2);q.scale.setScalar(k>1?Math.max(.01,(T_-k)*3.4):.85);if(k<.5&&(g.m+=dt)>.05){g.m=0;const r2=r+1.5;mark('soul',g.x+S_(g.a)*r2,g.y,g.z+C_(g.a)*r2,q.position.x,g.y,q.position.z,{w:.22,c:SLOW,life:.5})}};
B(13,{gather(s,T_){const H=G.H;X.motes(H.x,1.2,H.z,{n:6,r:.7,c:SLOW,up:.2,life:.6});return 1},
 cast(s,l,H,x,z){JC(1,'mag');for(let j=0;j<3;j++){X.ring(x,z,{r:2.6+j*2.6,c:SLOW,glow:.9-.2*j,life:.9+.35*j,d:j*.1});X.air(x,1.1,z,{s:2+j*1.6,c:SLOW,al:.3,life:.7+.2*j,d:j*.1,flat:1})}for(let i=0;i<few(8);i++){const a=i*.785;X.slash(x,.6+i%3*.5,z,{r:2+i*.45,rot:a,el:'wind',c:0xa8c4dc,al:1.5,life:.75,w:.8,d:i*.03})}X.motes(x,.4,z,{n:22,r:5,h:1.6,up:.15,c:0xcfe4ff,life:2.2,w:.02});X.smoke(x,.3,z,{n:5,r:2.4,v:1,s:1.9,c:0x8aa4b8,al:.3,up:.05,life:1.6});for(let i=0;i<GH.length;i++){const g=GH[i];if(g.q)g.q.visible=false;g.q=mesh(0);g.a=i/GH.length*TAU+rf(-.15,.15);g.x=x;g.z=z;g.y=rf(.9,1.7);g.t=-i*.02;ghT(g,0)}X.light(x,2,z,SLOW,6,.7);return 1}});
/* 16 허깨비: 짚과 종이로 만든 가짜 몸. 부적이 돌며 감싸 사람 꼴이 됨 */
const PAPR=0xe0d2ac;
const poof=(x,z,k)=>{DU(x,.7,z,{n:7*k,r:.4,v:1.8,s:1.2,c:0xb8b0a0,al:.7,up:.9,life:1,b:.8});PP(x,1,z,{n:12*k,v:2.6,up:2.6,life:1.6,s:.15});X.drops(x,1,z,{n:10*k,v:3.4,up:1,c:0xb09858,w:.022,life:.9})};
B(16,{gather(s,T_){const H=G.H;PP(H.x,1.2,H.z,{n:2,v:.8,up:.8,life:.7});return 1},
 cast(s,l,H,x,z){const p=G.pets.find(p=>p.k==='decoy'&&!p.dead&&p.t>0)||{x,z},y=hgt(p.x,p.z);JC(2,'mag');poof(p.x,p.z,1);for(let i=0;i<3;i++)sash(p.x,y+.15,p.z,1.15-.15*i,2.1,i*2.1,9,{w:.10,c:PAPR,life:1.05,d:i*.05});for(let i=0;i<few(8);i++){const a=i*.785;PP(p.x+S_(a)*.9,.3+i*.2,p.z+C_(a)*.9,{n:1,v:.5,up:1.2,s:.17,life:1.2,d:i*.02})}X.decal('seal',p.x,p.z,{r:1.35,c:0xd8c8a0,glow:.5,life:1.6});X.glow(p.x,1.1,p.z,{s:1.3,c:0xd8e0c8,life:.16,al:.5});PK(p.x,p.z,.3,'mag',0);return 1}});
/* 18 선녀 부르기: 달빛이 꽂히고 날개옷 자락이 감돌며 내려섬. 발이 닿는 순간 땅이 울림 */
const SILK=0xdcebf6,MOON=0xc4dcff;
B(18,{gather(s,T_){const H=G.H;X.motes(H.x,1.6,H.z,{n:8,r:.8,c:MOON,up:1.4,life:.8});X.shaft(H.x,H.z,{r:.6,h:4,c:MOON,al:.5,life:.5});suck(H.x,1.7,H.z,1.8,6,MOON,T_*.25);return 1},
 cast(s,l,H,x,z){const p=G.pets.find(p=>p.k==='valk'&&!p.dead)||{x,z},X_=p.x,Z=p.z,y=hgt(X_,Z);JC(3,'holy');X.shaft(X_,Z,{r:1.8,h:11,c:MOON,al:.8,life:1.5});X.shaft(X_,Z,{r:.8,h:11,c:0xf0f6ff,al:.55,life:.9});for(let i=0;i<5;i++)sash(X_,y+.25,Z,i<3?1.9:1.2,i<3?4.4:3.2,i*2.1,8.5-i*.6,{al:.8,w:i<3?.17:.11,c:[SILK,0xa8c8e8,0xf2e6d8][i%3],life:1.5,d:i*.05})
  PP(X_,1.8,Z,{n:11,kd:'feat',c:0xe8eef4,s:.20,r:1,v:2,up:1.6,life:1.9});X.motes(X_,.3,Z,{n:22,r:1.3,h:2.4,up:1.2,c:0xdce8ff,life:1.8,w:.02});X.glow(X_,1.3,Z,{s:1.9,c:MOON,life:.18,al:.7});X.light(X_,2.4,Z,MOON,10,.9);
  later(()=>{if(!G.m||p.dead)return;const x=p.x,z=p.z;PK(x,z,.9,'holy',0);X.ring(x,z,{r:4.2,c:MOON,glow:1,life:.6});X.decal('seal',x,z,{r:2,c:MOON,glow:.9,life:1.8});X.decal('crack',x,z,{r:2,glow:0,life:3.4});tongues('soul',x,.3,z,3,8,.34,{c:MOON,up:.06,life:.55,al:.7});DS(x,z,{r:1.8,n:11});X.smoke(x,.3,z,{n:6,r:.5,v:4,s:1.6,c:0xb0c0d0,al:.42,up:.15,life:1.3});PP(x,.4,z,{n:7,kd:'feat',c:0xe8eef4,s:.18,v:4,up:3,life:1.6});X.shock(x,.8,z,4.2,1.2)},.30);return 1}});
/* ═══ 창 기술 ═══ */
/* 치는 때에 맞춤 */
const beats=(T_,n,o,hit)=>{const g=G.H.act;for(let q=0;q<n;q++)later(()=>{const H=G.H;if(H.dead||n>1&&q&&H.act!==g)return;hit(q,H.ry)},Math.max(.01,T_*(q+o)/n));return 1};
let AD=99;const aim_=(tg,a)=>{const H=G.H,d=tg&&!tg.dead?Math.hypot(tg.x-H.x,tg.z-H.z):99,ok=d<4.5;AD=ok?d+.45:99;return ok?Math.atan2(tg.x-H.x,tg.z-H.z):a};
/* 찌른 자국: 쇳빛 심과 찢긴 공기 */
const stab=(a,y,len,w,o={})=>{const H=G.H,x=H.x+S_(a)*.35+C_(a)*(o.sd||0),z=H.z+C_(a)*.35-S_(a)*(o.sd||0);thrust('steel',x,y,z,a,len,{w,c:o.c||0xe4e8ee,al:o.al||1.25,life:o.life||.26});thrust('steel',x,y+.01,z,a,len*.96,{w:w*.34,c:0xfff6e6,al:1.3,life:(o.life||.26)*.8,d:.01});const r=Math.min(len-.6,AD-.35);return[x+S_(a)*r,z+C_(a)*r]};
/* 창끝 둘레로 벌어지는 공기 고리 */
const cone=(x,y,z,a,r,n,c)=>{for(let i=0;i<n;i++)X.air(x+S_(a)*i*.55,y,z+C_(a)*i*.55,{s:r*(1-.2*i),c,al:.5,life:.2,d:i*.025})};
/* 20 연속 찌르기: 높낮이가 다른 세 번, 마지막이 가장 깊음 */
const TS=0x464a50,TB=0x34426c;B(20,{swing(s,tg,T_){trailFor(G.H.o,TS);return beats(T_,3,.36,(q,r)=>{const a=aim_(tg,r),f=q===2,y=[1.35,.95,1.18][q],[x,z]=stab(a+[.07,-.07,0][q],y,f?4.2:3.5,f?.60:.42,{life:.34,sd:[.16,-.16,0][q]});if(f){cone(x,y,z,a,.95,2,0xe8e4dc);PK(x,z,.3,'phys',0,a)}X.sparks(x,y,z,{n:f?12:5,a,wd:.35,v:10,life:.26});DU(G.H.x,.15,G.H.z,{n:2,a:a+3.14,wd:.8,v:3,s:.9,al:.7,life:.6});if(f)DU(x,.3,z,{n:4,a,wd:.5,v:4,s:1,al:.7,up:.6,life:.7})})},
 hit(u,D,t,x,y,z,a){took(u,a,y);gore(u,a,y,.9);X.cut(x,y,z,1,rf(-.4,.4),{w:.08,c:0xfff0dc,life:.16});return 1}});
/* 번개 창 공통 */
const BLU=0xa4c0ff,zap=(a,y,len,w,k)=>{const H=G.H,x=H.x+S_(a)*.4,z=H.z+C_(a)*.4,p=stab(a,y,len,w*.7,{c:0xc8d6f4,al:1});thrust('ltn',x,y,z,a,len*1.08,{w:w*1.5,c:BLU,life:.26,al:1.2});for(let i=0;i<few(2+k);i++){const b=a+rf(-.5,.5);X.bolt(p[0]-S_(a)*.6,y,p[1]-C_(a)*.6,p[0]+S_(b)*rf(.5,1.3)*k,rf(.1,1.8),p[1]+C_(b)*rf(.5,1.3)*k,{w:.07,jag:.15,br:1,life:rf(.12,.24),c:BLU,d:rf(0,.05)})}X.glow(p[0],y,p[1],{s:.9*k,c:BLU,life:.1,al:.8});X.sparks(p[0],y,p[1],{n:9*k,a,wd:.6,v:10,c:0xcfe0ff,life:.35});X.light(p[0],y+.5,p[1],0x9cbcff,5+k*2,.2);return p};
const _t=new T.Vector3(),crk=k=>{const H=G.H,w=H.o&&H.o.wp,t=w&&w.userData&&w.userData.tip;if(!t)return;w.updateWorldMatrix(true,false);_t.copy(t).applyMatrix4(w.matrixWorld);X.bolt(_t.x,_t.y,_t.z,_t.x+rf(-.5,.5)*k,_t.y+rf(-.5,.4)*k,_t.z+rf(-.5,.5)*k,{w:.055,jag:.18,br:1,life:.12,c:BLU});X.sparks(_t.x,_t.y,_t.z,{n:2,v:3,c:0xcfe0ff,life:.25,w:.013});X.glow(_t.x,_t.y,_t.z,{s:.4*k,c:BLU,life:.08,al:.6})};
const charge=(T_,n,k)=>{const g=G.H.act;n=few(n);for(let i=0;i<n;i++)later(()=>{if(G.H.act===g)crk(k*(.5+.5*i/n))},Math.max(.01,T_*i/n))};
const ltnHit=(u,x,y,z,a,k)=>{took(u,a,y);X.hit('ltn',x,y,z,a,1.15*k);after(u,'ltn',.7*k);gore(u,a,y,.5);const q=LOW?2:3;for(let i=0;i<q;i++){const b=rf(0,TAU),r=rf(.7,1.3)*k;X.bolt(u.x,.5,u.z,u.x+S_(b)*r,.06,u.z+C_(b)*r,{w:.06,jag:.15,br:1,life:rf(.14,.28),c:BLU})}X.decal('scorch',u.x,u.z,{r:.75*k,glow:.3,life:3.5})};
/* 21 벼락 찌르기 */
B(21,{swing(s,tg,T_){trailFor(G.H.o,TB);charge(T_*.38,4,.9);return beats(T_,1,.38,(q,r)=>{const a=aim_(tg,r),p=zap(a,1.18,3.5,.4,1);PK(p[0],p[1],.35,'ltn',0,a)})},hit(u,D,t,x,y,z,a){ltnHit(u,x,y,z,a,1);return 1}});
/* 25 전격 찌르기: 찌른 자리에서 줄기가 땅을 타고 기어감 */
const creep=m=>{/* 땅을 기는 줄기 */if(m.cx_===undefined){m.cx_=m.x;m.cz_=m.z}const d=Math.hypot(m.x-m.cx_,m.z-m.cz_);if(d<.7)return;X.bolt(m.cx_,.16,m.cz_,m.x,.16,m.z,{w:.14,jag:.15,br:1,life:.28,c:BLU});X.sparks(m.x,.15,m.z,{n:1.5,v:3,c:0xcfe0ff,life:.3,w:.013});if(R_()<.35)X.decal('scorch',m.x,m.z,{r:.42,glow:.35,life:2});m.cx_=m.x;m.cz_=m.z};
B(25,{swing(s,tg,T_){trailFor(G.H.o,TB);charge(T_*.38,5,1.2);return beats(T_,1,.38,(q,r)=>{const a=aim_(tg,r),p=zap(a,1.15,3.8,.5,1.35);lash(p[0],p[1],1.9,6,BLU);X.decal('crack',p[0],p[1],{r:1.1,c:BLU,glow:1,life:1.3});X.shock(p[0],.8,p[1],1.8,.7);PK(p[0],p[1],.5,'ltn',0,a)})},
 tick(m){if(m.arrow)return 0;creep(m);return 1},land(m,x,z){if(!body())X.hit('ltn',x,.4,z,0,.6);return 1},hit(u,D,t,x,y,z,a){ltnHit(u,x,y,z,a,D.phys?1.25:.8);return 1}});
/* 28 뇌전 찌르기: 하늘 벼락이 창끝에 얹혀 적에서 적으로 */
B(28,{swing(s,tg,T_){trailFor(G.H.o,TB);const H=G.H;charge(T_*.38,7,1.6);X.bolt(H.x+rf(-1,1),9,H.z+rf(-1,1),H.x+S_(H.ry)*.4,2.1,H.z+C_(H.ry)*.4,{w:.2,jag:.06,br:3,life:.24,c:BLU});lash(H.x,H.z,1.3,5,BLU,{w:.07});JC(3,'ltn');return beats(T_,1,.38,(q,r)=>{const a=aim_(tg,r),p=zap(a,1.18,4.4,.66,1.8);thrust('ltn',G.H.x,1.5,G.H.z,a+.12,4.2,{w:.6,c:BLU,life:.3});thrust('ltn',G.H.x,.8,G.H.z,a-.12,4.2,{w:.6,c:BLU,life:.3,d:.03});X.strike(p[0],p[1],.95,BLU);lash(p[0],p[1],2.6,8,BLU);X.shock(p[0],1,p[1],2.8,1.1);PK(p[0],p[1],.9,'ltn',0,a)})},hit(u,D,t,x,y,z,a){ltnHit(u,x,y,z,a,1.5);return 1}});
/* 23 꿰어 찌르기: 온몸의 무게를 실은 한 번. 뒤로 피가 부챗살처럼 뿜고 땅이 패임 */
B(23,{swing(s,tg,T_){trailFor(G.H.o,TS);const H=G.H,a0=aim_(tg,H.ry),[x,y,z]=ixHand(-.3,1.15);suck(x,y,z,1.6,9,0xe4dccc,T_*.15);DS(H.x,H.z,{r:.9,n:6});X.decal('crack',H.x,H.z,{r:1,glow:0,life:2.5});JC(2);return beats(T_,1,.38,(q,r)=>{const a=aim_(tg,r),p=stab(a,1.15,5,.72,{life:.38,al:1.4});for(const g of[.16,-.16])thrust('steel',H.x+S_(a)*.5,1.15,H.z+C_(a)*.5,a+g,4,{w:.26,c:0xb8b0a4,al:1,life:.34});cone(H.x+S_(a)*2,1.15,H.z+C_(a)*2,a,1.35,4,0xe8e0d4);for(let i=0;i<few(5);i++){const d=1+i*.85,X_=H.x+S_(a)*d,Z=H.z+C_(a)*d;X.decal('crack',X_,Z,{r:.95+.1*i,c:0xff9a50,glow:.45,life:4,d:i*.015});for(const g of[1,-1])DU(X_,.2,Z,{s:1.25,a:a+g*1.2,wd:.2,v:3.6,al:.85,up:.6,life:.95,d:i*.015})}X.frag(p[0],.3,p[1],{n:9,mat:1,a,wd:.6,v:6,up:1,s:.1});X.sparks(p[0],1.15,p[1],{n:20,a,wd:.4,v:14,life:.42,w:.026});X.glow(p[0],1.15,p[1],{s:1.1,c:0xffd8a8,life:.09,al:.7});X.shock(p[0],1,p[1],2.6,1.2);PK(p[0],p[1],.8,'phys',0,a)})},
 hit(u,D,t,x,y,z,a){took(u,a,y);gore(u,a,y,2.2);const bc=bcOf(u);if(bc){X.drops(u.x+S_(a)*.3,y,u.z+C_(a)*.3,{n:16,a,wd:.2,v:11,up:.3,c:bc,w:.05});thrust('pois',u.x,y,u.z,a,2.6,{w:.5,c:bc,life:.4,al:.9})}return 1}});
/* 27 둘러 찌르기: 한 놈씩 돌아가며. 바람 고리가 몸을 감쌈 */
B(27,{swing(s,tg,T_){trailFor(G.H.o,TS);const H=G.H,n=cntOf(s.n,Math.max(1,skl(27)));DS(H.x,H.z,{r:1,n:7});X.slash(H.x,.5,H.z,{r:2.2,rot:H.ry,el:'wind',c:0xd8d0c4,al:2,life:.4});JC(2);return beats(T_,n,.52,(q,a)=>{trailFor(G.H.o,TS);const y=q%2?.95:1.3,e=q===n-1,p=stab(a,y,e?4.4:3.5,e?.6:.42,{sd:q%2?.14:-.14});X.slash(H.x,.7+.25*(q%3),H.z,{r:2.1,rot:a+1.5,el:'wind',c:0xd8d0c4,al:2.2,life:.36,w:.9});X.slash(H.x,1.1,H.z,{r:1.5,rot:a-1,c:0xc8ccd4,al:1.7,life:.2,w:.5,roll:rf(-.3,.3)});X.sparks(p[0],y,p[1],{n:7,a,wd:.4,v:11,life:.28});X.air(p[0],y,p[1],{s:.8,c:0xe8e0d4,al:.45,life:.16});DU(H.x+S_(a)*.8,.15,H.z+C_(a)*.8,{n:2,a:a+1.2,wd:.4,v:3.6,s:.8,al:.6,life:.6});if(e){X.ring(H.x,H.z,{r:3.4,c:X.dustC(),glow:.3,life:.45});DS(H.x,H.z,{r:1.9,n:9});PK(p[0],p[1],.6,'phys',0,a)}})},
 hit(u,D,t,x,y,z,a){took(u,a,y);gore(u,a,y,1.25);X.cut(x,y,z,1.5,rf(-.6,.6),{w:.11,c:0xfff0dc,life:.18});X.sparks(x,y,z,{n:6,a,wd:.7,v:9,life:.3});return 1}});
/* 22 독창: 삼베에서 독이 뚝뚝 떨어지고 지난 길에 탁한 김이 깔림 */
const VEN=0x8f9254,DVE=0x56542e,OOZ=0x8a8f34,OIL=0x6c6e22;
B(22,{draw(H,k){const[x,y,z]=ixHand(.2,1.7);X.drops(x,y,z,{n:2,v:.7,up:.1,c:OOZ,w:.03,life:.6});X.smoke(x,y,z,{s:.5,c:VEN,al:.42,up:-.3,life:.6})},
 mis(m){wear_(m,22,1.05)},cast(){const[x,y,z,a]=loose(1,0xc4cca0);thrust('pois',x,y,z,a,2.6,{w:.5,c:VEN,life:.45});X.drops(x,y,z,{n:10,a,wd:.45,v:5.5,up:.3,c:OOZ,w:.036});JC(1,'pois');return 1},
 tick(m){m.q.rotation.z=m.t*9;tail(m,'pois',4.2,.66,0xa8ac5c,1.4);if(every(m,.9)){X.smoke(m.x,m.y-.2,m.z,{s:.8,c:VEN,al:.5,up:-.2,life:1});X.drops(m.x,m.y,m.z,{n:2,v:1,up:.1,c:OOZ,w:.036,life:.8});if(R_()<.6)X.decal('ooze',m.x,m.z,{r:rf(.45,.75),c:0x7c8030,glow:.4,life:3})}return 1},
 land(m,x,z){if(!seat(m,x,z,2.4))X.hit('pois',x,m.y,z,0,1.1);return 1},
 field(f,dt){f.v1=(f.v1||0)+dt;if(f.v1<.34)return 1;f.v1=0;const a=rf(0,TAU),r=R_()*f.r*.8;X.smoke(f.x+S_(a)*r,.3,f.z+C_(a)*r,{s:1.15,c:VEN,al:.42,up:.22,life:1.3});if(R_()<.3)X.motes(f.x+S_(a)*r,.1,f.z+C_(a)*r,{n:1,c:0xb0b860,up:.7});return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);thrust('pois',x-S_(a)*.4,y,z-C_(a)*.4,a,2.6,{w:.75,c:0xa8ac5c,life:.5});tongues('pois',u.x,.5,u.z,1.7,6,.5,{c:VEN,life:.6});X.hit('pois',x,y,z,a,1.5);DU(u.x,.5,u.z,{n:5,r:.35,v:1.8,s:1.15,c:0x8a8c48,al:.55,up:.8,life:1.5,b:.7});X.drops(x,y,z,{n:16,v:5,up:1.2,c:OOZ,w:.05,life:.9});X.light(x,y+.4,z,0xb0a850,6,.4);gore(u,a,y,.9);after(u,'pois',2.4);X.decal('ooze',u.x,u.z,{r:1,c:0x7c8030,glow:.5,life:4});return 1}});
/* 24 번개창: 손을 떠나면 창이 굵은 번개로 바뀌어 줄지은 적을 꿰뚫음 */
B(24,{draw(H,k){crk(1+k*.5)},
 mis(m){wear_(m,24,1.1)},cast(){const H=G.H,[x,y,z,a]=loose(1.1,0xc4d4f8);for(let i=0;i<few(4);i++){const b=a+rf(-.9,.9);X.bolt(x,y,z,x+S_(b)*rf(.8,1.6),rf(.2,2),z+C_(b)*rf(.8,1.6),{w:.08,jag:.14,br:1,life:.18,c:BLU,d:i*.015})}X.glow(x,y,z,{s:1.2,c:BLU,life:.1,al:.8});X.sparks(x,y,z,{n:12,a,wd:.5,v:11,c:0xcfe0ff,life:.35});X.light(x,y+.4,z,0x9cbcff,7,.2);JC(1,'ltn');PK(x,z,.35,'ltn',0,a);for(let q=0;q<4;q++)later(()=>{if(!G.m)return;for(let i=0;i<2;i++){const d=rf(1.5,8),X_=x+S_(a)*d,Z=z+C_(a)*d,b=a+rf(-.7,.7);if(G.m.at(X_,Z)===1){X.bolt(X_,.1,Z,X_+S_(b)*rf(.8,1.6),.08,Z+C_(b)*rf(.8,1.6),{w:.075,jag:.16,br:1,life:.24,c:BLU});X.sparks(X_,.15,Z,{n:2,v:4,up:1,c:0xcfe0ff,life:.35,w:.014})}}},.22+q*.17);return 1},
 tick(m){tail(m,'ltn',7.5,.62,BLU,1.35);if(every(m,1)){const a=Math.atan2(m.vx,m.vz),s=R_()<.5?1:-1;X.bolt(m.x,m.y,m.z,m.x+C_(a)*s*rf(.4,1.2)-S_(a),.08,m.z-S_(a)*s*rf(.4,1.2)-C_(a),{w:.07,jag:.14,br:1,life:.2,c:BLU});X.sparks(m.x,m.y,m.z,{n:2,v:4,c:0xcfe0ff,life:.35,w:.015});X.decal('scorch',m.x,m.z,{r:.5,glow:.45,life:2.6,al:.85});/* 지난 길에 잠깐 남는 줄기 */X.bolt(m.x-S_(a)*2.2,m.y,m.z-C_(a)*2.2,m.x,m.y,m.z,{w:.12,jag:.08,br:0,life:.3,c:BLU})}ixLit(m.x,m.y,m.z,0x9cbcff,3);return 1},
 land(m,x,z){if(!body()){X.blast('ltn',x,m.y,z,1.1);X.decal('scorch',x,z,{r:.8,glow:.4,life:3})}return 1},
 hit(u,D,t,x,y,z,a){ltnHit(u,x,y,z,a,1.35);thrust('ltn',x-S_(a)*.6,y,z-C_(a)*.6,a,2.8,{w:.7,c:BLU,life:.24});X.glow(x,y,z,{s:1.3,c:BLU,life:.1,al:.85});X.light(x,y+.5,z,0x9cbcff,7,.2);X.shock(x,y,z,1.3,.5);return 1}});
/* 26 역병창: 호리병이 깨지며 검푸른 독안개가 부풀어 오르고 파리 떼가 끓음 */
const flies=(x,z,r,n)=>{n=few(n);for(let i=0;i<n;i++){const a=rf(0,TAU),q=r*Math.sqrt(R_()),b=a+1.571;X.drops(x+S_(a)*q,rf(.6,1.7),z+C_(a)*q,{n:1,a:b,wd:.6,v:3.2,up:.9,c:0x0c0e08,w:.024,life:.6,d:rf(0,.3)})}};
B(26,{draw(H,k){const[x,y,z]=ixHand(.2,1.7);X.smoke(x,y,z,{s:.42,c:DVE,al:.34,up:.3,life:.5});X.drops(x,y,z,{n:2,v:.8,up:.1,c:OIL,w:.035,life:.6})},
 mis(m){wear_(m,26,1.1)},cast(){const[x,y,z,a]=loose(1.2,0xb4c090);X.smoke(x+S_(a)*.5,y,z+C_(a)*.5,{n:4,a,wd:.5,v:4.5,s:.8,c:DVE,al:.5,life:.7});X.drops(x,y,z,{n:12,a,wd:.6,v:6,up:.5,c:OIL,w:.04});JC(1,'pois');return 1},
 tick(m){m.q.rotation.z=m.t*12;tail(m,'pois',2.6,.34,0x8a8c48,1);/* 터진 주머니에서 새는 고름: 지나간 길에 독기가 장막처럼 처지고 방울이 땅에 얼룩짐 */if(every(m,.7)){DU(m.x,m.y-.15,m.z,{s:.85,c:0x868a4a,al:.62,up:-.55,life:1.5});X.drops(m.x,m.y,m.z,{n:3,a:Math.atan2(m.vx,m.vz),wd:.5,v:2.4,up:.1,c:OOZ,w:.05,life:.8});X.decal('ooze',m.x+rf(-.2,.2),m.z+rf(-.2,.2),{r:rf(.25,.45),c:0x7c8030,glow:.3,life:4,d:.25})}return 1},land(m){return 1},
 hit(u,D,t,x,y,z,a){took(u,a,y);X.hit('pois',x,y,z,a,1.2);after(u,'pois',3,1.35);if(D.phys)gore(u,a,y,1);return 1},
 boom(s,l,x,z){const R=3.3;/* 자루에 매단 옹이가 깨지고 고름이 쏟아짐 */X.frag(x,.9,z,{n:11,mat:1,c:0x6e5230,v:5.5,up:1.2,s:.10,life:1.2});X.drops(x,.8,z,{n:26,v:4.6,up:1.4,c:OOZ,w:.065,life:1});X.decal('ooze',x,z,{r:R*.55,c:0x7c8030,glow:.6,life:6});
  /* 무거운 독기가 먼저 솟았다가 가라앉아 땅을 기며 굴러 퍼짐 */DU(x,.8,z,{n:4,r:.3,s:1.1,v:1.2,c:0x9a9c50,al:.75,up:2,life:.9});for(let w=0;w<2;w++){const n=few(w?8:11);for(let i=0;i<n;i++){const b=(i+rf(-.3,.3))/n*TAU;DU(x+S_(b)*.4,.3+w*.25,z+C_(b)*.4,{a:b,wd:.08,v:R*(w?1.5:2.5),s:w?1.3:1.5,c:w?0x6a6a38:0x8a8e48,al:.62,up:.06,life:2-.3*w,drag:2.4,d:.06+w*.2})}}
  /* 닿은 풀이 시들어 부스러짐 */X.paper(x,.3,z,{n:9,r:R*.6,kd:'leaf',c:0x3e3820,v:1.6,up:1.6});for(let i=0;i<few(7);i++){const b=rf(0,TAU),q=R*rf(.4,1);X.decal('ooze',x+S_(b)*q,z+C_(b)*q,{r:rf(.3,.7),c:0x7c8030,glow:.4,life:5,d:q*.09})}X.air(x,.9,z,{s:1.6,life:.2,al:.4});X.shock(x,.8,z,R,.8);X.light(x,1.4,z,0xa8a860,4.5,.4);flies(x,z,R,14);PK(x,z,.7,'pois',0);return 1},
 field(f,dt){if(!f.vd){f.vd=f.t;f.va=rf(0,6);X.decal('ooze',f.x,f.z,{r:f.r*.9,c:0x7c8030,glow:.45,life:f.t+1})}const L=Math.min(1,f.t/f.vd*1.6);/* 구름이 통째로 느리게 돌며 엷어짐 */f.v1=(f.v1||0)+dt;if(f.v1<.07)return 1;f.v1=0;f.va+=.11;for(let j=0;j<2;j++){const a=f.va*(j?-.7:1)+j*3.1+rf(-.5,.5),r=f.r*(j?rf(.5,.95):rf(.1,.55)),x=f.x+S_(a)*r,z=f.z+C_(a)*r;DU(x,.3+j*.1,z,{s:rf(1,1.5),a:a+(j?-1.57:1.57),wd:.2,v:1.1,c:R_()<.35?0x5e5e34:0x868a48,al:.72*L,up:.2,life:1.4})}const a=rf(0,TAU),r=Math.sqrt(R_())*f.r*.85,x=f.x+S_(a)*r,z=f.z+C_(a)*r,q=R_();/* 고름이 부글거림 */if(q<.4){X.drops(x,.08,z,{n:3,v:1.1,up:2.2,c:OOZ,w:.045,life:.7});X.motes(x,.1,z,{n:1,c:0xb0b860,up:.8})}else if(q<.6)flies(f.x,f.z,f.r*.8,2);return 1}});
/* 29 벼락 폭풍창: 당파가 땅에 박혀 번개를 부르고, 줄기가 사방으로 기어 나감 */
const TR={t:0,x:0,z:0,q:0};/* 박힌 당파 둘레의 번개 */
B(29,{draw(H,k){crk(1.5+k);suck(H.x+S_(H.ry)*.2,1.9,H.z+C_(H.ry)*.2,1.7,3,0xbcd0ff,.02);if(k<.5)lash(H.x,H.z,1.2,4,BLU,{w:.06})},
 mis(m){if(m.arrow)wear_(m,29,1.2)},cast(){const[x,y,z,a]=loose(1.6,0xc4d4f8);for(let i=0;i<few(6);i++){const b=a+rf(-1.3,1.3);X.bolt(x,y,z,x+S_(b)*rf(1,2.2),rf(.1,2.4),z+C_(b)*rf(1,2.2),{w:.10,jag:.13,br:1,life:.22,c:BLU,d:i*.012})}X.glow(x,y,z,{s:1.1,c:BLU,life:.1,al:.6});X.sparks(x,y,z,{n:18,a,wd:.6,v:13,c:0xcfe0ff,life:.42});X.shock(x,y,z,2.2,.9);X.light(x,y+.4,z,0x9cbcff,9,.25);JC(3,'ltn');return 1},
 tick(m){if(!m.arrow){creep(m);return 1}m.q.rotation.z=m.t*14;tail(m,'ltn',6,.72,BLU,.8);tail(m,'ltn',3.4,.3,0xd8e4ff,.6,1);if(every(m,.85)){const a=rf(0,TAU);X.bolt(m.x,m.y,m.z,m.x+S_(a)*rf(.8,1.8),.07,m.z+C_(a)*rf(.8,1.8),{w:.09,jag:.14,br:1,life:.24,c:BLU});X.sparks(m.x,m.y,m.z,{n:3,v:5,c:0xcfe0ff,life:.35});X.decal('scorch',m.x,m.z,{r:.6,glow:.5,life:3})}ixLit(m.x,m.y,m.z,0x9cbcff,4);return 1},
 land(m,x,z){if(!m.arrow&&!body())X.hit('ltn',x,.4,z,0,.6);return 1},
 hit(u,D,t,x,y,z,a){ltnHit(u,x,y,z,a,D.phys?1.35:.95);return 1},
 boom(s,l,x,z){X.strike(x,z,.85,BLU);lash(x,z,3.4,11,BLU,{w:.11});tongues('ltn',x,.5,z,3.6,5,.6,{c:BLU,up:0,life:.3,al:.45});const n=few(5),p=rf(0,6);for(let i=0;i<n;i++){const a=p+i/n*TAU,r=rf(1.4,2.4),X_=x+S_(a)*r,Z=z+C_(a)*r,d=.10+i*.07;X.bolt(X_+rf(-1.6,1.6),11,Z+rf(-1.6,1.6),X_,0,Z,{w:.24,jag:.06,br:3,life:.24,c:BLU,d});X.decal('scorch',X_,Z,{r:.8,glow:.5,life:4,d});X.sparks(X_,.15,Z,{n:6,v:7,up:1,c:0xcfe0ff,life:.4,d});X.glow(X_,.4,Z,{s:.8,c:BLU,life:.1,al:.6,d})}X.decal('crack',x,z,{r:2.5,c:BLU,glow:1.1,life:2.4});X.decal('scorch',x,z,{r:2.1,glow:.5,life:6});X.frag(x,.3,z,{n:12,mat:1,v:7,up:1.4,s:.13,life:1.2});DU(x,.3,z,{n:6,r:.5,v:4,s:1.5,c:0x6c7080,al:.55,up:.4,life:1.2});X.light(x,2.6,z,0xa8c4ff,6,.55);X.shock(x,.9,z,4.2,1.4);PK(x,z,.9,'ltn',0);/* 당파가 땅에 박혀 남음 */const a=Math.atan2(x-G.H.x,z-G.H.z);stick(29,x,1.15,z,a,null,1.7,1.25,1.25);TR.t=1.5;TR.x=x;TR.z=z;TR.q=0;return 1}});
/* ═══ 이어 붙이는 곳 ═══ */
/* 시험 때 이 파일을 다시 불러도 겹겹이 감싸지 않음 */
const OR=X.amaO||(X.amaO={missile,doSk,meleeHit,skTick,ringP,hurt});
/* 모으는 동안: 활을 당기고 창을 치켜듦. 화살과 투창은 바탕 층에 모임이 없어 여기서 부름 */
doSk=function(i,x,z,tg){LKT.u=tg&&!tg.dead?tg:null;const f=OR.doSk,r=f(i,x,z,tg);if(r!==1||i<0||!G.c||G.c.cls!==0||!D_[i])return r;const a=G.H.act;if(!a)return r;const n=few(5),T_=a.T*(HERO[0].sk[i].k==='strafe'?.12:.34);for(let q=0;q<n;q++)later(()=>{const H=G.H;if(H.dead||H.act!==a)return;try{D_[i](H,(q+1)/n)}catch(e){fxErr(e)}},Math.max(.005,T_*q/n));return r};
/* 창이 닿는 순간 바탕 층을 끄고 이 기술의 것만 */
meleeHit=function(s,l,tg,q){return s&&s.vx&&s.vx.ama?withSk(s,()=>OR.meleeHit(s,l,tg,q)):OR.meleeHit(s,l,tg,q)};
/* 보통 화살과 창도 같은 모형으로. 꿰뚫기(15)가 있으면 놓을 때 촉이 번뜩이고, 관통(19)은 뚫고 나간 자리에 구멍이 보임 */
const EY={t:-9,d:0},CR_={t:-9};
missile=function(o){const m=OR.missile(o);if(!o.arrow||o.src!==G.H||!G.c||G.c.cls!==0)return m;if(!m.sk)wear_(m,m.look==='spear'?'j':'b',1.1);if(!m.fw&&AMC(15)&&(!m.sk||m.sk.k!=='strafe'&&HERO[0].sk.indexOf(m.sk)<20)&&G.t-EY.t>.2){EY.t=G.t;EY.d=.022}if(m.pierce>0&&!m.pierceAll){const t=m.tick;m.tick=(m,dt)=>{t&&t(m,dt);const n=m.hit?m.hit.size:0;if(n>(m.pn||0)){m.pn=n;m.pw=1}else if(m.pw&&!m.dead){m.pw=0;through(m)}}}return m};
const through=m=>{const a=Math.atan2(m.vx,m.vz),x=m.x-S_(a)*.9,z=m.z-C_(a)*.9;thrust(m.fw?'soul':'steel',x,m.y,z,a,2.8,{w:.34,c:m.fw?MNL:0xfff0d4,al:m.fw?.9:1.35,life:.26});X.air(x,m.y,z,{s:.85,c:0xffe8c8,al:.6,life:.2});X.sparks(x,m.y,z,{n:7,a,wd:.3,v:12,life:.28})};
/* 급소 찌르기(11): 두 배가 터지면 바늘 같은 빛이 급소를 꿰고 핏줄기가 길게 */
hurt=function(u,D,src,o={}){const r=OR.hurt(u,D,src,o);if(r>0&&D.cr&&src===G.H&&u!==G.H&&!o.quiet&&AMC(11)&&G.t-CR_.t>.05){CR_.t=G.t;try{const a=Math.atan2(u.x-src.x,u.z-src.z),s=Math.min(1.7,u.sc||1),y=1.35*s,bc=bcOf(u);thrust('steel',u.x-S_(a)*1.5,y+.1,u.z-C_(a)*1.5,a,3.6,{w:.15,c:0xffffff,al:1.6,life:.26});X.cut(u.x,y,u.z,1.5*s,1.571,{w:.07,c:0xffe4c0,life:.2});X.glow(u.x-S_(a)*.3,y,u.z-C_(a)*.3,{s:.6,c:0xfff0d8,life:.1,al:.9});if(bc)X.drops(u.x+S_(a)*.3,y,u.z+C_(a)*.3,{n:14,a,wd:.16,v:10,up:.5,c:bc,w:.042})}catch(e){fxErr(e)}}return r};
/* 피하기(12)·흘리기(14)·돌아서기(17): 빗나간 순간에 부르는 고리를 바꿔 그림 */
ringP=function(x,y,z,s,c,d){const H=G.H;if(H&&c===0xffffff&&y===1.1&&x===H.x&&z===H.z&&G.c&&G.c.cls===0){try{if(s===1.1&&d===.18){slip(H.mvn&&AMC(17)?17:12);return}if(s===1.2&&d===.2){slip(H.mv>1&&AMC(17)&&!(R_()<.5&&AMC(14))?17:14);return}}catch(e){fxErr(e)}}return OR.ringP(x,y,z,s,c,d)};
const SP={t:-9,s:1};
const slip=k=>{if(G.t-SP.t<.12)return;SP.t=G.t;const H=G.H,a=H.ry,g=SP.s=-SP.s,x=H.x,z=H.z;
 if(k===12){/* 옆으로 비켜난 자리에 바람 그림자 */for(let i=0;i<3;i++)DU(x-C_(a)*g*(.25+.25*i),.35+.45*i,z+S_(a)*g*(.25+.25*i),{s:.8,a:a-g*1.57,wd:.1,v:1.2,c:0xb8c0c8,al:.5,up:.1,life:.45});X.slash(x,1,z,{r:1.3,rot:a+g*1.2,el:'wind',c:0xd8dce4,al:2.2,life:.32,roll:g*.3});X.slash(x,.5,z,{r:1,rot:a+g*1.6,el:'wind',c:0xd8dce4,al:1.8,life:.36});DU(x,.12,z,{n:3,a:a+g*1.57,wd:.3,v:3,s:.55,al:.55,life:.5})}
 else if(k===14){/* 날아온 것이 비껴 나가며 불똥을 그음 */const b=a+g*1.1;X.line(x+S_(a)*.5+C_(a)*g*.4,1.3,z+C_(a)*.5-S_(a)*g*.4,x+S_(b)*2.4,1.7,z+C_(b)*2.4,{w:.10,c:0xffe8c8,al:.9,life:.24});X.sparks(x+S_(a)*.5,1.3,z+C_(a)*.5,{n:12,a:b,wd:.3,v:9,up:.35,c:0xffcc88,life:.35});X.air(x+S_(a)*.45,1.25,z+C_(a)*.45,{s:.7,c:0xe8ecf4,al:.5,life:.16})}
 else{/* 돌아서기: 뛰던 몸이 한 바퀴 돌며 먼지와 치맛바람이 감김 */for(let i=0;i<3;i++)X.slash(x,.35+.4*i,z,{r:1.25-.12*i,rot:a+i*2.1,el:'wind',c:0xd4ccbc,al:2.2,life:.36,d:i*.03});const n=few(6);for(let i=0;i<n;i++){const b=i/n*TAU;DU(x+S_(b)*.6,.15,z+C_(b)*.6,{s:.6,a:b+1.3,wd:.1,v:2.6,al:.55,life:.55})}PP(x,.2,z,{n:3,kd:'leaf',c:0x6c6444,s:.07,v:2,up:2,life:.9})}};
/* 때마다: 꽂힌 살, 몸에 남은 것, 선녀 자락, 허깨비, 드러난 적, 느려진 것 */
const PE={d:null,q:0,v:0,va:0,s_:[-1,-1],n_:[0,0],c:0,s:0};
skTick=function(dt){OR.skTick(dt);try{amaT(dt)}catch(e){fxErr(e)}};
const amaT=dt=>{if(skM!==G.m){skM=G.m;for(const e of SK){if(e.q)e.q.visible=false;e.q=e.u=null}for(const g of GH){if(g.q)g.q.visible=false;g.q=null}for(const a of AF){a.t=0;a.u=null}TR.t=0;PE.d=null;EY.d=0;LH.u=null}
 for(const e of SK){if(!e.q)continue;e.t-=dt;if(e.u&&e.u.dead&&e.t>.25)e.t=.25;if(e.t<=0){e.q.visible=false;e.q=e.u=null;continue}stk1(e)}
 if(!G.c||G.c.cls!==0)return;lockT(dt);afTick(dt);for(const g of GH)if(g.q)ghT(g,dt);const H=G.H;
 if(EY.d>0&&(EY.d-=dt)<=0){/* 꿰뚫기: 겨눈 줄이 한순간 */const[x,y0,z]=ixHand(.95,1.32,1.05),y=y0,a=H.ry;X.glow(x,y,z,{s:.42,c:0xfff0d0,life:.14,al:.9});X.line(x,y,z,x+S_(a)*4.6,y,z+C_(a)*4.6,{w:.035,c:0xffe2b0,al:.75,life:.2})}
 if(TR.t>0){TR.t-=dt;if((TR.q-=dt)<=0){TR.q=LOW?.11:.075;const a=rf(0,TAU),r=rf(.8,2.2);X.bolt(TR.x,1.7,TR.z,TR.x+S_(a)*r,.07,TR.z+C_(a)*r,{w:.08,jag:.15,br:1,life:.16,c:BLU});if(R_()<.3)X.sparks(TR.x,1.4,TR.z,{n:3,v:5,c:0xcfe0ff,life:.35})}}
 /* 적이 쏜 것: 느린 화살막이 걸려 있으면 물결이 끌림 */if(G.slowMis>0&&(PE.s-=dt)<=0){PE.s=.12;let n=0;for(const m of G.mis)if(m.side===1&&!m.dead){X.air(m.x,m.y,m.z,{s:.55,c:SLOW,al:.45,life:.4});mark('soul',m.x-m.vx*.05,m.y,m.z-m.vz*.05,m.x,m.y,m.z,{w:.26,c:SLOW,life:.4,al:.9});if(++n>=(LOW?5:9))break}}
 /* 속내가 드러난 적 */if((PE.c-=dt)<=0){PE.c=.42;let n=0;for(const u of G.act_||[]){const c=u.cur&&u.cur.cr;if(!c||!c.reveal||u.dead||u.cur.t<=0)continue;const s=Math.min(1.7,u.sc||1);X.motes(u.x,.2,u.z,{n:2,r:.45*s,h:1.2*s,up:1.1,c:LAMP,life:.9,w:.018});X.glow(u.x+rf(-.15,.15),rf(.8,1.4)*s,u.z+rf(-.15,.15),{s:.5*s,c:LAMP,life:.45,al:.5});if(++n>=(LOW?5:8))break}}
 /* 허깨비: 이따금 일렁이고, 사라질 때 종이로 흩어짐 */let d=null,v=null;for(const p of G.pets)if(!p.dead){if(p.k==='decoy')d=p;else if(p.k==='valk')v=p}
 if(d){PE.d=d;if((PE.q-=dt)<=0){PE.q=.55;PP(d.x,1,d.z,{n:1,v:.7,up:.9,life:1.1,s:.13});DU(d.x,rf(.3,1.2),d.z,{s:.6,r:.2,c:0xc8c0ac,al:.3,up:.4,life:.7,b:.8})}}else if(PE.d){if(Math.hypot(PE.d.x-H.x,PE.d.z-H.z)<22)poof(PE.d.x,PE.d.z,1);PE.d=null}
 /* 선녀: 날개옷 두 자락이 어깨에서 흘러 감돎 */if(v&&Math.hypot(v.x-H.x,v.z-H.z)<20){PE.va+=dt*1.3;const y0=hgt(v.x,v.z);for(let i=0;i<2;i++){if(PE.s_[i]<0||SL.n-PE.n_[i]>=SL.N){PE.s_[i]=nx();PE.n_[i]=SL.n}sash(v.x,y0+.45,v.z,.82,1.35,PE.va+i*3.14,i?-4.2:4.6,{i:PE.s_[i],w:.10,c:i?0xa8c8e8:SILK,life:.09,sd:.2+i*.4,al:.9})}if((PE.v-=dt)<=0){PE.v=.35;X.motes(v.x,y0+.3,v.z,{n:1,r:.5,h:1.4,up:.5,c:0xdce8ff,life:1.1})}}};
}
