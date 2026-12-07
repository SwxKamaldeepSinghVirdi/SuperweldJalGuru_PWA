import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MessageSquarePlus,
  Mic,
  PhoneCall,
  Send,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { uploadMediaToCloudinary } from '../lib/mediaUpload';
import { QUERY_TRANSLATIONS, type QueryLanguage } from '../lib/queryTranslations';
import type { QueryLeadResponse, QueryMediaFile } from '../types/jalguru';

interface QueryConfirmationViewProps {
  result: QueryLeadResponse;
  language: QueryLanguage;
  onStartNew: () => void;
}

export const QueryConfirmationView: React.FC<QueryConfirmationViewProps> = ({
  result,
  language,
  onStartNew,
}) => {
  const { leadId, replyToken, confirmation, troubleshootingReply } = result;
  const t = QUERY_TRANSLATIONS[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  // Optional post-submit extras
  const [name, setName] = useState('');
  const [plantSize, setPlantSize] = useState('');
  const [location, setLocation] = useState('');
  const [industry, setIndustry] = useState('');
  const [extrasSaved, setExtrasSaved] = useState(false);
  const [extrasSaving, setExtrasSaving] = useState(false);

  // Expert actions
  const [callRequested, setCallRequested] = useState(false);
  const [callLoading, setCallLoading] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [expertMsg, setExpertMsg] = useState('');
  const [expertMedia, setExpertMedia] = useState<QueryMediaFile[]>([]);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [msgSending, setMsgSending] = useState(false);
  const [msgSentCount, setMsgSentCount] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);

  // Voice recording for "Ask an expert"
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function handleSaveExtras(e: React.FormEvent) {
    e.preventDefault();
    setExtrasSaving(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/query-leads/${leadId}/extras`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${replyToken}`,
        },
        body: JSON.stringify({ name, plantSize, location, industry }),
      });
      if (!res.ok) throw new Error('Could not save optional details.');
      setExtrasSaved(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save details.');
    } finally {
      setExtrasSaving(false);
    }
  }

  async function handleRequestCall() {
    if (callRequested || callLoading) return;
    setCallLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/query-leads/${leadId}/expert-call`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${replyToken}` },
      });
      if (!res.ok) throw new Error('Could not request expert call.');
      setCallRequested(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to request expert call.');
    } finally {
      setCallLoading(false);
    }
  }

  async function handleExpertFile(file: File) {
    setActionError(null);
    setUploadPct(0);
    try {
      const uploaded = await uploadMediaToCloudinary(file, setUploadPct);
      setExpertMedia((prev) => [...prev, uploaded]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
    }
  }

  async function toggleExpertVoice() {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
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
        const file = new File([blob], `expert-voice-${Date.now()}.webm`, { type: blob.type });
        await handleExpertFile(file);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setActionError('Microphone permission denied or unavailable.');
    }
  }

  async function handleSendExpertMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!expertMsg.trim() && expertMedia.length === 0) return;
    setMsgSending(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/query-leads/${leadId}/expert-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${replyToken}`,
        },
        body: JSON.stringify({ message: expertMsg, mediaFiles: expertMedia }),
      });
      if (!res.ok) throw new Error('Could not send follow-up message.');
      setExpertMsg('');
      setExpertMedia([]);
      setMsgSentCount((c) => c + 1);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setMsgSending(false);
    }
  }

  return (
    <div dir={dir} lang={language} className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      {/* Warm Confirmation */}
      <section className="rounded-3xl border border-emerald-200 bg-emerald-50/80 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t.confirmTitle}
            </h1>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {t.confirmMessage}
            </p>
          </div>
        </div>

        {confirmation.teasers.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-emerald-200/80 pt-4 dark:border-emerald-900/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
              {t.teasersHeading}
            </p>
            <ul className="space-y-1.5">
              {[
                t.teaserSettling,
                t.teaserFoam,
                t.teaserOdour,
              ].map((label, i) => (
                <li key={i}>
                  <a
                    href="#troubleshooting-reply"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-300"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Optional Post-Submit Extras (never blocks submission) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {t.extrasHeading}
        </h2>
        {extrasSaved ? (
          <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {t.extrasSaved}
          </p>
        ) : (
          <form onSubmit={handleSaveExtras} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={plantSize}
              onChange={(e) => setPlantSize(e.target.value)}
              placeholder={t.sizePlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t.locationPlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder={t.industryPlaceholder}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={extrasSaving}
                className="min-h-12 w-full rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                {extrasSaving ? t.savingBtn : t.saveExtrasBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Human-Written Troubleshooting Reply & Case Studies */}
      <section
        id="troubleshooting-reply"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        <div>
          <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
            {troubleshootingReply.matched ? t.matchedGuide : t.featuredCases}
          </span>
          <h2 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            {troubleshootingReply.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {troubleshootingReply.explanation}
          </p>
        </div>

        {troubleshootingReply.videoUrl && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <video
              src={troubleshootingReply.videoUrl}
              controls
              playsInline
              className="w-full max-h-72 bg-black"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {troubleshootingReply.caseStudies.map((cs) => (
            <article
              key={cs.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-3"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                {cs.plantType}
              </p>
              <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                <p><strong>{t.problemLabel}</strong> {cs.problem}</p>
                <p><strong>{t.foundLabel}</strong> {cs.whatWeFound}</p>
                <p><strong>{t.resultLabel}</strong> {cs.result}</p>
              </div>
              {(cs.beforePhotoUrl || cs.afterPhotoUrl) && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {cs.beforePhotoUrl && (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-slate-500">{t.beforeLabel}</p>
                      <img
                        src={cs.beforePhotoUrl}
                        alt={t.beforeLabel}
                        className="h-28 w-full rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                      />
                    </div>
                  )}
                  {cs.afterPhotoUrl && (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{t.afterLabel}</p>
                      <img
                        src={cs.afterPhotoUrl}
                        alt={t.afterLabel}
                        className="h-28 w-full rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                      />
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Expert Action Buttons */}
        {actionError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {actionError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleRequestCall}
            disabled={callRequested || callLoading}
            className={`min-h-14 flex items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold transition-colors cursor-pointer ${
              callRequested
                ? 'bg-emerald-600 text-white'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            <PhoneCall className="h-5 w-5" />
            <span>
              {callRequested
                ? t.callRequestedBtn
                : callLoading
                ? t.submittingBtn
                : t.getCallBtn}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAskOpen((v) => !v)}
            className="min-h-14 flex items-center justify-center gap-2 rounded-2xl border-2 border-sky-600 px-4 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-950/40 cursor-pointer"
          >
            <MessageSquarePlus className="h-5 w-5" />
            <span>{t.askExpertBtn}</span>
          </button>
        </div>

        {askOpen && (
          <form
            onSubmit={handleSendExpertMessage}
            className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/20 space-y-3"
          >
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.askExpertHint}
            </p>
            <textarea
              rows={3}
              value={expertMsg}
              onChange={(e) => setExpertMsg(e.target.value)}
              placeholder={t.askExpertPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleExpertVoice}
                className={`min-h-11 inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                  recording
                    ? 'bg-red-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{recording ? t.stopRecording : t.recordVoice}</span>
              </button>

              <label className="min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer">
                <Camera className="h-4 w-4" />
                <span>{t.addPhotoBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleExpertFile(f);
                    e.target.value = '';
                  }}
                />
              </label>

              {uploadPct !== null && (
                <span className="text-xs font-medium text-sky-700 dark:text-sky-300">
                  {t.uploading} {uploadPct}%...
                </span>
              )}
            </div>

            {expertMedia.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {expertMedia.map((m, idx) => (
                  <span
                    key={m.publicId}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs border border-slate-200 dark:bg-slate-900 dark:border-slate-700"
                  >
                    <span>{m.originalName || m.mediaKind}</span>
                    <button
                      type="button"
                      onClick={() => setExpertMedia((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={msgSending || uploadPct !== null}
              className="min-h-12 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-bold text-white hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{msgSending ? t.submittingBtn : t.sendExpertBtn}</span>
            </button>

            {msgSentCount > 0 && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                ({msgSentCount}) ✓
              </p>
            )}
          </form>
        )}
      </section>

      <div className="text-center">
        <button
          type="button"
          onClick={onStartNew}
          className="text-sm font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
        >
          {t.submitAnother}
        </button>
      </div>
    </div>
  );
};
