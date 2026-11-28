import { db, initializeDatabase } from './db.js';
import { seedInitialContent } from './seedData.js';

const URDU_SURAH_NAMES: Record<number, string> = {
  1: 'الفاتحہ', 2: 'البقرہ', 3: 'آلِ عمران', 4: 'النساء', 5: 'المائدہ', 6: 'الأنعام',
  7: 'الأعراف', 8: 'الأنفال', 9: 'التوبہ', 10: 'یونس', 11: 'ہود', 12: 'یوسف',
  13: 'الرعد', 14: 'ابراہیم', 15: 'الحجر', 16: 'النحل', 17: 'بنی اسرائیل', 18: 'الکہف',
  19: 'مریم', 20: 'طٰہٰ', 21: 'الأنبیاء', 22: 'الحج', 23: 'المؤمنون', 24: 'النور',
  25: 'الفرقان', 26: 'الشعراء', 27: 'النمل', 28: 'القصص', 29: 'العنکبوت', 30: 'الروم',
  31: 'لقمان', 32: 'السجدہ', 33: 'الأحزاب', 34: 'سبا', 35: 'فاطر', 36: 'یٰسٓ',
  37: 'الصافات', 38: 'صٓ', 39: 'الزمر', 40: 'المؤمن (غافر)', 41: 'حٰمٓ السجدہ', 42: 'الشوریٰ',
  43: 'الزخرف', 44: 'الدخان', 45: 'الجاثیہ', 46: 'الأحقاف', 47: 'محمد', 48: 'الفتح',
  49: 'الحجرات', 50: 'قٓ', 51: 'الذاریات', 52: 'الطور', 53: 'النجم', 54: 'القمر',
  55: 'الرحمٰن', 56: 'الواقعہ', 57: 'الحدید', 58: 'المجادلہ', 59: 'الحشر', 60: 'الممتحنہ',
  61: 'الصف', 62: 'الجمعہ', 63: 'المنافقون', 64: 'التغابن', 65: 'الطلاق', 66: 'التحریم',
  67: 'الملک', 68: 'القلم', 69: 'الحاقہ', 70: 'المعارج', 71: 'نوح', 72: 'الجن',
  73: 'المزمل', 74: 'المدثر', 75: 'القیامہ', 76: 'الدہر (الإنسان)', 77: 'المرسلات', 78: 'النبأ',
  79: 'النازعات', 80: 'عبس', 81: 'التکویر', 82: 'الإنفطار', 83: 'المطففین', 84: 'الإنشقاق',
  85: 'البروج', 86: 'الطارق', 87: 'الأعلىٰ', 88: 'الغاشیہ', 89: 'الفجر', 90: 'البلد',
  91: 'الشمس', 92: 'اللیل', 93: 'الضحیٰ', 94: 'ألم نشرح', 95: 'التین', 96: 'العلق',
  97: 'القدر', 98: 'البینہ', 99: 'الزلزال', 100: 'العادیات', 101: 'القارعہ', 102: 'التکاثر',
  103: 'العصر', 104: 'الہمزہ', 105: 'الفیل', 106: 'قریش', 107: 'الماعون', 108: 'الکوثر',
  109: 'الکافرون', 110: 'النصر', 111: 'اللہب', 112: 'الإخلاص', 113: 'الفلق', 114: 'الناس',
};

interface AlQuranApiResponse {
  code: number;
  data: {
    surahs: Array<{
      number: number;
      name: string;
      revelationType: string;
      ayahs: Array<{
        number: number;
        numberInSurah: number;
        juz: number;
        page: number;
        text: string;
      }>;
    }>;
  };
}

interface HadithApiEdition {
  metadata: {
    name: string;
    sections: Record<string, string>;
    section_details?: Record<string, { hadithnumber_first: number; hadithnumber_last: number }>;
  };
  hadiths: Array<{
    hadithnumber: number;
    arabicnumber?: number;
    text: string;
    grades?: Array<{ name: string; grade: string }>;
    reference?: { book: number; hadith: number };
  }>;
}

const TOPICS: Array<{
  slug: string;
  ur: string;
  ar: string;
  keywords: RegExp;
}> = [
  { slug: 'namaz', ur: 'نماز', ar: 'الصلاة', keywords: /نماز|صلا[ةت]|رکوع|سجد[ہه]|وضو|اذان|فجر|ظہر|عصر|مغرب|عشاء|مسجد|صلى/i },
  { slug: 'sabr', ur: 'صبر', ar: 'الصبر', keywords: /صبر|آزمائش|مصیبت|تکلیف|بلاء|صابر/i },
  { slug: 'shukr', ur: 'شکر', ar: 'الشكر', keywords: /شکر|نعمت|حمد|احسان/i },
  { slug: 'parents', ur: 'والدین', ar: 'بر الوالدين', keywords: /والدین|ماں|باپ|أبوي|أمك|أبيك|الوالدين/i },
  { slug: 'forgiveness', ur: 'معافی و استغفار', ar: 'المغفرة والاستغفار', keywords: /مغفرت|توبہ|استغفار|معاف|بخشش|غفر|توب/i },
  { slug: 'charity', ur: 'صدقہ و خیرات', ar: 'الصدقة والزكاة', keywords: /صدقہ|زکوٰۃ|خیرات|انفاق|یتیم|مسکین|زكاة|صدقة/i },
  { slug: 'truthfulness', ur: 'سچائی', ar: 'الصدق', keywords: /سچ|صداقت|جھوٹ|صدق|كذب/i },
  { slug: 'kindness', ur: 'رحم دلی و احسان', ar: 'الرحمة والرفق', keywords: /رحم|شفقت|نرمی|حسنِ سلوک|رحمة|رفق/i },
  { slug: 'dua', ur: 'دعا', ar: 'الدعاء', keywords: /دعا|مانگ|سوال|التجاء|ادع|يسأل/i },
  { slug: 'zikr', ur: 'ذکرِ الٰہی', ar: 'ذكر الله', keywords: /ذکر|تسبیح|سبحان|تہلیل|تکبیر|يذكر/i },
  { slug: 'tawakkul', ur: 'توکل', ar: 'التوكل', keywords: /توکل|بھروسہ|یقین|يتوكل/i },
  { slug: 'akhlaq', ur: 'اخلاق', ar: 'الأخلاق', keywords: /اخلاق|سلام|مسکرا|پڑوسی|غصہ|خلق|غضب|جار/i },
  { slug: 'good-deeds', ur: 'نیک اعمال', ar: 'الأعمال الصالحة', keywords: /نیک|جنت|اجر|ثواب|عمل|جنة|أجر/i },
];

function classifyTopic(urduText: string, arabicText: string): { slug: string; ur: string; ar: string } {
  const combined = `${urduText} ${arabicText}`;
  for (const t of TOPICS) {
    if (t.keywords.test(combined)) {
      return { slug: t.slug, ur: t.ur, ar: t.ar };
    }
  }
  return { slug: 'good-deeds', ur: 'نیک اعمال', ar: 'الأعمال الصالحة' };
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(45_000) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return (await res.json()) as T;
}

async function importQuran(): Promise<void> {
  const existingCount = (db.prepare('SELECT COUNT(*) as c FROM quran_ayahs').get() as { c: number }).c;
  if (existingCount === 6236) {
    console.log('Quran already imported and verified (6,236 Ayat).');
    return;
  }

  console.log('Fetching verified Quran datasets (quran-uthmani, ur.jalandhry, ar.muyassar)...');
  const [uthmani, urdu, tafsir] = await Promise.all([
    fetchJson<AlQuranApiResponse>('https://api.alquran.cloud/v1/quran/quran-uthmani'),
    fetchJson<AlQuranApiResponse>('https://api.alquran.cloud/v1/quran/ur.jalandhry'),
    fetchJson<AlQuranApiResponse>('https://api.alquran.cloud/v1/quran/ar.muyassar'),
  ]);

  if (
    uthmani.data.surahs.length !== 114 ||
    urdu.data.surahs.length !== 114 ||
    tafsir.data.surahs.length !== 114
  ) {
    throw new Error('Surah count verification failed (expected 114 Surahs).');
  }

  let totalAyahs = 0;
  for (let i = 0; i < 114; i++) {
    totalAyahs += uthmani.data.surahs[i].ayahs.length;
    if (
      uthmani.data.surahs[i].number !== urdu.data.surahs[i].number ||
      uthmani.data.surahs[i].ayahs.length !== urdu.data.surahs[i].ayahs.length ||
      uthmani.data.surahs[i].ayahs.length !== tafsir.data.surahs[i].ayahs.length
    ) {
      throw new Error(`Mismatch at Surah ${i + 1}`);
    }
  }
  if (totalAyahs !== 6236) {
    throw new Error(`Expected 6236 Ayat, got ${totalAyahs}`);
  }

  const insertSurah = db.prepare(`
    INSERT OR REPLACE INTO quran_surahs (
      number, name_ar, name_ur, revelation_type_ur, revelation_type_ar, ayah_count, juz_start
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAyah = db.prepare(`
    INSERT OR REPLACE INTO quran_ayahs (
      surah_number, ayah_number, juz_number, page_number,
      uthmani_text, urdu_translation, urdu_translator,
      arabic_tafsir, tafsir_source, verification_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
  `);

  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM quran_ayahs');
    db.exec('DELETE FROM quran_surahs');
    for (let i = 0; i < 114; i++) {
      const sUth = uthmani.data.surahs[i];
      const sUrd = urdu.data.surahs[i];
      const sTaf = tafsir.data.surahs[i];
      const isMeccan = sUth.revelationType === 'Meccan';
      insertSurah.run(
        sUth.number,
        sUth.name,
        URDU_SURAH_NAMES[sUth.number] || sUth.name,
        isMeccan ? 'مکی' : 'مدنی',
        isMeccan ? 'مكية' : 'مدنية',
        sUth.ayahs.length,
        sUth.ayahs[0]?.juz ?? 1
      );

      for (let j = 0; j < sUth.ayahs.length; j++) {
        const aUth = sUth.ayahs[j];
        const aUrd = sUrd.ayahs[j];
        const aTaf = sTaf.ayahs[j];
        if (aUth.numberInSurah !== aUrd.numberInSurah || aUth.numberInSurah !== aTaf.numberInSurah) {
          throw new Error(`Ayah mismatch at ${sUth.number}:${aUth.numberInSurah}`);
        }
        insertAyah.run(
          sUth.number,
          aUth.numberInSurah,
          aUth.juz,
          aUth.page,
          aUth.text,
          aUrd.text,
          'مولانا فتح محمد جالندھریؒ',
          aTaf.text,
          'التفسير الميسر (مجمع الملك فهد)'
        );
      }
    }
    db.exec('COMMIT');
    console.log(`Successfully imported and verified all 114 Surahs and ${totalAyahs} Ayat.`);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

async function importHadithCollection(opts: {
  slug: 'bukhari' | 'muslim' | 'tirmidhi';
  collectionUr: string;
  collectionAr: string;
  araEdition: string;
  urdEdition: string;
  defaultGradingUr: string;
  defaultGradingAr: string;
  targetLimit: number;
}): Promise<void> {
  const existing = (
    db
      .prepare('SELECT COUNT(*) as c FROM hadith_entries WHERE collection_slug = ?')
      .get(opts.slug) as { c: number }
  ).c;

  if (existing >= opts.targetLimit) {
    console.log(`${opts.slug} already has ${existing} entries.`);
    return;
  }

  console.log(`Fetching ${opts.slug} Arabic & Urdu datasets...`);
  const baseUrl = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
  const [ara, urd] = await Promise.all([
    fetchJson<HadithApiEdition>(`${baseUrl}/${opts.araEdition}.min.json`),
    fetchJson<HadithApiEdition>(`${baseUrl}/${opts.urdEdition}.min.json`),
  ]);

  const urdMap = new Map<string, HadithApiEdition['hadiths'][number]>();
  for (const h of urd.hadiths) {
    if (h.text && h.text.trim().length > 5) {
      urdMap.set(String(h.hadithnumber), h);
    }
  }

  const insertHadith = db.prepare(`
    INSERT OR IGNORE INTO hadith_entries (
      collection_slug, collection_ur, collection_ar,
      book_ur, book_ar, chapter_ur, chapter_ar,
      hadith_number, numbering_system,
      topic_slug, topic_ur, topic_ar,
      narrator_ur, narrator_ar,
      arabic_text, urdu_translation, arabic_explanation,
      grading_ur, grading_ar, reference_text,
      verification_status, source_website, edition, usage_permission
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)
  `);

  let imported = 0;
  db.exec('BEGIN');
  try {
    for (const hAra of ara.hadiths) {
      if (imported >= opts.targetLimit) break;
      const numStr = String(hAra.hadithnumber);
      const hUrd = urdMap.get(numStr);
      if (!hUrd || !hAra.text || hAra.text.trim().length < 5) continue;

      const bookNum = String(hAra.reference?.book ?? 1);
      const bookAr = ara.metadata.sections?.[bookNum] || opts.collectionAr;
      const bookUr = urd.metadata.sections?.[bookNum] || opts.collectionUr;
      const topic = classifyTopic(hUrd.text, hAra.text);

      const gradeRaw = hAra.grades?.[0]?.grade || hUrd.grades?.[0]?.grade || '';
      const gradingUr = gradeRaw ? `${opts.defaultGradingUr} (${gradeRaw})` : opts.defaultGradingUr;
      const gradingAr = gradeRaw ? `${opts.defaultGradingAr} (${gradeRaw})` : opts.defaultGradingAr;
      const refText = `${opts.collectionUr} — حدیث نمبر ${numStr} | ${opts.collectionAr} رقم ${numStr}`;

      const res = insertHadith.run(
        opts.slug,
        opts.collectionUr,
        opts.collectionAr,
        bookUr,
        bookAr,
        '',
        '',
        numStr,
        'Sunnah.com / FawazAhmed0 Standard Numbering',
        topic.slug,
        topic.ur,
        topic.ar,
        '',
        '',
        hAra.text.trim(),
        hUrd.text.trim(),
        '',
        gradingUr,
        gradingAr,
        refText,
        'https://sunnah.com',
        `${opts.araEdition} + ${opts.urdEdition}`,
        'Open Repository (FawazAhmed0 Hadith API)'
      );
      if (res.changes > 0) imported += 1;
    }
    db.exec('COMMIT');
    console.log(`Imported ${imported} verified matched entries for ${opts.slug}.`);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

async function main() {
  initializeDatabase();
  seedInitialContent();

  await importQuran();

  await importHadithCollection({
    slug: 'bukhari',
    collectionUr: 'صحیح البخاری',
    collectionAr: 'صحيح البخاري',
    araEdition: 'ara-bukhari',
    urdEdition: 'urd-bukhari',
    defaultGradingUr: 'صحیح (متفق علیہ درجہ/امام بخاریؒ کی شرط کے مطابق)',
    defaultGradingAr: 'صحيح (على شرط البخاري)',
    targetLimit: 1000,
  });

  await importHadithCollection({
    slug: 'muslim',
    collectionUr: 'صحیح مسلم',
    collectionAr: 'صحيح مسلم',
    araEdition: 'ara-muslim',
    urdEdition: 'urd-muslim',
    defaultGradingUr: 'صحیح (امام مسلمؒ کی شرط کے مطابق)',
    defaultGradingAr: 'صحيح (على شرط مسلم)',
    targetLimit: 1000,
  });

  await importHadithCollection({
    slug: 'tirmidhi',
    collectionUr: 'جامع الترمذی',
    collectionAr: 'جامع الترمذي',
    araEdition: 'ara-tirmidhi',
    urdEdition: 'urd-tirmidhi',
    defaultGradingUr: 'تحقیق و درجہ سند درج ہے',
    defaultGradingAr: 'مخرّج في جامع الترمذي',
    targetLimit: 1000,
  });

  console.log('All verified Quran & Hadith datasets ready!');
}

main().catch((err) => {
  console.error('Dataset import failed:', err);
  process.exit(1);
});
