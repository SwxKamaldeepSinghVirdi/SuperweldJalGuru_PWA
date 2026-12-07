import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Droplets,
  FlaskConical,
  Leaf,
  Mic,
  Send,
  Settings,
  ShieldAlert,
  Volume2
} from 'lucide-react';
import aerationPhoto from '../assets/images/healthy_aeration_tank_1795850513323.jpg';
import clarifierPhoto from '../assets/images/sludge_clarifier_reference_1795850514868.jpg';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import superweldWordmark from '../assets/images/superweld-wordmark.png';
import jalguruHero from '../assets/images/jalguru-hero.webp';
import { DisplayControls } from './DisplayControls';
import { AskJalGuruSection, type IntakeMode } from './AskJalGuruSection';
import type { Language } from '../types/jalguru';

interface LandingHeroProps {
  language: Language;
  darkMode: boolean;
  onToggleLanguage: (lang: Language) => void;
  onToggleTheme: () => void;
  onStartDiagnosis: (mode?: IntakeMode) => void;
  onOpenChat?: () => void;
  onShowIntake: () => void;
  onJumpToComics: () => void;
}

type BenchmarkKey = 'aeration' | 'clarifier';

const WORKFLOW_STEPS = [
  {
    num: '01',
    icon: Mic,
    color: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200',
    title: { en: 'Describe the problem', hi: 'बोलें, लिखें या फोटो भेजें' },
    summary: {
      en: 'Record Hindi/English voice notes, upload 1–5 tank photos, or tick the 11-point symptom checklist.',
      hi: 'माइक से हिंदी/हिंग्लिश में बोलें, टैंक की 1–5 फोटो अपलोड करें या 11 लक्षणों की सूची चुनें।'
    },
    spec: {
      en: 'Voice (EN / HI / Hinglish) · Tank Photos (up to 5) · 11 Fault Checkboxes',
      hi: 'वॉइस (EN / HI / हिंग्लिश) · टैंक फोटो (1–5) · 11 लक्षण चेकलिस्ट'
    }
  },
  {
    num: '02',
    icon: ShieldAlert,
    color: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
    title: { en: 'Check key readings', hi: 'ज़रूरी रीडिंग जाँचें' },
    summary: {
      en: 'Flags DO below 1.5 mg/L or pH outside 6.5–8.5 first so operators fix aeration before dosing.',
      hi: 'DO < 1.5 mg/L या pH 6.5–8.5 से बाहर होने पर कल्चर डालने से पहले अनिवार्य चेतावनी मिलती है।'
    },
    spec: {
      en: 'DO < 1.5 mg/L Warning · pH 6.5–8.5 Check · Grounded Superweld KB Only',
      hi: 'DO < 1.5 mg/L चेतावनी · pH 6.5–8.5 जांच · केवल स्वीकृत सुपरवेल्ड डेटा'
    }
  },
  {
    num: '03',
    icon: Volume2,
    color: 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200',
    title: { en: 'Listen to your report', hi: 'ऑडियो में रिपोर्ट सुनें' },
    summary: {
      en: 'Site operators can listen to the diagnosis, KL-scaled dosing steps, and checks today in Hindi or English.',
      hi: 'ऑपरेटर पूरी जांच रिपोर्ट, KL के हिसाब से डोज और आज के चेक हिंदी या अंग्रेज़ी में सुन सकते हैं।'
    },
    spec: {
      en: 'Hindi & English Speech · KL-Scaled g/mL Dosing · Same-Day Tank Checks',
      hi: 'हिंदी व अंग्रेज़ी ऑडियो · टैंक वॉल्यूम अनुसार डोज · आज के अनिवार्य चेक'
    }
  },
  {
    num: '04',
    icon: Send,
    color: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
    title: { en: 'Contact Superweld', hi: 'सुपरवेल्ड से संपर्क करें' },
    summary: {
      en: 'Share your diagnosis and plant readings with the Superweld technical team for follow-up.',
      hi: 'आगे की मदद के लिए अपना निदान और प्लांट की रीडिंग सुपरवेल्ड की तकनीकी टीम से साझा करें।'
    },
    spec: {
      en: 'Pre-filled WhatsApp Summary · Admin CRM Record · Technical Team Review',
      hi: 'तैयार व्हाट्सएप रिपोर्ट · एडमिन CRM एंट्री · तकनीकी टीम द्वारा पुष्टि'
    }
  }
] as const;

const BENCHMARKS: Record<
  BenchmarkKey,
  {
    tabLabel: { en: string; hi: string };
    title: { en: string; hi: string };
    subtitle: { en: string; hi: string };
    image: string;
    alt: string;
    metrics: Array<{ label: { en: string; hi: string }; value: { en: string; hi: string } }>;
  }
> = {
  aeration: {
    tabLabel: { en: 'Aeration Basin', hi: 'एरेशन टैंक' },
    title: { en: 'Healthy Aeration Benchmark', hi: 'स्वस्थ एरेशन टैंक पहचान' },
    subtitle: {
      en: 'Look for fine bubbles spread evenly across the basin and chocolate-brown floc. A healthy basin should have no hydrogen sulfide odor.',
      hi: 'देखें कि बारीक बुलबुले पूरे टैंक में समान रूप से फैले हों और फ्लॉक चॉकलेट जैसा भूरा हो। स्वस्थ टैंक में हाइड्रोजन सल्फाइड की बदबू नहीं होनी चाहिए।'
    },
    image: aerationPhoto,
    alt: 'Healthy chocolate-brown activated sludge aeration tank',
    metrics: [
      { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '≥ 2.0 mg/L', hi: '≥ 2.0 mg/L' } },
      { label: { en: 'Operating pH', hi: 'टैंक pH' }, value: { en: '6.8 – 8.0', hi: '6.8 – 8.0' } },
      { label: { en: 'Biomass Tone', hi: 'स्लज रंग' }, value: { en: 'Chocolate Brown', hi: 'चॉकलेट भूरा' } }
    ]
  },
  clarifier: {
    tabLabel: { en: 'Secondary Clarifier', hi: 'सेकेंडरी क्लेरिफायर' },
    title: { en: 'Healthy Clarifier Overflow', hi: 'स्वच्छ क्लेरिफायर ओवरफ्लो' },
    subtitle: {
      en: 'Check that clear treated water flows evenly over the V-notch weirs. Look for floating sludge along the surface.',
      hi: 'देखें कि साफ उपचारित पानी वी-नॉच वियर पर समान रूप से बह रहा हो। सतह पर तैरते स्लज की जाँच करें।'
    },
    image: clarifierPhoto,
    alt: 'Clear effluent overflowing secondary clarifier V-notch weirs',
    metrics: [
      { label: { en: 'SV30 Settling', hi: 'SV30 सेटलिंग' }, value: { en: '150 – 300 mL/L', hi: '150 – 300 mL/L' } },
      { label: { en: 'Outlet NH3-N', hi: 'आउटलेट NH3-N' }, value: { en: '< 5.0 mg/L', hi: '< 5.0 mg/L' } },
      { label: { en: 'Weir Overflow', hi: 'वियर स्थिति' }, value: { en: 'Clear · No Scum', hi: 'साफ · बिना झाग' } }
    ]
  }
};

const BENEFITS = [
  { icon: Settings, en: 'Troubleshoot STPs & ETPs', hi: 'STP और ETP की समस्याएं पहचानें' },
  { icon: FlaskConical, en: 'Get practical treatment guidance', hi: 'उपचार के व्यावहारिक सुझाव पाएं' },
  { icon: Leaf, en: 'Address BOD, COD, MLSS, DO and odor', hi: 'BOD, COD, MLSS, DO और बदबू की समस्याएं समझें' }
];

export const LandingHero: React.FC<LandingHeroProps> = ({
  language,
  darkMode,
  onToggleLanguage,
  onToggleTheme,
  onStartDiagnosis,
  onOpenChat,
  onShowIntake,
  onJumpToComics
}) => {
  const [activeStep, setActiveStep] = useState<number | null>(0);
  const [activeBenchmark, setActiveBenchmark] = useState<BenchmarkKey>('aeration');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentBenchmark = BENCHMARKS[activeBenchmark];

  function showIntake() {
    onShowIntake();
    document.getElementById('ask-jalguru')?.focus({ preventScroll: true });
  }

  function markImageFailed(url: string) {
    setFailedImages((prev) => ({ ...prev, [url]: true }));
  }

  return (
    <>
      <section className="brand-hero" aria-labelledby="landing-title">
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-var(--navbar-height))] max-w-7xl flex-col px-4 pb-12 pt-4 sm:px-6 sm:pb-16 lg:px-8">
          <div className="flex justify-end">
            <DisplayControls language={language} darkMode={darkMode} onToggleLanguage={onToggleLanguage} onToggleTheme={onToggleTheme} />
          </div>

          <div className="my-auto grid grid-cols-2 items-center sm:gap-x-8 sm:gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12">
            <img src={jalguruHero} alt="" width={403} height={462} className="brand-hero-mascot w-full max-w-sm justify-self-center sm:row-span-2" fetchPriority="high" />
            <div className="brand-hero-intro pl-2 sm:pl-0 sm:self-end">
              <h1 id="landing-title" className="text-[clamp(2rem,7vw,3.5rem)] font-bold leading-[1.05] tracking-tight text-slate-950 lg:text-[clamp(3.5rem,5vw,4.5rem)] dark:text-white">
                {language === 'hi' ? 'पूछें' : 'Ask'}{' '}
                <span className="block text-sky-800 lg:inline dark:text-sky-300">{language === 'hi' ? 'जलगुरु से' : 'JalGuru'}</span>
              </h1>
              <p className="mt-3 max-w-md text-sm font-medium leading-snug text-slate-800 sm:mt-4 sm:text-xl dark:text-slate-200">
                {language === 'hi' ? 'अपशिष्ट जल उपचार में आपका मार्गदर्शक' : 'Your wastewater treatment wisdom partner'}
              </p>
            </div>

            <div className="brand-hero-actions col-span-2 mx-auto w-full max-w-xl sm:col-span-1 sm:mx-0 sm:self-start">
              <ul className="space-y-3 rounded-2xl bg-white/90 p-4 text-sm font-medium text-slate-900 sm:bg-transparent sm:p-0 sm:text-base dark:bg-slate-900/80 sm:dark:bg-transparent dark:text-slate-100">
                {BENEFITS.map(({ icon: Icon, en, hi }) => (
                  <li key={en} className="flex items-center gap-3">
                    <Icon className="size-5 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
                    {language === 'hi' ? hi : en}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button type="button" onClick={() => onStartDiagnosis()} className="brand-button inline-flex w-full items-center justify-center gap-3 px-7 py-3.5 text-base font-bold sm:w-auto">
                  {language === 'hi' ? 'जलगुरु – मदद पूछें' : 'JAL GURU – Ask for Help'}
                  <ArrowRight className="size-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={onJumpToComics} className="mx-auto cursor-pointer text-sm font-semibold text-sky-800 hover:underline dark:text-sky-300 sm:mx-0">
                  {language === 'hi' ? 'कॉमिक्स देखें' : 'Explore the comics'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="brand-water" />
      </section>

      <AskJalGuruSection language={language} onOpen={onStartDiagnosis} onOpenChat={onOpenChat} />

      <section
        id="how-it-works"
        aria-labelledby="jalguru-guide-title"
        className="scroll-mt-[var(--navbar-height)] bg-white py-12 sm:py-16 dark:bg-slate-950"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <div className="flex max-w-xl items-start gap-4">
              <img src={jalguruAvatar} alt="" width={64} height={64} loading="lazy" className="size-14 shrink-0 rounded-full object-cover ring-4 ring-sky-50 sm:size-16 dark:ring-sky-900/60" />
              <div>
                <h2 id="jalguru-guide-title" className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                  {language === 'hi' ? 'जलगुरु कैसे मदद करता है' : 'How JalGuru helps'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                  {language === 'hi'
                    ? 'बताएँ कि आपके प्लांट में क्या हो रहा है। मैं बताऊँगा कि पहले क्या जाँचें।'
                    : 'Tell me what’s happening at your plant. I’ll help you decide what to check first.'}
                </p>
              </div>
            </div>
            <div className="ml-[4.5rem] border-l border-sky-200 pl-4 sm:ml-0 dark:border-sky-900">
              <img src={superweldWordmark} alt="Superweld Eco-Solutions" width={231} height={63} loading="lazy" className="h-8 w-auto dark:rounded-md dark:bg-white dark:px-1.5" />
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {language === 'hi' ? 'तकनीकी सहायता' : 'Technical support'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-10">
            <div>
              <ol className="space-y-3">
                {WORKFLOW_STEPS.map((step, index) => {
                  const isActive = activeStep === index;
                  const buttonId = `jalguru-step-${step.num}`;
                  const detailId = `${buttonId}-detail`;

                  return (
                    <li key={step.num} className={`rounded-2xl border border-current/10 ${step.color}`}>
                      <h3>
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isActive}
                          aria-controls={detailId}
                          onClick={() => setActiveStep(isActive ? null : index)}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left hover:ring-1 hover:ring-current"
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/80 dark:bg-slate-950/50">
                            <step.icon className="size-5" aria-hidden="true" />
                          </span>
                          <span className="flex-1 text-base font-bold text-slate-950 dark:text-white">{step.title[language]}</span>
                          <ChevronDown className={`size-4 shrink-0 motion-safe:transition-transform ${isActive ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={detailId} hidden={!isActive} className="space-y-2 pb-4 pl-16 pr-4">
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{step.summary[language]}</p>
                        <p className="text-xs font-medium leading-relaxed">{step.spec[language]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <button type="button" onClick={() => onStartDiagnosis()} className="brand-button mt-5 inline-flex w-full items-center justify-center gap-3 px-6 py-3 text-sm font-bold sm:w-auto">
                {language === 'hi' ? 'जलगुरु – मदद पूछें' : 'JAL GURU – Ask for Help'}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm dark:border-sky-900/60 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <h3 className="text-xl font-bold text-slate-950 dark:text-white">
                  {language === 'hi' ? 'स्वस्थ टैंक कैसा दिखता है' : 'What a healthy tank looks like'}
                </h3>
                <div
                  className="inline-flex flex-wrap gap-1 rounded-2xl bg-sky-50 p-1 dark:bg-slate-950"
                  role="group"
                  aria-label={language === 'hi' ? 'टैंक की तुलना' : 'Tank benchmark view'}
                >
                  {(['aeration', 'clarifier'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveBenchmark(key)}
                      aria-pressed={activeBenchmark === key}
                      className="cursor-pointer rounded-full px-3 py-2 text-xs font-semibold text-slate-700 hover:text-sky-800 aria-pressed:bg-white aria-pressed:text-sky-800 aria-pressed:shadow-xs dark:text-slate-300 dark:hover:text-sky-200 dark:aria-pressed:bg-slate-800 dark:aria-pressed:text-sky-200"
                    >
                      {BENCHMARKS[key].tabLabel[language]}
                    </button>
                  ))}
                </div>
              </div>

              <figure>
                {failedImages[currentBenchmark.image] ? (
                  <div className="flex h-52 w-full flex-col items-center justify-center bg-sky-50 p-6 text-center text-sky-900 sm:h-64 dark:bg-sky-950 dark:text-sky-100">
                    <Droplets className="size-8" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold">{currentBenchmark.title[language]}</p>
                  </div>
                ) : (
                  <img
                    src={currentBenchmark.image}
                    alt={currentBenchmark.alt}
                    loading="lazy"
                    onError={() => markImageFailed(currentBenchmark.image)}
                    className="h-52 w-full object-cover sm:h-64"
                  />
                )}
                <figcaption className="flex items-start gap-3 bg-sky-50 p-4 sm:px-5 dark:bg-sky-950/60">
                  <img src={jalguruAvatar} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full object-cover" />
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    <strong className="block text-sky-900 dark:text-sky-100">{language === 'hi' ? 'जलगुरु की सलाह' : 'JalGuru’s tip'}</strong>
                    {currentBenchmark.subtitle[language]}
                  </p>
                </figcaption>
              </figure>

              <dl className="grid grid-cols-3 divide-x divide-sky-100 dark:divide-sky-900/60">
                {currentBenchmark.metrics.map((metric) => (
                  <div key={metric.label.en} className="min-w-0 px-3 py-3 sm:px-5">
                    <dt className="text-xs font-medium text-slate-600 dark:text-slate-300">{metric.label[language]}</dt>
                    <dd className="mt-1 text-sm font-bold text-slate-950 dark:text-white">{metric.value[language]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
