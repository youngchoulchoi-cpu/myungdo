'use strict';
/* ══ 도깨비 장터: 떼로 몰아 잡는 사냥터 ══
   달밤 너른 들에 씨름판이 여럿 서고 도깨비 수백이 모여 있음. 안쪽 이름은 예전 그대로 'cow'(저장이 이어지게).
   여는 법: 난이도의 마지막 적을 쓰러뜨린 뒤, 마을에서 조화의 함에 엿장수의 가위 + 귀환 책(한 장) 또는 두루마리.
   이 파일은 뒤에서 감싸기만 함: 지역이 cow 가 아니면 모두 원래대로 돌아감 */
const HDN=TOUCH||Q<1?{hi:18,corpse:36,drop:56}:{hi:44,corpse:60,drop:130},hdIn=m=>!!m&&m.id==='cow',HU='장터 임금';HDN.hi0=HDN.hi;
/* ── 땅과 하늘 ── */
TNH('herd','moor',{ti:[.98,1.02,.90],li:1.22,fog:0x10151e,sky:0x8aa2c4,gnd:0x2e2a22,sun:[0xc6d6f2,1.9],trees:['pine','dead'],gr:'grass',gc:0x6f7448,torch:0x62b4ff,md:{wet:.18,mist:[0x9fb0d0,.34],air:'dust',lo:[.90,.97,1.13],hi:[1.07,1.01,.92],sat:1.08}});
SKT.herd={...SKT.moor,c:[.62,.34,.8,1.15],o:[13,25,.072,0]};WT.herd={l:['fly','leaf','dust'],fog:1.35,dr:.3,w:.5};MFB.herd='grave';DECO.herd=['totem','sotdae','cairn','seonang','log','stall'];
/* ── 도깨비 다섯 갈래: 방망이(떼), 씨름꾼(큰 몸, 붙잡아 메침), 외다리(앞서 뛰어옴), 불 던지는 놈(뒤에서), 장터 임금 ──
   안쪽 이름 fallenw·hulkw 는 저장이 이어지게 그대로 둠. mm/dkg_*.json 이 생기면 그 몸을 씀 */
const DKM=(k,sc,x,o)=>MMR.has(k)?gl(k,sc,{hd:x.hd||90,...x.own}):o;
MON.fallenw={n:'방망이 도깨비',m:DKM('dkg_club',1.24,{hd:280},gl('fallen2',1.2,{w:0,club:1,c:0xe2c8a4,hd:280})),h:1.15,a:.95,s:7.2,ai:'melee',f:'d',pk:[10,16]};
MON.hulkw={n:'씨름꾼 도깨비',m:DKM('dkg_wres',1.82,{},gl('hulk',1.45,{dur:1.35,bc:0x3a4a5a,hd:90})),h:2.6,a:1.6,s:6.2,ai:'melee',f:'d',big:1};
MON.dkgone={n:'외다리 도깨비',m:DKM('dkg_one',1.12,{},gl('fallen2',1.0,{w:0,c:0xa8c0c8,hd:90})),h:.8,a:.8,s:8.8,ai:'melee',f:'d'};
MON.dkgfire={n:'불 던지는 도깨비',m:DKM('dkg_fire',1.24,{},gl('fallen2',1.12,{w:0,c:0x88a8d8,hd:90})),h:.9,a:.75,s:6.3,ai:'archer',shot:'dkf',f:'d'};
MON.dkgking={n:HU,m:DKM('dkg_king',2.5,{hd:90},gl('hulk',1.85,{dur:1.35,bc:0x3a4a5a,hd:90})),h:2.9,a:1.7,s:6.5,ai:'melee',f:'d',big:1};
const DKK=['fallenw','hulkw','dkgone','dkgfire','dkgking'];/* 옛 저장에 남은 이름 */MON.cowk=MON.fallenw;
Object.assign(VO,{fallenw:'gob',dkgone:'gob',dkgfire:'gob',hulkw:'big',dkgking:'big'});Object.assign(MVA,{fallenw:'fallen',dkgone:'fallen',dkgfire:'fallen',hulkw:'hulk',dkgking:'hulk'});
Object.assign(AREA.cow,{th:'herd',lv:44,ms:DKK.slice(0,4),u:[[HU,'dkgking']]});
/* 도깨비불: 푸르고 느리게 날아옴 */SHC.dkf=['fire',.30,9];
{const f=shootAt;shootAt=function(u,t,sh,...a){if(sh!=='dkf')return f(u,t,sh,...a);if(HG.fT>G.t)return;HG.fT=G.t+.11;const q=Math.atan2(t.x-u.x,t.z-u.z)+rf(-.07,.07);missile({x:u.x,z:u.z,y:1.25*u.sc,tx:u.x+Math.sin(q)*9,tz:u.z+Math.cos(q)*9,e:'mag',col:0x58b4ff,D:{fire:rf(u.dm[0],u.dm[1])*.9},src:u,sp:8.5,life:1.25,size:.30,r:.24});sfx('cast',.5,u)}}
/* 씨름꾼이 붙잡으면 메쳐서 잠깐 느려짐(오래 붙들리지 않게 넉 초에 한 번) */
{const f=tryHit;tryHit=function(u,t,...a){const h=t===G.H?t.hp:0,r=f(u,t,...a);if(h&&u.k==='hulkw'&&t.hp<h&&!(HG.sT>G.t)){HG.sT=G.t+4;t.slT=Math.max(t.slT||0,.7);dust(t.x,t.z,1.4,10);sfx('slam',.6,u)}return r}}
/* ── 들: 가운데 큰 판과 네 둘레 판. 이웃한 둘레 판은 좁은 목으로 이어져 한 바퀴 돌며 몰 수 있음 ── */
{const f=genField;genField=function(A,s,th){if(A.id!=='cow')return f(A,s,th);
 const W=136,c=68,m=new Mp(W,W),D=[[c,c,25],[c+38,c,20],[c,c+38,20],[c-38,c,20],[c,c-38,20]],P=[];
 for(let z=4;z<W-4;z++)for(let x=4;x<W-4;x++){const w=(fbm(x*.09,z*.09,s)-.5)*9;for(const[a,b,r]of D)if(Math.hypot(x-a,z-b)<r+w){m.set(x,z,1);break}}
 for(let i=0;i<4;i++){const a=D[1+i],b=D[1+(i+1)%4];m.line({x:a[0],z:a[1]},{x:b[0],z:b[1]},2.5,2)}
 /* 고리 모양 빈터: 동쪽과 서쪽 판 가운데 나무 섬 */for(const i of[1,3]){const[a,b]=D[i];m.disc(a,b,3.4,0);P.push(['pine',a-1.3,b-.9,1.15],['pine',a+1.4,b+.7,1],['rock',a+.2,b-1.9,1.2],['seonang',a-.2,b+1.3,.9])}
 const p0={x:c,z:c+51},p1={x:c,z:c-42};m.disc(p0.x,p0.z,4.5);m.disc(p1.x,p1.z,6);
 /* 장승, 솟대, 등불 장대 길, 좌판 줄, 멍석, 북, 돈더미: 도깨비들이 여는 밤 장터 */P.push(['totem',c-5,p0.z-6,1.1],['sotdae',c+5,p0.z-6,1.2]);
 const lamp=(x,z)=>{P.push(['dkp',x,z,1,.785]);m.tor.push({x,z:z+.0,y:2.2,ry:.785,k:'lamp'})};for(const k of[-1,1]){lamp(c+k*4.5,c+37);lamp(c+k*8,c-30);lamp(c+k*9,c+14);lamp(c+k*9,c-13)}for(const k of[-1,1]){lamp(c+k*30,c-5);lamp(c+k*45,c+6)}
 for(const[x,z,r]of[[c-15,c+40,.4],[c+15,c+41,-.4],[c-19,c+18,1],[c+20,c-17,-2],[c-13,c-46,.9],[c+14,c-45,-.9],[c-11,c+43,.5],[c+11,c+44,-.5],[c-17,c-8,1.6],[c+18,c+6,-1.6],[c+33,c-14,.2],[c+42,c-13,-.2],[c-33,c+13,2.9],[c-42,c+13,3.3]])P.push(['dks',x,z,1,r]);
 for(const[x,z]of[[c-17,c+37.5],[c+18,c+38],[c+22,c-14.5]])P.push(['jar',x,z,1.1],['barrel',x+1.1,z+.5,1]);
 for(const[x,z]of[[c-9,c-9],[c+10,c+9],[c+38,c-9],[c-38,c+9],[c,c-29]]){m.tor.push({x:x+.5,z:z+.5,y:.35,k:'fire',s:1.35});P.push(['fire',x+.5,z+.5,1.3])}
 for(const[k,x,z,q,r]of P){m.props.push({k,x,z,s:q,ry:r||0})}
 m.hdR=[[c,c,6],[c+2,c+27,4],[c+27,c-10,4],[c-27,c+10,4],[c,c-37,5]];/* 씨름판: 모래 위에 굵은 새끼줄을 두르고 곁에 멍석과 북. 임금 자리에는 돈더미 */
 m.hdR.forEach(([x,z,r],i)=>{m.props.push({k:'dkr',x,z,s:r/5,ry:i});for(let k=0;k<5;k++){const a=k*1.257+i*.6+.4,q=r+1.9;m.props.push({k:'dkm',x:x+Math.cos(a)*q,z:z+Math.sin(a)*q,s:1,ry:-a+1.57})}const a=3.9,q=r+2.6;m.props.push({k:'dkd',x:x+Math.cos(a)*q,z:z+Math.sin(a)*q,s:1.1,ry:.6});m.set(x+Math.cos(a)*q|0,z+Math.sin(a)*q|0,3)});
 for(const[x,z,q]of[[c-4.5,c-43,1.5],[c+4,c-44,1.3],[c-7,c-41,1],[c+7.5,c-41.5,1.05],[c+35,c-13,.8],[c-36,c+12,.8]]){m.props.push({k:'dkg',x,z,s:q,ry:x});m.set(x|0,z|0,3)}for(const k of[-1,1])m.props.push({k:'totem',x:c+k*6.5,z:c-34,s:1.15,ry:.785});m.hdD=D;
 const R=[p0];for(const[a,b,r]of D)for(let i=0;i<4;i++){const q=i/4*TAU+.6;R.push({x:a+Math.cos(q)*r*.6,z:b+Math.sin(q)*r*.6})}R.push(p1);m.rooms=R;m.p0=p0;m.p1=p1;return m}}
/* 씨름판 흙바닥 */{const f=gmPath;gmPath=function(m){f(m);if(m.hdR)for(const[x,z,r]of m.hdR){gmDot(m,x,z,r*1.15,.98,2);for(let i=0;i<14;i++){const a=i*2.4;gmDot(m,x+Math.cos(a)*r,z+Math.sin(a)*r,rf(.8,1.7),.7,2)}}}}
/* ── 장터 살림: 새끼줄 씨름판, 멍석, 큰 북, 돈더미, 등불 장대, 푸른 천막 좌판 ── */
Object.assign(CTR,{dkm:.01,dkd:.9,dkg:1,dkp:.5,dks:1.6});
Object.assign(PG,{
 dkr:()=>{const b=PB();for(const[o,c]of[[0,0x8c7444],[3.14159,0x6e5a36]]){/* 두 가닥을 꼰 새끼줄 */class K extends T.Curve{getPoint(t){const a=t*TAU,w=t*TAU*34+o;return V(Math.cos(a)*(5+.065*Math.cos(w)),.10+.065*Math.sin(w),Math.sin(a)*(5+.065*Math.cos(w)))}}b.add(new T.TubeGeometry(new K(),TOUCH?204:272,.085,5,true),c)}return[b.geo()]},
 dkm:()=>{const b=PB();b.add(BX,0x8e7c50,[0,.02,0],[0,0,0],[2.1,.035,1.3]);for(let i=0;i<9;i++)b.add(BX,i%2?0x9a8858:0x7c6a42,[0,.04,-.56+i*.14],[0,0,0],[2.06,.012,.06]);b.add(SP(10),0x6a4a30,[.5,.14,.2],[0,0,0],[.17,.10,.17]).add(SP(10),0x5a3a26,[-.4,.22,-.15],[0,0,0],[.16,.2,.16]).add(CY(.05,.07,8),0x4a2e1c,[-.4,.45,-.15],[0,0,0],[1,.1,1]);return[b.geo()]},
 dkd:()=>{const b=PB();for(const q of[-1,1]){b.add(BX,0x4a3424,[q*.95,1,0],[0,0,0],[.15,2,.15]).add(BX,0x3e2a1c,[q*.95,.08,0],[0,0,0],[.22,.16,1.2])}b.add(BX,0x4a3424,[0,2.02,0],[0,0,0],[2.4,.15,.18]).add(CY(.72,.72,22),0x6a3a26,[0,1.12,0],[1.571,0,0],[1,.72,1]).add(CY(.70,.70,22),0xc8b48c,[0,1.12,.37],[1.571,0,0],[1,.03,1]).add(CY(.70,.70,22),0xc8b48c,[0,1.12,-.37],[1.571,0,0],[1,.03,1]);for(let i=0;i<16;i++){const a=i/16*TAU;for(const q of[-.33,.33])b.add(SP(6),0x2c2420,[Math.cos(a)*.73,1.12+Math.sin(a)*.73,q],[0,0,0],.035)}return[b.geo()]},
 /* 돈더미: 엽전과 놋그릇 */dkg:()=>{const b=PB();b.add(SP(14),0x9a7430,[0,.02,0],[0,0,0],[.95,.52,.85]);for(let i=0;i<(TOUCH?60:130);i++){const u=(i+.5)/(TOUCH?60:130),a=i*2.4,r=Math.sqrt(u);b.add(CY(.085,.085,9),[0xc89a44,0xb08434,0xd8b060,0x946c2c][i%4],[Math.cos(a)*r*1.0,.04+.5*Math.sqrt(Math.max(0,1-r*r)),Math.sin(a)*r*.9],[rnd(-.5,.5)+r*Math.sin(a)*.8,0,rnd(-.5,.5)-r*Math.cos(a)*.8],[1,.02,1])}b.add(CY(.24,.14,14),0xb88c3c,[.55,.22,.5],[.7,0,.3],[1,.2,1]).add(CY(.16,.10,14),0xc89c48,[-.6,.18,.42],[-.5,0,.6],[1,.2,1]);return[b.geo()]},
 /* 등불 장대: 종이 등 안에 도깨비불 */dkp:()=>[PB().add(CY(.05,.07,8),0x4a3626,[0,1.35,-.34],[0,0,0],[1,2.7,1]).add(BX,0x4a3626,[0,2.64,-.10],[0,0,0],[.05,.05,.60]).add(BX,0x6c6860,[0,.06,-.34],[0,.4,0],[.34,.14,.32]).geo()],
 dks:()=>{const b=PB();for(const x of[-1.25,1.25])for(const z of[-.75,.75])b.add(CY(.05,.06,8),0x4c3626,[x,1.1,z],[0,0,0],[1,2.25,1]);b.add(BX,0x6a5036,[0,.78,.2],[0,0,0],[2.6,.08,1.05]).add(BX,0x5a4430,[0,.42,.2],[0,0,0],[2.5,.05,.9]);for(let i=0;i<7;i++)b.add(BX,i%2?0x3c4e5c:0xa8a08c,[-1.29+i*.43,2.34-Math.abs(i-3)*.012,0],[.2,0,0],[.43,.04,2.2]);for(let i=0;i<9;i++){const x=-1.1+i*.275;i%3===0?b.add(SP(8),0x9a6a3a,[x,.91,.2],[0,0,0],[.13,.10,.13]):i%3===1?b.add(CY(.12,.08,10),0xb08c48,[x,.87,.32],[0,0,0],[1,.1,1]):b.add(CY(.07,.10,9),0x5a3826,[x,.94,.05],[0,0,0],[1,.24,1])}for(let i=0;i<4;i++)b.add(BX,0x8a7448,[-.9+i*.6,1.75,-.72],[0,0,.05*(i%2?1:-1)],[.16,.5,.05]);return[b.geo()]}});
{const f=makeMap;makeMap=function(id,seed){const nw=id==='cow'&&!(G.sv&&G.sv.cow);if(nw)seed=((seed+(Math.random()*1e9|0))>>>0)%1e9+1;const m=f(id,seed);/* 옛 판을 담은 저장이면 땅이 달라 새로 깖 */if(id==='cow'&&!(G.sv&&G.sv.cow))hdPacks(m);return m}}
/* 떼 자리: 판마다 고르게, 드나드는 곳에서는 떨어뜨림. 여남은씩 씨름꾼을 둘러싸고 섬 */
function hdPacks(m){const L=[],U=[];for(const[x,z,r]of m.hdR)L.push({x,z,hd:1,n:16});m.packs=L;
 m.hdD.forEach(([a,b,r],i)=>{const n=i?6:8;let k=0;for(let t=0;t<260&&k<n;t++){const q=Math.random()*TAU,d=Math.sqrt(Math.random())*(r-3.5),p={x:a+Math.cos(q)*d,z:b+Math.sin(q)*d,hd:1,n:rr(10,16)};if(!m.ok(p.x,p.z,1.1)||m.dist(p)<0||Math.hypot(p.x-m.p0.x,p.z-m.p0.z)<19||L.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<8.2)||m.hdR.some(o=>Math.hypot(o[0]-p.x,o[1]-p.z)<o[2]+4))continue;L.push(p);k++}});
 m.packs=L.filter(p=>Math.hypot(p.x-m.p0.x,p.z-m.p0.z)>17);const l=m.packs.find(p=>p.z<36&&p.x===68);if(l)l.ld=1;else m.packs.push({x:m.p1.x,z:m.p1.z,hd:1,n:16,ld:1});[3,9,15,21].forEach((i,k)=>{const p=m.packs[i];if(p&&!p.ld)p.el=k===2?3:2})}
let HPK=1;
{const f=spawnPack;spawnPack=function(m,p){if(!hdIn(m)||!p.hd)return f(m,p);const d=G.c.diff,l=aLv(m.A,d),pk=HPK++,ad=(k,x,z,o={},dl=0)=>{const q=m.free(x,z,5),u=mkMob(k,q.x,q.z,l+dl,o);if(m.at(u.x,u.z)!==1)return u;u.pk=pk;u.ry=Math.atan2(p.x-u.x,p.z-u.z);/* 수가 많으므로 떨굼과 경험치는 마리마다 덜어 줌 */if(!u.rk){if(!MMR.has('dkg_club')&&k!=='hulkw')u.tn=HTN[pk%4].slice();u.xp*=HDX.xp;if(Math.random()<HDX.nod)u.nod=1}m.mobs.push(u);return u};
 if(p.ld){const u=ad('dkgking',p.x,p.z,{rk:4,nm:HU,mods:pickN(PMOD,1+d)},3);u.su=HU;u.r*=1.2}
 else if(p.el===3)ad('hulkw',p.x,p.z,{rk:3,nm:ntName(),mods:pickN(PMOD,1+d)},3);
 else{ad('fallenw',p.x-.75,p.z).ry=Math.PI/2;ad('fallenw',p.x+.75,p.z).ry=-Math.PI/2}
 /* 대개 방망이, 바깥에 외다리 두셋, 뒤에 불 던지는 놈 한둘, 씨름꾼 한둘 */const kd=i=>i%11===4?'hulkw':i%6===5?'dkgone':i%8===7?'dkgfire':'fallenw';for(let i=0;i<p.n;i++){const ring=i<9?0:1,a=(ring?(i-9+.5)/Math.max(1,p.n-9):i/Math.min(9,p.n))*TAU+rf(-.12,.12),r=(ring?4.5:3.1)+rf(-.3,.3),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(p.el===2&&i<3)ad('fallenw',x,z,{rk:2,mods:pickN(PMOD.filter(q=>q!=='tele'),1)},2);else ad(kd(i),x,z,p.ld&&i<5?{rk:1}:{})}}}
/* 떼마다 편이 다름: 붉은 편, 푸른 편, 누런 편 */const HTN=[[1,.44,.30,.24],[.48,.68,1,.24],[1,.80,.40,.20],[.9,.62,.5,.08]];
const HDX={xp:.38,nod:.55};
/* ── 더 멀리 보임 ── */{const f=sight;sight=function(m,rad,dt){f(m,hdIn(m)?rad+8:rad,dt)}}
/* ── 수백 마리의 셈 ──
   가까운 놈과 이름난 놈은 원래 셈(unitTick)을 쓰고, 멀리서 쫓는 놈은 걷기만 셈. 길은 흐름 하나(flowTo)를 모두가 나눠 씀.
   보이는지는 번갈아 살피고, 밀어냄은 칸으로 나눠 이웃끼리만 봄 */
const HG={w:0,h:null,nx:new Int32Array(1024),T:0},HCS=2.2;
/* 먼 북소리, 몰려오는 발소리, 아우성 */
function hdCome(){try{SFN.need(['herd_drum','herd_shout','herd_run'])}catch(e){}HG.dT=G.t+2;HG.rT=HG.shT=0;HDN.hi=HDN.hi0}
function hdSnd(n){if(HG.dT<G.t){HG.dT=G.t+rf(8,13);if(!G.H.dead)sfx('herd_drum',.3)}if(n>24&&!(HG.rT>G.t)){HG.rT=G.t+rf(3.2,4.6);sfx('herd_run',Math.min(.55,.2+n*.003))}}
function hdWake(u){let n=0;for(const q of G.mobs)if(!q.dead&&!q.wake&&(u.pk?q.pk===u.pk:dst(q,u)<7)){q.wake=1;q.wn=null;n++}if(n&&!(HG.vT>G.t)){HG.vT=G.t+.5;vox(u,'g',.8);if(n>6&&!(HG.shT>G.t)){HG.shT=G.t+6;sfx('herd_shout',.6)}if(n>6&&!(HG.bT>G.t)){HG.bT=G.t+3;talkTo(u,'g',.7)}}}
function hdFar(u,H,d,dt){const m=G.m;dots(u,dt);if(u.dead)return;if(u.chT>0)u.chT-=dt;if(u.slT>0)u.slT-=dt;if(u.blT>0)u.blT-=dt;if(u.hrT>0)u.hrT-=dt;if(u.cd>0)u.cd-=dt;if(u.lockT>0)u.lockT-=dt;if(u.hitT>0)u.hitT-=dt;if(u.stT<=0)u.stun=0;u.tint=u.hitT>0?[1,.75,.6,.55]:u.chT>0?[.45,.65,1,.5]:u.po?[.45,.8,.25,.42]:u.tn;
 let t=u.hdT=(u.hdT||Math.random()*.3)-dt;if(t<=0){u.hdT=.28+Math.random()*.14;const a=d<22&&m.los(u.x,u.z,H.x,H.z,.3)?null:flowDir(m,u.x,u.z);u.hx=a?a.x:0;u.hz=a?a.z:0;u.hl=!a}
 let x=u.hx,z=u.hz;if(u.hl||x===undefined){x=(H.x-u.x)/d;z=(H.z-u.z)/d}/* 줄지어 겹치지 않게 저마다 조금 비껴 달림 */const w=((u.u*7%13)/13-.5)*.34;x+=-z*w;z+=x*w;let sp=spdOf(u);/* 앞이 막히면 밀고 들지 않고 옆으로 돌며 틈을 찾음 */if(u.hq>0){u.hq--;const s=u.u%2?1:-1,a=x;x=x*.45-z*s;z=z*.45+a*s;sp*=.34}u.ry+=angD(u.ry,Math.atan2(x,z))*Math.min(1,dt*8);if(!mMove(u,x,z,sp,dt))u.hdT=0;u.an=sp>3.2?'run':'walk';u.anS=sp>3.2?sp/5.4:sp/(1.7*u.sc)/* 몸이 커진 만큼 걸음도 길어 발이 헛돌지 않음 */}
function hdTick(dt){hdDie();const H=G.H,m=G.m,act=G.act_=[],fr=G.fr_=[],ps=G.pets;if(!H.dead&&!(H.hid>0))fr.push(H);for(const p of ps)if(!p.dead)fr.push(p);
 for(const u of G.mobs)if(!u.dead&&!u.dyq&&!u.under0){const a=Math.abs(u.x-H.x),b=Math.abs(u.z-H.z);if(a<40&&b<40&&a*a+b*b<1600)act.push(u)}
 G.atr=act.filter(u=>u.cur&&u.cur.cr.attract);G.flT-=dt;if(G.flT<=0||!FLOW.d||FLOW.d.length!==m.w*m.h){G.flT=.25;flowTo(m,H.x,H.z,64)}
 HG.T++;const see=!H.dead&&!(H.hid>0);
 for(const u of act){if(!u.wake&&(u.u+HG.T)%12&&!u.po&&!(u.hitT>0)&&u.hp>=u.mhp){/* 자는 놈은 열두 장면에 한 번만 */u.an='idle';u.anS=1;continue}const d=u.hd_=Math.sqrt((u.x-H.x)*(u.x-H.x)+(u.z-H.z)*(u.z-H.z));if(!u.wake){if((u.u+HG.T)%12===0&&see&&d<14.5&&(d<5||m.los(u.x,u.z,H.x,H.z,0)))hdWake(u);else if(u.hp<u.mhp)hdWake(u);if(!u.wake){/* 자는 떼는 서서 씨름판을 봄 */u.an='idle';u.anS=1;dots(u,dt);if(u.hitT>0)u.hitT-=dt;u.tint=u.tn;continue}}
  const pl=ps.length&&d<26&&ps.some(p=>!p.dead&&Math.abs(p.x-u.x)<7&&Math.abs(p.z-u.z)<7);
  if(u.k==='dkgone'){const mv=!u.act&&(u.an==='run'||u.an==='walk')&&!(u.frT>0);if(mv||u.y>.02){u.hpP=(u.hpP||u.u%7*.14)+dt*2.9;if(u.hpP>=1)u.hpP=mv?u.hpP-1:0;u.y=mv||u.hpP?Math.sin(u.hpP*3.14)*.42:0}else u.y=0}else if(u.su&&see)hdKing(u,H,d,dt);
  if((d>(u.k==='dkgfire'?10.4:SLO.l>1?6.5:8.5)||u.hq>0&&d>2.3+u.r)&&see&&!pl&&u.rk<3&&!u.act&&!u.cur&&!(u.frT>0||u.stT>0||u.flT>0||u.lockT>0)&&!u.aur&&!(u.scare>0)){/* 느린 기기: 먼 놈의 걸음은 두 장면에 한 번(그리는 자리는 hdFast 가 이음) */if(SLO.l>1&&d>6.5){if((u.u+HG.T)&1){u.hdA=(u.hdA||0)+dt;continue}hdFar(u,H,d||1,Math.min(.1,dt+(u.hdA||0)));u.hdA=0;continue}hdFar(u,H,d||1,dt);continue}
  unitTick(u,dt,fr,act)}
 if(ps.length){if((G.hsT=(G.hsT||0)-dt)<=0||!G.hs){G.hsT=.2;const r=Math.max(10,Math.min(14,VIS.r)),s=G.hs=new Set();if(!H.dead)for(const f of act)if(!f.dead&&!f.und&&dst(f,H)<r&&m.los(H.x,H.z,f.x,f.z,0))s.add(f)}const fo=act.filter(a=>!a.und);for(const p of ps)if(!p.dead)unitTick(p,dt,fo,act)}
 /* 밀어냄은 깬 놈끼리만, 두 장면에 한 번 */HG.pd=(HG.pd||0)+dt;if(HG.T%(SLO.l>1?4:2)===1){HG.aw=HG.aw||[];HG.aw.length=0;for(const u of act)if(u.wake)HG.aw.push(u);hdPush(HG.aw,fr,HG.pd);HG.pd=0}if(!(HG.T%16)){let n=0;for(const u of act)if(u.wake&&u.hd_<26)n++;hdSnd(n);/* 쉬는 틈에 못다 빚은 것 */if(!n&&!(HG.wT>G.t)){HG.wT=G.t+.6;hdWarmIt(4)}}
 for(const L of[G.mobs,G.pets])for(const u of L)if(u.dead)u.dt+=dt;G.pets=G.pets.filter(p=>!p.dead||p.dt<1.4);
 if((HG.cT=(HG.cT||0)-dt)<=0){HG.cT=1;hdClean(act)}}
/* 임금: 여섯 걸음 안이면 일곱 초마다 땅을 내리침. 붉은 둘레가 먼저 보임 */
function hdKing(u,H,d,dt){u.kgT=(u.kgT===undefined?3:u.kgT)-dt;if(u.kgT>0||d>6||u.act||u.frT>0||u.stT>0)return;u.kgT=7;face(u,H.x,H.z);const x=u.x,z=u.z,R=4.6;sfx('herd_drum',.9,u);later(()=>{if(!u.dead&&G.m&&hdIn(G.m))circle(x,z,R,0xff3a20,1)},0);mAct(u,'atk',1.5,.72,()=>{circle(x,z,R*1.05,0xffc080,.35);dust(x,z,R*.7,18);sfx('slam',1,u);if(!H.dead&&Math.hypot(H.x-x,H.z-z)<R)tryHit(u,H,1.7)})}
/* 한꺼번에 여럿이 죽으면 몇 장면에 나눠 셈: 떨굼·소리·핏자국이 한 장면에 몰리지 않음 */
const HQ={L:[],run:0};
{const f=die;die=function(u,src){if(u.dead||u.pet||u.boss||u.rk>1||HQ.run||!hdIn(G.m))return f(u,src);if(u.dyq)return;u.dyq=1;u.hp=0;u.act=null;u.dyS=src;HQ.L.push(u)}}
function hdDie(all){const L=HQ.L;if(!L.length)return;const t=performance.now(),n=all?1e9:Math.max(4,Math.ceil(L.length/8));let k=0;HQ.run=1;try{while(L.length&&(all||k<4||k<n&&performance.now()-t<3)){const u=L.shift();k++;if(!u.dead){u.y=u.k==='dkgone'?0:u.y;die(u,u.dyS)}u.dyS=null}}finally{HQ.run=0}}
{const f=snapshot;snapshot=function(...a){hdDie(1);return f(...a)}}
function hdPush(act,fr,dt){const H=G.H,m=G.m,w=Math.ceil(m.w/HCS)+1,A=act.concat(fr),n=A.length;if(HG.w!==w){HG.w=w;HG.h=new Int32Array(w*w)}const h=HG.h.fill(-1);if(HG.nx.length<n)HG.nx=new Int32Array(n*2);const nx=HG.nx;
 const mv=(u,x,z)=>{if(m.ok(u.x+x,u.z+z,.25)){u.x+=x;u.z+=z}};
 for(let i=0;i<n;i++){const a=A[i];if(a.dead){continue}const cx=a.x/HCS|0,cz=a.z/HCS|0;
  for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=(cz+q)*w+cx+p;if(c<0||c>=h.length)continue;for(let j=h[c];j>=0;j=nx[j]){const b=A[j],dx=b.x-a.x,dz=b.z-a.z,r=((a.r||.4)+(b.r||.4))*.96,d2=dx*dx+dz*dz;if(d2>=r*r)continue;if(!a.wake&&!b.wake&&a!==H&&b!==H&&a.M&&b.M&&a.side===b.side)continue;const d=Math.sqrt(d2),k=(r-d)*Math.min(1,dt*16),x=d>.01?dx/d:rf(-1,1),z=d>.01?dz/d:rf(-1,1),ea=a.hd_||0,eb=b.hd_||0;/* 안쪽 것은 버티고 바깥 것이 물러남 */const wa=a===H?0:b===H?1:ea>eb?.8:.2,wb=b===H?0:a===H?1:1-wa;if(a.wake&&b.wake){if(ea>eb+.25)a.hq=9;else if(eb>ea+.25)b.hq=9}if(wa)mv(a,-x*k*wa,-z*k*wa);if(wb)mv(b,x*k*wb,z*k*wb)}}
  const c=cz*w+cx;nx[i]=h[c];h[c]=i}}
{const f=mobTick;mobTick=function(dt){return hdIn(G.m)?hdTick(dt):f(dt)}}
/* 주검과 떨어진 흔한 것이 끝없이 쌓이지 않게 */
function hdClean(){const D=G.mobs.filter(u=>u.dead&&!u.used&&!u.su),cn=SLO.l>1?18:HDN.corpse;if(D.length>cn){D.sort((a,b)=>b.dt-a.dt);for(const u of D.slice(0,D.length-cn))if(u.dt>1.5)u.used=1,u.dt=Math.min(u.dt,40)}
 G.mobs=G.m.mobs=G.mobs.filter(u=>!(u.dead&&u.used&&u.y<-1.3));
 const n=G.drops.length-HDN.drop;if(n>0){const H=G.H,L=G.drops.filter(d=>{if(d.gone||d.mine||d.t<9||dst(d,H)<3)return 0;if(d.i.gold)return 1;const b=bs(d.i);return b.cat==='p'||/^(scroll|ammo|key)$/.test(b.ty)||/^[wa]$/.test(b.cat)&&d.i.q<=3&&!d.i.so&&!d.i.eth&&!d.i.pn&&d.i.rw===undefined});const v=d=>(d.i.q===3?0:1)*40+dst(d,H);L.sort((a,b)=>v(b)-v(a));for(const d of L.slice(0,n))rmDrop(d)}}
/* 한꺼번에 여럿이 죽어도 말풍선은 드문드문 */{const f=bark;bark=function(u,t,o={}){if(hdIn(G.m)&&u&&u.M&&!o.big&&!(u.rk>1)){if(HG.kT>G.t)return;HG.kT=G.t+1.2}return f(u,t,o)}}
/* ── 그리기: 가까운 몇은 온 모습, 나머지는 성긴 모습 한 벌로 ── */
SHD.cap=Math.max(SHD.cap,460);
{const f=tplM;tplM=async function(m){const t=await f(m);if(m.hd){t.hd=m.hd;/* 먼 몸이 따로 있으면 그것을 씀 */const q=m.m+'~f';if(MMR.has(q))t.lo=await f({...m,m:q,hd:0}).catch(()=>null)}return t}}
/* 꼭짓점을 칸으로 묶어 줄임. 그림은 점 빛깔로 옮겨 담음(성긴 모습에 그림을 그대로 씌우면 조각이 깨져 보임) */
function hdPix(t){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0,256,256);return x.getImageData(0,0,256,256).data}
function hdLow(g,cell,mt,hw){const A=g.attributes,P=A.position.array,N=A.normal.array,C0=A.color,Jx=A.skinIndex,Wt=A.skinWeight,n=P.length/3,M=new Map(),rp=new Int32Array(n),V_=[],D=mt.map&&mt.map.image&&A.uv?hdPix(mt.map):null,mc=mt.color,li=v=>Math.pow(v/255,2.2),px=v=>Math.min(255,Math.max(0,v*256|0));
 for(let i=0;i<n;i++){let j=0;if(Jx){const w=[Wt.getX(i),Wt.getY(i),Wt.getZ(i),Wt.getW(i)],e=w.indexOf(Math.max(...w));j=Jx.array[i*4+e]}const k=Math.round(P[i*3]/cell)+'_'+Math.round(P[i*3+1]/cell)+'_'+Math.round(P[i*3+2]/cell)+'_'+j;let v=M.get(k);if(v===undefined){v=V_.length;M.set(k,v);V_.push({i,p:[0,0,0],n:[0,0,0],c:[0,0,0],k:0})}const q=V_[v];rp[i]=v;q.k++;for(let e=0;e<3;e++){q.p[e]+=P[i*3+e];q.n[e]+=N[i*3+e]}
  if(D){const o=(px(A.uv.getY(i))*256+px(A.uv.getX(i)))*4,ao=C0?.35+.65*C0.getX(i):1;q.c[0]+=li(D[o])*ao;q.c[1]+=li(D[o+1])*ao;q.c[2]+=li(D[o+2])*ao}else if(C0){q.c[0]+=C0.getX(i);q.c[1]+=C0.getY(i);q.c[2]+=C0.getZ(i)}else{q.c[0]++;q.c[1]++;q.c[2]++}}
 const I=g.index?g.index.array:null,nI=I?I.length:n,O=[],seen=new Set();for(let i=0;i<nI;i+=3){const a=rp[I?I[i]:i],b=rp[I?I[i+1]:i+1],c=rp[I?I[i+2]:i+2];if(a===b||b===c||a===c)continue;const k=Math.min(a,b,c)+'_'+Math.max(a,b,c)+'_'+(a+b+c);if(seen.has(k))continue;seen.add(k);O.push(a,b,c)}
 const q=new T.BufferGeometry(),nv=V_.length,F=f=>{const b=new Float32Array(nv*3);V_.forEach((v,i)=>b.set(f(v),i*3));return new T.BufferAttribute(b,3)},k_=D?HL.br:1;/* 뭉갠 만큼 명암을 되살림 */if(D){let s=0;for(const v of V_)s+=v.l=(v.c[0]+v.c[1]+v.c[2])/v.k/3;s/=nv;for(const v of V_){const k=clamp(Math.pow(v.l/s,.45),.45,1.7);v.c=v.c.map(x=>x*k)}}
 q.setAttribute('position',F(v=>v.p.map(x=>x/v.k)));q.setAttribute('normal',F(v=>{const l=Math.hypot(...v.n)||1;return v.n.map(x=>x/l)}));q.setAttribute('color',F(v=>[v.c[0]/v.k*mc.r*k_,v.c[1]/v.k*mc.g*k_,v.c[2]/v.k*mc.b*k_]));
 for(const k of['skinIndex','skinWeight'])if(A[k]){const a=A[k],b=new a.array.constructor(nv*4);V_.forEach((v,i)=>{for(let e=0;e<4;e++)b[i*4+e]=a.array[v.i*4+e]});q.setAttribute(k,new T.BufferAttribute(b,4,a.normalized))}q.setIndex(O);
 return[q,hw&&hw.length===n?Float32Array.from(V_,v=>hw[v.i]):null]}
/* 같은 굽기를 성긴 몸으로 한 번 더 함: 동작·기울기·기술 물듦이 온 모습과 똑같이 감 */
{const f=bakeCrowd;bakeCrowd=function(t,cap=CAP){const C=f(t,t.hd||cap);if(!t.hd||OPT.hdl===0)return C;const put=L=>{for(const s of L.ms){s.castShadow=false;s.visible=false}C.g.add(L.g);C.lo=L;const fr=C.free;C.free=()=>{L.free();fr()};return C};if(t.lo){const L=f(t.lo,t.hd);if(t.lo.tex){const fr=L.free;L.free=()=>{fr();for(const x of t.lo.tex)x.dispose()}}return put(L)}const hd=t.mv&&t.mv.hd,Sv=[],own=[];let W=null,cell=0;
 t.g.traverse(q=>{if(q.isMesh&&vis(q)&&q!==t.blob&&q.geometry.attributes.normal&&!Array.isArray(q.material)&&q.material.clone&&!q.material.uniforms)Sv.push([q,q.geometry,q.material])});for(const[q,g]of Sv)if(q.isSkinnedMesh){g.computeBoundingBox();cell=Math.max(cell,(g.boundingBox.max.y-g.boundingBox.min.y)*(TOUCH?.044:.029))}if(!cell)return C;
 let L=null;try{for(const[q,g,m]of Sv){const[k,w]=hdLow(g,q.isSkinnedMesh?cell:cell*.8,m,hd&&hd.w);if(w)W=w;own.push(k);q.geometry=k;q.material=q.isSkinnedMesh?grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),6.5,1.25):new T.MeshStandardMaterial({vertexColors:true,roughness:.86})}
  L=f({...t,mv:t.mv&&{...t.mv,hd:hd&&W?{...hd,w:W}:null}},t.hd)}catch(e){console.warn('성긴 모습',e)}finally{for(const[q,g,m]of Sv){q.geometry=g;q.material=m}}
 for(const k of own)k.dispose();if(!L)return C;return put(L)}}
const HL={r:14,n:0,br:.5,b:new Uint16Array(64),f:new T.Frustum(),s:new T.Sphere(V(),2.4),m:new T.Matrix4(),on:0};
{const f=crowdPut;crowdPut=function(C,u,dt){const L=C.lo;if(!L||L.n>=L.cap)return f(C,u,dt);/* 화면 밖은 건너뜀 */if(HL.on){HL.s.center.set(u.x,1.1,u.z);if(!HL.f.intersectsSphere(HL.s))return}let lo=0;if(u.rk<3){const H=G.H,d=dst(u,H);lo=u.dead?u.dt>1.6||d>HL.r+1||HL.n>=HDN.hi:d>HL.r+(u.hlo?-.25:.25)||HL.n>=HDN.hi*1.4;if(!lo)HL.n++}u.hlo=lo;return f(lo?L:C,u,dt)}}
{const f=drawUnits;drawUnits=function(dt){const on=hdIn(G.m);if(!on)return f(dt);HL.n=0;const H_=G.H;/* 온 모습으로 그릴 만큼만 드는 둘레 */{const H=G.H,B=HL.b.fill(0);for(const u of G.mobs)if(!u.dead){const x=u.x-H.x,z=u.z-H.z,d=x*x+z*z;if(d<256)B[Math.sqrt(d)*4|0]++}let n=0,i=0;while(i<64&&n+B[i]<=HDN.hi)n+=B[i++];HL.r=i/4}HL.on=CAMD.t>.1||!CAMD.t;HL.f.setFromProjectionMatrix(HL.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const fs=SLO.l>0&&HL.on,F_=HL.q=HL.q||[];F_.length=0;const Q_=[];for(const k of DKK){const C=TPL[k]&&TPL[k].c;if(C&&C.lo){C.lo.n=0;Q_.push(C.lo)}}/* 화면에 드는 놈만 넘김: 그늘 셈까지 통째로 건너뜀 */const all=G.mobs;if(HL.on){const V_=HL.v=HL.v||[];V_.length=0;let nh=0;for(const u of all){const a=Math.abs(u.x-H_.x),b=Math.abs(u.z-H_.z);if(a>34||b>34)continue;HL.s.center.set(u.x,1.1,u.z);if(u.rk<3&&!HL.f.intersectsSphere(HL.s))continue;/* 느린 기기: 먼 몸은 짧은 길로 한 번에 */if(fs&&u.rk<3&&!(u.j_&&(u.j_.m||u.j_.st>0))&&!(u.frT>0)){const C=TPL[u.k]&&TPL[u.k].c;if(C&&C.lo){/* 쓰러진 몸: 처음 잠깐만 온 셈 */if(u.dead){if(u.used&&(u.dt>1.2&&(u.y=(u.y||0)-dt*.5)<-1.4))continue;if(u.used===undefined&&u.dt<.05)u.y=0;u.tint=u.tn||null;u.hlo=1;F_.push(u);continue}if(Math.sqrt(a*a+b*b)>HL.r+(u.hlo?-.25:.25)||nh>=HDN.hi){u.hlo=1;F_.push(u);continue}nh++}}V_.push(u)}G.mobs=V_}HL.dt=dt;try{f(dt)}finally{G.mobs=all}for(const L of Q_)crowdEnd(L);HL.on=0;if(!SLO.l)for(const d of G.drops)if(d.g){d.g.visible=Math.abs(d.x-H_.x)+Math.abs(d.z-H_.z)<(SLO.l?13:TOUCH?19:26);/* 내려앉은 것은 자리 셈을 멈춤 */if(d.t>=9&&!d.i.gold&&!d.hz){d.hz=1;d.g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})}}if(G.busy)hdWarm()}}
/* 먼 몸 한 마리를 바로 씀: 쏠림·바라보기·튕김 없이 자리와 동작만. 반 박자씩 걷는 것을 고르게 이음 */
function hdFast(){const A=HL.q;if(!A||!A.length)return;const dt=HL.dt,ks=1-Math.exp(-dt*16);for(const u of A){const C=TPL[u.k].c,L=C.lo;if(L.n>=L.cap)continue;let c=L.cl[u.an]||L.cl.idle;if(u.an_!==u.an||u.anR){if(u.r1!==undefined){u.r0f=u.r1;u.bl=.14}u.an_=u.an;u.at=c.lp?c.d*((u.u*.618)%1):0;u.anR=0}u.at+=dt*(u.anS||1);let p=u.at/c.d;if(c.lp)p-=Math.floor(p);else p=Math.min(.9999,p);const x=p*(c.lp?c.n:c.n-1),a=x|0,r0=c.o+a,r1=c.o+(c.lp?(a+1)%c.n:Math.min(c.n-1,a+1)),i=L.n++,o=i*4,F=L.aF.array,K=L.aC.array,M=L.im.array;u.r1=r0;if(u.bl>0){u.bl-=dt;F[o]=u.r0f;F[o+1]=r0;F[o+2]=1-Math.max(0,u.bl)/.14}else{F[o]=r0;F[o+1]=r1;F[o+2]=x-a}F[o+3]=u.sd===undefined?u.sd=Math.random():u.sd;
  let X=u.fx_,Z=u.fz_;if(u.ff!==HG.F-1||Math.abs(X-u.x)+Math.abs(Z-u.z)>1.6){X=u.x;Z=u.z}else{X+=(u.x-X)*ks;Z+=(u.z-Z)*ks}u.ff=HG.F;u.fx_=X;u.fz_=Z;
  const s=u.sc||1,sy=s*(u.sy||1),cs=Math.cos(u.ry||0)*s,sn=Math.sin(u.ry||0)*s,m=i*16;M[m]=cs;M[m+1]=0;M[m+2]=-sn;M[m+3]=0;M[m+4]=0;M[m+5]=sy;M[m+6]=0;M[m+7]=0;M[m+8]=sn;M[m+9]=0;M[m+10]=cs;M[m+11]=0;M[m+12]=X;M[m+13]=u.y||0;M[m+14]=Z;M[m+15]=1;const t=u.tint;if(t){K[o]=t[0];K[o+1]=t[1];K[o+2]=t[2];K[o+3]=t[3]}else K[o+3]=0;
  if(L.aM){const q=L.aM.array;if(q[o]||q[o+1]||q[o+2]||q[o+3]){q[o]=q[o+1]=q[o+2]=q[o+3]=0;L.aM.updateRange.offset=0;L.aM.updateRange.count=-1;L.aM.needsUpdate=true}}shdUnit(C,u)}
 for(const k of DKK){const C=TPL[k]&&TPL[k].c;if(C&&C.lo&&C.lo.n&&!CSEEN.has(C)){C.n=0;for(const q of C.ms){q.count=0;q.visible=false}C.g.visible=true}}}
{const f=sgDraw;sgDraw=function(dt){f(dt);HG.F=(HG.F||0)+1;if(hdIn(G.m))hdFast()}}
/* ── 여는 법 ── */
const hdUse=L=>{const s=L.find(i=>i.b==='qLeg'),t=L.find(i=>i.b==='tp'||i.b==='tpt'&&(i.qt===undefined||i.qt>0));return L.length===2&&s&&t?[s,t]:null};
const hdCan=()=>!G.town?'마을에서만 열 수 있습니다':G.c.done<G.c.diff?'이 난이도의 마지막 적을 쓰러뜨린 뒤에 열립니다':G.c.cowS===G.ses?'도깨비 장터는 한 방에 한 번만 열립니다. 나갔다가 다시 들어오면 또 열 수 있습니다':'';
/* 가위와 귀환 한 장을 쓰고 문을 엶. 새로 열면 지난 장터는 닫히고 새 판이 섬 */
function hdOpen(t){const H=G.H;G.c.cowS=G.ses;if(t&&t.b==='tpt'){if(t.qt!==undefined)t.qt--}
 if(G.tp&&G.tp.area==='cow')closeTP();for(const id in G.maps)for(const o of G.maps[id].objs.filter(o=>o.k==='portal'&&o.to==='cow')){if(o.m&&o.m.parent)o.m.parent.remove(o.m);G.maps[id].objs=G.maps[id].objs.filter(q=>q!==o)}
 if(G.maps.cow){freeMap(G.maps.cow);delete G.maps.cow}if(G.sv)delete G.sv.cow;if(G.td)delete G.td.cow;
 const p=G.m.free(H.x+2,H.z+2,5);addPortal(G.m,p.x,p.z,'cow',0xff3030);circle(p.x,p.z,2.6,0xff5038,1.6);sfx('portal');later(()=>sfx('curse',.5),.25);say('도깨비 장터로 가는 붉은 문이 열렸습니다',3.5,1);save()}
{const f=btn;btn=function(k,el){if(k!=='mix'||!G.c||UI.held||cubeBusy())return f(k,el);const C=G.c,u=hdUse(C.cube);if(!u)return f(k,el);const w=hdCan();if(w){say(w,3.4);return sfx('no')}
 const[s,t]=u;C.cube=[];HD_.auto=0;if(t.b==='tpt'){delete t.x;delete t.y}hdOpen(t);if(t.b==='tpt'&&!put(C.inv,t,10,0))put(C.cube,t,3,4);closePanels();ui('all');save()}}
/* 함의 도움말과 마을 사람의 귀띔 */
{const e=CUBE_HELP.find(q=>/엿장수/.test(q[0]));if(e){e[0]='엿장수의 가위 + 귀환 책(한 장) 또는 귀환 두루마리';e[1]='난이도를 끝낸 뒤 마을에서: 도깨비 수백이 모인 장터로 가는 붉은 문. 한 방에 한 번'}}
TKL.gamb0[2].push('돌장승 벌에 엿가위를 두고 왔습니다. 그 가위랑 귀환 두루마리를 함에 넣고 흔들면 도깨비 장터 문이 열린다던데, 저승 문지기가 눈 시퍼렇게 뜬 동안에는 어림없대요.');
TKL.smith0[2].push('달 밝은 밤이면 도깨비 수백이 모여 씨름을 한다오. 거기 임금이 엿장수 가위를 늘 차고 다닌다더구먼.');
TKL.smith3[2].push('산 놈들 세상에 있을 때는 밤마다 장터에서 씨름판을 벌였지! 큰일을 다 끝내거든 엿장수 가위를 들고 가 봐라. 떼로 덤빌 거다, 크하하!');
TKL.elder[2].push('모든 일이 끝나거든 엿장수의 가위를 귀환의 글과 함께 조화의 함에 넣어 보게. 어느 마을에서든 붉은 문이 열릴 걸세.');
/* ── 드나들기: 문을 연 마을로 돌아옴 ── */
{const f=enter;enter=async function(id,o={}){const c=G.c;if(G.busy||!c)return f(id,o);if(G.m)hdDie(1);
 if(id==='cow'){const h=AREA[c.home]&&AREA[c.home].kind==='town'?c.home:ACT[Math.min(4,c.act||0)].list[0],A=AREA.cow;A.back=h;A.act=AREA[h].act;if(G.maps.cow)for(const e of G.maps.cow.objs)if(e.k==='exit')e.to=h;HD_.rep=AD.on&&!AD.story?1:0;HD_.en++}
 if(AREA[id]&&AREA[id].kind==='town'&&o.from==='cow'&&G.maps[id]){const p=G.maps[id].objs.find(q=>q.k==='portal'&&q.to==='cow');if(p)o={x:p.x+1.6,z:p.z+1.6}}
 const r=await f(id,o);if(hdIn(G.m))hdCome();
 /* 새 버전으로 다시 열려 마을의 문이 사라졌어도, 아직 장터가 남아 있으면 다시 세움 */if(G.m&&G.town&&G.m.id===AREA.cow.back&&(G.maps.cow||G.sv&&G.sv.cow)&&!G.m.objs.some(q=>q.k==='portal'&&q.to==='cow')){const p=G.m.free(G.m.p0.x+2,G.m.p0.z-2,6);addPortal(G.m,p.x,p.z,'cow',0xff3030)}
 return r}}
/* ── 가위가 나오는 곳: 돌장승 벌(원래), 난이도의 마지막 적, 장터 임금 ── */
{const f=die;die=function(u,src){if(u.dead)return f(u,src);const x=u.x,z=u.z;f(u,src);if(!u.pet&&(u.su===HU&&hdIn(G.m)||u.boss&&u.k==='imugi')&&!hasIt('qLeg')&&!G.drops.some(d=>d.i.b==='qLeg'))dropAt(x,z,mkIt('qLeg'))}}
/* 관리자가 만든 최고 인물은 바로 해 볼 수 있게 가위를 갖고 시작 */
{const f=start;start=async function(c,d,rs){/* 셰이더마다 기록을 읽어 오느라 멈추는 것을 막음(만드는 곳에서는 잘못을 봐야 하므로 그대로) */if(R&&R.debug&&!/^(127\.|localhost)/.test(location.hostname))R.debug.checkShaderErrors=false;if(c.kit)kitChms(c);/* 새 버전으로 바뀌며 하던 자리에서 바로 이어지면 계정 쪽 손질(accKit)을 거치지 않으므로 여기서도 */if(c.kit===4||c.kit===5||!c.kit&&isAdm())kitS5(c);padFit(c);if(c.kit&&!['inv','cube'].some(k=>(c[k]||[]).some(i=>i.b==='qLeg')))put(c.inv,mkIt('qLeg'),10,0);return f(c,d,rs)}}
/* ── 자동 사냥: 몰고, 한가운데서 싸우고, 줍고, 다시 몸. 다 잡으면 새로 엶 ── */
const HD_={rep:0,m:null,auto:0,en:0};
function hdAuto(dt,f){const H=G.H,S=G.S,c=G.c,m=G.m;let a=HD_;if(a.m!==m||a.H!==H)Object.assign(a,{m,H,md:0,N:a.N||28,lo:1,t0:G.t,pT:0,k0:c.kills,kT:G.t,ck:0});
 const fight=()=>{const s=AD.story,r=AD.rb,q=AD.fm;AD.story=false;AD.rb=1;AD.fm=null;try{f(dt)}finally{AD.story=s;AD.rb=r;AD.fm=q}};
 if(H.dead)return f(dt);if(INP.l||INP.r||INP.hk>=0||INP.tb||INP.kj||INP.joy||H.joy||H.cmd&&!H.cmd.au||!$('pick').hidden||AD.yT>G.t)return fight();
 const hp=H.hp/S.mhp;let near=0,hug=0,aw=0,cx=0,cz=0;for(const u of G.act_)if(!u.dead&&u.wake&&!u.hdX){const d=dst(u,H);if(d<30)aw++,cx+=u.x,cz+=u.z;if(d<11)near++;if(d<2.6)hug++}if(aw){cx/=aw;cz/=aw}
 if(c.kills!==a.k0){a.k0=c.kills;a.kT=G.t;a.wk=0}/* 한참 쳐도 안 쓰러지는 몇 놈(속성이 안 통하는 센 놈)은 포기하고 지나감: 이것 때문에 끝없이 서 있던 적이 있음 */else if(a.md===1&&aw&&aw<6&&(a.wk=(a.wk||0)+dt)>25){a.wk=0;for(const u of G.act_)if(!u.dead&&u.wake&&dst(u,H)<30)u.hdX=1;a.md=0;AD.tg=null;H.cmd=null;return}
 if(a.md===1){a.lo=Math.min(a.lo,hp);if(!aw||aw<4&&G.t-a.kT>7&&G.t-a.fT>7){const w=G.drops.some(d=>!(d.aX>G.t)&&!d.i.gold&&bs(d.i).ty!=='pot'&&dst(d,H)<11&&adWant(d));if(!w||G.t-Math.max(a.kT,a.fT)>6){/* 지난 싸움이 쉬웠으면 더 많이, 위태로웠으면 덜 몲 */a.N=clamp(Math.round(a.N*(a.lo<.35?.6:a.lo>.6?1.25:1)),14,80);a.md=0;AD.tg=null}}return fight()}
 /* 몰기 */
 if(AD.pT<G.t&&(H.hp<S.mhp*.55||H.mp<S.mmp*.2)){const k=potPick();AD.pT=G.t+(k>=0?1.6:.6);if(k>=0)useBelt(k)}if((AD.mT||0)<G.t){AD.mT=G.t+1;adPots()}
 const go=()=>{a.md=1;a.lo=hp;a.fT=G.t;H.path=null;AD.tg=null};
 /* 몇 안 남았으면 남은 만큼만 모아도 싸움 */let al=0;for(const u of G.mobs)if(!u.dead&&!u.hdX)al++;const N=Math.min(a.N,Math.max(3,al*.6));if(near>=N||aw>=N*1.35||hug>=5||hp<.6&&aw>3||aw&&G.t-a.kT>45){go();return fight()}
 if((AD.tT-=dt)>0||H.act||H.stT>0)return;AD.tT=.15;if(!aw&&(H.hp<S.mhp*.7||H.mp<S.mmp*.35)){AD.st='쉬는 중';H.path=null;H.cmd=null;return}if(adBuff(H))return;if(!AD.story&&adOpen(0))return;
 adMap();let b=null,bv=1e9;for(const u of G.mobs){if(u.dead||u.hdX||(u.aX||0)>G.t)continue;const d=adD(u.x,u.z);if(d<0||u.wake&&dst(u,H)<30)continue;let v=d;if(aw){const l=Math.hypot(cx-H.x,cz-H.z)||1,e=dst(u,H)||1;v+=14*((u.x-H.x)*(cx-H.x)+(u.z-H.z)*(cz-H.z))/l/e}if(v<bv){bv=v;b=u}}
 if(b&&!(aw>8&&bv>70)){AD.st=aw?`모는 중 ${aw}마리`:'떼를 찾아가는 중';if(a.b!==b){a.b=b;a.bT=G.t+25}if(a.bT<G.t){b.aX=G.t+40;return}if(!H.path||a.pT<G.t){a.pT=G.t+.6;if(adTele()>=0){if(aw&&(a.hT||0)>G.t)return;a.hT=G.t+(aw?1.1:.15);a.pT=G.t+.1}if(!adGo(b.x,b.z))b.aX=G.t+20}return}
 if(aw){go();return fight()}
 /* 다 잡음: 상자를 열고, 파밍이면 새로 열고, 이야기면 마을로 */
 if(UI.open.size){AD.st='창을 닫으면 이어감';return}
 if(!AD.story&&adOpen(1))return;
 const key=c.cls===1||c.inv.some(i=>i.b==='key'),ch=m.objs.filter(o=>o.k==='chest'||o.k==='jar').sort((a,b)=>dst(a,H)-dst(b,H)).find(o=>!o.used&&(!o.lk||key)&&!((o.aX||0)>G.t)&&adD(o.x,o.z)>=0);if(ch){AD.st='상자로 가는 중';if(a.o!==ch){a.o=ch;a.oT=G.t+40}if(a.oT<G.t){ch.aX=1e9;return}a.ck=G.t;return adWalk(ch,()=>useObj(ch))}
 const w=G.drops.find(d=>!(d.aX>G.t)&&!d.i.gold&&bs(d.i).ty!=='pot'&&adWant(d)&&adD(d.x,d.z)>=0);if(w){AD.st='줍는 중';if(a.w!==w){a.w=w;a.wT=G.t+30}if(a.wT<G.t){w.aX=1e9;return}if(Math.hypot(w.x-H.x,w.z-H.z)<1.15){H.path=null;if(!adTake(w)){AD.full=G.t+30;w.aX=G.t+30}}else if(!H.path||a.pT<G.t){a.pT=G.t+.6;if(!adGo(w.x,w.z))w.aX=1e9}return}
 if(G.t-a.ck<1.5)return;if(!AD.story){/* 한 판을 비우면 새 방으로 나가 우두머리부터 다시 돎. 장터만 끝없이 되풀이하지 않음 */HD_.rep=0;hdSkip(0);AD.st='다음 사냥으로';adRoom()}else{const e=m.objs.find(o=>o.k==='exit');AD.st='마을로 가는 중';if(e)adWalk(e,()=>useObj(e))}}
/* 마을: 파밍이고 장터를 돌던 중이면 다시 염 */
function hdAgain(){const c=G.c,H=G.H,m=G.m,g=m.objs.find(o=>o.k==='portal'&&o.to==='cow');if(UI.open.size||H.dead||H.cmd&&!H.cmd.au||INP.joy||INP.l)return 0;
 if(g){AD.st='장터로 가는 중';if((HD_.gT||0)<G.t){HD_.gT=G.t+.4;if(dst(g,H)<1.7){H.path=null;usePortal(g)}else goTo(g.x,g.z)}return 1}
 if(hdCan()){HD_.rep=0;return 0}const s=c.inv.find(i=>i.b==='qLeg'),t=c.inv.find(i=>i.b==='tpt'&&i.qt>0)||c.inv.find(i=>i.b==='tp');if(!s||!t){HD_.rep=0;return 0}
 one1(c.inv,s);if(t.b==='tp')one1(c.inv,t);hdOpen(t);return 1}
{const f=adTick;adTick=function(dt){if(AD.on&&isAdm()&&G.m&&G.H&&G.c&&!G.busy&&!AD.rb){if(hdIn(G.m))return hdAuto(dt,f);if(G.town&&!AD.story){if(!HD_.rep&&hdDue()&&(!AD.fm||AD.fm.ses!==G.ses))hdPlan();if(HD_.rep){if(HD_.auto&&HD_.en>4){/* 네 번을 쓰러져 나왔으면 이번 차례는 거름 */HD_.rep=0;hdSkip(600)}else if(hdAgain())return;else if(HD_.auto&&!HD_.rep)hdSkip(600)}}}else if(!AD.on&&HD_.rep)HD_.rep=0;return f(dt)}}
/* ── 파밍 차례에 장터를 넣음: 우두머리 방을 둘 돌 때마다 한 판(처음 켰을 때는 하나 돌고 바로) ──
   여는 조건은 사람이 열 때와 같음(난이도를 끝냄, 가위, 귀환 한 장). 가위가 없으면 돌장승 벌에서 주워 오고, 귀환 글이 없으면 제값에 삼 */
const HDT={n:1,bad:0};
function hdSkip(s){HD_.auto=0;HDT.n=0;HDT.bad=s?performance.now()+s*1000:0}
const hdDue=()=>{const c=G.c;return HDT.n>=2&&HDT.bad<performance.now()&&c.done>=c.diff&&aLv(AREA.cow,c.diff)<=c.lv+6};
function hdPlan(){const c=G.c;let s=c.inv.find(i=>i.b==='qLeg');if(!s)for(const L of[c.cube,...c.stash]){const i=L.find(i=>i.b==='qLeg');if(!i)continue;const x=i.x,y=i.y;L.splice(L.indexOf(i),1);if(put(c.inv,i,10,0)){s=i;break}i.x=x;i.y=y;L.push(i);return hdSkip(600)}
 if(!s){if(!adPath('a4'))return hdSkip(600);/* 가위부터 */AD.fm={ses:G.ses,c:c.id,df:c.diff,to:'a4',t0:G.t,sc:1};return}
 if(!c.inv.some(i=>i.b==='tp'||i.b==='tpt'&&i.qt>0)){if(c.gold<BASE.tp.pr||!put(c.inv,mkIt('tp'),10,0))return hdSkip(600);c.gold-=BASE.tp.pr;ui('inv')}
 HD_.rep=1;HD_.auto=1;HD_.en=0}
{const f=adFarm;adFarm=function(){const R=AD.fm;if(!R||!R.sc||R.ses!==G.ses)return f();if(AD.rb)return true;const m=G.m,no=()=>{hdSkip(600);adRoom();return true};
  if(hasIt('qLeg')){if(!R.end)R.end=G.t+1;else if(R.end<G.t)adRoom();return true}if(G.t-R.t0>420)return no();if(m.A.id!=='a4')return f();
  const o=m.objs.find(q=>q.k==='qobj'&&q.it==='qLeg'&&!q.used);if(!o||(o.aX||0)>G.t)return no();AD.st='엿장수의 가위를 찾는 중';adWalk(o,()=>{useObj(o);if(!o.used)no()});return true}}
{const f=adRoom;adRoom=function(){const R=AD.fm;if(!AD.rb&&!G.busy&&G.c&&R&&!R.sc&&!hdIn(G.m))HDT.n++;return f()}}
/* ── 바닥의 무기와 방패는 점을 묶은 가벼운 모양으로 ──
   제 모양은 하나에 만 이천 점, 0.75MB 라 수백 가지가 쌓이면 휴대전화 메모리를 잡아먹음. 바닥에서는 손톱만 하므로 십분의 일로 줄이고, 제 모양은 새로 빚은 것이면 바로 놓아줌 */
const LGW=new Map();
function hdThin(g){const A=g.attributes,P=A.position.array,N=A.normal.array,K=A.wk.array,n=P.length/3,b=g.boundingBox,c=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)/56,M=new Map(),R=new Int32Array(n),O={},cnt=[];for(const k in A)O[k]=[];
 for(let i=0;i<n;i++){const x=Math.abs(N[i*3]),y=Math.abs(N[i*3+1]),z=Math.abs(N[i*3+2]),ax=x>y&&x>z?0:y>z?1:2,k=Math.round(P[i*3]/c)*1e6+Math.round(P[i*3+1]/c)*1e3+Math.round(P[i*3+2]/c)+'_'+(ax*2+(N[i*3+ax]<0?1:0))+'_'+K[i*4];let v=M.get(k);if(v===undefined){M.set(k,v=cnt.length);cnt.push(0);for(const q in A)for(let e=0;e<A[q].itemSize;e++)O[q].push(0)}cnt[v]++;R[i]=v;for(const q in A){const s=A[q].itemSize,a=A[q].array,o=O[q];for(let e=0;e<s;e++)o[v*s+e]+=a[i*s+e]}}
 const q=new T.BufferGeometry(),I=[],S=new Set();for(const k in A){const s=A[k].itemSize,a=Float32Array.from(O[k],(v,i)=>v/cnt[i/s|0]);if(k==='normal')for(let i=0;i<a.length;i+=3){const l=Math.hypot(a[i],a[i+1],a[i+2])||1;a[i]/=l;a[i+1]/=l;a[i+2]/=l}q.setAttribute(k,new T.BufferAttribute(a,s))}
 const x=g.index?g.index.array:null,m=x?x.length:n;for(let i=0;i<m;i+=3){const a=R[x?x[i]:i],b=R[x?x[i+1]:i+1],d=R[x?x[i+2]:i+2];if(a===b||b===d||a===d)continue;const h=[a,b,d].sort((p,q)=>p-q).join();if(S.has(h))continue;S.add(h);I.push(a,b,d)}q.setIndex(I);q.computeBoundingSphere();q.computeBoundingBox();return q}
const lgK=(i,b)=>[b.ty,b.ic,gradeOf(i),b.tw,wVar(b),wTone(i)].join();/* 아직 빚지 않은 모양은 싸움이 한창일 때 빚지 않고 몇 초 미룸(이름표는 바로 보임) */const lgWait=d=>{if(d.i.gold||!hdIn(G.m)&&!SLO.l)return false;const b=bs(d.i);if(b.cat!=='w'&&b.ty!=='shield'||LGW.has(lgK(d.i,b)))return false;d.wq=d.wq||G.t;return G.t-d.wq<(SLO.l?60:6)&&(SLO.l?(G.act_||[]).some(u=>u.wake&&!u.dead):(G.act_||[]).length>25)};
{const f=dropLow;dropLow=function(i,b){if(!hdIn(G.m)&&!SLO.l||i.gold||!b||b.cat!=='w'&&b.ty!=='shield')return f(i,b);const k=lgK(i,b);let t=LGW.get(k);if(t===undefined){const h=new Set(Object.keys(WG));t=f(i,b);if(t)t.traverse(o=>{const g=o.isMesh&&o.geometry;if(!g||!g.attributes.wk)return;o.geometry=hdThin(g);for(const q in WG)if(!h.has(q)&&WG[q]&&WG[q].g===g){delete WG[q];g.dispose()}});LGW.set(k,t||null)}return t?t.clone():null}}
/* ── 떨어진 물건의 모양은 한 장면에 조금씩 만듦(처음 보는 무기 한 벌을 빚는 데 20ms 가 듦) ── */
const DQ_=[];{const f=dropMesh;dropMesh=function(d){if(!d.i.gold||G.busy)DQ_.push(d);else f(d)};const g=dropTick;dropTick=function(dt){if(DQ_.length){const t=performance.now();let n=DQ_.length;do{const d=DQ_.shift();if(!d.gone&&lgWait(d)){DQ_.push(d);continue}if(!d.gone&&!d.g&&G.drops.includes(d)){f(d);/* 떼 사냥터에서는 물건마다 깔던 그늘 한 장을 뺌(그리는 횟수가 절반) */if(d.g&&hdIn(G.m)&&!d.i.gold)for(const q of d.g.children.slice())if(q.material===shM_)d.g.remove(q)}}while(--n>0&&DQ_.length&&performance.now()-t<2.5)}return g(dt)}}/* ── 가림막이 내려와 있는 동안 처음 그리는 값을 미리 치름: 온 몸과 성긴 몸을 한 번 그리고(그림·뼈·셰이더가 올라감), 떨어질 만한 무기·방패를 미리 빚음 ── */
function hdWarm(){const L=[];for(const k of DKK){const C=TPL[k]&&TPL[k].c;for(const Z of C?[C,C.lo]:[])if(Z)for(const s of Z.ms){L.push([s,s.visible,s.count]);s.visible=true;s.count=Math.max(1,s.count)}}try{R.compile(sc,cam);gRender();gRender()}catch(e){console.warn('장터 미리 그리기',e)}for(const[s,v,n]of L){s.visible=v;s.count=n}hdWarmSk();hdWarmIt(1600)}
/* 든 기술을 가림막 뒤에서 한 번씩 써 봄: 처음 쓰는 순간 셰이더를 짓느라 멈추던 것(PC 에서도 0.1~0.6초)을 미리 치름. 기술마다 한 번만(싸움터에 들어설 때마다 새로 든 기술만) */
const HWS={};function hdWarmSk(){const c=G.c,H=G.H,m=G.m;if(!H||!H.o||H.dead||!m)return;
  const L=[...new Set([c.L,c.R,...Object.values(c.hot)])].filter(i=>Number.isInteger(i)&&i>=0&&G.S.sk[i]>0&&!HWS[c.cls+'_'+i]).filter(i=>{const s=HERO[c.cls].sk[i];return s&&!s.ps&&!/aura|buff|summ|shift|tele|leap|rush|corpse|cry|dash|charge/.test(s.k)});if(!L.length)return;for(const i of L)HWS[c.cls+'_'+i]=1;const sv={mobs:G.mobs,drops:G.drops,act:G.act_,fr:G.fr_,kills:c.kills,xp:c.xp,hp:H.hp,mp:H.mp,x:H.x,z:H.z,ry:H.ry,iv:H.iv,vs:AU.vs,ad:AD.on,pets:G.pets,sh:G.shake};let u=null;
 try{AU.vs=0;AD.on=0;G.pets=[];const p=m.free(H.x+2.5,H.z-2.5,4);u=mkMob('fallenw',p.x,p.z,aLv(m.A,c.diff));u.nod=u.noxp=1;u.hp=u.mhp=1e9;u.pk=0;G.mobs=m.mobs=[u];G.drops=[];G.act_=[u];G.fr_=[H];H.iv=99;
  for(const i of L){H.mp=G.S.mmp;try{castSk(HERO[c.cls].sk[i],G.S.sk[i],H,u.x,u.z,u)}catch(e){}for(let k=0;k<5;k++){skTick(.07);misTick(.07);if(k<1)hurt(u,{phys:9},H,{quiet:1});fxTick(.07);if(k===0||k===2||k===4)gRender()}}
  /* 떨어지고 터지는 뒷모습까지 그려 봄 */for(let k=0;k<7;k++){skTick(.2);misTick(.2);fxTick(.2);gRender()}}catch(e){console.warn('기술 미리 써 보기',e)}
 finally{if(u){u.dead=1;u.used=1}clrField();G.mobs=m.mobs=sv.mobs;G.drops=m.drops=sv.drops;G.act_=sv.act;G.fr_=sv.fr;G.pets=sv.pets;c.kills=sv.kills;c.xp=sv.xp;Object.assign(H,{hp:sv.hp,mp:sv.mp,x:sv.x,z:sv.z,ry:sv.ry,iv:sv.iv,cmd:null,act:null});AU.vs=sv.vs;AD.on=sv.ad;G.shake=sv.sh||0;HQ.L.length=0}}
function hdWarmIt(ms){const t=performance.now(),l=aLv(AREA.cow,G.c.diff);/* 이백 마리째 새 모양이 없으면 그만 */let last=0;const ct=()=>LGW.size;let c0=ct();for(let n=0;n<2500&&n-last<200&&performance.now()-t<ms;n++,n%20||ct()===c0||(c0=ct(),last=n))for(const i of dropFor(l,'n',0,1)){if(i.gold)continue;const b=bs(i);if(/^[wa]$/.test(b.cat))try{dropLow(i,b)}catch(e){}}}
/* ── 장면이 길어지면 온 모습부터 줄임(마릿수는 그대로), 짧아지면 천천히 되돌림 ── */
let hgT=0;{const f=govern;govern=function(raw){if(hdIn(G.m)&&(hgT-=raw)<0){hgT=.8;const ms=PR.ms;if(ms>20&&HDN.hi>4)HDN.hi=Math.max(4,Math.round(HDN.hi*.75));else if(ms<15&&HDN.hi<HDN.hi0)HDN.hi++}return f(raw)}}