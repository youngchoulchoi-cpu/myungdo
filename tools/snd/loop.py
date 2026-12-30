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
def tone(x,want=.33):
    """80Hz 아래가 너무 많으면 덜어 냄: 웅웅거려 다른 악기를 덮지 않게"""
    # 한 스피커로 들어도 소리가 지워지지 않게 좌우 차이를 가운데의 70%까지만
    m=x.mean(1);d=(x[:,0]-x[:,1])/2;w=np.sqrt((d@d)/(m@m));d=d*min(1,.7/w);x=np.stack([m+d,m-d],1)
    n=len(x);f=np.fft.rfftfreq(n,1/R);X=np.fft.rfft(x,axis=0);p=(np.abs(X)**2).sum(1);q=p[f<80].sum()/p.sum();g=1.
    if q>want:g=max(.22,np.sqrt(want/(1-want)*(1-q)/q))
    hp=1/np.sqrt(1+(26/np.maximum(f,1e-3))**6);sh=g+(1-g)/(1+(np.maximum(f,1e-3)/85)**-4)
    # 고음을 전문 녹음 수준에 맞춤: 2kHz 위 5%, 8kHz 위 0.4% 를 크게 넘으면 눌러 날카롭지 않게
    P=p*(hp*sh)**2;T=P.sum();h=P[f>2000].sum()/T;a=P[f>8000].sum()/T;gh=np.clip(np.sqrt(.05/h),.55,1.2);ga=np.clip(np.sqrt(.004/max(a*gh*gh,1e-9)),.4,1.)
    hi=(1+(gh-1)/(1+(np.maximum(f,1)/2200)**-2))*(1+(ga-1)/(1+(np.maximum(f,1)/8000)**-3))
    return np.fft.irfft(X*(hp*sh*hi)[:,None],n,axis=0),q,g
def soft(x):
    """찢어지듯 긁는 소리(아쟁 같은 높은 현)를 누름: 1.5~7kHz 에서 둘레보다 뾰족하게 솟은 음만 깎음"""
    N=2048;h=512;w=np.sqrt(np.hanning(N+1)[:N]);f=np.fft.rfftfreq(N,1/R);b=np.where((f>1500)&(f<7000))[0];n=len(x);P=np.pad(x,((N,N),(0,0)));o=np.zeros_like(P);W=np.zeros(len(P))
    I=np.arange(0,len(P)-N,h)
    for s in range(0,len(I),1024):
        J=I[s:s+1024];V=np.stack([P[j:j+N] for j in J])*w[None,:,None];F=np.fft.rfft(V,axis=1);A=np.abs(F[:,b]).mean(2);m=np.median(A,1,keepdims=True)+1e-9
        g=np.clip((2.6*m/np.maximum(A,1e-9))**.75,.22,1.);g=np.minimum(g,np.minimum(np.roll(g,1,1),np.roll(g,-1,1))**.6);F[:,b]*=g[:,:,None];V=np.fft.irfft(F,N,axis=1)*w[None,:,None]
        for j,v in zip(J,V):o[j:j+N]+=v;W[j:j+N]+=w*w
    return (o/np.maximum(W,1e-3)[:,None])[N:N+n]
def go(k,src,out,file=None,spec=None):
    raw=subprocess.run(['ffmpeg','-v','error','-i',file or f'{src}/{k}.mp3','-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    x=np.frombuffer(raw,'f4').reshape(-1,2).astype('f8');(a0,a1),(l0,l1),db=spec or S[k];sq=0
    if file:x,sq,_=tone(soft(x))
    X=feat(x.mean(1)[::2].astype('f4'));fr=50;W=int(3*fr) # 앞뒤 3초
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
    r_=dict(k=k,sec=round((b-a)/R,5),at=round(a/R,2),q=round(q/float(np.median(M)),3),cf=round(cf/R,2),pk=round(float(pk),2),mb=round(os.path.getsize(p)/1e6,2),sub=round(float(sq),2))
    print(f'{k} 시작 {a/R:.2f} 길이 {(b-a)/R:.5f} 닮음차 {q:.3f}(아무 자리 {np.median(M):.2f}) 겹침 {cf/R:.2f} 파형 {co:.2f} 봉우리 {pk:.2f} 크기 {os.path.getsize(p)/1e6:.2f}MB',flush=True);return r_
if __name__=='__main__':
    for k in sys.argv[3:] or S:go(k,sys.argv[1],sys.argv[2])
