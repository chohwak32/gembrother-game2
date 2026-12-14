export interface GameMetadataRecord {
  id: string;
  platform: string;
  title: string;
  r2_key?: string | null;
  file_name?: string | null;
  file_size?: number;
  created_at: number;
}

export const NON_ROM_TABLES = [
  "users",
  "games",
  "game_thumbnails",
  "game_comments",
  "board_posts",
] as const;
