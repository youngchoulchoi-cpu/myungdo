'use strict';
/* 가방 다섯 개(100칸씩)와 옮기기, 조화의 함의 생김새와 움직임.
   자료는 c.inv 하나 그대로이고 y 로 가방을 나눔(put, bagOf 는 g_core.js). 그림은 tools/mkinv.py, 가방 속 함 그림(i_cube)은 아래 cubeMesh 를 투명 바탕에 찍은 것 */
UI.bag=0;UI.nu=new Set();UI.src=null;UI.ct=-1e9;
const bagL=k=>G.c.inv.filter(i=>bagOf(i)===k),bagUse=k=>bagL(k).reduce((a,i)=>a+bs(i).w*bs(i).h,0);
/* 새로 들어온 물건 표시: 보고 있지 않은 가방에만 점을 찍음 */
function bagNew(i){if(!(UI.open.has('inv')&&UI.bag===bagOf(i)))UI.nu.add(i.u)}
function bagTabs(){let h='';for(const i of bagL(UI.bag))UI.nu.delete(i.u);for(let k=0;k<BAGN;k++){const n=bagUse(k),nw=bagL(k).some(i=>UI.nu.has(i.u));h+=`<div class="bt${k===UI.bag?' on':''}${n>=BAGH*10?' full':''}${nw?' nw':''}" role="button" data-b="bag:${k}" style="--f:${n/BAGH/10}" aria-label="${k+1}번 가방, ${BAGH*10}칸 가운데 ${n}칸 참"><b>${k+1}</b><i></i><u></u></div>`}return`<div class="bags">${h}<div class="bt td" role="button" data-b="tidy">정리</div></div>`}
function bagTab(k){k=clamp(k,0,BAGN-1);if(k===UI.bag)return;const d=k>UI.bag?1:-1;UI.bag=k;UI.hv=-1;hideTip();sfx('ui');renderP();const g=$q('.gr[data-g=inv]');if(g){g.classList.remove('sr','sl_');void g.offsetWidth;g.classList.add(d>0?'sr':'sl_')}}
/* k번 가방의 첫 빈자리에 넣음. 겹쳐 쌓는 것은 그 가방에 있는 묶음부터 채움 */
function bagPut(i,k){const L=G.c.inv,b=bs(i);if(b.mx&&b.ty!=='tome')for(const o of L)if(o!==i&&bagOf(o)===k&&o.b===i.b&&(o.qt||0)<b.mx){const n=Math.min(b.mx-o.qt,i.qt);o.qt+=n;i.qt-=n;if(i.qt<=0)return 1}for(let x=0;x<10;x++)for(let y=k*BAGH;y<k*BAGH+BAGH;y++)if(fits(L,i,x,y,10,k*BAGH+BAGH)){i.x=x;i.y=y;L.push(i);return 1}return 0}
/* 보고 있는 가방부터, 없으면 다른 가방 */
function putSee(i){if(bagPut(i,UI.bag))return 1;if(!put(G.c.inv,i,10,0))return 0;if(G.c.inv.includes(i)){bagNew(i);say(`${bagOf(i)+1}번 가방에 넣었습니다`)}return 1}
/* 물건 그림이 번호표로 빨려 들어감 */
function flyTab(r,i,k){const t=$q(`.bt[data-b="bag:${k}"]`);if(!t||!r||!r.width)return;const q=t.getBoundingClientRect(),e=H_(`<div class="flyi"><i class="ic${bs(i).ic==='cube'?' cb':''}" style="${icoFit(icK(i),bs(i).w,bs(i).h,CELL()-2)}"></i></div>`);document.body.append(e);const x=r.left+r.width/2-e.offsetWidth/2,y=r.top+r.height/2-e.offsetHeight/2;const a=e.animate([{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${q.left+q.width/2-e.offsetWidth/2}px,${q.top+q.height/2-e.offsetHeight/2}px) scale(.22)`,opacity:.5}],{duration:230,easing:'cubic-bezier(.5,0,.9,.6)'});a.onfinish=a.oncancel=()=>{e.remove();const t=$q(`.bt[data-b="bag:${k}"]`);if(t)t.classList.add('got')}}
const tabNo=k=>{const t=$q(`.bt[data-b="bag:${k}"]`);if(t){t.classList.remove('no_');void t.offsetWidth;t.classList.add('no_')}say(`${k+1}번 가방에 자리가 없습니다`);sfx('no')};
/* 놓인 물건을 다른 가방으로 */
function bagMove(f,k){const{i,ctx}=f;if(k<0||k>=BAGN||ctx==='shop'||ctx==='inv'&&bagOf(i)===k)return;const el=$q(`#pns [data-u="${i.u}"]`),r=el&&el.getBoundingClientRect();takeOut(f);if(!bagPut(i,k)){if(f.L)f.L.push(i);else if(ctx==='belt')G.c.belt[f.k]=i;else if(ctx==='mercq')G.c.merc.eq[f.s]=i;else G.c.eq[f.s]=i;tabNo(k);return}sfx('leather',.5);if(f.s){if(ctx==='mercq')reMerc();changed()}else calc();renderP();flyTab(r,i,k)}
/* 들기, 되돌리기 */
function lift(f){const i=f.i;UI.src={u:i.u,ctx:f.ctx,s:f.s,k:f.k,L:f.L,x:i.x,y:i.y};takeOut(f);UI.held=i;heldUI();if(f.ctx==='mercq')reMerc();else if(f.s)changed();if(bs(i).cat==='c')calc();ui('all')}
function homeHeld(i){const q=UI.src,c=G.c;if(!q||q.u!==i.u)return 0;const ps=(L,H)=>L&&fits(L,i,q.x,q.y,L===c.cube?3:10,H)?(i.x=q.x,i.y=q.y,L.push(i),1):0;if(q.ctx==='inv')return ps(c.inv,Math.floor(q.y/BAGH)*BAGH+BAGH);if(q.ctx==='stash')return ps(q.L,10);if(q.ctx==='cube')return ps(c.cube,4);if(q.ctx==='belt'){if(c.belt[q.k])return 0;c.belt[q.k]=i;return 1}if(q.ctx==='mercq'){if(!c.merc||c.merc.eq[q.s])return 0;c.merc.eq[q.s]=i;reMerc();return 1}if(q.s&&!c.eq[q.s]&&canSlot(i,q.s)){c.eq[q.s]=i;changed();return 1}return 0}
function backHeld(){const i=UI.held;if(i&&homeHeld(i)){UI.held=null;heldUI();calc();ui('all');return 1}return 0}
function dropTab(k){const i=UI.held;if(!i)return;const h=$('held').getBoundingClientRect();if(bagPut(i,k)){UI.held=null;heldUI();sfx('leather',.5);calc();renderP();flyTab(h,i,k)}else{tabNo(k);backHeld()}}
/* 저장할 때 손에 든 것은 가방에 있는 셈으로 적고, 적은 뒤 다시 손에 둠. 빈자리가 없으면 겹쳐서라도 적어 잃지 않음 */
function heldSave(c){const i=UI.held;if(!i||c.inv.includes(i))return()=>{};const o={...i,x:0,y:0};out:for(let g=0;g<BAGN;g++)for(let x=0;x<10;x++)for(let y=g*BAGH;y<g*BAGH+BAGH;y++)if(fits(c.inv,o,x,y,10,g*BAGH+BAGH)){o.x=x;o.y=y;break out}c.inv.push(o);return()=>{const k=c.inv.indexOf(o);if(k>=0)c.inv.splice(k,1)}}
/* 보고 있는 가방만 큰 것부터 다시 놓음 */
function tidy(){if(UI.held)return;const c=G.c,k=UI.bag,L=bagL(k),old=L.map(i=>[i.x,i.y]),rest=c.inv.filter(i=>!L.includes(i)),q=i=>{const b=bs(i);return b.w*b.h*100+b.h*10},S=[...L].sort((a,b)=>q(b)-q(a)||(a.b<b.b?-1:a.b>b.b?1:0));c.inv=rest;for(const i of S)if(!bagPut(i,k)&&i.qt!==0){c.inv=[...rest,...L];L.forEach((i,n)=>{[i.x,i.y]=old[n]});sfx('no');return}calc();sfx('leather',.5);ui('all')}
/* 들고 있는 동안: 낄 수 있는 장비칸이 밝아짐 */
function slotHint(){const i=UI.held;for(const e of document.querySelectorAll('#pns .sl[data-s]'))e.classList.toggle('ok',!!i&&canSlot(i,e.dataset.s))}
/* 놓일 자리 미리 보기와 번호표에 머물면 그 가방이 펼쳐짐 */
let hvT=0;const hvOff=()=>{clearTimeout(hvT);UI.hv=-1;const h=$q('.bt.hv');if(h)h.classList.remove('hv')};
function heldAt(x,y){const i=UI.held,el=document.elementFromPoint(x,y),gr=el&&el.closest('.gr'),t=el&&el.closest('.bt[data-b^=bag]'),gs=document.querySelectorAll('.gh');if(t){const k=+t.dataset.b[4];if(k!==UI.bag&&UI.hv!==k){hvOff();UI.hv=k;t.classList.add('hv');hvT=setTimeout(()=>{if(UI.held&&UI.hv===k)bagTab(k)},350)}}else if(UI.hv>=0)hvOff();
 if(!i||!gr||gr.dataset.g==='shop'){gs.forEach(e=>e.remove());return}const k=gr.dataset.g,[L,W,H]=LISTS()[k],b=bs(i),c=CELL(),r=gr.getBoundingClientRect(),px=clamp(Math.round((x-r.left)/c-b.w/2),0,W-b.w),py=clamp(Math.round((y-r.top)/c-b.h/2),0,H-b.h),o=k==='inv'?UI.bag*BAGH:0,n=L.filter(q=>{const d=bs(q);return px<q.x+d.w&&q.x<px+b.w&&py+o<q.y+d.h&&q.y<py+o+b.h}).length;let g=gr.querySelector('.gh');gs.forEach(e=>e!==g&&e.remove());if(!g){g=document.createElement('div');gr.prepend(g)}g.className='gh '+(k==='cube'&&b.id==='cube'||n>1?'bad':n?'swp':'');g.style.cssText=`left:${px*c}px;top:${py*c}px;width:${b.w*c}px;height:${b.h*c}px`}
/* ── 끌기: 마우스는 바로, 손가락은 잠깐 누르고 있으면 들림. 옆으로 밀면 다음 가방 ── */
let DR=null,drS=-1e9;
const mobileBag=/iPad|iPhone|Android/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let bagTap=null,lastBagTap=0;
function selectBagItem(el,f){
 const now=performance.now(),again=UI.tip?.i===f.i&&now-lastBagTap<350;
 lastBagTap=now;
 if(again){
  const actions=acts(f.i,f.ctx).map(a=>a[0]);
  const k=['mv','eq','off','mo','use'].find(a=>actions.includes(a)&&!(a==='mv'&&f.ctx==='belt'));
  if(k){lastBagTap=0;return doAct(k,f)}
 }
 showTip(el,f.i,f.ctx,1)
}
function dragOn(){const f=DR&&findIt(DR.u);if(!f||f.ctx==='shop'||UI.held||UI.mode){DR=null;return}DR.on=1;INP.x=DR.x;INP.y=DR.y;hideTip();if(DR.touch&&navigator.vibrate&&OPT.vib)navigator.vibrate(12);lift(f)}
function dragEnd(x,y){const d=DR,i=UI.held;DR=null;hvOff();document.querySelectorAll('.gh').forEach(e=>e.remove());if(!d||!d.on)return;drS=performance.now();if(!i)return;const el=document.elementFromPoint(x,y);if(el){if(el.closest('#pns,#belt'))placeHeld({target:el,clientX:x,clientY:y});else if(!d.touch&&el===$('cv')){UI.held=null;dropAt(G.H.x,G.H.z,i);heldUI();calc();save();return}}if(UI.held===i&&!backHeld())say('놓을 자리를 누르세요');else if(UI.held&&UI.held!==i)say('바꿔 든 물건을 놓을 자리를 누르세요')}
/* 창 그림을 한가할 때 미리 풀어 둠: 가방을 처음 열 때 멈칫하지 않게 */
const invPre=[];function preInv(){const t=[...document.querySelectorAll('style')].map(e=>e.textContent).join('');for(const u of new Set(t.match(/ui\/i_\w+\.webp\?v=\w+/g)||[])){const i=new Image();i.src=u;invPre.push(i);if(i.decode)i.decode().catch(()=>{})}/* 글씨도 한 번 짜 둠 */const w=H_('<div class="pn p_inv" style="position:fixed;left:-2000px;top:0;visibility:hidden"><h2>가방 조화의 함 보관함</h2><div class="bags"><div class="bt full"><b>123</b></div><div class="bt td">정리</div></div><div class="sl"><small>머리목무기몸방패손허리발</small></div><p class="gold">엽전 0123456789,냥</p></div>');document.body.append(w);w.offsetHeight;setTimeout(()=>w.remove(),400)}
function initBag(){const P=$('pns');setTimeout(preInv,2500);
 P.addEventListener('pointerdown',e=>{bagTap=null;if(DR&&DR.on||UI.held||UI.mode||e.pointerType==='mouse'&&e.button)return;const b=e.target.closest('.it'),w=e.target.closest('.bagw');if(DR)clearTimeout(DR.tm);DR=null;if(!b&&!w)return;const touch=e.pointerType!=='mouse';DR={id:e.pointerId,u:b&&b.dataset.u,w:!!w,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,touch};if(touch&&b){DR.tm=setTimeout(()=>{if(DR&&!DR.on)DR.ready=true},240)}});
 P.addEventListener('touchmove',e=>{if(DR&&DR.on&&e.cancelable)e.preventDefault()},{passive:false});P.addEventListener('touchstart',e=>{const el=e.target;/* 들면 화면을 다시 그려 누른 것이 사라지므로 그 물건에도 직접 닮 */if(el.closest('.it'))el.addEventListener('touchmove',v=>{if(DR&&DR.on&&v.cancelable)v.preventDefault()},{passive:false})},{passive:true});
 addEventListener('pointermove',e=>{const d=DR;if(d&&e.pointerId===d.id){d.x=e.clientX;d.y=e.clientY;const dx=d.x-d.x0,dy=d.y-d.y0;if(!d.on){if(!d.touch){if(!(e.buttons&1)){DR=null}else if(d.u&&Math.hypot(dx,dy)>6)dragOn()}else if(Math.hypot(dx,dy)>9){clearTimeout(d.tm);if(d.ready&&d.u){dragOn();return}d.moved=true;if(d.w&&Math.abs(dx)>44&&Math.abs(dy)<Math.abs(dx)*.6){DR=null;drS=performance.now();bagTab(UI.bag+(dx<0?1:-1))}}}else if(!d.touch&&!(e.buttons&1))return dragEnd(e.clientX,e.clientY)}else if(d&&d.on)return;if(UI.held){moveHeld(e.clientX,e.clientY);heldAt(e.clientX,e.clientY)}},true);
 addEventListener('pointerup',e=>{const d=DR;if(!d||e.pointerId!==d.id)return;clearTimeout(d.tm);if(d.on)return dragEnd(e.clientX,e.clientY);
 DR=null;
 /* 터치 뒤 합성 click이 마우스 이동으로 처리되지 않게 손을 뗄 때 선택 */
 if(!d.touch||!d.u||d.moved||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>9)return;
 const f=findIt(d.u),el=P.querySelector('.it[data-u="'+CSS.escape(d.u)+'"]');
 if(!f||!el||UI.held||UI.mode)return;
 bagTap=d.u;audioOn();selectBagItem(el,f)},true);
 addEventListener('pointercancel',e=>{const d=DR;if(!d||e.pointerId!==d.id)return;clearTimeout(d.tm);DR=null;hvOff();if(d.on)backHeld()},true);
 addEventListener('click',e=>{if(DR&&DR.on||performance.now()-drS<80){e.stopPropagation();e.preventDefault()}},true);
 /* 1~5: 물건 위면 그 번호 가방으로, 가방 창 위면 가방 바꾸기, 들고 있으면 넣기. 그 밖에는 원래대로 기술 */
 addEventListener('keydown',e=>{if(!G.on||!G.c||G.paused||!UI.open.has('inv')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||TUI||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;const m=/^Digit([1-5])$/.exec(e.code||'');if(!m)return;const k=m[1]-1,q=$q('#pns .it:hover'),f=q&&findIt(q.dataset.u);if(UI.held)dropTab(k);else if(f&&f.ctx!=='shop'){hideTip();if(f.ctx==='inv'&&bagOf(f.i)===k)return e.stopImmediatePropagation();bagMove(f,k)}else if($q('.p_inv:hover'))bagTab(k);else return;e.stopImmediatePropagation();e.preventDefault()},true)}
/* ── 조화의 함 ── */
const CUT=900,cubeBusy=()=>performance.now()-UI.ct<CUT;
function cubeHTML(c){const t=performance.now()-UI.ct;return`<div class="cubx${t<CUT?' run':''}" style="--c:${c}px;--d:${-Math.max(0,Math.min(CUT,t))|0}ms"><i class="bx_"></i>${gridHTML('cube',c)}<div class="lid"><i class="li"></i><i class="l2"></i><i class="lg"></i><i class="ls"></i></div></div>`}
/* 셈은 누른 순간 이미 끝나 있고(cubeDo), 뚜껑이 닫힌 사이에 칸을 새로 그림. 그래서 도중에 창을 닫거나 또 눌러도 물건은 그대로임 */
function cubeAnim(ok){const e=$q('.cubx');if(!ok){if(e){e.classList.remove('nah');void e.offsetWidth;e.classList.add('nah')}return}UI.ct=performance.now();if(e){e.style.setProperty('--d','0ms');e.classList.add('run')}const c=G.c,go=()=>{if(G.c===c)ui('all')};setTimeout(go,260);setTimeout(()=>{if(G.c===c&&UI.open.has('cube'))sfx('uniq',.5)},640);setTimeout(go,CUT+20)}
/* 바닥에 놓인 함: 상자, 뚜껑, 모서리 쇠, 발 */
let cuG=null;function cubeMesh(){if(!cuG){const L=f=>{const t=texL.load('ui/'+f);t.anisotropy=4;return t},cc=L('i_cc.webp');cc.encoding=T.sRGBEncoding;const m=new T.MeshStandardMaterial({map:cc,normalMap:L('i_cn.webp'),metalness:.9,roughness:.5,envMapIntensity:2,color:0x55565a}),br=new T.MeshStandardMaterial({color:0x9a6c34,metalness:1,roughness:.30,envMapIntensity:2.1}),sd=new T.MeshStandardMaterial({color:0x5a3c1c,metalness:1,roughness:.38,envMapIntensity:2});m.normalScale.set(1.7,1.7);/* 옆면은 빛을 덜 받아 까맣게 죽으므로 따로 밝게 */const ms=m.clone();ms.color.set(0xffffff);ms.metalness=.55;sd.metalness=.6;sd.color.set(0x7a5630);const g=cuG=new T.Group(),A=(ge,mt,x,y,z)=>{const q=new T.Mesh(ge,mt);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q};A(new T.BoxGeometry(.60,.36,.60),ms,0,.25,0);A(new T.BoxGeometry(.66,.13,.66),[sd,sd,m,sd,sd,sd],0,.50,0);A(new T.BoxGeometry(.675,.02,.675),br,0,.545,0);A(new T.BoxGeometry(.63,.03,.63),br,0,.425,0);A(new T.BoxGeometry(.65,.045,.65),br,0,.075,0);const sp=new T.SphereGeometry(.036,14,10),ft=new T.SphereGeometry(.055,14,10);for(const x of[-1,1])for(const z of[-1,1]){A(sp,br,x*.315,.555,z*.315);A(ft,br,x*.26,.05,z*.26);const e=A(new T.CylinderGeometry(.022,.022,.36,8),br,x*.303,.25,z*.303)}const lk=A(new T.CylinderGeometry(.07,.07,.035,20),br,0,.40,.325);lk.rotation.x=Math.PI/2}return cuG}
{const f=dropMesh;dropMesh=function(d){if(d.i.b!=='cube')return f(d);const g=cubeMesh().clone();g.position.set(d.x,0,d.z);g.rotation.y=.45;d.g=g;sc.add(g)}}
