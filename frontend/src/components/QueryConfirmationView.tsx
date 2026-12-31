import React, { useState } from 'react';
import {
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { QUERY_TRANSLATIONS, type QueryLanguage } from '../lib/queryTranslations';
import type { QueryLeadResponse } from '../types/jalguru';

interface QueryConfirmationViewProps {
  result: QueryLeadResponse;
  language: QueryLanguage;
  onStartNew: () => void;
}

export const QueryConfirmationView: React.FC<QueryConfirmationViewProps> = ({
  result,
  language,
  onStartNew,
}) => {
  const { leadId, replyToken, confirmation, troubleshootingReply } = result;
  const t = QUERY_TRANSLATIONS[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  // Optional post-submit extras
  const [name, setName] = useState('');
  const [plantSize, setPlantSize] = useState('');
  const [location, setLocation] = useState('');
  const [industry, setIndustry] = useState('');
  const [extrasSaved, setExtrasSaved] = useState(false);
  const [extrasSaving, setExtrasSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleSaveExtras(e: React.FormEvent) {
    e.preventDefault();
    setExtrasSaving(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/query-leads/${leadId}/extras`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${replyToken}`,
        },
        body: JSON.stringify({ name, plantSize, location, industry }),
      });
      if (!res.ok) throw new Error('Could not save optional details.');
      setExtrasSaved(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save details.');
    } finally {
      setExtrasSaving(false);
    }
  }

  return (
    <div dir={dir} lang={language} className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      {/* Warm Confirmation */}
      <section className="rounded-3xl border border-emerald-200 bg-emerald-50/80 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t.confirmTitle}
            </h1>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {t.confirmMessage}
            </p>
          </div>
        </div>

        {confirmation.teasers.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-emerald-200/80 pt-4 dark:border-emerald-900/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
              {t.teasersHeading}
            </p>
            <ul className="space-y-1.5">
              {[
                {
                  label:
                    'Top 5 Benefits of Using Bioculture in Wastewater Treatment Plants',
                  href: 'https://www.superweld.in/blog/top-5-benefits-of-using-bioculture-in-wastewater-treatment-plants/',
                },
                {
                  label:
                    'Common Aeration Mistakes in STP and ETP (How to Fix Them)',
                  href: 'https://www.superweld.in/blog/common-aeration-mistakes-in-stp-and-etp/',
                },
                {
                  label: 'Advanced Industrial Wastewater Treatment Solutions',
                  href: 'https://www.superweld.in/blog/industrial-wastewater-treatment/',
                },
                {
                  label:
                    'Eliminate ETP/STP Yellowness with Bio-Cultures & Oxygenation',
                  href: 'https://www.superweld.in/blog/say-goodbye-to-yellowness-with-advanced-bio-cultures-oxygenation-in-stp-etp-treatment/',
                },
                {
                  label:
                    'Urea & DAP Alternative for Biological Wastewater Treatment',
                  href: 'https://www.superweld.in/blog/smarter-urea-and-dap-alternative-for-biological-wastewater-treatment/',
                },
                {
                  label: 'Common Feed Flow Management Mistakes in STP',
                  href: 'https://www.superweld.in/blog/common-feed-flow-management-mistakes-in-stp/',
                },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-300"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Optional Post-Submit Extras (never blocks submission) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {t.extrasHeading}
        </h2>
        {extrasSaved ? (
          <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {t.extrasSaved}
          </p>
        ) : (
          <form onSubmit={handleSaveExtras} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={plantSize}
              onChange={(e) => setPlantSize(e.target.value)}
              placeholder={t.sizePlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t.locationPlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder={t.industryPlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={extrasSaving}
                className="min-h-12 w-full rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                {extrasSaving ? t.savingBtn : t.saveExtrasBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Human-Written Troubleshooting Reply & Case Studies */}
      <section
        id="troubleshooting-reply"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        <div>
          <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
            {troubleshootingReply.matched ? t.matchedGuide : t.featuredCases}
          </span>
          <h2 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            {troubleshootingReply.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {troubleshootingReply.explanation}
          </p>
        </div>

        {troubleshootingReply.videoUrl && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <video
              src={troubleshootingReply.videoUrl}
              controls
              playsInline
              className="w-full max-h-72 bg-black"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {troubleshootingReply.caseStudies.map((cs) => (
            <article
              key={cs.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-3"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                {cs.plantType}
              </p>
              <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                <p><strong>{t.problemLabel}</strong> {cs.problem}</p>
                <p><strong>{t.foundLabel}</strong> {cs.whatWeFound}</p>
                <p><strong>{t.resultLabel}</strong> {cs.result}</p>
              </div>
              {(cs.beforePhotoUrl || cs.afterPhotoUrl) && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {cs.beforePhotoUrl && (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-slate-500">{t.beforeLabel}</p>
                      <img
                        src={cs.beforePhotoUrl}
                        alt={t.beforeLabel}
                        className="h-28 w-full rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                      />
                    </div>
                  )}
                  {cs.afterPhotoUrl && (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{t.afterLabel}</p>
                      <img
                        src={cs.afterPhotoUrl}
                        alt={t.afterLabel}
                        className="h-28 w-full rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                      />
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>

        {actionError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {actionError}
          </p>
        )}
      </section>

      <div className="text-center">
        <button
          type="button"
          onClick={onStartNew}
          className="text-sm font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
        >
          {t.submitAnother}
        </button>
      </div>
    </div>
  );
};
