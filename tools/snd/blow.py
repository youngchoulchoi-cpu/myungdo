"""치는 소리와 그 밑받침(남자 넷). 몸 → 들어 올림 → 바람 → 부딪힘 → 땅 → 아주 낮은 악기. 겹마다 따로 두고 게임이 때에 맞춰 겹침(g_sfn.js SFN.men, HSD.swing).
   악기는 진짜 녹음: VSCO 2 CE(CC0)의 큰북, 트롬본·튜바·콘트라베이스·첼로의 낮은 음. 가락이 되지 않게 한 음, 900Hz 아래로만.
   VSCO=타악기폴더 VLOW=낮은악기폴더 python -I blow.py 나올폴더 [이름 …]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import fx,orc,hsd,fx2
from fx import *
from fx2 import rec,mid,kn,creak,lop,RC,dly
ph=lambda y:flt(y,bp(330,9000))
LW=os.environ.get('VLOW','');LC={}
def low(k,d,f,rt=None,at=0.,i=0):
    """낮은 악기 한 음. f = 녹음의 높이(Hz), 모두 F1(43.65)·F2 로 모음"""
    if k not in LC:x,r=sf.read(os.path.join(LW,k+'.wav'),dtype='float64');x=x if x.ndim==1 else x.mean(1);x=np.interp(np.arange(int(len(x)*R/r))*r/R,np.arange(len(x)),x) if r!=R else x;p=np.abs(x).max();a=int(np.argmax(np.abs(x)>p*.08));LC[k]=x[max(0,a-60):]/p
    x=LC[k][N_(at):];q=rt or 1.;n=min(N_(d),int((len(x)-2)/q));y=np.interp(np.arange(n)*q,np.arange(len(x)),x);m=int(n*.5);y[-m:]*=np.linspace(1,0,m)**1.5;return y/np.abs(y).max()
F1=43.65;N=lambda n:440*2**((n-69)/12)
def R_(f,to=F1*2):return to/f
def sub(f0,f1,dc,d=.7,h=1.):
    """가슴에 오는 무게: 40~80Hz 에, 작은 스피커에서도 느끼게 120~250Hz 배음을 함께"""
    t=np.arange(N_(d))/R;f=f1+(f0-f1)*np.exp(-t/.03);p=orc.TAU*np.cumsum(f)/R;e=np.minimum(1,t/.0015);return (np.sin(p)*np.exp(-t/dc)+h*(.55*np.sin(2*p+.4)*np.exp(-t/(dc*.75))+.5*np.sin(3*p+1)*np.exp(-t/(dc*.6))+.28*np.sin(4*p)*np.exp(-t/(dc*.45))))*e*.7
def earth(d,n=14,f=(160,900)):return Z(d,(hitn(.16,90,700,.03),0,1.2),(crack(.12,20,180,1100,(.001,.006)),.003,.9),(stones(d*.7,n,f),.05,.55),(flt(noise(d*.8),bp(140,1100,1.1))*np.exp(-np.arange(N_(d*.8))/R/.11),.012,.32))
def tail(x,drv,fade,k=.62):return fin(x,drv,fade,k)
# ── 들어 올림: 옷과 가죽이 당겨지고 자루가 손안에서 비틀림 ──
def m_lift(i):
    d=.36;return fin(Z(d,(flt(noise(.3),bp(240,1700,1.2))*cur(.3,[(0,0),(.05,.55),(.11,.3),(.2,1),(.3,0)]),0,.8),(creak(.24,34,70,U(210,270)),.04,.5),(lop(rec('hand',.1,1.3,i),700),0,.5),(iron(.12,U(520,640),.010),U(.1,.16),.16)),1.3,.08,.45)
# ── 바람: 들 때는 조용하고 내려올수록 빨라짐. 가장 센 때가 .26 초(가벼운 것은 .17) ──
def m_airh(i):
    d=.42;p=.26;return fin(add(air(d,[(0,90),(.14,150),(p,U(430,520)),(d,130)],[(0,0),(.1,.12),(.19,.5),(p,1),(p+.05,.35),(d,0)],1.2,1.2)*1.3,air(d,[(0,240),(.15,420),(p,U(1050,1300)),(d,380)],[(0,0),(.13,.05),(p,.5),(p+.04,.12),(d,0)],.9,1.2),air(d,[(0,55),(p,160),(d,70)],[(0,0),(.12,.3),(p,1),(d,0)],1.4,.8)*.9),1.3,.06,.45)
def m_airm(i):
    d=.3;p=.17;return fin(add(air(d,[(0,160),(p,U(620,780)),(d,240)],[(0,0),(.08,.18),(p,1),(p+.04,.3),(d,0)],1.1,1.1),air(d,[(0,420),(p,U(1400,1750)),(d,600)],[(0,0),(.1,.1),(p,.4),(d,0)],.9,1)),1.25,.05,.45)
# ── 부딪힘 ──
def m_ham(i):
    """두 손 망치: 쇠덩이가 몸에 박히고 그 힘이 땅으로"""
    return tail(mid(Z(1.15,(sub(U(88,98),U(41,46),.17,.9),0,1.35),(rec('bigm',.9,U(.78,.88),i),0,1.25),(hitn(.05,380,3600,.007),0,1.5),(hitn(.13,120,900,.03),.001,1.5),(iron(.3,U(205,240),.030,9),.001,.75),(lop(rec('brake',.3,U(.36,.42)),1900),.001,.55),(crack(.1,24,330,1900,(.001,.005)),.004,1.15),(wet(.2),.012,.45),(rec('buk',.7,U(.82,.9),i),.004,.8),(earth(.8,13),.045,.75)),.8),2.6,.35)
def m_ax2(i):
    """두 손 도끼·큰칼: 쩍 갈라지고 뼈까지"""
    return tail(mid(Z(.9,(sub(U(104,118),50,.11,.6),0,1),(hitn(.04,700,5200,.005),0,1.6),(crack(.13,42,360,2500,(.0008,.005)),.002,1.6),(rec('log',.3,U(.62,.74),i),.001,1.15),(rec('bigm',.6,.95,i),0,.85),(wet(.28),.012,1),(iron(.16,U(330,400),.014),0,.5),(earth(.55,7),.07,.4)),.9),2.4,.25)
def m_one(i):
    """한 손 철퇴·석장"""
    return tail(mid(Z(.6,(sub(U(120,138),58,.075,.4),0,1),(hitn(.04,450,3800,.006),0,1.3),(hitn(.09,170,1100,.018),0,1.3),(rec('quin',.25,U(.56,.66),i),0,.9),(iron(.18,U(290,350),.018),0,.6),(crack(.06,13,420,1900),.003,.8),(wet(.14),.01,.4)),.8),2,.16)
def m_cut(i):
    """칼: 베고 지나가며 살이 갈라짐. 쇳소리가 길게 남지 않음"""
    return tail(mid(Z(.5,(air(.13,[(0,900),(.02,3000),(.12,1000)],[(0,0),(.004,1),(.04,.7),(.13,0)],.8,1.2),0,1),(hitn(.035,800,4600,.004),0,1.2),(sub(U(135,155),66,.05,.3),.001,.9),(wet(.24),.004,1.2),(crack(.05,12,480,2100),.006,.7),(hitn(.08,180,900,.018),.002,.9)),.6),1.9,.12)
def m_pole(i):
    """월도: 긴 자루가 휘며 웅 하고, 무거운 날이 훑고 지나감"""
    return tail(mid(Z(.75,(air(.2,[(0,500),(.03,1900),(.18,500)],[(0,0),(.006,1),(.08,.6),(.2,0)],.9,1.2),0,1),(rec('logh',.3,U(.5,.58),i),.001,.95),(hitn(.05,520,4200,.006),0,1.4),(sub(U(112,126),52,.09,.5),0,1),(crack(.09,26,360,2200),.003,1.1),(wet(.26),.008,.8),(modes(.3,U(.95,1.05)*np.array([92,181,300]),[1,.5,.25],[.07,.05,.03]),.01,.5)),.8),2.1,.2)
def m_fist(i):
    """주먹·방패·어깨: 마른 살과 가죽"""
    return tail(mid(Z(.42,(sub(U(138,160),64,.055,.32),0,1),(rec('hand',.25,U(.78,.9),i),0,1.1),(hitn(.05,240,2300,.010),0,1.5),(flt(noise(.1),bp(300,1700,1))*np.exp(-np.arange(N_(.1))/R/.02),.001,.7),(crack(.035,7,420,1500),.005,.5)),.8),2,.1)
def m_grd(i):
    """땅이 깨짐: 뛰어 내려찍기, 지진파, 크게 내려칠 때"""
    return tail(mid(Z(1.9,(sub(76,U(36,40),.26,1.3),0,1.4),(rec('big',1.7,U(.7,.78),i),0,1.3),(hitn(.08,260,3200,.012),0,1.3),(hitn(.22,80,620,.05),.001,1.5),(crack(.26,64,170,1500,(.001,.007)),.004,1.7),(earth(1.3,34,(150,1000)),.02,1.1),(stones(1.3,30,(170,1100),1.1),.16,.7),(rumble(1.5,[(0,1),(.3,.5),(1.5,0)],34,190,6),.01,.9)),.7),2.5,.6)
# ── 아주 낮은 악기 ── 타격 밑에 숨음. 따로 들리면 진 것
def orch(d,dark,i,sw=0):
    c=(0,7,-5)[i%3] if sw==0 else 0;q=2**(c/12)
    L=[(low('tenortbn_stac_F1_v4_rr'+str(1+i%2),min(d,.9),87.3,q),.004,.8),(low('Tuba3_stac_F1_v2_rr1_Sum',min(d,.9),87.3,q),.0,.8),(low('Tuba3_stac_A#0_v2_rr1_Sum'.replace('#','s'),min(d,1),58.3,q*87.3/2/58.3*1.5),.0,.5),(low('BKCtbss_Spic_E1_v3_rr1',min(d,1.2),82.4,q*87.3/2/82.4*1),.0,.9),(low('spic_E1_v2_RR1',min(d,1),82.4,q*87.3/82.4),.0,.7)]
    return flt(Z(d,*L),lp(dark,2))
def m_orc(i):return fin(Z(1.7,(rec('big',1.6,.8,i),0,1.2),(orch(1.5,820,i),.006,1),(rec('bigm',.7,.7,i),0,.7)),1.7,.7,.3)
def swell(d,x,i=0):
    """함성 밑: 북이 먼저 치고 금관과 콘트라베이스가 밀려 올라왔다 빠짐. 한 음과 다섯째 음뿐"""
    def up(y,a,g=1.):n=len(y);t=np.arange(n)/R;return y*np.clip(t/a,0,1)**1.7*g
    L=[(up(low('tenortbn_sus_F1_v3_1',d-.1,87.3,1.),x),0,.8),(up(low('tenortbn_sus_Ds1_v3_1',d-.1,77.8,130.8/77.8),x),.05,.42),(up(low('Tuba3_sus_F1_v3_rr1_Mid',d-.1,87.3,1.),x*.8),0,.8),(up(low('Tuba3_sus_As0_v3_rr1_Mid',d-.1,58.3,43.65/58.3*1.5),x),0,.4),(up(low('BKCtbss_SusVib_E1_v3_rr1',d-.1,82.4,43.65/41.2),x*.6),0,1),(up(low('susvib_C1_v3_1',d-.1,65.4,87.3/65.4),x*.7),0,.6)]
    return flt(Z(d,*L),lp(1000,2))
def m_swl(i):   # 짧은 외침
    d=2.1;return fin(Z(d,(swell(d,.5),0,1),(rec('big',1.5,.8,i),0,1.2),(rec('buk',.8,.8,i),.0,.7)),1.7,.9,.3)
def m_swb(i):   # 긴 함성·군령: 북 셋
    d=3.3;o=Z(d,(swell(d,.95),.1,1.1))
    for t,g in((0,.8),(.24,.7),(.48,1.1),(1.3,.9) if i else (1.05,.8)):put(o,Z(1.3,(rec('big',1.2,.82,i),0,1.2),(rec('buk',.7,.85,i),0,.8),(hitn(.05,180,1800,.01),0,.5)),t,g)
    return fin(o,1.8,1.2,.3)
REG=dict(m_lift=(m_lift,4,-25),m_airh=(m_airh,4,-19),m_airm=(m_airm,4,-22),m_ham=(m_ham,6,-11),m_ax2=(m_ax2,5,-11.5),m_one=(m_one,5,-12.5),m_cut=(m_cut,5,-14),m_pole=(m_pole,4,-12),m_fist=(m_fist,5,-14),m_grd=(m_grd,3,-11),m_orc=(m_orc,3,-14.5),m_swl=(m_swl,2,-14),m_swb=(m_swb,2,-13))
if __name__=='__main__':
    O=sys.argv[1];W=sys.argv[2:];os.makedirs(O,exist_ok=True)
    for n,(f,k,db) in REG.items():
        if W and n not in W:continue
        for i in range(k):
            orc.G=np.random.default_rng(3000+sum(map(ord,n))*17+i);x=flt(f(i),hp(26,1));y=x;x=x*10**((db-(.35*hsd.loud(y)+.65*(hsd.loud(ph(y))+4)))/20);x*=min(1,.97/np.abs(x).max());np.save(f'{O}/{n}_{i}.npy',x.astype('f4'))
            s=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/R);b=[round(float(10*np.log10(s[(q>=a)&(q<c)].sum()/s.sum()+1e-9)),1) for a,c in((20,80),(80,120),(120,250),(250,800),(800,2500),(2500,6000),(6000,14000))]
            if i<2:print(n,i,f'{len(x)/R:.2f}s loud {hsd.loud(x):.1f} phone {hsd.loud(ph(x)):.1f} peak {np.abs(x).max():.2f}',b,flush=True)