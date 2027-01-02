'use strict';
/* ── 능력 풀이 ── 가방·능력·용병 창의 수치를 누르거나 마우스를 올리면 합이 얼마일 때 몇 프레임인지 단계마다 보임. 1초는 25프레임.
   셈은 모두 g_core.js 의 것(atFr, CTB, HTB, frwE, mfE, mrcFr)을 그대로 불러 씀: 여기 숫자를 따로 적지 않음 */
const STX={k:'',el:null,at:null};
/* 합을 0 부터 올려 가며 프레임이 줄어드는 자리만 모음 */
const sxStep=(f,to)=>{const R=[[0,f(0)]];for(let i=1;i<=to;i++){const n=f(i);if(n<R[R.length-1][1])R.push([i,n])}return R};
function sxData(k){const c=G.c,S=G.S,id=HERO[c.cls].id,m=G.pets.find(p=>p.merc&&!p.dead),r=v=>Math.round(v||0),
 fr=(t,nm,now,L,x='')=>{let on=0;L.forEach(([a],i)=>{if(now>=a)on=i});const nx=L[on+1];return{t,h:[nm,'한 번에','1초에'],L:L.map(([a,n],i)=>[a+'%',n+'프레임',(25/n).toFixed(1)+'번',i===on]),d:`지금 합 <b>${now}%</b>. ${nx?`<b>${nx[0]-now}%</b>만 더 모으면 ${nx[1]}프레임입니다.`:'가장 빠른 단계입니다.'} 단계 사이의 수치로는 빨라지지 않습니다.${x}`}},
 /* 유일한 물건이 몇 배 잘 나오는지를 0.25배씩 끊어, 거기에 드는 합을 거꾸로 셈함 */
 mf=(t,v,x)=>{const X=e=>(1+e/100).toFixed(2).replace(/0$/,'')+'배',P=[0];for(let e=25;e<=225;e+=25){let a=Math.ceil(250*e/(250-e));while(mfE(a,250)<e)a++;P.push(a)}let on=0;P.forEach((a,i)=>{if(v>=a)on=i});const nx=P[on+1];return{t,h:['필요한 합','유일','짝','희귀','마법'],L:P.map((a,i)=>[fmt(a)+'%',...[250,500,600,0].map(d=>X(mfE(a,d))),i===on]),d:`지금 합 <b>${fmt(v)}%</b>: 유일 ${X(mfE(v,250))}, 짝 ${X(mfE(v,500))}, 희귀 ${X(mfE(v,600))}.${nx?` <b>${fmt(nx-v)}%</b>를 더 모으면 다음 줄입니다.`:''} 사이의 값도 조금씩 오르며, 많이 모을수록 덜 오릅니다.${x} 룬·보석·부적·엽전에는 쓰이지 않습니다.`}},
 mlv=G.town||!G.m?Math.min(85,c.lv):aLv(G.m.A,c.diff),
 /* 방어: 내 레벨 만한 곳의 적이 나를 맞힐 확률이 그만큼 되는 방어 */
 df=(t,v,lv)=>{const ar=mAR(mlv,c.diff),k=200*mlv/(mlv+lv),P=[95,80,65,50,40,30,20,10,5].map(p=>[p,Math.ceil(ar*(k/p-1))]).filter(q=>q[1]>0),now=Math.round(hitP(ar,v,mlv,lv));let on=-1;P.forEach((q,i)=>{if(v>=q[1])on=i});return{t,h:['필요한 방어','맞을 확률'],L:P.map(([p,a],i)=>[fmt(a),p+'%',i===on]),d:`지금 방어 <b>${fmt(r(v))}</b>: 레벨 ${mlv} 적의 공격에 맞을 확률 <b>${now}%</b>. 주문에는 쓰이지 않고, 5% 아래로는 내려가지 않습니다.`}}, cr=(t,A,x='')=>{const v=Math.round(critP(A));return{t,h:['갈래','확률'],L:[['급소(기술·장비)',r(A.crit)+'%'],['치명타(장비)',r(A.ds)+'%'],...(A===S?[['무기 수련(기술)',r(A.wmCrit)+'%']]:[]),['합친 확률',v+'%',1]],d:'하나씩 차례로 굴리므로 그냥 더한 값보다 조금 작습니다. 터지면 무기 피해가 두 배입니다. 주문에는 쓰이지 않습니다.'+x}};
 if(k==='at')return fr('공격 속도','공격 속도 합',r(S.ias),sxStep(i=>atFr(S.fpd,i,S.wsp),400),' 지금 든 무기에 맞춘 표입니다.');
 if(k==='ct'){const q=CTB[id]||CTB.pal;return fr('시전 속도','시전 속도 합',r(S.fcr),q.slice(1).reduce((L,a,i)=>(L.push([a,q[0]-i-1]),L),[[0,q[0]]]),id==='sor'?' 번개와 연쇄 번개는 표가 따로 있어 조금 더 느립니다.':'')}
 if(k==='ht'){const q=HTB[id]||HTB.pal;return fr('일어서는 속도','일어서는 속도 합',r(S.fhr),q.slice(1).reduce((L,a,i)=>(L.push([a,q[0]-i-1]),L),[[0,q[0]]]),' 맞고 비틀거리는 시간입니다.')}
 if(k==='frw'){const v=r(S.frw),P=[0,10,20,30,45,60,80,100,150,200].filter(a=>a!==v);P.push(v);P.sort((a,b)=>a-b);return{t:'걸음 속도',h:['합','실제 빨라짐'],L:P.map(a=>[a+'%','+'+Math.round(frwE(a))+'%',a===v]),d:'걸음은 프레임 단계가 없이 조금씩 빨라지고, 많이 모을수록 덜 오릅니다.'}}
 if(k==='mf')return mf('좋은 물건 찾을 확률',r(mfAll()),'');
 if(k==='cr')return cr('치명타 확률',S);
 if(k==='df')return df('방어',S.def_,c.lv);
 if(k==='ar'){const d=mDF(mlv,c.diff),q=200*c.lv/(c.lv+mlv),P=[30,50,65,75,80,85,90,95].filter(p=>p<q).map(p=>[p,Math.ceil(d/(q/p-1))]),v=S.ar_;let on=-1;P.forEach((a,i)=>{if(v>=a[1])on=i});return{t:'명중',h:['필요한 명중','맞힐 확률'],L:P.map(([p,a],i)=>[fmt(a),p+'%',i===on]),d:`지금 명중 <b>${fmt(v)}</b>: 레벨 ${mlv} 적을 맞힐 확률 <b>${Math.round(hitP(v,d,c.lv,mlv))}%</b>. 95%가 끝입니다. 주문은 늘 맞습니다.`}}
 if(/^r_/.test(k)){const e=k.slice(2),K=ER[e],cap=S['cap_'+e],q=c.qb.res||0,raw=Math.round(S[K]-DRES[c.diff]-q);return{t:{fire:'불',cold:'냉기',ltn:'번개',pois:'독'}[e]+' 저항',h:['난이도','깎임','가득 차는 합','지금 장비면'],L:DIFF.map((n,i)=>[n,DRES[i]+'%',cap-DRES[i]-q+'%',Math.max(-100,Math.min(cap,raw+DRES[i]+q))+'%',i===c.diff]),d:`장비와 기술의 합 <b>${raw}%</b>${q?`, 임무로 얻은 ${q}%`:''}. 한계는 ${cap}%이고, 넘친 몫은 쓰이지 않습니다. 저항 75%면 그 속성 피해를 4분의 1만 받습니다.`}}
 if(k==='bl'){if(!S.sh)return{t:'막을 확률',h:['방패'],L:[['들지 않음',1]],d:'방패를 들어야 막을 수 있습니다.'};const hs=G.buffs.hshield?10:0,B=bs(S.sh).bl+[10,6,7,6,6,12,5][c.cls]+(S.block||0),P=[20,30,40,50,60,70,75].filter(p=>p>hs).map(p=>[p,Math.ceil((p-hs)*c.lv*2/B)+15]);let on=-1;P.forEach((a,i)=>{if(S.dex>=a[1])on=i});return{t:'막을 확률',h:['필요한 민첩','막을 확률'],L:P.map(([p,a],i)=>[fmt(a),p+'%',i===on]),d:`지금 민첩 <b>${fmt(S.dex)}</b>, 막을 확률 <b>${r(S.bl)}%</b>. 75%가 끝이고, 움직이는 동안에는 3분의 1로 줄어듭니다.`}}
 if(k==='dr'){const v=r(S.dr);return{t:'물리 피해 감소',h:['합','받는 피해'],L:[0,10,20,30,40,50].map((a,i,A)=>[a+'%',100-a+'%',v>=a&&!(v>=A[i+1])]),d:`지금 합 <b>${v}%</b>. 50%가 끝이고 더 모아도 줄지 않습니다.`}}
 if(k==='cb')return{t:'강타',h:['맞은 적','가까이','활·던지기'],L:[['보통 적','남은 생명의 25%','12.5%'],['이름난 적·두목','남은 생명의 12.5%','6.3%']],d:`때릴 때 <b>${r(S.cb)}%</b> 확률로 터집니다. 적의 물리 저항만큼 줄어듭니다.`};
 if(k==='ls'||k==='ms'){const v=S[k]||0;return{t:k==='ls'?'생명 흡수':'기력 흡수',h:['난이도','실제 흡수'],L:DIFF.map((n,i)=>[n,(v*[1,.5,.33][i]).toFixed(1).replace(/\.0$/,'')+'%',i===c.diff]),d:`장비 합 <b>${r(v)}%</b>. 무기로 준 물리 피해에서 가져오며, 어려운 난이도일수록 줄어듭니다.`}}
 if(!m)return null;
 if(k==='mat'){const B=1+((G.alB||{}).ias||0)*.0075,F=i=>mrcFr((1+120*i/(120+i)/100+(m.asF||0))*B);return fr(m.nm+'의 공격 속도','장비 합',r(m.asI),sxStep(F,400),B>1?' 기운과 함성으로 빨라진 몫이 더해진 표입니다.':'')}
 if(k==='mmf')return mf('좋은 물건: '+m.nm+' 몫까지',r(mfAll()+(m.mf||0)),` 용병이 잡으면 내 <b>${fmt(r(mfAll()))}%</b>에 용병 장비의 <b>${r(m.mf)}%</b>를 더합니다.`);
 if(k==='mdf')return df(m.nm+'의 방어',m.df,m.lv);
 if(k==='mcr')return cr(m.nm+'의 치명타 확률',m.crA||{});return null}
function sxHide(){if(STX.el)STX.el.hidden=true;if(STX.at&&STX.at.isConnected)STX.at.removeAttribute('aria-expanded');STX.k='';STX.at=null}
function sxShow(a){const k=a.dataset.sx,D=sxData(k);if(!D)return sxHide();hideTip();let e=STX.el;if(!e){e=STX.el=document.createElement('div');e.id='stx';e.setAttribute('role','tooltip');document.body.appendChild(e)}
 const two=D.L.length>5&&innerHeight<560,tb=L=>`<table><tr>${D.h.map(h=>`<th>${h}</th>`).join('')}</tr>${L.map(q=>{const n=D.h.length;return`<tr class="${q[n]?'on':''}">${q.slice(0,n).map(v=>`<td>${v}</td>`).join('')}</tr>`}).join('')}</table>`,h=Math.ceil(D.L.length/2);
 e.className=two?'w':'';e.innerHTML=`<h4>${esc(D.t)}</h4><div>${two?tb(D.L.slice(0,h))+tb(D.L.slice(h)):tb(D.L)}</div><p>${D.d}</p>`;e.hidden=false;STX.k=k;STX.at=a;a.setAttribute('aria-expanded','true');
 const r=a.getBoundingClientRect(),w=e.offsetWidth,H=e.offsetHeight,x=clamp(r.left+r.width/2-w/2,6,Math.max(6,innerWidth-w-6)),y=r.top-H-8>=6?r.top-H-8:r.bottom+8+H<=innerHeight-6?r.bottom+8:Math.max(6,(innerHeight-H)/2);e.style.transform=`translate(${x|0}px,${y|0}px)`}
{const of=e=>e.target.closest&&e.target.closest('[data-sx]');let tp='';
 addEventListener('pointerdown',e=>{tp=e.pointerType;/* 다른 곳을 누르면 닫음 */if(STX.k&&!of(e))sxHide()},true);
 addEventListener('click',e=>{const a=of(e);if(!a)return;const s=STX.k===a.dataset.sx&&STX.at===a;if(tp!=='mouse'&&s)return sxHide();sxShow(a)});
 addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const a=of(e);if(a){if(a!==STX.at)sxShow(a)}else if(STX.k)sxHide()});
 addEventListener('keydown',e=>{const a=of(e);if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();STX.at===a?sxHide():sxShow(a)}else if(STX.k&&e.key==='Escape'){e.stopPropagation();sxHide()}},true);
 /* 창이 바뀌거나 닫히면 함께 사라짐. 같은 창이 새로 그려졌을 뿐이면 그대로 둠 */
 const f=renderP;renderP=function(...a){const r=f.apply(this,a);if(STX.k&&!(STX.at&&STX.at.isConnected&&STX.at.dataset.sx===STX.k))sxHide();return r}}
