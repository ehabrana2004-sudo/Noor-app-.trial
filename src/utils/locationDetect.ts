import { cityToLocation, WORLD_CITIES } from '../data/cities';
import { Language, LocationInfo } from '../types';
import {
  findNearestWorldCity,
  getDeviceTimeZone,
  isValidTimeZone,
  matchWorldCityByTimeZone,
  resolveCalcMethodKey,
  resolveCityTimeZone,
} from './prayerEngine';

export type LocationDetectSource = 'native-gps' | 'browser-gps' | 'ip' | 'timezone-preset';

export interface DetectedLocationResult {
  location: LocationInfo;
  source: LocationDetectSource;
  gpsPermissionDenied?: boolean;
}

interface CapacitorGeolocationPlugin {
  checkPermissions?: () => Promise<{ location?: string; coarseLocation?: string }>;
  requestPermissions?: (opts?: { permissions?: string[] }) => Promise<{
    location?: string;
    coarseLocation?: string;
  }>;
  getCurrentPosition: (opts?: {
    enableHighAccuracy?: boolean;
    timeout?: number;
    maximumAge?: number;
  }) => Promise<{ coords: { latitude: number; longitude: number; accuracy?: number } }>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    Geolocation?: CapacitorGeolocationPlugin;
  };
}

function getCapacitorGeolocation(): {
  isNative: boolean;
  plugin: CapacitorGeolocationPlugin | null;
} {
  if (typeof window === 'undefined') return { isNative: false, plugin: null };
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  const isNative = Boolean(cap?.isNativePlatform?.());
  return {
    isNative,
    plugin: isNative ? cap?.Plugins?.Geolocation || null : null,
  };
}

async function fetchJsonWithTimeout<T = Record<string, unknown>>(
  url: string,
  timeoutMs: number
): Promise<T | null> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function resolveRemoteTimezone(lat: number, lon: number): Promise<string | undefined> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined;
  const data = await fetchJsonWithTimeout<{ timezone?: string }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&current_weather=true`,
    4000
  );
  if (data && typeof data.timezone === 'string' && isValidTimeZone(data.timezone)) {
    return data.timezone;
  }
  return undefined;
}

function localizedPresetName(
  cityName: string,
  countryCode: string,
  lang: Language
): { city: string; country: string; timeZone?: string } | null {
  const lower = cityName.trim().toLowerCase();
  const preset = WORLD_CITIES.find(
    (c) =>
      c.city.toLowerCase() === lower ||
      c.cityAr === cityName.trim() ||
      (countryCode &&
        c.countryCode === countryCode.toUpperCase() &&
        lower.includes(c.city.toLowerCase()))
  );
  if (!preset) return null;
  return {
    city: lang === 'ar' ? preset.cityAr : preset.city,
    country: preset.country,
    timeZone: preset.timeZone,
  };
}

async function reverseGeocodeCoords(
  lat: number,
  lon: number,
  lang: Language
): Promise<{ city: string; country: string; countryCode: string }> {
  const nom = await fetchJsonWithTimeout<{
    address?: {
      city?: string;
      town?: string;
      village?: string;
      suburb?: string;
      state?: string;
      county?: string;
      country?: string;
      country_code?: string;
    };
  }>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=${lang}`,
    4500
  );

  if (nom?.address) {
    const a = nom.address;
    const rawCity =
      a.city || a.town || a.village || a.suburb || a.state || a.county || '';
    const cc = (a.country_code || '').toUpperCase();
    if (rawCity) {
      return {
        city: rawCity,
        country: a.country || '',
        countryCode: cc,
      };
    }
  }

  const bdc = await fetchJsonWithTimeout<{
    city?: string;
    locality?: string;
    principalSubdivision?: string;
    countryName?: string;
    countryCode?: string;
  }>(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang}`,
    4000
  );

  if (bdc) {
    const rawCity = bdc.city || bdc.locality || bdc.principalSubdivision || '';
    const cc = (bdc.countryCode || '').toUpperCase();
    if (rawCity) {
      return {
        city: rawCity,
        country: bdc.countryName || '',
        countryCode: cc,
      };
    }
  }

  const nearbyPreset = findNearestWorldCity(lat, lon, 0.85);
  if (nearbyPreset) {
    return {
      city: lang === 'ar' ? nearbyPreset.cityAr : nearbyPreset.city,
      country: nearbyPreset.country,
      countryCode: nearbyPreset.countryCode,
    };
  }

  return {
    city: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    country: '',
    countryCode: '',
  };
}

function getBrowserPositionOnce(opts: PositionOptions): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude);
        const lon = Number(pos.coords.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          resolve({ lat, lon });
        } else {
          reject(new Error('invalid'));
        }
      },
      (err) => reject(err),
      opts
    );
  });
}

async function tryNativeGps(
  interactive: boolean
): Promise<{ coords: { lat: number; lon: number } | null; denied: boolean }> {
  const { plugin } = getCapacitorGeolocation();
  if (!plugin) return { coords: null, denied: false };

  try {
    let status = plugin.checkPermissions ? await plugin.checkPermissions() : null;
    const isGranted = (s: { location?: string; coarseLocation?: string } | null) =>
      s?.location === 'granted' || s?.coarseLocation === 'granted';

    if (status && !isGranted(status)) {
      if (!interactive) {
        return { coords: null, denied: status.location === 'denied' && status.coarseLocation === 'denied' };
      }
      if (plugin.requestPermissions) {
        status = await plugin.requestPermissions({ permissions: ['location', 'coarseLocation'] });
      }
      if (status && !isGranted(status)) {
        return { coords: null, denied: true };
      }
    }

    try {
      const pos = await plugin.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      });
      return {
        coords: { lat: pos.coords.latitude, lon: pos.coords.longitude },
        denied: false,
      };
    } catch {
      const coarse = await plugin.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 300000,
      });
      return {
        coords: { lat: coarse.coords.latitude, lon: coarse.coords.longitude },
        denied: false,
      };
    }
  } catch {
    return { coords: null, denied: false };
  }
}

async function tryBrowserGps(
  interactive: boolean
): Promise<{ coords: { lat: number; lon: number } | null; denied: boolean }> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { coords: null, denied: false };
  }

  if (!interactive) {
    try {
      if (navigator.permissions && typeof navigator.permissions.query === 'function') {
        const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (perm.state !== 'granted') {
          return { coords: null, denied: perm.state === 'denied' };
        }
      } else {
        // Without permissions API, skip silent geolocation probe on load so browser won't popup unprompted
        return { coords: null, denied: false };
      }
    } catch {
      return { coords: null, denied: false };
    }
  }

  try {
    const pos = await getBrowserPositionOnce({
      enableHighAccuracy: interactive,
      timeout: interactive ? 7000 : 4500,
      maximumAge: interactive ? 60000 : 300000,
    });
    return { coords: pos, denied: false };
  } catch (err) {
    const code = (err as { code?: number } | null)?.code;
    if (code === 1) {
      return { coords: null, denied: true };
    }
    try {
      const coarse = await getBrowserPositionOnce({
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 300000,
      });
      return { coords: coarse, denied: false };
    } catch (err2) {
      const code2 = (err2 as { code?: number } | null)?.code;
      return { coords: null, denied: code2 === 1 };
    }
  }
}

export async function detectGpsCoordsOnly(): Promise<{
  coords: { lat: number; lon: number } | null;
  denied: boolean;
}> {
  const nativeRes = await tryNativeGps(true);
  if (nativeRes.coords) return nativeRes;
  if (getCapacitorGeolocation().isNative && nativeRes.denied) return nativeRes;
  return tryBrowserGps(true);
}

async function detectIpLocation(lang: Language): Promise<LocationInfo | null> {
  // Primary HTTPS CORS-friendly IP geolocation
  const ipwho = await fetchJsonWithTimeout<{
    success?: boolean;
    latitude?: number;
    longitude?: number;
    city?: string;
    region?: string;
    country?: string;
    country_code?: string;
    timezone?: { id?: string };
  }>('https://ipwho.is/', 3800);

  if (
    ipwho &&
    ipwho.success !== false &&
    typeof ipwho.latitude === 'number' &&
    typeof ipwho.longitude === 'number' &&
    Number.isFinite(ipwho.latitude) &&
    Number.isFinite(ipwho.longitude) &&
    (ipwho.latitude !== 0 || ipwho.longitude !== 0)
  ) {
    const cc = (ipwho.country_code || '').toUpperCase();
    const rawCity = ipwho.city || ipwho.region || ipwho.country || 'Local City';
    const preset = localizedPresetName(rawCity, cc, lang);
    const tz =
      (ipwho.timezone?.id && isValidTimeZone(ipwho.timezone.id) ? ipwho.timezone.id : undefined) ||
      preset?.timeZone;
    const loc: LocationInfo = {
      type: 'coords',
      city: preset?.city || rawCity,
      country: preset?.country || ipwho.country || '',
      countryCode: cc,
      lat: ipwho.latitude,
      lon: ipwho.longitude,
      timeZone: tz,
    };
    loc.timeZone = resolveCityTimeZone(loc);
    loc.calcMethod = resolveCalcMethodKey(loc);
    return loc;
  }

  // Secondary HTTPS IP geolocation
  const geojs = await fetchJsonWithTimeout<{
    latitude?: string | number;
    longitude?: string | number;
    city?: string;
    region?: string;
    country?: string;
    country_code?: string;
  }>('https://get.geojs.io/v1/ip/geo.json', 3800);

  if (geojs) {
    const lat = Number(geojs.latitude);
    const lon = Number(geojs.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lon) && (lat !== 0 || lon !== 0)) {
      const cc = (geojs.country_code || '').toUpperCase();
      const rawCity = geojs.city || geojs.region || geojs.country || 'Local City';
      const preset = localizedPresetName(rawCity, cc, lang);
      const tz = preset?.timeZone || (await resolveRemoteTimezone(lat, lon));
      const loc: LocationInfo = {
        type: 'coords',
        city: preset?.city || rawCity,
        country: preset?.country || geojs.country || '',
        countryCode: cc,
        lat,
        lon,
        timeZone: tz,
      };
      loc.timeZone = resolveCityTimeZone(loc);
      loc.calcMethod = resolveCalcMethodKey(loc);
      return loc;
    }
  }

  return null;
}

export async function buildLocationFromCoords(
  lat: number,
  lon: number,
  lang: Language
): Promise<LocationInfo> {
  const [place, remoteTz] = await Promise.all([
    reverseGeocodeCoords(lat, lon, lang),
    resolveRemoteTimezone(lat, lon),
  ]);
  const preset = localizedPresetName(place.city, place.countryCode, lang);
  const loc: LocationInfo = {
    type: 'coords',
    city: preset?.city || place.city,
    country: preset?.country || place.country,
    countryCode: place.countryCode,
    lat,
    lon,
    timeZone: remoteTz || preset?.timeZone,
  };
  loc.timeZone = resolveCityTimeZone(loc);
  loc.calcMethod = resolveCalcMethodKey(loc);
  return loc;
}

export async function detectUserLocation(options: {
  lang: Language;
  interactive: boolean;
}): Promise<DetectedLocationResult | null> {
  const { lang, interactive } = options;

  // 1. Native Android/iOS GPS via Capacitor Geolocation plugin
  const nativeRes = await tryNativeGps(interactive);
  if (nativeRes.coords) {
    const location = await buildLocationFromCoords(nativeRes.coords.lat, nativeRes.coords.lon, lang);
    return { location, source: 'native-gps' };
  }

  // 2. Browser Geolocation (high accuracy with automatic coarse retry)
  const webRes = getCapacitorGeolocation().isNative
    ? { coords: null, denied: nativeRes.denied }
    : await tryBrowserGps(interactive);
  if (webRes.coords) {
    const location = await buildLocationFromCoords(webRes.coords.lat, webRes.coords.lon, lang);
    return { location, source: 'browser-gps' };
  }

  // 3. Automatic HTTPS IP city/country/timezone fallback
  const ipLoc = await detectIpLocation(lang);
  if (ipLoc) {
    return {
      location: ipLoc,
      source: 'ip',
      gpsPermissionDenied: nativeRes.denied || webRes.denied,
    };
  }

  // 4. Offline device timezone preset fallback (prevents sticking on Makkah offline)
  const devTz = getDeviceTimeZone();
  const tzPreset = matchWorldCityByTimeZone(devTz);
  if (tzPreset) {
    const loc = cityToLocation(tzPreset);
    if (lang === 'ar') {
      loc.city = tzPreset.cityAr;
    }
    return {
      location: loc,
      source: 'timezone-preset',
      gpsPermissionDenied: nativeRes.denied || webRes.denied,
    };
  }

  return null;
}
