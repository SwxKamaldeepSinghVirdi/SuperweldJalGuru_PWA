import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle,
  Loader2,
  Mic,
  Square,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { uploadMediaToCloudinary } from '../lib/mediaUpload';
import {
  QUERY_LANGUAGES,
  QUERY_TRANSLATIONS,
  type QueryLanguage,
} from '../lib/queryTranslations';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import { QueryConfirmationView } from './QueryConfirmationView';
import type {
  QueryLeadResponse,
  QueryMediaFile,
  QueryPlantType,
  QueryProblemCategory,
} from '../types/jalguru';

export const QueryToolForm: React.FC = () => {
  const [language, setLanguage] = useState<QueryLanguage>('en');
  const t = QUERY_TRANSLATIONS[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  const plantTypes: Array<{ id: QueryPlantType; label: string }> = [
    { id: 'stp', label: t.plantStp },
    { id: 'etp', label: t.plantEtp },
    { id: 'not_sure', label: t.plantNotSure },
  ];

  const problemCategories: Array<{ id: QueryProblemCategory; label: string }> = [
    { id: 'settling', label: t.probSettling },
    { id: 'foam', label: t.probFoam },
    { id: 'odour', label: t.probOdour },
    { id: 'high_cod', label: t.probHighCod },
    { id: 'other', label: t.probOther },
  ];
  const [mediaFiles, setMediaFiles] = useState<QueryMediaFile[]>([]);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingLabel, setUploadingLabel] = useState<string>('');
  const [descriptionText, setDescriptionText] = useState('');
  const [plantType, setPlantType] = useState<QueryPlantType>('not_sure');
  const [problemCategory, setProblemCategory] = useState<QueryProblemCategory | null>(null);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<QueryLeadResponse | null>(null);

  // Audio recording
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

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

  async function toggleAudioRecording() {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type });
        await handleFileSelected(file);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setErrorMsg('Microphone permission is needed to record an audio note.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setErrorMsg(t.errPhone);
      return;
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(t.errEmail);
      return;
    }
    if (!descriptionText.trim() && mediaFiles.length === 0) {
      setErrorMsg(t.errMediaOrText);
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
          phone: phone.trim(),
          email: cleanEmail || undefined,
          plantType,
          problemCategory,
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

  const langSwitcher = (
    <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Language switcher">
      {QUERY_LANGUAGES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setLanguage(item.id)}
          aria-pressed={language === item.id}
          className={`min-h-9 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
            language === item.id
              ? 'bg-sky-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  if (submittedResult) {
    return (
      <div className="pt-4">
        {langSwitcher}
        <QueryConfirmationView
          result={submittedResult}
          language={language}
          onStartNew={() => {
            setSubmittedResult(null);
            setMediaFiles([]);
            setDescriptionText('');
            setProblemCategory(null);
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
      {langSwitcher}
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
        {/* Big Upload Buttons */}
        <div className="space-y-2.5">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.step1Media}
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <label className="min-h-14 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50 px-3 py-3 text-sm font-bold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 cursor-pointer">
              <Camera className="h-5 w-5 shrink-0" />
              <span>{t.takePhoto}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileSelected(f);
                  e.target.value = '';
                }}
              />
            </label>

            <label className="min-h-14 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50 px-3 py-3 text-sm font-bold text-indigo-900 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200 cursor-pointer">
              <Video className="h-5 w-5 shrink-0" />
              <span>{t.uploadVideo}</span>
              <input
                type="file"
                accept="video/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileSelected(f);
                  e.target.value = '';
                }}
              />
            </label>

            <button
              type="button"
              onClick={toggleAudioRecording}
              className={`min-h-14 flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 text-sm font-bold cursor-pointer ${
                recording
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-dashed border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              {recording ? <Square className="h-5 w-5 shrink-0" /> : <Mic className="h-5 w-5 shrink-0" />}
              <span>{recording ? t.stopRecording : t.recordVoice}</span>
            </button>
          </div>

          {/* Upload Progress Bar */}
          {uploadPct !== null && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 dark:border-sky-900 dark:bg-sky-950/30">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-sky-900 dark:text-sky-200">
                <span className="truncate">{t.uploading} {uploadingLabel}...</span>
                <span>{uploadPct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-200 dark:bg-slate-800">
                <div
                  className="h-full bg-sky-600 transition-all duration-150"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Attached Media List */}
          {mediaFiles.length > 0 && (
            <ul className="space-y-1.5">
              {mediaFiles.map((m, idx) => (
                <li
                  key={m.publicId}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <span className="flex items-center gap-2 truncate font-medium text-slate-800 dark:text-slate-200">
                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      [{m.mediaKind.toUpperCase()}] {m.originalName || m.publicId}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Optional Text Box */}
        <div>
          <label htmlFor="query-text" className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.step2Text} <span className="font-normal text-slate-500">{t.optionalTag}</span>
          </label>
          <textarea
            id="query-text"
            rows={3}
            value={descriptionText}
            onChange={(e) => setDescriptionText(e.target.value)}
            placeholder={t.textPlaceholder}
            className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* Plant Type Quick Choice */}
        <div>
          <span className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.step3Plant}
          </span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {plantTypes.map((pt) => (
              <button
                key={pt.id}
                type="button"
                onClick={() => setPlantType(pt.id)}
                className={`min-h-12 rounded-2xl border text-sm font-bold transition-colors cursor-pointer ${
                  plantType === pt.id
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Problem Category */}
        <div>
          <span className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.step4Problem} <span className="font-normal text-slate-500">{t.optionalTag}</span>
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {problemCategories.map((cat) => {
              const active = problemCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setProblemCategory(active ? null : cat.id)}
                  className={`min-h-11 rounded-full border px-4 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mandatory Contact */}
        <div>
          <label htmlFor="query-phone" className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.step5Phone} <span className="text-red-600">*</span>
          </label>
          <input
            id="query-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 min-h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* Optional Email */}
        <div>
          <label htmlFor="query-email" className="block text-sm font-bold text-slate-900 dark:text-white">
            {t.emailLabel} <span className="font-normal text-slate-500">{t.optionalTag}</span>
          </label>
          <input
            id="query-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            className="mt-1.5 min-h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* Privacy Consent */}
        <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-sky-600"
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
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploadPct !== null}
          className="min-h-14 w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 text-base font-bold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
        </button>
      </form>
    </div>
  );
};
