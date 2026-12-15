import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  QUIZ_COPY,
  isQuizTypeId,
  scoreQuiz,
  type QuizCopy,
  type QuizType,
  type QuizTypeId,
} from '../data/retroQuiz';
import { playFanfare, playSelect, siteUrl } from '../utils/retroFx';
import { ShareButtons } from './ShareButtons';

type Phase = 'intro' | 'playing' | 'result';

/** 인스타 스토리/카톡에 바로 올릴 수 있는 1080x1350 결과 카드 생성 */
async function renderCard(type: QuizType, mate: QuizType, copy: QuizCopy): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  try {
    await Promise.all([
      document.fonts.load('48px "NeoDunggeunmo"'),
      document.fonts.load('48px "Press Start 2P"'),
    ]);
  } catch {
    /* 폰트 로드 실패 시 기본 폰트 사용 */
  }
  const kfont = (px: number) => `${px}px "NeoDunggeunmo","Noto Sans KR",sans-serif`;
  const pfont = (px: number) => `${px}px "Press Start 2P",monospace`;

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0B0620');
  bg.addColorStop(0.55, '#2A0C57');
  bg.addColorStop(1, '#5A1260');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // 원근 그리드
  g.save();
  g.strokeStyle = 'rgba(39,232,255,0.45)';
  g.lineWidth = 2;
  const horizon = 900;
  for (let i = -12; i <= 12; i++) {
    g.beginPath();
    g.moveTo(W / 2 + i * 22, horizon);
    g.lineTo(W / 2 + i * 150, H);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,46,136,0.5)';
  for (let j = 0; j < 8; j++) {
    const y = horizon + Math.pow(j / 7, 2) * (H - horizon);
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.restore();

  // 프레임
  g.lineWidth = 12;
  g.strokeStyle = '#FFF4D6';
  g.strokeRect(36, 36, W - 72, H - 72);
  g.fillStyle = '#FF2E88';
  g.fillRect(48, H - 62, W - 96, 14);

  g.textAlign = 'center';
  g.fillStyle = '#FFD23F';
  g.font = pfont(26);
  g.fillText('GEMBROTHER RETRO TEST', W / 2, 120);

  g.font = pfont(24);
  g.fillStyle = '#27E8FF';
  g.fillText(copy.resultLabel, W / 2, 210);

  g.font = '260px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.fillStyle = '#fff';
  g.fillText(type.emoji, W / 2, 500);

  g.font = kfont(110);
  g.shadowColor = '#FF2E88';
  g.shadowBlur = 36;
  g.fillStyle = '#FFFFFF';
  wrapText(g, type.title, W / 2, 660, W - 160, 120);
  g.shadowBlur = 0;

  g.font = kfont(46);
  g.fillStyle = '#FFD23F';
  wrapText(g, `“${type.tagline}”`, W / 2, 790, W - 180, 58);

  g.font = kfont(34);
  g.fillStyle = '#FFF4D6';
  g.fillText(`${copy.bestMatch}: ${mate.emoji} ${mate.title}`, W / 2, 1010);

  g.font = pfont(20);
  g.fillStyle = '#27E8FF';
  g.fillText(type.systems, W / 2, 1075);

  g.font = pfont(24);
  g.fillStyle = '#FFF4D6';
  g.fillText(copy.cardFooter, W / 2, 1230);
  return c;
}

function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) g.fillText(line, x, yy);
}

export function RetroQuiz() {
  const { locale } = useLanguage();
  const copy = QUIZ_COPY[locale] ?? QUIZ_COPY.ko;
  const [phase, setPhase] = useState<Phase>('intro');
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<QuizTypeId[]>([]);
  const [saving, setSaving] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const friendType = useMemo<QuizTypeId | null>(() => {
    try {
      const r = new URLSearchParams(window.location.search).get('r');
      return isQuizTypeId(r) ? r : null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (friendType) {
      window.setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
    }
  }, [friendType]);

  const resultId = phase === 'result' ? scoreQuiz(answers) : null;
  const result = resultId ? copy.types[resultId] : null;
  const mate = result ? copy.types[result.match] : null;

  const choose = (t: QuizTypeId) => {
    playSelect();
    const next = [...answers, t];
    if (idx + 1 >= copy.questions.length) {
      setAnswers(next);
      setPhase('result');
      playFanfare();
    } else {
      setAnswers(next);
      setIdx(idx + 1);
    }
  };

  const restart = () => {
    setAnswers([]);
    setIdx(0);
    setPhase('playing');
  };

  const shareUrl = result ? siteUrl({ r: result.id }) : siteUrl();

  const saveCard = async () => {
    if (!result || !mate) return;
    setSaving(true);
    try {
      const canvas = await renderCard(result, mate, copy);
      const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) return;
      const file = new File([blob], `gembrother-${result.id}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: copy.shareResult(result.title), url: shareUrl });
          return;
        } catch {
          /* 공유 취소 시 다운로드로 대체 */
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="retro-test"
      ref={sectionRef}
      aria-labelledby="retro-test-title"
      className="relative border-t-[3px] border-[#FFF4D6]/70 bg-gradient-to-b from-[#1A0B45] to-[#0E0826] px-4 py-14 sm:px-6"
    >
      <div className="mx-auto max-w-3xl">
        {friendType && phase !== 'result' && (
          <div role="status" className="mb-6 border-2 border-[#FFD23F] bg-[#FFD23F]/10 px-4 py-3 text-center">
            <p className="font-kpixel text-lg text-[#FFD23F]">{copy.friendBanner(copy.types[friendType].title)}</p>
          </div>
        )}

        <div className="mb-8 text-center">
          <h2 id="retro-test-title" className="font-kpixel text-3xl text-[#FFF4D6] sm:text-5xl">
            <span className="neon-cyan">{copy.heading}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#FFF4D6]/75 sm:text-base">{copy.sub}</p>
        </div>

        <div className="pixel-frame cyan p-5 sm:p-8">
          {phase === 'intro' && (
            <div className="flex flex-col items-center gap-6 py-6 text-center">
              <div className="flex gap-3 text-4xl sm:text-5xl" aria-hidden="true">
                {(['arcade', 'famicom', 'gameboy', 'bit16', 'fighter', 'n64'] as QuizTypeId[]).map((t) => (
                  <span key={t} className="gb-float" style={{ animationDelay: `${Math.random() * 1.5}s` }}>
                    {copy.types[t].emoji}
                  </span>
                ))}
              </div>
              <button type="button" onClick={restart} className="pixel-btn cyan px-8 py-4 text-lg">
                <span className="gb-blink font-pixel text-xs" aria-hidden="true">▶</span>
                <span>{copy.start}</span>
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div>
              <div className="mb-5 flex items-center gap-4">
                <span className="font-pixel text-[10px] text-[#FFD23F] sm:text-xs">{copy.questionOf(idx + 1, copy.questions.length)}</span>
                <div
                  className="h-4 flex-1 border-2 border-[#FFF4D6] bg-[#05030F]"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={copy.questions.length}
                  aria-valuenow={idx}
                >
                  <div className="gb-hp h-full transition-all duration-300" style={{ width: `${(idx / copy.questions.length) * 100}%` }} />
                </div>
              </div>
              <h3 className="font-kpixel mb-6 text-2xl leading-snug text-[#FFF4D6] sm:text-3xl">{copy.questions[idx].q}</h3>
              <ul className="grid gap-3">
                {copy.questions[idx].options.map((o) => (
                  <li key={o.text}>
                    <button
                      type="button"
                      onClick={() => choose(o.type)}
                      className="group w-full cursor-pointer border-[3px] border-[#FFF4D6]/60 bg-[#0B0620] px-4 py-3.5 text-left text-base text-[#FFF4D6] transition hover:border-[#FFD23F] hover:bg-[#241758] active:translate-y-0.5 sm:text-lg"
                    >
                      <span className="font-pixel mr-3 text-[10px] text-[#FF2E88] group-hover:text-[#FFD23F]" aria-hidden="true">▶</span>
                      {o.text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {phase === 'result' && result && mate && (
            <div className="text-center">
              <p className="font-pixel text-[10px] text-[#27E8FF] sm:text-xs">{copy.resultLabel}</p>
              <div className="my-4 text-7xl sm:text-8xl gb-float" aria-hidden="true">{result.emoji}</div>
              <h3 className="font-kpixel pixel-shadow text-4xl text-[#FFF4D6] sm:text-5xl">{result.title}</h3>
              <p className="font-kpixel mt-2 text-xl text-[#FFD23F] sm:text-2xl">“{result.tagline}”</p>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#FFF4D6]/85 sm:text-base">{result.desc}</p>

              <dl className="mx-auto mt-6 grid max-w-xl gap-3 text-left sm:grid-cols-2">
                <div className="border-2 border-[#FFF4D6]/40 bg-[#0B0620] p-3">
                  <dt className="font-pixel text-[9px] text-[#27E8FF]">{copy.recommended}</dt>
                  <dd className="mt-2 text-sm text-[#FFF4D6]">{result.systems}</dd>
                </div>
                <div className="border-2 border-[#FFF4D6]/40 bg-[#0B0620] p-3">
                  <dt className="font-pixel text-[9px] text-[#27E8FF]">{copy.bestMatch}</dt>
                  <dd className="mt-2 text-sm text-[#FFF4D6]">
                    {mate.emoji} {mate.title}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-col items-center gap-5">
                <button type="button" onClick={saveCard} disabled={saving} className="pixel-btn coin px-6 py-3.5 text-base">
                  <Download className="h-5 w-5" aria-hidden="true" />
                  <span>{copy.saveImage}</span>
                </button>
                <ShareButtons text={copy.shareResult(result.title)} url={shareUrl} className="justify-center" />
                <button type="button" onClick={restart} className="font-kpixel inline-flex cursor-pointer items-center gap-2 text-sm text-[#FFF4D6]/70 underline-offset-4 hover:text-white hover:underline">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {copy.retry}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
