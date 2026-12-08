import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  FileAudio,
  Loader2,
  Mail,
  Mic,
  Pause,
  Phone,
  Play,
  Plus,
  Send,
  Square,
  Video,
  X,
} from 'lucide-react';
import { uploadMediaToCloudinary } from '../lib/mediaUpload';
import { QUERY_TRANSLATIONS } from '../lib/queryTranslations';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import { QueryConfirmationView } from './QueryConfirmationView';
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
      className="relative flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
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
        className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs transition-colors hover:bg-amber-600 cursor-pointer"
      >
        {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
      </button>
      <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
        <FileAudio className="h-3 w-3 text-amber-600" />
        Audio
      </span>
    </div>
  );
};

export const QueryToolForm: React.FC = () => {
  const language = 'en' as const;
  const t = QUERY_TRANSLATIONS[language];
  const dir = 'ltr';

  const [step, setStep] = useState<'compose' | 'contact'>('compose');
  const [mediaFiles, setMediaFiles] = useState<QueryMediaFile[]>([]);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingLabel, setUploadingLabel] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<QueryLeadResponse | null>(null);

  // Audio recording & media file input refs
  const WAVE_BAR_COUNT = 48;
  const [recording, setRecording] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>(() => Array(WAVE_BAR_COUNT).fill(12));
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<QueryMediaFile | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const discardRecordingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);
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
        stream.getTracks().forEach((t) => t.stop());
        cleanupAudioAnalyzer();
        if (discardRecordingRef.current) {
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type });
        await handleFileSelected(file);
      };

      // Drive live waveform bars from microphone input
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

    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    if (!cleanPhone && !cleanEmail) {
      setErrorMsg('Please enter an email address or phone/WhatsApp number.');
      return;
    }
    if (cleanPhone) {
      const digits = cleanPhone.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        setErrorMsg(t.errPhone);
        return;
      }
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
      <div className="pt-4">
        <QueryConfirmationView
          result={submittedResult}
          language={language}
          onStartNew={() => {
            setSubmittedResult(null);
            setStep('compose');
            setMediaFiles([]);
            setDescriptionText('');
            setPhone('');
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
    <div dir={dir} lang={language} className="mx-auto max-w-xl px-4 py-6">
      <div className="mb-5 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.formTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.formSubtitle}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {step === 'compose' && (
          <>
            {/* Minimalist Pill Problem & Media Composer */}
            <div className="space-y-2.5">
          <label
            htmlFor="query-text"
            className="block text-sm font-semibold text-slate-900 dark:text-white"
          >
            {t.step2Text} <span className="text-red-600">*</span>
          </label>

          {/* Hidden File Inputs (avoids native "No file chosen" text) */}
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

          {(() => {
            const attachMenu = (
              <div ref={attachMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  aria-label="Add photo, video, or audio"
                  aria-expanded={attachMenuOpen}
                  onClick={() => setAttachMenuOpen((prev) => !prev)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <Plus className="h-5 w-5" />
                </button>

                {attachMenuOpen && (
                  <div className="absolute left-0 top-11 z-20 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        setAttachMenuOpen(false);
                        photoInputRef.current?.click();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-800 transition-colors hover:bg-sky-50 hover:text-sky-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Camera className="h-4 w-4 shrink-0 text-sky-600" />
                      <span>{t.takePhoto}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachMenuOpen(false);
                        videoInputRef.current?.click();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-800 transition-colors hover:bg-indigo-50 hover:text-indigo-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Video className="h-4 w-4 shrink-0 text-indigo-600" />
                      <span>{t.uploadVideo}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachMenuOpen(false);
                        audioInputRef.current?.click();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-800 transition-colors hover:bg-amber-50 hover:text-amber-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <FileAudio className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>Upload Audio</span>
                    </button>
                  </div>
                )}
              </div>
            );

            const textareaEl = (
              <textarea
                id="query-text"
                rows={1}
                value={descriptionText}
                onChange={(e) => setDescriptionText(e.target.value)}
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
                }}
                placeholder={t.textPlaceholder}
                className="max-h-24 w-full flex-1 resize-none border-0 bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-white"
              />
            );

            const micBtn = (
              <button
                type="button"
                aria-label={t.recordVoice}
                title={t.recordVoice}
                onClick={startAudioRecording}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                <Mic className="h-5 w-5 shrink-0" />
              </button>
            );

            const recordingBar = (
              <div className="relative flex w-full items-center gap-3">
                {/* Left Cancel ('×') Button */}
                <button
                  type="button"
                  aria-label="Cancel recording"
                  title="Cancel recording"
                  onClick={cancelAudioRecording}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Center Full-Width Live Waveform */}
                <div className="flex h-7 flex-1 items-center justify-between gap-0.5 overflow-hidden px-1" aria-hidden="true">
                  {waveformBars.map((heightPct, idx) => (
                    <span
                      key={idx}
                      className="w-0.5 shrink-0 rounded-full bg-slate-500 transition-all duration-75 dark:bg-slate-400"
                      style={{ height: `${Math.max(12, heightPct)}%` }}
                    />
                  ))}
                </div>

                {/* Right Stop ('■') Button with hover/focus 'Stop recording' badge */}
                <div className="group relative shrink-0">
                  <span className="pointer-events-none absolute -top-10 right-0 whitespace-nowrap rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-slate-100 dark:text-slate-900">
                    {t.stopRecording}
                  </span>
                  <button
                    type="button"
                    aria-label={t.stopRecording}
                    title={t.stopRecording}
                    onClick={stopAudioRecording}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-900 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );

            if (!hasComposerMedia) {
              return (
                <div className="relative flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm transition-shadow focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950">
                  {recording ? (
                    recordingBar
                  ) : (
                    <>
                      {attachMenu}
                      {textareaEl}
                      {micBtn}
                    </>
                  )}
                </div>
              );
            }

            return (
              <div className="rounded-3xl border border-slate-200 bg-white shadow-sm transition-shadow focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950">
                {/* Inline Media Previews */}
                <div className="flex flex-wrap items-center gap-2.5 px-3.5 pt-3.5">
                  {mediaFiles.map((m, idx) => (
                    <div key={m.publicId} className="relative group">
                      {m.mediaKind === 'photo' && (
                        <button
                          type="button"
                          aria-label={`Preview ${m.originalName || 'photo'}`}
                          onClick={() => setPreviewMedia(m)}
                          className="block h-20 w-20 overflow-hidden rounded-2xl border border-slate-200 transition-transform hover:scale-[1.02] dark:border-slate-700 cursor-pointer"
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
                          className="relative block h-20 w-20 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 transition-transform hover:scale-[1.02] dark:border-slate-700 cursor-pointer"
                        >
                          <video
                            src={m.secureUrl}
                            muted
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            <Video className="h-3 w-3" />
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

                      <button
                        type="button"
                        aria-label="Remove attachment"
                        onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white shadow-xs transition-colors hover:bg-red-600 dark:bg-slate-700 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  {uploadPct !== null && (
                    <div
                      title={`${t.uploading} ${uploadingLabel}`}
                      className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-2xl border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300"
                    >
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="text-[11px] font-bold">{uploadPct}%</span>
                    </div>
                  )}
                </div>

                {recording ? (
                  <div className="px-2.5 pb-2.5 pt-2">
                    {recordingBar}
                  </div>
                ) : (
                  <>
                    {/* Middle Textarea */}
                    <div className="px-3.5 pt-2">
                      {textareaEl}
                    </div>

                    {/* Bottom Action Row */}
                    <div className="flex items-center justify-between px-2.5 pb-2 pt-1">
                      {attachMenu}
                      {micBtn}
                    </div>
                  </>
                )}
              </div>
            );
          })()}
            </div>

            {errorMsg && (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={uploadPct !== null || recording}
              className="min-h-12 w-full flex items-center justify-center gap-2 rounded-full bg-sky-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </>
        )}

        {step === 'contact' && (
          <>
            {/* Compact summary of Step 1 with Back button */}
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="min-w-0 flex-1 text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Your observation</p>
                {descriptionText.trim() && (
                  <p className="mt-0.5 line-clamp-2 break-words">{descriptionText.trim()}</p>
                )}
                {mediaFiles.length > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-sky-700 dark:text-sky-400">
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
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Please enter your phone/WhatsApp number or email address so our engineers can reply.
            </p>

            {/* Phone or WhatsApp */}
            <div>
              <label htmlFor="query-phone" className="block text-sm font-semibold text-slate-900 dark:text-white">
                {t.step5Phone}
              </label>
              <div className="mt-1.5 flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 shadow-sm transition-shadow focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  id="query-phone"
                  type="tel"
                  autoFocus
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="min-h-9 w-full border-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-white"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="query-email" className="block text-sm font-semibold text-slate-900 dark:text-white">
                {t.emailLabel}
              </label>
              <div className="mt-1.5 flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 shadow-sm transition-shadow focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  id="query-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="min-h-9 w-full border-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-white"
                />
              </div>
            </div>

            {/* Privacy Consent */}
            <label className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 accent-sky-600"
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
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || uploadPct !== null || recording}
              className="min-h-12 w-full flex items-center justify-center gap-2 rounded-full bg-sky-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
            </button>
          </>
        )}
      </form>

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
    </div>
  );
};
