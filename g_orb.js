'use strict';
/* 생명·기력 물: 유리 안에 든 물을 작은 GL 화면 하나로 그려 두 칸에 나눠 옮김.
   걷기·멈추기·맞기·마시기에 따라 수면이 기울고 출렁이며, 둘레에서 되튄 물결이 가라앉음. 휴대전화는 누운 대롱 모양.
   GL 을 못 쓰면 원래의 색 채움(.orb i)이 그대로 보임 */
const LQ={ok:0,t:0,ac:0,px:0,pz:0,vx:0,vz:0};
const lqNew=(id,a,b,c)=>({id,a,b,c,k:1,kv:0,tk:1,tl:0,tv:0,w:.15,ph:Math.random()*9,cv:null,cx:null,W:0,H:0});
const LQV='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}',
LQF=`precision highp float;varying vec2 v;uniform float t,k,tl,w,ph,bar,as,lo;uniform vec3 ca,cb,cc;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
/* 수면 높이: 천천히 도는 큰 물결 + 출렁일 때 커지는 잔물결 */
float wv(vec2 q){float a=.012+w*.060,b=.005+w*.024;return tl*q.x+a*sin(q.x*2.6+t*2.3+ph)*cos(q.y*1.5-t*1.4)+b*sin(q.x*5.7-t*4.1+q.y*1.6)+b*.6*sin(q.y*3.7+t*3.6-q.x*2.6)+(.002+w*.006)*sin(q.x*11.+t*6.3+q.y*4.);}
/* 가까이서 본 수면의 잔결(높이는 안 바꾸고 빛만 흔듦) */vec2 rp(vec2 g){float e=.04;vec2 u=g*vec2(2.6,1.1)+vec2(t*.5,-t*.35);float o=fb(u);return vec2(fb(u+vec2(e*3.2,0.))-o,fb(u+vec2(0.,e*3.2))-o)/e*(.07+w*.12);}
vec3 env(vec3 r){/* 되비치는 둘레: 위 창빛과 아래 불빛 */float s=smoothstep(.55,.95,dot(r,normalize(vec3(-.45,.75,.5))));float d=smoothstep(.75,1.,dot(r,normalize(vec3(.6,.25,.75))));return vec3(.05,.055,.07)+vec3(1.,.95,.86)*s*1.5+vec3(1.,.6,.3)*d*.5;}
void main(){vec2 p=v;float z,R,r;vec3 n;float yb;
 if(bar>.5){/* 누운 대롱: 물이 왼쪽에서 k 만큼 참 */float X=(v.x*.5+.5),y=v.y;z=sqrt(max(0.,1.-y*y));n=vec3(0.,y,z);
  float e=k+(tl*.5*y+(.012+w*.05)*sin(y*3.+t*5.+ph)+(.006+w*.03)*sin(y*7.-t*8.))/as*2.2;float d=(e-X)*as*.5;float in_=smoothstep(-.06,.06,d);
  vec2 q=vec2(X*as*.9,y);vec2 fl=vec2(fb(q*1.3+vec2(-t*.35,ph)),fb(q*1.3+vec2(4.,t*.3+ph)));float f=fb(q*1.8+fl*2.2-vec2(t*.25,0.));float ca_=pow(1.-abs(2.*fb(q*2.6+fl*1.6+vec2(t*.2,-t*.15))-1.),7.);
  float sf=.35+tl*.4*sin(X*9.)+(.05+w*.25)*sin(X*as*1.5-t*3.+ph)+.04*sin(X*as*3.7+t*4.);float top=smoothstep(sf-.05,sf+.05,y);
  vec3 c=mix(cc,cb,smoothstep(-1.,.8,y)*.75+f*.35);c=mix(c,ca,ca_*.20+smoothstep(.45,.85,f)*.22);c=mix(c,ca*1.05+.06,top*(.34+.2*f));c+=ca*exp(-abs(y-sf)*16.)*.55;c+=ca*exp(-abs(d)*7.)*.7;
  vec3 g=vec3(.035,.028,.026)+.05*z;c=mix(g,c,in_);c*=.45+.62*z;c+=vec3(1.,.97,.9)*(exp(-pow((y-.56)*7.,2.))*.42+exp(-pow((y+.72)*9.,2.))*.10);c*=1.+lo*.35*sin(t*6.);gl_FragColor=vec4(c,1.);return;}
 r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}z=sqrt(1.-r*r);n=vec3(p,z);
 /* 유리 굴절로 안쪽이 살짝 부풀어 보임 */vec2 q=p*(.86+.14*r*r);float h=(k*2.-1.)*.97;float half_=sqrt(max(0.,1.-h*h));float zz=half_*sqrt(max(0.,1.-q.x*q.x/max(half_*half_,.0001)));
 float tv=.15;/* 살짝 위에서 내려다봄 */float yf=h+wv(vec2(q.x,zz))-tv*zz,yk=h+wv(vec2(q.x,-zz))+tv*zz;
 vec3 glass=vec3(.030,.024,.024)+vec3(.05,.045,.045)*pow(r,3.)+cb*.05*smoothstep(.9,-.3,p.y-h);vec3 c=glass;
 float fw=.012;float body=smoothstep(yf+fw,yf-fw,q.y),surf=smoothstep(yk+fw,yk-fw,q.y)*(1.-body)*step(.001,k);
 if(body>0.){float dp=clamp(yf-q.y,0.,2.);vec2 u=q*(1.25+.35*(1.-z));vec2 fl=vec2(fb(u*1.4+vec2(ph,-t*.16)),fb(u*1.4+vec2(-t*.13,ph+7.)));float f=fb(u*1.7+fl*2.4+vec2(t*.07,-t*.1));
  float ca_=pow(1.-abs(2.*fb(u*2.0+fl*.8+vec2(t*.16,t*.11))-1.),5.)*pow(1.-abs(2.*fb(u*2.3-fl*.7-vec2(t*.12,-t*.14)+9.)-1.),3.)*exp(-dp*1.1);/* 위에서 비껴드는 빛줄기 */float ray=pow(fb(vec2((q.x+(q.y-yf)*.35)*3.4+tl*2.,t*.22+ph)),2.)*exp(-dp*1.5);
  vec3 b=mix(cb,cc,smoothstep(0.,1.5,dp)*.85);b=mix(b,cc*.6,smoothstep(.62,.25,f)*.55);b=mix(b,ca,smoothstep(.50,.90,f)*.16);b+=ca*(ca_*.42+ray*.55);
  /* 빛이 물을 지나 아래쪽 둘레에 모임 */b+=mix(cb,ca,.6)*pow(max(0.,dot(normalize(vec2(p.x-.12,p.y)),vec2(.42,-.9))),3.)*smoothstep(.45,.97,r)*.95;
  /* 기포 */for(int i=0;i<7;i++){float a=float(i)*1.73+ph,sp=.10+.05*fract(a*3.7);float yy=-1.+fract(t*sp+fract(a*7.13))*(h+1.02);vec2 o=vec2(sin(a*5.1)*.62+sin(t*1.7+a*4.)*.03,yy);float s=.018+.026*fract(a*9.31);float d=length(q-o)/s;b+=ca*(smoothstep(1.,.75,d)*smoothstep(.35,.95,d)*.55+smoothstep(.4,.0,length(q-o+vec2(s*.35,-s*.35))/s)*.9)*step(o.y,yf-.03)*step(length(o),.9);}
  /* 앞 유리에 닿은 물 가장자리(메니스커스) */b+=ca*exp(-dp*26.)*.75;b*=.60+.48*z;c=mix(c,b,body);}
 if(surf>0.){float s=clamp((q.y-h-wv(vec2(q.x,0.)))/max(tv*zz,.001),-1.,1.);vec2 g=vec2(q.x,-s*zz);float e=.03;vec3 m=normalize(vec3(-(wv(g+vec2(e,0.))-wv(g-vec2(e,0.)))/(2.*e)*1.2,1.,-(wv(g+vec2(0.,e))-wv(g-vec2(0.,e)))/(2.*e)*1.2));vec2 rr=rp(g);m=normalize(m+vec3(rr.x,0.,rr.y));vec3 V=normalize(vec3(q.x*.25,.42,1.));vec3 rf=reflect(-V,m);float fr=.06+.94*pow(1.-max(dot(m,V),0.),4.);
  /* 앞쪽은 속이 비쳐 짙고 뒤로 갈수록 되비쳐 밝음 */vec3 b=mix(cc*1.4+cb*.25,mix(cb,ca,.42),smoothstep(-1.,1.,s)*.75+.25);b*=.85+.5*m.x-.35*m.z;b=mix(b,env(rf)+ca*.12,clamp(fr*1.1,0.,.7));b+=vec3(1.,.96,.88)*(pow(max(dot(rf,normalize(vec3(-.35,.80,.42))),0.),60.)*1.5+pow(max(dot(rf,normalize(vec3(.35,.70,.30))),0.),24.)*.30);b+=ca*smoothstep(.86,1.,abs(s))*.30;c=mix(c,b,surf);}
 /* 유리 겉 */float fr=pow(1.-z,3.);c+=vec3(.55,.6,.7)*fr*.16;vec2 a=p-vec2(-.36,.50);float hl=smoothstep(.30,.05,length(a*mat2(.8,.6,-.75,1.35)));c+=vec3(1.,.97,.92)*hl*.55;c+=vec3(1.,.8,.6)*smoothstep(.10,.0,length((p-vec2(.50,-.58))*vec2(1.,1.7)))*.20;c+=vec3(1.)*smoothstep(.035,.0,abs(r-.90))*smoothstep(.55,1.,dot(p/r,normalize(vec2(-.7,.75))))*.20;
 c*=1.-.55*smoothstep(.86,1.,r);c*=1.+lo*.4*sin(t*6.);gl_FragColor=vec4(c,1.)*smoothstep(1.,.975,r);}`;
function lqInit(){LQ.ok=-1;try{const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return;const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,LQV));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,LQF));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 LQ.u={};for(const n of['t','k','tl','w','ph','bar','as','lo','ca','cb','cc'])LQ.u[n]=gl.getUniformLocation(P,n);LQ.gl=gl;LQ.cv=cv;LQ.L=[lqNew('oh',[1,.42,.30],[.74,.06,.045],[.16,.006,.010]),lqNew('om',[.50,.80,1],[.07,.24,.72],[.012,.035,.20])];
 for(const q of LQ.L){q.cv=document.createElement('canvas');q.cv.className='lq';q.cx=q.cv.getContext('2d');$(q.id).insertBefore(q.cv,$(q.id).lastElementChild)}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();LQ.ok=-1;document.body.classList.remove('lqo')});document.body.classList.add('lqo');LQ.ok=1}catch(e){console.warn('물 구슬',e);document.body.classList.remove('lqo')}}
/* 물이 받는 힘: 걷기 시작·멈추기·방향 바꾸기(화면 가로 쪽 빠르기 변화) */
function lqTick(dt){const H=G.H,S=G.S;if(!H||!S)return;if(!LQ.ok)lqInit();if(LQ.ok<0)return;dt=Math.min(dt,.05);LQ.t+=dt;const w0=H.x-LQ.px,w1=H.z-LQ.pz;LQ.px=H.x;LQ.pz=H.z;let ax=0;if(dt>0&&Math.hypot(w0,w1)<2){const sx=(w0*CAMD.cs-w1*CAMD.sn)/dt,sy=(w0*CAMD.sn+w1*CAMD.cs)/dt;ax=clamp(sx-LQ.vx,-7,7);const ay=clamp(sy-LQ.vz,-7,7);LQ.vx=sx;LQ.vz=sy;LQ.st=Math.min(1,Math.hypot(sx,sy)/5);for(const q of LQ.L)q.w=Math.min(1,q.w+(Math.abs(ax)+Math.abs(ay))*.035)}
 LQ.ac+=dt;const V=[[H.hp,S.mhp],[H.mp,S.mmp]];LQ.L.forEach((q,i)=>{const k=clamp(V[i][0]/Math.max(1,V[i][1]),0,1),d=k-q.tk;q.tk=k;if(Math.abs(d)>.004){q.w=Math.min(1,q.w+Math.abs(d)*3.2);q.tv+=(Math.random()<.5?-1:1)*Math.min(2.2,Math.abs(d)*9)}
  /* 물 높이와 기울기는 용수철처럼: 지나쳤다가 되돌아오며 가라앉음 */q.kv+=((k-q.k)*70-q.kv*9)*dt;q.k=clamp(q.k+q.kv*dt,0,1.02);q.tv+=(-q.tl*62-q.tv*2.1)*dt-ax*.42;/* 물이 적거나 가득하면 덜 기움 */const lm=.12+.30*Math.sqrt(Math.max(0,4*q.k*(1-q.k)));q.tl=clamp(q.tl+q.tv*dt,-lm,lm);q.w+=((LQ.st||0)*.22+.05-q.w)*Math.min(1,dt*1.5)});
 if(LQ.ac<(SLO.l>2?.22:SLO.l>1?.14:SLO.l?.08:TOUCH?.045:.022))return;LQ.ac=0;const gl=LQ.gl,U=LQ.u,bar=TUI?1:0;LQ.sz=(LQ.sz||0)-1;for(const q of LQ.L){if(LQ.sz<=0||!q.W){const r=$(q.id).getBoundingClientRect(),D=Math.min(devicePixelRatio||1,2);if(!r.width)continue;const W=Math.round(Math.min(280,r.width*D)),h=Math.round(Math.min(280,r.height*D));if(W!==q.W||h!==q.H){q.W=q.cv.width=W;q.H=q.cv.height=h}}
  const mw=Math.max(...LQ.L.map(o=>o.W)),mh=Math.max(...LQ.L.map(o=>o.H));if(LQ.cv.width!==mw||LQ.cv.height!==mh){LQ.cv.width=mw;LQ.cv.height=mh}gl.viewport(0,mh-q.H,q.W,q.H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const po=q.id==='oh'&&H.po,a=po?[.72,1,.30]:q.a,b=po?[.24,.48,.05]:q.b,c=po?[.04,.12,.01]:q.c;gl.uniform1f(U.t,LQ.t%600);gl.uniform1f(U.k,q.k);gl.uniform1f(U.tl,q.tl);gl.uniform1f(U.w,q.w);gl.uniform1f(U.ph,q.ph);gl.uniform1f(U.bar,bar);gl.uniform1f(U.as,q.W/q.H);gl.uniform1f(U.lo,q.id==='oh'&&q.tk<.3&&!H.dead?1:0);gl.uniform3fv(U.ca,a);gl.uniform3fv(U.cb,b);gl.uniform3fv(U.cc,c);gl.drawArrays(gl.TRIANGLES,0,3);q.cx.clearRect(0,0,q.W,q.H);q.cx.drawImage(LQ.cv,0,0,q.W,q.H,0,0,q.W,q.H)}if(LQ.sz<=0){/* 크기는 바뀔 때만 다시 잼 */LQ.sz=1e9;if(!LQ.ro&&window.ResizeObserver){LQ.ro=new ResizeObserver(()=>{LQ.sz=0});for(const q of LQ.L)LQ.ro.observe($(q.id))}}}
{const f=hudTick;hudTick=function(dt){f(dt);lqTick(dt)}}
