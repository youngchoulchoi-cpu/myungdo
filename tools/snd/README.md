# 배경음악과 효과음 만드는 틀

- 악기 녹음: VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE, CC0). 원본 녹음은 저장소에 넣지 않음.
- 곡과 효과음은 여기 글로 적은 것을 numpy 로 녹음해 만듦. 곡은 모두 새로 지음.

순서: 깃허브의 파일 목록(git/trees?recursive=1)을 vsco.json 으로 저장 →
`python get.py vsco.json vsco` → `python inst.py vsco inst.pkl` → `python songs.py town mus` (moor dry swamp hell snow cave boss) → `python sfx.py mus` →
`ffmpeg -i mus/town.wav -codec:a libmp3lame -q:a 3 snd/m_town.mp3`, `ffmpeg -i mus/sfx.wav -ac 1 -codec:a libmp3lame -q:a 4 snd/sfx.mp3`, `mus/sfx.json` → `snd/` → `node tools/mk.js`

곡의 빠르기나 박 수를 바꾸면 g_snd.js 의 MSEC 도 같이 고칠 것(되풀이 자리).
