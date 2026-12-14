import { ALL_114_SURAHS } from '../data/surahs114';
import { QuranSurahFull } from '../types';

let sharedQuranCache: QuranSurahFull[] | null = null;
let inflightLoad: Promise<QuranSurahFull[]> | null = null;

export async function loadFullQuran(): Promise<QuranSurahFull[]> {
  if (sharedQuranCache) return sharedQuranCache;
  if (inflightLoad) return inflightLoad;

  inflightLoad = fetch('/data/quran-full.json')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load Quran dataset');
      return res.json();
    })
    .then((data: QuranSurahFull[]) => {
      sharedQuranCache = data;
      return data;
    })
    .finally(() => {
      inflightLoad = null;
    });

  return inflightLoad;
}

export function normalizeQuranArabic(input: string): string {
  return String(input || '')
    .replace(/[\uFEFF\u0640\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/ءا/g, 'ا')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface QuranVerseHit {
  surahNumber: number;
  surahNameAr: string;
  surahNameEn: string;
  ayahNumber: number;
  ar: string;
  en: string;
  tf: string;
  score: number;
}

const BISMILLAH_PREFIX = 'بسم الله الرحمن الرحيم ';

export function searchQuranVerses(
  surahs: QuranSurahFull[],
  rawQuery: string,
  maxResults: number = 40
): QuranVerseHit[] {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return [];

  const isArabicQuery = /[\u0600-\u06FF]/.test(trimmed);
  const normArQuery = normalizeQuranArabic(trimmed);
  const lowerQuery = trimmed.toLowerCase();

  // Check if searching specifically for Bismillah
  const searchingBismillah =
    normArQuery.includes('بسم الله') || lowerQuery.includes('bismillah');

  const hits: QuranVerseHit[] = [];

  for (const surah of surahs) {
    const meta = ALL_114_SURAHS.find((s) => s.number === surah.number);
    const surahNameAr = meta?.name || `سورة ${surah.number}`;
    const surahNameEn = meta?.englishName || `Surah ${surah.number}`;

    for (const ayah of surah.ayahs) {
      let score = 0;

      if (isArabicQuery) {
        let normAyah = normalizeQuranArabic(ayah.ar);
        if (surah.number !== 1 && ayah.n === 1 && !searchingBismillah && normAyah.startsWith(BISMILLAH_PREFIX)) {
          normAyah = normAyah.slice(BISMILLAH_PREFIX.length);
        }
        if (normAyah.includes(normArQuery)) {
          score = normAyah === normArQuery ? 100 : 80;
        } else if (ayah.tf && normalizeQuranArabic(ayah.tf).includes(normArQuery)) {
          score = 40;
        }
      } else {
        const lowerEn = (ayah.en || '').toLowerCase();
        if (lowerEn.includes(lowerQuery)) {
          score = 80;
        }
      }

      if (score > 0) {
        hits.push({
          surahNumber: surah.number,
          surahNameAr,
          surahNameEn,
          ayahNumber: ayah.n,
          ar: ayah.ar,
          en: ayah.en,
          tf: ayah.tf,
          score,
        });
      }
    }
  }

  hits.sort((a, b) => b.score - a.score || a.surahNumber - b.surahNumber || a.ayahNumber - b.ayahNumber);
  return hits.slice(0, maxResults);
}

export interface QuranTopicItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  verses: { surah: number; ayah: number }[];
}

export const QURAN_CURATED_TOPICS: QuranTopicItem[] = [
  {
    id: 'sakina',
    titleAr: 'السكينة والطمأنينة',
    titleEn: 'Peace & Tranquility',
    descAr: 'آيات تبعث السكينة في القلب وتبدد القلق',
    descEn: 'Verses that quiet anxiety and anchor the heart in serenity',
    verses: [
      { surah: 13, ayah: 28 },
      { surah: 94, ayah: 5 },
      { surah: 94, ayah: 6 },
      { surah: 48, ayah: 4 },
      { surah: 9, ayah: 40 },
    ],
  },
  {
    id: 'patience',
    titleAr: 'الصبر والفرج',
    titleEn: 'Patience & Relief',
    descAr: 'وعود الله بالمعية والفرج بعد الشدة',
    descEn: 'Allah’s promise of ease, closeness, and reward for patience',
    verses: [
      { surah: 2, ayah: 153 },
      { surah: 2, ayah: 155 },
      { surah: 2, ayah: 286 },
      { surah: 39, ayah: 10 },
      { surah: 3, ayah: 200 },
    ],
  },
  {
    id: 'rizq',
    titleAr: 'الرزق والتوكل',
    titleEn: 'Provision & Trust',
    descAr: 'مفاتيح البركة والرزق وحسن التوكل على الله',
    descEn: 'Keys to Barakah, lawful provision, and reliance upon Allah',
    verses: [
      { surah: 65, ayah: 2 },
      { surah: 65, ayah: 3 },
      { surah: 11, ayah: 6 },
      { surah: 51, ayah: 58 },
      { surah: 71, ayah: 10 },
    ],
  },
  {
    id: 'dua',
    titleAr: 'الدعاء واستجابة الله',
    titleEn: 'Supplication & Response',
    descAr: 'قرب الله من الداعين وآيات المناجاة',
    descEn: 'Verses affirming Allah’s nearness and answering of prayer',
    verses: [
      { surah: 2, ayah: 186 },
      { surah: 40, ayah: 60 },
      { surah: 27, ayah: 62 },
      { surah: 21, ayah: 87 },
      { surah: 25, ayah: 74 },
    ],
  },
  {
    id: 'parents',
    titleAr: 'بر الوالدين والأسرة',
    titleEn: 'Parents & Family',
    descAr: 'وصايا القرآن بالإحسان للوالدين وبناء الأسرة الصالحة',
    descEn: 'Quranic guidance on honoring parents and loving homes',
    verses: [
      { surah: 17, ayah: 23 },
      { surah: 17, ayah: 24 },
      { surah: 31, ayah: 14 },
      { surah: 30, ayah: 21 },
      { surah: 46, ayah: 15 },
    ],
  },
  {
    id: 'mercy',
    titleAr: 'الرحمة والمغفرة',
    titleEn: 'Mercy & Forgiveness',
    descAr: 'سعة رحمة الله وباب التوبة المفتوح دائماً',
    descEn: 'Allah’s boundless mercy and open invitation to return',
    verses: [
      { surah: 39, ayah: 53 },
      { surah: 7, ayah: 156 },
      { surah: 4, ayah: 110 },
      { surah: 6, ayah: 54 },
      { surah: 20, ayah: 82 },
    ],
  },
];
