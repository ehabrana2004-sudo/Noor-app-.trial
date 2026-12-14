import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, ShieldCheck } from 'lucide-react';
import { AthkarCategoryRaw, Language } from '../types';
import { IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
  onOpenRuqyah?: () => void;
}

export default function AthkarView({ lang, onBack, onOpenRuqyah }: Props) {
  const isAr = lang === 'ar';
  const [categories, setCategories] = useState<AthkarCategoryRaw[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCatId, setSelectedCatId] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [counters, setCounters] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/data/adhkar.json')
      .then((r) => r.json())
      .then((data: AthkarCategoryRaw[]) => {
        setCategories(data);
        if (data.length > 0) setSelectedCatId(data[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalCount = categories.reduce((acc, c) => acc + (c.array?.length || 0), 0);

  const displayedItems = searchQuery.trim()
    ? categories
        .flatMap((c) =>
          (c.array || [])
            .filter((item) => item.text.includes(searchQuery.trim()))
            .map((item) => ({ ...item, catName: c.category, catId: c.id }))
        )
        .slice(0, 100)
    : (categories.find((c) => c.id === selectedCatId)?.array || []).map((item) => ({
        ...item,
        catName: categories.find((c) => c.id === selectedCatId)?.category || '',
        catId: selectedCatId,
      }));

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'حصن المسلم — الأذكار والأدعية' : 'Hisn al-Muslim — Athkar & Duas'}
      subtitle={`${categories.length} ${isAr ? 'باباً' : 'Topics'} · ${totalCount} ${
        isAr ? 'ذكراً' : 'Supplications'
      }`}
      patternId="athkar-zakharef"
      className="animate-fadeIn"
    >
      {loading ? (
        <div className="py-20 text-center text-[var(--noor-text-muted)] text-sm">
          {isAr ? 'جاري تحميل موسوعة الأذكار...' : 'Loading complete Athkar library...'}
        </div>
      ) : (
        <div className="space-y-5">
          {onOpenRuqyah && (
            <div className="p-3.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/55 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-[var(--noor-gold)] shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-xs sm:text-sm text-[var(--noor-accent)]">
                    {isAr ? 'الرقية الشرعية وأدعية الحالات' : 'Ruqyah & Situational Duas'}
                  </div>
                  <div className="text-[11px] text-[var(--noor-text-muted)]">
                    {isAr
                      ? 'الرقية الشرعية الكاملة وأدعية الكرب والاستخارة والشفاء والسفر والرزق'
                      : 'Complete Quran & Sunnah Ruqyah plus Duas for anxiety, Istikhara, healing & travel'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenRuqyah}
                className="btn-noor-primary min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                {isAr ? 'فتح القسم' : 'Open Sanctuary'}
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              value={selectedCatId}
              onChange={(e) => {
                setSelectedCatId(Number(e.target.value));
                setSearchQuery('');
              }}
              dir="rtl"
              className="noor-input w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category} ({c.array?.length || 0})
                </option>
              ))}
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في جميع الأذكار والأدعية...' : 'Search across all 260+ Athkar (Arabic)...'}
              dir="rtl"
              className="noor-input w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm"
            />
          </div>

          <ZakharefDivider />

          <div className="divide-y divide-[color:var(--noor-hairline)] max-h-[600px] overflow-y-auto pe-1">
            {displayedItems.length === 0 ? (
              <div className="py-12 text-center text-[var(--noor-text-muted)] text-sm">
                {isAr ? 'لم يتم العثور على نتائج.' : 'No matching Athkar found.'}
              </div>
            ) : (
              displayedItems.map((item, idx) => {
                const key = `${item.catId}-${item.id}-${idx}`;
                const target = Math.max(1, item.count || 1);
                const count = counters[key] || 0;
                const done = count >= target;
                return (
                  <article
                    key={key}
                    className={`py-6 first:pt-2 space-y-4 transition-colors ${
                      done ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-[var(--noor-text-muted)] tabular-nums">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      {searchQuery.trim() ? (
                        <span className="font-semibold text-[var(--noor-gold)]" dir="rtl">
                          {item.catName}
                        </span>
                      ) : (
                        <span>{isAr ? `التكرار: ${target}` : `Repeat ${target}×`}</span>
                      )}
                    </div>

                    <p
                      className="text-right font-serif text-2xl leading-[2.2] text-[var(--noor-text)]"
                      dir="rtl"
                    >
                      {item.text}
                    </p>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-mono text-[var(--noor-text-muted)] tabular-nums">
                        {count} / {target}
                      </span>
                      <div className="flex items-center gap-2">
                        {count > 0 && (
                          <button
                            type="button"
                            onClick={() => setCounters((p) => ({ ...p, [key]: 0 }))}
                            className="btn-noor-secondary min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
                            title={isAr ? 'إعادة ضبط' : 'Reset'}
                            aria-label="Reset counter"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (navigator.vibrate) navigator.vibrate(14);
                            setCounters((p) => ({ ...p, [key]: (p[key] || 0) + 1 }));
                          }}
                          className={`min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all active:scale-[0.97] ${
                            done
                              ? 'bg-amber-400 text-emerald-950 border border-amber-500 shadow-sm'
                              : 'btn-noor-primary'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                          <span>
                            {done
                              ? isAr
                                ? `اكتمل (${count}/${target})`
                                : `Completed (${count}/${target})`
                              : isAr
                                ? `تسبيح (${count}/${target})`
                                : `Count (${count}/${target})`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}
    </IslamicPageFrame>
  );
}
