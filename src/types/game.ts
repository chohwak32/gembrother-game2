import { formatGameDisplayTitle } from '../utils/displayTitle';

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
  r2Key?: string;
  core: string;
  fileName: string;
  fileSize: number;
  biosUrl?: string;
  isPersistedInDb?: boolean;
}

export type LocalizedGameTitles = Partial<Record<'ko' | 'en' | 'ja' | 'zh', string>>;

const AUTO_TITLE_DICTIONARY: Array<{
  patterns: RegExp[];
  titles: Record<'ko' | 'en' | 'ja' | 'zh', string>;
}> = [
  {
    patterns: [/toy\s*story\s*2/i, /토이\s*스토리\s*2/],
    titles: {
      ko: '토이 스토리 2: 버즈 라이트이어의 구조 작전',
      en: 'Toy Story 2: Buzz Lightyear to the Rescue',
      ja: 'トイ・ストーリー2 バズ・ライトイヤーの大作戦！',
      zh: '玩具总动员2：巴斯光年营救行动',
    },
  },
  {
    patterns: [/super\s*mario\s*bros\.?\s*3/i, /슈퍼\s*마리오\s*브라더스\s*3/],
    titles: { ko: '슈퍼 마리오 브라더스 3', en: 'Super Mario Bros. 3', ja: 'スーパーマリオブラザーズ3', zh: '超级马里奥兄弟3' },
  },
  {
    patterns: [/super\s*mario\s*world/i, /슈퍼\s*마리오\s*월드/],
    titles: { ko: '슈퍼 마리오 월드', en: 'Super Mario World', ja: 'スーパーマリオワールド', zh: '超级马里奥世界' },
  },
  {
    patterns: [/super\s*mario\s*bros/i, /슈퍼\s*마리오\s*브라더스/],
    titles: { ko: '슈퍼 마리오 브라더스', en: 'Super Mario Bros.', ja: 'スーパーマリオブラザーズ', zh: '超级马里奥兄弟' },
  },
  {
    patterns: [/metal\s*slug\s*x/i, /메탈\s*슬러그\s*x/i],
    titles: { ko: '메탈 슬러그 X', en: 'Metal Slug X', ja: 'メタルスラッグX', zh: '合金弹头X' },
  },
  {
    patterns: [/metal\s*slug\s*3/i, /메탈\s*슬러그\s*3/],
    titles: { ko: '메탈 슬러그 3', en: 'Metal Slug 3', ja: 'メタルスラッグ3', zh: '合金弹头3' },
  },
  {
    patterns: [/metal\s*slug\s*2/i, /메탈\s*슬러그\s*2/],
    titles: { ko: '메탈 슬러그 2', en: 'Metal Slug 2', ja: 'メタルスラッグ2', zh: '合金弹头2' },
  },
  {
    patterns: [/metal\s*slug/i, /메탈\s*슬러그/],
    titles: { ko: '메탈 슬러그', en: 'Metal Slug', ja: 'メタルスラッグ', zh: '合金弹头' },
  },
  {
    patterns: [/street\s*fighter\s*ii|street\s*fighter\s*2/i, /스트리트\s*파이터\s*2/],
    titles: { ko: '스트리트 파이터 II', en: 'Street Fighter II', ja: 'ストリートファイターII', zh: '街头霸王II' },
  },
  {
    patterns: [/king\s*of\s*fighters\s*'?98|kof\s*98/i, /킹\s*오브\s*파이터즈\s*98/],
    titles: { ko: '더 킹 오브 파이터즈 98', en: 'The King of Fighters 98', ja: 'ザ・キング・オブ・ファイターズ 98', zh: '拳皇98' },
  },
  {
    patterns: [/king\s*of\s*fighters\s*'?97|kof\s*97/i, /킹\s*오브\s*파이터즈\s*97/],
    titles: { ko: '더 킹 오브 파이터즈 97', en: 'The King of Fighters 97', ja: 'ザ・キング・オブ・ファイターズ 97', zh: '拳皇97' },
  },
  {
    patterns: [/sonic\s*the\s*hedgehog\s*2|sonic\s*2/i, /소닉\s*2/],
    titles: { ko: '소닉 더 헤지혹 2', en: 'Sonic the Hedgehog 2', ja: 'ソニック・ザ・ヘッジホッグ2', zh: '刺猬索尼克2' },
  },
  {
    patterns: [/sonic\s*the\s*hedgehog/i, /소닉\s*더\s*헤지혹/],
    titles: { ko: '소닉 더 헤지혹', en: 'Sonic the Hedgehog', ja: 'ソニック・ザ・ヘッジホッグ', zh: '刺猬索尼克' },
  },
  {
    patterns: [/contra/i, /혼두라|콘트라/],
    titles: { ko: '콘트라 (혼두라)', en: 'Contra', ja: '魂斗羅', zh: '魂斗罗' },
  },
  {
    patterns: [/bomberman/i, /봄버맨/],
    titles: { ko: '봄버맨', en: 'Bomberman', ja: 'ボンバーマン', zh: '炸弹人' },
  },
  {
    patterns: [/zelda/i, /젤다의\s*전설/],
    titles: { ko: '젤다의 전설', en: 'The Legend of Zelda', ja: 'ゼルダの伝説', zh: '塞尔达传说' },
  },
  {
    patterns: [/pokemon|pokémon/i, /포켓몬스터/],
    titles: { ko: '포켓몬스터', en: 'Pokémon', ja: 'ポケットモンスター', zh: '宝可梦' },
  },
  {
    patterns: [/kirby/i, /별의\s*커비/],
    titles: { ko: '별의 커비', en: "Kirby's Adventure", ja: '星のカービィ', zh: '星之卡比' },
  },
  {
    patterns: [/mega\s*man|rockman/i, /록맨|메가맨/],
    titles: { ko: '록맨', en: 'Mega Man', ja: 'ロックマン', zh: '洛克人' },
  },
  {
    patterns: [/castlevania/i, /악마성\s*드라큘라/],
    titles: { ko: '악마성 드라큘라', en: 'Castlevania', ja: '悪魔城ドラキュラ', zh: '恶魔城' },
  },
  {
    patterns: [/tetris/i, /테트리스/],
    titles: { ko: '테트리스', en: 'Tetris', ja: 'テトリス', zh: '俄罗斯方块' },
  },
  {
    patterns: [/pac-?man/i, /팩맨/],
    titles: { ko: '팩맨', en: 'Pac-Man', ja: 'パックマン', zh: '吃豆人' },
  },
  {
    patterns: [/bubble\s*bobble/i, /보글보글|버블보블/],
    titles: { ko: '보글보글 (버블보블)', en: 'Bubble Bobble', ja: 'バブルボブル', zh: '泡泡龙' },
  },
  {
    patterns: [/snow\s*bros/i, /스노우\s*브라더스/],
    titles: { ko: '스노우 브라더스', en: 'Snow Bros.', ja: 'スノーブラザーズ', zh: '雪人兄弟' },
  },
  {
    patterns: [/pc\s*kid|bonk/i, /PC\s*원인/i],
    titles: { ko: 'PC 원인', en: "Bonk's Adventure (PC Kid)", ja: 'PC原人', zh: 'PC原人' },
  },
  {
    patterns: [/final\s*fantasy/i, /파이널\s*판타지/],
    titles: { ko: '파이널 판타지', en: 'Final Fantasy', ja: 'ファイナルファンタジー', zh: '最终幻想' },
  },
  {
    patterns: [/dragon\s*quest/i, /드래곤\s*퀘스트/],
    titles: { ko: '드래곤 퀘스트', en: 'Dragon Quest', ja: 'ドラゴンクエスト', zh: '勇者斗恶龙' },
  },
  {
    patterns: [/chrono\s*trigger/i, /크로노\s*트리거/],
    titles: { ko: '크로노 트리거', en: 'Chrono Trigger', ja: 'クロノ・トリガー', zh: '时空之轮' },
  },
  {
    patterns: [/tekken/i, /철권/],
    titles: { ko: '철권', en: 'Tekken', ja: '鉄拳', zh: '铁拳' },
  },
  {
    patterns: [/samurai\s*shodown|사무라이\s*스피리츠/i],
    titles: { ko: '사무라이 스피리츠', en: 'Samurai Shodown', ja: 'サムライスピリッツ', zh: '侍魂' },
  },
  {
    patterns: [/garou|fatal\s*fury|아랑전설/i],
    titles: { ko: '아랑전설', en: 'Fatal Fury', ja: '餓狼伝説', zh: '饿狼传说' },
  },
  {
    patterns: [/donkey\s*kong/i, /동키콩/],
    titles: { ko: '동키콩', en: 'Donkey Kong', ja: 'ドンキーコング', zh: '大金刚' },
  },
  {
    patterns: [/kirby\s*super\s*star/i, /별의\s*커비\s*슈퍼\s*디럭스/],
    titles: { ko: '별의 커비 슈퍼 디럭스', en: 'Kirby Super Star', ja: '星のカービィ スーパーデラックス', zh: '星之卡比 超级豪华版' },
  },
];

export function resolveLocalizedGameTitle(
  game: {
    id?: string;
    pageUrl?: string;
    title: string;
    localizedTitles?: LocalizedGameTitles;
    localRom?: { r2Key?: string; blobUrl?: string };
  },
  locale: 'ko' | 'en' | 'ja' | 'zh',
  customTitles?: Record<string, string>,
  customLocalizedTitles?: Record<string, LocalizedGameTitles>
): string {
  const r2Key =
    game.localRom?.r2Key ||
    (() => {
      const m = (game.localRom?.blobUrl || '').match(/[?&]key=([^&]+)/);
      return m ? decodeURIComponent(m[1]) : undefined;
    })();

  const candidateKeys = [
    game.id,
    game.pageUrl,
    r2Key ? `r2://${r2Key}` : undefined,
    r2Key ? `r2://${encodeURIComponent(r2Key)}` : undefined,
    r2Key ? 'r2-' + encodeURIComponent(r2Key).replace(/[^a-zA-Z0-9_-]/g, '_') : undefined,
  ].filter((k): k is string => Boolean(k));

  for (const k of candidateKeys) {
    const entry = customLocalizedTitles?.[k];
    if (entry?.[locale]?.trim()) return entry[locale]!.trim();
  }
  if (game.localizedTitles?.[locale]?.trim()) {
    return game.localizedTitles[locale]!.trim();
  }

  let baseTitle = game.title;
  for (const k of candidateKeys) {
    if (customTitles?.[k]?.trim()) {
      baseTitle = customTitles[k]!.trim();
      break;
    }
  }

  // Stored titles can still be raw ROM file names; only the shown title is cleaned,
  // so id / pageUrl / r2Key lookups above keep working unchanged.
  baseTitle = formatGameDisplayTitle(baseTitle) || baseTitle;

  for (const item of AUTO_TITLE_DICTIONARY) {
    if (item.patterns.some((rx) => rx.test(baseTitle) || rx.test(game.title))) {
      return item.titles[locale];
    }
  }

  for (const k of candidateKeys) {
    const entry = customLocalizedTitles?.[k];
    if (entry) {
      const fallback = entry[locale] || entry.ko || entry.en || entry.ja || entry.zh;
      if (fallback?.trim()) return fallback.trim();
    }
  }

  return baseTitle;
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

export type BoardType = 'request' | 'free' | 'notice';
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

export function getLocalizedGameTitleVariants(
  game: {
    id?: string;
    pageUrl?: string;
    title: string;
    localizedTitles?: LocalizedGameTitles;
    localRom?: { r2Key?: string; blobUrl?: string };
  },
  customTitles?: Record<string, string>,
  customLocalizedTitles?: Record<string, LocalizedGameTitles>
): Record<'ko' | 'en' | 'ja' | 'zh', string> {
  const locales: Array<'ko' | 'en' | 'ja' | 'zh'> = ['ko', 'en', 'ja', 'zh'];
  const result = {} as Record<'ko' | 'en' | 'ja' | 'zh', string>;
  for (const loc of locales) {
    result[loc] = resolveLocalizedGameTitle(game, loc, customTitles, customLocalizedTitles);
  }
  return result;
}
