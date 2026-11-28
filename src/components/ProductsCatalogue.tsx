import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  FileText,
  FlaskConical,
  LayoutGrid,
  ShieldCheck,
  Table2,
  X
} from 'lucide-react';
import {
  buildProductQuoteWhatsAppUrl,
  filterProductsCatalogue,
  getProblemsSolvedByProduct
} from '../lib/diagnostics';
import type { Language, PlantType, ProblemItem, ProductItem } from '../types/jalguru';

interface ProductsCatalogueProps {
  products: ProductItem[];
  problems?: ProblemItem[];
  language: Language;
  onTryWithCalculator: (plantType: PlantType) => void;
  onDiagnoseProblem?: (problemId: string, plantType?: PlantType) => void;
}

const PLANT_FILTERS: Array<{ id: 'all' | PlantType; label: { en: string; hi: string } }> = [
  { id: 'all', label: { en: 'All Plants', hi: 'सभी प्लांट' } },
  { id: 'domestic_stp', label: { en: 'Domestic STP', hi: 'घरेलू STP' } },
  { id: 'commercial_stp', label: { en: 'Commercial STP', hi: 'कमर्शियल STP' } },
  { id: 'industrial_etp', label: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' } },
  { id: 'grey_water', label: { en: 'Grey Water', hi: 'ग्रे वाटर' } }
];

const PLANT_AREA_LABELS: Record<PlantType, { en: string; hi: string }> = {
  domestic_stp: { en: 'Domestic STP', hi: 'घरेलू STP' },
  commercial_stp: { en: 'Commercial STP', hi: 'कमर्शियल STP' },
  industrial_etp: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' },
  grey_water: { en: 'Grey Water', hi: 'ग्रे वाटर' }
};

const FORM_FILTERS: Array<{ id: 'all' | 'g' | 'mL'; label: { en: string; hi: string } }> = [
  { id: 'all', label: { en: 'All Forms', hi: 'सभी रूप' } },
  { id: 'g', label: { en: 'Dry Powder / Granules', hi: 'पाउडर / दाने' } },
  { id: 'mL', label: { en: 'Liquid Culture', hi: 'लिक्विड कल्चर' } }
];

const FALLBACK_IMAGES: Record<string, string> = {
  'prod-bioclean-stp': 'https://www.superweld.in/wp-content/uploads/2023/02/Biofresh-front-new.jpg',
  'prod-startup-pro': 'https://www.superweld.in/wp-content/uploads/2025/12/MLSS-Booster-image.jpeg',
  'prod-nitromax': 'https://www.superweld.in/wp-content/uploads/2023/02/Super-Ammonil.jpg',
  'prod-lipoclear': 'https://www.superweld.in/wp-content/uploads/2026/02/Superfoam-not-product-mockups-1-scaled.jpg',
  'prod-flocsettle': 'https://www.superweld.in/wp-content/uploads/2023/02/super-settler.jpg',
  'prod-bioboost-etp': 'https://www.superweld.in/wp-content/uploads/2023/02/super-24.jpeg',
  'prod-toxshield': 'https://www.superweld.in/wp-content/uploads/2023/03/Oxy-Super.jpg'
};

function resolveProductImage(product: ProductItem): string {
  if (product.imageUrl && product.imageUrl.trim().length > 0) {
    return product.imageUrl;
  }
  if (FALLBACK_IMAGES[product.id]) {
    return FALLBACK_IMAGES[product.id];
  }
  return product.dosingRule.unit === 'mL'
    ? '/src/assets/images/prod_liquid_nitromax_1795852860117.jpg'
    : '/src/assets/images/prod_aerobic_consortium_1795852859916.jpg';
}

function physicalFormLabel(unit: 'g' | 'mL', language: Language): string {
  if (unit === 'mL') {
    return language === 'hi' ? 'लिक्विड कल्चर' : 'Liquid Culture';
  }
  return language === 'hi' ? 'ड्राई बायो-पाउडर' : 'Dry Bio-Powder';
}

export const ProductsCatalogue: React.FC<ProductsCatalogueProps> = ({
  products,
  problems = [],
  language,
  onTryWithCalculator,
  onDiagnoseProblem
}) => {
  const [filter, setFilter] = useState<'all' | PlantType>('all');
  const [formFilter, setFormFilter] = useState<'all' | 'g' | 'mL'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const datasheetRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(
    () =>
      filterProductsCatalogue(products, {
        plantType: filter,
        formUnit: formFilter
      }),
    [products, filter, formFilter]
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) || null,
    [products, activeProductId]
  );

  const selectedSolvedProblems = useMemo(
    () => (selectedProduct ? getProblemsSolvedByProduct(selectedProduct.id, problems) : []),
    [selectedProduct, problems]
  );

  function openDatasheet(productId: string) {
    setActiveProductId((prev) => (prev === productId ? null : productId));
    setTimeout(() => {
      if (datasheetRef.current) {
        datasheetRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  }

  function handleResetFilters() {
    setFilter('all');
    setFormFilter('all');
  }

  return (
    <section
      id="products"
      className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & View Toggle */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              {language === 'hi' ? '04. सुपरवेल्ड बायो-कल्चर रेंज' : '04. Superweld Bio-Remediation Catalogue'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
              {language === 'hi'
                ? 'नॉलेज बेस में स्वीकृत डोजिंग और तकनीकी डेटाशीट'
                : 'Approved microbial formulations, dosing specs & protocols'}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'सभी सुपरवेल्ड माइक्रोबियल और एंजाइम उत्पादों की स्वीकृत डोजिंग दर, उपयोग विधि और सावधानियां देखें।'
                : 'Explore approved Superweld microbial and enzyme formulations, standard g/KL dosing rates, and step-by-step site protocols.'}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-end">
            <div
              className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1"
              role="group"
              aria-label={language === 'hi' ? 'डिस्प्ले मोड' : 'Catalogue view mode'}
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'hi' ? 'कार्ड व्यू' : 'Catalogue Grid'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                aria-pressed={viewMode === 'matrix'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'matrix'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'hi' ? 'स्पेक मैट्रिक्स' : 'Spec Matrix'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Filter Bar */}
        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1"
              role="group"
              aria-label={language === 'hi' ? 'प्लांट प्रकार फ़िल्टर' : 'Filter by plant type'}
            >
              {PLANT_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === f.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label[language]}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1"
              role="group"
              aria-label={language === 'hi' ? 'भौतिक रूप फ़िल्टर' : 'Filter by physical form'}
            >
              {FORM_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormFilter(f.id)}
                  aria-pressed={formFilter === f.id}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    formFilter === f.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label[language]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              {filtered.length}{' '}
              {language === 'hi'
                ? 'फ़ॉर्मूलेशन उपलब्ध'
                : filtered.length === 1
                  ? 'formulation'
                  : 'formulations'}
            </span>
            {(filter !== 'all' || formFilter !== 'all') && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap cursor-pointer"
                >
                  {language === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset filters'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Expanded Technical Datasheet Drawer */}
        <div ref={datasheetRef} className="scroll-mt-24">
          {selectedProduct && (
            <div
              data-testid="product-datasheet-panel"
              className="mt-8 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {language === 'hi' ? 'तकनीकी उत्पाद डेटाशीट' : 'Technical Product Datasheet'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProduct.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{physicalFormLabel(selectedProduct.dosingRule.unit, language)}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {selectedProduct.name}
                  </h3>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedProduct.whatItDoes[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProductId(null)}
                  aria-label={language === 'hi' ? 'डेटाशीट बंद करें' : 'Close technical datasheet'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{language === 'hi' ? 'बंद करें' : 'Close Spec'}</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left: Photo + Key Spec Table + Precautions */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 aspect-[4/3]">
                    {failedImages[selectedProduct.id] ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-sky-50 dark:from-slate-900 dark:to-slate-950">
                        <FlaskConical className="h-10 w-10 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                        <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                          {selectedProduct.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {selectedProduct.category}
                        </p>
                      </div>
                    ) : (
                      <img
                        src={resolveProductImage(selectedProduct)}
                        alt={`${selectedProduct.name} laboratory formulation`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [selectedProduct.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  {/* Clean Numeric Dosing Spec Block */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'मानक डोजिंग दर' : 'Standard Dosing Rate'}
                      </span>
                      <span className="font-mono-tabular text-base font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap shrink-0">
                        {selectedProduct.dosingRule.minPerKL}–{selectedProduct.dosingRule.maxPerKL}{' '}
                        {selectedProduct.dosingRule.unit}/KL
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'भौतिक रूप' : 'Physical Form'}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {physicalFormLabel(selectedProduct.dosingRule.unit, language)}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">
                        {language === 'hi' ? 'उपयुक्त प्लांट' : 'Suitable Plants'}
                      </span>
                      <span className="text-right font-medium text-slate-800 dark:text-slate-200">
                        {selectedProduct.applicationAreas
                          .map((area) => PLANT_AREA_LABELS[area][language])
                          .join(' · ')}
                      </span>
                    </div>
                  </div>

                  {/* Precautions */}
                  <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {language === 'hi'
                          ? 'संगतता और भंडारण सावधानियां'
                          : 'Compatibility & Handling Precautions'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                      {selectedProduct.precautions[language]}
                    </p>
                  </div>
                </div>

                {/* Right: Composition + 3-Step Protocol + Solved Upsets + Actions */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'माइक्रोबियल संरचना और सक्रिय घटक' : 'Microbial & Enzyme Composition'}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        {selectedProduct.composition[language]}
                      </p>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'डोजिंग शेड्यूल और नोट्स' : 'Recommended Dosing Schedule'}
                      </h4>
                      <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                        {selectedProduct.dosingRule[language === 'hi' ? 'scheduleHi' : 'scheduleEn']}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {selectedProduct.dosingRule[language === 'hi' ? 'notesHi' : 'notesEn']}
                      </p>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {language === 'hi'
                          ? 'साइट पर उपयोग की चरणबद्ध विधि'
                          : 'Site Application Protocol (Step-by-Step)'}
                      </h4>
                      <ol className="mt-3 space-y-3">
                        {selectedProduct.usageSteps[language].map((step, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                            <span className="font-mono-tabular text-xs font-bold text-sky-700 dark:text-sky-400 pt-0.5 shrink-0">
                              0{idx + 1}.
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {selectedSolvedProblems.length > 0 && (
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                        <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {language === 'hi'
                            ? 'यह उत्पाद किन समस्याओं का समाधान करता है (सीधे जांचें)'
                            : 'Plant Upsets Treated (Click to Diagnose)'}
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                          {selectedSolvedProblems.map((prob) => (
                            <button
                              key={prob.id}
                              type="button"
                              onClick={() => {
                                const targetPlant =
                                  filter !== 'all'
                                    ? filter
                                    : selectedProduct.applicationAreas[0] || 'commercial_stp';
                                if (onDiagnoseProblem) {
                                  onDiagnoseProblem(prob.id, targetPlant);
                                } else {
                                  onTryWithCalculator(targetPlant);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                            >
                              <span>{prob.name[language]}</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onTryWithCalculator(
                          filter === 'all' ? selectedProduct.applicationAreas[0] || 'commercial_stp' : filter
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{language === 'hi' ? 'प्लांट डॉक्टर में डोज जांचें' : 'Calculate Dose in Plant Doctor'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <a
                      href={buildProductQuoteWhatsAppUrl({
                        product: selectedProduct,
                        plantType: filter,
                        language
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                    >
                      <span>{language === 'hi' ? 'व्हाट्सएप पर कोटेशन मांगें' : 'Request Quote via WhatsApp'}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <FlaskConical className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? 'कोई उत्पाद फ़िल्टर से मेल नहीं खाता' : 'No formulations match your current filters'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {language === 'hi'
                ? 'सभी 7 सुपरवेल्ड बायो-कल्चर देखने के लिए प्लांट या फ़ॉर्म फ़िल्टर रीसेट करें।'
                : 'Reset the plant category or physical form filter to view all 7 Superweld products.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
            >
              {language === 'hi' ? 'सभी उत्पाद दिखाएं' : 'Show All Formulations'}
            </button>
          </div>
        ) : viewMode === 'matrix' ? (
          /* Engineering Spec Comparison Matrix Table */
          <div
            data-testid="products-spec-matrix"
            className="mt-8 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs">
                <thead className="bg-slate-100/80 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th scope="col" className="px-4 py-3.5 font-semibold">
                      {language === 'hi' ? 'उत्पाद और श्रेणी' : 'Formulation & Class'}
                    </th>
                    <th scope="col" className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {language === 'hi' ? 'भौतिक रूप' : 'Form'}
                    </th>
                    <th scope="col" className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {language === 'hi' ? 'मानक दर' : 'Base Rate'}
                    </th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">
                      {language === 'hi' ? 'उपयुक्त प्लांट और शेड्यूल' : 'Plants & Dosing Schedule'}
                    </th>
                    <th scope="col" className="px-4 py-3.5 font-semibold text-right whitespace-nowrap">
                      {language === 'hi' ? 'डेटाशीट' : 'Spec / Quote'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filtered.map((product) => {
                    const isSelected = activeProductId === product.id;
                    return (
                      <tr
                        key={product.id}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-sky-50/70 dark:bg-sky-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-950/60'
                        }`}
                      >
                        <td className="px-4 py-4 align-top">
                          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">{product.category}</p>
                        </td>
                        <td className="px-4 py-4 align-top whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {physicalFormLabel(product.dosingRule.unit, language)}
                        </td>
                        <td className="px-4 py-4 align-top whitespace-nowrap font-mono-tabular font-semibold text-sky-700 dark:text-sky-400">
                          {product.dosingRule.minPerKL}–{product.dosingRule.maxPerKL} {product.dosingRule.unit}/KL
                        </td>
                        <td className="px-4 py-4 align-top max-w-md">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {product.applicationAreas.map((a) => PLANT_AREA_LABELS[a][language]).join(' · ')}
                          </p>
                          <p className="mt-1 text-slate-500 dark:text-slate-400">
                            {product.dosingRule[language === 'hi' ? 'scheduleHi' : 'scheduleEn']}
                          </p>
                        </td>
                        <td className="px-4 py-4 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openDatasheet(product.id)}
                              className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                            >
                              {isSelected
                                ? language === 'hi'
                                  ? 'बंद करें'
                                  : 'Hide Spec'
                                : language === 'hi'
                                  ? 'डेटाशीट'
                                  : 'Datasheet'}
                            </button>
                            <a
                              href={buildProductQuoteWhatsAppUrl({
                                product,
                                plantType: filter,
                                language
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-slate-700 dark:text-slate-300 hover:underline"
                            >
                              {language === 'hi' ? 'कोट' : 'Quote'}
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Precision 3-Column Product Cards Grid */
          <div
            data-testid="products-catalogue-grid"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((product, idx) => {
              const solvedProblems = getProblemsSolvedByProduct(product.id, problems);
              const isSelected = activeProductId === product.id;
              const imgFailed = failedImages[product.id];
              const isTrailingSingleton = filtered.length > 3 && filtered.length % 3 === 1 && idx === filtered.length - 1;

              if (isTrailingSingleton) {
                return (
                  <article
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className={`lg:col-span-3 overflow-hidden rounded-xl border bg-white dark:bg-slate-900 transition-colors grid grid-cols-1 lg:grid-cols-12 ${
                      isSelected
                        ? 'border-sky-600 dark:border-sky-500'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                      {imgFailed ? (
                        <div className="flex h-full min-h-[220px] w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-sky-50 dark:from-slate-900 dark:to-slate-950">
                          <FlaskConical className="h-9 w-9 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                          <p className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {physicalFormLabel(product.dosingRule.unit, language)}
                          </p>
                        </div>
                      ) : (
                        <img
                          src={resolveProductImage(product)}
                          alt={`${product.name} studio formulation`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="lg:col-span-8 flex flex-col justify-between">
                      <div className="p-6 sm:p-7 grid grid-cols-1 gap-6 md:grid-cols-12">
                        <div className="md:col-span-6">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{physicalFormLabel(product.dosingRule.unit, language)}</span>
                          </div>

                          <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                            {product.name}
                          </h3>

                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {product.whatItDoes[language]}
                          </p>

                          <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {language === 'hi' ? 'सक्रिय संरचना: ' : 'Composition: '}
                            </span>
                            {product.composition[language]}
                          </p>
                        </div>

                        <dl className="md:col-span-6 divide-y divide-slate-100 dark:divide-slate-800 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 md:pl-6 text-xs">
                          <div className="flex items-baseline justify-between gap-3 py-2.5">
                            <dt className="text-slate-500 dark:text-slate-400">
                              {language === 'hi' ? 'मानक डोज दर' : 'Base Rate'}
                            </dt>
                            <dd className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                              {product.dosingRule.minPerKL}–{product.dosingRule.maxPerKL} {product.dosingRule.unit}/KL
                            </dd>
                          </div>

                          <div className="py-2.5">
                            <dt className="text-slate-500 dark:text-slate-400">
                              {language === 'hi' ? 'डोजिंग शेड्यूल' : 'Dosing Schedule'}
                            </dt>
                            <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
                              {product.dosingRule[language === 'hi' ? 'scheduleHi' : 'scheduleEn']}
                            </dd>
                          </div>

                          <div className="py-2.5">
                            <dt className="text-slate-500 dark:text-slate-400">
                              {language === 'hi' ? 'उपयुक्त प्लांट' : 'Application Scope'}
                            </dt>
                            <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                              {product.applicationAreas
                                .map((area) => PLANT_AREA_LABELS[area][language])
                                .join(' · ')}
                            </dd>
                          </div>

                          {solvedProblems.length > 0 && (
                            <div className="py-2.5">
                              <dt className="text-slate-500 dark:text-slate-400">
                                {language === 'hi' ? 'मुख्य समस्या निवारण' : 'Primary Target Upsets'}
                              </dt>
                              <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                                {solvedProblems.slice(0, 2).map((prob) => (
                                  <button
                                    key={prob.id}
                                    type="button"
                                    onClick={() => {
                                      const targetPlant =
                                        filter !== 'all'
                                          ? filter
                                          : product.applicationAreas[0] || 'commercial_stp';
                                      if (onDiagnoseProblem) {
                                        onDiagnoseProblem(prob.id, targetPlant);
                                      } else {
                                        onTryWithCalculator(targetPlant);
                                      }
                                    }}
                                    className="text-left font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                                  >
                                    {prob.name[language]}
                                  </button>
                                ))}
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>

                      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-6 sm:px-7 py-4 flex items-center justify-between gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => openDatasheet(product.id)}
                          aria-expanded={isSelected}
                          className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                          <span>
                            {isSelected
                              ? language === 'hi'
                                ? 'डेटाशीट बंद करें'
                                : 'Hide Technical Sheet'
                              : language === 'hi'
                                ? 'तकनीकी डेटाशीट'
                                : 'Technical Datasheet'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onTryWithCalculator(
                              filter === 'all' ? product.applicationAreas[0] || 'commercial_stp' : filter
                            )
                          }
                          className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{language === 'hi' ? 'डोज जांचें' : 'Calculate Dose'}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white dark:bg-slate-900 transition-colors ${
                    isSelected
                      ? 'border-sky-600 dark:border-sky-500'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Clean Studio Product Visual */}
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                      {imgFailed ? (
                        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-sky-50 dark:from-slate-900 dark:to-slate-950">
                          <FlaskConical className="h-9 w-9 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                          <p className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {physicalFormLabel(product.dosingRule.unit, language)}
                          </p>
                        </div>
                      ) : (
                        <img
                          src={resolveProductImage(product)}
                          alt={`${product.name} studio formulation`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    {/* Product Body */}
                    <div className="p-6">
                      {/* Zero-Pill Unboxed Metadata Line */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{physicalFormLabel(product.dosingRule.unit, language)}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                        {product.name}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {product.whatItDoes[language]}
                      </p>

                      {/* Technical Spec Summary Table (Hairline Dividers, Zero Nested Cards) */}
                      <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div className="flex items-baseline justify-between gap-3 py-2.5">
                          <dt className="text-slate-500 dark:text-slate-400">
                            {language === 'hi' ? 'मानक डोज दर' : 'Base Rate'}
                          </dt>
                          <dd className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                            {product.dosingRule.minPerKL}–{product.dosingRule.maxPerKL} {product.dosingRule.unit}/KL
                          </dd>
                        </div>

                        <div className="py-2.5">
                          <dt className="text-slate-500 dark:text-slate-400">
                            {language === 'hi' ? 'डोजिंग शेड्यूल' : 'Dosing Schedule'}
                          </dt>
                          <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
                            {product.dosingRule[language === 'hi' ? 'scheduleHi' : 'scheduleEn']}
                          </dd>
                        </div>

                        <div className="py-2.5">
                          <dt className="text-slate-500 dark:text-slate-400">
                            {language === 'hi' ? 'संरचना' : 'Active Composition'}
                          </dt>
                          <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-2">
                            {product.composition[language]}
                          </dd>
                        </div>

                        <div className="py-2.5">
                          <dt className="text-slate-500 dark:text-slate-400">
                            {language === 'hi' ? 'उपयुक्त प्लांट' : 'Application Scope'}
                          </dt>
                          <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                            {product.applicationAreas
                              .map((area) => PLANT_AREA_LABELS[area][language])
                              .join(' · ')}
                          </dd>
                        </div>

                        {solvedProblems.length > 0 && (
                          <div className="py-2.5">
                            <dt className="text-slate-500 dark:text-slate-400">
                              {language === 'hi' ? 'मुख्य समस्या निवारण' : 'Primary Target Upsets'}
                            </dt>
                            <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                              {solvedProblems.slice(0, 2).map((prob) => (
                                <button
                                  key={prob.id}
                                  type="button"
                                  onClick={() => {
                                    const targetPlant =
                                      filter !== 'all'
                                        ? filter
                                        : product.applicationAreas[0] || 'commercial_stp';
                                    if (onDiagnoseProblem) {
                                      onDiagnoseProblem(prob.id, targetPlant);
                                    } else {
                                      onTryWithCalculator(targetPlant);
                                    }
                                  }}
                                  className="text-left font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                                >
                                  {prob.name[language]}
                                </button>
                              ))}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-6 py-4 flex items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => openDatasheet(product.id)}
                      aria-expanded={isSelected}
                      className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                      <span>
                        {isSelected
                          ? language === 'hi'
                            ? 'डेटाशीट बंद करें'
                            : 'Hide Technical Sheet'
                          : language === 'hi'
                            ? 'तकनीकी डेटाशीट'
                            : 'Technical Datasheet'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onTryWithCalculator(
                          filter === 'all' ? product.applicationAreas[0] || 'commercial_stp' : filter
                        )
                      }
                      className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{language === 'hi' ? 'डोज जांचें' : 'Calculate Dose'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quality & Engineering Verification Footer Strip */}
        <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                {language === 'hi'
                  ? 'सुपरवेल्ड गुणवत्ता मानक और कस्टम बल्क आपूर्ति'
                  : 'Verified Superweld Formulations · Standard 5 kg / 25 kg HDPE Pails & 20 L Liquid Carboys'}
              </p>
              <p className="mt-0.5">
                {language === 'hi'
                  ? 'ऊपर दिखाई गई डोज 35°C से कम सूखे भंडारण के साथ प्रारंभिक गाइड है; हाई-स्ट्रेंथ इंडस्ट्रियल ETP के लिए हमारी तकनीकी टीम से पुष्टि करें।'
                  : 'Indicative dosing derived from approved Superweld Knowledge Base specifications; final shock or industrial ETP protocols are confirmed by Sanjay Bahl’s engineering team.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onTryWithCalculator(filter === 'all' ? 'commercial_stp' : filter)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{language === 'hi' ? 'कस्टम प्लांट सलाह पाएं' : 'Get Custom Plant Dosing'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
