'use strict';
/* 주인공 기술의 흐름: 모임 → 나감 → 날아감 → 맞음 → 남음. 보이는 것만 더하고 피해·판정·때는 건드리지 않음.
   재료는 g_vfx.js. 기술마다 따로 꾸미려면 여기를 고치지 말고 VFX.def 로 적음(_v/vfx_guide.md) */
const ixHand=(f=.5,y=1.35)=>{const H=G.H,h=CST.hand(f,y);/* 술법 몸짓 중이면 참 손자리(g_cast.js) */if(h)return h;return[H.x+Math.sin(H.ry)*f,y,H.z+Math.cos(H.ry)*f]},shk=v=>{G.shake=Math.max(G.shake||0,v)};
/* 기술이 어느 재료로 보일지: 빛깔이 누런 혼 기술과 죽은 것을 벌하는 기술은 빛(holy) */
const elS=s=>{if(!s)return'phys';const h=s.col?VFX.elOf(s.col):'';if(EC[s.e]&&s.e!=='phys')return s.undead||s.e==='mag'&&(h==='holy'||G.c&&HERO[G.c.cls].id==='pal')?'holy':s.e;return h||'phys'};
/* f 를 부르는 동안 지금 쓰는 기술을 알려 줌. 표에 solo 가 있으면 원래 모습을 감춤 */
const withSk=(s,f)=>{const a=VFX.sk,b=VFX.mu;VFX.sk=s;if(s&&s.vx&&s.vx.solo)VFX.mu=1;try{return f()}finally{VFX.sk=a;VFX.mu=b}},hush=f=>{const b=VFX.mu;VFX.mu=1;try{return f()}finally{VFX.mu=b}};
/* 꿰뚫음: 땅에서 얼음 창이 엇갈려 솟아 몸을 뚫고 나옴. 피가 솟고 아주 잠깐 멎음 */
const IMP={t:-9,n:0};function impale(u){if(G.t-IMP.t>.12){IMP.t=G.t;IMP.n=0}if(IMP.n>=(Q<1?2:4)||G.t-(u.imT||-9)<.35)return;IMP.n++;u.imT=G.t;const s=Math.min(1.9,u.sc||1),x=u.x,z=u.z,a0=rf(0,TAU),n=Q<1?3:4;for(let i=0;i<n;i++){const a=a0+i*2.3,tl=i?rf(.38,.62):rf(.05,.16),h=(i?rf(1.6,2.2):2.5)*s,d=Math.sin(tl)*h*.45;VFX.spike(x-Math.sin(a)*d,z-Math.cos(a)*d,{h,w:.15*h,a,tl,life:1,d:i*.02})}
 const bc=bcOf(u);if(bc)VFX.drops(x,1*s,z,{n:12,v:4,up:1.7,c:bc,w:.036});VFX.decal('crack',x,z,{r:1.1*s,c:0xbfe6ff,glow:.4,life:1.6});G.slow=Math.max(G.slow||0,.05);shk(.12);sfx('z_pierce',.9,u)}
/* ── 날아가는 것 ── */
/* 회오리: 밑은 좁고 위는 넓게, 흙먼지가 감겨 오르고 잔돌과 잎이 딸려 돎 */
function swirl(x,z,R_,H_,vx=0,vz=0){const y0=hgt(x,z);VFX.swirl(x,z,R_,H_,{vx,vz,n:Q<1?3:6});
 if(Math.random()<.4){const a=rf(0,TAU),r=R_*rf(.3,1),h=rf(.1,H_*.8),p={n:1,a:Math.atan2(-Math.sin(a)+vx*.12,Math.cos(a)+vz*.12),wd:.1,v:6,up:.5};Math.random()<.6?VFX.frag(x+Math.cos(a)*r,y0+h,z+Math.sin(a)*r,{...p,mat:1,s:.05,life:.6}):VFX.paper(x+Math.cos(a)*r,y0+h,z+Math.sin(a)*r,{n:1,kd:'leaf',s:.07,v:3,up:2,life:.7})}
 if(Math.random()<.25)VFX.dust(x,z,{r:.45*R_+.2,n:2})}
/* 결정 여럿을 모형 하나로 합침: 조각 하나에 그리기 한 번 */
const cryMerge=L=>{const g=new T.BufferGeometry(),s=cryG.index?cryG.toNonIndexed():cryG,n=s.attributes.position.count,o={};for(const k in s.attributes)o[k]=new Float32Array(n*L.length*s.attributes[k].itemSize);const v=new T.Vector3(),N=new T.Matrix3();L.forEach((q,i)=>{q.updateMatrix();N.getNormalMatrix(q.matrix);for(const k in o){const a=s.attributes[k],z=a.itemSize,b=i*n*z;if(k==='position'||k==='normal')for(let j=0;j<n;j++){v.fromBufferAttribute(a,j);k==='position'?v.applyMatrix4(q.matrix):v.applyMatrix3(N).normalize();v.toArray(o[k],b+j*3)}else for(let j=0;j<n*z;j++)o[k][b+j]=a.array[j]}});for(const k in o)g.setAttribute(k,new T.BufferAttribute(o[k],s.attributes[k].itemSize));return g};
const shardM=()=>{const L=[];if(!shardM.g){for(let i=0;i<4;i++){const q=new T.Object3D(),a=i*2.09,r=i?.06:0,s=i?.62:1;q.rotation.x=1.571;q.scale.set(.2*s,1.05*s,.2*s);q.position.set(Math.cos(a)*r,Math.sin(a)*r,i?-.5:-.42);if(i){q.rotation.x+=Math.sin(a)*.22;q.rotation.z=-Math.cos(a)*.22}L.push(q)}shardM.g=cryMerge(L)}const g=new T.Mesh(shardM.g,VFX.iceM),o=new T.Group();g.layers.enable(1);g.scale.setScalar(3.9);o.add(g);return o};
trailP=function(){};
/* 가장 새로 쏜 것이 땅과 둘레를 비춤 (있는 빛 두 개를 나눠 씀) */
const ixNoQ=new T.Object3D();
const ixLit=(x,y,z,c,i)=>{const l=lights[(li+1)%2];if(l.intensity>i*1.6)return;l.color.set(c);l.position.set(x,y+.5,z);l.intensity=i;l.userData.d=i/.22};
{const f=missile;missile=function(o){const mine=o.src===G.H&&!o.quiet,sk=o.src===G.H?VFX.sk:null;if(mine&&o.e==='cold'&&!o.look&&!o.arrow&&!o.lob){o.look='shard';o.size=(o.size||.2)*1.28}const m=f(o);if(sk){m.sk=sk;m.o={...m.o,sk}}/* 내 것은 몸통까지 새 재료로. 적의 것은 몰려도 꼭 보이도록 몸통을 남김 */if(!m.look&&!m.arrow&&m.e){if(m.side===0||o.src===G.H){m.q.visible=false;/* 감춘 몸통은 곧 다른 것(적의 것)이 가져다 쓰므로 손을 뗌 */m.q=ixNoQ}else m.q.scale.multiplyScalar(.62)}
 if(sk&&VFX.do(sk,'mis',m))return m;const t=m.tick,own=sk&&sk.vx&&sk.vx.tick;
 if(m.look==='rock'&&m.e==='fire')m.q.traverse(q=>{if(q.isMesh)q.material=VFX.rockM});if(m.look==='wind'){/* 천 조각 같던 통 대신 도는 먼지 */m.q.visible=false;m.tick=(m,dt)=>{hush(()=>t&&t(m,dt));m.vq=(m.vq||0)+dt;if(m.vq<.03)return;m.vq=0;swirl(m.x,m.z,m.size>1?1.5:.85,m.size>1?3.4:1.9,m.vx,m.vz)};return m}
 if(own||(m.quiet?m.e&&!sk&&!m.look&&!m.notrail&&Math.random()<.6:m.e||!m.notrail))m.tick=(m,dt)=>{if(t)t(m,dt);if(own&&VFX.do(sk,'tick',m,dt))return;VFX.trail(m,dt);if(m.side===0&&m.e&&(m.lq=(m.lq||0)-dt)<=0){m.lq=.05;ixLit(m.x,m.y,m.z,m.c,m.arrow?1.5:2.2)}};
 if(m.src===G.H&&m.ks&&m.e==='cold'&&m.size>.4)try{orbFx(m)}catch(x){fxErr(x)}return m}}
/* 벽이나 땅에 맞음 */
hitFx=function(m,x,z){if(m.sk&&VFX.do(m.sk,'land',m,x,z)||m.quiet)return;try{const e=m.e&&m.e!=='phys'?(m.sk&&elS(m.sk)==='holy'?'holy':m.e):'phys',a=Math.atan2(m.vx,m.vz);if(!fxOk(.5))return;VFX.hit(e,x,m.y,z,a+3.14,e==='phys'?.8:.75);if(e==='phys')VFX.frag(x,m.y,z,{n:2,mat:1,a:a+3.14,v:2.5,s:.05});else{land(e,x,z,.75);VFX.light(x,m.y+.4,z,VFX.EN[e].l,4,.22)}}catch(e){fxErr(e)}};
/* 얼음 구슬: 가시 돋친 결정이 돌며 나아가고 지나간 길에 서릿발이 솟음 */
function orbFx(m){const g=orbFx.g||(orbFx.g=(()=>{const L=[];for(let i=0;i<14;i++){const q=new T.Object3D(),y=1-2*(i+.5)/14,a=i*2.4,s=Math.sqrt(1-y*y),d=V(Math.cos(a)*s,y,Math.sin(a)*s);q.quaternion.setFromUnitVectors(V(0,1,0),d);q.position.copy(d).multiplyScalar(.2);q.scale.set(.3,rf(.7,1),.3);L.push(q)}const g=new T.Mesh(cryMerge(L),VFX.iceM);g.layers.enable(1);g.renderOrder=9;g.visible=false;sc.add(g);return g})());g.visible=true;g.own=m;g.position.set(m.x,1.25,m.z);
 let n=0,t=0;const f=m.tick,e=m.end,off=()=>{if(g.own===m){g.visible=false;g.own=null}};later(off,m.life+.3);m.tick=(m,dt)=>{f&&f(m,dt);t+=dt;if(g.own===m){g.position.set(m.x,1.25+Math.sin(t*9)*.07,m.z);g.rotation.y+=dt*13;g.rotation.x+=dt*5;g.scale.setScalar(Math.min(1.25,.4+t*5)+.07*Math.sin(t*26))}if((n-=dt)<=0){n=.075;const a=Math.atan2(m.vx,m.vz);for(const s of[1,-1]){const h=Math.random()<.3?rf(1.1,1.7):rf(.45,.9);VFX.spike(m.x+Math.cos(a)*s*rf(.1,.85)+rf(-.2,.2),m.z-Math.sin(a)*s*rf(.1,.85)+rf(-.2,.2),{h,a:a+s*rf(.5,2.2),tl:rf(.15,.6),life:rf(.8,1.2)})};VFX.smoke(m.x,.35,m.z,{n:1,s:1.2,v:1,c:0xc8dcea,al:.35,up:0,life:1});VFX.decal('frost',m.x,m.z,{r:.95,glow:.3,life:2.4,al:.7});VFX.light(m.x,1.6,m.z,0x6fb8ff,3.5,.16)}};
 m.end=m=>{off();hush(()=>e&&e(m));try{VFX.blast('cold',m.x,1,m.z,3.2);VFX.light(m.x,2,m.z,0x9fdcff,10,.4);shk(.4);SX.b.z_iceb&&sfx('z_iceb',1.2,m)}catch(x){fxErr(x)}}}
/* ── 터짐·고리·운석·남는 것 ── */
iceBurst=function(x,z,r){VFX.blast('cold',x,.7,z,r)};
{const f=boom;boom=function(s,l,x,z,not){withSk(s,()=>hush(()=>f(s,l,x,z,not)));try{if(VFX.do(s,'boom',s,l,x,z))return;const r=s.aoe||2;if(s.burst)VFX.strike(x,z,.9);else VFX.blast(elS(s),x,.7,z,r);shk(Math.min(.26,.08+r*.05))}catch(e){fxErr(e)}}}
{const f=ringNova;ringNova=function(x,z,R_,e,g,o={}){const s=VFX.sk,T_=R_/(o.sp||22);hush(()=>f(x,z,R_,e,g,o));const q=fx[fx.length-1],u=q&&q.upd;if(u)q.upd=(m,k,dt)=>{const a=VFX.sk;VFX.sk=s;try{hush(()=>u(m,k,dt))}finally{VFX.sk=a}};try{if(s&&VFX.do(s,'nova',x,z,R_,T_,e))return;VFX.nova(o.c&&VFX.elOf(o.c)==='holy'?'holy':e,x,z,R_,T_);shk(.2)}catch(x_){fxErr(x_)}}}
{const f=meteor;meteor=function(s,l,x,z){withSk(s,()=>f(s,l,x,z));try{if(VFX.do(s,'meteor',s,l,x,z))return;const r=s.aoe||4;later(()=>{if(!G.m)return;for(let i=0;i<5;i++)VFX.rift('fire',x,z,i*1.257+rf(-.2,.2),r*1.05);VFX.frag(x,.5,z,{n:16,mat:3,v:9,up:1.1,s:.16,life:1.4});VFX.shock(x,1,z,r*1.7,1.2);VFX.light(x,3,z,0xff9040,10,.6);shk(.6)},.56)}catch(e){fxErr(e)}}}
{const f=addField;addField=function(o){const r=hush(()=>f(o));if(VFX.sk)r.sk=VFX.sk;return r}}
{const f=fldTick;fldTick=function(dt){hush(()=>f(dt));for(const q of G.fld)if(!(q.sk&&VFX.do(q.sk,'field',q,dt)))VFX.field(q,dt)}}
/* 눈보라·불비 */
shard=(x,z)=>{if(!G.m.at(x,z))return;VFX.dart(x+1.6,8,z-1,-1.6/.24,-8/.24,1/.24,.24,{h:1.1});later(()=>VFX.hit('cold',x,.25,z,rf(0,TAU),.5),.24)};
{const f=stormTick;stormTick=function(dt){f(dt);try{if(G.orbK==='wind'&&G.orb){G.orb.visible=false;if((G.orbV=(G.orbV||0)-dt)<=0){G.orbV=.1;swirl(G.H.x,G.H.z,1.15,1.5)}}for(const q of G.storms){const s=q.s;q.zz=(q.zz||0)-dt;if(q.zz>0||VFX.do(s,'storm',q,dt))continue;const a=rf(0,TAU),r=Math.sqrt(Math.random())*q.r,X=q.x+Math.cos(a)*r,Z=q.z+Math.sin(a)*r;if(!G.m.at(X,Z))continue;
 if(s.style==='blizz'){q.zz=Q<1?.24:.14;const h=rf(1.7,2.8);VFX.dart(X+2.2,10,Z-1.4,-2.2/.2,-10/.2,1.4/.2,.2,{h,w:h*.11});later(()=>{if(!G.m)return;VFX.spikes(X,Z,{r:.7,n:Q<1?2:4,h:rf(.8,1.2),life:.9,sp:.03});VFX.frag(X,.3,Z,{n:5,v:4,s:.07});VFX.smoke(X,.25,Z,{n:2,v:1.8,s:1.1,c:0xc8dcea,al:.35,up:.1,life:1.1});VFX.decal('frost',X,Z,{r:1.2,glow:.35,life:3})},.2)}
 else{q.zz=Q<1?.45:.26;VFX.column('fire',X,Z,.5,rf(2.2,3.4))}}}catch(x){fxErr(x)}}}
/* ── 모임 ── 기를 모으는 동안 손에 속성이 맺힘 */
function ixGather(s,T_){const e=elS(s),n=Math.max(3,Math.ceil(6*Q)),a=G.H.act;if(VFX.do(s,'gather',s,T_))return;for(let i=0;i<n;i++)later(()=>{const H=G.H;if(H.dead||H.act!==a)return;const[x,y,z]=ixHand(.48,1.32),k=(i+1)/n;VFX.gather(e,x,y,z,k);ixLit(x,y,z,VFX.EN[e].l,.8+k*1.8)},Math.max(.01,T_*.3*i/n))}
/* 소환한 것마다 제 모습에 맞는 나타남 */
function ixSummon(s,x,z){const y=hgt(x,z),m=s.mon||(s.do==='skel'||s.do==='mage'||s.do==='revive'?'bone':''),c=s.col||0x9fb0ff;
 if(m==='raven'){VFX.smoke(x,y+.6,z,{n:5,r:.4,v:1,s:1,c:0x17141c,al:.8,up:1.2,life:.9});VFX.paper(x,y+.8,z,{n:10,kd:'feat',c:0x201c28,s:.12,v:2.6,up:1.8})}
 else if(/vine|oak/i.test(m)){VFX.dust(x,z,{r:.9,n:6});VFX.frag(x,y+.1,z,{n:7,mat:1,v:3.4,s:.08});VFX.decal('crack',x,z,{r:1.1,c:0x86b050,glow:.3,life:3});VFX.paper(x,y+.3,z,{n:9,kd:'leaf',c:0x66823a,s:.1,v:1.8,up:2.4,life:1.7})}
 else if(/wolf|bear/i.test(m)){VFX.smoke(x,y+.4,z,{n:5,r:.6,v:.8,s:1.1,c:0x8d98a6,al:.55,up:.6,life:1});VFX.wisp(x,y,z,{n:4,r:.6,s:1.1,c:0xa8c8e8,up:1.2});VFX.dust(x,z,{r:.9,n:5})}
 else if(/^g[A-Z]/.test(m)){VFX.dust(x,z,{r:1.5,n:9});VFX.decal('crack',x,z,{r:1.7,c:m==='gFire'?0xff7a20:0xffb060,glow:.5,life:4});VFX.frag(x,y+.1,z,{n:14,mat:m==='gFire'?3:1,v:5,up:1.5,s:.15});VFX.shock(x,.3,z,2,.5)}
 else if(m==='bone'){VFX.decal('crack',x,z,{r:1.2,c:0x70d8a0,glow:.9,life:2.6});VFX.frag(x,y+.1,z,{n:10,mat:2,v:3.6,up:1.6,s:.085});VFX.fire(x,y,z,{n:4,r:.5,s:.8,c:0x60d098,life:.8});VFX.smoke(x,y+.3,z,{n:3,r:.5,s:1,c:0x2a3030,al:.55,up:.9})}
 else{VFX.column('mag',x,z,.8,3,{c});VFX.smoke(x,y+.4,z,{n:3,r:.5,s:1.1,c:0x1c1a22,al:.6,up:.8})}}
/* ── 나감 ── */
function ixCast(s,l,H,x,z,tg,cp,x0,z0){const k=s.k,e=elS(s),N=VFX.EN[e],c=s.col||N.c,a=Math.atan2(x-x0,z-z0),[X,Y,Z]=ixHand(.62,1.3);
 if(s.rapid){if(k==='cone'){if(e==='fire'){VFX.jet(X,1.15,Z,a,{n:2,v:13,s:1.05,life:.52,wd:.2});if(Math.random()<.5)VFX.sparks(X,1.1,Z,{n:2,a,wd:.3,v:13,up:.1,g:2});if(Math.random()<.35)VFX.smoke(X+Math.sin(a)*3.4,1.4,Z+Math.cos(a)*3.4,{s:1.2,a,v:2,c:0x332b26,al:.35,life:1});if(Math.random()<.2)VFX.decal('scorch',X+Math.sin(a)*rf(1,4),Z+Math.cos(a)*rf(1,4),{r:.8,glow:.7,life:2.5})}
   else{VFX.smoke(X,1.1,Z,{n:2,a,wd:.2,v:12,s:1.3,c:0xc8dcea,al:.45,up:0,life:.6,drag:1.7});VFX.frag(X,1.1,Z,{n:1.5,a,wd:.22,v:12,up:.05,s:.05,life:.5});if(Math.random()<.2)VFX.decal('frost',X+Math.sin(a)*rf(1,4),Z+Math.cos(a)*rf(1,4),{r:.9,glow:.3,life:2.5})}ixLit(H.x+Math.sin(a)*2.4,1,H.z+Math.cos(a)*2.4,N.l,2.8)}else VFX.line(X,Y,Z,X+Math.sin(a)*1.6,Y,Z+Math.cos(a)*1.6,{w:.05,al:.5,life:.12});return}
 if(/^(proj|cbolt|orb|chain|line|boomer|aim)$/.test(k)){VFX.cast(e,X,Y,Z,a,s.aoe||s.boulder||k==='orb'||k==='line'?1.35:1);if(s.bone){VFX.frag(X,1.1,Z,{n:6,mat:2,a,wd:.5,v:6,up:.4,s:.06});VFX.smoke(X,1,Z,{n:2,a,v:2,s:.8,c:0x2c2a30,al:.5})}if(s.boulder)shk(.12);
  if(k==='line'){const L=Math.min(9,rOf(s,l)*.8);VFX.rift('ltn',H.x,H.z,a,L);VFX.shock(X,1.2,Z,2,.5);shk(.24)}else if(k==='chain'&&tg)VFX.strike(tg.x,tg.z,.75);
  else if(s.sky){VFX.shaft(x,z,{r:1.5,h:9,c:0xffe8b0,life:1});VFX.blast('holy',x,.8,z,1.7);shk(.36)}else if(k==='aim'&&tg){VFX.line(X,Y,Z,tg.x,1.1,tg.z,{w:.12,c,life:.22});VFX.hit(e,tg.x,1.1,tg.z,a,1.1);VFX.shock(tg.x,1.1,tg.z,1.3,.5);shk(.12)}}
 else if(k==='buff'){if(s.party)return ixShout(s,H,c);if(e==='cold'||s.id==='carm'){const n=Q<1?7:11;for(let i=0;i<n;i++){const b=i/n*TAU;VFX.spike(H.x+Math.sin(b)*1.05,H.z+Math.cos(b)*1.05,{h:rf(1,1.7),a:b,tl:.32,d:i*.014,life:.95})}VFX.decal('frost',H.x,H.z,{r:1.9,glow:.5,life:3.5});VFX.smoke(H.x,.3,H.z,{n:6,v:2.6,s:1.3,c:0xc8dcea,al:.4,up:.1})}
   else if(s.id==='bone'){VFX.frag(H.x,.3,H.z,{n:12,mat:2,v:2.8,up:2,s:.1});VFX.dust(H.x,H.z,{r:1,n:6})}else{VFX.column(e==='phys'?'holy':e,H.x,H.z,.85,3,{c});if(e==='phys')VFX.dust(H.x,H.z,{r:.9,n:5})}VFX.ring(H.x,H.z,{r:2.4,c,life:.45});shk(.12)}
 else if(k==='cry')ixShout(s,H,c);
 else if(k==='curse'){const R_=Math.min(6,rOf(s,l)),n=Q<1?6:10;VFX.decal('haze',x,z,{r:R_*1.1,c,glow:.8,life:1.5});for(let i=0;i<n;i++){const b=i/n*TAU+rf(-.2,.2),r=R_*rf(.55,.95),X_=x+Math.sin(b)*r,Z_=z+Math.cos(b)*r;VFX.wisp(X_,hgt(X_,Z_),Z_,{n:1,s:1.5,c,up:1.1,life:1.1,d:i*.025});if(i%2)VFX.smoke(X_,.3,Z_,{n:1,s:1.5,c:0x17141c,al:.55,up:.9,life:1.4,d:i*.025})}VFX.paper(X,Y,Z,{n:3,v:1.2})}
 else if(k==='summon'){const p=G.pets[G.pets.length-1];if(p)ixSummon(s,p.x,p.z);shk(.12)}
 else if(k==='corpse'&&cp){if(s.do==='explode'){VFX.drops(cp.x,.5,cp.z,{n:26,v:8,up:1,c:0x6a0806,w:.05});VFX.decal('blood',cp.x,cp.z,{r:2.6,c:0x6a0806,life:12});VFX.frag(cp.x,.5,cp.z,{n:12,mat:2,v:7,s:.11})}else if(s.do==='poison')VFX.blast('pois',cp.x,.5,cp.z,2.8);else if(s.do==='potion'||s.do==='item')VFX.dust(cp.x,cp.z,{r:.5,n:4});else ixSummon(s,cp.x,cp.z)}
 else if(k==='shift'){VFX.smoke(H.x,.6,H.z,{n:7,r:.5,v:1.4,s:1.5,c:0x3a342e,al:.75,up:.7});VFX.paper(H.x,.6,H.z,{n:8,kd:'leaf',c:0x6c7440,v:2.2,up:2});VFX.ring(H.x,H.z,{r:2.4,c:0xd8c0a0});VFX.dust(H.x,H.z,{r:1.2,n:6});shk(.16)}
 else if(k==='trap'&&!s.hydra){VFX.dust(x,z,{r:.5,n:4});VFX.sparks(x,.5,z,{n:8,v:4,c:N.sp})}
 else if(k==='field')VFX.blast(e,x,.4,z,rOf(s,l)*.7);
 else if(k==='aoe'){VFX.blast(e,x,.9,z,rOf(s,l)*.7,{c});for(let i=0;i<5;i++)VFX.rift(e,x,z,i*1.257,rOf(s,l)*.9);shk(.3)}
 else if(k==='static'){VFX.nova('ltn',H.x,H.z,rOf(s,l)*.8,.22);VFX.strike(H.x,H.z,.8);shk(.22)}
 else if(k==='cone'){for(const w of[-.35,0,.35])VFX.rift(e,H.x,H.z,a+w,w?4.4:5.6);VFX.shock(X,.4,Z,3,.9);shk(.35)}
 else if(k==='wall'){const b=a+1.571;if(!s.fire)for(let i=-3;i<=3;i++){const X_=x+Math.sin(b)*i*.85,Z_=z+Math.cos(b)*i*.85;if(G.m.at(X_,Z_)){const d=Math.abs(i)*.035;VFX.dust(X_,Z_,{r:.7,n:3,d});VFX.frag(X_,.2,Z_,{n:3,mat:2,v:3.6,up:1.4,s:.09,d})}}else VFX.cast('fire',X,Y,Z,a,1.2);shk(.2)}
 else if(k==='tele'){for(const[q,w]of[[x0,z0],[H.x,H.z]]){for(let i=0;i<4;i++){const b=i*1.571+rf(-.5,.5);VFX.bolt(q,1,w,q+Math.sin(b)*1.3,rf(.1,2.2),w+Math.cos(b)*1.3,{w:.08,jag:.15,life:.22})}VFX.smoke(q,.8,w,{n:3,r:.3,v:1,s:1.1,c:0x5a5f78,al:.55,up:.5,life:.8});VFX.sparks(q,1,w,{n:12,v:6,c:0xcfe0ff,life:.4});VFX.decal('scorch',q,w,{r:.9,glow:.3,life:3});VFX.shock(q,1,w,1.5,.8)}}
 else if(k==='rain')VFX.decal('haze',x,z,{r:rOf(s,l)*1.05,c:N.c,glow:.5,life:1.4});
 else if(k==='hammer')VFX.cast('holy',X,Y,Z,a,.9)}
/* 함성: 몸에서 공기가 밀려 나가고 흙이 뜀 */
function ixShout(s,H,c){const r=s.k==='cry'?5:6;VFX.shock(H.x,1.3,H.z,r,1.2);VFX.ring(H.x,H.z,{r,c:VFX.dustC(),glow:.15,life:.55});VFX.ring(H.x,H.z,{r:r*.8,c,glow:.6,life:.5,d:.09});VFX.dust(H.x,H.z,{r:1.9,n:11});VFX.frag(H.x,.1,H.z,{n:9,mat:1,v:5,up:.8,s:.07});VFX.air(H.x+Math.sin(H.ry)*.5,1.5,H.z+Math.cos(H.ry)*.5,{s:2.2,c,al:.4,life:.3});if(s.e||/우레/.test(s.nm))for(let i=0;i<6;i++)VFX.rift('phys',H.x,H.z,i*1.047,3.4);shk(s.e?.55:.3)}
/* 부리는 순간: 소리와 함께 */
{const f=castSk;castSk=function(s,l,H,x,z,tg,o={}){const go=()=>withSk(s,()=>f(s,l,H,x,z,tg,o));if(H!==G.H||o.proc||G.form&&!s.form||s.arrow||s.jav)return go();const cp=s.k==='corpse'&&corpseAt(x,z,s),x0=H.x,z0=H.z;let r;const shout=s.cr&&s.k!=='curse'&&HERO[G.c.cls].id==='bar'||s.party&&HERO[G.c.cls].id==='bar'||s.k==='cry';if(!shout)SX.mu=SX.b['z_'+skSnd(s)[0]]?1:0;try{r=go()}finally{SX.mu=0}if(r===0)return r;if(!shout)skSfx(s);
 try{withSk(null,()=>{if(!VFX.do(s,'cast',s,l,H,x,z,tg,{x0,z0,cp}))ixCast(s,l,H,x,z,tg,cp,x0,z0)})}catch(e){fxErr(e)}return r}}
/* ── 활과 투창 ── */
{const f=shootW;shootW=function(s,l,x,z,tg){const mine=s.nm;if(mine)SX.mu=SX.b.z_arw?1:0;let r;try{r=withSk(mine?s:null,()=>f(s,l,x,z,tg))}finally{SX.mu=0}try{if(SX.b.z_arw){if(mine)skSfx(s,s.k==='strafe'?.6:1);else sfx('z_arw',.5)}const H=G.H,a=H.ry,e=elS(s),[X,Y,Z]=ixHand(.85,1.3);if(mine&&VFX.do(s,'cast',s,l,H,x,z,tg,{}))return r;if(!fxOk(.5))return r;
 VFX.air(X,Y,Z,{s:mine?.7:.45,life:.16,al:.35});if(e!=='phys')VFX.cast(e,X,Y,Z,a,s.k==='strafe'?.5:.8);else if(mine)VFX.cast('phys',X,Y,Z,a,.7)}catch(e){fxErr(e)}return r}}
/* ── 가까이서 치는 것 ── */
const ixHv=s=>/강타|기절치기|폭주|후려치기|방패치기|응징|일격|꿰어/.test(s.nm);
function ixMelee(s,u,q){const H=G.H,a=u?Math.atan2(u.x-H.x,u.z-H.z):H.ry,x=u?u.x:H.x+Math.sin(a)*1.3,z=u?u.z:H.z+Math.cos(a)*1.3,e=elS(s),N=VFX.EN[e],hv=ixHv(s);
 if(s.spear){const b=a+rf(-.05,.05);VFX.line(H.x+Math.sin(b)*.5,1.2,H.z+Math.cos(b)*.5,H.x+Math.sin(b)*3.4,1.15,H.z+Math.cos(b)*3.4,{w:.13,c:e==='phys'?0xe6e8ec:N.c,life:.2});if(e!=='phys')VFX.cast(e,H.x+Math.sin(b)*1.8,1.15,H.z+Math.cos(b)*1.8,b,.8)}
 else if(s.ch==='tiger'){for(let i=-1;i<2;i++)VFX.cut(x-Math.sin(a)*.3+Math.cos(a)*.2*i,1.15+i*.04,z-Math.cos(a)*.3-Math.sin(a)*.2*i,1.35,.95,{w:.07,c:0xffe0b0,life:.24,d:i*.012+.012})}
 else if(s.kick){VFX.smoke(x-Math.sin(a)*.4,1,z-Math.cos(a)*.4,{n:2,a,v:3,s:.6,c:VFX.dustC(),al:.4,life:.5});VFX.air(x-Math.sin(a)*.3,1.1,z-Math.cos(a)*.3,{s:1.1,al:.4});VFX.dust(H.x,H.z,{r:.7,n:4});VFX.shock(x,1,z,1.2,.5)}
 else if(s.shield){VFX.sparks(x-Math.sin(a)*.4,1.2,z-Math.cos(a)*.4,{n:14,a:a+3.14,wd:1.4,v:7});VFX.air(x-Math.sin(a)*.4,1.2,z-Math.cos(a)*.4,{s:1.2,c:0xffe8c0,al:.5});VFX.shock(x,1.1,z,1.2,.6)}
 if(hv&&q===0){VFX.rift(e==='holy'?'phys':e,H.x+Math.sin(a)*.6,H.z+Math.cos(a)*.6,a,2.6);VFX.dust(x,z,{r:.9,n:6});VFX.shock(x,.5,z,1.8,.7);shk(.22)}
 if(e!=='phys'){VFX.hit(e,x,1.1,z,a,.8);land(e,x,z,.9)}else if(!s.spear&&!hv)VFX.dust(x,z,{r:.45,n:2})}
function ixSwing(s,q){const H=G.H,e=elS(s),el=e==='phys'||e==='holy'?0:e,sg=q%2?-1:1,hv=ixHv(s),r=hv?2.25:1.95;if(s.spear||s.kick||s.ch==='tiger')return;VFX.slash(H.x,1.12,H.z,{r,rot:H.ry,tilt:rf(-.10,.10),roll:sg*rf(.3,.62),el,life:.27,w:hv?1:.8});if(el||hv)VFX.slash(H.x,1.08,H.z,{r:r*.9,rot:H.ry,tilt:rf(-.10,.10),roll:sg*.45,el:0,life:.2,w:.5,al:.7})}
{const f=doSk;doSk=function(i,x,z,tg){const r=withSk(i>=0?hsk(i):null,()=>f(i,x,z,tg));if(r!==1)return r;try{const H=G.H,S=G.S,s=i>=0?hsk(i):null,g=H.act;if(!g)return r;const T_=g.T;
 if(!s){if(!S.bow&&!G.form&&!(/throw/.test(S.ty)&&!(tg&&dst(tg,H)<=reach(tg)+.3)))later(()=>{if(H.dead)return;const e=(FB.sw=!FB.sw)?1:-1;VFX.slash(H.x,1.12,H.z,{r:1.6,rot:H.ry,tilt:rf(-.12,.12),roll:e*rf(.25,.6),el:S.wElem||0,life:.22,w:.75,al:.9})},T_*.3);return r}
 const act=/^(melee|charge|finish|whirl|strafe|leap|rush)$/.test(s.k)&&!s.arrow;
 if(act){const at=s.k==='leap'?T_:/^(whirl|rush)$/.test(s.k)?.01:T_*.34,cu=VFX.do(s,'swing',s,tg,T_),hm=/^(melee|charge|finish)$/.test(s.k)&&!G.form;if(hm&&!s.kick)sfx('bigswing',.85);
  later(()=>{if(H.dead)return;skSfx(s,s.k==='strafe'?.8:1);if(s.k==='leap'&&SX.b.z_slam)sfx('z_slam',s.atk?1.3:.9);if(cu)return;
   if(s.k==='leap'){for(let q=0;q<7;q++)VFX.rift('phys',H.x,H.z,q*.9+rf(-.2,.2),s.atk?3.2:2.2);VFX.dust(H.x,H.z,{r:2,n:11});VFX.frag(H.x,.2,H.z,{n:14,mat:1,v:6,up:1.2,s:.13});VFX.ring(H.x,H.z,{r:4,c:VFX.dustC(),glow:.15});VFX.shock(H.x,.5,H.z,3.4,1.1);shk(s.atk?.5:.3)}
   else if(s.k==='rush'){VFX.dust(H.x,H.z,{r:1,n:6});VFX.line(H.x,.9,H.z,H.x+Math.sin(H.ry)*4,.9,H.z+Math.cos(H.ry)*4,{w:.2,c:0xffe0a8,life:.3,al:.7});shk(.15)}
   else if(s.k==='whirl'){const n=Math.min(Q<1?6:10,Math.ceil(T_/.11));for(let q=0;q<n;q++)later(()=>{if(H.dead)return;VFX.slash(H.x,.95+.18*(q%2),H.z,{r:2.25,rot:q*2.1,life:.26,w:.85,al:.9});VFX.dust(H.x,H.z,{r:.9,n:2})},.01+q*.11)}},Math.max(.01,at));
  if(!cu&&hm){const n=Math.min(4,Math.floor(Array.isArray(s.hits)?lv(s.hits,skl(i)):s.hits||1)||1);for(let q=0;q<n;q++){later(()=>{if(!H.dead&&(n===1||H.act===g))ixSwing(s,q)},Math.max(.01,T_*(q+(n>1?.33:.28))/n));later(()=>{if(H.dead||n>1&&H.act!==g)return;ixMelee(s,tg&&!tg.dead&&dst(tg,H)<reach(tg)+1.2?tg:null,q)},Math.max(.01,T_*(q+.46)/n))}}}
 else if(!G.form&&!s.rapid&&!s.arrow&&!s.jav&&s.k!=='tele'){sfx({fire:'cfire',cold:'cice',ltn:'cltn',pois:'cpois',mag:'cmag'}[s.e]||'cast',.7);ixGather(s,T_)}}catch(e){fxErr(e)}return r}}
/* ── 기운을 켤 때 ── */
{const f=setAura;setAura=function(i){f(i);try{const H=G.H,s=i>=0&&hsk(i);if(!H||!s||s.k!=='aura')return;if(G.on)skSfx(s,.8);if(VFX.do(s,'cast',s,1,H,H.x,H.z,null,{}))return;const c=s.col||0xffe0a0;VFX.column('holy',H.x,H.z,1,3.6,{c});VFX.ring(H.x,H.z,{r:2.6,c});VFX.light(H.x,1.6,H.z,c,5,.35)}catch(x){fxErr(x)}}}
