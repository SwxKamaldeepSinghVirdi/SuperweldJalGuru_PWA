import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductQuoteWhatsAppUrl,
  buildWhatsAppUrl,
  calculateProductDose,
  evaluateSafetyWarnings,
  filterProductsCatalogue,
  filterProblemsByCategory,
  getProblemsSolvedByProduct,
  getRecommendedProductsForProblem,
  matchQuestionBankSolutions,
  normalizePhone,
  runRuleBasedDiagnosis,
  validateLeadForm,
  validatePhoneSignup
} from './diagnostics';
import { SEED_KNOWLEDGE_BASE, SEED_PROBLEMS, SEED_PRODUCTS } from '../data/seedKnowledgeBase';
import { formatGuidedAnswersForDiagnosis, getVisibleGuidedQuestions } from './guidedQuestions';

test('evaluateSafetyWarnings flags low DO (< 1.5 mg/L) and out-of-range pH', () => {
  const warnings = evaluateSafetyWarnings({
    doMgL: 0.8,
    ph: 5.9,
    ammoniaMgL: 12,
    sv30MlL: 520
  });
  const codes = warnings.map((w) => w.code);
  assert.ok(codes.includes('LOW_DO'));
  assert.ok(codes.includes('PH_OUT_OF_RANGE'));
  assert.ok(codes.includes('HIGH_AMMONIA'));
  assert.ok(codes.includes('HIGH_SV30'));
});

test('evaluateSafetyWarnings stays clean when readings are nominal', () => {
  const warnings = evaluateSafetyWarnings({
    doMgL: 2.5,
    ph: 7.2,
    ammoniaMgL: 1.5,
    sv30MlL: 280,
    mlssMgL: 3000
  });
  assert.equal(warnings.length, 0);
});

test('calculateProductDose computes scaled dose range for tank volume KL', () => {
  const bioClean = SEED_PRODUCTS.find((p) => p.id === 'prod-bioclean-stp')!;
  // 10-20 g/KL on 100 KL = 1000-2000 g => 1 - 2 kg
  const dose100 = calculateProductDose(bioClean, 100);
  assert.equal(dose100, '1 – 2 kg (100 KL tank)');

  // 10-20 g/KL on 25 KL = 250-500 g
  const dose25 = calculateProductDose(bioClean, 25);
  assert.equal(dose25, '250 – 500 g (25 KL tank)');
});

test('runRuleBasedDiagnosis matches Hinglish odor keywords and attaches mandatory disclaimer', () => {
  const report = runRuleBasedDiagnosis(
    {
      language: 'en',
      plantType: 'commercial_stp',
      tankVolumeKL: 120,
      descriptionText: 'Bahut gandi badbu aa rahi hai and tank water looks black',
      selectedSymptomIds: [],
      readings: { doMgL: 0.7 }
    },
    SEED_KNOWLEDGE_BASE
  );

  assert.ok(report.recommendedProducts.length > 0);
  assert.equal(report.recommendedProducts[0].productName, 'Bio Fresh');
  assert.ok(report.safetyWarnings.some((w) => w.code === 'LOW_DO'));
  assert.ok(report.disclaimer.includes('Superweld technical team'));
  assert.equal(report.routeToTechnicalTeam, true);
});

test('runRuleBasedDiagnosis routes to technical team when no symptom matches', () => {
  const report = runRuleBasedDiagnosis(
    {
      language: 'hi',
      plantType: 'industrial_etp',
      tankVolumeKL: 50,
      descriptionText: 'unknown metallic vibration in motor',
      selectedSymptomIds: [],
      readings: {}
    },
    SEED_KNOWLEDGE_BASE
  );
  assert.equal(report.recommendedProducts.length, 0);
  assert.equal(report.routeToTechnicalTeam, true);
  assert.ok(report.clarifyingQuestions.length > 0);
});

test('validateLeadForm validates phone and/or email and DPDP consent', () => {
  const bad = validateLeadForm({
    name: '',
    company: '',
    phone: '123',
    email: 'invalid-email',
    city: '',
    consentGiven: false
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.consentGiven);

  const missingBoth = validateLeadForm({
    name: '',
    company: '',
    phone: '',
    email: '',
    city: '',
    consentGiven: true
  });
  assert.equal(missingBoth.valid, false);
  assert.ok(missingBoth.errors.phone);

  const phoneOnly = validateLeadForm({
    name: '',
    company: '',
    phone: '+91 9818588486',
    email: '',
    city: '',
    consentGiven: true
  });
  assert.equal(phoneOnly.valid, true);

  const emailOnly = validateLeadForm({
    name: '',
    company: '',
    phone: '',
    email: 'rajesh@sunrise.in',
    city: '',
    consentGiven: true
  });
  assert.equal(emailOnly.valid, true);
});

test('buildWhatsAppUrl targets Superweld number 919818588486 with encoded report summary', () => {
  const report = runRuleBasedDiagnosis(
    {
      language: 'en',
      plantType: 'domestic_stp',
      tankVolumeKL: 80,
      descriptionText: '',
      selectedSymptomIds: ['prob-high-ammonia'],
      readings: { ammoniaMgL: 18 }
    },
    SEED_KNOWLEDGE_BASE
  );
  const url = buildWhatsAppUrl({
    plantType: 'domestic_stp',
    tankVolumeKL: 80,
    report,
    lead: { name: 'Vikram', company: 'Palm Meadows', city: 'Noida', phone: '9811112222' }
  });
  assert.ok(url.startsWith('https://wa.me/919818588486?text='));
  assert.ok(decodeURIComponent(url).includes('Super AMMONIL'));
});

test('normalizePhone and validatePhoneSignup validate mobile signup and login', () => {
  assert.equal(normalizePhone('+91 98185-88486'), '9818588486');

  const badSignup = validatePhoneSignup({
    mode: 'signup',
    phone: '999',
    name: '',
    company: '',
    city: '',
    consentGiven: false
  });
  assert.equal(badSignup.valid, false);
  assert.ok(badSignup.errors.phone);
  assert.ok(badSignup.errors.name);
  assert.ok(badSignup.errors.consentGiven);

  const goodSignup = validatePhoneSignup({
    mode: 'signup',
    phone: '+91 9818588486',
    name: 'Ramesh Verma',
    company: 'BlueBay Mall STP',
    city: 'Jaipur',
    consentGiven: true
  });
  assert.equal(goodSignup.valid, true);

  const goodLogin = validatePhoneSignup({
    mode: 'login',
    phone: '9818588486'
  });
  assert.equal(goodLogin.valid, true);
});

test('filterProductsCatalogue filters by plant type, physical unit, and search query', () => {
  const etpProducts = filterProductsCatalogue(SEED_PRODUCTS, { plantType: 'industrial_etp' });
  assert.ok(etpProducts.some((p) => p.id === 'prod-bioboost-etp'));
  assert.ok(!etpProducts.some((p) => p.id === 'prod-bioclean-stp'));

  const liquidProducts = filterProductsCatalogue(SEED_PRODUCTS, { formUnit: 'mL' });
  assert.ok(liquidProducts.length >= 1);
  assert.ok(liquidProducts.every((p) => p.dosingRule.unit === 'mL'));
  assert.ok(liquidProducts.some((p) => p.id === 'prod-nitromax'));

  const ammoniaSearch = filterProductsCatalogue(SEED_PRODUCTS, { searchQuery: 'Nitrosomonas' });
  assert.equal(ammoniaSearch.length, 1);
  assert.equal(ammoniaSearch[0].id, 'prod-nitromax');
});

test('getProblemsSolvedByProduct returns mapped biological upsets for a product', () => {
  const solvedByNitroMax = getProblemsSolvedByProduct('prod-nitromax', SEED_PROBLEMS);
  assert.ok(solvedByNitroMax.some((p) => p.id === 'prob-high-ammonia'));
});

test('buildProductQuoteWhatsAppUrl embeds calculated dose and KL volume', () => {
  const nitroMax = SEED_PRODUCTS.find((p) => p.id === 'prod-nitromax')!;
  const url = buildProductQuoteWhatsAppUrl({
    product: nitroMax,
    tankVolumeKL: 200,
    plantType: 'industrial_etp',
    language: 'en'
  });
  assert.ok(url.startsWith('https://wa.me/919818588486?text='));
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('Super AMMONIL'));
  assert.ok(decoded.includes('5 – 10 L (200 KL tank)'));
});

test('filterProblemsByCategory and getRecommendedProductsForProblem resolve faults accurately', () => {
  const all = filterProblemsByCategory(SEED_PROBLEMS, 'all');
  assert.equal(all.length, 11);

  const odorFoam = filterProblemsByCategory(SEED_PROBLEMS, 'odor_foam');
  assert.ok(odorFoam.some((p) => p.id === 'prob-rotten-egg-smell'));
  assert.ok(!odorFoam.some((p) => p.id === 'prob-high-ammonia'));

  const h2s = all.find((p) => p.id === 'prob-rotten-egg-smell')!;
  const mapped = getRecommendedProductsForProblem(h2s, SEED_PRODUCTS);
  assert.equal(mapped.length, 2);
  assert.equal(mapped[0].product.id, 'prod-bioclean-stp');
  assert.equal(mapped[0].priority, 1);
});

test('getVisibleGuidedQuestions branches conditionally by plant type, sector, and problem', () => {
  const etpBase = getVisibleGuidedQuestions({
    plantType: 'industrial_etp',
    selectedSymptomIds: [],
    guidedAnswers: {}
  });
  assert.ok(etpBase.some((q) => q.id === 'industry_sector_etp'));
  assert.ok(!etpBase.some((q) => q.id === 'industry_sector_commercial'));
  assert.ok(!etpBase.some((q) => q.id === 'shock_load'));

  const etpPharmaFoam = getVisibleGuidedQuestions({
    plantType: 'industrial_etp',
    selectedSymptomIds: [],
    guidedAnswers: {
      industry_sector_etp: { optionId: 'pharma_chemical' },
      primary_problem: { optionId: 'foam' }
    }
  });
  assert.ok(etpPharmaFoam.some((q) => q.id === 'shock_load'));
  assert.ok(etpPharmaFoam.some((q) => q.id === 'foam_appearance'));
  assert.ok(!etpPharmaFoam.some((q) => q.id === 'fog_presence'));

  const customFormatted = formatGuidedAnswersForDiagnosis(
    {
      industry_sector_etp: { optionId: 'custom', customText: 'Electroplating Effluent' },
      primary_problem: { optionId: 'foam' }
    },
    {
      plantType: 'industrial_etp',
      selectedSymptomIds: [],
      guidedAnswers: {
        industry_sector_etp: { optionId: 'custom', customText: 'Electroplating Effluent' },
        primary_problem: { optionId: 'foam' }
      }
    },
    'en'
  );
  assert.ok(customFormatted.some((line) => line.includes('Electroplating Effluent')));
});

test('matchQuestionBankSolutions maps guided answers and triggers troubleshooting steps', () => {
  const input = {
    language: 'en' as const,
    plantType: 'industrial_etp' as const,
    tankVolumeKL: 100,
    descriptionText: '',
    selectedSymptomIds: [],
    guidedAnswers: {
      aeration_status: { optionId: 'power_outage_trip' },
      foam_appearance: { optionId: 'brown_greasy' }
    },
    readings: { doMgL: 2.2, ph: 7.2 }
  };

  const matches = matchQuestionBankSolutions(input, SEED_KNOWLEDGE_BASE.questionBank || []);
  assert.equal(matches.length, 2);
  assert.ok(matches.some((m) => m.questionId === 'qb-aeration-status'));
  assert.ok(matches.some((m) => m.questionId === 'qb-foam-appearance'));

  const report = runRuleBasedDiagnosis(input, SEED_KNOWLEDGE_BASE);
  assert.equal(report.routeToTechnicalTeam, false);
  assert.ok(report.matchedSolutions && report.matchedSolutions.length === 2);
  assert.ok(report.recommendedProducts.length >= 1);
  assert.ok(report.recommendedProducts[0].datasheetUrl?.startsWith('https://'));
  assert.ok(Boolean(report.recommendedProducts[0].composition));
  assert.ok(Boolean(report.recommendedProducts[0].whatItDoes));
  assert.ok(report.checksToday.some((c) => c.toLowerCase().includes('aeration')));
});

