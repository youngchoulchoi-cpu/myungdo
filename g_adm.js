'use strict';
/* ── 관리자 시험 도구: 자동 사냥 ── 관리자 기기(주소 ?admin=1 로 한 번 연 기기)나 관리자 계정(ACC.adm)에만 보임.
   저장소가 공개라 비밀번호는 두지 않음. 혼자 하는 놀이라 켜도 남에게 영향이 없는 시험용 */
const AD={story:true,on:0,st:'',tg:null,tT:0,wT:0,yT:0,pT:0,full:0,D:null,vis:{},bad:{},cd:{},ro:0,el:null,H:null,sT:0},ADK='mdo.adon';
const isAdm=()=>!!(typeof ACC!=='undefined'&&ACC&&ACC.adm||LS.get('mdo.adm',0));
function adInit(){AD.story=LS.get('mdo.admode','story')!=='farm';const q=new URLSearchParams(location.search);if(q.has('admin')){LS.set('mdo.adm',q.get('admin')==='1'?1:0);q.delete('admin');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}
 /* 새 버전으로 바뀌며 다시 열려도 켜 둔 것은 이어짐 */try{AD.on=isAdm()&&sessionStorage.getItem(ADK)==='1'?1:0}catch{}
 /* 이야기 창이 뜨면 놀이가 멈춰 step 이 돌지 않으므로 따로 넘김. 사람이 연 다른 창은 그대로 둠 */setInterval(()=>{adUI();if(!AD.on||!isAdm()||!G.on||!UI.open.has('story')){AD.sT=0;return}if(++AD.sT>3){AD.sT=0;closePanels()}},400);adUI()}
function adSet(v,why){AD.tT=AD.evUntil=AD.evNext=0;AD.dr=AD.ex=null;AD.on=v?1:0;AD.tg=null;AD.yT=0;AD.bad={};AD.vis={};try{sessionStorage.setItem(ADK,AD.on?'1':'0')}catch{}const H=G.H;if(H&&!v&&(!H.cmd||H.cmd.au)&&!H.joy){H.cmd=null;H.path=null}if(G.on)say(why||(v?'자동 사냥을 켰습니다':'자동 사냥을 껐습니다'));sfx('ui');adUI()}
const adKey=()=>{if(!isAdm())return 0;adSet(!AD.on);return 1};
function adUI(){let e=AD.el;if(!isAdm()){if(e){AD.mode.remove();e.remove();AD.el=null}AD.on=0;return}if(!e){e=AD.el=document.createElement('button');e.id='adm';e.title='자동 사냥 (P)';e.addEventListener('click',()=>{e.blur();adSet(!AD.on)});const b=AD.mode=document.createElement('button');b.id='admMode';
 b.onclick=()=>{b.blur();AD.story=!AD.story;LS.set('mdo.admode',AD.story?'story':'farm');
 if(AD.on){adSet(0);adSet(1)}else adUI()};
 $('mm').append(e,b)}
 AD.mode.textContent=AD.story?'스토리 · 길목':'파밍 · 레벨업';AD.mode.title='사냥 모드 변경';const t=AD.on?'자동 · '+(AD.st||'살피는 중'):'자동 사냥';if(e.textContent!==t)e.textContent=t;e.classList.toggle('on',!!AD.on);e.setAttribute('aria-pressed',AD.on?'true':'false')}
/* 주인공에서 걸어갈 수 있는 거리 지도 */
function adMap(){const m=G.m,H=G.H,f=m.ok(H.x,H.z,0)?H:m.free(H.x,H.z,3);if(AD.D&&AD.D.length!==m.w*m.h)AD.D=null;AD.D=m.bfs(f.x,f.z,1e9,AD.D||undefined)}
const adD=(x,z)=>{const m=G.m,D=AD.D;let b=-1;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=(x|0)+i,Z=(z|0)+j;if(X<0||Z<0||X>=m.w||Z>=m.h)continue;const d=D[Z*m.w+X];if(d>=0&&(b<0||d<b))b=d}return b};
/* 멀면 길찾기 한도를 넘으므로 길 가운데 100칸 앞까지만 끊어서 감 */
function adGo(x,z){const m=G.m,W=m.w,D=AD.D;let d=adD(x,z);if(d>100){const p=m.free(x,z,3);let c=(p.z|0)*W+(p.x|0);for(let k=0;k<2000&&D[c]>100;k++){let n=c;for(const o of[1,-1,W,-W])if(D[c+o]>=0&&D[c+o]<D[n])n=c+o;if(n===c)break;c=n}x=c%W+.5;z=(c/W|0)+.5}G.H.cmd=null;return goTo(x,z)}
const adBow=()=>G.S.bow&&!G.S.repl&&!ammoHas();
const ammoHas=()=>{const w=bs(G.S.w).ty==='bow'?'arr':'bol',s=sItem();return s&&s.b===w&&s.qt>0||G.c.inv.some(i=>i.b===w)};
/* 이번에 쓸 기술: 때리는 것은 돌려 가며, 걸어 두는 것은 사이를 두고. 없으면 기본 공격 */
const ADG={buff:25,curse:7,cry:8,wall:9,summon:12,trap:2.5,corpse:3,shift:9},ADN={nova:3,aoe:3.5,static:4,cone:3.2,hammer:2.2,whirl:5,leap:8};
function adSlots(){
 const c=G.c;
 return [...new Set([...Object.values(c.hot),c.R,c.L])].filter(i=>Number.isInteger(i)&&i>=0&&hsk(i)&&skl(i)>0&&!hsk(i).ps)
}
function adPick(t,d){const c=G.c,L=adSlots();const see=G.m.los(G.H.x,G.H.z,t.x,t.z,0),A=[];let need=0;
 for(const i of L){const s=hsk(i);if(!s||s.ps||s.k==='tele'||!skOk(i,1))continue;
  if(s.k==='aura'){
   if(!L.includes(c.aura)){G.aura=c.aura=i;auraCalc();ui('sk')}
   continue
  }
  if(s.k==='buff'&&G.buffs[s.id]?.t>1)continue;
  if(s.k==='summon'&&s.grp&&G.pets.some(p=>!p.dead&&p.grp===s.grp&&p.sk!==i&&L.includes(p.sk)))continue;
  if(s.max&&/^(summon|corpse)$/.test(s.k)&&G.pets.filter(p=>!p.dead&&p.sk===i).length>=cntOf(s.max,skl(i)))continue;
  if(s.k==='cry'&&d>rOf(s,skl(i))){need=1;continue}
  const g=ADG[s.k]||(s.k==='aim'&&s.cr?8:0);
  if(g){if((AD.cd[i]||0)>G.t)continue;if(s.k==='shift'&&(G.form||L.some(q=>hsk(q).form&&hsk(q).k!=='shift')&&!L.some(q=>hsk(q).k!=='shift'&&[s.form,'any'].includes(hsk(q).form))))continue;if(s.k==='corpse'&&!corpseAt(t.x,t.z,s))continue;if(!see||d>9)continue;return i}
  const me=/^(melee|charge|finish|rush)$/.test(s.k)||s.k==='strafe'&&s.melee,r=me?99:ADN[s.k]||9;if(!me&&(!see||d>r)){need=1;continue}if(s.k==='rush'&&d<3)continue;A.push(i)}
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
const adWant=d=>{if(d.gone||d.mine||d.t<.6||(d.aX||0)>G.t)return 0;if(d.i.gold)return 1;const b=bs(d.i);if(b.ty==='pot'&&/^(hp|mp|rj)$/.test(b.pt))return G.c.belt.filter(Boolean).length<beltN();if(AD.full>G.t)return 0;return b.cat==='q'||d.i.q>=4||/^(rune|gem|ammo)$/.test(b.ty)};
function adTick(dt){if(!AD.on||!isAdm())return;const H=G.H,S=G.S,c=G.c,m=G.m;if(!H||!m)return;if(AD.H!==H||AD.m!==m){AD.H=H;AD.m=m;AD.tg=AD.dr=AD.ex=null;AD.teleT=AD.evNext=AD.evUntil=0;AD.rs=0;AD.tT=AD.pT=AD.yT=AD.full=0;AD.cd={};AD.gT=G.t}
 if(H.dead){AD.st='쓰러짐';if(c.hc)return adSet(0,'한목숨 인물이라 자동 사냥을 끕니다');if(G.dieT>3&&!G.busy)revive();return}
 /* 사람이 직접 하면 양보 */if(INP.l||INP.r||INP.hk>=0||INP.tb||INP.kj||INP.joy||H.joy||H.cmd&&!H.cmd.au||!$('pick').hidden){AD.yT=G.t+1.2;AD.st='직접 조작';AD.gT=G.t;return}if(AD.yT>G.t)return;
 if(!G.town&&AD.pT<G.t&&(H.hp<S.mhp*.55||H.mp<S.mmp*.2)){const k=potPick();AD.pT=G.t+(k>=0?1.6:.6);if(k>=0)useBelt(k)}
 if(!G.town&&adRoll(H))return;
 if((AD.tT-=dt)>0||H.act||H.stT>0)return;
 if(!G.town&&adEvade(H)){AD.tT=.08;return}
 /* 1. 적 */let t=AD.tg;if(t&&(t.dead||!G.mobs.includes(t)))t=AD.tg=null;
 AD.tT=t?.06:.2;if(!G.town&&(!t||(AD.wT||0)<G.t)){adMap();AD.wT=G.t+1;let b=null,bd=1e9;for(const u of G.mobs){if(u.dead||(u.aX||0)>G.t)continue;let d=adD(u.x,u.z);if(d<0)continue;
 if(AD.story){
  const required=u.boss===1||u.su&&/^boss[35]$/.test(m.A.kind);
  if(!required&&(dst(u,H)>3.5||d>5))continue
 }
 if(u===t)d-=4;if(d<bd){bd=d;b=u}}if(b!==t){if(H.cmd?.au)H.cmd=null;t=AD.tg=b;AD.gT=G.t;AD.gd=1e9;AD.gh=b?b.hp:0}}
 /* 다쳤고 둘레가 조용하면 잠깐 쉬어 채움(쉬면 4초 뒤부터 빨리 참) */if(!G.town){const q=H.hp/S.mhp;if(q<.55)AD.rs=1;else if(q>.9)AD.rs=0;if(AD.rs&&!H.po&&!G.act_.some(u=>!u.dead&&dst(u,H)<9&&(u.wake||dst(u,H)<5))){AD.st='쉬는 중';H.cmd=null;H.path=null;AD.gT=G.t;return}}
 /* 2. 떨어진 것: 코앞에 적이 없을 때만 */if(!t||dst(t,H)>5){let b=null,bd=AD.story?5:12;for(const d of G.drops){if(!adWant(d))continue;const l=Math.hypot(d.x-H.x,d.z-H.z);if(l<bd&&(l<2||m.los(H.x,H.z,d.x,d.z,.3))){bd=l;b=d}}
  if(b){AD.st='줍는 중';if(AD.dr!==b){AD.dr=b;AD.dT=G.t+5}if(AD.dT<G.t){b.aX=G.t+60;return}if(bd<1.15){H.path=null;if(pickUp(b)){if(!b.i.gold)adMerge(b.i.b)}else{AD.full=G.t+30;b.aX=G.t+30}}else if(!H.path||H.adP!==b){H.adP=b;H.cmd=null;if(!goTo(b.x,b.z))b.aX=G.t+60}return}}
 if(t){const d=dst(t,H);/* 6초 동안 가까워지지도 다치지도 않으면 잠시 제쳐 둠 */if(d<AD.gd-.5||t.hp<AD.gh){AD.gd=Math.min(AD.gd,d);AD.gh=t.hp;AD.gT=G.t}if(G.t-AD.gT>6){t.aX=G.t+20;AD.tg=null;H.cmd=null;H.path=null;return}
  const walk=()=>{if(H.cmd||!H.path||H.adP!==t||(H.adT||0)<G.t){H.adP=t;H.adT=G.t+.5;if(d>14&&adTravel(t.x,t.z))return;if(!AD.D)adMap();if(!adGo(t.x,t.z)){t.aX=G.t+20;AD.tg=null}}};
  if(t.und||d>10){AD.st=d>10?'찾아가는 중':'싸우는 중';return walk()}AD.st='싸우는 중';if(H.cmd)return;const i=adPick(t,d);if(i===-8)return;if(i===-9)return walk();
  if(i===-1){if(adBow())return adSet(0,'화살이 떨어져 자동 사냥을 끕니다');if(S.bow&&!m.los(H.x,H.z,t.x,t.z,0))return walk()}H.cmd={k:'sk',i,tg:t,x:t.x,z:t.z,au:1};return}
 /* 3. 다 잡았으면 다음 지역. 창을 보는 동안에는 옮기지 않음 */if(UI.open.size){AD.st='창을 닫으면 다음 지역으로';H.path=null;return}
 if(AD.story)return adStory();
 if(G.town&&adTownTrip())return;
 AD.st=G.town?'들판으로 가는 중':'다음 지역으로';if(!AD.D||AD.D.length!==m.w*m.h||(AD.wT||0)<G.t){adMap();AD.wT=G.t+1}
 let e=null,bs_=1e9;for(const o of m.objs){if(o.k!=='exit'||!AREA[o.to])continue;const l=adD(o.x,o.z);if(l<0&&!m.los(H.x,H.z,o.x,o.z,0)&&Math.hypot(o.x-H.x,o.z-H.z)>3)continue;const v=(AD.vis[o.to]||0)*2+(o.bk?1:0)+(AREA[o.to].kind==='town'?3:0)+((AD.bad[m.A.id+o.to]||0)>G.t?100:0)+l*.001;if(v<bs_){bs_=v;e=o}}
 if(!e||bs_>=100){AD.st='갈 곳이 없음';AD.tT=1;for(const u of G.mobs)u.aX=0;return}
 const d=Math.hypot(e.x-H.x,e.z-H.z);if(AD.ex!==e){AD.ex=e;AD.eT=G.t+60}if(d<1.6){H.path=null;H.cmd=null;AD.vis[e.to]=(AD.vis[e.to]||0)+1;useObj(e);/* 막힌 문이면 한동안 다른 길 */if(!G.busy)AD.bad[m.A.id+e.to]=G.t+90;return}
 if(AD.eT<G.t){AD.bad[m.A.id+e.to]=G.t+90;AD.ex=null;return}if(adTravel(e.x,e.z))return;if(!H.path||H.adP!==e){H.adP=e;if(!adGo(e.x,e.z)){AD.bad[m.A.id+e.to]=G.t+30}}}
/* 같은 재료 세 개만 사용. 가방의 첫 재료 자리에 결과를 놓고 연쇄 승급 */
function adMerge(id){
 const L=G.c.inv;
 while(true){
  const b=BASE[id];
  if(!b)return;
  const next=b.ty==='gem'&&b.gi<4?'g_'+b.gk+(b.gi+1):b.ty==='rune'&&b.rn<RUNE.length?'r'+(b.rn+1):null;
  if(!next||!BASE[next])return;
  const items=L.filter(i=>i.b===id).slice(0,3);
  if(items.length<3)return;
  const i=mkIt(next);
  i.x=items[0].x;i.y=items[0].y;
  L[L.indexOf(items[0])]=i;
  for(const o of items.slice(1))L.splice(L.indexOf(o),1);
  say('자동 합성 · '+itName(i));ui('inv');adMerge(next)
 }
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
   if(!out||!put(bag,out[0],10,4)){adSet(0,'임무 물건을 합칠 가방 자리가 필요합니다');return}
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
 const H=G.H,A=G.m.A;
 if(A.secret)return adSet(0,'일반 지역에서 진행해 주세요');
 if(missionDone()&&!ACT[A.act+1])return adSet(0,'마지막 막을 완료했습니다');
 const o=adRoute();if(!AD.on)return;
 if(o?.k==='travel')return adTownTrip(o.to);
 if(!o||o.lock&&!G.m.bossDead){AD.st='보스 대기';H.path=null;return}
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
/* 가까운 적 모두와 거리를 벌릴 수 있는 열린 방향 선택 */
function adEvade(H){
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
 if(G.c.cls===6&&AD.teleT<=G.t){
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,p={x:H.x+6*Math.sin(a),z:H.z+6*Math.cos(a)};
   if(gap(p)>4&&G.m.los(H.x,H.z,p.x,p.z,.4)&&adTeleport(p,true)){AD.evNext=G.t+1;return true}
  }
 }
 if(best&&adTeleport(best,true)){AD.evNext=G.t+1;return true}
 if(!best||!goTo(best.x,best.z))return false;
 H.cmd=H.adP=null;AD.evUntil=G.t+.65;AD.evNext=G.t+1.45;AD.st='거리 확보';return true
}
function adTeleport(p,escape){
 const H=G.H,c=G.c,m=G.m;
 if(c.cls!==6||AD.teleT>G.t)return false;
 const i=adSlots().find(i=>hsk(i).k==='tele');
 if(i===undefined||!skOk(i,1)||(!escape&&!G.town&&H.mp-mpOf(hsk(i),skl(i))<G.S.mmp*.35))return false;
 if(!m.ok(p.x,p.z,.4)||!G.town&&(m.dist(p)<0||G.act_.some(u=>!u.dead&&dst(u,p)<2.8)))return false;
 if(doSk(i,p.x,p.z,null)!==1)return false;
 H.cmd=H.path=H.adP=null;AD.teleT=G.t+(G.town?.7:escape?1.5:2);AD.st='순간이동';return true
}
function adTravel(x,z){
 const H=G.H,d=Math.hypot(x-H.x,z-H.z);
 if(d>(G.town?4:8)&&G.c.cls===6){
  const r=Math.min(12,d-1)/d,p={x:H.x+(x-H.x)*r,z:H.z+(z-H.z)*r};
  if((G.town||G.m.los(H.x,H.z,p.x,p.z,.4))&&adTeleport(p,false))return true
 }
 return false
}
/* 피격 직전에는 직업에 관계없이 기본 구르기 사용 */
function adRoll(H){
 if(H.dgT>G.t||H.stT>0||H.iv>0||H.act&&(H.act.un||H.act.dg||H.act.lp||H.act.k<H.act.f.length))return false;
 const shot=G.mis.find(m=>{
  if(m.dead||m.side!==1)return false;
  const x=H.x-m.x,z=H.z-m.z,t=(x*m.vx+z*m.vz)/(m.vx*m.vx+m.vz*m.vz);
  return t>0&&t<.34&&Math.hypot(x-m.vx*t,z-m.vz*t)<H.r+m.r+.2
 });
 const near=G.act_.filter(u=>!u.dead&&!u.und&&dst(u,H)<7);
 const hit=near.some(u=>u.act&&!u.act.d&&u.act.T*u.act.at-u.act.t<.3&&dst(u,H)<(u.boss?5:2.7));
 if(!shot&&!hit&&near.filter(u=>dst(u,H)<2.4).length<3)return false;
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
