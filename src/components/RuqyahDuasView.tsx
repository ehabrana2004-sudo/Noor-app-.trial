import React, { useState } from 'react';
import { Check, Copy, HeartHandshake, RotateCcw, ShieldCheck } from 'lucide-react';
import { RUQYAH_ITEMS, SITUATIONAL_DUA_CATEGORIES } from '../data/ruqyahDuasData';
import { Language } from '../types';
import { IslamicPageFrame, ZakharefDivider, toArabicIndic } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

export default function RuqyahDuasView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [section, setSection] = useState<'situational' | 'ruqyah'>('situational');
  const [activeCatId, setActiveCatId] = useState<string>(SITUATIONAL_DUA_CATEGORIES[0].id);
  const [ruqyahFilter, setRuqyahFilter] = useState<'all' | 'quran' | 'sunnah'>('all');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCategory =
    SITUATIONAL_DUA_CATEGORIES.find((c) => c.id === activeCatId) || SITUATIONAL_DUA_CATEGORIES[0];

  const visibleRuqyah =
    ruqyahFilter === 'all'
      ? RUQYAH_ITEMS
      : RUQYAH_ITEMS.filter((r) => r.section === ruqyahFilter);

  const handleTapCount = (id: string, target: number) => {
    setCounts((prev) => {
      const cur = prev[id] || 0;
      return { ...prev, [id]: cur >= target ? 0 : cur + 1 };
    });
  };

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'الرقية الشرعية وأدعية الحالات' : 'Ruqyah & Situational Duas'}
      subtitle={
        isAr
          ? 'أدعية مختارة من القرآن والسنة لكل حال، مع برنامج الرقية الشرعية الكاملة بالعداد التفاعلي'
          : 'Authentic Quranic & Prophetic supplications for every life moment alongside complete Ruqyah'
      }
      patternId="ruqyah-duas-zakharef"
      className="animate-fadeIn"
    >
      {/* Top 2-Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSection('situational')}
          className={`min-h-[54px] p-3.5 rounded-2xl border text-start flex items-center gap-3 transition-all ${
            section === 'situational'
              ? 'btn-noor-primary shadow-md'
              : 'btn-noor-secondary'
          }`}
        >
          <HeartHandshake className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <div className="font-bold text-sm">
              {isAr ? 'أدعية الحالات والاحتياج (٨ أبواب)' : 'Situational Duas (8 Needs)'}
            </div>
            <div className="text-[11px] opacity-80 truncate">
              {isAr ? 'الكرب، الاستخارة، الرزق، الامتحان، السفر، الشفاء' : 'Anxiety, Istikhara, Provision, Exams, Travel, Healing'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSection('ruqyah')}
          className={`min-h-[54px] p-3.5 rounded-2xl border text-start flex items-center gap-3 transition-all ${
            section === 'ruqyah'
              ? 'btn-noor-primary shadow-md'
              : 'btn-noor-secondary'
          }`}
        >
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <div className="font-bold text-sm">
              {isAr ? 'الرقية الشرعية الكاملة' : 'Complete Authentic Ruqyah'}
            </div>
            <div className="text-[11px] opacity-80 truncate">
              {isAr ? 'من القرآن الكريم والسنة النبوية الصحيحة مع التكرار' : 'From the Holy Quran & Sahih Sunnah with counter'}
            </div>
          </div>
        </button>
      </div>

      {section === 'situational' ? (
        <div className="space-y-5">
          {/* 8 Situational Categories */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SITUATIONAL_DUA_CATEGORIES.map((cat) => {
              const active = cat.id === activeCatId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCatId(cat.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-center ${
                    active ? 'btn-noor-primary' : 'btn-noor-secondary'
                  }`}
                >
                  {isAr ? cat.titleAr : cat.titleEn}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[var(--noor-surface-muted)]/60 border border-[var(--noor-gold-border)]/45 p-3.5 sm:p-4">
            <div className="font-bold text-sm text-[var(--noor-accent)]">
              {isAr ? activeCategory.titleAr : activeCategory.titleEn}
            </div>
            <div className="text-xs text-[var(--noor-text-muted)] mt-0.5">
              {isAr ? activeCategory.descAr : activeCategory.descEn}
            </div>
          </div>

          <ZakharefDivider />

          <div className="space-y-4">
            {activeCategory.duas.map((dua) => {
              const current = counts[dua.id] || 0;
              const done = current >= dua.repeat;
              const isCopied = copiedId === dua.id;
              return (
                <article
                  key={dua.id}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                    done
                      ? 'bg-[var(--noor-surface-muted)] border-[var(--noor-gold)]'
                      : 'bg-[var(--noor-surface)] border-[var(--noor-gold-border)]/50'
                  }`}
                >
                  <p
                    dir="rtl"
                    className="text-right font-serif text-xl sm:text-2xl leading-[2.2] text-[var(--noor-text)]"
                  >
                    {dua.arabic}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--noor-text-muted)] leading-relaxed">
                    {dua.english}
                  </p>
                  <div className="pt-2 border-t border-[color:var(--noor-gold-border)]/25 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--noor-gold)]">
                      {isAr ? dua.sourceAr : dua.sourceEn}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(dua.id, dua.arabic)}
                        className="btn-noor-secondary min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTapCount(dua.id, dua.repeat)}
                        className={`min-h-[36px] px-3.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 tabular-nums transition-colors ${
                          done ? 'bg-amber-400 text-emerald-950' : 'btn-noor-primary'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                        <span>
                          {isAr
                            ? `${toArabicIndic(current)} / ${toArabicIndic(dua.repeat)}`
                            : `${current} / ${dua.repeat}`}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Ruqyah Source Filter & Etiquette Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', ar: 'الرقية كاملة (١٢)', en: 'Full Ruqyah (12)' },
                  { id: 'quran', ar: 'القرآن الكريم', en: 'From Quran' },
                  { id: 'sunnah', ar: 'السنة النبوية', en: 'From Sunnah' },
                ] as { id: 'all' | 'quran' | 'sunnah'; ar: string; en: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRuqyahFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    ruqyahFilter === tab.id ? 'btn-noor-primary' : 'btn-noor-secondary'
                  }`}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCounts({})}
              className="btn-noor-secondary min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصفير العدادات' : 'Reset Counters'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--noor-surface-muted)]/60 border border-[var(--noor-gold-border)]/45 p-3.5 sm:p-4 text-xs text-[var(--noor-text-muted)] leading-relaxed">
            {isAr
              ? 'من آداب الرقية الشرعية: الإخلاص وحسن الظن بالله، واليقين بأن الشافي هو الله وحده، والقراءة بتدبر مع النفث اللطيف والمسح باليد.'
              : 'Etiquette of Ruqyah: Sincerity, certainty that cure comes solely from Allah, calm reflection while reciting, and gentle wiping with the right hand.'}
          </div>

          <ZakharefDivider />

          <div className="space-y-4">
            {visibleRuqyah.map((item, idx) => {
              const current = counts[item.id] || 0;
              const done = current >= item.repeat;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                    done
                      ? 'bg-[var(--noor-surface-muted)] border-[var(--noor-gold)]'
                      : 'bg-[var(--noor-surface)] border-[var(--noor-gold-border)]/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-[var(--noor-accent)] tabular-nums">
                      {isAr
                        ? `${toArabicIndic(idx + 1)}. ${item.titleAr}`
                        : `${idx + 1}. ${item.titleEn}`}
                    </h3>
                    <span className="text-[11px] font-bold text-[var(--noor-gold)]">
                      {isAr
                        ? `التكرار: ${toArabicIndic(item.repeat)}`
                        : `Repeat: ${item.repeat}×`}
                    </span>
                  </div>

                  <p
                    dir="rtl"
                    className="text-right font-serif text-xl sm:text-2xl leading-[2.25] text-[var(--noor-text)] whitespace-pre-line"
                  >
                    {item.arabic}
                  </p>

                  <p className="text-xs sm:text-sm text-[var(--noor-text-muted)] leading-relaxed">
                    {item.english}
                  </p>

                  {(item.noteAr || item.noteEn) && (
                    <p className="text-[11px] text-[var(--noor-text-muted)] bg-[var(--noor-surface-muted)]/70 p-2.5 rounded-xl">
                      {isAr ? item.noteAr : item.noteEn}
                    </p>
                  )}

                  <div className="pt-2 border-t border-[color:var(--noor-gold-border)]/25 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--noor-gold)]">
                      {isAr ? item.sourceAr : item.sourceEn}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.arabic)}
                        className="btn-noor-secondary min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTapCount(item.id, item.repeat)}
                        className={`min-h-[36px] px-3.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 tabular-nums transition-colors ${
                          done ? 'bg-amber-400 text-emerald-950' : 'btn-noor-primary'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                        <span>
                          {isAr
                            ? `${toArabicIndic(current)} / ${toArabicIndic(item.repeat)}`
                            : `${current} / ${item.repeat}`}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </IslamicPageFrame>
  );
}
