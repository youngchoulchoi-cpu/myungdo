'use strict';
/* 주인공 몸짓과 살결.
   원래 동작 위에 관절 계산을 얹음: 발걸음 맞추기, 숨쉬기, 무게 옮기기, 몸 기울기, 시선, 활 당기기, 술법 손짓, 휘두르기 감기, 맞을 때 휘청.
   동작 섞개(mixer)는 값이 바뀔 때만 뼈를 고치므로, 얹은 것은 다음 장면 앞에서 꼭 되돌려 놓음(moUndo) */
const MOB_={hips:1,spine001:1,spine002:1,spine003:1,neck:1,head:1,shoulderL:1,shoulderR:1,upper_armL:1,upper_armR:1,forearmL:1,forearmR:1,handL:1,handR:1,thighL:1,thighR:1,shinL:1,shinR:1,footL:1,footR:1},
 STEP={walk:[1.6,1.25],run:[7.13,5.64],sprint:[11.1,8.87]},/* 원래 동작에서 발이 땅을 미는 빠르기(남, 여) */STRD={walk:.94,run:.74,sprint:.74},/* 보폭: 원래 달리기는 껑충거려서 줄이고 그만큼 발을 자주 디딤 */
 mq=()=>new T.Quaternion(),moM1=mq(),moM2=mq(),moM3=mq(),moM4=mq(),moE=new T.Euler(0,0,0,'YXZ'),moP1=V(),moP2=V(),moP3=V(),moP4=V(),moP5=V(),moP6=V(),moB1=V(),moB2=V(),moB3=V(),smo=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)},moz=(o,k,v,r,dt)=>o[k]=(o[k]||0)+(v-(o[k]||0))*Math.min(1,dt*r);
/* 모형(o.m) 기준 방향과 자리 */
function mQ(o,b,q){q.copy(b.quaternion);for(let p=b.parent;p&&p!==o.m;p=p.parent)q.premultiply(p.quaternion);return q}
function mP(o,b,v){v.copy(b.position);for(let p=b.parent;p&&p!==o.m;p=p.parent){v.multiply(p.scale).applyQuaternion(p.quaternion).add(p.position)}return v}
/* 모형 기준으로 돌림: 앞으로 숙임 x, 왼쪽으로 틂 y, 오른쪽으로 기욺 z */
function bendQ(o,b,q){mQ(o,b.parent===o.m?b:b.parent,moM1);if(b.parent===o.m)moM1.identity();moM2.copy(moM1).invert();b.quaternion.premultiply(moM1).premultiply(q).premultiply(moM2)}
const bend=(o,n,x,y,z)=>{const b=o.bones[n];if(b&&(x||y||z))bendQ(o,b,moM3.setFromEuler(moE.set(x,y,z)))};
/* 두 마디 뻗기: 어깨-팔꿈치-손, 골반-무릎-발. w 는 섞는 정도, pole 은 꺾이는 쪽 */
function reach2(o,a,b,c,t,pole,w=1){const A=o.bones[a],B=o.bones[b],C=o.bones[c];if(!A||!B||!C||w<.01)return;const s=mP(o,A,moP1),e=mP(o,B,moP2),h=mP(o,C,moP3),l1=s.distanceTo(e),l2=e.distanceTo(h),g=moP4.copy(h).lerp(t,w),d=moP5.subVectors(g,s);let L=d.length();const M=(l1+l2)*.995;if(L>M){d.multiplyScalar(M/L);L=M;g.copy(s).add(d)}if(L<Math.abs(l1-l2)+.02)return;d.multiplyScalar(1/L);const k=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);
 const n=moP6.copy(pole);if(w<1){/* 원래 꺾이던 쪽과 섞음 */const q=e.clone().sub(s);q.addScaledVector(d,-q.dot(d));if(q.lengthSq()>1e-6)n.multiplyScalar(w).addScaledVector(q.normalize(),1-w)}n.addScaledVector(d,-n.dot(d));if(n.lengthSq()<1e-6)return;n.normalize();const E=s.clone().addScaledVector(d,l1*k).addScaledVector(n,l1*Math.sqrt(1-k*k)),u=e.clone().sub(s).normalize(),v=E.clone().sub(s).normalize(),G_=g.clone(),h0=h.clone(),e0=e.clone();
 moM4.setFromUnitVectors(u,v);const r=moM4.clone();bendQ(o,A,moM4);const f=h0.sub(e0).normalize().applyQuaternion(r),q2=mq().setFromUnitVectors(f,G_.sub(E).normalize());bendQ(o,B,q2)}
const keepQ=(o,n)=>mQ(o,o.bones[n],mq()),setQ=(o,n,q)=>{const b=o.bones[n];b.quaternion.copy(mQ(o,b.parent,moM1).invert().multiply(q))};
/* 흔들림 용수철 */
const spr=(o,k,K,C,dt)=>{const s=o.sp[k]||(o.sp[k]=[0,0]);let n=Math.max(1,Math.ceil(dt/.012));const h=dt/n;while(n--){s[1]+=(-K*s[0]-C*s[1])*h;s[0]+=s[1]*h}return s[0]},kick=(o,k,v)=>{if(o&&o.sp){const s=o.sp[k]||(o.sp[k]=[0,0]);s[1]=clamp(s[1]+v,-9,9)}};
function moUndo(o){const S=o.mo;if(!S||!S.on)return;for(const[b,q]of S.q)b.quaternion.copy(q);o.bones.hips.position.copy(S.h);S.on=0}
function moSave(o){const S=o.mo||(o.mo={q:Object.keys(o.bones).filter(k=>MOB_[k]).map(k=>[o.bones[k],mq()]),h:V(),on:0});for(const[b,q]of S.q)q.copy(b.quaternion);S.h.copy(o.bones.hips.position);S.on=1}
/* 발걸음을 실제 빠르기에 맞추고, 걷기와 뛰기를 오갈 때 발을 이어 딛게 함 */
{const f=play,LO={walk:1,run:1,sprint:1},V0={walk:1.7,run:5.6,sprint:8.5};play=function(o,k,fade,s=1){const p=o.cur;let ph=-1;if(LO[k]){s=s*V0[k]/STEP[k][o.f?1:0]/STRD[k];if(LO[p]&&p!==k&&o.act[p])ph=o.act[p].time/o.act[p].getClip().duration}f(o,k,LO[k]&&p&&!LO[p]?.14:LO[p]&&!LO[k]?.26:fade,s);if(ph>=0)for(const a of[o.act[k],o.act[k].lo])a.time=ph%1*a.getClip().duration}}
{const f=strike;strike=function(o,k,s,from,dur){f(o,k,s,from,dur);if(!o||!o.act[k])return;const d=dur||o.lock||.5,ch=k==='spell'&&from>.5;if(!(ch&&o.hk==='spell'&&o.hch&&o.ht<o.hd+.2)){o.ht=0;o.hn=(o.hn||0)+1}else o.ht=Math.min(o.ht,.2);o.hk=k;o.hd=d;o.hch=ch}}
/* 칼과 주먹: 감았다가 치는 때가 실제로 맞는 때(.44)와 겹치게 시간을 늘이고 줄임 */
const WARP={sword:[[0,.12],[.3,.29],[.42,.375],[.56,.5],[1,1.13]],punch:[[0,.02],[.34,.15],[.45,.2],[.6,.34],[1,.92]]};
function warp(o){const W=WARP[o.hit];if(!W||o.hit!==o.hk||!(o.lock>0))return;const p=clamp(o.ht/o.hd,0,.999);for(let i=1;i<W.length;i++)if(p<W[i][0]){const[a,b]=W[i-1],[c,d]=W[i],s=(d-b)/((c-a)*o.hd),t=b+(d-b)*(p-a)/(c-a);for(const q of[o.act[o.hit],o.act[o.hit].lo]){q.setEffectiveTimeScale(s);if(Math.abs(q.time-t)>.12)q.time=t}return}}
/* 바라볼 곳: 싸움터에서는 겨눈 요괴, 마을에서는 가까운 사람 */
function lookAt(o,dt){const H=G.H;if((o.lkT=(o.lkT||0)-dt)>0)return;o.lkT=.15;o.lk_=null;if(H.act&&H.act.dg)return;let b=null,bd=G.town?4.5:9;if(G.town){for(const n of G.m&&G.m.objs||[])if(n.k==='npc'){const d=dst(n,H);if(d<bd){bd=d;b=n}}}else for(const u of G.act_||[])if(!u.dead&&!u.und){const d=dst(u,H);if(d<bd){bd=d;b=u}}if(b)o.lk_=[b.x,b.z,(b.sc||1)>1.4?.12:0]}
/* 손목을 돌려 든 무기의 긴 쪽을 원하는 방향으로 세움. face 를 주면 활의 배도 그쪽을 봄 */
function wpAim(o,up,dir,w,face){const g=o.wp,b=o.bones['hand'+up];if(!g||w<.01)return;const u=g.userData,L=(u.tip&&u.base?u.tip.clone().sub(u.base):V(0,1,0)).normalize(),Q_=mQ(o,b,mq()).multiply(o.slot.quaternion).multiply(g.quaternion),a=L.applyQuaternion(Q_),q=mq().setFromUnitVectors(a,dir.clone().normalize());if(face){const z=V(0,0,1).applyQuaternion(Q_).applyQuaternion(q),n=dir.clone().normalize();z.addScaledVector(n,-z.dot(n)).normalize();const f=face.clone().addScaledVector(n,-face.dot(n)).normalize();q.premultiply(mq().setFromUnitVectors(z,f))}bendQ(o,b,mq().slerp(q,w))}
const wrist=(o,n,w)=>{const b=o.bones[n];if(b&&b.userData.q)b.quaternion.slerp(b.userData.q,w)};
/* 활쏘기의 때. 여러 발이면 발마다 다시 메기고 당김 */
function bowT(o,a,dt){const f=a&&a.f&&a.f.length?a.f:null,p=f?clamp(a.t/a.T,0,1):clamp(o.ht/o.hd,0,1),T_=f?a.T:o.hd,n=f?f.length:1;let k=0;while(k<n&&p>=(f?f[k][0]:.36))k++;const r=k<n?f?f[k][0]:.36:1,r0=k?f?f[k-1][0]:.36:0;if(o.w_bn!==o.hn){o.w_bn=o.hn;o.w_bk=0;o.w_bt=9;o.w_br=o.sw_>.4?o.w_br||0:0}if(k>o.w_bk){o.w_bk=k;o.w_bt=(p-r0)*T_;o.bw0=o.bdw||0;kick(o,'fx',-.55)}else o.w_bt+=dt;o.w_bq=k<n?clamp((p-r0)/(r-r0),0,1):1;o.w_bl=k>=n?1:0;o.w_br=Math.min(1,Math.max(o.w_br,k?1:smo(0,.45,o.w_bq)));o.w_bd=o.w_bl?0:smo(k?.25:.30,.90,o.w_bq)}
function moLayer(o,sp,dt){const H=G.H,me=H&&o===H.o,B=o.bones;if(!B.hips||!B.spine003||!B.handL||!B.footL)return;o.sp=o.sp||{};o.mt=(o.mt||0)+dt;const t=o.mt;
 /* 몸이 도는 모양: 머리가 먼저 돌고 몸이 따라옴 */let yr=0,look=0,lp=0;if(me){const wh=H.act&&(H.act.wh||H.act.dg);if(o.vy===undefined||wh)o.vy=o.g.rotation.y;const d=angD(o.vy,o.g.rotation.y),q=Math.abs(d)>(H.act?.5:1.2)?d*Math.min(1,dt*45):d*Math.min(1,dt*(H.act?24:15));o.vy+=q;yr=dt>0?clamp(q/dt,-9,9):0;if(!wh)o.g.rotation.y=o.vy;look=clamp(angD(o.vy,H.ry),-.7,.7);lookAt(o,dt);if(o.lk_&&!sp){const a=angD(o.vy,Math.atan2(o.lk_[0]-H.x,o.lk_[1]-H.z));if(Math.abs(a)<1.75){look=clamp(a,-1.05,1.05);lp=o.lk_[2]}}}
 const hit=o.hit,act=hit&&o.lock>0,big=o.dead||hit==='roll'||me&&H.act&&(H.act.wh||H.act.lp);moz(o,'mw',big?0:1,big?22:9,dt);const w=o.mw,run=clamp((o.run||0)/6,0,1.3),still=1-clamp((o.run||0)/1.2,0,1);
 if(!look&&still>.5)look=(Math.sin(t*.31)+Math.sin(t*.73+1.3))*.2;moz(o,'ly',look,7,dt);moz(o,'lp',lp,5,dt);
 /* 숨: 뛰거나 싸운 뒤에는 가쁘게 */o.ex=clamp((o.ex||0)+dt*(run>.8||act?.13:-.09),0,1);o.bp=(o.bp||0)+dt*(1.55+2.7*o.ex);const br=Math.sin(o.bp)*(.016+.03*o.ex)*(1-.6*run);
 /* 빨라지고 느려질 때 기울기 */const ac=dt>0?((o.run||0)-(o.r0||0))/dt:0;o.r0=o.run||0;moz(o,'le',clamp(ac*.012-run*.03,-.16,.16),9,dt);moz(o,'bk',clamp(yr*run*.028,-.2,.2),7,dt);if(me&&o.wasMv&&!(sp>.2)&&!act)kick(o,'dip',-.55),kick(o,'fx',.9);o.wasMv=sp>.2;if(me){const y=H.y||0;if(o.y0>.25&&y<=.02)kick(o,'dip',-2.6),kick(o,'fx',2.2);o.y0=y}
 if(o.mrx===undefined){o.mrx=o.m.rotation.x;o.mrz=o.m.rotation.z}o.m.rotation.x=o.mrx+o.le*w*.6;o.m.rotation.z=o.mrz-o.bk*w;
 const fx=spr(o,'fx',150,15,dt)*w,fy=spr(o,'fy',150,15,dt)*w,fz=spr(o,'fz',150,15,dt)*w,dip=clamp(spr(o,'dip',170,17,dt),-.2,.05)*w;
 /* 휘두르기: 매번 조금씩 다르게 감았다 풂 */let wx=0,wy=0,wz=0,hd=0;if(act&&(hit==='sword'||hit==='punch')){const p=clamp(o.ht/o.hd,0,1),wn=smo(0,.3,p)*(1-smo(.33,.46,p)),st=smo(.34,.48,p)*(1-smo(.6,1,p)),v=o.hn%3;if(v===0){wy=-.3*wn+.26*st;wx=-.05*wn+.12*st}else if(v===1){wx=-.2*wn+.3*st;wy=-.12*wn+.1*st;o.arW=.75*wn-.2*st}else{wy=-.22*wn+.34*st;wz=.14*wn-.15*st;wx=.1*st}if(v!==1)o.arW=0;hd=-.02*wn-.075*st}else o.arW=0;moz(o,'ar',o.arW||0,26,dt);
 /* 걸음: 든 발 쪽 골반은 내려가고 몸무게는 디딘 발 위로, 골반은 나가는 다리를 따라 돌고 어깨는 반대로 */const mvw=(1-still)*w*(act?.35:1)*(run>.6?.75:1),fL=mP(o,B.footL,moP5),lyy=fL.y,lzz=fL.z,fR=mP(o,B.footR,moP5),stS=moz(o,'st_',clamp((fR.y-lyy)*7,-1,1),16,dt),twS=moz(o,'tw_',clamp((lzz-fR.z)*1.5,-1,1),18,dt),wk=mvw*(o.f?1:.62);
 /* 활: 언제 놓는지는 기술이 정한 때(H.act.f)를 그대로 따름. bq 놓을 때까지 0~1, bd 당긴 정도, br 든 정도, bt 놓은 뒤 지난 초 */const sh_=act&&hit==='shoot';if(sh_)bowT(o,me?H.act:null,dt);const lw0=moz(o,'sw_',sh_?1:0,sh_?15:5,dt)*w,Du=o.slot&&o.slot.parent===B.handL?1:-1,xb_=o.wp&&o.wp.userData.xb?1:0,/* 쇠뇌는 개머리판을 어깨에 대고 반대쪽 어깨가 앞 */hyw=-Du*(xb_?-.16:.34)*lw0*still;
 /* 무게 옮기기: 골반이 움직여도 발은 그 자리에 */const sw=still*w*(act?0:1),/* 한 다리에 무게를 싣고 서서 천천히 바꿔 실음(짝다리). 여자는 조금 더 깊게 */cp=Math.sin(t*.36+.6),cq=Math.sign(cp)*Math.pow(Math.abs(cp),.45),hx=(cq*(o.f?.018:.013)+Math.sin(t*.62)*.008)*sw+stS*(o.f?.030:.022)*mvw,sk_=big?0:clamp(((o.wl&&(o.wl.run||0)+(o.wl.sprint||0))||0),0,1)*w,hy=dip+hd*w+sk_*.045-Math.abs(hx)*.25+Math.sin(o.bp)*.003*sw;if(Math.abs(hx)+Math.abs(hy)+sk_+Math.abs(hyw)>.0008){const F=[mP(o,B.footL,V()),mP(o,B.footR,V())],Qf=[keepQ(o,'footL'),keepQ(o,'footR')],P=B.hips.parent;if(sk_>.01){const hp=mP(o,B.hips,V());for(const q of F)q.z=hp.z+(q.z-hp.z)*(1-.26*sk_)-.02*sk_}moP1.set(hx,hy,0);if(P!==o.m)moP1.applyQuaternion(mQ(o,P,moM1).invert());B.hips.position.add(moP1);bend(o,'hips',0,hyw+hx*1.2*(1-mvw)-twS*.10*wk,-hx*1.9*(1-mvw)-stS*.085*wk);const pl=V(0,.05,1);reach2(o,'thighL','shinL','footL',F[0],pl);reach2(o,'thighR','shinR','footR',F[1],pl);if(hyw){/* 뒷발은 옆으로 */const n=Du>0?1:0;Qf[n].premultiply(moM3.setFromAxisAngle(moP1.set(0,1,0),-Du*(xb_?0:.75)*lw0*still))}setQ(o,'footL',Qf[0]);setQ(o,'footR',Qf[1])}
 if(w<.02)return;
 bend(o,'spine001',(o.le*.5+wx*.3-.13*sk_)*w+fx*.25,wy*.3*w+fy*.25,(wz*.3-o.bk*.3)*w+hx*1.7*(1-mvw)+stS*.075*wk+fz*.25);bend(o,'spine002',(-br*.6+wx*.35+o.le*.3-.1*sk_)*w+fx*.35,wy*.35*w+fy*.35+look*0,wz*.35*w+fz*.35);bend(o,'spine003',(-br+wx*.35)*w+fx*.35,(wy*.35+o.ly*.2)*w+fy*.3,wz*.35*w+fz*.3);
 bend(o,'spine003',-.035*still*w*(act?0:1),twS*.10*wk,hx*.9*(1-mvw)+stS*.03*wk);bend(o,'shoulderL',0,0,br*1.1*w);bend(o,'shoulderR',0,0,-br*1.1*w);const up=o.slot&&o.slot.parent===B.handL?'L':'R';if(o.ar)bend(o,'upper_arm'+up,-o.ar*w,0,0);
 /* 활: 시위를 뺨까지 당겼다가 놓음 */const lw=lw0,cw=moz(o,'cw_',act&&hit==='spell'?1:0,act?16:7,dt)*w;
 if(lw>.02){const D=up==='L'?1:-1;if(xb_){for(const n of['spine001','spine002','spine003'])bend(o,n,.03*o.w_br*lw,D*.13*lw,0);const sh=mP(o,B['upper_arm'+up],moB1),hd_=mP(o,B.head,moP5);moB3.set(sh.x*.55,hd_.y-.20-.20*(1-o.w_br),sh.z+.27+.05*o.w_br);reach2(o,'upper_arm'+up,'forearm'+up,'hand'+up,moB3,moB2.set(D*.8,-1,-.2),lw)}else{/* 옆으로 섬: 골반은 아래에서 이미 돌렸고(hyw) 등이 나머지를 돎. 얼굴은 과녁 */bend(o,'spine001',0,-D*.20*lw,0);bend(o,'spine002',-.05*o.w_bd*lw,-D*.26*lw,0);bend(o,'spine003',-.03*o.w_bd*lw,-D*.24*lw,0);
  /* 줌손: 볼에서 과녁으로 곧게 민 자리 */const hd_=mP(o,B.head,moP5),x=hd_.x-D*.075,y=hd_.y-.055-.16*(1-o.w_br)+.012*Math.sin(Math.min(1,o.w_bt*6)*3.14)*(1-o.w_bd),sh=mP(o,B['upper_arm'+up],moB1),l=sh.distanceTo(mP(o,B['forearm'+up],moB2))+moB2.distanceTo(mP(o,B['hand'+up],moB3)),dx=x-sh.x,dy=y-sh.y;moB3.set(x,y,sh.z+Math.sqrt(Math.max(.04,l*l*.965-dx*dx-dy*dy)));reach2(o,'upper_arm'+up,'forearm'+up,'hand'+up,moB3,moB2.set(D*.7,-1,.1),lw)}} /* 술법: 두 손으로 기를 모아 들었다가 앞으로 뻗음 */
 if(cw>.02){const p=o.hch?.62:clamp(o.ht/o.hd,0,1),ga=1-smo(.36,.52,p),th=smo(.36,.52,p)*(1-smo(.78,1,p)*.5),D=up==='L'?1:-1,oth=up==='L'?'R':'L',v=o.hn%2,j=o.hch?Math.sin(t*31)*.012:0;if(p>.44&&!o.cs&&!o.hch){o.cs=1;kick(o,'fx',1.5)}if(p<.36)o.cs=0;const hd_=mP(o,B.head,V()),f=smo(0,.36,p),y=hd_.y;bend(o,'spine001',(-.07*ga*f+.1*th)*cw,(D*.13*ga*f-D*.1*th)*cw,0);bend(o,'spine002',(-.09*ga*f+.1*th)*cw,(D*.16*ga*f-D*.12*th)*cw,0);bend(o,'spine003',(-.08*ga*f+.05*th)*cw,(D*.1*ga*f-D*.08*th)*cw,0);
  const a=V(D*(.36-.06*f),y-.3+(v?.34:.16)*f,.2-.05*f).lerp(V(D*.17,y-.12+j,.68),th),bw_=me&&G.S.bow,c=V(-D*.24,y-.42+.16*f,.3-.05*f).lerp(V(-D*.14,y-.2+j,v?.6:.46),th);if(bw_)a.set(D*.34,y-.52,.26);reach2(o,'upper_arm'+up,'forearm'+up,'hand'+up,a,V(D,-.8,-.3),cw);wpAim(o,up,bw_?V(D*.1,1,.25):V(D*.25*(1-th),1,-.25+.85*th),cw*.9);reach2(o,'upper_arm'+oth,'forearm'+oth,'hand'+oth,c,V(-D,-.8,-.3),cw);wrist(o,'hand'+oth,cw*.6)}
 /* 시선 */const ly=o.ly-(lw>.02?0:0);bend(o,'neck',(o.le*-.35+br*.6-(wx*.4)+o.lp*.4+.09*sk_)*w-fx*.3,(ly*.3-wy*.35)*w-fy*.3+(lw>.02?(up==='L'?1:-1)*(xb_?-.20:.44)*lw:0),-(wz*.4)*w-fz*.3);bend(o,'head',(o.le*-.35+br*.5-(wx*.4)+o.lp*.6)*w-fx*.2,(ly*.42-wy*.4)*w-fy*.3+(lw>.02?(up==='L'?1:-1)*(xb_?-.28:.52)*lw:0),(hx*-1.5-wz*.3)*w-stS*.03*wk)}
{const f=anim;anim=function(o,sp,t,dt){moUndo(o);if(o.ht!==undefined)o.ht+=dt;warp(o);o.pd=o.dead&&OPT.mo!==0&&!o.opt.low&&o.bones.spine003&&o.bones.handL?1:0;f(o,sp,t,dt);if(OPT.mo===0||o.opt.low)return;try{moSave(o);if(o.pd)dieHero(o,dt);else{o.dt_=undefined;moLayer(o,sp,dt)}}catch(e){fxErr(e)}skinUp(o)}}
{const f=resetAnim;resetAnim=function(o){moUndo(o);o.dt_=undefined;o.pd=0;o.hk=o.ht=o.vy=undefined;/* 시전·활쏘기 도중에 끊기면 때를 모르는 채 팔을 뻗어 팔이 사라졌음 */o.sw_=o.cw_=0;o.sp={};f(o)}}
/* 맞으면 맞은 쪽 반대로 휘청 */
{const f=heroFx;heroFx=function(D,src,tot,o){f(D,src,tot,o);const H=G.H,q=H.o;if(!q||!src||src.x===undefined)return;const a=angD(H.ry,Math.atan2(H.x-src.x,H.z-src.z)),k=Math.min(4.2,1.2+tot/G.S.mhp*14);kick(q,'fx',Math.cos(a)*k);kick(q,'fz',-Math.sin(a)*k);kick(q,'fy',rf(-1,1)*k*.7);kick(q,'dip',-k*.16)}}
/* 여러 번 치는 기술은 칠 때마다 새로 휘두름 */
{const f=doSk;doSk=function(i,x,z,tg){const r=f(i,x,z,tg);if(r===1&&i>=0&&!G.form){const H=G.H,s=hsk(i),a=H.act;if(a&&!a.un&&/^(melee|finish|strafe)$/.test(s.k)&&!s.arrow&&!s.kick&&!s.shield&&H.o.hit==='sword'&&a.f.length>1){const n=Math.min(5,a.f.length),d=a.T/n;strike(H.o,'sword',1.03/d,.12,d);for(let q=1;q<n;q++)later(()=>G.H===H&&H.act===a&&strike(H.o,'sword',1.03/d,.12,d),d*q)}}return r}}
/* ── 살결·옷감·쇠 ── 빛을 받는 모양을 더 사실에 가깝게: 살은 그늘 경계가 붉게 비치고, 천은 결과 보풀이, 쇠는 긁힌 자국이 보임 */
function skinUp(o){if(o.mxg===o.mg&&o.mxe===o.wp&&o.mxs===(o.sl2&&o.sl2.children[0]))return;o.mxg=o.mg;o.mxe=o.wp;o.mxs=o.sl2&&o.sl2.children[0];o.g.traverse(q=>{if(q.isMesh)faceSh(q);if(q.isMesh)for(const m of Array.isArray(q.material)?q.material:[q.material])matUp(m)})}
function matUp(m){if(!m||!m.isMeshStandardMaterial||m.userData.mx||m.transparent)return;m.userData.mx=1;const src=m.map&&(m.map.name||m.map.image&&m.map.image.src)||'',nb=m.userData.fk==='nb',uvc=m.userData.uvc||0,eye=/eye/.test(src)||nb&&!m.vertexColors,em=m.emissiveIntensity>1&&m.emissive.getHex()!==0,k=eye||em||!m.map&&m.roughness<.32&&m.metalness<.5&&(m.metalness>0||m.emissive.getHex()!==0)?0:!m.map&&m.metalness===0&&m.roughness<.32?5:nb||/skin_|nb_|fs_/.test(src)?1:/hair/.test(src)?2:uvc?4:/steel|gold|scale|brig|su_(sca|lam|h\d)/.test(src)||!m.map&&m.metalness>.5?3:/leather|su_lea/.test(src)?5:4,f=m.onBeforeCompile,ck=m.customProgramCacheKey,own=ck!==T.Material.prototype.customProgramCacheKey,uvm=uvc||m.userData.uvm,key='mx'+k+(k===5&&!m.map?'n':'')+(uvm?'u'+uvm:'')+(eye?'e':'')+(own?ck.call(m):f.toString());m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=function(q,r){f.call(m,q,r);q.uniforms.mxN={value:noiseT};let s=q.fragmentShader;if(!s.includes('#include <output_fragment>'))return;
  q.vertexShader='varying vec3 vMx,vMn;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(uvm?'vMx=vec3(uv*.7,0.);vMn=vec3(0.,0.,1.);':'vMx=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vMn=normal;'));
  if(nb)s=s.replace('float nbk=1.;/*NBK*/',eye?'float nbk=.7;':'float nbk=.4;').replace('mix(1.,rt,.05)','mix(1.,rt,.8)');
  /* 몸 치수에 맞춘 얼룩·올·주름: 그림 자리표와 상관없이 이음매 없이 이어짐 */
  s=s.replace('void main() {',`${TOUCH?'#define MXL\n':''}uniform sampler2D mxN;varying vec3 vMx,vMn;
#ifdef MXL
vec3 mxT(float z){vec3 w=abs(vMn);return texture2D(mxN,(w.y>w.x&&w.y>w.z?vMx.xz:w.x>w.z?vMx.zy:vMx.xy)*z).rgb;}
#else
vec3 mxT(float z){vec3 w=abs(vMn)+.001;w=w*w*w;w/=w.x+w.y+w.z;return texture2D(mxN,vMx.zy*z).rgb*w.x+texture2D(mxN,vMx.xz*z).rgb*w.y+texture2D(mxN,vMx.xy*z).rgb*w.z;}
#endif
/* 살결용 잔 무늬: 그림을 되풀이하지 않아 이음매가 없음. 가까이서만 셈 */
float mxH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float mxV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mxH(i),mxH(i+vec3(1,0,0)),f.x),mix(mxH(i+vec3(0,1,0)),mxH(i+vec3(1,1,0)),f.x),f.y),mix(mix(mxH(i+vec3(0,0,1)),mxH(i+vec3(1,0,1)),f.x),mix(mxH(i+vec3(0,1,1)),mxH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float mxSk(){float d=length(vViewPosition);float r=.5;if(d<4.5){r=mxV(vMx*820.)*.6+mxV(vMx*1900.)*.4;}return r;}
vec3 mxB(vec3 n,float h,float fd){vec3 x=dFdx(-vViewPosition),y=dFdy(-vViewPosition),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 v=abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b)*fd;float l=length(v);return l>1e-12?v/l:n;}
/* 진한 물감 색을 실제 염색·칠처럼 눌러 줌: 밝기는 거의 두고 채도만 */
float amS=0.,amW=0.,amD=0.,amF=.5;vec3 amT(vec3 c,float k,float g){float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),s=(m-n)/max(m,1e-4),t=s<k?s:k+(s-k)*g,l=dot(c,vec3(.3,.59,.11));vec3 d=m-(m-c)*(t/max(s,1e-4));return d*mix(1.,l/max(dot(d,vec3(.3,.59,.11)),1e-4),.72);}
void main() {`);
  /* 눈동자: 물기 어린 두 점의 빛과 둘레가 짙은 눈 */if(eye)s=s.replace('#include <encodings_fragment>',`#include <encodings_fragment>
{vec3 n=normalize(normal),l=ambientLightColor;
#if NUM_DIR_LIGHTS>0
l+=directionalLights[0].color*.5;
#endif
float w=clamp(dot(l,vec3(.33))*1.1,.12,1.);gl_FragColor.rgb+=w*vec3(1.,.97,.92)*(smoothstep(.976,.992,dot(n,normalize(vec3(-.24,.30,1.))))*.9+smoothstep(.95,.999,dot(n,normalize(vec3(.22,-.30,1.))))*.10);}`);
  const C={1:`{vec3 a=mxT(3.1),b=mxT(17.);float g=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb*=${nb?'vec3(.92,.81,.745)':'vec3(.93,.86,.83)'};/* 피가 도는 자리와 잔 얼룩 */diffuseColor.rgb*=mix(vec3(1.03,1.01,1.),vec3(1.,.93,.905),smoothstep(.35,.7,a.r))*(.965+.07*b.g);/* 가까이서 보이는 모공과 잔결 */
#ifndef MXL
float fd=smoothstep(4.5,1.,length(vViewPosition));if(fd>0.){float p=mxV(vMx*260.),h=mxV(vMx*1500.);diffuseColor.rgb*=1.+fd*((p-.5)*vec3(.05,.10,.11)-.13*smoothstep(.62,.88,h));}
#endif
}`,
   /* 쇠·금: 벼린 얼룩, 모서리는 닳아 밝고 틈에는 묵은 때, 한 방향으로 난 잔흠집 */
   3:`{vec3 a=mxT(2.4),b=mxT(11.);diffuseColor.rgb=amT(diffuseColor.rgb,.50,.42);amS=texture2D(mxN,vec2(vMx.x*1.7+vMx.z*2.3+vMx.y*.6,vMx.y*34.+vMx.x*5.)).r;
float cv=length(fwidth(normalize(vNormal)))/max(length(fwidth(vViewPosition)),1e-5);amW=smoothstep(26.,95.,cv)*smoothstep(.30,.62,b.r)*smoothstep(9.,2.5,length(vViewPosition));float ao=1.;
#ifdef USE_COLOR
ao=clamp(dot(vColor.rgb,vec3(.4)),0.,1.);
#endif
amD=smoothstep(.56,.80,a.g*.55+b.r*.45+(1.-ao)*.16);diffuseColor.rgb*=.66+.30*a.r+.14*b.g;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.22+vec3(.020,.013,.008),amD*.72);diffuseColor.rgb*=1.-.22*smoothstep(.60,.74,amS);float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l),diffuseColor.rgb,.45)*1.7+.05,amW*.75);}`,
   /* 천: 굵기가 고르지 않은 실, 물들일 때 생긴 얼룩, 접힌 골의 그늘, 끝자락의 바램과 흙때 */
   4:uvc?`{vec2 q=vUv*.7;vec3 a=texture2D(mxN,q*1.3).rgb,n=texture2D(mxN,q*vec2(.55,9.)).rgb,w=${TOUCH?'vec3(.5)':'texture2D(mxN,q*vec2(13.,.7)+.3).rgb'};float v=clamp(vUv.y/${uvc.toFixed(2)},0.,1.),pt=dot(texture2D(map,vUv*1.55).rgb,vec3(.3333)),p0=dot(sampledDiffuseColor.rgb,vec3(.3333));
diffuseColor.rgb*=(.45+.40*(pt-.45))/max(p0,.05)*${uvc===2?'.98':'1.12'};diffuseColor.rgb=amT(diffuseColor.rgb,${uvc===2?'.46,.36':'.56,.40'});
amF=texture2D(mxN,vec2(q.x*1.55+.03*sin(q.y*3.),q.y*.13),3.6).r;amF=smoothstep(.28,.72,amF);float fk=smoothstep(.02,.4,v);diffuseColor.rgb*=mix(1.,${uvc===2?'.56+.70*amF':'.70+.48*amF'},fk*.9);
float sb=(n.r-.5)*.13+(w.r-.5)*.09;diffuseColor.rgb*=(.88+.22*a.r)*(1.+sb);
/* 실 한 올: 가까이서만 */float wd=max(fwidth(q.x),fwidth(q.y))*620.,kn=clamp(1.25-wd,0.,1.);if(kn>0.){vec2 t=q*1950.;amS=(sin(t.x)*.5+sin(t.y+3.1416*floor(t.x/3.1416))*.5)*kn;diffuseColor.rgb*=1.+amS*.16;}
float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),fd=smoothstep(.55,1.,v+(a.g-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l),diffuseColor.rgb,.62)*1.35+.004,fd*.42);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.044,.030),smoothstep(.80,1.05,v+(a.b-.5)*.5)*.38);}`
   :`{vec3 a=mxT(1.9),b=mxT(13.);diffuseColor.rgb=amT(diffuseColor.rgb,.50,.38);float n=texture2D(mxN,vec2((vMx.x+vMx.z)*1.3,vMx.y*17.)).r,w=${TOUCH?'.5':'texture2D(mxN,vec2((vMx.x-vMx.z)*19.,vMx.y*1.2)).r'};diffuseColor.rgb*=(.68+.32*a.r+.10*b.g)*(1.+(n-.5)*.30+(w-.5)*.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.05,.036),smoothstep(.6,.85,a.b*.7+b.b*.4)*.22);}`,
   /* 가죽: 접힌 주름은 어둡게, 자주 닿는 곳은 닳아 밝고 기름지게 */
   5:`{vec3 a=mxT(2.2),b=mxT(12.);diffuseColor.rgb=amT(diffuseColor.rgb,.50,.40);float cr=smoothstep(.60,.80,mxT(6.5).g),wr=smoothstep(.52,.74,a.r*.6+b.b*.4);amW=wr;diffuseColor.rgb*=.60+.42*a.r+.16*b.g;diffuseColor.rgb*=1.-${m.map?'.40':'.20'}*cr;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+vec3(.010,.007,.004),wr*.38*(1.-cr));}`}[k];
  if(C)s=s.replace('#include <color_fragment>','#include <color_fragment>\n'+C);
  const RG={1:'{float lp=smoothstep(.10,.22,diffuseColor.r-diffuseColor.g*1.25-.06)*step(diffuseColor.g,.34);roughnessFactor=mix(clamp('+(nb?'.50':'.36')+'+.26*mxT(23.).r,.3,.8),.24,lp);}',3:'{float a=mxT(3.7).g;roughnessFactor=clamp(max(roughnessFactor,.22)*(.72+.80*a)+(amS-.5)*.34+amD*.30-amW*.14,.17,1.);}',4:uvc?'roughnessFactor=clamp(.60+(amF-.5)*.12-amS*.05,.45,1.);':'roughnessFactor=clamp(max(roughnessFactor,.62)*(.92+.25*mxT(9.).r),.56,1.);',5:'roughnessFactor=clamp(max(roughnessFactor,.40)*(.82+.5*mxT(6.).r)-amW*.12,.30,1.);'}[k];
  if(RG)s=s.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+RG);
  if(k===4||k===5||k===1)s=s.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=.06;');
  const H={1:TOUCH?'mxT(95.).r*.00012':nb?'mxSk()*.00022':'mxSk()*.00030+mxT(41.).g*.00006',3:'mxT(9.).r*.0030+mxT(3.).b*.0050+amS*.0007-amD*.0012',4:uvc?'texture2D(mxN,vec2(vUv.x*1.085+.03*sin(vUv.y*2.1),vUv.y*.091),3.6).r*.085*smoothstep(.02,.4,vUv.y/'+uvc.toFixed(2)+')+texture2D(mxN,vUv*vec2(1.1,.8),3.).r*.012+amS*.00016':'texture2D(mxN,vec2(atan(vMx.x,vMx.z+.02)*.62+vMx.y*.12,vMx.y*.42)).r*.030+mxT(5.).g*.005+texture2D(mxN,vec2((vMx.x+vMx.z)*1.3,vMx.y*17.)).r*.0012',5:TOUCH?'mxT(4.).g*.0060':(m.map?'mxT(4.).g*.0070':'mxT(3.).b*.0035')+'-smoothstep(.55,.82,mxT(6.5).g)*'+(m.map?'.0026':'.0012')+'+mxT(30.).r*.0011'}[k];
  /* 멀면 잔결을 줄여 반짝이지 않게 */if(H)s=s.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=mxB(normal,${H},(smoothstep(16.,3.,length(vViewPosition))*.75+.25)${k===1?'*smoothstep(.12,.6,dot(normal,normalize(vViewPosition)))':''});`);
  const AL=`vec3 al=ambientLightColor;
#if NUM_HEMI_LIGHTS>0
al+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.65);
#endif
`,rim=k===1?`{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),fr=pow(1.-nv,3.2);${AL}
#if NUM_DIR_LIGHTS>0
{float nl=dot(normal,directionalLights[0].direction);float bd=smoothstep(-.35,.08,nl)*(1.-smoothstep(.08,.55,nl));outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.13,.030,.012)*${nb?'.4':'1.'}*bd;}
#endif
outgoingLight+=diffuseColor.rgb*al*(vec3(.05,.02,.012)+fr*vec3(.30,.22,.20));
/* 여자 얼굴은 위에서 오는 빛이 코 옆에 가로줄을 만들지 않게 거의 고르게 섞음. 살은 빛을 머금어 퍼뜨림: 밝은 곳은 날아가지 않고 그늘은 새까맣지 않게 */
{vec3 W3=vec3(.3,.55,.15),ls=al*.75;
#if NUM_DIR_LIGHTS>0
ls+=directionalLights[0].color*.34;
#endif
float a=max(dot(diffuseColor.rgb,W3),.002),b=dot(outgoingLight,W3)/a,av=dot(ls,W3)*.36+.10,c=mix(b,av${nb?'*1.1,.88':',.86'});c=c<.62?c:.62+(c-.62)/(1.+(c-.62)*1.5);/* 그늘을 밝힐 때 등불 색만 부풀지 않게 고른 빛의 살색으로 섞음(볼 옆에 주황 얼룩이 생기던 것) */outgoingLight=mix(outgoingLight*c/max(b,.001),diffuseColor.rgb*mix(ls/max(dot(ls,W3),.001),vec3(1.14,.96,.84),.62)*c,max(clamp(1.-b/max(c,.001),0.,1.)*.95,.6));}}`:k===2?`{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);outgoingLight+=(diffuseColor.rgb+.01)*fr*.25;/* 흰 머리: 불빛에 하얗게 날아가지 않게 밝은 쪽만 눌러 결을 남김 */float w=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));float wh=smoothstep(.07,.18,dot(diffuseColor.rgb,vec3(.33)));if(w>.10)outgoingLight*=mix(1.,(.10+(w-.10)/(1.+(w-.10)*4.))/w*(.55+.9*smoothstep(.10,.34,dot(diffuseColor.rgb,vec3(.33)))),wh);}`:k===4?`${uvc?`
#if NUM_DIR_LIGHTS>0
{vec3 X=dFdx(-vViewPosition),Z=dFdy(-vViewPosition),Y=X*dFdy(vUv.x)-Z*dFdx(vUv.x);Y=normalize(Y+1e-9);Y=normalize(Y+normal*(amF-.5)*.5);vec3 Hh=normalize(directionalLights[0].direction+normalize(vViewPosition));float d=dot(Y,Hh),s2=sqrt(max(0.,1.-d*d)),nl=smoothstep(-.05,.9,dot(normal,directionalLights[0].direction));outgoingLight+=directionalLights[0].color*nl*(pow(s2,70.)*.10+pow(s2,14.)*.05)*(diffuseColor.rgb*1.5+.012);}
#endif
`:''}{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);${AL}outgoingLight+=(diffuseColor.rgb*.8+.02)*al*fr*.5;}`:'';
  if(rim)s=s.replace(nb?'float nbk=':'#include <output_fragment>',rim+'\n'+(nb?'float nbk=':'#include <output_fragment>'));q.fragmentShader=s};m.needsUpdate=true}

/* 머리카락 그림자가 얼굴에 거칠게 얼룩지지 않게 함 */
const faceSh=q=>{const m=Array.isArray(q.material)?q.material[0]:q.material,s=m&&m.map&&m.map.image&&m.map.image.src||'';if(/hair/.test(s))q.castShadow=false;else if(/nb_[hb]/.test(s))q.receiveShadow=false/* 살결은 nb_b: 제 그림자가 코 옆에 가로줄을 여러 겹 만들던 것 */};
/* 여자 얼굴 다듬기: 눈·코·입·귀는 두고, 관자놀이에서 광대·볼·턱으로 이어지는 선과 볼 면을 매끈한 곡면으로 폄. 면 방향도 고르게 해 볼에 가로줄이 생기지 않음 */
function faceSmooth(q,r){const p=r.attributes.position,n0=r.attributes.normal;if(!r.index||!n0)return;const F=lkS_(q),N=p.count,a=p.array,I=r.index.array,{id}=lkNrm(r,a),M=1+id.reduce((x,y)=>Math.max(x,y),0),P=new Float32Array(M*3),W=new Float32Array(M),Wn=new Float32Array(M),Wc=new Float32Array(M),nb=Array.from({length:M},()=>new Set());
 for(let i=0;i<N;i++){const j=id[i];for(let k=0;k<3;k++)P[j*3+k]=a[i*3+k]}for(let t=0;t<I.length;t+=3){const A=id[I[t]],B=id[I[t+1]],C=id[I[t+2]];nb[A].add(B).add(C);nb[B].add(A).add(C);nb[C].add(A).add(B)}
 /* 한쪽만 쓰인 모서리 = 가장자리: 목·머리와 맞닿는 곳은 움직이지 않음 */const E=new Map(),ed=(x,y)=>{const k=x<y?x*1e6+y:y*1e6+x;E.set(k,(E.get(k)||0)+1)};for(let t=0;t<I.length;t+=3){const A=id[I[t]],B=id[I[t+1]],C=id[I[t+2]];ed(A,B);ed(B,C);ed(C,A)}const eg=new Uint8Array(M);for(const[k,c]of E)if(c===1){eg[Math.floor(k/1e6)]=1;eg[k%1e6]=1}
 /* 달걀꼴 얼굴: 볼 아래에서 턱까지를 둥글게 채우고, 코 아래 길이를 줄여 턱이 뾰족하고 길어 보이지 않게 */for(let j=0;j<M;j++){if(eg[j])continue;const X=(P[j*3]*F[0]+F[12])*1e3,x=Math.abs(X),y=(1.65373-P[j*3+1]*F[5]-F[13])*1e3,z=(P[j*3+2]*F[10]+F[14]-.052187)*1e3;if(y<118||y>236||z<-30)continue;const zf=smo(-28,20,z),dx=OVAL[0]*smo(10,34,x)*/* 폭은 볼에만. 입 옆과 턱까지 넓히면 입 둘레가 부풀어 보임 */smo(128,152,y)*(1-smo(158,196,y))*zf,dy=OVAL[1]*smo(122,206,y)*(1-smo(216,236,y))*smo(0,45,z);P[j*3]+=Math.sign(X)*dx*1e-3/F[0];P[j*3+1]+=dy*1e-3/F[5]}
 const out=(x,y,cx,cy,rx,ry,e)=>smo(1,e,Math.hypot((x-cx)/rx,(y-cy)/ry));
 for(let j=0;j<M;j++){const x=Math.abs((P[j*3]*F[0]+F[12])*1e3),y=(1.65373-P[j*3+1]*F[5]-F[13])*1e3,z=(P[j*3+2]*F[10]+F[14]-.052187)*1e3;if(eg[j]||y<40||y>232)continue;const eye=out(x,y,29.5,112,25,17,1.35)*/* 눈썹 그림이 비뚤어지지 않게 */out(x,y,30,97,31,13,1.3),nose=out(x,y,0,138,19,32,1.35),mo=out(x,y,0,182,29,14,1.4),ear=1-smo(60,70,x)*(1-smo(20,34,z)),bk=smo(-6,14,z),ed_=smo(40,60,y)*(1-smo(216,232,y));const rest=eye*bk*ed_*ear;W[j]=rest*nose*mo*smo(20,34,x);/* 면 방향과 밝기는 콧구멍·입술만 빼고 콧볼 옆과 입가까지 고르게(여기가 회색 띠로 보였음) */Wn[j]=rest*out(x,y,0,140,12,30,1.5)*out(x,y,0,177,22,8,1.5);Wc[j]=eye*bk*ed_*out(x,y,0,177,22,8,1.5)}
 const L=nb.map(q=>[...q]),lap=(V,w,k)=>{const O=V.slice();for(let j=0;j<M;j++){if(w[j]<.01)continue;const l=L[j];let x=0,y=0,z=0;for(const h of l){x+=O[h*3];y+=O[h*3+1];z+=O[h*3+2]}const c=k*w[j],m=l.length||1;V[j*3]+=(x/m-O[j*3])*c;V[j*3+1]+=(y/m-O[j*3+1])*c;V[j*3+2]+=(z/m-O[j*3+2])*c}};
 for(let k=0;k<FSM[0];k++){lap(P,W,.6);lap(P,W,-.52)}
 for(let i=0;i<N;i++)for(let k=0;k<3;k++)a[i*3+k]=P[id[i]*3+k];p.needsUpdate=true;
 const G_=lkNrm(r,a,id).v,V_=new Float32Array(M*3);for(let i=0;i<N;i++)for(let k=0;k<3;k++)V_[id[i]*3+k]=G_[i*3+k];for(let k=0;k<FSM[1];k++)lap(V_,Wn,.7);const o=new Float32Array(N*3);for(let i=0;i<N;i++){const j=id[i],w=Wn[j],l=Math.hypot(V_[j*3],V_[j*3+1],V_[j*3+2])||1;let x=n0.getX(i)*(1-w)+V_[j*3]/l*w,y=n0.getY(i)*(1-w)+V_[j*3+1]/l*w,z=n0.getZ(i)*(1-w)+V_[j*3+2]/l*w;const d=Math.hypot(x,y,z)||1;o[i*3]=x/d;o[i*3+1]=y/d;o[i*3+2]=z/d}r.setAttribute('normal',new T.BufferAttribute(o,3));
 /* 빚을 때 구워 둔 볼 밝기도 고르게 */const c=r.attributes.color;if(c){const K=new Float32Array(M*3);for(let i=0;i<N;i++)for(let k=0;k<3;k++)K[id[i]*3+k]=c.getComponent?c.getComponent(i,k):c.array[i*c.itemSize+k];for(let k=0;k<FSM[1];k++)lap(K,Wn,.7);/* 구워 둔 그늘은 콧구멍 둘레만 남기고 옅게 */{let m=0,n=0;for(let j=0;j<M;j++)if(Wn[j]>.9){m+=K[j*3];n++}m=n?m/n:1;for(let j=0;j<M;j++)if(Wc[j]>.01){const g=K[j*3]||1,u=1+(Math.max(1,m/g)-1)*.7*Wc[j];for(let k=0;k<3;k++)K[j*3+k]*=u}}for(let i=0;i<N;i++)for(let k=0;k<3;k++)c.array[i*c.itemSize+k]=K[id[i]*3+k]}}
const FSM=[30,24],OVAL=[2.6,2];
{const f=nbGeo;nbGeo=function(o,q,g,v,m){const r=f(o,q,g,v,m);if(m==='nface')try{faceSmooth(q,r)}catch(e){fxErr(e)}return r}}
/* 좌우 대칭: 얼굴 생김새를 섞은 뒤 왼쪽과 오른쪽을 거울처럼 맞춤(자료가 비뚤어 남자 얼굴이 최대 5mm 어긋났음) */
const SYM=new WeakMap();
function symPair(q,g){let t=SYM.get(g);if(t)return t;const F=lkS_(q),p=g.attributes.position,n=p.count,X=new Float32Array(n*3),H=new Map(),c=.006,key=(x,y,z)=>x+','+y+','+z;for(let i=0;i<n;i++){X[i*3]=p.getX(i)*F[0]+F[12];X[i*3+1]=p.getY(i)*F[5];X[i*3+2]=p.getZ(i)*F[10];const k=key(Math.round(X[i*3]/c),Math.round(X[i*3+1]/c),Math.round(X[i*3+2]/c)),l=H.get(k);l?l.push(i):H.set(k,[i])}
 const J=new Int32Array(n).fill(-1);for(let i=0;i<n;i++){const x=-X[i*3],y=X[i*3+1],z=X[i*3+2],a=Math.round(x/c),b=Math.round(y/c),d=Math.round(z/c);let m=1e-4;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const l=H.get(key(a+u,b+v,d+w));if(l)for(const j of l){const e=(X[j*3]-x)**2+(X[j*3+1]-y)**2+(X[j*3+2]-z)**2;if(e<m){m=e;J[i]=j}}}}
 SYM.set(g,t={J,o:-F[12]/F[0]});return t}
function symFace(q,g0){const g=q.geometry;if(g===g0||g.sy_)return;g.sy_=1;const{J,o}=symPair(q,g0),B=g0.attributes.position,p=g.attributes.position,n=p.count,A=p.array.slice(),D=p.array;if(n!==J.length||p.isInterleavedBufferAttribute)return;
 for(let i=0;i<n;i++){const j=J[i];if(j<0)continue;/* 움직인 만큼을 거울 짝과 고르게 나눔. 바탕이 비뚤면 그것도 바로잡음 */const e0=(2*o-B.getX(j))-B.getX(i),e1=B.getY(j)-B.getY(i),e2=B.getZ(j)-B.getZ(i);D[i*3]=(A[i*3]+(2*o-A[j*3])-e0)/2;D[i*3+1]=(A[i*3+1]+A[j*3+1]-e1)/2;D[i*3+2]=(A[i*3+2]+A[j*3+2]-e2)/2}
 p.needsUpdate=true;const N=g.attributes.normal;if(N){const O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=J[i]<0?i:J[i],s=J[i]<0?1:-1;let x=N.getX(i)+s*N.getX(j),y=N.getY(i)+N.getY(j),z=N.getZ(i)+N.getZ(j);const l=Math.hypot(x,y,z)||1;O[i*3]=x/l;O[i*3+1]=y/l;O[i*3+2]=z/l}g.setAttribute('normal',new T.BufferAttribute(O,3))}}
/* 남자 턱: 귀밑에서 턱끝으로 갈수록 둥글게 모아 네모진 아래턱을 갸름한 곡선으로 */
function manChin(q,g0,lk){const g=q.geometry;if(g===g0||g.mc_)return;g.mc_=1;const F=lkS_(q),[T_,c0]=SCP.fr(lk),p=g.attributes.position,D=p.array;for(let i=0;i<p.count;i++){const X=(D[i*3]*F[0]+F[12])*1e3,y=(T_-D[i*3+1]*F[5]-F[13])*1e3,z=(D[i*3+2]*F[10]+F[14]-c0)*1e3;if(y<150||y>252||z<-40)continue;/* 어금니 옆 턱뼈: 귀밑에서 아래로 각지게 두툼함. 목 이음매로 갈수록 0 */{const w=smo(150,188,y)*(1-smo(206,240,y))*smo(-40,8,z)*(1-smo(66,100,z))*smo(26,50,Math.abs(X));if(w>.001){D[i*3]+=Math.sign(X)*JAWM*w*1e-3/F[0]}}if(y<168||z<0)continue;const k=smo(168,222,y)*(1-smo(232,252,y))*smo(0,45,z),x=Math.abs(X);if(k<.001)continue;D[i*3]-=Math.sign(X)*CHIN[0]*k*smo(4,34,x)*1e-3/F[0];/* 턱끝 옆을 들어 올려 아래가 평평하지 않게 */D[i*3+1]+=CHIN[1]*k*smo(8,38,x)*1e-3/F[5]}p.needsUpdate=true}
const JAWM=7.5,CHIN=[1,2.5],EYEM=[.17,.20];
/* 남자 눈: 눈알·눈꺼풀·속눈썹을 함께 키움(고르는 값의 한계보다 더 크게) */
function manEye(q,g0,lk){const g=q.geometry;if(g===g0||g.me_)return;g.me_=1;const F=lkS_(q),[T_,c0]=SCP.fr(lk),p=g.attributes.position,D=p.array;for(let i=0;i<p.count;i++){const X=(D[i*3]*F[0]+F[12])*1e3,y=(T_-D[i*3+1]*F[5]-F[13])*1e3,z=(D[i*3+2]*F[10]+F[14]-c0)*1e3;if(z<40)continue;const s=X<0?-1:1,ux=X-s*31.6,uy=y-116,k=1-smo(1,1.75,Math.hypot(ux/(ux*s<0?13:20),uy/(uy<0?10:12)));if(k<=0)continue;D[i*3]+=ux*EYEM[0]*k*1e-3/F[0];D[i*3+1]-=uy*EYEM[1]*k*1e-3/F[5]}p.needsUpdate=true}
/* 남자 시선: 눈동자가 콧대 쪽으로 몰려 보여서 눈알을 저마다 바깥으로 조금 돌려 앞을 곧게 보게 함 */
const GAZE=[.16,12.5];
function manGaze(q,lk){const g=q.geometry;if(g.mg_)return;g.mg_=1;const F=lkS_(q),p=g.attributes.position,D=p.array;for(const s of[-1,1]){let a=1e9,b=-1e9,m=-1e9;const I=[];for(let i=0;i<p.count;i++){const X=(D[i*3]*F[0]+F[12])*1e3,z=(D[i*3+2]*F[10]+F[14])*1e3;if(X*s<=0)continue;I.push(i);a=Math.min(a,X);b=Math.max(b,X);m=Math.max(m,z)}if(!I.length)continue;const cx=(a+b)/2,cz=m-GAZE[1],c=Math.cos(GAZE[0]),n=Math.sin(GAZE[0])*s;if(window.EV)(window.GZ_=window.GZ_||[]).push([s,a,b,m,I.length].map(v=>+v.toFixed(1)));for(const i of I){const X=(D[i*3]*F[0]+F[12])*1e3-cx,z=(D[i*3+2]*F[10]+F[14])*1e3-cz;D[i*3]=((cx+X*c+z*n)/1e3-F[12])/F[0];D[i*3+2]=((cz+z*c-X*n)/1e3-F[14])/F[10]}}p.needsUpdate=true}
{const f=lkApply;lkApply=function(o,ap,r){const x=f(o,ap,r);try{for(const q of o.lk0.head)if(/skin|nface|eye/.test(q.userData.mt0||q.userData.mt||'')){symFace(q,o.lk0.geo.get(q));if((q.userData.mt0||q.userData.mt)==='skin'&&!o.nb)manChin(q,o.lk0.geo.get(q),o.lk0);if(!o.nb){manEye(q,o.lk0.geo.get(q),o.lk0);if((q.userData.mt0||q.userData.mt)==='eye')manGaze(q,o.lk0)}}}catch(e){fxErr(e)}return x}}
/* 비율과 얼굴: 키를 머리 길이(정수리~턱)로 나눠 8등신이 되게 머리 크기를 맞추고(원래 여자 8.8, 남자 8.2), 남자 얼굴은 턱선·콧대·눈매를 다듬음(직접 꾸민 값이 있으면 건드리지 않음) */
/* 남자: 턱을 좁히면 아래로 뾰족해 보여서 턱선과 볼에 폭을 주고 턱끝은 둥글고 짧게 *//* 강한 남자: 어금니 쪽 턱은 두툼하게, 턱끝은 모으고, 눈썹뼈를 세움 */const FINE={ja_x:4,ja_z:4,jl_x:1,/* 볼살: 광대와 턱뼈 사이가 꺼져 굶은 얼굴로 보이지 않게 채움 */bu_x:16,bu_z:12,te_x:-1,ch_y:4,ch_z:3,/* 혼혈 느낌: 눈썹뼈와 콧대를 세우고 눈은 조금 깊게 */br_z:12,br_y:-4,bo_z:5,gl_z:6,na_z:11,dr_z:7,tp_z:3,al_x:-6,ey_z:-1,/* 한국인 느낌: 길고 시원한 눈꼬리, 고운 앞볼 */oc_x:4,ck_x:-7,ck_z:-3,fc_z:9,up_z:3,lp_z:3,esz:20,eta:5,eop:6,lip:0,mw:-4,nw:-7,nl:-5,mc_y:3},
 /* 직업마다 다른 인상(얼굴 번호별). 직접 꾸민 얼굴에는 쓰지 않음. 여자: 눈꼬리가 오른 깊은 눈매, 도톰한 입술, 높고 곧은 콧대. 얼굴선은 갸름하고 부드럽게 */
 FINEW={esz:14,eop:3,eta:3,oc_x:3,ey_z:-1,na_z:4,dr_z:3,tp_z:2,nl:-9,nw:-6,al_x:-10,/* 눈 사이 콧대를 도톰하게 */nb_x:4,fc_z:1,/* 광대는 옆·앞 모두 낮추고 앞볼을 채움 */ck_x:-7,ck_z:-10,te_x:5,bu_x:3,bu_z:0,ja_x:-1,jl_x:-1,ch_y:1,mo_z:-4,ch_z:2,/* 입은 작고 도톰하게: 크면 얼굴이 무서워 보임 */lip:-3,mw:-11,up_z:0,lp_z:1,mc_y:1,mc_z:2,mu:-6,br_y:2},
 FINEC={'1_10':{eta:3},'1_11':{eta:1,esz:15},'1_12':{eta:5},'0_10':{eta:4},'0_12':{ja_x:6,eta:2,br_z:8},'0_13':{eta:6,oc_x:5,jl_x:-4},'0_14':{ja_x:4,mc_y:3}};
{const f=makeChar;makeChar=async function(p){if(p&&p.ap&&p.ap[4]>9){const a=p.ap.slice();while(a.length<14+LKV.length)a.push(0);if(!LKV.some((k,i)=>k!=='bs'&&a[14+i])){const F={...(a[0]?FINEW:FINE),...FINEC[a[0]+'_'+a[4]]};for(const k in F){const i=LKV.indexOf(k);if(i>=0)a[14+i]=F[k]}}p={...p,ap:a}}const o=await f(p);if(o.bones.head&&!o.hd8){o.hd8=1;o.bones.head.scale.multiplyScalar(o.nb?1.09:1.02)}if(p&&p.low)o.g.traverse(q=>{if(q.isMesh){faceSh(q);for(const m of Array.isArray(q.material)?q.material:[q.material])matUp(m)}});return o}}
