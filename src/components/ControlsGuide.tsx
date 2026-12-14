import { useLanguage } from '../contexts/LanguageContext';

export function ControlsGuide() {
  const { t } = useLanguage();

  return (
    <section id="controls" className="py-12 px-6 border-t border-white/8 bg-[#12151B]">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-white">
            {t.controlsHeading}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            {t.controlsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.controlsColumns.map((col) => (
            <div
              key={col.title}
              className="rounded-xl border border-white/8 bg-[#171A22] p-6"
            >
              <h3 className="font-display text-base font-semibold text-white mb-4">
                {col.title}
              </h3>
              <dl className="space-y-4">
                {col.items.map((item) => (
                  <div key={item.key}>
                    <dt className="font-mono-tabular text-xs font-semibold text-[#F3F4F6]">
                      {item.key}
                    </dt>
                    <dd className="mt-1 text-sm text-neutral-400 leading-relaxed">
                      {item.desc}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
