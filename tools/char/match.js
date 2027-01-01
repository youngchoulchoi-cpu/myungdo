/* 초본과 입체를 픽셀 단위로 겹쳐 재기. 좌표는 1024 그림 기준 */
window.PXM=(()=>{const Z=1024;
const img=async u=>{const i=new Image();i.src=u+'?'+Math.random();await i.decode();const k=document.createElement('canvas');k.width=k.height=Z;k.getContext('2d').drawImage(i,0,0,Z,Z);return k};
const lum=k=>{const d=k.getContext('2d').getImageData(0,0,Z,Z).data,o=new Float32Array(Z*Z);for(let i=0;i<Z*Z;i++)o[i]=Math.pow((d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255,.7);return o};
const ncc=(A,B,ax,ay,bx,by,r,st)=>{let sa=0,sb=0,aa=0,bb=0,ab=0,n=0;for(let y=-r;y<=r;y+=st)for(let x=-r;x<=r;x+=st){const a=A[(ay+y)*Z+ax+x],b=B[(by+y)*Z+bx+x];sa+=a;sb+=b;aa+=a*a;bb+=b*b;ab+=a*b;n++}const va=aa-sa*sa/n,vb=bb-sb*sb/n;if(va<.0006*n||vb<.0002*n)return -1;return(ab-sa*sb/n)/Math.sqrt(va*vb)};
/* A 초본, B 입체. 입체의 점(x,y)이 초본의 어디에 해당하는지 */
const match=(A,B,box,step,R,r0=30)=>{const L=[];for(let y=box[1];y<=box[3];y+=step)for(let x=box[0];x<=box[2];x+=step){let b=-1,bx=0,by=0;for(let j=-R;j<=R;j+=3)for(let i=-R;i<=R;i+=3){const c=ncc(B,A,x,y,x+i,y+j,r0,3)-.0009*Math.hypot(i,j);if(c>b){b=c;bx=i;by=j}}if(b<.5)continue;let b2=-1,cx=bx,cy=by;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const c=ncc(B,A,x,y,x+bx+i,y+by+j,18,2);if(c>b2){b2=c;cx=bx+i;cy=by+j}}L.push([x,y,x+cx,y+cy,Math.max(b,b2)])}
/* 이웃과 동떨어진 것은 버림 */return L.filter(p=>{const q=L.filter(o=>o!==p&&Math.hypot(o[0]-p[0],o[1]-p[1])<step*2.3);if(q.length<2)return false;const md=k=>{const a=q.map(o=>o[k+2]-o[k]).sort((a,b)=>a-b);return a[a.length>>1]};return Math.hypot(p[2]-p[0]-md(0),p[3]-p[1]-md(1))<9})};
return{img,lum,match,Z}})();
