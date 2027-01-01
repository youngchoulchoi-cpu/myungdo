'use strict';
/* 소리: snd/sfx.mp3(효과음 모음)와 snd/m_*.mp3(관현악 배경음악). 만드는 틀은 tools/snd.
   파일을 아직 못 받았거나 받지 못하면 효과음은 아래 SND 가 그 자리에서 만들어 대신하고 음악은 조용히 둠 */
const SDX=/*SDX*/{},SDV=/*SDV*/{};if(SDX.laugh){SDX.laughf=[SDX.laugh[0]];SDX.laughm=[SDX.laugh[1]]}
const AU={c:null,B:null,mk:0,vc:[],mb:{},mw:{},cur:null,vs:.8,vm:.5,last:{},th:'',nx:0,k:0,war:0};
try{const o=JSON.parse(localStorage.getItem('mdo.opt')||'{}');if(o.vs!==undefined)AU.vs=o.vs;if(o.vm!==undefined)AU.vm=o.vm}catch{}
function audioOn(){if(AU.c){if(AU.c.state!=='running'&&AU.c.state!=='closed')AU.c.resume().catch(()=>0);return}try{const C=AU.c=new(window.AudioContext||window.webkitAudioContext)();const lim=C.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=9;lim.ratio.value=9;lim.attack.value=.002;lim.release.value=.12;{/* 겹친 소리가 찢어지지 않게 끝을 둥글게 눌러 줌 */const w=AU.out=C.createWaveShaper(),q=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i-512)/512*1,a=Math.abs(x);q[i]=Math.sign(x)*(a<.7?a:.7+.27*Math.tanh((a-.7)/.27))}w.curve=q;AU.lim=lim;lim.connect(w);w.connect(C.destination)}setTimeout(sxInit,600);AU.s=C.createGain();AU.m=C.createGain();AU.dk=C.createGain();AU.s.gain.value=AU.vs;AU.m.gain.value=AU.vm;AU.s.connect(lim);AU.m.connect(AU.dk);AU.dk.connect(lim);sndLoad();const n=C.sampleRate*2,b=AU.nb=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 /* 울림 */const L=C.sampleRate*2.4|0,ib=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const q=ib.getChannelData(c);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}AU.rv=C.createConvolver();AU.rv.buffer=ib;const g=C.createGain();g.gain.value=.5;AU.rv.connect(g);g.connect(AU.m);const g2=C.createGain();g2.gain.value=.22;AU.rs=C.createGain();AU.rs.connect(AU.rv);C.resume&&C.resume().catch(()=>0)}catch{AU.c=null}}
const sT=(f0,f1,d,v,ty='sine',at=.004,dl=0,to)=>{const C=AU.c,t=C.currentTime+dl,o=C.createOscillator(),g=C.createGain();o.type=ty;o.frequency.setValueAtTime(Math.max(20,f0),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(to||AU.o);o.start(t);o.stop(t+d+.03)};
const sN=(f0,f1,d,v,q=1,ty='bandpass',at=.004,dl=0,to)=>{const C=AU.c,t=C.currentTime+dl,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AU.nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(to||AU.o);s.start(t,Math.random()*1.5);s.stop(t+d+.03)};
const sM=(b,v,d,dl=0)=>[1,2.76,5.4,8.9].forEach((k,i)=>sT(b*k*rf(.99,1.01),b*k*.995,d/(1+i*.6),v/(1+i*1.4),'sine',.002,dl));
const SND={
hit(){sN(rf(700,1000),240,.13,.55,.8);sT(150,55,.14,.55,'triangle');sN(3200,1800,.05,.2,2)},
swing(){sN(rf(500,700),rf(1500,2100),.16,.26,1.4,'bandpass',.06)},
die(){sT(rf(190,240),60,.5,.22,'sawtooth',.03);sN(500,140,.5,.4,.8);sN(200,80,.22,.4,1,'lowpass',.01,.35)},
hdie(){sT(300,50,1.5,.4,'sawtooth',.05);sT(98,49,2.4,.5,'sine');sN(400,60,1.4,.4,.7)},
grunt(){sT(rf(170,210),110,.17,.28,'sawtooth',.01);sN(700,300,.12,.18,2)},
growl(){sT(rf(95,130),58,.6,.34,'sawtooth',.08);sN(260,130,.6,.45,3,'bandpass',.08)},
cast(){sT(420,1100,.25,.13,'sine',.05);sN(1500,4200,.28,.13,2,'bandpass',.09)},
bow(){sT(260,120,.1,.32,'triangle');sN(2600,900,.16,.3,1.2)},
smash(){sT(110,34,.45,.9,'sine');sN(420,90,.4,.7,.6)},
boom(){sT(95,28,.8,1,'sine');sN(900,60,.9,.8,.5,'lowpass');sN(2600,400,.25,.3,.8)},
fire(){sN(400,1100,.5,.45,.7,'bandpass',.08);sN(180,90,.5,.3,.7,'lowpass')},
ice(){for(let i=0;i<5;i++)sT(rf(2200,4800),rf(1800,3600),rf(.12,.35),.09,'triangle',.002,i*.03);sN(5200,2600,.3,.24,1.6)},
ltn(){sN(5200,260,.34,.6,.6,'bandpass',.002);sN(1400,120,.5,.45,.8,'lowpass',.01,.04);sT(1900,120,.09,.14,'square')},
bone(){for(let i=0;i<4;i++)sN(rf(1000,1900),700,.06,.45,6,'bandpass',.002,i*.045)},
nova(){sT(160,520,.5,.28,'sine',.05);sN(500,3200,.5,.35,.9,'bandpass',.08)},
wind(){sN(320,900,.8,.5,1.8,'bandpass',.2)},gas(){sN(900,420,.9,.35,.7,'bandpass',.15)},
curse(){sT(620,130,.75,.2,'sawtooth',.05);sT(627,124,.75,.2,'sawtooth',.05)},
summon(){sT(90,260,.8,.4,'sine',.2);sN(300,1600,.8,.25,2,'bandpass',.3)},
buff(){[523,659,784].forEach((f,i)=>sT(f,f,.6,.12,'sine',.02,i*.06))},
cry(){sT(210,150,.6,.42,'sawtooth',.04);sT(158,112,.6,.35,'sawtooth',.04);sN(900,500,.5,.32,2,'bandpass',.05)},
kick(){sT(180,60,.13,.6,'sine');sN(1400,500,.08,.4,1)},charge(){sT(300,900,.2,.18,'triangle');sM(900,.08,.4)},
whirl(){for(let i=0;i<4;i++)sN(500,1500,.17,.26,1.5,'bandpass',.07,i*.16)},leap(){sN(300,1100,.32,.35,1.3,'bandpass',.12)},
blade(){sM(1500,.1,.35);sN(2400,3600,.2,.16,2)},hammer(){sM(420,.14,.9)},tele(){sT(300,1700,.22,.2,'sine',.02);sT(1700,400,.25,.16,'sine',.02,.16);sN(3000,6000,.3,.16,2)},
boss(){sT(65,41,2.6,.8,'sawtooth',.2);sT(98,62,2.4,.4,'sawtooth',.3);sN(180,80,2.2,.6,1,'lowpass',.3)},
level(){[392,523,659,784,1047].forEach((f,i)=>{sT(f,f,1.1,.18,'triangle',.01,i*.09);sT(f*2,f*2,.8,.06,'sine',.01,i*.09)})},
win(){[294,440,587].forEach((f,i)=>sT(f,f,1.4,.2,'triangle',.02,i*.14));sT(73,73,1.6,.5,'sine')},
quest(){[587,784,880,1175].forEach((f,i)=>sT(f,f,1.2,.13,'sine',.01,i*.12))},
equip(){sM(620,.12,.22);sN(900,400,.09,.35,1)},gold(){for(let i=0;i<5;i++)sM(rf(1700,2600),.06,.16,i*.045)},
rune(){sT(160,160,1,.35,'sine');sM(330,.18,1.4)},uniq(){sM(880,.16,1.3);sM(1320,.11,1.5,.1)},
pot(){sT(500,900,.09,.2,'sine');sT(700,1200,.09,.18,'sine',.004,.08);sT(620,1000,.1,.16,'sine',.004,.16)},
drop(){sN(500,200,.1,.4,1);sM(480,.05,.15)},block(){sM(760,.22,.28);sN(2400,1000,.07,.35,1)},
no(){sT(150,110,.16,.28,'square')},ui(){sN(1500,900,.04,.2,2)},page(){sN(2600,1400,.12,.18,1)},
door(){sN(240,120,.8,.6,3,'bandpass',.12);sT(70,45,.9,.4,'sine')},chest(){sN(420,220,.35,.5,5,'bandpass',.05);sM(300,.08,.4,.15)},jar(){sN(3200,900,.18,.5,1);for(let i=0;i<4;i++)sT(rf(1500,3000),900,.07,.12,'triangle',.002,i*.03)},
portal(){sT(110,330,1.4,.35,'sine',.3);sT(165,500,1.4,.2,'sine',.3);sN(400,2400,1.3,.2,2,'bandpass',.4)},shrine(){[440,554,659,880].forEach((f,i)=>sT(f,f,1.8,.12,'sine',.05,i*.05))},step(){sN(rf(300,480),160,.06,.13,1,'lowpass')}};
/* ── 효과음 파일 ── */
const sndU=f=>'snd/'+f+(SDV[f]?'?v='+SDV[f]:'');
/* 휴대전화는 표본을 줄여 풀어서 기억 자리를 아낌 */
const decA=b=>{const C=AU.c;let D=C;if(TOUCH&&C.sampleRate>32000)try{D=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,32000)}catch{D=C}return new Promise((r,j)=>{const p=D.decodeAudioData(b,r,j);p&&p.catch&&p.catch(j)})};
async function sndLoad(){if(AU.B||AU.ld)return;AU.ld=1;for(let k=0;k<3&&!AU.B;k++)try{const r=await fetch(sndU('sfx.mp3'));if(!r.ok)throw 0;const b=await decA(await r.arrayBuffer()),d=b.getChannelData(0),n=b.sampleRate*.17;/* 압축하면서 앞에 생긴 빈틈은 맨 앞 똑딱 소리로 찾아 맞춤 */let i=0,q=0;for(let x=0;x<n;x++)if(Math.abs(d[x])>q){q=Math.abs(d[x]);i=x}AU.mk=i/b.sampleRate;AU.B=b}catch{await new Promise(r=>setTimeout(r,1500*(k+1)))}AU.ld=0}
/* 부르는 이름 → 파일 속 이름, 크기 */
const SFA={swing:['swing',.75],die:['kill',1],hdie:[()=>'hdie'+sexC(),1.1],grunt:[()=>'grunt'+sexC(),.8],growl:['g_big',.9],laughf:['laughf',.9],laughm:['laughm',.9],hit:['hit',.95],crit:['crit',1.25],kill:['kill',1.05],killb:['killb',1.3],hurt:['hurt',.95],ui:['ui',.7],page:['page',.8],step:['step',.42],gas:['pois',.9],smash:['smash',1.2],boom:['boom',1.25],ltn:['ltn',1.2],nova:['nova',1.05],level:['level',1.15],uniq:['uniq',1.1],boss:['boss',1.35],d_boss:['d_boss',1.4],g_big:['g_big',.95],chime:['chime',.42],portal:['portal',.8]};
const sexC=()=>G.c&&HERO[G.c.cls].sex===1?'f':'m';
const SGAP={hit:.04,swing:.05,kill:.045,chime:.03,crit:.06};
function sfx(n,v=1,u,rate=1){if(SX.mu&&!u)v*=.35;const C=AU.c;if(!C||C.state!=='running'||AU.vs<=0)return;const A=SFA[n]||[n,1],f=typeof A[0]==='function'?A[0]():A[0],X=SX.b[n],L=X?[[0,X.duration]]:AU.B&&SDX[f];if(!L&&!SND[n])return;const t=C.currentTime;if(t-(AU.last[n]||-1)<(SGAP[n]||.07))return;AU.last[n]=t;let pan=0,far=0;if(u&&G.H&&u!==G.H){const dx=u.x-G.H.x,dz=u.z-G.H.z,d=Math.hypot(dx,dz);if(d>20)return;v*=1/(1+d*.09);far=d;pan=clamp((dx*CAMD.cs-dz*CAMD.sn)*.07,-.75,.75)}
 const g=C.createGain();let o=g;if(C.createStereoPanner&&pan){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);o=p}o.connect(AU.s);
 if(!L){g.gain.value=Math.min(1.6,v)*.5;AU.o=g;try{SND[n]()}catch{}return}
 /* 한꺼번에 너무 많이 울리지 않게 오래된 것부터 줄임 */const mx=TOUCH?14:26;AU.vc=AU.vc.filter(q=>q.e>t);if(AU.vc.length>=mx){if(v<.35)return;const q=AU.vc.shift();try{q.g.gain.setTargetAtTime(0,t,.015);q.s.stop(t+.08)}catch{}}
 /* 같은 것이 잇달아 나오지 않게 갈래를 돌림 */const k=L.length>1?(AU.vi=AU.vi||{},AU.vi[f]=((AU.vi[f]===undefined?rr(0,L.length-1):AU.vi[f])+1+rr(0,L.length-2))%L.length):0,[at,d]=L[k],s=C.createBufferSource(),r=clamp(rate*(/^(chime|fuse|level|win|quest|uniq|rune|rare|cry\d|shrine|buff|hdie)/.test(f)?1:rf(.95,1.06)),.4,2.6);s.buffer=X||AU.B;s.playbackRate.value=r;g.gain.value=Math.min(1.7,v)*A[1]*.62;if(far>8){const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000-far*330;s.connect(lp);lp.connect(g)}else s.connect(g);s.start(t,X?0:AU.mk+at,d+.02);AU.vc.push({s,g,e:t+d/r});
 /* 큰 소리가 날 때 음악이 살짝 비켜 줌 */const dk_=DUCK[f]||/^cry|^z_(met|thun|orb|iceb|nov|volc|slam)/.test(f)&&.25;if(dk_&&v>.5){const q=AU.dk.gain;q.cancelScheduledValues(t);q.setTargetAtTime(1-dk_,t,.012);q.setTargetAtTime(1,t+.1+dk_*.5,.22)}}
const DUCK={crit:.22,killb:.4,boom:.3,smash:.22,boss:.55,d_boss:.6,level:.45,uniq:.3,hdiem:.6,hdief:.6,ltn:.18,win:.4,pick:.05,z_arw:.06,z_cut:.06,hurt:.12,cry:.25,rare6:.35,runeh:.3};
/* 잇달아 쓰러뜨리면 방울 소리가 한 음씩 올라감 */
const KCB={n:0,t:-9};function killSnd(u){if(G.t-KCB.t>1.7)KCB.n=0;KCB.t=G.t;const b=u.rk>=2||u.boss;sfx(b?'killb':'kill',b?1:.9,u,Math.pow(1/Math.max(.6,u.sc||1),.2));if(!u.boss){const k=Math.min(KCB.n++,14),s=[0,2,4,7,9][k%5]+12*(k/5|0);if(KCB.n>1)sfx('chime',Math.min(1,.45+KCB.n*.06),0,Math.pow(2,(s-5)/12))}}
/* ── 바탕 음악: 지역마다 다른 음계와 악기 ── */
/* ── 배경음악: 필드 갈래와 막마다 한 곡. 옮기면 앞 곡이 잦아들며 다음 곡이 올라옴 ──
   MSEC 은 snd/mus.json 에서 mk.js 가 채움(되풀이 길이, 초). 곡이 따로 없는 곳은 MFB 의 곡. 받지 못하면 조용히 둠(예전에는 전자 건반 같은 합성음이 나와 거슬렸음) */
const MGAIN=1.6,MSEC=/*MUX*/{},MFB={town1:'town',town2:'town_b',town3:'town',town4:'town_b',town5:'town',marsh:'swamp',ruin:'temple',tomb:'cave',jail:'cave',lava:'hell',boss1:'boss_b',boss2:'boss',boss3:'boss_b',boss4:'boss',boss5:'boss'};
const musOk=k=>MSEC[k]&&!(AU.mw[k]>performance.now()&&AU.mx&&AU.mx[k]),musAt0=()=>{const A=G.m&&G.m.A;if(!G.on||!A)return'void'/* 첫 화면: 넓고 잔잔한 곡 */;if(G.boss&&!G.boss.dead)return A.boss&&A.boss!=='grim'&&G.boss.k===A.boss?'boss'+(A.act+1):'boss';if(AU.uq&&!AU.uq.dead&&AU.um===G.m&&!G.town)return'boss';return G.town?'town'+(A.act+1):A.th},
/* 받지 못한 곡은 비슷한 곡으로 */musAt=()=>{const k=musAt0(),C=[k,MFB[k],k.slice(0,4)==='boss'?'boss':k.slice(0,4)==='town'?'town':'moor'];return C.find(q=>q&&musOk(q))||k};
async function musLoad(k){if(AU.mb[k]||AU.mw[k]&&performance.now()<AU.mw[k])return;if(!MSEC[k]){AU.mf=(AU.mf||0)+1;AU.mw[k]=performance.now()+2e4;return}AU.mx=AU.mx||{};AU.mw[k]=performance.now()+2e4;/* 받는 동안과 실패 뒤 잠시는 다시 받지 않음 */try{const r=await fetch(sndU('m_'+k+'.mp3'));if(!r.ok)throw 0;const b=await decA(await r.arrayBuffer());/* 쓰지 않는 곡은 버려 기억 자리를 아낌 */const keep=[k,AU.cur&&AU.cur.k,TOUCH?'':G.m&&G.m.A.boss?bosM():'',musAt()];for(const q in AU.mb)if(!keep.includes(q))delete AU.mb[q];AU.mb[k]=b;AU.mw[k]=AU.mx[k]=0}catch{AU.mf=(AU.mf||0)+1;AU.mx[k]=1}}
function musPlay(k){const C=AU.c,t=C.currentTime,o=AU.cur,bs_=k&&k.slice(0,4)==='boss',ft=bs_?.5:o&&o.k.slice(0,4)==='boss'?2.6:1.9;if(o){o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,ft*.4);try{o.s.stop(t+ft*3)}catch{}AU.cur=null}if(!k)return;const b=AU.mb[k],s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=true;/* 파일 앞뒤에 반 초씩 이어지는 자리가 더 들어 있어 끊김 없이 되풀이됨 */s.loopStart=.3;s.loopEnd=.3+MSEC[k];g.gain.setValueAtTime(.0001,t);g.gain.setTargetAtTime(MGAIN,t+(o?.15:0),ft*.4);s.connect(g);g.connect(musBus());s.start(t,.56);AU.cur={k,s,g}}
/* 싸움이 붙으면 음악이 차오르고, 한숨 돌리면 물러남 */
const bosM=()=>G.m.A.boss==='grim'?'boss':MFB['boss'+(G.m.A.act+1)]||'boss',musBus=()=>{if(!AU.mi){AU.mi=AU.c.createGain();AU.mi.gain.value=.7;AU.mi.connect(AU.m);AU.mv=.7}return AU.mi};
function musHeat(dt){if(!AU.mi||(AU.mT=(AU.mT||0)-dt)>0)return;AU.mT=.4;let n=0;const H=G.H;if(G.on&&H&&!G.town)for(const u of G.act_||[])if(!u.dead&&u.wake&&Math.abs(u.x-H.x)<11&&Math.abs(u.z-H.z)<11)n+=u.rk>=2?3:1;/* 이름난 적이 깨어 있으면 우두머리 곡. 쓰러지거나 멀어지면 풀림 */if(AU.uq&&(G.town||AU.uq.dead||!H||AU.um!==G.m||dst(AU.uq,H)>20))AU.uq=null;if(!AU.uq&&G.on&&H&&!H.dead&&!G.town)for(const u of G.act_||[])if(!u.dead&&u.wake&&u.rk>=3&&!u.boss&&dst(u,H)<9){AU.uq=u;AU.um=G.m;break}const v=AU.uq||G.boss&&!G.boss.dead?1:G.town||!G.on?.72:n?Math.min(1,.82+n*.04):.66;if(v===AU.mv)return;AU.mi.gain.setTargetAtTime(v,AU.c.currentTime,v>AU.mv?.35:2.2);AU.mv=v}
function musicTick(dt){const C=AU.c;if(!C||C.state!=='running')return;if(AU.vm<=0||!G.on&&document.hidden){if(AU.cur)musPlay(null);return}if(G.busy)return;musHeat(dt);const k=musAt();if(AU.cur&&AU.cur.k===k){/* 막 우두머리 방에서는 싸움 곡을 미리 받아 둠 */if(!TOUCH&&G.m&&G.on&&G.m.A.boss)musLoad(bosM());return}if(AU.mb[k]){AU.kT=0;return musPlay(k)}musLoad(k);if(AU.cur){/* 새 곡을 받는 동안 앞 곡이 이어짐 */if((AU.kT=(AU.kT||0)+dt)>12){AU.kT=0;musPlay(null)}return}}
/* ══ 그 자리에서 빚는 소리 ══ 물건은 재질(쇠·사슬·가죽·나무·돌·유리·종이·엽전)과 등급(가야금·징)으로,
   장사의 함성은 기술마다 목소리·북·나발로 만듦. 처음 소리가 켜질 때 조금씩 만들어 SX.b 에 두고 sfx 가 파일보다 먼저 찾음 */
const SX={b:{},on:0};
const xMod=(d,sr,t,f,dc,a,at=.0008)=>{if(f>sr*.45)return;const i=t*sr|0,n=Math.min(d.length-i,dc*7*sr|0),w=TAU*f/sr,p=Math.random()*.6;for(let k=0;k<n;k++)d[i+k]+=a*Math.exp(-k/(dc*sr))*Math.sin(p+w*k)*Math.min(1,k/(sr*at))},
 xMet=(d,sr,t,f,dc,a,R=[1,2.32,3.87,5.4,7.1])=>R.forEach((r,i)=>xMod(d,sr,t,f*r*rf(.992,1.008),dc/(1+i*.45),a/(1+i*.7))),
 xNz=(d,sr,t,len,a,hp,lp,at=.004,pw=2)=>{const i=t*sr|0,n=Math.min(d.length-i,len*sr|0),L=1-Math.exp(-TAU*lp/sr),H=1-Math.exp(-TAU*hp/sr);let x=0,y=0,z=0;for(let k=0;k<n;k++){x+=L*(Math.random()*2-1-x);y+=L*(x-y);z+=H*(y-z);d[i+k]+=(y-z)*a*2.2*Math.min(1,k/(at*sr))*Math.pow(1-k/n,pw)}},
 xTh=(d,sr,t,f0,f1,len,a)=>{const i=t*sr|0,n=Math.min(d.length-i,len*sr|0);let p=0;for(let k=0;k<n;k++){const q=k/n;p+=TAU*(f0*Math.pow(f1/f0,Math.sqrt(q)))/sr;d[i+k]+=a*Math.sin(p)*Math.min(1,k/(sr*.002))*Math.pow(1-q,2.2)}},
 /* 가야금 줄: 뜯은 뒤 농현으로 떨림 */xPl=(d,sr,t,f,len,a)=>{const i=t*sr|0,n=Math.min(d.length-i,len*sr|0),o=new Float32Array(n),D=sr/f;let lp=0;for(let k=0;k<n;k++){let v=0;if(k<D){lp+=.45*(Math.random()*2-1-lp);v=lp}const e=D*(1+.004*Math.sin(TAU*5.6*k/sr)*Math.min(1,k/sr*3))-.5,q=k-e;if(q>=1){const j=q|0,r=q-j,y=o[j]*(1-r)+(o[j+1]||0)*r,y2=o[j-1]*(1-r)+o[j]*r;v+=.9965*(y*.55+y2*.45)}o[k]=v;d[i+k]+=v*a*2*Math.min(1,(n-k)/(sr*.1))}},
 xJing=(d,sr,t,a)=>{[1,1.49,2.03,2.71,3.55,4.8].forEach((r,i)=>xMod(d,sr,t,97*r,1.1/(1+i*.3),a/(1+i*.5),.012+i*.01));xNz(d,sr,t,.5,a*.5,300,2600,.02,3)};
const SXI={
 blade:[.5,(d,r)=>{xNz(d,r,0,.13,.4,1700,7500,.05,1.4);xMet(d,r,.07,392,.06,.5);xMet(d,r,.1,655,.04,.25);xTh(d,r,.07,150,60,.14,.6)}],
 mail:[.5,(d,r)=>{for(let i=0;i<9;i++)xMet(d,r,.01+i*.024+rf(0,.012),rf(1300,2900),.014,.2,[1,1.7,2.6]);xNz(d,r,0,.26,.5,180,1700,.03);xTh(d,r,.03,120,52,.18,.8)}],
 leather:[.34,(d,r)=>{xNz(d,r,0,.13,.7,140,1300,.02);xNz(d,r,.12,.14,.4,300,2200,.05);xTh(d,r,.02,135,62,.13,.6)}],
 wood:[.34,(d,r)=>{xMet(d,r,.01,295,.03,.7,[1,2.71,5.1]);xMet(d,r,.1,352,.02,.3,[1,2.71]);xNz(d,r,0,.06,.4,300,2400)}],
 trink:[.5,(d,r)=>{xMet(d,r,.01,1870,.045,.35,[1,1.62,2.45]);xMet(d,r,.1,2140,.03,.2,[1,1.62]);xMet(d,r,.16,2020,.02,.12,[1,1.6]);xNz(d,r,0,.12,.25,200,1500,.02)}],
 gem:[.8,(d,r)=>{[1568,2093,2637,3136,4186].forEach((f,i)=>xMet(d,r,i*.038,f,.11,.26-i*.03,[1,2.01,2.9]));xNz(d,r,0,.25,.1,3500,9000,.04)}],
 stone:[.9,(d,r)=>{xTh(d,r,0,120,50,.3,1);xNz(d,r,0,.16,.7,120,900);xNz(d,r,.1,.2,.25,500,2600,.05);xMet(d,r,.02,147,.3,.22,[1,1.5,2.01,3])}],
 runeh:[2.6,(d,r)=>{xTh(d,r,0,110,38,.6,1);xNz(d,r,0,.2,.6,100,800);xJing(d,r,.05,.5);[147,220,294].forEach((f,i)=>xPl(d,r,.25+i*.13,f,1.9,.35))}],
 vial:[.5,(d,r)=>{xMet(d,r,0,1240,.03,.5,[1,2.38,3.9]);for(let i=0;i<4;i++)xTh(d,r,.07+i*.065,rf(330,430),rf(700,900),.055,.4);xNz(d,r,.05,.25,.1,500,1800,.08)}],
 paper:[.4,(d,r)=>{xNz(d,r,0,.07,.6,2400,9000,.02,1);xNz(d,r,.08,.11,.5,1800,8000,.04,1);xNz(d,r,.2,.1,.35,2600,9000,.01,2)}],
 gold:[.55,(d,r)=>{for(let i=0;i<9;i++){const t=Math.pow(i/9,1.3)*.27+rf(0,.015);xMet(d,r,t,rf(2000,3700),.022,rf(.16,.32),[1,1.47,2.09,2.9]);xNz(d,r,t,.012,.2,2500,9000,.001)}xNz(d,r,0,.2,.55,160,900,.02);xTh(d,r,0,125,70,.12,.5)}],
 snap:[.4,(d,r)=>{xNz(d,r,0,.03,.6,900,6000,.001);xMet(d,r,.004,523,.05,.5,[1,2.1,3.3]);xTh(d,r,0,190,80,.12,.8);xPl(d,r,.03,587,.35,.3)}],
 chime:[.7,(d,r)=>xPl(d,r,0,392,.7,.6)],
 rare4:[1.5,(d,r)=>{xPl(d,r,0,294,1.4,.5);xPl(d,r,.11,440,1.3,.5)}],
 rare5:[1.9,(d,r)=>{[294,392,440,587].forEach((f,i)=>xPl(d,r,i*.1,f,1.5,.45))}],
 rare6:[3,(d,r)=>{xJing(d,r,0,.6);xTh(d,r,0,105,42,.5,.8);[220,294,330,440,587].forEach((f,i)=>xPl(d,r,.18+i*.1,f,2.2,.42))}]};
/* 목소리: 성대 소리를 모음마다 다른 다섯 울림통에 통과시킴 */
const VWL={a:[780,1180,2550,3400,4200],eo:[610,960,2500,3350,4100],o:[460,820,2450,3300,4000],u:[340,760,2300,3200,3900],i:[290,2150,2850,3500,4300],e:[510,1780,2500,3450,4200],eu:[340,1350,2400,3300,4000],m:[250,900,2200,3000,3800]};
const xAuto=(p,L,f=x=>x,lin)=>{L.forEach(([t,v],i)=>i?p[lin?'linearRampToValueAtTime':'exponentialRampToValueAtTime'](Math.max(.0001,f(v)),t):p.setValueAtTime(Math.max(.0001,f(v)),t))};
function xVoice(C,out,o){const at=o.at||0,T_=L=>L.map(([t,v])=>[t+at,v]),e=at+o.d,src=C.createGain(),sz=o.sz||1,G_=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g},nz=(rate,to,v)=>{const n=C.createBufferSource();n.buffer=AU.nb;n.loop=true;n.playbackRate.value=rate;n.connect(G_(v,to));n.start(at,Math.random()*1.5);n.stop(e);return n};
 for(const[ty,k,dt,v]of[['sawtooth',1,-9,.5],['sawtooth',1,11,.5],['square',.5,0,.42*(o.gr||0)],['sawtooth',2.01,5,.12]]){if(!v)continue;const q=C.createOscillator();q.type=ty;q.detune.value=dt;xAuto(q.frequency,T_(o.f),x=>x*k*(o.p||1));nz(.0035,q.detune,260+(o.gr||0)*420);q.connect(G_(v,src));q.start(at);q.stop(e)}
 const am=C.createGain();am.gain.value=1;if(o.gr){const l=C.createOscillator();l.type='triangle';l.frequency.value=rf(38,52);l.connect(G_(.55*o.gr,am.gain));l.start(at);l.stop(e)}src.connect(am);{const b=C.createGain();b.gain.value=0;xAuto(b.gain,T_(o.h||[[0,.12],[o.d,.12]]),x=>x,1);nz(1,b,1);b.connect(am)}
 const dr=C.createWaveShaper(),cu=new Float32Array(513);for(let i=0;i<513;i++)cu[i]=Math.tanh((i-256)/256*(2.2+2*(o.gr||0)));dr.curve=cu;am.connect(dr);const env=C.createGain();env.gain.value=0;xAuto(env.gain,T_(o.a),x=>x*(o.g||1),1);
 [1,.85,.6,.38,.22].forEach((g,i)=>{const b=C.createBiquadFilter();b.type='bandpass';b.Q.value=[5,8,10,11,11][i];xAuto(b.frequency,T_(o.vw),v=>VWL[v][i]*sz);dr.connect(b);b.connect(G_(g*1.5,env))});{const l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=260;dr.connect(l);l.connect(G_(.3,env))}env.connect(out)}
const xDrum=(C,out,t,v=1,f=92)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.22);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(out);o.start(t);o.stop(t+.52);const n=C.createBufferSource(),b=C.createBiquadFilter(),h=C.createGain();n.buffer=AU.nb;b.type='lowpass';b.frequency.value=1100;h.gain.setValueAtTime(v*.6,t);h.gain.exponentialRampToValueAtTime(.0001,t+.07);n.connect(b);b.connect(h);h.connect(out);n.start(t,Math.random());n.stop(t+.1)},
 /* 나발: 길게 밀어 부는 소리 */xHorn=(C,out,t,d,f,v=.5)=>{const b=C.createBiquadFilter(),g=C.createGain();b.type='lowpass';b.Q.value=2;b.frequency.setValueAtTime(300,t);b.frequency.linearRampToValueAtTime(1900,t+.16);b.frequency.linearRampToValueAtTime(1200,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d);for(const k of[-6,7]){const o=C.createOscillator();o.type='sawtooth';o.detune.value=k;o.frequency.setValueAtTime(f*.86,t);o.frequency.exponentialRampToValueAtTime(f,t+.1);o.connect(b);o.start(t);o.stop(t+d)}b.connect(g);g.connect(out)},
 xCrowd=(C,out,n,at,d,vw,f,g)=>{for(let i=0;i<n;i++){const q=rf(.86,1.2);xVoice(C,out,{at:at+rf(0,.07),d,vw,f:f.map(([t,v])=>[t,v*q]),sz:rf(.92,1.1),gr:rf(.1,.45),g:g*rf(.7,1.1),a:[[0,0],[.06,1],[d*.6,.85],[d,0]],h:[[0,.3],[d,.15]]})}};
const SXV={
 /* 호통 "이놈!" */cry0:[1.3,(C,o)=>{for(const[p,g,z]of[[1,1,.95],[.5,.5,.86]])xVoice(C,o,{d:.78,p,g,sz:z,gr:.5,vw:[[0,'i'],[.15,'i'],[.19,'m'],[.25,'o'],[.5,'o'],[.62,'m'],[.78,'m']],f:[[0,175],[.14,205],[.26,255],[.5,190],[.78,120]],a:[[0,0],[.03,.8],[.15,.75],[.2,.35],[.27,1.15],[.5,.9],[.62,.3],[.78,0]],h:[[0,.5],[.1,.1],[.78,.2]]});xDrum(C,o,.24,.5)}],
 /* 도발 "덤벼라!" */cry2:[1.4,(C,o)=>xVoice(C,o,{d:1,sz:.97,gr:.35,vw:[[0,'eo'],[.13,'eo'],[.18,'m'],[.23,'i'],[.3,'eo'],[.42,'eo'],[.47,'eu'],[.53,'a'],[1,'a']],f:[[0,150],[.17,165],[.3,205],[.45,190],[.56,250],[.8,265],[1,190]],a:[[0,0],[.03,.9],[.13,.8],[.18,.25],[.24,.9],[.42,.85],[.47,.35],[.54,1.1],[.82,.9],[1,0]],h:[[0,.4],[.05,.1],[1,.25]]})],
 /* 함성 "와아아!" 여럿 */cry3:[2.3,(C,o)=>{xCrowd(C,o,7,0,1.6,[[0,'u'],[.13,'o'],[.24,'a'],[1.6,'a']],[[0,165],[.3,235],[1.1,225],[1.6,160]],.42);xDrum(C,o,.02,.7);xDrum(C,o,.3,.6)}],
 /* 싸움 고함 "으라차아!" */cry5:[2.1,(C,o)=>{for(const[p,g,z]of[[1,1,.93],[.5,.55,.85]])xVoice(C,o,{d:1.5,p,g,sz:z,gr:.85,vw:[[0,'eu'],[.15,'eu'],[.2,'eu'],[.25,'a'],[.44,'a'],[.52,'i'],[.6,'a'],[1.5,'a']],f:[[0,140],[.18,160],[.3,215],[.48,210],[.62,270],[1.1,240],[1.5,120]],a:[[0,0],[.04,.8],[.16,.7],[.2,.3],[.27,1],[.45,.9],[.49,.02],[.55,.3],[.62,1.2],[1.1,1],[1.5,0]],h:[[0,.3],[.45,.15],[.5,1.3],[.57,1],[.62,.2],[1.5,.4]]})}],
 /* 군령: 북 셋, 나발, 군사들의 "어이!" */cry6:[2.6,(C,o)=>{[0,.2,.4,.86].forEach((t,i)=>xDrum(C,o,t,i===3?1:.8));xHorn(C,o,.04,.8,147,.34);xHorn(C,o,.04,.8,220,.2);xCrowd(C,o,6,.84,.75,[[0,'eo'],[.28,'eo'],[.44,'i'],[.75,'i']],[[0,185],[.25,235],[.75,170]],.44)}],
 /* 우레 고함 "우워어어!" 와 천둥 */cry8:[2.9,(C,o)=>{for(const[p,g,z]of[[1,1,.86],[.5,.8,.78],[1.5,.25,1]])xVoice(C,o,{d:1.75,p,g,sz:z,gr:1,vw:[[0,'u'],[.16,'u'],[.34,'o'],[.55,'a'],[1.2,'a'],[1.75,'o']],f:[[0,95],[.2,135],[.5,205],[1.1,190],[1.75,75]],a:[[0,0],[.08,.6],[.35,1],[.55,1.3],[1.2,1.1],[1.75,0]],h:[[0,.2],[.5,.3],[1.75,.6]]});xDrum(C,o,.34,1.2,70);xDrum(C,o,.5,.9,58);const n=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();n.buffer=AU.nb;n.loop=true;b.type='lowpass';b.frequency.setValueAtTime(1500,.34);b.frequency.exponentialRampToValueAtTime(70,2.3);g.gain.setValueAtTime(0,0);g.gain.setValueAtTime(0,.33);g.gain.linearRampToValueAtTime(1.1,.37);g.gain.exponentialRampToValueAtTime(.001,2.4);n.connect(b);b.connect(g);g.connect(o);n.start(0);n.stop(2.45)}],
 /* 총대장의 명: 긴 나발 둘과 북, 이어서 와아 */cry9:[3.3,(C,o)=>{xHorn(C,o,0,1.25,110,.36);xHorn(C,o,.05,1.25,165,.28);xHorn(C,o,.5,.85,220,.24);for(let i=0;i<9;i++)xDrum(C,o,.45+.62*Math.pow(i/8,.8),.3+i*.07);xDrum(C,o,1.16,1.2,78);xCrowd(C,o,7,1.14,1.3,[[0,'u'],[.1,'o'],[.2,'a'],[1.3,'a']],[[0,175],[.25,250],[.9,235],[1.3,165]],.42)}]};
/* 가장 큰 곳을 같은 높이로 맞추고 끝을 재움 */
const xFin=(d,sr,k=.92)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(!m)return;const n=sr*.03|0;for(let i=0;i<d.length;i++)d[i]*=k/m*Math.min(1,(d.length-i)/n)};
async function sxInit(){if(SX.on||!AU.c)return;SX.on=1;const sr=Math.min(32000,AU.c.sampleRate),nap=ms=>new Promise(r=>setTimeout(r,ms));for(const n in SXI){await nap(40);try{const b=AU.c.createBuffer(1,SXI[n][0]*sr|0,sr),d=b.getChannelData(0);SXI[n][1](d,sr);xFin(d,sr);SX.b[n]=b}catch(e){console.warn('소리',n,e)}}
 const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O)return;for(const n in SXV){await nap(60);try{const C=new O(1,SXV[n][0]*sr|0,sr),o=C.createGain();o.connect(C.destination);/* 산울림 */for(const[t,g,f]of[[.17,.3,2200],[.36,.16,1400]]){const l=C.createDelay(1),b=C.createBiquadFilter(),q=C.createGain();l.delayTime.value=t;b.type='lowpass';b.frequency.value=f;q.gain.value=g;o.connect(l);l.connect(b);b.connect(q);q.connect(C.destination)}SXV[n][1](C,o);const b=await new Promise((r,j)=>{C.oncomplete=e=>r(e.renderedBuffer);const p=C.startRendering();p&&p.then&&p.then(r,j)});xFin(b.getChannelData(0),sr);SX.b[n]=b}catch(e){console.warn('함성',n,e)}}}
/* ══ 기술 소리 ══ 기술마다 낮은 울림(몸)·날카로운 앞머리(때림)·긴 꼬리(여운)를 겹쳐 만듦. 이름으로 찾아 SKN 이 고름 */
const xWh=(d,sr,t,len,f0,f1,a,Q_=1.3,at=.35)=>{const i=t*sr|0,n=Math.min(d.length-i,len*sr|0);let lo=0,bd=0;for(let k=0;k<n;k++){const q=k/n,F=2*Math.sin(Math.PI*Math.min(sr/6.5,f0*Math.pow(f1/f0,q))/sr),x=Math.random()*2-1;lo+=F*bd;bd+=F*(x-lo-bd/Q_);d[i+k]+=bd*a*(q<at?q/at:Math.pow((1-q)/(1-at),1.6))}},
 xRev=(d,sr,mix=.3,fb=.78)=>{const n=d.length,o=new Float32Array(n);for(const T_ of[.0297,.0371,.0411,.0537]){const L=T_*sr|0,b=new Float32Array(L);let p=0,l=0;for(let i=0;i<n;i++){const y=b[p];l+=.45*(y-l);b[p]=d[i]+l*fb;o[i]+=y*.25;if(++p>=L)p=0}}for(let i=0;i<n;i++)d[i]+=o[i]*mix*2},
 xSat=(d,k=2)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*k)},
 xBoom=(d,r,t,a,len=.9,f=150)=>{xTh(d,r,t,f,31,len,a);xTh(d,r,t,f*2.2,60,len*.25,a*.6);xNz(d,r,t,len*.85,a*1.1,25,800,.003,3);xNz(d,r,t,.07,a*.8,1400,9000,.001)},
 xShat=(d,r,t,n,a,len)=>{for(let i=0;i<n;i++){const q=Math.pow(Math.random(),1.9);xMet(d,r,t+q*len,rf(1900,6200),rf(.012,.07),a*rf(.25,.8)*(1-q*.6),[1,1.53,2.3])}xNz(d,r,t,.09,a*1.3,3000,11000,.001);xNz(d,r,t,len,a*.35,4200,12000,.005,2.5)},
 xZap=(d,r,t,len,a)=>{const i=t*r|0,n=Math.min(d.length-i,len*r|0);let g=0,x=0,ph=0,f=90;for(let k=0;k<n;k++){const q=k/n;if(Math.random()<.0022*(1-q*.7)+.0002)g=rf(.4,1),f=rf(60,190);g*=.9982;ph+=f/r;const w=Math.random()*2-1;x+=.55*(w-x);d[i+k]+=((w-x)*1.1+(ph%1<.5?.35:-.35))*g*a*(1-q*q)}xNz(d,r,t,.03,a*1.6,1800,12000,.0005)},
 xGl=(d,r,t,len,F,a,H_=[1,.35,.16,.08],vb=0)=>{const i=t*r|0,n=Math.min(d.length-i,len*r|0);let p=0;for(let k=0;k<n;k++){const q=k/n,j=q*(F.length-1),b=Math.min(F.length-2,j|0),f=F[b]*Math.pow(F[b+1]/F[b],j-b)*(1+vb*Math.sin(k/r*TAU*5.5));p+=TAU*f/r;let v=0;for(let h=0;h<H_.length;h++)v+=H_[h]*Math.sin(p*(h+1));d[i+k]+=v*a*Math.min(1,q*9)*Math.min(1,(1-q)*3.2)}},
 xClk=(d,r,t,a,f=900)=>{xNz(d,r,t,.012,a*1.4,1500,9000,.0004);xMod(d,r,t,f,.016,a);xMod(d,r,t,f*2.7,.008,a*.5)},
 xCrk=(d,r,t,len,n,a)=>{for(let i=0;i<n;i++)xNz(d,r,t+Math.random()*len,rf(.006,.03),a*rf(.3,1),700,rf(2500,8000),.0006)};
Object.assign(SXI,{
 /* 줍기: 무엇을 주워도 이 하나. 손에 착 감기는 낮은 몸 + 짧은 두 줄 뜯음이 위로 튕김 */
 pick:[.42,(d,r)=>{xWh(d,r,0,.07,700,2600,.5,1,.7);xTh(d,r,.045,230,95,.1,.9);xNz(d,r,.045,.022,.5,500,4200,.0008);xPl(d,r,.05,440,.34,.42);xPl(d,r,.105,659,.3,.5);xMod(d,r,.105,1318,.05,.16);xRev(d,r,.12,.5)}],
 z_ice:[.8,(d,r)=>{xWh(d,r,0,.2,900,4200,.7);xShat(d,r,.1,16,.45,.35);xTh(d,r,.08,170,60,.2,.9);xRev(d,r,.25)}],
 z_iceb:[1.7,(d,r)=>{xBoom(d,r,.02,1,.7,190);xShat(d,r,.02,60,.5,.9);xCrk(d,r,.03,.4,22,.7);[1175,1568,2349].forEach((f,i)=>xMod(d,r,.05+i*.05,f,.3,.12));xSat(d,2.2);xRev(d,r,.35)}],
 /* 꿰뚫음: 짧은 바람 가르기, 살을 뚫는 둔한 소리, 얼음이 쩍 갈라짐 */
 z_pierce:[.6,(d,r)=>{xWh(d,r,0,.06,1800,7200,1,1.4,.85);xTh(d,r,.045,240,55,.17,1.6);xNz(d,r,.045,.09,1.3,180,1500,.001);xCrk(d,r,.05,.13,9,.9);xMet(d,r,.05,2350,.035,.4,[1,1.53,2.3]);xShat(d,r,.07,10,.28,.3);xSat(d,2.6)}],
 z_orb:[2.1,(d,r)=>{xTh(d,r,0,80,46,1.5,.8);xBoom(d,r,0,.7,.4,210);xWh(d,r,0,1.7,600,3400,.8,2.4,.5);for(let i=0;i<46;i++){const q=i/46;xMet(d,r,.03+1.45*Math.pow(q,.82),rf(2100,5600),rf(.02,.07),.16+q*.2,[1,1.53,2.3])}[587,880,1318].forEach((f,i)=>xGl(d,r,0,1.7,[f*.75,f,f*1.12],.09,[1,.2],.01));for(let i=0,k=r*1.7;i<k;i++)d[i]*=.68+.32*Math.sin(TAU*(9*i/r+4*(i/r)**2));xRev(d,r,.35)}],
 z_blz:[2.2,(d,r)=>{xWh(d,r,0,2,420,1100,1.3,3,.3);xWh(d,r,.2,1.7,900,2400,.6,4,.4);for(let i=0;i<7;i++){const t=.12+i*.24+rf(0,.08);xTh(d,r,t,rf(120,170),48,.25,.8);xShat(d,r,t,9,.3,.2)}xRev(d,r,.3)}],
 z_fire:[.8,(d,r)=>{xTh(d,r,0,190,48,.3,1);xWh(d,r,0,.5,260,1500,1.3,.8,.12);xNz(d,r,0,.6,.6,60,700,.01);xCrk(d,r,.05,.5,18,.5);xSat(d,1.8)}],
 z_fireb:[1.5,(d,r)=>{xBoom(d,r,.01,1.3,1,170);xWh(d,r,0,1,900,180,1.5,.7,.05);xCrk(d,r,.05,.9,34,.6);xSat(d,3);xRev(d,r,.28)}],
 z_met:[2.9,(d,r)=>{xWh(d,r,0,.6,2600,380,1.1,2.2,.85);xGl(d,r,0,.58,[920,300],.18,[1,.4,.3]);xBoom(d,r,.55,2,1.7,140);xTh(d,r,.57,62,28,1.6,1.3);xCrk(d,r,.58,1.4,60,.9);xWh(d,r,.55,1.5,1300,120,1.7,.7,.02);xSat(d,3.4);xRev(d,r,.32)}],
 z_wall:[1.7,(d,r)=>{xBoom(d,r,0,.8,.5);xWh(d,r,0,1.6,300,900,1.6,.7,.15);xNz(d,r,0,1.6,.9,50,500,.08,1.2);xCrk(d,r,.05,1.4,55,.55);xSat(d,2)}],
 z_zap:[.6,(d,r)=>{xZap(d,r,0,.42,1);xTh(d,r,0,210,55,.2,1);xSat(d,2)}],
 z_thun:[2.5,(d,r)=>{xZap(d,r,0,.5,1.5);xNz(d,r,.01,.16,2,500,12000,.0006,1.6);xBoom(d,r,.03,1.7,1.5,120);xNz(d,r,.1,2.2,1.5,24,260,.05,2);xTh(d,r,.35,70,34,1.1,.6);xSat(d,3);xRev(d,r,.35,.82)}],
 z_chn:[1.3,(d,r)=>{for(let i=0;i<6;i++){xZap(d,r,i*.055,.16,1.2-i*.1);xTh(d,r,i*.055,300-i*26,70,.1,.8)}xBoom(d,r,.3,.7,.6);xSat(d,2.5);xRev(d,r,.25)}],
 z_novi:[1.8,(d,r)=>{xBoom(d,r,0,1.2,.8,180);xWh(d,r,0,.9,500,5200,1.3,1.2,.3);for(let i=0;i<34;i++)xMet(d,r,.03+i*.021,1600+i*120,.05,.26,[1,1.53,2.3]);xShat(d,r,.5,24,.3,.6);xRev(d,r,.35)}],
 z_novl:[1.5,(d,r)=>{xBoom(d,r,0,1.3,.9,160);xZap(d,r,0,1,1.3);xGl(d,r,0,.7,[110,880],.25,[1,.6,.5,.4]);xSat(d,2.8);xRev(d,r,.3)}],
 z_novp:[1.7,(d,r)=>{xBoom(d,r,0,.9,.7,130);xNz(d,r,0,1.4,1,700,5200,.1,1.3);for(let i=0;i<22;i++)xTh(d,r,.05+i*.055,rf(140,300),rf(420,800),.07,.5);xRev(d,r,.25)}],
 z_pois:[.9,(d,r)=>{xNz(d,r,0,.7,.8,600,4800,.03);for(let i=0;i<9;i++)xTh(d,r,i*.06,rf(170,300),rf(480,820),.06,.6);xTh(d,r,0,150,60,.2,.7)}],
 z_bone:[.9,(d,r)=>{xTh(d,r,0,180,55,.2,1);for(let i=0;i<9;i++)xMet(d,r,i*.027+rf(0,.01),rf(520,1250),.018,.55,[1,2.4,4.1]);xWh(d,r,0,.35,400,1900,.8);xRev(d,r,.25)}],
 z_spir:[1.9,(d,r)=>{xGl(d,r,0,1.5,[420,980,760,1100,420],.35,[1,.25,.3,.1],.035);xGl(d,r,.08,1.5,[310,700,560,830,300],.28,[1,.3,.2],.045);xWh(d,r,0,1.5,500,1700,.8,3);xTh(d,r,0,110,42,.4,.7);xRev(d,r,.5,.84)}],
 z_curse:[1.5,(d,r)=>{for(const f of[73,77.5,110,155])xGl(d,r,0,1.2,[f*1.5,f,f*.72],.24,[1,.6,.5,.35],.03);xWh(d,r,0,.45,300,2200,.8,1.5,.9);xJing(d,r,.3,.45);xRev(d,r,.4,.82)}],
 z_sum:[1.7,(d,r)=>{xNz(d,r,0,.7,1,25,330,.4,.8);xGl(d,r,0,.6,[55,190],.5,[1,.6,.4]);xBoom(d,r,.5,1.3,.9,130);xJing(d,r,.5,.5);[294,440].forEach((f,i)=>xPl(d,r,.55+i*.07,f,1,.3));xRev(d,r,.35)}],
 z_howl:[2.2,(d,r)=>{for(const[t,k,a]of[[0,1,.5],[.16,1.26,.3],[.28,.79,.3]])xGl(d,r,t,1.55,[250*k,430*k,520*k,500*k,455*k,290*k],a,[1,.55,.22,.14,.08],.012);xNz(d,r,0,1.3,.12,500,2400,.2);xBoom(d,r,0,.5,.5);xRev(d,r,.5,.84)}],
 z_holy:[2,(d,r)=>{xBoom(d,r,0,.8,.6,170);[196,392,523,784].forEach((f,i)=>xMet(d,r,i*.03,f,.55-i*.08,.4-i*.05,[1,2.005,2.76,4.1]));xWh(d,r,0,.6,900,5200,.4);xRev(d,r,.45,.84)}],
 z_ham:[1.4,(d,r)=>{xTh(d,r,0,160,48,.35,1.2);xMet(d,r,0,233,.38,.7,[1,2.01,2.74,4.07,5.4]);for(let i=0;i<4;i++)xWh(d,r,.05+i*.17,.2,400,1500,.7-i*.12);xRev(d,r,.32)}],
 z_slam:[1.5,(d,r)=>{xBoom(d,r,0,1.9,1.1,175);xCrk(d,r,.02,.6,30,.8);xMet(d,r,.005,330,.07,.4);xNz(d,r,.06,.9,.7,80,1500,.02,2.5);xSat(d,3.2);xRev(d,r,.24)}],
 z_cut:[.7,(d,r)=>{xWh(d,r,0,.13,900,5200,1.3,1.1,.6);xMet(d,r,.07,rf(880,960),.09,.45,[1,1.71,2.63,3.9]);xTh(d,r,.075,210,58,.17,1.2);xNz(d,r,.075,.07,.9,900,7000,.001);xSat(d,1.9)}],
 z_cut2:[.9,(d,r)=>{[0,.11].forEach((t,i)=>{xWh(d,r,t,.12,1000+i*300,5600,1.2,1.1,.6);xMet(d,r,t+.07,900+i*270,.08,.4,[1,1.71,2.63]);xTh(d,r,t+.07,210+i*30,58,.15,1.1);xNz(d,r,t+.07,.06,.8,900,7000,.001)});xSat(d,1.9)}],
 z_whl:[1.1,(d,r)=>{for(let i=0;i<6;i++){const t=.14*i*(1-i*.02);xWh(d,r,t,.19,450,2600+i*200,1.1,1.1,.55);xMet(d,r,t+.09,700+i*70,.035,.2)}xNz(d,r,0,1,.6,40,420,.1,1);xSat(d,1.7)}],
 z_kick:[.55,(d,r)=>{xWh(d,r,0,.1,500,2400,1,1,.75);xTh(d,r,.065,250,52,.22,1.6);xNz(d,r,.065,.05,1.2,300,3600,.0008);xSat(d,2.6)}],
 z_chg:[.8,(d,r)=>{xTh(d,r,0,220,70,.14,1.1);xNz(d,r,0,.05,.8,700,6000,.001);xGl(d,r,.03,.5,[330,990],.3,[1,.4,.25]);xMet(d,r,.08,1175,.16,.28,[1,2,3.01]);xRev(d,r,.3)}],
 z_stab:[.6,(d,r)=>{xWh(d,r,0,.1,1400,6000,1.2,1.4,.8);xTh(d,r,.07,260,70,.14,1.2);xMet(d,r,.07,1250,.06,.4,[1,1.63,2.7]);xNz(d,r,.07,.04,.9,1200,8000,.0008);xSat(d,2)}],
 z_arw:[.6,(d,r)=>{xPl(d,r,0,98,.2,.9);xTh(d,r,0,240,72,.13,1.1);xNz(d,r,0,.035,.8,900,7000,.0008);xWh(d,r,.01,.32,3400,1100,.9,2.6,.08)}],
 z_arwm:[.8,(d,r)=>{for(let i=0;i<6;i++){const t=i*.022;xPl(d,r,t,92+i*7,.16,.5);xWh(d,r,t,.34,3600-i*190,1000,.55,2.6,.08)}xTh(d,r,0,240,60,.2,1.3);xNz(d,r,0,.05,1,900,7000,.0008);xSat(d,1.7)}],
 z_leap:[.6,(d,r)=>{xTh(d,r,0,120,60,.13,.9);xWh(d,r,0,.5,300,2100,1.2,1,.5)}],
 z_trap:[.75,(d,r)=>{xClk(d,r,0,1,620);xClk(d,r,.07,.8,940);xClk(d,r,.13,1,760);xTh(d,r,.13,150,70,.12,.8);xGl(d,r,.15,.5,[220,880],.22,[1,.5,.4,.3])}],
 z_blad:[.9,(d,r)=>{xWh(d,r,0,.14,1500,7000,1,1.5,.5);for(let i=0;i<7;i++)xMet(d,r,.03+i*.085,1480+(i%2)*190,.05,.45-i*.045,[1,1.47,2.6]);xTh(d,r,.02,200,80,.1,.7);xRev(d,r,.2)}],
 z_tele:[.9,(d,r)=>{xWh(d,r,0,.24,500,6200,1.2,1.6,.92);xGl(d,r,0,.24,[180,1500],.35);xBoom(d,r,.24,1.1,.5,210);xShat(d,r,.25,14,.25,.35);xRev(d,r,.35)}],
 z_buff:[1.5,(d,r)=>{xWh(d,r,0,.5,300,3200,.8,1.3,.8);xGl(d,r,0,.45,[98,196],.45,[1,.5,.35]);xBoom(d,r,.3,.8,.6,140);[294,440,587,880].forEach((f,i)=>xPl(d,r,.28+i*.055,f,1.1,.42));xRev(d,r,.4,.82)}],
 z_wind:[1.7,(d,r)=>{xWh(d,r,0,1.6,260,800,1.6,3.5,.25);xWh(d,r,0,1.5,700,2200,.7,4,.4);xNz(d,r,0,1.4,.8,30,260,.15,1.3);for(let i=0;i<r*1.6;i++)d[i]*=.7+.3*Math.sin(TAU*6.5*i/r)}],
 z_volc:[2.4,(d,r)=>{xNz(d,r,0,2.2,1.5,20,220,.2,1.3);for(const t of[.05,.5,.95,1.35])xBoom(d,r,t,1.1,.7,rf(120,165));xCrk(d,r,0,2,60,.7);xSat(d,2.8);xRev(d,r,.25)}],
 z_psy:[1.3,(d,r)=>{xGl(d,r,0,.22,[1400,180],.5,[1,.7,.5]);xBoom(d,r,.12,1.5,.9,200);xGl(d,r,.12,.9,[520,505,470],.24,[1,.1,.5],.05);xRev(d,r,.45)}],
 z_rush:[.8,(d,r)=>{for(let i=0;i<4;i++)xTh(d,r,i*.075,130+i*14,58,.1,.9);xWh(d,r,0,.55,350,2600,1.3,1,.75);xNz(d,r,0,.5,.5,50,500,.2,1)}]});
/* 기술 이름에 맞는 소리. 이름으로 못 정하면 갈래와 속성으로 */
const SKN={'얼음 구슬':'orb',눈보라:'blz','서리 고리':'novi','빙하 송곳':'iceb',얼음덩이:'iceb',운석:'met',화염구:'fireb','용암 바위':'fireb','불의 벽':'wall','뼈 벽':'bone','뼈 감옥':'bone','뼈 혼령':'spir','번개':'thun','하늘의 주먹':'thun','벼락 폭풍창':'thun','연쇄 번개':'chn','전하 깎기':'novl','번개 고리':'novl','독 고리':'novp','독 폭발':'novp','시체 폭발':'fireb','축복받은 망치':'ham','거룩한 빛':'holy','거룩한 방패':'holy',염력:'psy','정신 폭발':'psy','기공 망치':'psy','회전 칼날':'blad','칼날 던지기':'blad','칼날 방패':'blad','전기 그물':'novl',불구슬:'fire',화룡:'fireb',화산:'volc','갈라진 땅':'volc','하늘 불비':'volc',태풍:'blz','회오리 갑옷':'wind',뇌우:'thun','지진파':'slam',후려치기:'slam',폭주:'slam',내려찍기:'leap',강타:'slam',기절치기:'slam',방패치기:'slam',응징:'holy','몸 바치기':'cut','회오리 베기':'whl','불발자국':'wall','비룡각':'kick','순간이동':'tele','뼈 갑옷':'bone'};
const skSnd=s=>{const a=s.e&&s.e!=='phys'?s.e:0,z={fire:'fire',cold:'ice',ltn:'zap',pois:'pois',mag:'holy'}[a],k=s.k;if(s.arrow||s.jav)return[s.n?'arwm':'arw',SKN[s.nm]||(a?s.aoe?{fire:'fireb',cold:'iceb',pois:'novp'}[a]||z:z:0)];if(SKN[s.nm])return[SKN[s.nm]];
 if(k==='finish')return[s.kick?'kick':'cut2'];if(k==='charge')return['chg',a?z:0];if(k==='strafe')return[s.spear?'stab':'cut2'];if(k==='melee')return[s.spear?'stab':s.hits>1?'cut2':'cut',a?z:0];if(k==='whirl')return['whl'];if(k==='leap')return['leap'];if(k==='rush')return['rush'];
 if(k==='summon')return[/wolf|bear|wolv/.test(s.mon)?'howl':'sum'];if(k==='shift')return['howl'];if(k==='corpse')return['sum'];if(k==='curse')return['curse'];if(k==='trap')return['trap',z];if(k==='buff'||k==='aura')return['buff',s.e==='cold'||s.id==='carm'?'ice':0];if(s.wind)return['wind'];if(s.bone)return['bone'];if(k==='cone')return[a?z:'slam'];return[z||'cut']};
const SKV={arw:.62,arwm:.7,ice:.75,fire:.75,zap:.7,cut:.75,cut2:.75,stab:.7,kick:.9,met:1.5,thun:1.35,iceb:1.1,orb:1.15,fireb:1.2,slam:1.15,novi:1.2,novl:1.2,novp:1.1,volc:1.2};
/* 이어서 쓰는 기술은 작게, 간격을 두고 */
function skSfx(s,k=1){const L=skSnd(s);SX.mu=0;L.forEach((n,i)=>{if(!n||!SX.b['z_'+n])return;const g=s.rapid?.5:1;if(s.rapid){if(G.t-(SX.rt||-9)<.19)return;SX.rt=G.t}sfx('z_'+n,(SKV[n]||.9)*g*k*(i?.75:1))});return SX.b['z_'+L[0]]?1:0}
/* 물건 하나의 소리. w: d 떨어짐, p 주움(늘 같은 소리), e 차거나 벗음 */
const itMat=i=>{const b=bs(i),t=b.ty;return b.cat==='w'?/bow|staff|wand|orb/.test(t)?'wood':'blade':b.cat==='a'?t==='shield'?b.tier?'mail':'wood':t==='armor'||t==='helm'?/robe|cap|leather|pelt/.test(b.ic)?'leather':'mail':/2$/.test(b.ic)?'mail':'leather':t==='rune'?b.rn>14?'runeh':'stone':t==='gem'||t==='jewel'?'gem':b.cat==='j'||t==='key'?'trink':b.cat==='p'||t==='pot'?'vial':t==='charm'||t==='ammo'||t==='cube'?'wood':t==='scroll'||t==='tome'?'paper':'trink'};
function itSnd(i,w,u,v=1){if(w==='p')return sfx('pick',.85*v,u);if(i.gold)return sfx('gold',.75*v,u);const q=i.q,m=itMat(i);sfx(m==='runeh'&&w!=='d'?'stone':m,(w==='d'?.9:.75)*v,u,w==='p'?1.06:1);if(w==='e'||bs(i).cat==='q')return;if(q>=4&&q<=7)sfx(w==='p'?'rare4':q===4?'rare4':q===5?'rare5':'rare6',(w==='p'?.35:q===4?.5:.85)*v,u)}
/* 기술에 맞는 함성. 장사 것이 아니면 보통의 버프 소리 */
const crySnd=s=>{const k=HERO[2].sk.findIndex(q=>q.nm===s.nm);if(k<0)return sfx('buff');const q={0:['gruntm',.82],2:['g_man',1.12],3:['cry',1],5:['g_big',.86],6:['g_man',.9],8:['g_big',.68],9:['cry',.84]}[k],b=SX.b['cry'+k];if(!q||!b)return sfx('cry',1.15);/* 사람 목소리 녹음을 높낮이만 바꿔 앞에 겹침 */sfx('cry'+k,.95);sfx(q[0],1.15,0,q[1])};
