# 기술 그림 210개(ui/skills.webp). tools/icon 에서: 1) 게임을 8841 포트로 띄우고 node bake2.js = 게임 모형을 투명 바탕으로 찍어 s/ 에 담음
# 2) python icons.py all = 불·얼음·번개를 셈으로 그려 합쳐 ic/ 에  3) python pack.py = 그림판. 한두 개만 고칠 때는 python icons.py 번호,번호 (번호=직업*30+차례)
# 기술 210개의 그림 짜임. S[직업][번호]=(바탕 원소, 그리는 함수)
from fxlib import *
import sys
pi=math.pi;S={}
def D(c,L):
    assert len(L)==30,(c,len(L));S[c]=L
half=lambda a0,s=1:sm(-.15,.2,s*((X-.5)*math.cos(a0)+(Y-.5)*math.sin(a0)))
tail=sm(.15,-.35,(X-.5)*.707-(Y-.5)*.707)   # 오른쪽 위로 날아가는 것의 꼬리쪽
def fly(n,k,z=.9,L=.4,x=.54,y=.46,fr=.25,**o):return lambda a:a.fimg(n,x,y,z,0,k,-.75,.75,L,fr,.05,1.,part=tail*.8+.2,**o).ember(k,20,(0,.7),(.3,1),9,.9,-.7,.7)
def fan(n,k,num,z,sp,r=.30,cx=.5,cy=.98,base=-pi/2,off=pi/4,**o):
    def f(a):
        L=sorted(range(num),key=lambda i:-abs(i-(num-1)/2))
        for i in L:
            t=(i-(num-1)/2)*sp;an=base+t;a.img(n,cx+math.cos(an)*r*1.6,cy+math.sin(an)*r*1.6,z,an+off,rim=k,rg=.6,**o)
    return f
def many(*fs):
    def f(a):
        for q in fs:q(a)
    return f
im=lambda n,x=.5,y=.5,z=.85,rot=0,**o:(lambda a:a.img(n,x,y,z,rot,**o))
fi=lambda n,x=.5,y=.5,z=.85,rot=0,k='fire',**o:(lambda a:a.fimg(n,x,y,z,rot,k,**o))
M=lambda m,*p,**o:(lambda a:getattr(a,m)(*p,**o))
pas=lambda n,z=.84,rot=0,y=.5,k='brass',x=.5,**o:(lambda a:a.plate(k).dark(.5,.5,.42,.55).img(n,x,y,z,rot,sh=.9,**o))
def shards(k='cold',n=10,r=.33,l=.13,w=.10,x=.5,y=.5,sq=1.,j=.0,a0=0):
    def f(a):
        for i in range(n):
            t=a0+i*2*pi/n+(a.R.random()-.5)*j;q=r*(1+(a.R.random()-.5)*j);a.shard(x+math.cos(t)*q,y+math.sin(t)*q*sq,l*a.R.uniform(.8,1.15),w,math.atan2(math.sin(t)*sq,math.cos(t)),k)
    return f
def rain(k,n,l,w,an,xr=(.0,1),yr=(0,.8)):
    def f(a):
        for i in range(n):a.shard(a.R.uniform(*xr),a.R.uniform(*yr),l*a.R.uniform(.6,1.2),w*a.R.uniform(.7,1.1),an+(a.R.random()-.5)*.2,k)
    return f
def swirl(k,x=.5,y=.5,r=.44,n=3,w=.13,g=1.,sq=1.,tilt=0,dr=.0):
    def f(a):
        for i in range(n):a.arc(x,y,r*(1-dr*i),i*2*pi/n-1.2,i*2*pi/n-1.2+2*pi/n*1.25,k,w,g,sq,tilt)
    return f
def spiral(k,x=.5,y=.5,r=.46,g=1.,turns=2.2,arms=2,sq=1.,w=.42):
    def f(a):
        d=np.hypot(X-x,(Y-y)/sq)/r;an=np.arctan2((Y-y)/sq,X-x);n=nz(a.R,5,5);p=(an/(2*pi)*arms-turns*np.sqrt(np.clip(d,0,3))+n*.55)%1;v=np.clip(1-np.abs(p-.5)/w,0,1)**1.7*np.clip(1.08-d,0,1)**.55*sm(.03,.22,d)*(.45+.9*nz(a.R,9,3));a.add(np.clip(v,0,1),k,g).add(G(v.astype(np.float32),7)*.6,k,g*.5)
    return f
def tornado(k,x=.5,y0=.10,y1=.92,w0=.36,w1=.05,g=1.,sm_=(.22,.21,.2)):
    def f(a):
        t=np.clip((Y-y0)/(y1-y0),0,1);cx=x+.05*np.sin(t*7+1)*(1-t*.4);w=w0*(1-t)**1.25+w1;u=(X-cx)/w;ins=(np.abs(u)<1)*sm(y0-.04,y0+.05,Y+.03*u*u)*sm(y1+.03,y1-.02,Y);z=np.sqrt(np.clip(1-u*u,0,1));n=nz(a.R,6,4);b=np.sin((t*15+np.arcsin(np.clip(u,-1,1))*.9+n*.55+u*.35)*2*pi*.45)*.5+.5;l=np.clip(.35+.65*(-u*.6+z*.55),.12,1.2)*(.40+.85*b);al=(ins*(.35+.62*sm(0,.5,z))*(.6+.5*b))[...,None].clip(0,1);a.c=a.c*(1-.6*np.clip(G(ins.astype(np.float32),9),0,1))[...,None];a.c=a.c*(1-al)+np.array(sm_,np.float32)*3.2*l[...,None]*al;a.add(np.clip(ins*(1-z)**1.6*.55*b+ins*b**6*.32,0,1),k,g);a.last=ins.astype(np.float32)
        for q in range(3):a.arc(x,y1-.02,w1*2+.10+q*.05,-pi*.1,pi*1.1,'dust',.03,.35,.28)
    return f
def claws(k,n=4,g=1.,x=.5,y=.5,L=.42,an=-.95,sp=.15,w=.052):
    def f(a):
        c,q=math.cos(an),math.sin(an)
        for i in range(n):
            o=(i-(n-1)/2)*sp;px=x-q*o;py=y+c*o;u=(X-px)*c+(Y-py)*q;v=-(X-px)*q+(Y-py)*c-.10*(u/L)**2*1.0;l=L*(1-.18*abs(i-(n-1)/2)/max(1,n/2));t=np.clip(1-(u/l)**2,0,1);r=(nz(a.R,14,2)-.5)*.014;W=w*t**.8+1e-4;d=np.abs(v+r)/W;core=np.clip(1.15-d,0,1)*(np.abs(u)<l);a.c=a.c*(1-.8*np.clip(G((d<1.5).astype(np.float32)*(np.abs(u)<l),3),0,1))[...,None];a.add(np.clip(core**1.3,0,1),k,g).add(np.clip(G(core.astype(np.float32),7)*1.4,0,.7),k,g*.7)
    return f
def cone(k,x=.02,y=.62,an=-.25,sp=.42,L=1.05,g=1.):
    def f(a):
        dx,dy=X-x,Y-y;d=np.hypot(dx,dy)/L;t=np.abs((np.arctan2(dy,dx)-an))/sp;n=nz(a.R,4,5);n2=nz(a.R,9,4);v=np.clip(1-t*(.8+.6*n),0,1)**.8*np.clip(1.12-d*(.75+.5*n2),0,1)**.8*(.5+.8*n2);a.add(np.clip(v*1.15,0,1),k,g).add(G(v.astype(np.float32),10)*.6,k,g*.6)
    return f
def wall(k,y=.95,h=.75,g=1.,n=0):
    def f(a):
        t=(y-Y)/h;b=nz(a.R,5,5);q=nz(a.R,8,4);c=.62+.38*np.sin(X*17+b*4+n);v=np.clip(1-np.maximum(t,0)/(c*(.45+.8*b)),0,1)**.95*(.55+.75*q)*np.clip(1+t*3.5,0,1);a.add(np.clip(v,0,1),k,g).add(G(v.astype(np.float32),11)*.6,k,g*.6)
    return f
def ballf(k,x,y,r,dx,dy,L=.55,g=1.):
    def f(a):
        m=(np.hypot(X-x,Y-y)<r*.92).astype(np.float32);a.flow(m,k,dx,dy,L,g,.07,wid=.3);a.ember(k,26,(0,1),(0,1),9,g,dx,dy);d=np.hypot(X-x,Y-y)/r;n=nz(a.R,7,5);v=np.clip(1.25-d,0,1)*(.42+.8*n);v=np.where(d<1.1,v,0);a.add(np.clip(v,0,1),k,g).add(np.clip(1-d*.6,0,1)**2*.5,k,g)
    return f
def heartpulse(k):return M('rays',.5,.5,k,14,.6,.05,.7)
def cloud(y=.27,c=(.20,.21,.30)):return many(M('smoke',.32,y+.03,.34,.17,c,1),M('smoke',.68,y,.36,.19,c,1),M('smoke',.5,y-.05,.40,.17,tuple(v*1.35 for v in c),1))
def lotc(x,y):   # 연밥
    def f(a):
        d=np.hypot((X-x)/.19,(Y-y+.018)/.088);m=sm(1.05,.92,d)[...,None];dots=np.clip(np.sin((X-x)*150)*np.sin((Y-y)*260),0,1)
        a.c=a.c*(1-m)+np.stack([1.0-dots*.45,.74-dots*.42,.22-dots*.12],-1).astype(np.float32)*(1.05-.35*np.clip((Y-y)/.09,-1,1))[...,None]*m
    return f
def lotb(x,y):   # 꽃 속을 메우는 뒤쪽 꽃잎 빛
    def f(a):
        d=np.hypot((X-x)/.27,(Y-y)/.12);m=sm(1.05,.85,d)[...,None];s=.75+.25*np.cos(np.arctan2(Y-y+.03,X-x)*16);a.c=a.c*(1-m)+np.stack([.95*s,.66*s,.70*s],-1).astype(np.float32)*m
    return f
def feet(a):   # 불타는 발자국 둘
    for x,y,q in((.68,.36,.85),(.33,.72,1.1)):
        m=np.zeros((N,N),np.float32)
        for ox,oy,rx,ry in((0,-.09,.085,.12),(0,.12,.062,.075),(-.075,-.235,.026,.032),(-.03,-.26,.022,.03),(.012,-.262,.021,.028),(.05,-.245,.019,.026),(.08,-.215,.017,.024)):m=np.maximum(m,sm(1.05,.9,np.hypot((X-x-ox*q)/(rx*q),(Y-y-oy*q)/(ry*q))).astype(np.float32))
        a.c=a.c*(1-.75*np.clip(G(m,3),0,1))[...,None];a.flow(m,'fire',.1,-1,.24,1.1,.05);a.add(m*.8,'fire',.8)
bats=lambda k,pts,r=.075:(lambda a:[a.orb(x,y,r,q) for (x,y),q in zip(pts,k)])
E3=['fire','cold','ltn'];E4=['fire','cold','ltn','pois']
def dbl(n,x,y,z,k,dx=.14,cnt=3,main={},**o):   # 잔상
    def f(a):
        for i in range(cnt,0,-1):a.img(n,x-dx*i,y,z,a=.42/i**.5,mono=1,tint=np.array(RAMP[k][3])*.9,sh=.15,**o)
        a.img(n,x,y,z,rim=k,**main,**o)
    return f
arrT=lambda k,z=.92:fly('arw',k,z)
D(0,[
('mag',many(fly('arw','mag',.95,.5),M('ring',.70,.30,.15,'mag',.012,.8))),
('fire',fly('arw','fire',.95,.55)),
('cold',many(fly('arw','cold',.95,.45),lambda a:[a.shard(x,y,.09,.06,t) for x,y,t in((.22,.42,2.6),(.36,.80,2.2),(.60,.68,2.4),(.42,.26,2.7))])),
('gold',many(M('glow',.5,.95,.7,'gold',.7),fan('arw','gold',5,.62,.33,.31,.5,.94))),
('fire',many(M('boom',.66,.36,.42,'fire'),im('arw',.36,.66,.78,rim='fire'))),
('cold',many(M('glow',.70,.30,.4,'cold',.8),im('arw',.42,.58,.9,rim='cold'),lambda a:[a.shard(.71+math.cos(t)*.09,.29+math.sin(t)*.09,.20,.13,t) for t in(2.6,-2.6,1.6,-.1,-1.5,-.785)])),
('gold',many(M('arc',.55,.60,.34,1.6,-1.0,'gold',.09,1.2),fly('arw','gold',.62,.28,.66,.30),M('ring',.22,.80,.09,'gold',.012),M('glow',.22,.80,.14,'gold',.8))),
('gold',many(im('bow',.42,.58,1.1,rim='gold',tint=(2.0,1.7,1.4),rg=1.2),lambda a:[a.fimg('arw',.60+o,.40+o,.62,0,'gold',-.7,.7,.3,0,.02) for o in(-.15,.15,0)])),
('fire',many(M('ground',.70,'fire'),wall('fire',.90,.45,.9),im('arwv',.5,.43,.86,rim='fire'),wall('fire',1.0,.30,.9),M('ring',.5,.84,.36,'fire',.03,.9,.30))),
('cold',many(M('boom',.5,.5,.38,'cold',.7),shards('cold',11,.33,.16,.12,j=.25),im('arw',.5,.5,.72,rim='cold'))),
('gold',many(im('h0eye',.44,.54,1.12,con=1.35,tint=(1.05,.85,.62),sh=0),M('glow',.545,.515,.15,'gold',1.1),M('rays',.545,.515,'gold',14,.46,.06,1.),M('ring',.545,.515,.20,'gold',.014,1.,1.,.2))),
('red',many(pas('heart',.70,k='dark'),lambda a:a.img('arw',.52,.48,.98,rim='red'),M('glow',.5,.5,.2,'red',.7))),
('wind',dbl('h0spr',.62,.52,.98,'wind',.15,3)),
('cold',many(lambda a:[a.ring(.92,.5,r,'cold',.022,.9-r*.6,1.,.7,(pi*.62,pi*1.38)) for r in(.30,.45,.60,.75)],im('arw',.44,.56,.70,pi/4,rim='cold',flip=1),M('ember','cold',20))),
('gold',many(im('buck',.37,.58,.68,rim='gold'),M('boom',.60,.42,.20,'gold',.9),im('arw',.76,.30,.58,-.5,rim='gold'),M('arc',.52,.40,.30,-1.7,.2,'gold',.06,.8))),
('phys',many(pas('tgt',.70,k='dark'),lambda a:a.img('arw',.40,.60,.80,rim='gold'),M('glow',.5,.5,.14,'gold',.7))),
('cold',many(im('h0idle',.33,.52,.94,a=.5,mono=1,tint=(.5,1.2,2.2)),im('h0idle',.62,.52,.98,a=.85,mono=.75,tint=(.7,1.5,2.4),rim='cold'),M('smoke',.5,.95,.5,.16,(.25,.5,.8),.6),M('ember','cold',20))),
('wind',many(swirl('wind',.5,.56,.44,3,.12,1.,.62,-.35),im('h0run',.5,.5,.96,rim='wind'),M('arc',.5,.62,.42,.1,2.4,'wind',.09,1.,.45,-.3))),
('gold',many(M('rays',.5,.36,'gold',18,.75,.07,.9),M('ring',.5,.30,.24,'gold',.016,1.,1,.2),im('h0idle',.5,.54,1.,mono=.25,tint=(1.35,1.2,1.0),rim='gold',rg=1.1),M('arc',.5,.5,.40,2.2,4.4,'white',.08,.7,1,.3),M('ember','gold',24))),
('phys',many(im('kite2',.62,.52,.92),M('crack','gold',7,.60,.48,.26,1.,3),fly('arw','gold',1.0,.3,.50,.50))),
('phys',many(lambda a:[a.fimg('spear',.56+o,.44+o*.9,.80,0,'white',-.75,.75,.5,0,.03,.8,part=tail) for o in(-.22,.22,0)])),
('ltn',many(im('spear',.46,.54,.98,rim='ltn'),M('bolt',.80,.16,.30,.86,'ltn',4),M('bolt',.86,.12,.98,.62,'ltn',4),M('glow',.82,.16,.26,'ltn',.9))),
('pois',many(M('smoke',.34,.62,.42,.36,(.12,.42,.05),.95),fly('jav','pois',.95,.5))),
('red',many(M('boom',.76,.22,.40,'red',1.),im('spear',.45,.56,1.06,rim='red'),M('rays',.78,.22,'white',8,.34,.05,.9))),
('ltn',many(M('bolt',.98,.02,.02,.98,'ltn',11,1.,.07,6),im('jav',.60,.40,.72,rim='ltn'))),
('ltn',many(im('tri',.44,.56,.94,rim='ltn'),lambda a:[a.bolt(x,y,u,v,'ltn',4) for x,y,u,v in((.45,.16,.62,-.02),(.80,.20,1.0,.02),(.86,.52,1.02,.72),(.8,.2,.98,.40))])),
('pois',many(M('ground',.72,'pois'),M('smoke',.5,.72,.5,.26,(.14,.48,.05),1),im('javv',.5,.42,.94,rim='pois'),M('smoke',.28,.80,.28,.17,(.20,.62,.08),1),M('smoke',.74,.82,.28,.16,(.18,.56,.07),1),M('ring',.5,.85,.4,'pois',.025,.8,.28))),
('phys',many(M('glow',.5,.5,.5,'gold',.5),lambda a:[a.img('spear',.5+math.cos(t)*.29,.5+math.sin(t)*.29,.44,t+pi/4,rim='gold') for t in np.arange(8)*pi/4],swirl('gold',.5,.5,.24,4,.06,.9))),
('ltn',many(im('spearl',.38,.62,.80,rim='ltn'),lambda a:[a.bolt(*p,'ltn',5,1.,.10,2) for p in((.66,.32,.92,.14),(.92,.14,.84,.55),(.84,.55,.58,.86))],lambda a:[a.glow(x,y,.13,'ltn',1.) for x,y in((.66,.32),(.92,.14),(.84,.55),(.58,.86))])),
('ltn',many(M('ground',.76,'ltn'),im('javv',.5,.40,.88,rim='ltn'),lambda a:[a.bolt(.5,.74,.5+math.cos(t)*.52,.74+math.sin(t)*.44,'ltn',4,1.,.12,2) for t in(-2.9,-2.3,-.85,-.25,.35,2.8)],M('glow',.5,.74,.28,'ltn',1.))),
])
D(1,[
('fire',many(claws('fire',3,.7,.5,.5,.55,-.95,.24,.05),im('tigerh',.52,.55,1.02,rim='fire'))),
('gold',many(im('kickA',.52,.56,1.14,rim='gold',flip=1),M('arc',.42,.56,.44,-1.4,.45,'gold',.13),M('boom',.90,.40,.17,'gold',.9))),
('fire',many(fi('fist',.5,.54,.98,0,'fire',dx=.3,dy=-1,L=.4,front=.55,flip=1))),
('white',many(im('claw',.50,.50,.86,rim='white'),im('claw',.50,.50,.86,flip=1,rim='white'),M('arc',.5,.62,.44,-2.7,-1.2,'white',.09),M('arc',.5,.62,.44,-1.9,-.4,'white',.09))),
('mag',many(im('cobra',.5,.54,1.0,mono=.55,tint=(.95,.65,1.5),rim='mag',rg=1.1),M('ember','mag',16))),
('ltn',many(im('clawl',.46,.54,.98,rim='ltn'),lambda a:[a.bolt(*p,'ltn',4,1.,.12,2) for p in((.50,.18,.72,-.02),(.78,.12,1.,.20),(.88,.34,1.,.60),(.3,.75,.05,.95))])),
('fire',many(M('fring',.5,.6,.36,'fire',.18,.03,1.,.7),im('kickB',.5,.5,1.1,rim='fire'),M('arc',.5,.62,.44,-.2,2.6,'fire',.15,1.,.6))),
('cold',many(fi('clawi',.46,.54,.96,0,'cold',L=.22,front=.3),lambda a:[a.shard(x,y,.13,.10,t) for x,y,t in((.30,.28,-2.2),(.86,.66,.5),(.62,.86,1.2),(.14,.60,2.9))])),
('gold',many(im('snc',.62,.40,.95,mono=.5,tint=(1.7,1.2,.5),a=.85,rim='gold'),fi('kickM',.42,.62,1.05,.35,'gold',dx=.8,dy=-.4,L=.3,flip=1,front=.1))),
('fire',many(M('rays',.5,.5,'fire',16,.6,.06,.7),lambda a:a.fimg('bdh',.5,.56,1.05,0,'fire',0,-1,.34,.3,.06,1.,mono=.9,tint=(2.6,.95,.22),rg=1.2,sx=1.0),lambda a:a.flow((np.hypot((X-.5)/.8,Y-.70)<.06).astype(np.float32),'fire',0,1,.34,1.))),
('phys',pas('claw',.80)),
('mag',many(M('ring',.36,.40,.20,'mag',.02),M('ring',.36,.40,.30,'mag',.016,.7),im('i:w_mace2',.54,.56,.92,flip=1,mono=.9,tint=(1.1,.7,1.9),a=.88,rim='mag',rg=1.2),M('boom',.32,.34,.22,'mag',.8))),
('gold',many(lambda a:[a.pl([(0,y),(.7,y)],2) is None or a.add(np.clip(G(a.pl([(0.,y),(x,y)],3,1),1.2),0,1)*(X/x).clip(0,1),'gold',.8) for y,x in((.24,.62),(.36,.5),(.48,.46),(.62,.42),(.76,.38))],im('h1spr',.58,.5,1.02,rim='gold',rg=1.2),M('smoke',.2,.90,.3,.10,(.35,.3,.22),.6))),
('white',many(im('knife',.5,.5,.90,rim='white'),im('knife',.5,.5,.90,flip=1,rim='white'),M('boom',.5,.44,.25,'gold',1.))),
('night',many(M('glow',.5,.40,.42,'white',.75,1.1),im('grimh',.5,.60,.96,tint=(.05,.05,.09),sh=.5,rim='mag',rg=.5),M('smoke',.2,.72,.38,.34,(.028,.025,.045),1),M('smoke',.82,.74,.38,.34,(.028,.025,.045),1))),
('white',many(im('h1sh',.52,.5,1.0,fade=('x',.30,.75),mono=.4,tint=(1.1,1.25,1.6),rim='white',rg=1.1),M('smoke',.26,.55,.34,.42,(.30,.34,.44),.75),M('smoke',.40,.88,.45,.18,(.34,.38,.48),.7))),
('mag',many(M('glow',.5,.45,.5,'mag',.7),im('h1sh',.5,.52,1.02,tint=(.035,.02,.06),rim='mag',rg=1.6,sh=.2),M('smoke',.5,.95,.5,.16,(.07,.03,.12),.9),M('glow',.455,.20,.035,'mag',1.3))),
('mag',many(im('h1face',.46,.60,.98,rim='mag',tint=(.9,.75,1.15)),lambda a:[a.ring(.44,.26,r,'mag',.016,1.1-r,1.,.7) for r in(.13,.24,.36,.48)],M('boom',.44,.24,.17,'mag',1.1))),
('pois',many(fi('knifep',.5,.44,.94,0,'pois',dx=.05,dy=1,L=.36,front=.55),lambda a:[a.orb(x,y,r,'pois') for x,y,r in((.40,.78,.055),(.62,.66,.045),(.52,.92,.04))])),
('red',many(M('glow',.5,.42,.55,'red',.9),M('ring',.5,.42,.40,'red',.02,.8),im('grimh',.5,.58,1.0,tint=(.05,.012,.014),rim='red',rg=1.7,sh=.2),M('smoke',.5,.98,.55,.16,(.10,.01,.012),.9))),
('fire',many(fi('bomb',.48,.56,.86,0,'fire',L=.18,front=.12),M('boom',.68,.15,.17,'fire',1.1),M('ember','fire',26))),
('ltn',many(M('ground',.40,'ltn'),lambda a:[a.bolt(.5+(i-2)*.12,.34,.5+(i-2)*.32,1.,'ltn',4,.9,.05,1) for i in range(5)],lambda a:[a.bolt(.0,y,1.,y,'ltn',4,.9,.03,1) for y in(.40,.56,.80)],M('glow',.5,.6,.5,'ltn',.5))),
('white',many(swirl('white',.5,.5,.47,4,.10,1.),lambda a:[a.img('knifev',.5+math.cos(t-pi/2)*.21,.5+math.sin(t-pi/2)*.21,.46,t+.35,rim='white') for t in np.arange(4)*pi/2],M('orb',.5,.5,.075,'gold'))),
('ltn',many(M('ground',.70,'ltn'),im('trap',.5,.74,.74,rim='ltn'),lambda a:[a.bolt(.5,.60,.5+math.cos(t)*.55,.60+math.sin(t)*.55,'ltn',3.4,1.,.14,1) for t in(-2.8,-2.2,-1.57,-.95,-.35)],M('glow',.5,.6,.2,'ltn'))),
('fire',many(M('ground',.62,'fire'),wall('fire',.72,.55),im('trap',.5,.76,.74,rim='fire'),wall('fire',1.02,.26,.9,2))),
('white',many(lambda a:[a.fimg('knife',.60+o,.44+o,.62-abs(o)*.4,0,'white',-.75,.75,.6,0,.02,.9,part=tail*.6+.4) for o in(-.26,.26,0)])),
('ltn',many(M('ground',.72,'ltn'),im('trap',.5,.80,.68,rim='ltn'),M('bolt',.5,.64,.52,.0,'ltn',9,1.,.10,7),M('glow',.5,.62,.22,'ltn'),M('ring',.5,.80,.42,'ltn',.02,.8,.28))),
('fire',many(M('ground',.72,'fire'),cone('fire',.26,.66,-.45,.55,1.15,1.2),im('trap',.36,.76,.68,rim='fire'),M('glow',.38,.62,.16,'fire'))),
('red',many(M('boom',.5,.36,.48,'fire',.9),im('bones',.5,.32,.60,rim='red'),M('ground',.74,'red'),im('trap',.5,.80,.66,rim='fire'),M('bolt',.30,.70,.06,.22,'ltn',4),M('bolt',.70,.70,.94,.22,'ltn',4))),
('white',many(M('orb',.5,.5,.13,'cold'),M('ring',.5,.5,.32,'white',.03,.7),lambda a:[a.img('knifev',.5+math.cos(t)*.33,.5+math.sin(t)*.33,.36,t+pi*.80,rim='white') for t in np.arange(8)*pi/4])),
])
D(2,[
('fire',many(im('h2bust',.36,.56,1.0,rim='fire'),lambda a:[a.ring(.42,.60,r,'fire',.026,1.1-r*.5,1.,.5,(-.75,.55)) for r in(.26,.38,.50)])),
('red',many(M('smoke',.3,.85,.4,.2,(.10,.22,.06),.8),im('i:p_hp',.5,.54,.86,rim='red',rg=1.1),M('glow',.5,.62,.3,'red',.5),lambda a:[a.shard(x,y,.12,.13,t,'bone') if 0 else a.ember('green',8,(.1,.9),(.6,1),5) for x,y,t in((.2,.8,2.5),)])),
('red',many(im('vaulth',.5,.56,1.0,rim='red',rg=1.1),M('glow',.40,.44,.05,'gold',1.2),M('ember','red',16))),
('gold',many(im('horn',.44,.56,1.,rim='gold'),lambda a:[a.ring(.78,.24,r,'gold',.018,1.,1.,.4,(-1.75,.25)) for r in(.13,.21,.29)])),
('gold',many(M('glow',.5,.6,.5,'gold',.8),im('i:cube',.5,.66,.70,rim='gold'),im('i:j_ring',.30,.28,.34,-.3,rim='gold'),im('i:g_saph',.52,.20,.24,.2,rim='cold'),im('i:g_ruby',.74,.28,.26,.2,rim='red'),M('ember','gold',22))),
('red',many(M('rays',.46,.55,'red',16,.65,.07,.9),im('gong',.5,.52,.96,rim='red'),lambda a:[a.ring(.48,.54,r,'red',.016,.9) for r in(.40,.48)])),
('gold',many(M('rays',.45,.4,'gold',14,.8,.06,.8),im('flag',.5,.52,1.04,rim='gold'))),
('mag',many(M('rays',.5,.3,'mag',10,.7,.06,.7),fi('totem',.5,.52,1.02,0,'mag',L=.25,front=.35,tint=(1.0,.75,.7),sx=1.2),M('glow',.44,.22,.05,'red',1.2),M('glow',.57,.22,.05,'red',1.2))),
('white',many(M('boom',.5,.5,.50,'white',.7,18),lambda a:[a.bolt(.5,.5,.5+math.cos(t)*.62,.5+math.sin(t)*.62,'ltn',4,1.,.1,2) for t in(-2.5,-.7,.7,2.5)],im('drum',.5,.52,.74,rim='white'))),
('gold',many(M('rays',.5,.45,'gold',20,.75,.07,1.1),M('ring',.5,.45,.40,'gold',.014,1.,1,.2),im('i:a_helm',.5,.52,1.0,rim='gold',rg=1.1))),
('phys',pas('sword_f',.92)),('phys',pas('axe',.84)),('phys',pas('mace',.84)),('phys',pas('pole',.86)),
('phys',many(pas('i:w_throw',.76,.6),M('arc',.5,.5,.42,-2.9,-.9,'gold',.09,.9),M('arc',.5,.5,.42,.2,2.2,'gold',.09,.9))),('phys',pas('spear',.88)),
('green',many(M('plate','dark'),lambda a:[a.arc(.42,y,.44,2.4,3.9,'green',.05,.9,.35) for y in(.34,.54,.74)],im('h2run',.54,.50,.98,rim='green'),M('glow',.56,.36,.16,'green',.9))),
('phys',many(pas('h2bust',.98,y=.56,k='steel',mono=1,tint=(.95,1.05,1.2),con=1.6))),
('wind',many(pas('i:a_boot2',.72,.1,x=.56,k='brass'),lambda a:[a.arc(.60,y,.42,2.4,3.9,'wind',.06,1.,.35) for y in(.36,.54,.72)])),
('phys',many(pas('i:a_kite',.74,k='dark'),bats(E4,((.20,.24),(.80,.24),(.20,.76),(.80,.76)),.105))),
('gold',many(M('boom',.30,.30,.36,'gold',1.),im('i:w_mace2',.60,.62,.94,flip=1,rim='gold'))),
('dust',many(M('ground',.78),im('h2jump',.5,.42,.96,rim='gold'),M('ring',.5,.86,.36,'dust',.05,1.3,.26,.9),M('smoke',.2,.86,.24,.10,(.34,.27,.19),.9),M('smoke',.8,.86,.24,.10,(.34,.27,.19),.9),M('arc',.46,.62,.42,2.6,4.6,'white',.08,.8))),
('white',many(im('sword_f',.5,.5,1.,rim='white'),im('sword_f',.5,.5,1.,flip=1,rim='white'),M('arc',.5,.72,.52,-2.8,-1.3,'white',.12,1.1),M('arc',.5,.72,.52,-1.85,-.35,'white',.12,1.1))),
('gold',many(im('mace',.42,.64,.86,rim='gold'),M('boom',.70,.36,.22,'gold',.9),M('ring',.62,.30,.30,'gold',.016,.9,.38),lambda a:[a.shard(.62+.30*math.cos(t),.30+.115*math.sin(t),.06,.09,t,'gold') for t in np.arange(5)*1.257])),
('phys',many(lambda a:[a.fimg('i:w_throw',x,y,.66,r,'white',-.8,.5,.3,0,.02,.7) for x,y,r in((.36,.34,.9),(.64,.64,.5))],M('arc',.36,.34,.30,-1.6,.8,'white',.08),M('arc',.64,.64,.30,-1.6,.8,'white',.08))),
('dust',many(M('ground',.62),M('crack','fire',9,.5,.80,.52,.36,5),im('axe',.5,.42,.92,pi*.75,rim='gold'),M('boom',.5,.86,.20,'gold',.6),lambda a:[a.shard(x,y,.09,.12,t,'bone',.9,.5) for x,y,t in((.18,.60,-2.3),(.84,.58,-.8),(.30,.50,-1.9),(.72,.46,-1.2))])),
('gold',many(M('glow',.5,.5,.5,'gold',.8),M('ring',.5,.5,.38,'gold',.022,1.,1.,.2),im('swordv',.5,.5,1.02,rim='gold',rg=1.1,sx=1.5))),
('red',many(lambda a:[a.arc(.5,.5,.46-.09*i,-2.6+i*1.4,-.9+i*1.4,'red',.13,1.1) for i in range(4)],im('axe',.5,.5,.76,rim='red'),im('axe',.5,.5,.76,flip=1,rim='red'))),
('wind',many(spiral('wind',.5,.52,.54,1.,1.5,3,.8),im('h2sw',.5,.50,.86,rim='white',mono=.5),M('arc',.5,.58,.46,-.3,3.0,'white',.13,1.,.55))),
('red',many(fi('minoh',.5,.56,1.0,0,'red',L=.30,front=.25,tint=(1.0,.5,.45),con=1.5),M('glow',.42,.50,.06,'gold',1.1))),
])
D(3,[
('fire',many(M('ground',.62,'fire'),lambda a:[a.flow((np.hypot((X-x)/1.5,(Y-y))<r).astype(np.float32),'fire',.25,-1,h,1.1,.07) for x,y,r,h in((.24,.68,.065,.45),(.74,.62,.06,.42),(.48,.86,.09,.62))])),
('fire',many(ballf('fire',.56,.52,.33,-.85,-.35,.5,.8),im('rock',.56,.54,.72,.5,tint=(.42,.26,.20),rim='fire',rg=1.2),lambda a:a.crack('fire',6,.54,.54,.30,.85,4,1.2))),
('cold',many(cone('cold',.0,.72,-.42,.44,1.25,.9),lambda a:[a.shard(x,y,l,.09,-.42+t) for x,y,l,t in((.46,.52,.13,.0),(.68,.34,.16,-.1),(.72,.60,.12,.25),(.88,.18,.14,-.2),(.90,.48,.12,.1),(.52,.30,.09,-.35))])),
('fire',many(M('ground',.14,'fire'),M('crack','fire',9,.5,.56,.62,.72,15,1.2),wall('fire',.66,.40,.6))),
('wind',many(M('fring',.5,.70,.40,'fire',.05,.02,.9,.32),im('i:a_plate',.5,.50,.86,rim='wind'),M('ring',.5,.44,.43,'cold',.025,1.,.32),M('ring',.5,.24,.36,'ltn',.02,1.,.30),swirl('wind',.5,.52,.48,2,.08,.9,.6,.5))),
('wind',many(M('ground',.80,'phys',.8),tornado('wind',.24,.24,.86,.20,.03),tornado('wind',.76,.20,.84,.20,.03),tornado('wind',.5,.12,.96,.25,.035))),
('fire',many(M('boom',.5,.30,.42,'fire'),lambda a:(lambda m,l:setattr(a,'c',a.c*(1-m)+np.array((.085,.055,.045),np.float32)*l*m))(sm(-.02,.02,(Y-.42)-np.abs(X-.5)*(.95+.25*np.sin(X*40)*.3)+(nz(a.R,8,4)-.5)*.09)[...,None],(.3+1.5*nz(a.R,9,4)*np.clip(1.15-X*.9,.25,1))[...,None]),lambda a:[a.add(np.clip(G(a.pl(a.zig(.5,.42,x,1.,.10,5),9,5),1.3),0,1),'fire',1.1) for x in(.22,.52,.84)],lambda a:[a.orb(x,y,r,'fire') for x,y,r in((.22,.24,.05),(.80,.20,.06),(.66,.08,.04))])),
('dust',many(M('ground',.82,'phys',.8),tornado('wind',.5,.03,.97,.46,.06,.9,(.24,.22,.19)),lambda a:[a.shard(x,y,.05,.14,t,'bone',.9,.5) for x,y,t in((.16,.5,.4),(.84,.62,2.),(.24,.80,1.2),(.80,.30,.9))])),
('fire',many(lambda a:[ballf('fire',x,y,r,.55,-.85,.5)(a) for x,y,r in((.24,.36,.085),(.80,.44,.10),(.46,.74,.15))],M('ground',.90,'fire'),M('ring',.46,.93,.3,'fire',.03,.8,.2))),
('cold',many(spiral('cold',.5,.5,.66,1.3,1.7,3,1.,.46),spiral('white',.5,.5,.62,.5,1.7,3),M('dark',.5,.5,.12,.9),M('ember','white',30))),
('white',many(M('glow',.70,.26,.30,'white',1.,.6),im('wolfh',.54,.56,1.06,rim='white'))),
('gold',many(M('plate','brass'),M('dark',.5,.5,.42,.35),lambda a:[(lambda d:(setattr(a,'c',a.c*(1-.85*sm(1.25,1.,d))[...,None]),a.add(np.clip(1.1-d,0,1)**.5*(.55+.35*nz(a.R,6,3))*(d<1.05),'gold',.85)))(np.hypot((X-x)/w,(Y-y)/h)) for x,y,w,h in((.5,.62,.165,.135),(.30,.44,.070,.095),(.43,.31,.070,.10),(.57,.31,.070,.10),(.70,.44,.070,.095))])),
('fire',many(im('bearh',.5,.56,1.02,rim='gold'))),
('red',many(im('wolfhr',.52,.56,.98,rim='red',tint=(1.15,.8,.75)),claws('red',3,1.,.38,.55,.46,-.95,.16,.045))),
('gold',many(im('bearw',.60,.50,1.0,rim='gold',flip=1),claws('white',4,1.,.42,.55,.46,-1.05,.15,.05))),
('pois',many(im('wolfhp',.55,.53,1.06,rim='pois'),lambda a:a.flow((np.hypot(X-.30,(Y-.66)*1.2)<.09).astype(np.float32),'pois',-.1,1,.35,1.),M('smoke',.3,.92,.4,.14,(.16,.5,.06),.9))),
('fire',many(claws('fire',4,1.15,.5,.5,.52,-1.0,.19,.075),lambda a:a.flow(G((a.c.max(-1)>1.4).astype(np.float32),1),'fire',.1,-1,.25,.6),M('ember','fire',26))),
('red',many(im('samdu',.5,.62,.01),lambda a:[a.shard(x,y,l,.20,t,'bone') for x,y,l,t in((.18,.22,.22,pi/2),(.36,.16,.15,pi/2),(.52,.15,.13,pi/2),(.68,.16,.15,pi/2),(.86,.22,.22,pi/2),(.24,.82,.20,-pi/2),(.42,.88,.13,-pi/2),(.58,.88,.13,-pi/2),(.77,.82,.20,-pi/2))],lambda a:a.flow((np.hypot((X-.5)/2.4,Y-.52)<.10).astype(np.float32),'red',0,1,.25,.8),M('glow',.5,.5,.3,'red',.8))),
('dust',many(M('ground',.48),M('crack','gold',9,.5,.76,.6,.40,6),im('bearw',.5,.42,.80,rim='gold'),lambda a:[a.ring(.5,.80,r,'dust',.03,1.2,.30,.8) for r in(.32,.46)],lambda a:[a.shard(x,y,.08,.13,t,'bone',.9,.45) for x,y,t in((.12,.56,-2.2),(.90,.54,-.9),(.24,.44,-1.9))])),
('fire',many(im('samdu',.5,.56,1.0,rim='red',rg=1.1),M('ember','red',18))),
('night',many(M('glow',.55,.36,.40,'cold',.6),im('bdc',.5,.52,1.06,rim='cold',tint=(.42,.46,.62),mono=.7,rg=1.2))),
('pois',many(im('vine',.5,.52,1.0,rim='pois',tint=(.62,1.15,.42),mono=.5),M('smoke',.5,.93,.5,.12,(.14,.5,.05),.7))),
('green',many(M('rays',.5,.35,'green',12,.7,.07,.7),im('jangsh',.5,.56,1.0,rim='green',tint=(.75,1.25,.6)),M('ember','green',20))),
('cold',many(M('glow',.5,.5,.55,'cold',.5),im('wolf',.5,.52,1.0,rim='cold',rg=1.2,tint=(.85,1.2,1.7),a=.92),M('smoke',.5,.95,.5,.11,(.3,.5,.75),.6))),
('red',many(im('vine',.5,.42,.92,rim='red',tint=(1.2,.75,.55)),im('bones',.5,.82,.52,rim='red'))),
('fire',many(M('rays',.5,.5,'fire',14,.65,.06,.7),fi('heart',.5,.55,.74,0,'fire',L=.42,front=.5))),
('phys',many(M('glow',.5,.45,.5,'red',.45),im('wolfd',.5,.52,1.04,rim='red',tint=(.6,.55,.6)),M('glow',.17,.33,.035,'red',1.2))),
('gold',many(M('glow',.5,.32,.42,'gold',1.1,1.),M('rays',.5,.32,'gold',18,.75,.07,1.),im('vineh',.5,.60,.92,rim='gold',tint=(1.7,1.35,.35),mono=.6))),
('mag',many(M('glow',.5,.5,.3,'mag',1.),im('thorn',.5,.5,.98,rim='mag'),M('orb',.5,.5,.16,'mag'))),
('phys',many(M('glow',.5,.4,.5,'gold',.35),im('bear',.5,.52,1.04,rim='gold'))),
])
sk=lambda k,z=.86,y=.5,**o:im('bones',.5,y,z,rim=k,**o)
D(4,[
('red',many(M('rays',.5,.5,'red',14,.7,.08,.9),im('i:a_nhead',.5,.54,.90,mono=.9,tint=(2.2,.35,.28),rim='red',rg=1.2))),
('night',many(im('h0eye',.44,.54,1.12,mono=.9,tint=(.62,.6,.85),sh=0,con=1.4),M('dark',.545,.50,.13,1.),M('smoke',.40,.24,.55,.17,(.02,.018,.035),1),M('smoke',.62,.80,.55,.19,(.02,.018,.035),1),M('smoke',.55,.50,.17,.07,(.012,.01,.02),1))),
('dust',many(im('sword_f',.36,.64,.70,rim='dust',tint=(.8,.62,.45)),lambda a:[a.shard(x,y,l,.22,t,'steel',.95,.6) for x,y,l,t in((.66,.38,.11,-.4),(.78,.22,.13,-1.2),(.84,.44,.07,.4),(.60,.20,.06,-2.))],M('smoke',.62,.84,.40,.16,(.30,.22,.14),.8),M('ember','dust',30,(.4,.95),(.2,.9),6,1.,0,1))),
('white',many(im('thorn',.5,.5,1.02,rim='white'),lambda a:[a.img('knifev',.5+math.cos(t)*.28,.5+math.sin(t)*.28,.32,t-pi/2,rim='white') for t in np.arange(6)*pi/3+pi/6],M('glow',.5,.5,.14,'red',1.2))),
('gold',many(M('rays',.5,.4,'fire',12,.7,.09,.6),im('ghosth',.5,.53,1.05,rim='fire',tint=(1.0,.78,.6),con=1.5))),
('pink',many(spiral('pink',.5,.46,.62,1.,2.4,1),im('pupp',.5,.58,.88,rim='pink',tint=(1.1,.85,1.0)))),
('red',many(im('heart',.5,.40,.66,rim='red',rg=1.1),lambda a:[a.add(np.clip(G(a.pl(a.zig(x,.62,x+.02,l,.03,4),7,3),1.2)*.62,0,1),'red',1.) for x,l in((.36,.80),(.50,.94),(.63,.84))],lambda a:[a.orb(x,y,r,'red') for x,y,r in((.37,.82,.05),(.52,.93,.06),(.65,.85,.045))])),
('gold',many(sk('gold',.80,.52),M('ring',.5,.5,.40,'red',.018,1.2,1.,.15),lambda a:[a.add(np.clip(G(a.pl([(.5+math.cos(t)*.30,.5+math.sin(t)*.30),(.5+math.cos(t)*.50,.5+math.sin(t)*.50)],6,3),.8),0,1),'red',1.2) for t in np.arange(4)*pi/2])),
('dust',many(M('glow',.5,.5,.45,'gold',.35),im('hour',.5,.5,.98,.05,rim='dust'))),
('mag',many(im('i:a_kite',.5,.5,.90,mono=.8,tint=(1.1,.75,1.6),rim='mag'),M('crack','mag',8,.52,.46,.36,1.,6,1.2),bats(E4,((.14,.18),(.86,.18),(.14,.82),(.86,.82)),.08))),
('cold',many(M('glow',.5,.92,.5,'cold',.6),fan('tooth','cold',5,.46,.42,.32,.5,1.0,-pi/2,pi*.44,tint=(1.,.95,.82)))),
('white',many(M('ring',.5,.60,.44,'cold',.03,.9,.34),im('skelt',.5,.55,1.0,rim='cold'),lambda a:[a.img('bone',x,y,.34,r,rim='cold') for x,y,r in((.13,.72,.5),(.87,.70,-.4),(.5,.90,.75))])),
('pois',many(M('smoke',.6,.4,.4,.35,(.12,.42,.05),.9),fi('knifep',.5,.5,.96,0,'pois',dx=-.4,dy=.6,L=.28,front=.4))),
('red',many(M('boom',.5,.5,.52,'fire',1.),im('bones',.5,.5,.66,rim='red',tint=(1.1,.7,.6)),lambda a:[a.img('bone',.5+math.cos(t)*.38,.5+math.sin(t)*.38,.26,t+pi/4,rim='red',tint=(1,.75,.65)) for t in(-2.5,-.6,.6,2.5)])),
('white',many(im('spike',.27,.52,.88,tint=(1.5,1.3,1.),rim='cold'),im('spike',.75,.52,.88,flip=1,tint=(1.5,1.3,1.),rim='cold'),im('bones',.5,.80,.44,rim='cold'))),
('pois',many(M('boom',.5,.55,.45,'pois',.7),M('smoke',.3,.36,.34,.28,(.16,.52,.06),1),M('smoke',.72,.38,.34,.28,(.14,.48,.05),1),im('bones',.5,.60,.72,rim='pois',tint=(.8,1.1,.6)),M('smoke',.5,.95,.55,.15,(.2,.6,.08),1))),
('cold',fly('bspr','cold',1.02,.45,.52,.48)),
('white',many(im('bones',.5,.60,.42,rim='cold'),M('glow',.5,.55,.3,'cold',.6),lambda a:[a.img('tooth',.5+.40*math.cos(t),.62+.20*math.sin(t),.56,-.12,rim='cold',flip=int(math.cos(t)>0)) for t in sorted(np.arange(9)*2*pi/9+.2,key=math.sin)])),
('pois',many(M('fring',.5,.52,.30,'pois',.20,.035,1.2),M('ring',.5,.52,.18,'pois',.02,.8),M('ember','pois',26))),
('cold',many(lambda a:a.flow((np.hypot(X-.60,Y-.40)<.20).astype(np.float32),'cold',-.75,.75,.62,1.,.08),im('i:a_nhead',.62,.38,.62,.15,mono=.7,tint=(1.0,1.35,1.8),rim='cold',rg=1.2),M('glow',.6,.4,.3,'cold',.35))),
('phys',pas('bones',.80,y=.51)),
('white',many(M('ground',.80),M('glow',.5,.5,.5,'cold',.45),im('skel',.5,.50,1.0,rim='cold'),M('smoke',.5,.94,.5,.12,(.28,.36,.45),.8))),
('dust',many(im('tombh',.5,.56,1.02,tint=(1.0,.62,.36),rim='gold'),M('smoke',.5,.98,.55,.12,(.35,.24,.14),.8))),
('phys',pas('totem',.80,sx=1.35)),
('green',many(im('skm',.54,.54,1.02,rim='green'),M('orb',.25,.46,.12,'green'),M('ember','green',18))),
('red',many(im('tombh',.5,.54,1.0,tint=(1.0,.16,.13),rim='red',rg=1.2),lambda a:[a.orb(x,y,q,'red') for x,y,q in((.18,.80,.06),(.84,.72,.05),(.30,.92,.045),(.74,.90,.055))])),
('mag',many(pas('i:a_nhead',.62,k='dark'),M('ring',.5,.5,.36,'mag',.03,1.1,1.,.2),bats(E4,((.17,.20),(.83,.20),(.17,.80),(.83,.80)),.09))),
('cold',many(im('tombh',.5,.55,1.0,mono=1,tint=(.50,.60,.74),con=1.7,rim='cold'),M('ember','gold',12))),
('fire',many(fi('venomh',.5,.56,1.0,0,'fire',L=.32,front=.5))),
('mag',many(M('ground',.80,'mag'),lambda a:a.add(np.clip(1-np.abs(X-.52)/.30,0,1)**1.3*.6*(Y<.86),'mag',1.),im('stele',.20,.66,.46,rim='mag'),im('zomb',.56,.54,.94,rim='mag',rg=1.2),M('ring',.54,.90,.34,'mag',.03,1.1,.25))),
])
def aur(k,n,z=.62,y=.52,L=.15,halo='halo',**o):
    return many(M('fring',.5,.5,.32,k,L,.03,1.1),im(halo,.5,.5,.84,rim=k,rg=.6),im(n,.5,y,z,rim=k,**o))
D(5,[
('green',many(M('rays',.5,.45,'green',14,.7,.07,.7),im('bead',.5,.52,.98,rim='green',rg=1.1),M('glow',.5,.45,.20,'green',1.))),
('fire',many(fi('psf',.5,.54,.88,0,'fire',L=.34,front=.35))),
('gold',many(M('glow',.5,.5,.5,'gold',.6),im('turtle',.5,.54,1.04,rim='gold',tint=(1.25,1.05,.7)))),
('cold',many(shards('cold',9,.36,.17,.14,j=.2),im('psi',.5,.52,.86,rim='cold'),M('ember','white',22))),
('cold',many(M('rays',.5,.40,'white',16,.7,.07,.8),im('bowl',.5,.66,.86,rim='cold'),M('glow',.5,.52,.26,'cold',.7),lambda a:[a.orb(x,y,r,'cold') for x,y,r in((.5,.24,.085),(.30,.34,.05),(.71,.35,.055))])),
('ltn',many(im('psl',.5,.52,.88,rim='ltn'),lambda a:[a.bolt(*p,'ltn',4) for p in((.08,.05,.30,.62),(.94,.08,.72,.66),(.66,.98,.98,.72))])),
('gold',many(lambda a:[a.arc(.62,y,.52,2.3,4.0,'gold',.10,1.,.40) for y in(.30,.50,.70)],im('i:a_boot',.56,.54,.86,-.12,rim='gold'),M('smoke',.3,.90,.34,.09,(.4,.32,.2),.7))),
('cold',many(M('ring',.5,.42,.36,'cold',.025,1.,1.,.2),M('glow',.5,.5,.5,'cold',.6),im('sit',.5,.52,.98,rim='cold',rg=1.2,tint=(.8,.95,1.25)),M('ring',.5,.90,.36,'cold',.03,.9,.2))),
('pink',many(M('rays',.5,.3,'pink',12,.8,.07,.7),lambda a:a.flow((np.hypot(X-.5,Y-.62)<.13).astype(np.float32),'white',.1,-1,.6,.9,.07),im('ghosth',.5,.28,.40,rim='pink',tint=(1.1,.9,1.15),a=.8,fade=('-y',.55,.68)),lotb(.5,.735),im('lotusv',.5,.76,.86,rim='pink'),lotc(.5,.755))),
('white',many(M('rays',.5,.5,'white',18,.7,.06,.8),lotb(.5,.575),im('lotus',.5,.60,.96,rim='gold',tint=(.92,.78,.80),con=1.4),lotc(.5,.60),bats(E3,((.22,.24),(.5,.15),(.78,.24)),.095))),
('red',many(M('rays',.5,.5,'red',16,.7,.08,1.),im('fist',.5,.54,.92,1.25,rim='red',tint=(1.2,.8,.7),rg=1.2))),
('fire',aur('fire','scepv',.80)),
('gold',many(M('fring',.5,.5,.35,'gold',.10,.02,1.),im('thorn',.5,.5,.90,rim='gold',tint=(1.7,1.2,.55)),im('buck4',.5,.5,.46,rim='gold'))),
('gold',many(im('tgt',.5,.5,.86,rim='gold'),M('glow',.5,.5,.34,'gold',1.1),M('rays',.5,.5,'gold',12,.55,.05,1.),lambda a:[a.add(np.clip(G(a.pl([(.5+math.cos(t)*.24,.5+math.sin(t)*.24),(.5+math.cos(t)*.48,.5+math.sin(t)*.48)],6,3),.8),0,1),'gold',1.2) for t in np.arange(4)*pi/2])),
('fire',many(lambda a:[a.ring(.5,.5,r,'fire',.018,1.,1.,.5) for r in(.44,.34)],lambda a:[a.fimg('mace',.5,.5,.86,0,'fire',.1,-1,.3,.3)],M('glow',.68,.30,.28,'fire',.8))),
('cold',many(aur('cold','scepv',.80),shards('cold',8,.43,.12,.10))),
('ltn',many(M('ring',.5,.5,.34,'ltn',.03,1.1,1.,.6),im('halo',.5,.5,.84,rim='ltn'),im('scepv',.5,.5,.80,rim='ltn'),lambda a:[a.bolt(.5+math.cos(t)*.32,.5+math.sin(t)*.32,.5+math.cos(t+.5)*.56,.5+math.sin(t+.5)*.56,'ltn',4) for t in np.arange(5)*1.257])),
('white',many(M('ring',.5,.5,.42,'white',.03,1.1,1.,.2),M('rays',.5,.4,'white',14,.7,.06,.7),im('shrine',.5,.52,.92,rim='white'))),
('red',many(M('rays',.5,.62,'red',18,.8,.08,1.1),fan('sword_f','red',3,.80,.55,.30,.5,1.05),im('mace',.5,.5,.80,-pi/4,rim='red'))),
('mag',many(M('ring',.46,.40,.34,'mag',.03,1.1,1.,.2),im('monkh',.5,.60,.98,rim='mag'),M('rays',.40,.36,'mag',10,.4,.05,.9),M('glow',.40,.36,.09,'mag',1.3))),
('red',many(fi('mace',.5,.48,.96,0,'red',dx=-.1,dy=1,L=.30,front=.2,fg=.8),lambda a:[a.orb(x,y,r,'red') for x,y,r in((.60,.72,.05),(.72,.62,.04),(.44,.90,.045))])),
('gold',many(M('boom',.28,.42,.36,'gold',1.),im('i:a_tower',.60,.54,.94,.12,rim='gold'))),
('white',many(M('rays',.5,.5,'white',20,.75,.06,1.),M('boom',.5,.5,.34,'white',.9),M('rays',.5,.5,'gold',4,.72,.12,1.2,0.0),M('orb',.5,.5,.12,'gold'))),
('fire',many(lambda a:[a.img('mace',.5+o,.5+abs(o)*.3,.74,r,rim='fire',a=al) for o,r,al in((-.20,-1.1,.55),(.20,.35,.55),(0,-.35,1))],lambda a:[a.arc(.5,.66,.52-.10*i,-2.6+.2*i,-.4,'fire',.10,1.) for i in range(3)])),
('gold',many(lambda a:[a.add(np.clip(G(a.pl([(0.,y),(x,y-.02)],7,1),1.6),0,1)*(X/x).clip(0,1)**1.5,'gold',1.1) for y,x in((.26,.45),(.44,.38),(.62,.40),(.80,.45))],im('h5ch',.56,.53,1.06,rim='gold',flip=1),M('boom',.90,.58,.20,'gold',.9))),
('white',many(im('mace',.44,.58,.94,rim='white'),lambda a:a.flow((np.hypot(X-.70,Y-.30)<.13).astype(np.float32),'fire',-.4,-1,.38,1.),lambda a:[a.shard(.72+math.cos(t)*.17,.30+math.sin(t)*.17,.14,.12,t) for t in(.1,.7,1.3)],lambda a:[a.bolt(.68,.28,.68+u,.28+v,'ltn',4) for u,v in((.30,-.30),(.05,-.32))])),
('gold',many(spiral('gold',.5,.5,.62,1.1,1.5,2),im('i:w_mace2',.5,.52,.80,-.4,rim='gold',rg=1.2))),
('gold',many(M('rays',.5,.5,'gold',18,.7,.07,1.),im('heart',.5,.54,.72,mono=.9,tint=(2.2,1.45,.35),rim='gold'),M('ring',.5,.52,.42,'gold',.016,1.))),
('gold',many(M('glow',.5,.5,.55,'gold',1.),M('ring',.5,.5,.44,'gold',.026,1.1,1.,.2),M('rays',.5,.5,'gold',16,.7,.05,.8),im('ps',.5,.52,.88,rim='gold',rg=1.2,tint=(1.2,1.1,.9)))),
('ltn',many(cloud(.10,(.17,.17,.28)),M('bolt',.36,.2,.12,.98,'ltn',5),M('bolt',.64,.2,.90,.96,'ltn',5),im('fist',.52,.55,.96,-1.15,rim='ltn',rg=1.2,tint=(1.,1.,1.2)),M('glow',.5,.96,.3,'ltn',1.))),
])
arm=lambda z=.86,**o:im('i:a_dragon',.5,.52,z,mono=.85,tint=(.95,1.6,2.3),rim='cold',**o)
D(6,[
('cold',many(lambda a:a.flow((np.hypot(X-.62,Y-.38)<.07).astype(np.float32),'cold',-.75,.75,.8,1.2,.04),M('glow',.62,.38,.32,'cold',.8),lambda a:a.shard(.62,.38,.32,.17,-pi/4),lambda a:[a.shard(x,y,.07,.05,-pi/4) for x,y in((.30,.40),(.62,.74))])),
('cold',many(M('glow',.5,.5,.5,'cold',.6),arm(.94),M('ember','white',24))),
('cold',many(M('fring',.5,.5,.32,'cold',.16,.04,1.2),M('ring',.5,.5,.18,'cold',.025,.8),M('ember','white',34))),
('cold',many(M('glow',.5,.5,.5,'cold',.6),lambda a:[a.shard(.5+math.cos(t)*.08,.52+math.sin(t)*.07,.30,.34,t) for t in(2.6,.5,-2.3,-.9,1.6,-1.6)],M('ember','white',24))),
('cold',many(shards('cold',13,.36,.20,.11,j=.12),arm(.80))),
('cold',many(M('boom',.5,.62,.48,'cold',.8),im('ice',.5,.52,1.0,rim='cold',rg=1.1))),
('cold',many(cloud(.10,(.25,.31,.42)),rain('cold',11,.17,.11,pi*.60,(.08,1.0),(.32,.92)),M('ember','white',60,(0,1),(0,1),8,1.,-.4,1))),
('cold',many(im('i:a_helm',.44,.56,.90,mono=.8,tint=(1.3,2.0,2.8),rim='cold'),lambda a:[a.shard(x,y,.13,.09,t) for x,y,t in((.80,.22,-.7),(.90,.46,-.15),(.82,.70,.3),(.60,.12,-1.1))],lambda a:[a.ring(.44,.5,r,'cold',.018,.9,1.,.5,(-1.2,.7)) for r in(.34,.44)])),
('cold',many(M('rays',.5,.5,'cold',14,.7,.07,.8),shards('cold',12,.37,.11,.09,j=.3),im('orbi',.5,.5,.52,rim='cold',rg=1.2,con=1.5),spiral('white',.5,.5,.25,.35,1.2,2))),
('cold',pas('flake',.80,k='steel',rim='cold')),
('ltn',many(M('ground',.52,'ltn'),lambda a:[a.bolt(.5,.98,x,.10,'ltn',6,1.,.16,3) for x in(.16,.5,.86)],M('glow',.5,.98,.3,'ltn'))),
('ltn',many(M('ring',.5,.5,.40,'ltn',.04,1.,1.,.7),lambda a:[a.bolt(.5,.5,.5+math.cos(t)*.42,.5+math.sin(t)*.42,'ltn',4,1.,.16,2) for t in np.arange(7)*.9],M('orb',.5,.5,.11,'ltn'))),
('mag',many(lambda a:a.img('palm',.46,.56,1.3,rim='mag',tint=(.9,.7,1.15),fade=None),lambda a:[a.ring(.55,.52,r,'mag',.018,1.,1.,.6) for r in(.24,.36)],M('glow',.56,.54,.22,'mag',.9))),
('ltn',many(M('ring',.5,.5,.33,'ltn',.05,1.2,1.,.6),lambda a:[a.bolt(.5+math.cos(t)*.33,.5+math.sin(t)*.33,.5+math.cos(t+.9)*.36,.5+math.sin(t+.9)*.36,'ltn',4,1.,.18,2) for t in np.arange(8)*pi/4],M('ember','ltn',20))),
('ltn',many(M('glow',.12,.86,.32,'ltn'),M('bolt',.04,.92,.98,.06,'ltn',15,1.1,.07,9))),
('ltn',many(lambda a:[a.bolt(*p,'ltn',8,1.,.10,3) for p in((.10,.22,.52,.40),(.52,.40,.26,.78),(.26,.78,.90,.76))],lambda a:[a.orb(x,y,.085,'ltn') for x,y in((.12,.22),(.54,.40),(.26,.78),(.88,.76))])),
('cold',many(lambda a:a.add(np.clip(1-np.abs(X-.5)/.26,0,1)**1.2*.75,'cold',1.),im('h6idle',.5,.52,1.02,rim='cold',rg=1.2,tint=(.7,.95,1.5),fade=('y',.02,.45)),M('ring',.5,.92,.34,'cold',.03,1.2,.22),M('ember','white',40,(.25,.75),(0,.7),12))),
('night',many(lambda a:[a.bolt(*p,'ltn',7,1.1,.12,5) for p in((.36,.30,.24,1.),(.66,.30,.78,.98))],cloud(.24,(.20,.21,.32)),M('glow',.5,.34,.3,'ltn',.5))),
('mag',many(im('h6idle',.5,.52,.86,rim='mag'),lambda a:(lambda d:a.add(np.clip(np.exp(-((d-1)/.07)**2)*.8+np.clip(d,0,1)**5*(d<1)*.42*(.5+nz(a.R,7,3)),0,1),'mag',1.2))(np.hypot((X-.5),(Y-.5))/.44),M('glow',.32,.26,.13,'white',.8))),
('ltn',many(M('plate','steel'),M('dark',.5,.5,.42,.75),lambda a:(lambda m:(setattr(a,'c',a.c*(1-m[...,None])+ramp(np.clip(.62+.5*(.5-Y)+.2*nz(a.R,5,3),0,1),'gold')*m[...,None]*1.),a.add(np.clip(G(m,9),0,1)*.6,'ltn',.9)))((lambda z:(cv2.fillPoly(z,[np.array([(int(u*N*16),int(v*N*16)) for u,v in((.60,.14),(.30,.54),(.47,.54),(.38,.87),(.71,.43),(.53,.43))],np.int32)],1.,cv2.LINE_AA,4),z)[1])(np.zeros((N,N),np.float32))))),
('fire',many(ballf('fire',.66,.34,.10,-.75,.75,.75),M('glow',.66,.34,.26,'fire',.8))),
('fire',many(M('glow',.5,.48,.55,'fire',.7,1.2),im('lant',.5,.56,1.02,rim='fire',tint=(1.1,.85,.65)),M('glow',.5,.55,.20,'fire',1.3))),
('fire',many(cone('fire',-.02,.78,-.46,.66,1.45,1.35),M('ember','fire',30,(.2,1),(0,.8),12,1.,.8,-.5))),
('fire',many(M('ground',.05,'fire',.8),feet)),
('fire',many(M('rays',.52,.52,'fire',12,.7,.06,.6),ballf('fire',.52,.54,.29,-.45,-.9,.55,1.1))),
('fire',many(wall('fire',1.0,1.25,1.35),wall('fire',1.05,.75,1.,2),M('ember','fire',34))),
('fire',many(fi('sword_f',.5,.52,1.0,0,'fire',dx=.1,dy=-1,L=.36,front=.45,part=sm(.62,.48,Y)*1.))),
('fire',many(ballf('fire',.40,.62,.25,.75,-.8,.85,1.1),im('rock',.40,.62,.42,.8,tint=(.36,.20,.15),rim='fire',rg=1.3),lambda a:a.crack('fire',5,.40,.62,.17,.9,3,1.2))),
('fire',many(M('plate','brass'),M('dark',.5,.5,.42,.75),lambda a:a.flow((np.hypot(X-.5,(Y-.68)*1.1)<.15).astype(np.float32),'fire',0,-1,.56,1.25,.06),M('glow',.5,.64,.22,'fire',.9))),
('fire',many(wall('fire',.98,.7,.9),im('snc',.25,.50,.80,flip=1,rim='fire',tint=(1.5,1.1,.9)),im('snc',.75,.50,.80,rim='fire',tint=(1.5,1.1,.9)),im('snd',.5,.58,.94,rim='fire',rg=1.1,tint=(1.6,1.2,1.0)),wall('fire',1.06,.36,.9,2))),
])
if __name__=='__main__':
    from multiprocessing import Pool
    want=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 and sys.argv[1]!='all' else range(210)
    import runone
    with Pool(12) as p:r=p.map(runone.one,want)
    bad=[x for x in r if x];print(len(want),'끝',bad)
