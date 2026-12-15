import { useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import type { UserAccount } from '../types/game';
import { useLanguage } from '../contexts/LanguageContext';

interface ChangePasswordPageProps {
  currentUser: UserAccount | null;
  onBackToHome: () => void;
  onOpenLogin: () => void;
  onPasswordChanged?: () => void;
}

const USERS_LOCAL_KEY = 'gembrother_users_v1';

async function sha256Hex(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function ChangePasswordPage({
  currentUser,
  onBackToHome,
  onOpenLogin,
  onPasswordChanged,
}: ChangePasswordPageProps) {
  const { t } = useLanguage();
  const [username, setUsername] = useState(currentUser?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanUser = (currentUser?.username || username).trim().toLowerCase();
    if (!cleanUser || !currentPassword || !newPassword) {
      setErrorMsg('아이디, 현재(임시) 비밀번호, 새 비밀번호를 모두 입력해 주세요.');
      return;
    }
    if (newPassword.length < 4) {
      setErrorMsg('새 비밀번호는 4자 이상으로 입력해 주세요.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setIsSubmitting(true);
    let serverHandled = false;

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        serverHandled = true;
      } else if (res.status !== 404 && data.error) {
        setErrorMsg(data.error);
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Fallback to localStorage when offline
    }

    try {
      const raw = localStorage.getItem(USERS_LOCAL_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        const idx = list.findIndex(
          (u: { username?: string }) =>
            String(u.username || '').trim().toLowerCase() === cleanUser
        );
        if (idx >= 0) {
          const existing = list[idx];
          const curHash = await sha256Hex(currentPassword);
          if (!serverHandled && existing.password && existing.password !== currentPassword && existing.password !== curHash) {
            setErrorMsg('현재(임시) 비밀번호가 일치하지 않습니다.');
            setIsSubmitting(false);
            return;
          }
          list[idx] = { ...existing, password: newPassword };
          localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(list));
        }
      }
    } catch {
      // Ignore storage error
    }

    setSuccessMsg('비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해 주세요.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsSubmitting(false);
    onPasswordChanged?.();
  };

  return (
    <section
      id="change-password"
      className="min-h-[70vh] py-14 px-4 sm:px-6 flex items-center justify-center"
      aria-label="비밀번호 변경"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#131722] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-6">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.fpBackToHome}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer"
          >
            {t.fpBackToLogin}
          </button>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 shrink-0">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-white">비밀번호 변경</h1>
            <p className="text-xs text-neutral-400">
              초기화(임시) 비밀번호로 로그인한 뒤 원하는 새 비밀번호로 변경하세요.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              아이디
            </label>
            <input
              type="text"
              value={currentUser?.username || username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={Boolean(currentUser?.username)}
              placeholder="계정 아이디"
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 disabled:opacity-70 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              현재(임시) 비밀번호
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="메일 또는 화면에서 받은 임시 비밀번호"
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              새 비밀번호
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="4자 이상 새 비밀번호"
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              새 비밀번호 확인
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="새 비밀번호를 한 번 더 입력"
              className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? '변경 중...' : '비밀번호 변경하기'}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
