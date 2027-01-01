# 목 재료 뽑기: python render.py <나오는 곳> <종류,종류|bank|rest> <씨앗수> [auto|cuda|mix|cpu]
# 다른 일꾼의 목소리 만들기(gen.py)가 돌고 있으면 끝날 때까지 기다림. 한 번에 하나만.
import sys,os,time,re,subprocess,threading
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
VP=r'D:\gwimun_voice\py\Lib\site-packages'
if VP not in sys.path:sys.path.append(VP)
from lines import *
O,WHO,NS=sys.argv[1],sys.argv[2],int(sys.argv[3]);DEV=sys.argv[4] if len(sys.argv)>4 else 'auto';os.makedirs(O,exist_ok=True)
EMO={'g':'suddenly noticing an intruder','t':'in the middle of a fight, out of breath','w':'gloating, closing in on weakened prey','d':'dying, voice failing, last breath','m':'enraged, erupting'}
def jobs():
    R=parse();J=[];P=WHO.split(',')
    if WHO=='rest':P=[k for k in R if R[k]['speak']]+['bank']
    for s in range(NS):
        for k in P:
            if k=='bank' or k.startswith('bank:'):
                for n,t,st,c in BANK:
                    if k!='bank' and n not in k[5:].split('+'):continue
                    if s<max(1,NS):
                        for q in range((c+1)//2 if NS>1 else c):J.append((f'bank.{n}.{s*3+q}',t,st,7000+s*3+q,None))
                continue
            r=R[k]
            if not r['speak']:continue
            ref=f'{O}/{k}.g0.0.wav' if k in BOSS else None
            for w,L in r['L'].items():
                for i,t in enumerate(L):J.append((f'{k}.{w}{i}.{s}',t,r['desc']+', '+EMO[w],1000+s*17+i+ord(w),ref if (w,i)!=('g',0) else None))
            c={}
            for w,t,st in VOC[r['cls']]:
                i=c.get(w,0);c[w]=i+1;J.append((f'{k}._{w}{i}.{s}',t,r['desc']+', '+st,5000+s*17+i+ord(w),None))
    return [j for j in J if not os.path.exists(f'{O}/{j[0]}.wav')]
busy=[True]
def watch():
    me=str(os.getpid())
    while 1:
        try:
            o=subprocess.run(['powershell','-NoProfile','-Command',"(Get-CimInstance Win32_Process -Filter \"Name='python.exe'\" | Where-Object {$_.CommandLine -match 'gwimun_voice.*gen\\w*\\.py|trial\\.py'} | Select-Object -Expand ProcessId) -join ' '"],capture_output=True,text=True,timeout=60).stdout.split();busy[0]=any(x!=me for x in o)
        except Exception as e:pass
        time.sleep(15)
J=jobs();print('todo',len(J),flush=True)
if not J:sys.exit()
threading.Thread(target=watch,daemon=True).start();time.sleep(6);n=0
while busy[0]:
    if n%20==0:print('waiting for the other voice job',time.strftime('%H:%M:%S'),flush=True)
    n+=1;time.sleep(5)
# 그림판 기억이 넉넉하면 통째로, 모자라면 소리를 빚는 부분만 그림판에(나머지는 CPU)
sys.path.insert(0,r'D:\gwimun_voice\gpu')
import torch,numpy as np,soundfile as sf
torch.set_num_threads(8)
from voxcpm import VoxCPM
free=torch.cuda.mem_get_info()[0]/2**30 if torch.cuda.is_available() else 0
if DEV=='auto':DEV='cuda' if free>6.2 else 'mix' if free>2.0 else 'cpu'
print('mode',DEV,'free GB',round(free,1),flush=True)
m=VoxCPM(voxcpm_model_path=r'D:\gwimun_voice\model',zipenhancer_model_path=None,enable_denoiser=False,optimize=False,device='cuda' if DEV=='cuda' else 'cpu')
if DEV=='mix':
    M=m.tts_model;C='cuda';H=torch.bfloat16
    def g(a):return a.to(C,H) if torch.is_tensor(a) and a.is_floating_point() else a.to(C) if torch.is_tensor(a) else a
    def wrap(mod,name):
        f=getattr(mod,name)
        def w(*a,**k):
            o=f(*[g(x) for x in a],**{q:g(x) for q,x in k.items()})
            return (o[0].to('cpu',torch.float32),)+tuple(o[1:]) if isinstance(o,tuple) else o.to('cpu',torch.float32)
        object.__setattr__(mod,name,w)
    for x in(M.feat_decoder,M.feat_encoder,M.residual_lm):x.to(C,H)
    M.residual_lm.setup_cache(1,1536,C,H);M.base_lm.setup_cache(1,1536,'cpu',torch.float32)
    wrap(M.feat_decoder,'forward');wrap(M.feat_encoder,'forward');wrap(M.residual_lm,'forward');wrap(M.residual_lm,'forward_step')
sr=getattr(m.tts_model,'sample_rate',48000);print('ready',sr,len(J),flush=True);T0=time.time();A=0
for i,(id,tx,st,seed,ref) in enumerate(J):
    while busy[0]:time.sleep(3)
    if ref and not os.path.exists(ref):ref=None
    k=len(re.sub(r'[^가-힣]','',tx));nv='._' in id or id.startswith('bank');torch.manual_seed(seed);t=time.time()
    try:
        with torch.inference_mode():a=m.generate(text=f'({st}){tx}',reference_wav_path=ref,cfg_value=2.0,inference_timesteps=10,max_len=int((28 if nv else 25)+k*(3.5 if nv else 5)),retry_badcase=False)
        a=np.asarray(a,'f4');sf.write(f'{O}/{id}.wav',a,sr);A+=len(a)/sr
        if i%10==0:print(i,id,round(len(a)/sr,2),'s in',round(time.time()-t,1),'| rtf',round((time.time()-T0)/max(A,.1),2),flush=True)
    except Exception as e:print(id,'ERR',repr(e)[:300],flush=True)
print('done',round(A),'s audio',round(time.time()-T0),'s',flush=True)