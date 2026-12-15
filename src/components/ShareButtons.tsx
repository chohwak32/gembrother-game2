import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';
import { copyText, playSelect, shareTargets, siteUrl } from '../utils/retroFx';

interface ShareButtonsProps {
  text?: string;
  url?: string;
  className?: string;
}

const SNS: Array<{ key: 'x' | 'facebook' | 'threads' | 'line'; label: string; bg: string }> = [
  { key: 'x', label: 'X', bg: 'bg-black text-white' },
  { key: 'facebook', label: 'FB', bg: 'bg-[#1877F2] text-white' },
  { key: 'threads', label: '@', bg: 'bg-[#101010] text-white' },
  { key: 'line', label: 'LINE', bg: 'bg-[#06C755] text-white' },
];

export function ShareButtons({ text, url, className = '' }: ShareButtonsProps) {
  const { locale } = useLanguage();
  const v = VIRAL[locale] ?? VIRAL.ko;
  const [copied, setCopied] = useState(false);
  const shareText = text ?? v.shareDefaultText;
  const shareUrl = url ?? siteUrl();
  const canNative = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    playSelect();
    const ok = await copyText(`${shareText} ${shareUrl}`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleNative = async () => {
    playSelect();
    try {
      await navigator.share({ title: 'GEMBROTHER', text: shareText, url: shareUrl });
    } catch {
      /* 사용자가 공유 창을 닫음 */
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {canNative && (
        <button type="button" onClick={handleNative} className="pixel-btn coin px-4 py-2.5 text-sm">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{v.shareNative}</span>
        </button>
      )}
      {SNS.map((s) => (
        <a
          key={s.key}
          href={shareTargets[s.key](shareText, shareUrl)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={playSelect}
          aria-label={`${s.key} share`}
          className={`inline-flex h-10 min-w-10 items-center justify-center border-2 border-[#FFF4D6]/70 px-3 text-xs font-bold shadow-[0_4px_0_rgba(0,0,0,0.55)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none ${s.bg}`}
        >
          {s.label}
        </a>
      ))}
      <button type="button" onClick={handleCopy} className="pixel-btn ghost px-4 py-2 text-sm" aria-live="polite">
        {copied ? <Check className="h-4 w-4 text-[#27E8FF]" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
        <span>{copied ? v.shareCopied : v.shareCopy}</span>
      </button>
    </div>
  );
}
