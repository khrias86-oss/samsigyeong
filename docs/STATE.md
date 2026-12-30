# 진행 상태 (이어받을 때 먼저 읽기)

- H00 = 2026-12-31 00:01 KST. H72 = 2027-01-03 00:01.
- 공개 주소 https://khrias86-oss.github.io/samsigyeong/ (`main` 푸시 → 자동 배포). 기존판은 `/v4/`.
- 원본 자료: Drive 폴더 113aEDICnYdHol3o3JF_EFVxkE_ioazs0 (01~09)

## 확정된 결정 (사용자 승인 2026-12-31 00:01)
1. 10챕터와 8개 엔딩을 모두 담되 1.5~2시간으로 압축
2. 공개 저장소와 GitHub Pages 사용
3. 제미나이 CLI 대신 후속 도구 `agy`로 Gemini 사용. 잔여 5%에서 중단. `agy usage`로 확인. Gemini 주간 한도는 12-31 07:22 초기화
4. 추가 결제 없음. Higgsfield 크레딧 41.5는 꼭 필요할 때만 사용하고 먼저 비용 확인

## 보고 규칙
- H12~H72 6시간마다 PPT·PDF·실제 플레이 영상. 실제 측정값만. 약점을 먼저 적기
- PDF는 Noto Sans CJK KR, PPT는 Malgun Gothic

## 일 나누기 (사용자 지시 2026-12-31 00:17: 제미나이를 최대한 써서 Claude 토큰을 아낄 것)
- 그림, 대본 초고, 퍼즐 구현, 검사 코드는 `docs/tickets/`로 agy에 맡긴다. Claude는 지시, 통합, 최종 검수만
- 07:22 뒤 순서: T1·T3·T4 동시 → T2·T5·T6 → T7. 결과는 요약(`docs/tickets/out/`)과 검사 결과만 읽는다
- 맥 작업 폴더 `~/claude/samsigyeong/repo` (git은 Xcode 약관 미동의로 멈춤. 동의는 사용자가 해야 함. 그동안 gh 압축본 사용)

## 새 게임
- 핵심 규칙은 `src/core/field.ts`. 한 번 닦으면 지금, 또 닦으면 옛날, 더 닦으면 앞날
- 검사: `npm test`, `npm run build`, `python3 qa/play_ch01a.py`
- 공개 주소 실측(맥 크롬, M5, 390×844): 60fps, 처음 1초만 38fps. 아이폰 미확인
- 임시 그림: gate_2026은 엔딩 그림을 빌려 씀. T2가 끝나면 교체

## 할 일
- [x] H06 기존판 공개, 감사, 첫 보고
- [x] H14 설계서 4종, 문지르는 첫 10초 시제품 (`/next/`)
- [ ] H38 새 엔진, Ch.1~2 완성, Ch.3~10 확장
- [ ] H54 독립 검수 2회 이상과 개선
- [ ] H66 기기·오프라인·접근성 점검
- [ ] H72 정식 런칭
