// node tools/test-facing.js — 옷을 다시 만든 뒤에도 실제 모델의 정면과 이동 방향이 일치해야 함
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const T=require('../three.min.js');
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
const hero=read('g_hero.js'),robe=read('g_robe.js');
const H={x:1,z:2,o:{g:new T.Group()}},g=H.o.g;
const ctx={G:{H},now:0,anim(){},restOf(){},mkRobe0(o){
 o.g.position.set(0,0,0);o.g.quaternion.identity()
}};
vm.runInNewContext(robe.split('\n').find(l=>l.startsWith('function mkRobe('))+'\n'+
 hero.slice(hero.indexOf('function drawHero(')).split('\n').slice(0,2).join('\n'),ctx);
const errors=[];
for(let i=0;i<8;i++){
 g.rotation.set(0,0,0);
 H.ry=i*Math.PI/4;
 ctx.drawHero(.016,5);
 ctx.mkRobe(H.o,'sor');
 for(let j=0;j<8;j++){
  H.ry=j*Math.PI/4;
  ctx.drawHero(.016,5);
  const dir=g.getWorldDirection(new T.Vector3());
  if(dir.dot(new T.Vector3(Math.sin(H.ry),0,Math.cos(H.ry)))<.99999)errors.push([i,j]);
 }
}
console.log('64 directions after clothing reset, failures:',errors.length);
assert.equal(errors.length,0);
g.rotation.set(Math.PI,0,Math.PI);
H.ry=0;ctx.drawHero(.016,5);
assert.ok(g.getWorldDirection(new T.Vector3()).z>.99999);
