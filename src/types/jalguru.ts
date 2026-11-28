export type Language = 'en' | 'hi';

export type PlantType = 'domestic_stp' | 'commercial_stp' | 'industrial_etp' | 'grey_water';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface DosingRule {
  minPerKL: number;
  maxPerKL: number;
  unit: 'g' | 'mL';
  scheduleEn: string;
  scheduleHi: string;
  notesEn: string;
  notesHi: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  composition: BilingualText;
  whatItDoes: BilingualText;
  applicationAreas: PlantType[];
  usageSteps: { en: string[]; hi: string[] };
  precautions: BilingualText;
  datasheetUrl: string;
  dosingRule: DosingRule;
  imageUrl?: string;
  published: boolean;
  updatedAt: string;
}

export interface ProductPriorityMapping {
  productId: string;
  priority: number; // 1 = top recommendation
  rationale: BilingualText;
}

export interface ProblemItem {
  id: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
  likelyCauses: { en: string[]; hi: string[] };
  whyItHappens: BilingualText;
  checksToday: { en: string[]; hi: string[] };
  keywords: string[];
  imageUrl?: string;
  mappedProducts: ProductPriorityMapping[];
  published: boolean;
  updatedAt: string;
}

export interface ComicPanel {
  caption: BilingualText;
  speaker: BilingualText;
  tip: BilingualText;
}

export interface ComicStrip {
  id: string;
  episodeNumber: number;
  title: BilingualText;
  topicTag: BilingualText;
  imageUrl: string;
  summary: BilingualText;
  panels: ComicPanel[];
  relatedProblemId: string;
  published: boolean;
  updatedAt: string;
}

export interface PlantReadings {
  doMgL?: number | null;
  ph?: number | null;
  ammoniaMgL?: number | null;
  mlssMgL?: number | null;
  sv30MlL?: number | null;
  bodMgL?: number | null;
  codMgL?: number | null;
  flowKLD?: number | null;
}

export interface DiagnosisInput {
  language: Language;
  plantType: PlantType;
  tankVolumeKL: number;
  descriptionText: string;
  voiceTranscript?: string;
  selectedSymptomIds: string[];
  readings: PlantReadings;
  photos?: Array<{ name: string; mimeType: string; dataUrl: string }>;
}

export interface SafetyWarning {
  code: string;
  severity: 'critical' | 'warning';
  title: BilingualText;
  message: BilingualText;
  parameterValue: string;
}

export interface RecommendedProductOutput {
  productId: string;
  productName: string;
  priority: number;
  category: string;
  reason: string;
  calculatedDoseRange: string;
  dosingSchedule: string;
  usageSteps: string[];
  precautions: string;
}

export interface DiagnosisReport {
  id: string;
  createdAt: string;
  source: 'ai_grounded' | 'rule_engine';
  language: Language;
  primaryDiagnosis: string;
  likelyCauses: string[];
  whyItHappens: string;
  photoObservations?: string;
  safetyWarnings: SafetyWarning[];
  recommendedProducts: RecommendedProductOutput[];
  checksToday: string[];
  clarifyingQuestions: string[];
  routeToTechnicalTeam: boolean;
  routingReason?: string;
  disclaimer: string;
}

export type LeadStatus = 'new' | 'contacted' | 'quotation' | 'won' | 'lost';

export interface LeadFormInput {
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  consentGiven: boolean;
}

export interface LeadRecord extends LeadFormInput {
  id: string;
  createdAt: string;
  status: LeadStatus;
  plantType: PlantType;
  tankVolumeKL: number;
  descriptionText: string;
  voiceTranscript?: string;
  selectedSymptomIds: string[];
  readings: PlantReadings;
  photoThumbnails: string[];
  report: DiagnosisReport;
  notifications: {
    emailDispatched: boolean;
    whatsappPrepared: boolean;
    dispatchedAt: string;
  };
}

export interface KbVersionEntry {
  id: string;
  timestamp: string;
  entityType: 'problem' | 'product' | 'comic';
  entityId: string;
  entityTitle: string;
  action: 'created' | 'updated' | 'published' | 'unpublished';
  summary: string;
}

export interface AnalyticsSummary {
  totalVisits: number;
  completedDiagnoses: number;
  totalLeads: number;
  topProblems: Array<{ id: string; name: string; count: number }>;
  topProducts: Array<{ id: string; name: string; count: number }>;
  conversionRatePct: number;
}

export interface KnowledgeBasePayload {
  problems: ProblemItem[];
  products: ProductItem[];
  comics: ComicStrip[];
}

export interface OperatorUser {
  id: string;
  phone: string;
  name: string;
  company: string;
  city: string;
  email?: string;
  consentGiven: boolean;
  createdAt: string;
  lastLoginAt: string;
}

