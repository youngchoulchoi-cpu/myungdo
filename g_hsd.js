'use strict';
/* ══ 때리고 맞는 소리 (HSD) ══ 모두 오류를 내지 않고, 소리 모음을 아직 못 받았으면 g_snd.js 의 옛 소리로 대신함.
   HSD.hit(o)    적이 맞음. crit:1 이면 치명타(HSD.crit(o) 와 같음)
   HSD.kill(o)   적이 죽음. 잇달아 죽인 수와 북·장구·징은 스스로 셈
   HSD.hurt(o)   주인공이 맞음(power = 피해/내 최대 체력)   HSD.block(o) 막음   HSD.miss(o) 빗나감
   HSD.swing(t,hv)  t 초 뒤에 닿을 휘두름의 바람 소리(hv 무거운 것)   HSD.peak(x,z,pw,el) 큰 기술의 가장 센 순간
   HSD.multi(n,x,z) 잇달아 n 마리째 쓰러뜨림(kill 이 부름)
   o = {u, src, D, weapon, material, el, power, crit, over, x, z, pet, melee}   모두 안 적어도 됨
     u 맞은 적(주면 material·x·z·몸집을 스스로 앎)   weapon blade axe blunt spear arrow claw fist spell   material flesh bone iron stone wood ghost shell
     el phys fire cold ltn pois mag holy   power 0~1 (피해/최대 체력)   over 넘친 피해/최대 체력
   소리 하나 = 무기 머리 + 맞은 재질 + 배를 치는 낮은 소리 + 속성. 조각은 snd/hsd.mp3, 만드는 틀은 tools/snd/hsd.py (아래 표도 그것이 채움. 손으로 고치지 않기)
   같은 때 여럿이 맞으면 하나로 묶고, 자리가 모자라면 멀고 약한 것부터 뺌. 요괴 목소리(g_mvo.js)와는 길이 다름: 목소리는 AU.s, 때리는 소리는 제 길(hb) */
const HSX=/*HSX*/{"blade":[[0.2995,0.3],[0.6444,0.3],[0.9894,0.3],[1.3344,0.3],[1.6794,0.3]],"axe":[[2.0244,0.34],[2.4094,0.34],[2.7944,0.34],[3.1794,0.34]],"blunt":[[3.5644,0.34],[3.9493,0.34],[4.3343,0.34],[4.7193,0.34]],"spear":[[5.1043,0.27],[5.4193,0.27],[5.7343,0.27],[6.0493,0.27]],"arrow":[[6.3643,0.32],[6.7293,0.32],[7.0942,0.32],[7.4592,0.32]],"claw":[[7.8242,0.27],[8.1392,0.27],[8.4542,0.27],[8.7692,0.27]],"fist":[[9.0842,0.26],[9.3892,0.26],[9.6941,0.26],[9.9991,0.26]],"flesh":[[10.3041,0.42],[10.7691,0.42],[11.2341,0.42],[11.6991,0.42],[12.1641,0.42]],"bone":[[12.6291,0.42],[13.0941,0.42],[13.559,0.42],[14.024,0.42]],"iron":[[14.489,0.66],[15.194,0.66],[15.899,0.66],[16.604,0.66]],"stone":[[17.309,0.52],[17.874,0.52],[18.439,0.52],[19.0039,0.52]],"wood":[[19.5689,0.44],[20.0539,0.44],[20.5389,0.44],[21.0239,0.44]],"ghost":[[21.5089,0.72],[22.2739,0.72],[23.0389,0.72],[23.8039,0.72]],"shell":[[24.5688,0.42],[25.0338,0.42],[25.4988,0.42],[25.9638,0.42]],"ps":[[26.4288,0.28],[26.7538,0.28]],"pm":[[27.0788,0.42],[27.5438,0.42],[28.0088,0.42]],"pb":[[28.4737,0.75],[29.2687,0.75]],"efire":[[30.0637,0.62],[30.7287,0.62],[31.3937,0.62]],"ecold":[[32.0587,0.58],[32.6837,0.58],[33.3087,0.58]],"eltn":[[33.9337,0.4],[34.3786,0.4],[34.8236,0.4]],"epois":[[35.2686,0.58],[35.8936,0.58],[36.5186,0.58]],"emag":[[37.1436,0.7],[37.8886,0.7],[38.6336,0.7]],"crit":[[39.3785,0.95],[40.3735,0.95],[41.3685,0.95],[42.3635,0.95]],"kphys":[[43.3585,0.92],[44.3235,0.92],[45.2885,0.92],[46.2535,0.92]],"kbig":[[47.2185,1.7],[48.9634,1.7]],"kfire":[[50.7084,1.5],[52.2534,1.5]],"kcold":[[53.7984,1.25],[55.0934,1.25],[56.3884,1.25]],"kltn":[[57.6834,1.05],[58.7784,1.05]],"kpois":[[59.8734,1.35],[61.2683,1.35]],"kbone":[[62.6633,1.1],[63.8083,1.1],[64.9533,1.1]],"kghost":[[66.0983,1.45],[67.5933,1.45]],"kiron":[[69.0883,1.05],[70.1833,1.05]],"krock":[[71.2783,1.15],[72.4732,1.15]],"kwood":[[73.6682,1.0],[74.7132,1.0]],"buk":[[75.7582,0.75],[76.5532,0.75],[77.3482,0.75]],"kung":[[78.1432,0.5],[78.6882,0.5]],"deok":[[79.2332,0.34],[79.6181,0.34],[80.0031,0.34]],"jing":[[80.3881,2.6]],"kk":[[83.0331,0.55],[83.6281,0.55]],"hbody":[[84.2231,0.46],[84.7281,0.46],[85.2331,0.46],[85.738,0.46]],"hiron":[[86.243,0.5],[86.788,0.5],[87.333,0.5],[87.878,0.5]],"hbig":[[88.423,0.95],[89.418,0.95]],"heart":[[90.413,0.62]],"biron":[[91.078,0.82],[91.9429,0.82],[92.8079,0.82],[93.6729,0.82]],"bwood":[[94.5379,0.56],[95.1429,0.56],[95.7479,0.56],[96.3529,0.56]],"miss":[[96.9579,0.27],[97.2729,0.27],[97.5878,0.27],[97.9028,0.27]],"slt":[[98.2178,0.24],[98.5028,0.24],[98.7878,0.24],[99.0728,0.24]],"shv":[[99.3578,0.36],[99.7628,0.36],[100.1678,0.36],[100.5727,0.36]]}/*X*/;
const HSD=(()=>{
const X={n:0,drop:0},V=[],last={},EA={phys:0,fire:'efire',cold:'ecold',ltn:'eltn',pois:'epois',mag:'emag',holy:'emag'},WA={hand:'fist',armour:'iron'};
let B=null,mk=0,hb=null,hf,hg,vs=-1,ld=0;
const K={n:0,t:-9,nx:0,jg:-9,top:0},M={t:-9,n:0,d:0},P={crit:-9,hurt:-9,gr:-9,block:-9,miss:-9,ph:0};
/* ── 받기와 길 ── */
async function load(){if(B||ld||!HSX.hit&&!HSX.flesh||!AU.c)return;ld=1;for(let k=0;k<3&&!B;k++)try{const r=await fetch(sndU('hsd.mp3'));if(!r.ok)throw 0;const a=await r.arrayBuffer(),hz=TOUCH?32000:44100;let D=AU.c;try{D=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,hz)}catch{}
  const b=await new Promise((r,j)=>{const p=D.decodeAudioData(a,r,j);p&&p.catch&&p.catch(j)}),d=b.getChannelData(0),n=b.sampleRate*.2;/* 맨 앞 똑딱으로 압축이 만든 빈틈을 맞춤 */let i=0,q=0;for(let x=0;x<n;x++)if(Math.abs(d[x])>q){q=Math.abs(d[x]);i=x}mk=i/b.sampleRate;B=b}catch{await new Promise(r=>setTimeout(r,2000*(k+1)))}ld=0}
function bus(){if(hb&&X.c===AU.c)return 1;const C=AU.c;if(!C||!AU.lim||!AU.out)return 0;X.c=C;V.length=0;K.nx=0;K.jg=-9;for(const k in P)P[k]=-9;P.ph=0;hb=C.createGain();const c=C.createDynamicsCompressor();c.threshold.value=-9;c.knee.value=6;c.ratio.value=5;c.attack.value=.006;c.release.value=.09;hb.connect(c);/* 넘치는 꼭대기를 자르지 않고 둥글게 눌러 꽉 찬 소리로. 들어오는 것의 네 배까지 받음 */const a4=C.createGain(),w=C.createWaveShaper(),q=new Float32Array(2049);a4.gain.value=.25;for(let i=0;i<2049;i++){const x=(i-1024)/256,y=Math.abs(x);q[i]=Math.sign(x)*(y<.5?y:.5+.4*Math.tanh((y-.5)/.4))}w.curve=q;if(!TOUCH)w.oversample='2x';c.connect(a4);a4.connect(w);w.connect(AU.out);
 /* 다른 소리들(기술·목소리·음악)은 이 길을 지나 크게 맞으면 잠깐 먹먹해지고 치명타 앞에서 숨을 멈춤 */hf=C.createBiquadFilter();hf.type='lowpass';hf.Q.value=.5;hf.frequency.value=20000;hg=C.createGain();hf.connect(hg);hg.connect(AU.lim);for(const a of[AU.s,AU.dk]){try{a.disconnect(AU.lim)}catch{}a.connect(hf)}vs=-1;return 1}
const ok=()=>{const C=AU.c;return B&&C&&C.state==='running'&&AU.vs>0&&bus()};
const vol=()=>{if(vs!==AU.vs){vs=AU.vs;hb.gain.value=vs*1.12}};
/* 잇달아 같은 조각이 나오지 않게(넷이 넘으면 지난 둘을 피함) */
const pickV=k=>{const n=HSX[k].length,l=last[k]||(last[k]=[-1,-1]);if(n<2)return 0;let i,c=0;do i=Math.random()*n|0;while(c++<12&&(i===l[0]||n>3&&i===l[1]));l[1]=l[0];l[0]=i;return i};
const quiet=(q,t,f=.012)=>{try{q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,f);for(const s of q.S)s.stop(t+f*6)}catch{}};
/* L = [[조각, 크기, 높낮이, 늦게]…]. pr 클수록 먼저 */
function play(L,o){if(!ok())return null;vol();const C=AU.c,t=C.currentTime,H=G.H;let v=o.v===undefined?1:o.v,pan=o.pan||0,far=0;
 if(o.x!==undefined&&H&&!o.me){const dx=o.x-H.x,dz=o.z-H.z;far=Math.hypot(dx,dz);if(far>20)return null;v/=1+far*.085;pan=clamp((dx*CAMD.cs-dz*CAMD.sn)*.075,-.75,.75)}
 const pr=(o.pr||0)+v*8-far*.6;for(let i=V.length;i--;)if(V[i].e<t)V.splice(i,1);
 const mx=TOUCH?16:30;let n=L.length;for(const q of V)n+=q.S.length;while(n>mx){let w=null;for(const q of V)if(!w||q.pr-(t-q.t)*14<w.pr-(t-w.t)*14)w=q;if(!w||w.pr-(t-w.t)*14>pr){X.drop++;return null}quiet(w,t);n-=w.S.length;V.splice(V.indexOf(w),1)}
 const g=C.createGain(),N=[g],S=[];g.gain.value=v;let e=t,a=g,rest=L.length;
 if(far>9){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(2200,11000-(far-9)*800);g.connect(f);a=f;N.push(f)}
 if((pan||o.sweep)&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;if(o.sweep){p.pan.setValueAtTime(-o.sweep,t);p.pan.linearRampToValueAtTime(o.sweep,t+.2)}a.connect(p);a=p;N.push(p)}a.connect(hb);
 if(AU.rs&&G.m&&G.m.thm&&G.m.thm.in&&!G.town&&!o.dry){const r=C.createGain();r.gain.value=.2*AU.vs;a.connect(r);r.connect(AU.rs);N.push(r)}
 const done=()=>{if(--rest<=0)for(const x of N)try{x.disconnect()}catch{}};
 for(const[k,gv,rt=1,dl=0,off=0]of L){const s=C.createBufferSource(),q=C.createGain(),[at,d]=HSX[k][pickV(k)],r=rt*(o.fix?1:rf(.945,1.06));s.buffer=B;s.playbackRate.value=r;q.gain.value=gv*(o.fix?1:rf(.88,1.06));s.connect(q);q.connect(g);N.push(q);s.onended=done;s.start(t+dl,Math.max(0,mk+at+off),Math.max(.02,d-off)+.01);S.push(s);e=Math.max(e,t+dl+(d-off)/r)}
 const q={g,S,v,pr,t,e};V.push(q);X.n++;return q}
/* 음악이 비켜 줌 */
const duck=(k,w=.12)=>{const t=AU.c.currentTime,q=AU.dk.gain;q.cancelScheduledValues(t);q.setTargetAtTime(1-k,t,.01);q.setTargetAtTime(1,t+w,.2)};
/* 아주 짧은 숨멎음: 남의 소리와 앞선 타격의 꼬리를 끊었다가 놓음 */
const gap=(k,w)=>{const t=AU.c.currentTime,q=hg.gain;q.cancelScheduledValues(t);q.setTargetAtTime(k,t,.0012);q.setTargetAtTime(1,t+w,.07);for(const a of V){try{a.g.gain.setTargetAtTime(a.v*.25,t,.002)}catch{}}};
const muffle=()=>{const t=AU.c.currentTime,f=hf.frequency,q=hg.gain;f.cancelScheduledValues(t);f.setTargetAtTime(520,t,.010);f.setTargetAtTime(20000,t+.2,.16);q.cancelScheduledValues(t);q.setTargetAtTime(.55,t,.008);q.setTargetAtTime(1,t+.2,.1)};
/* ── 무엇으로 무엇을 ── g_jui.js 와 같은 답을 씀 */
const wkOf=o=>{let w=o.weapon;if(!w)w=typeof JUI!=='undefined'&&JUI.wk?JUI.wk(o.src,o.D,o):'blade';w=WA[w]||w;const me=!o.src||o.src===G.H;if(me&&w!=='spell'&&!o.weapon&&!G.form){if(VFX.sk&&VFX.sk.kick&&o.melee)w='fist';else if(w==='blade'&&/^(axe|pole)$/.test(G.S&&G.S.ty||''))w='axe'}return HSX[w]?w:w==='spell'?w:'blade'},
 mtOf=o=>{let m=o.material||(typeof JUI!=='undefined'&&JUI.mat&&o.u?JUI.mat(o.u):'flesh');m=WA[m]||m;return HSX[m]?m:'flesh'},
 xz=o=>{if(o.x===undefined&&o.u){o.x=o.u.x;o.z=o.u.z}return o},
 /* 물건의 가벼운 속성 피해는 소리에 얹지 않고, 눈에 띌 때만 */elOf=o=>{if(o.el||!o.D)return o.el||'phys';let e='phys',v=(o.D.phys||0)*.25;for(const k of['fire','cold','ltn','pois','mag'])if(o.D[k]>v&&!(o.u&&o.u!==G.H&&resOf(o.u,EK.indexOf(k))>=100)){v=o.D[k];e=k}return e},
 sz=u=>u?Math.pow(1/clamp(u.sc||1,.6,2.6),.22):1;
X.hit=(o={})=>{try{if(o.crit)return X.crit(o);xz(o);if(!ok())return sfx('hit',o.pet?.5:.9,o.u);const t=AU.c.currentTime,w=wkOf(o),m=mtOf(o),el=EA[elOf(o)],p=clamp01(o.power===undefined?.1:o.power),r=sz(o.u);
 /* 잦을수록 가볍게: 쉬지 않고 때리는 기술이 소음이 되지 않게 */M.d=Math.max(0,M.d-(t-M.t)*7);
 if(t-M.t<.032&&t>=M.t){if(++M.n>2)return;M.d+=.4;return play([[m,.8,r,.010*M.n+rf(0,.008)]],{x:o.x,z:o.z,v:(o.pet?.3:.42),pr:1})}
 M.t=t;M.n=0;M.d=Math.min(6,M.d+1);const hv=/axe|blunt|fist/.test(w),b=p+(hv?.1:0),L=[],ez=1/(1+Math.max(0,M.d-2)*.11);
 if(w!=='spell')L.push([w,.95]);L.push([m,w==='spell'?.5:.8,r,w==='spell'?0:rf(.001,.003)]);if(el)L.push([el,w==='spell'?.95:.5,1]);
 if(!o.pet)L.push(b>.4?['pb',.95,r]:b>.13?['pm',.85,r]:['ps',.75,r]);
 play(L,{x:o.x,z:o.z,v:(o.pet?.4:1.2+.42*Math.sqrt(Math.min(1,p*1.6)))*ez,pr:o.pet?0:3+p*4})}catch(e){fxErr(e)}};
X.crit=(o={})=>{try{xz(o);if(!ok())return sfx('crit',1,o.u);const t=AU.c.currentTime,w=wkOf(o),m=mtOf(o),el=EA[elOf(o)],p=clamp01(o.power||.2),r=sz(o.u),lt=t-P.crit<.16&&t>=P.crit,d=lt?0:.011;if(t-P.crit<.035&&t>=P.crit)return;P.crit=t;M.t=t;M.n=0;if(!lt){gap(.10,.010);duck(.28,.12)}
 const L=[['crit',lt?.7:1.05,Math.sqrt(r),d]];if(w!=='spell')L.push([w,.5,1,d]);if(m!=='flesh')L.push([m,.55,r,d]);if(el)L.push([el,.5,1,d+.006]);play(L,{x:o.x,z:o.z,v:lt?.95:1.4+.3*Math.min(1,p*1.5),pr:12})}catch(e){fxErr(e)}};
const KM={flesh:'kphys',shell:'kphys',bone:'kbone',iron:'kiron',stone:'krock',wood:'kwood',ghost:'kghost'},KE={fire:'kfire',cold:'kcold',ltn:'kltn',pois:'kpois',mag:'kghost',holy:'kghost'};
X.kill=(o={})=>{try{xz(o);const u=o.u;if(!ok())return u?killSnd(u):0;const t=AU.c.currentTime,w=wkOf(o),m=mtOf(o),e=elOf(o),big=u&&(u.boss||u.rk>=2||u.M&&u.M.big),ov=Math.min(1,o.over||0),r=sz(u)*(big?.94:1),L=[];
 if(o.crit)X.crit({...o,el:'phys'});
 /* 얼어 죽은 몸은 0.17초 버티다 깨짐(g_jui.js 의 모습과 같은 때) */const fz=e==='cold'&&u&&!u.boss&&u.rk<3&&!u.pet?.165:0;if(fz)L.push(['ecold',.7,.92]);
 L.push([KE[e]||KM[m],.95,r,fz]);if(big)L.push(['kbig',.9,r]);else L.push(['pb',.6+ov*.3,r,fz]);if(w!=='spell'&&!o.crit)L.push([w,.7]);if(m==='shell')L.push(['shell',.7,r,.03]);else if(KE[e]&&/bone|iron|stone|wood/.test(m))L.push([KM[m],.45,r,fz+.05]);
 const near=t-K.at<.045&&t>=K.at;K.at=t;K.c=near?K.c+1:1;
 if(K.c<4||big)play(near&&!big?L.slice(fz?1:0,fz?2:1):L,{x:o.x,z:o.z,v:(near?.6:1.12+ov*.25)*(big?1.12:1),pr:big?20:8+ov*3});if(big)duck(u.boss?.5:.34,.3);
 if(!o.pet){if(G.t-K.t>1.7||G.t<K.t)K.n=K.top=0;K.t=G.t;K.n++;X.multi(K.n,o.x,o.z)}}catch(e){fxErr(e)}};
/* 잇달아 쓰러뜨릴수록 장단이 쌓임: 덕 쿵 덕덕 → 3 북 → 6 꽹과리와 북 → 10 징 → 15 징과 큰북. 한 칸(0.086초)에 한 점만 */
X.multi=(n,x,z)=>{try{if(n<2||!ok())return;const t=AU.c.currentTime;let q=Math.max(t,K.nx);if(q-t>.28||K.nx-t>1)q=t;const dl=q-t,i=Math.min(n,16),up=Math.pow(2,Math.min(12,i-2)*.055),g=.3+i*.025;if(K.nx-t>.2&&n%5&&![3,6,10,15].includes(n))return;K.nx=q+.086;
 const jg=t-K.jg>3.4||t<K.jg,L=[];
 if(n===3)L.push(['buk',.95,1,dl],['deok',.6,1.05,dl+.086]);
 else if(n===6)L.push(['buk',1,1.07,dl],['kk',.5,1,dl],['deok',.5,1.1,dl+.086],['buk',.9,1.12,dl+.172]);
 else if(n===10||n===15||n>15&&n%10===0){L.push(['buk',1.1,n>10?.88:1,dl],['kk',.55,1.04,dl+.086],['buk',1,1.19,dl+.172]);if(jg){K.jg=t;L.push(['jing',n>10?1:.85,n>10?.94:1,dl]);duck(.35,.5)}}
 else if(n%5===0)L.push(['buk',.95,up,dl],['kk',.35,up,dl]);else if(n%2)L.push(['kung',.8,up,dl]);else L.push(['deok',.66,up,dl]);
 if(L.length>1)K.nx=q+.26;play(L,{v:Math.min(.76,g+(L.length>1?.14:0)),pr:L.length>2?30:10,fix:1,dry:1})}catch(e){fxErr(e)}};
/* ── 내가 맞음 ── */
const side=o=>{const s=o.src,H=G.H;if(!s||s.x===undefined||!H||s===H)return 0;const dx=s.x-H.x,dz=s.z-H.z,l=Math.hypot(dx,dz)||1;return clamp((dx*CAMD.cs-dz*CAMD.sn)/l*.72,-.72,.72)};
const eqOf=k=>{const c=G.c,i=c&&c.eq&&c.eq[k==='s'?'s'+(c.ws+1):k];return i?itMat(i):0};
X.hurt=(o={})=>{try{const k=clamp01(o.power||.05);if(!ok())return sfx('hurt',.6+k*2.2);const t=AU.c.currentTime;if(t-P.hurt<.075&&t>=P.hurt&&!(k>P.hk*1.6))return;P.hurt=t;P.hk=k;const big=k>.13,a=!G.form&&eqOf('armor')==='mail',el=EA[elOf(o)],w=o.src&&o.src.side===1?wkOf(o):0,ph=!o.D||o.D.phys>0,L=[];
 if(big){muffle();duck(.4,.22);L.push(['hbig',1]);if(a)L.push(['hiron',.55])}else L.push([a?'hiron':'hbody',ph?.95:.55]);if(ph&&w&&w!=='spell')L.push([w,.34]);if(el)L.push([el,.6]);
 play(L,{me:1,pan:side(o),v:.78+Math.min(.5,k*2.6),pr:14+k*10});/* 숨이 턱 막히는 소리는 있던 목소리로 */if(k>.07&&t-P.gr>1){P.gr=t;sfx('grunt',Math.min(1,.5+k*1.6))}}catch(e){fxErr(e)}};
X.block=(o={})=>{try{if(!ok())return sfx('block');const t=AU.c.currentTime;if(t-P.block<.06&&t>=P.block)return;P.block=t;const s=eqOf('s'),w=o.src&&o.src.M?wkOf(o):0,L=[[s==='wood'?'bwood':'biron',1],['pm',.6]];if(w&&w!=='spell')L.push([w,.3]);play(L,{me:1,pan:side(o)*.8,v:1.5,pr:13})}catch(e){fxErr(e)}};
X.miss=(o={})=>{try{if(!ok())return;const t=AU.c.currentTime;if(t-P.miss<.5&&t>=P.miss)return;P.miss=t;play([['miss',1]],{me:1,sweep:(Math.random()<.5?-1:1)*.85,v:.8,pr:4})}catch(e){fxErr(e)}};
/* 바람 소리의 가장 센 곳이 닿는 순간 바로 앞에 오게 */
X.swing=(at=0,hv)=>{try{if(!ok())return sfx('swing',.6);if(hv===undefined)hv=/^(axe|pole|mace|ham|staff|scep)/.test(G.S&&G.S.ty||'');const k=hv?'shv':'slt',pk=hv?.215:.140,d=at-pk;play([[k,1,rf(.96,1.1),Math.max(0,d),Math.max(0,-d)]],{me:1,v:hv?.7:.6,pr:2})}catch(e){fxErr(e)}};
X.peak=(x,z,pw=.5,el='phys')=>{try{if(!ok())return;pw=clamp01(pw);const L=[['pb',.95,1.06-pw*.26]],e=EA[el];if(pw>.45&&e)L.push([e,.5,.85]);if(pw>=.8)L.push(['kbig',.55,.9]);if(pw>=.55)duck(.15+pw*.25,.2);play(L,{x,z,v:.45+pw*.5,pr:6+pw*8})}catch(e){fxErr(e)}};
/* 낮은 체력: 화면 가장자리 맥박(g_jui.js)과 같은 때에 작게 */
X.tick=()=>{if(!hb)return;vol();const H=G.H,S=G.S,J_=typeof JUI!=='undefined'&&JUI._&&JUI._.VG;if(!J_||!H||H.dead||G.paused||G.town||!S)return;const p=J_.ph,lo=clamp01(1-H.hp/S.mhp/.30);if(lo>0&&P.ph<.06&&p>=.06)play([['heart',1]],{me:1,v:.5+.45*lo,pr:5,dry:1});P.ph=p};
/* g_sfn.js 가 같은 판단을 씀 */X.of={wk:wkOf,mt:mtOf,el:elOf,xz,sz,side,eq:eqOf};X.load=load;X.stat=()=>{const t=AU.c?AU.c.currentTime:0;return{n:X.n,drop:X.drop,live:V.filter(q=>q.e>t).length,src:V.filter(q=>q.e>t).reduce((a,q)=>a+q.S.length,0),MB:B?+(B.length*4/1048576).toFixed(1):0,mk}};
return X})();
{const f=sndLoad;sndLoad=async function(){await f();HSD.load()}}
{const f=fxTick;fxTick=function(dt){f(dt);try{HSD.tick()}catch(e){fxErr(e)}}}
