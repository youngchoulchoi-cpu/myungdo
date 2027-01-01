/* 오프닝 장면들. 자리는 장면 한가운데에서 잰 미터, +z 가 사진기 쪽, 달은 -z 하늘.
   먼 곳은 사진 같은 그림(pl, plate.js), 사람·요괴·가까운 물건만 입체.
   길이 d 는 찍는 길이이고 이어 붙이는 길이와 건너뛸 앞부분은 cuts.json 에서 정함 */
(()=>{const S=FM.S;for(const k in S)delete S[k];
const ss3=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,rr=(a,b)=>a+Math.random()*(b-a),hx=()=>FM.o||G.H;
const C2=(t,d,A,B,e=1)=>{const k=e?ss3(-.25*d,1.25*d,t):t/d,o={};for(const n in B)o[n]=Array.isArray(B[n])?B[n].map((v,i)=>mix(A[n][i],v,k)):mix(A[n],B[n],k);return{...A,...o}};
/* ── 그림(배경) ── */
const HILL={f:'hill.png',D:30,z:7.5,wet:.55,fl:[.05,.004],sk:[.70,.80],b:1.15,mn:[.17,.905]},VILL={f:'vill.png',D:26,z:8,wet:.6,fl:[.004,-.06],sk:[.62,.78],hot:1,b:1.05,hz:.49},HELL={f:'hell.png',D:34,z:8,hz:.455,wet:.15,fl:[.02,-.03],sk:[.60,.80],hot:.5,b:1,dt:'tx_rock.jpg'},PINE={f:'pine.png',D:17,z:7.5,wet:.5,b:1.15},DRY={f:'dry.png',D:32,z:7.5,wet:0,fl:[.05,0],sk:[.72,.9],mn:[.125,.77],b:.95,dt:'tx_dry.jpg',sh:.5},FLOOD={f:'flood.png',D:27,z:7.5,hz:.53,wet:1,wv:1,b:1.2,fl:[.04,0],sk:[.80,.9],sh:0,mn:[.637,.907]},GATE={f:'gate.jpg',D:32,x:-8.5,z:9,hz:.30,wet:.95,hot:.7,b:1.15,fl:[.03,0],sk:[.78,.9],dt:'tx_floor.jpg',mn:[.387,.905]};
/* ── 몸짓 얹기: o.pf 가 있으면 움직임 계산이 끝난 뒤 불림 ── */
if(!window.FMa){window.FMa=1;const f=anim;anim=function(o,sp,t,dt){f(o,sp,t,dt);if(o.pf){if(!o.mo||!o.mo.on)moSave(o);o.pf(o,FM.sc?FM.t:0);o.g.updateMatrixWorld(true)}}}
const arm=(o,s,x,y,z,w=1,px,py=-.5,pz=-.5)=>reach2(o,'upper_arm'+s,'forearm'+s,'hand'+s,new T.Vector3(x,y,z),new T.Vector3(px===undefined?(s==='L'?.8:-.8):px,py,pz),w);
const br=(o,t,k=1)=>{poRot(o,'spine003',Math.sin(t*1.9)*1.1*k,0,0);poRot(o,'head',-Math.sin(t*1.9+.4)*.7*k,0,0)};
/* ── 세트 ── */
const prop=(k,x,z,s=1,ry=0,v=0)=>{const o=FM.o,q=new T.Mesh(geoOf(k,v)[0],propM());q.position.set(o.x+x,0,o.z+z);q.scale.setScalar(s);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;sc.add(q);FM.X.push(q);return q};
const grassM=k=>{let m=null;G.m.mesh.traverse(q=>{if(!m&&q.isInstancedMesh&&q.geometry===GEOC[k])m=q.material});return m};
const grass=(k,n,f,c=0x6b6552)=>{const M=grassM(k);if(!M){console.warn('풀 없음',k);return}const q=new T.InstancedMesh(GEOC[k],M,n),m=new T.Matrix4(),p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3(),cc=new T.Color();for(let i=0;i<n;i++){const a=f(i,i/n);p.set(FM.o.x+a[0],a[1],FM.o.z+a[2]);r.setFromAxisAngle(YAX,Math.random()*6.28);s.setScalar(a[3]);m.compose(p,r,s);q.setMatrixAt(i,m);q.setColorAt(i,cc.set(c).multiplyScalar(.5+Math.random()*.6))}q.frustumCulled=false;q.receiveShadow=true;sc.add(q);FM.X.push(q);return q};
const tomb=(x,z,s=1)=>{prop('mound',x,z,s,Math.random()*.2-.1);grass('gr_tuft',260,(i,u)=>{const a=i*2.39996,r=Math.sqrt(u)*1.7*s;return[x+Math.cos(a)*r,(-.1+1.33*Math.sqrt(1-u*.94))*s-.06,z+Math.sin(a)*r,rr(.3,.6)]},0x2c2a20)};
/* 꽂힌 창: 나무 자루, 쇠 날, 찢긴 천 */
let SPG;const spear=(x,z,a,b,fl)=>{const g=new T.Group(),W=new T.MeshStandardMaterial({color:0x3a2c20,roughness:.9}),M=new T.MeshStandardMaterial({color:0x8a8c90,roughness:.35,metalness:.9}),C=new T.MeshStandardMaterial({color:0x6a6256,roughness:1,side:T.DoubleSide});const p=new T.Mesh(new T.CylinderGeometry(.014,.018,2.1,8),W);p.position.y=1.0;const h=new T.Mesh(new T.ConeGeometry(.042,.34,4,1),M);h.scale.z=.35;h.position.y=2.2;const r=new T.Mesh(new T.CylinderGeometry(.022,.018,.10,8),M);r.position.y=2.02;g.add(p,h,r);if(fl){const G0=new T.PlaneGeometry(.55,.75,10,12),q=G0.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i)+.275,Y=q.getY(i);q.setXYZ(i,X-.15*X*(Y<0?-Y*2:0),Y-.25*X+.05*Math.sin(X*23),.07*Math.sin(X*9+Y*4))}G0.computeVertexNormals();const c=new T.Mesh(G0,C);c.position.y=1.5;c.castShadow=true;g.add(c)}g.traverse(q=>q.castShadow=true);g.position.set(FM.o.x+x,-.1,FM.o.z+z);g.rotation.set(a,rr(-.5,.5),b);sc.add(g);FM.X.push(g);return g};
/* 가까이 지나가는 솔가지·풀: 초점 밖의 검은 그늘 */
const card=(f,x,y,z,w,h,c=.05,ry=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.TextureLoader().load('ui/'+f),transparent:true,alphaTest:.35,color:new T.Color(c,c,c*1.1),side:T.DoubleSide,fog:false}));q.position.set(FM.o.x+x,y,FM.o.z+z);q.rotation.z=ry;sc.add(q);FM.X.push(q);return q};
const scat=(n,x0,x1,z0,z1,gap)=>{const L=[];for(let k=0;k<n*40&&L.length<n;k++){const x=rr(x0,x1),z=rr(z0,z1);if(L.every(a=>Math.hypot(a[0]-x,a[1]-z)>gap))L.push([x,z])}return L};
const mob=(K,n,x0,x1,z0,z1,gap,an,sp,ry=0)=>scat(n,x0,x1,z0,z1,gap).map(([x,z])=>{const u=FM.foe(K[Math.random()*K.length|0],x+FM.o.x-G.H.x,z+FM.o.z-G.H.z,ry+rr(-.18,.18),an,sp);u.sc=(u.sc||1)*rr(.88,1.14);u.sw=rr(.8,1.2);u.tint=[.12,.11,.10,rr(0,.28)];u.tn=u.tint;return u});
/* 마을 사람: 마을 밖 땅에서도 그리도록 제 목록으로 */
const FK=()=>FM.folk||(FM.folk=[]);
if(!window.FMb){window.FMb=1;const f=drawUnits;drawUnits=function(dt){const t=G.town,m=G.m.folk,ob=G.m.objs;const L=FM.folk;if(L&&L.length){G.m.folk=L;G.m.objs=[];const g0=G.town;try{G.town=1;f(dt)}finally{G.town=g0;G.m.folk=m;G.m.objs=ob}}else f(dt)}}
const FB='heal0 cart1 gamb1 smith2 heal1 gamb0 elder heal4 cart0 gamb2 heal2 smith0'.split(' ');
const folk=async(n,x0,x1,z0,z1,gap,ry,an='run',K=FB)=>{for(const k of K)await crowdOf('npc_'+k,NPCM[k]);FM.folk=scat(n,x0,x1,z0,z1,gap).map(([x,z],i)=>({x:FM.o.x+x,z:FM.o.z+z,ry:ry+rr(-.16,.16),sc:rr(.96,1.03),an,at:rr(0,2),k:'npc_'+K[i%K.length],fk:'npc_'+K[i%K.length],v:rr(4.0,4.9),tint:0}));return FM.folk};
/* 발이 미끄러지지 않게: 나아가는 빠르기에서 발놀림 빠르기를 셈 */
const stp=(u,v)=>{const s=(u.sc||1);if(u.an==='run')u.anS=Math.max(.55,v/((u.M&&u.M.m.t==='beast'?6:4.6)*s));else if(u.an==='walk')u.anS=Math.max(.3,v/(1.5*s))};
const go=(L,dt,v=1)=>{for(const u of L){if(u.an==='die'||u.stop)continue;const w=(u.v||v)*(u.sw||1);stp(u,w);u.x+=Math.sin(u.ry)*dt*w;u.z+=Math.cos(u.ry)*dt*w}};/* 불: 프레임마다 부름 */
const AC={};const ev=(id,dt,gap)=>{AC[id]=(AC[id]||0)+dt;if(AC[id]>=gap){AC[id]%=gap;return 1}return 0};
const burn=(x,y,z,k,dt,c,w=.5)=>{const o=hx(),id=x+'_'+z;if(ev(id,dt,.045))VFX.fire(o.x+x+rr(-w,w),y,o.z+z+rr(-w*.5,w*.5),{s:k*rr(.7,1.1),n:1,r:.12*k,up:1.5*k,life:rr(.6,1),c});if(!c&&ev(id+'s',dt,.16))VFX.smoke(o.x+x+rr(-w,w),y+k*1.3,o.z+z,{s:k*.9,n:1,r:.3,up:1.7,life:2.6,al:.5,c:0x2a2623});if(ev(id+'m',dt,.10))VFX.sparks(o.x+x+rr(-w,w),y+k*.5,o.z+z,{n:1,up:3,v:.7,g:-.8,life:1.8,w:.011,c})};
const fl=(t,s=0)=>.82+.13*Math.sin(t*9.1+s)+.08*Math.sin(t*17.3+s*2.1)+.06*Math.sin(t*31+s*3.3);
const fog=(x,z,dt,c=0x8c9098,al=.12,r=3)=>{const o=hx();if(ev('fg'+x+z,dt,.28))VFX.smoke(o.x+x+rr(-r,r),.25,o.z+z+rr(-r*.5,r*.5),{s:1.9,n:1,r:.6,up:.06,life:4.5,al,c})};
const ember=(dt,x=4,z0=-6,z1=2)=>{const o=hx();if(ev('em',dt,.045))VFX.sparks(o.x+rr(-x,x),rr(.1,2),o.z+rr(z0,z1),{n:1,up:1.2,v:.9,g:-.4,life:2.6,w:.010})};
const BL=0x86b8ff,MO=0xc3d0ea,FI=0xff9448;
const moon=(i=1.5,c=MO,x=-7)=>({sun:[x,8,-9,i,c]});
/* 금서: 실로 묶은 얇은 책 한 권 */
const book=()=>{const g=new T.Group(),P=(w,h,d,c,x,y,z,r=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.95}));q.position.set(x,y,z);q.rotation.z=r;q.castShadow=true;g.add(q)};P(.17,.010,.25,0x26303a,-.088,0,0,-.10);P(.17,.010,.25,0x26303a,.088,0,0,.10);P(.16,.016,.235,0xcdbf9c,-.084,.012,0,-.10);P(.16,.012,.235,0xd2c5a4,.084,.011,0,.10);for(let i=0;i<7;i++)for(const s of[-1,1])P(.004,.001,.17-.02*(i*37%3),0x241d18,s*(.035+i*.018),.020+(.035+i*.018)*.1,.005*(i%2));sc.add(g);FM.X.push(g);return g};
const hold=(b,o)=>{const a=new T.Vector3().setFromMatrixPosition(o.bones.handL.matrixWorld),c=new T.Vector3().setFromMatrixPosition(o.bones.handR.matrixWorld);b.position.copy(a).add(c).multiplyScalar(.5);b.position.y+=.05;b.rotation.set(.55,G.H.ry,0,'YXZ')};
const A=(n,o)=>{S[n]={map:'a1',seed:5,need:11,cls:7,near:60,far:160,g:[.30,.1,.10,-.10],e:1,...o};const s=S[n].set;S[n].set=async()=>{FM.folk=null;FM.b9=FM.c1=FM.c2=0;if(FM.plg){FM.plg=0;PLC.g=null}if(s)await s()}};

/* ═══ 1. 전쟁이 지나간 들 ═══ */
A('s01_field',{hide:1,d:5.2,pl:{...HILL},air:'rain',
 set(){for(const[x,z,a,b]of[[-1.5,1.3,.30,.25],[.9,.2,-.24,-.2],[-3.4,-3,.1,-.34],[3.3,-4.5,.2,.28],[1.9,-8,-.3,.1],[-1.2,-7,.3,-.2]])spear(x,z,a,b,x<-1);for(const[x,z]of[[-.5,-2.4],[2.1,-2.0],[-2.9,-5.5],[.9,-6.5],[4.5,-7.5],[-4.6,-8.5],[2.6,-10.5]]){const u=FM.foe(['bandit','bandit','skel'][Math.random()*3|0],x,z,rr(0,6.28),'die',1);u.dead=1;u.dt=3;u.at=50;u.an_='die';u.tn=u.tint=[.35,.34,.33,.15]}for(let i=0;i<5;i++){const u=FM.foe('crow',rr(-2,3),rr(-6,-2),rr(.6,1.4),'idle',1);u.fy=1.0+i*.3;u.sc*=.55}},
 tick(t,dt){for(const u of G.mobs)if(u.fy&&t>u.fy){u.an='run';u.y=(u.y||0)+dt*1.9;u.x+=dt*(1.6+u.sd);u.z+=dt*1.2}fog(-3,-5,dt);fog(3,-8,dt)},
 cam:t=>C2(t,5.2,{p:[-1.2,.62,4.9],l:[.1,1.9,-8],v:36,f:[0,.8,-2.5],a:.028,r:-1},{p:[-.35,1.0,2.9],l:[.2,1.75,-8]}),L:t=>({...moon(2.2),h:0})});

/* ═══ 2. 죽은 자가 산 자보다 많았다 ═══ */
A('s02_dead',{hide:1,d:6.4,pl:{...HILL,x:5,b:1.05},air:'rain',
 async set(){for(const u of mob(['bandit','zombie','bandit','skel'],30,-6,9,-11,1.2,1.15,'die',1)){u.dead=1;u.dt=3;u.at=50;u.an_='die';u.ry=rr(0,6.28);u.tn=u.tint=[.35,.34,.33,rr(0,.25)]}for(let i=0;i<15;i++)spear(rr(-6,9),rr(-9,.2),rr(-.4,.4),rr(-.35,.35),i%4===0);mob(['zombie','skel','fallen'],24,-10,12,-24,-14,1.6,'walk',.5).forEach(u=>{u.w=1;u.tn=u.tint=[.12,.13,.15,.8]});FM.pr=await FM.actor(7,1.2,-4.2,Math.PI)},
 tick(t,dt){go(G.mobs.filter(u=>u.w),dt,.42);const a=FM.pr;a.sp=1.3;a.H.z-=dt*1.15;fog(-5,-12,dt,0x9a9ea6,.2,4);fog(5,-13,dt,0x9a9ea6,.2,4);fog(0,-9,dt,0x9a9ea6,.12,5)},
 cam:t=>C2(t,6.4,{p:[-1.9,.70,3.2],l:[.4,1.25,-6],v:36,f:[1.2,1,-4.8],a:.03,r:.6},{p:[1.5,1.0,1.9],l:[1.25,1.25,-8]},0),L:t=>({...moon(2.0),h:0,r:[3.5,3.5,-7,0xd2def2,5,40,1.2,1.2,-5]})});

/* ═══ 3. 셋째 왕자, 무명대군 ═══ */
A('s03_walk',{d:4,pl:{...HILL,x:2.5},ry:0,air:'rain',
 async set(){await FM.gear(0);G.H.z-=4.6},
 tick(t,dt){const H=G.H;FM.spd=1.3;H.z+=dt*1.15;FM.gaze(0,-.25);fog(-2,-6,dt);fog(3,-9,dt)},
 cam:t=>{const z=G.H.z-FM.o.z;return C2(t,4,{p:[-.8,.95,2.2],l:[.35,1.35,z],v:32,f:[0,1.6,z],a:.028},{p:[-.25,1.25,1.9],l:[.25,1.55,z]},0)},
 L:t=>{const z=G.H.z-FM.o.z;return{...moon(2.2),h:0,k:[2.4,2.3,z+2.6,0xccd6ea,.75,40,0,1.5,z],r:[-2.2,2.9,z-2.6,0xd6e2ff,4,38,0,1.4,z]}}});

/* ═══ 4. 어머니의 무덤 ═══ */
A('s04_grave',{d:4.8,pl:{...HILL,x:-3,b:1.05},ry:Math.PI-.2,air:'rain',
 async set(){await FM.gear(0);tomb(.35,-3.7,1.25);prop('stele',-1.9,-2.7,.85,.35);prop('jar',1.1,-1.35,.42);G.H.o.pf=(o,t)=>{diePose(o,1.2,0);poRot(o,'neck',10+2*Math.sin(t*1.3),0,0);poRot(o,'head',8+2.5*Math.sin(t*1.3+.5),0,0);br(o,t,1.8)};card('pl_pine2.webp',-2.7,2.35,1.6,2.6,2.6,.02,-1.4)},
 tick(t,dt){fog(-3,-6,dt);fog(3,-7,dt)},
 cam:t=>C2(t,4.8,{p:[1.9,.95,3.1],l:[.1,.95,-1.6],v:36,f:[0,.9,0],a:.028,r:-.8},{p:[1.35,.85,2.35],l:[.1,.95,-1.4]}),
 L:t=>({...moon(2.3),h:0,k:[2.2,.9,-1.9,0xffb070,1.0*fl(t),55,0,.9,-.4],r:[-2.6,3,-2.6,0xd6e2ff,4,40,0,.9,0],p:[[1.1,.4,-1.35,0xffa45c,.8*fl(t),4]]})});

/* ═══ 5·6. 어머니… ═══ */
const PL=[[17.25,17.75,'어머니'],[18.4,18.9,'소자가'],[19.4,19.9,'반드시'],[20.5,21.8,'반드시모시러가겠습니다']];
const plea=(o,t,T0)=>{poRot(o,'spine002',7,0,0);poRot(o,'neck',6,0,0);const k=t+T0,sob=Math.max(0,Math.sin(k*5.1))*Math.max(0,Math.sin(k*1.3))*1.6;poRot(o,'head',-5+1.4*Math.sin(k*1.1)+sob*.8,1.8*Math.sin(k*.8),1.5*Math.sin(k*.9+1));poRot(o,'spine003',Math.sin(k*2.3)*1.5+sob*.5,0,0)};
const tear=(a,b)=>{const U=G.H.o.eyU;if(U)U.lpT.value.set(a,b)};
A('s05_plea',{d:4.4,pl:{...HILL,x:1.5},ry:.42,
 async set(){await FM.gear(0);G.H.o.pf=(o,t)=>plea(o,t,16)},
 tick(t,dt){FM.say_(PL,t+16,.8);FM.gaze(.1+.15*Math.sin(t*.9),.12);tear(0,ss3(1.7,4.6,t)*.8);fog(-2,-4,dt)},
 cam:t=>C2(t,4.4,{p:[-.30,1.74,1.62],l:[.06,1.78,.05],v:27,f:[.03,1.83,.10],a:.020},{p:[-.18,1.77,1.36],l:[.06,1.80,.06]},0),
 L:t=>({...moon(.9),h:.05,k:[1.7,1.55,1.6,0xffc090,.42*fl(t),36,0,1.75,0],r:[-1.5,2.6,-1.9,0xd2deff,2.0,40,0,1.75,0]})});
A('s06_vow',{d:5,pl:{...HILL,x:-1.5},ry:-.12,
 async set(){await FM.gear(0);G.H.o.pf=(o,t)=>plea(o,t,20)},
 tick(t,dt){FM.say_(PL,t+20,1.05);FM.gaze(.05*Math.sin(t*2),.18-.1*ss3(1.5,3,t));tear(ss3(.1,1.9,t),.8+.2*ss3(0,2,t));fog(2,-4,dt)},
 cam:t=>C2(t,5,{p:[.20,1.78,1.18],l:[0,1.82,.06],v:25,f:[0,1.85,.11],a:.014},{p:[.10,1.79,.96],l:[0,1.83,.07]},0),
 L:t=>({...moon(.9),h:.05,k:[-1.3,1.45,1.6,0xffc090,.42*fl(t),36,0,1.75,0],r:[1.7,2.7,-1.7,0xd2deff,2.2,40,0,1.75,0]})});

/* ═══ 7·8. 금서와 다섯 봉인 ═══ */
const SEAL=[0,1,2,3,4].map(i=>{const a=(i-2)*.60+Math.PI;return[Math.sin(a)*5.2,Math.cos(a)*5.2]});
const stones=()=>{for(const[x,z]of SEAL){prop('stele',x,z,rr(1.05,1.4),Math.atan2(-x,-z));prop('rock',x*1.12+.5,z*1.12,.5,1,0)}};
const erupt=i=>{const[x,z]=SEAL[i],o=hx(),X=o.x+x,Z=o.z+z;VFX.decal('crack',X,Z,{r:1.9,glow:1.4,c:0x6fb0ff,life:9});VFX.frag(X,.3,Z,{n:9,mat:1,v:2.5,up:5,s:.13,life:2});VFX.dust(X,Z,{r:1.6,n:6});for(let k=0;k<9;k++)VFX.fire(X+rr(-.3,.3),.2+k*.32,Z+rr(-.3,.3),{s:1.25-k*.08,n:1,r:.15,up:3.4,life:rr(.8,1.3),c:BL});VFX.sparks(X,.6,Z,{n:22,up:7,v:2,g:5,life:1.5,w:.018,c:BL});VFX.light(X,1.4,Z,BL,5,.7);G.shake=.22};
const pillar=(i,dt)=>{const[x,z]=SEAL[i];burn(x,.25,z,1.15,dt,BL,.28);if(ev('pl'+i,dt,.07))VFX.fire(hx().x+x+rr(-.15,.15),1.1,hx().z+z,{s:.8,n:1,r:.1,up:3.6,life:1.2,c:BL})};
const riteT=(t0,t,dt)=>{[24.4,25.75,27.1,28.45,29.8].forEach((a,i)=>{const k=t+t0;if(k>=a){if(!FM['e'+i]){FM['e'+i]=1;if(k-a<.2)erupt(i)}pillar(i,dt)}})};
const rite0=(v=0)=>{for(let i=0;i<5;i++)FM['e'+i]=v};
A('s07_book',{d:4.3,pl:{...HILL,b:.85},ry:.25,
 async set(){rite0();await FM.gear(0);stones();FM.bk=book();G.H.o.pf=(o,t)=>{arm(o,'L',.15,1.22,.40);arm(o,'R',-.15,1.22,.40);poRot(o,'neck',9,0,0);poRot(o,'head',11-12*ss3(1.9,2.9,t),-16*ss3(1.9,3,t),0);br(o,t,1.3)}},
 tick(t,dt){riteT(23.4,t,dt);FM.say_([[.9,3.6,'이승과저승을잇는문이여']],t,.3);FM.gaze(0,t<2?-.6:-.05)},post(t){hold(FM.bk,G.H.o)},
 cam:t=>C2(t,4,{p:[-1.05,1.35,2.2],l:[.12,1.50,0],v:35,f:[0,1.6,.25],a:.022,r:1},{p:[-.6,1.45,1.8],l:[.1,1.6,0]},0),
 L:t=>({...moon(.9),h:0,k:[.3,.5,1.6,0xbcd6ff,.32+.16*fl(t),55,0,1.6,0],r:[2.2,2.6,-2.4,0xaccdff,1.8+2*ss3(1.5,1.8,t),42,0,1.5,0],p:[[0,1.45,.55,0xd0e0ff,.3,2.2],[SEAL[2][0],1.3,SEAL[2][1]+.6,BL,t>.3?1.1*fl(t):0,9]]})});
A('s08_rite',{d:5.2,pl:{...HILL,b:.9,z:9},ry:0,
 async set(){rite0();await FM.gear(0);stones();G.H.o.pf=(o,t)=>{const k=ss3(.2,2.2,t);arm(o,'L',mix(.3,.58,k),mix(1.0,1.98,k),.34,1);arm(o,'R',mix(-.3,-.50,k),mix(1.0,2.06,k),.38,1);poRot(o,'head',-14*k,0,0);br(o,t,1.5)}},
 tick(t,dt){riteT(27.5,t,dt);fog(-3,-3,dt,0x8a96aa,.13,4);fog(3,-3,dt,0x8a96aa,.13,4);if(t>2.1&&ev('dst',dt,.05)){const a=rr(0,6.28),o=hx();VFX.motes(o.x+Math.sin(a)*3,.2,o.z+Math.cos(a)*3,{n:1,c:BL,up:1.6,life:2.5})}},
 cam:t=>{const k=t/5.2,a=-.42+.55*k;return{p:[Math.sin(a)*6.4,mix(.7,1.7,k),Math.cos(a)*6.4],l:[0,mix(1.9,1.6,k),-1.6],v:44,f:[0,1.5,0],a:.02,r:mix(-2,1,k)}},
 L:t=>({...moon(.9),h:0,k:[1.6,.5,3.4,0xb4ceff,.5,50,0,1.5,0],r:[0,3.2,-4.5,0xaccdff,4,60,0,1,0],p:[[SEAL[1][0],1.5,SEAL[1][1]+.5,BL,1.2*fl(t),9],[SEAL[3][0],1.5,SEAL[3][1]+.5,BL,t>.75?1.2*fl(t,2):0,9],[SEAL[2][0],1.6,SEAL[2][1]+.5,BL,1.2*fl(t,4),9]]})});

/* ═══ 9·10. 열려라! ═══ */
const OP=[[32.85,33.4,'열려라'],[34.0,34.75,'열리란말이다']];
const rage=(o,t,T0)=>{const k=t+T0,a=Math.max(ss3(32.5,32.8,k)*(1-ss3(33.5,33.8,k)),ss3(33.8,34,k)*(1-ss3(35.2,36.2,k)));poRot(o,'spine002',4+7*a,0,0);poRot(o,'head',-3-7*a+Math.sin(k*31)*.5*a,Math.sin(k*23)*.5*a,2*Math.sin(k*1.4));br(o,k*1.6,1.6)};
const around=(dt,k)=>{const o=hx();if(ev('ar',dt,.05)){const a=rr(1.9,4.4),r=rr(1.5,2.6);VFX.fire(o.x+Math.sin(a)*r,.1,o.z+Math.cos(a)*r,{s:.9*k,n:1,r:.1,up:3.2*k,life:.9,c:BL})}if(ev('as',dt,.05)){const a=rr(0,6.28);VFX.sparks(o.x+Math.sin(a)*1.5,.3,o.z+Math.cos(a)*1.5,{n:1,up:5*k,v:.6,g:-1,life:1.6,w:.010,c:BL})}};
A('s09_open',{d:3,pl:{...HILL,b:.9},ry:-.18,
 async set(){await FM.gear(0);stones();rite0(1);G.H.o.pf=(o,t)=>{rage(o,t,32.3);const w=ss3(0,.6,t);arm(o,'R',-.34,mix(1.3,1.72,w),.52,1);arm(o,'L',.42,mix(1.1,1.2,w),.36,1)}},
 tick(t,dt){FM.say_(OP,t+32.3,1.25);FM.gaze(0,.05);tear(.9,.9);riteT(32.3,t,dt);around(dt,t>1.4?1.3:.6);if(t>1.4&&!FM.b9){FM.b9=1;const o=hx();VFX.decal('crack',o.x,o.z,{r:3.6,glow:1.8,c:0x6fb0ff,life:6});VFX.dust(o.x,o.z,{r:2.6,n:10});VFX.frag(o.x,.2,o.z-1,{n:12,mat:1,v:4,up:5,s:.12});VFX.shock(o.x,1,o.z-1,4,1);G.shake=.5}if(t>1.4)G.shake=Math.max(G.shake,.12)},
 cam:t=>C2(t,3,{p:[.55,.85,2.45],l:[0,1.55,0],v:38,f:[0,1.75,.1],a:.020,r:-3},{p:[.35,.95,1.95],l:[0,1.65,0],r:-4.5},0),
 L:t=>({...moon(.9),h:0,k:[.2,.5,1.7,0xbcd6ff,.42*fl(t)+(t>1.4?.3:0),60,0,1.6,0],r:[-1.8,2.6,-2.2,0xa4c8ff,3*fl(t,1),44,0,1.6,0],p:[[0,1.2,-3.5,BL,2.6*fl(t,3),9]]})});
A('s10_cry',{d:3.1,pl:{...HILL,b:.9},ry:.2,
 async set(){await FM.gear(0);stones();rite0(1);G.H.o.pf=(o,t)=>rage(o,t,33.85);G.shake=.1},
 tick(t,dt){FM.say_(OP,t+33.85,1.35);FM.gaze(-.05,.08);tear(1,1);riteT(33.85,t,dt);around(dt,1.2);G.shake=Math.max(G.shake,.10)},
 cam:t=>C2(t,3.1,{p:[-.22,1.66,1.2],l:[.03,1.79,.04],v:27,f:[0,1.84,.11],a:.014,r:3},{p:[-.14,1.69,1.0],l:[.02,1.81,.05],r:4},0),
 L:t=>({...moon(.9),h:0,k:[.3,.9,1.2,0xbcd6ff,.36*fl(t),60,0,1.8,0],r:[1.7,2.4,-1.6,0xa4c8ff,3*fl(t,1),44,0,1.75,0],p:[[-1.2,1.9,-.7,BL,.6*fl(t,3),4]]})});

/* ═══ 11. 문 너머의 목소리 ═══ */
A('s11_gate',{hide:1,d:5.2,pl:{...HELL},air:'ember',
 set(){FM.hk=FM.foe('heuk',0,-5.8,0,'walk',.42)},
 tick(t,dt){const u=FM.hk;u.z+=dt*.42;burn(-2.5,.1,-6.6,1.5,dt,undefined,.5);burn(2.7,.1,-6.4,1.5,dt,undefined,.5);ember(dt,3,-4,1);fog(-1,-3,dt,0x4a4440,.2,3)},
 cam:t=>C2(t,5.2,{p:[.9,.45,3.2],l:[0,2.1,-4],v:42,f:[0,2.5,-4.6],a:.03,r:2},{p:[.35,.6,2.4],l:[0,2.9,-3.4],f:[0,3,-3]}),
 L:t=>({sun:[3,7,-12,1.2,0xff9a62],h:0,k:[-2.6,.6,-1.6,0xffa66a,(.5+2.2*ss3(.8,3.6,t))*fl(t),50,0,3.2,-4.6],r:[3,4.5,-9,0xff8a4a,8*fl(t,2),50,0,3,-5],p:[[2.4,1.3,-5.4,0xff9048,2.4*fl(t,1),8],[-2.3,1.3,-5.6,0xff9048,2.4*fl(t,5),8]]})});

/* ═══ 12·13. 귀문이 열렸다 ═══ */
const HK=['fallen','zombie','skel','wolf','hulk','ghost','zombie','skel','bandit'];
A('s12_horde',{hide:1,d:2.9,pl:{...GATE},air:'rain',
 set(){mob(HK,40,-3.2,3.2,-31,-13,1.05,'run',1).forEach(u=>{u.v=u.k==='wolf'?8:6;u.ry=(u.x-FM.o.x)*.12})},
 tick(t,dt){FM.gateO(ss3(.1,.8,t));go(G.mobs,dt,6);if(t>.1&&!FM.b9){FM.b9=1;const o=hx();VFX.frag(o.x,2,o.z-28,{n:12,mat:1,v:6,up:5,s:.3});G.shake=.35}fog(-4,-16,dt,0x8fa2c4,.16,5);fog(4,-20,dt,0x8fa2c4,.16,5)},
 cam:t=>C2(t,2.9,{p:[.6,.55,4.4],l:[0,3.2,-20],v:34,f:[0,1.5,-9],a:.03,r:-1.5},{p:[.3,.5,3.6],l:[0,2.4,-20],f:[0,1.2,-4]},0),
 L:t=>({...moon(1.5),h:0,k:[0,3.5,-27,0x9cc4ff,10+30*ss3(.1,.8,t),60,0,.8,-8],r:[3,2,4,0xb8c4da,.8,60,0,1,-3],p:[[-5,2.2,-26,FI,4*fl(t),12],[5,2.2,-26,FI,4*fl(t,2),12]]})});
A('s13_run',{hide:1,d:2.4,pl:{...PINE},air:'rain',
 set(){mob(HK,30,-14,3,-8.5,-1.8,1.1,'run',1.1,Math.PI/2).forEach(u=>u.v=rr(4.2,5.6));card('pl_pine.webp',-1.2,1.6,1.2,2.6,3.4,.015);card('pl_pine2.webp',2.9,1.5,1.0,3,3.2,.015)},
 tick(t,dt){go(G.mobs,dt,4.8);for(const u of G.mobs)if(ev('d'+u.u,dt,.26))VFX.dust(u.x,u.z,{r:.4,n:1,al:.3})},
 cam:t=>({p:[-2.0+t*2.5,.95,2.9],l:[-1.5+t*2.55,1.35,-4],v:38,f:[-1.5+t*2.5,1,-3.6],a:.032,r:2,h:2.2}),
 L:t=>({...moon(2.2),h:0,k:[-3,4,-10,0xdae4f6,10,70,0,.8,-3],r:[2+t*3,1.6,3,0xb4bed2,.5,60,t*3,1,-3]})});

/* ═══ 14. 역병 ═══ */
A('s14_mama',{hide:1,d:3.8,pl:{...PINE,x:2.5,b:.95},
 set(){FM.mm=FM.foe('mama',.3,-4.4,0,'idle',.6);FM.mm.tn=FM.mm.tint=[.50,.52,.46,.62];mob(['zombie'],12,-5.4,5.6,-9,-2.6,1.2,'walk',.55).forEach(u=>{if(Math.abs(u.x-FM.o.x)<1.5)u.x+=u.x<FM.o.x?-1.7:2.0})},
 tick(t,dt){FM.mm.z+=dt*.3;go(G.mobs.filter(u=>u.k!=='mama'),dt,.5);const o=hx();if(ev('pz',dt,.14))VFX.smoke(o.x+rr(-4,4),.2,o.z+rr(-6,0),{s:1.5,n:1,r:.5,up:.45,life:3,al:.3,c:0x6a7054});if(ev('pm',dt,.07))VFX.motes(o.x+rr(-3,3),rr(.3,2),o.z+rr(-4,1),{n:1,c:0xa4ac74,up:.5,life:2})},
 cam:t=>C2(t,3.8,{p:[-1.3,.65,2.9],l:[.2,1.85,-3],v:40,f:[.3,2.2,-2.8],a:.03,r:-2},{p:[-.6,.8,2.3],l:[.3,2.1,-3]},0),
 L:t=>({...moon(1.8,0xd2dccc),h:0,k:[-2.2,.9,-.2,0xdcdcb8,1.2*fl(t*.5),55,.2,1.9,-3],r:[2.4,4.2,-7,0xdce8d8,6,50,.2,1.8,-3]})});

/* ═══ 15. 메마른 땅 ═══ */
A('s15_gangc',{hide:1,d:3.6,pl:{...DRY},air:'dust',
 set(){FM.gc=FM.foe('gangc',.6,-7.5,.1,'walk',.5)},
 tick(t,dt){const u=FM.gc,o=hx();u.z+=dt*.8;if(t>1.0&&u.an!=='cast'){u.an='cast';u.anS=.9}if(ev('dd',dt,.1))VFX.smoke(o.x+rr(-7,7),.3,o.z+rr(-9,1),{s:2,n:1,r:.6,up:.3,v:1,life:3,al:.26,c:0xa08c70});if(t>2.2&&t<3.3){const n=t-2.2;if(ev('fb',dt,.02)){VFX.fire(o.x+.6+rr(-.2,.2)-n*.8,2.3-Math.min(2,n*3.2),o.z-4.6+n*4.4,{s:1.5+n,n:1,r:.3,up:.6,life:.9});VFX.sparks(o.x+.2,1,o.z-3+n*3,{n:2,up:3,v:3,g:4,life:1.2,w:.02})}}if(t>2.35&&!FM.b9){FM.b9=1;VFX.decal('crack',o.x,o.z-1.5,{r:4,glow:2,c:0xff7a30,life:5});VFX.frag(o.x,.2,o.z-2,{n:14,mat:1,v:4,up:6,s:.16});VFX.dust(o.x,o.z-2,{r:3,n:10});G.shake=.5}},
 cam:t=>C2(t,3.6,{p:[1.5,.45,4.6],l:[.1,3.0,-6],v:43,f:[.4,2,-6],a:.028,r:1.5},{p:[.9,.5,3.9],l:[.3,3.3,-6]},0),
 L:t=>({sun:[-9,7,-10,3.0,0xffe2b8],h:0,hm:.5,k:[2.6,1.2,-2.5,0xffe0c0,.7+(t>2.2?2.5:0)*fl(t),55,.3,2,-6.5],r:[-3,5,-12,0xffe0b0,8,50,.3,2,-7],p:[[0,1.5,-3,0xff8a40,t>2.2?5*fl(t):0,10]]})});

/* ═══ 16. 물에 잠긴 자들 ═══ */
A('s16_drown',{hide:1,d:3.9,pl:{...FLOOD},air:'rain',
 set(){mob(['drown'],17,-6.5,6.5,-12,-.8,1.5,'walk',.5).forEach(u=>{u.v=rr(.45,.75);u.y=-.5})},
 tick(t,dt){go(G.mobs,dt,.6);for(const u of G.mobs){u.y=mix(-.75,-.32,ss3(-10,-1,u.z-hx().z));if(ev('rp'+u.u,dt,.5))VFX.decal('haze',u.x,u.z,{r:.9,c:0x8a98a0,al:.18,life:1.2})}fog(-2,-5,dt,0x9aa4a8,.18,3);fog(3,-8,dt,0x9aa4a8,.2,4);if(ev('dr',dt,.05)){const u=G.mobs[Math.random()*G.mobs.length|0];VFX.drops(u.x,1.0,u.z,{n:1,up:0,v:.2,life:.8,c:0x8a98a0})}},
 cam:t=>C2(t,3.9,{p:[-1.1,.55,3.6],l:[.1,1.0,-4],v:36,f:[0,1.0,-2.4],a:.030,r:1.2},{p:[-.1,.65,3.1],l:[.3,1.0,-4]},0),
 L:t=>({...moon(2.0,0xd4dfe6,3),h:0,k:[2,3.8,-9,0xd6e2ea,7,65,0,.9,-2],r:[2.6,.9,3,0xa8b4bc,.5,60,0,1,-2]})});

/* ═══ 17·18. 살려 주세요! ═══ */
A('s17_flee',{hide:1,d:3.1,pl:{...VILL},air:'ember',
 async set(){await folk(13,-5,5,-11,-1.5,1.35,0);mob(['zombie','fallen','zombie','skel'],16,-8,8,-18,-11,1.3,'run',.9).forEach(u=>u.v=2.9)},
 tick(t,dt){go(FM.folk,dt,3.6);go(G.mobs,dt,2.9);ember(dt)},
 cam:t=>C2(t,3.1,{p:[-1.1,1.0,4.6],l:[.1,1.35,-4],v:36,f:[0,1.2,-1],a:.028,r:-2,h:2.4},{p:[-.8,1.05,5.5],l:[.1,1.3,-3]},0),
 L:t=>({...moon(.5),h:0,k:[0,4,-15,0xffa060,15*fl(t),75,0,.8,-2],r:[-3,1.8,4,0xc4ccdc,.6,60,0,1,-1],p:[[-4.8,2.6,-9,FI,4*fl(t),12],[5,2.6,-10,FI,4*fl(t,3),12]]})});
A('s18_cry',{hide:1,d:3.1,pl:{...VILL,x:-3},air:'ember',
 async set(){const L=await folk(6,-3.8,3.8,-9,-5.4,1.5,0);Object.assign(L[0],{k:'npc_heal0',fk:'npc_heal0',x:FM.o.x-.1,z:FM.o.z-3.4,v:4.3,ry:.03,sc:1});FM.wo=L[0];mob(['zombie','hulk','zombie','fallen','skel'],12,-4.5,4.5,-14,-9.5,1.1,'run',.8).forEach(u=>u.v=rr(3.6,4.4))},
 tick(t,dt){go(FM.folk,dt,3.4);go(G.mobs,dt,2.7);ember(dt,3,-4,4)},
 cam:t=>{const z=FM.wo.z-FM.o.z,x=FM.wo.x-FM.o.x;return{p:[x+.85,1.2,z+3.1],l:[x-.1,1.25,z],v:30,f:[x,1.35,z+.1],a:.030,r:2.5,h:3.2}},
 L:t=>{const z=FM.wo.z-FM.o.z;return{...moon(.5),h:0,k:[-2.4,3.2,z-3.5,0xffa060,6*fl(t),50,0,1.2,z],r:[2,1.7,z+2.6,0xffcfa4,.42*fl(t,2),50,0,1.3,z],p:[[-4,2.4,z-5,FI,3*fl(t),11]]}}});

/* ═══ 19·20. 거슬러 오르는 자 ═══ */
A('s19_against',{cls:2,d:4,pl:{...VILL,b:1.1},ry:Math.PI,air:'ember',
 async set(){await FM.gear('w_axe','w_axe');G.H.z+=1.6;const L=await folk(17,-5,5,-15,.5,1.35,0);for(const u of L){const d=u.x-G.H.x;if(Math.abs(d)<1.5)u.x=G.H.x+(d<0?-1:1)*rr(1.5,2.4);u.ry=(u.x-G.H.x)*.05}},
 tick(t,dt){const H=G.H;H.z-=dt*1.4;FM.spd=1.6;go(FM.folk,dt,3.4);ember(dt,4,-8,2)},
 cam:t=>{const z=G.H.z-FM.o.z;return C2(t,4,{p:[.75,.85,z+4.3],l:[0,1.5,z-4],v:34,f:[0,1.4,z],a:.028,r:-1},{p:[.35,.95,z+3.5],l:[0,1.55,z-4]},0)},
 L:t=>{const z=G.H.z-FM.o.z;return{...moon(.6),h:0,k:[0,4.5,-16,0xffa060,18*fl(t),70,0,1,0],r:[-3,3,z+2,0xc4d0e6,.8,45,0,1.3,z],p:[[-5,2.6,-11,FI,4*fl(t),12],[5,2.6,-12,FI,4*fl(t,3),12]]}}});
A('s20_hero',{cls:2,d:4,pl:{...VILL,x:2},ry:0,air:'ember',
 async set(){await FM.gear('w_axe','w_axe');G.H.z-=4.2;G.H.o.pf=(o,t)=>{const s=.06*Math.sin(t*6);arm(o,'L',.40,.86,.10+s,1);arm(o,'R',-.40,.86,.10-s,1);poRot(o,'head',5-5*ss3(1,2.2,t),0,0)};const L=await folk(6,-5,5,-15,-9,1.5,Math.PI)},
 tick(t,dt){const H=G.H;H.z+=dt*1.3;FM.spd=1.5;go(FM.folk,dt,3.6);FM.gaze(0,-.05);ember(dt,2,-5,0)},
 cam:t=>{const z=G.H.z-FM.o.z,k=ss3(0,1,t/3.6);return{p:[mix(1.0,.62,k),mix(.75,1.60,k),z+mix(2.8,1.6,k)],l:[0,mix(1.3,1.80,k),z],v:mix(40,35,k),f:[0,mix(1.5,1.76,k),z+.12],a:.022,r:mix(-3,0,k)}},
 L:t=>{const z=G.H.z-FM.o.z;return{...moon(.5),h:0,k:[1.9,2.1,z+1.8,0xffd2a8,.6*fl(t),42,0,1.5,z],r:[-1.6,2.9,z-2.4,0xffab70,4*fl(t,2),44,0,1.5,z],p:[[1.8,2.2,z-1.6,0xc0d0f0,.7,4]]}}});

/* ═══ 21~27. 일곱 사람의 기술 ═══ */
const die_=u=>{if(u.dead)return;u.hp=0;die(u,G.H)};
const near_=(x,z,r)=>G.mobs.filter(u=>!u.dead&&Math.hypot(u.x-x,u.z-z)<r),by=H=>(a,b)=>dst(a,H)-dst(b,H);
const charge_=(dt,v=2.6)=>{const H=G.H;for(const u of G.mobs){if(u.hitT>0)u.hitT-=dt;u.tint=u.tn;if(u.dead){u.dt=(u.dt||0)+dt;/* 맞은 쪽으로 밀리며 쓰러짐 */const k=Math.max(0,1-u.dt/.55);if(k){const d=Math.hypot(u.x-H.x,u.z-H.z)||1;u.x+=(u.x-H.x)/d*dt*4.2*k*(u.sw||1);u.z+=Math.min(0,(u.z-H.z)/d)*dt*4*k}u.anS=1.5;continue}const d=Math.hypot(u.x-H.x,u.z-H.z);u.ry=Math.atan2(H.x-u.x,H.z-u.z);if(d>1.7){const w=v*(u.sw||1);u.an=w>2.4?'run':'walk';stp(u,w);u.x+=(H.x-u.x)/d*dt*w;u.z+=(H.z-u.z)/d*dt*w}else{u.an='atk';u.anS=1}}};const KEY=(t,x,y,z,c=0xffd6b0,i=.6)=>[x,y,z,c,i*fl(t),50,0,1.5,0],RIM=(x=-2.2,c=0xd8e4ff,i=4)=>[x,3.1,-2.4,c,i,44,0,1.4,0];
A('s21_ama',{cls:0,d:3.4,pl:{...PINE,x:-1},ry:1.15,air:'rain',
 async set(){await FM.gear('bow');mob(['zombie','fallen','skel'],9,6,11,.4,3.4,1.1,'run',1)},
 tick(t,dt){charge_(dt,1.6);if(t>.15&&!FM.c1){FM.c1=1;FM.cast(8,6.5,2.0)}FM.gaze(0,0)},
 cam:t=>C2(t,3.4,{p:[.35,1.3,2.5],l:[.25,1.5,0],v:36,f:[.1,1.65,.1],a:.022,r:-2},{p:[.1,1.15,3.3],l:[1.0,1.4,0],r:-3}),
 L:t=>({...moon(1.8),h:0,k:KEY(t,2.8,2,1.6),r:RIM()})});
A('s22_sor',{cls:6,d:3.9,pl:{...HILL,x:1.5},ry:1.35,
 async set(){await FM.gear('w_staff');G.H.x-=2.2;mob(['zombie','fallen','skel','bandit'],14,5.5,11,-4.5,1.2,1.1,'run',1)},
 tick(t,dt){charge_(dt,1.0);if(t>.1&&!FM.c1){FM.c1=1;FM.cast(29,4.9,-.4)}},
 cam:t=>C2(t,3.9,{p:[-1.9,.75,4.4],l:[-1.0,1.7,0],v:42,f:4.3,a:.022,r:1.5},{p:[-.6,.7,7.6],l:[.5,2.3,0],f:7.6},0),
 L:t=>({...moon(1.6),h:0,k:KEY(t,1.5,.7,3.4,0xffb078,.35+1.4*ss3(.7,1.3,t)),r:RIM(),p:[[1.2,1.6,1.2,FI,4*ss3(.8,1.4,t)*fl(t,2),9]]})});
A('s23_ass',{cls:1,d:2.6,pl:{...GATE,x:-5},ry:Math.PI/2,
 async set(){mob(['bandit','skel','zombie'],8,1.3,5.5,-2,1.6,1.0,'run',1)},
 tick(t,dt){charge_(dt,2.2);const H=G.H,L=near_(H.x,H.z,6).sort(by(H));if(t>.1&&!FM.c1&&L[0]){FM.c1=1;FM.cast(9,1.5,0,L[0])}if(t>.95&&!FM.c2&&L[0]){FM.c2=1;FM.cast(6,1.5,0,L[0]);FM.later(1.2,()=>near_(H.x,H.z,2.8).forEach(die_))}},
 cam:t=>{const x=G.H.x-FM.o.x,z=G.H.z-FM.o.z;return{p:[x+.6,.85,z+3.3-t*.2],l:[x+.5,1.3,z-1],v:40,f:3.3,a:.022,r:-4+t*2,h:2}},
 L:t=>({...moon(1.6),h:0,k:[2.6,2.2,2.2,0xffd0a4,1,50,.6,1.2,0],r:[-2,3.4,-3,0xcfe0ff,5,50,.5,1.2,0]})});
/* 기술 장면: 주인공은 왼쪽, 적은 오른쪽에서 몰려오고 사진기는 앞에서 봄. 가까운 적이 렌즈를 가리지 않음 */
const DUEL=(n,cls,pl,gear,K,N,cast,o={})=>A(n,{cls,d:o.d||2.8,pl,ry:o.ry===undefined?1.0:o.ry,air:o.air,
 async set(){await FM.gear(...gear);G.H.x-=1.7;mob(K,N,...(o.area||[2.2,8.5,-4.5,1.0]),1.1,'run',1)},
 tick(t,dt){const H=G.H;charge_(dt,o.v||1.5);for(const u of G.mobs)if(u.z>H.z+.25)u.z-=dt*2.2;if(t>.1&&!FM.c1){FM.c1=1;const L=near_(H.x,H.z,9).sort(by(H));FM.cast(cast[0],cast[1],cast[2],o.tg?L[0]:null)}if(t>(o.hit||1.1))near_(hx().x+(o.hx===undefined?cast[1]-1.7:o.hx),hx().z+cast[2],o.hr||2.4).forEach(die_);if(o.air==='ember')ember(dt)},
 cam:o.cam||(t=>C2(t,o.d||2.8,{p:[-.9,.7,4.4],l:[-.2,1.45,-.5],v:40,f:4.3,a:.022,r:-2,...(o.c0||{})},{p:[-.3,.8,5.0],l:[.1,1.55,-.5],f:5,...(o.c1||{})},0)),
 L:t=>({...moon(1.6),h:0,k:[.4,1.2,3.2,o.k||0xffd6b0,(o.ki||.9)*fl(t),55,-1.2,1.5,0],r:[-3.4,3.2,-2.6,o.r||0xd8e4ff,4.5,46,-1.5,1.4,0],p:[[1.6,2.4,-1,o.p||0xffc890,o.pi||.8,8]]})});
DUEL('s24_dru',3,{...PINE,x:-3},['w_pole',0],['wolf','zombie','hulk'],9,[6,4.0,-.6],{k:0xffb078,p:FI,pi:2});
DUEL('s25_nec',4,{...HILL,x:-4},['w_wand',0],['fallen','bandit','zombie'],11,[18,2.5,0],{k:0xe4ecd0,hx:0,hr:4});
DUEL('s26_pal',5,{...GATE,x:-3.5},['w_mace','a_buck'],['skel','zombie','ghost','fallen'],10,[29,5.2,-1.4],{tg:1,k:0xffecc8,area:[3.5,8.5,-4.5,-.2],c0:{p:[-.9,.6,5.6],l:[.2,1.9,-.5],v:43,f:5.4},c1:{p:[-.3,.7,6.6],l:[.6,2.2,-.5],f:6.5}});
DUEL('s27_bar',2,{...VILL,x:-2},['w_axe','w_axe'],['zombie','fallen','hulk','skel','bandit'],18,[28,3.9,-.5],{d:3.2,air:'ember',hit:.9,hr:2.2,hx:.5,k:0xffd2a8,r:0xffb480,p:FI,pi:2,area:[1.0,7.5,-4.5,-.3],cam:t=>{const x=G.H.x-FM.o.x,z=G.H.z-FM.o.z;return{p:[x*.8-.5+t*.25,.65,z+4.1-t*.15],l:[x+.1,1.35,z-.4],v:40,f:4.1,a:.022,r:-3+t*1.5,h:2}}});
/* ═══ 28. 일곱 사람과 제목 ═══ */
const MEN=[['ass',-3.3,-.9],['dru',-2.25,-.35],['ama',-1.15,.15],['bar',0,.5],['sor',1.1,.1],['pal',2.25,-.4],['nec',3.3,-.95]];
A('s28_title',{hide:1,d:8.2,pl:{...GATE,go:1,b:1.05,z:13},air:'rain',
 async set(){if(!PLC.g){PLC.g=new T.Group();sc.add(PLC.g)}for(const M of PLC.men.slice())plManFree(M);FM.men=MEN.map(([id,x,z],i)=>{const M=plMan('f'+i,id);M.X=FM.o.x+x;M.Z=FM.o.z+z;M.ry=x*-.06;M.hide=0;return M});await Promise.all(MEN.map(m=>plLn(m[0])));await new Promise(r=>setTimeout(r,60));for(const M of FM.men){M.x=0;M.z=40;if(M.q){M.q.castShadow=true;M.q.receiveShadow=true;M.q.frustumCulled=false}}FM.X.push(PLC.g);FM.plg=1},
 tick(t,dt){for(const M of FM.men){plManTick(M,dt);M.g.position.set(M.X,0,M.Z)}fog(-4,-4,dt,0x98a4b8,.14,4);fog(4,-5,dt,0x98a4b8,.14,4);ember(dt,6,-6,2)},
 cam:t=>{const k=ss3(0,1,t/3.2),j=t/8.2;return{p:[mix(-1.5,.0,k),mix(1.15,.8,k),mix(3.9,8.8,k)+j*.9],l:[mix(-.2,0,k),mix(1.5,3.35,k),-3],v:mix(34,40,k),f:[0,1.4,.5],a:.024,r:mix(-2,0,k)}},
 L:t=>({...moon(1.6),h:0,k:[0,4,-9,0xa8caff,12*fl(t*.5),75,0,1.2,0],r:[3.5,2.6,6.5,0xffe0c0,1.3*(1-.4*ss3(2.5,6,t)),60,0,1.4,0],p:[[-5,2.4,-5,FI,2.4*fl(t),12],[5,2.4,-5,FI,2.4*fl(t,3),12]]})});
return 1})()
