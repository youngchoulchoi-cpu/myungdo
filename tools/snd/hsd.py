# 타격·피격 소리 모음 만들기: python hsd.py <임시 폴더>
#   → snd/hsd.mp3 와 g_hsd.js 의 표(HSX). 녹음을 쓰지 않고 모두 물체의 울림(모드)·부서짐(알갱이)·바람으로 빚음.
#   필요한 것: numpy scipy numba soundfile. 겹(무기 머리 + 맞은 재질 + 배를 치는 낮은 소리 + 속성)으로 나눠 담고 게임이 그때그때 겹침.
import sys,os,re,json,zlib
import numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter,sosfilt,fftconvolve
R=44100
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..')
G=np.random.default_rng(1)
U=lambda a,b:float(G.uniform(a,b))
N=lambda s:int(round(s*R))
T=lambda n:np.arange(n)/R
def J(f,k):return f*(1+U(-k,k))
def nz(n):return G.standard_normal(n)
def bp(x,lo,hi,o=2):
    lo=max(20,lo);hi=min(R*.48,hi)
    return sosfilt(butter(o,[lo,hi],'bandpass',fs=R,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,R*.48),'lowpass',fs=R,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'highpass',fs=R,output='sos'),x)
def env(n,at,ta):t=T(n);return np.minimum(1,t/max(at,1e-5))*np.exp(-t/ta)
# 띠마다 사그라지는 빠르기가 다른 잡음. 높은 소리일수록 빨리 죽는 것이 진짜 부딪힘의 꼴
def nb(L,bands):
    n=N(L);o=np.zeros(n)
    for b in bands:
        lo,hi,a,ta=b[:4];at=b[4] if len(b)>4 else .0004
        x=bp(nz(n+2048),lo,hi)[2048:];x/=x.std()+1e-9;o+=a*x*env(n,at,ta)
    return o
# 물체의 울림. F 높이, A 크기, D 사그라지는 시간, hard 닿아 있는 시간(짧을수록 딱딱함)
def md(L,F,A,D,hard=.00025,split=0):
    n=N(L);t=T(n);o=np.zeros(n)
    for f,a,d in zip(F,A,D):
        if f>R*.45 or f<20:continue
        m=min(n,N(d*8)+8);o[:m]+=a*np.exp(-t[:m]/d)*np.sin(2*np.pi*f*t[:m])
        if split:g=f*(1+U(.2,1)*split);o[:m]+=a*.7*np.exp(-t[:m]/(d*U(.7,1.2)))*np.sin(2*np.pi*g*t[:m])
    k=max(3,N(hard));w=np.sin(np.pi*(np.arange(k)+.5)/k);return fftconvolve(o,w/w.sum())[:n]
# 재질 하나: lo~hi 에 m 개의 울림, eta 는 안에서 잃는 몫(쇠 .004, 나무 .025, 뼈 .04)
def body(L,lo,hi,m,eta,a=1,tilt=-.35,hard=.0003,cap=.4,split=.004):
    F=np.sort(np.exp(G.uniform(np.log(lo),np.log(hi),m)));A=a*(F/lo)**tilt*G.uniform(.35,1,m)/np.sqrt(m)*1.6
    return md(L,F,A,np.minimum(cap,1/(np.pi*F*eta))*G.uniform(.55,1.1,m),hard,split)
def put(o,x,at=0,a=1):
    i=N(at);m=min(len(o)-i,len(x))
    if m>0:o[i:i+m]+=x[:m]*a
    return o
def add(L,*P):
    o=np.zeros(N(L))
    for p in P:put(o,p[0],p[2] if len(p)>2 else 0,p[1])
    return o
# 배를 치는 낮은 소리. 살짝 찌그러뜨려 150~400Hz 배음을 만들어 휴대전화에서도 들리게
def th(L,f0,f1,tp,ta,dr=1.6,at=.0012):
    n=N(L);t=T(n);f=f1+(f0-f1)*np.exp(-t/tp);x=np.sin(2*np.pi*np.cumsum(f)/R)*np.minimum(1,t/at)
    x=np.tanh((x+.18)*dr)-np.tanh(.18*dr);return hp(x*np.exp(-t/ta),28)
# 금 가고 부서지는 알갱이. 때는 지수로 드문드문. fr 높이, tr 길이
def crk(L,n,ta,fr,tr,at=0,pw=2.2,kt=3,click=.6):
    o=np.zeros(N(L)+400)
    for i in range(n):
        t=at+(G.exponential(ta) if ta>0 else 0);i0=N(t)
        if i0>=N(L):continue
        a=(.12+G.random()**pw)*np.exp(-(t-at)/(ta*3.2+1e-4));f=np.exp(U(np.log(fr[0]),np.log(fr[1])));d=U(*tr);m=min(len(o)-i0,N(d*6)+40);tt=T(m);x=np.zeros(m)
        for r in (1,U(1.4,1.9),U(2.2,3.1))[:kt]:
            if f*r<R*.45:x+=np.sin(2*np.pi*f*r*tt)*np.exp(-tt*r**.7/d)/r**.5
        x*=np.minimum(1,tt/.00012);c=nz(min(m,18))*np.exp(-np.arange(min(m,18))/5)*click;x[:len(c)]+=c;o[i0:i0+m]+=a*x
    return o[:N(L)]
# 찢김: 아주 잦은 알갱이가 겹친 소리
def tear(L,at,ln,lo,hi,a=1,rate=5200,up=.25):
    n=N(L);o=np.zeros(n);i0=N(at);m=min(n-i0,N(ln*2.2));t=T(m)/ln
    e=np.minimum(1,t/up)*np.exp(-np.maximum(0,t-up)*2.6);imp=(G.random(m)<rate/R)*G.standard_normal(m)*(.3+G.random(m)**3*2)
    x=bp(imp,lo,hi);x/=np.abs(x).max()+1e-9;o[i0:i0+m]=x*e*a;return o
# 물기: 방울이 터지며 높아짐
def wet(L,n,at,ta,f=(260,1300),a=1):
    o=np.zeros(N(L))
    for i in range(n):
        t=at+G.exponential(ta);i0=N(t);d=U(.004,.014);m=min(len(o)-i0,N(d*6))
        if m<20:continue
        tt=T(m);f0=np.exp(U(np.log(f[0]),np.log(f[1])));o[i0:i0+m]+=a*(.2+G.random()**2)*np.sin(2*np.pi*f0*(tt+tt*tt*U(8,26)))*np.exp(-tt/d)*np.minimum(1,tt/.0008)
    return o
@njit(cache=True)
def _sv(x,k,Q_):
    lo=0.;bd=0.;y=np.empty(len(x))
    for i in range(len(x)):
        lo+=k[i]*bd;bd+=k[i]*(x[i]-lo-bd/Q_);y[i]=bd
    return y
def svf(x,F,Q_):return _sv(x,(2*np.sin(np.pi*np.minimum(np.broadcast_to(F,x.shape),R/6.5)/R)).astype(float),float(Q_))
# 바람: 빠르기에 따라 높이와 크기가 함께 오름. pk 가장 빠른 때
def wh(L,pk,f0,f1,q=1.1,sh=2.2,a=1):
    n=N(L);u=np.linspace(0,1,n);v=np.where(u<pk,(u/pk)**1.6,np.maximum(0,1-(u-pk)/(1-pk))**1.3);o=np.zeros(n);kp=np.arange(0,n+900,900)
    for m,g,Q_ in ((1,1,q),(1.9,.55,q*1.3),(3.3,.28,q*1.2)):
        F=(f0+(f1-f0)*v)*m*(1+.05*np.interp(np.arange(n),kp,G.standard_normal(len(kp))));o+=g*svf(nz(n),F,Q_)
    o*=v**sh;return o/(np.abs(o).max()+1e-9)*a
# 바람결의 너울(불길, 김)
def flut(n,f,d):
    k=max(4,int(R/f));p=np.arange(0,n+k,k);return np.maximum(0,1-d+d*1.6*np.interp(np.arange(n),p,G.random(len(p))))
# 가까운 벽과 땅에서 되돌아온 소리 몇 가닥: 마른 합성음 티를 없앰
def room(x,a=.22,sp=.034,f=3200):
    k=np.zeros(N(sp*2.4))
    for i in range(16):
        t=U(.0035,sp)*(1+i/16);k[min(len(k)-1,N(t))]+=G.choice([-1,1])*np.exp(-t/sp*1.3)*U(.4,1)
    y=fftconvolve(x,k)[:len(x)];return x+lp(hp(y,160),f)*a
# 앞머리 세우고, 눌러 빽빽하게, 끝 재우기
def fin(x,dr=1.8,rm=.2,lo=34,tail=.25,sn=.9):
    x=room(x,rm) if rm else x;x=hp(x,lo);x=x/(np.abs(x).max()+1e-9);x=np.tanh(x*dr)/np.tanh(dr)*(1+sn*np.exp(-T(len(x))/.0045));n=len(x);m=int(n*tail);x[n-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x

# ── 무기 머리 ──
def click(lo=1800,hi=13000,ta=.0011,L=.02):return nb(L,[(lo,hi,1,ta),(lo*.35,lo*1.4,.7,ta*2)])*.5
def w_blade():
    L=.30;f=U(820,1180)
    return fin(add(L,(click(2400),1.5),(nb(L,[(1900,5600,.8,.020),(4800,13000,.6,.013),(520,1500,.35,.016)]),.9),(tear(L,.002,U(.055,.08),2200,10500),1.15),
      (md(L,[f,f*2.756,f*5.404,f*8.93],[.5,.8,.6,.3],[.040,.035,.026,.016],.0002,.014),.20),(body(L,2400,9000,14,.006,hard=.0001,cap=.05,split=.012),.6),(body(L,190,460,4,.06,hard=.0012),.5)),1.9)
def w_axe():
    L=.34;return fin(add(L,(click(1200,10000,.0016),1.5),(nb(L,[(500,2200,.9,.018),(2200,8000,.5,.009),(160,520,1,.030)]),.85),(crk(L,12,.010,(520,2600),(.003,.008)),1.0),
      (body(L,620,3200,10,.016,hard=.0004,cap=.05),.55),(th(L,210,74,.014,.055),.8),(tear(L,.004,.05,1200,5200),.6),(crk(L,10,.035,(700,2400),(.002,.006),.012),.6)),2.1)
def w_blunt():
    L=.34;o=add(L,(click(800,7000,.0019),1.3),(nb(L,[(180,700,1.1,.030),(700,2600,.75,.014),(2600,8000,.3,.006)]),.9),(body(L,170,780,10,.045,tilt=0,hard=.0009),2.1),(body(L,1100,4200,9,.012,hard=.0005,cap=.045),.5),(th(L,190,66,.018,.065),.8))
    if U(0,1)<.6:put(o,body(.1,1900,5200,6,.012,cap=.02),U(.04,.08),.14)
    return fin(o,2.3)
def w_spear():
    L=.27;return fin(add(L,(click(3000,15000,.0008),1.7),(nb(L,[(2800,9500,.8,.006),(900,2600,.6,.012)]),.9),(nb(L,[(480,1500,1.1,.034,.010)]),1.1),(tear(L,.012,.045,1500,6500),.6),
      (md(L,[J(410,.1),J(1130,.08),J(2190,.08)],[.8,.7,.4],[.020,.012,.007],.0004),1.1),(th(L,230,95,.010,.035),.35)),1.9)
def w_arrow():
    L=.32;n=N(L);t=T(n);f=U(64,86);o=add(L,(click(2200,14000,.0009),1.5),(md(L,[J(235,.1),J(520,.1),J(960,.1),J(1750,.1)],[1,.9,.6,.4],[.022,.015,.009,.005],.0004),1.2),(nb(L,[(1400,6000,.7,.007),(300,900,.7,.016)]),.8),(th(L,240,105,.009,.032),.35))
    w=np.sin(2*np.pi*f*t+1.1*np.sin(2*np.pi*f*t));o+=.22*np.sign(w)*np.abs(w)**.6*np.exp(-t/.060)*np.minimum(1,t/.006);o+=lp(hp(nz(n),500),2600)*(.5+.5*w)**4*np.exp(-t/.055)*np.minimum(1,t/.006)*.5
    return fin(o,1.8)
def w_claw():
    L=.27;o=np.zeros(N(L));t=0
    for i in range(3):
        put(o,click(2600,12000,.0009),t,1.2-i*.2);put(o,tear(L,0,U(.026,.04),1500+i*300,8200),t,.95-i*.12);put(o,nb(.1,[(700,2600,.6,.013)]),t,.6);t+=U(.010,.019)
    return fin(add(L,(o,1),(body(L,240,620,4,.06,hard=.001),.35)),1.9)
def w_fist():
    L=.26;return fin(add(L,(click(900,6500,.0016),1.3),(nb(L,[(900,3800,.9,.007),(260,950,1.1,.020),(3800,9000,.25,.004)]),1),(th(L,205,80,.014,.050),1.2),(body(L,150,480,5,.07,hard=.0016),1)),2.2)
# ── 맞은 것의 재질 ──
def m_flesh():
    L=.42;return fin(add(L,(click(1000,6000,.0015),.7),(nb(L,[(110,420,1.1,.045),(420,1300,1.1,.026),(1300,4800,.6,.014)]),1),(th(L,165,66,.020,.060),.8),(tear(L,.012,U(.05,.08),900,4600,1,2600),.45),(wet(L,int(U(10,18)),.018,.050,(300,1500)),.5),
      (lp(tear(L,U(.06,.1),.10,1400,5200,1,900),5200),.20)),2.0,.18)
def m_bone():
    L=.42;return fin(add(L,(click(1800,11000,.0009),1.2),(body(L,430,3600,9,.035,hard=.0002),1.5),(crk(L,26,.030,(700,4200),(.0018,.007)),1.25),(crk(L,5,.09,(500,1900),(.004,.009),.05),.5),(nb(L,[(200,800,.8,.024),(1500,6000,.35,.010)]),.7),(th(L,180,80,.012,.040),.7)),1.9)
def m_iron():
    L=.66;F=U(300,420);return fin(add(L,(click(2600,15000,.0008),1.5),(body(L,F,2600,24,.0085,tilt=.05,hard=.0002,cap=.085,split=.016),1.5),(body(L,2600,10500,26,.0060,tilt=-.2,hard=.00012,cap=.06,split=.012),1.2),(nb(L,[(300,1200,.6,.022),(3000,12000,.45,.012)]),.7),(th(L,190,84,.012,.045),.8),
      (crk(L,7,.06,(1800,5200),(.006,.016),.03),.16)),1.9,.16)
def m_stone():
    L=.52;return fin(add(L,(click(1500,12000,.001),1.4),(body(L,620,5200,12,.030,hard=.00018),1.4),(nb(L,[(140,600,1,.030),(600,3000,.6,.014),(3000,9000,.35,.008)]),.9),(th(L,170,78,.012,.045),.9),(crk(L,18,.035,(900,4800),(.0015,.004)),.55),(crk(L,16,.13,(1300,5600),(.0012,.0035),.05),.34),(tear(L,.03,.14,600,4200,1,1500),.20)),2)
def m_wood():
    L=.44;return fin(add(L,(click(1300,9000,.0011),1.2),(md(L,[J(x,.07) for x in(196,338,560,905,1420,2250)],[.7,1,1,.9,.7,.45],[.034,.028,.022,.015,.010,.006],.0003,.02),1.6),(nb(L,[(200,900,.7,.020),(1200,5000,.4,.008)]),.8),(crk(L,15,.028,(1100,5200),(.0012,.004),.006),.85),(tear(L,.02,.07,1200,6200,1,1700),.28),(th(L,170,88,.010,.035),.6)),1.9)
def m_ghost():
    L=.72;n=N(L);t=T(n);u=t/L;o=np.zeros(n)
    for f,a in((U(360,440),1),(U(700,820),.7),(U(1300,1600),.45)):o+=a*svf(nz(n),f*(1.5-.75*u**.6),9)
    o=o/np.abs(o).max()*env(n,.004,.17);p=sum(a*np.sin(2*np.pi*np.cumsum(f*(1.06-.16*u))/R) for f,a in((U(228,240),1),(U(232,236),.8),(U(398,418),.5),(U(610,640),.25)))*env(n,.006,.15)
    return fin(add(L,(click(1400,9000,.002),.6),(o,1.1),(p,.22),(nb(L,[(200,900,.8,.035),(2500,9000,.25,.05,.006)]),.8),(th(L,150,70,.02,.06),.7)),1.5,.3)
def m_shell():
    L=.42;return fin(add(L,(click(2200,13000,.0009),1.3),(crk(L,30,.018,(1500,6800),(.001,.0035)),1.3),(md(L,[J(x,.1) for x in(340,610,980,1650)],[1,.9,.6,.4],[.016,.012,.008,.005],.0002,.03),1.3),(nb(L,[(250,1000,.7,.018),(2500,9000,.4,.008)]),.8),(wet(L,7,.03,.05,(320,1300)),.28),(th(L,175,86,.012,.038),.7)),1.9)
# ── 배를 치는 낮은 소리 ──
def p_s():L=.28;return fin(add(L,(th(L,190,70,.018,.050,2),1),(nb(L,[(90,380,1,.030)]),.45)),1.8,.1)
def p_m():L=.42;return fin(add(L,(th(L,200,56,.024,.085,2.2),1),(nb(L,[(70,360,1,.045),(360,900,.3,.018)]),.5)),2.1,.14)
def p_b():L=.75;return fin(add(L,(th(L,230,42,.032,.165,2.6),1),(nb(L,[(60,320,1,.080),(320,1100,.45,.028)]),.6),(nb(L,[(40,160,1,.16,.02)]),.3)),2.4,.18)
# ── 속성 ──
def e_fire():
    L=.62;n=N(L);r=nb(L,[(110,520,1,.13,.005),(520,1800,.6,.11,.008),(1800,6500,.28,.08,.006)])*flut(n,34,.7);return fin(add(L,(click(900,8000,.002),.8),(r,1),(crk(L,24,.11,(1600,6500),(.0007,.0026),.02,2.6),.6),(th(L,170,60,.02,.07),.8)),1.9)
def e_cold():
    L=.58;return fin(add(L,(click(3000,15000,.0008),1.4),(crk(L,9,.016,(900,3800),(.004,.012)),1.3),(crk(L,26,.085,(2600,8200),(.006,.030),.012,2.4,3,.3),.55),(nb(L,[(300,1100,.7,.016),(4000,13000,.4,.022)]),.8),(th(L,180,88,.01,.035),.6)),1.8)
def disc(L,ta,rate=150,a=1):
    n=N(L);o=np.zeros(n);x=0.
    while x<L-.002:
        i=N(x);g=np.exp(-x/ta)*U(.25,1);m=min(n-i,N(U(.002,.007)));o[i:i+m]+=nz(m)*g*np.exp(-np.arange(m)/(m*.22));x+=G.exponential(1/rate)+.0009
    return a*(hp(o,900)*.8+bp(o,180,900)*.9)
def e_ltn():
    L=.40;return fin(add(L,(click(1500,16000,.0016),1.8),(disc(L,.085),1.1),(nb(L,[(1800,14000,.9,.014),(250,1200,1,.022)]),.9),(th(L,260,70,.012,.05),1)),2.3)
def e_pois():
    L=.58;n=N(L);return fin(add(L,(click(900,6000,.002),.8),(nb(L,[(220,900,1.1,.026),(900,3000,.6,.02)]),1),(wet(L,26,.01,.11,(280,1500)),.6),(nb(L,[(2600,9500,.5,.15,.02)])*flut(n,60,.6),.55),(th(L,160,72,.015,.05),.8)),1.8)
# 편경: 얇은 옥돌을 친 소리. 넋과 주술의 빛깔
def jade(L,f,a=1):return md(L,[f,f*2.01,f*3.14,f*4.9,f*6.7],[a,a*.5,a*.45,a*.25,a*.14],[.22,.13,.08,.045,.025],.0002,.003)
def e_mag():
    L=.70;n=N(L);u=T(n)/L;v=svf(nz(n),U(1500,1800)*(1.25-.75*u),7);v=v/np.abs(v).max()*env(n,.003,.13);return fin(add(L,(click(1600,11000,.0012),1.1),(v,.8),(jade(L,U(560,640)),.13),(nb(L,[(200,900,1,.03)]),.8),(th(L,190,62,.02,.075),.95)),1.7,.3)
# ── 치명타: 딱 끊긴 틈 뒤에 갈라지는 소리와 깊이 꺼지는 바닥 ──
def crit():
    L=.95;f=U(880,1040);return fin(add(L,(click(1400,16000,.0026),3.4),(click(2400,14000,.0015),1.3,U(.008,.012)),(nb(L,[(1500,7000,1,.014),(6000,15000,.6,.008),(280,1300,1.1,.030)]),1.1),(crk(L,18,.014,(700,3600),(.002,.008)),1.0),(th(L,310,36,.055,.24,3),1.45),(nb(L,[(70,420,1,.085)]),.55),
      (body(L,700,2600,14,.005,tilt=.05,hard=.0002,cap=.10,split=.014),.5),(body(L,2600,9500,26,.004,tilt=-.15,hard=.0001,cap=.11,split=.012),.75),(tear(L,.006,.07,1800,9000),.55),(crk(L,10,.16,(1500,5200),(.0015,.005),.08),.14)),2.7,.3)
# ── 쓰러뜨림 ──
def fall(o,at,k=1):
    put(o,th(.3,125,58,.018,.055,1.8,.003),at,.62*k);put(o,nb(.3,[(130,700,1,.035,.003),(700,2600,.35,.03,.006)]),at,.42*k);put(o,lp(tear(.3,0,.09,700,4200,1,1300),4200),at-.04,.22*k);return o
def k_phys():
    L=.92;o=add(L,(click(1200,12000,.0018),1.7),(nb(L,[(120,520,1.3,.06),(520,1900,.9,.028),(1900,7000,.45,.014)]),1.1),(th(L,230,46,.03,.13,2.5),1.35),(crk(L,24,.022,(600,3000),(.002,.007)),.85),(tear(L,.008,.09,900,5600,1,3200),.6),(wet(L,26,.03,.08,(220,1000)),.42));return fin(fall(o,U(.34,.42)),2.2,.24)
def k_big():
    L=1.7;o=add(L,(click(1000,13000,.0025),1.9),(nb(L,[(90,420,1.4,.14),(420,1700,1,.05),(1700,8000,.5,.022)]),1.15),(th(L,260,33,.05,.34,3),1.6),(crk(L,40,.05,(450,2600),(.002,.009)),.9),(nb(L,[(35,150,1,.35,.03)]),.6),(crk(L,40,.25,(900,4200),(.0012,.005),.08),.30),(wet(L,30,.05,.12,(180,800)),.4),(tear(L,.01,.16,700,5200,1,2800),.5))
    fall(o,U(.52,.60),1.35);put(o,nb(.8,[(70,340,1,.12,.006),(600,2600,.25,.09,.02)]),.55,.55);return fin(o,2.5,.32)
def k_fire():
    L=1.5;n=N(L);r=nb(L,[(80,420,1.2,.42,.012),(420,1500,.8,.34,.02),(1500,6000,.34,.26,.015)])*flut(n,27,.75);o=add(L,(click(900,9000,.0025),1.3),(r,.85),(wh(.5,.16,200,1500,.8,1.4),.6),(th(L,220,44,.035,.15,2.3),1.3),(crk(L,95,.30,(1300,6200),(.0006,.003),.03,2.8),.75),(crk(L,10,.3,(500,1800),(.002,.006),.1),.5));return fin(fall(o,.5,.7),2.1,.25)
def k_cold():
    L=1.25;o=add(L,(click(2600,16000,.0014),2),(crk(L,16,.014,(700,3600),(.004,.014)),1.5),(nb(L,[(260,1100,1,.03),(3500,14000,.7,.03)]),1),(th(L,210,62,.018,.08,2),1.1),(crk(L,75,.13,(2100,8500),(.008,.042),.015,2.2,3,.25),.62))
    for i in range(16):
        t=U(.16,.62);f=U(1900,5200);a=U(.10,.3);d=.09
        for j in range(4):put(o,crk(.12,1,0,(f*.98,f*1.02),(.014,.035),0,.5,3,.3),t,a);t+=d;d*=.55;a*=.5
    return fin(o,1.9,.26)
def k_ltn():
    L=1.05;n=N(L);o=add(L,(click(1300,16000,.0024),2.2),(disc(L,.28,120),1.15),(nb(L,[(1500,14000,1,.022),(220,1100,1.2,.04)]),1.1),(th(L,300,46,.028,.13,2.6),1.3),(nb(L,[(3500,12000,.3,.25,.05)])*flut(n,80,.9),.5),(disc(.3,.09,160),.7,U(.16,.24)));return fin(fall(o,.45,.7),2.3,.24)
def k_pois():
    L=1.35;n=N(L);o=add(L,(click(900,8000,.002),1.2),(nb(L,[(180,800,1.3,.045),(800,3200,.8,.03)]),1.1),(th(L,200,50,.03,.11,2.2),1.2),(nb(L,[(2400,9500,.55,.42,.03),(900,2600,.3,.3,.05)])*flut(n,55,.65),.75),(wet(L,90,.02,.30,(240,1700)),.55),(tear(L,.01,.10,800,4600,1,2600),.5));return fin(fall(o,.5,.6),2,.22)
def k_bone():
    L=1.1;o=add(L,(click(1600,12000,.0013),1.7),(body(L,380,3400,11,.032,hard=.0002),1.5),(crk(L,40,.03,(600,3800),(.002,.007)),1.3),(nb(L,[(170,800,1,.03)]),.9),(th(L,210,60,.02,.085,2),1.1))
    for i in range(15):
        t=U(.12,.55);F=[U(480,1500)];F+=[F[0]*U(2.2,2.9),F[0]*U(4.3,5.4)];a=U(.15,.5);d=U(.07,.12)
        for j in range(4):put(o,md(.06,F,[1,.7,.35],[.010,.006,.003],.0002),t,a);t+=d;d*=.6;a*=.5
    return fin(o,1.9,.26)
def k_ghost():
    L=1.45;n=N(L);u=T(n)/L;o=np.zeros(n)
    for f,a in((430,1),(820,.75),(1500,.5),(2600,.25)):o+=a*svf(nz(n),J(f,.06)*(1.7-1.1*u**.55),11)
    o=o/np.abs(o).max()*env(n,.006,.38);p=sum(a*np.sin(2*np.pi*np.cumsum(f*(1.12-.34*u**.8))/R) for f,a in((196,1),(199.4,.9),(294,.55),(392,.35),(591,.2)))*env(n,.01,.33)
    return fin(add(L,(click(1400,11000,.0018),1.2),(o,1.05),(p,.22),(jade(L,U(480,540)),.13,.02),(nb(L,[(180,900,1,.04),(2500,9000,.3,.2,.02)]),.85),(th(L,230,40,.04,.18,2.2),1.25)),1.8,.36)
def k_iron():
    L=1.05;o=add(L,(click(2000,15000,.0012),1.9),(body(L,330,6500,40,.0075,tilt=-.05,hard=.0002,cap=.10,split=.016),2),(nb(L,[(160,800,1.1,.035),(2500,11000,.5,.016)]),1),(th(L,220,50,.026,.11,2.4),1.3),(crk(L,16,.03,(600,2600),(.002,.006)),.7))
    for i in range(6):put(o,body(.4,U(420,800),6500,12,.012,hard=.0004,cap=.07,split=.01),U(.14,.6),U(.2,.45))
    return fin(fall(o,.42,1),2.1,.24)
def k_rock():
    L=1.15;o=add(L,(click(1300,12000,.0018),1.8),(body(L,420,4200,14,.03,hard=.0002),1.4),(nb(L,[(100,600,1.3,.07),(600,3000,.8,.03)]),1.1),(th(L,210,46,.03,.13,2.4),1.3),(crk(L,60,.10,(600,4200),(.0014,.006)),1),(tear(L,.03,.4,350,3600,1,1600),.35))
    for i in range(12):put(o,add(.08,(body(.08,U(300,900),3600,5,.04),1),(nb(.08,[(200,1500,.6,.008)]),.6)),U(.15,.8),U(.15,.5))
    return fin(o,2.1,.26)
def k_wood():
    L=1.0;o=add(L,(click(1200,10000,.0014),1.6),(md(L,[J(x,.08) for x in(150,262,430,700,1180,1900,2900)],[1,1,.9,.7,.5,.35,.2],[.045,.034,.024,.016,.010,.006,.004],.0003,.02),1.6),(crk(L,46,.05,(900,5200),(.0012,.005)),1.25),(th(L,190,54,.024,.10,2),1),(tear(L,.02,.16,900,6000,1,1900),.45))
    for i in range(8):F=U(260,800);put(o,md(.1,[F,F*2.4,F*4.6],[1,.6,.3],[.02,.01,.005],.0003),U(.2,.62),U(.15,.45))
    return fin(o,2,.24)
# ── 북·장구·징·꽹과리 ──
MEM=(1,1.593,2.136,2.296,2.653,2.918,3.5,3.6)
def drum(L,f,ta,sk,ms,sh=()):
    n=N(L);t=T(n);o=np.zeros(n)
    for i,r in enumerate(MEM):
        g=f*r*(1+.16*np.exp(-t/.030));d=ta/(1+.75*i);o+=(1,.75,.5,.3,.34,.25,.2,.16)[i]*np.sin(2*np.pi*np.cumsum(g)/R)*np.exp(-t/d)*np.minimum(1,t/ms)
    return o+sk*nb(L,[(f*3,f*9,.7,.016),(1500,6000,.35,.006)])+(body(L,sh[0],sh[1],7,.03,hard=.0005)*sh[2] if sh else 0)
def d_buk():return fin(add(.75,(drum(.75,J(96,.03),.17,1.2,.0011,(330,1400,1.1)),1),(click(700,6000,.002),.7)),2,.28)
def d_kung():return fin(add(.5,(drum(.5,J(132,.02),.12,.9,.0014,(260,1100,.7)),1),(click(500,3500,.002),.5)),1.7,.24)
def d_deok():return fin(add(.34,(drum(.34,J(310,.02),.045,1.1,.0005,(700,2600,.4)),.8),(click(1800,13000,.0012),1.6),(nb(.34,[(1700,7500,.9,.012),(600,1700,.6,.016)]),.8)),1.8,.24)
def gong(L,F,A,D,gl,tg,bl):
    n=N(L);t=T(n);o=np.zeros(n)
    for i,(f,a,d) in enumerate(zip(F,A,D)):
        for s in(0,U(.5,1.9)):
            g=(f+s)*(1+gl*(1-np.exp(-t/tg)));b=1-np.exp(-t/(.0012+bl*i));o+=a*(1 if s==0 else .7)*b*np.exp(-t/d)*np.sin(2*np.pi*np.cumsum(g)/R+U(0,.4))
    return o
def d_jing():
    L=2.6;F=np.array([118,176.5,237,353,474,611,790,1010,1290,1720,2240]);return fin(add(L,(gong(L,F,[1,.5,.8,.7,.6,.5,.42,.34,.26,.18,.12],[1.15,1,.95,.8,.66,.54,.44,.36,.28,.2,.15],.022,.16,.004),.55),(click(500,4500,.003),1.2),(nb(L,[(160,700,1,.06),(700,3000,.5,.03)]),.6),(th(L,150,60,.03,.14),.7)),1.5,.3)
def d_kk():
    L=.55;F=np.array([612,1008,1530,2120,2890,3700,4800,6100]);return fin(add(L,(gong(L,F*U(.99,1.01),[1,.9,.8,.6,.45,.35,.22,.15],[.11,.10,.09,.07,.055,.045,.035,.03],.03,.05,.0006),.45),(click(1800,12000,.0012),1.3),(nb(L,[(500,2500,.8,.02)]),.5)),1.6,.2)
# ── 내가 맞음 ──
def breath(o,at,a):return put(o,nb(.16,[(700,2200,1,.045,.010),(2200,5200,.4,.03,.012)]),at,a)
def h_body():
    L=.46;return fin(breath(add(L,(click(500,3800,.0025),1),(nb(L,[(120,480,1.2,.045),(480,1700,1,.024),(1700,4200,.35,.010)]),1.1),(th(L,175,62,.024,.085,2.4),1.15),(lp(tear(L,.006,.07,600,4200,1,2200),4200),.5)),U(.035,.06),.14),2.1,.1)
def h_iron():
    L=.5;return fin(breath(add(L,(click(1600,9000,.0014),1.1),(nb(L,[(120,520,1.2,.042),(520,2000,.6,.02)]),1),(th(L,180,60,.022,.08,2.2),1.2),(body(L,480,5200,16,.014,hard=.0004,cap=.055,split=.01),.8),(crk(L,16,.045,(2200,6200),(.003,.010),.012),.26)),U(.04,.06),.12),2,.12)
def h_big():
    L=.95;return fin(breath(add(L,(click(600,7000,.003),1.7),(nb(L,[(90,420,1.5,.09),(420,1700,.9,.035),(1700,6000,.3,.015)]),1.2),(th(L,235,38,.04,.21,3),1.7),(crk(L,14,.02,(500,2200),(.002,.007)),.6),(lp(tear(L,.01,.12,500,3800,1,2200),3800),.5),(nb(L,[(35,140,1,.2,.03)]),.4)),.07,.16),2.5,.16)
def h_heart():
    L=.62;o=np.zeros(N(L))
    for at,a,f in((0,1,62),(.235,.72,74)):put(o,lp(th(.3,f*1.5,f,.02,.055,5,.006),620),at,a);put(o,bp(nb(.2,[(80,300,1,.03,.006)]),70,320),at,a*.3)
    return fin(o,1.6,0,sn=0)
# ── 막음, 빗나감, 휘두름 ──
def b_iron():
    L=.82;f=U(900,1150);return fin(add(L,(click(2200,16000,.0009),2),(body(L,310,2400,26,.0032,tilt=.05,hard=.0002,cap=.16,split=.016),1.5),(body(L,2400,11000,34,.0030,tilt=-.2,hard=.0001,cap=.12,split=.012),1.35),(md(L,[f,f*2.756,f*5.404],[.4,.8,.5],[.13,.11,.07],.00015,.012),.22),(nb(L,[(250,1100,.9,.026),(3000,13000,.5,.016)]),.9),(th(L,210,76,.015,.06,2),1.1),(tear(L,.01,U(.05,.1),3200,11000),.28)),1.9,.22)
def b_wood():
    L=.56;return fin(add(L,(click(1400,11000,.0011),1.7),(md(L,[J(x,.07) for x in(142,228,372,590,940,1480,2300)],[.6,.8,1,1,.85,.6,.4],[.050,.042,.034,.024,.015,.010,.007],.0003,.025),2),(nb(L,[(180,900,.9,.024),(1500,6000,.4,.009)]),.9),(th(L,190,72,.015,.055,2),1),(crk(L,12,.03,(900,4200),(.0015,.005),.008),.5),(body(L,1500,6000,8,.01,cap=.05),.22)),2,.2)
def miss():return fin(add(.27,(wh(.27,U(.38,.5),U(450,700),U(2600,3600),1.3,2.6),1),(wh(.27,.46,1800,7200,1.1,4),.35)),1.2,0,120,.12,sn=0)
def s_lt():return fin(add(.24,(wh(.24,U(.6,.7),U(350,500),U(1700,2500),1.2,2.4),1),(wh(.24,.66,1500,6000,1,4),.28)),1.2,0,110,.1,sn=0)
def s_hv():return fin(add(.36,(wh(.36,U(.62,.72),U(140,200),U(800,1200),1,2),1),(wh(.36,.68,700,3200,1,3.5),.3)),1.3,0,60,.1,sn=0)

# 이름: [만드는 것, 갈래 수, 크기(50ms 가장 센 곳)]
REG=dict(blade=(w_blade,5,-10.5),axe=(w_axe,4,-9.5),blunt=(w_blunt,4,-9.5),spear=(w_spear,4,-10.5),arrow=(w_arrow,4,-10.5),claw=(w_claw,4,-10.5),fist=(w_fist,4,-9.5),
 flesh=(m_flesh,5,-10.5),bone=(m_bone,4,-11),iron=(m_iron,4,-11),stone=(m_stone,4,-10.5),wood=(m_wood,4,-10.5),ghost=(m_ghost,4,-11.5),shell=(m_shell,4,-11),
 ps=(p_s,2,-13),pm=(p_m,3,-11.5),pb=(p_b,2,-10),
 efire=(e_fire,3,-11.5),ecold=(e_cold,3,-12),eltn=(e_ltn,3,-11),epois=(e_pois,3,-11.5),emag=(e_mag,3,-11.5),
 crit=(crit,4,-7.5),kphys=(k_phys,4,-8.5),kbig=(k_big,2,-7.5),kfire=(k_fire,2,-8.5),kcold=(k_cold,3,-9),kltn=(k_ltn,2,-8.5),kpois=(k_pois,2,-9),kbone=(k_bone,3,-9),kghost=(k_ghost,2,-9),kiron=(k_iron,2,-8.5),krock=(k_rock,2,-8.5),kwood=(k_wood,2,-8.5),
 buk=(d_buk,3,-9.5),kung=(d_kung,2,-10.5),deok=(d_deok,3,-11),jing=(d_jing,1,-10),kk=(d_kk,2,-13),
 hbody=(h_body,4,-8.5),hiron=(h_iron,4,-8.5),hbig=(h_big,2,-7),heart=(h_heart,1,-17),biron=(b_iron,4,-8.5),bwood=(b_wood,4,-8.5),miss=(miss,4,-15),slt=(s_lt,4,-16.5),shv=(s_hv,4,-15))
# 귀의 무게를 흉내 내어 잰 50ms 가장 센 곳
def kw(x):return hp(x,38)+.58*hp(x,1700,2)
def loud(x,w=.05):
    y=kw(x)**2;k=N(w);c=np.cumsum(np.concatenate([[0],np.pad(y,(0,k))]));return 10*np.log10(((c[k:]-c[:-k])/k).max()+1e-12)-.69
def leveled(x,t):
    for i in range(14):
        x=x*10**((t-loud(x))/20);p=np.abs(x).max()
        if p<=.94:break
        # 크기를 맞추면 넘치는 것은 무릎이 둥근 눌림으로
        x=np.where(np.abs(x)>.55,np.sign(x)*(.55+.39*np.tanh((np.abs(x)-.55)/.39)),x)
    return x
def build():
    global G;S={}
    for k,(f,n,t) in REG.items():
        S[k]=[]
        for v in range(n):G=np.random.default_rng(zlib.crc32(f'{k}/{v}'.encode()));S[k].append(leveled(f(),t))
    return S
GAP=.045
def sheet(S):
    # 맨 앞 똑딱: 압축하면서 앞에 생긴 빈틈을 게임이 재는 자리(g_snd.js 와 같은 방법)
    tick=np.zeros(N(.3));tick[:48]=.9*np.hanning(49)[:48]*np.cos(2*np.pi*3600*(np.arange(48)-24)/R);P=[tick];at=len(tick);X={}
    for k,L in S.items():
        X[k]=[]
        for x in L:X[k].append([round((at-24)/R,4),round(len(x)/R,3)]);z=np.zeros(N(GAP));P+=[x,z];at+=len(x)+len(z)
    return np.concatenate(P),X
if __name__=='__main__':
    W=sys.argv[1];os.makedirs(W,exist_ok=True);S=build();x,X=sheet(S);sf.write(W+'/hsd.wav',x.astype('f4'),R,subtype='FLOAT')
    out=os.path.join(ROOT,'snd','hsd.mp3');sf.write(out,x.astype('f4'),R,format='MP3',subtype='MPEG_LAYER_III',compression_level=float(os.environ.get('HSQ','.45')),bitrate_mode='VARIABLE')
    p=os.path.join(ROOT,'g_hsd.js');s=open(p,encoding='utf-8',newline='').read();s=re.sub(r'/\*HSX\*/.*?/\*X\*/',lambda m:'/*HSX*/'+json.dumps(X,separators=(',',':'))+'/*X*/',s,flags=re.S);open(p,'w',encoding='utf-8',newline='').write(s);json.dump(X,open(W+'/hsd.json','w'))
    print('sec',round(len(x)/R,1),'KB',os.path.getsize(out)//1024,'n',sum(map(len,X.values())))
