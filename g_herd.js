'use strict';
/* 새 도깨비 장터가 들어올 자리. 그때까지는 예전 장터를 씀 */
MON.cowk={n:'장터 황소',m:gl('cowk',1.35,{w:3,dur:1.15}),h:2.2,a:1.7,s:4.4,ai:'melee',f:'b',pk:[6,12]};
AREA.cow={id:'cow',n:'도깨비 장터',act:0,kind:'field',th:'moor',lv:28,ms:['cowk'],u:[['장터 임금','cowk']],q:[],fl:1,out:[],back:'t1',secret:1};
