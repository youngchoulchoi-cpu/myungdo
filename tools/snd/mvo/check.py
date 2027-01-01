# -*- coding: utf-8 -*-
# python check.py <재료 곳> <종류,종류|all> : 다듬은 뒤의 말소리가 제 글로 들리는지, 소리 모델에게 되물음.
# 글자를 받아쓰는 것이 아니라, 같은 소리에 여러 글을 대어 보고 어느 글이 가장 잘 맞는지를 잼(모델의 잡음 지우기 오차). 제 글이 1등이면 맞음
import sys,os,re,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import *
import random
sys.path.insert(0,r'D:\gwimun_voice\gpu')
import torch,numpy as np,av,soxr
torch.set_num_threads(10)
from voxcpm import VoxCPM
ROOT=os.path.abspath(__file__)
for _ in range(4):ROOT=os.path.dirname(ROOT)
RAW=sys.argv[1];X=json.loads(re.search(r'/\*MVX\*/(\{.*?\})/\*X\*/',open(ROOT+'/g_mvo.js',encoding='utf-8').read(),re.S)[1]);K=[k for k in X if X[k].get('L')] if sys.argv[2]=='all' else sys.argv[2].split(',')
free=torch.cuda.mem_get_info()[0]/2**30 if torch.cuda.is_available() else 0;DEV='cuda' if free>6.2 else 'cpu'
m=VoxCPM(voxcpm_model_path=r'D:\gwimun_voice\model',zipenhancer_model_path=None,enable_denoiser=False,optimize=False,device=DEV).tts_model;SR=m._encode_sample_rate;print('ready',DEV,SR,flush=True)
def dec(p,sr):
    c=av.open(p);r=av.AudioResampler(format='fltp',layout='mono',rate=sr);return np.concatenate([g.to_ndarray()[0] for f in c.decode(audio=0) for g in r.resample(f)])
def feat(x):
    P=m.patch_size*m.chunk_size;x=np.pad(x,(0,-len(x)%P));f=m.audio_vae.encode(torch.tensor(x[None],dtype=torch.float32).to(m.device),SR).cpu();return f.view(m.audio_vae.latent_dim,-1,m.patch_size).permute(1,2,0)
@torch.inference_mode()
def loss(A,text,n=5):
    t=torch.cat([torch.LongTensor(m.text_tokenizer(text)),torch.tensor([m.audio_start_token])]);a=len(t);b=A.shape[0];T_=torch.cat([t,torch.zeros(b,dtype=torch.long)])[None];F=torch.cat([torch.zeros(a,*A.shape[1:]),A])[None];am=torch.cat([torch.zeros(a),torch.ones(b)])[None];s=0
    for i in range(n):torch.manual_seed(77+i);s+=float(m.forward(T_,1-am,F,am,am,None,torch.zeros(1,a+b,dtype=torch.long))['loss/diff'])
    return s/n
R=random.Random(3);ok=n=0;OUT={}
POOL=[t for k in X if X[k].get('L') for l in X[k]['T'].values() for t in l]
ln=lambda t:len(re.sub(r'[^가-힣]','',t))
for k in K:
    x=dec(f'{ROOT}/snd/mv_{k}.mp3',SR);t0=time.time();mk=np.argmax(abs(x[:int(.24*SR)]))/SR;r=[]
    for w,l in X[k]['L'].items():
        for i,g in enumerate(l):
            if not g:continue
            tx=X[k]['T'][w][i];A=feat(x[int((mk+g[0])*SR):int((mk+g[0]+g[1]+.05)*SR)]);C=sorted((q for q in POOL if q!=tx),key=lambda q:abs(ln(q)-ln(tx))+R.random()*3)[:5];s=[loss(A,q) for q in [tx]+C];q=sorted(s).index(s[0])+1;r.append((w+str(i),q,round(min(s[1:])-s[0],4),tx));n+=1;ok+=q==1
    OUT[k]=r;print(k,f'{sum(q[1]==1 for q in r)}/{len(r)}',round(time.time()-t0),'s','놓침:',[(a,q,d,t) for a,q,d,t in r if q>1],flush=True);json.dump(OUT,open(RAW+'/_chk.json','w',encoding='utf-8'),ensure_ascii=False)
print('모두',ok,'/',n)
