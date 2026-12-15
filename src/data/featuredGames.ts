import type { PlatformCategory, RetroGame } from '../types/game';

export const FEATURED_GAMES: RetroGame[] = [
  {
    id: 'local-gba-demo',
    title: 'Game Boy Advance (.gba) ROM 슬롯',
    platform: 'Game Boy Advance (GBA)',
    category: 'gba',
    genre: 'ROM 에뮬레이터',
    year: '2001',
    pageUrl: 'local://gba-slot',
    thumbnail: '/screenshots/gba.png',
    fallbackImage: '/screenshots/gba.png',
    controlsHint: '방향키 이동 · Z(B) / X(A) · Q/W(L/R) · Enter Start',
  },
  {
    id: 'local-gbc-demo',
    title: 'Game Boy Color (.gbc) ROM 슬롯',
    platform: 'Game Boy Color (GBC)',
    category: 'gbc',
    genre: 'ROM 에뮬레이터',
    year: '1998',
    pageUrl: 'local://gbc-slot',
    thumbnail: '/screenshots/gbc.png',
    fallbackImage: '/screenshots/gbc.png',
    controlsHint: '방향키 이동 · Z(B) / X(A) 버튼 · Shift Select · Enter Start',
  },
  {
    id: 'local-gb-demo',
    title: 'Game Boy (.gb) ROM 슬롯',
    platform: 'Game Boy (GB)',
    category: 'gb',
    genre: 'ROM 에뮬레이터',
    year: '1989',
    pageUrl: 'local://gb-slot',
    thumbnail: '/screenshots/gb.png',
    fallbackImage: '/screenshots/gb.png',
    controlsHint: '방향키 이동 · Z(B) / X(A) 버튼 · Shift Select · Enter Start',
  },
  {
    id: 'local-n64-demo',
    title: 'Nintendo 64 (.n64 / .z64) ROM 슬롯',
    platform: 'Nintendo 64 (N64)',
    category: 'n64',
    genre: 'ROM 에뮬레이터',
    year: '1996',
    pageUrl: 'local://n64-slot',
    thumbnail: '/screenshots/n64.png',
    fallbackImage: '/screenshots/n64.png',
    controlsHint: '방향키 아날로그 · Z/X(B/A) · Enter Start',
  },
  {
    id: 'local-arcade-demo',
    title: 'Arcade / MAME / NeoGeo (.zip) ROM 슬롯',
    platform: 'Arcade / NeoGeo (ZIP)',
    category: 'arcade',
    genre: '아케이드 ROM',
    year: '1990',
    pageUrl: 'local://arcade-slot',
    thumbnail: '/screenshots/arcade.png',
    fallbackImage: '/screenshots/arcade.png',
    controlsHint: '방향키 이동 · Z/X/A/S 액션 · Shift 코인 투입 · Enter 시작',
  },
  {
    id: 'local-nes-demo',
    title: 'NES / Famicom (.nes) ROM 슬롯',
    platform: 'NES / Famicom',
    category: 'nes',
    genre: 'ROM 에뮬레이터',
    year: '1983',
    pageUrl: 'local://nes-slot',
    thumbnail: '/screenshots/nes.png',
    fallbackImage: '/screenshots/nes.png',
    controlsHint: '방향키 이동 · Z(B) / X(A) 버튼 · Shift Select · Enter Start',
  },
  {
    id: 'local-snes-demo',
    title: 'SNES / Super Famicom (.smc / .sfc) ROM 슬롯',
    platform: 'SNES / Super Famicom',
    category: 'snes',
    genre: 'ROM 에뮬레이터',
    year: '1990',
    pageUrl: 'local://snes-slot',
    thumbnail: '/screenshots/snes.png',
    fallbackImage: '/screenshots/snes.png',
    controlsHint: '방향키 이동 · Z/X/A/S(B/A/Y/X) · Q/W(L/R) · Enter Start',
  },
  {
    id: 'local-genesis-demo',
    title: 'Mega Drive / Genesis (.md / .gen) ROM 슬롯',
    platform: 'Mega Drive / Genesis',
    category: 'genesis',
    genre: 'ROM 에뮬레이터',
    year: '1988',
    pageUrl: 'local://genesis-slot',
    thumbnail: '/screenshots/genesis.png',
    fallbackImage: '/screenshots/genesis.png',
    controlsHint: '방향키 이동 · Z(A) / X(B) / C(C) · Enter Start',
  },
  {
    id: 'local-psx-demo',
    title: 'PlayStation 1 (.ps1 / .bin / .iso) ROM 슬롯',
    platform: 'PlayStation 1 (PS1)',
    category: 'psx',
    genre: 'ROM 에뮬레이터',
    year: '1994',
    pageUrl: 'local://psx-slot',
    thumbnail: '/screenshots/arcade.png',
    fallbackImage: '/screenshots/arcade.png',
    controlsHint: '방향키 이동 · Z/X/A/S(×/○/□/△) · Q/W(L1/R1) · Enter Start',
  },
];

export const DEFAULT_FEATURED_GAME: RetroGame = FEATURED_GAMES[0];

export function pickFallbackArt(platform?: string, _title?: string): string {
  const p = (platform || '').toLowerCase();
  if (p.includes('gba') || p.includes('advance')) return '/screenshots/gba.png';
  if (p.includes('gbc') || p.includes('color')) return '/screenshots/gbc.png';
  if (p.includes('gb') || p.includes('boy')) return '/screenshots/gb.png';
  if (p.includes('n64') || p.includes('64')) return '/screenshots/n64.png';
  if (p.includes('arcade') || p.includes('mame') || p.includes('neogeo') || p.includes('zip')) {
    return '/screenshots/arcade.png';
  }
  if (p.includes('nes') || p.includes('famicom')) return '/screenshots/nes.png';
  if (p.includes('snes') || p.includes('super')) return '/screenshots/snes.png';
  if (p.includes('genesis') || p.includes('mega drive')) return '/screenshots/genesis.png';
  return '/screenshots/arcade.png';
}

export function getCategoryLabel(category: PlatformCategory): string {
  const labels: Record<PlatformCategory, string> = {
    popular: 'GemBrother홈',
    arcade: 'Arcade',
    nes: 'NES',
    snes: 'SNES',
    genesis: 'Genesis',
    pce: 'PCE',
    gba: 'GBA',
    gb: 'GB',
    gbc: 'GBC',
    nds: 'NDS',
    n64: 'N64',
    psx: 'PlayStation',
    favorites: '즐겨찾기',
  };
  return labels[category] || '전체';
}
