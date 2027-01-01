/* 첫 화면 그림 도구. 브라우저에서 도는 조각을 차례로 묶어 둔 것.
   밑그림: art/qfn·qfs·qfd(세로 밤·노을·낮, 1152x1536), qln·qls·qld(가로, 1536x864), gn·gs·gd(크게 찍은 문), yn·ys·yd(궁 마당). 모두 같은 카메라로 빛만 바꾼 것
   쓰는 차례: reg 를 넣은 빈 쪽에서 brush, mat, logo, comp, make, r2, fold 를 부른 뒤 palace1 → palace2(ui/ttl_?? 와 ttl_y) → letters(ui/logo, ttl_ge)
   brush·mat·logo 는 이제 현판 鬼門(plaque)에만 씀. 제목 글자는 달군 쇠 글자 그림 out/cut2.webp 를 letters 가 다듬음(자개는 쓰지 않음) */
/* ════ reg ════ */
/* 그림 맞추기 */
const mkc=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k};
const load=async u=>{const i=new Image();i.src=u;await i.decode();return i};
const gray=(im,w,h)=>{const k=mkc(w,h),x=k.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=Math.sqrt(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11);return o};
const box=(a,w,h,r)=>{const t=new Float32Array(w*h),o=new Float32Array(w*h);for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[y*w+x]=s/(2*r+1);s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/(2*r+1);s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o};
const feat=(g,w,h)=>{const m=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;m[i]=Math.hypot(g[i+1]-g[i-1],g[i+w]-g[i-w])}const b=box(m,w,h,8);for(let i=0;i<m.length;i++)m[i]=Math.min(3,m[i]/(b[i]+.25));return m};
/* A(기준) 의 점 p 에 맞는 B 의 점 = aff(p)+flow. aff 는 [sx,sy,tx,ty] (0~1 좌표) */
function reg(imA,imB,W,H,WB,HB,aff,rad=12){const lv=[4,2,1];let gw=0,gh=0,U=null,V=null,C=null,st=0;
 for(const s of lv){const w=W/s|0,h=H/s|0,wb=WB/s|0,hb=HB/s|0,A=feat(gray(imA,w,h),w,h),B=feat(gray(imB,wb,hb),wb,hb),step=s===4?12:s===2?14:20,R=s===4?Math.ceil(rad/4):3,win=s===4?10:s===2?12:14,nw=Math.ceil(w/step)+1,nh=Math.ceil(h/step)+1,u=new Float32Array(nw*nh),v=new Float32Array(nw*nh),c=new Float32Array(nw*nh);
  const bs=(x,y)=>{if(x<0||y<0||x>wb-2||y>hb-2)return -1;const i=x|0,j=y|0,f=x-i,g=y-j,k=j*wb+i;return(B[k]*(1-f)+B[k+1]*f)*(1-g)+(B[k+wb]*(1-f)+B[k+wb+1]*f)*g};
  const pr=(x,y)=>{if(!U)return[0,0];const X=Math.min(gw-1.001,x*s/st),Y=Math.min(gh-1.001,y*s/st),i=X|0,j=Y|0,f=X-i,g=Y-j,k=j*gw+i,q=a=>(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+gw]*(1-f)+a[k+gw+1]*f)*g;return[q(U)/s,q(V)/s]};
  for(let b=0;b<nh;b++)for(let a=0;a<nw;a++){const cx=a*step,cy=b*step,[pu,pv]=pr(cx,cy),sc=[];let best=-9,bi=0,bj=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){let sa=0,sb=0,ab=0,aa=0,bb=0,n=0;for(let y=-win;y<=win;y+=2)for(let x=-win;x<=win;x+=2){const X=cx+x,Y=cy+y;if(X<1||Y<1||X>=w-1||Y>=h-1)continue;const p=A[Y*w+X],q=bs((X/w*aff[0]+aff[2])*wb+pu+dx,(Y/h*aff[1]+aff[3])*hb+pv+dy);if(q<0)continue;sa+=p;sb+=q;ab+=p*q;aa+=p*p;bb+=q*q;n++}let r=-1;if(n>20){r=(ab-sa*sb/n)/Math.sqrt((aa-sa*sa/n)*(bb-sb*sb/n)+1e-3)}r-=.004*Math.hypot(dx,dy);sc.push(r);if(r>best){best=r;bi=dx;bj=dy}}
   const g=(i,j)=>Math.abs(i)>R||Math.abs(j)>R?best-.1:sc[(j+R)*(2*R+1)+i+R],px=(g(bi-1,bj)-g(bi+1,bj))/(2*(g(bi-1,bj)+g(bi+1,bj)-2*best)-1e-6),py=(g(bi,bj-1)-g(bi,bj+1))/(2*(g(bi,bj-1)+g(bi,bj+1)-2*best)-1e-6),k=b*nw+a;const ok=best>.25;u[k]=ok?pu+bi+Math.max(-.5,Math.min(.5,px)):pu;v[k]=ok?pv+bj+Math.max(-.5,Math.min(.5,py)):pv;c[k]=Math.max(.0005,best>.25?best*best*best:0)}
  /* 가운데값과 가중 고름 */const med=q=>{const o=q.slice();for(let b=0;b<nh;b++)for(let a=0;a<nw;a++){const l=[];for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const X=a+x,Y=b+y;if(X>=0&&Y>=0&&X<nw&&Y<nh&&c[Y*nw+X]>.01)l.push(q[Y*nw+X])}if(l.length>3){l.sort((m,n)=>m-n);o[b*nw+a]=l[l.length>>1]}}return o};let u1=med(u),v1=med(v);
  for(let it=0;it<(s===1?6:10);it++){const u2=u1.slice(),v2=v1.slice();for(let b=0;b<nh;b++)for(let a=0;a<nw;a++){let su=0,sv=0,sw=0;for(const[x,y]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=a+x,Y=b+y;if(X<0||Y<0||X>=nw||Y>=nh)continue;const k=Y*nw+X,q=c[k]*(x||y?.5:1)+.001;su+=u1[k]*q;sv+=v1[k]*q;sw+=q}u2[b*nw+a]=su/sw;v2[b*nw+a]=sv/sw}u1=u2;v1=v2}
  U=u1.map(q=>q*s);V=v1.map(q=>q*s);C=c;gw=nw;gh=nh;st=step*s}
 return{U,V,C,gw,gh,st,W,H,WB,HB,aff}}
const flowAt=(F,x,y)=>{/* x,y 는 A 화소 → B 화소 */const X=Math.min(F.gw-1.001,Math.max(0,x/F.st)),Y=Math.min(F.gh-1.001,Math.max(0,y/F.st)),i=X|0,j=Y|0,f=X-i,g=Y-j,k=j*F.gw+i,q=a=>(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+F.gw]*(1-f)+a[k+F.gw+1]*f)*g;return[(x/F.W*F.aff[0]+F.aff[2])*F.WB+q(F.U),(y/F.H*F.aff[1]+F.aff[3])*F.HB+q(F.V)]};
const px=(im)=>{const k=mkc(im.width,im.height),x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return{d:x.getImageData(0,0,im.width,im.height).data,w:im.width,h:im.height}};
/* 부드러운 세제곱 표본 */
const cub=(P,x,y,o)=>{x-=.5;y-=.5;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,w=t=>[-.5*t*t*t+t*t-.5*t,1.5*t*t*t-2.5*t*t+1,-1.5*t*t*t+2*t*t+.5*t,.5*t*t*t-.5*t*t],a=w(f),b=w(g);o[0]=o[1]=o[2]=0;for(let m=0;m<4;m++){const Y=Math.min(P.h-1,Math.max(0,j+m-1));for(let n=0;n<4;n++){const X=Math.min(P.w-1,Math.max(0,i+n-1)),q=a[n]*b[m],k=(Y*P.w+X)*4;o[0]+=P.d[k]*q;o[1]+=P.d[k+1]*q;o[2]+=P.d[k+2]*q}}return o};
const stat=F=>{const m=[];for(let i=0;i<F.U.length;i++)if(F.C[i]>.05)m.push(Math.hypot(F.U[i],F.V[i]));m.sort((a,b)=>a-b);return{n:m.length,of:F.U.length,med:m[m.length>>1],p95:m[m.length*.95|0],max:m[m.length-1]}};

/* ════ r2 ════ */
/* g(크게 찍은 문)를 p·l 에 얹어 봄 */
window.AP=[1.81*864/1536,1.55*1536/1152,(768-432.5*1.81)/1536,(1075-1106*1.55)/1152];window.AL=[2,1.88*864/1152,(768-1060*2)/1536,(1075-655*1.88)/1152];
window.run2=()=>{R.gp=reg(I.pn,I.gn,864,1536,849,743,AP,28);R.gl=reg(I.ln,I.gn,1536,864,768,613,AL,24);
const prev=(F,A,W,H)=>{const k=mkc(W,H),x=k.getContext('2d');const a=px(A),g=px(I.gn),o=x.createImageData(W,H),c=[0,0,0];for(let y=0;y<H;y++)for(let X=0;X<W;X++){const q=(y*W+X)*4,ck=((X/40|0)+(y/40|0))&1;let s=ck;if(s){const[u,v]=flowAt(F,X+.5,y+.5),U=u/F.WB*1536,V=v/F.HB*1152;if(U<2||V<2||U>1533||V>1149)s=0;else{cub(g,U,V,c);o.data[q]=c[0];o.data[q+1]=c[1];o.data[q+2]=c[2]}}if(!s)for(let i=0;i<3;i++)o.data[q+i]=a.d[q+i];o.data[q+3]=255}x.putImageData(o,0,0);return k};
document.body.innerHTML='';const a=prev(R.gp,I.pn,864,1536),b=prev(R.gl,I.ln,1536,864);a.style.cssText='width:864px;clip-path:none';document.body.append(a);b.style.cssText='position:absolute;left:870px;top:0;width:1536px';document.body.append(b);return JSON.stringify([stat(R.gp),stat(R.gl)])};1

/* ════ fold ════ */
/* 세로 판 f: 1152x1536 → 1440x1920 */
window.GF=GP.map(([x,y],i)=>[(x-432.5)*.816+578,(y-1106)*.816+1018+(i&&i<13?4:0)]);
window.runF=async()=>{for(const k of['fn','fs','fd'])I[k]=await load('art/'+k+'.png');R.fd=reg(I.fn,I.fd,1152,1536,1152,1536,[1,1,0,0]);R.fs=reg(I.fn,I.fs,1152,1536,1152,1536,[1,1,0,0]);
 const a=1.81/.816,b=1.55/.816;R.gf=reg(I.fn,I.gn,1152,1536,693,606,[a*1152/1536,b*1536/1152,(768-578*a)/1536,(1075-1018*b)/1152],26);return JSON.stringify([stat(R.fd),stat(R.fs),stat(R.gf)])};1

/* ════ comp ════ */
/* 겹쳐 찍은 그림들을 한 판으로: 1080x1920, 1920x1080 */
window.GP=[[54,463],[165,468],[258,455],[264,434],[276,434],[288,451],[432,460],[578,451],[588,434],[600,434],[607,455],[700,468],[810,463],[829,488],[700,612],[690,634],[835,637],[854,660],[735,780],[770,786],[820,1107],[45,1107],[93,786],[130,780],[9,660],[28,637],[172,634],[165,612],[36,488]];window.GL=[[721,139],[830,144],[904,130],[908,106],[918,106],[926,121],[1058,127],[1190,121],[1196,106],[1206,106],[1211,130],[1290,144],[1397,139],[1414,152],[1296,272],[1292,284],[1428,282],[1445,298],[1335,392],[1368,397],[1420,653],[706,653],[752,397],[790,392],[675,298],[692,282],[832,284],[825,272],[706,152]];
window.poly=(P,w,h,s,f)=>{const k=mkc(w,h),x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.filter=`blur(${f}px)`;x.fillStyle='#fff';x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]*s,p[1]*s));x.fill();const d=x.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o};
/* 불꽃 걷어 내기(밤, 크게 찍은 문) */
window.unfire=P=>{const W=P.w,C=P.d,fill=(cx,cy,rx,ry,dx)=>{const x1=cx-rx-2,y1=cy-ry-2,w=2*rx+5,h=2*ry+5,V=new Float32Array(w*h*3),ins=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.pow(Math.abs(x+x1-cx)/rx,2.6)+Math.pow(Math.abs(y+y1-cy)/ry,2.6);ins[y*w+x]=e<1;const q=((y+y1)*W+x+x1)*4;for(let c=0;c<3;c++)V[(y*w+x)*3+c]=e<1?0:C[q+c]-C[q+dx*4+c]}for(let it=0;it<1500;it++)for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!ins[i])continue;for(let c=0;c<3;c++){const j=i*3+c,v=(V[j-3]+V[j+3]+V[j-w*3]+V[j+w*3])/4;V[j]+=(v-V[j])*1.8}}for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(ins[y*w+x]){const q=((y+y1)*W+x+x1)*4;for(let c=0;c<3;c++)C[q+c]=Math.max(0,Math.min(255,V[(y*w+x)*3+c]+C[q+dx*4+c]))}};fill(292,878,52,66,-112);fill(1249,878,52,66,112)};
window.compose=async k=>{const P=k!=='l',Z=k==='f',w0=Z?1152:P?864:1536,h0=P?1536:864,W=Z?1440:P?1080:1920,H=P?1920:1080,s=W/w0,out={};if(!P&&!I.ld)I.ld=await load('art/ld.png');if(!P&&!R.ld)R.ld=reg(I.ln,I.ld,1536,864,1536,864,[1,1,0,0]);
 const m=poly(Z?GF:P?GP:GL,W,H,s,3.5),FG=Z?R.gf:P?R.gp:R.gl;
 for(const q of 'nds'){const a=px(I[k+q]),g=px(I['g'+q]);if(q==='n')unfire(g);const Fa=q==='n'?null:R[k+q],Fg=q==='n'?null:R['g'+q],o=new ImageData(W,H),c=[0,0,0],c2=[0,0,0];
  /* 두 그림의 밝기 차이는 낮은 결에서만 맞춤 */
  const lw=W/8|0,lh=H/8|0,sA=[],sG=[];
  const sg=(x,y,c)=>{const[u,v]=flowAt(FG,x,y);let U=u/FG.WB*1536,V=v/FG.HB*1152;if(Fg)[U,V]=flowAt(Fg,U,V);return cub(g,U,V,c)},sa=(x,y,c)=>{let U=x,V=y;if(Fa)[U,V]=flowAt(Fa,x,y);return cub(a,U,V,c)};
  for(let i=0;i<3;i++){sA.push(new Float32Array(lw*lh));sG.push(new Float32Array(lw*lh))}
  for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const X=(x*8+4)/s,Y=(y*8+4)/s;if(m[(y*8+4)*W+x*8+4]<.01)continue;sa(X,Y,c);sg(X,Y,c2);for(let i=0;i<3;i++){sA[i][y*lw+x]=c[i]+2;sG[i][y*lw+x]=c2[i]+2}}
  const ra=sA.map(v=>box(box(v,lw,lh,7),lw,lh,7)),rg=sG.map(v=>box(box(v,lw,lh,7),lw,lh,7));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,X=(x+.5)/s,Y=(y+.5)/s,t=m[i];if(t<1)sa(X,Y,c);else c[0]=c[1]=c[2]=0;if(t>0){sg(X,Y,c2);const l=Math.min(lh-1,y>>3)*lw+Math.min(lw-1,x>>3);for(let j=0;j<3;j++){const r=Math.max(.75,Math.min(1.35,ra[j][l]/(rg[j][l]+.01)));c[j]=c[j]*(1-t)+c2[j]*r*t}}for(let j=0;j<3;j++)o.data[i*4+j]=c[j];o.data[i*4+3]=255}
  const kk=mkc(W,H);kk.getContext('2d').putImageData(o,0,0);out[q]=kk}
 return out};
window.PL={};window.comp=async()=>{const t=performance.now();PL.p=await compose('p');PL.l=await compose('l');return performance.now()-t};
window.shot=l=>{document.body.innerHTML='';document.body.style.cssText='margin:0;background:#222;width:4000px';for(const[c,w]of l){c.style.cssText='width:'+w+'px;float:left';document.body.append(c)}return 1};1

/* 돌 쌓은 데는 낱장 무늬가 달라 잘못 맞으므로 매끈한 곡면만 씀 */
window.smo=(F,y0,y1)=>{if(F.ok)return;F.ok=1;const N=10,bs=(x,y)=>{const u=x/F.W*2-1,v=y/F.H*2-1;return[1,u,v,u*u,u*v,v*v,u*u*u,u*u*v,u*v*v,v*v*v]};for(const Q of['U','V']){const D=F[Q];let K=null;for(let it=0;it<8;it++){const A=Array.from({length:N},()=>new Float64Array(N+1));for(let j=0;j<F.gh;j++)for(let i=0;i<F.gw;i++){const k=j*F.gw+i;if(F.C[k]<.05)continue;const b=bs(i*F.st,j*F.st);let w=F.C[k];if(K){const r=D[k]-b.reduce((s,q,n)=>s+q*K[n],0);w/=1+(r/1.5)**2}for(let a=0;a<N;a++){for(let c=0;c<N;c++)A[a][c]+=w*b[a]*b[c];A[a][N]+=w*b[a]*D[k]}}for(let a=0;a<N;a++)A[a][a]+=1e-3;for(let a=0;a<N;a++){let p=a;for(let r=a+1;r<N;r++)if(Math.abs(A[r][a])>Math.abs(A[p][a]))p=r;[A[a],A[p]]=[A[p],A[a]];for(let r=0;r<N;r++)if(r!==a){const f=A[r][a]/A[a][a];for(let j=a;j<=N;j++)A[r][j]-=f*A[a][j]}}K=A.map((r,i)=>r[N]/r[i])}
 F[Q]=D.map((q,k)=>{const y=(k/F.gw|0)*F.st,b=bs(k%F.gw*F.st,y),p=b.reduce((s,q,n)=>s+q*K[n],0),t=Math.min(1,Math.max(0,(y1-y)/(y1-y0))),r=q-p;return p+t*Math.max(-5,Math.min(5,r))})}};1
/* ════ make ════ */
/* 하늘 가림 */
window.skyOf=(k,P)=>{const W=k.width,H=k.height,d=k.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,m=new Float32Array(W*H),yl=P?1000:720;for(let y=0;y<yl;y++)for(let x=0;x<W;x++){const i=y*W+x,r=d[i*4],g=d[i*4+1],b=d[i*4+2];m[i]=ss(112,158,b)*ss(4,15,b-r)}
 /* 위에서 이어진 곳만 */const R=new Uint8Array(W*H),st=[];for(let x=0;x<W;x++)st.push(x);while(st.length){const i=st.pop();if(R[i]||m[i]<.35)continue;R[i]=1;const x=i%W,y=i/W|0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<yl)st.push(Y*W+X)}}
 const q=new Float32Array(W*H);for(let y=0;y<yl;y++)for(let x=0;x<W;x++){const i=y*W+x;let v=0;if(R[i])v=m[i];else if(x&&x<W-1&&y&&(R[i-1]||R[i+1]||R[i-W]||R[i+W]))v=m[i];q[i]=v}return q};
window.maskK=(m,W,H)=>{const k=mkc(W,H),x=k.getContext('2d'),o=x.createImageData(W,H);for(let i=0;i<W*H;i++){o.data[i*4]=o.data[i*4+1]=o.data[i*4+2]=m[i]*255;o.data[i*4+3]=255}x.putImageData(o,0,0);return k};1

/* 현판 鬼門: 오른쪽에 鬼, 왼쪽에 門 */
window.plaque=()=>{const one=f=>{const k=mkc(1120,1120),x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1120,1120);x.translate(60,60);HJ[f](126).forEach((P,i)=>stroke(x,P,{seed:i*5+3,jag:.02}));return mat(k,{kind:'gilt',rim:15,depth:16,fire:.35,clean:0})};window.HG=one('g');window.HM=one('m');
 for(const[q,[x0,x1,y0,y1]]of[['f',[612,835,704,769]],['l',[1197,1447,248,321]]])for(const z of'nsd'){const x=PL[q][z].getContext('2d'),h=(y1-y0)*.93,w=h*1.06,cy=(y0+y1)/2;x.imageSmoothingQuality='high';x.save();x.filter={n:'brightness(.86) saturate(.8)',s:'brightness(.92) saturate(.9) hue-rotate(-6deg)',d:'brightness(1.02) saturate(.85)'}[z];x.shadowColor='#000';x.shadowBlur=3;x.shadowOffsetY=1.5;for(const[g,c]of[[HM,x0+(x1-x0)*.29],[HG,x0+(x1-x0)*.71]]){const a=mkc(280,280),y=a.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(g,0,0,280,280);x.drawImage(a,c-w/2,cy-h/2,w,h)}x.restore()}};
/* 앞 물체를 지우고 하늘만 */
window.skyTex=(k,m,hh)=>{const W=k.width,mb=box(m,W,k.height,7),w=W/2|0,h=hh/2|0,d=k.getContext('2d').getImageData(0,0,W,hh).data,c=new Float32Array(w*h*3),a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;const o=[0,0,0];for(let b=0;b<2;b++)for(let e=0;e<2;e++){const i=(y*2+b)*W+x*2+e;let v=m[i];/* 가장자리는 조금 안쪽부터 */v=mb[i]>.965?1:0;s+=v;for(let j=0;j<3;j++)o[j]+=d[i*4+j]*v}const i=y*w+x;a[i]=s>=3?1:0;for(let j=0;j<3;j++)c[i*3+j]=s?o[j]/s:0}
 let lv=[{w,h,c,a}];while(lv[lv.length-1].w>3&&lv[lv.length-1].h>3){const p=lv[lv.length-1],nw=p.w+1>>1,nh=p.h+1>>1,C=new Float32Array(nw*nh*3),A=new Float32Array(nw*nh);for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){let s=0;const o=[0,0,0];for(let b=0;b<2;b++)for(let e=0;e<2;e++){const X=x*2+e,Y=y*2+b;if(X>=p.w||Y>=p.h)continue;const i=Y*p.w+X;s+=p.a[i];for(let j=0;j<3;j++)o[j]+=p.c[i*3+j]*p.a[i]}const i=y*nw+x;A[i]=Math.min(1,s);for(let j=0;j<3;j++)C[i*3+j]=s?o[j]/s:0}lv.push({w:nw,h:nh,c:C,a:A})}
 {const p=lv[lv.length-1];let s=0;const o=[0,0,0];for(let i=0;i<p.a.length;i++){s+=p.a[i];for(let j=0;j<3;j++)o[j]+=p.c[i*3+j]*p.a[i]}for(let i=0;i<p.a.length;i++)if(p.a[i]<1)for(let j=0;j<3;j++)p.c[i*3+j]=p.c[i*3+j]*p.a[i]+o[j]/s*(1-p.a[i])}
 for(let l=lv.length-2;l>=0;l--){const p=lv[l],q=lv[l+1];for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=y*p.w+x;if(p.a[i]>=1)continue;const X=Math.max(0,Math.min(q.w-1.001,(x+.5)/2-.5)),Y=Math.max(0,Math.min(q.h-1.001,(y+.5)/2-.5)),I=X|0,J=Y|0,f=X-I,g=Y-J,r=Math.min(q.w-1,I+1),b=Math.min(q.h-1,J+1);for(let j=0;j<3;j++){const v=(q.c[(J*q.w+I)*3+j]*(1-f)+q.c[(J*q.w+r)*3+j]*f)*(1-g)+(q.c[(b*q.w+I)*3+j]*(1-f)+q.c[(b*q.w+r)*3+j]*f)*g;p.c[i*3+j]=p.c[i*3+j]*p.a[i]+v*(1-p.a[i])}}for(let i=0;i<p.a.length;i++)p.a[i]=1}
 const K=mkc(w,h),x=K.getContext('2d'),o=x.createImageData(w,h);for(let i=0;i<w*h;i++){for(let j=0;j<3;j++)o.data[i*4+j]=c[i*3+j];o.data[i*4+3]=255}x.putImageData(o,0,0);return K};
window.makeAll=()=>{plaque();window.OUT={};for(const q of'fl'){const A=PL[q],W=A.n.width,H=A.n.height,hh=q==='f'?760:640,m=skyOf(A.d,q==='f');/* 작은 구멍 메움 */const b=box(m,W,H,2);for(let i=0;i<m.length;i++)if(b[i]>.8)m[i]=1;const b6=box(m,W,H,8);for(let i=0;i<m.length;i++)if(b6[i]>.94)m[i]=1;OUT['ttl_'+q+'m']=maskK(m,W,H);const T=mkc(W/2,hh/2*3),x=T.getContext('2d');'nsd'.split('').forEach((z,i)=>{x.drawImage(skyTex(A[z],m,hh),0,i*hh/2);OUT['ttl_'+q+z]=A[z]});OUT['ttl_'+q+'k']=T}return 1};
window.enc=(k,q)=>new Promise(r=>k.toBlob(b=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)},'image/webp',q));1

/* ════ brush ════ */
/* 붓: 점열 [x,y,굵기] 을 매끈하게 잇고, 기울어진 붓끝과 털 갈래로 그음 */
window.rnd=s=>()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296};
window.spl=P=>{const o=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)],L=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(4,L/2.2|0);for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,q=j=>{const m1=(c[j]-a[j])*.5,m2=(d[j]-b[j])*.5;return(2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[j]+(t3-t2)*m2};const h=(1-Math.cos(Math.PI*t))/2;o.push([q(0),q(1),b[2]+(c[2]-b[2])*h])}}o.push([...P[n-1]]);let s=0;o[0][3]=0;for(let i=1;i<o.length;i++){s+=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);o[i][3]=s}for(const q of o)q[4]=q[3]/s;return o};
/* dry[시작,세기] 마른 붓, tilt 붓끝 기울기, asp 납작함 */
window.stroke=(x,P,o={})=>{const S=spl(P),r=rnd(o.seed||7),til=o.tilt??-.7,asp=o.asp??.82,d0=o.dry?o.dry[0]:2,ds=o.dry?o.dry[1]:0;x.fillStyle='#fff';x.strokeStyle='#fff';
 for(const q of S){if(q[4]>d0+.06)break;const w=q[2]/2*(q[4]>d0?1-(q[4]-d0)/.06*.6:1);x.beginPath();x.ellipse(q[0],q[1],w,w*asp,til,0,7);x.fill()}
 if(ds){const N=46,Tn=S.map((q,i)=>{const a=S[Math.max(0,i-3)],b=S[Math.min(S.length-1,i+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
  for(let i=0;i<N;i++){const v=(i+.5)/N*2-1+(r()-.5)*.05,dead=d0+(1.02-d0)*Math.pow(r(),ds)*(1.15-.35*Math.abs(v)),ph=r()*50,th=.8+r()*.9;for(let k=1;k<S.length;k++){const q=S[k],p=S[k-1];if(q[4]<d0-.12)continue;const sk=Math.sin(q[3]*.05+ph)+Math.sin(q[3]*.021+ph*2.3)>1.35-(q[4]-d0)*1.1;if(q[4]>dead||sk&&q[4]>d0)continue;x.lineWidth=q[2]/N*1.7*th;x.beginPath();x.moveTo(p[0]+Tn[k-1][0]*v*p[2]/2*.97,p[1]+Tn[k-1][1]*v*p[2]/2*.97);x.lineTo(q[0]+Tn[k][0]*v*q[2]/2*.97,q[1]+Tn[k][1]*v*q[2]/2*.97);x.stroke()}}}
};
window.Hz=(x1,y1,x2,y2,w,b=0)=>[[x1-.34*w,y1-.34*w,.28*w],[x1-.06*w,y1-.02*w,.92*w],[x1+.55*w,y1+(y2-y1)*.1,.84*w],[(x1+x2)/2,(y1+y2)/2-b,.72*w],[x2-.7*w,y2-.02*w,.84*w],[x2-.14*w,y2,1.1*w],[x2+.06*w,y2+.16*w,.8*w],[x2-.1*w,y2+.3*w,.4*w]];
window.Vt=(x1,y1,x2,y2,w,b=0,t=1)=>t?[[x1-.42*w,y1-.3*w,.25*w],[x1-.04*w,y1,1.02*w],[x1+(x2-x1)*.2+b*.5,y1+(y2-y1)*.2,.9*w],[x1+(x2-x1)*.55+b,y1+(y2-y1)*.55,.94*w],[x1+(x2-x1)*.82+b*.5,y1+(y2-y1)*.82,.8*w],[x2,y2,.1*w]]:[[x1-.42*w,y1-.3*w,.25*w],[x1-.04*w,y1,1.02*w],[(x1+x2)/2+b,(y1+y2)/2,.82*w],[x2,y2-.1*w,1*w],[x2-.05*w,y2+.1*w,.7*w]];
window.LT={
 /* A 궁체 힘붓: 가로획이 오르고 세로획은 바늘처럼 빠짐 */
 A:w=>({W:1960,H:1080,S:[
  [[[112,262,40],[150,262,.95*w],[260,240,.74*w],[400,212,.9*w],[455,214,1.16*w],[452,262,1.02*w],[428,360,.8*w],[372,462,.5*w],[318,522,.08*w]],{}],
  [[[18,612,30],[52,640,1.02*w],[200,612,.78*w],[420,566,.74*w],[590,532,.98*w],[640,548,1.0*w],[628,586,.4*w]],{}],
  [[[318,612,60],[330,640,.92*w],[322,740,.9*w],[288,860,.72*w],[214,980,.12*w]],{}],
  [[[706,20,30],[752,66,1.18*w],[762,200,1.0*w],[752,460,.94*w],[756,700,1.0*w],[752,880,.84*w],[728,1040,.1*w]],{}],
  [[[1216,112,30],[1246,160,1.02*w],[1262,280,.82*w],[1284,402,.9*w]],{}],
  [[[1240,168,50],[1290,176,.8*w],[1460,148,.72*w],[1640,122,.92*w],[1688,128,1.12*w],[1684,180,.96*w],[1650,290,.84*w],[1624,390,.9*w]],{}],
  [[[1290,392,.7*w],[1450,374,.68*w],[1630,366,.74*w]],{}],
  [[[1030,602,30],[1066,634,1.06*w],[1260,606,.8*w],[1540,566,.76*w],[1800,530,1.0*w],[1872,544,1.12*w],[1866,592,.5*w]],{}],
  [[[1478,596,60],[1494,620,.94*w],[1490,700,.86*w],[1462,782,.3*w]],{}],
  [[[1216,736,30],[1250,776,1.04*w],[1252,870,.86*w],[1276,956,.92*w],[1400,978,.84*w],[1580,960,.86*w],[1700,926,1.06*w],[1758,870,.16*w]],{}]]}),
 /* B 판본체: 나무판에 새긴 네모진 힘 */
 B:w=>({W:1960,H:1080,sq:1,S:[
  [[[110,190,w],[520,190,w]],{}],[[[480,145,w],[440,420,w*.96],[360,540,w*.8]],{}],[[[30,640,w],[640,640,w]],{}],[[[330,650,w],[330,1000,w]],{}],[[[790,40,w*1.08],[790,1040,w*1.08]],{}],
  [[[1220,130,w],[1720,130,w]],{}],[[[1260,110,w],[1260,410,w]],{}],[[[1680,110,w],[1680,410,w]],{}],[[[1220,400,w],[1720,400,w]],{}],[[[1040,610,w],[1900,610,w]],{}],[[[1470,620,w],[1470,790,w]],{}],[[[1230,760,w],[1230,985,w]],{}],[[[1190,985,w],[1760,985,w]],{}]]}),
 /* C 한 번에 휘두른 흘림: 마른 붓끝이 길게 빠짐 */
 C:w=>({W:2080,H:1160,S:[
  [[[70,300,24],[120,286,.9*w],[280,236,.62*w],[440,196,.86*w],[496,214,1.12*w],[470,300,.94*w],[400,430,.66*w],[268,560,.3*w],[170,640,.06*w]],{}],
  [[[-10,700,24],[40,706,.96*w],[230,650,.62*w],[480,580,.62*w],[650,540,.9*w],[700,560,.9*w],[660,606,.3*w]],{dry:[.5,1.2]}],
  [[[330,640,50],[352,672,.9*w],[330,800,.86*w],[262,940,.66*w],[120,1080,.08*w]],{}],
  [[[742,-10,24],[800,40,1.24*w],[808,210,1.0*w],[784,480,.92*w],[778,760,.98*w],[744,960,.84*w],[660,1140,.5*w]],{dry:[.62,.9]}],
  [[[1216,130,24],[1254,176,1.02*w],[1266,300,.76*w],[1300,410,.86*w]],{}],
  [[[1250,196,40],[1310,190,.72*w],[1490,140,.6*w],[1660,100,.9*w],[1712,112,1.16*w],[1700,180,.92*w],[1650,300,.78*w],[1600,404,.62*w]],{}],
  [[[1300,410,.6*w],[1440,392,.56*w],[1610,384,.62*w]],{}],
  [[[980,690,24],[1030,700,1.06*w],[1260,636,.7*w],[1560,566,.68*w],[1860,500,.96*w],[1990,500,.9*w],[2060,530,.5*w]],{dry:[.58,1]}],
  [[[1500,610,50],[1520,640,.96*w],[1506,730,.84*w],[1450,826,.14*w]],{}],
  [[[1200,812,24],[1236,850,1.0*w],[1236,940,.84*w],[1276,1034,.9*w],[1430,1062,.8*w],[1650,1034,.84*w],[1810,974,.94*w],[1910,866,.2*w]],{dry:[.74,1.4]}]]}),
 /* D 현판 해서: 굵고 낮은 무게, 끝마다 눌러 멈춤 */
 D:w=>({W:1960,H:1080,S:[
  [Hz(120,232,470,196,w),{}],[[[420,206,.9*w],[480,206,1.1*w],[470,300,.95*w],[420,420,.84*w],[340,520,.2*w]],{}],[Hz(40,640,640,590,w),{}],[[[300,610,.5*w],[336,640,.98*w],[334,760,.92*w],[300,880,.8*w],[216,990,.16*w]],{}],[Vt(760,60,760,1010,w*1.12,6,0),{}],
  [Vt(1236,150,1270,420,w,0,0),{}],[Hz(1250,170,1690,132,w),{}],[[[1650,140,.9*w],[1696,146,1.08*w],[1680,260,.9*w],[1644,410,.95*w]],{}],[Hz(1290,404,1640,388,.84*w),{}],[Hz(1050,626,1880,568,1.06*w),{}],[Vt(1480,600,1476,790,w,0,1),{}],[[[1210,750,.3*w],[1246,786,1.05*w],[1250,880,.9*w],[1262,970,.98*w],[1420,984,.86*w],[1620,976,.9*w],[1740,960,1.1*w],[1772,920,.5*w]],{}]]})};
/* 판에 새길 鬼門 : 오른쪽에서 왼쪽으로 읽음. 한 글자 1000x1000 */
window.HJ={
 m:w=>[Vt(118,88,112,930,w,-4,0),Hz(130,112,420,98,w*.82),[[392,98,.7*w],[430,110,.95*w],[424,240,.8*w],[420,372,.86*w]],Hz(140,232,410,224,w*.66),Hz(140,362,410,354,w*.72),
  Vt(590,92,592,374,w*.94,0,0),Hz(600,112,870,98,w*.82),[[842,98,.8*w],[892,112,1.08*w],[890,400,.94*w],[894,700,.98*w],[890,880,1.04*w],[848,936,.66*w],[772,880,.1*w]],Hz(610,232,860,224,w*.66),Hz(610,362,860,354,w*.72)],
 g:w=>[[[520,18,.2*w],[500,60,.86*w],[452,130,.6*w],[396,176,.1*w]],Vt(226,190,250,520,w*.92,0,0),Hz(240,206,760,186,w*.82),[[724,188,.7*w],[782,200,1.02*w],[768,340,.84*w],[742,510,.88*w]],Hz(256,352,740,342,w*.64),Vt(500,200,500,500,w*.74,0,0),Hz(256,502,740,494,w*.74),
  [[404,520,.6*w],[396,600,.9*w],[330,740,.84*w],[210,860,.6*w],[60,950,.06*w]],[[548,520,.5*w],[556,560,.9*w],[552,720,.84*w],[556,850,.94*w],[640,918,.96*w],[800,922,.94*w],[920,908,1.0*w],[950,850,.6*w],[944,742,.06*w]],
  [[742,566,.2*w],[744,596,.74*w],[700,690,.56*w],[640,784,.62*w],[668,806,.5*w],[740,790,.46*w],[822,772,.4*w]],[[786,690,.16*w],[820,730,.62*w],[852,800,.72*w],[856,826,.3*w]]]};
window.glyph=(d,pad=90)=>{const k=mkc(d.W+pad*2,d.H+pad*2),x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,k.width,k.height);x.translate(pad,pad);if(d.sq){for(const[P]of d.S)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];x.fillStyle='#fff';x.beginPath();x.moveTo(a[0]+n[0]*a[2]/2,a[1]+n[1]*a[2]/2);x.lineTo(b[0]+n[0]*b[2]/2,b[1]+n[1]*b[2]/2);x.lineTo(b[0]-n[0]*b[2]/2,b[1]-n[1]*b[2]/2);x.lineTo(a[0]-n[0]*a[2]/2,a[1]-n[1]*a[2]/2);x.fill()}}else d.S.forEach(([P,o],i)=>stroke(x,P,{seed:i*13+5,...o}));return k};
window.hanja=w=>{const k=mkc(2240,1120),x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2240,1120);x.translate(60,60);HJ.m(w).forEach(P=>stroke(x,P));x.translate(1100,0);HJ.g(w).forEach(P=>stroke(x,P));return k};1

/* 고친 붓: 뾰족한 잎 모양 붓끝, 무늬로 갈라지는 마른 자국 */
{const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return(h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b};window.n2=n2;
window.NIB={a:.72,l:1.22,t:.80};
const nib=(x,cx,cy,w)=>{const a=NIB.a,L=w*NIB.l/2,T=w*NIB.t/2,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[cx+u*c-v*s,cy+u*s+v*c];x.beginPath();x.moveTo(...p(-L,0));x.bezierCurveTo(...p(-L*.62,-T*.86),...p(-L*.28,-T),...p(L*.1,-T));x.bezierCurveTo(...p(L*.55,-T),...p(L*.84,-T*.5),...p(L,0));x.bezierCurveTo(...p(L*.7,T*.74),...p(L*.3,T),...p(-L*.06,T));x.bezierCurveTo(...p(-L*.45,T),...p(-L*.8,T*.55),...p(-L,0));x.fill()};
window.stroke=(x,P,o={})=>{const S=spl(P),d0=o.dry?o.dry[0]:2,sd=(o.seed||7)*3.7;x.fillStyle='#fff';x.strokeStyle='#fff';const jag=o.jag??.02;
 for(const q of S){if(q[4]>d0)break;nib(x,q[0],q[1],q[2]*(1+jag*(n2(q[3]*.045+sd,sd)-.5)*2))}
 if(d0<1){const N=150,Tn=S.map((q,i)=>{const a=S[Math.max(0,i-4)],b=S[Math.min(S.length-1,i+4)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});x.lineCap='round';
  for(let i=0;i<N;i++){const v=(i+.5)/N*2-1,c=n2(v*9+sd,3.3),fin=d0+(1-d0)*(.42+.62*c+.25*(h2(i,sd)-.5));for(let k=1;k<S.length;k++){const q=S[k],p=S[k-1];if(q[4]<d0-.1||q[4]>fin)continue;const u=(q[4]-d0)/(1-d0),g=n2(v*26+sd,q[3]*.006)*.6+n2(v*60+sd,q[3]*.016)*.4;if(u>0&&g<u*o.dry[1]*.62)continue;const f=.47*1.0;x.lineWidth=q[2]/N*1.9;x.beginPath();x.moveTo(p[0]+Tn[k-1][0]*v*p[2]*f,p[1]+Tn[k-1][1]*v*p[2]*f);x.lineTo(q[0]+Tn[k][0]*v*q[2]*f,q[1]+Tn[k][1]*v*q[2]*f);x.stroke()}}}}}
/* 먹 방울 */
window.spat=(x,L)=>{x.fillStyle='#fff';for(const[a,b,r,e]of L){x.beginPath();x.ellipse(a,b,r,r*(e||1),-.5,0,7);x.fill()}};1

/* ════ mat ════ */
/* 글자 재질: 거리 지도에서 높이·기울기를 얻어 놋쇠 테, 옻칠 몸, 자개 얼굴을 칠함 */
window.edt=(m,w,h)=>{const INF=1e12,f=new Float64Array(w*h);for(let i=0;i<f.length;i++)f[i]=m[i]>.5?INF:0;const d1=(n,get,set)=>{const v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);for(let i=0;i<n;i++)g[i]=get(i);let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{const p=v[k];s=((g[q]+q*q)-(g[p]+p*p))/(2*q-2*p)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];set(q,(q-p)*(q-p)+g[p])}};for(let x=0;x<w;x++)d1(h,i=>f[i*w+x],(i,v)=>f[i*w+x]=v);for(let y=0;y<h;y++)d1(w,i=>f[y*w+i],(i,v)=>f[y*w+i]=v);const o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=Math.sqrt(f[i]);return o};
window.maskOf=k=>{const d=k.getContext('2d',{willReadFrequently:true}).getImageData(0,0,k.width,k.height).data,o=new Float32Array(k.width*k.height);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o};
var ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},fbm=(x,y)=>n2(x,y)*.5+n2(x*2.1+7,y*2.1+3)*.28+n2(x*4.3+1,y*4.3+9)*.15+n2(x*9+4,y*9+2)*.07;
/* o: rim 테 두께, depth 몸 두께, kind pearl|gilt|ink|iron, fire 0~1, ph 자개 결 위상, blue 안빛 */
window.h3=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* 붓이 간 쪽을 따라 길게 켠 자개 쪽: 획의 결(테두리 기울기의 으뜸 축)을 재고, 그 결대로 누운 씨앗을 뿌림 */
window.slices=(M,D,w,h,rim,Lc,Wc)=>{const b=box(box(M,w,h,9),w,h,9),xx=new Float32Array(w*h),yy=new Float32Array(w*h),xy=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=b[i+1]-b[i-1],c=b[i+w]-b[i-w];xx[i]=a*a;yy[i]=c*c;xy[i]=a*c}const B=q=>box(box(q,w,h,34),w,h,34),X=B(xx),Y=B(yy),Z=B(xy);let s=99991;const rn=()=>(s=(s*16807)%2147483647)/2147483647;const S=[],G=100,gw=Math.ceil(w/G),gh=Math.ceil(h/G),N=Array.from({length:gw*gh},()=>[]);
 const near=(x,y,f,R=2)=>{const gx=x/G|0,gy=y/G|0;for(let j=Math.max(0,gy-R);j<=Math.min(gh-1,gy+R);j++)for(let i=Math.max(0,gx-R);i<=Math.min(gw-1,gx+R);i++)for(const q of N[j*gw+i])f(q)};
 for(let n=0;n<60000;n++){const x=rn()*w,y=rn()*h,i=(y|0)*w+(x|0);if(D[i]<rim*1.5)continue;const th=.5*Math.atan2(2*Z[i],X[i]-Y[i])+Math.PI/2+(rn()-.5)*.34,l=Lc*(.62+.8*rn()),v=Wc*(.72+.6*rn()),q={x,y,c:Math.cos(th),s:Math.sin(th),l,v,r:[rn(),rn(),rn()],n:S.length};let ok=1;near(x,y,p=>{if(!ok)return;const a=x-p.x,c=y-p.y,d=((a*p.c+c*p.s)/p.l)**2+((c*p.c-a*p.s)/p.v)**2,e=((a*q.c+c*q.s)/q.l)**2+((c*q.c-a*q.s)/q.v)**2;if(Math.min(d,e)<.80)ok=0},3);if(ok){S.push(q);N[(y/G|0)*gw+(x/G|0)].push(q)}}
 return(x,y)=>{let a=1e9,b2=1e9,A=null;near(x,y,p=>{const u=x-p.x,c=y-p.y,d=Math.sqrt(((u*p.c+c*p.s)/p.l)**2+((c*p.c-u*p.s)/p.v)**2)*.5;if(d<a){b2=a;a=d;A=p}else if(d<b2)b2=d},3);return A?[A,(b2-a)*Wc]:null}};
window.mat=(k,o)=>{const w=k.width,h=k.height,M=maskOf(k),D=edt(M,w,h),SL=o.slice?slices(M,D,w,h,o.rim,o.slice[0],o.slice[1]):null,K=mkc(w,h),x=K.getContext('2d'),I=x.createImageData(w,h),H=new Float32Array(w*h),rim=o.rim,dp=o.depth;
 for(let i=0;i<H.length;i++){const d=D[i];if(!d){continue}const r=d<rim*2?Math.sqrt(Math.max(0,1-(d/rim-1)**2)):0;const face=ss(rim*1.7,rim*3.2,d);H[i]=(o.kind==='gilt'||o.kind==='ink'?rim*2.6*(1-Math.exp(-d/(rim*2.2))):rim*.95*r*(1-face)+face*(rim*.35+rim*1.5*(1-Math.exp(-(d-rim*1.7)/(rim*5)))))}
 const rr=Math.round(rim*4),sm=(a,sx,sy,n,m)=>{const q=new Float32Array(a.length);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let v=0;for(let k=-rr;k<=rr;k+=2){const z=i+k;if(z<0||z>=n)continue;const e=a[j*sy+z*sx];if(e>v)v=e}q[j*sy+i*sx]=v}return q},Dm=sm(sm(D,1,w,w,h),w,1,h,w);
 const B=box(box(H,w,h,1),w,h,1),L=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]},moon=L(...(o.moon||[-.55,-.75,.62])),fir=L(.1,.95,.42);
 /* 몸통: 아래로 두께 */const body=new Float32Array(w*h);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(M[i]>.02){body[i]=1;continue}for(let s=1;s<=dp;s++){const yy=y-s,xx=X-Math.round(s*.28);if(yy<0||xx<0)break;if(M[yy*w+xx]>.5){body[i]=1-s/dp*.999;break}}}
 for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X,q=i*4,d=D[i],m=M[i];let c=[0,0,0],a=0,bl=0;const big=ss(rim*3.2,rim*4.6,Dm[i]);
  if(body[i]>0&&m<1){/* 옻칠 옆면 */const t=1-body[i],e=fbm(X*.03,y*.01);const g=.05+.10*Math.pow(1-Math.abs(t-.22)*2.2>0?1-Math.abs(t-.22)*2.2:0,3)*(.5+e);const t3=t*t*t;c=[.008+g*.35+o.fire*t3*.30*(.3+1.1*e),.010+g*.48+o.fire*t3*.10*(.3+1.1*e),.015+g*.70+o.fire*t3*.02];a=1}
  if(m>0){const nx=-(B[i+1]-B[i-1])*.5*1.15,ny=-(B[i+w]-B[i-w])*.5*1.15,nl=1/Math.hypot(nx,ny,1),N=[nx*nl,ny*nl,nl],dot=l=>Math.max(0,N[0]*l[0]+N[1]*l[1]+N[2]*l[2]),R=[2*N[2]*N[0],2*N[2]*N[1],2*N[2]*N[2]-1],sp=(l,p)=>Math.pow(Math.max(0,R[0]*l[0]+R[1]*l[1]+R[2]*l[2]),p);
   const wear=fbm(X*.012+5,y*.012),gr=n2(X*.35,y*.35),inr=ss(rim*1.75,rim*2.15,d)*big;let f;
   /* 놋쇠 */const br=(.16+.9*Math.pow(dot(moon),1.5)+.25*wear),pat=ss(.5,.72,wear)*.75;let bz=[.50*br,.36*br,.165*br];bz=bz.map((v,j)=>v*(1-pat)+[.10,.115,.10][j]*br*pat);const s1=sp(moon,26)*1.5*(1-pat*.6),s2=sp(fir,9)*o.fire;const brass=[bz[0]+s1*1.15+s2*1.05,bz[1]+s1*1.0+s2*.52,bz[2]+s1*.72+s2*.13].map(v=>v*(.9+.2*gr));
   if(o.kind==='pearl'){const u=X*.0052,v=y*.0052,wx=fbm(u*1.3+3,v*1.3)*2.4,wy=fbm(u*1.3,v*1.3+8)*2.4,sw=fbm(u+wx,v*1.6+wy),fi=n2(X*.02+wx*9,y*.11+wy*9),ph=(sw*3.1+fi*.22+N[0]*1.5-N[1]*1.2+o.ph)*6.283,pr=.66+.34*Math.pow(.5+.5*Math.cos(ph*.5+1),1.3)+(fi-.5)*.16;
     const ir=j=>.5+.5*Math.cos(ph+[0,2.0,3.9][j]),base=[.70,.76,.78];f=[0,1,2].map(j=>base[j]*pr*(.74+.36*ir(j)));const lit=.52+.62*dot(moon)+sp(moon,26)*.55;f=f.map((v,j)=>v*lit*[.95,1.0,1.06][j]);/* 아래에서 오는 불빛 */const fl=o.fire*(ss(h*.15,h*.95,y)*.55+.15)*(.5+dot(fir));f=[f[0]*(1+fl*.55)+fl*.10,f[1]*(1+fl*.05)+fl*.03,f[2]*(1-fl*.35)];const g=.90+.2*(gr-.5);f=f.map(v=>v*g)}
   else if(o.kind==='najeon'){/* 옻칠 바탕에 잘게 끊어 붙인 자개. 위는 촘촘하고 아래로 갈수록 드문드문 */
     const yr=(y-90)/(h-180),z=.62+.38*ss(rim*2,rim*7,d),fac=ss(-.15,.9,N[2]);const e1=Math.pow(Math.max(0,1-Math.abs(R[1]+.62)*2.6),2)*(.5+.7*fbm(X*.004,y*.02)),e2=Math.pow(Math.max(0,1-Math.abs(R[1]-.55)*2.0),2);
     f=[.012+.010*wear+e1*.34+e2*o.fire*.95,.013+.006*wear+e1*.42+e2*o.fire*.34,.017+e1*.56+e2*o.fire*.06];
     if(SL){const Q=inr>.01&&SL(X,y);bl=.5*inr*m;if(Q){const[p,e]=Q,lose=p.r[0]<(o.miss??.05)+.05*ss(.72,1,yr),jt=ss(.3,1.9,e+(n2(X*.09,y*.09)-.5)*1.0)*ss(rim*3.0,rim*3.7,d);bl=inr*m*(lose?.6:1-jt);if(!lose){
      /* 자개 결: 글자 전체를 흐르는 빛깔 위에 쪽마다 조금씩 다른 각도 */const a=(X-p.x)*p.c+(y-p.y)*p.s,c=(y-p.y)*p.c-(X-p.x)*p.s,wv=fbm(X*.006+p.n*.7,y*.006),gl0=n2(a*.012+p.n*3.1+wv*3,c*.16+wv*7),fl=fbm(X*.0017+3,y*.0021+1),ph=(fl*2.3+p.r[1]*.26+gl0*.20+wv*.5+X*.00035-y*.0003+o.ph)*6.283,tx=(p.r[1]-.5)*.5+(wv-.5)*.5+N[0],ty=(p.r[2]-.5)*.5+(gl0-.5)*.18+N[1],tz=Math.sqrt(Math.max(.05,1-tx*tx-ty*ty)),dm=Math.max(0,tx*moon[0]+ty*moon[1]+tz*moon[2]),gl=Math.pow(Math.max(0,2*tz*tx*moon[0]+2*tz*ty*moon[1]+(2*tz*tz-1)*moon[2]),12),df=Math.max(0,tx*fir[0]+ty*fir[1]+tz*fir[2]);
      const ir=[.70+.27*Math.cos(ph),.80+.17*Math.cos(ph+2.2),.84+.20*Math.cos(ph+4.1)],li=.42+.86*dm*dm+2.0*gl+(gl0-.5)*.24,ff=o.fire*(.07+.42*ss(.25,1,yr))*Math.pow(df,2.2),P=[ir[0]*li*.95+ff*1.2,ir[1]*li+ff*.48,ir[2]*li*1.08+ff*.14],bev=1-.35*ss(9,3,e);f=f.map((v,j)=>v*(1-jt*.97)+P[j]*bev*jt*z)}}}
     else{const C=o.chip||30,gx=X/(C*1.25),gy=y/C,ix=Math.floor(gx),iy=Math.floor(gy);let d1=9,d2=9,bx=0,by=0;for(let b=-1;b<=1;b++)for(let aa=-1;aa<=1;aa++){const cx=ix+aa,cy=iy+b,px_=cx+.1+.8*h3(cx,cy),py_=cy+.1+.8*h3(cx+41,cy+17),dd=(px_-gx)**2+(py_-gy)**2;if(dd<d1){d2=d1;d1=dd;bx=cx;by=cy}else if(dd<d2)d2=dd}
     const edg=Math.sqrt(d2)-Math.sqrt(d1),r1=h3(bx+3,by+7),r2=h3(bx+13,by+5),r3=h3(bx+29,by+31),den=(o.den??1.08)-(o.fall??.62)*yr+.75*(fbm(bx*.16+2,by*.13)-.5)*2*.5;
     bl=inr*(r1<den?1-ss(.03,.16,edg):.55)*m;if(r1<den){const cov=ss(.05,.11,edg)*ss(rim*2.15,rim*2.5,d),fi=n2(X*(.03+.04*r2)+by*3,y*(.10+.1*r3)+bx),ph=(r2*.55+r3*.15+fi*.16+X*.0006-y*.0004+o.ph)*6.283,tx=(r2-.5)*.75+N[0],ty=(r3-.5)*.75+N[1],tz=Math.sqrt(Math.max(.05,1-tx*tx-ty*ty)),dm=Math.max(0,tx*moon[0]+ty*moon[1]+tz*moon[2]),gl=Math.pow(Math.max(0,2*tz*tx*moon[0]+2*tz*ty*moon[1]+(2*tz*tz-1)*moon[2]),9),df=Math.max(0,tx*fir[0]+ty*fir[1]+tz*fir[2]);
      const ir=[.72+.20*Math.cos(ph),.82+.12*Math.cos(ph+2.3),.86+.15*Math.cos(ph+4.2)],li=.30+.95*dm*dm+1.5*gl+(fi-.5)*.14,ff=o.fire*(.10+.5*ss(.2,1,yr))*Math.pow(df,2.2);const p=[ir[0]*li*.92+ff*1.25,ir[1]*li+ff*.52,ir[2]*li*1.10+ff*.16];f=f.map((v,j)=>v*(1-cov*.97)+p[j]*cov*z)}}}
   else if(o.kind==='gilt'){const lose=o.clean?.28*ss(.5,.7,wear):ss(.56,.66,fbm(X*.02+9,y*.02+2)+.10*ss(rim*3,0,d)),b=.30+1.0*dot(moon)+sp(moon,10)*.9;f=[.78*b,.55*b,.22*b].map((v,j)=>v*(1-lose)+[.055,.035,.028][j]*(1+2*b)*lose);f[0]+=o.fire*dot(fir)*.45;f[1]+=o.fire*dot(fir)*.18}
   else if(o.kind==='ink'){const e=sp(moon,22)*.9+sp(L(.2,-.95,.5),60)*.8,g=Math.exp(-d/(rim*1.25));f=[.022+e*.55+g*.10,.026+e*.66+g*.50,.036+e*.8+g*.95]}
   else{/* 쇠에 은실 */const b=.16+.5*dot(moon)+gr*.06,ln=Math.exp(-(((d-rim*3.6)/(rim*.55))**2))+Math.exp(-(((d-rim*6)/(rim*.3))**2));f=[b*.72+sp(moon,14)*.3,b*.78+sp(moon,14)*.33,b*.86+sp(moon,14)*.36].map((v,j)=>v*(1-Math.min(1,ln))+Math.min(1,ln)*[.86,.9,.92][j]*(.35+.9*dot(moon)))}
   const useRim=o.kind==='pearl'||o.kind==='najeon'||o.kind==='iron'||o.kind==='ink'&&o.br;let F=f;if(useRim){F=f.map((v,j)=>v*inr+brass[j]*(1-inr));const gap=big*Math.exp(-(((d-rim*2.02)/(rim*.34))**2));F=F.map((v,j)=>v*(1-gap*.86)+gap*(o.blue||0)*[.05,.5,1.2][j])}
   c=c.map((v,j)=>v*(1-m)+F[j]*m);a=Math.max(a,m)}
  if(o.only){const g=Math.min(1,bl*.9+big*m*.85*Math.exp(-(((d-rim*2.02)/(rim*.5))**2)));I.data[q]=60;I.data[q+1]=165;I.data[q+2]=255;I.data[q+3]=255*g;continue}
  for(let j=0;j<3;j++)I.data[q+j]=255*Math.pow(Math.min(1,Math.max(0,1-Math.exp(-c[j]*1.45))),1/(o.gm||1.3));I.data[q+3]=255*a}
 x.putImageData(I,0,0);K.D=D;return K};1

/* ════ logo ════ */
/* 작은 제목 저승이 열린 밤 */
window.SB=(()=>{const s=(x1,y1,x2,y2)=>[x1,y1,x2,y2],O=(cx,cy,rx,ry)=>w=>{const o=[];for(let i=0;i<=14;i++){const a=-1.9-i/14*6.5;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w*(.62+.36*Math.pow(Math.abs(Math.cos(a)),1.4))])}return o},h=(a,b,c,d,k=1)=>w=>Hz(a,b,c,d,w*k),v=(a,b,c,d,t=0,k=1)=>w=>Vt(a,b,c,d,w*k,0,t),dl=(a,b,c,d)=>w=>[[a,b,.7*w],[a*.72+c*.28,b*.6+d*.4,.86*w],[a*.35+c*.65,b*.25+d*.75,.6*w],[c,d,.08*w]],dr=(a,b,c,d)=>w=>[[a,b,.3*w],[(a+c)/2,(b+d)/2,.74*w],[c,d,1.05*w],[c+.1*w,d+.15*w,.5*w]];
return{'저':[h(150,235,520,205),dl(360,240,90,590),dr(330,400,540,560),h(560,410,790,400,.8),v(800,70,800,960,1,1.05)],'승':[dl(510,50,200,350),dr(480,180,770,330),h(80,500,920,470),O(500,770,190,165)],'이':[O(300,490,195,270),v(780,60,780,970,1,1.05)],
'열':[O(290,280,185,195),h(510,205,780,200,.75),h(500,350,780,345,.75),v(800,40,800,530),h(250,620,800,605,.8),v(790,600,785,740,0,.8),h(270,755,790,742,.7),v(262,755,262,890,0,.8),h(262,905,850,890,.85)],
'린':[h(130,150,520,138,.85),v(512,140,505,290,0,.8),h(140,310,505,300,.7),v(140,310,140,470,0,.85),h(140,485,590,450,.85),v(790,40,790,660),v(300,680,305,880,0,.95),h(305,900,860,885,.9)],
'밤':[v(170,110,182,470),v(500,95,496,470),h(180,290,500,284,.65),h(184,455,498,450,.7),v(760,40,760,570),h(765,300,960,292,.8),v(262,670,272,920,0,.9),h(262,672,800,655,.8),v(800,655,780,920,0,.95),h(272,905,780,900,.75)]}})();
window.subg=w=>{const T='저승이 열린 밤',A=1060,k=mkc(7600,1160),x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,k.width,k.height);let X=80;for(const c of T){if(c===' '){X+=420;continue}x.save();x.translate(X,80);SB[c].forEach((f,i)=>stroke(x,f(w),{seed:i*7+X,jag:.015}));x.restore();X+=A}k.X=X;return k};
/* 두 줄을 한 그림으로. 크게 그린 뒤 줄임. 층: 겉(a) 안빛(b) 번쩍임(s) */
window.sub2=()=>{const g=subg(128),s=.2,k=mkc(g.X*s|0,Math.round(1160*s)),x=k.getContext('2d');x.imageSmoothingQuality='high';const h=mkc(g.X/2|0,580),y=h.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(g,0,0,g.width/2,580);x.drawImage(h,0,0,h.width*.4,232);return k};
window.logo=(design,w,opt,sopt)=>{const L=mat(glyph(LT[design](w)),opt),m=mat(sub2(),{kind:'gilt',rim:4,depth:7,fire:.5,clean:1,...sopt});const W=2320,H=1700,k=mkc(W,H),x=k.getContext('2d'),lx=(W-L.width)/2+10,ly=10;const draw=(im,a,b)=>{x.save();x.shadowColor='#000a';x.shadowBlur=34;x.shadowOffsetY=14;x.drawImage(im,a,b);x.restore()};draw(L,lx,ly);const sx=(W-m.width)/2+10,sy=ly+L.height-22;draw(m,sx,sy);
 /* 놋쇠 가는 줄 */for(const d of[-1,1]){const x0=d<0?sx-10:sx+m.width+6,len=300,g=x.createLinearGradient(x0,0,x0+d*len,0);g.addColorStop(0,'#c9a25a');g.addColorStop(.5,'#8d6a34');g.addColorStop(1,'#6a4c2200');x.fillStyle=g;x.beginPath();x.moveTo(x0,sy+118-4);x.lineTo(x0+d*len,sy+118);x.lineTo(x0,sy+118+4);x.fill()}
 k.at={lx,ly,L};return k};1
/* ════ palace1: 도성 판 맞추기 ════ */
(async()=>{const t=performance.now();window.I={};for(const k of['gn','gd','gs'])I[k]=await load('art/'+k+'.png');for(const k of['fn','fs','fd','ln','ls','ld'])I[k]=await load('art/q'+k+'.png');
R.gd=reg(I.gn,I.gd,1536,1152,1536,1152,[1,1,0,0]);R.gs=reg(I.gn,I.gs,1536,1152,1536,1152,[1,1,0,0]);
for(const q of'sd'){R['l'+q]=reg(I.ln,I['l'+q],1536,864,1536,864,[1,1,0,0]);R['f'+q]=reg(I.fn,I['f'+q],1152,1536,1152,1536,[1,1,0,0])}
R.gl=reg(I.ln,I.gn,1536,864,768,613,AL,24);const a=1.81/.816,b=1.55/.816;R.gf=reg(I.fn,I.gn,1152,1536,693,606,[a*1152/1536,b*1536/1152,(768-578*a)/1536,(1075-1018*b)/1152],26);
smo(R.gl,380,410);smo(R.gf,719,760);const o={};for(const k in R)o[k]=stat(R[k]);o.t=performance.now()-t;return JSON.stringify(o)})()
/* ════ palace2: 겹치고 하늘 가림·하늘·마당 내보내기 ════ */
/* 먼저 PL.f=await compose('f'); PL.l=await compose('l'); makeAll(); */
(async()=>{const o={},sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};for(const q of'fl'){const A=PL[q],F=q==='f',W=A.n.width,H=A.n.height,hh=F?760:640,m=skyOf(A.d,F);for(const[r,l]of[[2,.8],[8,.94]]){const b=box(m,W,H,r);for(let i=0;i<m.length;i++)if(b[i]>l)m[i]=1}
/* 하늘선: 옅은 구름에 난 구멍을 메우고, 먼 기와는 안개째 사진 것을 씀 */const y0=F?628:412,y1=F?690:452,ms=m.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(F&&(y<628&&(x<290||x>1150)||y<690&&x<112||y<650&&x<290))m[i]=1;if(!F&&x>600&&x<626&&y>390&&y<428)m[i]=0;ms[i]=y>(F?600:395)?0:m[i];m[i]*=1-sm(y0,y1,y)}
OUT['ttl_'+q+'m']=maskK(m,W,H);const T=mkc(W/2,hh/2*3),x=T.getContext('2d');'nsd'.split('').forEach((z,i)=>x.drawImage(skyTex(A[z],ms,hh),0,i*hh/2));OUT['ttl_'+q+'k']=T;
for(const z of'nsd')o['ttl_'+q+z+'.webp']=await enc(A[z],z==='d'?.8:.86);o['ttl_'+q+'m.webp']=await enc(OUT['ttl_'+q+'m'],.95);o['ttl_'+q+'k.webp']=await enc(T,.86)}
/* 문 안 궁 마당: 밤·노을·낮을 나란히 */const Y=mkc(1536,683),y=Y.getContext('2d');y.imageSmoothingQuality='high';let i=0;for(const z of'nsd')y.drawImage(await load('art/y'+z+'.png'),512*i++,0,512,683);o['ttl_y.webp']=await enc(Y,.86);
document.body.innerHTML='';const b=mkc(1440,1000),x=b.getContext('2d');x.drawImage(OUT.ttl_fm,0,0,570,760);x.drawImage(OUT.ttl_lm,580,0,860,484);x.drawImage(OUT.ttl_lk,580,490,500,500);x.drawImage(OUT.ttl_fk,1090,490,350,420);document.body.append(b);return o})()
/* ════ letters: 제목 글자 ════ */
(async()=>{const i=await load('out/cut2.webp'),W=1120,H=Math.round(W*i.height/i.width),k=mkc(W,H),x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,W,H);/* 「귀」가 「키」로 읽히지 않게 ㄱ 과 ㅜ 사이를 벌림 */{const q=(a,b)=>[200+a/5.6,140+b/5.6],L=[[240,566],[420,556],[600,548],[760,528],[905,500],[925,392],[760,425],[600,438],[470,432],[350,452],[240,500]];x.save();x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,196,0,222);g.addColorStop(0,'#a0200000');g.addColorStop(1,'#d8401a90');x.fillStyle=g;x.fillRect(255,196,115,26);x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();L.forEach(([a,b],n)=>x[n?'lineTo':'moveTo'](...q(a,b)));x.fill();x.globalCompositeOperation='source-atop';x.strokeStyle='#b9c6dcb0';x.lineWidth=2.2;x.beginPath();L.slice(0,5).forEach(([a,b],n)=>x[n?'lineTo':'moveTo'](...q(a,b+5)));x.stroke();x.restore()}const e=mkc(W/2,H/2|0),y=e.getContext('2d');y.drawImage(k,0,0,W/2,H/2|0);const d=y.getImageData(0,0,W/2,H/2|0),p=d.data;for(let j=0;j<p.length;j+=4){const h=Math.max(0,p[j]-Math.max(p[j+1],p[j+2])*1.05-26)/110,a=Math.min(1,h)*p[j+3]/255;p[j]=255;p[j+1]=Math.min(255,46+p[j+1]*1.15);p[j+2]=24;p[j+3]=a*255}y.putImageData(d,0,0);const g=mkc(W/2,H/2|0),z=g.getContext('2d');z.filter='blur(7px)';z.globalAlpha=.9;z.drawImage(e,0,0);z.filter='none';z.globalAlpha=1;z.globalCompositeOperation='lighter';z.drawImage(e,0,0);
document.body.innerHTML='';document.body.append(k,g);return{'logo.webp':await enc(k,.9),'ttl_ge.webp':await enc(g,.85),size:W+'x'+H}})()
/* ════ subtitle: letters 다음에 부제를 밝힘 ════ */
/* 부제: 글자 면을 달아오른 쇠로 밝히고 둘레에 짙은 테를 둘러 어느 하늘에서도 읽히게 */
(async()=>{const i=new Image();i.src='ui/logo.webp?x='+Math.random();await i.decode();const w=i.width,h=i.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(i,0,0);const Y=h*.775|0,d=x.getImageData(0,Y,w,h-Y),a=d.data;
const s=document.createElement('canvas');s.width=w;s.height=h-Y;
for(let y=0;y<h-Y;y++){const k=Math.min(1,y/(h*.035)),f=y/(h-Y);for(let X=0;X<w;X++){const q=(y*w+X)*4,l=(a[q]*.3+a[q+1]*.59+a[q+2]*.11)/255,v=Math.pow(l,.62),e=[255*Math.min(1,v*1.25+.16),255*Math.min(1,v*(1.02-.34*f)+.07),255*Math.min(1,v*(.80-.50*f)+.03)];for(let n=0;n<3;n++)a[q+n]+=(e[n]*.82+a[q+n]*.18-a[q+n])*k}}
s.getContext('2d').putImageData(d,0,0);x.clearRect(0,Y,w,h-Y);x.save();x.shadowColor='#060507';x.shadowBlur=5;for(let n=0;n<3;n++)x.drawImage(s,0,Y);x.restore();x.drawImage(s,0,Y);return{'logo.webp':c.toDataURL('image/webp',.93)}})()
