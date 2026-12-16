# v23 D1/R2 분리 배포 체크리스트

1. wrangler.toml의 database_id를 실제 UUID로 교체
   - DB_PRIMARY: gembrother-rom-db
   - DB_SECONDARY: gembrother-rom-db2
   - ROM_BUCKET: gembrother-rom-storage
2. D1 정리 확인
   - rom_chunks, roms 테이블 제거 여부 확인
   - games 테이블의 r2_key, file_name, file_size 컬럼 확인
3. 빌드 및 배포
   - npm run build
   - npx wrangler deploy
4. 스모크 테스트
   - GET / (홈/SPA 화면 표시)
   - GET /api/d1/status (ok: true)
   - POST /api/roms/upload -> R2 저장
   - GET /api/roms/download?key=... -> R2 다운로드
   - GET/POST /api/d1/:table -> ROM 외 데이터 저장/조회

---

# 2026-12 보안 패치 배포 체크리스트 (인증·게시판)

1. Worker Secret 설정 (필수)
   - `npx wrangler secret put ADMIN_PASSWORD` : 관리자 로그인 비밀번호. 없으면 `/api/admin/login`이 503으로 실패합니다.
     기존에 프론트엔드 번들에 하드코딩돼 있던 비밀번호는 삭제했으므로 **반드시 새 값으로 교체**하세요.
   - `npx wrangler secret put AUTH_SECRET` (권장) : 토큰 HMAC 서명 키(임의의 긴 문자열).
     없으면 D1 `app_settings`에 무작위 값을 1회 생성해 사용합니다. 값을 바꾸면 전원 재로그인됩니다.
2. 배포
   - `npm run build`
   - `npx wrangler deploy`
3. 배포 후 스모크 테스트
   - `git`/`curl` 등으로 `GET /api/d1/users` → 401 (관리자 토큰 없이는 접근 불가)
   - `GET /api/admin/settings` → 401
   - 관리자 로그인(`admin` 계정) → 성공 후 관리자 패널에서 메일 설정 조회 → 200
   - 회원 로그인 후 게시판 글 작성 → 새로고침 후에도 글이 남아 있는지 확인(DB 저장 확인)
   - 관리자로 요청 처리 상태 변경 → 새로고침 후에도 유지되는지 확인
4. 주의
   - 게시판 글 작성·삭제는 회원 로그인이 필요합니다(비회원은 열람만).
   - 비밀번호 재설정은 Resend 메일 발송이 성공해야만 비밀번호가 바뀝니다(응답으로 임시 비밀번호를 주지 않음).
