"""오프닝 영상 촬영 도구 (node, ffmpeg 없이 이 PC 에 있는 것만으로 돌아감)

  film.py snap                     지금 게임을 떠서 촬영용 사본을 만듦 (게임이 바뀐 뒤 다시 찍기 전에 한 번)
  film.py shoot 이름[,이름] [--q 16]  장면을 찍어 _v/film/cache 에 담아 둠. all 이면 전부
  film.py still 이름[,이름] [--at 0,.5,1]   시험 사진 몇 장만 (_v/film/still)
  film.py board                    시험 사진을 모아 _v/out/film_board.jpg
  film.py cut                      담아 둔 장면을 이어 붙여 _v/film/pro_new.mp4 (소리는 _v/film/audio.m4a)
  film.py audio 소리파일             소리만 갈아 끼움 (그림은 다시 누르지 않음)
  film.py sheet [영상]              1.5초마다 한 장씩 뽑아 _v/out/film_sheet.jpg
  film.py reshoot 이름[,이름]         snap + shoot + cut 을 한 번에

실행: $env:PYTHONUTF8=1; D:/gwimun_voice/py/python.exe tools/pro/film.py ...
"""
import contextlib,sys,os,json,time,base64,struct,socket,threading,subprocess,shutil,hashlib,queue,urllib.parse,fractions,tempfile
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import numpy as np, av, warnings
warnings.filterwarnings('ignore')
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE))
WORK=os.environ.get('FILM_TMP') or os.path.join(tempfile.gettempdir(),'claude','s','163076969869','scratchpad','film')
SNAP=os.path.join(WORK,'snap');FILM=os.path.join(ROOT,'_v','film');CACHE=os.path.join(FILM,'cache');STILL=os.path.join(FILM,'still');PRN=os.path.join(FILM,'prn')
PORT=int(os.environ.get('FILM_PORT','8871'));DBG=int(os.environ.get('FILM_DBG','9471'))
EDGE=next((p for p in(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p)),'msedge')
W,H,FPS=1600,900,24
for d in(WORK,FILM,CACHE,STILL,PRN):os.makedirs(d,exist_ok=True)
MIME={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','json':'application/json','webp':'image/webp','png':'image/png','jpg':'image/jpeg','txt':'text/plain; charset=utf-8','mp3':'audio/mpeg','mp4':'video/mp4','glb':'application/octet-stream'}
PX=queue.Queue(maxsize=6);DO=queue.Queue()

# ── 게임 사본 ──
def snap():
    if os.path.exists(SNAP):shutil.rmtree(SNAP)
    os.makedirs(SNAP)
    for f in os.listdir(ROOT):
        p=os.path.join(ROOT,f)
        if os.path.isfile(p):
            if f.rsplit('.',1)[-1] in('js','html','txt','json','webp','css','png','jpg','woff2'):shutil.copy2(p,SNAP)
        elif f in('mm','ui','snd','pro'):shutil.copytree(p,os.path.join(SNAP,f))
    f=os.path.join(SNAP,'game.js');t=open(f,encoding='utf8').read()  # 사본에서만: 촬영기가 바꿔 끼울 이름을 열어 둠
    for a in('const eyeU=',):
        if a not in t:print('★ 게임에서 찾지 못함',a)
        t=t.replace(a,'let '+a[6:])
    open(f,'w',encoding='utf8',newline='').write(t)
    print('사본',sum(len(x[2]) for x in os.walk(SNAP)),'개')

# ── 작은 서버: 게임 사본, 왕자 몸, 찍은 화면 받기 ──
class Hd(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def do_GET(s):
        p=urllib.parse.unquote(s.path.split('?')[0]).lstrip('/') or 'index.html'
        for R,q in((PRN,os.path.basename(p) if p.startswith('mm/hr_prn') else '~'),(os.path.join(ROOT,'_v'),p[3:] if p.startswith('_v/') else '~'),(os.path.join(FILM,'plate'),p[6:] if p.startswith('plate/') else '~'),(SNAP,p)):
            f=os.path.abspath(os.path.join(R,q))
            if f.startswith(os.path.abspath(R)) and os.path.isfile(f):
                b=open(f,'rb').read();s.send_response(200);s.send_header('Content-Type',MIME.get(f.rsplit('.',1)[-1],'application/octet-stream'));s.send_header('Cache-Control','no-store');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
        s.send_response(404);s.send_header('Content-Length','0');s.end_headers()
    def do_POST(s):
        n=int(s.headers['Content-Length']);b=s.rfile.read(n)
        if s.path=='/do':  # 켜 둔 촬영장에 시키기
            r=queue.Queue();DO.put((json.loads(b),r));o=r.get().encode();s.send_response(200);s.send_header('Content-Length',str(len(o)));s.end_headers();s.wfile.write(o);return
        if s.path.startswith('/save?'):open(os.path.join(WORK,os.path.basename(s.path[6:])),'wb').write(b)
        else:PX.put((s.path,b))
        s.send_response(200);s.send_header('Content-Length','0');s.end_headers()

# ── 브라우저 조종 (웹소켓을 직접 씀) ──
class CDP:
    def __init__(s,url):
        h,p=url.split('//')[1].split('/',1);a,pt=h.split(':');s.k=socket.create_connection((a,int(pt)),30);s.k.settimeout(900);key=base64.b64encode(os.urandom(16)).decode()
        s.k.sendall(f'GET /{p} HTTP/1.1\r\nHost: {h}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode());b=b''
        while b'\r\n\r\n' not in b:b+=s.k.recv(4096)
        s.b=b.split(b'\r\n\r\n',1)[1];s.n=0;s.err=[]
    def _rd(s,n):
        while len(s.b)<n:
            x=s.k.recv(1<<20)
            if not x:raise EOFError('브라우저가 닫힘')
            s.b+=x
        r,s.b=s.b[:n],s.b[n:];return r
    def _msg(s):
        o=b''
        while 1:
            a,b=s._rd(2);n=b&127
            if n==126:n=struct.unpack('>H',s._rd(2))[0]
            elif n==127:n=struct.unpack('>Q',s._rd(8))[0]
            d=s._rd(n)
            if a&15==9:s._snd(d,10);continue
            if a&15==8:raise EOFError('브라우저가 닫힘')
            o+=d
            if a&128:return json.loads(o)
    def _snd(s,d,op=1):
        m=os.urandom(4);n=len(d);h=bytes([128|op])+(bytes([128|n]) if n<126 else bytes([254])+struct.pack('>H',n) if n<65536 else bytes([255])+struct.pack('>Q',n))
        a=np.frombuffer(d,np.uint8);k=np.resize(np.frombuffer(m,np.uint8),n);s.k.sendall(h+m+(a^k).tobytes())
    def call(s,m,**p):
        s.n+=1;i=s.n;s._snd(json.dumps({'id':i,'method':m,'params':p}).encode())
        while 1:
            r=s._msg()
            if r.get('id')==i:
                if 'error' in r:raise RuntimeError(r['error'])
                return r['result']
            e=r.get('method')
            if e=='Runtime.exceptionThrown':s.err.append(str(r['params']['exceptionDetails'].get('exception',{}).get('description',''))[:400])
            elif e=='Runtime.consoleAPICalled' and r['params']['type'] in('error','warning'):s.err.append(' '.join(str(a.get('value',a.get('description','')))[:300] for a in r['params']['args']))
    def js(s,c):
        r=s.call('Runtime.evaluate',expression=c,awaitPromise=True,returnByValue=True,userGesture=True)
        if 'exceptionDetails' in r:raise RuntimeError(str(r['exceptionDetails'].get('exception',{}).get('description',r['exceptionDetails'].get('text')))[:1500])
        return r['result'].get('value')
    def ev(s,c):return s.js('EV('+json.dumps(c)+')')

class Stage:
    def __enter__(s):
        import urllib.request
        if not os.path.exists(os.path.join(SNAP,'game.js')):snap()
        s.sv=ThreadingHTTPServer(('127.0.0.1',PORT),Hd);s.sv.daemon_threads=True;threading.Thread(target=s.sv.serve_forever,daemon=True).start()
        pf=os.path.join(WORK,'edge');s.p=subprocess.Popen([EDGE,'--headless=new','--inprivate','--disable-sync','--no-first-run','--mute-audio',f'--remote-debugging-port={DBG}','--remote-allow-origins=*',f'--user-data-dir={pf}',f'--window-size={W},{H}','--force-device-scale-factor=1','--hide-scrollbars','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for i in range(80):
            try:
                L=json.loads(urllib.request.urlopen(f'http://127.0.0.1:{DBG}/json',timeout=2).read());u=[t for t in L if t['type']=='page'][0]['webSocketDebuggerUrl'];break
            except Exception:time.sleep(.5)
        else:raise RuntimeError('엣지를 켜지 못함')
        c=s.c=CDP(u);c.call('Page.enable');c.call('Runtime.enable');c.call('Emulation.setDeviceMetricsOverride',width=W,height=H,deviceScaleFactor=1,mobile=False)
        c.call('Page.addScriptToEvaluateOnNewDocument',source="{let s=77;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};Math.random=r;window.reseed=n=>{s=n}}{const f=window.fetch;window.fetch=(u,...a)=>/ver\\.txt/.test(u)?Promise.reject(new Error('no')):f.call(window,u,...a)}")
        c.call('Page.navigate',url=f'http://127.0.0.1:{PORT}/');t=time.time()
        while 1:
            time.sleep(.5)
            try:
                if c.js("!!(window.EV&&document.getElementById('load').hidden)"):break
            except RuntimeError:pass
            if time.time()-t>180:raise RuntimeError('게임이 켜지지 않음 '+str(c.err[:5])+str(c.js('window.ERRS')))
        try:s.load()
        except BaseException:s.__exit__();raise
        return s
    def load(s):
        for f in('film.js','plate.js','scenes.js'):s.c.ev(open(os.path.join(HERE,f),encoding='utf8').read())
    def __exit__(s,*a):
        try:s.c.call('Browser.close')
        except Exception:pass
        try:s.p.wait(8)
        except Exception:s.p.kill()
        s.sv.shutdown()

def px(b):return np.frombuffer(b,np.uint8).reshape(H,W,4)[::-1,:,:3]
def jpg(a,f,q=3):
    a=np.ascontiguousarray(a[:a.shape[0]//2*2,:a.shape[1]//2*2]);o=av.open(f,'w',format='image2');s=o.add_stream('mjpeg',rate=1);s.width,s.height=a.shape[1],a.shape[0];s.pix_fmt='yuvj444p';s.codec_context.qmin=s.codec_context.qmax=q
    for p in s.encode(av.VideoFrame.from_ndarray(a,'rgb24')):o.mux(p)
    for p in s.encode():o.mux(p)
    o.close()
def imread(f):
    with av.open(f) as c:return next(c.decode(video=0)).to_ndarray(format='rgb24')
def small(a,w,h):return av.VideoFrame.from_ndarray(np.ascontiguousarray(a),'rgb24').reformat(w,h,interpolation='AREA').to_ndarray(format='rgb24')
def names(c,x):
    L=json.loads(c.ev('JSON.stringify(FM.list())'));return L if x in('all','전부') else x.split(',')

def shoot(x,q=16,still=None,st=None):
    with (contextlib.nullcontext(st) if st else Stage()) as s:
        c=s.c
        for n in names(c,x):
            t0=time.time()
            try:d=c.ev(f'FM.open({json.dumps(n)},{q})')
            except RuntimeError as e:print('★',n,str(e)[:1200],c.err[-3:]);continue
            N=round(d*FPS)
            if still is not None:
                want=sorted({min(N-1,int(k*N)) for k in still});c.ev(f'FM.stills({json.dumps(want)})') if 0 else None;last=-1
                for k,i in enumerate(want):
                    c.ev(f'FM.run({last+1},{i+1},1)');last=i
                    _,b=PX.get(timeout=60);jpg(px(b),os.path.join(STILL,f'{n}_{k}.jpg'),2)
            else:
                f=os.path.join(CACHE,n+'.mp4');o=av.open(f+'.tmp','w',format='mp4');v=o.add_stream('libx264',rate=FPS);v.width,v.height=W,H;v.pix_fmt='yuv444p';v.options={'crf':'9','preset':'veryfast'};stop=[]
                def enc():
                    for i in range(N):
                        _,b=PX.get(timeout=300);fr=av.VideoFrame.from_ndarray(np.ascontiguousarray(px(b)),'rgb24');fr.pts=i;fr.time_base=fractions.Fraction(1,FPS)
                        for p in v.encode(fr):o.mux(p)
                    for p in v.encode():o.mux(p)
                th=threading.Thread(target=enc);th.start()
                for i in range(0,N,12):c.ev(f'FM.run({i},{min(N,i+12)},0)')
                th.join();o.close();os.replace(f+'.tmp',f)
            print(n,N,'장',round(time.time()-t0,1),'초',*([' | '.join(dict.fromkeys(c.err))[:500]] if c.err else []),flush=True);c.err.clear()

def tell(d):
    import urllib.request
    return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{PORT}/do',json.dumps(d).encode()),timeout=3000).read().decode()
def stage():
    import io,contextlib,traceback
    with Stage() as s:
        print('촬영장 켜짐',flush=True)
        while 1:
            d,r=DO.get();o=io.StringIO()
            if d.get('quit'):r.put('끔');time.sleep(.3);return
            with contextlib.redirect_stdout(o):
                try:
                    if 'js' in d:print(s.c.ev(d['js']))
                    else:s.load();shoot(d['x'],d['q'],d['at'],s)
                except Exception:print(traceback.format_exc()[-900:])
            if s.c.err:o.write(' | '.join(dict.fromkeys(s.c.err))[:900]);s.c.err.clear()
            r.put(o.getvalue())

def board(f=None,src=None):
    L=sorted((g for g in os.listdir(STILL) if g.endswith('.jpg')),key=lambda g:(ORDER().index(g.rsplit('_',1)[0]) if g.rsplit('_',1)[0] in ORDER() else 99,g));w,h=480,270;rows=[]
    grid(L and [imread(os.path.join(STILL,g)) for g in L],3,w,h,f or os.path.join(ROOT,'_v','out','film_board.jpg'))
def grid(A,cols,w,h,f):
    A=[small(a,w,h) for a in A];n=-(-len(A)//cols);B=np.full((n*(h+6),cols*(w+6),3),24,np.uint8)
    for i,a in enumerate(A):y,x=i//cols*(h+6),i%cols*(w+6);B[y:y+h,x:x+w]=a
    jpg(B,f,3);print(f,len(A),'장')

def CUTS():return json.load(open(os.path.join(HERE,'cuts.json'),encoding='utf8'))
def ORDER():return [c[0] for c in CUTS()['cuts']]
class Clip:
    """장면을 앞에서부터 한 장씩 내어 줌"""
    def __init__(s,n):s.c=av.open(os.path.join(CACHE,n+'.mp4'));s.g=s.c.decode(video=0);s.i=-1;s.a=None
    def at(s,i):
        while s.i<i:
            try:s.a=next(s.g).to_ndarray(format='rgb24');s.i+=1
            except StopIteration:s.i=i
        return s.a
def cut(out=None,mb=None):
    C=CUTS();T=C['total'];w,h=C.get('size',[1280,720]);L=C['cuts'];N=round(T*FPS);S=[];t=0
    for c in L:n,d,x=c[:3];t=t-x;S.append((n,round(t*FPS),round((t+d)*FPS),round(x*FPS),round((c[3] if len(c)>3 else 0)*FPS)));t+=d
    print('길이',t,'목표',T);mb=mb or C.get('mb',15.2);au=os.path.join(FILM,'audio.m4a');ab=os.path.getsize(au);br=int((mb*1048576-ab)*8/T);raw=os.path.join(FILM,'_v.mp4');st=os.path.join(WORK,'x264_2pass')
    fi,fo=C.get('fade',[.8,1.0]);mid=os.path.join(WORK,'mid.mkv')
    # 먼저 이어 붙인 것을 거의 손실 없이 담고, 그것을 두 번 눌러 크기를 맞춤
    o=av.open(mid,'w');v=o.add_stream('libx264',rate=FPS);v.width,v.height=w,h;v.pix_fmt='yuv420p';v.options={'crf':'6','preset':'veryfast'};K={}
    for f in range(N):
        a=None
        for n,s0,s1,xf,sk in S:
            if not s0<=f<s1:
                if f>=s1:K.pop(n,None)
                continue
            b=K.setdefault(n,None) or K.__setitem__(n,Clip(n)) or K[n];im=b.at(f-s0+sk)
            if a is None:a=im
            else:k=(f-s0+1)/(xf+1);k=k*k*(3-2*k);a=(np.sqrt(np.square(a.astype(np.float32))*(1-k)+np.square(im.astype(np.float32))*k)).astype(np.uint8)
        k=min(1,(f+1)/(fi*FPS),(N-f)/(fo*FPS))
        if k<1:a=(a*k).astype(np.uint8)
        fr=av.VideoFrame.from_ndarray(np.ascontiguousarray(a),'rgb24').reformat(w,h,'yuv420p',interpolation='LANCZOS',dst_colorspace=1);fr.pts=f;fr.time_base=fractions.Fraction(1,FPS)
        for p in v.encode(fr):o.mux(p)
    for p in v.encode():o.mux(p)
    o.close()
    for ps in(1,2):
        o=av.open(raw,'w',format='mp4');v=o.add_stream('libx264',rate=FPS);v.width,v.height=w,h;v.pix_fmt='yuv420p';v.bit_rate=br;v.codec_context.colorspace=1;v.codec_context.color_primaries=1;v.codec_context.color_trc=1;v.codec_context.color_range=1
        v.options={'preset':'slower','profile':'high','level':'4.0','tune':'film','x264-params':f'pass={ps}:stats={st.replace(chr(92),"/").replace(":",chr(92)+":")}:vbv-maxrate={br*3//1000}:vbv-bufsize={br*6//1000}:keyint=96:aq-mode=3:aq-strength=0.9:mbtree=1'}
        with av.open(mid) as c:
            for fr in c.decode(video=0):
                fr.pict_type=0
                for p in v.encode(fr):o.mux(p)
        for p in v.encode():o.mux(p)
        o.close()
    mux(raw,au,out or os.path.join(FILM,'pro_new.mp4'))
def mux(vf,af,out):
    """그림과 소리를 다시 누르지 않고 한 파일로. 소리가 aac 가 아니면 aac 로 바꿈"""
    tmp=out+'.tmp';o=av.open(tmp,'w',format='mp4',options={'movflags':'+faststart'});V=av.open(vf);A=av.open(af);vs=V.streams.video[0];as_=A.streams.audio[0];ov=o.add_stream_from_template(vs);P=[]
    D=float(vs.duration*vs.time_base)
    for p in V.demux(vs):
        if p.dts is not None:p.stream=ov;P.append((float(p.dts*p.time_base),p))
    if as_.codec_context.name=='aac':
        oa=o.add_stream_from_template(as_)
        for p in A.demux(as_):
            if p.dts is not None and float(p.dts*p.time_base)<D:p.stream=oa;P.append((float(p.dts*p.time_base),p))
    else:
        oa=o.add_stream('aac',rate=48000);oa.bit_rate=128000;rs=av.AudioResampler('fltp','stereo',48000)
        for fr in A.decode(as_):
            for g in rs.resample(fr):
                for p in oa.encode(g):P.append((float(p.dts*p.time_base),p))
        for p in oa.encode():P.append((float(p.dts*p.time_base),p))
    for _,p in sorted(P,key=lambda q:q[0]):
        o.mux(p)
    o.close();V.close();A.close();os.replace(tmp,out);print(out,round(os.path.getsize(out)/1048576,2),'MB',round(D,2),'초')
def audio(src):
    au=os.path.join(FILM,'audio.m4a')
    if os.path.abspath(src)!=au:
        o=av.open(au+'.tmp','w',format='ipod');A=av.open(src);a=A.streams.audio[0]
        if a.codec_context.name=='aac':
            s=o.add_stream_from_template(a)
            for p in A.demux(a):
                if p.dts is not None:p.stream=s;o.mux(p)
        else:
            s=o.add_stream('aac',rate=48000);s.bit_rate=128000;rs=av.AudioResampler('fltp','stereo',48000)
            for fr in A.decode(a):
                for g in rs.resample(fr):
                    for p in s.encode(g):o.mux(p)
            for p in s.encode():o.mux(p)
        o.close();A.close();os.replace(au+'.tmp',au)
    if os.path.exists(os.path.join(FILM,'_v.mp4')):mux(os.path.join(FILM,'_v.mp4'),au,os.path.join(FILM,'pro_new.mp4'))
def sheet(f=None,every=1.5):
    f=f or os.path.join(FILM,'pro_new.mp4');A=[];n=0
    with av.open(f) as c:
        for fr in c.decode(video=0):
            if fr.time>=n*every-1e-4:A.append(small(fr.to_ndarray(format='rgb24'),384,216));n+=1
    grid(A,5,384,216,os.path.join(ROOT,'_v','out','film_sheet.jpg'))
if __name__=='__main__':
    a=sys.argv[1:];cmd=a[0] if a else '';opt={a[i][2:]:a[i+1] for i in range(len(a)-1) if a[i].startswith('--')};q=int(opt.get('q',16))
    if cmd=='snap':snap()
    elif cmd=='shoot':shoot(a[1],q)
    elif cmd=='still':shoot(a[1],q,[float(x) for x in opt.get('at','0.04,.5,.96').split(',')])
    elif cmd=='board':board()
    elif cmd=='cut':cut()
    elif cmd=='audio':audio(a[1])
    elif cmd=='sheet':sheet(a[1] if len(a)>1 else None)
    elif cmd=='stage':stage()
    elif cmd=='js':print(tell({'js':open(a[1],encoding='utf8').read() if os.path.exists(a[1]) else a[1]}))
    elif cmd=='do':print(tell({'x':a[1],'q':q,'at':opt.get('at') and [float(x) for x in opt['at'].split(',')]}))
    elif cmd=='quit':print(tell({'quit':1}))
    elif cmd=='reshoot':snap();shoot(a[1],q);cut();sheet()
    else:print(__doc__)