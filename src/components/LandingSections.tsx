import React, { useState } from 'react';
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
    { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '>= 2.0 mg/L', hi: '>= 2.0 mg/L' } },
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
    { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '>= 2.5 mg/L', hi: '>= 2.5 mg/L' } },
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

  return (
    <section
      id="symptoms"
      className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Switcher */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <span className="h-px w-6 bg-sky-700 dark:bg-sky-400" aria-hidden="true" />
              <span>
                {language === 'hi' ? '02. आम जैविक समस्याएं' : '02. Common Biological Faults We Diagnose'}
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
              {language === 'hi'
                ? 'लक्षण चुनें — कारण, आज के चेक और सुपरवेल्ड उपचार देखें'
                : 'Select an upset condition to inspect root causes & launch troubleshooting'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'घरेलू STP, कमर्शियल बिल्डिंग और इंडस्ट्रियल ETP में आने वाली सभी 11 प्रमुख जैविक समस्याएं और उनके प्राथमिक कारण।'
                : 'Click any biological upset below to inspect why it occurs, run today’s site checks, or open it directly inside Plant Doctor.'}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 self-start"
            role="group"
            aria-label="Filter biological faults by category"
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
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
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
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'जैविक लक्षण सूची' : 'Biological Upset Directory'}
                  </span>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {visibleProblems.length}{' '}
                    {language === 'hi'
                      ? 'समस्याएं'
                      : visibleProblems.length === 1
                      ? 'condition'
                      : 'conditions'}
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
                {visibleProblems.map((prob, idx) => {
                  const isSelected = prob.id === activeProblem.id;
                  const FaultIcon = getFaultIcon(prob);
                  const categoryLabel = GROUP_LABELS[getProblemCategoryGroup(prob)][language];
                  const numLabel = String(idx + 1).padStart(2, '0');

                  return (
                    <button
                      key={prob.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedProblemId(prob.id)}
                      className={`w-full px-4 py-3 text-left transition-colors duration-150 cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? 'bg-sky-50/80 dark:bg-slate-800/80'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[11px] font-mono-tabular font-semibold transition-colors ${
                          isSelected
                            ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {numLabel}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold truncate ${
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

                      <FaultIcon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 7 Columns: Active Biological Fault Dossier */}
            <article
              aria-live="polite"
              className="lg:col-span-7 lg:sticky lg:top-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-200 dark:divide-slate-800"
            >
              {/* Dossier Header */}
              <div className="p-6 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular font-semibold text-sky-700 dark:text-sky-400">
                        {language === 'hi' ? 'लक्षण' : 'Condition'}{' '}
                        {String(activeIndex + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{GROUP_LABELS[activeCategoryGroup][language]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeProblem.likelyCauses[language].length}{' '}
                        {language === 'hi' ? 'संभावित कारण' : 'Likely Causes'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                      {activeProblem.name[language]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeProblem.description[language]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProblem(activeProblem.id)}
                    className="inline-flex items-center gap-2 self-start rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>
                      {language === 'hi' ? 'प्लांट डॉक्टर में जांचें' : 'Diagnose in Plant Doctor'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Target Process Recovery Envelope */}
              <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                {targetSpecs.map((spec, sIdx) => (
                  <div key={sIdx} className="px-4 py-3 sm:px-6">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                      {spec.label[language]}
                    </dt>
                    <dd
                      className={`mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold truncate ${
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

              {/* Biological Mechanism */}
              <div className="px-6 py-5 sm:px-7">
                <p className="font-mono-tabular text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                  {language === 'hi' ? 'जैविक कारण · यह समस्या क्यों होती है' : 'BIOLOGICAL MECHANISM · WHY IT HAPPENS'}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeProblem.whyItHappens[language]}
                </p>
              </div>

              {/* Two-Column Split: Likely Root Causes & Checks to Run Today */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'प्रमुख संभावित कारण' : 'Likely Root Causes'}
                  </p>
                  <ol className="mt-3 space-y-2.5">
                    {activeProblem.likelyCauses[language].map((cause, cIdx) => (
                      <li key={cIdx} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        <span className="font-mono-tabular font-semibold text-sky-700 dark:text-sky-400 shrink-0">
                          {String(cIdx + 1).padStart(2, '0')}
                        </span>
                        <span>{cause}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'आज साइट पर करने योग्य जांच' : 'Checks to Run Today'}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {activeProblem.checksToday[language].map((check, kIdx) => (
                      <li key={kIdx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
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

              {/* Priority Superweld Formulations with Live Tank Volume Preview */}
              <div className="bg-slate-50/80 dark:bg-slate-950/70">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {language === 'hi'
                        ? 'सुझाए गए सुपरवेल्ड जैविक उत्पाद'
                        : 'Recommended Superweld Formulations'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {language === 'hi'
                        ? 'टैंक क्षमता के अनुसार अनुमानित दैनिक डोज देखें'
                        : 'Preview daily tank dosage by aeration capacity'}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 shrink-0"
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
                          className={`rounded-md px-2 py-1 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeVol
                              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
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
                                  ? '01 · प्राथमिक उपचार'
                                  : '01 · Primary Cure'
                                : language === 'hi'
                                ? '02 · सहायक उपचार'
                                : '02 · Support Formulation'}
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

        {/* Who JALGURU Serves strip */}
        <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-6 py-3.5">
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {language === 'hi' ? 'साइट टीमों के लिए निर्मित' : 'Built for Site Operations & Technical Teams'}
            </p>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              STP · ETP · GREY WATER
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
            {ROLE_NEEDS.map((item, idx) => {
              const RoleIcon = item.icon;
              return (
                <div key={idx} className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <RoleIcon className="h-4 w-4 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {item.role[language]}
                        </h3>
                      </div>
                      <span className="font-mono-tabular text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        0{idx + 1}
                      </span>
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
      en: 'Can operators use JALGURU in Hindi or Hinglish by speaking?',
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
      en: 'Why is mobile number verification required before opening Plant Doctor?',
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
      className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16 sm:py-20"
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
                : 'Open the dedicated Wastewater Plant Doctor tool or message Sanjay Bahl directly on WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{language === 'hi' ? 'प्लांट डॉक्टर खोलें' : 'Open Plant Doctor'}</span>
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
