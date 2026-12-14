import React, { useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame } from './IslamicOrnament';

interface Props {
  lang: Language;
  tasbihCount: number;
  setTasbihCount: (n: number) => void;
  onBack: () => void;
}

type BeadThemeKey = 'amber' | 'jade' | 'olive' | 'pearl';

const BEAD_THEMES: Record<
  BeadThemeKey,
  {
    labelEn: string;
    labelAr: string;
    gradient: string;
    ring: string;
  }
> = {
  amber: {
    labelEn: 'Amber Gold',
    labelAr: 'كهرمان ذهبي',
    gradient: 'radial-gradient(circle at 32% 30%, #fde68a 0%, #d97706 58%, #78350f 100%)',
    ring: 'border-amber-400',
  },
  jade: {
    labelEn: 'Obsidian Jade',
    labelAr: 'زمرد داكن',
    gradient: 'radial-gradient(circle at 32% 30%, #6ee7b7 0%, #047857 58%, #022c22 100%)',
    ring: 'border-emerald-500',
  },
  olive: {
    labelEn: 'Olive Wood',
    labelAr: 'خشب الزيتون',
    gradient: 'radial-gradient(circle at 32% 30%, #e7ccb0 0%, #9a6b3f 58%, #472d16 100%)',
    ring: 'border-amber-700',
  },
  pearl: {
    labelEn: 'Mother of Pearl',
    labelAr: 'لؤلؤ أبيض',
    gradient: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #d6d3d1 60%, #78716c 100%)',
    ring: 'border-stone-400',
  },
};

const PRESET_DHIKR = [
  { ar: 'سُبْحَانَ اللَّهِ', en: 'SubhanAllah' },
  { ar: 'الْحَمْدُ لِلَّهِ', en: 'Alhamdulillah' },
  { ar: 'اللَّهُ أَكْبَرُ', en: 'Allahu Akbar' },
  { ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'Astaghfirullah' },
  { ar: 'لَا إِلَهَ إِلَّا اللَّهُ', en: 'La ilaha illallah' },
  { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', en: 'Salawat upon Prophet ﷺ' },
];

export default function TasbihView({ lang, tasbihCount, setTasbihCount, onBack }: Props) {
  const isAr = lang === 'ar';
  const [target, setTarget] = useState<number>(33);
  const [duaaText, setDuaaText] = useState<string>(
    isAr ? 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ' : 'SubhanAllahi wa bihamdihi'
  );
  const [rounds, setRounds] = useState<number>(0);
  const [beadTheme, setBeadTheme] = useState<BeadThemeKey>('amber');
  const [soundClick, setSoundClick] = useState<boolean>(true);
  const [beadOffsetPulse, setBeadOffsetPulse] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playWoodenBeadTap = (isMilestone: boolean) => {
    if (!soundClick || typeof window === 'undefined') return;
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isMilestone ? 640 : 420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.045);

      gain.gain.setValueAtTime(isMilestone ? 0.22 : 0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {}
  };

  const handleCount = () => {
    const nextRaw = tasbihCount + 1;
    const isRoundComplete = target > 0 && nextRaw >= target;
    if (navigator.vibrate) navigator.vibrate(isRoundComplete ? [20, 40, 20] : 12);
    playWoodenBeadTap(isRoundComplete);

    setBeadOffsetPulse(true);
    setTimeout(() => setBeadOffsetPulse(false), 140);

    if (target > 0 && nextRaw > target) {
      setTasbihCount(1);
      setRounds((r) => r + 1);
    } else {
      setTasbihCount(nextRaw);
      if (target > 0 && nextRaw === target) {
        setRounds((r) => r + 1);
      }
    }
  };

  const progress = target > 0 ? Math.min(100, Math.round((tasbihCount / target) * 100)) : 100;
  const activeBeadStyle = BEAD_THEMES[beadTheme];

  // 9 curved beads positioned along a gentle smile arc
  const beadSlots = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'السبحة الإلكترونية' : 'Digital Sibha'}
      subtitle={isAr ? 'مسبحة رقمية ثلاثية الأبعاد مع أذكار مختارة' : 'Tactile 3D Sibha & Custom Dhikr'}
      patternId="tasbih-zakharef"
      className="text-center animate-fadeIn"
      rightSlot={
        <button
          type="button"
          onClick={() => setSoundClick(!soundClick)}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
            soundClick ? 'btn-noor-primary' : 'btn-noor-secondary'
          }`}
        >
          {soundClick ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{isAr ? 'صوت الخرز' : 'Bead Sound'}</span>
        </button>
      }
    >
      <div className="max-w-xl mx-auto space-y-5">
        {/* Custom Duaa / Dhikr input box */}
        <div className="space-y-2 text-start">
          <label className="text-xs font-bold text-[var(--noor-text-muted)]">
            {isAr ? 'اكتب الدعاء أو الذكر هنا:' : 'Write your Dua or Dhikr here:'}
          </label>
          <textarea
            rows={2}
            value={duaaText}
            onChange={(e) => setDuaaText(e.target.value)}
            placeholder={
              isAr ? 'اكتب الدعاء أو التسبيح الذي تردده...' : 'Write your Dua or Dhikr to recite...'
            }
            className="noor-input w-full px-4 py-3 rounded-2xl text-center font-serif text-lg resize-none"
          />
          <div className="flex flex-wrap gap-1.5 justify-center pt-1">
            {PRESET_DHIKR.map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setDuaaText(isAr ? d.ar : `${d.ar} — ${d.en}`)}
                className="btn-noor-secondary px-3 py-1.5 rounded-xl text-xs font-medium"
              >
                {isAr ? d.ar : d.en}
              </button>
            ))}
          </div>
        </div>

        {/* Target Mode & Bead Material Selector */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]">
            {[
              { val: 33, label: '33' },
              { val: 99, label: '99' },
              { val: 0, label: isAr ? '∞ مفتوح' : '∞ Infinite' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setTarget(opt.val)}
                className={`min-h-[34px] px-4 py-1 rounded-lg text-xs font-bold transition-all ${
                  target === opt.val
                    ? 'btn-noor-primary'
                    : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(Object.keys(BEAD_THEMES) as BeadThemeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setBeadTheme(key)}
                title={isAr ? BEAD_THEMES[key].labelAr : BEAD_THEMES[key].labelEn}
                className={`w-7 h-7 rounded-full border-2 transition-transform ${
                  beadTheme === key ? `${BEAD_THEMES[key].ring} scale-115 shadow-md` : 'border-transparent opacity-75'
                }`}
                style={{ background: BEAD_THEMES[key].gradient }}
                aria-label={BEAD_THEMES[key].labelEn}
              />
            ))}
          </div>
        </div>

        {/* Tactile 3D-Shaded Sliding Bead Arc Stage */}
        <div
          onClick={handleCount}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handleCount();
            }
          }}
          className="cursor-pointer select-none relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-[#062116] via-[#0b3323] to-[#041810] text-white border-2 border-[var(--noor-gold-border)] shadow-xl space-y-5 active:scale-[0.99] transition-transform"
        >
          <CornerZakharefSVG position="top-left" className="w-8 h-8 opacity-75" />
          <CornerZakharefSVG position="top-right" className="w-8 h-8 opacity-75" />
          <CornerZakharefSVG position="bottom-left" className="w-8 h-8 opacity-75" />
          <CornerZakharefSVG position="bottom-right" className="w-8 h-8 opacity-75" />

          {duaaText && (
            <p className="relative z-10 font-serif text-xl md:text-2xl text-amber-200 leading-relaxed">
              {duaaText}
            </p>
          )}

          {/* Curved Cord & 3D Beads */}
          <div className="relative z-10 h-20 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 360 72" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <path
                d="M 10 20 Q 180 76 350 20"
                fill="none"
                stroke="rgba(253, 230, 138, 0.35)"
                strokeWidth="2"
              />
            </svg>

            <div
              className="relative flex items-center justify-center gap-3 md:gap-4 transition-transform duration-150"
              style={{
                transform: beadOffsetPulse ? 'translateX(-18px)' : 'translateX(0px)',
              }}
            >
              {beadSlots.map((slot) => {
                const isCenter = slot === 0;
                const arcDrop = Math.max(0, 16 - Math.abs(slot) * Math.abs(slot) * 1.15);
                const sizePx = isCenter ? 38 : Math.max(20, 32 - Math.abs(slot) * 3);
                const opacity = Math.max(0.35, 1 - Math.abs(slot) * 0.14);
                return (
                  <span
                    key={`${slot}-${tasbihCount % 2}`}
                    className="rounded-full shadow-lg shrink-0 transition-all duration-150"
                    style={{
                      width: `${sizePx}px`,
                      height: `${sizePx}px`,
                      transform: `translateY(${arcDrop - 8}px)`,
                      background: activeBeadStyle.gradient,
                      opacity,
                      boxShadow: isCenter
                        ? '0 6px 18px rgba(251, 191, 36, 0.35)'
                        : '0 4px 10px rgba(0,0,0,0.45)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="relative z-10 text-5xl md:text-6xl font-extrabold font-serif tracking-tight tabular-nums">
            {tasbihCount}{' '}
            {target > 0 && (
              <span className="text-2xl text-emerald-300 font-normal">/ {target}</span>
            )}
          </div>

          {target > 0 && (
            <div className="relative z-10 w-full h-2 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div className="relative z-10 text-xs text-emerald-200 tabular-nums">
            {isAr
              ? `الأشواط المكتملة: ${rounds} · اضغط في أي مكان للتسبيح`
              : `Completed Rounds: ${rounds} · Tap anywhere on the Sibha to count`}
          </div>
        </div>

        {/* Reset Bar */}
        <div className="flex gap-3 justify-center items-center">
          <button
            type="button"
            onClick={handleCount}
            className="btn-noor-primary flex-1 max-w-xs min-h-[48px] py-3 px-6 rounded-2xl font-bold text-sm"
          >
            {isAr ? 'تسبيح (+١)' : 'Count (+1)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTasbihCount(0);
              setRounds(0);
            }}
            className="btn-noor-secondary min-h-[48px] min-w-[48px] p-3 rounded-2xl flex items-center justify-center"
            title={isAr ? 'تصفير' : 'Reset'}
            aria-label={isAr ? 'تصفير العداد' : 'Reset counter'}
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </IslamicPageFrame>
  );
}
