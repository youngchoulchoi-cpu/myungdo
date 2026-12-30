# 귀문 계정 서버

귀문 전용입니다. 파천의 프로젝트·표·함수·계정과 섞지 않습니다. 아직 어디에도 올리지 않았고, 주소(`g_acc.js` 의 `ACC_API`)가 비어 있는 동안 게임에는 계정 단추가 보이지 않습니다.

## 여는 순서 (사용자가 직접)
1. **새 프로젝트**: supabase.com 에서 새 프로젝트를 만듭니다(무료 요금제, 지역 Seoul). 데이터베이스 비밀번호는 이 저장소에 적지 않습니다.
2. **표 만들기**: 왼쪽 SQL Editor 에 `schema.sql` 전체를 붙여 실행합니다.
3. **함수 올리기**: Supabase CLI 로 아래를 실행합니다. `<프로젝트>` 는 주소 앞의 영문 이름입니다. 이 폴더의 `index.ts`, `core.js` 두 파일을 `supabase/functions/gwimun/` 에 복사한 뒤 올립니다.
   ```
   supabase login
   supabase functions deploy gwimun --no-verify-jwt --project-ref <프로젝트>
   ```
   `--no-verify-jwt` 가 꼭 있어야 합니다(손님이 부르는 함수라 자체 로그인으로 확인). 열쇠는 Supabase 가 함수에 스스로 넣어 주므로 따로 적을 것이 없습니다.
4. **주소 넣기**: `g_acc.js` 의 `ACC_API=''` 에 `https://<프로젝트>.supabase.co/functions/v1/gwimun` 을 넣고 `node tools/mk.js` 뒤 올립니다. 이 주소는 공개돼도 됩니다.
5. **관리자 정하기**: 게임에서 계정을 만든 다음 SQL Editor 에서 실행합니다. 이름은 소문자로 적습니다. 다시 로그인하거나 새로고침하면 적용됩니다.
   ```sql
   update gm_acc set adm = true where key = '계정이름';
   ```

## 알아 둘 것
- 무료 요금제는 한동안 아무도 쓰지 않으면 프로젝트가 쉬고, 만들 수 있는 프로젝트 수와 저장 용량에 한도가 있습니다. 만들 때 Supabase 요금 안내에서 확인하세요. 서버가 쉬어도 게임은 기기 저장으로 그대로 됩니다.
- 비밀번호 해시(PBKDF2 60만 번)가 함수의 계산 시간 한도에 걸려 로그인이 실패하면 `core.js` 의 `LIM.it` 를 줄이고 다시 올립니다. 이미 만든 계정은 만들 때의 횟수를 기억하므로 그대로 됩니다.
- 잘못 덮은 기록은 `gm_bak` 표에 계정마다 5개까지 남습니다.
- 다른 주소에서 게임을 열게 되면 함수 환경값 `GM_ORIGIN` 에 쉼표로 적습니다.

## 파일
| 파일 | 하는 일 |
|---|---|
| core.js | 하는 일 전부(계정, 들어가기, 저장, 시도 제한). 시험 서버도 같은 것을 씀 |
| index.ts | Supabase 에서 core.js 를 돌리는 껍데기 |
| schema.sql | 표와 권한 |
| mock.mjs | 시험 서버. `node server/mock.mjs 18951` 뒤 127.0.0.1 게임에서 `localStorage['mdo.api']='http://127.0.0.1:18951/'` |
