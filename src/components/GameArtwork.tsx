import { useState, useEffect } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameArtworkProps {
  thumbnail?: string;
  fallbackImage: string;
  alt: string;
  className?: string;
}

function resolveThumbnailSrc(thumbnail?: string): string | null {
  if (!thumbnail) return null;
  const trimmed = thumbnail.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/svg+xml;utf8,')) {
    return null;
  }
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  if (trimmed.startsWith('screenshots/')) {
    return `/api/screenshots/file?key=${encodeURIComponent(trimmed)}`;
  }
  return `/${trimmed.replace(/^\.?\//, '')}`;
}

export function GameArtwork({
  thumbnail,
  fallbackImage,
  alt,
  className = '',
}: GameArtworkProps) {
  const resolvedThumb = resolveThumbnailSrc(thumbnail);
  const resolvedFallback = resolveThumbnailSrc(fallbackImage);
  const [src, setSrc] = useState<string | null>(resolvedThumb || resolvedFallback);
  const [stage, setStage] = useState<'thumb' | 'fallback' | 'placeholder'>(
    resolvedThumb ? 'thumb' : resolvedFallback ? 'fallback' : 'placeholder'
  );

  useEffect(() => {
    if (resolvedThumb) {
      setStage('thumb');
      setSrc(resolvedThumb);
    } else if (resolvedFallback) {
      setStage('fallback');
      setSrc(resolvedFallback);
    } else {
      setStage('placeholder');
      setSrc(null);
    }
  }, [resolvedThumb, resolvedFallback]);

  const handleError = () => {
    if (stage === 'thumb' && resolvedFallback && resolvedFallback !== src) {
      setStage('fallback');
      setSrc(resolvedFallback);
    } else {
      setStage('placeholder');
      setSrc(null);
    }
  };

  if (stage === 'placeholder' || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#22155A] via-[#150D38] to-[#0E0826] text-neutral-300 ${className}`}
      >
        <Gamepad2 className="h-9 w-9 text-[#FF2E88]/80 mb-1.5" aria-hidden="true" />
        <span className="text-[11px] font-medium px-3 text-center line-clamp-2 text-neutral-300">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
