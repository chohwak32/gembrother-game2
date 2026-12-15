import { useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';

/** 공감 밈 티커: 캡처/공유 욕구를 자극하는 "그때 그 감성" 문구 */
export function MarqueeTicker() {
  const { locale } = useLanguage();
  const v = VIRAL[locale] ?? VIRAL.ko;
  const items = [...v.ticker, ...v.ticker];
  return (
    <div
      className="gb-marquee overflow-hidden border-y-[3px] border-[#FFF4D6] bg-[#FF2E88] py-2.5"
      aria-label="retro memes"
    >
      <div className="gb-marquee-track">
        {items.map((m, i) => (
          <span
            key={i}
            className="font-kpixel mx-6 flex shrink-0 items-center gap-6 text-base sm:text-lg text-white"
          >
            <span>{m}</span>
            <span aria-hidden="true" className="text-[#FFD23F]">★</span>
          </span>
        ))}
      </div>
    </div>
  );
}
