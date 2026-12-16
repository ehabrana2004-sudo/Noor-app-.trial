export type Language = 'en' | 'ar';
export type NoorStyleMode = 'medina' | 'andalusia' | 'makkah' | 'damascus';

export type CalcMethodKey =
  | 'UmmAlQura'
  | 'Egyptian'
  | 'MuslimWorldLeague'
  | 'NorthAmerica'
  | 'Karachi'
  | 'Dubai'
  | 'Kuwait'
  | 'Qatar'
  | 'Turkey'
  | 'Singapore';

export type MadhabKey = 'Shafi' | 'Hanafi';

export interface LocationInfo {
  type: 'city' | 'coords';
  city: string;
  country?: string;
  lat: number;
  lon: number;
  countryCode?: string;
  timeZone?: string;
  calcMethod?: CalcMethodKey;
  madhab?: MadhabKey;
}

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  [key: string]: string;
}

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface QuranVerse {
  n: number;
  ar: string;
  en: string;
  tf: string;
}

export interface QuranSurahFull {
  number: number;
  ayahs: QuranVerse[];
}

export interface Reciter {
  id: string;
  nameEn: string;
  nameAr: string;
  rewaya?: string;
  serverUrl: string;
  surahTotal: number;
}

export interface HadithItem {
  id: string;
  number: number | string;
  imamEn: string;
  imamAr: string;
  collectionEn: string;
  collectionAr: string;
  bookEn: string;
  arabic: string;
  english: string;
  grade: string;
}

export interface AthkarEntry {
  id: number;
  text: string;
  count: number;
  audio?: string;
  filename?: string;
}

export interface AthkarCategoryRaw {
  id: number;
  category: string;
  audio?: string;
  filename?: string;
  array: AthkarEntry[];
}

export interface MosqueItem {
  id: string | number;
  name: string;
  arabicName?: string;
  distanceKm: number;
  walkingMins: number;
  bearingDeg: number;
  bearingDir: string;
  address: string;
  lat: number;
  lon: number;
}

export interface Bookmark {
  surah: number;
  ayah: number;
  text: string;
}

export interface WuduStep {
  step: number;
  image: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  duasEn: string;
  duasAr: string;
  count: string;
}

export interface SalahStep {
  scene: string;
  image?: string;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  sayAr: string;
  sayEn: string;
  sayNoteEn: string;
  sayNoteAr: string;
  countEn: string;
  countAr: string;
}
