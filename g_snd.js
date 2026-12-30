'use strict';
/* 소리: 모두 그 자리에서 만들어 냄 */
const AU={c:null,vs:.8,vm:.5,last:{},th:'',nx:0,k:0,war:0};
try{const o=JSON.parse(localStorage.getItem('mdo.opt')||'{}');if(o.vs!==undefined)AU.vs=o.vs;if(o.vm!==undefined)AU.vm=o.vm}catch{}
function audioOn(){if(AU.c){if(AU.c.state==='suspended')AU.c.resume().catch(()=>0);return}try{const C=AU.c=new(window.AudioContext||window.webkitAudioContext)();const lim=C.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.connect(C.destination);AU.s=C.createGain();AU.m=C.createGain();AU.s.gain.value=AU.vs;AU.m.gain.value=AU.vm;AU.s.connect(lim);AU.m.connect(lim);const n=C.sampleRate*2,b=AU.nb=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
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
function sfx(n,v=1,u){const C=AU.c;if(!C||C.state!=='running'||!SND[n]||AU.vs<=0)return;const t=C.currentTime;if(t-(AU.last[n]||-1)<(n==='hit'||n==='swing'?.045:.07))return;AU.last[n]=t;let pan=0;if(u&&G.H&&u!==G.H){const dx=u.x-G.H.x,dz=u.z-G.H.z,d=Math.hypot(dx,dz);if(d>20)return;v*=1/(1+d*.11);pan=clamp((dx-dz)*.05,-.8,.8)}const g=C.createGain();g.gain.value=Math.min(1.6,v)*.5;if(C.createStereoPanner&&pan){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(AU.s)}else g.connect(AU.s);AU.o=g;try{SND[n]()}catch{}}
/* ── 바탕 음악: 지역마다 다른 음계와 악기 ── */
const PENT=[0,3,5,7,10],MUS={town:{r:146.8,s:[0,2,5,7,9],sp:.62,pad:1,d:0},moor:{r:110,s:PENT,sp:1.05,pad:1,d:.25},dry:{r:123.5,s:[0,1,5,7,8],sp:.9,pad:1,d:.4},swamp:{r:98,s:[0,2,3,7,8],sp:.95,pad:1,d:.3},hell:{r:65.4,s:[0,1,5,6,10],sp:1.2,pad:1.4,d:.6},snow:{r:130.8,s:[0,2,5,7,9],sp:1.15,pad:1.2,d:.2},cave:{r:73.4,s:[0,1,3,7,8],sp:1.7,pad:1.3,d:.15},boss:{r:73.4,s:[0,1,3,6,7],sp:.3,pad:1,d:1}};
const pluckS=(f,v,d=1.9)=>{const C=AU.c,t=C.currentTime,g=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(f*8,t);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);for(const[k,a,ty]of[[1,1,'triangle'],[2.003,.3,'sine'],[1,.22,'sawtooth']]){const o=C.createOscillator(),q=C.createGain();o.type=ty;q.gain.value=a;o.frequency.setValueAtTime(f*k*1.025,t);o.frequency.exponentialRampToValueAtTime(f*k,t+.05);const vb=C.createOscillator(),vg=C.createGain();vb.frequency.value=5.2;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*k*.012,t+.6);vb.connect(vg);vg.connect(o.frequency);o.connect(q);q.connect(lp);o.start(t);vb.start(t);o.stop(t+d);vb.stop(t+d)}lp.connect(g);g.connect(AU.m);g.connect(AU.rv)};
const padS=(f,v,d)=>{const C=AU.c,t=C.currentTime,g=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d);for(const k of[1,1.004,1.5]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.connect(lp);o.start(t);o.stop(t+d+.1)}lp.connect(g);g.connect(AU.rv)};
const bukS=(v,hi)=>{const C=AU.c,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(hi?190:92,t);o.frequency.exponentialRampToValueAtTime(hi?120:44,t+.2);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+(hi?.2:.55));o.connect(g);g.connect(AU.m);g.connect(AU.rv);o.start(t);o.stop(t+.6);sN(hi?1300:500,200,.06,v*.4,1,'bandpass',.002,0,AU.m)};
function musicTick(dt){const C=AU.c;if(!C||C.state!=='running'||AU.vm<=0)return;const t=C.currentTime;if(t<AU.nx)return;const th=G.boss?'boss':!G.m?'town':G.town?'town':G.m.thm.in?'cave':{moor:'moor',grave:'moor',pine:'moor',marsh:'swamp',dry:'dry',swamp:'swamp',ruin:'swamp',hell:'hell',lava:'hell',snow:'snow',ice:'snow',void:'cave',temple:'moor'}[G.m.A.th]||'moor',M=MUS[th];AU.nx=t+M.sp*(Math.random()<.25?.5:1);const k=AU.k++;if(k%Math.max(4,Math.round(9/M.sp))===0)padS(M.r*(Math.random()<.3?.75:.5),.05*M.pad,9.5);if(Math.random()<(th==='boss'?.55:.62)){AU.n=clamp((AU.n===undefined?5:AU.n)+rr(-2,2),0,11);const i=AU.n,s=M.s,f=M.r*Math.pow(2,(s[i%5]+12*(i/5|0))/12);pluckS(f,.13*(th==='town'?1:.85))}if(M.d&&(k%4===0||th==='boss'&&k%4!==3)&&Math.random()<M.d+.1)bukS(.28*Math.min(1,.4+M.d),th==='boss'&&k%4===2)}
