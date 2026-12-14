import React, { useState, useMemo } from 'react';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

interface HeirAllocation {
  id: string;
  labelEn: string;
  labelAr: string;
  count: number;
  totalShare: number;
  noteEn: string;
  noteAr: string;
}

export default function MirathView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [estateValue, setEstateValue] = useState<number>(100000);
  const [deceasedGender, setDeceasedGender] = useState<'male' | 'female'>('male');
  const [hasSpouse, setHasSpouse] = useState<boolean>(true);
  const [wivesCount, setWivesCount] = useState<number>(1);
  const [sons, setSons] = useState<number>(1);
  const [daughters, setDaughters] = useState<number>(1);
  const [fatherAlive, setFatherAlive] = useState<boolean>(false);
  const [motherAlive, setMotherAlive] = useState<boolean>(true);

  const distribution = useMemo<HeirAllocation[]>(() => {
    const hasChildren = sons > 0 || daughters > 0;
    const rows: HeirAllocation[] = [];

    let spouseShare = 0;
    let motherShare = 0;
    let fatherFixed = 0;
    let daughtersFixed = 0;

    // 1. Spouse Fixed Share
    if (hasSpouse) {
      if (deceasedGender === 'male') {
        spouseShare = hasChildren ? 1 / 8 : 1 / 4;
      } else {
        spouseShare = hasChildren ? 1 / 4 : 1 / 2;
      }
    }

    // 2. Umariyyatan Special Case: only Spouse + Father + Mother (no children)
    const isUmariyyatan = hasSpouse && !hasChildren && fatherAlive && motherAlive;

    if (motherAlive) {
      if (isUmariyyatan) {
        motherShare = (1 - spouseShare) * (1 / 3);
      } else {
        motherShare = hasChildren ? 1 / 6 : 1 / 3;
      }
    }

    if (fatherAlive) {
      if (sons > 0 || daughters > 0) {
        fatherFixed = 1 / 6;
      }
    }

    if (sons === 0 && daughters > 0) {
      daughtersFixed = daughters === 1 ? 1 / 2 : 2 / 3;
    }

    const totalFixed = spouseShare + motherShare + fatherFixed + daughtersFixed;

    // 3. Handle Awl (fixed shares > 1)
    let scale = 1;
    let remainder = Math.max(0, 1 - totalFixed);
    if (totalFixed > 1) {
      scale = 1 / totalFixed;
      remainder = 0;
    }

    spouseShare *= scale;
    motherShare *= scale;
    fatherFixed *= scale;
    daughtersFixed *= scale;

    // 4. Residual (Asabah) distribution
    let sonsResidue = 0;
    let daughtersTotal = daughtersFixed;
    let fatherTotal = fatherFixed;

    if (remainder > 1e-9) {
      if (sons > 0) {
        const units = sons * 2 + daughters;
        sonsResidue = remainder * ((sons * 2) / units);
        daughtersTotal += remainder * (daughters / units);
      } else if (fatherAlive) {
        fatherTotal += remainder;
      } else {
        // Radd: return surplus proportionally to blood fixed heirs (Mother & Daughters)
        const bloodBase = motherShare + daughtersTotal;
        if (bloodBase > 0) {
          motherShare += remainder * (motherShare / bloodBase);
          daughtersTotal += remainder * (daughtersTotal / bloodBase);
        } else if (spouseShare > 0) {
          spouseShare += remainder;
        }
      }
    }

    if (hasSpouse && spouseShare > 0) {
      const count = deceasedGender === 'male' ? Math.max(1, Math.min(4, wivesCount)) : 1;
      rows.push({
        id: 'spouse',
        labelEn: deceasedGender === 'male' ? (count > 1 ? `Wives (${count})` : 'Wife') : 'Husband',
        labelAr: deceasedGender === 'male' ? (count > 1 ? `الزوجات (${count})` : 'الزوجة') : 'الزوج',
        count,
        totalShare: spouseShare,
        noteEn: hasChildren ? 'Reduced share due to descendants' : 'Full fixed spousal share',
        noteAr: hasChildren ? 'الفرض مع وجود الفرع الوارث' : 'الفرض لعدم وجود فرع وارث',
      });
    }

    if (motherAlive && motherShare > 0) {
      rows.push({
        id: 'mother',
        labelEn: 'Mother',
        labelAr: 'الأم',
        count: 1,
        totalShare: motherShare,
        noteEn: isUmariyyatan ? '1/3 of remainder after spouse' : hasChildren ? '1/6 with children' : '1/3 without children',
        noteAr: isUmariyyatan ? 'ثلث الباقي بعد فرض الزوجية' : hasChildren ? 'السدس لوجود الفرع الوارث' : 'الثلث لعدم وجود فرع وارث',
      });
    }

    if (fatherAlive && fatherTotal > 0) {
      rows.push({
        id: 'father',
        labelEn: 'Father',
        labelAr: 'الأب',
        count: 1,
        totalShare: fatherTotal,
        noteEn: sons > 0 ? '1/6 fixed share' : daughters > 0 ? '1/6 fixed + residue' : 'Residuary heir (Asabah)',
        noteAr: sons > 0 ? 'السدس فرضاً لوجود الابن' : daughters > 0 ? 'السدس فرضاً + الباقي تعصيباً' : 'تعصيباً لعدم وجود فرع وارث',
      });
    }

    if (sons > 0 && sonsResidue > 0) {
      rows.push({
        id: 'sons',
        labelEn: sons === 1 ? 'Son' : `Sons (${sons})`,
        labelAr: sons === 1 ? 'الابن' : `الأبناء (${sons})`,
        count: sons,
        totalShare: sonsResidue,
        noteEn: daughters > 0 ? 'Asabah (2:1 ratio with daughters)' : 'Asabah residuary share',
        noteAr: daughters > 0 ? 'للذكر مثل حظ الأنثيين تعصيباً' : 'يرثون الباقي تعصيباً',
      });
    }

    if (daughters > 0 && daughtersTotal > 0) {
      rows.push({
        id: 'daughters',
        labelEn: daughters === 1 ? 'Daughter' : `Daughters (${daughters})`,
        labelAr: daughters === 1 ? 'البنت' : `البنات (${daughters})`,
        count: daughters,
        totalShare: daughtersTotal,
        noteEn: sons > 0 ? 'With sons (1 share per daughter)' : daughters === 1 ? '1/2 fixed share' : '2/3 shared equally',
        noteAr: sons > 0 ? 'بالغير مع الأبناء' : daughters === 1 ? 'النصف فرضاً' : 'الثلثان فرضاً',
      });
    }

    return rows;
  }, [deceasedGender, hasSpouse, wivesCount, sons, daughters, fatherAlive, motherAlive]);

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'حاسبة المواريث الشرعية (الفرائض)' : 'Islamic Inheritance (Mirath) Estimator'}
      subtitle={isAr ? 'تقدير الأنصبة وفق أحكام المواريث' : 'Faraid Shares Calculator for Direct Heirs'}
      patternId="mirath-zakharef"
      className="animate-fadeIn"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-5 relative p-5 rounded-3xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-4 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-55" />
          <div>
            <label className="text-xs font-bold block mb-1 text-[var(--noor-text-muted)]">
              {isAr ? 'صافي التركة (بعد سداد الديون والوصية)' : 'Net Estate Value (after debts & funeral costs)'}
            </label>
            <input
              type="number"
              min="0"
              value={estateValue}
              onChange={(e) => setEstateValue(Math.max(0, Number(e.target.value)))}
              className="noor-input w-full px-3.5 py-2.5 rounded-xl text-sm font-bold tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--noor-text-muted)]">{isAr ? 'المتوفى' : 'Deceased'}</div>
            <div className="grid grid-cols-2 gap-2">
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setDeceasedGender(g)}
                  className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
                    deceasedGender === g ? 'btn-noor-primary' : 'btn-noor-secondary'
                  }`}
                >
                  {g === 'male' ? (isAr ? 'رجل' : 'Male') : isAr ? 'امرأة' : 'Female'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
            <span className="text-xs font-bold">
              {deceasedGender === 'male'
                ? isAr
                  ? 'زوجة على قيد الحياة'
                  : 'Surviving Wife'
                : isAr
                ? 'زوج على قيد الحياة'
                : 'Surviving Husband'}
            </span>
            <button
              type="button"
              onClick={() => setHasSpouse(!hasSpouse)}
              className={`min-h-[34px] px-3.5 rounded-lg text-xs font-bold transition-all ${
                hasSpouse ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {hasSpouse ? (isAr ? 'نعم' : 'Yes') : isAr ? 'لا' : 'No'}
            </button>
          </div>

          {hasSpouse && deceasedGender === 'male' && (
            <div>
              <label className="text-xs font-bold block mb-1 text-[var(--noor-text-muted)]">
                {isAr ? 'عدد الزوجات (١ - ٤)' : 'Number of Wives (1-4)'}
              </label>
              <input
                type="number"
                min="1"
                max="4"
                value={wivesCount}
                onChange={(e) => setWivesCount(Math.max(1, Math.min(4, Number(e.target.value))))}
                className="noor-input w-full px-3.5 py-2 rounded-xl text-sm font-bold tabular-nums"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold block mb-1 text-[var(--noor-text-muted)]">
                {isAr ? 'عدد الأبناء (ذكور)' : 'Sons'}
              </label>
              <input
                type="number"
                min="0"
                value={sons}
                onChange={(e) => setSons(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full px-3.5 py-2 rounded-xl text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold block mb-1 text-[var(--noor-text-muted)]">
                {isAr ? 'عدد البنات' : 'Daughters'}
              </label>
              <input
                type="number"
                min="0"
                value={daughters}
                onChange={(e) => setDaughters(Math.max(0, Number(e.target.value)))}
                className="noor-input w-full px-3.5 py-2 rounded-xl text-sm font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFatherAlive(!fatherAlive)}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-all ${
                fatherAlive ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {isAr ? `الأب: ${fatherAlive ? 'حي' : 'متوفى'}` : `Father: ${fatherAlive ? 'Alive' : 'No'}`}
            </button>
            <button
              type="button"
              onClick={() => setMotherAlive(!motherAlive)}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-all ${
                motherAlive ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {isAr ? `الأم: ${motherAlive ? 'حية' : 'متوفاة'}` : `Mother: ${motherAlive ? 'Alive' : 'No'}`}
            </button>
          </div>
        </div>

        {/* Distribution Output */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-editorial font-bold text-lg text-[var(--noor-text)]">
            {isAr ? 'توزيع الأنصبة الشرعية' : 'Calculated Estate Distribution'}
          </h3>
          <ZakharefDivider />

          {distribution.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] text-center text-sm text-[var(--noor-text-muted)]">
              {isAr
                ? 'حدد وارثاً واحداً على الأقل من القائمة لعرض الأنصبة الشرعية.'
                : 'Select at least one direct heir to calculate Quranic Faraid shares.'}
            </div>
          ) : (
            <div className="space-y-3">
              {distribution.map((row) => {
                const pct = (row.totalShare * 100).toFixed(2);
                const amount = estateValue * row.totalShare;
                const perPerson = amount / row.count;
                return (
                  <div
                    key={row.id}
                    className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-base text-[var(--noor-text)]">
                        {isAr ? row.labelAr : row.labelEn}
                      </div>
                      <div className="text-xs text-[var(--noor-text-muted)]">
                        {isAr ? row.noteAr : row.noteEn}
                      </div>
                    </div>
                    <div className="sm:text-end tabular-nums">
                      <div className="text-lg font-extrabold text-[var(--noor-accent)]">
                        {pct}% · {amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </div>
                      {row.count > 1 && (
                        <div className="text-xs text-[var(--noor-text-muted)]">
                          {isAr ? 'لكل فرد:' : 'Each:'}{' '}
                          {perPerson.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-xs text-[var(--noor-text-muted)] leading-relaxed pt-2">
            {isAr
              ? 'ملاحظة: يغطي هذا التقدير الورثة المباشرين (الزوجين والأبناء والوالدين). في حال وجود إخوة أو أجداد أو حالات خاصة يُرجى مراجعة دار الإفتاء أو القاضي الشرعي.'
              : 'Note: Covers direct primary heirs (spouses, children, parents). When siblings, grandparents, or special wills are involved, consult a qualified Islamic scholar.'}
          </p>
        </div>
      </div>
    </IslamicPageFrame>
  );
}
