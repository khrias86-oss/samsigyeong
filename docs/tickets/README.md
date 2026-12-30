# 안티그래비티(Gemini) 작업표

목적: 분량이 큰 일은 Gemini가 하고, Claude는 지시·검수·통합만 한다.

## 실행 방법 (맥)
```
# 맥의 git은 Xcode 약관 동의 전까지 멈춰 있다. 그동안은 압축본으로 받는다
cd ~/claude/samsigyeong && gh api repos/khrias86-oss/samsigyeong/tarball/main > r.tgz && tar xzf r.tgz -C repo --strip-components 1 && cd repo
agy usage                              # Gemini 잔여 5% 이하이면 중단
agy -p "docs/tickets/T3.md를 읽고 그대로 수행" --mode accept-edits --model gemini-4-neon-high --print-timeout 30m
```
티켓마다 폴더를 따로 복사해 쓴다(`T3/`, `T4/`…). 바뀐 파일은 `gh release upload`로 올려 Claude가 받는다. 서로 다른 파일을 만지는 티켓만 함께 돌린다.

| 티켓 | 내용 | 모델 | 먼저 끝나야 할 것 |
|---|---|---|---|
| T1 | 주연 4인 그림 | 그림이 되는 모델 | 없음 |
| T2 | 배경 그림 | 그림이 되는 모델 | 없음 |
| T3 | 빛·번짐·기억 태우기, Ch.1 뒷부분 | neon-high | 없음 |
| T4 | 대본 Ch.2~10 초고 | neon-high | 없음 |
| T5 | 퍼즐 6종 | neon-high | T3 |
| T6 | 저장, 엔딩 판정, 10만 판 검사 | carbon-high | T3 |
| T7 | 적대적 검수(고치지 말고 결함만 보고) | helium-high | T3~T6 |

## 모든 티켓의 공통 규칙
- 설계서 4종(`docs/*_FINAL.md`)과 어긋나면 멈추고 어긋난 점을 적는다.
- `npm run build`와 `npm test`를 실제로 돌리고 마지막 출력 20줄을 결과에 붙인다. 돌리지 못했으면 "못 돌림"이라고 쓴다.
- 추정한 수치, 스스로 매긴 점수, 문자열 검색으로 하는 합격 판정은 쓰지 않는다.
- 화면 글자에 개발 용어를 내지 않는다. 퍼즐의 답을 버튼 이름에 쓰지 않는다.
- `git push`, 배포, 파일 삭제는 하지 않는다. 파일만 남긴다.
- 끝나면 `docs/tickets/out/T번호.md`에 한 일, 못 한 일, 의심되는 곳을 30줄 안으로 적는다.
