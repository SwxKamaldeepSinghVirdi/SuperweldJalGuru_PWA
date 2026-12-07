import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import superweldWordmark from '../assets/images/superweld-wordmark.png';
import type { Language } from '../types/jalguru';

export type ActiveSection = 'home' | 'symptoms' | 'doctor' | 'query' | 'comics' | 'products' | 'admin';

interface NavbarProps {
  language: Language;
  activeView: 'landing' | 'doctor' | 'admin' | 'query';
  activeAnchor: string;
  onNavigate: (target: ActiveSection) => void;
}

const links = [
  { target: 'home', en: 'Overview', hi: 'होम' },
  { target: 'query', en: 'JAL GURU – Ask for Help', hi: 'जलगुरु – मदद पूछें' },
  { target: 'comics', en: 'Comic Strips', hi: 'कॉमिक स्ट्रिप्स' },
  { target: 'products', en: 'Products', hi: 'सुपरवेल्ड उत्पाद' }
] as const;

export function Navbar({ language, activeView, activeAnchor, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  function navigate(target: ActiveSection) {
    setMenuOpen(false);
    onNavigate(target);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="relative mx-auto flex min-h-[calc(var(--navbar-height)-1px)] max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 py-3 sm:px-6 lg:px-8">
        <button type="button" onClick={() => navigate('home')} aria-label="Superweld Eco-Solutions — Home" className="shrink-0 cursor-pointer rounded-lg dark:bg-white dark:px-2">
          <img src={superweldWordmark} alt="" className="h-9 w-auto sm:h-11" />
        </button>

        {activeView !== 'admin' && (
          <>
            <button
              type="button"
              aria-label={language === 'hi' ? 'नेविगेशन मेन्यू' : 'Navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-slate-950 hover:bg-sky-50 dark:text-white dark:hover:bg-slate-800 md:hidden"
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>

            <nav
              id="primary-navigation"
              aria-label="Primary navigation"
              onKeyDown={(event) => {
                if (event.key === 'Escape' && menuOpen) {
                  setMenuOpen(false);
                  document.querySelector<HTMLButtonElement>('[aria-controls="primary-navigation"]')?.focus();
                }
              }}
              className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-1 pt-3 text-sm font-semibold md:flex md:w-auto md:flex-row md:gap-5 md:pt-0`}
            >
              {links.map(({ target, en, hi }) => {
                const section = target === 'home' ? '' : target === 'query' ? 'ask-jalguru' : target;
                const activePage = activeView === 'query' && target === 'query';
                const activeSection = activeView === 'landing' && section === activeAnchor;
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => navigate(target)}
                    aria-current={activePage || (activeSection && target === 'home') ? 'page' : activeSection ? 'location' : undefined}
                    className="cursor-pointer rounded-lg px-3 py-2.5 text-left text-slate-700 hover:bg-sky-50 aria-[current=page]:text-sky-800 aria-[current=location]:text-sky-800 dark:text-slate-200 dark:hover:bg-slate-800 dark:aria-[current=page]:text-sky-300 dark:aria-[current=location]:text-sky-300"
                  >
                    {language === 'hi' ? hi : en}
                  </button>
                );
              })}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
