import type { PlatformCategory, RetroGame } from '../types/game';
import { pickFallbackArt } from '../data/featuredGames';
import { detectRomSystem } from './romDetector';
import { adminAuthHeaders, authHeaders } from './apiAuth';

export type NonRomTable =
  | 'users'
  | 'games'
  | 'game_thumbnails'
  | 'game_comments'
  | 'board_posts';

export type D1Target = 'primary' | 'secondary';

export async function fetchNonRomRows<T = Record<string, unknown>>(
  table: NonRomTable,
  options?: { db?: D1Target; limit?: number }
): Promise<T[]> {
  const params = new URLSearchParams();
  if (options?.db) params.set('db', options.db);
  if (options?.limit) params.set('limit', String(options.limit));
  const qs = params.toString();
  const res = await fetch(`/api/d1/${table}${qs ? `?${qs}` : ''}`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `D1 ${table} 조회 실패`);
  }
  return (data.rows ?? []) as T[];
}

export async function saveNonRomRecord(
  table: NonRomTable,
  record: Record<string, unknown>,
  db?: D1Target
): Promise<void> {
  const query = db ? `?db=${encodeURIComponent(db)}` : '';
  const res = await fetch(`/api/d1/${table}${query}`, {
    method: 'POST',
    headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(record),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `D1 ${table} 저장 실패`);
  }
}

export interface R2RomObject {
  key: string;
  size: number;
  uploaded?: string;
  fileName: string;
  platform: string;
  core: string;
  title: string;
  romUrl: string;
}

export async function loadR2ObjectsList(prefix = 'roms/'): Promise<R2RomObject[]> {
  try {
    const qs = new URLSearchParams({ prefix, limit: '500' });
    const res = await fetch(`/api/roms/list?${qs.toString()}`);
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    return Array.isArray(data.objects) ? data.objects : [];
  } catch {
    return [];
  }
}

export async function uploadRomToR2(params: {
  file: File | Blob;
  fileName?: string;
  platform: string;
  gameId: string;
  db?: D1Target;
}): Promise<{ r2Key: string; size: number; romUrl: string }> {
  const form = new FormData();
  const uploadName =
    params.fileName || (params.file instanceof File ? params.file.name : `${params.gameId}.bin`);
  form.append('file', params.file, uploadName);
  form.append('platform', params.platform);
  form.append('gameId', params.gameId);
  if (params.db) form.append('db', params.db);
  const res = await fetch('/api/roms/upload', {
    method: 'POST',
    headers: adminAuthHeaders(),
    body: form,
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'R2 ROM 업로드 실패');
  }
  return {
    r2Key: data.r2Key,
    size: data.size,
    romUrl: getRomDownloadUrl(data.r2Key),
  };
}

export function getRomDownloadUrl(r2Key: string): string {
  return `/api/roms/download?key=${encodeURIComponent(r2Key)}`;
}

export interface SaveGameParams {
  game: RetroGame;
  romBlob?: File | Blob;
  biosBlob?: File | Blob;
  serverRomUrl?: string;
  serverBiosUrl?: string;
}

export async function saveGameToIndexedDb(
  input: SaveGameParams | Record<string, unknown>,
  db?: D1Target
): Promise<RetroGame> {
  const isWrapped =
    typeof input === 'object' &&
    input !== null &&
    'game' in input &&
    typeof (input as SaveGameParams).game === 'object';

  const baseGame: RetroGame = isWrapped
    ? { ...(input as SaveGameParams).game }
    : ({ ...(input as Record<string, unknown>) } as unknown as RetroGame);

  const romBlob = isWrapped ? (input as SaveGameParams).romBlob : undefined;
  const biosBlob = isWrapped ? (input as SaveGameParams).biosBlob : undefined;
  let resolvedRomUrl =
    (isWrapped ? (input as SaveGameParams).serverRomUrl : undefined) ||
    baseGame.localRom?.blobUrl ||
    '';
  let resolvedBiosUrl =
    (isWrapped ? (input as SaveGameParams).serverBiosUrl : undefined) ||
    baseGame.localRom?.biosUrl;
  let r2Key: string | null = null;

  if (!resolvedRomUrl && romBlob) {
    try {
      const uploaded = await uploadRomToR2({
        file: romBlob,
        fileName: baseGame.localRom?.fileName,
        platform: baseGame.platform || 'MISC',
        gameId: baseGame.id,
        db: db ?? 'primary',
      });
      r2Key = uploaded.r2Key;
      resolvedRomUrl = uploaded.romUrl;
    } catch {
      resolvedRomUrl = URL.createObjectURL(romBlob);
    }
  } else if (resolvedRomUrl.includes('/api/roms/download?key=')) {
    try {
      const u = new URL(resolvedRomUrl, 'http://localhost');
      r2Key = u.searchParams.get('key');
    } catch {
      // ignore
    }
  }

  if (!resolvedBiosUrl && biosBlob) {
    try {
      const uploadedBios = await uploadRomToR2({
        file: biosBlob,
        fileName: biosBlob instanceof File ? biosBlob.name : `${baseGame.id}_bios.bin`,
        platform: 'BIOS',
        gameId: `${baseGame.id}-bios`,
        db: db ?? 'primary',
      });
      resolvedBiosUrl = uploadedBios.romUrl;
    } catch {
      resolvedBiosUrl = URL.createObjectURL(biosBlob);
    }
  }

  const createdAtMs =
    typeof baseGame.createdAt === 'number'
      ? baseGame.createdAt
      : baseGame.createdAt
        ? Date.parse(baseGame.createdAt) || Date.now()
        : Date.now();

  try {
    await saveNonRomRecord(
      'games',
      {
        id: baseGame.id,
        platform: baseGame.platform || 'Retro ROM',
        category: baseGame.category || 'arcade',
        title: baseGame.title,
        r2_key: r2Key,
        file_name: baseGame.localRom?.fileName || null,
        file_size: baseGame.localRom?.fileSize || 0,
        created_at: createdAtMs,
      },
      db ?? 'primary'
    );
  } catch {
    // Allow client session playback even before D1 tables are initialized
  }

  return {
    ...baseGame,
    localRom: baseGame.localRom
      ? {
          ...baseGame.localRom,
          blobUrl: resolvedRomUrl,
          biosUrl: resolvedBiosUrl,
          isPersistedInDb: Boolean(r2Key || resolvedRomUrl.startsWith('/')),
        }
      : undefined,
  };
}

function mapD1RowToRetroGame(
  row: Record<string, unknown>,
  thumbMap: Record<string, string>
): RetroGame {
  const id = String(row.id ?? '');
  const title = String(row.title ?? 'Untitled ROM');
  const fileName = row.file_name ? String(row.file_name) : '';
  const platform = row.platform ? String(row.platform) : 'Retro ROM';
  const r2Key = row.r2_key ? String(row.r2_key) : '';
  const detected = detectRomSystem(fileName || platform);
  const category = (
    row.category ? String(row.category) : detected.category
  ) as PlatformCategory;
  const createdAtNum = Number(row.created_at || 0);
  const createdAt =
    createdAtNum > 0 ? new Date(createdAtNum).toISOString() : new Date().toISOString();

  return {
    id,
    title,
    platform,
    category,
    genre: 'DB 저장 ROM',
    pageUrl: `db://${encodeURIComponent(fileName || title)}#${id}`,
    thumbnail: thumbMap[id] || undefined,
    fallbackImage: pickFallbackArt(platform, title),
    controlsHint: detected.controlsHint,
    createdAt,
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
}

export async function loadAllGamesFromIndexedDb(
  db?: D1Target
): Promise<{ games: RetroGame[]; customThumbnails: Record<string, string> }> {
  const customThumbnails: Record<string, string> = {};
  try {
    const thumbRows = await fetchNonRomRows<Record<string, unknown>>('game_thumbnails', {
      db: db ?? 'primary',
      limit: 500,
    });
    for (const tr of thumbRows) {
      const gid = String(tr.game_id ?? '');
      const url = String(tr.url ?? '');
      if (gid && url) customThumbnails[gid] = url;
    }
  } catch {
    // D1 table might not exist yet
  }

  try {
    const rows = await fetchNonRomRows<Record<string, unknown>>('games', {
      db: db ?? 'primary',
      limit: 500,
    });
    const games = rows
      .filter((r) => Boolean(r && r.id))
      .map((r) => mapD1RowToRetroGame(r, customThumbnails));
    return { games, customThumbnails };
  } catch {
    return { games: [], customThumbnails };
  }
}

export async function removeGameFromIndexedDb(
  gameId: string,
  db?: D1Target
): Promise<void> {
  const params = new URLSearchParams({ id: gameId });
  if (db) params.set('db', db);
  try {
    await fetch(`/api/d1/games?${params.toString()}`, {
      method: 'DELETE',
      headers: adminAuthHeaders(),
    });
  } catch {
    // ignore
  }
}

export async function updateThumbnailInIndexedDb(
  gameId: string,
  url: string | undefined,
  db?: D1Target
): Promise<void> {
  if (!url) {
    const params = new URLSearchParams({ game_id: gameId });
    if (db) params.set('db', db);
    await fetch(`/api/d1/game_thumbnails?${params.toString()}`, {
      method: 'DELETE',
      headers: adminAuthHeaders(),
    }).catch(() => {});
    return;
  }
  await saveNonRomRecord(
    'game_thumbnails',
    {
      game_id: gameId,
      url,
      updated_at: Date.now(),
    },
    db ?? 'primary'
  );
}
