import React from 'react';
import { X, Sun, Moon, Check, Palette, Sparkles } from 'lucide-react';
import { Language, NoorStyleMode } from '../types';
import { NOOR_ART } from '../assets/noorArt';
import { CornerZakharefSVG, ZakharefDivider } from './IslamicOrnament';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  styleMode: NoorStyleMode;
  onChangeStyleMode: (mode: NoorStyleMode) => void;
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
}

interface StyleThemeDef {
  id: NoorStyleMode;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  inspirationEn: string;
  inspirationAr: string;
  previewImg: string;
  swatchesLight: [string, string, string];
  swatchesDark: [string, string, string];
}

export const NOOR_STYLE_THEMES: StyleThemeDef[] = [
  {
    id: 'medina',
    nameEn: 'Medina Sanctuary',
    nameAr: 'روضة المدينة',
    descEn: 'Warm alabaster parchment, oasis emerald & burnished brass.',
    descAr: 'رخام المدينة الدافئ مع الزمرد النبوي ولمسات النحاس المذهب.',
    inspirationEn: 'Pillars & Prophet’s Mosque Courtyard',
    inspirationAr: 'وحي المسجد النبوي الشريف',
    previewImg: NOOR_ART.heroMedina,
    swatchesLight: ['#eee6d3', '#0c4d37', '#b47b14'],
    swatchesDark: ['#04110b', '#0a2016', '#f4c456'],
  },
  {
    id: 'andalusia',
    nameEn: 'Andalusian Night',
    nameAr: 'ليالي الأندلس',
    descEn: 'Moorish lapis indigo, courtyard tile & Nasrid lantern gold.',
    descAr: 'زرقة قصر الحمراء واللازورد الأندلسي مع إضاءة الفوانيس الذهبية.',
    inspirationEn: 'Alhambra & Córdoba Courtyards',
    inspirationAr: 'قصر الحمراء وقرطبة',
    previewImg: NOOR_ART.heroAndalusia,
    swatchesLight: ['#e5ebf2', '#124669', '#b0741f'],
    swatchesDark: ['#050c1d', '#0b1834', '#ebbe6e'],
  },
  {
    id: 'makkah',
    nameEn: 'Makkah Marble & OLED',
    nameAr: 'حرم مكة والليلي الصافي',
    descEn: 'Travertine marble in daylight; pure true-black Kiswah OLED at night.',
    descAr: 'رخام الحرم المضيء نهاراً مع الوضع الأسود العميق الصافي ليلاً.',
    inspirationEn: 'Kaaba Kiswah Gold & True Black OLED',
    inspirationAr: 'وحي الكعبة المشرفة وتطبيق ترتيل',
    previewImg: NOOR_ART.kaabaPilgrimage,
    swatchesLight: ['#f2ede2', '#1b1b1f', '#a97f26'],
    swatchesDark: ['#020203', '#0a0a0d', '#f0c857'],
  },
  {
    id: 'damascus',
    nameEn: 'Damascus Botanical',
    nameAr: 'حدائق الشام',
    descEn: 'Sage limestone, deep cedar forest & warm rose-bronze accents.',
    descAr: 'الحجر الشامي وأشجار الأرز والزيتون مع لمسات البرونز الدافئ.',
    inspirationEn: 'Umayyad Heritage & Earthy Serenity',
    inspirationAr: 'العمارة الأموية والسكينة التراثية',
    previewImg: NOOR_ART.prophetsScroll,
    swatchesLight: ['#e1eadf', '#14503b', '#9e563a'],
    swatchesDark: ['#06130e', '#0d231b', '#ecb86c'],
  },
];

export default function StyleModeModal({
  isOpen,
  onClose,
  lang,
  styleMode,
  onChangeStyleMode,
  darkMode,
  onToggleDarkMode,
}: Props) {
  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'مظهر التطبيق والأجواء' : 'Sanctuary Style and Atmosphere'}
    >
      <div
        className="noor-zakharef-frame noor-scroll-contain relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] p-6 md:p-8 space-y-5 text-[var(--noor-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerZakharefSVG
          position="tl"
          className="absolute top-[6px] left-[6px] w-9 h-9 text-[var(--noor-gold)] opacity-80"
        />
        <CornerZakharefSVG
          position="tr"
          className="absolute top-[6px] right-[6px] w-9 h-9 text-[var(--noor-gold)] opacity-80"
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--noor-gold)]">
              <Palette className="w-4 h-4" />
              <span>{isAr ? 'استوديو المظهر والأجواء' : 'Sanctuary Style & Atmosphere'}</span>
            </div>
            <h2 className="font-editorial text-2xl font-bold">
              {isAr ? 'اختر هوية نور البصرية' : 'Curated Islamic Visual Modes'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-noor-secondary min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
            aria-label="Close style studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ZakharefDivider />

        {/* Light / Night Mode Segmented Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/45">
          <button
            type="button"
            onClick={() => onToggleDarkMode(false)}
            className={`flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              !darkMode
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <span>{isAr ? 'إشراقة النهار' : 'Daylight Alabaster'}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleDarkMode(true)}
            className={`flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              darkMode
                ? 'btn-noor-primary'
                : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>{isAr ? 'سكون الليل' : 'Night Sanctuary'}</span>
          </button>
        </div>

        {/* 4 Illustrated Islamic Style Themes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {NOOR_STYLE_THEMES.map((theme) => {
            const active = styleMode === theme.id;
            const swatches = darkMode ? theme.swatchesDark : theme.swatchesLight;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChangeStyleMode(theme.id)}
                className={`group text-start rounded-2xl overflow-hidden border-2 transition-all active:scale-[0.985] ${
                  active
                    ? 'border-[var(--noor-gold)] ring-2 ring-[var(--noor-gold)]/25 shadow-lg'
                    : 'border-[var(--noor-hairline-strong)] hover:border-[var(--noor-gold-border)]'
                }`}
              >
                <div className="relative h-28 overflow-hidden bg-emerald-950">
                  <img
                    src={theme.previewImg}
                    alt={isAr ? theme.nameAr : theme.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 text-white">
                    <span className="font-editorial text-base font-bold leading-tight">
                      {isAr ? theme.nameAr : theme.nameEn}
                    </span>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0 shadow">
                        <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-[var(--noor-surface)] space-y-2.5">
                  <div className="text-[11px] font-semibold text-[var(--noor-gold)] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span className="truncate">{isAr ? theme.inspirationAr : theme.inspirationEn}</span>
                  </div>
                  <p className="text-xs text-[var(--noor-text-muted)] leading-relaxed line-clamp-2">
                    {isAr ? theme.descAr : theme.descEn}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    {swatches.map((hex, sIdx) => (
                      <span
                        key={sIdx}
                        className="w-5 h-5 rounded-full border border-black/15 dark:border-white/25"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
