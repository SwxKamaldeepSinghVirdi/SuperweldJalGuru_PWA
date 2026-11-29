import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Layers,
  Lock,
  LogOut,
  ShieldCheck,
  UserCheck,
  Volume2,
  VolumeX
} from 'lucide-react';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import jalguruHero from '../assets/images/jalguru-hero.webp';
import superweldWordmark from '../assets/images/superweld-wordmark.png';
import { OperatorAuthGate } from './OperatorAuthGate';
import type { ComicPanel, ComicStrip, Language, OperatorUser } from '../types/jalguru';

interface ComicStripSectionProps {
  comics: ComicStrip[];
  language: Language;
  userToken: string | null;
  currentUser: OperatorUser | null;
  authError?: string | null;
  onAuthSuccess: (token: string, user: OperatorUser) => void;
  onLogout: () => void;
  onOpenPlantDoctor: () => void;
  onDiagnoseProblem: (problemId: string) => void;
}

const STORY_BEATS = [
  { label: { en: 'Site symptom', hi: 'साइट लक्षण' }, color: 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/55 dark:text-indigo-100' },
  { label: { en: 'JalGuru explains', hi: 'जलगुरु समझाते हैं' }, color: 'bg-sky-50 text-sky-900 dark:bg-sky-950/55 dark:text-sky-100' },
  { label: { en: 'Safety check', hi: 'सुरक्षा जाँच' }, color: 'bg-amber-50 text-amber-900 dark:bg-amber-950/55 dark:text-amber-100' },
  { label: { en: 'Superweld guidance', hi: 'सुपरवेल्ड की सलाह' }, color: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/55 dark:text-emerald-100' }
] as const;

const comicArt = import.meta.glob<string>('/src/assets/images/comic_*.jpg', { eager: true, query: '?url', import: 'default' });

function StoryPortrait({ index, isJalGuru }: { index: number; isJalGuru: boolean }) {
  if (isJalGuru) {
    return <img src={jalguruAvatar} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full object-cover" />;
  }
  if (index === 3) {
    return <img src={superweldWordmark} alt="Superweld Eco-Solutions" width={231} height={63} loading="lazy" className="h-6 w-auto max-w-24 shrink-0 rounded-md bg-white px-1 object-contain" />;
  }
  const Icon = index === 2 ? ShieldCheck : CircleUserRound;
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/80 dark:bg-slate-950/60">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

function comicImageClass(url: string): string {
  if (url.includes('comic_clean_startup')) {
    return 'h-full w-full object-cover object-bottom scale-[1.18] origin-bottom';
  }
  return 'h-full w-full object-cover scale-[1.04]';
}

export const ComicStripSection: React.FC<ComicStripSectionProps> = ({
  comics,
  language,
  userToken,
  currentUser,
  authError,
  onAuthSuccess,
  onLogout,
  onOpenPlantDoctor,
  onDiagnoseProblem
}) => {
  const [selectedId, setSelectedId] = useState<string>(comics[0]?.id || '');
  const [viewAll, setViewAll] = useState<boolean>(false);
  const [gateEpisodeId, setGateEpisodeId] = useState<string>();
  const [activePanelIdx, setActivePanelIdx] = useState<number>(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const isUnlocked = Boolean(userToken && currentUser);

  const activeIndex = Math.max(
    0,
    comics.findIndex((c) => c.id === selectedId)
  );
  const activeComic = comics[activeIndex] || comics[0];

  useEffect(() => {
    setActivePanelIdx(0);
  }, [selectedId]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, [selectedId, language]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!activeComic) {
    return null;
  }

  function markImageFailed(url: string) {
    setFailedImages((prev) => ({ ...prev, [url]: true }));
  }

  function toggleListenComic(comic: ComicStrip) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (speakingId === comic.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const script = [
      `${language === 'hi' ? 'एपिसोड' : 'Episode'} ${comic.episodeNumber}: ${comic.title[language]}`,
      comic.summary[language],
      ...comic.panels.map(
        (p, i) =>
          `${language === 'hi' ? 'पैनल' : 'Panel'} ${i + 1}, ${p.speaker[language]}: ${p.caption[language]}. ${p.tip[language]}`
      )
    ].join('. ');

    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(comic.id);
    window.speechSynthesis.speak(utter);
  }

  function renderCoverArtwork(comic: ComicStrip) {
    const imageUrl = comicArt[comic.imageUrl] ?? comic.imageUrl;
    return (
      <>
        {imageUrl && !failedImages[imageUrl] && (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => markImageFailed(imageUrl)}
            className={`absolute inset-0 opacity-70 ${comicImageClass(imageUrl)}`}
          />
        )}
        <div className="absolute inset-0 bg-linear-to-r from-sky-950/70 via-sky-950/20 to-transparent" />
        <img
          src={jalguruHero}
          alt={language === 'hi' ? 'प्लांट में जलगुरु' : 'JalGuru at the treatment plant'}
          width={403}
          height={462}
          loading="lazy"
          className="absolute bottom-0 left-[6%] h-[96%] w-auto max-w-[60%] object-contain object-bottom drop-shadow-lg"
        />
      </>
    );
  }

  function renderEpisodeStrip(comic: ComicStrip) {
    const isPlayingThis = speakingId === comic.id;

    return (
      <article
        key={comic.id}
        data-testid={`comic-episode-${comic.episodeNumber}`}
        className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm dark:border-sky-900/60 dark:bg-slate-950"
      >
        {/* Top Two-Column Story Spread (Edge-to-edge Artwork + Editorial Brief) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Left 5 Columns: Full-Bleed Comic Cover Scene */}
          <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[285px] overflow-hidden bg-sky-950">
            {renderCoverArtwork(comic)}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-5 pt-12 pb-4 text-white">
              <p className="text-xs font-semibold text-sky-100">
                {language === 'hi' ? `एपिसोड 0${comic.episodeNumber}` : `Episode 0${comic.episodeNumber}`}
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{comic.topicTag[language]}</span>
              </p>
            </div>
          </div>

          {/* Right 7 Columns: Story Premise, 4-Beat Sequence & Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-7 bg-white dark:bg-slate-900">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span className="font-mono-tabular font-semibold text-sky-700 dark:text-sky-400">
                  {language === 'hi' ? `एपिसोड 0${comic.episodeNumber}` : `Episode 0${comic.episodeNumber}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{comic.topicTag[language]}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {comic.panels.length} {language === 'hi' ? 'पैनल' : 'Panels'}
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl text-balance">
                {comic.title[language]}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {comic.summary[language]}
              </p>

              {!viewAll && (
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={language === 'hi' ? 'कहानी के हिस्से' : 'Story panels'}>
                  {comic.panels.map((_, bIdx) => (
                    <button
                      key={bIdx}
                      type="button"
                      aria-pressed={activePanelIdx === bIdx}
                      aria-controls={`comic-${comic.episodeNumber}-panel-${bIdx + 1}`}
                      onClick={() => {
                        setActivePanelIdx(bIdx);
                        document.getElementById(`comic-${comic.episodeNumber}-panel-${bIdx + 1}`)?.scrollIntoView({ block: 'nearest' });
                      }}
                      className={`cursor-pointer rounded-xl px-3 py-2 text-left text-xs font-semibold hover:ring-1 hover:ring-current aria-pressed:ring-1 aria-pressed:ring-current ${STORY_BEATS[bIdx]?.color ?? 'bg-slate-50 text-slate-800 dark:bg-slate-800 dark:text-slate-200'}`}
                    >
                      {STORY_BEATS[bIdx]?.label[language] ?? `${language === 'hi' ? 'पैनल' : 'Panel'} ${bIdx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                  <button
                    type="button"
                    onClick={() => toggleListenComic(comic)}
                    className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 dark:border-sky-900 dark:bg-sky-950 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlayingThis ? <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>
                      {isPlayingThis
                        ? language === 'hi' ? 'ऑडियो रोकें' : 'Stop Story Audio'
                        : language === 'hi' ? 'कहानी सुनें' : 'Listen to Comic'}
                    </span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDiagnoseProblem(comic.relatedProblemId)}
                className="brand-button inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>{language === 'hi' ? 'जलगुरु से निदान पूछें' : 'Diagnose with JalGuru'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <ol className="grid gap-3 border-t border-sky-100 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-4 dark:border-sky-900/60">
          {comic.panels.map((panel: ComicPanel, idx: number) => {
            const mark = STORY_BEATS[idx];
            const isJalGuru = /^jalguru(?: advisor)?$/i.test(panel.speaker.en);
            const isHighlighted = !viewAll && activePanelIdx === idx;
            return (
              <li
                key={idx}
                id={`comic-${comic.episodeNumber}-panel-${idx + 1}`}
                className={`flex scroll-mt-[calc(var(--navbar-height)+1rem)] flex-col rounded-2xl border border-current/10 p-4 ${mark?.color ?? 'bg-slate-50 text-slate-800 dark:bg-slate-800 dark:text-slate-200'} ${isHighlighted ? 'ring-1 ring-inset ring-current' : ''}`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <StoryPortrait index={idx} isJalGuru={isJalGuru} />
                  <div>
                    <p className="text-xs font-semibold">{mark?.label[language] ?? `${language === 'hi' ? 'पैनल' : 'Panel'} ${idx + 1}`}</p>
                    <p className="text-sm font-bold text-slate-950 dark:text-white">
                      {isJalGuru
                        ? language === 'hi' ? 'जलगुरु' : 'JalGuru'
                        : panel.speaker[language]}
                    </p>
                  </div>
                </div>
                <p className="mb-4 mt-3 flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">“{panel.caption[language]}”</p>
                {idx === 3 && isJalGuru && (
                  <img src={superweldWordmark} alt="Superweld Eco-Solutions" width={231} height={63} loading="lazy" className="mb-2 h-6 w-auto self-start rounded-md bg-white px-1 object-contain" />
                )}
                {panel.tip[language] && (
                  <p className="rounded-xl bg-white/75 p-3 text-xs font-semibold leading-relaxed dark:bg-slate-950/55">
                    {panel.tip[language]}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </article>
    );
  }

  const previewComic = comics.find((comic) => comic.id === gateEpisodeId) ?? comics[0];

  return (
    <section
      id="comics"
      aria-labelledby="jal-comics-title"
      className="scroll-mt-[var(--navbar-height)] border-t border-slate-200 dark:border-slate-800 bg-sky-50/60 dark:bg-slate-900 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-2xl items-start gap-4">
            <img src={jalguruAvatar} alt="" width={64} height={64} loading="lazy" className="size-14 shrink-0 rounded-full object-cover ring-4 ring-white sm:size-16 dark:ring-sky-900/60" />
            <div>
              <h2 id="jal-comics-title" className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                {language === 'hi' ? 'जलगुरु की कॉमिक्स' : 'JalGuru’s plant comics'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {language === 'hi'
                  ? 'प्लांट की समस्याओं की जाँच में जलगुरु का साथ दें। उनके साथ संकेतों को समझें और जानें कि आगे क्या जाँचना है।'
                  : 'Join JalGuru as he investigates treatment plant problems, follows the clues, and helps operators decide what to check next.'}
              </p>
            </div>
          </div>

          {isUnlocked ? (
            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end shrink-0">
              {!viewAll && (
                <div
                  className="inline-flex items-center rounded-full border border-sky-200 bg-white dark:border-sky-900 dark:bg-slate-950 p-0.5"
                  role="group"
                  aria-label={language === 'hi' ? 'एपिसोड बदलें' : 'Episode navigation'}
                >
                  <button
                    type="button"
                    aria-label={language === 'hi' ? 'पिछला एपिसोड' : 'Previous episode'}
                    disabled={activeIndex === 0}
                    onClick={() => setSelectedId(comics[Math.max(0, activeIndex - 1)].id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="px-3 font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {activeIndex + 1} / {comics.length}
                  </span>
                  <button
                    type="button"
                    aria-label={language === 'hi' ? 'अगला एपिसोड' : 'Next episode'}
                    disabled={activeIndex >= comics.length - 1}
                    onClick={() => setSelectedId(comics[Math.min(comics.length - 1, activeIndex + 1)].id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setViewAll((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white dark:border-sky-900 dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {viewAll
                    ? language === 'hi' ? 'एक एपिसोड रीडर देखें' : 'Single Episode Reader'
                    : language === 'hi' ? `सभी ${comics.length} एपिसोड साथ पढ़ें` : `Read All ${comics.length} Episodes`}
                </span>
              </button>
            </div>
          ) : null}
        </div>

        {!isUnlocked ? (
          <div
            data-testid="comics-signin-gate"
            className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start"
          >
            <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm dark:border-sky-900/60 dark:bg-slate-950">
              <div className="relative h-48 overflow-hidden bg-sky-950 sm:h-56">
                {renderCoverArtwork(previewComic)}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent px-5 pb-4 pt-10 text-white">
                  <p className="text-xs font-semibold text-sky-200">{language === 'hi' ? 'एपिसोड की झलक' : 'Episode preview'}</p>
                  <h3 className="mt-0.5 text-xl font-bold">{previewComic.title[language]}</h3>
                </div>
              </div>

              <ol className="space-y-1 p-3">
                {comics.map((ep, index) => (
                  <li key={ep.id}>
                    <button
                      type="button"
                      aria-pressed={ep.id === previewComic.id}
                      onClick={() => setGateEpisodeId(ep.id)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-sky-50 aria-pressed:bg-sky-100/80 dark:hover:bg-sky-950/60 dark:aria-pressed:bg-sky-950"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sky-50 text-xs font-bold text-sky-800 dark:bg-slate-900 dark:text-sky-200">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-950 dark:text-white">{ep.title[language]}</span>
                        <span className="block text-xs text-slate-600 dark:text-slate-300">{ep.topicTag[language]}</span>
                      </span>
                      <Lock className="size-3.5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7 dark:border-sky-900/60 dark:bg-slate-950">
              <div className="mb-5 flex items-start gap-3 rounded-2xl bg-sky-50 p-4 dark:bg-sky-950/60">
                <img src={jalguruAvatar} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-full object-cover" />
                <div>
                  <h3 className="text-xl font-bold text-slate-950 dark:text-white">{language === 'hi' ? 'कॉमिक्स पढ़ने के लिए साइन इन करें' : 'Sign in to read the comics'}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {language === 'hi' ? 'अपना मोबाइल नंबर सत्यापित करें। उसी साइन-इन से आप जलगुरु से सवाल भी पूछ सकते हैं।' : 'Verify your mobile number to open the stories. The same sign-in lets you use Ask JalGuru.'}
                  </p>
                </div>
              </div>
              <OperatorAuthGate
                language={language}
                idPrefix="comics-auth"
                externalError={authError}
                submitLabel={{
                  en: 'Verify and open comics',
                  hi: 'सत्यापित करें और कॉमिक्स खोलें'
                }}
                onAuthSuccess={(token, user) => {
                  setSelectedId(previewComic.id);
                  onAuthSuccess(token, user);
                }}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Verified Operator Session Bar */}
            <div
              data-testid="comics-unlocked-bar"
              className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/40"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-200">
                <UserCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-slate-900 dark:text-white">{currentUser?.name}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span>{currentUser?.company}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-semibold text-emerald-800 dark:text-emerald-200">
                  {language === 'hi'
                    ? `${comics.length} एपिसोड उपलब्ध`
                    : `${comics.length} episodes available`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenPlantDoctor}
                  className="brand-button inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <span>{language === 'hi' ? 'जलगुरु से पूछें' : 'Ask JalGuru'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{language === 'hi' ? 'साइन आउट' : 'Sign Out'}</span>
                </button>
              </div>
            </div>

            {/* Editorial Graphic Spread */}
            <div className="mt-6 space-y-8">
              {viewAll
                ? comics.map((comic) => renderEpisodeStrip(comic))
                : renderEpisodeStrip(activeComic)}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
