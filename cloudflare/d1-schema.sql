-- D1(gembrother-rom-db, gembrother-rom-db2) 스키마
-- ROM 바이너리(rom_chunks, roms)는 R2(gembrother-rom-storage)로 분리됨
-- 2026-12-16 갱신: 운영(live) D1 의 실제 컬럼명과 일치시킴
--   - board_posts: board_type / author_nickname / updated_at (board, user_id 컬럼 없음)
--   - game_comments: author_nickname (user_id 컬럼 없음)
--   - board_posts.platform / request_status / author_id 는 Worker 가 PRAGMA table_info 로
--     확인한 뒤 없으면 ALTER TABLE ADD COLUMN 으로 보강한다.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE,
  email TEXT,
  nickname TEXT,
  password_hash TEXT,
  role TEXT DEFAULT 'user',
  status TEXT DEFAULT 'active',
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  category TEXT,
  title TEXT NOT NULL,
  r2_key TEXT,
  file_name TEXT,
  file_size INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS game_titles (
  game_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  localized_titles TEXT,
  updated_at INTEGER
);

CREATE TABLE IF NOT EXISTS game_thumbnails (
  game_id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS game_comments (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  author_nickname TEXT,
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS board_posts (
  id TEXT PRIMARY KEY,
  board_type TEXT NOT NULL,
  author_nickname TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  platform TEXT,
  request_status TEXT DEFAULT 'pending',
  author_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
