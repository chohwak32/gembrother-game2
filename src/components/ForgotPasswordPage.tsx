import { useState } from 'react';
import { ArrowLeft, KeyRound, MailCheck, Send } from 'lucide-react';
import { generateRandomPassword } from '../utils/password';
import { useLanguage } from '../contexts/LanguageContext';

interface ForgotPasswordPageProps {
  onBackToLogin: () => void;
  onBackToHome: () => void;
}

const USERS_LOCAL_KEY = 'gembrother_users_v1';

export function ForgotPasswordPage({
  onBackToLogin,
  onBackToHome,
}: ForgotPasswordPageProps) {
  const { t } = useLanguage();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanUser = username.trim();
    const cleanEmail = email.trim();

    if (!cleanUser || !cleanEmail) {
      setErrorMsg(t.fpErrRequired);
      return;
    }

    const tempPassword = generateRandomPassword(9);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          email: cleanEmail,
          tempPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setSuccessMsg(
          data.message || t.fpSuccessDefault.replace('{email}', cleanEmail)
        );
        setIsSubmitting(false);
        return;
      }

      if (!res.ok) {
        const detail = data.error || `메일 서버 응답 오류 (HTTP ${res.status})`;
        const hint =
          data.mailConfigured === false
            ? ' — 관리자 페이지(Resend 메일 설정) 또는 Cloudflare Worker Secret에 RESEND_API_KEY를 먼저 설정해 주세요.'
            : '';
        setErrorMsg(`${detail}${hint}`);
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
          (u: { username?: string; email?: string }) =>
            String(u.username || '').toLowerCase() === cleanUser.toLowerCase() &&
            String(u.email || '').toLowerCase() === cleanEmail.toLowerCase()
        );
        if (idx >= 0) {
          list[idx] = { ...list[idx], password: tempPassword };
          localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(list));
          setSuccessMsg(t.fpSuccessDefault.replace('{email}', cleanEmail));
          setIsSubmitting(false);
          return;
        }
      }
    } catch {
      // Ignore storage error
    }

    setErrorMsg(t.fpErrNotFound);
    setIsSubmitting(false);
  };

  return (
    <section
      id="forgot-password"
      className="min-h-[70vh] py-14 px-4 sm:px-6 flex items-center justify-center"
      aria-label={t.fpHeading}
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#170E3B] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-6">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.fpBackToLogin}</span>
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer"
          >
            {t.fpBackToHome}
          </button>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF2E88]/15 border border-[#FF2E88]/35 text-[#FF9CC8] shrink-0">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-white">{t.fpHeading}</h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              {t.fpSubtitle}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="fp-username"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              {t.fpUsernameLabel}
            </label>
            <input
              id="fp-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.fpUsernamePlaceholder}
              autoComplete="username"
              className="w-full rounded-xl border border-white/15 bg-[#0B0620] px-3.5 py-2.5 text-sm text-white focus:border-[#FF2E88] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="fp-email"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              {t.fpEmailLabel}
            </label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.fpEmailPlaceholder}
              autoComplete="email"
              className="w-full rounded-xl border border-white/15 bg-[#0B0620] px-3.5 py-2.5 text-sm text-white focus:border-[#FF2E88] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200 flex items-start gap-2">
              <MailCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF2E88] px-5 py-3 text-sm font-bold text-white hover:bg-[#E0176F] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSubmitting ? t.fpSubmittingBtn : t.fpSubmitBtn}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
