import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { SEERAH_CHAPTERS } from '../data/islamicKnowledge';
import { FULL_PROPHETS_STORIES } from '../data/prophetsStoriesFull';
import { Language } from '../types';
import {
  CornerZakharefSVG,
  GirihLatticePattern,
  IslamicPageFrame,
  ZakharefDivider,
  toArabicIndic,
} from './IslamicOrnament';
import { NOOR_ART } from '../assets/noorArt';

interface Props {
  lang: Language;
  initialSection?: 'seerah' | 'prophets';
  onBack: () => void;
}

export default function SeerahView({ lang, initialSection = 'seerah', onBack }: Props) {
  const isAr = lang === 'ar';
  const [section, setSection] = useState<'seerah' | 'prophets'>(initialSection);
  const [selectedSeerahId, setSelectedSeerahId] = useState<string>(SEERAH_CHAPTERS[0].id);
  const [selectedProphetId, setSelectedProphetId] = useState<string>(FULL_PROPHETS_STORIES[0].id);
  const [prophetQuery, setProphetQuery] = useState<string>('');

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const filteredProphets = useMemo(() => {
    const q = prophetQuery.trim().toLowerCase();
    if (!q) return FULL_PROPHETS_STORIES;
    return FULL_PROPHETS_STORIES.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.includes(prophetQuery.trim()) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.titleAr.includes(prophetQuery.trim()) ||
        p.surahsRef.toLowerCase().includes(q)
    );
  }, [prophetQuery]);

  const activeSeerah = SEERAH_CHAPTERS.find((c) => c.id === selectedSeerahId) || SEERAH_CHAPTERS[0];
  const activeProphetIndex = Math.max(
    0,
    FULL_PROPHETS_STORIES.findIndex((p) => p.id === selectedProphetId)
  );
  const activeProphet = FULL_PROPHETS_STORIES[activeProphetIndex] || FULL_PROPHETS_STORIES[0];

  const handleSelectProphet = (id: string) => {
    setSelectedProphetId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToChapter = (idx: number) => {
    const el = document.getElementById(`prophet-chapter-${activeProphet.id}-${idx}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={section === 'prophets' ? (isAr ? 'قصص الأنبياء الكاملة' : 'Lives of the 25 Prophets') : isAr ? 'السيرة النبوية العطرة ﷺ' : 'Seerah of Prophet Muhammad ﷺ'}
      subtitle={
        section === 'prophets'
          ? isAr
            ? `${toArabicIndic(FULL_PROPHETS_STORIES.length)} نبياً — دراسة قرآنية شاملة`
            : `${FULL_PROPHETS_STORIES.length} Quranic Prophets · Complete Studies`
          : isAr
          ? 'فصول السيرة المباركة والدروس المستفادة'
          : 'Chronological Prophetic Chapters & Reflections'
      }
      patternId="seerah-zakharef"
      className="animate-fadeIn"
      rightSlot={
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]">
          <button
            type="button"
            onClick={() => setSection('prophets')}
            className={`min-h-[36px] px-4 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              section === 'prophets'
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isAr
              ? `قصص الأنبياء (${toArabicIndic(FULL_PROPHETS_STORIES.length)})`
              : `25 Prophets Biographies`}
          </button>
          <button
            type="button"
            onClick={() => setSection('seerah')}
            className={`min-h-[36px] px-4 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              section === 'seerah'
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isAr ? 'السيرة النبوية ﷺ' : 'Seerah of Prophet ﷺ'}
          </button>
        </div>
      }
    >
      {section === 'prophets' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Prophet Selection List */}
          <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
            <div className="relative">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[var(--noor-text-muted)]" />
              <input
                type="search"
                value={prophetQuery}
                onChange={(e) => setProphetQuery(e.target.value)}
                placeholder={
                  isAr ? 'ابحث باسم النبي أو السورة...' : 'Filter all 25 Prophets or Surah...'
                }
                className="noor-input w-full ps-10 pe-4 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div className="text-xs font-bold text-[var(--noor-accent)] px-1">
              {isAr
                ? `جميع الأنبياء المذكورين في القرآن (${toArabicIndic(filteredProphets.length)})`
                : `All Quranic Prophets (${filteredProphets.length} Full Studies)`}
            </div>

            <div className="space-y-1.5 max-h-[62vh] overflow-y-auto pe-1">
              {filteredProphets.map((prophet) => {
                const chronologicalNum =
                  FULL_PROPHETS_STORIES.findIndex((x) => x.id === prophet.id) + 1;
                const active = activeProphet.id === prophet.id;
                return (
                  <button
                    key={prophet.id}
                    type="button"
                    onClick={() => handleSelectProphet(prophet.id)}
                    className={`w-full p-3.5 rounded-2xl text-start transition-all ${
                      active ? 'btn-noor-primary' : 'btn-noor-secondary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] opacity-80 tabular-nums">
                      <span>
                        {String(chronologicalNum).padStart(2, '0')} ·{' '}
                        {isAr ? prophet.eraAr : prophet.eraEn}
                      </span>
                      <span className="font-bold">
                        {prophet.sections.length} {isAr ? 'فصول' : 'Ch.'}
                      </span>
                    </div>
                    <div className="font-bold text-sm mt-0.5">
                      {isAr ? prophet.nameAr : prophet.nameEn}
                    </div>
                    <div className="text-xs opacity-85 truncate mt-0.5">
                      {isAr ? prophet.titleAr : prophet.titleEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Monograph Reader */}
          <article className="lg:col-span-8 space-y-6">
            {/* Illuminated Monograph Banner with 4-Corner Zakharef */}
            <header className="relative overflow-hidden rounded-3xl bg-[#062016] text-white border-2 border-[var(--noor-gold-border)] p-6 md:p-8 space-y-3 shadow-lg">
              <img
                src={NOOR_ART.prophetsScroll}
                alt="Illuminated Heritage Study"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#062016]/90 via-[#0a3625]/82 to-[#04170f]/95" />
              <GirihLatticePattern id={`monograph-${activeProphet.id}`} className="opacity-[0.07] text-amber-200" />
              <CornerZakharefSVG position="top-left" className="w-9 h-9 opacity-80" />
              <CornerZakharefSVG position="top-right" className="w-9 h-9 opacity-80" />
              <CornerZakharefSVG position="bottom-left" className="w-9 h-9 opacity-70" />
              <CornerZakharefSVG position="bottom-right" className="w-9 h-9 opacity-70" />

              <div className="relative z-10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-200 tabular-nums">
                  <span>
                    {String(activeProphetIndex + 1).padStart(2, '0')} / {FULL_PROPHETS_STORIES.length}{' '}
                    · {isAr ? activeProphet.eraAr : activeProphet.eraEn}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {activeProphet.surahsRef}
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-extrabold font-serif text-white text-balance">
                  {isAr ? activeProphet.nameAr : activeProphet.nameEn}
                </h3>
                <p className="text-sm text-emerald-100/90">
                  {isAr ? activeProphet.titleAr : activeProphet.titleEn}
                </p>

                {/* Chapter Quick Jump Ribbon */}
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {activeProphet.sections.map((sec, idx) => (
                    <button
                      key={`${activeProphet.id}-jump-${idx}`}
                      type="button"
                      onClick={() => scrollToChapter(idx)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-emerald-950 border border-amber-300/20 text-[11px] font-semibold text-amber-100 transition-colors text-start"
                    >
                      {String(idx + 1).padStart(2, '0')}.{' '}
                      {isAr ? sec.headingAr.split('—')[0] : sec.headingEn.split('—')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            {/* Hairline Editorial Chapters */}
            <div className="divide-y divide-[color:var(--noor-hairline)]">
              {activeProphet.sections.map((sec, idx) => (
                <section
                  id={`prophet-chapter-${activeProphet.id}-${idx}`}
                  key={`${activeProphet.id}-sec-${idx}`}
                  className="py-6 space-y-3.5 scroll-mt-20"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-bold font-mono text-[var(--noor-gold)] tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h4 className="font-bold text-lg md:text-xl font-serif text-[var(--noor-accent)]">
                      {isAr ? sec.headingAr : sec.headingEn}
                    </h4>
                  </div>

                  <p className="text-sm md:text-base leading-[1.85] text-[var(--noor-text)]">
                    {isAr ? sec.narrativeAr : sec.narrativeEn}
                  </p>

                  {sec.ayahAr && (
                    <blockquote className="relative p-5 md:p-6 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-2 overflow-hidden">
                      <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-60" />
                      <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-60" />
                      <p
                        dir="rtl"
                        className="relative z-10 text-right font-serif text-lg md:text-xl leading-loose text-[var(--noor-text)]"
                      >
                        ﴿{sec.ayahAr}﴾
                      </p>
                      {!isAr && sec.ayahEn && (
                        <p className="relative z-10 text-xs italic text-[var(--noor-text-muted)] leading-relaxed">
                          {sec.ayahEn}
                        </p>
                      )}
                      {sec.ayahRef && (
                        <div className="relative z-10 text-[11px] font-bold text-[var(--noor-gold)]">
                          {sec.ayahRef}
                        </div>
                      )}
                    </blockquote>
                  )}
                </section>
              ))}
            </div>

            <div className="relative p-5 rounded-2xl bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] text-[var(--noor-text)] space-y-1.5 overflow-hidden">
              <CornerZakharefSVG position="bottom-right" className="w-8 h-8 opacity-65" />
              <div className="relative z-10 text-xs font-bold text-[var(--noor-gold)]">
                {isAr ? 'العبرة والدروس المستفادة' : 'Core Lesson & Reflection'}
              </div>
              <p className="select-text relative z-10 text-sm leading-relaxed text-[var(--noor-text)]">
                {isAr ? activeProphet.takeawayAr : activeProphet.takeawayEn}
              </p>
            </div>

            {/* Previous / Next Prophet Chronological Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={activeProphetIndex <= 0}
                onClick={() =>
                  activeProphetIndex > 0 &&
                  handleSelectProphet(FULL_PROPHETS_STORIES[activeProphetIndex - 1].id)
                }
                className="btn-noor-secondary min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                <span>
                  {activeProphetIndex > 0
                    ? isAr
                      ? FULL_PROPHETS_STORIES[activeProphetIndex - 1].nameAr
                      : FULL_PROPHETS_STORIES[activeProphetIndex - 1].nameEn
                    : isAr
                    ? 'السابق'
                    : 'Previous'}
                </span>
              </button>

              <button
                type="button"
                disabled={activeProphetIndex >= FULL_PROPHETS_STORIES.length - 1}
                onClick={() =>
                  activeProphetIndex < FULL_PROPHETS_STORIES.length - 1 &&
                  handleSelectProphet(FULL_PROPHETS_STORIES[activeProphetIndex + 1].id)
                }
                className="btn-noor-primary min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <span>
                  {activeProphetIndex < FULL_PROPHETS_STORIES.length - 1
                    ? isAr
                      ? FULL_PROPHETS_STORIES[activeProphetIndex + 1].nameAr
                      : FULL_PROPHETS_STORIES[activeProphetIndex + 1].nameEn
                    : isAr
                    ? 'التالي'
                    : 'Next'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </article>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-1.5">
            {SEERAH_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedSeerahId(ch.id)}
                className={`w-full p-3.5 rounded-2xl text-start transition-all ${
                  activeSeerah.id === ch.id ? 'btn-noor-primary' : 'btn-noor-secondary'
                }`}
              >
                <div className="text-[11px] opacity-80 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}. {isAr ? ch.periodAr : ch.periodEn}
                </div>
                <div className="font-bold text-sm mt-0.5">{isAr ? ch.titleAr : ch.titleEn}</div>
              </button>
            ))}
          </div>

          <article className="lg:col-span-8 relative p-6 md:p-8 rounded-3xl bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] space-y-5 overflow-hidden">
            <CornerZakharefSVG position="top-left" className="w-8 h-8 opacity-70" />
            <CornerZakharefSVG position="top-right" className="w-8 h-8 opacity-70" />
            <CornerZakharefSVG position="bottom-left" className="w-8 h-8 opacity-60" />
            <CornerZakharefSVG position="bottom-right" className="w-8 h-8 opacity-60" />

            <div className="relative z-10 space-y-1 pb-2">
              <div className="text-xs font-semibold text-[var(--noor-gold)]">
                {isAr ? activeSeerah.periodAr : activeSeerah.periodEn}
              </div>
              <h3 className="text-2xl md:text-3xl font-bold font-serif text-[var(--noor-text)]">
                {isAr ? activeSeerah.titleAr : activeSeerah.titleEn}
              </h3>
            </div>

            <ZakharefDivider />

            <p className="relative z-10 text-base leading-[1.85] text-[var(--noor-text)]">
              {isAr ? activeSeerah.bodyAr : activeSeerah.bodyEn}
            </p>

            <div className="relative z-10 pt-4 border-t border-[var(--noor-hairline)] space-y-1">
              <div className="text-xs font-bold text-[var(--noor-gold)]">
                {isAr ? 'العبرة والدرس المستفاد' : 'Key Reflection'}
              </div>
              <p className="text-sm font-medium text-[var(--noor-accent)] leading-relaxed">
                {isAr ? activeSeerah.lessonAr : activeSeerah.lessonEn}
              </p>
            </div>
          </article>
        </div>
      )}
    </IslamicPageFrame>
  );
}
