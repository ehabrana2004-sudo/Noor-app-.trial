/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin,
  Moon,
  Sun,
  ArrowRight,
  ArrowLeft,
  Compass,
  BookOpen,
  Volume2,
  Bookmark,
  Building2,
  Calendar,
  Heart,
  Scroll,
  Settings,
  Home,
  Search,
  Trash2,
  Play,
  Square,
  Sliders,
  Navigation,
  Sparkles,
  Menu,
  X,
  CheckSquare,
  Target,
  BookMarked,
  Landmark,
  LayoutGrid,
  Bell,
  BellRing,
  CheckCircle2,
  Palette,
  ShieldCheck,
} from 'lucide-react';
import { NAMES_OF_ALLAH } from './data/islamicData';
import { ALL_114_SURAHS } from './data/surahs114';
import { WORLD_CITIES, cityToLocation } from './data/cities';
import {
  computeAccuratePrayerTimes,
  getDeviceTimeZone,
  getHijriFormatted,
  getHijriParts,
  getZoneDateKey,
  matchWorldCityByTimeZone,
  resolveCalcMethodKey,
  resolveCityTimeZone,
  ObligatoryPrayerKey,
} from './utils/prayerEngine';
import {
  detectUserLocation,
  resolveRemoteTimezone,
} from './utils/locationDetect';
import {
  AppNotifPermission,
  getAppNotificationPermission,
  isNativeAndroidOrIOS,
  requestAppNotificationPermission,
  showAppNotification,
  syncNativePrayerNotifications,
} from './utils/notifications';
import {
  Bookmark as BookmarkType,
  CalcMethodKey,
  Language,
  LocationInfo,
  MadhabKey,
  NoorStyleMode,
} from './types';
import QuranHubView from './components/QuranHubView';
import QuranReaderView from './components/QuranReaderView';
import QuranSearchView from './components/QuranSearchView';
import HifzView from './components/HifzView';
import HearQuranView from './components/HearQuranView';
import AthkarView from './components/AthkarView';
import RuqyahDuasView from './components/RuqyahDuasView';
import HadithView from './components/HadithView';
import TasbihView from './components/TasbihView';
import CalendarView from './components/CalendarView';
import RamadanImsakiyahView from './components/RamadanImsakiyahView';
import MosquesView from './components/MosquesView';
import QiblaView from './components/QiblaView';
import KidsLearningView from './components/KidsLearningView';
import KhatmahView from './components/KhatmahView';
import TajweedView from './components/TajweedView';
import WorshipHubView from './components/WorshipHubView';
import SeerahView from './components/SeerahView';
import HajjUmrahView from './components/HajjUmrahView';
import AthanOverlay from './components/AthanOverlay';
import SkySanctuaryHeader from './components/SkySanctuaryHeader';
import DailyTimelineCard from './components/DailyTimelineCard';
import MiniAudioPlayer from './components/MiniAudioPlayer';
import CommandPaletteModal from './components/CommandPaletteModal';
import StyleModeModal from './components/StyleModeModal';
import {
  CornerZakharefSVG,
  GirihLatticePattern,
  IslamicPageFrame,
  MihrabCrownCrest,
  ZakharefDivider,
  toArabicIndic,
} from './components/IslamicOrnament';

const STORAGE_KEYS = {
  setupDone: 'noor_setup_done',
  lang: 'noor_lang',
  location: 'noor_location',
  tasbih: 'noor_tasbih_count',
  bookmarks: 'noor_bookmarks',
  lastSurah: 'noor_last_surah',
  darkMode: 'noor_dark_mode',
  styleMode: 'noor_style_mode',
  selectedAthanId: 'noor_selected_athan_id',
  preAlertEnabled: 'noor_tts_pre_alert',
  athanAutoEnabled: 'noor_athan_auto',
  postCheckinEnabled: 'noor_post_checkin',
};

type TabId =
  | 'home'
  | 'more'
  | 'quran'
  | 'quran-read'
  | 'quran-search'
  | 'quran-hifz'
  | 'hear-quran'
  | 'khatmah'
  | 'tajweed'
  | 'bookmarks'
  | 'worship'
  | 'athkar'
  | 'ruqyah'
  | 'tasbih'
  | 'qibla'
  | 'calendar'
  | 'ramadan'
  | 'mosques'
  | 'hadith'
  | 'names'
  | 'seerah'
  | 'prophets'
  | 'hajj'
  | 'kids-learning'
  | 'settings';

const CALC_METHODS: { key: CalcMethodKey; labelEn: string; labelAr: string }[] = [
  { key: 'UmmAlQura', labelEn: 'Umm al-Qura University, Makkah', labelAr: 'أم القرى — مكة المكرمة' },
  { key: 'Egyptian', labelEn: 'Egyptian General Authority of Survey', labelAr: 'الهيئة المصرية العامة للمساحة' },
  { key: 'MuslimWorldLeague', labelEn: 'Muslim World League', labelAr: 'رابطة العالم الإسلامي' },
  { key: 'NorthAmerica', labelEn: 'ISNA (North America)', labelAr: 'أمريكا الشمالية (ISNA)' },
  { key: 'Karachi', labelEn: 'University of Islamic Sciences, Karachi', labelAr: 'جامعة العلوم الإسلامية — كراتشي' },
  { key: 'Dubai', labelEn: 'Dubai / UAE Authority', labelAr: 'دبي / الإمارات' },
  { key: 'Kuwait', labelEn: 'Kuwait Ministry of Awqaf', labelAr: 'وزارة الأوقاف الكويتية' },
  { key: 'Qatar', labelEn: 'Qatar Calendar House', labelAr: 'قطر' },
  { key: 'Turkey', labelEn: 'Diyanet (Turkey)', labelAr: 'رئاسة الشؤون الدينية (تركيا)' },
  { key: 'Singapore', labelEn: 'MUIS (Singapore & Southeast Asia)', labelAr: 'سنغافورة وجنوب شرق آسيا' },
];

const ATHAN_VOICES = [
  {
    id: 'makkah',
    nameEn: 'Makkah Al-Mukarramah',
    nameAr: 'أذان الحرم المكي',
    url: 'https://www.islamcan.com/audio/adhan/azan1.mp3',
  },
  {
    id: 'madinah',
    nameEn: 'Madinah Al-Munawwarah',
    nameAr: 'أذان المسجد النبوي',
    url: 'https://www.islamcan.com/audio/adhan/azan2.mp3',
  },
  {
    id: 'alafasy',
    nameEn: 'Mishary Rashid Alafasy',
    nameAr: 'أذان الشيخ مشاري العفاسي',
    url: 'https://www.islamcan.com/audio/adhan/azan3.mp3',
  },
  {
    id: 'alaqsa',
    nameEn: 'Al-Aqsa Mosque',
    nameAr: 'أذان المسجد الأقصى',
    url: 'https://www.islamcan.com/audio/adhan/azan6.mp3',
  },
];

const PRE_PRAYER_AUDIO_URLS: Record<ObligatoryPrayerKey, string> = {
  Fajr: '/assets/aistudio/WhatsApp_Audio_2026-12-12_at_7.59.27_AM__1__9d68ed36.mpeg',
  Dhuhr: '/assets/aistudio/WhatsApp_Audio_2026-12-12_at_7.59.27_AM_ce665478.mpeg',
  Asr: '/assets/aistudio/WhatsApp_Audio_2026-12-12_at_7.59.27_AM__3__be0f4048.mpeg',
  Maghrib: '/assets/aistudio/WhatsApp_Audio_2026-12-12_at_7.59.27_AM__2__a728a4e3.mpeg',
  Isha: '/assets/aistudio/WhatsApp_Audio_2026-12-12_at_7.59.27_AM__4__2e2fc9d3.mpeg',
};

const I18N = {
  en: {
    welcomeBadge: 'Bismillah • Noor Companion',
    chooseLangTitle: 'Language & Location',
    chooseLangSub: 'Choose your language and city for exact astronomical prayer times and Qibla.',
    chooseLocTitle: 'Select Your Location',
    useCurrentLoc: 'Detect My GPS Location',
    detectingLoc: 'Detecting location...',
    searchCityPlaceholder: 'Filter or search any city...',
    brandName: 'Noor',
    brandTag: 'Islamic Sanctuary',
    heroTitle: 'Pray .. & Read',
    heroSubtitle: 'Closer to Allah at every moment',
    bismillah: 'Bismillah al-Rahman al-Rahim',
    nextPrayer: 'Next Prayer',
    readQuranCta: 'Continue Reading Quran',
    backHome: 'Back to Home',
    footerNote: 'May your prayers be answered and your heart find peace.',
    footerCopy: 'Noor · Prayer, Quran & Daily Worship',
    navHome: 'Today',
    navQuran: 'Quran',
    navWorship: 'Prayer Streak',
    navMenu: 'Services',
    prayers: {
      Fajr: 'Fajr',
      Sunrise: 'Sunrise',
      Dhuhr: 'Dhuhr',
      Asr: 'Asr',
      Maghrib: 'Maghrib',
      Isha: 'Isha',
    },
  },
  ar: {
    welcomeBadge: 'بسم الله • رفيقك اليومي',
    chooseLangTitle: 'اللغة والموقع الجغرافي',
    chooseLangSub: 'اختر اللغة والمدينة لحساب مواقيت الصلاة والقبلة بدقة فلكية.',
    chooseLocTitle: 'تحديد موقعك',
    useCurrentLoc: 'تحديد موقعي تلقائياً (GPS)',
    detectingLoc: 'جاري تحديد الموقع...',
    searchCityPlaceholder: 'ابحث عن مدينة...',
    brandName: 'نور',
    brandTag: 'الموسوعة الإسلامية الشاملة',
    heroTitle: 'صَلِّ .. وَاقْرَأْ',
    heroSubtitle: 'قرب من الله في كل وقت وحين',
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    nextPrayer: 'الصلاة القادمة',
    readQuranCta: 'متابعة قراءة القرآن الكريم',
    backHome: 'رجوع للرئيسية',
    footerNote: 'تقبل الله صلاتكم وبارك في أوقاتكم.',
    footerCopy: 'نور · الصلاة والقرآن والذكر',
    navHome: 'اليوم',
    navQuran: 'القرآن',
    navWorship: 'سلسلة الصلاة',
    navMenu: 'الأقسام',
    prayers: {
      Fajr: 'الفجر',
      Sunrise: 'الشروق',
      Dhuhr: 'الظهر',
      Asr: 'العصر',
      Maghrib: 'المغرب',
      Isha: 'العشاء',
    },
  },
};

function getInitialFallbackLocation(): LocationInfo {
  const devTz = getDeviceTimeZone();
  const tzPreset = matchWorldCityByTimeZone(devTz);
  return cityToLocation(tzPreset || WORLD_CITIES[0]);
}

function sanitizeStoredLocation(raw: string | null): LocationInfo {
  const defaultLoc = getInitialFallbackLocation();
  if (!raw) return defaultLoc;
  try {
    const parsed = JSON.parse(raw) as Partial<LocationInfo> & { lat?: unknown; lon?: unknown };
    const latNum = typeof parsed.lat === 'number' ? parsed.lat : Number(parsed.lat);
    const lonNum = typeof parsed.lon === 'number' ? parsed.lon : Number(parsed.lon);
    const validCoords =
      Number.isFinite(latNum) &&
      Number.isFinite(lonNum) &&
      latNum >= -90 &&
      latNum <= 90 &&
      lonNum >= -180 &&
      lonNum <= 180;

    const matchedPreset = WORLD_CITIES.find(
      (c) =>
        (parsed.city &&
          (c.city.toLowerCase() === parsed.city.toLowerCase() || c.cityAr === parsed.city)) ||
        (validCoords && Math.abs(c.lat - latNum) < 0.12 && Math.abs(c.lon - lonNum) < 0.12)
    );

    if (validCoords) {
      // Never lock a legacy synthetic Etc/GMT* or bare UTC fallback when real country/coords exist
      const rawTz =
        parsed.timeZone && !parsed.timeZone.startsWith('Etc/') && parsed.timeZone !== 'UTC'
          ? parsed.timeZone
          : undefined;

      const candidate: LocationInfo = {
        type: parsed.type || 'city',
        city: parsed.city || matchedPreset?.city || defaultLoc.city,
        country: parsed.country || matchedPreset?.country,
        countryCode: parsed.countryCode || matchedPreset?.countryCode,
        lat: latNum,
        lon: lonNum,
        timeZone: matchedPreset?.timeZone || rawTz,
        calcMethod: parsed.calcMethod || matchedPreset?.calcMethod,
        madhab: parsed.madhab || 'Shafi',
      };
      candidate.timeZone = resolveCityTimeZone(candidate);
      candidate.calcMethod = resolveCalcMethodKey(candidate);
      return candidate;
    }
    if (matchedPreset) return cityToLocation(matchedPreset);
    return defaultLoc;
  } catch {
    return defaultLoc;
  }
}

interface NavGroup {
  groupEn: string;
  groupAr: string;
  items: { id: TabId; en: string; ar: string; descEn: string; descAr: string; icon: React.ReactNode }[];
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [lang, setLang] = useState<Language>(
    () => (localStorage.getItem(STORAGE_KEYS.lang) as Language) || 'en'
  );
  const [setupDone, setSetupDone] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.setupDone) === 'true'
  );
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [location, setLocation] = useState<LocationInfo>(() =>
    sanitizeStoredLocation(localStorage.getItem(STORAGE_KEYS.location))
  );
  const [darkMode, setDarkMode] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.darkMode) === 'true'
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [now, setNow] = useState<Date>(() => new Date());

  // Location Picker state
  const [cityFilter, setCityFilter] = useState<string>('');
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string>('');
  const [autoDetecting, setAutoDetecting] = useState<boolean>(false);
  const [autoDetectedReady, setAutoDetectedReady] = useState<boolean>(false);
  const [remoteCities, setRemoteCities] = useState<LocationInfo[]>([]);
  const userSelectedLocRef = useRef<boolean>(false);

  // Quran & Bookmarks state
  const [selectedSurah, setSelectedSurah] = useState<number>(
    () => Number(localStorage.getItem(STORAGE_KEYS.lastSurah) || 1)
  );
  const [targetAyah, setTargetAyah] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.bookmarks);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Tasbih state
  const [tasbihCount, setTasbihCount] = useState<number>(
    () => Number(localStorage.getItem(STORAGE_KEYS.tasbih) || 0)
  );

  // 99 Names of Allah search state
  const [namesSearch, setNamesSearch] = useState<string>('');

  // Athan Audio Preview & Live Alert state
  const [playingAthanId, setPlayingAthanId] = useState<string | null>(null);
  const [athanError, setAthanError] = useState<string>('');
  const athanAudioRef = useRef<HTMLAudioElement | null>(null);
  const preAlertAudioRef = useRef<HTMLAudioElement | null>(null);
  const splashRef = useRef<HTMLDivElement | null>(null);

  const [selectedAthanId, setSelectedAthanId] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.selectedAthanId) || 'makkah'
  );
  const [preAlertEnabled, setPreAlertEnabled] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.preAlertEnabled) !== 'false'
  );
  const [athanAutoEnabled, setAthanAutoEnabled] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.athanAutoEnabled) !== 'false'
  );
  const [postCheckinEnabled, setPostCheckinEnabled] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.postCheckinEnabled) !== 'false'
  );
  const [notifPermission, setNotifPermission] = useState<AppNotifPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? (Notification.permission as AppNotifPermission)
      : 'default'
  );
  const [notifFeedback, setNotifFeedback] = useState<string>('');

  const [activeAthanPrompt, setActiveAthanPrompt] = useState<{
    prayerKey: ObligatoryPrayerKey;
    prayerTimeStr: string;
  } | null>(null);
  const [prePrayerBanner, setPrePrayerBanner] = useState<{
    prayerKey: ObligatoryPrayerKey;
    minsLeft: number;
    prayerTimeStr: string;
  } | null>(null);
  const [postCheckinBanner, setPostCheckinBanner] = useState<{
    prayerKey: ObligatoryPrayerKey;
  } | null>(null);
  const [worshipVersion, setWorshipVersion] = useState<number>(0);
  const [quranFocusMode, setQuranFocusMode] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [styleModalOpen, setStyleModalOpen] = useState<boolean>(false);
  const [styleMode, setStyleMode] = useState<NoorStyleMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.styleMode) as NoorStyleMode | null;
    return saved === 'medina' || saved === 'andalusia' || saved === 'makkah' || saved === 'damascus'
      ? saved
      : 'medina';
  });
  const firedEventsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileDrawerOpen) {
          setMobileDrawerOpen(false);
          return;
        }
        if (showLocationModal && setupDone) {
          setShowLocationModal(false);
          return;
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const isEditable = (e.target as HTMLElement | null)?.isContentEditable;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isEditable) return;
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen, showLocationModal, setupDone]);

  useEffect(() => {
    const isNativeCapacitor = Boolean(
      typeof window !== 'undefined' &&
        (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
    );
    if (!isNativeCapacitor && 'serviceWorker' in navigator) {
      let refreshing = false;
      const onControllerChange = () => {
        if (refreshing || sessionStorage.getItem('noor_sw_reloaded')) return;
        refreshing = true;
        sessionStorage.setItem('noor_sw_reloaded', '1');
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
      return () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      };
    }
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('noor_splash_seen') === '1';
      sessionStorage.setItem('noor_splash_seen', '1');
    } catch {}

    const dismiss = () => setShowSplash(false);

    if (prefersReduced) {
      const timer = setTimeout(dismiss, 350);
      return () => clearTimeout(timer);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKey);

    if (typeof window !== 'undefined' && (window as any).gsap) {
      const gsap = (window as any).gsap;
      const tl = gsap.timeline({ onComplete: dismiss });
      if (alreadySeen) {
        tl.fromTo(
          '.splash-element',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, stagger: 0.05, ease: 'power2.out' }
        ).to('.splash-screen-box', {
          opacity: 0,
          duration: 0.28,
          delay: 0.22,
          ease: 'power2.inOut',
        });
      } else {
        tl.fromTo(
          '.splash-element',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out' }
        ).to('.splash-screen-box', {
          opacity: 0,
          duration: 0.4,
          delay: 0.65,
          ease: 'power2.inOut',
        });
      }
      const safety = setTimeout(dismiss, alreadySeen ? 950 : 2100);
      return () => {
        window.removeEventListener('keydown', onKey);
        clearTimeout(safety);
        tl.kill();
      };
    }

    const timer = setTimeout(dismiss, alreadySeen ? 650 : 1500);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.styleMode, styleMode);
    document.documentElement.setAttribute('data-noor-style', styleMode);
  }, [styleMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasbih, String(tasbihCount));
  }, [tasbihCount]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lastSurah, String(selectedSurah));
  }, [selectedSurah]);

  useEffect(() => {
    if (activeTab !== 'settings' && athanAudioRef.current) {
      athanAudioRef.current.pause();
      setPlayingAthanId(null);
    }
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.selectedAthanId, selectedAthanId);
  }, [selectedAthanId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.preAlertEnabled, String(preAlertEnabled));
  }, [preAlertEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.athanAutoEnabled, String(athanAutoEnabled));
  }, [athanAutoEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.postCheckinEnabled, String(postCheckinEnabled));
  }, [postCheckinEnabled]);

  useEffect(() => {
    const onWorshipUpdated = () => setWorshipVersion((v) => v + 1);
    window.addEventListener('noor-worship-updated', onWorshipUpdated);
    return () => window.removeEventListener('noor-worship-updated', onWorshipUpdated);
  }, []);

  // Keep notification permission status synced across native Android & web (including returning from OS Settings)
  useEffect(() => {
    const refreshPerm = () => {
      getAppNotificationPermission().then((perm) => setNotifPermission(perm)).catch(() => {});
    };
    refreshPerm();
    const onVis = () => {
      if (document.visibilityState === 'visible') refreshPerm();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Automatically detect user's real place on first launch (without blocking or leaving default Makkah)
  useEffect(() => {
    if (setupDone) return;
    let cancelled = false;
    setAutoDetecting(true);
    detectUserLocation({ lang, interactive: false })
      .then((res) => {
        if (cancelled || userSelectedLocRef.current || !res) return;
        setLocation((prev) => ({
          ...res.location,
          madhab: prev.madhab || res.location.madhab || 'Shafi',
        }));
        setAutoDetectedReady(true);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setAutoDetecting(false);
      });
    return () => {
      cancelled = true;
    };
  }, [setupDone]);

  // Schedule offline native Android prayer notifications whenever preferences or location change
  useEffect(() => {
    if (!setupDone || notifPermission !== 'granted') return;
    syncNativePrayerNotifications({
      location,
      lang,
      preAlertEnabled,
      athanAutoEnabled,
      postCheckinEnabled,
    }).catch(() => {});
  }, [setupDone, notifPermission, location, lang, preAlertEnabled, athanAutoEnabled, postCheckinEnabled]);

  const prayerState = useMemo(() => computeAccuratePrayerTimes(location, now), [location, now]);
  const hijriDate = useMemo(
    () => getHijriFormatted(now, lang, prayerState.timeZone),
    [now, lang, prayerState.timeZone]
  );
  const hijriParts = useMemo(
    () => getHijriParts(now, lang, prayerState.timeZone),
    [now, lang, prayerState.timeZone]
  );
  const miladiDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        timeZone: prayerState.timeZone,
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [now, lang, prayerState.timeZone]);

  const activeCalcMethod = resolveCalcMethodKey(location);
  const activeMadhab: MadhabKey = location.madhab || 'Shafi';
  const activeAthanVoice =
    ATHAN_VOICES.find((v) => v.id === selectedAthanId) || ATHAN_VOICES[0];

  // Read live summary snapshots for Today dashboard (matches city calendar YYYY-MM-DD key)
  const todayKey = useMemo(
    () => getZoneDateKey(now, prayerState.timeZone),
    [now, prayerState.timeZone]
  );
  const todayPrayersMap = useMemo<Record<ObligatoryPrayerKey, boolean>>(() => {
    void worshipVersion;
    const base: Record<ObligatoryPrayerKey, boolean> = {
      Fajr: false,
      Dhuhr: false,
      Asr: false,
      Maghrib: false,
      Isha: false,
    };
    try {
      const wRaw = localStorage.getItem('noor_worship_log_v1');
      if (wRaw) {
        const wParsed = JSON.parse(wRaw);
        const fard = wParsed.days?.[todayKey]?.fard;
        if (fard) {
          (['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as ObligatoryPrayerKey[]).forEach((k) => {
            base[k] = !!fard[k];
          });
        }
      }
    } catch {}
    return base;
  }, [todayKey, worshipVersion, activeTab]);

  const todayPrayersDone = useMemo(
    () => (['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as ObligatoryPrayerKey[]).filter((k) => todayPrayersMap[k]).length,
    [todayPrayersMap]
  );

  let khatmahPages = 0;
  try {
    const kRaw = localStorage.getItem('noor_khatmah_state');
    if (kRaw) khatmahPages = Number(JSON.parse(kRaw).pagesCompleted || 0);
  } catch {}
  const khatmahPct = Math.min(100, Math.round((khatmahPages / 604) * 100));

  const stopPrePrayerAlertAudio = () => {
    const el = preAlertAudioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  };

  const playPrePrayerAlertAudio = (pKey: ObligatoryPrayerKey) => {
    if (typeof window === 'undefined') return;
    const src = PRE_PRAYER_AUDIO_URLS[pKey];
    if (!src) return;
    try {
      if (!preAlertAudioRef.current) {
        preAlertAudioRef.current = new Audio();
      }
      const el = preAlertAudioRef.current;
      el.pause();
      el.src = src;
      el.currentTime = 0;
      el.play().catch(() => {});
    } catch {}
  };

  const pushNotification = (title: string, body: string, tag?: string) => {
    showAppNotification(title, body, tag).catch(() => {});
  };

  const requestNotificationPermission = async () => {
    setNotifFeedback('');
    const result = await requestAppNotificationPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      await syncNativePrayerNotifications({
        location,
        lang,
        preAlertEnabled,
        athanAutoEnabled,
        postCheckinEnabled,
      });
      await showAppNotification(
        lang === 'ar' ? 'تم تفعيل تنبيهات نور' : 'Noor Notifications Enabled',
        lang === 'ar'
          ? 'ستصلك تنبيهات الصلاة قبل الأذان بـ ١٥ دقيقة وعند دخول الوقت.'
          : 'You will now receive prayer reminders and Athan alerts.',
        'noor-welcome-test'
      );
      setNotifFeedback(
        lang === 'ar'
          ? 'تم تفعيل الإشعارات بنجاح وجدولة تنبيهات الصلاة.'
          : isNativeAndroidOrIOS()
          ? 'Notifications enabled and prayer alerts scheduled natively.'
          : 'Notifications enabled! A confirmation alert was sent.'
      );
    } else if (result === 'denied') {
      setNotifFeedback(
        lang === 'ar'
          ? 'تم رفض الإشعارات. افتح إعدادات الهاتف ← التطبيقات ← نور ← الإشعارات لتفعيلها.'
          : 'Notifications are blocked. Allow them in your browser or phone Settings → Apps → Noor → Notifications.'
      );
    } else if (result === 'unsupported') {
      setNotifFeedback(
        lang === 'ar'
          ? 'هذا المتصفح لا يدعم الإشعارات. ستعمل الإشعارات تلقائياً داخل تطبيق Android APK أو Chrome.'
          : 'Notifications are not supported in this view. They work in the installed Android app or a standard browser tab.'
      );
    }
  };

  const sendTestNotification = async () => {
    const ok = await showAppNotification(
      lang === 'ar' ? 'اختبار إشعار نور' : 'Noor Test Notification',
      lang === 'ar'
        ? `ممتاز! إشعارات الصلاة تعمل بنجاح في ${location.city}.`
        : `Prayer alerts are working properly for ${location.city}.`,
      'noor-test-alert'
    );
    setNotifFeedback(
      ok
        ? lang === 'ar'
          ? 'تم إرسال إشعار تجريبي إلى جهازك.'
          : 'Test notification sent.'
        : lang === 'ar'
        ? 'تعذر إرسال الإشعار. تأكد من السماح بالإشعارات في إعدادات الجهاز.'
        : 'Could not deliver notification. Please verify notification permission in Settings.'
    );
  };

  const updateTodayPrayerStatus = (prayerKey: ObligatoryPrayerKey, value?: boolean) => {
    try {
      const raw = localStorage.getItem('noor_worship_log_v1');
      const parsed = raw
        ? JSON.parse(raw)
        : {
            days: {},
            qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
            ramadanFasts: 0,
            sunnahFasts: 0,
          };
      const prevDay = parsed.days?.[todayKey] || { fard: {}, sunnah: {} };
      const nextVal = value !== undefined ? value : !prevDay.fard?.[prayerKey];
      const updated = {
        ...parsed,
        days: {
          ...(parsed.days || {}),
          [todayKey]: {
            ...prevDay,
            fard: { ...(prevDay.fard || {}), [prayerKey]: nextVal },
          },
        },
      };
      localStorage.setItem('noor_worship_log_v1', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('noor-worship-updated'));
      setWorshipVersion((v) => v + 1);
    } catch {}
  };

  const markPrayerAsPrayed = (prayerKey: ObligatoryPrayerKey) => {
    updateTodayPrayerStatus(prayerKey, true);
    setPostCheckinBanner(null);
  };

  // Real-Time 15-min Pre-Prayer TTS Alert, Live Athan Trigger, and 30-min Post-Athan Prayer Check-in
  useEffect(() => {
    if (!setupDone) return;

    const triggerPre15Alert = (pKey: ObligatoryPrayerKey, minsLeft: number, timeStr: string) => {
      const pNameEn = I18N.en.prayers[pKey];
      const pNameAr = I18N.ar.prayers[pKey];
      const arabicAlert = `متبقي ${minsLeft} دقيقة على أذان ${pNameAr}`;
      const body =
        lang === 'ar'
          ? `${arabicAlert} (${timeStr})`
          : `${arabicAlert} — ${minsLeft}m until ${pNameEn} (${timeStr})`;
      setPrePrayerBanner({ prayerKey: pKey, minsLeft, prayerTimeStr: timeStr });
      if (!isNativeAndroidOrIOS()) {
        pushNotification(arabicAlert, body, `noor-pre15-${todayKey}-${pKey}`);
      }
      playPrePrayerAlertAudio(pKey);
    };

    // 1. 15-Minute Pre-Prayer TTS & Notification Alert
    if (
      preAlertEnabled &&
      prayerState.secondsUntilNextObligatory > 0 &&
      prayerState.secondsUntilNextObligatory <= 900
    ) {
      const eventId = `${todayKey}-${prayerState.nextObligatoryKey}-pre15`;
      if (!firedEventsRef.current.has(eventId)) {
        firedEventsRef.current.add(eventId);
        const minsLeft = Math.max(1, Math.round(prayerState.secondsUntilNextObligatory / 60));
        triggerPre15Alert(
          prayerState.nextObligatoryKey,
          minsLeft,
          prayerState.timings[prayerState.nextObligatoryKey]
        );
      }
    }

    // 2. Exact-Time Live Athan Overlay (within first 2 minutes of prayer arrival)
    if (
      athanAutoEnabled &&
      prayerState.secondsSinceCurrentObligatory >= 0 &&
      prayerState.secondsSinceCurrentObligatory <= 120
    ) {
      const pKey = prayerState.currentObligatoryKey;
      const eventId = `${todayKey}-${pKey}-athan`;
      if (!firedEventsRef.current.has(eventId)) {
        firedEventsRef.current.add(eventId);
        setPrePrayerBanner(null);
        setActiveAthanPrompt({
          prayerKey: pKey,
          prayerTimeStr: prayerState.timings[pKey],
        });
        if (!isNativeAndroidOrIOS()) {
          pushNotification(
            lang === 'ar' ? `حان الآن موعد أذان ${I18N.ar.prayers[pKey]}` : `Time for ${I18N.en.prayers[pKey]} Prayer`,
            `${location.city} · ${prayerState.timings[pKey]}`,
            `noor-athan-${todayKey}-${pKey}`
          );
        }
      }
    }

    // 3. 30-Minute Post-Athan Prayer Check-in (between 30m and 2h after Athan if not yet logged)
    if (
      postCheckinEnabled &&
      prayerState.secondsSinceCurrentObligatory >= 1800 &&
      prayerState.secondsSinceCurrentObligatory <= 7200
    ) {
      const pKey = prayerState.currentObligatoryKey;
      const eventId = `${todayKey}-${pKey}-post30`;
      if (!firedEventsRef.current.has(eventId)) {
        let alreadyPrayed = false;
        try {
          const wRaw = localStorage.getItem('noor_worship_log_v1');
          if (wRaw) {
            const parsed = JSON.parse(wRaw);
            alreadyPrayed = !!parsed.days?.[todayKey]?.fard?.[pKey];
          }
        } catch {}

        if (!alreadyPrayed) {
          firedEventsRef.current.add(eventId);
          setPostCheckinBanner({ prayerKey: pKey });
          const title =
            lang === 'ar'
              ? `هل صليت ${I18N.ar.prayers[pKey]}؟`
              : `Did you pray ${I18N.en.prayers[pKey]}?`;
          const body =
            lang === 'ar'
              ? `مضى ٣٠ دقيقة على أذان ${I18N.ar.prayers[pKey]}. سجل صلاتك في المتابع.`
              : `30 minutes since ${I18N.en.prayers[pKey]} Athan. Tap Prayed in Noor to track it.`;
          if (!isNativeAndroidOrIOS()) {
            pushNotification(title, body, `noor-post30-${todayKey}-${pKey}`);
          }
        }
      }
    }
  }, [
    setupDone,
    prayerState,
    preAlertEnabled,
    athanAutoEnabled,
    postCheckinEnabled,
    todayKey,
    lang,
  ]);

  const handleSaveLocation = (loc: LocationInfo) => {
    userSelectedLocRef.current = true;
    const normalized: LocationInfo = {
      ...loc,
      madhab: loc.madhab || activeMadhab,
      calcMethod: loc.calcMethod || resolveCalcMethodKey(loc),
      timeZone: loc.timeZone || resolveCityTimeZone(loc),
    };
    setLocation(normalized);
    localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(normalized));
    localStorage.setItem(STORAGE_KEYS.setupDone, 'true');
    setSetupDone(true);
    setShowLocationModal(false);
    setGpsError('');
  };

  const handleUpdateMethod = (calcMethod: CalcMethodKey) => {
    handleSaveLocation({ ...location, calcMethod });
  };

  const handleUpdateMadhab = (madhab: MadhabKey) => {
    handleSaveLocation({ ...location, madhab });
  };

  const handleDetectGps = async () => {
    setGpsLoading(true);
    setGpsError('');
    try {
      const res = await detectUserLocation({ lang, interactive: true });
      if (res) {
        handleSaveLocation(res.location);
      } else {
        setGpsError(
          lang === 'ar'
            ? 'تعذر تحديد موقعك تلقائياً. يرجى اختيار مدينتك من القائمة أدناه.'
            : 'Could not detect your location automatically. Please select a city below.'
        );
      }
    } finally {
      setGpsLoading(false);
    }
  };

  useEffect(() => {
    const q = cityFilter.trim();
    if (q.length < 3) {
      setRemoteCities([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&addressdetails=1&q=${encodeURIComponent(q)}`
        );
        if (res.ok) {
          const arr = await res.json();
          const mapped: LocationInfo[] = await Promise.all(
            (arr || []).map(async (item: any) => {
              const lat = Number(item.lat);
              const lon = Number(item.lon);
              const remoteTz = await resolveRemoteTimezone(lat, lon);
              return {
                type: 'city' as const,
                city: item.address?.city || item.address?.town || item.name || q,
                country: item.address?.country || '',
                countryCode: (item.address?.country_code || '').toUpperCase(),
                lat,
                lon,
                timeZone: remoteTz,
              };
            })
          );
          setRemoteCities(mapped);
        }
      } catch {
        setRemoteCities([]);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [cityFilter]);

  const toggleBookmark = (surah: number, ayah: number, text: string) => {
    const exists = bookmarks.some((b) => b.surah === surah && b.ayah === ayah);
    const updated = exists
      ? bookmarks.filter((b) => !(b.surah === surah && b.ayah === ayah))
      : [...bookmarks, { surah, ayah, text }];
    setBookmarks(updated);
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(updated));
  };

  const toggleAthanVoice = (voiceId: string, url: string) => {
    setAthanError('');
    if (!athanAudioRef.current) return;
    if (playingAthanId === voiceId) {
      athanAudioRef.current.pause();
      setPlayingAthanId(null);
      return;
    }
    athanAudioRef.current.src = url;
    athanAudioRef.current
      .play()
      .then(() => setPlayingAthanId(voiceId))
      .catch(() => {
        setPlayingAthanId(null);
        setAthanError(
          lang === 'ar'
            ? 'تعذر تشغيل صوت الأذان. تأكد من الاتصال بالإنترنت.'
            : 'Unable to play Athan preview right now. Please verify your internet connection.'
        );
      });
  };

  const filteredPresetCities = useMemo(() => {
    const q = cityFilter.trim().toLowerCase();
    if (!q) return WORLD_CITIES;
    return WORLD_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.cityAr.includes(cityFilter.trim()) ||
        c.country.toLowerCase().includes(q)
    );
  }, [cityFilter]);

  const filteredNames = useMemo(() => {
    const q = namesSearch.trim().toLowerCase();
    if (!q) return NAMES_OF_ALLAH;
    return NAMES_OF_ALLAH.filter(
      (n) =>
        n.name.includes(namesSearch.trim()) ||
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q)
    );
  }, [namesSearch]);

  const t = I18N[lang];
  const isAr = lang === 'ar';

  const navigateTab = (tab: TabId) => {
    if (tab !== 'quran-read') {
      setQuranFocusMode(false);
      setTargetAyah(null);
    }
    setActiveTab(tab);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSpecificVerse = (surah: number, ayah: number) => {
    setSelectedSurah(surah);
    setTargetAyah(ayah);
    setQuranFocusMode(false);
    setActiveTab('quran-read');
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navGroups: NavGroup[] = [
    {
      groupEn: 'Daily Sanctuary',
      groupAr: 'الواجهة اليومية',
      items: [
        {
          id: 'home',
          en: 'Today Dashboard',
          ar: 'الرئيسية اليومية',
          descEn: 'Live prayer countdown, daily progress arc & quick launch',
          descAr: 'مواقيت الصلاة الحية، عداد المتبقي للصلوات وبوابة الوصول السريع',
          icon: <Home className="w-4 h-4" />,
        },
        {
          id: 'more',
          en: 'All Islamic Services',
          ar: 'جميع الخدمات الإسلامية',
          descEn: 'Complete directory of every tool, library & tracker',
          descAr: 'دليل منظم لجميع أقسام وأدوات تطبيق نور',
          icon: <LayoutGrid className="w-4 h-4" />,
        },
        {
          id: 'settings',
          en: 'Prayer & Athan Settings',
          ar: 'إعدادات الصلاة والأذان',
          descEn: 'Calculation method, Hanafi/Shafi Asr, voice alerts & theme',
          descAr: 'طريقة الحساب والمذهب، تنبيهات قبل الأذان والمظهر البصري',
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
    {
      groupEn: 'Holy Quran Suite',
      groupAr: 'القرآن الكريم',
      items: [
        {
          id: 'quran',
          en: 'Quran Hub (Hifz · Read · Listen)',
          ar: 'بوابة القرآن (حفظ · قراءة · استماع)',
          descEn: 'Choose dedicated Hifz studio, Mushaf & Tafsir, or Reciter audio',
          descAr: 'اختر بين استوديو الحفظ، أو المصحف والتفسير، أو الاستماع للتلاوة',
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          id: 'quran-read',
          en: 'Quran & Tafsir',
          ar: 'المصحف والتفسير الميسر',
          descEn: 'Pure distraction-free reading with Paper Mushaf & Al-Muyassar',
          descAr: 'قراءة صافية للمصحف بنمط الورق المذهب والتفسير الميسر والترجمة',
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          id: 'quran-hifz',
          en: 'Hifz Memorization Studio',
          ar: 'استوديو الحفظ والمراجعة',
          descEn: 'Mask verses to test recall and loop individual Ayahs up to 10×',
          descAr: 'أخفِ الآيات لاختبار الحفظ مع تكرار الاستماع لكل آية حتى ١٠ مرات',
          icon: <Target className="w-4 h-4" />,
        },
        {
          id: 'hear-quran',
          en: 'Hear Quran (17 Reciters)',
          ar: 'استماع القرآن (١٧ قارئاً)',
          descEn: 'Searchable reciter & Surah dropdowns plus offline download',
          descAr: 'قوائم بحث منسدلة للقراء والسور مع حفظ السور بدون إنترنت',
          icon: <Volume2 className="w-4 h-4" />,
        },
        {
          id: 'quran-search',
          en: 'Quran Verse & Topic Search',
          ar: 'البحث في آيات القرآن والموضوعات',
          descEn: 'Search 6,236 Ayahs without diacritics or explore curated Quranic themes',
          descAr: 'ابحث في ٦٢٣٦ آية بدون تشكيل أو تصفح الآيات حسب الموضوع وتفسيرها',
          icon: <Search className="w-4 h-4" />,
        },
        {
          id: 'khatmah',
          en: 'Khatmah Planner',
          ar: 'خطة ختم القرآن',
          descEn: 'Plan 30, 60 or 90-day Quran completions with Juz milestones',
          descAr: 'جدولة ختم القرآن خلال ٣٠ أو ٦٠ يوماً مع تتبع الصفحات والأجزاء',
          icon: <Target className="w-4 h-4" />,
        },
        {
          id: 'tajweed',
          en: 'Tajweed Guide',
          ar: 'أحكام التجويد الميسرة',
          descEn: 'Clear pronunciation rules with exact matching Quranic audio',
          descAr: 'شرح مبسط لأحكام التجويد مع أمثلة قرآنية مطابقة بصوت الحصري',
          icon: <BookMarked className="w-4 h-4" />,
        },
        {
          id: 'bookmarks',
          en: 'Saved Bookmarks',
          ar: 'الآيات المحفوظة',
          descEn: 'Revisit favorite verses and jump straight back into your Surah',
          descAr: 'استرجع آياتك المفضلة وانتقل مباشرة إلى موقعها في المصحف',
          icon: <Bookmark className="w-4 h-4" />,
        },
      ],
    },
    {
      groupEn: 'Prayer Streak & Daily Worship',
      groupAr: 'سلسلة الصلاة والعبادات',
      items: [
        {
          id: 'worship',
          en: 'Prayer Streak & Qada Tracker',
          ar: 'سلسلة الصلاة والقضاء والصيام',
          descEn: 'Build unbroken 5/5 prayer streaks, log Qada, Fasting & Travel Qasr',
          descAr: 'ابنِ سلسلة يومية متصلة للصلوات الخمس وسجل القضاء والصيام والسفر',
          icon: <CheckSquare className="w-4 h-4" />,
        },
        {
          id: 'athkar',
          en: 'Athkar & Duas (267+)',
          ar: 'حصن المسلم والأذكار',
          descEn: 'Morning, evening & daily supplications with interactive tally',
          descAr: 'أذكار الصباح والمساء والنوم والدعاء بالعداد التفاعلي',
          icon: <Sparkles className="w-4 h-4" />,
        },
        {
          id: 'ruqyah',
          en: 'Ruqyah & Situational Duas',
          ar: 'الرقية الشرعية وأدعية الحالات',
          descEn: 'Complete Quran & Sunnah Ruqyah plus Duas for anxiety, Istikhara, healing & travel',
          descAr: 'الرقية الشرعية الكاملة وأدعية الكرب والاستخارة والرزق والشفاء والسفر والامتحان',
          icon: <ShieldCheck className="w-4 h-4" />,
        },
        {
          id: 'tasbih',
          en: 'Digital Tasbih (Sibha)',
          ar: 'السبحة الإلكترونية',
          descEn: 'Tactile curved prayer beads with custom dhikr & haptic count',
          descAr: 'سبحة رقمية متحركة مع أهداف ٣٣ و٩٩ ومسبحة حرة',
          icon: <Sliders className="w-4 h-4" />,
        },
        {
          id: 'qibla',
          en: 'Precision Qibla Compass',
          ar: 'اتجاه القبلة الدقيق',
          descEn: 'Great-circle Kaaba bearing with declination & GPS lock',
          descAr: 'اتجاه الكعبة بدقة فلكية مع تصحيح الانحراف المغناطيسي وGPS',
          icon: <Compass className="w-4 h-4" />,
        },
        {
          id: 'mosques',
          en: 'Nearby Mosques (< 5 km)',
          ar: 'المساجد القريبة (< ٥ كم)',
          descEn: 'Radar & walking distance to surrounding masjids around you',
          descAr: 'رادار للمساجد القريبة مع الاتجاه الدقيق ومسافة المشي',
          icon: <Building2 className="w-4 h-4" />,
        },
        {
          id: 'calendar',
          en: 'Hijri & Miladi Calendar',
          ar: 'التقويم الهجري والميلادي',
          descEn: 'Authentic Islamic lunar month names synced with Gregorian dates',
          descAr: 'تقويم أم القرى بالأسماء الهجرية الصحيحة والمناسبات الإسلامية',
          icon: <Calendar className="w-4 h-4" />,
        },
        {
          id: 'ramadan',
          en: 'Ramadan 2027 Imsakiyah',
          ar: 'إمساكية رمضان ٢٠٢٧',
          descEn: 'Full 30-day Ramadan 1448 AH Imsak, Fajr, Iftar & prayer times for your city',
          descAr: 'جدول مواعيد الإمساك والفجر والإفطار والصلوات الخمس لرمضان ٢٠٢٧ حسب مدينتك',
          icon: <Moon className="w-4 h-4" />,
        },
      ],
    },
    {
      groupEn: 'Knowledge & Heritage',
      groupAr: 'العلم والسيرة والمناسك',
      items: [
        {
          id: 'prophets',
          en: 'Stories of the Prophets',
          ar: 'قصص الأنبياء الكاملة',
          descEn: '25 complete prophetic biographies with Quranic verses & lessons',
          descAr: 'سير الأنبياء الـ ٢٥ كاملة وموثقة بالآيات والعبر التربوية',
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          id: 'seerah',
          en: 'Seerah of Prophet ﷺ',
          ar: 'السيرة النبوية ﷺ',
          descEn: 'Chronological Makkan & Madinan chapters of the Prophet ﷺ',
          descAr: 'محطات السيرة النبوية العطرة من البعثة إلى حجة الوداع',
          icon: <Landmark className="w-4 h-4" />,
        },
        {
          id: 'hadith',
          en: 'Hadith Encyclopedia',
          ar: 'موسوعة الأحاديث (٦٣٢)',
          descEn: 'Searchable authentic narrations with grades & commentary',
          descAr: 'موسوعة أحاديث صحيحة مصنفة مع البحث السريع والتخريج',
          icon: <Scroll className="w-4 h-4" />,
        },
        {
          id: 'names',
          en: '99 Names of Allah',
          ar: 'أسماء الله الحسنى (٩٩)',
          descEn: 'Contemplative meanings & searchable reflection cards',
          descAr: 'تأمل معاني أسماء الله الحسنى مع إمكانية البحث الفوري',
          icon: <Sparkles className="w-4 h-4" />,
        },
        {
          id: 'hajj',
          en: 'Hajj & Umrah Manasik',
          ar: 'دليل الحج والعمرة',
          descEn: 'Step-by-step rituals, live Tawaf/Sa’i counter & authentic Duas',
          descAr: 'شرح مناسك الحج والعمرة مع عداد أشواط الطواف والسعي والأدعية',
          icon: <Compass className="w-4 h-4" />,
        },
      ],
    },
    {
      groupEn: 'Kids & Family',
      groupAr: 'الطفل والأسرة',
      items: [
        {
          id: 'kids-learning',
          en: 'Kids Wudu, Salah & Quiz',
          ar: 'ركن الأطفال والأسرة',
          descEn: 'Illustrated Wudu & Salah guide plus fun interactive quizzes',
          descAr: 'تعليم الوضوء والصلاة للأطفال بأسلوب شيق ومسابقات تفاعلية',
          icon: <Heart className="w-4 h-4" />,
        },
      ],
    },
  ];

  const modalOpen = !setupDone || showLocationModal;
  const lastSurahMeta = ALL_114_SURAHS.find((s) => s.number === selectedSurah) || ALL_114_SURAHS[0];

  const renderSidebarNav = () => (
    <div className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.groupEn} className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[var(--noor-gold)]">
            {isAr ? group.groupAr : group.groupEn}
          </div>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 text-start transition-colors active:scale-[0.985] ${
                    isActive
                      ? 'btn-noor-primary font-bold shadow-sm'
                      : 'text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)]'
                  }`}
                >
                  <span className={`shrink-0 ${isActive ? '' : 'text-[var(--noor-gold)]'}`}>
                    {item.icon}
                  </span>
                  <span className="truncate">{isAr ? item.ar : item.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[var(--noor-canvas)] text-[var(--noor-text)] noor-grain selection:bg-amber-300 selection:text-emerald-950">
      {/* Context-Aware Smart Launch Splash Screen */}
      {showSplash && (() => {
        const hour = now.getHours();
        const smartGreeting = isAr
          ? hour < 12
            ? 'السلام عليكم · صباح الخير والبركة'
            : hour < 17
            ? 'السلام عليكم · طاب نهاركم بذكر الله'
            : 'السلام عليكم · مساء السكينة والخشوع'
          : hour < 12
          ? 'Assalamu Alaikum · Blessed Morning'
          : hour < 17
          ? 'Assalamu Alaikum · Peaceful Afternoon'
          : 'Assalamu Alaikum · Serene Evening';

        const splashVerses = [
          { ar: '﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾', en: '“Verily, in the remembrance of Allah do hearts find rest.” (13:28)' },
          { ar: '﴿ فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ﴾', en: '“For indeed, with hardship comes ease.” (94:5)' },
          { ar: '﴿ وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ﴾', en: '“And He is with you wherever you are.” (57:4)' },
          { ar: '﴿ رَبِّ زِدْنِي عِلْمًا ﴾', en: '“My Lord, increase me in knowledge.” (20:114)' },
        ];
        const verseOfDay = splashVerses[now.getDate() % splashVerses.length];
        const nextPrayerName = t.prayers[prayerState.nextObligatoryKey];
        const nextPrayerTime = prayerState.timings[prayerState.nextObligatoryKey];

        return (
          <div
            ref={splashRef}
            onClick={() => setShowSplash(false)}
            role="dialog"
            aria-label={isAr ? 'شاشة الترحيب الذكية' : 'Smart Launch Screen'}
            className="splash-screen-box fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#04140d] text-white cursor-pointer select-none"
          >
            <img
              src="/assets/aistudio/hero-mosque_b2626689.jpg"
              alt="Noor Mosque Sanctuary"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#041a11]/90 via-[#052317]/80 to-[#03120b]" />
            <div className="pointer-events-none absolute inset-4 rounded-[28px] border border-amber-300/35" aria-hidden="true" />
            <CornerZakharefSVG position="tl" className="absolute top-4 left-4 w-12 h-12 text-amber-300/80" />
            <CornerZakharefSVG position="tr" className="absolute top-4 right-4 w-12 h-12 text-amber-300/80" />
            <CornerZakharefSVG position="bl" className="absolute bottom-4 left-4 w-12 h-12 text-amber-300/80" />
            <CornerZakharefSVG position="br" className="absolute bottom-4 right-4 w-12 h-12 text-amber-300/80" />

            <div
              className="relative z-10 text-center space-y-5 p-6 sm:p-8 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="splash-element relative w-24 h-24 mx-auto rounded-3xl overflow-hidden border-2 border-amber-300/85 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
                <img
                  src="/icons/icon-512.png"
                  alt="Noor Mosque App Icon"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5">
                <p className="splash-element text-xs font-semibold text-amber-200/90 tracking-wide">
                  {smartGreeting}
                </p>
                <h1 className="splash-element text-3xl sm:text-4xl font-extrabold font-serif text-amber-100 tracking-wide">
                  نور · {t.brandName}
                </h1>
                <p className="splash-element text-xs text-emerald-100/80">
                  {hijriDate} · {location.city}
                </p>
              </div>

              {setupDone && (
                <div className="splash-element mx-auto max-w-xs rounded-2xl bg-black/30 border border-amber-300/35 backdrop-blur-md px-4 py-3 space-y-1">
                  <div className="text-[11px] text-amber-200/85 font-semibold">
                    {isAr ? `الصلاة القادمة: ${nextPrayerName}` : `Next Prayer: ${nextPrayerName}`}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm font-bold tabular-nums text-white">
                    <span>{nextPrayerTime}</span>
                    <span aria-hidden="true" className="text-amber-300/60">·</span>
                    <span className="text-amber-200">
                      {isAr ? `المتبقي ${prayerState.countdownStr}` : `in ${prayerState.countdownStr}`}
                    </span>
                  </div>
                </div>
              )}

              <p className="splash-element text-xs sm:text-sm font-serif text-emerald-50/90 leading-relaxed max-w-sm mx-auto">
                {isAr ? verseOfDay.ar : verseOfDay.en}
              </p>

              <div className="splash-element pt-1 flex flex-col items-center gap-3">
                <div className="w-36 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 origin-left animate-pulse" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowSplash(false)}
                  className="text-xs font-semibold text-amber-200/85 hover:text-amber-100 underline underline-offset-4 px-3 py-1.5 transition-colors"
                >
                  {isAr ? 'دخول مباشر' : 'Enter now'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Onboarding & Location Selector Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-label={t.chooseLocTitle}
          onClick={() => {
            if (setupDone) setShowLocationModal(false);
          }}
        >
          <div
            className="noor-zakharef-frame noor-scroll-contain relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[28px] p-6 md:p-8 shadow-2xl text-[var(--noor-text)] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <CornerZakharefSVG position="tl" className="absolute top-[6px] left-[6px] w-9 h-9 text-[var(--noor-gold)] opacity-80" />
            <CornerZakharefSVG position="tr" className="absolute top-[6px] right-[6px] w-9 h-9 text-[var(--noor-gold)] opacity-80" />

            <div className="relative z-10 text-center space-y-2">
              <MihrabCrownCrest className="text-[var(--noor-gold)] -mt-1" />
              <div className="text-xs font-semibold text-[var(--noor-gold)]">{t.welcomeBadge}</div>
              <h2 className="font-editorial text-2xl md:text-3xl font-bold">{t.chooseLangTitle}</h2>
              <p className="text-sm text-[var(--noor-text-muted)]">{t.chooseLangSub}</p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[52px] p-4 rounded-2xl border-2 transition-all text-left active:scale-[0.985] ${
                  lang === 'en'
                    ? 'border-[var(--noor-gold)] bg-[var(--noor-surface-muted)] shadow-sm'
                    : 'border-[var(--noor-hairline-strong)] bg-[var(--noor-surface)] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="font-bold text-base">English</div>
                <div className="text-xs text-[var(--noor-text-muted)]">Left-to-Right</div>
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`min-h-[52px] p-4 rounded-2xl border-2 transition-all text-right active:scale-[0.985] ${
                  lang === 'ar'
                    ? 'border-[var(--noor-gold)] bg-[var(--noor-surface-muted)] shadow-sm'
                    : 'border-[var(--noor-hairline-strong)] bg-[var(--noor-surface)] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="font-bold text-base font-serif">العربية</div>
                <div className="text-xs text-[var(--noor-text-muted)]">واجهة عربية</div>
              </button>
            </div>

            <ZakharefDivider />

            <div className="relative z-10 space-y-3">
              <h3 className="font-editorial font-bold text-lg text-center">{t.chooseLocTitle}</h3>

              {!setupDone && (
                <div className="p-3.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[var(--noor-gold)]">
                      {autoDetecting
                        ? isAr
                          ? 'جاري التعرف على مدينتك تلقائياً...'
                          : 'Detecting your city automatically...'
                        : autoDetectedReady
                        ? isAr
                          ? 'تم تحديد موقعك تلقائياً'
                          : 'Detected automatically'
                        : isAr
                        ? 'الموقع الافتراضي'
                        : 'Selected city'}
                    </div>
                    <div className="text-sm font-bold text-[var(--noor-text)] truncate">
                      {location.city}
                      {location.country ? ` · ${location.country}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveLocation(location)}
                    disabled={autoDetecting}
                    className="btn-noor-primary min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold shrink-0 disabled:opacity-60"
                  >
                    {isAr ? `متابعة (${location.city})` : `Confirm ${location.city}`}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleDetectGps}
                disabled={gpsLoading}
                className="btn-noor-primary btn-noor-shimmer w-full min-h-[48px] py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Navigation className="w-4 h-4 text-amber-300" />
                <span>{gpsLoading ? t.detectingLoc : t.useCurrentLoc}</span>
              </button>

              {gpsError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 text-center">
                  {gpsError}
                </div>
              )}

              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[var(--noor-text-muted)] pointer-events-none" />
                <input
                  type="search"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  placeholder={t.searchCityPlaceholder}
                  className="noor-input w-full ps-10 pe-4 py-2.5 rounded-xl text-sm placeholder-[var(--noor-text-muted)]"
                />
              </div>

              <div className="noor-scroll-contain grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pe-1">
                {filteredPresetCities.map((c) => {
                  const isCurrent = location.city === c.city || location.city === c.cityAr;
                  return (
                    <button
                      key={`${c.city}-${c.countryCode}`}
                      type="button"
                      onClick={() => handleSaveLocation(cityToLocation(c))}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold text-start transition-colors active:scale-[0.98] ${
                        isCurrent
                          ? 'btn-noor-primary font-bold'
                          : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)] text-[var(--noor-text)] hover:border-[var(--noor-gold)]'
                      }`}
                    >
                      <div className="truncate">{isAr ? c.cityAr : c.city}</div>
                      <div className="text-[11px] opacity-75 truncate">{c.country}</div>
                    </button>
                  );
                })}
                {remoteCities.map((rc, idx) => (
                  <button
                    key={`rc-${idx}`}
                    type="button"
                    onClick={() => handleSaveLocation(rc)}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-[var(--noor-gold)] bg-[var(--noor-surface-muted)] text-[var(--noor-text)] text-xs font-semibold text-start active:scale-[0.98]"
                  >
                    <div className="truncate">{rc.city}</div>
                    <div className="text-[11px] opacity-75 truncate">{rc.country}</div>
                  </button>
                ))}
              </div>

              {setupDone && (
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="btn-noor-secondary w-full min-h-[44px] py-2.5 px-4 rounded-xl text-sm font-semibold"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Categorized Command Drawer (Desktop & Mobile Quick Launch) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'قائمة خدمات نور' : 'Noor Services Drawer'}
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="animate-drawer-in noor-scroll-contain relative z-10 w-80 max-w-[86vw] h-full bg-[var(--noor-surface)] border-e-2 border-[var(--noor-gold-border)] p-4 overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--noor-gold-border)]/45">
              <div>
                <div className="font-serif text-xl font-bold text-[var(--noor-accent)]">
                  نور · {t.brandName}
                </div>
                <div className="text-[11px] text-[var(--noor-text-muted)]">{t.brandTag}</div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="btn-noor-secondary min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Appearance, Night & Language Strip for Mobile */}
            <div className="sm:hidden grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/45">
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setStyleModalOpen(true);
                }}
                className="min-h-[42px] px-2 rounded-xl text-[11px] font-bold text-[var(--noor-text)] hover:bg-[var(--noor-surface)] flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <Palette className="w-3.5 h-3.5 text-[var(--noor-gold)]" />
                <span>{isAr ? 'المظهر' : 'Style'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="min-h-[42px] px-2 rounded-xl text-[11px] font-bold text-[var(--noor-text)] hover:bg-[var(--noor-surface)] flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                {darkMode ? (
                  <Sun className="w-3.5 h-3.5 text-[var(--noor-gold)]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[var(--noor-gold)]" />
                )}
                <span>{darkMode ? (isAr ? 'نهاري' : 'Light') : isAr ? 'ليلي' : 'Night'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="min-h-[42px] px-2 rounded-xl text-[11px] font-bold text-[var(--noor-text)] hover:bg-[var(--noor-surface)] flex items-center justify-center active:scale-95 transition-all"
              >
                {lang === 'en' ? 'العربية' : 'English'}
              </button>
            </div>

            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-10">
        {/* Refined 3-Zone Architectural Top Bar with Burnished Gold Filigree Edge */}
        {!(activeTab === 'quran-read' && quranFocusMode) && (
          <header className="sticky top-0 z-30 noor-glass border-b-2 border-[var(--noor-gold-border)]">
            <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
              {/* Zone 1: Single-line Brand Wordmark (+ Spacious Drawer Trigger) */}
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="min-h-[40px] min-w-[40px] rounded-xl text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] flex items-center justify-center transition-colors shrink-0 active:scale-95"
                  aria-label="Open all services drawer"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTab('home')}
                  className="font-editorial text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[var(--noor-accent)] whitespace-nowrap shrink-0 flex items-center gap-2"
                >
                  <img
                    src="/icons/icon-192.png"
                    alt=""
                    aria-hidden="true"
                    className="w-7 h-7 rounded-lg object-cover border border-[var(--noor-gold-border)] shrink-0 shadow-sm"
                  />
                  <span className="sm:hidden">{t.brandName}</span>
                  <span className="hidden sm:inline">نور · {t.brandName}</span>
                </button>
              </div>

              {/* Zone 2: 4 Clean Single-Line Typographic Nav Links */}
              <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium">
                {[
                  { id: 'home' as TabId, label: t.navHome },
                  { id: 'quran' as TabId, label: t.navQuran },
                  { id: 'worship' as TabId, label: t.navWorship },
                  { id: 'more' as TabId, label: isAr ? 'الخدمات' : 'Directory' },
                ].map((nav) => {
                  const isActive =
                    activeTab === nav.id ||
                    (nav.id === 'quran' &&
                      (activeTab === 'quran-read' || activeTab === 'quran-hifz' || activeTab === 'hear-quran'));
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => navigateTab(nav.id)}
                      className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'text-[var(--noor-accent)] font-semibold'
                          : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
                      }`}
                    >
                      {nav.label}
                      {isActive && (
                        <span className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-[var(--noor-gold)]" />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: Roomy Mobile Actions + Desktop Utility Strip */}
              <div className="flex items-center gap-2 shrink-0 min-w-0">
                <button
                  type="button"
                  onClick={() => setCommandOpen(true)}
                  className="sm:hidden min-h-[40px] min-w-[40px] rounded-xl border border-[var(--noor-gold-border)] bg-[var(--noor-surface)] text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] flex items-center justify-center transition-colors active:scale-95"
                  aria-label={isAr ? 'بحث سريع' : 'Quick Search'}
                >
                  <Search className="w-4 h-4" />
                </button>

                <div className="hidden sm:flex items-center rounded-xl border border-[var(--noor-gold-border)] bg-[var(--noor-surface)] divide-x rtl:divide-x-reverse divide-[color:var(--noor-gold-border)]/45 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    className="min-h-[36px] min-w-[36px] md:px-2.5 text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] flex items-center justify-center gap-1.5 transition-colors"
                    aria-label={isAr ? 'بحث سريع' : 'Quick Search'}
                    title={isAr ? 'بحث سريع (/)' : 'Quick Search (/)'}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span className="hidden md:inline font-mono text-[10px] opacity-60">/</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStyleModalOpen(true)}
                    className="min-h-[36px] min-w-[36px] text-[var(--noor-gold)] hover:bg-[var(--noor-surface-muted)] flex items-center justify-center transition-colors"
                    aria-label={isAr ? 'مظهر التطبيق' : 'Visual Style'}
                    title={isAr ? 'مظهر التطبيق والألوان' : 'Sanctuary Style & Palette'}
                  >
                    <Palette className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    className="min-h-[36px] min-w-[36px] text-[var(--noor-gold)] hover:bg-[var(--noor-surface-muted)] flex items-center justify-center transition-colors"
                    aria-label="Toggle Theme"
                  >
                    {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                    className="min-h-[36px] px-2.5 text-xs font-semibold text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] whitespace-nowrap transition-colors"
                  >
                    {lang === 'en' ? 'ع' : 'EN'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowLocationModal(true)}
                  className="btn-noor-primary btn-noor-shimmer btn-noor-arch min-h-[40px] sm:min-h-[36px] px-3 sm:px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate max-w-[88px] sm:max-w-[110px]">{location.city}</span>
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Main Workspace Container */}
        <main className="max-w-6xl w-full mx-auto px-3 py-4 sm:p-4 md:p-6 space-y-5 sm:space-y-6 flex-1">
          {/* 15-Minute Pre-Prayer Voice Alert Banner */}
          {prePrayerBanner && (
            <div className="p-4 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold)] text-[var(--noor-text)] flex flex-wrap items-center justify-between gap-3 shadow-md animate-fadeIn">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] text-[var(--noor-gold)] flex items-center justify-center shrink-0">
                  <BellRing className="w-4 h-4" />
                </span>
                <div>
                  <div dir="rtl" className="font-bold text-sm text-[var(--noor-text)]">
                    {`متبقي ${prePrayerBanner.minsLeft} دقيقة على أذان ${I18N.ar.prayers[prePrayerBanner.prayerKey]}`}
                  </div>
                  <div className="text-xs text-[var(--noor-text-muted)] tabular-nums">
                    {prePrayerBanner.prayerTimeStr} · {location.city}
                    {!isAr &&
                      ` · ${prePrayerBanner.minsLeft}m remaining until ${I18N.en.prayers[prePrayerBanner.prayerKey]}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playPrePrayerAlertAudio(prePrayerBanner.prayerKey)}
                  className="btn-noor-primary min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تشغيل التنبيه' : 'Play Alert'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopPrePrayerAlertAudio();
                    setPrePrayerBanner(null);
                  }}
                  className="btn-noor-secondary min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold"
                >
                  {isAr ? 'حسناً' : 'Dismiss'}
                </button>
              </div>
            </div>
          )}

          {/* 30-Minute Post-Athan Prayer Check-in Banner */}
          {postCheckinBanner && (
            <div className="p-4 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold)] text-[var(--noor-text)] flex flex-wrap items-center justify-between gap-4 shadow-lg animate-fadeIn">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[var(--noor-accent)] text-[var(--noor-accent-contrast)] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-base">
                    {isAr
                      ? `هل صليت ${t.prayers[postCheckinBanner.prayerKey]}؟`
                      : `Did you pray ${t.prayers[postCheckinBanner.prayerKey]}?`}
                  </div>
                  <div className="text-xs text-[var(--noor-text-muted)]">
                    {isAr
                      ? 'اضغط «صليتُ» لتسجيل الصلاة مباشرة في متابع الصلوات اليومي.'
                      : 'Tap Prayed to check this prayer off in your Worship Prayer Tracker.'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => markPrayerAsPrayed(postCheckinBanner.prayerKey)}
                  className="btn-noor-primary btn-noor-shimmer min-h-[42px] px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isAr ? 'نعم، صليتُ' : 'Prayed'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPostCheckinBanner(null)}
                  className="btn-noor-secondary min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  {isAr ? 'لاحقاً' : 'Later'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'home' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Idea 1: Dynamic Sky-Time Sanctuary Header + Orbital Sun/Moon Prayer Arc */}
              <SkySanctuaryHeader
                lang={lang}
                nextPrayerKey={prayerState.nextPrayerKey}
                countdownStr={prayerState.countdownStr}
                timings={prayerState.timings}
                secondsUntilNext={prayerState.secondsUntilNextObligatory}
                secondsSinceCurrent={prayerState.secondsSinceCurrentObligatory}
                hijriDate={hijriDate}
                hijriDayNum={hijriParts.dayNum}
                miladiDate={miladiDate}
                city={location.city}
                methodLabel={
                  CALC_METHODS.find((m) => m.key === activeCalcMethod)?.[
                    isAr ? 'labelAr' : 'labelEn'
                  ] || ''
                }
                madhab={activeMadhab}
                lastSurahLabel={isAr ? lastSurahMeta.name : lastSurahMeta.englishName}
                onOpenQuran={() => navigateTab('quran-read')}
                onOpenSettings={() => navigateTab('settings')}
                onOpenLocation={() => setShowLocationModal(true)}
                prayerNames={t.prayers}
                styleMode={styleMode}
              />

              {/* Idea 4: Interactive Daily Spiritual Timeline (1-Tap Prayers + Khatmah Ring + Context Dhikr) */}
              <DailyTimelineCard
                lang={lang}
                todayPrayers={todayPrayersMap}
                onTogglePrayer={(pKey) => updateTodayPrayerStatus(pKey)}
                nextPrayerKey={prayerState.nextPrayerKey}
                khatmahPages={khatmahPages}
                khatmahPct={khatmahPct}
                onOpenKhatmah={() => navigateTab('khatmah')}
                onOpenAthkar={() => navigateTab('athkar')}
                prayerNames={t.prayers}
              />

              {/* Curatorial 2x2 Architectural Gallery Grid (Calmer Hierarchy Below Hero) */}
              <section className="noor-surface relative rounded-[24px] overflow-hidden border-[var(--noor-gold-border)]/75">
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2">
                  {[
                    {
                      index: '01',
                      id: 'quran' as TabId,
                      titleEn: 'Holy Quran Suite',
                      titleAr: 'القرآن الكريم',
                      subEn: '3 dedicated sanctuaries: Hifz Studio, Pure Reading & Tafsir, or Listen to 17 Reciters',
                      subAr: 'ثلاثة مسارات متخصصة: استوديو الحفظ، والمصحف والتفسير الميسر، والاستماع للتلاوة',
                      icon: <BookOpen className="w-4 h-4" />,
                    },
                    {
                      index: '02',
                      id: 'prophets' as TabId,
                      titleEn: 'Chronicles of the Prophets',
                      titleAr: 'قصص الأنبياء الكاملة',
                      subEn: 'Read all 25 prophetic biographies documented with Quranic verses & reflections',
                      subAr: 'سير الأنبياء الـ ٢٥ كاملة وموثقة بالآيات القرآنية والعبر الإيمانية',
                      icon: <Landmark className="w-4 h-4" />,
                    },
                    {
                      index: '03',
                      id: 'athkar' as TabId,
                      titleEn: 'Athkar & Daily Fortress',
                      titleAr: 'الأذكار وحصن المسلم',
                      subEn: '267+ morning, evening, prayer & travel supplications with live tally counter',
                      subAr: 'أكثر من ٢٦٧ ذكراً ودعاءً مأثوراً مع عداد تفاعلي ومصادر التوثيق',
                      icon: <Sparkles className="w-4 h-4" />,
                    },
                    {
                      index: '04',
                      id: 'worship' as TabId,
                      titleEn: 'Prayer Streak',
                      titleAr: 'سلسلة الصلاة والمواظبة',
                      subEn: `Today: ${todayPrayersDone}/5 prayed · Build daily streaks, track Qada, Fasting & Travel Qasr`,
                      subAr: `اليوم: ${todayPrayersDone}/٥ · ابنِ سلسلة يومية متصلة وسجل القضاء والصيام وأحكام السفر`,
                      icon: <CheckSquare className="w-4 h-4" />,
                    },
                  ].map((card, i) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigateTab(card.id)}
                      className={`group relative p-5 sm:p-6 md:p-7 text-start flex flex-col justify-between gap-4 sm:gap-5 hover:bg-[var(--noor-surface-muted)]/75 transition-all active:scale-[0.99] border-[color:var(--noor-gold-border)]/35 ${
                        i < 3 ? 'border-b' : ''
                      } ${i < 2 ? 'sm:border-b' : 'sm:border-b-0'} ${
                        i % 2 === 0 ? 'sm:border-e' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 w-full">
                        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                          <span>{isAr ? toArabicIndic(Number(card.index)) : card.index}</span>
                          <span className="w-5 h-[1px] bg-[var(--noor-gold-border)]" aria-hidden="true" />
                        </span>
                        <span className="w-9 h-9 rounded-xl border border-[var(--noor-gold-border)] bg-[var(--noor-surface-muted)] text-[var(--noor-accent)] flex items-center justify-center group-hover:scale-105 transition-transform">
                          {card.icon}
                        </span>
                      </div>

                      <div className="flex items-end justify-between gap-3 w-full">
                        <div className="min-w-0 space-y-1">
                          <div className="font-editorial text-xl md:text-[22px] font-bold text-[var(--noor-text)] leading-snug">
                            {isAr ? card.titleAr : card.titleEn}
                          </div>
                          <div className="text-xs text-[var(--noor-text-muted)] line-clamp-2 leading-relaxed">
                            {isAr ? card.subAr : card.subEn}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 transition-transform duration-200 ${
                            isAr
                              ? 'rotate-180 group-hover:-translate-x-1'
                              : 'group-hover:translate-x-1'
                          }`}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Ramadan 2027 Imsakiyah & Full Directory Strips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => navigateTab('ramadan')}
                  className="noor-surface group relative w-full min-h-[68px] px-4 sm:px-6 py-4 rounded-[22px] border-[var(--noor-gold-border)]/75 hover:border-[var(--noor-gold)] flex items-center justify-between gap-3 transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="btn-noor-primary w-10 h-10 rounded-2xl flex items-center justify-center shrink-0">
                      <Moon className="w-4 h-4" />
                    </span>
                    <div className="text-start min-w-0">
                      <div className="font-editorial text-base sm:text-lg font-bold text-[var(--noor-text)] truncate">
                        {isAr ? 'إمساكية رمضان ٢٠٢٧ (١٤٤٨ هـ)' : 'Ramadan 2027 Imsakiyah'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[var(--noor-text-muted)] truncate">
                        {isAr
                          ? `مواعيد الإمساك والفجر والإفطار — ${location.city}`
                          : `30-day Suhoor, Imsak & Iftar · ${location.city}`}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 transition-transform duration-200 ${
                      isAr
                        ? 'rotate-180 group-hover:-translate-x-1'
                        : 'group-hover:translate-x-1'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('more')}
                  className="noor-surface group relative w-full min-h-[68px] px-4 sm:px-6 py-4 rounded-[22px] border-[var(--noor-gold-border)]/75 hover:border-[var(--noor-gold)] flex items-center justify-between gap-3 transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-2xl border border-[var(--noor-gold-border)] bg-[var(--noor-surface-muted)] text-[var(--noor-gold)] flex items-center justify-center shrink-0">
                      <LayoutGrid className="w-4 h-4" />
                    </span>
                    <div className="text-start min-w-0">
                      <div className="font-editorial text-base sm:text-lg font-bold text-[var(--noor-text)] truncate">
                        {isAr ? 'دليل الخدمات الإسلامية الكامل' : 'More Islamic Services'}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[var(--noor-text-muted)] truncate">
                        {isAr
                          ? 'القراء الـ١٧ · الأحاديث · المساجد · القبلة · الحج · الأطفال'
                          : '17 Reciters · Hadith · Mosques · Qibla · Hajj · Kids'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 transition-transform duration-200 ${
                      isAr
                        ? 'rotate-180 group-hover:-translate-x-1'
                        : 'group-hover:translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* ALL ISLAMIC SERVICES DIRECTORY ("More" Screen) */}
          {activeTab === 'more' && (
            <IslamicPageFrame
              onBack={() => navigateTab('home')}
              backLabel={t.backHome}
              title={isAr ? 'دليل الخدمات الإسلامية' : 'Islamic Services Directory'}
              subtitle={
                isAr
                  ? '١٨ خدمة إسلامية متكاملة مع شرح موجز لمهمة كل أداة'
                  : 'Every Noor companion tool explained clearly for quick daily navigation'
              }
              patternId="more-girih"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {navGroups.slice(1).map((suite, groupIdx) => (
                  <section
                    key={suite.groupEn}
                    className="rounded-2xl border border-[var(--noor-gold-border)]/50 bg-[var(--noor-surface-muted)]/60 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-baseline justify-between pb-3 border-b border-[var(--noor-gold-border)]/35">
                      <h3 className="font-editorial text-lg font-bold text-[var(--noor-accent)]">
                        {isAr ? suite.groupAr : suite.groupEn}
                      </h3>
                      <span className="font-mono text-[11px] font-bold text-[var(--noor-gold)] tabular-nums">
                        {String(groupIdx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="divide-y divide-[color:var(--noor-gold-border)]/25">
                      {suite.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateTab(item.id)}
                          className="group w-full min-h-[54px] py-3 px-2.5 rounded-xl hover:bg-[var(--noor-surface)] text-start flex items-center justify-between gap-3 transition-colors text-[var(--noor-text)]"
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <span className="text-[var(--noor-gold)] shrink-0 mt-0.5">{item.icon}</span>
                            <span className="min-w-0 space-y-0.5">
                              <span className="block text-xs sm:text-sm font-bold truncate">
                                {isAr ? item.ar : item.en}
                              </span>
                              <span className="block text-[11px] text-[var(--noor-text-muted)] leading-snug">
                                {isAr ? item.descAr : item.descEn}
                              </span>
                            </span>
                          </span>
                          <ArrowRight
                            className={`w-3.5 h-3.5 text-[var(--noor-text-muted)] group-hover:text-[var(--noor-gold)] shrink-0 transition-transform ${
                              isAr ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </IslamicPageFrame>
          )}

          {activeTab === 'quran' && (
            <QuranHubView
              lang={lang}
              selectedSurah={selectedSurah}
              onOpenQuranTafsir={() => navigateTab('quran-read')}
              onOpenHifz={() => navigateTab('quran-hifz')}
              onOpenListen={() => navigateTab('hear-quran')}
              onOpenSearch={() => navigateTab('quran-search')}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'quran-read' && (
            <QuranReaderView
              lang={lang}
              selectedSurah={selectedSurah}
              setSelectedSurah={(num) => {
                setTargetAyah(null);
                setSelectedSurah(num);
              }}
              bookmarks={bookmarks}
              toggleBookmark={toggleBookmark}
              onBack={() => navigateTab('quran')}
              focusMode={quranFocusMode}
              setFocusMode={setQuranFocusMode}
              targetAyah={targetAyah}
            />
          )}

          {activeTab === 'quran-search' && (
            <QuranSearchView
              lang={lang}
              onOpenVerse={openSpecificVerse}
              onBack={() => navigateTab('quran')}
            />
          )}

          {activeTab === 'quran-hifz' && (
            <HifzView
              lang={lang}
              selectedSurah={selectedSurah}
              setSelectedSurah={setSelectedSurah}
              onBack={() => navigateTab('quran')}
            />
          )}

          {activeTab === 'hear-quran' && (
            <HearQuranView lang={lang} onBack={() => navigateTab('quran')} />
          )}

          {activeTab === 'khatmah' && (
            <KhatmahView
              lang={lang}
              onOpenQuranSurah={(surah) => {
                setSelectedSurah(surah);
                navigateTab('quran-read');
              }}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'tajweed' && <TajweedView lang={lang} onBack={() => navigateTab('home')} />}

          {activeTab === 'worship' && (
            <WorshipHubView
              lang={lang}
              location={location}
              timings={prayerState.timings}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'athkar' && (
            <AthkarView
              lang={lang}
              onBack={() => navigateTab('home')}
              onOpenRuqyah={() => navigateTab('ruqyah')}
            />
          )}

          {activeTab === 'ruqyah' && <RuqyahDuasView lang={lang} onBack={() => navigateTab('home')} />}

          {activeTab === 'hadith' && <HadithView lang={lang} onBack={() => navigateTab('home')} />}

          {activeTab === 'tasbih' && (
            <TasbihView
              lang={lang}
              tasbihCount={tasbihCount}
              setTasbihCount={setTasbihCount}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              lang={lang}
              onBack={() => navigateTab('home')}
              onOpenRamadanImsakiyah={() => navigateTab('ramadan')}
            />
          )}

          {activeTab === 'ramadan' && (
            <RamadanImsakiyahView
              lang={lang}
              location={location}
              activeCalcMethod={activeCalcMethod}
              activeMadhab={activeMadhab}
              calcMethods={CALC_METHODS}
              onUpdateMethod={handleUpdateMethod}
              onUpdateMadhab={handleUpdateMadhab}
              onOpenLocation={() => setShowLocationModal(true)}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'mosques' && (
            <MosquesView lang={lang} location={location} onBack={() => navigateTab('home')} />
          )}

          {activeTab === 'qibla' && (
            <QiblaView
              lang={lang}
              qiblaDegrees={prayerState.qiblaDegrees}
              city={location.city}
              lat={location.lat}
              lon={location.lon}
              onRefreshLocation={() => setShowLocationModal(true)}
              onBack={() => navigateTab('home')}
            />
          )}

          {(activeTab === 'seerah' || activeTab === 'prophets') && (
            <SeerahView
              lang={lang}
              initialSection={activeTab === 'prophets' ? 'prophets' : 'seerah'}
              onBack={() => navigateTab('home')}
            />
          )}

          {activeTab === 'hajj' && <HajjUmrahView lang={lang} onBack={() => navigateTab('home')} />}

          {activeTab === 'kids-learning' && (
            <KidsLearningView lang={lang} onBack={() => navigateTab('home')} />
          )}

          {/* 99 NAMES OF ALLAH */}
          {activeTab === 'names' && (
            <IslamicPageFrame
              onBack={() => navigateTab('home')}
              backLabel={t.backHome}
              title={isAr ? 'أسماء الله الحسنى (٩٩)' : '99 Names of Allah'}
              subtitle={isAr ? 'الأسماء الحسنى ومعانيها المباركة' : 'Asma al-Husna & Contemplative Meanings'}
              patternId="names-page-girih"
            >
              <div className="relative max-w-md">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[var(--noor-text-muted)] pointer-events-none" />
                <input
                  type="search"
                  value={namesSearch}
                  onChange={(e) => setNamesSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث في أسماء الله الحسنى...' : 'Search 99 Names of Allah...'}
                  className="noor-input w-full ps-10 pe-4 py-2.5 rounded-xl text-sm placeholder-[var(--noor-text-muted)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredNames.map((entry, idx) => {
                  const origNumber = NAMES_OF_ALLAH.indexOf(entry) + 1 || idx + 1;
                  return (
                    <div
                      key={entry.transliteration}
                      className="relative overflow-hidden p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/60 hover:border-[var(--noor-gold)] space-y-2.5 transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--noor-gold-border)] bg-[var(--noor-surface)]">
                          {isAr ? toArabicIndic(origNumber) : String(origNumber).padStart(2, '0')}
                        </span>
                        <span className="tracking-wide text-[var(--noor-text)]">{entry.transliteration}</span>
                      </div>
                      <div className="select-text font-serif text-3xl font-bold text-center py-2 text-[var(--noor-accent)]">
                        {entry.name}
                      </div>
                      <div className="select-text pt-2 border-t border-[var(--noor-gold-border)]/35 text-xs text-center text-[var(--noor-text-muted)] leading-relaxed">
                        {entry.meaning}
                      </div>
                    </div>
                  );
                })}
              </div>
            </IslamicPageFrame>
          )}

          {/* BOOKMARKS */}
          {activeTab === 'bookmarks' && (
            <IslamicPageFrame
              onBack={() => navigateTab('home')}
              backLabel={t.backHome}
              title={isAr ? 'الآيات المحفوظة' : 'Saved Bookmarks'}
              subtitle={isAr ? `${bookmarks.length} آية محفوظة` : `${bookmarks.length} Saved Ayahs`}
              patternId="bookmarks-girih"
            >
              <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--noor-gold)]">
                    {isAr ? 'آخر سورة مقروءة' : 'Last Read Surah'}
                  </div>
                  <div className="font-bold text-base">
                    {lastSurahMeta.englishName} ({lastSurahMeta.name})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab('quran-read')}
                  className="btn-noor-primary btn-noor-shimmer btn-noor-arch min-h-[44px] px-5 py-2 text-sm font-bold"
                >
                  {isAr ? 'متابعة القراءة' : 'Resume Reading'}
                </button>
              </div>

              {bookmarks.length === 0 ? (
                <div className="py-12 text-center text-sm text-[var(--noor-text-muted)]">
                  {isAr
                    ? 'لا توجد آيات محفوظة بعد. اضغط على أيقونة الحفظ بجانب أي آية في القرآن.'
                    : 'No saved Ayahs yet. Tap the Bookmark button next to any verse while reading the Quran.'}
                </div>
              ) : (
                <div className="divide-y divide-[color:var(--noor-gold-border)]/30">
                  {bookmarks.map((bm) => {
                    const meta = ALL_114_SURAHS.find((s) => s.number === bm.surah);
                    return (
                      <div key={`${bm.surah}-${bm.ayah}`} className="py-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--noor-gold)]">
                            {meta?.englishName || `Surah ${bm.surah}`} · {isAr ? 'آية' : 'Ayah'} {bm.ayah}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openSpecificVerse(bm.surah, bm.ayah)}
                              className="btn-noor-primary min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold"
                            >
                              {isAr ? 'فتح السورة' : 'Open Surah'}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(bm.surah, bm.ayah, bm.text)}
                              className="btn-noor-secondary min-h-[36px] min-w-[36px] p-2 rounded-lg hover:text-red-600"
                              aria-label="Remove bookmark"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p dir="rtl" className="text-right font-serif text-xl leading-loose">
                          {bm.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </IslamicPageFrame>
          )}

          {/* PRAYER & ATHAN SETTINGS */}
          {activeTab === 'settings' && (
            <IslamicPageFrame
              onBack={() => navigateTab('home')}
              backLabel={t.backHome}
              title={isAr ? 'إعدادات الصلاة والأذان' : 'Prayer & Athan Settings'}
              subtitle={isAr ? 'المواقيت · الهوية البصرية · التنبيهات والأصوات' : 'Prayer Calculation · Style Mode · Athan Audio'}
              patternId="settings-girih"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/45 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[var(--noor-text-muted)]">
                        {isAr ? 'المدينة الحالية' : 'Active City & Coordinates'}
                      </div>
                      <div className="font-bold text-base">
                        {location.city} ({location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLocationModal(true)}
                      className="btn-noor-primary btn-noor-shimmer min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      {isAr ? 'تغيير الموقع' : 'Change Location'}
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/45 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[var(--noor-text-muted)]">
                        {isAr ? 'الهوية البصرية والمظهر' : 'Sanctuary Style & Color Palette'}
                      </div>
                      <div className="font-bold text-sm capitalize">
                        {styleMode} · {darkMode ? (isAr ? 'الوضع الليلي' : 'Night') : isAr ? 'الوضع النهاري' : 'Daylight'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStyleModalOpen(true)}
                      className="btn-noor-primary btn-noor-shimmer min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تخصيص المظهر' : 'Customize Style'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold block text-[var(--noor-text)]">
                      {isAr ? 'طريقة حساب مواقيت الصلاة' : 'Prayer Calculation Method'}
                    </label>
                    <select
                      value={activeCalcMethod}
                      onChange={(e) => handleUpdateMethod(e.target.value as CalcMethodKey)}
                      className="noor-select w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      {CALC_METHODS.map((m) => (
                        <option key={m.key} value={m.key}>
                          {isAr ? m.labelAr : m.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-bold text-[var(--noor-text)]">
                      {isAr ? 'المذهب الفقهي لصلاة العصر' : 'Asr Juristic Method'}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(['Shafi', 'Hanafi'] as MadhabKey[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleUpdateMadhab(m)}
                          className={`min-h-[44px] p-3 rounded-xl border text-xs sm:text-sm font-bold transition-all active:scale-[0.98] ${
                            activeMadhab === m
                              ? 'btn-noor-primary'
                              : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)] text-[var(--noor-text)] hover:border-[var(--noor-gold)]'
                          }`}
                        >
                          {m === 'Shafi'
                            ? isAr
                              ? 'الجمهور (الشافعي والمالكي والحنبلي)'
                              : 'Standard (Shafi / Maliki / Hanbali)'
                            : isAr
                            ? 'المذهب الحنفي'
                            : 'Hanafi'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Prayer Notifications, TTS & Live Athan Alerts */}
                  <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/50 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold text-sm text-[var(--noor-text)]">
                        <Bell className="w-4 h-4 text-[var(--noor-gold)]" />
                        <span>{isAr ? 'التنبيهات الصوتية والأذان التلقائي' : 'Voice Alerts & Live Athan'}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={requestNotificationPermission}
                          className="btn-noor-primary min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold"
                        >
                          {notifPermission === 'granted'
                            ? isAr
                              ? 'الإشعارات مفعّلة ✓'
                              : 'Notifications Enabled ✓'
                            : notifPermission === 'denied'
                            ? isAr
                              ? 'محظورة — أعد المحاولة'
                              : 'Blocked — Retry'
                            : notifPermission === 'unsupported'
                            ? isAr
                              ? 'غير مدعومة هنا'
                              : 'Unavailable Here'
                            : isAr
                            ? 'تفعيل إشعارات الجهاز'
                            : 'Enable Notifications'}
                        </button>
                        {notifPermission === 'granted' && (
                          <button
                            type="button"
                            onClick={sendTestNotification}
                            className="btn-noor-secondary min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold"
                          >
                            {isAr ? 'اختبار إشعار' : 'Send Test'}
                          </button>
                        )}
                      </div>
                    </div>

                    {notifFeedback && (
                      <div className="p-2.5 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] text-xs text-[var(--noor-text)] leading-relaxed">
                        {notifFeedback}
                      </div>
                    )}

                    <div className="space-y-2 text-xs">
                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline-strong)] cursor-pointer hover:border-[var(--noor-gold-border)] transition-colors">
                        <span className="font-semibold text-[var(--noor-text)]">
                          {isAr
                            ? 'تنبيه صوتي مسجل قبل الأذان بـ ١٥ دقيقة'
                            : '15-Minute Pre-Prayer Recorded Arabic Voice Alert'}
                        </span>
                        <input
                          type="checkbox"
                          checked={preAlertEnabled}
                          onChange={(e) => setPreAlertEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[var(--noor-gold)]"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline-strong)] cursor-pointer hover:border-[var(--noor-gold-border)] transition-colors">
                        <span className="font-semibold text-[var(--noor-text)]">
                          {isAr
                            ? 'فتح شاشة الأذان التلقائية مع الصوت عند دخول الوقت'
                            : 'Auto-Play Full Live Athan Screen at Prayer Time'}
                        </span>
                        <input
                          type="checkbox"
                          checked={athanAutoEnabled}
                          onChange={(e) => setAthanAutoEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[var(--noor-gold)]"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline-strong)] cursor-pointer hover:border-[var(--noor-gold-border)] transition-colors">
                        <span className="font-semibold text-[var(--noor-text)]">
                          {isAr
                            ? 'تذكير المتابعة بعد الأذان بـ ٣٠ دقيقة (هل صليت؟)'
                            : '30-Minute Post-Athan Prayer Check-in ("Did you pray?")'}
                        </span>
                        <input
                          type="checkbox"
                          checked={postCheckinEnabled}
                          onChange={(e) => setPostCheckinEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[var(--noor-gold)]"
                        />
                      </label>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-bold text-[var(--noor-text-muted)]">
                        {isAr ? 'استماع وتجربة تنبيهات الصلوات الخمس (قبل الأذان بـ ١٥ دقيقة):' : 'Test 15-Minute Voice Alerts (All 5 Prayers):'}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                        {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as ObligatoryPrayerKey[]).map((pKey, idx) => (
                          <button
                            key={pKey}
                            type="button"
                            onClick={() => {
                              setPrePrayerBanner({
                                prayerKey: pKey,
                                minsLeft: 15,
                                prayerTimeStr: prayerState.timings[pKey],
                              });
                              playPrePrayerAlertAudio(pKey);
                            }}
                            className={`btn-noor-secondary min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-bold ${
                              idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                            }`}
                          >
                            {t.prayers[pKey]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (athanAudioRef.current) athanAudioRef.current.pause();
                          setPlayingAthanId(null);
                          setActiveAthanPrompt({
                            prayerKey: prayerState.nextObligatoryKey,
                            prayerTimeStr: prayerState.timings[prayerState.nextObligatoryKey],
                          });
                        }}
                        className="btn-noor-primary btn-noor-shimmer min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold"
                      >
                        {isAr ? 'معاينة شاشة الأذان' : 'Preview Live Athan'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPostCheckinBanner({ prayerKey: prayerState.currentObligatoryKey })
                        }
                        className="btn-noor-secondary min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold"
                      >
                        {isAr ? 'تجربة متابعة الصلاة' : 'Test Prayer Check-in'}
                      </button>
                    </div>
                  </div>

                  <div className="text-sm font-bold text-[var(--noor-text)]">
                    {isAr ? 'أصوات الأذان والمؤذن الافتراضي' : 'Athan Voice & Default Muadhin'}
                  </div>
                  <audio ref={athanAudioRef} onEnded={() => setPlayingAthanId(null)} className="hidden" />
                  {athanError && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200">
                      {athanError}
                    </div>
                  )}
                  <div className="space-y-2.5">
                    {ATHAN_VOICES.map((voice) => {
                      const isPlaying = playingAthanId === voice.id;
                      const isSelected = selectedAthanId === voice.id;
                      return (
                        <div
                          key={voice.id}
                          className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                            isSelected
                              ? 'bg-[var(--noor-surface)] border-[var(--noor-gold)] ring-1 ring-[var(--noor-gold)]/30'
                              : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)]'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-sm text-[var(--noor-text)]">
                              {isAr ? voice.nameAr : voice.nameEn}
                            </div>
                            <div className="text-xs text-[var(--noor-text-muted)]">
                              {isAr ? voice.nameEn : voice.nameAr}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedAthanId(voice.id)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${
                                isSelected
                                  ? 'btn-noor-primary'
                                  : 'btn-noor-secondary'
                              }`}
                            >
                              {isSelected
                                ? isAr
                                  ? 'المؤذن الافتراضي'
                                  : 'Default'
                                : isAr
                                ? 'تعيين'
                                : 'Use'}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleAthanVoice(voice.id, voice.url)}
                              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
                                isPlaying
                                  ? 'bg-[var(--noor-gold)] text-[var(--noor-accent-contrast)]'
                                  : 'btn-noor-primary'
                              }`}
                            >
                              {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              <span>{isPlaying ? (isAr ? 'إيقاف' : 'Stop') : isAr ? 'استماع' : 'Listen'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Privacy Policy & App Info */}
                <div className="pt-5 border-t border-[var(--noor-hairline-strong)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[var(--noor-text)]">
                      {isAr ? 'الخصوصية وحول التطبيق' : 'Privacy & About'}
                    </div>
                    <span className="text-xs font-mono text-[var(--noor-text-muted)]">v1.0.0</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-hairline-strong)] space-y-2 text-xs text-[var(--noor-text-muted)] leading-relaxed">
                    <p>
                      {isAr
                        ? 'يعمل تطبيق نور بدون حسابات وبدون إعلانات أو أدوات تتبع. تُحفظ تفضيلاتك وسجل صلاتك وبيانات تعليم الأطفال محلياً على جهازك فقط.'
                        : 'Noor requires no account, contains no ads or tracking analytics, and stores your preferences, prayer logs, and Kids Learning progress locally on your device.'}
                    </p>
                    <p>
                      {isAr
                        ? 'يُستخدم إذن الموقع فقط لحساب مواقيت الصلاة والقبلة والبحث عن المساجد القريبة، وتتم جدولة إشعارات الأذان محلياً على جهازك. عند التعذر عن GPS أو عند البحث عن مدينة أو عرض المساجد القريبة يتصل التطبيق عبر HTTPS بخدمات OpenStreetMap و Open-Meteo و ipwho.is/geojs.io.'
                        : 'Location permission is used solely for prayer times, Qibla direction, and nearby mosques, and prayer alerts are scheduled locally on your device. When GPS is unavailable or when searching cities or mosques, Noor connects over HTTPS to OpenStreetMap, Open-Meteo, and ipwho.is/geojs.io.'}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-hairline-strong)] space-y-2 text-xs text-[var(--noor-text-muted)] leading-relaxed">
                    <div className="font-bold text-[var(--noor-text)]">
                      {isAr ? 'المصادر والحقوق والتراخيص' : 'Credits & Data Sources'}
                    </div>
                    <ul className="space-y-1 list-disc ps-4">
                      <li>
                        {isAr
                          ? 'القرآن الكريم والتفسير: النص العثماني، التفسير الميسر (مجمع الملك فهد)، وترجمة Sahih International الإنجليزية.'
                          : 'Qur’an & Tafsir: Uthmani script, Al-Tafsir Al-Muyassar (King Fahd Complex), and Sahih International English translation.'}
                      </li>
                      <li>
                        {isAr
                          ? 'الأحاديث والأذكار: الأربعون النووية، صحيح البخاري، صحيح مسلم، جامع الترمذي، وحصن المسلم.'
                          : 'Hadith & Athkar: An-Nawawi 40, Sahih al-Bukhari, Sahih Muslim, Jami at-Tirmidhi, and Hisn al-Muslim.'}
                      </li>
                      <li>
                        {isAr
                          ? 'مواقيت الصلاة والخرائط والطقس: مكتبة adhan (MIT)، AlAdhan API، © مساهمو OpenStreetMap (ODbL)، وOpen-Meteo.com (CC BY 4.0).'
                          : 'Prayer Times, Maps & Weather: adhan library (MIT), AlAdhan API, © OpenStreetMap contributors (ODbL), and Open-Meteo.com (CC BY 4.0).'}
                      </li>
                      <li>
                        {isAr
                          ? 'التلاوات والأذان: تُبث مباشرة عبر AlQuran Cloud وMP3Quran.net وEveryAyah.com وIslamCan.com.'
                          : 'Audio Streams: Streamed directly via AlQuran Cloud, MP3Quran.net, EveryAyah.com, and IslamCan.com.'}
                      </li>
                      <li>
                        {isAr
                          ? 'الخطوط والأيقونات: Google Fonts (Amiri، Cormorant Garamond، Plus Jakarta Sans، JetBrains Mono) وأيقونات Lucide (ISC).'
                          : 'Fonts & Icons: Google Fonts (Amiri, Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono) and Lucide Icons (ISC).'}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </IslamicPageFrame>
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="max-w-6xl w-full mx-auto px-4 md:px-6 pt-4 pb-6 text-center text-xs text-[var(--noor-text-muted)] space-y-1">
          <p>{t.footerNote}</p>
          <p className="font-semibold text-[var(--noor-text)]">{t.footerCopy}</p>
        </footer>
      </div>

      {/* Live Illustrated Athan Screen Overlay */}
      {activeAthanPrompt && (
        <AthanOverlay
          lang={lang}
          prayerKey={activeAthanPrompt.prayerKey}
          prayerTimeStr={activeAthanPrompt.prayerTimeStr}
          city={location.city}
          audioUrl={activeAthanVoice.url}
          voiceId={activeAthanVoice.id}
          voiceName={isAr ? activeAthanVoice.nameAr : activeAthanVoice.nameEn}
          onClose={() => setActiveAthanPrompt(null)}
        />
      )}

      {/* Global Quick-Jump Command Search Modal (/ or Cmd+K) */}
      <CommandPaletteModal
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        lang={lang}
        services={navGroups.flatMap((g) => g.items.map((item) => ({ id: item.id, en: item.en, ar: item.ar })))}
        onSelectService={(id) => navigateTab(id as TabId)}
        onSelectSurah={(num) => {
          setSelectedSurah(num);
          navigateTab('quran-read');
        }}
        onSelectVerse={openSpecificVerse}
        onSelectProphet={() => navigateTab('prophets')}
        onSelectNamesSearch={(q) => {
          setNamesSearch(q);
          navigateTab('names');
        }}
      />

      {/* Sanctuary Style & Color Atmosphere Modal */}
      <StyleModeModal
        isOpen={styleModalOpen}
        onClose={() => setStyleModalOpen(false)}
        lang={lang}
        styleMode={styleMode}
        onChangeStyleMode={setStyleMode}
        darkMode={darkMode}
        onToggleDarkMode={setDarkMode}
      />

      {/* Persistent Global Mini Audio Bar (Hidden on Hear Quran screen or Focus Mode) */}
      {activeTab !== 'hear-quran' && !(activeTab === 'quran-read' && quranFocusMode) && (
        <MiniAudioPlayer lang={lang} onOpenPlayer={() => navigateTab('hear-quran')} />
      )}

      {/* Native 5-Tab Mobile Bottom Thumb Bar with Safe-Area Support */}
      {!(activeTab === 'quran-read' && quranFocusMode) && (
        <nav
          aria-label={isAr ? 'التنقل السريع' : 'Mobile Navigation'}
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 noor-glass border-t-2 border-[var(--noor-gold-border)] pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-10px_rgba(4,20,13,0.28)]"
        >
          <div className="grid grid-cols-5 h-14 items-center">
            {[
              { id: 'home' as TabId, label: t.navHome, icon: <Home className="w-[18px] h-[18px]" /> },
              { id: 'quran' as TabId, label: t.navQuran, icon: <BookOpen className="w-[18px] h-[18px]" /> },
              { id: 'worship' as TabId, label: isAr ? 'الصلاة' : 'Prayer', icon: <CheckSquare className="w-[18px] h-[18px]" /> },
              { id: 'athkar' as TabId, label: isAr ? 'الأذكار' : 'Athkar', icon: <Sparkles className="w-[18px] h-[18px]" /> },
              { id: 'more' as TabId, label: isAr ? 'المزيد' : 'More', icon: <LayoutGrid className="w-[18px] h-[18px]" /> },
            ].map((nav) => {
              const active =
                activeTab === nav.id ||
                (nav.id === 'quran' &&
                  (activeTab === 'quran-read' ||
                    activeTab === 'quran-search' ||
                    activeTab === 'quran-hifz' ||
                    activeTab === 'hear-quran')) ||
                (nav.id === 'athkar' && activeTab === 'ruqyah');
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => navigateTab(nav.id)}
                  className={`relative min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 px-1 ${
                    active
                      ? 'text-[var(--noor-accent)] font-bold'
                      : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 inset-x-3 h-[2.5px] rounded-full bg-[var(--noor-gold)]" />
                  )}
                  {nav.icon}
                  <span className="text-[10px] leading-tight truncate max-w-full">{nav.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
