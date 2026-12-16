import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Gamepad2,
  Megaphone,
  MessageCircle,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { BoardPost, BoardType, RequestStatus, UserAccount } from '../types/game';
import { useLanguage } from '../contexts/LanguageContext';
import { authHeaders } from '../utils/apiAuth';

interface CommunityBoardsSectionProps {
  currentUser: UserAccount | null;
  isAdmin: boolean;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
}

const REQUEST_PLATFORMS = [
  'NES / Famicom',
  'SNES / Super Famicom',
  'Game Boy Advance (GBA)',
  'Game Boy / GBC',
  'Nintendo 64 (N64)',
  'Mega Drive / Genesis',
  'Arcade / MAME / NeoGeo',
  'PlayStation 1',
];

function localStorageKey(boardType: BoardType) {
  return `gembrother_board_${boardType}_v1`;
}

function readLocalPosts(boardType: BoardType): BoardPost[] {
  try {
    const raw = localStorage.getItem(localStorageKey(boardType));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalPosts(boardType: BoardType, posts: BoardPost[]) {
  try {
    localStorage.setItem(localStorageKey(boardType), JSON.stringify(posts));
  } catch {
    // Ignore storage errors
  }
}

export function CommunityBoardsSection({
  currentUser,
  isAdmin,
  onOpenAuthModal,
}: CommunityBoardsSectionProps) {
  const [activeBoard, setActiveBoard] = useState<BoardType>('request');
  const [posts, setPosts] = useState<BoardPost[]>([]);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState(REQUEST_PLATFORMS[0]);
  const [content, setContent] = useState('');
  const [guestNickname, setGuestNickname] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { locale, t } = useLanguage();
  const effectiveAuthor =
    currentUser?.nickname || (isAdmin ? t.defaultAdminName : guestNickname.trim() || t.defaultGuestName);

  const loadBoardPosts = async (board: BoardType) => {
    setIsLoading(true);
    const localItems = readLocalPosts(board);
    setPosts(localItems);

    try {
      const res = await fetch(`/api/boards/${board}/posts`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.posts)) {
          const mergedMap = new Map<string, BoardPost>();
          for (const sp of data.posts) mergedMap.set(sp.id, sp);
          for (const lp of localItems) {
            // 서버에 아직 없는 로컬 캐시 항목만 유지한다(서버 값이 우선).
            if (!mergedMap.has(lp.id)) mergedMap.set(lp.id, lp);
          }
          const sorted = Array.from(mergedMap.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || '')
          );
          setPosts(sorted);
          writeLocalPosts(board, sorted);
        }
      }
    } catch {
      // Offline/local preview fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadBoardPosts(activeBoard);
  }, [activeBoard]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    // 요청·자유게시판은 비회원도 닉네임만 입력하면 작성할 수 있고, 공지사항은 관리자만 작성한다.
    if (activeBoard === 'notice' && !isAdmin) {
      setErrorMsg(t.boardErrNoticeAdminOnly);
      return;
    }
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      setErrorMsg(t.boardErrTitleContentRequired);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/boards/${activeBoard}/posts`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title: cleanTitle,
          content: cleanContent,
          platform: activeBoard === 'request' ? platform : undefined,
          authorId: currentUser?.id,
          authorNickname: effectiveAuthor,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.post) {
        // 서버 저장 실패를 성공으로 꾸미지 않고 그대로 알린다.
        setErrorMsg(
          data.error ? `${t.boardErrSaveFailed} (${data.error})` : t.boardErrSaveFailed
        );
        return;
      }
      const savedPost: BoardPost = data.post;
      const nextList = [savedPost, ...posts.filter((p) => p.id !== savedPost.id)];
      setPosts(nextList);
      writeLocalPosts(activeBoard, nextList);
      setTitle('');
      setContent('');
    } catch {
      setErrorMsg(t.boardErrSaveFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (postId: string, nextStatus: RequestStatus) => {
    if (!isAdmin) {
      setErrorMsg(t.boardErrStatusFailed);
      return;
    }
    setErrorMsg(null);
    const previousList = posts;
    const nextList = posts.map((p) =>
      p.id === postId ? { ...p, requestStatus: nextStatus } : p
    );
    setPosts(nextList);
    try {
      const res = await fetch(
        `/api/boards/${activeBoard}/posts/${encodeURIComponent(postId)}/status`,
        {
          method: 'PATCH',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ requestStatus: nextStatus }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setPosts(previousList);
        writeLocalPosts(activeBoard, previousList);
        setErrorMsg(
          data.error ? `${t.boardErrStatusFailed} (${data.error})` : t.boardErrStatusFailed
        );
        return;
      }
      const merged = nextList.map((p) =>
        data.post && data.post.id === p.id ? { ...p, ...data.post } : p
      );
      setPosts(merged);
      writeLocalPosts(activeBoard, merged);
    } catch {
      setPosts(previousList);
      writeLocalPosts(activeBoard, previousList);
      setErrorMsg(t.boardErrStatusFailed);
    }
  };

  const handleDeletePost = async (postId: string) => {
    setErrorMsg(null);
    const previousList = posts;
    const nextList = posts.filter((p) => p.id !== postId);
    setPosts(nextList);
    try {
      const res = await fetch(`/api/boards/${activeBoard}/posts/${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setPosts(previousList);
        writeLocalPosts(activeBoard, previousList);
        setErrorMsg(
          data.error ? `${t.boardErrDeleteFailed} (${data.error})` : t.boardErrDeleteFailed
        );
        return;
      }
      writeLocalPosts(activeBoard, nextList);
    } catch {
      setPosts(previousList);
      writeLocalPosts(activeBoard, previousList);
      setErrorMsg(t.boardErrDeleteFailed);
    }
  };

  const renderStatusBadge = (status?: RequestStatus) => {
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          {t.statusCompleted}
        </span>
      );
    }
    if (status === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {t.statusInProgress}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
        <Clock className="h-3 w-3" aria-hidden="true" />
        {t.statusPending}
      </span>
    );
  };

  return (
    <section
      id="boards"
      className="border-t border-white/8 bg-[#0B0620] py-14 px-6"
      aria-label="커뮤니티 게시판"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF2E88] mb-1">
              {t.boardsEyebrow}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {t.boardsHeading}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-400">
              {t.boardsDesc}
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-white/12 bg-[#141822] p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveBoard('notice')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeBoard === 'notice'
                  ? 'bg-[#FF2E88] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.boardNoticeTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveBoard('request')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeBoard === 'request'
                  ? 'bg-[#FF2E88] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.boardRequestTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveBoard('free')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeBoard === 'free'
                  ? 'bg-[#FF2E88] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.boardFreeTab}</span>
            </button>
          </div>
        </div>

        {/* 글쓰기 폼: 요청·자유게시판은 비회원도 작성, 공지사항은 관리자 전용 */}
        {activeBoard === 'notice' && !isAdmin ? (
          <div className="rounded-2xl border border-amber-400/25 bg-[#170E3B] p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-neutral-300">
              {t.boardNoticeReadOnlyNotice}
            </div>
            <button
              type="button"
              onClick={() => onOpenAuthModal('login')}
              className="rounded-lg bg-[#FF2E88] px-4 py-2 text-xs font-bold text-white hover:bg-[#E0176F] cursor-pointer whitespace-nowrap"
            >
              {t.boardLoginOrRegisterBtn}
            </button>
          </div>
        ) : (
        <form
          onSubmit={handleCreatePost}
          className="rounded-2xl border border-white/12 bg-[#170E3B] p-5 mb-6 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
              <PlusCircle className="h-4 w-4 text-[#FF2E88]" aria-hidden="true" />
              {activeBoard === 'request'
                ? t.boardNewRequestTitle
                : activeBoard === 'notice'
                  ? t.boardNewNoticeTitle
                  : t.boardNewFreeTitle}
            </span>

            {currentUser ? (
              <span className="text-xs text-emerald-300">
                {t.boardAuthorLabel} <strong>{currentUser.nickname}</strong> (@{currentUser.username})
              </span>
            ) : (
              <div className="flex flex-col items-end gap-0.5 text-xs text-neutral-400">
                <div className="flex items-center gap-2">
                  <span>{t.boardGuestWritingLabel}</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('login')}
                    className="text-white underline hover:text-[#FF2E88] cursor-pointer"
                  >
                    {t.boardLoginOrRegisterBtn}
                  </button>
                </div>
                <span className="max-w-md text-right text-[11px] text-neutral-500">
                  {t.boardGuestReadOnlyNotice}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {!currentUser && (
              <input
                type="text"
                value={guestNickname}
                onChange={(e) => setGuestNickname(e.target.value)}
                placeholder={t.boardGuestNickPlaceholder}
                maxLength={20}
                className="sm:col-span-3 rounded-xl border border-white/12 bg-[#0B0620] px-3.5 py-2.5 text-xs text-white focus:border-[#FF2E88] focus:outline-none"
              />
            )}

            {activeBoard === 'request' && (
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                aria-label={t.boardPlatformSelectLabel}
                className={`${
                  currentUser ? 'sm:col-span-3' : 'sm:col-span-3'
                } rounded-xl border border-white/12 bg-[#0B0620] px-3 py-2.5 text-xs text-white focus:border-[#FF2E88] focus:outline-none`}
              >
                {REQUEST_PLATFORMS.map((plat) => (
                  <option key={plat} value={plat}>
                    {plat}
                  </option>
                ))}
              </select>
            )}

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                activeBoard === 'request'
                  ? t.boardRequestTitlePlaceholder
                  : activeBoard === 'notice'
                    ? t.boardNoticeTitlePlaceholder
                    : t.boardFreeTitlePlaceholder
              }
              maxLength={120}
              className={`${
                currentUser
                  ? activeBoard === 'request'
                    ? 'sm:col-span-9'
                    : 'sm:col-span-12'
                  : activeBoard === 'request'
                    ? 'sm:col-span-6'
                    : 'sm:col-span-9'
              } rounded-xl border border-white/12 bg-[#0B0620] px-3.5 py-2.5 text-xs text-white focus:border-[#FF2E88] focus:outline-none`}
            />
          </div>

          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              activeBoard === 'request'
                ? t.boardRequestBodyPlaceholder
                : activeBoard === 'notice'
                  ? t.boardNoticeBodyPlaceholder
                  : t.boardFreeBodyPlaceholder
            }
            maxLength={2000}
            className="w-full rounded-xl border border-white/12 bg-[#0B0620] px-3.5 py-2.5 text-xs text-white focus:border-[#FF2E88] focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF2E88] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E0176F] disabled:opacity-50 cursor-pointer"
            >
              <span>{isSubmitting ? t.boardSubmittingBtn : t.boardSubmitBtn}</span>
            </button>
          </div>
        </form>
        )}

        {/* 오류 알림 (서버 저장·수정·삭제 실패) */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
          >
            {errorMsg}
          </div>
        )}

        {/* 게시글 목록 */}
        {isLoading && posts.length === 0 ? (
          <p className="text-xs text-neutral-400 py-6">{t.boardLoading}</p>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#170E3B] p-8 text-center text-xs text-neutral-400">
            {t.boardEmpty}
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => {
              const canDelete =
                isAdmin ||
                (currentUser && post.authorId && currentUser.id === post.authorId);

              return (
                <article
                  key={post.id}
                  className={`rounded-2xl border p-4 sm:p-5 ${
                    activeBoard === 'notice'
                      ? 'border-amber-400/35 bg-[#1B1330]'
                      : 'border-white/10 bg-[#170E3B]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeBoard === 'notice' && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                          <Megaphone className="h-3 w-3" aria-hidden="true" />
                          {t.boardNoticeTab}
                        </span>
                      )}
                      {post.platform && (
                        <span className="rounded-md border border-white/12 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-neutral-200">
                          {post.platform}
                        </span>
                      )}
                      {activeBoard === 'request' && renderStatusBadge(post.requestStatus)}
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {post.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {isAdmin && activeBoard === 'request' && (
                        <select
                          aria-label="요청 처리 상태 변경"
                          value={post.requestStatus || 'pending'}
                          onChange={(e) =>
                            handleStatusChange(post.id, e.target.value as RequestStatus)
                          }
                          className="rounded-lg border border-white/15 bg-[#0B0620] px-2 py-1 text-[11px] text-neutral-200 focus:outline-none"
                        >
                          <option value="pending">{t.statusPending}</option>
                          <option value="in_progress">{t.statusInProgress}</option>
                          <option value="completed">{t.statusCompleted}</option>
                        </select>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          aria-label="게시글 삭제"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>{t.boardDeleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-300 whitespace-pre-line mb-3">
                    {post.content}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-neutral-400 border-t border-white/8 pt-2.5">
                    <span>{t.boardAuthorPrefix} {post.authorNickname}</span>
                    <span>{new Date(post.createdAt).toLocaleString(locale === 'en' ? 'en-US' : locale === 'ja' ? 'ja-JP' : locale === 'zh' ? 'zh-CN' : 'ko-KR')}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
