import type {
  DiagnosisInput,
  DiagnosisReport,
  KnowledgeBasePayload,
  Language,
  LeadFormInput,
  PlantReadings,
  ProblemItem,
  ProductItem,
  QuestionBankItem,
  QuestionBankMatch,
  RecommendedProductOutput,
  SafetyWarning
} from '../types/jalguru';

export const MANDATORY_DISCLAIMER: Record<Language, string> = {
  en: 'Indicative first-level guide only. Final product selection and exact dosing must be confirmed by the Superweld technical team after reviewing plant conditions.',
  hi: 'यह केवल एक प्रारंभिक मार्गदर्शन है। अंतिम उत्पाद चयन और सटीक डोजिंग की पुष्टि प्लांट की स्थिति देखने के बाद सुपरवेल्ड की तकनीकी टीम द्वारा की जाएगी।'
};

export function evaluateSafetyWarnings(readings: PlantReadings): SafetyWarning[] {
  const warnings: SafetyWarning[] = [];

  if (typeof readings.doMgL === 'number' && !Number.isNaN(readings.doMgL)) {
    if (readings.doMgL < 1.5) {
      warnings.push({
        code: 'LOW_DO',
        severity: 'critical',
        title: {
          en: 'Critical Low Dissolved Oxygen (DO < 1.5 mg/L)',
          hi: 'गंभीर रूप से कम घुलित ऑक्सीजन (DO < 1.5 mg/L)'
        },
        message: {
          en: 'Aerobic bacteria cannot survive or oxidize BOD/ammonia below 1.5 mg/L DO. Inspect blowers, headers, and diffusers immediately before dosing cultures.',
          hi: '1.5 mg/L से कम DO पर एरोबिक बैक्टीरिया जीवित नहीं रह सकते। कल्चर डालने से पहले ब्लोअर और डिफ्यूजर तुरंत जांचें।'
        },
        parameterValue: `${readings.doMgL.toFixed(1)} mg/L`
      });
    } else if (readings.doMgL > 6.5) {
      warnings.push({
        code: 'HIGH_DO_SHOCK',
        severity: 'warning',
        title: {
          en: 'Unusually High DO (> 6.5 mg/L) — Possible Biomass Stress',
          hi: 'असामान्य रूप से अधिक DO (> 6.5 mg/L) — बायोमास तनाव संभव'
        },
        message: {
          en: 'Very high DO can indicate low/dead biomass (bacteria stopped respiring after toxic shock) or excessive over-aeration shearing flocs.',
          hi: 'बहुत अधिक DO इस बात का संकेत हो सकता है कि केमिकल शॉक से बैक्टीरिया ऑक्सीजन नहीं ले रहे हैं या अधिक हवा से फ्लॉक टूट रहे हैं।'
        },
        parameterValue: `${readings.doMgL.toFixed(1)} mg/L`
      });
    }
  }

  if (typeof readings.ph === 'number' && !Number.isNaN(readings.ph)) {
    if (readings.ph < 6.5 || readings.ph > 8.5) {
      warnings.push({
        code: 'PH_OUT_OF_RANGE',
        severity: 'critical',
        title: {
          en: 'pH Outside Biological Range (6.5 – 8.5)',
          hi: 'pH जैविक सीमा (6.5 – 8.5) से बाहर'
        },
        message: {
          en: 'Biological treatment and nitrification are inhibited outside pH 6.5–8.5. Neutralize pH in the equalization tank before dosing microbial cultures.',
          hi: '6.5–8.5 pH के बाहर बैक्टीरिया और नाइट्रिफिकेशन रुक जाते हैं। माइक्रोबियल कल्चर डालने से पहले इक्वलाइजेशन टैंक में pH संतुलित करें।'
        },
        parameterValue: `pH ${readings.ph.toFixed(1)}`
      });
    }
  }

  if (typeof readings.ammoniaMgL === 'number' && !Number.isNaN(readings.ammoniaMgL) && readings.ammoniaMgL > 5) {
    warnings.push({
      code: 'HIGH_AMMONIA',
      severity: 'warning',
      title: {
        en: 'Elevated Outlet Ammonia-N (> 5 mg/L)',
        hi: 'आउटलेट अमोनिया-N अधिक (> 5 mg/L)'
      },
      message: {
        en: 'High NH3-N indicates incomplete nitrification. Maintain DO >= 2.5 mg/L, check alkalinity, and avoid excess sludge wasting.',
        hi: 'अधिक NH3-N अधूरे नाइट्रिफिकेशन को दर्शाता है। DO >= 2.5 mg/L रखें, क्षारीयता जांचें और अधिक स्लज न निकालें।'
      },
      parameterValue: `${readings.ammoniaMgL.toFixed(1)} mg/L`
    });
  }

  if (typeof readings.sv30MlL === 'number' && !Number.isNaN(readings.sv30MlL) && readings.sv30MlL > 450) {
    warnings.push({
      code: 'HIGH_SV30',
      severity: 'warning',
      title: {
        en: 'Poor Sludge Settling (SV30 > 450 mL/L)',
        hi: 'खराब स्लज सेटलिंग (SV30 > 450 mL/L)'
      },
      message: {
        en: 'High SV30 signals filamentous bulking or young dispersed sludge at risk of washing over the clarifier weir.',
        hi: 'अधिक SV30 फिलामेंटस बल्किंग का संकेत है, जिससे स्लज क्लेरिफायर से बाहर बह सकता है।'
      },
      parameterValue: `${readings.sv30MlL} mL/L`
    });
  }

  if (typeof readings.mlssMgL === 'number' && !Number.isNaN(readings.mlssMgL)) {
    if (readings.mlssMgL < 1200) {
      warnings.push({
        code: 'LOW_MLSS',
        severity: 'warning',
        title: {
          en: 'Low MLSS Biomass (< 1,200 mg/L)',
          hi: 'कम MLSS बायोमास (< 1,200 mg/L)'
        },
        message: {
          en: 'Insufficient microbial biomass to handle incoming organic load. Stop sludge wasting and re-seed.',
          hi: 'आने वाले लोड को संभालने के लिए बायोमास कम है। स्लज वेस्टेज रोकें और नया कल्चर जोड़ें।'
        },
        parameterValue: `${readings.mlssMgL} mg/L`
      });
    } else if (readings.mlssMgL > 5500) {
      warnings.push({
        code: 'HIGH_MLSS',
        severity: 'warning',
        title: {
          en: 'Excessive MLSS (> 5,500 mg/L)',
          hi: 'अत्यधिक MLSS (> 5,500 mg/L)'
        },
        message: {
          en: 'Over-aged sludge increases oxygen demand and promotes brown Nocardia foam or clarifier blanketing. Resume controlled wasting.',
          hi: 'अधिक पुराने स्लज से ऑक्सीजन की मांग बढ़ती है और भूरा झाग बनता है। नियंत्रित स्लज वेस्टेज करें।'
        },
        parameterValue: `${readings.mlssMgL} mg/L`
      });
    }
  }

  return warnings;
}

export function calculateProductDose(product: ProductItem, tankVolumeKL: number): string {
  const safeVolume = Number.isFinite(tankVolumeKL) && tankVolumeKL > 0 ? tankVolumeKL : 50;
  const minTotal = Math.round(product.dosingRule.minPerKL * safeVolume);
  const maxTotal = Math.round(product.dosingRule.maxPerKL * safeVolume);
  const unit = product.dosingRule.unit;

  if (unit === 'g' && maxTotal >= 1000) {
    const minKg = (minTotal / 1000).toFixed(2).replace(/\.00$/, '');
    const maxKg = (maxTotal / 1000).toFixed(2).replace(/\.00$/, '');
    return `${minKg} – ${maxKg} kg (${safeVolume} KL tank)`;
  }

  if (unit === 'mL' && maxTotal >= 1000) {
    const minL = (minTotal / 1000).toFixed(2).replace(/\.00$/, '');
    const maxL = (maxTotal / 1000).toFixed(2).replace(/\.00$/, '');
    return `${minL} – ${maxL} L (${safeVolume} KL tank)`;
  }

  return `${minTotal} – ${maxTotal} ${unit} (${safeVolume} KL tank)`;
}

export function matchProblemsFromInput(
  input: DiagnosisInput,
  problems: ProblemItem[]
): ProblemItem[] {
  const published = problems.filter((p) => p.published);
  const scores = new Map<string, number>();

  for (const p of published) {
    let score = 0;
    if (input.selectedSymptomIds.includes(p.id) || input.selectedSymptomIds.includes(p.slug)) {
      score += 100;
    }

    const combinedText = `${input.descriptionText || ''} ${input.voiceTranscript || ''}`.toLowerCase();
    if (combinedText.trim().length > 0) {
      for (const kw of p.keywords) {
        if (combinedText.includes(kw.toLowerCase())) {
          score += 25;
        }
      }
    }

    // Readings-driven automatic inferences
    if (typeof input.readings.doMgL === 'number' && input.readings.doMgL < 1.5) {
      if (p.slug === 'rotten-egg-smell' || p.slug === 'black-tank-water') score += 30;
    }
    if (typeof input.readings.ammoniaMgL === 'number' && input.readings.ammoniaMgL > 5) {
      if (p.slug === 'high-ammonia') score += 45;
    }
    if (typeof input.readings.sv30MlL === 'number' && input.readings.sv30MlL > 450) {
      if (p.slug === 'sludge-not-settling') score += 40;
    }
    if (typeof input.readings.ph === 'number' && (input.readings.ph < 6.5 || input.readings.ph > 8.5)) {
      if (p.slug === 'shock-toxic-load') score += 35;
    }
    if (typeof input.readings.mlssMgL === 'number' && input.readings.mlssMgL < 1000) {
      if (p.slug === 'new-plant-startup' || p.slug === 'white-foam') score += 25;
    }

    if (score > 0) {
      scores.set(p.id, score);
    }
  }

  return published
    .filter((p) => (scores.get(p.id) ?? 0) > 0)
    .sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0));
}

export function buildMissingReadingQuestions(readings: PlantReadings, lang: Language): string[] {
  const questions: string[] = [];
  if (readings.doMgL === null || readings.doMgL === undefined) {
    questions.push(
      lang === 'hi'
        ? 'आपके एरेशन टैंक में घुलित ऑक्सीजन (DO mg/L) की रीडिंग क्या है?'
        : 'What is your current Dissolved Oxygen (DO) reading in the aeration tank (mg/L)?'
    );
  }
  if (readings.ph === null || readings.ph === undefined) {
    questions.push(
      lang === 'hi'
        ? 'इनलेट या एरेशन टैंक का pH कितना आ रहा है?'
        : 'What is the current pH of the aeration tank or equalization inlet?'
    );
  }
  if (readings.ammoniaMgL === null || readings.ammoniaMgL === undefined) {
    questions.push(
      lang === 'hi'
        ? 'क्या आपने आउटलेट अमोनिया-N (mg/L) या SV30 टेस्ट किया है?'
        : 'Have you measured outlet Ammonia-N (mg/L) or a 30-minute settling test (SV30)?'
    );
  }
  return questions;
}

export function matchQuestionBankSolutions(
  input: DiagnosisInput,
  questionBank: QuestionBankItem[] = []
): QuestionBankMatch[] {
  const published = questionBank.filter((q) => q.published);
  if (published.length === 0) return [];

  const guided = input.guidedAnswers || {};
  const customTexts = Object.values(guided)
    .map((ans) => ans.customText || '')
    .filter(Boolean);
  const combinedText = `${input.descriptionText || ''} ${input.voiceTranscript || ''} ${customTexts.join(' ')}`.toLowerCase();

  const matches: QuestionBankMatch[] = [];
  for (const item of published) {
    if (item.plantTypes.length > 0 && !item.plantTypes.includes(input.plantType)) {
      continue;
    }

    const answer = guided[item.questionKey];
    let matchedOpt = answer
      ? item.options.find((opt) => opt.id === answer.optionId)
      : undefined;

    if (!matchedOpt && combinedText.trim() && item.triggerKeywords.some((kw) => combinedText.includes(kw.toLowerCase()))) {
      matchedOpt = item.options[0];
    }

    if (matchedOpt) {
      matches.push({
        questionId: item.id,
        question: item.question,
        matchedOptionLabel: matchedOpt.label,
        solutionSummary: matchedOpt.solutionSummary,
        troubleshootingSteps: matchedOpt.troubleshootingSteps,
        mappedProblemIds: matchedOpt.mappedProblemIds,
        mappedProductIds: matchedOpt.mappedProductIds
      });
    }
  }

  return matches;
}

export function runRuleBasedDiagnosis(
  input: DiagnosisInput,
  kb: KnowledgeBasePayload
): DiagnosisReport {
  const lang = input.language;
  const matchedSolutions = matchQuestionBankSolutions(input, kb.questionBank || []);
  const qbProblemIds = matchedSolutions.flatMap((m) => m.mappedProblemIds);
  const enrichedInput: DiagnosisInput = {
    ...input,
    selectedSymptomIds: Array.from(new Set([...(input.selectedSymptomIds || []), ...qbProblemIds]))
  };
  const matchedProblems = matchProblemsFromInput(enrichedInput, kb.problems);
  const safetyWarnings = evaluateSafetyWarnings(input.readings);
  const clarifyingQuestions = buildMissingReadingQuestions(input.readings, lang);
  const publishedProducts = kb.products.filter((pr) => pr.published);

  if (matchedProblems.length === 0) {
    return {
      id: `diag-${Date.now()}`,
      createdAt: new Date().toISOString(),
      source: 'rule_engine',
      language: lang,
      primaryDiagnosis:
        lang === 'hi'
          ? 'अधिक जानकारी आवश्यक है — कृपया लक्षण चुनें या समस्या लिखें'
          : 'More symptom details needed for a confident first-level match',
      likelyCauses: [
        lang === 'hi'
          ? 'दी गई जानकारी हमारी वर्तमान नॉलेज बेस से स्पष्ट रूप से मेल नहीं खाती।'
          : 'The inputs provided did not clearly match the published symptom library.'
      ],
      whyItHappens:
        lang === 'hi'
          ? 'सटीक जैविक निदान के लिए कृपया टैंक की बदबू, झाग का रंग, स्लज सेटलिंग या DO/pH रीडिंग साझा करें, या सीधे सुपरवेल्ड तकनीकी टीम से जुड़ें।'
          : 'To pinpoint the biological upset accurately, please select observed symptoms, share DO/pH readings, or connect directly with the Superweld technical team.',
      safetyWarnings,
      recommendedProducts: [],
      checksToday: [
        lang === 'hi'
          ? 'एरेशन टैंक में DO, pH और 30 मिनट का SV30 सेटलिंग टेस्ट नोट करें।'
          : 'Record Dissolved Oxygen (DO), pH, and a 30-minute SV30 settling jar test.'
      ],
      clarifyingQuestions,
      routeToTechnicalTeam: true,
      routingReason:
        lang === 'hi'
          ? 'अपर्याप्त लक्षण जानकारी — सुपरवेल्ड तकनीकी टीम से सीधा परामर्श अनुशंसित।'
          : 'Insufficient symptom data or outside standard checklist — direct review by Superweld technical team recommended.',
      disclaimer: MANDATORY_DISCLAIMER[lang]
    };
  }

  const topProblem = matchedProblems[0];
  const secondaryProblems = matchedProblems.slice(1, 3);

  const productScores = new Map<string, { score: number; reason: string; priority: number }>();

  matchedProblems.slice(0, 3).forEach((prob, probIdx) => {
    const probWeight = probIdx === 0 ? 100 : probIdx === 1 ? 50 : 25;
    prob.mappedProducts.forEach((mp) => {
      const prod = publishedProducts.find((pr) => pr.id === mp.productId);
      if (!prod) return;
      // Slight boost if product explicitly targets the user's plantType
      const plantMatchBoost = prod.applicationAreas.includes(input.plantType) ? 15 : 0;
      const total = probWeight + (4 - mp.priority) * 15 + plantMatchBoost;
      const existing = productScores.get(prod.id);
      if (!existing || total > existing.score) {
        productScores.set(prod.id, {
          score: total,
          reason: mp.rationale[lang],
          priority: existing ? Math.min(existing.priority, mp.priority) : mp.priority
        });
      }
    });
  });

  matchedSolutions.forEach((sol) => {
    sol.mappedProductIds.forEach((prodId, idx) => {
      const prod = publishedProducts.find((pr) => pr.id === prodId);
      if (!prod) return;
      const plantMatchBoost = prod.applicationAreas.includes(input.plantType) ? 15 : 0;
      const total = 85 + (3 - idx) * 10 + plantMatchBoost;
      const existing = productScores.get(prod.id);
      if (!existing || total > existing.score) {
        productScores.set(prod.id, {
          score: total,
          reason: sol.solutionSummary[lang],
          priority: existing ? Math.min(existing.priority, idx + 1) : idx + 1
        });
      }
    });
  });

  const rankedProducts: RecommendedProductOutput[] = Array.from(productScores.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 3)
    .map(([prodId, meta], idx) => {
      const prod = publishedProducts.find((p) => p.id === prodId)!;
      return {
        productId: prod.id,
        productName: prod.name,
        priority: idx + 1,
        category: prod.category,
        reason: meta.reason,
        calculatedDoseRange: calculateProductDose(prod, input.tankVolumeKL),
        dosingSchedule: prod.dosingRule[lang === 'hi' ? 'scheduleHi' : 'scheduleEn'],
        usageSteps: prod.usageSteps[lang],
        precautions: prod.precautions[lang],
        composition: prod.composition[lang],
        whatItDoes: prod.whatItDoes[lang],
        datasheetUrl: prod.datasheetUrl,
        imageUrl: prod.imageUrl
      };
    });

  const combinedTitle =
    secondaryProblems.length > 0
      ? `${topProblem.name[lang]} (+ ${secondaryProblems.map((s) => s.name[lang]).join(', ')})`
      : topProblem.name[lang];

  const likelyCauses = Array.from(
    new Set([
      ...topProblem.likelyCauses[lang],
      ...secondaryProblems.flatMap((s) => s.likelyCauses[lang].slice(0, 1))
    ])
  ).slice(0, 5);

  const checksToday = Array.from(
    new Set([
      ...matchedSolutions.flatMap((m) => m.troubleshootingSteps[lang]),
      ...topProblem.checksToday[lang],
      ...secondaryProblems.flatMap((s) => s.checksToday[lang].slice(0, 1))
    ])
  ).slice(0, 6);

  return {
    id: `diag-${Date.now()}`,
    createdAt: new Date().toISOString(),
    source: 'rule_engine',
    language: lang,
    primaryDiagnosis: combinedTitle,
    likelyCauses,
    whyItHappens: topProblem.whyItHappens[lang],
    safetyWarnings,
    recommendedProducts: rankedProducts,
    checksToday,
    clarifyingQuestions,
    matchedSolutions: matchedSolutions.length > 0 ? matchedSolutions : undefined,
    routeToTechnicalTeam: safetyWarnings.some((w) => w.severity === 'critical'),
    routingReason: safetyWarnings.some((w) => w.severity === 'critical')
      ? lang === 'hi'
        ? 'गंभीर DO या pH चेतावनी पाई गई — कृपया सुपरवेल्ड तकनीकी टीम से पुष्टि करें।'
        : 'Critical DO or pH parameter alert detected — confirm recovery sequence with Superweld technical team.'
      : undefined,
    disclaimer: MANDATORY_DISCLAIMER[lang]
  };
}

export function validateLeadForm(form: LeadFormInput): { valid: boolean; errors: Partial<Record<keyof LeadFormInput, string>> } {
  const errors: Partial<Record<keyof LeadFormInput, string>> = {};

  const rawPhone = (form.phone || '').trim();
  const rawEmail = (form.email || '').trim();
  const digits = rawPhone.replace(/\D/g, '');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!rawPhone && !rawEmail) {
    errors.phone = 'Please provide a phone number and/or email address.';
    errors.email = 'Please provide a phone number and/or email address.';
  } else {
    if (rawPhone && (digits.length < 10 || digits.length > 15)) {
      errors.phone = 'Enter a valid 10-digit mobile or WhatsApp number.';
    }
    if (rawEmail && !emailRegex.test(rawEmail)) {
      errors.email = 'Enter a valid email address.';
    }
  }

  if (!form.consentGiven) {
    errors.consentGiven = 'Consent is required under India DPDP Act to store your report and contact you.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function buildWhatsAppUrl(params: {
  plantType: string;
  tankVolumeKL: number;
  report: DiagnosisReport;
  lead?: Partial<LeadFormInput>;
  salesPhone?: string;
}): string {
  const targetPhone = params.salesPhone || '919818588486';
  const lines = [
    '*JALGURU — Superweld Plant Doctor Report*',
    params.lead?.name ? `Contact: ${params.lead.name} (${params.lead.company || ''})` : null,
    params.lead?.city ? `City: ${params.lead.city} | Phone: ${params.lead.phone || ''}` : null,
    `Plant: ${params.plantType.replace('_', ' ').toUpperCase()} | Volume: ${params.tankVolumeKL} KL`,
    `Diagnosis: ${params.report.primaryDiagnosis}`,
    params.report.safetyWarnings.length > 0
      ? `Alerts: ${params.report.safetyWarnings.map((w) => `${w.title.en} (${w.parameterValue})`).join('; ')}`
      : null,
    params.report.recommendedProducts.length > 0
      ? `Recommended: ${params.report.recommendedProducts
          .map((p) => `${p.productName} [${p.calculatedDoseRange}]`)
          .join(', ')}`
      : null,
    'Please share technical confirmation and commercial offer.'
  ].filter(Boolean);

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function normalizePhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits;
}

export function validatePhoneSignup(params: {
  mode: 'signup' | 'login';
  phone: string;
  name?: string;
  company?: string;
  city?: string;
  consentGiven?: boolean;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const digits = normalizePhone(params.phone);
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (params.mode === 'signup') {
    if (!params.name || params.name.trim().length < 2) {
      errors.name = 'Enter your full name (min 2 characters).';
    }
    if (!params.company || params.company.trim().length < 2) {
      errors.company = 'Enter your company, society, or plant name.';
    }
    if (!params.city || params.city.trim().length < 2) {
      errors.city = 'Enter your city or industrial area.';
    }
    if (!params.consentGiven) {
      errors.consentGiven = 'Consent is required under India DPDP Act to register.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function filterProductsCatalogue(
  products: ProductItem[],
  options: {
    plantType?: 'all' | ProductItem['applicationAreas'][number];
    formUnit?: 'all' | 'g' | 'mL';
    searchQuery?: string;
  }
): ProductItem[] {
  const { plantType = 'all', formUnit = 'all', searchQuery = '' } = options;
  const query = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    if (!product.published) return false;
    if (plantType !== 'all' && !product.applicationAreas.includes(plantType)) {
      return false;
    }
    if (formUnit !== 'all' && product.dosingRule.unit !== formUnit) {
      return false;
    }
    if (!query) return true;

    const haystack = [
      product.name,
      product.category,
      product.whatItDoes.en,
      product.whatItDoes.hi,
      product.composition.en,
      product.composition.hi,
      product.dosingRule.scheduleEn,
      product.dosingRule.scheduleHi
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function getProblemsSolvedByProduct(
  productId: string,
  problems: ProblemItem[]
): ProblemItem[] {
  return problems.filter(
    (prob) =>
      prob.published &&
      prob.mappedProducts.some((mapping) => mapping.productId === productId)
  );
}

export function buildProductQuoteWhatsAppUrl(params: {
  product: ProductItem;
  tankVolumeKL?: number;
  plantType: string;
  language: Language;
  salesPhone?: string;
}): string {
  const targetPhone = params.salesPhone || '919818588486';
  const plantLabel =
    params.plantType === 'all'
      ? 'STP / ETP'
      : params.plantType.replace('_', ' ').toUpperCase();
  const hasVolume = typeof params.tankVolumeKL === 'number' && Number.isFinite(params.tankVolumeKL) && params.tankVolumeKL > 0;
  const calculatedDose = hasVolume
    ? calculateProductDose(params.product, params.tankVolumeKL!)
    : `${params.product.dosingRule.minPerKL}–${params.product.dosingRule.maxPerKL} ${params.product.dosingRule.unit}/KL`;

  const lines = [
    `*JALGURU — Superweld Product Inquiry (${params.product.name})*`,
    `Product: ${params.product.name} (${params.product.category})`,
    `Plant Type: ${plantLabel}`,
    hasVolume ? `Estimated Tank Volume: ${params.tankVolumeKL} KL` : null,
    hasVolume ? `Indicative Dose Range: ${calculatedDose}` : `Standard Rate: ${calculatedDose}`,
    `Schedule: ${params.product.dosingRule[params.language === 'hi' ? 'scheduleHi' : 'scheduleEn']}`,
    'Please share commercial offer, pack sizes, and technical dosing confirmation.'
  ].filter(Boolean);

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export type ProblemCategoryFilter = 'all' | 'odor_foam' | 'settling' | 'compliance';

export function getProblemCategoryGroup(
  prob: ProblemItem
): Exclude<ProblemCategoryFilter, 'all'> {
  const hay = `${prob.id} ${prob.slug}`.toLowerCase();
  if (/smell|foam|black|oil|grease/.test(hay)) {
    return 'odor_foam';
  }
  if (/settl|float|start/.test(hay)) {
    return 'settling';
  }
  return 'compliance';
}

export function filterProblemsByCategory(
  problems: ProblemItem[],
  group: ProblemCategoryFilter
): ProblemItem[] {
  const published = problems.filter((p) => p.published);
  if (group === 'all') return published;
  return published.filter((p) => getProblemCategoryGroup(p) === group);
}

export function getRecommendedProductsForProblem(
  problem: ProblemItem,
  products: ProductItem[]
): Array<{
  product: ProductItem;
  priority: number;
  rationale: { en: string; hi: string };
}> {
  return [...problem.mappedProducts]
    .sort((a, b) => a.priority - b.priority)
    .map((mapping) => {
      const product = products.find((p) => p.published && p.id === mapping.productId);
      if (!product) return null;
      return {
        product,
        priority: mapping.priority,
        rationale: mapping.rationale
      };
    })
    .filter(
      (
        item
      ): item is {
        product: ProductItem;
        priority: number;
        rationale: { en: string; hi: string };
      } => item !== null
    );
}

