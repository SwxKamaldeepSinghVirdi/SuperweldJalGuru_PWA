import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Layers,
  Lock,
  LogOut,
  UserCheck,
  Volume2,
  VolumeX
} from 'lucide-react';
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

const BEAT_SHORT_LABELS = [
  { en: 'Site Symptom', hi: 'साइट लक्षण' },
  { en: 'Bio Cause', hi: 'जैविक कारण' },
  { en: 'Safety Rule', hi: 'सुरक्षा नियम' },
  { en: 'Superweld Fix', hi: 'सुपरवेल्ड उपाय' }
] as const;

function SpeakerPortraitSvg({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          className="fill-amber-50 stroke-slate-300 dark:fill-amber-950/50 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <path d="M9 17c0-5 4-9 9-9s9 4 9 9" className="fill-amber-400 stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" />
        <path d="M7 17h22" className="stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="18" cy="22" r="5" className="fill-amber-100 stroke-slate-900 dark:fill-slate-800 dark:stroke-slate-200" strokeWidth="1.5" />
        <path d="M11 32c1.5-3.5 4-5 7-5s5.5 1.5 7 5" className="fill-sky-600 stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          className="fill-sky-50 stroke-slate-300 dark:fill-sky-950/60 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <circle cx="18" cy="14" r="5.5" className="fill-slate-100 stroke-slate-900 dark:fill-slate-800 dark:stroke-slate-200" strokeWidth="1.5" />
        <rect x="13" y="12.5" width="4" height="2.8" rx="1" className="fill-none stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.2" />
        <rect x="19" y="12.5" width="4" height="2.8" rx="1" className="fill-none stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.2" />
        <path d="M10 31c1.8-4.5 4.5-6.5 8-6.5s6.2 2 8 6.5" className="fill-sky-700 stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          className="fill-rose-50 stroke-slate-300 dark:fill-rose-950/40 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <circle cx="18" cy="18" r="9" className="fill-white stroke-slate-900 dark:fill-slate-800 dark:stroke-slate-200" strokeWidth="1.5" />
        <path d="M18 18l5-4" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" strokeLinecap="round" />
        <circle cx="18" cy="18" r="1.8" className="fill-slate-900 dark:fill-slate-200" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        className="fill-emerald-50 stroke-slate-300 dark:fill-emerald-950/50 dark:stroke-slate-700"
        strokeWidth="1.5"
      />
      <path d="M15 8h6v5l5 11a2 2 0 0 1-1.8 2.8H11.8A2 2 0 0 1 10 24l5-11V8z" className="fill-emerald-500/85 stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" />
      <path d="M13 8h10" className="stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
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

  function renderEpisodeStrip(comic: ComicStrip) {
    const isPlayingThis = speakingId === comic.id;
    const isImgFailed = Boolean(failedImages[comic.imageUrl]);

    return (
      <article
        key={comic.id}
        data-testid={`comic-episode-${comic.episodeNumber}`}
        className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      >
        {/* Top Two-Column Story Spread (Edge-to-edge Artwork + Editorial Brief) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Left 5 Columns: Full-Bleed Comic Cover Scene */}
          <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[285px] overflow-hidden bg-slate-200 dark:bg-slate-950">
            {isImgFailed ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-900 via-slate-900 to-slate-950 p-6 text-center text-white">
                <Droplets className="h-8 w-8 text-sky-400" aria-hidden="true" />
                <p className="mt-2 font-display text-base font-bold">{comic.title[language]}</p>
              </div>
            ) : (
              <img
                src={comic.imageUrl}
                alt={comic.title[language]}
                referrerPolicy="no-referrer"
                onError={() => markImageFailed(comic.imageUrl)}
                className={comicImageClass(comic.imageUrl)}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-5 pt-12 pb-4 text-white">
              <p className="font-mono-tabular text-xs font-semibold text-sky-300">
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

              {/* 4-Beat Narrative Progression Bar */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {comic.panels.map((_, bIdx) => {
                  const isBeatSelected = !viewAll && activePanelIdx === bIdx;
                  return (
                    <button
                      key={bIdx}
                      type="button"
                      onClick={() => setActivePanelIdx(bIdx)}
                      className={`py-2.5 px-3 text-left transition-colors cursor-pointer ${
                        isBeatSelected
                          ? 'bg-sky-50/70 dark:bg-sky-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`block font-mono-tabular text-[11px] font-semibold ${
                          isBeatSelected
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        0{bIdx + 1}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs font-semibold truncate ${
                          isBeatSelected
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {BEAT_SHORT_LABELS[bIdx]?.[language] || `Panel ${bIdx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                  <button
                    type="button"
                    onClick={() => toggleListenComic(comic)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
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
                className="inline-flex items-center gap-2 rounded-lg bg-sky-700 dark:bg-sky-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-sky-800 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{language === 'hi' ? 'प्लांट डॉक्टर में जांचें' : 'Open in Plant Doctor'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom 4-Panel Illustrated Strip separated cleanly by Hairline Dividers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950">
          {comic.panels.map((panel: ComicPanel, idx: number) => {
            const isHighlighted = !viewAll && activePanelIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePanelIdx(idx)}
                className={`group relative flex flex-col justify-between p-5 text-left transition-colors duration-150 cursor-pointer ${
                  isHighlighted
                    ? 'bg-white dark:bg-slate-900 shadow-[inset_0_2px_0_0_#0369a1] dark:shadow-[inset_0_2px_0_0_#38bdf8]'
                    : 'hover:bg-white/80 dark:hover:bg-slate-900/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
                    <SpeakerPortraitSvg index={idx} />
                    <div className="min-w-0">
                      <p
                        className={`font-mono-tabular text-[11px] font-semibold ${
                          isHighlighted
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {language === 'hi' ? `पैनल 0${idx + 1}` : `Panel 0${idx + 1}`}
                      </p>
                      <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                        {panel.speaker[language]}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    “{panel.caption[language]}”
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 leading-snug">
                    {panel.tip[language]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </article>
    );
  }

  return (
    <section
      id="comics"
      className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              {language === 'hi' ? '03. जलगुरु कॉमिक स्ट्रिप सीरीज़' : '03. JALGURU Wastewater Comic Strips'}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
              {language === 'hi'
                ? '6 पूर्ण कॉमिक एपिसोड: हर STP व ETP समस्या की सचित्र कहानी'
                : 'Complete 6-episode visual comic series for plant operators'}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'हर एपिसोड 4 स्पष्ट पैनलों में लक्षण, कारण, सुरक्षा नियम और सही सुपरवेल्ड समाधान बताता है।'
                : 'Every episode walks through 4 illustrated beats—site symptom, biological cause, mandatory safety rule, and Superweld fix.'}
            </p>
          </div>

          {isUnlocked ? (
            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end shrink-0">
              {!viewAll && (
                <div
                  className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5"
                  role="group"
                  aria-label={language === 'hi' ? 'एपिसोड बदलें' : 'Episode navigation'}
                >
                  <button
                    type="button"
                    aria-label="Previous episode"
                    disabled={activeIndex === 0}
                    onClick={() => setSelectedId(comics[Math.max(0, activeIndex - 1)].id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="px-3 font-mono-tabular text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    0{activeComic.episodeNumber} / 0{comics.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next episode"
                    disabled={activeIndex >= comics.length - 1}
                    onClick={() => setSelectedId(comics[Math.min(comics.length - 1, activeIndex + 1)].id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setViewAll((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {viewAll
                    ? language === 'hi' ? 'एक एपिसोड रीडर देखें' : 'Single Episode Reader'
                    : language === 'hi' ? `सभी ${comics.length} एपिसोड साथ पढ़ें` : `Read All ${comics.length} Episodes`}
                </span>
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 self-start lg:self-end shrink-0">
              <Lock className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
              <span className="font-mono-tabular">
                {language === 'hi' ? `साइन-इन आवश्यक · 0${comics.length} एपिसोड` : `Sign-In Required · 0${comics.length} Episodes`}
              </span>
            </div>
          )}
        </div>

        {!isUnlocked ? (
          <div
            data-testid="comics-signin-gate"
            className="mt-7 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 lg:grid-cols-12 lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800"
          >
            {/* Left 5 Columns: Locked Preview Cover & 6-Episode Index */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50/70 dark:bg-slate-950/60">
              <div className="relative min-h-[210px] overflow-hidden bg-slate-900">
                {!failedImages[activeComic.imageUrl] ? (
                  <img
                    src={activeComic.imageUrl}
                    alt={activeComic.title[language]}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(activeComic.imageUrl)}
                    className="h-full w-full object-cover scale-105 blur-[3px] brightness-50"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-sky-900 via-slate-900 to-slate-950" />
                )}
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-slate-950/40 p-6 text-white">
                  <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-sky-300">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{language === 'hi' ? 'ऑपरेटर कॉमिक लाइब्रेरी' : 'OPERATOR COMIC VAULT'}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold leading-snug text-balance">
                      {language === 'hi'
                        ? 'सभी 6 जलगुरु कॉमिक एपिसोड और प्लांट डॉक्टर अनलॉक करने के लिए साइन-इन करें'
                        : 'Sign in once to read all 6 JALGURU Comic Episodes & unlock Plant Doctor'}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {language === 'hi'
                        ? 'एक बार मोबाइल OTP सत्यापित करने पर पूरी कॉमिक सीरीज़ और प्लांट डॉक्टर दोनों खुल जाएंगे।'
                        : 'One quick mobile OTP verification unlocks every illustrated episode plus Plant Doctor diagnostics.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {comics.map((ep) => (
                  <div key={ep.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono-tabular text-xs font-semibold text-sky-700 dark:text-sky-400 shrink-0">
                        0{ep.episodeNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {ep.title[language]}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {ep.topicTag[language]}
                        </p>
                      </div>
                    </div>
                    <Lock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>

            {/* Right 7 Columns: Reusable Operator Auth Gate */}
            <div className="lg:col-span-7 p-6 sm:p-8">
              <OperatorAuthGate
                language={language}
                idPrefix="comics-auth"
                externalError={authError}
                submitLabel={{
                  en: 'Verify OTP & Unlock Comics + Plant Doctor',
                  hi: 'सत्यापित करें और कॉमिक्स व प्लांट डॉक्टर खोलें'
                }}
                onAuthSuccess={onAuthSuccess}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Verified Operator Session Bar */}
            <div
              data-testid="comics-unlocked-bar"
              className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-200">
                <UserCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-slate-900 dark:text-white">{currentUser?.name}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span>{currentUser?.company}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-mono-tabular text-emerald-700 dark:text-emerald-400 font-semibold">
                  {language === 'hi'
                    ? `${comics.length} एपिसोड + प्लांट डॉक्टर अनलॉक`
                    : `${comics.length} Episodes + Plant Doctor Unlocked`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenPlantDoctor}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 dark:bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{language === 'hi' ? 'प्लांट डॉक्टर खोलें' : 'Open Plant Doctor'}</span>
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
