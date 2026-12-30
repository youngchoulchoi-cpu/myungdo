# 배경음악과 효과음 만드는 틀

## 배경음악 (snd/m_*.mp3, snd/mus.json)
- AI 작곡: ACE-Step 1.5 (https://github.com/ace-step/ACE-Step-1.5, MIT). 주문 문구는 songs_ai.py.
  `ACE_DIR=받은폴더 python gen_ai.py acestep-v15-sft 40 11,22` → 곡마다 두 벌(flac).
- loop.py 의 go(이름, '', 나갈폴더, 파일, ((시작 범위),(길이 범위),크기dB)) 로 되풀이 구간을 잘라 mp3 로 만들고, 나온 길이(sec)를 mus.json 에 적음 → `node tools/mk.js`
- 이름은 필드 갈래(d_world.js 의 th), town1~5, boss1~5, boss(이름난 적). 새 갈래를 만들면 곡을 넣거나 g_snd.js 의 MFB 에 대신 곡을 적기.
- m_boss.mp3 는 Scott Buckley 의 Goliath (CC BY 4.0). 만든 사람 칸의 이름을 지우지 말 것.

## 효과음 (snd/sfx.mp3, snd/sfx.json)
- 악기 녹음: VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE, CC0). 원본 녹음은 저장소에 넣지 않음.
- 순서: 깃허브의 파일 목록(git/trees?recursive=1)을 vsco.json 으로 저장 → `python get.py vsco.json vsco` → `python inst.py vsco inst.pkl` → `python sfx.py mus` →
  `ffmpeg -i mus/sfx.wav -ac 1 -codec:a libmp3lame -q:a 4 snd/sfx.mp3`, `mus/sfx.json` → `snd/` → `node tools/mk.js`
