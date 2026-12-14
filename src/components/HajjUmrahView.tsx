import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { MANASIK_STEPS } from '../data/islamicKnowledge';
import { Language } from '../types';
import { NOOR_ART } from '../assets/noorArt';
import {
  CornerZakharefSVG,
  GirihLatticePattern,
  IslamicPageFrame,
  ZakharefDivider,
} from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

export default function HajjUmrahView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState<'umrah' | 'hajj'>('umrah');
  const [tawafRound, setTawafRound] = useState<number>(0);
  const [saiLap, setSaiLap] = useState<number>(0);

  const steps = MANASIK_STEPS.filter((s) => s.type === 'both' || s.type === mode);

  const bumpTawaf = () => {
    if (navigator.vibrate) navigator.vibrate(25);
    setTawafRound((r) => (r >= 7 ? 0 : r + 1));
  };

  const bumpSai = () => {
    if (navigator.vibrate) navigator.vibrate(25);
    setSaiLap((l) => (l >= 7 ? 0 : l + 1));
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={mode === 'umrah' ? (isAr ? 'مناسك العمرة' : 'Umrah Manasik Companion') : isAr ? 'مناسك الحج' : 'Sacred Hajj Guide'}
      subtitle={isAr ? 'دليل الطواف والسعي والخطوات الميسرة' : 'Al-Haram Guide & Live Tawaf / Sa’i Counters'}
      patternId="hajj-zakharef-frame"
      className="animate-fadeIn"
      rightSlot={
        <div className="flex gap-1 p-1 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]">
          <button
            type="button"
            onClick={() => setMode('umrah')}
            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'umrah'
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isAr ? 'مناسك العمرة' : 'Umrah Guide'}
          </button>
          <button
            type="button"
            onClick={() => setMode('hajj')}
            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'hajj'
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isAr ? 'مناسك الحج' : 'Hajj Guide'}
          </button>
        </div>
      }
    >
      {/* Illuminated Kaaba Sanctuary Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#062016] text-white border-2 border-[var(--noor-gold-border)] p-6 md:p-8 shadow-lg">
        <img
          src={NOOR_ART.kaabaPilgrimage}
          alt="Illustrated Holy Kaaba Sanctuary"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#041810]/90 via-[#041810]/65 to-[#041810]/45" />
        <GirihLatticePattern id="hajj-girih" className="opacity-[0.06] text-amber-200" />
        <CornerZakharefSVG position="top-left" className="w-9 h-9 opacity-80" />
        <CornerZakharefSVG position="top-right" className="w-9 h-9 opacity-80" />
        <CornerZakharefSVG position="bottom-left" className="w-9 h-9 opacity-70" />
        <CornerZakharefSVG position="bottom-right" className="w-9 h-9 opacity-70" />
        <div className="relative z-10 max-w-xl space-y-1.5">
          <div className="text-xs font-semibold text-amber-300">
            {mode === 'umrah'
              ? isAr
                ? 'دليل العمرة الميسّر'
                : 'Al-Haram Sanctuary Companion'
              : isAr
              ? 'مناسك الحج خطوة بخطوة'
              : 'Sacred Hajj Pilgrimage Guide'}
          </div>
          <h2 className="font-editorial text-2xl md:text-3xl font-bold text-white">
            {mode === 'umrah'
              ? isAr
                ? 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً'
                : 'Umrah Manasik & Live Counters'
              : isAr
              ? 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ'
              : 'Hajj Manasik & Ritual Trackers'}
          </h2>
        </div>
      </div>

      {/* Interactive Tawaf & Sa'i Live Counters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative p-5 rounded-3xl bg-gradient-to-br from-[#072419] to-[#0b3928] text-white border-2 border-[var(--noor-gold-border)] flex items-center justify-between gap-4 overflow-hidden">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-65" />
          <CornerZakharefSVG position="bottom-right" className="w-7 h-7 opacity-65" />
          <div className="relative z-10 space-y-1">
            <div className="text-xs font-semibold text-amber-300">
              {isAr ? 'عداد أشواط الطواف' : 'Tawaf Round Counter'}
            </div>
            <div className="text-3xl font-extrabold tabular-nums">
              {tawafRound} / 7
            </div>
            <div className="text-xs text-emerald-100">
              {tawafRound === 7
                ? isAr
                  ? 'أتممت ٧ أشواط — صلِّ ركعتين خلف المقام'
                  : '7 rounds complete — pray 2 Rak’ahs'
                : isAr
                ? 'يبدأ وينتهي عند الحجر الأسود'
                : 'Starts & ends at the Black Stone'}
            </div>
          </div>
          <div className="relative z-10 flex flex-col gap-2">
            <button
              type="button"
              onClick={bumpTawaf}
              className="btn-noor-shimmer btn-noor-arch min-h-[48px] px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-sm"
            >
              {tawafRound === 7 ? (isAr ? 'شوط جديد' : 'Restart') : isAr ? '+ شوط' : '+1 Round'}
            </button>
            <button
              type="button"
              onClick={() => setTawafRound(0)}
              className="text-xs text-emerald-200 hover:text-white flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? 'تصفير' : 'Reset'}</span>
            </button>
          </div>
        </div>

        <div className="relative p-5 rounded-3xl bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] flex items-center justify-between gap-4 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-60" />
          <CornerZakharefSVG position="bottom-left" className="w-7 h-7 opacity-60" />
          <div className="relative z-10 space-y-1">
            <div className="text-xs font-semibold text-[var(--noor-gold)]">
              {isAr ? 'عداد السعي (الصفا ↔ المروة)' : 'Sa’i Lap Counter'}
            </div>
            <div className="font-editorial text-3xl font-bold tabular-nums text-[var(--noor-text)]">
              {saiLap} / 7
            </div>
            <div className="text-xs text-[var(--noor-text-muted)]">
              {saiLap === 0
                ? isAr
                  ? 'يبدأ من الصفا إلى المروة'
                  : 'Start at Safa → Marwah'
                : saiLap === 7
                ? isAr
                  ? 'انتهى السعي عند المروة'
                  : '7 laps completed at Marwah'
                : saiLap % 2 === 1
                ? isAr
                  ? 'الاتجاه الحالي: إلى الصفا'
                  : 'Next lap: Marwah → Safa'
                : isAr
                ? 'الاتجاه الحالي: إلى المروة'
                : 'Next lap: Safa → Marwah'}
            </div>
          </div>
          <div className="relative z-10 flex flex-col gap-2">
            <button
              type="button"
              onClick={bumpSai}
              className="btn-noor-primary btn-noor-arch min-h-[48px] px-5 py-2.5 font-extrabold text-sm"
            >
              {saiLap === 7 ? (isAr ? 'سعي جديد' : 'Restart') : isAr ? '+ شوط' : '+1 Lap'}
            </button>
            <button
              type="button"
              onClick={() => setSaiLap(0)}
              className="text-xs text-[var(--noor-text-muted)] hover:underline flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? 'تصفير' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      <ZakharefDivider />

      {/* Step-by-step Manasik Guide */}
      <div className="space-y-4">
        {steps.map((step) => (
          <div
            key={step.id}
            className="p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-3"
          >
            <h3 className="font-bold text-base text-[var(--noor-accent)]">
              {isAr ? step.titleAr : step.titleEn}
            </h3>
            <p className="text-sm text-[var(--noor-text)] leading-relaxed">
              {isAr ? step.summaryAr : step.summaryEn}
            </p>
            <div className="pt-3 border-t border-[var(--noor-hairline)] space-y-1">
              <p className="font-serif text-lg text-[var(--noor-text)] leading-loose text-right" dir="rtl">
                {step.duaAr}
              </p>
              <p className="text-xs text-[var(--noor-text-muted)]">{step.duaEn}</p>
            </div>
          </div>
        ))}
      </div>
    </IslamicPageFrame>
  );
}
