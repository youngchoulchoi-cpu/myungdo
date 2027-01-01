'use strict';
/* 첫 화면: 밤 → 비 → 새벽 → 낮 → 노을 → 밤이 이어지는 살아 있는 장면.
   바탕(ui/ttl_p.webp)과 가림·깊이·빛·달(ui/ttl_m.webp)은 tools/ttl_mk.js 로 ui/sc_title.webp 에서 뽑음. 하늘·구름·달·안개·비·젖은 길은 그 자리에서 그리고,
   화톳불은 작은 유체 계산(속도·온도·압력)으로 실제로 타오르게 함. WebGL2 가 없거나 실패하면 예전 정지 그림이 그대로 보임 */
const TTL={on:0,P:150,t:0,fix:null,fps:30,px:1,ms:0,el:null,g:null,im:null,ng:0};
const TTLV=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,TTLH=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;`;
/* ── 불: 온도(z)와 연기(w)를 속도(xy)가 실어 나름. 왼쪽 절반과 오른쪽 절반이 화로 하나씩 ── */
const TTLF={adv:`uniform sampler2D A,N;uniform float dt,t;const vec2 S=vec2(256.,160.);vec4 q(vec2 p){return texture(A,p/S);}
void main(){vec2 p=gl_FragCoord.xy,v=q(p).xy;vec4 c=q(p-dt*q(p-.5*dt*v).xy);
 float l=q(p-vec2(1.5,0)).y,r=q(p+vec2(1.5,0)).y,d=q(p-vec2(0,1.5)).x,u=q(p+vec2(0,1.5)).x,w=(r-l)-(u-d);
 float wl=abs(q(p-vec2(3,0)+vec2(0,0)).y-q(p-vec2(1.5,0)).y),wr=abs(q(p+vec2(3,0)).y-q(p+vec2(1.5,0)).y),wd=abs(q(p-vec2(0,3)).x-q(p-vec2(0,1.5)).x),wu=abs(q(p+vec2(0,3)).x-q(p+vec2(0,1.5)).x);vec2 g=vec2(wr-wl,wu-wd);g/=length(g)+.5;
 c.xy+=dt*vec2(g.y,-g.x)*w*8.;
 float T=c.z;vec2 n=texture(N,p/vec2(190.)+vec2(t*.05,-t*.42)).xy-.5,n2=texture(N,p/vec2(70.)+vec2(-t*.11,-t*1.1)).xy-.5;
 c.y+=dt*(T*430.+c.w*12.);c.xy+=dt*(T+.10)*(n*vec2(2100.,500.)+n2*vec2(900.,500.));c.xy*=1.-dt*1.1;
 c.z=max(0.,T-dt*(1.12+.5*T+1.3*max(0.,n2.x)));c.w=max(0.,c.w*(1.-dt*.9)+dt*.5*smoothstep(.02,.2,T)*(1.-smoothstep(.3,.6,T)));
 float xc=p.x<128.?64.:192.,k=p.x<128.?0.:.37,e=abs(p.x-xc);
 if(p.y<7.){float b=texture(N,vec2(p.x*.0011+k,t*.011+k)).x*.9+texture(N,vec2(p.x*.0026+k,t*.021)).y*.6,s=smoothstep(31.,20.,e)*smoothstep(.44,.80,b+.10*smoothstep(26.,0.,e));float m=(texture(N,vec2(t*.0075+k,.37)).x-.5)*30.,e2=p.x-xc-m;c.z=max(c.z,s*(.42+.95*exp(-e2*e2/270.)));c.xy=mix(c.xy,vec2(0.,30.+50.*b),s*.7);}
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
const TTLS=`uniform sampler2D P,M,N,F;uniform vec4 V;uniform vec2 R,cam,mo,su,j1,j2;uniform vec3 sT,sH,am,dy,fo,sg;uniform float t,rn,wt,cv,st,fg,ws,ma,f1,f2,ef;
const vec2 AS=vec2(1344.,1296.);
float ns(vec2 p){p=p*256.+.5;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f-.5)/256.,0.).x;}
float fb(vec2 p){return(ns(p)*.5+ns(p*2.03+.17)*.25+ns(p*4.11+.41)*.125+ns(p*8.3+.73)*.0625)/.9375;}
float fb2(vec2 p){return(ns(p)*.62+ns(p*2.3+.3)*.38);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float mat(vec2 p){return p.y<0.?0.:texture(M,clamp(p,vec2(.5),vec2(1343.5,767.5))/AS).x;}
float dep(vec2 p){return texture(M,(vec2(0.,768.)+clamp(p*.5,vec2(1.),vec2(671.,383.)))/AS).x;}
float ill(vec2 p){return texture(M,(vec2(672.,768.)+clamp(p*.5,vec2(1.),vec2(671.,383.)))/AS).x/1.3;}
vec3 li(vec3 c){return pow(c,vec3(2.2));}
vec3 pl(vec2 p){vec2 q=p/vec2(1344.,768.);vec3 c=texture(P,q).rgb;return li(c);}
const vec2 L1=vec2(403.,572.),L2=vec2(891.,572.);
float cl(vec2 p){vec2 q=p*vec2(.0000078,.0000165);q.x-=t*.000105;q+=.0016*vec2(fb2(q*3.+t*.00005),fb2(q*3.+.5));return fb(q*2.2);}
/* 하늘·구름·달·해 */
vec3 sky(vec2 p){float h=clamp((p.y-min(V.y,0.))/(400.-min(V.y,0.)),0.,1.);vec3 c=mix(sT,sH,pow(h,1.5));float sd=length((p-su)*vec2(1.,1.25)),md=length(p-mo);
 c+=sg*(exp(-sd/70.)*1.1+exp(-sd/260.)*.55+.18*exp(-abs(p.y-400.)/90.));
 if(st>.01){vec2 g=p/11.,i=floor(g);float r=h1(i);vec2 f=fract(g)-.5-(vec2(h1(i+7.1),h1(i+3.7))-.5)*.7;c+=st*step(.945,r)*smoothstep(.12,.0,length(f))*(.12+1.1*pow(h1(i+1.3),4.))*(.7+.3*sin(t*(1.+3.*r)+r*90.))*vec3(.75,.85,1.)*.55*(1.-smoothstep(.75,1.,h));}
 float d=smoothstep(.66-cv*.34,.98-cv*.26,cl(p));vec2 L=ma>.05&&sg.x<.3?mo:su,dr=normalize(L-p+.001)*26.;float d2=smoothstep(.66-cv*.34,.98-cv*.26,cl(p+dr));
 vec3 ml=vec3(0.);if(ma>.01){vec2 q=(p-mo);if(md<70.){float b=texture(M,(vec2(72.,1224.)+q)/AS).x;b=pow(b,3.4)*(.86+.28*ns(q*.0016));ml=vec3(1.,.97,.9)*b*1.9*smoothstep(65.5,63.,md);}c=mix(c,ml,smoothstep(65.5,63.,md)*ma);c+=ma*vec3(.55,.68,.85)*(exp(-max(0.,md-63.)/34.)*.13+exp(-md/190.)*.075)*step(63.,md+2.);}
 float ld=length(p-L),li_=clamp(.55+(d-d2)*1.9,0.,1.6),gl=exp(-ld/210.);vec3 cc=mix(sH,sT,.35)*(.75+.35*li_)+ma*vec3(.5,.62,.78)*gl*li_*.34+sg*(gl*1.3+.3)*li_+dy*.22*li_;cc*=1.-.45*d*cv;
 return mix(c,cc,d*(.9-.25*gl*(1.-cv)));}
vec3 hot(float T){T=max(T,0.);return vec3(3.3,.62,.045)*pow(T,1.3)+vec3(1.3,1.75,.42)*pow(max(0.,T-.34),1.4)*2.;}
vec2 flm(vec2 p){vec4 c=vec4(0.);if(p.y<612.&&p.y>454.){if(abs(p.x-403.)<62.)c=texture(F,vec2(64.+(p.x-403.)*1.06,(609.-p.y)*1.06)/vec2(256.,160.));else if(abs(p.x-891.)<62.)c=texture(F,vec2(192.+(p.x-891.)*1.06,(609.-p.y)*1.06)/vec2(256.,160.));}return c.zw;}
float str(vec2 p,float s,float v){p.x+=p.y*.085;vec2 g=vec2(p.x/s,p.y/(s*17.)-t*v);float c=floor(g.x),r=h1(vec2(c,s));g.y+=r*17.;float k=h1(vec2(c,floor(g.y)));vec2 f=fract(g);return step(.72,k)*smoothstep(.16,0.,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.62,f.y)*(.4+.6*r);}
void main(){vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y),p0=V.xy+uv*V.zw,p=p0;for(int i=0;i<2;i++)p=p0+cam*(dep(p)-.35);float D=dep(p);
 /* 바람: 가지 끝일수록 크게 */float gu=fb2(vec2(t*.00042,p.y*.00002)),pine=p.y<402.?smoothstep(.6,.85,D):0.,k=p.x<672.?clamp((p.x-20.)/360.,0.,1.):clamp((1330.-p.x)/340.,0.,1.);
 vec2 sw=pine*k*((gu-.35)*vec2(17.,-7.)+(vec2(ns(p*.00007+vec2(t*.0011,0.)),ns(p*.00007+vec2(.5,t*.0013)))-.5)*vec2(11.,8.)+(vec2(ns(p*.0006+t*.004),ns(p*.0006+.3-t*.0045))-.5)*3.6);
 if(p.y<402.&&D<.3)sw+=smoothstep(400.,250.,p.y)*(ns(p*.00006+vec2(t*.0009,.2))-.5)*vec2(7.,2.);
 /* 불 위의 아지랑이 */float hz=(exp(-pow((p.x-403.)/34.,2.))+exp(-pow((p.x-891.)/34.,2.)))*smoothstep(600.,560.,p.y)*smoothstep(400.,520.,p.y);sw+=hz*(vec2(ns(p*.0009+vec2(0.,t*.011)),ns(p*.0009+vec2(.4,t*.012)))-.5)*3.;
 vec2 q=p+sw;float a=mat(q);/* 하늘을 늘렸을 때: 그림 위쪽에서 잘린 솔가지를 솔잎 뭉치처럼 들쭉날쭉하게 끝맺음 */if(V.y<-20.&&q.y<190.)a*=smoothstep(0.,1.,(q.y-15.-120.*ns(vec2(q.x*.00011,.37)))/24.+(ns(q*.0012)-.5)*3.2);vec3 c=vec3(0.),sk=vec3(0.);
 vec2 g1=p-L1,g2=p-L2;float gf=f1*exp(-length(g1)/120.)+f2*exp(-length(g2)/120.);
 if(a<.995){sk=sky(p0-cam*.35);float m=smoothstep(215.,395.,p.y)*(.25+.75*fb(p*vec2(.000016,.00003)-vec2(t*.00009,0.)));sk=mix(sk,fo,m*.8);}
 if(a>.005){c=pl(q);/* 선명하게 */vec2 e=vec2(.9,0.);vec3 bl=(pl(q+e)+pl(q-e)+pl(q+e.yx)+pl(q-e.yx))*.25;vec3 c0=c;c=max(c*.6,c+clamp((c-bl)*.75,-bl*.3,bl*.3));
  float lu=dot(c,vec3(.3,.59,.11)),fw=smoothstep(.12,.62,(c.r-c.b)/(c.r+.002))*smoothstep(150.,330.,q.y),I=li(vec3(ill(q))).x;
  /* 흔들리는 불빛: 광원이 움직인 만큼 벽의 밝기가 바뀜 */float s1=1./(1.+dot(g1,g1)/9000.),s2=1./(1.+dot(g2,g2)/9000.),w1=s1/(s1+s2),r1=(1.+dot(g1,g1)/26000.)/(1.+dot(g1-j1,g1-j1)/26000.),r2=(1.+dot(g2,g2)/26000.)/(1.+dot(g2-j2,g2-j2)/26000.),fl=mix(f2*r2,f1*r1,w1);
  vec3 A=mix(c0,c,.35)*mix(vec3(1.),vec3(.68,1.14,1.42),fw)*.46/(I*.78+.045);A=min(A,vec3(.75));/* 낮의 나무: 분홍기를 빼고 밤색으로 */{float w=smoothstep(.02,.18,(A.r-A.g)/(A.r+.01));A.b=mix(A.b,min(A.b,A.g*.86),w);}
  float top=smoothstep(430.,200.,q.y)*.5+.5;float wd=1.-wt*.3*step(.3,D);
  vec3 n=c*((1.-fw)*am+fw*fl*fg*vec3(1.,.97,.93))+A*(dy*(.55+.45*top)+am*.006);
  n+=sg*A*.16*smoothstep(.02,.16,lu/(I+.02)*.2);c=n*wd;
  if(q.y<402.&&(D<.5||q.x<190.||q.x>1160.)&&D<.8)c=mix(c,fo,max(smoothstep(.45,.2,D),step(300.,q.y)*smoothstep(-.04,.05,(c0.b-c0.r)/(c0.b+c0.r+.002)))*smoothstep(240.,395.,q.y)*(.15+.6*fb(p*vec2(.000022,.00004)+vec2(t*.00012,.3)))*.75);
  /* 비에 젖은 지붕과 담: 결이 밝은 곳이 반들거림 */float gr=dot(c0-bl,vec3(.58));if(wt>.01&&q.y>200.&&D>.35)c+=wt*(sT*.5+ma*vec3(.05,.065,.08)+dy*.1+gf*vec3(.10,.045,.012))*smoothstep(.0,.06,gr)*1.4;
  /* 길 바닥: 고인 물에 문과 불이 비침 */if(q.y>646.&&D>.45){float y=q.y-646.,pw=smoothstep(0.,26.,min(q.x-(470.-y*1.33),(824.+y*1.95)-q.x)),box=1.-max(smoothstep(52.,42.,abs(q.x-403.)),smoothstep(52.,42.,abs(q.x-891.)))*smoothstep(700.,686.,q.y),pole=1.-max(smoothstep(150.,135.,q.x),smoothstep(1195.,1212.,q.x))*smoothstep(706.,690.,q.y);
   vec2 pp=vec2((q.x-650.)/(1.+y*.012),y*(3.2-y*.011));float pd=smoothstep(.50,.66,fb2(pp*.000085+.21)+(wt-.6)*.32),wa=(pw*(.30+.70*pd)+(1.-pw)*pd*.8)*box*pole*smoothstep(0.,14.,y)*clamp(wt*1.25,0.,1.);
   if(wa>.01){vec2 rp=(vec2(ns(pp*.00032+vec2(0.,t*.0021)),ns(pp*.00032+vec2(t*.0019,.4)))-.5)*(3.+5.*(1.-pd));
    if(rn>.01)for(int i=0;i<2;i++){vec2 gg=pp/(26.+float(i)*13.)+float(i)*3.3,id=floor(gg),ff=fract(gg)-.5;float ph=h1(id+float(i)),tt=t*1.15+ph*7.,cy=floor(tt),fr=tt-cy;vec2 ce=(vec2(h1(id+cy),h1(id-cy))-.5)*.5;float rr=length(ff-ce),wv=sin((rr-fr*.46)*62.)*smoothstep(.07,0.,abs(rr-fr*.44))*(1.-fr);rp+=normalize(ff-ce+.001)*wv*9.*rn;}
    vec2 rq=vec2(q.x+rp.x+(pl(q).r-.05)*(1.-pd)*26.,646.-y*1.15-rp.y*1.5);vec3 rc=pl(rq);float rw=smoothstep(.12,.62,(rc.r-rc.b)/(rc.r+.002));rc=rc*((1.-rw)*am+rw*fl*fg)+rc*dy*1.6+sH*.25*smoothstep(560.,520.,rq.y);
    float x1=(q.x+rp.x*2.-403.)/(15.+y*.34),x2=(q.x+rp.x*2.-891.)/(15.+y*.34);rc+=vec3(1.9,.72,.17)*fg*(f1*exp(-x1*x1)+f2*exp(-x2*x2))*smoothstep(22.,60.,y)*(.30+.5*pd);rc+=ma*vec3(.5,.6,.72)*.16*exp(-pow((q.x+rp.x*3.-mo.x)/(40.+y*.4),2.));
    c=mix(c*(1.-.25*wa),rc,wa*(.34+.34*(1.-y/122.)));}}
 }
 c=mix(sk,c,a);
 /* 도깨비불 */if(ws>.01)for(int i=0;i<5;i++){float f=float(i);vec2 w=vec2(i==0?239.:i==1?1137.:i==2?1056.:i==3?300.:1010.,i==0?352.:i==1?330.:i==2?362.:i==3?372.:300.)+vec2(sin(t*(.13+.03*f)+f*2.1)*(26.+6.*f),sin(t*(.21+.02*f)+f*4.)*11.)+cam*-.2,d=p-w;d.x+=sin(d.y*.16+t*3.+f)*2.2*smoothstep(4.,-16.,d.y);float s=.55+.28*fract(f*.37+.4),r=length(d*vec2(1.,d.y<0.?.52:1.1))/s,pu=.75+.25*sin(t*1.7+f*2.4);c+=ws*pu*(vec3(.03,.16,1.)*exp(-r*r/42.)*1.5+vec3(.45,.75,1.)*exp(-r*r/9.)*1.1+vec3(.02,.07,.34)*exp(-r/24.)*.42)*(D>.6&&p.y<402.?1.-a*.85:1.)*smoothstep(404.,392.,p.y);}
 /* 땅에 깔린 안개 */{float m=smoothstep(520.,640.,p.y)*smoothstep(790.,660.,p.y)*(.30+.8*ef)*smoothstep(.36,.8,fb(vec2(p.x*.0000135-t*.000125,p.y*.00005+t*.00001))+.06)*mix(1.,.4,smoothstep(.56,.8,D));c=mix(c,fo*1.05+gf*vec3(.34,.14,.035)*fg,clamp(m,0.,.7));}
 /* 불꽃과 연기 */vec2 ff=flm(p0+cam*.31);if(ff.x+ff.y>.002){float s=clamp(ff.y*.5,0.,.35);c=mix(c,(fo*.8+vec3(.10,.05,.02)*fg),s);vec3 h=hot(ff.x)*fg;c=c*(1.-clamp(ff.x*1.3,0.,.85)*min(1.,fg))+h;}
 c+=fg*vec3(1.,.40,.09)*(f1*exp(-length(g1*vec2(1.,.85))/38.)+f2*exp(-length(g2*vec2(1.,.85))/38.))*.17;
 if(rn>.01){vec2 rp=p0-cam*.4;float s=str(rp,2.6,11.)*.35+str(rp*.9+31.,4.4,9.5)*.5+str(rp*.8+77.,8.,7.5)*.55;c+=rn*s*(fo*.9+vec3(.03,.04,.05)+gf*vec3(.5,.22,.06)*fg);}
 /* 눈으로 보듯 다듬기 */c=mix(c,c*c*(3.-2.*min(c,1.)),0.);c=1.-exp(-c*1.12);c=mix(c,pow(c,vec3(.92)),.5);c=pow(c,vec3(1./2.2));vec2 vg=uv-.5;c*=1.-dot(vg,vg)*.42;c+=(h1(gl_FragCoord.xy+fract(t)*71.)-.5)*.018;o=vec4(c,1.);}`;
/* 불티: 점으로 */
const TTLE=[`#version 300 es
in float i;uniform vec4 V;uniform vec2 R,cam;uniform float t,fg;out float h;float r(float n){return fract(sin(n*91.37)*4375.5);}
void main(){float s=i<40.?0.:1.,L=1.4+r(i)*2.2,a=t/L+r(i+9.),n=floor(a),f=a-n,k=r(i+n*3.1),b=r(i*1.7+n);vec2 p=vec2(s<.5?403.:891.,600.-f*L*(52.+46.*b)+f*f*30.);p.x+=(k-.5)*34.+(k-.35)*f*80.+sin(f*9.+k*40.)*7.*f+(b-.5)*70.*f*f;p-=cam*.31;vec2 q=(p-V.xy)/V.zw;h=step(.45,r(i+n*7.7))*(1.-f)*(.6+.4*sin(f*40.+k*9.))*fg;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);gl_PointSize=max(1.5,(1.2+1.8*b)*R.y/V.w*1.5);}`,`#version 300 es
precision highp float;in float h;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vec3(1.,.52,.16)*h*smoothstep(1.,.0,d),0.);}`];
/* ── 하루: [때, 하늘 위, 하늘 아래, 밤빛 배수, 낮빛, 안개, 햇무리, 비, 젖음, 구름, 별, 불, 도깨비불, 땅안개] 색은 빛의 세기 그대로 ── */
const TTLK=[
[0,   [.0115,.0215,.040],[.030,.046,.068],[1,1,1],          [0,0,0],          [.026,.040,.058],[0,0,0],         0, .18,.30,1,  1,  1,  .35],
[.13, [.0100,.0185,.035],[.024,.037,.056],[.9,.94,1],       [0,0,0],          [.022,.034,.050],[0,0,0],         0, .12,.62,.5, 1,  1,  .5],
[.20, [.0085,.0130,.021],[.017,.025,.036],[.72,.8,.92],     [0,0,0],          [.021,.030,.041],[0,0,0],         .9,.6, 1,  0,  .96,.5, .5],
[.31, [.0085,.0130,.021],[.019,.028,.040],[.72,.8,.92],     [.001,.002,.003], [.023,.033,.045],[0,0,0],         1, 1,  1,  0,  .94,.5, .6],
[.38, [.0150,.0260,.052],[.045,.066,.100],[.9,1,1.15],      [.008,.013,.022], [.050,.070,.100],[0,0,0],         0, 1,  .66,.2, .95,.6, 1],
[.45, [.0420,.0720,.150],[.300,.210,.200],[1,1,1.1],        [.060,.070,.105], [.160,.150,.180],[.30,.11,.045],  0, .95,.45,.03,.85,.15,1],
[.51, [.1000,.1750,.330],[.720,.440,.270],[1,1,1],          [.300,.235,.190], [.440,.330,.270],[.80,.38,.14],   0, .85,.42,0,  .5, 0,  .8],
[.59, [.1700,.3000,.520],[.560,.610,.650],[1,1,1],          [.560,.540,.500], [.500,.520,.540],[.34,.24,.13],   0, .6, .46,0,  .3, 0,  .45],
[.67, [.1600,.2700,.460],[.600,.530,.440],[1,1,1],          [.530,.450,.340], [.480,.420,.350],[.36,.22,.10],   0, .4, .45,0,  .34,0,  .3],
[.75, [.0800,.1150,.220],[.720,.300,.110],[1,1,1],          [.280,.170,.110], [.330,.190,.120],[.90,.30,.07],   0, .28,.50,0,  .62,0,  .35],
[.81, [.0330,.0430,.100],[.290,.110,.085],[1,1,1.05],       [.065,.045,.055], [.120,.075,.080],[.42,.11,.04],   0, .25,.42,.2, .92,.3, .4],
[.88, [.0155,.0270,.056],[.055,.062,.092],[1,1,1.05],       [.006,.008,.014], [.040,.052,.075],[.02,.005,.003], 0, .2, .3, .8, 1,  .8, .4]];
const ttlKey=ph=>{let i=TTLK.length-1;while(TTLK[i][0]>ph)i--;const a=TTLK[i],b=TTLK[(i+1)%TTLK.length],e=(b[0]||1);let f=(ph-a[0])/(e-a[0]);f=f*f*(3-2*f);const m=(x,y)=>x+(y-x)*f;return a.slice(1).map((v,j)=>Array.isArray(v)?v.map((x,n)=>m(x,b[j+1][n])):m(v,b[j+1]))};
/* 달과 해가 가는 길: 하늘 너비·높이 눈금(0~1344, 0~400)으로 [때, x, y] */
const ttlWay=(L,ph)=>{let i=0;while(i<L.length-2&&L[i+1][0]<ph)i++;const[a,x,y]=L[i],[b,u,v]=L[i+1],f=(ph-a)/(b-a);return[x+(u-x)*f,y+(v-y)*f]};
const ttlNz=(t,s)=>{const i=Math.floor(t),f=t-i,q=f*f*(3-2*f),h=n=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};return h(i)+(h(i+1)-h(i))*q};
const ttlImg=()=>TTL.im||(TTL.im=Promise.all(['ui/ttl_p.webp','ui/ttl_m.webp'].map(async u=>{const i=new Image();i.src=u;await i.decode();return i})).catch(e=>{TTL.im=null;throw e}));
const ttlWant=()=>!$('title').hidden&&!G.c&&!PRO.on&&!document.hidden;
/* 켜기: 이미 켜져 있으면 어둡기만 바꿈. dim 은 새 인물 화면 */
async function ttlOn(dim){TTL.dim=dim?1:0;if(TTL.el)TTL.el.className=dim?'dim':'';ttlAmb();clearTimeout(TTL.rt);/* 이야기 영상이 닫히는 동안이면 조금 뒤에 다시 */if(PRO.on&&!$('title').hidden&&!G.c)TTL.rt=setTimeout(()=>ttlOn(TTL.dim),300);if(TTL.on||TTL.ng>2||!ttlWant())return;TTL.on=1;const id=TTL.id=(TTL.id||0)+1;try{const im=await ttlImg();if(id!==TTL.id||!TTL.on)return;if(!ttlWant()){TTL.on=0;return}ttlGl(im)}catch(e){console.warn('첫 화면 장면',e);TTL.ng++;ttlOff()}}
function ttlOff(){TTL.on=0;TTL.id=(TTL.id||0)+1;cancelAnimationFrame(TTL.raf);const s=TTL.g;TTL.g=null;if(s){const x=s.g.getExtension('WEBGL_lose_context');try{s.tx.forEach(q=>s.g.deleteTexture(q));s.fb.forEach(q=>s.g.deleteFramebuffer(q));s.pr.forEach(q=>s.g.deleteProgram(q));x&&x.loseContext()}catch{}s.k.width=s.k.height=1}if(TTL.el){TTL.el.remove();TTL.el=null}ttlAmb(1)}
function ttlGl(im){const el=document.createElement('div');el.id='tlive';el.setAttribute('aria-hidden','true');el.className=TTL.dim?'dim':'';const k=document.createElement('canvas');el.append(k);const g=k.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false});if(!g)throw new Error('WebGL2 없음');const S={k,g,tx:[],fb:[],pr:[],u:{}};TTL.g=S;TTL.el=el;k.addEventListener('webglcontextlost',()=>{if(TTL.g===S){TTL.ng++;ttlOff()}});
 const hf=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');
 const pg=(n,vs,fs)=>{const p=g.createProgram();for(const[y,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(y);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(n+': '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,n==='e'?'i':'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(n+': '+g.getProgramInfoLog(p));S.pr.push(p);S[n]=p;const U=S.u[n]={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=g.getActiveUniform(p,i).name;U[a]=g.getUniformLocation(p,a)}};
 for(const n in TTLF)pg(n,TTLV,TTLH+TTLF[n]);pg('m',TTLV,TTLH+TTLS);pg('e',TTLE[0],TTLE[1]);
 const tx=(w,h,d,fi,rp,f=[g.RGBA,g.RGBA,g.UNSIGNED_BYTE])=>{const q=g.createTexture();g.bindTexture(g.TEXTURE_2D,q);if(d&&d.decode)g.texImage2D(g.TEXTURE_2D,0,f[0],f[1],f[2],d);else g.texImage2D(g.TEXTURE_2D,0,f[0],w,h,0,f[1],f[2],d);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fi);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,fi);for(const a of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,rp?g.REPEAT:g.CLAMP_TO_EDGE);S.tx.push(q);return q};
 S.P=tx(0,0,im[0],g.LINEAR);S.M=tx(0,0,im[1],g.LINEAR);{const d=new Uint8Array(262144);let s=20261;for(let i=0;i<d.length;i++){s=s*1664525+1013904223>>>0;d[i]=s>>>24}S.N=tx(256,256,d,g.LINEAR,1)}
 const F=[g.RGBA16F,g.RGBA,g.HALF_FLOAT];S.s=[0,1,2,3].map(i=>{const q=tx(256,160,null,g.LINEAR,0,F),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,q,0);if(hf&&g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}else throw new Error('반정밀 그림판 없음');S.fb.push(f);return{q,f}});
 const v=(d,n)=>{const a=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,n,g.FLOAT,false,0,0);return a};S.q=v([-1,-1,3,-1,-1,3],2);S.e_=v(Array.from({length:80},(_,i)=>i),1);
 $('title').prepend(el);TTL.px=1;TTL.sz='';TTL.ft=0;TTL.sl=0;/* 불이 이미 타오르는 상태로 시작 */for(let i=0;i<70;i++)ttlSim(S,TTL.t-2.4+i/30,1/30);const red=matchMedia('(prefers-reduced-motion: reduce)').matches;TTL.red=red;let l=0;const lp=n=>{if(TTL.g!==S)return;if(!ttlWant())return ttlOff();TTL.raf=requestAnimationFrame(lp);if(red&&l&&TTL.sz===innerWidth+'x'+innerHeight)return;const d=n-l;if(d<1000/TTL.fps-4)return;l=n;const dt=Math.min(.05,d/1000);if(!red)TTL.t=(TTL.t+dt)%(TTL.P*40);const a=performance.now();ttlSim(S,TTL.t,Math.max(.016,dt));ttlDraw(S);TTL.ms+=(performance.now()-a-TTL.ms)*.1;ttlSnd(dt);/* 느린 기기는 칸 수를 줄임 */if(!red&&d<400){TTL.ft+=(d-TTL.ft)*.06;if(++TTL.sl>45){if(TTL.ft>46&&TTL.px>.45){TTL.px*=.82;TTL.sz=''}TTL.sl=0}}};TTL.raf=requestAnimationFrame(lp)}
function ttlUse(S,n,f,w,h,T){const g=S.g;g.useProgram(S[n]);g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);let i=0;for(const k in T){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,T[k]);g.uniform1i(S.u[n][k],i++)}return S.u[n]}
function ttlSim(S,t,dt){const g=S.g,s=S.s;g.disable(g.BLEND);g.bindVertexArray(S.q);const go=()=>g.drawArrays(g.TRIANGLES,0,3);const u=ttlUse(S,'adv',s[1].f,256,160,{A:s[0].q,N:S.N});g.uniform1f(u.dt,dt);g.uniform1f(u.t,t%600);go();ttlUse(S,'div',s[2].f,256,160,{A:s[1].q});go();for(let i=0;i<14;i++){ttlUse(S,'jac',s[3].f,256,160,{A:s[2].q});go();const q=s[2];s[2]=s[3];s[3]=q}ttlUse(S,'prj',s[0].f,256,160,{A:s[1].q,B:s[2].q});go()}
/* 보이는 자리: 너비가 넓으면 그림 전체, 세로로 길면 문을 가운데 두고 하늘을 위로 늘림 */
function ttlView(w,h){const r=w/h,z=.955;let W=1344*z,H=W/r;if(H<768*z){const y=(768-H)*.52;return[(1344-W)/2,y,W,H]}/* 세로 화면에서는 글자와 단추 아래에 지붕이 오게 하늘을 넓힘 */H=Math.max(768*z,600/r,r<1?1180+150*clamp((r-.76)/.07,0,1):0);W=H*r;/* 어중간한 너비에서는 글자에 가리지 않게 문을 오른쪽으로 비킴 */const x=clamp(672-W/2-(r>1?clamp((W-700)*.6,0,170):0),12,Math.max(12,1332-W));return[x,762-H,W,H]}
function ttlDraw(S){const g=S.g,k=S.k,w=innerWidth,h=innerHeight,z=w+'x'+h;if(TTL.sz!==z){TTL.sz=z;const c=Math.min(Math.min(2,devicePixelRatio||1),Math.sqrt((TOUCH?6.5e5:17e5)/(w*h)))*TTL.px;k.width=Math.max(2,w*c|0);k.height=Math.max(2,h*c|0)}
 const t=TTL.fix===null?TTL.t:TTL.fix*TTL.P,ph=t/TTL.P%1,K=TTL.K=ttlKey(ph),V=ttlView(w,h),hy=Math.min(0,V[1]),sx=x=>V[0]+V[2]*x/1344,sy=y=>V[1]+(400-V[1])*(y-V[1]*0)/400;
 const mp=ttlWay([[.80,1215,470],[1,942,134],[1.25,600,-250]],ph<.5?ph+1:ph),sp=ttlWay([[.38,250,520],[.51,330,350],[.62,520,-160],[.66,900,-160],[.75,1090,330],[.85,1180,560]],ph);
 const mv=ph>.5?clamp((ph-.80)/.07,0,1):clamp((.2-ph)/.06,0,1),n=TTL.red?0:1,tt=t*2.6,f1=.90+.34*(ttlNz(tt,1)*.6+ttlNz(tt*2.7,2)*.4-.2),f2=.90+.34*(ttlNz(tt*1.07,3)*.6+ttlNz(tt*2.9,4)*.4-.2);
 const u=ttlUse(S,'m',null,k.width,k.height,{P:S.P,M:S.M,N:S.N,F:S.s[0].q}),cm=[n*(Math.sin(t*TAU/37.5)*11+Math.sin(t*TAU/15)*2.2),n*(Math.sin(t*TAU/30+1)*4.5-3.8)];g.bindVertexArray(S.q);
 const br=1+n*.006*Math.sin(t*TAU/18.75),v=[V[0]+V[2]*(1-1/br)/2,V[1]+V[3]*(1-1/br)/2,V[2]/br,V[3]/br];
 g.uniform4fv(u.V,v);g.uniform2f(u.R,k.width,k.height);g.uniform2fv(u.cam,cm);g.uniform2f(u.mo,V[0]+V[2]*(mp[0]-30)/1284,sy(mp[1]));g.uniform2f(u.su,sx(sp[0]),sy(sp[1]));const jt=(a,s)=>[(ttlNz(tt*1.3,a)-.5)*30,(ttlNz(tt*1.6,a+9)-.5)*34];g.uniform2fv(u.j1,jt(11));g.uniform2fv(u.j2,jt(15));
 [u.sT,u.sH,u.am,u.dy,u.fo,u.sg].forEach((q,i)=>g.uniform3fv(q,K[i]));[u.rn,u.wt,u.cv,u.st,u.fg,u.ws,u.ef].forEach((q,i)=>g.uniform1f(q,K[6+i]));g.uniform1f(u.ma,mv);g.uniform1f(u.t,t);g.uniform1f(u.f1,f1);g.uniform1f(u.f2,f2);g.disable(g.BLEND);g.drawArrays(g.TRIANGLES,0,3);
 const e=ttlUse(S,'e',null,k.width,k.height,{});g.bindVertexArray(S.e_);g.uniform4fv(e.V,v);g.uniform2f(e.R,k.width,k.height);g.uniform2fv(e.cam,cm);g.uniform1f(e.t,t);g.uniform1f(e.fg,K[10]);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,80);g.disable(g.BLEND)}
/* ── 둘레 소리: 바람·장작불·비. 장면의 때에 맞춰 커지고 잦아듦(크기는 효과음 설정을 따름). 배경음악은 g_snd.js 의 musAt0 가 고름 ── */
function ttlAmb(off){const C=AU.c,A=TTL.a;if(off){if(A){TTL.a=null;const t=C.currentTime;A.o.gain.cancelScheduledValues(t);A.o.gain.setTargetAtTime(0,t,.35);A.s.forEach(s=>{try{s.stop(t+2)}catch{}});setTimeout(()=>{try{A.o.disconnect()}catch{}},2300)}return}
 if(A||!C||C.state!=='running'||!(TTL.g||SEL.on)||AU.vs<=0)return;const o=C.createGain();o.gain.value=0;o.gain.setTargetAtTime(1,C.currentTime,1.2);o.connect(AU.s);
 if(!TTL.nb){const r=C.sampleRate,n=r*7|0,b=C.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);let p=0;for(let i=0;i<n;i++){p=.985*p+.15*(Math.random()*2-1);d[i]=p*.55+(Math.random()*2-1)*.22}for(let i=0;i<r*.5;i++){const k=i/(r*.5);d[i]=d[i]*Math.sqrt(k)+d[n-(r*.5|0)+i]*Math.sqrt(1-k)}}TTL.nb=b}
 const mk=(ty,f,q)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=TTL.nb;s.loop=true;s.loopEnd=6.5;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(o);s.start(0,Math.random()*6);return{s,b,g}};
 const w=mk('bandpass',320,.7),w2=mk('bandpass',900,1.6),f=mk('lowpass',210,.5),r=mk('highpass',1500,.3),r2=mk('bandpass',520,.5);TTL.a={o,w,w2,f,r,r2,s:[w,w2,f,r,r2].map(x=>x.s),n:0}}
function ttlSnd(dt){const C=AU.c;if(!C)return;if(!TTL.a)return ttlAmb();const A=TTL.a,K=TTL.K,t=C.currentTime;if(!K||(A.q=(A.q||0)-dt)>0)return;A.q=.12;const gu=ttlNz(TTL.t*.11,21)*.7+ttlNz(TTL.t*.37,22)*.3,s=(p,v,k=.4)=>p.setTargetAtTime(v,t,k);s(A.w.g.gain,.10+.20*gu);s(A.w.b.frequency,230+300*gu);s(A.w2.g.gain,.05*gu*gu);s(A.w2.b.frequency,650+700*gu);s(A.f.g.gain,.30*K[10]);s(A.r.g.gain,.15*K[6]);s(A.r2.g.gain,.16*K[6]);
 /* 장작 튀는 소리 */const fg=K[10];for(let i=0;i<3;i++)if(Math.random()<.34*fg){const d=Math.random()*.12,b=Math.pow(Math.random(),3);sN(rf(1400,4200),rf(700,1500),rf(.008,.035),.10+.5*b,1.2,'bandpass',.0008,d,A.o);if(b>.6)sN(520,190,.07,.4*b,1,'lowpass',.002,d,A.o)}}
/* 첫 손길에 소리가 켜짐. 창을 가리면 자리를 비우고 돌아오면 이어서 그림 */
for(const e of['pointerup','click','keydown'])addEventListener(e,()=>{if(!$('title').hidden&&!PRO.on)audioOn()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(TTL.on)ttlOff()}else if(ttlWant()&&!TTL.on)ttlOn(TTL.dim)});