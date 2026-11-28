import React from 'react';
import jalguruLogo from '../assets/images/jalguru-logo.jpg';
import type { Language } from '../types/jalguru';

export type ActiveSection = 'home' | 'symptoms' | 'doctor' | 'comics' | 'products' | 'admin';

interface NavbarProps {
  language: Language;
  activeView: 'landing' | 'doctor' | 'admin';
  onNavigate: (target: ActiveSection) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ language, activeView, onNavigate }) => {
  const labels =
    language === 'hi'
      ? {
          overview: 'होम',
          doctor: 'प्लांट डॉक्टर',
          comics: 'कॉमिक स्ट्रिप्स',
          products: 'सुपरवेल्ड उत्पाद',
          admin: 'एडमिन',
          cta: 'प्लांट डॉक्टर खोलें',
          backHome: 'मुख्य पेज देखें'
        }
      : {
          overview: 'Overview',
          doctor: 'Plant Doctor',
          comics: 'Comic Strips',
          products: 'Products',
          admin: 'Admin',
          cta: 'Diagnose Plant',
          backHome: 'Back to Home'
        };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="JalGuru by Superweld — Home"
          className="flex items-center shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer dark:bg-white dark:px-2 dark:py-0.5"
        >
          <img
            src={jalguruLogo}
            alt="JalGuru — Wastewater Science & Technology by Superweld"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer ${
              activeView === 'landing' ? 'text-sky-700 dark:text-sky-400 font-semibold underline' : ''
            }`}
          >
            {labels.overview}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('doctor')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer ${
              activeView === 'doctor' ? 'text-sky-700 dark:text-sky-400 font-semibold underline' : ''
            }`}
          >
            {labels.doctor}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comics')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer"
          >
            {labels.comics}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer"
          >
            {labels.products}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(activeView === 'landing' ? 'doctor' : 'home')}
            className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer"
          >
            {activeView === 'landing' ? labels.cta : labels.backHome}
          </button>
        </div>
      </div>

      {/* Compact mobile nav row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800/80 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`whitespace-nowrap shrink-0 py-1 hover:text-slate-900 dark:hover:text-white ${
            activeView === 'landing' ? 'text-sky-700 dark:text-sky-400 font-semibold' : ''
          }`}
        >
          {labels.overview}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('doctor')}
          className={`whitespace-nowrap shrink-0 py-1 hover:text-slate-900 dark:hover:text-white ${
            activeView === 'doctor' ? 'text-sky-700 dark:text-sky-400 font-semibold' : ''
          }`}
        >
          {labels.doctor}
        </button>
        <button type="button" onClick={() => onNavigate('comics')} className="whitespace-nowrap shrink-0 py-1 hover:text-slate-900 dark:hover:text-white">
          {labels.comics}
        </button>
        <button type="button" onClick={() => onNavigate('products')} className="whitespace-nowrap shrink-0 py-1 hover:text-slate-900 dark:hover:text-white">
          {labels.products}
        </button>
      </nav>
    </header>
  );
};
