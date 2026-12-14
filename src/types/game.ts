export type PlatformCategory =
  | 'popular'
  | 'arcade'
  | 'nes'
  | 'snes'
  | 'genesis'
  | 'gba'
  | 'gb'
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

export interface RetroGame {
  id: string;
  title: string;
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
