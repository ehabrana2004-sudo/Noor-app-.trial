import {
  CalculationMethod,
  Coordinates,
  Madhab,
  Prayer,
  PrayerTimes,
  Qibla,
} from 'adhan';
import { WORLD_CITIES } from '../data/cities';
import { CalcMethodKey, Language, LocationInfo, MadhabKey, PrayerTimings } from '../types';

export type ObligatoryPrayerKey = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type PrayerScheduleKey = keyof PrayerTimings;

const COUNTRY_TIMEZONES: Record<string, string> = {
  EG: 'Africa/Cairo',
  SA: 'Asia/Riyadh',
  AE: 'Asia/Dubai',
  QA: 'Asia/Qatar',
  KW: 'Asia/Kuwait',
  BH: 'Asia/Bahrain',
  OM: 'Asia/Muscat',
  JO: 'Asia/Amman',
  PS: 'Asia/Jerusalem',
  LB: 'Asia/Beirut',
  IQ: 'Asia/Baghdad',
  SY: 'Asia/Damascus',
  YE: 'Asia/Aden',
  MA: 'Africa/Casablanca',
  TN: 'Africa/Tunis',
  DZ: 'Africa/Algiers',
  LY: 'Africa/Tripoli',
  SD: 'Africa/Khartoum',
  MR: 'Africa/Nouakchott',
  SO: 'Africa/Mogadishu',
  DJ: 'Africa/Djibouti',
  TR: 'Europe/Istanbul',
  GB: 'Europe/London',
  IE: 'Europe/Dublin',
  FR: 'Europe/Paris',
  DE: 'Europe/Berlin',
  ES: 'Europe/Madrid',
  IT: 'Europe/Rome',
  NL: 'Europe/Amsterdam',
  BE: 'Europe/Brussels',
  CH: 'Europe/Zurich',
  AT: 'Europe/Vienna',
  SE: 'Europe/Stockholm',
  NO: 'Europe/Oslo',
  DK: 'Europe/Copenhagen',
  FI: 'Europe/Helsinki',
  PL: 'Europe/Warsaw',
  GR: 'Europe/Athens',
  PK: 'Asia/Karachi',
  IN: 'Asia/Kolkata',
  BD: 'Asia/Dhaka',
  LK: 'Asia/Colombo',
  AF: 'Asia/Kabul',
  IR: 'Asia/Tehran',
  AZ: 'Asia/Baku',
  MY: 'Asia/Kuala_Lumpur',
  SG: 'Asia/Singapore',
  BN: 'Asia/Brunei',
  PH: 'Asia/Manila',
  TH: 'Asia/Bangkok',
  JP: 'Asia/Tokyo',
  KR: 'Asia/Seoul',
  ZA: 'Africa/Johannesburg',
  NG: 'Africa/Lagos',
  KE: 'Africa/Nairobi',
  SN: 'Africa/Dakar',
};

export function isValidTimeZone(tz?: string): boolean {
  if (!tz || typeof tz !== 'string') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function getDeviceTimeZone(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : undefined;
  } catch {
    return undefined;
  }
}

export function findNearestWorldCity(lat: number, lon: number, maxDeg: number = 1.2) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined;
  let best = undefined as (typeof WORLD_CITIES)[number] | undefined;
  let bestDist = Infinity;
  for (const c of WORLD_CITIES) {
    const dLat = c.lat - lat;
    const dLon = c.lon - lon;
    const dist = Math.hypot(dLat, dLon);
    if (dist <= maxDeg && dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

export function matchWorldCityByTimeZone(tz?: string) {
  if (!tz) return undefined;
  const direct = WORLD_CITIES.find((c) => c.timeZone === tz);
  if (direct) return direct;
  const lower = tz.toLowerCase();
  if (lower.includes('cairo')) return WORLD_CITIES.find((c) => c.city === 'Cairo');
  if (lower.includes('riyadh')) return WORLD_CITIES.find((c) => c.city === 'Riyadh');
  if (lower.includes('dubai')) return WORLD_CITIES.find((c) => c.city === 'Dubai');
  if (lower.includes('qatar')) return WORLD_CITIES.find((c) => c.city === 'Doha');
  if (lower.includes('kuwait')) return WORLD_CITIES.find((c) => c.city === 'Kuwait City');
  if (lower.includes('amman')) return WORLD_CITIES.find((c) => c.city === 'Amman');
  if (lower.includes('istanbul')) return WORLD_CITIES.find((c) => c.city === 'Istanbul');
  if (lower.includes('london')) return WORLD_CITIES.find((c) => c.city === 'London');
  if (lower.includes('paris')) return WORLD_CITIES.find((c) => c.city === 'Paris');
  if (lower.includes('berlin')) return WORLD_CITIES.find((c) => c.city === 'Berlin');
  if (lower.includes('new_york')) return WORLD_CITIES.find((c) => c.city === 'New York');
  if (lower.includes('los_angeles')) return WORLD_CITIES.find((c) => c.city === 'Los Angeles');
  if (lower.includes('toronto')) return WORLD_CITIES.find((c) => c.city === 'Toronto');
  if (lower.includes('karachi')) return WORLD_CITIES.find((c) => c.city === 'Karachi');
  if (lower.includes('jakarta')) return WORLD_CITIES.find((c) => c.city === 'Jakarta');
  if (lower.includes('kuala_lumpur')) return WORLD_CITIES.find((c) => c.city === 'Kuala Lumpur');
  if (lower.includes('singapore')) return WORLD_CITIES.find((c) => c.city === 'Singapore');
  return undefined;
}

export function resolveCityTimeZone(loc: LocationInfo): string {
  // 1. Prefer exact city/coordinate preset match (within ~12 km for preset city centers)
  const matched = WORLD_CITIES.find(
    (c) =>
      c.city.toLowerCase() === (loc.city || '').toLowerCase() ||
      c.cityAr === loc.city ||
      (Math.abs(c.lat - loc.lat) < 0.12 && Math.abs(c.lon - loc.lon) < 0.12)
  );
  if (matched) return matched.timeZone;

  // 2. Explicit valid IANA time zone (e.g. from Open-Meteo or IP geolocation)
  if (loc.timeZone && isValidTimeZone(loc.timeZone)) return loc.timeZone;

  // 3. Country-level IANA time zone lookup (preserves legal offsets & DST rules)
  const cc = (loc.countryCode || '').toUpperCase();
  if (cc && COUNTRY_TIMEZONES[cc] && isValidTimeZone(COUNTRY_TIMEZONES[cc])) {
    return COUNTRY_TIMEZONES[cc];
  }

  // 4. For live device coordinates, trust the device's OS/browser IANA timezone
  if (loc.type === 'coords') {
    const devTz = getDeviceTimeZone();
    if (devTz) return devTz;
  }

  // 5. Regional preset fallback (within ~180 km) before raw solar longitude
  const near = findNearestWorldCity(loc.lat, loc.lon, 1.6);
  if (near) return near.timeZone;

  // 6. Offline solar longitude timezone fallback (IANA Etc/GMT uses inverted sign)
  const offsetHours = Math.max(-12, Math.min(14, Math.round((loc.lon || 0) / 15)));
  if (offsetHours === 0) return 'UTC';
  return offsetHours > 0 ? `Etc/GMT-${offsetHours}` : `Etc/GMT+${Math.abs(offsetHours)}`;
}

export function resolveCalcMethodKey(loc: LocationInfo): CalcMethodKey {
  if (loc.calcMethod) return loc.calcMethod;
  const matched = WORLD_CITIES.find(
    (c) =>
      c.city.toLowerCase() === (loc.city || '').toLowerCase() ||
      c.cityAr === loc.city ||
      (Math.abs(c.lat - loc.lat) < 0.5 && Math.abs(c.lon - loc.lon) < 0.5)
  );
  if (matched) return matched.calcMethod;
  const cc = (loc.countryCode || '').toUpperCase();
  if (cc === 'SA' || cc === 'YE') return 'UmmAlQura';
  if (cc === 'EG' || cc === 'SD' || cc === 'LY') return 'Egyptian';
  if (cc === 'AE' || cc === 'BH' || cc === 'OM') return 'Dubai';
  if (cc === 'QA') return 'Qatar';
  if (cc === 'KW') return 'Kuwait';
  if (cc === 'TR') return 'Turkey';
  if (cc === 'US' || cc === 'CA') return 'NorthAmerica';
  if (cc === 'PK' || cc === 'IN' || cc === 'BD' || cc === 'AF') return 'Karachi';
  if (cc === 'SG' || cc === 'MY' || cc === 'ID' || cc === 'BN') return 'Singapore';
  return 'MuslimWorldLeague';
}

export function getAdhanParams(methodKey: CalcMethodKey, madhabKey: MadhabKey = 'Shafi') {
  let params;
  switch (methodKey) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'Dubai':
      params = CalculationMethod.Dubai();
      break;
    case 'Kuwait':
      params = CalculationMethod.Kuwait();
      break;
    case 'Qatar':
      params = CalculationMethod.Qatar();
      break;
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'MuslimWorldLeague':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }
  params.madhab = madhabKey === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function formatTimeInZone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}

export function getCalendarDateInZone(date: Date, timeZone: string): Date {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = Number(parts.find((p) => p.type === 'year')?.value || date.getFullYear());
    const m = Number(parts.find((p) => p.type === 'month')?.value || date.getMonth() + 1);
    const d = Number(parts.find((p) => p.type === 'day')?.value || date.getDate());
    return new Date(y, m - 1, d);
  } catch {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
}

export function getZoneDateKey(date: Date, timeZone?: string): string {
  const zoned = timeZone ? getCalendarDateInZone(date, timeZone) : date;
  return `${zoned.getFullYear()}-${String(zoned.getMonth() + 1).padStart(2, '0')}-${String(
    zoned.getDate()
  ).padStart(2, '0')}`;
}

export interface ComputedPrayerState {
  timings: PrayerTimings;
  timeZone: string;
  nextPrayerKey: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  nextPrayerDate: Date;
  nextObligatoryKey: ObligatoryPrayerKey;
  nextObligatoryDate: Date;
  secondsUntilNextObligatory: number;
  currentObligatoryKey: ObligatoryPrayerKey;
  currentObligatoryDate: Date;
  secondsSinceCurrentObligatory: number;
  countdownStr: string;
  qiblaDegrees: number;
}

export function computeAccuratePrayerTimes(
  loc: LocationInfo,
  now: Date = new Date()
): ComputedPrayerState {
  const lat = Number.isFinite(loc.lat) ? loc.lat : 21.4225;
  const lon = Number.isFinite(loc.lon) ? loc.lon : 39.8262;
  const coords = new Coordinates(lat, lon);
  const methodKey = resolveCalcMethodKey(loc);
  const params = getAdhanParams(methodKey, loc.madhab || 'Shafi');
  const tz = resolveCityTimeZone(loc);

  const cityToday = getCalendarDateInZone(now, tz);
  const cityYesterday = new Date(cityToday.getFullYear(), cityToday.getMonth(), cityToday.getDate() - 1);
  const cityTomorrow = new Date(cityToday.getFullYear(), cityToday.getMonth(), cityToday.getDate() + 1);

  const pt = new PrayerTimes(coords, cityToday, params);
  const ptYesterday = new PrayerTimes(coords, cityYesterday, params);
  const ptTomorrow = new PrayerTimes(coords, cityTomorrow, params);

  const timings: PrayerTimings = {
    Fajr: formatTimeInZone(pt.fajr, tz),
    Sunrise: formatTimeInZone(pt.sunrise, tz),
    Dhuhr: formatTimeInZone(pt.dhuhr, tz),
    Asr: formatTimeInZone(pt.asr, tz),
    Maghrib: formatTimeInZone(pt.maghrib, tz),
    Isha: formatTimeInZone(pt.isha, tz),
  };

  let nextPrayer = pt.nextPrayer(now);
  let nextDate: Date | null = pt.timeForPrayer(nextPrayer);

  if (nextPrayer === Prayer.None || !nextDate) {
    nextPrayer = Prayer.Fajr;
    nextDate = ptTomorrow.fajr;
  }

  const keyMap: Record<string, 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'> = {
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  };

  const nextPrayerKey = keyMap[String(nextPrayer)] || 'Fajr';
  const diffSec = Math.max(0, Math.floor((nextDate.getTime() - now.getTime()) / 1000));
  const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');

  // Obligatory prayer schedule timeline (skipping Sunrise for Athan & prayer check-ins)
  const timeline: { key: ObligatoryPrayerKey; date: Date }[] = [
    { key: 'Isha', date: ptYesterday.isha },
    { key: 'Fajr', date: pt.fajr },
    { key: 'Dhuhr', date: pt.dhuhr },
    { key: 'Asr', date: pt.asr },
    { key: 'Maghrib', date: pt.maghrib },
    { key: 'Isha', date: pt.isha },
    { key: 'Fajr', date: ptTomorrow.fajr },
  ];

  const nowMs = now.getTime();
  let currentOb = timeline[0];
  let nextOb = timeline[1];
  for (let i = 0; i < timeline.length - 1; i++) {
    if (nowMs >= timeline[i].date.getTime() && nowMs < timeline[i + 1].date.getTime()) {
      currentOb = timeline[i];
      nextOb = timeline[i + 1];
      break;
    }
  }

  const qiblaCoords = new Coordinates(lat, lon);
  // Exact Kaaba WGS84 center: 21.422487° N, 39.826206° E
  const exactQiblaBearing = computeBearingDeg(lat, lon, 21.422487, 39.826206);

  return {
    timings,
    timeZone: tz,
    nextPrayerKey,
    nextPrayerDate: nextDate,
    nextObligatoryKey: nextOb.key,
    nextObligatoryDate: nextOb.date,
    secondsUntilNextObligatory: Math.max(0, Math.floor((nextOb.date.getTime() - nowMs) / 1000)),
    currentObligatoryKey: currentOb.key,
    currentObligatoryDate: currentOb.date,
    secondsSinceCurrentObligatory: Math.max(0, Math.floor((nowMs - currentOb.date.getTime()) / 1000)),
    countdownStr: `${hrs}:${mins}:${secs}`,
    qiblaDegrees: Number.isFinite(exactQiblaBearing) ? exactQiblaBearing : Qibla(qiblaCoords),
  };
}

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
] as const;

export const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

function toArabicIndicStr(val: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(val)
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? digits[Number(ch)] : ch))
    .join('');
}

function gregorianToHijriTabular(date: Date, timeZone?: string): { day: number; month: number; year: number } {
  const zoned = timeZone ? getCalendarDateInZone(date, timeZone) : date;
  const d = zoned.getDate();
  let m = zoned.getMonth() + 1;
  let y = zoned.getFullYear();
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;
  const z = jd - 1948440 + 10632;
  const n = Math.floor((z - 1) / 10631);
  let r = z - 10631 * n + 354;
  const j =
    Math.floor((10985 - r) / 5316) * Math.floor((50 * r) / 17719) +
    Math.floor(r / 5670) * Math.floor((43 * r) / 15238);
  r =
    r -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * r) / 709);
  const hDay = r - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return {
    day: Math.max(1, Math.min(30, hDay)),
    month: Math.max(1, Math.min(12, hMonth)),
    year: hYear,
  };
}

function resolveNumericHijri(date: Date, timeZone?: string): { dayNum: number; monthNum: number; yearNum: number } {
  try {
    const numParts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      timeZone: timeZone || undefined,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(date);
    const dayNum = Number(numParts.find((p) => p.type === 'day')?.value || 0);
    const monthNum = Number(numParts.find((p) => p.type === 'month')?.value || 0);
    const yearStr = numParts.find((p) => p.type === 'year')?.value || '0';
    const yearNum = Number(yearStr.replace(/[^\d]/g, ''));

    // Guard against browsers that silently fall back to Gregorian calendar (years > 1700)
    if (yearNum > 1300 && yearNum < 1700 && monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 30) {
      return { dayNum, monthNum, yearNum };
    }
  } catch {}
  const fb = gregorianToHijriTabular(date, timeZone);
  return { dayNum: fb.day, monthNum: fb.month, yearNum: fb.year };
}

export function getHijriFormatted(date: Date, lang: Language, timeZone?: string): string {
  const parts = getHijriParts(date, lang, timeZone);
  if (lang === 'ar') {
    return `${parts.day} ${parts.month} ${parts.year} هـ`;
  }
  return `${parts.day} ${parts.month} ${parts.year} AH`;
}

export function getHijriParts(
  date: Date,
  lang: Language,
  timeZone?: string
): { day: string; month: string; year: string; monthNum: number; dayNum: number; yearNum: number } {
  const { dayNum, monthNum, yearNum } = resolveNumericHijri(date, timeZone);
  const monthIdx = Math.max(0, Math.min(11, monthNum - 1));
  const month = lang === 'ar' ? HIJRI_MONTHS_AR[monthIdx] : HIJRI_MONTHS_EN[monthIdx];
  const day = lang === 'ar' ? toArabicIndicStr(dayNum) : String(dayNum);
  const year = lang === 'ar' ? toArabicIndicStr(yearNum) : String(yearNum);
  return { day, month, year, monthNum, dayNum, yearNum };
}

/**
 * Converts a Hijri date (Umm al-Qura) into an exact local Gregorian Date.
 */
export function hijriToGregorian(hYear: number, hMonth: number, hDay: number): Date {
  const safeYear = Math.max(1300, Math.min(1600, Math.floor(hYear)));
  const safeMonth = Math.max(1, Math.min(12, Math.floor(hMonth)));
  const safeDay = Math.max(1, Math.min(30, Math.floor(hDay)));

  // Tabular astronomical estimate (Julian Day -> Gregorian)
  const jd =
    Math.floor((11 * safeYear + 3) / 30) +
    354 * safeYear +
    30 * safeMonth -
    Math.floor((safeMonth - 1) / 2) +
    safeDay +
    1948440 -
    385;

  let l = jd + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const gDay = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const gMonth = j + 2 - 12 * l;
  const gYear = 100 * (n - 49) + i + l;

  const estDate = new Date(gYear, gMonth - 1, gDay);
  const targetOrdinal = safeYear * 400 + safeMonth * 32 + safeDay;

  // Refine +-5 days against resolveNumericHijri (Umm al-Qura) for exact round-trip parity
  let bestDate = estDate;
  let bestDiff = Infinity;
  for (let delta = -5; delta <= 5; delta++) {
    const candidate = new Date(estDate.getFullYear(), estDate.getMonth(), estDate.getDate() + delta);
    const h = resolveNumericHijri(candidate);
    if (h.yearNum === safeYear && h.monthNum === safeMonth && h.dayNum === safeDay) {
      return candidate;
    }
    const ord = h.yearNum * 400 + h.monthNum * 32 + h.dayNum;
    const diff = Math.abs(ord - targetOrdinal);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestDate = candidate;
    }
  }
  return bestDate;
}

export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dLambda = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * Lightweight dipole/regional geomagnetic declination approximation (in degrees East positive).
 * Converts Magnetic North sensor bearings to True Geographic North.
 */
export function estimateMagneticDeclinationDeg(lat: number, lon: number): number {
  // Approximate dipole North Magnetic Pole (~86.5°N, 164°W for current epoch 2025-2027)
  const poleLat = (86.5 * Math.PI) / 180;
  const poleLon = (-164.0 * Math.PI) / 180;
  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  const dLam = poleLon - lam;
  const y = Math.sin(dLam) * Math.cos(poleLat);
  const x = Math.cos(phi) * Math.sin(poleLat) - Math.sin(phi) * Math.cos(poleLat) * Math.cos(dLam);
  const raw = (Math.atan2(y, x) * 180) / Math.PI;
  // Blend dipole bearing with damped regional correction away from poles
  const normalized = ((raw + 540) % 360) - 180;
  return Math.max(-25, Math.min(25, Number((normalized * 0.72).toFixed(1))));
}

export function bearingToCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export interface RamadanDaySchedule {
  ramadanDay: number;
  dateIso: string;
  gregorianDate: Date;
  weekdayIndex: number;
  weekdayEn: string;
  weekdayAr: string;
  miladiShortEn: string;
  miladiShortAr: string;
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  imsakAr: string;
  fajrAr: string;
  sunriseAr: string;
  dhuhrAr: string;
  asrAr: string;
  maghribAr: string;
  ishaAr: string;
  fastingMinutes: number;
  fastingDurationEn: string;
  fastingDurationAr: string;
  isFriday: boolean;
  isOddLastTen: boolean;
  isLaylatAlQadr27: boolean;
  isConditionalDay30: boolean;
}

export interface Ramadan2027Summary {
  days: RamadanDaySchedule[];
  timeZone: string;
  methodKey: CalcMethodKey;
  madhab: MadhabKey;
  startDateIso: string;
  endDateIso: string;
  eidExpectedIso: string;
  minFastMins: number;
  maxFastMins: number;
}

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function formatTimeLocalized(date: Date, timeZone: string, lang: Language): string {
  const enStr = formatTimeInZone(date, timeZone);
  if (lang === 'en') return enStr;
  return enStr.replace(/\s*AM$/i, ' ص').replace(/\s*PM$/i, ' م');
}

/**
 * Generates the complete 30-day Ramadan 2027 (1448 AH) Imsakiyah dynamically
 * for the user's selected city coordinates, calculation method, and Asr madhab.
 * Umm al-Qura 1 Ramadan 1448 AH corresponds to Monday, February 8, 2027.
 */
export function computeRamadan2027Imsakiyah(
  loc: LocationInfo,
  imsakLeadMins: number = 10,
  startOffsetDays: number = 0
): Ramadan2027Summary {
  const lat = Number.isFinite(loc.lat) ? loc.lat : 21.4225;
  const lon = Number.isFinite(loc.lon) ? loc.lon : 39.8262;
  const coords = new Coordinates(lat, lon);
  const methodKey = resolveCalcMethodKey(loc);
  const madhab: MadhabKey = loc.madhab || 'Shafi';
  const params = getAdhanParams(methodKey, madhab);
  const tz = resolveCityTimeZone(loc);

  // Base astronomical Umm al-Qura start: Feb 8, 2027 (1 Ramadan 1448 AH)
  const baseStart = new Date(2027, 1, 8 + startOffsetDays);
  // Official Umm al-Qura calendar observes Isha 120 min after Maghrib throughout Ramadan
  if (methodKey === 'UmmAlQura') {
    params.ishaInterval = 120;
  }
  const days: RamadanDaySchedule[] = [];
  let minFastMins = Infinity;
  let maxFastMins = 0;

  for (let i = 0; i < 30; i++) {
    const gDate = new Date(baseStart.getFullYear(), baseStart.getMonth(), baseStart.getDate() + i);
    const pt = new PrayerTimes(coords, gDate, params);
    const imsakDate = new Date(pt.fajr.getTime() - imsakLeadMins * 60_000);

    const fastingMinutes = Math.max(0, Math.round((pt.maghrib.getTime() - pt.fajr.getTime()) / 60_000));
    if (fastingMinutes < minFastMins) minFastMins = fastingMinutes;
    if (fastingMinutes > maxFastMins) maxFastMins = fastingMinutes;

    const fastH = Math.floor(fastingMinutes / 60);
    const fastM = fastingMinutes % 60;

    const y = gDate.getFullYear();
    const mStr = String(gDate.getMonth() + 1).padStart(2, '0');
    const dStr = String(gDate.getDate()).padStart(2, '0');
    const dateIso = `${y}-${mStr}-${dStr}`;
    const weekdayIndex = gDate.getDay();

    const miladiShortEn = new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
    }).format(gDate);
    const miladiShortAr = `${gDate.getDate()} ${gDate.getMonth() === 1 ? 'فبراير' : 'مارس'}`;

    const ramadanDay = i + 1;
    days.push({
      ramadanDay,
      dateIso,
      gregorianDate: gDate,
      weekdayIndex,
      weekdayEn: WEEKDAYS_EN[weekdayIndex],
      weekdayAr: WEEKDAYS_AR[weekdayIndex],
      miladiShortEn,
      miladiShortAr,
      imsak: formatTimeInZone(imsakDate, tz),
      fajr: formatTimeInZone(pt.fajr, tz),
      sunrise: formatTimeInZone(pt.sunrise, tz),
      dhuhr: formatTimeInZone(pt.dhuhr, tz),
      asr: formatTimeInZone(pt.asr, tz),
      maghrib: formatTimeInZone(pt.maghrib, tz),
      isha: formatTimeInZone(pt.isha, tz),
      imsakAr: formatTimeLocalized(imsakDate, tz, 'ar'),
      fajrAr: formatTimeLocalized(pt.fajr, tz, 'ar'),
      sunriseAr: formatTimeLocalized(pt.sunrise, tz, 'ar'),
      dhuhrAr: formatTimeLocalized(pt.dhuhr, tz, 'ar'),
      asrAr: formatTimeLocalized(pt.asr, tz, 'ar'),
      maghribAr: formatTimeLocalized(pt.maghrib, tz, 'ar'),
      ishaAr: formatTimeLocalized(pt.isha, tz, 'ar'),
      fastingMinutes,
      fastingDurationEn: `${fastH}h ${String(fastM).padStart(2, '0')}m`,
      fastingDurationAr: `${fastH} س ${String(fastM).padStart(2, '0')} د`,
      isFriday: weekdayIndex === 5,
      isOddLastTen: ramadanDay >= 21 && ramadanDay % 2 === 1,
      isLaylatAlQadr27: ramadanDay === 27,
      isConditionalDay30: startOffsetDays === 0 && ramadanDay === 30,
    });
  }

  const eidDate = new Date(
    baseStart.getFullYear(),
    baseStart.getMonth(),
    baseStart.getDate() + (startOffsetDays === 0 ? 29 : 30)
  );
  const eidExpectedIso = `${eidDate.getFullYear()}-${String(eidDate.getMonth() + 1).padStart(2, '0')}-${String(
    eidDate.getDate()
  ).padStart(2, '0')}`;

  return {
    days,
    timeZone: tz,
    methodKey,
    madhab,
    startDateIso: days[0].dateIso,
    endDateIso: days[days.length - 1].dateIso,
    eidExpectedIso,
    minFastMins,
    maxFastMins,
  };
}

export function resolveAlAdhanMethodId(
  methodKey: CalcMethodKey,
  countryCode?: string,
  useCountryAuthority: boolean = true
): number {
  const cc = (countryCode || '').toUpperCase();
  if (useCountryAuthority && methodKey === 'MuslimWorldLeague') {
    if (cc === 'JO') return 23; // Jordan Ministry of Awqaf
    if (cc === 'MA') return 21; // Morocco Ministry of Habous
    if (cc === 'TN') return 18; // Tunisia
    if (cc === 'DZ') return 19; // Algeria
    if (cc === 'BH' || cc === 'OM') return 8; // Gulf Region
    if (cc === 'FR') return 12; // France UOIF
    if (cc === 'ID') return 20; // KEMENAG Indonesia
    if (cc === 'MY') return 17; // JAKIM Malaysia
    if (cc === 'RU') return 14; // Russia
  }
  switch (methodKey) {
    case 'UmmAlQura':
      return 4;
    case 'Egyptian':
      return 5;
    case 'NorthAmerica':
      return 2;
    case 'Karachi':
      return 1;
    case 'Dubai':
      return 16;
    case 'Kuwait':
      return 9;
    case 'Qatar':
      return 10;
    case 'Turkey':
      return 13;
    case 'Singapore':
      return 11;
    case 'MuslimWorldLeague':
    default:
      return 3;
  }
}

function parse24hToMinutes(raw: string): number {
  const match = String(raw || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatMinutes12h(totalMins: number, lang: Language): string {
  const norm = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const isPm = h24 >= 12;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const hh = String(h12).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  if (lang === 'ar') {
    return `${hh}:${mm} ${isPm ? 'م' : 'ص'}`;
  }
  return `${hh}:${mm} ${isPm ? 'PM' : 'AM'}`;
}

interface AlAdhanCacheEntry {
  authorityName: string;
  byDateIso: Map<string, Record<string, string>>;
}

const alAdhan2027Cache = new Map<string, AlAdhanCacheEntry>();

export interface OfficialRamadan2027Result {
  summary: Ramadan2027Summary;
  authorityName: string;
}

/**
 * Fetches official 2027 regional prayer calendars from AlAdhan (matching national Ministry
 * authorities & Google's major Ramadan Imsakiyah portals) with module-level caching.
 */
export async function fetchAlAdhanRamadan2027(
  loc: LocationInfo,
  imsakLeadMins: number = 10,
  startOffsetDays: number = 0,
  useCountryAuthority: boolean = true
): Promise<OfficialRamadan2027Result> {
  const lat = Number.isFinite(loc.lat) ? loc.lat : 21.4225;
  const lon = Number.isFinite(loc.lon) ? loc.lon : 39.8262;
  const methodKey = resolveCalcMethodKey(loc);
  const madhab: MadhabKey = loc.madhab || 'Shafi';
  const school = madhab === 'Hanafi' ? 1 : 0;
  const tz = resolveCityTimeZone(loc);
  const methodId = resolveAlAdhanMethodId(methodKey, loc.countryCode, useCountryAuthority);

  const cacheKey = `${lat.toFixed(4)}|${lon.toFixed(4)}|${methodId}|${school}|${tz}`;
  let entry = alAdhan2027Cache.get(cacheKey);

  if (!entry) {
    const qs = `latitude=${lat}&longitude=${lon}&method=${methodId}&school=${school}&timezonestring=${encodeURIComponent(
      tz
    )}`;
    const [resFeb, resMar] = await Promise.all([
      fetch(`https://api.aladhan.com/v1/calendar/2027/2?${qs}`),
      fetch(`https://api.aladhan.com/v1/calendar/2027/3?${qs}`),
    ]);
    if (!resFeb.ok || !resMar.ok) {
      throw new Error('AlAdhan calendar unavailable');
    }
    const [jsonFeb, jsonMar] = await Promise.all([resFeb.json(), resMar.json()]);
    const allRecords = [...(jsonFeb?.data || []), ...(jsonMar?.data || [])];
    if (allRecords.length < 35) {
      throw new Error('Incomplete AlAdhan calendar response');
    }
    const byDateIso = new Map<string, Record<string, string>>();
    for (const rec of allRecords) {
      const gRaw: string = rec?.date?.gregorian?.date || ''; // DD-MM-YYYY
      const parts = gRaw.split('-');
      if (parts.length === 3 && rec?.timings) {
        const iso = `${parts[2]}-${parts[1]}-${parts[0]}`;
        byDateIso.set(iso, rec.timings);
      }
    }
    const authorityName: string =
      allRecords[0]?.meta?.method?.name || methodKey;
    entry = { authorityName, byDateIso };
    alAdhan2027Cache.set(cacheKey, entry);
  }

  const baseStart = new Date(2027, 1, 8 + startOffsetDays);
  const days: RamadanDaySchedule[] = [];
  let minFastMins = Infinity;
  let maxFastMins = 0;

  for (let i = 0; i < 30; i++) {
    const gDate = new Date(baseStart.getFullYear(), baseStart.getMonth(), baseStart.getDate() + i);
    const y = gDate.getFullYear();
    const mStr = String(gDate.getMonth() + 1).padStart(2, '0');
    const dStr = String(gDate.getDate()).padStart(2, '0');
    const dateIso = `${y}-${mStr}-${dStr}`;
    const timings = entry.byDateIso.get(dateIso);
    if (!timings) {
      throw new Error(`Missing date ${dateIso}`);
    }

    const fajrMin = parse24hToMinutes(timings.Fajr);
    const imsakMin = fajrMin - imsakLeadMins;
    const sunriseMin = parse24hToMinutes(timings.Sunrise);
    const dhuhrMin = parse24hToMinutes(timings.Dhuhr);
    const asrMin = parse24hToMinutes(timings.Asr);
    const maghribMin = parse24hToMinutes(timings.Maghrib);
    const ishaMin = parse24hToMinutes(timings.Isha);

    const fastingMinutes = Math.max(0, maghribMin - fajrMin);
    if (fastingMinutes < minFastMins) minFastMins = fastingMinutes;
    if (fastingMinutes > maxFastMins) maxFastMins = fastingMinutes;

    const fastH = Math.floor(fastingMinutes / 60);
    const fastM = fastingMinutes % 60;
    const weekdayIndex = gDate.getDay();
    const miladiShortEn = new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
    }).format(gDate);
    const miladiShortAr = `${gDate.getDate()} ${gDate.getMonth() === 1 ? 'فبراير' : 'مارس'}`;
    const ramadanDay = i + 1;

    days.push({
      ramadanDay,
      dateIso,
      gregorianDate: gDate,
      weekdayIndex,
      weekdayEn: WEEKDAYS_EN[weekdayIndex],
      weekdayAr: WEEKDAYS_AR[weekdayIndex],
      miladiShortEn,
      miladiShortAr,
      imsak: formatMinutes12h(imsakMin, 'en'),
      fajr: formatMinutes12h(fajrMin, 'en'),
      sunrise: formatMinutes12h(sunriseMin, 'en'),
      dhuhr: formatMinutes12h(dhuhrMin, 'en'),
      asr: formatMinutes12h(asrMin, 'en'),
      maghrib: formatMinutes12h(maghribMin, 'en'),
      isha: formatMinutes12h(ishaMin, 'en'),
      imsakAr: formatMinutes12h(imsakMin, 'ar'),
      fajrAr: formatMinutes12h(fajrMin, 'ar'),
      sunriseAr: formatMinutes12h(sunriseMin, 'ar'),
      dhuhrAr: formatMinutes12h(dhuhrMin, 'ar'),
      asrAr: formatMinutes12h(asrMin, 'ar'),
      maghribAr: formatMinutes12h(maghribMin, 'ar'),
      ishaAr: formatMinutes12h(ishaMin, 'ar'),
      fastingMinutes,
      fastingDurationEn: `${fastH}h ${String(fastM).padStart(2, '0')}m`,
      fastingDurationAr: `${fastH} س ${String(fastM).padStart(2, '0')} د`,
      isFriday: weekdayIndex === 5,
      isOddLastTen: ramadanDay >= 21 && ramadanDay % 2 === 1,
      isLaylatAlQadr27: ramadanDay === 27,
      isConditionalDay30: startOffsetDays === 0 && ramadanDay === 30,
    });
  }

  const eidDate = new Date(
    baseStart.getFullYear(),
    baseStart.getMonth(),
    baseStart.getDate() + (startOffsetDays === 0 ? 29 : 30)
  );
  const eidExpectedIso = `${eidDate.getFullYear()}-${String(eidDate.getMonth() + 1).padStart(2, '0')}-${String(
    eidDate.getDate()
  ).padStart(2, '0')}`;

  return {
    authorityName: entry.authorityName,
    summary: {
      days,
      timeZone: tz,
      methodKey,
      madhab,
      startDateIso: days[0].dateIso,
      endDateIso: days[days.length - 1].dateIso,
      eidExpectedIso,
      minFastMins,
      maxFastMins,
    },
  };
}


