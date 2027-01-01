"""효과음 새 묶음(시험판, 아직 게임에 넣지 않음). 화면에서 실제로 일어나는 일(쇠·살·뼈·나무·돌·불·얼음·벼락)에서 시작하고,
   웅장함은 가락이 아니라 무게·겹·빈틈·울림으로 냄. 징·범종·북은 밑에 깔리는 빛깔로만.
   python fx.py 나올폴더   → 이름_번호.npy, room_*.npy.  물체의 울림 재료는 orc.py 의 것을 씀(현·금관·합창은 쓰지 않음)"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from numba import njit
import orc
from orc import R,N_,U,flt,lp,hp,bp,modes,hitn,add,jing,bell,_walk,sd
@njit(cache=True,fastmath=True)
def _svf(x,f,q):   # 때마다 자리가 바뀌는 바람 구멍
    n=len(x);o=np.empty(n);a=0.;b=0.
    for i in range(n):
        g=np.tan(3.14159265*min(f[i],18000.)/44100);k=1/q;h=(x[i]-(k+g)*a-b)/(1+k*g+g*g);v=g*h+a;a=g*h+v;l=g*v+b;b=g*v+l;o[i]=v*k
    return o
def noise(d):return orc.G.normal(size=N_(d))*.4
def cur(d,P):return np.interp(np.arange(N_(d))/R,[p[0] for p in P],[p[1] for p in P])
def air(d,F,E,q=1.1,rough=.5):
    """움직이는 것이 가르는 바람. F=[(때,높이)] E=[(때,세기)]"""
    n=N_(d);f=np.exp(cur(d,[(t,np.log(v)) for t,v in F]));return _svf(noise(d),f,q)*cur(d,E)*(1+rough*_walk(n,500,.03,sd()))
def put(o,x,t,g=1.):
    i=N_(t);x=x[:max(0,len(o)-i)];o[i:i+len(x)]+=x*g;return o
def crack(d,n,lo,hi,dc=(.0006,.004),sh=2.2,head=1.):
    """부서짐: 자잘한 금이 처음에 몰려 터지고 드문드문 이어짐. 금마다 높이와 길이가 다름"""
    o=np.zeros(N_(d+.04))
    for i in range(n):
        q=0 if i==0 else U(0,1)**sh;c=np.exp(U(np.log(lo),np.log(hi)));put(o,hitn(.035,c*.6,c*1.7,U(*dc)*(1+700/c),.0002),q*d,(head if i==0 else U(.12,1)**1.5)*(1-.75*q))
    return o
def knock(f0,f1,dc,d=.5,drv=1.6,at=.0025):
    """몸통에 실리는 무게: 빠르게 내려앉는 낮은 떨림을 눌러 배음을 냄(작은 스피커에도 남게)"""
    t=np.arange(N_(d))/R;f=f1+(f0-f1)*np.exp(-t/.022);x=np.sin(orc.TAU*np.cumsum(f)/R)*np.exp(-t/dc)*np.minimum(1,t/at);return np.tanh(x*drv*1.25)*.42
def wet(d):
    """살과 피: 눌렸다 떨어지는 물기. 방울 소리처럼 튀지 않게 낮고 거칠게"""
    n=N_(d);r=np.clip(.5+1.6*_walk(n,260,.05,sd()),0,2);f=cur(d,[(0,520),(d*.35,1150),(d,430)]);return _svf(noise(d),f,1.6)*r*cur(d,[(0,0),(.004,1),(d*.3,.55),(d,0)])+flt(noise(d),bp(160,620))*np.exp(-np.arange(n)/R/(d*.25))*1.3
def iron(d,f,dc,n=9):   # 갑옷·날붙이: 울리기 전에 죽는 둔한 쇠
    F=f*np.cumprod(np.concatenate([[1],U(1.13,1.42,n-1)]));F=F[F<5200];k=len(F);return modes(d,F,U(.4,1,k)/(1+np.arange(k)*.35),dc*U(.6,1.2,k)/(1+np.arange(k)*.3),2e-4)*.5
def roar(d,E,lo=60,hi=1800,flut=9):
    """불길: 낮게 으르렁대며 너울거리는 바람"""
    n=N_(d);s=np.clip(1+1.4*_walk(n,int(R/flut),.004,sd()),.15,2.6);a=flt(noise(d),bp(lo,420,1.2))*1.9*s;b=_svf(noise(d),np.clip(hi*(.55+.45*s),200,6000),.8)*s**1.5;return (a+b*.75)*cur(d,E)
def embers(d,n,sh=1.5):
    o=np.zeros(N_(d)+3000)
    for _ in range(n):
        q=U(0,1)**sh;put(o,hitn(.02,U(700,1800),U(3200,7000),U(.0008,.004),.0002),q*d,U(.1,1)**2*(1-.6*q))
    return o
def stones(d,n,f=(220,1500),sh=1.6):
    """돌과 흙이 튀어 떨어짐"""
    o=np.zeros(N_(d)+6000)
    for _ in range(n):
        q=U(0,1)**sh;c=np.exp(U(*np.log(f)));put(o,add(modes(.06,c*np.array([1,1.7,2.6]),[1,.5,.25],U(.004,.011)),hitn(.03,c,c*5,.003)*.9),q*d,U(.15,1)**1.6*(1-.7*q))
    return o
def rumble(d,E,lo=28,hi=170,bumps=8):
    n=N_(d);t=np.arange(n)/R;s=np.full(n,.25)
    for _ in range(bumps):
        c=U(0,d*.75);s+=U(.3,1)*np.clip((t-c)/.03,0,1)*np.exp(-np.maximum(t-c,0)/U(.1,.35))
    return flt(noise(d),bp(lo,hi))*s*cur(d,E)*3
def wide(x,w=.5,f=500):
    """낮은 곳은 가운데, 위는 두 귀로 벌림"""
    h=flt(x,hp(f,1));l=x-h;z=np.zeros(N_(.0113));h2=np.concatenate([z,h])[:len(x)];h1=np.concatenate([z[:N_(.0071)],h])[:len(x)];return np.stack([l+h*(1-w*.5)+h1*w*.6,l+h*(1-w*.5)+h2*w*.6],1)
TILT=-2.5   # 옥타브마다 내려가는 정도: 모든 소리가 같은 바탕 빛깔을 갖게 함
def tone(x,k=.68,mx=11.):
    n=len(x);F=1<<int(np.ceil(np.log2(n+4096)));X=np.fft.rfft(x,F,axis=0);f=np.fft.rfftfreq(F,1/R)+1e-3;P=np.abs(X)**2 if x.ndim==1 else (np.abs(X)**2).sum(1)
    c=np.geomspace(45,13000,26);e=np.array([10*np.log10(P[(f>=a*.84)&(f<a*1.19)].sum()+1e-12) for a in c]);t=TILT*np.log2(c/300)-np.where(c<130,(130-c)*.10,0);w=np.exp(-(np.log2(c/500)/2.6)**2);m=((e-t)*w).sum()/w.sum()
    g=np.clip((t+m-e)*k,-mx,mx);z=c>2300;g[z]=np.minimum(g[z],5);H=10**(np.interp(np.log2(f),np.log2(c),g)/20)*hp(30,2)(f)*lp(12500,2)(f)
    return np.fft.irfft(X*(H if x.ndim==1 else H[:,None]),F,axis=0)[:n]
def fin(x,drv=1.9,fade=.06,k=.68,w=.35):
    x=tone(x,k)
    if x.ndim==1 and w:x=wide(x,w)
    x=np.tanh(x/np.abs(x).max()*drv);m=min(len(x)//2,N_(fade));z=np.linspace(1,0,m);z=z*z*(3-2*z);x[-m:]*=z if x.ndim==1 else z[:,None];return x/np.abs(x).max()
def Z(d,*L):   # [(소리, 때, 크기) …] 를 한 자리에
    o=np.zeros(N_(d))
    for x,t,g in L:put(o,x,t,g)
    return o
# ── 무기 ──
def blade(i):return fin(Z(.34,(air(.11,[(0,1500),(.02,4200),(.1,1300)],[(0,0),(.004,1),(.03,.8),(.11,0)],.8,1.2),0,1.5),(hitn(.05,900,5200,.006),0,1.1),(knock(U(165,200),78,.045,.25),.002,.75),(iron(.16,U(620,760),.014),.001,.45)))
def axe(i):return fin(Z(.5,(hitn(.06,500,4200,.009),0,1.3),(knock(U(130,155),54,.085,.4,2),.001,1.25),(crack(.05,16,350,1900),.003,.8),(iron(.2,U(330,400),.022),0,.5),(wet(.16),.02,.4)))
def blunt(i):return fin(Z(.55,(hitn(.08,180,2200,.014),0,1.5),(knock(U(112,130),44,.11,.5,2.2),0,1.5),(modes(.15,U(.95,1.05)*np.array([205,338,520,790]),[1,.7,.4,.25],.016),0,.7)))
# ── 맞는 것 ──
def flesh(i):return fin(Z(.3,(wet(U(.17,.24)),.004,1),(hitn(.1,140,760,.022),0,1.1)))
def bone(i):return fin(Z(.36,(crack(U(.1,.17),22,520,2600,(.0008,.005)),0,1.1),(modes(.1,U(.9,1.1)*np.array([410,690,1130,1720]),[1,.8,.5,.3],.009),0,.9),(stones(.2,7,(500,1700)),.07,.35)))
def armor(i):return fin(Z(.4,(iron(.3,U(430,520),.03,11),0,1.2),(hitn(.05,600,4800,.005),0,1),(iron(.2,U(700,900),.012),U(.03,.05),.35),(hitn(.12,200,1100,.02),.002,.7)))
# ── 바람 ──
def swing(i):
    d=U(.2,.25);return fin(air(d,[(0,260),(d*.62,U(950,1200)),(d,380)],[(0,0),(d*.35,.3),(d*.64,1),(d*.8,.4),(d,0)],1,.9),1.2,.03)
def swingh(i):
    d=U(.34,.4);return fin(add(air(d,[(0,130),(d*.68,U(520,640)),(d,190)],[(0,0),(d*.4,.3),(d*.7,1),(d*.85,.4),(d,0)],1.1,1.1),air(d,[(0,420),(d*.68,1500),(d,500)],[(0,0),(d*.5,.1),(d*.7,.5),(d,0)],.9,1.1)),1.3,.04)
# ── 치명타·처치 ── 치명타 앞의 빈틈은 틀 때 만듦
def crit(i):return fin(add(Z(1.25,(hitn(.1,350,6500,.011),0,2),(knock(155,38,.2,.9,2.6),0,1.9),(crack(.13,40,420,3000),.002,1.3),(iron(.35,300,.035,11),0,.8),(wet(.22),.03,.7),(knock(82,40,.16,.6,1.8),.095,.75),(roar(.8,[(0,1),(.12,.5),(.8,0)],50,700),.01,.4)),jing(65,1.25)[:,0]*.3),2.3,.35,.95)
def kill(i):
    """쓰러짐: 마지막 일격 → 무릎 → 몸이 흙바닥에 떨어짐"""
    a=U(.25,.31);return fin(Z(.95,(hitn(.07,250,3600,.012),0,1.4),(knock(140,46,.12,.6,2.2),0,1.5),(crack(.09,18,400,2000),.004,.8),(wet(.26),.01,.9),(knock(95,52,.05,.3),a,.5),(knock(88,44,.085,.4,1.8),a+.1,.8),(flt(noise(.3),bp(120,1500,1.2))*np.exp(-np.arange(N_(.3))/R/.05),a+.1,.5),(stones(.22,9,(300,1400)),a+.12,.3)),2.1,.2,.92)
def killbone(i):
    o=Z(1.1,(hitn(.06,300,4200,.009),0,1.3),(knock(135,50,.09,.5,2),0,1.2),(crack(.16,46,480,2900),0,1.4))
    for k in range(13):
        t=.1+U(0,1)**1.2*.75;put(o,modes(.09,U(330,720)*np.array([1,1.62,2.5,3.4]),[1,.7,.4,.2],U(.007,.014)),t,U(.3,.8)*(1-.6*t))
    return fin(o,1.6,.2)
def hurt(i):return fin(Z(.6,(knock(118,50,.1,.5,2.2),0,1.5),(hitn(.1,180,1900,.018),0,1.3),(wet(.15),.01,.5),(iron(.2,380,.016),.006,.45),(flt(noise(.25),bp(200,1100))*np.exp(-np.arange(N_(.25))/R/.06),.03,.35)),2,.12,.92)
def block(i):return fin(Z(.75,(hitn(.06,500,5200,.006),0,1.3),(modes(.3,U(.96,1.04)*np.array([168,262,395,610,930]),[1,.8,.6,.4,.25],[.05,.04,.03,.02,.012]),0,1.3),(iron(.5,U(470,540),.055,10),0,.9),(knock(120,62,.07,.3),0,.9),(modes(.12,[190,310,480],[.6,.4,.2],.02),.06,.3)),2,.2,.9)
# ── 기술 ──
def firecast(i):return fin(Z(.75,(roar(.7,[(0,0),(.09,1),(.25,.6),(.7,0)],70,1500),0,1),(air(.5,[(0,180),(.16,1300),(.5,420)],[(0,0),(.12,1),(.5,0)],.8,1),0,.9),(knock(70,46,.12,.4,1.5,.03),.02,.7),(embers(.6,20),.05,.45)),1.4,.2)
def fireball(i):return fin(Z(2.1,(hitn(.12,120,5200,.016),0,2.1),(knock(120,32,.3,1.3,2.6),0,1.9),(roar(1.9,[(0,1.6),(.07,1),(.35,.55),(1,.2),(1.9,0)],45,2100),0,1.2),(stones(.9,26,(150,1000)),.07,.55),(embers(1.6,80),.05,.6),(rumble(1.8,[(0,1),(1.8,0)],28,120,4),.02,.7)),2,.6)
def icecast(i):return fin(Z(.7,(air(.55,[(0,500),(.2,1900),(.55,900)],[(0,0),(.15,.9),(.55,0)],.7,1),0,.7),(crack(.35,34,900,3600,(.0005,.0025),1,.5),.04,.8),(knock(95,60,.08,.3,1.4,.02),.03,.5)),1.3,.15)
def ice(i):
    """얼음: 두꺼운 얼음장이 쩍 갈라지고 조각이 쏟아짐"""
    t=np.arange(N_(.5))/R;o=Z(1.6,(hitn(.07,700,6000,.006),0,1.7),(crack(.2,70,500,3800,(.0005,.004)),0,1.5),(knock(150,48,.12,.6,2.2),0,1.3),(np.sin(orc.TAU*np.cumsum(130+680*np.exp(-t/.05))/R)*np.exp(-t/.09)*np.minimum(1,t/.004),.006,.33))
    for k in range(46):
        q=U(0,1)**1.7;c=U(900,2700);put(o,add(modes(.05,c*np.array([1,1.47,2.2]),[1,.6,.3],U(.003,.010)),hitn(.02,c,c*3,.002)*.8),.09+q*1.1,U(.1,.55)*(1-.7*q))
    return fin(o,1.7,.4)
def thunder(i):
    """벼락: 지직 달려 내려와 쪼개지고, 산을 넘어 굴러감"""
    X=.095;o=Z(3.4,(crack(.075,44,900,5200,(.0004,.0015),.8,.4),0,.9))
    for t,g in((0,1),(.055,.55),(.13,.75),(.24,.4)):put(o,hitn(.3,160,7000,.028*(1+t*3)),X+t,2*g);put(o,crack(.09,24,500,4200),X+t,1.2*g)
    put(o,knock(105,30,.35,1.4,2.6),X,1.9);put(o,rumble(3.1,[(0,1),(.3,.9),(1.2,.5),(3.1,0)],26,230,13),X+.05,1.5);put(o,stones(.7,16,(180,1100)),X+.08,.4);return fin(add(o,jing(55,3.2)[:,0]*.22),2.1,1)
# ── 줍기 ── 작고 가까움
def gold(i):
    o=Z(.42,(hitn(.1,200,1300,.018),.01,.7))
    for k in range(5+i%3):F=U(1500,2300);put(o,add(modes(.09,F*np.array([1,1.38,1.91,2.4]),[1,.7,.4,.2],U(.007,.016)),hitn(.01,1500,5000,.0015)*.6),U(0,.15)+.02*k,U(.35,.9))
    return fin(o,1.2,.1,.3)
def pick(i):return fin(Z(.45,(flt(noise(.16),bp(180,1700,1.2))*cur(.16,[(0,0),(.012,1),(.05,.4),(.085,.75),(.16,0)]),0,1),(iron(.2,U(520,640),.016),.05,.6),(knock(105,70,.03,.15),.055,.5),(iron(.12,U(800,1000),.009),.11,.25)),1.2,.1,.35)
def rune(i):return fin(add(Z(1.1,(modes(.2,np.array([290,455,730,1180]),[1,.8,.5,.3],[.035,.025,.015,.01]),0,1.1),(hitn(.05,300,3000,.006),0,1),(modes(.1,[340,560,880],[1,.6,.3],.014),.085,.45),(rumble(.9,[(0,0),(.12,1),(.9,0)],45,200,3),.03,.4)),bell(146.8,1.1,.05)[:,0]*.35),1.3,.4)
def uniq(i):
    """이름난 물건: 무거운 쇠가 돌바닥에 떨어져 흙을 울리고, 멀리서 범종이 받음"""
    d=3.4;x=tone(wide(Z(d,(hitn(.09,250,5200,.01),0,1.6),(knock(125,38,.2,.9,2.3),0,1.6),(iron(.7,255,.085,11),0,1.1),(stones(.5,14,(250,1300)),.04,.4),(iron(.3,300,.03),.17,.5),(knock(95,55,.05,.2),.17,.5),(rumble(1.6,[(0,1),(1.6,0)],28,120,4),0,.6)),.4),.6);n=len(x)
    for y,t,g in((bell(98,d,.012),.34,.75),(bell(146.8,d,.012),.78,.6),(jing(73.4,d),0,.45)):k=N_(t);x[k:]+=y[:n-k]*g
    return fin(x,1.8,1.1,.45)
def fuse(B):
    """조화의 함. 재료 .18 .26 .34, 뚜껑 .50, 걸쇠 여덟 .58~1.02, 숨죽임 1.07~1.15, 터짐 1.15"""
    d=3.6 if B else 2.75;X=1.15;a=np.zeros(N_(X))
    for t,f in((.18,560),(.26,690),(.34,450)):put(a,iron(.14,f,.014),t,.7);put(a,modes(.12,U(.95,1.05)*np.array([172,288,460]),[1,.7,.4],.022),t,.6);put(a,hitn(.05,250,3400,.006),t,.7)
    put(a,knock(112,42,.14,.5,2.4),.5,1.7);put(a,hitn(.1,140,2800,.016),.5,1.8);put(a,modes(.4,np.array([104,164,242,350,505,720]),[1,.8,.6,.4,.25,.15],[.09,.07,.05,.035,.02,.014]),.5,1);put(a,iron(.2,420,.018),.535,.45)
    L=.65;q=np.arange(N_(L))/R/L;put(a,rumble(L,[(0,.15),(L,1)],30,150,6)*(.7+.3*np.sin(orc.TAU*(8+9*q)*q)),.5,1.1);put(a,air(L,[(0,140),(L,620)],[(0,0),(.1,.15),(L,1)],1,1.3),.5,.7);put(a,stones(.55,30,(260,1500),.7),.56,.35)
    for i in range(8):put(a,add(iron(.12,300+22*i,.02,7),modes(.08,[190+9*i,330+14*i],[.8,.4],.014),hitn(.02,700,4200,.0025)),.58+i*.44/7,.45+.07*i)
    a=tone(a,.6);a=np.tanh(a/np.abs(a).max()*2.1)*.62;a*=np.interp(np.arange(len(a))/R,[1.07,1.118],[1,.004])
    p=Z(d-X,(hitn(.14,110,7000,.018),0,2.3),(knock(130,30 if B else 36,.42 if B else .28,1.5,2.7),0,2.1),(iron(.5,210,.05,11),0,1),(crack(.12,26,350,2600),0,.9),(air(1.1,[(0,2200),(.12,900),(1.1,260)],[(0,1),(.1,.8),(1.1,0)],.7,1),.01,.8),(roar(1.2,[(0,1),(.15,.6),(1.2,0)],45,1300),0,.8),(embers(1.3 if B else .9,60 if B else 36),.03,.5),(add(modes(.3,[150,236,346,505],[1,.8,.5,.3],.045),hitn(.06,200,2200,.012)),.21,.7),(rumble(d-X,[(0,1),(d-X,0)],28,130,5),0,.9 if B else .6))
    p=tone(p,.6);P=wide(np.tanh(p/np.abs(p).max()*2),.5);k=N_(.08);P[k:]+=bell(98 if B else 130.8,d-X,.03)[:len(P)-k]*(.6 if B else .45)+(jing(65.4,d-X)[:len(P)-k]*.4 if B else 0)
    o=np.concatenate([wide(a,.35),P/np.abs(P).max()]);m=N_(.8);z=np.linspace(1,0,m)[:,None];o[-m:]*=z*z*(3-2*z);return flt(o,hp(28))
def room(kind='field'):
    """들판: 가까운 흙과 먼 산줄기가 돌려주는 짧고 어두운 울림. 굴: 길고 낮음. 마을: 부드러운 담벼락"""
    d,rt,er,c={'field':(1.1,(.75,.6,.3),((.012,.05),(.09,.2)),4200),'cave':(2.8,(2.6,2,.7),((.01,.07),(.07,.16)),3600),'town':(.6,(.35,.35,.2),((.008,.04),(.03,.07)),5200)}[kind];g=np.random.default_rng(3);n=N_(d);t=np.arange(n)/R;o=np.zeros((n,2))
    for ch in range(2):
        w=g.normal(size=n)
        for (a,b),T in zip(((90,400),(400,2200),(2200,7000)),rt):o[:,ch]+=flt(w,bp(a,b,1.5))*10**(-3*t/T)*.02
        for a,b in er:
            for i in range(7):o[N_(g.uniform(a,b)),ch]+=g.choice([-1,1])*g.uniform(.05,.2)
    return flt(o,lambda f:lp(c,1)(f)*hp(110,1)(f))
# 이름: (만드는 것, 갈래 수, 크기 dB). 크기 사다리: 줍기 < 바람 < 타격 < 처치 < 기술 < 치명타 < 큰 기술
REG=dict(swing=(swing,4,-25),swingh=(swingh,3,-22),blade=(blade,5,-15),axe=(axe,4,-13.5),blunt=(blunt,4,-13),flesh=(flesh,5,-19),bone=(bone,4,-18),armor=(armor,4,-18),crit=(crit,2,-8),kill=(kill,4,-12),killbone=(killbone,3,-12),hurt=(hurt,3,-12.5),block=(block,3,-14),firecast=(firecast,2,-18),fireball=(fireball,2,-9),icecast=(icecast,2,-19),ice=(ice,2,-10),thunder=(thunder,2,-8),gold=(gold,4,-24),pick=(pick,3,-23),rune=(rune,1,-19),uniq=(uniq,1,-11.5),fuse1=(lambda i:fuse(0),1,-11),fuse2=(lambda i:fuse(1),1,-10))
if __name__=='__main__':
    O=sys.argv[1];os.makedirs(O,exist_ok=True);import hsd
    for n,(f,k,db) in REG.items():
        for i in range(k):
            orc.G=np.random.default_rng(1000+sum(map(ord,n))*17+i);x=f(i);y=x.mean(1);x=x*10**((db-(hsd.loud(y)+hsd.loud(flt(y,bp(330,9000)))+4)/2)/20);np.save(f'{O}/{n}_{i}.npy',x.astype('f4'))
        print(n,k,f'{len(x)/R:.2f}s','peak',round(float(np.abs(x).max()),2),flush=True)
    for k in('field','cave','town'):np.save(f'{O}/room_{k}.npy',room(k).astype('f4'))
