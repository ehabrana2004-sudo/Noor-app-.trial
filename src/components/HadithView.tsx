import React, { useState, useEffect, useMemo } from 'react';
import { HadithItem, Language } from '../types';
import { IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

const IMAM_FILTERS = [
  { key: 'ALL', labelEn: 'All Imams (630+)', labelAr: 'كل الأئمة (+٦٣٠)' },
  { key: 'Imam al-Bukhari', labelEn: 'Imam al-Bukhari', labelAr: 'الإمام البخاري' },
  { key: 'Imam Muslim', labelEn: 'Imam Muslim', labelAr: 'الإمام مسلم' },
  { key: 'Imam an-Nawawi', labelEn: 'Imam an-Nawawi', labelAr: 'الإمام النووي' },
  { key: 'Imam at-Tirmidhi', labelEn: 'Imam at-Tirmidhi', labelAr: 'الإمام الترمذي' },
];

export default function HadithView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [imamFilter, setImamFilter] = useState<string>('ALL');
  const [visibleLimit, setVisibleLimit] = useState<number>(30);

  useEffect(() => {
    fetch('/data/hadiths.json')
      .then((r) => r.json())
      .then((data: HadithItem[]) => setHadiths(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hadiths.filter((h) => {
      const matchesImam = imamFilter === 'ALL' || h.imamEn === imamFilter;
      if (!matchesImam) return false;
      if (!q) return true;
      return (
        h.arabic.includes(search.trim()) ||
        h.english.toLowerCase().includes(q) ||
        h.bookEn.toLowerCase().includes(q) ||
        String(h.number) === q
      );
    });
  }, [hadiths, search, imamFilter]);

  const visible = filtered.slice(0, visibleLimit);

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'موسوعة الأحاديث النبوية' : 'Authentic Hadith Encyclopedia'}
      subtitle={`${filtered.length} ${isAr ? 'حديثاً موثقاً بالسند' : 'Verified Narrations'}`}
      patternId="hadith-zakharef"
      className="animate-fadeIn"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]">
          {IMAM_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                setImamFilter(f.key);
                setVisibleLimit(30);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                imamFilter === f.key
                  ? 'btn-noor-primary font-bold'
                  : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {isAr ? f.labelAr : f.labelEn}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleLimit(30);
          }}
          placeholder={
            isAr
              ? 'ابحث في نص الحديث أو رقم الحديث أو الكتاب...'
              : 'Search Hadiths in Arabic, English, book, or number...'
          }
          className="noor-input w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm"
        />
      </div>

      <ZakharefDivider />

      {loading ? (
        <div className="py-20 text-center text-[var(--noor-text-muted)] text-sm">
          {isAr ? 'جاري تحميل موسوعة الأحاديث...' : 'Loading 600+ authentic Hadiths...'}
        </div>
      ) : (
        <div className="divide-y divide-[color:var(--noor-hairline)] max-h-[620px] overflow-y-auto pe-1">
          {visible.map((h) => (
            <article key={h.id} className="py-6 first:pt-2 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--noor-text-muted)]">
                <div className="flex flex-wrap items-center gap-2 font-semibold text-[var(--noor-gold)]">
                  <span>{isAr ? h.imamAr : h.imamEn}</span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {isAr ? h.collectionAr : h.collectionEn} #{h.number}
                  </span>
                </div>
                <span>
                  {h.bookEn} · {h.grade}
                </span>
              </div>

              <p
                className="text-right font-serif text-2xl leading-[2.2] text-[var(--noor-text)]"
                dir="rtl"
              >
                {h.arabic}
              </p>

              <p
                className="text-sm text-[var(--noor-text-muted)] leading-relaxed max-w-3xl"
                dir="ltr"
              >
                {h.english}
              </p>
            </article>
          ))}

          {visibleLimit < filtered.length && (
            <div className="text-center pt-6">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 40)}
                className="btn-noor-primary min-h-[44px] px-6 py-2.5 rounded-xl text-xs font-bold"
              >
                {isAr
                  ? `عرض المزيد (${filtered.length - visibleLimit} متبقي)`
                  : `Load More (${filtered.length - visibleLimit} remaining)`}
              </button>
            </div>
          )}
        </div>
      )}
    </IslamicPageFrame>
  );
}
