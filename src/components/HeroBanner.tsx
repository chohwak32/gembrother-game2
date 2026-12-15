import { useEffect, useRef, useState } from 'react';
import { Share2, Trophy } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';
import { playCoin, playFanfare } from '../utils/retroFx';

const PLATFORMS = ['FC/NES', 'SFC/SNES', 'GB', 'GBC', 'GBA', 'N64', 'MEGA DRIVE', 'PC ENGINE', 'NEO GEO', 'ARCADE', 'PS1', 'NDS'];
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export function HeroBanner() {
  const { locale } = useLanguage();
  const v = VIRAL[locale] ?? VIRAL.ko;
  const [credit, setCredit] = useState(0);
  const [dropKey, setDropKey] = useState(0);
  const [konami, setKonami] = useState(false);
  const seq = useRef<string[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq.current = [...seq.current, k].slice(-KONAMI.length);
      if (seq.current.join('|') === KONAMI.join('|')) {
        setCredit(30);
        setKonami(true);
        playFanfare();
        window.setTimeout(() => setKonami(false), 3500);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const insertCoin = () => {
    playCoin();
    setCredit((c) => Math.min(99, c + 1));
    setDropKey((n) => n + 1);
    window.setTimeout(() => {
      document.getElementById('player')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 650);
  };

  const openShare = () => window.dispatchEvent(new CustomEvent('gb:share'));

  return (
    <section
      aria-labelledby="gb-hero-title"
      className="relative isolate overflow-hidden border-b-[3px] border-[#FFF4D6]/80 bg-gradient-to-b from-[#0B0620] via-[#1A0B45] to-[#3A0F5C]"
    >
      {/* 신스웨이브 배경 */}
      <div aria-hidden="true" className="gb-sun absolute bottom-[12%] left-1/2 -z-10 h-64 w-64 -translate-x-1/2 rounded-full opacity-60 sm:h-96 sm:w-96" />
      <div aria-hidden="true" className="gb-grid-floor -z-10" />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:pb-24">
        {/* 좌: 헤드라인 */}
        <div>
          <p className="font-pixel mb-5 text-[10px] text-[#27E8FF] sm:text-xs">
            <span className="gb-blink mr-2 inline-block">▶</span>
            {v.heroKicker}
          </p>
          <h1 id="gb-hero-title" className="font-kpixel text-4xl leading-[1.12] text-[#FFF4D6] sm:text-6xl lg:text-7xl">
            <span className="pixel-shadow block">{v.heroTitleA}</span>
            <span className="neon-pink block">{v.heroTitleB}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#FFF4D6]/85 sm:text-lg">{v.heroSub}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#retro-test" className="pixel-btn cyan px-6 py-3.5 text-base">
              <Trophy className="h-5 w-5" aria-hidden="true" />
              <span>{v.quizCta}</span>
            </a>
            <button type="button" onClick={openShare} className="pixel-btn ghost px-5 py-3 text-base">
              <Share2 className="h-5 w-5" aria-hidden="true" />
              <span>{v.shareCta}</span>
            </button>
          </div>

          <div className="mt-9">
            <p className="font-kpixel mb-2.5 text-sm text-[#FFF4D6]/60">{v.platformsLabel}</p>
            <ul className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => (
                <li
                  key={p}
                  className="font-pixel border-2 border-[#FFF4D6]/35 bg-[#0B0620]/70 px-2.5 py-1.5 text-[9px] text-[#FFD23F] sm:text-[10px]"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 우: 코인 투입구 (이 페이지의 핵심 상호작용) */}
        <div className="mx-auto w-full max-w-sm">
          <div className={`pixel-frame cyan relative p-5 text-center ${konami ? 'gb-shake' : ''}`}>
            <div className="mb-4 flex items-center justify-between font-pixel text-[10px] text-[#FFD23F]">
              <span>1P</span>
              <span aria-live="polite">
                {v.credit} {String(credit).padStart(2, '0')}
              </span>
            </div>

            <div className="relative mx-auto flex h-36 w-32 items-end justify-center border-[3px] border-[#FFF4D6] bg-[#05030F] pb-4">
              <div key={dropKey} className={`absolute top-3 h-9 w-9 rounded-full border-[3px] border-[#8A5A00] bg-[#FFD23F] ${dropKey ? 'gb-coin-drop' : 'gb-coin-spin'}`}>
                <span className="font-pixel absolute inset-0 flex items-center justify-center text-[10px] text-[#8A5A00]">100</span>
              </div>
              <div className="h-2.5 w-16 bg-[#FF2E88] shadow-[0_0_14px_#FF2E88]" aria-hidden="true" />
            </div>

            <button type="button" onClick={insertCoin} className="pixel-btn coin mt-6 w-full py-4 text-lg">
              <span className="gb-blink font-pixel text-xs" aria-hidden="true">●</span>
              <span>{v.insertCoin}</span>
            </button>
            <p className="font-kpixel mt-3 text-sm text-[#FFF4D6]/70">{v.pressStart}</p>
            {konami && (
              <p role="status" className="font-pixel mt-3 text-[10px] text-[#27E8FF]">
                KONAMI! +30 CREDIT
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
