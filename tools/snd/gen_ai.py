import os,sys,time,json
R=os.environ.get('ACE_DIR','acestep') # ACE-Step 1.5 를 받아 둔 폴더(src, ckpt, songs_ai.py)
os.environ.update(ACESTEP_CHECKPOINTS_DIR=R+'/ckpt',HF_HOME=R+'/hf',HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1',TOKENIZERS_PARALLELISM='false')
sys.path.insert(0,R);sys.path.insert(0,R+'/src');os.chdir(R+'/src')
from loguru import logger;logger.remove();logger.add(sys.stderr,level='WARNING')
from songs_ai import S,B,K
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams,GenerationConfig,generate_music
import shutil,torch
model,steps,seeds,names=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')],sys.argv[4:] or list(S)
d=AceStepHandler();print(d.initialize_service(project_root=R,config_path=model,device='cuda',offload_to_cpu=True)[1],flush=True)
l=LLMHandler();print(l.initialize(checkpoint_dir=R+'/ckpt',lm_model_path='acestep-5Hz-lm-1.7B',backend='pt',device='cuda',offload_to_cpu=True),flush=True)
os.makedirs(R+'/out',exist_ok=True)
for sd in seeds:
  for n in names:
    f=f'{R}/out/{n}_{sd}.flac'
    if os.path.exists(f):continue
    bpm,key,ts,du,c=S[n];t=time.time()
    p=GenerationParams(caption=B+c+K,lyrics='[Instrumental]',instrumental=True,bpm=bpm,keyscale='' if 'phry' in key else key,timesignature=ts,duration=du,inference_steps=steps,guidance_scale=7.0,seed=sd,shift=3.0,use_cot_caption=False,use_cot_language=False,use_cot_metas=False)
    r=generate_music(d,l,p,GenerationConfig(batch_size=1,use_random_seed=False,seeds=[sd],audio_format='flac'),save_dir=R+'/tmp')
    if r.success:shutil.move(r.audios[0]['path'],f);print(n,sd,round(time.time()-t,1),'s',torch.cuda.max_memory_allocated()//2**20,'MB',flush=True)
    else:print('실패',n,sd,r.error,flush=True)
