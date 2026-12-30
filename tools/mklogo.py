# 제목 글자와 대문 현판 그림: python mklogo.py logo/lg_a.png logo/lg_b.png 나갈폴더 (현판은 나갈폴더에 logo/sc_title_src.webp 를 넣어 두면 함께 그림)
# 윤곽(검은 바탕 흰 글자, Song Myung OFL)을 굵은 붓글씨로 키우고, 두드린 쇠 글자 + 갈라진 틈의 저승불 + 놋쇠 부제로 그림
import sys,numpy as np
from PIL import Image
from scipy import ndimage as N
A,B,OUT=sys.argv[1:4];rs=np.random.default_rng(11)
def ns(h,w,f,o=5,sx=1.,sy=1.,seed=0):
    r=np.random.default_rng(seed);z=np.zeros((h,w));a=1.
    for i in range(o):
        n=r.random((max(3,int(h*f*sy)+3),max(3,int(w*f*sx)+3)));z+=a*N.zoom(n,((h)/(n.shape[0]-2)+.01,(w)/(n.shape[1]-2)+.01),order=3)[:h,:w];a*=.5;f*=2
    return (z-z.min())/(z.max()-z.min())
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=N.gaussian_filter
def bold(p,r,pad,warp,rough,seed):
    """획을 굵게: 비스듬히 눕힌 넓은 붓으로 다시 그은 듯 각을 살려 키우고, 가장자리만 살짝 이지러뜨림"""
    m=np.asarray(Image.open(p).convert('RGBA'),float)[:,:,3]/255;m=np.pad(m,pad);h,w=m.shape;a=int(r*1.75);q=int(r*.95);yy,xx=np.mgrid[-q:q+1,-a-q:a+q+1];nib=np.abs(xx+yy*.75)<=a*(1-.12*np.abs(yy)/q)
    from scipy.signal import fftconvolve
    m=(fftconvolve((m>.5).astype(float),nib.astype(float),'same')>.5).astype(float)
    d=N.distance_transform_edt(m<.5);t=N.distance_transform_edt(m>=.5);f=np.where(m>=.5,t,-d)+(ns(h,w,.007,3,seed=seed)-.5)*warp+(ns(h,w,.035,4,seed=seed+1)-.5)*rough
    return G((f>0).astype(float),1.3)
def light(H,k,nx=(-.45,-.62,.64)):
    gy,gx=np.gradient(H);n=np.stack([-gx,-gy,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);L=np.array(nx)/np.linalg.norm(nx);d=np.clip(n@L,0,1);r=2*(n@L)[...,None]*n-L;return n,d,np.clip(r[...,2],0,1)
def lay(dst,c,a):a=a[...,None];dst[...,:3]=c*a+dst[...,:3]*(1-a);dst[...,3]=a[...,0]+dst[...,3]*(1-a[...,0])
def add(dst,c,g):# 빛: 어두운 바탕에서 밝아지게 알파도 함께 올림
    e=np.clip(c*g[...,None],0,4);dst[...,:3]=dst[...,:3]+e;dst[...,3]=np.clip(np.maximum(dst[...,3],e.max(-1)),0,1)
def cracks(h,w,seed,n=95):
    r=np.random.default_rng(seed);p=np.stack([r.uniform(0,h,n),r.uniform(0,w,n)],1);y,x=np.mgrid[0:h:2,0:w:2].astype(float);wx=(ns(h,w,.012,4,seed=seed+5)[::2,::2]-.5)*95;wy=(ns(h,w,.012,4,seed=seed+6)[::2,::2]-.5)*95
    from scipy.spatial import cKDTree
    d,_=cKDTree(p).query(np.stack([(y+wy).ravel(),(x+wx).ravel()],1),k=2);e=(d[:,1]-d[:,0]).reshape(y.shape);return N.zoom(e,2,order=1)[:h,:w]
def main(gate=True):
    pad=((150,130),(130,130));k=bold(A,15,pad,6,7,3);h,w=k.shape;y,x=np.mgrid[0:h,0:w].astype(float);I=np.zeros((h,w,4))
    # 「문」의 ㅁ 속: 열린 문. 안쪽 구멍을 찾음
    lb,c=N.label(k<.5);ho=[(lb==i) for i in range(1,c+1) if (lb==i).sum()>4000 and not (lb==i)[0,0]];ho.sort(key=lambda q:-q.sum())
    D=G(N.distance_transform_edt(k>.5),1.6)*(k>.5);H=30*np.clip(D/17,0,1)+7*sm(19,60,D)-4*np.exp(-((D-23)/3.)**2);ham=ns(h,w,.028,3,seed=8);fine=ns(h,w,.16,3,seed=9);br=ns(h,w,.02,4,sx=.25,sy=2.4,seed=10)
    H=G(H,1.3)+(ham*4.5+fine*1.0+br*1.6)*(.35+.65*sm(12,24,D));e=cracks(h,w,21);mk=sm(.46,.62,ns(h,w,.0035,3,seed=30)+.10*(y/h));cr=(1-sm(1.5,7.5,e))*mk;H-=cr*20;n,d,s=light(H,k)
    # 쇠: 검은 무쇠에 닳은 은빛 모서리, 아래로 갈수록 붉은 녹
    rust=sm(.50,.78,ns(h,w,.010,5,seed=14)+.16*(y/h-.4));base=np.array([.34,.325,.31])[None,None]*(1-rust[...,None])+np.array([.30,.125,.075])[None,None]*rust[...,None]
    top=sm(h*.98,h*.12,y)[...,None];bv=(1-sm(14,17,D))[...,None];base=base*(1-bv)+(base*.35+np.array([.46,.29,.12])*(.62+.5*ns(h,w,.03,4,seed=77))[...,None])*bv;col=base*(.06+1.35*d[...,None]**1.5)*(.60+.75*top)
    col+=np.array([1.,.95,.84])*(s**30)[...,None]*.6*(1-.6*rust[...,None])+np.array([1.,.90,.70])*(s**6)[...,None]*.12
    ed=np.exp(-((D-15.5)/2.0)**2)*np.clip(d*1.5-.35,0,1)+(1-sm(1.5,4.5,D))*np.clip(-(n[...,0]*.5+n[...,1]*.8),0,1)*.8;col+=np.array([1.,.86,.58])*ed[...,None]*.75
    ub=np.clip(n[...,1],0,1)*(1-sm(6,46,D));col+=np.array([.85,.10,.03])*ub[...,None]*.50# 아래에서 비치는 저승불
    col*=(1-.75*cr)[...,None]
    # 두께: 글자 뒤로 아래쪽에 옆면
    for i in range(26,0,-1):
        q=np.roll(np.roll(k,i,0),int(i*.30),1);t=i/26;lay(I,np.broadcast_to(np.array([.125,.042,.030])*(1-.70*t)+.008,(h,w,3)),np.clip(q,0,1))
    lay(I,col,np.clip(k*1.0,0,1))
    # 틈의 불
    hot=(1-sm(.0,3.4,e))*mk*k;add(I,np.array([1.,.62,.26]),hot*1.25);add(I,np.array([1.,.13,.03]),G(hot,7)*1.7);add(I,np.array([.95,.08,.03]),G(hot,24)*1.3)
    if gate and ho:# 열린 문: 문짝 두 짝과 사이로 쏟아지는 빛
        q=ho[0];ys,xs=np.where(q);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();cx,cy=(x0+x1)/2,(y0+y1)/2;W=(x1-x0)/2;q=G(q.astype(float),1.6);u=(x-cx)/W;v=(y-y0)/(y1-y0)
        lay(I,np.broadcast_to([.03,.006,.008],(h,w,3)),q);op=.30+.05*v;g=np.exp(-(np.abs(u)/(.34))**2.2);fl=ns(h,w,.02,4,sx=1.6,sy=.5,seed=40)
        door=(np.abs(u)>op)*q;pl=np.abs(((np.abs(u)-op)*5)%1-.5);dc=np.array([.30,.085,.05])*(.35+.8*sm(.0,.10,.5-pl))[...,None]*(1.25-np.abs(u)*.6)[...,None];lay(I,dc,door)
        nail=np.zeros_like(u)
        for vy in(.22,.5,.78):
            for ux in(.48,.66,.84):
                for sg in(-1,1):nail=np.maximum(nail,1-sm(4,7,np.hypot(x-cx-sg*ux*W,y-y0-vy*(y1-y0))))
        lay(I,np.broadcast_to([.86,.62,.28],(h,w,3)),nail*q)
        add(I,np.array([1.,.80,.46]),g*q*(np.abs(u)<=op)*(.75+.6*fl)*1.3);add(I,np.array([1.,.20,.05]),np.exp(-(np.abs(np.abs(u)-op)*9)**2)*q*.9)
        L=np.exp(-((x-cx)/(W*.95))**2-((y-cy)/((y1-y0)*.62))**2);add(I,np.array([1.,.20,.06]),L*.42*(1-.55*k))
        # 문 아래로 흘러나오는 빛살
        ra=np.exp(-((x-cx)/(W*(.25+np.clip((y-y1)/230,0,3))))**2)*sm(y1-20,y1+15,y)*np.exp(-np.clip(y-y1,0,None)/95);add(I,np.array([1.,.32,.10]),ra*.30*(1-.7*k))
    # 둘레 불기운과 오르는 불티
    out=G(k,30)*(1-k);sk=ns(h,w,.006,5,sx=1.2,sy=.7,seed=50);add(I,np.array([.75,.07,.03]),out*(.10+.95*sm(.45,.8,sk))*.55)
    sp=np.zeros((h,w))
    for i in range(170):
        px,py=rs.uniform(w*.06,w*.94),rs.uniform(h*.03,h*.95);r=rs.uniform(.8,2.7);yy,xx=int(py),int(px);S=slice(max(0,yy-12),yy+13),slice(max(0,xx-12),xx+13);sp[S]=np.maximum(sp[S],np.exp(-(((x[S]-px+(y[S]-py)*.35)/r)**2+((y[S]-py)/(r*2.0))**2))*rs.uniform(.35,1.))
    add(I,np.array([1.,.55,.20]),sp);add(I,np.array([1.,.2,.05]),G(sp,5)*2.2);return I
def brass(p,r,pad,seed,orn=True):
    k=bold(p,r,pad,3,4,seed);h,w=k.shape;y,x=np.mgrid[0:h,0:w].astype(float)
    if orn:# 양옆 구름 고리와 줄
        o=np.zeros((h,w));cy=h/2
        for sg in(-1,1):
            bx=w/2+sg*(w/2-215);L=(np.abs(y-cy)<(2.6*np.clip(1-(sg*(x-bx)-10)/175,0,1)+.2))&(sg*(x-bx)>8)&(sg*(x-bx)<185);o=np.maximum(o,L)
            for cxx,cyy,R in((bx-sg*2,cy,17),(bx-sg*30,cy-13,11),(bx-sg*30,cy+13,11)):q=np.hypot(x-cxx,y-cyy);o=np.maximum(o,(np.abs(q-R)<3.2)|(q<R*.32))
        k=np.maximum(k,G(o.astype(float),1.))
    D=N.distance_transform_edt(k>.5);H=13*np.sqrt(np.clip(1-(1-np.clip(D/12,0,1))**2,0,1))+ns(h,w,.05,3,seed=seed+2)*3+ns(h,w,.25,2,seed=seed+3)*.8;n,d,s=light(G(H,.8),k);I=np.zeros((h,w,4));pt=sm(.58,.80,ns(h,w,.02,4,seed=seed+4))
    env=.5+.5*np.sin((n[...,1]*2.1+y/h*2.0+.3)*3.1);c=np.array([.93,.68,.30])*(.14+.95*d[...,None])*(.70+.5*env[...,None]);c=c*(1-.55*pt[...,None])+np.array([.20,.30,.22])*.55*pt[...,None]*d[...,None];c+=np.array([1.,.94,.74])*(s**20)[...,None]*.95+np.array([1.,.86,.5])*((1-sm(1,4,D))*np.clip(-n[...,1],0,1))[...,None]*.6
    for i in range(9,0,-1):lay(I,np.broadcast_to(np.array([.16,.08,.03])*(1-.6*i/9),(h,w,3)),np.clip(np.roll(k,i,0),0,1))
    lay(I,c,np.clip(k,0,1));return I
def shadow(I,s=10,dy=12,a=.85):
    al=np.clip(I[...,3],0,1);sh=np.clip(G(np.roll(al,dy,0),s)*1.25,0,1)*a;o=np.zeros_like(I);A_=al+sh*(1-al);o[...,:3]=np.clip(I[...,:3],0,None);o[...,3]=A_;return o
def save(I,p,W=None,q=90):
    c=np.clip(I[...,:3],0,None);c=np.where(c>.8,.8+.2*np.tanh((c-.8)/.35),c);a=np.clip(I[...,3:4],0,1);c=np.clip(c/np.maximum(a,1e-3),0,1);im=Image.fromarray((np.concatenate([c**(1/1.12),a],-1)*255).round().astype('u1'),'RGBA');b=im.getchannel('A').point(lambda v:255 if v>5 else 0).getbbox();im=im.crop(b)
    if W:im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
    im.save(p,quality=q,method=6);print(p,im.size)
if __name__=='__main__':
    T=main();S=brass(B,5,((20,30),(60,60)),60);S=np.clip(N.zoom(S,(.84,.84,1),order=1),0,None);H=T.shape[0]+S.shape[0]-285;W=max(T.shape[1],S.shape[1]);C=np.zeros((H,W,4));a=(W-T.shape[1])//2;C[:T.shape[0],a:a+T.shape[1]]=T;b=(W-S.shape[1])//2;y=H-S.shape[0];r=C[y:,b:b+S.shape[1]];al=S[...,3:4];r[...,:3]=S[...,:3]+r[...,:3]*(1-al);r[...,3:4]=al+r[...,3:4]*(1-al)
    save(shadow(C),OUT+'/logo.webp',1240,88)
    # 현판: 옻칠한 판에 굵은 금글씨 (대문 그림의 옛 현판 자리에 덮음)
    P=OUT+'/sc_title_src.webp'
    import os
    if os.path.exists(P):
        q=Image.open(P).convert('RGB');X0,Y0,X1,Y1=588,350,732,400;Z=8;w,h=(X1-X0)*Z,(Y1-Y0)*Z;y,x=np.mgrid[0:h,0:w].astype(float);b=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y));wd=ns(h,w,.004,5,sx=.5,sy=9.,seed=70);c=np.array([.085,.062,.052])*(.6+.9*wd)[...,None]
        fr=(b<46);Hh=np.where(fr,20*np.sin(np.clip(b/46,0,1)*np.pi),0)+ns(h,w,.05,3,seed=71)*2;_,d,sp=light(G(Hh,2),None);c=np.where(fr[...,None],np.array([.46,.17,.10])*(.25+.95*d[...,None])+sp[...,None]**16*.25,c*(.5+.7*d[...,None]))
        bt=np.asarray(Image.open(A).convert('RGBA'))[:,:,3];ys,xs=np.where(bt>127);mid=(xs.min()+xs.max())//2;gap=[i for i in range(xs.min(),xs.max()) if not (bt[:,i]>127).any()];g=gap[len(gap)//2] if gap else mid;tmp=OUT+'/_g.png';hh=h-150
        im=Image.new('RGBA',(w,h));t=Image.fromarray(np.dstack([np.full_like(bt,255)]*3+[bt])).crop((int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1));tw=int(t.width*hh/t.height*1.08);t=t.resize((tw,hh),Image.LANCZOS);im.paste(t,((w-tw)//2,75));im.save(tmp);gl=brass(tmp,7,((0,0),(0,0)),72,False);os.remove(tmp);a=np.clip(gl[...,3:4],0,1);c=c*(1-a)+gl[...,:3]*1.15
        c*=np.linspace(.62,1.0,h)[:,None,None];pl=Image.fromarray((np.clip(c,0,1)**(1/1.25)*255).astype('u1')).resize((X1-X0,Y1-Y0),Image.LANCZOS);sh=Image.new('L',q.size,0);sh.paste(150,(X0-2,Y0+3,X1+2,Y1+7));from PIL import ImageFilter;q=Image.composite(Image.new('RGB',q.size),q,sh.filter(ImageFilter.GaussianBlur(4)));q.paste(pl,(X0,Y0));q.save(OUT+'/sc_title.webp',quality=90,method=6)
