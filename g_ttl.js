'use strict';
/* 첫 화면: 노을 → 밤 → 비 → 새벽 → 낮 → 노을이 이어지는 살아 있는 장면. 하루는 TTL.P 초(15분).
   사진 세 장(밤 n·노을 s·낮 d, 화소까지 맞춘 것)을 때에 따라 섞고, 하늘은 따로 떼어(ttl_?k) 천천히 흘림. 세로 화면은 ttl_f?, 가로 화면은 ttl_l?.
   그림에는 불꽃·불티·연기·비가 하나도 없음. 모두 그 자리에서 움직임: 불꽃은 유체 계산, 불티와 재는 알갱이(ttlEm), 비는 방울마다.
   그림과 글자는 tools/ttl_mk.js 로 만듦. WebGL2 가 없거나 실패하면 사진 위에 2D 로 불꽃과 불티를 그림(ttlFb) */
const TTL={on:0,P:900,t:0,fix:null,fps:30,px:1,ms:0,el:null,g:null,im:null,ng:0,pt:[]};
/* 그림 눈금의 자리: 너비·높이, 하늘 높이, 문지방, 화로(불 밑), 달이 보일 자리와 그만큼 옮긴 밤하늘, 문 가운데, 처마(왼쪽 x, 오른쪽 x, 귀 y, 가운데 y), 문 안쪽 모양 dr(가운데 x, 반너비, 아치 시작 y, 아치 높이), dh(지평선, 1m 눈금, 틈 반너비, 금줄 종이 아래 끝), 사람이 서는 띠 by, 문 너머 도성이 시작되는 자리 ct(문 가운데에서의 반너비, 담 위), 깃발 둘 bn(가운데 x, 위, 반너비, 아래) */
const TTLC={f:{W:1440,H:1920,sk:760,si:1272,b:[[459,1206],[993,1206]],mo:[150,128],so:[294,93],gx:724,ev:[290,1160,818,860],ar:1003,dr:[725,113,1090,88],dh:[1042,61.2,11.5,1046],by:[1090,310],ct:[435,965],bn:[235,836,22,955,1210,836,22,955]},l:{W:1920,H:1080,sk:640,si:819,b:[[1024,752],[1636,752]],mo:[975,74],so:[-230,29],gx:1325,ev:[850,1800,384,418],ar:556,dr:[1329,128,640,85],dh:[650,62.5,12,600],by:[640,260],ct:[490,600],bn:[309,432,12,515,897,447,10,505]}};
const TTLV=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,TTLH=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;`;
/* ── 불: 온도(z)와 연기(w)를 속도(xy)가 실어 나름. 왼쪽 절반과 오른쪽 절반이 화로 하나씩 ── */
const TTLF={adv:`uniform sampler2D A,N;uniform float dt,t,wi;const vec2 S=vec2(256.,160.);vec4 q(vec2 p){return texture(A,p/S);}
void main(){vec2 p=gl_FragCoord.xy,v=q(p).xy;vec4 c=q(p-dt*q(p-.5*dt*v).xy);
 float l=q(p-vec2(1.5,0)).y,r=q(p+vec2(1.5,0)).y,d=q(p-vec2(0,1.5)).x,u=q(p+vec2(0,1.5)).x,w=(r-l)-(u-d);
 float wl=abs(q(p-vec2(3,0)+vec2(0,0)).y-q(p-vec2(1.5,0)).y),wr=abs(q(p+vec2(3,0)).y-q(p+vec2(1.5,0)).y),wd=abs(q(p-vec2(0,3)).x-q(p-vec2(0,1.5)).x),wu=abs(q(p+vec2(0,3)).x-q(p+vec2(0,1.5)).x);vec2 g=vec2(wr-wl,wu-wd);g/=length(g)+.5;
 c.xy+=dt*vec2(g.y,-g.x)*w*12.;
 float T=c.z,sd=step(128.,p.x),t2=t*(1.+.31*sd)+sd*37.3;vec2 n=texture(N,p/vec2(190.)+vec2(t2*.05+sd*.43,-t2*.42)).xy-.5,n2=texture(N,p/vec2(70.)+vec2(-t2*.11+sd*.19,-t2*1.1)).xy-.5;
 c.y+=dt*(T*450.+c.w*12.);c.x-=dt*wi*p.y*.55;c.xy+=dt*(T+.10)*(n*vec2(2100.,500.)+n2*vec2(900.,500.));c.xy*=1.-dt*1.1;
 c.z=max(0.,T-dt*(1.12+.16*sd+.5*T+1.3*max(0.,n2.x)+2.6*smoothstep(88.,140.,p.y)));c.w=max(0.,c.w*(1.-dt*.9)+dt*.5*smoothstep(.02,.2,T)*(1.-smoothstep(.3,.6,T)));
 float xc=p.x<128.?64.:192.,k=p.x<128.?0.:.37,e=abs(p.x-xc);
 if(p.y<7.){float b=texture(N,vec2(p.x*.0011+k,t2*.011+k)).x*.9+texture(N,vec2(p.x*.0026+k,t2*.021)).y*.6,s=smoothstep(23.,15.,e)*smoothstep(.40,.76,b+.12*smoothstep(24.,0.,e));float m=(texture(N,vec2(t*.0075+k,.37)).x-.5)*30.,e2=p.x-xc-m,e3=p.x-xc+(texture(N,vec2(t*.0123+k,.71)).x-.5)*40.;c.z=max(c.z,s*(.46+.80*exp(-e2*e2/95.)+.72*exp(-e3*e3/60.)));c.xy=mix(c.xy,vec2(0.,30.+50.*b),s*.7);}
 float ed=min(min(p.x,256.-p.x),abs(p.x-128.));c*=smoothstep(0.,7.,ed);if(p.y<1.)c.y=max(c.y,0.);if(p.y>157.)c.zw*=.8;o=c;}`,
 div:`uniform sampler2D A;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(255,159);
#define V(x,y) texelFetch(A,clamp(p+ivec2(x,y),ivec2(0),m),0)
 o=vec4(0.,.5*(V(1,0).x-V(-1,0).x+V(0,1).y-V(0,-1).y),0.,1.);}`,
 jac:`uniform sampler2D A;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(255,159);
#define V(x,y) texelFetch(A,clamp(p+ivec2(x,y),ivec2(0),m),0).r
 float d=texelFetch(A,p,0).y,r=(V(1,0)+V(-1,0)+V(0,1)+V(0,-1)-d)*.25;if(p.y>=159)r=0.;o=vec4(r,d,0.,1.);}`,
 prj:`uniform sampler2D A,B;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(255,159);
#define V(x,y) texelFetch(B,clamp(p+ivec2(x,y),ivec2(0),m),0).r
 vec4 c=texelFetch(A,p,0);c.xy-=.5*vec2(V(1,0)-V(-1,0),V(0,1)-V(0,-1));c.xy=clamp(c.xy,-260.,260.);o=c;}`};
/* ── 장면 ── */
const TTLS=`uniform sampler2D P0,P1,P2,M,K,N,F;uniform vec4 V,B,C,G,md;uniform sampler2D T,U,Y;uniform vec2 ct;uniform vec4 bn[2],sw;uniform vec4 bd,dg,dh;uniform vec2 dv;uniform float inn;uniform vec2 R,cam,mo,so;uniform vec3 w3,gn,fo;uniform float t,rn,wt,fg,f1,f2,cv,dr,ef,fl,wi,ma,ws;
/* C: 너비·높이·하늘 높이·문지방, G: 문 가운데·문 위·처마 */
float ns(vec2 p){p=p*256.+.5;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f-.5)/256.,0.).x;}
float fb(vec2 p){return(ns(p)*.5+ns(p*2.03+.17)*.25+ns(p*4.11+.41)*.125+ns(p*8.3+.73)*.0625)/.9375;}
float fb2(vec2 p){return ns(p)*.62+ns(p*2.3+.3)*.38;}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 li(vec3 c){return c*c*(c*.305+.695);}
vec3 sk1(float i,vec2 p){if(i<.5)p+=so;p.x=C.x-abs(C.x-abs(p.x));return li(texture(K,vec2(p.x/C.x,(clamp(p.y,3.,C.z-3.)+i*C.z)/(3.*C.z))).rgb);}
vec3 sk3(vec2 p){vec3 c=vec3(0.);if(w3.x>.004)c+=w3.x*sk1(0.,p);if(w3.y>.004)c+=w3.y*sk1(1.,p);if(w3.z>.004)c+=w3.z*sk1(2.,p);return c;}
/* 하늘: 사진 구름을 두 번 겹쳐 아주 천천히 흘림(1초에 1.5눈금). 달은 거의 제자리 */
vec3 sky(vec2 p){vec2 vl=vec2(-1.5-.5*(1.-p.y/C.z),.10)*80.,o=(vec2(fb2(p*.0000125+t*.0000035),fb2(p*.0000125+.5-t*.000003))-.5)*46.;float a=fract(t/80.),b=fract(t/80.+.5),w=abs(2.*a-1.);
 vec3 c=mix(sk3(p-vl*(a-.5)+o*(a-.5)),sk3(p-vl*(b-.5)+o*(b-.5)),w);float d=length(p-mo);if(w3.x>.01&&d<190.){vec3 m=w3.x*sk1(0.,p)+(w3.y>.004?w3.y*sk1(1.,p):vec3(0.))+(w3.z>.004?w3.z*sk1(2.,p):vec3(0.));c=mix(c,m,smoothstep(185.,70.,d));}
 /* 가까운 엷은 구름 */float n=fb(vec2((p.x+t*3.6)/76000.,(p.y*3.1+t*.3)/76000.)+.0000007*t),k=smoothstep(.55-cv*.28,.95-cv*.22,n);vec3 cc=mix(fo*1.25,c*1.25+fo*.3,.5)+w3.x*vec3(.05,.065,.09)*exp(-d/170.);c=mix(c,cc,k*(.35+.5*cv));
 return c*(1.-.3*cv)+fl*vec3(.55,.66,.95)*(.25+.9*n);}
/* 불의 빛깔: 검붉은 끝 → 짙은 주황 → 호박색 → 숯 가까이만 희누런 속 */vec3 hot(float k){vec3 c=mix(vec3(.22,.012,.001),vec3(.92,.125,.008),smoothstep(.02,.30,k));c=mix(c,vec3(1.18,.33,.028),smoothstep(.28,.72,k));return mix(c,vec3(1.22,.74,.30),smoothstep(.98,1.95,k));}
vec2 flm(vec2 p){vec2 a=p-B.xy,b=p-B.zw;const float s=.62;if(abs(a.x)<100.&&a.y<6.&&a.y>-250.)return texture(F,vec2(64.+a.x*s,(6.-a.y)*s)/vec2(256.,160.)).zw;if(abs(b.x)<100.&&b.y<6.&&b.y>-250.)return texture(F,vec2(192.+b.x*s,(6.-b.y)*s)/vec2(256.,160.)).zw;return vec2(0.);}
vec3 dp(vec2 p){vec2 q=p/C.xy;return gn*(w3.x*li(texture(P0,q).rgb)+(w3.y>.004?w3.y*li(texture(P1,q).rgb):vec3(0.))+(w3.z>.004?w3.z*li(texture(P2,q).rgb):vec3(0.)));}
vec3 yd(vec2 q){q=clamp(q,vec2(.004),vec2(.996));return w3.x*li(texture(Y,vec2(q.x/3.,q.y)).rgb)+w3.y*li(texture(Y,vec2((q.x+1.)/3.,q.y)).rgb)+w3.z*li(texture(Y,vec2((q.x+2.)/3.,q.y)).rgb);}
float arc(vec2 p){return pow(pow(abs(p.x-dg.x)/dg.y,2.6)+pow(max(0.,dg.z-p.y)/dg.w,2.6),.385);}
/* 사람들 그림은 화면 값(감마 뒤)이라 그 눈금에서 겹침 */
vec3 ppl(vec3 c,vec4 q){vec3 d=pow(max(c,0.),vec3(.4545));return pow(q.rgb+d*(1.-q.a),vec3(2.2));}
/* 열리는 문: 문짝 둘이 돌쩌귀를 축으로 안으로 돌고, 뒤로 홍예 속과 저승 쪽 빛이 드러남. dv 는 두 문짝의 각(라디안) */
vec3 gate(vec2 p,vec3 c0){float r=arc(p);if(r>1.02||p.y>C.w+1.)return c0;float k=max(dv.x,dv.y);vec2 vp=vec2(dg.x,dh.x),f=(p-vp)*1.45+vp;float rf=max(arc(f),0.),top=dg.z-dg.w+14.;
 float m=fb(vec2((p.x+t*3.)/24000.,(p.y*1.6+t*5.)/24000.));vec3 gm=dp(vec2(dg.x,mix(top,C.w,.45))),c;
 float out_=f.y>C.w?1.:smoothstep(.97,1.03,rf),e=f.y>C.w?exp(-(f.y-C.w)/34.):exp(-(rf-1.)*4.2);
 /* 문 너머 궁 마당: 어도와 정전. 밤에는 푸른 저승 안개가 바닥에 깔림 */float yw=dg.y*2.15,yb=C.w-.7257*dg.y;vec2 yq=vec2(.5+(p.x+cam.x*.35-dg.x)/yw,.573+(p.y+cam.y*.2-yb)/(yw*1.3333));vec3 far=yd(yq)*gn*(1.+.25*w3.x);far=mix(far,gm*vec3(.62,.86,1.15)*.55,clamp(smoothstep(.50,.72,yq.y)*(.20+.55*m)*(.25+.75*w3.x),0.,.7));vec3 wl=f.y>C.w?gm*(.10+.55*e)*(.7+.6*ns(vec2(p.x/5200.,(p.y*3.-t*7.)/5200.))):gm*(.035+.30*e)*(.55+.9*ns(floor(f/vec2(26.,15.)+vec2(step(1.,mod(f.y/15.,2.))*.5,0.))*.0173));c=mix(far,wl,out_);
 if(inn>.5){vec2 q=(p-bd.xy)/bd.zw;if(q.y>0.&&q.y<1.)c=ppl(c,texture(U,q));}
 float H=dg.y/dh.y,Wl=H-dh.z/dh.y,sx=(p.x-dg.x)/dh.y;
 for(int i=0;i<2;i++){float sg=i==0?1.:-1.,an=i==0?dv.x:dv.y,s=sin(an),co=cos(an),x=sx*sg,u_=(x+H)/max(.02,co-x*s/14.),kk=1.+u_*s/14.;vec2 q=vec2(dg.x+sg*(-H+u_)*dh.y,vp.y+(p.y-vp.y)*kk);float cv_=smoothstep(-.01,.01,u_)*smoothstep(Wl+.015,Wl-.015,u_)*smoothstep(1.02,.99,arc(q))*smoothstep(C.w+1.5,C.w-1.5,q.y);if(cv_>.003){vec2 z=q;if(z.y<dh.w)z.y=dh.w+(dh.w-z.y)*.7;vec3 d=dp(z)*mix(1.,.46,s);d+=gm*(smoothstep(Wl-.11,Wl-.02,u_)*.55+.05)*s;c=mix(c,d,cv_);}}
 /* 금줄과 종이는 그대로 앞에 */float gp=smoothstep(dh.z+9.,dh.z+6.,abs(p.x-dg.x)),ms=smoothstep(dh.w+1.,dh.w-3.,p.y)*smoothstep(.06,.15,dot(li(texture(P2,p/C.xy).rgb),vec3(.3,.59,.11)))*(1.-gp*smoothstep(0.,.25,k));
 return mix(c0,mix(c,c0,ms),smoothstep(1.02,.99,r)*smoothstep(0.,.035,k));}
void main(){vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y),p0=V.xy+uv*V.zw;float gr=clamp((p0.y-C.w)/(C.y-C.w),0.,1.);vec2 p=p0+cam*(.45+.75*gr);
 /* 담 너머 도성은 문보다 멀어 덜 움직임 */vec2 q=p;q-=cam*.24*smoothstep(ct.x,ct.x+70.,abs(p.x-G.x))*smoothstep(ct.y,ct.y-70.,p.y);
 /* 검은 깃발 둘: 위는 매여 있고 아래로 갈수록 펄럭임 */for(int i=0;i<2;i++){vec4 b=bn[i];float k=clamp((q.y-b.y)/(b.w-b.y),0.,1.),e=smoothstep(b.z+12.,b.z,abs(q.x-b.x))*step(b.y,q.y)*smoothstep(b.w+14.,b.w,q.y);if(e>.01)q+=e*k*vec2(sin(t*2.3-k*4.6+float(i)*2.)*b.z*.16+sin(t*3.7-k*7.)*b.z*.07+wi*b.z*.12,0.);}
 vec2 g1=p-B.xy,g2=p-B.zw;
 /* 불 위의 아지랑이 */float hz=(exp(-g1.x*g1.x/1500.)+exp(-g2.x*g2.x/1500.))*smoothstep(0.,-50.,g1.y)*smoothstep(-330.,-90.,g1.y)*fg;q+=hz*(vec2(ns(p*.0008+vec2(0.,t*.010)),ns(p*.0008+vec2(.4,t*.011)))-.5)*5.;
 float y=p.y-C.w;vec2 pp=vec2(0.);if(y>0.){/* 젖은 길: 비친 빛이 일렁이고 빗방울마다 물결 */pp=vec2((q.x-G.x)/(.32+gr*1.5),pow(gr,.62)*900.);vec2 rp=(vec2(ns(pp*.00011+vec2(0.,t*.0017)),ns(pp*.00013+vec2(t*.0014,.4)))-.5)*(5.+16.*gr);
  if(rn>.01)for(int i=0;i<2;i++){vec2 gg=pp/(46.+float(i)*23.)+float(i)*3.3,id=floor(gg),ff=fract(gg)-.5;float ph=h1(id+float(i)),tt=t*1.2+ph*7.,cy=floor(tt),fr=tt-cy;vec2 ce=(vec2(h1(id+fract(cy*.137)*31.),h1(id.yx-fract(cy*.171)*29.))-.5)*.5;float rr=length(ff-ce),wv=sin((rr-fr*.46)*62.)*smoothstep(.08,0.,abs(rr-fr*.44))*(1.-fr);rp+=normalize(ff-ce+.001)*wv*(6.+16.*gr)*rn;}
  q+=rp*smoothstep(0.,16.,y)*wt;}
 vec2 uq=clamp(q/C.xy,.0006,.9994);float a=1.-texture(M,uq).r;vec3 c=vec3(0.);
 if(a<.996)c=sky(p0+cam*.12);
 if(a>.004){vec3 n=li(texture(P0,uq).rgb),l=vec3(0.);
  float d1=length(g1*vec2(1.,y>0.?.25:.75)),d2=length(g2*vec2(1.,y>0.?.25:.75)),rd=y>0.?190.:400.,nr=smoothstep(rd,rd*.45,min(y>0.?abs(g1.x):d1,y>0.?abs(g2.x):d2)),fw=smoothstep(.16,.60,(n.r-n.b)/(n.r+.003))*nr;
  /* 흔들리는 불빛: 두 화로가 따로 흔들림 */float s1=1./(1.+d1*d1/9000.),s2=1./(1.+d2*d2/9000.),f=mix(f2,f1,s1/(s1+s2));
  float bw=smoothstep(.25,.62,(n.b-n.r)/(n.b+.003))*smoothstep(190.,70.,abs(q.x-G.x))*smoothstep(-30.,20.,q.y-G.y);
  float sh=y>0.?.62+.76*ns(vec2(q.x/3400.,(q.y*.55-t*13.)/3400.)):1.;
  l=n*w3.x*(1.-fw)*(1.-bw)+n*bw*dr*(.35+.65*w3.x)*sh;l*=1.+(f-1.)*.5*fg*nr;if(w3.y>.004)l+=w3.y*li(texture(P1,uq).rgb);if(w3.z>.004)l+=w3.z*li(texture(P2,uq).rgb);l*=gn;
  l+=n*fw*fg*f*f*mix(1.,sh,.8)*vec3(1.16,1.,.9)*(1.+.9*w3.y)*(1.-.5*w3.z);
  l*=1.-.16*wt*(1.-w3.x)*step(0.,y);
  if(max(dv.x,dv.y)>.002){if(y<2.)l=gate(q,l);else{/* 열린 문으로 새어 나와 젖은 길에 깔리는 빛 */float k=smoothstep(0.,1.2,max(dv.x,dv.y)),w=dg.y*(.9+1.5*gr);l+=dp(vec2(dg.x,C.w-90.))*k*smoothstep(w,w*.25,abs(q.x-dg.x))*exp(-gr*2.6)*(.16+.85*sh*sh)*.55;}}
  if(fl>.01)l+=fl*li(texture(P2,uq).rgb)*vec3(.42,.56,.95)*.85;
  c=mix(c,l,a);}float mm=0.,gmm=0.;
 /* 산허리와 땅의 안개 */{float hm=smoothstep(C.z*.72,C.z*1.05,p.y)*(1.-smoothstep(min(C.z*1.05,C.w-230.),C.w-60.,p.y))*smoothstep(330.,520.,abs(p.x-G.x));float m=hm*smoothstep(.38,.8,fb(vec2((p.x+t*5.)/90000.,(p.y*2.2-t*.6)/90000.)))*(.25+.7*ef);c=mix(c,fo*1.25,clamp(m,0.,.7)*(1.-.5*rn));
  float gm=smoothstep(C.w-130.,C.w+6.,p.y)*smoothstep(C.w+(C.y-C.w)*.62,C.w+10.,p.y);m=gm*(.28+.75*ef)*smoothstep(.34,.82,fb(vec2((p.x+t*9.)/70000.,(p.y*2.6+t*1.1)/70000.))+.05);vec3 mc=fo*1.15+fg*vec3(.30,.115,.028)*(f1*exp(-length(g1)/120.)+f2*exp(-length(g2)/120.))+dr*vec3(.03,.11,.26)*exp(-abs(p.x-G.x)/85.);gmm=clamp(m,0.,.62);c=mix(c,mc,gmm);}
 /* 도깨비불 */if(ws>.01)for(int i=0;i<3;i++){float f=float(i);vec2 w=vec2(G.x+(i==0?-520.:i==1?560.:-640.),C.w-(i==0?330.:i==1?390.:210.))+vec2(sin(t*(.13+.03*f)+f*2.1)*(34.+8.*f),sin(t*(.21+.02*f)+f*4.)*14.),d=p-w;d.x+=sin(d.y*.13+t*3.+f)*2.6*smoothstep(4.,-18.,d.y);float r=length(d*vec2(1.,d.y<0.?.5:1.1)),pu=.7+.3*sin(t*1.7+f*2.4);c+=ws*pu*(vec3(.03,.16,.8)*exp(-r*r/60.)+vec3(.4,.72,1.)*exp(-r*r/11.)+vec3(.015,.06,.26)*exp(-r/30.)*.4);}
 /* 글자 뒤의 어두운 안개 */if(md.w>0.){vec2 e=(p0-md.xy)/md.zw;float r=length(e),m=smoothstep(1.25,.15,r)*(.55+.6*fb(vec2((p0.x+t*6.)/60000.,(p0.y*1.7+t*2.)/60000.)));mm=m;c=mix(c,fo*vec3(.28,.30,.34),clamp(m*ma,0.,.8));}
 /* 불꽃과 연기: 유체가 준 온도를 치솟는 결로 찢어 혓바닥처럼 갈라지게 함. 밑은 흰빛 도는 노랑, 위는 붉은 끝 */vec2 fp=p0+cam*.45,fa=abs(fp.x-B.x)<abs(fp.x-B.z)?fp-B.xy:fp-B.zw;float fh=clamp(-fa.y/200.,0.,1.),bi=step(abs(fp.x-B.z),abs(fp.x-B.x)),tt=t*(1.+.23*bi)+bi*61.7,xs=bi*3571.;
 if(abs(fa.x)<30.&&fa.y<9.&&fa.y>-9.){/* 화로 속 숯 */float n=ns(vec2(fa.x/1500.,fa.y/1100.)+.31),b=ns(vec2(fa.x/2200.+.5,t*.0019));c=mix(c,vec3(1.25,.27,.035)*(.18+2.1*n*n*b*(1.+f1))+vec3(.9,.55,.12)*smoothstep(.72,.95,n)*b,smoothstep(30.,24.,abs(fa.x))*smoothstep(9.,2.,abs(fa.y))*fg);}
 /* 피어오르는 연기: 높을수록 넓게 퍼지고 바람에 눕는 기둥 */{float h=-fa.y;if(fg>.02&&h>45.&&h<470.&&abs(fa.x)<230.){float x=fa.x+wi*h*h*.00042+(ns(vec2(.2,(fa.y+tt*55.)/22000.))-.5)*h*.35,wd=12.+h*.17,n=fb(vec2((x+xs)/15000.,(fa.y*.62+tt*52.)/15000.));c=mix(c,fo*.80+vec3(.085,.052,.036)*exp(-h/170.),fg*.78*exp(-x*x/(wd*wd))*smoothstep(45.,120.,h)*smoothstep(470.,170.,h)*smoothstep(.33,.62,n));}}
 fp.x+=((ns(vec2((fa.x+xs)/9000.,(fa.y+tt*150.)/9000.))-.5)*52.+(ns(vec2((fa.x+xs)/3600.+.4,(fa.y+tt*230.)/3600.))-.5)*26.)*(.12+fh);vec2 ff=flm(fp);
 if(abs(fa.x)<95.&&fa.y<7.&&fa.y>-250.){/* 곁에서 따로 날름대는 짧은 혀들. 빌려 온 것은 밑동에서만 쓰고, 저마다 칸의 위 끝에 닿기 전에 사라지게 함 */vec2 o=bi>.5?B.xy:B.zw;float wb=(ns(vec2(.3+bi*.37,(fa.y+tt*120.)/4200.))-.5)*30.*fh,hy=-fa.y;ff.x*=smoothstep(225.,120.,hy);ff.x=max(ff.x,max(flm(o+vec2(-fa.x*1.18+wb,fa.y*1.55)).x*.92*smoothstep(85.,30.,hy),flm(fp+vec2(-fa.x*.1+13.*sin(tt*1.3),fa.y*.3)).x*.85*smoothstep(165.,90.,hy)));
  float tn=ns(vec2((fa.x+xs)/1900.,(fa.y*.34+tt*118.)/1900.))*.60+ns(vec2((fa.x+xs)/900.+.3,(fa.y*.42+tt*190.)/900.))*.40,tx=ns(vec2((fa.x+xs)/1250.+.7,(fa.y*.30+tt*150.)/1250.));
  /* 연기: 불 끝에서 피어 바람에 흩어짐 */float s=clamp(ff.y*1.5*(.25+1.6*fh),0.,.62)*(.55+.8*ns(vec2((fa.x+xs)/5200.,(fa.y+tt*60.)/5200.)));c=mix(c,fo*.45+vec3(.030,.020,.014)*fg,s*fg);
  float T=max(0.,ff.x*1.08-smoothstep(.38,.72,tn)*(.16+1.0*fh)*.80-fh*.10-.80*smoothstep(80.,205.,hy+46.*(tx-.5))-.62*smoothstep(45.,160.,hy)*smoothstep(0.,24.,abs(fp.x-(bi>.5?B.z:B.x)+wi*hy*hy*.0004)));T=max(0.,T-(1.-min(fg,1.))*.55);float al=smoothstep(.02,.46,T+.10*(tx-.5))*min(1.,fg),k=T*(.26+1.2*tx)*(1.-.50*smoothstep(.0,.34,fh))+.50*exp(-fh*17.)*(.45+1.1*tn)*smoothstep(.25,.8,T)*smoothstep(30.,8.,abs(fa.x));
  c=c*(1.-al*.96)+hot(k)*al+vec3(.16,.022,.002)*smoothstep(0.,.12,T)*(1.-al)*fg;}
 /* 사람: 땅안개와 불보다 앞에 또렷하게. 벽에 드리운 그림자, 화로 쪽 테두리 빛, 발치에만 엷은 안개 */
 if(bd.w>0.){vec2 e=(p-bd.xy)/bd.zw;if(e.y>0.&&e.y<1.&&e.x>0.&&e.x<1.){vec2 px=1./bd.zw;float dx=abs(p.x-B.x)<abs(p.x-B.z)?B.x-p.x:B.z-p.x,sd=sign(dx),nt=min(1.,fg),nr=exp(-abs(dx)/170.)*nt;vec2 so_=mix(vec2(-7.,-3.),vec2(sd*9.,2.),nt);float sh=0.;for(int i=0;i<6;i++){float a_=float(i)*1.047;sh+=texture(T,e+(so_+vec2(cos(a_),sin(a_))*(3.+float(i)*.9))*px).a;}sh/=6.;float up=smoothstep(C.w+4.,C.w-14.,p.y);c*=1.-.62*sh*up;
  vec4 q=texture(T,e);if(q.a>.004){vec3 k=q.rgb/q.a;float gy=dot(k,vec3(.3,.59,.11));k=mix(vec3(gy),k,mix(1.12,1.,nt))*mix(1.,1.06,nt);k=clamp(k*k*(1.55-.55*k)*.75+k*.33,0.,1.);float a1=texture(T,e+vec2(sd*2.6,-.6)*px).a,rim=clamp(q.a-a1,0.,1.);k+=rim*nr*vec3(.85,.34,.10)*.72+rim*(1.-nt)*vec3(.10,.11,.12);c=ppl(c,vec4(min(k,vec3(1.))*q.a,q.a));
   c=mix(c,fo*vec3(.28,.30,.34),q.a*clamp(mm*ma,0.,.8));c=mix(c,fo*1.1,q.a*.22*gmm*smoothstep(C.w-34.,C.w+8.,p.y));}}}
 c+=fg*vec3(1.,.38,.085)*(f1*exp(-length((g1+vec2(0.,38.))*vec2(1.,.72))/46.)+f2*exp(-length((g2+vec2(0.,38.))*vec2(1.,.72))/46.))*.20;
 if(rn>.01){/* 먼 비: 촘촘한 빗발이 안개처럼 *//* 무늬가 한 장면에 반 칸 넘게 움직이면 거꾸로 오르는 것처럼 보이므로 굵은 결만 씀 */vec2 rq=vec2((p0.x-p0.y*wi*.12)/9000.,(p0.y*.16-t*150.)/9000.);float v=ns(rq)*.7+ns(rq*1.6+.3)*.3;c=mix(c,fo*1.35,rn*(.10+.16*v)*(1.-.5*gr));}
 c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.82)*.55);c=pow(max(c,0.),vec3(1./2.2));vec2 vg=sw.xy+uv*sw.zw-.5;c*=1.-dot(vg,vg)*.38;c+=(h1(gl_FragCoord.xy*.37+fract(t)*71.)-.5)*.016;o=vec4(c,1.);}`;
/* 불티·재·연기: 알갱이 하나가 네모 하나(x y 반축 | 너비 부드러움 | 색) */
const TTLE=[`#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;uniform vec4 V;out vec2 u;out vec4 k;out float s;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,l=a.zw,n=normalize(vec2(-l.y,l.x)+vec2(1e-5,0.))*b.x,p=a.xy+l*q.x+n*q.y;u=q;k=c;s=b.y;p=(p-V.xy)/V.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`,`#version 300 es
precision highp float;in vec2 u;in vec4 k;in float s;out vec4 o;void main(){float d=dot(u,u),w=s>1.5?smoothstep(1.,.55,max(abs(u.x),abs(u.y))):s>.5?exp(-d*3.2)*smoothstep(1.,.6,d):exp(-u.y*u.y*3.)*smoothstep(1.,.2,abs(u.x));o=k*w;}`];
/* 비: 방울마다 제 길로 위에서 아래로. md 0 빗줄기, 1 처마 물, 2 땅에 튀는 물 */
const TTLR=[`#version 300 es
precision highp float;uniform vec4 V,B,C,E;uniform vec3 fo;uniform float t,rn,wi,fg,wt,n;uniform int md;out vec2 u;out vec4 k;out float s;
float h(float a,float b){vec2 p=fract(vec2(a*.1031+b*.317,a*.0973+b*.713));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,p,l;float w,a=0.,px=V.w/1000.;s=float(md);
 if(md==0){float z=pow(h(i,1.),2.2),sp=mix(1150.,2500.,z)*V.w/1500.,H=V.w*1.2,T=t*sp/H+h(i,2.)*9.,c=floor(T),y=(T-c)*H;float sl=wi*.16+.02;p=vec2(V.x+(h(i,3.+mod(c,91.)*.37)*1.35-.05)*V.z-(y-V.w*.5)*sl,V.y-H*.1+y);l=vec2(-sl,1.)*sp*mix(.011,.017,z);w=mix(.55,1.5,z)*px;a=mix(.20,.56,z)*step(i/n,rn);}
 else if(md==1){/* 걸리는 때 D 는 방울마다 못박음. 젖음(wt)처럼 변하는 값으로 t 를 나누면 비가 그칠 때 방울이 거꾸로 올라감. 젖음은 방울 수로만 */float e=h(i,4.),D=1.3+.9*h(i,5.),T=t/D+h(i,6.)*7.,f=fract(T)*D,x=mix(E.x,E.y,e),v=(e-.5)*2.;float y0=mix(E.w,E.z,v*v),y=y0+f*f*900.;p=vec2(x-f*f*wi*9.,y);l=vec2(-wi*.02,1.)*(2.+f*15.);w=1.0*px;a=step(y,C.w+8.)*.5*smoothstep(.25,.8,wt)*step(h(i,12.),.25+.75*wt);}
 else{float T=t/(.34+.3*h(i,7.))+h(i,8.)*5.,c=mod(floor(T),97.),f=fract(T),g=pow(h(i,9.+c),1.5);p=vec2(V.x+h(i,11.+c*.7)*V.z,C.w+10.+g*(C.y-C.w));float r=(5.+17.*g)*(.3+f);l=vec2(r,0.);w=r*.34;p.y-=0.;a=(1.-f)*.5*step(i/n,rn);k.a=f;}
 vec3 L=fo*1.6+vec3(.10,.12,.15)*(.25+dot(fo,vec3(.6)))+fg*vec3(.75,.32,.09)*(exp(-length((p-B.xy)*vec2(1.,.7))/130.)+exp(-length((p-B.zw)*vec2(1.,.7))/130.));
 k=vec4(pow(L,vec3(.4545))*a,a*.55);p+=l*q.x+normalize(vec2(-l.y,l.x))*w*q.y;u=q;p=(p-V.xy)/V.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`,`#version 300 es
precision highp float;in vec2 u;in vec4 k;in float s;out vec4 o;void main(){float d=length(u),w=s>1.5?smoothstep(.45,.8,d)*smoothstep(1.,.82,d)*(.6+.4*step(0.,-u.y)):smoothstep(1.,.1,abs(u.y))*smoothstep(-1.,-.1,u.x)*smoothstep(1.,.7,u.x);o=k*w;}`];
/* ── 하루: [때, 밤·노을·낮 사진의 몫, 밝기, 안개 색, 구름 덮임, 산안개, 글자 뒤 어둠, 비, 젖음, -, 문틈 빛, 불, 도깨비불, 땅안개] ── */
const TTLK=[
[0,   [1,0,0],       [1,1,1],         [.026,.040,.058],0,  0,.30,0, .5, 0,.95,1,  .8,.35],
[.12, [1,0,0],       [.92,.97,1.05],  [.021,.034,.050],.1, 0,.28,0, .5, 0,1,  1,  1, .5],
[.18, [1,0,0],       [.80,.92,1.08],  [.021,.031,.044],.8, 0,.25,.25,.7,0,1,  .98,.7,.5],
[.215,[1,0,0],       [.80,.94,1.12],  [.024,.035,.048],1,  0,.25,1, 1,  0,1,  .95,.5,.6],
[.30, [1,0,0],       [.82,.95,1.12],  [.025,.036,.050],1,  0,.25,1, 1,  0,1,  .95,.5,.7],
[.35, [1,0,0],       [1,1.1,1.28],    [.032,.048,.074],.7, 0,.28,.12,1, 0,.95,.96,.6,.9],
[.41, [.90,.10,0],   [1.1,1.18,1.42], [.060,.075,.115],.35,0,.32,0, .95,0,.8, .97,.35,1],
[.455,[.42,.58,0],   [1.08,1.04,1.22],[.155,.130,.160],.15,0,.36,0, .9, 0,.55,.95,.1,1],
[.49, [.06,.80,.14], [1.16,1.06,1.04],[.300,.225,.190],.08,0,.42,0, .85,0,.3, .8, 0, .9],
[.53, [0,.45,.55],   [1.06,1,.95],    [.420,.350,.300],0,  0,.48,0, .7, 0,.12,0,  0, .6],
[.58, [0,.10,.90],   [1,1,1],         [.470,.500,.530],0,  0,.52,0, .55,0,.05,0,  0, .3],
[.655,[0,.12,.88],   [1.02,.98,.93],  [.460,.450,.420],0,  0,.52,0, .45,0,.05,0,  0, .2],
[.705,[0,.66,.34],   [1.1,1,.92],     [.360,.250,.170],0,  0,.46,0, .4, 0,.12,.15,0, .25],
[.735,[0,1,0],       [1.18,1.06,1],   [.250,.150,.105],0,  0,.42,0, .4, 0,.25,.95,0, .3],
[.775,[.05,.95,0],   [1.05,.96,.96],  [.165,.100,.085],0,  0,.38,0, .4, 0,.45,1,  .1,.35],
[.82, [.42,.58,0],   [1,.95,1.02],    [.082,.062,.072],0,  0,.34,0, .42,0,.7, 1,  .35,.4],
[.875,[.93,.07,0],   [1.02,1,1.04],   [.036,.046,.066],0,  0,.30,0, .48,0,.9, 1,  .7,.4]];
const ttlKey=ph=>{let i=TTLK.length-1;while(TTLK[i][0]>ph)i--;const a=TTLK[i],b=TTLK[(i+1)%TTLK.length],e=(b[0]||1);let f=(ph-a[0])/(e-a[0]);f=f*f*(3-2*f);const m=(x,y)=>x+(y-x)*f;return a.slice(1).map((v,j)=>Array.isArray(v)?v.map((x,n)=>m(x,b[j+1][n])):m(v,b[j+1]))};
const ttlNz=(t,s)=>{const i=Math.floor(t),f=t-i,q=f*f*(3-2*f),h=n=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};return h(i)+(h(i+1)-h(i))*q};
/* 바람(왼쪽으로 분다, 0.3~2): 불티·연기·안개·깃발·비가 함께 씀 */
const ttlWind=t=>{const g=ttlNz(t*.13,31)*.6+ttlNz(t*.41,32)*.4;return .35+1.5*g*g*(1+.6*((TTL.K&&TTL.K[6])||0))};
/* 처음 켤 때의 때: 노을 근무 교대 조금 앞을 가장 자주 */
const ttlT0=()=>{const r=Math.random(),q=Math.random();return TTL.P*(r<.5?.737+.022*q:r<.68?.442+.025*q:r<.86?.88+.1*q:.215+.05*q)};
const ttlCp=(w=innerWidth,h=innerHeight)=>w/h<1.2?'f':'l';
const ttlImg=c=>TTL.im&&TTL.ic===c?TTL.im:(TTL.ic=c,TTL.im=Promise.all(['n','s','d','m','k','y'].map(async u=>{const f='ui/ttl_'+(u==='y'?u:c+u)+'.webp';/* 뒤에서 푼 그림(ImageBitmap): <img> 를 올리면 그 자리에서 다시 풀어 0.2초 넘게 멎음 */try{return await createImageBitmap(await(await FGET(f)).blob(),{premultiplyAlpha:'none'})}catch{}const i=new Image();i.src=f;await i.decode();return i})).catch(e=>{TTL.im=null;throw e}));
const ttlWant=()=>!$('title').hidden&&!G.c&&!PRO.on&&!document.hidden;
/* 바탕 사진(그림이 준비되기 전, 그리고 예비 화면) */
function ttlBg(){if(!TTL.t)TTL.t=ttlT0();const c=ttlCp(),ph=TTL.t/TTL.P%1,K=ttlKey(ph),w=K[0];return `ui/ttl_${c}${w[1]>.5?'s':w[2]>.5?'d':'n'}.webp`}
const ttlBack=()=>{$('title').style.cssText=ttlBgCss(innerWidth,innerHeight)};
/* 켜기: 이미 켜져 있으면 어둡기만 바꿈. dim 은 새 인물 화면 */
async function ttlOn(dim){TTL.dim=dim?1:0;if(TTL.el)TTL.el.className=dim?'dim':'';ttlAmb();clearTimeout(TTL.rt);/* 이야기 영상이 닫히는 동안이면 조금 뒤에 다시 */if(PRO.on&&!$('title').hidden&&!G.c)TTL.rt=setTimeout(()=>ttlOn(TTL.dim),300);if(TTL.on||!ttlWant())return;if(!TTL.t)TTL.t=ttlT0();TTL.on=1;const id=TTL.id=(TTL.id||0)+1,c=ttlCp();if(TTL.ng>2)return ttlFb(c);try{const im=await ttlImg(c);if(id!==TTL.id||!TTL.on)return;if(!ttlWant()){TTL.on=0;return}ttlGl(im,c)}catch(e){console.warn('첫 화면 장면',e);TTL.ng++;ttlOff();if(ttlWant()){TTL.on=1;ttlFb(c)}}}
function ttlOff(){TTL.on=0;TTL.id=(TTL.id||0)+1;cancelAnimationFrame(TTL.raf);const s=TTL.g;TTL.g=null;TTL.im=null;TTL.pt=[];TTL.dv=0;if(typeof TGD!=='undefined'&&s&&s.ml)TGD.dispose();if(s){const g=s.g,x=g.getExtension('WEBGL_lose_context');try{s.tx.forEach(q=>g.deleteTexture(q));s.fb.forEach(q=>g.deleteFramebuffer(q));s.pr.forEach(q=>g.deleteProgram(q));s.bf.forEach(q=>g.deleteBuffer(q));x&&x.loseContext()}catch{}s.k.width=s.k.height=1}if(TTL.fx){TTL.fx.width=TTL.fx.height=1;TTL.fx.remove();TTL.fx=TTL.fc=null}if(TTL.el){TTL.el.remove();TTL.el=null}ttlAmb(1)}
const ttlEl=()=>{const el=document.createElement('div');el.id='tlive';el.setAttribute('aria-hidden','true');el.className=TTL.dim?'dim':'';const f=document.createElement('canvas');f.id='tfx';f.setAttribute('aria-hidden','true');TTL.fx=f;TTL.fc=f.getContext('2d');TTL.el=el;TTL.sz='';TTL.red=matchMedia('(prefers-reduced-motion: reduce)').matches;$('title').prepend(el);$('title').append(f);return el};
function ttlGl(im,cp){const k=document.createElement('canvas'),g=k.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g)throw new Error('WebGL2 없음');const S={k,g,cp,tx:[],fb:[],pr:[],bf:[],u:{}};TTL.g=S;k.addEventListener('webglcontextlost',()=>{if(TTL.g===S){TTL.ng++;ttlOff();ttlOn(TTL.dim)}});
 const hf=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');
 const pg=(n,vs,fs)=>{const p=g.createProgram();for(const[y,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(y);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(n+': '+g.getShaderInfoLog(h));g.attachShader(p,h);g.deleteShader(h)}if(vs===TTLV)g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(n+': '+g.getProgramInfoLog(p));S.pr.push(p);S[n]=p;const U=S.u[n]={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=g.getActiveUniform(p,i).name;U[a]=g.getUniformLocation(p,a)}};
 for(const n in TTLF)pg(n,TTLV,TTLH+TTLF[n]);pg('m',TTLV,TTLH+TTLS);pg('e',...TTLE);pg('r',...TTLR);
 const tx=(w,h,d,fi,rp,f=[g.RGBA,g.RGBA,g.UNSIGNED_BYTE])=>{const q=g.createTexture();g.bindTexture(g.TEXTURE_2D,q);if(d&&(d.decode||d.close))g.texImage2D(g.TEXTURE_2D,0,f[0],f[1],f[2],d);else g.texImage2D(g.TEXTURE_2D,0,f[0],w,h,0,f[1],f[2],d);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fi);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);for(const a of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,rp?g.REPEAT:g.CLAMP_TO_EDGE);S.tx.push(q);return q};
 const rgb=[g.RGB,g.RGB,g.UNSIGNED_BYTE];S.p=[0,1,2].map(i=>{const q=tx(0,0,im[i],g.LINEAR_MIPMAP_LINEAR,0,rgb);g.generateMipmap(g.TEXTURE_2D);return q});S.M=tx(0,0,im[3],g.LINEAR,0,[g.R8,g.RED,g.UNSIGNED_BYTE]);S.K=tx(0,0,im[4],g.LINEAR,0,rgb);S.Y=tx(0,0,im[5],g.LINEAR,0,rgb);{const d=new Uint8Array(262144);let s=20261;for(let i=0;i<d.length;i++){s=s*1664525+1013904223>>>0;d[i]=s>>>24}S.N=tx(256,256,d,g.LINEAR,1)}
 const F=[g.RGBA16F,g.RGBA,g.HALF_FLOAT];S.s=[0,1,2,3].map(i=>{const q=tx(256,160,null,g.LINEAR,0,F),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,q,0);if(hf&&g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}else throw new Error('반정밀 그림판 없음');S.fb.push(f);return{q,f}});
 const a=g.createVertexArray(),b=g.createBuffer();S.bf.push(b);g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);S.q=a;S.n=g.createVertexArray();
 S.pv=g.createVertexArray();S.pb=g.createBuffer();S.bf.push(S.pb);S.pd=new Float32Array(12*340);g.bindVertexArray(S.pv);g.bindBuffer(g.ARRAY_BUFFER,S.pb);g.bufferData(g.ARRAY_BUFFER,S.pd.byteLength,g.DYNAMIC_DRAW);for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,48,i*16);g.vertexAttribDivisor(i,1)}g.bindVertexArray(null);TTL.im=null;
 ttlEl().append(k);TTL.cp=cp;/* 불과 불티가 이미 타오르는 상태로 시작 */for(let i=0;i<70;i++)ttlSim(S,TTL.t-2.4+i/30,1/30);ttlWarm();ttlLoop(S,dt=>{ttlSim(S,TTL.t,Math.max(.016,dt));ttlDraw(S)})}
/* 한 장씩: 크기·자리를 맞추고 알갱이를 움직인 뒤 그림 */
/* 수문군과 순라군(g_tgd.js): 첫 그림이 보인 뒤에 받고, 문은 그 차례표가 주는 만큼만 엶. 못 받아도 장면은 그대로 */
function ttlMen(S){if(typeof TGD==='undefined')return;const C=TTLC[S.cp],g=S.g,cm=S.cp==='f'?'tall':'wide',id=TTL.id;if(!S.ml&&TTL.age>1.4){S.ml=1;TGD.load().then(async()=>{if(TTL.g===S&&id===TTL.id&&TGD.make(64,64)){await TGD.upp;if(TTL.g===S&&id===TTL.id&&TGD.g)S.mn=1}}).catch(e=>{if(TTL.g===S)console.warn('첫 화면 사람들',e)})}
 const s=S.sc=TGD.script(TTL.t,TTL.P,{cam:cm}),a=s.door;S.dv=TTL.dvo||a.map(v=>v*1.4);if(!TTL.dvo)ttlDr(Math.max(a[0],a[1]));if(!S.mn||TTL.fix!==null&&TTL.fix!==TTL.ph)return;const V=TTL.V,w=V[2]+40,bd=[V[0]-20+TTL.cam[0]*.5,C.by[0],w,C.by[1]],q=Math.min(S.k.width/V[2]*1.5,1.15*(TTL.px<.7?.7:1));TGD.size(w*q,C.by[1]*q);
 const li=TGD.light(TTL.K,s.ph,TTL.f[0],TTL.f[1]);{const h=Math.min(1,li.fg)*(TTL.f[0]+TTL.f[1])*.5;li.am=[.15*h,.082*h,.036*h];li.fg*=2.1}const st={cam:cm,view:bd,li,actors:s.actors,door:a,t:TTL.t},up=(n,only)=>{TGD.draw(Object.assign({only},st));g.activeTexture(g.TEXTURE0);if(!S[n]){S[n]=g.createTexture();S.tx.push(S[n]);g.bindTexture(g.TEXTURE_2D,S[n]);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v)}else g.bindTexture(g.TEXTURE_2D,S[n]);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,TGD.k);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)};
 S.inn=s.actors.some(a=>a.z<0);if(S.inn)up('Ti','in');up('To','out');S.bd=bd}
/* 문소리: 묵직하게 삐걱이며 열리고, 닫히면 쿵 */
function ttlDr(v){const o=TTL.dv||0,d=v-o,C=AU.c,A=TTL.a;TTL.dv=v;if(!C||!A||!d||Math.abs(d)>.2)return;if(o===0&&v>0)sN(120,52,.5,.5,1,'lowpass',.02,0,A.o);if(v===0&&o>0){sN(85,34,1.1,.9,.9,'lowpass',.006,0,A.o);sN(210,80,.25,.35,1,'lowpass',.004,0,A.o)}else if((TTL.dq=(TTL.dq||0)-Math.abs(d))<0){TTL.dq=.03+Math.random()*.05;const f=rf(190,420);sN(f,f*rf(.75,1.3),rf(.12,.34),.05+.07*Math.random(),9,'bandpass',.03,0,A.o)}}
function ttlLoop(S,draw){TTL.age=0;TTL.ft=33;TTL.sl=-60;const id=TTL.id;let l=0;const lp=n=>{if(id!==TTL.id)return;if(!ttlWant())return ttlOff();TTL.raf=requestAnimationFrame(lp);const d=n-l;if(d<1000/TTL.fps-4)return;l=n;const dt=Math.min(.05,d/1000);TTL.t=(TTL.t+dt)%(TTL.P*40);TTL.age+=dt;if(ttlCp()!==TTL.cp){const m=TTL.dim;ttlOff();return void ttlOn(m)}const a=performance.now();ttlFit();ttlEm(dt);draw(dt);ttlNear();TTL.ms+=(performance.now()-a-TTL.ms)*.1;ttlSnd(dt);/* 느린 기기는 칸 수를 줄임 */if(d<400){TTL.ft+=(d-TTL.ft)*.06;if(++TTL.sl>45){if(TTL.ft>46&&TTL.px>.45){TTL.px*=.82;TTL.sz=''}TTL.sl=0}}};TTL.raf=requestAnimationFrame(lp)}
function ttlUse(S,n,f,w,h,T){const g=S.g;g.useProgram(S[n]);g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);let i=0;for(const k in T){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,T[k]);g.uniform1i(S.u[n][k],i++)}return S.u[n]}
function ttlSim(S,t,dt){const g=S.g,s=S.s;g.disable(g.BLEND);g.bindVertexArray(S.q);const go=()=>g.drawArrays(g.TRIANGLES,0,3);const u=ttlUse(S,'adv',s[1].f,256,160,{A:s[0].q,N:S.N});g.uniform1f(u.dt,dt);g.uniform1f(u.t,t%600);g.uniform1f(u.wi,ttlWind(t));go();ttlUse(S,'div',s[2].f,256,160,{A:s[1].q});go();for(let i=0;i<14;i++){ttlUse(S,'jac',s[3].f,256,160,{A:s[2].q});go();const q=s[2];s[2]=s[3];s[3]=q}ttlUse(S,'prj',s[0].f,256,160,{A:s[1].q,B:s[2].q});go()}
/* 보이는 자리(그림 눈금): 세로 화면은 위에 글자 자리, 아래에 단추 자리를 두고 문을 가운데. 가로 화면은 문을 오른쪽에 */
function ttlView(w,h){const r=w/h;if(ttlCp(w,h)==='f'){const H=Math.min(1853,1390/r),W=H*r;/* 문지방이 메뉴(높이 약 200) 바로 위에 오게 */return[720-W/2,/* 메뉴가 커도 문은 제목 아래에 남게 236 까지만 올림 */clamp(1272-Math.min(.765,1-Math.min(236,TTL.mh||212)/h)*H,2,1918-H),W,H]}const W=Math.min(1853,1042*r),H=W/r;/* 왼쪽 화로가 단추 판에 가리지 않는 데까지만 오른쪽을 봄 */const pr=clamp(.04*w,14,64)+Math.min(.42*w,500)+8;return[clamp(Math.min(1325-.685*W,985-pr/w*W),33,1887-W),1061-(1042-H)*.41-H,W,H]}
function ttlFit(){const w=innerWidth,h=innerHeight,z=w+'x'+h,S=TTL.g;if(TTL.sz!==z){TTL.sz=z;const d=Math.min(2,devicePixelRatio||1),c=Math.min(d,Math.sqrt((TOUCH?6.5e5:17e5)/(w*h)))*TTL.px;if(S){S.k.width=Math.max(2,w*c|0);S.k.height=Math.max(2,h*c|0)}const f=Math.min(1,Math.sqrt(4.2e5/(w*h)));TTL.fx.width=w*f|0;TTL.fx.height=h*f|0;TTL.fq=f;TTL.bx=0;if(!S)TTL.el.style.cssText=ttlBgCss(w,h)}
 const t=TTL.t,n=TTL.red?0:1,V=ttlView(w,h),br=1+n*.006*Math.sin(t*TAU/18.75);TTL.V=[V[0]+V[2]*(1-1/br)/2,V[1]+V[3]*(1-1/br)/2,V[2]/br,V[3]/br];TTL.cam=[n*(Math.sin(t*TAU/37.5)*11+Math.sin(t*TAU/15)*2.2),n*(Math.sin(t*TAU/30+1)*4.5-3.8)];
 const ph=TTL.fix===null?t/TTL.P%1:TTL.fix;TTL.ph=ph;TTL.K=ttlKey(ph);TTL.w=ttlWind(t);const q=t*2.6;TTL.f=[.95+.62*(ttlNz(q,1)*.5+ttlNz(q*2.7,2)*.5-.5),.95+.62*(ttlNz(q*1.07,3)*.5+ttlNz(q*2.9,4)*.5-.5)];
 /* 글자 자리 */if(--TTL.bx<0||!TTL.hb){TTL.bx=20;const e=$q('#tbox>h1.lg'),b=e&&e.getBoundingClientRect();/* 가로 화면: 글자가 처마 끝(그림 885)에 닿지 않게 자리를 알려 줌 */{const V=ttlView(w,h),x=Math.round((885-V[0])/V[2]*w);if(TTL.tip!==x){TTL.tip=x;document.documentElement.style.setProperty('--tip',x+'px')}}/* 메뉴 높이: 문지방을 그 위에 둠 */if(e){let y=h;for(const q of $('tbox').children)if(q!==e&&q.offsetHeight)y=Math.min(y,q.getBoundingClientRect().top);const m=h-y+14;if(y<h&&Math.abs(m-(TTL.mh||212))>5){TTL.mh=m;document.documentElement.style.setProperty('--mh',Math.round(m)+'px')}}TTL.h1=e;TTL.hb=b&&b.width?[b.left/w,b.top/h,b.width/w,b.height/h]:[0,0,0,0]}if(TTL.h1)TTL.h1.style.setProperty('--f',(TTL.K[10]*(.45+.9*(TTL.f[0]-.62))).toFixed(2))}
function ttlDraw(S){try{ttlMen(S)}catch(e){if(!S.me){S.me=1;console.warn("첫 화면 사람들",e)}S.mn=0;S.bd=null}const g=S.g,k=S.k,C=TTLC[S.cp],K=TTL.K,V=TTL.V,t=TTL.t,f=TTL.f,u=ttlUse(S,'m',null,k.width,k.height,{P0:S.p[0],P1:S.p[1],P2:S.p[2],M:S.M,K:S.K,N:S.N,F:S.s[0].q,T:S.To||S.N,U:S.Ti||S.N,Y:S.Y});g.bindVertexArray(S.q);g.disable(g.BLEND);g.uniform4fv(u.bd,S.bd||[0,0,1,0]);g.uniform2fv(u.dv,S.dv||[0,0]);g.uniform1f(u.inn,S.inn&&S.bd?1:0);
 /* 먼 번개: 비가 한창일 때 어쩌다 */let fl=0;if(K[6]>.6&&!TTL.red){const c=t/11.3,i=Math.floor(c),a=(c-i)*11.3-ttlNz(i+.5,51)*8;if(ttlNz(i,52)>.55&&a>0&&a<1.1)fl=(Math.exp(-a*9)+.7*Math.exp(-Math.abs(a-.22)*14))*.5*(K[6]-.6)*2.5;if(fl>.2&&TTL.li!==i){TTL.li=i;ttlThu()}}
 const hb=TTL.hb,b=C.b;g.uniform4fv(u.V,V);g.uniform4f(u.B,...b[0],...b[1]);g.uniform4f(u.C,C.W,C.H,C.sk,C.si);g.uniform4f(u.G,C.gx,C.ar,0,0);g.uniform2f(u.R,k.width,k.height);g.uniform2fv(u.cam,TTL.cam);g.uniform2fv(u.mo,C.mo);g.uniform2fv(u.so,C.so);g.uniform4fv(u.dg,C.dr);g.uniform2fv(u.ct,C.ct);g.uniform4fv(u['bn[0]'],C.bn);g.uniform4fv(u.sw,S.sw||[0,0,1,1]);g.uniform4fv(u.dh,C.dh);g.uniform4f(u.md,V[0]+V[2]*(hb[0]+hb[2]/2),V[1]+V[3]*(hb[1]+hb[3]*.48),V[2]*hb[2]*.62,hb[3]?V[3]*hb[3]*.62:0);
 g.uniform3fv(u.w3,K[0]);g.uniform3fv(u.gn,K[1]);g.uniform3fv(u.fo,K[2]);for(const[n,v]of[['t',t],['rn',K[6]],['wt',K[7]],['fg',K[10]],['f1',f[0]],['f2',f[1]],['cv',K[3]],['dr',K[9]*(.92+.16*ttlNz(t*.5,41))],['ef',K[12]],['fl',fl],['wi',TTL.w],['ma',K[5]],['ws',K[11]]])g.uniform1f(u[n],v);g.drawArrays(g.TRIANGLES,0,3);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);/* 비 */if(K[7]>.3){const r=ttlUse(S,'r',null,k.width,k.height,{});g.bindVertexArray(S.n);g.uniform4fv(r.V,V);g.uniform4f(r.B,...b[0],...b[1]);g.uniform4f(r.C,C.W,C.H,C.sk,C.si);g.uniform4fv(r.E,C.ev);g.uniform3fv(r.fo,K[2]);for(const[n,v]of[['t',t%3600],['rn',K[6]],['wi',TTL.w],['fg',K[10]],['wt',K[7]]])g.uniform1f(r[n],v);const go=(m,n)=>{g.uniform1i(r.md,m);g.uniform1f(r.n,n);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)};if(K[6]>.01){go(2,90);go(0,620)}if(K[7]>.55)go(1,46)}
 /* 불티·재·연기 */const d=S.pd;let n=0;for(const p of TTL.pt){if(n>=340||p.nr)continue;const c=ttlCol(p);if(c[3]<.004&&c[0]<.004)continue;let vx=p.vx,vy=p.vy,L,w=p.r,s=0;if(p.k===2){L=p.r;vx=1;vy=0;s=1}else if(p.T<.2){/* 재: 팔랑이며 뒤집힘 */const a=p.a;vx=Math.cos(a);vy=Math.sin(a);L=p.r*1.15;w=p.r*(.25+.75*Math.abs(Math.sin(a*1.7+p.s)));s=2}else{const v=Math.hypot(vx,vy)||1;L=Math.max(p.r*1.1,v*.019);vx/=v;vy/=v}d.set([p.x,p.y,vx*L,vy*L,w,s,0,0,...c],12*n++)}
 if(n){const e=ttlUse(S,'e',null,k.width,k.height,{});g.uniform4fv(e.V,V);g.bindVertexArray(S.pv);g.bindBuffer(g.ARRAY_BUFFER,S.pb);g.bufferSubData(g.ARRAY_BUFFER,0,d,0,n*12);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)}g.bindVertexArray(null);g.disable(g.BLEND);TTL.n=n}
/* ── 불티: 불꽃 끝에서 떨어져 더운 김을 타고 솟고, 소용돌이에 말리고, 바람에 왼쪽으로 밀려 글자 앞뒤를 지나 식어 재가 됨 ── */
function ttlEm(dt){const C=TTLC[TTL.cp],P=TTL.pt,K=TTL.K,t=TTL.t,fg=K[10],wd=TTL.w*(TTL.red?.6:1),rn=K[6];
 const gu=ttlNz(t*.37,61)*.6+ttlNz(t*.9,62)*.4;TTL.eq=(TTL.eq||0)+dt*fg*(TTL.red?11:21)*(1-.45*rn)*(.12+5*gu*gu*gu);/* 장작이 튐 */let bu=0,bs=0;if(fg>.5&&Math.random()<dt*.5){bu=5+15*Math.pow(Math.random(),2)|0;bs=Math.random()<.5?0:1;TTL.ck=1}
 const add=(i,hard)=>{const b=C.b[i],z=Math.random(),q=Math.pow(Math.random(),2.2);P.push({k:0,x:b[0]+(Math.random()-.5)*(hard?30:44),y:b[1]-(hard?6:18+Math.random()*70),dx:(Math.random()-.62)*(hard?190:130),vx:(Math.random()-.5)*(hard?300:110),vy:hard?-(130+Math.random()*330):-(95+Math.random()*130),T:.86+Math.random()*.3,c:.24+.44*Math.random(),r:1+2*q,s:Math.random()*99,z,nz:z>.84&&!hard?1:0,nr:0,a:Math.random()*6,l:0,L:6+Math.random()*7})};
 if(P.length<320){while(TTL.eq>1){TTL.eq--;add(Math.random()<.5?0:1)}for(;bu>0;bu--)add(bs,1)}else TTL.eq=0;
 /* 연기 */TTL.sq=(TTL.sq||0)+dt*fg*2.2;if(TTL.sq>1){TTL.sq=0;const b=C.b[Math.random()<.5?0:1];P.push({k:2,x:b[0]+(Math.random()-.5)*16,y:b[1]-130-Math.random()*30,vx:0,vy:-72,r:26,T:0,c:0,s:Math.random()*99,l:0,L:6.5+Math.random()*2,z:0,nr:0,a:0})}
 for(let i=P.length-1;i>=0;i--){const p=P[i],hg=clamp((C.si-p.y)/900,0,1);p.l+=dt;if(p.k===2){const u=p.l/p.L;p.vx+=((-wd*(18+50*hg)+Math.sin(p.s+t*.7)*10)-p.vx)*dt*.9;p.vy+=(-(34+34*(1-u))-p.vy)*dt*.8;p.r+=dt*19}
  else{const s=p.s,hot=clamp(p.T,0,1),x=p.x*.011,y=p.y*.011,cu=Math.sin(y*1.7+t*1.9+s*.012)*.75+Math.sin(y*3.9-t*3.1+s*.02)*.45+Math.sin(s*6.1+t*3.3)*.22+Math.sin(x*3.1+t*2.3)*.5,cv=Math.cos(x*2.1+t*1.6+s*1.3)*.6+Math.sin(y*2.7+t*2.7+s)*.4,k=p.T>.2?2.1:1.1;
   p.vx+=((-wd*(80+330*hg)*(.45+1.1*p.z)+(p.dx||0)*(.5+1.5*hg)+cu*(44+74*hg))-p.vx)*dt*k;p.vy+=((p.T>.2?-(64+190*hot*(.7+.6*p.z)):-26+Math.max(0,p.l-5)*7)+cv*36-p.vy)*dt*k;p.T-=dt*p.c*(1+1.9*rn*(s%1))+(rn>.3&&Math.random()<dt*.16*rn?.6:0);p.a+=dt*(1.4+s%3)*(s%2<1?1:-1);if(p.nz&&p.l>1.1)p.nr=1}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l>p.L||p.y<TTL.V[1]-60||p.x<TTL.V[0]-90||(p.k===0&&p.T<-.9))P.splice(i,1)}}
const ttlWarm=()=>{TTL.pt=[];TTL.fx&&ttlFit();for(let i=0;i<300;i++)ttlEm(1/30)};
/* 식어 가는 빛깔: 누런 흰빛 → 주황 → 검붉음 → 잿빛 */
function ttlCol(p){const K=TTL.K;if(p.k===2){const u=p.l/p.L,a=.19*Math.min(1,u*5)*(1-u),C=TTLC[TTL.cp],g=.35*Math.exp(-u*5),f=K[2].map(v=>Math.pow(v*1.1,.4545));return[(f[0]*.85+g)*a,(f[1]*.85+g*.5)*a,(f[2]*.85+g*.2)*a,a]}
 const T=p.T;if(T<.2){const a=clamp((T+.9)/.7,0,1)*clamp((p.L-p.l)/1.2,0,1)*.62,v=.10+.55*Math.pow(K[2][1]+.01,.4545),e=clamp((T-.02)/.18,0,1);return[(v+.55*e)*a,(v+.08*e)*a,v*a,a]}
 const fk=.72+.28*Math.sin(TTL.t*(17+p.s%13)+p.s*9),h=clamp((T-.2)/.75,0,1),b=(.42+1.35*h)*fk*clamp((p.L-p.l)/.8,0,1),dy=1-.35*K[0][2];return[1.25*b*dy,(.16+.78*h*h+.1*h)*b*dy,(.02+.55*Math.pow(h,4))*b*dy,.12*b]}
/* 글자 앞으로 지나가는 가까운 불티(흐릿하고 큼) */
function ttlNear(all){if(!all&&TTL.hold)return void(TTL.hold=0);const x=TTL.fc,w=TTL.fx.width,h=TTL.fx.height,V=TTL.V,s=w/V[2];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);if(TTL.dim)return;if(!TTL.sp){TTL.sp=[['#fff3cf','#ffb648','#ff7a1800'],['#ffb765','#f0661c','#d8300800'],['#e0602a','#a8280e','#80100000'],['#9a948c','#6c6862aa','#60606000']].map(c=>{const k=document.createElement('canvas');k.width=k.height=64;const y=k.getContext('2d'),g=y.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c[0]);g.addColorStop(.28,c[1]);g.addColorStop(1,c[2]);y.fillStyle=g;y.fillRect(0,0,64,64);return k})}
 for(const p of TTL.pt){if(!all&&!p.nr||p.k===2&&!all)continue;const T=p.T,X=(p.x-V[0])*s,Y=(p.y-V[1])*s;if(p.k===2)continue;const i=T>.72?0:T>.45?1:T>.2?2:3,fr=p.nr?clamp((p.l-1.1)*1.2,0,1):0,v=Math.hypot(p.vx,p.vy)||1,r=p.r*(all&&!p.nr?2.2:2.4+3.4*fr*(p.z-.7)*3)*s,L=i===3?r:r+v*.016*s;let a=clamp((p.L-p.l)/1.5,0,1)*(i===3?clamp((T+.9)/.8,0,1)*.5:(.78-.22*fr)*(.75+.25*Math.sin(TTL.t*19+p.s*7)));if(a<.01)continue;x.globalCompositeOperation=i===3?'source-over':'lighter';x.globalAlpha=a;const c=p.vx/v,q=p.vy/v;x.setTransform(c*L/32,q*L/32,-q*r/32,c*r/32,X,Y);x.drawImage(TTL.sp[i],-32,-32)}x.globalAlpha=1}
/* ── 예비 화면: WebGL2 가 없을 때. 사진 위에 불꽃과 불티를 2D 로 그려 멈춰 있지 않게 함 ── */
const ttlBgCss=(w,h)=>{const V=ttlView(w,h),C=TTLC[ttlCp(w,h)],s=w/V[2];return`background:#0b0908 url(${ttlBg()}) ${-V[0]*s}px ${-V[1]*s}px/${C.W*s}px ${C.H*s}px no-repeat`};
function ttlFb(c){TTL.cp=c;ttlEl();ttlWarm();const fp=[];ttlLoop(null,dt=>{const b=TTLC[c].b;for(let i=0;i<2;i++)for(let n=0;n<2;n++)if(fp.length<110)fp.push({i,x:b[i][0]+(Math.random()-.5)*44,y:b[i][1]-4,vx:(Math.random()-.5)*20,vy:-90-Math.random()*90,l:0,L:.55+Math.random()*.6,s:Math.random()*9});for(let i=fp.length-1;i>=0;i--){const p=fp[i];p.l+=dt;if(p.l>p.L){fp.splice(i,1);continue}p.vx+=((b[p.i][0]-p.x)*2.4-TTL.w*16+Math.sin(TTL.t*7+p.s+p.y*.05)*60-p.vx)*dt*5;p.vy-=150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}const n0=ttlNear;n0(1);const x=TTL.fc,V=TTL.V,s=TTL.fx.width/V[2],fg=TTL.K[10];x.globalCompositeOperation='lighter';for(const p of fp){const u=p.l/p.L,r=(30*(1-u)+7)*s,X=(p.x-V[0])*s,Y=(p.y-V[1])*s;x.globalAlpha=.34*fg*(1-u);x.setTransform(r/32,0,0,r*1.7/32,X,Y);x.drawImage(TTL.sp[u<.3?0:u<.65?1:2],-32,-32)}x.globalAlpha=1;x.setTransform(1,0,0,1,0,0);TTL.hold=1})}
/* 먼 천둥: 번개 뒤 한두 숨 */
function ttlThu(){const C=AU.c,A=TTL.a;if(!C||!A)return;const d=1.1+Math.random()*1.4;sN(90,38,2.6,.5,.7,'lowpass',.25,d,A.o);sN(160,60,1.2,.22,.8,'lowpass',.1,d+.15,A.o)}
/* ── 둘레 소리: 바람·장작불·비. 장면의 때에 맞춰 커지고 잦아듦(크기는 효과음 설정을 따름). 배경음악은 g_snd.js 의 musAt0 가 고름 ── */
function ttlAmb(off){const C=AU.c,A=TTL.a;if(off){if(A){TTL.a=null;const t=C.currentTime;A.o.gain.cancelScheduledValues(t);A.o.gain.setTargetAtTime(0,t,.35);A.s.forEach(s=>{try{s.stop(t+2)}catch{}});setTimeout(()=>{try{A.o.disconnect()}catch{}},2300)}return}
 if(A||!C||C.state!=='running'||!(TTL.g||SEL.on)||AU.vs<=0)return;const o=C.createGain();o.gain.value=0;o.gain.setTargetAtTime(1,C.currentTime,1.2);o.connect(AU.s);
 if(!TTL.nb){const r=C.sampleRate,n=r*7|0,b=C.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);let p=0;for(let i=0;i<n;i++){p=.985*p+.15*(Math.random()*2-1);d[i]=p*.55+(Math.random()*2-1)*.22}for(let i=0;i<r*.5;i++){const k=i/(r*.5);d[i]=d[i]*Math.sqrt(k)+d[n-(r*.5|0)+i]*Math.sqrt(1-k)}}TTL.nb=b}
 const mk=(ty,f,q)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=TTL.nb;s.loop=true;s.loopEnd=6.5;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(o);s.start(0,Math.random()*6);return{s,b,g}};
 const w=mk('bandpass',320,.7),w2=mk('bandpass',900,1.6),f=mk('lowpass',210,.5),r=mk('highpass',1500,.3),r2=mk('bandpass',520,.5);TTL.a={o,w,w2,f,r,r2,s:[w,w2,f,r,r2].map(x=>x.s),n:0}}
function ttlSnd(dt){const C=AU.c;if(!C)return;if(!TTL.a)return ttlAmb();const A=TTL.a,K=TTL.K,t=C.currentTime;if(!K||(A.q=(A.q||0)-dt)>0)return;A.q=.12;const gu=ttlNz(TTL.t*.11,21)*.7+ttlNz(TTL.t*.37,22)*.3,s=(p,v,k=.4)=>p.setTargetAtTime(v,t,k);s(A.w.g.gain,.10+.20*gu);s(A.w.b.frequency,230+300*gu);s(A.w2.g.gain,.05*gu*gu);s(A.w2.b.frequency,650+700*gu);s(A.f.g.gain,.30*K[10]);s(A.r.g.gain,.15*K[6]);s(A.r2.g.gain,.16*K[6]);
 /* 장작 튀는 소리 */const fg=K[10];if(TTL.ck){TTL.ck=0;sN(900,260,.06,.6,1,'bandpass',.001,0,A.o);sN(2600,900,.03,.5,1.2,'bandpass',.0008,.012,A.o)}for(let i=0;i<3;i++)if(Math.random()<.34*fg){const d=Math.random()*.12,b=Math.pow(Math.random(),3);sN(rf(1400,4200),rf(700,1500),rf(.008,.035),.10+.5*b,1.2,'bandpass',.0008,d,A.o);if(b>.6)sN(520,190,.07,.4*b,1,'lowpass',.002,d,A.o)}}
/* 첫 손길에 소리가 켜짐. 창을 가리면 자리를 비우고 돌아오면 이어서 그림 */
for(const e of['pointerup','click','keydown'])addEventListener(e,()=>{if(!$('title').hidden&&!PRO.on)audioOn()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(TTL.on)ttlOff()}else if(ttlWant()&&!TTL.on)ttlOn(TTL.dim)});
/* ── 이어서: 문이 열리고 그 사이로 미끄러져 들어가 불러오는 막으로 이어짐(1.35초) ──
   불러오기는 누르는 즉시 시작하고 기다리게 하지 않음. 불러오는 동안 화면 갱신이 막혀도 끊기지 않게,
   닫힌 문과 열린 문을 한 장씩 떠 두고 장면은 바로 비운 뒤 transform 과 opacity 만 움직임. 두드리면 건너뜀 */
function ttlSnap(S,c,dv){const k=S.k,w=k.width,h=k.height;TTL.dvo=dv;k.width=w*c|0;k.height=h*c|0;let o;try{ttlDraw(S);o=document.createElement('canvas');o.width=k.width;o.height=k.height;o.getContext('2d').drawImage(k,0,0)}finally{TTL.dvo=null;k.width=w;k.height=h}return o}
function ttlGo(){const S=TTL.g,el=$('title');if(!S||TTL.go||TTL.red||TTL.dim||el.hidden||document.hidden||!$q('#tbox>h1.lg')||!el.animate)return;
 const w=innerWidth,h=innerHeight,C=TTLC[S.cp],V=TTL.V,cm=TTL.cam,sx=x=>(x-cm[0]*.45-V[0])/V[2]*w,sy=y=>(y-cm[1]*.45-V[1])/V[3]*h,[gx,hw,ay,ah]=C.dr,cut=Math.min(2,Math.max(1,Math.sqrt((TOUCH?2.4e6:4.2e6)/(S.k.width*S.k.height)))),dv=(S.dv||[0,0]).slice(),A=ttlSnap(S,1,dv),B=ttlSnap(S,cut,[1.45,1.45]);
 const o=document.createElement('div'),z=document.createElement('div'),f=document.createElement('div'),an=[],E=(e,k,q)=>an.push(e.animate(k,Object.assign({fill:'both',easing:'linear'},q)));o.id='tgo';o.setAttribute('aria-hidden','true');z.className='z';f.className='f';z.append(B);
 /* 문짝 둘: 닫힌 그림에서 홍예 모양대로 오려 돌쩌귀를 축으로 안으로 돌림 */const L=sx(gx-hw),T=sy(ay-ah),W=sx(gx+hw)-L,H=sy(C.si)-T,r=A.width/w;if(Math.max(...dv)<.5)for(const s of[0,1]){const k=document.createElement('canvas'),x=k.getContext('2d');k.width=Math.max(1,W/2*r|0);k.height=Math.max(1,H*r|0);x.beginPath();x.moveTo(s?0:k.width,0);for(let i=0;i<=24;i++){const a=i/24*Math.PI/2,c=Math.pow(Math.sin(a),1/1.3),d=1-Math.pow(Math.cos(a),1/1.3);x.lineTo(s?c*k.width:(1-c)*k.width,d*ah/V[3]*h*r)}x.lineTo(s?k.width:0,k.height);x.lineTo(s?0:k.width,k.height);x.clip();x.drawImage(A,-(L+s*W/2)*r,-T*r);k.style.cssText=`left:${L+s*W/2}px;top:${T}px;width:${W/2}px;height:${H}px;transform-origin:${s?100:0}% 60%`;z.append(k);const p=`perspective(${W*3}px) `;E(k,[{transform:p+'rotateY(0deg)',opacity:1},{transform:p+`rotateY(${s?-70:70}deg)`,opacity:1,offset:.85},{transform:p+`rotateY(${s?-82:82}deg)`,opacity:0}],{duration:640,easing:'cubic-bezier(.45,0,.4,1)'})}
 /* 글자와 메뉴는 그 자리에서 스러짐 */const q=el.cloneNode(false),b=$('tbox').cloneNode(true);q.style.cssText='position:absolute;inset:0;z-index:0;background:none;pointer-events:none';{const e=document.createElement('div');e.className='g';q.append(e)}q.append(b);b.querySelectorAll('[data-t],[data-s],[data-ac]').forEach(e=>{delete e.dataset.t;delete e.dataset.s;delete e.dataset.ac});E(q,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.06)'}],{duration:300,easing:'ease-in'});
 const sc=clamp(Math.max(w/W,h/H)*1.1,4,10),cy=sy(C.si-hw*1.05);z.style.transformOrigin=`${sx(gx)}px ${cy}px`;E(z,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${w/2-sx(gx)}px,${h/2-cy}px) scale(${sc})`}],{duration:1300,easing:'cubic-bezier(.62,.02,.86,.5)'});
 E(f,[{opacity:0},{opacity:0,offset:.42},{opacity:1}],{duration:1060,easing:'ease-in'});E(o,[{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:1350});
 o.append(z,f,q);document.body.append(o);ttlOff();
 const sk=e=>{e.preventDefault();e.stopPropagation();ttlFin(110)};for(const n of['pointerdown','click'])o.addEventListener(n,sk);
 const g=TTL.go={o,an,t:setTimeout(()=>ttlFin(0),1400)};an[an.length-1].onfinish=()=>{if(TTL.go===g)ttlFin(0)};return 1}
/* 끝내기: 여러 번 불러도 됨 */
function ttlFin(ms){const g=TTL.go;if(!g)return;TTL.go=null;clearTimeout(g.t);const end=()=>{g.an.forEach(a=>{try{a.cancel()}catch{}});g.o.remove();g.o.querySelectorAll('canvas').forEach(k=>{k.width=k.height=1})};if(ms){const a=g.o.animate([{opacity:getComputedStyle(g.o).opacity},{opacity:0}],{duration:ms,fill:'forwards'});setTimeout(end,ms+20)}else end()}
{const s0=start;let on=0;start=async function(c,d,rs){if(on)return;on=1;let er=null;try{if(!rs)try{ttlGo()}catch(e){console.warn('문으로 들어가기',e);ttlFin(0)}const p=s0(c,d,rs);/* 문소리 */if(TTL.go&&AU.c&&AU.vs>0)try{sN(150,60,.5,.5,1.2,'lowpass',.03,0);for(const[a,b]of[[.06,320],[.19,250],[.33,360],[.47,210]])sN(b,b*.8,.2,.13,9,'bandpass',.03,a);sN(70,210,.9,.34,.6,'lowpass',.5,.35)}catch{}await p}catch(e){er=e;console.error('들어가기',e)}finally{on=0}
 if(er||!G.m){/* 불러오지 못했으면 막에 갇히지 않고 첫 화면으로 */ttlFin(0);veil(0);G.busy=0;G.on=0;G.m=null;G.c=null;$('hud').hidden=true;titleUI();say('들어가지 못했습니다. 잠시 뒤 다시 눌러 주세요',4)}/* 먼저 다 불러왔으면 더 기다리게 하지 않음 */else ttlFin(200)}}
