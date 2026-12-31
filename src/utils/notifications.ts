import { Coordinates, PrayerTimes } from 'adhan';
import {
  getAdhanParams,
  getCalendarDateInZone,
  ObligatoryPrayerKey,
  resolveCalcMethodKey,
  resolveCityTimeZone,
} from './prayerEngine';
import { Language, LocationInfo } from '../types';

export type AppNotifPermission = 'granted' | 'denied' | 'default' | 'unsupported';

interface CapacitorLocalNotificationItem {
  id: number;
  title: string;
  body: string;
  channelId?: string;
  schedule?: {
    at: Date;
    allowWhileIdle?: boolean;
  };
  extra?: Record<string, string>;
}

interface CapacitorLocalNotificationsPlugin {
  checkPermissions: () => Promise<{ display: string }>;
  requestPermissions: () => Promise<{ display: string }>;
  createChannel?: (opts: {
    id: string;
    name: string;
    description?: string;
    importance?: number;
    visibility?: number;
    vibration?: boolean;
  }) => Promise<void>;
  getPending?: () => Promise<{ notifications: { id: number }[] }>;
  cancel?: (opts: { notifications: { id: number }[] }) => Promise<void>;
  schedule: (opts: { notifications: CapacitorLocalNotificationItem[] }) => Promise<void>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    LocalNotifications?: CapacitorLocalNotificationsPlugin;
  };
}

const CHANNEL_ID = 'noor_prayer_alerts';
const SCHEDULE_ID_BASE = 7100;

const PRAYER_LABELS: Record<Language, Record<ObligatoryPrayerKey, string>> = {
  en: {
    Fajr: 'Fajr',
    Dhuhr: 'Dhuhr',
    Asr: 'Asr',
    Maghrib: 'Maghrib',
    Isha: 'Isha',
  },
  ar: {
    Fajr: 'الفجر',
    Dhuhr: 'الظهر',
    Asr: 'العصر',
    Maghrib: 'المغرب',
    Isha: 'العشاء',
  },
};

function getCapacitor(): CapacitorGlobal | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return cap || null;
}

export function isNativeAndroidOrIOS(): boolean {
  return Boolean(getCapacitor()?.isNativePlatform?.());
}

function getLocalNotificationsPlugin(): CapacitorLocalNotificationsPlugin | null {
  const cap = getCapacitor();
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.LocalNotifications || null;
}

function mapCapPerm(display?: string): AppNotifPermission {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  if (display === 'prompt' || display === 'prompt-with-rationale') return 'default';
  return 'default';
}

export async function ensureNativeNotificationChannel(): Promise<void> {
  const plugin = getLocalNotificationsPlugin();
  if (!plugin?.createChannel) return;
  try {
    await plugin.createChannel({
      id: CHANNEL_ID,
      name: 'Noor Prayer Alerts',
      description: 'Pre-prayer reminders, Athan alerts, and prayer check-ins',
      importance: 5,
      visibility: 1,
      vibration: true,
    });
  } catch {}
}

export async function getAppNotificationPermission(): Promise<AppNotifPermission> {
  const plugin = getLocalNotificationsPlugin();
  if (plugin) {
    try {
      const res = await plugin.checkPermissions();
      return mapCapPerm(res?.display);
    } catch {
      return 'default';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'granted'; // Treat as granted for web in-app fallback banners
  }
  try {
    const perm = Notification.permission;
    if (perm === 'granted' || perm === 'denied') return perm;
    return 'default';
  } catch {
    return 'granted';
  }
}

export async function requestAppNotificationPermission(): Promise<AppNotifPermission> {
  const plugin = getLocalNotificationsPlugin();
  if (plugin) {
    try {
      const res = await plugin.requestPermissions();
      const mapped = mapCapPerm(res?.display);
      if (mapped === 'granted') {
        await ensureNativeNotificationChannel();
      }
      return mapped;
    } catch {
      return 'granted';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'granted';
  }
  try {
    const res = await Notification.requestPermission();
    if (res === 'granted' || res === 'denied') return res;
    return 'granted';
  } catch {
    return 'granted';
  }
}

export async function showAppNotification(
  title: string,
  body: string,
  tag: string = 'noor-prayer'
): Promise<boolean> {
  const plugin = getLocalNotificationsPlugin();
  if (plugin) {
    try {
      const perm = await plugin.checkPermissions();
      if (mapCapPerm(perm?.display) !== 'granted') return false;
      await ensureNativeNotificationChannel();
      await plugin.schedule({
        notifications: [
          {
            id: Math.floor((Date.now() % 900000) + 1000),
            title,
            body,
            channelId: CHANNEL_ID,
            schedule: { at: new Date(Date.now() + 800), allowWhileIdle: true },
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  // Prefer Service Worker showNotification (required on Android Chrome & installed PWAs)
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          tag,
        });
        return true;
      }
    } catch {}
  }

  try {
    new Notification(title, {
      body,
      icon: '/icons/icon-192.png',
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

export async function syncNativePrayerNotifications(options: {
  location: LocationInfo;
  lang: Language;
  preAlertEnabled: boolean;
  athanAutoEnabled: boolean;
  postCheckinEnabled: boolean;
}): Promise<void> {
  const plugin = getLocalNotificationsPlugin();
  if (!plugin) return;

  try {
    const perm = await plugin.checkPermissions();
    if (mapCapPerm(perm?.display) !== 'granted') return;
    await ensureNativeNotificationChannel();

    // Clear previously scheduled Noor prayer reminders (IDs 7100..7199)
    if (plugin.getPending && plugin.cancel) {
      try {
        const pending = await plugin.getPending();
        const ours = (pending.notifications || []).filter(
          (n) => n.id >= SCHEDULE_ID_BASE && n.id < SCHEDULE_ID_BASE + 100
        );
        if (ours.length > 0) {
          await plugin.cancel({ notifications: ours });
        }
      } catch {}
    }

    const { location, lang, preAlertEnabled, athanAutoEnabled, postCheckinEnabled } = options;
    if (!preAlertEnabled && !athanAutoEnabled && !postCheckinEnabled) return;

    const coords = new Coordinates(
      Number.isFinite(location.lat) ? location.lat : 21.4225,
      Number.isFinite(location.lon) ? location.lon : 39.8262
    );
    const params = getAdhanParams(resolveCalcMethodKey(location), location.madhab || 'Shafi');
    const tz = resolveCityTimeZone(location);
    const now = new Date();
    const nowMs = now.getTime();
    const toSchedule: CapacitorLocalNotificationItem[] = [];
    let seq = 0;

    const labels = PRAYER_LABELS[lang];
    const fmt = (d: Date) => {
      try {
        return new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(d);
      } catch {
        return '';
      }
    };

    // Schedule today and tomorrow obligatory prayers in the city's timezone so alerts work offline while closed
    const cityToday = getCalendarDateInZone(now, tz);
    for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
      const targetDay = new Date(
        cityToday.getFullYear(),
        cityToday.getMonth(),
        cityToday.getDate() + dayOffset
      );
      const pt = new PrayerTimes(coords, targetDay, params);
      const prayers: { key: ObligatoryPrayerKey; time: Date }[] = [
        { key: 'Fajr', time: pt.fajr },
        { key: 'Dhuhr', time: pt.dhuhr },
        { key: 'Asr', time: pt.asr },
        { key: 'Maghrib', time: pt.maghrib },
        { key: 'Isha', time: pt.isha },
      ];

      for (const p of prayers) {
        const name = labels[p.key];
        const tStr = fmt(p.time);

        if (preAlertEnabled) {
          const at = new Date(p.time.getTime() - 15 * 60 * 1000);
          if (at.getTime() > nowMs + 10_000 && seq < 95) {
            toSchedule.push({
              id: SCHEDULE_ID_BASE + seq++,
              title: lang === 'ar' ? `اقترب أذان ${name}` : `${name} in 15 minutes`,
              body:
                lang === 'ar'
                  ? `متبقي ١٥ دقيقة على صلاة ${name} (${tStr}) — ${location.city}`
                  : `15 minutes until ${name} (${tStr}) · ${location.city}`,
              channelId: CHANNEL_ID,
              schedule: { at, allowWhileIdle: true },
            });
          }
        }

        if (athanAutoEnabled && p.time.getTime() > nowMs - 60_000 && seq < 95) {
          toSchedule.push({
            id: SCHEDULE_ID_BASE + seq++,
            title: lang === 'ar' ? `حان الآن موعد أذان ${name}` : `Time for ${name} Prayer`,
            body:
              lang === 'ar'
                ? `${location.city} · ${tStr} — حيّ على الصلاة`
                : `${location.city} · ${tStr} — Establish prayer`,
            channelId: CHANNEL_ID,
            schedule: { at: p.time, allowWhileIdle: true },
          });
        }

        if (postCheckinEnabled) {
          const at = new Date(p.time.getTime() + 30 * 60 * 1000);
          if (at.getTime() > nowMs + 10_000 && seq < 95) {
            toSchedule.push({
              id: SCHEDULE_ID_BASE + seq++,
              title: lang === 'ar' ? `هل صليت ${name}؟` : `Did you pray ${name}?`,
              body:
                lang === 'ar'
                  ? 'افتح نور لتسجيل صلاتك والمحافظة على سلسلتك اليومية.'
                  : 'Open Noor to check off your prayer streak.',
              channelId: CHANNEL_ID,
              schedule: { at, allowWhileIdle: true },
            });
          }
        }
      }
    }

    if (toSchedule.length > 0) {
      await plugin.schedule({ notifications: toSchedule });
    }
  } catch {}
}
