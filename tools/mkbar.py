# 화면 아래 기능바 한 벌(구슬 틀·바 틀·칸·둥근 단추·경험치 홈)을 그림: ui/b_*.webp. 모두 셈으로 만든 것.
# 두드린 놋쇠와 백동, 옻칠한 나무, 자개. 빛은 왼쪽 위 하나. 저장소 맨 위에서 python tools/mkbar.py [이름]
import re,sys
exec(open('tools/mkinv.py',encoding='utf8').read().split('# ── 가죽 ──')[0])   # noise blur sm nrm metal save 를 같이 씀
want=sys.argv[1:];Q=2   # 두 배로 그려 줄임
BR=np.array([.56,.385,.160]);NK=np.array([.50,.505,.49])
def grid(w,h):y,x=np.mgrid[0:h*Q,0:w*Q];return (x+.5)/Q,(y+.5)/Q
def bowls(h,w,c):   # 망치 자국: 겹친 얕은 그릇
    n,m=max(2,h//c),max(2,w//c);py=(np.arange(n)[:,None]+R.random((n,m)));px=(np.arange(m)[None]+R.random((n,m)));y,x=np.mgrid[0:h,0:w];y=y/h*n;x=x/w*m;j=y.astype(int);i=x.astype(int);d=np.full((h,w),9.)
    for a in(-1,0,1):
        for b in(-1,0,1):J,I=j+a,i+b;d=np.minimum(d,(y-py[J%n,I%m]-(J//n)*n)**2+(x-px[J%n,I%m]-(I//m)*m)**2)
    return np.minimum(d,1.2)
def rr(x,y,cx,cy,hw,hh,r):   # 둥근 네모까지 거리(안쪽이 양수)
    a=np.abs(x-cx)-hw+r;b=np.abs(y-cy)-hh+r;return -(np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r)
def scr(h,w,n,L=.2):   # 가는 긁힘
    from PIL import ImageDraw as D;m=Image.new('L',(w,h));d=D.Draw(m)
    for _ in range(n):x,y=R.random()*w,R.random()*h;a=R.normal(-.5,.5);l=R.random()*L*max(w,h);d.line((x,y,x+np.cos(a)*l,y+np.sin(a)*l),int(R.integers(60,230)),1)
    return pblur(np.asarray(m)/255.,.6)
def brass(h,base=BR,ham=0,c=26,dirt=1.,pat=1.,hs=1.):   # h 는 그림 픽셀 단위 높이
    H,W=h.shape;k=max(1,min(H,W)/160);f=noise(H,W,int(26*H/min(H,W)),int(26*W/min(H,W)),3);b=noise(H,W,max(2,int(4*H/min(H,W))),max(2,int(4*W/min(H,W))),5)
    if ham:h=h+ham*bowls(H,W,c)
    s=scr(H,W,int(W*H/5200),.12);h=h-.5*s+.35*f
    q=metal(pblur(h,.7),base*(.78+.42*b[...,None]),.30+.26*f,dirt*.34*sm(.52,.85,b),patina=pat*.55*sm(.60,.82,noise(H,W,max(2,int(6*H/min(H,W))),max(2,int(6*W/min(H,W))),4))*sm(.35,.7,f),hs=hs*.85)
    return np.clip(q,0,None)**.88*1.12+np.array([.55,.42,.24])*s[...,None]*.10
def lacq(h,w,tint=(.058,.036,.030),g=1.,vert=0):   # 옻칠한 나무: 결이 은은히 비치고 위에서 창빛이 미끄러짐
    n=noise(h,w,46,2,5) if not vert else noise(h,w,2,46,5);n2=noise(h,w,130,5,2);b=noise(h,w,3,4,4);y,x=np.mgrid[0:h,0:w];q=x/w*.35+y/h
    c=np.array(tint)*(.55+.75*n+.25*n2+.35*b)[...,None];c+=np.array([.20,.15,.13])*(np.exp(-((q-.20+.05*b)/.13)**2)*.55+np.exp(-((q-1.12)/.10)**2)*.18)[...,None]*g
    s=scr(h,w,int(w*h/9000),.10);c+=np.array([.30,.25,.20])*s[...,None]*.22;return c
def nacre(h,w,c=20):   # 자개: 조각마다 결 방향이 달라 빛깔이 다르고 실금이 있음
    n,m=max(2,h//c),max(2,w//c);py=(np.arange(n)[:,None]+R.random((n,m)));px=(np.arange(m)[None]+R.random((n,m)));o=R.random((n,m));y,x=np.mgrid[0:h,0:w];Y=y/h*n;X=x/w*m;j=Y.astype(int);i=X.astype(int);d1=np.full((h,w),9.);d2=d1.copy();O=np.zeros((h,w))
    for a in(-1,0,1):
        for b in(-1,0,1):J,I=j+a,i+b;d=np.hypot(Y-py[J%n,I%m]-(J//n)*n,X-px[J%n,I%m]-(I//m)*m);k=d<d1;d2=np.where(k,d1,np.minimum(d2,d));O=np.where(k,o[J%n,I%m],O);d1=np.where(k,d,d1)
    f=noise(h,w,14,14,4);p=2*np.pi*(O*.75+f*.85+(x-y)/max(w,h)*.7);r=.5+.5*np.cos(p[...,None]+np.array([0.3,2.3,4.3]));v=.42+.95*np.abs(np.sin(O*9+f*3))**1.6
    c=(.60+.42*r)*np.array([1.,.98,.96])*v[...,None];return c*(1-.7*np.exp(-((d2-d1)/.045)**2))[...,None]
def plum(x,y,cx,cy,r,a=0):   # 매화 다섯 잎: 안쪽 양수(픽셀)
    e=np.full(x.shape,-99.)
    for k in range(5):t=a+k*2*np.pi/5-np.pi/2;e=np.maximum(e,r*.44-np.hypot(x-cx-np.cos(t)*r*.55,y-cy-np.sin(t)*r*.55))
    return e
def leaf(x,y,cx,cy,l,w,a):u=(x-cx)*np.cos(a)+(y-cy)*np.sin(a);v=-(x-cx)*np.sin(a)+(y-cy)*np.cos(a);return w*(1-(u/l)**2)-np.abs(v)
dome=lambda d,r:np.sqrt(np.clip(1-(d/r)**2,0,1))
def over(c,a,m):m=np.clip(m,0,1)[...,None];return c*(1-m)+a*m
def out(c,a,f,w,h,q=90):
    if want and f[2:-5] not in want:return
    a=np.ones(c.shape[:2]) if a is None else a;p=np.concatenate([np.clip(c,0,1)*a[...,None],a[...,None]],-1);p=p.reshape(h,Q,w,Q,4).mean((1,3));A=p[...,3];save(p[...,:3]/np.maximum(A,1e-4)[...,None],f,A,q)
def inlay(c,e,N,wire=1.1):   # 자개를 박고 둘레에 놋쇠 실
    c=over(c,np.array([.01,.008,.006]),sm(-3.2,-1.2,e)*.8);return over(over(c,np.array([.70,.52,.26]),sm(-wire-.5,-wire+.3,e)),N,sm(-.1,.7,e))
go=lambda n:not want or n in want
# ── 구슬 틀: 안지름 118, 바깥 164(css). 네 배보다 조금 작게 3배 ──
if go('ring'):
    S=492;u=3.;x,y=grid(S,S);X,Y=(x-S/2)/u,(y-S/2)/u;r=np.hypot(X,Y);t=np.arctan2(Y,X);n=S*Q;k=u*Q
    h=np.zeros((n,n));o=dome(r-78.4,3.7);h+=3.2*k*o                                  # 바깥 테
    h=np.where((r>74.2)&(r<75.2),-1.0*k,h);h=np.where(r<67.4,k*(1.9*sm(67.4,65.6,r)-2.9*sm(64.2,58.6,r)+.9*np.exp(-((r-59.4)/.8)**2)),h)   # 안쪽 턱
    kn=np.cos(t*60);h=np.where(np.abs(r-65.0)<1.5,h+.55*k*(kn*.5+.5)*dome(r-65.,1.5),h)  # 새김 눈
    M=np.maximum(sm(82.2,81.8,r)*sm(74.5,74.9,r),sm(67.6,67.2,r)*sm(57.3,57.7,r))
    L=lacq(n,n,(.060,.036,.030),.9);rl=np.clip(1-np.abs(r-71)/4.2,0,1);L*=(.35+.95*rl**.5)[...,None];L+=(np.array([.30,.24,.20])*(np.clip(-(X*.55+Y*.83)/r,0,1)**5*np.exp(-((r-72.3)/1.)**2)*.8)[...,None])
    N=nacre(n,n,46)*1.15
    for i in range(8):
        a=np.pi/8+i*np.pi/4;L=inlay(L,plum(X*k,Y*k,np.cos(a)*71*k,np.sin(a)*71*k,4.7*k,a),N);L=over(L,np.array([.80,.60,.25]),sm(1.05,.8,np.hypot(X-np.cos(a)*71,Y-np.sin(a)*71)))
        for s in(-1,1):b=a+s*.135;L=inlay(L,leaf(X*k,Y*k,np.cos(b)*71*k,np.sin(b)*71*k,3.2*k,1.5*k,b+np.pi/2+s*.35),N*.9,.6)
    J=np.full((n,n),-99.);rv=np.zeros((n,n))
    for i in range(4):   # 네 곳 장석: 바깥 테에서 안쪽 테까지 물어 잡음
        a=i*np.pi/2;U=X*np.cos(a)+Y*np.sin(a);V=-X*np.sin(a)+Y*np.cos(a);e=np.maximum(rr(V,U,0,71.5,5.6,10.2,2.2),np.maximum(3.4-np.hypot(np.abs(V)-6.2,U-71.2),3.0-np.hypot(V,U-60.9)));J=np.maximum(J,e)
        for v_,u_,q in((0,71.2,2.1),(-6.2,71.2,1.25),(6.2,71.2,1.25)):rv=np.maximum(rv,dome(np.hypot(V-v_,U-u_),q)*q)
    jm=sm(-.12,.12,J);hj=k*(3.4+1.3*sm(0,1.3,J)-.7*np.exp(-((J-1.9)/.35)**2)+1.1*rv);sh=pblur(np.roll(jm,(int(1.2*k),int(.8*k)),(0,1)),k*.8)
    h=np.where(J>-.1,hj,h);c=over(L*(1-.75*np.clip(sh-jm,0,1))[...,None],brass(h,ham=.9*k*.55,c=int(4.6*k)),np.maximum(M,jm))
    c=over(c,brass(h,NK*.92,pat=.4),np.maximum(sm(.0,.25,rv-.05)*jm,sm(63.9,63.5,r)*sm(57.3,57.7,r)*(1-jm)))
    g=np.clip(1-(57.6-np.hypot(X-2.6,Y-4.2))/13,0,1)**1.7*.86;g=np.maximum(g,np.clip(1-(57.6-r)/7,0,1)**2*.72);gl=sm(57.7,57.3,r)*(J<.0)   # 유리에 드리운 턱 그늘
    a=np.maximum(sm(82.2,81.8,r),0)*(r>=57.3)+gl*(r<57.3)*g;a=np.maximum(a,jm);c=over(c,np.array([.012,.006,.004]),gl*(r<57.4));out(c,np.clip(a,0,1),'b_ring.webp',S,S,90)
# ── 바 틀: 3배, 9칸 나누기 세로 72·가로 108 ──
def frame(W,H,f,rad,lip,tint,g=1.,jang=1,wellin=0,slot=0,q=88,nk=0,line=0,u=3.):
    if not go(f[2:-5]):return
    x,y=grid(W,H);k=u*Q;e=rr(x,y,W/2,H/2,W/2-1.2,H/2-1.2,rad*u)/u;H_,W_=H*Q,W*Q
    h=k*(2.3*dome(e-lip*.5,lip*.52)-1.5*sm(lip,lip+.5,e));h=np.where(e>lip+.7,k*(-1.1+1.0*np.exp(-((e-lip-1.7)/.62)**2)),h);M=sm(0,.35,e)*sm(lip+.45,lip+.1,e);M2=sm(lip+.8,lip+1.1,e)*sm(lip+2.6,lip+2.3,e)
    L=lacq(H_,W_,tint,g)
    dp=np.maximum(np.clip(1-(rr(x-2.*u,y-3.*u,W/2,H/2,W/2,H/2,rad*u)/u-lip-2.4)/(9 if not slot else 13),0,1)**1.6*.85,np.clip(1-(e-lip-2.4)/4,0,1)**2*.6);L*=(1-dp)[...,None]
    if slot:L*=.55
    if line:   # 놋쇠 실: 끊긴 데 없이 한 줄로. 자개 조각은 작게 줄면 어두운 조각이 끊긴 선처럼 보여 쓰지 않음
        w=np.abs(e-lip-5.2);L=over(L,np.array([.012,.008,.006]),sm(1.7,.8,w)*.85);L=over(L,np.array([.86,.64,.30])*(1.12-.34*y/H)[...,None],sm(.80,.45,w))
    c=over(L,brass(h,ham=.5*k,c=int(4.4*k)),M);c=over(c,brass(h,NK if nk else BR*.95,pat=.6),M2)
    if jang:   # 모서리 장석: 귀를 감싼 놋쇠, 못 셋
        px,py=np.minimum(x,W-x)/u,np.minimum(y,H-y)/u;s=jang;J=np.maximum(8.2-np.hypot(px-7.2,py-7.2),np.maximum(rr(px,py,12,3.4,11,5.0,2),rr(px,py,3.4,12,5.0,11,2)))   # 귀퉁이 둥근 판에 두 팔
        for A,B in((px,py),(py,px)):J=np.maximum(J,np.maximum(3.6-np.hypot(A-23.4,B-3.6),2.6-np.hypot(A-20.8,B-8.2)))
        J=np.minimum(J,e)
        rv=np.zeros_like(h)
        for a,b,q_ in((7.8,7.8,2.1),(22.6,4.1,1.3),(4.1,22.6,1.3)):rv=np.maximum(rv,dome(np.hypot(px-a*s,py-b*s),q_*s**.5)*q_*s**.5)
        jm=sm(-.1,.15,J);sh=pblur(np.roll(jm,(int(1.3*k),int(.9*k)),(0,1)),k*.8);c*=(1-.75*np.clip(sh-jm,0,1))[...,None]
        hj=k*(2.0+1.1*sm(0,1.2,J)-.6*np.exp(-((J-1.8)/.35)**2)+1.0*rv);c=over(c,brass(np.where(J>-.2,hj,h),ham=.42*k,c=int(4*k)),jm);c=over(c,brass(hj,NK*.95,pat=.3),sm(.02,.2,rv)*jm)
    out(c,sm(-.1,.25,e),f,W,H,q)
frame(1200,264,'b_panel.webp',11,4.2,(.075,.042,.034),1.15,1.0,line=1)
frame(144,144,'b_slot.webp',7.5,2.9,(.050,.036,.032),.5,0,slot=1,nk=1,q=92)
frame(300,200,'b_plate.webp',9,3.4,(.082,.050,.040),1.1,0,line=1)
frame(300,200,'b_redplate.webp',9,3.4,(.040,.125,.235),1.5,0,line=1)
# ── 둥근 단추 ──
def rnd(S,u,f,tint,lip=4.2,jang=0,joy=0,fl=0,g=.9,q=90):
    if not go(f[2:-5]):return
    x,y=grid(S,S);k=u*Q;n=S*Q;X,Y=(x-S/2)/u,(y-S/2)/u;r=np.hypot(X,Y);t=np.arctan2(Y,X);e=S/2/u-.4-r
    h=k*(2.7*dome(e-lip*.5,lip*.52)-1.6*sm(lip,lip+.5,e));h=np.where(e>lip+.7,k*(-1.0+1.1*np.exp(-((e-lip-1.9)/.75)**2)),h);M=sm(0,.35,e)*sm(lip+.45,lip+.1,e);M2=sm(lip+.8,lip+1.1,e)*sm(lip+3.,lip+2.7,e)
    L=lacq(n,n,tint,g);dp=np.maximum(np.clip(1-(S/2/u-np.hypot(X-2,Y-3)-lip-2.6)/11,0,1)**1.6*.85,np.clip(1-(e-lip-2.8)/4,0,1)**2*.6);L*=(1-dp)[...,None];al=sm(-.1,.25,e)
    if joy:
        N=nacre(n,n,26);L=inlay(L,(.5-np.abs(r-S/2/u*.52))*k,N,.4);al*=1-.45*sm(lip+3,lip+4,e)
        for i in range(4):a=i*np.pi/2;L=inlay(L,leaf(X*k,Y*k,np.cos(a)*S/2/u*.73*k,np.sin(a)*S/2/u*.73*k,6.2*k,2.5*k,a+np.pi/2),N);al=np.maximum(al,sm(-.6,0,leaf(X,Y,np.cos(a)*S/2/u*.73,np.sin(a)*S/2/u*.73,6.2,2.5,a+np.pi/2)))
    if fl:N=nacre(n,n,30);p=plum(X*k,Y*k,0,0,fl*k);L=inlay(L,p,N,1.6)
    c=over(L,brass(h,ham=.5*k,c=int(4.6*k)),M);c=over(c,brass(h,NK,pat=.5),M2)
    if fl:d=np.hypot(X,Y);c=over(c,brass(k*2*dome(d,fl*.22)),sm(fl*.24,fl*.2,d))
    if jang:
        J=np.full((n,n),-99.);rv=np.zeros((n,n))
        for i in range(4):a=i*np.pi/2+np.pi/4;U=e*0+X*np.cos(a)+Y*np.sin(a)-(S/2/u-.4);V=-X*np.sin(a)+Y*np.cos(a);J=np.maximum(J,np.minimum(e,np.maximum(3.9-np.hypot(V,U+3.4),np.maximum(3.-np.hypot(np.abs(V)-4.6,U+2.6),2.2-np.hypot(V,U+7.6)))));rv=np.maximum(rv,dome(np.hypot(V,U+3.5),1.8)*1.8)
        jm=sm(-.1,.15,J);sh=pblur(np.roll(jm,(int(1.2*k),int(.8*k)),(0,1)),k*.8);c*=(1-.7*np.clip(sh-jm,0,1))[...,None];hj=k*(2.6+1.1*sm(0,1.1,J)+1.0*rv);c=over(c,brass(np.where(J>-.2,hj,h),ham=.4*k,c=int(4*k)),jm);c=over(c,brass(hj,NK,pat=.3),sm(.02,.2,rv)*jm)
    out(c,al,f,S,S,q)
rnd(216,3.4,'b_round.webp',(.055,.038,.034),4.0);rnd(288,3.4,'b_attack.webp',(.040,.115,.215),4.6,jang=1,g=1.4);rnd(320,2.7,'b_joy.webp',(.050,.036,.032),4.4,jang=1,joy=1);rnd(160,2.9,'b_knob.webp',(.060,.040,.034),4.0,fl=13)
# ── 홈: 경험치 줄(3배, 480x48, 귀 가로 48·세로 15)과 휴대전화 피·마나 대롱(4배, 가운데 뚫림) ──
def tube(W,H,f,u,lip,cap,hole,q=90):
    if not go(f[2:-5]):return
    x,y=grid(W,H);k=u*Q;r=H/2/u;e=rr(x,y,W/2,H/2,W/2-.8,H/2-.8,H/2-.8)/u;px=np.minimum(x,W-x)/u;i=np.minimum(e-lip,px-cap)
    ie=rr(x,y,W/2,H/2,W/2-cap*u,H/2-lip*u-.8,(r-lip)*u)/u
    h=k*(1.5*lip*.5*dome(np.minimum(e,lip)-lip*.5,lip*.55)+ (e>lip)*.2);cp=px<cap+r*.55;h=np.where(cp,k*(1.0*sm(0,1.5,e)+.9*sm(0,1.2,-ie)-.6*np.exp(-((px-cap*.86)/.5)**2)),h);rv=dome(np.hypot(px-cap*.42,(y-H/2)/u),1.5)*1.5 if cap>4 else e*0;h+=k*rv
    M=sm(-.1,.25,e)*sm(.12,-.12,ie);c=brass(h,ham=.3*k,c=int(3.6*k));c=over(c,brass(h,NK,pat=.3),sm(.02,.2,rv))
    g=np.maximum(np.clip(1-ie/(2.6 if hole else 2.2)-(y-H/2)/H*.9,0,1)**1.3*.8,np.clip(1-ie/1.4,0,1)*.6);y1=y/H
    if hole:a=np.maximum(M,(ie>-.1)*g*.9);c=over(c,np.array([.01,.005,.004]),1-M)
    else:a=sm(-.1,.25,e);w=lacq(H*Q,W*Q,(.040,.028,.024),.4)*(1-g[...,None]);c=over(w,c,M)
    out(c,np.clip(a,0,1),f,W,H,q)
tube(480,48,'b_xp.webp',3.,2.6,4.6,0);tube(480,104,'b_tube.webp',4.,2.6,6.,1)
