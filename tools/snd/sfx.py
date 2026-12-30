import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from orch import *
G=np.random.default_rng(4);U=G.uniform
T=lambda d:np.arange(int(d*SR))/SR
def env(n,a,d,p=1.):t=np.arange(n)/SR;return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(t-a,0)/d)**p
def bp(x,lo,hi,s=2):
    n=len(x);F=1<<int(np.ceil(np.log2(n*1.2+64)));X=np.fft.rfft(x,F);f=np.fft.rfftfreq(F,1/SR)+1e-3;return np.fft.irfft(X/(1+(lo/f)**(2*s))/(1+(f/hi)**(2*s)),F)[:n]
nz=lambda d:G.normal(size=int(d*SR))
def sweep(d,f0,f1,q=.6,k=1.):   # 쓸고 지나가는 바람 소리: 가운데 높이가 움직이는 잡음
    n=int(d*SR);W=1024;h=256;x=G.normal(size=n+W*2);o=np.zeros(n+W*2);w=np.hanning(W);f=np.fft.rfftfreq(W,1/SR)+1
    for i in range(0,n+W,h):
        u=min(1,i/n)**k;c=f0*(f1/f0)**u;S=np.fft.rfft(x[i:i+W]*w)*np.exp(-.5*(np.log2(f/c)/q)**2)*np.sqrt(1000/c);o[i:i+W]+=np.fft.irfft(S)*w
    return o[W//2:W//2+n]*.5
def boomy(d,f0,f1,tau=.05,dec=.18):t=T(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/tau))/SR;return np.sin(ph)*np.exp(-t/dec)*np.minimum(1,t/.001)
sat=lambda x,k=2:np.tanh(x*k)/np.tanh(k)
def add(L,d):
    n=int(d*SR);o=np.zeros((n,2))
    for x,g,*r in L:
        at=r[0] if r else 0;pan=r[1] if len(r)>1 else 0;i=int(at*SR);x=np.asarray(x)
        if x.ndim==1:x=np.stack([x*np.cos((pan+1)*np.pi/4)*1.41,x*np.sin((pan+1)*np.pi/4)*1.41],1)
        e=min(n,i+len(x));o[i:e]+=x[:e-i]*g
    return o
def S(k,rate=1,dur=None):
    a=D[k];n=int(len(a)/rate)-4
    if dur:n=min(n,int(dur*SR))
    o=_r(a,rate,n);o=o/np.abs(o).max()
    return o*(np.clip((n-np.arange(n))/(.5*n),0,1)[:,None]**1.4)
from orch import _res as _r
def NT(k,m,d,v=.8,rate=0,rel=.3):   # 악기 한 음
    s=Song(60,d+3,1);s.note(k,m,0,d,v,hum=0,rel=rel);o=(s.dry+s.wet*.0)[:int((d+rel+1.5)*SR)];return o/np.abs(o).max()
def click(b=1):n=int(.012*SR);return bp(G.normal(size=n),1800,12000)*np.exp(-np.arange(n)/(.0016*SR))*b
def room(o,wet=.16,T60=.5,lo=200):
    n=int(T60*1.3*SR);t=np.arange(n)/SR;F=1<<int(np.ceil(np.log2(len(o)+n)));r=np.zeros((len(o)+n,2));r[:len(o)]=o
    for c in(0,1):
        ir=bp(G.normal(size=n),lo,6500)*10**(-3*t/T60)*np.clip(t/.006,0,1);ir/=np.sqrt((ir**2).sum());r[:,c]+=wet*np.fft.irfft(np.fft.rfft(o[:,c],F)*np.fft.rfft(ir,F),F)[:len(r)]
    return r
def done(o,pk=.9,k=1.6,wet=.14,T60=.45,fade=.06):
    o=o if o.ndim==2 else np.stack([o,o],1);o=o/np.abs(o).max();o=np.tanh(o*k)/np.tanh(k);o=room(o,wet,T60);e=np.abs(o).max(1);z=np.nonzero(e>e.max()*.004)[0][-1]+1;o=o[:z];n=min(int(fade*SR),len(o)//3);o[-n:]*=np.linspace(1,0,n)[:,None];return o/np.abs(o).max()*pk
# ── 목소리: 배음을 하나하나 쌓고 입 모양(포먼트)으로 거름. rough 는 갈라지는 정도
V={'a':(800,1250,2600,3500),'e':(520,1900,2550,3500),'i':(320,2300,3000,3600),'o':(500,900,2500,3400),'u':(340,780,2400,3300),'eo':(620,1050,2550,3400),'eu':(380,1400,2400,3300),'m':(260,1000,2200,3100)}
def voice(d,f0,seq,size=1,rough=.2,br=.15,amp=None,vib=0):
    """ f0:[(때 0~1,높이)], seq:[(때,모음)], size>1 이면 몸집이 큼 """
    n=int(d*SR);u=np.arange(n)/n;t=np.arange(n)/SR;f=np.interp(u,[p[0] for p in f0],[p[1] for p in f0])
    ji=np.interp(t,np.arange(0,d+.02,.009),G.normal(size=len(np.arange(0,d+.02,.009))));f=f*(1+ji*(.012+.05*rough))*(1+vib*np.sin(2*np.pi*5.6*t))
    ph=2*np.pi*np.cumsum(f)/SR;Q=[np.interp(u,[p[0] for p in seq],[V[p[1]][i]/size for p in seq]) for i in range(4)];BW=[90,120,190,260];A=[1,.62,.34,.2]
    def fe(h):r=0
    def E(h):
        r=0
        for q,b,a in zip(Q,BW,A):b=b*(1.+.4*rough);r=r+a/(1+((h-q)/b)**2)
        return r+.012
    o=np.zeros(n)
    K=int(min(70,7000/f.min()))
    for k in range(1,K+1):
        h=f*k;o+=np.sin(ph*k+G.uniform(0,.4))*E(h)*k**-.75*(h<9000)
    if rough>0:   # 가짜성대 울림: 반 음높이로 떨리고 불규칙하게 거칠어짐
        o*=1+rough*(1.1*np.sin(ph/2)+.7*np.sin(ph/3+1)+.6*np.interp(t,np.arange(0,d+.02,.006),G.normal(size=len(np.arange(0,d+.02,.006)))))
        o=sat(o/np.abs(o).max(),1+rough*4)
    W=1024;hop=256;x=G.normal(size=n+W);s=np.zeros(n+W);w=np.hanning(W);fr=np.fft.rfftfreq(W,1/SR)
    for i in range(0,n,hop):
        j=min(i+W//2,n-1);e=sum(a/(1+((fr-q[j])/(b*2.4))**2) for q,b,a in zip(Q,BW,[.5,.8,.8,.7]));s[i:i+W]+=np.fft.irfft(np.fft.rfft(x[i:i+W]*w)*e)*w
    s=s[:n];o=o/np.abs(o).max()+br*s/np.abs(s).max()*1.2
    a=np.interp(u,[p[0] for p in amp],[p[1] for p in amp]) if amp else np.minimum(1,u/.06)*np.minimum(1,(1-u)/.3)
    return o*a
def talk(syl,f0,size,rough,rate=.13,br=.2,fall=.8):   # 알아들을 수 없는 요괴말: 자음 끊김 + 모음 흐름
    d=rate*len(syl)+.1;P=[];Aa=[(0,0)];F=[]
    for i,v in enumerate(syl):
        a=i*rate/d;P+=[(a+.01,v),(a+rate*.7/d,v)];Aa+=[(a+.004,.05),(a+rate*.22/d,1),(a+rate*.72/d,.8),(a+rate*.95/d,.08)];F+=[(a,f0*U(.9,1.25)*(1-(1-fall)*i/len(syl))),(a+rate*.5/d,f0*U(.95,1.35)*(1-(1-fall)*i/len(syl)))]
    Aa+=[(1,0)];o=voice(d,F,P,size,rough,br,Aa)
    for i in range(len(syl)):
        if U(0,1)<.7:c=bp(nz(.03),U(700,1800),U(3000,7000))*env(int(.03*SR),.002,.008);q=int(i*rate*SR);e=min(len(o),q+len(c));o[q:e]+=c[:e-q]*.14
    return o
O={}
HI=dict(hit=.42,hitb=.36,crit=.46,kill=.42,killb=.36,hurt=.32,smash=.34,boom=.34,nova=.36,ltn=.55,iltn=.55,fire=.45,ifire=.45,bow=.4,kick=.36,summon=.3,door=.2,bigswing=.55,boss=.3,d_boss=.32,imag=.4,mag=.3,portal=.15,equip=.5,drop=.35,step=.4,hammer=.45,rune=.35,ipois=.7)
def bal(o,h):   # 작은 스피커에서도 때리는 맛이 나게 500Hz 위의 몫을 맞춤
    F=1<<int(np.ceil(np.log2(len(o)+4096)));f=np.fft.rfftfreq(F,1/SR)+1e-3;X=np.fft.rfft(o,F,axis=0);w=1/(1+(f/500)**4);E=(np.abs(X)**2).sum(1);lo=(E*w*w).sum();hi=(E*(1-w)**2).sum();g=min(7,max(1,np.sqrt(h/(1-h)*lo/hi)));o=np.fft.irfft(X*(w+(1-w)*g)[:,None],F,axis=0)[:len(o)]
    o=np.tanh(o/np.abs(o).max()*3.2);return o/np.abs(o).max()*.95
def reg(name,*a):O[name]=[bal(x,HI[name]) if name in HI else x for x in a]
def flesh(b=1,hi=1):   # 살을 베고 파고드는 소리
    n=.16;w=bp(nz(n),500,3800)*env(int(n*SR),.001,.028);g=np.interp(T(n),np.arange(0,n+.01,.004),np.abs(G.normal(size=len(np.arange(0,n+.01,.004)))));return w*(.5+.9*g)*b
def wet_(d=.3):o=np.zeros(int(d*SR));
def blood(d=.35):
    o=np.zeros(int(d*SR))
    for _ in range(16):
        i=int(U(.02,d*.75)**1.2*SR);q=int(U(.01,.035)*SR);f=U(300,1300);t=np.arange(q)/SR;c=np.sin(2*np.pi*(f*t+U(-1,1)*f*8*t*t))*np.exp(-t/.008);o[i:i+q]+=c[:len(o)-i]*U(.2,.8)
    return o+bp(nz(d),250,1700)*env(int(d*SR),.02,.07)*.5
# 타격
reg('hit',*[done(add([(click(),.75),(flesh(),.9,.002),(boomy(.3,U(210,260),62,.022,.075),1.15),(S('gd:EthnicLargeMallet_hit_f_1',U(1.25,1.5),.22),.55),(sweep(.09,5200,1700,.5),.32)],.35),.86,2.2,.1,.3) for _ in range(5)])
reg('hitb',*[done(add([(click(),.9),(boomy(.35,190,52,.028,.1),1.2),(S('tn:tenor_ff_1',U(.95,1.15),.25),.8),(bp(nz(.08),900,2600)*env(int(.08*SR),.001,.012),.8),(bp(nz(.05),1500,4200)*env(int(.05*SR),.001,.006),.7,.022)],.4),.88,2.2,.1,.3) for _ in range(3)])
def bell(f,d,b=1.):t=T(d*3);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(d*q)) for r,a,q in[(1,1,1),(2.0,.5,.7),(2.76,.32,.5),(5.4,.2*b,.3),(8.9,.1*b,.16)])
reg('crit',*[done(add([(click(),1),(flesh(1.2),.9),(boomy(.7,300,44,.035,.2),1.5),(S('gd:EthnicLargeMallet_hit_ff_1',.92,.5),1.),(S('tn:tenor_ff_1',1.2,.25),.5),(sweep(.16,9000,1500,.6),.5),(bell(f,.16,1.4),.2,.004,-.3),(bell(f*1.5,.2,1.4),.15,.03,.3),(bell(f*2,.24),.1,.06,.1),(S('cr:crash_hit_ff_loose',1.35,.6),.35)],1.),.97,2.1,.17,.6) for f in(1174,1318,1046)])
reg('kill',*[done(add([(click(),.8),(boomy(.6,230,40,.04,.17),1.35),(S('bd:bdrum_muted_fff_1',r,.5),.85),(flesh(1.1),.8),(blood(.42),.65,.03),(sweep(.22,2600,300,.7),.45),(S('gd:EthnicLargeMallet_hit_mf_1',.7,.3),.5,.27)],.75),.95,2.1,.15,.5) for r in(1.05,1.2,.95)])
reg('killb',*[done(add([(boomy(1.2,170,30,.07,.4),1.5),(S('bd:bdrum_fff_1',.8,1.4),1),(S('gd:EthnicLargeMallet_hit_ff_2',.7,.8),.8),(S('cr:crash_hit_ff_loose',.9,1.3),.45),(flesh(1.2),.7),(blood(.5),.5,.05),(sweep(.8,3000,160,.8),.5,.02)],1.7),.98,1.9,.22,1.1) for _ in range(2)])
reg('chime',done(add([(bell(880,.3),.5),(bell(1760,.22),.22,.012,.3),(NT('gl','A5',.4),.6),(NT('hp','A4',.4),.5)],1.1),.7,1.2,.3,1.0))
reg('hurt',*[done(add([(click(),.5),(boomy(.45,150,46,.03,.13),1.4),(S('bd:bdrum_muted_ff_1',1.1,.35),.8),(flesh(.8),.55),(sweep(.12,1600,350,.6),.5)],.5),.92,2.2,.12,.35) for _ in range(3)])
reg('block',*[done(add([(click(),1),(sum(np.sin(2*np.pi*f*T(.5)+U(0,6))*np.exp(-T(.5)/d)*a for f,a,d in[(U(780,860),1,.09),(1903,.8,.07),(2791,.7,.05),(4310,.5,.035),(6120,.35,.02)]),.55),(boomy(.2,190,80,.02,.05),.8),(bp(nz(.06),2500,9000)*env(int(.06*SR),.001,.012),.6)],.6),.8,1.8,.16,.5) for _ in range(3)])
# 휘두르기·활
def whoosh(d,a,b,c,pk=.45):x=np.concatenate([sweep(d*pk,a,b,.55),sweep(d*(1-pk),b,c,.6)]);n=len(x);u=np.arange(n)/n;return x*np.where(u<pk,(u/pk)**1.8,((1-u)/(1-pk))**1.4)
reg('swing',*[done(add([(whoosh(.2,500,U(2000,2700),900),1,0,U(-.2,.2)),(whoosh(.17,2500,6500,3500),.3)],.24),.55,1.4,.06,.25) for _ in range(4)])
reg('bigswing',*[done(add([(whoosh(.34,220,U(1100,1500),400),1.1),(whoosh(.3,1500,5200,2200),.35,.01),(boomy(.3,70,130,.1,.12),.35,.05)],.4),.7,1.5,.1,.35) for _ in range(3)])
reg('bow',*[done(add([(boomy(.16,U(330,390),120,.02,.045),.9),(bp(nz(.05),1400,5200)*env(int(.05*SR),.001,.01),.8),(whoosh(.2,3800,2600,1200,.12),.75,.012),(NT('vcP','G2',.1),.3)],.3),.72,1.8,.08,.25) for _ in range(3)])
# 속성
def crackle(d,r=70,lo=900,hi=6000):
    o=np.zeros(int(d*SR))
    for _ in range(int(r*d)):
        i=int(U(0,d*.92)*SR);q=int(U(.002,.012)*SR);o[i:i+q]+=(G.normal(size=q)*np.exp(-np.arange(q)/(q*.25)))[:len(o)-i]*U(.1,1)**2
    return bp(o,lo,hi)
reg('fire',*[done(add([(whoosh(.75,180,900,260,.22),1.2),(sweep(.7,260,110,.7)*env(int(.7*SR),.02,.25),1.2),(crackle(.7),.7,.05),(boomy(.5,130,48,.05,.16),.9)],.85),.88,2,.14,.6) for _ in range(2)])
reg('ifire',*[done(add([(boomy(.4,190,50,.03,.11),1),(sweep(.4,1500,240,.8)*env(int(.4*SR),.003,.1),1.2),(crackle(.4,90),.6,.02)],.5),.8,2,.1,.4) for _ in range(2)])
def ice(n,d):return add([(bell(U(1800,5200),U(.04,.14),1.5),U(.15,.4),U(0,d)**1.3,U(-.6,.6)) for _ in range(n)]+[(bp(nz(d),3000,11000)*env(int(d*SR),.002,d*.22),.5)],d+.4)
reg('ice',*[done(add([(ice(13,.4),1),(boomy(.3,240,70,.03,.08),.6),(sweep(.35,7000,2400,.5)*env(int(.35*SR),.02,.12),.6)],.85),.8,1.6,.24,.9) for _ in range(2)])
reg('iice',*[done(add([(ice(8,.16),1),(click(),.8),(boomy(.2,260,80,.02,.05),.7)],.5),.75,1.7,.16,.5) for _ in range(2)])
def zap(d):
    n=int(d*SR);o=np.zeros(n);i=0
    while i<n-600:q=int(U(60,560));o[i:i+q]+=G.normal(size=q)*np.exp(-np.arange(q)/(q*.3))*(1-i/n)**1.2*U(.3,1);i+=int(U(80,900))
    return bp(o,600,12000,1)
reg('ltn',*[done(add([(click(),1.3),(zap(.35),1.1),(bp(nz(.06),1500,14000)*env(int(.06*SR),.0005,.014),1.2),(boomy(.9,140,36,.05,.25),1.1,.01),(S('cr:crash_hit_ff_loose',.8,.5),.35),(bp(nz(1.),50,420)*env(int(SR),.03,.3),1.1,.03)],1.15),.95,2.3,.2,1.0) for _ in range(2)])
reg('iltn',*[done(add([(click(),1.1),(zap(.2),1),(boomy(.2,200,70,.02,.06),.7)],.3),.75,2.2,.1,.35) for _ in range(2)])
def bubb(d,n):
    o=np.zeros(int(d*SR)+2000)
    for _ in range(n):f=U(200,900);q=int(U(.02,.07)*SR);t=np.arange(q)/SR;i=int(U(0,d*.9)*SR);o[i:i+q]+=(np.sin(2*np.pi*f*(t+t*t*U(6,16)))*np.sin(np.pi*np.arange(q)/q))[:len(o)-i]*U(.3,1)
    return o
reg('pois',done(add([(bubb(.6,24),.6),(sweep(.7,900,350,.8)*env(int(.7*SR),.06,.22),1.1),(boomy(.3,150,60,.05,.1),.6)],.8),.8,1.8,.16,.6))
reg('ipois',*[done(add([(bubb(.2,9),.7),(sweep(.22,2200,500,.6)*env(int(.22*SR),.004,.06),1),(flesh(.6),.4)],.35),.7,1.8,.1,.35) for _ in range(2)])
def mag(d,f,up=1):t=T(d);r=f*(1+up*.6*(t/d)**1.5);ph=2*np.pi*np.cumsum(r)/SR;return sum(np.sin(ph*k+1.6*np.sin(ph*k*.501))*a for k,a in[(1,1),(1.498,.6),(2.01,.45),(3.02,.2)])*np.minimum(1,t/(.35*d))**1.3*np.minimum(1,(d-t)/(.4*d))
reg('mag',done(add([(mag(.6,190),.5),(mag(.6,381),.25,0,.3),(whoosh(.6,500,3600,1200,.55),.7),(boomy(.4,120,50,.06,.13),.8,.3)],.85),.8,1.8,.26,.9))
reg('imag',*[done(add([(boomy(.35,320,60,.05,.1),1),(mag(.3,U(420,520),-.8),.5),(whoosh(.25,3000,1200,400,.1),.6)],.45),.75,1.9,.2,.6) for _ in range(2)])
# 시전: 기 모으는 소리(속성 빛깔)
ch=lambda x,c:done(add([(whoosh(.42,350,3000,1600,.8),.9),(boomy(.42,60,190,.3,.3)*np.linspace(0,1,int(.42*SR)),.5)]+x,.55),.62,1.5,.2,.6)
reg('cast',ch([(bell(660,.12),.18,.2),(bell(990,.12),.14,.26)],0));reg('cfire',ch([(crackle(.4,120),.6,.05),(sweep(.4,200,700,.6)*np.linspace(0,1,int(.4*SR)),1)],0));reg('cice',ch([(ice(9,.32),.5,.06)],0));reg('cltn',ch([(zap(.4)[::-1],.6)],0));reg('cpois',ch([(bubb(.36,14),.4,.04)],0));reg('cmag',ch([(mag(.45,170),.4)],0))
# 큰 기술
reg('smash',*[done(add([(click(),1),(boomy(.9,210,33,.05,.26),1.6),(S('gd:EthnicLargeMallet_hit_ff_1',.75,.8),1),(S('bd:bdrum_fff_1',.95,.9),.8),(bp(nz(.5),150,1500)*env(int(.5*SR),.002,.1),.9),(crackle(.5,60,300,2600),.8,.05)],1.1),.97,2.1,.2,.8) for _ in range(2)])
reg('boom',*[done(add([(click(),1.1),(boomy(1.3,170,28,.08,.42),1.7),(S('bd:bdrum_fff_1',.75,1.4),1),(sweep(1.1,2600,90,.95)*env(int(1.1*SR),.004,.26),1.8),(crackle(.9,55,300,4200),.6,.08),(S('cr:crash_hit_fff_loose',.72,.9),.3)],1.6),.98,2.3,.22,1.1) for _ in range(2)])
reg('nova',done(add([(whoosh(.9,240,2600,300,.3),1.3),(boomy(.9,60,42,.1,.3),1.2,.08),(S('gd:EthnicLargeMallet_hit_ff_2',.7,.7),.7,.06),(mag(.7,140),.25)],1.2),.92,1.9,.24,1.))
reg('wind',done(add([(whoosh(.95,260,900,300,.4),1,0,-.3),(whoosh(.8,500,1700,600,.5),.6,.1,.4)],1.1),.7,1.4,.2,.8))
reg('curse',done(add([(voice(.9,[(0,150),(1,88)],[(0,'eu'),(.5,'o'),(1,'u')],1.35,.5,.6),.9),(voice(.9,[(0,226),(1,130)],[(0,'eu'),(1,'u')],1.2,.3,.9),.4,.03,.4),(boomy(.7,120,40,.2,.25),.8)],1.05),.8,1.8,.35,1.3))
reg('summon',done(add([(sweep(.9,120,900,.8)*np.linspace(0,1,int(.9*SR))**1.5,1),(crackle(.8,40,200,1800),.9,.1),(boomy(.8,110,34,.06,.25),1.3,.72),(S('gd:EthnicLargeMallet_hit_f_1',.7,.7),.9,.72),(voice(.8,[(0,70),(1,95)],[(0,'u'),(1,'o')],1.5,.6,.5),.45,.1)],1.6),.88,1.8,.26,1.1))
reg('buff',done(add([(NT('hp',m,.6),.5,i*.045,-.4+.2*i) for i,m in enumerate(['D4','G4','A4','D5','G5'])]+[(whoosh(.6,700,4200,2500,.5),.35),(NT('gl','D6',.4),.3,.24),(NT('hn','D4',.5),.4,.02)],1.5),.75,1.3,.32,1.4))
reg('cry',*[done(add([(voice(.62,[(0,140*g),(.2,235*g),(.7,205*g),(1,120*g)],[(0,'eo'),(.25,'a'),(1,'a')],s,.45,.25),1),(voice(.62,[(0,137*g),(.2,229*g),(1,117*g)],[(0,'a'),(1,'a')],s*1.05,.6,.2),.5,.012,.3),(boomy(.6,110,42,.06,.2),.9),(S('bd:bdrum_ff_1',.9,.7),.6)],.8),.92,1.8,.26,.9) for g,s in((1,1.05),(1.75,.86))])
reg('kick',done(add([(click(),.6),(boomy(.3,230,50,.03,.09),1.3),(S('tn:tenor_ff_2',.9,.25),.6),(whoosh(.16,400,1600,700,.5),.4)],.35),.88,2,.08,.3))
reg('charge',done(add([(whoosh(.5,300,2400,1300,.85),1),(crackle(.4,50,200,1500),.5,.05)],.55),.7,1.5,.12,.5));reg('whirl',done(add([(whoosh(.24,400,2300,700),1,i*.17,[-.6,.6][i%2]) for i in range(4)],.8),.75,1.5,.1,.4))
reg('leap',done(add([(whoosh(.42,260,1500,900,.4),1),(voice(.18,[(0,170),(1,250)],[(0,'eu'),(1,'a')],1,.3,.4),.4)],.45),.7,1.5,.1,.4))
def steel(b=1.,d=.5):return sum(np.sin(2*np.pi*b*f*T(d)+U(0,6))*np.exp(-T(d)/q)*a for f,a,q in[(1870,.8,.13),(2933,1,.16),(4410,.7,.1),(6270,.5,.07),(8810,.3,.04)])
reg('blade',*[done(add([(steel(U(.94,1.06)),.4),(whoosh(.24,1200,5200,2400,.35),.8),(click(),.5)],.6),.7,1.5,.2,.7) for _ in range(2)]);reg('hammer',done(add([(steel(.42,.9),.5),(boomy(.4,190,60,.03,.12),1.2),(click(),1),(S('tn:tenor_ff_1',.9,.3),.5)],1.),.88,1.9,.2,.8))
reg('tele',done(add([(whoosh(.3,500,5200,3000,.8),.9),(bell(1400,.12),.2,.2),(whoosh(.35,4500,1200,400,.1),.8,.27),(boomy(.3,300,70,.05,.1),.7,.27)],.7),.75,1.5,.3,.9));reg('bone',*[done(add([(np.sin(2*np.pi*U(700,1500)*T(.05))*np.exp(-T(.05)/.008)+bp(nz(.05),900,4000)*env(int(.05*SR),.001,.007),.8,i*U(.03,.05),U(-.4,.4)) for i in range(5)],.4),.75,1.8,.1,.35) for _ in range(2)])
# 요괴 목소리: 깨어날 때(g)·말(t)·죽을 때(d)
def scream(d,a,b,c,sz,ro,vs,br=.3,vib=0):return voice(d,[(0,a),(.14,b),(.55,b*.86),(1,c)],vs,sz,ro,br,[(0,0),(.04,1),(.5,.85),(1,0)],vib)
def fall(o,at,big=0):return add([(o,1),(S('gd:EthnicLargeMallet_hit_mf_1' if not big else 'bd:bdrum_ff_1',.8 if not big else .7,.35+big*.4),.75,at),(bp(nz(.18),120,900)*env(int(.18*SR),.003,.05),.7,at)],at+.5+big*.4)
vd=lambda o,p=.85,w=.18,t=.7:done(o,p,1.7,w,t)
reg('g_man',*[vd(talk(s,f,1.05,.35,.12)) for s,f in((['eo','i','a'],150),(['a','a','eo','a'],135),(['eo','eu','o'],165))]);reg('d_man',*[vd(fall(scream(.62,190,f,95,1.02,.4,[(0,'eu'),(.15,'a'),(1,'eo')]),.5)) for f in(330,285,360)])
reg('g_gob',*[vd(talk(s,f,.72,.35,.085,.2,1.05)) for s,f in((['i','i','e','i','i'],330),(['e','a','i','e'],290),(['a','i','a','i','a','i'],350),(['o','i','o'],310))]);reg('d_gob',*[vd(fall(scream(.5,380,f,170,.7,.35,[(0,'i'),(.2,'e'),(1,'a')]),.4)) for f in(720,640,800)])
reg('g_und',*[vd(voice(d,[(0,f),(.4,f*1.25),(1,f*.72)],[(0,'eu'),(.5,'o'),(1,'eo')],1.15,.75,.7),.8,.26,1.1) for d,f in((1.1,88),(.9,102),(1.2,78))]);reg('d_und',*[vd(fall(voice(.85,[(0,120),(.12,f),(1,58)],[(0,'a'),(.3,'eo'),(1,'u')],1.12,.85,.8,[(0,0),(.04,1),(.5,.7),(1,0)]),.55),.85,.24,.9) for f in(190,165,210)])
reg('g_gho',*[vd(voice(1.2,[(0,f),(.3,f*1.5),(.7,f*1.35),(1,f*.8)],[(0,'u'),(.4,'o'),(.7,'eu'),(1,'u')],.95,.05,.9,None,.02),.75,.5,1.9) for f in(330,392)]);reg('d_gho',*[vd(voice(1.,[(0,f),(.1,f*2.1),(1,f*.55)],[(0,'i'),(.3,'a'),(1,'u')],.92,.15,.8,[(0,0),(.05,1),(.5,.6),(1,0)],.025),.85,.5,1.8) for f in(420,370)])
reg('g_bst',*[vd(voice(d,[(0,f*.8),(.3,f),(1,f*.7)],[(0,'eu'),(.4,'eo'),(1,'u')],1.1,1.,.5),.85) for d,f in((.7,92),(.6,110),(.8,80))]);reg('d_bst',*[vd(fall(scream(.55,210,f,85,1.,.7,[(0,'e'),(.2,'a'),(1,'eo')]),.42)) for f in(420,360,500)])
reg('g_big',*[vd(add([(voice(1.2,[(0,60),(.25,f),(.7,f*.9),(1,48)],[(0,'o'),(.3,'a'),(1,'eo')],1.6,1.,.4),1),(voice(1.2,[(0,45),(.25,f*.52),(1,38)],[(0,'u'),(.3,'eo'),(1,'u')],1.9,.8,.3),.7,.02,.3),(boomy(.9,60,36,.2,.4),.5)],1.3),.95,.26,1.2) for f in(118,98)]);reg('d_big',*[vd(fall(add([(voice(1.3,[(0,90),(.12,f),(.5,f*.75),(1,40)],[(0,'a'),(.4,'eo'),(1,'u')],1.55,1.,.4,[(0,0),(.05,1),(.55,.8),(1,0)]),1),(voice(1.3,[(0,50),(.12,f*.5),(1,34)],[(0,'eo'),(1,'u')],1.9,.9,.3),.6,.01,-.3)],1.3),1.02,1),.97,.26,1.2) for f in(165,140)])
def screech(d,f,k):t=T(d);u=t/d;q=f*(1+.35*np.sin(np.pi*u)-.3*u)*(1+.06*np.sin(2*np.pi*k*t));ph=2*np.pi*np.cumsum(q)/SR;return sat(sum(np.sin(ph*j)/j**.6 for j in(1,2,3,4))*(1+.7*np.sin(ph*.5)),1.6)*np.minimum(1,u/.05)*np.minimum(1,(1-u)/.35)+bp(nz(d),2500,8000)*.22*np.sin(np.pi*u)
reg('g_brd',*[vd(add([(screech(.26,f,28),.8),(screech(.2,f*1.1,34),.6,.3)],.6),.7) for f in(1250,1450)]);reg('d_brd',*[vd(add([(screech(.45,f,42),1),(blood(.25),.4,.1),(S('gd:EthnicLargeMallet_hit_mf_1',1.1,.2),.5,.45)],.7),.8) for f in(1700,1500)])
def hiss(d,r):t=T(d);return bp(nz(d),1800,9000)*(.45+.55*np.sign(np.sin(2*np.pi*r*t+3*np.sin(9*t))))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.15)
reg('g_bug',*[vd(add([(hiss(.5,r),.8),(voice(.45,[(0,70),(1,95)],[(0,'eu'),(1,'i')],.8,1.,.3),.35)],.55),.7) for r in(32,45)]);reg('d_bug',*[vd(add([(hiss(.4,60),.6),(screech(.35,900,60),.55),(flesh(1),.8,.02),(blood(.4),.9,.06),(crackle(.25,90,700,4000),1,.03)],.65),.85) for _ in range(2)])
reg('g_wom',*[vd(talk(s,f,.86,.12,.15,.5),.8,.42,1.5) for s,f in((['i','eo','a'],300),(['o','eu','i','i'],280))]);reg('laugh',*[vd(add([(voice(.17,[(0,f*(1.25-.06*i)),(1,f*(1-.05*i))],[(0,'eu'),(1,v)],z,ro,.5),1-.09*i,i*.17) for i in range(6)],1.25),.8,.36,1.4) for f,v,z,ro in((330,'i',.86,.1),(140,'eo',1.15,.5))]);reg('d_wom',*[vd(fall(voice(.75,[(0,350),(.1,f),(.6,f*.8),(1,230)],[(0,'i'),(.15,'a'),(1,'eo')],.86,.2,.4,[(0,0),(.04,1),(.6,.8),(1,0)],.012),.6),.85,.36,1.3) for f in(780,700)])
reg('boss',done(add([(voice(2.2,[(0,55),(.2,125),(.6,108),(1,44)],[(0,'o'),(.25,'a'),(.7,'a'),(1,'eo')],1.75,1.,.4),1),(voice(2.2,[(0,40),(.2,62),(1,34)],[(0,'u'),(.3,'eo'),(1,'u')],2.1,.9,.3),.8,.03,.3),(S('bd:bdrum_fff_1',.7,2.4),1.2),(boomy(2.,90,27,.12,.7),1.3),(NT('tb','D2',1.6),.6,.05,.3),(NT('tb','Eb2',1.6),.5,.05,-.3),(NT('tu','D2',1.6),.5,.05)],2.6),.98,1.8,.35,2.0))
reg('d_boss',done(add([(voice(2.6,[(0,90),(.08,190),(.35,150),(.7,90),(1,34)],[(0,'a'),(.4,'a'),(.7,'eo'),(1,'u')],1.7,1.,.45,[(0,0),(.04,1),(.6,.85),(1,0)]),1.1),(S('bd:bdrum_fff_1',.7,2.4),1),(boomy(2.4,100,25,.15,.8),1.3),(S('cr:crash_hit_fff_loose',.8,2.4),.5),(S('gd:EthnicLargeMallet_hit_ff_1',.6,1.2),1.1,1.9),(boomy(1.4,80,25,.1,.5),1.2,1.9)],3.6),.98,1.9,.35,2.2))
# 주인공 목소리(남·여)
reg('gruntm',*[done(voice(.2,[(0,f),(.3,f*1.22),(1,f*.75)],[(0,'eu'),(.4,'eo'),(1,'eo')],1.,.3,.35),.75,1.6,.1,.4) for f in(150,170,140)]);reg('gruntf',*[done(voice(.2,[(0,f),(.3,f*1.25),(1,f*.8)],[(0,'eu'),(.4,'a'),(1,'eo')],.85,.15,.4),.7,1.5,.1,.4) for f in(290,320,270)])
for k,f,z in(('hdiem',190,1.),('hdief',360,.86)):reg(k,done(add([(voice(1.1,[(0,f),(.12,f*1.6),(.5,f*1.2),(1,f*.5)],[(0,'eu'),(.15,'a'),(.7,'eo'),(1,'eu')],z,.3,.4,[(0,0),(.05,1),(.55,.7),(1,0)]),.9),(S('bd:bdrum_fff_1',.75,2.),1),(boomy(1.6,120,30,.1,.5),1.1),(NT('vc','D3',2.2,.8),.35,.5),(NT('hn','A3',2.2,.7),.35,.5),(NT('cb','D2',2.4,.8),.5,.5),(S('gd:EthnicLargeMallet_hit_f_1',.7,.7),.8,1.05)],4.2),.95,1.5,.4,2.2,.4))
# 얻음·알림
def orc(L,d):return add([(NT(k,m,q,v),g,at,p) for k,m,q,v,g,at,p in L],d)
reg('level',done(add([(orc([('hp',m,.5,.8,.4,i*.05,-.5+i*.1) for i,m in enumerate(['D4','F#4','A4','D5','F#5','A5','D6'])]+[('hn','D4',1.5,.9,.5,.36,-.3),('hn','A4',1.5,.9,.5,.36,-.2),('tp','D5',1.5,.9,.45,.36,.2),('tp','F#5',1.5,.9,.3,.36,.3),('tb','D3',1.5,.9,.5,.36,.4),('vn','A5',1.6,.8,.35,.36,-.4),('vn','D6',1.6,.8,.3,.36,-.4),('gl','A6',.5,.8,.3,.4,.2)],3.4),1),(S('cr:crash_hit_ff_loose',1,2.4),.45,.36),(S('bd:bdrum_ff_1',1,1.2),.7,.36)],3.4),.92,1.2,.35,2.,.4))
reg('win',done(orc([('hn','A3',.3,.9,.5,0,-.3),('hn','D4',.3,.9,.5,.18,-.3),('hn','A4',1.4,.9,.6,.36,-.3),('tp','D5',1.4,.9,.4,.36,.2),('tb','D3',1.4,.9,.5,.36,.4),('cb','D2',1.4,.8,.5,.36,.4)],3),.88,1.3,.32,1.8,.3));reg('quest',done(orc([('hp','D5',.4,.8,.5,0,-.3),('hp','G5',.4,.8,.5,.11,-.1),('hp','A5',.4,.8,.5,.22,.1),('gl','D6',.6,.8,.4,.33,.3),('fl','D6',.9,.7,.4,.33,0),('vn','A4',.9,.6,.3,.3,-.3)],2.4),.75,1.1,.4,1.8,.3))
reg('uniq',done(add([(orc([('gl',m,.5,.8,.35,i*.07,-.4+i*.2) for i,m in enumerate(['A5','D6','E6','A6'])]+[('hp','D4',.5,.8,.5,0,0),('hp','A4',.5,.8,.5,.03,0),('hp','D5',.5,.8,.5,.06,0),('hn','D4',1,.8,.35,.1,-.3)],2.6),1),(boomy(.8,90,38,.08,.25),.6),(S('cr:crash_hit_ff_loose',1.5,1.3),.25)],2.6),.85,1.2,.42,2.,.3))
reg('rune',done(add([(steel(.3,1.2),.4),(boomy(1.,110,44,.1,.35),1.1),(orc([('gl','E5',.5,.8,.5,.05,0),('hp','E3',.8,.8,.6,0,0)],2.),.7)],2.),.8,1.4,.4,1.8,.3));reg('shrine',done(orc([('hp',m,.7,.7,.45,i*.09,-.4+.2*i) for i,m in enumerate(['A3','E4','A4','C#5','E5'])]+[('gl','A5',.6,.7,.4,.45,.2),('vn','E5',1.2,.5,.3,.2,-.3)],2.8),.75,1.1,.45,2.2,.3))
coin=lambda f:sum(np.sin(2*np.pi*f*r*T(.25))*np.exp(-T(.25)/q)*a for r,a,q in[(1,1,.05),(1.47,.7,.045),(2.31,.5,.03),(3.7,.3,.018)])
reg('gold',*[done(add([(coin(U(2500,4300)),U(.4,.9),abs(U(0,.24)),U(-.4,.4)) for _ in range(8)],.5),.62,1.2,.14,.5) for _ in range(2)]);reg('equip',*[done(add([(steel(U(.55,.7),.3),.25),(bp(nz(.12),300,2200)*env(int(.12*SR),.01,.03),.8),(boomy(.14,170,80,.02,.04),.9),(click(),.4,.05)],.35),.7,1.6,.1,.35) for _ in range(2)])
reg('pot',done(add([(bubb(.3,7)*1,.8),(bp(nz(.05),2000,7000)*env(int(.05*SR),.001,.008),.5),(NT('hp','E5',.2),.3,.22),(NT('hp','A5',.2),.3,.28)],.9),.7,1.3,.24,.8));reg('drop',*[done(add([(boomy(.16,190,75,.02,.045),1),(bp(nz(.1),350,2600)*env(int(.1*SR),.002,.022),.7),(steel(.6,.25),.12,.02)],.3),.62,1.6,.1,.35) for _ in range(2)])
reg('door',done(add([(sweep(1.,180,120,.5)*(.5+.5*np.sin(2*np.pi*13*T(1.)+4*T(1.)**2)),1.2),(boomy(.5,100,42,.05,.16),1.3,.9),(S('gd:EthnicLargeMallet_hit_f_1',.6,.5),.8,.9)],1.6),.85,1.7,.28,1.1));reg('chest',done(add([(voice(.4,[(0,70),(1,120)],[(0,'eu'),(1,'e')],.7,1.,.4),.35),(boomy(.3,150,60,.03,.09),1,.36),(bp(nz(.15),400,2500)*env(int(.15*SR),.002,.03),.7,.36),(NT('hp','D5',.3),.3,.4),(NT('hp','A5',.3),.3,.46)],1.2),.75,1.4,.26,.9))
reg('jar',*[done(add([(bp(nz(.12),1500,8000)*env(int(.12*SR),.001,.02),1),(boomy(.15,300,110,.02,.03),.8)]+[(bell(U(1600,4200),U(.015,.05)),U(.15,.45),U(.01,.22),U(-.5,.5)) for _ in range(14)],.5),.78,1.7,.12,.4) for _ in range(2)]);reg('portal',done(add([(mag(1.6,98),.6),(mag(1.6,147),.4,0,.4),(whoosh(1.6,200,1800,700,.5),.9),(boomy(1.2,60,38,.2,.4),.8,.3)],1.9),.75,1.5,.4,1.8))
reg('no',done(add([(boomy(.18,170,105,.04,.06),1),(S('tn:tenor_mf_1',.8,.2),.5)],.25),.55,1.6,.08,.3));reg('ui',*[done(add([(np.sin(2*np.pi*U(900,1000)*T(.04))*np.exp(-T(.04)/.006),.6),(bp(nz(.03),1500,6000)*env(int(.03*SR),.001,.005),.7)],.05),.34,1.2,.06,.2) for _ in range(2)]);reg('page',done(add([(bp(nz(.2),1200,7000)*np.sin(np.pi*np.linspace(0,1,int(.2*SR)))**2*(.6+.4*np.sin(2*np.pi*31*T(.2))),1)],.22),.42,1.2,.06,.25))
reg('step',*[done(add([(boomy(.09,U(110,140),60,.02,.025),.8),(bp(nz(.09),250,2400)*env(int(.09*SR),.004,.02),.8),(crackle(.07,200,900,5000),.5,.01)],.12),.4,1.4,.05,.2) for _ in range(5)])
out=sys.argv[1];P=[np.zeros((int(.1*SR),2))];P[0][int(.05*SR)]=.9;pos=.1;J={}
P.append(np.zeros((int(.15*SR),2)));pos+=.15
for k,L in O.items():
    J[k]=[]
    for o in L:J[k].append([round(pos-.05,4),round(len(o)/SR,3)]);z=np.zeros((int(.05*SR),2));P+=[o,z];pos=round(sum(len(x) for x in P)/SR,6)
A=np.concatenate(P);wav(os.path.join(out,'sfx.wav'),A);json.dump(J,open(os.path.join(out,'sfx.json'),'w'),separators=(',',':'));print('소리',len(O),'갈래',sum(len(v) for v in O.values()),'길이',round(len(A)/SR,1),'초 · 이상값',int(np.isnan(A).sum()))
