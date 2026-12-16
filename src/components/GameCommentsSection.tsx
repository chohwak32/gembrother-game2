import { useEffect, useState } from 'react';
import { Lock, MessageSquare, Send, Trash2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { adminAuthHeaders, authHeaders } from '../utils/apiAuth';

interface CommentEntry {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

interface GameCommentsSectionProps {
  gameKey: string;
  gameTitle: string;
  isAdmin?: boolean;
  isMember?: boolean;
  currentUserNickname?: string;
  onOpenAuthModal?: (mode?: 'login' | 'register') => void;
}

export function GameCommentsSection({
  gameKey,
  gameTitle,
  isAdmin = false,
  isMember = false,
  currentUserNickname,
  onOpenAuthModal,
}: GameCommentsSectionProps) {
  const { locale, t } = useLanguage();
  const storageKey = `gembrother_comments_${encodeURIComponent(gameKey)}`;
  const canWriteComment = Boolean(isMember || isAdmin);
  const [author, setAuthor] = useState(
    currentUserNickname || (isAdmin ? t.defaultAdminName : t.defaultMemberName)
  );

  useEffect(() => {
    if (currentUserNickname) {
      setAuthor(currentUserNickname);
    } else if (isAdmin) {
      setAuthor(t.defaultAdminName);
    } else {
      setAuthor(t.defaultMemberName);
    }
  }, [currentUserNickname, isAdmin, t.defaultAdminName, t.defaultMemberName]);

  const [content, setContent] = useState('');
  const [comments, setComments] = useState<CommentEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const localRaw = localStorage.getItem(storageKey);
    if (localRaw) {
      try {
        setComments(JSON.parse(localRaw));
      } catch {
        setComments([]);
      }
    } else {
      setComments([]);
    }

    fetch(`/api/games/${encodeURIComponent(gameKey)}/comments`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.comments) && data.comments.length > 0) {
          setComments(data.comments);
          localStorage.setItem(storageKey, JSON.stringify(data.comments));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [gameKey, storageKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteComment) return;
    const trimmed = content.trim();
    if (!trimmed || isSubmitting) return;
    setIsSubmitting(true);

    let created: CommentEntry = {
      id: `local-${Date.now()}`,
      author:
        (currentUserNickname || author).trim() ||
        (isAdmin ? t.defaultAdminName : t.defaultMemberName),
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`/api/games/${encodeURIComponent(gameKey)}/comments`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          author: created.author,
          content: created.content,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.comment) created = data.comment;
      }
    } catch {
      // Fallback to localStorage
    }

    const next = [created, ...comments];
    setComments(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setContent('');
    setIsSubmitting(false);
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await fetch(
        `/api/games/${encodeURIComponent(gameKey)}/comments/${encodeURIComponent(commentId)}`,
        { method: 'DELETE', headers: adminAuthHeaders() }
      );
    } catch {
      // Ignore network error and remove from local state/storage
    }

    const next = comments.filter((item) => item.id !== commentId);
    setComments(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const dateLocaleMap: Record<string, string> = {
    ko: 'ko-KR',
    en: 'en-US',
    ja: 'ja-JP',
    zh: 'zh-CN',
  };

  return (
    <div className="mt-6 rounded-2xl border border-amber-400/25 bg-[#140B33] p-5 shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#FF2E88]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-white">
            {gameTitle} {t.commentsHeadingSuffix} ({comments.length})
          </h3>
        </div>
        <span className="text-[11px] text-amber-300/90 font-medium">
          {t.commentsMemberOnly}
        </span>
      </div>

      {!canWriteComment ? (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-[#0E0826] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>{t.commentsGuestNotice}</span>
          </span>
          {onOpenAuthModal && (
            <button
              type="button"
              onClick={() => onOpenAuthModal('login')}
              className="rounded-lg bg-[#FF2E88] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#E0176F] cursor-pointer whitespace-nowrap"
            >
              {t.commentsLoginBtn}
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-4">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={t.commentsNicknamePlaceholder}
            maxLength={20}
            readOnly={Boolean(currentUserNickname)}
            className="w-full sm:w-36 rounded-lg border border-white/12 bg-[#0E0826] px-3 py-2 text-xs text-white focus:border-[#FF2E88] focus:outline-none"
          />
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.commentsInputPlaceholder}
            maxLength={500}
            className="flex-1 rounded-lg border border-white/12 bg-[#0E0826] px-3 py-2 text-xs text-white focus:border-[#FF2E88] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting || !content.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E0176F] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.commentsSubmitBtn}</span>
          </button>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-xs text-neutral-400 py-2">{t.commentsEmpty}</p>
      ) : (
        <ul className="space-y-2.5">
          {comments.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-white/8 bg-[#0E0826] px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-400 mb-1">
                <span className="font-semibold text-neutral-200">{item.author}</span>
                <div className="flex items-center gap-2">
                  <span>
                    {new Date(item.createdAt).toLocaleString(
                      dateLocaleMap[locale] || 'ko-KR'
                    )}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(item.id)}
                      title={t.commentsDeleteBtn}
                      aria-label={t.commentsDeleteBtn}
                      className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>{t.commentsDeleteBtn}</span>
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-neutral-300 break-words">{item.content}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
