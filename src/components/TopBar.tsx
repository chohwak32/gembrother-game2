import { Gamepad2, Globe, LogIn, LogOut, ShieldCheck, UserPlus, Users } from 'lucide-react';
import type { UserAccount } from '../types/game';
import { LOCALE_OPTIONS, useLanguage } from '../contexts/LanguageContext';
import { VIRAL } from '../utils/viralText';
import { sectionLinkProps } from '../utils/siteRoutes';

interface TopBarProps {
  isAdmin?: boolean;
  currentUser?: UserAccount | null;
  onOpenAuthModal?: (mode?: 'login' | 'register') => void;
  onOpenChangePassword?: () => void;
  onLogout?: () => void;
}

export function TopBar({
  isAdmin = false,
  currentUser = null,
  onOpenAuthModal,
  onOpenChangePassword,
  onLogout,
}: TopBarProps) {
  const { locale, setLocale, t } = useLanguage();
  const viral = VIRAL[locale] ?? VIRAL.ko;

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-[#FF2E88] bg-[#0B0620]/95 backdrop-blur-sm shadow-[0_4px_0_#27E8FF33,0_10px_30px_rgba(255,46,136,0.25)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 sm:px-6 py-3">
        {/* Retro Arcade Cartridge / Pixel Logo */}
        <a
          {...sectionLinkProps('player')}
          className="group inline-flex items-center gap-2.5 rounded-xl border-2 border-[#FF9F1C]/50 bg-gradient-to-b from-[#241758] to-[#120A30] px-3 py-1.5 shadow-[0_3px_0_#6B0F3A] hover:border-[#FFE66D] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2E88]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#FFE66D]/40 bg-[#FF2E88] text-[#FFE66D] shadow-inner group-hover:scale-105 transition-transform">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-pixel gb-glitch-hover text-[13px] sm:text-[15px] tracking-wider retro-logo-badge">
              GEMBROTHER
            </span>
            <span className="mt-1 font-mono-tabular text-[9px] font-semibold tracking-[0.22em] text-amber-300/80 uppercase">
              8-BIT · 16-BIT ARCADE
            </span>
          </span>
        </a>

        <nav
          aria-label="주요 탐색"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-neutral-400"
        >
          <a
            {...sectionLinkProps('player')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.navPlayer}
          </a>
          {isAdmin && (
            <a
              {...sectionLinkProps('upload')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 text-neutral-200"
            >
              {t.navUpload}
            </a>
          )}
          <a
            {...sectionLinkProps('catalog')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.navCatalog}
          </a>
          <a
            {...sectionLinkProps('retro-test')}
            className="font-semibold text-[#FFD23F] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {viral.navQuiz}
          </a>
          <a
            {...sectionLinkProps('boards')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.navBoards}
          </a>
          {isAdmin && (
            <a
              {...sectionLinkProps('users-admin')}
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.navUsersAdmin}</span>
            </a>
          )}
          <a
            {...sectionLinkProps('controls')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.navControls}
          </a>
        </nav>

        {/* Top-Right Language Switcher + Auth Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.langSelectorLabel}
            className="inline-flex items-center rounded-lg border border-white/15 bg-[#1A1040] p-0.5"
          >
            <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-amber-300/90 hidden sm:inline" aria-hidden="true" />
            {LOCALE_OPTIONS.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  title={item.label}
                  aria-pressed={active}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FF2E88] text-white shadow-xs'
                      : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {currentUser || isAdmin ? (
            <>
              <span className="hidden xl:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 whitespace-nowrap">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {currentUser
                    ? `${currentUser.nickname}${isAdmin ? ' · ADMIN' : ''}`
                    : 'admin'}
                </span>
              </span>
              {onOpenChangePassword && (
                <button
                  type="button"
                  onClick={onOpenChangePassword}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1.5 text-xs font-medium text-emerald-200 transition cursor-pointer"
                >
                  <span>비밀번호 변경</span>
                </button>
              )}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1040] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-[#FF2E88]/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
                  <span>{t.logout}</span>
                </button>
              )}
            </>
          ) : (
            onOpenAuthModal && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('login')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1040] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-white/30 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.login}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('register')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF2E88] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#E0176F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.register}</span>
                </button>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
