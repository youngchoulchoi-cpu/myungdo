'use strict';
/* ── 인물 고르기: 단추마다 게임 속 진짜 기술 ──
   마당에는 싸움터가 없으므로 빈 싸움터(적 없음, 벽 없음) 하나를 따로 두고, 부리는 동안만 G 에 끼워 게임의 doSk·actTick·misTick·fxTick 을 그대로 돌림.
   그래서 화살도 불덩이도 소리도 게임의 것 그대로이고, 맞을 이가 없어 피해 셈은 일어나지 않음. 과녁은 카메라를 비낀 마당 한쪽.
   [갈래, 게임 기술 번호(-1 보통 공격), 과녁까지(m), 카메라에서 비껴 도는 각(도), 맨손 그림] */
const SLX={w:null,t:9,ph:0,k:1,dx:0,tx:0,tz:0,r:0,n:{},T:{
 ama:[[[-1],13,74],[[0,5,4],7.5,70]],ass:[[[-1],1.5,48,'cut'],[[],1.6,55,'kick']],bar:[[[-1],1.5,60,'smash'],[[3],3.2,0,'cry']],dru:[[[-1],1.5,48,'pound'],0],
 nec:[0,[[-1],1.7,52,'stab']],pal:[[[-1],1.5,46,'mace'],[[18,11,15],0,0]],sor:[0,[[14,13],4.6,64]]}};
{const S_=Math.sin,C_=Math.cos,P=Math.PI/180,mk=()=>{const m={A:{id:'sel',kind:'field',n:''},thm:{day:1,in:0,f:'tx_floor',gd:0xffffff,dst:0xb0a090,get mp(){const q=PLC.g&&PLC.g.getObjectByName('pave');return q&&q.material.map||null}},objs:[],mobs:[],drops:[],w:1,h:1,at:(x,z)=>Math.hypot(x-SEL.H.x,z-SEL.H.z)>SLX.r?0:1,see:()=>true,ok:()=>true,los:()=>true,free:(x,z)=>({x,z})};return{c:null,H:SEL.H,m,maps:{},mobs:[],pets:[],mis:[],fld:[],drops:[],walls:[],wards:[],traps:[],storms:[],buffs:{},aura:-1,S:{},town:0,act_:[],fr_:[],form:null,boss:null,slow:0,slowMis:0,shake:0,paused:0,ch:{n:{},t:0},aurL:[],auraB:{},noMp:1e9}};
 /* 그동안만 바꿔 끼움. 때(G.t)는 함께 흐름 */
 const KEY=[];SLX.run=f=>{const w=SLX.w||(SLX.w=mk());if(!KEY.length)for(const k in w)KEY.push(k);const s={};for(const k of KEY){s[k]=G[k];G[k]=w[k]}try{return f(w)}catch(e){fxErr(e)}finally{for(const k of KEY){w[k]=G[k];G[k]=s[k]}}};
 const at=(d,y=0)=>{const H=SEL.H,a=H.ry;return[H.x+S_(a)*d,y,H.z+C_(a)*d,a]};
 /* 맞을 이가 없는 몸짓에 닿는 곳의 흔적: 바람, 땅, 먼지, 불꽃 */
 const X=VFX,HIT={
  cut(){const[x,y,z,a]=at(1.25,1.15);X.slip(x,y,z,a+1.5,1.5,0xeef2fa);X.sparks(x,y,z,{n:10,a:a+1.1,wd:.35,v:7,up:.3,c:0xe8f0ff,life:.3});X.air(x,y,z,{s:1.3,c:0xdfe6f0,al:.4,life:.2});X.smoke(x,.15,z,{n:3,a:a+1.2,wd:.6,v:3,s:.7,c:X.dustC(),al:.55,up:.3,life:.8})},
  kick(){const[x,y,z,a]=at(1.35,1.1);X.air(x,y,z,{s:1.9,c:0xe8ecf4,al:.6,life:.22});X.shock(x,y,z,2.2,1);for(let i=0;i<3;i++)X.slip(x+S_(a)*i*.35,y,z+C_(a)*i*.35,a,1.7,0xf0f2f6);X.sparks(x,y,z,{n:14,a,wd:.5,v:9,up:.25,c:0xfff0d8,life:.3});X.smoke(x,y-.2,z,{n:5,a,wd:.5,v:6,s:.9,c:X.dustC(),al:.6,up:.2,life:.7,drag:3});X.crest(SEL.H.x,SEL.H.z,2,{n:14,s:.9,T:.2,al:.6,y:.15,up:.3,life:.7});SLX.sk=.3},
  /* 땅이 깨짐: 날 끝이 닿는 자리에서(g_brk.js) */smash(){X.brkAt(SEL.e.o,2)},
  pound(){X.brkAt(SEL.e.o,1,1);const[x,,z]=at(1.45);X.paper(x,.3,z,{n:7,kd:'leaf',c:0x6c7444,s:.09,r:.7,v:2.4,up:2.2,life:1.5})},
  mace(){X.brkAt(SEL.e.o,1);const[x,,z,a]=at(1.35);X.sparks(x,.6,z,{n:16,a,wd:1,v:8,up:.7,c:0xffe0a0,life:.4});X.glow(x,.5,z,{s:1,c:0xffd890,life:.14,al:.8})},
  stab(){const[x,y,z,a]=at(1.7,1.2);X.line(x-S_(a)*1.5,y,z-C_(a)*1.5,x+S_(a)*.7,y,z+C_(a)*.7,{w:.13,c:0xdff2dc,al:.9,life:.18});for(let i=0;i<2;i++)X.slip(x-S_(a)*i*.5,y,z-C_(a)*i*.5,a,1.4,0xdcefe0);X.air(x,y,z,{s:1.1,c:0xd8e8dc,al:.5,life:.18});X.sparks(x,y,z,{n:9,a,wd:.18,v:10,c:0xd8ffd0,life:.28});X.smoke(x,.15,z,{n:3,a,wd:.4,v:4,s:.8,c:X.dustC(),al:.6,up:.25,life:.9})}};
 /* 부리기. 되돌림 1: 이쪽에서 했음 */
 SLX.go=(i,sel)=>{const e=SEL.e,M=e&&SELM[e.id]&&SELM[e.id][i],D=SLX.T[e&&e.id]&&SLX.T[e.id][i];if(!M||!D||!SEL.H.o&&!e.o)return 0;const H=SEL.H,A=H.act;H.o=e.o;if(A&&SLX.t<Math.min(.3,M[2]*.4))return 1;/* 가려졌던 그림을 되살림 */if(SEL.sv)for(const q of SEL.sv.hide)if(q.userData.fxk||!q.visible&&(q.isInstancedMesh||q.geometry&&q.geometry.isInstancedBufferGeometry))q.visible=true;
  const T_=M[2],L=D[0],n=SLX.n[e.id+i]=((SLX.n[e.id+i]===undefined?-1:SLX.n[e.id+i])+1)%Math.max(1,L.length),s=L[n],ph=i,a=selFace()-.06+D[2]*P*(innerWidth<innerHeight&&D[2]?.72:1),[sx,sz]=PLV[PLC.v].spot,hit=D[3];SLX.ph=ph;SLX.a=D[1]?a:selFace();SLX.t=0;SLX.T_=T_;SLX.on=1;SLX.r=hit?9:D[1]||9;SLX.tx=D[1]>2?S_(a)*Math.min(D[1],5):hit==='smash'?1.5:0;SLX.tz=C_(a)*Math.min(D[1],5);SEL.fr=0;
  SLX.run(w=>{H.x=sx;H.z=sz;H.y=0;H.ry=SLX.a;H.act=null;H.mvA=undefined;H.stT=0;H.dead=0;H.hp=H.mp=1e6;H.scd={};w.fr_=G.fr_=[H];const c=G.c={...e.c,sk:e.c.sk.slice(),buff:{}};G.aura=-1;calc();const S=G.S;S.at=T_;S.ct=T_;S.repl=1;S.sk=S.sk?S.sk.slice():[];for(const q of L)if(q>=0){c.sk[q]=Math.max(c.sk[q]||0,8);S.sk[q]=Math.max(S.sk[q]||0,8)}S.mmp=S.mhp=1e6;
   const x=sx+S_(a)*(D[1]||2),z=sz+C_(a)*(D[1]||2),men=hit&&/^(bar|dru|pal|nec)$/.test(e.id)&&typeof SFN!=='undefined'&&SFN.men,mk_={smash:'two',pound:'two',mace:'one',stab:'stab',cry:'cry3'}[hit],quiet=f=>{const v=AU.vs;AU.vs=0;try{f()}finally{AU.vs=v}};
   if(hit==='kick'||hit==='cry'||e.id==='pal'&&i===1){const f=hit==='kick'?.42:hit==='cry'?.34:.42;hAct(T_,f,hit==='kick'?'punch':'spell',()=>{if(hit==='kick'){sfx('kick',.8);HIT.kick()}else if(hit==='cry'){const g=()=>castSk(HERO[2].sk[3],8,H,x,z,null);g();SLX.cry(sx,sz)}else{G.aura=s;auraCalc();sfx('buff',.8);SLX.au=3.4}});e.o.mvk=hit==='cry'?'cry':hit==='kick'?'kick-tail':'';if(e.id==='pal'&&CST.on&&CST.go(e.o,'pal','self',T_,f,H.act));else CST.stop(e.o)}
   else{e.o.mvk='';const go=()=>doSk(s,x,z,null);men?quiet(go):go();const A=H.act;if(A){/* 게임의 빠르기 대신 보여 주는 빠르기로: 몸짓과 놓는 때는 함께 늘어남 */if(Math.abs(A.T-T_)>.02&&A.f.length===1){const f=A.f[0][0];A.T=T_;if(e.o.hd)e.o.hd=T_;if(e.o.lock>0)e.o.lock=T_;const C=e.o.cst;if(C&&C.c&&C.c.act===A){C.c.T=T_;C.c.h=T_*f}}if(hit){const q=A.f[0],g=q[1];q[1]=()=>{g();HIT[hit]();if(!men&&hit!=='cut')sfx('smash',.6)}}}}
   SLX.hitT=H.act&&H.act.f[0]?H.act.f[0][0]*T_:T_*.4;/* 목소리는 늘 성우 것만. 파일이 아직 없으면 조용함 */const vk=men?mk_:{ama:['bow','arrow'],ass:['slash','kick'],dru:[,'wind'],nec:['curse'],pal:[,'aura'],sor:['fire','ltn']}[e.id];SLX.men=typeof SFN!=='undefined'&&SFN.men?1:0;if(SLX.men&&vk)SFN.men(e.id,men?vk:vk[i],T_,{at:SLX.hitT})});
  if(!SLX.men&&(!sel||!SDV['v_'+e.id+'_sel.mp3']))selVoice(e.id,M[5]);return 1};
 /* 함성: 터져 나간 숨이 마당의 먼지를 둥글게 밀어냄 */
 SLX.cry=(x,z)=>{for(let j=0;j<3;j++)X.crest(x,z,3+j*1.5,{n:26,s:1.3+.3*j,T:.34+.08*j,al:.75-.12*j,y:.25,up:.35,life:1.2,d:j*.14});X.shock(x,1.3,z,5,1.6);X.decal('crack',x,z,{r:1.3,glow:0,life:3});X.frag(x,.1,z,{n:12,mat:1,v:5,up:1.1,s:.07});X.paper(x,.3,z,{n:10,kd:'leaf',c:0x7a6a44,s:.09,r:1.5,v:4,up:1.8,life:1.8});SLX.sk=1};
 SLX.clr=()=>{if(!SLX.w)return;SLX.run(()=>{clrField();G.aura=-1;G.aurL=[];G.buffs={}});SEL.H.act=null;SLX.au=0;SLX.on=SLX.on?2:0};
 /* 다 걷음: 남은 그림이 없게 때를 마저 흘림 */
 SLX.end=()=>{if(!SLX.w)return;SLX.clr();SLX.run(()=>{const v=AU.vs;AU.vs=0;try{for(let i=0;i<16;i++){skTick(.5);fxTick(.5)}}finally{AU.vs=v}});SLX.w.c=null;SLX.w.S={};SLX.w=null;SLX.on=0;SLX.t=9;SLX.k=1;SLX.dx=SLX.tx=0};
 SLX.tick=dt=>{if(!SLX.on)return;const H=SEL.H;SLX.t+=dt;const live=H.act||SLX.au>0||SLX.w&&SLX.w.mis.length;if(live)SLX.lt=0;else if((SLX.lt=(SLX.lt||0)+dt)>7&&SLX.on){SLX.on=0;return}
  /* 부리는 동안 과녁을 보다가, 끝나면 앞으로 돌아섬 */if(SEL.pt.size)SLX.hold=0;else if(SLX.on===1){if(SLX.t<SLX.T_+.35&&!SEL.fr){SEL.ry+=angD(SEL.ry,SLX.a)*(1-Math.exp(-dt*15));SLX.hold=1}else if(SLX.hold){SLX.hold=0;SEL.fr=1}}
  if(SLX.au>0&&(SLX.au-=dt)<=0)SLX.run(()=>{G.aura=-1;auraCalc()});
  H.ry=H.act?SLX.a:SEL.ry;FT.value-=dt;SLX.run(()=>{G.t+=dt;if(H.act)actTick(dt);skTick(dt);misTick(dt);fxTick(dt);if(G.shake>0){SLX.sk=Math.max(SLX.sk||0,G.shake*3);G.shake=0}});if(SLX.sk>0){SEL.shk=Math.max(SEL.shk||0,SLX.sk);SLX.sk=0}};
 /* 그림이 화면을 벗어나지 않게 카메라가 조금 물러나고 비켜섬. need 사람에서 과녁까지 */
 SLX.cam=(dt,hv,H,q)=>{const on=SLX.on===1&&SLX.t<SLX.T_+1.1&&SLX.tx&&!SEL.ins,nx=on?Math.abs(SLX.tx)*(H>innerWidth?.62:.9):0,w=hv*q.w/H/2,k=on?clamp((nx*.62+.9)/w,1,2.1):1,e=1-Math.exp(-dt*(on?7:2.6));SLX.k+=(k-SLX.k)*e;SLX.dx+=((on?SLX.tx*.34:0)-SLX.dx)*e;return SLX.k};
 {const f=selAct;selAct=function(i,sel){const e=SEL.e;if(i>1||!e||!e.o||!e.o.g.visible)return f(i,sel);SEL.idle=0;clearTimeout(SEL.at);SEL.sp=0;selBtn();SEL.mi=i;if(!SLX.go(i,sel))f(i,sel)}}
 {const f=selPick;selPick=function(key){if(key!==SEL.key)SLX.clr();return f(key)}}
 {const f=selOff;selOff=function(c){if(SEL.on)SLX.end();return f(c)}}
}