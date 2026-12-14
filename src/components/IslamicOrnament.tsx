import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function toArabicIndic(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? digits[Number(ch)] : ch))
    .join('');
}

export function GirihLatticePattern({
  id = 'noor-girih',
  className = 'opacity-[0.06] text-amber-200',
}: {
  id?: string;
  className?: string;
}) {
  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          {/* 8-Fold Khatam Rosette & Interlaced Octagon */}
          <path
            d="M36 4 L45 27 L68 36 L45 45 L36 68 L27 45 L4 36 L27 27 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
          <rect
            x="17"
            y="17"
            width="38"
            height="38"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.45"
          />
          <rect
            x="17"
            y="17"
            width="38"
            height="38"
            transform="rotate(45 36 36)"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.45"
          />
          <circle cx="36" cy="36" r="5" fill="none" stroke="currentColor" strokeWidth="0.55" />
          <circle cx="0" cy="0" r="6" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <circle cx="72" cy="0" r="6" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <circle cx="0" cy="72" r="6" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <circle cx="72" cy="72" r="6" fill="none" stroke="currentColor" strokeWidth="0.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/**
 * Ornate Arabesque Corner Zakharef Rosette (anchored cleanly in page margins).
 * Mirrors automatically for all 4 corners: tl | tr | bl | br (and longhand aliases).
 */
export type CornerZakharefPosition =
  | 'tl'
  | 'tr'
  | 'bl'
  | 'br'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export function CornerZakharefSVG({
  position = 'tl',
  className = 'w-11 h-11 md:w-14 md:h-14 text-[var(--noor-gold)] opacity-80',
}: {
  position?: CornerZakharefPosition;
  className?: string;
}) {
  const pos: 'tl' | 'tr' | 'bl' | 'br' =
    position === 'top-left'
      ? 'tl'
      : position === 'top-right'
      ? 'tr'
      : position === 'bottom-left'
      ? 'bl'
      : position === 'bottom-right'
      ? 'br'
      : position;

  const rotation =
    pos === 'tl'
      ? ''
      : pos === 'tr'
      ? 'scale-x-[-1]'
      : pos === 'bl'
      ? 'scale-y-[-1]'
      : 'scale-x-[-1] scale-y-[-1]';

  const hasPlacement = /\b(absolute|fixed|relative|sticky)\b/.test(className);
  const autoCornerPlacement = hasPlacement
    ? ''
    : pos === 'tl'
    ? 'absolute top-1.5 left-1.5'
    : pos === 'tr'
    ? 'absolute top-1.5 right-1.5'
    : pos === 'bl'
    ? 'absolute bottom-1.5 left-1.5'
    : 'absolute bottom-1.5 right-1.5';

  const autoColor = /\btext-/.test(className) ? '' : 'text-[var(--noor-gold)]';

  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none select-none ${autoCornerPlacement} ${autoColor} ${rotation} ${className}`}
      aria-hidden="true"
    >
      {/* Double Corner Frame Lines */}
      <path
        d="M3 56 V11 Q3 3 11 3 H56"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8.5 48 V14 Q8.5 8.5 14 8.5 H48"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />

      {/* Arabesque Scrollwork Vine */}
      <path
        d="M12 34 C12 22, 22 12, 34 12 C28 18, 22 24, 18 30 C16 33, 14 35, 12 34 Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M11 45 C15 41, 18 37, 17 32 C22 25, 25 22, 32 17 C37 18, 41 15, 45 11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* 8-Point Corner Khatam Star Medallion */}
      <g transform="translate(15 15)">
        <polygon
          points="0,-7 2.1,-2.1 7,0 2.1,2.1 0,7 -2.1,2.1 -7,0 -2.1,-2.1"
          fill="currentColor"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeWidth="0.95"
        />
        <circle cx="0" cy="0" r="2.1" fill="currentColor" />
      </g>

      {/* Pearl Terminal Accents */}
      <circle cx="52" cy="8.5" r="1.4" fill="currentColor" fillOpacity="0.8" />
      <circle cx="8.5" cy="52" r="1.4" fill="currentColor" fillOpacity="0.8" />
      <circle cx="29" cy="29" r="1.2" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

/**
 * Centered Top Mihrab Crown Ornament for Illuminated Pages & Hero Frame
 */
export function MihrabCrownCrest({
  className = 'text-[var(--noor-gold)]',
}: {
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 220 26" className="w-44 md:w-56 h-6">
        <line
          x1="4"
          y1="14"
          x2="78"
          y2="14"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeOpacity="0.45"
        />
        <line
          x1="142"
          y1="14"
          x2="216"
          y2="14"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeOpacity="0.45"
        />
        <path
          d="M78 14 C89 14, 96 4, 110 3 C124 4, 131 14, 142 14 C131 14, 124 23, 110 24 C96 23, 89 14, 78 14 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <polygon
          points="110,7 112.4,11.6 117,14 112.4,16.4 110,21 107.6,16.4 103,14 107.6,11.6"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <circle cx="88" cy="14" r="1.5" fill="currentColor" fillOpacity="0.7" />
        <circle cx="132" cy="14" r="1.5" fill="currentColor" fillOpacity="0.7" />
      </svg>
    </div>
  );
}

/**
 * Geometric Zakharef Frieze Section Divider
 */
export function ZakharefDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 py-1 text-[var(--noor-gold)] select-none ${className}`}
      aria-hidden="true"
    >
      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[var(--noor-gold-border)] to-[var(--noor-gold-border)]" />
      <svg viewBox="0 0 36 18" className="w-9 h-4 shrink-0">
        <polygon
          points="18,1.5 21,6.5 26,9 21,11.5 18,16.5 15,11.5 10,9 15,6.5"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="18" cy="9" r="1.8" fill="currentColor" />
        <circle cx="4" cy="9" r="1.3" fill="currentColor" fillOpacity="0.6" />
        <circle cx="32" cy="9" r="1.3" fill="currentColor" fillOpacity="0.6" />
      </svg>
      <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[var(--noor-gold-border)] to-[var(--noor-gold-border)]" />
    </div>
  );
}

/**
 * Signature Illuminated Manuscript Frame (Zakharef Page Wrapper)
 * Renders double burnished gold borders, 4 corner arabesque rosettes,
 * optional Mihrab top crown crest, and unified masthead header.
 */
export function IslamicPageFrame({
  children,
  title,
  subtitle,
  backLabel,
  onBack,
  rightSlot,
  className = '',
  compact = false,
  showCrown = true,
  patternId = 'page-frame-girih',
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
  compact?: boolean;
  showCrown?: boolean;
  patternId?: string;
}) {
  return (
    <section
      className={`noor-zakharef-frame relative rounded-[22px] sm:rounded-[28px] overflow-hidden animate-fadeIn ${
        compact ? 'p-3.5 sm:p-5 md:p-6' : 'p-4 sm:p-6 md:p-8'
      } ${className}`}
    >
      {/* Ultra-soft geometric illumination across header border band */}
      <GirihLatticePattern
        id={patternId}
        className="opacity-[0.032] dark:opacity-[0.045] text-[var(--noor-gold)]"
      />

      {/* Recessed Illuminated Inner Manuscript Hairline Rule */}
      <div
        className="pointer-events-none absolute inset-[5px] sm:inset-[7px] rounded-[17px] sm:rounded-[21px] border border-[var(--noor-gold-border)] opacity-60"
        aria-hidden="true"
      />

      {/* 4 Ornate Corner Zakharef Rosettes */}
      <CornerZakharefSVG
        position="tl"
        className="absolute top-[5px] left-[5px] sm:top-[7px] sm:left-[7px] w-7 h-7 sm:w-11 sm:h-11 text-[var(--noor-gold)] opacity-85"
      />
      <CornerZakharefSVG
        position="tr"
        className="absolute top-[5px] right-[5px] sm:top-[7px] sm:right-[7px] w-7 h-7 sm:w-11 sm:h-11 text-[var(--noor-gold)] opacity-85"
      />
      <CornerZakharefSVG
        position="bl"
        className="absolute bottom-[5px] left-[5px] sm:bottom-[7px] sm:left-[7px] w-7 h-7 sm:w-11 sm:h-11 text-[var(--noor-gold)] opacity-85"
      />
      <CornerZakharefSVG
        position="br"
        className="absolute bottom-[5px] right-[5px] sm:bottom-[7px] sm:right-[7px] w-7 h-7 sm:w-11 sm:h-11 text-[var(--noor-gold)] opacity-85"
      />

      <div className="relative z-10 space-y-4 sm:space-y-5">
        {showCrown && <MihrabCrownCrest className="-mt-1 text-[var(--noor-gold)]" />}

        {(onBack || title || rightSlot) && (
          <header className="space-y-3.5 sm:space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="btn-noor-secondary min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>{backLabel || 'Back'}</span>
                  </button>
                )}

                {title && (
                  <div className="text-start min-w-0 flex-1">
                    <h2 className="font-editorial text-xl sm:text-2xl md:text-[28px] font-bold tracking-tight text-[var(--noor-text)] leading-tight">
                      {title}
                    </h2>
                    {subtitle && (
                      <p className="text-xs text-[var(--noor-text-muted)] mt-0.5 leading-relaxed">
                        {subtitle}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {rightSlot && <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">{rightSlot}</div>}
            </div>
            <ZakharefDivider />
          </header>
        )}

        {children}
      </div>
    </section>
  );
}

export function HijriMoonIcon({
  hijriDay,
  size = 24,
  className = '',
}: {
  hijriDay: number;
  size?: number;
  className?: string;
}) {
  const day = Math.max(1, Math.min(30, hijriDay || 1));
  const phase = (day - 1) / 29;
  const illumination = 1 - Math.abs(phase - 0.5) * 2;

  const isWaxing = phase <= 0.5;
  const shift = (isWaxing ? -1 : 1) * (illumination * 14);
  const maskId = `moon-mask-${day}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      aria-label={`Hijri day ${day} lunar phase`}
    >
      <defs>
        <mask id={maskId}>
          <rect width="32" height="32" fill="black" />
          <circle cx="16" cy="16" r="11" fill="white" />
          {illumination < 0.94 && <circle cx={16 + shift} cy="15.2" r="10.2" fill="black" />}
        </mask>
      </defs>
      <circle cx="16" cy="16" r="11" fill="rgba(253, 230, 138, 0.14)" />
      <circle cx="16" cy="16" r="11" fill="#fde68a" mask={`url(#${maskId})`} />
    </svg>
  );
}

export function SurahUnwanCartouche({
  surahNumber,
  arabicName,
  englishName,
  meaning,
  revelationType,
  ayahCount,
  isAr,
}: {
  surahNumber: number;
  arabicName: string;
  englishName: string;
  meaning: string;
  revelationType: string;
  ayahCount: number;
  isAr: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#083827] via-[#0e523a] to-[#083827] text-white px-6 py-5 border-2 border-amber-300/45 shadow-md">
      <GirihLatticePattern id={`unwan-${surahNumber}`} className="opacity-[0.12] text-amber-200" />
      <CornerZakharefSVG position="tl" className="absolute top-1 left-1 w-9 h-9 text-amber-300/75" />
      <CornerZakharefSVG position="tr" className="absolute top-1 right-1 w-9 h-9 text-amber-300/75" />
      <CornerZakharefSVG position="bl" className="absolute bottom-1 left-1 w-9 h-9 text-amber-300/75" />
      <CornerZakharefSVG position="br" className="absolute bottom-1 right-1 w-9 h-9 text-amber-300/75" />
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-start px-3">
        <div className="space-y-0.5">
          <div className="text-[11px] font-semibold text-amber-200/95 tabular-nums">
            {isAr
              ? `السورة ${toArabicIndic(surahNumber)} · ${revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · ${toArabicIndic(ayahCount)} آية`
              : `Surah ${surahNumber} · ${revelationType} · ${ayahCount} Ayahs`}
          </div>
          <div className="text-lg font-bold tracking-tight text-white">
            {englishName} <span className="text-emerald-200/90 font-normal text-sm">· {meaning}</span>
          </div>
        </div>

        <div className="px-5 py-1.5 rounded-xl border border-amber-300/50 bg-black/25 font-serif text-2xl md:text-3xl font-bold text-amber-200 shadow-inner">
          {arabicName}
        </div>
      </div>
    </div>
  );
}

export function AyahEndRosette({ number }: { number: number }) {
  return (
    <span
      className="inline-flex items-center justify-center align-middle mx-1.5 text-amber-700 dark:text-amber-300 font-serif text-base select-none"
      aria-label={`Ayah ${number}`}
    >
      ﴿{toArabicIndic(number)}﴾
    </span>
  );
}
