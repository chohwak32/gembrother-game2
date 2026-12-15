import { useEffect, useState } from 'react';
import { Share2, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';
import { ShareButtons } from './ShareButtons';

/** 화면 우하단 고정 공유 버튼 — 어느 위치에서든 1탭으로 공유 */
export function FloatingShare() {
  const { locale } = useLanguage();
  const v = VIRAL[locale] ?? VIRAL.ko;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('gb:share', onOpen);
    return () => window.removeEventListener('gb:share', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div role="dialog" aria-label={v.shareTitle} className="pixel-frame w-[min(92vw,22rem)] p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <p className="font-kpixel text-lg leading-tight text-[#FFF4D6]">{v.shareTitle}</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="close" className="text-[#FFF4D6]/70 hover:text-white cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          </div>
          <ShareButtons />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="pixel-btn coin px-4 py-3 text-xs"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        <span className="font-pixel text-[10px]">{v.floatShare}</span>
      </button>
    </div>
  );
}
