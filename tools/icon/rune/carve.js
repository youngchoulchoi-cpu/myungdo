/* 빈 자연석 사진에 글자를 끌로 판 듯 새김 (생성기가 약자로 쓰는 글자용) */
window.carve=(tile,ch,wt=700)=>{const S=512,N=S*S,g=cv(S,S),q=g.getContext('2d',{willReadFrequently:true}),fs=S*.79;q.font=`${wt} ${fs}px "Noto Serif KR"`;const m=q.measureText(ch),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
q.lineJoin='round';q.lineWidth=9;q.fillText(ch,(S-w)/2+m.actualBoundingBoxLeft,(S-h)/2+m.actualBoundingBoxAscent);q.strokeText(ch,(S-w)/2+m.actualBoundingBoxLeft,(S-h)/2+m.actualBoundingBoxAscent);const G=q.getImageData(0,0,S,S).data,d=new Float32Array(N);let sd=7;const rn=()=>((sd=sd*16807%2147483647)/2147483647);
for(let i=0;i<N;i++)d[i]=G[i*4+3]>120?1e4:0;const r2=1.414;
for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-S]+1,d[i-S-1]+r2,d[i-S+1]+r2)}
for(let y=S-2;y>0;y--)for(let x=S-2;x>0;x--){const i=y*S+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+S]+1,d[i+S+1]+r2,d[i+S-1]+r2)}
/* 끌 자국: 굵은 잡음 */const nz=new Float32Array(66*66).map(rn),no=(x,y)=>{const X=x/8,Y=y/8,a=X|0,b=Y|0,f=X-a,g=Y-b;return(nz[b*66+a]*(1-f)+nz[b*66+a+1]*f)*(1-g)+(nz[b*66+66+a]*(1-f)+nz[b*66+67+a]*f)*g};
let H=new Float32Array(N);for(let i=0;i<N;i++){const e=d[i];H[i]=e?-Math.min(e,20)*.72-(no(i%S,i/S|0)-.5)*Math.min(e,5)*.35:0}
for(let k=0;k<5;k++){const O=H.slice();for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;O[i]=(H[i]*4+H[i-1]+H[i+1]+H[i-S]+H[i+S])/8}H=O}
const o=cv(S,S),z=o.getContext('2d',{willReadFrequently:true});z.drawImage(tile,0,0,S,S);const I=z.getImageData(0,0,S,S),D=I.data;
for(let y=2;y<S-2;y++)for(let x=2;x<S-2;x++){const i=y*S+x,gx=(H[i+1]-H[i-1])/2,gy=(H[i+S]-H[i-S])/2,a=Math.min(1,d[i]/2);if(!a&&Math.abs(gx)+Math.abs(gy)<.02)continue;
 const l=1/Math.hypot(gx,gy,1),L=(gx*.52+gy*.60+.60)*l;/* 평면은 .60 */let f=L/.60;const dp=-H[i]/17;/* 깊은 곳은 어둡게, 빛 받은 벽은 돌가루 */
 let sh=0;for(let k=3;k<22;k+=3){const X=x-(k*.7|0),Y=y-(k*.75|0);if(X>0&&Y>0&&H[Y*S+X]-H[i]>k*.62)sh++}f*=1-.05*sh;f=f<1?Math.max(.46,f):1+(f-1)*1.1;const u=Math.max(0,Math.min(.72,(f-1.0)*1.5));
 const P=i*4,lu=(D[P]+D[P+1]+D[P+2])/3,t=.78+.44*(lu/92);for(let n=0;n<3;n++){const c0=D[P+n]*f*(f<1?1-.12*dp:1),c1=[150,139,127][n]*t*Math.min(1.1,.55+f*.35);D[P+n]=Math.min(255,c0*(1-u)+c1*u)}}
z.putImageData(I,0,0);return o}