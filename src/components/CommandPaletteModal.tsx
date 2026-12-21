import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Sparkles, Landmark, ArrowRight, Compass } from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { FULL_PROPHETS_STORIES } from '../data/prophetsStoriesFull';
import { NAMES_OF_ALLAH } from '../data/islamicData';
import { Language, QuranSurahFull } from '../types';
import { loadFullQuran, searchQuranVerses } from '../utils/quranSearch';
import { CornerZakharefSVG } from './IslamicOrnament';

export interface CommandServiceItem {
  id: string;
  en: string;
  ar: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  services: CommandServiceItem[];
  onSelectService: (tabId: string) => void;
  onSelectSurah: (surahNumber: number) => void;
  onSelectVerse?: (surahNumber: number, ayahNumber: number) => void;
  onSelectProphet: () => void;
  onSelectNamesSearch: (query: string) => void;
}

export default function CommandPaletteModal({
  isOpen,
  onClose,
  lang,
  services,
  onSelectService,
  onSelectSurah,
  onSelectVerse,
  onSelectProphet,
  onSelectNamesSearch,
}: Props) {
  const isAr = lang === 'ar';
  const [query, setQuery] = useState<string>('');
  const [quranData, setQuranData] = useState<QuranSurahFull[] | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
      if (!quranData) {
        loadFullQuran()
          .then((d) => setQuranData(d))
          .catch(() => {});
      }
    }
  }, [isOpen, quranData]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const q = query.trim().toLowerCase();

  const matchedServices = useMemo(() => {
    if (!q) return services.slice(0, 6);
    return services
      .filter((s) => s.en.toLowerCase().includes(q) || s.ar.includes(query.trim()))
      .slice(0, 6);
  }, [q, query, services]);

  const matchedSurahs = useMemo(() => {
    if (!q) return ALL_114_SURAHS.slice(0, 4);
    return ALL_114_SURAHS.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.name.includes(query.trim()) ||
        String(s.number) === q
    ).slice(0, 5);
  }, [q, query]);

  const matchedProphets = useMemo(() => {
    if (!q) return [];
    return FULL_PROPHETS_STORIES.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.includes(query.trim()) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.titleAr.includes(query.trim())
    ).slice(0, 4);
  }, [q, query]);

  const matchedNames = useMemo(() => {
    if (!q) return [];
    return NAMES_OF_ALLAH.filter(
      (n) =>
        n.name.includes(query.trim()) ||
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [q, query]);

  const matchedVerses = useMemo(() => {
    if (!quranData || query.trim().length < 3) return [];
    return searchQuranVerses(quranData, query, 5);
  }, [quranData, query]);

  const handleQuickEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    if (matchedSurahs.length > 0 && q) {
      onSelectSurah(matchedSurahs[0].number);
      onClose();
    } else if (matchedServices.length > 0) {
      onSelectService(matchedServices[0].id);
      onClose();
    } else if (matchedVerses.length > 0) {
      const v = matchedVerses[0];
      if (onSelectVerse) onSelectVerse(v.surahNumber, v.ayahNumber);
      else onSelectSurah(v.surahNumber);
      onClose();
    } else if (matchedProphets.length > 0) {
      onSelectProphet();
      onClose();
    } else if (matchedNames.length > 0) {
      onSelectNamesSearch(matchedNames[0].transliteration);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/65 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'البحث السريع في نور' : 'Quick Search Noor'}
    >
      <div
        className="noor-zakharef-frame relative w-full max-w-2xl rounded-[26px] shadow-2xl overflow-hidden text-[var(--noor-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerZakharefSVG
          position="tl"
          className="absolute top-[5px] left-[5px] w-7 h-7 text-[var(--noor-gold)] opacity-75"
        />
        <CornerZakharefSVG
          position="tr"
          className="absolute top-[5px] right-[5px] w-7 h-7 text-[var(--noor-gold)] opacity-75"
        />

        {/* Search Bar */}
        <div className="relative z-10 flex items-center gap-3 px-6 py-4 border-b border-[var(--noor-gold-border)]/45">
          <Search className="w-5 h-5 text-[var(--noor-gold)] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleQuickEnter}
            placeholder={
              isAr
                ? 'ابحث عن آية قرآنية، سورة، نبي، اسم من أسماء الله، أو قسم...'
                : 'Search any Quran verse, Surah (1-114), Prophet, Name, or Service...'
            }
            className="w-full bg-transparent text-sm md:text-base outline-none placeholder-[var(--noor-text-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            className="btn-noor-secondary min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center"
            aria-label="Close quick search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="noor-scroll-contain relative z-10 max-h-[62vh] overflow-y-auto p-5 space-y-5">
          {matchedServices.length > 0 && (
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold text-[var(--noor-gold)]">
                {isAr ? 'الخدمات والأقسام' : 'Services & Tools'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedServices.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      onSelectService(srv.id);
                      onClose();
                    }}
                    className="btn-noor-secondary min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 text-start"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Compass className="w-3.5 h-3.5 shrink-0 text-[var(--noor-gold)]" />
                      <span className="truncate">{isAr ? srv.ar : srv.en}</span>
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isAr ? 'rotate-180' : ''}`} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedSurahs.length > 0 && (
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold text-[var(--noor-gold)]">
                {isAr ? 'سور القرآن الكريم' : 'Holy Quran Surahs'}
              </div>
              <div className="space-y-1">
                {matchedSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      onSelectSurah(s.number);
                      onClose();
                    }}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl hover:bg-[var(--noor-surface-muted)] flex items-center justify-between gap-3 text-start transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 text-[var(--noor-gold)] shrink-0" />
                      <span className="text-xs font-bold tabular-nums">
                        {s.number}. {s.englishName}
                      </span>
                      <span className="text-[11px] text-[var(--noor-text-muted)] truncate">
                        · {s.numberOfAyahs} {isAr ? 'آية' : 'Ayahs'}
                      </span>
                    </div>
                    <span className="font-serif text-lg text-[var(--noor-accent)] shrink-0">
                      {s.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedProphets.length > 0 && (
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold text-[var(--noor-gold)]">
                {isAr ? 'قصص الأنبياء' : 'Stories of the Prophets'}
              </div>
              <div className="space-y-1">
                {matchedProphets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProphet();
                      onClose();
                    }}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl hover:bg-[var(--noor-surface-muted)] flex items-center justify-between gap-3 text-start transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Landmark className="w-4 h-4 text-[var(--noor-gold)] shrink-0" />
                      <span className="text-xs font-bold truncate">
                        {isAr ? p.nameAr : p.nameEn}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--noor-text-muted)] truncate">
                      {isAr ? p.titleAr : p.titleEn}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedNames.length > 0 && (
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold text-[var(--noor-gold)]">
                {isAr ? 'أسماء الله الحسنى' : '99 Names of Allah'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {matchedNames.map((n) => (
                  <button
                    key={n.transliteration}
                    type="button"
                    onClick={() => {
                      onSelectNamesSearch(n.transliteration);
                      onClose();
                    }}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[var(--noor-surface-muted)] hover:border hover:border-[var(--noor-gold)] flex items-center justify-between gap-2 text-start"
                  >
                    <span className="flex items-center gap-2 text-xs font-bold truncate">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--noor-gold)] shrink-0" />
                      <span className="truncate">{n.transliteration}</span>
                    </span>
                    <span className="font-serif text-base text-[var(--noor-accent)] shrink-0">
                      {n.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedVerses.length > 0 && (
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold text-[var(--noor-gold)]">
                {isAr ? 'آيات القرآن الكريم المطابقة' : 'Matching Quran Verses'}
              </div>
              <div className="space-y-1.5">
                {matchedVerses.map((v) => (
                  <button
                    key={`${v.surahNumber}:${v.ayahNumber}`}
                    type="button"
                    onClick={() => {
                      if (onSelectVerse) {
                        onSelectVerse(v.surahNumber, v.ayahNumber);
                      } else {
                        onSelectSurah(v.surahNumber);
                      }
                      onClose();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--noor-surface-muted)]/70 hover:bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/35 text-start space-y-1 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--noor-gold)]">
                      <span>
                        {isAr
                          ? `${v.surahNameAr} · آية ${v.ayahNumber}`
                          : `${v.surahNameEn} · Ayah ${v.ayahNumber}`}
                      </span>
                      <span>{isAr ? 'فتح الآية' : 'Open'}</span>
                    </div>
                    <p dir="rtl" className="font-serif text-base text-[var(--noor-text)] line-clamp-2 text-right">
                      {v.ar}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {q &&
            matchedServices.length === 0 &&
            matchedSurahs.length === 0 &&
            matchedProphets.length === 0 &&
            matchedNames.length === 0 &&
            matchedVerses.length === 0 && (
              <div className="py-10 text-center text-xs text-[var(--noor-text-muted)]">
                {isAr ? 'لم يتم العثور على نتائج مطابقة.' : 'No matching results found.'}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
