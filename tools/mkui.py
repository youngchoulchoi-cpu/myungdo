# 창 꾸밈 그림을 그림: ui/w_wood.webp(옻칠한 느티나무 결, 이어 붙는 무늬), ui/w_frame.webp(놋쇠 귀장석 테두리), ui/w_btn.webp, ui/w_btn2.webp(단추)
import numpy as np
from PIL import Image
R=np.random.default_rng(7)
def noise(n,fx,fy,o=5):
    # 이어 붙는 잡음: 주파수 공간에서 만들어 가장자리가 맞음
    a=np.zeros((n,n));y,x=np.mgrid[0:n,0:n]/n
    for k in range(o):
        g=R.random((max(1,int(fy*2**k)),max(1,int(fx*2**k))));h,w=g.shape
        u,v=x*w,y*h;i,j=u.astype(int),v.astype(int);s,t=u-i,v-j;s=s*s*(3-2*s);t=t*t*(3-2*t)
        q=lambda b,c:g[b%h,c%w]
        a+=((q(j,i)*(1-s)+q(j,i+1)*s)*(1-t)+(q(j+1,i)*(1-s)+q(j+1,i+1)*s)*t)*.5**k
    return (a-a.min())/(a.max()-a.min())
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lit(h,s,rough=.35):
    # 높이로 빛과 번들거림을 구함(빛은 왼쪽 위)
    gy,gx=np.gradient(h*s);n=np.stack([-gx,-gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    L=np.array([-.45,-.62,.64]);d=np.clip(n@L,0,1);H=L+[0,0,1];H=H/np.linalg.norm(H);return d,np.clip(n@H,0,1)**(6/rough)
def save(rgb,f,a=None,q=90):
    im=np.clip(rgb,0,1);im=(im*255+R.random(im.shape[:2]+(1,))-.5).clip(0,255).astype('uint8')
    m=Image.fromarray(im)
    if a is not None:m.putalpha(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')))
    m.save('ui/'+f,quality=q,method=6);print(f,m.size)
# 나뭇결
n=512;y,x=np.mgrid[0:n,0:n]/n;w=noise(n,2,3,4);r=np.sin((x*5+w*3.2)*2*np.pi)*.5+.5;f=noise(n,96,3,3);p=noise(n,5,4,5)
g=.5*r**1.6+.32*f+.3*p;c=np.stack([.075+.105*g,.05+.062*g,.036+.038*g],-1)
save(c*(.9+.25*p[...,None]),'w_wood.webp',q=94)
# 테두리 256, 귀 96
n=256;y,x=np.mgrid[0:n,0:n]+.5;X=np.minimum(x,n-x);Y=np.minimum(y,n-y);e=np.minimum(X,Y);br=noise(n,3,3,5);fine=noise(n,64,64,2)
rim=9;wood=np.stack([.085+.05*fine,.055+.03*fine,.04+.02*fine],-1)
h=np.zeros((n,n));h+=4*sm(0,6,e)*(1-sm(20,26,e));d,s=lit(h,1.);out=wood*(.45+1.1*d[...,None])+s[...,None]*.12
al=((e<26)*1.0)
def brass(mask_sdf,extra,th=3.2):
    # mask_sdf: 안쪽이 양수
    global out,al
    hh=th*sm(0,3.4,mask_sdf)+extra;d,s=lit(hh,1.);k=np.stack([.60+.12*br,.44+.10*br,.21+.07*br],-1);tar=sm(.5,.8,br*.6+fine*.4)[...,None];k=k*(1-tar*.45)
    col=k*(.22+.95*d[...,None])+np.array([1,.86,.56])*s[...,None]*.6;m=np.clip(mask_sdf+.5,0,1)[...,None];sh=np.clip(1-(-mask_sdf)/5,0,1)*(mask_sdf<0)
    out=out*(1-.6*sh[...,None]);out=out*(1-m)+col*m;al=np.maximum(al,np.maximum(m[...,0],sh*.55*(e>=26)))
# 안쪽 가는 놋쇠 줄
brass(1.7-np.abs(e-23),0,1.6)
def rr(cx,cy,hw,hh,r):
    qx=np.abs(X-cx)-hw+r;qy=np.abs(Y-cy)-hh+r;return -(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)
circ=lambda cx,cy,r:r-np.hypot(X-cx,Y-cy)
L=np.maximum.reduce([rr(36,17,34,15,5),rr(17,36,15,34,5),circ(72,17,13),circ(17,72,13),circ(86,17,6.5),circ(17,86,6.5),circ(37,37,12)])
ex=np.zeros((n,n))
for cx,cy in [(17,17),(52,17),(17,52),(72,17),(17,72)]:ex+=3.4*np.sqrt(np.clip(1-(np.hypot(X-cx,Y-cy)/5.2)**2,0,1))
ex-=1.3*np.exp(-((L-6)/1.1)**2)*(L>2)
brass(L,ex)
save(out,'w_frame.webp',al,92)
# 단추 128x64
def btn(f,base,line,gl):
    H,W=96,192;y,x=np.mgrid[0:H,0:W]+.5;q=np.maximum(np.abs(x-W/2)-W/2+12,0),np.maximum(np.abs(y-H/2)-H/2+12,0);e=12-np.hypot(*q)-np.maximum(np.minimum(np.maximum(np.abs(x-W/2)-W/2+12,np.abs(y-H/2)-H/2+12),0),-99)
    fi=R.random((H,W));h=3*sm(0,5,e)-2.2*sm(8,12,e)+1.2*sm(12,30,e);d,s=lit(h,1.);v=y/H
    c=np.array(base)*(1.25-.62*v)[...,None]*(.9+.12*fi[...,None]);m=(1-sm(7,8.5,e))[...,None];b=np.array(line)*(.3+.95*d[...,None])+np.array([1,.86,.6])*s[...,None]*.5
    c=c+gl*np.exp(-((v-.2)/.1)**2)[...,None]*np.array([1,.95,.85]);c=c*(1-.55*np.exp(-((e-10)/2.2)**2))[...,None];save(c*(1-m)+b*m,f,np.clip(e+.5,0,1),92)
btn('w_btn.webp',[.15,.105,.078],[.50,.37,.19],.03);btn('w_btn2.webp',[.10,.25,.36],[.80,.60,.31],.06)
