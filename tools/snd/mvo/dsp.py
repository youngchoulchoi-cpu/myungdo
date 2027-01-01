# -*- coding: utf-8 -*-
# 요괴 소리 다듬기: 사람 목 재료를 요괴 몸집으로 바꾸는 사슬, 짐승 목청, 몸에서 나는 소리. 모두 24kHz 한 줄
import numpy as np,soxr,librosa,math,os,zlib
import soundfile as sf
from numba import njit
from scipy.signal import butter,sosfilt,sosfiltfilt,iirpeak,lfilter,fftconvolve
SR=24000
class Rg:
    def __init__(s,k):s.g=np.random.default_rng(zlib.crc32(k.encode()))
    def u(s,a,b):return float(s.g.uniform(a,b))
    def n(s,k):return s.g.normal(size=int(k))
    def j(s,a,k=.1):return float(a*s.g.uniform(1-k,1+k))
T=lambda d:np.arange(int(d*SR))/SR
def hp(x,f,o=2):return sosfilt(butter(o,f,'hp',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.49),'lp',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return lp(hp(x,a,o),b,o)
def peak(x,f,q,g):b,a=iirpeak(min(f,SR*.47),q,fs=SR);return lfilter(b,a,x)*g
def rmsw(x,w=.02):n=int(w*SR);return np.sqrt(np.convolve(x*x,np.ones(n)/n,'same')+1e-12)
def nrm(x,p=1.):m=np.abs(x).max();return x*(p/m) if m>1e-9 else x
def mix(*L):
    # (소리, 크기, 시작초)
    n=max(int(a*SR)+len(x) for x,g,a in L);o=np.zeros(n)
    for x,g,a in L:i=int(a*SR);o[i:i+len(x)]+=x*g
    return o
def trim(x,thr=.02,gap=.38,pre=.012,post=.10):
    e=rmsw(x,.015);m=e.max();i=np.nonzero(e>m*thr)[0]
    if not len(i):return x
    a=max(0,i[0]-int(pre*SR));b=min(len(x),i[-1]+int(post*SR));x=x[a:b].copy();e=e[a:b]
    if gap:
        q=e<m*.028;o=[];s=0;k=0;n=len(x);g=int(gap*SR);f=int(.012*SR)
        while k<n:
            if not q[k]:k+=1;continue
            j=k
            while j<n and q[j]:j+=1
            if j-k>g and k>0 and j<n:
                h=k+g//2;r=j-g//2;c=x[s:h].copy();c[-f:]*=np.linspace(1,0,f);o.append(c);s=r;x[r:r+f]*=np.linspace(0,1,f)
            k=j
        o.append(x[s:]);x=np.concatenate(o)
    return x
def load(p):
    x,sr=sf.read(p,dtype='float64')
    if x.ndim>1:x=x.mean(1)
    return nrm(hp(soxr.resample(x,sr,SR),45),.9)
def spd(x,r):return soxr.resample(x,SR*r,SR) if abs(r-1)>1e-3 else x
def stft(x,n=1024):return librosa.stft(x,n_fft=n,hop_length=n//4)
def ist(S,l,n=1024):return librosa.istft(S,hop_length=n//4,length=l)
def envl(M,q=22):
    L=np.log(M+1e-7);c=np.fft.irfft(L,axis=0);n=c.shape[0];c[q:n-q]=0;return np.exp(np.fft.rfft(c,axis=0).real)
def formant(x,F):
    # 높이는 두고 입과 목의 크기만 바꿈. F<1 이면 몸집이 큼
    S=stft(x);M=np.abs(S);E=envl(M);f=np.arange(E.shape[0]);W=np.stack([np.interp(f/F,f,E[:,i]) for i in range(E.shape[1])],1);return ist(S*np.clip(W/(E+1e-7),.05,12),len(x))
def whisper(x,R):
    S=stft(x,512);M=np.abs(S);return ist(envl(M,30)*np.exp(2j*np.pi*R.g.random(M.shape)),len(x),512)
def walk(n,rate,R,a=1.):
    k=max(2,int(n/SR*rate)+3);return np.interp(np.arange(n),np.linspace(0,n,k),R.n(k))*a
def growl(x,d,f,R):
    # 가짜 성대: 낮은 떨림이 들쭉날쭉하게 목소리를 끊음
    n=len(x);fr=f*(1+.16*walk(n,14,R));ph=2*np.pi*np.cumsum(fr)/SR;m=(.5+.5*np.sin(ph))**1.6*(1+.35*walk(n,30,R));return x*(1-d+d*1.9*np.clip(m,0,1.6))
def wob(x,rate,dep,R):
    n=len(x);d=dep*SR/rate/6.28*(np.sin(2*np.pi*rate*np.arange(n)/SR+R.u(0,6))+.5*walk(n,rate*1.7,R));i=np.clip(np.arange(n)-abs(d).max()-d,0,n-1);return np.interp(i,np.arange(n),x)
def ir(T60,R,lo=180,hi=5200):n=int(T60*1.2*SR);t=np.arange(n)/SR;h=bp(R.n(n),lo,hi,1)*10**(-3*t/T60)*np.clip(t/.004,0,1);return h/np.sqrt((h*h).sum())
def room(x,w,T60,R,lo=180,hi=5200):
    h=ir(T60,R,lo,hi);y=fftconvolve(x,h);o=y*w;o[:len(x)]+=x;return o
def rev(x,w,T60,R):
    # 말보다 먼저 밀려오는 거꾸로 울림
    y=fftconvolve(x[::-1],ir(T60,R,300,4200))[::-1];k=int(T60*1.2*SR)-1;c=int(.42*SR);y=y[max(0,k-c):];pre=min(c,k);o=np.zeros(pre+len(x));o[:len(y)]+=y[:len(o)]*w;o[pre:]+=x;return o
def sat(x,k):return np.tanh(nrm(x)*k)/np.tanh(k)
def sub(x):return lp(librosa.effects.pitch_shift(x,sr=SR,n_steps=-12,n_fft=1024,hop_length=128),1400)
def onsets(x,mn=.09):
    e=rmsw(x,.02)[::240];d=np.maximum(0,np.diff(e));t=[];l=-1
    for i in np.argsort(-d)[:40]:
        if d[i]>.18*d.max() and all(abs(i-j)*.01>mn for j in t):t.append(int(i))
    return [i*.01 for i in sorted(t)]
def chain(x,R,sp=1,fm=1,gr=0,gf=34,su=0,wh=0,dr=0,lo=70,hi=11000,res=(),wb=None,db=0,rv=None,rr=0,lv=1,body=None):
    x=nrm(x);x=spd(x,sp*R.u(.985,1.015))
    if fm!=1:x=formant(x,fm)
    dry=x
    if wb:x=wob(x,wb[0],wb[1],R)
    if gr:x=growl(x,gr,gf,R)
    if su:y=sub(dry);x=x+su*nrm(growl(y,min(.8,gr+.25),gf*.7,R))*np.abs(x).max()
    if wh:x=(1-wh*.55)*x+wh*nrm(whisper(dry,R))*np.abs(x).max()*.9
    if dr:x=sat(x,dr)
    if res:x=x+sum(peak(x,f,q,g) for f,q,g in res)
    if db:y=spd(x,1.012);k=int(.019*SR);o=np.zeros(max(len(x),len(y)+k));o[:len(x)]=x;o[k:k+len(y)]+=db*y;x=o
    x=bp(x,lo,hi)
    if body:x=body(nrm(x),R)
    if rr:x=rev(x,rr,.9,R)
    if rv:x=room(x,rv[0],rv[1],R)
    return x
# ── 짐승 목청: 성대 맥이 들쭉날쭉하고(rough) 목과 입의 울림띠가 움직임
@njit(cache=True)
def _gl(f,rg,br,F,BW,A,nz,r1,sr):
    n=len(f);o=np.zeros(n);p=0.;amp=1.;k=0;tl=1.;s1=np.zeros(F.shape[0]);s2=np.zeros(F.shape[0]);prev=0.
    for i in range(n):
        p+=f[i]/sr*tl
        if p>=1:
            p-=1;k=(k+1)%len(r1);al=1. if k%2 else 1-.62*rg[i];amp=max(.05,al*(1+.55*rg[i]*r1[k]));tl=1+.10*rg[i]*r1[(k*7+3)%len(r1)]
        g=(p*p*(3-2*p/.62)/.62) if p<.62 else max(0.,1-(p-.62)/.10)
        d=(g-prev);prev=g;op=.35+.65*g
        s=d*amp*sr/f[i]*.28+br[i]*nz[i]*op*.5;y=0.
        for j in range(F.shape[0]):
            w=2*math.sin(math.pi*min(F[j,i],sr*.22)/sr);q=BW[j]/max(60.,F[j,i])
            hi=s-s1[j]-q*s2[j];s2[j]+=w*hi;s1[j]+=w*s2[j];y+=A[j]*s2[j]*q
        o[i]=y+.05*s
    return o
def cur(P,n):
    u=np.linspace(0,1,n)
    return np.interp(u,[a for a,_ in P],[b for _,b in P]) if isinstance(P,(list,tuple)) else np.full(n,float(P))
def beast(R,d,f0,form,rough=.5,br=.3,amp=None,jit=.05,bw=(140,200,300,420)):
    n=int(d*SR);f=cur(f0,n)*(1+jit*walk(n,22,R));f=np.maximum(f,18);F=np.stack([cur(q,n)*(1+.03*walk(n,9,R)) for q in form]);A=np.array([1,.8,.5,.35][:len(form)])
    o=_gl(f,np.clip(cur(rough,n),0,1),cur(br,n),F,np.array(bw[:len(form)],float),A,R.n(n),R.g.normal(size=997),SR)
    a=cur(amp,n) if amp else np.minimum(1,np.linspace(0,1,n)/.07)*np.minimum(1,(1-np.linspace(0,1,n))/.35)
    return nrm(hp(o,40)*a)
# ── 몸에서 나는 소리
def ping(R,f,ta,a=1,rat=(1,2.32,3.87,5.4)):
    n=int(ta*7*SR);t=np.arange(n)/SR;o=np.zeros(n)
    for i,r in enumerate(rat):
        if f*r<SR*.46:o+=np.sin(2*np.pi*f*r*R.u(.99,1.01)*t+R.u(0,1))*np.exp(-t/(ta/(1+i*.5)))/(1+i*.7)
    return o*a*np.minimum(1,t/.0006)
def burst(R,d,a,b,at=.002,ta=None):n=int(d*SR);t=np.arange(n)/SR;return nrm(bp(R.n(n),a,b,1)*np.minimum(1,t/at)*np.exp(-t/(ta or d/4)))
def scat(R,d,n,f,pw=1.):
    L=[]
    for i in range(int(n)):x=f();L.append((x,R.u(.25,1),d*R.u(0,1)**pw))
    return nrm(mix(*L))
bone=lambda R,d=.4,n=9:scat(R,d,n,lambda:mix((ping(R,R.u(850,2100),R.u(.004,.010),1,(1,2.7,4.9)),1,0),(burst(R,.02,1500,7000,.0005,.002),.35,0)))
chains=lambda R,d=.6,n=14:scat(R,d,n,lambda:ping(R,R.u(1900,4300),R.u(.018,.05),1,(1,1.47,2.09,2.56)))
armour=lambda R,d=.4,n=7:mix((scat(R,d,n,lambda:ping(R,R.u(700,1900),R.u(.01,.03),1,(1,1.7,2.6,3.3))),.8,0),(lp(burst(R,d,120,900,.03,.12),900),.6,0))
coins=lambda R,d=.5,n=8:scat(R,d,n,lambda:ping(R,R.u(2600,5200),.03,1,(1,1.5,2.2)))
def bells(R,d=.9,n=16):return scat(R,d,n,lambda:ping(R,R.u(2100,3300),R.u(.05,.14),1,(1,1.52,2.4,3.1)),.8)
def cloth(R,d=.45,lo=300,hi=3200,wet=0):
    n=int(d*SR);e=np.abs(walk(n,16,R))*np.sin(np.linspace(0,np.pi,n))**.7;o=nrm(bp(R.n(n),lo,hi,1)*e)
    if wet:o=mix((o,.6,0),(squelch(R,d),wet,0))
    return o
def squelch(R,d=.4,n=7):
    def b():
        t=T(R.u(.025,.09));f=R.u(180,520)*(1+R.u(1,3)*t/t[-1]);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.linspace(0,np.pi,len(t)))*(1+.6*R.n(len(t)))
    return mix((scat(R,d,n,b),.8,0),(burst(R,d,250,1900,.02,d/4),.5,0))
def drips(R,d=.8,n=6):
    def b():t=T(R.u(.03,.07));f=R.u(500,1300)*(1+1.6*t/t[-1]);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.014)*np.minimum(1,t/.001)
    return scat(R,d,n,b)
def slosh(R,d=.8):n=int(d*SR);e=(np.sin(np.linspace(0,np.pi*2.2,n))**2);return mix((nrm(bp(R.n(n),250,1500,1)*e*(1+.5*walk(n,25,R))),.8,0),(drips(R,d,9),.5,0))
def wings(R,d=.6,rate=8,lo=150,hi=1400):
    n=int(d*SR);ph=np.cumsum(rate*(1+.08*walk(n,6,R)))/SR%1;e=np.exp(-((ph-.28)/.13)**2)+.35*np.exp(-((ph-.72)/.1)**2);return nrm(bp(R.n(n),lo,hi,1)*e*np.sin(np.linspace(0,np.pi,n))**.5)
def whine(R,d,f,am=0):
    n=int(d*SR);ph=np.cumsum(f*(1+.03*walk(n,5,R)+.012*walk(n,40,R)))/SR;x=((ph%1)*2-1)+.6*((ph*1.013%1)*2-1)+.5*((ph*.988%1)*2-1);return nrm(bp(x,300,6500,1)*np.sin(np.linspace(0,np.pi,n))**.6*(1+am*walk(n,24,R)))
chitin=lambda R,d=.45,n=26:scat(R,d,n,lambda:mix((ping(R,R.u(2200,5600),R.u(.0015,.004),1,(1,1.9)),1,0),(burst(R,.008,2500,9000,.0003,.0012),.5,0)))
def creak(R,d=.5,f=420,sl=(26,70)):
    # 나무가 걸렸다 미끄러지며 삐걱
    n=int(d*SR);r=np.interp(np.arange(n),np.linspace(0,n,5),[R.u(*sl) for _ in range(5)]);ph=np.cumsum(r)/SR;e=np.zeros(n);e[1:]=(np.diff(np.floor(ph))>0)*(1+.5*R.g.normal(size=n-1));o=sum(peak(e,f*k*R.u(.96,1.04),9,g) for k,g in((1,1),(2.1,.8),(3.6,.6),(5.7,.35)));return nrm(o*np.sin(np.linspace(0,np.pi,n))**.5)
knock=lambda R,f=480,n=3,d=.3:scat(R,d,n,lambda:mix((ping(R,R.j(f,.14),.014,1,(1,2.71,5.1)),1,0),(burst(R,.02,400,4200,.0005,.003),.4,0)))
def thud(R,f=62,d=.3,a=.5):t=T(d);return nrm(mix((np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t/.018)))/SR)*np.exp(-t/.07)*np.minimum(1,t/.002),1,0),(burst(R,d,150,1100,.002,.03),a,0)))
def stone(R,d=.7):
    n=int(d*SR);e=np.abs(walk(n,38,R))**1.5*np.sin(np.linspace(0,np.pi,n))**.5;return mix((nrm(bp(R.n(n),90,900,1)*e),.9,0),(scat(R,d,16,lambda:burst(R,.03,700,3800,.0005,.004)),.4,0))
def fire(R,d=.8,n=22):m=int(d*SR);return mix((nrm(bp(R.n(m),110,900,1)*(1+.6*walk(m,9,R))*np.sin(np.linspace(0,np.pi,m))**.5),.6,0),(scat(R,d,n,lambda:burst(R,.012,1400,8000,.0004,.0018)),.6,0))
ice=lambda R,d=.6,n=12:scat(R,d,n,lambda:mix((ping(R,R.u(1700,4800),R.u(.008,.03),1,(1,1.6,2.9)),.8,0),(burst(R,.014,2200,9000,.0004,.002),.7,0)),1.5)
straw=lambda R,d=.5,n=46:scat(R,d,n,lambda:burst(R,R.u(.006,.02),1700,7500,.0006,.002))
hoof=lambda R,g=.14,n=2:mix(*[(mix((thud(R,R.u(75,95),.16,.4),.8,0),(knock(R,R.u(620,820),1,.01),.5,0)),R.u(.7,1),i*g*R.u(.85,1.15)) for i in range(n)])
def zap(R,d=.4,n=9):return scat(R,d,n,lambda:burst(R,R.u(.006,.03),1800,9500,.0002,.004)*np.sign(np.sin(2*np.pi*R.u(90,180)*T(.03)[:1]+1)),1.3)
def hissn(R,d=.9,lo=2600,hi=9000,am=.5):n=int(d*SR);return nrm(bp(R.n(n),lo,hi,1)*np.minimum(1,np.linspace(0,1,n)/.12)*np.linspace(1,0,n)**.7*(1+am*walk(n,26,R)))
def gale(R,d=1.,f=(300,700),q=3):
    n=int(d*SR);x=R.n(n);f_=cur([(0,f[0]),(.5,f[1]),(1,f[0]*.8)],n);o=_gl(np.full(n,30.),np.zeros(n),np.ones(n)*2,np.stack([f_,f_*2.1]),np.array([90.,180.]),np.array([1,.5]),x,R.g.normal(size=997),SR);return nrm(o*np.sin(np.linspace(0,np.pi,n)))
# ── 크기 맞춤: 작은 스피커에서 들리는 띠의 큰 부분만 재어 같은 크기로, 꼭대기는 둥글게
def loud(x):
    y=hp(peak(x,2200,.7,.5)+x,180);w=int(.05*SR);e=np.array([(y[i:i+w]**2).mean() for i in range(0,max(1,len(y)-w),w//2)])+1e-12;e=e[e>e.max()*10**-2];return 10*np.log10(e.mean())
def fin(x,tg=-17.,pk=.9,fo=.05):
    x=hp(x,55);e=rmsw(x,.01);i=np.nonzero(e>e.max()*.006)[0];x=x[max(0,i[0]-int(.006*SR)):i[-1]+int(.02*SR)].copy()
    for _ in range(3):
        x*=10**((tg-loud(x))/20);a=np.abs(x);k=.62;x=np.where(a>k,np.sign(x)*(k+(pk-k)*np.tanh((a-k)/(pk-k))),x)
    n=min(int(fo*SR),len(x)//3);x[-n:]*=np.linspace(1,0,n)**1.3;m=min(72,len(x));x[:m]*=np.linspace(0,1,m);return x