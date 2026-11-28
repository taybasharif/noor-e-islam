export type Language = 'ur' | 'ar';

export type VerificationStatus =
  | 'draft'
  | 'under_verification'
  | 'verified'
  | 'published'
  | 'unverified';

export interface PakistanCity {
  id: string;
  slug: string;
  nameUr: string;
  nameAr: string;
  provinceUr: string;
  provinceAr: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  isCustom?: boolean;
}

export type PrayerStepKey =
  | 'tahajjud'
  | 'fajr'
  | 'sunrise'
  | 'ishraq'
  | 'chasht'
  | 'zawal'
  | 'zuhr'
  | 'asr'
  | 'maghrib'
  | 'awwabin'
  | 'isha';

export type PrayerClassification = 'farz' | 'nafl' | 'prohibited' | 'window';

export interface PrayerScheduleItem {
  key: PrayerStepKey;
  order: number;
  classification: PrayerClassification;
  nameUr: string;
  nameAr: string;
  badgeUr: string;
  badgeAr: string;
  timeFormatted: string;
  endTimeFormatted?: string;
  timestampMs: number;
  endTimestampMs?: number;
  shortNoteUr: string;
  shortNoteAr: string;
}

export interface PrayerTimesResponse {
  city: PakistanCity;
  dateISO: string;
  timezone: 'Asia/Karachi';
  method: string;
  madhab: 'hanafi' | 'shafi';
  fajrAngle: number;
  ishaAngle: number;
  hijri: {
    day: number;
    month: number;
    year: number;
    monthNameUr: string;
    monthNameAr: string;
    formattedUr: string;
    formattedAr: string;
    adjustmentDays: number;
  };
  gregorian: {
    formattedUr: string;
    formattedAr: string;
    weekdayUr: string;
    weekdayAr: string;
  };
  nightDurationFormattedUr: string;
  nightDurationFormattedAr: string;
  lastThirdStartFormatted: string;
  schedule: PrayerScheduleItem[];
  currentStepKey: PrayerStepKey;
  nextStepKey: PrayerStepKey;
  nextStepTimestampMs: number;
}

export interface ContentSourceMeta {
  sourceWebsite: string;
  originalBook: string;
  translatorOrEdition: string;
  referenceNumber: string;
  contentVersion: string;
  verificationStatus: VerificationStatus;
  usagePermission: string;
}

export interface HadithEntry {
  id: number;
  collectionSlug: 'bukhari' | 'muslim' | 'tirmidhi';
  collectionUr: string;
  collectionAr: string;
  bookUr: string;
  bookAr: string;
  chapterUr: string;
  chapterAr: string;
  hadithNumber: string;
  numberingSystem: string;
  topicSlug: string;
  topicUr: string;
  topicAr: string;
  narratorUr: string;
  narratorAr: string;
  arabicText: string;
  urduTranslation: string;
  arabicExplanation: string;
  gradingUr: string;
  gradingAr: string;
  referenceText: string;
  verificationStatus: VerificationStatus;
  sourceWebsite: string;
  edition: string;
}

export interface DuaEntry {
  id: number;
  slug: string;
  categorySlug: string;
  categoryUr: string;
  categoryAr: string;
  titleUr: string;
  titleAr: string;
  arabicText: string;
  urduTranslation: string;
  arabicExplanation: string;
  referenceText: string;
  verificationStatus: VerificationStatus;
  sourceWebsite: string;
}

export interface DailyMessage {
  id: number;
  scheduledDate: string;
  topicUr: string;
  topicAr: string;
  titleUr: string;
  titleAr: string;
  sourceType: 'quran' | 'hadith';
  arabicText: string;
  urduTranslation: string;
  lessonUr: string;
  lessonAr: string;
  explanationUr: string;
  explanationAr: string;
  referenceText: string;
  verificationStatus: VerificationStatus;
}

export interface IslamicArticle {
  id: number;
  slug: string;
  categorySlug: string;
  categoryUr: string;
  categoryAr: string;
  titleUr: string;
  titleAr: string;
  summaryUr: string;
  summaryAr: string;
  bodyUr: string;
  bodyAr: string;
  referencesText: string;
  seoTitleUr: string;
  seoTitleAr: string;
  seoDescUr: string;
  seoDescAr: string;
  verificationStatus: VerificationStatus;
  publishedAt: string | null;
}
