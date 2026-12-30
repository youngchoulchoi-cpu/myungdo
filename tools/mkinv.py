# 가방·조화의 함 그림을 그림(모두 셈으로 만든 것): ui/i_*.webp. 저장소 맨 위에서 python tools/mkinv.py
# i_lea 가죽 바탕, i_cell 눌린 칸(4x4), i_slot 장비 벽감, i_tag 가방 번호표, i_lock 자물쇠 장석,
# i_box 함 테두리, i_lid 함 뚜껑, i_glow 뚜껑 무늬 빛, i_in 뚜껑 안쪽, i_cc/i_cn 바닥에 놓인 함의 색·결
import numpy as np,sys
from PIL import Image,ImageDraw
R=np.random.default_rng(11)
def noise(h,w,fy,fx,o=5):
    a=np.zeros((h,w));y,x=np.mgrid[0:h,0:w];y=y/h;x=x/w
    for k in range(o):
        g=R.random((max(1,int(fy*2**k)),max(1,int(fx*2**k))));H,W=g.shape;u,v=x*W,y*H;i,j=u.astype(int),v.astype(int);s,t=u-i,v-j;s=s*s*(3-2*s);t=t*t*(3-2*t)
        q=lambda b,c:g[b%H,c%W];a+=((q(j,i)*(1-s)+q(j,i+1)*s)*(1-t)+(q(j+1,i)*(1-s)+q(j+1,i+1)*s)*t)*.5**k
    return (a-a.min())/(a.max()-a.min())
def blur(a,s):
    h,w=a.shape;fy=np.fft.fftfreq(h)[:,None];fx=np.fft.rfftfreq(w)[None];return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(fy**2+fx**2)),s=(h,w))
def pblur(a,s):
    p=int(s*3)+2;return blur(np.pad(a,p,mode='edge'),s)[p:-p,p:-p]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def nrm(h,wrap=0):
    if wrap:gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2
    else:gy,gx=np.gradient(h)
    n=np.stack([-gx,-gy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)
LD=np.array([-.42,-.62,.66]);HV=LD+[0,0,1];HV=HV/np.linalg.norm(HV)
def save(c,f,a=None,q=90):
    im=(np.clip(c,0,1)*255+R.random(c.shape[:2]+(1,))-.5).clip(0,255).astype('uint8');m=Image.fromarray(im)
    if a is not None:m.putalpha(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')))
    m.save('ui/'+f,quality=q,method=6);import os;print(f,m.size,os.path.getsize('ui/'+f)//1024,'KB')
def worley(h,w,n,wrap=1):
    # 가죽 알갱이: 가장 가까운 두 점까지 거리의 차
    c=h//n;py=(np.arange(n)[:,None]+R.random((n,n)))*c;px=(np.arange(n)[None]+R.random((n,n)))*c;y,x=np.mgrid[0:h,0:w];j=y//c;i=x//c;d1=np.full((h,w),1e9);d2=d1.copy()
    for a in(-1,0,1):
        for b in(-1,0,1):
            J=(j+a);I=(i+b);yy=py[J%n,I%n]+(J//n)*n*c;xx=px[J%n,I%n]+(I//n)*n*c;d=np.hypot(y-yy,x-xx);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
    return d2-d1
def metal(h,base,ro,grime,patina=None,wear=1.,hs=1.,env=1.):
    """높이로 금속을 칠함. 둘레를 비추는 하늘빛(창 하나, 긴 띠 하나, 어두운 땅)을 되비침"""
    n=nrm(h*hs);r=2*n[...,2:3]*n-np.array([0,0,1.]);ry=-r[...,1];rx=r[...,0];ro=np.clip(ro,.06,1)
    s=.05+.5*ro;E=.10+.34*sm(-.35-s,.95+s,ry)+1.15*sm(.36-s,.52+s,ry)*(1-sm(.60-s,.84+s,ry))*sm(-.9,.2,.5-rx)*(1-.55*ro)+.42*np.exp(-((rx+.62)/(.13+s*.6))**2)+.18*np.exp(-((rx-.7)/(.1+s*.5))**2)
    H_,W_=h.shape;yy,xx=np.mgrid[0:H_,0:W_];q=xx/W_*.62+yy/H_;E=E+np.clip(n[...,2],0,1)**8*(.30*np.exp(-((q-.42)/.30)**2)+.16*np.exp(-((q-1.22)/.16)**2))  # 평평한 면에 비친 창빛
    d=np.clip(n@LD,0,1);sp=np.clip(n@HV,0,1)**(4+90*(1-ro)**2)*(1.25-ro)
    cav=np.clip((pblur(h,5)-h)*.35,0,1);ed=np.clip((h-pblur(h,2.2))*.9,0,1)*wear
    c=base*(E[...,None]*env*1.25+.28*d[...,None]);c=c+(np.array([1,.93,.8])*sp[...,None]*.55)
    hi=np.clip(base*1.5+.16,0,1)*(.30+.95*E[...,None]);c=c*(1-ed[...,None])+hi*ed[...,None]
    g=np.clip(cav*1.5+grime,0,1)[...,None];c=c*(1-.80*g)+np.array([.030,.022,.014])*g*.5
    if patina is not None:
        p=np.clip(patina,0,1)[...,None];pc=np.array([.16,.36,.30])*(.30+.75*d[...,None]);c=c*(1-p)+pc*p
    return c
# ── 가죽 ──
def leather(n=512):
    w=worley(n,n,46);w2=worley(n,n,22);big=noise(n,n,3,3,5);f=noise(n,n,90,90,2);cr=np.abs(noise(n,n,5,7,5)-.5);cr=np.exp(-(cr/.012)**2)*sm(.45,.75,noise(n,n,3,2,3))
    h=1.5*np.minimum(w,3.2)/3.2+.7*np.minimum(w2,5)/5+.35*f-1.5*cr;h=blur(h,.7);N=nrm(h*1.15,1);d=np.clip(N@LD,0,1);s=np.clip(N@HV,0,1)**26
    b=.62+.62*big;c=np.array([.205,.115,.066])*b[...,None]*(.30+1.05*d[...,None]);c+=np.array([.62,.47,.34])*s[...,None]*(.055+.085*sm(.4,.8,big))[...,None];c*=(1-.5*cr[...,None]);return c
if '--cube' in sys.argv:save=lambda *a,**k:None  # 바닥 함 그림만 다시
save(leather(),'i_lea.webp',q=86)
# ── 눌린 칸 4x4 ──
n=80;H=n*4;y,x=np.mgrid[0:H,0:H]+.5;cx=(x%n)-n/2;cy=(y%n)-n/2
qx=np.abs(cx)-n/2+9;qy=np.abs(cy)-n/2+9;e=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-7)  # 안쪽 양수
g=worley(H,H,60);f=noise(H,H,70,70,2);big=noise(H,H,4,4,4);nap=noise(H,H,120,18,2)
h=-5.0*sm(-1.2,5,e)+.55*np.minimum(g,2.6)/2.6*(e<1)+.30*nap*(e>2)+.18*f+.8*sm(6,40,e);h=blur(h,.6);N=nrm(h,1);d=np.clip(N@LD,0,1);s=np.clip(N@HV,0,1)**22
ins=sm(-.5,1.5,e)[...,None];rim=np.array([.165,.098,.056])*(.7+.5*big[...,None])*(.3+1.15*d[...,None])+np.array([.8,.62,.42])*s[...,None]*.16
vel=np.array([.128,.086,.070])*(.65+.35*nap[...,None]+.35*big[...,None])*(.35+.95*d[...,None])
top=np.clip(1-(cy+n/2-2)/26,0,1)**1.4*.78;lf=np.clip(1-(cx+n/2-2)/17,0,1)**1.4*.45;vel*=(1-np.maximum(top,lf))[...,None];vel+=np.array([.10,.065,.045])*np.exp(-((n/2-2.5-cy)/1.4)**2)[...,None]*.5
c=rim*(1-ins)+vel*ins;save(c,'i_cell.webp',q=88)
# ── 장비 벽감(9칸 나누기 192, 귀 40) ──
S=192;y,x=np.mgrid[0:S,0:S]+.5
def rr(x,y,cx,cy,hw,hh,r):
    a=np.abs(x-cx)-hw+r;b=np.abs(y-cy)-hh+r;return -(np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r)
e=rr(x,y,96,96,94,94,9);fi=noise(S,S,50,50,3);br=noise(S,S,4,4,5)
h=3.4*sm(0,3.5,e)-1.1*np.exp(-((e-6)/1.2)**2)-6*sm(9.5,13,e)+.25*fi
for px_,py_ in[(13,13),(179,13),(13,179),(179,179)]:
    dd=np.hypot(x-px_,y-py_);pl=np.clip(17-dd,0,99);h=np.maximum(h,(3.2*sm(0,2,17-dd)+2.4*np.sqrt(np.clip(1-(dd/6)**2,0,1))-1.*np.exp(-((dd-9)/1.)**2)+.2*fi)*(dd<17.5)-9*(dd>=17.5))
m=np.maximum(sm(10.8,9.6,e),0);
for px_,py_ in[(13,13),(179,13),(13,179),(179,179)]:m=np.maximum(m,sm(17.6,16.4,np.hypot(x-px_,y-py_)))
mc=metal(pblur(h,.5),np.array([.52,.37,.17])*(.8+.35*br[...,None]),.34+.3*fi,.30*sm(.5,.8,br),patina=.35*sm(.66,.85,br)*sm(.4,.7,fi),hs=.9)
nap=noise(S,S,90,14,3);iy=(y-11)/170;ix=(x-11)/170;v=np.array([.140,.088,.074])*(.6+.5*nap[...,None]);sh=1-np.maximum(np.clip(1-iy*170/52,0,1)**1.3*.86,np.clip(1-ix*170/34,0,1)**1.4*.6);sh*=1-.35*np.clip(1-(1-ix)*170/20,0,1)**1.5;v=v*sh[...,None]*(1.25-.35*np.abs(ix-.5)*2)[...,None];v+=np.array([.13,.085,.055])*(np.exp(-((1-iy)*170/2.2)**2)*.7)[...,None]
c=v*(1-m[...,None])+mc*m[...,None];save(c,'i_slot.webp',np.clip(e+.5,0,1),90)
# ── 가방 번호표: 가죽 끈에 놋쇠 테 ──
W,H=224,96;y,x=np.mgrid[0:H,0:W]+.5;e=rr(x,y,W/2,H/2+4,W/2-3,H/2-6,16);g=worley(W,W,30)[:H];fi=noise(H,W,30,70,3);br=noise(H,W,3,6,4)
h=2.6*sm(0,3,e)-2.2*sm(8,11,e)+3.2*sm(12,24,e)+.8*np.minimum(g,3)/3*(e>11);st=np.zeros((H,W));q=e-17
t=np.where(np.abs(y-H/2-4)>np.abs(x-W/2)*(H/W),x,y);st=np.exp(-(q/1.6)**2)*(((t%13)<8.5))
h=pblur(h+1.5*st,.6);N=nrm(h);d=np.clip(N@LD,0,1);s=np.clip(N@HV,0,1)**18
lc=np.array([.20,.105,.055])*(.65+.6*br[...,None])*(.28+1.05*d[...,None])+np.array([.9,.7,.5])*s[...,None]*.10;lc=lc*(1-st[...,None])+np.array([.62,.50,.33])*(.3+.8*d[...,None])*st[...,None]
mm=sm(10.5,9,e)[...,None];mc=metal(h,np.array([.55,.39,.18])*(.8+.35*br[...,None]),.3+.35*fi,.25*sm(.5,.8,br));save(lc*(1-mm)+mc*mm,'i_tag.webp',np.clip(e+.5,0,1),90)
# ── 그림판 도우미: 반쪽을 그려 좌우로 뒤집음 ──
class Pad:
    def __init__(s,W,H,k=3):s.W,s.H,s.k=W,H,k;s.im=Image.new('L',(W*k,H*k));s.d=ImageDraw.Draw(s.im)
    def P(s,pts,v=255):s.d.polygon([(x*s.k,y*s.k) for x,y in pts],fill=v)
    def E(s,cx,cy,rx,ry=None,v=255):ry=ry or rx;s.d.ellipse([(cx-rx)*s.k,(cy-ry)*s.k,(cx+rx)*s.k,(cy+ry)*s.k],fill=v)
    def Li(s,pts,w,v=255):
        s.d.line([(x*s.k,y*s.k) for x,y in pts],fill=v,width=int(w*s.k),joint='curve')
        for x,y in(pts[0],pts[-1]):s.E(x,y,w/2,v=v)
    def out(s,mir=0):
        a=np.asarray(s.im.resize((s.W,s.H),Image.LANCZOS),float)/255
        return np.maximum(a,a[:,::-1]) if mir else a
def bez(p,n=26):
    p=np.array(p,float);t=np.linspace(0,1,n)[:,None]
    while len(p)>1 and p.ndim==2:p=np.stack([p]*n) if 0 else p;break
    q=[np.repeat(a[None],n,0) for a in p]
    while len(q)>1:q=[q[i]*(1-t)+q[i+1]*t for i in range(len(q)-1)]
    return [tuple(v) for v in q[0]]
def spiral(cx,cy,r,turn,a0,dirn=1,n=60):
    return [(cx+r*(1-t)*np.cos(a0+dirn*turn*2*np.pi*t),cy+r*(1-t)*np.sin(a0+dirn*turn*2*np.pi*t)) for t in np.linspace(0,.9,n)]
def dome(m,s=6,p=.6):
    # 도려낸 모양을 둥글게 부풀림
    return (np.clip(pblur(m,s)*2-1,0,1)**p+.35*np.clip(pblur(m,1.2)*2-1,0,1))*m
# ── 도깨비 얼굴(귀면): 지름 1 짜리를 d 크기로 ──
def face(W,H,cx,cy,d):
    u=d/2;X=lambda a:cx-a*u;Y=lambda b:cy+b*u;m=lambda L:[(X(a),Y(b)) for a,b in L];hh=np.zeros((H,W))
    def lay(f,hgt,s,p=.6):
        nonlocal hh;P=Pad(W,H);f(P);a=P.out();
        # 가운데를 기준으로 반쪽을 뒤집어 더함
        k=int(round(2*cx));b=np.zeros_like(a)
        for i in range(W):
            j=k-1-i
            if 0<=j<W:b[:,i]=a[:,j]
        a=np.maximum(a,b);g=dome(a,s*u/100,p)*hgt*u/100;hh=np.where(a>.02,np.maximum(hh*(1-a)+hh*a,hh+g),hh)
    # 얼굴 바탕, 갈기
    lay(lambda P:P.P(m([(0,-.72),(.40,-.70),(.68,-.44),(.78,-.05),(.72,.34),(.50,.66),(.22,.80),(0,.82)])),15,16)
    def mane(P):
        for a in np.linspace(-.15,1.05,6):
            t=np.pi*(.02+a*.62);x0,y0=.72*np.sin(t),-.72*np.cos(t)*1.02+.03;P.Li([(X(p),Y(q)) for p,q in spiral(x0+.14*np.sin(t),y0-.13*np.cos(t),.17,1.25,t+1.8)],u*.055)
    lay(mane,8,3)
    lay(lambda P:P.P(m([(.24,-.66),(.34,-.86),(.40,-1.06),(.62,-1.12),(.56,-.90),(.50,-.62)])),13,6)          # 뿔
    lay(lambda P:P.P(m(bez([(.08,-.26),(.20,-.62),(.55,-.60),(.74,-.36)])+bez([(.70,-.26),(.50,-.40),(.26,-.38),(.12,-.14)]))),15,6)  # 눈썹
    lay(lambda P:P.E(X(.36),Y(-.13),u*.215,u*.185),11,8)
    lay(lambda P:P.P(m([(0,-.34),(.07,-.30),(.09,-.05),(.24,.10),(.27,.22),(.18,.29),(0,.30)])),19,7)          # 코
    lay(lambda P:P.P(m(bez([(.30,.12),(.50,.06),(.70,.14),(.66,.34)])+bez([(.60,.42),(.50,.24),(.38,.26),(.28,.30)]))),9,6)   # 볼
    lay(lambda P:P.P(m([(0,.34),(.30,.35),(.56,.30),(.64,.42),(.50,.52),(.24,.48),(0,.47)])),9,5)              # 윗입술
    lay(lambda P:P.P(m([(0,.70),(.28,.69),(.50,.58),(.54,.66),(.34,.80),(0,.83)])),8,5)
    # 파낸 입·눈동자
    P=Pad(W,H);P.P(m([(-.02,.48),(.24,.49),(.50,.52),(.46,.60),(.26,.68),(-.02,.69)]));a=P.out();k=int(round(2*cx));b=np.zeros_like(a)
    for i in range(W):
        j=k-1-i
        if 0<=j<W:b[:,i]=a[:,j]
    mo=np.maximum(a,b);hh=hh*(1-mo)+(-3*u/100)*mo
    lay(lambda P:[P.P(m([(q-.055,.47),(q+.055,.47),(q+.04,.565),(q-.04,.565)])) for q in(.06,.19)],16,3)
    lay(lambda P:P.P(m([(.27,.47),(.43,.49),(.40,.62),(.345,.735),(.30,.62)])),22,4)                            # 송곳니
    P=Pad(W,H);P.E(X(.34),Y(-.11),u*.085);a=P.out();b=np.zeros_like(a)
    for i in range(W):
        j=k-1-i
        if 0<=j<W:b[:,i]=a[:,j]
    ey=np.maximum(a,b);ring=np.clip(pblur(ey,1.5)*2,0,1)-ey;hh+=-4*u/100*ey+1.5*u/100*np.clip(ring,0,1);return hh,ey,mo
TRI=[(1,1,1),(1,1,0),(1,0,1),(1,0,0),(0,0,0),(0,0,1),(0,1,0),(0,1,1)]
def lid(W,H,sc=1.):
    y,x=np.mgrid[0:H,0:W]+.5;cx,cy=W/2,H/2;U=W/480;e=rr(x,y,cx,cy,W/2-1,H/2-1,16*U);fi=noise(H,W,W//7,W//7,3);br=noise(H,W,4,3,5)
    h=6*U*sm(0,7*U,e)-3.2*U*sm(13*U,17*U,e)+3.2*U*sm(48*U,52*U,e)-4*U*sm(58*U,63*U,e)
    inl=np.zeros((H,W))
    # 테두리 띠: 물결 구름이 이어짐
    P=Pad(W,H);r0=33*U;st=34*U
    def band(x0,y0,x1,y1):
        L=np.hypot(x1-x0,y1-y0);k=int(round(L/st));ux,uy=(x1-x0)/L,(y1-y0)/L
        for i in range(k):
            t=(i+.5)/k*L;px,py=x0+ux*t,y0+uy*t;a=np.arctan2(uy,ux);P.Li(spiral(px,py,12.5*U,1.35,a+np.pi,1),2.7*U);P.Li([(px-ux*12.5*U,py-uy*12.5*U),(px-ux*17*U+uy*7*U,py-uy*17*U-ux*7*U)],2.7*U)
    band(r0+14*U,r0,W-r0-14*U,r0);band(W-r0,r0+14*U,W-r0,H-r0-14*U);band(W-r0-14*U,H-r0,r0+14*U,H-r0);band(r0,H-r0-14*U,r0,r0+14*U);b=P.out();h+=3.4*U*np.clip(pblur(b,1.1*U)*1.3,0,1);inl=np.maximum(inl,b)
    # 가운데 둥근 판과 팔괘
    D=np.hypot(x-cx,y-cy);r1=128*U;h+=3.5*U*sm(r1+34*U,r1+30*U,D)-2.6*U*sm(r1+25*U,r1+22*U,D)+4.5*U*sm(r1-14*U,r1-18*U,D)-3.8*U*sm(r1-24*U,r1-28*U,D)
    P=Pad(W,H)
    for i,t in enumerate(TRI):
        a=-np.pi/2+i*np.pi/4
        for j,v in enumerate(t):
            rr_=r1+(13-j*9.2)*U;hw=21*U
            for s0,s1 in([(-1,1)] if v else[(-1,-.16),(.16,1)]):
                pts=[(cx+rr_*np.cos(a)-np.sin(a)*q*hw,cy+rr_*np.sin(a)+np.cos(a)*q*hw) for q in(s0,s1)];P.Li(pts,4.4*U)
    t8=P.out();h+=2.6*U*np.clip(pblur(t8,.9*U)*1.2,0,1);inl=np.maximum(inl,t8)
    f,ey,mo=face(W,H,cx,cy+4*U,186*U);h+=f
    # 네 귀 구름과 못, 위아래 덩굴
    P=Pad(W,H)
    for sx in(-1,1):
        for sy in(-1,1):
            X0=cx+sx*(W/2-104*U);Y0=cy+sy*(H/2-104*U)
            for dx,dy,r_,a in[(0,0,27,0),(34,-4,18,1),(-4,34,18,2),(-20,-20,17,3)]:P.Li(spiral(X0-sx*dx*U,Y0-sy*dy*U,r_*U,1.5,[.8,0,1.57,3.9][a] if sx*sy>0 else np.pi-[.8,0,1.57,3.9][a],sx*sy),5*U)
    for sy in(-1,1):
        Y0=cy+sy*(H/2-98*U)
        for sx in(-1,1):P.Li(spiral(cx+sx*22*U,Y0,20*U,1.4,np.pi if sx>0 else 0,sx*sy),4.6*U)
        P.E(cx,Y0+sy*14*U,7*U)
    cl=P.out();h+=7*U*np.clip(pblur(cl,1.8*U)*1.25,0,1)**.8
    for px,py in[(24,24),(W/U-24,24),(24,H/U-24),(W/U-24,H/U-24),(24,H/U/2),(W/U-24,H/U/2),(W/U/2,18),(W/U/2,H/U-18)]:
        dd=np.hypot(x-px*U,y-py*U)/(12*U);h=np.where(dd<1,h*.3+(9*U)*np.sqrt(np.clip(1-dd**2,0,1))+3*U,h);h-=2.2*U*np.exp(-((dd-1.12)/.1)**2);inl*=(dd>1.15)
    # 두드린 자국과 흠집
    ham=worley(max(W,H),max(W,H),26)[:H,:W];h+=.16*U*np.minimum(ham,12)/12+.30*U*fi
    P=Pad(W,H,2)
    for _ in range(46):
        a=R.random()*np.pi;l=(10+R.random()*70)*U;X0,Y0=R.random()*W,R.random()*H;P.Li([(X0,Y0),(X0+np.cos(a)*l,Y0+np.sin(a)*l)],.7*U,int(90+R.random()*160))
    h-=.55*U*P.out();return pblur(h,.55*U),inl,ey,e,fi,br,t8,cl
def paint(h,inl,ey,fi,br,U,hs):
    base=np.array([.47,.30,.135])*(.78+.45*br[...,None]);si=np.array([.56,.57,.55])*(.8+.25*fi[...,None]);k=np.clip(inl*1.1,0,1)[...,None];base=base*(1-k)+si*k;go=np.clip(ey*1.2,0,1)[...,None];base=base*(1-go)+np.array([.80,.58,.22])*go
    cav=np.clip((pblur(h,7*U)-h)*.16/U,0,1);pat=np.clip(cav*1.5+.35*sm(.62,.86,br),0,1)*sm(.34,.62,fi*.5+br*.5)*.8*(1-k[...,0]*.8)
    return metal(h,base,.26+.34*fi+.12*br-.06*k[...,0],.22*sm(.45,.85,1-br),patina=pat,hs=hs/U,wear=1.1)
def cube():
    W,H=480,640;h,inl,ey,e,fi,br,t8,cl=lid(W,H);c=paint(h,inl,ey,fi,br,1,.62);v=1.08-.30*np.hypot((np.mgrid[0:H,0:W][1]-W*.38)/W,(np.mgrid[0:H,0:W][0]-H*.3)/H);save(c*v[...,None],'i_lid.webp',np.clip(e+.5,0,1),92)
    a=np.clip(inl+ey*1.2+cl*.45,0,1);gl=np.clip(a+pblur(a,3)*.9+pblur(a,11)*.8,0,1);save(np.ones((H,W,3))*np.array([1,.86,.52])*(.7+.3*a[...,None])+np.array([0,.1,.4])*a[...,None],'i_glow.webp',gl,80)
    # 바닥에 놓이는 함: 정사각 판의 색과 결
    W=H=256;h,inl,ey,e,fi,br,t8,cl=lid(480,480);c=np.array([.47,.30,.135])*(.78+.45*br[...,None]);k=np.clip(inl*1.1,0,1)[...,None];c=c*(1-k)+np.array([.70,.70,.66])*k;g=np.clip(ey,0,1)[...,None];c=c*(1-g)+np.array([.85,.6,.22])*g;cav=np.clip((pblur(h,7)-h)*.16,0,1)[...,None];pt=(cav*sm(.35,.6,fi*.5+br*.5)[...,None]);c=c*(1-.72*cav)+np.array([.12,.27,.22])*pt*.55;ed=np.clip((h-pblur(h,2.2))*.5,0,1)[...,None];c=c*(1-ed)+np.clip(c*1.7+.08,0,1)*ed
    im=Image.fromarray((np.clip(c,0,1)**(1/1.12)*255).astype('uint8')).resize((256,256),Image.LANCZOS);im.save('ui/i_cc.webp',quality=88);n=nrm(h*.62);im=Image.fromarray(((n*np.array([1,-1,1])*.5+.5)*255).astype('uint8')).resize((256,256),Image.LANCZOS);im.save('ui/i_cn.webp',quality=90)
    # 열린 함: 바깥 5x6 칸(칸 하나 128), 안쪽 3x4
    k=128;W,H=5*k,6*k;y,x=np.mgrid[0:H,0:W]+.5;e=rr(x,y,W/2,H/2,W/2-2,H/2-2,16);i_=rr(x,y,W/2,H/2,1.5*k,2*k,5);fi=noise(H,W,80,70,3);br=noise(H,W,4,3,5)
    h=8*sm(0,9,e)-3*sm(17,21,e)+3*sm(66,70,e)-2.4*np.exp(-((e-78)/2.2)**2);P=Pad(W,H);st=46
    def band(x0,y0,x1,y1):
        L=np.hypot(x1-x0,y1-y0);n=int(round(L/st));ux,uy=(x1-x0)/L,(y1-y0)/L;a=np.arctan2(uy,ux)
        for q in range(n):
            t=(q+.5)/n*L;px,py=x0+ux*t,y0+uy*t;P.Li(spiral(px,py,17,1.45,a+np.pi,1),3.6);P.Li([(px-ux*17,py-uy*17),(px-ux*23+uy*10,py-uy*23-ux*10)],3.6)
    r=44;band(r+34,r,W-r-34,r);band(W-r,r+34,W-r,H-r-34);band(W-r-34,H-r,r+34,H-r);band(r,H-r-34,r,r+34);inl=P.out();h+=3.6*np.clip(pblur(inl,1.3)*1.3,0,1)
    for px in(36,W-36):
        for py in(36,H-36):
            dd=np.hypot(x-px,y-py)/21;h=np.where(dd<1,4+15*np.sqrt(np.clip(1-dd**2,0,1)),h);h-=3*np.exp(-((dd-1.12)/.09)**2);inl*=(dd>1.2)
    ham=worley(H,H,26)[:,:W];h+=.2*np.minimum(ham,12)/12+.35*fi;h=pblur(h,.7);c=paint(h,inl,np.zeros((H,W)),fi,br,1.25,.62)
    # 안벽: 테두리에서 34 만큼 비스듬히 내려감. 위쪽 벽은 그늘, 아래쪽 벽은 빛
    wl=sm(-40,-38,i_)*(1-sm(-1,1,i_));up=np.clip((H/2-y)/(2*k),-1.3,1.3);side=np.abs(x-W/2)-1.5*k>np.abs(y-H/2)-2*k;lt=np.where(side,np.where(x>W/2,.85,.42),np.where(y>H/2,1.15,.20));w=np.array([.34,.215,.10])*(.75+.5*br[...,None])*lt[...,None]*(.45+.55*np.clip(-i_/38,0,1))[...,None];c=c*(1-wl[...,None])+w*wl[...,None];c*=(1-.75*np.exp(-((i_+39)/2.4)**2))[...,None]
    c*=(1-sm(-1,1,i_))[...,None];save(c,'i_box.webp',np.clip(e+.5,0,1)*(1-sm(0,1.5,i_)),92)
    W,H=240,320;y,x=np.mgrid[0:H,0:W]+.5;e=rr(x,y,W/2,H/2,W/2-1,H/2-1,8);nap=noise(H,W,30,110,3);br=noise(H,W,4,3,4);fi=noise(H,W,40,40,3);h=pblur(3*sm(0,4,e)-5*sm(14,18,e)+.3*fi,.6);m=sm(17,15,e)[...,None];mc=metal(h,np.array([.44,.28,.13])*(.8+.4*br[...,None]),.45+.3*fi,.3*br);v=np.array([.15,.035,.035])*(.45+.6*nap[...,None])*(.7+.6*br[...,None]);save(mc*m+v*(1-m),'i_in.webp',np.clip(e+.5,0,1),86)
cube()
# ── 자물쇠 장석 ──
W,H=192,96;y,x=np.mgrid[0:H,0:W]+.5;P=Pad(W,H);P.E(96,44,40,38);P.P([(20,30),(172,30),(172,58),(20,58)]);P.E(20,44,14,14);P.E(172,44,14,14);P.P([(76,60),(116,60),(104,92),(88,92)]);m=P.out();fi=noise(H,W,30,60,3);br=noise(H,W,3,5,4)
h=5*np.clip(pblur(m,2.2)*2-1,0,1)-1.8*np.exp(-((np.hypot(x-96,y-44)-30)/1.4)**2)+4*np.sqrt(np.clip(1-(np.hypot(x-96,y-44)/13)**2,0,1))
for px in(20,48,144,172):h+=3.4*np.sqrt(np.clip(1-(np.hypot(x-px,y-44)/6)**2,0,1))
key=np.maximum(sm(4.5,3.5,np.hypot(x-96,y-41)),((np.abs(x-96)<1.8)&(y>41)&(y<53))*1.);h-=5*key;h=pblur(h+.3*fi,.5);c=metal(h,np.array([.56,.40,.18])*(.8+.4*br[...,None]),.28+.3*fi,.25*sm(.5,.8,br),patina=.3*sm(.6,.85,br));c*=(1-.8*key[...,None])
sh=np.clip(pblur(m,3),0,1);save(c*(m[...,None]>.5),'i_lock.webp',np.maximum(m,np.roll(sh,3,0)*.6*(m<.5)),92)
