import React from 'react';
import { BookOpen, Repeat, Headphones, ArrowRight, Sparkles, Search } from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider, toArabicIndic } from './IslamicOrnament';

interface Props {
  lang: Language;
  selectedSurah: number;
  onOpenQuranTafsir: () => void;
  onOpenHifz: () => void;
  onOpenListen: () => void;
  onOpenSearch: () => void;
  onBack: () => void;
}

export default function QuranHubView({
  lang,
  selectedSurah,
  onOpenQuranTafsir,
  onOpenHifz,
  onOpenListen,
  onOpenSearch,
  onBack,
}: Props) {
  const isAr = lang === 'ar';
  const lastSurah = ALL_114_SURAHS.find((s) => s.number === selectedSurah) || ALL_114_SURAHS[0];

  const modes = [
    {
      id: 'hifz',
      badgeEn: 'Memorize & Recall',
      badgeAr: 'الحفظ والمراجعة',
      titleEn: 'Hifz Studio',
      titleAr: 'الحفظ والتحفيظ',
      descEn:
        'Test your memorization by hiding verses, tapping any Ayah to peek, and looping single-verse recitations (1×, 3×, 5×, 10×) until mastery.',
      descAr:
        'اختبر حفظك بإخفاء الآيات والضغط لكشفها عند الحاجة، مع تكرار الآية بالصوت (٣× أو ٥× أو ١٠×) لتثبيت الحفظ بإتقان.',
      ctaEn: 'Open Hifz Studio',
      ctaAr: 'فتح قسم الحفظ',
      icon: <Repeat className="w-6 h-6" />,
      onClick: onOpenHifz,
    },
    {
      id: 'read',
      badgeEn: 'Pure Reading & Meaning',
      badgeAr: 'المصحف والتدبر',
      titleEn: 'Quran & Tafsir',
      titleAr: 'القرآن والتفسير',
      descEn:
        'Dedicated distraction-free Mushaf reading with Paper Page layout, Focus mode, English translation toggle, Al-Tafsir Al-Muyassar, and bookmarks.',
      descAr:
        'بيئة قراءة صافية للمصحف الشريف بنمط الورق المذهب أو الآيات، مع التفسير الميسر والترجمة وحفظ المفضلة دون تشتيت.',
      ctaEn: 'Open Quran & Tafsir',
      ctaAr: 'قراءة المصحف والتفسير',
      icon: <BookOpen className="w-6 h-6" />,
      onClick: onOpenQuranTafsir,
    },
    {
      id: 'listen',
      badgeEn: 'Audio Sanctuary',
      badgeAr: 'التلاوة والاستماع',
      titleEn: 'Listen to Quran',
      titleAr: 'الاستماع للقرآن الكريم',
      descEn:
        'Stream all 114 complete Surahs from 17 renowned reciters with searchable dropdown pickers, continuous mini-player, and offline downloads.',
      descAr:
        'استمع إلى ١١٤ سورة كاملة بأصوات ١٧ قارئاً عبر قوائم بحث منسدلة سهلة، مع استمرار التشغيل في الخلفية وحفظ السور بدون إنترنت.',
      ctaEn: 'Open Audio Player',
      ctaAr: 'الاستماع للتلاوة',
      icon: <Headphones className="w-6 h-6" />,
      onClick: onOpenListen,
    },
  ];

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'القرآن الكريم' : 'Holy Quran Suite'}
      subtitle={
        isAr
          ? 'اختر المسار المناسب لك الآن: الحفظ، أو القراءة والتفسير، أو الاستماع الصافي'
          : 'Choose your dedicated sanctuary: Memorize (Hifz), Read with Tafsir, or Listen to full Surahs'
      }
      patternId="quran-hub-zakharef"
      className="animate-fadeIn"
    >
      {/* Current Resume Indicator */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[var(--noor-accent)] text-[var(--noor-accent-contrast)] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[var(--noor-gold)]">
              {isAr ? 'آخر سورة توقفت عندها' : 'Active Surah Bookmark'}
            </div>
            <div className="font-bold text-sm sm:text-base text-[var(--noor-text)] truncate">
              {isAr
                ? `سورة ${lastSurah.name} (${toArabicIndic(lastSurah.number)} · ${toArabicIndic(lastSurah.numberOfAyahs)} آية)`
                : `${lastSurah.number}. ${lastSurah.englishName} (${lastSurah.name}) · ${lastSurah.numberOfAyahs} Ayahs`}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenQuranTafsir}
          className="btn-noor-primary btn-noor-shimmer min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span>{isAr ? 'متابعة القراءة' : 'Resume Reading'}</span>
          <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <ZakharefDivider />

      {/* 3 Main Quran Mode Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {modes.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={m.onClick}
            className="group relative overflow-hidden rounded-3xl bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] p-5 sm:p-6 text-start flex flex-col justify-between gap-5 transition-all hover:-translate-y-1 hover:border-[var(--noor-gold)] hover:shadow-xl active:scale-[0.99]"
          >
            <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-65" />
            <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-65" />
            <CornerZakharefSVG position="bottom-right" className="w-7 h-7 opacity-55" />

            <div className="relative z-10 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="w-12 h-12 rounded-2xl bg-[var(--noor-accent)] text-[var(--noor-accent-contrast)] border border-[var(--noor-gold-border)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  {m.icon}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                  0{idx + 1}
                </span>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[var(--noor-gold)] uppercase tracking-wide">
                  {isAr ? m.badgeAr : m.badgeEn}
                </div>
                <h3 className="font-editorial text-2xl font-bold text-[var(--noor-text)] mt-0.5">
                  {isAr ? m.titleAr : m.titleEn}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-[var(--noor-text-muted)] leading-relaxed">
                {isAr ? m.descAr : m.descEn}
              </p>
            </div>

            <div className="relative z-10 w-full pt-3 border-t border-[var(--noor-hairline)] flex items-center justify-between gap-2 text-xs font-bold text-[var(--noor-accent)]">
              <span>{isAr ? m.ctaAr : m.ctaEn}</span>
              <ArrowRight
                className={`w-4 h-4 text-[var(--noor-gold)] transition-transform ${
                  isAr ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'
                }`}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Full-Text Quran Search & Topic Explorer Strip */}
      <button
        type="button"
        onClick={onOpenSearch}
        className="group w-full p-4 sm:p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/70 hover:border-[var(--noor-gold)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-start transition-all"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl border border-[var(--noor-gold-border)] bg-[var(--noor-surface)] text-[var(--noor-gold)] flex items-center justify-center shrink-0">
            <Search className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-sm sm:text-base text-[var(--noor-text)]">
              {isAr ? 'البحث الشامل في آيات القرآن والموضوعات' : 'Full-Text Quran Verse & Topic Search'}
            </div>
            <div className="text-xs text-[var(--noor-text-muted)]">
              {isAr
                ? 'ابحث عن أي كلمة أو آية في ٦٢٣٦ آية بدون تشكيل، أو استعرض الآيات حسب الموضوع'
                : 'Find any Arabic or English verse across all 6,236 Ayahs or explore by Quranic theme'}
            </div>
          </div>
        </div>
        <span className="btn-noor-secondary min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center">
          <span>{isAr ? 'بحث في الآيات' : 'Search Verses'}</span>
          <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
        </span>
      </button>
    </IslamicPageFrame>
  );
}
