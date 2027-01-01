'use strict';
/* ── 요괴 소리 ── 요괴마다 제 목청(g 알아챔, i 혼잣소리, a 덤빔, h 맞음, d 쓰러짐, b 몸 움직임)과 목소리로 하는 말(L, 글은 T).
   소리 모음은 snd/mv_<종류>.mp3. 그 지역에 사는 것만 받아 풀고, 지역을 옮기면 버림. 아직 못 받았거나 없는 것은 g_voc.js 의 옛 갈래 소리로 대신함.
   만드는 틀은 tools/snd/mvo (대사 lines.py → render.py → build.py 가 아래 표를 채움). 표를 손으로 고치지 않기 */
const MVX=/*MVX*/{"bat":{"g":[[0.25,0.527],[0.847,0.502]],"i":[[1.418,0.5],[1.988,0.5]],"a":[[2.558,0.228],[2.856,0.22],[3.146,0.224]],"h":[[3.44,0.09],[3.6,0.09]],"d":[[3.76,0.52],[4.35,0.52]],"b":[[4.94,0.5],[5.51,0.5],[6.08,0.5]],"n":6.75,"T":{"g":["찌이익!"],"t":["찍! 찍찍!"],"d":["찌익…"]}},"spider":{"g":[[0.25,0.9],[1.22,0.9]],"i":[[2.19,0.871],[3.131,0.887]],"a":[[4.088,0.4],[4.558,0.4],[5.028,0.4]],"h":[[5.498,0.18],[5.748,0.18]],"d":[[5.998,1.087],[7.155,1.122]],"b":[[8.348,0.425],[8.843,0.432],[9.345,0.444]],"n":9.96,"T":{"g":["사각… 사각…"],"t":["쉬이익!"],"d":["끼이익…"]}},"scarab":{"g":[[0.25,1.0],[1.32,1.0]],"i":[[2.39,0.904],[3.364,0.787]],"a":[[4.221,0.4],[4.691,0.4],[5.161,0.4]],"h":[[5.631,0.18],[5.881,0.18]],"d":[[6.131,1.008],[7.209,1.008]],"b":[[8.287,0.6],[8.957,0.6],[9.627,0.6]],"n":10.4,"T":{"g":["부우우웅…"],"t":["따다닥!"],"d":["지지직…"]}},"mosq":{"g":[[0.25,1.2],[1.52,1.2]],"i":[[2.79,0.8],[3.66,0.8]],"a":[[4.53,0.45],[5.05,0.45],[5.57,0.45]],"h":[[6.09,0.16],[6.32,0.16]],"d":[[6.55,0.694],[7.314,0.7]],"b":[[8.084,1.0],[9.154,1.0],[10.224,1.0]],"n":11.39,"T":{"g":["애애애앵…"],"t":["애앵!"],"d":["앵…"]}},"vine":{"g":[[0.25,1.1],[1.42,1.1]],"i":[[2.59,0.8],[3.46,0.81]],"a":[[4.34,0.407],[4.816,0.396],[5.283,0.391]],"h":[[5.744,0.193],[6.007,0.191]],"d":[[6.268,1.18],[7.518,1.192]],"b":[[8.78,0.601],[9.451,0.588],[10.109,0.599]],"n":10.88,"T":{"g":["우드드득…"],"t":["휘익!"],"d":["우지끈…"]}},"crab":{"g":[[0.25,1.126],[1.446,1.11]],"i":[[2.625,0.945],[3.64,0.921]],"a":[[4.631,0.3],[5.001,0.3],[5.371,0.3]],"h":[[5.741,0.268],[6.079,0.25]],"d":[[6.399,1.39],[7.859,1.4]],"b":[[9.329,0.464],[9.863,0.467],[10.401,0.464]],"n":11.03,"T":{"g":["딸깍… 딸깍…"],"t":["딱! 딱!"],"d":["부그르…"]}}}/*X*/;
const MV={b:new Map(),ld:new Set(),bad:{},vc:[],cd:{},ar:null,vi:{},tk:0,it:2,n:0};
/* 같은 소리 모음을 쓰는 것 */
const MVA={tent:'vine',cow:'cowk'},mvK=u=>{const k=MVA[u.k]||u.k;return MVX[k]?k:null};
/* 갈래마다: p 먼저 울릴 차례(클수록 중요), v 크기, c 같은 종류가 다시 낼 때까지(초), m 한꺼번에 몇까지 */
const MVW={g:{p:5,v:.95,c:1.1,m:2},i:{p:1,v:.5,c:4,m:1},a:{p:3,v:.72,c:.7,m:2},h:{p:2,v:.55,c:.45,m:1},d:{p:4,v:.9,c:.16,m:3},b:{p:0,v:.34,c:.9,m:2},L:{p:7,v:1.05,c:0,m:1}};
const MVB=6;/* 들고 있을 모음 수의 한도(보스가 부르는 것까지) */
/* 풀어 둔 소리는 24kHz 한 줄이라 1초에 96KB */
const mvDec=b=>{const C=AU.c;let D=C;try{D=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)}catch{}return new Promise((r,j)=>{const p=D.decodeAudioData(b,r,j);p&&p.catch&&p.catch(j)})};
async function mvLoad(k){if(!MVX[k]||MV.b.has(k)||MV.ld.has(k)||!AU.c||MV.bad[k]>performance.now())return;MV.ld.add(k);const a=MV.ar;
 try{const r=await fetch(sndU('mv_'+k+'.mp3'));if(!r.ok)throw 0;const b=await mvDec(await r.arrayBuffer());/* 지역을 떠난 뒤에 온 것은 버림 */if(MV.ar===a&&MV.set&&MV.set.has(k)){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.24|0);/* 앞머리 똑딱으로 빈틈을 맞춤 */let i=0,q=0;for(let x=0;x<n;x++)if(Math.abs(d[x])>q){q=Math.abs(d[x]);i=x}MV.b.set(k,{b,mk:i/b.sampleRate,t:performance.now()})}}catch{MV.bad[k]=performance.now()+20000}MV.ld.delete(k)}
/* 이 지역에서 만날 것들 */
function mvWant(){const A=G.m&&G.m.A,S=new Set(),add=k=>{k=MVA[k]||k;if(MVX[k])S.add(k)};if(!A||G.town)return S;if(A.boss){add(A.boss);const B=BOSS_[A.boss];for(const s of B&&B.sk||[])if(s.startsWith('summon:'))add(s.slice(7));if(A.boss==='imugi')add('tent')}for(const k of A.ms||[]){add(k);const M=MON[k];if(M&&M.res)for(const q of M.res.split(','))add(q)}for(const q of A.u||[])add(q[1]);return S}
function mvArea(){const m=G.on&&G.m||null;if(MV.ar!==m){MV.ar=m;MV.set=mvWant();for(const k of[...MV.b.keys()])if(!MV.set.has(k))MV.b.delete(k);for(const q of MV.vc)mvStop(q);MV.vc=[];MV.cd={};MV.talk=null}
 if(MV.set&&!MV.ld.size)for(const k of MV.set)if(!MV.b.has(k)&&!(MV.bad[k]>performance.now())){mvLoad(k);break}}
function mvStop(q,f=.03){try{q.g.gain.cancelScheduledValues(AU.c.currentTime);q.g.gain.setTargetAtTime(0,AU.c.currentTime,f);q.s.stop(AU.c.currentTime+f*5)}catch{}}
/* 소리 하나. 가깝고 중요한 것부터. 낸 소리를 돌려주고, 못 냈으면 null */
function mvPlay(u,w,seg,o={}){const C=AU.c,K=mvK(u);if(!K||!C||C.state!=='running'||AU.vs<=0)return null;const Q=MV.b.get(K);if(!Q)return null;const X=MVX[K],W=MVW[o.L?'L':w],t=C.currentTime,H=G.H;
 if(!seg){const L=X[w];if(!L||!L.length)return null;/* 잇달아 같은 것이 나오지 않게 */const q=K+w,n=L.length,p=MV.vi[q],i=n<2?0:p===undefined?rr(0,n-1):(p+1+rr(0,n-2))%n;MV.vi[q]=i;seg=L[i]}
 const dx=H&&u!==H?u.x-H.x:0,dz=H&&u!==H?u.z-H.z:0,d=Math.hypot(dx,dz),boss=u.boss===1;if(d>20&&!boss)return null;
 if(!o.L){const c=MV.cd,q=K+w;if(c[q]>t&&!boss)return 0;c[q]=t+W.c}
 const pr=W.p*10+(boss?60:u.rk>=2?15:0)-d;MV.vc=MV.vc.filter(q=>q.e>t);/* 한 요괴는 한 번에 한 목소리 */
 if(w!=='b'){const q=MV.vc.find(q=>q.u===u&&q.w!=='b');if(q){if(w!=='d'&&(q.L||q.p>=pr+8))return 0;if(!(w==='d'&&o.L))mvStop(q)}}
 const same=MV.vc.filter(q=>q.w===(o.L?'L':w));if(same.length>=W.m&&!boss){const q=same.reduce((a,b)=>a.p<b.p?a:b);if(q.p>=pr)return 0;mvStop(q);MV.vc.splice(MV.vc.indexOf(q),1)}
 const mx=TOUCH?4:6;if(MV.vc.length>=mx){const q=MV.vc.reduce((a,b)=>a.p<b.p?a:b);if(q.p>=pr)return 0;mvStop(q);MV.vc.splice(MV.vc.indexOf(q),1)}
 const s=C.createBufferSource(),g=C.createGain(),N=[s,g],r=(o.L?rf(.985,1.015):rf(.94,1.06)*(boss?1:Math.pow(u.sc&&u.M&&u.M.m&&u.M.m.sc?u.M.m.sc/u.sc:1,.5)))*(u.rk>=2&&!boss?.93:1);s.buffer=Q.b;s.playbackRate.value=r;
 let v=W.v*(o.v===undefined?1:o.v)*(boss?1.12:1)*rf(.92,1.04)/(1+d*(boss?.03:.085));/* 여럿이 함께 내면 조금씩 줄임 */v/=1+MV.vc.length*.09;const at=t+(o.at||0),dur=seg[1]/r;g.gain.setValueAtTime(v,at);let q=s;
 if(d>7&&!boss){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(1700,8200-(d-7)*480);q.connect(f);q=f;N.push(f)}q.connect(g);let e=g;const pan=clamp((dx*CAMD.cs-dz*CAMD.sn)*.075,-.8,.8);if(pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=boss?pan*.5:pan;g.connect(p);e=p;N.push(p)}e.connect(AU.s);
 /* 굴과 방에서는 울림. 멀수록 더 */const in_=G.m&&G.m.thm&&G.m.thm.in?.16:.025;if(AU.rs){const a=C.createGain();a.gain.value=(in_+d*.006)*AU.vs;e.connect(a);a.connect(AU.rs);N.push(a)}
 s.onended=()=>{for(const n of N)try{n.disconnect()}catch{}};s.start(at,Math.max(0,Q.mk+seg[0]-.004),seg[1]+.02);const R={s,g,u,w:o.L?'L':w,L:!!o.L,p:pr,e:at+dur};MV.vc.push(R);MV.n++;
 /* 우두머리의 말에는 음악이 비켜 줌 */if(o.L&&u.boss){const q=AU.dk.gain;q.cancelScheduledValues(t);q.setTargetAtTime(.5,at,.09);q.setTargetAtTime(1,at+dur+.15,.4)}return R}
/* 종류에 맞는 말 하나. 말과 글은 늘 같은 줄 */
const mvLine=(u,w)=>{const K=mvK(u),T_=K&&MVX[K].T;if(!T_)return null;let L=T_[w];if(!L){w=w==='m'?'t':w==='w'?'t':'g';L=T_[w]}if(!L)return null;const q=K+'T'+w,n=L.length,p=MV.vi[q],i=n<2?0:p===undefined?rr(0,n-1):(p+1+rr(0,n-2))%n;MV.vi[q]=i;u.vL=[w,i,L[i]];return L[i]};
/* 말풍선이 뜰 때 그 글을 소리로. 냈으면 1 */
function mvSay(u,t,o){const q=u.vL;if(!q||q[2]!==t)return 0;u.vL=null;const K=mvK(u),L=MVX[K].L,g=L&&L[q[0]]&&L[q[0]][q[1]],now=AU.c?AU.c.currentTime:0;if(!g){/* 말 못 하는 것은 글에 맞는 울음 */return mvPlay(u,q[0]==='t'?'a':q[0]==='w'?'g':q[0],null,{v:.95})?1:0}
 const big=u.boss||u.rk>=3,cur=MV.talk;/* 말은 한 번에 하나만. 우두머리와 이름난 것은 끼어듦 */if(cur&&cur.e>now&&cur.u!==u&&!big)return 0;if(cur&&cur.e>now&&big)mvStop(cur);let at=0;if(u.dead){/* 비명이 먼저, 마지막 말은 그 뒤에 */const c=MV.vc.find(x=>x.u===u&&x.w==='d'&&x.e>now);if(c)at=Math.min(1.5,(c.e-now)*.7);else u.vD=now+g[1]}
 const r=mvPlay(u,q[0],g,{L:1,at,v:u.boss?1.15:1});if(r){MV.talk=r;G.tkT=Math.max(G.tkT||0,G.t+g[1]+rf(.8,1.8));/* 媛숈? 留먯쓣 ?먭씀 ?ｌ? ?딄쾶 ?몄쓣 ?ㅼ엫 */G.tkN=Math.max(G.tkN||0,g[1]+(u.boss?rf(2.5,5):rf(4,8)))}return r?at+g[1]:0}
/* vox 가 먼저 부름: 냈거나(일부러 참았거나) 하면 1 */
function mvVox(u,w,v){const K=mvK(u);if(!K||!MV.b.has(K))return 0;if(w==='d'&&AU.c&&u.vD>AU.c.currentTime)return 1;mvPlay(u,w==='t'?'a':w,null,{v:Math.min(1.15,.6+v*.5)});return 1}
/* 덤비는 기합과 맞는 소리 */
{const f=mAct;mAct=function(u,an,T,at,fn){f(u,an,T,at,fn);if(u.side===1&&!u.pet&&Math.random()<(u.boss?.75:.5))mvPlay(u,'a')}}
{const f=hurt;hurt=function(u,D,src,o){const a=u&&u.hp,r=f(u,D,src,o);if(u&&u!==G.H&&u.side===1&&!u.dead&&r>0&&a-u.hp>u.mhp*(u.boss?.012:.07)&&Math.random()<(u.boss?.3:.55))mvPlay(u,'h');return r}}
/* 가까운 것들의 혼잣소리와 몸 움직이는 소리 */
function mvTick(dt){if((MV.tk-=dt)<=0){MV.tk=.5;mvArea()}const H=G.H;if(G.town||G.paused||!H||H.dead||!MV.b.size)return;if((MV.it-=dt)>0)return;MV.it=rf(.28,.6);
 const P=[];for(const u of G.act_||[]){if(u.und||u.dead||u.under0||u.side!==1)continue;const d=dst(u,H);if(d<13)P.push([d*rf(.7,1.3),u])}if(!P.length)return;P.sort((a,b)=>a[0]-b[0]);const u=P[0][1],mv=u.an==='run'||u.an==='walk'||u.M.m.k==='bird'||u.M.m.k==='ghost';
 if(mv&&Math.random()<.62)mvPlay(u,'b',null,{v:u.an==='run'?1:.75});else if(Math.random()<(u.wake?.12:.4)){const q=P[Math.min(P.length-1,rr(0,2))][1];mvPlay(q,'i')}}
/* 시험용 */const mvDump=()=>({n:MV.n,bufs:[...MV.b.keys()],MB:+([...MV.b.values()].reduce((a,q)=>a+q.b.length*4,0)/1048576).toFixed(2),live:MV.vc.filter(q=>AU.c&&q.e>AU.c.currentTime).length});
