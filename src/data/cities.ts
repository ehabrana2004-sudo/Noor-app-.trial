import { CalcMethodKey, LocationInfo } from '../types';

export interface CityPreset {
  city: string;
  cityAr: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  timeZone: string;
  calcMethod: CalcMethodKey;
}

export const WORLD_CITIES: CityPreset[] = [
  { city: 'Makkah', cityAr: 'مكة المكرمة', country: 'Saudi Arabia', countryCode: 'SA', lat: 21.4225, lon: 39.8262, timeZone: 'Asia/Riyadh', calcMethod: 'UmmAlQura' },
  { city: 'Madinah', cityAr: 'المدينة المنورة', country: 'Saudi Arabia', countryCode: 'SA', lat: 24.4672, lon: 39.6111, timeZone: 'Asia/Riyadh', calcMethod: 'UmmAlQura' },
  { city: 'Riyadh', cityAr: 'الرياض', country: 'Saudi Arabia', countryCode: 'SA', lat: 24.7136, lon: 46.6753, timeZone: 'Asia/Riyadh', calcMethod: 'UmmAlQura' },
  { city: 'Jeddah', cityAr: 'جدة', country: 'Saudi Arabia', countryCode: 'SA', lat: 21.4858, lon: 39.1925, timeZone: 'Asia/Riyadh', calcMethod: 'UmmAlQura' },
  { city: 'Cairo', cityAr: 'القاهرة', country: 'Egypt', countryCode: 'EG', lat: 30.0444, lon: 31.2357, timeZone: 'Africa/Cairo', calcMethod: 'Egyptian' },
  { city: 'Alexandria', cityAr: 'الإسكندرية', country: 'Egypt', countryCode: 'EG', lat: 31.2001, lon: 29.9187, timeZone: 'Africa/Cairo', calcMethod: 'Egyptian' },
  { city: 'Giza', cityAr: 'الجيزة', country: 'Egypt', countryCode: 'EG', lat: 30.0131, lon: 31.2089, timeZone: 'Africa/Cairo', calcMethod: 'Egyptian' },
  { city: 'Dubai', cityAr: 'دبي', country: 'UAE', countryCode: 'AE', lat: 25.2048, lon: 55.2708, timeZone: 'Asia/Dubai', calcMethod: 'Dubai' },
  { city: 'Abu Dhabi', cityAr: 'أبوظبي', country: 'UAE', countryCode: 'AE', lat: 24.4539, lon: 54.3773, timeZone: 'Asia/Dubai', calcMethod: 'Dubai' },
  { city: 'Doha', cityAr: 'الدوحة', country: 'Qatar', countryCode: 'QA', lat: 25.2854, lon: 51.5310, timeZone: 'Asia/Qatar', calcMethod: 'Qatar' },
  { city: 'Kuwait City', cityAr: 'الكويت', country: 'Kuwait', countryCode: 'KW', lat: 29.3759, lon: 47.9774, timeZone: 'Asia/Kuwait', calcMethod: 'Kuwait' },
  { city: 'Amman', cityAr: 'عمّان', country: 'Jordan', countryCode: 'JO', lat: 31.9454, lon: 35.9284, timeZone: 'Asia/Amman', calcMethod: 'MuslimWorldLeague' },
  { city: 'Jerusalem', cityAr: 'القدس', country: 'Palestine', countryCode: 'PS', lat: 31.7683, lon: 35.2137, timeZone: 'Asia/Jerusalem', calcMethod: 'MuslimWorldLeague' },
  { city: 'Beirut', cityAr: 'بيروت', country: 'Lebanon', countryCode: 'LB', lat: 33.8938, lon: 35.5018, timeZone: 'Asia/Beirut', calcMethod: 'MuslimWorldLeague' },
  { city: 'Baghdad', cityAr: 'بغداد', country: 'Iraq', countryCode: 'IQ', lat: 33.3152, lon: 44.3661, timeZone: 'Asia/Baghdad', calcMethod: 'MuslimWorldLeague' },
  { city: 'Damascus', cityAr: 'دمشق', country: 'Syria', countryCode: 'SY', lat: 33.5138, lon: 36.2765, timeZone: 'Asia/Damascus', calcMethod: 'MuslimWorldLeague' },
  { city: 'Casablanca', cityAr: 'الدار البيضاء', country: 'Morocco', countryCode: 'MA', lat: 33.5731, lon: -7.5898, timeZone: 'Africa/Casablanca', calcMethod: 'MuslimWorldLeague' },
  { city: 'Tunis', cityAr: 'تونس', country: 'Tunisia', countryCode: 'TN', lat: 36.8065, lon: 10.1815, timeZone: 'Africa/Tunis', calcMethod: 'MuslimWorldLeague' },
  { city: 'Algiers', cityAr: 'الجزائر', country: 'Algeria', countryCode: 'DZ', lat: 36.7538, lon: 3.0588, timeZone: 'Africa/Algiers', calcMethod: 'MuslimWorldLeague' },
  { city: 'Istanbul', cityAr: 'إسطنبول', country: 'Turkey', countryCode: 'TR', lat: 41.0082, lon: 28.9784, timeZone: 'Europe/Istanbul', calcMethod: 'Turkey' },
  { city: 'Ankara', cityAr: 'أنقرة', country: 'Turkey', countryCode: 'TR', lat: 39.9334, lon: 32.8597, timeZone: 'Europe/Istanbul', calcMethod: 'Turkey' },
  { city: 'London', cityAr: 'لندن', country: 'United Kingdom', countryCode: 'GB', lat: 51.5074, lon: -0.1278, timeZone: 'Europe/London', calcMethod: 'MuslimWorldLeague' },
  { city: 'Paris', cityAr: 'باريس', country: 'France', countryCode: 'FR', lat: 48.8566, lon: 2.3522, timeZone: 'Europe/Paris', calcMethod: 'MuslimWorldLeague' },
  { city: 'Berlin', cityAr: 'برلين', country: 'Germany', countryCode: 'DE', lat: 52.5200, lon: 13.4050, timeZone: 'Europe/Berlin', calcMethod: 'MuslimWorldLeague' },
  { city: 'New York', cityAr: 'نيويورك', country: 'United States', countryCode: 'US', lat: 40.7128, lon: -74.0060, timeZone: 'America/New_York', calcMethod: 'NorthAmerica' },
  { city: 'Los Angeles', cityAr: 'لوس أنجلوس', country: 'United States', countryCode: 'US', lat: 34.0522, lon: -118.2437, timeZone: 'America/Los_Angeles', calcMethod: 'NorthAmerica' },
  { city: 'Toronto', cityAr: 'تورنتو', country: 'Canada', countryCode: 'CA', lat: 43.6532, lon: -79.3832, timeZone: 'America/Toronto', calcMethod: 'NorthAmerica' },
  { city: 'Karachi', cityAr: 'كراتشي', country: 'Pakistan', countryCode: 'PK', lat: 24.8607, lon: 67.0011, timeZone: 'Asia/Karachi', calcMethod: 'Karachi' },
  { city: 'Lahore', cityAr: 'لاهور', country: 'Pakistan', countryCode: 'PK', lat: 31.5204, lon: 74.3587, timeZone: 'Asia/Karachi', calcMethod: 'Karachi' },
  { city: 'Jakarta', cityAr: 'جاكرتا', country: 'Indonesia', countryCode: 'ID', lat: -6.2088, lon: 106.8456, timeZone: 'Asia/Jakarta', calcMethod: 'Singapore' },
  { city: 'Kuala Lumpur', cityAr: 'كوالالمبور', country: 'Malaysia', countryCode: 'MY', lat: 3.1390, lon: 101.6869, timeZone: 'Asia/Kuala_Lumpur', calcMethod: 'Singapore' },
  { city: 'Singapore', cityAr: 'سنغافورة', country: 'Singapore', countryCode: 'SG', lat: 1.3521, lon: 103.8198, timeZone: 'Asia/Singapore', calcMethod: 'Singapore' },
];

export function cityToLocation(preset: CityPreset): LocationInfo {
  return {
    type: 'city',
    city: preset.city,
    country: preset.country,
    countryCode: preset.countryCode,
    lat: preset.lat,
    lon: preset.lon,
    timeZone: preset.timeZone,
    calcMethod: preset.calcMethod,
    madhab: 'Shafi',
  };
}
