# GEMBROTHER 레트로 바이럴 리디자인 변경 내역

## 디자인
- 팔레트: 네온 아케이드 (void #0E0826 / panel #1A1040 / pink #FF2E88 / cyan #27E8FF / coin #FFD23F / cream #FFF4D6)
- 폰트: 네오둥근모(한글 픽셀, jsDelivr CDN) + Press Start 2P + Noto Sans KR(본문)
- 전체 화면 옅은 CRT 주사선, 픽셀 버튼(`.pixel-btn`), 픽셀 프레임(`.pixel-frame`), 신스웨이브 그리드 (`src/index.css`)

## 바이럴 장치 (신규 파일)
- `HeroBanner.tsx`  : INSERT COIN 코인 투입 히어로 (효과음, CREDIT 카운터, 코나미 커맨드 이스터에그)
- `MarqueeTicker.tsx`: "카트리지 후~ 불던 그 시절" 공감 밈 티커
- `RetroQuiz.tsx` + `data/retroQuiz.ts`: 6문항 "나는 어떤 레트로 게이머?" 테스트
   - 결과 카드 1080x1350 PNG 저장/공유(Web Share), 결과 링크 `/?r=유형` 로 친구가 열면 "친구는 ○○ 나왔어요" 배너
- `ShareButtons.tsx`, `FloatingShare.tsx`: X / Facebook / Threads / LINE / 링크 복사 / 기기 공유 + 우하단 고정 SHARE 버튼
- `utils/retroFx.ts` (8비트 효과음·공유 유틸), `utils/viralText.ts` (ko/en/ja/zh 문구)
- `public/og-image.png`: SNS 미리보기 이미지 (1200x630)

## 수정한 기존 파일
- `index.html`: 제목/OG/Twitter 메타, og:image, 폰트
- `App.tsx`: 히어로·티커·퀴즈·플로팅 공유 배치, 푸터(CONTINUE?) 교체
- `TopBar.tsx`, `CentralPlayer.tsx`: 스타일, "레트로 테스트" 메뉴, 게임별 공유 버튼, 시작 버튼 코인 효과음
- 전 컴포넌트: 색상 토큰 일괄 치환 (로직 변경 없음)
