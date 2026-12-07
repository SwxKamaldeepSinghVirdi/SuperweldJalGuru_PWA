import React, { useState } from 'react';
import { ShieldCheck, Trash2, X } from 'lucide-react';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import type { Language } from '../types/jalguru';

interface PrivacyModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ open, language, onClose }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  if (!open) return null;

  async function handleDeleteRequest(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (isCaptchaEnabled && !captchaToken) {
      setErrorMsg(
        language === 'hi'
          ? 'कृपया CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA verification.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/privacy/delete-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, phone, captchaToken: captchaToken || undefined })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || data.error || 'Could not process deletion request.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      } else {
        setStatusMsg(data.message);
        setEmail('');
        setPhone('');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      }
    } catch {
      setErrorMsg('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-sky-100 bg-white p-6 shadow-xl dark:border-sky-900/60 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h2 id="privacy-modal-title" className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? 'डेटा गोपनीयता और DPDP अनुपालन' : 'DPDP Act Privacy & Data Erasure'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            {language === 'hi'
              ? 'सुपरवेल्ड भारत के डिजिटल पर्सनल डेटा प्रोटेक्शन (DPDP) अधिनियम के अनुसार केवल आपकी सहमति से संपर्क विवरण, टैंक रीडिंग और अपलोड की गई फोटो तकनीकी सहायता के लिए संग्रहीत करता है।'
              : 'In compliance with India’s Digital Personal Data Protection (DPDP) Act, Superweld stores your contact details, plant readings, voice transcripts, and tank photos solely for technical diagnosis and sales follow-up with your explicit consent.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'hi'
              ? 'डेटा हटाने का अनुरोध करने के लिए नीचे अपना पंजीकृत ईमेल और फ़ोन नंबर दर्ज करें:'
              : 'To erase your submitted lead records immediately, enter your registered email and phone number below:'}
          </p>
        </div>

        <form onSubmit={handleDeleteRequest} className="mt-4 space-y-3">
          <div>
            <label htmlFor="dpdp-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {language === 'hi' ? 'पंजीकृत ईमेल' : 'Registered Email'}
            </label>
            <input
              id="dpdp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@company.in"
              className="mt-1 w-full rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="dpdp-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {language === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Phone Number'}
            </label>
            <input
              id="dpdp-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9818588486"
              className="mt-1 w-full rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <RecaptchaWidget
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken('')}
            onError={() => setCaptchaToken('')}
            resetKey={captchaResetKey}
          />

          {errorMsg && (
            <p className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </p>
          )}
          {statusMsg && (
            <p className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              {statusMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Processing...' : language === 'hi' ? 'डेटा हटाएं' : 'Erase My Records'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
