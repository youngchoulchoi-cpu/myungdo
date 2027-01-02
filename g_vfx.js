'use strict';
/* ══ 기술 효과 재료 묶음 (VFX) ══ 자세한 쓰는 법과 모양 규칙은 _v/vfx_guide.md
   모든 재료는 처음에 한 번만 만든 통에 담김. 부를 때마다 숫자 몇 개를 적어 넣을 뿐 새 모형·재질·그림을 만들지 않음.
   움직임은 그림 장치(GPU)가 나이로 셈함. 통이 차면 가장 오래된 것부터 다시 씀. 통 하나가 그리기 한 번.
   각도 a: 0 이 +z, Math.sin(a)=x. d: 늦추는 초. c: 0xrrggbb.
   낱 재료
    fire(x,y,z,{s,n,r,up,v,a,wd,life,c,heat,d})      불꽃. c 를 주면 도깨비불(푸른·초록·보랏빛)
    smoke(x,y,z,{s,n,r,c,al,up,v,a,wd,life,d})       빛을 받는 연기·김·먼지구름
    swirl(x,z,R,H,{vx,vz,n,w,c,al})                  감겨 오르는 먼지 기둥. 프레임마다 부름 (w 도는 빠르기)
    dust(x,z,{r,n,c,al,d})                           땅에서 밀려 나는 먼지
    sparks(x,y,z,{n,a,wd,v,up,g,life,w,c,d})         늘어지는 불똥  drops(..)핏방울·독방울  motes(..)떠오르는 티
    frag(x,y,z,{n,mat,v,up,s,c,a,wd,life,d})         튀는 입체 조각 mat 0 얼음 1 돌 2 뼈 3 달군 돌
    spike(x,z,{h,w,a,tl,mat,life,c,d})               땅에서 솟는 입체 가시
    spikes(x,z,{r,n,h,life,sp,d,mat})                가시 무리   dart(x,y,z,vx,vy,vz,life,{h,w,mat}) 곧장 꽂히는 것
    bolt(x,y,z,X,Y,Z,{w,jag,br,life,c,d})            번개. br 은 곁가지 수   strike(x,z,k,c) 하늘에서 꽂힘
    line(x,y,z,X,Y,Z,{w,life,c,al,d})                빠르게 스친 줄   cut(x,y,z,len,ang,{w,c,life}) 화면에 곧은 벤 자국
    slash(x,y,z,{r,rot,tilt,roll,el,c,life,w,d})     칼이 지난 자리
    decal(kd,x,z,{r,c,glow,life,rot,al,d})           땅 자국 kd: scorch crack frost ooze blood bloodd ring seal haze
    glow(x,y,z,{s,c,al,life}) shaft(x,z,{r,h,c,al,life}) wisp(x,y,z,{n,s,c,up,life}) paper(x,y,z,{n,kd,v})
    shock(x,y,z,r,k)                                 공기가 밀리는 일그러짐   light(x,y,z,c,i,sec)
   묶음(속성 e: fire cold ltn pois mag holy phys)
    blast(e,x,y,z,r) hit(e,x,y,z,a,k) kill(e,..) gather(e,x,y,z,k) cast(e,x,y,z,a,k) nova(e,x,z,R,T) column(e,x,z,r,h)
    rift(e,x,z,a,len) trail(m,dt) field(f,dt) aura(e,x,z,r,dt)
   기술마다 바꾸기: VFX.def('sor',24,{gather(s,T),cast(s,l,H,x,z,tg),swing(s,tg),hit(u,D,tot),mis(m),tick(m,dt),boom(s,l,x,z),nova(x,z,R,T)})
    적은 것만 바뀌고 나머지는 속성 묶음이 맡음. 1 을 돌려주면 기본 모습을 하지 않음 */
const VFX=(()=>{
const LOW=Q<1||matchMedia("(pointer:coarse)").matches,n_=(a,b)=>LOW?b:a,Cc=new T.Color(),U={t:FT,bl:BLM,n:{value:noiseT},a1:{value:null},d1:{value:null},ci:{value:circT},L:{value:new T.Vector3(.5,.5,.55)},lp:{value:[new T.Vector4(),new T.Vector4()]},lc:{value:[new T.Vector3(),new T.Vector3()]},hv:{value:new T.Vector3(0,0,-20)}};
{const ld=(f,k)=>{const t=new T.TextureLoader().load('ui/'+f);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=LOW?1:2;U[k].value=t};ld('fx_sim.webp','a1');ld('fx_dec.webp','d1')}
/* ── 통 ── */
const pools=[];
function pool(nm,base,V4,N,mat,ord,bloom){const g=new T.InstancedBufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);if(base.index)g.setIndex(base.index);const a=new Float32Array(N*V4*4),b=new T.InstancedInterleavedBuffer(a,V4*4,1).setUsage(T.DynamicDrawUsage);for(let i=0;i<V4;i++)g.setAttribute('i'+i,new T.InterleavedBufferAttribute(b,4,i*4));for(let i=0;i<N;i++){a[i*V4*4+3]=-99;a[i*V4*4+7]=.001}g.instanceCount=N;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=ord;m.visible=false;if(bloom)m.layers.enable(1);sc.add(m);const p={nm,a,b,N,S:V4*4,i:0,end:0,lo:N,hi:-1,tk:N*.5,m,n:0};pools.push(p);return p}
/* 자리 하나. 가장 오래된 것을 다시 씀 */
function take(p,t0,life){const i=p.i;p.i=(i+1)%p.N;if(i<p.lo)p.lo=i;if(i>p.hi)p.hi=i;if(t0+life>p.end)p.end=t0+life;p.n++;return i*p.S}
/* 몰리면 스스로 줄임: 통마다 1초에 채워지는 몫이 있음 */
function room(p,n){if(X.mu)return 0;n*=.35+.65*Math.min(1,Q);if(n<=0)return 0;n=Math.floor(n)+(Math.random()<n%1?1:0);const f=p.tk/(p.N*.5);if(f<.5)n=Math.ceil(n*(.25+f*1.5));if(n>p.tk)n=Math.floor(p.tk);p.tk-=n;return n}
const S4=(a,o,x,y,z,w)=>{a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=w},Hq={},col=c=>{Cc.set(c).getHSL(Hq);if(Hq.s<.45||Hq.h<.115||Hq.h>.94)return Cc;/* 누런 연두는 호박빛 쪽으로, 쨍한 보라·파랑·초록은 가라앉힘 */const h=Hq.h<.21?.115+(Hq.h-.115)*.28:Hq.h;return Cc.setHSL(h,Hq.s*.72,Math.min(.86,Hq.l*.97+.03))};
/* ── 함께 쓰는 셈 ── */
const HD=`
#define pow(a,b) pow(max(a,0.),b)
uniform float t,bl;uniform sampler2D n;`,LIT=`uniform vec3 L;uniform vec4 lp[2];uniform vec3 lc[2];vec3 lit(vec3 w){vec3 c=L;for(int i=0;i<2;i++){vec3 d=lp[i].xyz-w;c+=lc[i]*lp[i].w/(1.+dot(d,d)*.3);}return c;}`,
RAMP=`vec3 bb(float h){return vec3(pow(smoothstep(.02,.52,h),1.5),pow(smoothstep(.10,1.08,h),1.35)*.90,pow(smoothstep(.55,1.5,h),1.8)*.72);}
vec3 rmp(float h,vec3 c){vec3 m=mix(c*c,c,.55);return m*smoothstep(0.,.55,h)*.62+c*smoothstep(.25,.85,h)*.5+vec3(.95)*pow(smoothstep(.55,1.3,h),1.5)*.75;}`;
const PM=(v,f,o={})=>new T.ShaderMaterial({...PREM,uniforms:U,vertexShader:v,fragmentShader:f,...o});
const quad=new T.BufferGeometry();quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));quad.setIndex([0,1,2,0,2,3]);
/* ── 1 그림 조각: 불덩이·연기·불꽃은 물살 셈으로 구운 그림, 나머지는 결 무늬 ──
   i0 자리,때 | i1 빠르기,목숨 | i2 처음 크기,끝 크기,기울기,도는 빠르기 | i3 색,진하기 | i4 종류+놓임*16,끌림,무게,씨 | i5 뜨거움,덮음,길이,물들임 */
const SPV=`attribute vec4 i0,i1,i2,i3,i4,i5;varying vec2 u,ua,ub;varying vec4 c,q;varying vec3 W,lt;varying float fm,kd;uniform vec3 hv;${HD}${LIT}
void main(){float a=t-i0.w,k=a/i1.w;if(k<0.||k>=1.||(bl>.5&&i5.x<.01)){gl_Position=vec4(2.,2.,2.,1.);return;}
 kd=mod(i4.x,16.);float md=floor(i4.x/16.);float dr=max(i4.y,.001);vec3 p=i0.xyz+i1.xyz*(1.-exp(-dr*a))/dr;p.y-=.5*i4.z*a*a;
 /* 감겨 도는 연기: i5.w 도는 빠르기, i5.y 반지름, i2.z 첫 각 */bool ob=kd>.5&&kd<1.5&&abs(i5.w)>.01;float OA=i2.z+i5.w*a;if(ob)p.xz+=vec2(cos(OA),sin(OA))*i5.y*(1.+.25*k);
 float e=1.-(1.-k)*(1.-k),s=mix(i2.x,i2.y,e);vec2 b=position.xy;u=b*.5+.5;vec2 o=b*vec2(1.,i5.z)*s;
 float r=ob?i2.w:i2.z+i2.w*a,S=sin(r),C=cos(r);vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;c=i3;if(ob)c.rgb*=.80+1.05*pow(smoothstep(-1.,1.,cos(OA-2.4)),1.6);
 if(md<.5){if(kd>6.5)o.x*=cos(a*(3.+i4.w*4.)+i4.w*20.);o=mat2(C,S,-S,C)*o;v.xy+=o;W=p+vec3(0.,o.y*.75,0.);}
 else if(md<1.5){/* 곧게 선 것: 밑동이 자리 */vec3 up=normalize(mat3(viewMatrix)*vec3(0.,1.,0.)+vec3(0.,.55,0.));float tw=S*.35;v.xyz+=up*(b.y+1.)*s*i5.z+vec3(b.x*s+tw*(b.y+1.)*s*.5,0.,0.);W=p+vec3(0.,(b.y+1.)*s*i5.z,0.);}
 else if(md<2.5){vec2 f=mat2(C,S,-S,C)*o;W=p+vec3(f.x,0.,f.y);v=viewMatrix*vec4(W,1.);}
 else{/* 나가는 쪽으로 누움 */vec3 dv=mat3(viewMatrix)*i1.xyz;vec2 x=normalize(dv.xy+1e-4);float fs=clamp(length(dv.xy)/max(.01,length(i1.xyz)),.35,1.);v.xy+=x*(b.y+.55)*s*i5.z*fs+vec2(x.y,-x.x)*b.x*s;W=p+vec3(0.,.3,0.);}
 c.a*=smoothstep(1.2,4.,d)*smoothstep(0.,kd<.5?.015:kd<1.5?.10:.05,k);
 /* 주인공 앞을 가리면 옅어짐 */float hc=smoothstep(.25,1.15,length((v.xy/d-hv.xy/-hv.z)*-hv.z*vec2(1.,.62)));if(d<-hv.z+.4)c.a*=mix(kd<2.?.42:.6,1.,hc);
 lt=lit(W);q=vec4(k,i4.w,i5.x,i5.w);fm=i5.y;
 float nf=kd<.5?32.:kd<1.5?16.:32.,ff=(kd<.5?pow(k,.8):k)*(nf-1.),f0=floor(ff),f1=min(nf-1.,f0+1.);
 vec2 g=kd<.5?vec2(8.,.125):kd<1.5?vec2(8.,.125):vec2(16.,.125),org=vec2(0.,kd<.5?0.:kd<1.5?.5:.75);vec2 z=clamp(vec2(u.x,1.-u.y),.012,.988);if(i4.w>.5&&kd>.5)z.x=1.-z.x;
 ua=org+(vec2(mod(f0,g.x),floor(f0/g.x))+z)*vec2(1./g.x,g.y);ub=org+(vec2(mod(f1,g.x),floor(f1/g.x))+z)*vec2(1./g.x,g.y);
 if(kd>6.5){float id=floor(kd-7.+.5);ua=id<.5?vec2(.5+z.x*.125,.5+z.y*.5):vec2(.625+z.x*.125,(id<1.5?.5:.75)+z.y*.25);}
 W.x=fract(ff);gl_Position=projectionMatrix*v;}`,
SPF=`varying vec2 u,ua,ub;varying vec4 c,q;varying vec3 W,lt;varying float fm,kd;uniform sampler2D a1,d1;${HD}${RAMP}
void main(){float k=q.x,sd=q.y;vec3 em=vec3(0.),al=vec3(0.);float A=0.;vec3 x=mix(texture2D(a1,ua).rgb,texture2D(a1,ub).rgb,W.x);vec3 dx=texture2D(d1,ua).rgb;vec2 p=u*2.-1.;float gs=smoothstep(-.06,.42,W.y);
 if(kd<2.5){float h=x.r*x.r,s=x.g*x.g;A=x.b;
  if(kd<.5){h=max(0.,h*mix(1.62,1.95,k)-.95*smoothstep(.16,.90,k));A*=1.-smoothstep(.55,1.,k);em=(q.w>.5?rmp(h*q.z*1.1,c.rgb):bb(h*q.z*(.62+.55*s)))*A;al=mix(vec3(.095,.08,.072),c.rgb*.5,q.w)*(.25+1.5*s)*lt;A*=mix(.96,.72,k);}
  else if(kd<1.5){A*=(1.-smoothstep(.45,1.,k))*(1.-.0*sd);al=c.rgb*(.22+1.25*s)*lt;}
  else{/* 밑동은 결대로 끊겨 땅에서 떠 보이지 않음 */float ro=texture2D(n,vec2(u.x*.5+sd,u.y*.3-k*.5)).r,bf=smoothstep(.02,.50,u.y+(ro-.5)*.5-abs(p.x)*.12);h*=(.35+.65*bf)*(.55+.9*ro);A*=bf;em=(q.w>.5?rmp(h*q.z*1.25,c.rgb):bb(h*q.z*1.3))*min(1.,A*1.3);al=vec3(.03)*lt;A*=fm;}
  A*=gs;em*=gs;}
 else if(kd<3.5){/* 빛무리 */float r=length(p);float g=pow(max(0.,1.-r),2.6);float z=texture2D(n,vec2(atan(p.y,p.x)*.8+sd,.3+sd)).g;em=c.rgb*(g*(.75+.5*z)+pow(max(0.,1.-r*3.2),2.)*1.1)*(1.-k)*(1.-k)*q.z;A=0.;}
 else if(kd<4.5){/* 빛줄기: 위에서 내려 비치고 먼지가 떠다님 */float w=abs(p.x)*(1.25-.35*u.y);float z=texture2D(n,vec2(p.x*.55+sd,u.y*.10-t*.05)).r,z2=texture2D(n,vec2(p.x*1.6+sd,u.y*.06+t*.03)).g;float g=pow(max(0.,1.-w),1.7)*(.35+1.2*z*z2*1.7)*smoothstep(0.,.07,u.y)*pow(1.-u.y,1.25);em=mix(c.rgb,vec3(1.,.97,.9),.25*g)*g*q.z*sin(3.1416*pow(k,.45));A=0.;}
 else if(kd<5.5){/* 넋: 가는 실이 갈라지며 피어오름 */float y=u.y;float g=0.;for(int i=0;i<3;i++){float f=float(i);float o=(texture2D(n,vec2(y*.40-t*.24+f*.13+sd,sd+f*.07)).r-.5)*2.3*(.12+y)+(texture2D(n,vec2(y*.6-t*.3+f*.2,sd*2.+f*.4)).r-.5)*.16;float w=.07+.20*y;g+=exp(-abs(p.x+o+(f-1.)*.16*y)/w)*(1.-f*.22);}g*=smoothstep(0.,.16,y)*smoothstep(1.,.45,y)*smoothstep(1.,.8,abs(p.x));g*=.45+.9*texture2D(n,vec2(p.x*.7+sd,y*.5-t*.5)).g;em=rmp(g*.62*(1.-.5*k),c.rgb)*q.z*smoothstep(1.,.4,k);A=min(1.,g)*.16;al=vec3(.02);}
 else if(kd<6.5){/* 공기를 밀어낸 얇은 고리 */float r=length(p),R=1.-pow(1.-k,2.4);float z=texture2D(n,vec2(atan(p.y,p.x)*.9549+sd,r*.15+sd)).r;float w=.035+.10*(1.-k),g=exp(-pow((r-R*.9-(z-.5)*.07)/w,2.))*smoothstep(.28,.62,z+.25*(1.-k));g*=(1.-k)*(1.-k)*smoothstep(1.,.95,r);em=c.rgb*g*q.z;A=g*.15;al=c.rgb*lt*.3;}
 else{/* 종이·잎·깃 */A=dx.r*(1.-smoothstep(.75,1.,k));float ink=dx.b;vec3 b=kd<7.5?vec3(.80,.68,.36):c.rgb;al=b*(.30+.85*dx.g)*lt*(1.-ink)+vec3(.20,.03,.02)*ink*lt;em=vec3(1.,.42,.1)*q.z*ink*(.5+.5*sin(k*9.))*A;A=smoothstep(.3,.6,A)*A;}
 if(bl>.5){gl_FragColor=vec4(em*c.a*.45,0.);return;}A*=c.a;em*=c.a;if(A+em.r+em.g+em.b<.006)discard;gl_FragColor=vec4(al*A+em,A);}`;
const spM=PM(SPV,SPF),UN=pool('연기',quad,6,n_(300,170),spM,7,0),OV=pool('불',quad,6,n_(460,260),spM,8,1);
const KD={blast:0,smoke:1,flame:2,glow:3,shaft:4,wisp:5,ring:6,talis:7,leaf:8,feat:9};
function spr(p,kd,md,x,y,z,vx,vy,vz,life,s0,s1,rot,rs,c,al,heat,cov,asp,tint,drag,g,d=0){const t0=FT.value+d,o=take(p,t0,life),a=p.a;S4(a,o,x,y,z,t0);S4(a,o+4,vx,vy,vz,life);S4(a,o+8,s0,s1,rot,rs);col(c);S4(a,o+12,Cc.r,Cc.g,Cc.b,al);S4(a,o+16,kd+md*16,drag,g,Math.random());S4(a,o+20,heat,cov,asp,tint)}
/* ── 2 늘어지는 줄: 불똥, 물방울, 티 ── i2 굵기,늘임,끌림,무게 | i3 색, 종류 0 불똥 1 물 2 티 3 재 */
const STV=`attribute vec4 i0,i1,i2,i3;varying vec2 u;varying vec4 c;varying float k,lw;varying vec3 lt;${HD}${LIT}
void main(){float a=t-i0.w;k=a/i1.w;if(k<0.||k>=1.||(bl>.5&&(i3.w==1.||i3.w==3.))){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dr=max(i2.z,.001),e=exp(-dr*a);vec3 p=i0.xyz+i1.xyz*(1.-e)/dr,v=i1.xyz*e;p.y-=.5*i2.w*a*a;v.y-=i2.w*a;
 if(i3.w==2.){float h=fract(i0.w*7.3+i0.x*3.1)*40.;p+=vec3(sin(a*3.+h),sin(a*2.3+h*2.)*.5,cos(a*2.6+h))*.12*a;}
 if(p.y<.03){if(i3.w==1.){p.y=.03;v*=.0;}else{p.y=.03+(.03-p.y)*.32;v*=vec3(.5,-.3,.5);}}
 vec4 q=viewMatrix*vec4(p,1.);vec3 w=mat3(viewMatrix)*v;float l=length(w.xy);vec2 x=l>.02?w.xy/l:vec2(0.,1.);float tp=i3.w==2.?sin(3.1416*min(1.,k*1.15)):1.-k*k;
 float W=max(i2.x*(.45+.55*tp),-q.z*.0011),Ln=W+min(l*i2.y,i3.w==1.?W*1.3:1.5);/* 핏방울은 막대처럼 길어지지 않음 */lw=Ln/W;q.xy+=x*position.y*Ln+vec2(x.y,-x.x)*position.x*W;u=position.xy;c=vec4(i3.rgb,i3.w);lt=lit(p);c.a=i3.w;
 k=k;gl_Position=projectionMatrix*q;}`,
STF=`varying vec2 u;varying vec4 c;varying float k,lw;varying vec3 lt;${HD}
void main(){float y=u.y;float x=abs(u.x);/* 머리는 둥글고 꼬리는 가늘게 */float tl=(1.-y)*.5,w=1.-smoothstep(.15,1.,tl)*.85;float ed=max(0.,1.-x/max(w,.02));float cap=smoothstep(1.,1.-min(.9,1.2/lw),abs(y));float a=ed*cap;
 if(c.a<.5){float h=1.-k;vec3 e=mix(c.rgb*vec3(.9,.45,.3),c.rgb,smoothstep(.0,.55,h))+vec3(.9,.8,.6)*smoothstep(.55,1.,h)*smoothstep(.25,.9,ed);float g=pow(a,1.25)*(1.-tl*.75)*smoothstep(0.,.25,h);if(bl>.5){gl_FragColor=vec4(e*g*.6,0.);return;}gl_FragColor=vec4(e*g,g*.35);}
 else if(c.a<1.5){float b=smoothstep(.1,.45,a),s=smoothstep(.42,.08,length(vec2(u.x+.28,(u.y-.45)*1.4)));/* 젖은 반짝임은 머리에 한 점만: 옆줄로 두르면 분홍 테두리로 보임 */vec3 q=c.rgb*(.35+.75*ed)*lt+(vec3(.16)+c.rgb*.6)*s*lt;b*=1.-smoothstep(.75,1.,k);gl_FragColor=vec4(q*b,b);}
 else if(c.a<2.5){float g=pow(a,1.6)*smoothstep(0.,.15,k)*smoothstep(1.,.55,k);if(bl>.5){gl_FragColor=vec4(c.rgb*g*.5,0.);return;}gl_FragColor=vec4((c.rgb+.35*pow(ed,3.))*g*.9,g*.2);}
 else{float b=smoothstep(.1,.5,a)*(1.-smoothstep(.7,1.,k));gl_FragColor=vec4(c.rgb*lt*b,b);}}`;
const ST=pool('불똥',quad,4,n_(900,480),PM(STV,STF),9,1);
function stk(kd,x,y,z,vx,vy,vz,life,w,len,drag,g,c,d=0){const t0=FT.value+d,o=take(ST,t0,life),a=ST.a;S4(a,o,x,y,z,t0);S4(a,o+4,vx,vy,vz,life);S4(a,o+8,w,len,drag,g);col(c);S4(a,o+12,Cc.r,Cc.g,Cc.b,kd)}
/* ── 3 입체 조각: 얼음은 속이 비치고 돌과 뼈는 빛을 받음 ── i1 빠르기(솟는 것은 서는 쪽),목숨 | i2 크기 셋,씨 | i3 색,재료+솟음*8 | i4 끌림,무게,도는 빠르기,달굼 */
const CRV=`attribute vec3 eg;attribute vec4 i0,i1,i2,i3,i4;varying vec3 P,Nw,Vw,Vo,B,C1,lt;varying vec4 q;varying float Y;${HD}${LIT}
mat3 rt(vec3 a,float g){float s=sin(g),c=cos(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){float a=t-i0.w,k=a/i1.w;float mt=mod(i3.w,8.);if(k<0.||k>=1.||(bl>.5&&(mt==1.||mt==2.))){gl_Position=vec4(2.,2.,2.,1.);return;}
 float sd=i2.w;mat3 M;vec3 S=i2.xyz,p=i0.xyz;
 if(i3.w>15.5){/* 곧장 꽂히는 것 */vec3 up=normalize(i1.xyz),x=normalize(cross(up,vec3(.31,.1,.94))),z=cross(x,up);M=mat3(x,up,z);p+=i1.xyz*a-up*S.y;}
 else if(i3.w>7.5){/* 솟음: 튀어 오르듯 나왔다가 밑으로 꺼짐 */vec3 up=normalize(i1.xyz),x=normalize(cross(up,vec3(.31,.1,.94))),z=cross(x,up);M=mat3(x,up,z)*rt(vec3(0.,1.,0.),sd*6.28);float e=min(1.,a*15.);e=1.-(1.-e)*(1.-e);float ov=1.+.20*sin(min(1.,a*7.)*3.1416)*step(a,.15);S*=vec3(.55+.45*e,e*ov,.55+.45*e);p-=up*S.y*.36;p.y-=smoothstep(.86,1.,k)*S.y*.35;}
 else{float dr=max(i4.x,.001),e=exp(-dr*a);p+=i1.xyz*(1.-e)/dr;p.y-=.5*i4.y*a*a;float sp=i4.z;float h=S.y*.25;if(p.y<h){p.y=h;sp*=.15;}M=rt(normalize(vec3(sin(sd*40.),cos(sd*23.),sin(sd*71.))),sd*30.+sp*min(a,.7));S*=1.-smoothstep(.8,1.,k);p-=M*vec3(0.,S.y*.45,0.);}
 P=position*S*mix(1.,3.,step(i3.w,7.5));vec3 w=p+M*(position*S);Nw=M*(normal/max(S,vec3(.001)));Vw=cameraPosition-w;Vo=Vw*M;B=eg;Y=uv.y;C1=i3.rgb;q=vec4(k,mt,sd,i4.w);lt=lit(w);if(mt<.5){lt=mix(lt,vec3(dot(lt,vec3(.34))),.45)+.30;}if(i3.w<7.5)Y=.8;else if(mt<.5)Y=clamp((Y-.30)*1.4,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
CRF=`varying vec3 P,Nw,Vw,Vo,B,C1,lt;varying vec4 q;varying float Y;${HD}
vec3 tx(vec3 p){return texture2D(n,vec2(p.x+p.z*.73,p.y*.62+p.z*.31)*.42+q.z).rgb;}
void main(){float k=q.x;vec3 g=tx(P*1.7);float er=smoothstep(.2,.8,g.b),e=clamp((k-.80)/.20,0.,1.)*1.15;if(er<e-.001)discard;vec3 V=normalize(Vw),N0=normalize(Nw);vec3 l=smoothstep(vec3(0.),fwidth(B)*1.5+.0001,B);float ed=1.-min(l.x,min(l.y,l.z));
 if(q.y>.5&&q.y<4.){/* 돌·뼈 */vec3 N=normalize(N0+(g-.5)*.7);float df=max(0.,dot(N,normalize(vec3(-.45,.85,.25))));vec3 c=C1*(.45+1.1*g.r)*(.42+1.1*df)*(lt+.10)*1.55+C1*ed*.10*lt;vec3 em=vec3(0.);if(q.y>2.5){vec3 g2=texture2D(n,P.xy*.9+P.z*.6+q.z).rgb;float h=smoothstep(.06,.0,abs(g2.r-.5))*.9+smoothstep(.52,.74,g2.g*.6+g.g*.4)*.9;h*=q.w*(1.-k*.8);em=vec3(1.,.30,.05)*min(h,1.)*.95+vec3(1.,.75,.35)*pow(h,5.)*.35;}if(bl>.5){gl_FragColor=vec4(em*.5,1.);return;}gl_FragColor=vec4(c+em,1.);return;}
 vec3 N=normalize(N0+(tx(P*3.1)-.5)*.42),o=-normalize(Vo);float nv=abs(dot(N,V)),f=pow(1.-nv,3.);float cr=0.,ve=0.;
 for(int i=0;i<3;i++){float j=float(i);vec3 s=tx((P+o*(.05+.13*j))*(1.1+j*.75)+j*.37);cr+=smoothstep(.03,0.,abs(s.r-.5))*(1.-j*.27);cr+=smoothstep(.016,0.,abs(s.g-.46))*(.7-j*.2);ve+=smoothstep(.5,.78,s.b)*.34;}
 vec3 dp=C1*C1*vec3(.22,.33,.44);vec3 c=mix(dp*.5,dp*1.7+.05,clamp(.18+ve*.8+f*.5,0.,1.));c=mix(c,C1*.72,smoothstep(.35,1.05,Y)*.40);
 vec3 R=reflect(-V,N);vec3 en=mix(vec3(.015,.05,.10),vec3(.36,.60,.80),smoothstep(-.25,.95,R.y));float sb=smoothstep(.86,.97,dot(R,normalize(vec3(-.45,.8,.4))));
 c+=en*(.2+.8*f)+vec3(.95,.98,1.)*sb*.9+vec3(.66,.86,.97)*min(cr,1.2)*.13;c+=vec3(.70,.90,1.)*ed*(.20+.40*g.r);
 float fr=smoothstep(.62,.08,Y+(g.g-.5)*.8)*.9+smoothstep(.62,.75,g.r)*.22;c=mix(c,vec3(.76,.87,.96)*(.42+.5*clamp(N.y*.5+.6,0.,1.)),clamp(fr,0.,.9));
 float lu=dot(c,vec3(.3,.5,.2));c=mix(c,lu*vec3(.88,1.,1.10),.44)*1.03;c*=.38+.62*min(lt*1.25,vec3(1.25));c+=vec3(.6,.9,1.)*smoothstep(.13,0.,er-e)*step(.001,e)*.9;
 if(bl>.5){gl_FragColor=vec4(c*smoothstep(.75,1.25,max(c.g,c.b))*.35,1.);return;}float a=clamp(mix(.80,.98,max(f,clamp(fr+cr*.3,0.,1.))),0.,1.);float wy=cameraPosition.y-Vw.y;/* 땅에 닿는 데는 서리로 녹아듦 */a*=smoothstep(-.02,.16,wy-g.r*.14);gl_FragColor=vec4(c*a,a);}`;
const CR=pool('조각',cryG,5,n_(230,130),PM(CRV,CRF,{depthWrite:true,side:T.FrontSide}),6,1);
function cry(kd,x,y,z,vx,vy,vz,life,sx,sy,c,drag,g,spin,hot,d=0){const t0=FT.value+d,o=take(CR,t0,life),a=CR.a;S4(a,o,x,y,z,t0);S4(a,o+4,vx,vy,vz,life);S4(a,o+8,sx,sy,sx,Math.random());col(c);S4(a,o+12,Cc.r,Cc.g,Cc.b,kd);S4(a,o+16,drag,g,spin,hot)}
/* 통 밖에서 도는 얼음(날아가는 조각, 얼음 구슬)이 함께 쓰는 재질 하나 */
const geoV=(kd,c,y)=>`attribute vec3 eg;varying vec3 P,Nw,Vw,Vo,B,C1,lt;varying vec4 q;varying float Y;${HD}${LIT}
void main(){mat3 M=mat3(modelMatrix);vec3 S=vec3(length(M[0]),length(M[1]),length(M[2]));P=position*S;vec4 w=modelMatrix*vec4(position,1.);M=mat3(M[0]/S.x,M[1]/S.y,M[2]/S.z);Nw=M*(normal/S);Vw=cameraPosition-w.xyz;Vo=Vw*M;B=eg;Y=${y};C1=vec3(${c});q=vec4(.3,${kd}.,.37,.85);lt=lit(w.xyz)+.25;gl_Position=projectionMatrix*viewMatrix*w;}`,iceM=PM(geoV(0,'.75,.90,1.','.45+.4*uv.y'),CRF,{depthWrite:true,side:T.FrontSide}),rockM=PM(geoV(3,'.13,.10,.09','.8'),CRF,{depthWrite:true,side:T.FrontSide});
/* ── 4 번개와 스친 줄 ── i0 처음,때 | i1 끝,목숨 | i2 굵기,꺾임,씨,종류 | i3 색,진하기 | i4 곁가지: 줄기에서 갈라지는 곳, 뻗는 쪽 */
const SEG=n_(30,20),ribB=(()=>{const g=new T.BufferGeometry(),p=[],ix=[];for(let i=0;i<=SEG;i++){p.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g})();
const BOV=`attribute vec4 i0,i1,i2,i3,i4;varying vec2 u;varying vec4 c;varying vec3 q;${HD}
float h1(float x){return fract(sin(x*127.1)*43758.5453);}float v1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f)*2.-1.;}
vec3 off(float x,float s,float j,vec3 a,vec3 b){float e=min(1.,min(x,1.-x)*7.);float X=v1(x*4.+s)*.9+v1(x*9.+s*3.)*.46+v1(x*21.+s*5.)*.24+v1(x*43.+s*7.)*.10,Y=v1(x*5.+s*11.)*.9+v1(x*11.+s*13.)*.46+v1(x*23.+s*17.)*.22;return(a*X+b*Y)*j*e;}
void main(){float a=t-i0.w,k=a/i1.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float x=position.x,kd=i2.w;vec3 A=i0.xyz,D=i1.xyz-A;float ln=length(D);vec3 dn=D/max(ln,.001),s1=normalize(cross(dn,abs(dn.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),s2=cross(dn,s1);
 float sd=i2.z+floor(a*22.)*3.7,J=i2.y*ln;vec3 p,p2;float h=1./float(${SEG});
 if(kd>.5){p=A+D*x;p2=p+D*h;}
 else if(i4.x>0.){vec3 b0=A+D*i4.x+off(i4.x,sd,J,s1,s2),E=i4.yzw;float L=length(E);vec3 en=E/max(L,.001),e1=normalize(cross(en,vec3(.3,.8,.5))),e2=cross(en,e1);p=b0+E*x+off(x*.5,sd+5.,L*.20,e1,e2);p2=b0+E*(x+h)+off((x+h)*.5,sd+5.,L*.20,e1,e2);}
 else{p=A+D*x+off(x,sd,J,s1,s2);p2=A+D*(x+h)+off(x+h,sd,J,s1,s2);}
 vec3 tg=normalize(p2-p+1e-5),sv=normalize(cross(tg,cameraPosition-p)+1e-5);float w=i2.x;if(kd<.5){w*=i4.x>0.?(1.-x*.8):(.75+.35*v1(x*7.+sd));w=max(w,length(cameraPosition-p)*.0032);}else if(kd<1.5)w*=sin(3.1416*pow(clamp(x,.001,.999),.8))*(1.-k*k);else w*=.35+.65*x;if(kd>.5)w=max(w,length(cameraPosition-p)*.0013);
 p+=sv*position.y*w;u=vec2(x,position.y);c=i3;q=vec3(k,i2.z,kd);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
BOF=`varying vec2 u;varying vec4 c;varying vec3 q;${HD}
void main(){float w=abs(u.y),k=q.x;vec3 e;float A=0.;if(q.z<.5){float co=smoothstep(.20,.05,w),ha=exp(-w*w*7.)*.42+exp(-w*3.)*.22;ha*=smoothstep(1.,.75,w);float f=(1.-k*k)*(.55+.45*step(.35,fract(sin(floor(k*9.)*12.9+q.y)*437.5)));e=c.rgb*ha+mix(c.rgb,vec3(1.),.82)*co*1.25;e*=f*c.a;}
 else{/* 마른 붓처럼 갈라진 줄 */float s=texture2D(n,vec2(u.x*.35+q.y,u.y*.55+q.y*3.)).g,s2=texture2D(n,vec2(u.x*.9-k*.6+q.y,u.y*1.4)).r;float hd=k*1.7,g=smoothstep(hd+.05,hd-.25,u.x)*smoothstep(hd-1.25,hd-.5,u.x);if(q.z>1.5)g=smoothstep(0.,.5,u.x);float v=(pow(1.-w,1.4)*(.25+1.3*s*s2*1.9)+smoothstep(.22,0.,w)*.8)*g*(1.-k);e=c.rgb*v*c.a+vec3(1.)*pow(v,3.)*.35*c.a;A=v*.18*c.a;}
 if(bl>.5){gl_FragColor=vec4(e*.55,0.);return;}if(e.r+e.g+e.b<.01)discard;gl_FragColor=vec4(e,A);}`;
const BO=pool('번개',ribB,5,n_(110,60),PM(BOV,BOF),9,1);
function rib(kd,x,y,z,X,Y,Z,life,w,jag,sd,c,al,d,bt=0,bx=0,by=0,bz=0){const t0=FT.value+d,o=take(BO,t0,life),a=BO.a;S4(a,o,x,y,z,t0);S4(a,o+4,X,Y,Z,life);S4(a,o+8,w,jag,sd,kd);col(c);S4(a,o+12,Cc.r,Cc.g,Cc.b,al);S4(a,o+16,bt,bx,by,bz)}
/* ── 5 칼이 지난 자리 ── i1 도는 쪽,기울기,비틂,목숨 | i2 너비,종류,씨,두께 | i3 색,진하기 */
const ARV=`attribute vec4 i0,i1,i2,i3;varying vec2 u;varying vec4 c,q;varying vec3 lt;${HD}${LIT}
void main(){float a=t-i0.w,k=a/i1.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float e=1.-pow(1.-k,2.4);vec3 p=position;float r0=length(p.xz);/* 안쪽 두께를 바꿈 */float r=1.-(1.-r0)*i2.w;p.xz*=r/max(r0,.001);p*=i2.x*(.90+.14*e);
 float z=i1.z,x=i1.y,y=i1.x+.30-e*.45;p=vec3(p.x*cos(z)-p.y*sin(z),p.x*sin(z)+p.y*cos(z),p.z);p=vec3(p.x,p.y*cos(x)-p.z*sin(x),p.y*sin(x)+p.z*cos(x));p=vec3(p.x*cos(y)+p.z*sin(y),p.y,-p.x*sin(y)+p.z*cos(y));p+=i0.xyz;u=uv;c=i3;q=vec4(k,i2.y,i2.z,0.);lt=lit(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
ARF=`varying vec2 u;varying vec4 c,q;varying vec3 lt;${HD}${RAMP}
void main(){float k=q.x,sd=q.z,h=min(1.25,k*2.6);float d=h-u.x,ms=smoothstep(0.,.03,d)*(1.-smoothstep(.30+.5*k,1.05,d))*smoothstep(0.,.10,u.x)*smoothstep(1.,.86,u.x);
 float s=texture2D(n,vec2(u.x*.22+sd,u.y*1.5+sd)).g,s2=texture2D(n,vec2(u.x*.55-k*.25+sd,u.y*3.1)).r,s3=texture2D(n,vec2(u.x*1.9-t*.9,u.y*.8+sd)).r;float v=u.y,lip=smoothstep(.90,.975,v)*smoothstep(1.,.985,v);float fd=1.-k;vec3 e;float A;
 if(q.y<.5){/* 쇠: 번진 날의 결과 얇은 날 끝 */float br=smoothstep(.30,.72,s*.62+s2*.5);float g=(pow(v,1.9)*(.10+1.25*br)+pow(v,9.)*.5*(.3+s2))*ms*fd;e=c.rgb*(g*.66+lip*ms*fd*fd*.42*smoothstep(.3,.7,s2))*(.40+.55*min(lt.g*1.4,1.15));A=clamp(g*.34,0.,.45);}
 else if(q.y<1.5){/* 불 */float f1=texture2D(n,vec2(u.x*1.1+sd-t*.5,u.y*.42+sd)).r,f2=texture2D(n,vec2(u.x*2.7+sd,u.y*.9-t*.7)).g;float br=f1*.6+f2*.45;float w=v+(f1-.5)*.75;/* 안팎 가장자리가 모두 너울거림 */float g=smoothstep(.25,.80,w)*smoothstep(1.04,.72,v+(f2-.5)*.55)*smoothstep(.34,.66,br)*ms*1.25;g-=(.10+k*.9)*(1.-br);g=max(0.,g);e=bb(g*1.25)*smoothstep(0.,.25,g)*(1.-k*k);A=clamp(g*.4,0.,.5);}
 else if(q.y>2.5){/* 바람: 실려 가는 흙먼지 덩이. 둘레를 따라 줄이 서지 않게 결을 비스듬히 뒤틈 */vec2 P=vec2(u.x*.62+v*.55+sd-k*.22,v*.85-u.x*.38+sd*2.);float b0=texture2D(n,P*.55).b,b1=texture2D(n,P+(b0-.5)*.5).g,b2=texture2D(n,P*2.7+(b1-.5)*.35-k*.3).r;float g=smoothstep(.42+.2*k,.74,b1*.55+b2*.35+b0*.2)*smoothstep(0.,.55,v+(b2-.5)*.35)*smoothstep(1.,.62,v+(b1-.5)*.4)*ms*fd;A=g*.6;e=c.rgb*(lt+.12)*g*.62*(.55+.9*b2);}
 else{float br=s3*.5+s*.55;float g=smoothstep(.2,.85,v+(s-.5)*.6)*smoothstep(1.02,.84,v+(s3-.5)*.35)*smoothstep(.32,.70,br)*ms-(.10+k*.7)*(1.-br);g=max(0.,g)+lip*.35*fd*ms*smoothstep(.3,.7,s2);e=rmp(g*1.2,c.rgb)*(1.-k*k);A=clamp(g*.25,0.,.4);}
 e*=c.a;A*=c.a;if(bl>.5){gl_FragColor=vec4(e*.4,0.);return;}if(e.r+e.g+e.b+A<.008)discard;gl_FragColor=vec4(e,A);}`;
const AR=pool('칼',arcG,4,n_(28,18),PM(ARV,ARF),8,1);
/* ── 6 땅 자국 ── i1 도는 쪽,너비,목숨,종류 | i2 색,속빛 | i3 진하기,씨 */
const DEV=`attribute vec4 i0,i1,i2,i3;varying vec2 u,ud;varying vec4 c,q;varying float al;varying vec3 lt;${HD}${LIT}
void main(){float a=t-i0.w,k=a/i1.z;if(k<0.||k>=1.||(bl>.5&&i2.w<.01)){gl_Position=vec4(2.,2.,2.,1.);return;}float S=sin(i1.x),C=cos(i1.x),kd=i1.w;vec2 b=position.xy;vec2 f=mat2(C,-S,S,C)*b*i1.y;vec3 p=vec3(i0.x+f.x,i0.y+.035+kd*.002+i3.y*.01,i0.z+f.y);u=b;float id=min(kd,5.);ud=(vec2(mod(id,4.),floor(id/4.))+clamp(b*.5+.5,.004,.996))*vec2(.25,.5);if(kd>5.5||abs(kd-2.)<.5)ud=vec2(i1.y,0.);c=i2;q=vec4(k,a,kd,i3.y);al=i3.x;lt=lit(p+vec3(0.,.4,0.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
DEF=`varying vec2 u,ud;varying vec4 c,q;varying float al;varying vec3 lt;uniform sampler2D d1,ci;${HD}${RAMP}
/* 서리 결은 크기가 커져도 늘어나지 않게 땅 크기로 이어 붙임 */
vec3 fro(vec2 p){p=abs(fract(p*.5)*2.-1.)*.80+.10;return texture2D(d1,(p+vec2(2.,0.))*vec2(.25,.5)).rgb;}
void main(){float k=q.x,a=q.y,kd=q.z,sd=q.w,r=length(u);vec3 x;if(abs(kd-2.)<.5){vec2 w=u*ud.x*.42+sd*7.;float m=smoothstep(.35,.65,texture2D(n,w*.21).g);vec3 a1=fro(w),a2=fro(mat2(.6,.8,-.8,.6)*w*1.37+.3);float n1=texture2D(n,w*.33).r;x=mix(a1,a2,m);x.g=mix(x.g,n1,.45);x.r=smoothstep(1.,.45,r+(n1-.5)*.7)*(.35+.65*smoothstep(.3,.7,x.g+n1*.3));x.b*=.35*x.r;}else x=texture2D(d1,ud).rgb;float z=texture2D(n,u*.55+sd).r,z2=texture2D(n,u*1.7+sd).r;float cv=texture2D(ci,u*.5+.5).r;vec3 e=vec3(0.),b=vec3(0.);float A=0.;
 if(kd<5.5){float gr=smoothstep(0.,.18,a*(kd<.5?6.:3.2)-r*.9-(z-.5)*.5);/* 사라질 때는 얼룩지며 옅어짐 */float fd=smoothstep(-.1,.35,(1.-k)*1.5-z*.8);A=x.r*gr*fd;
  if(kd<.5){b=vec3(.07,.058,.052)*(.4+1.9*x.g)*lt;A*=.72;e=bb(x.b*c.a*(1.15-min(1.,a*.55))*(.7+.5*z2))*gr*x.b;}
  else if(kd<1.5){b=vec3(.17,.14,.12)*x.g*lt*1.5;A*=.92;float h=x.b*c.a*(1.-smoothstep(.02,.7,k))*(.25+1.25*smoothstep(.34,.66,z2*.6+z*.4))*(1.12-.55*r);e=(c.r>.8&&c.b<.35?bb(h*1.1):rmp(h*1.5,mix(c.rgb,vec3(.7),.22)))*smoothstep(.10,.5,h)*gr;}
  else if(kd<2.5){b=mix(vec3(.50,.60,.68),vec3(.90,.95,.98),x.g)*(.30+.75*x.g)*min(lt*1.25,vec3(1.1));A*=.24+.42*smoothstep(.3,.7,z2);e=c.rgb*x.b*c.a*.35*gr*(1.-k);}
  else if(kd<3.5){float bu=smoothstep(.45,.9,texture2D(d1,ud+vec2(0.,.0)).g);float og=mix(.34+.3*z,x.g,.30);b=c.rgb*(.16+1.05*og)*lt*.95;A*=.55+.35*smoothstep(.3,.7,z);A*=smoothstep(.15,.6,x.r+z2*.35);e=c.rgb*smoothstep(.5,.8,z2)*c.a*.16*A*(1.-k)*gr;}
  else{b=c.rgb*(.25+1.7*x.g)*lt+(c.rgb*.9+vec3(.14))*pow(x.g,3.)*.9*lt*(1.-k*.7);A=smoothstep(.25,.6,A)*.93;}}
 else if(kd<6.5){/* 밀려 나가는 고리: 흙먼지 띠와 얇은 앞날 */float R=1.-pow(1.-k,2.2);float an=atan(u.y,u.x)*.9549;float w=texture2D(n,vec2(an+sd,r*.35-k*.25)).r,w2=texture2D(n,vec2(an*2.+sd,r*.6)).g;float f=r-R*.93-(w-.5)*.10;float g=smoothstep(-.34,-.02,f)*smoothstep(.05,-.01,f)*(.15+1.2*w*w2*1.6);float lp_=exp(-pow(f/.022,2.))*(.35+w);g*=(1.-k)*smoothstep(1.,.95,r);b=mix(vec3(.42,.38,.33),c.rgb,.35)*lt;A=g*.42;e=c.rgb*(lp_*w2*(1.-k)*(1.-k)*.5+g*.07)*c.a*smoothstep(1.,.95,r);}
 else if(kd<7.5){/* 땅에 지져지는 문양: 결대로 끊기고 스러짐 */float an=atan(u.y,u.x)*.9549;float w=texture2D(n,vec2(an+sd,r*.9)).r,w2=texture2D(n,u*1.9+sd+t*.02).r*.6+texture2D(n,u*4.3-sd).r*.4;float R=.91+(w-.5)*.08;float f=r-R;float ed=smoothstep(-min(.05,.10/ud.x),-.002,f)*smoothstep(min(.014,.035/ud.x),.0,f)*smoothstep(.30,.62,w2+.08);float fi=smoothstep(R,R-.75,r)*0.+pow(clamp(r/R,0.,1.),3.)*step(f,0.)*smoothstep(.35,.8,w*.6+w2*.55)*.55;float pu=.75+.25*sin(t*9.);float g=(ed*.8+fi*(.5+.6*k))*smoothstep(0.,.1,k)*(1.-smoothstep(.72,1.,k));e=(c.r>.8&&c.b<.45&&c.g<.6?bb(g*.9*pu):rmp(g*.95*pu,c.rgb))*c.a;A=min(.6,g*.5+.16*step(f,0.)*smoothstep(0.,.1,k)*(1.-smoothstep(.72,1.,k)));b=vec3(.03);}
 else{/* 낮게 깔린 기운 */float an=atan(u.y,u.x)*.9549;float w=texture2D(n,vec2(an+t*.05,r*.5-t*.12+sd)).r;float g=smoothstep(1.,.25,r+(w-.5)*.9)*smoothstep(.3,.75,w*.6+z2*.5);g*=smoothstep(0.,.12,k)*smoothstep(1.,.5,k);b=c.rgb*lt*.8;A=g*.34;e=c.rgb*g*c.a*.20;}
 e*=al;A*=al;if(bl>.5){gl_FragColor=vec4(e*.5,0.);return;}if(A+e.r+e.g+e.b<.006)discard;gl_FragColor=vec4(b*A+e,A);}`;
const DE=pool('자국',quad,4,n_(96,56),PM(DEV,DEF,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),3,1),DK={scorch:0,crack:1,frost:2,ooze:3,blood:4,bloodd:5,ring:6,seal:7,haze:8};
/* ── 공기가 밀리는 일그러짐: 마지막 화면 마무리에 고리 둘만 얹음 ── */
const SH={v:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)],s:[{t:1e9},{t:1e9}],i:0,as:{value:1}};
{const M=GFX.fin,a='vec3 c=texture2D(m,U).rgb;';if(M&&M.fragmentShader.includes(a)){M.uniforms.sk={value:SH.v};M.uniforms.ska=SH.as;M.fragmentShader=M.fragmentShader.replace('uniform sampler2D n;','uniform sampler2D n;uniform vec4 sk[2];uniform float ska;').replace(a,'for(int i=0;i<2;i++)if(sk[i].w>0.){vec2 q=(u-sk[i].xy)*vec2(ska,1.3);float r=length(q),f=(r-sk[i].z)/(.25*sk[i].z+.01);U-=q/max(r,.001)*vec2(1./ska,1.)*exp(-f*f*3.)*sk[i].w;}'+a)}}
const _v=V();
/* ══ 낱 재료 ══ */
const X={sk:null,mu:0,pools,iceM,rockM};
const R1=Math.random,sgn=()=>R1()<.5?-1:1;
X.fire=(x,y,z,o={})=>{const s=o.s||1,n=room(OV,o.n||1),r=o.r||0,ti=o.c!==undefined?1:0;for(let i=0;i<n;i++){const a=rf(0,TAU),q=Math.sqrt(R1())*r,b=o.a!==undefined?o.a+rf(-1,1)*(o.wd||.3):a,v=(o.v||0)*rf(.5,1.1),z_=s*rf(.72,1.2);spr(OV,2,1,x+Math.cos(a)*q,Math.max(0,y-z_*.25),z+Math.sin(a)*q,Math.sin(b)*v,(o.up||0)*rf(.6,1.2),Math.cos(b)*v,(o.life||.75)*rf(.8,1.25),z_*.5,z_*.62,rf(-.6,.6),rf(-.3,.3),o.c||0xff7a20,o.al||1,(o.heat||1)*rf(.9,1.15),.5,1.55,ti,o.drag||1.5,0,(o.d||0)+(n>1?rf(0,o.sp||.08):0))}};
/* 뿜는 불: 나가는 쪽으로 누운 불꽃 */
X.jet=(x,y,z,a,o={})=>{const n=room(OV,o.n||1);for(let i=0;i<n;i++){const b=a+rf(-1,1)*(o.wd||.16),v=(o.v||11)*rf(.8,1.15),s=(o.s||1)*rf(.8,1.2);spr(OV,2,3,x,y,z,Math.sin(b)*v,o.up===undefined?rf(-.2,.9):o.up*rf(.85,1.12),Math.cos(b)*v,(o.life||.5)*rf(.8,1.2),s*.35,s*.85,0,0,o.c||0xff7a20,1,(o.heat||1.1),.55,1.5,o.c!==undefined?1:0,1.6,0,o.d||0)}};
X.smoke=(x,y,z,o={})=>{const s=o.s||1,n=room(UN,o.n||1),r=o.r||0;for(let i=0;i<n;i++){const a=rf(0,TAU),q=Math.sqrt(R1())*r,b=o.a!==undefined?o.a+rf(-1,1)*(o.wd||.4):a,v=(o.v||0)*(o.ev?rf(.94,1.04):rf(.4,1.1)),z_=s*rf(.75,1.25);spr(UN,1,0,x+Math.cos(a)*q,y,z+Math.sin(a)*q,Math.sin(b)*v,(o.up===undefined?.6:o.up)*rf(.6,1.3),Math.cos(b)*v,(o.life||1.4)*rf(.75,1.2),z_*.45,z_,rf(0,TAU),rf(-.5,.5),o.c===undefined?0x4a443e:o.c,(o.al||.6)*rf(.8,1.1),0,1,1,0,o.drag||1.6,o.g||0,(o.d||0)+(n>1?rf(0,o.sp||.06):0))}};
/* 감겨 오르는 바람 기둥. 프레임마다 조금씩 부름 */
X.swirl=(x,z,R_,H_,o={})=>{if(X.mu)return;const y0=hgt(x,z),t=FT.value,W=-(o.w||9),n=room(UN,o.n||3);for(let i=0;i<n;i++){const u=Math.pow(R1(),.75),r=(.14+.86*u*u)*R_;spr(UN,1,0,x,y0+.08+u*H_,z,(o.vx||0),rf(.6,1.5),(o.vz||0),rf(.34,.5),(.16+.34*u)*(.45+R_*.45),(.26+.50*u)*(.5+R_*.5),t*W+u*4.5+(i%3)*2.094+rf(-.55,.55),rf(-.22,.22),o.c||0xd6c9b0,(o.al||1)*(1-.25*u),0,r,.46,W*(1.25-.5*u),.01,0)}
 if(R1()<.5){const u=rf(.2,1);X.slash(x,y0+.1+u*H_,z,{el:"wind",r:(.2+.9*u*u)*R_,rot:-t*W*.9+u*5,roll:rf(-.14,.14),tilt:rf(-.10,.10),c:o.c||0xe8dcc4,al:1,w:1.3,life:.26})}};
X.dust=(x,z,o={})=>{const r=o.r||1,n=room(UN,o.n||6),y=hgt(x,z);for(let i=0;i<n;i++){const a=(i+R1())/n*TAU,v=r*rf(1.5,2.9);spr(UN,1,0,x+Math.sin(a)*r*.25,y+.16+r*.05,z+Math.cos(a)*r*.25,Math.sin(a)*v,rf(.1,.5),Math.cos(a)*v,rf(.7,1.25),r*.2+.12,r*rf(.34,.5)+.25,rf(0,TAU),rf(-.5,.5),o.c||dstC(),(o.al||.5)*rf(.7,1.1),0,1,1,0,2.6,0,o.d||0)}};
/* 땅 흙빛: 눈밭·굴·사막에 맞춤 */
const DUST={sand:0xc0a070,snow:0xe6eef8,ice:0xd0e2f0,ash:0x6a6c72,emb:0x5a463c,stone:0x8e8a82,wet:0x77807c,wat:0x9ab0b4,mud:0x5a5442,damp:0x6c6252,leaf:0x746a52,dirt:0x86745c};
const dstC=()=>{try{return G.m&&G.m.thm.dst||G.m&&DUST[RGK[thKey(G.m.thm)]]||0x86745c}catch(e){return 0x86745c}};
X.dustC=dstC;
X.sparks=(x,y,z,o={})=>{const n=room(ST,o.n||8),wd=o.wd===undefined?.8:o.wd,v=o.v||8,c=o.c||0xffa040;for(let i=0;i<n;i++){const a=o.a===undefined?rf(0,TAU):o.a+rf(-wd,wd),q=v*(.25+.85*Math.pow(R1(),1.4)),e=rf(0,1),h=Math.sqrt(1-e*e*.6);stk(0,x,y+rf(-.08,.08),z,Math.sin(a)*q*h,(o.up===undefined?.45:o.up)*v*rf(.1,1.1),Math.cos(a)*q*h,(o.life||.55)*rf(.45,1.25),(o.w||.022)*rf(.7,1.4),o.len||.032,o.drag||1.9,o.g===undefined?11:o.g,c,o.d||0)}};
X.drops=(x,y,z,o={})=>{const n=room(ST,o.n||8),wd=o.wd===undefined?.7:o.wd,v=o.v||4;for(let i=0;i<n;i++){const a=o.a===undefined?rf(0,TAU):o.a+rf(-wd,wd),q=v*(.2+.9*R1());stk(1,x+rf(-.06,.06),y+rf(-.15,.15),z+rf(-.06,.06),Math.sin(a)*q,(o.up===undefined?.7:o.up)*v*rf(.15,1.1),Math.cos(a)*q,(o.life||.75)*rf(.7,1.2),(o.w||.032)*rf(.5,1.7),.035,.7,13,o.c===undefined?0x94100a:o.c,o.d||0)}};
X.motes=(x,y,z,o={})=>{const n=room(ST,o.n||6),r=o.r||.5;for(let i=0;i<n;i++){const a=rf(0,TAU),q=Math.sqrt(R1())*r;stk(2,x+Math.cos(a)*q,y+rf(0,o.h||.6),z+Math.sin(a)*q,rf(-.3,.3)+(o.vx||0),(o.up||.9)*rf(.5,1.5),rf(-.3,.3)+(o.vz||0),(o.life||1.1)*rf(.7,1.3),(o.w||.018)*rf(.6,1.5),.02,.6,-.3,o.c||0xffa050,(o.d||0)+rf(0,.12))}};
X.ash=(x,y,z,o={})=>{const n=room(ST,o.n||5);for(let i=0;i<n;i++)stk(3,x+rf(-.4,.4),y+rf(0,.6),z+rf(-.4,.4),rf(-.7,.7),rf(.6,2),rf(-.7,.7),rf(.9,1.7),rf(.014,.032),.02,.9,1.1,o.c||0x1a1614,o.d||0)};
const MC=[0xbfe6ff,0x6a5f54,0xd8cba8,0x3a2c26],mc=m=>m===1?dstC():MC[m];
X.frag=(x,y,z,o={})=>{if(GNB.v&&o.mat>=1&&o.mat<2)return;/* 안 깨진 땅에서 돌조각이 날지 않게 */const n=room(CR,o.n||5),m=o.mat||0,v=o.v||4.5,s=o.s||.14,wd=o.wd===undefined?.8:o.wd;for(let i=0;i<n;i++){const a=o.a===undefined?rf(0,TAU):o.a+rf(-wd,wd),q=v*rf(.3,1.1),k=s*rf(.45,1.5),fl=m?rf(.7,1.1):rf(1.2,2.4);cry(m,x+rf(-.1,.1),y+rf(-.12,.12),z+rf(-.1,.1),Math.sin(a)*q,(o.up===undefined?.9:o.up)*v*rf(.3,1.1),Math.cos(a)*q,(o.life||.95)*rf(.7,1.25),k,k*fl,o.c||mc(m),.5,14,rf(6,20)*sgn(),o.hot===undefined?1:o.hot,o.d||0)}};
/* 번들거리는 반투명 조각이라 재료 0 은 모서리가 살아 있음. tl 은 a 쪽으로 눕는 정도 */
X.spike=(x,z,o={})=>{if(!room(CR,1)&&(X.mu||R1()<.5))return;const m=o.mat||0,h=o.h||1.2,a=o.a||0,tl=o.tl||0;cry(m+8,x,hgt(x,z)-.03,z,Math.sin(a)*Math.sin(tl)+rf(-.04,.04),Math.cos(tl),Math.cos(a)*Math.sin(tl)+rf(-.04,.04),(o.life||1)*rf(.9,1.12),(o.w||h*.2)*2.2,h/.76,o.c||mc(m),0,0,0,o.hot===undefined?1:o.hot,o.d||0)};
X.dart=(x,y,z,vx,vy,vz,life,o={})=>{if(!room(CR,1))return;const h=o.h||1;cry((o.mat||0)+16,x,y,z,vx,vy,vz,life,(o.w||h*.15)*1.9,h/1.1,o.c||MC[o.mat||0],0,0,0,1,o.d||0)};
X.spikes=(x,z,o={})=>{const r=o.r||1,n=Math.ceil((o.n||8)*(LOW?.65:1)),h=o.h||1.5,sp=o.sp===undefined?.14:o.sp,d=o.d||0,life=o.life||1;X.spike(x,z,{h:h*1.25,w:h*.2,life,d,mat:o.mat,c:o.c});for(let i=0;i<n;i++){const k=(i+.6)/n,a=i*2.4+rf(-.3,.3),q=r*Math.sqrt(k),hh=h*(1.1-k*.62)*rf(.7,1.15);X.spike(x+Math.sin(a)*q,z+Math.cos(a)*q,{h:hh,w:hh*rf(.13,.2),a,tl:.12+k*.55+rf(-.08,.08),life:life*rf(.85,1.1),d:d+k*sp,mat:o.mat,c:o.c})}};
/* 번개 */
X.bolt=(x,y,z,X_,Y,Z,o={})=>{if(!room(BO,1)&&(X.mu||R1()<.6))return;const w=o.w||.16,c=o.c||0x8fb4ff,life=o.life||.24,d=o.d||0,L=Math.hypot(X_-x,Y-y,Z-z),jag=o.jag===undefined?Math.min(.11,.5/Math.sqrt(L+1)*.3):o.jag,sd=rf(0,90);rib(0,x,y,z,X_,Y,Z,life,w,jag,sd,c,o.al||1,d);const nb=room(BO,o.br===undefined?Math.min(4,L*.4):o.br);for(let i=0;i<nb;i++){const u=rf(.15,.85),l=L*rf(.12,.3),dx=(X_-x)/L,dy=(Y-y)/L,dz=(Z-z)/L;rib(0,x,y,z,X_,Y,Z,life*rf(.6,1),w*rf(.3,.5),jag,sd,c,(o.al||1)*.8,d,u,(dx*.7+rf(-.8,.8))*l,(dy*.6+rf(-.5,.5))*l,(dz*.7+rf(-.8,.8))*l)}};
X.strike=(x,z,k=1,c=0x8fb4ff)=>{const y=hgt(x,z),ox=rf(-2.4,2.4),oz=rf(-2.4,2.4);X.bolt(x+ox,y+13,z+oz,x,y,z,{w:.42*k,jag:.055,br:5,life:.34,c});X.bolt(x+ox,y+13,z+oz,x,y,z,{w:.22*k,jag:.07,br:1,life:.16,c,d:.13});const n=n_(6,4);for(let i=0;i<n;i++){const a=i/n*TAU+rf(-.4,.4),r=rf(1,2.2)*k;X.bolt(x,y+.12,z,x+Math.sin(a)*r,y+.05,z+Math.cos(a)*r,{w:.10*k,jag:.12,br:1,life:rf(.18,.36),c,d:rf(0,.05)})}X.glow(x,y+.5,z,{s:2.6*k,c,life:.16,al:.9});X.sparks(x,y+.15,z,{n:16*k,v:9*k,up:.8,c:0xcfe0ff,life:.5});X.decal('scorch',x,z,{r:1.15*k,glow:.35,life:4});X.decal('crack',x,z,{r:1.1*k,c,glow:1,life:1.1,al:.7});X.smoke(x,y+.2,z,{n:2,s:1.2*k,r:.3,c:0x50525c,al:.5,life:1.2});X.frag(x,y+.1,z,{n:4*k,mat:1,v:4.5,s:.09});X.shock(x,y+.3,z,1.6*k,.5);X.light(x,y+2,z,c,9*k,.22)};
/* 스친 줄 */
X.line=(x,y,z,X_,Y,Z,o={})=>{if(room(BO,1))rib(o.hold?2:1,x,y,z,X_,Y,Z,o.life||.2,o.w||.09,0,rf(0,9),o.c||0xfff0d8,o.al||1,o.d||0)};
const _a1=V(),_a2=V();
X.cut=(x,y,z,len,ang,o={})=>{_a1.setFromMatrixColumn(cam.matrixWorld,0);_a2.setFromMatrixColumn(cam.matrixWorld,1);const c=Math.cos(ang)*len*.5,s=Math.sin(ang)*len*.5,dx=_a1.x*c+_a2.x*s,dy=_a1.y*c+_a2.y*s,dz=_a1.z*c+_a2.z*s;X.line(x-dx,y-dy,z-dz,x+dx,y+dy,z+dz,o)};
X.slash=(x,y,z,o={})=>{if(X.mu)return;room(AR,1);const life=o.life||.28,t0=FT.value+(o.d||0),i=take(AR,t0,life),a=AR.a,e=o.el;S4(a,i,x,y,z,t0);S4(a,i+4,o.rot||0,o.tilt||0,o.roll||0,life);S4(a,i+8,o.r||1.6,e==='wind'?3:e==='fire'?1:e&&e!=='phys'?2:0,R1(),o.w||1);col(o.c!==undefined?o.c:e&&EN[e]&&e!=='phys'?EN[e].c:0xdfe6ee);S4(a,i+12,Cc.r,Cc.g,Cc.b,o.al||1);
 /* 불 묻은 날은 지난 자리에 불꽃이 잠깐 남음 */if(e==='fire'){const R_=(o.r||1.6)*.86,n=LOW?3:5;for(let q=0;q<n;q++){const b=(o.rot||0)+(q/(n-1)-.5)*1.9+rf(-.15,.15);X.fire(x+Math.sin(b)*R_,y-.25,z+Math.cos(b)*R_,{s:rf(.4,.75),a:b,v:1.5,life:.42,d:(o.d||0)+.03+q*.018});}X.sparks(x+Math.sin(o.rot||0)*R_,y,z+Math.cos(o.rot||0)*R_,{n:5,a:(o.rot||0)+.9,wd:.8,v:6,life:.45})}};
X.decal=(kd,x,z,o={})=>{if(GNB.v&&kd==='crack')return;if(!room(DE,1)&&(X.mu||R1()<.7))return;const life=o.life||5,t0=FT.value+(o.d||0),i=take(DE,t0,life),a=DE.a;S4(a,i,x,hgt(x,z),z,t0);S4(a,i+4,o.rot===undefined?rf(0,TAU):o.rot,o.r||1,life,DK[kd]);col(o.c===undefined?0xff8030:o.c);S4(a,i+8,Cc.r,Cc.g,Cc.b,o.glow===undefined?0:o.glow);S4(a,i+12,o.al||1,R1(),0,0)};
X.ring=(x,z,o={})=>X.decal('ring',x,z,{r:o.r||2,c:o.c===undefined?0xd8ccb8:o.c,glow:o.glow===undefined?.7:o.glow,life:o.life||.5,al:o.al||1,d:o.d});
X.glow=(x,y,z,o={})=>{if(room(OV,1))spr(OV,3,0,x,y,z,0,0,0,o.life||.16,(o.s||1)*.7,o.s||1,0,0,o.c||0xffc080,o.al||.7,1,0,1,0,1,0,o.d||0)};
X.air=(x,y,z,o={})=>{if(room(OV,1))spr(OV,6,o.flat?2:0,x,y,z,0,0,0,o.life||.26,o.s||1,o.s||1,rf(0,6),0,o.c||0xd8d8d8,o.al||.4,1,0,1,0,1,0,o.d||0)};
X.shaft=(x,z,o={})=>{if(!room(OV,1))return;const h=o.h||4,r=o.r||.8,s=r;spr(OV,4,1,x,hgt(x,z),z,0,0,0,o.life||.9,s,s*.9,0,0,o.c||0xffe2a0,o.al||.8,1,0,h/s*.5,0,1,0,o.d||0)};
X.wisp=(x,y,z,o={})=>{const n=room(OV,o.n||2),r=o.r||.3;for(let i=0;i<n;i++){const a=rf(0,TAU),s=(o.s||1)*rf(.7,1.25);spr(OV,5,1,x+Math.cos(a)*r*R1(),y+rf(-.1,.2),z+Math.sin(a)*r*R1(),Math.cos(a)*(o.v||.3),(o.up||.9)*rf(.6,1.3),Math.sin(a)*(o.v||.3),(o.life||1)*rf(.75,1.25),s*.35,s*.6,rf(-.8,.8),rf(-.4,.4),o.c||0x9fb0ff,o.al||.8,1,0,1.9,1,.8,0,(o.d||0)+(n>1?rf(0,.15):0))}};
X.paper=(x,y,z,o={})=>{const n=room(UN,o.n||3),k={talis:7,leaf:8,feat:9}[o.kd||'talis'],as=k===7?2:1;for(let i=0;i<n;i++){const a=rf(0,TAU),v=(o.v||1.6)*rf(.4,1.1),s=(o.s||.13)*rf(.8,1.2);spr(UN,k,0,x+Math.cos(a)*(o.r||.3),y+rf(0,.5),z+Math.sin(a)*(o.r||.3),Math.cos(a)*v,(o.up||1.6)*rf(.5,1.2),Math.sin(a)*v,(o.life||1.3)*rf(.8,1.2),s,s,rf(0,TAU),rf(-3,3),o.c||0x6a7a34,1,k===7?1:.012,1,as,0,1.1,1.1,o.d||0)}};
X.shock=(x,y,z,r,k=1)=>{if(X.mu||!OPT.fx2||Q<.55)return;const s=SH.s[SH.i=(SH.i+1)%2];s.x=x;s.y=y;s.z=z;s.r=r;s.k=k;s.t=0};
X.light=(x,y,z,c,i=5,sec=.3)=>{if(X.mu)return;i=Math.min(i,10);const l=lights[li=(li+1)%2];l.color.set(c);l.position.set(x,y,z);l.intensity=i*.4;l.userData.d=i*.4/sec};
/* ══ 속성 ══ c 빛, k 짙은 쪽, sp 불똥 */
const EN={fire:{c:0xff7a20,sp:0xffa040,l:0xff7a28},cold:{c:0x9fdcff,sp:0xd8f2ff,l:0x86ccff},ltn:{c:0x8fb4ff,sp:0xcfe0ff,l:0x9cbcff},pois:{c:0x7cc030,sp:0xa4e04c,l:0x80d040},mag:{c:0xa080f0,sp:0xc8b0ff,l:0xa488ff},holy:{c:0xffd480,sp:0xffe8b0,l:0xffd890},phys:{c:0xe8dcc8,sp:0xffc070,l:0xffd8a0}};
X.EN=EN;
/* 색만 알 때 어느 속성인지 */
const _q={};const elC=new Map();X.elOf=c=>{let e=elC.get(c);if(e)return e;col(c).getHSL(_q);const h=_q.h,s=_q.s,l=_q.l;e=s<.22||l>.93?'phys':h<.095||h>.94?'fire':h<.17?(l>.62?'holy':'fire'):h<.45?'pois':h<.585?'cold':h<.665?(s>.5?'ltn':'cold'):h<.9?'mag':'fire';if(elC.size<400)elC.set(c,e);return e};
/* ── 터짐 ── */
X.blast=(e,x,y,z,r=2,o={})=>{const g=hgt(x,z),s=r,N=EN[e]||EN.phys,big=clamp01((r-1)/3);
 if(e==='fire'){/* 하얀 속 → 불덩이 → 그을음 */const n=Math.max(2,Math.round(2+r*.7));for(let i=0;i<n;i++){const a=i/n*TAU+rf(-.4,.4),q=i?r*.34:0,v=i?r*.55:0;if(room(OV,1))spr(OV,0,0,x+Math.sin(a)*q,y+(i?rf(-.05,.3)*r*.5:r*.12),z+Math.cos(a)*q,Math.sin(a)*v,rf(.3,.8)*(.4+r*.16),Math.cos(a)*v,rf(.75,1.05)*(.75+r*.10),s*(i?.46:.66),s*(i?rf(.85,1.1):1.42),rf(-.5,.5),rf(-.25,.25),0xff7a20,1,rf(1,1.2),1,1,0,1.6,0,i?rf(0,.06):0)}
  X.glow(x,y+.2,z,{s:r*1.15,c:0xffb060,life:.14,al:.85});X.sparks(x,y,z,{n:10+r*6,v:5+r*2.2,up:.9,c:0xffa040,life:.75,w:.02+r*.003});X.frag(x,y,z,{n:2+r*1.6,mat:3,v:3+r*1.1,s:.07+r*.016});X.fire(x,g+.05,z,{n:2+r*1.2,r:r*.5,s:.8+r*.28,life:.95,d:.12,sp:.25});X.smoke(x,y+r*.3,z,{n:1+r*.8,r:r*.35,s:r*.85,c:0x3a322c,al:.58,up:1.1,life:1.7,d:.22});X.ash(x,y+r*.4,z,{n:3+r*2,d:.2});X.decal('scorch',x,z,{r:r*.92,glow:.95,life:6});X.ring(x,z,{r:r*1.35,c:0xffb070,glow:.55,life:.42});X.motes(x,y,z,{n:4+r*2,r:r*.5,up:1.6,c:0xff8a30,life:1.4,d:.15})}
 else if(e==='cold'){X.spikes(x,z,{r:r*.62,n:4+r*2.4,h:.75+r*.35,life:.95,sp:.07});X.frag(x,g+.5,z,{n:6+r*3.5,mat:0,v:3.5+r*1.1,s:.07+r*.014});X.smoke(x,g+.25,z,{n:3+r*1.6,r:r*.3,v:r*1.3,s:.6+r*.36,c:0xc4d8e6,al:.42,up:.15,life:1.25});X.decal('frost',x,z,{r:r*1.15,c:0x9fdcff,glow:.5,life:4.5});X.ring(x,z,{r:r*1.3,c:0xcfe8f6,glow:.5,life:.4});X.motes(x,g+.3,z,{n:5+r*2,r:r*.6,up:.5,c:0xcfeaff,life:1.3,w:.012});X.glow(x,y,z,{s:r*.9,c:0xbfe4ff,life:.12,al:.6})}
 else if(e==='ltn'){const n=Math.round(4+r*1.6);for(let i=0;i<n;i++){const a=i/n*TAU+rf(-.35,.35),q=r*rf(.6,1.1);X.bolt(x,y,z,x+Math.sin(a)*q,g+rf(.05,.9),z+Math.cos(a)*q,{w:.10+r*.018,jag:.11,br:1,life:rf(.16,.34),d:rf(0,.07)})}X.glow(x,y+.1,z,{s:r*1.1,c:0xa8c4ff,life:.14,al:.95});X.sparks(x,y,z,{n:10+r*5,v:6+r*2,c:0xcfe0ff,life:.45});X.decal('scorch',x,z,{r:r*.75,glow:.3,life:4});X.ring(x,z,{r:r*1.25,c:0xb8ccff,glow:.6,life:.34});X.smoke(x,g+.3,z,{n:2,r:r*.3,s:.6+r*.3,c:0x565a68,al:.4,life:1})}
 else if(e==='pois'){X.smoke(x,g+.35,z,{n:4+r*2.4,r:r*.35,v:r*.9,s:.7+r*.45,c:0x6f9438,al:.55,up:.35,life:2});X.smoke(x,g+.3,z,{n:2+r,r:r*.3,v:r*.6,s:.6+r*.3,c:0x2e3a1c,al:.5,up:.5,life:1.6,d:.08});X.drops(x,g+.4,z,{n:10+r*5,v:3.2+r,up:1.1,c:0x6f9a1c,w:.035});X.decal('ooze',x,z,{r:r*.95,c:0x6a9a24,glow:.5,life:5});X.motes(x,g+.1,z,{n:5+r*2,r:r*.7,up:.8,c:0x9ad048,life:1.5,d:.15});X.ring(x,z,{r:r*1.2,c:0x93ae58,glow:.35,life:.5})}
 else{const c=o.c||N.c,h=e==='holy';X.glow(x,y,z,{s:r*1.05,c,life:.16,al:.9});X.ring(x,z,{r:r*1.3,c,glow:.8,life:.42});if(e==='phys'){X.dust(x,z,{r:r*.8,n:6+r*2});X.frag(x,g+.15,z,{n:4+r*3,mat:1,v:3+r,s:.07+r*.02});X.sparks(x,y,z,{n:6+r*3,v:6+r});X.decal('crack',x,z,{r:r*.85,c:0xffa860,glow:.1,life:4.5})}else{X.wisp(x,g+.2,z,{n:2+r*1.6,r:r*.5,s:.8+r*.25,c,up:1.6,v:.8});X.fire(x,g+.1,z,{n:2+r,r:r*.45,s:.45+r*.18,c,life:.7});X.motes(x,y,z,{n:8+r*3,r:r*.5,up:1.5,c:N.sp});X.decal(h?'seal':'haze',x,z,{r:r*1.1,c,glow:.7,life:h?1:1.3});h?X.shaft(x,z,{r:r*.5,h:r*1.8+1.5,c,life:.7}):X.smoke(x,g+.4,z,{n:2+r,r:r*.3,v:r*.5,s:.6+r*.3,c:0x2a2434,al:.5,life:1.2})}}
 if(r>1.4)X.shock(x,y,z,r*1.1,.35+big*.55);X.light(x,y+1,z,N.l,5+r*1.5,.3+r*.04)};
/* ── 몸에 닿음 ── a 는 맞고 밀리는 쪽 */
X.hit=(e,x,y,z,a=0,k=1)=>{
 if(e==='fire'){if(room(OV,1))spr(OV,0,0,x,y,z,Math.sin(a)*1.2,.7,Math.cos(a)*1.2,rf(.5,.65),.24*k,.72*k,rf(-.6,.6),0,0xff7a20,1,1.15,1,1,0,2,0);X.fire(x,y-.35,z,{n:2*k,r:.22,s:.62*k,life:.6,a,v:.9});X.sparks(x,y,z,{n:8*k,a,wd:1,v:7,c:0xffa040,life:.5});X.glow(x,y,z,{s:.9*k,c:0xffa050,life:.10,al:.6});X.smoke(x,y+.2,z,{n:1,s:.8*k,c:0x332b26,al:.5,life:.9,d:.12})}
 else if(e==='cold'){X.frag(x,y,z,{n:5*k,mat:0,a,wd:1.2,v:4.2,s:.075*k});X.smoke(x,y,z,{n:2*k,a,wd:.8,v:1.6,s:.62*k,c:0xc8dcea,al:.45,up:-.2,life:.75});X.sparks(x,y,z,{n:5*k,a,wd:1.2,v:5,c:0xd4eeff,life:.35,w:.014});X.glow(x,y,z,{s:.7*k,c:0xcfeaff,life:.08,al:.5})}
 else if(e==='ltn'){const n=LOW?2:3;for(let i=0;i<n;i++){const b=rf(0,TAU),r=rf(.5,1)*k;X.bolt(x+rf(-.15,.15),y+rf(-.5,.5),z,x+Math.sin(b)*r,y+rf(-.95,.5),z+Math.cos(b)*r,{w:.065*k,jag:.16,br:1,life:rf(.12,.26),d:i*.03})}X.sparks(x,y,z,{n:9*k,v:7.5,c:0xcfe0ff,life:.4,w:.017});X.glow(x,y,z,{s:1*k,c:0xa8c4ff,life:.09,al:.75})}
 else if(e==='pois'){X.drops(x,y,z,{n:8*k,a,wd:1.3,v:3.2,c:0x6f9a1c});X.smoke(x,y-.1,z,{n:2*k,a,v:.8,s:.66*k,c:0x6f9438,al:.5,up:.25,life:1.1})}
 else if(e==='mag'||e==='holy'){const N=EN[e];X.fire(x,y-.3,z,{n:2*k,r:.2,s:.58*k,c:N.c,life:.55});X.wisp(x,y-.3,z,{n:2*k,s:.72*k,c:N.c,up:1.2});X.sparks(x,y,z,{n:5*k,a,wd:1.4,v:5,c:N.sp,life:.4,g:2});X.glow(x,y,z,{s:.85*k,c:N.c,life:.11,al:.6})}
 else{X.sparks(x,y,z,{n:6*k,a,wd:.7,v:8,c:0xffc070,life:.32,w:.017});X.smoke(x,y-.1,z,{n:1,a,v:1,s:.4*k,c:dstC(),al:.25,life:.5})}};
/* ── 손에 모임 ── k 0..1 */
X.gather=(e,x,y,z,k)=>{const s=.3+k*.55,N=EN[e]||EN.phys;
 if(e==='fire'){X.fire(x,y-.12,z,{n:1.4,r:.05,s:s*.9,life:.34,heat:1.15});X.sparks(x,y,z,{n:2,v:1.6,up:1,g:-1,life:.5,w:.012})}
 else if(e==='cold'){for(let i=0;i<2;i++){const b=rf(0,TAU),r=.5;if(room(CR,.8))cry(0,x+Math.cos(b)*r,y+rf(-.25,.35),z+Math.sin(b)*r,-Math.cos(b)*r/.24,0,-Math.sin(b)*r/.24,.27,.045*s+.02,.15*s+.05,0xbfe6ff,.1,0,8,0)}X.smoke(x,y-.05,z,{n:1,s:s*.7,c:0xc8dcea,al:.4,up:-.5,life:.55})}
 else if(e==='ltn'){const b=rf(0,TAU),r=.3+.4*k;X.bolt(x+Math.cos(b)*r,y+rf(-.35,.45),z+Math.sin(b)*r,x,y,z,{w:.05,jag:.16,br:1,life:.13});X.sparks(x,y,z,{n:2,v:3,c:0xcfe0ff,life:.25,w:.012})}
 else if(e==='pois'){X.smoke(x,y-.05,z,{n:1,s:s*.8,c:0x6f9438,al:.5,up:-.3,life:.6});X.drops(x,y,z,{n:2,v:.8,up:.4,c:0x6f9a1c,life:.5,w:.022})}
 else if(e==='mag'||e==='holy'){X.fire(x,y-.1,z,{n:1,s:s*.8,c:N.c,life:.36});X.motes(x,y-.2,z,{n:2,r:.35,c:N.sp,up:.6,life:.5})}
 else X.motes(x,y-.1,z,{n:2,r:.25,c:N.sp,up:.7,life:.45});
 X.glow(x,y,z,{s:.35+k*.5,c:N.l,life:.12,al:.3+k*.35})};
/* ── 손에서 나감 ── */
X.cast=(e,x,y,z,a,k=1)=>{const N=EN[e]||EN.phys,sx=Math.sin(a),sz=Math.cos(a);
 if(e==='fire'){X.jet(x,y,z,a,{n:3*k,v:6*k,s:.62*k,life:.34,wd:.35});X.sparks(x,y,z,{n:9*k,a,wd:.4,v:9,c:0xffa040,life:.42});X.smoke(x,y,z,{n:1,a,v:1.5,s:.7*k,c:0x332b26,al:.45,life:.8,d:.08})}
 else if(e==='cold'){X.smoke(x,y-.05,z,{n:3*k,a,wd:.45,v:4*k,s:.62*k,c:0xc8dcea,al:.45,up:-.1,life:.7});X.frag(x,y,z,{n:4*k,mat:0,a,wd:.4,v:5.5,up:.25,s:.055*k,life:.55})}
 else if(e==='ltn'){for(let i=0;i<2;i++){const b=a+rf(-.6,.6),r=rf(.7,1.3)*k;X.bolt(x,y,z,x+Math.sin(b)*r,y+rf(-.5,.5),z+Math.cos(b)*r,{w:.07,jag:.14,br:1,life:.15,d:i*.03})}X.sparks(x,y,z,{n:9*k,a,wd:.5,v:9,c:0xcfe0ff,life:.32})}
 else if(e==='pois'){X.smoke(x,y-.05,z,{n:3*k,a,wd:.5,v:3*k,s:.6*k,c:0x6f9438,al:.5,life:.9});X.drops(x,y,z,{n:5*k,a,wd:.4,v:4,c:0x6f9a1c})}
 else if(e==='mag'||e==='holy'){X.fire(x,y-.25,z,{n:2*k,r:.1,s:.6*k,c:N.c,life:.4,a,v:2.4});X.wisp(x+sx*.2,y-.25,z+sz*.2,{n:2*k,s:.7*k,c:N.c,life:.6});X.motes(x,y,z,{n:5*k,r:.25,c:N.sp,vx:sx*2,vz:sz*2})}
 else{X.smoke(x,y-.2,z,{n:2*k,a,v:2.4,s:.5*k,c:dstC(),al:.28,life:.55});X.sparks(x,y,z,{n:5*k,a,wd:.5,v:7,life:.3})}
 X.glow(x,y,z,{s:1*k,c:N.l,life:.10,al:.6})};
/* ── 기둥처럼 솟음 ── */
X.column=(e,x,z,r,h,o={})=>{const y=hgt(x,z),N=EN[e]||EN.phys,c=o.c||N.c,d=o.d||0;
 if(e==='fire'){X.fire(x,y,z,{n:3+r*4,r:r*.55,s:h*.42,life:.8,up:h*.35,d});X.fire(x,y+h*.28,z,{n:1+r*2,r:r*.4,s:h*.36,up:h*.6,life:.6,d:d+.05});X.sparks(x,y+.3,z,{n:5+r*6,v:h*1.3,wd:3.2,up:1.5,g:5,c:0xffa040,life:.8,d});X.smoke(x,y+h*.6,z,{n:1+r,r:r*.4,s:.7+r*.5,c:0x2c2622,al:.55,up:1.4,life:1.3,d:d+.2});X.decal('scorch',x,z,{r:r*1.5+.25,glow:.9,life:4,d})}
 else if(e==='cold')X.spikes(x,z,{r:r*.9,n:3+r*4,h:h*.55,life:.95,d});
 else if(e==='ltn')X.strike(x,z,.55+r*.4,c);
 else if(e==='pois'){X.smoke(x,y+.3,z,{n:3+r*3,r:r*.6,s:.7+r*.5,c:0x6f9438,al:.5,up:1.2,life:1.5,d});X.drops(x,y+.1,z,{n:5+r*4,v:h*.8,up:1.5,c:0x6f9a1c,d})}
 else if(e==='phys'){X.dust(x,z,{r:r+.3,n:5+r*3,d});X.frag(x,y+.1,z,{n:4+r*4,mat:1,v:h*.9,up:1.5,s:.08+r*.03,d})}
 else{X.shaft(x,z,{r:r*1.05,h,c,life:.9,d});X.wisp(x,y+.05,z,{n:2+r*2,r:r*.7,s:.8+h*.12,c,up:h*.35,d});X.motes(x,y+.1,z,{n:7+r*6,r,h:1,up:h*.45,c:N.sp,d})}};
/* 땅을 가르며 나아감 */
X.rift=(e,x,z,a,len,o={})=>{const n=Math.max(2,Math.round(len*(LOW?.7:1))),N=EN[e]||EN.phys;for(let i=1;i<=n;i++){const q=len*i/n,X_=x+Math.sin(a)*q+rf(-.15,.15),Z=z+Math.cos(a)*q+rf(-.15,.15);if(!G.m||!G.m.at(X_,Z))break;const d=(o.d||0)+i*.03,y=hgt(X_,Z);X.decal('crack',X_,Z,{r:(1+.04*i)*rf(.85,1.2),c:N.c,glow:e==='phys'?0:.85,life:e==='ltn'?1.5:2.6,d});
 if(e==='fire')X.fire(X_,y,Z,{n:1.5,r:.25,s:1,life:.7,d});else if(e==='cold')X.spike(X_,Z,{h:rf(.9,1.8),a:a+rf(-.8,.8),tl:rf(.2,.5),life:.9,d});else if(e==='ltn')X.bolt(X_,y+.1,Z,X_+rf(-.7,.7),y+rf(.5,1.5),Z+rf(-.7,.7),{w:.07,life:.16,d});else if(e==='phys'){for(let q=0;q<2;q++)X.spike(X_+rf(-.3,.3),Z+rf(-.3,.3),{mat:1,h:rf(.22,.5),w:rf(.2,.34),a:a+rf(-.9,.9),tl:rf(.5,1.1),life:1.2,d});X.frag(X_,y+.1,Z,{n:1.5,mat:1,v:3.2,up:1.3,s:.06,d})}else X.wisp(X_,y,Z,{n:1,s:1,c:N.c,d});
 if(i%2)X.dust(X_,Z,{r:.45,n:3,d})}};
/* 퍼지는 고리. T 초 동안 R 까지 */
X.nova=(e,x,z,R_,T_)=>{const N=EN[e]||EN.phys,y=hgt(x,z),q=LOW?3:4;X.ring(x,z,{r:R_*1.08,c:N.c,glow:1,life:T_*1.5+.12});X.shock(x,y+.3,z,R_,.6);X.light(x,y+1.6,z,N.l,8,.4);X.glow(x,y+.8,z,{s:2,c:N.l,life:.14,al:.7});
 for(let j=1;j<=q;j++){const r=R_*.95*j/q,n=Math.round((LOW?5:7)+j*3),t0=T_*j/q;for(let i=0;i<n;i++){const a=(i+j*.5+rf(-.25,.25))/n*TAU,X_=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(!G.m||!G.m.at(X_,Z))continue;
  if(e==='cold')X.spike(X_,Z,{h:(.55+.24*j)*rf(.7,1.25),a,tl:rf(.3,.6),life:.85,d:t0});else if(e==='fire'){if(i%2)X.fire(X_,y,Z,{s:1.1,life:.7,d:t0})}else if(e==='ltn'){const b=a+TAU/n;if(i%2||j>1)X.bolt(X_,y+rf(.2,.8),Z,x+Math.sin(b)*r,y+rf(.2,.8),z+Math.cos(b)*r,{w:.11,jag:.13,br:1,life:rf(.16,.3),d:t0})}else if(e==='pois'){if(i%2)X.smoke(X_,y+.3,Z,{a,v:2,s:1.2,c:0x6f9438,al:.5,up:.2,life:1.5,d:t0})}else if(e==='phys'){if(i%3===0)X.smoke(X_,y+.2,Z,{a,v:2,s:.9,c:dstC(),al:.4,up:.2,life:.9,d:t0})}else if(i%2)X.wisp(X_,y,Z,{n:1,s:1,c:N.c,d:t0})}}
 if(e==='cold'){X.decal('frost',x,z,{r:R_*1.02,c:N.c,glow:.4,life:4});X.smoke(x,y+.25,z,{n:9,r:.6,v:R_*1.5,s:1.5,c:0xc8dcea,al:.35,up:.05,life:1.2});X.frag(x,y+.5,z,{n:12,v:R_*1.4,s:.08})}else if(e==='fire'){X.decal('scorch',x,z,{r:R_*.9,glow:.7,life:4})}else if(e==='ltn')X.sparks(x,y+.7,z,{n:30,v:R_*2.4,up:.15,g:3,c:0xcfe0ff,life:.55});else if(e==='pois')X.decal('ooze',x,z,{r:R_*.7,c:0x6a9a24,glow:.4,life:3,al:.7})};
/* ── 날아가는 꼬리 ── 지나온 거리마다 남김 */
X.trail=(m,dt)=>{const sp=Math.hypot(m.vx,m.vz)||1,g=(m.arrow?.55:.34)*(LOW?1.35:1);if(m.px_===undefined){m.px_=m.x;m.py_=m.y;m.pz_=m.z}let dx=m.x-m.px_,dy=m.y-m.py_,dz=m.z-m.pz_,L=Math.hypot(dx,dy,dz);if(L<g)return;const n=Math.min(4,Math.floor(L/g)),e=m.e&&m.e!=='phys'?m.e:0,b=m.arrow?.7:.7+Math.min(1.3,(m.size||.2)*1.3),a=Math.atan2(m.vx,m.vz),vx=m.vx*.12,vz=m.vz*.12;const c=m.col?m.col:0,E=e==='mag'&&m.col&&X.elOf(m.col)==='holy'?'holy':e;
 for(let i=1;i<=n;i++){const u=i/n,x=m.px_+dx*u,y=m.py_+dy*u,z=m.pz_+dz*u;
  if(E&&i===n&&E!=='cold')X.glow(x,y,z,{s:(E==='ltn'?.75:1.05)*b,c:c||EN[E].l,life:.09,al:(E==='pois'?.25:.55)*Math.min(1,3/Math.max(1,G.mis.length))});if(E==='fire'){if(!m.arrow&&room(OV,1))spr(OV,2,3,x,y-.05,z,m.vx*.6,0,m.vz*.6,.16,.34*b,.3*b,0,0,0xff7a20,1,1.35,.5,1.25,0,1,0);if(room(OV,1))spr(OV,2,3,x,y,z,m.vx*.25,rf(.2,.8),m.vz*.25,rf(.28,.46),.26*b,.42*b,0,0,0xff7a20,1,1.15,.5,1.35,0,2,0);if(R1()<.5)X.sparks(x,y,z,{n:1,v:2.4,life:.55,w:.014});if(R1()<.22)X.smoke(x,y+.1,z,{s:.55*b,c:0x3a322c,al:.32,life:.8})}
  else if(E==='cold'){X.smoke(x,y,z,{s:.42*b,c:0xc8dcea,al:.34,up:-.15,life:.55});if(R1()<.45)X.frag(x,y,z,{n:1,v:1.2,up:.3,s:.035*b,life:.55});if(R1()<.4)X.motes(x,y,z,{n:1,r:.12,c:0xcfeaff,up:-.3,life:.6,w:.011})}
  else if(E==='ltn'){if(R1()<.55)X.bolt(x,y,z,x-m.vx*.05+rf(-.3,.3),y+rf(-.35,.35),z-m.vz*.05+rf(-.3,.3),{w:.05,jag:.18,br:0,life:.12});X.sparks(x,y,z,{n:1.2,v:3,c:0xcfe0ff,life:.28,w:.012})}
  else if(E==='pois'){X.smoke(x,y,z,{s:.5*b,c:0x6f9438,al:.45,up:.1,life:.9});if(R1()<.5)X.drops(x,y,z,{n:1,v:.8,up:.2,c:0x6f9a1c,w:.022})}
  else if(E){const C=c||EN[E].c;if(room(OV,1))spr(OV,2,3,x,y,z,vx,.2,vz,rf(.3,.5),.22*b,.34*b,0,0,C,.9,1,.25,1.4,1,1.5,0);if(R1()<.3)X.wisp(x,y-.15,z,{n:1,s:.5*b,c:C,life:.6,up:.3});if(R1()<.5)X.motes(x,y,z,{n:1,r:.12,c:EN[E].sp,up:.2,life:.5})}
  else if(m.look==='blade'&&i===n)X.line(m.px_,y,m.pz_,m.x,y,m.z,{w:.07,c:0xcfd8e4,al:.5,life:.14})}
 if(m.arrow){const q=m.ls_=Math.min(e?2.6:1.9,(m.ls_||0)+L);X.line(m.x-Math.sin(a)*q,m.y-dy/L*q,m.z-Math.cos(a)*q,m.x,m.y,m.z,{w:e?.05:.03,c:e?(c||EN[E].sp):0xd8d0c0,al:e?.6:.34,life:.045,hold:1})}
 m.px_=m.x;m.py_=m.y;m.pz_=m.z};
/* ── 땅에 남아 있는 것 ── */
X.field=(f,dt)=>{f.vq=(f.vq||0)+dt*Math.min(3.4,.45+f.r*f.r*.75)*(f.big?1.15:1);const y=hgt(f.x,f.z);if(!f.vd){f.vd=1;if(f.e==='fire')X.decal('scorch',f.x,f.z,{r:f.r*1.2,glow:1,life:f.t+1.5});else if(f.e==='pois')X.decal('ooze',f.x,f.z,{r:f.r*1.1,c:0x6a9a24,glow:.5,life:f.t+1});else if(f.e==='cold')X.decal('frost',f.x,f.z,{r:f.r*1.1,glow:.4,life:f.t+1})}
 while(f.vq>.11){f.vq-=.11;const a=rf(0,TAU),r=Math.sqrt(R1())*f.r*.95,x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;if(f.e==='fire'){X.fire(x,y,z,{s:rf(.6,1)*(f.big||1),life:.8});if(R1()<.3)X.sparks(x,y+.3,z,{n:1,v:2.4,up:1.5,g:1,life:.9,w:.014});if(R1()<.12)X.smoke(x,y+.8,z,{s:.9,c:0x3a322c,al:.3,up:1,life:1.2})}
  else if(f.e==='pois'){X.smoke(x,y+.25,z,{s:rf(.9,1.4),c:0x6f9438,al:.36,up:.2,life:1.7});if(R1()<.4)X.motes(x,y+.1,z,{n:1,c:0x9ad048,up:.7})}else if(f.e==='cold'){X.smoke(x,y+.2,z,{s:1,c:0xc8dcea,al:.28,up:.05,life:1.3});if(R1()<.3)X.motes(x,y+.3,z,{n:1,c:0xcfeaff,w:.011})}
  else if(f.e==='ltn'){X.bolt(x,y+.08,z,x+rf(-1,1),y+rf(.05,.5),z+rf(-1,1),{w:.06,jag:.15,br:1,life:.14});if(R1()<.4)X.sparks(x,y+.1,z,{n:2,v:3,c:0xcfe0ff,life:.3})}else X.motes(x,y+.1,z,{n:1,c:f.c||0xffe0a0,up:.9})}};
/* 몸 둘레에 머무는 기운: 조용하게 */
X.aura=(e,x,z,r,dt,c)=>{X.aq=(X.aq||0)+dt;if(X.aq<.16)return;X.aq=0;const a=rf(0,TAU),N=EN[e]||EN.holy,X_=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,y=hgt(x,z);if(e==='fire')X.fire(X_,y,Z,{s:.5,life:.7});else if(e==='cold')X.smoke(X_,y+.15,Z,{s:.7,c:0xc8dcea,al:.3,up:.1,life:1.2});else if(e==='ltn')X.bolt(X_,y+.05,Z,X_+rf(-.6,.6),y+rf(.1,.5),Z+rf(-.6,.6),{w:.045,life:.14,br:0});else{if(R1()<.5)X.wisp(X_,y,Z,{n:1,s:.6,c:c||N.c,al:.5,life:1.2});X.motes(X_,y,Z,{n:1,r:.3,c:c||N.sp,up:.8,life:1.4})}};
/* ── 기술마다 바꾸는 표 ── */
/* 땅이 깨지는 기술: 땅을 직접 내리찍거나(뛰어넘기·내려찍기·지진파·하늘의 주먹·운석·눈보라의 얼음덩이) 땅을 뚫고 솟는 것뿐.
   외침, 오라, 허공을 베고 차는 것, 날아가는 것은 바람과 먼지만 남김(사용자 결정 2027-01-02). 무기 머리가 정말 땅에 닿은 자리는 g_brk.js 가 따로 깨뜨림 */
const GRD={ama:[],ass:[],bar:[7,21,25],dru:[3,6,18,21,24,27],nec:[14,17,21,22,24,25,27,28],pal:[29],sor:[6,27,29]};
X.def=(cls,i,o)=>{const h=typeof cls==='number'?HERO[cls]:HERO.find(h=>h.id===cls);if(h&&!(GRD[h.id]||[]).includes(i))for(const k in o){const f=o[k];if(typeof f==='function')o[k]=function(...a){const b=GNB.v;GNB.v=1;try{return f.apply(this,a)}finally{GNB.v=b}}}if(h&&h.sk[i])Object.defineProperty(h.sk[i],'vx',{value:o,enumerable:false,configurable:true})};
/* 표에 있으면 부르고 1 이면 기본 모습을 하지 않음 */
X.do=(s,k,...a)=>{const v=s&&s.vx;if(!v||!v[k])return 0;try{return v[k](...a)===1?1:0}catch(e){fxErr(e);return 0}};
/* ── 때마다 ── */
X.tick=dt=>{const t=FT.value;for(const p of pools){p.tk=Math.min(p.N*.5,p.tk+dt*p.N*1.5);if(p.hi>=0){/* 시작할 때 화면을 비우므로 다시 닮 */if(p.m.parent!==sc)sc.add(p.m);/* 아직 올리지 않은 것이 있으면 합침(올리고 나면 count 가 -1) */const u=p.b.updateRange;if(u.count>=0&&p.pl!==undefined){p.lo=Math.min(p.lo,p.pl);p.hi=Math.max(p.hi,p.ph)}p.pl=p.lo;p.ph=p.hi;u.offset=p.lo*p.S;u.count=(p.hi-p.lo+1)*p.S;p.b.needsUpdate=true;p.lo=p.N;p.hi=-1;p.m.visible=true}else if(t>p.end)p.m.visible=false}
 const h=LT.hemi,s=LT.sun,L=U.L.value;if(h){const a=h.intensity*.5,b=s.intensity*.34;L.set(h.color.r*a+s.color.r*b,h.color.g*a+s.color.g*b,h.color.b*a+s.color.b*b);const m=Math.max(L.x,L.y,L.z,.001),k=Math.min(1.05,Math.pow(m,.62)+.10)/m;L.multiplyScalar(k);L.lerp(_v.set(1,1,1).multiplyScalar((L.x+L.y+L.z)/3),.35)}if(SEL.on)L.set(.60,.56,.53);
 for(let i=0;i<2;i++){const l=lights[i],q=U.lp.value[i];q.set(l.position.x,l.position.y,l.position.z,Math.min(2.2,l.intensity*.55));const g=(l.color.r+l.color.g+l.color.b)/3*.4;U.lc.value[i].set(l.color.r*.6+g,l.color.g*.6+g,l.color.b*.6+g)}
 if(G.H){_v.set(G.H.x,hgt(G.H.x,G.H.z)+1,G.H.z).applyMatrix4(cam.matrixWorldInverse);U.hv.value.copy(_v)}
 SH.as.value=cam.aspect;for(let i=0;i<2;i++){const q=SH.s[i],v=SH.v[i];if(q.t>.45){v.w=0;continue}q.t+=dt;const k=q.t/.45;_v.set(q.x,q.y,q.z).project(cam);const d=Math.max(4,cam.position.distanceTo(_v.set(q.x,q.y,q.z))),f=.5/Math.tan(cam.fov*Math.PI/360)/d;_v.project(cam);v.set(_v.x*.5+.5,_v.y*.5+.5,q.r*f*(.15+1.1*(1-(1-k)*(1-k))),k<1?.013*q.k*(1-k)*(1-k):0)}};
{const f=fxTick;fxTick=function(dt){f(dt);X.tick(dt)}}
/* 지역에 들어올 때 모든 재료를 한 번 그려 두어 첫 기술에서 멈칫하지 않음 */
X.warm=()=>{for(const p of pools){if(p.m.parent!==sc)sc.add(p.m);p.m.visible=true}const L=[];for(const t of[U.a1.value,U.d1.value])if(t.image&&t.image.complete!==false)R.initTexture(t)};
X.stat=()=>({n:pools.map(p=>p.nm+p.N).join(' '),bytes:pools.reduce((a,p)=>a+p.a.byteLength,0),used:pools.reduce((a,p)=>a+p.n,0)});
X.clear=()=>{for(const p of pools){for(let i=0;i<p.N;i++)p.a[i*p.S+3]=-99;p.end=0;p.lo=0;p.hi=p.N-1}};
return X})();
/* ══ 땅 문양 그림 ══ 자로 그은 도형 대신 마른 붓으로 돌린 먹 테. 그림 한 장을 바꿔 쓰므로 부르는 곳은 그대로 */
{const c=document.createElement('canvas'),S=Q<1||matchMedia("(pointer:coarse)").matches?512:1024;c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,S,S);x.translate(S/2,S/2);x.scale(S/512,S/512);x.globalCompositeOperation='lighter';x.lineCap='round';let sd=7;const R1=()=>(sd=sd*16807%2147483647)/2147483647;
 const ring=(r,w,n,a,wob)=>{for(let i=0;i<n;i++){const q=(R1()-.5),a0=R1()*6.283,L=.5+R1()*2.4,rr_=r+q*w,ph=R1()*6.283;x.strokeStyle='rgba(255,255,255,'+(a*(.25+R1())*(1-Math.abs(q)*1.2)).toFixed(3)+')';x.lineWidth=.5+R1()*2.2;x.beginPath();for(let k=0;k<=24;k++){const t=a0+L*k/24,d=rr_+Math.sin(t*3+ph)*wob+Math.sin(t*1+.7)*wob*.8;x.lineTo(Math.cos(t)*d,Math.sin(t)*d)}x.stroke()}};
 ring(226,20,150,.34,2.5);ring(226,44,40,.10,4);ring(176,7,34,.22,2);const g=x.createRadialGradient(0,0,60,0,0,236);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(255,255,255,.07)');g.addColorStop(.94,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,240,0,6.3);x.fill();
 /* 안으로 삐친 붓자국 */for(let i=0;i<26;i++){const a=R1()*6.283,l=14+R1()*46,r=218-R1()*8;for(let j=0;j<5;j++){x.strokeStyle='rgba(255,255,255,'+(.05+R1()*.14).toFixed(3)+')';x.lineWidth=.6+R1()*2;const b=a+(R1()-.5)*.03;x.beginPath();x.moveTo(Math.cos(b)*r,Math.sin(b)*r);x.lineTo(Math.cos(b+.05)*(r-l*(.4+R1()*.6)),Math.sin(b+.05)*(r-l*(.4+R1()*.6)));x.stroke()}}
 circT.image=c;circT.needsUpdate=true}
/* ══ 옛 낱 효과를 새 재료로 ══ 부르는 곳은 그대로 두고 모습만 바뀜 */
part=function(x,y,z,vx,vy,vz,life,size,c,grav=0,drag=1,ty){const v=Math.hypot(vx,vy,vz);if(ty===undefined){const e=VFX.elOf(c);ty=v>4.2?1:e==='fire'&&size>.3?2:0}ty%=10;const a=Math.atan2(vx,vz),h=Math.hypot(vx,vz);
 if(ty===3)VFX.smoke(x,y,z,{s:size*1.15,c,al:.42,up:vy,a,wd:.01,v:h,life:life*1.1,drag});
 else if(ty===2)VFX.fire(x,y,z,{s:size*1.25,a,wd:.01,v:h*.6,up:vy*.3,life:life*1.15,...(VFX.elOf(c)==='fire'?{}:{c})});
 else if(ty===4){const e=VFX.elOf(c);if(e==='cold'||e==='ltn')VFX.frag(x,y,z,{n:.5,a,wd:.01,v:h,up:h>.1?vy/h:0,s:size*.55,life})
  else if(Math.random()<.5)VFX.drops(x,y,z,{n:1,a,wd:.01,v:h,up:h>.1?vy/h:1,c,life,w:size*.28})}
 else if(ty===5)VFX.glow(x,y,z,{s:size*.62,c,life,al:.55});else if(ty===6)VFX.air(x,y,z,{s:size*.8,c,life,al:.3,flat:y<.2?1:0});
 else if(ty===1)VFX.sparks(x,y,z,{n:.7,a,wd:.01,v:Math.max(h,.1),up:h>.1?vy/Math.max(h,.1):0,g:grav,life,c,w:Math.min(.03,size*.2)});
 else VFX.motes(x,y,z,{n:.6,r:.05,h:.05,vx,vz,up:Math.max(-3,vy),c,life,w:Math.min(.034,size*.11)})};
puff=(x,y,z,vx,vy,vz,l,s,c)=>VFX.smoke(x,y,z,{s:s*1.15,c,al:.45,up:vy,a:Math.atan2(vx,vz),wd:.01,v:Math.hypot(vx,vz),life:l});
smoke=(x,y,z,n=5,r=1,s=1.4,c=0x3a322c,up=1.2,life=1.5)=>{const e=VFX.elOf(c);VFX.smoke(x,y+.1*s,z,{n:n*.75,r,v:r*.6,s:s*1.05,c:e==='pois'?0x6f9438:c,al:.55,up:up*.8,life})};
dust=(x,z,r,n=12,c)=>VFX.dust(x,z,{r,n:n*.6,c});
flare=(x,y,z,s,c,d=.16)=>VFX.glow(x,y,z,{s:Math.min(3.2,s*.6),c,life:d,al:.55});
ringP=(x,y,z,s,c,d=.28)=>VFX.air(x,y,z,{s:s*.75,c,life:d,al:.28});
burst=(x,y,z,c,n=14,sp=5,size=.22,life=.5,g=9)=>{const A=Array.isArray(c)?c[0]:c,e=VFX.elOf(A);if(e==='fire'&&n>9){VFX.hit('fire',x,y,z,rf(0,TAU),.55+n*.02);return}if(e==='cold')VFX.frag(x,y,z,{n:n*.3,v:sp,s:size*.3,life:life+.25});else if(e==='mag'&&n>9)VFX.wisp(x,y-.4,z,{n:n*.1,s:.9,c:A});col_(A)?VFX.frag(x,y,z,{n:n*.25,mat:2,v:sp*.8,s:size*.35,c:A}):VFX.sparks(x,y,z,{n:n*.6,v:sp*1.3,life,g,c:e==='phys'?0xffc070:A,w:.017})};
/* 흙·나무·뼈처럼 빛나지 않는 색 */
const col_=c=>{const e=VFX.elOf(c);_c.set(c);const l=Math.max(_c.r,_c.g,_c.b),s=l-Math.min(_c.r,_c.g,_c.b);return l<.72&&s<.45||l<.9&&s<.24&&_c.r>=_c.b};
wave=(x,z,r,c,d=.5)=>{VFX.ring(x,z,{r:r*1.1,c,life:d*1.1,glow:.55});if(r>4.5)VFX.dust(x,z,{r:r*.4,n:5})};
circle=(x,z,r,c,d=1.2)=>VFX.decal('seal',x,z,{r,c,life:d,glow:.55});
crack=(x,z,r,c)=>{if(typeof envHit==='function'&&started)envHit(x,z,r,c);VFX.decal('crack',x,z,{r:r*1.1,c,glow:VFX.elOf(c)==='phys'?.3:.9,life:4})};
ground=(kd,x,z,r,c,d,upd,o={})=>{if(kd==='ring')VFX.ring(x,z,{r,c,life:d,glow:.6});else if(kd==='circ')VFX.decal('seal',x,z,{r,c,life:d,glow:.9});else if(kd==='crack')VFX.decal('crack',x,z,{r,c,glow:.9,life:d});else VFX.decal('haze',x,z,{r:r*1.1,c,glow:.5,life:d,al:Math.min(1,(o.op||.5)*1.4)});return null};
flash=(x,y,z,c,i=6,d=.35)=>VFX.light(x,y,z,c,i,d);
pillar=(x,z,r,h,c,d=.7)=>{const e=VFX.elOf(c);if(e==='fire')VFX.column('fire',x,z,r,h);else{VFX.shaft(x,z,{r:r*1.3,h,c,life:d*1.3,al:.75});VFX.motes(x,hgt(x,z),z,{n:5+r*5,r,up:h*.45,c});if(e==='mag'||e==='pois')VFX.wisp(x,hgt(x,z),z,{n:2+r,r:r*.6,s:1+h*.1,c})}};
zig=(a,b,c,w=.13,d=.24)=>{const e=VFX.elOf(c);VFX.bolt(a.x,a.y,a.z,b.x,b.y,b.z,{w:Math.min(.34,w*1.1),life:d,c:e==='phys'?0xbcd0ff:c})};
lightning=function(x,z,c=0x9fd0ff,big=1){VFX.strike(x,z,big,VFX.elOf(c)==='phys'?0x9fbcff:c)};
slash=function(x,y,z,r,rot,tilt,c,d=.26,roll=0){let e=VFX.elOf(c);if(e==='fire'){/* 누런 쇳빛은 불이 아님 */const q=_c.set(c);if(q.g>.42)e='phys'}VFX.slash(x,y,z,{r,rot,tilt,roll,el:e==='phys'||e==='holy'?0:e,c:e==='phys'||e==='holy'?0xe2e6ea:c,life:d*1.2})};
blast=function(x,y,z,r,c){let e=VFX.elOf(c);VFX.blast(e,x,y,z,r,e==='mag'||e==='holy'?{c}:{})};
iceField=function(x,z,r){VFX.blast('cold',x,.6,z,r);VFX.spikes(x,z,{r:r*.95,n:9,h:1.4+r*.2,life:1.3,sp:.22})};
meteor.m=VFX.rockM;
