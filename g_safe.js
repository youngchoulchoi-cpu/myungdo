'use strict';
/* ── 기록 지키기 ── 밖에서 고친 인물 기록을 알아채고 멀쩡했던 때로 되돌림.
   모든 코드가 브라우저에 있으니 완전한 막음은 아님: 손쉬운 고침을 막고, 계정에 올리는 기록은 서버(server/core.js)가 한 번 더 봄.
   정직한 기록이 절대 깎이지 않는 것이 먼저이므로 애매하면 통과시킴. 되돌릴 때도 원본은 mdo.bak 에 남김 */
const SF={raw:null,out:null,msg:'',seen:{},cut:Date.UTC(2027,0,14)};
const sfCan=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(sfCan).join()+']':'{'+Object.keys(v).filter(k=>k!=='_z').sort().map(k=>JSON.stringify(k)+':'+sfCan(v[k])).join()+'}';
function sfH(s,h){let a=0xdeadbeef^h,b=0x41c6ce57^h;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
const sfSig=c=>{const s=sfCan(JSON.parse(JSON.stringify(c)));return sfH(s,NEEDXP[37]%99991)+sfH(s.length+s,NEEDXP[61]%99989)};
const sfLv=x=>{let l=1;while(l<99&&x>=NEEDXP[l+1])l++;return l},sfSum=a=>Array.isArray(a)?a.reduce((x,y)=>x+(+y||0),0):0;
/* 얻을 수 있는 가장 많은 점수(임무 보상은 세 난이도 모두 받은 것으로 넉넉히) */
const sfPt=l=>5*(l-1)+20,sfSp=l=>l+16,sfTop=c=>{const k=+c.kills||0,p=+c.play||0;let l=sfLv(+c.xp||0);if(l>=10)l=Math.min(l,Math.max(9,Math.floor(Math.sqrt(k*8))),Math.max(9,Math.floor(p/6)));return l};
const sfOdd=c=>c.lv>sfTop(c)||sfSum(c.st)-sfSum(HERO[c.cls].st)+(+c.pt||0)>sfPt(c.lv)||sfSum(c.sk)+(+c.sp||0)>sfSp(c.lv);
/* 규칙에 맞게: 레벨은 경험치·잡은 수·한 시간이 허락하는 만큼, 넘치는 점수만 거둠 */
function sfFix(o){const c=JSON.parse(JSON.stringify(o)),h=HERO[c.cls],l=sfTop(c);if(c.lv>l)c.lv=l;if(sfLv(c.xp)>c.lv)c.xp=NEEDXP[c.lv];
 const p=sfSum(c.st)-sfSum(h.st)+(+c.pt||0);if(p>sfPt(c.lv)){c.st=h.st.slice();c.pt=sfPt(c.lv)-20}const s=sfSum(c.sk)+(+c.sp||0);if(s>sfSp(c.lv)){c.sk=c.sk.map(()=>0);c.sp=c.lv-1;c.fs=0;c.L=c.R=-1;c.L2=c.R2=-1;c.hot={};c.aura=-1;delete c.hot2;delete c.aura2}return c}
/* 마지막으로 멀쩡했던 사본에서 자연스럽게 자란 것인가 */
const sfGrow=(c,g)=>{const d=c.lv-g.lv;return d<3||(c.kills-g.kills)>=d*3&&(c.play-g.play)>=d*6};
function sfOne(c){if(!c||typeof c!=='object'||!HERO[c.cls]||!Array.isArray(c.sk)||!Array.isArray(c.st))return c;const ok=c._z&&c._z===sfSig(c),odd=sfOdd(c);let r=c;
 if(!(ok&&!odd)){const G_=LS.get('mdo.ok',{})||{},q=G_[c.id],g=q&&q._z===sfSig(q)&&!sfOdd(q)?q:null,now=Date.now();
  /* 서명 없는 옛 기록, 또는 옛 판을 켜 둔 다른 탭이 이어 적은 기록은 받아들임(정해진 날까지) */
  const old=!odd&&now<SF.cut&&(g?sfGrow(c,g):1);if(!old&&(odd||g)){r=g||sfFix(c);if(c.dead)r.dead=1;/* 쓰러진 한목숨은 되살리지 않음 */accBak(c,'밖에서 고친 기록');SF.msg=`${c.n}: 밖에서 고친 기록이라 레벨 ${r.lv} 때로 되돌렸습니다`}r._z=sfSig(r)}
 return r}
/* ── 빠르기 지키기 ── 쪽(page)의 시계를 빠르게 속여도, 따로 도는 일꾼(Worker)의 시계가 허락한 만큼만 놀이 시간이 흐름.
   b: 쓸 수 있는 시간(초). 잠깐 밀려도 끊기지 않게 1.5초까지 모아 둠. 일꾼이 없으면 막지 않음 */
const pnow=performance.now.bind(performance),SPD={b:1.5,w:-1,on:0};
function sfClk(w){if(SPD.w>=0&&w>SPD.w)SPD.b=Math.min(1.5,SPD.b+(w-SPD.w)/1000*1.03);SPD.w=w;SPD.on=1}
function sfDt(raw){if(!SPD.on||!(raw>0))return raw>0?raw:0;const v=Math.min(raw,Math.max(0,SPD.b));SPD.b-=v;return v}
/* 다른 창과 함께 켜 둔 때: 저장된 목록이 이 창이 마지막으로 읽거나 적은 것(SF.mr)과 다르면 인물마다 새로 바뀐 쪽을 남김.
   SF.base 는 그때의 인물별 시각. 지금 하는 인물을 다른 창이 이어 하고 있으면 나중에 연 그 창에 맡기고 이 창은 물러남 */
const sfTm=l=>Object.fromEntries(l.filter(c=>c&&c.id).map(c=>[c.id,c.t||0])),sfSync=l=>{SF.mr=SF.raw;SF.base=sfTm(l);return l};
function sfMrg(l){let raw,s;try{raw=localStorage.getItem('mdo.chars');if(!raw||raw===SF.mr)return l;s=JSON.parse(raw);if(!Array.isArray(s))return l;s=s.map(sfOne)}catch{return l}
 const me=G.c&&G.c.id,b=SF.base||{},S=new Map(s.filter(c=>c&&c.id).map(c=>[c.id,c])),out=[];
 for(const c of l){const o=S.get(c.id),mi=(c.t||0)!==b[c.id];S.delete(c.id);if(!o){if(c.id===me||mi)out.push(c);continue}const th=(o.t||0)!==b[c.id];
  if(c.id===me&&th){out.push(o);accBak(c,'다른 창에서 같은 인물을 이어 함');if(SF.off!==me){SF.off=me;setTimeout(sfYield)}}else out.push(th&&(!mi||(o.t||0)>(c.t||0))?o:c)}
 for(const[id,o]of S)if((o.t||0)!==b[id])out.push(o);SF.mr=raw;SF.base=sfTm(s);return out}
function sfYield(){if(!G.c||G.c.id!==SF.off){SF.off='';return}if(G.busy||UPD.on)return setTimeout(sfYield,300);SF.msg=G.c.n+': 다른 창에서 이어 하고 있어 이 창은 첫 화면으로 돌아왔습니다';accLeave();SF.off=''}
addEventListener('storage',e=>{if(e.key!=='mdo.chars'&&e.key!==null||LS.bad)return;const k=()=>ROST.map(c=>c.id+c.lv+c.diff+c.dead).join(),a=k();ROST=sfMrg(ROST);if(!G.c&&!$('title').hidden&&$q('#tbox .cl')&&!ACC.open&&!SEL.on&&k()!==a)titleUI()});
/* 읽을 수 없는 저장 글: 지우지 않고 그대로 따로 두고(mdo.bad), 마지막으로 멀쩡했던 사본(mdo.ok)으로 이어 감. 따로 둘 자리도 없으면 덮어쓰지 않음(LS.hold) */
function sfKeep(v){for(const k of['mdo.bad','mdo.bad2','mdo.bad3'])try{const o=localStorage.getItem(k);if(o===v)return 1;if(!o){localStorage.setItem(k,v);return 1}}catch{return 0}return 0}
function sfBad(v,d){if(!sfKeep(v))LS.hold=v;const L=Object.values(LS.get('mdo.ok',{})||{}).filter(c=>{try{return c&&HERO[c.cls]&&c._z===sfSig(c)}catch{return 0}});/* 계정에서 지운 것으로 잘못 알지 않게 */const a=LS.get('mdo.accb',null);if(a)LS.set('mdo.accb',{u:a.u,b:{},s:{}});
 SF.msg=L.length?'저장된 기록이 깨져 있어 마지막으로 멀쩡했던 때로 이어 갑니다. 깨진 원본은 지우지 않았습니다':'저장된 기록을 읽지 못했습니다. 원본은 지우지 않고 따로 두었습니다';return L.length?L:d}
/* 저장을 읽는 길목 */
function sfIn(l,raw){if(!Array.isArray(l))return l;if(raw===SF.raw)return l;let ch=0;const o=l.map(c=>{const r=sfOne(c);if(r!==c||c&&!c._z)ch=1;return r});
 {let n=0;const G_=LS.get('mdo.ok',{})||{},N={};for(const c of o)if(c&&c.id){if(SF.seen[c.id])N[c.id]=G_[c.id]||c;else{N[c.id]=c;SF.seen[c.id]=n=1}}if(n)LS.set('mdo.ok',N)}
 const s=JSON.stringify(o);if(s!==raw)try{localStorage.setItem('mdo.chars',s)}catch{}SF.raw=s;return o}
/* 저장을 적는 길목: 지금 하는 인물과 표 없는 인물에 서명 */
function sfOut(l){if(Array.isArray(l))for(const c of l)if(c&&typeof c==='object'&&(G.c===c||!c._z))c._z=sfSig(c);return l}
{const t0=titleUI;titleUI=function(){t0();if(SF.msg||LS.bad){const p=document.createElement('p');p.setAttribute('role','status');p.style.cssText='margin:8px 4px;color:#ffd9a0;text-shadow:0 1px 3px #000';p.textContent=[LS.bad?'기록을 저장하지 못하고 있습니다. 이 창을 닫으면 사라집니다. 브라우저의 저장 공간을 비워 주세요':'',SF.msg].filter(Boolean).join(' · ');$('tbox').append(p)}}}
