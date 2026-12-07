import { Moon, Sun } from 'lucide-react';
import type { Language } from '../types/jalguru';

interface DisplayControlsProps {
  language: Language;
  darkMode: boolean;
  onToggleLanguage: (language: Language) => void;
  onToggleTheme: () => void;
}

export function DisplayControls({ language, darkMode, onToggleLanguage, onToggleTheme }: DisplayControlsProps) {
  const themeLabel = language === 'hi'
    ? darkMode ? 'लाइट मोड चालू करें' : 'डार्क मोड चालू करें'
    : darkMode ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex rounded-full bg-sky-50 p-1 dark:bg-slate-800" role="group" aria-label={language === 'hi' ? 'भाषा चुनें' : 'Language selection'}>
        {(['en', 'hi'] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => onToggleLanguage(lang)}
            aria-pressed={language === lang}
            className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold aria-pressed:bg-white aria-pressed:shadow-sm dark:aria-pressed:bg-slate-700"
          >
            {lang === 'en' ? 'English' : 'हिन्दी'}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
        className="grid size-9 cursor-pointer place-items-center rounded-full border border-sky-100 text-sky-800 hover:bg-sky-50 dark:border-slate-700 dark:text-sky-300 dark:hover:bg-slate-800"
      >
        {darkMode ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
