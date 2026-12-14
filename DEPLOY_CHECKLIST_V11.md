# GemBrother v11 배포 및 R2/D1 바인딩 점검 가이드

1. `wrangler.toml` 확인
   - `ROM_BUCKET` 바인딩 버킷명: `gembrother-rom-storage`
   - `DB_PRIMARY` / `DB_SECONDARY`: 실제 D1 `database_id`로 교체
2. 빌드 및 배포
   - `npm run build`
   - `npx wrangler deploy`
3. API 동작 확인
   - `GET /api/roms/list?prefix=` -> `ok: true`, `objects` 배열 확인
   - `GET /api/roms/download?key=<키>` -> `200` 및 ROM 바이너리 응답 확인
   - `GET /api/db/games` -> `games` 배열 확인
4. 라우팅 확인
   - 커스텀 도메인이나 Pages를 쓰는 경우 `/api/*` 요청이 `rom-db-worker.mjs`로 전달되는지 확인
