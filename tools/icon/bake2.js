// node bake2.js 묶음 정규식 : 묶음별로 찍어 s/ 에 저장
const L=require('./lib'),fs=require('fs');global.window={};require('./bake.js');const BL=require('./bakelist'),SETS=require('./sets');
(async()=>{fs.mkdirSync('s',{recursive:true});const W=(process.argv[2]||Object.keys(SETS).join()).split(','),re=process.argv[3]&&new RegExp(process.argv[3]);await Promise.all(W.map(async w=>{const S=SETS[w],q=await L.open();await L.hero(q,S.cls||0);await q.E('(G.paused=1,G.on=0,1)');await q.E(window.BKsrc);await q.E(BL.src);await q.W(1200);if(S.pre)await q.E(S.pre);let n=0;
for(const[k,code]of Object.entries(S.L)){if(re&&!re.test(k))continue;try{const d=await q.p.evaluate(c=>EV(`(async()=>{${/return/.test(c)?c:'return '+c}})()`),code);fs.writeFileSync('s/'+k+'.png',Buffer.from(d.split(',')[1],'base64'));n++}catch(e){console.log(w,k,e.message.slice(0,300))}}
console.log(w,n,[...new Set(q.er)].slice(1,4));await q.c.close()}));process.exit(0)})().catch(e=>{console.log(e);process.exit(1)});
