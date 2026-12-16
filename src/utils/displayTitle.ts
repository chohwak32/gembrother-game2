/**
 * Display-only title cleanup.
 *
 * Raw ROM file names (e.g. `db-1797348570871-16-7va7b_Bubble_Bobble_-_Old___New__USA_.gba`)
 * are stored as the game title in several places (DB records, R2 objects).
 * Those identifiers must stay intact for lookups (`id`, `pageUrl`, `r2Key`, `fileName`),
 * so this formatter is only applied where a title is shown to a person.
 */

const ROM_EXTENSIONS = new Set([
  'nes',
  'fds',
  'unf',
  'unif',
  'sfc',
  'smc',
  'snes',
  'fig',
  'swc',
  'md',
  'gen',
  'smd',
  'bin',
  'pce',
  'sgx',
  'gba',
  'agb',
  'gb',
  'gbc',
  'sgb',
  'nds',
  'dsi',
  'n64',
  'z64',
  'v64',
  'psx',
  'ps1',
  'cue',
  'iso',
  'img',
  'chd',
  'pbp',
  'cso',
  'zip',
  '7z',
  'rar',
  'rom',
  'mame',
]);

/** Tags that only describe region / language / revision and add noise to a display title. */
const NOISE_TAGS = new Set([
  'usa',
  'us',
  'u',
  'europe',
  'eu',
  'e',
  'japan',
  'jp',
  'j',
  'world',
  'w',
  'korea',
  'kr',
  'k',
  'asia',
  'australia',
  'china',
  'en',
  'eng',
  'english',
  'ja',
  'jpn',
  'ko',
  'kor',
  'zh',
  'chi',
  'beta',
  'proto',
  'prototype',
  'demo',
  'sample',
  'rev a',
  'rev b',
  'rev c',
  'rev 1',
  'rev 2',
  'v1',
  'v1.0',
  'v1.1',
  'gb',
  'gbc',
  'gba',
  'nes',
  'snes',
  'sfc',
  'md',
  'pce',
  'n64',
  'nds',
  'psx',
]);

function decodeSafely(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function stripNoiseTags(title: string): string {
  let result = title;
  for (let i = 0; i < 4; i += 1) {
    const match = result.match(/\s*[[(]([^\])]{1,24})[\])]\s*$/);
    if (!match || match.index === undefined) break;
    const tag = decodeSafely(match[1]).trim().toLowerCase().replace(/\s+/g, ' ');
    if (!NOISE_TAGS.has(tag)) break;
    result = result.slice(0, match.index).trim();
  }
  return result;
}

/**
 * Turns a raw file name / storage key into a title that can safely be shown in the UI.
 * Returns an empty string when there is nothing usable, so callers can fall back.
 */
export function formatGameDisplayTitle(rawTitle?: string | null): string {
  if (rawTitle === undefined || rawTitle === null) return '';
  let title = String(rawTitle).trim();
  if (!title) return '';

  // Public URLs: keep the last path segment.
  if (/^https?:\/\//i.test(title)) {
    try {
      const url = new URL(title);
      const lastSegment = url.pathname.split('/').filter(Boolean).pop();
      if (lastSegment) title = decodeSafely(lastSegment);
    } catch {
      // Keep the original string when the URL cannot be parsed.
    }
  }

  // Pseudo protocols used for stored records (db://..., r2://...).
  title = title.replace(/^(?:db|r2|blob|file):\/+\/*/i, '');
  // Query strings and fragments are never part of a title.
  title = title.replace(/[?#].*$/, '');
  // Storage keys can still contain path separators after decoding.
  title = decodeSafely(title);
  const segments = title.split(/[\\/]/).filter(Boolean);
  if (segments.length > 0) title = segments[segments.length - 1];

  // Upload prefixes: db-1797348570871-16-7va7b_, rom-1712345678901-3-ab12cd_
  title = title.replace(
    /^(?:db|rom|game|r2|file|slot)[-_\s]\d{8,}[-_]\d{1,4}[-_][a-z0-9]{2,12}[-_\s]+/i,
    ''
  );
  title = title.replace(/^[a-z0-9]{2,6}[-_]\d{10,}[-_]\d{1,4}[-_][a-z0-9]{2,12}[-_\s]+/i, '');

  // File extension (only the ones we know are ROM containers).
  const extMatch = title.match(/\.([a-z0-9]{1,5})$/i);
  if (extMatch && ROM_EXTENSIONS.has(extMatch[1].toLowerCase())) {
    title = title.slice(0, title.length - extMatch[0].length);
  }

  // "_-_" / " - " read as a separator, single underscores as spaces.
  title = title.replace(/[_\s]+-[_\s]+/g, ' - ');
  title = title.replace(/_+/g, ' ');
  title = title.replace(/\s*-\s*-\s*/g, ' - ');
  title = title.replace(/\s{2,}/g, ' ').trim();
  // Trailing separators left behind by stripped tags.
  title = title.replace(/^[-–—\s]+|[-–—\s]+$/g, '').trim();

  title = stripNoiseTags(title);
  title = title.replace(/^[-–—\s]+|[-–—\s]+$/g, '').trim();

  return title;
}

/**
 * Formats a title for display and keeps the original when nothing usable remains
 * (for example when the raw value only consisted of an extension).
 */
export function displayTitleOrFallback(rawTitle?: string | null, fallback = 'Retro Game'): string {
  const formatted = formatGameDisplayTitle(rawTitle);
  if (formatted) return formatted;
  const trimmed = String(rawTitle ?? '').trim();
  return trimmed || fallback;
}
