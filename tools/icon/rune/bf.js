/* Runes, second solid version: half as thick as wide, strong perspective, bevel, lit sides. Treatments 1 heavy block, 2 polished bevel, 3 raised metal letter. small=1 is its own picture for 28~40 px */
(()=>{
const EM={27:[1,.36,.08],28:[.20,.58,1],29:[.45,.86,.14],30:[.30,.36,1],31:[1,.58,.10],32:[.06,.86,.66]};
const hx=s=>[1,3,5].map(j=>Math.pow(parseInt(s.substr(j,2),16)/255,2.2));
const FS=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D uG,uS;uniform vec2 uR,uA;uniform float uN,uSm,uF,uD,uX;uniform int uK,uV,uC;uniform vec3 uT,uE;uniform vec4 uH[14];out vec4 O;
float Bz,CH,RC,GS,DP,SL;
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.28+n3(p*4.3+3.)*.17;}
float gly(vec2 p){vec2 q=p/GS;return max(abs(q.x),abs(q.y))>.499?-.1:texture(uG,vec2(q.x+.5,.5-q.y)).r*GS;}
float K4(float a,float b,float c,float d){return uK==1?a:uK==2?b:uK==3?c:d;}
float rr2(vec2 p,float b,float r){vec2 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,a.y),0.)-r;}
float floorZ(vec2 p){return uV==3?Bz-DP*.50*smoothstep(.0,-.018,rr2(p,.5-CH*.8-.030,.05)):Bz;}
float map(vec3 p){
 float e=rr2(p.xy,.5,RC),z=abs(p.z)-Bz,d=min(max(e,z)+CH,0.)+length(max(vec2(e,z)+CH,0.))-CH;
 if(d>.09)return d-.045;
 vec3 s=p+uN*3.17;float ro=uV==2?K4(.35,.25,.10,.14):uV==3?K4(.55,.45,.25,.3):K4(1.25,1.,.55,.6);ro*=uV==1?.55:.55;ro*=mix(1.,.7,uSm);
 float lo=fb(s*5.),hi=fb(s*21.),ed=smoothstep(-.11,-.01,max(e,z)+min(0.,min(e,z)+.06));
 d+=ro*(ed*min(.030,max(0.,lo-.44)*.16)+ed*(hi-.5)*.022+(hi-.5)*.0065+(n3(s*64.)-.5)*.0018);
 float side=smoothstep(-.03,.0,e-z);vec2 f=abs(p.x)>abs(p.y)?vec2(p.y,p.z):vec2(p.x,p.z);float t=f.x+f.y*.5+(lo-.5)*.12;d+=ro*side*((smoothstep(0.,1.,abs(fract(t*7.5+lo)-.5)*2.)-.5)*.010+(lo-.5)*.030);
 if(uV!=2)for(int i=0;i<uC;i++)d=max(d,uH[i].w-length(p-uH[i].xyz)+(hi-.5)*.014);
 if(p.z>0.){float g=gly(p.xy);
  if(uV==3){float F=floorZ(p.xy);d=max(d,(p.z-F)*.7);float top=F+DP*sqrt(clamp(g/.030,0.,1.))*step(0.,g)+min(g,0.)*3.;d=min(d,max((p.z-top)*.30,F-.03-p.z));}
  else d=max(d,(min(g*SL,DP)-(Bz-p.z))/sqrt(1.+SL*SL));}
 return d*.8;}
vec3 nor(vec3 p){float e=mix(.0017,.0035,uSm);vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*map(p+k*e);}return normalize(n);}
float shd(vec3 p,vec3 l,float k){float r=1.,t=.022;for(int i=0;i<44;i++){float d=map(p+l*t);r=min(r,k*(d+.0035)/t);if(d<.0002||t>1.4)break;t+=clamp(d,.006,.07);}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float a=0.,s=1.;for(int i=1;i<7;i++){float h=.010*float(i)*float(i)*.6+.004;a+=(h-map(p+n*h)/.8)*s;s*=.72;}return clamp(1.-a*2.3,0.,1.);}
vec3 tri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture(uS,p.xy*.9+.5).rgb*w.z+texture(uS,p.zy*.9+.81).rgb*w.x+texture(uS,p.xz*.9+.67).rgb*w.y;}
vec3 env(vec3 r,float ro){/* window upper left, strip across the top, cool right, warm floor */
 float w=.06+ro*.5,a=smoothstep(.80-w,.80+w*.5,dot(r,normalize(vec3(-.62,.66,.42)))),b=smoothstep(.10+w,.0,abs(r.y-.50+.3*r.x))*smoothstep(-.1,.4,r.z),c=smoothstep(.70-w,.95,dot(r,normalize(vec3(.90,-.05,.40)))),f=smoothstep(.1,-.9,r.y);
 return vec3(1.,.95,.86)*(a*2.6+b*.9)+vec3(.46,.66,1.)*c*1.3+vec3(1.,.62,.32)*f*.62+vec3(.055,.058,.066)*(1.+r.y*.6);}
float vein(vec3 p){float r=0.;vec3 w=vec3(fb(p*2.3+uN),fb(p*2.3+uN+11.),0.)-.5;float j=(fb(p*9.+uN*2.)-.5)*.075;
 for(int k=0;k<3;k++){float f=float(k),a=uN*2.3+f*(1.25+.5*h3(vec3(uN,f,3.)));vec3 d=normalize(vec3(cos(a),sin(a),.55*sin(a*3.1)));float q=dot(p,d)-(h3(vec3(f,uN,9.))-.5)*.75+dot(w.xy,vec2(.30,.26))*(k<2?1.:1.6)+j;
  float wd=(k<2?.0062:.0035)*(.25+1.5*n3(p*7.+f*5.+uN));r=max(r,smoothstep(wd,wd*.25,abs(q))*(k<2?1.:.55)+.06*exp(-abs(q)*60.));}return min(r,1.);}
void main(){
 bool sm=uSm>.5;Bz=uV==1?.255:uV==2?.235:.215;if(sm)Bz+=.045;CH=uV==1?.040:uV==2?.085:.055;CH=uD<1.5?.055:uD<2.5?.085:.120;if(sm)CH*=1.15;RC=.115;GS=uV==1?.90:.82;DP=uD<1.5?.034:uD<2.5?.060:.095;SL=uD<1.5?1.5:uD<2.5?2.:2.6;if(sm)DP*=1.15;
 vec2 s=(gl_FragCoord.xy/uR-.5);float cy=cos(uA.x),sy=sin(uA.x),cp=cos(uA.y),sp_=sin(uA.y);
 vec3 c=vec3(sy*cp,-sp_,cy*cp),rt=normalize(cross(vec3(0,1,0),c)),up=cross(c,rt);const float D=2.35;
 
 float ob=uD<1.5?.06:uD<2.5?.08:.10;vec3 rd=normalize(vec3(0.,ob,-1.)),ro=vec3(s*1.13,Bz)-rd*2.;
 mat3 V=mat3(rt,up,c);vec3 L=V*normalize(vec3(-.58,.64,.60)),Rm=V*normalize(vec3(.92,.05,.38)),Bo=V*normalize(vec3(.05,-.95,.42));
 float t=1.2,d=1.;bool hit=false;for(int i=0;i<200;i++){d=map(ro+rd*t);if(d<.0005){hit=true;break;}t+=d;if(t>3.6)break;}
 if(!hit){O=vec4(0);return;}
 vec3 p=ro+rd*t,n=nor(p),v=-rd;float g=gly(p.xy),e=rr2(p.xy,.5,RC);
 bool top=p.z>Bz-DP-.02&&n.z>-.2&&e<-.02;
 float F=floorZ(p.xy);
 float cut=(uV!=3&&top&&g>.0008)?smoothstep(.0,.005,g):0.,ris=(uV==3&&top&&g>-.004)?smoothstep(F+.004,F+.010,p.z):0.;
 float sh=shd(p+n*.007,L,8.),ao=occ(p+n*.001,n);
 vec3 st=pow(tri(p,n),vec3(2.2));float gr=fb(p*34.+uN);st=st/max(.02,dot(st,vec3(.333)))*mix(dot(st,vec3(.333)),K4(.34,.10,.03,.03),sm?.7:.35);
 float sd=1.-smoothstep(.35,.8,abs(n.z));
 /* stone */
 vec3 al;if(uK==1)al=st*.40*(.60+.76*gr)*vec3(1.08,1.,.88);else if(uK==2)al=mix(st,vec3(.085,.078,.072),.60)*.40*(.9+.2*gr)*(.72+.56*gr);
 else if(uK==3)al=vec3(.017,.015,.014)*(.6+.8*gr)+st*.045;else al=vec3(.015,.014,.014)*(.6+.8*gr)+st*.04;
 float gls=uV==2?K4(.45,.75,1.,.97):K4(.05,.16,.62,.55);/* rough, satin, polished */
 /* bevel and knocked edges are worn paler */
 float z=abs(p.z)-Bz,bev=smoothstep(-CH*1.05,-CH*.75,e)*smoothstep(-CH*1.05,-CH*.75,z);if(cut>0.||ris>0.)bev=0.;
 bev*=smoothstep(.15,.75,dot(n,L));al*=1.+bev*K4(.55,1.1,2.6,2.2);
 float vn=0.;if(uK==4){vn=vein(p);al=mix(al,uT*.22,vn*.3);}
 float mt=0.;vec3 mc=vec3(0),em=vec3(0);float dn=clamp((Bz-p.z)/DP,0.,1.),bot=smoothstep(.80,.97,dn);
 if(cut>0.){
  if(uK==1)al*=mix(1.,.42,cut*(.4+.6*dn));
  if(uK==2){al=mix(al,mix(uT,vec3(.9,.72,.42),.45)*.85,cut*smoothstep(.1,.4,fb(p*15.+uN)+.1));}
  if(uK==3){mt=smoothstep(.10,.22,dn);mc=mix(vec3(.80,.79,.76),uT,.3);}
  if(uK==4){al=mix(al,uE*.25,.6);em=uE*(.16+mix(1.9,2.6,uSm)*pow(dn,1.3))+mix(uE,vec3(1),.72)*pow(dn,3.)*mix(2.6,4.2,uSm);em*=cut;}
 }
 if(ris>0.){mt=ris;mc=uK==1?vec3(.24,.235,.23):uK==2?mix(mix(vec3(.27,.165,.066),vec3(.13,.150,.085),smoothstep(.45,.75,fb(p*11.+uN))*.55),vec3(.60,.385,.14),uF):uK==3?mix(vec3(.36,.375,.39),mix(vec3(.70,.71,.72),uT,.15),uF):mix(vec3(.55),uE,.72)*.72;if(uK==4)em=(uE*mix(.30,.46,uSm)+mix(uE,vec3(1),.6)*pow(max(n.z,0.),2.)*mix(.16,.34,uSm))*ris;}
 if(uK==4&&cut+ris<.5){float o=p.z>Bz-.1?max(0.,-g):.5;em+=uE*(.13*exp(-o*40.)+.012*exp(-o*9.))*mix(1.,.55,uSm)*max(n.z,0.)+uE*vn*.20;}
 float nl=max(dot(n,L),0.),rm=max(dot(n,Rm),0.),bo=max(dot(n,Bo),0.);vec3 H=normalize(L+v);
 float grad=mix(.58,1.06,smoothstep(-.5,.5,p.y-p.x*.35));
 vec3 li=vec3(1.,.95,.86)*3.0*nl*sh*mix(1.,grad,1.-sd)+vec3(.62,.72,.90)*K4(.28,.35,.7,.7)*rm*ao+vec3(1.,.72,.48)*K4(.28,.35,.6,.6)*bo*ao+vec3(.46,.50,.58)*.40*ao;
 vec3 rf=reflect(rd,n),rv=vec3(dot(rf,rt),dot(rf,up),dot(rf,c));float fr=pow(1.-max(dot(n,v),0.),4.),rgh=1.-gls;
 vec3 col=al*li*(uV==2?1.05:1.);
 
 col+=pow(max(dot(n,H),0.),mix(8.,70.,gls))*mix(.05,1.,gls)*(.25+.75*sh)*nl*vec3(1.,.96,.9)*(1.-cut*.6)*(1.-mt)*K4(1.,1.,.8,.22);
 col+=env(rv,rgh*.8)*mix(1.,K4(.3,.25,.13,.06)*(.5+1.*smoothstep(-.3,.5,p.y-p.x)),smoothstep(.90,.995,n.z))*(mix(.008,.075,gls)+mix(.10,.38,gls)*fr)*mix(.45,1.,ao)*(1.-cut*.5)*(1.-mt);
 /* light running along the bevel */
 bev=smoothstep(-CH,-CH*.55,e)*(1.-cut);float be=bev*pow(max(dot(n,normalize(L-V[2]*.15)),0.),7.);col+=vec3(1.,.96,.88)*be*K4(.8,.95,1.2,1.1)*(uV==2?2.2:1.6)*(.35+.65*sh)*(.6+.7*gr);
 {float el=smoothstep(mix(.011,.020,uSm),.0,abs(e+CH))*smoothstep(Bz-.05,Bz-.02,p.z);vec2 od=abs(p.x)>abs(p.y)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));float fw=max(dot(od,vec2(-.72,.70)),0.)+.12;col+=vec3(1.,.96,.88)*el*fw*K4(.22,.20,.22,.20)*(.45+.55*sh)*(.55+.9*gr)*(1.-cut)*(1.-mt);}
 if(mt>0.){float br=n3(vec3(p.xy*mat2(.7,-.7,.7,.7)*vec2(26.,420.),uN)),mr=uK==1?.55:uK<4?mix(.50,.14,uF):.28;vec3 m=mc*(env(rv,mr)*(.50+.5*sh)*1.05+vec3(1.,.95,.86)*pow(nl,1.4)*sh*1.05+vec3(.30,.32,.36)+vec3(1.,.72,.48)*bo*.30+vec3(.5,.66,1.)*rm*.45)*(.95+.10*br)*mix(.22,1.,ao);if(uK<4){/* old metal: soot in the lows, bare metal only on the worn ridge */float pt=smoothstep(.38,.66,fb(p*14.+uN*2.)),rd_=smoothstep(.55,.95,clamp((p.z-F)/DP,0.,1.));float q=mix(mix(.34,.80,rd_)*mix(1.,.62,pt*(1.-rd_*.5)),.86,uF);m*=q;m*=1.+uSm*(uK==2?1.15:.35)+uSm*uX;m+=vec3(1.,.95,.86)*pow(max(dot(n,H),0.),mix(22.,90.,uF))*sh*mix(.22,1.5,uF)*mix(mc*1.6,vec3(1.),.35);}col=mix(col,m,mt);}
 if(sm&&uK>1&&mt<.5&&e<-CH)col*=.72;col+=em;col*=K4(.95,1.25,1.2,1.15);if(sm){float l=dot(col,vec3(.3,.6,.1));col*=mix(1.,smoothstep(-.10,.42,l)*1.28+.10,.55);}
 col=col*(1.+col*.12)/(1.+col*.50);O=vec4(pow(clamp(col,0.,1.),vec3(.4545)),1.);}`;
let gl,pr,C,U={};
const init=S=>{C=cv(S,S);gl=C.getContext('webgl2',{premultipliedAlpha:false,preserveDrawingBuffer:true,alpha:true,antialias:false});gl.getExtension('OES_texture_float_linear');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 for(const k of['uG','uS','uR','uA','uN','uSm','uF','uD','uX','uK','uV','uC','uT','uE','uH'])U[k]=gl.getUniformLocation(pr,k);gl.viewport(0,0,S,S);gl.enable(gl.SCISSOR_TEST)};
const edt=(f,n)=>{const d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),q=new Float64Array(n);const go=()=>{let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let i=1;i<n;i++){let s;do{const r=v[k];s=(q[i]+i*i-q[r]-r*r)/(2*i-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=i;z[k]=s;z[k+1]=1e20}k=0;for(let i=0;i<n;i++){while(z[k+1]<i)k++;d[i]=(i-v[k])**2+q[v[k]]}};
 for(let x=0;x<n;x++){for(let y=0;y<n;y++)q[y]=f[y*n+x];go();for(let y=0;y<n;y++)f[y*n+x]=d[y]}for(let y=0;y<n;y++){for(let x=0;x<n;x++)q[x]=f[y*n+x];go();for(let x=0;x<n;x++)f[y*n+x]=d[x]}return f};
const GC={};
const glyph=(i,sm)=>{const key=i+'_'+sm;if(GC[key])return GC[key];const S=768,N=S*S,ch=HJ[i],vd='藏調餘歲'.includes(ch),dn='張寒來暑秋閏陽雲宿黃宙荒盈'.includes(ch)||vd,fs=S*(dn?.86:.84)*(i===8||i===9?.96:1),g=cv(S,S),q=g.getContext('2d',{willReadFrequently:true});q.font=`${vd?600:dn?sm?700:640:sm?900:760} ${fs}px "Noto Serif KR"`;const m=q.measureText(ch),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;q.lineJoin='round';q.lineWidth=S*((vd?.014:dn?.018:.028)+(sm?.006:0));const px=(S-w)/2+m.actualBoundingBoxLeft,py=(S-h)/2+m.actualBoundingBoxAscent;q.fillText(ch,px,py);q.strokeText(ch,px,py);
 const b=cv(S,S),y=b.getContext('2d',{willReadFrequently:true});y.filter='blur(2px)';y.drawImage(g,0,0);const D=y.getImageData(0,0,S,S).data,a=new Float64Array(N),c=new Float64Array(N);for(let j=0;j<N;j++){const o=D[j*4+3]>127;a[j]=o?1e12:0;c[j]=o?0:1e12}edt(a,S);edt(c,S);const o=new Float32Array(N);for(let j=0;j<N;j++)o[j]=(Math.sqrt(a[j])-Math.sqrt(c[j]))/S;return GC[key]={o,S}};
const tex=(u,fn)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);fn();return t};
window.bf=(i,dep,sm=0,S=1024,V=i<10?1:3,yaw=0,pit=0)=>{if(!gl||C.width!==S)init(S);const gr=hg(i),base=gr===1?P.T1[i%5]:gr===2?P.T1[5+i%4]:P.T2[i%4];
 const s=cv(512,512),x=s.getContext('2d'),e=.14;x.imageSmoothingQuality='high';x.drawImage(base,base.width*e,base.height*e,base.width*(1-2*e),base.height*(1-2*e),0,0,512,512);
 const G=glyph(i,sm);const t0=tex(0,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,G.S,G.S,0,gl.RED,gl.FLOAT,G.o);for(const[k,v]of[[10241,9729],[10240,9729],[10242,33071],[10243,33071]])gl.texParameteri(gl.TEXTURE_2D,k,v)}),
  t1=tex(1,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[10241,9987],[10240,9729],[10242,33648],[10243,33648]])gl.texParameteri(gl.TEXTURE_2D,k,v)});
 let sd=i*977+131;const rn=()=>(sd=(sd*16807+11)%2147483647)/2147483647;for(let k=0;k<9;k++)rn();const n=V===2?0:[0,12,8,4,4][gr],H=new Float32Array(56),bz=V===1?.255:.215;
 for(let k=0;k<n;k++){const a=k%4,u=(rn()*1.7-.85)*.5,r=.09+.12*rn(),dp=(.018+.026*rn())*[0,1.15,1,.8,.7][gr],o=r-dp,f=rn()<.8?1:-1,c=.5+o*.72-.02,z=f*(bz+(sm?.045:0)+o*.69-.02);const q=[[c,u],[u,-c],[-c,u],[u,c]][a];H.set([q[0],q[1],z,r],k*4)}
 const T=hx(HT[i]);gl.uniform1i(U.uG,0);gl.uniform1i(U.uS,1);gl.uniform2f(U.uR,S,S);gl.uniform2f(U.uA,yaw,pit);gl.uniform1f(U.uN,i*1.37+.5);gl.uniform1f(U.uSm,sm);gl.uniform1f(U.uF,0);gl.uniform1f(U.uD,dep);gl.uniform1f(U.uX,[18,23,25].includes(i)?.45:0);gl.uniform1i(U.uK,gr);gl.uniform1i(U.uV,V);gl.uniform1i(U.uC,n);gl.uniform3fv(U.uT,T);gl.uniform3fv(U.uE,EM[i]||T);gl.uniform4fv(U.uH,H);
 const q=256;for(let y=0;y<S;y+=q)for(let X=0;X<S;X+=q){gl.scissor(X,y,q,q);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush()}gl.finish();gl.deleteTexture(t0);gl.deleteTexture(t1);
 const c=cv(S/2,S/2),z=c.getContext('2d',{willReadFrequently:true});z.imageSmoothingQuality='high';z.drawImage(C,0,0,S/2,S/2);return c};
/* fit the block into its cell and let it stand off it: shadow cast down right, apart from the stone */
window.bfp=(c,S,sm)=>{const W=c.width,D=c.getContext('2d').getImageData(0,0,W,W).data;let x0=W,x1=0,y0=W,y1=0;for(let y=0;y<W;y+=2)for(let x=0;x<W;x+=2)if(D[(y*W+x)*4+3]>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const w=x1-x0,h=y1-y0,o=cv(S,S),x=o.getContext('2d');x.imageSmoothingQuality='high';const M=S*.055,k=Math.min((S-M-S*.075)/w,(S-M-S*.075)/h),X=M+(S-M-S*.075-w*k)/2,Y=M+(S-M-S*.075-h*k)/2;
 const m=cv(S,S),y=m.getContext('2d');y.drawImage(c,x0,y0,w,h,X,Y,w*k,h*k);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,S,S);
 x.globalAlpha=.55;x.filter=`blur(${S*.030}px)`;x.drawImage(m,S*.018,S*.034);x.globalAlpha=.85;x.filter=`blur(${S*.012}px)`;x.drawImage(m,S*.008,S*.014);x.filter='none';x.globalAlpha=1;
 if(sm){/* thin dark line keeps the shape on any cell */x.filter=`blur(${S*.006}px)`;for(let a=0;a<8;a++)x.drawImage(m,Math.cos(a*.785)*S*.010,Math.sin(a*.785)*S*.010);x.filter='none'}
 x.drawImage(c,x0,y0,w,h,X,Y,w*k,h*k);return o};
window.b3t=(L=[0,26,32],S=384)=>{const t=performance.now(),c=cv(L.length*S,3*(S+110)),x=c.getContext('2d');x.fillStyle='#1d130d';x.fillRect(0,0,c.width,c.height);for(const V of[1,2,3])L.forEach((i,j)=>{const Y=(V-1)*(S+110);x.drawImage(b3p(b3(i,V),S),j*S,Y);const s=b3p(b3(i,V,1),96,1);x.drawImage(s,j*S+10,Y+S+6);x.drawImage(s,j*S+120,Y+S+20,64,64);x.drawImage(s,j*S+200,Y+S+30,32,32)});return put('b3.png',c).then(n=>n+' '+(performance.now()-t|0))};1})()
