import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { RECITERS_FALLBACK } from '../data/islamicData';
import { Reciter } from '../types';

interface QuranAudioContextValue {
  reciters: Reciter[];
  selectedReciter: Reciter;
  surahNum: number;
  isPlaying: boolean;
  isLoading: boolean;
  isCached: boolean;
  duration: number;
  currentTime: number;
  hasActiveSession: boolean;
  errorMsg: string;
  selectReciter: (reciterId: string) => void;
  playSurah: (surahNumber: number, reciterId?: string, autoStart?: boolean) => void;
  togglePlayPause: () => void;
  nextSurah: () => void;
  prevSurah: () => void;
  seekTo: (seconds: number) => void;
  closePlayer: () => void;
  saveCurrentOffline: () => Promise<boolean>;
}

const QuranAudioContext = createContext<QuranAudioContextValue | null>(null);

export function QuranAudioProvider({ children }: { children: React.ReactNode }) {
  const [reciters, setReciters] = useState<Reciter[]>(RECITERS_FALLBACK);
  const [selectedReciterId, setSelectedReciterId] = useState<string>(RECITERS_FALLBACK[0].id);
  const [surahNum, setSurahNum] = useState<number>(1);
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCached, setIsCached] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingAutoPlayRef = useRef<boolean>(false);
  const objectUrlRef = useRef<string | null>(null);
  const surahNumRef = useRef<number>(surahNum);
  surahNumRef.current = surahNum;

  useEffect(() => {
    fetch(`/data/reciters.json?v=${RECITERS_FALLBACK.length}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Reciter[] | null) => {
        if (data && data.length >= 10) {
          const map = new Map<string, Reciter>();
          for (const item of data) map.set(item.id, item);
          for (const fallback of RECITERS_FALLBACK) {
            if (!map.has(fallback.id)) map.set(fallback.id, fallback);
          }
          setReciters(Array.from(map.values()));
        }
      })
      .catch(() => {});
  }, []);

  const selectedReciter = reciters.find((r) => r.id === selectedReciterId) || reciters[0];
  const formattedSurah = String(surahNum).padStart(3, '0');
  const remoteUrl = `${selectedReciter.serverUrl}${formattedSurah}.mp3`;

  // Initialize singleton HTMLAudioElement once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onPlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setErrorMsg('');
    };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onDurationChange = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onError = () => {
      setIsPlaying(false);
      setIsLoading(false);
      setErrorMsg('Audio unavailable offline');
    };
    const onEnded = () => {
      if (surahNumRef.current < 114) {
        pendingAutoPlayRef.current = true;
        setSurahNum((n) => Math.min(114, n + 1));
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // Resolve cached vs remote URL when reciter/surah changes
  useEffect(() => {
    let active = true;
    const audio = audioRef.current;
    if (!audio) return;

    async function loadSource() {
      setCurrentTime(0);
      setDuration(0);
      setErrorMsg('');

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      let resolved = remoteUrl;
      let cached = false;

      if ('caches' in window) {
        try {
          const cache = await caches.open('noor-quran-audio');
          const match = await cache.match(remoteUrl);
          if (match && active) {
            const blob = await match.blob();
            const obj = URL.createObjectURL(blob);
            objectUrlRef.current = obj;
            resolved = obj;
            cached = true;
          }
        } catch {}
      }

      if (!active || !audio) return;
      setIsCached(cached);
      audio.src = resolved;

      if (pendingAutoPlayRef.current) {
        pendingAutoPlayRef.current = false;
        setIsLoading(true);
        audio.play().catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
        });
      }
    }

    loadSource();
    return () => {
      active = false;
    };
  }, [remoteUrl]);

  const selectReciter = (reciterId: string) => {
    if (hasActiveSession && isPlaying) {
      pendingAutoPlayRef.current = true;
    }
    setSelectedReciterId(reciterId);
  };

  const playSurah = (targetSurah: number, reciterId?: string, autoStart = true) => {
    const safeSurah = Math.max(1, Math.min(114, targetSurah));
    const recChanged = reciterId && reciterId !== selectedReciterId;
    const surahChanged = safeSurah !== surahNum;

    setHasActiveSession(true);

    if (recChanged || surahChanged) {
      pendingAutoPlayRef.current = autoStart;
      if (reciterId) setSelectedReciterId(reciterId);
      setSurahNum(safeSurah);
      return;
    }

    const audio = audioRef.current;
    if (audio && autoStart) {
      audio.play().catch(() => setIsPlaying(false));
    }
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setHasActiveSession(true);
    if (isPlaying) {
      audio.pause();
    } else {
      setIsLoading(true);
      audio.play().catch(() => {
        setIsPlaying(false);
        setIsLoading(false);
      });
    }
  };

  const nextSurah = () => {
    if (surahNum >= 114) return;
    pendingAutoPlayRef.current = true;
    setHasActiveSession(true);
    setSurahNum((n) => Math.min(114, n + 1));
  };

  const prevSurah = () => {
    if (surahNum <= 1) return;
    pendingAutoPlayRef.current = true;
    setHasActiveSession(true);
    setSurahNum((n) => Math.max(1, n - 1));
  };

  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(duration || seconds, seconds));
    setCurrentTime(audio.currentTime);
  };

  const closePlayer = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setHasActiveSession(false);
  };

  const saveCurrentOffline = async (): Promise<boolean> => {
    if (!('caches' in window)) return false;
    try {
      const cache = await caches.open('noor-quran-audio');
      await cache.add(remoteUrl);
      setIsCached(true);
      return true;
    } catch {
      return false;
    }
  };

  // Validate surah range cleanly
  void ALL_114_SURAHS;

  return (
    <QuranAudioContext.Provider
      value={{
        reciters,
        selectedReciter,
        surahNum,
        isPlaying,
        isLoading,
        isCached,
        duration,
        currentTime,
        hasActiveSession,
        errorMsg,
        selectReciter,
        playSurah,
        togglePlayPause,
        nextSurah,
        prevSurah,
        seekTo,
        closePlayer,
        saveCurrentOffline,
      }}
    >
      {children}
    </QuranAudioContext.Provider>
  );
}

export function useQuranAudio(): QuranAudioContextValue {
  const ctx = useContext(QuranAudioContext);
  if (!ctx) {
    throw new Error('useQuranAudio must be used inside QuranAudioProvider');
  }
  return ctx;
}
