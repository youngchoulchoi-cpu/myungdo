// 떠 있는 시험 브라우저에 붙음. PWT = _cdp.js 와 playwright-core 가 있는 폴더(끝에 /)
const T=process.env.PWT;
const {cdpUrl}=require(T+'_cdp'),{chromium}=require(T+'node_modules/playwright-core');
exports.open=async(o={},port=8841)=>{const b=await chromium.connectOverCDP(cdpUrl()),c=await b.newContext({deviceScaleFactor:1,viewport:{width:1600,height:900},...o}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text())});await p.goto('http://127.0.0.1:'+port+'/');await p.waitForFunction(()=>window.EV&&document.getElementById('load').hidden,null,{timeout:60000});return{b,c,p,er,E:s=>p.evaluate(s=>EV(s),s),W:t=>p.waitForTimeout(t)}};
exports.hero=async(q,cls,lv=40)=>q.E(`(async()=>{ROST=[];const c=fixChar(newChar(${cls},'시험',0));c.lv=${lv};c.sk.fill(8);c.st=[120,120,120,120];c.seen={'0.0':1};ROST.push(c);OPT.kh=4;await start(c);await enter('t1',{});closePanels();G.H.iv=1e9;c.pt=0;c.sp=0;ui('all');return 1})()`);
