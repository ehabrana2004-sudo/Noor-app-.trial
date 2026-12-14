import React, { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, Repeat, Volume2, Square, ChevronDown, Search, CheckCircle2 } from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { Language, QuranSurahFull } from '../types';
import {
  AyahEndRosette,
  CornerZakharefSVG,
  IslamicPageFrame,
  SurahUnwanCartouche,
  ZakharefDivider,
} from './IslamicOrnament';

interface Props {
  lang: Language;
  selectedSurah: number;
  setSelectedSurah: (num: number) => void;
  onBack: () => void;
}

const AYAH_RECITERS = [
  { id: 'Alafasy_128kbps', label: 'مشاري راشد العفاسي · Alafasy' },
  { id: 'Husary_128kbps', label: 'محمود خليل الحصري · Al-Husary' },
  { id: 'Minshawy_Murattal_128kbps', label: 'محمد صديق المنشاوي · Al-Minshawi' },
  { id: 'Yasser_Ad-Dussary_128kbps', label: 'ياسر الدوسري · Yasser Al-Dossari' },
  { id: 'Abdul_Basit_Murattal_192kbps', label: 'عبد الباسط عبد الصمد · Abdul Basit' },
  { id: 'MaherAlMuaiqly128kbps', label: 'ماهر المعيقلي · Maher Al-Muaiqly' },
  { id: 'Abu_Bakr_Ash-Shaatree_128kbps', label: 'أبو بكر الشاطري · Abu Bakr Al-Shatri' },
];

let hifzQuranCache: QuranSurahFull[] | null = null;

export default function HifzView({ lang, selectedSurah, setSelectedSurah, onBack }: Props) {
  const isAr = lang === 'ar';
  const [surahData, setSurahData] = useState<QuranSurahFull | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [maskVerses, setMaskVerses] = useState<boolean>(true);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [masteredAyahs, setMasteredAyahs] = useState<Record<number, boolean>>({});
  const [repeatCount, setRepeatCount] = useState<number>(3);
  const [currentRepeatIdx, setCurrentRepeatIdx] = useState<number>(0);
  const [ayahReciter, setAyahReciter] = useState<string>(AYAH_RECITERS[0].id);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);

  // Closed-by-default searchable Surah dropdown
  const [surahMenuOpen, setSurahMenuOpen] = useState<boolean>(false);
  const [surahQuery, setSurahQuery] = useState<string>('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const repeatRef = useRef<number>(repeatCount);
  repeatRef.current = repeatCount;

  const meta = ALL_114_SURAHS.find((s) => s.number === selectedSurah) || ALL_114_SURAHS[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSurahMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setRevealedAyahs({});
      setMasteredAyahs({});
      if (audioRef.current) {
        audioRef.current.pause();
        setPlayingAyah(null);
      }
      try {
        if (!hifzQuranCache) {
          const res = await fetch('/data/quran-full.json');
          if (res.ok) hifzQuranCache = await res.json();
        }
        if (active && hifzQuranCache) {
          setSurahData(hifzQuranCache.find((s) => s.number === selectedSurah) || null);
          setLoading(false);
          return;
        }
      } catch {}
      try {
        const r1 = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/quran-uthmani`).then((r) =>
          r.json()
        );
        if (active && r1.code === 200) {
          setSurahData({
            number: selectedSurah,
            ayahs: r1.data.ayahs.map((a: { numberInSurah: number; text: string }) => ({
              n: a.numberInSurah,
              ar: a.text,
              en: '',
              tf: '',
            })),
          });
        }
      } catch {
        if (active) setSurahData(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedSurah]);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const playAyahLoop = (ayahNum: number) => {
    const s3 = String(selectedSurah).padStart(3, '0');
    const a3 = String(ayahNum).padStart(3, '0');
    const url = `https://everyayah.com/data/${ayahReciter}/${s3}${a3}.mp3`;
    if (audioRef.current) audioRef.current.pause();
    if (playingAyah === ayahNum) {
      setPlayingAyah(null);
      setCurrentRepeatIdx(0);
      return;
    }

    let iteration = 1;
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingAyah(ayahNum);
    setCurrentRepeatIdx(1);

    audio.onended = () => {
      if (iteration < repeatRef.current) {
        iteration += 1;
        setCurrentRepeatIdx(iteration);
        audio.currentTime = 0;
        audio.play().catch(() => setPlayingAyah(null));
      } else {
        setPlayingAyah(null);
        setCurrentRepeatIdx(0);
      }
    };
    audio.onerror = () => {
      setPlayingAyah(null);
      setCurrentRepeatIdx(0);
    };
    audio.play().catch(() => {
      setPlayingAyah(null);
      setCurrentRepeatIdx(0);
    });
  };

  const normalizeAr = (text: string) =>
    text
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .trim()
      .toLowerCase();

  const normalizedQuery = normalizeAr(surahQuery);
  const filteredSurahs = ALL_114_SURAHS.filter(
    (s) =>
      s.englishName.toLowerCase().includes(surahQuery.trim().toLowerCase()) ||
      normalizeAr(s.name).includes(normalizedQuery) ||
      String(s.number) === surahQuery.trim()
  );

  const masteredCount = Object.values(masteredAyahs).filter(Boolean).length;
  const totalAyahs = surahData?.ayahs.length || meta.numberOfAyahs;

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع لبوابة القرآن' : 'Back to Quran'}
      title={isAr ? 'استوديو الحفظ والمراجعة' : 'Hifz & Memorization Studio'}
      subtitle={
        isAr
          ? 'أخفِ الآيات لاختبار استحضارك، وكرّر تلاوة كل آية لتثبيت الحفظ'
          : 'Hide verses for recall drills, peek on tap, and loop any Ayah for memorization'
      }
      patternId="hifz-zakharef-frame"
      className="animate-fadeIn"
    >
      {/* Top Controls: Closed-by-default Searchable Surah Dropdown + Reciter + Repeat */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        {/* Searchable Surah Dropdown */}
        <div ref={dropdownRef} className="md:col-span-5 relative">
          <button
            type="button"
            onClick={() => setSurahMenuOpen((v) => !v)}
            className="btn-noor-secondary w-full min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between gap-2"
          >
            <span className="truncate">
              {meta.number}. {isAr ? meta.name : `${meta.englishName} (${meta.name})`}
            </span>
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${surahMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {surahMenuOpen && (
            <div className="absolute z-30 mt-2 inset-x-0 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold-border)] shadow-2xl p-2.5 space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[var(--noor-text-muted)]" />
                <input
                  type="search"
                  autoFocus
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم أو رقم السورة...' : 'Search Surah name or number...'}
                  className="noor-input w-full ps-9 pe-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1">
                {filteredSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      setSelectedSurah(s.number);
                      setSurahMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 text-start transition-colors ${
                      s.number === selectedSurah ? 'btn-noor-primary font-bold' : 'hover:bg-[var(--noor-surface-muted)]'
                    }`}
                  >
                    <span className="truncate tabular-nums">
                      {s.number}. {isAr ? s.name : s.englishName}
                    </span>
                    <span className="font-serif text-sm shrink-0">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ayah Reciter Select */}
        <div className="md:col-span-4">
          <select
            value={ayahReciter}
            onChange={(e) => setAyahReciter(e.target.value)}
            className="noor-input w-full min-h-[46px] px-3.5 py-2 rounded-xl text-xs font-semibold"
            aria-label={isAr ? 'قارئ التحفيظ' : 'Hifz Reciter'}
          >
            {AYAH_RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mask Toggle Button */}
        <div className="md:col-span-3">
          <button
            type="button"
            onClick={() => {
              setMaskVerses((v) => !v);
              setRevealedAyahs({});
            }}
            className="btn-noor-primary w-full min-h-[46px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
          >
            {maskVerses ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>
              {maskVerses
                ? isAr
                  ? 'إظهار الآيات'
                  : 'Show All Verses'
                : isAr
                ? 'إخفاء للاختبار'
                : 'Mask for Recall'}
            </span>
          </button>
        </div>
      </div>

      {/* Loop Repetition & Memorization Progress Bar */}
      <div className="relative p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-50" />
        <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--noor-accent)]">
          <Repeat className="w-4 h-4 text-[var(--noor-gold)]" />
          <span>{isAr ? 'عدد تكرار الآية:' : 'Loop Count:'}</span>
          {[1, 3, 5, 10].map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => setRepeatCount(cnt)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold transition-all ${
                repeatCount === cnt ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {cnt}×
            </button>
          ))}
        </div>

        <div className="relative z-10 text-xs font-bold text-[var(--noor-text)] tabular-nums">
          {isAr
            ? `تمت مراجعة ${masteredCount} من ${totalAyahs} آية`
            : `${masteredCount} / ${totalAyahs} Ayahs Marked Memorized`}
        </div>
      </div>

      <SurahUnwanCartouche
        surahNumber={meta.number}
        arabicName={meta.name}
        englishName={meta.englishName}
        meaning={meta.englishNameTranslation}
        revelationType={meta.revelationType}
        ayahCount={meta.numberOfAyahs}
        isAr={isAr}
      />

      <ZakharefDivider />

      {loading ? (
        <div className="py-16 text-center text-sm text-[var(--noor-text-muted)]">
          {isAr ? 'جاري تجهيز آيات الحفظ...' : 'Preparing Hifz verses...'}
        </div>
      ) : !surahData ? (
        <div className="py-16 text-center text-sm text-[var(--noor-text-muted)]">
          {isAr ? 'تعذر تحميل السورة.' : 'Could not load Surah.'}
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pe-1">
          {surahData.ayahs.map((ayah) => {
            const isMasked = maskVerses && !revealedAyahs[ayah.n];
            const isPlaying = playingAyah === ayah.n;
            const isMastered = !!masteredAyahs[ayah.n];

            return (
              <div
                key={ayah.n}
                className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                  isMastered
                    ? 'bg-emerald-900/10 dark:bg-amber-400/10 border-[var(--noor-gold)]'
                    : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                    {selectedSurah}:{ayah.n}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {maskVerses && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAyahs((prev) => ({ ...prev, [ayah.n]: !prev[ayah.n] }))
                        }
                        className="btn-noor-secondary min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        {isMasked ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{isMasked ? (isAr ? 'كشف' : 'Peek') : isAr ? 'إخفاء' : 'Hide'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => playAyahLoop(ayah.n)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                        isPlaying ? 'bg-amber-400 text-emerald-950' : 'btn-noor-primary'
                      }`}
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>
                        {isPlaying
                          ? `${currentRepeatIdx}/${repeatCount}`
                          : isAr
                          ? `تكرار ${repeatCount}×`
                          : `Loop ${repeatCount}×`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMasteredAyahs((prev) => ({ ...prev, [ayah.n]: !prev[ayah.n] }))
                      }
                      className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                        isMastered ? 'btn-noor-primary' : 'btn-noor-secondary'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظتُها' : 'Memorized'}</span>
                    </button>
                  </div>
                </div>

                <p
                  dir="rtl"
                  onClick={() =>
                    maskVerses &&
                    setRevealedAyahs((prev) => ({ ...prev, [ayah.n]: !prev[ayah.n] }))
                  }
                  className={`text-right font-serif text-xl sm:text-2xl leading-[2.25] text-[var(--noor-text)] transition-all ${
                    isMasked ? 'blur-md select-none cursor-pointer opacity-55' : ''
                  }`}
                >
                  {ayah.ar}
                  <AyahEndRosette number={ayah.n} />
                </p>
              </div>
            );
          })}
        </div>
      )}
    </IslamicPageFrame>
  );
}
