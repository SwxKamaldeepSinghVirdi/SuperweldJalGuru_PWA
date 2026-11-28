import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  Droplets,
  Languages,
  MessageSquareText,
  Mic,
  Moon,
  Send,
  ShieldAlert,
  Sun,
  Volume2
} from 'lucide-react';
import {
  CLARIFIER_IMAGE_URL,
  HEALTHY_TANK_IMAGE_URL,
  HERO_IMAGE_URL
} from '../data/seedKnowledgeBase';
import type { Language } from '../types/jalguru';

interface LandingHeroProps {
  language: Language;
  darkMode: boolean;
  onToggleLanguage: (lang: Language) => void;
  onToggleTheme: () => void;
  onStartDiagnosis: () => void;
  onJumpToComics: () => void;
}

type BenchmarkKey = 'aeration' | 'clarifier';

const WORKFLOW_STEPS = [
  {
    num: '01',
    icon: Mic,
    title: { en: 'Multi-Modal Plant Intake', hi: 'बोलें, लिखें या फोटो भेजें' },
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
    title: { en: 'Deterministic Safety Guardrails', hi: 'अनिवार्य सुरक्षा नियम' },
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
    title: { en: 'Read-Aloud Operator Guide', hi: 'ऑडियो में रिपोर्ट सुनें' },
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
    title: { en: 'Qualified Lead Hand-Off', hi: 'सुपरवेल्ड सेल्स हैंड-ऑफ' },
    summary: {
      en: 'Dispatches plant capacity, lab readings, photos, and calculated doses directly to Superweld engineers.',
      hi: 'टैंक वॉल्यूम (KL), रीडिंग और फोटो के साथ पूरी रिपोर्ट एक क्लिक में सुपरवेल्ड टीम को जाती है।'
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
      en: 'Uniform fine bubbles across every bay with rich chocolate-brown floc and zero sour H2S odor.',
      hi: 'पूरे टैंक में एक समान बारीक बुलबुले, चॉकलेट-भूरा सक्रिय स्लज और बिना किसी बदबू के संचालन।'
    },
    image: HEALTHY_TANK_IMAGE_URL,
    alt: 'Healthy chocolate-brown activated sludge aeration tank',
    metrics: [
      { label: { en: 'Target DO', hi: 'लक्ष्य DO' }, value: { en: '>= 2.0 mg/L', hi: '>= 2.0 mg/L' } },
      { label: { en: 'Operating pH', hi: 'टैंक pH' }, value: { en: '6.8 – 8.0', hi: '6.8 – 8.0' } },
      { label: { en: 'Biomass Tone', hi: 'स्लज रंग' }, value: { en: 'Chocolate Brown', hi: 'चॉकलेट भूरा' } }
    ]
  },
  clarifier: {
    tabLabel: { en: 'Secondary Clarifier', hi: 'सेकेंडरी क्लेरिफायर' },
    title: { en: 'Healthy Clarifier Overflow', hi: 'स्वच्छ क्लेरिफायर ओवरफ्लो' },
    subtitle: {
      en: 'Clear treated supernatant flowing evenly over V-notch weirs with zero floating sludge blanket.',
      hi: 'वी-नॉच वियर से बिना तैरते स्लज या पिन-फ्लॉक के साफ उपचारित पानी का निरंतर प्रवाह।'
    },
    image: CLARIFIER_IMAGE_URL,
    alt: 'Clear effluent overflowing secondary clarifier V-notch weirs',
    metrics: [
      { label: { en: 'SV30 Settling', hi: 'SV30 सेटलिंग' }, value: { en: '150 – 300 mL/L', hi: '150 – 300 mL/L' } },
      { label: { en: 'Outlet NH3-N', hi: 'आउटलेट NH3-N' }, value: { en: '< 5.0 mg/L', hi: '< 5.0 mg/L' } },
      { label: { en: 'Weir Overflow', hi: 'वियर स्थिति' }, value: { en: 'Clear · No Scum', hi: 'साफ · बिना झाग' } }
    ]
  }
};

type HeroPreviewKey = 'aerobic' | 'clarifier';

export const LandingHero: React.FC<LandingHeroProps> = ({
  language,
  darkMode,
  onToggleLanguage,
  onToggleTheme,
  onStartDiagnosis,
  onJumpToComics
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [activeBenchmark, setActiveBenchmark] = useState<BenchmarkKey>('aeration');
  const [heroShowcase, setHeroShowcase] = useState<HeroPreviewKey>('aerobic');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentStep = WORKFLOW_STEPS[activeStep] || WORKFLOW_STEPS[0];
  const currentBenchmark = BENCHMARKS[activeBenchmark];

  function markImageFailed(url: string) {
    setFailedImages((prev) => ({ ...prev, [url]: true }));
  }

  function scrollToSection(sectionId: string) {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const heroMetrics = [
    {
      index: '01',
      value: '11 Faults',
      label: {
        en: 'Odor, foam, settling, ammonia & shock loads',
        hi: 'बदबू, झाग, स्लज, अमोनिया और शॉक लोड'
      },
      action: () => scrollToSection('symptoms')
    },
    {
      index: '02',
      value: '7 Cultures',
      label: {
        en: 'Approved Superweld bio-remediation products',
        hi: 'सुपरवेल्ड नॉलेज बेस द्वारा अनुमोदित डोज'
      },
      action: () => scrollToSection('products')
    },
    {
      index: '03',
      value: 'EN / हिन्दी',
      label: {
        en: 'Voice capture, read-aloud & Hinglish support',
        hi: 'वॉइस इनपुट, ऑडियो रिपोर्ट और हिंग्लिश सपोर्ट'
      },
      action: () => onToggleLanguage(language === 'en' ? 'hi' : 'en')
    },
    {
      index: '04',
      value: '1-Tap Hand-Off',
      label: {
        en: 'Direct WhatsApp & CRM dispatch to Superweld',
        hi: 'सुपरवेल्ड टीम (9818588486) को सीधी रिपोर्ट'
      },
      action: onStartDiagnosis
    }
  ];

  const inputModes = [
    {
      num: '01',
      icon: Mic,
      title: { en: 'Voice (EN / HI)', hi: 'वॉइस (हिंदी/EN)' },
      detail: { en: 'Speak site upset hands-free', hi: 'समस्या बोलकर बताएं' }
    },
    {
      num: '02',
      icon: MessageSquareText,
      title: { en: 'Text & Hinglish', hi: 'टेक्स्ट और हिंग्लिश' },
      detail: { en: '11-fault checklist & notes', hi: 'लिखें या लक्षण चुनें' }
    },
    {
      num: '03',
      icon: Camera,
      title: { en: '1–5 Tank Photos', hi: '1–5 टैंक फोटो' },
      detail: { en: 'Visual foam & sludge scan', hi: 'झाग व स्लज अपलोड' }
    }
  ];

  const heroScenes: Record<
    HeroPreviewKey,
    {
      tab: { en: string; hi: string };
      image: string;
      alt: string;
      eyebrow: { en: string; hi: string };
      headline: { en: string; hi: string };
      specs: Array<{ label: { en: string; hi: string }; value: { en: string; hi: string }; highlight?: boolean }>;
    }
  > = {
    aerobic: {
      tab: { en: 'Aeration Tank', hi: 'एरेशन टैंक' },
      image: HERO_IMAGE_URL,
      alt: 'Modern biological wastewater treatment aeration tank',
      eyebrow: { en: 'Biological STP & ETP Diagnostics', hi: 'जैविक अपशिष्ट जल उपचार' },
      headline: {
        en: 'Built for Residential STPs, Hotels, Hospitals & Industrial ETPs',
        hi: 'घरेलू STP, होटल, अस्पताल और इंडस्ट्रियल ETP के लिए निर्मित'
      },
      specs: [
        { label: { en: 'Plant Scope', hi: 'प्लांट प्रकार' }, value: { en: 'STP · ETP · Grey', hi: 'STP · ETP · ग्रे वाटर' } },
        { label: { en: 'Safety Layer', hi: 'सुरक्षा जांच' }, value: { en: 'DO & pH Guard', hi: 'DO & pH नियम' } },
        { label: { en: 'Dose Engine', hi: 'डोज गणना' }, value: { en: 'KL-Scaled Rate', hi: 'KL आधारित डोज' }, highlight: true }
      ]
    },
    clarifier: {
      tab: { en: 'Clarifier & Weir', hi: 'क्लेरिफायर व वियर' },
      image: CLARIFIER_IMAGE_URL,
      alt: 'Secondary clarifier V-notch weir with clear treated effluent',
      eyebrow: { en: 'Settling & Outlet Compliance', hi: 'सेटलिंग और आउटलेट मानक' },
      headline: {
        en: 'Resolve rising sludge, pin-floc carryover & high outlet ammonia',
        hi: 'तैरता स्लज, पिन-फ्लॉक और आउटलेट अमोनिया समस्या तुरंत हल करें'
      },
      specs: [
        { label: { en: 'Target SV30', hi: 'लक्ष्य SV30' }, value: { en: '150–300 mL/L', hi: '150–300 mL/L' } },
        { label: { en: 'Outlet NH3-N', hi: 'आउटलेट NH3-N' }, value: { en: '< 5.0 mg/L', hi: '< 5.0 mg/L' } },
        { label: { en: 'Recovery Guide', hi: 'उपचार विधि' }, value: { en: 'Ranked Dosing', hi: 'क्रमबद्ध डोज' }, highlight: true }
      ]
    }
  };

  const currentHeroScene = heroScenes[heroShowcase];

  return (
    <>
      <section className="bg-slate-50 dark:bg-slate-950 pt-6 pb-12 sm:pt-9 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Architectural Workspace Bar */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                SUPERWELD · JALGURU
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">/</span>
              <span>
                {language === 'hi'
                  ? 'फर्स्ट-लेवल जैविक अपशिष्ट जल सलाहकार (STP & ETP)'
                  : 'First-Level Biological STP & ETP Diagnostics'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5"
                role="group"
                aria-label="Language selection"
              >
                <button
                  type="button"
                  onClick={() => onToggleLanguage('en')}
                  aria-pressed={language === 'en'}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'en'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLanguage('hi')}
                  aria-pressed={language === 'hi'}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'hi'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {darkMode ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{darkMode ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>

          {/* 12-Column Balanced Hero Split */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left 6 Columns: Authoritative Proposition + CTAs + Framed Intake Bar */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-1">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  <span className="h-px w-6 bg-sky-700 dark:bg-sky-400" aria-hidden="true" />
                  <span>
                    {language === 'hi'
                      ? 'फर्स्ट-लेवल जैविक प्लांट डॉक्टर · JALGURU'
                      : 'First-Level Biological Plant Doctor · JALGURU'}
                  </span>
                </div>

                <h1 className="mt-3.5 font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[50px] leading-[1.06] text-balance">
                  {language === 'hi'
                    ? 'अपने STP और ETP की समस्याएं मिनटों में हल करें'
                    : 'Get your wastewater treatment queries solved instantly'}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  {language === 'hi'
                    ? 'टैंक की बदबू, झाग, काला पानी या हाई अमोनिया के लिए बोलकर, लिखकर या फोटो अपलोड कर तुरंत जांच और सुपरवेल्ड डोजिंग सलाह पाएं।'
                    : 'Describe foul odor, foam, poor settling, or high ammonia by voice, text, or tank photo. Receive a biological cause breakdown, KL-scaled Superweld dosing, and one-tap technical hand-off.'}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onStartDiagnosis}
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{language === 'hi' ? 'प्लांट जांच शुरू करें' : 'Diagnose Your Plant'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToComics}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {language === 'hi' ? 'जलगुरु कॉमिक्स पढ़ें' : 'Read Jalguru Comics'}
                  </button>
                </div>
              </div>

              {/* Framed 3-Mode Field Capture Bar anchored to Split Bottom */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-2.5">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {language === 'hi'
                      ? 'तुरंत जांच शुरू करने के 3 आसान तरीके'
                      : 'Three ways to capture a site upset'}
                  </p>
                  <button
                    type="button"
                    onClick={onStartDiagnosis}
                    className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {language === 'hi' ? 'प्लांट डॉक्टर खोलें ->' : 'Launch Tool ->'}
                  </button>
                </div>

                <div className="grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                  {inputModes.map((mode) => {
                    const ModeIcon = mode.icon;
                    return (
                      <button
                        key={mode.title.en}
                        type="button"
                        onClick={onStartDiagnosis}
                        className="group flex items-start gap-2.5 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                      >
                        <ModeIcon
                          className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400 transition-transform group-hover:scale-105"
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 whitespace-nowrap">
                            {mode.title[language]}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                            {mode.detail[language]}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 6 Columns: Interactive Facility Console Frame + Calibration Spec Footer */}
            <div className="lg:col-span-6 flex">
              <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {/* Instrument Frame Top Bar */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
                  <span className="font-mono-tabular text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {language === 'hi' ? 'फील्ड दृश्य मानक' : 'FIELD DIAGNOSTIC SCOPE'}
                  </span>
                  <div
                    className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-0.5 shrink-0"
                    role="group"
                    aria-label="Hero tank scene switcher"
                  >
                    {(['aerobic', 'clarifier'] as const).map((key) => {
                      const active = heroShowcase === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setHeroShowcase(key)}
                          aria-pressed={active}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {heroScenes[key].tab[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Edge-to-Edge Tank Photography */}
                <div className="relative flex-1 min-h-[250px] sm:min-h-[290px] overflow-hidden bg-slate-200 dark:bg-slate-950">
                  {failedImages[currentHeroScene.image] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-900 via-slate-900 to-slate-950 p-6 text-center text-white">
                      <Droplets className="h-8 w-8 text-sky-400" aria-hidden="true" />
                      <p className="mt-2 font-display text-base font-semibold">
                        {currentHeroScene.eyebrow[language]}
                      </p>
                    </div>
                  ) : (
                    <img
                      src={currentHeroScene.image}
                      alt={currentHeroScene.alt}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(currentHeroScene.image)}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent px-5 pt-14 pb-4 text-white">
                    <p className="text-xs font-semibold text-sky-300">
                      {currentHeroScene.eyebrow[language]}
                    </p>
                    <p className="mt-1 font-display text-base sm:text-lg font-bold text-white leading-snug">
                      {currentHeroScene.headline[language]}
                    </p>
                  </div>
                </div>

                {/* Integrated Calibration Parameter Strip */}
                <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  {currentHeroScene.specs.map((spec, idx) => (
                    <div key={idx} className="px-4 py-3.5">
                      <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                        {spec.label[language]}
                      </dt>
                      <dd
                        className={`mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold truncate ${
                          spec.highlight
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {spec.value[language]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Full-Width Framed 4-Column Capability Strip */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {heroMetrics.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={item.action}
                className="group flex flex-col justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    {item.index}
                  </span>
                  {item.index === '03' ? (
                    <Languages
                      className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 transition-colors group-hover:text-sky-700 dark:group-hover:text-sky-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowRight
                      className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-700 dark:group-hover:text-sky-400"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="mt-2">
                  <p className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.label[language]}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 01. How JALGURU Works on Site — Interactive 4-Step Protocol & Visual Tank Benchmark Inspector */}
      <section
        id="how-it-works"
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                {language === 'hi' ? '01. प्लांट डॉक्टर कैसे काम करता है' : '01. How JALGURU Works on Site'}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
                {language === 'hi'
                  ? 'फर्स्ट-लेवल निदान और स्वस्थ टैंक के दृश्य मानक'
                  : 'Structured troubleshooting paired with real tank visual benchmarks'}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {language === 'hi'
                  ? 'साइट से लक्षण दर्ज करने से लेकर सुरक्षा जांच, ऑडियो सलाह और सुपरवेल्ड इंजीनियर तक रिपोर्ट भेजने की पूरी चार-चरणीय प्रक्रिया।'
                  : 'Four calibrated stages take your operator from tank upset observation to verified biological action and technical engineering review.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onStartDiagnosis}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{language === 'hi' ? 'लाइव प्लांट डॉक्टर आज़माएं' : 'Try Interactive Plant Doctor'}</span>
              <ArrowRight className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
            </button>
          </div>

          {/* Balanced 12-Column Interactive Split */}
          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left 6 Columns: 4-Stage Interactive Field Protocol */}
            <div className="lg:col-span-6 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
              <div className="flex-1 flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
                {WORKFLOW_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = activeStep === idx;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      aria-expanded={isActive}
                      className={`flex-1 w-full text-left px-5 py-4 transition-colors duration-150 cursor-pointer flex items-start gap-3.5 ${
                        isActive
                          ? 'bg-white dark:bg-slate-900'
                          : 'hover:bg-white/70 dark:hover:bg-slate-900/60'
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-mono-tabular font-semibold transition-colors ${
                          isActive
                            ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-600'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {step.num}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {step.title[language]}
                          </h3>
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive
                                ? 'text-sky-700 dark:text-sky-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                            aria-hidden="true"
                          />
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {step.summary[language]}
                        </p>

                        {isActive && (
                          <p className="mt-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                            {step.spec[language]}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                    {currentStep.num}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{currentStep.title[language]}</span>
                </p>
                <button
                  type="button"
                  onClick={onStartDiagnosis}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{language === 'hi' ? 'इस चरण को प्लांट डॉक्टर में खोलें' : 'Open in Plant Doctor'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right 6 Columns: Visual Tank Benchmark Inspector */}
            <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 truncate">
                    {language === 'hi' ? 'लाइव टैंक तुलना मानक' : 'Visual Tank Benchmarks'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {language === 'hi'
                      ? 'स्वस्थ टैंक अवस्था से तुलना करें'
                      : 'Compare color, foam & weir clarity'}
                  </p>
                </div>

                <div
                  className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 shrink-0"
                  role="group"
                  aria-label="Tank benchmark view"
                >
                  {(['aeration', 'clarifier'] as const).map((key) => {
                    const active = activeBenchmark === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveBenchmark(key)}
                        aria-pressed={active}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {BENCHMARKS[key].tabLabel[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Edge-to-Edge Tank Reference Stage */}
              <div className="relative h-[250px] sm:h-[275px] w-full overflow-hidden bg-slate-200 dark:bg-slate-900">
                {failedImages[currentBenchmark.image] ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-6 text-center text-white">
                    <Droplets className="h-8 w-8 text-sky-400" aria-hidden="true" />
                    <p className="mt-2 font-display text-sm font-semibold">{currentBenchmark.title[language]}</p>
                  </div>
                ) : (
                  <img
                    src={currentBenchmark.image}
                    alt={currentBenchmark.alt}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(currentBenchmark.image)}
                    className="h-full w-full object-cover transition-opacity duration-200"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent pt-12 px-5 pb-4 text-white">
                  <p className="text-xs font-semibold text-emerald-200">
                    {currentBenchmark.tabLabel[language]}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{language === 'hi' ? 'स्वस्थ लक्ष्य अवस्था' : 'Healthy Target Reference'}</span>
                  </p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-white">
                    {currentBenchmark.title[language]}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-100 max-w-lg">
                    {currentBenchmark.subtitle[language]}
                  </p>
                </div>
              </div>

              {/* 3-Column Tabular Calibration Parameters */}
              <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {currentBenchmark.metrics.map((metric, mIdx) => (
                  <div key={mIdx} className="px-4 py-3">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                      {metric.label[language]}
                    </dt>
                    <dd className="mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {metric.value[language]}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Quick Visual Switcher Thumbnails */}
              <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {(['aeration', 'clarifier'] as const).map((key) => {
                  const item = BENCHMARKS[key];
                  const isSelected = activeBenchmark === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveBenchmark(key)}
                      aria-pressed={isSelected}
                      className={`flex items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900'
                          : 'bg-slate-50/70 dark:bg-slate-950 hover:bg-white dark:hover:bg-slate-900/70'
                      }`}
                    >
                      <div className="h-9 w-12 shrink-0 overflow-hidden rounded-md bg-slate-200 dark:bg-slate-800">
                        {!failedImages[item.image] && (
                          <img
                            src={item.image}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(item.image)}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold truncate ${
                            isSelected
                              ? 'text-sky-700 dark:text-sky-400'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {item.tabLabel[language]}
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.metrics[0].value[language]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
