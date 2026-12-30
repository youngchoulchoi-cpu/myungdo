/* 계정 서버를 Supabase 화면에 붙여 넣기 쉽게 한 파일로 묶음: node tools/mksrv.js → server/gwimun.ts (고칠 때는 core.js·index.ts 를 고친 뒤 다시) */
const fs=require('fs'),D=require('path').join(__dirname,'../server/'),r=f=>fs.readFileSync(D+f,'utf8');
const c=r('core.js').replace(/^export /gm,''),i=r('index.ts').replace(/^import .*core\.js';\r?\n/m,'').replace('// @ts-nocheck\n','');
if(/^(export|import) /m.test(c+i))throw Error('남은 import/export');
fs.writeFileSync(D+'gwimun.ts','// @ts-nocheck\n// 자동으로 묶은 파일(tools/mksrv.js). core.js 와 index.ts 를 고칠 것\n'+c+'\n'+i);console.log('ok',fs.statSync(D+'gwimun.ts').size);
