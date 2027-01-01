'use strict';
/* 새 버전이 올라오면 게임을 켜 둔 채로 저장하고 바꿈. 하던 자리·요괴·떨어진 물건·부하를 그대로 이어 줌 */
const UPD={me:(document.querySelector('meta[name="ver"]')||{}).content||'',nw:'',on:0,say:0,n:0,gap:18e4,ck:0,K:'mdo.resume',G:'mdo.upd'};
const SS={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));return 1}catch{return 0}},del(k){try{sessionStorage.removeItem(k)}catch{}}};
/* ── 하던 것 적어 두기 ── */
const r3=v=>typeof v==='number'?Math.round(v*1e3)/1e3:v,okV=v=>typeof v==='number'?isFinite(v):typeof v==='string'||typeof v==='boolean';
/* 숫자·글자와 그 목록만 남김. 그림이나 다른 요괴를 가리키는 값은 버림 */
const plain=(o,no=[])=>{const r={};for(const k in o){if(no.includes(k))continue;const v=o[k];if(okV(v))r[k]=r3(v);else if(Array.isArray(v)&&v.every(okV))r[k]=v.map(r3)}return r};
const gHash=g=>{let h=7;for(let i=0;i<g.length;i++)h=(h*31+g[i])|0;return h};
const packSn=a=>{const r=[];let c=0,n=0;for(let i=0;i<a.length;i++){const v=a[i]?1:0;if(v===c)n++;else{r.push(n);c=v;n=1}}r.push(n);return r},openSn=(r,a)=>{let i=0,c=0;for(const n of r){if(c)a.fill(1,i,i+n);i+=n;c^=1}};
const MKIND=k=>MON[k]||BOSS_[k]||PETS[k];
const packDr=L=>(L||[]).filter(d=>!d.gone).map(d=>({x:r3(d.x),z:r3(d.z),i:d.i}));
function packMap(m,cur){const mb=cur?G.mobs:m.mobs,dr=cur?G.drops:m.drops;return{seed:m.seed,gh:gHash(m.g0),bd:m.bossDead?1:0,bu:m.bossUp?1:0,sn:packSn(m.sn),o:m.objs.filter(o=>!o.tp).map(o=>plain(o)),
 b:mb.filter(u=>(cur||!u.dead)&&MKIND(u.k)).map(u=>plain(u,['qx','qz'])),d:packDr(dr)}}
function snapshot(){const c=G.c,H=G.H,maps={},td={};for(const id in G.maps){const m=G.maps[id];if(m.A.kind!=='town'&&m.g0)maps[id]=packMap(m,m===G.m);/* 마을 바닥에 놓은 물건 */else{const L=packDr(m===G.m?G.drops:m.drops);if(L.length)td[id]=L}}
 const s={t:Date.now(),id:c.id,diff:c.diff,area:G.m.id,x:H.x,z:H.z,ry:H.ry,hp:H.hp,mp:H.mp,st:H.st,ses:G.ses,tp:G.tp,pl:G.pl,form:G.form,buffs:G.buffs,aura:G.aura,cam:CAMD.ta,maps,td,
  pets:G.pets.filter(p=>!p.dead&&!p.merc&&MKIND(p.k)).map(p=>({...plain(p,['qx','qz']),aura:p.aura}))};
 if(SS.set(UPD.K,s))return 1;/* 담을 곳이 모자라면 지금 있는 곳만 */s.maps=maps[s.area]?{[s.area]:maps[s.area]}:{};return SS.set(UPD.K,s)}
/* ── 이어 붙이기 ── */
/* makeMap 이 모형을 세우기 직전에 부름: 땅이 같을 때만 물건 상태를 되돌림. 새 버전에서 땅이 달라졌으면 새로 깖 */
function upObjs(m){const s=G.sv&&G.sv[m.id];if(!s)return;if(s.seed!==m.seed||s.gh!==gHash(m.g0)||s.sn.reduce((a,b)=>a+b,0)!==m.sn.length){delete G.sv[m.id];return}m.objs=s.o;openSn(s.sn,m.sn);if(s.bd)m.bossDead=1;if(s.bu)m.bossUp=1}
function upUnit(q){const u=mkMob(q.k,q.x,q.z,q.lv,{rk:q.rk,mods:q.mods,nm:q.nm});Object.assign(u,q);if(u.u>=UQ)UQ=u.u+1;return u}
function upDrops(m,L){m.drops=L.filter(d=>d.i&&(d.i.gold||bs(d.i))).map(d=>({...d,t:9,x0:d.x,z0:d.z,u:UQ++}));for(const d of m.drops)if(!m.ok(d.x,d.z,.2)){let p=m.free(d.x,d.z,6);if(!m.ok(p.x,p.z,.2))p=m.free(m.p0.x+1.5,m.p0.z,6);d.x=d.x0=p.x;d.z=d.z0=p.z}}
function upMobs(m){const s=G.sv[m.id];delete G.sv[m.id];G.mobs=m.mobs=[];for(const q of s.b)if(MKIND(q.k)){const u=upUnit(q);/* 새 버전에서 바위 자리가 된 곳이면 옆으로 */if(!u.dead&&!m.ok(u.x,u.z,.3)&&m.at(u.x,u.z)!==2){const p=m.free(u.x,u.z,6);u.x=p.x;u.z=p.z}m.mobs.push(u)}upDrops(m,s.d);
 /* 마지막 우두머리가 막 나오려던 참이었으면 다시 부름 */if(m.bossUp&&!m.bossDead&&!m.mobs.some(u=>u.boss===1))spawnBoss(m)}
async function upResume(){const s=SS.get(UPD.K);SS.del(UPD.K);if(!s||Date.now()-s.t>6e5)return 0;ROST=sfSync(LS.get('mdo.chars',ROST));const c=ROST.find(q=>q.id===s.id);if(!c||c.dead||!AREA[s.area])return 0;
 try{if(s.pl)G.pl=s.pl;c.diff=s.diff;await start(c,undefined,s);if(!G.m)throw Error('이어하기');const H=G.H;H.ry=s.ry||0;CAMD.a=CAMD.ta=s.cam||0;
  G.buffs=s.buffs||{};if(s.form&&G.buffs.shift){const k=s.form+'F';G.form=s.form;H.fu={k,x:0,z:0,sc:PETS[k].m.sc,an:'idle'};need(k,PETS[k].m);if(H.o)H.o.g.visible=false}else delete G.buffs.shift;
  for(const q of s.pets)if(MKIND(q.k)){const u=upUnit(q),p=G.m.free(q.x,q.z,4);u.x=p.x;u.z=p.z;G.pets.push(u);need(u.k,u.M.m)}
  auraCalc();calc();H.hp=clamp(s.hp,1,G.S.mhp);H.mp=clamp(s.mp,0,G.S.mmp);H.st=clamp(s.st,0,G.S.mst);const b=G.mobs.find(u=>u.boss===1&&!u.dead&&u.wake);if(b)G.boss=b;
  /* 화면이 바뀌는 사이에 맞지 않게 잠깐 지켜 줌 */H.iv=3;camTick(1);ui('all');say('새 버전으로 바뀌었습니다',2.6)}catch(e){console.error('이어하기',e);if(G.c&&G.m)return 1;G.c=null;G.on=0;veil(0);$('hud').hidden=true;return 0}return 1}
/* ── 새 버전 살피기 ── */
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
/* 새 첫 쪽과 묶음 파일이 모두 제대로 올라왔는지 미리 받아 확인. 하나라도 옛것이면 다음에 다시 봄 */
async function upReady(v){const r=await fetch(location.pathname+'?v='+v,{cache:'reload'});if(!r.ok)return 0;const h=await r.text();if(!h.includes(`name="ver" content="${v}"`))return 0;const g=(h.match(/src="(game\.js\?v=\w+)"/)||[])[1],w=(h.match(/name="gsum" content="(\w+)"/)||[])[1];if(!g||!w)return 0;
 for(const cache of['default','reload']){const q=await fetch(g,{cache});if(q.ok&&hex(await crypto.subtle.digest('SHA-256',await q.arrayBuffer())).startsWith(w))return 1}return 0}
async function upCheck(){if(!UPD.me||UPD.nw||UPD.ck||!self.crypto||!crypto.subtle)return;UPD.ck=1;UPD.at=Date.now();try{const r=await fetch('ver.txt?'+Date.now(),{cache:'no-store'});if(r.ok){const v=(await r.text()).trim();if(/^\w{8,40}$/.test(v)&&v!==UPD.me&&await upReady(v))UPD.nw=v}}catch{/* 끊겼으면 다음에 */}UPD.ck=0}
/* 지금 바꿔도 되는가: 쓰러짐·옮기는 중·창 열림·손에 든 것·곧 일어날 큰일은 끝날 때까지 기다림 */
const upFree=()=>{if(ACC.open||ACC.busy)return 0;if(G.c)return G.on&&G.m&&!G.busy&&!G.paused&&!G.H.dead&&!UI.held&&!UI.open.size&&$('mode').hidden&&!fx.some(f=>!f.m&&f.dur>=1.4);return !$('title').hidden&&!$q('#nn')};
function upGo(){const g=SS.get(UPD.G);/* 방금 바꿨으면 잠시 쉼(되풀이 막기) */if(g&&Date.now()-g.t<UPD.gap)return;
 if(G.c){save();const k=(LS.get('mdo.chars',[])||[]).find(q=>q.id===G.c.id);/* 저장이 막힌 브라우저에서는 바꾸지 않음 */if(LS.bad||!k||k.t!==G.c.t||!snapshot()){UPD.nw='';UPD.me='';return}}
 if(!SS.set(UPD.G,{t:Date.now(),v:UPD.nw}))return;UPD.on=1;if(G.c){G.busy=1;veil(1,'새 버전으로 바꾸는 중',G.m.A.act,.5)}
 location.replace(location.pathname+'?v='+UPD.nw);/* 넘어가지 못했으면 하던 대로 */setTimeout(()=>{UPD.on=0;SS.del(UPD.K);if(G.c){G.busy=0;veil(0);G.last=pnow()}},15e3)}
function upTick(){if(UPD.on||!UPD.nw){if(!UPD.on&&Date.now()-(UPD.at||0)>UPD.gap)upCheck();return}if(!upFree()){UPD.n=0;return}/* 한 박자 알린 뒤 바꿈 */if(G.c&&!UPD.n){UPD.n=1;say('새 버전으로 바꿉니다. 하던 자리에서 이어집니다',2);return}UPD.n=0;upGo()}
function initUpd(){if(/[?&]v=/.test(location.search))history.replaceState(null,'',location.pathname);UPD.at=Date.now();setInterval(upTick,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(UPD.at||0)>3e4)upCheck()})}
