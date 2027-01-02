/* 묶음으로 바꿈 */
(async()=>{const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hn=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},vn=(p,f)=>{const a=p.map(v=>v*f),b=a.map(Math.floor),u=a.map((v,i)=>{v-=b[i];return v*v*(3-2*v)});let s=0;for(let i=0;i<8;i++){const o=[i&1,i>>1&1,i>>2&1];s+=hn(b[0]+o[0],b[1]+o[1],b[2]+o[2])*o.reduce((r,q,k)=>r*(q?u[k]:1-u[k]),1)}return s};
const dom=(q,i)=>{let b=0;for(let k=1;k<4;k++)if(q.ww[i*4+k]>q.ww[i*4+b])b=k;return q.DEF[q.jj[i*4+b]][0]};
/* 왕거미: 다리 마디의 바랜 띠와 배 등판의 무늬 */
C7.spider.attr=q=>{const ix={};q.DEF.forEach((d,i)=>ix[d[0]]=i);const a=new Float32Array(q.n);for(let i=0;i<q.n;i++){const d=dom(q,i);if(!/^[lk]\d/.test(d)){a[i]=-.3;continue}const n=d.slice(1),h=q.J[ix['l'+n]],f=q.X['f'+n];a[i]=Math.hypot(q.P[i*3]-h[0],q.P[i*3+2]-h[2])/Math.hypot(f[0]-h[0],f[2]-h[2])}return a};
C7.spider.paint=(p,n,c,a)=>{const e=(vn(p,22)-.5),l=lum(c);let k=0;if(a>.1)for(const[x,w]of[[.24,.055],[.50,.06],[.76,.05]])k=Math.max(k,1-ss(w*.6,w*1.25,Math.abs(a+e*.035-x)));
 if(p[2]<-.16&&p[1]>.42){const x=Math.abs(p[0])+e*.02,z=(-.10-p[2])/.72,up=ss(.43,.52,p[1]);/* 가운데 줄, 갈매기 무늬 넷, 옆 반점 */let q=1-ss(.012,.03,x-.022*(1-z));for(let i=0;i<4;i++){const z0=.16+i*.19,r=.19-.02*i;q=Math.max(q,(1-ss(.018,.045,Math.abs(z-z0-x*.75)))*(1-ss(r*.8,r,x)))}k=Math.max(k,q*up)}
 if(k<.01)return null;const g=.72+.5*Math.min(1,l/90)+.25*e;return mx(c,[206*g,190*g,152*g],k*.92)};
/* 까마귀: 살빛 머리·다리를 잿빛 도는 검정으로 */
C7.crow.paint=(p,n,c)=>{const l=lum(c),w=ss(5,17,c[0]-c[2]),hd=p[2]>.05&&p[1]>.6?1:.75,k=w*hd,v=Math.min(70,l*.62+4);return k<.01?null:mx(c,[v*.93,v*.97,v*1.08],k)};
/* 박쥐: 날개 아랫면(뒤쪽)을 윗면보다 밝지 않게 */
C7.bat.paint=(p,n,c)=>{const k=ss(.1,.2,Math.abs(p[0]))*ss(.05,-.35,n[2]);return k<.01?null:c.map(v=>v*(1-.38*k))};
/* 물귀신: 물 먹어 검푸르게 처진 옷, 흘러내린 물줄기, 물때, 핏기 없는 살 */
C7.drown={...C7.drown,h:1.75,con:1.35,paint:(p,n,c)=>{const l=lum(c),w=ss(3,15,c[0]-c[2]),hr=1-ss(16,34,l);if(hr>.9)return[c[0]*.8,c[1]*.86,c[2]*.95];const st=vn([p[0]*1,p[1]*.10,p[2]*1],34),bl=vn(p,7),lo=1-ss(.55,1.12,p[1]+(bl-.5)*.3),k=Math.min(1,.25+.62*lo+.45*ss(.52,.72,st)),g=l*(1-.66*k);/* 옷 */const cl=[g*.80,g*.97,g*.95],al=ss(.62,.8,bl)*lo*.5,cloth=mx(cl,[l*.30,l*.42,l*.24],al);/* 살 */const s=Math.min(235,l*1.55+26),sk=mx([s*.90,s*.98,s*1.0],[s*.62,s*.72,s*.80],ss(.60,.78,vn(p,16))*.6);return mx(mx(sk,cloth,w),c,hr)}};
return 'paint ok'})()