"""관현악 효과음 빚기. 녹음 없이 악기를 셈으로 흉내 냄: 활로 긋는 현 무리, 금관, 합창, 팀파니·북, 징·탐탐, 범종, 편경, 가야금, 그리고 공연장 울림.
   python orc.py 나올폴더 [이름 …]   (필요: numpy scipy numba soundfile)"""
import sys,os
import numpy as np, soundfile as sf
from numba import njit
R=44100;G=np.random.default_rng(7);TAU=2*np.pi
U=lambda *a:G.uniform(*a)
mt=lambda n:440*2**((n-69)/12)
N_=lambda s:int(round(s*R))
def flt(x,H):
    n=len(x);F=1<<int(np.ceil(np.log2(n+2048)));f=np.fft.rfftfreq(F,1/R)+1e-3;h=H(f);return np.fft.irfft(np.fft.rfft(x,F,axis=0)*(h if x.ndim==1 else h[:,None]),F,axis=0)[:n]
lp=lambda c,o=2:(lambda f:1/np.sqrt(1+(f/c)**(2*o)))
hp=lambda c,o=2:(lambda f:1/np.sqrt(1+(c/f)**(2*o)))
bp=lambda a,b,o=2:(lambda f:hp(a,o)(f)*lp(b,o)(f))
pk=lambda P:(lambda f:1+sum(g*np.exp(-(np.log2(f/c)/w)**2) for c,g,w in P))
env=lambda d,P:np.interp(np.arange(N_(d))/R,[p[0] for p in P],[p[1] for p in P])
def pan(x,p):
    a=(p+1)*np.pi/4;return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
@njit(cache=True,fastmath=True)
def _walk(n,step,sm,seed):   # 천천히 떠도는 값
    np.random.seed(seed);o=np.empty(n);x=0.;y=0.;t=0.
    for i in range(n):
        if i%step==0:t=np.random.normal()
        x+=(t-x)*sm;y+=(x-y)*sm;o[i]=y
    return o
@njit(cache=True,fastmath=True)
def _saw(n,f,c,nzz,p):   # 각지지 않은 톱니 + 활털이 줄을 놓칠 때마다 새는 바람
    o=np.empty(n);w=np.empty(n)
    for i in range(n):
        d=f*2**(c[i]/1200)/44100;p+=d
        if p>=1:p-=1
        s=2*p-1
        if p<d:
            q=p/d;s-=q+q-q*q-1
        elif p>1-d:
            q=(p-1)/d;s-=q*q+q+q+1
        o[i]=s;w[i]=nzz[i]*(.25+.75*np.exp(-p*6))
    return o,w
sd=lambda:int(G.integers(1<<30))
def late(x,s):
    q=N_(s);return np.concatenate([np.zeros(q),x])[:len(x)]
def strings(f,d,E,n=8,seat=0,width=.35,lo=0,trem=0,bow=.05):
    """현 무리. E=[(때,세기)…]. 세기가 오르면 밝아짐"""
    m=N_(d);t=np.arange(m)/R;e=env(d,E);o=np.zeros((m,2))
    body=pk([(100,.5,.4),(190,.8,.35),(370,.5,.3),(640,.35,.3),(1400,.25,.5)]) if lo else pk([(280,.7,.35),(460,.55,.3),(700,.35,.25),(1150,.35,.3),(2500,.3,.5)])
    for k in range(n):
        c=U(-7,7)+_walk(m,2400,.002,sd())*9+U(5,11)*(.6 if lo else 1)*np.sin(TAU*U(4.6,6)*t+U(0,6))*np.clip((t-U(.1,.35))/.6,0,1)
        s,w=_saw(m,f,c,G.normal(size=m),U(0,1));a=1+.22*_walk(m,1500,.004,sd())
        if trem:a=a*(.35+.65*np.abs(np.sin((TAU*(trem*U(.9,1.1)*t+_walk(m,3000,.002,sd())*.4)+U(0,6))/2))**.6)
        o+=pan(late(s*a+w*bow*3,U(0,.014)),np.clip(seat+U(-width,width),-.95,.95))/np.sqrt(n)
    dark=flt(o,lambda q:body(q)*lp(700 if lo else 1100,1.2)(q)*hp(f*.7)(q));br=flt(o,lambda q:body(q)*lp(2600 if lo else 4600,.9)(q)*hp(f*.7)(q))
    b=np.clip(e,0,1)[:,None]**1.4;return (dark*(1-b)+br*b)*e[:,None]*.5
@njit(cache=True,fastmath=True)
def _brs(n,f,c,e,ph,top):
    K=len(ph);o=np.zeros(n);p=0.
    for i in range(n):
        p+=6.283185307*f*2**(c[i]/1200)/44100;a=e[i]
        if a<1e-4:continue
        r=np.exp(-f/(260+top*a**1.7));s=0.;g=1.
        for k in range(1,K):
            g*=r;s+=g*np.sin(k*p+ph[k])*(1+.12*k if k<7 else 1.84)
        o[i]=s*a
    return o
def brass(f,d,E,n=3,seat=0,width=.25,top=2600,att=1):
    """낮은 금관. 세게 불수록 위 배음이 열림"""
    m=N_(d);t=np.arange(m)/R;o=np.zeros((m,2))
    for k in range(n):
        e=np.interp(t-U(0,.018),[p[0] for p in E],[p[1] for p in E])*(1+.07*_walk(m,900,.01,sd()));e=np.clip(e*U(.88,1.06),0,1.2)
        c=U(-5,5)+_walk(m,2000,.003,sd())*7-45*att*np.exp(-np.maximum(t-E[0][0],0)/.035)+3*np.sin(TAU*U(4.5,5.4)*t+U(0,6))*np.clip((t-.5)/.8,0,1)
        x=_brs(m,f,c,e,U(0,.5,int(min(46,9500/f))),top);x+=flt(G.normal(size=m),bp(500,2600))*e**2*.05*np.abs(x).max();o+=pan(x,np.clip(seat+U(-width,width),-.95,.95))/np.sqrt(n)
    return flt(o,lambda q:pk([(420,.7,.5),(900,.35,.4),(2100,.25,.4)])(q)*lp(6500,1)(q)*hp(45)(q))*.42
VOW={'o':[(430,1,.16),(800,.55,.16),(2600,.16,.16),(3300,.1,.14)],'a':[(680,1,.17),(1120,.7,.16),(2650,.25,.15),(3400,.14,.14)]}
def choir(f,d,E,n=10,vow='o',width=.8):
    m=N_(d);t=np.arange(m)/R;o=np.zeros((m,2));e=env(d,E)
    for k in range(n):
        c=U(-11,11)+_walk(m,1800,.003,sd())*14+U(12,26)*np.sin(TAU*U(4.7,5.9)*t+U(0,6))*np.clip((t-U(.15,.5))/.7,0,1);s,w=_saw(m,f,c,G.normal(size=m),U(0,1));sh=U(.94,1.07)
        x=flt(s*(1+.2*_walk(m,1500,.004,sd()))+w*.35,lambda q:sum(g*np.exp(-(np.log2(q/(z*sh))/b)**2) for z,g,b in VOW[vow])*lp(6500,1)(q)+.03*lp(500)(q)+.035*hp(3500,1)(q)*lp(9000)(q));o+=pan(late(x,U(0,.05)),U(-width,width))/np.sqrt(n)
    return o*e[:,None]*1.5
@njit(cache=True,fastmath=True)
def _modes(n,F,A,D,T,P,gl,gt):   # 물체의 울림: T=차오르는 시간, gl=처음에 살짝 높았다 내려옴
    o=np.zeros(n)
    for j in range(len(F)):
        if F[j]>19000:continue
        p=P[j];x=1.;u=1.;ed=np.exp(-1/(D[j]*44100));eu=np.exp(-1/(max(T[j],2e-5)*44100));m=min(n,int(D[j]*7.5*44100));g=gl;eg=np.exp(-1/(gt*44100));w=6.283185307*F[j]/44100
        for i in range(m):
            p+=w*(1+g);g*=eg;x*=ed;u*=eu;o[i]+=A[j]*np.sin(p)*x*(1-u)
    return o
def modes(d,F,A,D,T=3e-4,gl=0.,gt=.05):
    F=np.asarray(F,float);k=np.ones(len(F));return _modes(N_(d),F,np.asarray(A,float)*k,np.asarray(D,float)*k,np.asarray(T,float)*k,U(0,TAU,len(F)),float(gl),float(gt))
def hitn(d,a,b,dc,at=.0006):
    n=N_(d);t=np.arange(n)/R;return flt(G.normal(size=n)*.4,bp(a,b))*np.exp(-t/dc)*np.minimum(1,t/at)
def add(*X):
    o=np.zeros(max(len(x) for x in X))
    for x in X:o[:len(x)]+=x
    return o
def drum(f=62,d=1.3,v=1.,skin=1.,rim=0.):
    """큰 북: 가죽의 둥근 결 + 채가 닿는 소리 + 통 속 바람"""
    r=np.array([1,1.593,2.136,2.295,2.653,2.917,3.156,3.5,4.06]);o=modes(d,f*U(.97,1.03)*r*U(.99,1.01,9),[1,.55,.34,.3,.2,.17,.13,.1,.07],np.array([.34,.2,.13,.12,.09,.08,.06,.05,.04])*(62/f)**.3,gl=.32*v,gt=.028)
    o=add(o,hitn(.25,180,1500,.03)*1.5*skin,hitn(.06,1500,6500,.006)*.8*skin*v,hitn(.5,40,210,.09,.004)*1.3)
    if rim:o=add(o,modes(.2,[820,1310,2240,3380],[.3,.2,.12,.08],.02)*rim)
    return np.tanh(o*(1+.7*v))*.8
def drums(n=5,f=62,d=1.5,v=1.,spread=.013,skin=1.):
    o=np.zeros((N_(d+.1),2))
    for i in range(n):
        x=drum(f*U(.82,1.28),d,v*U(.85,1),skin,.35 if i%3==1 else 0);q=N_(U(0,spread)) if i else 0;o[q:q+len(x)]+=pan(x,U(-.75,.75) if i else 0)/np.sqrt(n)*(1 if i else 1.35)
    return o
def timp(f,d=2.2,v=1.):
    o=modes(d,f*np.array([1,1.504,1.742,2,2.245,2.494,2.98,3.46]),[1,.75,.14,.42,.1,.22,.12,.07],np.array([.75,.6,.1,.42,.08,.3,.2,.15]),gl=.012,gt=.06);return add(o,hitn(.12,150,1300,.02)*1.1,hitn(.03,1200,4200,.005)*.35*v)*.8
def tam(d=5,lo=55,hi=8500,v=1.,bloom=1.,n=260):
    """탐탐: 낮은 울림 뒤에 높은 쇳소리가 피어오름. 두 귀가 서로 다름"""
    o=[]
    for ch in range(2):
        F=np.sort(np.exp(U(np.log(lo),np.log(hi),n)));x=np.log2(F/lo)/np.log2(hi/lo);A=G.rayleigh(.5,n)*(1.25-x)**.75*.13*(.35+.65*v+(x<.2)*.8);o.append(modes(d,F,A,(2.3-1.75*x)*U(.6,1.2,n)*d/5,.004+bloom*(.03+.34*x**.8)*U(.6,1.3,n)))
    o=np.stack(o,1);h=hitn(.2,90,900,.04,.003)*.9;o[:len(h)]+=h[:,None];return o
def rtam(d,lo,hi,pw):   # 뒤집은 탐탐: 차오름
    n=N_(d);return tam(max(2.,d*2),lo,hi,1,.15)[:n][::-1]*np.linspace(0,1,n)[:,None]**pw
def jing(f=98,d=4):
    """징: 울리면서 음이 물결처럼 출렁임"""
    r=np.array([1,1.47,1.98,2.07,2.73,3.44,4.11,5.3,6.6,8.2]);L=[]
    for ch in range(2):L.append(sum(modes(d,f*r*(1+s),np.array([.9,.5,.5,.35,.3,.22,.17,.1,.07,.05])*.5,np.array([2,1.6,1.3,1.2,1,.8,.6,.45,.3,.2])*d/4,.012+.005*np.arange(10),gl=-.018,gt=.4) for s in(-.0022*U(.7,1.3),.0022*U(.7,1.3))))
    o=np.stack(L,1)*.6;h=hitn(.12,120,1400,.025,.002)*.6;o[:len(h)]+=h[:,None];return o
def bell(f,d=5,soft=.004):
    """범종: 살짝 어긋난 짝울림이 만드는 맥놀이"""
    r=np.array([.5,1,1.2,1.51,2,2.52,3.02,4.1,5.4,6.8]);A=np.array([.45,1,.5,.3,.55,.22,.2,.12,.07,.04]);D=np.array([1.9,1.5,1,.8,.75,.5,.42,.28,.18,.12])*d/5
    o=np.stack([modes(d,f*r,A*.68,D,soft)+modes(d,f*r+.9*np.linspace(1,1.8,10),A*.34,D,soft) for ch in range(2)],1)*.5;h=hitn(.05,f*2,f*9,.008)*.35;o[:len(h)]+=h[:,None];return o
def stone(f,d=1.4):return add(modes(d,f*np.array([1,1.52,2.41,2.98,4.1,5.5]),[1,.34,.3,.16,.1,.06],[.34,.2,.14,.1,.06,.04]),hitn(.03,1400,6000,.004)*.7)*.5
@njit(cache=True,fastmath=True)
def _ks(n,D,ex,damp,br,bend):
    o=np.zeros(n);l=0.
    for i in range(n):
        q=i-D*(1-bend*np.exp(-i/900.))-.0011*D*np.sin(6.283*5.1*i/44100)*min(1.,max(0.,(i/44100-.25)*2));v=ex[i] if i<len(ex) else 0.
        if q>=1:
            j=int(q);r=q-j;l+=br*(o[j]*(1-r)+o[j+1]*r-l);v+=l*damp
        o[i]=v
    return o
def pluck(f,d=2.5,bright=.62):
    """가야금: 뜯은 자리, 줄의 잃음, 오동나무 통"""
    D=R/f;m=int(D);e=flt(np.concatenate([G.normal(size=m),np.zeros(64)]),lp(2600+2200*bright,1));q=max(2,int(m*U(.11,.17)));e[q:]-=.85*e[:-q].copy();o=_ks(N_(d),D-(1-bright)/bright,e*.5,.9965-.0012*(f/440),bright,.006)
    b=flt(o,lambda z:pk([(210,.9,.3),(420,.6,.25),(900,.3,.3)])(z)*lp(6500,1)(z)*hp(70)(z));return add(b*np.minimum(1,(len(b)-np.arange(len(b)))/(R*.25)),modes(.15,[170,290,455],[.25,.16,.1],.025),hitn(.02,1500,6000,.003)*.25)*.55
def sub(d,f0,f1,dc):
    t=np.arange(N_(d))/R;return np.sin(TAU*np.cumsum(f1+(f0-f1)*np.exp(-t/.05))/R)*np.exp(-t/dc)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.1)
def grains(d,n,a,b,dc,sh=1.8):   # 불티·돌가루
    o=np.zeros((N_(d)+2000,2))
    for _ in range(n):
        q=U(0,1)**sh;x=hitn(.02,a,b,U(.0015,dc),.0003)*U(.2,1)*(1-.7*q);i=N_(q*d);o[i:i+len(x)]+=pan(x,U(-.9,.9))
    return o
def hall(d=3.2,rt=(2.7,2.3,1.15),pre=.02,seed=5):
    """공연장: 첫 되울림 열여섯 줄기 + 두 귀가 다른 잔향. 높은 소리가 먼저 사라짐"""
    g=np.random.default_rng(seed);n=N_(d);t=np.arange(n)/R;o=np.zeros((n,2))
    for ch in range(2):
        w=g.normal(size=n)
        for (a,b),T in zip(((40,350),(350,2600),(2600,9500)),rt):o[:,ch]+=flt(w,bp(a,b,1.5))*10**(-3*t/T)
        o[:,ch]*=np.clip(t/.03,0,1)**1.2*.05
        for i in range(16):
            q=N_(g.uniform(.004,.085));o[q,ch]+=g.choice([-1,1])*g.uniform(.1,.34)*np.exp(-q/R*14)
    return np.concatenate([np.zeros((N_(pre),2)),flt(o,lp(10500,1))])
def conv(x,h):
    n=len(x)+len(h);F=1<<int(np.ceil(np.log2(n)));return np.fft.irfft(np.fft.rfft(x,F,axis=0)*np.fft.rfft(h,F,axis=0),F,axis=0)[:n]
@njit(cache=True,fastmath=True)
def _comp(x,th,ra,at,re):
    n=len(x);g=np.empty(n);e=0.;ka=1-np.exp(-1/(at*44100));kr=1-np.exp(-1/(re*44100))
    for i in range(n):
        a=max(abs(x[i,0]),abs(x[i,1]));e+=(a-e)*(ka if a>e else kr);g[i]=(th/e)**(1-1/ra) if e>th else 1.
    return g
class Mix:
    def __init__(s,d):s.d=d;s.a=np.zeros((N_(d)+R*3,2));s.w=np.zeros_like(s.a)
    def __call__(s,x,t=0.,g=1.,p=0.,send=.35):
        if x.ndim==1:x=pan(x,p)
        i=N_(t);x=x[:max(0,len(s.a)-i)]*g;s.a[i:i+len(x)]+=x;s.w[i:i+len(x)]+=x*send;return s
    def out(s,peak=.9,drive=2.3,wet=1.,cut=None,fade=.7):
        H=hall();W=flt(s.w,hp(110,1));n=len(s.a);t=np.arange(n)/R
        if cut:   # 터지기 직전 숨죽임: 앞부분의 소리와 울림을 함께 거둠
            a,b=cut;k=np.interp(t,[a,a+(b-a)*.55,b-.001,b],[1,.008,.008,1])[:,None];q=N_(b);A=s.a.copy();A[:q]*=k[:q];A[:q]*=1.7;P=W.copy()*1.7;P[q:]=0;W[:q]=0;r=conv(W,H)[:n]+conv(P,H)[:n]*np.where(t<b,np.interp(t,[a,a+(b-a)*.6],[1,.015]),.1)[:,None]
        else:A=s.a;r=conv(W,H)[:n]
        o=flt(A+r*wet,lambda f:hp(28,2)(f)*lp(15500,3)(f)*(1+.9*hp(3800,1)(f)));o/=np.abs(o).max();o*=_comp(o,.14,2.3,.012,.2)[:,None];o/=np.abs(o).max();o=np.tanh(o*drive);o=o[:N_(s.d)];m=N_(fade);k=np.linspace(1,0,m)[:,None];o[-m:]*=k*k*(3-2*k);return o*peak/np.abs(o).max()
def fuse(B):
    """조화의 함. 재료 .18 .26 .34, 뚜껑 .50, 글자 .58~1.02, 숨죽임 1.07~1.15, 터짐 1.15, 떠오름 1.25~"""
    d=4.1 if B else 3.1;M=Mix(d);X=1.15
    for t,f,w,p in((.18,1180,205,-.35),(.26,1570,172,.3),(.34,930,148,-.05)):M(add(modes(.25,f*np.array([1,1.57,2.41,3.3,4.7]),[.5,.3,.22,.12,.08],.022),modes(.3,w*np.array([1,1.9,2.8,4.2]),[1,.5,.3,.15],.045),hitn(.06,350,5000,.012)*1.3),t,.4,p,.18)
    M(add(drum(52 if B else 58,.8,1,.7),modes(.9,(108 if B else 122)*np.array([1,1.58,2.31,3.37,4.6,6.2,8.1]),[.8,.6,.42,.3,.2,.12,.06],[.16,.13,.1,.07,.05,.035,.02]),hitn(.14,140,2600,.035)*1.8,hitn(.02,1800,8000,.003)),.5,.72,0,.25);M(modes(.2,[310,540,905],[.5,.3,.2],.025),.531,.3,.1,.2)
    # 차오름: 낮은 현의 떨림, 금관, 뒤집힌 탐탐, 땅의 떨림
    for n,g in((26,1),(38,1),(41,.6),(45,.6)):M(strings(mt(n),.72,[(0,0),(.1,.18),(.57,.95),(.6,1)],8,-.2 if n<40 else .25,.4,1,11),.5,.5*g,0,.25)
    M(brass(mt(26),.62,[(0,0),(.12,.1),(.57,.75 if B else .6)],3,.2,att=0),.5,.5,0,.2);M(rtam(.56,90,9000,2.2),.53,.8 if B else .6,0,.1)
    for i,n in enumerate((57,60,62,64,67,69,72,74)):
        t=.58+i*.44/7;s=(-1)**i;M(stone(mt(n-(5 if B else 0)),.5),t,.22+.045*i,s*(.15+.07*i),.45);M(modes(.4,mt(n-12)*np.array([1,2.02,2.74,4.1]),[.6,.4,.3,.15],.09),t,.16+.03*i,s*.3,.3)
    x=N_(.57);t=np.arange(x)/R;M(flt(G.normal(size=(x,2)),bp(32,150))*((t/.57)**1.6*(.7+.3*np.sin(TAU*(12+10*t)*t)))[:,None],.5,1.5,0,.05)
    # 터짐
    M(drums(7 if B else 5,54 if B else 60,1.6,1),X,1.25,0,.32);M(sub(1.6 if B else 1.1,120,33 if B else 40,.5 if B else .3),X,.95,0,0);M(tam(4.5,60,9000,1,.5),X,.8 if B else .5,0,.3)
    for p in(-.3,.3):M(hitn(.5,450,9000,.08)*1.1,X,.55,p,.4)
    for n in((26,38,45,50) if B else (38,45,50)):M(brass(mt(n),1.5,[(0,0),(.03,1),(.22,.72),(.8,.35),(1.5,0)],3,.25 if n<40 else -.25,top=3000),X+.002,.42,0,.4)
    M(grains(1.3 if B else 1,90 if B else 55,2500,11000,.006),X+.03,.35,0,.25);M(add(modes(.5,(170 if B else 195)*np.array([1,1.58,2.31,3.37]),[.6,.5,.3,.2],.07),hitn(.1,250,2400,.03)),X+.21,.25,.2,.3)
    # 떠오름: 범종, 현, 합창, 가야금
    L=d-X-.1;M(bell(mt(50 if B else 57),L),X+.1,.62,0,.45)
    for n,s,g in((50,-.4,.9),(57,-.15,.9),(62,.2,.8),(64,.35,.5),(69,.45,.55)):M(strings(mt(n),L,[(0,0),(.35,.6),(.7,.68),(L*.6,.45),(L,0)],8,s,.3),X+.08,.27*g,0,.55)
    for n in((50,57,62,69) if B else (57,62)):M(choir(mt(n),L,[(0,0),(.4,.75),(L*.55,.6),(L,0)],8,'a' if B else 'o'),X+.08,.34 if B else .22,0,.6)
    for i,n in enumerate((50,57,62,64,69,74,76)[:7 if B else 5]):M(pluck(mt(n),2.2),X+.16+.062*i,.3,-.5+.16*i,.5)
    return M.out(cut=(1.07,X))
def level():
    """레벨 오름: 북이 달려 들어와 금관이 열리고 현과 합창이 차오름"""
    M=Mix(4.4);X=.42
    for t,g in((0,.5),(.14,.42),(.28,.62)):M(drums(3,74,.9,.7),t,g,0,.25)
    M(rtam(.42,120,9000,2),0,.5,0,.15)
    for i,n in enumerate((50,52,57,59,62,64,69,71,74)):M(pluck(mt(n),1.6),.1+.036*i,.22+.015*i,-.6+.14*i,.4)
    for n in(38,45):M(strings(mt(n),.44,[(0,0),(.42,.8),(.44,.5)],8,0,.5,1,11),0,.35,0,.3)
    M(drums(6,60,1.6,1),X,1.1,0,.35);M(sub(1,110,42,.3),X,.7);M(timp(mt(38)),X,.7,.15,.4);M(tam(4,80,9500,.9,.35),X,.5,0,.35)
    for n,g in((38,1),(45,.9),(50,1),(54,.75),(57,.8)):M(brass(mt(n),2.4,[(0,0),(.035,.95),(.25,.66),(.9,.85),(1.5,.5),(2.4,0)],3,.3 if n<46 else -.3,.3,2500),X,.34*g,0,.45)
    for n,s,g in((50,-.5,.8),(57,-.3,.9),(62,-.1,1),(66,.25,.8),(69,.4,.8),(74,.5,.5)):M(strings(mt(n),3.6,[(0,0),(.12,.6),(.9,.95),(1.8,.55),(3.6,0)],9,s,.3),X,.26*g,0,.55)
    for n in(50,57,62,66):M(choir(mt(n),3.5,[(0,0),(.25,.5),(.9,.95),(1.8,.55),(3.5,0)],8,'a'),X+.02,.3,0,.6)
    M(bell(mt(62),3.6),X,.42,.1,.5);M(timp(mt(33)),X+.72,.34,-.1,.4);M(drums(4,66,1.2,.8),X+.9,.5,0,.4)
    return M.out()
def uniq():
    """이름난 물건: 한 번의 깊은 울림, 숨, 그리고 금빛으로 벌어지는 화음"""
    M=Mix(4.6);M(drums(4,50,1.5,.9,skin=.7),0,.85,0,.35);M(sub(1.4,95,36,.45),0,.8);M(jing(mt(38),4.4),0,.75,0,.4);M(bell(mt(45),4.5),.01,.55,0,.5)
    for i,n in enumerate((45,50,57,60,62,65,69,72,74,77,81)):M(pluck(mt(n),2.8),.16+.048*i+.0016*i*i,.3-.006*i,-.7+.14*i,.5)
    for n,s,g in((38,0,1),(45,-.3,.9),(53,.2,.7),(57,-.2,.8),(60,.35,.55),(65,.45,.5)):M(strings(mt(n),4.3,[(0,0),(.3,.35),(1.05,.85),(2,.5),(4.3,0)],9,s,.3,n<46),.12,.27*g,0,.55)
    for n in(50,57,60,65,69):M(choir(mt(n),4.2,[(0,0),(.45,.45),(1.1,.95),(2,.55),(4.2,0)],8,'a' if n<60 else 'o'),.14,.27,0,.65)
    for n in(38,45,50):M(brass(mt(n),2.6,[(0,0),(.7,.3),(1.05,.62),(1.5,.4),(2.6,0)],3,.25,.3,2000,0),.1,.3,0,.5)
    M(rtam(.9,200,9500,2.5),.15,.45,0,.3);M(tam(3.4,110,9500,.7,.6),1.05,.38,0,.4);M(timp(mt(38)),1.05,.5,.1,.45);M(stone(mt(86),1.6),1.05,.2,.4,.6);M(stone(mt(81),1.6),1.13,.16,-.4,.6)
    return M.out(drive=1.3,peak=.8)
def bossdie():
    """우두머리 쓰러짐: 큰 충격, 무너지는 금관, 땅울림, 멀어지는 징"""
    M=Mix(7);M(drums(9,48,2,1.1),0,1,0,.4);M(sub(2.4,130,29,.75),0,1.1);M(tam(6.5,48,8500,1.1,.7),0,.95,0,.35)
    for p in(-.4,.4):M(hitn(.9,280,7000,.15),0,.7,p,.4)
    for n in(26,33,38,41,45):M(brass(mt(n),1.5,[(0,0),(.03,1.05),(.5,.7),(1.1,.5),(1.5,0)],4,0,.5,3400),0,.36,0,.4)
    for t,C,e in((1.15,(22,34,41,46,50),.85),(2.25,(21,33,40,45,49),.8),(3.3,(26,38,45,50,57),1)):
        M(drums(6,50,1.6,.9),t,.85 if t<3 else 1.1,0,.4);M(timp(mt(C[1]+(12 if C[1]<36 else 0))),t,.6,.1,.45);L=1.5 if t<3 else 3.4
        for n in C:
            M(brass(mt(n),L,[(0,0),(.05,e),(L*.45,e*.6),(L,0)],3,.25 if n<40 else -.25,.35,2600),t,.3,0,.45)
            if n>30:M(strings(mt(n),L+.2,[(0,0),(.15,.8),(L*.5,.7),(L+.2,0)],8,U(-.4,.4),.3,n<46),t-.02,.25,0,.5)
    for n in(50,57,62,64):M(choir(mt(n),3.6,[(0,0),(.35,.9),(1.4,.6),(3.6,0)],9,'a'),3.3,.34,0,.65)
    for t in np.cumsum(np.linspace(.13,.04,26))+1.2:
        if t<3.25:M(drum(58,.5,.5,.5),t,.1+.16*(t-1.2)/2,U(-.5,.5),.4)
    M(grains(2.6,120,300,3800,.03,1.3),.12,.3,0,.35);M(sub(2.2,80,30,.7),3.3,.8);M(jing(mt(33),3.6),3.3,.9,0,.5);M(tam(3.6,60,9000,.8,.6),3.3,.5,0,.4)
    return M.out(fade=1.4,drive=4.2)
def hits():
    """짧은 타격: 이미 있는 재질 소리에 가죽북의 몸통과 작은 방의 울림을 입힘"""
    import json,re
    P=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));X=json.loads(re.search(r'/\*HSX\*/(.*?)/\*X\*/',open(P+'/g_hsd.js',encoding='utf-8').read(),re.S)[1]);a,r=sf.read(P+'/snd/hsd.mp3');a=a if a.ndim==1 else a.mean(1);mk=np.argmax(np.abs(a[:int(r*.17)]));room=hall(.45,(.3,.26,.16),.003,9);O=[]
    for w,f,n,v in(('blade',118,5,.72),('axe',88,4,.85),('blunt',76,4,.95)):
        for i in range(n):
            M=np.zeros((N_(.75),2));L=[]
            for k in(w,'flesh'):
                q=X[k][i%len(X[k])];L.append(a[mk+int(q[0]*r):mk+int((q[0]+q[1])*r)])
            for x,g in((L[0],1),(L[1],.75),(modes(.4,f*U(.93,1.08)*np.array([1,1.6,2.15,2.7,3.5]),[1,.5,.3,.18,.1],[.075,.05,.035,.025,.02],gl=.45,gt=.018)*.5,.75),(hitn(.12,180,1300,.018)*.5,.8)):
                x=x[:len(M)];M[:len(x)]+=pan(x,U(-.08,.08))*g
            M+=conv(flt(M,hp(200,1)),room)[:len(M)]*.35;M=np.tanh(M/np.abs(M).max()*1.8);O.append((w,M*.9/np.abs(M).max()*v))
    return O
if __name__=='__main__':
    O=sys.argv[1];os.makedirs(O,exist_ok=True);W=sys.argv[2:]
    for n,f in dict(fuse1=lambda:fuse(0),fuse2=lambda:fuse(1),level=level,uniq=uniq,bossdie=bossdie,hits=lambda:np.concatenate([x for _,x in hits()])).items():
        if not W or n in W:G=np.random.default_rng(7);np.save(f'{O}/{n}.npy',f().astype('f4'));print(n,flush=True)
