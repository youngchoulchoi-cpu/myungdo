"""이야기판: 장면마다 그림 한 장, 시간, 대사, 사진기 움직임. 실행: python tools/pro/board.py  (그림은 film.py still/do 로 먼저 찍음)"""
import sys,os,json,subprocess,html
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import film
CAP=json.load(open(os.path.join(film.ROOT,'_v','vo3','cap.json'),encoding='utf8'));J=film.CUTS()
M={'s01_field':('전쟁이 끝난 들. 비, 꽂힌 창, 날아오르는 까마귀','낮은 자리에서 천천히 앞으로'),
's02_dead':('쓰러진 병사들 사이를 홀로 걷는 왕자, 안개 속의 그림자들','왼쪽에서 오른쪽으로 훑으며 지나감'),
's03_walk':('무명대군이 비를 맞으며 걸어옴','기다리는 사진기로 왕자가 다가옴'),
's04_grave':('어머니의 무덤 앞에 무릎 꿇음','어깨 너머로 다가감'),
's05_plea':('"어머니… 소자가" 떨리는 얼굴','얼굴로 천천히 다가감'),
's06_vow':('"반드시 모시러 가겠습니다" 눈물','눈까지 바짝 다가감'),
's07_book':('금서를 펼침. 첫 봉인이 터져 오름','비스듬히 돌며 다가감'),
's08_rite':('다섯 봉인이 하나씩 푸른 불로 깨어남','왕자 둘레를 크게 돌며 떠오름'),
's09_open':('"열려라!" 땅이 갈라짐','올려다보며 기울어짐, 흔들림'),
's10_cry':('"열리란 말이다!" 울부짖음','얼굴로 빠르게 다가감'),
's11_gate':('문 너머, 불 속에서 걸어 나오는 염왕의 그림자','땅에서 위로 올려다봄'),
's12_horde':('문이 열리고 죽은 것들이 쏟아져 나옴','낮은 자리, 떼가 렌즈를 덮침'),
's13_run':('솔숲을 휩쓰는 요괴 떼','나란히 달리며 따라감'),
's14_mama':('역병을 품은 마마각시','안개 속으로 천천히 다가감'),
's15_gangc':('메마른 땅을 가르는 강철이','올려다보며 다가감, 땅이 터질 때 흔들림'),
's16_drown':('물에 잠긴 자들이 걸어 나옴','물 위를 스치듯 옆으로'),
's17_flee':('불타는 마을에서 달아나는 사람들','뒤로 물러나며 마주 봄'),
's18_cry':('"누가… 누가 좀!" 달아나는 여인','손에 든 사진기로 바로 앞에서'),
's19_against':('모두가 달아나는 길을 홀로 거슬러 오름','등 뒤를 따라감'),
's20_hero':('장수의 얼굴이 불빛에 드러남','허리에서 얼굴로 떠오름'),
's21_ama':('궁사: 불화살','시위를 놓는 순간 옆으로 미끄러짐'),
's22_sor':('도술사: 화룡 셋','뒤로 물러나며 크게 드러남'),
's23_ass':('자객: 불사조 치기','몸에 붙어 함께 움직임'),
's24_dru':('환수사: 화산','불덩이 사이로 물러남'),
's25_nec':('강령술사: 독 고리','번지는 독과 함께 물러남'),
's26_pal':('호국승: 하늘의 주먹','올려다보며 물러남'),
's27_bar':('장수: 회오리 베기','돌아가는 도끼를 따라 돎'),
's28_title':('일곱이 귀문 앞에 섬. 제목. 첫 화면의 문으로 그대로 이어짐','얼굴들에서 물러나 문 전체로')}
def main(out):
    t=0;B=[]
    for i,c in enumerate(J['cuts']):
        n,d,x=c[:3];t-=x;a,b=t,t+d;t+=d;f=os.path.join(film.STILL,n+'_0.jpg').replace('\\','/');L=[q for q in CAP if q[2] and q[0]<b-.3 and q[1]>a+x+.3]
        say=''.join(f'<p class=s><b>{html.escape(q[3] or "해설")}</b> {html.escape(q[2])}</p>' for q in L) or '<p class="s n">말 없음</p>'
        lg=f'<img class=lg src="file:///{film.ROOT}/ui/logo.webp">' if n=='s28_title' else '';m=M[n]
        B.append(f'<div class=c><div class=p><img src="file:///{f}">{lg}<i>{i+1}</i><u>{a:.1f}~{b:.1f}초</u></div><h3>{html.escape(m[0])}</h3>{say}<p class=k>▶ {html.escape(m[1])}</p></div>')
    H=f'''<meta charset=utf8><style>*{{margin:0;box-sizing:border-box}}body{{width:1280px;background:#0e0f11;color:#eee;font-family:"Malgun Gothic";padding:20px}}h1{{font-size:46px;padding:6px 4px}}.t{{font-size:29px;color:#b9bcc2;padding:0 4px 18px;line-height:1.45}}.g{{display:grid;grid-template-columns:1fr 1fr;gap:26px 20px}}.p{{position:relative}}.p img{{width:100%;display:block;border-radius:6px}}.p .lg{{position:absolute;width:44%;left:28%;top:3%}}i,u{{position:absolute;font-style:normal;text-decoration:none;background:#000c;font-weight:700;font-size:28px;padding:3px 14px;border-radius:6px}}i{{left:8px;top:8px}}u{{right:8px;bottom:8px;color:#ffc27a}}h3{{font-size:31px;line-height:1.35;padding-top:10px;word-break:keep-all}}.s{{font-size:28px;line-height:1.4;padding-top:5px;color:#ffe3bf;word-break:keep-all}}.s b{{color:#ff9f55}}.n{{color:#777}}.k{{font-size:26px;color:#9fc4ea;padding-top:5px;word-break:keep-all}}</style><h1>오프닝 영상 이야기판</h1><p class=t>모두 85.5초, 28장면. 그림은 실제로 찍어 본 화면입니다.<br>주인공들의 몸과 옷은 고치는 중이라, 본 영상에서는 직업 그림과 같게 바뀝니다.</p><div class=g>{"".join(B)}</div>'''
    h=os.path.join(film.WORK,'board.html');open(h,'w',encoding='utf8').write(H);p=os.path.join(film.WORK,'board.png')
    Z=int(sys.argv[1]) if len(sys.argv)>1 else 8200
    subprocess.run([film.EDGE,'--headless=new','--inprivate','--disable-sync','--no-first-run','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+os.path.join(film.WORK,'edge_b'),f'--window-size=1280,{Z}','--virtual-time-budget=8000','--screenshot='+p,'file:///'+h.replace('\\','/')],timeout=120)
    a=film.imread(p);e=abs(a.astype(int)-a[-1,-1].astype(int)).sum(2).max(1).nonzero()[0][-1]+24;a=a[:min(len(a),e)//2*2];T=out+'.part.jpg';film.jpg(a,T,3);os.replace(T,out);print(out,a.shape,os.path.getsize(out)//1024,'KB')
main(os.path.join(film.ROOT,'_v','out','film_board.jpg'))