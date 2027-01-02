'use strict';
/* 창을 밀어 보지 않게: 칸 크기를 창에 맞추고(fitC), 긴 글과 목록은 쪽으로 넘기고(pgH), 좁은 화면에서는 번호표를 옆에, 엽전을 창 이름 줄에 둠. 모양은 index.html 「창 맞춤」 */
const WFT={k:'',c:0,rows:10,sp:0,hp:0,hr:0,pg:{}};
function fitC(b){return WFT.c||b}
const fitW=()=>innerWidth<760,fitLo=()=>innerHeight<=480;
/* 가게 물건을 한 쪽(n줄)에 온전히 들어가게 다시 늘어놓음: 쪽 사이에 걸쳐 잘리는 물건이 없음 */
function shopPk(n){const L=UI.shop&&UI.shop.L;if(!L||UI.shop.n===n)return;UI.shop.n=n;const P=[];for(const i of[...L].sort((a,b)=>a.y-b.y||a.x-b.x)){const{w,h}=bs(i);let ok=0;for(let p=0;!ok;p++){const g=P[p]=P[p]||new Uint8Array(n*10);for(let y=0;y+h<=n&&!ok;y++)for(let x=0;x+w<=10&&!ok;x++){let f=1;for(let a=0;a<w*h&&f;a++)if(g[(y+(a/w|0))*10+x+a%w])f=0;if(f){for(let a=0;a<w*h;a++)g[(y+(a/w|0))*10+x+a%w]=1;i.x=x;i.y=p*n+y;ok=1}}if(p>40)ok=1}}}
const shopR=()=>UI.shop?Math.max(4,...UI.shop.L.map(i=>i.y+bs(i).h)):0;
/* ── 쪽 넘기기: 글을 단으로 흘려 보내고 한 단씩 보임. 한 쪽에 다 들어가면 아무것도 달라지지 않음 ── */
const pgH=(k,h)=>`<div class="pgw" data-pg="${k}"><div class="pgc">${h}</div></div><div class="pgb" hidden><button data-b="pg:${k}:-1" aria-label="앞쪽"><i></i></button><span></span><button data-b="pg:${k}:1" aria-label="다음 쪽"><i class="nx"></i></button></div>`;
function pgFit(w){const k=w.dataset.pg,C=w.firstChild,b=w.nextSibling,pn=w.closest('.pn'),pb=w.closest('.pb'),g=18;C.style.cssText=w.style.cssText='';b.hidden=true;
 const fix=!pn.classList.contains('c'),pad=parseFloat(getComputedStyle(pb).paddingBottom)||0,nat=w.offsetHeight;let max;w.style.height='0px';
 /* 쓸 수 있는 높이 = 창이 가장 클 때의 안쪽 - 둘레의 다른 것 */
 const sk=w.closest('.skd');if(sk){const l=sk.lastElementChild;max=sk.getBoundingClientRect().bottom-l.getBoundingClientRect().bottom-10}else if(fix)max=pb.getBoundingClientRect().bottom-w.getBoundingClientRect().top-pad-(w.closest('.bx')?10:0);else max=parseFloat(getComputedStyle(pn).maxHeight)-pn.offsetHeight;
 if(nat<=max+1){w.style.height='';WFT.pg[k]=0;return}
 b.hidden=false;const H=Math.max(40,Math.floor(max-b.offsetHeight)),W=parseFloat(getComputedStyle(w).width),n=W>=600?2:1;w.style.height=H+'px';C.style.cssText=`height:${H}px;column-count:${n};column-gap:${g}px;column-fill:auto`;
 const cw=(W-g*(n-1))/n,all=Math.max(1,Math.round((w.scrollWidth+g)/(cw+g))),N=Math.ceil(all/n),p=WFT.pg[k]=clamp(WFT.pg[k]||0,0,N-1);w.dataset.n=N;C.style.transform=`translateX(${-p*(W+g)}px)`;w.scrollLeft=0;
 b.hidden=N<2;b.children[1].textContent=`${p+1} / ${N}`;b.children[0].disabled=p<1;b.children[2].disabled=p>=N-1}
function pgGo(k,d){const o=WFT.pg[k]||0,w=$q(`.pgw[data-pg="${k}"]`);if(!w)return;WFT.pg[k]=clamp(o+d,0,(+w.dataset.n||1)-1);if(WFT.pg[k]===o)return;sfx('ui');hideTip();pgFit(w);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)w.animate([{opacity:.2,translate:d*22+'px'},{opacity:1,translate:'0'}],{duration:150,easing:'ease-out'})}
/* ── 창마다의 배치 ── */
for(const k of['char','quest','wp','menu','help','cred']){const f=PH[k];PH[k]=function(...a){let h=f.apply(this,a),t='';if(k==='quest'||k==='wp'){const i=h.indexOf(k==='wp'?'<div class="ls">':'<div class="qx');if(i>0){t=h.slice(0,i);h=h.slice(i)}}return t+pgH(k,h)}}
/* 기술 설명도 쪽으로. 아주 낮은 세로 화면에서는 나무 위에 카드로 펼치고 누르면 접힘 */
{const f=PH.skill;PH.skill=function(...a){return f.apply(this,a).replace(/<div class="skt">([\s\S]*?)<\/div>(?=<div class="(ska|ldw)")/,(m,h)=>UI.sk.i===null?m:innerWidth<560||fitLo()?`<div class="skt skcd" data-b="skx" role="button" aria-label="설명 접기">${h}</div>`:`<div class="skt skp">${pgH('sk'+UI.sk.i,h)}</div>`)}}
/* 보관함 한 칸은 스무 줄: 다 보일 자리가 없으면 위와 아래로 나눠 봄 */
{const f=PH.stash;PH.stash=function(c){const h=f.call(this,c),i=h.indexOf('<div class="gr"'),j=h.lastIndexOf('<p class="gold">'),n=Math.min(STH,WFT.rows),all=n>=STH,L=G.c.stash[UI.st||0]||[],o=WFT.sp?0:1,part=a=>L.filter(x=>{const y=x.y+bs(x).h/2;return a?y>=STH/2:y<STH/2}).reduce((s,x)=>s+bs(x).w*bs(x).h,0)/(STH*5);
 let t=h.slice(0,i);if(!all)t=t.replace(/<\/div>\s*$/,`<div class="bt td hf" role="button" data-b="stv" style="--f:${part(o).toFixed(2)}" aria-label="${o?'아래쪽':'위쪽'} 칸 보기"><b>${o?'아래 칸':'위 칸'}</b><i></i><u></u></div></div>`);
 return`<div class="stw">${t}<div class="gvp" style="width:${10*c}px;height:${n*c}px">${h.slice(i,j).replace('style="',`style="margin-top:${all||!WFT.sp?0:-(STH-n)*c}px!important;`)}</div>${h.slice(j).replace('맡긴 엽전 ','<span>맡긴 엽전 </span>')}</div>`}}
{const f=PH.shop;PH.shop=function(c){const h=f.call(this,c),R=shopR(),n=WFT.hr||R;if(!UI.shop||n>=R)return h;const i=h.indexOf('<p class="hint">'),N=Math.ceil(R/n),p=WFT.hp=clamp(WFT.hp,0,N-1),y=p*n;return`<div class="gvp" style="width:${10*c}px;height:${n*c}px">${h.slice(0,i).replace('style="',`style="margin-top:${-y*c}px!important;`)}</div><div class="pgb"><button data-b="shv:-1" ${p?'':'disabled'} aria-label="앞쪽"><i></i></button><span>${p+1} / ${N}</span><button data-b="shv:1" ${p<N-1?'':'disabled'} aria-label="다음 쪽"><i class="nx"></i></button></div>${h.slice(i)}`}}
/* 조화의 함: 함, 바로 합치기, 합치는 법, 룬말을 쪽으로 나눔. 넓은 창에서는 함 옆에 바로 합치기가 함께 보임 */
{const f=PH.cube;PH.cube=function(c){const o=document.createElement('template');o.innerHTML=f.call(this,c);const q=s=>o.content.querySelector(s),D=o.content.querySelectorAll('details'),side=fitW()&&innerWidth>=560,/* 넓고 높은 화면: 함 아래 빈 자리에 바로 합치기를 함께 보임 */un=!fitW()&&innerHeight>=600,wide=side||un,mx=q('.mxs'),tabs=[['함',0],...(wide?[]:[['바로 합치기',1]]),['합치는 법',2],['룬말',3]];let t=UI.cuT||0;if(t===1&&wide)t=0;
 const list=()=>{const hd=[...mx.children].filter(e=>!e.matches('.mxr')).map(e=>e.outerHTML).join(''),r=[...mx.querySelectorAll(un?'.mxr:not(.dim_)':'.mxr')].map(e=>e.outerHTML).join('');return`<section class="bx mxs">${hd}${r?pgH('mx',r):un&&mx.querySelector('.mxr')?'<p class="dim">지금 바로 합칠 수 있는 것이 없습니다</p>':''}</section>`},body=d=>{d.querySelector('summary').remove();return d.innerHTML};
 return`<div class="tabs cut">${tabs.map(([n,k])=>`<button data-b="cut:${k}" class="${k===t?'on':''}">${n}</button>`).join('')}</div>`+(t===0?`<div class="cuw${un?' un':''}">${q('.cu').outerHTML}${wide?list():''}</div>`:t===1?list():`<div class="hp">${pgH(t===2?'cu2':'cu3',body(D[t-2]))}</div>`)}}
/* ── 그린 다음: 넘치면 칸을 줄여 다시 그림. 화면과 열린 창이 같으면 지난 값을 그대로 씀 ── */
const WFTP=['inv','stash','shop','cube'];
function fitOver(){for(const w of document.querySelectorAll('#pns .p_cube .pgw'))pgFit(w);let o=0;for(const k of WFTP){const b=UI.open.has(k)&&$q(`#pns .p_${k} .pb`);if(b)o=Math.max(o,b.scrollHeight-b.clientHeight,k==='inv'||k==='stash'?b.scrollWidth-b.clientWidth:0)}return o}
const fitSpare=k=>{const b=$q(`#pns .p_${k} .pb`);if(!b)return 0;const B=b.getBoundingClientRect().bottom-parseFloat(getComputedStyle(b).paddingBottom);let m=0;for(const e of b.querySelectorAll(':scope>*,.stw>*'))if(getComputedStyle(e).position!=='absolute')m=Math.max(m,e.getBoundingClientRect().bottom);return B-m};
const renderPF=renderP;renderP=function(){const op=[...UI.open].join();if(op!==WFT.op){/* 새로 연 창은 첫 쪽부터 */if(WFT.op===undefined||!UI.open.has('cube')||!WFT.op.includes('cube'))UI.cuT=0;WFT.op=op;WFT.pg={};WFT.hp=0}const two=UI.open.size>1,sm=fitW(),lo=fitLo();document.body.classList.toggle('cuf',(sm||lo)&&UI.open.has('cube')&&UI.cuT>0&&!(UI.cuT===1&&sm&&innerWidth>=560));document.body.classList.toggle('tcol',!!G.c&&(sm&&two||lo||sm&&innerHeight<700));
 if(!G.c||!WFTP.some(k=>UI.open.has(k))){WFT.k='';WFT.c=0;renderPF()}else{
  const key=[innerWidth,innerHeight,TUI,[...UI.open],UI.shop?UI.shop.k=UI.shop.k||Math.random():'',G.c.merc?1:0,UI.open.has('cube')?UI.cuT||0:''].join();
  if(key===WFT.k)renderPF();else{WFT.k=key;WFT.c=0;WFT.hr=0;WFT.rows=10;const base=CELL(),R=24,sh=UI.open.has('shop')&&UI.shop,doll=UI.open.has('inv')&&!(two&&sm)&&!(innerWidth>innerHeight);
   WFT.c=two&&sm?Math.min(40,Math.floor((innerWidth-(UI.open.has('stash')?150:100))/10)):Math.max(base,sm?30:0);document.body.classList.toggle('two',two);document.body.classList.toggle('tc2',two&&WFT.c<26);if(sh)shopPk(WFT.hr=7);renderPF();
   for(let n=0,o;n<12&&(o=fitOver())>1&&WFT.c>16;n++){WFT.c=Math.max(16,WFT.c-Math.max(1,Math.floor(o/(doll?17.4:10))));/* 낮으면 번호표를 두 줄로 세워 손가락 자리를 지킴 */document.body.classList.toggle('tc2',(two||lo)&&WFT.c<26);renderPF()}
   for(const[k,a,M]of[['stash','rows',STH],['shop','hr',R]])if(UI.open.has(k)&&WFT[a]){const s=Math.floor(fitSpare(k)/WFT.c);if(s>0){const was=WFT[a],go=()=>{if(k==='shop')shopPk(WFT.hr);renderPF()};WFT[a]=Math.min(M,was+s);go();while(fitOver()>1&&WFT[a]>was){WFT[a]--;go()}}}
   if(UI.held)heldUI()}}
 for(const w of document.querySelectorAll('#pns .pgw'))pgFit(w);if(typeof bnPs==='function')bnPs();const bt=$('bot');if(!TUI&&bt.offsetWidth)document.documentElement.style.setProperty('--pbo',Math.max(8,innerHeight-bt.getBoundingClientRect().top+2)+'px')};
addEventListener('resize',()=>{if(G.c&&UI.open.size)UI.dirty=1});
{const b0=btn;btn=function(k,el){if(/^pg:/.test(k)){const[,a,d]=k.split(':');return pgGo(a,+d)}if(k==='skx'){UI.sk.i=null;return renderP()}if(k==='stv'){WFT.sp^=1;sfx('ui');hideTip();return renderP()}if(/^shv:/.test(k)){WFT.hp+=+k.slice(4);sfx('ui');hideTip();return renderP()}if(/^cut:/.test(k)){UI.cuT=+k.slice(4);sfx('ui');hideTip();return renderP()}if(/^(act|dif):/.test(k))WFT.pg.quest=WFT.pg.wp=0;return b0(k,el)}}
/* 옆으로 밀거나 휠을 굴려 쪽 넘기기, 자판으로 옮겨 간 것이 있는 쪽 펼치기 */
{let s=null,wt=0;addEventListener('pointerdown',e=>{const w=e.target.closest&&e.target.closest('.pgw');s=w&&!e.target.closest('input[type=range],select')?{x:e.clientX,y:e.clientY,k:w.dataset.pg}:null},true);
 addEventListener('pointerup',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)>50&&Math.abs(dy)<Math.abs(dx)*.7){pgGo(s.k,dx<0?1:-1);const stop=v=>{v.stopPropagation();v.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),60)}s=null},true);
 $('pns').addEventListener('wheel',e=>{const p=e.target.closest('.pn'),w=p&&p.querySelector('.pgw');if(!w||w.nextSibling.hidden||performance.now()-wt<180)return;wt=performance.now();pgGo(w.dataset.pg,e.deltaY>0?1:-1)},{passive:true});
 $('pns').addEventListener('focusin',e=>{const w=e.target.closest('.pgw');if(!w)return;w.scrollLeft=0;const r=e.target.getBoundingClientRect(),q=w.getBoundingClientRect(),d=Math.floor((r.left+r.width/2-q.left)/(q.width+18));if(d)pgGo(w.dataset.pg,d)})}
