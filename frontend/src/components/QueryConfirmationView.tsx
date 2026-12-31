import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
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
  const { leadId, replyToken, confirmation } = result;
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
            <div className="sm:col-span-2 space-y-2">
              {actionError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  {actionError}
                </p>
              )}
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

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#0b4f9c] px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#024581] focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>{t.submitAnother}</span>
        </button>
      </div>
    </div>
  );
};
