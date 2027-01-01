'use strict';
/* 날씨: 지역 성격마다 비·눈·모래바람·재·불티·잎·도깨비불을 겹(층)으로 그림.
   모든 층이 재료 한 벌과 네모 하나를 나눠 쓰고, 움직임은 그림 장치(GPU)가 셈함. 지역을 옮기면 값만 갈아 끼움(새로 만들지 않음).
   세기 WX.I 는 잔잔→거셈→잔잔으로 천천히 오가고, 바람 WX.w 하나를 비·눈·잎·안개가 함께 씀 */
const WX={I:0,g:0,w:{x:1,z:.3,s:1},T:0,fl:0,L:[],D:null,rm:matchMedia('(prefers-reduced-motion: reduce)')};
/* 층 갈래: 0 알갱이 1 줄기(비·모래) 2 잎·재(뒤집히며 날림) 6 도깨비불 7 물튐 고리 8 방울 떨어짐
   y 높이, z [크기,늘임,흔들림,깜박임], v [바람을 타는 정도,세로 속도], c 색 둘, al 진하기, op 가리는 정도(1=물감,0=빛), n 수(잔잔,거셈: 전체에 대한 비율), nr 주인공 둘레를 비움 */
const WL={
rain:{k:1,y:11,z:[.021,24,0,0],v:[.55,-15],c:[0x9fb4d8,0xb8c8e4],al:.62,op:.25,n:[.28,1]},
drizzle:{k:1,y:11,z:[.017,18,0,0],v:[.45,-12],c:[0x9fb4c8,0xb8c8d4],al:.5,op:.25,n:[.06,.4]},
splash:{k:7,y:1,z:[.23,1,0,1.7],v:[0,0],c:[0xa8bcdc,0xc4d2e8],al:.5,op:.3,n:[.10,.42]},
drip:{k:8,y:1,z:[.024,9,0,.42],v:[0,0],c:[0xa8c4dc,0xc8d8e8],al:.75,op:.3,n:[.05,.09]},
dripr:{k:7,y:1,z:[.42,1,0,-.42],v:[0,0],c:[0x90b0cc,0xb0c8dc],al:.8,op:.3,n:[.05,.09]},
snow:{k:0,y:11,z:[.075,1,.5,0],v:[.42,-1.15],c:[0xf2f8ff,0xd8e6fa],al:1.05,op:.5,n:[.45,1]},
blizz:{k:1,y:7,z:[.024,11,0,0],v:[2.3,-2.6],c:[0xe8f2ff,0xcfe0f8],al:.5,op:.4,n:[0,.8]},
frost:{k:0,y:6,z:[.036,1,.6,1],v:[.05,-.25],c:[0xd0e8ff,0x90c8ff],al:1.1,op:.1,n:[.2,.4]},
sand:{k:1,y:3.2,z:[.028,17,.1,0],v:[2.6,-.12],c:[0xe8c088,0xffe6b8],al:.85,op:.5,n:[.05,1]},
grit:{k:0,y:5,z:[.035,1,.8,1],v:[.35,.02],c:[0xe0c090,0xd8b078],al:.6,op:.3,n:[.3,.7]},
dust:{k:0,y:5,z:[.032,1,.9,1],v:[.06,.05],c:[0xd8c8a8,0xc8b490],al:.55,op:.2,n:[.4,.6]},
leaf:{k:2,y:8,z:[.13,.55,.9,0],v:[.75,-.75],c:[0x9a5226,0xc08a3a],al:.95,op:1,n:[.03,.15]},
maple:{k:2,y:8,z:[.105,.62,1.1,0],v:[.6,-.6],c:[0xa83018,0xc8702a],al:.95,op:1,n:[.04,.15]},
needle:{k:2,y:8,z:[.15,.09,.35,0],v:[.7,-1.25],c:[0x6f7a38,0x9a7a42],al:.95,op:1,n:[.08,.32]},
bamb:{k:2,y:8,z:[.17,.16,.8,0],v:[.7,-.9],c:[0x7c9a48,0xb8a858],al:.95,op:1,n:[.02,.11]},
ash:{k:2,y:8,z:[.075,.7,.7,0],v:[.5,-.42],c:[0x5c5a60,0x8a8890],al:.8,op:1,n:[.16,.6]},
soul:{k:0,y:7,z:[.085,1,1.1,1],v:[.12,.55],c:[0x5a90ff,0x90b8ff],al:1.4,op:.05,n:[.12,.34]},
vsoul:{k:0,y:7,z:[.09,1,1.1,1],v:[.05,.5],c:[0xa080ff,0x7050e0],al:1.4,op:.05,n:[.2,.4]},
ember:{k:0,y:8,z:[.05,1,.7,1],v:[.35,1.25],c:[0xff7a24,0xffa040],al:2.2,op:.05,n:[.25,.8]},
spark:{k:1,y:6,z:[.022,5,0,1],v:[1.1,2.4],c:[0xff9030,0xffc060],al:1.3,op:.05,n:[0,.22]},
fly:{k:0,y:3.5,z:[.075,1,1.6,1],v:[.03,.02],c:[0xb8f060,0xe0f080],al:1.5,op:.05,n:[.07,.03]},
wisp:{k:6,y:1,z:[.85,1,1.7,.5],v:[.06,0],c:[0x4a88ff,0x58e0d0],al:1.5,op:.1,n:[.045,.03],nr:1}};
/* 지역마다: 층 넷까지, fog 거셀 때 땅안개가 짙어지는 곱, dr 안개가 흐르는 빠르기, ltn 번개, hz 아지랑이, br 입김, w 바람 세기 */
const WT={
moor:{l:['rain','splash','leaf'],fog:1.15,dr:1,ltn:1,w:1.1},grave:{l:['wisp','dust','drizzle'],fog:1.35,dr:.5,w:.5},pine:{l:['needle','leaf','fly'],fog:1.2,dr:.8,w:.9},marsh:{l:['fly','drizzle','splash','wisp'],fog:1.3,dr:.5,w:.5},
dry:{l:['sand','grit'],fog:3.6,dr:4.5,w:1.5,hz:.45},swamp:{l:['rain','splash','fly'],fog:1.3,dr:.8,ltn:.6,w:.7},ruin:{l:['rain','splash','bamb'],fog:1.25,dr:.8,ltn:.6,w:.8},temple:{l:['maple','dust'],fog:1.3,dr:.7,w:.8},
hell:{l:['ash','soul'],fog:1.35,dr:1,w:.7},lava:{l:['ember','ash','spark'],fog:1.2,dr:1,w:.6,hz:1},snow:{l:['snow','blizz'],fog:2.1,dr:3,w:1.4,br:1},
cave:{l:['drip','dripr','dust'],fog:1.1,dr:.3,w:.12},tomb:{l:['dust'],fog:1.15,dr:.3,w:.12},jail:{l:['drip','dripr','dust'],fog:1.15,dr:.3,w:.12},ice:{l:['frost','snow'],fog:1.2,dr:.5,w:.25,br:1},void:{l:['vsoul','ash'],fog:1.3,dr:.8,w:.5}};
function wxInit(){const N=TOUCH?520:1100,s=new Float32Array(N*4),e=new Float32Array(N);let q=1234567;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<N;i++){for(let k=0;k<4;k++)s[i*4+k]=r();e[i]=i/N}WX.N=N;
 const pos=new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3),S=new T.InstancedBufferAttribute(s,4),E=new T.InstancedBufferAttribute(e,1);
 const VS=`attribute vec4 s;attribute float e;uniform float t,k,ty,nr;uniform vec3 o,v,of,B;uniform vec4 z;uniform vec2 vis;varying vec2 u;varying float a;varying float f;varying float h;varying float lt;
void main(){u=position.xy;h=fract(s.x*7.3+s.y*3.1);f=0.;float m=.75+.25*floor(s.w*3.);vec3 p=vec3(0.),w;a=1.-smoothstep(k*.8,k,e);
if(ty>6.5){/* 물튐·방울: 한 번 떨어질 때마다 자리를 바꿈. 떨어지는 동안은 땅에 붙은 자리 */float c=t*abs(z.w)*(.8+.4*s.y)+s.w*9.,i=floor(c);f=fract(c);vec2 g=fract(sin(vec2(i*12.99+s.x*311.7,i*39.35+s.z*269.5))*4375.85);p.xz=mod(g*B.xz-o.xz,B.xz);
 if(ty>7.5){a*=step(f,.5);p.y=5.5*(1.-f*f*4.);f=0.;}else{if(z.w<0.){a*=step(.5,f);f=f*2.-1.;}p.y=.07;}}
else{p=B*fract(s.xyz+of*m-vec3(o.x,0.,o.z)/B);}
w=p;w.xz+=o.xz-B.xz*.5;if(ty<6.5){w.xz+=vec2(sin(t*(.5+s.w)+s.x*40.),cos(t*(.4+s.y)+s.z*40.))*z.z;}
if(ty>5.5&&ty<6.5)w.y=.75+.35*sin(t*(.6+s.w)+s.y*30.);
float d=length(w.xz-o.xz);
if(ty>6.5&&ty<7.5){w.xz+=position.xy*z.x*(.15+f)*(.7+.6*s.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
else{vec4 q=viewMatrix*vec4(w,1.);float sz=z.x*(.6+.8*s.w);vec2 r=position.xy*sz;
 if(ty>.5&&ty<1.5||ty>7.5){vec3 D=(viewMatrix*vec4(ty>7.5?vec3(0.,-1.,0.):v,0.)).xyz;float L=length(D),l=length(D.xy);vec2 x=D.xy/max(l,.001);r=vec2(x.y,-x.x)*position.x*z.x+x*position.y*z.x*(1.+z.y*l/max(L,.001));}
 else if(ty>1.5&&ty<2.5){float g=t*(.7+1.8*s.w)*(s.y>.5?1.:-1.)+s.x*40.,n=cos(t*(1.6+2.2*s.z)+s.y*40.);f=n;r=vec2(position.x*sz,position.y*sz*z.y*(.25+.75*abs(n)));float c=cos(g),b=sin(g);r=vec2(r.x*c-r.y*b,r.x*b+r.y*c);}
 /* 눈앞을 스치는 것은 굵은 기둥이 되지 않게 옅게 */a*=smoothstep(1.2,5.,-q.z);q.xy+=r;gl_Position=projectionMatrix*q;
 if(ty<5.5)a*=smoothstep(0.,.35,p.y)*smoothstep(B.y,B.y*.78,p.y);
 a*=ty<5.5&&z.w>0.?.35+.65*pow(.5+.5*sin(t*(1.+2.*s.w)+s.x*60.),3.):1.;}
if(ty>5.5&&ty<6.5){f=s.x*9.;a*=smoothstep(.25,.6,.5+.5*sin(t*(.22+.2*s.w)+s.z*50.));}
a*=smoothstep(B.x*.5,B.x*.39,max(abs(w.x-o.x),abs(w.z-o.z)));if(nr>.5)a*=smoothstep(2.8,5.,d);
lt=1.-.85*smoothstep(vis.x,vis.y,d);if(a<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
 const FS=`varying vec2 u;varying float a;varying float f;varying float h;varying float lt;uniform float ty,al,op,t;uniform vec3 c,c2;uniform sampler2D n;
void main(){vec3 k=mix(c,c2,h);float g=0.;
if(ty<1.5||ty>7.5){g=max(0.,1.-length(u));g*=g;}
else if(ty<2.5){/* 잎: 가운데 잎맥이 밝고 뒤집힐 때 빛을 받음 */float w=1.-u.x*u.x;g=smoothstep(0.,.3,w*w*.9+.1*w-abs(u.y));k*=(.50+.55*abs(f)+.25*smoothstep(.18,0.,abs(u.y)));k*=lt;}
else if(ty<6.5){/* 도깨비불 */float y=u.y*.5+.5,q=texture2D(n,vec2(u.x*.16+f,y*.28-t*.42+f)).r,x=u.x+(q-.5)*1.3*y,b=max(0.,1.-length(vec2(x*2.1,(y-.36)*2.5-.35*max(0.,.36-y))));g=smoothstep(0.,.75,b)*(.6+.6*q);k=mix(k,vec3(.80,.95,1.),smoothstep(.45,.95,b)*.8);float r=max(0.,1.-length(u));g+=r*r*.22;}
else{/* 물튐: 퍼지는 고리와 가운데 튀는 물 */float r=length(u),w=(r-.82)*9.;g=exp(-w*w)*(1.-f)+max(0.,1.-r*4.)*smoothstep(.35,0.,f)*1.4;}
if(ty<1.5||ty>5.5)k*=mix(1.,lt,op>.2?1.:.4);float A=min(1.,g*a*al);if(A<.003)discard;gl_FragColor=vec4(k*g*a*al,A*op);}`;
 const O={value:new T.Vector3()},V_={value:new T.Vector3()};WX.o=O;
 for(let i=0;i<4;i++){const g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);g.setAttribute('s',S);g.setAttribute('e',E);g.setIndex([0,1,2,0,2,3]);const M=new T.ShaderMaterial({...PREM,uniforms:{t:FT,k:{value:0},ty:{value:0},nr:{value:0},o:O,v:{value:new T.Vector3()},of:{value:new T.Vector3()},B:{value:new T.Vector3(28,11,28)},z:{value:new T.Vector4()},vis:VIS.u,al:{value:1},op:{value:1},c:{value:new T.Color()},c2:{value:new T.Color()},n:{value:noiseT}},vertexShader:VS,fragmentShader:FS}),q=new T.Mesh(g,M);q.frustumCulled=false;q.renderOrder=9;q.visible=false;sc.add(q);WX.L.push({q,g,U:M.uniforms,d:null})}}
/* 얼마나 줄일지: 0 끔, .5 줄임, 1 다 */
const wxLess=()=>OPT.mo===0||WX.rm.matches,wxOn=()=>OPT.wx!==0&&!!OPT.fx2;
function wxSet(){if(!WX.L.length)wxInit();const k=thKey(G.m.thm),A=G.m.A,D=WX.D=dyWT(k)||WT[k];WX.k=k;WX.mist=ATM.m.uniforms.a.value;WX.town=A.kind==='town'?1:0;WX.in=G.m.thm.in?1:0;/* 비가 오는 자리에서 시작하되 세기는 저마다 다름 */WX.T=ran0(A.id)*60+14;WX.fl=0;WX.ln=rf(9,18);WX.th=0;WX.bt=1;
 WX.L.forEach((L,i)=>{const d=L.d=WL[D.l[i]]||null;L.q.visible=false;if(!d)return;const U=L.U;U.ty.value=d.k;U.nr.value=d.nr||0;U.z.value.set(...d.z);U.al.value=d.al;U.op.value=d.op;U.c.value.set(d.c[0]);U.c2.value.set(d.c[1]);U.B.value.y=d.y;L.k=undefined;L.q.renderOrder=d.k===7?3:9});wxTick(G.H.x,G.H.z,0)}
const ran0=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h/9973};
function wxTick(x,z,dt){const D=WX.D;if(!D||!ATM.m)return;const less=wxLess(),on=wxOn(),low=Q<.7;WX.T+=dt;const T_=WX.T;
 /* 90초에 한 번꼴로 거세졌다 잦아듦. 큰 숨 위에 작은 숨을 얹음 */const big=.5-.5*Math.cos(T_*TAU/92),I=WX.I=DAY.on?DAY.I:clamp01(ss(.18,.86,big)*(.86+.14*Math.sin(T_*.37)))*(WX.town?.45:1);
 /* 돌풍: 풀이 눕는 박자(그림 장치의 풀 흔들림 식)와 같음 */const gu=less?.4:Math.pow(.5+.5*Math.sin(FT.value*.55-x*.13-z*.09),2);WX.g=gu;const W=WX.w,/* 화면 왼쪽에서 오른쪽 아래로 */an=-.55+.32*Math.sin(T_*.045)+.12*Math.sin(T_*.21);W.s=D.w*(.55+1.5*I+(.35+.9*I)*gu)*(less?.5:1);W.x=Math.cos(an)*W.s;W.z=Math.sin(an)*W.s;
 WX.o.value.set(x,0,z);const bx=zWide()>1.35?42:28;
 for(const L of WX.L){const d=L.d;if(!d){L.q.visible=false;continue}const U=L.U,v=U.v.value,of=U.of.value,B=U.B.value,mul=(low?.5:1)*(less?.5:1)*(WX.town&&!DAY.on?.7:1);v.set(W.x*d.v[0],d.v[1]*(d.k===1&&d.v[1]<-9?.9+.2*I:1),W.z*d.v[0]);if(d.v[1]<-9){v.x*=2.6;v.z*=2.6}B.x=B.z=bx;/* 옮긴 만큼을 쌓아 둠: 바람이 바뀌어도 알갱이가 튀지 않음. 빠르기가 .25 단위라 4칸마다 되감아도 이어짐 */of.x=(of.x+v.x*dt/bx)%4;of.y=(of.y+v.y*dt/d.y)%4;of.z=(of.z+v.z*dt/bx)%4;
  const k=(DAY.on?dyLay(d):d.n[0]+(d.n[1]-d.n[0])*I)*mul;L.k=L.k===undefined?k:L.k+(k-L.k)*Math.min(1,dt*1.5);U.k.value=Math.max(1e-4,L.k*1.1);const n=Math.min(WX.N,Math.ceil(WX.N*U.k.value));L.g.instanceCount=n;L.q.visible=on&&n>0&&L.k>.002}
 /* 땅안개: 바람을 타고 흐르고 거셀 때 짙어짐(주인공 둘레는 본래대로 옅음) */const f=on?1+(D.fog-1)*I*(less?.4:.55+.45*gu):1;ATM.m.uniforms.a.value=Math.min(.46,WX.mist*f);const wd=WXU.wd.value,sp=on?D.dr*(less?.3:1):.4;wd.x=(wd.x+W.x*sp*dt*.045*.55)%1e3;wd.y=(wd.y+W.z*sp*dt*.045*.55)%1e3;
 WXU.hz.value=on&&!less&&!low&&D.hz&&!WX.town?D.hz*(.55+.45*I):0;
 if(!on||!dt)return;
 /* 번개: 멀리서 하늘이 한 번 밝아졌다 스러짐. 적어도 9초에 한 번이라 깜박거리지 않음 */
 if(D.ltn&&!WX.town&&!less){if((WX.ln-=dt)<=0){if(I>.5){WX.fl=1;WX.fa=rf(-2.2,-.6);WX.th=rf(.5,1.5);WX.ln=rf(11,26)/D.ltn}else WX.ln=2}if(WX.th>0&&(WX.th-=dt)<=0){sfx('boom',.30,null,.42);later(()=>sfx('boom',.16,null,.4),.42)}}
 if(WX.fl>0)WX.fl=Math.max(0,WX.fl-dt*1.9);
 /* 입김 */if(D.br&&!less){if((WX.bt-=dt)<=0){WX.bt=2.7;const bre=u=>{const a=u.ry||0,s=Math.sin(a),c=Math.cos(a);for(let i=0;i<3;i++)part(u.x+s*(.2+i*.05),1.58-i*.02,u.z+c*(.2+i*.05),s*(.5+i*.14)+W.x*.12,.12,c*(.5+i*.14)+W.z*.12,.75+i*.16,.10+i*.05,0xdce8f6,-.1,1.6,3)};if(!G.H.dead)bre(G.H);let n=0;for(const p of G.pets)if(p.merc&&!p.dead&&n++<1)bre(p);if(G.town)for(const o of G.m.objs)if(o.k==='npc'&&n<3&&Math.hypot(o.x-x,o.z-z)<7){n++;bre(o)}}}}
/* 번개가 번쩍이는 동안만 해의 자리와 밝기를 바꿔 그리고 곧바로 되돌림: 그림자가 다른 쪽으로 드리움 */
{const f=gRender;gRender=function(){const k=WX.fl;if(!(k>0)||!G.m)return f();const S=LT.sun,H_=LT.hemi,a=S.intensity,b=H_.intensity,px=S.position.x,pz=S.position.z,e=k>.88?(1-k)/.12:Math.pow(k/.88,1.6);S.intensity=a+1.5*e;H_.intensity=b+.75*e;if(e>.25){S.position.x=S.target.position.x+Math.sin(WX.fa)*11;S.position.z=S.target.position.z+Math.cos(WX.fa)*11}try{f()}finally{S.intensity=a;H_.intensity=b;S.position.x=px;S.position.z=pz}}}
{const f=moodSet;moodSet=function(th){f(th);ATM.g.instanceCount=0;ATM.air='';try{wxSet()}catch(e){fxErr(e)}}}
{const f=atmTick;atmTick=function(x,z,dt){f(x,z,dt);if(!ATM.m)return;ATM.q.visible=false;try{wxTick(x,z,G.paused?0:dt)}catch(e){fxErr(e)}}}
