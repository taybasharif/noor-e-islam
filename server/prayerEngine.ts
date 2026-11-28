import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  SunnahTimes,
} from 'adhan';
import {
  PakistanCity,
  PrayerScheduleItem,
  PrayerStepKey,
  PrayerTimesResponse,
} from '../shared/types.js';

export interface PrayerConfig {
  madhab: 'hanafi' | 'shafi';
  fajrAngle: number;
  ishaAngle: number;
  ishraqOffsetMinutes: number;
  zawalBeforeMinutes: number;
  zawalAfterMinutes: number;
  awwabinOffsetMinutes: number;
  hijriAdjustmentDays: number;
}

export const DEFAULT_PRAYER_CONFIG: PrayerConfig = {
  madhab: 'hanafi',
  fajrAngle: 18,
  ishaAngle: 18,
  ishraqOffsetMinutes: 15,
  zawalBeforeMinutes: 5,
  zawalAfterMinutes: 5,
  awwabinOffsetMinutes: 12,
  hijriAdjustmentDays: 0,
};

const HIJRI_MONTHS_UR = [
  'محرم الحرام',
  'صفر المظفر',
  'ربیع الاول',
  'ربیع الثانی',
  'جمادی الاول',
  'جمادی الثانی',
  'رجب المرجب',
  'شعبان المعظم',
  'رمضان المبارک',
  'شوال المکرم',
  'ذوالقعدہ',
  'ذوالحجہ',
];

const HIJRI_MONTHS_AR = [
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
];

const GREGORIAN_MONTHS_UR = [
  'جنوری',
  'فروری',
  'مارچ',
  'اپریل',
  'مئی',
  'جون',
  'جولائی',
  'اگست',
  'ستمبر',
  'اکتوبر',
  'نومبر',
  'دسمبر',
];

const GREGORIAN_MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const WEEKDAYS_UR = [
  'اتوار',
  'پیر',
  'منگل',
  'بدھ',
  'جمعرات',
  'جمعہ',
  'ہفتہ',
];

const WEEKDAYS_AR = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function getKarachiDateParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  dateISO: string;
  weekdayIndex: number;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    year,
    month,
    day,
    dateISO: `${map.year}-${map.month}-${map.day}`,
    weekdayIndex: weekdayMap[map.weekday] ?? 0,
  };
}

export function formatTimePKT(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function getHijriDateForParts(
  year: number,
  month: number,
  day: number,
  adjustmentDays = 0
) {
  const baseUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const adjustedUtc = new Date(baseUtc.getTime() + adjustmentDays * 86400000);

  let hijriDay = 1;
  let hijriMonth = 1;
  let hijriYear = 1448;

  try {
    const hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = hijriFmt.formatToParts(adjustedUtc);
    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    hijriDay = Number(map.day) || 1;
    hijriMonth = Number(map.month) || 1;
    hijriYear = Number(String(map.year).replace(/\D/g, '')) || 1448;
  } catch {
    // Kuwaiti/Tabular fallback if Intl Islamic calendar is unavailable
    const jd =
      Math.floor((1461 * (adjustedUtc.getUTCFullYear() + 4800 + Math.floor((adjustedUtc.getUTCMonth() - 13) / 12))) / 4) +
      Math.floor((367 * (adjustedUtc.getUTCMonth() + 1 - 2 - 12 * Math.floor((adjustedUtc.getUTCMonth() - 13) / 12))) / 12) -
      Math.floor((3 * Math.floor((adjustedUtc.getUTCFullYear() + 4900 + Math.floor((adjustedUtc.getUTCMonth() - 13) / 12)) / 100)) / 4) +
      adjustedUtc.getUTCDate() -
      32075;
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j =
      Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
      Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
    const l3 =
      l2 -
      Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
      Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
      29;
    hijriMonth = Math.floor((24 * l3) / 709);
    hijriDay = l3 - Math.floor((709 * hijriMonth) / 24);
    hijriYear = 30 * n + j - 30;
  }

  const monthIdx = Math.max(0, Math.min(11, hijriMonth - 1));
  const monthNameUr = HIJRI_MONTHS_UR[monthIdx];
  const monthNameAr = HIJRI_MONTHS_AR[monthIdx];

  return {
    day: hijriDay,
    month: hijriMonth,
    year: hijriYear,
    monthNameUr,
    monthNameAr,
    formattedUr: `${hijriDay} ${monthNameUr} ${hijriYear}ھ`,
    formattedAr: `${hijriDay} ${monthNameAr} ${hijriYear} هـ`,
    adjustmentDays,
  };
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function buildAdhanParams(config: PrayerConfig) {
  const params = CalculationMethod.Karachi();
  params.fajrAngle = config.fajrAngle || 18;
  params.ishaAngle = config.ishaAngle || 18;
  params.madhab = config.madhab === 'shafi' ? Madhab.Shafi : Madhab.Hanafi;
  return params;
}

export function calculatePakistanPrayerTimes(
  city: PakistanCity,
  dateInput?: string,
  config: PrayerConfig = DEFAULT_PRAYER_CONFIG
): PrayerTimesResponse {
  let year: number;
  let month: number;
  let day: number;
  let dateISO: string;
  let weekdayIndex: number;

  if (dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-').map(Number);
    year = y;
    month = m;
    day = d;
    dateISO = dateInput;
    weekdayIndex = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
  } else {
    const parts = getKarachiDateParts(new Date());
    year = parts.year;
    month = parts.month;
    day = parts.day;
    dateISO = parts.dateISO;
    weekdayIndex = parts.weekdayIndex;
  }

  const coordinates = new Coordinates(city.latitude, city.longitude);
  const params = buildAdhanParams(config);

  const todayLocal = new Date(year, month - 1, day, 12, 0, 0);
  const prevLocal = new Date(year, month - 1, day - 1, 12, 0, 0);
  const nextLocal = new Date(year, month - 1, day + 1, 12, 0, 0);

  const ptToday = new PrayerTimes(coordinates, todayLocal, params);
  const ptPrev = new PrayerTimes(coordinates, prevLocal, params);
  const ptNext = new PrayerTimes(coordinates, nextLocal, params);
  const sunnahPrev = new SunnahTimes(ptPrev);

  // Night duration from yesterday's Maghrib to today's Fajr
  const nightMs = ptToday.fajr.getTime() - ptPrev.maghrib.getTime();
  const nightHours = Math.floor(nightMs / 3_600_000);
  const nightMins = Math.round((nightMs % 3_600_000) / 60_000);

  // Tahajjud: after Isha until Fajr; recommended last third of the night
  const lastThirdStart = sunnahPrev.lastThirdOfTheNight;

  // Sunrise & Ishraq
  const sunriseTime = ptToday.sunrise;
  const ishraqStart = addMinutes(sunriseTime, config.ishraqOffsetMinutes);

  // Chasht (Duha): starts once sun rises noticeably (~35 min after sunrise) until Zawal
  const daytimeMs = ptToday.maghrib.getTime() - ptToday.sunrise.getTime();
  const chashtOptimalStart = new Date(ptToday.sunrise.getTime() + daytimeMs * 0.25);

  // Solar Noon & Zawal prohibited window
  const solarNoon = new Date((ptToday.sunrise.getTime() + ptToday.maghrib.getTime()) / 2);
  const zawalStart = addMinutes(solarNoon, -config.zawalBeforeMinutes);
  const zuhrStart = addMinutes(solarNoon, config.zawalAfterMinutes);

  // Maghrib & Awwabin
  const maghribTime = ptToday.maghrib;
  const awwabinStart = addMinutes(maghribTime, config.awwabinOffsetMinutes);

  // Tonight's post-Isha Tahajjud window for reference
  const ishaTime = ptToday.isha;
  const sunnahToday = new SunnahTimes(ptToday);

  const schedule: PrayerScheduleItem[] = [
    {
      key: 'tahajjud',
      order: 1,
      classification: 'nafl',
      nameUr: 'تہجد',
      nameAr: 'التهجد',
      badgeUr: 'نفل (آخری تہائی رات)',
      badgeAr: 'نافلة (الثلث الأخير)',
      timeFormatted: formatTimePKT(lastThirdStart),
      endTimeFormatted: formatTimePKT(ptToday.fajr),
      timestampMs: lastThirdStart.getTime(),
      endTimestampMs: ptToday.fajr.getTime(),
      shortNoteUr: `عشاء کے بعد تا فجر؛ بہترین وقت رات کا آخری تہائی حصہ (${formatTimePKT(lastThirdStart)} تا ${formatTimePKT(ptToday.fajr)})`,
      shortNoteAr: `من بعد العشاء إلى الفجر؛ وأفضله الثلث الأخير من الليل (${formatTimePKT(lastThirdStart)} إلى ${formatTimePKT(ptToday.fajr)})`,
    },
    {
      key: 'fajr',
      order: 2,
      classification: 'farz',
      nameUr: 'فجر',
      nameAr: 'الفجر',
      badgeUr: 'فرض نماز',
      badgeAr: 'صلاة مفروضة',
      timeFormatted: formatTimePKT(ptToday.fajr),
      endTimeFormatted: formatTimePKT(sunriseTime),
      timestampMs: ptToday.fajr.getTime(),
      endTimestampMs: sunriseTime.getTime(),
      shortNoteUr: '۲ سنتِ مؤکدہ + ۲ فرض — صبح صادق سے طلوعِ آفتاب تک',
      shortNoteAr: 'ركعتان سنة مؤكدة + ركعتان فرض — من الفجر الصادق إلى الشروق',
    },
    {
      key: 'sunrise',
      order: 3,
      classification: 'prohibited',
      nameUr: 'طلوعِ آفتاب',
      nameAr: 'الشروق',
      badgeUr: 'ممنوعہ وقت',
      badgeAr: 'وقت نهي',
      timeFormatted: formatTimePKT(sunriseTime),
      endTimeFormatted: formatTimePKT(ishraqStart),
      timestampMs: sunriseTime.getTime(),
      endTimestampMs: ishraqStart.getTime(),
      shortNoteUr: 'طلوعِ آفتاب کے وقت اور اس کے بعد تقریباً ۱۵ منٹ تک کوئی نفل نماز جائز نہیں',
      shortNoteAr: 'لا تجوز صلاة النافلة عند طلوع الشمس وحتى ارتفاعها قدر رمح (نحو ١٥ دقيقة)',
    },
    {
      key: 'ishraq',
      order: 4,
      classification: 'nafl',
      nameUr: 'اشراق',
      nameAr: 'الإشراق',
      badgeUr: 'نفل نماز',
      badgeAr: 'صلاة نافلة',
      timeFormatted: formatTimePKT(ishraqStart),
      endTimeFormatted: formatTimePKT(chashtOptimalStart),
      timestampMs: ishraqStart.getTime(),
      endTimestampMs: chashtOptimalStart.getTime(),
      shortNoteUr: 'طلوعِ آفتاب کے ۱۵ تا ۲۰ منٹ بعد ۲ یا ۴ رکعت نفل نماز',
      shortNoteAr: 'ركعتان أو أربع نافلة بعد ارتفاع الشمس بنحو ١٥ إلى ٢٠ دقيقة',
    },
    {
      key: 'chasht',
      order: 5,
      classification: 'nafl',
      nameUr: 'چاشت (ضحیٰ)',
      nameAr: 'الضحى',
      badgeUr: 'نفل نماز',
      badgeAr: 'صلاة نافلة',
      timeFormatted: formatTimePKT(chashtOptimalStart),
      endTimeFormatted: formatTimePKT(zawalStart),
      timestampMs: chashtOptimalStart.getTime(),
      endTimestampMs: zawalStart.getTime(),
      shortNoteUr: 'سورج بلند ہونے سے زوال سے قبل تک ۲ تا ۸ (یا ۱۲) رکعت نفل',
      shortNoteAr: 'تُصلى من ارتفاع الشمس إلى قبيل الزوال ركعتين إلى ثماني ركعات',
    },
    {
      key: 'zawal',
      order: 6,
      classification: 'prohibited',
      nameUr: 'زوال (استواءِ شمس)',
      nameAr: 'الزوال (وقت الاستواء)',
      badgeUr: 'ممنوعہ وقت',
      badgeAr: 'وقت نهي',
      timeFormatted: formatTimePKT(zawalStart),
      endTimeFormatted: formatTimePKT(zuhrStart),
      timestampMs: zawalStart.getTime(),
      endTimestampMs: zuhrStart.getTime(),
      shortNoteUr: 'نصف النہار کا ممنوعہ وقت؛ اس دوران کسی بھی نماز کی ادائیگی منع ہے',
      shortNoteAr: 'وقت استواء الشمس في كبد السماء؛ تُنهى فيه الصلاة حتى تزول الشمس',
    },
    {
      key: 'zuhr',
      order: 7,
      classification: 'farz',
      nameUr: 'ظہر',
      nameAr: 'الظهر',
      badgeUr: 'فرض نماز',
      badgeAr: 'صلاة مفروضة',
      timeFormatted: formatTimePKT(zuhrStart),
      endTimeFormatted: formatTimePKT(ptToday.asr),
      timestampMs: zuhrStart.getTime(),
      endTimestampMs: ptToday.asr.getTime(),
      shortNoteUr: '۴ سنتِ مؤکدہ + ۴ فرض + ۲ سنتِ مؤکدہ (+ ۲ نفل)',
      shortNoteAr: '٤ سنة قبلية + ٤ فرض + ٢ سنة بعدية',
    },
    {
      key: 'asr',
      order: 8,
      classification: 'farz',
      nameUr: 'عصر',
      nameAr: 'العصر',
      badgeUr: 'فرض نماز',
      badgeAr: 'صلاة مفروضة',
      timeFormatted: formatTimePKT(ptToday.asr),
      endTimeFormatted: formatTimePKT(maghribTime),
      timestampMs: ptToday.asr.getTime(),
      endTimestampMs: maghribTime.getTime(),
      shortNoteUr: '۴ سنتِ غیر مؤکدہ + ۴ فرض — غروبِ آفتاب سے قبل تک',
      shortNoteAr: '٤ فرض (ويُستحب ٤ قبلها) — إلى قبيل غروب الشمس',
    },
    {
      key: 'maghrib',
      order: 9,
      classification: 'farz',
      nameUr: 'مغرب',
      nameAr: 'المغرب',
      badgeUr: 'فرض نماز',
      badgeAr: 'صلاة مفروضة',
      timeFormatted: formatTimePKT(maghribTime),
      endTimeFormatted: formatTimePKT(ishaTime),
      timestampMs: maghribTime.getTime(),
      endTimestampMs: ishaTime.getTime(),
      shortNoteUr: '۳ فرض + ۲ سنتِ مؤکدہ (+ ۲ نفل) — غروبِ آفتاب کے فوراً بعد',
      shortNoteAr: '٣ فرض + ٢ سنة مؤكدة — بعد غروب الشمس مباشرة',
    },
    {
      key: 'awwabin',
      order: 10,
      classification: 'nafl',
      nameUr: 'اوابین',
      nameAr: 'الأوابين',
      badgeUr: 'نفل نماز',
      badgeAr: 'صلاة نافلة',
      timeFormatted: formatTimePKT(awwabinStart),
      endTimeFormatted: formatTimePKT(ishaTime),
      timestampMs: awwabinStart.getTime(),
      endTimestampMs: ishaTime.getTime(),
      shortNoteUr: 'مغرب کی فرض و سنت کے بعد عشاء تک ۶ رکعت نفل (مختلف فقہی آراء کے ساتھ مستحب)',
      shortNoteAr: 'نافلة بعد المغرب وقبل العشاء (مع بيان اختلاف العلماء في تسمية صلاة الأوابين)',
    },
    {
      key: 'isha',
      order: 11,
      classification: 'farz',
      nameUr: 'عشاء',
      nameAr: 'العشاء',
      badgeUr: 'فرض نماز',
      badgeAr: 'صلاة مفروضة',
      timeFormatted: formatTimePKT(ishaTime),
      endTimeFormatted: formatTimePKT(ptNext.fajr),
      timestampMs: ishaTime.getTime(),
      endTimestampMs: ptNext.fajr.getTime(),
      shortNoteUr: '۴ سنتِ غیر مؤکدہ + ۴ فرض + ۲ سنتِ مؤکدہ + ۳ وتر واجب؛ بعد از عشاء تہجد کا وقت شروع ہوتا ہے',
      shortNoteAr: '٤ فرض + ٢ سنة + الوتر؛ وبعد العشاء يبدأ وقت صلاة الليل والتهجد',
    },
  ];

  // Determine current and next prayer step based on current timestamp
  const nowMs = Date.now();
  let currentStepKey: PrayerStepKey = 'tahajjud';
  let nextStepKey: PrayerStepKey = 'fajr';
  let nextStepTimestampMs = ptNext.fajr.getTime();

  // Order by timestamp for today
  let foundNext = false;
  for (let i = 0; i < schedule.length; i++) {
    const item = schedule[i];
    if (nowMs < item.timestampMs) {
      nextStepKey = item.key;
      nextStepTimestampMs = item.timestampMs;
      currentStepKey = i > 0 ? schedule[i - 1].key : 'isha';
      foundNext = true;
      break;
    }
  }
  if (!foundNext) {
    currentStepKey = 'isha';
    const nextSunnah = new SunnahTimes(ptToday);
    // Next major step is tomorrow's Tahajjud / Fajr
    if (nowMs < nextSunnah.lastThirdOfTheNight.getTime()) {
      nextStepKey = 'tahajjud';
      nextStepTimestampMs = nextSunnah.lastThirdOfTheNight.getTime();
    } else {
      nextStepKey = 'fajr';
      nextStepTimestampMs = ptNext.fajr.getTime();
    }
  }

  const hijri = getHijriDateForParts(year, month, day, config.hijriAdjustmentDays);

  return {
    city,
    dateISO,
    timezone: 'Asia/Karachi',
    method: 'University of Islamic Sciences, Karachi',
    madhab: config.madhab,
    fajrAngle: params.fajrAngle,
    ishaAngle: params.ishaAngle,
    hijri,
    gregorian: {
      formattedUr: `${day} ${GREGORIAN_MONTHS_UR[month - 1]} ${year}ء`,
      formattedAr: `${day} ${GREGORIAN_MONTHS_AR[month - 1]} ${year} م`,
      weekdayUr: WEEKDAYS_UR[weekdayIndex],
      weekdayAr: WEEKDAYS_AR[weekdayIndex],
    },
    nightDurationFormattedUr: `${nightHours} گھنٹے ${nightMins} منٹ`,
    nightDurationFormattedAr: `${nightHours} ساعة و ${nightMins} دقيقة`,
    lastThirdStartFormatted: formatTimePKT(sunnahToday.lastThirdOfTheNight),
    schedule,
    currentStepKey,
    nextStepKey,
    nextStepTimestampMs,
  };
}

export function calculateMonthlyPrayerTimes(
  city: PakistanCity,
  year: number,
  month: number,
  config: PrayerConfig = DEFAULT_PRAYER_CONFIG
): PrayerTimesResponse[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const rows: PrayerTimesResponse[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    rows.push(calculatePakistanPrayerTimes(city, iso, config));
  }
  return rows;
}
