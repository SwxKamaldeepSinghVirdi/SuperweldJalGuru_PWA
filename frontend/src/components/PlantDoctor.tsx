import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardList,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Droplets,
  ExternalLink,
  Factory,
  FlaskConical,
  Home,
  Languages,
  Loader2,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Target,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  evaluateSafetyWarnings,
  validateLeadForm
} from '../lib/diagnostics';
import { INTAKE_OPTIONS, type IntakeMode } from './AskJalGuruSection';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import demoClarifierImg from '../assets/images/sludge_clarifier_reference_1795850514868.jpg';
import demoAerationImg from '../assets/images/healthy_aeration_tank_1795850513323.jpg';
import {
  formatGuidedAnswersForDiagnosis,
  getVisibleGuidedQuestions,
  resolveGuidedSectorLabel
} from '../lib/guidedQuestions';
import type {
  DiagnosisReport,
  GuidedAnswerValue,
  Language,
  LeadFormInput,
  OperatorUser,
  PhotoCategory,
  PlantReadings,
  PlantType,
  ProblemItem
} from '../types/jalguru';

const PHOTO_CATEGORIES: Array<{ id: PhotoCategory; en: string; hi: string }> = [
  { id: 'effluent', en: 'Effluent Quality', hi: 'आउटलेट पानी' },
  { id: 'aeration', en: 'Aeration Tank', hi: 'एरेशन टैंक' },
  { id: 'foam', en: 'Foam Formation', hi: 'झाग की समस्या' },
  { id: 'site', en: 'Site Conditions', hi: 'साइट स्थिति' }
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

interface PlantDoctorProps {
  problems: ProblemItem[];
  language: Language;
  intakeMode?: IntakeMode;
  preselectedProblemId?: string | null;
  preselectedPlantType?: PlantType | null;
  userToken: string | null;
  currentUser: OperatorUser | null;
  authError?: string | null;
  onAuthSuccess: (token: string, user: OperatorUser) => void;
  onLogout: (expiredMessage?: string) => void;
  onClearAuthError?: () => void;
  onLeadSubmitted?: () => void;
}

const INTAKE_TARGETS: Record<IntakeMode, string> = {
  voice: 'plant-voice-button',
  text: 'problem-description',
  photos: 'plant-photo-upload',
  plant: 'tank-volume-input'
};

const PLANT_TYPES: Array<{
  id: PlantType;
  label: { en: string; hi: string };
  short: { en: string; hi: string };
  sub: { en: string; hi: string };
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'domestic_stp',
    label: { en: 'Domestic STP (Residential / Society)', hi: 'घरेलू STP (सोसायटी / अपार्टमेंट)' },
    short: { en: 'Domestic STP', hi: 'घरेलू STP' },
    sub: { en: 'Residential / Society', hi: 'सोसायटी / अपार्टमेंट' },
    Icon: Home
  },
  {
    id: 'commercial_stp',
    label: { en: 'Commercial STP (Hotel / Hospital / Mall)', hi: 'कमर्शियल STP (होटल / अस्पताल)' },
    short: { en: 'Commercial STP', hi: 'कमर्शियल STP' },
    sub: { en: 'Hotel / Hospital / Mall', hi: 'होटल / अस्पताल' },
    Icon: Building2
  },
  {
    id: 'industrial_etp',
    label: { en: 'Industrial ETP (Factory / Process)', hi: 'इंडस्ट्रियल ETP (फैक्ट्री)' },
    short: { en: 'Industrial ETP', hi: 'इंडस्ट्रियल ETP' },
    sub: { en: 'Factory / Process', hi: 'फैक्ट्री / प्रोसेस' },
    Icon: Factory
  },
  {
    id: 'grey_water',
    label: { en: 'Grey Water Recycling', hi: 'ग्रे वाटर रीसाइक्लिंग' },
    short: { en: 'Grey Water', hi: 'ग्रे वाटर' },
    sub: { en: 'Recycling & Reuse', hi: 'रीसाइक्लिंग प्लांट' },
    Icon: Droplets
  }
];

type ReadingStatus = 'neutral' | 'ok' | 'warn' | 'critical';

function getReadingStatus(key: keyof PlantReadings, value: number | null | undefined): ReadingStatus {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'neutral';
  switch (key) {
    case 'doMgL':
      if (value < 1.5) return 'critical';
      if (value > 6.5) return 'warn';
      return 'ok';
    case 'ph':
      if (value < 6.5 || value > 8.5) return 'critical';
      return 'ok';
    case 'ammoniaMgL':
      return value > 5 ? 'warn' : 'ok';
    case 'mlssMgL':
      return value < 1200 || value > 5500 ? 'warn' : 'ok';
    case 'sv30MlL':
      return value > 450 ? 'warn' : 'ok';
    default:
      return 'neutral';
  }
}

const READING_STATUS_CLASSES: Record<ReadingStatus, string> = {
  neutral: 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60',
  ok: 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20',
  warn: 'border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/25',
  critical: 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30'
};

const READING_DOT_CLASSES: Record<ReadingStatus, string> = {
  neutral: 'bg-slate-300 dark:bg-slate-600',
  ok: 'bg-emerald-500',
  warn: 'bg-amber-500',
  critical: 'bg-rose-500 animate-pulse'
};

export const PlantDoctor: React.FC<PlantDoctorProps> = ({
  problems,
  language,
  intakeMode,
  preselectedProblemId,
  preselectedPlantType,
  userToken,
  currentUser,
  authError,
  onAuthSuccess,
  onLogout,
  onClearAuthError,
  onLeadSubmitted
}) => {
  const [voiceOption, textOption, photoOption, plantOption] = INTAKE_OPTIONS;
  const selectedIntake = INTAKE_OPTIONS.find((option) => option.mode === intakeMode);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    if (!reportModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReportModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reportModalOpen]);

  useEffect(() => {
    if (!intakeMode) return;
    setActiveStep(intakeMode === 'plant' ? 1 : 2);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(INTAKE_TARGETS[intakeMode]);
      target?.focus({ preventScroll: true });
      (intakeMode === 'photos' ? target?.closest('label') : target)?.scrollIntoView({ block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [intakeMode]);

  const [plantType, setPlantType] = useState<PlantType>('commercial_stp');
  const [tankVolumeKL, setTankVolumeKL] = useState<number>(100);
  const [flowKLD, setFlowKLD] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState<string>('');
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [selectedSymptomIds, setSelectedSymptomIds] = useState<string[]>([]);
  const [guidedAnswers, setGuidedAnswers] = useState<Record<string, GuidedAnswerValue>>({});
  const [readings, setReadings] = useState<PlantReadings>({});
  const [photos, setPhotos] = useState<Array<{ name: string; mimeType: string; dataUrl: string; category: PhotoCategory }>>([]);
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false);

  // Voice recording & translation state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [preferredLanguage, setPreferredLanguage] = useState<string>(language === 'hi' ? 'Hindi' : 'English');
  const [isTranslatingInput, setIsTranslatingInput] = useState(false);
  const [isTranslatingReport, setIsTranslatingReport] = useState(false);
  const [translatedReportSummary, setTranslatedReportSummary] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setPreferredLanguage((prev) =>
      prev === 'English' || prev === 'Hindi' ? (language === 'hi' ? 'Hindi' : 'English') : prev
    );
  }, [language]);

  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return;
    }
    const timer = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  // Diagnosis state
  const [diagnosingMode, setDiagnosingMode] = useState<'ai' | 'rules' | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);
  const [report, setReport] = useState<DiagnosisReport | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  // TTS state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Follow-up chat state
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Lead form state (hidden until user explicitly requests technical team assistance)
  const [showTechAssistForm, setShowTechAssistForm] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadFormInput>({
    name: '',
    company: '',
    phone: '',
    email: '',
    city: '',
    consentGiven: false
  });
  const [leadErrors, setLeadErrors] = useState<Partial<Record<keyof LeadFormInput, string>>>({});
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadServerError, setLeadServerError] = useState<string | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [submittedPdfUrl, setSubmittedPdfUrl] = useState<string | null>(null);
  const [submittedUserNotification, setSubmittedUserNotification] = useState<{
    toEmail?: string;
    emailDispatched?: boolean;
    message?: string;
  } | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [diagCaptchaToken, setDiagCaptchaToken] = useState<string>('');
  const [diagCaptchaResetKey, setDiagCaptchaResetKey] = useState(0);
  const [leadCaptchaToken, setLeadCaptchaToken] = useState<string>('');
  const [leadCaptchaResetKey, setLeadCaptchaResetKey] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    setLeadForm((prev) => ({
      ...prev,
      name: currentUser.name || prev.name,
      company: currentUser.company || prev.company,
      phone: currentUser.phone || prev.phone,
      city: currentUser.city || prev.city,
      email: currentUser.email || prev.email,
      consentGiven: Boolean(currentUser.consentGiven ?? prev.consentGiven)
    }));
  }, [currentUser]);

  function handleUserLogout(expiredMessage?: string) {
    setReport(null);
    setChatHistory([]);
    setSubmittedLeadId(null);
    setDiagError(null);
    onLogout(expiredMessage);
  }

  useEffect(() => {
    if (preselectedProblemId && !selectedSymptomIds.includes(preselectedProblemId)) {
      setSelectedSymptomIds((prev) => [...prev, preselectedProblemId]);
    }
  }, [preselectedProblemId]);

  useEffect(() => {
    if (preselectedPlantType) {
      setPlantType(preselectedPlantType);
    }
  }, [preselectedPlantType]);

  const liveWarnings = evaluateSafetyWarnings(readings);

  function toggleSymptom(id: string) {
    setSelectedSymptomIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSelectGuidedOption(questionId: string, optionId: string, mapsToSymptomId?: string) {
    setGuidedAnswers((prev) => {
      const existing = prev[questionId];
      if (existing?.optionId === optionId) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return {
        ...prev,
        [questionId]: {
          optionId,
          customText: optionId === 'custom' ? existing?.customText || '' : undefined
        }
      };
    });
    if (mapsToSymptomId) {
      setSelectedSymptomIds((prev) => (prev.includes(mapsToSymptomId) ? prev : [...prev, mapsToSymptomId]));
    }
  }

  function handleGuidedCustomText(questionId: string, text: string) {
    setGuidedAnswers((prev) => ({
      ...prev,
      [questionId]: { optionId: 'custom', customText: text }
    }));
  }

  const visibleGuidedQuestions = getVisibleGuidedQuestions({
    plantType,
    selectedSymptomIds,
    guidedAnswers
  });

  async function urlToDataUrl(url: string): Promise<string> {
    const res = await fetch(url);
    const blob = await res.blob();
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
    });
  }

  async function handleFillDemo() {
    setDemoLoading(true);
    setDiagError(null);
    setReport(null);
    setSubmittedLeadId(null);
    setChatHistory([]);
    setPlantType('commercial_stp');
    setTankVolumeKL(250);
    setFlowKLD('220');
    setDescriptionText(
      language === 'hi'
        ? 'एरेशन टैंक से सड़े अंडे जैसी बदबू आ रही है, ऊपर गाढ़ा भूरा झाग जमा होकर क्लेरिफायर में जा रहा है और स्लज ऊपर तैर रहा है।'
        : 'Strong rotten-egg H2S smell near aeration tank, thick brown greasy foam overflowing into the clarifier, and sludge rising in the settling zone.'
    );
    setVoiceTranscript('');
    setSelectedSymptomIds(
      [problems[0]?.id, problems[2]?.id, problems[3]?.id].filter((id): id is string => Boolean(id))
    );
    setReadings({
      doMgL: 0.9,
      ph: 6.8,
      ammoniaMgL: 8.5,
      mlssMgL: 2400,
      sv30MlL: 520
    });

    try {
      const [clarifierUrl, aerationUrl] = await Promise.all([
        urlToDataUrl(demoClarifierImg),
        urlToDataUrl(demoAerationImg)
      ]);
      const demoPhotos: Array<{ name: string; mimeType: string; dataUrl: string; category: PhotoCategory }> = [];
      if (clarifierUrl) {
        demoPhotos.push({ name: 'demo-clarifier-sludge.jpg', mimeType: 'image/jpeg', dataUrl: clarifierUrl, category: 'effluent' });
      }
      if (aerationUrl) {
        demoPhotos.push({ name: 'demo-aeration-tank.jpg', mimeType: 'image/jpeg', dataUrl: aerationUrl, category: 'aeration' });
      }
      setPhotos(demoPhotos);
    } catch {
      // If image fetch fails, keep text, symptoms, and readings populated
    } finally {
      setDemoLoading(false);
    }
  }

  function updateReading(key: keyof PlantReadings, raw: string) {
    if (raw.trim() === '') {
      setReadings((prev) => ({ ...prev, [key]: null }));
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setReadings((prev) => ({ ...prev, [key]: parsed }));
    }
  }

  async function compressImageIfNeeded(file: File): Promise<{ mimeType: string; dataUrl: string }> {
    const rawDataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    if (!rawDataUrl || file.size <= 3.5 * 1024 * 1024) {
      return { mimeType: file.type, dataUrl: rawDataUrl };
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ mimeType: file.type, dataUrl: rawDataUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ mimeType: 'image/jpeg', dataUrl: canvas.toDataURL('image/jpeg', 0.82) });
      };
      img.onerror = () => resolve({ mimeType: file.type, dataUrl: rawDataUrl });
      img.src = rawDataUrl;
    });
  }

  async function processPhotoFiles(files: File[]) {
    if (files.length === 0) return;

    const remainingSlots = 5 - photos.length;
    const toProcess = files.slice(0, remainingSlots);
    const loaded: Array<{ name: string; mimeType: string; dataUrl: string; category: PhotoCategory }> = [];

    for (const file of toProcess) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setDiagError('Only JPEG, PNG, or WebP images are allowed.');
        continue;
      }
      const compressed = await compressImageIfNeeded(file);
      if (compressed.dataUrl) {
        loaded.push({
          name: file.name,
          mimeType: compressed.mimeType,
          dataUrl: compressed.dataUrl,
          category: 'effluent'
        });
      }
    }

    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, 5));
      setDiagError(null);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    await processPhotoFiles(Array.from(e.target.files || []));
    e.target.value = '';
  }

  function startBrowserSpeechFallback() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return false;
    try {
      const rec = new SpeechRec();
      rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.onresult = (event) => {
        const text = event.results?.[0]?.[0]?.transcript?.trim();
        if (text) {
          setVoiceTranscript(text);
          setDescriptionText((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
          setVoiceNotice(null);
        }
      };
      rec.onerror = () => {
        setVoiceNotice(
          language === 'hi'
            ? 'वॉइस पहचान उपलब्ध नहीं है। कृपया समस्या टाइप करें।'
            : 'Browser voice recognition could not capture audio. Please type your description.'
        );
      };
      rec.start();
      setVoiceNotice(
        language === 'hi'
          ? 'ब्राउज़र वॉइस इनपुट सुन रहा है — अभी बोलें...'
          : 'Listening via browser speech recognition — speak now...'
      );
      return true;
    } catch {
      return false;
    }
  }

  async function startVoiceRecording() {
    setVoiceNotice(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      if (!startBrowserSpeechFallback()) {
        setVoiceNotice(
          language === 'hi'
            ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। कृपया समस्या टाइप करें।'
            : 'Microphone capture is unavailable in this browser. Please type your description.'
        );
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;

        setIsTranscribing(true);
        try {
          const dataUrl = await new Promise<string>((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || ''));
            r.readAsDataURL(blob);
          });
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
            },
            body: JSON.stringify({ audioDataUrl: dataUrl, language, preferredLanguage })
          });
          const data = await res.json();
          if (res.status === 401) {
            handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
            return;
          }
          if (!res.ok) {
            if (!startBrowserSpeechFallback()) {
              setVoiceNotice(data.error || 'Voice transcription failed.');
            }
          } else if (data.transcript) {
            setVoiceTranscript(data.transcript);
            setDescriptionText((prev) =>
              prev.trim() ? `${prev.trim()} ${data.transcript}` : data.transcript
            );
          }
        } catch {
          if (!startBrowserSpeechFallback()) {
            setVoiceNotice('Could not reach voice transcription service.');
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setVoiceNotice(
        language === 'hi'
          ? 'माइक्रोफ़ोन की अनुमति नहीं मिली।'
          : 'Microphone permission was denied or unavailable.'
      );
    }
  }

  async function handleTranslateDescription() {
    if (!descriptionText.trim()) return;
    setIsTranslatingInput(true);
    setVoiceNotice(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: descriptionText, targetLanguage: preferredLanguage })
      });
      const data = await res.json();
      if (!res.ok) {
        setVoiceNotice(data.error || 'Translation failed.');
      } else if (data.translatedText) {
        setDescriptionText(data.translatedText);
      }
    } catch {
      setVoiceNotice('Could not reach translation service.');
    } finally {
      setIsTranslatingInput(false);
    }
  }

  async function handleTranslateReport() {
    if (!report) return;
    setIsTranslatingReport(true);
    try {
      const summaryBlock = [
        report.primaryDiagnosis,
        report.whyItHappens,
        ...report.likelyCauses,
        ...report.checksToday
      ]
        .filter(Boolean)
        .join('\n• ');
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: summaryBlock, targetLanguage: preferredLanguage })
      });
      const data = await res.json();
      if (res.ok && data.translatedText) {
        setTranslatedReportSummary(data.translatedText);
      }
    } catch {
      // Keep existing report visible
    } finally {
      setIsTranslatingReport(false);
    }
  }

  async function runDiagnosis(mode: 'ai' | 'rules') {
    setDiagError(null);
    if (mode === 'ai' && isCaptchaEnabled && !diagCaptchaToken) {
      setDiagError(
        language === 'hi'
          ? 'कृपया AI जांच चलाने से पहले CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA verification before running AI diagnosis.'
      );
      return;
    }
    setDiagnosingMode(mode);
    setSubmittedLeadId(null);
    setSubmittedPdfUrl(null);
    setSubmittedUserNotification(null);
    setShowTechAssistForm(false);
    setChatHistory([]);
    setTtsNotice(null);
    setTranslatedReportSummary(null);

    const guidedContextLines = formatGuidedAnswersForDiagnosis(
      guidedAnswers,
      { plantType, selectedSymptomIds, guidedAnswers },
      language
    );
    const industrySector = resolveGuidedSectorLabel(guidedAnswers, language);

    const payload = {
      language,
      preferredLanguage,
      plantType,
      industrySector: industrySector || undefined,
      guidedAnswers,
      tankVolumeKL: Number(tankVolumeKL) > 0 ? Number(tankVolumeKL) : 50,
      descriptionText: [descriptionText, ...guidedContextLines].filter(Boolean).join('\n'),
      voiceTranscript,
      selectedSymptomIds,
      readings: {
        ...readings,
        flowKLD: flowKLD ? Number(flowKLD) : null
      },
      photos: mode === 'ai' ? photos : [],
      ...(mode === 'ai' && diagCaptchaToken ? { captchaToken: diagCaptchaToken } : {})
    };

    try {
      const endpoint = mode === 'ai' ? '/api/diagnose' : '/api/diagnose/rules';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.status === 401) {
        handleUserLogout(data.detail || data.error || 'Session expired. Please verify your mobile number again.');
      } else if (!res.ok) {
        setDiagError(data.detail || data.error || 'Diagnosis failed.');
        if (mode === 'ai') {
          setDiagCaptchaToken('');
          setDiagCaptchaResetKey((k) => k + 1);
        }
      } else {
        setReport(data.report);
        setSessionId(data.sessionId || null);
        setReportModalOpen(true);
        if (mode === 'ai') {
          setDiagCaptchaToken('');
          setDiagCaptchaResetKey((k) => k + 1);
        }
      }
    } catch {
      setDiagError('Network error while running diagnosis.');
    } finally {
      setDiagnosingMode(null);
    }
  }

  function stopSpeaking() {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  async function handleReadAloud() {
    if (!report) return;
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    setTtsNotice(null);
    setTtsLoading(true);

    const spokenText = [
      report.primaryDiagnosis,
      report.safetyWarnings.map((w) => w.title[language]).join('. '),
      report.whyItHappens,
      report.recommendedProducts.length > 0
        ? `${language === 'hi' ? 'सुझाए गए उत्पाद:' : 'Recommended products:'} ${report.recommendedProducts
            .map((p) => `${p.productName}, ${p.calculatedDoseRange}`)
            .join('. ')}`
        : '',
      report.disclaimer
    ]
      .filter(Boolean)
      .join('. ');

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify({ text: spokenText, language })
      });
      const data = await res.json();
      if (res.status === 401) {
        handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
        return;
      }
      if (res.ok && data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        audioElRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        await audio.play();
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
        utter.onend = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utter);
        setTtsNotice(
          language === 'hi'
            ? 'ब्राउज़र वॉइस रीडर का उपयोग किया जा रहा है।'
            : 'Using device browser speech reader.'
        );
      } else {
        setTtsNotice(data.error || 'Audio playback unavailable.');
      }
    } catch {
      setTtsNotice('Could not play report audio.');
    } finally {
      setTtsLoading(false);
    }
  }

  async function sendFollowUp(questionText: string) {
    if (!report || !questionText.trim()) return;
    const trimmed = questionText.trim();
    setChatError(null);
    setChatInput('');
    const nextHistory = [...chatHistory, { role: 'user' as const, text: trimmed }];
    setChatHistory(nextHistory);
    setChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify({
          message: trimmed,
          report,
          language,
          history: nextHistory
        })
      });
      const data = await res.json();
      if (res.status === 401) {
        handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
      } else if (!res.ok) {
        setChatError(data.error || 'Could not get AI follow-up reply.');
      } else {
        setChatHistory((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      }
    } catch {
      setChatError('Network error during follow-up.');
    } finally {
      setChatLoading(false);
    }
  }

  async function handleDownloadPdf() {
    if (!report) return;
    const includeContact = Boolean(submittedLeadId || showTechAssistForm);
    try {
      const res = await fetch('/api/reports/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: submittedLeadId || undefined,
          ...(includeContact
            ? {
                name: leadForm.name,
                company: leadForm.company,
                phone: leadForm.phone,
                email: leadForm.email,
                city: leadForm.city
              }
            : {}),
          plantType,
          tankVolumeKL,
          descriptionText,
          voiceTranscript,
          readings,
          report
        })
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'JAL-GURU-Diagnosis-Report.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore transient download failure
    }
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!report) return;

    const validation = validateLeadForm(leadForm);
    setLeadErrors(validation.errors);
    if (!validation.valid) return;

    if (isCaptchaEnabled && !leadCaptchaToken) {
      setLeadServerError(
        language === 'hi'
          ? 'कृपया अनुरोध सबमिट करने से पहले CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA verification before submitting.'
      );
      return;
    }

    setLeadSubmitting(true);
    setLeadServerError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify({
          ...leadForm,
          plantType,
          tankVolumeKL,
          descriptionText,
          voiceTranscript,
          selectedSymptomIds,
          readings,
          photos,
          report,
          sessionId,
          captchaToken: leadCaptchaToken || undefined
        })
      });
      const data = await res.json();
      if (res.status === 401) {
        handleUserLogout(data.detail || data.error || 'Session expired. Please verify your mobile number again.');
      } else if (!res.ok) {
        setLeadServerError(data.detail || data.error || 'Failed to save lead record.');
        setLeadCaptchaToken('');
        setLeadCaptchaResetKey((k) => k + 1);
      } else {
        setSubmittedLeadId(data.lead?.id || 'saved');
        setSubmittedPdfUrl(data.pdfDownloadUrl || null);
        setSubmittedUserNotification(data.userNotification || null);
        setLeadCaptchaToken('');
        setLeadCaptchaResetKey((k) => k + 1);
        onLeadSubmitted?.();
      }
    } catch {
      setLeadServerError('Network error while submitting lead.');
    } finally {
      setLeadSubmitting(false);
    }
  }

  const whatsappHref = report
    ? buildWhatsAppUrl({
        plantType,
        tankVolumeKL,
        report,
        lead: leadForm.name ? leadForm : undefined
      })
    : '#';

  const activePlantLabel =
    PLANT_TYPES.find((p) => p.id === plantType)?.label[language] || PLANT_TYPES[1].label[language];
  const volumePresets = [50, 100, 250, 500];
  const hasDescriptionOrVoice = descriptionText.trim().length > 0 || voiceTranscript.trim().length > 0;
  const hasAnyReadings = [
    readings.doMgL,
    readings.ph,
    readings.ammoniaMgL,
    readings.mlssMgL,
    readings.sv30MlL
  ].some((v) => typeof v === 'number' && !Number.isNaN(v));
  const step2Complete = hasDescriptionOrVoice || photos.length > 0;
  const step3Complete = selectedSymptomIds.length > 0;
  const canDiagnose = step2Complete || step3Complete;

  const quickExamples =
    language === 'hi'
      ? [
          'टैंक से सड़े अंडे जैसी बदबू और काला पानी आ रहा है',
          'एरेशन टैंक में गाढ़ा भूरा झाग ओवरफ्लो हो रहा है',
          'क्लेरिफायर में स्लज तैर रहा है और SV30 बहुत ज्यादा है'
        ]
      : [
          'Rotten egg smell and dark grey water in aeration tank',
          'Thick brown greasy foam overflowing into clarifier',
          'Sludge floating in clarifier with high SV30'
        ];

  return (
    <section id="plant-doctor" className="bg-slate-50 dark:bg-slate-950 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <img src={jalguruAvatar} alt="" width={83} height={86} className="mx-auto size-20 rounded-full object-cover ring-4 ring-sky-100 dark:ring-sky-900/60" />
          <h1 className="brand-title mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
            {language === 'hi' ? 'जलगुरु से पूछें' : 'Ask JalGuru'}
          </h1>
          <p className="mt-6 rounded-2xl bg-sky-100/80 px-5 py-4 text-left text-sm leading-relaxed text-slate-900 sm:text-base dark:bg-sky-950/70 dark:text-sky-100">
            <strong>{language === 'hi' ? 'नमस्ते!' : 'Namaste!'}</strong>{' '}
            {language === 'hi'
              ? 'अपने प्लांट की समस्या लिखें, बोलें, फोटो भेजें या लक्षण चुनें।'
              : 'Tell me about your wastewater treatment problem. You can type a description, record a voice message, upload photos, or select symptoms.'}
          </p>
        </div>

        <>
            {/* Step Progress & Quick Utilities Bar */}
            <div
              data-testid="operator-session-bar"
              className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 sm:px-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-1.5" role="navigation" aria-label={language === 'hi' ? 'जांच के चरण' : 'Diagnosis steps'}>
                {[
                  { id: 1 as const, label: language === 'hi' ? '1. प्लांट' : '1. Plant', done: true },
                  { id: 2 as const, label: language === 'hi' ? '2. समस्या व फोटो' : '2. Issue & Photos', done: step2Complete },
                  { id: 3 as const, label: language === 'hi' ? '3. लक्षण' : '3. Symptoms', done: step3Complete },
                  { id: 4 as const, label: language === 'hi' ? '4. रीडिंग' : '4. Readings', done: hasAnyReadings }
                ].map((s) => {
                  const isCurrent = activeStep === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveStep(s.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-600 text-white shadow-xs'
                          : s.done
                          ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {s.done && !isCurrent && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={demoLoading}
                  onClick={handleFillDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {demoLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{language === 'hi' ? 'डेमो भरें' : 'Demo Fill'}</span>
                </button>
              </div>
            </div>

            <div className="mx-auto mt-6 max-w-4xl space-y-4">
              {/* Structured 4-Stage Bio-Telemetry Intake Console */}
              <div className="space-y-4">
                {/* Step 01: Plant Type & Tank Volume */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveStep(activeStep === 1 ? 2 : 1)}
                    aria-expanded={activeStep === 1}
                    className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md ${plantOption.style}`}>
                        <plantOption.Icon className="size-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                        {plantOption.title[language]}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-950/60 px-2.5 py-1 font-mono-tabular text-xs font-bold text-sky-700 dark:text-sky-300 ring-1 ring-sky-600/15 dark:ring-sky-400/20">
                        <Droplets className="h-3 w-3" aria-hidden="true" />
                        {tankVolumeKL} KL
                      </span>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${activeStep === 1 ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </div>
                  </button>

                  {activeStep === 1 && (
                    <div>

                  <div className="mt-4">
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {language === 'hi' ? 'प्लांट श्रेणी' : 'Plant Category'}
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Plant Category">
                      {PLANT_TYPES.map((pt) => {
                        const active = plantType === pt.id;
                        const Icon = pt.Icon;
                        return (
                          <button
                            key={pt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPlantType(pt.id)}
                            className={`group relative flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                              active
                                ? 'border-sky-600 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/50 shadow-xs ring-1 ring-sky-600/20'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                            }`}
                          >
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                active
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-slate-800 group-hover:text-sky-600 dark:group-hover:text-sky-400'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs font-semibold leading-snug ${active ? 'text-sky-950 dark:text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                                {pt.short[language]}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {pt.sub[language]}
                              </p>
                            </div>
                            {active && (
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="tank-volume-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {language === 'hi' ? 'एरेशन टैंक वॉल्यूम (KL)' : 'Aeration Tank Volume'}
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="tank-volume-input"
                          type="number"
                          min={1}
                          max={50000}
                          value={tankVolumeKL}
                          onChange={(e) => setTankVolumeKL(Math.max(1, Number(e.target.value) || 0))}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-11 py-2.5 text-sm font-mono-tabular font-semibold text-slate-900 dark:text-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono-tabular text-xs font-semibold text-slate-400 dark:text-slate-500">
                          KL
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {volumePresets.map((vol) => {
                          const active = tankVolumeKL === vol;
                          return (
                            <button
                              key={vol}
                              type="button"
                              onClick={() => setTankVolumeKL(vol)}
                              className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                                active
                                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {vol} KL
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="flow-kld-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {language === 'hi' ? 'दैनिक फ्लो (वैकल्पिक)' : 'Daily Flow (optional)'}
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="flow-kld-input"
                          type="number"
                          min={0}
                          placeholder="e.g. 120"
                          value={flowKLD}
                          onChange={(e) => setFlowKLD(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-12 py-2.5 text-sm font-mono-tabular text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono-tabular text-xs font-semibold text-slate-400 dark:text-slate-500">
                          KLD
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'औसत दैनिक इनलेट फ्लो दर' : 'Average daily inlet flow rate'}
                      </p>
                    </div>
                  </div>
                    </div>
                  )}
                </div>

                {/* Guided Questions & Conditional Logic (If/Else) */}
                {activeStep === 1 && (
                <div
                  data-testid="guided-questions-panel"
                  className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {language === 'hi' ? 'स्मार्ट गाइडेड सवाल' : 'Guided Troubleshooting Questions'}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {language === 'hi'
                          ? 'आपके जवाब के आधार पर अगले ज़रूरी सवाल अपने-आप खुलेंगे।'
                          : 'Select predefined options or type your own — follow-up questions adapt automatically.'}
                      </p>
                    </div>
                    <span className="rounded-full bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      {Object.keys(guidedAnswers).length}/{visibleGuidedQuestions.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    {visibleGuidedQuestions.map((q) => {
                      const currentAnswer = guidedAnswers[q.id];
                      const isCustomSelected = currentAnswer?.optionId === 'custom';
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3.5"
                        >
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                            {q.title[language]}
                          </p>
                          {q.helpText && (
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {q.helpText[language]}
                            </p>
                          )}
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {q.options.map((opt) => {
                              const active = currentAnswer?.optionId === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleSelectGuidedOption(q.id, opt.id, opt.mapsToSymptomId)}
                                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                      ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-700'
                                  }`}
                                >
                                  {opt.label[language]}
                                </button>
                              );
                            })}
                            {q.allowCustom && (
                              <button
                                type="button"
                                aria-pressed={isCustomSelected}
                                onClick={() => handleSelectGuidedOption(q.id, 'custom')}
                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                  isCustomSelected
                                    ? 'border-amber-600 bg-amber-600 text-white'
                                    : 'border-dashed border-slate-300 bg-white text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                }`}
                              >
                                {language === 'hi' ? 'अन्य (खुद लिखें)' : 'Other (type your own)'}
                              </button>
                            )}
                          </div>

                          {isCustomSelected && (
                            <input
                              type="text"
                              value={currentAnswer?.customText || ''}
                              onChange={(e) => handleGuidedCustomText(q.id, e.target.value)}
                              placeholder={
                                language === 'hi'
                                  ? 'अपनी स्थिति यहाँ लिखें...'
                                  : 'Type your custom answer here...'
                              }
                              className="mt-2.5 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none dark:border-amber-700 dark:bg-slate-900 dark:text-white"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                    <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setActiveStep(2)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60 cursor-pointer"
                      >
                        <span>{language === 'hi' ? 'अगला: समस्या व फोटो' : 'Next: Issue & Photos'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 02: Text, Voice & Photos */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveStep(activeStep === 2 ? 3 : 2)}
                      aria-expanded={activeStep === 2}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-tabular text-[11px] font-bold ring-1 ${
                          step2Complete
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20'
                            : 'bg-sky-500/10 text-sky-700 dark:text-sky-400 ring-sky-500/20'
                        }`}
                      >
                        {step2Complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : '02'}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {language === 'hi' ? 'अपनी समस्या बोलें या लिखें' : 'Describe your plant issue'}
                      </h2>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${activeStep === 2 ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      id="plant-voice-button"
                      onClick={startVoiceRecording}
                      disabled={isTranscribing}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isRecording
                          ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30 ring-4 ring-rose-500/20 animate-pulse'
                          : `${voiceOption.style} hover:ring-1 hover:ring-current`
                      }`}
                    >
                      {isTranscribing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : isRecording ? (
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <voiceOption.Icon className="size-4" aria-hidden="true" />
                      )}
                      <span>
                        {isTranscribing
                          ? language === 'hi' ? 'बदल रहे हैं...' : 'Transcribing...'
                          : isRecording
                          ? `${language === 'hi' ? 'रिकॉर्डिंग रोकें' : 'Stop Voice'} (${String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:${String(recordingSeconds % 60).padStart(2, '0')})`
                          : voiceOption.title[language]}
                      </span>
                    </button>
                  </div>

                  {activeStep === 2 && (
                    <div>
                  {/* Preferred Language & Translation Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-2 dark:border-sky-900/50 dark:bg-sky-950/30">
                    <label htmlFor="preferred-language-select" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Languages className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                      <span>{language === 'hi' ? 'पसंदीदा भाषा:' : 'Preferred Language:'}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        id="preferred-language-select"
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        {PREFERRED_LANGUAGES.map((langName) => (
                          <option key={langName} value={langName}>
                            {langName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleTranslateDescription}
                        disabled={isTranslatingInput || !descriptionText.trim()}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-950 cursor-pointer"
                      >
                        {isTranslatingInput ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> : <Languages className="h-3 w-3" aria-hidden="true" />}
                        <span>{language === 'hi' ? 'अनुवाद करें' : 'Translate Text'}</span>
                      </button>
                    </div>
                  </div>

                  {voiceNotice && (
                    <p className="mt-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 ring-1 ring-amber-500/20">
                      {voiceNotice}
                    </p>
                  )}

                  <label htmlFor="problem-description" className={`mt-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${textOption.style}`}>
                    <textOption.Icon className="size-4" aria-hidden="true" />
                    {textOption.title[language]}
                  </label>
                  <textarea
                    id="problem-description"
                    rows={3}
                    value={descriptionText}
                    onChange={(e) => setDescriptionText(e.target.value)}
                    placeholder={
                      language === 'hi'
                        ? 'उदाहरण: टैंक से सड़े अंडे जैसी बदबू आ रही है और ऊपर भूरा झाग जमा हो रहा है...'
                        : 'e.g., Tank mein badbu aa rahi hai and thick brown foam is overflowing into the clarifier...'
                    }
                    className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-600 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-sky-500/20 focus:outline-none transition-colors"
                  />

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mr-1">
                      {language === 'hi' ? 'उदाहरण:' : 'Try:'}
                    </span>
                    {quickExamples.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setDescriptionText(sample)}
                        className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-600 dark:text-slate-400 hover:border-sky-300 dark:hover:border-sky-700 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer truncate max-w-full"
                      >
                        + {sample}
                      </button>
                    ))}
                  </div>

                  {/* Interactive Photo Dropzone */}
                  <div className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {language === 'hi'
                          ? `प्लांट की स्थिति की फोटो (${photos.length}/5)`
                          : `Plant Condition Photos (${photos.length}/5)`}
                      </span>
                      <div className="flex items-center gap-2">
                        <label
                          className={`inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 ${
                            photos.length >= 5 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <Camera className="h-3 w-3" aria-hidden="true" />
                          <span>{language === 'hi' ? 'कैमरा खोलें' : 'Take Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            capture="environment"
                            disabled={photos.length >= 5}
                            onChange={handlePhotoUpload}
                            className="sr-only"
                          />
                        </label>
                        <span className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                          JPEG, PNG, WebP
                        </span>
                      </div>
                    </div>

                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (photos.length < 5) setIsDraggingPhotos(true);
                      }}
                      onDragLeave={() => setIsDraggingPhotos(false)}
                      onDrop={async (e) => {
                        e.preventDefault();
                        setIsDraggingPhotos(false);
                        if (photos.length >= 5) return;
                        await processPhotoFiles(Array.from(e.dataTransfer.files || []));
                      }}
                      className={`group flex flex-col items-center justify-center rounded-xl border-2 border-dashed focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sky-700 px-4 py-4 text-center transition-colors ${
                        photos.length >= 5
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 opacity-60 cursor-not-allowed'
                          : isDraggingPhotos
                          ? 'border-sky-600 bg-sky-50 dark:border-sky-400 dark:bg-sky-950/50 cursor-pointer'
                          : 'border-amber-200 bg-amber-50 hover:border-amber-500 dark:border-amber-800 dark:bg-amber-950/30 dark:hover:border-amber-500 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 ring-1 ring-slate-200 dark:ring-slate-800 group-hover:ring-sky-500/30">
                          <photoOption.Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="text-left">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {photos.length >= 5
                              ? language === 'hi' ? 'अधिकतम 5 फोटो जुड़ चुकी हैं' : 'Maximum 5 photos attached'
                              : language === 'hi'
                              ? 'फोटो खींचें या यहाँ ड्रॉप करें (झाग, एरेशन, पानी, साइट)'
                              : 'Upload or drop photos (effluent, aeration, foam, site)'}
                          </p>
                          <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            {language === 'hi'
                              ? `शेष स्लॉट: ${5 - photos.length} · बड़े फोटो अपने-आप कंप्रेस होंगे`
                              : `${5 - photos.length} slot${5 - photos.length === 1 ? '' : 's'} remaining · Large photos auto-compressed`}
                          </p>
                        </div>
                      </div>
                      <input
                        id="plant-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={photos.length >= 5}
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>

                    {photos.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {photos.map((photo, idx) => (
                          <div
                            key={idx}
                            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950"
                          >
                            <div className="relative aspect-square">
                              <img src={photo.dataUrl} alt={photo.name} className="h-full w-full object-cover" />
                              <button
                                type="button"
                                aria-label={`Remove photo ${photo.name}`}
                                onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                                className="absolute right-1.5 top-1.5 rounded-lg bg-slate-900/80 p-1.5 text-white opacity-90 hover:bg-rose-600 hover:opacity-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                            <select
                              aria-label={`Condition for ${photo.name}`}
                              value={photo.category}
                              onChange={(e) => {
                                const nextCategory = e.target.value as PhotoCategory;
                                setPhotos((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, category: nextCategory } : item))
                                );
                              }}
                              className="w-full border-t border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              {PHOTO_CATEGORIES.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat[language]}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {activeStep === 2 && (
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{language === 'hi' ? 'पिछला' : 'Back'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60 cursor-pointer"
                      >
                        <span>{language === 'hi' ? 'अगला: लक्षण चुनें' : 'Next: Symptoms'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                    </div>
                  )}
                </div>

                {/* Step 03: Symptom Checklist */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStep(activeStep === 3 ? 4 : 3)}
                      aria-expanded={activeStep === 3}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-tabular text-[11px] font-bold ring-1 ${
                          step3Complete
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20'
                            : 'bg-sky-500/10 text-sky-700 dark:text-sky-400 ring-sky-500/20'
                        }`}
                      >
                        {step3Complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : '03'}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {language === 'hi' ? 'दिखने वाले लक्षण चुनें' : 'Symptom Checklist'}
                      </h2>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${activeStep === 3 ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {selectedSymptomIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedSymptomIds([])}
                          className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          {language === 'hi' ? 'साफ़ करें' : 'Clear'}
                        </button>
                      )}
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {selectedSymptomIds.length}/{problems.length}
                      </span>
                    </div>
                  </div>

                  {activeStep === 3 && (
                    <div>
                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {problems.map((prob, idx) => {
                      const selected = selectedSymptomIds.includes(prob.id);
                      const numLabel = String(idx + 1).padStart(2, '0');
                      return (
                        <button
                          key={prob.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleSymptom(prob.id)}
                          className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                            selected
                              ? 'border-sky-600 bg-sky-50/80 text-sky-950 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-100 shadow-xs ring-1 ring-sky-600/15'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-white dark:hover:bg-slate-900'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0 leading-snug">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-tabular text-[10px] font-bold transition-colors ${
                                selected
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 ring-1 ring-slate-200 dark:ring-slate-800 group-hover:text-sky-600 dark:group-hover:text-sky-400'
                              }`}
                            >
                              {selected ? <Check className="h-3 w-3" aria-hidden="true" /> : numLabel}
                            </span>
                            <span>{prob.name[language]}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setActiveStep(2)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{language === 'hi' ? 'पिछला' : 'Back'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(4)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60 cursor-pointer"
                      >
                        <span>{language === 'hi' ? 'अगला: लैब रीडिंग (वैकल्पिक)' : 'Next: Readings (Optional)'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    </div>
                  )}
                </div>

                {/* Step 04: Optional Lab/Field Telemetry */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStep(activeStep === 4 ? 1 : 4)}
                      aria-expanded={activeStep === 4}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-tabular text-[11px] font-bold ring-1 ${
                          hasAnyReadings
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20'
                            : 'bg-sky-500/10 text-sky-700 dark:text-sky-400 ring-sky-500/20'
                        }`}
                      >
                        {hasAnyReadings ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : '04'}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {language === 'hi' ? 'लैब या फील्ड रीडिंग (वैकल्पिक)' : 'Optional Readings (DO, pH, NH3-N, MLSS, SV30)'}
                      </h2>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${activeStep === 4 ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-600/15">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      {language === 'hi' ? 'सुरक्षा जांच सक्रिय' : 'Live Guardrails'}
                    </span>
                  </div>

                  {activeStep === 4 && (
                    <div>
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {(
                      [
                        {
                          id: 'reading-do',
                          key: 'doMgL' as const,
                          label: 'DO',
                          unit: 'mg/L',
                          step: '0.1',
                          placeholder: '2.0',
                          hint: '≥ 1.5'
                        },
                        {
                          id: 'reading-ph',
                          key: 'ph' as const,
                          label: 'pH',
                          unit: 'pH',
                          step: '0.1',
                          placeholder: '7.2',
                          hint: '6.5–8.5'
                        },
                        {
                          id: 'reading-nh3',
                          key: 'ammoniaMgL' as const,
                          label: 'NH3-N',
                          unit: 'mg/L',
                          step: '0.5',
                          placeholder: '2.0',
                          hint: '≤ 5.0'
                        },
                        {
                          id: 'reading-mlss',
                          key: 'mlssMgL' as const,
                          label: 'MLSS',
                          unit: 'mg/L',
                          step: '100',
                          placeholder: '3000',
                          hint: '1.2k–5.5k'
                        },
                        {
                          id: 'reading-sv30',
                          key: 'sv30MlL' as const,
                          label: 'SV30',
                          unit: 'mL/L',
                          step: '10',
                          placeholder: '280',
                          hint: '≤ 450'
                        }
                      ] as const
                    ).map((field) => {
                      const val = readings[field.key];
                      const status = getReadingStatus(field.key, val);
                      return (
                        <div
                          key={field.id}
                          className={`rounded-xl border p-2.5 transition-colors ${READING_STATUS_CLASSES[status]}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <label htmlFor={field.id} className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                              {field.label}
                            </label>
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${READING_DOT_CLASSES[status]}`}
                              title={`Target: ${field.hint}`}
                              aria-hidden="true"
                            />
                          </div>
                          <input
                            id={field.id}
                            type="number"
                            step={field.step}
                            placeholder={field.placeholder}
                            value={val ?? ''}
                            onChange={(e) => updateReading(field.key, e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-sm font-mono-tabular font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                          />
                          <div className="mt-1 flex items-center justify-between text-[10px] font-mono-tabular text-slate-400 dark:text-slate-500">
                            <span>{field.unit}</span>
                            <span>{field.hint}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {liveWarnings.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="mt-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-900 dark:text-amber-200"
                      >
                        <div className="flex items-center gap-2 font-bold">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                          <span>
                            {language === 'hi'
                              ? `${liveWarnings.length} सुरक्षा चेतावनी पहचानी गई`
                              : `${liveWarnings.length} parameter safety alert(s) triggered`}
                          </span>
                        </div>
                        <ul className="mt-1.5 space-y-1">
                          {liveWarnings.map((w) => (
                            <li key={w.code}>
                              {w.title[language]} — <span className="font-mono-tabular font-semibold">{w.parameterValue}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {diagError && (
                    <div role="alert" className="mt-3.5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3.5 text-xs font-medium text-red-800 dark:text-red-200">
                      {diagError}
                    </div>
                  )}
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{language === 'hi' ? 'पिछला' : 'Back'}</span>
                      </button>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {language === 'hi' ? 'अब नीचे "जलगुरु से पूछें" दबाएं' : 'Ready — click Ask JalGuru below'}
                      </span>
                    </div>
                    </div>
                  )}
                </div>

                {isCaptchaEnabled && (
                  <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 px-4 py-3 shadow-xs ring-1 ring-slate-900/10 dark:ring-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {language === 'hi'
                        ? 'AI जांच के लिए सुरक्षा सत्यापन:'
                        : 'Security check for AI Diagnosis:'}
                    </span>
                    <RecaptchaWidget
                      onVerify={(token) => setDiagCaptchaToken(token)}
                      onExpire={() => setDiagCaptchaToken('')}
                      onError={() => setDiagCaptchaToken('')}
                      resetKey={diagCaptchaResetKey}
                    />
                  </div>
                )}

                {/* Action Footer Card (sticky on mobile so primary CTA is always reachable) */}
                <div className="sticky bottom-3 z-20 lg:static rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-4 sm:p-5 shadow-md lg:shadow-sm ring-1 ring-slate-900/10 dark:ring-white/10 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={diagnosingMode !== null}
                    onClick={() => runDiagnosis('ai')}
                    className="brand-button inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60"
                  >
                    {diagnosingMode === 'ai' ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {diagnosingMode === 'ai'
                        ? language === 'hi' ? 'AI जांच हो रही है...' : 'Running AI Diagnosis...'
                        : language === 'hi' ? 'जलगुरु से पूछें' : 'Ask JalGuru'}
                    </span>
                    {diagnosingMode !== 'ai' && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>

                  <button
                    type="button"
                    disabled={diagnosingMode !== null}
                    onClick={() => runDiagnosis('rules')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {diagnosingMode === 'rules' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Zap className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    )}
                    <span>
                      {diagnosingMode === 'rules'
                        ? language === 'hi' ? 'जांच हो रही है...' : 'Checking...'
                        : language === 'hi' ? 'तुरंत नियम-आधारित जांच' : 'Instant Rule Check'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDescriptionText('');
                      setVoiceTranscript('');
                      setSelectedSymptomIds([]);
                      setReadings({});
                      setPhotos([]);
                      setReport(null);
                      setReportModalOpen(false);
                      setDiagError(null);
                      setSubmittedLeadId(null);
                      setChatHistory([]);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{language === 'hi' ? 'रीसेट' : 'Reset'}</span>
                  </button>
                </div>

                {/* Compact Readiness & Scaling Summary Strip */}
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: language === 'hi' ? 'प्लांट व वॉल्यूम' : 'Plant & Volume', ready: true },
                      { label: language === 'hi' ? 'लक्षण या विवरण' : 'Symptoms / Notes', ready: canDiagnose },
                      { label: language === 'hi' ? `फोटो (${photos.length}/5)` : `Photos (${photos.length}/5)`, ready: photos.length > 0 },
                      { label: language === 'hi' ? 'लैब रीडिंग' : 'Lab Readings', ready: hasAnyReadings }
                    ].map((item) => (
                      <span
                        key={item.label}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                          item.ready
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-emerald-600/20'
                            : 'bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 ring-slate-200 dark:ring-slate-800'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${item.ready ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                          aria-hidden="true"
                        />
                        {item.label}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">{activePlantLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                      {tankVolumeKL} KL · {selectedSymptomIds.length} {language === 'hi' ? 'लक्षण' : 'faults'}
                    </span>
                    {report && !reportModalOpen && (
                      <button
                        type="button"
                        onClick={() => setReportModalOpen(true)}
                        className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-sky-700 cursor-pointer"
                      >
                        <span>{language === 'hi' ? 'रिपोर्ट देखें' : 'View Diagnostic Report'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnostic Report Popup Modal */}
            {reportModalOpen && report && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={language === 'hi' ? 'जलगुरु निदान रिपोर्ट' : 'JalGuru Diagnostic Report'}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setReportModalOpen(false);
                }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-xs"
              >
                <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/15">
                  <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-5 py-3.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={jalguruAvatar} alt="" width={32} height={32} className="size-8 rounded-full object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {language === 'hi' ? 'जलगुरु – निदान रिपोर्ट' : 'JalGuru – Diagnostic Report'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {activePlantLabel} · {tankVolumeKL} KL
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReportModalOpen(false)}
                      aria-label={language === 'hi' ? 'रिपोर्ट बंद करें' : 'Close report'}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shrink-0"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      <span>{language === 'hi' ? 'बंद करें' : 'Close'}</span>
                    </button>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    data-testid="diagnosis-report"
                    className="divide-y divide-slate-200 dark:divide-slate-800"
                  >
                    {/* Report Header & Read Aloud */}
                    <div className="p-5 sm:p-7">
                      <h2 className="brand-title text-center text-2xl font-bold text-slate-950 dark:text-white">
                        {language === 'hi' ? 'जलगुरु का समाधान' : 'JalGuru – Solution'}
                      </h2>
                      <div className="my-5 flex items-center gap-3">
                        <img src={jalguruAvatar} width={48} height={48} alt="" className="size-12 shrink-0 rounded-full object-cover" />
                        <p className="rounded-2xl bg-sky-100/80 px-4 py-3 text-sm font-semibold text-slate-900 dark:bg-sky-950/70 dark:text-sky-100">
                          {language === 'hi' ? 'यह रहा मेरा निदान और सुझाए गए कदम।' : 'Here is my diagnosis and recommended action.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-sky-100 p-4 dark:border-slate-700">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-sky-700 dark:text-sky-400">
                              {report.source === 'ai_grounded'
                                ? language === 'hi' ? 'AI + नॉलेज बेस रिपोर्ट' : 'AI Grounded Diagnosis'
                                : language === 'hi' ? 'नियम-आधारित रिपोर्ट' : 'Deterministic Rule Report'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                              {tankVolumeKL} KL
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">
                            {report.primaryDiagnosis}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleTranslateReport}
                            disabled={isTranslatingReport}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 whitespace-nowrap cursor-pointer"
                          >
                            {isTranslatingReport ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Languages className="h-3.5 w-3.5" aria-hidden="true" />}
                            <span>{language === 'hi' ? `${preferredLanguage} में अनुवाद` : `Translate (${preferredLanguage})`}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleReadAloud}
                            disabled={ttsLoading}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                          >
                            {isSpeaking ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                            <span>
                              {ttsLoading
                                ? language === 'hi' ? 'ऑडियो बन रहा है...' : 'Loading Audio...'
                                : isSpeaking
                                ? language === 'hi' ? 'सुनना बंद करें' : 'Stop Reading'
                                : language === 'hi' ? 'रिपोर्ट सुनें' : 'Read Report Aloud'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {translatedReportSummary && (
                        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs leading-relaxed text-slate-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-slate-100 whitespace-pre-line">
                          <p className="mb-1.5 font-bold text-sky-900 dark:text-sky-200">
                            {preferredLanguage} Translation
                          </p>
                          {translatedReportSummary}
                        </div>
                      )}

                      {ttsNotice && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{ttsNotice}</p>}
                    </div>

                    {/* Safety Warnings Band */}
                    {report.safetyWarnings.length > 0 && (
                      <div className="bg-red-50/90 dark:bg-red-950/40 p-5 sm:px-7 space-y-3">
                        {report.safetyWarnings.map((w) => (
                          <div key={w.code} className="text-xs text-red-900 dark:text-red-200">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                              <span className="inline-flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>{w.title[language]}</span>
                              </span>
                              <span className="font-mono-tabular">{w.parameterValue}</span>
                            </div>
                            <p className="mt-1.5 leading-relaxed">{w.message[language]}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Biological Root Cause & Photo Notes */}
                    <div className="p-5 sm:p-7 space-y-5">
                      {report.photoObservations && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 p-4">
                          <p className="font-mono-tabular text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                            {language === 'hi' ? 'फोटो विश्लेषण' : 'PHOTO INSPECTION NOTES'}
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {report.photoObservations}
                          </p>
                        </div>
                      )}

                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {language === 'hi' ? 'यह समस्या क्यों होती है' : 'Why This Happens'}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {report.whyItHappens}
                        </p>
                      </div>

                      {report.likelyCauses.length > 0 && (
                        <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <Target className="size-5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
                            {language === 'hi' ? 'संभावित कारण' : 'Likely causes'}
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                            {report.likelyCauses.map((cause, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span>{cause}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Matched Technical Question Bank Solutions */}
                    {report.matchedSolutions && report.matchedSolutions.length > 0 && (
                      <div className="p-5 sm:p-7 bg-emerald-50/60 dark:bg-emerald-950/20">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                          <Target className="size-4 shrink-0" aria-hidden="true" />
                          <span>
                            {language === 'hi'
                              ? 'तकनीकी प्रश्न-बैंक से मिलान किए गए समाधान'
                              : 'Matched Technical Q&A Troubleshooting Solutions'}
                          </span>
                        </h3>
                        <div className="mt-3 space-y-3">
                          {report.matchedSolutions.map((sol) => (
                            <div
                              key={sol.questionId}
                              className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-slate-900 p-3.5 text-xs"
                            >
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {sol.question[language]} — <span className="text-emerald-700 dark:text-emerald-400">{sol.matchedOptionLabel[language]}</span>
                              </p>
                              <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                                {sol.solutionSummary[language]}
                              </p>
                              {sol.troubleshootingSteps[language].length > 0 && (
                                <ul className="mt-2 space-y-1 text-slate-700 dark:text-slate-200 list-disc pl-4">
                                  {sol.troubleshootingSteps[language].map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Today's Operator Checks */}
                    {report.checksToday.length > 0 && (
                      <div className="bg-sky-50 p-5 sm:p-7 dark:bg-sky-950/40">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-sky-900 dark:text-sky-100">
                          <ClipboardList className="size-5" aria-hidden="true" />
                          {language === 'hi' ? 'आज तुरंत जांचने योग्य बातें' : 'Checks to do today'}
                        </h3>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                          {report.checksToday.map((c, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span className="font-mono-tabular text-xs font-semibold text-emerald-700 dark:text-emerald-400 pt-0.5 shrink-0">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommended Superweld Product Solutions (shown after troubleshooting solution) */}
                    <div>
                      <div className="flex items-center justify-between gap-3 bg-emerald-50 px-5 py-3.5 sm:px-7 dark:bg-emerald-950/60">
                        <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-900 sm:text-lg dark:text-emerald-100">
                          <Check className="size-5 shrink-0 rounded-full bg-emerald-700 p-0.5 text-white" aria-hidden="true" />
                          {language === 'hi' ? 'सुझाए गए सुपरवेल्ड उत्पाद और डोज' : 'Recommended Product Solutions & Dosage'}
                        </h3>
                        <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400">
                          {tankVolumeKL} KL
                        </span>
                      </div>

                      {report.recommendedProducts.length === 0 ? (
                        <div className="p-5 sm:px-7 bg-amber-50/70 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200">
                          {report.routingReason ||
                            (language === 'hi'
                              ? 'सीधे सुपरवेल्ड तकनीकी टीम से संपर्क करें।'
                              : 'Please share your details below to route this query directly to the Superweld technical team.')}
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                          {report.recommendedProducts.map((prod) => (
                            <div key={prod.productId} className="p-5 sm:px-7">
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                {prod.imageUrl && (
                                  <img
                                    src={prod.imageUrl}
                                    alt={prod.productName}
                                    loading="lazy"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                    className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1 dark:border-slate-700"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                                      {`0${prod.priority}. ${prod.productName}`}
                                    </h4>
                                    <span className="font-mono-tabular text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-400">
                                      {prod.calculatedDoseRange}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {prod.category} · {prod.dosingSchedule}
                                  </p>
                                  {prod.whatItDoes && (
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                      <strong className="text-slate-800 dark:text-slate-100">
                                        {language === 'hi' ? 'यह क्या करता है:' : 'What it does:'}
                                      </strong>{' '}
                                      {prod.whatItDoes}
                                    </p>
                                  )}
                                  {prod.composition && (
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                      <strong className="text-slate-700 dark:text-slate-200">
                                        {language === 'hi' ? 'संरचना:' : 'Composition:'}
                                      </strong>{' '}
                                      {prod.composition}
                                    </p>
                                  )}
                                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                    {prod.reason}
                                  </p>
                                  <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                    {prod.usageSteps.map((step, idx) => (
                                      <li key={idx}>{step}</li>
                                    ))}
                                  </ol>
                                  <p className="mt-3 text-xs text-amber-800 dark:text-amber-300">
                                    <strong>{language === 'hi' ? 'सावधानी:' : 'Precaution:'}</strong> {prod.precautions}
                                  </p>
                                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                                    {prod.datasheetUrl && (
                                      <a
                                        href={prod.datasheetUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60"
                                      >
                                        <span>{language === 'hi' ? 'उत्पाद विवरण देखें' : 'Explore Product'}</span>
                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                      </a>
                                    )}
                                    <a
                                      href={`https://wa.me/919818588486?text=${encodeURIComponent(
                                        `Hello Superweld Team, I would like details/quote for ${prod.productName} (${prod.calculatedDoseRange} for ${tankVolumeKL} KL tank).`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                                    >
                                      <span>{language === 'hi' ? 'कोटेशन / जानकारी पूछें' : 'Ask for Quote on WhatsApp'}</span>
                                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Follow-Up Questions & Conversational Chat */}
                    <div className="p-5 sm:p-7">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        <MessageSquare className="h-4 w-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                        <span>{language === 'hi' ? 'आगे के सवाल पूछें' : 'Follow-Up Questions'}</span>
                      </div>

                      {report.clarifyingQuestions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {report.clarifyingQuestions.map((q, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => sendFollowUp(q)}
                              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:border-sky-500 cursor-pointer"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      )}

                      {chatHistory.length > 0 && (
                        <div className="mt-3 space-y-2 rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 text-xs">
                          {chatHistory.map((item, idx) => (
                            <div
                              key={idx}
                              className={item.role === 'user' ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}
                            >
                              <span>{item.role === 'user' ? 'You: ' : 'Jalguru: '}</span>
                              <span>{item.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {chatError && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{chatError}</p>}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          sendFollowUp(chatInput);
                        }}
                        className="mt-3 flex gap-2"
                      >
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={
                            language === 'hi'
                              ? 'उदाहरण: मेरा DO 1.1 आ रहा है, अब क्या करूं?'
                              : 'Ask a follow-up (e.g., My DO is 1.1 mg/L, what first?)'
                          }
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={chatLoading || !chatInput.trim()}
                          className="inline-flex items-center gap-1.5 brand-button px-3.5 py-2 text-sm font-semibold disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{chatLoading ? '...' : language === 'hi' ? 'पूछें' : 'Ask'}</span>
                        </button>
                      </form>
                    </div>

                    {/* Mandatory Indicative Guide Disclaimer */}
                    <div className="bg-slate-50/70 dark:bg-slate-950/60 px-5 py-3.5 sm:px-7">
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {report.disclaimer}
                      </p>
                    </div>

                    {/* Optional Technical Team Assistance */}
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            {language === 'hi'
                              ? 'क्या आपको हमारी तकनीकी टीम से और मदद चाहिए? (वैकल्पिक)'
                              : 'Need further help? Connect with our Technical Team (Optional)'}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {language === 'hi'
                              ? 'आप बिना संपर्क विवरण दिए ऊपर दिए सभी समाधान उपयोग कर सकते हैं। आगे मदद के लिए ही फोन या ईमेल साझा करें।'
                              : 'You can use all solutions above without sharing contact details. Share your phone or email only if you want a follow-up.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!submittedLeadId && (
                            <button
                              type="button"
                              onClick={() => setShowTechAssistForm((v) => !v)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60 whitespace-nowrap cursor-pointer"
                            >
                              <span>
                                {showTechAssistForm
                                  ? language === 'hi' ? 'फ़ॉर्म छुपाएं' : 'Hide Contact Form'
                                  : language === 'hi' ? 'तकनीकी टीम से जुड़ें' : 'Connect with Technical Team'}
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleDownloadPdf}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{language === 'hi' ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
                          </button>
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                          >
                            <span>{language === 'hi' ? 'व्हाट्सएप पर भेजें' : 'Send on WhatsApp'}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>

                      {submittedLeadId ? (
                        <div data-testid="lead-confirmation" className="mt-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                          <p className="font-semibold">
                            {language === 'hi'
                              ? 'आपकी रिपोर्ट सफलतापूर्वक दर्ज हो गई है।'
                              : 'Request saved & technical team notified.'}
                          </p>
                          <p className="mt-1 text-xs">
                            {language === 'hi'
                              ? 'सुपरवेल्ड तकनीकी टीम को ईमेल सूचना भेज दी गई है। तुरंत चैट के लिए ऊपर "व्हाट्सएप पर भेजें" बटन दबाएं।'
                              : 'Email notification queued for the Superweld technical team. Tap "Send on WhatsApp" above for instant chat.'}
                          </p>
                          {submittedUserNotification?.toEmail && (
                            <p className="mt-1.5 text-xs font-medium">
                              {submittedUserNotification.emailDispatched
                                ? language === 'hi'
                                  ? `आपकी PDF रिपोर्ट ${submittedUserNotification.toEmail} पर भी ईमेल कर दी गई है।`
                                  : `Your PDF diagnosis report has also been emailed to ${submittedUserNotification.toEmail}.`
                                : language === 'hi'
                                  ? 'आपकी PDF रिपोर्ट नीचे डाउनलोड के लिए तैयार है।'
                                  : 'Your PDF diagnosis report is ready to download below.'}
                            </p>
                          )}
                          {submittedPdfUrl && (
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <a
                                href={submittedPdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{language === 'hi' ? 'PDF रिपोर्ट डाउनलोड करें' : 'Download PDF Report'}</span>
                              </a>
                            </div>
                          )}
                        </div>
                      ) : showTechAssistForm ? (
                        <form onSubmit={handleLeadSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
                          <div className="sm:col-span-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {language === 'hi'
                              ? 'कृपया अपना फोन नंबर और/या ईमेल दर्ज करें ताकि हमारी टीम आपसे संपर्क कर सके:'
                              : 'Enter your phone number and/or email address so our technical team can reach you:'}
                          </div>
                          <div>
                            <label htmlFor="lead-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर' : 'Phone / WhatsApp Number'}
                            </label>
                            <input
                              id="lead-phone"
                              type="tel"
                              placeholder="e.g. 9818588486"
                              value={leadForm.phone}
                              onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.phone && <p className="mt-1 text-xs text-red-600">{leadErrors.phone}</p>}
                          </div>

                          <div>
                            <label htmlFor="lead-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'ईमेल पता' : 'Email Address'}
                            </label>
                            <input
                              id="lead-email"
                              type="email"
                              placeholder="e.g. operator@company.in"
                              value={leadForm.email}
                              onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.email && <p className="mt-1 text-xs text-red-600">{leadErrors.email}</p>}
                          </div>

                          <div>
                            <label htmlFor="lead-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'आपका नाम (वैकल्पिक)' : 'Full Name (optional)'}
                            </label>
                            <input
                              id="lead-name"
                              type="text"
                              value={leadForm.name}
                              onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label htmlFor="lead-company" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'कंपनी / सोसायटी नाम (वैकल्पिक)' : 'Company / Facility (optional)'}
                            </label>
                            <input
                              id="lead-company"
                              type="text"
                              value={leadForm.company}
                              onChange={(e) => setLeadForm((p) => ({ ...p, company: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label htmlFor="lead-city" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'शहर / इंडस्ट्रियल एरिया (वैकल्पिक)' : 'City / Industrial Area (optional)'}
                            </label>
                            <input
                              id="lead-city"
                              type="text"
                              value={leadForm.city}
                              onChange={(e) => setLeadForm((p) => ({ ...p, city: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={leadForm.consentGiven}
                                onChange={(e) => setLeadForm((p) => ({ ...p, consentGiven: e.target.checked }))}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300"
                              />
                              <span>
                                {language === 'hi'
                                  ? 'मैं भारत के DPDP अधिनियम के तहत सुपरवेल्ड को तकनीकी सलाह और कोटेशन के लिए अपना विवरण और फोटो सुरक्षित रखने की सहमति देता/देती हूं।'
                                  : 'I consent under India’s DPDP Act for Superweld to store my plant report, photos, and contact details for technical follow-up.'}
                              </span>
                            </label>
                            {leadErrors.consentGiven && (
                              <p className="mt-1 text-xs text-red-600">{leadErrors.consentGiven}</p>
                            )}
                          </div>

                          {leadServerError && (
                            <div className="sm:col-span-2 text-xs text-red-600">{leadServerError}</div>
                          )}

                          <div className="sm:col-span-2">
                            <RecaptchaWidget
                              onVerify={(token) => setLeadCaptchaToken(token)}
                              onExpire={() => setLeadCaptchaToken('')}
                              onError={() => setLeadCaptchaToken('')}
                              resetKey={leadCaptchaResetKey}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <button
                              type="submit"
                              disabled={leadSubmitting}
                              className="w-full brand-button px-5 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                            >
                              {leadSubmitting
                                ? language === 'hi' ? 'सबमिट हो रहा है...' : 'Submitting Request...'
                                : language === 'hi' ? 'तकनीकी सहायता का अनुरोध भेजें' : 'Request Technical Team Assistance'}
                            </button>
                          </div>
                        </form>
                      ) : null}
                    </div>
                  </motion.div>
                </div>
              </div>
            )}
          </>
      </div>
    </section>
  );
};
