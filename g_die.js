'use strict';
/* 죽는 동작: 눕는 그림 하나를 트는 대신 단계를 밟음.
   0·1 맞아 휘청 → 배를 움켜쥠 → 무릎이 풀려 꿇음 → 잠시 버팀 → 왼쪽·오른쪽으로 무너짐 → 팔과 머리가 늦게 떨어짐
   2 는 앞으로 엎어짐, 3 은 센 타격에 뒤로 날아가 떨어짐. t 는 초 */
const DIET=[2.5,2.5,2.4,1.15],dQ=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
/* 부딪힌 뒤 튀어 오름 */
const dBn=(t,a,h)=>t<a?0:h*Math.exp(-(t-a)*8)*Math.abs(Math.sin((t-a)*13));
/* 골반을 모형 기준 자리로 */
function dHip(o,p){const b=o.bones.hips,L=[];for(let q=b.parent;q&&q!==o.m;q=q.parent)L.push(q);const v=p.clone();for(const q of L.reverse())v.sub(q.position).applyQuaternion(q.quaternion.clone().invert()).divide(q.scale);b.position.copy(v)}
function diePose(o,t,v){/* 바닥은 발 높이에서 구함(요괴 모형은 기준점이 바닥이 아님) */const B=o.bones,y0=Math.min(mP(o,B.footL,V()).y,mP(o,B.footR,V()).y)-.09,P=n=>{const p=mP(o,B[n],V());p.y-=y0;return p},rch=(a,b,c,t,p,w)=>{t.y+=y0;reach2(o,a,b,c,t,p,w)},put=()=>{hip.y+=y0;dHip(o,hip);hip.y-=y0},h0=P('hips'),FL=P('footL'),FR=P('footR'),gy=Math.min(FL.y,FR.y),th=P('thighL').distanceTo(P('shinL')),sn=P('shinL').distanceTo(FL),u=h0.y/.95,qF={L:keepQ(o,'footL'),R:keepQ(o,'footR')},C=clamp01,mix=(a,b,k)=>a+(b-a)*k,cx=(FL.x+FR.x)/2,cz=(FL.z+FR.z)/2,hip=V();let rot;
 const flex=(x,y,z)=>{for(const n of['spine001','spine002','spine003'])bend(o,n,x/3,y/3,z/3)};
 if(v===3){/* 뒤로 날아감 */const f=ss(0,.4,t),d=C(t/.44),jk=ss(0,.12,t)*(1-ss(.2,.46,t)),b=dBn(t,.44,.075)*u,lie=ss(.44,.78,t),fl=ss(0,.16,t);
  flex(.75*jk,.12*f,0);bend(o,'neck',.35*jk-.12*lie,0,0);bend(o,'head',.45*jk-.5*dBn(t,.44,1)*.5-.1*lie,.45*ss(.6,1,t),0);
  hip.set(h0.x,mix(h0.y+.10*u*Math.sin(d*3.14),.15*u,d*d)+b,h0.z-.28*u*f);rot=dQ(-1.5*f-.10*dBn(t,.44,1),0,.10*lie);bendQ(o,B.hips,rot);put();
  for(const s of['L','R']){const k=s==='L'?1:-1,w=s==='L'?.08:0,g=C((t-.44-w)/.26),e=g*g,F=V(hip.x+k*(.13+.10*lie)*u,mix(mix(gy,.42*u,fl),.085*u,e)+dBn(t,.7+w,.06)*u,hip.z+mix(.30,s==='L'?.80:.66,fl)*u);rch('thigh'+s,'shin'+s,'foot'+s,F,V(k*.35,1,.15),1);setQ(o,'foot'+s,dQ(-.75*fl-.35*e,k*.55*lie,0).multiply(qF[s]));
   const S=P('upper_arm'+s),A=V(S.x+k*mix(.22,.44,lie)*u,mix(S.y+.22*u,.05*u,C((t-.42-w)/.24)**2)+dBn(t,.68+w,.05)*u,S.z+mix(.34,s==='L'?-.16:.14,lie)*u);rch('upper_arm'+s,'forearm'+s,'hand'+s,A,V(k*.4,-.1,-.6),fl)}return}
 const s=v===1?-1:1,pr=v===2,d=pr?V(.22,0,.975):V(s*.86,0,.51);
 const hit=ss(0,.09,t)*(1-ss(.15,.5,t)),st=ss(.05,.40,t),hu=ss(.18,.52,t),k=C((t-.52)/.40)**2,kb=t<.92?0:Math.exp(-(t-.92)*7)*Math.sin((t-.92)*17),sit=ss(.95,1.38,t),TF=1.46,f=C((t-TF)/.56)**2.2,fb=dBn(t,TF+.56,.055)*u,late=ss(TF+.38,TF+.95,t),sw=ss(1.0,1.42,t)*(1-f);
 /* 등과 목: 젖혀졌다가 웅크리고, 꿇을 때 출렁, 버티며 반대로 기울다 넘어감. 보통 회전은 오른쪽이 z+ */
 flex(-.55*hit+.50*hu*(1-.35*k)+.26*kb+.04*sit*(1-f)-.30*late,s*(.22*hit-.10*sw),s*.20*sw-s*.16*f);
 bend(o,'neck',-.30*hit+.10*hu+.06*sit-.22*late,0,-s*.14*f);bend(o,'head',-.45*hit+.12*hu+.30*kb+.20*sit*(1-f)-.10*late,s*.25*hit-s*.30*late,s*.12*sw-s*(pr?0:.26)*late);if(pr)bend(o,'head',0,.9*late,0);
 /* 골반: 뒤로 한 걸음 → 무릎 위로 주저앉음 → 무릎을 축으로 넘어감 */
 const fL=cz-.05*u,fR=cz-.22*u,kz=cz-.135*u+sn*.97,ky=.065*u,R_=th*.95-.12*u*sit,by=mix(h0.y-.05*u*hu-.02*u*hit,ky+R_,k)-.035*u*kb,bz=mix(h0.z-(.11*st+.05*hit)*u,kz-.13*u*sit,k),a=f*1.571;
 hip.set(h0.x-s*.03*u*sw,by,bz);if(f>0){const l=(by-ky);hip.x=mix(hip.x,h0.x+d.x*th*.80,f);hip.z=mix(bz,kz+d.z*th*.80-(pr?0:.10*u),f);hip.y=Math.max(ky+l*Math.cos(a),0);hip.y=mix(hip.y,Math.max(hip.y,.145*u),f)+fb}
 const ax=V(d.z,0,-d.x),qa=new T.Quaternion().setFromAxisAngle(ax,f*(pr?1.54:1.50));rot=qa.multiply(dQ(-.10*hit+.10*hu*(1-k)+.06*sit*(1-f),pr?0:-s*.62*late,0));bendQ(o,B.hips,rot);put();
 for(const c of['L','R']){const q=c==='L'?1:-1,F0=c==='L'?FL:FR,sm=c==='L'?ss(.55,.92,t):st,low=q===s,z=mix(F0.z,c==='L'?fL:fR,sm)-(pr?.10*u*f:0),F=V(F0.x+q*.02*u*k+d.x*(low?.02:.09)*u*f,mix(mix(gy+(c==='R'?.09*u*Math.sin(st*3.14):0),gy+.01*u,k),(pr||low?.075:.16)*u,f)+fb*.6,z);
  const pl=pr?V(0,mix(0,-1,f),mix(1,.25,f)):V(q*.12*(1-f)+d.x*.35*f,(low?-.05:.12)*f,1);rch('thigh'+c,'shin'+c,'foot'+c,F,pl,ss(0,.12,t));
  const side=pr?dQ(1.5*f):new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*1.15*f);setQ(o,'foot'+c,side.multiply(dQ(mix(.55*ss(.5,.8,t)*(1-k),1.35+.55*sit,k),0,0)).multiply(qF[c]))}
 /* 팔: 왼손은 배를 움켜쥐고, 오른손은 휘청일 때 벌어졌다가 땅을 짚음. 넘어진 뒤엔 힘없이 떨어짐 */
 const be=P('spine002'),fw=V(0,0,1).applyQuaternion(rot);
 {const w=ss(.10,.38,t)*(1-ss(TF+.10,TF+.42,t));if(w>0)rch('upper_armL','forearmL','handL',be.clone().addScaledVector(fw,.15*u).add(V(-.02*u,-.03*u,0)),V(.8,-.3,-.45),w)}
 {const w=hit*.8;if(w>.01){const S=P('upper_armR');rch('upper_armR','forearmR','handR',S.clone().add(V(-.40,-.05,.12).multiplyScalar(u)),V(-.2,-.6,-.5),w)}const g=ss(.86,1.05,t)*(1-ss(TF+.05,TF+.4,t));if(g>0)rch('upper_armR','forearmR','handR',V(hip.x-.27*u,.17*u+.02*u*kb,kz+.20*u),V(-.75,.2,-.5),g)}
 for(const c of['L','R']){const q=c==='L'?1:-1,low=q===s,lg=low?0:.12,w=ss(TF+.16+lg,TF+.52+lg,t);if(w<=0)continue;const S=P('upper_arm'+c),up=dBn(t,TF+.6+lg,.06)*u,G=pr?V(S.x+q*.26*u,.05*u+up,S.z+(c==='L'?.24:-.10)*u):low?V(S.x+d.x*.24*u,.05*u+up,S.z+.33*u):V(S.x+d.x*.02*u,.06*u+up,S.z+.42*u);rch('upper_arm'+c,'forearm'+c,'hand'+c,G,pr?V(q*.8,.3,-.2):V(-d.x*.7,low?.05:.35,.1),w)}}
/* 주인공: 죽은 뒤 지난 시간으로 자세를 셈. 매번 쪽이 다름 */
function dieHero(o,dt){if(o.dt_===undefined){o.dt_=0;o.dv=Math.random()<.5?0:1}o.dt_+=dt;diePose(o,Math.min(o.dt_,DIET[o.dv]),o.dv);const T0=[.92,2.02];for(const x of T0)if(o.dt_>=x&&o.dt_-dt<x&&dt>0){const H=G.H;dust(H.x,H.z,x>1?1:.6,x>1?8:4);if(x>1)G.shake=Math.max(G.shake||0,.12)}}
