// node tools/test-adm.js — 실제 지역 연결과 임무 자료로 다섯 막의 경로를 검사
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/../'+name+'.js','utf8');
const world=read('d_world');
const ctx={assert,console};
vm.runInNewContext(world.slice(world.indexOf('const ACT='),world.indexOf('const STORY='))+
 read('g_adm')+'\n'+test.toString().slice(test.toString().indexOf('{')+1,-1),ctx);
function test(){
 const c={diff:0,wp:[{}],inv:[],cube:[]},G={c};
 const hasIt=b=>c.inv.some(i=>i.b===b),done=new Set();
 const qS=(a,i)=>done.has(a+'.'+i),ui=()=>{},save=()=>{};
 const put=(bag,item)=>bag.push(item);
 const cubeDo=L=>{
  const ids=L.map(i=>i.b).sort().join(',');
  assert.ok(['qPlate,qStaff','qBrain,qEye,qFlail,qHeart'].includes(ids),ids);
  return [{b:L.length===2?'qRod':'qWill'}]
 };
 for(const a of ACT){
  let id=a.list[0];c.wp[0][id]=1;
  for(let n=0;n<100;n++){
   const A=AREA[id],objs=[A.back,...A.out].filter(Boolean).map(to=>({k:'exit',to}));
   if(A.wp)objs.push({k:'wp'});
   const q=QUEST[A.act][1];
   for(const [at,it] of [[q.at,q.it],...q.more||[]])if(at===id)objs.push({k:'qobj',it});
   G.m={A,objs};
   const o=adRoute();
   if(!o)break;
   if(o.k==='wp')c.wp[0][id]=1;
   else if(o.k==='qobj')c.inv.push({b:o.it});
   else{
    if(['b9','c8'].includes(o.to)){
     assert.ok(hasIt(o.to==='b9'?'qRod':'qWill'));done.add(A.act+'.1')
    }
    id=o.to
   }
  }
  assert.equal(id,a.list.at(-1));
  for(const k of a.list)if(AREA[k].wp)assert.equal(c.wp[0][k],1,k);
  console.log(a.n,id,'ok')
 }
}
