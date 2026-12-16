import { ArrowLeft, Cpu, Mail, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  CONTACT_EMAIL,
  DOC_LAST_UPDATED,
  getLegalDoc,
  legalDocFallbackNotice,
} from '../data/legalPages';
import {
  STATIC_DOC_ORDER,
  isStaticDocPage,
  navigateToPath,
  pageLinkProps,
  type SitePage,
  type StaticDocPage,
} from '../utils/siteRoutes';

interface LegalPageViewProps {
  page: SitePage;
}

/**
 * Renders one of the public information pages (`/about`, `/privacy`, `/terms`, `/contact`, `/guide`)
 * as a standalone, directly linkable document.
 */
export function LegalPageView({ page }: LegalPageViewProps) {
  const { t, locale } = useLanguage();
  const docPage: StaticDocPage = isStaticDocPage(page) ? page : 'about';
  const doc = getLegalDoc(locale, docPage);
  const fallbackNotice = legalDocFallbackNotice(locale);
  const otherPages = STATIC_DOC_ORDER.filter((item) => item !== docPage);

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-6 sm:py-14">
      <nav aria-label="breadcrumb" className="mb-5 text-xs text-neutral-400">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigateToPath('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.backToHome}</span>
        </a>
        <span className="mx-2 text-neutral-600" aria-hidden="true">
          /
        </span>
        <span className="text-neutral-300">{doc.title}</span>
      </nav>

      <header className="rounded-2xl border border-white/10 bg-[#140B33] p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{doc.title}</h1>
        <p className="mt-2 text-sm text-neutral-300 leading-relaxed">{doc.subtitle}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0E0826] px-3 py-1 text-[11px] text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>
            {t.lastUpdatedLabel}: {DOC_LAST_UPDATED}
          </span>
        </p>
        {fallbackNotice && (
          <p className="mt-3 text-[11px] text-amber-300/80">{fallbackNotice}</p>
        )}
      </header>

      <div className="mt-8 space-y-7">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-base font-semibold text-[#FFD23F] sm:text-lg">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-2 text-sm leading-relaxed text-neutral-300 break-words"
              >
                {paragraph}
              </p>
            ))}
            {section.list && (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-300">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {docPage === 'guide' && (
          <section>
            <h2 className="text-base font-semibold text-[#FFD23F] sm:text-lg">
              {t.guideHeading}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.platformGuides.map((guide) => (
                <div
                  key={guide.consoleName}
                  className="rounded-xl border border-white/8 bg-[#1A1040] p-4"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <Cpu className="h-4 w-4 shrink-0 text-[#FF2E88]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">{guide.consoleName}</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-400">{guide.summary}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="mt-10 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-white">
          <Mail className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          <span>{t.contactEmailLabel}</span>
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-1 inline-block text-sm font-medium text-emerald-300 underline decoration-emerald-400/40 underline-offset-2 hover:text-emerald-200"
        >
          {CONTACT_EMAIL}
        </a>
        <p className="mt-2 text-xs text-neutral-400">{t.footerSummary}</p>
      </aside>

      <nav aria-label={t.otherPagesLabel} className="mt-8 border-t border-white/10 pt-5">
        <p className="text-xs text-neutral-500">{t.otherPagesLabel}</p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-300">
          {otherPages.map((item) => (
            <a
              key={item}
              {...pageLinkProps(item)}
              className="hover:text-white transition-colors underline decoration-white/15 underline-offset-2"
            >
              {getLegalDoc(locale, item).title}
            </a>
          ))}
        </div>
      </nav>
    </article>
  );
}
