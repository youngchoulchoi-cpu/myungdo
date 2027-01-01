'use strict';
/* 화려한 이펙트: 속성별 타격, 치명타, 처치, 주인공 피격, 시전 문양과 기 모으기, 날아가는 꼬리.
   한꺼번에 몰리면 느려지지 않게 0.1초마다 뿜는 양을 정해 둠(fxOk) */
const FB={t:0,n:0},fxOk=(k=1)=>{if(Math.abs(G.t-FB.t)>.1){FB.t=G.t;FB.n=0}if(FB.n+k>(Q<1?5:10)||pLive>PN*.8)return 0;FB.n+=k;return 1};
const _fr=V(),_fu=V();
/* 화면에 곧게 그어지는 베인 자국 */
function cutMark(x,y,z,len,a,c,w=.1,d=.17){_fr.setFromMatrixColumn(cam.matrixWorld,0);_fu.setFromMatrixColumn(cam.matrixWorld,1);const q=_fr.clone().multiplyScalar(Math.cos(a)).addScaledVector(_fu,Math.sin(a)),o=V(x,y,z);for(const[k,cc]of[[1,c],[.42,0xffffff]]){const g=ribG(10),P=[];for(let i=0;i<10;i++)P.push(o.clone().addScaledVector(q,(i/9-.5)*len*(.75+.25*k)));const W=t=>u=>w*k*2.4*Math.sin(Math.PI*Math.min(1,Math.max(.001,u)))*(1-t*t)+.0005;ribSet(g,P,W(0));const m=eff(g,fxS('rib',cc,{dt:false}),d*(.8+.4*k),(m,t)=>ribSet(g,P,W(t)));m.userData.own=1;m.renderOrder=9}}
/* 한쪽으로 튀는 불똥 */
const sparks=(x,y,z,a,c,n,sp=8,wd=.8)=>{n=Math.ceil(n*Q);for(let i=0;i<n;i++){const b=a+rf(-wd,wd),v=sp*rf(.35,1);part(x,y+rf(-.15,.15),z,Math.sin(b)*v,rf(.3,4.2),Math.cos(b)*v,rf(.18,.45),rf(.06,.13),i%3?c:0xffffff,12,1.5,1)}};
/* 땅에 남는 핏자국 */
let splM;const SPL=[];function splat(x,z,r,c){if(!splM)splM=[0,1,2].map(()=>cv(128,g=>{g.translate(64,64);g.fillStyle='#fff';const b=(X,Y,R)=>{g.beginPath();for(let i=0;i<=14;i++){const a=i/14*TAU,q=R*(1+rf(-.22,.22));g.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}g.fill()};b(0,0,rf(16,24));for(let i=0;i<16;i++){const a=rf(0,TAU),d=rf(18,58);b(Math.cos(a)*d,Math.sin(a)*d,rf(1.5,7)*(1-d/75))}}));
 let m;if(SPL.length<(Q<1?12:26)){m=new T.Mesh(flat,new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.42,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,alphaMap:splM[0]}));m.renderOrder=2;sc.add(m)}else m=SPL.shift();SPL.push(m);m.material.alphaMap=splM[rr(0,2)];m.material.color.set(c).multiplyScalar(.3);m.position.set(x,.035,z);m.rotation.y=rf(0,TAU);const s=r*rf(.8,1.2);const id=m.sid=(m.sid||0)+1;m.visible=true;fx.push({m:null,t:0,dur:9,upd:(q,k)=>{if(m.sid!==id)return;m.scale.setScalar(s*(.55+.45*Math.min(1,k*40)));m.material.opacity=.85*Math.min(1,(1-k)*3);if(k>=1)m.visible=false}})}
const bcOf=u=>u===G.H?0x8a0c08:u.M.m.bc?u.M.m.bc:u.M.m.t==='rig'?0:u.M.m.k==='ghost'?0:0x7a0c08;
/* 속성별로 몸에 닿는 순간 */
function elemFx(e,x,y,z,a,k=1){if(e==='fire'){flare(x,y,z,1.5*k,0xff9a30,.16);for(let i=0;i<7*Q*k;i++)part(x+rf(-.3,.3),y+rf(-.5,.3),z+rf(-.3,.3),Math.sin(a)*rf(0,2.4)+rf(-.8,.8),rf(1,3.4),Math.cos(a)*rf(0,2.4)+rf(-.8,.8),rf(.3,.6),rf(.45,.95)*k,i%3?0xff5a14:0xffb040,-2,1.4,2);sparks(x,y,z,a,0xff8a20,7*k,7,1.3);smoke(x,y,z,1,.3,.8*k,0x2a211c,1.4,.9)}
 else if(e==='cold'){flare(x,y,z,1.3*k,0xaee6ff,.16);ringP(x,y,z,1.7*k,0x9fdcff,.24);for(let i=0;i<11*Q*k;i++){const b=a+rf(-1.6,1.6),v=rf(1.5,6);part(x,y+rf(-.3,.3),z,Math.sin(b)*v,rf(.5,4.5),Math.cos(b)*v,rf(.35,.7),rf(.08,.2),0xc4ecff,12,.8,4)}for(let i=0;i<2;i++)part(x+rf(-.2,.2),y-.3,z+rf(-.2,.2),rf(-.5,.5),.3,rf(-.5,.5),1,1.1*k,0xa8c8dc,0,1,3)}
 else if(e==='ltn'){flare(x,y,z,1.7*k,0xc8dcff,.14);const n=Q<1?2:4;for(let i=0;i<n;i++){const b=rf(0,TAU),r=rf(.6,1.25)*k;zig(V(x,y+rf(-.4,.5),z),V(x+Math.cos(b)*r,y+rf(-.9,.7),z+Math.sin(b)*r),0xa8c8ff,.055,rf(.12,.24))}sparks(x,y,z,a,0xb8d0ff,6*k,9,2.4)}
 else if(e==='pois'){for(let i=0;i<7*Q*k;i++)part(x+rf(-.3,.3),y+rf(-.4,.3),z+rf(-.3,.3),rf(-1.4,1.4),rf(.8,2.6),rf(-1.4,1.4),rf(.4,.8),rf(.1,.24),i%2?0x8af040:0x50c020,3,1,0);for(let i=0;i<2;i++)part(x,y,z,rf(-.6,.6),.5,rf(-.6,.6),1.1,1*k,0x50a020,-.1,1,3)}
 else if(e==='mag'){flare(x,y,z,1.5*k,0xd0a8ff,.18);ringP(x,y,z,1.9*k,0xb890ff,.28);for(let i=0;i<9*Q*k;i++){const b=i*2.4,v=rf(1,4);part(x,y,z,Math.cos(b)*v,rf(.5,3),Math.sin(b)*v,rf(.4,.8),rf(.12,.26),i%3?0xb890ff:0xf0e0ff,-.6,1.6,i%2?7:0)}}}
/* 요괴가 맞음 */
function struckFx(u,D,src,tot,o){const pet=src&&src!==G.H,cr=D.cr&&!pet;{/* 소리: 치명타와 속성. 화살·주문은 여기서만 타격음이 남 */if(cr)sfx('crit',1,u);else if(D.phys>0&&!o.melee)sfx('hit',pet?.5:.85,u);let e=0,v=0;for(const k of['fire','cold','ltn','pois','mag'])if((D[k]||0)>v&&resOf(u,EK.indexOf(k))<100){v=D[k];e=k}if(e&&v>(D.phys||0)*.25)sfx({fire:'ifire',cold:'iice',ltn:'iltn',pois:'ipois',mag:'imag'}[e],(pet?.4:.7)+clamp01(tot/(u.mhp||1))*.4,u)}if(!fxOk(cr?2:1))return;const s=Math.min(1.7,u.sc||1),a=src&&src!==u?Math.atan2(u.x-src.x,u.z-src.z):rf(0,TAU),x=u.x-Math.sin(a)*.28*s,z=u.z-Math.cos(a)*.28*s,y=rf(.95,1.25)*s,big=clamp01(tot/(u.mhp||1)*2.2);
 if(D.phys>0){const c=cr?0xffc850:o.melee?0xffe6c0:0xffd8a0,t=rf(-.9,.9)+(Math.random()<.5?0:Math.PI);cutMark(x,y,z,(1.25+big*.7)*s,t,c,cr?.15:.095,cr?.24:.17);flare(x,y,z,(.95+big*.5)*s,c,.12);sparks(x,y,z,a,c,pet?3:6+big*6,8,.75);
  const bc=bcOf(u);if(bc){for(let i=0;i<(3+big*9)*Q;i++){const b=a+rf(-.6,.6),v=rf(1.5,6);part(x,y,z,Math.sin(b)*v,rf(.6,4),Math.cos(b)*v,rf(.35,.7),rf(.06,.16),bc,13,.7,4)}if(Math.random()<.22+big*.5)splat(u.x+Math.sin(a)*rf(.3,1.1),u.z+Math.cos(a)*rf(.3,1.1),.35+big*.5,bc)}else for(let i=0;i<5*Q;i++){const b=a+rf(-.8,.8);part(x,y,z,Math.sin(b)*rf(1,5),rf(1,4),Math.cos(b)*rf(1,5),rf(.4,.7),rf(.07,.16),0xcfc6ae,13,.7,4)}
  if(cr){/* 치명타: 엇갈린 두 줄, 금빛 터짐, 아주 짧은 멈칫 */cutMark(x,y,z,2.1*s,t+1.25,0xffa030,.13,.26);flare(x,y,z,2.7*s,0xffd070,.2);ringP(x,y,z,2.5*s,0xffb040,.3);sparks(x,y,z,a,0xffc040,16,12,1.1);flash(x,y+.5,z,0xffb050,6,.2);G.slow=Math.max(G.slow||0,.055);G.shake=Math.max(G.shake||0,.1)}}
 for(const e of['fire','cold','ltn','pois','mag'])if(D[e]>0&&resOf(u,EK.indexOf(e))<100&&(!(D.phys>0)||D[e]>D.phys*.12))elemFx(e,x,y,z,a,(pet?.6:.85)+big*.6)}
/* 쓰러뜨림: 피가 튀고 넋이 빠져나감. 마지막 한 방의 속성에 따라 타거나 얼어 깨짐 */
function killFx(u,D,src){killSnd(u);deathFling(u,src,D);if(!fxOk(2))return;const s=Math.min(1.8,u.sc||1),x=u.x,z=u.z,y=1*s,bc=bcOf(u);let e='phys',v=0;for(const k of EK)if((D[k]||0)>v){v=D[k];e=k}
 if(e==='fire')blast(x,.8*s,z,1.15*s,0xff6a18);else if(e==='cold')iceBurst(x,z,1.25*s);else if(e==='ltn'){elemFx('ltn',x,y,z,0,1.6);wave(x,z,1.6*s,0xa8c8ff,.35)}else if(e==='pois')smoke(x,.4,z,6,.7*s,1.3,0x4a9020,.9,1.5);else if(e==='mag')elemFx('mag',x,y,z,0,1.5);
 if(bc){for(let i=0;i<14*Q;i++){const a=rf(0,TAU),q=rf(1,5.5);part(x,y,z,Math.cos(a)*q,rf(2,6),Math.sin(a)*q,rf(.5,.9),rf(.08,.2),bc,14,.6,4)}splat(x,z,.95*s,bc);puff(x,y*.8,z,0,.6,0,.55,.9*s,bc)}else burst(x,y,z,0xd8ccb0,14,5,.18,.6);
 const gc=u.M.f==='u'?0x90ffc0:u.M.f==='d'?0xff9060:0xb8d4ff,n=Math.ceil((u.rk>=2?14:6)*Q);for(let i=0;i<n;i++){const a=rf(0,TAU);part(x+Math.cos(a)*.35,rf(.2,1)*s,z+Math.sin(a)*.35,Math.cos(a)*.3,rf(1.2,2.8),Math.sin(a)*.3,rf(.8,1.5),rf(.14,.34),gc,-.5,.7,0)}if(u.rk>=2){pillar(x,z,.7*s,3.6,gc,.7);wave(x,z,2.6*s,gc,.5);G.shake=Math.max(G.shake||0,.12)}}
/* 주인공이 맞음: 맞은 쪽에서 붉게 갈라지고 화면 가장자리가 번쩍임 */
function heroFx(D,src,tot,o){const H=G.H,k=clamp01(tot/G.S.mhp),a=src&&src.x!==undefined?Math.atan2(H.x-src.x,H.z-src.z):rf(0,TAU);GFX.hitK=Math.min(.95,.3+k*3);GFX.hitT=now+.34;if(!o.quiet){sfx('hurt',.6+k*2.2);if(!(D.phys>0))for(const e in{fire:1,cold:1,ltn:1,pois:1,mag:1})if(D[e]>0){sfx({fire:'ifire',cold:'iice',ltn:'iltn',pois:'ipois',mag:'imag'}[e],.7);break}}if(o.quiet||!fxOk(1))return;const x=H.x-Math.sin(a)*.3,z=H.z-Math.cos(a)*.3,y=rf(1,1.35);
 if(D.phys>0){cutMark(x,y,z,1.35+k*2,rf(-1,1),0xff3a20,.12,.2);flare(x,y,z,1.1+k*2,0xff5a30,.14);sparks(x,y,z,a,0xff8050,6+k*20,8,.9);for(let i=0;i<(5+k*30)*Q;i++){const b=a+rf(-.8,.8),v=rf(1,5);part(x,y,z,Math.sin(b)*v,rf(.8,4),Math.cos(b)*v,rf(.35,.7),rf(.06,.14),0x8a0c08,13,.7,4)}if(k>.04)splat(H.x+Math.sin(a)*.5,H.z+Math.cos(a)*.5,.4+k,0x8a0c08)}
 for(const e of['fire','cold','ltn','pois','mag'])if(D[e]>0)elemFx(e,x,y,z,a,.9);if(k>.06){flash(H.x,1.6,H.z,0xff3018,4+k*14,.22);ringP(H.x,1.1,H.z,1.7+k*2,0xff4028,.24)}G.shake=Math.max(G.shake||0,Math.min(.24,.03+k*.6))}
{const f=hurt;hurt=function(u,D,src,o={}){const was=u.dead,r=f(u,D,src,o);try{if(u===G.H){if(r>0)heroFx(D,src,r,o)}else{if(r>0&&!o.quiet)struckFx(u,D,src,r,o);if(!was&&u.dead&&!u.pet)killFx(u,D,src)}}catch(e){fxErr(e)}return r}}
let fxE=0;const fxErr=e=>{if(!fxE++)console.error('이펙트',e)};
/* 기 모으기: 발밑에 문양이 펼쳐지고 빛이 손으로 빨려 듦 */
function chargeFx(s,T_){sfx({fire:'cfire',cold:'cice',ltn:'cltn',pois:'cpois',mag:'cmag'}[s.e]||'cast',.7);const H=G.H,c=EC[s.e]||s.col||0xffe0b0;ground('circ',H.x,H.z,1.55,c,Math.max(.4,T_*1.5),0,{map:circT,op:.7});const n=Math.ceil(13*Q);for(let i=0;i<n;i++)later(()=>{if(H.dead)return;const hx=H.x+Math.sin(H.ry)*.45,hz=H.z+Math.cos(H.ry)*.45,a=rf(0,TAU),r=rf(.8,1.5),y=rf(.2,2.2),l=.2;part(hx+Math.cos(a)*r,y,hz+Math.sin(a)*r,-Math.cos(a)*r/l,(1.35-y)/l,-Math.sin(a)*r/l,l,rf(.12,.26),i%3?c:0xffffff,0,.3,i%2?1:0)},Math.max(.01,T_*.28*i/n));for(let i=0;i<8*Q;i++){const a=i/8*TAU;part(H.x+Math.cos(a)*1.3,.1,H.z+Math.sin(a)*1.3,-Math.sin(a)*1.6,rf(1.2,3),Math.cos(a)*1.6,rf(.4,.8),rf(.1,.2),c,-.4,.7,0)}}
{const f=doSk;doSk=function(i,x,z,tg){const r=f(i,x,z,tg);if(r!==1)return r;try{const H=G.H,S=G.S,s=i>=0?hsk(i):null,T_=H.act?H.act.T:.4,k=s?s.k:'melee',bow=!s&&S.bow||s&&(s.arrow||s.jav)||!s&&/throw/.test(S.ty)&&!(tg&&dst(tg,H)<=reach(tg)+.3);if(G.form)return r;if(bow){if(s&&e_fl(s)&&fxOk(1)){const c=EC[s.e];for(let q=0;q<7*Q;q++){const a=rf(0,TAU);part(H.x+Math.sin(H.ry)*.6+Math.cos(a)*.7,1.3+rf(-.5,.5),H.z+Math.cos(H.ry)*.6+Math.sin(a)*.7,-Math.cos(a)*3.4,0,-Math.sin(a)*3.4,.2,rf(.12,.22),c,0,.3,0)}}}
  else if(/^(melee|charge|finish)$/.test(k)&&!(s&&s.kick)){const n=s?Math.min(4,Math.floor(Array.isArray(s.hits)?lv(s.hits,skl(i)):s.hits||1)||1):1,c=s?EC[s.e]&&s.e!=='phys'?EC[s.e]:s.toMag?0xb060ff:0xffc070:S.wElem?EC[S.wElem]:0xffffff,g=H.act;if(s)sfx('bigswing',.85);for(let q=0;q<n;q++)later(()=>{if(H.act!==g&&n>1||H.dead)return;const e=(FB.sw=!FB.sw)?1:-1;slash(H.x,1.12,H.z,s?1.85:1.55,H.ry,rf(-.12,.12),c,s?.22:.17,e*rf(.25,.6))},Math.max(.01,T_*(q+(n>1?.36:.3))/n))}
  else if(s&&!s.rapid&&!/^(tele|whirl|leap|rush|strafe|shift)$/.test(k)&&fxOk(1))chargeFx(s,T_)}catch(e){fxErr(e)}return r}}
/* 활을 놓는 순간 */
{const f=shootW;shootW=function(s,l,x,z,tg){const r=f(s,l,x,z,tg);try{const H=G.H,c=e_fl(s)?EC[s.e]:G.S.wElem?EC[G.S.wElem]:0xffe6b0,a=H.ry,X=H.x+Math.sin(a)*.7,Z=H.z+Math.cos(a)*.7;if(fxOk(.5)){ringP(X,1.3,Z,e_fl(s)?1.5:.8,c,.16);flare(X,1.3,Z,e_fl(s)?1.3:.6,c,.09);sparks(X,1.3,Z,a,c,e_fl(s)?7:3,9,.35)}}catch(e){fxErr(e)}return r}}
/* 날아가는 꼬리 */
function misFx(m,dt){m.ft_=(m.ft_||0)+dt;const g=Q<1?.055:.03;if(m.ft_<g)return;m.ft_=0;if(pLive>PN*.7)return;const x=m.x,z=m.z,y=m.y,b=m.arrow?.75:1+Math.min(1.4,(m.size||.2)*1.2),bx=-m.vx*.12,bz=-m.vz*.12,e=m.e;
 if(e==='fire'){part(x+rf(-.08,.08),y,z+rf(-.08,.08),bx+rf(-.5,.5),rf(.4,1.6),bz+rf(-.5,.5),rf(.25,.5),rf(.3,.6)*b,Math.random()<.4?0xffb040:0xff5a14,-1.5,1,2);part(x,y,z,bx+rf(-2,2),rf(0,2.4),bz+rf(-2,2),rf(.3,.6),.09,0xffa040,5,.8,1)}
 else if(e==='cold'){part(x+rf(-.12,.12),y+rf(-.12,.12),z+rf(-.12,.12),bx+rf(-.7,.7),rf(-.4,.8),bz+rf(-.7,.7),rf(.35,.7),rf(.07,.15)*b,0xd0f0ff,3,1,4);if(Math.random()<.4)part(x,y,z,bx*.4,.1,bz*.4,.6,.45*b,0xa8c8dc,0,1,3)}
 else if(e==='ltn'){part(x,y,z,bx+rf(-3,3),rf(-2,3),bz+rf(-3,3),rf(.12,.26),.1,0xc8dcff,0,1,1);if(Math.random()<(Q<1?.12:.28)){const a=rf(0,TAU);zig(V(x,y,z),V(x+Math.cos(a)*.6*b,y+rf(-.5,.5),z+Math.sin(a)*.6*b),0xa8c8ff,.035,.1)}}
 else if(e==='pois'){part(x,y,z,bx*.4,-.3,bz*.4,rf(.5,.9),.42*b,0x50a020,-.1,1,3);part(x,y,z,rf(-.6,.6),rf(-.5,.8),rf(-.6,.6),.5,.12,0x90f050,3,1,0)}
 else if(e==='mag'){part(x+rf(-.15,.15),y+rf(-.15,.15),z+rf(-.15,.15),bx+rf(-.6,.6),rf(-.2,.9),bz+rf(-.6,.6),rf(.35,.7),rf(.1,.22)*b,m.col||0xb890ff,-.4,1,Math.random()<.4?7:0)}
 else if(m.arrow&&m.side===0)part(x,y,z,bx,rf(-.1,.2),bz,.22,.13,0xffe6c0,0,1,0)}
{const f=missile;missile=function(o){const m=f(o),t=m.tick;if(m.notrail&&!m.e||m.quiet)return m;m.tick=(m,dt)=>{if(t)t(m,dt);misFx(m,dt)};return m}}
/* 터지는 곳: 겹으로 퍼지는 고리와 솟구치는 불똥 */
{const f=boom;boom=function(s,l,x,z,not){f(s,l,x,z,not);try{const c=EC[s.e]||0xffe0b0,r=s.aoe||2;if(!fxOk(2))return;circle(x,z,r*.9,c,.7);later(()=>wave(x,z,r*1.25,c,.42),.09);for(let i=0;i<14*Q;i++){const a=rf(0,TAU);part(x+Math.cos(a)*r*.2,.3,z+Math.sin(a)*r*.2,Math.cos(a)*rf(.5,2.4),rf(5,11),Math.sin(a)*rf(.5,2.4),rf(.5,1),rf(.1,.2),i%3?c:0xffffff,11,.6,1)}G.shake=Math.max(G.shake||0,Math.min(.2,.05+r*.03))}catch(e){fxErr(e)}}}
{const f=ringNova;ringNova=function(x,z,R_,e,g,o={}){f(x,z,R_,e,g,o);try{const c=o.c||EC[e];if(!fxOk(2))return;circle(x,z,Math.min(3.4,R_*.5),c,.8);pillar(x,z,.9,3.6,c,.45);later(()=>wave(x,z,R_*.75,c,.4),.12)}catch(e){fxErr(e)}}}
/* 처음 쓰는 기술에서 멈칫하지 않게, 지역에 들어올 때 이펙트 셰이더를 한 번에 준비해 둠 */
/* 무기를 휘두른 자국은 띠 셰이더를 바꿔 쓴 것이라 따로 준비해야 첫 칼질에서 멈칫하지 않음. fxWT 는 준비한 셰이더가 버려지지 않게 붙들어 둠 */
let fxW=0,fxWT=null;function fxWarm(){if(fxW)return;fxW=1;const g=new T.Group(),ms=Object.keys(FXK).map(k=>fxS(k,0xffffff,k==='circ'?{map:circT}:k==='crack'?{map:crackT}:{}));ms.push(fxM(0xffffff));{const o={},t=trailFor(o,0xffffff);trails.splice(trails.indexOf(t),1);sc.remove(t.m);fxWT=t.m.material}for(const m of[...ms,fxWT]){const o=new T.Mesh(m.defines&&m.defines.RB?ribG(4,1):flat,m);o.frustumCulled=false;o.layers.enable(1);g.add(o)}splat(0,0,.01,0);g.position.y=-60;sc.add(g);R.compile(sc,cam);try{gRender()}finally{sc.remove(g)}for(const m of ms)freeM(m)}
{const f=enter;enter=async function(...a){const r=await f(...a);try{fxWarm()}catch(e){fxErr(e)}return r}}
/* ── 구를 때 바닥에서 이는 것 ── 바닥마다 다름: 흙 먼지, 젖은 땅 흙탕, 숲 낙엽, 눈가루, 얼음 조각, 돌바닥 잔먼지, 재와 불티, 물가 물보라 */
const RGK={dry:'sand',tomb:'sand',moor:'damp',grave:'dirt',cave:'dirt',pine:'leaf',marsh:'mud',swamp:'mud',hell:'ash',lava:'emb',snow:'snow',ice:'ice',jail:'stone',temple:'stone',ruin:'wet',void:'stone'},
 rgK=(x,z)=>{const m=G.m,th=m.thm;if(th.liq)for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(m.at(x+a*.9,z+b*.9)===2)return th.lava?'emb':'wat';return RGK[thKey(th)]||'dirt'};
/* s: 0 차고 나감, 1 어깨가 닿음, 2 일어서며 미끄러짐 */
function rollFx(s,dx,dz){const H=G.H;if(!H||!G.m)return;const x=H.x,z=H.z,y=hgt(x,z),k=rgK(x,z),bk=s===2?-.7:1,th=G.m.thm,/* 장면 밝기에 맞춤: 밤과 굴속에서 먼지만 환하지 않게 */lm=th.day?.9:th.in?.42:.52,C_=new T.Color(),dim=(c,q=1)=>{C_.set(c);return C_.multiplyScalar(lm*q).getHex()},N=n=>s===3?(Math.random()<.75?1:0):Math.ceil(n*Q*(s===1?1:.7)),
 cl=(n,c,l,sz,up=.35,sp=1)=>{for(let i=0,e=N(n);i<e;i++){const a=rf(-.45,.45);part(x+a*dz*1.3+rf(-.2,.2),y+sz*.22,z-a*dx*1.3+rf(-.2,.2),(-dx*rf(.2,1.1)*bk+a*dz*2)*sp,rf(.1,.5)*up,(-dz*rf(.2,1.1)*bk-a*dx*2)*sp,rf(.8,1.5)*l,rf(.8,1.5)*sz,dim(c,rf(.82,1.1)),-.05,2.9,3);ptD[pI*4+2]=0;ptA[pI*4+3]*=.5}},
 bit=(n,C,sz,v,g=9,l=.5)=>{for(let i=0,e=N(n);i<e;i++){const a=rf(-1,1);part(x+a*.3*dz,y+.07,z-a*.3*dx,(-dx*rf(.3,1)*bk+a*dz)*v,rf(.5,1.1)*v*.8,(-dz*rf(.3,1)*bk-a*dx)*v,rf(.7,1.1)*l,rf(.6,1.2)*sz,dim(C[i%C.length],1.15),g,.9,0);ptD[pI*4+2]=0}};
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
 else if(k==='emb'){cl(6,0x4a3a34,.9,.36,.5);for(let i=0;i<N(5);i++)part(x+rf(-.3,.3),y+.1,z+rf(-.3,.3),-dx*rf(.3,1.2)+rf(-.5,.5),rf(.8,2),-dz*rf(.3,1.2)+rf(-.5,.5),rf(.5,.9),.06,0xff7a28,-.4,1.4,0)}
 else{cl(4,0x8c8880,.6,.26,.24);if(s===1)bit(3,[0x6a6660],.035,1.6)}
 if(s===1)stepSnd(HERO[G.c.cls].id,k,1.15,1)}
