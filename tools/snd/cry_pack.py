"""cry_pack.py 조각폴더 저장소 : o_이름_번호.npy → 저장소/snd/x_o_이름.mp3, 그리고 g_sfn.js 의 표(SFT.f)에서 같은 이름만 바꿈. 다른 소리는 손대지 않음(pack.py 는 모두 다시 묶음)"""
import sys,os,glob,json,re
import numpy as np,soundfile as sf
R=44100;I,P=sys.argv[1:3];D={};N_=lambda s:int(s*R)
for f in glob.glob(I+'/o_*_[0-9].npy'):n,i=re.match(r'(.*)_(\d)$',os.path.basename(f)[:-4]).groups();D.setdefault(n,{})[int(i)]=np.load(f).astype('f8')
f=P+'/g_sfn.js';s=open(f,encoding='utf-8',newline='').read();m=re.search(r'/\*SFT\*/(.*?)/\*X\*/',s,re.S);T=json.loads(m[1])
for n in sorted(D):   # pack.py 의 sheet 와 같은 틀: 맨 앞 똑딱 .06초, 조각은 .2초부터, 사이 .05초
    z=[np.zeros(N_(.2))];z[0][N_(.06):N_(.06)+3]=.95;at=.2;o=[]
    for i in sorted(D[n]):x=D[n][i];z+=[x,np.zeros(N_(.05))];o.append([round(at,5),round(len(x)/R,4)]);at+=(len(x)+N_(.05))/R
    sf.write(f'{P}/snd/x_{n}.mp3',np.concatenate(z),R,format='MP3',subtype='MPEG_LAYER_III',compression_level=.45,bitrate_mode='VARIABLE');T['f'][n]=o+[1];print(n,o)
T['f']=dict(sorted(T['f'].items()));s=s[:m.start(1)]+json.dumps(T,separators=(',',':'))+s[m.end(1):];open(f,'w',encoding='utf-8',newline='').write(s)