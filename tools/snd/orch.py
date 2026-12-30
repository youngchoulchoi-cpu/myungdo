import sys,re,pickle,os
import numpy as np
SR=44100;HERE=os.path.dirname(os.path.abspath(__file__))
I,D=pickle.load(open(os.path.join(HERE,'inst.pkl'),'rb'))
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def N(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)$',s);return NM[m[1]]+{'':0,'#':1,'b':-1}[m[2]]+12*(int(m[3])+1)
# 자리: 왼쪽-오른쪽, 울림 양, 기본 크기
POS={'vn':(-.5,.42,1),'vnS':(-.45,.32,.9),'vnT':(-.4,.45,.8),'va':(-.12,.42,.72),'vaS':(-.05,.32,.85),'vc':(.38,.38,1.05),'vcS':(.36,.3,1),'vcP':(.35,.35,.9),'cb':(.5,.35,1.05),'cbS':(.5,.3,1),'hp':(-.55,.4,.8),'hn':(-.32,.55,1.22),'hnS':(-.32,.5,1),'tb':(.4,.45,1.2),'tbS':(.4,.45,1),'tp':(.18,.5,1.15),'tu':(.45,.45,.95),'fl':(-.1,.5,.92),'ob':(.08,.48,.85),'bn':(.16,.45,.7),'gl':(-.3,.6,1.1),'ti':(.12,.4,1),'dr':(0,.35,1)}
def _res(a,r,n):
    x=np.arange(n)*r if np.isscalar(r) else np.concatenate([[0],np.cumsum(r)[:-1]])
    k=x.astype(np.int64);ok=k<len(a)-3;x=x[ok];k=np.maximum(k[ok],1);f=(x-k)[:,None].astype(np.float32)
    p0,p1,p2,p3=a[k-1],a[k],a[k+1],a[k+2];o=np.zeros((n,2),np.float32)
    o[:len(k)]=p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)));return o
class Song:
    def __init__(s,bpm,beats,seed=1,sw=0):s.b=60/bpm;s.L=beats*s.b;s.n=int(round(s.L*SR));s.tail=int(7*SR);s.dry=np.zeros((s.n+s.tail,2),np.float32);s.wet=s.dry.copy();s.r=np.random.default_rng(seed);s.dyn=None;s.cnt=0
    def put(s,o,t,g,pan,rv):
        i=int(t*SR)%s.n if t<0 or t>=s.L else int(t*SR);l,r=np.cos((pan+1)*np.pi/4)*1.3,np.sin((pan+1)*np.pi/4)*1.3
        m=o.mean(1,keepdims=True);q=(o*.55+m*.45)*np.array([[l,r]],np.float32)*g;e=min(i+len(q),len(s.dry));s.dry[i:e]+=q[:e-i]*(1-rv*.45);s.wet[i:e]+=q[:e-i]*rv;s.cnt+=1;z=min(int(i/s.n*4),3);E=s.__dict__.setdefault('E',{});k=(getattr(s,'who','?'),z);E[k]=E.get(k,0)+float((q[:e-i]**2).sum())
    def note(s,k,m,b,d,v=.7,a=None,rel=None,bend=None,thick=None,g=1,hum=1,pan=None):
        if isinstance(m,str):m=N(m)
        s.who=k;q=I[k];sus=q['sus'];P=POS[k];t=b*s.b+(s.r.normal(0,.007) if hum else 0);dur=d*s.b;v=float(np.clip(v*(1+s.r.normal(0,.05)),.05,1.2))
        S=sorted(q['s'],key=lambda x:(abs(x[0]-m)//1.01,-x[1] if v>.62 else x[1]));near=[x for x in S if abs(x[0]-m)<=abs(S[0][0]-m)+.9]
        vs=sorted(set(x[1] for x in near));lay=vs[-1] if v>.62 else vs[0];C=[x for x in near if x[1]==lay];pick=C[s.r.integers(len(C))]
        if thick is None:thick=k in('vn','vnT','va','vc','hn','cb')
        L=[(pick,0,0)]
        if thick:
            alt=sorted([x for x in q['s'] if x is not pick and abs(x[0]-pick[0])>.5],key=lambda x:abs(x[0]-m)+(0 if x[1]==lay else 3))
            if alt:L.append((alt[0],.013,s.r.uniform(-.06,.06)))
        a_=a if a is not None else(.045 if sus else .001);re_=rel if rel is not None else(.22 if sus else .25)
        n=int((dur+re_)*SR) if sus else int(min(9,max(dur,.25)+re_+(3 if k in('hp','gl') else .25))*SR)
        for x,dl,dt in L:
            base=2**((m+dt-x[0])/12);src=x[3];nn=min(n,int((len(src)-4)/base) if not bend else n)
            if bend is not None:tt=np.arange(nn)/SR;base=base*2**(np.interp(tt,[p[0] for p in bend],[p[1] for p in bend])/12)
            o=_res(src,base,nn);t_=np.arange(nn)/SR
            e=np.minimum(1,t_/max(a_,1e-4));e=.5-.5*np.cos(np.pi*e)
            end=nn/SR;R=min(re_,end*.5);f=np.clip((end-t_)/R,0,1);e*=.5-.5*np.cos(np.pi*f) if sus else f
            if sus and dur>1.4:e*=.82+.18*np.sin(np.pi*np.clip(t_/dur,0,1))**.8
            lv=(.085/max(x[2],1e-4) if sus else .34/max(x[2],1e-4));lv=min(lv,40)
            s.put(o*e[:,None].astype(np.float32),t+dl,lv*v**1.25*P[2]*g*(.72 if len(L)>1 else 1),P[0] if pan is None else pan,P[1])
    def seq(s,k,txt,b0,v=.7,oct=0,g=1,leg=.12,**kw):
        """ 'D5:2 E5:1 R:1' ; ^ 앞꾸밈(아래에서 밀어 올림), ~ 끝 흔들어 내림, ! 세게 """
        b=b0
        for w in txt.replace('|',' ').split():
            n,d=w.split(':');n+='~'*d.count('~');q_=d.replace('~','').split('/');d=float(q_[0])/(float(q_[1]) if len(q_)>1 else 1);vv=v
            bd=None
            if '!' in n:vv*=1.18;n=n.replace('!','')
            if '^' in n:n=n.replace('^','');bd=[(0,-2),(.07,-1.7),(.15,0),(9,0)]
            if '~' in n:n=n.replace('~','');dd=d*s.b;bd=(bd or [(0,0)])[:-1]+[(dd*.35,0),(dd*.5,.5),(dd*.62,-.15),(dd*.74,.45),(dd*.86,-.1),(dd,0),(99,0)]
            if n!='R':s.note(k,N(n)+oct*12,b,d+leg,vv,bend=bd,g=g,**kw)
            b+=d
        return b
    def hit(s,k,b,v=.8,g=1,pan=0,rate=1,rv=.35,dur=None,rev=0):
        s.who=k[:2];a=D[k];n=int(len(a)/rate)-4
        if dur:n=min(n,int(dur*SR))
        o=_res(a,rate,n)
        if dur:o*=np.clip((n-np.arange(n))/(.4*n),0,1)[:,None]**1.5
        s.put(o/np.abs(o).max(),b*s.b+s.r.normal(0,.004),g*v**1.4*.5*{'tn':2.1,'bd':1.8,'gd':1.55,'cr':1.35,'su':1.2}.get(k[:2],1),pan,rv)
    TIM=None
    def tim(s,m,b,v=.8,g=1):
        if isinstance(m,str):m=N(m)
        if Song.TIM is None:
            Song.TIM=[]
            for k,a in D.items():
                if k.startswith('ti:') and ('_v4' in k or '_v3' in k):
                    x=a[2000:2000+32768].mean(1);S=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<17));f=np.fft.rfftfreq(1<<17,1/SR);z=(f>70)&(f<240);p=f[z][S[z].argmax()];Song.TIM.append((69+12*np.log2(p/440),4 if '_v4' in k else 3,a))
        s.who='ti';w=4 if v>.6 else 3;C=sorted(Song.TIM,key=lambda x:abs(x[0]-m)+(0 if x[1]==w else 1.5));x=C[0] if s.r.random()<.5 or abs(C[1][0]-m)>abs(C[0][0]-m)+2 else C[1];r=2**((m-x[0])/12);o=_res(x[2],r,min(int(3.5*SR),int(len(x[2])/r)-4));s.put(o/np.abs(o).max(),b*s.b+s.r.normal(0,.004),g*v**1.4*.85,.12,.4)
    def chords(s,P,b0,v=.5,parts='cb vc va vn2 vn',a=.3,rel=.5,g=1,trem=0):
        """ P: [(밑음, '구성음', 박)] 앞 화음과 가까운 음으로 이어 붙임 """
        pv={'va':59,'va2':64,'vn2':68,'vn':74};b=b0;PT=parts.split()
        for root,pcs,d in P:
            r=N(root);pc=[NM[x[0]]+{'':0,'#':1,'b':-1}[x[1:]] for x in pcs.split()];near=lambda c,ban=():min((q for o in range(2,8) for p in pc for q in [p+12*o] if q not in ban),key=lambda q:abs(q-c)+.01*abs(q-c0[pt]))
            c0={'va':59,'va2':64,'vn2':68,'vn':75};used=[]
            if 'cb' in PT:s.note('cb',r if r>=28 else r+12,b,d+.1,v,a=a,rel=rel,g=g)
            if 'vc' in PT:s.note('vc',r+12,b,d+.1,v,a=a,rel=rel,g=g);s.note('vc',r+19 if (r+7)%12 in[p%12 for p in pc] else r+24,b,d+.1,v*.8,a=a,rel=rel,g=g*.8)
            for pt in('va','va2','vn2','vn'):
                if pt in PT:
                    c=pv[pt]*.75+c0[pt]*.25;m=near(c,used);used.append(m);pv[pt]=m;kk={'va':'va','va2':'va','vn2':'vn','vn':'vn'}[pt]
                    if trem and kk=='vn':kk='vnT'
                    s.note(kk,m,b,d+.1,v,a=a,rel=rel,g=g,pan=(.02 if pt=='vn2' else None))
            b+=d
        return b
    def mix(s,rt=2.7,wet=1.0,bright=0):
        n=int(SR*rt*1.25);R=np.random.default_rng(77);IR=np.zeros((n,2),np.float32);t=np.arange(n)/SR;f=np.fft.rfftfreq(n,1/SR)
        for lo,hi,T,gn in[(40,180,1.1,.8),(180,500,1.08,1),(500,1400,1,.95),(1400,3500,.78,.72),(3500,8000,.5,.5),(8000,16000,.3,.28)]:
            for c in(0,1):
                X=np.fft.rfft(R.normal(size=n));w=np.exp(-.5*(np.clip((np.log2(np.maximum(f,1)/np.sqrt(lo*hi)))/(np.log2(hi/lo)*.5),-9,9))**4);IR[:,c]+=(np.fft.irfft(X*w,n)*10**(-3*t/(rt*T))*gn).astype(np.float32)
        IR*=(np.clip((t-.018)/.03,0,1)**.7)[:,None];IR/=np.sqrt((IR**2).sum(0)).mean()
        for ms,ga in[(11,.5),(17,.42),(23,.36),(31,.3),(41,.26),(53,.2)]:
            IR[int(ms*SR/1000),0]+=ga*.5;IR[int((ms*1.13+2)*SR/1000),1]+=ga*.5
        T=len(s.wet)+n;out=s.dry.copy()
        F=1<<int(np.ceil(np.log2(T)));full=np.zeros((T,2),np.float32);full[:len(out)]=out
        for c in(0,1):full[:,c]+=wet*np.fft.irfft(np.fft.rfft(s.wet[:,c],F)*np.fft.rfft(IR[:,c],F),F)[:T].astype(np.float32)
        o=np.zeros((s.n,2),np.float32)
        for i in range(0,T,s.n):q=full[i:i+s.n];o[:len(q)]+=q   # 꼬리를 앞머리에 겹쳐 끊김 없이 되풀이
        X=np.fft.rfft(o,axis=0);f=np.fft.rfftfreq(s.n,1/SR)+1e-3
        eq=1/(1+(32/f)**4)*(1-.24*np.exp(-.5*(np.log2(f/300)/.8)**2))*(1+(.75+bright)/(1+(2600/f)**2)+.5/(1+(7000/f)**3))/(1+(f/17500)**8);o=np.fft.irfft(X*eq[:,None],s.n,axis=0)
        return o
def finish(o,out,rms=.105,ref=1):
    """ 크기 맞추기: 앞뒤를 이어 붙인 채 부드러운 압축 뒤 봉우리만 누름 """
    n=len(o);w=int(.05*SR);z=(np.concatenate([o[-SR:],o,o[:SR]])**2).mean(1);c=np.cumsum(np.concatenate([[0],z]));e=np.sqrt((c[w:]-c[:-w])/w);hop=np.sort(e)[int(len(e)*.5):].mean()
    o=o*(rms/hop);k=int(.3*SR);z=(np.concatenate([o[-2*SR:],o,o[:2*SR]])**2).mean(1);c=np.cumsum(np.concatenate([[0],z]));e=np.sqrt((c[k:]-c[:-k])/k);e=e[2*SR-k//2:2*SR-k//2+n]
    gr=np.minimum(1,(np.maximum(e,1e-6)/.14)**-.4);o=o*gr[:,None];p=np.abs(o).max(1);A=np.where(p>.8,.8+.17*np.tanh((p-.8)/.17),p);o=o*(A/np.maximum(p,1e-9))[:,None];return o
def wav(p,o):
    import wave as W
    w=W.open(p,'wb');w.setnchannels(o.shape[1]);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes());w.close()
