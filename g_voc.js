'use strict';
/* 요괴의 말: 목소리 갈래(VO), 말풍선 글(BARK). 소리는 g_snd.js 의 vox 가 냄 */
const VO={};for(const[v,L]of Object.entries({man:'bandit archb spear sand zeal enslv priest',wom:'bride succ',gho:'ghost frosth wraithf egg',gob:'fallen fshaman imp impsh imp5 exped spawnl puppet',und:'zombie skel skarch skmage mummy gmum drown oblv deathm scare tombg jangs',brd:'crow bat vulture inmyeon',bug:'spider scarab cent crab mosq vine frog',bst:'wolf boar tiger lizard jangsan bulgae turtle',big:'hulk minot siege venom corpser snowy bulga samdu iceg vault'}))for(const k of L.split(' '))VO[k]=v;
/* g 알아챘을 때, t 싸우는 동안, d 쓰러질 때, w 주인공이 위태로울 때 */
const BARK={
man:{g:['웬 놈이냐!','저놈 잡아라!','가진 것 다 내놓아라!','여기가 어디라고!'],t:['물러서지 마라!','에워싸라!','겨우 그 정도냐?','목을 내놓아라!'],d:['으아악!','분하다…','네 이놈…!','어머니…'],w:['다 죽어 가는구나!','마무리해라!']},
wom:{g:['어서 와요, 산 사람…','고운 손님이 오셨네','같이 놀아요'],t:['가지 마요…','뜨겁게 안아 줄게요','아프지 않을 거예요'],d:['꺄아악!','이럴 수가…','서방님…'],w:['이제 편히 쉬어요','곧 우리와 같아져요']},
gho:{g:['내 원한을…','추워… 너무 추워…','산 자의 냄새…'],t:['같이 가자…','왜 나만…','돌려줘…'],d:['아아아…','이제… 가는구나…','고맙…다…'],w:['이리 오너라…','저승이 가깝다…']},
gob:{g:['끼끼! 사람이다!','방망이 맛 좀 봐라!','내기하자, 내기!','먹을 거다!'],t:['뚝딱! 뚝딱!','히히, 이쪽이야!','때려라, 때려!','혹부리 주제에!'],d:['끼에엑!','아이고 나 죽네!','반칙이야!','메밀묵…'],w:['히히, 비틀거린다!','이긴다, 이긴다!']},
und:{g:['살… 살을…','일어나라…','누가 잠을 깨우느냐…'],t:['함께… 묻히자…','뼈가… 시리다…','으어어…'],d:['다시… 흙으로…','크어어…','드디어…'],w:['너도… 곧…','자리를… 비워 두었다…']},
big:{g:['크아아아!','한입거리로구나!','밟아 주마!'],t:['부서져라!','간지럽구나!','크르르릉!'],d:['크어어억!','이 몸이…!','쿠우웅…'],w:['뼈째 씹어 주마!','끝이다!']},
bst:{g:['크르르르…','으르릉!'],t:['컹! 컹!','크와앙!'],d:['깨갱…','끄으응…']},brd:{g:['까아악!','푸드득!'],t:['까악! 까악!'],d:['꺄악…']},bug:{g:['쉬이이익…','사각사각…'],t:['쉬쉿!'],d:['끼이익…']}};
const BOSSB={mama:{g:'곱게 앓다 가거라, 아가야',m:'더 뜨겁게 앓게 해 주마!',d:'내… 배송굿은… 아직…',t:['얼굴에 꽃을 피워 줄게','문을 열었으니 손님을 받아야지','열이 오르느냐?']},
gangc:{g:'내가 지나간 자리엔 가을도 봄이라',m:'모조리 태워 버리겠다!',d:'비가… 오는가…',t:['목이 타느냐?','한 방울도 남기지 않겠다','땅도 하늘도 내 것이다!']},
eoduk:{g:'올려다보아라. 더, 더 높이…',m:'어둠은 볼수록 커지는 법!',d:'눈을… 돌리지… 마…',t:['불을 끄거라','네 그림자가 떨고 있구나','보이느냐? 보이지 않느냐?']},
heuk:{g:'명부에 없는 이름이로구나',m:'저승의 불을 모두 열어라!',d:'이 자리는… 내 것인데…',t:['무릎을 꿇어라','네 죄를 달아 보자','재만 남겨 주마!']},
imugi:{g:'천 년을 기다렸다. 여의주를 내놓아라',m:'하늘이 나를 막지 못한다!',d:'나도… 용이… 되고 싶었…',t:['얼어붙어라!','인간이 어찌 하늘을 알겠느냐','물러가라, 티끌아!']},
grim:{g:'산 자는 이 문을 지날 수 없다',m:'명부가 네 이름을 부른다!',d:'문을… 지키지… 못했다…',t:['돌아가라!','저승 법도를 가르쳐 주마']},
smith:{g:'네 넋은 좋은 쇠가 되겠구나',m:'불을 더 지펴라!',d:'망치가… 식는구나…',t:['두들겨 펴 주마!','뜨거울 때 쳐야지!']}};
const voOf=u=>u.boss||BOSS_[u.k]?'boss':VO[u.k]||(u.M&&u.M.f==='b'?'bst':u.M&&u.M.f==='u'?'und':'man');
/* 몸집이 크면 낮게, 작으면 높게 */
const vox=(u,w,v=1)=>{if(mvVox(u,w,v))return;/* ??紐⑹껌???덉쑝硫?g_mvo.js */const k=voOf(u),r=Math.pow(1/Math.max(.45,Math.min(2.6,(u.sc||1)/(k==='big'?1.4:k==='gob'?.75:1))),.32)*rf(.93,1.08);if(k==='boss')return sfx(w==='d'?'d_boss':w==='t'&&u.k==='mama'?'laughf':w==='t'&&/heuk|smith|grim/.test(u.k)?'laughm':'boss',v*(w==='t'?.55:1),u,r);if(w==='d'&&/^sk/.test(u.k))sfx('bone',v,u);sfx((w==='d'?'d_':'g_')+k,v,u,r)};
/* ── 말풍선 ── */
const BUB=[];
function bark(u,t,o={}){if(!u||!t||!inSight(u)||G.paused)return;const max=TUI?3:4;const old=BUB.find(b=>b.u===u);if(old)rmBub(old);else if(BUB.length>=max){if(!o.big)return;rmBub(BUB[0])}const e=document.createElement('p');e.textContent=t;if(o.big)e.className='big';$('bub').append(e);const s=mvSay(u,t,o);BUB.push({e,u,t:0,d:Math.max(o.d||Math.min(3.4,1.3+t.length*.09),s?Math.min(7,s+.4):0)});return s}
function rmBub(b){const i=BUB.indexOf(b);if(i>=0)BUB.splice(i,1);b.e.remove()}
const barkOf=(u,w)=>{const l=mvLine(u,w);if(l)return l;if(u.boss||BOSSB[u.k]){const B=BOSSB[u.k];return!B?null:w==='t'||w==='w'?pick(B.t):B[w]}const B=BARK[voOf(u)],L=B&&(B[w]||B.t);return L?pick(L):null};
function talkTo(u,w,v=.8,o){if(G.t<(G.tkT||0)&&!(o&&o.big))return 0;const t=barkOf(u,w);if(!t)return 0;G.tkT=G.t+rf(1.1,1.9);if(!bark(u,t,o)&&!(o&&o.mute))vox(u,w==='d'?'d':w==='g'?'g':'t',v);return 1}
/* 싸우는 동안 가끔 한마디씩 */
/* 말풍선 너비도 글자를 재서 앎(offsetWidth 는 온 화면 짜임을 다시 셈하게 함) */
const BBC={};function bbW(e){const k=e.className||'n';let c=BBC[k];if(!c){const s=getComputedStyle(e);c=BBC[k]=document.createElement('canvas').getContext('2d');c.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;c.p_=parseFloat(s.paddingLeft)+parseFloat(s.paddingRight)+2;setTimeout(()=>{delete BBC[k]},9e4)/* 글꼴이 늦게 와도 다시 잼 */}return Math.min(240,c.measureText(e.textContent).width)+c.p_}
/* 오른쪽 지도와 단추들을 말풍선이 가리지 않게. 자리는 1초에 한 번만 잼. b.sx 는 부드럽게 비켜나는 양. 좁은 화면에서는 왼쪽 위 기운 막대 밑으로도 내려옴 */
const BBR={t:0,L:[],b:0,r:0};function bbTop(w,y,x){return SCW<760&&x-w<BBR.r&&BBR.b?Math.max(y,BBR.b+(w>=120?60:40)):y}
function bbClr(w,y,x,b){if(now>BBR.t){BBR.t=now+1;BBR.L.length=0;BBR.b=BBR.r=0;for(const e of document.querySelectorAll('#mini,#nav,#adm,#admMode,#admLoot,#auto,#ws,#hot .sb,#bars,#foe')){const r=e.getBoundingClientRect();if(r.width<5||r.height<5)continue;if(r.left>SCW*.4)BBR.L.push([r.left,r.top,r.bottom]);else if(r.top<SCH*.3&&(e.id==='bars'||e.id==='foe')){BBR.b=Math.max(BBR.b,r.bottom);BBR.r=Math.max(BBR.r,r.right)}}}const h=w>=120?52:32;let m=x;for(const r of BBR.L)if(y>r[1]-26&&y-h-8<r[2]+26)m=Math.min(m,r[0]-w-2);m=Math.max(w,m);const q=x-m;b.sx=b.sx===undefined?q:b.sx+(q-b.sx)*(q>b.sx?.5:.15);return Math.max(w,x-b.sx)}
function talkTick(dt){mvTick(dt);const s={};for(const b of BUB.slice()){b.t+=dt;const u=b.u;if(b.t>b.d||!G.m||(!u.dead&&!G.mobs.includes(u))||!inSight(u)){rmBub(b);continue}toScr(u.x,(u.y||0)+Math.min(3.9,(u.H||1.7)*(u.sc||1))+(u.dead?-.5:.25),u.z,s);if(s.b){hid_(b.e,true);continue}hid_(b.e,false);const w=b.w||(b.w=bbW(b.e)/2+6),x0=Math.max(w,Math.min(SCW-w,s.x)),y=bbTop(w,Math.max(64,s.y),x0),x=bbClr(w,y,x0,b);b.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;const op=Math.min(1,b.t*9,(b.d-b.t)*4);if(op!==b.op)b.e.style.opacity=b.op=op}
 if(G.town||G.paused||!G.H||G.H.dead)return;if((G.tkN=(G.tkN===undefined?3:G.tkN)-dt)>0)return;G.tkN=rf(1.8,4);const L=(G.act_||[]).filter(u=>u.wake&&!u.und&&!u.dead&&!(u.under0)&&inSight(u)&&dst(u,G.H)<13);if(!L.length)return;const B=L.find(u=>u.boss)||pick(L);talkTo(B,G.H.hp<G.S.mhp*.3?'w':'t',.7,B.boss?{big:1}:undefined)}
const clearBub=()=>{while(BUB.length)rmBub(BUB[0])};
/* 쓰러지는 몸이 맞은 쪽으로 튕겨 나감: 힘없이 주저앉지 않게 */
function deathFling(u,src,D){const M=u.M;if(u.boss||M.s===0||M.m.k==='bird')return;let tot=0;for(const k of EK)tot+=D[k]||0;const over=clamp01(tot/(u.mhp||1)),big=M.big||u.sc>1.3?.4:1,a=src&&src!==u&&src.x!==undefined?Math.atan2(u.x-src.x,u.z-src.z):rf(0,TAU);let L=(1.1+over*2.3)*big,h=(.35+over*.75)*big;const m=G.m,T_=.42;/* 센 타격을 앞에서 맞으면 뒤로 날아가고, 아니면 제자리에서 무릎부터 무너짐 */const C_=TPL[u.k]&&TPL[u.k].c,hm=C_&&C_.cl.die2,bk=hm&&over>.22&&Math.abs(angD(u.ry||0,a+Math.PI))<1.7;if(bk){u.an='die2';u.anR=1;u.anS=1;u.ry=a+Math.PI}else{u.anS=hm?1.45:1.15;if(hm){L*=.22;h=0}}fx.push({m:null,t:0,dur:T_,upd:(q,k)=>{if(G.m!==m)return;const e=1-(1-k)*(1-k),p=u.fl_||0;u.fl_=e;const x=u.x+Math.sin(a)*L*(e-p),z=u.z+Math.cos(a)*L*(e-p);if(m.ok(x,z,.3)){u.x=x;u.z=z}u.y=k>=1?0:Math.sin(Math.PI*Math.min(1,k*1.05))*h;if(k>=1){u.fl_=0;if(inSight(u))dust&&dust(u.x,u.z,.7*(u.sc||1),4)}}})}
