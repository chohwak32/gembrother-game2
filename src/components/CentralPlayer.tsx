import { useMemo, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Maximize2,
  Star,
  ExternalLink,
  Square,
  Monitor,
  Loader2,
  HardDrive,
  Tv,
  Power,
  Share2,
} from 'lucide-react';
import type { LocalizedGameTitles, RetroGame } from '../types/game';
import { getLocalizedGameTitleVariants } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { GameCommentsSection } from './GameCommentsSection';
import { useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';
import { copyText, playCoin, shareTargets, siteUrl } from '../utils/retroFx';

interface CentralPlayerProps {
  isAdmin?: boolean;
  isMember?: boolean;
  currentUserNickname?: string;
  onOpenAuthModal?: (mode?: 'login' | 'register') => void;
  game: RetroGame;
  isPlaying: boolean;
  isResolving: boolean;
  resolveError: string | null;
  isFavorite: boolean;
  onStartPlay: () => void;
  onStopPlay: () => void;
  onToggleFavorite: (game: RetroGame) => void;
}

function resolveAbsoluteAssetUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/')) {
    return `${window.location.origin}${rawUrl}`;
  }
  return rawUrl;
}

function buildEmulatorSrcDoc(game: RetroGame): string {
  const local = game.localRom!;
  const safeTitle = JSON.stringify(local.fileName || game.title);
  const safeCore = JSON.stringify(local.core);
  const safeRomUrl = JSON.stringify(resolveAbsoluteAssetUrl(local.blobUrl));
  const safeBiosUrl = local.biosUrl
    ? JSON.stringify(resolveAbsoluteAssetUrl(local.biosUrl))
    : '""';

  return `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: #080418;
        overflow: hidden;
      }
      #game {
        width: 100%;
        height: 100%;
      }
    </style>
  </head>
  <body>
    <div id="game"></div>
    <script>
      window.EJS_player = '#game';
      window.EJS_core = ${safeCore};
      window.EJS_gameName = ${safeTitle};
      window.EJS_gameUrl = ${safeRomUrl};
      window.EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
      window.EJS_startOnLoaded = true;
      window.EJS_color = '#FF2E88';
      window.EJS_backgroundColor = '#080418';
      if (${safeBiosUrl}) {
        window.EJS_biosUrl = ${safeBiosUrl};
      }
    </script>
    <script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
  </body>
</html>`;
}

export function CentralPlayer({
  isAdmin = false,
  isMember = false,
  currentUserNickname,
  onOpenAuthModal,
  game,
  isPlaying,
  isResolving,
  resolveError,
  isFavorite,
  onStartPlay,
  onStopPlay,
  onToggleFavorite,
}: CentralPlayerProps) {
  const { t, locale } = useLanguage();
  const viral = VIRAL[locale] ?? VIRAL.ko;
  const [shareCopied, setShareCopied] = useState(false);
  const handleShareGame = async () => {
    const text = viral.shareGame(game.title);
    const url = siteUrl();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: game.title, text, url });
        return;
      } catch {
        return;
      }
    }
    if (await copyText(`${text} ${url}`)) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } else {
      window.open(shareTargets.x(text, url), '_blank', 'noopener,noreferrer');
    }
  };
  const [aspectMode, setAspectMode] = useState<'4:3' | '16:9'>('4:3');
  const [scanlines, setScanlines] = useState<boolean>(true);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [tvChannel, setTvChannel] = useState<number>(3);
  const monitorRef = useRef<HTMLDivElement | null>(null);

  const isLocalRom = Boolean(game.localRom);
  const canPlay = isLocalRom;

  const localSrcDoc = useMemo(() => {
    if (!game.localRom) return undefined;
    return buildEmulatorSrcDoc(game);
  }, [game]);

  const handleReload = () => {
    setIframeLoaded(false);
    setReloadNonce((n) => n + 1);
  };

  const handleFullscreen = async () => {
    const el = monitorRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted by host iframe sandbox; fail gracefully
    }
  };

  const aspectClass =
    aspectMode === '4:3'
      ? 'aspect-[4/3]'
      : 'aspect-[16/9]';

  return (
    <section id="player" className="pt-8 pb-12 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Vintage TV Header & Rabbit-Ear Antenna */}
        <div className="mb-4 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-[11px] font-semibold text-amber-200 mb-2">
            <Tv className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>{t.playerBadge}</span>
          </div>
          <h2 className="font-pixel text-base sm:text-xl font-bold tracking-wider text-[#FFE66D] drop-shadow-[0_2px_0_#6B0F3A]">
            {t.playerHeading}
          </h2>

          {/* Decorative Rabbit-Ear TV Antenna */}
          <div aria-hidden="true" className="relative mt-4 h-10 w-44 flex justify-center">
            <div className="absolute bottom-0 left-1/2 h-11 w-0.5 -translate-x-5 -rotate-[32deg] origin-bottom rounded-full bg-gradient-to-t from-neutral-500 to-neutral-200" />
            <div className="absolute bottom-0 left-1/2 h-11 w-0.5 translate-x-5 rotate-[32deg] origin-bottom rounded-full bg-gradient-to-t from-neutral-500 to-neutral-200" />
            <div className="absolute bottom-0 h-3.5 w-14 rounded-t-xl border-t border-x border-amber-300/30 bg-gradient-to-b from-[#3A3D46] to-[#1D2026]" />
          </div>
        </div>

        {/* Vintage Woodgrain CRT TV Cabinet */}
        <div className="retro-tv-wood relative rounded-[2rem] border-4 border-[#6F4729] p-3.5 sm:p-6">
          {/* Inner Dark Plastic TV Bezel + Right Side Rotary Control Panel */}
          <div className="retro-tv-bezel rounded-[1.5rem] border-2 border-black/80 p-3 sm:p-5">
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
              {/* Left/Center Curved CRT Glass Screen */}
              <div className="flex-1 min-w-0">
                <div
                  ref={monitorRef}
                  className={`retro-crt-glass relative w-full overflow-hidden border-[6px] border-[#0C0D10] bg-[#05030F] transition-all duration-200 ${aspectClass}`}
                >
                  {isPlaying && canPlay ? (
                    <>
                      {!iframeLoaded && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#05030F] text-neutral-300 gap-3">
                          <Loader2 className="h-8 w-8 animate-spin text-[#FF2E88]" aria-hidden="true" />
                          <p className="text-sm font-medium">
                            {isLocalRom
                              ? '브라운관 TV 채널 신호 수신 및 에뮬레이터 구동 중...'
                              : 'ROM 파일을 불러오는 중입니다.'}
                          </p>
                        </div>
                      )}

                      {isLocalRom && localSrcDoc ? (
                        <iframe
                          key={`${game.id}-${game.localRom?.blobUrl}-${reloadNonce}`}
                          srcDoc={localSrcDoc}
                          title={game.title}
                          onLoad={() => setIframeLoaded(true)}
                          allow="cross-origin-isolated; autoplay; fullscreen; gamepad"
                          allowFullScreen
                          scrolling="no"
                          className="h-full w-full border-0"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#05030F] p-6 text-center text-neutral-300">
                          <p className="text-base font-semibold text-white">
                            {t.playerNoRomTitle}
                          </p>
                          <p className="mt-1.5 text-xs text-neutral-400 max-w-md">
                            {t.playerNoRomDesc}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    /* Vintage CRT Preview Screen State */
                    <div className="relative h-full w-full">
                      <GameArtwork
                        thumbnail={game.thumbnail}
                        fallbackImage={game.fallbackImage}
                        alt={game.title}
                        className="h-full w-full object-cover"
                      />

                      {/* CRT Top-Right Channel OSD Stamp */}
                      <div className="pointer-events-none absolute top-4 right-5 z-10 rounded bg-black/55 px-2.5 py-1 font-pixel text-[11px] text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.75)]">
                        CH-0{tvChannel} {isPlaying ? 'PLAY' : 'AV-1'}
                      </div>

                      {/* Contrast Scrim */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05030F] via-[#05030F]/65 to-[#05030F]/20" />

                      {/* Preview Overlay Content */}
                      <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8">
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-300 mb-2">
                          <span className="font-semibold text-amber-300">{game.platform}</span>
                          {game.genre && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{game.genre}</span>
                            </>
                          )}
                          {game.year && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{game.year}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {isLocalRom
                              ? `${t.playerLocalRomLabel} (${game.localRom?.core?.toUpperCase() || 'ROM'})`
                              : t.playerReadyLabel}
                          </span>
                        </div>

                        <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-tight max-w-2xl">
                          {game.title}
                        </h2>

                        <p className="mt-2 text-xs sm:text-sm text-neutral-300 max-w-xl">
                          {game.controlsHint || t.playerDefaultHint}
                        </p>

                        {resolveError && (
                          <p
                            role="alert"
                            className="mt-3 text-xs sm:text-sm font-medium text-[#FF9CC8]"
                          >
                            {resolveError}
                          </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              playCoin();
                              setIframeLoaded(false);
                              onStartPlay();
                            }}
                            disabled={isResolving}
                            className="pixel-btn px-7 py-3.5 text-base shrink-0"
                          >
                            {isResolving ? (
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                            )}
                            <span>{isResolving ? t.playerConnecting : t.playerPowerOnPlay}</span>
                          </button>

                          {isLocalRom ? (
                            isAdmin && (
                              <a
                                href="#upload"
                                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#22155A]/90 px-4 py-3 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#2B1C66] hover:text-white whitespace-nowrap shrink-0"
                              >
                                <HardDrive className="h-4 w-4" aria-hidden="true" />
                                <span>{t.playerUploadOtherRom}</span>
                              </a>
                            )
                          ) : (
                            <a
                              href={game.pageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#22155A]/90 px-4 py-3 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#2B1C66] hover:text-white whitespace-nowrap shrink-0"
                            >
                              <span>{t.playerOpenOriginal}</span>
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Non-blocking CRT Scanline & Curved Glass Reflection Overlay */}
                  {scanlines && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 crt-scanlines crt-vignette opacity-70"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent"
                  />
                </div>
              </div>

              {/* Right Side Classic TV Rotary Dials & Speaker Panel */}
              <div className="flex lg:w-36 flex-row lg:flex-col justify-between items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-b from-[#2A2D35] to-[#191B20] p-3.5 shadow-inner shrink-0">
                {/* Brand Nameplate */}
                <div className="rounded border border-amber-300/35 bg-[#121318] px-2.5 py-1 text-center shadow">
                  <span className="font-pixel text-[9px] tracking-widest text-amber-300">
                    GEM-TV
                  </span>
                </div>

                {/* VHF / UHF Rotary Knobs */}
                <div className="flex lg:flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTvChannel((c) => (c >= 9 ? 1 : c + 1))}
                    title="채널 다이얼 돌리기"
                    aria-label="TV 채널 다이얼"
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-neutral-400/50 bg-gradient-to-b from-neutral-600 to-neutral-900 shadow-md group-hover:border-amber-300 transition-colors">
                      <div
                        style={{ transform: `rotate(${tvChannel * 36}deg)` }}
                        className="h-8 w-1.5 rounded-full bg-amber-300 shadow transition-transform duration-200"
                      />
                    </div>
                    <span className="font-mono-tabular text-[10px] font-semibold text-neutral-300">
                      CH {tvChannel}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScanlines((v) => !v)}
                    title="브라운관 주사선(CRT) 조절 다이얼"
                    aria-label="CRT 주사선 다이얼"
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-neutral-400/50 bg-gradient-to-b from-neutral-600 to-neutral-900 shadow-md group-hover:border-amber-300 transition-colors">
                      <div
                        style={{ transform: scanlines ? 'rotate(45deg)' : 'rotate(-45deg)' }}
                        className="h-7 w-1.5 rounded-full bg-neutral-200 transition-transform duration-200"
                      />
                    </div>
                    <span className="font-mono-tabular text-[10px] font-semibold text-neutral-300">
                      CRT {scanlines ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>

                {/* Speaker Grille & Power LED */}
                <div className="flex lg:flex-col items-center gap-2.5 w-auto lg:w-full">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block h-10 lg:h-20 w-16 lg:w-full rounded-lg border border-black/70 retro-speaker-grille opacity-85"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlaying) {
                        onStopPlay();
                      } else {
                        setIframeLoaded(false);
                        onStartPlay();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121419] px-2.5 py-1.5 text-[10px] font-bold text-neutral-200 hover:border-[#FF2E88] cursor-pointer"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPlaying
                          ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]'
                          : 'bg-rose-500 shadow-[0_0_8px_#F43F5E]'
                      }`}
                    />
                    <Power className="h-3 w-3 text-neutral-300" aria-hidden="true" />
                    <span>{isPlaying ? 'ON' : 'STBY'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom TV Control Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{game.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-neutral-400">
                  {(['ko', 'en', 'ja', 'zh'] as const)
                    .filter((loc) => loc !== locale)
                    .map((loc) => {
                      const variants = getLocalizedGameTitleVariants(game);
                      const badge = { ko: 'KO', en: 'EN', ja: 'JA', zh: 'ZH' }[loc];
                      return (
                        <span key={loc} className="inline-flex items-center gap-1 truncate max-w-full">
                          <span className="font-semibold text-neutral-500">{badge}</span>
                          <span className="truncate text-neutral-300">{variants[loc]}</span>
                        </span>
                      );
                    })}
                </div>
                <p className="text-xs text-neutral-400">
                  {game.platform}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  {isPlaying ? t.playerLiveStatus : t.playerPreviewStatus}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="화면 비율"
                  className="flex items-center rounded-lg bg-[#0E0826] p-1 border border-white/10"
                >
                  <button
                    type="button"
                    onClick={() => setAspectMode('4:3')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      aspectMode === '4:3'
                        ? 'bg-[#2B1C66] text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {t.playerCrtAspect}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectMode('16:9')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      aspectMode === '16:9'
                        ? 'bg-[#2B1C66] text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {t.playerWideAspect}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setScanlines((v) => !v)}
                  aria-pressed={scanlines}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    scanlines
                      ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-[#0E0826] text-neutral-400 hover:text-white'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.playerCrtEffect}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareGame}
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#27E8FF]/50 bg-[#27E8FF]/10 px-3 py-2 text-xs font-bold text-[#27E8FF] transition-colors hover:bg-[#27E8FF]/20 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{shareCopied ? viral.shareCopied : viral.shareNative}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(game)}
                  aria-pressed={isFavorite}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isFavorite
                      ? 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FBBF24]'
                      : 'border-white/10 bg-[#0E0826] text-neutral-400 hover:text-white'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{t.playerFavorite}</span>
                </button>

                {isPlaying && (
                  <>
                    <button
                      type="button"
                      onClick={handleReload}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0E0826] px-3 py-2 text-xs font-medium text-neutral-300 transition-colors hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.playerReload}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0E0826] px-3 py-2 text-xs font-medium text-neutral-300 transition-colors hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.playerFullscreen}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onStopPlay}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF2E88]/40 bg-[#FF2E88]/15 px-3 py-2 text-xs font-medium text-[#FF9CC8] transition-colors hover:bg-[#FF2E88]/25 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>{t.playerBackToPreview}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Vintage TV Cabinet Feet */}
          <div aria-hidden="true" className="mx-auto mt-2 flex max-w-2xl justify-between px-8">
            <div className="h-2.5 w-16 rounded-b-xl bg-[#1E1007] border-b border-x border-[#6F4729]/50" />
            <div className="h-2.5 w-16 rounded-b-xl bg-[#1E1007] border-b border-x border-[#6F4729]/50" />
          </div>
        </div>

        <GameCommentsSection
          gameKey={game.id || game.pageUrl}
          gameTitle={game.title}
          isAdmin={isAdmin}
          isMember={isMember}
          currentUserNickname={currentUserNickname}
          onOpenAuthModal={onOpenAuthModal}
        />

            {/* 중앙 TV 아래 회원 혜택 안내 (레트로게임 & 프리뷰) */}
            <div className="mt-4 rounded-xl border border-amber-400/25 bg-[#171B24]/95 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="text-neutral-200">
                <span className="mr-2 inline-block rounded bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                  {t.playerMemberBenefitBadge}
                </span>
                {t.playerMemberBenefitDesc}
              </div>
              <span className="text-[11px] text-neutral-400 shrink-0">
                {t.playerGuestSummary}
              </span>
            </div>
      </div>
    </section>
  );
}
