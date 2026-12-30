'use strict';
/* 세계: 다섯 막, 지역, 요괴, 이름난 적, 임무, 이야기 */
const DIFF=['보통','악몽','지옥'],DRES=[0,-40,-100],DXP=[0,.05,.1];
/* ── 요괴 ── m 생김새, h 생명배수, a 공격배수, s 빠르기, ai 버릇, e 속성, f 갈래(u 죽은 것, d 요괴, b 짐승), r 저항[물리,불,냉기,번개,독,주술] */
const hum=(n,mob,w,a,h,sc,x={})=>({t:'hum',o:{n,cls:0,low:1,mob,eq:{w,a,h}},sc,...x}),rig=(k,c,sc,x={})=>({t:'rig',k,c,sc,...x}),bst=(b,sc,c,x={})=>({t:'beast',b,sc,c,...x}),prc=(k,c,sc,x={})=>({t:'proc',k,c,sc,...x}),gl=(m,sc,x={})=>({t:'mm',m,sc,...x});
const MON={
zombie:{n:'역병 시체',m:gl('zombie2',1,{zom:1,dur:1.15}),h:1.4,a:.9,s:1.5,ai:'melee',f:'u',r:[0,0,0,0,50,0]},
fallen:{n:'새끼 도깨비',m:gl('fallen2',.68,{w:0}),h:.55,a:.7,s:4.6,ai:'coward',f:'d',pk:[3,6]},
fshaman:{n:'도깨비 무당',m:gl('fshaman3',.88,{glow:0xff6a20}),h:.9,a:.8,s:2.6,ai:'raiser',e:'fire',shot:'fire',f:'d',res:'fallen'},
crow:{n:'송장 까마귀',m:gl('crow2',1,{k:'bird',ds:1}),h:.4,a:.6,s:5.5,ai:'flyer',f:'b',pk:[3,6]},
wolf:{n:'굶주린 승냥이',m:gl('wolf',1,{c:0x6e6c70}),h:.8,a:.9,s:6,ai:'melee',f:'b',pk:[3,5]},
skel:{n:'해골 병졸',m:gl('skel',1,{w:0,bc:0xd8d0b8}),h:.9,a:1,s:2.8,ai:'melee',f:'u',pk:[3,5],r:[0,0,0,0,100,0]},
skarch:{n:'해골 궁수',m:gl('skel',1,{w:0,bow:1,c:0xd8c8b0,bc:0xd8d0b8}),h:.6,a:.8,s:2.4,ai:'archer',shot:'arrow',f:'u',r:[0,0,0,0,100,0]},
skmage:{n:'해골 주술사',m:gl('skmage',1.02,{glow:0x80b0ff,bc:0xd8d0b8}),h:.6,a:.9,s:2.2,ai:'archer',shot:'rand',e:'ltn',f:'u',r:[0,20,20,20,100,0]},
bandit:{n:'산적',m:gl('bandit',1.03,{w:1}),h:1,a:1,s:3.8,ai:'melee',f:'d',pk:[2,5]},
archb:{n:'산적 활잡이',m:gl('bandit',1,{w:0,bow:1,c:0xc8d0b0}),h:.7,a:.9,s:3.2,ai:'archer',shot:'arrow',f:'d',pk:[2,4]},
spear:{n:'타락한 창병',m:gl('spear3',1.06,{w:1}),h:1.2,a:1.1,s:3.4,ai:'melee',f:'d',pk:[2,4]},
ghost:{n:'원귀',m:gl('ghost',1,{k:'ghost',c:0xdcecf8,op:.86,fl:1,hem:1,bc:0xa0d0f0,ds:1}),h:.8,a:1,s:2.6,ai:'phase',e:'cold',f:'u',r:[50,0,60,0,100,0]},
boar:{n:'저주받은 멧돼지',m:gl('boar',1,{em:'warm',c:0x8a7668}),h:1.5,a:1.2,s:4,ai:'charger',f:'b'},
hulk:{n:'산도깨비',m:gl('hulk',1.4,{dur:1.35,bc:0x3a4a5a}),h:2.2,a:1.7,s:2.7,ai:'melee',f:'d',big:1},
bat:{n:'흡혈 박쥐',m:gl('bat',1,{k:'bird',ff:.55,pitch:.7,ds:1}),h:.4,a:.6,s:5.8,ai:'flyer',f:'b',ls:1,pk:[3,6]},
spider:{n:'왕거미',m:gl('spider',1,{em:'warm'}),h:.9,a:.9,s:4.2,ai:'melee',e:'pois',f:'b',slow:1,pk:[2,5]},
bride:{n:'홍역 각시',m:gl('bride3',1.05,{glow:0xc03060}),h:.9,a:1,s:3,ai:'archer',shot:'pois',e:'pois',f:'d'},
mummy:{n:'염포 시신',m:gl('mummy',1.05,{zom:1,dur:1.2,bc:0x9a8a60}),h:1.6,a:1.1,s:2,ai:'melee',e:'pois',f:'u',die:'pois',r:[0,-20,20,20,75,0]},
scarab:{n:'벼락 쇠똥구리',m:gl('scarab',1,{em:'cool'}),h:.9,a:.9,s:4,ai:'melee',e:'ltn',f:'b',bolts:1,pk:[3,5],r:[0,0,0,60,0,0]},
lizard:{n:'모래 이무기',m:gl('lizard',1),h:1,a:1,s:3,ai:'burrow',shot:'pois',e:'pois',f:'b'},
tiger:{n:'식인 범',m:gl('tiger',1),h:1.6,a:1.5,s:6.4,ai:'leaper',f:'b'},
tombg:{n:'왕릉 석인',m:gl('tombg4',1.25,{c:0x84868c,dur:1.3,bc:0x8a8478}),h:2.4,a:1.5,s:2.2,ai:'melee',f:'u',big:1,r:[30,20,20,40,100,0]},
gmum:{n:'큰 염포 시신',m:gl('gmum3',1.4,{dur:1.2,bc:0x9a8a60}),h:2.6,a:1.2,s:2,ai:'raiser',shot:'pois',e:'pois',f:'u',res:'skel,mummy',big:1},
vulture:{n:'가뭄 독수리',m:gl('vulture2',1,{k:'bird',ds:1}),h:.9,a:1,s:5.4,ai:'flyer',f:'b'},
sand:{n:'모래 도적',m:gl('sand',1.06,{w:2}),h:1.1,a:1.2,s:4.4,ai:'melee',f:'d',pk:[3,5]},
imp:{n:'물도깨비',m:gl('imp2',.6,{w:0,bc:0x2a6a5a}),h:.6,a:1,s:5.8,ai:'swarm',f:'d',pk:[4,8]},
impsh:{n:'물도깨비 무당',m:gl('impsh3',.95,{glow:0x40ff80}),h:1,a:1,s:2.4,ai:'raiser',shot:'fire',e:'fire',f:'d',res:'imp'},
drown:{n:'물귀신',m:gl('drown',1.05,{zom:1,dur:1.1,bc:0x3a5a7a}),h:1.3,a:1.2,s:2.6,ai:'melee',e:'cold',f:'u',chill:1,r:[0,40,50,-20,50,0]},
frog:{n:'독두꺼비',m:gl('frog',1,{hop:1}),h:1.2,a:1.1,s:3.6,ai:'archer',shot:'pois',e:'pois',f:'b'},
mosq:{n:'왕모기 떼',m:gl('mosq',1,{k:'bird',ff:.2,pitch:.15,amp:.5,ds:1}),h:.7,a:.7,s:5.2,ai:'flyer',f:'b',stamd:1,pk:[2,4]},
vine:{n:'목 조르는 덩굴',m:gl('vine',1,{bc:0x4a7a2a}),h:1.4,a:1.3,s:0,ai:'root',f:'b'},
zeal:{n:'사교 신도',m:gl('zeal3',1.03,{w:2}),h:1.1,a:1.3,s:4.4,ai:'melee',f:'d',pk:[3,5]},
priest:{n:'사교 주술사',m:gl('priest3',1.05,{glow:0xffa040}),h:.9,a:1,s:3,ai:'caster',shot:'ltn',e:'ltn',f:'d',heal:1},
turtle:{n:'돌거북',m:gl('turtle',1,{bc:0x5a7a50,dur:1.4}),h:2.6,a:1.4,s:1.8,ai:'melee',f:'b',big:1,r:[40,20,20,0,20,0]},
oblv:{n:'저승 기사',m:gl('oblv',1.18,{glow:0x6040ff,em:'viol'}),h:1.2,a:1.2,s:2.4,ai:'caster',shot:'rand',e:'mag',f:'u',curse:1,r:[0,25,25,25,100,0]},
vault:{n:'갈퀴 야차',m:gl('vault2',1.2),h:1.6,a:1.6,s:5,ai:'leaper',f:'d'},
venom:{n:'화염 나찰',m:gl('venom',1.5,{em:'warm',glow:0xff4a10,dur:1.25}),h:2.4,a:1.4,s:2.7,ai:'breath',e:'fire',f:'d',big:1,r:[0,75,-20,0,0,0]},
wraithf:{n:'불귀신',m:gl('wraithf',1.1,{k:'ghost',c:0xffffff,fl:1,hem:1,em:'warm',bc:0xff7a30,ds:1}),h:1,a:1.3,s:3.4,ai:'phase',e:'fire',f:'u',r:[40,100,0,0,100,0]},
corpser:{n:'시체 토하는 것',m:gl('corpser',1.6,{dur:1.35}),h:3,a:1.6,s:1.7,ai:'spawner',f:'d',res:'spawnl',big:1},
spawnl:{n:'고통의 새끼',m:gl('spawnl',.6),h:.4,a:.8,s:5.4,ai:'swarm',f:'d'},
enslv:{n:'오랑캐 병졸',m:gl('enslv',1.08,{w:2}),h:1.3,a:1.3,s:3.8,ai:'melee',f:'d',pk:[3,6]},
snowy:{n:'설인',m:gl('snowy',1.5,{c:0xb4bcc8,dur:1.25}),h:2.4,a:1.7,s:3.2,ai:'melee',e:'cold',f:'b',big:1,r:[20,-20,75,0,0,0]},
frosth:{n:'서리 마귀',m:gl('frosth',1.15,{k:'ghost',c:0xffffff,fl:1,hem:1,em:'cool',ei:.9,bc:0xc0e8ff,ds:1}),h:1,a:1.2,s:3,ai:'archer',shot:'cold',e:'cold',f:'d',r:[30,-20,100,0,40,0]},
imp5:{n:'불씨 도깨비',m:gl('imp5',.72,{em:'warm',glow:0xff9030}),h:.7,a:1,s:4.6,ai:'blinker',shot:'fire',e:'fire',f:'d',pk:[3,5]},
siege:{n:'성벽 부수는 짐승',m:gl('siege',1,{dur:1.5}),h:4,a:2.2,s:2.4,ai:'charger',f:'b',big:1},
deathm:{n:'붉은 원혼 장수',m:gl('deathm3',1.28,{w:3,glow:0xff2020}),h:1.8,a:1.9,s:4,ai:'melee',f:'d',big:1},
minot:{n:'쇠뿔 나찰',m:gl('minot',1.45,{w:3,dur:1.2}),h:2.4,a:2,s:4.2,ai:'charger',f:'d',big:1},
succ:{n:'밤의 여우',m:gl('succ',1),h:.9,a:1.1,s:5,ai:'caster',shot:'blood',e:'mag',f:'d',curse:1},
exped:{n:'자폭 도깨비',m:gl('exped',.8,{glow:0xffc040}),h:.6,a:2.4,s:5.6,ai:'suicide',e:'fire',f:'d',pk:[2,4]},
scare:{n:'허수아비 귀신',m:gl('scare',1.08,{zom:1,dur:.95,bc:0xc8a860}),h:1.2,a:1.1,s:3.2,ai:'melee',f:'u',pk:[2,4],r:[20,-40,20,20,100,0]},
jangsan:{n:'장산범',m:gl('jangsan2',1,{c:0xa8acb4}),h:1.9,a:1.5,s:6,ai:'leaper',e:'cold',f:'d',big:1,r:[0,-20,50,0,0,0]},
egg:{n:'달걀귀신',m:gl('egg',1.08),h:1.1,a:1.2,s:3.4,ai:'blinker',shot:'cold',e:'mag',f:'u',r:[0,0,40,0,60,0]},
puppet:{n:'꼭두각시',m:gl('puppet',1,{w:0,dur:.85,bc:0x9a6a3a}),h:1,a:1.1,s:4.2,ai:'melee',f:'u',pk:[3,5],r:[0,-40,40,40,100,0]},
bulga:{n:'불가사리',m:gl('bulga',1,{dur:1.2,bc:0x8a8a90}),h:3.2,a:1.8,s:3.2,ai:'charger',f:'b',big:1,r:[50,30,30,-20,40,0]},
inmyeon:{n:'인면조',m:gl('inmyeon2',1,{k:'bird',pitch:.55,alt:1.5,ds:1}),h:1.2,a:1.1,s:4.6,ai:'flyer',e:'mag',f:'d',pk:[2,3]},
crab:{n:'귀신 게',m:gl('crab',1,{bc:0x4a7a6a}),h:1.6,a:1.3,s:3,ai:'melee',f:'b',pk:[2,4],r:[35,0,30,-20,0,0]},
cent:{n:'왕지네',m:gl('cent2',1,{bc:0x6a8a20}),h:1.3,a:1.2,s:4.6,ai:'melee',e:'pois',f:'b',pk:[2,4]},
bulgae:{n:'불개',m:gl('bulgae',1,{em:'warm'}),h:1.1,a:1.4,s:6.4,ai:'melee',e:'fire',f:'d',pk:[3,5],r:[0,100,-30,0,0,0]},
samdu:{n:'삼두구',m:gl('samdu2',1,{em:'green',dur:1.1}),h:2.6,a:1.9,s:5.2,ai:'leaper',e:'pois',f:'d',big:1},
jangs:{n:'움직이는 장승',m:gl('jangs',1.4,{dur:1.35,bc:0x8a6a40}),h:2.2,a:1.4,s:2,ai:'melee',f:'u',big:1,r:[25,-40,20,40,100,0]},
iceg:{n:'얼음 장사',m:gl('iceg',1.6,{em:'cool',ei:1.6,dur:1.4,bc:0xa0d8ff}),h:3,a:1.9,s:2.2,ai:'melee',e:'cold',f:'d',big:1,r:[30,-40,100,20,100,0]},
cowk:{n:'장터 황소',m:gl('cowk',1.35,{w:3,dur:1.15}),h:2.2,a:1.7,s:4.4,ai:'melee',f:'b',pk:[6,12]}};
/* ── 막 보스 ── */
const BOSS_={
mama:{n:'마마각시',sub:'역병을 품은 손님',m:gl('mama3',2.1,{glow:0x60e020,dur:1.2}),h:26,a:1.8,s:3.4,ai:'boss',e:'pois',sk:['poisnova','poisspray','summon:zombie','lash'],f:'d',r:[0,-50,0,0,80,0]},
gangc:{n:'강철이',sub:'가뭄을 몰고 다니는 이무기',m:gl('drfire4',2,{em:'warm',bc:0xff7020}),h:32,a:2,s:4.2,ai:'boss',e:'fire',sk:['charge','firebreath','firewall','summon:lizard'],f:'d',r:[0,75,-25,0,0,0]},
eoduk:{n:'어둑시니',sub:'볼수록 커지는 어둠',m:gl('eoduk',2.7,{k:'ghost',c:0x8060e0,fl:1,em:'viol',ei:5,glow:0x8060ff,bc:0x6040c0,dur:1.3,ds:1}),h:36,a:1.9,s:3,ai:'boss',e:'ltn',sk:['coldnova','lightning','ball','blast'],f:'u',r:[0,0,50,60,60,0]},
heuk:{n:'흑염왕',sub:'저승 자리를 빼앗은 자',m:gl('heuk',2.5,{em:'warm',glow:0xff2a10,dur:1.25}),h:52,a:2.4,s:3.6,ai:'boss',e:'fire',sk:['firenova','lightstream','firewall','prison','charge'],f:'d',r:[0,50,30,50,30,0]},
imugi:{n:'천지 이무기',sub:'용이 되지 못한 하늘 뱀',m:gl('drice4',2.6,{em:'cool',bc:0x60b0e0}),h:62,a:2.6,s:3.4,ai:'boss',e:'cold',sk:['coldnova','coldwave','tentacle','clone','manaburn'],f:'d',r:[0,25,75,25,40,0]},
grim:{n:'저승 대장군',sub:'명부의 문지기',m:gl('grim',1.9,{w:3,em:'viol',glow:0x8060ff,dur:1.1}),h:14,a:2,s:4,ai:'boss',e:'mag',sk:['ball','charge','summon:oblv'],f:'u',r:[10,30,30,30,100,0]},
smith:{n:'지옥 대장장이',sub:'넋을 두드리는 자',m:gl('smith',2.1,{w:3,glow:0xff7a20,dur:1.2}),h:16,a:2.6,s:4.4,ai:'boss',e:'fire',sk:['charge','lash'],f:'d',r:[0,80,0,0,0,0]}};
/* ── 지역 ── 이름|보통 레벨|종류|풍경|요괴|표지 (w 길목 돌, b 막 보스, s: 곁가지의 부모, u: 이름난 적) */
const ACT=[
{n:'1막',t:'역병 골짜기',town:'샘골 피난촌',theme:'moor',art:'act1',a:`t1|샘골 피난촌|1|town|moor||w
a1|핏빛 억새밭|1|field|moor|zombie,fallen,crow,scare|
a1d|여우굴|1|cave|cave|fallen,fshaman,zombie|s:a1 q:0
a2|찬바람 고개|2|field|moor|fallen,fshaman,wolf,zombie,jangs|w u:비손도깨비:fshaman
a2d|박쥐굴|2|cave|cave|bat,fallen,skel|s:a2
a3|공동묘지 언덕|3|field|grave|skel,zombie,crow,egg|u:피까마귀:archb q:1
a3d|주인 없는 무덤|3|tomb|tomb|skel,ghost,zombie|s:a3 u:뼈부스럭:skarch
a4|돌장승 벌|4|field|grave|bandit,archb,boar,scare|w u:돌주먹:bandit
a5|땅 밑 길|4|cave|cave|bat,skel,fallen,cent|
a6|어둠솔숲|5|field|pine|bandit,hulk,fallen,fshaman,jangsan|w u:나무꾼귀:hulk q:2
a7|검은 늪|6|field|marsh|spider,bandit,archb,ghost,crab|w
a7d|무너진 봉수대|7|tomb|jail|ghost,skel,archb|s:a7 lv:3 u:피의 대부인:bride q:3
a8|절 들머리|8|field|pine|hulk,spear,archb,wolf,jangs|
a9|폐사찰 바깥뜰|9|court|temple|spear,archb,skmage,puppet|w
a10|승방|9|tomb|jail|spear,skel,archb|u:대장장이귀:smith q:4
a11|지하 감옥|10|tomb|jail|skel,skmage,ghost,zombie|w lv:2 u:꺾인 창:spear
a12|대웅전|11|court|temple|spear,archb,skarch,puppet|u:파계승:skmage
a13|지장굴|11|tomb|tomb|skel,skmage,ghost,bride,egg|w lv:2
a14|마마의 방|12|boss|tomb|zombie,bride|b:mama q:5`},
{n:'2막',t:'불타는 들판',town:'소금나루',theme:'dry',art:'act2',a:`t2|소금나루|13|town|dry||w
b0|나루 밑 물길|13|tomb|jail|skel,archb,spider|w u:갈라진 심장:mummy q:0
b1|갈라진 들|14|field|dry|scarab,sand,vulture,cent|w
b1d|돌방무덤|14|tomb|tomb|skel,mummy,tombg|s:b1
b2|메마른 언덕|15|field|dry|sand,tiger,vulture,lizard,bulga|w u:딱정 임금:scarab
b2d|망자의 굴|15|tomb|tomb|mummy,skel,gmum|s:b2 lv:2 q:1
b3|잊힌 마을|16|field|dry|sand,scarab,skmage,puppet|w
b3d|구렁이 굴|16|cave|cave|lizard,scarab,spider|s:b3 lv:2 q:1
b4|사라진 고을|17|field|dry|sand,vulture,ghost,tombg,inmyeon|w u:검은 늙은이:gmum
b4d|뱀 사당|17|tomb|temple|lizard,mummy,skmage|s:b4 u:뱀 이빨:lizard q:1
b5|옛 관아|18|tomb|jail|spear,skarch,ghost|w lv:2
b6|거울 속 서고|19|void|void|ghost,skmage,vault,egg|w u:거울 도사:priest q:2,3
b7|왕릉 골짜기|20|field|dry|tombg,tiger,vulture,sand,bulga|w q:4
b7d|가짜 왕릉|20|tomb|tomb|mummy,tombg,gmum,skmage|s:b7
b8|참 왕릉|21|tomb|tomb|mummy,tombg,gmum,scarab|
b9|강철이 굴|22|boss|lava|lizard|b:gangc q:5`},
{n:'3막',t:'가라앉은 섬',town:'갯마을 부두',theme:'swamp',art:'act3',a:`t3|갯마을 부두|22|town|swamp||w
c1|거미 갈대밭|22|field|swamp|spider,mosq,vine,cent|w q:0
c1d|거미 소굴|22|cave|cave|spider,bat,mosq|s:c1 u:비단 어미:spider q:1
c2|큰 늪|23|field|swamp|frog,mosq,drown,imp,crab|w
c2d|늪 동굴|23|cave|cave|frog,drown,bat,crab|s:c2 lv:2 q:1
c3|물도깨비 숲|24|field|swamp|imp,impsh,vine,frog|w u:갈고리 이빨:imp q:2
c3d|물도깨비 굴|24|cave|cave|imp,impsh,bat|s:c3 u:탈 쓴 무당:impsh q:1
c4|아랫장터|25|court|ruin|zeal,priest,imp,inmyeon|w u:까막눈:priest
c4d|잊힌 사당|25|tomb|temple|zeal,priest,ghost|s:c4 q:3
c5|가라앉은 장터|26|court|ruin|zeal,priest,drown,egg|w
c5d|하수굴|26|cave|jail|drown,spider,bat,crab|s:c5 w q:1
c6|윗마을|27|court|ruin|zeal,priest,vault,inmyeon|
c7|사교 도량|27|court|temple|zeal,priest,vault|w u:도량 지기:priest q:4
c8|미움의 감옥|28|tomb|jail|oblv,drown,priest|w lv:2
c9|어둠의 우물|29|boss|void|oblv|b:eoduk q:5`},
{n:'4막',t:'저승',town:'삼도천 나루',theme:'hell',art:'act4',a:`t4|삼도천 나루|27|town|hell||w
d1|바깥 벌판|28|field|hell|vault,corpser,oblv,bulgae|
d2|절망의 들|29|field|hell|vault,corpser,oblv,wraithf,samdu|u:매인 장수:vault q:0
d3|벌받는 이들의 성|30|field|hell|oblv,venom,corpser,bulgae|w
d4|불의 강|31|field|lava|venom,oblv,wraithf,corpser,samdu|w u:지옥 대장장이:smith q:1
d5|혼돈 전각|32|boss5|lava|oblv,venom,vault|b:heuk u:전염 임금:venom u:저승 판관:oblv u:뼈 임금:venom q:2`},
{n:'5막',t:'백두산',town:'눈벌 요새',theme:'snow',art:'act5',a:`t5|눈벌 요새|33|town|snow||w
e1|피의 비탈|34|field|snow|enslv,imp5,siege,bulgae|u:쇠대가리:enslv q:0
e2|얼음 고원|35|field|snow|enslv,snowy,imp5,exped,iceg|w q:1
e2d|나락|35|cave|lava|venom,vault,wraithf|s:e2
e3|메마른 고개|36|field|snow|snowy,deathm,siege,jangsan|w u:서리 발톱:snowy
e4|수정 얼음굴|37|cave|ice|frosth,snowy,bat,iceg|w q:2
e4d|얼어붙은 강|37|cave|ice|frosth,drown,snowy|s:e4 u:얼음 미인:frosth q:2
e5|빙하 길|38|cave|ice|frosth,succ,enslv,iceg|w
e6|얼어붙은 벌|39|field|snow|deathm,siege,succ,minot|w
e7|옛사람의 길|40|cave|ice|succ,frosth,minot,jangsan|w q:3
e8|산꼭대기|41|boss3|snow|deathm|u:첫 어른:deathm u:둘째 어른:minot u:셋째 어른:deathm q:4
e9|세계석 전각|42|tomb|ice|deathm,succ,minot,exped,samdu|w lv:2
e10|무너진 제단|43|boss|ice|enslv|b:grim
e11|천지|44|boss|ice|frosth|b:imugi q:5`}];
const AREA={},ORDER=[];ACT.forEach((A,ai)=>{let prev=null;A.list=[];A.a.split('\n').forEach(l=>{const[id,n,lv,kind,th,ms,fl='']=l.split('|');const a={id,n,act:ai,kind,th,lv:+lv,ms:ms?ms.split(','):[],wp:/(^| )w( |$)/.test(fl),u:[...fl.matchAll(/u:([^:]+):(\w+)/g)].map(m=>[m[1],m[2]]),boss:(fl.match(/b:(\w+)/)||[])[1],q:((fl.match(/q:([\d,]+)/)||[])[1]||'').split(',').filter(Boolean).map(Number),par:(fl.match(/s:(\w+)/)||[])[1],fl:+((fl.match(/lv:(\d)/)||[])[1]||1),out:[]};const mk=(k)=>{const b=k?{...a,id:id+'_'+(k+1),n:n+' '+(k+1)+'층',lv:a.lv+k,wp:0,u:k===a.fl-1?a.u:[],q:k===a.fl-1?a.q:[],out:[]}:{...a,n:a.fl>1?n+' 1층':n,u:a.fl>1?[]:a.u,q:a.fl>1?[]:a.q,out:[]};AREA[b.id]=b;ORDER.push(b.id);A.list.push(b.id);return b};let first=mk(0),last=first;for(let k=1;k<a.fl;k++){const b=mk(k);last.out.push(b.id);b.back=last.id;last=b}if(a.par){AREA[a.par].out.push(id);first.back=a.par}else{if(prev){prev.out.unshift(id);first.back=prev.id}prev=last}})});
AREA.cow={id:'cow',n:'도깨비 장터',act:0,kind:'field',th:'moor',lv:28,ms:['cowk'],u:[['장터 임금','cowk']],q:[],fl:1,out:[],back:'t1',secret:1};
const aLv=(a,d)=>d===0?a.lv:Math.min(d===1?66:85,Math.round(d===1?36+a.lv*.68:66+a.lv*.55));
/* ── 임무 ── k 종류: clear 모두 없애기, kill 이름난 적, item 물건 찾기, talk · rw 보상 */
const QUEST=[
[{n:'여우굴 비우기',k:'clear',at:'a1d',rw:'sk',s:'마을 앞 굴에서 도깨비가 밤마다 내려옵니다. 굴 안의 것을 모두 없애 주십시오.',e:'이제 아이들이 발 뻗고 자겠군요. 가진 게 없어 재주를 일러 드립니다.'},{n:'무덤가의 활잡이',k:'kill',at:'a3',t:'피까마귀',rw:'merc',s:'공동묘지에서 옛 동료가 죽은 이를 일으키고 있소. 그 활을 거두어 주시오.',e:'고맙소. 우리 활꾼 하나가 그대를 따르겠다 하오.'},{n:'갇힌 훈장',k:'item',at:'a4',it:0,rw:'ring',s:'돌장승 벌의 다섯 장승에 부적을 붙이면 훈장이 갇힌 곳이 열립니다.',e:'살아 돌아올 줄 몰랐네. 앞으로 물건은 내가 거저 감정해 줌세.'},{n:'봉수대의 대부인',k:'kill',at:'a7d_3',t:'피의 대부인',rw:'gold',s:'젊음을 얻겠다고 피로 목욕한 여인이 봉수대 밑에 산답니다.',e:'그 안의 재물은 모두 그대 몫이오.'},{n:'대장장이의 망치',k:'item',at:'a10',it:'qMalus',rw:'imbue',s:'승방에 두고 온 뿔 망치만 있으면 무기에 넋을 넣어 드릴 수 있소.',e:'바로 이 망치요! 장비 하나를 주시면 귀한 물건으로 만들어 드리지.'},{n:'마마각시',k:'kill',at:'a14',t:'마마각시',rw:'act',s:'폐사찰 가장 깊은 곳에 역병의 손님이 앉아 있습니다. 그를 보내야 골짜기가 삽니다.',e:'역병이 걷혔습니다. 그런데 대군께서 서쪽 소금나루로 가셨다 합니다.'}],
[{n:'물길의 시신',k:'kill',at:'b0',t:'갈라진 심장',rw:'book',s:'나루 밑 물길에서 약재상이 사람을 되살린답시고 괴물을 만들었습니다.',e:'이 책을 받으시오. 읽으면 기술 하나를 깨칠 거요.'},{n:'기우제 지팡이',k:'item',at:'b2d_2',it:'qStaff',more:[['b3d_2','cube'],['b4d','qPlate']],rw:'none',s:'왕릉을 열려면 지팡이와 방울을 조화의 함에서 하나로 합쳐야 합니다. 세 곳에 흩어져 있습니다.',e:'지팡이가 온전해졌군요. 참 왕릉의 받침돌에 꽂으십시오.'},{n:'가려진 해',k:'kill',at:'b4d',t:'뱀 이빨',rw:'none',s:'뱀 사당의 제단이 해를 가렸습니다.',e:'해가 돌아왔습니다.'},{n:'거울 속 서고',k:'find',at:'b6',rw:'none',s:'관아 깊은 곳의 거울이 다른 세상으로 이어진답니다. 그 안의 일지를 찾으십시오.',e:'일지에 참 왕릉의 표지가 적혀 있었군요.'},{n:'거울 도사',k:'kill',at:'b6',t:'거울 도사',rw:'none',s:'거울 속 도사가 일지를 지키고 있습니다.',e:'그 도사는 오래전에 제정신을 잃었지요.'},{n:'일곱 왕릉',k:'kill',at:'b9',t:'강철이',rw:'act',s:'참 왕릉에 강철이가 묶여 있습니다. 대군보다 먼저 가야 합니다.',e:'비가 옵니다! 하지만 대군은 이미 배를 타고 남쪽 섬으로 떠났습니다.'}],
[{n:'금두꺼비',k:'item',at:'c1',it:'qBird',rw:'life',s:'갈대밭에서 옥두꺼비를 본 사람이 있소. 약재로 쓰면 목숨이 길어진다오.',e:'두꺼비 재로 약을 달였소. 마시면 생명이 스물 늘어날 거요.'},{n:'사방 부적',k:'item',at:'c1d',it:'qEye',more:[['c2d_2','qBrain'],['c5d','qHeart'],['c7','qFlail']],rw:'none',s:'도량의 문은 네 부적을 하나로 합쳐야 부술 수 있습니다.',e:'부적이 하나가 되었군요. 도량의 구슬을 치십시오.'},{n:'물도깨비의 칼',k:'kill',at:'c3',t:'갈고리 이빨',rw:'merc3',s:'물도깨비가 우리 도사들의 칼을 훔쳐 갔습니다.',e:'이 칼이 있으면 갯마을을 지킬 수 있습니다. 도사 하나가 그대를 따르겠답니다.'},{n:'먹빛 경전',k:'item',at:'c4d',it:'qBook',rw:'stat',s:'잊힌 사당에 먹빛 경전이 숨겨져 있답니다.',e:'경전의 말씀으로 몸이 새로워질 겁니다.'},{n:'어두운 도량',k:'kill',at:'c7',t:'도량 지기',rw:'none',s:'사교의 우두머리들을 치십시오.',e:'도량이 무너졌습니다.'},{n:'어둑시니',k:'kill',at:'c9',t:'어둑시니',rw:'act',s:'우물 바닥에 어둠이 삽니다. 눈을 똑바로 뜨십시오.',e:'어둠이 걷혔습니다. 붉은 문 너머는 저승입니다.'}],
[{n:'매인 넋',k:'kill',at:'d2',t:'매인 장수',rw:'sk2',s:'죄 없이 묶인 장수의 넋이 들을 떠돕니다. 풀어 주십시오.',e:'그가 마지막으로 두 가지 재주를 남겼습니다.'},{n:'지옥의 풀무',k:'kill',at:'d4',t:'지옥 대장장이',rw:'runes',s:'불의 강가 풀무에서 넋돌을 깨야 합니다.',e:'넋돌이 깨지며 귀한 것들이 쏟아졌군요.'},{n:'흑염왕',k:'kill',at:'d5',t:'흑염왕',rw:'act',s:'전각의 다섯 봉인을 풀면 자리를 빼앗은 자가 나타납니다.',e:'저승의 자리가 바로 섰습니다. 그러나 대군은 백두산으로 올라갔습니다.'}],
[{n:'요새를 에워싼 적',k:'kill',at:'e1',t:'쇠대가리',rw:'socket',s:'성벽을 부수는 우두머리를 베어 주시오.',e:'잘 싸웠소. 물건 하나에 구멍을 뚫어 드리리다.'},{n:'잡혀간 병사들',k:'find',at:'e2',cnt:3,rw:'runes3',s:'고원에 우리 병사들이 묶여 있소.',e:'모두 돌아왔소! 이 룬을 받으시오.'},{n:'얼음 속 처자',k:'item',at:'e4d',it:'qTok',rw:'res',s:'제 딸이 얼어붙은 강에서 사라졌습니다.',e:'이 두루마리를 읽으면 모든 저항이 열 오릅니다.'},{n:'배신한 어른',k:'find',at:'e7',rw:'name',s:'어른 하나가 적에게 길을 내주었소.',e:'장비 하나에 그대 이름을 새겨 드리지요.'},{n:'산꼭대기의 시험',k:'kill3',at:'e8',rw:'lvl',s:'옛 어른 셋이 그대를 시험할 거요.',e:'그대는 합격이오.'},{n:'천지 이무기',k:'kill',at:'e11',t:'천지 이무기',rw:'end',s:'대군의 몸에 이무기가 깃들었소. 끝을 내 주시오.',e:'하늘 뱀이 물속으로 돌아갔습니다. 조선에 아침이 옵니다.'}]];
const STORY=['인조 임금 때의 일입니다. 전쟁이 끝나고도 나라에는 죽은 이가 산 이보다 많았습니다.\n\n어머니를 잃은 셋째 왕자 무명대군은 죽은 이를 되살리는 책을 찾아, 다섯 방위에 묻힌 봉인을 하나씩 열기 시작했습니다. 첫 봉인이 열린 강원 산골에서 역병이 번집니다.\n\n그대는 불타는 마을을 지나 샘골 피난촌에 닿았습니다.','마마각시가 떠난 자리에 서쪽을 가리키는 부적이 남았습니다. 황해 들판에는 세 해째 비가 오지 않습니다.\n\n대군이 두 번째 봉인, 왕릉 밑의 강철이를 깨우려 합니다.','비가 내리자 바다가 불어났습니다. 남쪽 섬의 마을이 통째로 잠기고, 물에 빠진 이들이 밤마다 걸어 나옵니다.\n\n세 번째 봉인은 우물 바닥에 있습니다.','우물 밑의 붉은 문은 삼도천으로 이어졌습니다. 저승에서는 산 사람의 숨소리가 천둥처럼 들립니다.\n\n누군가 염라의 자리를 빼앗았습니다.','마지막 봉인은 백두산 천지입니다. 대군은 어머니의 이름을 부르며 물속으로 걸어 들어갔고, 물 밑에서 다른 것이 눈을 떴습니다.'];
const NPC=[
[['heal','삼월이','약초꾼','f'],['smith','마철','대장장이','m'],['gamb','엿장수 개똥','장사꾼','m'],['merc','연화','활꾼 대장','f'],['elder','박 훈장','훈장','m'],['cart','황 서방','길잡이','m']],
[['heal','화담댁','의원','f'],['smith','돌쇠','대장장이','m'],['gamb','소금 장수 옥분','장사꾼','f'],['merc','변 군관','창병 대장','m'],['elder','박 훈장','훈장','m'],['cart','배 사공','뱃사공','m']],
[['heal','물할미','무당','f'],['smith','칠복','대장장이','m'],['gamb','만복','장사꾼','m'],['merc','청운 도사','도사 우두머리','m'],['elder','박 훈장','훈장','m'],['cart','배 사공','뱃사공','m']],
[['heal','바리','길 안내하는 이','f'],['smith','도깨비 풀무','대장장이','m'],['gamb','노잣돈 할멈','장사꾼','f'],['merc','강림','차사','m'],['elder','박 훈장','훈장','m'],['cart','강림','차사','m']],
[['heal','설이','의녀','f'],['smith','장 포수','대장장이','m'],['gamb','방물장수 금례','장사꾼','f'],['merc','최 별장','장수 대장','m'],['elder','박 훈장','훈장','m'],['cart','최 별장','장수 대장','m']]];
/* ── 용병 ── 막마다 다른 갈래 */
const MERC=[
{act:0,n:'활꾼',v:[['불',{e:'fire',shot:'arrow'}],['냉기',{e:'cold',shot:'arrow'}]],look:{n:'k',cls:1,ap:[1,0,0,0,11,8,1,2]},hp:45,a:.9,rng:13,wt:['bow'],nm:'달래 솔이 분이 꽃님 아람 은비'.split(' ')},
{act:1,n:'창병',v:[['위세',{aura:10}],['굳셈',{aura:2}],['거룩한 서리',{aura:15}],['되갚기',{aura:12}]],look:{n:'c',cls:0,ap:[0,2,2,3,11,1,1,3]},hp:60,a:1.2,rng:3.2,wt:['spear','pole','jav'],nm:'억쇠 칠성 대길 만석 길동 무쇠'.split(' ')},
{act:2,n:'도사',v:[['불',{e:'fire',shot:'fire'}],['냉기',{e:'cold',shot:'cold'}],['번개',{e:'ltn',shot:'ltn'}]],look:{n:'j',cls:2,ap:[0,0,-1,0,12,5,8,1]},hp:40,a:1,rng:12,wt:['sword'],shield:1,nm:'청산 백운 현암 무학 일송 월하'.split(' ')},
{act:4,n:'장수',v:[['강타',{bash:1}],['광란',{frenzy:1}]],look:{n:'k',cls:0,ap:[0,4,8,6,13,1,3,3]},hp:80,a:1.25,rng:2.6,wt:['sword'],nm:'태산 천둥 바위 범수 장군 석봉'.split(' ')}];
/* ── 이름난 적에게 붙는 힘 ── */
const UMOD={strong:'유난히 셈',fast:'유난히 빠름',cursed:'저주를 검',mres:'주술에 강함',fire:'불을 두름',ltn:'번개를 두름',cold:'냉기를 두름',mburn:'기력을 태움',tele:'순간이동',spec:'영혼 타격',stone:'돌 살갗',multi:'여러 발',aura:'기운을 두름'};
const UN1='핏발 썩은 검은 부러진 굶주린 뒤틀린 울부짖는 얼어붙은 불타는 외눈 찢긴 그믐 녹슨 비틀린 저주받은 백 년 묵은'.split(' '),UN2='이빨 손톱 껍데기 그림자 혓바닥 뼈다귀 발톱 눈알 뿔 넋 주둥이 꼬리 창자 심장'.split(' ');
/* ── 사당 ── */
const SHRINE=[['생명 사당','hp',0xff3040],['기력 사당','mp',0x4070ff],['회복 사당','full',0xc070ff],['갑옷 사당',{defPct:100},0xffe0a0],['싸움 사당',{dmgPct:200,ar:200},0xff5020],['불 막는 사당',{resFire:75},0xff8040],['냉기 막는 사당',{resCold:75},0x70c0ff],['번개 막는 사당',{resLtn:75},0xffff70],['독 막는 사당',{resPois:75},0x70ff60],['재주 사당',{allSk:2},0xffd070],['샘물 사당',{mpRegen:400},0x60a0ff],['지구력 사당',{stamInf:1},0xffffc0],['배움 사당',{xp:50},0xffffff],['귀환 사당','tp',0x4080ff],['보석 사당','gem',0xff80ff],['불길 사당','fire',0xff6010],['괴물 사당','mon',0xc0c0c0],['터지는 사당','boom',0xffa030],['독 사당','pois',0x60ff30]];
/* 몬스터 레벨마다 주는 경험치(여느 적 하나). 필요 경험치 표(NEEDXP)와 따로 두며 레벨이 오를수록 꼭 더 줌 */
const MXP=(()=>{const K=[[1,90],[2,160],[3,280],[4,420],[5,560],[8,740],[10,850],[15,1450],[20,3000],[25,5400],[30,8600],[40,18000],[50,33000],[60,58000],[70,98000],[80,165000],[85,218000],[99,440000]],a=[0];for(let l=1;l<100;l++){const i=Math.max(1,K.findIndex(k=>k[0]>=l)),[x,p]=K[i-1],[y,q]=K[i],v=p*Math.pow(q/p,(l-x)/(y-x)),r=v<1000?5:v<10000?10:100;a[l]=Math.round(v/r)*r}return a})();
const mHP=(l,d)=>d===0?5+1.35*Math.pow(l,1.5):d===1?2*Math.pow(l,1.6):1.05*Math.pow(l,1.93),mDM=(l,d)=>(d===0?1.6+l*.75:d===1?l*1.05:l*1.55),mXP=l=>MXP[Math.max(1,Math.min(99,Math.round(l)))],mAR=(l,d)=>20+l*(11+d*4),mDF=(l,d)=>4+l*(5+d*4);
