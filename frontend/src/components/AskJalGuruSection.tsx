import { ArrowRight, ClipboardList, Image, MessageCircle, Mic } from 'lucide-react';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import type { Language } from '../types/jalguru';

export type IntakeMode = 'voice' | 'text' | 'photos' | 'plant';

export const INTAKE_OPTIONS = [
  {
    mode: 'voice', Icon: Mic,
    title: { en: 'Record a voice message', hi: 'वॉइस मैसेज रिकॉर्ड करें' },
    detail: { en: 'Describe the issue in your own words', hi: 'अपनी समस्या बोलकर बताएं' },
    style: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
  },
  {
    mode: 'text', Icon: MessageCircle,
    title: { en: 'Type your question', hi: 'अपना सवाल लिखें' },
    detail: { en: 'Describe what you’re seeing at the plant', hi: 'प्लांट में दिख रही समस्या बताएं' },
    style: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
  },
  {
    mode: 'photos', Icon: Image,
    title: { en: 'Upload plant photos', hi: 'प्लांट की फोटो अपलोड करें' },
    detail: { en: 'Attach up to 5 photos of your STP or ETP', hi: 'अपने STP या ETP की 5 तक फोटो जोड़ें' },
    style: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
  },
  {
    mode: 'plant', Icon: ClipboardList,
    title: { en: 'Add plant details', hi: 'प्लांट की जानकारी जोड़ें' },
    detail: { en: 'Enter plant type, tank capacity, and readings', hi: 'प्लांट का प्रकार, टैंक क्षमता और रीडिंग दर्ज करें' },
    style: 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
  }
] as const;

interface AskJalGuruSectionProps {
  language: Language;
  onOpen: (mode?: IntakeMode) => void;
  onOpenChat?: () => void;
}

export function AskJalGuruSection({ language, onOpen, onOpenChat }: AskJalGuruSectionProps) {
  const title = language === 'hi' ? 'जलगुरु से पूछें' : 'Ask JalGuru';

  return (
    <section
      id="ask-jalguru"
      aria-labelledby="ask-jalguru-title"
      tabIndex={-1}
      className="scroll-mt-[var(--navbar-height)] bg-sky-50/70 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 dark:bg-slate-900"
    >
      <div className="mx-auto grid max-w-xl gap-7 lg:max-w-[76rem] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-12">
        <div>
          <div className="flex items-center gap-4">
            <img src={jalguruAvatar} alt="" width={76} height={76} loading="lazy" className="size-16 shrink-0 rounded-full object-cover ring-4 ring-white sm:size-[76px] dark:ring-sky-900/60" />
            <h2 id="ask-jalguru-title" className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl dark:text-white">{title}</h2>
          </div>
          <p className="mt-5 max-w-md border-l-2 border-emerald-600 pl-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:border-emerald-400 dark:text-slate-200">
            <strong className="block text-slate-950 dark:text-white">{language === 'hi' ? 'नमस्ते!' : 'Namaste!'}</strong>
            {language === 'hi' ? 'अपने अपशिष्ट जल उपचार की समस्या बताएं। शुरू करने का तरीका चुनें।' : 'Tell me about your wastewater problem. Choose how you’d like to get started.'}
          </p>
        </div>

        <div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {INTAKE_OPTIONS.map(({ mode, Icon, title, detail, style }) => (
              <li key={mode}>
                <button
                  type="button"
                  onClick={() => (mode === 'text' && onOpenChat ? onOpenChat() : onOpen(mode))}
                  className={`group flex h-full w-full cursor-pointer items-start gap-3 rounded-2xl border border-current/10 px-4 py-4 lg:min-h-25 lg:p-5 text-left hover:ring-1 hover:ring-current focus-visible:outline-2 focus-visible:outline-offset-2 ${style}`}
                >
                  <Icon className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-950 dark:text-white">{title[language]}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-slate-700 sm:text-sm dark:text-slate-200">{detail[language]}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 self-center motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-5">
            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                {language === 'hi' ? 'जलगुरुजी चैट खोलें' : 'Chat with JalGuruji'}
              </button>
            )}
            <button type="button" onClick={() => onOpen()} className="inline-flex cursor-pointer items-center gap-2 rounded-sm py-2 text-sm font-semibold text-sky-800 underline underline-offset-4 hover:text-sky-950 dark:text-sky-300 dark:hover:text-white">
              {language === 'hi' ? 'पूरा फ़ॉर्म खोलें' : 'Open full intake'}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
