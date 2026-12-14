import type { PlatformCategory, RetroGame } from '../types/game';
import { pickFallbackArt } from '../data/featuredGames';
import { detectRomSystem } from './romDetector';
import {
  fetchNonRomRows,
  getRomDownloadUrl,
  saveNonRomRecord,
} from './clientDatabase';

export interface HostedArchiveEntry {
  id?: string;
  title?: string;
  platform?: string;
  r2Key?: string | null;
  url?: string | null;
}

export interface SavedGamesBundle {
  version: number;
  exportedAt: number;
  storage: 'D1+R2';
  games: RetroGame[];
  customThumbnails: Record<string, string>;
}

export function resolveHostedArchiveUrl(entry: HostedArchiveEntry): string | null {
  if (entry.r2Key) return getRomDownloadUrl(entry.r2Key);
  return entry.url ?? null;
}

export async function fetchHostedArchives(): Promise<HostedArchiveEntry[]> {
  try {
    const rows = await fetchNonRomRows<Record<string, unknown>>('games', { limit: 200 });
    return rows.map((row) => ({
      id: String(row.id ?? ''),
      title: String(row.title ?? ''),
      platform: String(row.platform ?? ''),
      r2Key: row.r2_key ? String(row.r2_key) : null,
      url: row.r2_key ? getRomDownloadUrl(String(row.r2_key)) : null,
    }));
  } catch {
    return [];
  }
}

export async function loadSiteHostedManifestGames(): Promise<RetroGame[]> {
  try {
    const rows = await fetchNonRomRows<Record<string, unknown>>('games', { limit: 500 });
    return rows
      .filter((row) => Boolean(row && row.id))
      .map((row) => {
        const id = String(row.id);
        const title = String(row.title ?? 'Untitled ROM');
        const platform = String(row.platform ?? 'Retro ROM');
        const fileName = row.file_name ? String(row.file_name) : '';
        const r2Key = row.r2_key ? String(row.r2_key) : '';
        const detected = detectRomSystem(fileName || platform);
        const createdAtNum = Number(row.created_at || 0);
        return {
          id,
          title,
          platform,
          category: detected.category as PlatformCategory,
          genre: 'DB 저장 ROM',
          pageUrl: `db://${encodeURIComponent(fileName || title)}#${id}`,
          fallbackImage: pickFallbackArt(platform, title),
          controlsHint: detected.controlsHint,
          createdAt:
            createdAtNum > 0
              ? new Date(createdAtNum).toISOString()
              : new Date().toISOString(),
          localRom: r2Key
            ? {
                blobUrl: getRomDownloadUrl(r2Key),
                core: detected.core,
                fileName: fileName || `${title}.bin`,
                fileSize: Number(row.file_size || 0),
                isPersistedInDb: true,
              }
            : undefined,
        };
      });
  } catch {
    return [];
  }
}

export async function exportSavedGamesBundle(
  uploadedGames: RetroGame[],
  customThumbnails: Record<string, string>
): Promise<void> {
  const payload: SavedGamesBundle = {
    version: 23,
    exportedAt: Date.now(),
    storage: 'D1+R2',
    games: uploadedGames,
    customThumbnails,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gembrother-archive-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importSavedGamesBundle(
  fileOrRaw: File | string | SavedGamesBundle
): Promise<{ games: RetroGame[]; customThumbnails: Record<string, string> }> {
  let rawText = '';
  if (typeof File !== 'undefined' && fileOrRaw instanceof File) {
    rawText = await fileOrRaw.text();
  } else if (typeof fileOrRaw === 'string') {
    rawText = fileOrRaw;
  } else {
    rawText = JSON.stringify(fileOrRaw);
  }

  const parsed = JSON.parse(rawText) as Partial<SavedGamesBundle>;
  const games = Array.isArray(parsed?.games) ? parsed.games : [];
  const customThumbnails =
    parsed?.customThumbnails && typeof parsed.customThumbnails === 'object'
      ? parsed.customThumbnails
      : {};

  for (const g of games) {
    if (!g || !g.id) continue;
    let r2Key: string | null = null;
    if (g.localRom?.blobUrl?.includes('/api/roms/download?key=')) {
      try {
        const u = new URL(g.localRom.blobUrl, 'http://localhost');
        r2Key = u.searchParams.get('key');
      } catch {
        // ignore
      }
    }
    await saveNonRomRecord(
      'games',
      {
        id: g.id,
        platform: g.platform || 'Retro ROM',
        title: g.title || g.id,
        r2_key: r2Key,
        file_name: g.localRom?.fileName || null,
        file_size: g.localRom?.fileSize || 0,
        created_at: g.createdAt ? Date.parse(g.createdAt) || Date.now() : Date.now(),
      },
      'primary'
    ).catch(() => {});
  }

  for (const [gameId, url] of Object.entries(customThumbnails)) {
    if (!gameId || !url) continue;
    await saveNonRomRecord(
      'game_thumbnails',
      { game_id: gameId, url, updated_at: Date.now() },
      'primary'
    ).catch(() => {});
  }

  return { games, customThumbnails };
}

export default {
  resolveHostedArchiveUrl,
  fetchHostedArchives,
  loadSiteHostedManifestGames,
  exportSavedGamesBundle,
  importSavedGamesBundle,
};
