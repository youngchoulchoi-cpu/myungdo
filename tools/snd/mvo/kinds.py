# -*- coding: utf-8 -*-
# 요괴마다의 소리 성격. CH 목소리 사슬, BD 몸 움직임, DD 쓰러질 때 겹치는 몸 소리, BE 말 못 하는 것의 울음
from dsp import *
D=dict
def jaw(x,R,g=.3,f=None):
    f=f or(lambda R:bone(R,.03,2));o=x.copy()
    for t in onsets(x):
        c=f(R)*g*R.u(.5,1);i=int(t*SR);e=min(len(o),i+len(c));o[i:e]+=c[:e-i]
    return o
def bed(x,y,g):
    # 말소리 크기를 따라 배어 나오는 바탕 소리
    e=rmsw(x,.06);e/=e.max()+1e-9;k=int(np.ceil(len(x)/len(y)));y=np.tile(y,k)[:len(x)];return x+nrm(y*(.25+.75*e))*g
CH={
'bandit':D(sp=.95,fm=.95,gr=.14,gf=40,dr=1.7,rv=(.05,.25)),'archb':D(sp=1.02,fm=1.03,dr=1.3,rv=(.05,.25)),
'spear':D(sp=.93,fm=.92,gr=.18,gf=36,dr=1.9,res=((640,8,.25),(1500,9,.2)),rv=(.06,.3)),'sand':D(sp=.97,fm=.98,gr=.08,lo=170,hi=7000,dr=1.7),
'zeal':D(sp=1.0,fm=.98,gr=.1,gf=52,dr=1.9,rv=(.08,.5)),'priest':D(sp=.9,fm=.93,db=.3,rv=(.16,.9)),'enslv':D(sp=.9,fm=.91,gr=.2,gf=38,dr=2.1,rv=(.05,.3)),
'zombie':D(sp=.86,fm=.9,gr=.42,gf=27,su=.16,dr=1.6,hi=6800,rv=(.07,.35)),'mummy':D(sp=.84,fm=.88,gr=.32,gf=24,su=.12,hi=2700,res=((430,2.5,.5),),rv=(.08,.5)),
'drown':D(sp=.9,fm=.93,gr=.2,gf=30,wb=(3.2,.012),hi=5000,rv=(.12,.6),body=lambda x,R:bed(x,slosh(R,1.1),.28)),
'ghost':D(sp=.97,fm=1.04,wh=.48,db=.38,rr=.3,rv=(.3,1.4),lo=160,wb=(4.6,.004)),
'frosth':D(sp=1.02,fm=1.05,wh=.68,rr=.24,lo=240,rv=(.24,1.2),body=lambda x,R:jaw(x,R,.2,lambda R:ice(R,.12,3))),
'wraithf':D(sp=1.0,wh=.2,gr=.2,gf=47,db=.3,dr=1.8,rv=(.18,.9),body=lambda x,R:bed(x,fire(R,1.2,34),.22)),
'fallen':D(sp=1.27,fm=1.04,gr=.10,gf=62,dr=1.3),'fshaman':D(sp=1.06,fm=.92,gr=.26,gf=48,dr=1.5,body=lambda x,R:mix((x,1,0),(bells(R,min(1.1,len(x)/SR),10),.13,0))),
'imp':D(sp=1.3,fm=1.02,wb=(7,.006),body=lambda x,R:bed(x,drips(R,1.,18),.22)),'impsh':D(sp=.9,fm=.84,gr=.4,gf=31,su=.15,dr=1.5,rv=(.1,.5),body=lambda x,R:bed(x,squelch(R,1.,16),.16)),
'imp5':D(sp=1.33,fm=1.05,gr=.12,gf=70,dr=1.7,body=lambda x,R:bed(x,fire(R,.9,40),.24)),'exped':D(sp=1.24,fm=1.0,dr=2.1,gr=.1,gf=58,body=lambda x,R:bed(x,hissn(R,1.,3500,10000,.9),.15)),
'hulk':D(sp=.8,fm=.84,su=.28,gr=.16,gf=30,dr=1.5,rv=(.07,.45)),
'skel':D(sp=.93,fm=1.08,wh=.34,gr=.45,gf=25,lo=250,hi=7500,dr=1.3,res=((950,5,.6),(1900,6,.45),(3100,7,.3)),body=lambda x,R:jaw(x,R,.32)),
'skarch':D(sp=.99,fm=1.14,wh=.5,gr=.36,gf=29,lo=300,hi=8000,res=((1120,5,.6),(2300,6,.4)),body=lambda x,R:jaw(x,R,.28)),
'skmage':D(sp=.96,fm=1.05,wh=.3,gr=.4,gf=22,lo=230,hi=7500,db=.25,rv=(.14,.8),res=((860,5,.6),(1700,6,.4)),body=lambda x,R:jaw(x,R,.25)),
'scare':D(sp=.92,fm=.96,wh=.55,gr=.22,gf=33,lo=180,rv=(.1,.6),body=lambda x,R:bed(x,straw(R,1.,90),.25)),
'jangs':D(sp=.79,fm=.82,su=.24,gr=.2,gf=21,res=((310,7,.6),(640,8,.45),(1250,8,.3)),rv=(.08,.5),body=lambda x,R:bed(x,creak(R,1.1,300),.22)),
'tombg':D(sp=.78,fm=.8,su=.34,gr=.2,gf=23,res=((210,4,.5),(820,7,.35)),rv=(.14,.9),body=lambda x,R:bed(x,stone(R,1.1),.25)),
'gmum':D(sp=.78,fm=.81,su=.3,gr=.3,gf=22,hi=3000,rv=(.12,.7)),
'oblv':D(sp=.86,fm=.9,wh=.12,db=.28,res=((520,12,.45),(1180,14,.38),(2350,16,.28)),rv=(.2,1.2)),
'deathm':D(sp=.84,fm=.88,gr=.22,gf=36,su=.2,dr=2.0,res=((700,10,.25),(1650,12,.2)),rv=(.14,.9)),
'jangsan':D(sp=.985,rv=(.22,1.2),hi=7000),
'puppet':D(sp=1.08,fm=1.0,res=((1100,4,.6),(2700,5,.35)),lo=230,dr=1.5,body=lambda x,R:jaw(x,R,.3,lambda R:knock(R,760,1,.01))),
'inmyeon':D(sp=1.14,fm=1.03,gr=.2,gf=57,db=.2,dr=1.5,rv=(.1,.6)),'vault':D(sp=.9,fm=.88,gr=.36,gf=43,su=.1,dr=2.3,rv=(.06,.35)),
'venom':D(sp=.79,fm=.8,gr=.4,gf=29,su=.32,wh=.22,dr=1.6,rv=(.1,.7),body=lambda x,R:bed(x,fire(R,1.2,30),.24)),
'minot':D(sp=.82,fm=.83,gr=.27,gf=33,su=.24,dr=2.0,rv=(.07,.45)),'succ':D(sp=.97,fm=1.0,wh=.2,db=.2,rv=(.15,.9)),
'bride':D(sp=.97,wh=.16,db=.12,rv=(.15,.8),lo=130),
'iceg':D(sp=.78,fm=.8,su=.27,gr=.15,gf=26,res=((760,9,.35),(1900,10,.28)),rv=(.12,.8),body=lambda x,R:jaw(x,R,.2,lambda R:ice(R,.2,4))),
'cowk':D(sp=.86,fm=.87,su=.14,gr=.16,gf=35,dr=1.7),
'mama':D(sp=.94,fm=.99,wh=.2,db=.2,rr=.18,rv=(.2,1.3),lo=90,body=lambda x,R:mix((x,1,0),(lp(growl(formant(x,.78),.55,26,R),2600),.34,.012))),
'gangc':D(sp=.78,fm=.78,gr=.38,gf=27,su=.42,wh=.28,dr=1.7,rv=(.16,1.2),body=lambda x,R:bed(x,fire(R,1.3,30),.2)),
'eoduk':D(sp=.86,fm=.87,wh=.7,db=.45,su=.32,rr=.34,rv=(.32,1.9),lo=60),
'heuk':D(sp=.8,fm=.82,gr=.24,gf=31,su=.38,dr=1.8,rv=(.2,1.4)),
'imugi':D(sp=.79,fm=.8,wh=.34,su=.38,gr=.2,gf=24,rv=(.26,1.7),body=lambda x,R:bed(x,hissn(R,1.3,2400,8000),.12)),
'grim':D(sp=.84,fm=.87,su=.2,db=.25,res=((560,11,.4),(1260,13,.32),(2500,15,.22)),rv=(.2,1.3)),
'smith':D(sp=.86,fm=.88,gr=.32,gf=37,su=.2,dr=2.2,rv=(.1,.6)),
}
# 말소리에는 갈라짐과 겹침을 덜어 알아듣게
def soft(c):
    c=dict(c)
    for k,m in(('gr',.72),('wh',.8),('su',.75),('db',.8),('rr',.8)):
        if c.get(k):c[k]*=m
    if c.get('rv'):c['rv']=(c['rv'][0]*.85,c['rv'][1])
    return c
# 몸 소리: 걷고 움직일 때. (만드는 것, 몇 가지)
step=lambda f,a:lambda R:thud(R,R.j(f),.26,a)
BD={
'bandit':lambda R:cloth(R,.4,350,3000),'archb':lambda R:mix((cloth(R,.38,400,3200),.8,0),(knock(R,1250,3,.2),.3,.06)),'spear':lambda R:armour(R,.4,6),'sand':lambda R:mix((cloth(R,.4,500,4200),.8,0),(coins(R,.3,3),.2,.05)),
'zeal':lambda R:mix((cloth(R,.4,300,2600),.8,0),(knock(R,1500,5,.3),.3,0)),'priest':lambda R:mix((cloth(R,.5,300,2400),.7,0),(bells(R,.5,5),.2,.05)),'enslv':lambda R:mix((armour(R,.42,8),.8,0),(creak(R,.3,620,(40,90)),.2,.08)),
'zombie':lambda R:mix((cloth(R,.5,220,1700,.35),.9,0),(thud(R,70,.2,.7),.4,.2)),'mummy':lambda R:mix((cloth(R,.6,500,3600),.9,0),(thud(R,64,.2,.5),.4,.25)),'drown':lambda R:mix((slosh(R,.7),.9,0),(squelch(R,.4,8),.4,.15)),
'ghost':lambda R:gale(R,1.1,(420,820),3),'frosth':lambda R:mix((gale(R,1.1,(700,1300)),.7,0),(ice(R,.6,6),.3,.2)),'wraithf':lambda R:mix((gale(R,.9,(260,520)),.5,0),(fire(R,.9,26),.7,0)),
'fallen':lambda R:mix((thud(R,130,.1,.9),.7,0),(thud(R,140,.1,.9),.5,.13),(knock(R,900,2,.1),.3,.05)),'fshaman':lambda R:mix((bells(R,.7,10),.5,0),(cloth(R,.4),.5,0)),'imp':lambda R:mix((squelch(R,.22,4),.8,0),(squelch(R,.2,4),.6,.14)),
'impsh':lambda R:mix((squelch(R,.5,9),.7,0),(bells(R,.5,5),.25,.1)),'imp5':lambda R:fire(R,.45,26),'exped':lambda R:mix((hissn(R,.6,3800,10500,1.),.6,0),(fire(R,.5,12),.4,0)),'hulk':lambda R:mix((thud(R,46,.35,.5),1,0),(cloth(R,.4,200,1200),.25,.05)),
'skel':lambda R:bone(R,.42,11),'skarch':lambda R:mix((bone(R,.36,8),.9,0),(creak(R,.25,800,(50,110)),.2,.1)),'skmage':lambda R:mix((bone(R,.4,7),.8,0),(cloth(R,.45,1500,6000),.35,0)),'scare':lambda R:straw(R,.5,60),
'jangs':lambda R:mix((creak(R,.6,280),.7,0),(thud(R,48,.35,.6),.9,.35)),'tombg':lambda R:mix((stone(R,.6),.7,0),(thud(R,42,.35,.5),1,.4)),'gmum':lambda R:mix((cloth(R,.7,250,1700),.6,0),(thud(R,46,.35,.5),.9,.3)),'oblv':lambda R:mix((armour(R,.45,7),.8,0),(chains(R,.5,8),.4,.05)),
'deathm':lambda R:mix((armour(R,.5,11),.9,0),(thud(R,52,.3,.4),.6,.1)),'jangsan':lambda R:mix((cloth(R,.55,600,3200),.7,0),(thud(R,60,.2,.3),.35,.2)),'puppet':lambda R:knock(R,820,6,.34),'inmyeon':lambda R:wings(R,.8,4.2,140,1500),'vault':lambda R:mix((thud(R,72,.2,.6),.7,0),(chitin(R,.2,6),.3,.05)),
'venom':lambda R:mix((thud(R,44,.35,.5),.9,0),(fire(R,.6,18),.5,0)),'minot':lambda R:mix((hoof(R,.16,2),.9,0),(armour(R,.3,4),.3,.05)),'succ':lambda R:cloth(R,.5,1800,7500),'bride':lambda R:mix((cloth(R,.5,1500,7000),.7,0),(bells(R,.4,3),.12,.1)),'iceg':lambda R:mix((ice(R,.5,10),.6,0),(thud(R,42,.35,.5),1,.1)),'cowk':lambda R:hoof(R,.2,2),
'crow':lambda R:wings(R,.6,7.5,250,2400),'vulture':lambda R:wings(R,.8,4,160,1500),'bat':lambda R:wings(R,.5,15,500,3800),'mosq':lambda R:whine(R,1.0,R.u(430,560),.35),'wolf':lambda R:mix((thud(R,105,.09,.8),.6,0),(thud(R,98,.09,.8),.5,.09),(chitin(R,.16,5),.18,0)),
'boar':lambda R:mix((hoof(R,.11,3),.8,0)),'spider':lambda R:chitin(R,.45,22),'scarab':lambda R:mix((whine(R,.6,R.u(95,125),.5),.6,0),(chitin(R,.4,12),.4,0)),'lizard':lambda R:cloth(R,.7,900,5200),'tiger':lambda R:mix((thud(R,66,.18,.3),.6,0),(cloth(R,.35,500,2400),.3,0)),
'frog':lambda R:mix((squelch(R,.3,6),.7,0),(thud(R,85,.2,.8),.7,0)),'vine':lambda R:mix((creak(R,.6,520,(18,55)),.6,0),(straw(R,.6,40),.5,0)),'turtle':lambda R:mix((stone(R,.7),.8,0),(thud(R,44,.35,.5),.8,.4)),'corpser':lambda R:mix((squelch(R,.7,14),.8,0),(thud(R,46,.35,.7),.7,.2)),'spawnl':lambda R:squelch(R,.25,6),
'snowy':lambda R:mix((thud(R,48,.32,.9),.9,0),(cloth(R,.4,350,1900),.35,0)),'siege':lambda R:mix((thud(R,38,.45,.5),1,0),(chains(R,.6,9),.3,.1)),'egg':lambda R:cloth(R,.6,1200,5200),'bulga':lambda R:mix((armour(R,.5,12),.8,0),(thud(R,45,.3,.4),.7,.1)),'crab':lambda R:chitin(R,.5,18),'cent':lambda R:chitin(R,.6,48),
'bulgae':lambda R:mix((thud(R,90,.1,.7),.6,0),(thud(R,95,.1,.7),.5,.1),(fire(R,.4,14),.5,0)),'samdu':lambda R:mix((thud(R,62,.2,.5),.8,0),(thud(R,66,.2,.5),.7,.14),(chains(R,.5,9),.4,0)),
'mama':lambda R:mix((cloth(R,.7,1200,6500),.6,0),(bells(R,.7,7),.3,.05)),'gangc':lambda R:mix((cloth(R,.9,400,2600),.6,0),(fire(R,.9,26),.5,0),(thud(R,38,.4,.4),.7,.2)),'eoduk':lambda R:gale(R,1.3,(140,300),2),'heuk':lambda R:mix((armour(R,.6,10),.8,0),(thud(R,38,.4,.5),.9,.1),(fire(R,.6,14),.3,0)),
'imugi':lambda R:mix((cloth(R,1.,700,4200),.7,0),(slosh(R,.9),.4,0)),'grim':lambda R:mix((armour(R,.55,13),.8,0),(chains(R,.6,10),.35,0),(thud(R,46,.35,.4),.8,.1)),'smith':lambda R:mix((ping(R,R.u(820,980),.16,1,(1,2.76,5.4,8.9)),.5,0),(thud(R,50,.3,.6),.8,.02),(chains(R,.5,8),.3,.1)),
}
fall=lambda R,f=58:mix((thud(R,f,.35,.8),1,0),(thud(R,f*1.3,.25,.7),.6,.17))
DD={**{k:(lambda R:mix((fall(R,64),.8,0),(cloth(R,.4),.3,0))) for k in 'bandit archb sand zeal priest zombie'.split()},**{k:(lambda R:mix((fall(R,58),.7,0),(armour(R,.6,14),.8,.04))) for k in 'spear enslv deathm oblv grim heuk'.split()},**{k:(lambda R:mix((bone(R,.9,30),1,0),(bone(R,.5,8),.5,.6))) for k in 'skel skarch skmage'.split()},
'ghost':lambda R:gale(R,1.2,(700,260)),'frosth':lambda R:ice(R,.9,30),'wraithf':lambda R:fire(R,1.1,40),'fallen':lambda R:mix((thud(R,110,.2,.8),.8,0),(knock(R,820,4,.4),.5,.05)),'fshaman':lambda R:mix((bells(R,.9,22),.6,0),(thud(R,80,.3,.7),.7,.05)),'imp':lambda R:mix((slosh(R,.6),.9,0),(drips(R,.8,10),.5,.1)),'impsh':lambda R:squelch(R,.9,22),'imp5':lambda R:hissn(R,.8,2500,9000,.3),'exped':lambda R:fire(R,.5,40),
'hulk':lambda R:fall(R,40),'scare':lambda R:straw(R,.8,120),'jangs':lambda R:mix((creak(R,.8,260,(14,40)),.8,0),(fall(R,40),1,.55)),'tombg':lambda R:mix((stone(R,1.1),1,0),(fall(R,38),1,.3)),'gmum':lambda R:fall(R,40),'mummy':lambda R:mix((cloth(R,.8,500,3600),.8,0),(fall(R,55),.7,.2)),'drown':lambda R:slosh(R,1.1),
'jangsan':lambda R:fall(R,50),'puppet':lambda R:mix((knock(R,780,14,.8),1,0),(knock(R,520,2,.2),.6,.8)),'inmyeon':lambda R:wings(R,.8,5,160,1600),'vault':lambda R:fall(R,52),'venom':lambda R:mix((fire(R,1.3,40),.7,0),(fall(R,38),1,.3)),'minot':lambda R:mix((fall(R,42),1,0),(armour(R,.5,9),.4,.05)),'succ':lambda R:cloth(R,.7,1500,7000),'bride':lambda R:cloth(R,.7,1500,7000),
'iceg':lambda R:mix((ice(R,1.2,46),1,0),(fall(R,40),.9,.2)),'cowk':lambda R:fall(R,44),'mama':lambda R:mix((bells(R,1.6,40),.5,0),(cloth(R,1.1,900,6000),.5,.1)),'gangc':lambda R:mix((fire(R,1.8,60),.7,0),(fall(R,34),1,.5)),'eoduk':lambda R:gale(R,2.,(600,120),2),'imugi':lambda R:mix((slosh(R,1.6),.9,0),(fall(R,34),1,.4)),'smith':lambda R:mix((ping(R,620,.5,1,(1,2.76,5.4,8.9)),.6,0),(fall(R,42),1,.15),(chains(R,.9,24),.5,.1))}
# ── 말 못 하는 것: (갈래, 몇째, 난수, 사람 목 재료 B(이름, 몇째)) → 소리
def bk(B,R,n,i,**k):return nrm(chain(trim(B(n,i),.03,.2),R,**k))
def cut(x,d):n=min(len(x),int(d*SR));x=x[:n].copy();m=min(n,int(.09*SR));x[-m:]*=np.linspace(1,0,m);return x
def env(x,P):return nrm(x*cur(P,len(x)))
def crow(w,i,R,B):
    c=lambda d,f:beast(R,d,[(0,f*.8),(.2,f),(1,f*.72)],([(0,900),(.3,1450),(1,1050)],[(0,2300),(1,2700)],3900),.75,.5,bw=(180,240,320))
    if w=='g':return mix((c(.34,R.j(560)),1,0),(c(.38,R.j(520)),.9,.46),(bk(B,R,'caw',i,sp=1.15,gr=.3,gf=70),.5,0))
    if w=='i':return mix((c(.2,R.j(430)),.7,0),(c(.16,R.j(460)),.5,.3))
    if w=='a':return mix((c(.24,R.j(660)),1,0),(wings(R,.35,9,300,2600),.5,0))
    if w=='h':return c(.16,R.j(720))
    return mix((c(.5,R.j(480)),1,0),(wings(R,.6,11,250,2600),.6,.1),(thud(R,120,.15,.8),.4,.62))
def vulture(w,i,R,B):
    c=lambda d,f,r=.8:beast(R,d,[(0,f),(.3,f*1.25),(1,f*.6)],([(0,700),(.4,1100),(1,800)],1900,3300),r,1.1,bw=(200,260,360))
    if w=='g':return mix((c(1.0,R.j(330)),1,0),(bk(B,R,'screech',i,sp=.9,gr=.45,gf=44),.55,0))
    if w=='i':return mix((c(.4,R.j(150),.9),.7,0),(hissn(R,.5,1800,6000),.35,0))
    if w=='a':return mix((c(.4,R.j(420)),1,0),(wings(R,.4,6,180,1700),.5,0))
    if w=='h':return c(.25,R.j(460))
    return mix((c(.9,R.j(260)),1,0),(wings(R,.9,6,160,1500),.5,0),(thud(R,70,.25,.8),.6,.8))
def bat(w,i,R,B):
    def ch(d,a,b):t=T(d);f=np.linspace(a,b,len(t));x=np.sin(2*np.pi*np.cumsum(f)/SR);return x*np.sin(np.linspace(0,np.pi,len(t)))*(1+.5*walk(len(t),90,R))
    sq=lambda n,d:scat(R,d,n,lambda:ch(R.u(.03,.07),R.u(6500,8800),R.u(3200,4600)))
    if w in'gi':return mix((sq(7 if w=='g' else 3,.5),.8,0),(wings(R,.5,15,500,3800),.4,0),(beast(R,.3,R.j(1900),(2600,4200),.5,.6),.35,.05))
    if w=='a':return mix((beast(R,.22,[(0,2300),(1,1500)],(2500,4300),.8,.8),.8,0),(sq(4,.2),.5,0))
    if w=='h':return ch(.09,7600,3000)
    return mix((beast(R,.4,[(0,2500),(1,900)],(2300,4100),.7,.7),.9,0),(wings(R,.4,18,500,3800),.5,.1),(thud(R,170,.1,.9),.3,.42))
def dog(R,d,f,bark=0,r=.6,sz=1.):
    F=([(0,480/sz),(.3,900/sz),(1,430/sz)] if bark else [(0,360/sz),(.5,520/sz),(1,380/sz)],[(0,1300/sz),(.4,1750/sz),(1,1200/sz)],2800/sz)
    return beast(R,d,[(0,f*.9),(.25,f*1.25),(1,f*.75)] if bark else f,F,r,.45 if bark else .35,[(0,0),(.08,1),(.5,.75),(1,0)] if bark else None)
def wolf(w,i,R,B,sz=1.,lowf=1.):
    f=lowf
    if w=='g':
        if i%2==0:
            x=beast(R,R.u(1.7,2.1),[(0,270*f),(.18,430*f),(.6,410*f),(.85,360*f),(1,250*f)],([(0,420),(.25,640),(1,480)],1150,2500),.12,.16,[(0,0),(.12,.8),(.6,1),(1,0)],.02);return room(x,.3,1.3,R)
        return mix((dog(R,1.1,R.j(72*f),0,.85,sz),1,0),(bk(B,R,'growl',i,sp=.95*f,gr=.3,gf=30,hi=5000),.7,0))
    if w=='i':return mix((dog(R,.9,R.j(64*f),0,.9,sz),.8,0),(bk(B,R,'pant',i,sp=.9*f),.5,.2)) if i%2 else cut(bk(B,R,'pant',i,sp=.95*f,lo=250),1.1)
    if w=='a':return mix((dog(R,.24,R.j(210*f),1,.7,sz),1,0),(dog(R,.3,R.j(190*f),1,.8,sz),.95,.27),(cut(bk(B,R,'snarl',i,sp=.95*f,gr=.3,gf=36),.6),.6,0))
    if w=='h':return mix((beast(R,.28,[(0,620*f),(.3,980*f),(1,480*f)],(900,1900,3100),.25,.2),.9,0),(cut(bk(B,R,'yelp',i,sp=1.1*f),.35),.5,0))
    return mix((beast(R,.45,[(0,700*f),(.2,1000*f),(1,420*f)],(900,1900,3100),.3,.25),.9,0),(beast(R,.7,[(0,420*f),(1,230*f)],(700,1500,2700),.4,.4),.6,.42),(fall(R,80),.5,.7))
def bulgae(w,i,R,B):return mix((wolf(w,1 if w=='g' else i,R,B,1.15,.88),1,0),(fire(R,.9 if w in'gid' else .4,34),.42,0))
def samdu(w,i,R,B):
    L=[wolf(w,1 if w=='g' else i+j,R,B,1.35+.1*j,.66+.1*j) for j in range(3)];return mix(*((cut(x,1.8),.8,j*(.13 if w in'ahg' else .2)) for j,x in enumerate(L)),(chains(R,.6,10),.14,.1))
def boar(w,i,R,B):
    gr=lambda:beast(R,R.u(.14,.24),R.j(88),([(0,350),(1,500)],1100,2300),.95,.9)
    if w=='g':return mix((gr(),.9,0),(bk(B,R,'oink',i,sp=.82,gr=.45,gf=40,dr=1.8),1,.18),(beast(R,.8,[(0,480),(.3,760),(1,520)],([(0,800),(1,1100)],2100,3200),.8,.6),.6,.2))
    if w=='i':return mix((gr(),.9,0),(gr(),.7,.3),(gr(),.8,.52))
    if w=='a':return mix((beast(R,.45,[(0,620),(1,820)],(1000,2200,3300),.9,.7),.8,0),(gr(),.9,.05),(cut(bk(B,R,'oink',i+1,sp=.9,gr=.4,gf=44),.5),.7,0))
    if w=='h':return beast(R,.25,[(0,900),(1,640)],(1100,2300,3400),.7,.6)
    return mix((beast(R,1.0,[(0,880),(.3,760),(1,240)],(1000,2100,3200),.8,.7),.9,0),(bk(B,R,'oink',i,sp=.72,gr=.5,gf=33),.6,.1),(fall(R,52),.9,.85))
def tiger(w,i,R,B):
    def ro(d,f,br=.7):return mix((beast(R,d,[(0,f*.8),(.25,f*1.35),(.6,f),(1,f*.55)],([(0,330),(.25,720),(.7,540),(1,300)],[(0,900),(.3,1350),(1,850)],2400),.9,br,[(0,0),(.15,1),(.6,.8),(1,0)]),1,0),(beast(R,d,f*.5,(190,420,900),.7,.4),.5,0))
    if w=='g':return room(mix((ro(1.7,R.j(112)),1,0),(bk(B,R,'roar',i,sp=.74,fm=.85,gr=.45,gf=30,su=.25),.75,.02)),.12,.9,R)
    if w=='i':return mix((ro(1.1,R.j(52),.5),.9,0),(bk(B,R,'breath',i,sp=.8,lo=150,gr=.4,gf=22),.3,0))
    if w=='a':return mix((ro(.6,R.j(150)),1,0),(cut(bk(B,R,'snarl',i,sp=.75,fm=.85,gr=.4,gf=34),.7),.6,0))
    if w=='h':return ro(.35,R.j(175))
    return mix((ro(1.3,R.j(92)),.9,0),(bk(B,R,'moan',i,sp=.66,fm=.8,gr=.5,gf=24),.6,.3),(fall(R,60),.5,1.15))
def spider(w,i,R,B):
    sc=lambda d,f:beast(R,d,[(0,f*.7),(.3,f),(1,f*.8)],(1700,3300,5200),.95,1.5,bw=(300,500,800))
    if w=='g':return mix((hissn(R,.9,2200,9000,.9),.7,0),(chitin(R,.8,40),.8,0),(sc(.5,R.j(380)),.5,.1))
    if w=='i':return mix((chitin(R,.9,34),.8,0),(squelch(R,.5,6),.25,.2))
    if w=='a':return mix((sc(.35,R.j(620)),.8,0),(hissn(R,.4,2500,9500),.6,0),(chitin(R,.12,8),.6,.1))
    if w=='h':return mix((sc(.18,R.j(820)),.9,0),(chitin(R,.15,8),.4,0))
    return mix((sc(.8,R.j(560)),.9,0),(chitin(R,1.,60),.7,.1),(squelch(R,.5,12),.6,.4))
def scarab(w,i,R,B):
    if w in'gi':return mix((whine(R,1. if w=='g' else .7,R.u(100,135),.7),.8,0),(zap(R,.7,7),.45,.2),(chitin(R,.5,14),.3,0))
    if w=='a':return mix((zap(R,.35,14),.8,0),(whine(R,.4,R.u(170,220),.8),.6,0))
    if w=='h':return mix((chitin(R,.14,14),.8,0),(whine(R,.18,240,.8),.5,0))
    return mix((whine(R,.9,80,.9),.7,0),(zap(R,.9,22),.7,0),(chitin(R,.5,34),.7,.5))
def lizard(w,i,R,B):
    gg=lambda d,f:beast(R,d,f,([(0,420),(.5,640),(1,380)],1200,2600),.95,1.1)
    if w=='g':return mix((bk(B,R,'hiss',i,sp=.8,lo=500),.9,0),(gg(.9,R.j(46)),.7,.05))
    if w=='i':return mix((gg(.8,R.j(34)),.8,0),(cloth(R,.7,1200,6000),.3,0))
    if w=='a':return mix((hissn(R,.45,1500,8500,.6),.9,0),(gg(.4,R.j(95)),.8,0))
    if w=='h':return gg(.25,R.j(140))
    return mix((gg(1.1,[(0,110),(1,28)]),.9,0),(bk(B,R,'gag',i,sp=.78,fm=.85,gr=.4,gf=25),.55,.05),(cloth(R,.6,500,4000),.5,.5))
def frog(w,i,R,B):
    cr=lambda d,r,f:env(beast(R,d,r if isinstance(r,list) else [(0,r*.8),(.5,r),(1,r*.9)],([(0,f*.8),(.5,f*1.2),(1,f*.7)],f*2.4,2700),.6,.35,bw=(70,140,260)),[(0,0),(.1,.8),(.75,1),(1,0)])
    if w=='g':return mix((cr(.55,R.j(62),420),1,0),(cr(.4,R.j(70),470),.8,.66))
    if w=='i':return cr(.4,R.j(50),380)
    if w=='a':return mix((cr(.3,R.j(95),520),1,0),(squelch(R,.3,6),.5,.1),(cut(bk(B,R,'gag',i,sp=.95,fm=.85),.4),.4,0))
    if w=='h':return cr(.18,R.j(120),600)
    return mix((cr(.9,[(0,90),(1,30)],430),1,0),(squelch(R,.7,16),.7,.4))
def mosq(w,i,R,B):
    if w in'gi':return whine(R,1.2 if w=='g' else .8,R.u(470,600),.4)
    if w=='a':return mix((whine(R,.45,R.u(680,820),.6),1,0))
    if w=='h':return whine(R,.16,900,.9)
    n=int(.7*SR);x=whine(R,.7,520,.6);return nrm(np.interp(np.cumsum(np.linspace(1.3,.4,n)),np.arange(n),x))*np.linspace(1,0,n)
def vine(w,i,R,B):
    cr=lambda d,f:creak(R,d,f,(12,48))
    if w=='g':return mix((cr(1.1,360),.9,0),(straw(R,1.,70),.5,0),(beast(R,1.1,R.j(40),(260,700,1500),.8,1.),.5,0))
    if w=='i':return mix((cr(.8,420),.6,0),(straw(R,.8,40),.5,0))
    if w=='a':return mix((nrm(bp(R.n(.22*SR),500,5000,1)*np.sin(np.linspace(0,np.pi,int(.22*SR)))**2),.8,0),(burst(R,.12,600,6000,.0008,.02),1,.18),(straw(R,.3,26),.4,.1))
    if w=='h':return mix((knock(R,520,2,.05),.7,0),(straw(R,.2,20),.6,0))
    return mix((knock(R,380,5,.35),.9,0),(cr(.9,300),.8,0),(straw(R,1.,120),.8,.2),(fall(R,70),.5,.6))
def turtle(w,i,R,B):
    mo=lambda d,f:beast(R,d,f if isinstance(f,list) else [(0,f),(.5,f*1.2),(1,f*.8)],([(0,230),(.5,380),(1,240)],720,1900),.55,.5)
    if w=='g':return mix((mo(1.4,R.j(52)),1,0),(stone(R,1.2),.55,0),(bk(B,R,'moan',i,sp=.62,fm=.75,gr=.4,gf=20,hi=2600),.5,0))
    if w=='i':return mix((mo(.9,R.j(40)),.7,0),(stone(R,.8),.6,0))
    if w=='a':return mix((mo(.5,R.j(80)),1,0),(thud(R,40,.35,.8),1,.22))
    if w=='h':return mix((stone(R,.25),.8,0),(mo(.3,R.j(90)),.6,0))
    return mix((mo(1.6,[(0,80),(1,30)]),.9,0),(stone(R,1.4),.8,.2),(scat(R,.5,10,lambda:burst(R,.05,500,4500,.0005,.008)),.8,.8),(fall(R,38),1,1.1))
def corpser(w,i,R,B):
    v=lambda n,**k:bk(B,R,n,i,**{**dict(sp=.7,fm=.78,gr=.45,gf=23,su=.3,dr=1.5),**k})
    if w=='g':return mix((v('gag'),1,0),(squelch(R,1.1,24),.5,0))
    if w=='i':return mix((cut(v('breath'),1.3),.7,0),(squelch(R,1.,14),.6,.1))
    if w=='a':return mix((cut(v('gag',sp=.8),.9),1,0),(squelch(R,.6,18),.7,.1))
    if w=='h':return cut(v('moan',sp=.85),.4)
    return mix((v('moan'),1,0),(squelch(R,1.5,44),.8,.3),(fall(R,38),.9,1.0))
def spawnl(w,i,R,B):
    sq=lambda d,a,b:beast(R,d,[(0,a),(.4,b),(1,a*.8)],(1300,2700,4200),.8,.7)
    if w=='g':return mix((sq(.45,820,1150),.9,0),(cut(bk(B,R,'screech',i,sp=1.4,gr=.3,gf=70),.6),.6,0),(squelch(R,.3,7),.5,0))
    if w=='i':return mix((sq(.15,560,640),.6,0),(squelch(R,.5,9),.6,.1))
    if w=='a':return mix((sq(.25,1000,1350),.9,0),(squelch(R,.2,5),.5,.05))
    if w=='h':return sq(.12,1250,1500)
    return mix((sq(.4,1200,700),.9,0),(squelch(R,.5,16),.9,.15))
def snowy(w,i,R,B):
    v=lambda n,**k:bk(B,R,n,i,**{**dict(sp=.72,fm=.8,gr=.35,gf=27,su=.35,dr=1.7),**k})
    if w=='g':return room(mix((v('uoh'),1,0),(beast(R,1.5,[(0,90),(.3,140),(1,70)],([(0,300),(.4,560),(1,320)],850,2200),.8,.6),.6,0)),.16,1.,R)
    if w=='i':return mix((cut(v('breath',sp=.8),1.4),.8,0),(beast(R,.7,48,(260,640,1700),.9,.5),.4,.1))
    if w=='a':return mix((cut(v('uoh',sp=.85),.55),1,0),(cut(v('roar'),.6),.6,.03))
    if w=='h':return cut(v('snarl',sp=.8),.4)
    return mix((v('moan'),1,0),(beast(R,1.4,[(0,120),(1,45)],(330,800,2000),.8,.6),.5,0),(fall(R,40),1,1.2))
def siege(w,i,R,B):
    tr=lambda d,f,r:mix((beast(R,d,[(0,f*.6),(.2,f),(.7,f*1.12),(1,f*.7)],([(0,500),(.3,950),(1,600)],1800,3000),r,.35),1,0),(beast(R,d,[(0,f*.3),(1,f*.28)],(260,520,1300),.8,.5),.7,0))
    if w=='g':return room(tr(1.7,R.j(300),.5),.16,1.1,R)
    if w=='i':return mix((beast(R,1.1,R.j(36),(170,380,900),.8,.5),.9,0),(chains(R,.8,10),.2,.1))
    if w=='a':return mix((tr(.6,R.j(360),.8),.9,0),(cut(bk(B,R,'roar',i,sp=.66,fm=.78,gr=.4,gf=26,su=.4),.8),.8,0))
    if w=='h':return tr(.35,R.j(420),.8)
    return mix((tr(1.8,[(0,1)] and R.j(260),.7),.9,0),(fall(R,32),1,1.5),(chains(R,1.,26),.35,1.5))
def egg(w,i,R,B):
    v=lambda n,**k:bk(B,R,n,i,**{**dict(sp=.95,hi=900,rv=(.3,1.3),db=.3,lo=120),**k})
    if w=='g':return mix((v('hum'),1,0),(gale(R,1.2,(500,900)),.18,0))
    if w=='i':return cut(v('hum',sp=.86),1.5)
    if w=='a':return cut(v('hum2',sp=1.08,hi=1300),.7)
    if w=='h':return cut(v('hum2',sp=1.2,hi=1300),.35)
    return mix((v('hum2',sp=.8,hi=800),1,0),(scat(R,.5,12,lambda:burst(R,.02,1200,7000,.0004,.003)),.6,.5),(gale(R,1.2,(700,250)),.3,.4))
def bulga(w,i,R,B):
    me=lambda d,n:mix((armour(R,d,n),.8,0),(chains(R,d,n),.5,0))
    v=lambda n,**k:bk(B,R,n,i,**{**dict(sp=.7,fm=.78,gr=.4,gf=25,su=.35,dr=1.8,res=((480,13,.5),(1090,15,.45),(2210,16,.3))),**k})
    if w=='g':return mix((v('growl'),1,0),(me(.9,16),.5,0))
    if w=='i':return mix((me(.8,12),.6,0),(beast(R,1.,42,(260,620,1500),.9,.4),.7,0))
    if w=='a':return mix((cut(v('roar',sp=.8),.8),1,0),(me(.35,12),.6,.1))
    if w=='h':return mix((ping(R,R.j(640),.12,1,(1,1.7,2.6,3.9)),.8,0),(cut(v('snarl'),.35),.6,0))
    return mix((v('roar',sp=.64),1,0),(me(1.5,50),.8,.5),(fall(R,36),1,1.1))
def crab(w,i,R,B):
    sn=lambda n,d:scat(R,d,n,lambda:mix((ping(R,R.u(900,1500),.006,1,(1,2.1,3.8)),1,0),(burst(R,.014,1500,8000,.0003,.002),.7,0)))
    bu=lambda d:mix((drips(R,d,20),.8,0),(squelch(R,d,8),.4,0))
    if w=='g':return mix((sn(5,.6),.9,0),(bu(1.),.6,.1),(beast(R,.7,R.j(58),(480,1400,2600),.95,.9),.45,0))
    if w=='i':return mix((bu(.9),.7,0),(chitin(R,.8,16),.5,0))
    if w=='a':return mix((sn(2,.12),1,0),(hissn(R,.3,1200,6000),.4,0))
    if w=='h':return mix((knock(R,880,2,.05),.9,0),(bu(.2),.3,0))
    return mix((sn(7,.5),.8,0),(bu(1.2),.8,.2),(beast(R,.7,[(0,120),(1,40)],(520,1500,2700),.95,.9),.6,0))
def cent(w,i,R,B):
    if w=='g':return mix((chitin(R,1.,90),.9,0),(bk(B,R,'hiss',i,sp=1.15,lo=900,gr=.6,gf=38),.7,0))
    if w=='i':return chitin(R,.9,70)
    if w=='a':return mix((hissn(R,.35,2000,9500,1.),.8,0),(chitin(R,.3,36),.8,0),(beast(R,.3,R.j(300),(1500,3100,4800),.95,1.3),.5,0))
    if w=='h':return mix((chitin(R,.15,20),.8,0),(beast(R,.15,520,(1700,3300),.95,1.2),.6,0))
    return mix((bk(B,R,'hiss',i,sp=.9,lo=700,gr=.5,gf=30),.8,0),(chitin(R,1.2,130),.9,0),(squelch(R,.4,8),.5,.7))
def jangsan_x(w,i,R,B):
    # 사람 목소리 뒤에 숨은 범
    if w in'ahd':
        x=tiger(w,i,R,B)
        if w=='d':return mix((x,1,0))
        return mix((x,1,0),(cut(bk(B,R,'screech',i,sp=.8,gr=.3,gf=40),.5),.35,0))
    if w=='i':return mix((cut(bk(B,R,'breath',i,sp=.85,lo=200),1.4),.7,0),(beast(R,1.,46,(240,520,1400),.9,.4),.5,.1))
    return tiger('i',i,R,B)
BE=dict(crow=crow,vulture=vulture,bat=bat,wolf=wolf,bulgae=bulgae,samdu=samdu,boar=boar,tiger=tiger,spider=spider,scarab=scarab,lizard=lizard,frog=frog,mosq=mosq,vine=vine,turtle=turtle,corpser=corpser,spawnl=spawnl,snowy=snowy,siege=siege,egg=egg,bulga=bulga,crab=crab,cent=cent)