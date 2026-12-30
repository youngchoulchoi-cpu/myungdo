# 배경음악과 효과음 만드는 틀

## 배경음악 (snd/m_*.mp3, snd/mus.json)
- 사람이 만든 곡만 씀: Scott Buckley (CC BY 4.0) 곡에서 되풀이할 대목을 loop.py 로 자름. 만든 사람 칸(g_ui.js cred)과 LICENSE-3RD.txt 의 이름을 지우지 말 것.
- AI(ACE-Step)로 만든 곡은 「트로트 건반 소리」로 들린다는 지적을 받아 모두 뺐음. 국악기를 넣어 달라는 주문은 전자 건반처럼 뭉개지기 쉬움.
- 바탕은 웅장하고 잔잔하게. 아쟁·해금처럼 찢어지는 높은 현은 쓰지 않음(loop.py 의 soft 가 1.5~7kHz 의 뾰족한 음을 누름).
- 이름은 g_snd.js 의 MFB 표에서 필드 갈래(d_world.js 의 th)·town1~5·boss1~5 에 짝지음. 나온 길이(sec)는 mus.json 에 적고 `node tools/mk.js`.

## 효과음 (snd/sfx.mp3, snd/sfx.json)
- 악기 녹음: VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE, CC0). 원본 녹음은 저장소에 넣지 않음.
- 순서: 깃허브의 파일 목록(git/trees?recursive=1)을 vsco.json 으로 저장 → `python get.py vsco.json vsco` → `python inst.py vsco inst.pkl` → `python sfx.py mus` →
  `ffmpeg -i mus/sfx.wav -ac 1 -codec:a libmp3lame -q:a 4 snd/sfx.mp3`, `mus/sfx.json` → `snd/` → `node tools/mk.js`
