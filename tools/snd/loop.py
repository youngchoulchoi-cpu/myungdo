"""완성곡에서 되풀이할 구간을 찾아 자름: python loop.py 받은폴더 나갈폴더 [이름..]
화음과 박이 서로 가장 닮은 두 자리를 찾아, 파형까지 맞춘 뒤 겹쳐 잇는다. 끝에 나오는 초는 g_snd.js 의 MSEC 에 적는다."""
import sys,subprocess,json,os
import numpy as np
R=44100
# 이름: (시작을 찾을 범위, 길이 범위, 평균 크기 dB)
S={'town':((2,60),(75,130),-21),'moor':((60,185),(80,150),-17),'dry':((130,190),(80,120),-17.5),'swamp':((50,115),(70,125),-17),'hell':((40,120),(75,140),-17),'snow':((40,140),(75,140),-17),'cave':((44,130),(75,140),-18),'boss':((56,200),(90,140),-16.5)}
def feat(m,hop=882,n=4096):
    f=np.fft.rfftfreq(n,1/22050);w=np.hanning(n);V=np.lib.stride_tricks.sliding_window_view(np.pad(m,(n//2,n//2)),n)[::hop//2]
    o=[];ed=np.geomspace(55,8000,73);ix=np.searchsorted(ed,f)
    for i in range(0,len(V),512):
        A=np.abs(np.fft.rfft(V[i:i+512]*w,axis=1));o.append(np.stack([A[:,ix==k].sum(1) if (ix==k).any() else np.zeros(len(A)) for k in range(1,73)],1))
    X=np.log1p(np.concatenate(o));D=np.maximum(0,np.diff(X,axis=0,prepend=X[:1]));X=np.concatenate([X/ X.std(),1.5*D/D.std()],1);return X.astype('f4')
def go(k,src,out):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{src}/{k}.mp3','-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    x=np.frombuffer(raw,'f4').reshape(-1,2).astype('f8');(a0,a1),(l0,l1),db=S[k];X=feat(x.mean(1)[::2].astype('f4'));fr=50;W=int(3*fr) # 앞뒤 3초
    best=(1e9,0,0);M=[];C=np.arange(int(a0*fr),int(a1*fr),2)
    for L in range(int(l0*fr),int(l1*fr)):
        hi=min(C[-1]+W,len(X)-L-fr*4)
        if hi-C[0]<2*W:continue
        d=((X[C[0]-min(W,C[0]):hi]-X[C[0]-min(W,C[0])+L:hi+L])**2).mean(1);c=np.convolve(d,np.ones(2*W)/(2*W),'valid');i=int(c.argmin());M.append(float(np.median(c)))
        if c[i]<best[0]:best=(float(c[i]),C[0]-min(W,C[0])+i+W,L)
    q,a,L=best;a=int(a/fr*R);b=a+int(L/fr*R);n=int(.35*R);g=int(.03*R);m=x.mean(1);r=m[a-n:a+n];z=m[b-n-g:b+n+g] # 파형 맞춤
    F=len(z)+len(r);cc=np.fft.irfft(np.fft.rfft(z,F)*np.conj(np.fft.rfft(r,F)))[:2*g+1];e=np.sqrt(np.convolve(z*z,np.ones(len(r)),'valid')[:2*g+1]*(r@r));j=int((cc/e).argmax());co=float((cc/e)[j]);b+=j-g
    cf=int((.05 if co>.8 else .35 if q<.62*np.median(M) else 1.4)*R);y=x[a:b].copy();t=np.linspace(0,1,cf)[:,None];fa,fb=((1-t,t) if co>.8 else (np.cos(t*np.pi/2),np.sin(t*np.pi/2)));y[-cf:]=y[-cf:]*fa+x[a-cf:a]*fb
    y*=10**(db/20)/np.sqrt((y*y).mean());pk=np.abs(y).max()
    if pk>.95:y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.25*np.tanh((np.abs(y)-.7)/.25)),y)
    h=int(.5*R);y=np.concatenate([y[-h:],y,y[:h]]);p=f'{out}/m_{k}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','-codec:a','libmp3lame','-q:a','2',p],input=y.astype('f4').tobytes())
    print(f'{k} 시작 {a/R:.2f} 길이 {(b-a)/R:.5f} 닮음차 {q:.3f}(아무 자리 {np.median(M):.2f}) 겹침 {cf/R:.2f} 파형 {co:.2f} 봉우리 {pk:.2f} 크기 {os.path.getsize(p)/1e6:.2f}MB',flush=True)
if __name__=='__main__':
    for k in sys.argv[3:] or S:go(k,sys.argv[1],sys.argv[2])
