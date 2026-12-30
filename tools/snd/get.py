import json,re,os,sys,urllib.request,urllib.parse,concurrent.futures as F,time
d=json.load(open(sys.argv[1]));out=sys.argv[2]
R=[(r'Strings/Violin Section/(susVib|Trem)/','v'),(r'Strings/Violin Section/Spic/.*_v2_',''),(r'Strings/Viola Section/susvib/',''),(r'Strings/Viola Section/spic/.*_v2_',''),(r'Strings/Cello Section/susvib/',''),(r'Strings/Cello Section/spic/.*_v2_',''),(r'Strings/Cello Section/pizzT/.*_v2_',''),(r'Strings/Solo Contrabass/SusVib/',''),(r'Strings/Solo Contrabass/Spic/',''),(r'Strings/Harp/',''),(r'Brass/F Horn/sus/(.*_v[23]_|.*_[DF]4_v1)',''),(r'Brass/F Horn/stac/.*_v[23]_',''),(r'Brass/Tenor Trombone/sus/.*_v[23]_',''),(r'Brass/Tenor Trombone/stac/.*_v3_',''),(r'Brass/Trumpet/sus/.*_v3_',''),(r'Brass/Tuba/sus/.*_v2_',''),(r'Woodwinds/Flute/susvib/',''),(r'Woodwinds/Oboe/Vib/.*_v1_',''),(r'Woodwinds/Bassoon/vib/.*_v1_',''),(r'Percussion/Timpani/T',''),(r'Percussion/Timpani/Rolls/.*_v3_',''),(r'drums/bass/bdrum_(f_1|ff_1|fff_1|mp_1|muted_ff_1|muted_fff_1|muted_mf_1|roll1)\.wav',''),(r'Cymbals/susp/susp_hit_softmall_(roll2_cresc|ff|mp)\.wav',''),(r'Cymbals/clash/crash_hit_(ff|fff)_loose\.wav',''),(r'giant/mallet/.*wav',''),(r'tenor_lower/tenor_(ff|f|mf)_[12]\.wav',''),(r'Percussion/Glock/.*wav','')]
L=[t for t in d['tree'] if t['type']=='blob' and t['path'].endswith('.wav') and any(re.search(a,t['path']) for a,_ in R)]
print(len(L),round(sum(t['size'] for t in L)/1e6),'MB',flush=True)
if len(sys.argv)>3:sys.exit()
def g(t):
    p=os.path.join(out,*t['path'].split('/'))
    if os.path.exists(p) and os.path.getsize(p)==t['size']:return 1
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for k in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request('https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/'+urllib.parse.quote(t['path']),headers={'User-Agent':'generic-client'}),timeout=90).read()
            if len(b)!=t['size'] or b[:4]!=b'RIFF':raise ValueError('크기나 형식 다름')
            open(p,'wb').write(b);return 1
        except Exception as e:er=e;time.sleep(2)
    print('못 받음',t['path'],er,flush=True);return 0
with F.ThreadPoolExecutor(8) as x:r=list(x.map(g,L))
print('받음',sum(r),'/',len(L),flush=True)
