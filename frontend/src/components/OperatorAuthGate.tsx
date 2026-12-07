import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { normalizePhone, validatePhoneSignup } from '../lib/diagnostics';
import { isCaptchaEnabled, RecaptchaWidget } from './RecaptchaWidget';
import type { Language, OperatorUser } from '../types/jalguru';

interface OperatorAuthGateProps {
  language: Language;
  idPrefix?: string;
  externalError?: string | null;
  submitLabel?: { en: string; hi: string };
  onAuthSuccess: (token: string, user: OperatorUser) => void;
}

export const OperatorAuthGate: React.FC<OperatorAuthGateProps> = ({
  language,
  idPrefix = 'signup',
  externalError = null,
  submitLabel,
  onAuthSuccess
}) => {
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [authStep, setAuthStep] = useState<'details' | 'otp'>('details');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupCompany, setSignupCompany] = useState('');
  const [signupCity, setSignupCity] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupConsent, setSignupConsent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const displayError = authError || externalError;

  async function handleRequestOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setAuthError(null);
    setOtpMessage(null);

    const validation = validatePhoneSignup({
      mode: authMode,
      phone: signupPhone,
      name: signupName,
      company: signupCompany,
      city: signupCity,
      consentGiven: signupConsent
    });
    if (!validation.valid) {
      setAuthError(Object.values(validation.errors)[0] || 'Please check your signup details.');
      return;
    }

    if (isCaptchaEnabled && !captchaToken) {
      setAuthError(
        language === 'hi'
          ? 'कृपया आगे बढ़ने से पहले CAPTCHA सत्यापन पूरा करें।'
          : 'Please complete the CAPTCHA verification before requesting an OTP.'
      );
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: authMode,
          phone: signupPhone,
          name: signupName,
          company: signupCompany,
          city: signupCity,
          consentGiven: signupConsent,
          captchaToken: captchaToken || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.detail || data.error || 'Could not send OTP.');
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
      } else {
        setCaptchaToken('');
        setCaptchaResetKey((k) => k + 1);
        setAuthStep('otp');
        setOtpMessage(
          language === 'hi'
            ? `+91 ${data.phone} पर OTP भेजा गया। सक्रिय OTP: 1234`
            : `${data.message || `OTP sent to +91 ${data.phone}.`} Active OTP: 1234`
        );
      }
    } catch {
      setAuthError('Network error while requesting OTP.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!otpInput.trim()) {
      setAuthError(
        language === 'hi'
          ? 'कृपया 4-अंकीय OTP (1234) दर्ज करें।'
          : 'Please enter the 4-digit OTP (1234).'
      );
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: authMode,
          phone: signupPhone,
          otp: otpInput,
          name: signupName,
          company: signupCompany,
          city: signupCity,
          email: signupEmail,
          consentGiven: signupConsent
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'OTP verification failed.');
      } else {
        setAuthStep('details');
        setOtpInput('');
        setOtpMessage(null);
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setAuthError('Network error while verifying OTP.');
    } finally {
      setAuthLoading(false);
    }
  }

  const verifyButtonText = authLoading
    ? language === 'hi'
      ? 'सत्यापित हो रहा है...'
      : 'Verifying OTP...'
    : submitLabel
    ? submitLabel[language]
    : language === 'hi'
    ? 'सत्यापित करें और आगे बढ़ें'
    : 'Verify and continue';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex max-w-full flex-wrap items-center gap-1 rounded-2xl bg-sky-50 p-1 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setAuthStep('details');
              setAuthError(null);
              setOtpMessage(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              authMode === 'signup'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'hi' ? 'खाता बनाएँ' : 'Create an account'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setAuthStep('details');
              setAuthError(null);
              setOtpMessage(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              authMode === 'login'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'hi' ? 'साइन इन करें' : 'Sign in'}
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
          <span>{language === 'hi' ? 'DPDP सुरक्षित' : 'DPDP Protected'}</span>
        </span>
      </div>

      {displayError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-xs font-medium text-red-800 dark:text-red-200"
        >
          {displayError}
        </div>
      )}

      {otpMessage && (
        <div className="mt-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-medium text-emerald-900 dark:text-emerald-200">
          {otpMessage}
        </div>
      )}

      {authStep === 'details' ? (
        <form onSubmit={handleRequestOtp} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className={authMode === 'login' ? 'sm:col-span-2' : ''}>
            <label htmlFor={`${idPrefix}-phone`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {language === 'hi' ? 'मोबाइल नंबर (10 अंक) *' : 'Mobile Number (10 digits) *'}
            </label>
            <div className="mt-1.5 flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus-within:border-sky-600">
              <span className="flex items-center border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
                +91
              </span>
              <input
                id={`${idPrefix}-phone`}
                type="tel"
                required
                placeholder="9811442200"
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
                className="w-full bg-transparent px-3 py-2.5 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {authMode === 'signup' && (
            <>
              <div>
                <label htmlFor={`${idPrefix}-name`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === 'hi' ? 'आपका नाम *' : 'Full Name *'}
                </label>
                <input
                  id={`${idPrefix}-name`}
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'उदाहरण: राजेश वर्मा' : 'e.g., Rajesh Verma'}
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor={`${idPrefix}-company`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === 'hi' ? 'प्लांट / कंपनी / सोसायटी *' : 'Plant / Company / Society *'}
                </label>
                <input
                  id={`${idPrefix}-company`}
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'उदाहरण: ग्रीन वैली STP' : 'e.g., Green Valley STP'}
                  value={signupCompany}
                  onChange={(e) => setSignupCompany(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor={`${idPrefix}-city`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === 'hi' ? 'शहर / इंडस्ट्रियल एरिया *' : 'City / Industrial Area *'}
                </label>
                <input
                  id={`${idPrefix}-city`}
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'उदाहरण: मानेसर / नोएडा' : 'e.g., Gurugram / Noida'}
                  value={signupCity}
                  onChange={(e) => setSignupCity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`${idPrefix}-email`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {language === 'hi' ? 'ईमेल पता (वैकल्पिक)' : 'Work Email (optional)'}
                </label>
                <input
                  id={`${idPrefix}-email`}
                  type="email"
                  placeholder="operator@facility.in"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    id={`${idPrefix}-consent`}
                    type="checkbox"
                    checked={signupConsent}
                    onChange={(e) => setSignupConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300"
                  />
                  <span className="leading-relaxed">
                    {language === 'hi'
                      ? 'मैं भारत के DPDP अधिनियम के तहत जलगुरु व कॉमिक सेवाओं और सुपरवेल्ड तकनीकी फॉलो-अप के लिए अपना मोबाइल नंबर व विवरण सुरक्षित रखने की सहमति देता/देती हूं।'
                      : 'I consent under India’s DPDP Act for Superweld to store my account and diagnostic details for Ask JalGuru, comic access, and technical follow-up.'}
                  </span>
                </label>
              </div>
            </>
          )}

          <div className="sm:col-span-2 pt-1 space-y-3">
            <RecaptchaWidget
              onVerify={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken('')}
              onError={() => setCaptchaToken('')}
              resetKey={captchaResetKey}
            />
            <button
              type="submit"
              disabled={authLoading || (isCaptchaEnabled && !captchaToken)}
              className="brand-button inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <span>
                {authLoading
                  ? language === 'hi'
                    ? 'OTP भेजा जा रहा है...'
                    : 'Sending OTP...'
                  : language === 'hi'
                  ? 'मोबाइल OTP प्राप्त करें'
                  : 'Send OTP to Mobile'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs">
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
              +91 {normalizePhone(signupPhone)}
            </span>
            <button
              type="button"
              onClick={() => {
                setAuthStep('details');
                setAuthError(null);
                setOtpInput('');
              }}
              className="font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {language === 'hi' ? 'नंबर बदलें' : 'Change Number'}
            </button>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-otp`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {language === 'hi' ? '4-अंकीय OTP दर्ज करें *' : 'Enter 4-Digit OTP *'}
            </label>
            <input
              id={`${idPrefix}-otp`}
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              placeholder="1234"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-xl font-mono-tabular tracking-[0.35em] text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {language === 'hi'
                ? 'सत्यापन के लिए 4-अंकीय OTP (1234) दर्ज करें।'
                : 'Enter active 4-digit OTP (1234) to verify your mobile number.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={authLoading}
              className="brand-button inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <span>{verifyButtonText}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => handleRequestOtp()}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {language === 'hi' ? 'OTP फिर भेजें' : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
