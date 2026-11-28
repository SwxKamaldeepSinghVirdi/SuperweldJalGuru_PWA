import { useEffect, useState } from 'react';
import { ArrowLeft, Mail, Moon, Phone, ShieldCheck, Sun } from 'lucide-react';
import jalguruLogo from './assets/images/jalguru-logo.jpg';
import { SEED_KNOWLEDGE_BASE } from './data/seedKnowledgeBase';
import { AdminPanel } from './components/AdminPanel';
import { ComicStripSection } from './components/ComicStripSection';
import { LandingHero } from './components/LandingHero';
import { CommonProblemsShowcase, LandingConversionSection } from './components/LandingSections';
import { Navbar, type ActiveSection } from './components/Navbar';
import { PlantDoctor } from './components/PlantDoctor';
import { PrivacyModal } from './components/PrivacyModal';
import { ProductsCatalogue } from './components/ProductsCatalogue';
import type { KnowledgeBasePayload, Language, OperatorUser, PlantType } from './types/jalguru';

export type PageView = 'landing' | 'doctor' | 'admin';

function resolveInitialView(): PageView {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  const queryView = params.get('view');
  const pathname = window.location.pathname.toLowerCase();
  if (queryView === 'admin' || pathname.startsWith('/admin')) return 'admin';
  if (queryView === 'doctor' || pathname.startsWith('/plant-doctor') || pathname.startsWith('/doctor')) {
    return 'doctor';
  }
  return 'landing';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<PageView>(resolveInitialView);

  const [kb, setKb] = useState<KnowledgeBasePayload>(() => ({
    ...SEED_KNOWLEDGE_BASE,
    comics: SEED_KNOWLEDGE_BASE.comics.map((c) => ({
      ...c,
      summary: { en: '', hi: '' },
      panels: []
    }))
  }));
  const [preselectedProblemId, setPreselectedProblemId] = useState<string | null>(null);
  const [preselectedPlantType, setPreselectedPlantType] = useState<PlantType | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(false);

  // Shared operator authentication state across Comics & Plant Doctor
  const [userToken, setUserToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<OperatorUser | null>(null);
  const [sessionAuthError, setSessionAuthError] = useState<string | null>(null);

  async function refreshKnowledgeBase(trackVisit = false, tokenOverride?: string | null) {
    const activeToken = tokenOverride !== undefined ? tokenOverride : userToken;
    try {
      const res = await fetch(`/api/kb${trackVisit ? '?trackVisit=1' : ''}`, {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : undefined
      });
      if (res.ok) {
        const data = (await res.json()) as KnowledgeBasePayload;
        if (data.problems && data.products && data.comics) {
          setKb(data);
        }
      }
    } catch {
      // Fallback gracefully if network fails
    }
  }

  function handleOperatorAuthSuccess(token: string, user: OperatorUser) {
    setUserToken(token);
    setCurrentUser(user);
    setSessionAuthError(null);
    refreshKnowledgeBase(false, token);
  }

  function handleOperatorLogout(expiredMessage?: string) {
    setUserToken(null);
    setCurrentUser(null);
    setSessionAuthError(expiredMessage || null);
    refreshKnowledgeBase(false, null);
  }

  useEffect(() => {
    refreshKnowledgeBase(true, null);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    function handlePopState() {
      setActiveView(resolveInitialView());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateToView(view: PageView, scrollTargetId?: string) {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'doctor' ? '/plant-doctor' : view === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath || window.location.search) {
        window.history.pushState({}, '', targetPath);
      }
    }
    if (scrollTargetId) {
      setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleNavigate(target: ActiveSection) {
    if (target === 'admin') {
      navigateToView(activeView === 'admin' ? 'landing' : 'admin');
      return;
    }
    if (target === 'doctor') {
      navigateToView('doctor');
      return;
    }
    if (target === 'home') {
      navigateToView('landing');
      return;
    }
    if (target === 'comics') {
      navigateToView('landing', 'comics');
      return;
    }
    if (target === 'products') {
      navigateToView('landing', 'products');
      return;
    }
    if (target === 'symptoms') {
      navigateToView('landing', 'symptoms');
    }
  }

  function handleDiagnoseProblem(problemId: string, plantType?: PlantType) {
    if (problemId) setPreselectedProblemId(problemId);
    if (plantType) setPreselectedPlantType(plantType);
    navigateToView('doctor');
  }

  function handleTryProductCalculator(plantType: PlantType) {
    setPreselectedPlantType(plantType);
    navigateToView('doctor');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar language={language} activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'admin' ? (
          <AdminPanel onKbUpdated={() => refreshKnowledgeBase(false)} />
        ) : activeView === 'doctor' ? (
          <div data-testid="plant-doctor-page" className="bg-slate-50 dark:bg-slate-950">
            {/* Dedicated Page Utility Bar (Back to Overview + EN/HI + Theme) */}
            <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => navigateToView('landing')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{language === 'hi' ? 'मुख्य पेज पर वापस जाएं' : 'Back to Landing Overview'}</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1" role="group" aria-label="Language selection">
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      aria-pressed={language === 'en'}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        language === 'en'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('hi')}
                      aria-pressed={language === 'hi'}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        language === 'hi'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      हिन्दी
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {darkMode ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{darkMode ? 'Light' : 'Dark'}</span>
                  </button>
                </div>
              </div>
            </div>

            <PlantDoctor
              problems={kb.problems}
              language={language}
              preselectedProblemId={preselectedProblemId}
              preselectedPlantType={preselectedPlantType}
              userToken={userToken}
              currentUser={currentUser}
              authError={sessionAuthError}
              onAuthSuccess={handleOperatorAuthSuccess}
              onLogout={handleOperatorLogout}
              onClearAuthError={() => setSessionAuthError(null)}
            />
          </div>
        ) : (
          <div data-testid="landing-page">
            <LandingHero
              language={language}
              darkMode={darkMode}
              onToggleLanguage={setLanguage}
              onToggleTheme={() => setDarkMode((d) => !d)}
              onStartDiagnosis={() => navigateToView('doctor')}
              onJumpToComics={() => {
                const el = document.getElementById('comics');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            <CommonProblemsShowcase
              problems={kb.problems}
              products={kb.products}
              language={language}
              onSelectProblem={handleDiagnoseProblem}
            />

            <ComicStripSection
              comics={kb.comics}
              language={language}
              userToken={userToken}
              currentUser={currentUser}
              authError={sessionAuthError}
              onAuthSuccess={handleOperatorAuthSuccess}
              onLogout={() => handleOperatorLogout()}
              onOpenPlantDoctor={() => navigateToView('doctor')}
              onDiagnoseProblem={(problemId) => handleDiagnoseProblem(problemId)}
            />

            <ProductsCatalogue
              products={kb.products}
              problems={kb.problems}
              language={language}
              onTryWithCalculator={handleTryProductCalculator}
              onDiagnoseProblem={(problemId, plantType) => handleDiagnoseProblem(problemId, plantType)}
            />

            <LandingConversionSection
              language={language}
              onStartDiagnosis={() => navigateToView('doctor')}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <img
              src={jalguruLogo}
              alt="JalGuru — Wastewater Science & Technology by Superweld"
              className="h-9 w-auto object-contain dark:rounded-lg dark:bg-white dark:px-2 dark:py-0.5"
            />
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {language === 'hi'
                ? 'STP और ETP के लिए जैविक अपशिष्ट जल उपचार सलाहकार और कॉमिक हब'
                : 'Biological Wastewater Treatment Advisor & Educational Comic Hub for STP / ETP'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-300">
            <a href="mailto:sanjay.bahl@superweld.in" className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white">
              <Mail className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
              <span>sanjay.bahl@superweld.in</span>
            </a>
            <a
              href="https://wa.me/919818588486"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span className="font-mono-tabular">+91 9818588486</span>
            </a>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 hover:underline cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
              <span>{language === 'hi' ? 'गोपनीयता / डेटा हटाएं (DPDP)' : 'Privacy & Data Deletion (DPDP)'}</span>
            </button>
          </div>
        </div>
      </footer>

      <PrivacyModal open={privacyOpen} language={language} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
