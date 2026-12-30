# 프롤로그 목소리: Qwen3-TTS VoiceDesign (Apache 2.0). python voice.py 모델폴더 나올폴더 씨앗,씨앗 배역,배역
import sys, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
MD, OUT, SEEDS, WHO = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')], sys.argv[4].split(',')
R = {
 'nar': ('인조 임금 때의 일이다. 전쟁은 끝났으나… 죽은 자가, 산 자보다 많았다.\n\n셋째 왕자, 무명대군. 그는 그 전쟁에서… 어머니를 잃었다.\n\n왕자는 죽은 이를 되살린다는 금서를 찾아, 다섯 방위에 묻힌 봉인을… 하나씩, 열기 시작했다.\n\n그날 밤… 귀문이 열렸다.\n\n역병이 골짜기를 삼키고, 메마른 땅이 갈라졌다. 물에 잠긴 자들은, 밤마다 걸어 나왔다.\n\n모두가 달아나는 길을… 홀로, 거슬러 오르는 자가 있었다.\n\n저승의 문을 닫을 자… 그대뿐이다.',
  '육십대 한국인 남성 원로 성우. 아주 낮고 굵으며 살짝 갈라지는 목소리. 어두운 영화 예고편과 사극의 내레이션처럼 천천히, 숨을 섞어 무겁게 말한다. 문장 사이를 길게 쉰다. 처음에는 슬픔을 누르며 나직하게, 뒤로 갈수록 긴박하고 비장하게.'),
 'pr1': ('어머니… 소자가… 반드시, 반드시 모시러 가겠습니다.', '이십대 후반 한국인 남성 배우. 사극 속 조선의 왕자. 어머니를 잃고 울음을 참으며 떨리는 목소리로 속삭이듯 말한다. 숨이 흐트러지고 목이 멘다. 절절하고 슬프다.'),
 'pr2': ('열려라… 열리란 말이다!', '이십대 후반 한국인 남성 배우. 사극 속 조선의 왕자. 슬픔이 광기로 바뀌어 처음엔 이를 악물고 낮게, 끝에서는 목이 터져라 절규하며 외친다.'),
 # 고른 것은 씨앗 35(dem_b5). 영어 지시가 한국어 지시보다 훨씬 낮고 거칠게 나옴(기본음 77Hz 대 156~311Hz)
 'dem': ('문을 연 자가… 누구냐.', 'A gigantic demon king. Extremely deep, thick, heavy bass male voice, very low pitch, gravelly and hoarse with throat growl, slow and menacing, powerful chest resonance, like a monster in a dark fantasy game.'),
 'wom': ('살려 주세요! 누가… 누가 좀, 살려 주세요!', '삼십대 한국인 여성 배우. 괴물에게 쫓기며 겁에 질려 울부짖는다. 숨이 가쁘고 목소리가 갈라지며 절박하게 소리친다.'),
}
m = Qwen3TTSModel.from_pretrained(MD, device_map='cuda:0', dtype=torch.bfloat16)
for w in WHO:
    for s in SEEDS:
        torch.manual_seed(s); t = time.time()
        a, sr = m.generate_voice_design(text=R[w][0], language='Korean', instruct=R[w][1])
        sf.write(f'{OUT}/{w}_{s}.wav', a[0], sr); print(w, s, round(len(a[0]) / sr, 1), '초 소리,', round(time.time() - t), '초 걸림', flush=True)
