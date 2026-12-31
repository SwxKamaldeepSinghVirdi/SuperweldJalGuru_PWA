import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  FileAudio,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mail,
  Mic,
  Pause,
  Play,
  Plus,
  Send,
  Square,
  Video,
  X,
} from 'lucide-react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { isValidPhoneNumber, type CountryCode } from 'libphonenumber-js';
import guruHero from '../assets/images/jalguru-ui/guru_hero.png';
import icoAttach from '../assets/images/jalguru-ui/ico_attach_t.png';
import icoCloud from '../assets/images/jalguru-ui/ico_cloud_t.png';
import icoImage from '../assets/images/jalguru-ui/ico_image_t.png';
import icoShield from '../assets/images/jalguru-ui/ico_shield_t.png';
import icoVideo from '../assets/images/jalguru-ui/ico_video_t.png';
import icoVoice from '../assets/images/jalguru-ui/ico_voice_t.png';
import logoDrop from '../assets/images/jalguru-ui/logo_drop.png';
import superweldPoweredLogo from '../assets/images/jalguru-ui/superweld-powered-logo.png';
import { uploadMediaToCloudinary } from '../lib/mediaUpload';
import { QUERY_TRANSLATIONS } from '../lib/queryTranslations';
import { QueryConfirmationView } from './QueryConfirmationView';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import type {
  QueryLeadResponse,
  QueryMediaFile,
} from '../types/jalguru';

const AudioPreviewTile: React.FC<{ src: string; title: string }> = ({ src, title }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      void el.play().catch(() => setPlaying(false));
    }
  }

  return (
    <div
      title={title}
      className="relative flex h-16 w-16 flex-col items-center justify-center rounded-2xl border border-[#cfe3f5] bg-white shadow-xs"
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        aria-label={playing ? 'Pause audio' : 'Play audio'}
        onClick={togglePlay}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs transition-colors hover:bg-amber-600 cursor-pointer"
      >
        {playing ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />}
      </button>
      <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#0b2a52]">
        <FileAudio className="h-2.5 w-2.5 text-amber-600" />
        Audio
      </span>
    </div>
  );
};

export interface QueryToolFormProps {
  embedded?: boolean;
}

export const QueryToolForm: React.FC<QueryToolFormProps> = ({ embedded = false }) => {
  const language = 'en' as const;
  const t = QUERY_TRANSLATIONS[language];
  const dir = 'ltr';

  const [step, setStep] = useState<'compose' | 'contact'>('compose');
  const [mediaFiles, setMediaFiles] = useState<QueryMediaFile[]>([]);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingLabel, setUploadingLabel] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<{
    iso2: CountryCode;
    dialCode: string;
    name: string;
  }>({ iso2: 'IN', dialCode: '91', name: 'India' });
  const [email, setEmail] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<QueryLeadResponse | null>(null);

  // Audio recording & media file input refs
  const WAVE_BAR_COUNT = 44;
  const [recording, setRecording] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>(() => Array(WAVE_BAR_COUNT).fill(12));
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [mediaChoice, setMediaChoice] = useState<'photo' | 'video' | null>(null);
  const [previewMedia, setPreviewMedia] = useState<QueryMediaFile | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const discardRecordingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const photoGalleryInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const videoGalleryInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const attachInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const hasComposerMedia = mediaFiles.length > 0 || uploadPct !== null;

  function cleanupAudioAnalyzer() {
    if (waveTimerRef.current !== null) {
      window.clearInterval(waveTimerRef.current);
      waveTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setWaveformBars(Array(WAVE_BAR_COUNT).fill(15));
  }

  useEffect(() => {
    return () => {
      cleanupAudioAnalyzer();
    };
  }, []);

  useEffect(() => {
    if (!previewMedia) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setPreviewMedia(null);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [previewMedia]);

  useEffect(() => {
    if (!attachMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target as Node)) {
        setAttachMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAttachMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [attachMenuOpen]);

  async function handleFileSelected(file: File) {
    setErrorMsg(null);
    setUploadingLabel(file.name);
    setUploadPct(0);
    try {
      const uploaded = await uploadMediaToCloudinary(file, setUploadPct);
      setMediaFiles((prev) => [...prev, uploaded]);
      textInputRef.current?.focus();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
      setUploadingLabel('');
    }
  }

  function stopAudioRecording() {
    if (!recorderRef.current) return;
    discardRecordingRef.current = false;
    cleanupAudioAnalyzer();
    recorderRef.current.stop();
    setRecording(false);
  }

  function cancelAudioRecording() {
    if (!recorderRef.current) return;
    discardRecordingRef.current = true;
    cleanupAudioAnalyzer();
    recorderRef.current.stop();
    setRecording(false);
  }

  async function startAudioRecording() {
    if (recording) {
      stopAudioRecording();
      return;
    }
    setErrorMsg(null);
    discardRecordingRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        cleanupAudioAnalyzer();
        if (discardRecordingRef.current) {
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type });
        await handleFileSelected(file);
      };

      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        audioCtxRef.current = ctx;
        const data = new Uint8Array(analyser.frequencyBinCount);
        waveTimerRef.current = window.setInterval(() => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((sum, v) => sum + v, 0) / (data.length || 1);
          const normalized = Math.min(100, Math.max(15, Math.round((avg / 128) * 100)));
          setWaveformBars((prev) => [...prev.slice(1), normalized]);
        }, 75);
      } catch {
        // Fallback if Web Audio API is unavailable
      }

      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setErrorMsg('Microphone permission is needed to record an audio note.');
    }
  }

  function handleNextStep() {
    setErrorMsg(null);
    if (recording) {
      setErrorMsg('Please stop your voice recording before continuing.');
      return;
    }
    if (!descriptionText.trim() && mediaFiles.length === 0) {
      setErrorMsg(t.errMediaOrText);
      return;
    }
    setStep('contact');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 'compose') {
      handleNextStep();
      return;
    }

    setErrorMsg(null);

    if (recording) {
      setErrorMsg('Please stop your voice recording before submitting.');
      return;
    }
    if (!descriptionText.trim() && mediaFiles.length === 0) {
      setErrorMsg(t.errMediaOrText);
      setStep('compose');
      return;
    }

    const rawPhone = phone.trim();
    const digits = rawPhone.replace(/\D/g, '');
    const localDigits = digits.startsWith(phoneCountry.dialCode)
      ? digits.slice(phoneCountry.dialCode.length)
      : digits;
    const hasPhone = localDigits.length > 0;
    const cleanPhone = hasPhone ? rawPhone : '';
    const cleanEmail = email.trim();
    if (!cleanPhone && !cleanEmail) {
      setErrorMsg('Please enter an email address or phone/WhatsApp number.');
      return;
    }
    if (hasPhone && !isValidPhoneNumber(cleanPhone, phoneCountry.iso2)) {
      setErrorMsg(
        `Please enter a valid phone number for ${phoneCountry.name} (+${phoneCountry.dialCode}).`,
      );
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(t.errEmail);
      return;
    }

    if (!consentGiven) {
      setErrorMsg(t.errConsent);
      return;
    }
    if (isCaptchaEnabled && !captchaToken) {
      setErrorMsg(t.errCaptcha);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/query-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          email: cleanEmail || undefined,
          descriptionText: descriptionText.trim(),
          mediaFiles,
          consentGiven,
          captchaToken: captchaToken || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || 'Could not submit your query.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
        return;
      }
      setSubmittedResult(data as QueryLeadResponse);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    return (
      <div className={embedded ? 'h-full overflow-y-auto bg-white p-3 dark:bg-slate-950' : 'pt-4'}>
        <QueryConfirmationView
          result={submittedResult}
          language={language}
          onStartNew={() => {
            setSubmittedResult(null);
            setStep('compose');
            setMediaFiles([]);
            setDescriptionText('');
            setPhone('');
            setPhoneCountry({ iso2: 'IN', dialCode: '91', name: 'India' });
            setEmail('');
            setConsentGiven(false);
            setErrorMsg(null);
            setCaptchaToken('');
            setCaptchaResetKey((k) => k + 1);
          }}
        />
      </div>
    );
  }

  return (
    <div dir={dir} lang={language} className={embedded ? 'h-full w-full flex flex-col' : 'px-3 py-5 sm:px-4 sm:py-8'}>
      <section className={embedded ? 'jg-panel jg-panel--embedded' : 'jg-panel'} aria-label="JAL GURU wastewater assistant">
        {/* Header with wave + green swoosh */}
        <header className="jg-head">
          <img className="jg-logo" src={logoDrop} alt="" />
          <div>
            <h1 className="jg-title">
              JAL <b>GURU</b>
            </h1>
            <p className="jg-tag">Ask • Share • Get Expert Help</p>
          </div>
        </header>

        {/* Guru artwork overlapping header & greeting */}
        {step === 'compose' && <img className="jg-hero" src={guruHero} alt="" />}

        <form onSubmit={handleSubmit} className="flex flex-1 min-h-0 flex-col">
          {/* Hidden file inputs */}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />
          <input
            ref={photoGalleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />
          <input
            ref={videoGalleryInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />
          <input
            ref={attachInputRef}
            type="file"
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileSelected(f);
              e.target.value = '';
            }}
          />

          {step === 'compose' && (
            <>
              <div className="jg-body">
                <div className="jg-greet">
                  <strong className="hi">Namaste! 🙏</strong>
                  <p>
                    I&apos;m <b>JAL GURU</b>, your wastewater treatment expert!
                  </p>
                  <p>What&apos;s troubling your STP, ETP today?</p>
                  <p>
                    Facing odour, foaming, poor treatment, high BOD/COD or
                    something else?
                  </p>
                  <p>Tell me what&apos;s happening. Let&apos;s solve it together!</p>
                </div>

                <div className="jg-share">
                  <h2>
                    <img src={icoCloud} alt="" />
                    Share Your Query <small>(Optional)</small>
                  </h2>
                  <div className="jg-tiles">
                    <button
                      className="jg-tile"
                      type="button"
                      onClick={() =>
                        setMediaChoice((c) => (c === 'photo' ? null : 'photo'))
                      }
                    >
                      <img src={icoImage} alt="" />
                      Upload Image
                    </button>
                    <button
                      className="jg-tile"
                      type="button"
                      onClick={() =>
                        setMediaChoice((c) => (c === 'video' ? null : 'video'))
                      }
                    >
                      <img src={icoVideo} alt="" />
                      Upload Video
                    </button>
                    <button
                      className="jg-tile"
                      type="button"
                      onClick={() => {
                        setMediaChoice(null);
                        void startAudioRecording();
                      }}
                    >
                      <img src={icoVoice} alt="" />
                      {recording ? 'Stop Mic' : 'Speak'}
                    </button>
                    <button
                      className="jg-tile"
                      type="button"
                      onClick={() => {
                        setMediaChoice(null);
                        attachInputRef.current?.click();
                      }}
                    >
                      <img src={icoAttach} alt="" />
                      Attach File
                    </button>
                  </div>
                </div>

                <div className="jg-or">Or describe your issue</div>
              </div>

              {/* Composer */}
              <div className="jg-comp pb-5">
                {hasComposerMedia && (
                  <div className="mb-2.5 flex flex-wrap items-center gap-2.5 rounded-2xl bg-white/90 px-3 py-2.5 shadow-xs">
                    {mediaFiles.map((m, idx) => (
                      <div key={m.publicId} className="relative group">
                        {m.mediaKind === 'photo' && (
                          <button
                            type="button"
                            aria-label={`Preview ${m.originalName || 'photo'}`}
                            onClick={() => setPreviewMedia(m)}
                            className="block h-16 w-16 overflow-hidden rounded-2xl border border-[#cfe3f5] transition-transform hover:scale-[1.03] cursor-pointer"
                          >
                            <img
                              src={m.webpUrl || m.secureUrl}
                              alt={m.originalName || 'Uploaded photo'}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        )}

                        {m.mediaKind === 'video' && (
                          <button
                            type="button"
                            aria-label={`Preview ${m.originalName || 'video'}`}
                            onClick={() => setPreviewMedia(m)}
                            className="relative block h-16 w-16 overflow-hidden rounded-2xl border border-[#cfe3f5] bg-slate-900 transition-transform hover:scale-[1.03] cursor-pointer"
                          >
                            <video
                              src={m.secureUrl}
                              muted
                              playsInline
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded-md bg-black/70 px-1 py-0.5 text-[9px] font-semibold text-white">
                              <Video className="h-2.5 w-2.5" />
                              Video
                            </span>
                          </button>
                        )}

                        {m.mediaKind === 'audio' && (
                          <AudioPreviewTile
                            src={m.secureUrl}
                            title={m.originalName || 'Voice Note'}
                          />
                        )}

                        {m.mediaKind === 'document' && (
                          <a
                            href={m.secureUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-16 max-w-[140px] items-center gap-2 rounded-2xl border border-[#cfe3f5] bg-[#f4f9fe] px-2.5 text-xs font-medium text-[#0b2a52] hover:bg-[#e8f3fd]"
                          >
                            <FileText className="h-5 w-5 shrink-0 text-[#0b4f9c]" />
                            <span className="truncate">
                              {m.originalName || 'Document'}
                            </span>
                          </a>
                        )}

                        <button
                          type="button"
                          aria-label="Remove attachment"
                          onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0b2a52] text-white shadow-xs transition-colors hover:bg-red-600 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}

                    {uploadPct !== null && (
                      <div
                        title={`${t.uploading} ${uploadingLabel}`}
                        className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-2xl border border-[#cfe3f5] bg-[#eaf5fd] text-[#0b4f9c]"
                      >
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-[11px] font-bold">{uploadPct}%</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="jg-row">
                  {recording ? (
                    <div className="flex w-full items-center gap-3 px-2 py-2">
                      <button
                        type="button"
                        aria-label="Cancel recording"
                        title="Cancel recording"
                        onClick={cancelAudioRecording}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#0b2a52] shadow-xs transition-colors hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      <div className="flex h-8 flex-1 items-center justify-between gap-0.5 overflow-hidden px-1" aria-hidden="true">
                        {waveformBars.map((heightPct, idx) => (
                          <span
                            key={idx}
                            className="w-0.5 shrink-0 rounded-full bg-[#0b4f9c] transition-all duration-75"
                            style={{ height: `${Math.max(12, heightPct)}%` }}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        aria-label={t.stopRecording}
                        title={t.stopRecording}
                        onClick={stopAudioRecording}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b4f9c] text-white shadow-xs transition-colors hover:bg-[#024581] cursor-pointer"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="jg-field">
                        <div ref={attachMenuRef} className="relative shrink-0">
                          <button
                            type="button"
                            aria-label="Add photo, video, or audio"
                            aria-expanded={attachMenuOpen}
                            title="Add photo, video, or audio"
                            onClick={() => setAttachMenuOpen((prev) => !prev)}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6b7f95] transition-colors hover:bg-[#eaf5fd] hover:text-[#0b4f9c] cursor-pointer"
                          >
                            <Plus className="h-5 w-5" />
                          </button>

                          {attachMenuOpen && (
                            <div className="absolute bottom-12 left-0 z-30 w-48 rounded-2xl border border-[#cfe3f5] bg-white p-1.5 shadow-lg">
                              <button
                                type="button"
                                onClick={() => {
                                  setAttachMenuOpen(false);
                                  photoInputRef.current?.click();
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0b2a52] transition-colors hover:bg-[#eaf5fd] hover:text-[#0b4f9c] cursor-pointer"
                              >
                                <Camera className="h-4 w-4 shrink-0 text-[#0267b4]" />
                                <span>Upload Image</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAttachMenuOpen(false);
                                  videoInputRef.current?.click();
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0b2a52] transition-colors hover:bg-[#eaf5fd] hover:text-[#0b4f9c] cursor-pointer"
                              >
                                <Video className="h-4 w-4 shrink-0 text-indigo-600" />
                                <span>Upload Video</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAttachMenuOpen(false);
                                  audioInputRef.current?.click();
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0b2a52] transition-colors hover:bg-[#eaf5fd] hover:text-[#0b4f9c] cursor-pointer"
                              >
                                <FileAudio className="h-4 w-4 shrink-0 text-amber-600" />
                                <span>Upload Audio</span>
                              </button>
                            </div>
                          )}
                        </div>
                        <label htmlFor="query-text" className="sr-only">
                          Your message
                        </label>
                        <input
                          ref={textInputRef}
                          id="query-text"
                          type="text"
                          value={descriptionText}
                          onChange={(e) => setDescriptionText(e.target.value)}
                          placeholder="Type your problem.."
                          maxLength={1000}
                        />
                        <button
                          type="button"
                          aria-label={t.recordVoice}
                          title={t.recordVoice}
                          onClick={startAudioRecording}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6b7f95] transition-colors hover:bg-[#eaf5fd] hover:text-[#0b4f9c] cursor-pointer"
                        >
                          <Mic className="h-5 w-5" />
                        </button>
                      </div>

                      <button
                        className="jg-send"
                        type="submit"
                        disabled={uploadPct !== null || recording}
                        aria-label="Send message"
                      >
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                          <path d="M21.7 2.3a1 1 0 0 0-1-.2L2.9 9.2a1 1 0 0 0 0 1.9l5.6 2.2 2.2 5.6a1 1 0 0 0 1.9 0l7.1-17.8a1 1 0 0 0 0-.8zM9.9 12.5l7-5.2-5.2 7z" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>

                {errorMsg && (
                  <p className="mt-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}
              </div>
            </>
          )}

          {step === 'contact' && (
            <div className="jg-body pb-5 pt-2">
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-[#d3eaf6] px-4 py-3">
                <div className="min-w-0 flex-1 text-xs text-[#0b2a52]">
                  <p className="font-bold">Your observation</p>
                  {descriptionText.trim() && (
                    <p className="mt-0.5 line-clamp-2 break-words">{descriptionText.trim()}</p>
                  )}
                  {mediaFiles.length > 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-[#0b4f9c]">
                      {mediaFiles.length} attachment{mediaFiles.length === 1 ? '' : 's'} ready
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep('compose');
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#cfe3f5] bg-white px-3 py-1 text-xs font-semibold text-[#0b4f9c] transition-colors hover:bg-[#f0f8ff] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              <p className="text-xs text-[#0b2a52]/80">
                Please enter your phone/WhatsApp number or email address so our engineers can reply.
              </p>

              <div>
                <label htmlFor="query-phone" className="block text-sm font-semibold text-[#0b2a52]">
                  {t.step5Phone}
                </label>
                <div className="jg-phone-wrap mt-1.5">
                  <PhoneInput
                    defaultCountry="in"
                    value={phone}
                    onChange={(nextPhone, meta) => {
                      setPhone(nextPhone);
                      setPhoneCountry({
                        iso2: meta.country.iso2.toUpperCase() as CountryCode,
                        dialCode: meta.country.dialCode,
                        name: meta.country.name,
                      });
                    }}
                    inputProps={{
                      id: 'query-phone',
                      autoFocus: true,
                      placeholder: 'Phone or WhatsApp number',
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="query-email" className="block text-sm font-semibold text-[#0b2a52]">
                  {t.emailLabel}
                </label>
                <div className="mt-1.5 flex items-center gap-2.5 rounded-full border border-[#cfe3f5] bg-white px-4 py-1.5 shadow-xs focus-within:border-[#0b4f9c]">
                  <Mail className="h-4 w-4 shrink-0 text-[#6b7f95]" />
                  <input
                    id="query-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="min-h-9 w-full border-0 bg-transparent text-sm text-[#0b2a52] placeholder:text-[#8a97a6] focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-[#cfe3f5] bg-white/80 px-4 py-3 text-xs leading-relaxed text-[#0b2a52] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cfe3f5] text-[#0b4f9c] accent-[#0b4f9c]"
                />
                <span>{t.consentText}</span>
              </label>

              <RecaptchaWidget
                onVerify={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken('')}
                onError={() => setCaptchaToken('')}
                resetKey={captchaResetKey}
              />

              {errorMsg && (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || uploadPct !== null || recording}
                className="min-h-12 w-full flex items-center justify-center gap-2 rounded-full bg-[#0b4f9c] px-6 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#024581] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
              </button>
            </div>
          )}
        </form>

        {/* Footer */}
        <footer className="jg-foot">
          <span className="safe">
            <img src={icoShield} alt="" />
            Your information is safe with us
          </span>
          <span className="pw">
            <span>Powered by</span>
            <img src={superweldPoweredLogo} alt="SuperWeld Eco-Solutions" />
          </span>
        </footer>
      </section>

      {/* Photo & Video Lightbox Popup */}
      {previewMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewMedia.originalName || 'Media preview'}
          onClick={() => setPreviewMedia(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setPreviewMedia(null)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {previewMedia.mediaKind === 'photo' && (
              <img
                src={previewMedia.secureUrl}
                alt={previewMedia.originalName || 'Uploaded photo'}
                className="max-h-[85vh] w-auto max-w-full object-contain"
              />
            )}

            {previewMedia.mediaKind === 'video' && (
              <video
                src={previewMedia.secureUrl}
                controls
                autoPlay
                playsInline
                className="max-h-[85vh] w-auto max-w-full"
              />
            )}
          </div>
        </div>
      )}

      {mediaChoice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            mediaChoice === 'photo' ? 'Choose photo option' : 'Choose video option'
          }
          onClick={() => setMediaChoice(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-3 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#0b4f9c]">
              {mediaChoice === 'photo' ? (
                <Camera className="h-5 w-5" />
              ) : (
                <Video className="h-5 w-5" />
              )}
            </div>

            <h3 className="mt-3 text-base font-semibold text-[#0b2a52]">
              {mediaChoice === 'photo'
                ? 'Choose Photo Option'
                : 'Choose Video Option'}
            </h3>

            <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const kind = mediaChoice;
                  setMediaChoice(null);
                  if (kind === 'photo') {
                    photoInputRef.current?.click();
                  } else {
                    videoInputRef.current?.click();
                  }
                }}
                className="flex w-full items-center justify-center gap-2 py-3.5 text-sm font-semibold text-[#0b66c3] hover:bg-slate-50 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>
                  {mediaChoice === 'photo' ? 'Take Photo' : 'Record Video'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const kind = mediaChoice;
                  setMediaChoice(null);
                  if (kind === 'photo') {
                    photoGalleryInputRef.current?.click();
                  } else {
                    videoGalleryInputRef.current?.click();
                  }
                }}
                className="flex w-full items-center justify-center gap-2 py-3.5 text-sm font-semibold text-[#0b66c3] hover:bg-slate-50 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" />
                <span>
                  {mediaChoice === 'photo' ? 'Upload Photo' : 'Upload Video'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMediaChoice(null)}
                className="flex w-full items-center justify-center py-3.5 text-sm font-medium text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
