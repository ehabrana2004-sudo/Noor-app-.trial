import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, X, MapPin, Clock } from 'lucide-react';
import { NOOR_ART } from '../assets/noorArt';
import { Language } from '../types';
import { ObligatoryPrayerKey } from '../utils/prayerEngine';
import { CornerZakharefSVG, GirihLatticePattern } from './IslamicOrnament';

interface Props {
  lang: Language;
  prayerKey: ObligatoryPrayerKey;
  prayerTimeStr: string;
  city: string;
  audioUrl: string;
  voiceName: string;
  onClose: () => void;
}

interface AthanCue {
  id: string;
  ar: string;
  translit: string;
  en: string;
  startRatio: number;
  endRatio: number;
}

const PRAYER_NAMES: Record<ObligatoryPrayerKey, { en: string; ar: string }> = {
  Fajr: { en: 'Fajr Prayer', ar: 'أذان الفجر' },
  Dhuhr: { en: 'Dhuhr Prayer', ar: 'أذان الظهر' },
  Asr: { en: 'Asr Prayer', ar: 'أذان العصر' },
  Maghrib: { en: 'Maghrib Prayer', ar: 'أذان المغرب' },
  Isha: { en: 'Isha Prayer', ar: 'أذان العشاء' },
};

const LANTERN_MOTES = [
  { left: '14%', top: '28%', size: 6, op: 0.45 },
  { left: '26%', top: '62%', size: 4, op: 0.35 },
  { left: '42%', top: '18%', size: 5, op: 0.4 },
  { left: '68%', top: '24%', size: 7, op: 0.5 },
  { left: '79%', top: '58%', size: 4, op: 0.38 },
  { left: '88%', top: '34%', size: 5, op: 0.42 },
];

function buildAthanCues(isFajr: boolean): AthanCue[] {
  if (isFajr) {
    return [
      {
        id: 'takbir-1',
        ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
        translit: 'Allāhu Akbar, Allāhu Akbar',
        en: 'Allah is the Greatest, Allah is the Greatest',
        startRatio: 0.0,
        endRatio: 0.12,
      },
      {
        id: 'takbir-2',
        ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
        translit: 'Allāhu Akbar, Allāhu Akbar',
        en: 'Allah is the Greatest, Allah is the Greatest',
        startRatio: 0.12,
        endRatio: 0.22,
      },
      {
        id: 'shahada-1',
        ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
        translit: 'Ash-hadu an lā ilāha illā Allāh',
        en: 'I bear witness that there is no deity except Allah',
        startRatio: 0.22,
        endRatio: 0.31,
      },
      {
        id: 'shahada-2',
        ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
        translit: 'Ash-hadu an lā ilāha illā Allāh',
        en: 'I bear witness that there is no deity except Allah',
        startRatio: 0.31,
        endRatio: 0.4,
      },
      {
        id: 'rasul-1',
        ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
        translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
        en: 'I bear witness that Muhammad is the Messenger of Allah',
        startRatio: 0.4,
        endRatio: 0.49,
      },
      {
        id: 'rasul-2',
        ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
        translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
        en: 'I bear witness that Muhammad is the Messenger of Allah',
        startRatio: 0.49,
        endRatio: 0.58,
      },
      {
        id: 'salah-1',
        ar: 'حَيَّ عَلَى الصَّلَاةِ',
        translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
        en: 'Come to prayer',
        startRatio: 0.58,
        endRatio: 0.65,
      },
      {
        id: 'salah-2',
        ar: 'حَيَّ عَلَى الصَّلَاةِ',
        translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
        en: 'Come to prayer',
        startRatio: 0.65,
        endRatio: 0.72,
      },
      {
        id: 'falah-1',
        ar: 'حَيَّ عَلَى الْفَلَاحِ',
        translit: 'Ḥayya ‘ala-l-falāḥ',
        en: 'Come to success',
        startRatio: 0.72,
        endRatio: 0.78,
      },
      {
        id: 'falah-2',
        ar: 'حَيَّ عَلَى الْفَلَاحِ',
        translit: 'Ḥayya ‘ala-l-falāḥ',
        en: 'Come to success',
        startRatio: 0.78,
        endRatio: 0.84,
      },
      {
        id: 'fajr-1',
        ar: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
        translit: 'Aṣ-ṣalātu khayrun mina-n-nawm',
        en: 'Prayer is better than sleep',
        startRatio: 0.84,
        endRatio: 0.89,
      },
      {
        id: 'fajr-2',
        ar: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
        translit: 'Aṣ-ṣalātu khayrun mina-n-nawm',
        en: 'Prayer is better than sleep',
        startRatio: 0.89,
        endRatio: 0.94,
      },
      {
        id: 'takbir-end',
        ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
        translit: 'Allāhu Akbar, Allāhu Akbar',
        en: 'Allah is the Greatest, Allah is the Greatest',
        startRatio: 0.94,
        endRatio: 0.972,
      },
      {
        id: 'tawhid-end',
        ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
        translit: 'Lā ilāha illā Allāh',
        en: 'There is no deity except Allah',
        startRatio: 0.972,
        endRatio: 1.0,
      },
    ];
  }

  return [
    {
      id: 'takbir-1',
      ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
      translit: 'Allāhu Akbar, Allāhu Akbar',
      en: 'Allah is the Greatest, Allah is the Greatest',
      startRatio: 0.0,
      endRatio: 0.13,
    },
    {
      id: 'takbir-2',
      ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
      translit: 'Allāhu Akbar, Allāhu Akbar',
      en: 'Allah is the Greatest, Allah is the Greatest',
      startRatio: 0.13,
      endRatio: 0.24,
    },
    {
      id: 'shahada-1',
      ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
      translit: 'Ash-hadu an lā ilāha illā Allāh',
      en: 'I bear witness that there is no deity except Allah',
      startRatio: 0.24,
      endRatio: 0.35,
    },
    {
      id: 'shahada-2',
      ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
      translit: 'Ash-hadu an lā ilāha illā Allāh',
      en: 'I bear witness that there is no deity except Allah',
      startRatio: 0.35,
      endRatio: 0.45,
    },
    {
      id: 'rasul-1',
      ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
      translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
      en: 'I bear witness that Muhammad is the Messenger of Allah',
      startRatio: 0.45,
      endRatio: 0.56,
    },
    {
      id: 'rasul-2',
      ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
      translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
      en: 'I bear witness that Muhammad is the Messenger of Allah',
      startRatio: 0.56,
      endRatio: 0.66,
    },
    {
      id: 'salah-1',
      ar: 'حَيَّ عَلَى الصَّلَاةِ',
      translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
      en: 'Come to prayer',
      startRatio: 0.66,
      endRatio: 0.74,
    },
    {
      id: 'salah-2',
      ar: 'حَيَّ عَلَى الصَّلَاةِ',
      translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
      en: 'Come to prayer',
      startRatio: 0.74,
      endRatio: 0.81,
    },
    {
      id: 'falah-1',
      ar: 'حَيَّ عَلَى الْفَلَاحِ',
      translit: 'Ḥayya ‘ala-l-falāḥ',
      en: 'Come to success',
      startRatio: 0.81,
      endRatio: 0.875,
    },
    {
      id: 'falah-2',
      ar: 'حَيَّ عَلَى الْفَلَاحِ',
      translit: 'Ḥayya ‘ala-l-falāḥ',
      en: 'Come to success',
      startRatio: 0.875,
      endRatio: 0.935,
    },
    {
      id: 'takbir-end',
      ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
      translit: 'Allāhu Akbar, Allāhu Akbar',
      en: 'Allah is the Greatest, Allah is the Greatest',
      startRatio: 0.935,
      endRatio: 0.97,
    },
    {
      id: 'tawhid-end',
      ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
      translit: 'Lā ilāha illā Allāh',
      en: 'There is no deity except Allah',
      startRatio: 0.97,
      endRatio: 1.0,
    },
  ];
}

export default function AthanOverlay({
  lang,
  prayerKey,
  prayerTimeStr,
  city,
  audioUrl,
  voiceName,
  onClose,
}: Props) {
  const isAr = lang === 'ar';
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [progressRatio, setProgressRatio] = useState<number>(0);

  const cues = useMemo(() => buildAthanCues(prayerKey === 'Fajr'), [prayerKey]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    el.src = audioUrl;
    setProgressRatio(0);

    const handleTime = () => {
      if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
        setProgressRatio(Math.min(1, Math.max(0, el.currentTime / el.duration)));
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgressRatio(1);
    };

    el.addEventListener('timeupdate', handleTime);
    el.addEventListener('loadedmetadata', handleTime);
    el.addEventListener('ended', handleEnded);

    el.play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setAutoplayBlocked(true);
      });

    return () => {
      el.removeEventListener('timeupdate', handleTime);
      el.removeEventListener('loadedmetadata', handleTime);
      el.removeEventListener('ended', handleEnded);
      el.pause();
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el && el.duration && Number.isFinite(el.duration) && el.duration > 0) {
        setProgressRatio(Math.min(1, Math.max(0, el.currentTime / el.duration)));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const activeCueIndex = useMemo(() => {
    const idx = cues.findIndex(
      (c) => progressRatio >= c.startRatio && progressRatio <= c.endRatio
    );
    return idx >= 0 ? idx : cues.length - 1;
  }, [cues, progressRatio]);

  const activeCue = cues[activeCueIndex] || cues[0];
  const prevCue = activeCueIndex > 0 ? cues[activeCueIndex - 1] : null;
  const nextCue = activeCueIndex < cues.length - 1 ? cues[activeCueIndex + 1] : null;

  const cueSpan = Math.max(0.01, activeCue.endRatio - activeCue.startRatio);
  const localCueProgress = Math.min(
    1,
    Math.max(0, (progressRatio - activeCue.startRatio) / cueSpan)
  );
  const arWords = activeCue.ar.split(/\s+/);
  const revealedWordCount = Math.max(
    1,
    Math.min(arWords.length, Math.ceil((localCueProgress + 0.08) * arWords.length))
  );

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (el.ended) {
        el.currentTime = 0;
        setProgressRatio(0);
      }
      el.play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => setAutoplayBlocked(true));
    }
  };

  const handleToggleMute = () => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleClose = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#02120b] text-white overflow-hidden animate-fadeIn select-none"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? PRAYER_NAMES[prayerKey].ar : `Athan for ${PRAYER_NAMES[prayerKey].en}`}
    >
      {/* Fullscreen Illustrated Islamic Mosque Backdrop */}
      <img
        src={NOOR_ART.athanSanctuary}
        alt="Illustrated Islamic Mosque Courtyard at Twilight"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#02120b]/82 via-[#041d12]/60 to-[#02100a]/92" />

      {/* Subtle Girih Lattice, Illuminated Zakharef Border Frame & Soft Warm Lantern Motes */}
      <GirihLatticePattern id="athan-girih" className="opacity-[0.06] text-amber-200" />
      <div
        className="pointer-events-none absolute inset-3 md:inset-5 rounded-[26px] border border-amber-300/35 z-[5]"
        aria-hidden="true"
      />
      <CornerZakharefSVG position="tl" className="absolute top-3 left-3 md:top-5 md:left-5 w-12 h-12 md:w-16 md:h-16 text-amber-300/80 z-[5]" />
      <CornerZakharefSVG position="tr" className="absolute top-3 right-3 md:top-5 md:right-5 w-12 h-12 md:w-16 md:h-16 text-amber-300/80 z-[5]" />
      <CornerZakharefSVG position="bl" className="absolute bottom-3 left-3 md:bottom-5 md:left-5 w-12 h-12 md:w-16 md:h-16 text-amber-300/80 z-[5]" />
      <CornerZakharefSVG position="br" className="absolute bottom-3 right-3 md:bottom-5 md:right-5 w-12 h-12 md:w-16 md:h-16 text-amber-300/80 z-[5]" />
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {LANTERN_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-amber-200 blur-[1px] animate-noor-mote"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              opacity: isPlaying ? m.op : m.op * 0.45,
              transition: 'opacity 0.6s ease',
            }}
          />
        ))}
      </div>

      <audio ref={audioRef} className="hidden" />

      {/* Top Floating Header */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-5 md:px-10 pt-5 md:pt-8 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs md:text-sm font-bold text-amber-300 tracking-wide">
            {isAr ? 'رفع الأذان الآن' : 'Live Athan Call to Prayer'}
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold font-serif text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            {isAr ? PRAYER_NAMES[prayerKey].ar : PRAYER_NAMES[prayerKey].en}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-emerald-100/95 drop-shadow">
            <span className="inline-flex items-center gap-1.5 tabular-nums font-bold text-amber-200">
              <Clock className="w-4 h-4" />
              {prayerTimeStr}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {city}
            </span>
            <span className="opacity-85">· {voiceName}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="min-h-[44px] px-4 py-2 rounded-full bg-black/35 hover:bg-black/55 border border-white/25 backdrop-blur-sm text-white font-bold text-xs md:text-sm flex items-center gap-1.5 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
          <span>{isAr ? 'إغلاق' : 'Close'}</span>
        </button>
      </header>

      {/* Center Stage: Live Synchronized Calligraphic Words Directly Over the Illustrated Image */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 md:px-12 text-center space-y-6 md:space-y-8">
        <div className="min-h-[2rem] flex items-center justify-center">
          {prevCue && (
            <p
              dir="rtl"
              className="font-serif text-lg md:text-2xl text-white/35 transition-opacity duration-500 drop-shadow"
            >
              {prevCue.ar}
            </p>
          )}
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          <p
            key={activeCue.id}
            dir="rtl"
            className="font-serif text-4xl sm:text-5xl md:text-7xl font-extrabold leading-relaxed tracking-wide drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)] animate-fadeIn"
          >
            {arWords.map((word, wIdx) => {
              const lit = !isPlaying || wIdx < revealedWordCount;
              return (
                <span
                  key={`${activeCue.id}-w-${wIdx}`}
                  className={`inline-block mx-1.5 transition-all duration-300 ${
                    lit
                      ? 'text-amber-200 scale-100 opacity-100'
                      : 'text-white/30 scale-95 opacity-60'
                  }`}
                >
                  {word}
                </span>
              );
            })}
          </p>

          <div className="space-y-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
            <p className="text-sm md:text-lg font-semibold text-emerald-100/95">
              {activeCue.translit}
            </p>
            {!isAr && (
              <p className="text-xs md:text-base text-stone-200/85">{activeCue.en}</p>
            )}
          </div>
        </div>

        <div className="min-h-[2rem] flex items-center justify-center">
          {nextCue && (
            <p
              dir="rtl"
              className="font-serif text-lg md:text-2xl text-white/30 transition-opacity duration-500 drop-shadow"
            >
              {nextCue.ar}
            </p>
          )}
        </div>
      </main>

      {/* Bottom Floating Playback & Progress Controls */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto px-5 md:px-10 pb-6 md:pb-8 space-y-4">
        <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-amber-300 transition-all duration-150"
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="btn-noor-shimmer min-h-[46px] px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm flex items-center gap-2"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying
                  ? isAr
                    ? 'إيقاف مؤقت'
                    : 'Pause'
                  : autoplayBlocked
                  ? isAr
                    ? 'اضغط لتشغيل الأذان'
                    : 'Tap to Play Athan'
                  : isAr
                  ? 'تشغيل الأذان'
                  : 'Play Athan'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="min-h-[46px] min-w-[46px] rounded-full bg-black/40 hover:bg-black/60 border border-white/25 backdrop-blur-sm flex items-center justify-center text-white"
              aria-label={isMuted ? 'Unmute Athan' : 'Mute Athan'}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[46px] px-5 py-2.5 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 backdrop-blur-sm text-white font-bold text-sm"
          >
            {isAr ? 'إغلاق الأذان' : 'Dismiss'}
          </button>
        </div>
      </footer>
    </div>
  );
}
