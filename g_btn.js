'use strict';
/* 단추의 손맛: 틀 끼우기, 누름 물결, 다 식었을 때 한 번 스치는 빛, 모인 기, 출렁이는 약병. 그림 이름과 빛깔은 index.html 「단추 한 벌」 맨 위 :root 한 군데 */
const BN={p:[],n:0,pn:new Set(),ek:{phys:1,fire:2,cold:3,ltn:4,pois:5,mag:6},calm:matchMedia('(prefers-reduced-motion:reduce)')};
const bnAll=()=>[$('bL'),$('bR'),$('dg'),$('pot'),...$('hot').children];
/* 칸마다 틀(fr)·뒤에서 비치는 빛(br)·스치는 빛(sh) */
function bnFit(){for(const b of bnAll())if(!b.querySelector('.fr'))for(const k of['fr','br','sh']){const e=document.createElement('em');e.className=k;e.setAttribute('aria-hidden','true');b.append(e)}}
const bnSet=(b,i)=>{const s=i>=0?hsk(i):null,e=s?BN.ek[s.e]||0:0;if(b.e_!==e){b.e_=e;b.style.setProperty('--e',e)}};
/* 아래 칸이 화면보다 넓으면 통째로 줄여 양 끝이 잘리지 않게 */
const bnPs=()=>{const b=$('bot');if(TUI||!b.offsetWidth)return;const s=Math.min(clamp(innerHeight/1100,.7,.85),(innerWidth-12)/b.scrollWidth).toFixed(3),d=document.documentElement.style;if(d.getPropertyValue('--ps')!==s)d.setProperty('--ps',s)};
const hudFitB=hudFit;hudFit=function(){hudFitB();bnPs()};addEventListener('resize',bnPs);
const hudDrawB=hudDraw;hudDraw=function(){hudDrawB();bnPs();const C=G.c;bnSet($('bL'),C.L);bnSet($('bR'),C.R);[...$('hot').children].forEach((b,k)=>bnSet(b,C.hot[k]))};
/* 빛이 한 번 스침. 늘 반짝이지 않고, 쓸 수 있게 된 그때만 */
function bnShine(b){const s=b.querySelector('.sh');if(!s||BN.calm.matches||!b.offsetWidth)return;s.animate([{opacity:1,backgroundPosition:'130% 0'},{opacity:1,backgroundPosition:'-30% 0'}],{duration:520,easing:'ease-out'});b.querySelector('.fr').animate([{scale:'1'},{scale:'1.09',offset:.3},{scale:'1'}],{duration:320,easing:'ease-out'})}
const hudTickB=hudTick;hudTick=function(dt){hudTickB(dt);if((BN.t=(BN.t||0)-dt)>0||!G.c)return;BN.t=.1;
 for(const b of bnAll()){const c=b.classList.contains('cool');if(b.co_&&!c)bnShine(b);b.co_=c}
 const n=G.ch&&G.ch.t>0?Math.min(3,Math.max(0,...Object.values(G.ch.n))):0,L=$('bL');if(n!==(BN.ch||0)){if(n)L.dataset.ch=n;else delete L.dataset.ch;if(n>(BN.ch||0))bnShine(L);BN.ch=n}};
/* 물약을 마시면 출렁 */
const quickPotB=quickPot;quickPot=function(...a){const r=quickPotB(...a),p=$('pot');p.classList.remove('gl');void p.offsetWidth;p.classList.add('gl');return r};
/* 누름 물결: 몸통에 얹은 네 장을 돌려 씀. 창이 다시 그려져도 끊기지 않음 */
function bnTap(b,x,y){const r=b.getBoundingClientRect();if(!r.width)return;let p=BN.p[BN.n=(BN.n+1)%4];if(!p){p=BN.p[BN.n]=document.createElement('div');p.className='rpl';p.append(document.createElement('i'));document.body.append(p)}
 const rd=b.classList.contains('sb'),g=rd?r.width*.12:0,w=r.width+g*2,h=r.height+g*2,s=p.style,i=p.firstChild,d=Math.max(w,h)*(rd?1.1:1.5);s.width=w+'px';s.height=h+'px';s.transform=`translate(${r.left-g}px,${r.top-g}px)`;s.borderRadius=rd?'50%':'4px';
 if(rd){x=r.left+r.width/2;y=r.top+r.height/2}i.style.cssText=`width:${d}px;height:${d}px;left:${x-r.left+g-d/2}px;top:${y-r.top+g-d/2}px`;
 p.getAnimations().forEach(a=>a.cancel());p.animate([{visibility:'visible',opacity:.9},{visibility:'visible',opacity:.55,offset:.35},{visibility:'visible',opacity:0}],{duration:rd?300:420,easing:'ease-out'});i.getAnimations().forEach(a=>a.cancel());i.animate([{transform:'scale(.15)'},{transform:'scale(1.25)'}],{duration:rd?300:420,easing:'cubic-bezier(.1,.7,.3,1)'})}
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.bt');if(!b||b.disabled||b.closest('#title')&&!b.closest('#sel')||b.matches('.dl,.p_talk .op button'))return;if(!b.closest('#hud'))buzz(5);else if(b.closest('#nav')||/^(auto|ws|run|ctx|lvup)$/.test(b.id))buzz(8);if(!BN.calm.matches)bnTap(b,e.clientX,e.clientY)},true);
/* 창이 새로 열리면 으뜸 단추에 빛이 한 번 */
const renderPB=renderP;renderP=function(){renderPB();for(const k of[...BN.pn])if(!UI.open.has(k))BN.pn.delete(k);for(const k of UI.open)if(!BN.pn.has(k)){BN.pn.add(k);if(BN.calm.matches)continue;$('pns').querySelectorAll('.p_'+k+' .go:not(:disabled)').forEach((b,i)=>b.animate([{backgroundPosition:'130% 0'},{backgroundPosition:'-30% 0'}],{duration:900,delay:160+i*90,easing:'ease-in-out',pseudoElement:'::after'}))}};
bnFit();
