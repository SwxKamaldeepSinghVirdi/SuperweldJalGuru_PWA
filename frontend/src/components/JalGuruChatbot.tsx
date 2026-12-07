// // import React, { useEffect, useMemo, useRef, useState } from 'react';
// // import {
// //   AlertTriangle,
// //   Check,
// //   CheckCircle2,
// //   Copy,
// //   ExternalLink,
// //   ImagePlus,
// //   Languages,
// //   Loader2,
// //   MessageSquareText,
// //   Mic,
// //   PhoneCall,
// //   RefreshCw,
// //   RotateCcw,
// //   Send,
// //   Sparkles,
// //   Square,
// //   ThumbsDown,
// //   ThumbsUp,
// //   Volume2,
// //   X
// // } from 'lucide-react';
// // import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
// // import { buildWhatsAppUrl, validateLeadForm } from '../lib/diagnostics';
// // import { getVisibleGuidedQuestions, resolveGuidedSectorLabel } from '../lib/guidedQuestions';
// // import type {
// //   DiagnosisReport,
// //   GuidedAnswerValue,
// //   Language,
// //   LeadFormInput,
// //   PhotoCategory,
// //   PlantReadings,
// //   PlantType,
// //   ProblemItem
// // } from '../types/jalguru';
// // import type { IntakeMode } from './AskJalGuruSection';

// // interface ChatPhoto {
// //   name: string;
// //   mimeType: string;
// //   dataUrl: string;
// //   category?: PhotoCategory;
// // }

// // interface QuickReply {
// //   label: string;
// //   value: string;
// // }

// // interface SafetyWarning {
// //   code: string;
// //   severity: 'critical' | 'warning';
// //   title: { en: string; hi: string };
// //   message: { en: string; hi: string };
// //   parameterValue: string;
// // }

// // interface ChatbotProduct {
// //   productId: string;
// //   productName: string;
// //   priority: number;
// //   category: string;
// //   reason: string;
// //   calculatedDoseRange: string;
// //   dosingSchedule: string;
// //   usageSteps?: string[];
// //   precautions?: string;
// //   datasheetUrl?: string;
// // }

// // interface ChatbotContext {
// //   plantType: PlantType | null;
// //   industrySector?: string | null;
// //   tankVolumeKL: number | null;
// //   processType?: string | null;
// //   selectedSymptomIds: string[];
// //   guidedAnswers: Record<string, GuidedAnswerValue>;
// //   readings: PlantReadings;
// // }

// // type InChatWidget =
// //   | { type: 'plant_category' }
// //   | { type: 'tank_volume' }
// //   | { type: 'guided_question'; questionId: string }
// //   | { type: 'symptom_checklist' }
// //   | { type: 'readings_form' };

// // interface ChatMessage {
// //   id: string;
// //   role: 'user' | 'assistant';
// //   content: string;
// //   widget?: InChatWidget;
// //   photos?: ChatPhoto[];
// //   quickReplies?: QuickReply[];
// //   safetyWarnings?: SafetyWarning[];
// //   recommendedProducts?: ChatbotProduct[];
// //   fullReport?: DiagnosisReport | null;
// //   routingMode?: string;
// //   shouldEscalateToTeam?: boolean;
// // }

// // interface JalGuruChatbotProps {
// //   language: Language;
// //   problems: ProblemItem[];
// //   open: boolean;
// //   embedded?: boolean;
// //   initialMode?: IntakeMode;
// //   onOpenChange: (open: boolean) => void;
// //   onOpenFullDoctor: () => void;
// // }

// // const STORAGE_KEY = 'jalguru_chatbot_state_v2';

// // const PLANT_CARDS: Array<{
// //   id: PlantType;
// //   title: { en: string; hi: string };
// //   sub: { en: string; hi: string };
// // }> = [
// //   { id: 'domestic_stp', title: { en: 'Domestic STP', hi: 'घरेलू STP' }, sub: { en: 'Residential / Society', hi: 'सोसायटी / अपार्टमेंट' } },
// //   { id: 'commercial_stp', title: { en: 'Commercial STP', hi: 'कमर्शियल STP' }, sub: { en: 'Hotel / Hospital / Mall', hi: 'होटल / अस्पताल / मॉल' } },
// //   { id: 'industrial_etp', title: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' }, sub: { en: 'Factory / Process', hi: 'फैक्ट्री / प्रोसेस' } },
// //   { id: 'grey_water', title: { en: 'Grey Water', hi: 'ग्रे वाटर' }, sub: { en: 'Recycling & Reuse', hi: 'रीसाइक्लिंग और रीयूज़' } }
// // ];

// // const VOLUME_PRESETS = [50, 100, 250, 500];

// // const PHOTO_CATEGORIES: Array<{ id: PhotoCategory; en: string; hi: string }> = [
// //   { id: 'effluent', en: 'Effluent', hi: 'आउटलेट' },
// //   { id: 'aeration', en: 'Aeration', hi: 'एरेशन' },
// //   { id: 'foam', en: 'Foam', hi: 'झाग' },
// //   { id: 'site', en: 'Site', hi: 'साइट' }
// // ];

// // const PREFERRED_LANGUAGES = [
// //   'English',
// //   'Hindi',
// //   'Hinglish',
// //   'Marathi',
// //   'Gujarati',
// //   'Tamil',
// //   'Telugu',
// //   'Kannada',
// //   'Bengali'
// // ] as const;

// // const READING_FIELDS: Array<{ key: keyof PlantReadings; label: string; unit: string; placeholder: string }> = [
// //   { key: 'doMgL', label: 'DO', unit: 'mg/L', placeholder: '2.0' },
// //   { key: 'ph', label: 'pH', unit: '', placeholder: '7.2' },
// //   { key: 'ammoniaMgL', label: 'NH3-N', unit: 'mg/L', placeholder: '5' },
// //   { key: 'sv30MlL', label: 'SV30', unit: 'mL/L', placeholder: '300' },
// //   { key: 'mlssMgL', label: 'MLSS', unit: 'mg/L', placeholder: '3000' },
// //   { key: 'bodMgL', label: 'BOD', unit: 'mg/L', placeholder: '25' },
// //   { key: 'codMgL', label: 'COD', unit: 'mg/L', placeholder: '120' },
// //   { key: 'flowKLD', label: 'Flow', unit: 'KLD', placeholder: '100' }
// // ];

// // function buildWelcomeMessage(lang: Language): ChatMessage {
// //   return {
// //     id: 'welcome',
// //     role: 'assistant',
// //     content:
// //       lang === 'hi'
// //         ? 'नमस्ते! मैं **जलगुरुजी** हूँ। आइए चरण-दर-चरण आपके प्लांट की जांच करें — या नीचे सीधे अपना सवाल लिखें/बोलें।\n\n**1. आपका प्लांट किस श्रेणी का है?**'
// //         : "Namaste! I'm **JalGuru**. Let's diagnose your plant step by step — or type/speak your question anytime below.\n\n**1. Select your Plant Category:**",
// //     widget: { type: 'plant_category' }
// //   };
// // }

// // function renderFormattedText(text: string) {
// //   return text.split('\n').map((line, i) => {
// //     const trimmed = line.trim();
// //     if (!trimmed) return <div key={i} className="h-1.5" />;
// //     const parts = line.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => {
// //       if (seg.startsWith('**') && seg.endsWith('**')) {
// //         return (
// //           <strong key={j} className="font-semibold text-slate-950 dark:text-white">
// //             {seg.slice(2, -2)}
// //           </strong>
// //         );
// //       }
// //       return <React.Fragment key={j}>{seg}</React.Fragment>;
// //     });
// //     return (
// //       <p key={i} className="leading-relaxed">
// //         {parts}
// //       </p>
// //     );
// //   });
// // }

// // export function JalGuruChatbot({
// //   language,
// //   problems,
// //   open,
// //   embedded = false,
// //   initialMode,
// //   onOpenChange,
// //   onOpenFullDoctor
// // }: JalGuruChatbotProps) {
// //   const [messages, setMessages] = useState<ChatMessage[]>(() => {
// //     try {
// //       const saved = localStorage.getItem(STORAGE_KEY);
// //       if (saved) {
// //         const parsed = JSON.parse(saved);
// //         if (Array.isArray(parsed.messages) && parsed.messages.length > 0) return parsed.messages;
// //       }
// //     } catch {
// //       // ignore storage errors
// //     }
// //     return [buildWelcomeMessage(language)];
// //   });

// //   const [sessionId, setSessionId] = useState<string | null>(() => {
// //     try {
// //       const saved = localStorage.getItem(STORAGE_KEY);
// //       return saved ? JSON.parse(saved).sessionId || null : null;
// //     } catch {
// //       return null;
// //     }
// //   });

// //   const [context, setContext] = useState<ChatbotContext>(() => {
// //     try {
// //       const saved = localStorage.getItem(STORAGE_KEY);
// //       if (saved) {
// //         const parsed = JSON.parse(saved);
// //         if (parsed.context) return parsed.context;
// //       }
// //     } catch {
// //       // ignore
// //     }
// //     return {
// //       plantType: null,
// //       tankVolumeKL: null,
// //       selectedSymptomIds: [],
// //       guidedAnswers: {},
// //       readings: {}
// //     };
// //   });

// //   const [usedCustomInput, setUsedCustomInput] = useState(false);
// //   const [draftVolumeKL, setDraftVolumeKL] = useState('100');
// //   const [draftFlowKLD, setDraftFlowKLD] = useState('');
// //   const [customGuidedInputs, setCustomGuidedInputs] = useState<Record<string, string>>({});

// //   const [preferredLanguage, setPreferredLanguage] = useState<string>(language === 'hi' ? 'Hindi' : 'English');
// //   const [input, setInput] = useState('');
// //   const [photos, setPhotos] = useState<ChatPhoto[]>([]);
// //   const [sending, setSending] = useState(false);
// //   const [translating, setTranslating] = useState(false);
// //   const [recording, setRecording] = useState(false);
// //   const [recordingSeconds, setRecordingSeconds] = useState(0);
// //   const [transcribing, setTranscribing] = useState(false);
// //   const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
// //   const [errorMsg, setErrorMsg] = useState<string | null>(null);
// //   const [lastRetryArgs, setLastRetryArgs] = useState<{
// //     text: string;
// //     options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean };
// //   } | null>(null);
// //   const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
// //   const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});

// //   const [showLeadForm, setShowLeadForm] = useState(false);
// //   const [leadForm, setLeadForm] = useState<LeadFormInput>({
// //     name: '',
// //     company: '',
// //     phone: '',
// //     email: '',
// //     city: '',
// //     consentGiven: false
// //   });
// //   const [leadSubmitting, setLeadSubmitting] = useState(false);
// //   const [leadSubmittedId, setLeadSubmittedId] = useState<string | null>(null);
// //   const [leadError, setLeadError] = useState<string | null>(null);

// //   const listEndRef = useRef<HTMLDivElement | null>(null);
// //   const fileInputRef = useRef<HTMLInputElement | null>(null);
// //   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
// //   const speechRecRef = useRef<{ stop: () => void } | null>(null);
// //   const liveSpeechTextRef = useRef<string>('');
// //   const audioChunksRef = useRef<Blob[]>([]);
// //   const audioElRef = useRef<HTMLAudioElement | null>(null);

// //   const publishedProblems = useMemo(() => problems.filter((p) => p.published), [problems]);

// //   const latestReport = useMemo(() => {
// //     for (let i = messages.length - 1; i >= 0; i -= 1) {
// //       if (messages[i].fullReport) return messages[i].fullReport || null;
// //     }
// //     return null;
// //   }, [messages]);

// //   useEffect(() => {
// //     setPreferredLanguage((prev) =>
// //       prev === 'English' || prev === 'Hindi' ? (language === 'hi' ? 'Hindi' : 'English') : prev
// //     );
// //     setMessages((prev) => (prev.length === 1 && prev[0].id === 'welcome' ? [buildWelcomeMessage(language)] : prev));
// //   }, [language]);

// //   useEffect(() => {
// //     try {
// //       localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, messages: messages.slice(-25), context }));
// //     } catch {
// //       // ignore storage quota
// //     }
// //   }, [sessionId, messages, context]);

// //   useEffect(() => {
// //     if (!open) return;
// //     if (initialMode === 'photos') fileInputRef.current?.click();
// //     listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
// //   }, [open, initialMode]);

// //   useEffect(() => {
// //     if (open) {
// //       listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
// //     }
// //   }, [open, messages, sending, showLeadForm]);

// //   useEffect(() => {
// //     if (!open) return;
// //     function onKeyDown(e: KeyboardEvent) {
// //       if (e.key === 'Escape') onOpenChange(false);
// //     }
// //     window.addEventListener('keydown', onKeyDown);
// //     return () => window.removeEventListener('keydown', onKeyDown);
// //   }, [open, onOpenChange]);

// //   const progressLabel = useMemo(() => {
// //     if (latestReport) return language === 'hi' ? 'रिपोर्ट तैयार' : 'Report Ready';
// //     if (!context.plantType) return language === 'hi' ? 'चरण 1/4: प्लांट' : 'Step 1/4: Plant';
// //     if (!context.tankVolumeKL) return language === 'hi' ? 'चरण 2/4: क्षमता' : 'Step 2/4: Volume';
// //     if (Object.keys(context.guidedAnswers).length === 0) return language === 'hi' ? 'चरण 2/4: सवाल' : 'Step 2/4: Q&A';
// //     return language === 'hi' ? 'चरण 3–4: लक्षण/रीडिंग' : 'Step 3–4: Details';
// //   }, [latestReport, context.plantType, context.tankVolumeKL, context.guidedAnswers, language]);
// //   useEffect(() => {
// //     if (!recording) {
// //       setRecordingSeconds(0);
// //       return;
// //     }
// //     const timer = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
// //     return () => window.clearInterval(timer);
// //   }, [recording]);

// //   async function handleCopySummary(msg: ChatMessage) {
// //     const clean = msg.content.replace(/\*\*/g, '');
// //     const products = (msg.recommendedProducts || [])
// //       .map((p) => `- ${p.productName}: ${p.calculatedDoseRange}`)
// //       .join('\n');
// //     const summary = products ? `${clean}\n\nRecommended Products:\n${products}` : clean;
// //     try {
// //       await navigator.clipboard.writeText(summary);
// //       setCopiedMsgId(msg.id);
// //       window.setTimeout(() => setCopiedMsgId(null), 2000);
// //     } catch {
// //       // ignore clipboard errors
// //     }
// //   }

// //   async function handleFeedback(msgId: string, rating: 'up' | 'down') {
// //     setFeedbackMap((prev) => ({ ...prev, [msgId]: rating }));
// //     try {
// //       await fetch('/api/chatbot/feedback', {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify({ sessionId, messageId: msgId, rating })
// //       });
// //     } catch {
// //       // non-blocking
// //     }
// //   }

// //   function handleReset() {
// //     setMessages([buildWelcomeMessage(language)]);
// //     setSessionId(null);
// //     setContext({
// //       plantType: null,
// //       tankVolumeKL: null,
// //       selectedSymptomIds: [],
// //       guidedAnswers: {},
// //       readings: {}
// //     });
// //     setUsedCustomInput(false);
// //     setDraftVolumeKL('100');
// //     setDraftFlowKLD('');
// //     setCustomGuidedInputs({});
// //     setPhotos([]);
// //     setShowLeadForm(false);
// //     setLeadSubmittedId(null);
// //     setErrorMsg(null);
// //     try {
// //       localStorage.removeItem(STORAGE_KEY);
// //     } catch {
// //       // ignore
// //     }
// //   }

// //   function appendTurn(userText: string, assistantMsg: ChatMessage) {
// //     const uMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: userText };
// //     setMessages((prev) => [...prev, uMsg, assistantMsg]);
// //   }

// //   function handleSelectPlantCategory(pt: PlantType) {
// //     const card = PLANT_CARDS.find((c) => c.id === pt)!;
// //     const nextCtx: ChatbotContext = { ...context, plantType: pt };
// //     setContext(nextCtx);
// //     appendTurn(card.title[language], {
// //       id: `a-${Date.now()}`,
// //       role: 'assistant',
// //       content:
// //         language === 'hi'
// //           ? `बढ़िया! **${card.title.hi}** चुना गया।\n\n**2. आपके एरेशन टैंक की क्षमता (KL) और दैनिक फ्लो (वैकल्पिक) क्या है?**`
// //           : `Got it — **${card.title.en}**.\n\n**2. What is your Aeration Tank Volume (KL) and optional Daily Flow (KLD)?**`,
// //       widget: { type: 'tank_volume' }
// //     });
// //   }

// //   function askNextGuidedOrSymptoms(nextCtx: ChatbotContext, userLabel: string) {
// //     const visible = getVisibleGuidedQuestions({
// //       plantType: nextCtx.plantType || 'commercial_stp',
// //       selectedSymptomIds: nextCtx.selectedSymptomIds,
// //       guidedAnswers: nextCtx.guidedAnswers
// //     });
// //     const nextQ = visible.find((q) => !nextCtx.guidedAnswers[q.id]);
// //     if (nextQ) {
// //       const idx = visible.findIndex((q) => q.id === nextQ.id) + 1;
// //       appendTurn(userLabel, {
// //         id: `a-${Date.now()}`,
// //         role: 'assistant',
// //         content: `**${idx}/${visible.length}. ${nextQ.title[language]}**${
// //           nextQ.helpText ? `\n${nextQ.helpText[language]}` : ''
// //         }`,
// //         widget: { type: 'guided_question', questionId: nextQ.id }
// //       });
// //     } else {
// //       appendTurn(userLabel, {
// //         id: `a-${Date.now()}`,
// //         role: 'assistant',
// //         content:
// //           language === 'hi'
// //             ? '**3. लक्षण चेकलिस्ट (वैकल्पिक):**\nनीचे से दिख रहे लक्षण चुनें, या वॉइस/फोटो भेजकर आगे बढ़ें।'
// //             : '**3. Symptom Checklist (0–11, optional):**\nSelect any matching symptoms below, or continue to optional plant readings.',
// //         widget: { type: 'symptom_checklist' }
// //       });
// //     }
// //   }

// //   function handleConfirmTankVolume(volOverride?: number) {
// //     const vol = volOverride ?? (Number(draftVolumeKL) > 0 ? Number(draftVolumeKL) : 100);
// //     const flow = draftFlowKLD.trim() ? Number(draftFlowKLD) : null;
// //     const nextCtx: ChatbotContext = {
// //       ...context,
// //       tankVolumeKL: vol,
// //       readings: {
// //         ...context.readings,
// //         ...(flow && Number.isFinite(flow) ? { flowKLD: flow } : {})
// //       }
// //     };
// //     setContext(nextCtx);
// //     const label = flow ? `${vol} KL (${flow} KLD)` : `${vol} KL`;
// //     askNextGuidedOrSymptoms(nextCtx, label);
// //   }

// //   function handleAnswerGuidedQuestion(
// //     questionId: string,
// //     optionId: string,
// //     label: string,
// //     mapsToSymptomId?: string,
// //     customText?: string
// //   ) {
// //     if (optionId === 'custom') {
// //       if (!customText?.trim()) return;
// //       setUsedCustomInput(true);
// //     }
// //     const nextGuided = {
// //       ...context.guidedAnswers,
// //       [questionId]: { optionId, customText: customText?.trim() }
// //     };
// //     const nextSymptoms =
// //       mapsToSymptomId && !context.selectedSymptomIds.includes(mapsToSymptomId)
// //         ? [...context.selectedSymptomIds, mapsToSymptomId]
// //         : context.selectedSymptomIds;
// //     const nextCtx: ChatbotContext = {
// //       ...context,
// //       guidedAnswers: nextGuided,
// //       selectedSymptomIds: nextSymptoms,
// //       industrySector: resolveGuidedSectorLabel(nextGuided, language) || context.industrySector
// //     };
// //     setContext(nextCtx);
// //     askNextGuidedOrSymptoms(nextCtx, customText?.trim() || label);
// //   }

// //   function handleContinueFromSymptoms() {
// //     const count = context.selectedSymptomIds.length;
// //     const label =
// //       language === 'hi'
// //         ? count > 0
// //           ? `${count} लक्षण चुने गए`
// //           : 'चेकलिस्ट से आगे बढ़ें'
// //         : count > 0
// //           ? `Selected ${count} symptom(s)`
// //           : 'Continue to readings';
// //     appendTurn(label, {
// //       id: `a-${Date.now()}`,
// //       role: 'assistant',
// //       content:
// //         language === 'hi'
// //           ? '**4. वैकल्पिक प्लांट रीडिंग (DO, pH, NH3-N, MLSS, SV30):**\nउपलब्ध रीडिंग दर्ज करें या सीधे जांच के लिए स्किप करें।'
// //           : '**4. Optional Plant Readings (DO, pH, NH3-N, MLSS, SV30):**\nEnter any available readings below, or skip to get your diagnosis now.',
// //       widget: { type: 'readings_form' }
// //     });
// //   }

// //   function toggleSymptom(symptomId: string) {
// //     setContext((prev) => ({
// //       ...prev,
// //       selectedSymptomIds: prev.selectedSymptomIds.includes(symptomId)
// //         ? prev.selectedSymptomIds.filter((id) => id !== symptomId)
// //         : [...prev.selectedSymptomIds, symptomId]
// //     }));
// //   }

// //   function updateReading(key: keyof PlantReadings, raw: string) {
// //     const val = raw.trim() === '' ? null : Number(raw);
// //     setContext((prev) => ({
// //       ...prev,
// //       readings: {
// //         ...prev.readings,
// //         [key]: Number.isFinite(val) ? val : null
// //       }
// //     }));
// //   }

// //   async function compressImageIfNeeded(file: File): Promise<string> {
// //     const rawUrl = await new Promise<string>((resolve) => {
// //       const reader = new FileReader();
// //       reader.onload = () => resolve(String(reader.result || ''));
// //       reader.readAsDataURL(file);
// //     });
// //     if (!rawUrl || file.size <= 900_000) return rawUrl;
// //     try {
// //       const img = new Image();
// //       await new Promise<void>((res, rej) => {
// //         img.onload = () => res();
// //         img.onerror = () => rej();
// //         img.src = rawUrl;
// //       });
// //       const maxDim = 1280;
// //       const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
// //       const canvas = document.createElement('canvas');
// //       canvas.width = Math.round(img.width * scale);
// //       canvas.height = Math.round(img.height * scale);
// //       const ctx = canvas.getContext('2d');
// //       if (!ctx) return rawUrl;
// //       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
// //       return canvas.toDataURL('image/jpeg', 0.82);
// //     } catch {
// //       return rawUrl;
// //     }
// //   }

// //   async function handlePhotoFiles(files: FileList | null) {
// //     if (!files) return;
// //     setErrorMsg(null);
// //     const remaining = 5 - photos.length;
// //     const selected = Array.from(files).slice(0, remaining);
// //     const loaded: ChatPhoto[] = [];
// //     for (const file of selected) {
// //       if (!file.type.startsWith('image/')) continue;
// //       const dataUrl = await compressImageIfNeeded(file);
// //       if (dataUrl.length > 5_500_000) {
// //         setErrorMsg(language === 'hi' ? 'फोटो बहुत बड़ी है (अधिकतम 4 MB)।' : 'Photo is too large (max 4 MB).');
// //         continue;
// //       }
// //       if (dataUrl) {
// //         loaded.push({ name: file.name, mimeType: 'image/jpeg', dataUrl, category: 'site' });
// //       }
// //     }
// //     if (loaded.length > 0) {
// //       setPhotos((prev) => [...prev, ...loaded].slice(0, 5));
// //     }
// //   }

// //   async function handleTranslateInput() {
// //     if (!input.trim() || translating) return;
// //     setTranslating(true);
// //     setErrorMsg(null);
// //     try {
// //       const res = await fetch('/api/translate', {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify({ text: input, targetLanguage: preferredLanguage })
// //       });
// //       if (!res.ok) throw new Error('Translation unavailable');
// //       const data = (await res.json()) as { translatedText?: string };
// //       if (data.translatedText) setInput(data.translatedText);
// //     } catch {
// //       setErrorMsg(language === 'hi' ? 'अनुवाद उपलब्ध नहीं है।' : 'Translation unavailable right now.');
// //     } finally {
// //       setTranslating(false);
// //     }
// //   }

// //   function startBrowserSpeechFallback(): boolean {
// //     const win = window as unknown as {
// //       SpeechRecognition?: new () => {
// //         lang: string;
// //         interimResults: boolean;
// //         continuous?: boolean;
// //         onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
// //         onerror: () => void;
// //         start: () => void;
// //         stop: () => void;
// //       };
// //       webkitSpeechRecognition?: new () => {
// //         lang: string;
// //         interimResults: boolean;
// //         continuous?: boolean;
// //         onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
// //         onerror: () => void;
// //         start: () => void;
// //         stop: () => void;
// //       };
// //     };
// //     const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
// //     if (!SpeechRec) return false;
// //     try {
// //       const rec = new SpeechRec();
// //       rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
// //       rec.interimResults = true;
// //       rec.continuous = true;
// //       liveSpeechTextRef.current = '';
// //       rec.onresult = (event) => {
// //         const parts: string[] = [];
// //         for (let i = 0; i < event.results.length; i += 1) {
// //           const t = event.results[i]?.[0]?.transcript?.trim();
// //           if (t) parts.push(t);
// //         }
// //         const combined = parts.join(' ').trim();
// //         if (combined) liveSpeechTextRef.current = combined;
// //       };
// //       rec.onerror = () => {};
// //       rec.start();
// //       speechRecRef.current = rec;
// //       return true;
// //     } catch {
// //       return false;
// //     }
// //   }

// //   async function toggleRecording() {
// //     if (recording) {
// //       mediaRecorderRef.current?.stop();
// //       try {
// //         speechRecRef.current?.stop();
// //       } catch {
// //         // ignore
// //       }
// //       setRecording(false);
// //       return;
// //     }
// //     setErrorMsg(null);
// //     liveSpeechTextRef.current = '';

// //     if (!navigator.mediaDevices?.getUserMedia) {
// //       if (startBrowserSpeechFallback()) {
// //         setRecording(true);
// //         return;
// //       }
// //       setErrorMsg(
// //         language === 'hi'
// //           ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। कृपया अपना सवाल लिखें।'
// //           : 'Microphone capture is unavailable in this browser. Please type your question.'
// //       );
// //       return;
// //     }

// //     try {
// //       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
// //       const recorder = new MediaRecorder(stream);
// //       audioChunksRef.current = [];
// //       startBrowserSpeechFallback();

// //       recorder.ondataavailable = (ev) => {
// //         if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
// //       };
// //       recorder.onstop = async () => {
// //         stream.getTracks().forEach((t) => t.stop());
// //         try {
// //           speechRecRef.current?.stop();
// //         } catch {
// //           // ignore
// //         }
// //         const cleanMime = (recorder.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
// //         const blob = new Blob(audioChunksRef.current, { type: cleanMime });
// //         if (blob.size < 400) {
// //           if (liveSpeechTextRef.current) {
// //             const fallbackText = liveSpeechTextRef.current;
// //             setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
// //           }
// //           return;
// //         }
// //         const dataUrl = await new Promise<string>((resolve) => {
// //           const reader = new FileReader();
// //           reader.onload = () => resolve(String(reader.result || ''));
// //           reader.readAsDataURL(blob);
// //         });
// //         if (!dataUrl) return;
// //         setTranscribing(true);
// //         try {
// //           const res = await fetch('/api/transcribe', {
// //             method: 'POST',
// //             headers: { 'Content-Type': 'application/json' },
// //             body: JSON.stringify({ audioDataUrl: dataUrl, language, preferredLanguage })
// //           });
// //           if (!res.ok) throw new Error('Transcription failed');
// //           const data = (await res.json()) as { transcript?: string };
// //           const finalTranscript = (data.transcript || '').trim() || liveSpeechTextRef.current;
// //           if (finalTranscript) {
// //             setInput((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
// //           }
// //         } catch {
// //           if (liveSpeechTextRef.current) {
// //             const fallbackText = liveSpeechTextRef.current;
// //             setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
// //           } else {
// //             setErrorMsg(
// //               language === 'hi'
// //                 ? 'वॉइस ट्रांसक्रिप्शन उपलब्ध नहीं है — कृपया अपना सवाल लिखें।'
// //                 : 'Voice transcription unavailable right now — please type your question.'
// //             );
// //           }
// //         } finally {
// //           setTranscribing(false);
// //         }
// //       };
// //       mediaRecorderRef.current = recorder;
// //       recorder.start();
// //       setRecording(true);
// //     } catch {
// //       if (startBrowserSpeechFallback()) {
// //         setRecording(true);
// //         return;
// //       }
// //       setErrorMsg(
// //         language === 'hi'
// //           ? 'माइक्रोफ़ोन अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें।'
// //           : 'Microphone access denied. Please allow microphone permission in your browser.'
// //       );
// //     }
// //   }

// //   async function playTts(msg: ChatMessage) {
// //     if (playingMsgId === msg.id) {
// //       audioElRef.current?.pause();
// //       setPlayingMsgId(null);
// //       return;
// //     }
// //     setPlayingMsgId(msg.id);
// //     try {
// //       const clean = msg.content.replace(/\*\*/g, '');
// //       const res = await fetch('/api/tts', {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify({ text: clean, language })
// //       });
// //       if (!res.ok) throw new Error('TTS unavailable');
// //       const data = (await res.json()) as { audioBase64: string; mimeType: string };
// //       const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
// //       audioElRef.current = audio;
// //       audio.onended = () => setPlayingMsgId(null);
// //       audio.onerror = () => setPlayingMsgId(null);
// //       await audio.play();
// //     } catch {
// //       setPlayingMsgId(null);
// //       setErrorMsg(language === 'hi' ? 'ऑडियो प्लेबैक उपलब्ध नहीं है।' : 'Audio playback is unavailable right now.');
// //     }
// //   }

// //   async function sendMessage(overrideText?: string, options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean }) {
// //     const generateDiagnosis = Boolean(options?.generateDiagnosis);
// //     const isPredefinedFlow = Boolean(options?.predefinedFlow) && !usedCustomInput && photos.length === 0;
// //     const text = (overrideText !== undefined ? overrideText : input).trim();
// //     const attachedPhotos = overrideText !== undefined ? [] : photos;
// //     if ((!text && attachedPhotos.length === 0 && !generateDiagnosis) || sending) return;

// //     const displayText =
// //       text ||
// //       (generateDiagnosis
// //         ? language === 'hi'
// //           ? 'रिपोर्ट बनाएं'
// //           : 'Run Diagnosis'
// //         : language === 'hi'
// //           ? 'प्लांट की फोटो भेजी गई'
// //           : 'Attached plant photo(s)');

// //     const userMsg: ChatMessage = {
// //       id: `u-${Date.now()}`,
// //       role: 'user',
// //       content: displayText,
// //       photos: attachedPhotos.length > 0 ? attachedPhotos : undefined
// //     };

// //     const nextHistory = [...messages, userMsg]
// //       .filter((m) => m.id !== 'welcome')
// //       .slice(-8)
// //       .map((m) => ({ role: m.role, content: m.content }));

// //     setMessages((prev) => [...prev, userMsg]);
// //     if (overrideText === undefined) {
// //       setInput('');
// //       setPhotos([]);
// //     }
// //     setErrorMsg(null);
// //     setLastRetryArgs(null);
// //     setSending(true);

// //     try {
// //       const res = await fetch('/api/chatbot/message', {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify({
// //           message: displayText,
// //           language,
// //           preferredLanguage,
// //           sessionId,
// //           generateDiagnosis,
// //           isPredefinedFlow,
// //           context: {
// //             ...context,
// //             industrySector: resolveGuidedSectorLabel(context.guidedAnswers, language) || context.industrySector
// //           },
// //           history: nextHistory,
// //           photos: attachedPhotos.length > 0 ? attachedPhotos : undefined
// //         })
// //       });
// //       if (!res.ok) {
// //         const errBody = await res.json().catch(() => ({}));
// //         throw new Error(errBody.detail || 'Chat request failed');
// //       }
// //       const data = await res.json();
// //       if (data.sessionId) setSessionId(data.sessionId);
// //       if (data.updatedContext) setContext(data.updatedContext);

// //       const botMsg: ChatMessage = {
// //         id: `a-${Date.now()}`,
// //         role: 'assistant',
// //         content: data.reply || '',
// //         quickReplies: data.quickReplies || [],
// //         safetyWarnings: data.safetyWarnings || [],
// //         recommendedProducts: data.recommendedProducts || [],
// //         fullReport: data.fullReport || null,
// //         routingMode: data.routingMode,
// //         shouldEscalateToTeam: Boolean(data.shouldEscalateToTeam)
// //       };
// //       setMessages((prev) => [...prev, botMsg]);
// //     } catch (err) {
// //       setLastRetryArgs({ text: displayText, options });
// //       setErrorMsg(err instanceof Error ? err.message : 'Unable to reach JalGuru right now.');
// //     } finally {
// //       setSending(false);
// //     }
// //   }

// //   async function handleLeadSubmit(e: React.FormEvent) {
// //     e.preventDefault();
// //     setLeadError(null);
// //     const validation = validateLeadForm(leadForm);
// //     if (!validation.valid) {
// //       const firstErr = Object.values(validation.errors).find(Boolean);
// //       setLeadError(firstErr || 'Please fill required contact fields and consent.');
// //       return;
// //     }
// //     setLeadSubmitting(true);
// //     try {
// //       const res = await fetch('/api/leads', {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify({
// //           ...leadForm,
// //           plantType: context.plantType || 'commercial_stp',
// //           tankVolumeKL: context.tankVolumeKL || 100,
// //           descriptionText: messages
// //             .filter((m) => m.role === 'user')
// //             .map((m) => m.content)
// //             .join(' | '),
// //           selectedSymptomIds: context.selectedSymptomIds,
// //           readings: context.readings,
// //           report: latestReport || {
// //             id: sessionId || `chat-${Date.now()}`,
// //             primaryDiagnosis: 'Chatbot Technical Consultation Request',
// //             recommendedProducts: []
// //           },
// //           sessionId
// //         })
// //       });
// //       if (!res.ok) {
// //         const errBody = await res.json().catch(() => ({}));
// //         throw new Error(errBody.detail || 'Failed to submit request');
// //       }
// //       const data = await res.json();
// //       setLeadSubmittedId(data.lead?.id || 'submitted');
// //       setShowLeadForm(false);
// //     } catch (err) {
// //       setLeadError(err instanceof Error ? err.message : 'Unable to submit request.');
// //     } finally {
// //       setLeadSubmitting(false);
// //     }
// //   }

// //   function renderInChatWidget(widget: InChatWidget, isActive: boolean) {
// //     if (widget.type === 'plant_category') {
// //       return (
// //         <div className="mt-3 grid grid-cols-2 gap-2">
// //           {PLANT_CARDS.map((card) => {
// //             const selected = context.plantType === card.id;
// //             return (
// //               <button
// //                 key={card.id}
// //                 type="button"
// //                 disabled={!isActive || sending}
// //                 onClick={() => handleSelectPlantCategory(card.id)}
// //                 className={`cursor-pointer rounded-xl border p-2.5 text-left transition disabled:cursor-default ${
// //                   selected
// //                     ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-white'
// //                     : 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50/50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-600'
// //                 }`}
// //               >
// //                 <span className="block text-xs font-bold">{card.title[language]}</span>
// //                 <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">{card.sub[language]}</span>
// //               </button>
// //             );
// //           })}
// //         </div>
// //       );
// //     }

// //     if (widget.type === 'tank_volume') {
// //       return (
// //         <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900">
// //           <div className="flex flex-wrap gap-1.5">
// //             {VOLUME_PRESETS.map((vol) => (
// //               <button
// //                 key={vol}
// //                 type="button"
// //                 disabled={!isActive || sending}
// //                 onClick={() => {
// //                   setDraftVolumeKL(String(vol));
// //                   handleConfirmTankVolume(vol);
// //                 }}
// //                 className="cursor-pointer rounded-full border border-sky-300 bg-sky-50 px-3 py-1 font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
// //               >
// //                 {vol} KL
// //               </button>
// //             ))}
// //           </div>
// //           {isActive && (
// //             <div className="flex flex-wrap items-center gap-2">
// //               <input
// //                 type="number"
// //                 min={1}
// //                 value={draftVolumeKL}
// //                 onChange={(e) => setDraftVolumeKL(e.target.value)}
// //                 placeholder="KL"
// //                 className="w-20 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
// //               />
// //               <input
// //                 type="number"
// //                 min={1}
// //                 value={draftFlowKLD}
// //                 onChange={(e) => setDraftFlowKLD(e.target.value)}
// //                 placeholder={language === 'hi' ? 'फ्लो KLD (वैकल्पिक)' : 'Flow KLD (opt)'}
// //                 className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
// //               />
// //               <button
// //                 type="button"
// //                 onClick={() => handleConfirmTankVolume()}
// //                 className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-1 font-semibold text-white hover:bg-emerald-800"
// //               >
// //                 {language === 'hi' ? 'आगे बढ़ें' : 'Confirm'}
// //               </button>
// //             </div>
// //           )}
// //         </div>
// //       );
// //     }

// //     if (widget.type === 'guided_question') {
// //       const visible = getVisibleGuidedQuestions({
// //         plantType: context.plantType || 'commercial_stp',
// //         selectedSymptomIds: context.selectedSymptomIds,
// //         guidedAnswers: context.guidedAnswers
// //       });
// //       const q = visible.find((item) => item.id === widget.questionId);
// //       if (!q) return null;
// //       const selectedOpt = context.guidedAnswers[q.id]?.optionId;
// //       const customDraft = customGuidedInputs[q.id] || '';
// //       return (
// //         <div className="mt-3 space-y-2">
// //           <div className="flex flex-wrap gap-1.5">
// //             {q.options.map((opt) => (
// //               <button
// //                 key={opt.id}
// //                 type="button"
// //                 disabled={!isActive || sending}
// //                 onClick={() =>
// //                   handleAnswerGuidedQuestion(q.id, opt.id, opt.label[language], opt.mapsToSymptomId)
// //                 }
// //                 className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-default ${
// //                   selectedOpt === opt.id
// //                     ? 'border-emerald-700 bg-emerald-700 text-white'
// //                     : 'border-sky-300 bg-white text-slate-800 hover:bg-sky-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
// //                 }`}
// //               >
// //                 {opt.label[language]}
// //               </button>
// //             ))}
// //           </div>
// //           {q.allowCustom && isActive && (
// //             <div className="flex items-center gap-1.5">
// //               <input
// //                 type="text"
// //                 value={customDraft}
// //                 onChange={(e) => setCustomGuidedInputs((p) => ({ ...p, [q.id]: e.target.value }))}
// //                 placeholder={language === 'hi' ? 'अन्य (अपना उत्तर लिखें)...' : 'Other (type your own)...'}
// //                 className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-900"
// //               />
// //               <button
// //                 type="button"
// //                 disabled={!customDraft.trim()}
// //                 onClick={() =>
// //                   handleAnswerGuidedQuestion(q.id, 'custom', customDraft.trim(), undefined, customDraft.trim())
// //                 }
// //                 className="cursor-pointer rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40"
// //               >
// //                 {language === 'hi' ? 'भेजें' : 'Next'}
// //               </button>
// //             </div>
// //           )}
// //         </div>
// //       );
// //     }

// //     if (widget.type === 'symptom_checklist') {
// //       return (
// //         <div className="mt-3 space-y-2.5">
// //           <div className="flex flex-wrap gap-1.5">
// //             {publishedProblems.map((prob) => {
// //               const active = context.selectedSymptomIds.includes(prob.id);
// //               return (
// //                 <button
// //                   key={prob.id}
// //                   type="button"
// //                   disabled={!isActive || sending}
// //                   onClick={() => toggleSymptom(prob.id)}
// //                   className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium disabled:cursor-default ${
// //                     active
// //                       ? 'border-sky-700 bg-sky-700 text-white'
// //                       : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
// //                   }`}
// //                 >
// //                   {prob.name[language]}
// //                 </button>
// //               );
// //             })}
// //           </div>
// //           {isActive && (
// //             <button
// //               type="button"
// //               onClick={handleContinueFromSymptoms}
// //               className="cursor-pointer rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
// //             >
// //               {language === 'hi' ? 'आगे: वैकल्पिक रीडिंग →' : 'Next: Optional Readings →'}
// //             </button>
// //           )}
// //         </div>
// //       );
// //     }

// //     if (widget.type === 'readings_form') {
// //       return (
// //         <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900">
// //           <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
// //             {READING_FIELDS.map((f) => (
// //               <label
// //                 key={f.key}
// //                 className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
// //               >
// //                 <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
// //                   {f.label} {f.unit ? `(${f.unit})` : ''}
// //                 </span>
// //                 <input
// //                   type="number"
// //                   step="any"
// //                   disabled={!isActive || sending}
// //                   placeholder={f.placeholder}
// //                   value={context.readings[f.key] ?? ''}
// //                   onChange={(e) => updateReading(f.key, e.target.value)}
// //                   className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-900 outline-none dark:text-white"
// //                 />
// //               </label>
// //             ))}
// //           </div>
// //           {isActive && (
// //             <div className="flex flex-wrap gap-2">
// //               <button
// //                 type="button"
// //                 disabled={sending}
// //                 onClick={() =>
// //                   void sendMessage(
// //                     language === 'hi' ? 'चयनित विकल्पों से जांच रिपोर्ट दिखाएं' : 'Run diagnosis with my selected options',
// //                     { generateDiagnosis: true, predefinedFlow: true }
// //                   )
// //                 }
// //                 className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
// //               >
// //                 <Sparkles className="size-3.5" aria-hidden="true" />
// //                 <span>{language === 'hi' ? 'रिपोर्ट प्राप्त करें' : 'Get Diagnosis'}</span>
// //               </button>
// //               <button
// //                 type="button"
// //                 disabled={sending}
// //                 onClick={() =>
// //                   void sendMessage(
// //                     language === 'hi' ? 'रीडिंग स्किप करके रिपोर्ट दिखाएं' : 'Skip readings and run diagnosis',
// //                     { generateDiagnosis: true, predefinedFlow: true }
// //                   )
// //                 }
// //                 className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
// //               >
// //                 {language === 'hi' ? 'स्किप करें और जांचें' : 'Skip & Diagnose'}
// //               </button>
// //             </div>
// //           )}
// //         </div>
// //       );
// //     }

// //     return null;
// //   }

// //   return (
// //     <>
// //       {!open && !embedded && (
// //         <button
// //           type="button"
// //           onClick={() => onOpenChange(true)}
// //           aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट खोलें' : 'Open Ask JalGuru Chatbot'}
// //           className="fixed right-4 bottom-4 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-emerald-700/20 bg-emerald-700 py-2 pr-4 pl-2 text-sm font-semibold text-white shadow-xl transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:right-6 sm:bottom-6"
// //         >
// //           <img
// //             src={jalguruAvatar}
// //             alt=""
// //             width={36}
// //             height={36}
// //             className="size-9 rounded-full object-cover ring-2 ring-white/80"
// //           />
// //           <span className="flex items-center gap-1.5">
// //             <MessageSquareText className="size-4" aria-hidden="true" />
// //             <span>{language === 'hi' ? 'जलगुरुजी से पूछें' : 'Ask JalGuru'}</span>
// //           </span>
// //         </button>
// //       )}

// //       {(open || embedded) && (
// //         <div
// //           role={embedded ? undefined : 'dialog'}
// //           aria-modal={embedded ? undefined : true}
// //           aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट' : 'Ask JalGuru Chatbot'}
// //           className={
// //             embedded
// //               ? 'flex h-screen w-full flex-col bg-white dark:bg-slate-900'
// //               : 'fixed inset-0 z-50 flex items-end justify-end bg-slate-950/40 backdrop-blur-[1px] sm:p-4'
// //           }
// //         >
// //           <div
// //             className={
// //               embedded
// //                 ? 'flex h-full w-full flex-col overflow-hidden bg-white dark:bg-slate-900'
// //                 : 'flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(90vh,780px)] sm:max-w-xl sm:rounded-2xl sm:border sm:border-slate-200 dark:bg-slate-900 dark:sm:border-slate-800'
// //             }
// //           >
// //             {/* Clean Header (no toolbar clutter) */}
// //             <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-gradient-to-r from-sky-900 to-emerald-800 px-4 py-3 text-white dark:border-slate-800">
// //               <div className="flex items-center gap-2.5">
// //                 <img
// //                   src={jalguruAvatar}
// //                   alt="JalGuru"
// //                   width={40}
// //                   height={40}
// //                   className="size-9 rounded-full object-cover ring-2 ring-white/70 sm:size-10"
// //                 />
// //                 <div>
// //                   <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight sm:text-base">
// //                     <span>{language === 'hi' ? 'जलगुरुजी से पूछें' : 'Ask JalGuru'}</span>
// //                     <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-sky-50">
// //                       {progressLabel}
// //                     </span>
// //                   </h2>
// //                   <p className="text-[11px] text-sky-100">
// //                     {language === 'hi' ? 'STP / ETP इंटरैक्टिव प्लांट डॉक्टर' : 'Interactive STP & ETP Plant Doctor'}
// //                   </p>
// //                 </div>
// //               </div>
// //               <div className="flex items-center gap-1">
// //                 <select
// //                   aria-label="Preferred response language"
// //                   value={preferredLanguage}
// //                   onChange={(e) => setPreferredLanguage(e.target.value)}
// //                   className="rounded-lg border border-white/25 bg-white/10 px-2 py-1 text-xs font-medium text-white outline-none"
// //                 >
// //                   {PREFERRED_LANGUAGES.map((l) => (
// //                     <option key={l} value={l} className="text-slate-900">
// //                       {l}
// //                     </option>
// //                   ))}
// //                 </select>
// //                 <button
// //                   type="button"
// //                   onClick={handleReset}
// //                   title={language === 'hi' ? 'नई चैट शुरू करें' : 'New conversation'}
// //                   className="cursor-pointer rounded-lg p-1.5 text-white/85 hover:bg-white/15 hover:text-white"
// //                 >
// //                   <RotateCcw className="size-4" aria-hidden="true" />
// //                 </button>
// //                 {!embedded && (
// //                   <button
// //                     type="button"
// //                     onClick={() => onOpenChange(false)}
// //                     aria-label={language === 'hi' ? 'चैट बंद करें' : 'Close chat'}
// //                     className="cursor-pointer rounded-lg p-1.5 text-white/85 hover:bg-white/15 hover:text-white"
// //                   >
// //                     <X className="size-5" aria-hidden="true" />
// //                   </button>
// //                 )}
// //               </div>
// //             </div>

// //             {/* Messages */}
// //             <div aria-live="polite" className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
// //               {messages.map((msg, idx) => {
// //                 const isLastAssistant = msg.role === 'assistant' && idx === messages.length - 1;
// //                 return (
// //                   <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
// //                     <div
// //                       className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm ${
// //                         msg.role === 'user'
// //                           ? 'bg-sky-700 text-white'
// //                           : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-100'
// //                       }`}
// //                     >
// //                       {msg.photos && msg.photos.length > 0 && (
// //                         <div className="mb-2 flex flex-wrap gap-1.5">
// //                           {msg.photos.map((ph, pIdx) => (
// //                             <div key={pIdx} className="relative">
// //                               <img
// //                                 src={ph.dataUrl}
// //                                 alt={ph.name}
// //                                 className="size-16 rounded-lg object-cover ring-1 ring-white/40"
// //                               />
// //                               {ph.category && (
// //                                 <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-950/75 px-1 text-[9px] text-white">
// //                                   {ph.category}
// //                                 </span>
// //                               )}
// //                             </div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       <div className="space-y-1">{renderFormattedText(msg.content)}</div>

// //                       {/* In-Chat Interactive Step Widget */}
// //                       {msg.widget && renderInChatWidget(msg.widget, isLastAssistant)}

// //                       {/* Safety Warnings */}
// //                       {msg.safetyWarnings && msg.safetyWarnings.length > 0 && (
// //                         <div className="mt-2.5 space-y-1.5">
// //                           {msg.safetyWarnings.map((w) => (
// //                             <div
// //                               key={w.code}
// //                               className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
// //                                 w.severity === 'critical'
// //                                   ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200'
// //                                   : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-200'
// //                               }`}
// //                             >
// //                               <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
// //                               <div>
// //                                 <p className="font-bold">{w.title[language]}</p>
// //                                 <p className="mt-0.5">{w.message[language]}</p>
// //                               </div>
// //                             </div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       {/* Full Diagnosis Details */}
// //                       {msg.fullReport && (
// //                         <div className="mt-3 space-y-2 rounded-xl border border-sky-200 bg-white p-2.5 text-xs dark:border-sky-900/60 dark:bg-slate-900">
// //                           {msg.fullReport.likelyCauses.length > 0 && (
// //                             <div>
// //                               <p className="font-bold text-slate-900 dark:text-white">
// //                                 {language === 'hi' ? 'संभावित कारण:' : 'Likely Causes:'}
// //                               </p>
// //                               <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
// //                                 {msg.fullReport.likelyCauses.slice(0, 3).map((c, i) => (
// //                                   <li key={i}>{c}</li>
// //                                 ))}
// //                               </ul>
// //                             </div>
// //                           )}
// //                           {msg.fullReport.checksToday.length > 0 && (
// //                             <div>
// //                               <p className="font-bold text-slate-900 dark:text-white">
// //                                 {language === 'hi' ? 'आज की जांच:' : 'Checks Today:'}
// //                               </p>
// //                               <ul className="mt-1 list-decimal space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
// //                                 {msg.fullReport.checksToday.slice(0, 4).map((c, i) => (
// //                                   <li key={i}>{c}</li>
// //                                 ))}
// //                               </ul>
// //                             </div>
// //                           )}
// //                         </div>
// //                       )}

// //                       {/* Recommended Products */}
// //                       {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
// //                         <div className="mt-3 space-y-2">
// //                           {msg.recommendedProducts.map((prod) => (
// //                             <div
// //                               key={prod.productId}
// //                               className="rounded-xl border border-emerald-200 bg-white p-2.5 text-xs shadow-xs dark:border-emerald-900/60 dark:bg-slate-900"
// //                             >
// //                               <div className="flex items-start justify-between gap-2">
// //                                 <div>
// //                                   <p className="font-bold text-emerald-800 dark:text-emerald-300">{prod.productName}</p>
// //                                   <p className="text-[11px] text-slate-500 dark:text-slate-400">{prod.category}</p>
// //                                 </div>
// //                                 <div className="flex items-center gap-2">
// //                                   <a
// //                                     href={`https://wa.me/919818588486?text=${encodeURIComponent(
// //                                       `Namaste Superweld Team, I need quote & dosing confirmation for ${prod.productName} (${prod.calculatedDoseRange}).`
// //                                     )}`}
// //                                     target="_blank"
// //                                     rel="noopener noreferrer"
// //                                     className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
// //                                   >
// //                                     {language === 'hi' ? 'कोटेशन' : 'Quote'}
// //                                   </a>
// //                                   {prod.datasheetUrl && (
// //                                     <a
// //                                       href={prod.datasheetUrl}
// //                                       target="_blank"
// //                                       rel="noopener noreferrer"
// //                                       className="inline-flex items-center gap-0.5 font-semibold text-sky-700 hover:underline dark:text-sky-400"
// //                                     >
// //                                       <span>{language === 'hi' ? 'देखें' : 'View'}</span>
// //                                       <ExternalLink className="size-3" aria-hidden="true" />
// //                                     </a>
// //                                   )}
// //                                 </div>
// //                               </div>
// //                               <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
// //                                 {language === 'hi' ? 'अनुमानित डोज़:' : 'Est. Dose:'} {prod.calculatedDoseRange}
// //                               </p>
// //                               <p className="mt-0.5 text-slate-600 dark:text-slate-300">{prod.dosingSchedule}</p>
// //                               {prod.precautions && (
// //                                 <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
// //                                   <strong>{language === 'hi' ? 'सावधानी:' : 'Precaution:'}</strong> {prod.precautions}
// //                                 </p>
// //                               )}
// //                             </div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       {/* Assistant footer controls */}
// //                       {msg.role === 'assistant' && msg.id !== 'welcome' && !msg.widget && (
// //                         <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
// //                           <span>
// //                             {msg.routingMode === 'ai'
// //                               ? 'JalGuru AI'
// //                               : language === 'hi'
// //                                 ? 'प्री-डिफ़ाइंड नॉलेज बेस'
// //                                 : 'Predefined Knowledge Base'}
// //                           </span>
// //                           <div className="flex items-center gap-1">
// //                             <button
// //                               type="button"
// //                               onClick={() => void handleCopySummary(msg)}
// //                               title={language === 'hi' ? 'कॉपी करें' : 'Copy summary'}
// //                               className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-200/70 dark:hover:bg-slate-700"
// //                             >
// //                               {copiedMsgId === msg.id ? (
// //                                 <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
// //                               ) : (
// //                                 <Copy className="size-3.5" aria-hidden="true" />
// //                               )}
// //                             </button>
// //                             <button
// //                               type="button"
// //                               onClick={() => void handleFeedback(msg.id, 'up')}
// //                               aria-label="Helpful"
// //                               className={`cursor-pointer rounded p-1 hover:bg-slate-200/70 dark:hover:bg-slate-700 ${
// //                                 feedbackMap[msg.id] === 'up' ? 'text-emerald-600' : ''
// //                               }`}
// //                             >
// //                               <ThumbsUp className="size-3.5" aria-hidden="true" />
// //                             </button>
// //                             <button
// //                               type="button"
// //                               onClick={() => void handleFeedback(msg.id, 'down')}
// //                               aria-label="Not helpful"
// //                               className={`cursor-pointer rounded p-1 hover:bg-slate-200/70 dark:hover:bg-slate-700 ${
// //                                 feedbackMap[msg.id] === 'down' ? 'text-rose-600' : ''
// //                               }`}
// //                             >
// //                               <ThumbsDown className="size-3.5" aria-hidden="true" />
// //                             </button>
// //                             <button
// //                               type="button"
// //                               onClick={() => playTts(msg)}
// //                               className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-200/70 dark:hover:bg-slate-700"
// //                             >
// //                               <Volume2 className="size-3.5" aria-hidden="true" />
// //                               <span>{playingMsgId === msg.id ? 'Stop' : language === 'hi' ? 'सुनें' : 'Listen'}</span>
// //                             </button>
// //                           </div>
// //                         </div>
// //                       )}
// //                     </div>

// //                     {/* Quick Replies on latest assistant turn */}
// //                     {isLastAssistant && msg.quickReplies && msg.quickReplies.length > 0 && (
// //                       <div className="mt-2 flex flex-wrap gap-1.5">
// //                         {msg.quickReplies.map((qr) => (
// //                           <button
// //                             key={qr.label}
// //                             type="button"
// //                             disabled={sending}
// //                             onClick={() => {
// //                               if (qr.value === '__OPEN_READINGS__') {
// //                                 handleContinueFromSymptoms();
// //                               } else {
// //                                 void sendMessage(qr.value);
// //                               }
// //                             }}
// //                             className="cursor-pointer rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-900 transition hover:bg-sky-100 disabled:opacity-50 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900"
// //                           >
// //                             {qr.label}
// //                           </button>
// //                         ))}
// //                       </div>
// //                     )}

// //                     {/* Escalation & Inline Lead Capture CTA */}
// //                     {isLastAssistant && (msg.shouldEscalateToTeam || msg.fullReport) && (
// //                       <div className="mt-2 flex flex-wrap items-center gap-2">
// //                         <button
// //                           type="button"
// //                           onClick={() => setShowLeadForm((v) => !v)}
// //                           className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
// //                         >
// //                           <span>
// //                             {showLeadForm
// //                               ? language === 'hi'
// //                                 ? 'फ़ॉर्म छुपाएं'
// //                                 : 'Hide Callback Form'
// //                               : language === 'hi'
// //                                 ? 'तकनीकी टीम से कॉल/मदद लें'
// //                                 : 'Request Technical Team Callback'}
// //                           </span>
// //                         </button>
// //                         <button
// //                           type="button"
// //                           onClick={() => {
// //                             onOpenChange(false);
// //                             onOpenFullDoctor();
// //                           }}
// //                           className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
// //                         >
// //                           <span>{language === 'hi' ? 'फुल पेज खोलें' : 'Open Full Page'}</span>
// //                         </button>
// //                         <a
// //                           href={
// //                             latestReport
// //                               ? buildWhatsAppUrl({
// //                                   plantType: context.plantType || 'commercial_stp',
// //                                   tankVolumeKL: context.tankVolumeKL || 50,
// //                                   report: latestReport,
// //                                   lead: leadForm
// //                                 })
// //                               : `https://wa.me/919818588486?text=${encodeURIComponent(
// //                                   `Namaste Superweld Team, please review my ${context.plantType || 'STP/ETP'} (${context.tankVolumeKL || 50} KL).`
// //                                 )}`
// //                           }
// //                           target="_blank"
// //                           rel="noopener noreferrer"
// //                           className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
// //                         >
// //                           <PhoneCall className="size-3.5" aria-hidden="true" />
// //                           <span>WhatsApp</span>
// //                         </a>
// //                       </div>
// //                     )}
// //                   </div>
// //                 );
// //               })}

// //               {/* Inline Lead Capture Form */}
// //               {showLeadForm && !leadSubmittedId && (
// //                 <form
// //                   onSubmit={handleLeadSubmit}
// //                   className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/60 p-3 text-xs dark:border-sky-900/60 dark:bg-slate-800/70"
// //                 >
// //                   <p className="font-bold text-slate-900 dark:text-white">
// //                     {language === 'hi' ? 'सुपरवेल्ड तकनीकी टीम से जुड़ें' : 'Connect with Superweld Technical Team'}
// //                   </p>
// //                   <div className="grid gap-2 sm:grid-cols-2">
// //                     <input
// //                       type="text"
// //                       placeholder={language === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Phone / WhatsApp *'}
// //                       value={leadForm.phone}
// //                       onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
// //                       className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
// //                     />
// //                     <input
// //                       type="email"
// //                       placeholder={language === 'hi' ? 'ईमेल (या मोबाइल)' : 'Email (or Phone)'}
// //                       value={leadForm.email}
// //                       onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
// //                       className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
// //                     />
// //                     <input
// //                       type="text"
// //                       placeholder={language === 'hi' ? 'नाम' : 'Full Name'}
// //                       value={leadForm.name}
// //                       onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
// //                       className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
// //                     />
// //                     <input
// //                       type="text"
// //                       placeholder={language === 'hi' ? 'कंपनी / शहर' : 'Company / City'}
// //                       value={leadForm.company}
// //                       onChange={(e) => setLeadForm((p) => ({ ...p, company: e.target.value }))}
// //                       className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
// //                     />
// //                   </div>
// //                   <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300">
// //                     <input
// //                       type="checkbox"
// //                       checked={leadForm.consentGiven}
// //                       onChange={(e) => setLeadForm((p) => ({ ...p, consentGiven: e.target.checked }))}
// //                       className="mt-0.5"
// //                     />
// //                     <span>
// //                       {language === 'hi'
// //                         ? 'मैं सुपरवेल्ड तकनीकी टीम से संपर्क करने की सहमति देता हूँ (DPDP).'
// //                         : 'I consent to Superweld contacting me regarding this plant report (DPDP).'}
// //                     </span>
// //                   </label>
// //                   {leadError && <p className="text-rose-600 dark:text-rose-300">{leadError}</p>}
// //                   <button
// //                     type="submit"
// //                     disabled={leadSubmitting}
// //                     className="w-full cursor-pointer rounded-lg bg-emerald-700 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
// //                   >
// //                     {leadSubmitting
// //                       ? language === 'hi'
// //                         ? 'भेजा जा रहा है...'
// //                         : 'Submitting...'
// //                       : language === 'hi'
// //                         ? 'सहायता अनुरोध भेजें'
// //                         : 'Submit Technical Request'}
// //                   </button>
// //                 </form>
// //               )}

// //               {leadSubmittedId && (
// //                 <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
// //                   <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
// //                   <span>
// //                     {language === 'hi'
// //                       ? 'आपका अनुरोध सुपरवेल्ड तकनीकी टीम को भेज दिया गया है!'
// //                       : 'Your plant report & callback request have been sent to the Superweld technical team!'}
// //                   </span>
// //                 </div>
// //               )}

// //               {sending && (
// //                 <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
// //                   <Loader2 className="size-4 animate-spin" aria-hidden="true" />
// //                   <span>{language === 'hi' ? 'जलगुरुजी सोच रहे हैं...' : 'JalGuru is analyzing...'}</span>
// //                 </div>
// //               )}

// //               {errorMsg && (
// //                 <div className="flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/60 dark:text-rose-200">
// //                   <span>{errorMsg}</span>
// //                   {lastRetryArgs && (
// //                     <button
// //                       type="button"
// //                       onClick={() => void sendMessage(lastRetryArgs.text, lastRetryArgs.options)}
// //                       className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded bg-rose-700 px-2 py-1 font-semibold text-white hover:bg-rose-800"
// //                     >
// //                       <RefreshCw className="size-3" aria-hidden="true" />
// //                       <span>{language === 'hi' ? 'पुनः प्रयास' : 'Retry'}</span>
// //                     </button>
// //                   )}
// //                 </div>
// //               )}
// //               <div ref={listEndRef} />
// //             </div>

// //             {/* Attached Photo Previews */}
// //             {photos.length > 0 && (
// //               <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
// //                 {photos.map((p, idx) => (
// //                   <div key={idx} className="relative flex flex-col items-center gap-1">
// //                     <img src={p.dataUrl} alt={p.name} className="size-12 rounded-lg object-cover" />
// //                     <select
// //                       aria-label="Photo category"
// //                       value={p.category || 'site'}
// //                       onChange={(e) =>
// //                         setPhotos((prev) =>
// //                           prev.map((item, i) =>
// //                             i === idx ? { ...item, category: e.target.value as PhotoCategory } : item
// //                           )
// //                         )
// //                       }
// //                       className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-900"
// //                     >
// //                       {PHOTO_CATEGORIES.map((cat) => (
// //                         <option key={cat.id} value={cat.id}>
// //                           {cat[language]}
// //                         </option>
// //                       ))}
// //                     </select>
// //                     <button
// //                       type="button"
// //                       onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
// //                       className="absolute -top-1.5 -right-1.5 cursor-pointer rounded-full bg-slate-900 p-0.5 text-white"
// //                       aria-label="Remove photo"
// //                     >
// //                       <X className="size-3" />
// //                     </button>
// //                   </div>
// //                 ))}
// //               </div>
// //             )}

// //             {/* Composer */}
// //             <form
// //               onSubmit={(e) => {
// //                 e.preventDefault();
// //                 void sendMessage();
// //               }}
// //               className="flex items-end gap-1.5 border-t border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
// //             >
// //               <input
// //                 ref={fileInputRef}
// //                 type="file"
// //                 accept="image/jpeg,image/png,image/webp"
// //                 multiple
// //                 className="hidden"
// //                 onChange={(e) => {
// //                   void handlePhotoFiles(e.target.files);
// //                   e.target.value = '';
// //                 }}
// //               />
// //               <button
// //                 type="button"
// //                 onClick={() => fileInputRef.current?.click()}
// //                 disabled={photos.length >= 5 || sending}
// //                 title={language === 'hi' ? 'फोटो जोड़ें (अधिकतम 5)' : 'Attach plant photos (max 5)'}
// //                 className="cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
// //               >
// //                 <ImagePlus className="size-4.5" aria-hidden="true" />
// //               </button>

// //               <button
// //                 type="button"
// //                 onClick={toggleRecording}
// //                 disabled={transcribing || sending}
// //                 title={recording ? `Stop (${recordingSeconds}s)` : language === 'hi' ? 'बोलकर लिखें' : 'Voice input'}
// //                 className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border p-2 text-xs font-semibold ${
// //                   recording
// //                     ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300'
// //                     : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
// //                 }`}
// //               >
// //                 {transcribing ? (
// //                   <Loader2 className="size-4.5 animate-spin" aria-hidden="true" />
// //                 ) : recording ? (
// //                   <>
// //                     <Square className="size-4" aria-hidden="true" />
// //                     <span>{recordingSeconds}s</span>
// //                   </>
// //                 ) : (
// //                   <Mic className="size-4.5" aria-hidden="true" />
// //                 )}
// //               </button>

// //               {input.trim() && preferredLanguage !== 'English' && (
// //                 <button
// //                   type="button"
// //                   onClick={handleTranslateInput}
// //                   disabled={translating}
// //                   title={`Translate to ${preferredLanguage}`}
// //                   className="cursor-pointer rounded-xl border border-slate-200 p-2 text-sky-700 hover:bg-sky-50 dark:border-slate-700 dark:text-sky-300 dark:hover:bg-slate-800"
// //                 >
// //                   {translating ? <Loader2 className="size-4 animate-spin" /> : <Languages className="size-4.5" />}
// //                 </button>
// //               )}

// //               <textarea
// //                 rows={1}
// //                 value={input}
// //                 onChange={(e) => setInput(e.target.value)}
// //                 onKeyDown={(e) => {
// //                   if (e.key === 'Enter' && !e.shiftKey) {
// //                     e.preventDefault();
// //                     void sendMessage();
// //                   }
// //                 }}
// //                 placeholder={
// //                   language === 'hi'
// //                     ? 'अपनी STP/ETP समस्या लिखें...'
// //                     : 'Or type your own question anytime...'
// //                 }
// //                 className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
// //               />

// //               <button
// //                 type="submit"
// //                 disabled={sending || (!input.trim() && photos.length === 0)}
// //                 aria-label={language === 'hi' ? 'भेजें' : 'Send message'}
// //                 className="cursor-pointer rounded-xl bg-emerald-700 p-2.5 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
// //               >
// //                 <Send className="size-4" aria-hidden="true" />
// //               </button>
// //             </form>
// //           </div>
// //         </div>
// //       )}
// //     </>
// //   );
// // }







































































import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Droplets,
  ExternalLink,
  Factory,
  Home,
  ImagePlus,
  Languages,
  Loader2,
  MessageSquareText,
  Mic,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  X
} from 'lucide-react';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import { buildWhatsAppUrl, validateLeadForm } from '../lib/diagnostics';
import { getVisibleGuidedQuestions, resolveGuidedSectorLabel } from '../lib/guidedQuestions';
import type {
  DiagnosisReport,
  GuidedAnswerValue,
  Language,
  LeadFormInput,
  PhotoCategory,
  PlantReadings,
  PlantType,
  ProblemItem
} from '../types/jalguru';
import type { IntakeMode } from './AskJalGuruSection';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';

interface ChatPhoto {
  name: string;
  mimeType: string;
  dataUrl: string;
  category?: PhotoCategory;
}

interface QuickReply {
  label: string;
  value: string;
}

interface SafetyWarning {
  code: string;
  severity: 'critical' | 'warning';
  title: { en: string; hi: string };
  message: { en: string; hi: string };
  parameterValue: string;
}

interface ChatbotProduct {
  productId: string;
  productName: string;
  priority: number;
  category: string;
  reason: string;
  calculatedDoseRange: string;
  dosingSchedule: string;
  usageSteps?: string[];
  precautions?: string;
  datasheetUrl?: string;
}

interface ChatbotContext {
  plantType: PlantType | null;
  industrySector?: string | null;
  tankVolumeKL: number | null;
  processType?: string | null;
  selectedSymptomIds: string[];
  guidedAnswers: Record<string, GuidedAnswerValue>;
  readings: PlantReadings;
}

type InChatWidget =
  | { type: 'plant_category' }
  | { type: 'tank_volume' }
  | { type: 'guided_question'; questionId: string }
  | { type: 'symptom_checklist' }
  | { type: 'readings_form' };

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  widget?: InChatWidget;
  photos?: ChatPhoto[];
  quickReplies?: QuickReply[];
  safetyWarnings?: SafetyWarning[];
  recommendedProducts?: ChatbotProduct[];
  fullReport?: DiagnosisReport | null;
  routingMode?: string;
  shouldEscalateToTeam?: boolean;
}

interface JalGuruChatbotProps {
  language: Language;
  problems: ProblemItem[];
  open: boolean;
  embedded?: boolean;
  initialMode?: IntakeMode;
  onOpenChange: (open: boolean) => void;
  onOpenFullDoctor: () => void;
}

const STORAGE_KEY = 'jalguru_chatbot_state_v2';

const PLANT_CARDS: Array<{
  id: PlantType;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  title: { en: string; hi: string };
  sub: { en: string; hi: string };
}> = [
  { id: 'domestic_stp', icon: Home, title: { en: 'Domestic STP', hi: 'घरेलू STP' }, sub: { en: 'Residential / Society', hi: 'सोसायटी / अपार्टमेंट' } },
  { id: 'commercial_stp', icon: Building2, title: { en: 'Commercial STP', hi: 'कमर्शियल STP' }, sub: { en: 'Hotel / Hospital / Mall', hi: 'होटल / अस्पताल / मॉल' } },
  { id: 'industrial_etp', icon: Factory, title: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' }, sub: { en: 'Factory / Process', hi: 'फैक्ट्री / प्रोसेस' } },
  { id: 'grey_water', icon: Droplets, title: { en: 'Grey Water', hi: 'ग्रे वाटर' }, sub: { en: 'Recycling & Reuse', hi: 'रीसाइक्लिंग और रीयूज़' } }
];

const VOLUME_PRESETS = [50, 100, 250, 500];

const PHOTO_CATEGORIES: Array<{ id: PhotoCategory; en: string; hi: string }> = [
  { id: 'effluent', en: 'Effluent', hi: 'आउटलेट' },
  { id: 'aeration', en: 'Aeration', hi: 'एरेशन' },
  { id: 'foam', en: 'Foam', hi: 'झाग' },
  { id: 'site', en: 'Site', hi: 'साइट' }
];

const PREFERRED_LANGUAGES = [
  'English',
  'Hindi',
  'Hinglish',
  'Marathi',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Kannada',
  'Bengali'
] as const;

const READING_FIELDS: Array<{ key: keyof PlantReadings; label: string; unit: string; placeholder: string }> = [
  { key: 'doMgL', label: 'DO', unit: 'mg/L', placeholder: '2.0' },
  { key: 'ph', label: 'pH', unit: '', placeholder: '7.2' },
  { key: 'ammoniaMgL', label: 'NH3-N', unit: 'mg/L', placeholder: '5' },
  { key: 'sv30MlL', label: 'SV30', unit: 'mL/L', placeholder: '300' },
  { key: 'mlssMgL', label: 'MLSS', unit: 'mg/L', placeholder: '3000' },
  { key: 'bodMgL', label: 'BOD', unit: 'mg/L', placeholder: '25' },
  { key: 'codMgL', label: 'COD', unit: 'mg/L', placeholder: '120' },
  { key: 'flowKLD', label: 'Flow', unit: 'KLD', placeholder: '100' }
];

function buildWelcomeMessage(lang: Language): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      lang === 'hi'
        ? 'नमस्ते! मैं **जलगुरुजी** हूँ। आइए चरण-दर-चरण आपके प्लांट की जांच करें — या नीचे सीधे अपना सवाल लिखें/बोलें।\n\n**1. आपका प्लांट किस श्रेणी का है?**'
        : "Namaste! I'm **JalGuru**. Let's diagnose your plant step by step — or type/speak your question anytime below.\n\n**1. Select your Plant Category:**",
    widget: { type: 'plant_category' }
  };
}

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <strong key={j} className="font-semibold text-slate-950 dark:text-white">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={j}>{seg}</React.Fragment>;
    });
    return (
      <p key={i} className="leading-relaxed">
        {parts}
      </p>
    );
  });
}

const CHAT_STYLES = `
  @keyframes jg-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes jg-fade-in { from { opacity: 0; } to { opacity: 1; } }
  .jg-msg-enter { animation: jg-fade-up 0.22s ease-out both; }
  .jg-panel-enter { animation: jg-fade-in 0.2s ease-out both; }
`;

export function JalGuruChatbot({
  language,
  problems,
  open,
  embedded = false,
  initialMode,
  onOpenChange,
  onOpenFullDoctor
}: JalGuruChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) return parsed.messages;
      }
    } catch {
      // ignore storage errors
    }
    return [buildWelcomeMessage(language)];
  });

  const [sessionId, setSessionId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved).sessionId || null : null;
    } catch {
      return null;
    }
  });

  const [context, setContext] = useState<ChatbotContext>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.context) return parsed.context;
      }
    } catch {
      // ignore
    }
    return {
      plantType: null,
      tankVolumeKL: null,
      selectedSymptomIds: [],
      guidedAnswers: {},
      readings: {}
    };
  });

  const [usedCustomInput, setUsedCustomInput] = useState(false);
  const [draftVolumeKL, setDraftVolumeKL] = useState('100');
  const [draftFlowKLD, setDraftFlowKLD] = useState('');
  const [customGuidedInputs, setCustomGuidedInputs] = useState<Record<string, string>>({});

  const [preferredLanguage, setPreferredLanguage] = useState<string>(language === 'hi' ? 'Hindi' : 'English');
  const [input, setInput] = useState('');
  const [photos, setPhotos] = useState<ChatPhoto[]>([]);
  const [sending, setSending] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastRetryArgs, setLastRetryArgs] = useState<{
    text: string;
    options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean };
  } | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});

  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadFormInput>({
    name: '',
    company: '',
    phone: '',
    email: '',
    city: '',
    consentGiven: false
  });
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmittedId, setLeadSubmittedId] = useState<string | null>(null);
  const [leadPdfUrl, setLeadPdfUrl] = useState<string | null>(null);
  const [leadUserNotification, setLeadUserNotification] = useState<{
    toEmail?: string;
    emailDispatched?: boolean;
    message?: string;
  } | null>(null);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [chatCaptchaToken, setChatCaptchaToken] = useState<string>('');
  const [chatCaptchaResetKey, setChatCaptchaResetKey] = useState(0);
  const [captchaSessionToken, setCaptchaSessionToken] = useState<string | null>(null);
  const [captchaAttention, setCaptchaAttention] = useState(false);
  const [leadCaptchaToken, setLeadCaptchaToken] = useState<string>('');
  const [leadCaptchaResetKey, setLeadCaptchaResetKey] = useState(0);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const liveSpeechTextRef = useRef<string>('');
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const publishedProblems = useMemo(() => problems.filter((p) => p.published), [problems]);

  const latestReport = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].fullReport) return messages[i].fullReport || null;
    }
    return null;
  }, [messages]);

  const stepStates = useMemo(
    () => [
      { label: language === 'hi' ? 'प्लांट' : 'Plant', done: !!context.plantType },
      { label: language === 'hi' ? 'क्षमता' : 'Volume', done: !!context.tankVolumeKL },
      { label: language === 'hi' ? 'विवरण' : 'Details', done: Object.keys(context.guidedAnswers).length > 0 },
      { label: language === 'hi' ? 'रिपोर्ट' : 'Report', done: !!latestReport }
    ],
    [context, latestReport, language]
  );

  const headerSubtitle = useMemo(() => {
    const parts: string[] = [];
    if (context.plantType) {
      const card = PLANT_CARDS.find((c) => c.id === context.plantType);
      if (card) parts.push(card.title[language]);
    }
    if (context.tankVolumeKL) parts.push(`${context.tankVolumeKL} KL`);
    if (parts.length === 0) {
      return language === 'hi' ? 'STP / ETP प्लांट डॉक्टर' : 'STP & ETP Plant Doctor';
    }
    return parts.join('  •  ');
  }, [context.plantType, context.tankVolumeKL, language]);

  useEffect(() => {
    setPreferredLanguage((prev) =>
      prev === 'English' || prev === 'Hindi' ? (language === 'hi' ? 'Hindi' : 'English') : prev
    );
    setMessages((prev) => (prev.length === 1 && prev[0].id === 'welcome' ? [buildWelcomeMessage(language)] : prev));
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, messages: messages.slice(-25), context }));
    } catch {
      // ignore storage quota
    }
  }, [sessionId, messages, context]);

  useEffect(() => {
    if (!open) return;
    if (initialMode === 'photos') fileInputRef.current?.click();
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, initialMode]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, sending, showLeadForm]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onOpenChange(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!recording) {
      setRecordingSeconds(0);
      return;
    }
    const timer = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  async function handleCopySummary(msg: ChatMessage) {
    const clean = msg.content.replace(/\*\*/g, '');
    const products = (msg.recommendedProducts || [])
      .map((p) => `- ${p.productName}: ${p.calculatedDoseRange}`)
      .join('\n');
    const summary = products ? `${clean}\n\nRecommended Products:\n${products}` : clean;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedMsgId(msg.id);
      window.setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleFeedback(msgId: string, rating: 'up' | 'down') {
    setFeedbackMap((prev) => ({ ...prev, [msgId]: rating }));
    try {
      await fetch('/api/chatbot/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, messageId: msgId, rating })
      });
    } catch {
      // non-blocking
    }
  }

  function handleReset() {
    setMessages([buildWelcomeMessage(language)]);
    setSessionId(null);
    setContext({
      plantType: null,
      tankVolumeKL: null,
      selectedSymptomIds: [],
      guidedAnswers: {},
      readings: {}
    });
    setUsedCustomInput(false);
    setDraftVolumeKL('100');
    setDraftFlowKLD('');
    setCustomGuidedInputs({});
    setPhotos([]);
    setShowLeadForm(false);
    setLeadSubmittedId(null);
    setLeadPdfUrl(null);
    setLeadUserNotification(null);
    setErrorMsg(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  function appendTurn(userText: string, assistantMsg: ChatMessage) {
    const uMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: userText };
    setMessages((prev) => [...prev, uMsg, assistantMsg]);
  }

  function handleSelectPlantCategory(pt: PlantType) {
    const card = PLANT_CARDS.find((c) => c.id === pt)!;
    const nextCtx: ChatbotContext = { ...context, plantType: pt };
    setContext(nextCtx);
    appendTurn(card.title[language], {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content:
        language === 'hi'
          ? `बढ़िया! **${card.title.hi}** चुना गया।\n\n**2. आपके एरेशन टैंक की क्षमता (KL) और दैनिक फ्लो (वैकल्पिक) क्या है?**`
          : `Got it — **${card.title.en}**.\n\n**2. What is your Aeration Tank Volume (KL) and optional Daily Flow (KLD)?**`,
      widget: { type: 'tank_volume' }
    });
  }

  function askNextGuidedOrSymptoms(nextCtx: ChatbotContext, userLabel: string) {
    const visible = getVisibleGuidedQuestions({
      plantType: nextCtx.plantType || 'commercial_stp',
      selectedSymptomIds: nextCtx.selectedSymptomIds,
      guidedAnswers: nextCtx.guidedAnswers
    });
    const nextQ = visible.find((q) => !nextCtx.guidedAnswers[q.id]);
    if (nextQ) {
      const idx = visible.findIndex((q) => q.id === nextQ.id) + 1;
      appendTurn(userLabel, {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: `**${idx}/${visible.length}. ${nextQ.title[language]}**${
          nextQ.helpText ? `\n${nextQ.helpText[language]}` : ''
        }`,
        widget: { type: 'guided_question', questionId: nextQ.id }
      });
    } else {
      appendTurn(userLabel, {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content:
          language === 'hi'
            ? '**3. लक्षण चेकलिस्ट (वैकल्पिक):**\nनीचे से दिख रहे लक्षण चुनें, या वॉइस/फोटो भेजकर आगे बढ़ें।'
            : '**3. Symptom Checklist (0–11, optional):**\nSelect any matching symptoms below, or continue to optional plant readings.',
        widget: { type: 'symptom_checklist' }
      });
    }
  }

  function handleConfirmTankVolume(volOverride?: number) {
    const vol = volOverride ?? (Number(draftVolumeKL) > 0 ? Number(draftVolumeKL) : 100);
    const flow = draftFlowKLD.trim() ? Number(draftFlowKLD) : null;
    const nextCtx: ChatbotContext = {
      ...context,
      tankVolumeKL: vol,
      readings: {
        ...context.readings,
        ...(flow && Number.isFinite(flow) ? { flowKLD: flow } : {})
      }
    };
    setContext(nextCtx);
    const label = flow ? `${vol} KL (${flow} KLD)` : `${vol} KL`;
    askNextGuidedOrSymptoms(nextCtx, label);
  }

  function handleAnswerGuidedQuestion(
    questionId: string,
    optionId: string,
    label: string,
    mapsToSymptomId?: string,
    customText?: string
  ) {
    if (optionId === 'custom') {
      if (!customText?.trim()) return;
      setUsedCustomInput(true);
    }
    const nextGuided = {
      ...context.guidedAnswers,
      [questionId]: { optionId, customText: customText?.trim() }
    };
    const nextSymptoms =
      mapsToSymptomId && !context.selectedSymptomIds.includes(mapsToSymptomId)
        ? [...context.selectedSymptomIds, mapsToSymptomId]
        : context.selectedSymptomIds;
    const nextCtx: ChatbotContext = {
      ...context,
      guidedAnswers: nextGuided,
      selectedSymptomIds: nextSymptoms,
      industrySector: resolveGuidedSectorLabel(nextGuided, language) || context.industrySector
    };
    setContext(nextCtx);
    askNextGuidedOrSymptoms(nextCtx, customText?.trim() || label);
  }

  function handleContinueFromSymptoms() {
    const count = context.selectedSymptomIds.length;
    const label =
      language === 'hi'
        ? count > 0
          ? `${count} लक्षण चुने गए`
          : 'चेकलिस्ट से आगे बढ़ें'
        : count > 0
          ? `Selected ${count} symptom(s)`
          : 'Continue to readings';
    appendTurn(label, {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content:
        language === 'hi'
          ? '**4. वैकल्पिक प्लांट रीडिंग (DO, pH, NH3-N, MLSS, SV30):**\nउपलब्ध रीडिंग दर्ज करें या सीधे जांच के लिए स्किप करें।'
          : '**4. Optional Plant Readings (DO, pH, NH3-N, MLSS, SV30):**\nEnter any available readings below, or skip to get your diagnosis now.',
      widget: { type: 'readings_form' }
    });
  }

  function toggleSymptom(symptomId: string) {
    setContext((prev) => ({
      ...prev,
      selectedSymptomIds: prev.selectedSymptomIds.includes(symptomId)
        ? prev.selectedSymptomIds.filter((id) => id !== symptomId)
        : [...prev.selectedSymptomIds, symptomId]
    }));
  }

  function updateReading(key: keyof PlantReadings, raw: string) {
    const val = raw.trim() === '' ? null : Number(raw);
    setContext((prev) => ({
      ...prev,
      readings: {
        ...prev.readings,
        [key]: Number.isFinite(val) ? val : null
      }
    }));
  }

  async function compressImageIfNeeded(file: File): Promise<string> {
    const rawUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    if (!rawUrl || file.size <= 900_000) return rawUrl;
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej();
        img.src = rawUrl;
      });
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return rawUrl;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.82);
    } catch {
      return rawUrl;
    }
  }

  async function handlePhotoFiles(files: FileList | null) {
    if (!files) return;
    setErrorMsg(null);
    const remaining = 5 - photos.length;
    const selected = Array.from(files).slice(0, remaining);
    const loaded: ChatPhoto[] = [];
    for (const file of selected) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await compressImageIfNeeded(file);
      if (dataUrl.length > 5_500_000) {
        setErrorMsg(language === 'hi' ? 'फोटो बहुत बड़ी है (अधिकतम 4 MB)।' : 'Photo is too large (max 4 MB).');
        continue;
      }
      if (dataUrl) {
        loaded.push({ name: file.name, mimeType: 'image/jpeg', dataUrl, category: 'site' });
      }
    }
    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, 5));
    }
  }

  async function handleTranslateInput() {
    if (!input.trim() || translating) return;
    setTranslating(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input, targetLanguage: preferredLanguage })
      });
      if (!res.ok) throw new Error('Translation unavailable');
      const data = (await res.json()) as { translatedText?: string };
      if (data.translatedText) setInput(data.translatedText);
    } catch {
      setErrorMsg(language === 'hi' ? 'अनुवाद उपलब्ध नहीं है।' : 'Translation unavailable right now.');
    } finally {
      setTranslating(false);
    }
  }

  function startBrowserSpeechFallback(): boolean {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous?: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous?: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return false;
    try {
      const rec = new SpeechRec();
      rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = true;
      rec.continuous = true;
      liveSpeechTextRef.current = '';
      rec.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const t = event.results[i]?.[0]?.transcript?.trim();
          if (t) parts.push(t);
        }
        const combined = parts.join(' ').trim();
        if (combined) liveSpeechTextRef.current = combined;
      };
      rec.onerror = () => {};
      rec.start();
      speechRecRef.current = rec;
      return true;
    } catch {
      return false;
    }
  }

  async function toggleRecording() {
    if (recording) {
      mediaRecorderRef.current?.stop();
      try {
        speechRecRef.current?.stop();
      } catch {
        // ignore
      }
      setRecording(false);
      return;
    }
    setErrorMsg(null);
    liveSpeechTextRef.current = '';

    if (!navigator.mediaDevices?.getUserMedia) {
      if (startBrowserSpeechFallback()) {
        setRecording(true);
        return;
      }
      setErrorMsg(
        language === 'hi'
          ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। कृपया अपना सवाल लिखें।'
          : 'Microphone capture is unavailable in this browser. Please type your question.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      startBrowserSpeechFallback();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        try {
          speechRecRef.current?.stop();
        } catch {
          // ignore
        }
        const cleanMime = (recorder.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: cleanMime });
        if (blob.size < 400) {
          if (liveSpeechTextRef.current) {
            const fallbackText = liveSpeechTextRef.current;
            setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
          }
          return;
        }
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.readAsDataURL(blob);
        });
        if (!dataUrl) return;
        setTranscribing(true);
        try {
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioDataUrl: dataUrl, language, preferredLanguage })
          });
          if (!res.ok) throw new Error('Transcription failed');
          const data = (await res.json()) as { transcript?: string };
          const finalTranscript = (data.transcript || '').trim() || liveSpeechTextRef.current;
          if (finalTranscript) {
            setInput((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
          }
        } catch {
          if (liveSpeechTextRef.current) {
            const fallbackText = liveSpeechTextRef.current;
            setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
          } else {
            setErrorMsg(
              language === 'hi'
                ? 'वॉइस ट्रांसक्रिप्शन उपलब्ध नहीं है — कृपया अपना सवाल लिखें।'
                : 'Voice transcription unavailable right now — please type your question.'
            );
          }
        } finally {
          setTranscribing(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      if (startBrowserSpeechFallback()) {
        setRecording(true);
        return;
      }
      setErrorMsg(
        language === 'hi'
          ? 'माइक्रोफ़ोन अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें।'
          : 'Microphone access denied. Please allow microphone permission in your browser.'
      );
    }
  }

  async function playTts(msg: ChatMessage) {
    if (playingMsgId === msg.id) {
      audioElRef.current?.pause();
      setPlayingMsgId(null);
      return;
    }
    setPlayingMsgId(msg.id);
    try {
      const clean = msg.content.replace(/\*\*/g, '');
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, language })
      });
      if (!res.ok) throw new Error('TTS unavailable');
      const data = (await res.json()) as { audioBase64: string; mimeType: string };
      const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
      audioElRef.current = audio;
      audio.onended = () => setPlayingMsgId(null);
      audio.onerror = () => setPlayingMsgId(null);
      await audio.play();
    } catch {
      setPlayingMsgId(null);
      setErrorMsg(language === 'hi' ? 'ऑडियो प्लेबैक उपलब्ध नहीं है।' : 'Audio playback is unavailable right now.');
    }
  }

  async function sendMessage(overrideText?: string, options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean }) {
    const generateDiagnosis = Boolean(options?.generateDiagnosis);
    const isPredefinedFlow = Boolean(options?.predefinedFlow) && !usedCustomInput && photos.length === 0;
    const text = (overrideText !== undefined ? overrideText : input).trim();
    const attachedPhotos = overrideText !== undefined ? [] : photos;
    if ((!text && attachedPhotos.length === 0 && !generateDiagnosis) || sending) return;

    if (isCaptchaEnabled && !captchaSessionToken && !chatCaptchaToken) {
      setCaptchaAttention(true);
      setErrorMsg(
        language === 'hi'
          ? 'चैट शुरू करने के लिए कृपया नीचे CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA check above the message box to start chatting.'
      );
      return;
    }

    const displayText =
      text ||
      (generateDiagnosis
        ? language === 'hi'
          ? 'रिपोर्ट बनाएं'
          : 'Run Diagnosis'
        : language === 'hi'
          ? 'प्लांट की फोटो भेजी गई'
          : 'Attached plant photo(s)');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: displayText,
      photos: attachedPhotos.length > 0 ? attachedPhotos : undefined
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    if (overrideText === undefined) {
      setInput('');
      setPhotos([]);
    }
    setErrorMsg(null);
    setLastRetryArgs(null);
    setSending(true);

    try {
      const res = await fetch('/api/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: displayText,
          language,
          preferredLanguage,
          sessionId,
          generateDiagnosis,
          isPredefinedFlow,
          context: {
            ...context,
            industrySector: resolveGuidedSectorLabel(context.guidedAnswers, language) || context.industrySector
          },
          history: nextHistory,
          photos: attachedPhotos.length > 0 ? attachedPhotos : undefined,
          ...(chatCaptchaToken ? { captchaToken: chatCaptchaToken } : {}),
          ...(captchaSessionToken ? { captchaSessionToken } : {})
        })
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail || 'Chat request failed');
      }
      const data = await res.json();
      if (data.captchaSessionToken) {
        setCaptchaSessionToken(data.captchaSessionToken);
        setChatCaptchaToken('');
      }
      if (data.sessionId) setSessionId(data.sessionId);
      if (data.updatedContext) setContext(data.updatedContext);

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply || '',
        quickReplies: data.quickReplies || [],
        safetyWarnings: data.safetyWarnings || [],
        recommendedProducts: data.recommendedProducts || [],
        fullReport: data.fullReport || null,
        routingMode: data.routingMode,
        shouldEscalateToTeam: Boolean(data.shouldEscalateToTeam)
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setLastRetryArgs({ text: displayText, options });
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach JalGuru right now.');
      if (!captchaSessionToken) {
        setChatCaptchaToken('');
        setChatCaptchaResetKey((k) => k + 1);
      }
    } finally {
      setSending(false);
    }
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLeadError(null);
    const validation = validateLeadForm(leadForm);
    if (!validation.valid) {
      const firstErr = Object.values(validation.errors).find(Boolean);
      setLeadError(firstErr || 'Please fill required contact fields and consent.');
      return;
    }
    if (isCaptchaEnabled && !leadCaptchaToken) {
      setLeadError(
        language === 'hi'
          ? 'कृपया अनुरोध भेजने से पहले CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA verification before submitting.'
      );
      return;
    }
    setLeadSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...leadForm,
          plantType: context.plantType || 'commercial_stp',
          tankVolumeKL: context.tankVolumeKL || 100,
          descriptionText: messages
            .filter((m) => m.role === 'user')
            .map((m) => m.content)
            .join(' | '),
          selectedSymptomIds: context.selectedSymptomIds,
          readings: context.readings,
          report: latestReport || {
            id: sessionId || `chat-${Date.now()}`,
            primaryDiagnosis: 'Chatbot Technical Consultation Request',
            recommendedProducts: []
          },
          sessionId,
          captchaToken: leadCaptchaToken || undefined
        })
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail || 'Failed to submit request');
      }
      const data = await res.json();
      setLeadSubmittedId(data.lead?.id || 'submitted');
      setLeadPdfUrl(data.pdfDownloadUrl || null);
      setLeadUserNotification(data.userNotification || null);
      setLeadCaptchaToken('');
      setLeadCaptchaResetKey((k) => k + 1);
      setShowLeadForm(false);

      const userEmail = data.userNotification?.toEmail;
      const emailSent = Boolean(data.userNotification?.emailDispatched);
      const confirmText =
        language === 'hi'
          ? `धन्यवाद! आपका अनुरोध सुपरवेल्ड तकनीकी टीम को भेज दिया गया है।${
              userEmail && emailSent
                ? ` आपकी PDF जांच रिपोर्ट ${userEmail} पर भी ईमेल कर दी गई है।`
                : ''
            } नीचे दिए बटन से आप अपनी PDF रिपोर्ट डाउनलोड कर सकते हैं।`
          : `Thank you! Your request has been sent to the Superweld technical team.${
              userEmail && emailSent
                ? ` Your PDF diagnosis report has also been emailed to ${userEmail}.`
                : ''
            } You can download your PDF report using the button below.`;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-lead-${Date.now()}`,
          role: 'assistant',
          content: confirmText,
          fullReport: latestReport || undefined
        }
      ]);
    } catch (err) {
      setLeadError(err instanceof Error ? err.message : 'Unable to submit request.');
      setLeadCaptchaToken('');
      setLeadCaptchaResetKey((k) => k + 1);
    } finally {
      setLeadSubmitting(false);
    }
  }

  function renderInChatWidget(widget: InChatWidget, isActive: boolean) {
    if (widget.type === 'plant_category') {
      return (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {PLANT_CARDS.map((card) => {
            const selected = context.plantType === card.id;
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                disabled={!isActive || sending}
                onClick={() => handleSelectPlantCategory(card.id)}
                className={`group relative flex cursor-pointer flex-col items-start gap-1 rounded-xl border-2 p-3 text-left transition-all duration-150 disabled:cursor-default disabled:opacity-60 ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-950/60'
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-700'
                }`}
              >
                <Icon
                  className={`size-5 shrink-0 transition-colors ${
                    selected ? 'text-emerald-700 dark:text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                  aria-hidden
                />
                <span className="text-xs font-bold text-slate-900 dark:text-white">{card.title[language]}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{card.sub[language]}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (widget.type === 'tank_volume') {
      return (
        <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap gap-1.5">
            {VOLUME_PRESETS.map((vol) => (
              <button
                key={vol}
                type="button"
                disabled={!isActive || sending}
                onClick={() => {
                  setDraftVolumeKL(String(vol));
                  handleConfirmTankVolume(vol);
                }}
                className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950"
              >
                {vol} KL
              </button>
            ))}
          </div>
          {isActive && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={1}
                value={draftVolumeKL}
                onChange={(e) => setDraftVolumeKL(e.target.value)}
                placeholder="KL"
                className="w-20 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold outline-none transition focus:border-emerald-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-800"
              />
              <input
                type="number"
                min={1}
                value={draftFlowKLD}
                onChange={(e) => setDraftFlowKLD(e.target.value)}
                placeholder={language === 'hi' ? 'फ्लो KLD (वैकल्पिक)' : 'Flow KLD (opt)'}
                className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs outline-none transition focus:border-emerald-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="button"
                onClick={() => handleConfirmTankVolume()}
                className="cursor-pointer rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                {language === 'hi' ? 'आगे बढ़ें' : 'Confirm'}
              </button>
            </div>
          )}
        </div>
      );
    }

    if (widget.type === 'guided_question') {
      const visible = getVisibleGuidedQuestions({
        plantType: context.plantType || 'commercial_stp',
        selectedSymptomIds: context.selectedSymptomIds,
        guidedAnswers: context.guidedAnswers
      });
      const q = visible.find((item) => item.id === widget.questionId);
      if (!q) return null;
      const selectedOpt = context.guidedAnswers[q.id]?.optionId;
      const customDraft = customGuidedInputs[q.id] || '';
      return (
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {q.options.map((opt) => {
              const isSelected = selectedOpt === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!isActive || sending}
                  onClick={() => handleAnswerGuidedQuestion(q.id, opt.id, opt.label[language], opt.mapsToSymptomId)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-default disabled:opacity-60 ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-700 dark:hover:bg-slate-800'
                  }`}
                >
                  {isSelected && <Check className="size-3" aria-hidden />}
                  {opt.label[language]}
                </button>
              );
            })}
          </div>
          {q.allowCustom && isActive && (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customDraft}
                onChange={(e) => setCustomGuidedInputs((p) => ({ ...p, [q.id]: e.target.value }))}
                placeholder={language === 'hi' ? 'अन्य (अपना उत्तर लिखें)...' : 'Other (type your own)...'}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="button"
                disabled={!customDraft.trim()}
                onClick={() =>
                  handleAnswerGuidedQuestion(q.id, 'custom', customDraft.trim(), undefined, customDraft.trim())
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
              >
                {language === 'hi' ? 'भेजें' : 'Next'}
                <ArrowRight className="size-3" aria-hidden />
              </button>
            </div>
          )}
        </div>
      );
    }

    if (widget.type === 'symptom_checklist') {
      return (
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {publishedProblems.map((prob) => {
              const active = context.selectedSymptomIds.includes(prob.id);
              return (
                <button
                  key={prob.id}
                  type="button"
                  disabled={!isActive || sending}
                  onClick={() => toggleSymptom(prob.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition disabled:cursor-default disabled:opacity-60 ${
                    active
                      ? 'border-sky-700 bg-sky-700 text-white shadow-sm'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-slate-800'
                  }`}
                >
                  {active && <Check className="size-3" aria-hidden />}
                  {prob.name[language]}
                </button>
              );
            })}
          </div>
          {isActive && (
            <button
              type="button"
              onClick={handleContinueFromSymptoms}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              {language === 'hi' ? 'आगे: वैकल्पिक रीडिंग' : 'Next: Optional Readings'}
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      );
    }

    if (widget.type === 'readings_form') {
      return (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {READING_FIELDS.map((f) => (
              <label
                key={f.key}
                className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 transition focus-within:border-emerald-400 focus-within:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800"
              >
                <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                  {f.label} {f.unit ? `(${f.unit})` : ''}
                </span>
                <input
                  type="number"
                  step="any"
                  disabled={!isActive || sending}
                  placeholder={f.placeholder}
                  value={context.readings[f.key] ?? ''}
                  onChange={(e) => updateReading(f.key, e.target.value)}
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-slate-900 outline-none dark:text-white"
                />
              </label>
            ))}
          </div>
          {isActive && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sending}
                onClick={() =>
                  void sendMessage(
                    language === 'hi' ? 'चयनित विकल्पों से जांच रिपोर्ट दिखाएं' : 'Run diagnosis with my selected options',
                    { generateDiagnosis: true, predefinedFlow: true }
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 to-sky-700 px-3.5 py-2 font-semibold text-white shadow-sm transition hover:from-emerald-800 hover:to-sky-800"
              >
                <Sparkles className="size-3.5" aria-hidden />
                <span>{language === 'hi' ? 'रिपोर्ट प्राप्त करें' : 'Get Diagnosis'}</span>
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() =>
                  void sendMessage(
                    language === 'hi' ? 'रीडिंग स्किप करके रिपोर्ट दिखाएं' : 'Skip readings and run diagnosis',
                    { generateDiagnosis: true, predefinedFlow: true }
                  )
                }
                className="cursor-pointer rounded-lg border border-slate-300 px-3.5 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {language === 'hi' ? 'स्किप करें और जांचें' : 'Skip & Diagnose'}
              </button>
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  return (
    <>
      {!open && !embedded && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट खोलें' : 'Open Ask JalGuru Chatbot'}
          className="group fixed right-4 bottom-4 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-emerald-700/20 bg-gradient-to-r from-emerald-700 to-emerald-600 py-2 pr-4 pl-2 text-sm font-semibold text-white shadow-xl shadow-emerald-900/20 transition hover:from-emerald-800 hover:to-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:right-6 sm:bottom-6"
        >
          <img
            src={jalguruAvatar}
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full object-cover ring-2 ring-white/80"
          />
          <span className="flex items-center gap-1.5">
            <MessageSquareText className="size-4" aria-hidden />
            <span>{language === 'hi' ? 'जलगुरुजी से पूछें' : 'Ask JalGuru'}</span>
          </span>
        </button>
      )}

      {(open || embedded) && (
        <div
          role={embedded ? undefined : 'dialog'}
          aria-modal={embedded ? undefined : true}
          aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट' : 'Ask JalGuru Chatbot'}
          className={
            embedded
              ? 'flex h-screen w-full flex-col bg-slate-50 dark:bg-slate-900'
              : 'jg-panel-enter fixed inset-0 z-50 flex items-end justify-end bg-slate-950/50 backdrop-blur-[2px] sm:p-4'
          }
        >
          <style>{CHAT_STYLES}</style>
          <div
            className={
              embedded
                ? 'flex h-full w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-900'
                : 'flex h-full w-full flex-col overflow-hidden bg-slate-50 shadow-2xl sm:h-[min(90vh,780px)] sm:max-w-xl sm:rounded-2xl sm:border sm:border-slate-200 dark:bg-slate-900 dark:sm:border-slate-800'
            }
          >
            {/* ── Header ─────────────────────────────────────────── */}
            <div className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30" />

              <div className="relative flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={jalguruAvatar}
                      alt="JalGuru"
                      width={44}
                      height={44}
                      className="size-11 rounded-2xl object-cover ring-2 ring-emerald-500/25"
                    />
                    <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
                      <span className="truncate">
                        {language === 'hi' ? 'जलगुरुजी से पूछें' : 'Ask JalGuru'}
                      </span>
                      <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 sm:inline dark:bg-emerald-900/50 dark:text-emerald-300">
                        {language === 'hi' ? 'ऑनलाइन' : 'Online'}
                      </span>
                    </h2>
                    <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {headerSubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <select
                    aria-label="Preferred response language"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="max-w-[6.5rem] rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 outline-none transition hover:border-emerald-300 focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {PREFERRED_LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleReset}
                    title={language === 'hi' ? 'नई चैट शुरू करें' : 'New conversation'}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <RotateCcw className="size-4" aria-hidden />
                  </button>
                  {!embedded && (
                    <button
                      type="button"
                      onClick={() => onOpenChange(false)}
                      aria-label={language === 'hi' ? 'चैट बंद करें' : 'Close chat'}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <X className="size-5" aria-hidden />
                    </button>
                  )}
                </div>
              </div>

              {/* Progress stepper */}
              <div className="relative flex items-center gap-1.5 border-t border-slate-100 px-4 py-2 dark:border-slate-800">
                {stepStates.map((s, i) => (
                  <React.Fragment key={s.label}>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                          s.done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                        }`}
                      >
                        {s.done ? <Check className="size-3" aria-hidden /> : i + 1}
                      </span>
                      <span
                        className={`text-[10px] font-semibold transition-colors ${
                          s.done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < stepStates.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 rounded transition-colors ${
                          s.done ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* ── Messages ───────────────────────────────────────── */}
            <div
              aria-live="polite"
              className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-slate-50 to-white px-3 py-4 sm:px-4 dark:from-slate-900 dark:to-slate-900"
            >
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastAssistant = msg.role === 'assistant' && idx === messages.length - 1;
                return (
                  <div
                    key={msg.id}
                    className={`jg-msg-enter flex items-end gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {!isUser && (
                      <img
                        src={jalguruAvatar}
                        alt=""
                        width={28}
                        height={28}
                        className="mb-1 size-7 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800"
                      />
                    )}

                    <div className={`flex min-w-0 max-w-[88%] flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                      {/* Bubble */}
                      <div
                        className={
                          isUser
                            ? 'rounded-2xl rounded-tr-md bg-gradient-to-br from-emerald-700 to-emerald-600 px-3.5 py-2.5 text-sm text-white shadow-sm shadow-emerald-900/10'
                            : 'rounded-2xl rounded-tl-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }
                      >
                        {msg.photos && msg.photos.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {msg.photos.map((ph, pIdx) => (
                              <div key={pIdx} className="relative">
                                <img
                                  src={ph.dataUrl}
                                  alt={ph.name}
                                  className="size-16 rounded-lg object-cover ring-1 ring-white/40"
                                />
                                {ph.category && (
                                  <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-950/75 px-1 text-[9px] text-white">
                                    {ph.category}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-1">{renderFormattedText(msg.content)}</div>

                        {msg.widget && renderInChatWidget(msg.widget, isLastAssistant)}

                        {/* Safety Warnings */}
                        {msg.safetyWarnings && msg.safetyWarnings.length > 0 && (
                          <div className="mt-2.5 space-y-1.5">
                            {msg.safetyWarnings.map((w) => (
                              <div
                                key={w.code}
                                className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
                                  w.severity === 'critical'
                                    ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200'
                                    : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-200'
                                }`}
                              >
                                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                                <div>
                                  <p className="font-bold">{w.title[language]}</p>
                                  <p className="mt-0.5">{w.message[language]}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Full Diagnosis Details */}
                        {msg.fullReport && (
                          <div className="mt-3 space-y-2 rounded-xl border border-sky-200 bg-sky-50/40 p-2.5 text-xs dark:border-sky-900/60 dark:bg-sky-950/20">
                            {msg.fullReport.likelyCauses.length > 0 && (
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">
                                  {language === 'hi' ? 'संभावित कारण:' : 'Likely Causes:'}
                                </p>
                                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                                  {msg.fullReport.likelyCauses.slice(0, 3).map((c, i) => (
                                    <li key={i}>{c}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {msg.fullReport.checksToday.length > 0 && (
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">
                                  {language === 'hi' ? 'आज की जांच:' : 'Checks Today:'}
                                </p>
                                <ul className="mt-1 list-decimal space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                                  {msg.fullReport.checksToday.slice(0, 4).map((c, i) => (
                                    <li key={i}>{c}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Recommended Products */}
                        {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {msg.recommendedProducts.map((prod) => {
                              const waUrl = `https://wa.me/919818588486?text=${encodeURIComponent(
                                `Namaste Superweld Team, I need quote & dosing confirmation for ${prod.productName} (${prod.calculatedDoseRange}).`
                              )}`;
                              return (
                                <div
                                  key={prod.productId}
                                  className="overflow-hidden rounded-xl border border-emerald-200 bg-white shadow-sm dark:border-emerald-900/50 dark:bg-slate-900"
                                >
                                  <div className="flex items-start justify-between gap-2 border-b border-emerald-100 bg-emerald-50/60 px-3 py-2 dark:border-emerald-900/30 dark:bg-emerald-950/30">
                                    <div className="min-w-0">
                                      <p className="truncate text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                        {prod.productName}
                                      </p>
                                      <span className="mt-0.5 inline-block rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                                        {prod.category}
                                      </span>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                      #{prod.priority}
                                    </span>
                                  </div>
                                  <div className="space-y-1.5 px-3 py-2.5 text-xs">
                                    <div className="flex items-start gap-1.5">
                                      <span className="shrink-0 font-semibold text-slate-500 dark:text-slate-400">
                                        {language === 'hi' ? 'डोज़:' : 'Dose:'}
                                      </span>
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        {prod.calculatedDoseRange}
                                      </span>
                                    </div>
                                    <p className="text-slate-600 dark:text-slate-300">{prod.dosingSchedule}</p>
                                    {prod.precautions && (
                                      <p className="rounded-md bg-amber-50 px-2 py-1 text-[10px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                                        <strong>⚠ {language === 'hi' ? 'सावधानी:' : 'Precaution:'}</strong>{' '}
                                        {prod.precautions}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                      <a
                                        href={waUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                                      >
                                        <PhoneCall className="size-3" aria-hidden />
                                        {language === 'hi' ? 'कोटेशन' : 'Quote'}
                                      </a>
                                      {prod.datasheetUrl && (
                                        <a
                                          href={prod.datasheetUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                          <ExternalLink className="size-3" aria-hidden />
                                          Datasheet
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Assistant footer controls */}
                        {msg.role === 'assistant' && msg.id !== 'welcome' && !msg.widget && (
                          <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                            <span className="truncate">
                              {msg.routingMode === 'ai'
                                ? '✦ JalGuru AI'
                                : language === 'hi'
                                  ? 'नॉलेज बेस'
                                  : 'Knowledge Base'}
                            </span>
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => void handleCopySummary(msg)}
                                title={language === 'hi' ? 'कॉपी करें' : 'Copy summary'}
                                className="cursor-pointer rounded p-1 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                              >
                                {copiedMsgId === msg.id ? (
                                  <Check className="size-3.5 text-emerald-600" aria-hidden />
                                ) : (
                                  <Copy className="size-3.5" aria-hidden />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleFeedback(msg.id, 'up')}
                                aria-label="Helpful"
                                className={`cursor-pointer rounded p-1 transition hover:bg-slate-100 dark:hover:bg-slate-700 ${
                                  feedbackMap[msg.id] === 'up' ? 'text-emerald-600' : ''
                                }`}
                              >
                                <ThumbsUp className="size-3.5" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleFeedback(msg.id, 'down')}
                                aria-label="Not helpful"
                                className={`cursor-pointer rounded p-1 transition hover:bg-slate-100 dark:hover:bg-slate-700 ${
                                  feedbackMap[msg.id] === 'down' ? 'text-rose-600' : ''
                                }`}
                              >
                                <ThumbsDown className="size-3.5" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => playTts(msg)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                              >
                                <Volume2 className="size-3.5" aria-hidden />
                                <span className="hidden sm:inline">
                                  {playingMsgId === msg.id ? 'Stop' : language === 'hi' ? 'सुनें' : 'Listen'}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick Replies */}
                      {isLastAssistant && msg.quickReplies && msg.quickReplies.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {msg.quickReplies.map((qr) => (
                            <button
                              key={qr.label}
                              type="button"
                              disabled={sending}
                              onClick={() => {
                                if (qr.value === '__OPEN_READINGS__') {
                                  handleContinueFromSymptoms();
                                } else {
                                  void sendMessage(qr.value);
                                }
                              }}
                              className="group inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-900 dark:bg-slate-800 dark:text-emerald-300 dark:hover:border-emerald-700 dark:hover:bg-slate-700"
                            >
                              {qr.label}
                              <ChevronRight
                                className="size-3 opacity-0 transition group-hover:opacity-100"
                                aria-hidden
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Escalation CTA */}
                      {isLastAssistant && (msg.shouldEscalateToTeam || msg.fullReport) && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setShowLeadForm((v) => !v)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-slate-900 to-slate-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-slate-800 hover:to-slate-700 dark:from-sky-600 dark:to-sky-500 dark:hover:from-sky-500 dark:hover:to-sky-400"
                          >
                            {showLeadForm
                              ? language === 'hi'
                                ? 'फ़ॉर्म छुपाएं'
                                : 'Hide Callback Form'
                              : language === 'hi'
                                ? 'तकनीकी टीम से कॉल/मदद लें'
                                : 'Request Team Callback'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenChange(false);
                              onOpenFullDoctor();
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            {language === 'hi' ? 'फुल पेज खोलें' : 'Open Full Page'}
                          </button>
                          <a
                            href={
                              latestReport
                                ? buildWhatsAppUrl({
                                    plantType: context.plantType || 'commercial_stp',
                                    tankVolumeKL: context.tankVolumeKL || 50,
                                    report: latestReport,
                                    lead: leadForm
                                  })
                                : `https://wa.me/919818588486?text=${encodeURIComponent(
                                    `Namaste Superweld Team, please review my ${context.plantType || 'STP/ETP'} (${context.tankVolumeKL || 50} KL).`
                                  )}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                          >
                            <PhoneCall className="size-3.5" aria-hidden />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Inline Lead Capture Form */}
              {showLeadForm && !leadSubmittedId && (
                <form
                  onSubmit={handleLeadSubmit}
                  className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs shadow-sm dark:border-sky-900/60 dark:bg-slate-800/70"
                >
                  <p className="font-bold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'सुपरवेल्ड तकनीकी टीम से जुड़ें' : 'Connect with Superweld Technical Team'}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Phone / WhatsApp *'}
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      type="email"
                      placeholder={language === 'hi' ? 'ईमेल (या मोबाइल)' : 'Email (or Phone)'}
                      value={leadForm.email}
                      onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'नाम' : 'Full Name'}
                      value={leadForm.name}
                      onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'कंपनी / शहर' : 'Company / City'}
                      value={leadForm.company}
                      onChange={(e) => setLeadForm((p) => ({ ...p, company: e.target.value }))}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={leadForm.consentGiven}
                      onChange={(e) => setLeadForm((p) => ({ ...p, consentGiven: e.target.checked }))}
                      className="mt-0.5"
                    />
                    <span>
                      {language === 'hi'
                        ? 'मैं सुपरवेल्ड तकनीकी टीम से संपर्क करने की सहमति देता हूँ (DPDP).'
                        : 'I consent to Superweld contacting me regarding this plant report (DPDP).'}
                    </span>
                  </label>
                  {leadError && <p className="text-rose-600 dark:text-rose-300">{leadError}</p>}
                  <div className="flex justify-center overflow-hidden py-0.5">
                    <div className="origin-top scale-[0.85] sm:scale-95">
                      <RecaptchaWidget
                        size="normal"
                        onVerify={(token) => setLeadCaptchaToken(token)}
                        onExpire={() => setLeadCaptchaToken('')}
                        onError={() => setLeadCaptchaToken('')}
                        resetKey={leadCaptchaResetKey}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full cursor-pointer rounded-lg bg-gradient-to-r from-emerald-700 to-sky-700 py-2 font-semibold text-white shadow-sm transition hover:from-emerald-800 hover:to-sky-800 disabled:opacity-50"
                  >
                    {leadSubmitting
                      ? language === 'hi'
                        ? 'भेजा जा रहा है...'
                        : 'Submitting...'
                      : language === 'hi'
                        ? 'सहायता अनुरोध भेजें'
                        : 'Submit Technical Request'}
                  </button>
                </form>
              )}

              {leadSubmittedId && (
                <div className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {language === 'hi'
                          ? 'आपका अनुरोध सुपरवेल्ड तकनीकी टीम को भेज दिया गया है!'
                          : 'Your plant report & callback request have been sent to the Superweld technical team!'}
                      </p>
                      {leadUserNotification?.toEmail && (
                        <p>
                          {leadUserNotification.emailDispatched
                            ? language === 'hi'
                              ? `आपकी PDF रिपोर्ट ${leadUserNotification.toEmail} पर भी ईमेल कर दी गई है।`
                              : `Your PDF report has also been emailed to ${leadUserNotification.toEmail}.`
                            : language === 'hi'
                              ? 'आपकी PDF रिपोर्ट नीचे डाउनलोड के लिए तैयार है।'
                              : 'Your PDF report is ready to download below.'}
                        </p>
                      )}
                    </div>
                  </div>
                  {leadPdfUrl && (
                    <div className="flex flex-wrap gap-2 pl-6">
                      <a
                        href={leadPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <Download className="size-3.5" aria-hidden />
                        <span>{language === 'hi' ? 'PDF रिपोर्ट डाउनलोड करें' : 'Download PDF Report'}</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              {sending && (
                <div className="flex items-end gap-2.5">
                  <img
                    src={jalguruAvatar}
                    alt=""
                    width={28}
                    height={28}
                    className="mb-1 size-7 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800"
                  />
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                    <span
                      className="size-1.5 animate-bounce rounded-full bg-emerald-500"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="size-1.5 animate-bounce rounded-full bg-emerald-500"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="size-1.5 animate-bounce rounded-full bg-emerald-500"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200">
                  <span>{errorMsg}</span>
                  {lastRetryArgs && (
                    <button
                      type="button"
                      onClick={() => void sendMessage(lastRetryArgs.text, lastRetryArgs.options)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded bg-rose-700 px-2 py-1 font-semibold text-white transition hover:bg-rose-800"
                    >
                      <RefreshCw className="size-3" aria-hidden />
                      <span>{language === 'hi' ? 'पुनः प्रयास' : 'Retry'}</span>
                    </button>
                  )}
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            {/* ── Photo previews ─────────────────────────────────── */}
            {photos.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
                {photos.map((p, idx) => (
                  <div key={idx} className="relative flex flex-col items-center gap-1">
                    <img src={p.dataUrl} alt={p.name} className="size-12 rounded-lg object-cover" />
                    <select
                      aria-label="Photo category"
                      value={p.category || 'site'}
                      onChange={(e) =>
                        setPhotos((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, category: e.target.value as PhotoCategory } : item
                          )
                        )
                      }
                      className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-900"
                    >
                      {PHOTO_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat[language]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute -top-1.5 -right-1.5 cursor-pointer rounded-full bg-slate-900 p-0.5 text-white shadow-sm transition hover:bg-slate-700"
                      aria-label="Remove photo"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {isCaptchaEnabled && !captchaSessionToken && (
              <div
                className={`flex flex-col items-center justify-center gap-1.5 border-t px-3 py-2.5 transition-colors ${
                  captchaAttention
                    ? 'border-amber-300 bg-amber-50/90 dark:border-amber-700/70 dark:bg-amber-950/30'
                    : 'border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-900/90'
                }`}
              >
                <div className="flex items-center gap-1.5 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <ShieldCheck
                    className={`size-3.5 shrink-0 ${
                      chatCaptchaToken
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-sky-600 dark:text-sky-400'
                    }`}
                    aria-hidden
                  />
                  {chatCaptchaToken ? (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {language === 'hi'
                        ? 'सत्यापित — अब आप संदेश भेज सकते हैं'
                        : 'Verified — ready to send your message'}
                    </span>
                  ) : (
                    <span>
                      {language === 'hi'
                        ? 'पहला संदेश भेजने से पहले सुरक्षा जांच पूरा करें'
                        : 'Quick security check before your first message'}
                    </span>
                  )}
                </div>
                <div className="flex w-full justify-center overflow-hidden">
                  <div className="origin-top scale-[0.88] sm:scale-100">
                    <RecaptchaWidget
                      size="normal"
                      onVerify={(token) => {
                        setChatCaptchaToken(token);
                        setCaptchaAttention(false);
                      }}
                      onExpire={() => setChatCaptchaToken('')}
                      onError={() => setChatCaptchaToken('')}
                      resetKey={chatCaptchaResetKey}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── Composer ───────────────────────────────────────── */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="border-t border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-end gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 transition focus-within:border-emerald-400 focus-within:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void handlePhotoFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={photos.length >= 5 || sending}
                  title={language === 'hi' ? 'फोटो जोड़ें (अधिकतम 5)' : 'Attach plant photos (max 5)'}
                  className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-emerald-600 hover:shadow-sm disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
                >
                  <ImagePlus className="size-4.5" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={toggleRecording}
                  disabled={transcribing || sending}
                  title={
                    recording
                      ? `Stop (${recordingSeconds}s)`
                      : language === 'hi'
                        ? 'बोलकर लिखें'
                        : 'Voice input'
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-xl p-2 text-xs font-semibold transition ${
                    recording
                      ? 'bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'text-slate-500 hover:bg-white hover:text-emerald-600 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-emerald-400'
                  }`}
                >
                  {transcribing ? (
                    <Loader2 className="size-4.5 animate-spin" aria-hidden />
                  ) : recording ? (
                    <>
                      <Square className="size-4" aria-hidden />
                      <span>{recordingSeconds}s</span>
                    </>
                  ) : (
                    <Mic className="size-4.5" aria-hidden />
                  )}
                </button>

                {input.trim() && preferredLanguage !== 'English' && (
                  <button
                    type="button"
                    onClick={handleTranslateInput}
                    disabled={translating}
                    title={`Translate to ${preferredLanguage}`}
                    className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-sky-600 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-sky-400"
                  >
                    {translating ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Languages className="size-4.5" />
                    )}
                  </button>
                )}

                <textarea
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  placeholder={
                    language === 'hi' ? 'अपनी STP/ETP समस्या लिखें...' : 'Type your STP/ETP question...'
                  }
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
                />

                <button
                  type="submit"
                  disabled={sending || (!input.trim() && photos.length === 0)}
                  aria-label={language === 'hi' ? 'भेजें' : 'Send message'}
                  className="cursor-pointer rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-2.5 text-white shadow-sm transition hover:from-emerald-700 hover:to-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="size-4" aria-hidden />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

























































// import React, { useEffect, useMemo, useRef, useState } from 'react';
// import {
//   AlertTriangle,
//   ArrowRight,
//   Building2,
//   Check,
//   CheckCircle2,
//   ChevronRight,
//   Copy,
//   Droplets,
//   ExternalLink,
//   Factory,
//   Home,
//   ImagePlus,
//   Languages,
//   Loader2,
//   MessageSquareText,
//   Mic,
//   PhoneCall,
//   RefreshCw,
//   RotateCcw,
//   Send,
//   Sparkles,
//   Square,
//   ThumbsDown,
//   ThumbsUp,
//   Volume2,
//   X
// } from 'lucide-react';
// import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
// import { buildWhatsAppUrl, validateLeadForm } from '../lib/diagnostics';
// import { getVisibleGuidedQuestions, resolveGuidedSectorLabel } from '../lib/guidedQuestions';
// import type {
//   DiagnosisReport,
//   GuidedAnswerValue,
//   Language,
//   LeadFormInput,
//   PhotoCategory,
//   PlantReadings,
//   PlantType,
//   ProblemItem
// } from '../types/jalguru';
// import type { IntakeMode } from './AskJalGuruSection';

// interface ChatPhoto { name: string; mimeType: string; dataUrl: string; category?: PhotoCategory; }
// interface QuickReply { label: string; value: string; }
// interface SafetyWarning {
//   code: string; severity: 'critical' | 'warning';
//   title: { en: string; hi: string }; message: { en: string; hi: string };
//   parameterValue: string;
// }
// interface ChatbotProduct {
//   productId: string; productName: string; priority: number; category: string;
//   reason: string; calculatedDoseRange: string; dosingSchedule: string;
//   usageSteps?: string[]; precautions?: string; datasheetUrl?: string;
// }
// interface ChatbotContext {
//   plantType: PlantType | null; industrySector?: string | null;
//   tankVolumeKL: number | null; processType?: string | null;
//   selectedSymptomIds: string[]; guidedAnswers: Record<string, GuidedAnswerValue>;
//   readings: PlantReadings;
// }
// type InChatWidget =
//   | { type: 'plant_category' }
//   | { type: 'tank_volume' }
//   | { type: 'guided_question'; questionId: string }
//   | { type: 'symptom_checklist' }
//   | { type: 'readings_form' };

// interface ChatMessage {
//   id: string; role: 'user' | 'assistant'; content: string;
//   widget?: InChatWidget; photos?: ChatPhoto[]; quickReplies?: QuickReply[];
//   safetyWarnings?: SafetyWarning[]; recommendedProducts?: ChatbotProduct[];
//   fullReport?: DiagnosisReport | null; routingMode?: string; shouldEscalateToTeam?: boolean;
// }

// interface JalGuruChatbotProps {
//   language: Language; problems: ProblemItem[]; open: boolean; embedded?: boolean;
//   initialMode?: IntakeMode; onOpenChange: (open: boolean) => void; onOpenFullDoctor: () => void;
// }

// const STORAGE_KEY = 'jalguru_chatbot_state_v2';

// const PLANT_CARDS: Array<{
//   id: PlantType;
//   icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
//   title: { en: string; hi: string }; sub: { en: string; hi: string };
// }> = [
//   { id: 'domestic_stp', icon: Home, title: { en: 'Domestic STP', hi: 'घरेलू STP' }, sub: { en: 'Residential / Society', hi: 'सोसायटी' } },
//   { id: 'commercial_stp', icon: Building2, title: { en: 'Commercial STP', hi: 'कमर्शियल STP' }, sub: { en: 'Hotel / Hospital / Mall', hi: 'होटल / अस्पताल' } },
//   { id: 'industrial_etp', icon: Factory, title: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' }, sub: { en: 'Factory / Process', hi: 'फैक्ट्री / प्रोसेस' } },
//   { id: 'grey_water', icon: Droplets, title: { en: 'Grey Water', hi: 'ग्रे वाटर' }, sub: { en: 'Recycling & Reuse', hi: 'रीसाइक्लिंग' } }
// ];

// const VOLUME_PRESETS = [50, 100, 250, 500];

// const PHOTO_CATEGORIES: Array<{ id: PhotoCategory; en: string; hi: string }> = [
//   { id: 'effluent', en: 'Effluent', hi: 'आउटलेट' },
//   { id: 'aeration', en: 'Aeration', hi: 'एरेशन' },
//   { id: 'foam', en: 'Foam', hi: 'झाग' },
//   { id: 'site', en: 'Site', hi: 'साइट' }
// ];

// const PREFERRED_LANGUAGES = ['English', 'Hindi', 'Hinglish', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali'] as const;

// const READING_FIELDS: Array<{ key: keyof PlantReadings; label: string; unit: string; placeholder: string }> = [
//   { key: 'doMgL', label: 'DO', unit: 'mg/L', placeholder: '2.0' },
//   { key: 'ph', label: 'pH', unit: '', placeholder: '7.2' },
//   { key: 'ammoniaMgL', label: 'NH₃-N', unit: 'mg/L', placeholder: '5' },
//   { key: 'sv30MlL', label: 'SV30', unit: 'mL/L', placeholder: '300' },
//   { key: 'mlssMgL', label: 'MLSS', unit: 'mg/L', placeholder: '3000' },
//   { key: 'bodMgL', label: 'BOD', unit: 'mg/L', placeholder: '25' },
//   { key: 'codMgL', label: 'COD', unit: 'mg/L', placeholder: '120' },
//   { key: 'flowKLD', label: 'Flow', unit: 'KLD', placeholder: '100' }
// ];

// function buildWelcomeMessage(lang: Language): ChatMessage {
//   return {
//     id: 'welcome', role: 'assistant',
//     content:
//       lang === 'hi'
//         ? 'नमस्ते! मैं **जलगुरुजी** हूँ। आइए चरण-दर-चरण आपके प्लांट की जांच करें — या नीचे सीधे अपना सवाल लिखें/बोलें।\n\n**1. आपका प्लांट किस श्रेणी का है?**'
//         : "Namaste! I'm **JalGuru**. Let's diagnose your plant step by step — or type/speak your question anytime below.\n\n**1. Select your Plant Category:**",
//     widget: { type: 'plant_category' }
//   };
// }

// function renderFormattedText(text: string) {
//   return text.split('\n').map((line, i) => {
//     const trimmed = line.trim();
//     if (!trimmed) return <div key={i} className="h-1.5" />;
//     const parts = line.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => {
//       if (seg.startsWith('**') && seg.endsWith('**')) {
//         return <strong key={j} className="font-semibold text-slate-900 dark:text-white">{seg.slice(2, -2)}</strong>;
//       }
//       return <React.Fragment key={j}>{seg}</React.Fragment>;
//     });
//     return <p key={i} className="leading-relaxed">{parts}</p>;
//   });
// }

// const CHAT_STYLES = `
//   @keyframes jg-fade-up { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
//   @keyframes jg-fade-in { from { opacity: 0; } to { opacity: 1; } }
//   .jg-msg-enter { animation: jg-fade-up 0.18s ease-out both; }
//   .jg-panel-enter { animation: jg-fade-in 0.2s ease-out both; }
// `;

// export function JalGuruChatbot({
//   language, problems, open, embedded = false, initialMode, onOpenChange, onOpenFullDoctor
// }: JalGuruChatbotProps) {
//   const [messages, setMessages] = useState<ChatMessage[]>(() => {
//     try {
//       const saved = localStorage.getItem(STORAGE_KEY);
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         if (Array.isArray(parsed.messages) && parsed.messages.length > 0) return parsed.messages;
//       }
//     } catch { /* ignore */ }
//     return [buildWelcomeMessage(language)];
//   });

//   const [sessionId, setSessionId] = useState<string | null>(() => {
//     try {
//       const saved = localStorage.getItem(STORAGE_KEY);
//       return saved ? JSON.parse(saved).sessionId || null : null;
//     } catch { return null; }
//   });

//   const [context, setContext] = useState<ChatbotContext>(() => {
//     try {
//       const saved = localStorage.getItem(STORAGE_KEY);
//       if (saved) { const parsed = JSON.parse(saved); if (parsed.context) return parsed.context; }
//     } catch { /* ignore */ }
//     return { plantType: null, tankVolumeKL: null, selectedSymptomIds: [], guidedAnswers: {}, readings: {} };
//   });

//   const [usedCustomInput, setUsedCustomInput] = useState(false);
//   const [draftVolumeKL, setDraftVolumeKL] = useState('100');
//   const [draftFlowKLD, setDraftFlowKLD] = useState('');
//   const [customGuidedInputs, setCustomGuidedInputs] = useState<Record<string, string>>({});
//   const [preferredLanguage, setPreferredLanguage] = useState<string>(language === 'hi' ? 'Hindi' : 'English');
//   const [input, setInput] = useState('');
//   const [photos, setPhotos] = useState<ChatPhoto[]>([]);
//   const [sending, setSending] = useState(false);
//   const [translating, setTranslating] = useState(false);
//   const [recording, setRecording] = useState(false);
//   const [recordingSeconds, setRecordingSeconds] = useState(0);
//   const [transcribing, setTranscribing] = useState(false);
//   const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
//   const [errorMsg, setErrorMsg] = useState<string | null>(null);
//   const [lastRetryArgs, setLastRetryArgs] = useState<{ text: string; options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean } } | null>(null);
//   const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
//   const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});
//   const [showLeadForm, setShowLeadForm] = useState(false);
//   const [leadForm, setLeadForm] = useState<LeadFormInput>({
//     name: '', company: '', phone: '', email: '', city: '', consentGiven: false
//   });
//   const [leadSubmitting, setLeadSubmitting] = useState(false);
//   const [leadSubmittedId, setLeadSubmittedId] = useState<string | null>(null);
//   const [leadError, setLeadError] = useState<string | null>(null);

//   const listEndRef = useRef<HTMLDivElement | null>(null);
//   const fileInputRef = useRef<HTMLInputElement | null>(null);
//   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   const speechRecRef = useRef<{ stop: () => void } | null>(null);
//   const liveSpeechTextRef = useRef<string>('');
//   const audioChunksRef = useRef<Blob[]>([]);
//   const audioElRef = useRef<HTMLAudioElement | null>(null);

//   const publishedProblems = useMemo(() => problems.filter((p) => p.published), [problems]);
//   const latestReport = useMemo(() => {
//     for (let i = messages.length - 1; i >= 0; i -= 1) if (messages[i].fullReport) return messages[i].fullReport || null;
//     return null;
//   }, [messages]);

//   const stepStates = useMemo(
//     () => [
//       { label: language === 'hi' ? 'प्लांट' : 'Plant', done: !!context.plantType },
//       { label: language === 'hi' ? 'क्षमता' : 'Volume', done: !!context.tankVolumeKL },
//       { label: language === 'hi' ? 'विवरण' : 'Details', done: Object.keys(context.guidedAnswers).length > 0 },
//       { label: language === 'hi' ? 'रिपोर्ट' : 'Report', done: !!latestReport }
//     ],
//     [context, latestReport, language]
//   );

//   const currentStepIndex = useMemo(() => {
//     const idx = stepStates.findIndex((s) => !s.done);
//     return idx === -1 ? stepStates.length - 1 : idx;
//   }, [stepStates]);

//   const currentStepLabel = stepStates[currentStepIndex]?.label ?? '';

//   useEffect(() => {
//     setPreferredLanguage((prev) =>
//       prev === 'English' || prev === 'Hindi' ? (language === 'hi' ? 'Hindi' : 'English') : prev
//     );
//     setMessages((prev) => (prev.length === 1 && prev[0].id === 'welcome' ? [buildWelcomeMessage(language)] : prev));
//   }, [language]);

//   useEffect(() => {
//     try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, messages: messages.slice(-25), context })); }
//     catch { /* ignore */ }
//   }, [sessionId, messages, context]);

//   useEffect(() => {
//     if (!open) return;
//     if (initialMode === 'photos') fileInputRef.current?.click();
//     listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [open, initialMode]);

//   useEffect(() => {
//     if (open) listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [open, messages, sending, showLeadForm]);

//   useEffect(() => {
//     if (!open) return;
//     function onKeyDown(e: KeyboardEvent) { if (e.key === 'Escape') onOpenChange(false); }
//     window.addEventListener('keydown', onKeyDown);
//     return () => window.removeEventListener('keydown', onKeyDown);
//   }, [open, onOpenChange]);

//   useEffect(() => {
//     if (!recording) { setRecordingSeconds(0); return; }
//     const timer = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
//     return () => window.clearInterval(timer);
//   }, [recording]);

//   async function handleCopySummary(msg: ChatMessage) {
//     const clean = msg.content.replace(/\*\*/g, '');
//     const products = (msg.recommendedProducts || []).map((p) => `- ${p.productName}: ${p.calculatedDoseRange}`).join('\n');
//     const summary = products ? `${clean}\n\nRecommended Products:\n${products}` : clean;
//     try {
//       await navigator.clipboard.writeText(summary);
//       setCopiedMsgId(msg.id);
//       window.setTimeout(() => setCopiedMsgId(null), 2000);
//     } catch { /* ignore */ }
//   }

//   async function handleFeedback(msgId: string, rating: 'up' | 'down') {
//     setFeedbackMap((prev) => ({ ...prev, [msgId]: rating }));
//     try {
//       await fetch('/api/chatbot/feedback', {
//         method: 'POST', headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ sessionId, messageId: msgId, rating })
//       });
//     } catch { /* non-blocking */ }
//   }

//   function handleReset() {
//     setMessages([buildWelcomeMessage(language)]);
//     setSessionId(null);
//     setContext({ plantType: null, tankVolumeKL: null, selectedSymptomIds: [], guidedAnswers: {}, readings: {} });
//     setUsedCustomInput(false);
//     setDraftVolumeKL('100'); setDraftFlowKLD(''); setCustomGuidedInputs({});
//     setPhotos([]); setShowLeadForm(false); setLeadSubmittedId(null); setErrorMsg(null);
//     try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
//   }

//   function appendTurn(userText: string, assistantMsg: ChatMessage) {
//     const uMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: userText };
//     setMessages((prev) => [...prev, uMsg, assistantMsg]);
//   }

//   function handleSelectPlantCategory(pt: PlantType) {
//     const card = PLANT_CARDS.find((c) => c.id === pt)!;
//     const nextCtx: ChatbotContext = { ...context, plantType: pt };
//     setContext(nextCtx);
//     appendTurn(card.title[language], {
//       id: `a-${Date.now()}`, role: 'assistant',
//       content: language === 'hi'
//         ? `बढ़िया! **${card.title.hi}** चुना गया।\n\n**2. आपके एरेशन टैंक की क्षमता (KL) और दैनिक फ्लो (वैकल्पिक) क्या है?**`
//         : `Got it — **${card.title.en}**.\n\n**2. What is your Aeration Tank Volume (KL) and optional Daily Flow (KLD)?**`,
//       widget: { type: 'tank_volume' }
//     });
//   }

//   function askNextGuidedOrSymptoms(nextCtx: ChatbotContext, userLabel: string) {
//     const visible = getVisibleGuidedQuestions({
//       plantType: nextCtx.plantType || 'commercial_stp',
//       selectedSymptomIds: nextCtx.selectedSymptomIds,
//       guidedAnswers: nextCtx.guidedAnswers
//     });
//     const nextQ = visible.find((q) => !nextCtx.guidedAnswers[q.id]);
//     if (nextQ) {
//       const idx = visible.findIndex((q) => q.id === nextQ.id) + 1;
//       appendTurn(userLabel, {
//         id: `a-${Date.now()}`, role: 'assistant',
//         content: `**${idx}/${visible.length}. ${nextQ.title[language]}**${nextQ.helpText ? `\n${nextQ.helpText[language]}` : ''}`,
//         widget: { type: 'guided_question', questionId: nextQ.id }
//       });
//     } else {
//       appendTurn(userLabel, {
//         id: `a-${Date.now()}`, role: 'assistant',
//         content: language === 'hi'
//           ? '**3. लक्षण चेकलिस्ट (वैकल्पिक):**\nनीचे से दिख रहे लक्षण चुनें, या वॉइस/फोटो भेजकर आगे बढ़ें।'
//           : '**3. Symptom Checklist (0–11, optional):**\nSelect any matching symptoms below, or continue to optional plant readings.',
//         widget: { type: 'symptom_checklist' }
//       });
//     }
//   }

//   function handleConfirmTankVolume(volOverride?: number) {
//     const vol = volOverride ?? (Number(draftVolumeKL) > 0 ? Number(draftVolumeKL) : 100);
//     const flow = draftFlowKLD.trim() ? Number(draftFlowKLD) : null;
//     const nextCtx: ChatbotContext = {
//       ...context, tankVolumeKL: vol,
//       readings: { ...context.readings, ...(flow && Number.isFinite(flow) ? { flowKLD: flow } : {}) }
//     };
//     setContext(nextCtx);
//     const label = flow ? `${vol} KL (${flow} KLD)` : `${vol} KL`;
//     askNextGuidedOrSymptoms(nextCtx, label);
//   }

//   function handleAnswerGuidedQuestion(questionId: string, optionId: string, label: string, mapsToSymptomId?: string, customText?: string) {
//     if (optionId === 'custom') {
//       if (!customText?.trim()) return;
//       setUsedCustomInput(true);
//     }
//     const nextGuided = { ...context.guidedAnswers, [questionId]: { optionId, customText: customText?.trim() } };
//     const nextSymptoms = mapsToSymptomId && !context.selectedSymptomIds.includes(mapsToSymptomId)
//       ? [...context.selectedSymptomIds, mapsToSymptomId]
//       : context.selectedSymptomIds;
//     const nextCtx: ChatbotContext = {
//       ...context, guidedAnswers: nextGuided, selectedSymptomIds: nextSymptoms,
//       industrySector: resolveGuidedSectorLabel(nextGuided, language) || context.industrySector
//     };
//     setContext(nextCtx);
//     askNextGuidedOrSymptoms(nextCtx, customText?.trim() || label);
//   }

//   function handleContinueFromSymptoms() {
//     const count = context.selectedSymptomIds.length;
//     const label = language === 'hi'
//       ? (count > 0 ? `${count} लक्षण चुने गए` : 'चेकलिस्ट से आगे बढ़ें')
//       : (count > 0 ? `Selected ${count} symptom(s)` : 'Continue to readings');
//     appendTurn(label, {
//       id: `a-${Date.now()}`, role: 'assistant',
//       content: language === 'hi'
//         ? '**4. वैकल्पिक प्लांट रीडिंग (DO, pH, NH3-N, MLSS, SV30):**\nउपलब्ध रीडिंग दर्ज करें या सीधे जांच के लिए स्किप करें।'
//         : '**4. Optional Plant Readings (DO, pH, NH3-N, MLSS, SV30):**\nEnter any available readings below, or skip to get your diagnosis now.',
//       widget: { type: 'readings_form' }
//     });
//   }

//   function toggleSymptom(symptomId: string) {
//     setContext((prev) => ({
//       ...prev,
//       selectedSymptomIds: prev.selectedSymptomIds.includes(symptomId)
//         ? prev.selectedSymptomIds.filter((id) => id !== symptomId)
//         : [...prev.selectedSymptomIds, symptomId]
//     }));
//   }

//   function updateReading(key: keyof PlantReadings, raw: string) {
//     const val = raw.trim() === '' ? null : Number(raw);
//     setContext((prev) => ({ ...prev, readings: { ...prev.readings, [key]: Number.isFinite(val) ? val : null } }));
//   }

//   async function compressImageIfNeeded(file: File): Promise<string> {
//     const rawUrl = await new Promise<string>((resolve) => {
//       const reader = new FileReader();
//       reader.onload = () => resolve(String(reader.result || ''));
//       reader.readAsDataURL(file);
//     });
//     if (!rawUrl || file.size <= 900_000) return rawUrl;
//     try {
//       const img = new Image();
//       await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(); img.src = rawUrl; });
//       const maxDim = 1280;
//       const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
//       const canvas = document.createElement('canvas');
//       canvas.width = Math.round(img.width * scale);
//       canvas.height = Math.round(img.height * scale);
//       const ctx = canvas.getContext('2d');
//       if (!ctx) return rawUrl;
//       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
//       return canvas.toDataURL('image/jpeg', 0.82);
//     } catch { return rawUrl; }
//   }

//   async function handlePhotoFiles(files: FileList | null) {
//     if (!files) return;
//     setErrorMsg(null);
//     const remaining = 5 - photos.length;
//     const selected = Array.from(files).slice(0, remaining);
//     const loaded: ChatPhoto[] = [];
//     for (const file of selected) {
//       if (!file.type.startsWith('image/')) continue;
//       const dataUrl = await compressImageIfNeeded(file);
//       if (dataUrl.length > 5_500_000) {
//         setErrorMsg(language === 'hi' ? 'फोटो बहुत बड़ी है (अधिकतम 4 MB)।' : 'Photo is too large (max 4 MB).');
//         continue;
//       }
//       if (dataUrl) loaded.push({ name: file.name, mimeType: 'image/jpeg', dataUrl, category: 'site' });
//     }
//     if (loaded.length > 0) setPhotos((prev) => [...prev, ...loaded].slice(0, 5));
//   }

//   async function handleTranslateInput() {
//     if (!input.trim() || translating) return;
//     setTranslating(true);
//     setErrorMsg(null);
//     try {
//       const res = await fetch('/api/translate', {
//         method: 'POST', headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ text: input, targetLanguage: preferredLanguage })
//       });
//       if (!res.ok) throw new Error('Translation unavailable');
//       const data = (await res.json()) as { translatedText?: string };
//       if (data.translatedText) setInput(data.translatedText);
//     } catch {
//       setErrorMsg(language === 'hi' ? 'अनुवाद उपलब्ध नहीं है।' : 'Translation unavailable right now.');
//     } finally { setTranslating(false); }
//   }

//   function startBrowserSpeechFallback(): boolean {
//     const win = window as unknown as {
//       SpeechRecognition?: new () => {
//         lang: string; interimResults: boolean; continuous?: boolean;
//         onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
//         onerror: () => void; start: () => void; stop: () => void;
//       };
//       webkitSpeechRecognition?: new () => {
//         lang: string; interimResults: boolean; continuous?: boolean;
//         onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
//         onerror: () => void; start: () => void; stop: () => void;
//       };
//     };
//     const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
//     if (!SpeechRec) return false;
//     try {
//       const rec = new SpeechRec();
//       rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
//       rec.interimResults = true; rec.continuous = true;
//       liveSpeechTextRef.current = '';
//       rec.onresult = (event) => {
//         const parts: string[] = [];
//         for (let i = 0; i < event.results.length; i += 1) {
//           const t = event.results[i]?.[0]?.transcript?.trim();
//           if (t) parts.push(t);
//         }
//         const combined = parts.join(' ').trim();
//         if (combined) liveSpeechTextRef.current = combined;
//       };
//       rec.onerror = () => {};
//       rec.start();
//       speechRecRef.current = rec;
//       return true;
//     } catch { return false; }
//   }

//   async function toggleRecording() {
//     if (recording) {
//       mediaRecorderRef.current?.stop();
//       try { speechRecRef.current?.stop(); } catch { /* ignore */ }
//       setRecording(false);
//       return;
//     }
//     setErrorMsg(null);
//     liveSpeechTextRef.current = '';

//     if (!navigator.mediaDevices?.getUserMedia) {
//       if (startBrowserSpeechFallback()) { setRecording(true); return; }
//       setErrorMsg(language === 'hi'
//         ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। कृपया अपना सवाल लिखें।'
//         : 'Microphone capture is unavailable in this browser. Please type your question.');
//       return;
//     }

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       const recorder = new MediaRecorder(stream);
//       audioChunksRef.current = [];
//       startBrowserSpeechFallback();

//       recorder.ondataavailable = (ev) => { if (ev.data.size > 0) audioChunksRef.current.push(ev.data); };
//       recorder.onstop = async () => {
//         stream.getTracks().forEach((t) => t.stop());
//         try { speechRecRef.current?.stop(); } catch { /* ignore */ }
//         const cleanMime = (recorder.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
//         const blob = new Blob(audioChunksRef.current, { type: cleanMime });
//         if (blob.size < 400) {
//           if (liveSpeechTextRef.current) {
//             const fallbackText = liveSpeechTextRef.current;
//             setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
//           }
//           return;
//         }
//         const dataUrl = await new Promise<string>((resolve) => {
//           const reader = new FileReader();
//           reader.onload = () => resolve(String(reader.result || ''));
//           reader.readAsDataURL(blob);
//         });
//         if (!dataUrl) return;
//         setTranscribing(true);
//         try {
//           const res = await fetch('/api/transcribe', {
//             method: 'POST', headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ audioDataUrl: dataUrl, language, preferredLanguage })
//           });
//           if (!res.ok) throw new Error('Transcription failed');
//           const data = (await res.json()) as { transcript?: string };
//           const finalTranscript = (data.transcript || '').trim() || liveSpeechTextRef.current;
//           if (finalTranscript) setInput((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
//         } catch {
//           if (liveSpeechTextRef.current) {
//             const fallbackText = liveSpeechTextRef.current;
//             setInput((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
//           } else {
//             setErrorMsg(language === 'hi'
//               ? 'वॉइस ट्रांसक्रिप्शन उपलब्ध नहीं है — कृपया अपना सवाल लिखें।'
//               : 'Voice transcription unavailable right now — please type your question.');
//           }
//         } finally { setTranscribing(false); }
//       };
//       mediaRecorderRef.current = recorder;
//       recorder.start();
//       setRecording(true);
//     } catch {
//       if (startBrowserSpeechFallback()) { setRecording(true); return; }
//       setErrorMsg(language === 'hi'
//         ? 'माइक्रोफ़ोन अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें।'
//         : 'Microphone access denied. Please allow microphone permission in your browser.');
//     }
//   }

//   async function playTts(msg: ChatMessage) {
//     if (playingMsgId === msg.id) { audioElRef.current?.pause(); setPlayingMsgId(null); return; }
//     setPlayingMsgId(msg.id);
//     try {
//       const clean = msg.content.replace(/\*\*/g, '');
//       const res = await fetch('/api/tts', {
//         method: 'POST', headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ text: clean, language })
//       });
//       if (!res.ok) throw new Error('TTS unavailable');
//       const data = (await res.json()) as { audioBase64: string; mimeType: string };
//       const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
//       audioElRef.current = audio;
//       audio.onended = () => setPlayingMsgId(null);
//       audio.onerror = () => setPlayingMsgId(null);
//       await audio.play();
//     } catch {
//       setPlayingMsgId(null);
//       setErrorMsg(language === 'hi' ? 'ऑडियो प्लेबैक उपलब्ध नहीं है।' : 'Audio playback is unavailable right now.');
//     }
//   }

//   async function sendMessage(overrideText?: string, options?: { generateDiagnosis?: boolean; predefinedFlow?: boolean }) {
//     const generateDiagnosis = Boolean(options?.generateDiagnosis);
//     const isPredefinedFlow = Boolean(options?.predefinedFlow) && !usedCustomInput && photos.length === 0;
//     const text = (overrideText !== undefined ? overrideText : input).trim();
//     const attachedPhotos = overrideText !== undefined ? [] : photos;
//     if ((!text && attachedPhotos.length === 0 && !generateDiagnosis) || sending) return;

//     const displayText = text || (generateDiagnosis
//       ? (language === 'hi' ? 'रिपोर्ट बनाएं' : 'Run Diagnosis')
//       : (language === 'hi' ? 'प्लांट की फोटो भेजी गई' : 'Attached plant photo(s)'));

//     const userMsg: ChatMessage = {
//       id: `u-${Date.now()}`, role: 'user', content: displayText,
//       photos: attachedPhotos.length > 0 ? attachedPhotos : undefined
//     };

//     const nextHistory = [...messages, userMsg].filter((m) => m.id !== 'welcome').slice(-8)
//       .map((m) => ({ role: m.role, content: m.content }));

//     setMessages((prev) => [...prev, userMsg]);
//     if (overrideText === undefined) { setInput(''); setPhotos([]); }
//     setErrorMsg(null);
//     setLastRetryArgs(null);
//     setSending(true);

//     try {
//       const res = await fetch('/api/chatbot/message', {
//         method: 'POST', headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           message: displayText, language, preferredLanguage, sessionId, generateDiagnosis, isPredefinedFlow,
//           context: { ...context, industrySector: resolveGuidedSectorLabel(context.guidedAnswers, language) || context.industrySector },
//           history: nextHistory, photos: attachedPhotos.length > 0 ? attachedPhotos : undefined
//         })
//       });
//       if (!res.ok) {
//         const errBody = await res.json().catch(() => ({}));
//         throw new Error(errBody.detail || 'Chat request failed');
//       }
//       const data = await res.json();
//       if (data.sessionId) setSessionId(data.sessionId);
//       if (data.updatedContext) setContext(data.updatedContext);

//       const botMsg: ChatMessage = {
//         id: `a-${Date.now()}`, role: 'assistant', content: data.reply || '',
//         quickReplies: data.quickReplies || [], safetyWarnings: data.safetyWarnings || [],
//         recommendedProducts: data.recommendedProducts || [], fullReport: data.fullReport || null,
//         routingMode: data.routingMode, shouldEscalateToTeam: Boolean(data.shouldEscalateToTeam)
//       };
//       setMessages((prev) => [...prev, botMsg]);
//     } catch (err) {
//       setLastRetryArgs({ text: displayText, options });
//       setErrorMsg(err instanceof Error ? err.message : 'Unable to reach JalGuru right now.');
//     } finally { setSending(false); }
//   }

//   async function handleLeadSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setLeadError(null);
//     const validation = validateLeadForm(leadForm);
//     if (!validation.valid) {
//       const firstErr = Object.values(validation.errors).find(Boolean);
//       setLeadError(firstErr || 'Please fill required contact fields and consent.');
//       return;
//     }
//     setLeadSubmitting(true);
//     try {
//       const res = await fetch('/api/leads', {
//         method: 'POST', headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           ...leadForm,
//           plantType: context.plantType || 'commercial_stp',
//           tankVolumeKL: context.tankVolumeKL || 100,
//           descriptionText: messages.filter((m) => m.role === 'user').map((m) => m.content).join(' | '),
//           selectedSymptomIds: context.selectedSymptomIds, readings: context.readings,
//           report: latestReport || { id: sessionId || `chat-${Date.now()}`, primaryDiagnosis: 'Chatbot Technical Consultation Request', recommendedProducts: [] },
//           sessionId
//         })
//       });
//       if (!res.ok) {
//         const errBody = await res.json().catch(() => ({}));
//         throw new Error(errBody.detail || 'Failed to submit request');
//       }
//       const data = await res.json();
//       setLeadSubmittedId(data.lead?.id || 'submitted');
//       setShowLeadForm(false);
//     } catch (err) {
//       setLeadError(err instanceof Error ? err.message : 'Unable to submit request.');
//     } finally { setLeadSubmitting(false); }
//   }

//   /* ─────────── Widgets ─────────── */

//   function renderInChatWidget(widget: InChatWidget, isActive: boolean) {
//     if (widget.type === 'plant_category') {
//       return (
//         <div className="mt-3 grid grid-cols-2 gap-2">
//           {PLANT_CARDS.map((card) => {
//             const selected = context.plantType === card.id;
//             const Icon = card.icon;
//             return (
//               <button
//                 key={card.id} type="button" disabled={!isActive || sending}
//                 onClick={() => handleSelectPlantCategory(card.id)}
//                 className={`group flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all disabled:cursor-default disabled:opacity-60 ${
//                   selected
//                     ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/30'
//                     : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
//                 }`}
//               >
//                 <Icon
//                   className={`size-5 transition-colors ${
//                     selected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 group-hover:text-blue-600 dark:text-slate-400'
//                   }`}
//                   aria-hidden
//                 />
//                 <div>
//                   <div className="text-sm font-medium text-slate-900 dark:text-white">{card.title[language]}</div>
//                   <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{card.sub[language]}</div>
//                 </div>
//               </button>
//             );
//           })}
//         </div>
//       );
//     }

//     if (widget.type === 'tank_volume') {
//       return (
//         <div className="mt-3 space-y-3">
//           <div className="grid grid-cols-4 gap-2">
//             {VOLUME_PRESETS.map((vol) => (
//               <button
//                 key={vol} type="button" disabled={!isActive || sending}
//                 onClick={() => { setDraftVolumeKL(String(vol)); handleConfirmTankVolume(vol); }}
//                 className="cursor-pointer rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-600 dark:hover:bg-blue-950/30 dark:hover:text-blue-300"
//               >
//                 {vol} KL
//               </button>
//             ))}
//           </div>
//           {isActive && (
//             <div className="flex flex-wrap items-end gap-2">
//               <div>
//                 <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
//                   {language === 'hi' ? 'क्षमता' : 'Volume'} (KL)
//                 </label>
//                 <input
//                   type="number" min={1} value={draftVolumeKL} onChange={(e) => setDraftVolumeKL(e.target.value)}
//                   className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
//                 />
//               </div>
//               <div>
//                 <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
//                   {language === 'hi' ? 'फ्लो (वैकल्पिक)' : 'Flow (optional)'} (KLD)
//                 </label>
//                 <input
//                   type="number" min={1} value={draftFlowKLD} onChange={(e) => setDraftFlowKLD(e.target.value)}
//                   placeholder="—"
//                   className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
//                 />
//               </div>
//               <button
//                 type="button" onClick={() => handleConfirmTankVolume()}
//                 className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
//               >
//                 {language === 'hi' ? 'आगे बढ़ें' : 'Continue'}
//                 <ArrowRight className="size-3.5" aria-hidden />
//               </button>
//             </div>
//           )}
//         </div>
//       );
//     }

//     if (widget.type === 'guided_question') {
//       const visible = getVisibleGuidedQuestions({
//         plantType: context.plantType || 'commercial_stp',
//         selectedSymptomIds: context.selectedSymptomIds,
//         guidedAnswers: context.guidedAnswers
//       });
//       const q = visible.find((item) => item.id === widget.questionId);
//       if (!q) return null;
//       const selectedOpt = context.guidedAnswers[q.id]?.optionId;
//       const customDraft = customGuidedInputs[q.id] || '';
//       return (
//         <div className="mt-3 space-y-2">
//           <div className="flex flex-wrap gap-2">
//             {q.options.map((opt) => {
//               const isSelected = selectedOpt === opt.id;
//               return (
//                 <button
//                   key={opt.id} type="button" disabled={!isActive || sending}
//                   onClick={() => handleAnswerGuidedQuestion(q.id, opt.id, opt.label[language], opt.mapsToSymptomId)}
//                   className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:cursor-default disabled:opacity-60 ${
//                     isSelected
//                       ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
//                       : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
//                   }`}
//                 >
//                   {isSelected && <Check className="size-3.5" aria-hidden />}
//                   {opt.label[language]}
//                 </button>
//               );
//             })}
//           </div>
//           {q.allowCustom && isActive && (
//             <div className="flex items-center gap-2 pt-1">
//               <input
//                 type="text" value={customDraft}
//                 onChange={(e) => setCustomGuidedInputs((p) => ({ ...p, [q.id]: e.target.value }))}
//                 placeholder={language === 'hi' ? 'अन्य (लिखें)...' : 'Other (type your own)...'}
//                 className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
//               />
//               <button
//                 type="button" disabled={!customDraft.trim()}
//                 onClick={() => handleAnswerGuidedQuestion(q.id, 'custom', customDraft.trim(), undefined, customDraft.trim())}
//                 className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-40"
//               >
//                 {language === 'hi' ? 'भेजें' : 'Next'}
//                 <ArrowRight className="size-3.5" aria-hidden />
//               </button>
//             </div>
//           )}
//         </div>
//       );
//     }

//     if (widget.type === 'symptom_checklist') {
//       return (
//         <div className="mt-3 space-y-3">
//           <div className="flex flex-wrap gap-2">
//             {publishedProblems.map((prob) => {
//               const active = context.selectedSymptomIds.includes(prob.id);
//               return (
//                 <button
//                   key={prob.id} type="button" disabled={!isActive || sending}
//                   onClick={() => toggleSymptom(prob.id)}
//                   className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:cursor-default disabled:opacity-60 ${
//                     active
//                       ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-600 dark:bg-blue-950/40 dark:text-blue-200'
//                       : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
//                   }`}
//                 >
//                   <span
//                     className={`flex size-4 shrink-0 items-center justify-center rounded border transition-colors ${
//                       active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
//                     }`}
//                   >
//                     {active && <Check className="size-3" aria-hidden />}
//                   </span>
//                   {prob.name[language]}
//                 </button>
//               );
//             })}
//           </div>
//           {isActive && (
//             <button
//               type="button" onClick={handleContinueFromSymptoms}
//               className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
//             >
//               {language === 'hi' ? 'आगे: रीडिंग' : 'Next: Optional Readings'}
//               <ArrowRight className="size-3.5" aria-hidden />
//             </button>
//           )}
//         </div>
//       );
//     }

//     if (widget.type === 'readings_form') {
//       return (
//         <div className="mt-3 space-y-3">
//           <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
//             {READING_FIELDS.map((f) => (
//               <div key={f.key}>
//                 <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
//                   {f.label}{f.unit ? ` (${f.unit})` : ''}
//                 </label>
//                 <input
//                   type="number" step="any" disabled={!isActive || sending}
//                   placeholder={f.placeholder}
//                   value={context.readings[f.key] ?? ''}
//                   onChange={(e) => updateReading(f.key, e.target.value)}
//                   className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-600"
//                 />
//               </div>
//             ))}
//           </div>
//           {isActive && (
//             <div className="flex flex-wrap gap-2 pt-1">
//               <button
//                 type="button" disabled={sending}
//                 onClick={() => void sendMessage(
//                   language === 'hi' ? 'चयनित विकल्पों से जांच रिपोर्ट दिखाएं' : 'Run diagnosis with my selected options',
//                   { generateDiagnosis: true, predefinedFlow: true }
//                 )}
//                 className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
//               >
//                 <Sparkles className="size-4" aria-hidden />
//                 {language === 'hi' ? 'रिपोर्ट प्राप्त करें' : 'Get Diagnosis'}
//               </button>
//               <button
//                 type="button" disabled={sending}
//                 onClick={() => void sendMessage(
//                   language === 'hi' ? 'रीडिंग स्किप करके रिपोर्ट दिखाएं' : 'Skip readings and run diagnosis',
//                   { generateDiagnosis: true, predefinedFlow: true }
//                 )}
//                 className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//               >
//                 {language === 'hi' ? 'स्किप करें' : 'Skip & Diagnose'}
//               </button>
//             </div>
//           )}
//         </div>
//       );
//     }

//     return null;
//   }

//   /* ─────────── Main render ─────────── */

//   return (
//     <>
//       <style>{CHAT_STYLES}</style>

//       {!open && !embedded && (
//         <button
//           type="button" onClick={() => onOpenChange(true)}
//           aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट खोलें' : 'Open Ask JalGuru Chatbot'}
//           className="fixed right-4 bottom-4 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-white py-2 pr-4 pl-2 text-sm font-semibold text-slate-800 shadow-lg transition hover:border-slate-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:right-6 sm:bottom-6 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-slate-600"
//         >
//           <img src={jalguruAvatar} alt="" width={36} height={36} className="size-9 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />
//           <span className="flex items-center gap-1.5">
//             <MessageSquareText className="size-4 text-blue-600 dark:text-blue-400" aria-hidden />
//             <span>{language === 'hi' ? 'जलगुरुजी से पूछें' : 'Ask JalGuru'}</span>
//           </span>
//         </button>
//       )}

//       {(open || embedded) && (
//         <div
//           role={embedded ? undefined : 'dialog'} aria-modal={embedded ? undefined : true}
//           aria-label={language === 'hi' ? 'जलगुरुजी चैटबॉट' : 'Ask JalGuru Chatbot'}
//           className={embedded
//             ? 'flex h-screen w-full flex-col bg-slate-50 dark:bg-slate-950'
//             : 'jg-panel-enter fixed inset-0 z-50 flex items-end justify-end bg-slate-950/40 sm:p-4'}
//         >
//           <div
//             className={embedded
//               ? 'flex h-full w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950'
//               : 'flex h-full w-full flex-col overflow-hidden bg-slate-50 shadow-2xl sm:h-[min(90vh,780px)] sm:max-w-xl sm:rounded-2xl sm:border sm:border-slate-200 dark:bg-slate-950 dark:sm:border-slate-800'}
//           >
//             {/* ── HEADER ── */}
//             <header className="relative border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
//               <div className="h-0.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400" />

//               <div className="flex items-center justify-between gap-3 px-4 py-3">
//                 <div className="flex min-w-0 items-center gap-3">
//                   <img
//                     src={jalguruAvatar} alt="JalGuru" width={40} height={40}
//                     className="size-10 shrink-0 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800"
//                   />
//                   <div className="min-w-0">
//                     <div className="flex items-center gap-1.5">
//                       <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
//                         {language === 'hi' ? 'जलगुरुजी' : 'JalGuru'}
//                       </h2>
//                       <CheckCircle2 className="size-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden />
//                     </div>
//                     <p className="flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
//                       <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
//                       {language === 'hi' ? 'AI निदान सहायक' : 'AI Diagnostic Assistant'}
//                       <span className="text-slate-300 dark:text-slate-600">·</span>
//                       {language === 'hi' ? 'ऑनलाइन' : 'Online'}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex shrink-0 items-center gap-0.5">
//                   <select
//                     aria-label="Preferred response language"
//                     value={preferredLanguage}
//                     onChange={(e) => setPreferredLanguage(e.target.value)}
//                     className="max-w-[6rem] cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600"
//                   >
//                     {PREFERRED_LANGUAGES.map((l) => (
//                       <option key={l} value={l}>{l}</option>
//                     ))}
//                   </select>
//                   <button
//                     type="button" onClick={handleReset}
//                     title={language === 'hi' ? 'नई चैट' : 'New conversation'}
//                     className="cursor-pointer rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
//                   >
//                     <RotateCcw className="size-4" aria-hidden />
//                   </button>
//                   {!embedded && (
//                     <button
//                       type="button" onClick={() => onOpenChange(false)}
//                       aria-label={language === 'hi' ? 'चैट बंद करें' : 'Close chat'}
//                       className="cursor-pointer rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
//                     >
//                       <X className="size-5" aria-hidden />
//                     </button>
//                   )}
//                 </div>
//               </div>

//               {/* Segmented progress */}
//               <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-2 dark:border-slate-800">
//                 <div className="flex flex-1 items-center gap-1">
//                   {stepStates.map((s, i) => (
//                     <div
//                       key={s.label}
//                       className={`h-0.5 flex-1 rounded-full transition-colors ${
//                         i <= currentStepIndex && s.done
//                           ? 'bg-blue-600 dark:bg-blue-500'
//                           : i === currentStepIndex
//                             ? 'bg-blue-400 dark:bg-blue-600'
//                             : 'bg-slate-200 dark:bg-slate-700'
//                       }`}
//                     />
//                   ))}
//                 </div>
//                 <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
//                   {currentStepIndex + 1}/{stepStates.length} · {currentStepLabel}
//                 </span>
//               </div>
//             </header>

//             {/* ── MESSAGES ── */}
//             <div
//               aria-live="polite"
//               className="flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-4 dark:bg-slate-950"
//             >
//               {messages.map((msg, idx) => {
//                 const isUser = msg.role === 'user';
//                 const isLastAssistant = msg.role === 'assistant' && idx === messages.length - 1;
//                 return (
//                   <div key={msg.id} className={`jg-msg-enter flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
//                     {!isUser && (
//                       <img
//                         src={jalguruAvatar} alt="" width={28} height={28}
//                         className="mt-1 size-7 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800"
//                       />
//                     )}
//                     <div className={`flex min-w-0 flex-col ${isUser ? 'max-w-[85%] items-end' : 'max-w-[88%] items-start'}`}>
//                       <div
//                         className={
//                           isUser
//                             ? 'rounded-2xl rounded-tr-md bg-blue-600 px-3.5 py-2.5 text-sm text-white shadow-sm'
//                             : 'rounded-2xl rounded-tl-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
//                         }
//                       >
//                         {msg.photos && msg.photos.length > 0 && (
//                           <div className="mb-2 flex flex-wrap gap-1.5">
//                             {msg.photos.map((ph, pIdx) => (
//                               <div key={pIdx} className="relative">
//                                 <img src={ph.dataUrl} alt={ph.name} className="size-16 rounded-lg object-cover ring-1 ring-white/40" />
//                                 {ph.category && (
//                                   <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-950/75 px-1 text-[9px] text-white">{ph.category}</span>
//                                 )}
//                               </div>
//                             ))}
//                           </div>
//                         )}

//                         <div className="space-y-1">{renderFormattedText(msg.content)}</div>
//                         {msg.widget && renderInChatWidget(msg.widget, isLastAssistant)}

//                         {msg.safetyWarnings && msg.safetyWarnings.length > 0 && (
//                           <div className="mt-3 space-y-2">
//                             {msg.safetyWarnings.map((w) => (
//                               <div
//                                 key={w.code}
//                                 className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
//                                   w.severity === 'critical'
//                                     ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
//                                     : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200'
//                                 }`}
//                               >
//                                 <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
//                                 <div>
//                                   <p className="font-semibold">{w.title[language]}</p>
//                                   <p className="mt-0.5 opacity-90">{w.message[language]}</p>
//                                 </div>
//                               </div>
//                             ))}
//                           </div>
//                         )}

//                         {msg.fullReport && (
//                           <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/40">
//                             <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-700">
//                               <CheckCircle2 className="size-4 text-blue-600 dark:text-blue-400" aria-hidden />
//                               <span className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
//                                 {language === 'hi' ? 'निदान परिणाम' : 'Diagnosis Result'}
//                               </span>
//                             </div>
//                             <div className="space-y-2.5 p-3 text-xs">
//                               {msg.fullReport.likelyCauses.length > 0 && (
//                                 <div>
//                                   <p className="font-semibold text-slate-900 dark:text-white">
//                                     {language === 'hi' ? 'संभावित कारण:' : 'Likely Causes:'}
//                                   </p>
//                                   <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
//                                     {msg.fullReport.likelyCauses.slice(0, 3).map((c, i) => <li key={i}>{c}</li>)}
//                                   </ul>
//                                 </div>
//                               )}
//                               {msg.fullReport.checksToday.length > 0 && (
//                                 <div>
//                                   <p className="font-semibold text-slate-900 dark:text-white">
//                                     {language === 'hi' ? 'आज की जांच:' : 'Checks Today:'}
//                                   </p>
//                                   <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
//                                     {msg.fullReport.checksToday.slice(0, 4).map((c, i) => <li key={i}>{c}</li>)}
//                                   </ol>
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         )}

//                         {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
//                           <div className="mt-3 space-y-2">
//                             {msg.recommendedProducts.map((prod) => {
//                               const waUrl = `https://wa.me/919818588486?text=${encodeURIComponent(
//                                 `Namaste Superweld Team, I need quote & dosing confirmation for ${prod.productName} (${prod.calculatedDoseRange}).`
//                               )}`;
//                               return (
//                                 <div key={prod.productId} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
//                                   <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
//                                     <div className="min-w-0">
//                                       <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{prod.productName}</p>
//                                       <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{prod.category}</p>
//                                     </div>
//                                     <span className="shrink-0 rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
//                                       P{prod.priority}
//                                     </span>
//                                   </div>
//                                   <div className="space-y-2 p-3 text-xs">
//                                     <div className="flex items-baseline justify-between gap-2">
//                                       <span className="text-slate-500 dark:text-slate-400">
//                                         {language === 'hi' ? 'अनुशंसित डोज़' : 'Recommended dose'}
//                                       </span>
//                                       <span className="font-semibold text-slate-900 dark:text-white">{prod.calculatedDoseRange}</span>
//                                     </div>
//                                     <p className="text-slate-600 dark:text-slate-300">{prod.dosingSchedule}</p>
//                                     {prod.precautions && (
//                                       <div className="flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
//                                         <AlertTriangle className="mt-0.5 size-3 shrink-0" aria-hidden />
//                                         <span><strong>{language === 'hi' ? 'सावधानी:' : 'Precaution:'}</strong> {prod.precautions}</span>
//                                       </div>
//                                     )}
//                                     <div className="flex flex-wrap gap-1.5 pt-0.5">
//                                       <a href={waUrl} target="_blank" rel="noopener noreferrer"
//                                         className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700">
//                                         <PhoneCall className="size-3" aria-hidden />
//                                         {language === 'hi' ? 'कोटेशन' : 'Get quote'}
//                                       </a>
//                                       {prod.datasheetUrl && (
//                                         <a href={prod.datasheetUrl} target="_blank" rel="noopener noreferrer"
//                                           className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
//                                           <ExternalLink className="size-3" aria-hidden />
//                                           Datasheet
//                                         </a>
//                                       )}
//                                     </div>
//                                   </div>
//                                 </div>
//                               );
//                             })}
//                           </div>
//                         )}

//                         {msg.role === 'assistant' && msg.id !== 'welcome' && !msg.widget && (
//                           <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5 text-[11px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
//                             <span className="truncate">
//                               {msg.routingMode === 'ai' ? 'AI' : language === 'hi' ? 'ज्ञान आधार' : 'Knowledge Base'}
//                             </span>
//                             <div className="flex shrink-0 items-center gap-0.5">
//                               <button type="button" onClick={() => void handleCopySummary(msg)}
//                                 title={language === 'hi' ? 'कॉपी करें' : 'Copy summary'}
//                                 className="cursor-pointer rounded p-1 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300">
//                                 {copiedMsgId === msg.id ? <Check className="size-3.5 text-blue-600" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
//                               </button>
//                               <button type="button" onClick={() => void handleFeedback(msg.id, 'up')} aria-label="Helpful"
//                                 className={`cursor-pointer rounded p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${feedbackMap[msg.id] === 'up' ? 'text-blue-600' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}>
//                                 <ThumbsUp className="size-3.5" aria-hidden />
//                               </button>
//                               <button type="button" onClick={() => void handleFeedback(msg.id, 'down')} aria-label="Not helpful"
//                                 className={`cursor-pointer rounded p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${feedbackMap[msg.id] === 'down' ? 'text-rose-600' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}>
//                                 <ThumbsDown className="size-3.5" aria-hidden />
//                               </button>
//                               <button type="button" onClick={() => playTts(msg)}
//                                 className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300">
//                                 <Volume2 className="size-3.5" aria-hidden />
//                                 <span>{playingMsgId === msg.id ? 'Stop' : language === 'hi' ? 'सुनें' : 'Listen'}</span>
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                       </div>

//                       {isLastAssistant && msg.quickReplies && msg.quickReplies.length > 0 && (
//                         <div className="mt-2 flex flex-wrap gap-1.5">
//                           {msg.quickReplies.map((qr) => (
//                             <button key={qr.label} type="button" disabled={sending}
//                               onClick={() => {
//                                 if (qr.value === '__OPEN_READINGS__') handleContinueFromSymptoms();
//                                 else void sendMessage(qr.value);
//                               }}
//                               className="group inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-600 dark:hover:bg-blue-950/30 dark:hover:text-blue-300">
//                               {qr.label}
//                               <ChevronRight className="size-3 opacity-0 transition group-hover:opacity-100" aria-hidden />
//                             </button>
//                           ))}
//                         </div>
//                       )}

//                       {isLastAssistant && (msg.shouldEscalateToTeam || msg.fullReport) && (
//                         <div className="mt-2 flex flex-wrap items-center gap-2">
//                           <button type="button" onClick={() => setShowLeadForm((v) => !v)}
//                             className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700">
//                             {showLeadForm
//                               ? (language === 'hi' ? 'फ़ॉर्म छुपाएं' : 'Hide form')
//                               : (language === 'hi' ? 'टीम से कॉलबैक' : 'Request callback')}
//                           </button>
//                           <button type="button" onClick={() => { onOpenChange(false); onOpenFullDoctor(); }}
//                             className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
//                             {language === 'hi' ? 'फुल पेज' : 'Open full page'}
//                           </button>
//                           <a href={latestReport
//                             ? buildWhatsAppUrl({ plantType: context.plantType || 'commercial_stp', tankVolumeKL: context.tankVolumeKL || 50, report: latestReport, lead: leadForm })
//                             : `https://wa.me/919818588486?text=${encodeURIComponent(`Namaste Superweld Team, please review my ${context.plantType || 'STP/ETP'} (${context.tankVolumeKL || 50} KL).`)}`}
//                             target="_blank" rel="noopener noreferrer"
//                             className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700">
//                             <PhoneCall className="size-3" aria-hidden />
//                             WhatsApp
//                           </a>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}

//               {showLeadForm && !leadSubmittedId && (
//                 <form onSubmit={handleLeadSubmit}
//                   className="jg-msg-enter space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
//                   <div className="flex items-center gap-2">
//                     <div className="flex size-7 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/50">
//                       <PhoneCall className="size-3.5 text-blue-600 dark:text-blue-400" aria-hidden />
//                     </div>
//                     <div>
//                       <p className="text-sm font-semibold text-slate-900 dark:text-white">
//                         {language === 'hi' ? 'सुपरवेल्ड तकनीकी टीम से जुड़ें' : 'Connect with Technical Team'}
//                       </p>
//                       <p className="text-xs text-slate-500 dark:text-slate-400">
//                         {language === 'hi' ? 'हम 24 घंटे में संपर्क करेंगे' : 'We\u2019ll reach out within 24 hours'}
//                       </p>
//                     </div>
//                   </div>
//                   <div className="grid gap-2 sm:grid-cols-2">
//                     <input type="text" placeholder={language === 'hi' ? 'मोबाइल / WhatsApp *' : 'Phone / WhatsApp *'}
//                       value={leadForm.phone} onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
//                       className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
//                     <input type="email" placeholder={language === 'hi' ? 'ईमेल' : 'Email'}
//                       value={leadForm.email} onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
//                       className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
//                     <input type="text" placeholder={language === 'hi' ? 'नाम' : 'Full Name'}
//                       value={leadForm.name} onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
//                       className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
//                     <input type="text" placeholder={language === 'hi' ? 'कंपनी / शहर' : 'Company / City'}
//                       value={leadForm.company} onChange={(e) => setLeadForm((p) => ({ ...p, company: e.target.value }))}
//                       className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
//                   </div>
//                   <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
//                     <input type="checkbox" checked={leadForm.consentGiven}
//                       onChange={(e) => setLeadForm((p) => ({ ...p, consentGiven: e.target.checked }))}
//                       className="mt-0.5 accent-blue-600" />
//                     <span>
//                       {language === 'hi'
//                         ? 'मैं सुपरवेल्ड तकनीकी टीम से संपर्क करने की सहमति देता हूँ (DPDP).'
//                         : 'I consent to Superweld contacting me regarding this plant report (DPDP).'}
//                     </span>
//                   </label>
//                   {leadError && <p className="text-rose-600 dark:text-rose-300">{leadError}</p>}
//                   <button type="submit" disabled={leadSubmitting}
//                     className="w-full cursor-pointer rounded-lg bg-blue-600 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50">
//                     {leadSubmitting
//                       ? (language === 'hi' ? 'भेजा जा रहा है...' : 'Submitting...')
//                       : (language === 'hi' ? 'सहायता अनुरोध भेजें' : 'Submit request')}
//                   </button>
//                 </form>
//               )}

//               {leadSubmittedId && (
//                 <div className="jg-msg-enter flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
//                   <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
//                   <span>
//                     {language === 'hi'
//                       ? 'आपका अनुरोध सुपरवेल्ड तकनीकी टीम को भेज दिया गया है!'
//                       : 'Your plant report & callback request have been sent to the technical team!'}
//                   </span>
//                 </div>
//               )}

//               {sending && (
//                 <div className="flex gap-2.5">
//                   <img src={jalguruAvatar} alt="" width={28} height={28}
//                     className="mt-1 size-7 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800" />
//                   <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
//                     <div className="flex items-center gap-1">
//                       <span className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
//                       <span className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
//                       <span className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
//                     </div>
//                   </div>
//                 </div>
//               )}

//               {errorMsg && (
//                 <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
//                   <span>{errorMsg}</span>
//                   {lastRetryArgs && (
//                     <button type="button" onClick={() => void sendMessage(lastRetryArgs.text, lastRetryArgs.options)}
//                       className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-rose-600 px-2 py-1 font-medium text-white transition hover:bg-rose-700">
//                       <RefreshCw className="size-3" aria-hidden />
//                       {language === 'hi' ? 'पुनः प्रयास' : 'Retry'}
//                     </button>
//                   )}
//                 </div>
//               )}
//               <div ref={listEndRef} />
//             </div>

//             {photos.length > 0 && (
//               <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
//                 {photos.map((p, idx) => (
//                   <div key={idx} className="relative flex flex-col items-center gap-1">
//                     <img src={p.dataUrl} alt={p.name} className="size-12 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700" />
//                     <select aria-label="Photo category" value={p.category || 'site'}
//                       onChange={(e) => setPhotos((prev) => prev.map((item, i) => i === idx ? { ...item, category: e.target.value as PhotoCategory } : item))}
//                       className="rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
//                       {PHOTO_CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat[language]}</option>)}
//                     </select>
//                     <button type="button" onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
//                       className="absolute -top-1.5 -right-1.5 cursor-pointer rounded-full bg-slate-900 p-0.5 text-white shadow-sm transition hover:bg-slate-700"
//                       aria-label="Remove photo">
//                       <X className="size-3" aria-hidden />
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* ── COMPOSER ── */}
//             <form
//               onSubmit={(e) => { e.preventDefault(); void sendMessage(); }}
//               className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
//             >
//               <div className="flex items-end gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-800">
//                 <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
//                   onChange={(e) => { void handlePhotoFiles(e.target.files); e.target.value = ''; }} />
//                 <button type="button" onClick={() => fileInputRef.current?.click()}
//                   disabled={photos.length >= 5 || sending}
//                   title={language === 'hi' ? 'फोटो जोड़ें' : 'Attach photos'}
//                   className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-blue-600 hover:shadow-sm disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-blue-400">
//                   <ImagePlus className="size-4.5" aria-hidden />
//                 </button>

//                 <button type="button" onClick={toggleRecording}
//                   disabled={transcribing || sending}
//                   title={recording ? `Stop (${recordingSeconds}s)` : language === 'hi' ? 'बोलकर लिखें' : 'Voice input'}
//                   className={`inline-flex cursor-pointer items-center gap-1 rounded-lg p-2 text-xs font-medium transition ${
//                     recording
//                       ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
//                       : 'text-slate-500 hover:bg-white hover:text-blue-600 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-blue-400'
//                   }`}>
//                   {transcribing ? <Loader2 className="size-4.5 animate-spin" aria-hidden />
//                     : recording ? (<><Square className="size-3.5" aria-hidden /><span>{recordingSeconds}s</span></>)
//                     : <Mic className="size-4.5" aria-hidden />}
//                 </button>

//                 {input.trim() && preferredLanguage !== 'English' && (
//                   <button type="button" onClick={handleTranslateInput} disabled={translating}
//                     title={`Translate to ${preferredLanguage}`}
//                     className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-blue-600 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-blue-400">
//                     {translating ? <Loader2 className="size-4 animate-spin" /> : <Languages className="size-4.5" />}
//                   </button>
//                 )}

//                 <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)}
//                   onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}
//                   placeholder={language === 'hi' ? 'अपना सवाल लिखें...' : 'Type your question...'}
//                   className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500" />

//                 <button type="submit" disabled={sending || (!input.trim() && photos.length === 0)}
//                   aria-label={language === 'hi' ? 'भेजें' : 'Send message'}
//                   className="cursor-pointer rounded-lg bg-blue-600 p-2.5 text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40">
//                   <Send className="size-4" aria-hidden />
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }