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

## 타격·피격 소리 (snd/hsd.mp3, g_hsd.js 안의 표)
- 녹음 없이 hsd.py 가 빚음(물체의 울림·부서지는 알갱이·바람). 필요한 것: numpy scipy numba soundfile. 환경 변수 HSQ=.56 이 지금 크기(700KB 아래)
- `python tools/snd/hsd.py 임시폴더` → snd/hsd.mp3 와 g_hsd.js 의 HSX 표가 함께 바뀜 → 묶기. 조각의 크기(dB)는 REG 표에서

## 새 효과음 (snd/x_*.mp3, g_sfn.js)
- 지금 게임이 쓰는 것. 몸에 닿는 소리(쇠·뼈·가죽·돌·불·얼음·벼락)는 fx.py·fx2.py 가 빚고, 그 밑에 북·나무·징 녹음을 섞음. 가락과 화음은 넣지 않음.
- 녹음: VSCO 2 Community Edition, Versilian Studios(Sam Gossner, Simon Dalzell), https://github.com/sgossner/VSCO-2-CE, **CC0 1.0**. Percussion, Timpani, VSCO 1 drums 를 내려받아 저장소 밖에 둠. 원본은 저장소에 넣지 않음.
- `VSCO=녹음폴더 python -I fx2.py 조각폴더` → `python -I pack.py 조각폴더 저장소`(snd/x_*.mp3 와 g_sfn.js 의 SFT 표가 바뀜) → 묶기. 크기(dB)는 fx2.py 의 REG 표.
- 늘 쓰는 것은 x_core 한 장, 나머지는 이름마다 한 파일이라 드는 것만 받음. x_v_* 는 옛 모음(sfx.mp3)의 목소리를 그대로 떼어 낸 것.
- sfx.mp3, hsd.mp3, SXI 는 x_core 를 못 받을 때의 대신. 다음 판까지 지우지 않음.

## 몸으로 치는 소리와 사람 목소리 (snd/x_m_*.mp3, snd/x_o_*.mp3, g_blow.js)
- 치는 소리 blow.py: 들어 올림(m_lift), 바람(m_airh·m_airm), 부딪힘(m_ham·m_ax2·m_one·m_cut·m_pole·m_fist), 땅(m_grd), 아주 낮은 악기(m_orc), 함성 밑받침(m_swl·m_swb). 악기는 같은 VSCO 2 CE(CC0)의 금관·저음 현 열다섯 음을 더 받음(Trombone, Tuba, Contrabass, Cello 쪽). 환경 변수 VLOW 가 그 폴더.
- 목소리 vox.py: 이 PC 의 VoxCPM2(Apache-2.0)로 낸 것을 다듬음. 이름은 o_직업_h 세게 · l 가볍게 · s 주문(도술사는 sf 불, sl 벼락, si 얼음) · u 맞음 · d 쓰러짐, o_bar_r번호 함성(…v 골짜기 꼬리, …y 마당 꼬리), o_men_a·b 군사들의 대답. 고른 것은 vox_pick.json.
- `python -I blow.py 조각폴더` → `python -I vox.py 목소리폴더 조각폴더 vox_pick.json` → `python -I pack.py 조각폴더 저장소` → 묶기.
- 내보내기: g_blow.js 맨 위 `BLW_SHIP=1`. 0 이면 예전 소리 그대로이고, 주소에 `?blw=1` 을 붙인 때만 새 소리.
