import sys,os,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from orch import *
def arp(s,k,b0,bars,bl,pat,ch,v=.5,st=.5,g=1):
    for i in range(bars):
        c=ch[i%len(ch)].split()
        for j,x in enumerate(pat):
            if x>=0:s.note(k,N(c[x%len(c)])+12*(x//len(c)),b0+i*bl+j*st,1.2,v*(1.12 if j==0 else 1),g=g)
def town():   # 샘골 피난촌: 평조, 세마치 느낌의 따뜻한 3박
    s=Song(80,96,3);C=[('G2','G B D',3),('C2','C E G',3),('G2','G B D',3),('D2','D A F#',3),('E2','E G B',3),('B1','B D F#',3),('A1','A C E',3),('D2','D A F#',3)]
    C2=C[:4]+[('E2','E G B',3),('C2','C E G',3),('D2','D A F#',3),('G1','G B D',3)]
    B=[('C2','C E G',3),('G2','G B D',3),('C2','C E G',3),('D2','D F# A',3),('E2','E G B',3),('C2','C E G',3),('A1','A C E',3),('D2','D F# A',3)]
    A1='^D5:2 E5:1 | G5:2~ E5:.5 D5:.5 | B4:1.5 A4:.5 B4:1 | ^A4:3~ | G4:1 A4:1 B4:1 | ^D5:2 B4:1 | A4:1 G4:.5 A4:.5 B4:1 | A4:3~'
    A2='^D5:2 E5:1 | G5:2~ E5:.5 D5:.5 | B4:1.5 A4:.5 B4:1 | ^A4:3~ | B4:1 D5:1 E5:1 | ^G5:1.5 E5:.5 D5:1 | B4:1 A4:1 B4:.5 A4:.5 | G4:3'
    M='E5:3 | D5:1 B4:1 D5:1 | E5:2 G5:1 | A5:3 | B5:1.5 A5:.5 G5:1 | E5:2 D5:1 | E5:1 G5:1 A5:1 | A5:2 F#5:1'
    H={'G':'G2 D3 G3 B3 D4','C':'C3 G3 C4 E4 G4','D':'D3 A3 D4 F#4 A4','E':'E3 B3 E4 G4 B4','B':'B2 F#3 B3 D4 F#4','A':'A2 E3 A3 C4 E4'}
    for q,P,v in[(0,C,.34),(24,C2,.4),(48,B,.52),(72,C2,.56)]:
        s.chords(P,q,v,'cb vc va va2' if q<48 else 'cb vc va va2 vn2',a=.4,rel=.7);arp(s,'hp',q,8,3,[0,2,3,4,3,2],[H[p[0][0]] for p in P],.42)
    s.seq('fl',A1,0,.62,g=1.25);s.seq('fl',A2,24,.66,g=1.2);s.seq('ob',A2,24,.5,g=.6)
    s.seq('ob','R:9 | R:1 D5:1 E5:1 | R:9 | R:1 F#5:1 D5:1',0,.45,g=.7)
    s.seq('vn',M,48,.62);s.seq('vc','G3:3 | B3:2 A3:1 | G3:3 | F#3:2 D3:1 | G3:2 B3:1 | C4:2 G3:1 | E3:1 G3:1 C4:1 | D4:3',48,.5,g=.8)
    s.seq('vn',A2,72,.64);s.seq('fl',A2,72,.6,oct=1,g=.7);s.seq('hn','R:3 | E4:3 | D4:3 | F#4:2 D4:1 | E4:2 G4:1 | E4:3 | D4:2 C4:1 | B3:3',72,.52,g=.85)
    for b in range(32):   # 장구: 덩 기덕 쿵 더러러
        v=.34 if b<16 else .5
        s.hit('bd:bdrum_mp_1',b*3,v,.8,.05,1.15,dur=1.4);s.hit('tn:tenor_mf_1',b*3+1.67,v*.8,.42,-.15,1.5,dur=.5);s.hit('tn:tenor_mf_2',b*3+2,v,.42,-.15,1.45,dur=.5)
        if b%2:s.hit('tn:tenor_mf_1',b*3+2.5,v*.7,.36,-.15,1.6,dur=.4);s.hit('tn:tenor_mf_2',b*3+2.75,v*.6,.36,-.15,1.6,dur=.4)
    for b,m in[(47,'D6'),(71,'A6'),(95,'D6')]:s.note('gl',m,b,1,.4)
    s.hit('su:susp_hit_softmall_roll2_cresc',44.5,.5,.35,-.3);return s,2.4,.95
def moor():   # 억새밭: 계면조, 느린 장송 가락에서 관현악으로 부풀었다 가라앉음
    s=Song(66,96,5);P1=[('D2','D F A',4),('D2','D F A',4),('G1','G Bb D',4),('A1','A C E',4),('Bb1','Bb D F',4),('F1','F A C',4),('G1','G Bb D',4),('A1','A C E',4)]
    P2=[('D2','D F A',4),('F1','F A C',4),('G1','G Bb D',4),('D2','D F A',4),('Bb1','Bb D F',4),('F1','F A C',4),('G1','G Bb D',4),('D2','D F A',4)]
    A='^A3:3 C4:1 | D4:2~ A3:2 | G3:1.5 F3:.5 G3:2 | ^A3:4~ | D4:2 F4:1 D4:1 | ^C4:1.5 A3:.5 F3:2 | G3:1 A3:1 C4:1 D4:1 | ^A3:4~'
    M='^D5:3 C5:1 | A4:2 C5:2 | D5:1 F5:1 G5:2 | ^A5:3~ G5:1 | F5:2 D5:2 | C5:1.5 D5:.5 F5:2 | G5:1 F5:1 D5:1 C5:1 | D5:4~'
    s.chords(P1,0,.36,'cb va vn2',a=.8,rel=1,trem=1);s.chords(P2,32,.5,'cb vc va va2 vn2',a=.4,rel=.7);s.chords(P1[:6]+[('G1','G Bb D',4),('A1','A D E',4)],64,.62,'cb vc va va2 vn2 vn',a=.3,rel=.8)
    s.seq('vc',A,0,.66,g=1.25);s.seq('vn',M,32,.64);s.seq('hn','D4:4 | C4:4 | Bb3:2 D4:2 | A3:4 | F4:4 | F4:2 A3:2 | Bb3:4 | A3:4',32,.48,g=.8)
    s.seq('hn',A,64,.72,g=1.1);s.seq('hn',A,64,.7,oct=1,g=.6);s.seq('vn','R:4 | R:2 A5:1 G5:1 | F5:2 G5:2 | A5:2 C6:2 | D6:3 A5:1 | C6:2 A5:2 | G5:2 F5:1 D5:1 | E5:4',64,.62,g=.85);s.seq('tb','D3:4 | D3:4 | G3:4 | A3:4 | Bb3:4 | A3:4 | G3:4 | A3:4',64,.56,g=.7);s.seq('tu','D2:4 | D2:4 | G2:4 | A2:4 | Bb2:4 | F2:4 | G2:4 | A2:4',64,.5,g=.7)
    s.seq('fl','R:14 ^D5:1 C5:1 | R:12 ^A5:1.5 G5:.5 F5:1 D5:1',0,.46,g=.9)
    for i in range(8):
        c=['D3 A3 D4 F4','D3 A3 D4 F4','G2 D3 G3 Bb3','A2 E3 A3 C4','Bb2 F3 Bb3 D4','F2 C3 F3 A3','G2 D3 G3 Bb3','A2 E3 A3 C4'][i].split()
        for j in range(8):
            s.note('vcS',c[[0,1,2,1,3,1,2,1][j]],64+i*4+j*.5,.4,.55+.12*(j==0),g=.62);s.note('vaS',N(c[[2,3,2,1,3,2,1,2][j]])+(0 if i in(0,1) else 12),64+i*4+j*.5,.4,.5,g=.5)
        for b,v in((0,.72),(2.5,.5),(3,.55)):s.tim(['D3','D3','G2','A2','Bb2','F2','G2','A2'][i],64+i*4+b,v,.75)
        s.hit('bd:bdrum_f_1',64+i*4,.6,.9,0,1,dur=3)
        if i<4:s.hit('bd:bdrum_mp_1',i*8,.5,.8,0,.9,dur=4)
        if i%2==0:s.hit('tn:tenor_mf_1',32+i*4+2,.35,.4,-.2,1.1)
    for i in range(0,8,2):s.note('hp',['D3','G2','Bb2','G2'][i//2],i*4,3,.5);s.note('hp',['A3','D3','F3','D3'][i//2],i*4+1,3,.4);s.note('hp',['F4','Bb3','D4','Bb3'][i//2],i*4+2,3,.4)
    s.hit('su:susp_hit_softmall_roll2_cresc',57.2,.8,.6,-.3);s.hit('cr:crash_hit_ff_loose',64,.5,.45,-.2);s.hit('su:susp_hit_softmall_mp',94,.6,.3,.2);return s,3.1,1.1
def dry():    # 불타는 들판: 자진모리(한 박을 셋으로) 달리는 가락
    s=Song(96,96,7);T=1/3
    R=['E','E','D','A','E','G','A','B'];BR={'E':'E2','D':'D2','A':'A1','G':'G1','B':'B1','C':'C2'};PC={'E':'E G B','D':'D F# A','A':'A C E','G':'G B D','B':'B D F#','C':'C E G'}
    A='^E5:1 G5:2/3 E5:1/3 D5:1 B4:1 | ^A4:1 B4:2/3 D5:1/3 B4:2~ | D5:1 E5:2/3 D5:1/3 B4:1 A4:1 | ^E4:1 A4:1 B4:2~ | E5:1 G5:1 A5:2/3 G5:1/3 E5:1 | ^D5:1 B4:2/3 D5:1/3 G5:2~ | E5:1 D5:2/3 B4:1/3 A4:1 C5:1 | B4:4~'
    B='^B5:2 A5:2/3 G5:1/3 E5:1 | G5:1 A5:1 B5:2 | ^A5:2 F#5:2/3 E5:1/3 D5:1 | E5:4~ | C5:1 E5:1 G5:1 A5:1 | B5:2 D6:1 B5:1 | A5:1 G5:2/3 E5:1/3 D5:1 E5:1 | B4:2 B5:2'
    RB=['E','G','D','A','C','G','A','B']
    for q in range(3):
        RR=RB if q==1 else R;s.chords([(BR[x],PC[x],4) for x in RR],q*32,[.34,.52,.6][q],['va vn2','cb vc va va2 vn2','cb vc va va2 vn2 vn'][q],a=.25,rel=.5,trem=q==0)
        for i,x in enumerate(RR):
            r=N(BR[x]);f=r+12
            for j,(n,v) in enumerate([(0,.8),(None,0),(12,.5),(7,.62),(None,0),(12,.5),(0,.72),(7,.45),(12,.5),(7,.65),(10 if x in'EAB' else 9,.5),(12,.5)]):
                if n is None:continue
                b=q*32+i*4+j*T
                if q==0:s.note('vcP',f+n,b,.4,v,g=.9)
                else:s.note('vcS',f+n,b,.3,v,g=.75);s.note('cbS',r+(n if n<12 else 0)+(12 if r<28 else 0),b,.3,v*.9,g=.6) if j in(0,3,6,9) else s.note('vaS',f+n+12,b,.3,v*.8,g=.6)
            for b,v,lo in[(0,.8,1),(2*T,.4,0),(1+T,.55,0),(5*T,.4,0),(2,.7,1),(2+2*T,.45,0),(3+T,.6,0),(3+2*T,.45,0)]:
                w=v*[.62,.85,1][q]
                if lo:s.hit('gd:EthnicLargeMallet_hit_mf_1' if q<2 else 'gd:EthnicLargeMallet_hit_f_1',q*32+i*4+b,w,.85,.05,.85)
                else:s.hit('tn:tenor_f_1' if v>.5 else 'tn:tenor_mf_1',q*32+i*4+b,w,.42,-.22,1.35,dur=.5)
            if q==2:s.tim({'E':'E3','D':'D3','A':'A2','G':'G2','B':'B2'}[x],64+i*4,.75,.8);s.tim({'E':'E3','D':'D3','A':'A2','G':'G2','B':'B2'}[x],64+i*4+3+2*T,.55,.7)
    s.seq('ob',A,0,.62,g=1);s.seq('fl','R:12 E5:1 A5:1 B5:2~ | R:12 B5:2/3 A5:1/3 G5:1 E5:1 D5:1',0,.5,g=.8)
    s.seq('vn',B,32,.68);s.seq('hn','E4:4 | D4:4 | D4:2 F#4:2 | E4:4 | E4:4 | D4:4 | E4:2 C4:2 | D#4:4',32,.55,g=.8)
    s.seq('vn',A,64,.7,oct=1);s.seq('hn',A,64,.74,oct=0,g=.95);s.seq('tp',A,64,.6,oct=0,g=.45);s.seq('tb','E3:4 | E3:4 | D3:4 | A3:4 | E3:4 | G3:4 | A3:4 | B3:4',64,.6,g=.7)
    s.hit('su:susp_hit_softmall_roll2_cresc',25,.7,.5,-.3);s.hit('su:susp_hit_softmall_roll2_cresc',57,.9,.7,-.3);s.hit('cr:crash_hit_ff_loose',64,.75,.5,-.2);s.hit('cr:crash_hit_ff_loose',32,.5,.4,-.2);return s,2.2,.85
def swamp():  # 늪: 축축하고 으스스한 여섯 박, 바순과 낮은 플루트
    s=Song(100,144,9);P=[('C2','C Eb G',6),('Ab1','Ab C Eb',6),('F1','F Ab C',6),('G1','G D Eb',6),('C2','C Eb G',6),('Db2','Db F Ab',6),('F1','F Ab C',6),('G1','G B D',6)]
    A='^G3:3 Ab3:1 G3:1 Eb3:1 | F3:2 Eb3:1 C3:3~ | ^F3:3 Ab3:2 C4:1 | ^D4:3 Eb4:1 D4:2~ | G4:3 F4:1 Eb4:2 | F4:2 Db4:1 Ab3:3 | C4:2 Ab3:1 F3:2 Ab3:1 | ^G3:6~'
    B='^Eb5:3 D5:1 C5:2 | Eb5:2 C5:1 Ab4:3~ | F5:3 Eb5:1 C5:2 | D5:4 Eb5:1 D5:1 | G5:3 Ab5:1 G5:2 | F5:2 Db5:1 F5:3 | C5:2 F5:1 Ab5:2 F5:1 | G5:3 B4:3'
    H=['C3 G3 C4 Eb4 G4','Ab2 Eb3 Ab3 C4 Eb4','F2 C3 F3 Ab3 C4','G2 D3 G3 Eb4 D4','C3 G3 C4 Eb4 G4','Db3 Ab3 Db4 F4 Ab4','F2 C3 F3 Ab3 C4','G2 D3 G3 B3 D4']
    for q in range(3):
        s.chords(P,q*48,[.32,.44,.54][q],['cb va vn2','cb vc va vn2','cb vc va va2 vn2 vn'][q],a=.6,rel=.9,trem=q!=1);arp(s,'hp',q*48,8,6,[0,1,2,3,2,4],H,.4,1,g=.9)
        for i in range(8):
            s.hit('bd:bdrum_mp_1',q*48+i*6,.55,.7,0,.92,dur=2.5);s.hit('tn:tenor_mf_2',q*48+i*6+4,.35+.1*q,.35,-.2,1.05,dur=.7)
            if q:s.note('vcP',N(H[i].split()[0]),q*48+i*6,1,.6);s.note('vcP',N(H[i].split()[1]),q*48+i*6+3,1,.5);s.note('vcP',N(H[i].split()[2]),q*48+i*6+4,1,.45)
            if q==2:s.tim(['C3','Ab2','F2','G2','C3','Db3','F2','G2'][i],96+i*6,.65,.65)
    s.seq('bn',A,0,.62,g=1.3);s.seq('fl','R:18 ^G4:1 Ab4:1 G4:1 Eb4:3~ | R:20 ^C5:1 Db5:1 C5:2~',0,.5,g=1)
    s.seq('fl',B,48,.6,g=1.15);s.seq('vc',A,48,.5,g=.7);s.seq('vn',B,96,.62);s.seq('hn',A,96,.62,g=.9);s.seq('bn',A,96,.5,g=.7);s.seq('gl','G5:3 R:3 | R:6 | C6:3 R:3 | R:6 | Eb6:3 R:3 | R:6 | R:3 Ab5:3 | R:6',96,.4)
    s.hit('su:susp_hit_softmall_roll2_cresc',88,.7,.45,-.3);s.hit('su:susp_hit_softmall_mp',48,.6,.3,.3);return s,3.0,1.1
def hell():   # 저승: 쇳물 같은 낮은 금관과 큰북 행진
    s=Song(84,96,11);A='C4:2 Db4:1 C4:1 | Bb3:1 Ab3:1 G3:2 | C4:1 Eb4:1 F4:1 Gb4:1 | G4:3 F4:1 | Ab4:2 G4:1 F4:1 | Eb4:1 Db4:1 C4:2 | Db4:2 Bb3:1 Db4:1 | C4:4'
    P=[('C2','C Eb G',4),('Ab1','Ab C Eb',4),('C2','C Eb Gb',4),('G1','G B D',4),('F1','F Ab C',4),('Ab1','Ab C Eb',4),('Bb1','Bb Db F',4),('C2','C Eb G',4)];rt=['C','Ab','C','G','F','Ab','Bb','C']
    for q in range(3):
        s.chords(P,q*32,[.4,.5,.64][q],['cb vc','cb vc va va2','cb vc va va2 vn2 vn'][q],a=.2,rel=.5,trem=1)
        for i in range(8):
            r=N(P[i][0]);b0=q*32+i*4;th=P[i][1].split()[1];t3=(NM[th[0]]+(-1 if 'b' in th else 0)-r)%12
            for j in range(16):
                n=[0,0,12,0,0,12+1,12,0,0,0,12,0,t3+12,12,7,12][j]
                if q==0 and j%2:continue
                v=.8 if j%4==0 else .5;s.note('vcS',r+12+n-(12 if n>12 and 0 else 0),b0+j*.25,.2,v,g=.7)
                if q and j%2==0:s.note('cbS',r+(12 if r<28 else 0),b0+j*.25,.2,v,g=.55)
                if q==2:s.note('vaS',r+24+n,b0+j*.25,.2,v*.8,g=.55)
            s.hit('gd:EthnicLargeMallet_hit_ff_1' if q else 'gd:EthnicLargeMallet_hit_f_1',b0,.95,1,0,.72);s.hit('bd:bdrum_ff_1',b0,.75,.9,0,.95,dur=2.5)
            for b,v in((1.5,.55),(2,.8),(3,.6),(3.5,.7))+(((2.75,.5),(3.75,.6)) if q else ()):s.hit('gd:EthnicLargeMallet_hit_f_1',b0+b,v,.8,[-.25,.25][int(b*4)%2],.8 if b!=2 else .74)
            for b in (1,3) if q else ():s.hit('tn:tenor_ff_1',b0+b,.55,.4,.3,.9,dur=.8)
            s.tim({'C':'C3','Ab':'Ab2','G':'G2','F':'F2','Bb':'Bb2'}[rt[i]],b0,.8,.7);s.tim({'C':'C3','Ab':'Ab2','G':'G2','F':'F2','Bb':'Bb2'}[rt[i]],b0+3.5,.6,.6)
            s.note('tu',r+(12 if r<33 else 0),b0,3.6,.66,g=.85,a=.06)
            if i%4==0:s.note('tbS',r+12,b0,.5,.8,g=.9);s.note('tbS',r+13,b0,.5,.7,g=.6)
    s.seq('tb',A,32,.72,oct=-1,g=1);s.seq('hn',A,32,.72,g=.9);s.seq('hn',A,64,.78,g=1);s.seq('tb',A,64,.78,oct=-1,g=1);s.seq('tp','R:16 | Ab4:2 G4:1 F4:1 | Eb4:1 Db4:1 C4:2 | Db4:2 F4:1 Ab4:1 | G4:4',64,.68,g=.55)
    s.seq('vnT','G5:4 | Ab5:4 | Gb5:4 | G5:2 B5:2 | C6:4 | Eb6:2 C6:2 | Db6:2 F6:2 | Eb6:2 D6:2',64,.6,g=.8);s.seq('hn','R:6 Db4:1 C4:1 | R:6 G4:1 Gb4:1 | R:8 | R:4 C4:4',0,.62,g=.8);s.seq('bn','C3:3 Db3:1 | C3:4 | Eb3:3 Gb3:1 | G3:4 | F3:2 Ab3:2 | G3:1 F3:1 Eb3:2 | Db3:4 | C3:4',0,.55,g=.8)
    for b in(25,57):s.hit('su:susp_hit_softmall_roll2_cresc',b-.5,1,.8,-.3)
    for b in(32,64,80):s.hit('cr:crash_hit_fff_loose',b,.75,.5,-.2)
    return s,2.8,.95
def snow():   # 천지: 맑고 시린 하늘, 뒤로 갈수록 넓게 열림
    s=Song(63,80,13);P=[('B1','B D F#',4),('G1','G B D',4),('D2','D F# A',4),('A1','A C# E',4),('B1','B D F#',4),('G1','G B D',4),('E2','E G B',4),('F#1','F# A C#',4)];Q=[('G1','G B D',4),('A1','A C# E',4),('B1','B D F#',4),('D2','D F# A',4)]+P[4:7]+[('F#1','F# B C#',4)]
    A='^F#5:3 E5:1 | D5:2 B4:2~ | ^A4:1.5 B4:.5 D5:2 | E5:4~ | F#5:1 A5:1 B5:2 | ^A5:1.5 F#5:.5 D5:2 | E5:1 D5:1 B4:1 D5:1 | ^F#5:4~'
    M='B4:2 D5:2 | ^E5:3 F#5:1 | D5:2 F#5:1 A5:1 | A5:3~ F#5:1 | B5:3 A5:1 | F#5:2 D5:2 | E5:1 G5:1 B5:1 A5:1 | F#5:4'
    H={'B':'B2 F#3 B3 D4 F#4','G':'G2 D3 G3 B3 D4','D':'D3 A3 D4 F#4 A4','A':'A2 E3 A3 C#4 E4','E':'E3 B3 E4 G4 B4','F':'F#2 C#3 F#3 A3 C#4'}
    s.chords(P,0,.34,'cb va vn2 vn',a=.9,rel=1.2);s.chords(Q,32,.56,'cb vc va va2 vn2',a=.4,rel=.8);s.chords(P[:4],64,.4,'cb vc va vn2 vn',a=.7,rel=1.4)
    for q,PP in((0,P),(32,Q),(64,P[:4])):arp(s,'hp',q,len(PP),4,[0,1,2,3,4,3,2,1],[H[p[0][0]] for p in PP],.4 if q!=32 else .55)
    s.seq('fl',A,0,.6,g=1.2);s.seq('vn',M,32,.7,g=1.05);s.seq('vn',M,32,.66,oct=-1,g=.55);s.seq('hn','D4:4 | E4:2 C#4:2 | D4:4 | F#4:4 | D4:2 F#4:2 | D4:4 | B3:2 E4:2 | C#4:4',32,.58,g=.9);s.seq('vc','B3:4 | A3:4 | F#3:2 B3:2 | A3:4 | B3:3 F#3:1 | G3:4 | G3:2 B3:2 | A#3:4',32,.55,g=.8)
    s.seq('tb','G3:4 | A3:4 | B3:4 | A3:4 | F#3:4 | G3:4 | G3:4 | F#3:4',32,.45,g=.5);s.seq('vc','^F#4:3 E4:1 | D4:2 B3:2~ | ^A3:1.5 B3:.5 D4:2 | E4:4~',64,.6,g=1.1);s.seq('fl','R:6 F#5:1 B5:1 | R:5 E5:1 F#5:1 A5:1',64,.48)
    for b,m in[(0,'F#6'),(3,'B5'),(6,'D6'),(8,'A6'),(11.5,'F#6'),(14,'E6'),(16,'B6'),(19,'F#6'),(22,'D6'),(24.5,'E6'),(28,'C#6'),(30,'F#6'),(64,'B6'),(66,'F#6'),(69,'D6'),(72,'A6'),(75,'E6'),(77,'C#6')]:s.note('gl',m,b,2,.45,g=1.1)
    for i in range(8):s.tim(['G2','A2','B2','D3','B2','G2','E3','F#2'][i],32+i*4,.6,.6);s.hit('bd:bdrum_f_1',32+i*4,.5,.7,0,.95,dur=3)
    s.hit('su:susp_hit_softmall_roll2_cresc',26,.75,.55,-.3);s.hit('su:susp_hit_softmall_ff',32,.5,.35,.2);s.hit('su:susp_hit_softmall_mp',64,.6,.35,.2);return s,3.4,1.2
def cave():   # 굴과 무덤: 낮은 울림, 멀리서 들리는 가락, 갑자기 부푸는 떨림
    s=Song(56,80,15)
    for i,(r,x) in enumerate([('A1','E'),('A1','F'),('G1','D'),('A1','E'),('F1','C'),('A1','Eb'),('Bb1','F'),('A1','E'),('A1','E'),('A1','F')]):
        b=i*8;s.note('cb',N(r)+(12 if N(r)<31 else 0),b,8.4,.5,a=1.2,rel=2);s.note('vc',N(r)+12,b,8.4,.42,a=1.6,rel=2,g=.8);s.note('va',N(x+'4'),b+2,6,.34,a=2,rel=2,g=.7);s.note('va',N(x+'4')+([0,1][i%2]),b+4,4.2,.3,a=2,rel=1.5,g=.6)
        s.hit('bd:bdrum_mp_1',b,.55,1,0,.7,dur=5);s.hit('gd:EthnicLargeMallet_hit_mf_1',b+.6,.35,.6,.1,.6)
        if i%2:s.hit('bd:bdrum_mp_1',b+5,.4,.8,0,.75,dur=4)
        if i in(2,6,9):s.note('vnT','A5',b+3,5,.5,a=2.6,rel=1.2,g=.6);s.note('vnT','Bb5',b+3.5,4.5,.5,a=2.6,rel=1.2,g=.5)
        if i in(5,):s.note('tb','A2',b+2,5,.5,a=1.5,rel=1.5,g=.7);s.note('tb','Bb2',b+3,4,.45,a=1.5,rel=1.5,g=.5)
    s.seq('fl','R:4 ^E4:2 F4:.5 E4:1.5 | D4:1 C4:1 A4:2~ R:4 | R:12 ^A4:1.5 C5:.5 | B4:.5 A4:1.5 E4:4~',0,.55,g=1.15);s.seq('bn','R:36 ^A2:3 Bb2:1 A2:2 | G2:1 A2:5~',0,.5,g=.9);s.seq('vc','R:48 ^E3:3 F3:1 | A3:2 G3:1 E3:1 | D3:2 F3:2 | ^E3:4~ | R:4 | C4:2 B3:1 A3:1 | E3:6~',0,.6,g=1.15)
    for b,m in[(1,'A4'),(2.5,'E5'),(9,'F4'),(13,'C5'),(18,'D5'),(21.5,'A4'),(27,'E4'),(30,'B4'),(34,'C5'),(43,'Eb5'),(46,'A4'),(52,'F5'),(59,'E5'),(66,'A4'),(68,'E5'),(75,'F4'),(77,'C5')]:s.note('hp',m,b,4,.42,g=1.05);s.note('hp',N(m)-12,b+.06,4,.3,g=.7)
    for b,m in[(5.5,'E6'),(24,'A5'),(41,'Bb5'),(62,'E6')]:s.note('gl',m,b,4,.3,g=.8)
    s.hit('su:susp_hit_softmall_roll2_cresc',44,.7,.5,-.3);s.hit('su:susp_hit_softmall_mp',16,.6,.35,.3);s.hit('su:susp_hit_softmall_mp',56,.6,.35,-.3);return s,4.0,1.35
def boss():   # 우두머리: 몰아치는 현, 금관 큰 가락, 큰북
    s=Song(152,192,17);D8=[('D2','D F A'),('D2','D F A'),('Bb1','Bb D F'),('C2','C E G'),('D2','D F A'),('F1','F A C'),('G1','G Bb D'),('A1','A C# E')]
    E8=[('G1','G Bb D'),('A1','A C E'),('Bb1','Bb D F'),('F1','F A C'),('G1','G Bb D'),('D2','D F A'),('E2','E G Bb'),('A1','A C# E')]
    A='D4:3 F4:1 | G4:1 A4:3 | D5:2 C5:1 A4:1 | G4:4 | A4:3 C5:1 | A4:1 G4:1 F4:2 | G4:1 F4:1 D4:1 F4:1 | E4:4'
    B='D5:1.5 C5:.5 D5:1 F5:1 | E5:1.5 D5:.5 C5:2 | D5:1 F5:1 G5:1 A5:1 | A5:3 C6:1 | Bb5:1.5 A5:.5 G5:1 D5:1 | F5:1.5 E5:.5 D5:2 | E5:1 G5:1 Bb5:1 D6:1 | C#6:4'
    form=[(D8,'i'),(D8,'a'),(E8,'b'),(D8,'k'),(E8,'b2'),(D8,'t')]
    for q,(P,z) in enumerate(form):
        o=q*32;full=z in('b2','t');K=.62 if z=='i' else .5 if z=='k' else .8
        if z!='i':s.chords([(r,p,4) for r,p in P],o,.62 if full else .5,'vc va va2 vn2' if z!='t' else 'vc va va2 vn2 vn',a=.08,rel=.25,trem=z=='k',g=.8)
        for i,(r_,p) in enumerate(P):
            r=N(r_);b0=o+i*4;pc=[(NM[x[0]]+{'':0,'#':1,'b':-1}[x[1:]]-r)%12 for x in p.split()];t3,t5=pc[1],pc[2]
            for j,n in enumerate([0,0,12,0,0,12,0,t5,0,0,12,0,t3+12,12,t5,12]):
                b=b0+j*.25;ac=j in(0,3,6,10,12);v=(.85 if ac else .48)*(1 if z!='k' else .8);
                if j%2==0:s.note('cbS',r+(12 if r<28 else 0),b,.2,v,g=.6)
                s.note('vcS',r+12+n,b,.2,v,g=.75)
                if z!='i' or i>=4:s.note('vaS',r+24+n,b,.2,v*.85,g=.6)
                if full:s.note('vnS',r+36+n if r+36+n<88 else r+24+n,b,.2,v*.75,g=.5)
            for b,v in((0,1),(.75,.6),(1.5,.8),(2.5,.7),(3,.85)):
                if z=='k' and b not in(0,2.5):continue
                s.hit('gd:EthnicLargeMallet_hit_ff_2' if v>.8 else 'gd:EthnicLargeMallet_hit_f_1',b0+b,v*(K+.12),.95,[-.2,.2,0][int(b*4)%3],.78)
            if z not in 'ik':
                for b in(1,3):s.hit('tn:tenor_ff_1',b0+b,.7,.42,.25,.95,dur=.6)
                if i%2:[s.hit('tn:tenor_f_1',b0+3.25+.25*x,.45+.12*x,.36,.25,1.05,dur=.4) for x in range(3)]
            nm={'D':'D3','B':'Bb2','C':'C3','F':'F2','G':'G2','A':'A2','E':'E3'}[r_[0]]
            for b,v in((0,.85),(1.5,.6),(3,.7),(3.5,.75)) if z!='k' else((0,.7),(3.5,.5)):s.tim(nm,b0+b,v,.75)
            if z in('a','b2','t'):
                s.note('tu',r+(12 if r<33 else 0),b0,3.7,.7,g=.8,a=.04)
                for b,v in((0,.85),(1.5,.7),(3,.75)):s.note('tbS',r+12,b0+b,.4,v,g=.75);s.note('hnS',r+12+t5,b0+b,.4,v,g=.6)
    s.seq('hn',A,32,.8,g=1.1);s.seq('tb',A,32,.8,oct=-1,g=.95);s.seq('tp','R:16 | R:12 | R:8 | R:4 | E5:1 C#5:1 E5:1 A5:1',32-0,.7,g=.0)
    s.seq('vn',B,64,.76,g=1.1);s.seq('hn','G4:4 | E4:4 | D4:2 F4:2 | F4:4 | D4:4 | F4:4 | G4:4 | E4:4',64,.62,g=.8)
    s.seq('vc',A,96,.66,g=1.2);s.seq('bn',A,96,.6,g=.7);s.seq('hn','R:12 C4:2 E4:2 | R:12 E4:2 A4:2',96,.6)
    s.seq('vn',B,128,.8,g=1.15);s.seq('fl',B,128,.7,g=.6);s.seq('tp',B,128,.72,oct=-1,g=.7);s.seq('hn',B,128,.74,oct=-1,g=.8)
    s.seq('hn',A,160,.85,g=1.15);s.seq('tb',A,160,.85,oct=-1,g=1.05);s.seq('tp',A,160,.78,g=.75);s.seq('vn',A,160,.78,oct=1,g=1)
    for b in(24,56,88,120,152,184):s.hit('su:susp_hit_softmall_roll2_cresc',b-2,.9,.7,-.3)
    for b in(0,32,48,64,80,128,144,160,176):s.hit('cr:crash_hit_fff_loose' if b%32==0 else 'cr:crash_hit_ff_loose',b,.8,.5,-.2)
    for i in range(8):s.hit('gd:EthnicLargeMallet_hit_f_1',124+i*.5,.5+.06*i,.9,0,.8)
    return s,2.0,.75
def main(n,out):
    s,rt,wet=globals()[n]();o=finish(s.mix(rt,wet),n);p=int(.5*SR);w=os.path.join(out,n+'.wav');wav(w,np.concatenate([o[-p:],o,o[:p]]))
    q=np.sqrt((o**2).mean());print(n,'음표',s.cnt,'길이',round(len(o)/SR,3),'평균',round(20*np.log10(q),1),'봉우리',round(float(np.abs(o).max()),3),flush=True)
    for z in range(4):
        L=sorted(((k[0],v) for k,v in s.E.items() if k[1]==z),key=lambda x:-x[1]);t=sum(v for _,v in L);print('  ',z+1,' '.join(f'{k}:{100*v/t:.0f}' for k,v in L[:11]))
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
