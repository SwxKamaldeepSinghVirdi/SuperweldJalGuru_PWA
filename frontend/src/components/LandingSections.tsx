import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Droplets,
  ExternalLink,
  Factory,
  FlaskConical,
  Gauge,
  Layers,
  ShieldCheck,
  Sprout,
  Waves,
  Wind
} from 'lucide-react';
import {
  calculateProductDose,
  filterProblemsByCategory,
  getProblemCategoryGroup,
  getRecommendedProductsForProblem,
  type ProblemCategoryFilter
} from '../lib/diagnostics';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import superweldWordmark from '../assets/images/superweld-wordmark.png';
import type { Language, PlantType, ProblemItem, ProductItem } from '../types/jalguru';

interface CommonProblemsShowcaseProps {
  problems: ProblemItem[];
  products?: ProductItem[];
  language: Language;
  onSelectProblem: (problemId: string, plantType?: PlantType) => void;
}

const ROLE_NEEDS: Array<{
  icon: typeof Gauge;
  role: { en: string; hi: string };
  typicalIssues: { en: string; hi: string };
  defaultPlant: PlantType;
}> = [
  {
    icon: Gauge,
    role: { en: 'STP Plant Operator', hi: 'STP प्लांट ऑपरेटर' },
    typicalIssues: {
      en: 'Rotten-egg H2S smell, white or brown foam, black aeration water, poor settling',
      hi: 'सड़े अंडे जैसी बदबू, सफेद या भूरा झाग, काला टैंक पानी, स्लज न बैठना'
    },
    defaultPlant: 'domestic_stp'
  },
  {
    icon: Building2,
    role: { en: 'Facility & Utility Manager', hi: 'फैसिलिटी / मेंटेनेंस मैनेजर' },
    typicalIssues: {
      en: 'Failing PCB discharge norms, high outlet Ammonia-N, BOD/COD spikes in hotels & hospitals',
      hi: 'PCB डिस्चार्ज मानक फेल होना, हाई अमोनिया-N, होटल व अस्पताल STP में BOD/COD बढ़ना'
    },
    defaultPlant: 'commercial_stp'
  },
  {
    icon: Factory,
    role: { en: 'Industrial ETP In-Charge', hi: 'इंडस्ट्रियल ETP प्रभारी' },
    typicalIssues: {
      en: 'Chemical shock loads, toxicity washout, nutrient imbalance, thick FOG oil & grease layers',
      hi: 'केमिकल शॉक लोड, टॉक्सिसिटी, न्यूट्रिएंट असंतुलन, और भारी ऑयल व ग्रीस परत'
    },
    defaultPlant: 'industrial_etp'
  }
];

const GROUP_LABELS: Record<
  Exclude<ProblemCategoryFilter, 'all'>,
  { en: string; hi: string }
> = {
  odor_foam: { en: 'Odor & Foam', hi: 'बदबू और झाग' },
  settling: { en: 'Sludge & Start-Up', hi: 'स्लज और स्टार्ट-अप' },
  compliance: { en: 'NH3 / BOD / Shock', hi: 'NH3 / BOD / शॉक' }
};

const CATEGORY_COLORS: Record<Exclude<ProblemCategoryFilter, 'all'>, string> = {
  odor_foam: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
  settling: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  compliance: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
};

function getFaultIcon(prob: ProblemItem) {
  const hay = `${prob.id} ${prob.slug}`.toLowerCase();
  if (/smell|black/.test(hay)) return Wind;
  if (/foam/.test(hay)) return Waves;
  if (/oil|grease/.test(hay)) return Droplets;
  if (/settl|float/.test(hay)) return Layers;
  if (/start/.test(hay)) return Sprout;
  if (/shock|toxic/.test(hay)) return AlertTriangle;
  return FlaskConical;
}

const TARGET_ENVELOPES: Record<
  Exclude<ProblemCategoryFilter, 'all'>,
  Array<{ label: { en: string; hi: string }; value: { en: string; hi: string }; accent?: boolean }>
> = {
  odor_foam: [
    { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '≥ 2.0 mg/L', hi: '≥ 2.0 mg/L' } },
    { label: { en: 'Operating pH', hi: 'टैंक pH' }, value: { en: '6.8 – 8.0', hi: '6.8 – 8.0' } },
    { label: { en: 'Recovery Window', hi: 'सुधार समय' }, value: { en: '48 – 72 hrs', hi: '48 – 72 घंटे' }, accent: true }
  ],
  settling: [
    { label: { en: 'Target SV30', hi: 'लक्ष्य SV30' }, value: { en: '150–300 mL/L', hi: '150–300 mL/L' } },
    { label: { en: 'Target MLSS', hi: 'लक्ष्य MLSS' }, value: { en: '2,500–3,500', hi: '2,500–3,500' } },
    { label: { en: 'Clarifier Weir', hi: 'क्लेरिफायर स्थिति' }, value: { en: 'Clear · Zero Scum', hi: 'साफ · बिना स्लज' }, accent: true }
  ],
  compliance: [
    { label: { en: 'Outlet NH3-N', hi: 'आउटलेट NH3-N' }, value: { en: '< 5.0 mg/L', hi: '< 5.0 mg/L' } },
    { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '≥ 2.5 mg/L', hi: '≥ 2.5 mg/L' } },
    { label: { en: 'Compliance Horizon', hi: 'मानक समय' }, value: { en: '5 – 7 days', hi: '5 – 7 दिन' }, accent: true }
  ]
};

export const CommonProblemsShowcase: React.FC<CommonProblemsShowcaseProps> = ({
  problems,
  products = [],
  language,
  onSelectProblem
}) => {
  const [groupFilter, setGroupFilter] = useState<ProblemCategoryFilter>('all');
  const [selectedProblemId, setSelectedProblemId] = useState<string>('');
  const detailRef = useRef<HTMLElement>(null);
  const [previewVolumeKL, setPreviewVolumeKL] = useState<number>(100);

  const visibleProblems = filterProblemsByCategory(problems, groupFilter);
  const activeProblem =
    visibleProblems.find((p) => p.id === selectedProblemId) || visibleProblems[0] || null;
  const activeIndex = activeProblem
    ? visibleProblems.findIndex((p) => p.id === activeProblem.id)
    : -1;
  const recommendedProducts = activeProblem
    ? getRecommendedProductsForProblem(activeProblem, products)
    : [];
  const activeCategoryGroup = activeProblem ? getProblemCategoryGroup(activeProblem) : 'odor_foam';
  const targetSpecs = TARGET_ENVELOPES[activeCategoryGroup];

  function stepProblem(delta: -1 | 1) {
    if (visibleProblems.length === 0) return;
    const current = activeIndex >= 0 ? activeIndex : 0;
    const nextIdx = (current + delta + visibleProblems.length) % visibleProblems.length;
    setSelectedProblemId(visibleProblems[nextIdx].id);
  }

  function selectSymptom(problemId: string) {
    setSelectedProblemId(problemId);
    if (window.matchMedia('(width < 64rem)').matches) {
      requestAnimationFrame(() => {
        detailRef.current?.focus({ preventScroll: true });
        detailRef.current?.scrollIntoView({ block: 'start' });
      });
    }
  }

  return (
    <section
      id="symptoms"
      aria-labelledby="symptoms-title"
      className="scroll-mt-[var(--navbar-height)] border-t border-sky-100 bg-sky-50/60 py-14 sm:py-16 dark:border-sky-900/60 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex max-w-xl items-start gap-4">
            <img src={jalguruAvatar} alt="" width={64} height={64} loading="lazy" className="size-14 shrink-0 rounded-full object-cover ring-4 ring-white sm:size-16 dark:ring-sky-900/60" />
            <div>
              <h2 id="symptoms-title" className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                {language === 'hi' ? 'आपके प्लांट में क्या दिख रहा है?' : 'What are you seeing at your plant?'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {language === 'hi'
                  ? 'कोई लक्षण चुनें। जलगुरु संभावित कारण और आज की ज़रूरी जाँच बताएगा।'
                  : 'Choose a symptom. JalGuru will show you what might be causing it and what to check today.'}
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-2xl bg-white p-1 dark:bg-slate-950"
            role="group"
            aria-label={language === 'hi' ? 'लक्षणों की श्रेणी चुनें' : 'Filter symptoms by category'}
          >
            {(
              [
                { id: 'all', en: 'All Conditions', hi: 'सभी समस्याएं' },
                { id: 'odor_foam', en: 'Odor & Foam', hi: 'बदबू और झाग' },
                { id: 'settling', en: 'Sludge & Start-Up', hi: 'स्लज और स्टार्ट-अप' },
                { id: 'compliance', en: 'NH3 / BOD / Shock', hi: 'NH3 / BOD / शॉक' }
              ] as const
            ).map((tab) => {
              const active = groupFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGroupFilter(tab.id)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? tab.id === 'all' ? 'bg-sky-800 text-white dark:bg-sky-200 dark:text-sky-950' : CATEGORY_COLORS[tab.id]
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab[language]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Column Interactive Biological Fault Atlas */}
        {activeProblem && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left 5 Columns: Condition Directory with Stepper */}
            <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm dark:border-sky-900/60 dark:bg-slate-950">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-sky-50/70 px-4 py-3 text-sm dark:bg-sky-950/40">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'जैविक लक्षण सूची' : 'Plant symptoms'}
                  </span>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {visibleProblems.length}{' '}
                    {language === 'hi'
                      ? 'समस्याएं'
                      : visibleProblems.length === 1
                      ? 'symptom'
                      : 'symptoms'}
                  </span>
                </div>

                {visibleProblems.length > 1 && (
                  <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepProblem(-1)}
                      aria-label={language === 'hi' ? 'पिछली समस्या' : 'Previous condition'}
                      className="rounded-md p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-1.5 font-mono-tabular text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {String(activeIndex + 1).padStart(2, '0')}/{String(visibleProblems.length).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepProblem(1)}
                      aria-label={language === 'hi' ? 'अगली समस्या' : 'Next condition'}
                      className="rounded-md p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {visibleProblems.map((prob) => {
                  const isSelected = prob.id === activeProblem.id;
                  const FaultIcon = getFaultIcon(prob);
                  const category = getProblemCategoryGroup(prob);
                  const categoryLabel = GROUP_LABELS[category][language];

                  return (
                    <button
                      key={prob.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectSymptom(prob.id)}
                      className={`w-full px-4 py-3 text-left transition-colors duration-150 cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? 'bg-sky-50 ring-1 ring-inset ring-sky-200 dark:bg-sky-950/45 dark:ring-sky-800'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${CATEGORY_COLORS[category]}`}>
                        <FaultIcon className="size-4" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            isSelected
                              ? 'text-slate-950 dark:text-white'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {prob.name[language]}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {categoryLabel}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>
                            {prob.mappedProducts.length}{' '}
                            {language === 'hi'
                              ? 'उत्पाद'
                              : prob.mappedProducts.length === 1
                              ? 'Product'
                              : 'Products'}
                          </span>
                        </p>
                      </div>

                      <ChevronRight className={`size-4 shrink-0 ${isSelected ? 'text-sky-700 dark:text-sky-300' : 'text-slate-500'}`} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 7 Columns: Active Biological Fault Dossier */}
            <article
              ref={detailRef}
              tabIndex={-1}
              aria-labelledby="selected-symptom-title"
              className="scroll-mt-[calc(var(--navbar-height)+0.75rem)] overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm lg:sticky lg:top-[calc(var(--navbar-height)+0.75rem)] lg:col-span-7 dark:border-sky-900/60 dark:bg-slate-950"
            >
              {/* Dossier Header */}
              <div className="p-6 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${CATEGORY_COLORS[activeCategoryGroup]}`}>
                      {GROUP_LABELS[activeCategoryGroup][language]}
                    </span>
                    <h3 id="selected-symptom-title" aria-live="polite" className="mt-2 text-2xl font-bold leading-snug text-slate-950 dark:text-white">
                      {activeProblem.name[language]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeProblem.description[language]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProblem(activeProblem.id)}
                    className="brand-button inline-flex items-center gap-2 self-start px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {language === 'hi' ? 'जलगुरु से निदान पूछें' : 'Diagnose with JalGuru'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Target Process Recovery Envelope */}
              <dl className="grid grid-cols-3 divide-x divide-sky-100 bg-sky-50/80 dark:divide-sky-900/60 dark:bg-sky-950/50">
                {targetSpecs.map((spec, sIdx) => (
                  <div key={sIdx} className="px-4 py-3 sm:px-6">
                    <dt className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {spec.label[language]}
                    </dt>
                    <dd
                      className={`mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold ${
                        spec.accent
                          ? 'text-sky-700 dark:text-sky-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {spec.value[language]}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-4 p-4 sm:p-6">
                <div className="flex items-start gap-3 rounded-2xl bg-sky-50 p-4 dark:bg-sky-950/50">
                  <img src={jalguruAvatar} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-sky-900 dark:text-sky-100">
                      {language === 'hi' ? 'जलगुरु बताते हैं कि ऐसा क्यों होता है' : 'JalGuru explains why it happens'}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeProblem.whyItHappens[language]}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/45">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-100">
                      <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                      {language === 'hi' ? 'प्रमुख संभावित कारण' : 'Likely causes'}
                    </h4>
                    <ol className="mt-3 space-y-2.5">
                      {activeProblem.likelyCauses[language].map((cause, cIdx) => (
                        <li key={cIdx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                          <span className="font-mono-tabular font-semibold text-amber-800 dark:text-amber-200 shrink-0">
                            {String(cIdx + 1).padStart(2, '0')}
                          </span>
                          <span>{cause}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/45">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-100">
                      <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                      {language === 'hi' ? 'आज साइट पर करने योग्य जाँच' : 'Checks to run today'}
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {activeProblem.checksToday[language].map((check, kIdx) => (
                        <li key={kIdx} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{check}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Priority Superweld Formulations with Live Tank Volume Preview */}
              <div className="border-t border-sky-100 bg-sky-50/60 dark:border-sky-900/60 dark:bg-sky-950/30">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <img src={superweldWordmark} alt="Superweld Eco-Solutions" width={231} height={63} loading="lazy" className="h-7 w-auto dark:rounded-md dark:bg-white dark:px-1" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {language === 'hi'
                          ? 'सुझाए गए सुपरवेल्ड जैविक उत्पाद'
                          : 'Recommended formulations'}
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {language === 'hi'
                          ? 'टैंक क्षमता के अनुसार अनुमानित दैनिक डोज देखें'
                          : 'Preview daily tank dosage by aeration capacity'}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 rounded-full bg-white p-1 dark:bg-slate-900 shrink-0"
                    role="group"
                    aria-label="Preview tank volume KL"
                  >
                    {[50, 100, 250, 500].map((vol) => {
                      const activeVol = previewVolumeKL === vol;
                      return (
                        <button
                          key={vol}
                          type="button"
                          onClick={() => setPreviewVolumeKL(vol)}
                          aria-pressed={activeVol}
                          className={`rounded-full px-2 py-1 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeVol
                              ? 'bg-sky-800 text-white dark:bg-sky-200 dark:text-sky-950'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {vol} KL
                        </button>
                      );
                    })}
                  </div>
                </div>

                {recommendedProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                    {recommendedProducts.map((rec) => (
                      <div key={rec.product.id} className="p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                              {rec.priority === 1
                                ? language === 'hi'
                                  ? 'प्राथमिक उपचार'
                                  : 'Primary formulation'
                                : language === 'hi'
                                ? 'सहायक उपचार'
                                : 'Support formulation'}
                            </span>
                            <span className="font-mono-tabular text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {rec.product.dosingRule.minPerKL}–{rec.product.dosingRule.maxPerKL}{' '}
                              {rec.product.dosingRule.unit}/KL
                            </span>
                          </div>
                          <p className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                            {rec.product.name}
                          </p>
                          <p className="mt-1 font-mono-tabular text-xs font-bold text-sky-700 dark:text-sky-400">
                            {calculateProductDose(rec.product, previewVolumeKL)}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {rec.rationale[language]}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="p-5 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
                    {activeProblem.mappedProducts.length}{' '}
                    {language === 'hi' ? 'स्वीकृत उत्पाद उपलब्ध' : 'approved Superweld formulations mapped.'}
                  </p>
                )}
              </div>
            </article>
          </div>
        )}

        {/* Who JalGuru Serves strip */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-sky-100 bg-white dark:border-sky-900/60 dark:bg-slate-950">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-6 py-3.5">
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {language === 'hi' ? 'साइट टीमों के लिए निर्मित' : 'Built for Site Operations & Technical Teams'}
            </p>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              STP · ETP · GREY WATER
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
            {ROLE_NEEDS.map((item) => {
              const RoleIcon = item.icon;
              return (
                <div key={item.defaultPlant} className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <RoleIcon className="h-4 w-4 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {item.role[language]}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.typicalIssues[language]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProblem('', item.defaultPlant)}
                    className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <span>{language === 'hi' ? 'प्लांट डॉक्टर खोलें' : 'Launch for this plant type'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

interface LandingConversionSectionProps {
  language: Language;
  onStartDiagnosis: () => void;
}

const FAQS: Array<{ q: { en: string; hi: string }; a: { en: string; hi: string } }> = [
  {
    q: {
      en: 'Can operators use JalGuru in Hindi or Hinglish by speaking?',
      hi: 'क्या प्लांट ऑपरेटर हिंदी या हिंग्लिश में बोलकर समस्या बता सकते हैं?'
    },
    a: {
      en: 'Yes. Operators can type in English, Hindi, or Hinglish, record a voice description directly from mobile, upload up to 5 tank photos, and tap Read Report Aloud to listen to dosing and checks.',
      hi: 'जी हां। ऑपरेटर हिंदी, अंग्रेज़ी या हिंग्लिश में लिख या बोल सकते हैं, टैंक की 1–5 फोटो अपलोड कर सकते हैं और पूरी रिपोर्ट ऑडियो में सुन सकते हैं।'
    }
  },
  {
    q: {
      en: 'Does the AI invent Superweld product names or random chemical doses?',
      hi: 'क्या AI अपने मन से कोई उत्पाद नाम या गलत डोज बताता है?'
    },
    a: {
      en: 'Never. Recommendations are strictly grounded in Superweld’s admin-managed Knowledge Base. Final g/KL or mL/KL quantities are computed deterministically from tank volume, wrapped by DO (< 1.5 mg/L) and pH (6.5–8.5) safety checks.',
      hi: 'बिल्कुल नहीं। सभी सुझाव केवल सुपरवेल्ड के स्वीकृत नॉलेज बेस से आते हैं और टैंक की क्षमता (KL) के अनुसार डोज की गणना नियम-आधारित सुरक्षा परत के साथ होती है।'
    }
  },
  {
    q: {
      en: 'Why is mobile number verification required to use Ask JalGuru?',
      hi: 'प्लांट डॉक्टर उपयोग करने के लिए मोबाइल नंबर सत्यापन क्यों ज़रूरी है?'
    },
    a: {
      en: 'Quick phone verification ensures accurate operator attribution, pre-fills lead hand-off details for Sanjay Bahl’s technical engineering team, and prevents automated spam on voice/image analysis.',
      hi: 'मोबाइल सत्यापन से आपकी रिपोर्ट सही प्लांट प्रोफ़ाइल से जुड़ती है, लीड फ़ॉर्म अपने आप भर जाता है और तकनीकी टीम तुरंत सटीक सलाह दे पाती है।'
    }
  }
];

export const LandingConversionSection: React.FC<LandingConversionSectionProps> = ({
  language,
  onStartDiagnosis
}) => {
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <section
      id="impact"
      className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Field Outcomes & Safety Standards */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              {language === 'hi' ? '05. फील्ड परिणाम और सुरक्षा मानक' : '05. Field Outcomes & Safety Standards'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {language === 'hi'
                ? 'विश्वसनीय प्रथम-स्तरीय सलाह, बिना अनुमान के'
                : 'Trusted first-level biological guidance without guesswork'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'हर रिपोर्ट स्पष्ट करती है कि यह प्रथम-स्तरीय मार्गदर्शन है और अंतिम डोज की पुष्टि सुपरवेल्ड की तकनीकी टीम द्वारा साइट डेटा देखकर की जाती है।'
                : 'Every diagnosis pairs clear engineering explanations with mandatory process warnings and routes complex industrial cases straight to Superweld’s technical engineers.'}
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs text-slate-600 dark:text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                {language === 'hi'
                  ? 'भारत के DPDP अधिनियम के अनुरूप सुरक्षित डेटा प्रबंधन और एक-क्लिक डेटा डिलीट अनुरोध उपलब्ध है।'
                  : 'Compliant with India’s DPDP Act with explicit operator consent and self-service data deletion.'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
              <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                48–72 hrs
              </p>
              <p className="mt-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                {language === 'hi' ? 'H2S बदबू में सुधार' : 'H2S Odor Recovery'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {language === 'hi'
                  ? 'डिफ्यूज़र सफाई और BioClean-STP डोज़ के बाद टैंक बदबू में तेज़ कमी।'
                  : 'Typical stabilization window after restoring DO >= 2.0 mg/L and dosing BioClean-STP.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
              <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                &lt; 5 mg/L
              </p>
              <p className="mt-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                {language === 'hi' ? 'आउटलेट NH3-N नियंत्रण' : 'Ammonia-N Compliance'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {language === 'hi'
                  ? 'अल्कलीनिटी और DO संतुलन के साथ NitroMax कल्चर से नाइट्रिफिकेशन बहाली।'
                  : 'Target discharge compliance achieved across Days 1–5 dosing with NitroMax.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
              <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                7–10 days
              </p>
              <p className="mt-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                {language === 'hi' ? 'नया प्लांट MLSS बिल्ड' : 'Clean Commissioning'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {language === 'hi'
                  ? 'गोबर या सेप्टिक स्लज लाए बिना StartUp-Pro से सक्रिय बायोमास निर्माण।'
                  : 'Active floc commissioning using StartUp-Pro without importing tanker sludge.'}
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {language === 'hi'
                ? 'प्लांट ऑपरेटरों और तकनीकी टीमों के आम प्रश्न।'
                : 'Key answers for STP operators, facility managers, and ETP teams.'}
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="p-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left font-display text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
                  >
                    <span>{item.q[language]}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.a[language]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Focused Bottom CTA Banner */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 p-7 sm:p-10 text-white flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-sky-400">
              {language === 'hi' ? 'सुपरवेल्ड तकनीकी सहायता' : 'Superweld Plant Advisory'}
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl text-balance">
              {language === 'hi'
                ? 'अपने STP या ETP की जांच अभी शुरू करें'
                : 'Ready to diagnose your aeration tank or clarifier upset?'}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {language === 'hi'
                ? 'प्लांट डॉक्टर पेज पर जाएं, मोबाइल OTP (1234) से साइन-अप करें और तुरंत रिपोर्ट पाएं।'
                : 'Ask JalGuru for treatment guidance or message Sanjay Bahl directly on WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="brand-button inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{language === 'hi' ? 'प्लांट डॉक्टर खोलें' : 'Ask JalGuru'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="https://wa.me/919818588486"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>{language === 'hi' ? 'व्हाट्सएप सहायता' : 'WhatsApp Superweld'}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
