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
