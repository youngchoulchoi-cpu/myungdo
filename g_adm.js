'use strict';
/* ── 관리자 시험 도구: 자동 사냥 ── 관리자 기기(주소 ?admin=1 로 한 번 연 기기)나 관리자 계정(ACC.adm)에만 보임.
   저장소가 공개라 비밀번호는 두지 않음. 혼자 하는 놀이라 켜도 남에게 영향이 없는 시험용 */
const AD={on:0,st:'',tg:null,tT:0,wT:0,yT:0,pT:0,full:0,D:null,vis:{},bad:{},cd:{},ro:0,el:null,H:null,sT:0},ADK='mdo.adon';
const isAdm=()=>!!(typeof ACC!=='undefined'&&ACC&&ACC.adm||LS.get('mdo.adm',0));
function adInit(){const q=new URLSearchParams(location.search);if(q.has('admin')){LS.set('mdo.adm',q.get('admin')==='1'?1:0);q.delete('admin');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}
 /* 새 버전으로 바뀌며 다시 열려도 켜 둔 것은 이어짐 */try{AD.on=isAdm()&&sessionStorage.getItem(ADK)==='1'?1:0}catch{}
 /* 이야기 창이 뜨면 놀이가 멈춰 step 이 돌지 않으므로 따로 넘김. 사람이 연 다른 창은 그대로 둠 */setInterval(()=>{adUI();if(!AD.on||!isAdm()||!G.on||!UI.open.has('story')){AD.sT=0;return}if(++AD.sT>3){AD.sT=0;closePanels()}},400);adUI()}
function adSet(v,why){AD.on=v?1:0;AD.tg=null;AD.yT=0;AD.bad={};AD.vis={};try{sessionStorage.setItem(ADK,AD.on?'1':'0')}catch{}const H=G.H;if(H&&!v&&(!H.cmd||H.cmd.au)&&!H.joy){H.cmd=null;H.path=null}if(G.on)say(why||(v?'자동 사냥을 켰습니다':'자동 사냥을 껐습니다'));sfx('ui');adUI()}
const adKey=()=>{if(!isAdm())return 0;adSet(!AD.on);return 1};
function adUI(){let e=AD.el;if(!isAdm()){if(e){e.remove();AD.el=null}AD.on=0;return}if(!e){e=AD.el=document.createElement('button');e.id='adm';e.title='자동 사냥 (P)';e.addEventListener('click',()=>{e.blur();adSet(!AD.on)});$('mm').append(e)}
 const t=AD.on?'자동 · '+(AD.st||'살피는 중'):'자동 사냥';if(e.textContent!==t)e.textContent=t;e.classList.toggle('on',!!AD.on);e.setAttribute('aria-pressed',AD.on?'true':'false')}
/* 주인공에서 걸어갈 수 있는 거리 지도 */
function adMap(){const m=G.m,H=G.H,f=m.ok(H.x,H.z,0)?H:m.free(H.x,H.z,3);if(AD.D&&AD.D.length!==m.w*m.h)AD.D=null;AD.D=m.bfs(f.x,f.z,1e9,AD.D||undefined)}
const adD=(x,z)=>{const m=G.m,D=AD.D;let b=-1;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=(x|0)+i,Z=(z|0)+j;if(X<0||Z<0||X>=m.w||Z>=m.h)continue;const d=D[Z*m.w+X];if(d>=0&&(b<0||d<b))b=d}return b};
/* 멀면 길찾기 한도를 넘으므로 길 가운데 100칸 앞까지만 끊어서 감 */
function adGo(x,z){const m=G.m,W=m.w,D=AD.D;let d=adD(x,z);if(d>100){const p=m.free(x,z,3);let c=(p.z|0)*W+(p.x|0);for(let k=0;k<2000&&D[c]>100;k++){let n=c;for(const o of[1,-1,W,-W])if(D[c+o]>=0&&D[c+o]<D[n])n=c+o;if(n===c)break;c=n}x=c%W+.5;z=(c/W|0)+.5}G.H.cmd=null;return goTo(x,z)}
const adBow=()=>G.S.bow&&!G.S.repl&&!ammoHas();
const ammoHas=()=>{const w=bs(G.S.w).ty==='bow'?'arr':'bol',s=sItem();return s&&s.b===w&&s.qt>0||G.c.inv.some(i=>i.b===w)};
/* 이번에 쓸 기술: 때리는 것은 돌려 가며, 걸어 두는 것은 사이를 두고. 없으면 기본 공격 */
const ADG={buff:25,curse:7,cry:8,wall:9,summon:12,trap:2.5,corpse:3,shift:9},ADN={nova:3,aoe:3.5,static:4,cone:3.2,hammer:2.2,whirl:5,leap:8};
function adPick(t,d){const c=G.c,L=[];for(const v of[...Object.keys(c.hot).sort().map(k=>c.hot[k]),c.R,c.L])if(v>=0&&!L.includes(v))L.push(v);const see=G.m.los(G.H.x,G.H.z,t.x,t.z,0),A=[];let need=0;
 for(const i of L){const s=hsk(i);if(!s||s.ps||/^(aura|tele)$/.test(s.k)||!skOk(i,1))continue;const g=ADG[s.k]||(s.k==='aim'&&s.cr?8:0);
  if(g){if((AD.cd[i]||0)>G.t)continue;if(s.k==='shift'&&(G.form||!L.some(q=>hsk(q).form&&hsk(q).k!=='shift')))continue;if(s.k==='corpse'&&!corpseAt(t.x,t.z,s))continue;if(!see||d>9)continue;AD.cd[i]=G.t+g;return i}
  const me=/^(melee|charge|finish|rush)$/.test(s.k)||s.k==='strafe'&&s.melee,r=me?99:ADN[s.k]||9;if(!me&&(!see||d>r)){need=1;continue}if(s.k==='rush'&&d<3)continue;A.push(i)}
 if(A.length)return A[AD.ro++%A.length];return need?-9:-1}
const adWant=d=>{if(d.gone||d.mine||d.t<.6||(d.aX||0)>G.t)return 0;if(d.i.gold)return 1;const b=bs(d.i);if(b.ty==='pot'&&/^(hp|mp|rj)$/.test(b.pt))return G.c.belt.filter(Boolean).length<beltN();if(AD.full>G.t)return 0;return b.cat==='q'||d.i.q>=2||/^(rune|gem|ammo)$/.test(b.ty)};
function adTick(dt){if(!AD.on||!isAdm())return;const H=G.H,S=G.S,c=G.c,m=G.m;if(!H||!m)return;if(AD.H!==H||AD.m!==m){AD.H=H;AD.m=m;AD.tg=AD.dr=AD.ex=null;AD.rs=0;AD.tT=AD.pT=AD.yT=AD.full=0;AD.cd={};AD.gT=G.t}
 if(H.dead){AD.st='쓰러짐';if(c.hc)return adSet(0,'한목숨 인물이라 자동 사냥을 끕니다');if(G.dieT>3&&!G.busy)revive();return}
 /* 사람이 직접 하면 양보 */if(INP.l||INP.r||INP.hk>=0||INP.tb||INP.kj||INP.joy||H.joy||H.cmd&&!H.cmd.au||!$('pick').hidden){AD.yT=G.t+1.2;AD.st='직접 조작';AD.gT=G.t;return}if(AD.yT>G.t)return;
 if(!G.town&&AD.pT<G.t&&(H.hp<S.mhp*.55||H.mp<S.mmp*.2)){const k=potPick();AD.pT=G.t+(k>=0?1.6:.6);if(k>=0)useBelt(k)}
 if((AD.tT-=dt)>0||H.act||H.stT>0)return;
 /* 1. 적 */let t=AD.tg;if(t&&(t.dead||!G.mobs.includes(t)))t=AD.tg=null;
 AD.tT=t?.06:.2;if(!G.town&&(!t||(AD.wT||0)<G.t)){adMap();AD.wT=G.t+1;let b=null,bd=1e9;for(const u of G.mobs){if(u.dead||(u.aX||0)>G.t)continue;let d=adD(u.x,u.z);if(d<0)continue;if(u===t)d-=4;if(d<bd){bd=d;b=u}}if(b!==t){t=AD.tg=b;AD.gT=G.t;AD.gd=1e9;AD.gh=b?b.hp:0}}
 /* 다쳤고 둘레가 조용하면 잠깐 쉬어 채움(쉬면 4초 뒤부터 빨리 참) */if(!G.town){const q=H.hp/S.mhp;if(q<.55)AD.rs=1;else if(q>.9)AD.rs=0;if(AD.rs&&!H.po&&!G.act_.some(u=>!u.dead&&dst(u,H)<9&&(u.wake||dst(u,H)<5))){AD.st='쉬는 중';H.cmd=null;H.path=null;AD.gT=G.t;return}}
 /* 2. 떨어진 것: 코앞에 적이 없을 때만 */if(!t||dst(t,H)>5){let b=null,bd=12;for(const d of G.drops){if(!adWant(d))continue;const l=Math.hypot(d.x-H.x,d.z-H.z);if(l<bd&&(l<2||m.los(H.x,H.z,d.x,d.z,.3))){bd=l;b=d}}
  if(b){AD.st='줍는 중';if(AD.dr!==b){AD.dr=b;AD.dT=G.t+5}if(AD.dT<G.t){b.aX=G.t+60;return}if(bd<1.15){H.path=null;if(!pickUp(b)){AD.full=G.t+30;b.aX=G.t+30}}else if(!H.path||H.adP!==b){H.adP=b;H.cmd=null;if(!goTo(b.x,b.z))b.aX=G.t+60}return}}
 if(t){const d=dst(t,H);/* 6초 동안 가까워지지도 다치지도 않으면 잠시 제쳐 둠 */if(d<AD.gd-.5||t.hp<AD.gh){AD.gd=Math.min(AD.gd,d);AD.gh=t.hp;AD.gT=G.t}if(G.t-AD.gT>6){t.aX=G.t+20;AD.tg=null;H.cmd=null;H.path=null;return}
  const walk=()=>{if(H.cmd||!H.path||H.adP!==t||(H.adT||0)<G.t){H.adP=t;H.adT=G.t+.5;if(!AD.D)adMap();if(!adGo(t.x,t.z)){t.aX=G.t+20;AD.tg=null}}};
  if(t.und||d>10){AD.st=d>10?'찾아가는 중':'싸우는 중';return walk()}AD.st='싸우는 중';if(H.cmd)return;const i=adPick(t,d);if(i===-9)return walk();
  if(i===-1){if(adBow())return adSet(0,'화살이 떨어져 자동 사냥을 끕니다');if(S.bow&&!m.los(H.x,H.z,t.x,t.z,0))return walk()}H.cmd={k:'sk',i,tg:t,x:t.x,z:t.z,au:1};return}
 /* 3. 다 잡았으면 다음 지역. 창을 보는 동안에는 옮기지 않음 */if(UI.open.size){AD.st='창을 닫으면 다음 지역으로';H.path=null;return}
 AD.st=G.town?'들판으로 가는 중':'다음 지역으로';if(!AD.D||AD.D.length!==m.w*m.h||(AD.wT||0)<G.t){adMap();AD.wT=G.t+1}
 let e=null,bs_=1e9;for(const o of m.objs){if(o.k!=='exit'||!AREA[o.to])continue;const l=adD(o.x,o.z);if(l<0&&!m.los(H.x,H.z,o.x,o.z,0)&&Math.hypot(o.x-H.x,o.z-H.z)>3)continue;const v=(AD.vis[o.to]||0)*2+(o.bk?1:0)+(AREA[o.to].kind==='town'?3:0)+((AD.bad[m.A.id+o.to]||0)>G.t?100:0)+l*.001;if(v<bs_){bs_=v;e=o}}
 if(!e||bs_>=100){AD.st='갈 곳이 없음';AD.tT=1;for(const u of G.mobs)u.aX=0;return}
 const d=Math.hypot(e.x-H.x,e.z-H.z);if(AD.ex!==e){AD.ex=e;AD.eT=G.t+60}if(d<1.6){H.path=null;H.cmd=null;AD.vis[e.to]=(AD.vis[e.to]||0)+1;useObj(e);/* 막힌 문이면 한동안 다른 길 */if(!G.busy)AD.bad[m.A.id+e.to]=G.t+90;return}
 if(AD.eT<G.t){AD.bad[m.A.id+e.to]=G.t+90;AD.ex=null;return}if(!H.path||H.adP!==e){H.adP=e;if(!adGo(e.x,e.z)){AD.bad[m.A.id+e.to]=G.t+30}}}
