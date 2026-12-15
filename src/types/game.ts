export type PlatformCategory =
  | 'popular'
  | 'arcade'
  | 'nes'
  | 'snes'
  | 'genesis'
  | 'pce'
  | 'gba'
  | 'gb'
  | 'gbc'
  | 'nds'
  | 'n64'
  | 'psx'
  | 'favorites';

export interface LocalRomConfig {
  blobUrl: string;
  core: string;
  fileName: string;
  fileSize: number;
  biosUrl?: string;
  isPersistedInDb?: boolean;
}

export type LocalizedGameTitles = Partial<Record<'ko' | 'en' | 'ja' | 'zh', string>>;

export function resolveLocalizedGameTitle(
  game: { id?: string; pageUrl?: string; title: string; localizedTitles?: LocalizedGameTitles },
  locale: 'ko' | 'en' | 'ja' | 'zh',
  customTitles?: Record<string, string>,
  customLocalizedTitles?: Record<string, LocalizedGameTitles>
): string {
  const byMap =
    (game.id && customLocalizedTitles?.[game.id]) ||
    (game.pageUrl && customLocalizedTitles?.[game.pageUrl]) ||
    game.localizedTitles;
  if (byMap) {
    const picked =
      byMap[locale] ||
      byMap.ko ||
      byMap.en ||
      byMap.ja ||
      byMap.zh;
    if (picked && picked.trim()) return picked.trim();
  }
  const flat =
    (game.id && customTitles?.[game.id]) ||
    (game.pageUrl && customTitles?.[game.pageUrl]);
  if (flat && flat.trim()) return flat.trim();
  return game.title;
}

export interface RetroGame {
  id: string;
  title: string;
  localizedTitles?: LocalizedGameTitles;
  platform: string;
  category?: PlatformCategory;
  genre?: string;
  year?: string;
  pageUrl: string;
  embedUrl?: string;
  thumbnail?: string;
  fallbackImage: string;
  controlsHint?: string;
  createdAt?: string;
  localRom?: LocalRomConfig;
}

export interface UserAccount {
  id: string;
  username: string;
  nickname: string;
  email?: string;
  role: 'user' | 'admin';
  status?: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

export type BoardType = 'request' | 'free';
export type RequestStatus = 'pending' | 'in_progress' | 'completed';

export interface BoardPost {
  id: string;
  boardType: BoardType;
  title: string;
  content: string;
  platform?: string;
  requestStatus?: RequestStatus;
  authorId?: string;
  authorNickname: string;
  likesCount?: number;
  createdAt: string;
  updatedAt?: string;
}
