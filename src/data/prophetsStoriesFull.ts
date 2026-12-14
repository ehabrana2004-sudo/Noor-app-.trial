import { PROPHETS_EARLY } from './prophetsEarly';
import { PROPHETS_MIDDLE_A } from './prophetsMiddleA';
import { PROPHETS_MIDDLE_B } from './prophetsMiddleB';
import { PROPHET_MUSA_STORY } from './prophetsMusa';
import { PROPHETS_LATER_A } from './prophetsLaterA';
import { PROPHETS_LATER_B } from './prophetsLaterB';

export interface ProphetStorySection {
  headingEn: string;
  headingAr: string;
  narrativeEn: string;
  narrativeAr: string;
  ayahAr?: string;
  ayahEn?: string;
  ayahRef?: string;
}

export interface FullProphetStory {
  id: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  titleAr: string;
  surahsRef: string;
  eraEn: string;
  eraAr: string;
  sections: ProphetStorySection[];
  takeawayEn: string;
  takeawayAr: string;
}

const ayyub = PROPHETS_MIDDLE_B.find((p) => p.id === 'ayyub')!;
const shuayb = PROPHETS_MIDDLE_B.find((p) => p.id === 'shuayb')!;
const harun = PROPHETS_MIDDLE_B.find((p) => p.id === 'harun')!;
const dhulkifl = PROPHETS_MIDDLE_B.find((p) => p.id === 'dhulkifl')!;

export const FULL_PROPHETS_STORIES: FullProphetStory[] = [
  ...PROPHETS_EARLY,
  ...PROPHETS_MIDDLE_A,
  ayyub,
  shuayb,
  PROPHET_MUSA_STORY,
  harun,
  dhulkifl,
  ...PROPHETS_LATER_A,
  ...PROPHETS_LATER_B,
];
