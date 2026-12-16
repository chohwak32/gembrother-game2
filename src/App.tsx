import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { CentralPlayer } from './components/CentralPlayer';
import { RomUploaderBar } from './components/RomUploaderBar';
import { CartridgeCatalog, type CatalogTab } from './components/CartridgeCatalog';
import { CommunityBoardsSection } from './components/CommunityBoardsSection';
import { UserManagementPanel } from './components/UserManagementPanel';
import { AuthModal } from './components/AuthModal';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { ChangePasswordPage } from './components/ChangePasswordPage';
import { ControlsGuide } from './components/ControlsGuide';
import { AdSenseInfoSection } from './components/AdSenseInfoSection';
import { HeroBanner } from './components/HeroBanner';
import { MarqueeTicker } from './components/MarqueeTicker';
import { RetroQuiz } from './components/RetroQuiz';
import { FloatingShare } from './components/FloatingShare';
import { ShareButtons } from './components/ShareButtons';
import { LegalPageView } from './components/LegalPageView';
import { VIRAL } from './utils/viralText';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { applyPageMeta } from './utils/pageMeta';
import {
  isStaticDocPage,
  navigateToPath,
  pageFromLocation,
  pageLinkProps,
  sectionLinkProps,
  type SitePage,
} from './utils/siteRoutes';
import { CONTACT_EMAIL } from './data/legalPages';
import { FEATURED_GAMES } from './data/featuredGames';
import type { LocalizedGameTitles, PlatformCategory, RetroGame, UserAccount } from './types/game';
import { resolveLocalizedGameTitle } from './types/game';
import {
  loadAllGamesFromIndexedDb,
  loadR2ObjectsList,
  removeGameFromIndexedDb,
  saveGameToIndexedDb,
  updateThumbnailInIndexedDb,
} from './utils/clientDatabase';
import { loadSiteHostedManifestGames } from './utils/hostedArchive';
import {
  adminAuthHeaders,
  clearAuthTokens,
  getAdminToken,
  saveAdminToken,
  saveUserToken,
} from './utils/apiAuth';

const FAVORITES_STORAGE_KEY = 'retrodeck_favorites_v1';
const CUSTOM_SCREENSHOTS_STORAGE_KEY = 'retrodeck_custom_screenshots_v1';
const DELETED_GAMES_STORAGE_KEY = 'gembrother_deleted_game_ids_v1';
const CURRENT_USER_STORAGE_KEY = 'gembrother_current_user_v1';

interface ServerDbGameRecord {
  id: string;
  title: string;
  platform: string;
  category: string;
  genre?: string;
  year?: string;
  pageUrl: string;
  thumbnail?: string;
  fallbackImage: string;
  controlsHint?: string;
  createdAt?: string;
  localRom?: {
    romUrl: string;
    r2Key?: string;
    core: string;
    fileName: string;
    fileSize: number;
    biosUrl?: string;
  };
}

function mapServerRecordToRetroGame(
  record: ServerDbGameRecord,
  customThumbnails: Record<string, string>
): RetroGame {
  const thumb = customThumbnails[record.id] ?? record.thumbnail;
  return {
    id: record.id,
    title: record.title,
    platform: record.platform,
    category: (record.category as PlatformCategory) || 'nes',
    genre: record.genre || 'DB 저장 ROM',
    year: record.year,
    pageUrl: record.pageUrl,
    thumbnail: thumb,
    fallbackImage: record.fallbackImage,
    controlsHint: record.controlsHint,
    createdAt: record.createdAt,
    localRom: record.localRom
      ? {
          blobUrl: record.localRom.romUrl,
          r2Key: record.localRom.r2Key,
          core: record.localRom.core,
          fileName: record.localRom.fileName,
          fileSize: record.localRom.fileSize,
          biosUrl: record.localRom.biosUrl,
          isPersistedInDb: true,
        }
      : undefined,
  };
}

function LocalizedFooter() {
  const { t, locale } = useLanguage();
  const v = VIRAL[locale] ?? VIRAL.ko;
  return (
    <footer className="border-t-[3px] border-[#FFF4D6]/70 bg-[#0B0620]">
      <div className="mx-auto max-w-6xl px-6 py-10 text-center">
        <p className="font-pixel gb-blink text-[10px] text-[#FFD23F] sm:text-xs">CONTINUE?</p>
        <p className="font-kpixel mt-3 text-xl text-[#FFF4D6] sm:text-2xl">{v.footerContinue}</p>
        <ShareButtons className="mt-5 justify-center" />
      </div>
      <div className="border-t border-white/10 px-6 py-6">
        <div className="mx-auto max-w-6xl flex flex-col items-center gap-4 text-xs text-neutral-400">
          <nav
            aria-label={t.siteInfoNavLabel}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            <a {...sectionLinkProps('')} className="hover:text-white transition-colors">
              {t.footerHomeLink}
            </a>
            <a {...pageLinkProps('about')} className="hover:text-white transition-colors">
              {t.footerAboutLink}
            </a>
            <a {...pageLinkProps('guide')} className="hover:text-white transition-colors">
              {t.footerGuideLink}
            </a>
            <a {...pageLinkProps('privacy')} className="hover:text-white transition-colors">
              {t.footerPrivacyLink}
            </a>
            <a {...pageLinkProps('terms')} className="hover:text-white transition-colors">
              {t.footerTermsLink}
            </a>
            <a {...pageLinkProps('contact')} className="hover:text-white transition-colors">
              {t.footerContactLink}
            </a>
          </nav>
          <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-center sm:text-left">{t.footerSummary}</p>
            <div className="flex items-center gap-6">
              <a {...sectionLinkProps('boards')} className="hover:text-white transition-colors">
                {t.footerBoardsLink}
              </a>
              <a {...sectionLinkProps('player')} className="hover:text-white transition-colors">
                {t.footerTopLink}
              </a>
            </div>
          </div>
          <p className="text-[11px] text-neutral-500">
            {t.contactEmailLabel}:{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-emerald-300/90 underline decoration-emerald-400/30 underline-offset-2 hover:text-emerald-200"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Keeps <title>, meta description, canonical and Open Graph tags in step with the route. */
function RouteMetadata({ page }: { page: SitePage }) {
  const { locale } = useLanguage();
  useEffect(() => {
    applyPageMeta(page, locale);
  }, [page, locale]);
  return null;
}

export default function App() {
  const { locale } = useLanguage();
  const [customTitles, setCustomTitles] = useState<Record<string, string>>({});
  const [customLocalizedTitles, setCustomLocalizedTitles] = useState<Record<string, LocalizedGameTitles>>({});
  const [customThumbnails, setCustomThumbnails] = useState<Record<string, string>>(
    () => {
      try {
        const raw = localStorage.getItem(CUSTOM_SCREENSHOTS_STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Record<string, string>) : {};
      } catch {
        return {};
      }
    }
  );

  const applyThumbnailToGame = (
    game: RetroGame,
    overrides: Record<string, string>
  ): RetroGame => {
    const override = overrides[game.id] ?? overrides[game.pageUrl];
    if (!override) return game;
    return {
      ...game,
      thumbnail: override,
    };
  };

  const [activeGame, setActiveGame] = useState<RetroGame>(() =>
    applyThumbnailToGame(FEATURED_GAMES[0], customThumbnails)
  );
  const [uploadedGames, setUploadedGames] = useState<RetroGame[]>([]);
  const [storageDiag, setStorageDiag] = useState<{ r2Count: number; r2Error?: string; dbError?: string }>({ r2Count: 0 });
  const [isDbLoading, setIsDbLoading] = useState<boolean>(true);
  const [preferredCatalogTab, setPreferredCatalogTab] = useState<CatalogTab | undefined>(
    undefined
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      // 관리자 화면 표시는 세션 플래그와 서명된 관리자 토큰이 모두 있을 때만 허용한다.
      return sessionStorage.getItem('gembrother_admin_auth') === 'true' && Boolean(getAdminToken());
    } catch {
      return false;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const handleOpenAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: UserAccount, adminFlag?: boolean, token?: string) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage error
    }
    const nextAdmin = Boolean(adminFlag || user.role === 'admin');
    setIsAdmin(nextAdmin);
    if (nextAdmin) saveAdminToken(token || null);
    else {
      saveAdminToken(null);
      if (token) saveUserToken(token);
    }
    try {
      if (nextAdmin) {
        sessionStorage.setItem('gembrother_admin_auth', 'true');
      } else {
        sessionStorage.removeItem('gembrother_admin_auth');
      }
    } catch {
      // Ignore storage error
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    clearAuthTokens();
    try {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      sessionStorage.removeItem('gembrother_admin_auth');
    } catch {
      // Ignore storage error
    }
  };

  const handleAdminAuthChange = (nextAdmin: boolean) => {
    setIsAdmin(nextAdmin);
    if (!nextAdmin) saveAdminToken(null);
    try {
      if (nextAdmin) {
        sessionStorage.setItem('gembrother_admin_auth', 'true');
      } else {
        sessionStorage.removeItem('gembrother_admin_auth');
      }
    } catch {
      // Ignore storage errors
    }
  };

  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<RetroGame[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RetroGame[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let cancelled = false;
    setIsDbLoading(true);

    const hydrateDatabases = async () => {
      let idbGames: RetroGame[] = [];
      let idbThumbs: Record<string, string> = {};
      let r2Error: string | undefined;
      let dbError: string | undefined;

      try {
        const idbData = await loadAllGamesFromIndexedDb();
        idbGames = idbData.games;
        idbThumbs = idbData.customThumbnails;
      } catch {
        // IndexedDB may be unavailable in restricted contexts
      }

      let siteManifestGames: RetroGame[] = [];
      try {
        siteManifestGames = await loadSiteHostedManifestGames();
      } catch {
        // Ignore if manifest is empty
      }

      let serverGames: RetroGame[] = [];
      let serverThumbs: Record<string, string> = {};
      let serverTitles: Record<string, string> = {};

      try {
        const res = await fetch('/api/db/games');
        if (res.ok) {
          const data = await res.json();
          if (data.customThumbnails && typeof data.customThumbnails === 'object') {
            serverThumbs = data.customThumbnails;
          }
          if (data.customTitles && typeof data.customTitles === 'object') {
            serverTitles = data.customTitles;
          }
          if (data.customLocalizedTitles && typeof data.customLocalizedTitles === 'object') {
            setCustomLocalizedTitles((prev) => ({ ...prev, ...data.customLocalizedTitles }));
          }
          const records: ServerDbGameRecord[] = Array.isArray(data.games)
            ? data.games
            : [];
          serverGames = records.map((rec) => {
            const mapped = mapServerRecordToRetroGame(rec, serverThumbs);
            const overrideTitle =
              serverTitles[mapped.id] ||
              serverTitles[mapped.pageUrl] ||
              (mapped.localRom?.r2Key ? serverTitles[`r2://${mapped.localRom.r2Key}`] : undefined);
            return overrideTitle ? { ...mapped, title: overrideTitle } : mapped;
          });
        }
      } catch (err) {
        dbError = err instanceof Error ? err.message : String(err);
      }
      if (Object.keys(serverTitles).length > 0) {
        setCustomTitles((prev) => ({ ...prev, ...serverTitles }));
      }

      if (cancelled) return;

      let cachedLocalThumbs: Record<string, string> = {};
      try {
        const rawLocal = localStorage.getItem(CUSTOM_SCREENSHOTS_STORAGE_KEY);
        if (rawLocal) cachedLocalThumbs = JSON.parse(rawLocal) as Record<string, string>;
      } catch {
        // Ignore storage errors
      }

      const mergedThumbs: Record<string, string> = {
        ...cachedLocalThumbs,
        ...serverThumbs,
        ...idbThumbs,
      };

      setCustomThumbnails((prev) => {
        const combined = { ...prev, ...mergedThumbs };
        try {
          localStorage.setItem(
            CUSTOM_SCREENSHOTS_STORAGE_KEY,
            JSON.stringify(combined)
          );
        } catch {
          // Ignore storage quota errors
        }
        return combined;
      });

      let r2Games: RetroGame[] = [];
      try {
        const r2Objects = await loadR2ObjectsList('');
        const existingKeys = new Set<string>();
        for (const sg of serverGames) {
          const urlStr = sg.localRom?.blobUrl || '';
          const match = urlStr.match(/[?&]key=([^&]+)/);
          if (match) existingKeys.add(decodeURIComponent(match[1]));
        }
        r2Games = r2Objects
          .filter((obj) => obj.key && !existingKeys.has(obj.key))
          .map((obj) => {
            const safeId = 'r2-' + encodeURIComponent(obj.key).replace(/[^a-zA-Z0-9_-]/g, '_');
            const normPlatform = (obj.platform || 'NES').toUpperCase();
            const categoryMap: Record<string, string> = {
              NES: 'nes', FC: 'nes', FAMICOM: 'nes',
              SNES: 'snes', SFC: 'snes',
              MD: 'genesis', GENESIS: 'genesis', MEGADRIVE: 'genesis',
              PCE: 'pce', PCENGINE: 'pce', TURBOGRAFX: 'pce', SGX: 'pce',
              GBA: 'gba', NDS: 'nds', GB: 'gb', GBC: 'gbc',
              N64: 'n64', PSX: 'psx', PS1: 'psx',
              ARCADE: 'arcade', MAME: 'arcade', CPS1: 'arcade', CPS2: 'arcade', NEOGEO: 'arcade',
            };
            return {
              id: safeId,
              title: serverTitles[safeId] || serverTitles[`r2://${obj.key}`] || obj.title || obj.fileName,
              platform: obj.platform || 'NES',
              category: categoryMap[normPlatform] || (obj.key?.toLowerCase().endsWith('.nds') ? 'nds' : 'arcade'),
              pageUrl: 'r2://' + encodeURIComponent(obj.key),
              thumbnail: mergedThumbs[safeId],
              fallbackImage: '/screenshots/arcade.png',
              createdAt: obj.uploaded || new Date().toISOString(),
              localRom: {
                blobUrl: obj.romUrl,
                r2Key: obj.key,
                core: obj.core || 'nes',
                fileName: obj.fileName,
                fileSize: obj.size,
                isPersistedInDb: true,
              },
            } as RetroGame;
          });
      } catch (err) {
        r2Error = err instanceof Error ? err.message : String(err);
      }

      const gameMap = new Map<string, RetroGame>();
      for (const mg of siteManifestGames) {
        gameMap.set(mg.id, applyThumbnailToGame(mg, mergedThumbs));
      }
      for (const r2g of r2Games) {
        gameMap.set(r2g.id, applyThumbnailToGame(r2g, mergedThumbs));
      }
      for (const sg of serverGames) {
        gameMap.set(sg.id, applyThumbnailToGame(sg, mergedThumbs));
      }
      for (const ig of idbGames) {
        const existing = gameMap.get(ig.id);
        const isServerBacked = Boolean(existing?.localRom?.blobUrl?.startsWith('/'));
        const resolvedRomUrl = isServerBacked
          ? existing!.localRom!.blobUrl
          : ig.localRom?.blobUrl || existing?.localRom?.blobUrl || '';
        gameMap.set(
          ig.id,
          applyThumbnailToGame(
            {
              ...ig,
              ...existing,
              localRom: existing?.localRom || ig.localRom
                ? {
                    ...(ig.localRom || {}),
                    ...(existing?.localRom || {}),
                    blobUrl: resolvedRomUrl,
                    core: ig.localRom?.core || existing?.localRom?.core || 'nes',
                    fileName: ig.localRom?.fileName || existing?.localRom?.fileName || '',
                    fileSize: ig.localRom?.fileSize ?? existing?.localRom?.fileSize ?? 0,
                  }
                : undefined,
            },
            mergedThumbs
          )
        );
      }

      let deletedIds: string[] = [];
      try {
        const rawDel = localStorage.getItem(DELETED_GAMES_STORAGE_KEY);
        const parsedDel = rawDel ? JSON.parse(rawDel) : [];
        if (Array.isArray(parsedDel)) deletedIds = parsedDel.map(String);
      } catch {
        // ignore
      }
      const deletedSet = new Set(deletedIds);
      const junkTitles = new Set([
        'n64', 'z64', 'v64', 'smc', 'sfc', 'nes', 'fds', 'gba', 'gbc', 'gb',
        'md', 'gen', 'smd', 'pce', 'nds', 'bin', 'iso', 'cue', 'chd', 'pbp',
        'zip', '7z', 'rar', 'rom', 'untitled', 'unknown', 'db'
      ]);
      const mergedGamesList = Array.from(gameMap.values())
        .filter((g) => {
          if (deletedSet.has(g.id) || deletedSet.has(g.pageUrl)) return false;
          const tLower = String(g.title || '').trim().toLowerCase();
          if (junkTitles.has(tLower)) return false;
          const hasRom = Boolean(g.localRom?.blobUrl && String(g.localRom.blobUrl).trim());
          const hasEmbed = Boolean(g.embedUrl && String(g.embedUrl).trim());
          return hasRom || hasEmbed;
        })
        .sort((a, b) => {
        const aHasRom = a.localRom?.blobUrl ? 1 : 0;
        const bHasRom = b.localRom?.blobUrl ? 1 : 0;
        if (bHasRom !== aHasRom) return bHasRom - aHasRom;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });

      setUploadedGames(mergedGamesList);
      setStorageDiag({ r2Count: r2Games.length, r2Error, dbError });

      setFavorites((prev) =>
        prev.map((g) => {
          const nextTitle = serverTitles[g.id] || serverTitles[g.pageUrl];
          return nextTitle ? { ...g, title: nextTitle } : g;
        })
      );

      setActiveGame((prev) => {
        const isPlaceholder =
          String(prev.pageUrl || '').startsWith('local://') && !prev.localRom?.blobUrl;
        const base =
          isPlaceholder && mergedGamesList.length > 0 ? mergedGamesList[0] : prev;
        const updatedThumb = mergedThumbs[base.id] || mergedThumbs[base.pageUrl];
        const updatedTitle = serverTitles[base.id] || serverTitles[base.pageUrl];
        return {
          ...base,
          ...(updatedThumb ? { thumbnail: updatedThumb } : {}),
          ...(updatedTitle ? { title: updatedTitle } : {}),
        };
      });

      setIsDbLoading(false);
    };

    void hydrateDatabases();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CUSTOM_SCREENSHOTS_STORAGE_KEY,
        JSON.stringify(customThumbnails)
      );
    } catch {
      try {
        const compact: Record<string, string> = {};
        for (const [k, v] of Object.entries(customThumbnails)) {
          if (typeof v === 'string' && !v.startsWith('data:')) {
            compact[k] = v;
          }
        }
        localStorage.setItem(CUSTOM_SCREENSHOTS_STORAGE_KEY, JSON.stringify(compact));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [customThumbnails]);

  const handleDeleteGame = async (gameId: string) => {
    const target =
      uploadedGames.find((g) => g.id === gameId || g.pageUrl === gameId) ||
      favorites.find((g) => g.id === gameId || g.pageUrl === gameId);
    const idsToDelete = new Set<string>([gameId]);
    if (target?.id) idsToDelete.add(target.id);
    if (target?.pageUrl) idsToDelete.add(target.pageUrl);

    setUploadedGames((prev) =>
      prev.filter((g) => !idsToDelete.has(g.id) && !idsToDelete.has(g.pageUrl))
    );
    setFavorites((prev) =>
      prev.filter((g) => !idsToDelete.has(g.id) && !idsToDelete.has(g.pageUrl))
    );

    await handleRemoveUploadedGame(gameId);

    const r2Key = target?.localRom?.r2Key || (() => {
      const u = target?.localRom?.blobUrl || '';
      const m = u.match(/[?&]key=([^&]+)/);
      return m ? decodeURIComponent(m[1]) : '';
    })();

    try {
      await fetch('/api/roms/delete', {
        method: 'DELETE',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ r2Key: r2Key || undefined, gameId }),
      });
    } catch {
      // ignore
    }

    for (const id of idsToDelete) {
      for (const dbTarget of ['primary', 'secondary'] as const) {
        try {
          await fetch(`/api/d1/games?db=${dbTarget}&id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: adminAuthHeaders(),
          });
          await fetch(`/api/d1/game_thumbnails?db=${dbTarget}&game_id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: adminAuthHeaders(),
          });
        } catch {
          // ignore
        }
      }
    }
  };

  const handleRenameGame = async (gameId: string, newTitle: string, localizedTitles?: LocalizedGameTitles) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const targetGame =
      uploadedGames.find((g) => g.id === gameId || g.pageUrl === gameId) ||
      favorites.find((g) => g.id === gameId || g.pageUrl === gameId) ||
      FEATURED_GAMES.find((g) => g.id === gameId || g.pageUrl === gameId);

    const r2Key =
      targetGame?.localRom?.r2Key ||
      (() => {
        const u = targetGame?.localRom?.blobUrl || '';
        const m = u.match(/[?&]key=([^&]+)/);
        return m ? decodeURIComponent(m[1]) : undefined;
      })();

    const normalizedLocalized: LocalizedGameTitles | undefined = localizedTitles
      ? Object.fromEntries(
          Object.entries(localizedTitles)
            .filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
            .map(([k, v]) => [k, v!.trim()])
        )
      : undefined;

    setCustomTitles((prev) => {
      const next = { ...prev, [gameId]: trimmed };
      if (targetGame?.pageUrl) next[targetGame.pageUrl] = trimmed;
      if (r2Key) next[`r2://${r2Key}`] = trimmed;
      return next;
    });

    if (normalizedLocalized && Object.keys(normalizedLocalized).length > 0) {
      setCustomLocalizedTitles((prev) => {
        const next = { ...prev, [gameId]: normalizedLocalized };
        if (targetGame?.pageUrl) next[targetGame.pageUrl] = normalizedLocalized;
        if (r2Key) next[`r2://${r2Key}`] = normalizedLocalized;
        return next;
      });
    }

    setUploadedGames((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, title: trimmed } : g))
    );
    setFavorites((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, title: trimmed } : g))
    );
    if (activeGame.id === gameId) {
      setActiveGame((prev) => ({ ...prev, title: trimmed }));
    }

    try {
      await fetch(`/api/db/games/${encodeURIComponent(gameId)}/title`, {
        method: 'PATCH',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title: trimmed,
          localizedTitles: normalizedLocalized,
          r2Key,
          pageUrl: targetGame?.pageUrl,
          platform: targetGame?.platform || 'ARCADE',
          category: targetGame?.category || '',
          fileName: targetGame?.localRom?.fileName || '',
          fileSize: targetGame?.localRom?.fileSize || 0,
        }),
      });
    } catch {
      // Ignore network errors in client-only mode
    }

    if (targetGame?.localRom) {
      try {
        await saveGameToIndexedDb({ ...targetGame, title: trimmed });
      } catch {
        // Ignore IDB errors
      }
    }
  };

  const handleUpdateGameThumbnail = async (
    gameId: string,
    newThumbnail: string | undefined
  ) => {
    try {
      await updateThumbnailInIndexedDb(gameId, newThumbnail);
    } catch {
      // Continue updating state
    }

    const targetGame =
      uploadedGames.find((g) => g.id === gameId || g.pageUrl === gameId) ||
      FEATURED_GAMES.find((g) => g.id === gameId || g.pageUrl === gameId);
    const targetPageUrl = targetGame?.pageUrl;
    const r2Key = targetGame?.localRom?.r2Key;
    const aliasIds = Array.from(
      new Set(
        [
          gameId,
          targetGame?.id,
          targetPageUrl,
          r2Key ? `r2://${r2Key}` : undefined,
        ].filter((v): v is string => Boolean(v))
      )
    );

    let resolvedThumbnail = newThumbnail;
    try {
      if (newThumbnail) {
        if (
          newThumbnail.startsWith('data:') ||
          /^https?:\/\//i.test(newThumbnail)
        ) {
          const upRes = await fetch('/api/screenshots/upload', {
            method: 'POST',
            headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              gameId,
              r2Key,
              dataUrl: newThumbnail.startsWith('data:') ? newThumbnail : undefined,
              url: /^https?:\/\//i.test(newThumbnail) ? newThumbnail : undefined,
            }),
          });
          if (upRes.ok) {
            const upData = await upRes.json().catch(() => ({}));
            if (upData && (upData.storedUrl || upData.url)) {
              resolvedThumbnail = upData.storedUrl || upData.url;
            }
          }
        }
        await fetch('/api/d1/game_thumbnails', {
          method: 'POST',
          headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            game_id: gameId,
            alias_ids: aliasIds,
            url: resolvedThumbnail,
            updated_at: Date.now(),
          }),
        });
      } else {
        for (const aid of aliasIds) {
          await fetch(`/api/d1/game_thumbnails?game_id=${encodeURIComponent(aid)}`, {
            method: 'DELETE',
            headers: adminAuthHeaders(),
          });
        }
      }
    } catch {
      // Ignore server error when running client-only
    }
    newThumbnail = resolvedThumbnail;

    setCustomThumbnails((prev) => {
      const next = { ...prev };
      if (newThumbnail) {
        next[gameId] = newThumbnail;
        if (targetPageUrl) next[targetPageUrl] = newThumbnail;
      } else {
        delete next[gameId];
        if (targetPageUrl) delete next[targetPageUrl];
      }
      return next;
    });

    setUploadedGames((prev) =>
      prev.map((g) => {
        const match =
          g.id === gameId ||
          (targetPageUrl && g.pageUrl === targetPageUrl) ||
          (gameId.startsWith('r2://') && g.pageUrl === gameId);
        return match ? { ...g, thumbnail: newThumbnail ?? g.fallbackImage } : g;
      })
    );

    setFavorites((prev) =>
      prev.map((g) =>
        g.id === gameId ? { ...g, thumbnail: newThumbnail } : g
      )
    );

    if (activeGame.id === gameId) {
      setActiveGame((prev) => ({
        ...prev,
        thumbnail: newThumbnail ?? prev.fallbackImage,
      }));
    }
  };

  const scrollToPlayer = () => {
    const el = document.getElementById('player');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resolveEmbedForGame = async (game: RetroGame): Promise<RetroGame | null> => {
    const mergedGame = applyThumbnailToGame(game, customThumbnails);
    if (mergedGame.localRom || mergedGame.embedUrl) return mergedGame;

    setIsResolving(true);
    setResolveError(null);
    try {
      const res = await fetch(
        `/api/retrogames/resolve?url=${encodeURIComponent(mergedGame.pageUrl)}`
      );
      const data = await res.json();
      if (!res.ok || !data.embedUrl) {
        setResolveError(
          data.error || '해당 게임의 임베드 프레임을 불러올 수 없습니다.'
        );
        return null;
      }

      const resolved: RetroGame = {
        ...mergedGame,
        id: data.id || mergedGame.id,
        title: data.title || mergedGame.title,
        platform: data.platform || mergedGame.platform,
        embedUrl: data.embedUrl,
        thumbnail: customThumbnails[mergedGame.id] || data.thumbnail || mergedGame.thumbnail,
      };
      return resolved;
    } catch {
      setResolveError('RetroGames.cc 서버와 통신하는 중 오류가 발생했습니다.');
      return null;
    } finally {
      setIsResolving(false);
    }
  };

  const handleSelectGame = async (game: RetroGame, autoPlay: boolean) => {
    const mergedGame = applyThumbnailToGame(game, customThumbnails);
    setResolveError(null);
    setActiveGame(mergedGame);
    setIsPlaying(false);
    scrollToPlayer();

    if (autoPlay) {
      if (mergedGame.localRom) {
        setIsPlaying(true);
        return;
      }
      const resolved = await resolveEmbedForGame(mergedGame);
      if (resolved) {
        setActiveGame(resolved);
        setIsPlaying(true);
      }
    }
  };

  const handleUploadRomGame = (
    game: RetroGame,
    targetCategory: Exclude<PlatformCategory, 'favorites'>,
    autoPlay: boolean
  ) => {
    setResolveError(null);
    setUploadedGames((prev) => [game, ...prev.filter((g) => g.id !== game.id)]);
    setPreferredCatalogTab(targetCategory);
    if (autoPlay) {
      setActiveGame(game);
      setIsPlaying(true);
      scrollToPlayer();
    }
  };

  const handleImportArchiveBundle = (
    importedGames: RetroGame[],
    importedThumbnails: Record<string, string>
  ) => {
    setCustomThumbnails((prev) => ({ ...prev, ...importedThumbnails }));
    setUploadedGames((prev) => {
      const map = new Map<string, RetroGame>();
      for (const g of prev) map.set(g.id, g);
      for (const ig of importedGames) map.set(ig.id, ig);
      return Array.from(map.values()).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
    });
    if (importedGames.length > 0) {
      setActiveGame(importedGames[0]);
      setIsPlaying(true);
      scrollToPlayer();
    }
  };

  const persistDeletedIds = (ids: Iterable<string>) => {
    try {
      const raw = localStorage.getItem(DELETED_GAMES_STORAGE_KEY);
      const prev = raw ? (JSON.parse(raw) as string[]) : [];
      const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...ids]));
      localStorage.setItem(DELETED_GAMES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleRemoveUploadedGame = async (id: string) => {
    const target =
      uploadedGames.find((g) => g.id === id || g.pageUrl === id) ||
      favorites.find((g) => g.id === id || g.pageUrl === id);
    const ids = new Set<string>([id]);
    if (target?.id) ids.add(target.id);
    if (target?.pageUrl) ids.add(target.pageUrl);
    persistDeletedIds(ids);

    const r2Key =
      target?.localRom?.r2Key ||
      (() => {
        const u = target?.localRom?.blobUrl || '';
        const m = u.match(/[?&]key=([^&]+)/);
        return m ? decodeURIComponent(m[1]) : '';
      })();

    try {
      await removeGameFromIndexedDb(id);
    } catch {
      // Ignore IndexedDB error
    }

    try {
      await fetch(`/api/db/games/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: adminAuthHeaders(),
      });
      await fetch('/api/roms/delete', {
        method: 'DELETE',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ r2Key: r2Key || undefined, gameId: id }),
      });
    } catch {
      // Ignore server error
    }

    setUploadedGames((prev) => {
      const found = prev.find((g) => ids.has(g.id) || ids.has(g.pageUrl));
      if (found?.localRom?.blobUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(found.localRom.blobUrl);
      }
      return prev.filter((g) => !ids.has(g.id) && !ids.has(g.pageUrl));
    });

    setFavorites((prev) =>
      prev.filter((g) => !ids.has(g.id) && !ids.has(g.pageUrl))
    );

    setCustomThumbnails((prev) => {
      const next = { ...prev };
      for (const k of ids) delete next[k];
      return next;
    });

    if (ids.has(activeGame.id)) {
      setIsPlaying(false);
      setActiveGame(applyThumbnailToGame(FEATURED_GAMES[0], customThumbnails));
    }
  };

  const handleStartPlay = async () => {
    if (activeGame.localRom) {
      setIsPlaying(true);
      return;
    }
    const resolved = await resolveEmbedForGame(activeGame);
    if (resolved) {
      setActiveGame(resolved);
      setIsPlaying(true);
    }
  };

  const handleToggleFavorite = (game: RetroGame) => {
    const mergedGame = applyThumbnailToGame(game, customThumbnails);
    const isSameGame = (item: RetroGame) =>
      (Boolean(mergedGame.id) && item.id === mergedGame.id) ||
      (Boolean(mergedGame.pageUrl) && item.pageUrl === mergedGame.pageUrl);
    setFavorites((prev) => {
      const exists = prev.some(isSameGame);
      if (exists) {
        return prev.filter((item) => !isSameGame(item));
      }
      return [mergedGame, ...prev];
    });
  };

  // Routes live in the URL path (/about, /privacy, ...) so every page is directly linkable.
  const [activePage, setActivePage] = useState<SitePage>(() => pageFromLocation());

  useEffect(() => {
    const syncFromLocation = () => setActivePage(pageFromLocation());
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const navigateToForgotPassword = () => {
    window.history.pushState(null, '', '/#forgot-password');
    setActivePage('forgot-password');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHome = () => {
    window.history.pushState(null, '', '/');
    setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isMember = Boolean(currentUser || isAdmin);
  const isFavorite = favorites.some(
    (item) =>
      (Boolean(activeGame.id) && item.id === activeGame.id) ||
      (Boolean(activeGame.pageUrl) && item.pageUrl === activeGame.pageUrl)
  );

  return (
    <LanguageProvider>
    <div className="gb-crt-page min-h-screen flex flex-col bg-transparent text-[#FFF4D6]">
      <RouteMetadata page={activePage} />
      <TopBar
        isAdmin={isAdmin}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuthModal}
        onOpenChangePassword={() => {
          window.location.hash = 'change-password';
          setActivePage('change-password');
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {isStaticDocPage(activePage) ? (
          <LegalPageView page={activePage} />
        ) : activePage === 'change-password' ? (
          <ChangePasswordPage
            currentUser={currentUser}
            onBackToHome={() => {
              window.location.hash = '';
              setActivePage('home');
            }}
            onOpenLogin={() => {
              window.location.hash = '';
              setActivePage('home');
              setAuthModalOpen(true);
            }}
          />
        ) : activePage === 'forgot-password' ? (
          <ForgotPasswordPage
            onBackToLogin={() => {
              navigateToHome();
              handleOpenAuthModal('login');
            }}
            onBackToHome={navigateToHome}
          />
        ) : (
          <>

        <HeroBanner />
        <MarqueeTicker />

        <CentralPlayer
          isAdmin={isAdmin}
          isMember={isMember}
          currentUserNickname={currentUser?.nickname}
          onOpenAuthModal={handleOpenAuthModal}
          game={{ ...activeGame, title: resolveLocalizedGameTitle(activeGame, locale, customTitles, customLocalizedTitles) }}
          isPlaying={isPlaying}
          isResolving={isResolving}
          resolveError={resolveError}
          isFavorite={isFavorite}
          onStartPlay={handleStartPlay}
          onStopPlay={() => setIsPlaying(false)}
          onToggleFavorite={handleToggleFavorite}
        />

        <RomUploaderBar
          isAdmin={isAdmin}
          onAdminAuthChange={handleAdminAuthChange}
          uploadedGames={uploadedGames}
          customThumbnails={customThumbnails}
          customTitles={customTitles}
          customLocalizedTitles={customLocalizedTitles}
          activeGameId={activeGame.id}
          isDbLoading={isDbLoading}
          onUploadRomGame={handleUploadRomGame}
          onImportArchiveBundle={handleImportArchiveBundle}
          onSelectGame={handleSelectGame}
          onRemoveUploadedGame={handleRemoveUploadedGame}
          onUpdateGameThumbnail={handleUpdateGameThumbnail}
          onRenameGame={handleRenameGame}
        />

        <CartridgeCatalog
          isMember={isMember}
          onOpenAuthModal={handleOpenAuthModal}
          isAdmin={isAdmin}
          activeGameId={activeGame.id}
          favorites={favorites}
          uploadedGames={uploadedGames}
          preferredTab={preferredCatalogTab}
          customThumbnails={customThumbnails}
          customTitles={customTitles}
          customLocalizedTitles={customLocalizedTitles}
          storageDiag={storageDiag}
          onSelectGame={handleSelectGame}
          onToggleFavorite={handleToggleFavorite}
          onUpdateGameThumbnail={handleUpdateGameThumbnail}
          onRenameGame={handleRenameGame}
          onDeleteGame={handleDeleteGame}
        />

        <RetroQuiz />

        <CommunityBoardsSection
          currentUser={currentUser}
          isAdmin={isAdmin}
          onOpenAuthModal={handleOpenAuthModal}
        />

        <UserManagementPanel isAdmin={isAdmin} />

        <ControlsGuide />
        <AdSenseInfoSection />

          </>
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        currentUser={currentUser}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onOpenForgotPassword={navigateToForgotPassword}
      />

      <LocalizedFooter />
      <FloatingShare />
    </div>
    </LanguageProvider>
  );
}