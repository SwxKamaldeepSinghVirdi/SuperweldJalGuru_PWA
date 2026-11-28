import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Camera,
  Check,
  Droplets,
  ExternalLink,
  Factory,
  FlaskConical,
  Home,
  Loader2,
  LogOut,
  MessageSquare,
  Mic,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  UploadCloud,
  UserCheck,
  Volume2,
  VolumeX,
  Zap
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  evaluateSafetyWarnings,
  validateLeadForm
} from '../lib/diagnostics';
import { OperatorAuthGate } from './OperatorAuthGate';
import demoClarifierImg from '../assets/images/sludge_clarifier_reference_1795850514868.jpg';
import demoAerationImg from '../assets/images/healthy_aeration_tank_1795850513323.jpg';
import type {
  DiagnosisReport,
  Language,
  LeadFormInput,
  OperatorUser,
  PlantReadings,
  PlantType,
  ProblemItem
} from '../types/jalguru';

interface PlantDoctorProps {
  problems: ProblemItem[];
  language: Language;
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
  const [plantType, setPlantType] = useState<PlantType>('commercial_stp');
  const [tankVolumeKL, setTankVolumeKL] = useState<number>(100);
  const [flowKLD, setFlowKLD] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState<string>('');
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [selectedSymptomIds, setSelectedSymptomIds] = useState<string[]>([]);
  const [readings, setReadings] = useState<PlantReadings>({});
  const [photos, setPhotos] = useState<Array<{ name: string; mimeType: string; dataUrl: string }>>([]);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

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

  // Lead form state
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
      const demoPhotos: Array<{ name: string; mimeType: string; dataUrl: string }> = [];
      if (clarifierUrl) {
        demoPhotos.push({ name: 'demo-clarifier-sludge.jpg', mimeType: 'image/jpeg', dataUrl: clarifierUrl });
      }
      if (aerationUrl) {
        demoPhotos.push({ name: 'demo-aeration-tank.jpg', mimeType: 'image/jpeg', dataUrl: aerationUrl });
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

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - photos.length;
    const toProcess = files.slice(0, remainingSlots);
    const loaded: Array<{ name: string; mimeType: string; dataUrl: string }> = [];

    for (const file of toProcess) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setDiagError('Only JPEG, PNG, or WebP images are allowed.');
        continue;
      }
      if (file.size > 4 * 1024 * 1024) {
        setDiagError(`Photo "${file.name}" exceeds 4 MB limit.`);
        continue;
      }
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      if (dataUrl) {
        loaded.push({ name: file.name, mimeType: file.type, dataUrl });
      }
    }

    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, 5));
      setDiagError(null);
    }
    e.target.value = '';
  }

  async function startVoiceRecording() {
    setVoiceNotice(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceNotice(
        language === 'hi'
          ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। कृपया समस्या टाइप करें।'
          : 'Microphone capture is unavailable in this browser. Please type your description.'
      );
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
            body: JSON.stringify({ audioDataUrl: dataUrl, language })
          });
          const data = await res.json();
          if (res.status === 401) {
            handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
            return;
          }
          if (!res.ok) {
            setVoiceNotice(data.error || 'Voice transcription failed.');
          } else if (data.transcript) {
            setVoiceTranscript(data.transcript);
            setDescriptionText((prev) =>
              prev.trim() ? `${prev.trim()} ${data.transcript}` : data.transcript
            );
          }
        } catch {
          setVoiceNotice('Could not reach voice transcription service.');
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

  async function runDiagnosis(mode: 'ai' | 'rules') {
    setDiagError(null);
    setDiagnosingMode(mode);
    setSubmittedLeadId(null);
    setChatHistory([]);
    setTtsNotice(null);

    const payload = {
      language,
      plantType,
      tankVolumeKL: Number(tankVolumeKL) > 0 ? Number(tankVolumeKL) : 50,
      descriptionText,
      voiceTranscript,
      selectedSymptomIds,
      readings: {
        ...readings,
        flowKLD: flowKLD ? Number(flowKLD) : null
      },
      photos: mode === 'ai' ? photos : []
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
        handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
      } else if (!res.ok) {
        setDiagError(data.error || 'Diagnosis failed.');
      } else {
        setReport(data.report);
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

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!report) return;

    const validation = validateLeadForm(leadForm);
    setLeadErrors(validation.errors);
    if (!validation.valid) return;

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
          report
        })
      });
      const data = await res.json();
      if (res.status === 401) {
        handleUserLogout(data.error || 'Session expired. Please verify your mobile number again.');
      } else if (!res.ok) {
        setLeadServerError(data.error || 'Failed to save lead record.');
      } else {
        setSubmittedLeadId(data.lead?.id || 'saved');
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
        {/* Top Scientific Header & Calibration Strip */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end border-b border-slate-200 dark:border-slate-800 pb-8">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <span className="h-px w-6 bg-sky-700 dark:bg-sky-400" aria-hidden="true" />
              <span>
                {language === 'hi'
                  ? 'फर्स्ट-लेवल जैविक प्लांट डॉक्टर · JALGURU'
                  : 'First-Level Biological Plant Doctor · JALGURU'}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
              {language === 'hi'
                ? 'बोलकर, लिखकर या फोटो अपलोड करके तुरंत निदान पाएं'
                : 'Describe your plant issue by text, voice, photo, or checklist'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'अंग्रेज़ी, हिंदी या हिंग्लिश में समस्या बताएं। नियम-आधारित सुरक्षा परत और सुपरवेल्ड नॉलेज बेस से सटीक उत्पाद डोज पाएं।'
                : 'Supports English, Hindi, and Hinglish. Every report applies mandatory DO/pH safety checks and calculates exact Superweld dosing for your tank volume.'}
            </p>
          </div>

          <div className="lg:col-span-5">
            <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="px-4 py-3.5">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {language === 'hi' ? 'सुरक्षा नियम' : 'Safety Layer'}
                </dt>
                <dd className="mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  DO &amp; pH Gate
                </dd>
              </div>
              <div className="px-4 py-3.5">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {language === 'hi' ? 'टैंक क्षमता' : 'Tank Volume'}
                </dt>
                <dd className="mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-400 truncate">
                  {tankVolumeKL} KL
                </dd>
              </div>
              <div className="px-4 py-3.5">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {language === 'hi' ? 'सत्र स्थिति' : 'Session'}
                </dt>
                <dd
                  className={`mt-0.5 font-mono-tabular text-xs sm:text-sm font-bold truncate ${
                    userToken && currentUser
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {userToken && currentUser
                    ? language === 'hi' ? '● सत्यापित' : '● Verified'
                    : language === 'hi' ? '○ OTP बाकी' : '○ OTP Gate'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {!userToken || !currentUser ? (
          <div
            data-testid="plant-doctor-signup-gate"
            className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 lg:grid-cols-12 lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800"
          >
            <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50/70 dark:bg-slate-950/60">
              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {language === 'hi' ? 'ऑपरेटर सत्यापन' : 'OPERATOR ACCESS'}
                  </span>
                </div>

                <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                  {language === 'hi'
                    ? 'प्लांट डॉक्टर और सभी 6 कॉमिक्स खोलने के लिए मोबाइल साइन-अप करें'
                    : 'Verify your mobile number to unlock Plant Doctor & Jalguru Comics'}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {language === 'hi'
                    ? 'एक बार के तेज़ साइन-अप से AI फोटो जांच, हिंदी/अंग्रेज़ी वॉइस रिपोर्ट, KL डोज़ कैलकुलेटर और सभी 6 जलगुरु कॉमिक एपिसोड खुल जाते हैं।'
                    : 'Quick one-time phone signup unlocks AI photo inspection, bilingual voice guidance, KL Superweld dosing, and all 6 comic episodes.'}
                </p>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-start gap-3.5 px-6 py-4">
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5">01</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {language === 'hi' ? 'DO, pH और NH3-N सुरक्षा परत' : 'Mandatory DO, pH & NH3-N Safety Layer'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {language === 'hi'
                        ? 'कल्चर डोज़िंग से पहले हर रीडिंग की स्वतः जांच।'
                        : 'Flags critical aeration or toxicity limits before bio-augmentation.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 px-6 py-4">
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5">02</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {language === 'hi' ? 'KL आधारित सटीक सुपरवेल्ड डोज' : 'KL-Scaled Superweld Dosing Engine'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {language === 'hi'
                        ? 'केवल अनुमोदित सुपरवेल्ड उत्पादों के साथ टैंक वॉल्यूम अनुसार मात्रा।'
                        : 'Calculates daily doses exclusively from approved Superweld cultures.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 px-6 py-4">
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5">03</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {language === 'hi' ? 'सभी 6 कॉमिक्स और 1-टैप हैंड-ऑफ' : 'All 6 Comics & 1-Tap Technical Hand-Off'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {language === 'hi'
                        ? 'एक ही साइन-इन से कॉमिक सीरीज़ व WhatsApp/CRM रिपोर्ट दोनों अनलॉक।'
                        : 'Includes full Jalguru comic library plus auto-filled WhatsApp & CRM dispatch.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Columns: Shared Operator Auth Gate */}
            <div className="lg:col-span-7 p-6 sm:p-8">
              <OperatorAuthGate
                language={language}
                idPrefix="signup"
                externalError={authError}
                onAuthSuccess={(token, user) => {
                  onClearAuthError?.();
                  onAuthSuccess(token, user);
                }}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Verified Operator Telemetry Session Bar */}
            <div
              data-testid="operator-session-bar"
              className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-200">
                <UserCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-slate-900 dark:text-white">{currentUser.name}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span>{currentUser.company}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-mono-tabular">+91 {currentUser.phone}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span>{currentUser.city}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                  <span>{selectedSymptomIds.length} {language === 'hi' ? 'लक्षण' : 'symptoms'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{photos.length}/5 {language === 'hi' ? 'फोटो' : 'photos'}</span>
                </span>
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
                <button
                  type="button"
                  onClick={() => handleUserLogout()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{language === 'hi' ? 'साइन आउट' : 'Sign Out'}</span>
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* LEFT 6 COLUMNS: Structured 4-Stage Bio-Telemetry Intake Console */}
              <div className="lg:col-span-6 space-y-4">
                {/* Step 01: Plant Type & Tank Volume */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/10 font-mono-tabular text-[11px] font-bold text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/20">
                        01
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                        {language === 'hi' ? 'प्लांट प्रकार और टैंक क्षमता' : 'Plant Type & Tank Volume'}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-950/60 px-2.5 py-1 font-mono-tabular text-xs font-bold text-sky-700 dark:text-sky-300 ring-1 ring-sky-600/15 dark:ring-sky-400/20 shrink-0">
                      <Droplets className="h-3 w-3" aria-hidden="true" />
                      {tankVolumeKL} KL
                    </span>
                  </div>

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

                {/* Step 02: Text, Voice & Photos */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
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
                        {language === 'hi' ? 'अपनी समस्या बोलें या लिखें' : 'Describe Problem (Text / Voice / Photo)'}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={startVoiceRecording}
                      disabled={isTranscribing}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isRecording
                          ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30 ring-4 ring-rose-500/20 animate-pulse'
                          : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isTranscribing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : isRecording ? (
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      )}
                      <span>
                        {isTranscribing
                          ? language === 'hi' ? 'बदल रहे हैं...' : 'Transcribing...'
                          : isRecording
                          ? language === 'hi' ? 'रिकॉर्डिंग रोकें' : 'Stop Voice'
                          : language === 'hi' ? 'बोलकर बताएं' : 'Speak (EN / HI)'}
                      </span>
                    </button>
                  </div>

                  {voiceNotice && (
                    <p className="mt-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 ring-1 ring-amber-500/20">
                      {voiceNotice}
                    </p>
                  )}

                  <label htmlFor="problem-description" className="sr-only">
                    Problem description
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
                    className="mt-3.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-600 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-sky-500/20 focus:outline-none transition-colors"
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
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {language === 'hi'
                          ? `टैंक / झाग / स्लज की फोटो (${photos.length}/5)`
                          : `Tank, Foam or Sludge Photos (${photos.length}/5)`}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                        JPEG, PNG, WebP · max 4 MB
                      </span>
                    </div>

                    <label
                      className={`group flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition-colors ${
                        photos.length >= 5
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 opacity-60 cursor-not-allowed'
                          : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/40 hover:border-sky-500 dark:hover:border-sky-500 hover:bg-sky-50/40 dark:hover:bg-sky-950/20 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 ring-1 ring-slate-200 dark:ring-slate-800 group-hover:ring-sky-500/30">
                          {photos.length > 0 ? <Camera className="h-4 w-4" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
                        </span>
                        <div className="text-left">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {photos.length >= 5
                              ? language === 'hi' ? 'अधिकतम 5 फोटो जुड़ चुकी हैं' : 'Maximum 5 photos attached'
                              : language === 'hi' ? 'फोटो चुनने के लिए क्लिक करें' : 'Click to upload tank or foam photos'}
                          </p>
                          <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            {language === 'hi'
                              ? `शेष स्लॉट: ${5 - photos.length}`
                              : `${5 - photos.length} slot${5 - photos.length === 1 ? '' : 's'} remaining`}
                          </p>
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={photos.length >= 5}
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>

                    {photos.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                        {photos.map((photo, idx) => (
                          <div
                            key={idx}
                            className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-950"
                          >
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
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 03: Symptom Checklist */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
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
                    </div>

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
                </div>

                {/* Step 04: Optional Lab/Field Telemetry */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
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
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-600/15">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      {language === 'hi' ? 'सुरक्षा जांच सक्रिय' : 'Live Guardrails'}
                    </span>
                  </div>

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
                </div>

                {/* Action Footer Card */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={diagnosingMode !== null}
                    onClick={() => runDiagnosis('ai')}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-600/20 transition-all hover:from-sky-700 hover:to-cyan-700 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {diagnosingMode === 'ai' ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {diagnosingMode === 'ai'
                        ? language === 'hi' ? 'AI जांच हो रही है...' : 'Running AI Diagnosis...'
                        : language === 'hi' ? 'AI और फोटो से जांच करें' : 'Diagnose with AI & Photos'}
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
              </div>

              {/* RIGHT 6 COLUMNS: Diagnostic Report Dossier & Hand-Off */}
              <div className="lg:col-span-6 lg:sticky lg:top-20">
                {!report ? (
                  <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 divide-y divide-slate-200/80 dark:divide-slate-800">
                    <div className="bg-lab-grid p-6 sm:p-7">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-950/70 px-3 py-1 font-mono-tabular text-[11px] font-semibold text-sky-700 dark:text-sky-300 ring-1 ring-sky-600/15 dark:ring-sky-400/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-pulse" aria-hidden="true" />
                        {language === 'hi' ? 'निदान रिपोर्ट डोजियर' : 'DIAGNOSTIC REPORT PREVIEW'}
                      </span>
                      <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        {language === 'hi'
                          ? 'आपकी प्लांट रिपोर्ट यहाँ दिखाई देगी'
                          : 'Your diagnostic report will appear here'}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {language === 'hi'
                          ? 'बाईं ओर कम से कम एक लक्षण चुनें या अपनी समस्या बोलें/लिखें, फिर "AI और फोटो से जांच करें" या "तुरंत नियम-आधारित जांच" दबाएं।'
                          : 'Select at least one symptom or describe your plant condition in English, Hindi, or Hinglish on the left, then run AI Diagnosis or Instant Rule Check.'}
                      </p>

                      {/* Input Readiness Pills */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {[
                          {
                            label: language === 'hi' ? 'प्लांट व वॉल्यूम' : 'Plant & Volume',
                            ready: true
                          },
                          {
                            label: language === 'hi' ? 'लक्षण या विवरण' : 'Symptoms / Notes',
                            ready: canDiagnose
                          },
                          {
                            label: language === 'hi' ? `फोटो (${photos.length}/5)` : `Photos (${photos.length}/5)`,
                            ready: photos.length > 0
                          },
                          {
                            label: language === 'hi' ? 'लैब रीडिंग' : 'Lab Readings',
                            ready: hasAnyReadings
                          }
                        ].map((item) => (
                          <span
                            key={item.label}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold ring-1 transition-colors ${
                              item.ready
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-emerald-600/20'
                                : 'bg-white/80 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 ring-slate-200 dark:ring-slate-800'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                item.ready ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                              }`}
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Live Staged Input Summary */}
                    <dl className="grid grid-cols-2 divide-x divide-slate-200/80 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <div className="px-5 py-3.5">
                        <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                          {language === 'hi' ? 'चयनित प्लांट' : 'Active Facility'}
                        </dt>
                        <dd className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {activePlantLabel}
                        </dd>
                      </div>
                      <div className="px-5 py-3.5">
                        <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                          {language === 'hi' ? 'डोज स्केल' : 'Scaling Basis'}
                        </dt>
                        <dd className="mt-0.5 font-mono-tabular text-xs font-bold text-sky-700 dark:text-sky-400 truncate">
                          {tankVolumeKL} KL · {selectedSymptomIds.length} {language === 'hi' ? 'लक्षण' : 'faults'}
                        </dd>
                      </div>
                    </dl>

                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      <div className="flex items-start gap-3.5 px-6 py-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 ring-1 ring-amber-600/15">
                          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] font-bold text-sky-700 dark:text-sky-400">01</span>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {language === 'hi' ? 'अनिवार्य सुरक्षा जांच' : 'Mandatory Safety Layer'}
                            </p>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {language === 'hi'
                              ? 'DO < 1.5 mg/L और pH 6.5–8.5 से बाहर होने पर तुरंत चेतावनी।'
                              : 'Flags DO < 1.5 mg/L, pH < 6.5 / > 8.5, and high NH3-N before dosing.'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3.5 px-6 py-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 ring-1 ring-sky-600/15">
                          <FlaskConical className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] font-bold text-sky-700 dark:text-sky-400">02</span>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {language === 'hi' ? 'KL आधारित सटीक डोज' : 'KL Volume Dose Calculator'}
                            </p>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {language === 'hi'
                              ? 'आपके टैंक वॉल्यूम के अनुसार केवल स्वीकृत सुपरवेल्ड उत्पाद डोज।'
                              : 'Scales approved Superweld formulations precisely to your aeration volume.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    data-testid="diagnosis-report"
                    className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 divide-y divide-slate-200 dark:divide-slate-800"
                  >
                    {/* Report Header & Read Aloud */}
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-4">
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
                          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                            {report.primaryDiagnosis}
                          </h2>
                        </div>

                        <button
                          type="button"
                          onClick={handleReadAloud}
                          disabled={ttsLoading}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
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
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {language === 'hi' ? 'संभावित कारण' : 'Likely Biological & Process Causes'}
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

                    {/* Recommended Superweld Products */}
                    <div>
                      <div className="flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/60 px-5 py-3.5 sm:px-7">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          {language === 'hi' ? 'सुझाए गए सुपरवेल्ड उत्पाद और डोज' : 'Recommended Superweld Products & Dosage'}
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
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Today's Operator Checks */}
                    {report.checksToday.length > 0 && (
                      <div className="p-5 sm:p-7">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {language === 'hi' ? 'आज तुरंत जांचने योग्य बातें' : 'Checks to Do Today'}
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
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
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

                    {/* Lead Capture & WhatsApp Hand-off */}
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            {language === 'hi'
                              ? 'सुपरवेल्ड तकनीकी टीम से सटीक डोज और कोटेशन पाएं'
                              : 'Send Report to Superweld Technical Team'}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {language === 'hi'
                              ? 'संजय बहल · 9818588486 · sanjay.bahl@superweld.in'
                              : 'Direct hand-off · Sanjay Bahl · 9818588486 · sanjay.bahl@superweld.in'}
                          </p>
                        </div>

                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
                        >
                          <span>{language === 'hi' ? 'व्हाट्सएप पर भेजें' : 'Send on WhatsApp'}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>

                      {submittedLeadId ? (
                        <div data-testid="lead-confirmation" className="mt-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                          <p className="font-semibold">
                            {language === 'hi'
                              ? `आपकी रिपोर्ट सफलतापूर्वक दर्ज हो गई है (Ref: ${submittedLeadId})।`
                              : `Report saved & sales team notified (Lead Ref: ${submittedLeadId}).`}
                          </p>
                          <p className="mt-1 text-xs">
                            {language === 'hi'
                              ? 'सुपरवेल्ड तकनीकी टीम को ईमेल सूचना भेज दी गई है। तुरंत चैट के लिए ऊपर "व्हाट्सएप पर भेजें" बटन दबाएं।'
                              : 'Email notification queued for sanjay.bahl@superweld.in. Tap "Send on WhatsApp" above for instant chat.'}
                          </p>
                        </div>
                      ) : (
                        <form onSubmit={handleLeadSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor="lead-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'आपका नाम *' : 'Full Name *'}
                            </label>
                            <input
                              id="lead-name"
                              type="text"
                              value={leadForm.name}
                              onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.name && <p className="mt-1 text-xs text-red-600">{leadErrors.name}</p>}
                          </div>

                          <div>
                            <label htmlFor="lead-company" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'कंपनी / सोसायटी नाम *' : 'Company / Facility *'}
                            </label>
                            <input
                              id="lead-company"
                              type="text"
                              value={leadForm.company}
                              onChange={(e) => setLeadForm((p) => ({ ...p, company: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.company && <p className="mt-1 text-xs text-red-600">{leadErrors.company}</p>}
                          </div>

                          <div>
                            <label htmlFor="lead-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Mobile / WhatsApp *'}
                            </label>
                            <input
                              id="lead-phone"
                              type="tel"
                              value={leadForm.phone}
                              onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.phone && <p className="mt-1 text-xs text-red-600">{leadErrors.phone}</p>}
                          </div>

                          <div>
                            <label htmlFor="lead-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                            </label>
                            <input
                              id="lead-email"
                              type="email"
                              value={leadForm.email}
                              onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.email && <p className="mt-1 text-xs text-red-600">{leadErrors.email}</p>}
                          </div>

                          <div className="sm:col-span-2">
                            <label htmlFor="lead-city" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                              {language === 'hi' ? 'शहर / इंडस्ट्रियल एरिया *' : 'City / Industrial Area *'}
                            </label>
                            <input
                              id="lead-city"
                              type="text"
                              value={leadForm.city}
                              onChange={(e) => setLeadForm((p) => ({ ...p, city: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                            />
                            {leadErrors.city && <p className="mt-1 text-xs text-red-600">{leadErrors.city}</p>}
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
                            <button
                              type="submit"
                              disabled={leadSubmitting}
                              className="w-full rounded-lg bg-slate-900 dark:bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-60 cursor-pointer"
                            >
                              {leadSubmitting
                                ? language === 'hi' ? 'सबमिट हो रहा है...' : 'Submitting Report...'
                                : language === 'hi' ? 'सुपरवेल्ड टीम को रिपोर्ट सबमिट करें' : 'Submit Lead & Request Technical Confirmation'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
