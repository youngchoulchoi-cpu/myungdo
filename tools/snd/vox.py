"""사람 목소리(기합·주문·함성)를 게임용으로 다듬음. 목소리는 이 PC 의 VoxCPM2(Apache-2.0)로 낸 것.
   python -I vox.py 목소리폴더 나올폴더 고른것.json        {"o_bar_h":[["bh1_02",{...}],…]}  → 이름_번호.npy, 함성은 꼬리까지(…v 골짜기, …y 돌담 마당)
   python -I vox.py rank 목소리폴더 앞글자…                 잰 값으로 줄 세우기(평평함·찢어짐·어린 목소리를 거름)"""
import sys,os,glob,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import orc,hsd
from fx import *
ph=lambda y:flt(y,bp(330,9000))
def load(f):
    x,r=sf.read(f,dtype='float64');x=x if x.ndim==1 else x.mean(1)
    if r!=R:from scipy.signal import resample_poly;from math import gcd;g=gcd(R,r);x=resample_poly(x,R//g,r//g)
    return x
def env(x,w=.01):
    h=N_(w);n=len(x)//h;return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-14)
def f0(x,lo=55,hi=620):
    """10ms 마다 높이와 또렷함"""
    w=N_(.046);h=N_(.01);y=flt(x,bp(45,1800));o=[];c=[];wi=np.hanning(w);e0=np.abs(y).max()
    for i in range(0,len(y)-w,h):
        s=y[i:i+w]*wi
        if np.abs(s).max()<e0*.06:o.append(0);c.append(0);continue
        F=np.fft.rfft(s,2*w);a=np.fft.irfft(np.abs(F)**2)[:w];a/=a[0]+1e-12;a=a/np.maximum(.2,1-np.arange(w)/w);p,q=int(R/hi),int(R/lo);k=p+int(a[p:q].argmax());o.append(R/k if a[k]>.35 else 0);c.append(a[k])
    return np.array(o),np.array(c)
def bands(x,B):s=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/R);return [10*np.log10(s[(f>=a)&(f<b)].sum()+1e-12) for a,b in B]
def act(x,db=-34):
    e=20*np.log10(env(x));i=np.nonzero(e>e.max()+db)[0];return i[0]*.01,(i[-1]+1)*.01
def meas(f):
    x=load(f);a,b=act(x);y=x[N_(a):N_(b)];p,c=f0(y);v=p[p>0]
    if len(v)<4 or len(y)<N_(.08):return None
    B=bands(y,((60,250),(250,1000),(1000,4000),(4000,10000),(10000,20000)));t=sum(10**(q/10) for q in B);e=20*np.log10(env(y));st=12*np.log2(v/np.median(v))
    fl=20*np.log10(np.percentile(env(x),4)+1e-9)-20*np.log10(env(x).max());return dict(sec=round(b-a,2),pre=round(a,2),f0=int(np.median(v)),top=int(np.percentile(v,92)),rng=round(float(np.percentile(st,92)-np.percentile(st,8)),1),rough=round(float(1-np.median(c[c>0])),2),low=round(B[0]-10*np.log10(t),1),pres=round(B[2]-B[1],1),hiss=round(B[3]-B[2],1),air=round(B[4]-B[2],1),floor=int(fl),clip=int((np.abs(x)>.985).sum()),hold=round(float((e>e.max()-8).mean()),2))
def resh(x,r):   # 몸집: 느리고 낮게(r<1) 다시 뽑아 가슴통을 키움
    return np.interp(np.arange(int(len(x)/r))*r,np.arange(len(x)),x)
def chest(x,k=1.,big=0.):
    """가슴 울림: 110~280Hz 몸통과 낮은 목청을 나란히 더하고, 살짝 눌러 목이 찢기는 결을 살림"""
    l=flt(x,bp(95,290,1.2));m=flt(x,bp(290,1300,1.1));y=x+l*1.1*k+np.tanh(m/np.abs(m).max()*3)*np.abs(m).max()*.22*k
    for f,d,g in((138,.05,.5),(212,.04,.35)):t=np.arange(N_(.16))/R;h=np.exp(-t/d)*np.sin(orc.TAU*f*t);h/=np.sqrt((h**2).sum())*12;y=y+np.convolve(flt(x,bp(80,420)),h)[:len(x)]*g*k
    if big:
        z=resh(x,.8);p=int(np.argmax(env(x)))-int(np.argmax(env(z)));z=np.concatenate([np.zeros(max(0,p*N_(.01))),z[max(0,-p*N_(.01)):]])[:len(x)];z=np.pad(z,(0,len(x)-len(z)));y=y+flt(z,lp(1500,1))*big
    return y
def growl(x,k):   # 목이 찢기는 결: 고르지 않은 느린 떨림을 목청 띠에만
    g=np.random.default_rng(3);n=flt(g.normal(size=len(x)),bp(28,85,1.5));n/=np.abs(n).max();return x+flt(x,bp(160,2600,1))*n*k*1.6
def clean(x,a,b,br=.10,fo=.07):
    i=max(0,N_(a-br));y=x[i:min(len(x),N_(b+.05))].copy();y=flt(y,hp(62,2));n=N_(.02);y[:n]*=np.linspace(0,1,n);m=min(len(y)//3,N_(fo));y[-m:]*=np.linspace(1,0,m)**1.5
    s=flt(y,hp(6500,1));y=y-s*.45;return y   # 쉿소리를 눌러 쇳소리가 나지 않게
def comp(x,t=-16,r=2.5):
    e=np.maximum(20*np.log10(np.abs(x)/np.abs(x).max()+1e-6),-80);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    e=uniform_filter1d(maximum_filter1d(e,N_(.012)),N_(.02));g=np.where(e>t,-(e-t)*(1-1/r),0);return x*10**(g/20)
def lev(x,db):x=x*10**((db-(.35*hsd.loud(x)+.65*(hsd.loud(ph(x))+4)))/20);p=np.abs(x).max();return np.tanh(x/p*1.15)/np.tanh(1.15)*min(p,.95)
def space(x,k,seed=7):
    """함성이 놓이는 자리. 앞 150ms 는 비워 말이 또렷하고, 꼬리는 어둡게. v 골짜기: 먼 산줄기 셋이 되돌려 줌, y 돌담 두른 마당"""
    g=np.random.default_rng(seed);d=2.6 if k=='v' else 1.9;n=N_(d);t=np.arange(n)/R;o=np.zeros((n,2));RT=(2.3,1.9,1.0) if k=='v' else (1.7,1.5,.9);st=.17 if k=='v' else .11
    for ch in range(2):
        w=g.normal(size=n)
        for (a,b),T,q in zip(((110,420),(420,1600),(1600,4200)),RT,(1.1,1,.5)):o[:,ch]+=flt(w,bp(a,b,1.3))*np.exp(-6.9*t/T)*np.clip((t-st)/.06,0,1)*q*(.016 if k=='v' else .024)
        for tt,a in (((.19,.16),(.24,.12),(.31,.10)) if k=='v' else ((.036,.07),(.052,.06),(.155,.26),(.178,.22),(.205,.2),(.247,.16),(.296,.13))):o[N_(tt*g.uniform(.96,1.04)),ch]+=a
    o=flt(o,lp(3000 if k=='v' else 4200,1));y=np.stack([np.convolve(x,o[:,c]) if len(x)<2000 else np.fft.irfft(np.fft.rfft(x,len(x)+n)*np.fft.rfft(o[:,c],len(x)+n)) for c in(0,1)],1)
    if k=='v':
        L=len(x)+N_(3.1);z=np.zeros((L,2));z[:min(L,len(y))]=y[:L]
        for tt,a,lo,pn in((.52,.20,1900,-.6),(.93,.13,1300,.65),(1.48,.07,900,-.3)):
            e=flt(x,lp(lo,2));r=np.random.default_rng(int(tt*99));s=np.zeros(N_(.12));s[0]=1
            for _ in range(26):s[r.integers(1,len(s))]+=r.uniform(-.5,.5)
            e=np.fft.irfft(np.fft.rfft(e,len(e)+len(s))*np.fft.rfft(s,len(e)+len(s)));i=N_(tt);e=e[:L-i];z[i:i+len(e),0]+=e*a*(1-pn)*.7;z[i:i+len(e),1]+=e*a*(1+pn)*.7
        y=z
    m=N_(.9);y=y.copy();y[-m:]*=(np.linspace(1,0,m)**1.5)[:,None];return flt(y,hp(85,1))
LV=dict(h=-13,l=-19,s=-17,s2=-16.5,sf=-15.5,sl=-15.5,si=-16,u=-16,d=-14)
if __name__=='__main__':
    if sys.argv[1]=='rank':
        for q in sys.argv[3:]:
            for f in sorted(glob.glob(f'{sys.argv[2]}/{q}*.wav')):
                d=meas(f);print(os.path.basename(f)[:-4],d and ' '.join(f'{k}={v}' for k,v in d.items()),flush=True)
        sys.exit()
    V,O=sys.argv[1:3]
    for n,L in json.load(open(sys.argv[3],encoding='utf-8')).items():
        kd=n.split('_')[-1];ro=n.startswith('o_bar_r');crowd=n.startswith('o_men')
        for i,(f,o) in enumerate(L):
            x=load(f'{V}/{f}.wav') if not crowd else None
            if crowd:   # 군사들의 대답: 여러 사람을 높이와 때를 달리해 겹침
                g=np.random.default_rng(5+i);z=np.zeros(N_(2.6))
                for s in f:
                    w=load(f'{V}/{s}.wav');a,b=act(w);w=clean(w,a,b,.03)
                    for _ in range(2):y=resh(w,g.uniform(.62,.86));y=y/np.abs(y).max();put(z,flt(y,lp(g.uniform(1800,3200),1)),g.uniform(0,.13),g.uniform(.5,1))
                a,b=act(z,-40);y=lev(comp(chest(z[:N_(b)],.6)),-15)
            else:
                a,b=act(x,o.get('db',-34));a=o.get('a',a);cut=o.get('b',99);b=min(b,a+cut);y=clean(x,a,b,o.get('br',.10 if not ro else .05),.3 if b-a>=cut-.01 else .07);y=resh(y,o.get('r',1.));y=growl(y,o.get('growl',.5 if ro else .25 if n=='o_bar_h' else 0));y=comp(chest(y,o.get('chest',1. if ro or '_bar_' in n else .55 if kd in('h','d','l','u') else .4),o.get('big',.5 if ro else 0)),-16,2.5 if not ro else 3);y=lev(y,o.get('db_',-9.5 if ro else LV.get(kd,-16)))
            np.save(f'{O}/{n}_{i}.npy',y.astype('f4'))
            if ro:
                for k in('v','y'):
                    if k=='y' and n!='o_bar_r3':continue
                    z=space(y,k);z=z*10**((-17-hsd.loud(z.mean(1)))/20);np.save(f'{O}/{n}{k}_{i}.npy',z.astype('f4'))
            print(n,i,f,f'{len(y)/R:.2f}s loud {hsd.loud(y):.1f} phone {hsd.loud(ph(y)):.1f} peak {np.abs(y).max():.2f}',flush=True)