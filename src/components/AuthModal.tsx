import { useEffect, useState } from 'react';
import { KeyRound, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import type { UserAccount } from '../types/game';
import { useLanguage } from '../contexts/LanguageContext';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  currentUser: UserAccount | null;
  onClose: () => void;
  onAuthSuccess: (user: UserAccount, isAdminLogin?: boolean) => void;
  onOpenForgotPassword?: () => void;
}

const USERS_LOCAL_KEY = 'gembrother_users_v1';

function readLocalUsers(): Array<UserAccount & { password?: string }> {
  try {
    const raw = localStorage.getItem(USERS_LOCAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(list: Array<UserAccount & { password?: string }>) {
  try {
    localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota error
  }
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  currentUser,
  onClose,
  onAuthSuccess,
  onOpenForgotPassword,
}: AuthModalProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
    setInfoMsg(null);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const resetFormState = () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setPassword('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanUser = username.trim();
    const cleanNick = nickname.trim() || cleanUser;
    const cleanEmail = email.trim();

    if (cleanUser.length < 3 || cleanUser.length > 24) {
      setErrorMsg(t.authErrUsernameLen);
      return;
    }
    if (cleanUser.toLowerCase() === 'admin') {
      setErrorMsg(t.authErrAdminReserved);
      return;
    }
    if (password.length < 4) {
      setErrorMsg(t.authErrPasswordLen);
      return;
    }
    if (cleanNick.length < 2 || cleanNick.length > 20) {
      setErrorMsg(t.authErrNicknameLen);
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(t.authErrEmailInvalid);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          password,
          nickname: cleanNick,
          email: cleanEmail,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.user) {
        const localUsers = readLocalUsers().filter((u) => u.username !== cleanUser);
        writeLocalUsers([{ ...data.user, password }, ...localUsers]);
        onAuthSuccess(data.user, data.user.role === 'admin');
        setInfoMsg(t.authInfoRegisterSuccess);
        onClose();
        return;
      }
      if (!res.ok && data.error) {
        setErrorMsg(data.error);
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Fallback to client storage when offline
    }

    const existing = readLocalUsers();
    if (existing.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())) {
      setErrorMsg(t.authErrDuplicateUser);
      setIsSubmitting(false);
      return;
    }

    const created: UserAccount & { password: string } = {
      id: `usr-${Date.now()}`,
      username: cleanUser,
      nickname: cleanNick,
      email: cleanEmail,
      role: 'user',
      status: 'active',
      password,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    writeLocalUsers([created, ...existing]);
    const { password: _pw, ...safeUser } = created;
    onAuthSuccess(safeUser, false);
    onClose();
    setIsSubmitting(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMsg(t.authErrLoginRequired);
      return;
    }

    setIsSubmitting(true);

    if (cleanUser.toLowerCase() === 'admin') {
      try {
        const adminRes = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: cleanUser, password }),
        });
        if (adminRes.ok) {
          const adminUser: UserAccount = {
            id: 'admin-root',
            username: 'admin',
            nickname: t.defaultAdminName,
            role: 'admin',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
          };
          onAuthSuccess(adminUser, true);
          onClose();
          setIsSubmitting(false);
          return;
        }
      } catch {
        // Fallback when running on static Workers without Express /api/admin/login
      }

      if (password === 'Hoonsung32!') {
        const adminUser: UserAccount = {
          id: 'admin-root',
          username: 'admin',
          nickname: t.defaultAdminName,
          role: 'admin',
          status: 'active',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
        onAuthSuccess(adminUser, true);
        onClose();
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.user) {
        onAuthSuccess(data.user, data.user.role === 'admin');
        onClose();
        setIsSubmitting(false);
        return;
      }
      if (!res.ok && data.error) {
        setErrorMsg(data.error);
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Fallback to local users if server unavailable
    }

    const localUsers = readLocalUsers();
    const matched = localUsers.find(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase() && u.password === password
    );
    if (matched) {
      if (matched.status === 'suspended') {
        setErrorMsg(t.authErrSuspended);
        setIsSubmitting(false);
        return;
      }
      const { password: _pw, ...safeUser } = matched;
      onAuthSuccess(safeUser, safeUser.role === 'admin');
      onClose();
      setIsSubmitting(false);
      return;
    }

    setErrorMsg(t.authErrInvalidCredentials);
    setIsSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? t.authLoginDialogLabel : t.authRegisterDialogLabel}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#131720] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            {mode === 'login' ? (
              <LogIn className="h-5 w-5 text-[#E63946]" aria-hidden="true" />
            ) : (
              <UserPlus className="h-5 w-5 text-[#E63946]" aria-hidden="true" />
            )}
            <h2 className="text-base font-bold">
              {mode === 'login' ? t.authLoginTitle : t.authRegisterTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.authCloseLabel}
            className="rounded-lg border border-white/10 p-1.5 text-neutral-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0D1017] p-1 border border-white/10 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              resetFormState();
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#E63946] text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {t.authLoginTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              resetFormState();
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#E63946] text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {t.authRegisterTab}
          </button>
        </div>

        {currentUser && (
          <div className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center justify-between">
            <span>
              {t.authCurrentLoginPrefix} <strong>{currentUser.nickname}</strong> (@{currentUser.username})
            </span>
            {currentUser.role === 'admin' && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                ADMIN
              </span>
            )}
          </div>
        )}

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              {t.authUsernameLabel}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.authUsernamePlaceholder}
              autoComplete="username"
              className="w-full rounded-xl border border-white/15 bg-[#0D1017] px-3.5 py-2.5 text-sm text-white focus:border-[#E63946] focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  {t.authNicknameLabel}
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t.authNicknamePlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#0D1017] px-3.5 py-2.5 text-sm text-white focus:border-[#E63946] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  {t.authEmailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.authEmailPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#0D1017] px-3.5 py-2.5 text-sm text-white focus:border-[#E63946] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-neutral-300">
                {t.authPasswordLabel}
              </label>
              {mode === 'login' && onOpenForgotPassword && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenForgotPassword();
                  }}
                  className="text-[11px] font-medium text-amber-300 hover:text-amber-200 underline cursor-pointer"
                >
                  {t.authForgotPasswordBtn}
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.authPasswordPlaceholder}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded-xl border border-white/15 bg-[#0D1017] px-3.5 py-2.5 text-sm text-white focus:border-[#E63946] focus:outline-none"
              />
              <KeyRound
                className="h-4 w-4 text-neutral-500 absolute right-3.5 top-3"
                aria-hidden="true"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {errorMsg}
            </p>
          )}
          {infoMsg && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#E63946] py-2.5 text-sm font-bold text-white hover:bg-[#D62839] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSubmitting
              ? t.authSubmittingBtn
              : mode === 'login'
                ? t.authLoginSubmitBtn
                : t.authRegisterSubmitBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
