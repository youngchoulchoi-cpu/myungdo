'use strict';
/* 맞고 쓰러지고 쏘는 순간의 모습. 재료는 모두 g_vfx.js 의 통에서 나옴.
   한꺼번에 몰리면 느려지지 않게 0.1초마다 뿜는 양을 정해 둠(fxOk) */
const FB={t:0,n:0},fxOk=(k=1)=>{if(Math.abs(G.t-FB.t)>.1){FB.t=G.t;FB.n=0}if(FB.n+k>(Q<1?5:10))return 0;FB.n+=k;return 1};
const cutMark=(x,y,z,len,a,c,w=.1,d=.17)=>VFX.cut(x,y,z,len,a,{w:w*.8,c,life:d*1.15});
/* 땅에 남는 핏자국 */
const splat=(x,z,r,c)=>VFX.decal('blood',x,z,{r:r*1.25,c,life:10});
const bcOf=u=>u===G.H?0x8a0c08:u.M.m.bc?u.M.m.bc:u.M.m.t==='rig'?0:u.M.m.k==='ghost'?0:0x7a0c08;
const resNo=(u,e)=>resOf(u,EK.indexOf(e))>=100;
/* 가장 센 속성. 물리는 pw 만큼만 침 */
const topE=(D,pw=.35)=>{let e='phys',v=(D.phys||0)*pw;for(const q of['fire','cold','ltn','pois','mag'])if((D[q]||0)>v){v=D[q];e=q}return e};
/* 맞은 자리 땅까지 이어짐: 같은 자리·같은 때에 겹치면 건너뜀 */
const LD={t:-9,x:0,z:0};
function land(e,x,z,k=1){if(G.t-LD.t<.09&&Math.hypot(x-LD.x,z-LD.z)<1)return;LD.t=G.t;LD.x=x;LD.z=z;const y=hgt(x,z);
 if(e==='fire'){VFX.decal('scorch',x,z,{r:.72*k,glow:.8,life:4});VFX.fire(x,y,z,{n:2*k,r:.35*k,s:.62*k,life:.8,d:.06})}
 else if(e==='cold'){VFX.decal('frost',x,z,{r:.95*k,glow:.4,life:3.2});VFX.spikes(x,z,{r:.5*k,n:3*k,h:.5*k,life:.75,sp:.05})}
 else if(e==='ltn'){const n=Q<1?2:3;for(let i=0;i<n;i++){const a=rf(0,TAU),r=rf(.7,1.3)*k;VFX.bolt(x,y+.1,z,x+Math.sin(a)*r,y+.05,z+Math.cos(a)*r,{w:.06,jag:.14,br:1,life:rf(.14,.28)})}VFX.decal('scorch',x,z,{r:.6*k,glow:.25,life:3})}
 else if(e==='pois'){VFX.decal('ooze',x,z,{r:.85*k,c:0x6a9a24,glow:.4,life:3.5});VFX.motes(x,y+.05,z,{n:3*k,r:.5*k,c:0x9ad048,up:.7})}
 else if(e==='mag'||e==='holy')VFX.decal('haze',x,z,{r:.95*k,c:VFX.EN[e].c,glow:.7,life:.8});
 else VFX.dust(x,z,{r:.5*k,n:3})}
/* 요괴가 맞음 */
function struckFx(u,D,src,tot,o){const pet=src&&src!==G.H,cr=D.cr&&!pet;/* 소리는 모두 g_hsd.js. 죽은 것은 killFx 에서 한 번만 */if(!u.dead||u.pet)HSD.hit({u,src,D,crit:cr?1:0,pet,melee:o.melee,power:tot/(u.mhp||1)});if(!fxOk(cr?2:1))return;
 const s=Math.min(1.7,u.sc||1),a=src&&src!==u?Math.atan2(u.x-src.x,u.z-src.z):rf(0,TAU),x=u.x-Math.sin(a)*.28*s,z=u.z-Math.cos(a)*.28*s,y=rf(.95,1.25)*s,big=clamp01(tot/(u.mhp||1)*2.2),sk=!pet&&(o.sk||VFX.sk);if(sk&&VFX.do(sk,'hit',u,D,tot,x,y,z,a,big))return;
 const e=topE(D),el=e!=='phys'&&!resNo(u,e);
 if(D.phys>0&&!JUI.blow(u,D,src,tot,o,a,big,cr)){const t=rf(-.9,.9)+(Math.random()<.5?0:Math.PI);if(o.melee||cr)cutMark(x,y,z,(1.3+big*.7)*s,t,0xfff0dc,cr?.15:.10,cr?.24:.17);
  VFX.sparks(x,y,z,{a,n:el?2:pet?3:6+big*6,v:8,wd:.75,c:0xffc070,life:.32,w:.017});const bc=bcOf(u);
  if(bc){VFX.drops(x,y,z,{a,wd:.6,n:5+big*13,v:3.4+big*3,c:bc,w:.03+big*.014});if(Math.random()<.22+big*.5)VFX.decal(Math.random()<.6?'bloodd':'blood',u.x+Math.sin(a)*.5,u.z+Math.cos(a)*.5,{r:.55+big*.6,c:bc,rot:1.571-a,life:10})}else{VFX.frag(x,y,z,{n:3+big*4,mat:2,a,wd:.8,v:3.6,s:.055});VFX.smoke(x,y,z,{n:1,a,v:1,s:.5,c:0x9a9284,al:.35,life:.6})}
  if(cr){/* 치명타: 엇갈린 두 줄, 튀는 쇳불, 아주 짧은 멈칫 */cutMark(x,y,z,2.2*s,t+1.25,0xffe2b0,.15,.24);VFX.sparks(x,y,z,{a,n:18,v:12,wd:1.1,c:0xffb050,life:.45});VFX.glow(x,y,z,{s:1.3*s,c:0xffc880,life:.1,al:.7});VFX.shock(x,y,z,1.3*s,.5);VFX.light(x,y+.5,z,0xffb050,6,.2);G.slow=Math.max(G.slow||0,.055);G.shake=Math.max(G.shake||0,.1)}}
 if(el){const k=((pet?.6:.85)+big*.6)*s;VFX.hit(e==='mag'&&sk&&sk.undead?'holy':e,x,y,z,a,k);if(!pet){land(e,u.x,u.z,.8*s+big*.5);if(e==='cold'&&(D.freeze||big>.13||u.dead))impale(u)}}
 for(const q of['fire','cold','ltn','pois','mag'])if(q!==e&&D[q]>0&&!resNo(u,q)&&D[q]>(D.phys||0)*.12)VFX.hit(q,x,y,z,a,.5*s)}
/* 쓰러뜨림: 피가 튀고 넋이 빠져나감. 마지막 한 방의 속성에 따라 타거나 얼어 깨짐 */
function killFx(u,D,src){{let t=0;for(const k of EK)t+=D[k]||0;HSD.kill({u,src,D,crit:D.cr&&src===G.H?1:0,over:Math.max(0,t/(u.mhp||1)-.4)})}deathFling(u,src,D);if(!fxOk(2))return;const s=Math.min(1.8,u.sc||1),x=u.x,z=u.z,y=1*s,bc=bcOf(u),a=src&&src!==u&&src.x!==undefined?Math.atan2(x-src.x,z-src.z):rf(0,TAU);let e='phys',v=0;for(const k of EK)if((D[k]||0)>v){v=D[k];e=k}
 if(e==='fire')VFX.blast('fire',x,.8*s,z,1.05*s);else if(e==='cold')VFX.blast('cold',x,.8*s,z,1*s);else if(e==='ltn'){VFX.hit('ltn',x,y,z,a,1.6);VFX.blast('ltn',x,.7*s,z,.9*s)}else if(e==='pois')VFX.blast('pois',x,.5,z,.95*s);else if(e==='mag')VFX.hit('mag',x,y,z,a,1.5);
 if(bc){VFX.drops(x,y,z,{n:18,a,wd:1.6,v:5*s,up:1,c:bc,w:.04});VFX.decal('blood',x,z,{r:1.2*s,c:bc,life:12});VFX.smoke(x,y*.8,z,{n:1,s:1*s,c:bc,al:.4,life:.5})}else{VFX.frag(x,y,z,{n:9*s,mat:2,a,wd:1.5,v:4.5,s:.09*s});VFX.dust(x,z,{r:.7*s,n:4})}
 const gc=u.k==='lizard'?0xb08a58:u.M.f==='u'?0x8fd8b0:u.M.f==='d'?0xff9060:0xa8c0e8;VFX.wisp(x,.2,z,{n:u.rk>=2?6:2,r:.3*s,s:.9*s,c:gc,up:1.5,life:1.3,d:.12});if(u.rk>=2){VFX.column('mag',x,z,.7*s,3.6,{c:gc});VFX.ring(x,z,{r:2.6*s,c:gc});VFX.shock(x,y,z,2.4*s,.8);G.shake=Math.max(G.shake||0,.12)}}
/* 주인공이 맞음: 맞은 쪽에서 붉게 갈라지고 화면 가장자리가 번쩍임 */
function heroFx(D,src,tot,o){const H=G.H,k=clamp01(tot/G.S.mhp),a=src&&src.x!==undefined?Math.atan2(H.x-src.x,H.z-src.z):rf(0,TAU);GFX.hitK=Math.min(.95,.3+k*3);GFX.hitT=now+.34;if(!o.quiet){HSD.hurt({src,D,power:k,melee:o.melee})}if(o.quiet||!fxOk(1))return;const x=H.x-Math.sin(a)*.3,z=H.z-Math.cos(a)*.3,y=rf(1,1.35);
 if(D.phys>0&&!JUI.blow(H,D,src,tot,o,a,Math.min(1,k*2.5),0)){cutMark(x,y,z,1.35+k*2,rf(-1,1),0xff8068,.12,.2);VFX.sparks(x,y,z,{a,n:5+k*16,v:8,c:0xff9a60,life:.3});VFX.drops(x,y,z,{a,wd:.8,n:5+k*28,v:3.5,c:0x8a0c08});if(k>.04)VFX.decal('bloodd',H.x+Math.sin(a)*.5,H.z+Math.cos(a)*.5,{r:.6+k,c:0x8a0c08,rot:1.571-a,life:10})}
 const e=topE(D,0);if(e!=='phys')VFX.hit(e,x,y,z,a,.8);if(k>.06)VFX.light(H.x,1.6,H.z,0xff3018,4+k*14,.22);G.shake=Math.max(G.shake||0,Math.min(.24,.03+k*.6))}
{const f=hurt;hurt=function(u,D,src,o={}){const was=u.dead,mu=VFX.mu;VFX.mu=0;try{const r=f(u,D,src,o);try{if(u===G.H){if(r>0)heroFx(D,src,r,o)}else{gOff(()=>{if(r>0&&!o.quiet)struckFx(u,D,src,r,o);if(!was&&u.dead&&!u.pet)killFx(u,D,src)})/* 맞은 이의 모습은 땅을 깨지 않음 */}}catch(e){fxErr(e)}return r}finally{VFX.mu=mu}}}
let fxE=0;const fxErr=e=>{if(!fxE++)console.error('이펙트',e)};
/* 처음 쓰는 기술에서 멈칫하지 않게, 지역에 들어올 때 이펙트 셰이더를 한 번에 준비해 둠.
   무기를 휘두른 자국은 띠 셰이더를 바꿔 쓴 것이라 따로 준비. fxWT 는 준비한 셰이더가 버려지지 않게 붙들어 둠 */
let fxW=0,fxWT=null;function fxWarm(){if(fxW)return;fxW=1;const g=new T.Group(),ms=Object.keys(FXK).map(k=>fxS(k,0xffffff,k==='circ'?{map:circT}:k==='crack'?{map:crackT}:{}));ms.push(fxM(0xffffff));{const o={},t=trailFor(o,0xffffff);trails.splice(trails.indexOf(t),1);sc.remove(t.m);fxWT=t.m.material}for(const m of[...ms,fxWT]){const o=new T.Mesh(m.defines&&m.defines.RB?ribG(4,1):flat,m);o.frustumCulled=false;o.layers.enable(1);g.add(o)}g.position.y=-60;sc.add(g);VFX.warm();R.compile(sc,cam);try{gRender()}finally{sc.remove(g)}for(const m of ms)freeM(m)}
{const f=enter;enter=async function(...a){const r=await f(...a);try{fxWarm()}catch(e){fxErr(e)}return r}}
/* ── 구를 때 바닥에서 이는 것 ── 바닥마다 다름: 흙 먼지, 젖은 땅 흙탕, 숲 낙엽, 눈가루, 얼음 조각, 돌바닥 잔먼지, 재와 불티, 물가 물보라 */
const RGK={dry:'sand',tomb:'sand',moor:'damp',grave:'dirt',cave:'dirt',pine:'leaf',marsh:'mud',swamp:'mud',hell:'ash',lava:'emb',snow:'snow',ice:'ice',jail:'stone',temple:'stone',ruin:'wet',void:'stone'},
 rgK=(x,z)=>{const m=G.m;if(!m)return'dirt';/* 첫 화면에는 땅이 없음 */const th=m.thm;/* 마을의 널길과 박석 */const q=(z|0)*m.w+(x|0);if(m.wt&&m.wt[q])return'wood';if(m.pv&&m.pv[q])return'stone';if(th.liq)for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(m.at(x+a*.9,z+b*.9)===2)return th.lava?'emb':'wat';const k=RGK[thKey(th)]||'dirt';/* 비에 젖고 눈에 덮인 땅 */return DAY.on&&k!=='snow'&&k!=='stone'?DAY.snw>.45?'snow':DAY.wet>.6&&k!=='mud'&&k!=='emb'?'damp':k:k};
/* s: 0 차고 나감, 1 어깨가 닿음, 2 일어서며 미끄러짐 */
function rollFx(s,dx,dz){const H=G.H;if(!H||!G.m)return;const x=H.x,z=H.z,y=hgt(x,z),k=rgK(x,z),bk=s===2?-.7:1,th=G.m.thm,/* 장면 밝기에 맞춤: 밤과 굴속에서 먼지만 환하지 않게 */lm=th.day?.9:th.in?.42:.52,C_=new T.Color(),dim=(c,q=1)=>{C_.set(c);return C_.multiplyScalar(lm*q).getHex()},N=n=>s===3?(Math.random()<.75?1:0):Math.ceil(n*Q*(s===1?1:.7)),
 cl=(n,c,l,sz,up=.35,sp=1)=>{for(let i=0,e=N(n);i<e;i++){const a=rf(-.45,.45),vx=(-dx*rf(.2,1.1)*bk+a*dz*2)*sp,vz=(-dz*rf(.2,1.1)*bk-a*dx*2)*sp;VFX.smoke(x+a*dz*1.3+rf(-.2,.2),y+sz*.22,z-a*dx*1.3+rf(-.2,.2),{s:sz*1.15,c,al:.38,up:rf(.1,.5)*up,a:Math.atan2(vx,vz),wd:.01,v:Math.hypot(vx,vz),life:rf(.8,1.5)*l,drag:2.9})}},
 bit=(n,C,sz,v,g=9,l=.5)=>{for(let i=0,e=N(n);i<e;i++){const a=rf(-1,1),vx=(-dx*rf(.3,1)*bk+a*dz)*v,vz=(-dz*rf(.3,1)*bk-a*dx)*v;if(k==='leaf')VFX.paper(x+a*.3*dz,y+.07,z-a*.3*dx,{n:1,kd:'leaf',s:.05,v:1.4,up:1.4,c:C[i%C.length],life:1.2});else VFX.drops(x+a*.3*dz,y+.07,z-a*.3*dx,{n:1,a:Math.atan2(vx,vz),wd:.05,v:Math.hypot(vx,vz)*1.2,up:.9,c:C[i%C.length],w:sz*.4,life:l*1.3})}};
 if(k==='sand'){cl(9,0xb99c6c,1,.42,.55);bit(5,[0x8a6c40,0xa88a58],.05,1.6)}
 else if(k==='dirt'){cl(7,0x85735c,.85,.36,.42);bit(4,[0x4a3c2c,0x6a5842],.05,1.6)}
 else if(k==='damp'){cl(4,0x6e6456,.6,.28,.26);bit(6,[0x3a3024,0x544836],.055,1.7)}
 else if(k==='mud'){bit(10,[0x2e2a1c,0x463e28,0x5c6a5a],.065,2);cl(2,0x56604e,.5,.24,.2)}
 else if(k==='leaf'){cl(4,0x6c6450,.7,.3,.3);bit(9,[0x8a5a2a,0x6a7a34,0xa07030,0x54602c],.075,1.7,2.4,1.1)}
 else if(k==='snow'){cl(10,0xe4eefa,.95,.38,.6);bit(8,[0xffffff,0xd8e8fa],.05,2,6,.65)}
 else if(k==='ice'){cl(3,0xc8e0f6,.55,.26,.25);bit(9,[0xe8f6ff,0xa8d4f4],.045,2.3)}
 else if(k==='wat'){bit(14,[0xa8c4cc,0xd8ecf0,0x88a8b0],.06,2.5);ringP(x,y+.05,z,.9,0x9ab8c0,.35)}
 else if(k==='wet'){bit(8,[0x9ab0b4,0x6a7c78],.045,1.8);cl(2,0x78827e,.5,.24,.2)}
 else if(k==='ash'){cl(8,0x5c6068,1,.38,.5);bit(3,[0x3a3c42],.05,1.5)}
 else if(k==='emb'){cl(6,0x4a3a34,.9,.36,.5);VFX.motes(x,y+.1,z,{n:N(5),r:.3,c:0xff7a28,vx:-dx*.7,vz:-dz*.7,up:1.3,life:.8})}
 else{cl(4,0x8c8880,.6,.26,.24);if(s===1)bit(3,[0x6a6660],.035,1.6)}
 if(s===1)stepSnd(HERO[G.c.cls].id,k,1.15,1)}
