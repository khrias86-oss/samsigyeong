# H06 감사 기록

측정: 2026-12-31, Chromium 390×844. 결과를 다시 내려면 `qa/legacy_audit.py`, `qa/legacy_growth.py`.

## 핵심 결함
1. **완주 불가(원본).** 되돌리기 기록에 상태 전체(기록 포함)를 복사해 클릭마다 2배로 커짐. 22번째 클릭 2.3초, 23번째부터 `Invalid string length` 오류로 진행 불가. 공개판에서 수정, 38번 클릭으로 완주.
2. **조작 없음.** 문지르기, 회전, 박리, 조율이 모두 글자 버튼.
3. **엔딩 잠금 없음.** 신뢰 50·배지 0에서 #8 비밀 엔딩 진입.
4. **저장 없음.** 새로고침하면 처음으로.
5. **빌드 실패.** `index.html`, `src/main.tsx`, `tsconfig.json` 없음.
6. **분량.** 59장면, 53선택, 대사와 선택지 8,171자. 한 번 완주에 화면 글자 6,058자, 분당 500자로 약 12분. 제목 표기는 535분 이상(Ch.3 제외).
7. **개발 메모 노출.** Ch.3 끝에 "Sprint 2 완료", 챕터 제목에 "50분"과 "WOW #4".
8. **그림과 장면 불일치.** 수장고 장면에 광화문 광장, 인물 표정 시트를 배경으로 사용.

## 판정표

| 대상 | 판정 | 이유와 처리 |
|---|---|---|
| BG 7장, CG_1442 2장, CG_END 6장, OVL_1442_BLUEPRINT | 유지 | 워터마크 제거 후 층 분리 |
| UI_PHOTOBOOTH_FRAME | 유지 | 가운데를 투명 처리 |
| CHAR_GRANDPA, CHAR_HAERIN, CHAR_JANG | 고쳐 씀 | 네 칸을 잘라 인물 초상으로 |
| PROP_JADE_NORIGAE_BACK, SCAN | 고쳐 씀 | 배경 제거, 회전·투시 퍼즐 |
| UI_EVIDENCE_CARDS | 고쳐 씀 | 카드 3장으로 분리 |
| UI_FAKE_SHARDS | 폐기 | 셰이더로 대체 |
| EndingResolver, SaveManager, SolarSlotScheduler | 고쳐 씀 | 규칙은 쓸 만함. 실제 코드로 검사 |
| tokens.json, lexicon.json | 고쳐 씀 | 색과 번역 어휘의 출발점 |
| SamsigyeongEngine, FlowchartEngine, ChapterLoader, TranslationMatcher, AudioCrossfader, ShaderBatchController, TactileJuiceController | 폐기 | 새 상태 구조와 맞지 않거나 이름만 있음 |
| src/ui 9개, src/shaders 4개, mobile390Guard.css | 폐기 | 글자 버튼 구조, 불러오는 곳 없음 |
| data/chapters 10개 | 폐기(줄거리만 참고) | 요약 대본 |
| scripts 15개, state 전체 | 폐기 | 추정치와 문자열 검사, 점수 직접 입력 |
| dist_html5/index.html | 폐기(비교용 보존) | `legacy/v4` |
| sw.js, vercel.json, deploy 스크립트 | 폐기 | 하위 경로에서 캐시 실패, 강제 푸시 포함 |

워터마크: 뚜렷함 15장, 희미함 2장(UI_FAKE_SHARDS, UI_PHOTOBOOTH_FRAME), 나머지 7장은 육안으로 보이지 않음.
