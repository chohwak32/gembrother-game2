import { useState } from 'react';
import { ShieldCheck, FileText, Gamepad2, Mail, HelpCircle, Cpu } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type PolicyTab = 'about' | 'privacy' | 'terms' | 'faq';

export function AdSenseInfoSection() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<PolicyTab>('about');

  return (
    <section id="guide-policy" className="py-12 px-6 border-t border-white/8 bg-[#0F1115]">
      <div className="mx-auto max-w-6xl space-y-10">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#171A22] px-3 py-1 text-xs text-neutral-300 mb-3">
            <Gamepad2 className="h-3.5 w-3.5 text-[#E63946]" aria-hidden="true" />
            <span>{t.guideBadge}</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            {t.guideHeading}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-400 leading-relaxed max-w-3xl">
            {t.guideIntro}
          </p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.platformGuides.map((g) => (
              <article
                key={g.consoleName}
                className="rounded-xl border border-white/8 bg-[#171A22] p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="h-4 w-4 text-[#E63946] shrink-0" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-white">{g.consoleName}</h3>
                </div>
                <p className="text-sm text-neutral-400 leading-relaxed">{g.summary}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12151B] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">{t.policySectionHeading}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('about')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeTab === 'about'
                    ? 'bg-[#E63946] text-white'
                    : 'bg-[#171A22] text-neutral-300 hover:text-white'
                }`}
              >
                {t.tabAbout}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-[#E63946] text-white'
                    : 'bg-[#171A22] text-neutral-300 hover:text-white'
                }`}
              >
                {t.tabPrivacy}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-[#E63946] text-white'
                    : 'bg-[#171A22] text-neutral-300 hover:text-white'
                }`}
              >
                {t.tabTerms}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('faq')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  activeTab === 'faq'
                    ? 'bg-[#E63946] text-white'
                    : 'bg-[#171A22] text-neutral-300 hover:text-white'
                }`}
              >
                {t.tabFaq}
              </button>
            </div>
          </div>

          {activeTab === 'about' && (
            <div className="space-y-2.5 text-sm text-neutral-300 leading-relaxed">
              <p className="flex items-center gap-2 font-medium text-white">
                <FileText className="h-4 w-4 text-[#E63946]" aria-hidden="true" />
                <span>{t.aboutTitle}</span>
              </p>
              <p>{t.aboutBody}</p>
              <p className="flex items-center gap-2 text-xs text-neutral-400 pt-1">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.aboutDomainNote}</span>
              </p>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-2.5 text-sm text-neutral-300 leading-relaxed">
              <p>{t.privacyItem1}</p>
              <p>{t.privacyItem2}</p>
              <p>{t.privacyItem3}</p>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-2.5 text-sm text-neutral-300 leading-relaxed">
              <p>{t.termsItem1}</p>
              <p>{t.termsItem2}</p>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-3 text-sm text-neutral-300 leading-relaxed">
              {t.faqItems.map((item) => (
                <div key={item.q} className="rounded-xl border border-white/8 bg-[#0F1115] p-4">
                  <p className="flex items-center gap-2 font-semibold text-white mb-1">
                    <HelpCircle className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>{item.q}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-400">{item.a}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
