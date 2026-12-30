import sys,os,wave,re,pickle
import numpy as np
SR=44100
def rd(p):
    w=wave.open(p);n=w.getnframes();b=w.readframes(n);s=w.getsampwidth();c=w.getnchannels()
    if s==2:a=np.frombuffer(b,'<i2').astype(np.float32)/32768
    else:
        r=np.frombuffer(b,np.uint8).reshape(-1,3).astype(np.int32);v=r[:,0]|(r[:,1]<<8)|(r[:,2]<<16);v=np.where(v>=1<<23,v-(1<<24),v);a=(v/float(1<<23)).astype(np.float32)
    return a.reshape(-1,c)
def f0(a,lo,hi):
    m=a.mean(1);i=np.argmax(np.convolve(np.abs(m[::64]),np.ones(8),'same'))*64;s=m[i+2000:i+2000+16384]
    if len(s)<8192:s=m[max(0,len(m)//4):][:16384]
    s=s-s.mean();n=1<<16;S=np.fft.rfft(s*np.hanning(len(s)),n);ac=np.fft.irfft(np.abs(S)**2)
    w=np.fft.irfft(np.abs(np.fft.rfft(np.hanning(len(s)),n))**2);ac=ac/np.maximum(w,w[0]*1e-3)
    L=np.arange(int(SR/hi),min(int(SR/lo),len(s)//2));q=ac[L];mx=q.max()
    for k in range(1,len(q)-1):
        if q[k]>.93*mx and q[k]>=q[k-1] and q[k]>=q[k+1]:break
    y0,y1,y2=q[k-1],q[k],q[k+1];d=(y0-y2)/(2*(y0-2*y1+y2)+1e-12);return SR/(L[k]+d)
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nn(f):
    m=re.search(r'_([A-G])(#?)(\d)[_.]',f);return NM[m[1]]+(1 if m[2] else 0)+12*(int(m[3])+1)
SET={'vn':('Strings/Violin Section/susVib',1),'vnS':('Strings/Violin Section/Spic',0),'vnT':('Strings/Violin Section/Trem',1),'va':('Strings/Viola Section/susvib',1),'vaS':('Strings/Viola Section/spic',0),'vc':('Strings/Cello Section/susvib',1),'vcS':('Strings/Cello Section/spic',0),'vcP':('Strings/Cello Section/pizzT',0),'cb':('Strings/Solo Contrabass/SusVib',1),'cbS':('Strings/Solo Contrabass/Spic',0),'hp':('Strings/Harp',0),'hn':('Brass/F Horn/sus',1),'hnS':('Brass/F Horn/stac',0),'tb':('Brass/Tenor Trombone/sus',1),'tbS':('Brass/Tenor Trombone/stac',0),'tp':('Brass/Trumpet/sus',1),'tu':('Brass/Tuba/sus',1),'fl':('Woodwinds/Flute/susvib',1),'ob':('Woodwinds/Oboe/Vib',1),'bn':('Woodwinds/Bassoon/vib',1),'gl':('Percussion/Glock',0)}
def build(root,out):
    I={}
    for k,(d,sus) in SET.items():
        L=[]
        for f in sorted(os.listdir(os.path.join(root,d))):
            if not f.endswith('.wav'):continue
            a=rd(os.path.join(root,d,f));m=np.abs(a).max(1);pk=m.max();on=np.argmax(m>pk*(.05 if sus else .03));a=a[max(0,on-60):]
            n=nn(f);e=440*2**((n-69)/12);p=f0(a,e*.4,min(e*4.4,5000)) if k!='gl' else 0
            v=int((re.search(r'_v(\d)',f) or [0,1])[1]) if '_v' in f else 1
            rms=np.sqrt((a[int(.3*SR):int(2*SR)]**2).mean()) if sus else np.abs(a).max()
            L.append([n,p and 69+12*np.log2(p/440),v,rms,a,f])
        off=[round(x[1]-x[0]) for x in L if x[1]];o=max(set(off),key=off.count) if off else (12 if k=='gl' else 0)
        r=[]
        for n,p,v,rms,a,f in L:
            t=n+o
            if p and abs(p-t)<.6:t=p
            r.append((t,v,rms,a.astype(np.float16) if 0 else a))
        bad=sum(1 for x in L if x[1] and abs(x[1]-x[0]-o)>.6)
        print(k,len(L),'옥타브 차이',o,'어긋남',bad,'범위',round(min(x[0] for x in r),1),round(max(x[0] for x in r),1),flush=True)
        I[k]={'sus':sus,'s':r}
    D={}
    for d,key in [('Percussion/Timpani','ti'),('Percussion/Timpani/Rolls','tr'),('VSCO 1 Percussion/drums/bass','bd'),('VSCO 1 Percussion/drums/other/ethnic/giant/mallet','gd'),('VSCO 1 Percussion/drums/tenor/tenor_lower','tn'),('VSCO 1 Percussion/varMetal/Cymbals/susp','su'),('VSCO 1 Percussion/varMetal/Cymbals/clash','cr')]:
        for f in sorted(os.listdir(os.path.join(root,d))):
            if not f.endswith('.wav'):continue
            a=rd(os.path.join(root,d,f));m=np.abs(a).max(1);on=np.argmax(m>m.max()*.03);a=a[max(0,on-40):];x=key+':'+f[:-4]
            D[x]=a
            if key in('ti','tr'):p=f0(a,50,260);print(x,round(69+12*np.log2(p/440),2),round(float(m.max()),3))
            else:print(x,round(float(m.max()),3),round(len(a)/SR,1))
    pickle.dump((I,D),open(out,'wb'),4)
if __name__=='__main__':build(sys.argv[1],sys.argv[2])
