import React, { useState } from 'react';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

export default function ZakatView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [nisabType, setNisabType] = useState<'gold' | 'silver'>('gold');
  const [goldPriceGram, setGoldPriceGram] = useState<number>(85);
  const [silverPriceGram, setSilverPriceGram] = useState<number>(1.05);
  const [cashSavings, setCashSavings] = useState<number>(0);
  const [goldGrams, setGoldGrams] = useState<number>(0);
  const [silverGrams, setSilverGrams] = useState<number>(0);
  const [investments, setInvestments] = useState<number>(0);
  const [debts, setDebts] = useState<number>(0);

  // Islamic Jurisprudence Nisab standards: 85g pure 24K Gold OR 595g Silver
  const nisabValue = nisabType === 'gold' ? 85 * goldPriceGram : 595 * silverPriceGram;
  const totalAssets =
    cashSavings + goldGrams * goldPriceGram + silverGrams * silverPriceGram + investments;
  const netWealth = Math.max(0, totalAssets - debts);
  const meetsNisab = nisabValue > 0 && netWealth >= nisabValue;
  const zakatDue = meetsNisab ? netWealth * 0.025 : 0;

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'حاسبة الزكاة الشرعية (٢.٥٪)' : 'Accurate Zakat Calculator (2.5%)'}
      subtitle={isAr ? 'نصاب الذهب (٨٥ جم) والفضة (٥٩٥ جم)' : 'Gold (85g) & Silver (595g) Nisab Standards'}
      patternId="zakat-zakharef"
      className="animate-fadeIn"
    >
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          type="button"
          onClick={() => setNisabType('gold')}
          className={`min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold transition-all ${
            nisabType === 'gold' ? 'btn-noor-primary' : 'btn-noor-secondary'
          }`}
        >
          {isAr ? 'نصاب الذهب (٨٥ جرام عيار ٢٤)' : 'Gold Nisab Standard (85g 24K)'}
        </button>
        <button
          type="button"
          onClick={() => setNisabType('silver')}
          className={`min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold transition-all ${
            nisabType === 'silver' ? 'btn-noor-primary' : 'btn-noor-secondary'
          }`}
        >
          {isAr ? 'نصاب الفضة (٥٩٥ جرام)' : 'Silver Nisab Standard (595g)'}
        </button>
      </div>

      <ZakharefDivider />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[var(--noor-text-muted)]">
                {isAr ? 'سعر جرام الذهب (٢٤):' : '24K Gold Price / g:'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={goldPriceGram}
                onChange={(e) => setGoldPriceGram(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full mt-1 px-3 py-2 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--noor-text-muted)]">
                {isAr ? 'سعر جرام الفضة:' : 'Silver Price / g:'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={silverPriceGram}
                onChange={(e) => setSilverPriceGram(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full mt-1 px-3 py-2 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--noor-text-muted)]">
              {isAr ? 'النقد والمدخرات البنكية:' : 'Cash & Bank Savings:'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={cashSavings}
              onChange={(e) => setCashSavings(Math.max(0, Number(e.target.value)))}
              className="noor-input w-full mt-1 px-3.5 py-2 rounded-xl text-sm font-semibold tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[var(--noor-text-muted)]">
                {isAr ? 'الذهب المملوك (جرام):' : 'Gold Owned (grams):'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={goldGrams}
                onChange={(e) => setGoldGrams(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full mt-1 px-3 py-2 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--noor-text-muted)]">
                {isAr ? 'الفضة المملوكة (جرام):' : 'Silver Owned (grams):'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={silverGrams}
                onChange={(e) => setSilverGrams(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full mt-1 px-3 py-2 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--noor-text-muted)]">
              {isAr ? 'عروض التجارة والأسهم والاستثمارات:' : 'Business Inventory & Stocks:'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={investments}
              onChange={(e) => setInvestments(Math.max(0, Number(e.target.value)))}
              className="noor-input w-full mt-1 px-3.5 py-2 rounded-xl text-sm font-semibold tabular-nums"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--noor-text-muted)]">
              {isAr ? 'الديون المستحقة عليك (تُخصم):' : 'Short-Term Debts (Deducted):'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={debts}
              onChange={(e) => setDebts(Math.max(0, Number(e.target.value)))}
              className="noor-input w-full mt-1 px-3.5 py-2 rounded-xl text-sm font-semibold tabular-nums"
            />
          </div>
        </div>

        <div className="relative bg-[var(--noor-surface-muted)] p-6 rounded-3xl border-2 border-[var(--noor-gold-border)] flex flex-col justify-between space-y-5 overflow-hidden">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-65" />
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-65" />

          <div className="relative z-10 space-y-3 text-sm">
            <h3 className="font-bold text-[var(--noor-accent)] text-base">
              {isAr ? 'تفاصيل حساب الزكاة' : 'Zakat Breakdown'}
            </h3>
            <div className="flex justify-between py-1.5 border-b border-[var(--noor-hairline)] tabular-nums">
              <span>{isAr ? 'إجمالي الأصول:' : 'Total Assets:'}</span>
              <span className="font-bold">{totalAssets.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[var(--noor-hairline)] tabular-nums">
              <span>{isAr ? 'يُخصم الديون:' : 'Minus Debts:'}</span>
              <span className="font-bold text-red-600 dark:text-rose-400">-{debts.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[var(--noor-hairline)] tabular-nums">
              <span>{isAr ? 'صافي الوعاء الزكوي:' : 'Net Zakatable Wealth:'}</span>
              <span className="font-bold text-[var(--noor-accent)]">{netWealth.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[var(--noor-hairline)] tabular-nums">
              <span>{isAr ? 'قيمة النصاب:' : 'Nisab Threshold:'}</span>
              <span className="font-bold">{nisabValue.toFixed(2)}</span>
            </div>
          </div>

          <div
            className={`relative z-10 p-5 rounded-2xl border-2 text-center space-y-2 ${
              meetsNisab
                ? 'bg-emerald-900 border-[var(--noor-gold-border)] text-white shadow-md'
                : 'bg-[var(--noor-surface)] border-[var(--noor-hairline)] text-[var(--noor-text)]'
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--noor-gold)]">
              {meetsNisab
                ? isAr
                  ? 'الزكاة الواجبة (٢.٥٪)'
                  : 'Zakat Due (2.5%)'
                : isAr
                  ? 'لم يبلغ النصاب'
                  : 'Below Nisab Threshold'}
            </div>
            <div className="font-editorial text-3xl font-extrabold tabular-nums">{zakatDue.toFixed(2)}</div>
            <p className="text-xs opacity-85">
              {meetsNisab
                ? isAr
                  ? 'إذا حال الحول الهجري على هذا المال فتجب زكاته بمقدار ٢.٥٪ (ربع العشر).'
                  : 'Provided one lunar year (Hawl) has passed, 2.5% (1/40th) Zakat is due.'
                : isAr
                  ? 'صافي المال أقل من النصاب المحدد ولا تجب فيه الزكاة حالياً.'
                  : 'Net wealth is below Nisab; no Zakat is currently due.'}
            </p>
          </div>
        </div>
      </div>
    </IslamicPageFrame>
  );
}
