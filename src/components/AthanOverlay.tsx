import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, X, MapPin, Clock, RotateCcw, SlidersHorizontal, Check } from 'lucide-react';
import { NOOR_ART } from '../assets/noorArt';
import { Language } from '../types';
import { ObligatoryPrayerKey } from '../utils/prayerEngine';
import { CornerZakharefSVG, GirihLatticePattern } from './IslamicOrnament';

export type AthanVoiceId = 'makkah' | 'madinah' | 'alafasy' | 'alaqsa' | string;

interface Props {
  lang: Language;
  prayerKey: ObligatoryPrayerKey;
  prayerTimeStr: string;
  city: string;
  audioUrl: string;
  voiceId?: AthanVoiceId;
  voiceName: string;
  onClose: () => void;
}

interface AthanCue {
  id: string;
  section: 'takbir' | 'shahada' | 'rasul' | 'salah' | 'falah' | 'closing';
  ar: string;
  translit: string;
  en: string;
  responseAr: string;
  startRatio: number;
  endRatio: number;
}

interface PrayerVisualTemplate {
  en: string;
  ar: string;
  moodEn: string;
  moodAr: string;
  overlayGradient: string;
  horizonGlow: string;
  accentText: string;
  accentBorder: string;
  progressFill: string;
  btnBg: string;
  moteColor: string;
  badgeBg: string;
}

interface VoiceTimingTemplate {
  id: string;
  originEn: string;
  originAr: string;
  styleNoteEn: string;
  styleNoteAr: string;
  /**
   * 13 ascending ratios (0..1) for the 12 standard Athan phrases.
   * Ends slightly before 1.0 (0.93-0.95) so trailing audio silence/reverb
   * never causes the screen to lag behind the Muadhin.
   */
  boundaries: number[];
}

interface SavedVoiceSync {
  /** Lead/lag offset in seconds (positive = advance screen earlier). */
  offsetSec: number;
  /** Optional custom exact boundary ratios calibrated by the user (13 values). */
  customBoundaries?: number[];
}

const SYNC_STORAGE_KEY = 'noor_athan_sync_v1';

function loadAllVoiceSync(): Record<string, SavedVoiceSync> {
  try {
    const raw = localStorage.getItem(SYNC_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveVoiceSync(voiceKey: string, data: SavedVoiceSync | null): void {
  try {
    const all = loadAllVoiceSync();
    if (!data) {
      delete all[voiceKey];
    } else {
      all[voiceKey] = data;
    }
    localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(all));
  } catch {}
}

const PRAYER_TEMPLATES: Record<ObligatoryPrayerKey, PrayerVisualTemplate> = {
  Fajr: {
    en: 'Fajr Prayer',
    ar: 'أذان الفجر',
    moodEn: 'Dawn Sanctuary',
    moodAr: 'سكينة الفجر',
    overlayGradient:
      'linear-gradient(180deg, rgba(8,20,42,0.88) 0%, rgba(16,40,56,0.68) 48%, rgba(62,38,44,0.80) 82%, rgba(7,16,28,0.95) 100%)',
    horizonGlow:
      'radial-gradient(ellipse 90% 42% at 50% 82%, rgba(244,180,140,0.34), rgba(212,175,95,0.12) 45%, transparent 75%)',
    accentText: 'text-rose-200',
    accentBorder: 'border-rose-200/40',
    progressFill: 'bg-rose-200',
    btnBg: 'bg-rose-200 hover:bg-rose-100 text-slate-950',
    moteColor: 'bg-rose-100',
    badgeBg: 'bg-rose-200/15 border-rose-200/35 text-rose-100',
  },
  Dhuhr: {
    en: 'Dhuhr Prayer',
    ar: 'أذان الظهر',
    moodEn: 'Midday Light',
    moodAr: 'نور الظهيرة',
    overlayGradient:
      'linear-gradient(180deg, rgba(10,38,29,0.84) 0%, rgba(24,62,45,0.60) 45%, rgba(66,58,28,0.72) 82%, rgba(8,24,18,0.94) 100%)',
    horizonGlow:
      'radial-gradient(ellipse 85% 45% at 50% 20%, rgba(251,222,130,0.28), rgba(212,175,95,0.08) 52%, transparent 78%)',
    accentText: 'text-amber-200',
    accentBorder: 'border-amber-200/45',
    progressFill: 'bg-amber-300',
    btnBg: 'bg-amber-300 hover:bg-amber-200 text-emerald-950',
    moteColor: 'bg-amber-100',
    badgeBg: 'bg-amber-200/15 border-amber-200/35 text-amber-100',
  },
  Asr: {
    en: 'Asr Prayer',
    ar: 'أذان العصر',
    moodEn: 'Golden Afternoon',
    moodAr: 'هدوء العصر',
    overlayGradient:
      'linear-gradient(180deg, rgba(24,32,26,0.85) 0%, rgba(56,48,26,0.62) 48%, rgba(82,52,22,0.76) 82%, rgba(16,18,14,0.95) 100%)',
    horizonGlow:
      'radial-gradient(ellipse 85% 48% at 70% 60%, rgba(245,176,82,0.32), rgba(180,120,50,0.10) 50%, transparent 78%)',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-300/40',
    progressFill: 'bg-amber-400',
    btnBg: 'bg-amber-400 hover:bg-amber-300 text-stone-950',
    moteColor: 'bg-amber-200',
    badgeBg: 'bg-amber-300/15 border-amber-300/35 text-amber-100',
  },
  Maghrib: {
    en: 'Maghrib Prayer',
    ar: 'أذان المغرب',
    moodEn: 'Sunset Twilight',
    moodAr: 'شفق المغرب',
    overlayGradient:
      'linear-gradient(180deg, rgba(16,20,34,0.86) 0%, rgba(58,28,38,0.64) 48%, rgba(102,48,28,0.78) 82%, rgba(12,12,20,0.95) 100%)',
    horizonGlow:
      'radial-gradient(ellipse 95% 46% at 50% 78%, rgba(244,132,78,0.36), rgba(212,110,60,0.12) 48%, transparent 78%)',
    accentText: 'text-orange-200',
    accentBorder: 'border-orange-200/40',
    progressFill: 'bg-orange-300',
    btnBg: 'bg-orange-300 hover:bg-orange-200 text-stone-950',
    moteColor: 'bg-orange-100',
    badgeBg: 'bg-orange-200/15 border-orange-200/35 text-orange-100',
  },
  Isha: {
    en: 'Isha Prayer',
    ar: 'أذان العشاء',
    moodEn: 'Quiet Night',
    moodAr: 'سكون العشاء',
    overlayGradient:
      'linear-gradient(180deg, rgba(2,18,14,0.90) 0%, rgba(6,30,24,0.70) 48%, rgba(5,20,26,0.84) 82%, rgba(2,10,9,0.97) 100%)',
    horizonGlow:
      'radial-gradient(ellipse 75% 40% at 50% 18%, rgba(244,196,86,0.20), rgba(45,106,79,0.12) 55%, transparent 80%)',
    accentText: 'text-amber-200',
    accentBorder: 'border-amber-300/35',
    progressFill: 'bg-amber-300',
    btnBg: 'bg-amber-300 hover:bg-amber-200 text-emerald-950',
    moteColor: 'bg-amber-200',
    badgeBg: 'bg-amber-300/15 border-amber-300/30 text-amber-100',
  },
};

/**
 * Tighter, front-loaded phrase ratios calibrated so text keeps pace with the voice
 * and finishes cleanly BEFORE trailing silence at the end of the recording.
 */
const VOICE_TEMPLATES: Record<string, VoiceTimingTemplate> = {
  makkah: {
    id: 'makkah',
    originEn: 'Masjid al-Haram Style',
    originAr: 'طراز الحرم المكي',
    styleNoteEn: 'Measured Haram cadence',
    styleNoteAr: 'أداء مكي مهيب ومتزن',
    boundaries: [0.0, 0.08, 0.16, 0.25, 0.34, 0.43, 0.52, 0.60, 0.68, 0.75, 0.82, 0.885, 0.945],
  },
  madinah: {
    id: 'madinah',
    originEn: 'Al-Masjid an-Nabawi Style',
    originAr: 'طراز المسجد النبوي',
    styleNoteEn: 'Serene Madani cadence',
    styleNoteAr: 'أداء مدني هادئ ومتناغم',
    boundaries: [0.0, 0.075, 0.155, 0.245, 0.335, 0.425, 0.515, 0.595, 0.675, 0.745, 0.815, 0.88, 0.94],
  },
  alafasy: {
    id: 'alafasy',
    originEn: 'Melodic Solo Recitation',
    originAr: 'أداء فردي خاشع',
    styleNoteEn: 'Crisp, even phrasing',
    styleNoteAr: 'إيقاع متوازن ومخارج واضحة',
    boundaries: [0.0, 0.07, 0.145, 0.23, 0.32, 0.41, 0.50, 0.58, 0.66, 0.735, 0.805, 0.87, 0.93],
  },
  alaqsa: {
    id: 'alaqsa',
    originEn: 'Al-Aqsa Mosque Style',
    originAr: 'طراز المسجد الأقصى',
    styleNoteEn: 'Traditional Levantine maqam',
    styleNoteAr: 'مقام مقدسي أصيل',
    boundaries: [0.0, 0.08, 0.16, 0.25, 0.345, 0.435, 0.525, 0.605, 0.68, 0.75, 0.82, 0.88, 0.94],
  },
};

const STANDARD_PHRASES: Omit<AthanCue, 'startRatio' | 'endRatio'>[] = [
  {
    id: 'takbir-1',
    section: 'takbir',
    ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
    translit: 'Allāhu Akbar, Allāhu Akbar',
    en: 'Allah is the Greatest, Allah is the Greatest',
    responseAr: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  },
  {
    id: 'takbir-2',
    section: 'takbir',
    ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
    translit: 'Allāhu Akbar, Allāhu Akbar',
    en: 'Allah is the Greatest, Allah is the Greatest',
    responseAr: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  },
  {
    id: 'shahada-1',
    section: 'shahada',
    ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
    translit: 'Ash-hadu an lā ilāha illā Allāh',
    en: 'I bear witness that there is no deity except Allah',
    responseAr: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
  },
  {
    id: 'shahada-2',
    section: 'shahada',
    ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
    translit: 'Ash-hadu an lā ilāha illā Allāh',
    en: 'I bear witness that there is no deity except Allah',
    responseAr: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
  },
  {
    id: 'rasul-1',
    section: 'rasul',
    ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
    en: 'I bear witness that Muhammad is the Messenger of Allah',
    responseAr: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  },
  {
    id: 'rasul-2',
    section: 'rasul',
    ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    translit: 'Ash-hadu anna Muḥammadan Rasūlu-llāh',
    en: 'I bear witness that Muhammad is the Messenger of Allah',
    responseAr: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  },
  {
    id: 'salah-1',
    section: 'salah',
    ar: 'حَيَّ عَلَى الصَّلَاةِ',
    translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
    en: 'Come to prayer',
    responseAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
  },
  {
    id: 'salah-2',
    section: 'salah',
    ar: 'حَيَّ عَلَى الصَّلَاةِ',
    translit: 'Ḥayya ‘ala-ṣ-ṣalāh',
    en: 'Come to prayer',
    responseAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
  },
  {
    id: 'falah-1',
    section: 'falah',
    ar: 'حَيَّ عَلَى الْفَلَاحِ',
    translit: 'Ḥayya ‘ala-l-falāḥ',
    en: 'Come to success',
    responseAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
  },
  {
    id: 'falah-2',
    section: 'falah',
    ar: 'حَيَّ عَلَى الْفَلَاحِ',
    translit: 'Ḥayya ‘ala-l-falāḥ',
    en: 'Come to success',
    responseAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
  },
  {
    id: 'takbir-end',
    section: 'closing',
    ar: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
    translit: 'Allāhu Akbar, Allāhu Akbar',
    en: 'Allah is the Greatest, Allah is the Greatest',
    responseAr: 'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  },
  {
    id: 'tawhid-end',
    section: 'closing',
    ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    translit: 'Lā ilāha illā Allāh',
    en: 'There is no deity except Allah',
    responseAr: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
  },
];

const SECTION_LABELS: { key: AthanCue['section']; en: string; ar: string }[] = [
  { key: 'takbir', en: 'Takbir', ar: 'التكبير' },
  { key: 'shahada', en: 'Shahada', ar: 'الشهادة' },
  { key: 'rasul', en: 'Risalah', ar: 'الرسالة' },
  { key: 'salah', en: 'Prayer', ar: 'الصلاة' },
  { key: 'falah', en: 'Success', ar: 'الفلاح' },
  { key: 'closing', en: 'Closing', ar: 'الختام' },
];

const LANTERN_MOTES = [
  { left: '12%', top: '26%', size: 6, op: 0.45 },
  { left: '24%', top: '62%', size: 4, op: 0.35 },
  { left: '44%', top: '18%', size: 5, op: 0.38 },
  { left: '68%', top: '22%', size: 7, op: 0.5 },
  { left: '80%', top: '58%', size: 4, op: 0.38 },
  { left: '88%', top: '34%', size: 5, op: 0.42 },
];

function buildVoiceCues(boundaries: number[]): AthanCue[] {
  return STANDARD_PHRASES.map((phrase, idx) => ({
    ...phrase,
    startRatio: boundaries[idx] ?? idx / STANDARD_PHRASES.length,
    endRatio: boundaries[idx + 1] ?? (idx + 1) / STANDARD_PHRASES.length,
  }));
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function AthanOverlay({
  lang,
  prayerKey,
  prayerTimeStr,
  city,
  audioUrl,
  voiceId,
  voiceName,
  onClose,
}: Props) {
  const isAr = lang === 'ar';
  const voiceKey = voiceId || 'makkah';
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [audioFailed, setAudioFailed] = useState<boolean>(false);
  const [ended, setEnded] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [progressRatio, setProgressRatio] = useState<number>(0);

  // Per-voice user sync controls (offset in seconds + optional exact live-calibrated phrase marks)
  const [syncOpen, setSyncOpen] = useState<boolean>(false);
  const [offsetSec, setOffsetSec] = useState<number>(() => loadAllVoiceSync()[voiceKey]?.offsetSec || 0);
  const [customBoundaries, setCustomBoundaries] = useState<number[] | undefined>(
    () => loadAllVoiceSync()[voiceKey]?.customBoundaries
  );
  const [calibrating, setCalibrating] = useState<boolean>(false);
  const [calibMarks, setCalibMarks] = useState<number[]>([]);
  const [syncSavedFlash, setSyncSavedFlash] = useState<boolean>(false);

  useEffect(() => {
    const saved = loadAllVoiceSync()[voiceKey];
    setOffsetSec(saved?.offsetSec || 0);
    setCustomBoundaries(saved?.customBoundaries);
    setCalibrating(false);
    setCalibMarks([]);
  }, [voiceKey]);

  const prayerTpl = PRAYER_TEMPLATES[prayerKey] || PRAYER_TEMPLATES.Isha;
  const voiceTpl = VOICE_TEMPLATES[voiceKey] || VOICE_TEMPLATES.makkah;
  const activeBoundaries =
    customBoundaries && customBoundaries.length === STANDARD_PHRASES.length + 1
      ? customBoundaries
      : voiceTpl.boundaries;
  const cues = useMemo(() => buildVoiceCues(activeBoundaries), [activeBoundaries]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (audioRef.current) audioRef.current.pause();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    el.src = audioUrl;
    setProgressRatio(0);
    setCurrentTime(0);
    setDuration(0);
    setEnded(false);
    setAudioFailed(false);

    const handleTime = () => {
      setCurrentTime(el.currentTime || 0);
      if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
        setProgressRatio(Math.min(1, Math.max(0, el.currentTime / el.duration)));
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setEnded(true);
      setProgressRatio(1);
    };

    const handleError = () => {
      setIsPlaying(false);
      setAudioFailed(true);
    };

    el.addEventListener('timeupdate', handleTime);
    el.addEventListener('loadedmetadata', handleTime);
    el.addEventListener('ended', handleEnded);
    el.addEventListener('error', handleError);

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
      el.removeEventListener('error', handleError);
      el.pause();
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el && el.duration && Number.isFinite(el.duration) && el.duration > 0) {
        setCurrentTime(el.currentTime);
        setDuration(el.duration);
        setProgressRatio(Math.min(1, Math.max(0, el.currentTime / el.duration)));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Apply user lead/lag offset directly to the lyric timeline ratio (real audio stays untouched)
  const syncedRatio = useMemo(() => {
    if (ended) return 1;
    if (duration > 0) {
      return Math.min(1, Math.max(0, (currentTime + offsetSec) / duration));
    }
    return progressRatio;
  }, [ended, duration, currentTime, offsetSec, progressRatio]);

  const activeCueIndex = useMemo(() => {
    if (calibrating) {
      return Math.min(cues.length - 1, calibMarks.length);
    }
    for (let i = 0; i < cues.length; i++) {
      if (syncedRatio < cues[i].endRatio) return i;
    }
    return cues.length - 1;
  }, [calibrating, calibMarks.length, cues, syncedRatio]);

  const activeCue = cues[activeCueIndex] || cues[0];
  const prevCue = activeCueIndex > 0 ? cues[activeCueIndex - 1] : null;
  const nextCue = activeCueIndex < cues.length - 1 ? cues[activeCueIndex + 1] : null;

  // Reveal words crisply over the first 60% of the cue so the screen never chases behind the voice
  const cueSpan = Math.max(0.01, activeCue.endRatio - activeCue.startRatio);
  const localCueProgress = Math.min(
    1,
    Math.max(0, (syncedRatio - activeCue.startRatio) / cueSpan)
  );
  const arWords = activeCue.ar.split(/\s+/);
  const revealedWordCount = Math.max(
    1,
    Math.min(arWords.length, Math.ceil((localCueProgress / 0.6) * arWords.length))
  );

  const flashSaved = () => {
    setSyncSavedFlash(true);
    window.setTimeout(() => setSyncSavedFlash(false), 1600);
  };

  const adjustOffset = (deltaSec: number) => {
    const next = Math.max(-30, Math.min(30, Number((offsetSec + deltaSec).toFixed(1))));
    setOffsetSec(next);
    saveVoiceSync(voiceKey, { offsetSec: next, customBoundaries });
    flashSaved();
  };

  const startLiveCalibration = () => {
    setCalibrating(true);
    setCalibMarks([0]);
    const el = audioRef.current;
    if (el) {
      el.currentTime = 0;
      setCurrentTime(0);
      setProgressRatio(0);
      setEnded(false);
      el.play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => setAutoplayBlocked(true));
    }
  };

  const markNextPhrase = () => {
    const el = audioRef.current;
    const totalDur = duration || (el?.duration ?? 0);
    if (totalDur <= 0) return;
    const ratio = Math.min(0.99, Math.max(0.01, (el?.currentTime ?? currentTime) / totalDur));
    const prevMark = calibMarks[calibMarks.length - 1] ?? 0;
    const clampedRatio = Math.max(prevMark + 0.01, ratio);
    const updated = [...calibMarks, clampedRatio];

    if (updated.length >= STANDARD_PHRASES.length) {
      const finalized = [...updated.slice(0, STANDARD_PHRASES.length), Math.max(clampedRatio + 0.01, 0.99)];
      setCustomBoundaries(finalized);
      setOffsetSec(0);
      setCalibrating(false);
      setCalibMarks([]);
      saveVoiceSync(voiceKey, { offsetSec: 0, customBoundaries: finalized });
      flashSaved();
    } else {
      setCalibMarks(updated);
    }
  };

  const resetVoiceSync = () => {
    setOffsetSec(0);
    setCustomBoundaries(undefined);
    setCalibrating(false);
    setCalibMarks([]);
    saveVoiceSync(voiceKey, null);
    flashSaved();
  };

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (el.ended || ended) {
        el.currentTime = 0;
        setProgressRatio(0);
        setEnded(false);
      }
      setAudioFailed(false);
      el.play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => setAutoplayBlocked(true));
    }
  };

  const handleRetryAudio = () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioFailed(false);
    setEnded(false);
    el.load();
    el.play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      })
      .catch(() => setAudioFailed(true));
  };

  const handleSeekRatio = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    setEnded(false);
    setProgressRatio(clamped);
    const el = audioRef.current;
    if (el && el.duration && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = clamped * el.duration;
      setCurrentTime(el.currentTime);
    }
  };

  const handleJumpSection = (section: AthanCue['section']) => {
    if (calibrating) return;
    const target = cues.find((c) => c.section === section);
    if (target) {
      handleSeekRatio(Math.max(0, target.startRatio + 0.002 - (duration > 0 ? offsetSec / duration : 0)));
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
      className="fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col justify-between bg-[#02120b] text-white overflow-hidden animate-fadeIn select-none"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? prayerTpl.ar : `Athan for ${prayerTpl.en}`}
    >
      {/* Fullscreen Illustrated Mosque Backdrop + Prayer-Specific Atmosphere */}
      <img
        src={NOOR_ART.athanSanctuary}
        alt="Illustrated Islamic Mosque Courtyard"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0" style={{ background: prayerTpl.overlayGradient }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: prayerTpl.horizonGlow }} />

      {/* Subtle Girih Lattice & Illuminated Corner Frame */}
      <GirihLatticePattern id="athan-girih" className="opacity-[0.055] text-amber-200" />
      <div
        className={`pointer-events-none absolute inset-2.5 sm:inset-4 rounded-[24px] border ${prayerTpl.accentBorder} z-[5]`}
        aria-hidden="true"
      />
      <CornerZakharefSVG position="tl" className={`absolute top-2.5 left-2.5 sm:top-4 sm:left-4 w-10 h-10 sm:w-14 sm:h-14 ${prayerTpl.accentText} opacity-75 z-[5]`} />
      <CornerZakharefSVG position="tr" className={`absolute top-2.5 right-2.5 sm:top-4 sm:right-4 w-10 h-10 sm:w-14 sm:h-14 ${prayerTpl.accentText} opacity-75 z-[5]`} />
      <CornerZakharefSVG position="bl" className={`absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 w-10 h-10 sm:w-14 sm:h-14 ${prayerTpl.accentText} opacity-75 z-[5]`} />
      <CornerZakharefSVG position="br" className={`absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 w-10 h-10 sm:w-14 sm:h-14 ${prayerTpl.accentText} opacity-75 z-[5]`} />

      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {LANTERN_MOTES.map((m, idx) => (
          <span
            key={idx}
            className={`absolute rounded-full ${prayerTpl.moteColor} blur-[1px] animate-noor-mote`}
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              opacity: isPlaying ? m.op : m.op * 0.4,
              transition: 'opacity 0.5s ease',
            }}
          />
        ))}
      </div>

      <audio ref={audioRef} className="hidden" />

      {/* Top Safe-Area Header */}
      <header className="relative z-10 shrink-0 max-w-5xl w-full mx-auto px-5 sm:px-9 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2 flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${prayerTpl.badgeBg}`}>
              {isAr ? prayerTpl.moodAr : prayerTpl.moodEn}
            </span>
            <span className="text-[11px] text-white/75">
              {isAr ? voiceTpl.originAr : voiceTpl.originEn}
            </span>
            {customBoundaries && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100">
                {isAr ? 'مزامنة مخصصة' : 'Exact Sync'}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold font-serif text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            {isAr ? prayerTpl.ar : prayerTpl.en}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-emerald-50/95 drop-shadow">
            <span className={`inline-flex items-center gap-1.5 tabular-nums font-bold ${prayerTpl.accentText}`}>
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {prayerTimeStr}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {city}
            </span>
            <span className="opacity-85">· {voiceName}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="min-h-[42px] px-3.5 py-2 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 backdrop-blur-sm text-white font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">{isAr ? 'إغلاق' : 'Close'}</span>
        </button>
      </header>

      {/* Center Stage: Live Sound-Synced Words or Post-Athan Dua */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto noor-scroll-contain flex flex-col items-center justify-center px-5 sm:px-10 py-3 text-center gap-4">
        {ended ? (
          <div className="max-w-2xl mx-auto p-6 rounded-3xl bg-black/35 border border-white/20 backdrop-blur-sm space-y-3 animate-fadeIn">
            <div className={`text-xs font-bold tracking-wide ${prayerTpl.accentText}`}>
              {isAr ? 'دعاء بعد الأذان' : 'Dua After the Athan'}
            </div>
            <p dir="rtl" className="font-serif text-xl sm:text-3xl leading-loose text-white font-bold">
              اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.
            </p>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {isAr
                ? 'من قال ذلك حين يسمع النداء حلت له شفاعة النبي ﷺ يوم القيامة.'
                : 'O Allah, Lord of this perfect call and established prayer, grant Muhammad the station of intercession and virtue, and raise him to the praised station You have promised him.'}
            </p>
          </div>
        ) : (
          <>
            {/* Live Audio Pulse Bars */}
            <div className="flex items-end justify-center gap-1 h-5" aria-hidden="true">
              {[0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.5].map((h, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full ${prayerTpl.progressFill} transition-all duration-200`}
                  style={{
                    height: isPlaying ? `${Math.round(h * 18)}px` : '4px',
                    opacity: isPlaying ? 0.85 : 0.35,
                    animation: isPlaying ? `pulse ${0.65 + (i % 3) * 0.2}s ease-in-out infinite` : 'none',
                  }}
                />
              ))}
            </div>

            <div className="min-h-[1.6rem] flex items-center justify-center">
              {prevCue && (
                <p dir="rtl" className="font-serif text-base sm:text-xl text-white/35 drop-shadow">
                  {prevCue.ar}
                </p>
              )}
            </div>

            <div className="max-w-4xl mx-auto space-y-2.5">
              <p
                key={activeCue.id}
                dir="rtl"
                className="font-serif text-3xl sm:text-5xl md:text-6xl font-extrabold leading-relaxed tracking-wide drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)]"
              >
                {arWords.map((word, wIdx) => {
                  const lit = calibrating || !isPlaying || wIdx < revealedWordCount;
                  return (
                    <span
                      key={`${activeCue.id}-w-${wIdx}`}
                      className={`inline-block mx-1 sm:mx-1.5 transition-all duration-150 ${
                        lit
                          ? `${prayerTpl.accentText} opacity-100`
                          : 'text-white/45 opacity-75'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>

              <div className="space-y-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                <p className="text-sm sm:text-base font-semibold text-white/95">
                  {activeCue.translit}
                </p>
                {!isAr && (
                  <p className="text-xs sm:text-sm text-white/80">{activeCue.en}</p>
                )}
              </div>

              <div className="pt-1">
                {calibrating ? (
                  <button
                    type="button"
                    onClick={markNextPhrase}
                    className={`min-h-[42px] px-5 py-2 rounded-full font-bold text-xs sm:text-sm shadow-lg transition-transform active:scale-95 ${prayerTpl.btnBg}`}
                  >
                    {isAr
                      ? `اضغط عند بداية العبارة التالية (${calibMarks.length}/${STANDARD_PHRASES.length})`
                      : `Tap when next phrase starts (${calibMarks.length}/${STANDARD_PHRASES.length})`}
                  </button>
                ) : (
                  <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3.5 py-1.5 rounded-full bg-black/35 border border-white/15 text-[11px] sm:text-xs text-white/90">
                    <span className="opacity-75">
                      {isAr ? 'ردّد خلف المؤذن:' : 'Sunnah response:'}
                    </span>
                    <span dir="rtl" className={`font-serif font-bold ${prayerTpl.accentText}`}>
                      {activeCue.responseAr}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="min-h-[1.6rem] flex items-center justify-center">
              {nextCue && (
                <p dir="rtl" className="font-serif text-base sm:text-xl text-white/30 drop-shadow">
                  {nextCue.ar}
                </p>
              )}
            </div>

            {prayerKey === 'Fajr' && !calibrating && (
              <p className="text-[11px] text-rose-100/80 max-w-md mx-auto">
                {isAr
                  ? 'في أذان الفجر يُسنّ التثويب: «الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ» ويُردّ: «صَدَقْتَ وَبَرَرْتَ».'
                  : 'Fajr Sunnah note: when “Aṣ-ṣalātu khayrun mina-n-nawm” is heard, respond “Ṣadaqta wa bararta.”'}
              </p>
            )}

            {audioFailed && (
              <div className="px-4 py-2.5 rounded-2xl bg-black/50 border border-amber-300/40 text-xs text-amber-100 flex flex-wrap items-center justify-center gap-3">
                <span>
                  {isAr
                    ? 'تعذّر تشغيل صوت الأذان حالياً (تحقق من الاتصال بالإنترنت).'
                    : 'Could not stream Athan audio right now (check your connection).'}
                </span>
                <button
                  type="button"
                  onClick={handleRetryAudio}
                  className="px-3 py-1 rounded-full bg-amber-300 text-emerald-950 font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'إعادة' : 'Retry'}</span>
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom Controls + Collapsible Sync Fine-Tuner */}
      <footer className="relative z-10 shrink-0 max-w-4xl w-full mx-auto px-5 sm:px-9 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 space-y-2.5">
        {syncOpen && (
          <div className="p-3 rounded-2xl bg-black/55 border border-white/20 backdrop-blur-md flex flex-wrap items-center justify-between gap-2 text-xs animate-fadeIn">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-white/75 font-semibold me-1">
                {isAr ? 'توقيت الشاشة:' : 'Screen sync:'}
              </span>
              <button
                type="button"
                onClick={() => adjustOffset(-2)}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono"
              >
                -2s
              </button>
              <span className="px-2 font-mono tabular-nums text-amber-200 font-bold">
                {offsetSec > 0 ? `+${offsetSec}s` : `${offsetSec}s`}
              </span>
              <button
                type="button"
                onClick={() => adjustOffset(2)}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono"
              >
                +2s
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={startLiveCalibration}
                className={`px-3 py-1 rounded-full font-bold border transition-colors ${prayerTpl.badgeBg}`}
              >
                {isAr ? 'مزامنة دقيقة باللمس' : 'Calibrate Live'}
              </button>
              {(offsetSec !== 0 || customBoundaries || calibrating) && (
                <button
                  type="button"
                  onClick={resetVoiceSync}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15"
                >
                  {isAr ? 'إعادة الضبط' : 'Reset'}
                </button>
              )}
              {syncSavedFlash && (
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                  <Check className="w-3.5 h-3.5" />
                  {isAr ? 'تم الحفظ' : 'Saved'}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Section Quick-Jump Strip */}
        <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-0.5">
          {SECTION_LABELS.map((sec) => {
            const isActive = !ended && activeCue.section === sec.key;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => handleJumpSection(sec.key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap border ${
                  isActive
                    ? `${prayerTpl.badgeBg} font-bold`
                    : 'bg-black/25 border-white/10 text-white/60 hover:text-white hover:bg-black/40'
                }`}
              >
                {isAr ? sec.ar : sec.en}
              </button>
            );
          })}
        </div>

        {/* Scrubbable Progress Bar + Time Readout */}
        <div className="space-y-1">
          <div
            role="slider"
            tabIndex={0}
            aria-label={isAr ? 'موضع الأذان' : 'Athan progress'}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressRatio * 100)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const raw = (e.clientX - rect.left) / Math.max(1, rect.width);
              handleSeekRatio(isAr ? 1 - raw : raw);
            }}
            className="w-full h-2.5 py-0.5 cursor-pointer flex items-center"
          >
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className={`h-full ${prayerTpl.progressFill} transition-all duration-100`}
                style={{ width: `${Math.round(progressRatio * 100)}%` }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-white/70">
            <span>{formatSeconds(currentTime)}</span>
            <span className="font-sans">{isAr ? voiceTpl.styleNoteAr : voiceTpl.styleNoteEn}</span>
            <span>{duration > 0 ? formatSeconds(duration) : '--:--'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`btn-noor-shimmer min-h-[44px] px-5 py-2 rounded-full font-bold text-sm flex items-center gap-2 transition-colors ${prayerTpl.btnBg}`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying
                  ? isAr
                    ? 'إيقاف مؤقت'
                    : 'Pause'
                  : ended
                  ? isAr
                    ? 'إعادة الأذان'
                    : 'Replay'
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
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/40 hover:bg-black/60 border border-white/25 backdrop-blur-sm flex items-center justify-center text-white"
              aria-label={isMuted ? 'Unmute Athan' : 'Mute Athan'}
            >
              {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => setSyncOpen((v) => !v)}
              className={`min-h-[44px] px-3.5 rounded-full border backdrop-blur-sm text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                syncOpen
                  ? prayerTpl.badgeBg
                  : 'bg-black/40 hover:bg-black/60 border-white/25 text-white'
              }`}
              aria-label={isAr ? 'ضبط التزامن' : 'Sync timing'}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'تزامن' : 'Sync'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] px-5 py-2 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 backdrop-blur-sm text-white font-bold text-sm"
          >
            {isAr ? 'إغلاق الأذان' : 'Dismiss'}
          </button>
        </div>
      </footer>
    </div>
  );
}
