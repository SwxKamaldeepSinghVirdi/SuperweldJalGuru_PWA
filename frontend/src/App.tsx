import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, Phone, ShieldCheck } from 'lucide-react';
import superweldWordmark from './assets/images/superweld-wordmark.png';
import { SEED_KNOWLEDGE_BASE } from './data/seedKnowledgeBase';
import type { IntakeMode } from './components/AskJalGuruSection';
import { DisplayControls } from './components/DisplayControls';
import { LandingHero } from './components/LandingHero';
import { CommonProblemsShowcase, LandingConversionSection } from './components/LandingSections';
import { Navbar, type ActiveSection } from './components/Navbar';
import { PrivacyModal } from './components/PrivacyModal';
import { QueryToolForm } from './components/QueryToolForm';
import type { KnowledgeBasePayload, Language, OperatorUser, PlantType } from './types/jalguru';

const AdminPanel = lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const ComicStripSection = lazy(() =>
  import('./components/ComicStripSection').then((m) => ({ default: m.ComicStripSection }))
);
const PlantDoctor = lazy(() => import('./components/PlantDoctor').then((m) => ({ default: m.PlantDoctor })));
const ProductsCatalogue = lazy(() =>
  import('./components/ProductsCatalogue').then((m) => ({ default: m.ProductsCatalogue }))
);
const JalGuruChatbot = lazy(() =>
  import('./components/JalGuruChatbot').then((m) => ({ default: m.JalGuruChatbot }))
);
const QueryChatFrame = lazy(() =>
  import('./chat-frame/QueryChatFrame').then((m) => ({ default: m.QueryChatFrame }))
);

export type PageView = 'landing' | 'doctor' | 'admin' | 'chat' | 'query';

function resolveInitialView(): PageView {
  if (typeof window === 'undefined') return 'query';
  const params = new URLSearchParams(window.location.search);
  const queryView = params.get('view');
  const pathname = window.location.pathname.toLowerCase();
  if (queryView === 'landing' || pathname.startsWith('/overview')) return 'landing';
  // /chat/query is an alias of /query; keep it before the generic /chat check.
  if (pathname === '/chat/query' || pathname === '/chat/query/') return 'query';
  if (queryView === 'query' || pathname.startsWith('/query')) return 'query';
  if (queryView === 'chat' || pathname.startsWith('/chat')) return 'chat';
  if (queryView === 'admin' || pathname.startsWith('/admin')) return 'admin';
  if (queryView === 'doctor' || pathname.startsWith('/plant-doctor') || pathname.startsWith('/doctor')) {
    return 'doctor';
  }
  return 'query';
}

function isEmbedMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('embed') === '1';
}

/** `/chat/query` is a launcher page, not the full-page query form. */
function isChatQueryPath(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.toLowerCase();
  return pathname === '/chat/query' || pathname === '/chat/query/';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [intakeMode, setIntakeMode] = useState<IntakeMode>();
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeAnchor, setActiveAnchor] = useState(() => window.location.hash.slice(1));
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
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false);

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
    root.classList.toggle('dark', darkMode);
    root.lang = language;
  }, [darkMode, language]);

  useEffect(() => {
    document.title =
      activeView === 'admin'
        ? 'Admin Panel | Superweld Eco-Solutions'
        : 'Ask JalGuru | Superweld Eco-Solutions';
  }, [activeView]);

  useEffect(() => {
    function handlePopState() {
      setActiveAnchor(window.location.hash.slice(1));
      setIntakeMode(undefined);
      setActiveView(resolveInitialView());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (activeView === 'landing' && activeAnchor) {
      document.getElementById(activeAnchor)?.scrollIntoView({ block: 'start' });
    }
  }, [activeView, activeAnchor]);

  function navigateToView(view: PageView, anchor = '', mode?: IntakeMode) {
    setIntakeMode(mode);
    setActiveView(view);
    setActiveAnchor(anchor);
    const pathname =
      view === 'query'
        ? '/'
        : view === 'doctor'
        ? '/plant-doctor'
        : view === 'admin'
        ? '/admin'
        : '/overview';
    const target = anchor ? `${pathname}#${anchor}` : pathname;
    if (window.location.pathname + window.location.search + window.location.hash !== target) {
      window.history.pushState({}, '', target);
    }
    if (anchor && activeView === 'landing' && activeAnchor === anchor) {
      document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
    } else if (!anchor) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function handleNavigate(target: ActiveSection) {
    switch (target) {
      case 'admin':
        navigateToView(activeView === 'admin' ? 'landing' : 'admin');
        break;
      case 'query':
        if (activeView !== 'query') navigateToView('query');
        break;
      case 'doctor':
        if (activeView !== 'doctor') navigateToView('doctor');
        break;
      case 'home':
        navigateToView('landing');
        break;
      default:
        navigateToView('landing', target);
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

  // Dev/SPA fallback for /chat/query. Production serves the static
  // public/chat/query.html page, but the Vite dev server falls through to the
  // SPA because it only resolves public HTML files with an explicit extension.
  if (isChatQueryPath() && !isEmbedMode()) {
    return (
      <Suspense fallback={null}>
        <div
          className="min-h-dvh flex items-center justify-center p-6"
          style={{
            background:
              'radial-gradient(1200px 600px at 50% -10%, #dcecfb 0%, transparent 60%), linear-gradient(180deg, #eef6fd 0%, #e7f1fa 100%)'
          }}
        >
          <QueryChatFrame />
        </div>
      </Suspense>
    );
  }

  if (activeView === 'chat') {
    return (
      <Suspense fallback={<div className="p-6 text-center text-sm text-slate-500">Loading...</div>}>
        <JalGuruChatbot
          embedded
          language={language}
          problems={kb.problems}
          open
          initialMode={intakeMode}
          onOpenChange={() => {}}
          onOpenFullDoctor={() => window.open('/plant-doctor', '_blank', 'noopener,noreferrer')}
        />
      </Suspense>
    );
  }

  if (activeView === 'query' && isEmbedMode()) {
    return (
      <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#eaf5fd] text-[#0b2a52]">
        <QueryToolForm embedded />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar language={language} activeView={activeView} activeAnchor={activeAnchor} onNavigate={handleNavigate} />

      <main className="flex-1">
        <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading...</div>}>
          {activeView === 'query' ? (
          <QueryToolForm />
        ) : activeView === 'admin' ? (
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
                  <span>{language === 'hi' ? 'मुख्य पेज पर वापस जाएं' : 'Back to home'}</span>
                </button>

                <DisplayControls
                  language={language}
                  darkMode={darkMode}
                  onToggleLanguage={setLanguage}
                  onToggleTheme={() => setDarkMode((value) => !value)}
                />
              </div>
            </div>

            <PlantDoctor
              problems={kb.problems}
              language={language}
              intakeMode={intakeMode}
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
              onStartDiagnosis={(mode) => (mode ? navigateToView('doctor', '', mode) : navigateToView('query'))}
              onOpenChat={() => setChatbotOpen(true)}
              onShowIntake={() => navigateToView('landing', 'ask-jalguru')}
              onJumpToComics={() => navigateToView('landing', 'comics')}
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
              onOpenPlantDoctor={() => navigateToView('query')}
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
        </Suspense>
      </main>

      <footer className="border-t border-sky-100 bg-sky-50/60 py-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <img
              src={superweldWordmark}
              alt="Superweld Eco-Solutions"
              className="h-9 w-auto object-contain dark:rounded-lg dark:bg-white dark:px-2 dark:py-0.5"
            />
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {language === 'hi'
                ? 'STP और ETP के लिए जैविक अपशिष्ट जल उपचार सलाहकार और कॉमिक हब'
                : 'Biological Wastewater Treatment Advisor & Educational Comic Hub for STP / ETP'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-300">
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
      {activeView !== 'admin' && activeView !== 'query' && (
        <Suspense fallback={null}>
          <JalGuruChatbot
            language={language}
            problems={kb.problems}
            open={chatbotOpen}
            initialMode={intakeMode}
            onOpenChange={setChatbotOpen}
            onOpenFullDoctor={() => navigateToView('doctor')}
          />
        </Suspense>
      )}
    </div>
  );
}
