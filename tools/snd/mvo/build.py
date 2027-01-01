# -*- coding: utf-8 -*-
# python build.py <재료 곳> <종류,종류|all|ready> [--sample 견본 곳]   재료 → snd/mv_<종류>.mp3 와 g_mvo.js 안의 표(MVX)
import sys,os,re,json,glob,math,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import *
from kinds import *
import av
_d=os.path.dirname;ROOT=_d(_d(_d(_d(os.path.abspath(__file__)))));RAW=sys.argv[1];WHO=sys.argv[2];SMP=sys.argv[sys.argv.index('--sample')+1] if '--sample' in sys.argv else None
R_=parse();KO=dict(re.findall(r"^(\w+):\{n:'([^']+)'",open(ROOT+'/d_world.js',encoding='utf-8').read(),re.M))
CACHE=os.path.join(RAW,'_sc.json');SC=json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def f0med(x):
    # 높이: 자기상관. 가운데값과 흔들림(반음)
    y=soxr.resample(x,SR,12000);W=600;o=[];e=[]
    for i in range(0,len(y)-W*2,180):
        a=y[i:i+W];b=y[i:i+W*2];E=(a*a).sum();e.append(E)
        if E<1e-4:o.append(0);continue
        c=np.correlate(b,a,'valid')[:300];cs=np.concatenate([[0],np.cumsum(b*b)]);c=c/np.sqrt(E*(cs[W:W+len(c)]-cs[:len(c)])+1e-9);j=20+int(np.argmax(c[20:]));o.append(12000/j if c[j]>.55 else 0)
    if not o:return 0,0,0
    o=np.array(o);e=np.array(e);v=o[(o>0)&(e>e.max()*.01)]
    return (float(np.median(v)),float((12*np.log2(v/np.median(v))).std()),len(v)/max(1,int((e>e.max()*.01).sum()))) if len(v)>4 else (0,0,0)
def info(f):
    k=os.path.basename(f)+str(int(os.path.getmtime(f)))
    if k in SC:return SC[k]
    x0,sr=sf.read(f);x=load(f);t=trim(x,.03,None);e=rmsw(t,.03);a=e>e.max()*.04;l=20*np.log10(e[a]);m,s,v=f0med(t)
    SC[k]=dict(d=len(t)/SR,act=float(a.sum()/SR),med=m,st=s,vo=v,ld=float(l.std()),clip=int((abs(x0)>.999).sum()),pk=float(abs(x0).max()),cut=float(20*np.log10(rmsw(x[-int(.04*SR):],.02).mean()/e.max()+1e-9)));return SC[k]
def score(f,text,nv,cls):
    q=info(f);n=len(re.sub(r'[^가-힣]','',text));s=0;a=q['act']
    if nv:s-=6*max(0,.22-a)+1.2*max(0,a-2.6)
    else:
        lo,hi=.085*n,.34*n+.5;s-=14*max(0,lo-a)/max(.2,lo)+6*max(0,a-hi)/hi
    if q['cut']>-22:s-=1.5+(q['cut']+22)*.06
    if q['clip']>20:s-=1.5
    if q['pk']<.05:s-=4
    fem=cls in('G','F','Q','J','W');m=q['med']
    if not nv and m:
        if fem and m<135:s-=2.5
        if not fem and cls not in('K','P') and m>230:s-=2.5
    s+=.28*min(q['st'],5)+.12*min(q['ld'],8);return s
def takes(k,tag,text,nv):
    F=glob.glob(f'{RAW}/{k}.{tag}.*.wav');return sorted(F,key=lambda f:-score(f,text,nv,R_[k]['cls']))
def B(name,i):
    F=sorted(glob.glob(f'{RAW}/bank.{name}.*.wav'))
    if not F:return beast(Rg(name+str(i)),.9,90,(400,900,2200),.9,.6)
    F=sorted(F,key=lambda f:-(score(f,'가가가',1,None)));return load(F[i%min(len(F),4)])
GAIN=dict(g=-16.5,i=-19,a=-16.5,h=-17,d=-16,b=-20,L=-16)
def voc(k,f,c,R):
    x=trim(load(f),.03,.3);x=cut(x,3.2 if k in BOSS else 2.1);return chain(x,R,**c)
BE_J=lambda w,j,R:jangsan_x(w,j,R,B)
def make(k):
    r=R_[k];cls=r['cls'];boss=k in BOSS;out={w:[] for w in'giahdb'};L={}
    if r['speak']:
        c=CH[k];cs=soft(c);by={}
        for w,t,_ in VOC[cls]:by.setdefault(w,[]).append(t)
        want=dict(g=3 if boss else 2,i=3 if boss else 2,a=4 if boss else 3,h=3 if boss else 2,d=2)
        for w,ts in by.items():
            P=[takes(k,f'_{w}{i}',t,1) for i,t in enumerate(ts)];Q=[p[j] for j in range(3) for p in P if len(p)>j][:want[w]]
            for j,f in enumerate(Q):
                R=Rg(f'{k}{w}{j}');x=nrm(voc(k,f,c,R))
                if w=='d' and k in DD:x=mix((x,1,0),(nrm(DD[k](R)),.55,max(.15,len(trim(x,.06,None))/SR*.62)))
                out[w].append(x)
        if k=='jangsan':
            for w,n in(('a',3),('h',2),('d',2),('i',1)):out[w]+=[BE_J(w,j,Rg(f'{k}{w}{j}')) for j in range(n)]
        if k=='cowk':
            for j in range(2):
                R=Rg(f'cow{j}');out['g'].append(mix((beast(R,1.3,[(0,105),(.3,150),(1,95)],([(0,300),(.3,620),(1,360)],980,2300),.45,.3),1,0),(bk(B,R,'moo',j,sp=.72,fm=.8,gr=.2,gf=30),.7,0)))
            out['g']=out['g'][-3:]
        if k=='minot':
            R=Rg('mino');out['g'].append(mix((beast(R,1.4,[(0,80),(.3,130),(1,70)],([(0,280),(.3,560),(1,320)],900,2200),.7,.5),1,0),(bk(B,R,'moo',1,sp=.66,fm=.78,gr=.35,gf=27),.7,0)))
        if k in('gangc','imugi'):
            for j,(w,n) in enumerate((('g','roar'),('a','roar'),('i','hiss'),('a','snarl'),('d','roar'))):
                R=Rg(f'{k}x{j}');out[w].append(mix((bk(B,R,n,j,sp=.62 if n!='hiss' else .7,fm=.74,gr=.4,gf=24,su=.4,dr=1.7,rv=(.25,1.5)),1,0),(beast(R,1.5,[(0,70),(.3,105),(1,48)],([(0,240),(.3,480),(1,260)],760,2000),.9,.9),.6,0)))
        if k=='smith' and out['a']:
            R=Rg('anv');out['a'].append(mix((nrm(out['a'][0]),1,0),(ping(R,870,.25,1,(1,2.76,5.4,8.9)),.45,.12)))
        for w,ts in r['L'].items():
            L[w]=[]
            for i,t in enumerate(ts):
                F=takes(k,f'{w}{i}',t,0)
                if not F:
                    L[w].append(None);continue
                R=Rg(f'{k}L{w}{i}');y=chain(trim(load(F[0]),.02,.42 if boss else .34),R,**cs)
                if k=='jangsan' and w in'wd':y=mix((nrm(y),1,0),(nrm(BE_J('i',i,R)),.4,max(0,len(y)/SR-1.1)))
                L[w].append(fin(y,GAIN['L']))
    else:
        for w,m in dict(g=2,i=2,a=3,h=2,d=2).items():
            for j in range(m):out[w].append(BE[k](w,j,Rg(f'{k}{w}{j}'),B))
    f=BD.get(k)
    if f:out['b']=[f(Rg(f'{k}b{j}')) for j in range(3)]
    for w in out:out[w]=[fin(x,GAIN[w]) for x in out[w]]
    return out,L
def mp3(x,p,br=40000,sr=SR):
    w=av.open(p,'w');A=w.add_stream('libmp3lame',rate=sr);A.codec_context.bit_rate=br;A.codec_context.layout='mono'
    for k in range(0,len(x),576):
        f=av.AudioFrame.from_ndarray(np.ascontiguousarray(x[k:k+576][None].astype('f4')),format='fltp',layout='mono');f.rate=sr;f.pts=k
        for q in A.encode(f):w.mux(q)
    for q in A.encode(None):w.mux(q)
    w.close()
def dec(p):
    c=av.open(p);r=av.AudioResampler(format='fltp',layout='mono',rate=SR);o=[]
    for f in c.decode(audio=0):o+=[g.to_ndarray()[0] for g in r.resample(f)]
    return np.concatenate(o)
def meas(x):
    S=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);c=np.cumsum(S)/S.sum();return dict(d=round(len(x)/SR,2),ld=round(float(loud(x)),1),pk=round(float(abs(x).max()),2),cen=int((S*f).sum()/S.sum()),f50=int(f[np.searchsorted(c,.5)]))
def pack(k,out,L):
    st=[.35];M=np.zeros(int(.35*SR));t=int(.1*SR);M[t:t+14]=np.hanning(14)*.9;S=[M];J={};gap=np.zeros(int(.07*SR));rep=[]
    def put(x):
        S.append(x);S.append(gap);q=[round(st[0]-.1,3),round(len(x)/SR,3)];st[0]+=(len(x)+len(gap))/SR;return q
    for w in'giahdb':
        if out[w]:J[w]=[put(x) for x in out[w]];rep+=[(k,w,i,meas(x)) for i,x in enumerate(out[w])]
    if L:J['L']={w:[put(x) if x is not None else 0 for x in l] for w,l in L.items()};rep+=[(k,'L'+w,i,meas(x)) for w,l in L.items() for i,x in enumerate(l) if x is not None]
    x=np.concatenate(S);f=f'{ROOT}/snd/mv_{k}.mp3';mp3(x,f,40000 if k in BOSS else 32000)
    y=dec(f);i=int(np.argmax(abs(y[:int(.2*SR)])));J['n']=round(st[0],2)
    return J,rep,os.path.getsize(f),dict(tick=round(i/SR,3),clip=int((abs(y)>=.999).sum()),pk=round(float(abs(y).max()),2))
def sample(k,out,L):
    Z=np.zeros(int(.4*SR));P=[out['g'][0]]
    if L:P+=[x for x in(L['g'][0],L['t'][0],L['t'][1]) if x is not None]
    P+=[out['a'][0],out['a'][-1],out['h'][0]]
    if L and k in BOSS:P+=[x for x in(L['m'][0],L['w'][0]) if x is not None]
    if L and L['d'][0] is not None:P+=[L['d'][0]]
    P+=[out['d'][0],out['b'][0]]
    x=np.concatenate([q for p in P for q in(p,Z)]);x=soxr.resample(x,SR,44100);mp3(x*min(1,.95/abs(x).max()),f'{SMP}/{KO[k]}_목소리.mp3',128000,44100)
if __name__=='__main__':
    G=ROOT+'/g_mvo.js';src=open(G,encoding='utf-8').read() if os.path.exists(G) else None;PX=re.compile(r'(/\*MVX\*/)(\{.*?\})(/\*X\*/)',re.S);X=json.loads(PX.search(src)[2]) if src else {}
    def ready(k):
        r=R_[k]
        if not r['speak']:return len(glob.glob(RAW+'/bank.*.0.wav'))>=len(BANK)
        return all(glob.glob(f'{RAW}/{k}.{w}{i}.*.wav') for w,l in r['L'].items() for i in range(len(l))) and bool(glob.glob(f'{RAW}/{k}._d0.*.wav') or k=='jangsan')
    K=list(R_) if WHO in('all','ready') else WHO.split(',')
    if WHO=='ready':K=[k for k in K if ready(k)]
    ALL=[];tot=0
    for k in K:
        out,L=make(k);J,rep,sz,ck=pack(k,out,L);J['T']=R_[k]['L'];X[k]=J;ALL+=rep;tot+=sz;ld=[q[3]['ld'] for q in rep if q[1]!='b']
        print(f"{k:8s} {KO.get(k,'')} {J['n']:6.1f}s {sz/1024:5.0f}KB 소리 {sum(len(v) for v in out.values())} 대사 {sum(x is not None for l in L.values() for x in l)} 크기 {min(ld)}~{max(ld)} 가운데음 {int(np.median([q[3]['cen'] for q in rep]))}Hz {ck}",flush=True)
        if SMP:sample(k,out,L)
    json.dump(SC,open(CACHE,'w'));json.dump([[a,b,c,d] for a,b,c,d in ALL],open(RAW+'/_meas.json','w'))
    if src:
        o=json.dumps(X,ensure_ascii=False,separators=(',',':'));src=PX.sub(lambda m:m[1]+o+m[3],src);open(G,'w',encoding='utf-8',newline='\n').write(src)
    print('합',round(tot/2**20,2),'MB','모두',round(sum(os.path.getsize(f) for f in glob.glob(ROOT+'/snd/mv_*.mp3'))/2**20,2),'MB')
