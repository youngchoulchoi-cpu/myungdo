"""cry_cut.py 고른것폴더 나갈폴더 이름표.json : 사용자가 듣고 고른 기합(.npy, 44.1kHz 한 줄)을 싸움에 맞게 자름.
   이름표(cry_pick.json): {"o_bar_h":[["bar_h_A0",시작,외침,끝],...],...} (초). 시작~외침 사이는 앞숨이라 낮추고, 게임이 맞는 때에 맞추는 곳(첫 큰 곳, g_blow.js 의 pk)이
   외침의 첫머리에 오게 함. 높이와 빠르기는 바꾸지 않음. 나갈폴더의 o_이름_번호.npy 를 새로 씀 → cry_pack.py"""
import sys,os,json,glob;import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import vox,hsd
from fx import *
from scipy.ndimage import uniform_filter1d
SL=dict(l=-18.6,h=-13.2,c=-15,u=-15.8,d=-13.2)   # 옛것과 같은 크기(hsd.loud)
def pk(y):E=np.array([(y[j:j+441:2]**2).sum() for j in range(0,len(y)-440,441)]);return int(np.nonzero(E>E.max()*.55)[0][0])*.01
def cut(x,k,s,a,q):
    e=vox.env(x);lo=lambda t,w=5:max(0,int(t*100)-w)+int(e[max(0,int(t*100)-w):int(t*100)+w+1].argmin()) if 0<t<len(x)/R-.03 else int(t*100)   # 가까운(50ms) 조용한 곳에서 자름
    s_=lo(s)*.01;q_=min(len(x)/R,lo(q)*.01);y=x[int(s_*R):int(q_*R)].copy();p=max(0,int((a-s_)*R))
    if p>0:g=np.ones(len(y));r=min(p,N_(.03));g[:p-r]=.42;g[p-r:p]=np.linspace(.42,1,r);y*=g
    f=min(len(y)//4,N_(.006));y[:f]*=np.linspace(0,1,f);z=min(len(y)//3,N_(.14 if k in'dc' else .08));y[-z:]*=np.linspace(1,0,z)**1.4
    if k!='d' and pk(y)>p/R+.13:   # 뒤로 갈수록 커지는 외침: 첫머리도 제 힘이 나게 천천히 고르게
        for _ in range(2):w=np.sqrt(uniform_filter1d(y*y,N_(.09))+1e-9);g=np.clip((w.max()/w)**.8,1,2.6);g[:p]=1;y*=uniform_filter1d(g,N_(.03))
    for _ in range(3):
        y*=10**((SL[k]-hsd.loud(y))/20);v=np.abs(y);t=.5;y=np.where(v>t,np.sign(y)*(t+.28*np.tanh((v-t)/.28)),y)
    return y,s_,q_,p/R
if __name__=='__main__':
    I,O,J=sys.argv[1:4];os.makedirs(O,exist_ok=True)
    for n,L in json.load(open(J,encoding='utf-8')).items():
        for f in glob.glob(f'{O}/{n}_[0-9].npy'):os.remove(f)
        for i,(w,s,a,q) in enumerate(L):
            x=np.load(f'{I}/{w}.npy').astype('f8');y,s,q,a=cut(x,n.split('_')[2],s,a,q);np.save(f'{O}/{n}_{i}.npy',y.astype('f4'))
            print(f'{n}_{i} <- {w} {s:.2f}~{q:.2f} → {len(y)/R:.2f}s 외침 {a:.2f} 맞춤점 {pk(y):.2f} 크기 {hsd.loud(y):.1f} 꼭대기 {abs(y).max():.2f}')