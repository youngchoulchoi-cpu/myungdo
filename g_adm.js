'use strict';
/* ── 관리자 시험 도구: 자동 사냥 ── 관리자 기기(주소 ?admin=1 로 한 번 연 기기)나 관리자 계정(ACC.adm)에만 보임.
   저장소가 공개라 비밀번호는 두지 않음. 혼자 하는 놀이라 켜도 남에게 영향이 없는 시험용 */
const AD={story:true,on:0,st:'',tg:null,tT:0,wT:0,yT:0,pT:0,full:0,D:null,vis:{},bad:{},cd:{},ro:0,el:null,H:null,sT:0},ADK='mdo.adon';
const isAdm=()=>!!(typeof ACC!=='undefined'&&ACC&&ACC.adm||LS.get('mdo.adm',0));
function adInit(){AD.story=LS.get('mdo.admode','story')!=='farm';const q=new URLSearchParams(location.search);if(q.has('admin')){LS.set('mdo.adm',q.get('admin')==='1'?1:0);q.delete('admin');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}
 /* 새 버전으로 바뀌며 다시 열려도 켜 둔 것은 이어짐 */try{AD.on=isAdm()&&sessionStorage.getItem(ADK)==='1'?1:0}catch{}
 /* 이야기 창이 뜨면 놀이가 멈춰 step 이 돌지 않으므로 따로 넘김. 사람이 연 다른 창은 그대로 둠 */setInterval(()=>{adUI();if(!AD.on||!isAdm()||!G.on||!UI.open.has('story')){AD.sT=0;return}if(++AD.sT>3){AD.sT=0;closePanels()}},400);adUI()}
function adSet(v,why){AD.wsC='';AD.tT=AD.evUntil=AD.evNext=0;AD.dr=AD.ex=null;AD.on=v?1:0;AD.tg=null;AD.yT=0;AD.bad={};AD.vis={};try{sessionStorage.setItem(ADK,AD.on?'1':'0')}catch{}const H=G.H;if(H&&!v&&(!H.cmd||H.cmd.au)&&!H.joy){H.cmd=null;H.path=null}if(G.on)say(why||(v?'자동 사냥을 켰습니다':'자동 사냥을 껐습니다'));sfx('ui');adUI()}
const adKey=()=>{if(!isAdm())return 0;adSet(!AD.on);return 1};
function adUI(){let e=AD.el;if(!isAdm()){if(e){AD.mode.remove();AD.lt.remove();e.remove();AD.el=null}AD.on=0;return}if(!e){e=AD.el=document.createElement('button');e.id='adm';e.title='자동 사냥 (P)';e.addEventListener('click',()=>{e.blur();adSet(!AD.on)});const b=AD.mode=document.createElement('button');b.id='admMode';
 b.onclick=()=>{b.blur();AD.story=!AD.story;LS.set('mdo.admode',AD.story?'story':'farm');
 if(AD.on){adSet(0);adSet(1)}else adUI()};
 const l=AD.lt=document.createElement('button');l.id='admLoot';l.textContent='줍기 설정';l.onclick=()=>{l.blur();if(G.on&&G.c)togglePanel('loot')};
 $('mm').append(e,b,l)}
 AD.mode.textContent=AD.story?'스토리 · 길목':'파밍 · 보스와 보물';AD.mode.title='사냥 모드 변경';const t=AD.on?'자동 · '+(AD.st||'살피는 중'):'자동 사냥';if(e.textContent!==t)e.textContent=t;e.classList.toggle('on',!!AD.on);e.setAttribute('aria-pressed',AD.on?'true':'false')}
/* 주인공에서 걸어갈 수 있는 거리 지도 */
function adMap(){const m=G.m,H=G.H,f=m.ok(H.x,H.z,0)?H:m.free(H.x,H.z,3);if(AD.D&&AD.D.length!==m.w*m.h)AD.D=null;AD.D=m.bfs(f.x,f.z,1e9,AD.D||undefined)}
const adD=(x,z)=>{const m=G.m,D=AD.D;let b=-1;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=(x|0)+i,Z=(z|0)+j;if(X<0||Z<0||X>=m.w||Z>=m.h)continue;const d=D[Z*m.w+X];if(d>=0&&(b<0||d<b))b=d}return b};
/* 멀면 길찾기 한도를 넘으므로 길 가운데 100칸 앞까지만 끊어서 감 */
/* 순간이동을 쓸 수 있으면(도술사, 수수께끼) 걷지 않음 */
function adGo(x,z){if(adTravel(x,z))return true;const m=G.m,W=m.w,D=AD.D;let d=adD(x,z);if(d>100){const p=m.free(x,z,3);let c=(p.z|0)*W+(p.x|0);for(let k=0;k<2000&&D[c]>100;k++){let n=c;for(const o of[1,-1,W,-W])if(D[c+o]>=0&&D[c+o]<D[n])n=c+o;if(n===c)break;c=n}x=c%W+.5;z=(c/W|0)+.5}G.H.cmd=null;return goTo(x,z)}
const adBow=()=>G.S.bow&&!G.S.repl&&!ammoHas();
const ammoHas=()=>{const w=bs(G.S.w).ty==='bow'?'arr':'bol',s=sItem();return s&&s.b===w&&s.qt>0||G.c.inv.some(i=>i.b===w)};
/* 이번에 쓸 기술: 때리는 것은 돌려 가며, 걸어 두는 것은 사이를 두고. 없으면 기본 공격 */
const ADG={buff:25,curse:7,cry:8,wall:9,summon:12,trap:2.5,corpse:3,shift:9},ADN={nova:3,aoe:3.5,static:4,cone:3.2,hammer:2.2,whirl:5,leap:8};
/* 화면에 보이는 칸만. 손가락 조작판은 5~8번 칸을 숨기므로 거기 남은 기술은 등록하지 않은 것으로 봄 */
function adSlots(){
 const c=G.c,n=TUI?4:8;
 return [...new Set([...Object.keys(c.hot).filter(k=>+k<n).map(k=>c.hot[k]),c.R,c.L])].filter(i=>Number.isInteger(i)&&i>=0&&hsk(i)&&skl(i)>0&&!hsk(i).ps)
}
/* 전하 깎기: 남은 생명이 절반 가까이 될 때까지만. 난이도 바닥(0, 1/3, 1/2)에 닿은 적과 번개가 안 통하는 적은 세지 않음.
   번개 고리를 함께 쓰면, 남은 생명이 고리 한 번 피해의 여섯 배를 넘는 적(정예, 우두머리)이 둘레에 있을 때만. 그보다 약한 적은 고리로 바로 잡는 편이 빠름 */
function adRing(){const i=adSlots().find(q=>hsk(q).k==='nova');if(i===undefined)return 0;const a=sRange(hsk(i),skl(i));return(a[0]+a[1])/2}
function adStat(i){const H=G.H,r=rOf(hsk(i),skl(i)),g=adRing(),f=Math.max(.45,[0,.33,.5][G.c.diff]+.06);let n=0;for(const u of G.act_)if(!u.dead&&!u.und&&dst(u,H)<r&&resOf(u,3)<70&&u.hp>u.mhp*f){if(g){if(u.hp>g*(1-Math.max(0,resOf(u,3))/100)*6)return true}else n+=u.rk>=2||u.boss||u.su?3:1}return n>=3}
/* 전하 깎기와 번개 고리를 단추에 둔 도술사: 무리 한가운데로 순간이동. 생명이 넉넉할 때만 */
function adDive(t,d,L){const H=G.H,m=G.m,i=adTele();if(i<0||d<3.5||d>12||G.town||AD.teleT>G.t||(AD.dvT||0)>G.t||H.hp<G.S.mhp*.7||!L.some(q=>hsk(q).k==='static')||!L.some(q=>hsk(q).k==='nova')||!skOk(i,1)||H.mp-mpOf(hsk(i),skl(i))<G.S.mmp*.3)return 0;
 const g=G.act_.filter(u=>!u.dead&&!u.und&&dst(u,t)<5);if(g.length<4)return 0;let x=0,z=0;for(const u of g)x+=u.x/g.length,z+=u.z/g.length;const p=m.ok(x,z,.4)?{x,z}:m.free(x,z,2);if(!p||!m.ok(p.x,p.z,.4)||m.dist(p)<0||doSk(i,p.x,p.z,null)!==1)return 0;H.cmd=H.path=H.adP=null;AD.teleT=G.t+.5;AD.dvT=G.t+3;AD.tT=.05;AD.st='한가운데로';return 1}
/* 번개 도술사(전하 깎기와 번개 고리를 배움): 몰고 → 한가운데로 순간이동 → 남은 생명이 바닥에 닿을 때까지 전하 깎기 되풀이 → 번개 고리 되풀이로 마무리.
   돌려주는 값은 adPick 과 같고, null 이면 이 싸움에 맞지 않으니(번개가 안 통함, 기력 없음) 하던 대로 */
function adStorm(t,d,L){const H=G.H,S=G.S,m=G.m,/* 단추에서 빠져 있어도 배운 기술이면 씀(오른쪽 단추를 얼음 구슬로 바꾸면 얼음 구슬만 쓰던 것) */own=f=>{let i=L.find(f);if(i===undefined){i=HERO[6].sk.findIndex((s,k)=>f(k)&&skl(k)>0&&(G.c.kit||s.k==='static'||G.c.sk[k]>9));if(i<0)i=undefined}return i},st=own(q=>hsk(q).k==='static'),nv=own(q=>hsk(q).k==='nova'&&hsk(q).e==='ltn'),tp=adTele();if(st===undefined||nv===undefined||resOf(t,3)>=85)return null;
 const live=u=>!u.dead&&!u.und,hp=H.hp/S.mhp,can=tp>=0&&AD.teleT<=G.t&&skOk(tp,1)&&H.mp-mpOf(hsk(tp),skl(tp))>S.mmp*.08,land=(x,z)=>{const p=m.ok(x,z,.4)?{x,z}:m.free(x,z,2);if(!p||!m.ok(p.x,p.z,.4)||m.dist(p)<0||doSk(tp,p.x,p.z,null)!==1)return 0;H.cmd=H.path=H.adP=null;AD.teleT=G.t+.3;AD.tT=.05;return 1};
 /* 몰기: 아직 모르는 무리가 가까이 있으면 그 앞에 나타났다가 데려옴. 한 싸움에 세 번까지. 장터는 제 몰이(hdAuto)가 따로 있음 */
 if((AD.puT||0)<G.t-9)AD.puN=0;if(can&&!hdIn(m)&&!AD.story&&!AD.fm&&hp>.7&&(AD.puN||0)<3&&(AD.puG||0)<G.t){let b=null,bn=2;for(const u of G.act_){if(!live(u)||u.wake||u.boss||u.pu)continue;const e=dst(u,H);if(e<5||e>17||dst(u,t)<6)continue;let n=0;for(const v of G.act_)if(live(v)&&!v.wake&&dst(v,u)<5)n++;if(n>bn){bn=n;b=u}}
  if(b){for(const v of G.act_)if(dst(v,b)<5)v.pu=1;const e=dst(b,H),k=Math.max(0,(e-3.2)/e);if(land(H.x+(b.x-H.x)*k,H.z+(b.z-H.z)*k)){for(const v of G.act_)if(live(v)&&dst(v,b)<5)v.wake=1;AD.puN=(AD.puN||0)+1;AD.puT=G.t;AD.puG=G.t+.55;AD.st='모는 중';return -8}}}
 /* 가장 빽빽한 자리 */let cx=t.x,cz=t.z,cn=1;{const A=G.act_.filter(u=>live(u)&&(u.wake||u===t)&&dst(u,H)<13);let b=t,bv=0;for(const u of A){let n=0;for(const v of A)if(dst(u,v)<4)n++;if(u===t)n+=t.boss?9:1;if(n>bv){bv=n;b=u}}let x=0,z=0,n=0;for(const v of A)if(dst(v,b)<4)x+=v.x,z+=v.z,n++;if(n){cx=x/n;cz=z/n;cn=n}}
 const dc=Math.hypot(cx-H.x,cz-H.z);if(can&&dc>3.4&&hp>.45&&(AD.dvT||0)<G.t&&land(cx,cz)){AD.dvT=G.t+1.1;AD.st='한가운데로';return -8}
 const R=Math.min(8.2,(hsk(nv).r||9)-.6);if(d>R||!m.los(H.x,H.z,t.x,t.z,0))return -9;
 const r=rOf(hsk(st),skl(st)),f=[0,.33,.5][G.c.diff]*1.06+.02;
 /* 떼(셋 이상)나 정예·우두머리는 먼저 바닥까지 깎음. 몇 안 남은 졸개는 번개 고리로 바로 */if(skOk(st,1)){const R2=Math.min(r,10);let n=0;for(const u of G.act_)if(live(u)&&dst(u,H)<R2&&resOf(u,3)<85&&u.hp>u.mhp*f)n+=u.boss||u.rk>=2?3:1;if(n>2){AD.st='전하 깎기';return st}}
 if(skOk(nv,1)){AD.st='번개 고리';return nv}return null}
/* 이 적에게 이 기술이 얼마나 통하는지: [실제로 들어갈 피해, 그 비율 0~1]. i<0 은 그냥 때리기. 무기로 치는 기술은 무기 피해까지 함께 봄 */
function adNet(i,t){const s=i<0?null:hsk(i),l=i<0?1:skl(i);if(s&&s.k==='static')return[1,Math.max(0,1-resOf(t,3)/100)];let D;try{D=!s||s.wd||isAtk(s.k)||s.arrow||s.jav||s.k==='aim'?wpnD(s,l,t):s.d?sdmg(s,l):null}catch(e){}if(!D)return[1,1];let a=0,b=0;EK.forEach((e,k)=>{const v=D[e]||0;a+=v;b+=v*Math.max(0,1-Math.max(0,resOf(t,k))/100)});return a>0?[b,b/a]:[1,1]}
const adFr=(i,t)=>t.res&&Math.max(...t.res)>=80?adNet(i,t)[1]:1;
/* 단추에 놓은 공격이 모두 안 통하는 적인지(고를 때 뒤로 미룸) */
function adNo(t){if(!t.res||Math.max(...t.res)<95)return 0;const L=adSlots().filter(i=>{const s=hsk(i);return !ADG[s.k]&&!/^(aura|buff|tele|cry)$/.test(s.k)});return L.length>0&&L.every(i=>adFr(i,t)<=.05)}
/* 단추에 놓은 공격이 모두 안 통할 때: 배워 둔 다른 기술 가운데 가장 잘 통하는 것. 멀면 -9, 없으면 -1 */
function adAlt(t,d,see){const L=adSlots();let b=-1,bv=0;HERO[G.c.cls].sk.forEach((s,i)=>{if(!s||L.includes(i)||s.ps||!(skl(i)>0)||ADG[s.k]||/^(aura|buff|tele|cry|static|rush)$/.test(s.k)||!skOk(i,1)||AD.save&&G.H.mp-mpOf(s,skl(i))<AD.save)return;if(!s.d&&!s.wd&&!isAtk(s.k))return;const[v,f]=adNet(i,t);if(f>.2&&v>bv){bv=v;b=i}});
 if(b<0)return -1;const s=hsk(b),me=/^(melee|charge|finish)$/.test(s.k)||s.k==='strafe'&&s.melee;return !me&&(!see||d>(ADN[s.k]||9))?-9:b}
function adPick(t,d){const c=G.c,L=adSlots();if(c.cls===6){const q=adStorm(t,d,L);if(q!==null)return q;if(adDive(t,d,L))return -8}const see=G.m.los(G.H.x,G.H.z,t.x,t.z,0),A=[];let need=0,imm=0;
 for(const i of L){const s=hsk(i);if(!s||s.ps||s.tk/* 염력은 상자 여는 데만(adOpen) */||s.k==='tele'||!skOk(i,1))continue;
  /* 버프와 기운은 adBuff 가 맡음. 곧 다시 걸 버프의 기력(AD.save)은 남겨 둠 */
  if(s.k==='aura'||s.k==='buff'||AD.save&&G.H.mp-mpOf(s,skl(i))<AD.save)continue;
  if(s.k==='summon'&&s.grp&&G.pets.some(p=>!p.dead&&p.grp===s.grp&&p.sk!==i&&L.includes(p.sk)))continue;
  if(s.max&&/^(summon|corpse)$/.test(s.k)&&G.pets.filter(p=>!p.dead&&p.sk===i).length>=cntOf(s.max,skl(i)))continue;
  if(s.k==='cry'&&d>rOf(s,skl(i))){need=1;continue}
  const g=ADG[s.k]||(s.k==='aim'&&s.cr?8:0);
  if(g){if((AD.cd[i]||0)>G.t)continue;if(s.k==='shift'&&(G.form||L.some(q=>hsk(q).form&&hsk(q).k!=='shift')&&!L.some(q=>hsk(q).k!=='shift'&&[s.form,'any'].includes(hsk(q).form))))continue;if(s.k==='corpse'&&!corpseAt(t.x,t.z,s))continue;if(!see||d>9)continue;return i}
  if(s.k!=='cry'&&adFr(i,t)<=.05){imm++;continue}
  const me=/^(melee|charge|finish|rush)$/.test(s.k)||s.k==='strafe'&&s.melee,r=me?99:ADN[s.k]||9;if(!me&&(!see||d>r)){need=1;continue}if(s.k==='rush'&&d<3)continue;A.push(i)}
 /* 단추의 공격이 모두 안 통함: 배운 다른 기술, 그것도 없으면 그냥 때리기, 그마저 안 통하면 다른 적으로 */
 if(imm&&!A.length&&!need){const q=adAlt(t,d,see);if(q!==-1)return q;if(!adSkip(t)||!([4,6].includes(c.cls)&&!G.S.bow)&&adFr(-1,t)>.1)return -1;t.aX=G.t+30;AD.tg=null;G.H.cmd=G.H.path=null;return -8}
 if(A.length){
  const ranged=A.filter(i=>!(/^(melee|charge|finish)$/.test(hsk(i).k)&&!hsk(i).tele));
  let pool=d>3&&ranged.length?ranged:A;
  if(c.cls===1){
   const charge=A.filter(i=>hsk(i).k==='charge'),finish=A.filter(i=>hsk(i).k==='finish');
   if(charge.length&&finish.length)pool=Math.max(0,...Object.values(G.ch.n))>=3?finish:charge
  }
  if(c.cls===2||c.cls===5){
   const close=A.filter(i=>d>3?/^(rush|leap)$/.test(hsk(i).k):hsk(i).k==='melee');
   if(close.length&&d>3)pool=close
  }
  if(c.cls===6){const q=A.find(i=>hsk(i).k==='static');if(q!==undefined){if(adStat(q))return q;const o=pool.filter(i=>i!==q);if(o.length)pool=o}}
  if(c.cls===6||c.cls===0){
   const group=G.act_.filter(u=>!u.dead&&dst(u,t)<3).length>1;
   const focus=pool.filter(i=>{const s=hsk(i);return group===!!(s.aoe||s.pierce||s.multi||/^(nova|chain|meteor|rain|cone|field)$/.test(s.k))});
   if(focus.length)pool=focus
  }
  return pool[AD.ro++%pool.length]
 }
 if(need)return -9;
 if([4,6].includes(c.cls)&&!G.S.bow&&d>reach(t)&&L.some(i=>hsk(i)?.d)){
  G.H.path=null;AD.st='기력 회복';return -8
 }
 return -1}
/* 무엇을 주울지는 줍기 설정(g_lot.js)이 정함 */const adWant=d=>AD.full>G.t&&!d.i.gold&&bs(d.i).ty!=='pot'?0:ltWant(d);
function adTick(dt){if(!AD.on||!isAdm())return;const H=G.H,S=G.S,c=G.c,m=G.m;if(!H||!m)return;if(AD.H!==H||AD.m!==m){/* 인물을 바꾸면 시계(G.t)가 처음부터이므로 앞 인물이 적어 둔 막힌 길은 버림(안 그러면 갈 곳이 없다며 멈춤) */if(AD.H!==H){AD.bad={};AD.wS=null}AD.H=H;AD.m=m;AD.tg=AD.dr=AD.ex=null;AD.teleT=AD.evNext=AD.evUntil=0;AD.rs=0;AD.tT=AD.pT=AD.mT=AD.yT=AD.full=0;AD.cd={};AD.gT=G.t}
 if(H.dead){AD.st='쓰러짐';if(c.hc)return adSet(0,'한목숨 인물이라 자동 사냥을 끕니다');if(G.dieT>3&&!G.busy)revive();return}
 /* 사람이 직접 하면 양보 */if(INP.l||INP.r||INP.hk>=0||INP.tb||INP.kj||INP.joy||H.joy||H.cmd&&!H.cmd.au||!$('pick').hidden){AD.yT=G.t+1.2;AD.st='직접 조작';AD.gT=G.t;return}if(AD.yT>G.t)return;
 /* 차림이 둘인 인물은 켤 때 한 번만 사냥 차림으로. 그 뒤에 사람이 바꾸면 그대로 둠 */if(AD.wsC!==c.id){if(!c.eq2||c.ws)AD.wsC=c.id;else if(!H.act&&!UI.held){swapW();AD.wsC=c.id;return}}
 if(!G.town&&AD.pT<G.t&&(H.hp<S.mhp*.55||H.mp<S.mmp*.2)){const k=potPick();AD.pT=G.t+(k>=0?1.6:.6);if(k>=0)useBelt(k)}
 if((AD.mT||0)<G.t){AD.mT=G.t+1;adPots()}
 if(!G.town&&adRoll(H))return;
 if((AD.tT-=dt)>0||H.act||H.stT>0)return;
 if(!G.town&&adEvade(H)){AD.tT=.08;return}
 if(adBuff(H)){AD.tT=.06;return}
 if(!AD.story&&!AD.rb){const R=adPlan();if(R)R.here=m.A.id===R.to}
 if(!G.town&&!AD.story&&adOpen(1))return;
 const blk=!G.town&&AD.fm&&!AD.story&&adBlock(H);
 /* 1. 적 */let t=AD.tg;if(t&&(t.dead||!G.mobs.includes(t)))t=AD.tg=null;
 AD.tT=t?.06:.2;if(!G.town&&(!t||(AD.wT||0)<G.t)){adMap();AD.wT=G.t+1;let b=null,bd=1e9;for(const u of G.mobs){if(u.dead||(u.aX||0)>G.t)continue;let d=adD(u.x,u.z);if(d<0)continue;
 if(AD.story){
  const required=u.boss===1||u.su&&/^boss[35]$/.test(m.A.kind);
  if(!required&&(dst(u,H)>3.5||d>5))continue
 }else if(AD.fm&&!adPrize(u)&&(!blk||dst(u,H)>3.5||d>5))continue;
 if(u===t)d-=4;if(d<bd&&adNo(u))d+=7;if(d<bd){bd=d;b=u}}if(b!==t){if(H.cmd?.au)H.cmd=null;t=AD.tg=b;AD.gT=G.t;AD.gd=1e9;AD.gh=b?b.hp:0}}
 /* 다쳤고 둘레가 조용하면 잠깐 쉬어 채움(쉬면 4초 뒤부터 빨리 참) */if(!G.town){const q=H.hp/S.mhp;if(q<.35)AD.rs=1;else if(q>.75)AD.rs=0;if(AD.rs&&!H.po&&!G.act_.some(u=>!u.dead&&dst(u,H)<9&&(u.wake||dst(u,H)<5))){AD.st='쉬는 중';H.cmd=null;H.path=null;AD.gT=G.t;return}}
 /* 2. 떨어진 것: 코앞에 적이 없을 때만 */if(!t||dst(t,H)>5){let b=null,bd=AD.story?5:12;for(const d of G.drops){if(!adWant(d))continue;const l=Math.hypot(d.x-H.x,d.z-H.z);if(!AD.story&&l>4&&(d.i.gold||bs(d.i).ty==='pot'))continue;/* 파밍: 엽전과 물약은 발밑 것만 */if(l<bd&&(l<2||m.los(H.x,H.z,d.x,d.z,.3))){bd=l;b=d}}
  if(b){AD.st='줍는 중';if(AD.dr!==b){AD.dr=b;AD.dT=G.t+5}if(AD.dT<G.t){b.aX=G.t+60;return}if(bd<1.15){H.path=null;if(!adTake(b)){AD.full=G.t+30;b.aX=G.t+30}}else if(!H.path||H.adP!==b){H.adP=b;H.cmd=null;if(!adTravel(b.x,b.z)&&!goTo(b.x,b.z))b.aX=G.t+60}return}}
 if(t){const d=dst(t,H);/* 6초 동안 가까워지지도 다치지도 않으면 잠시 제쳐 둠 */if(d<AD.gd-.5||t.hp<AD.gh){AD.gd=Math.min(AD.gd,d);AD.gh=t.hp;AD.gT=G.t}if(G.t-AD.gT>6){t.aX=G.t+20;AD.tg=null;H.cmd=null;H.path=null;return}
  /* 맞기는 해도 도로 아무는 적: 열흘 쳐도 안 쓰러지므로, 열 초에 생명 7% 도 못 깎으면 지나감(다시 만날 때마다 더 오래) */if(d<10&&adSkip(t)){if(AD.wS!==t){AD.wS=t;AD.wB=G.t;AD.wH=t.hp}else if(G.t-AD.wB>10){const ok=AD.wH-t.hp>t.mhp*.07;AD.wB=G.t;AD.wH=t.hp;if(!ok){t.aXn=(t.aXn||0)+1;t.aX=G.t+30*t.aXn;AD.tg=null;H.cmd=null;H.path=null;return}}}
  const walk=()=>{if(H.cmd||!H.path||H.adP!==t||(H.adT||0)<G.t){H.adP=t;H.adT=G.t+.5;if(d>5&&adTravel(t.x,t.z))return;if(!AD.D)adMap();if(!adGo(t.x,t.z)){t.aX=G.t+20;AD.tg=null}}};
  if(t.und||d>10){AD.st=d>10?'찾아가는 중':'싸우는 중';return walk()}AD.st='싸우는 중';if(H.cmd)return;const i=adPick(t,d);if(i===-8)return;if(i===-9)return walk();
  if(i===-1){if(adBow())return adSet(0,'화살이 떨어져 자동 사냥을 끕니다');if(S.bow&&!m.los(H.x,H.z,t.x,t.z,0))return walk()}H.cmd={k:'sk',i,tg:t,x:t.x,z:t.z,au:1};return}
 /* 3. 다 잡았으면 다음 지역. 창을 보는 동안에는 옮기지 않음 */if(UI.open.size){AD.st='창을 닫으면 다음 지역으로';H.path=null;return}
 if(AD.story)return adStory();
 if(adFarm())return;
 /* 파밍이라도 이 지역 길목을 먼저 깨우고 넘어감 */{const o=m.A.wp&&!c.wp[c.diff][m.A.id]&&m.objs.find(o=>o.k==='wp');if(o)return adVisit(o)}
 if(G.town&&adTownTrip())return;
 AD.st=G.town?'들판으로 가는 중':'다음 지역으로';if(!AD.D||AD.D.length!==m.w*m.h||(AD.wT||0)<G.t){adMap();AD.wT=G.t+1}
 let e=null,bs_=1e9;for(const o of m.objs){if(o.k!=='exit'||!AREA[o.to])continue;const l=adD(o.x,o.z);if(l<0&&!m.los(H.x,H.z,o.x,o.z,0)&&Math.hypot(o.x-H.x,o.z-H.z)>3)continue;const v=(AD.vis[o.to]||0)*2+(o.bk?1:0)+(AREA[o.to].kind==='town'?3:0)+((AD.bad[m.A.id+o.to]||0)>G.t?100:0)+l*.001;if(v<bs_){bs_=v;e=o}}
 if(!e||bs_>=100){AD.st='갈 곳이 없음';AD.tT=1;for(const u of G.mobs)u.aX=0;return}
 const d=Math.hypot(e.x-H.x,e.z-H.z);if(AD.ex!==e){AD.ex=e;AD.eT=G.t+60}if(d<1.6){H.path=null;H.cmd=null;AD.vis[e.to]=(AD.vis[e.to]||0)+1;useObj(e);/* 막힌 문이면 한동안 다른 길 */if(!G.busy)AD.bad[m.A.id+e.to]=G.t+90;return}
 if(AD.eT<G.t){AD.bad[m.A.id+e.to]=G.t+90;AD.ex=null;return}if(adTravel(e.x,e.z))return;if(!H.path||H.adP!==e){H.adP=e;if(!adGo(e.x,e.z)){AD.bad[m.A.id+e.to]=G.t+30}}}
/* 지나쳐도 되는 적인지: 우두머리와 이야기에 꼭 필요한 적은 끝까지 */
const adSkip=u=>!u.boss&&!(AD.story&&u.su);
/* ── 물약: 허리띠와 가방을 한데 셈 ── */
function adPotN(id){const c=G.c;return [...c.belt,...c.inv].reduce((a,i)=>a+(i&&i.b===id?qn(i):0),0)}
/* 같은 물약을 n개 뺌. 가방 것부터 빼고 허리띠는 빈칸 없이 아래로 당김 */
function adPotOut(id,n){
 const c=G.c;
 for(let k=c.inv.length-1;k>=0&&n>0;k--)while(c.inv[k]&&c.inv[k].b===id&&n>0){n--;one1(c.inv,c.inv[k])}
 for(let k=c.belt.length-1;k>=0&&n>0;k--)if(c.belt[k]&&c.belt[k].b===id){c.belt[k]=null;n--}
 for(let k=0;k<4;k++){const L=[0,1,2,3].map(r=>c.belt[r*4+k]).filter(Boolean);for(let r=0;r<4;r++)c.belt[r*4+k]=L[r]||null}
}
/* 넣을 자리를 찾음. 줄 맨 아래가 다른 물약이어도 방금 빈 칸이 있으면 씀 */
function adPotIn(i){
 const c=G.c;
 if(putInv(i))return 1;
 for(let k=0;k<beltN();k++)if(!c.belt[k]){c.belt[k]=i;return 1}
 dropAt(G.H.x,G.H.z,i)
}
/* 허리띠 채우기. 손에 물건을 들었거나 물건을 고르는 중이면 건드리지 않음. 합치기는 조화의 함에서만(사용자 결정) */
function adPots(){
 const c=G.c;if(UI.held||UI.mode)return;let n=0;

 /* 허리띠가 비면 가방의 좋은 물약부터 채움 */
 const L=c.inv.filter(i=>/^(hp|mp|rj)$/.test(bs(i).pt)).sort((a,b)=>bs(b).v-bs(a).v),has=p=>c.belt.some(i=>i&&bs(i).pt===p);
 for(let q=0;q<beltN()&&L.length;q++){
  if(c.belt[q])continue;
  const u=q>3&&c.belt[q-4];if(q>3&&!u)continue;
  const i=u?L.find(i=>bs(i).pt===bs(u).pt):L.find(i=>!has(bs(i).pt))||L[0];
  if(!i)continue;
  const x=one1(c.inv,i);if(x===i)L.splice(L.indexOf(i),1);c.belt[q]=x;n=1
 }
 if(n){ui('inv');ui('belt')}
}
const adTake=d=>ltTake(d);
/* ── 버프: 마을에서 나서기 전과 싸우기 전에 모두 걸고, 끊기기 전에 다시 검. 둘레가 조용하면 기력이 찰 때까지 기다림 ──
   배운 버프는 칸에 없어도 씀. 피해를 주는 버프(불비·태풍·뇌우·불발자국·칼날)는 공격이므로 칸에 넣은 것만, 적이 있을 때만.
   기력 회복보다 빨리 닳는 짧은 버프는 칸에 넣었을 때만, 기력이 남을 때 씀. 함께 걸 수 없는 것끼리는 칸에 넣은 것, 지금 걸린 것, 윗단계 차례로 하나만 고름 */
function adBuff(H){
 const c=G.c,S=G.S,L=adSlots();AD.save=0;
 {const A=HERO[c.cls].sk.filter(s=>s.k==='aura'&&skl(s.i)>0),R=A.filter(s=>L.includes(s.i));
  if(A.length&&!(R.length?R:A).some(s=>s.i===c.aura)){const s=R[0]||A.filter(s=>!s.pulse).pop();if(s){G.aura=c.aura=s.i;auraCalc();ui('sk')}}}
 if(G.form)return false;
 const foe=!G.town&&(G.act_||[]).some(u=>!u.dead&&!u.und&&dst(u,H)<12),no=new Set(),/* 기력 회복으로 이어 갈 수 있는지 */keep=s=>mpOf(s,skl(s.i))/lv(s.t,skl(s.i))<=S.mreg*.6,v=s=>(keep(s)?2000:0)+(L.includes(s.i)?1000:0)+(G.buffs[s.id]?.ic===s.i?500:0)+s.i;
 for(const s of HERO[c.cls].sk.filter(s=>s.k==='buff'&&skl(s.i)>0&&(L.includes(s.i)||!s.d&&keep(s))).sort((a,b)=>v(b)-v(a))){
  if(no.has(s.id)||no.has(s.ex))continue;no.add(s.id);
  if(s.d&&!foe)continue;
  const b=G.buffs[s.id],need=mpOf(s,skl(s.i)),mp=H.mp;H.mp=1e9;const ok=skOk(s.i,1);H.mp=mp;if(!ok)continue;
  if(keep(s)&&(!b||!b.pool0&&b.t<5+need/(S.mreg*.6)))AD.save=Math.min(S.mmp*.5,AD.save+need);
  if(b&&(b.pool0?b.pool>b.pool0*.35:b.t>Math.min(5,(b.t0||0)*.2)))continue;
  if(mp<need){
   if(!keep(s)||need>S.mmp)continue;
   if(!G.town&&AD.pT<G.t&&!(H.pot||[]).some(q=>q.k==='mp')){const k=[0,1,2,3].find(k=>c.belt[k]&&bs(c.belt[k]).pt==='mp');if(k!==undefined){AD.pT=G.t+1.6;useBelt(k)}}
   if(!foe){H.cmd=H.path=H.adP=null;AD.gT=G.t;AD.st='버프 준비';return true}
   continue
  }
  if(doSk(s.i,H.x+Math.sin(H.ry),H.z+Math.cos(H.ry),null)===1){H.adP=null;AD.st='버프 · '+s.nm;return true}
 }
 return false
}

/* 막 진행에 필요한 재료와 길목을 지도 순서로 방문 */
function adRoute(){
 const A=G.m.A,c=G.c,a=A.act,list=ACT[a].list,goals=new Map();
 const key=[null,'qRod','qWill'][a];
 if(key&&!qS(a,1)&&![...c.inv,...c.cube].some(i=>i.b===key)){
  const q=QUEST[a][1],parts=[];
  for(const [id,b] of [[q.at,q.it],...q.more]){
   if(b==='cube'){if(!hasIt(b))goals.set(id,b);continue}
   const i=[...c.inv,...c.cube].find(i=>i.b===b);
   if(i)parts.push(i);else goals.set(id,b)
  }
  if(!goals.size){
   const out=cubeDo(parts,c.lv),bag=c.inv.filter(i=>!parts.includes(i));
   if(!out||!put(bag,out[0],10,0)){adSet(0,'임무 물건을 합칠 가방 자리가 필요합니다');return}
   c.inv=bag;c.cube=c.cube.filter(i=>!parts.includes(i));ui('inv');ui('cube');save()
  }
 }
 const goal=list.find(id=>goals.has(id)||AREA[id].wp&&!c.wp[c.diff][id])||list[list.length-1];
 if(G.town&&goal!==A.id){
  const to=adTownDestination(goal);
  if(to)return {k:'travel',to}
 }
 if(goal===A.id){
  if(goals.has(goal))return G.m.objs.find(o=>o.k==='qobj'&&!o.used&&o.it===goals.get(goal));
  if(A.wp&&!c.wp[c.diff][goal])return G.m.objs.find(o=>o.k==='wp');
  if(missionDone())return G.m.objs.find(o=>o.k==='portal'&&o.to===ACT[a+1]?.list[0]);
  return
 }
 let id=goal;
 while(AREA[id].back&&AREA[id].back!==A.id)id=AREA[id].back;
 const to=AREA[id].back===A.id?id:A.back;
 return G.m.objs.find(o=>o.k==='exit'&&o.to===to)
}
function missionDone(){const a=G.m.A.act;return QUEST[a].some((q,i)=>/^(act|end)$/.test(q.rw)&&qS(a,i))}
/* 현재 막에서 확보한 길목만 사용. 임무 재료가 있는 갈림길은 건너뛰지 않음 */
function adTownDestination(goal){
 const {c,m}=G,wp=c.wp[c.diff];
 if(goal){
  for(let id=goal;id&&id!==m.A.id;id=AREA[id].back)
   if(AREA[id].act===m.A.act&&AREA[id].wp&&wp[id])return id
  return
 }
 let best,score=Infinity;
 for(const id of ACT[m.A.act].list){
  const a=AREA[id],map=G.maps[id];
  if(!wp[id]||!a.wp||a.kind==='town'||map&&!map.mobs.some(u=>!u.dead&&!u.noxp))continue;
  const v=Math.abs(aLv(a,c.diff)-c.lv);
  if(v<score){score=v;best=id}
 }
 return best
}
function adTownTrip(to=adTownDestination()){
 const H=G.H,stone=G.m.objs.find(o=>o.k==='wp');
 if(!to||!stone||!G.c.wp[G.c.diff][to])return false;
 AD.st='길목 · '+AREA[to].n;
 if(dst(H,stone)<1.55){
  H.path=H.cmd=null;
  if(!G.busy)enter(to,{wp:1})
 }else if(!adTravel(stone.x,stone.z)&&(!H.path||H.adP!==stone)){
  H.adP=stone;adMap();return !!adGo(stone.x,stone.z)
 }
 return true
}
function adStory(){
 const A=G.m.A;
 if(A.secret)return adSet(0,'일반 지역에서 진행해 주세요');
 if(missionDone()&&!ACT[A.act+1])return adSet(0,'마지막 막을 완료했습니다');
 const o=adRoute();if(!AD.on)return;
 if(o?.k==='travel')return adTownTrip(o.to);
 if(!o||o.lock&&!G.m.bossDead){AD.st='보스 대기';H.path=null;return}
 adVisit(o)
}
/* 길목·임무 재료·출구로 걸어가서 씀 */
function adVisit(o){
 const H=G.H;
 AD.st=o.k==='wp'?'길목 확보':o.k==='qobj'?'임무 재료':AREA[o.to].n;
 if(dst(o,H)<1.55){
  H.cmd=H.path=null;useObj(o);
  if(o.k==='wp')closePanels();
  if(o.k==='qobj'&&!o.used)adSet(0,'임무 물건을 넣을 가방 자리가 필요합니다');
  return
 }
 if(adTravel(o.x,o.z))return;
 if(!H.path||H.adP!==o){H.adP=o;adMap();if(!adGo(o.x,o.z))AD.st='길 찾는 중'}
}
/* 공격이 먼저(사용자 결정). 생명이 45% 아래일 때만 물러나고 구름 */
const adLow=(H,k=.45)=>H.hp<G.S.mhp*k;
/* 가까운 적 모두와 거리를 벌릴 수 있는 열린 방향 선택 */
function adEvade(H){
 if(!adLow(H))return false;
 if(G.form||!(G.S.bow||[3,4,6].includes(G.c.cls)))return false;
 const skills=adSlots().map(hsk);
 if(!G.S.bow&&!skills.some(s=>/^(tele|proj|field|chain|meteor|line|orb|cbolt|summon|corpse|curse)$/.test(s.k)))return false;
 if(H.path&&AD.evUntil>G.t)return true;
 if(AD.evNext>G.t)return false;
 const near=G.act_.filter(u=>!u.dead&&!u.und&&dst(u,H)<7);
 const gap=p=>Math.min(...near.map(u=>dst(u,p)));
 const d=gap(H);if(d>3.2&&!(H.hurtT>0&&near.length))return false;
 let best=null,score=Math.min(d+.4,4);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,p={x:H.x+3*Math.sin(a),z:H.z+3*Math.cos(a)};
  if(!G.m.ok(p.x,p.z,.35)||!G.m.los(H.x,H.z,p.x,p.z,.35))continue;
  const v=gap(p);if(v>score){score=v;best=p}
 }
 if(adTele()>=0&&AD.teleT<=G.t){
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,p={x:H.x+6*Math.sin(a),z:H.z+6*Math.cos(a)};
   if(gap(p)>4&&G.m.los(H.x,H.z,p.x,p.z,.4)&&adTeleport(p,true)){AD.evNext=G.t+1;return true}
  }
 }
 if(best&&adTeleport(best,true)){AD.evNext=G.t+1;return true}
 if(!best||!goTo(best.x,best.z))return false;
 H.cmd=H.adP=null;AD.evUntil=G.t+.65;AD.evNext=G.t+2.4;AD.st='거리 확보';return true
}
function adTeleport(p,escape){
 const H=G.H,c=G.c,m=G.m;
 if(AD.teleT>G.t)return false;
 const i=adTele();
 if(i<0||!skOk(i,1)||(!escape&&!G.town&&H.mp-mpOf(hsk(i),skl(i))<G.S.mmp*.05))return false;
 if(!m.ok(p.x,p.z,.4)||!G.town&&(m.dist(p)<0||G.act_.some(u=>!u.dead&&dst(u,p)<(AD.fm?1.3:2.8))))return false;
 if(doSk(i,p.x,p.z,null)!==1)return false;
 H.cmd=H.path=H.adP=null;AD.teleT=G.t+(escape?1.2:.12);AD.tT=.05;AD.st='순간이동';return true
}
/* 배워 두었으면 단추 칸에 없어도 씀 */
const adTele=()=>{if(G.c.cls===6){const i=HERO[6].sk.findIndex((s,i)=>s.k==='tele'&&skl(i)>0);if(i>=0)return i}return skl(ITL)>0?ITL:-1};
/* 먼 길은 순간이동으로: 목적지에서 거꾸로 잰 남은 길이가 가장 짧아지는 자리를 골라 벽도 넘어감 */
function adTravel(x,z){
 const H=G.H,m=G.m,W=m.w;
 if(G.town&&Math.hypot(x-H.x,z-H.z)<6||Math.hypot(x-H.x,z-H.z)<4.5)return false;
 const i=adTele();if(i<0)return false;/* 방금 옮겨 숨을 고르는 짧은 사이에는 걷지 말고 기다림 */if(AD.teleT>G.t&&AD.teleT-G.t<1)return true;if(!skOk(i,1))return false;
 let F=AD.F;if(!F||F.m!==m||F.x!==(x|0)||F.z!==(z|0)){const p=m.ok(x,z,0)?{x,z}:m.free(x,z,3);F=AD.F={m,x:x|0,z:z|0,D:m.bfs(p.x,p.z)}}
 const at=(a,b)=>{const v=F.D[(b|0)*W+(a|0)];return v<0?1e6:v},now=at(H.x,H.z);let best=null,bv=now-5;
 for(const r of[12.8,10.5,8,5.5])for(let k=0;k<24;k++){
  const a=k*Math.PI/12,p={x:H.x+r*Math.sin(a),z:H.z+r*Math.cos(a)};
  if(p.x<1||p.z<1||p.x>=W-1||p.z>=m.h-1||!m.ok(p.x,p.z,.4))continue;
  const v=at(p.x,p.z);if(v>=bv||!G.town&&G.act_.some(u=>!u.dead&&dst(u,p)<(AD.fm?1.3:2.8)))continue;
  bv=v;best=p
 }
 return !!best&&adTeleport(best,false)
}
/* ── 파밍: 우두머리 하나를 골라 길목에서 곧장 가서 잡고, 가까운 상자만 챙긴 뒤 방을 새로 만듦. 잡몹과 정예는 지나침(사용자 결정). 떼를 모는 것은 도깨비 장터에서만 ── */
const adPrize=u=>u.boss===1||u.su&&!AD.fm.sc&&(AD.fm.here&&!AREA[AD.fm.to].boss||/^boss[35]$/.test(G.m.A.kind)&&!G.m.bossDead);/* 지키는 우두머리들을 잡아야 나타나는 곳(흑염왕 등)에서는 그들도 */
/* 길이 막혔나: 적과 맞닿은 채 1.2초 동안 거의 못 움직였으면 3초 동안 코앞의 적만 침 */
function adBlock(H){const b=AD.bk||(AD.bk={x:0,z:0,t:0,u:0});if(b.t>G.t+5||b.u>G.t+5)b.t=b.u=0;if(Math.hypot(H.x-b.x,H.z-b.z)>.8||b.m!==G.m){b.x=H.x;b.z=H.z;b.m=G.m;b.t=G.t}else if(G.t-b.t>1.2&&G.act_.some(u=>!u.dead&&!u.und&&dst(u,H)<2.6)){b.u=G.t+3;b.t=G.t}return b.u>G.t}
/* 그 지역까지 걸어 들어갈 길: [가진 길목, ..., 그 지역]. 너무 멀면 없음 */
function adPath(id){const wp=G.c.wp[G.c.diff],P=[id];for(let k=0;k<5;k++){const a=AREA[P[0]];if(a.kind==='town'||a.wp&&wp[a.id])return P;if(!a.back)return;P.unshift(a.back)}}
function adGoals(){
 const c=G.c,ok=id=>{const a=AREA[id];return a.act<=c.mx[c.diff]&&!a.secret&&aLv(a,c.diff)<=c.lv+6&&!((AD.bad['g'+id]||0)>G.t)&&adPath(id)};
 const L=ORDER.filter(id=>(AREA[id].boss&&id!=='e10')&&ok(id));
 return L.length?L:ORDER.filter(id=>AREA[id].u.length&&AREA[id].kind!=='boss3'&&ok(id))
}
/* 이번 방에서 잡을 우두머리. 들어갈 수 있는 곳을 차례로 돌아감 */
function adPlan(){
 const c=G.c;let R=AD.fm;if(R&&R.ses===G.ses&&R.c===c.id&&R.df===c.diff)return R;
 if((AD.np||0)>G.t)return null;const L=adGoals();if(!L.length){AD.np=G.t+10;return AD.fm=null}
 const to=L.find(id=>ORDER.indexOf(id)>ORDER.indexOf(AD.last))||L[0];AD.last=to;return AD.fm={ses:G.ses,c:c.id,df:c.diff,to,t0:G.t}
}
function adFarm(){
 const c=G.c,m=G.m,H=G.H,A=m.A;
 if(AD.rb)return true;
 const R=adPlan();if(!R)return false;
 R.here=A.id===R.to;const B=AREA[R.to],nm=B.boss?BOSS_[B.boss].n:B.u[0][0];
 const give=()=>{AD.bad['g'+R.to]=G.t+900;adRoom()};
 if(G.t-R.t0>420){give();return true}
 /* 상자 */
 if(!G.town){if(!AD.D||AD.D.length!==m.w*m.h||(AD.wT||0)<G.t){adMap();AD.wT=G.t+1}
  const key=c.cls===1||c.inv.some(i=>i.b==='key');let o=null,bd=R.here?45:10;
  for(const q of m.objs){if(q.k!=='chest'||q.used||q.lk&&!key||(q.aX||0)>G.t)continue;const d=adD(q.x,q.z);if(d>=0&&d<bd){bd=d;o=q}}
  if(o){AD.st='상자로 가는 중';if(R.o!==o){R.o=o;R.oT=G.t+15}if(R.oT<G.t){o.aX=G.t+600;return true}adWalk(o,()=>{useObj(o);R.gT=G.t+1.2});return true}}
 if((R.gT||0)>G.t){AD.st='살피는 중';return true}
 /* 우두머리를 잡았으면 떨어진 것을 마저 줍고 새 방 */
 if(R.here){
  const left=G.mobs.some(u=>!u.dead&&(u.boss===1||u.su)),done=B.boss?m.bossDead:!left;
  if(done){if(!R.end){R.end=G.t+2.4;return true}if(R.end<G.t)adRoom();else AD.st='살피는 중';return true}
  AD.st=nm+' 찾는 중';const p=m.boss||G.mobs.find(u=>!u.dead&&(u.boss===1||u.su));if(p)adWalk(p,()=>{});return true
 }
 const P=adPath(R.to);if(!P){give();return true}
 const k=P.indexOf(A.id);
 if(k<0){if(!G.town){adRoom();return true}if(!adTownTrip(P[0]))give();else AD.st=nm+' 잡으러 가는 중';return true}
 const e=m.objs.find(o=>o.k==='exit'&&o.to===P[k+1]);
 if(!e){give();return true}
 if(dst(e,H)<1.6&&(R.eN=(R.eN||0)+1)>12){give();return true}
 adVisit(e);AD.st=nm+' 잡으러 가는 중';return true
}
/* 파밍: 지나는 길의 상자와 항아리를 열어 감. 손 닿는 것은 싸우면서도 바로, 염력이 있으면 멀리서, 없으면 둘레가 조용할 때 다가가서 */
function adOpen(go){const H=G.H,m=G.m,c=G.c;if((AD.oW||0)>G.t||H.act||H.stT>0)return false;AD.oW=G.t+.12;
 const key=c.cls===1||c.inv.some(i=>i.b==='key'),L=m.objs.filter(o=>(o.k==='chest'||o.k==='jar')&&!o.used&&(!o.lk||key)&&!((o.aX||0)>G.t)&&dst(o,H)<22).sort((a,b)=>dst(a,H)-dst(b,H));if(!L.length)return false;
 if(dst(L[0],H)<2.4&&m.los(H.x,H.z,L[0].x,L[0].z,0)){useObj(L[0]);return false}
 const foe=G.act_.some(u=>!u.dead&&!u.und&&u.wake&&dst(u,H)<8),i=HERO[c.cls].sk.findIndex((s,i)=>s.tk&&skl(i)>0);
 if(i>=0&&H.hp>G.S.mhp*.5&&(!foe||(AD.oK||0)<G.t)&&skOk(i,1)){const o=L.find(o=>dst(o,H)<(AD.fm&&o.k==='jar'?7:11.5)&&m.los(H.x,H.z,o.x,o.z,0)&&(o.tkN||0)<2);if(o){o.tkN=(o.tkN||0)+1;H.cmd=H.path=null;if(doSk(i,o.x,o.z,null)===1){AD.oK=G.t+1.5;AD.st='염력으로 여는 중';AD.tT=.05;return true}}}
 if(!go||foe)return false;if(!AD.D||AD.D.length!==m.w*m.h||(AD.oM||0)<G.t){adMap();AD.oM=G.t+1}
 const o=L.find(o=>{const d=adD(o.x,o.z);return d>=0&&d<(AD.fm?o.k==='chest'?10:0:o.k==='chest'?24:14)});if(!o)return false;if(AD.oo!==o){AD.oo=o;AD.oT=G.t+8}if(AD.oT<G.t){o.aX=G.t+600;return false}
 AD.st=o.k==='chest'?'상자로 가는 중':'항아리로 가는 중';adWalk(o,()=>{useObj(o);o.aX=G.t+600});return true}
/* 가까이 가서 f 를 함 */
function adWalk(o,f){const H=G.H;if(dst(o,H)<1.55){H.cmd=H.path=null;return f()}if(adTravel(o.x,o.z))return;if(!H.path||H.adP!==o){H.adP=o;adMap();if(!adGo(o.x,o.z))o.aX=G.t+600}}
/* 저장하고 나갔다가 같은 난이도로 다시 들어가 우두머리와 상자를 새로 놓음 */
async function adRoom(){
 if(AD.rb||G.busy||!G.c)return;AD.rb=1;const c=G.c;
 try{AD.rooms=(AD.rooms||0)+1;AD.fm=null;leave();await start(ROST.find(q=>q.id===c.id)||c);if(G.c&&AD.on)say('새 방 · '+AD.rooms+'번째',2)}catch(e){console.error('새 방',e);adSet(0,'새 방을 만들지 못해 자동 사냥을 멈췄습니다')}finally{AD.rb=0}
}
/* 피격 직전에는 직업에 관계없이 기본 구르기 사용 */
function adRoll(H){
 if(H.dgT>G.t||H.stT>0||H.iv>0||H.act&&(H.act.un||H.act.dg||H.act.lp||H.act.k<H.act.f.length))return false;
 /* 위험할 때만: 생명이 적거나, 우두머리의 큰 공격이 막 닿으려 할 때 */
 const low=adLow(H),mid=adLow(H,.75);if(!mid)return false;
 const shot=low&&G.mis.find(m=>{
  if(m.dead||m.side!==1)return false;
  const x=H.x-m.x,z=H.z-m.z,t=(x*m.vx+z*m.vz)/(m.vx*m.vx+m.vz*m.vz);
  return t>0&&t<.34&&Math.hypot(x-m.vx*t,z-m.vz*t)<H.r+m.r+.2
 });
 const near=G.act_.filter(u=>!u.dead&&!u.und&&dst(u,H)<7);
 const hit=near.some(u=>(low||u.boss)&&u.act&&!u.act.d&&u.act.T*u.act.at-u.act.t<.3&&dst(u,H)<(u.boss?5:2.7));
 if(!shot&&!hit&&!(low&&near.filter(u=>dst(u,H)<2.4).length>2))return false;
 let best=null,score=-Infinity;
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a),p={x:H.x+DG.d*x,z:H.z+DG.d*z};
  if(!G.m.ok(p.x,p.z,.35)||!G.m.los(H.x,H.z,p.x,p.z,.35))continue;
  const value=Math.min(6,...near.map(u=>dst(p,u)))+(shot?3*Math.abs(x*shot.vz-z*shot.vx)/shot.sp:0);
  if(value>score){score=value;best={x,z}}
 }
 if(!best||!dodge(best))return false;
 AD.evNext=G.t+DG.T;AD.st='회피';return true
}

/* ── 직업별 최고 인물 ── 관리자 계정의 계정 창 단추(data-ac=kit)로만 만듦. 이름은 직업 이름, 레벨 99, 장비와 부적은 모두 가장 높은 값.
   차림 둘: eq 는 1번(대결), e2 는 2번(사냥). e2 에 없는 자리는 둘이 같은 것을 입음. h·h2 는 차림마다의 기술 단추(R, hot, 호국승은 aura)
   물건: 유일한 것 이름, [룬말 이름, 밑감], {희귀한 것}. sk 앞의 셋은 20, 넷째는 남은 만큼, 나머지 기술은 모두 1 (모든 기술 레벨 덕에 다 쓸 수 있음) */
const KSW='sword4_2',KSH='shield3_2',KAR='armor6_2',KV=6;
/* 희귀한 것: 접두 셋, 접미 셋까지. 값은 저마다 나올 수 있는 가장 큰 값 */
const KMF={glove:{b:'glove2_2',n:'까마귀 손길',a:[['mf',35],['ls',8],['defPct',200],['mf',25],['ias',40],['str',30]]},
 amu:{b:'amu',n:'까마귀 눈동자',a:[['mf',35],['resAll',25],['mp',90],['mf',25],['fcr',20],['vit',20]]},
 amw:{b:'amu',n:'범 눈동자',a:[['mf',35],['resAll',25],['ls',8],['mf',25],['dex',30],['vit',20]]},
 ring:{b:'ring',n:'까마귀 고리',a:[['mf',35],['resAll',25],['mp',90],['mf',25],['fcr',20],['ene',30]]},
 riw:{b:'ring',n:'범 고리',a:[['mf',35],['resAll',25],['ls',8],['mf',25],['str',30],['dex',30]]}};
const KIT=[
 {eq:{helm:'단군의 관',armor:['바른 마음',KAR],w1:['얼음성','bow3_2'],s1:'arr',w2:['천둥','bow3_2'],s2:'arr',belt:'삼신 허리띠',r1:'까마귀 반지',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amw,r1:KMF.riw,r2:KMF.riw},tab:0,sk:[4,7,3,18],h:{R:7,hot:[9,3,13,18,16]},h2:{R:3,hot:[4,18,30]}},
 {eq:{helm:'단군의 관',armor:['바른 마음',KAR],w1:'흑야',s1:'흑야',w2:['군령기',KSW],s2:['꿈결',KSH],belt:'삼신 허리띠',r1:'옥새',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amu,r1:KMF.ring,r2:KMF.ring},tab:2,sk:[26,28,21,23],h:{R:26,hot:[8,17,12,19,15,18]},h2:{R:21,hot:[28,26,12,19,15,30]}},
 {eq:{helm:'산군',armor:['바른 마음',KAR],w1:['마지막 소원','mace4_2'],w2:['군령기',KSW],s2:['군령기',KSW],belt:'삼신 허리띠',r1:'까마귀 반지',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amw,r1:KMF.riw,r2:KMF.riw},tab:2,sk:[28,10,26,6],h:{R:28,hot:[26,5,21,6,3,9]},h2:{R:28,hot:[4,6,3,9,30]}},
 {eq:{helm:'웅녀',armor:['수수께끼',KAR],w1:['별똥별',KSW],s1:['넋',KSH],w2:['군령기',KSW],s2:['넋',KSH],belt:'삼신 허리띠',r1:'옥새',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amu,r1:KMF.ring,r2:KMF.ring},tab:0,sk:[1,6,7,9],h:{R:1,hot:[7,6,4,22,9,30]},h2:{R:1,hot:[6,9,4,22,30]}},
 {eq:{helm:'단군의 관',armor:['수수께끼',KAR],w1:'염라의 붓',s1:['넋',KSH],w2:['군령기',KSW],s2:['넋',KSH],belt:'삼신 허리띠',r1:'옥새',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amu,r1:KMF.ring,r2:KMF.ring},tab:1,sk:[16,19,10,13],h:{R:19,hot:[16,9,11,21,17,30]},h2:{R:16,hot:[19,13,9,11,30]}},
 {eq:{helm:'단군의 관',armor:['수수께끼',KAR],w1:'관음보살의 손',s1:'일월오봉',w2:['군령기',KSW],s2:'일월오봉',belt:'삼신 허리띠',r1:'옥새',r2:'첫날밤'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amu,r1:KMF.ring,r2:KMF.ring},tab:2,sk:[16,5,29,23],h:{R:23,hot:[21,29,24,28,18,30],aura:18},h2:{R:29,hot:[16,28,30],aura:16}},
 {eq:{helm:'해모수의 관',armor:['사슬 끊기',KAR],w1:'하늘못',s1:['넋',KSH],w2:['군령기',KSW],s2:['넋',KSH],belt:'삼신 허리띠',r1:'옥새',r2:'옥새'},e2:{helm:['상사병','helm4_2'],armor:['수수께끼',KAR],glove:KMF.glove,amu:KMF.amu,r1:KMF.ring,r2:KMF.ring},tab:0,sk:[8,13,19,9],/* 마우스 왼쪽 얼음 구슬, 오른쪽 순간이동(사용자 결정) */h:{L:8,R:16,hot:[14,5,12,7,18,2]},/* 앞의 네 칸이 휴대전화에서 보이는 칸: 전하 깎기, 번개 고리, 염력, 서릿발 갑옷 */h2:{L:8,R:16,hot:[11,13,12,7,18]}}],
/* 직업마다의 용병: [갈래, 맞을 때의 기술, 이름, 1번에 쓸 기술, 2번에 쓸 기술], 1번 벌, 2번 벌 */
 KMR=[
 {m:[1,0,'억쇠',[2],[0]],eq:{helm:'단군의 관',w:['무한','pole2_2'],armor:'바위산'},e2:{w:['끝없는 길','pole2_2'],armor:['반역',KAR]}},
 {m:[1,2,'칠성',[2],[2]],eq:{helm:'단군의 관',w:['무한','pole2_2'],armor:'바위산'},e2:{armor:['반역',KAR]}},
 {m:[1,0,'만석',[1],[0]],eq:{helm:'단군의 관',w:['무한','pole2_2'],armor:'바위산'},e2:{w:['끝없는 길','pole2_2'],armor:['반역',KAR]}},
 {m:[1,0,'대길',[2],[0]],eq:{helm:'단군의 관',w:['무한','pole2_2'],armor:'바위산'},e2:{w:['끝없는 길','pole2_2'],armor:['반역',KAR]}},
 {m:[3,0,'범수',[0],[0,1]],eq:{helm:'단군의 관',w:['죽음','sword7_2'],armor:'바위산'},e2:{w:['마지막 소원','sword7_2'],armor:['반역',KAR]}},
 {m:[1,1,'무쇠',[1],[2]],eq:{helm:'단군의 관',w:['깨달음','pole2_2'],armor:'바위산'},e2:{w:['무한','pole2_2'],armor:['반역',KAR]}},
 {m:[1,2,'길동',[2],[2]],eq:{helm:'단군의 관',w:['깨달음','pole2_2'],armor:'바위산'},e2:{w:['무한','pole2_2'],armor:['반역',KAR]}}];
/* 능력마다 나올 수 있는 가장 높은 값으로 */
/* 고칠 수 없는 신령한 밑감(1.5배)에 부서지지 않음(룬 운을 조화의 함에서 더한 것)까지 */
const KSO=[[3,7,18],[26,28,23],[28,27,10],[7,5,9],[16,19,10],[26,14,6],[8,6,9]];/* 둘째 판까지 20을 찍던 기술 */
const kitMax=i=>{const B=bs(i);delete i.eth;if(B.df)i.df=B.df[1];if(i.du){i.eth=1;const d=Math.max(1,B.du>>1);i.du=[d,d];if(!itA(i).some(a=>a[0]==='ind'))i.a.push(['ind',1])}i.id=1;return i};
/* 갈아 끼울 수 있게 가방에 넣어 두는 직업별 룬말 */const KAX='axe4_2',KMC='mace4_2',KHL='helm4_2',KRW=[
 [['신앙','bow3_2'],['천둥','bow3_2'],['사슬 끊기',KAR],['수수께끼',KAR],['용비늘',KAR],['깊은 산',KHL]],
 [['한밤','claw1_2'],['마지막 소원',KMC],['수수께끼',KAR],['사슬 끊기',KAR],['용비늘',KAR],['불사조',KSH],['깊은 산',KHL]],
 [['슬픔',KSW],['죽음',KAX],['끝없는 길',KAX],['왕의 손','axe2_2'],['수수께끼',KAR],['용비늘',KAR],['깊은 산',KHL]],
 [['폭풍','staff2_2'],['왕의 손',KMC],['무한','pole2_2'],['사슬 끊기',KAR],['용비늘',KAR],['불사조',KSH],['깊은 산',KHL]],
 [['꽃상여','wand1_2'],['무한','pole2_2'],['사슬 끊기',KAR],['고요',KAR],['불사조',KSH],['깊은 산',KHL]],
 [['왕의 손','scep1_2'],['마지막 소원',KMC],['깨달음','pole2_2'],['사슬 끊기',KAR],['용비늘',KAR],['불사조',KSH],['깊은 산',KHL]],
 [['폭풍','orb1_2'],['깨달음','staff2_2'],['무한','pole2_2'],['수수께끼',KAR],['불사조',KSH],['깊은 산',KHL]]];
/* 같은 룬말이 가방에 없을 때만 더함 */const kitOn=c=>[...Object.values(c.eq),...Object.values(c.eq2||{})],kitBag=c=>{for(const r of KRW[c.cls]){const i=kitRw(r);if(![...c.inv,...kitOn(c)].some(q=>q&&q.rw===i.rw&&q.b===i.b&&q.eth))put(c.inv,i,10,0)}};
/* 1번·2번 칸을 비롯해 이미 차고 있는 것과 이름이 같은 장비가 가방에 또 있으면 보관함으로(장비를 새것으로 갈 때마다 예전 것이 쌓였음). 지우지 않음 */
const kitNm=i=>!i||!['w','a','j'].includes(bs(i).cat)?'':i.rw!==undefined?'r'+i.rw:i.q>=5?'u'+(i.uk===undefined?i.nm:i.uk):i.nm?'n'+i.nm:'';
function kitDup(c){const E=new Set(kitOn(c).map(kitNm).filter(Boolean));let n=0;stUp(c);for(const i of c.inv.filter(i=>{const k=kitNm(i);return k&&E.has(k)})){const x=i.x,y=i.y;c.inv.splice(c.inv.indexOf(i),1);let k=c.stash.length-1;while(k>=0&&!put(c.stash[k],i,10,STH))k--;if(k<0){i.x=x;i.y=y;c.inv.push(i);break}n++}if(n){c.t=Date.now();delete c._z}return n}
function kitUni(n){const k=UNI.findIndex(u=>u.n===n),i=mkUni(k,99);i.a=UNI[k].a.map(a=>a[0]==='clsSk'?['clsSk',a[2],a[3]]:/^(fire|cold|ltn|pois)D$/.test(a[0])||a.length<3?a[1]===undefined?[a[0],1]:a.slice():[a[0],a[2]]);return kitMax(i)}
function kitRw([n,b]){const k=RW.findIndex(r=>r[0]===n),r=RW[k],i=mkIt(b,2,99,{so:r[2].length,a:[]});i.a=[[BASE[b].df?'defPct':'dmgPct',15]];i.in=r[2].map(x=>mkIt('r'+x));i.rw=k;return kitMax(i)}
function kitGlove(h,tab){const i=mkIt('glove2_2',4,99);i.a=[['tabSk',3,tab,h.id],['ls',8],['defPct',200],['ias',40],['str',30],['cb',12]];i.nm='천둥 손길';i.rq=56;return kitMax(i)}
const kitRare=o=>{const i=mkIt(o.b,4,99);i.a=o.a.map(a=>a.slice());i.nm=o.n;i.rq=56;return kitMax(i)},kitOne=v=>v==='arr'?mkIt('arr',1,1,{qt:350}):Array.isArray(v)?kitRw(v):v.b?kitRare(v):kitUni(v),kitHot=(c,h)=>({...Object.fromEntries(h.hot.map((s,i)=>[i,s]))});
/* 차림마다의 기술 단추를 처음 모습으로(지금 켜진 쪽이 c.hot, 다른 쪽이 c.hot2) */
function kitSk(c){const K=KIT[c.cls],[a,b]=c.ws?[K.h2,K.h]:[K.h,K.h2];const l=h=>h.L===undefined?-1:h.L;c.tp=0;c.L=l(a);c.L2=l(b);c.R=a.R;c.R2=b.R;c.hot=kitHot(c,a);c.hot2=kitHot(c,b);if(K.h.aura!==undefined){c.aura=a.aura;c.aura2=b.aura}else c.aura2=c.aura}
/* 점수: 모두 1, 그다음 sk 차례로 20 까지, 남으면 단추에 둔 기술에 */
function kitPts(c){const K=KIT[c.cls];let n=sfSum(c.sk)+(+c.sp||0)-30;if(n<0)return 0;c.sk=c.sk.map(()=>1);for(const i of[...K.sk,...K.h2.hot,...K.h.hot]){if(i===ITL)continue;const v=Math.min(20-c.sk[i],n);c.sk[i]+=v;n-=v}c.sp=n;return 1}
function kitMerc(c){const q=KMR[c.cls],[k,v,n,a,b]=q.m,m={k,v,n,lv:99,xp:0,eq:{},eq2:{},ws:0,on:[a,b],dead:0};for(const s in q.eq)m.eq[s]=kitOne(q.eq[s]);for(const s in q.e2)m.eq2[s]=kitOne(q.e2[s]);return c.merc=m}
function kitChar(cls){const h=HERO[cls],K=KIT[cls],c=newChar(cls,h.n,0),one=kitOne;
 c.kit=KV;c.lv=99;c.xp=NEEDXP[99];c.kills=1300;c.play=600;/* 레벨 99 기록이 갖춰야 하는 가장 적은 값(g_safe.js, server/core.js) */
 c.eq={amu:kitUni('마패'),boots:kitUni('축지'),glove:kitGlove(h,K.tab)};for(const k in K.eq)c.eq[k]=one(K.eq[k]);c.eq2={};for(const k in K.e2)c.eq2[k]=one(K.e2[k]);
 const t=[Math.max(135,c.st[0]),Math.max(cls?100:145,c.st[1])];let p=490-(t[0]-c.st[0])-(t[1]-c.st[1]);c.st=[t[0],t[1],c.st[2]+p,c.st[3]];c.pt=0;
 c.sk=c.sk.map(()=>1);c.sp=69;kitSk(c);kitMerc(c);
 c.diff=2;c.done=2;c.mx=[4,4,4];for(let d=0;d<3;d++)for(const id in AREA)if(AREA[id].wp)c.wp[d][id]=1;
 c.inv=[];for(let y=0;y<BAGH;y++)for(let x=0;x<10;x++){const i=kitChm(kitUni('삼재 부적'));i.x=x;i.y=y;c.inv.push(i)}
 for(const i of[mkIt('cube'),mkIt('tpt',1,1,{qt:100}),mkIt('idt',1,1,{qt:100})])put(c.inv,i,10,0);
 kitBag(c);
 c.belt=[];for(let k=4*BELTROW(bs(c.eq.belt));k--;)c.belt[k]=mkIt('rj1');c.t=Date.now();kitQ(fixChar(c));kitPts(c);c.st[2]+=c.pt;c.pt=0;return c}
/* 세 난이도의 임무를 모두 마친 것으로: 길을 막는 문이 열리고 보상(생명, 저항, 기술·능력 점수)도 받음. 이미 한 임무는 건드리지 않음 */
function kitQ(c){for(let d=0;d<3;d++)QUEST.forEach((Q,a)=>Q.forEach((q,i)=>{const k=a+'.'+i;if(c.q[d][k])return;c.q[d][k]=2;if(q.rw==='sk'||q.rw==='book')c.sp++;else if(q.rw==='sk2')c.sp+=2;else if(q.rw==='stat')c.pt+=5;else if(q.rw==='life')c.qb.hp+=20;else if(q.rw==='res')c.qb.res+=10}));return c}
/* 예전 판으로 만든 최고 인물의 착용 장비를 지금 가장 좋은 것으로 바꿈. 차고 있던 것은 가방으로 가고, 레벨·기술·가방은 그대로. 자리가 없으면 그 칸은 그대로 둠 */
/* 최고 인물이 지닌 삼재 부적은 경험치 대신 좋은 물건 찾을 확률(사용자 결정. 레벨 99 에서는 경험치가 쓸모없음). 놀이 안에서 얻는 삼재 부적은 그대로 */
const kitChO=i=>i.a.some(a=>a[0]==='xp')||!i.a.some(a=>a[0]==='mf'),kitChm=i=>{i.a=i.a.filter(a=>a[0]!=='xp'&&a[0]!=='mf');i.a.push(['mf',10]);return i};
function kitChms(c){let n=0;for(const L of[c.inv,...(c.stash||[])])for(const i of L||[])if(i&&i.b==='ch1'&&i.q===6&&kitChO(i)){kitChm(i);n++}if(n){c.t=Date.now();delete c._z}return n}
/* 4·5 → 6: 도술사의 기술 단추를 두 차림 모두 처음 배치로 한 번(사용자 요청. 염력도 넣음). 다른 직업은 그대로. 갖춰 만든 인물이 아니면 전하 깎기와 번개 고리를 배운 도술사만, 배운 기술만 놓음 */
function kitS5(c){if(c.cls!==6||c.kit>=6||c.ks6||c.kit&&c.kit<4||!c.kit&&!(c.sk[11]>0&&c.sk[13]>0))return 0;
 if(c.kit)kitSk(c);else{const K=KIT[6],f=h=>({L:c.sk[h.L]>0?h.L:-1,R:c.sk[h.R]>0?h.R:13,hot:kitHot(c,{hot:h.hot.filter(i=>c.sk[i]>0)})}),[a,b]=(c.ws?[K.h2,K.h]:[K.h,K.h2]).map(f);c.L=a.L;c.L2=b.L;c.R=a.R;c.R2=b.R;c.hot=a.hot;c.hot2=b.hot;c.ks6=1}
 if(c.kit)c.kit=6;c.t=Date.now();delete c._z;return 1}
function kitUp(c){if(!c.kit)return kitS5(c);const q=kitChms(c);if(c.kit===4||c.kit===5){const r=kitS5(c);c.kit=KV;return kitDup(c)||q||r?1:0}if(c.kit>=KV)return kitDup(c)||q?1:0;
 /* 3 → 4: 사냥 차림의 갑옷만 수수께끼로(벗은 것은 가방이나 보관함으로), 빈 기술 칸에 순간이동. 사람이 바꿔 둔 나머지는 건드리지 않음 */
 if(c.kit===3){fixChar(c);const f=c.ws;if(f)wsFlip(c);c.eq2=c.eq2||{};const o=c.eq2.armor,w=kitOne(KIT[c.cls].e2.armor),has=i=>i&&i.rw!==undefined&&RW[i.rw][0]==='수수께끼';if(!has(o)&&(!o||put(c.inv,o,10,0)||(c.stash||[]).some(L=>put(L,o,10,STH))))c.eq2.armor=w;
  const T=(h,e)=>{if(!h||c.cls===6||!has(e))return;if(Object.values(h).includes(ITL))return;for(let k=0;k<8;k++)if(h[k]===undefined){h[k]=ITL;return}};c.hot2=c.hot2||{};T(c.hot,c.eq.armor);T(c.hot2,c.eq2.armor);
  if(f)wsFlip(c);kitDup(c);c.kit=4;kitS5(c);c.kit=KV;c.t=Date.now();delete c._z;return 1}
 fixChar(c);/* 1번 차림으로 놓고 바꿈 */if(c.ws)wsFlip(c);const n=kitChar(c.cls),key=i=>i?i.b+'|'+(i.nm||'')+'|'+(i.rw===undefined?'':i.rw)+'|'+(i.un===undefined?'':i.un)+'|'+JSON.stringify(i.a):'';
 /* 두 손 무기로 바뀌면 왼손 것은 가방으로 */if(!n.eq.s1&&c.eq.s1){if(!put(c.inv,c.eq.s1,10,0))return 0;delete c.eq.s1}for(const s in n.eq){const o=c.eq[s];if(key(o)===key(n.eq[s]))continue;if(o&&o.b!=='arr'&&!put(c.inv,o,10,0))continue;c.eq[s]=n.eq[s]}
 c.eq2=c.eq2||{};for(const s in n.eq2){const o=c.eq2[s];if(key(o)===key(n.eq2[s])||o&&!put(c.inv,o,10,0))continue;c.eq2[s]=n.eq2[s]}
 /* 용병: 데리고 있던 용병의 장비를 모두 가방이나 보관함에 넣을 수 있을 때만 새로 맞음 */{const m=c.merc,G_=m?[...Object.values(m.eq),...Object.values(m.eq2||{})].filter(Boolean):[],S=JSON.stringify([c.inv,c.stash]);if(G_.every(i=>put(c.inv,i,10,0)||c.stash.some(L=>put(L,i,10,STH))))kitMerc(c);else[c.inv,c.stash]=JSON.parse(S)}
 /* 기술 점수는 예전 판이 찍어 둔 그대로일 때만 새로 나눔. 기술 단추는 두 차림 모두 새로 */kitQ(c);if(KSO[c.cls].every(i=>c.sk[i]===20))kitPts(c);kitSk(c);kitBag(c);kitDup(c);c.sp=Math.max(0,Math.min(c.sp,sfSp(c.lv)-sfSum(c.sk)));c.pt=Math.max(0,Math.min(c.pt,sfPt(c.lv)-sfSum(c.st)+sfSum(HERO[c.cls].st)));c.kit=KV;c.t=Date.now();delete c._z;return 1}
/* 없는 직업은 더하고(add), 예전 판의 최고 인물은 장비를 바꿈. 손댄 수를 돌려줌 */
function kitAll(add=1){const l=accL();let n=0;for(const c of l)n+=kitUp(c);const nw=add?HERO.map((h,i)=>i).filter(i=>!l.some(c=>c.kit&&c.cls===i)):[];if(!nw.length&&!n)return 0;if(l.length+nw.length>40)return-1;return accKeep([...l,...nw.map(kitChar)])?nw.length+n:-2}