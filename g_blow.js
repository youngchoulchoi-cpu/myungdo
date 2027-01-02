'use strict';
/* ══ 몸으로 치는 소리와 사람 목소리 (BLW) ══ 만드는 틀 tools/snd/blow.py(치는 소리) · tools/snd/vox.py(목소리), 묶기는 pack.py.
   한 번 치는 일을 겹으로 쌓음: 숨과 기합(o_직업_h 세게 · _l 가볍게) → 들어 올림(m_lift) → 바람(m_airh, m_airm) → 부딪힘(m_ham …) → 땅(m_grd) → 아주 낮은 악기(m_orc).
   맞는 때는 늘 게임이 정한 때. 목소리와 바람은 가장 센 곳이 그때에 오도록 앞당겨 시작함(pk).
   인물 고르기: BLW.men('bar','two',걸리는 초) 를 몸짓이 시작할 때 한 번(SFN.men 도 같은 것). 이름은 아래 KIND.
   기계로 빚은 목소리(grunt, hdie, cry*)는 이 파일이 덮음. 못 받았을 때만 예전 것 */
/* 내보내는 스위치: 사용자가 들어 보고 좋다고 하면 BLW_SHIP 을 1 로. 그 전에는 주소 끝에 ?blw=1 을 붙인 때만 새 소리가 남(꺼져 있으면 모두 예전 그대로) */
const BLW_SHIP=1,BLW_ON=BLW_SHIP||/[?&]blw=1/.test(location.search);if(!BLW_ON)for(const k in SFT.f)if(/^[om]_/.test(k))delete SFT.f[k];
const BLW=!BLW_ON?{}:(()=>{const X={n:0},S_=SFN,B_=S_._,MEN={bar:1,dru:1,pal:1,nec:1},PK=new WeakMap();
const now=()=>AU.c?AU.c.currentTime:0,has=n=>!!(B_.F[n]||B_.B[n]),id_=()=>G.c?HERO[G.c.cls].id:'';
/* 소리 안에서 가장 힘이 실리는 때(초). 한 번만 셈 */
const pk=w=>{let v=PK.get(w);if(v!==undefined)return v;const d=w.getChannelData(0),h=w.sampleRate*.01|0,E=[];let m=0;for(let i=0;i<d.length;i+=h){let s=0;for(let k=i;k<Math.min(d.length,i+h);k+=2)s+=d[k]*d[k];E.push(s);if(s>m)m=s}v=E.findIndex(e=>e>m*.55)*.01;PK.set(w,v);return v};
const LV={};/* 고른 것이 잇달아 되풀이되지 않게 */
const one=n=>{const f=B_.F[n],L=f?f.L:B_.B[n];if(!L||!L.length){S_.ask(n,1);return null}if(f)f.t=performance.now();const k=L.length;let i;do i=Math.random()*k|0;while(k>1&&i===LV[n]);LV[n]=i;return L[i]};
/* 가장 센 곳이 at 초 뒤에 오게. 모자라면 앞을 조금 잘라 씀 */
const hit=(n,at,v=1,r=1,lead=0)=>{const w=one(n);if(!w)return null;const p=pk(w)/r-lead,d=at-p;return[w,v,r,Math.max(0,d),Math.max(0,Math.min(Math.max(0,p*r-.045),-d*r))]};
const go=(L,o)=>{L=L.filter(Boolean);return L.length?S_.play(L,o):null};
/* ── 목소리 ── 너무 잦으면 지치므로 사이를 둠 */
const VT={h:-9,l:-9,s:-9,any:-9};
function say(w,at,v=1,o={}){const c=o.id||id_(),t=now();if(!o.now){const gap=w==='h'?1.15:w==='l'?1.5:w==='s'?o.gap||7:.3;if(t<VT.any)VT.h=VT.l=VT.s=VT.any=-9;if(t-VT[w]<gap||t-VT.any<.5||Math.random()>(w==='h'?.8:w==='l'?.42:1))return null}
 const q=hit('o_'+c+'_'+(o.k||w),at,1,rf(.985,1.015),.02);if(!q)return null;VT[w]=VT.any=t;if(X.vo&&X.vo.e>t&&!o.keep)fade(X.vo,.03);return X.vo=go([q],{v:v*(o.now?.85:.64),me:1,pr:o.now?22:9,fix:1,wet:o.wet})}
const fade=(q,s,k=0)=>{try{q.g.gain.cancelScheduledValues(now());q.g.gain.setTargetAtTime(q.v*k,now(),s)}catch{}};
/* ── 무엇으로 어떻게 치는가 ── */
const wKind=()=>{const ty=G.S&&G.S.ty||'',w=typeof wItem==='function'&&wItem(),tw=w&&bs(w).tw,s=VFX.sk;if(s&&(s.kick||s.shield))return'fist';if(G.S&&G.S.dw2)return'dual';if(/^(pole|spear)$/.test(ty))return'pole';if(ty==='staff')return'staff';if(tw)return/^(mace|ham)$/.test(ty)?'two':'axe';return/^(mace|scep|ham|wand)$/.test(ty)?'one':ty==='axe'?'axe1':ty==='none'||!ty?'fist':'cut'};
/* [부딪힘, 크기, 높낮이], 바람, 들어 올림, 목소리 */
const KIND={two:['m_ham',1,1,'m_airh',1,'h'],axe:['m_ax2',1,1,'m_airh',1,'h'],pole:['m_pole',1,1,'m_airh',.8,'h'],staff:['m_one',1,.9,'m_airm',.7,'l'],one:['m_one',1,1,'m_airm',.7,'l'],axe1:['m_ax2',.72,1.14,'m_airm',.7,'l'],cut:['m_cut',1,1,'m_airm',.55,'l'],stab:['m_cut',.9,1.08,'m_airm',.5,'l'],dual:['m_cut',.95,.97,'m_airm',.5,'l'],fist:['m_fist',1,1,'m_airm',.4,'l']};
const HV=/강타|기절치기|일격|폭주|응징|후려치기|꿰어|회심/;
/* 부딪힘 한 번에 얹는 것: 낮은 악기는 큰 한 방에만, 사이를 두고 */
const orc=(v,d=0,o={})=>{const t=now();if(t-(X.ot||-9)<.85&&t>=X.ot&&!o.now)return null;X.ot=t;const w=one('m_orc');return w?[w,v,1,d]:null};
/* 땅울림 */
const grd=(v,d=0)=>{const w=one('m_grd');return w?[w,v,rf(.96,1.04),d]:null};
/* ── 게임 속: 휘두르기 시작할 때 부름(at 초 뒤에 맞음) ── */
const sw0=HSD.swing;HSD.swing=(at=0,hv)=>{try{const c=id_();if(!S_.ok()||!G.H||G.form||!c)return sw0(at,hv);const t=now(),k=wKind(),K=KIND[k],s=VFX.sk,sam=t-(X.sw||-9)<.004&&t>=X.sw;X.sw=t;const big=s&&HV.test(s.nm);if(big||K[5]==='h')X.hv={t:t+at,b:big};
 if(hv!==1&&!sam&&at>.05)say(big?'h':K[5],at,at<.2?.8:1);if(!MEN[c]||!has(K[3]))return sw0(at,hv);
 const L=[hit(K[3],at,k==='two'||k==='axe'?1:.95,hv===1?rf(1,1.12):rf(.95,1.06))];if(hv!==1&&!sam&&at>.16){const w=one('m_lift');if(w)L.push([w,K[4],rf(.94,1.08),0])}return go(L,{me:1,pr:3})}catch(e){fxErr(e)}};
/* 내가 치는 소리를 새것으로(g_sfn 의 HSD.hit·crit·kill 이 물어봄) */
S_.wp=(w,o)=>{if(o.pet||G.form||o.src&&o.src!==G.H||!MEN[id_()]||!/^(blade|axe|blunt|spear|fist|claw)$/.test(w))return 0;const k=w==='fist'?'fist':wKind(),K=KIND[k==='dual'?w==='axe'?'axe1':w==='blunt'?'one':'cut':k];return has(K[0])?[K[0],K[1],K[2]]:(S_.ask(K[0],1),0)};
const big=o=>{const t=now(),h=X.hv;if(!h||Math.abs(t-h.t)>.16||o.pet||!MEN[id_()])return;X.hv=null;const q=orc(h.b||o.crit?.75:.5);if(q||h.b)go([q,h.b?grd(.3,.01):null],{me:1,pr:7})};
for(const n of['hit','crit','kill']){const f=HSD[n];HSD[n]=(o={})=>{f(o);try{if(!S_.ok()||o.src&&o.src!==G.H)return;big(n==='hit'?o:{...o,crit:1});if(n==='kill'&&o.u&&(o.u.boss||o.u.rk>=2)&&MEN[id_()])go([orc(.8)],{me:1,pr:12});/* 싸움이 잦으면 함성의 꼬리를 낮춤 */const q=X.tl;if(q&&q.e>now()&&!q.lo&&now()-(X.lh||-9)<.35){q.lo=1;fade(q,.12,.45)}X.lh=now()}catch(e){fxErr(e)}}}
/* ── 함성 ── [목소리 이름, 밑받침, 밑받침 크기, 대답] */
const CRY={0:['r0','m_swl',.55],2:['r2','m_swl',.4],3:['r3','m_swb',.6],5:['r5','m_swb',.55],6:['r6','m_swb',.7,1],8:['r8','m_swb',.75,0,1],9:['r9','m_swb',.8,1]};
/* sel: 인물 고르기(돌담 두른 마당). 밖은 골짜기가 되돌려 주고, 굴은 가깝고 촘촘함 */
function roar(k,at=0,o={}){const C_=CRY[k];if(!C_||!S_.ok())return null;const n='o_bar_'+C_[0];if(!o.sel&&X.rs>now())return 1;/* 고르는 화면에서는 이름으로 이미 부름 */let w=one(n),hl=0;/* 아직 못 받았으면 센 기합으로 대신 */if(!w){w=one('o_bar_h');hl=1}if(!w)return null;if(o.sel)X.rs=now()+at+1;const t=now(),cave=!o.sel&&G.m&&G.m.thm&&G.m.thm.in,r=rf(.985,1.01);VT.h=VT.l=VT.any=t;if(X.vo)fade(X.vo,.02);if(X.tl&&X.tl.e>t)fade(X.tl,.12);
 X.vo=go([[w,1,r,at]],{v:.64,me:1,pr:30,fix:1,top:1,wet:cave?1.5:0});const T_=cave||hl?null:one(o.sel?n+'y':n+'v');if(T_)X.tl=go([[T_,1,r,at]],{v:.8,me:1,pr:12,fix:1,dry:1});
 const L=[],b=one(C_[1]);if(b)L.push([b,C_[2],1,at]);if(C_[4]){const g=grd(.9,at+pk(w)+.05);if(g)L.push(g)}go(L,{v:.8,me:1,pr:14,fix:1});
 if(C_[3]){const a=one('o_men_'+(k===6?'a':'b'));if(a)go([[a,.85,rf(.97,1.02),at+Math.min(w.duration*.86,1.7)]],{me:1,pr:13,fix:1,wet:.5})}X.n++;return X.vo}
const cry0_=crySnd;crySnd=s=>{const k=HERO[2].sk.findIndex(q=>q.nm===s.nm);return CRY[k]&&roar(k)?1:cry0_(s)};
/* ── 주문 ── 처음엔 꼭, 이어지면 드물게. 목소리가 가장 센 때가 나가는 때 */
const SPV={ama:s=>/^(proj|rain|strafe)$/.test(s.k)&&s.e!=='phys'&&s.e?'s':0,ass:s=>/^(buff|trap|aim|curse)$/.test(s.k)?'s':0,sor:s=>({fire:'sf',ltn:'sl',cold:'si'})[s.e]||'sl',nec:s=>s.k==='curse'?'s':/^(corpse|summon|wall|nova)$/.test(s.k)?'s2':0,pal:s=>/^(hammer|buff|aim|proj)$/.test(s.k)?'s':0,dru:s=>s.k==='passive'||s.k==='melee'?0:/^(summon|shift)$/.test(s.k)?'s2':'s'};
{const f=doSk;doSk=function(i,x,z,tg){const r=f(i,x,z,tg);if(r!==1)return r;try{const H=G.H,c=id_(),s=i>=0?hsk(i):null,a=H.act;if(!a||G.form||!S_.ok())return r;const e=a.f&&a.f[0]?a.f[0][0]*a.T:a.T*.45;
 if(H.o&&H.o.hit==='shoot'){/* 시위를 놓으며 내쉬는 숨 */if(!s||s.k!=='rain')say('l',e,.8,{gap:2})}
 else if(s&&s.k==='leap'){say('h',.12,1,{now:now()-VT.any>1})}
 else if(s&&/^(melee|charge|finish|strafe|whirl|rush)$/.test(s.k)){if(s.k!=='melee')say(s.k==='finish'||s.k==='rush'?'h':'l',Math.max(.1,e),.9)}
 else if(s&&SPV[c]){const k=SPV[c](s),t=now();if(k&&k!=='-'&&(t-VT.s>14||Math.random()<.3)){say('s',e,.85,{k,gap:s.rapid?14:6})}}}catch(e){fxErr(e)}return r}}
/* ── 이름으로 불리던 옛 목소리 ── */
{const f=sfx;sfx=function(n,v=1,u,rate=1){if(u&&u!==G.H||!S_.ok())return f(n,v,u,rate);const c=id_(),t=now();
 if((n==='grunt'||n==='gruntm'||n==='gruntf')&&c){const q=one('o_'+c+'_u');if(q){if(t-(X.ut||-9)<.55&&t>=X.ut)return;X.ut=t;if(X.vo&&X.vo.e>t)fade(X.vo,.02);VT.any=t;return X.vo=go([[q,1,rf(.98,1.02)]],{v:.3+.3*Math.min(1,v),me:1,pr:20,fix:1})}}
 if(n==='hdie'&&c){const q=one('o_'+c+'_d');if(q){if(X.vo)fade(X.vo,.02);return X.vo=go([[q,1]],{v:.8,me:1,pr:40,fix:1,top:1})}}
 if(MEN[c]&&!G.form){if(n==='bigswing'&&t-(X.sw||-9)<.06)return;/* 내가 땅을 내려칠 때. 요괴가 치는 것은 예전대로 */if((n==='smash'||n==='z_slam')&&G.H&&G.H.act&&(G.H.act.leap||VFX.sk||t-(X.sw||-9)<1)&&has('m_grd')){if(t-(X.gt||-9)<.2&&t>=X.gt)return;X.gt=t;return go([grd(.55+.45*Math.min(1,v)),orc(.7)],{me:1,pr:15,top:1})}}
 return f(n,v,u,rate)}}
/* ── 인물 고르기 ── dur: 몸짓이 걸리는 초. o.at 로 맞는(또는 나가는) 때를 바꿀 수 있음(초) */
const VOC={bow:'l',slash:'l',kick:'h',arrow:'s',shadow:'s',fire:'sf',ltn:'sl',ice:'si',curse:'s',raise:'s2',wind:'s',beast:'s2',aura:'s',light:'l',heavy:'h'};
X.men=(id,kind,dur=.9,o={})=>{try{if(!S_.ok())return 0;X.need(id);const m=/^cry(\d)/.exec(kind);if(m)return roar(+m[1],o.at===undefined?dur*.3:o.at,{sel:1})?1:0;const at=o.at===undefined?dur*.45:o.at;
 if(VOC[kind])return say(VOC[kind][0]==='s'?'s':VOC[kind],at,1,{id,k:VOC[kind],now:1,wet:.35})?1:0;const K=KIND[kind];if(!K)return 0;const L=[hit(K[3],at,1),K[0]&&one(K[0])],w=one('m_lift'),hv=K[5]==='h';if(L[1])L[1]=[L[1],K[1],K[2]*rf(.97,1.03),at];if(w)L.push([w,K[4],1,0]);if(hv)L.push(orc(.6,at,{now:1}));say(hv?'h':'l',at,1,{id,now:1,wet:.35});return go(L,{me:1,pr:12,top:1,v:.72})?1:0}catch(e){fxErr(e);return 0}};
/* 미리 받기 */
const NV={ama:['s'],ass:['s'],sor:['sf','sl','si'],nec:['s','s2'],pal:['s'],dru:['s','s2'],bar:[]},BL={bar:['m_ham','m_ax2','m_airh','m_lift'],dru:['m_ham','m_one','m_airh','m_airm','m_lift'],pal:['m_one','m_airm','m_lift'],nec:['m_cut','m_airm','m_lift']};
X.need=id=>{for(const k of['h','l',...NV[id]])S_.ask('o_'+id+'_'+k);for(const n of BL[id]||[])S_.ask(n);if(MEN[id])S_.ask('m_orc');if(id==='bar')for(const n of['o_bar_r3','o_bar_r3y','m_swb'])S_.ask(n)};
/* 싸움터에서 드는 것(g_sfn wants 가 물어봄) */
S_.more=()=>{const c=id_(),o=[];if(!c)return o;for(const k of['h','l','u',...NV[c]])o.push('o_'+c+'_'+k);if(!G.town)o.push('o_'+c+'_d');if(MEN[c]){const k=wKind(),K=KIND[k];o.unshift(K[0],K[3],'m_lift');if(k==='dual')o.push('m_ax2','m_one');o.push('m_orc');if(c==='bar'||c==='dru')o.push('m_grd')}
 if(c==='bar'&&G.c.sk)for(const k of Object.keys(CRY).filter(k=>G.c.sk[k]>0).sort((a,b)=>G.c.sk[b]-G.c.sk[a]).slice(0,TOUCH?3:9)){const C_=CRY[k],n='o_bar_'+C_[0];o.push(n,n+'v',C_[1]);if(C_[3])o.push('o_men_'+(k==='6'?'a':'b'))}return o};
if(typeof selPick==='function'){const f=selPick;selPick=function(key){try{const p=key===null||key===undefined?null:selP(key);if(p&&p.id)S_.ready.then(()=>X.need(p.id))}catch{}return f(key)}}
S_.men=X.men;X.roar=roar;X.say=say;X.pk=pk;X.KIND=KIND;X.VOC=VOC;X.CRY=CRY;return X})();