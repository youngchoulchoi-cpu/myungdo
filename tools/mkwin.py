# 창과 단추 한 벌을 그림: ui/p_*.webp. 모두 셈으로 만든 것. 저장소 맨 위에서 python tools/mkwin.py [이름…]
# 두드린 놋쇠·백동·옻칠·주칠. 재질 함수는 tools/mkbar.py(기능바)와 같이 써서 한 벌로 보임. 빛은 왼쪽 위 하나.
# p_frame 창 틀(9칸, 가운데는 96px 마다 이어 붙음)  p_lac 옻칠 바탕  p_rod/p_cap/p_emb 제목 줄 구분선  p_btn/p_go/p_red 단추
# p_rnd/p_atk 둥근 단추  p_key 메뉴 단추 틀  p_ico 메뉴 그림 5x3  p_dg 회피 그림  p_x 닫기  p_knb/p_knn 손잡이  p_tg0/p_tg1 켬끔  p_trk 밀대 홈
# p_sb/p_sbt 스크롤  p_box 파인 자리  p_in 글 칸  p_nail 못  p_tab 창 안 줄 단추
import sys
_s=open('tools/mkbar.py',encoding='utf8').read().split('# ── 구슬 틀')[0]
_a=sys.argv;sys.argv=[_a[0]];exec(_s);sys.argv=_a;want=_a[1:]
def out(c,a,f,w,h,q=90):
    p=np.concatenate([np.clip(c,0,1)*a[...,None],a[...,None]],-1).reshape(h,Q,w,Q,4).mean((1,3));A=p[...,3];save(p[...,:3]/np.maximum(A,1e-4)[...,None],f,None if A.min()>.999 else A,q)
# 이어 붙는 재질: PER=(세로,가로) 주기를 주면 잡음·망치 자국·긁힘이 그 주기로 되풀이되어 9칸으로 늘려도 이음매가 없음
PER=None;QM=lambda a,b:a*.62+b
_m=open('tools/mkinv.py',encoding='utf8').read();_m='def metal'+_m.split('def metal')[1].split('# ── 가죽')[0];exec(_m.replace('q=xx/W_*.62+yy/H_','q=QM(xx/W_,yy/H_)'))
_n,_b,_c=noise,bowls,scr
def tl(a,h,w):return np.tile(a,(-(-h//a.shape[0]),-(-w//a.shape[1])))[:h,:w]
def noise(h,w,fy,fx,o=5):
    if not PER:return _n(h,w,fy,fx,o)
    p,q=PER;return tl(_n(p,q,max(1,round(fy*p/h)),max(1,round(fx*q/w)),o),h,w)
def bowls(h,w,c):return _b(h,w,c) if not PER else tl(_b(*PER,c),h,w)
def scr(h,w,n,L=.2):
    if not PER:return _c(h,w,n,L)
    p,q=PER;m=Image.new('L',(q,p));d=ImageDraw.Draw(m)
    for _ in range(max(1,int(n*p*q/h/w))):
        x,y=R.random()*q,R.random()*p;a=R.normal(-.5,.5);l=R.random()*L*max(p,q);b=int(R.integers(60,230))
        for i in(-1,0,1):
            for j in(-1,0,1):d.line((x+i*q,y+j*p,x+i*q+np.cos(a)*l,y+j*p+np.sin(a)*l),b,1)
    return tl(blur(np.asarray(m)/255.,.6),h,w)
def coat(h,tint,g=1.,gr=(3,60),ro=.13):   # 두껍게 올린 옻칠: 속빛은 결을 따라 비치고 겉은 유리처럼 창빛을 되비침
    H,W=h.shape;n=noise(H,W,gr[1],gr[0],4) if gr[0]<gr[1] else noise(H,W,*gr[::-1],4);b=noise(H,W,3,4,4);o=noise(H,W,H//14,W//14,2)
    s=scr(H,W,int(W*H/9000),.10);m=metal(pblur(h+.22*o-.25*s,.8),np.array([.125,.118,.110])*g,ro+.10*b,0.,hs=.8)
    return np.array(tint)*(.55+.85*n+.35*b)[...,None]*(.45+.75*np.clip(nrm(h)@LD,0,1))[...,None]*1.25+m*.80+np.array([.3,.25,.2])*s[...,None]*.05
def shade(m,k,dx=.9,dy=1.4,bl=1.1):return np.clip(pblur(np.roll(m,(int(dy*k),int(dx*k)),(0,1)),bl*k)-m,0,1)
def edt(m,r):   # 안쪽 거리(화소, r 까지)
    H,W=m.shape;d=np.full((H,W),float(r));p=np.pad(m,r)
    for j in range(-r,r+1):
        for i in range(-r,r+1):
            q=np.hypot(i,j)
            if 0<q<=r:d=np.where(p[r+j:r+j+H,r+i:r+i+W]<.5,np.minimum(d,q-.5),d)
    return d*(m>.0)
# ── 창 틀: 576x576(3배), 48px 귀 + 96px 마디 ──
if go('frame'):
    S=576;u=3.;k=u*Q;n=S*Q;x,y=grid(S,S);PER=(n//2,n//2);QM=lambda a,b:a*0+.50
    X,Y=x/u,y/u;C=S/u;e=rr(x,y,S/2,S/2,S/2-1,S/2-1,6*u)/u;px,py=np.minimum(X,C-X),np.minimum(Y,C-Y);al=np.where(py<px,X,Y)
    h=k*2.5*dome(e-2.5,2.6);h=np.where(e>5.1,k*-1.5,h)
    sg=np.where(py<px,np.where(Y<C/2,1,-1),np.where(X<C/2,-1,1));rp=dome(e-7.5,1.75);h=np.where(np.abs(e-7.5)<1.75,k*(-1.3+1.75*rp*(.80+.20*np.sin(2*np.pi*(al*36/96+sg*(e-7.5)*.34)))),h)   # 꼬아 넣은 놋쇠 줄
    h=np.where(e>9.9,k*(-1.0+2.1*dome(e-11.6,1.75)),h)
    L=coat(np.where(e<5.1,0,k*-.6*np.exp(-((e-7.5)/2.6)**2)),(.040,.024,.020),.5);L*=(1-.75*np.exp(-((e-5.3)/.9)**2)-.55*np.exp(-((e-9.7)/.6)**2))[...,None]
    c=over(L,brass(h,ham=.55*k,c=int(4.4*k)),sm(0,.3,e)*sm(5.2,4.9,e));c=over(c,brass(h,BR*.92,pat=.5,dirt=1.3),sm(5.7,6.0,e)*sm(9.3,9.0,e));c=over(c,brass(h,NK*.86,pat=.35),sm(9.8,10.1,e)*sm(13.4,13.1,e))
    al_=np.where(e<13.2,1.,.0);g=np.maximum(np.clip(1-(rr(x-2.4*u,y-4*u,S/2,S/2,S/2-13*u,S/2-13*u,3*u)/u)/15,0,1)**1.7*.80,np.clip(1-(e-13.2)/5,0,1)**2*.62);c=over(c,np.array([.010,.006,.004]),sm(13.1,13.4,e));A=np.maximum(al_,g*(e>=13.1))
    # 귀장석: 불로초 꼴로 오린 놋쇠판에 매화와 덩굴을 돋을새김, 백동 못
    cr=lambda a,b,r:r-np.hypot(px-a,py-b);bx=lambda a,b,w,h_,r:rr(px,py,a,b,w,h_,r)
    J=np.maximum.reduce([cr(14,14,14.5),bx(20,8,19,6.6,3),bx(8,20,6.6,19,3),cr(37,9.2,7.2),cr(9.2,37,7.2),cr(43.2,7.4,3.6),cr(7.4,43.2,3.6),cr(26.6,17.2,5.2),cr(17.2,26.6,5.2),cr(26.4,26.4,3.4),bx(22,22,4.2,4.2,2)]);J=np.minimum(J,e)
    J=J-.0;gv=np.zeros_like(h)
    for a,b,s0,w in((36.6,9.4,1,-.3),(9.4,36.6,-1,np.pi/2+.3),(26.4,17.4,1,1.2),(17.4,26.4,-1,np.pi/2-1.2)):   # 말린 덩굴
        r=np.hypot(px-a,py-b);t=(s0*np.arctan2(py-b,px-a)-w)%(2*np.pi)/2/np.pi;big=a+b>45 and abs(a-b)>15
        for m in range(2):gv=np.maximum(gv,np.exp(-((r-(m+t)*(2.9 if big else 2.2)-.4)/.42)**2)*(r<(5.0 if big else 3.7)))
    pl=plum(px,py,16.2,16.2,7.6,np.pi/4+np.pi);rl=.95*sm(-.2,.9,pl)*(.65+.35*sm(0,3,pl));rl-=.6*np.exp(-((np.hypot(px-16.2,py-16.2)-2.7)/.35)**2)
    rv=np.zeros_like(h);kk=np.maximum(dome(np.hypot(px-16.2,py-16.2),2.0)*1.7,np.maximum(dome(np.hypot(px-6.3,py-6.3),2.1)*2.0,np.maximum(dome(np.hypot(px-43.3,py-7.4),1.45)*1.5,dome(np.hypot(px-7.4,py-43.3),1.45)*1.5)))
    jm=sm(-.12,.14,J);hj=k*(2.6+1.5*sm(0,1.0,J)-.85*np.exp(-((J-2.0)/.40)**2)-.75*gv*sm(2.2,2.8,J)+rl*sm(1.2,2.2,J)+1.1*kk)
    sh=shade(jm,k,1.2,2.0,1.5);c*=(1-.8*sh)[...,None];A=np.maximum(A,np.maximum(jm,sh*.85*(e>0)))
    c=over(c,brass(np.where(J>-.3,hj,h),BR*1.06,ham=.26*k,c=int(3.6*k),pat=1.1,dirt=1.2),jm);c=over(c,brass(hj,NK*.98,pat=.25),sm(.05,.3,kk)*jm)
    out(c,A*sm(-.1,.25,e),'p_frame.webp',S,S,90);PER=None;QM=lambda a,b:a*.62+b
# ── 옻칠 바탕 640x640 이어 붙음: 느티나무 용목 위에 여러 번 올린 칠 ──
if go('lac'):
    n=640*Q;PER=(n,n);y,x=np.mgrid[0:n,0:n]/n;w=noise(n,n,2,3,4);w2=noise(n,n,5,2,4);f=noise(n,n,8,150,3);po=noise(n,n,18,320,2);cl=noise(n,n,2,2,4)
    v=(x*6+w*2.3+w2*.9);t=v%1;ring=t**2.0*(1-sm(.80,1.,t))*1.5;g=.42*ring+.36*f+.16*w2;pore=sm(.70,.90,po)*(.4+.6*ring)
    h=2.2*ring+1.1*f-1.8*pore+.8*noise(n,n,40,40,3);m=metal(blur(h,1.2),np.array([.10,.094,.088]),.20+.2*cl,0.,hs=.30)
    c=np.array([.150,.078,.050])*(.36+.95*g+.30*cl)[...,None]*(1-.45*pore)[...,None];c=c*np.array([1.,.93+.0,.92])+(m-m.mean((0,1)))*.55+.004
    s=scr(n,n,260,.10);c+=np.array([.3,.24,.18])*s[...,None]*.07;out(c*.92,np.ones((n,n)),'p_lac.webp',640,640,84);PER=None
# ── 제목 줄: 굴린 놋쇠 막대, 끝 매듭, 가운데 장석 ──
if go('rod'):
    W,H,u=192,36,3.;x,y=grid(W,H);k=u*Q;PER=(H*Q,W*Q);Y=y/u-5.2;h=k*(1.5*dome(Y,1.6));L=np.zeros(h.shape+(3,))+np.array([.012,.007,.005]);A=np.clip(1-np.abs(Y-.6)/3.2,0,1)**1.3*.8
    M=sm(1.65,1.35,np.abs(Y));A=np.maximum(A,M);c=over(L,brass(h,ham=.22*k,c=int(3*k)),M);hl=sm(.5,.2,np.abs(Y-3.0));c=over(c,np.array([.42,.30,.16]),hl*.5);A=np.maximum(A,hl*.35);out(c,A,'p_rod.webp',W,H,90);PER=None
def orn(f,W,H,u,J,ex,nk=None,q=90,base=BR):   # 오린 놋쇠 장식 하나
    k=u*Q;jm=sm(-.12,.14,J);hj=k*(1.5*sm(0,1.1,J)-.55*np.exp(-((J-1.6)/.32)**2)+ex);sh=np.clip(pblur(np.roll(jm,(int(1.3*k),int(.6*k)),(0,1)),1.*k),0,1)*.8;c=over(np.zeros(J.shape+(3,))+np.array([.010,.006,.004]),brass(hj,base*1.05,ham=.16*k,c=int(3*k)),jm)
    if nk is not None:c=over(c,brass(hj,NK,pat=.2),sm(.05,.3,nk)*jm)
    out(c,np.maximum(jm,sh),f,W,H,q)
for fn in('p_cap.webp','p_capr.webp'):   # 왼쪽 끝, 오른쪽 끝
    if not go(fn[2:-5]):continue
    W,H,u=78,42,3.;x,y=grid(W,H);X,Y=x/u,y/u-6.2;X=26-X if 'capr' in fn else X;J=np.maximum.reduce([3.9-np.hypot(X-8.5,Y),2.3-np.hypot(X-3.4,Y),(1-X/26)*0+np.minimum(2.0-np.abs(Y),np.minimum(X-9,25-X)),2.7-np.hypot(X-15.2,Y)]);n1=dome(np.hypot(X-8.5,Y),2.1)*1.6;orn(fn,W,H,u,J,n1+.9*dome(np.hypot(X-15.2,Y),2.6),n1)
if go('emb'):
    W,H,u=216,63,3.;x,y=grid(W,H);X,Y=np.abs(x/u-36),y/u-9.6
    J=np.maximum.reduce([7.6-np.hypot(X,Y),4.7-np.hypot(X-8.6,Y+.6),3.6-np.hypot(X-14.6,Y-.9),2.9-np.hypot(X-20,Y+.3),1.9-np.hypot(X-25,Y),np.minimum(1.6-np.abs(Y),31-X)])
    gv=np.zeros_like(X)
    for a,b,p in((8.8,-.6,1.9),(14.7,.9,1.5)):r=np.hypot(X-a,Y-b);t=(np.arctan2(Y-b,X-a)+1.6)%(2*np.pi)/2/np.pi;gv=np.maximum(gv,np.maximum(np.exp(-((r-t*p-.3)/.34)**2),np.exp(-((r-(t+1)*p-.3)/.34)**2)*(r<p*1.7)))
    pl=plum(X,Y,0,0,5.6);nn=np.maximum(dome(np.hypot(X,Y),1.6)*1.5,dome(np.hypot(X-20,Y+.3),1.3)*1.1);orn('p_emb.webp',W,H,u,J,.9*sm(-.2,.8,pl)-.5*gv*sm(1.6,2.1,J)+nn,nn)
# ── 단추: 세로 48px 기준 3배, 귀 15px, 가로로는 이어 붙음 ──
def btn(f,tint,g=1.,wire=0,rv=0,lip=3.3,bz=BR,tone=1.,q=90):
    global PER,QM
    if not go(f[2:-5]):return
    W,H,u=330,144,3.;k=u*Q;x,y=grid(W,H);PER=(H*Q,240*Q);QM=lambda a,b:a*0+b*.9+.12;X,Y=x/u,y/u;e=rr(x,y,W/2,H/2,W/2-1,H/2-1,6.2*u)/u;px,py=np.minimum(X,W/u-X),np.minimum(Y,H/u-Y)
    h=k*2.2*dome(e-lip*.5,lip*.54);h=np.where(e>lip,k*-1.3,h);b=np.clip((e-lip-1.)/4.6,0,1);hb=k*(-1.2+3.0*np.sqrt(1-(1-b)**2))   # 볼록하게 솟은 칠판
    L=coat(hb,tint,g,gr=(2,34));v=y/H;L*=(1.16-.46*v)[...,None];L+=np.array(tint)*(1.5*np.exp(-((v-.80)/.13)**2))[...,None]*.55*sm(6,11,e)[...,None]   # 아래쪽에 비쳐 나오는 속빛
    gw=noise(H*Q,W*Q,3,5,3);L+=np.array([.62,.60,.56])*(np.exp(-((v-.215-.03*gw)/.052)**2)*.34*(.55+.6*gw))[...,None]*sm(4.5,8,e)[...,None]*g**.3*.55   # 위쪽을 스치는 창빛
    L*=(1-.86*np.exp(-((e-lip-.5)/.75)**2))[...,None]
    if wire:w=np.abs(e-lip-5.0);L=over(L,np.array([.010,.006,.004]),sm(1.25,.55,w)*.8);L=over(L,brass(k*1.0*dome(w,.75),BR*1.1,pat=.2),sm(.72,.42,w))
    c=over(L,brass(h,bz*tone,ham=.50*k,c=int(4.*k),pat=.8),sm(0,.35,e)*sm(lip+.15,lip-.2,e))
    if rv:
        d=np.hypot(px-9.3,py-9.3);J=3.5-d;jm=sm(-.1,.15,J);c*=(1-.7*shade(jm,k,.6,1.,.7))[...,None];c=over(c,brass(k*(1.2*sm(0,.8,J)+1.9*dome(d,2.2)),bz*1.05,pat=.4),jm);c=over(c,brass(k*1.9*dome(d,2.2),NK,pat=.1),sm(2.2,1.9,d))
    out(c,sm(-.1,.25,e),f,W,H,q);PER=None;QM=lambda a,b:a*.62+b
btn('p_btn.webp',(.120,.066,.044),1.0);btn('p_go.webp',(.022,.108,.225),1.25,1,1);btn('p_red.webp',(.255,.034,.022),1.2,1,1);btn('p_tab.webp',(.075,.044,.032),.8,lip=1.7,tone=.8)
# ── 둥근 단추 ──
def rnd2(S,u,f,tint,lip,jang=0,g=1.,q=90):
    if not go(f[2:-5]):return
    x,y=grid(S,S);k=u*Q;n=S*Q;X,Y=(x-S/2)/u,(y-S/2)/u;r=np.hypot(X,Y);t=np.arctan2(Y,X);Z=S/2/u-.4;e=Z-r;a1=lip+.5;a2=a1+1.7;a3=a2+1.9
    h=k*3.0*dome(e-lip*.5,lip*.53);kn=np.cos(t*round(Z*1.35))*.5+.5;h=np.where(e>lip,k*(-1.2+1.5*dome(e-(a1+a2)/2,.95)*(.62+.38*kn)),h);h=np.where(e>a2,k*(-.9+1.7*dome(e-(a2+a3)/2,1.05)),h)
    dp=np.clip(1-(Z-a3-np.hypot(X-2.2,Y-3.4))/12,0,1)**1.5*.88;dp=np.maximum(dp,np.clip(1-(e-a3)/3.4,0,1)**2*.75);L=coat(k*-1.1*sm(a3+7,a3,e)*0+k*.05*r,tint,g,gr=(3,40),ro=.2);L+=np.array(tint)*(1.6*np.exp(-(np.hypot(X-3,Y-6)/(Z*.45))**2))[...,None];L*=(1-dp)[...,None]
    c=over(L,brass(h,BR*.9,pat=.5,dirt=1.3),sm(lip+.05,lip+.3,e)*sm(a2+.2,a2-.1,e));c=over(c,brass(h,NK*.92,pat=.4),sm(a2-.1,a2+.2,e)*sm(a3+.1,a3-.2,e));c=over(c,brass(h,ham=.60*k,c=int(4.8*k)),sm(0,.35,e)*sm(lip+.1,lip-.2,e));c*=(1-.7*np.exp(-((e-lip-.15)/.35)**2))[...,None]
    if jang:
        J=np.full((n,n),-99.);nn=np.zeros((n,n));gv=nn.copy()
        for i in range(4):
            a=i*np.pi/2+np.pi/4;U=X*np.cos(a)+Y*np.sin(a)-Z;V=np.abs(-X*np.sin(a)+Y*np.cos(a));J=np.maximum(J,np.minimum(e,np.maximum.reduce([4.4-np.hypot(V,U+3.8),3.3-np.hypot(V-5.6,U+3.0),2.0-np.hypot(V-9.4,U+3.3),2.6-np.hypot(V,U+8.4)])));nn=np.maximum(nn,dome(np.hypot(V,U+4.),2.0)*1.9);nn=np.maximum(nn,dome(np.hypot(V-9.3,U+3.4),1.)*.9);q_=np.hypot(V-5.6,U+3.1);gv=np.maximum(gv,np.exp(-((q_-1.5)/.35)**2))
        jm=sm(-.1,.15,J);c*=(1-.75*shade(jm,k,.8,1.3,.9))[...,None];hj=k*(3.0+1.3*sm(0,1.,J)-.6*np.exp(-((J-1.7)/.3)**2)*(gv<.3)-.5*gv+nn);c=over(c,brass(np.where(J>-.2,hj,h),BR*1.05,ham=.3*k,c=int(3.6*k)),jm);c=over(c,brass(hj,NK,pat=.2),sm(.05,.3,nn)*jm)
    out(c,sm(-.1,.25,e),f,S,S,q)
rnd2(216,3.4,'p_rnd.webp',(.060,.040,.036),4.2);rnd2(300,3.4,'p_atk.webp',(.034,.105,.200),4.9,1,1.3)
# ── 메뉴 단추 틀(44px, 4배) ──
if go('key'):
    S=176;u=4.;k=u*Q;x,y=grid(S,S);e=rr(x,y,S/2,S/2,S/2-1,S/2-1,7*u)/u;h=k*2.1*dome(e-1.6,1.75);h=np.where(e>3.3,k*(-1.0+1.3*dome(e-4.6,.95)),h);n=S*Q
    dp=np.maximum(np.clip(1-(rr(x-1.6*u,y-2.6*u,S/2,S/2,S/2-5*u,S/2-5*u,4*u)/u)/9,0,1)**1.5*.85,np.clip(1-(e-5.6)/3,0,1)**2*.7);X,Y=x/u-22,y/u-22
    L=coat(k*.06*np.hypot(X,Y),(.082,.048,.036),1.,gr=(2,26),ro=.2);L+=np.array([.10,.060,.034])*np.exp(-(np.hypot(X,Y-3)/13)**2)[...,None];L*=(1-dp)[...,None]
    c=over(L,brass(h,ham=.42*k,c=int(3.8*k)),sm(0,.3,e)*sm(3.35,3.1,e));c=over(c,brass(h,NK*.8,pat=.4),sm(3.6,3.85,e)*sm(5.6,5.35,e));c*=(1-.75*np.exp(-((e-3.5)/.32)**2))[...,None];out(c,sm(-.1,.2,e),'p_key.webp',S,S,92)
# ── 작은 것들 ──
def knob(f,base,S=112,u=4.,q=92):   # 굴린 손잡이: 테, 골, 가운데 매화
    if not go(f[2:-5]):return
    x,y=grid(S,S);k=u*Q;X,Y=(x-S/2)/u,(y-S/2)/u;r=np.hypot(X,Y);Z=S/2/u-1.4;t=np.arctan2(Y,X);h=k*(3.4*np.sqrt(np.clip(1-(r/Z)**2.6,0,1))+.35*(np.cos(t*28)*.5+.5)*np.exp(-((r-Z+1.6)/.9)**2)-1.*np.exp(-((r-Z*.66)/.42)**2));pl=plum(X,Y,0,0,Z*.50);h+=k*(.8*sm(-.2,.7,pl)+1.*dome(r,1.4));m=sm(Z+.12,Z-.15,r);sh=np.clip(pblur(np.roll(m,(int(1.*k),int(.4*k)),(0,1)),.7*k),0,1)*.75;out(over(np.zeros(h.shape+(3,))+.01,brass(h,base*1.04,ham=.10*k,c=int(3*k),dirt=1.1),m),np.maximum(m,sh),f,S,S,q)
knob('p_knb.webp',BR*1.12);knob('p_knn.webp',NK*.62)
if go('x'):
    S=128;u=4.;x,y=grid(S,S);k=u*Q;X,Y=(x-S/2)/u,(y-S/2)/u;r=np.hypot(X,Y);Z=15.4;e=Z-r;h=k*(2.4*dome(e-1.7,1.85));h=np.where(e>3.5,k*(-.9),h);b=np.clip((e-4.)/5,0,1);L=coat(k*(-1+2.6*np.sqrt(1-(1-b)**2)),(.250,.044,.028),1.1,gr=(2,24));L*=(1-.85*np.exp(-((e-3.7)/.6)**2))[...,None]
    c=over(L,brass(h,ham=.4*k,c=int(3.6*k)),sm(0,.3,e)*sm(3.6,3.3,e));A_,B_=(X+Y)/2**.5,(X-Y)/2**.5;J=np.maximum(np.minimum(1.55-np.abs(A_)+.35*(np.abs(B_)/6.4)**2,6.6-np.abs(B_)),np.minimum(1.55-np.abs(B_)+.35*(np.abs(A_)/6.4)**2,6.6-np.abs(A_)));jm=sm(-.12,.16,J);c*=(1-.8*shade(jm,k,.6,1.1,.6))[...,None];c=over(c,brass(k*(1+1.7*np.sqrt(np.clip(J/1.6,0,1))),BR*1.35,pat=0,dirt=.4),jm);out(c,sm(-.1,.2,e),'p_x.webp',S,S,92)
def groove(f,W,H,u,tint,lip,g=.6,glow=0,hole=0,q=90,base=BR):   # 놋쇠 테를 두른 둥근 홈
    if not go(f[2:-5]):return
    global PER
    x,y=grid(W,H);k=u*Q;e=rr(x,y,W/2,H/2,W/2-.8,H/2-.8,min(W,H)/2-.8)/u;h=k*lip*.62*dome(e-lip*.5,lip*.55);i=e-lip;sh=np.maximum(np.clip(1-i/(H/u*.22)-(y-H/2)/H*1.0,0,1)**1.3*.82,np.clip(1-i/1.6,0,1)*.6)
    c=brass(h,base,ham=.2*k,c=int(3*k));M=sm(-.1,.2,e)*sm(.12,-.12,i)
    if hole:a=np.maximum(M,(i>-.1)*sh*.9);c=over(np.zeros(c.shape)+np.array([.01,.005,.004]),c,M)
    else:L=coat(k*.5*sm(0,H/u/2,i),tint,g,gr=(2,20));L+=np.array(tint)*glow*np.exp(-((y/H-.72)/.2)**2)[...,None];c=over(L*(1-sh)[...,None],c,M);a=sm(-.1,.2,e)
    out(c,np.clip(a,0,1),f,W,H,q)
groove('p_tg0.webp',200,104,4.,(.050,.034,.028),2.6,base=BR*.72);groove('p_tg1.webp',200,104,4.,(.022,.130,.250),2.6,1.0,.8);groove('p_trk.webp',180,48,4.,(0,0,0),2.1,hole=1);groove('p_sbt.webp',40,160,4.,(.030,.020,.016),1.1,.5,base=BR*.55)
if go('sb'):   # 스크롤 막대: 마디 있는 놋쇠 대
    W,H,u=40,160,4.;x,y=grid(W,H);k=u*Q;e=rr(x,y,W/2,H/2,W/2-7,H/2-3,W/2-7)/u;X=x/u-W/u/2;py=np.minimum(y,H-y)/u;h=k*(3.0*np.sqrt(np.clip(1-(X/3.5)**2,0,1))*sm(0,1.4,e)-.7*np.exp(-((py-6.2)/.4)**2)-.7*np.exp(-((py-8.)/.4)**2));m=sm(-.1,.2,e);out(brass(h,ham=.12*k,c=int(2.6*k)),m,'p_sb.webp',W,H,92)
if go('box'):   # 창 바닥을 파낸 자리: 가는 놋쇠 실, 안쪽 그늘
    S=168;u=3.;x,y=grid(S,S);e=rr(x,y,S/2,S/2,S/2-1.5,S/2-1.5,5*u)/u;k=u*Q;c=np.zeros(e.shape+(3,))+np.array([.020,.012,.009]);A=.50*sm(1.6,2.2,e);sd=np.maximum(np.clip(1-(rr(x-1.*u,y-3.*u,S/2,S/2,S/2-2.2*u,S/2-2.2*u,4*u)/u)/10,0,1)**1.7*.80,np.clip(1-(e-2)/3,0,1)**2*.55);A=np.maximum(A,1-(1-A)*(1-sd*(e>1.8)));w=np.abs(e-1.15);M=sm(.95,.6,w);c=over(c,brass(k*1.1*dome(w,.95),BR*.86,ham=0,pat=.5),M);A=np.maximum(A,M*.96)
    lo=np.exp(-((e-2.7)/.45)**2)*sm(.55,.8,y/S)*.5;c=over(c,np.array([.36,.25,.15]),lo);out(c,np.clip(A,0,1),'p_box.webp',S,S,90)
if go('in'):   # 글 칸
    S=144;u=3.;x,y=grid(S,S);e=rr(x,y,S/2,S/2,S/2-1,S/2-1,5*u)/u;k=u*Q;h=k*1.8*dome(e-1.2,1.3);sd=np.maximum(np.clip(1-(rr(x-1.*u,y-3.*u,S/2,S/2,S/2-2.6*u,S/2-2.6*u,3*u)/u)/9,0,1)**1.5*.85,np.clip(1-(e-2.4)/2.5,0,1)**2*.6);L=coat(h*0,(.052,.034,.028),.5)*(1-sd)[...,None];out(over(L,brass(h,BR*.95,ham=.3*k,c=int(3.4*k)),sm(0,.3,e)*sm(2.55,2.3,e)),sm(-.1,.2,e),'p_in.webp',S,S,90)
if go('nail'):
    S=72;u=4.;x,y=grid(S,S);k=u*Q;X,Y=(x-S/2)/u,(y-S/2)/u;J=plum(X,Y,0,-.3,7.6);n1=dome(np.hypot(X,Y+.3),2.3)*2.;jm=sm(-.12,.15,J);sh=np.clip(pblur(np.roll(jm,(int(1.*k),int(.5*k)),(0,1)),.7*k),0,1)*.8;h=k*(1.7*np.sqrt(np.clip(J/3,0,1))+n1);c=over(np.zeros(h.shape+(3,))+.01,brass(h,BR*1.05,ham=.08*k,c=int(3*k)),jm);c=over(c,brass(h,NK,pat=0),sm(.05,.3,n1));out(c,np.maximum(jm,sh),'p_nail.webp',S,S,92)
# ── 메뉴 그림: 칸마다 돋을새김한 놋쇠 물건 ──
def sp(P,n=14):   # 점을 지나는 부드러운 닫힌 선
    P=np.array(P,float);r=[]
    for i in range(len(P)):
        a,b,c_,d=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
        for t in np.linspace(0,1,n,endpoint=False):r.append(.5*(2*b+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    return[tuple(q)for q in r]
class Ic:
    N=128*Q
    def __init__(s):s.h=np.zeros((s.N,)*2);s.a=np.zeros((s.N,)*2);s.m=np.zeros((s.N,)*2,int);s.sh=np.zeros((s.N,)*2)
    def ms(s,f):
        im=Image.new('L',(s.N*4,)*2);z=s.N*4/100;f(ImageDraw.Draw(im),z);return np.asarray(im.resize((s.N,)*2,Image.BOX))/255.
    def L(s,f,z=0,b=5,hi=5,mt=0,flat=0,crisp=0):   # 한 겹: 높이 z 위에 폭 b 로 둥글게 솟음
        m=s.ms(f);r=max(2,int(b*s.N/100));d=edt(m,r)/r;p=np.sqrt(np.clip(1-(1-d)**2,0,1)) if not flat else sm(0,1,d);g=(z+hi*p)*s.N/100
        s.sh=np.maximum(s.sh*(1-m),shade(m,s.N/100,1.2,2.4,1.6)*(1-m)*(s.a>.2));s.h=s.h*(1-m)+g*m;s.m=np.where(m>.5,mt,s.m);s.a=np.maximum(s.a,m);return s
    def G(s,f,d=1.2,w=.35):s.h-=d*s.N/100*pblur(s.ms(f),w*s.N/100);return s   # 파낸 줄
    def done(s,ham=.16):
        k=s.N/100;c=np.zeros(s.h.shape+(3,))
        for i,(b,pt,di)in enumerate(((BR*1.42,.35,.9),(NK*1.12,.2,.6),(np.array([.36,.075,.045]),0,.6),(np.array([.10,.26,.40]),0,.5))):
            if (s.m==i).any():c=np.where((s.m==i)[...,None],brass(s.h,b,ham=ham*k,c=int(7*k),pat=pt,dirt=di,hs=1.),c)
        c*=(1-.72*s.sh)[...,None];o=np.clip(pblur(s.a,1.1*k)*1.8,0,1)*.8;o=np.maximum(o,np.clip(pblur(np.roll(s.a,(int(2.6*k),int(1.2*k)),(0,1)),1.8*k),0,1)*.75);return over(np.zeros(c.shape)+.008,c,s.a),np.maximum(s.a,o)
P=lambda *q:lambda d,z:d.polygon([(a*z,b*z)for a,b in(q[0] if len(q)==1 else q)],fill=255)
El=lambda x,y,a,b:lambda d,z:d.ellipse([(x-a)*z,(y-b)*z,(x+a)*z,(y+b)*z],fill=255)
Rr=lambda x,y,w,h,r:lambda d,z:d.rounded_rectangle([x*z,y*z,(x+w)*z,(y+h)*z],r*z,fill=255)
def Ln(q,w,cl=0):
    def f(d,z):
        t=[(a*z,b*z)for a,b in q];t=t+t[:1] if cl else t;d.line(t,fill=255,width=int(w*z),joint='curve')
        for a,b in t:d.ellipse([a-w*z/2,b-w*z/2,a+w*z/2,b+w*z/2],fill=255)
    return f
U=lambda *F:lambda d,z:[f(d,z)for f in F]
arc=lambda x,y,r,a,b,n=40:[(x+r*np.cos(np.radians(t)),y+r*np.sin(np.radians(t)))for t in np.linspace(a,b,n)]
rot=lambda q,a,cx=50,cy=50:[(cx+(x-cx)*np.cos(a)-(y-cy)*np.sin(a),cy+(x-cx)*np.sin(a)+(y-cy)*np.cos(a))for x,y in q]
rc=lambda x,y,w,h:[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
pm=lambda x,y,r:U(*[El(x+r*.55*np.cos(a),y+r*.55*np.sin(a),r*.45,r*.45)for a in np.arange(5)*2*np.pi/5-np.pi/2],El(x,y,r*.4,r*.4))
def icons():
    o=[];A=o.append
    # 가방: 매듭 지은 보따리
    b=sp([(50,34),(66,38),(83,54),(88,74),(80,89),(50,92),(20,89),(12,74),(17,54),(34,38)]);i=Ic().L(P(b),0,24,17);[i.G(Ln(sp_(q),1.6),1.5,.7)for q in([(46,38),(34,52),(24,72),(23,86)],[(54,38),(66,52),(76,72),(77,86)],[(48,40),(43,58),(40,76),(41,89)],[(53,40),(58,60),(60,76),(59,89)])]
    i.L(P(sp([(47,34),(34,31),(19,18),(13,9),(28,7),(42,15),(50,28)])),6,8,7,1).L(P(sp([(53,34),(66,31),(81,18),(87,9),(72,7),(58,15),(50,28)])),6,8,7,1);i.G(Ln(sp_([(22,13),(34,20),(45,30)]),1.4),1.4,.6).G(Ln(sp_([(78,13),(66,20),(55,30)]),1.4),1.4,.6);A(i.L(Rr(40,25,20,15,7),10,7,8,1).G(Ln([(47,27),(46,38)],1.2),1).G(Ln([(54,27),(54,38)],1.2),1))
    # 능력: 갓
    i=Ic().L(El(50,71,46,15),0,9,5).G(lambda d,z:d.ellipse([12*z,60*z,88*z,82*z],outline=255,width=int(1.3*z)),1.2,.5).L(P(sp([(31,70),(33,48),(36,27),(43,20),(57,20),(64,27),(67,48),(69,70),(60,76),(40,76)])),4,20,15);i.L(P(sp([(30.5,66),(40,72),(50,73.5),(60,72),(69.5,66),(69.8,73),(60,79),(50,80.5),(40,79),(30.2,73)])),14,4,5,1)
    [i.G(Ln([(50+t*13,25),(50+t*17,66)],.9),.8,.4)for t in(-.75,-.4,0,.4,.75)];A(i.L(pm(50,75,6),17,3,3))
    # 기술: 실로 꿰맨 책
    t=-.16;i=Ic().L(P(rot(rc(22,14,62,76),t)),0,4,5,1).L(P(rot(rc(17,11,62,76),t)),4,4,6);i.G(P(rot(rc(28,11,1.6,76),t)),2,.4);[i.L(Ln(rot([(17.5,y),(28,y)],t),2.6),9,1.3,2.,1)for y in(18,33,49,65,80)];i.L(Ln(rot([(28,12),(28,86)],t),2.2),9,1.1,1.6,1)
    i.L(P(rot(rc(35,19,13,42),t)),9,2.5,2.4,1);[i.G(Ln(rot([(38,y),(45,y)],t),2.),1.4,.4)for y in(25,33,41,49,56)];fx,fy=rot([(64,54)],t)[0];A(i.L(P(sp([(fx,fy-21),(fx+8,fy-6),(fx+12,fy-10),(fx+13,fy+8),(fx+6,fy+17),(fx-6,fy+17),(fx-13,fy+8),(fx-10,fy-6),(fx-4,fy-8)])),9,6,6).L(P(sp([(fx,fy-4),(fx+5,fy+6),(fx+3,fy+13),(fx-3,fy+13),(fx-5,fy+6)])),13,3,3,1))
    # 임무: 두루마리와 도장
    i=Ic().L(P([(24,16),(76,16),(74,50),(77,84),(23,84),(26,50)]),0,5,4,1);[i.G(Ln([(x,28),(x,y)],3.),1.5,.5)for x,y in((66,70),(57,74),(48,62))];i.L(P(rc(31,58,11,12)),3,2,3,2).G(Ln([(34,61),(39,61),(39,67),(34,67)],1.2,1),1.2,.3)
    for y in(9,79):i.L(Rr(17,y,66,13,6),4,6.5,8).L(Rr(8,y+1.5,11,10,4),3,5,6,1).L(Rr(81,y+1.5,11,10,4),3,5,6,1).G(P(rc(24,y,1.5,13)),1.4,.4).G(P(rc(74.5,y,1.5,13)),1.4,.4)
    A(i)
    # 용병: 간주투구
    i=Ic().L(P(sp([(20,52),(14,70),(17,90),(30,95),(37,80),(36,58)])),0,6,6).L(P(sp([(80,52),(86,70),(83,90),(70,95),(63,80),(64,58)])),0,6,6);[i.L(El(x,y,2.6,2.6),5,2.6,3,1)for x,y in((22,68),(29,70),(23,80),(29,83),(78,68),(71,70),(77,80),(71,83))]
    i.L(P(sp([(17,54),(20,36),(33,22),(50,17),(67,22),(80,36),(83,54),(66,58),(50,59),(34,58)])),4,24,16);[i.G(Ln(sp_(q),1.3),1.3,.5)for q in([(43,20),(37,36),(35,55)],[(57,20),(63,36),(65,55)])];i.L(P(sp([(13,55),(30,50),(50,48.5),(70,50),(87,55),(84,63),(67,60),(50,59),(33,60),(16,63)])),17,4,5,1).L(Rr(47,7,6,13,2),12,3,6).L(El(50,7,5,5),12,5,6,1);A(i.L(pm(50,37,8),18,4,4,1))
    # 설정: 톱니바퀴
    def gear(d,z):
        for q in range(12):P(rot(rc(43.5,5,13,22),q*np.pi/6))(d,z)
        El(50,50,36,36)(d,z);d.ellipse([39*z,39*z,61*z,61*z],fill=0)
    i=Ic().L(gear,0,5,8).L(lambda d,z:d.ellipse([20*z,20*z,80*z,80*z],outline=255,width=int(5*z)),6,2.5,4).L(lambda d,z:d.ellipse([34*z,34*z,66*z,66*z],outline=255,width=int(6*z)),6,3,5,1);A(U_(i,[pm(50+23*0+22.5*np.cos(a),50+22.5*np.sin(a),4.6)for a in np.arange(6)*np.pi/3+.3],7,2,2.4))
    # 지도
    i=Ic().L(P([(10,24),(36,14),(63,24),(90,14),(90,78),(63,88),(36,78),(10,88)]),0,3,4,1).G(Ln([(36,14),(36,78)],1.4),2,.6).G(Ln([(63,24),(63,88)],1.4),2,.6);i.G(Ln(sp_([(20,74),(30,58),(46,60),(54,44),(70,44)]),2.4),2.,.5);A(i.L(P(sp([(74,26),(82,34),(74,50),(66,34)])),5,5,6,2).L(El(74,34,2.6,2.6),10,2.5,2,1))
    # 문: 홍살문
    i=Ic().L(P(rc(20,24,9,70)),2,4.5,8).L(P(rc(71,24,9,70)),2,4.5,8);[i.L(P([(x,33),(x,12),(x+2,6),(x+4,12),(x+4,33)]),2,2,5,1)for x in(27,35,43,53,61,69)];i.L(Rr(10,21,80,7,2),8,3.5,6).L(Rr(14,34,72,6.5,2),8,3.2,6);i.L(El(50,31,8,8),12,5,6,1).L(pm(50,31,5),16,2.4,3);A(U_(i,[Rr(17,88,15,7,2),Rr(68,88,15,7,2)],4,3,7,1))
    # 무기 바꾸기: 엇갈린 환도
    i=Ic()
    for s in(-1,1):
        t=s*.72;i.L(P(rot(sp([(46.5,64),(46.2,30),(47,10),(50,-1),(54,9),(54.4,30),(53.6,64)]),t)),1 if s<0 else 7,3.6,5,1).G(Ln(rot([(51.8,12),(51.6,60)],t),1.),1.1,.35).L(P(rot(sp([(38,64),(50,61),(62,64),(62,69),(50,71),(38,69)]),t)),4 if s<0 else 10,3.4,6).L(P(rot(rc(46.4,70,7.2,24),t)),2 if s<0 else 8,3.6,6);[i.G(Ln(rot([(46,y),(54,y+3)],t),1.3),1.2,.35)for y in(74,79,84)];i.L(P(rot(sp([(45,92),(55,92),(56,98),(50,101),(44,98)]),t)),3 if s<0 else 9,3,6)
    A(i)
    # 저절로: 도는 화살 속의 칼
    i=Ic().L(U(Ln(arc(50,50,39,-65,75),7),Ln(arc(50,50,39,115,255),7)),0,3.5,6)
    for a in(75,255):q=np.radians(a);cx,cy=50+39*np.cos(q),50+39*np.sin(q);tx,ty=-np.sin(q),np.cos(q);nx,ny=np.cos(q),np.sin(q);i.L(P([(cx+tx*15,cy+ty*15),(cx+nx*11-tx*3,cy+ny*11-ty*3),(cx-nx*11-tx*3,cy-ny*11-ty*3)]),2,5,7)
    A(i.L(P(sp([(46,60),(46,30),(50,13),(54,30),(54,60)])),3,3.6,6,1).G(Ln([(50,22),(50,58)],1.1),1.2,.35).L(Rr(36,59,28,6,3),6,3,6).L(Rr(46.5,64,7,17,2),4,3.4,6).L(El(50,83,5,4.5),5,4,6))
    # 쓰기: 손
    i=Ic();[i.L(Ln(q,w),0 if n<4 else 3,w/2,w*.62)for n,(q,w)in enumerate((([(30,58),(20,28)],10.5),([(41,52),(37,14)],11.5),([(53,52),(55,10)],12),([(64,55),(72,19)],11),([(68,74),(90,50)],12.5)))];i.L(P(sp([(27,55),(38,49),(52,48),(68,52),(74,64),(70,80),(63,95),(38,95),(29,78)])),2,14,10);[i.G(Ln(sp_(q),1.3),1.3,.5)for q in([(33,64),(46,61),(62,66)],[(34,73),(47,71),(56,80)],[(66,62),(56,72),(54,90)])];A(i.L(P(rc(35,88,31,9)),9,3.5,5,1))
    # 더 보기: 아홉 못
    i=Ic();[i.L(Rr(8+31*a,8+31*b,23,23,6),0,5,6).L(pm(19.5+31*a,19.5+31*b,8),4,4,4,1 if(a+b)%2 else 0)for a in range(3)for b in range(3)];A(i)
    # 단추 자리: 붓
    t=.72;i=Ic().L(P(rot(rc(45.5,-6,9,62),t)),0,4.5,8);[i.G(P(rot(rc(45,y,10,1.6),t)),1.6,.4)for y in(6,24,42)];i.L(P(rot(sp([(43.5,54),(56.5,54),(56.5,64),(43.5,64)]),t)),3,5,8,1).L(P(rot(sp([(44,64),(56,64),(58.5,76),(55,90),(50,106),(45,90),(41.5,76)]),t)),1,7,9,2);[i.G(Ln(rot([(50+q,68),(50+q*.7,92)],t),.9),1.,.4)for q in(-4,0,4)];A(i.L(Ln(rot([(50,-6),(50,-12)],t),4),1,2,4,1))
    # 뛰기: 태사혜
    i=Ic().L(P(sp([(4,78),(8,86),(30,89),(62,89),(88,86),(95,74),(84,80),(50,82),(20,80)])),0,4,5,1).L(P(sp([(6,76),(6,52),(12,40),(24,42),(32,56),(48,62),(68,58),(84,50),(96,38),(97,54),(92,74),(82,80),(50,82),(18,81)])),3,15,13);i.L(P(sp([(12,40),(24,42),(32,55),(40,60),(33,63),(24,54),(18,47),(11,47)])),12,3,4,1).L(P(sp([(70,58),(84,51),(95,40),(95,54),(90,70),(80,74),(72,68)])),11,5,4,1);A(i.L(P(sp([(24,66),(34,68),(44,72),(34,76),(24,75),(18,70)])),13,3,3).G(Ln(sp_([(8,77),(30,80),(60,80),(88,75)]),1.2),1.3,.4))
    # 능력치 올리기
    A(Ic().L(P([(50,3),(90,47),(68,47),(68,96),(32,96),(32,47),(10,47)]),0,9,10).G(Ln([(50,14),(76,42),(63,42),(63,91),(37,91),(37,42),(24,42)],1.6,1),1.4,.5).L(pm(50,64,14),8,5,5,1).L(El(50,64,4.4,4.4),13,4,4))
    return o
def sp_(q,n=12):   # 열린 선
    q=[q[0]]+list(q)+[q[-1]];q=np.array(q,float);r=[]
    for i in range(1,len(q)-2):
        a,b,c_,d=q[i-1:i+3]
        for t in np.linspace(0,1,n):r.append(tuple(.5*(2*b+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3)))
    return r
def U_(i,F,*a):
    for f in F:i.L(f,*a)
    return i
if go('ico'):
    C=128*Q;I=icons();S=np.zeros((3*C,5*C,3));A=np.zeros((3*C,5*C))
    for n,i in enumerate(I):r,q=n//5*C,n%5*C;S[r:r+C,q:q+C],A[r:r+C,q:q+C]=i.done()
    out(S,A,'p_ico.webp',640,384,91)
if go('dg'):   # 회피: 몸을 굴려 도는 화살
    i=Ic().L(Ln(arc(51,51,31,-215,62),10.5),0,5.5,9);q=np.radians(62);cx,cy=51+31*np.cos(q),51+31*np.sin(q);tx,ty=-np.sin(q),np.cos(q);nx,ny=np.cos(q),np.sin(q);i.L(P([(cx+tx*21,cy+ty*21),(cx+nx*15-tx*3,cy+ny*15-ty*3),(cx-nx*15-tx*3,cy-ny*15-ty*3)]),2,7,8)
    i.L(El(51,51,11.5,11.5),1,11,10,1).L(pm(51,51,6),9,3,3);[i.L(Ln([(a,b),(c_,b)],5),0,2.5,4,1)for a,b,c_ in((3,40,15),(1,54,13),(6,68,18))];c,a=i.done();out(c,a,'p_dg.webp',128,128,92)
