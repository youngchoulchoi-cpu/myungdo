/* ── 사람과 마주 보고 이야기하기 ──
   얼굴 그림 ui/np_<이름>.webp(바르코). 아래 어둠 위에 말이 한 글자씩 나오고, 누르면 끝까지 나옴.
   고를 것은 npcBtns 가 정하고, 여기서는 보여 주는 일만 함. 말은 TKL 에 사람마다 적음: [인사, 다시 만났을 때, [이야기…]] */
const TKL={
heal0:['많이 다치셨네요. 이리 앉으세요. 쑥을 붙였으니 곧 아물 거예요.','또 피투성이로 오셨어요? 가만히 계세요, 금방 끝나요.',['마마가 돌 때 이 손으로 묻은 아이가 열이 넘어요. 그래서 약초를 놓지 못하겠어요.','밤에 산에서 부르는 소리가 나도 돌아보지 마세요. 죽은 이는 이름부터 부르거든요.','무명대군께서 이 골짜기를 지나가셨대요. 그날 밤부터 무덤이 비기 시작했고요.']],
smith0:['쇠는 거짓말을 안 하지. 그 칼, 이리 줘 보시오.','아직 살아 있구먼. 날이 상했으면 내놓으시오.',['승방에서 도망칠 때 망치를 두고 왔소. 손 하나를 두고 온 것 같구먼.','도깨비 놈들은 메밀묵이라면 환장하지. 하지만 지금 산에 있는 건 그런 놈들이 아니오.','이가 나간 칼로 버티다 죽은 놈을 여럿 봤소. 고치는 값이 목숨값보다 싸오.']],
gamb0:['자자, 엿도 있고 보물도 있습니다! 뭐가 들었는지는 저도 몰라요, 헤헤.','어이쿠, 단골 오셨네! 오늘은 운이 좋아 보이십니다.',['지난번 손님은 천 냥을 쓰고 짚신 한 짝을 얻었지요. 그래도 웃고 가셨습니다. 울면서 웃으셨나?','피난 올 때 엿판 하나 지고 왔습니다. 애들이 엿 먹을 때는 안 울거든요.','무덤에서 나온 물건은 안 받습니다. 밤에 주인이 찾으러 오더라고요.']],
merc0:['멈추시오. 산 사람이군. 우리 활꾼이 필요하시오?','돌아왔군. 등 뒤를 지켜 줄 활은 아직 남아 있소.',['공동묘지에서 시위를 당기는 여인은 한때 내 스승이었소. 그대 손에 맡기리다.','활은 손으로 쏘는 게 아니라 숨으로 쏘는 거요. 겁이 나면 숨부터 고르시오.','산을 내려온 활꾼이 스물이었소. 지금은 일곱이오.']],
elder:['어서 오게. 기다리고 있었네. 이곳 일을 일러 줌세.','무사히 돌아왔구먼. 차 한 잔 식기 전에 이야기를 들려주게.',['글을 읽는 이가 칼 든 이에게 길을 묻는 세상이 되었네. 부끄럽지만 부탁함세.','무명대군은 어질고 총명한 아이였네. 어머니를 잃은 밤에 책 한 권을 찾아왔지. 말렸어야 했네.','죽은 이를 되살리는 책이라 하나, 그 책이 돌려주는 것은 사람이 아닐세.']],
cart0:['짐은 가볍게 하시오. 산길은 욕심낸 사람부터 잡아먹으니까.','또 떠나시려고? 어디로 모실까.',['지난달에 이 길로 열둘을 데려다줬소. 돌아온 건 그대 하나요.','장승 앞을 지날 때는 고개를 숙이시오. 안 숙인 사람의 짚신만 주워 왔소.']],
heal1:['앉으시지요. 물은 아껴야 하니 상처부터 닦겠습니다.','맥이 거칠군요. 서두르지 말고 숨을 고르세요.',['세 해째 비가 없습니다. 사람들은 갈증보다 물을 두고 벌이는 싸움에 더 많이 죽습니다.','약재상이라던 이가 물길 밑에서 죽은 이를 기워 붙이고 있답니다. 의원의 수치입니다.','소금은 상처를 쓰리게 하지만 썩지 않게 하지요. 이 고장 사람들도 그렇습니다.']],
smith1:['저, 저기… 무기 보러 오셨어요? 잘 만들었습니다, 제가.','오셨네요! 그 갑옷, 안 깨졌지요? 다행이다.',['말주변은 없어도 쇠는 잘 다룹니다. 쇠는 말을 안 시키거든요.','화덕보다 밖이 더 뜨거운 날이 있습니다. 왕릉 쪽에서 바람이 불면요.']],
gamb1:['소금 한 줌, 보물 한 줌. 값은 못 깎아 줘요.','살아 있었네? 그럼 엽전도 벌어 왔겠네.',['소금밭에서 사람 발자국을 봤어. 들어간 것만 있고 나온 건 없더라.','왕릉에서 나온 거라고 다 비싼 줄 알아? 저주까지 덤으로 오면 반값이야.','비가 오면 내 소금은 다 녹아. 그래도 비가 왔으면 좋겠어.']],
merc1:['창병 대장 변가요. 빈손으로 왕릉에 들어갈 생각은 아니겠지.','돌아왔군. 내 부하도 무사하오?',['이 흉터는 전쟁 때 얻었소. 그때는 적이 죽으면 다시 일어나지 않았지.','창은 혼자서는 막대기요. 옆에 선 사람이 있어야 창이 되오.']],
cart1:['타시오. 바람은 내가 볼 테니 그대는 물 밑을 보시오.','노 젓는 소리 들리거든 말을 멈추시오. 내 노가 아닐 때가 있으니.',['마흔 해 노를 저었지만 요즘 바다는 처음 보는 바다요.','물에 빠진 이가 손을 내밀거든 얼굴부터 보시오. 웃고 있으면 놓으시오.','대군께서 내 배를 타셨소. 내리시면서 뱃삯이라고 눈물 한 방울을 흘리시더구먼.']],
heal2:['쉿. 네 어깨에 얹힌 것부터 떼고 이야기하자.','올 줄 알았다. 물이 먼저 일러 주더구나.',['잠긴 마을에서는 밤마다 밥 짓는 연기가 오른다. 거기 사람들은 저희가 죽은 줄을 몰라.','칼로 벤 것은 돌아오고, 달래서 보낸 것은 돌아오지 않는다. 너는 칼을 들었으니 자주 보겠구나.','우물을 오래 들여다보지 마라. 저쪽도 너를 본다.']],
smith2:['한쪽 눈은 흐려도 쇠 빛깔은 잘 보이오. 꺼내 보시오.','소금물 먹은 쇠는 빨리 삭지. 어서 내놓으시오.',['이 눈은 물도깨비 놈한테 내줬소. 놈은 팔을 두고 갔지.','섬에서는 못 하나도 귀하오. 그러니 부러뜨리지 말고 다니시오.']],
gamb2:['어서 오십시오! 건져 올린 물건입니다. 어디서 건졌는지는 묻지 마시고요.','아이고, 우리 귀한 손님! 더 좋은 것이 들어왔습니다.',['가라앉은 배에는 짐도 많고 주인도 많지요. 주인들이 아직 지키고 있어서 탈이지만.','도사님들은 내가 사기꾼이라는데, 그래도 살 때는 줄을 서십디다.']],
merc2:['티끌 속을 오래 걸으셨구려. 도사의 검이 필요하시오?','기운이 맑아졌소. 아니면 피가 덜 말랐거나.',['붉은 달을 섬기는 자들이 도량을 세웠소. 비는 소리가 날마다 커지고 있소.','불도 얼음도 번개도 본래 이름이 없소. 사람이 겁을 내니 이름이 생긴 게요.']],
heal3:['산 사람이 여기까지 오다니. 손이 따뜻하네요. 숨을 낮추세요, 다들 듣고 있어요.','아직 따뜻하시네요. 다행이에요.',['나는 버려진 딸이었어요. 그래도 아버지를 살릴 물을 길으러 여기에 왔지요. 그 뒤로 길을 안내해요.','강 건너에서 아는 얼굴을 보거든 부르지 마세요. 부르면 그이가 돌아보느라 길을 잃어요.','염라의 자리에 다른 것이 앉은 뒤로 강물이 거꾸로 흘러요.']],
smith3:['크하하! 산 놈의 쇠라니, 오랜만이다! 씨름 한판 어떠냐?','또 왔구나! 내 불은 안 꺼졌다. 줘 봐라!',['저승 불은 식지를 않아서 좋다. 메밀묵이 없는 것만 빼고.','불의 강가에 내 옛 짝이 있다. 지금은 넋을 두드려 칼을 만들지. 그만두게 해 다오.']],
gamb3:['노잣돈은 챙겨 왔누? 없으면 못 건너지. 흐흐.','젊은것이 또 왔네. 이 할미는 좋지, 엽전 소리가 나니까.',['저승 오는 이마다 엽전 세 닢을 쥐고 오지. 요즘은 빈손이 많아. 묻어 줄 사람도 죽은 게야.','왕도 거지도 여기서는 똑같이 값을 깎더라.']],
merc3:['명부에 없는 이름이군. 강림이다. 무엇을 바라는가.','아직 그대 차례가 아니다. 말하라.',['저승의 법이 무너졌다. 데려와야 할 넋보다 달아난 넋이 많다.','나는 산 자의 편이 아니다. 차례를 지키는 편이다. 지금은 그것이 같은 뜻이지.']],
heal4:['손이 꽁꽁 얼었네요. 불 가까이 오세요. 상처는 제가 볼게요.','돌아오셨군요. 눈 위에 난 발자국이 하나라서 걱정했어요.',['얼어붙은 상처는 아프지 않아요. 그래서 더 무서워요. 아프면 꼭 말해 주세요.','궁에서 대군의 어머니를 모셨어요. 마지막 밤에 대군께서 우시는 소리를 들었지요.','천지 쪽에서 바람이 불면 병사들이 같은 꿈을 꿔요. 물 밑에서 눈을 뜨는 꿈이요.']],
smith4:['범 잡던 손이라 거칠지만 솜씨는 믿어도 되네. 뭘 봐 드릴까.','눈 먹은 쇠는 잘 부러지지. 이리 내게.',['백두산 범도 산을 내려왔네. 범이 겁을 내는 것이 저 위에 있다는 말이야.','성벽의 쇠못은 죄다 내가 박았지. 아직 하나도 안 빠졌네.']],
gamb4:['방물 왔어요! 이 눈길에 여기까지 오는 장수는 저뿐이에요.','어머, 또 뵙네요. 손님 드리려고 따로 빼 둔 것이 있는데.',['발이 얼면 장사 끝이에요. 그래서 짚신 속에 볏짚을 두 겹 넣지요. 손님도 그러세요.','병사들은 분이며 빗을 사요. 집에 부칠 거래요. 부칠 길이 끊긴 건 다들 알면서요.']],
merc4:['최 별장이오. 이 성이 무너지면 그 뒤는 한양이오. 사람이 필요하오?','잘 왔소. 성벽은 아직 서 있소.',['병사들에게 내일 이야기를 자주 하오. 오늘만 보면 못 버티거든.','대군이 산으로 올라가던 날, 우리는 길을 막지 못했소. 혼자였는데도 말이오.']]};
const tkId=o=>{const a=G.m.A.act;return o.id==='elder'?'elder':o.id==='cart'?(a===0?'cart0':a<3?'cart1':'merc'+a):o.id+a};
const TK={o:null,ln:'',n:0,done:1,q:0,ch:-1,tm:0,met:{},a:0,t0:0};
/* 말 걸기 표시가 뜰 때 그 사람 얼굴을 미리 받음 */const tkPre=o=>{tkvList();new Image().src='ui/np_'+tkId(o)+'.webp'};
/* 목소리: snd/np/<이름>.mp3 가 목록(list.json)에 있을 때만 냄. 글자 빠르기를 목소리 길이에 맞춤. 한 번에 하나만, 창을 닫으면 그침 */
const TKV={L:null,el:null};const tkvList=()=>{if(TKV.L)return;TKV.L={};fetch('snd/np/list.json').then(r=>r.ok?r.json():{}).then(j=>TKV.L=j).catch(()=>{})};
const tkHush=()=>{const e=TKV.el;if(e&&!e.paused)e.pause()};
function tkVoice(k){tkHush();const d=TKV.L&&TKV.L[k];if(!d||AU.vs<=0)return 0;const e=TKV.el||(TKV.el=new Audio());e.src='snd/np/'+k+'.mp3';e.volume=Math.min(1,AU.vs*1.15);const q=e.play();q&&q.catch(()=>{});return d}
function tkSay(t,k){const vd=tkVoice(k),ms=vd?Math.max(18,Math.min(140,vd*920/t.length)):34;TK.ln=t;TK.n=0;TK.done=0;clearInterval(TK.tm);const red=matchMedia('(prefers-reduced-motion:reduce)').matches;if(red){TK.n=t.length;TK.done=1;return}TK.tm=setInterval(()=>{if(!UI.open.has('talk')){tkHush();clearInterval(TK.tm);TK.done=1;TK.n=t.length;return}TK.n+=1;if(TK.n>=t.length){tkEnd();return}tkPut()},ms)}
function tkPut(){const e=document.querySelector('.p_talk .line');if(!e)return;const a=e.firstElementChild,b=e.lastElementChild;a.textContent=TK.ln.slice(0,TK.n);b.textContent=TK.ln.slice(TK.n)}
function tkEnd(){clearInterval(TK.tm);TK.n=TK.ln.length;TK.done=1;tkPut();const s=document.querySelector('.p_talk');if(s)s.classList.add('dn')}
/* 말 걸기: 처음 만난 사람과 다시 만난 사람의 인사가 다름. 보상이 있으면 그 말부터 */
function talk(o){sfx('page');UI.npc=o;TK.o=o;TK.q=0;TK.ch=-1;TK.a=1;const id=tkId(o),L=TKL[id]||TKL.elder,r=o.id==='elder'?tkRw():[];tkSay(r.length?tkQ(r[0],1):L[TK.met[id]?1:0],r.length?tkK(r[0],1):id+'_g'+(TK.met[id]?1:0));TK.met[id]=1;openPanel('talk')}
/* 부탁한 사람의 말을 훈장이 전함. 훈장 자신의 일(1막 셋째)만 제 말로 */const tkQ=(i,e)=>{const a=G.m.A.act,x=QUEST[a][i],t=e?x.e:x.s;return a===0&&i===2&&e?t:(e?'전갈이 와 있네. ':'이런 부탁이 들어왔네. ')+'\u201c'+t+'\u201d'};
const tkK=(i,e)=>'q'+G.m.A.act+'_'+i+(e?'_e':'_s');
const tkRw=()=>{const a=G.m.A.act;return(QUEST[a]||[]).map((x,i)=>i).filter(i=>qS(a,i)===1)};
function tkAct(k,v){const o=UI.npc;if(k==='chat'){const L=(TKL[tkId(o)]||TKL.elder)[2];TK.ch=(TK.ch+1)%L.length;tkSay(L[TK.ch],tkId(o)+'_c'+TK.ch)}else if(k==='jobs'){TK.q=1;tkSay('이 고장에 남은 일이 이렇다네. 무엇이 궁금한가?','elder_j')}else if(k==='back'){TK.q=0;tkSay((TKL[tkId(o)]||TKL.elder)[1],tkId(o)+'_g1')}else if(k==='job'){tkSay(tkQ(v,qS(G.m.A.act,v)),tkK(v,qS(G.m.A.act,v)))}sfx('ui');renderP()}
function talkHTML(){const o=UI.npc,a=G.m.A.act,id=tkId(o),Q=QUEST[a]||[],el=o.id==='elder',b=(k,n,p='',c='')=>`<button data-b="${k}" class="${c}"><span>${n}</span>${p?`<em>${p}</em>`:''}</button>`;let L='';
 if(TK.q)L=Q.map((x,i)=>{const s=qS(a,i);return b('tkjob:'+i,x.n,['맡은 일','보상 받을 일','마친 일'][s]||'','j'+s)}).join('')+b('tkback','다른 이야기','','bye');
 else{if(el)for(const i of tkRw())L+=Q[i].rw==='act'?b('go:'+(a+1),Q[i].n,'다음 고장으로','rw'):b('rw:'+i,Q[i].n,'보상 받기','rw');
  const lf=Q.filter((x,i)=>qS(a,i)!==2).length;if(el&&Q.length)L+=b('tkjobs','이 고장의 일',lf?lf+'가지 남음':'모두 마침');
  L+=npcBtns(o).map(([k,n])=>{const[x,p]=n.split(' · ');return b(k,x,p)}).join('');L+=b('tkchat','이야기 나누기')+b('x','이만 가 보겠습니다','','bye')}
 return `<div class="tk${TK.a?' in':''}"><div class="por"><img alt="" src="ui/np_${id}.webp"></div><div class="tt"><h2>${o.n}<small>${o.job}</small></h2><p class="line" aria-label="${TK.ln}"><span>${TK.ln.slice(0,TK.n)}</span><i>${TK.ln.slice(TK.n)}</i></p><div class="op${(L.match(/<button/g)||[]).length>4?' w2':''}">${L}</div></div></div>`}
/* 창을 다시 그린 뒤: 얼굴 그림이 없으면 마주 선 장면만 보임. 바탕을 누르면 말이 끝까지 나옴 */
function tkUp(e){const im=e.querySelector('.por img'),p=e.querySelector('.por');im.onerror=()=>{p.hidden=true};if(TK.done)e.classList.add('dn');if(TK.a)TK.t0=performance.now();e.addEventListener('pointerdown',v=>{if(v.target.closest('button'))return;if(v.target.closest('.tt')){if(!TK.done)tkEnd();return}/* 글과 단추 밖을 누르면 이야기를 마침. 창을 연 바로 그 누름은 빼고 */if(performance.now()-TK.t0<350)return;v.preventDefault();v.stopPropagation();closePanels()});TK.a=0}
/* 이야기하는 동안 카메라가 두 사람 쪽으로 천천히 다가감. 0..1 */
let tkZ=0;const tkCam=dt=>{const w=UI.open.has('talk')&&UI.npc?1:0;if(!w&&TKV.el)tkHush();tkZ+=(w-tkZ)*Math.min(1,dt*4);if(!w&&tkZ<.002)tkZ=0;return tkZ};