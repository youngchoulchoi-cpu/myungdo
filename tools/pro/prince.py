"""왕자 몸 만들기: 뽑힌 머리와 몸(glb)을 그대로 얹어 게임이 읽는 _v/film/prn/hr_prn.json 으로. 얼굴은 늘이거나 덧칠하지 않음(CHARACTERS.md)
   실행: python tools/pro/prince.py   머리 크기·자리는 아래 K, EY, DZ """
import sys,os,json,struct,io,base64,fractions
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,av,film
D=film.PRN;K,EY,DZ,DX=.203,.9440,0.0,0.0
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        return np.frombuffer(b,t,a['count']*c,o+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c).copy()
    def img(i):
        v=j['bufferViews'][j['images'][i]['bufferView']]
        with av.open(io.BytesIO(b[o+v['byteOffset']:o+v['byteOffset']+v['byteLength']])) as c:return next(c.decode(video=0)).to_ndarray(format='rgb24')
    p=j['meshes'][0]['primitives'][0];A={k:acc(i) for k,i in p['attributes'].items()};m=j['materials'][0];s=lambda q:j['textures'][q['index']]['source']
    return j,acc,A,acc(p['indices'])[:,0].astype(np.int64).reshape(-1,3),img(s(m['pbrMetallicRoughness']['baseColorTexture'])),img(s(m['normalTexture'])),img(s(m['pbrMetallicRoughness']['metallicRoughnessTexture']))
def webp(a,z,q):
    f=av.VideoFrame.from_ndarray(np.ascontiguousarray(a),'rgb24').reformat(z,z,'yuv420p' if q<100 else 'bgra',interpolation='AREA',dst_color_range=1);o=io.BytesIO();c=av.open(o,'w',format='webp');s=c.add_stream('libwebp',rate=1);s.width=s.height=z;s.pix_fmt=f.format.name;s.options={'quality':str(q),'compression_level':'6'}
    for p in s.encode(f):c.mux(p)
    for p in s.encode():c.mux(p)
    c.close();return base64.b64encode(o.getvalue()).decode()
def samp(t,uv):h,w=t.shape[:2];return t[np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)].astype(float)
def weld(P):_,i=np.unique(np.round(P*5e4).astype(np.int64),axis=0,return_inverse=True);return i.reshape(-1)
def smooth(k,T,n,it):
    for _ in range(it):
        s=np.zeros(n);c=np.zeros(n)
        for a in range(3):np.add.at(s,T[:,a],k);np.add.at(c,T[:,a],1)
        k=((s/np.maximum(c,1))[T].mean(1)>.5).astype(float)
    return k>.5
def biggest(k,T,n,mn):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    t=T[k];_,l=cc(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,0]],np.r_[t[:,1],t[:,2]])),shape=(n,n)),directed=False);c=np.bincount(l[t[:,0]],minlength=l.max()+1);k=k.copy();k[np.where(k)[0][c[l[t[:,0]]]<mn]]=False;return k
def pack(P,N,UV,T,J,Wt,ao):
    u,ix=np.unique(T.reshape(-1),return_inverse=True);P,N,UV,J,Wt,ao=P[u],N[u],UV[u],J[u],Wt[u],ao[u];lo,hi=P.min(0),P.max(0);u0,u1=UV.min(0),UV.max(0);N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    w=np.round(Wt/Wt.sum(1,keepdims=True)*255).astype(int);m=w.argmax(1);w[np.arange(len(w)),m]+=255-w.sum(1);e=lambda a:base64.b64encode(a.tobytes()).decode();b=len(u)>65535
    return dict(n=len(u),lo=lo.tolist(),hi=hi.tolist(),u0=u0.tolist(),u1=u1.tolist(),i32=int(b),p=e(np.round((P-lo)/(hi-lo)*65535).astype('<u2')),nr=e(np.round(N*127).astype('i1')),uv=e(np.round((UV-u0)/(u1-u0)*65535).astype('<u2')),i=e(ix.reshape(-1).astype('<u4' if b else '<u2')),j=e(J.astype('u1')),w=e(w.astype('u1')),ao=e(np.round(ao*255).astype('u1')))
def fine(H,T,sel,it=2):
    # 입 둘레 면만 잘게 나눔(모양은 그대로). 말할 때 입술이 매끈히 벌어지게
    P,N,U=H['POSITION'],H['NORMAL'],H['TEXCOORD_0']
    for _ in range(it):
        s=sel(P);E={};A=[P,N,U];new=[];out=[];k=len(P)
        def mid(a,b):
            nonlocal k
            q=(a,b) if a<b else (b,a)
            if q not in E:E[q]=k;new.append(q);k+=1
            return E[q]
        for a,b,c in T.tolist():
            m=[mid(x,y) if s[x] and s[y] else -1 for x,y in((a,b),(b,c),(c,a))];n=sum(x>=0 for x in m)
            if n==0:out.append((a,b,c))
            elif n==3:out+=[(a,m[0],m[2]),(m[0],b,m[1]),(m[2],m[1],c),(m[0],m[1],m[2])]
            else:  # 이웃과 어긋나지 않게 변 하나만 나눈 조각
                i=next(i for i in range(3) if m[i]>=0);x,y,z=[(a,b,c),(b,c,a),(c,a,b)][i];out+=[(x,m[i],z),(m[i],y,z)]
        q=np.array(new);P=np.r_[P,(P[q[:,0]]+P[q[:,1]])/2];N=np.r_[N,N[q[:,0]]+N[q[:,1]]];U=np.r_[U,(U[q[:,0]]+U[q[:,1]])/2];T=np.array(out)
    N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);return dict(POSITION=P,NORMAL=N,TEXCOORD_0=U),T
def build():
    j,acc,A,BT,btx,bnm,bmr=glb(D+'/body.glb');_,_,Hh,HT,htx,hnm,hmr=glb(D+'/head.glb')
    Hh,HT=fine(Hh,HT,lambda P:(abs(P[:,0]+.0013)<.066)&(P[:,1]<-.055)&(P[:,1]>-.125)&(P[:,2]>.05))
    nd=j['nodes'];W={}
    def mat(n):
        t=np.eye(4);q=n.get('rotation',[0,0,0,1]);x,y,z,w=q;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);t[:3,:3]=R*np.array(n.get('scale',[1,1,1]));t[:3,3]=n.get('translation',[0,0,0]);return t
    def go(i,M):
        M=M@mat(nd[i]);W[i]=M
        for c in nd[i].get('children') or []:go(c,M)
    ch={c for n in nd for c in n.get('children') or []};[go(i,np.eye(4)) for i in range(len(nd)) if i not in ch]
    sk=j['skins'][0];jo=sk['joints'];bn=[[nd[i]['name'],*W[i][:3,3].tolist()] for i in jo];nm=[b[0] for b in bn];neck=np.array(bn[nm.index('Neck')][1:]);print('목',neck,'머리',bn[nm.index('Head')][1:])
    P,N,UV,Jn,Wt=A['POSITION'],A['NORMAL'],A['TEXCOORD_0'],A['JOINTS_0'].astype(int),A['WEIGHTS_0']
    # 몸: 회색 마네킹 머리와 목만 뺌
    wb=weld(P);nb=wb.max()+1;c=P[BT].mean(1);q=samp(btx,UV[BT].mean(1));grey=((q[:,2]-q[:,0]>3.5)&(q.sum(1)>200)&(q.sum(1)<668)&(c[:,1]>neck[1]-.13)&(abs(c[:,0])<.09)).astype(float);grey=smooth(grey,wb[BT],nb,1)|(c[:,1]>.93);keep=biggest(~grey,wb[BT],nb,200);nk=grey&(c[:,1]<neck[1]+.035)
    # 깃의 잘린 자리가 톱니처럼 보이지 않게, 자른 선만 매끈히 이음
    F=wb[BT[keep]];ed=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);ue,cnt=np.unique(ed,axis=0,return_counts=True);be=ue[cnt==1];wp=np.zeros((nb,3));wp[wb]=P;be=be[(abs(wp[be[:,0],0])<.11)&(wp[be[:,0],1]>neck[1]-.15)];print('자른 선',len(be));P0=P.copy();bv=np.unique(be)
    for _ in range(40):
        s=np.zeros((nb,3));k=np.zeros(nb);np.add.at(s,be[:,0],wp[be[:,1]]);np.add.at(s,be[:,1],wp[be[:,0]]);np.add.at(k,be[:,0],1);np.add.at(k,be[:,1],1);ok=bv[k[bv]==2];wp[ok]+=.5*(s[ok]/k[ok,None]-wp[ok])
    mv=np.isin(wb,bv);P=P.copy();P[mv]=wp[wb[mv]];print('옮긴 거리',np.abs(P-P0).max())
    # 머리: 딸려 온 옷만 뺌
    p,n,u=Hh['POSITION'],Hh['NORMAL'],Hh['TEXCOORD_0'];wh=weld(p);nh=wh.max()+1;c=p[HT].mean(1);q=samp(htx,u[HT].mean(1));cloth=((q[:,0]<q[:,2]*1.28)&(q.sum(1)>240)&(c[:,1]<-.11)&((c[:,1]<-.165)|(np.hypot(c[:,0],0)>.10)|(c[:,2]<-.02))).astype(float);cloth=smooth(cloth,wh[HT],nh,4);hk=biggest(~cloth,wh[HT],nh,1500)
    # 자리: 눈높이와 목 가운데
    s=K;ec=np.array([-.00133,.100])
    def ring(Q,y,d):m=(abs(Q[:,1]-y)<d);R=Q[m];return np.array([(R[:,0].min()+R[:,0].max())/2,(R[:,2].min()+R[:,2].max())/2,np.ptp(R[:,0]),np.ptp(R[:,2])])
    bg=P[np.unique(BT[grey])];hs=p[np.unique(HT[hk])];ty=EY-ec[1]*s;ry=neck[1]+.012;b_=ring(bg,ry,.006);h_=ring(hs*s+[0,ty,0],ry,.006);print('목 둘레 몸',b_,'머리',h_);tx=neck[0]+.0002+DX;tz=neck[2]+.0175+DZ
    p2=p*s+[tx,ty,tz];print('옮김',tx,ty,tz)
    # 머리 무게: 목 아래는 가장 가까운 몸의 무게
    from scipy.spatial import cKDTree
    near=np.where((np.hypot(P[:,0]-neck[0],P[:,2]-neck[2])<.10)&(P[:,1]>neck[1]-.12)&(P[:,1]<neck[1]+.05))[0];HI=nm.index('Head')
    def wts(Q):
        t=np.clip((Q[:,1]-(neck[1]-.002))/.034,0,1);t=t*t*(3-2*t);i=near[cKDTree(P[near]).query(Q)[1]];F=np.zeros((len(Q),len(nm)))
        for k in range(4):np.add.at(F,(np.arange(len(Q)),Jn[i,k]),Wt[i,k]*(1-t))
        F[:,HI]+=t;o=np.argsort(-F,1)[:,:4];return o,np.take_along_axis(F,o,1)
    # 깃 사이로 보이는 가슴: 마네킹의 목 아래를 제 목 살빛으로
    sm=(c[:,1]<-.24)&(c[:,1]>-.30)&(abs(c[:,0])<.05)&(c[:,2]>0)&hk;L=u[HT[sm]].mean(1);col=samp(htx,L);su=L[np.argmin(abs(col-np.median(col,0)).sum(1))];print('목 살빛',np.median(col,0))
    nv=np.unique(BT[nk]);mp=np.full(len(P),-1);mp[nv]=np.arange(len(nv))+len(p2);Q=P[nv].copy();cn=np.array([b_[0],b_[1]]);Q[:,[0,2]]=cn+(Q[:,[0,2]]-cn)*.93
    HP=np.r_[p2,Q];HN=np.r_[n,N[nv]];HU=np.r_[u,np.repeat(su[None],len(nv),0)+(Q[:,[0,1]]-Q[:,[0,1]].mean(0))*.02];T2=np.r_[HT[hk],mp[BT[nk]]];hj,hw=wts(HP);hao=np.r_[samp(hmr,u)[:,0]/255,np.full(len(nv),.8)];hao=.35+.65*hao
    # 눈꺼풀 선: 앞에서 본 그림(한 칸 1/6000)에서 잰 것
    U=[[(68,113),(100,86),(150,63),(200,51),(250,44),(300,46),(350,57),(400,76),(440,101),(468,132),(484,168)],[(979,171),(1000,141),(1030,109),(1060,86),(1100,67),(1150,53),(1200,46),(1250,49),(1300,61),(1340,79),(1370,100),(1390,125)]]
    Lw=[[(68,117),(100,134),(150,152),(200,164),(250,171),(300,174),(350,173),(400,169),(440,167),(484,175)],[(979,176),(1010,164),(1050,167),(1100,172),(1150,176),(1200,176),(1250,173),(1300,164),(1350,148),(1390,130)]];ir=[(272,100),(1212,100)]
    ip=940/6000*s;cx,cy=(742/1500-.5)/4*s+tx,.100*s+ty;fv=p2[np.unique(HT[hk])];fv=fv[fv[:,2]>fv[:,2].max()-.06];kt=cKDTree(fv[:,:2]);e=[]
    def zof(x,y):i=kt.query_ball_point([x,y],.0009) or [kt.query([x,y])[1]];return float(fv[i,2].max())
    for a,b,i in zip(U,Lw,ir):
        f=lambda L:[[round((x-742)*.10638,2),round((100-y)*.10638,2),round(zof(cx+(x-742)*.0010638*ip,cy+(100-y)*.0010638*ip)/ip*100,2)] for x,y in L];e.append(dict(u=f(a),l=f(b),i=[round((i[0]-742)*.10638,2),0]))
    ey=dict(c=[cx,cy],ip=ip,m=[36,-120],e=e);print(json.dumps(ey)[:400])
    d=dict(t='hero',**pack(P,N,UV,BT[keep],Jn,Wt,.35+.65*samp(bmr,UV)[:,0]/255),b=bn,tx=webp(btx,4096,90),nm=webp(bnm,2048,92),mr=webp(bmr,1024,90),ds=1,h=dict(**pack(HP,HN,HU,T2,hj,hw,hao),ey=ey,tx=webp(htx,4096,94),nm=webp(hnm,4096,94),mr=webp(hmr,1024,90)))
    f=D+'/hr_prn.json';json.dump(d,open(f,'w'));print(f,os.path.getsize(f)>>20,'MB',d['n'],d['h']['n'])
    return (P,BT[keep],UV,btx),(HP,T2,HU,htx)
if __name__=='__main__':
    B,Hd=build()
    def draw(L,yaw,s,c,k):
        out=np.full((s,s,3),90,np.uint8);ca,sa=np.cos(yaw),np.sin(yaw);X=[];rng=np.random.default_rng(1)
        for P,T,U,t in L:
            Q=np.stack([(P[:,0]-c[0])*ca-(P[:,2]-c[2])*sa,P[:,1]-c[1],(P[:,0]-c[0])*sa+(P[:,2]-c[2])*ca],1)[T];V=U[T];e1,e2=Q[:,1]-Q[:,0],Q[:,2]-Q[:,0];nn=np.cross(e1,e2);ar=np.linalg.norm(nn,axis=1)/2;n=np.clip((ar*(s*k)**2*4).astype(int),2,900);m=abs(Q[:,0,0]*k)<.6;n=n*m;i=np.repeat(np.arange(len(T)),n);a=rng.random((len(i),2));f=a.sum(1)>1;a[f]=1-a[f];p=Q[i,0]+e1[i]*a[:,:1]+e2[i]*a[:,1:];u=V[i,0]+(V[i,1]-V[i,0])*a[:,:1]+(V[i,2]-V[i,0])*a[:,1:];x=((p[:,0]*k+.5)*s).astype(int);y=((.5-p[:,1]*k)*s).astype(int);g=(x>=0)&(x<s)&(y>=0)&(y<s);X.append((x[g],y[g],p[g,2],samp(t,u[g])))
        x,y,z,cc=[np.concatenate(q) for q in zip(*X)];o=np.argsort(z);out[y[o],x[o]]=cc[o];return out
    film.grid([draw((B,Hd),a,900,(0,.90,0),3.4) for a in(0,-.75,-1.57,3.14)]+[draw((B,Hd),a,900,(0,.5,0),.95) for a in(0,-.75)],3,620,620,film.WORK+'/prn2.jpg')
