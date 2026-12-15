import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Loader2,
  Star,
  Database,
  ImagePlus,
  RotateCcw,
  X,
  Check,
  Link2,
} from 'lucide-react';
import type { LocalizedGameTitles, PlatformCategory, RetroGame } from '../types/game';
import { resolveLocalizedGameTitle } from '../types/game';
import { FEATURED_GAMES, pickFallbackArt } from '../data/featuredGames';
import { GameArtwork } from './GameArtwork';
import { useLanguage } from '../contexts/LanguageContext';
import { buildGameSearchUrls, fetchGameGuideByName, resolveGameGuide, type RemoteGameGuideResult } from '../data/gameGuides';

interface CartridgeCatalogProps {
  isAdmin: boolean;
  isMember: boolean;
  activeGameId: string;
  favorites: RetroGame[];
  uploadedGames: RetroGame[];
  preferredTab?: CatalogTab;
  customThumbnails: Record<string, string>;
  customTitles?: Record<string, string>;
  customLocalizedTitles?: Record<string, LocalizedGameTitles>;
  onSelectGame: (game: RetroGame, autoPlay: boolean) => void;
  onToggleFavorite: (game: RetroGame) => void;
  onUpdateGameThumbnail: (gameId: string, newThumbnail: string | undefined) => void;
  onRenameGame?: (gameId: string, newTitle: string, localizedTitles?: LocalizedGameTitles) => void;
  onDeleteGame?: (gameId: string) => void;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
}

export type CatalogTab = 'featured' | PlatformCategory;

const PAGE_SIZE = 12;
const GUEST_VISIBLE_LIMIT = 12;

const TABS: { id: CatalogTab; label: string }[] = [
  { id: 'featured', label: '전체 인기 게임' },
  { id: 'nes', label: 'NES (.nes)' },
  { id: 'snes', label: 'SNES (.smc/.sfc)' },
  { id: 'genesis', label: 'Genesis (.md/.gen)' },
  { id: 'pce', label: 'PCE (.pce)' },
  { id: 'psx', label: 'PlayStation (.ps1/.bin/.iso/.pbp/.chd)' },
  { id: 'gba', label: 'GBA (.gba)' },
  { id: 'gb', label: 'GB (.gb/.gbc)' },
  { id: 'n64', label: 'N64 (.n64/.z64)' },
  { id: 'arcade', label: 'Arcade (.zip)' },
  { id: 'nds', label: 'NDS (.nds)' },
  { id: 'popular', label: 'GemBrother홈' },
  { id: 'favorites', label: '즐겨찾기' },
];

export function CartridgeCatalog({
  isAdmin,
  isMember,
  activeGameId,
  favorites,
  uploadedGames,
  preferredTab,
  customThumbnails,
  customTitles: rawCustomTitles,
  customLocalizedTitles: rawCustomLocalizedTitles,
  onSelectGame,
  onToggleFavorite,
  onUpdateGameThumbnail,
  onRenameGame,
  onDeleteGame,
  onOpenAuthModal,
  storageDiag,
}: CartridgeCatalogProps) {
  const { t, locale } = useLanguage();
  const customTitles = rawCustomTitles ?? {};
  const customLocalizedTitles = rawCustomLocalizedTitles ?? {};
  const [selectedTab, setSelectedTab] = useState<CatalogTab>('featured');
  const [remoteGames, setRemoteGames] = useState<RetroGame[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);

  // 스크린샷 수정 편집기 상태
  const [editingGame, setEditingGame] = useState<RetroGame | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [imagePreviewInput, setImagePreviewInput] = useState<string | undefined>(undefined);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);
  const [renamingGameId, setRenamingGameId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [previewGuideGame, setPreviewGuideGame] = useState<RetroGame | null>(null);
  const [remoteGuide, setRemoteGuide] = useState<RemoteGameGuideResult | null>(null);
  const [remoteGuideLoading, setRemoteGuideLoading] = useState(false);

  useEffect(() => {
    if (!previewGuideGame) {
      setRemoteGuide(null);
      setRemoteGuideLoading(false);
      return;
    }
    let cancelled = false;
    setRemoteGuideLoading(true);
    setRemoteGuide(null);
    fetchGameGuideByName(previewGuideGame.title, previewGuideGame.platform, locale)
      .then((res) => {
        if (!cancelled) setRemoteGuide(res);
      })
      .finally(() => {
        if (!cancelled) setRemoteGuideLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [previewGuideGame, locale]);
  const [renameLocalizedDraft, setRenameLocalizedDraft] = useState<LocalizedGameTitles>({});

  useEffect(() => {
    if (preferredTab) {
      setSelectedTab(preferredTab);
    }
  }, [preferredTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTab, isMember]);

  const mapServerGames = (
    items: {
      id: string;
      title: string;
      platform: string;
      pageUrl: string;
      thumbnail?: string;
    }[]
  ): RetroGame[] =>
    items.map((item) => ({
      id: item.id,
      title: item.title,
      platform: item.platform,
      pageUrl: item.pageUrl,
      thumbnail: item.thumbnail,
      fallbackImage: pickFallbackArt(item.platform, item.title),
    }));

  useEffect(() => {
    if (selectedTab === 'featured' || selectedTab === 'favorites') {
      setRemoteGames([]);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    fetch(`/api/retrogames/catalog?category=${encodeURIComponent(selectedTab)}&page=1`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '목록을 불러오지 못했습니다.');
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setRemoteGames(mapServerGames(data.games || []));
      })
      .catch(() => {
        if (cancelled) return;
        setRemoteGames([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTab]);

  const openScreenshotEditor = (game: RetroGame) => {
    const currentThumb = customThumbnails[game.id] ?? customThumbnails[game.pageUrl] ?? game.thumbnail;
    setEditingGame(game);
    setImageUrlInput(
      currentThumb && !currentThumb.startsWith('data:') ? currentThumb : ''
    );
    setImagePreviewInput(currentThumb || game.fallbackImage);
  };

  const handleEditFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreviewInput(reader.result);
        setImageUrlInput('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveScreenshot = () => {
    if (!editingGame) return;
    const trimmedUrl = imageUrlInput.trim();
    const finalSrc = trimmedUrl || imagePreviewInput;
    onUpdateGameThumbnail(editingGame.id, finalSrc);
    setEditingGame(null);
  };

  const handleResetScreenshot = () => {
    if (!editingGame) return;
    onUpdateGameThumbnail(editingGame.id, undefined);
    setImageUrlInput('');
    setImagePreviewInput(editingGame.thumbnail || editingGame.fallbackImage);
    setEditingGame(null);
  };

  const resolveGameTab = (ug: RetroGame): CatalogTab | null => {
    const normalizeTab = (val?: string): CatalogTab | null => {
      const v = (val || '').trim().toLowerCase();
      if (!v || v === 'r2 storage' || v === 'r2' || v === 'db' || v === 'server') return null;
      if (v === 'fc' || v === 'famicom' || v === 'nes') return 'nes';
      if (v === 'sfc' || v === 'super famicom' || v === 'snes') return 'snes';
      if (v === 'md' || v === 'megadrive' || v === 'mega drive' || v === 'genesis' || v === 'sega') return 'genesis';
      if (v === 'pce' || v === 'pc engine' || v === 'pc-engine' || v === 'turbografx' || v === 'turbografx-16' || v === 'sgx' || v === 'supergrafx') return 'pce';
      if (v === 'gba' || v === 'game boy advance') return 'gba';
      if (v === 'nds' || v === 'nintendo ds' || v === 'dsi') return 'nds';
      if (v === 'gb' || v === 'game boy') return 'gb';
      if (v === 'n64' || v === '64') return 'n64';
      if (v === 'ps1' || v === 'psx' || v === 'playstation') return 'psx';
      if (v === 'arcade' || v === 'mame' || v === 'cps1' || v === 'cps2' || v === 'neogeo') return 'arcade';
      return null;
    };
    const byCat = normalizeTab(ug.category);
    if (byCat) return byCat;
    const p = (ug.platform || '').toLowerCase();
    const byPlat = normalizeTab(p);
    if (byPlat) return byPlat;
    if (p.includes('nes') || p.includes('famicom') || p.includes('fc')) return 'nes';
    if (p.includes('snes') || p.includes('super') || p.includes('sfc')) return 'snes';
    if (p.includes('genesis') || p.includes('mega') || p.includes('sega') || p === 'md') return 'genesis';
    if (p.includes('pce') || p.includes('pc engine') || p.includes('turbografx') || p.includes('supergrafx')) return 'pce';
    if (p.includes('gba') || p.includes('advance')) return 'gba';
    if (p.includes('nds') || p.includes('nintendo ds') || p.includes('dsi')) return 'nds';
    if ((p.includes('game boy') || p === 'gb') && !p.includes('advance') && !p.includes('color')) return 'gb';
    if (p.includes('n64') || p.includes('64')) return 'n64';
    if (p.includes('ps1') || p.includes('psx') || p.includes('playstation')) return 'psx';
    if (p.includes('arcade') || p.includes('mame') || p.includes('neogeo')) return 'arcade';
    return null;
  };

  const isPlayableSlot = (g: RetroGame): boolean => {
    if (!g || !g.id || !g.title) return false;
    const pageUrl = String(g.pageUrl || '').trim();
    const rawTitle = String(g.title || '').trim();
    const titleLower = rawTitle.toLowerCase();
    const extOnlyJunk = new Set([
      'n64', 'z64', 'v64', 'smc', 'sfc', 'nes', 'fds', 'gba', 'gbc', 'gb',
      'md', 'gen', 'smd', 'pce', 'nds', 'bin', 'iso', 'cue', 'chd', 'pbp',
      'zip', '7z', 'rar', 'rom', 'untitled', 'unknown', 'db'
    ]);
    if (extOnlyJunk.has(titleLower) || (rawTitle.length <= 2 && /^[a-z0-9]+$/i.test(rawTitle))) {
      return false;
    }
    if (
      pageUrl.startsWith('local://') ||
      g.id.startsWith('local-') ||
      titleLower.includes('rom 슬롯') ||
      titleLower.includes('rom slot')
    ) {
      return false;
    }
    const hasRom = Boolean(g.localRom?.blobUrl && String(g.localRom.blobUrl).trim());
    const hasEmbed = Boolean(g.embedUrl && String(g.embedUrl).trim());
    return hasRom || hasEmbed;
  };

  const playableUploadedGames = useMemo(
    () => uploadedGames.filter(isPlayableSlot),
    [uploadedGames]
  );

  const categoryUploadedCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const ug of playableUploadedGames) {
      const tab = resolveGameTab(ug);
      if (tab) {
        map.set(tab, (map.get(tab) || 0) + 1);
      }
    }
    return map;
  }, [playableUploadedGames]);

  const matchingUploadedGames = useMemo(() => {
    if (selectedTab === 'favorites') return [];
    if (selectedTab === 'featured' || selectedTab === 'popular') return playableUploadedGames;
    return playableUploadedGames.filter((ug) => resolveGameTab(ug) === selectedTab);
  }, [playableUploadedGames, selectedTab]);

  const builtInCategoryGames = useMemo(() => {
    let deletedSet = new Set<string>();
    try {
      const raw = localStorage.getItem('gembrother_deleted_game_ids_v1');
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) deletedSet = new Set(arr.map(String));
    } catch {
      // ignore
    }
    const activeFeatured = FEATURED_GAMES.filter(
      (g) => !deletedSet.has(g.id) && !deletedSet.has(g.pageUrl) && isPlayableSlot(g)
    );
    if (selectedTab === 'featured' || selectedTab === 'popular') return activeFeatured;
    if (selectedTab === 'favorites') return favorites.filter(isPlayableSlot);
    return activeFeatured.filter((g) => g.category === selectedTab);
  }, [selectedTab, favorites, uploadedGames]);

  const displayedGames = useMemo(() => {
    if (selectedTab === 'favorites') return favorites.filter(isPlayableSlot);
    const seenIds = new Set<string>();
    const combined: RetroGame[] = [];

    for (const g of matchingUploadedGames) {
      if (!seenIds.has(g.id) && isPlayableSlot(g)) {
        seenIds.add(g.id);
        combined.push(g);
      }
    }
    for (const g of builtInCategoryGames) {
      if (!seenIds.has(g.id) && isPlayableSlot(g)) {
        seenIds.add(g.id);
        combined.push(g);
      }
    }
    for (const g of remoteGames) {
      if (!seenIds.has(g.id) && isPlayableSlot(g)) {
        seenIds.add(g.id);
        combined.push(g);
      }
    }
    return combined;
  }, [selectedTab, favorites, matchingUploadedGames, builtInCategoryGames, remoteGames]);

  const visibleCatalogGames = useMemo(() => {
    if (isMember) return displayedGames;
    return displayedGames.slice(0, GUEST_VISIBLE_LIMIT);
  }, [displayedGames, isMember]);

  const totalPages = Math.max(1, Math.ceil(visibleCatalogGames.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const pagedGames = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return visibleCatalogGames.slice(start, start + PAGE_SIZE);
  }, [visibleCatalogGames, currentPage]);

  const favoriteKeys = new Set(favorites.flatMap((f) => [f.id, f.pageUrl].filter(Boolean)));
  const currentTabLabel =
    TABS.find((t) => t.id === selectedTab)?.label || '카테고리';

  return (
    <section id="catalog" className="py-12 px-6 border-t border-white/8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {t.catalogHeading}
              </h2>
              <p className="mt-1 text-sm text-neutral-400">
                {t.catalogSubtitle}
              </p>
            </div>
            <div className="flex flex-col sm:items-end gap-1">
              <p className="font-mono-tabular text-xs text-neutral-400">
                {currentTabLabel} · {t.catalogCountFormat.replace('{shown}', String(visibleCatalogGames.length)).replace('{total}', String(displayedGames.length))}
                {!isMember && displayedGames.length > GUEST_VISIBLE_LIMIT ? ` ${t.catalogGuestLimitSuffix}` : ''}
              </p>
              {storageDiag && (
                <p className="font-mono-tabular text-[11px] text-emerald-400/90">
                  R2 ROM: {storageDiag.r2Count}개
                  {storageDiag.r2Error ? ` · R2 오류: ${storageDiag.r2Error}` : ''}
                  {storageDiag.dbError ? ` · DB 오류: ${storageDiag.dbError}` : ''}
                </p>
              )}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="콘솔 기종 필터"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#1A1040] p-1 border border-white/8"
          >
            {TABS.map((tab) => {
              const isActive = selectedTab === tab.id;
              const uploadedInTab =
                tab.id === 'featured'
                  ? playableUploadedGames.length
                  : categoryUploadedCountMap.get(tab.id) || 0;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#FF2E88] text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === 'favorites' && favorites.length > 0 && (
                    <span className="font-mono-tabular text-[11px] opacity-90">
                      ({favorites.length})
                    </span>
                  )}
                  {tab.id !== 'favorites' && uploadedInTab > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono-tabular text-[10px] ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      +{uploadedInTab}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 스크린샷 수정 모달/패널 */}
        {editingGame && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${editingGame.title} 스크린샷 수정`}
            className="mb-6 rounded-2xl border border-[#FF2E88]/40 bg-[#1A1040] p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-block rounded bg-[#FF2E88]/15 px-2 py-0.5 text-[11px] font-semibold text-[#FF9CC8]">
                  {currentTabLabel} · {editingGame.platform}
                </span>
                <h3 className="mt-1 text-base font-bold text-white">
                  &apos;{editingGame.title}&apos; 스크린샷 수정
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  이미지 파일을 업로드하거나 이미지 URL을 입력해 해당 카테고리 카드의 스크린샷을 영구 변경할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingGame(null)}
                aria-label="스크린샷 수정 닫기"
                className="rounded-lg border border-white/10 bg-[#0E0826] p-1.5 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0E0826]">
                  <GameArtwork
                    thumbnail={imageUrlInput.trim() || imagePreviewInput}
                    fallbackImage={editingGame.fallbackImage}
                    alt={`${editingGame.title} 새 스크린샷 미리보기`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleEditFileUpload}
                    className="hidden"
                  />
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    1. 내 컴퓨터에서 스크린샷 이미지 선택
                  </label>
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#0E0826] px-4 py-2.5 text-xs font-medium text-white hover:border-white/25 cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4 text-[#FF2E88]" aria-hidden="true" />
                    <span>이미지 파일 불러오기 (.png, .jpg, .webp)</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="custom-screenshot-url"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    2. 또는 이미지 주소(URL) 직접 입력
                  </label>
                  <div className="relative flex items-center">
                    <Link2
                      className="h-4 w-4 text-neutral-500 left-3 absolute pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="custom-screenshot-url"
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => {
                        setImageUrlInput(e.target.value);
                        if (e.target.value.trim()) {
                          setImagePreviewInput(e.target.value.trim());
                        }
                      }}
                      placeholder="https://example.com/screenshot.png"
                      className="w-full rounded-lg border border-white/12 bg-[#0E0826] pl-9 pr-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF2E88] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResetScreenshot}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#0E0826] px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>기본 스크린샷으로 복원</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingGame(null)}
                      className="rounded-lg border border-white/12 px-3.5 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveScreenshot}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E0176F] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>스크린샷 저장</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isLoading && pagedGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#1A1040] py-16 text-neutral-400 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-[#FF2E88]" aria-hidden="true" />
            <p className="text-sm">{t.catalogLoading}</p>
          </div>
        ) : pagedGames.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-[#1A1040] p-12 text-center text-sm text-neutral-400">
            {selectedTab === 'favorites'
              ? t.catalogEmptyFavorites
              : t.catalogEmptyCategory}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {pagedGames.map((game) => {
                const isSelected = game.id === activeGameId;
                const isFav = favoriteKeys.has(game.id) || favoriteKeys.has(game.pageUrl);
                const isLocal = Boolean(game.localRom);
                const r2KeyFromUrl =
                  game.localRom?.blobUrl?.match(/[?&]key=([^&]+)/)?.[1]
                    ? decodeURIComponent(game.localRom.blobUrl.match(/[?&]key=([^&]+)/)![1])
                    : '';
                const r2CanonicalUrl = r2KeyFromUrl ? `r2://${encodeURIComponent(r2KeyFromUrl)}` : '';
                const r2SafeId = r2KeyFromUrl
                  ? 'r2-' + encodeURIComponent(r2KeyFromUrl).replace(/[^a-zA-Z0-9_-]/g, '_')
                  : '';
                const effectiveThumbnail =
                  customThumbnails[game.id] ??
                  customThumbnails[game.pageUrl] ??
                  (r2SafeId ? customThumbnails[r2SafeId] : undefined) ??
                  (r2CanonicalUrl ? customThumbnails[r2CanonicalUrl] : undefined) ??
                  game.thumbnail;
                const hasCustomShot = Boolean(customThumbnails[game.id]);
                const resolvedTitle = resolveLocalizedGameTitle(game, locale, customTitles, customLocalizedTitles);

                return (
                  <article
                    key={game.id}
                    className={`group flex flex-col overflow-hidden rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-[#FF2E88]/70 bg-[#1D1250]'
                        : isLocal
                          ? 'border-emerald-500/35 bg-[#1A1040] hover:border-emerald-400/60'
                          : 'border-white/8 bg-[#1A1040] hover:border-white/20'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E0826]">
                      <button
                        type="button"
                        onClick={() => onSelectGame({ ...game, title: resolvedTitle }, true)}
                        className="h-full w-full block text-left cursor-pointer"
                        aria-label={`${resolvedTitle} 바로 실행`}
                      >
                        <GameArtwork
                          thumbnail={effectiveThumbnail}
                          fallbackImage={game.fallbackImage}
                          alt={resolvedTitle}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </button>



                      {hasCustomShot && !isLocal && (
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-400/30">
                          {t.catalogCustomShotBadge}
                        </span>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openScreenshotEditor(game);
                          }}
                          title="스크린샷 수정"
                          aria-label={`${resolvedTitle} 스크린샷 수정`}
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-black/75 hover:bg-[#FF2E88] px-2.5 py-1.5 text-[11px] font-medium text-white border border-white/15 transition-colors cursor-pointer"
                        >
                          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.catalogEditShotBtn}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                          <span className="truncate">
                            {game.platform}
                            {game.genre ? ` · ${game.genre}` : ''}
                            {game.year ? ` · ${game.year}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(game);
                            }}
                            title={isFav ? t.catalogFavRemoveLabel : t.catalogFavAddLabel}
                            aria-label={isFav ? t.catalogFavRemoveLabel : t.catalogFavAddLabel}
                            aria-pressed={isFav}
                            className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
                              isFav
                                ? 'text-[#FBBF24]'
                                : 'text-neutral-400 hover:text-[#FBBF24]'
                            }`}
                          >
                            <Star
                              className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        {isAdmin && renamingGameId === game.id ? (
                          <div className="mt-1.5 space-y-1 rounded-lg border border-[#FF2E88]/50 bg-[#0E0826] p-2">
                            <div className="grid grid-cols-1 gap-1">
                              {(['ko', 'en', 'ja', 'zh'] as const).map((langCode) => {
                                const langLabels = { ko: 'KO', en: 'EN', ja: 'JA', zh: 'ZH' };
                                const placeholders = {
                                  ko: '한국어 게임명 (기본)',
                                  en: 'English Title',
                                  ja: '日本語タイトル',
                                  zh: '中文游戏名称',
                                };
                                return (
                                  <div key={langCode} className="flex items-center gap-1">
                                    <span className="w-6 shrink-0 text-[10px] font-bold text-neutral-400">
                                      {langLabels[langCode]}
                                    </span>
                                    <input
                                      type="text"
                                      value={renameLocalizedDraft[langCode] ?? ''}
                                      placeholder={placeholders[langCode]}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setRenameLocalizedDraft((prev) => ({ ...prev, [langCode]: val }));
                                        if (langCode === locale || langCode === 'ko') {
                                          setRenameDraft(val);
                                        }
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          const primaryTitle = (
                                            renameLocalizedDraft.ko ||
                                            renameLocalizedDraft[locale] ||
                                            renameLocalizedDraft.en ||
                                            renameLocalizedDraft.ja ||
                                            renameLocalizedDraft.zh ||
                                            renameDraft
                                          ).trim();
                                          setRenamingGameId(null);
                                          if (primaryTitle && onRenameGame) {
                                            onRenameGame(game.id, primaryTitle, renameLocalizedDraft);
                                          }
                                        } else if (e.key === 'Escape') {
                                          setRenamingGameId(null);
                                        }
                                      }}
                                      autoFocus={langCode === locale}
                                      className="w-full rounded border border-white/15 bg-[#161922] px-1.5 py-0.5 text-[11px] text-white focus:border-[#FF2E88] focus:outline-none"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                            <div className="flex justify-end gap-1 pt-0.5">
                              <button
                                type="button"
                                onClick={() => setRenamingGameId(null)}
                                className="rounded border border-white/15 px-2 py-0.5 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
                              >
                                취소
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const primaryTitle = (
                                    renameLocalizedDraft.ko ||
                                    renameLocalizedDraft[locale] ||
                                    renameLocalizedDraft.en ||
                                    renameLocalizedDraft.ja ||
                                    renameLocalizedDraft.zh ||
                                    renameDraft
                                  ).trim();
                                  setRenamingGameId(null);
                                  if (primaryTitle && onRenameGame) {
                                    onRenameGame(game.id, primaryTitle, renameLocalizedDraft);
                                  }
                                }}
                                className="rounded bg-[#FF2E88] px-2 py-0.5 text-[10px] font-semibold text-white cursor-pointer"
                              >
                                저장
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1.5 flex items-start justify-between gap-1.5">
                            <h3 className="line-clamp-2 text-sm font-semibold text-white">
                              {resolveLocalizedGameTitle(game, locale, customTitles, customLocalizedTitles)}
                            </h3>
                            {isAdmin && onRenameGame && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const existingLoc =
                                    customLocalizedTitles[game.id] ||
                                    customLocalizedTitles[game.pageUrl] ||
                                    game.localizedTitles ||
                                    {};
                                  const currentTitle = resolveLocalizedGameTitle(
                                    game,
                                    locale,
                                    customTitles,
                                    customLocalizedTitles
                                  );
                                  setRenamingGameId(game.id);
                                  setRenameDraft(currentTitle);
                                  setRenameLocalizedDraft({
                                    ko: existingLoc.ko ?? (locale === 'ko' ? currentTitle : game.title),
                                    en: existingLoc.en ?? (locale === 'en' ? currentTitle : ''),
                                    ja: existingLoc.ja ?? (locale === 'ja' ? currentTitle : ''),
                                    zh: existingLoc.zh ?? (locale === 'zh' ? currentTitle : ''),
                                  });
                                }}
                                title="게임 이름 다국어 변경"
                                className="shrink-0 rounded border border-white/15 bg-[#0E0826] px-1.5 py-0.5 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
                              >
                                이름수정
                              </button>
                            )}
                            {isAdmin && onDeleteGame && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`'${game.title}' 게임 슬롯을 삭제하시겠습니까?`)) {
                                    onDeleteGame(game.id);
                                  }
                                }}
                                title="게임 슬롯 삭제"
                                className="shrink-0 rounded border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                삭제
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewGuideGame({ ...game, title: resolvedTitle })}
                          className="flex-1 rounded-lg border border-white/10 bg-[#0E0826] px-3 py-2 text-xs font-medium text-neutral-200 transition-colors hover:bg-[#2B1C66] hover:text-white cursor-pointer whitespace-nowrap"
                        >
                          {t.catalogPreviewBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectGame(game, true)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FF2E88] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E0176F] cursor-pointer whitespace-nowrap"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>{t.catalogPlayBtn}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {!isMember && displayedGames.length > GUEST_VISIBLE_LIMIT && (
              <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <p className="text-xs text-amber-100">
                  {t.catalogGuestBanner}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('login')}
                  className="rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-bold text-white hover:bg-[#E0176F] cursor-pointer whitespace-nowrap"
                >
                  {t.catalogGuestBtn}
                </button>
              </div>
            )}

            {visibleCatalogGames.length > PAGE_SIZE && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-white/15 bg-[#1A1040] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B1C66] disabled:opacity-40 cursor-pointer"
                >
                  {t.catalogPrevPage}
                </button>
                <span className="font-mono-tabular text-xs text-neutral-300">
                  {t.catalogPageInfo.replace('{current}', String(currentPage)).replace('{total}', String(totalPages))}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-white/15 bg-[#1A1040] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B1C66] disabled:opacity-40 cursor-pointer"
                >
                  {t.catalogNextPage}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    
        {previewGuideGame && (() => {
          const guide = resolveGameGuide(previewGuideGame, locale);
          const locMap = customLocalizedTitles[previewGuideGame.id] || customLocalizedTitles[previewGuideGame.pageUrl] || previewGuideGame.localizedTitles;
          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${guide.resolvedTitle} 게임 정보`}
              onClick={() => setPreviewGuideGame(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#150D38] shadow-2xl"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      <span className="rounded bg-[#FF2E88]/20 px-2 py-0.5 font-semibold text-[#FF9CC8]">
                        {previewGuideGame.platform}
                      </span>
                      {previewGuideGame.genre && <span>{previewGuideGame.genre}</span>}
                      {previewGuideGame.year && <span>· {previewGuideGame.year}</span>}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-white">
                      {guide.resolvedTitle}
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-400">
                      {(['ko', 'en', 'ja', 'zh'] as const).map((code) => {
                        const label = locMap?.[code] || (code === locale ? guide.resolvedTitle : previewGuideGame.title);
                        return (
                          <span key={code}>
                            <strong className="text-neutral-500">{code.toUpperCase()}</strong>: {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewGuideGame(null)}
                    aria-label="팝업 닫기"
                    className="rounded-lg border border-white/10 bg-[#0E0826] p-1.5 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5 text-sm text-neutral-200">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
                    <div className="sm:col-span-5 aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-[#0E0826]">
                      <GameArtwork
                        thumbnail={customThumbnails[previewGuideGame.id] ?? customThumbnails[previewGuideGame.pageUrl] ?? previewGuideGame.thumbnail}
                        fallbackImage={previewGuideGame.fallbackImage}
                        alt={guide.resolvedTitle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7 space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF9CC8]">
                        게임 소개 / Overview
                      </h4>
                      <p className="leading-relaxed text-neutral-200">{guide.intro}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-[#0E0826]/80 p-4 space-y-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      역사 및 배경 / History
                    </h4>
                    <p className="leading-relaxed text-neutral-300">{guide.history}</p>
                  </div>

                  <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/5 p-4 space-y-2 mb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    웹 검색 요약 / Search Lookup
                  </h4>
                  {(() => {
                    const urls = buildGameSearchUrls(guide.resolvedTitle || previewGuideGame.title, previewGuideGame.platform);
                    return (
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <a
                          href={urls.googleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-neutral-100 hover:bg-white/20"
                        >
                          Google 검색
                        </a>
                        <a
                          href={urls.strategyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-emerald-200 hover:bg-emerald-500/25"
                        >
                          공략 검색
                        </a>
                        <a
                          href={urls.wikiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-cyan-200 hover:bg-cyan-500/25"
                        >
                          위키 검색
                        </a>
                      </div>
                    );
                  })()}
                </div>
                {remoteGuideLoading ? (
                  <p className="text-xs text-neutral-400">게임 이름으로 상세 정보를 검색 중입니다...</p>
                ) : remoteGuide ? (
                  <div className="space-y-1.5 text-xs sm:text-sm text-neutral-200 leading-relaxed">
                    <p>{remoteGuide.summary}</p>
                    {remoteGuide.sourceUrl && (
                      <a
                        href={remoteGuide.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-[11px] text-cyan-300 underline"
                      >
                        출처: {remoteGuide.sourceName || '외부 백과사전'}
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">
                    자동 요약이 없는 ROM입니다. 상단 Google 검색 / 공략 검색 버튼으로 상세 정보를 바로 확인하세요.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-white/10 bg-black/25 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                  게임 공략 / Strategy Guide
                </h4>
                <ul className="space-y-1.5 text-sm text-neutral-200 list-disc pl-5">
                  {(remoteGuide?.strategy?.length ? remoteGuide.strategy : guide.strategy).map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
                </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-white/10 bg-[#11141C] px-6 py-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewGuideGame;
                      setPreviewGuideGame(null);
                      onSelectGame(target, false);
                    }}
                    className="rounded-lg border border-white/15 bg-[#1D1250] px-4 py-2 text-xs font-medium text-neutral-200 hover:text-white cursor-pointer"
                  >
                    플레이어에 불러오기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewGuideGame;
                      setPreviewGuideGame(null);
                      onSelectGame(target, true);
                    }}
                    className="rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E0176F] cursor-pointer"
                  >
                    바로 실행
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
</section>
  );
}
