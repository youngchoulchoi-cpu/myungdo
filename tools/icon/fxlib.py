# 기술 그림을 짜 맞추는 틀: 찍은 모형 위에 불·얼음·번개·연기를 셈으로 그려 얹음
import numpy as np,cv2,math,os
N=288
Y,X=np.mgrid[0:N,0:N].astype(np.float32);Y=(Y+.5)/N;X=(X+.5)/N
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda a,s:cv2.GaussianBlur(a,(0,0),max(.3,s*N/288.))
def nz(R,f,o=4,asp=1.):
    a=np.zeros((N,N),np.float32)
    for k in range(o):
        n=max(2,int(f*2**k));m=max(2,int(f*asp*2**k));g=R.random((n+3,m+3)).astype(np.float32)
        a+=cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC)*.5**k
    a-=a.min();return a/a.max()
RAMP={ # 어두움→밝음 (빛 색, 선형)
'fire':[(0,0,0),(.32,.03,.004),(1.1,.20,.015),(2.2,.75,.08),(3.0,2.1,.75)],
'cold':[(0,0,0),(.01,.07,.20),(.06,.38,.95),(.45,1.25,2.1),(2.1,2.7,3.0)],
'ltn':[(0,0,0),(.05,.05,.28),(.28,.36,1.25),(1.2,1.45,2.6),(3,3,2.9)],
'gold':[(0,0,0),(.16,.08,.012),(.85,.46,.07),(1.9,1.3,.36),(3,2.7,1.7)],
'pois':[(0,0,0),(.02,.12,.012),(.14,.62,.04),(.75,1.75,.16),(2.2,2.8,1.1)],
'mag':[(0,0,0),(.12,.02,.22),(.55,.12,1.05),(1.5,.65,2.2),(2.9,2.3,3.0)],
'red':[(0,0,0),(.20,.006,.006),(.85,.03,.02),(2.0,.25,.12),(3,1.7,1.2)],
'white':[(0,0,0),(.09,.10,.13),(.42,.46,.55),(1.4,1.45,1.55),(3,3,3)],
'pink':[(0,0,0),(.2,.02,.10),(.9,.10,.45),(2.0,.6,1.2),(3,2.2,2.6)],
'wind':[(0,0,0),(.05,.09,.10),(.28,.44,.44),(1.0,1.3,1.25),(2.6,2.9,2.7)],
'green':[(0,0,0),(.01,.10,.05),(.08,.50,.24),(.45,1.4,.7),(1.9,2.7,2.0)],
'dust':[(0,0,0),(.07,.05,.032),(.30,.21,.13),(.85,.66,.44),(1.8,1.6,1.3)]}
def ramp(v,k):
    r=np.array(RAMP[k],np.float32);v=np.clip(v,0,1)*4;i=np.clip(v.astype(int),0,3);f=(v-i)[...,None];return r[i]*(1-f)+r[i+1]*f
BG={ # 바탕: 가운데, 가장자리
'fire':((.20,.055,.018),(.030,.008,.006)),'cold':((.035,.11,.20),(.006,.014,.034)),'ltn':((.075,.075,.21),(.010,.010,.036)),'pois':((.045,.12,.035),(.007,.018,.008)),
'mag':((.11,.045,.19),(.016,.007,.032)),'red':((.19,.022,.022),(.030,.005,.007)),'gold':((.17,.115,.04),(.024,.016,.010)),'phys':((.115,.10,.09),(.018,.015,.014)),
'white':((.13,.15,.18),(.018,.021,.028)),'green':((.04,.11,.065),(.006,.017,.012)),'dust':((.13,.09,.055),(.020,.013,.009)),'pink':((.17,.035,.10),(.026,.007,.018)),'wind':((.06,.12,.125),(.009,.018,.021)),
'night':((.05,.055,.085),(.006,.007,.013))}
_im={}
def load(n):
    if n in _im:return _im[n]
    if n[:2]=='i:':
        import json,re;D=json.loads(re.search(r'ICO=(\{.*?\});',open('../../d_ic.js',encoding='utf8').read()).group(1));x,y,w,h=D[n[2:]];a=cv2.imdecode(np.fromfile('../../ui/itemsa.webp',np.uint8),-1)[y*80:(y+h)*80,x*80:(x+w)*80]
        if n in('i:a_boot','i:a_boot2','i:a_glove2','i:a_glove'):a=a.copy()
    else:a=cv2.imdecode(np.fromfile(f's/{n}.png',np.uint8),-1)
    if n[:5]=='lotus':a=a.copy();q=a[...,:3].astype(np.float32);l=q.mean(-1,keepdims=True)/255;w=np.clip((.62-l)/.25,0,1);a[...,:3]=(q*(1-w)+np.array([176,150,222] if 1 else 0)*w).astype(np.uint8)
    if n=='fist':yy,xx=np.mgrid[0:640,0:640];a=a.copy();a[...,3]=(a[...,3]*sm(150,185,yy)*sm(420,375,yy)*sm(632,560,xx)).astype(np.uint8)
    if a.shape[2]==3:a=np.dstack([a,np.full(a.shape[:2],255,np.uint8)])
    ys,xs=np.where(a[...,3]>40);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32)/255;a[...,:3]=a[...,2::-1]**2.2;a[...,:3]*=a[...,3:];_im[n]=a;return a
class Ic:
    def __init__(s,el,seed=1,bg=1.,cx=.5,cy=.46):
        s.R=np.random.default_rng(seed);s.el=el;a,b=BG[el];d=np.hypot(X-cx,(Y-cy)*1.05);t=sm(.02,.68,d)[...,None]
        n=nz(s.R,3,5)[...,None];n2=nz(s.R,2,3)[...,None];s.c=(np.array(a,np.float32)*(1-t)+np.array(b,np.float32)*t)*(.35+1.35*n*n2*1.6+.1)*bg;s.m=np.zeros((N,N),np.float32);s.last=s.m
    def add(s,v,k,g=1.):s.c=s.c+ramp(v,k)*g;return s
    def glow(s,x,y,r,k,g=1.,p=2.):
        v=np.clip(1-np.hypot(X-x,Y-y)/r,0,1)**p;return s.add(v*.85,k,g)
    def dark(s,x,y,r,g=.7):s.c=s.c*(1-g*np.clip(1-np.hypot(X-x,Y-y)/r,0,1)**1.3)[...,None];return s
    def place(s,n,x,y,z,rot=0,flip=0,sx=1.):
        a=load(n);h,w=a.shape[:2];k=z*N/max(h,w);f=-1 if flip else 1;c,q=math.cos(rot),math.sin(rot)
        M=np.array([[c*k*f*sx,-q*k,0],[q*k*f*sx,c*k,0]],np.float32);M[:,2]=[x*N,y*N];M[:,2]-=M[:,:2]@np.array([w/2,h/2],np.float32)
        if k<.8:s_=.5/k*.7;a=cv2.GaussianBlur(a,(0,0),s_)
        return np.clip(cv2.warpAffine(a,M,(N,N),flags=cv2.INTER_CUBIC if k>=.8 else cv2.INTER_LINEAR),0,None)
    def img(s,n,x=.5,y=.5,z=.8,rot=0,flip=0,tint=None,g=1.,rim=None,rg=.8,sh=.75,a=1.,mono=0,fade=None,sx=1.,con=1.15,ed=None):
        """모형을 얹음. tint 곱하는 색, mono 흑백으로 바꾼 뒤 물들임, rim 가장자리 빛, sh 뒤 그늘, fade 아래(+)·옆으로 사라짐"""
        p=s.place(n,x,y,z,rot,flip,sx);al=np.clip(p[...,3],0,1);c=p[...,:3]/np.maximum(al,1e-3)[...,None]
        if mono:l=(c@np.array([.3,.59,.11],np.float32))[...,None];c=c*(1-mono)+l*mono
        c=np.clip(c,0,1.2);c=c**con*1.12
        if tint is not None:c=c*np.array(tint,np.float32)
        al=al*a
        if fade is not None:ax,f0,f1=fade;al=al*sm(f0,f1,{'x':X,'y':Y,'-x':1-X,'-y':1-Y}[ax])
        if ed:ax,f0,f1=ed;al=al*sm(f0,f1,{'x':X,'y':Y,'-x':1-X,'-y':1-Y}[ax])
        if sh:s.c=s.c*(1-sh*np.clip(G(al,9),0,1))[...,None]
        if rim:e=np.clip(G(al,6)*1.5-al*.0,0,1);s.add(e*.62*rg,rim)
        s.c=s.c*(1-al[...,None])+c*g*al[...,None]
        if rim:gx=np.clip(al-np.roll(np.roll(G(al,2.2),2,0),-2,1),0,1);s.c=s.c+ramp(np.clip(gx*1.1,0,.8),rim)*.55*rg*al[...,None]
        s.m=np.maximum(s.m*(1-0),al);s.last=al;return s
    def flow(s,m,k,dx=0,dy=-1,L=.35,g=1.,turb=.05,f=5,sharp=1.6,n=22,wid=0,cut=.18):
        """m(가림판)에서 한쪽으로 흘러나가는 불·연기"""
        a=nz(s.R,f,4);b=nz(s.R,f,4);o=np.zeros((N,N),np.float32);m=m.astype(np.float32)
        for i in range(n):
            t=(i+.5)/n;q=turb*N*t**.8;mx=(X*N-.5-dx*L*t*N+(np.roll(a,int(-dy*t*L*N*.5),0)-.5)*2*q).astype(np.float32);my=(Y*N-.5-dy*L*t*N+(np.roll(b,int(-dy*t*L*N*.5),0)-.5)*2*q).astype(np.float32)
            v=cv2.remap(m,mx,my,cv2.INTER_LINEAR)
            if wid:v=G(v,1+wid*t*20)
            o=np.maximum(o,v*(1-t)**.75)
        r=nz(s.R,f*1.6,4,1.);r=r if dy==0 else cv2.resize(nz(s.R,f*1.6,4)[:N//2],(N,N));v=np.clip(o*(.45+1.15*r)-cut*(1-o),0,1)**sharp;return s.add(G(v,.6),k,g).add(G(v,8)*.6,k,g*.55)
    def fimg(s,n,x=.5,y=.5,z=.8,rot=0,k='fire',dx=0,dy=-1,L=.28,front=.30,turb=.05,fg=1.,part=None,**o):
        """모형 뒤로 불길·연기를 먼저 깔고 모형을 얹은 뒤 앞에도 옅게"""
        al=np.clip(s.place(n,x,y,z,rot,o.get('flip',0),o.get('sx',1.))[...,3],0,1);m=al if part is None else al*part;s.flow(m,k,dx,dy,L,fg,turb);o.setdefault('rim',k);s.img(n,x,y,z,rot,**o)
        if front:e=np.clip(al-G(al,4)*.9,0,1)*2;s.flow(np.clip(e,0,1)*(m>.1),k,dx,dy,L*.55,min(front,.45),turb,cut=.3)
        return s
    def ember(s,k,n=26,x=(0,1),y=(0,1),l=5,g=1.,dx=0,dy=-1,w=1):
        a=np.zeros((N,N),np.float32)
        for _ in range(n):
            u=s.R.uniform(*x)*N;v=s.R.uniform(*y)*N;t=s.R.random()*l+1;j=(s.R.random()-.5)*1.4;p=(int((u)*8),int(v*8));q=(int((u+(dx+j*.5)*t)*8),int((v+(dy+j*.3)*t)*8));cv2.line(a,p,q,float(.35+.65*s.R.random()),w,cv2.LINE_AA,3)
        return s.add(np.clip(G(a,.6)*1.3,0,1),k,g).add(np.clip(G(a,4)*1.6,0,1),k,.6*g)
    def pl(s,P,w0,w1=None):
        a=np.zeros((N,N),np.float32);w1=w0 if w1 is None else w1;n=len(P)-1
        for i in range(n):
            t=i/max(1,n-1);cv2.line(a,tuple(int(v*N*16) for v in P[i]),tuple(int(v*N*16) for v in P[i+1]),1.,max(1,int(round((w0*(1-t)+w1*t)*N/288))),cv2.LINE_AA,4)
        return a
    def zig(s,x0,y0,x1,y1,j=.12,d=6):
        P=[(x0,y0),(x1,y1)]
        for _ in range(d):
            Q=[P[0]]
            for a,b in zip(P,P[1:]):
                nx,ny=-(b[1]-a[1]),b[0]-a[0];r=(s.R.random()-.5)*2*j*2;Q+=[((a[0]+b[0])/2+nx*r,(a[1]+b[1])/2+ny*r),b]
            P=Q;j*=.82
        return P
    def bolt(s,x0,y0,x1,y1,k='ltn',w=5,g=1.,j=.11,br=4):
        P=s.zig(x0,y0,x1,y1,j);a=s.pl(P,w,max(1,w*.55));b=np.zeros_like(a)
        for _ in range(br):
            i=int(s.R.uniform(.12,.8)*len(P));l=s.R.uniform(.14,.30);an=math.atan2(y1-y0,x1-x0)+s.R.choice([-1,1])*s.R.uniform(.45,1.0);p=P[i];b=np.maximum(b,s.pl(s.zig(p[0],p[1],p[0]+math.cos(an)*l,p[1]+math.sin(an)*l,.13,5),max(1,w*.5),1))
        c=np.maximum(a,b*.8);s.c=s.c*(1-.35*np.clip(G(c,7)*2,0,1))[...,None];return s.add(np.clip(G(c,14)*2.2,0,.62),k,g).add(np.clip(G(c,4)*1.5,0,.8),k,g*.9).add(np.clip(G(c,.7)*1.2,0,1),k,g*1.4)
    def ring(s,x,y,r,k,w=.03,g=1.,sq=1.,rag=.5,ar=None,f=7):
        d=np.hypot(X-x,(Y-y)/sq);an=np.arctan2((Y-y)/sq,X-x);n=nz(s.R,f,4);d=d+(n-.5)*rag*w*2.6;v=np.exp(-((d-r)/w)**2)*(.55+.75*nz(s.R,f*1.4,3));
        if ar:a0,a1=ar;t=((an-a0)%(2*np.pi))/((a1-a0)%(2*np.pi)+1e-6);v=v*(t<=1)*np.clip(t*1.2,0,1)
        v=np.clip(v,0,1);return s.add(v,k,g).add(G(v,9)*.7,k,g*.6)
    def fring(s,x,y,r,k,L=.13,w=.022,g=1.,sq=1.,out=1,f=8):
        """바깥으로 불길이 이는 고리"""
        d=np.hypot(X-x,(Y-y)/sq);an=np.arctan2((Y-y)/sq,X-x);u=nz(s.R,f,4);h=nz(s.R,f*1.7,4);t=(d-r)*out/L+(u-.5)*.55;v=np.where(t<0,np.exp(-(t*L/w)**2),np.clip(1-t,0,1)**1.5*(.35+1.1*h));v=np.clip(v,0,1);return s.add(v,k,g).add(G(v,8)*.6,k,g*.6)
    def arc(s,x,y,r,a0,a1,k,w=.09,g=1.,sq=1.,tilt=0,inn=.0):
        """칼이 지나간 초승달 자국"""
        c,q=math.cos(tilt),math.sin(tilt);u=(X-x)*c+(Y-y)*q;v=(-(X-x)*q+(Y-y)*c)/sq;d=np.hypot(u,v);an=np.arctan2(v,u);t=((an-a0)%(2*np.pi))/((a1-a0)%(2*np.pi));on=(t<=1);W=w*np.sin(np.pi*np.clip(t,0,1)**.7)+.004;e=(r-d)/W;st=.75+.45*np.sin(d*N*.55+nz(s.R,4,2)*5)
        b=np.where((e>=0)&(e<=1),np.clip(1-e,0,1)**1.3*st,0)*on;b=b+np.exp(-((d-r)/.006)**2)*on*np.sin(np.pi*np.clip(t,0,1));b=np.clip(b*(.35+.65*t),0,1).astype(np.float32);return s.add(G(b,.6),k,g).add(G(b,9)*.7,k,g*.55)
    def rays(s,x,y,k,n=12,L=.6,w=.05,g=1.,j=.35,r0=.0):
        an=np.arctan2(Y-y,X-x);d=np.hypot(X-x,Y-y);v=np.zeros((N,N),np.float32)
        for i in range(n):
            a=i*2*np.pi/n+(s.R.random()-.5)*j;l=L*s.R.uniform(.6,1);da=np.abs((an-a+np.pi)%(2*np.pi)-np.pi);v=np.maximum(v,np.clip(1-da*d/(w*(1-np.clip(d/l,0,1))**.8*np.clip(d/l,0.03,1)+1e-4),0,1)*np.clip(1-d/l,0,1)**.7)
        v=v*sm(r0*.5,r0+.01,d);return s.add(np.clip(v,0,1),k,g).add(G(v.astype(np.float32),8)*.6,k,g*.5)
    def boom(s,x,y,r,k,g=1.,sp=14):
        d=np.hypot(X-x,Y-y)/r;an=np.arctan2(Y-y,X-x);n=nz(s.R,5,5);t=d*(1.25-.75*n);v=np.clip(1-t,0,1)**1.1*(.55+.9*nz(s.R,7,4));s.rays(x,y,k,sp,r*1.5,.055,g*.8);s.ember(k,30,(x-r,x+r),(y-r,y+r),7,g);return s.add(np.clip(v*1.35,0,1),k,g).add(np.clip(G(v,10),0,.6),k,g*.7)
    def smoke(s,x,y,rx,ry,col,a=.8,f=4,lit=1.,soft=.55):
        n=nz(s.R,f,5);d=np.hypot((X-x)/rx,(Y-y)/ry);v=sm(1.0,1-soft,d+(n-.5)*.95);gy,gx=np.gradient(G(n,2.5));L=np.clip(.62-(gx*.55+gy*.75)*26*lit,.12,1.7);al=(v*a*(.55+.6*n))[...,None].clip(0,1);s.c=s.c*(1-al)+np.array(col,np.float32)*L[...,None]*al;return s
    def shard(s,x,y,l,w,an,k='cold',a=.96,g=1.):
        """깎인 얼음 조각"""
        c,q=math.cos(an),math.sin(an);P=lambda u,v:(int((x+c*u*l-q*v*w)*N*16),int((y+q*u*l+c*v*w)*N*16));t=(1.,0);b=(-.75,0);A=[P(1,0),P(.35,-.5),P(-.55,-.36),P(-.75,0)];B=[P(1,0),P(.35,.5),P(-.55,.36),P(-.75,0)];M=[P(1,0),P(.35,.10),P(-.55,.08),P(-.75,0)]
        C={'cold':((.42,.80,1.05),(.055,.22,.46),(.9,1.25,1.4)),'bone':((.80,.70,.50),(.26,.19,.11),(1.1,1.0,.8)),'mag':((.62,.36,1.0),(.16,.05,.36),(1.2,.9,1.5)),'red':((.8,.12,.08),(.2,.01,.01),(1.3,.5,.4)),'steel':((.62,.66,.72),(.12,.13,.16),(1.3,1.3,1.35)),'gold':((.85,.6,.22),(.25,.14,.03),(1.4,1.15,.6))}[k]
        sh=np.zeros((N,N),np.float32)
        for pts in(A,B):cv2.fillPoly(sh,[np.array(pts,np.int32)],1.,cv2.LINE_AA,4)
        s.c=s.c*(1-.45*np.clip(G(sh,5),0,1))[...,None]
        # 왼쪽 위를 향한 면이 밝음
        up=(-q*-.5)*-.45+(c*-.5)*-.72;f1,f2=(C[0],C[1]) if up>0 else (C[1],C[0]);n=.72+.55*nz(s.R,6,3)
        for pts,col in((A,f1),(B,f2),(M,C[2])):
            z=np.zeros((N,N),np.float32);cv2.fillPoly(z,[np.array(pts,np.int32)],1.,cv2.LINE_AA,4);z=(z*a*(.55 if pts is M else 1))[...,None];s.c=s.c*(1-z)+np.array(col,np.float32)*n[...,None]*g*z
        e=np.zeros((N,N),np.float32);cv2.polylines(e,[np.array([A[0],A[1],A[2]],np.int32)],False,1.,1,cv2.LINE_AA,4);s.c=s.c+e[...,None]*np.array(C[2],np.float32)*.7;s.m=np.maximum(s.m,sh);s.last=sh;return s
    def crack(s,k,n=7,x=.5,y=.72,r=.46,sq=.45,w=4,g=1.):
        a=np.zeros((N,N),np.float32)
        for i in range(n):
            t=i*2*np.pi/n+s.R.uniform(-.25,.25);l=r*s.R.uniform(.7,1.1);P=s.zig(x,y,x+math.cos(t)*l,y+math.sin(t)*l*sq,.12,5);a=np.maximum(a,s.pl(P,w,1));p=P[len(P)//2];t+=s.R.choice([-.7,.7]);a=np.maximum(a,s.pl(s.zig(p[0],p[1],p[0]+math.cos(t)*l*.4,p[1]+math.sin(t)*l*.4*sq,.12,4),w*.6,1))
        s.c=s.c*(1-.8*np.clip(G(a,2.5)*2.2,0,1))[...,None];return s.add(np.clip(G(a,.8)*1.1,0,1),k,g).add(np.clip(G(a,7)*1.6,0,.8),k,g*.7)
    def ground(s,y=.66,k='phys',g=1.):
        n=nz(s.R,7,5,.35);m=sm(y-.03,y+.10,Y+(nz(s.R,6,3)-.5)*.05);gy=np.gradient(G(n,1.2),axis=0);l=np.clip(.55-gy*16,.1,1.6)*(1-.55*sm(y,1,Y));c={'phys':(.10,.085,.07),'fire':(.11,.05,.03),'cold':(.10,.16,.21),'pois':(.05,.085,.035),'mag':(.07,.05,.10),'red':(.10,.03,.028),'ltn':(.06,.065,.11)}[k];m=m[...,None];s.c=s.c*(1-m)+np.array(c,np.float32)*l[...,None]*g*m;return s
    def orb(s,x,y,r,k,g=1.):
        d=np.hypot(X-x,Y-y)/r;v=np.clip(1-d,0,1);n=nz(s.R,8,4);z=np.sqrt(np.clip(1-d*d,0,1));l=np.clip((-(X-x)/r*.5-(Y-y)/r*.65+z*.6),0,1);s.dark(x,y,r*1.7,.6);m=sm(1.0,.93,d)[...,None];c=ramp(np.clip(.18+.35*l+.42*n*z+.35*(1-z)**3,0,1),k);s.c=s.c*(1-m)+c*m*g;s.glow(x-r*.35,y-r*.42,r*.34,'white',.9,2.2);return s.add(np.clip(np.exp(-((d-1)/.10)**2)*.5+np.clip(1.9-d,0,1)*(d>1)*.33,0,1),k,g)
    def plate(s,k='brass'):
        """익힘 기술: 두드린 놋쇠 둥근 판(수련·통달처럼 늘 듣는 힘)"""
        d=np.hypot(X-.5,Y-.5);an=np.arctan2(Y-.5,X-.5);hm=nz(s.R,15,2);h=(sm(.475,.45,d)*2.6-1.6*np.exp(-((d-.405)/.010)**2)+1.0*np.exp(-((d-.43)/.012)**2)-2.2*sm(.40,.36,d)+.9*(G(hm,2.)-.5)*(d<.385))*7;h=h+(np.cos(an*24)*.5+.5)**6*np.exp(-((d-.43)/.013)**2)*6;gy,gx=np.gradient(h);nn=np.stack([-gx,-gy,np.ones_like(h)],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True);L=np.array([-.45,-.62,.64]);H=L+[0,0,1];H/=np.linalg.norm(H);dd=np.clip(nn@L,0,1);sp=np.clip(nn@H,0,1)**22;b=np.array({'brass':(.40,.25,.085),'steel':(.27,.29,.32),'dark':(.11,.085,.07)}[k]);gr=nz(s.R,4,5);c=b*(.18+1.05*dd[...,None])*(.65+.6*gr[...,None])+np.array([1,.86,.6])*sp[...,None]*.30;p=sm(.62,.85,nz(s.R,6,4))*np.clip(1.4-dd*1.3,0,1);c=c*(1-.6*p[...,None])+np.array([.05,.13,.105])*p[...,None]*.6;c=c*(.42+.58*sm(.0,.36,d)[...,None]*1.0)if k!='dark' else c;m=sm(.482,.474,d)[...,None];s.c=s.c*(1-.7*np.clip(G((d<.48).astype(np.float32),8),0,1))[...,None];s.c=s.c*(1-m)+c.astype(np.float32)*m;return s
    def out(s):
        c=s.c*(1-.0);d=np.maximum(np.abs(X-.5),np.abs(Y-.5));vg=1-.80*sm(.30,.52,np.hypot((X-.5),(Y-.5))*.74);c=c*vg[...,None]
        e=np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y));top=np.clip(1-Y/.10,0,1)**1.6*.62;lf=np.clip(1-X/.08,0,1)**1.6*.45;c=c*(1-np.maximum(top,lf))[...,None]*(1-.55*sm(.035,0,e))[...,None]   # 테 안쪽 그늘
        c=c.astype(np.float32);b=np.dstack([G(np.clip(c[...,i]-.9,0,3),7) for i in range(3)]);c=c+b*.45;c=np.maximum(c,0);c=c*(1+c*.10)/(1+c*.62);c=np.clip(c,0,1)**(1/2.2);l=c.mean(-1,keepdims=True);c=l+(c-l)*1.12
        c=c+(c-np.dstack([G(c[...,i].astype(np.float32),1.6) for i in range(3)]))*.32;return np.clip(c,0,1)
