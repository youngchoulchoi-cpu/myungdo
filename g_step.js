'use strict';
/* ── 발소리 ── 직업(신발·몸무게·몸에 지닌 것) × 바닥 × 걷기/뛰기 마다 그 자리에서 만듦. 소리 파일을 쓰지 않음.
   한 걸음 = 뒤꿈치가 닿음 → 바깥날로 구름 → 앞꿈치로 밀어 냄. 바닥 소리는 알갱이 수백 개가 눌려 부서지는 것을 하나하나 더해 만듦(같은 걸음이 두 번 나오지 않음).
   울리는 때는 발 뼈가 실제로 땅에 닿는 때(stepTick). 만든 소리는 STPK 묶음까지만 들고 있고 오래된 것부터 버림 */
const STPN=7,STPK=3,STPR=32000;
/* w 몸무게(쿵), th 쿵의 높이(Hz), hl 뒤꿈치 굳기(0 버선발~1 징 박은 신), so 밑창 소리 높이, gr 바닥을 헤집는 정도, sl 끄는 정도, v 크기, g 몸에 지닌 것 */
const STPC={
 ama:{w:.50,th:92,hl:.62,so:1150,gr:.85,sl:.10,v:.92,g:{lea:.30,arw:.34}},          /* 가죽 목화, 화살통 */
 ass:{w:.26,th:108,hl:.06,so:520,gr:.42,sl:.04,v:.55,g:{clo:.20}},                   /* 버선발처럼 부드러운 신, 앞꿈치로 딛음 */
 bar:{w:1.25,th:56,hl:.80,so:640,gr:1.35,sl:.16,v:1.22,g:{lea:.55,irn:.42}},         /* 무거운 장화, 쇠고리와 허리띠 */
 dru:{w:.62,th:80,hl:.14,so:760,gr:1.05,sl:.30,v:.90,g:{str:.42,bead:.16}},          /* 짚신, 염주 */
 nec:{w:.52,th:84,hl:.40,so:900,gr:.80,sl:.30,v:.84,g:{clo:.26,bone:.15}},           /* 끄는 가죽신, 긴 도포 */
 pal:{w:1.00,th:64,hl:.28,so:700,gr:1.15,sl:.14,v:1.08,g:{str:.28,wood:.50,irn:.20}},/* 든든한 걸음, 나무 염주와 방패 */
 sor:{w:.32,th:118,hl:.50,so:1700,gr:.55,sl:.10,v:.72,g:{silk:.27,jade:.16}}         /* 꽃신, 비단 자락, 노리개 */
};
/* 바닥: n 알갱이 수, tau 알갱이 길이(초, 짧은것~긴것), b 울림띠 [높이, 좁기, 크기]…, d 눌리는 시간 배수, th 쿵 크기, hk 뒤꿈치 딱딱함, rv 되울림, wet 물기, sq 뽀득 */
const STPG={
 dirt:{n:150,tau:[.0006,.0032],b:[[380,.8,1],[1500,.8,.55],[4200,.7,.20]],d:1,th:1,hk:.28,rv:.03,v:1},
 sand:{n:420,tau:[.0003,.0012],b:[[900,.6,.7],[3200,.6,.8],[6500,.7,.35]],d:1.35,th:.75,hk:.05,rv:0,v:.85},
 damp:{n:110,tau:[.0008,.0040],b:[[300,.8,1.1],[1100,.9,.5],[3000,.8,.14]],d:1.1,th:1.1,hk:.14,rv:.02,wet:.22,v:.95},
 mud:{n:70,tau:[.0012,.0060],b:[[260,.8,1.2],[850,1.1,.7],[2300,1,.18]],d:1.35,th:1.1,hk:.03,rv:.02,wet:1,v:1},
 wat:{n:60,tau:[.0010,.0050],b:[[420,.8,.8],[1600,.8,.8],[4800,.7,.40]],d:1.5,th:.6,hk:.02,rv:.06,wet:1.6,v:1.05},
 leaf:{n:190,tau:[.0005,.0045],b:[[700,.7,.5],[2600,.7,1],[6200,.6,.75]],d:1.45,th:.8,hk:.06,rv:.02,v:.95},
 snow:{n:520,tau:[.0005,.0022],b:[[480,.9,1],[1250,1.1,.9],[3600,.8,.24]],d:1.9,th:.7,hk:.02,rv:0,sq:.5,v:1},
 ice:{n:70,tau:[.0004,.0026],b:[[900,1,.5],[2900,1.6,.8],[6800,1.4,.55]],d:.9,th:.75,hk:.75,rv:.16,v:.9},
 ash:{n:260,tau:[.0004,.0018],b:[[420,.7,.9],[1700,.7,.5],[4500,.7,.16]],d:1.4,th:.95,hk:.05,rv:.08,v:.9},
 emb:{n:210,tau:[.0005,.0034],b:[[500,.8,.8],[2100,1,.8],[5400,.8,.40]],d:1.2,th:.95,hk:.20,rv:.08,v:1},
 stone:{n:34,tau:[.0004,.0022],b:[[620,1,.5],[2100,1,.55],[5200,.9,.30]],d:.8,th:.85,hk:1,rv:.22,v:.95},
 wet:{n:40,tau:[.0005,.0030],b:[[560,1,.6],[1900,1,.55],[4600,.9,.32]],d:.9,th:.85,hk:.8,rv:.2,wet:.5,v:.95},
 wood:{n:24,tau:[.0005,.0026],b:[[340,1.4,.9],[980,1.3,.55],[2700,1,.16]],d:.8,th:1.1,hk:.5,rv:.05,wd:1,v:.72}
};
/* 소리 한 걸음. run 이면 앞꿈치가 거의 같이 닿고 세게 눌림 */
function stepGen(cls,sf,run){const C=STPC[cls]||STPC.ama,S=STPG[sf]||STPG.dirt,sr=STPR,N=Math.round(sr*(run?.40:.50)),R=Math.random,out=new Float32Array(N),ex=new Float32Array(N),J=(a,k)=>a*(1+(R()*2-1)*k);
 const t0=.006,toe=t0+(run?J(.050,.22):J(.128,.14)),off=toe+(run?J(.070,.2):J(.120,.2)),lh=run?.95:.8,lt=C.hl<.1?1:run?.8:.5;
 /* 땅을 누르는 힘: 뒤꿈치, 구르기, 밀어 냄 */const f=t=>{const g=(c,a,r,k)=>t<c?0:k*Math.min(1,(t-c)/a)*Math.exp(-(t-c)/r);return g(t0,.004,.026*S.d,lh*(C.hl<.1?.55:1))+g(t0+.02,.03,.050*S.d,.26)+g(toe,.007,.034*S.d,lt)+g(off,.012,.030*S.d,.24+C.sl*.5)};
 /* 알갱이 */const n=S.n*C.gr*(run?1.15:1)*(.8+R()*.4),M=256,cum=new Float32Array(M);let s=0;for(let i=0;i<M;i++){s+=f(i/M*N/sr);cum[i]=s}
 for(let k=0;k<n;k++){const q=R()*s;let i=0,hi=M-1;while(i<hi){const m=i+hi>>1;if(cum[m]<q)i=m+1;else hi=m}const t=(i+R())/M*N/sr,a=Math.pow(R(),2.6)*.9+.06,ta=S.tau[0]+(S.tau[1]-S.tau[0])*R()*R(),L=Math.min(N,(t+ta*6)*sr|0);let e=a*Math.sqrt(.25+f(t)),d=Math.exp(-1/(ta*sr));for(let j=t*sr|0;j<L;j++){ex[j]+=e*(R()*2-1);e*=d}}
 /* 바닥의 울림띠를 지나게 */const bp=(src,F,Q,g,dst)=>{const w=2*Math.PI*Math.min(F,sr*.45)/sr,al=Math.sin(w)/(2*Q),a0=1+al,b0=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<N;i++){const x=src[i],y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;dst[i]+=y*g}},gn=6/Math.pow(Math.max(20,S.n),.30);
 for(const[F,Q,g]of S.b)bp(ex,J(F*(1.12-.22*Math.min(1.3,C.w)),.10),Q,g*gn*.42,out);
 /* 쿵: 몸무게가 실리는 낮은 소리 */const mode=(t,F,ta,a,dr=0)=>{let p=R()*.6;const i0=t*sr|0,L=Math.min(N,i0+ta*7*sr|0);for(let i=i0;i<L;i++){const u=(i-i0)/sr;p+=2*Math.PI*F*(1+dr*Math.exp(-u/.012))/sr;out[i]+=a*Math.min(1,u/.0025)*Math.exp(-u/ta)*Math.sin(p)}},soft=new Float32Array(N);
 const th=C.w*S.th*(run?1.25:1);mode(t0,J(C.th,.07),.030,.34*th*lh,.9);mode(t0+.002,J(C.th*1.9,.08),.016,.14*th*lh,.5);mode(toe,J(C.th*1.25,.08),.022,.24*th*lt,.6);
 {let lp=0,l2=0;for(let i=0;i<N;i++){const t=i/sr,e=(t>t0?Math.exp(-(t-t0)/.016)*lh:0)+(t>toe?Math.exp(-(t-toe)/.014)*lt*.8:0);lp+=.07*((R()*2-1)*e-lp);l2+=.16*(lp-l2);soft[i]=l2}for(let i=0;i<N;i++)out[i]+=soft[i]*2.1*(.35+C.w*.65)*S.th}
 /* 뒤꿈치와 밑창이 굳은 바닥에 부딪는 소리 */const hk=C.hl*S.hk;if(hk>.01){for(const[t,k]of[[t0,1],[toe,.42]])for(const[m,ta,a]of[[1,.0065,.30],[1.63,.0042,.20],[2.71,.0028,.15],[4.4,.0016,.09]])mode(t+R()*.0012,J(C.so*m,.09),ta,a*k*hk)}
 /* 널마루: 밑이 빈 널이 울리고 가끔 삐걱 */if(S.wd){const F=J(148,.10);for(const[t,k]of[[t0,lh],[toe,lt*.7]])for(const[m,ta,a]of[[1,.050,.26],[2.3,.026,.15],[3.9,.013,.08]])mode(t+.001,J(F*m,.03),ta,a*k*(.5+C.w*.5),.12);if(R()<.13){const g=J(240,.25),c=t0+.05,l=.10+R()*.06,i0=c*sr|0;let p=0;for(let i=i0,L=Math.min(N,i0+l*sr|0);i<L;i++){const u=(i-i0)/sr/l;p+=g*(1+.35*u)/sr;const q=p%1;out[i]+=.030*Math.sin(u*Math.PI)*(Math.exp(-q*6)*Math.sin(q*24)+.2*(R()-.5))}}}
 /* 끌림: 밑창이 바닥을 스침 */const sl=C.sl*(run?.6:1);if(sl>.03){const e=new Float32Array(N),a=off-.01,l=run?.06:.11;let z=0;for(let i=a*sr|0;i<N;i++){const u=(i/sr-a)/l;if(u>1.6)break;z+=.02*(R()-z);e[i]=(R()*2-1)*Math.sin(Math.min(1,u/1.6)*Math.PI)*(.4+z*1.2)}bp(e,J(1500,.15),.7,sl*.50,out);bp(e,J(3600,.15),.8,sl*.28,out)}
 /* 물기: 눌려 튀고 떨어지며 빨리는 소리 */if(S.wet){const w=S.wet,e=new Float32Array(N);for(const[c,l,a]of[[t0,.05,.8],[toe,.07,.7],[off,.05,.45]])for(let i=c*sr|0,z=Math.min(N,(c+l*3)*sr|0);i<z;i++){const u=i/sr-c;e[i]+=(R()*2-1)*a*Math.min(1,u/.006)*Math.exp(-u/l)*(.5+.5*R())}bp(e,J(1300,.15),.9,w*.30,out);bp(e,J(3600,.15),.8,w*.18,out);/* 물방울 */for(let k=0,m=w*(3+R()*5)|0;k<m;k++){const t=toe+R()*.16,F=500+R()*1500,ta=.004+R()*.010,a=.05*w*R(),i0=t*sr|0;let p=0;for(let i=i0,L=Math.min(N,i0+ta*6*sr|0);i<L;i++){const u=(i-i0)/sr;p+=2*Math.PI*F*(1+u*14)/sr;out[i]+=a*Math.min(1,u/.001)*Math.exp(-u/ta)*Math.sin(p)}}}
 /* 눈: 눌리며 뽀드득 */if(S.sq){const e=new Float32Array(N);let nx=0;for(let i=(t0+.012)*sr|0;i<N;i++){const t=i/sr,g=f(t);if(t>nx&&g>.05){nx=t+.0026+R()*.0038;const a=S.sq*Math.sqrt(g)*(.4+R());for(let j=i,d=1;j<Math.min(N,i+70);j++,d*=.94)e[j]+=a*d*(R()*2-1)}}bp(e,J(760,.12),2.2,.95,out);bp(e,J(1900,.12),1.8,.5,out)}
 /* 몸에 지닌 것: 걸음에 조금 늦게 흔들림 */const G_=C.g,gk=run?1.35:1,tk=(t,F,ta,a)=>{if(t*sr<N-50)mode(t,F,ta,a)};
 const cl=(a,F,l)=>{const e=new Float32Array(N);let z=0;const c=t0+.03+R()*.03;for(let i=c*sr|0;i<N;i++){const u=(i/sr-c)/l;if(u>=1)break;if(u<0)continue;z+=.012*(R()-z);e[i]=(R()*2-1)*Math.pow(Math.max(0,Math.sin(u*Math.PI)),1.4)*(z*1.7)}bp(e,J(F,.15),.6,a*gk,out)};
 if(G_.clo)cl(G_.clo*.20,1500,.26);if(G_.silk){cl(G_.silk*.17,4300,.28);cl(G_.silk*.08,2100,.22)}if(G_.str){/* 짚 */for(let k=0;k<16*G_.str*gk;k++)tk(t0+R()*.22,1400+R()*3200,.0008+R()*.0014,G_.str*.085*R())}
 if(G_.lea&&R()<.7){/* 가죽 삐걱 */const F=J(310,.25),c=t0+.03,l=.09+R()*.05,i0=c*sr|0;let p=0;for(let i=i0,L=Math.min(N,i0+l*sr|0);i<L;i++){const u=(i-i0)/sr/l;p+=F*(1+.25*u)/sr;const q=p%1;out[i]+=G_.lea*.030*Math.sin(u*Math.PI)*(Math.exp(-q*7)*Math.sin(q*26)+.25*(R()-.5))}}
 if(G_.irn)for(let k=0,m=1+R()*3*gk|0;k<m;k++){const t=t0+.018+R()*.13,F=J(2300,.3),a=G_.irn*.045*(.3+R());tk(t,F,.020,a);tk(t,F*1.47,.014,a*.7);tk(t,F*2.09,.009,a*.5)}
 if(G_.arw)for(let k=0,m=2+R()*4|0;k<m;k++)tk(t0+.02+R()*.14,J(1250,.3),.0035,G_.arw*.10*(.3+R()));
 if(G_.wood)for(let k=0,m=1+R()*4|0;k<m;k++){const t=t0+.03+R()*.14,F=J(1050,.25),a=G_.wood*.11*(.3+R());tk(t,F,.0060,a);tk(t,F*2.3,.0030,a*.5)}
 if(G_.bead||G_.bone){const a0=(G_.bead||G_.bone);for(let k=0,m=R()*3.4|0;k<m;k++)tk(t0+.04+R()*.13,J(G_.bone?1700:2500,.25),.0045,a0*.13*(.3+R()))}
 if(G_.jade&&R()<.6){const F=J(3900,.12),t=t0+.05+R()*.08;tk(t,F,.045,G_.jade*.06);tk(t+.03+R()*.04,F*1.19,.035,G_.jade*.04)}
 /* 크기를 고르고, 끝을 없앰 */let pk=0;for(let i=0;i<N;i++){const x=out[i]*(i>N-800?(N-i)/800:1);out[i]=x;if(Math.abs(x)>pk)pk=Math.abs(x)}const k=pk>.9?.9/pk:1;for(let i=0;i<N;i++)out[i]*=k;return out}
const STPB=new Map();
/* 만드는 데 한 걸음에 몇 천분의 일 초가 걸려, 화면이 멈칫하지 않게 따로 도는 일꾼(Worker) 하나가 만듦. 일꾼을 못 쓰면 쉬는 틈에 하나씩 */
let stW=null;
const stepIn=(k,d)=>{const L=STPB.get(k);if(L&&L.b.length<STPN)L.b.push({d})};
function stepWarm(cls,sf,run){const k=cls+sf+(run?1:0);let L=STPB.get(k);if(L){STPB.delete(k);STPB.set(k,L);return L}while(STPB.size>=STPK*2)STPB.delete(STPB.keys().next().value);STPB.set(k,L={b:[],i:0});
 if(stW===null)try{const s='const STPR='+STPR+',STPC='+JSON.stringify(STPC)+',STPG='+JSON.stringify(STPG)+';'+stepGen+';onmessage=e=>{const[k,c,s,r,n]=e.data;for(let i=0;i<n;i++){const d=stepGen(c,s,r);postMessage([k,d],[d.buffer])}}',u=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));stW=new Worker(u);URL.revokeObjectURL(u);stW.onmessage=e=>stepIn(e.data[0],e.data[1]);stW.onerror=()=>{stW=0;STPB.clear()}}catch{stW=0}
 if(stW)stW.postMessage([k,cls,sf,run,STPN]);else{const f=()=>{if(STPB.get(k)!==L||L.b.length>=STPN)return;stepIn(k,stepGen(cls,sf,run));setTimeout(f,90)};setTimeout(f,30)}return L}
function stepBuf(cls,sf,run){const L=stepWarm(cls,sf,run),n=L.b.length;if(!n)return null;L.i=n>2?(L.i+1+(Math.random()*(n-1)|0))%n:(L.i+1)%n;const q=L.b[L.i];if(!q.a){q.a=AU.c.createBuffer(1,q.d.length,STPR);q.a.getChannelData(0).set(q.d);q.d=null}return q.a}
{const f=enter;enter=async function(...a){const r=await f(...a);if(!G.c||!G.m)return r;try{const H=G.H,id=HERO[G.c.cls].id,s=rgK(H.x,H.z);stepWarm(id,s,0);stepWarm(id,s,1)}catch(e){fxErr(e)}return r}}
/* side -1 왼발, 1 오른발 */
function stepSnd(cls,sf,v=1,run=0,side=0){const C=AU.c;if(!C||C.state!=='running'||AU.vs<=0||!STPC[cls])return;const t=C.currentTime;if(t-(AU.last.step||-1)<.06)return;const B_=stepBuf(cls,sf,run);if(!B_)return;AU.last.step=t;if(SX.mu)v*=.35;
 const S=STPG[sf]||STPG.dirt,s=C.createBufferSource(),g=C.createGain();s.buffer=B_;s.playbackRate.value=rf(.96,1.04);g.gain.value=v*S.v*STPC[cls].v*rf(.84,1.08)*.9;s.connect(g);let o=g;if(side&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=side*.10;g.connect(p);o=p}o.connect(AU.s);
 const in_=G.m&&G.m.thm&&G.m.thm.in&&!G.town?.16:0,rv=S.rv*.6+in_;const R_=SFN.rs||AU.rs;if(rv>.02&&R_){const r=C.createGain();r.gain.value=rv;o.connect(r);r.connect(R_);s.onended=()=>{r.disconnect();o.disconnect();g.disconnect()}}else s.onended=()=>{o.disconnect();g.disconnect()};s.start(t)}
/* 게임 속 걸음: 발 뼈가 내려와 땅에 닿는 때를 잡음. 둔갑했거나 뼈를 못 쓰면 간 거리로 */
const stV=new T.Vector3();
function stepTick(dt,sp){const H=G.H;if(!H||H.dead||sp<.3||H.act){if(H)H.stF=null;return}const o=H.o,B=o&&o.bones,run=sp>3.6?1:0,id=HERO[G.c.cls].id,v=(run?1:.72)*(G.town?.85:1);
 const hit=(side,x,z)=>{const sf=rgK(x,z);stepSnd(id,sf,v,run,side);if(sf==='snow')dyPrint(x,z,G.H.ry||0,0);if(!G.town&&Q>.5&&sf!=='stone'&&sf!=='wood'&&sf!=='ice'&&sf!=='wat'&&sf!=='wet')puff(x,hgt(x,z)+.05,z,rf(-.3,.3),.3,rf(-.3,.3),.5,.3,sf==='snow'?0x9aa4b0:0x6a5f50)};
 if(G.form||!B||!B.footL||!B.footR){H.sT=(H.sT||0)+dt*sp;if(H.sT>(run?1.5:.85)){H.sT=0;H.sS=-(H.sS||1);hit(H.sS,H.x,H.z)}return}
 /* 발이 내려오다 멈추는 순간. 몸 높이도 같은 때의 행렬에서 읽어야 비탈에서 어긋나지 않음. pk 지난 디딤 뒤 가장 높이 든 곳 */
 const F=H.stF||(H.stF=[0,1].map(()=>({y:null,lo:9,pk:-9,a:0}))),g0=o.g.matrixWorld.elements[13];H.stD=(H.stD||0)+dt*sp;
 for(let i=0;i<2;i++){const f=F[i],p=stV.setFromMatrixPosition(B[i?'footR':'footL'].matrixWorld),y=p.y-g0;if(f.y===null){f.y=f.pk=y;f.lo=y;continue}const vy=(y-f.y)/Math.max(dt,.004);f.y=y;f.lo=Math.min(f.lo+dt*.12,y);f.pk=Math.max(f.pk,y);if(vy<-.35)f.a=1;
  if(f.pk-y>.045&&f.a&&vy>-.30&&y<f.lo+.10){f.a=0;f.pk=y;if(H.stD>(run?.5:.24)){H.stD=0;hit(i?1:-1,p.x,p.z)}}}}{const f=drawHero;drawHero=function(dt,sp){f(dt,sp);try{stepTick(dt,sp)}catch(e){fxErr(e)}}}
