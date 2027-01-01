/* ══════════ 느린 기기 ══════════
   장면 시간이 길어지면 스스로 한 단계씩 덜 그리고(SLO.l 0~3), 넉넉해지면 되돌림. 적의 수는 건드리지 않음.
   1: 옷자락 셈 걸음 반, 그림자 두 장면에 한 번, 이름표 줄임, 떨어진 무기는 가벼운 모양
   2: 그림자 세 장면에 한 번, 옷자락 두 장면에 한 번(그 사이는 몸에 실려 감)
   3: 그림자 네 장면에 한 번, 화면 촘촘함을 .5 까지
   ms: 장면 사이 시간, js: 그 가운데 우리가 쓴 시간, cj: 그 가운데 그리기(rt)를 뺀 셈 시간. 기기가 30장으로 묶은 것이면(우리는 얼마 안 씀) 1에서 멈춤 */
const SLO={l:0,ms:16,js:6,cj:3,rt:0,t:2,lo:0,hold:6,up:0,off:0};
function pfSet(l){l=clamp(l,0,3);if(l===SLO.l)return;SLO.l=l}
{const f=govern;govern=function(raw){if(!SLO.off&&raw<.25){SLO.ms+=(Math.min(200,raw*1000)-SLO.ms)*Math.min(.2,raw*2);SLO.up+=raw;if((SLO.t-=raw)<0){SLO.t=1;const mx=SLO.js<SLO.ms*.35?1:3;
  if(SLO.ms>25&&SLO.l<mx){/* 되돌리자마자 다시 느려졌으면 다음에는 더 오래 지켜봄 */if(SLO.l<1||SLO.up<20)SLO.hold=Math.min(90,SLO.hold*(SLO.dn?2:1));SLO.dn=0;pfSet(Math.min(mx,SLO.l+(SLO.ms>45?2:1)));SLO.lo=0;SLO.t=1.6}
  else if(SLO.ms<18.5&&SLO.l>0){if((SLO.lo+=1)>=SLO.hold){SLO.lo=0;SLO.up=0;SLO.dn=1;pfSet(SLO.l-1)}}else SLO.lo=0}}return f(raw)}}
{const f=frame;frame=function(raw){const t=performance.now();SLO.rt=0;f(raw);const d=Math.min(200,performance.now()-t);SLO.js+=(d-SLO.js)*.06;SLO.cj+=(d-SLO.rt-SLO.cj)*.06}}
/* 그림자를 몇 장면에 한 번 그릴지 */
const pfSh=()=>SLO.l>2?4:SLO.l>1?3:2;
/* 느릴 때 떨어진 물건: 귀한 것과 가까운 것부터 몇만 모양을 그리고(나머지는 가까이 가면 보임), 내려앉은 것은 그림자와 자리 셈을 쉼 */
const dpV=d=>d.i.gold?6:d.i.q>=4||d.i.rw!==undefined||/rune|gem/.test(bs(d.i).ty)||bs(d.i).cat==='q'?-99:0;let dpN=0,dpS=0;
{const f=drawUnits;drawUnits=function(dt){f(dt);const H=G.H;if(!H||!G.drops)return;if(!SLO.l){if(dpS){dpS=0;for(const d of G.drops)if(d.g){d.g.visible=true;if(d.sp_)d.sp_.visible=true;if(d.cs_){d.cs_=0;d.g.traverse(o=>{if(o.cs_)o.castShadow=true})}}}return}
 dpS=1;if(dpN++%5)return;const L=[],mx=SLO.l>2?26:SLO.l>1?36:60;for(const d of G.drops)if(d.g){const k=Math.abs(d.x-H.x)+Math.abs(d.z-H.z);if(k>=15){d.g.visible=false;continue}if(!d.cs_){d.cs_=1;d.g.traverse(o=>{if(o.castShadow){o.cs_=1;o.castShadow=false}})}/* 바닥 그늘 한 장도 쉼 */if(d.sp_===undefined){d.sp_=null;d.g.traverse(o=>{if(o.isMesh&&o.material.type==='MeshBasicMaterial'&&o.geometry.type==='PlaneGeometry')d.sp_=o})}if(d.sp_)d.sp_.visible=SLO.l<2;if(d.pv_===undefined)d.pv_=dpV(d);d.pk_=d.pv_+k;L.push(d)}
 if(L.length>mx)L.sort((a,b)=>a.pk_-b.pk_);for(let i=0;i<L.length;i++){const d=L[i];d.g.visible=i<mx;if(d.t>=9&&!d.i.gold&&!d.hz){d.hz=1;d.g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})}}}}
/* ── 꾸밈 다시 셈하기 ──
   body:has(..) 규칙이 하나라도 있으면 글자 하나·이름표 하나가 바뀔 때마다 온 화면의 꾸밈을 다시 셈함(느린 기기에서 한 번에 17ms).
   그래서 body 에는 :has 를 쓰지 않고, 아래 셋의 상태가 정말 바뀔 때만 body 에 표를 붙임: h_pk 기술 고르는 중, h_tk 말 나누는 중, h_sl 영웅 고르는 중 */
{const B=document.body.classList,C=(k,v)=>{if(B.contains(k)!==v)B.toggle(k,v)},T_=$('title'),P=$('pns'),t=()=>C('h_sl',T_.classList.contains('selon')),p=()=>C('h_tk',!!P.querySelector('.p_talk')),k=()=>{const e=$('pick');C('h_pk',!!e&&!e.hidden)};
new MutationObserver(t).observe(T_,{attributes:true,attributeFilter:['class']});new MutationObserver(p).observe(P,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
/* #pick 은 나중에 만들어지므로 생기는 것을 기다려 붙음 */const at=()=>{const e=$('pick');if(!e)return 0;new MutationObserver(k).observe(e,{attributes:true,attributeFilter:['hidden']});k();return 1};if(!at()){const w=new MutationObserver(()=>{if(at())w.disconnect()});w.observe(document.body,{childList:true})}t();p()}
/* ── 누운 몸 ──
   느릴 때, 다 쓰러져 가만히 누운 몸은 지난번에 셈한 줄을 그대로 옮겨 씀(가끔만 새로 셈) */
const czA=K=>{if(K.ia_)return K.ia_;const s=new Set();for(const q of K.ms)for(const k in q.geometry.attributes){const a=q.geometry.attributes[k];if(a.isInstancedBufferAttribute&&a!==K.im&&a.itemSize*K.cap<=a.array.length)s.add(a)}return K.ia_=[...s]};
let czN=0;{const f=drawUnits;drawUnits=function(dt){czN++;f(dt)}}
{const f=crowdPut;crowdPut=function(C,u,dt){if(!SLO.l||!u.dead||!(u.dt>3)||u.used||u.boss||!C.im||u.frT>0)return f(C,u,dt);const z=u.cz;
 if(z&&z.x===u.x&&z.z===u.z&&(u.u+czN)%(u.dt<8?12:60)){const K=z.K;if(K!==C&&K!==C.lo)u.cz=null;else{if(K.n>=K.cap)return;const i=K.n++,A=czA(K);K.im.array.set(z.m,i*16);for(let k=0;k<A.length;k++){const a=A[k];a.array.set(z.a[k],i*a.itemSize);if(a!==K.aF&&a!==K.aC){a.updateRange.offset=0;a.updateRange.count=K.n*a.itemSize;a.needsUpdate=true}}return}}
 const L=C.lo,n=C.n,l=L?L.n:0;f(C,u,dt);const K=C.n===n+1?C:L&&L.n===l+1?L:null;if(!K){u.cz=null;return}const i=K.n-1;u.cz={K,x:u.x,z:u.z,m:K.im.array.slice(i*16,i*16+16),a:czA(K).map(a=>a.array.slice(i*a.itemSize,(i+1)*a.itemSize))}}}
/* 느릴 때 한 장면에 겹쳐 나는 먼 소리는 셋까지 */
{let n=0,c=-1;const f=sfx;sfx=function(a,v,u,r){if(SLO.l>1&&u&&u!==G.H){if(c!==czN){c=czN;n=0}if(++n>3)return}return f(a,v,u,r)}}
/* 안 보이는 것(감춘 물건·쉬는 불꽃)은 자리 셈도 쉼 */
{const f=gRender;gRender=function(){if(!sc.pf_){sc.pf_=1;sc.updateMatrixWorld=function(force){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||force){this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;force=true}for(const c of this.children)if(c.visible||c.isLight)c.updateMatrixWorld(force)}}const t=performance.now();f();SLO.rt=performance.now()-t}}
/* 어느 싸움터든 들어설 때 가림막 뒤에서 든 기술을 한 번 써 봄(처음 쓰는 순간 1~2초 멈추던 것) */
{const f=drawUnits;drawUnits=function(dt){f(dt);if(G.busy&&G.m&&!G.town){if(!hdIn(G.m))hdWarmSk();pfDrop()}}}
/* 떨어진 물건의 밑감(바닥 그늘, 눕힌 그림, 입체)도 한 번 그려 둠 */
let pfD=0;function pfDrop(){if(pfD||!G.H)return;pfD=1;const g=new T.Group(),P=new T.PlaneGeometry(.3,.3),ad=m=>{const q=new T.Mesh(P,m);q.castShadow=true;g.add(q)};try{g.position.set(G.H.x+1,.1,G.H.z+1);g.add(dropSh(.3,.3));for(const k in ICS)ad(icDrop(+k));if(icM)ad(icM);for(const i of[{b:'hp3',q:0,qt:1},{gold:50}])try{g.add(dropLow(i,i.gold?undefined:bs(i)))}catch(e){}sc.add(g);R.shadowMap.autoUpdate=true;gRender()}catch(e){console.warn('물건 미리 그리기',e)}finally{sc.remove(g);P.dispose()}}
