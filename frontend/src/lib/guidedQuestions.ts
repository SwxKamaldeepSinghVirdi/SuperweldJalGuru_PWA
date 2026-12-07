import type { GuidedAnswerContext, GuidedAnswerValue, GuidedQuestion, Language } from '../types/jalguru';

function hasSymptomOrProblem(
  ctx: GuidedAnswerContext,
  symptomIds: string[],
  problemOptionIds: string[]
): boolean {
  const hasSymptom = symptomIds.some((id) => ctx.selectedSymptomIds.includes(id));
  const selectedProblem = ctx.guidedAnswers.primary_problem?.optionId || '';
  return hasSymptom || problemOptionIds.includes(selectedProblem);
}

function getSelectedSector(ctx: GuidedAnswerContext): string {
  return (
    ctx.guidedAnswers.industry_sector_etp?.optionId ||
    ctx.guidedAnswers.industry_sector_commercial?.optionId ||
    ctx.guidedAnswers.industry_sector_domestic?.optionId ||
    ''
  );
}

export const GUIDED_QUESTIONS: GuidedQuestion[] = [
  {
    id: 'industry_sector_etp',
    title: { en: 'Which industry sector is this ETP serving?', hi: 'यह ETP किस उद्योग क्षेत्र के लिए है?' },
    helpText: {
      en: 'Different industries have distinct COD, TDS, oil/grease, and chemical profiles.',
      hi: 'हर उद्योग में COD, TDS, तेल/ग्रीस और केमिकल लोड अलग होता है।'
    },
    allowCustom: true,
    condition: (ctx) => ctx.plantType === 'industrial_etp',
    options: [
      { id: 'dairy_food', label: { en: 'Dairy, Food & Beverage', hi: 'डेयरी, फूड और बेवरेज' } },
      { id: 'pharma_chemical', label: { en: 'Pharma & Chemical', hi: 'फार्मा और केमिकल' } },
      { id: 'textile_dyeing', label: { en: 'Textile & Dyeing', hi: 'टेक्सटाइल और डाइंग' } },
      { id: 'sugar_distillery', label: { en: 'Sugar & Distillery', hi: 'शुगर और डिस्टिलरी' } },
      { id: 'paper_pulp', label: { en: 'Paper & Pulp', hi: 'पेपर और पल्प' } },
      { id: 'auto_engineering', label: { en: 'Automobile & Engineering', hi: 'ऑटोमोबाइल और इंजीनियरिंग' } }
    ]
  },
  {
    id: 'industry_sector_commercial',
    title: { en: 'What type of commercial facility is this STP serving?', hi: 'यह कमर्शियल STP किस प्रकार के परिसर में है?' },
    allowCustom: true,
    condition: (ctx) => ctx.plantType === 'commercial_stp',
    options: [
      { id: 'hotel_hospitality', label: { en: 'Hotel / Resort / Kitchen', hi: 'होटल / रिसॉर्ट / किचन' } },
      { id: 'hospital_healthcare', label: { en: 'Hospital / Healthcare', hi: 'अस्पताल / हेल्थकेयर' } },
      { id: 'mall_office', label: { en: 'Mall / IT Park / Office', hi: 'मॉल / आईटी पार्क / ऑफिस' } },
      { id: 'campus_institution', label: { en: 'School / University / Campus', hi: 'स्कूल / कॉलेज / कैंपस' } }
    ]
  },
  {
    id: 'industry_sector_domestic',
    title: { en: 'What kind of residential / reuse site is this?', hi: 'यह किस प्रकार की आवासीय / रीसाइक्लिंग साइट है?' },
    allowCustom: true,
    condition: (ctx) => ctx.plantType === 'domestic_stp' || ctx.plantType === 'grey_water',
    options: [
      { id: 'apartment_society', label: { en: 'Residential Society / Apartment', hi: 'रेजिडेंशियल सोसायटी / अपार्टमेंट' } },
      { id: 'township', label: { en: 'Integrated Township', hi: 'टाउनशिप' } },
      { id: 'villa_small', label: { en: 'Independent Building / Villa', hi: 'इंडिपेंडेंट बिल्डिंग / विला' } }
    ]
  },
  {
    id: 'primary_problem',
    title: { en: 'What is the main operational problem you are facing?', hi: 'प्लांट में मुख्य समस्या क्या आ रही है?' },
    allowCustom: true,
    condition: () => true,
    options: [
      {
        id: 'odor',
        label: { en: 'Foul Odor / Rotten-Egg Smell', hi: 'तेज़ बदबू / सड़े अंडे जैसी गंध' },
        mapsToSymptomId: 'prob-rotten-egg-smell'
      },
      {
        id: 'foam',
        label: { en: 'Excessive Foam Formation', hi: 'टैंक में ज़्यादा झाग बनना' },
        mapsToSymptomId: 'prob-brown-greasy-foam'
      },
      {
        id: 'settling',
        label: { en: 'Poor Settling / Rising Sludge / Cloudy Outlet', hi: 'स्लज न बैठना / गंदा आउटलेट पानी' },
        mapsToSymptomId: 'prob-sludge-floating-clarifier'
      },
      {
        id: 'high_bod_cod',
        label: { en: 'High BOD / COD in Outlet', hi: 'आउटलेट में हाई BOD / COD' },
        mapsToSymptomId: 'prob-high-bod-cod'
      },
      {
        id: 'high_ammonia',
        label: { en: 'High Ammonia (NH3-N)', hi: 'हाई अमोनिया (NH3-N)' },
        mapsToSymptomId: 'prob-high-ammonia'
      },
      {
        id: 'startup',
        label: { en: 'New Plant / Restart Commissioning', hi: 'नया प्लांट / रीस्टार्ट कमीशनिंग' },
        mapsToSymptomId: 'prob-new-plant-startup'
      }
    ]
  },
  {
    id: 'foam_appearance',
    title: { en: 'What does the foam look like?', hi: 'झाग देखने में कैसा है?' },
    helpText: {
      en: 'White frothy foam vs thick brown greasy foam require different remedies.',
      hi: 'सफेद पतला झाग और गाढ़ा भूरा चिकना झाग अलग-अलग कारणों से होता है।'
    },
    allowCustom: true,
    condition: (ctx) =>
      hasSymptomOrProblem(ctx, ['prob-white-foam', 'prob-brown-greasy-foam'], ['foam']),
    options: [
      {
        id: 'white_frothy',
        label: { en: 'White & frothy (detergent / startup)', hi: 'सफेद और हल्का झाग (डिटर्जेंट / स्टार्टअप)' },
        mapsToSymptomId: 'prob-white-foam'
      },
      {
        id: 'brown_greasy',
        label: { en: 'Thick brown & greasy (FOG / old sludge)', hi: 'गाढ़ा भूरा और चिकना झाग (तेल-ग्रीस / पुराना स्लज)' },
        mapsToSymptomId: 'prob-brown-greasy-foam'
      },
      {
        id: 'dark_scum',
        label: { en: 'Dark / black floating scum', hi: 'काला / गहरा तैरता मैल' }
      }
    ]
  },
  {
    id: 'aeration_status',
    title: { en: 'How is the aeration / blower system behaving?', hi: 'एरेशन और ब्लोअर सिस्टम की स्थिति कैसी है?' },
    allowCustom: true,
    condition: (ctx) =>
      hasSymptomOrProblem(ctx, ['prob-rotten-egg-smell', 'prob-black-tank-water'], ['odor']),
    options: [
      { id: 'blowers_normal', label: { en: 'Blowers running normally', hi: 'ब्लोअर सामान्य चल रहे हैं' } },
      { id: 'power_outage_trip', label: { en: 'Recent power outage or blower trip', hi: 'हाल ही में बिजली गई या ब्लोअर बंद हुआ' } },
      { id: 'uneven_bubbles', label: { en: 'Uneven bubbling / dead zones in tank', hi: 'टैंक में असमान बबलिंग / डेड ज़ोन' } }
    ]
  },
  {
    id: 'clarifier_behavior',
    title: { en: 'What is happening in the clarifier / settling tank?', hi: 'क्लेरिफायर / सेटलिंग टैंक में क्या दिख रहा है?' },
    allowCustom: true,
    condition: (ctx) =>
      hasSymptomOrProblem(
        ctx,
        ['prob-sludge-floating-clarifier', 'prob-sludge-not-settling'],
        ['settling']
      ),
    options: [
      { id: 'sludge_chunks_rising', label: { en: 'Sludge chunks floating to the top', hi: 'स्लज के थक्के ऊपर तैर रहे हैं' } },
      { id: 'fine_pinfloc', label: { en: 'Fine cloudy particles escaping outlet', hi: 'आउटलेट से बारीक गंदगी बाहर जा रही है' } },
      { id: 'blanket_overflow', label: { en: 'Sludge blanket overflowing weir', hi: 'स्लज ब्लैंकेट ओवरफ्लो हो रहा है' } }
    ]
  },
  {
    id: 'shock_load',
    title: { en: 'Was there a recent chemical, solvent, or pH shock load?', hi: 'क्या हाल ही में कोई केमिकल, सॉल्वेंट या pH शॉक लोड आया है?' },
    allowCustom: true,
    condition: (ctx) =>
      ctx.plantType === 'industrial_etp' &&
      ['pharma_chemical', 'textile_dyeing', 'paper_pulp', 'auto_engineering'].includes(getSelectedSector(ctx)),
    options: [
      {
        id: 'yes_chemical_shock',
        label: { en: 'Yes — biocide, solvent, or pH spike', hi: 'हाँ — बायोसाइड, सॉल्वेंट या pH अचानक बदला' },
        mapsToSymptomId: 'prob-shock-toxic-load'
      },
      { id: 'high_tds_color', label: { en: 'High TDS or heavy dye/color load', hi: 'हाई TDS या ज़्यादा रंग/डाई लोड' } },
      { id: 'steady_load', label: { en: 'No — steady influent quality', hi: 'नहीं — इनलेट सामान्य है' } }
    ]
  },
  {
    id: 'fog_presence',
    title: { en: 'Is oil, grease, or kitchen fat (FOG) entering the tank?', hi: 'क्या टैंक में तेल, ग्रीस या चिकनाई (FOG) आ रही है?' },
    allowCustom: true,
    condition: (ctx) =>
      ['dairy_food', 'hotel_hospitality'].includes(getSelectedSector(ctx)),
    options: [
      {
        id: 'heavy_fog',
        label: { en: 'Heavy floating oil / grease layer', hi: 'तेल / ग्रीस की मोटी परत दिख रही है' },
        mapsToSymptomId: 'prob-oil-grease'
      },
      { id: 'moderate_fog', label: { en: 'Moderate kitchen / dairy fat', hi: 'मध्यम मात्रा में चिकनाई आती है' } },
      { id: 'minimal_fog', label: { en: 'Minimal — oil trap works well', hi: 'बहुत कम — ऑयल ट्रैप ठीक काम कर रहा है' } }
    ]
  },
  {
    id: 'process_type',
    title: { en: 'Which biological treatment process does your plant use?', hi: 'आपका प्लांट किस बायोलॉजिकल प्रोसेस पर चलता है?' },
    allowCustom: true,
    condition: (ctx) =>
      hasSymptomOrProblem(
        ctx,
        ['prob-high-bod-cod', 'prob-high-ammonia', 'prob-new-plant-startup'],
        ['high_bod_cod', 'high_ammonia', 'startup']
      ),
    options: [
      { id: 'asp', label: { en: 'ASP (Activated Sludge Process)', hi: 'ASP (एक्टिवेटेड स्लज प्रोसेस)' } },
      { id: 'mbbr', label: { en: 'MBBR (Moving Bed Biofilm)', hi: 'MBBR (मूविंग बेड बायोफिल्म)' } },
      { id: 'sbr', label: { en: 'SBR (Sequencing Batch Reactor)', hi: 'SBR (सीक्वेंसिंग बैच रिएक्टर)' } },
      { id: 'mbr', label: { en: 'MBR (Membrane Bioreactor)', hi: 'MBR (मेम्ब्रेन बायोरिएक्टर)' } }
    ]
  }
];

export function getVisibleGuidedQuestions(ctx: GuidedAnswerContext): GuidedQuestion[] {
  return GUIDED_QUESTIONS.filter((q) => q.condition(ctx));
}

export function resolveGuidedSectorLabel(
  guidedAnswers: Record<string, GuidedAnswerValue>,
  lang: Language
): string {
  for (const qId of ['industry_sector_etp', 'industry_sector_commercial', 'industry_sector_domestic']) {
    const ans = guidedAnswers[qId];
    if (!ans) continue;
    if (ans.optionId === 'custom' && ans.customText?.trim()) return ans.customText.trim();
    const q = GUIDED_QUESTIONS.find((item) => item.id === qId);
    const opt = q?.options.find((o) => o.id === ans.optionId);
    if (opt) return opt.label[lang];
  }
  return '';
}

export function formatGuidedAnswersForDiagnosis(
  guidedAnswers: Record<string, GuidedAnswerValue>,
  ctx: GuidedAnswerContext,
  lang: Language
): string[] {
  const visible = getVisibleGuidedQuestions(ctx);
  const lines: string[] = [];
  for (const q of visible) {
    const ans = guidedAnswers[q.id];
    if (!ans) continue;
    let valueLabel = '';
    if (ans.optionId === 'custom') {
      valueLabel = ans.customText?.trim() || '';
    } else {
      const opt = q.options.find((o) => o.id === ans.optionId);
      valueLabel = opt ? opt.label[lang] : ans.optionId;
    }
    if (valueLabel) {
      lines.push(`${q.title[lang]}: ${valueLabel}`);
    }
  }
  return lines;
}
