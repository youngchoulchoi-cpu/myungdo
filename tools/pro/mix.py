# 프롤로그 합치기: python mix.py 장면폴더(이름_0001.jpg) 목소리폴더 원곡폴더 나갈폴더
# 목소리·배경음·효과음을 섞고(말할 때 배경음을 낮춤) 장면을 이어 pro.mp4 와 cap.json 을 만듦
import sys,subprocess,json,os,glob,numpy as np
SH,VO,MU,OUT=sys.argv[1:5];R=48000;G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def rd(p,ss=0,t=None,ch=2,sr=R):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',p,'-f','f32le','-ac',str(ch),'-ar',str(sr),'-'],capture_output=True).stdout,'f4').reshape(-1,ch).astype('f8')
# 장면: 이름, 길이(초), 앞 장면과 겹쳐 넘어가는 길이(0 이면 바로 끊음)
CUT=[('grave',10.2,0),('prince',7.6,.9),('plea',8.2,.7),('rite',8.6,.8),('seal',4.6,0),('heuk',5.2,.4),('horde',4.0,0),('mama',3.3,0),('gangc',3.2,0),('drown',3.3,.3),('village',4.6,0),('hero',7.6,.6),('bow',2.7,0),('mage',2.8,0),('fight',7.6,0),('title',6.5,.8)]
T={};t=0
for n,d,x in CUT:
    t-=x;T[n]=t;t+=d
END=t
# 대사: 때, 파일, 자를 앞·뒤, 크기(dB), 울림, 말한 이, 자막
g,p=T['grave'],T['prince']
N='nar_22';h=T['horde'];m=T['mama']
V=[(g+1.3,N,.30,2.45,0,.10,'','인조 임금 때의 일이다.'),(g+4.0,N,3.05,8.55,0,.10,'','전쟁은 끝났으나, 죽은 자가 산 자보다 많았다.'),
(p+.5,N,9.05,11.8,0,.10,'','셋째 왕자, 무명대군.'),(p+3.5,N,12.15,15.6,0,.10,'','그는 그 전쟁에서 어머니를 잃었다.'),
(T['plea']+.8,'pr1_44',0,7.2,1,.16,'무명대군','어머니… 소자가, 반드시, 반드시 모시러 가겠습니다.'),
(T['rite']+.6,N,15.95,20.9,0,.10,'','왕자는 죽은 이를 되살린다는 금서를 찾아, 다섯 방위에 묻힌 봉인을'),(T['rite']+5.7,N,21.15,23.65,0,.10,'','하나씩, 열기 시작했다.'),
(T['seal']+.5,'pr2_22',0,3.7,2,.22,'무명대군','열려라… 열리란 말이다!'),
(T['heuk']+1.1,'dem_b5',.35,3.65,4.5,.16,'문 너머의 목소리','문을 연 자가… 누구냐.'),
(h+1.2,N,24.15,26.4,4,.12,'','그날 밤, 귀문이 열렸다.'),
(m+.35,N,26.55,28.35,1.5,.10,'','역병이 골짜기를 삼키고,'),(T['gangc']+.5,N,28.75,30.45,3,.10,'','메마른 땅이 갈라졌다.'),(T['drown']+.35,N,30.95,34.1,1.5,.10,'','물에 잠긴 자들은 밤마다 걸어 나왔다.'),
(T['village']+.3,'wom_22',.25,4.6,-1,.18,'마을 여인','살려 주세요! 누가… 누가 좀!'),
(T['hero']+1.3,N,34.55,40.0,1,.10,'','모두가 달아나는 길을, 홀로 거슬러 오르는 자가 있었다.'),
(T['fight']+4.0,N,40.05,43.36,3.5,.14,'','저승의 문을 닫을 자, 그대뿐이다.')]
L=int((END+.3)*R);voc=np.zeros((L,2));CAP=[]
def rev(x,k,dk):# 방 울림
    r=np.random.default_rng(7);n=int(dk*R);e=np.exp(-np.arange(n)/R*6/dk)[:,None]*r.standard_normal((n,2));e/=np.sqrt((e**2).sum(0));F=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,F,axis=0)*np.fft.rfft(e,F,axis=0),F,axis=0);o=np.zeros((F,2));o[:len(x)]=x;return o+y*k
def lp(x,f0,hi=False):
    f=np.fft.rfftfreq(len(x),1/R);w=1/(1+(f/f0)**4);w=1-w if hi else w;return np.fft.irfft(np.fft.rfft(x,axis=0)*w[:,None],len(x),axis=0)
def demon(p,a,b):# 저승의 목소리: 음높이와 몸통 울림을 함께 낮추고(원래 음은 섞지 않음), 아래 옥타브·으르렁·찌그러짐을 더함
    def low(k):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',p,'-af',f'aresample={R},asetrate={R}*{k},aresample={R},'+(f'atempo={1/k:.4f}' if k>=.5 else f'atempo=2,atempo={.5/k:.4f}'),'-f','f32le','-ac','1','-'],capture_output=True).stdout,'f4').astype('f8')
    m,u=low(DEM[0]),low(DEM[0]*.5);n=max(len(m),len(u));m=np.pad(m,(0,n-len(m)));u=np.pad(u,(0,n-len(u)));m/=np.abs(m).max();u/=np.abs(u).max()
    r=np.random.default_rng(3);w=np.cumsum(27+5*np.interp(np.arange(n),np.arange(0,n+2400,2400),r.standard_normal(n//2400+2)))/R*2*np.pi;g=1-DEM[2]*(.5+.5*np.sin(w))# 목 떨림
    L=lambda x,f0,hi=False:lp(x[:,None],f0,hi)[:,0]
    y=m*g;y=.65*y+.35*np.tanh(y*5)*.55;y=y+DEM[1]*L(u,420)*g;y=y+DEM[3]*L(y,150)+.35*L(L(y,1500,True),4200);y=L(L(y,34,True),6500)
    return np.repeat(y[:,None]/np.abs(y).max(),2,1)
DEM=[.82,.5,.5,.8]# 낮춤, 아래 옥타브, 으르렁, 저역 보강
for at,f,a,b,db,wet,who,tx in V:
    x=rd(f'{VO}/{f}.wav',a,b-a,1);x=np.repeat(x,2,1);x=lp(x,70,True)
    if f.startswith('dem'):x=demon(f'{VO}/{f}.wav',a,b)
    n=int(.02*R);x[:n]*=np.linspace(0,1,n)[:,None];n=int(.12*R);x[-n:]*=np.linspace(1,0,n)[:,None]
    ac=np.abs(x[:,0])>np.abs(x).max()*.04;x*=10**((-17+db)/20)/np.sqrt((x[ac]**2).mean());pk=np.abs(x).max();x=np.tanh(x*1.1)/1.1 if pk>.8 else x
    dur=len(x)/R;x=rev(x,wet,2.6 if f.startswith('dem') else 1.1);i=int(at*R);e=min(L,i+len(x));voc[i:e]+=x[:e-i];CAP.append([round(at-.05,2),round(at+dur+.35,2),tx,who])
# 배경음: Goliath 하나로. 원곡의 터지는 자리(47.4초)를 「귀문이 열렸다」 장면에 맞춤
mu=rd(f'{MU}/boss.mp3',47.4-h,END+.3)[:L];mu=np.pad(mu,((0,L-len(mu)),(0,0)))
sys.path.insert(0,G+'/tools/snd');import loop;mu=loop.soft(mu)# 긁는 현 소리 누름
en=lambda x,s:np.sqrt(np.maximum(np.convolve((x**2).mean(1)[::48],np.ones(s)/s,'same'),1e-12))
v=en(voc,250);dk=np.clip(v/.03,0,1);dk=np.convolve(dk,np.ones(300)/300,'same');dk=np.interp(np.arange(L)/48,np.arange(len(dk)),dk);tt=np.arange(L)/R
base=np.interp(tt,[0,1.5,h-9,h-1,h,h+3,T['hero'],T['fight'],T['title'],END-1.8,END],[0,.62,.62,.95,1.0,.80,.66,.80,.95,.7,0]);mu*=(base*(1-.70*dk))[:,None]
# 효과음
SX=json.load(open(G+'/snd/sfx.json'));bank=rd(G+'/snd/sfx.mp3');fx=np.zeros((L,2))
def s(at,k,db=0,i=0,pan=0,wet=.12,rate=1.):
    if k not in SX:return print('없는 효과음',k)
    a,d=SX[k][i%len(SX[k])];x=bank[int(a*R):int((a+d)*R)].copy()
    if rate!=1:x=np.stack([np.interp(np.arange(0,len(x),rate),np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    x*=10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)]);x=rev(x,wet,1.6);j=int(at*R);e=min(L,j+len(x));fx[j:e]+=x[:e-j] if e>j else 0
s(2.6,'g_gho',-16,0,-.5,.5);s(6.8,'d_gho',-18,0,.6,.5)
for i in range(5):s(T['rite']+.8+i*1.35,'cmag',-9,0,-.6+i*.3,.4,.8);s(T['rite']+.85+i*1.35,'boom',-13,i,-.6+i*.3,.3,.7)
s(T['seal']+1.5,'nova',-3,0,0,.4,.8);s(T['seal']+1.5,'boom',-3,0,0,.4,.6);s(T['seal']+2.2,'ltn',-7,0,.3,.3)
s(T['heuk']+.2,'boss',-6,0,0,.6,.75);s(h-.05,'boom',0,1,0,.5,.55);s(h,'ltn',-4,1,-.3,.4)
for i,k in enumerate(['g_und','g_bst','g_gob','g_und','g_big','g_bst']):s(h+.3+i*.55,k,-9,i,(-.7,.6,-.2,.7,0,-.5)[i],.2)
s(m+.2,'curse',-10,0,0,.4);s(m+1.9,'g_wom',-9,0,.2,.4,.85);s(T['gangc']+2.3,'boom',-3,0,0,.3,.7);s(T['gangc']+.2,'g_big',-5,1,0,.4,.6);s(T['gangc']+2.3,'cfire',-8)
for i in range(3):s(T['drown']+.3+i*.9,'g_und',-10,i,-.5+i*.5,.4,.8)
for i in range(4):s(T['village']+.4+i*1.0,'g_und',-13,i,.6-i*.4,.2)
s(T['hero']+.3,'g_gho',-18,0,.5,.5);[s(T['hero']+.5+i*.55,'step',-9,i) for i in range(4)]
s(T['bow']+.9,'bow',-2,0);s(T['bow']+1.15,'hit',-6,1,.5);s(T['mage']+.25,'cast',-5);s(T['mage']+1.3,'fire',-1,0,0,.25);s(T['mage']+1.35,'boom',-4,1)
for i,q in enumerate([.5,1.5,2.5,3.5,4.9]):f=T['fight'];s(f+q+.1,'bigswing',-4,i);s(f+q+.26,'crit' if i<4 else 'killb',-3,i);s(f+q+.34,'d_und',-10,i,(-.5,.5,-.3,.4,0)[i])
s(T['fight']+5.16,'boom',-2,0,0,.3,.8);s(T['title']+.5,'boom',-3,1,0,.7,.5);s(T['title']+.5,'chime',-8,0,0,.6,.5)
fx*=(1-.55*dk)[:,None];mix=voc*1.12+mu*.95+fx*.62;mix=np.where(np.abs(mix)>.75,np.sign(mix)*(.75+.22*np.tanh((np.abs(mix)-.75)/.22)),mix);n=int(.5*R);mix[-n:]*=np.linspace(1,0,n)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
for at,f,a,b,*_ in V:i=slice(int(at*R),int((at+b-a)*R));print('%5.1f초 %-7s 목소리 %s 나머지 %s'%(at,f,db(voc[i]*1.12),db(mu[i]*.95+fx[i]*.62)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-af','loudnorm=I=-16:TP=-1.5:LRA=14','-ar',str(R),OUT+'/mix.wav'],input=mix.astype('f4').tobytes())
# 그림: 장면 길이에 맞춰 늘이거나 잘라 이음
inp=[];fl=[];B=os.environ.get('RATE','1150k')
for i,(n,d,x) in enumerate(CUT):
    if n=='title':inp+=['-loop','1','-framerate','24','-t',str(d),'-i',G+'/ui/sc_act1.webp'];fl.append(f"[{i}]scale=2560:-2,zoompan=z='1.02+.0007*on':x='iw/2-iw/zoom/2':y='ih*.42-ih/zoom/2':d={int(d*24)}:s=1280x720:fps=24,trim=duration={d},eq=brightness=-.10:saturation=.75,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v{i}]")
    else:
        c=len(glob.glob(f'{SH}/{n}_*.jpg'));k=max(1,d*24/c)*1.0005;inp+=['-framerate','24','-i',f'{SH}/{n}_%04d.jpg'];ex=',eq=contrast=1.04:saturation=.86' if n in('grave','prince','plea') else ''
        mi=f',minterpolate=fps=24:mi_mode=blend' if k>1.02 else ''
        fl.append(f"[{i}]setpts=PTS*{k:.4f}{mi},fps=24,trim=duration={d},scale=1280:720:flags=lanczos{ex},vignette=PI/5.2,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v{i}]")
cur='v0';ln=CUT[0][1]
for i,(n,d,x) in enumerate(CUT[1:],1):
    if x:fl.append(f'[{cur}][v{i}]xfade=transition=fade:duration={x}:offset={ln-x:.3f}[o{i}]')
    else:fl.append(f'[{cur}][v{i}]concat=n=2:v=1:a=0,fps=24,settb=1/24[o{i}]')
    ln+=d-x;cur=f'o{i}'
fl.append(f'[{cur}]fade=t=in:d=1.4,fade=t=out:st={END-1.0:.2f}:d=1.0[z]')
r=subprocess.run(['ffmpeg','-v','error','-y']+inp+['-i',OUT+'/mix.wav','-filter_complex',';'.join(f.replace('setpts=PTS-STARTPTS[','settb=1/24,setpts=PTS-STARTPTS[') for f in fl),'-map','[z]','-map',f'{len(CUT)}:a','-c:v','libx264','-pix_fmt','yuv420p','-preset','slow','-profile:v','high','-b:v',B,'-maxrate','2400k','-bufsize','4800k','-g','48','-c:a','aac','-b:a','128k','-t',f'{END:.2f}','-movflags','+faststart',OUT+'/pro.mp4'],capture_output=True,text=True);print(r.stderr[-1500:])
CAP.append([round(T['title']+.5,2),round(END-.6,2),'','title']);json.dump(CAP,open(OUT+'/cap.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('길이',round(END,1),'크기',round(os.path.getsize(OUT+'/pro.mp4')/1e6,1),'MB');print({k:round(v,1) for k,v in T.items()})
