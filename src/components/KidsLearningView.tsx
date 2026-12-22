import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, RotateCcw } from 'lucide-react';
import { SALAH_STEPS_OFFLINE, WUDU_STEPS_OFFLINE } from '../data/islamicData';
import { KIDS_GOOD_DEEDS, KIDS_QUIZ_QUESTIONS } from '../data/islamicKnowledge';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

const KIDS_STARS_KEY = 'noor_kids_deeds_v1';

function salahIllustration(scene: string) {
  let posePaths: React.ReactNode;
  switch (scene) {
    case 'takbir':
      posePaths = <path d="M200 110 L165 65 M200 110 L235 65" />;
      break;
    case 'standing':
    case 'salam':
      posePaths = <path d="M200 110 L190 145 M200 110 L210 145" />;
      break;
    case 'bow':
      posePaths = <path d="M160 112 L225 112 M180 114 L178 144 M215 112 L220 144" />;
      break;
    case 'rise':
      posePaths = <path d="M200 110 L160 145 M200 110 L240 145" />;
      break;
    case 'sujud':
      posePaths = (
        <>
          <path d="M170 165 L230 165 M176 166 L160 183 M222 166 L240 183" />
          <circle cx="157" cy="164" r="15" />
        </>
      );
      break;
    case 'sit':
    case 'tashahhud':
      posePaths = <path d="M198 110 L180 155 L220 155 L240 170 M185 155 L160 170" />;
      break;
    default:
      posePaths = <path d="M200 110 L160 150 M200 110 L240 150" />;
  }
  return (
    <svg className="w-full max-w-[380px] h-auto mx-auto rounded-2xl" viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="250" rx="22" fill="#f3ecdf" />
      <path d="M25 210h350" stroke="#d6c8ad" strokeWidth="3" />
      <path d="M70 196q130-35 260 0v22q-130 35-260 0z" fill="#dbeadf" />
      <circle cx="200" cy="71" r="31" fill="#9a5e3d" />
      <path d="M170 68q3-39 30-38 28 1 30 38l-8-12h-44z" fill="#1e5631" />
      <path d="M181 73h4m29 0h4" stroke="#27352d" strokeWidth="4" strokeLinecap="round" />
      <path d="M193 88q7 6 14 0" fill="none" stroke="#75432e" strokeWidth="3" strokeLinecap="round" />
      <path d="M166 117q34-18 68 0l18 65h-104z" fill="#2d6a4f" />
      <g fill="none" stroke="#9a5e3d" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
        {posePaths}
      </g>
      <path d="M184 180v28m32-28v28" stroke="#263d34" strokeWidth="15" strokeLinecap="round" />
      <circle cx="340" cy="55" r="21" fill="#c8a96a" opacity=".8" />
    </svg>
  );
}

export default function KidsLearningView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState<'wudu' | 'salah' | 'quiz' | 'deeds'>('wudu');
  const [stepIdx, setStepIdx] = useState<number>(0);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  // Daily good deeds stars state
  const todayKey = new Date().toISOString().slice(0, 10);
  const [deedsLog, setDeedsLog] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(KIDS_STARS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed[todayKey] || {};
      }
    } catch {}
    return {};
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KIDS_STARS_KEY);
      const all = saved ? JSON.parse(saved) : {};
      all[todayKey] = deedsLog;
      localStorage.setItem(KIDS_STARS_KEY, JSON.stringify(all));
    } catch {}
  }, [deedsLog, todayKey]);

  const totalSteps = mode === 'wudu' ? WUDU_STEPS_OFFLINE.length : SALAH_STEPS_OFFLINE.length;
  const wuduStep = WUDU_STEPS_OFFLINE[stepIdx] || WUDU_STEPS_OFFLINE[0];
  const salahStep = SALAH_STEPS_OFFLINE[stepIdx] || SALAH_STEPS_OFFLINE[0];
  const currentQ = KIDS_QUIZ_QUESTIONS[quizIdx] || KIDS_QUIZ_QUESTIONS[0];
  const earnedStars = KIDS_GOOD_DEEDS.filter((d) => deedsLog[d.id]).length;

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIdx + 1 >= KIDS_QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
    } else {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const restartQuiz = () => {
    setQuizIdx(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'ركن الأطفال والأسرة' : 'Kids & Family Learning'}
      subtitle={isAr ? 'تعلم الوضوء والصلاة والمسابقة وجدول الحسنات' : 'Visual Wudu & Salah · Islamic Quiz · Good Deeds Stars'}
      patternId="kids-zakharef"
      className="animate-fadeIn"
    >
      <div className="flex flex-wrap justify-center gap-2.5">
        {[
          { id: 'wudu' as const, en: 'Wudu Guide (8 Steps)', ar: 'الوضوء المصور (٨ خطوات)' },
          { id: 'salah' as const, en: 'Salah Guide (9 Steps)', ar: 'تعلم الصلاة (٩ خطوات)' },
          { id: 'quiz' as const, en: 'Islamic Quiz', ar: 'مسابقة الأطفال' },
          { id: 'deeds' as const, en: 'Good Deeds Chart', ar: 'جدول الحسنات اليومي' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setStepIdx(0);
            }}
            className={`min-h-[42px] px-5 py-2 rounded-xl font-bold text-xs transition-all ${
              mode === tab.id ? 'btn-noor-primary' : 'btn-noor-secondary'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      <ZakharefDivider />

      {mode === 'wudu' && (
        <div className="relative max-w-2xl mx-auto bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] rounded-3xl p-5 md:p-7 shadow-md space-y-4 text-center overflow-hidden">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-65" />
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-65" />
          <div className="relative z-10 rounded-2xl overflow-hidden bg-white shadow-inner border border-[var(--noor-gold-border)] flex justify-center">
            {wuduStep.image && (
              <img
                src={wuduStep.image}
                alt={isAr ? wuduStep.titleAr : wuduStep.titleEn}
                referrerPolicy="no-referrer"
                className="max-h-[380px] w-auto object-contain"
              />
            )}
          </div>
          <div className="relative z-10 space-y-2">
            <span className="text-xs font-bold text-[var(--noor-gold)]">
              {isAr
                ? `الخطوة ${stepIdx + 1} من ${totalSteps} · ${wuduStep.count}`
                : `Step ${stepIdx + 1} of ${totalSteps} · ${wuduStep.count}`}
            </span>
            <h3 className="text-xl font-bold text-[var(--noor-text)]">{isAr ? wuduStep.titleAr : wuduStep.titleEn}</h3>
            <p className="text-[var(--noor-text-muted)] text-sm leading-relaxed">
              {isAr ? wuduStep.descAr : wuduStep.descEn}
            </p>
            <div className="p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] font-serif text-[var(--noor-accent)] text-lg font-bold">
              {isAr ? wuduStep.duasAr : wuduStep.duasEn}
            </div>
          </div>
          <div className="relative z-10 flex justify-between items-center pt-4 border-t border-[var(--noor-hairline)]">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
              className="btn-noor-secondary min-h-[42px] px-5 py-2 rounded-xl font-semibold disabled:opacity-40 text-sm"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>
            <span className="text-xs font-bold tabular-nums text-[var(--noor-text-muted)]">
              {stepIdx + 1} / {totalSteps}
            </span>
            <button
              type="button"
              onClick={() => setStepIdx((p) => (p < totalSteps - 1 ? p + 1 : 0))}
              className="btn-noor-primary min-h-[42px] px-5 py-2 rounded-xl font-semibold text-sm"
            >
              {stepIdx === totalSteps - 1 ? (isAr ? 'ابدأ من جديد' : 'Start Over') : isAr ? 'التالي' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {mode === 'salah' && (
        <div className="relative max-w-2xl mx-auto bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] rounded-3xl p-5 md:p-7 shadow-md space-y-4 text-center overflow-hidden">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-65" />
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-65" />
          <div className="relative z-10 rounded-2xl overflow-hidden bg-white shadow-inner border border-[var(--noor-gold-border)] flex justify-center">
            {salahStep.image ? (
              <img
                src={salahStep.image}
                alt={isAr ? salahStep.titleAr : salahStep.titleEn}
                referrerPolicy="no-referrer"
                className="max-h-[420px] w-auto object-contain"
              />
            ) : (
              salahIllustration(salahStep.scene)
            )}
          </div>
          <div className="relative z-10 space-y-2">
            <span className="text-xs font-bold text-[var(--noor-gold)]">
              {isAr
                ? `الخطوة ${stepIdx + 1} من ${totalSteps} · ${salahStep.countAr}`
                : `Step ${stepIdx + 1} of ${totalSteps} · ${salahStep.countEn}`}
            </span>
            <h3 className="text-xl font-bold text-[var(--noor-text)]">{isAr ? salahStep.titleAr : salahStep.titleEn}</h3>
            <p className="text-[var(--noor-text-muted)] text-sm leading-relaxed">
              {isAr ? salahStep.detailAr : salahStep.detailEn}
            </p>
            <div className="p-4 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] space-y-1">
              <div className="font-serif text-[var(--noor-accent)] text-lg font-bold">{salahStep.sayAr}</div>
              <div className="text-xs text-[var(--noor-text-muted)]">
                {isAr ? salahStep.sayNoteAr : salahStep.sayEn}
              </div>
            </div>
          </div>
          <div className="relative z-10 flex justify-between items-center pt-4 border-t border-[var(--noor-hairline)]">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
              className="btn-noor-secondary min-h-[42px] px-5 py-2 rounded-xl font-semibold disabled:opacity-40 text-sm"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>
            <span className="text-xs font-bold tabular-nums text-[var(--noor-text-muted)]">
              {stepIdx + 1} / {totalSteps}
            </span>
            <button
              type="button"
              onClick={() => setStepIdx((p) => (p < totalSteps - 1 ? p + 1 : 0))}
              className="btn-noor-primary min-h-[42px] px-5 py-2 rounded-xl font-semibold text-sm"
            >
              {stepIdx === totalSteps - 1 ? (isAr ? 'ابدأ من جديد' : 'Start Over') : isAr ? 'التالي' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {mode === 'quiz' && (
        <div className="relative max-w-2xl mx-auto bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] rounded-3xl p-6 space-y-5 overflow-hidden">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-60" />
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-60" />
          {quizFinished ? (
            <div className="relative z-10 text-center space-y-4 py-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center shadow-md">
                <Star className="w-8 h-8 fill-current" />
              </div>
              <h3 className="text-2xl font-bold text-[var(--noor-text)]">
                {isAr ? 'أحسنت! نتيجة المسابقة' : 'MashAllah! Quiz Complete'}
              </h3>
              <p className="text-lg font-extrabold tabular-nums text-[var(--noor-accent)]">
                {quizScore} / {KIDS_QUIZ_QUESTIONS.length}
              </p>
              <button
                type="button"
                onClick={restartQuiz}
                className="btn-noor-primary min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isAr ? 'إعادة المسابقة' : 'Play Again'}</span>
              </button>
            </div>
          ) : (
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                <span>
                  {isAr
                    ? `السؤال ${quizIdx + 1} من ${KIDS_QUIZ_QUESTIONS.length}`
                    : `Question ${quizIdx + 1} of ${KIDS_QUIZ_QUESTIONS.length}`}
                </span>
                <span>
                  {isAr ? `النقاط: ${quizScore}` : `Score: ${quizScore}`}
                </span>
              </div>

              <h3 className="text-lg font-bold text-[var(--noor-text)]">{isAr ? currentQ.qAr : currentQ.qEn}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(isAr ? currentQ.optionsAr : currentQ.optionsEn).map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === currentQ.correctIndex;
                  const isChosen = idx === selectedOpt;
                  let style = 'btn-noor-secondary';
                  if (answered) {
                    if (isCorrect) style = 'bg-emerald-800 text-white border border-emerald-800';
                    else if (isChosen) style = 'bg-red-600 text-white border border-red-600';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className={`min-h-[48px] p-3.5 rounded-xl text-start text-sm font-bold transition-all ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="p-4 rounded-2xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-[var(--noor-text)]">
                    {isAr ? currentQ.noteAr : currentQ.noteEn}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="btn-noor-primary min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold shrink-0"
                  >
                    {quizIdx + 1 >= KIDS_QUIZ_QUESTIONS.length
                      ? isAr
                        ? 'عرض النتيجة'
                        : 'Finish'
                      : isAr
                      ? 'السؤال التالي'
                      : 'Next Question'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'deeds' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="relative p-5 rounded-3xl bg-gradient-to-r from-[#072419] to-[#0f3e2b] text-white border-2 border-[var(--noor-gold-border)] flex items-center justify-between overflow-hidden">
            <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-70" />
            <CornerZakharefSVG position="bottom-right" className="w-7 h-7 opacity-70" />
            <div className="relative z-10">
              <div className="text-xs text-amber-200 font-semibold">
                {isAr ? 'نجوم الأعمال الصالحة اليوم' : 'Today’s Good Deeds Stars'}
              </div>
              <div className="text-2xl font-extrabold tabular-nums mt-0.5">
                {earnedStars} / {KIDS_GOOD_DEEDS.length} ★
              </div>
            </div>
            <Star className="relative z-10 w-10 h-10 text-amber-300 fill-amber-300" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {KIDS_GOOD_DEEDS.map((deed) => {
              const done = !!deedsLog[deed.id];
              return (
                <button
                  key={deed.id}
                  type="button"
                  onClick={() => setDeedsLog((prev) => ({ ...prev, [deed.id]: !prev[deed.id] }))}
                  className={`min-h-[60px] p-4 rounded-2xl text-start flex items-center justify-between gap-3 transition-all ${
                    done
                      ? 'bg-amber-400 text-emerald-950 border border-amber-500 font-bold shadow-sm'
                      : 'btn-noor-secondary'
                  }`}
                >
                  <span className="text-sm">{isAr ? deed.ar : deed.en}</span>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                  ) : (
                    <Star className="w-5 h-5 opacity-40 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </IslamicPageFrame>
  );
}
