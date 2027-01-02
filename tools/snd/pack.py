"""fx2.py 가 만든 조각(.npy)을 게임에 넣을 mp3 로 묶고 g_sfn.js 의 표(SFT)를 채움.
   python pack.py 조각폴더 저장소   → snd/x_core.mp3(늘 쓰는 것), snd/x_이름.mp3(쓸 때 받는 것), snd/x_room.mp3(울림), snd/x_v_이름.mp3(옛 모음에서 떼어 낸 목소리)"""
import sys,os,glob,io,json,re
import numpy as np, soundfile as sf
W,P=sys.argv[1:3];S=P+'/snd/';R=44100;T=dict(core={},f={},room={},v={});tot=0;N_=lambda s:int(s*R)
CORE='swing swingh blade axe blunt flesh bone armor crit kill killbone killbig multi hurt block efire eice eltn epois emag firecast icecast ltncast poiscast magcast gold sell1 sell sell3 buy repair pick leather mail wood trink gem stone rune vial potion paper snap equip drop ui no jar rare heart bow pierce'.split()
def trim(x,k=10**(-54/20)):   # 안 들리는 꼬리를 잘라 기억 자리를 아낌
    e=np.abs(x if x.ndim==1 else x.max(1));m=e.max();i=np.nonzero(e>m*k)[0][-1]+1;n=min(len(x),i+N_(.03));x=x[:n].copy();q=min(n,N_(.04));w=np.linspace(1,0,q);x[-q:]*=w if x.ndim==1 else w[:,None];return x
def sheet(name,L,q):
    """맨 앞 똑딱(.06초)으로 압축이 만든 빈틈을 맞춤. 조각은 .2초부터"""
    global tot
    st=L[0].ndim==2;z=[np.zeros((N_(.2),2) if st else N_(.2))];z[0][N_(.06):N_(.06)+3]=.95;at=.2;o=[]
    for x in L:g=N_(.05);z+=[x,np.zeros((g,2) if st else g)];o.append([round(at,5),round(len(x)/R,4)]);at+=(len(x)+g)/R
    b=io.BytesIO();sf.write(b,np.concatenate(z),R,format='MP3',subtype='MPEG_LAYER_III',compression_level=q,bitrate_mode='VARIABLE');open(S+name+'.mp3','wb').write(b.getvalue());tot+=len(b.getvalue());return o
D={}
for f in glob.glob(W+'/*_[0-9].npy'):n,i=re.match(r'(.*)_(\d)$',os.path.basename(f)[:-4]).groups();D.setdefault(n,{})[int(i)]=trim(np.load(f).astype('f8'))
for f in glob.glob(S+'x_*.mp3'):os.remove(f)
o=sheet('x_core',[D[n][i] for n in CORE for i in sorted(D[n])],.45);k=0
for n in CORE:T['core'][n]=o[k:k+len(D[n])];k+=len(D[n])
for n in sorted(D):
    if n not in CORE:T['f'][n]=sheet('x_'+n,[D[n][i] for i in sorted(D[n])],.45);T['f'][n].append(D[n][0].ndim)
L=[np.load(f'{W}/room_{k}.npy').astype('f8') for k in('field','cave','town')];g=.9/max(np.abs(x).max() for x in L);o=sheet('x_room',[x*g for x in L],.4);T['room']=dict(zip(('field','cave','town'),o));T['rg']=round(1/g,4)
# 목소리는 옛 모음 그대로(바꾸지 않음). 이름마다 떼어서 쓸 때만 받게 함
x,r=sf.read(S+'sfx.mp3');x=x if x.ndim==1 else x.mean(1);J=json.load(open(S+'sfx.json'));m=int(np.argmax(np.abs(x[:int(r*.17)])))/r
for n in J:
    if re.match(r'(g_|d_(?!boss)|cry|laugh|grunt|hdie)',n):
        c=[np.interp(np.arange(N_(d))/R,np.arange(len(x))/r-m-a,x) for a,d in J[n]];T['v'][n]=sheet('x_v_'+n,c,.5)
f=P+'/g_sfn.js';s=open(f,encoding='utf-8').read();s=re.sub(r'/\*SFT\*/.*?/\*X\*/',lambda _:'/*SFT*/'+json.dumps(T,separators=(',',':'))+'/*X*/',s,1,re.S);open(f,'w',encoding='utf-8',newline='\n').write(s)
mb=lambda n:sum(len(x)*x.ndim for x in D[n].values())/R*32000*4/1048576
print('files',len(glob.glob(S+'x_*.mp3')),'KB',tot//1024,'core KB',os.path.getsize(S+'x_core.mp3')//1024,'core MB@32k',round(sum(map(mb,CORE)),1));print({n:round(mb(n),2) for n in D if n not in CORE})