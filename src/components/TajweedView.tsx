import React, { useState, useRef, useEffect } from 'react';
import { Volume2, Square } from 'lucide-react';
import { TAJWEED_RULES, TajweedRule } from '../data/islamicKnowledge';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

const CATEGORIES: { key: 'all' | TajweedRule['category']; en: string; ar: string }[] = [
  { key: 'all', en: 'All Rules', ar: 'جميع الأحكام' },
  { key: 'noon', en: 'Noon Sakinah', ar: 'النون الساكنة' },
  { key: 'meem', en: 'Meem Sakinah', ar: 'الميم الساكنة' },
  { key: 'qalqalah', en: 'Qalqalah', ar: 'القلقلة' },
  { key: 'madd', en: 'Madd (Elongation)', ar: 'المدود' },
];

export default function TajweedView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [cat, setCat] = useState<'all' | TajweedRule['category']>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const filtered = cat === 'all' ? TAJWEED_RULES : TAJWEED_RULES.filter((r) => r.category === cat);

  const playExample = (rule: TajweedRule) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (playingId === rule.id) {
      setPlayingId(null);
      return;
    }
    const s3 = String(rule.audioSurah).padStart(3, '0');
    const a3 = String(rule.audioAyah).padStart(3, '0');
    const url = `https://everyayah.com/data/Husary_128kbps/${s3}${a3}.mp3`;
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingId(rule.id);
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'أحكام التجويد الميسّرة' : 'Interactive Tajweed Rules Guide'}
      subtitle={isAr ? 'شرح مبسط مع أمثلة قرآنية مسموعة بصوت الحصري' : 'Rules & Live Quranic Examples (Al-Husary)'}
      patternId="tajweed-zakharef"
      className="animate-fadeIn"
    >
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCat(c.key)}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              cat === c.key ? 'btn-noor-primary' : 'btn-noor-secondary'
            }`}
          >
            {isAr ? c.ar : c.en}
          </button>
        ))}
      </div>

      <ZakharefDivider />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((rule) => {
          const isPlaying = playingId === rule.id;
          return (
            <div
              key={rule.id}
              className="relative p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-3 flex flex-col justify-between overflow-hidden"
            >
              <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-50" />
              <div className="relative z-10 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-[var(--noor-accent)]">
                    {isAr ? rule.titleAr : rule.titleEn}
                  </h3>
                  <span className="text-xs font-serif font-bold text-[var(--noor-gold)] shrink-0" dir="rtl">
                    {rule.letters}
                  </span>
                </div>

                <p className="text-sm text-[var(--noor-text)] leading-relaxed">
                  {isAr ? rule.descAr : rule.descEn}
                </p>
              </div>

              <div className="relative z-10 pt-3 border-t border-[var(--noor-hairline)] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[var(--noor-text-muted)]">{rule.exampleRef}</div>
                    <div className="font-serif text-xl font-bold text-[var(--noor-text)] mt-0.5" dir="rtl">
                      {rule.exampleAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => playExample(rule)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                      isPlaying
                        ? 'bg-amber-400 text-emerald-950 border border-amber-500'
                        : 'btn-noor-primary'
                    }`}
                  >
                    {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? (isAr ? 'إيقاف' : 'Stop') : isAr ? 'استماع' : 'Hear'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </IslamicPageFrame>
  );
}
