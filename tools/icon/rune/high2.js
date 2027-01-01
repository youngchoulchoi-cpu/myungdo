/* 룬 33개 사진 질감 시트. G 자연석(1~10) K 황동(11~20) S 은입사(21~27) V 가안 W 나안(28~33) */
(async()=>{
const sq=o=>{const a=cv(512,512),y=a.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(o,4,4,o.width-8,o.height-8,0,0,512,512);return a};
/* 來: 글자만 같은 묶음의 빈 돌로 옮김 */const graft=()=>{const a=sq(P.HK[10]),y=a.getContext('2d'),s=sq(P.HF[4]),z=s.getContext('2d',{willReadFrequently:true}),I=z.getImageData(0,0,512,512),d=I.data,m=cv(512,512),w=m.getContext('2d',{willReadFrequently:true}),J=w.createImageData(512,512);for(let i=0;i<512*512;i++){const X=i%512,Y=i/512|0,sa=d[i*4]-d[i*4+2];J.data[i*4+3]=Math.max(Math.abs(X-256),Math.abs(Y-256))<222&&sa>16?255:0;const l=(d[i*4]+d[i*4+1]+d[i*4+2])/3;if(d[i*4+1]>d[i*4]+2&&l>45){d[i*4]=l*1.22;d[i*4+1]=l*.98;d[i*4+2]=l*.68}for(let n=0;n<3;n++)d[i*4+n]=(l+(d[i*4+n]-l)*.86)*[.97,.93,.92][n]}z.putImageData(I,0,0);w.putImageData(J,0,0);const f=cv(512,512),g=f.getContext('2d');g.filter='blur(5px)';for(let k=0;k<4;k++)g.drawImage(m,2,3);g.filter='none';g.globalCompositeOperation='source-in';g.drawImage(s,0,0);y.drawImage(f,20,20,472,472);return a};
/* 28~33 마무리: 쇠 부분만 골라 면은 넓고 부드러운 비침, 모서리는 맑게. gold 면 옅은 묵은 금 */
window.fin=(j,gold)=>{const key=j+'_'+gold;window.FNC=window.FNC||{};if(FNC[key])return FNC[key];const S=512,N=S*S,a=sq(P.HX[j]),y=a.getContext('2d',{willReadFrequently:true}),I=y.getImageData(0,0,S,S),d=I.data,L=new Float32Array(N),M=new Float32Array(N);
 for(let i=0;i<N;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const mc=cv(S,S),mx=mc.getContext('2d',{willReadFrequently:true}),J=mx.createImageData(S,S);for(let i=0;i<N;i++){const X=i%S,Y=i/S|0,e=Math.max(Math.abs(X-256),Math.abs(Y-256)),v=e>212||Math.hypot(Math.max(0,Math.abs(X-256)-150),Math.max(0,Math.abs(Y-256)-150))>74&&e<150?0:e>204&&Math.abs(Math.abs(X-256)-Math.abs(Y-256))<18?0:Math.max(0,Math.min(1,(L[i]-72)/50));M[i]=v;J.data[i*4]=J.data[i*4+1]=J.data[i*4+2]=v*255;J.data[i*4+3]=255}mx.putImageData(J,0,0);
 const bl=r=>{const c=cv(S,S),z=c.getContext('2d',{willReadFrequently:true});z.filter=`blur(${r}px)`;z.drawImage(mc,0,0);return z.getImageData(0,0,S,S).data},B=bl(2.2),C=bl(2);
 for(let i=0;i<N;i++){const q=i*4,X=i%S,Y=i/S|0,m=M[i];
  /* 돌: 더 검고 은은한 결 */const v=Math.sin(X*.021+Y*.034+2.2*Math.sin(Y*.017+j)+j*1.7),ve=Math.pow(Math.max(0,1-Math.abs(v)*9),2)*3.5,st=[.84,.84,.86];
  /* 쇠: 획의 등성이를 따라 도는 빛 */const gx=(B[Math.min(N-1,i+2)*4]-B[Math.max(0,i-2)*4])/255,gy=(B[Math.min(N-1,i+2*S)*4]-B[Math.max(0,i-2*S)*4])/255,sl=(gx+gy)*3.2;/* 왼쪽 위 면은 양수 */
  const w=(X+Y*.8)/S*3.4+j*.9,rf=.5+.5*Math.sin(w*2.1+.6*Math.sin(w*.9)),gr=(Math.sin(X*12.9898+Y*4.1414+(X*Y%97)*.7)*43758.5453%1)*.035,ref=.84+.36*rf*rf+gr,ed=Math.max(0,Math.min(1,(L[i]-176)/40));
  let l=(168*ref+(L[i]-165)*.95)*(1+Math.max(-.30,Math.min(.24,sl*.34)))+ed*26;l=l<205?l:205+48*(1-Math.exp(-(l-205)/48));
  const k=l/255,T=gold?[250+6*k,232-6*(1-k)*3,200-22*(1-k)*2.2]:[246,250,255];const inn=Math.max(Math.abs(X-256),Math.abs(Y-256))<206;
  for(let n=0;n<3;n++){const s0=d[q+n]*st[n]+ve*(1-m),t0=inn?T[n]*k:(gold?[206,182,138]:[206,211,218])[n]*(.72+.28*L[i]/200);d[q+n]=Math.min(255,s0*(1-m)+t0*m)}}
 y.putImageData(I,0,0);return FNC[key]=a};
window.rT=(i,v)=>{if(i===3)return window.C3||(window.C3=carve(sq(P.HG[10]),'黃'));if(i===17)return window.C17||(window.C17=graft());if(i<10)return sq(P.HG[i]);if(i<20)return sq(P.HK[i-10]);if(i<27)return sq(P.HS[i-20]);return fin(i-27,v==='Y'?1:0)};
/* 안쪽 글자 구역 반지름, 밝기 들기, 바탕 낮추기 */
window.PR=i=>i<10?[76,1.0,1.75,.66]:i<20?[76,1.05,1.75,.72]:i<27?[74,1.02,1.34,.72]:[74,1.15,1.30,.70];
window.rS=(i,v)=>{const t=rT(i,v),[R,br,hi,lo]=PR(i),S=192,a=cv(S,S),y=a.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(t,0,0,S,S);const I=y.getImageData(0,0,S,S),d=I.data,b=cv(S,S),z=b.getContext('2d',{willReadFrequently:true});z.filter=i<10?'blur(16px)':'blur(13px)';z.drawImage(a,0,0);const m=z.getImageData(0,0,S,S).data;
 for(let Y=0;Y<S;Y++)for(let X=0;X<S;X++){const q=(Y*S+X)*4,e=Math.max(Math.abs(X-96),Math.abs(Y-96)),L=d[q]*.3+d[q+1]*.59+d[q+2]*.11,M=m[q]*.3+m[q+1]*.59+m[q+2]*.11,on=Math.min(1,Math.max(0,i<10?(L-M-3)/22:.5+(L-M)/26));let g=lo+(hi-lo)*on;const w=Math.min(1,Math.max(0,(e-R+4)/8)),o=br*(i>26?1.0:1.12);g=g*(1-w)+o*w;for(let n=0;n<3;n++)d[q+n]=Math.min(255,d[q+n]*g)}
 y.putImageData(I,0,0);const o=cv(S,S),r=o.getContext('2d');r.filter=i>19&&i<27?'saturate(.55)':i>26&&v==='Y'?'saturate(1.05)':'saturate(1.15)';r.drawImage(a,0,0);return o};
const B=await ldI('bagx.png'),q=64,gx=359,gy=725,W=1440,c=cv(W,6000),x=c.getContext('2d');x.fillStyle='#15100c';x.fillRect(0,0,W,c.height);x.imageSmoothingQuality='high';
const tx=(s,X,Y,z,col='#ecd9ae',w=600,al='left')=>{x.textAlign=al;x.fillStyle=col;x.font=`${w} ${z}px "Noto Serif KR"`;x.fillText(s,X,Y)};
const KR='하늘 천,땅 지,검을 현,누를 황,집 우,집 주,넓을 홍,거칠 황,날 일,달 월,찰 영,기울 측,별 진,잘 숙,벌일 열,베풀 장,찰 한,올 래,더울 서,갈 왕,가을 추,거둘 수,겨울 동,감출 장,윤달 윤,남을 여,이룰 성,해 세,법칙 율,음률 려,고를 조,볕 양,구름 운'.split(',');
tx('높은 룬 28~33: 같은 틀, 더 좋은 솜씨',30,62,42,'#ecd9ae',700);tx('가방 속 실제 크기. 첫 줄 1~10, 둘째 11~20, 셋째 21~27, 넷째 28~33',30,112,26,'#b9a683');
[['X','가  맑은 순은'],['Y','나  옅은 묵은 금']].forEach(([v,n],k)=>{const X=40+k*720,Y=196;tx(n,X,Y-18,32,'#ffe2a0',700);for(let r=0;r<4;r++)for(let j=0;j<10;j++)x.drawImage(B,gx+9*q,gy+6*q,q,q,X+j*q,Y+r*q,q,q);
 for(let i=0;i<33;i++){const r=i<10?0:i<20?1:i<27?2:3,j=i<10?i:i<20?i-10:i<27?i-20:i-27;x.drawImage(bfp(rS(i,v),192,1),X+j*q+2,Y+r*q+2,60,60)}});
let Y=540;for(const[v,t,d]of[['X','가  맑은 순은','더 검고 곱게 간 돌, 새김줄에 은실, 얽은 데 없는 순은 글자'],['Y','나  옅은 묵은 금','같은 돌, 새김줄에 금실, 노랗지 않은 옅은 금 글자']]){tx(t,30,Y,36,'#ffe2a0',700);tx(d,W-30,Y,25,'#b9a683',600,'right');x.fillStyle='#4a3826';x.fillRect(30,Y+18,W-60,2);
 const at=(i,X,y,S)=>{x.drawImage(bfp(rT(i,v),Math.min(512,S*1.15|0)),X,y,S,S);tx((i+1)+'  '+KR[i],X+S/2,y+S+30,27,'#d8c8a4',600,'center')};
 /* 27 은 왼쪽에 따로, 28~33 은 오른쪽 세 칸 두 줄 */at(26,24,Y+36+190,340);x.fillStyle='#4a3826';x.fillRect(384,Y+60,2,720);for(let i=27;i<33;i++)at(i,404+((i-27)%3)*344,Y+36+((i-27)/3|0)*394,336);Y+=900;await new Promise(r=>setTimeout(r,0))}
const o=cv(W,Y-60);o.getContext('2d').drawImage(c,0,0);const h=cv(1440,540);h.getContext('2d').drawImage(c,0,0);await put('top.png',h);return o.height+' '+await put('rune_high2.jpg',o,.92)})()