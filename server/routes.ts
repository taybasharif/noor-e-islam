import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { backup } from 'node:sqlite';
import { Router, type Request, type Response } from 'express';
import { PAKISTAN_CITIES, isWithinPakistanBounds } from '../shared/pakistanCities.js';
import { PakistanCity } from '../shared/types.js';
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  parseCookies,
  requireAdminAuth,
  verifySessionToken,
} from './auth.js';
import { DB_PATH, db, verifyPassword } from './db.js';
import {
  PrayerConfig,
  calculateMonthlyPrayerTimes,
  calculatePakistanPrayerTimes,
  getHijriDateForParts,
  getKarachiDateParts,
} from './prayerEngine.js';

export const apiRouter = Router();

// Simple in-memory rate limiter for contact & login
const rateLimits = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimits.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function getClientIpHash(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

function getAllCities(): PakistanCity[] {
  const customRows = db.prepare('SELECT * FROM custom_cities ORDER BY name_ur ASC').all() as Array<{
    id: string;
    slug: string;
    name_ur: string;
    name_ar: string;
    province_ur: string;
    province_ar: string;
    latitude: number;
    longitude: number;
  }>;
  const customCities: PakistanCity[] = customRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    nameUr: r.name_ur,
    nameAr: r.name_ar,
    provinceUr: r.province_ur,
    provinceAr: r.province_ar,
    latitude: r.latitude,
    longitude: r.longitude,
    isCustom: true,
  }));
  return [...PAKISTAN_CITIES, ...customCities];
}

function findCityById(cityId?: string): PakistanCity {
  const all = getAllCities();
  if (!cityId) return all[0]; // Default: Vehari (or first in Pakistan list)
  return all.find((c) => c.id === cityId || c.slug === cityId) ?? all[0];
}

function getPrayerConfigFromDb(): PrayerConfig {
  const row = db.prepare('SELECT * FROM prayer_settings WHERE id = 1').get() as {
    madhab: 'hanafi' | 'shafi';
    fajr_angle: number;
    isha_angle: number;
    ishraq_offset: number;
    zawal_before: number;
    zawal_after: number;
    awwabin_offset: number;
    hijri_adjustment_days: number;
  };
  return {
    madhab: row?.madhab === 'shafi' ? 'shafi' : 'hanafi',
    fajrAngle: row?.fajr_angle ?? 18,
    ishaAngle: row?.isha_angle ?? 18,
    ishraqOffsetMinutes: row?.ishraq_offset ?? 15,
    zawalBeforeMinutes: row?.zawal_before ?? 5,
    zawalAfterMinutes: row?.zawal_after ?? 5,
    awwabinOffsetMinutes: row?.awwabin_offset ?? 12,
    hijriAdjustmentDays: row?.hijri_adjustment_days ?? 0,
  };
}

// ---------- HEALTH ----------
apiRouter.get('/health', (_req, res) => {
  const surahs = (db.prepare('SELECT COUNT(*) as c FROM quran_surahs').get() as { c: number }).c;
  const ayahs = (db.prepare('SELECT COUNT(*) as c FROM quran_ayahs').get() as { c: number }).c;
  const hadith = (db.prepare("SELECT COUNT(*) as c FROM hadith_entries WHERE verification_status = 'published'").get() as { c: number }).c;
  const duas = (db.prepare("SELECT COUNT(*) as c FROM duas WHERE verification_status = 'published'").get() as { c: number }).c;
  const articles = (db.prepare("SELECT COUNT(*) as c FROM islamic_articles WHERE verification_status = 'published'").get() as { c: number }).c;
  res.json({
    ok: true,
    timezone: 'Asia/Karachi',
    counts: { surahs, ayahs, hadith, duas, articles },
  });
});

// ---------- CITIES (PAKISTAN ONLY) ----------
apiRouter.get('/cities', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const all = getAllCities();
  const filtered = q
    ? all.filter(
        (c) =>
          c.nameUr.toLowerCase().includes(q) ||
          c.nameAr.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          c.provinceUr.toLowerCase().includes(q) ||
          c.provinceAr.toLowerCase().includes(q)
      )
    : all;
  res.json({ cities: filtered });
});

apiRouter.post('/cities/custom', (req, res) => {
  const { nameUr, nameAr, provinceUr, provinceAr, latitude, longitude } = req.body ?? {};
  const lat = Number(latitude);
  const lng = Number(longitude);
  const cleanNameUr = String(nameUr || '').trim();
  const cleanNameAr = String(nameAr || cleanNameUr).trim();

  if (!cleanNameUr || cleanNameUr.length < 2) {
    res.status(400).json({
      errorUr: 'براہِ کرم شہر یا قصبے کا درست نام درج کریں۔',
      errorAr: 'يرجى إدخال اسم صحيح للمدينة أو البلدة.',
    });
    return;
  }

  if (!isWithinPakistanBounds(lat, lng)) {
    res.status(400).json({
      errorUr: 'یہ نظام صرف پاکستان کے مقامات کے لیے ہے (عرضِ بلد 23.5 تا 37.2 اور طولِ بلد 60.8 تا 77.8)۔',
      errorAr: 'هذا النظام مخصص لمدن باكستان فقط (خط العرض 23.5 إلى 37.2 وخط الطول 60.8 إلى 77.8).',
    });
    return;
  }

  const slug =
    'pk-' +
    crypto
      .createHash('md5')
      .update(`${cleanNameUr}-${lat.toFixed(3)}-${lng.toFixed(3)}`)
      .digest('hex')
      .slice(0, 10);

  db.prepare(`
    INSERT OR REPLACE INTO custom_cities (id, slug, name_ur, name_ar, province_ur, province_ar, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug,
    slug,
    cleanNameUr,
    cleanNameAr,
    String(provinceUr || 'پاکستان').trim(),
    String(provinceAr || 'باكستان').trim(),
    lat,
    lng
  );

  const city: PakistanCity = {
    id: slug,
    slug,
    nameUr: cleanNameUr,
    nameAr: cleanNameAr,
    provinceUr: String(provinceUr || 'پاکستان').trim(),
    provinceAr: String(provinceAr || 'باكستان').trim(),
    latitude: lat,
    longitude: lng,
    isCustom: true,
  };
  res.status(201).json({ city });
});

// ---------- PRAYER TIMES (PAKISTAN ONLY) ----------
apiRouter.get('/prayers/today', (req, res) => {
  try {
    const city = findCityById(req.query.cityId ? String(req.query.cityId) : undefined);
    const dateParam = req.query.date ? String(req.query.date) : undefined;
    const config = getPrayerConfigFromDb();
    if (req.query.madhab === 'shafi' || req.query.madhab === 'hanafi') {
      config.madhab = req.query.madhab;
    }
    const result = calculatePakistanPrayerTimes(city, dateParam, config);
    res.json(result);
  } catch {
    res.status(500).json({
      errorUr: 'اوقاتِ نماز کے حساب میں خرابی پیش آئی۔ براہِ کرم دوبارہ کوشش کریں۔',
      errorAr: 'حدث خطأ أثناء حساب مواقيت الصلاة. يرجى المحاولة مرة أخرى.',
    });
  }
});

apiRouter.get('/prayers/monthly', (req, res) => {
  try {
    const city = findCityById(req.query.cityId ? String(req.query.cityId) : undefined);
    const parts = getKarachiDateParts();
    const year = Number(req.query.year) || parts.year;
    const month = Math.min(12, Math.max(1, Number(req.query.month) || parts.month));
    const config = getPrayerConfigFromDb();
    if (req.query.madhab === 'shafi' || req.query.madhab === 'hanafi') {
      config.madhab = req.query.madhab;
    }
    const days = calculateMonthlyPrayerTimes(city, year, month, config);
    res.json({ city, year, month, days });
  } catch {
    res.status(500).json({
      errorUr: 'ماہانہ جدول تیار کرنے میں دشواری پیش آئی۔',
      errorAr: 'تعذر إنشاء الجدول الشهري لمواقيت الصلاة.',
    });
  }
});

// ---------- HIJRI CALENDAR & RAMADAN ----------
apiRouter.get('/calendar/hijri', (req, res) => {
  const parts = getKarachiDateParts();
  const year = Number(req.query.year) || parts.year;
  const month = Math.min(12, Math.max(1, Number(req.query.month) || parts.month));
  const config = getPrayerConfigFromDb();

  const daysInMonth = new Date(year, month, 0).getDate();
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const hijri = getHijriDateForParts(year, month, d, config.hijriAdjustmentDays);
    days.push({
      dateISO: iso,
      gregorianDay: d,
      weekdayIndex: new Date(Date.UTC(year, month - 1, d, 12, 0, 0)).getUTCDay(),
      hijri,
    });
  }

  const todayHijri = getHijriDateForParts(parts.year, parts.month, parts.day, config.hijriAdjustmentDays);
  res.json({ year, month, todayISO: parts.dateISO, todayHijri, adjustmentDays: config.hijriAdjustmentDays, days });
});

apiRouter.get('/ramadan', (req, res) => {
  const city = findCityById(req.query.cityId ? String(req.query.cityId) : undefined);
  const config = getPrayerConfigFromDb();
  const parts = getKarachiDateParts();
  const todayHijri = getHijriDateForParts(parts.year, parts.month, parts.day, config.hijriAdjustmentDays);
  const ramadanRow = db.prepare('SELECT * FROM ramadan_settings WHERE id = 1').get() as {
    hijri_year: number;
    custom_start_date: string | null;
    custom_eid_date: string | null;
    moon_sighting_note_ur: string;
    moon_sighting_note_ar: string;
    banner_active: number;
  };

  // Scan up to 370 days ahead from today to find next Ramadan 1 and Eid-ul-Fitr (1 Shawwal)
  let nextRamadanStartISO = ramadanRow?.custom_start_date || '';
  let nextEidISO = ramadanRow?.custom_eid_date || '';
  let daysUntilRamadan = 0;

  if (todayHijri.month === 9) {
    daysUntilRamadan = 0;
  } else if (!nextRamadanStartISO) {
    for (let offset = 1; offset <= 370; offset++) {
      const probe = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + offset, 12, 0, 0));
      const h = getHijriDateForParts(
        probe.getUTCFullYear(),
        probe.getUTCMonth() + 1,
        probe.getUTCDate(),
        config.hijriAdjustmentDays
      );
      if (h.month === 9 && h.day === 1) {
        nextRamadanStartISO = probe.toISOString().slice(0, 10);
        daysUntilRamadan = offset;
        break;
      }
    }
  } else {
    const startMs = Date.parse(nextRamadanStartISO + 'T00:00:00Z');
    const todayMs = Date.parse(parts.dateISO + 'T00:00:00Z');
    daysUntilRamadan = Math.max(0, Math.round((startMs - todayMs) / 86400000));
  }

  let phase: 'before' | 'during' | 'after' = 'before';
  if (todayHijri.month === 9) {
    phase = 'during';
  } else if (todayHijri.month === 10) {
    phase = 'after';
  }

  // Generate 30-day Sehri/Iftar timetable starting from nextRamadanStartISO (or current Ramadan start)
  let scheduleStartISO = nextRamadanStartISO;
  if (phase === 'during') {
    const probe = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - (todayHijri.day - 1), 12, 0, 0));
    scheduleStartISO = probe.toISOString().slice(0, 10);
  }

  const timetable: Array<{
    ramadanDay: number;
    dateISO: string;
    sehriEnd: string;
    iftarTime: string;
    fajrTime: string;
    maghribTime: string;
  }> = [];

  if (scheduleStartISO) {
    const [sy, sm, sd] = scheduleStartISO.split('-').map(Number);
    for (let i = 0; i < 30; i++) {
      const d = new Date(Date.UTC(sy, sm - 1, sd + i, 12, 0, 0));
      const iso = d.toISOString().slice(0, 10);
      const pt = calculatePakistanPrayerTimes(city, iso, config);
      const fajr = pt.schedule.find((s) => s.key === 'fajr');
      const maghrib = pt.schedule.find((s) => s.key === 'maghrib');
      timetable.push({
        ramadanDay: i + 1,
        dateISO: iso,
        sehriEnd: fajr?.timeFormatted || '',
        iftarTime: maghrib?.timeFormatted || '',
        fajrTime: fajr?.timeFormatted || '',
        maghribTime: maghrib?.timeFormatted || '',
      });
    }
  }

  const todayPrayers = calculatePakistanPrayerTimes(city, parts.dateISO, config);

  res.json({
    city,
    phase,
    todayISO: parts.dateISO,
    todayHijri,
    daysUntilRamadan,
    expectedStartDateISO: scheduleStartISO,
    expectedEidDateISO: nextEidISO,
    moonSightingNoteUr: ramadanRow?.moon_sighting_note_ur || '',
    moonSightingNoteAr: ramadanRow?.moon_sighting_note_ar || '',
    bannerActive: Boolean(ramadanRow?.banner_active ?? 1),
    todaySehri: todayPrayers.schedule.find((s) => s.key === 'fajr')?.timeFormatted || '',
    todayIftar: todayPrayers.schedule.find((s) => s.key === 'maghrib')?.timeFormatted || '',
    timetable,
  });
});

// ---------- QURAN KAREEM ----------
apiRouter.get('/quran/surahs', (_req, res) => {
  const surahs = db.prepare('SELECT * FROM quran_surahs ORDER BY number ASC').all();
  res.json({ surahs });
});

apiRouter.get('/quran/surah/:number', (req, res) => {
  const num = Number(req.params.number);
  if (!Number.isInteger(num) || num < 1 || num > 114) {
    res.status(400).json({
      errorUr: 'سورۃ نمبر ۱ سے ۱۱۴ کے درمیان ہونا چاہیے۔',
      errorAr: 'يجب أن يكون رقم السورة بين ١ و ١١٤.',
    });
    return;
  }
  const surah = db.prepare('SELECT * FROM quran_surahs WHERE number = ?').get(num);
  if (!surah) {
    res.status(404).json({
      errorUr: 'یہ سورۃ ابھی تصدیق کے عمل میں ہے۔',
      errorAr: 'هذه السورة قيد التحقق حالياً.',
    });
    return;
  }
  const ayahs = db
    .prepare(
      "SELECT * FROM quran_ayahs WHERE surah_number = ? AND verification_status = 'published' ORDER BY ayah_number ASC"
    )
    .all(num);
  res.json({ surah, ayahs });
});

apiRouter.get('/quran/juz/:number', (req, res) => {
  const juz = Number(req.params.number);
  if (!Number.isInteger(juz) || juz < 1 || juz > 30) {
    res.status(400).json({
      errorUr: 'پارہ نمبر ۱ سے ۳۰ کے درمیان ہونا چاہیے۔',
      errorAr: 'يجب أن يكون رقم الجزء بين ١ و ٣٠.',
    });
    return;
  }
  const ayahs = db
    .prepare(
      `SELECT a.*, s.name_ar as surah_name_ar, s.name_ur as surah_name_ur
       FROM quran_ayahs a
       JOIN quran_surahs s ON s.number = a.surah_number
       WHERE a.juz_number = ? AND a.verification_status = 'published'
       ORDER BY a.surah_number ASC, a.ayah_number ASC`
    )
    .all(juz);
  res.json({ juz, ayahs });
});

apiRouter.get('/quran/ayah/:surah/:ayah', (req, res) => {
  const surah = Number(req.params.surah);
  const ayah = Number(req.params.ayah);
  const row = db
    .prepare(
      `SELECT a.*, s.name_ar as surah_name_ar, s.name_ur as surah_name_ur
       FROM quran_ayahs a
       JOIN quran_surahs s ON s.number = a.surah_number
       WHERE a.surah_number = ? AND a.ayah_number = ? AND a.verification_status = 'published'`
    )
    .get(surah, ayah);
  if (!row) {
    res.status(404).json({
      errorUr: 'مطلوبہ آیت دستیاب نہیں۔',
      errorAr: 'الآية المطلوبة غير متوفرة.',
    });
    return;
  }
  res.json({ ayah: row });
});

apiRouter.get('/quran/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    res.json({ surahs: [], ayahs: [] });
    return;
  }
  const like = `%${q}%`;
  const surahs = db
    .prepare('SELECT * FROM quran_surahs WHERE name_ar LIKE ? OR name_ur LIKE ? LIMIT 20')
    .all(like, like);
  const ayahs = db
    .prepare(
      `SELECT a.*, s.name_ar as surah_name_ar, s.name_ur as surah_name_ur
       FROM quran_ayahs a
       JOIN quran_surahs s ON s.number = a.surah_number
       WHERE a.verification_status = 'published'
         AND (a.uthmani_text LIKE ? OR a.urdu_translation LIKE ? OR a.arabic_tafsir LIKE ?)
       LIMIT 40`
    )
    .all(like, like, like);
  res.json({ surahs, ayahs });
});

apiRouter.get('/quran/daily-ayah', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as c FROM quran_ayahs WHERE verification_status = 'published'").get() as { c: number }).c;
  if (total === 0) {
    res.status(404).json({
      errorUr: 'قرآنی ڈیٹا ابھی تصدیق کے عمل میں ہے۔',
      errorAr: 'البيانات القرآنية قيد التحقق.',
    });
    return;
  }
  const parts = getKarachiDateParts();
  const daySeed = parts.year * 372 + parts.month * 31 + parts.day;
  const offset = daySeed % total;
  const ayah = db
    .prepare(
      `SELECT a.*, s.name_ar as surah_name_ar, s.name_ur as surah_name_ur
       FROM quran_ayahs a
       JOIN quran_surahs s ON s.number = a.surah_number
       WHERE a.verification_status = 'published'
       ORDER BY a.id ASC
       LIMIT 1 OFFSET ?`
    )
    .get(offset);
  res.json({ ayah, dateISO: parts.dateISO });
});

// ---------- HADITH LIBRARY ----------
apiRouter.get('/hadith/daily', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as c FROM hadith_entries WHERE verification_status = 'published'").get() as { c: number }).c;
  if (total === 0) {
    res.status(404).json({
      errorUr: 'روزانہ حدیث ابھی دستیاب نہیں۔',
      errorAr: 'الحديث اليومي غير متوفر حالياً.',
    });
    return;
  }
  const parts = getKarachiDateParts();
  const dayIndex = Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000);
  const offset = ((dayIndex % total) + total) % total;
  const hadith = db
    .prepare(
      "SELECT * FROM hadith_entries WHERE verification_status = 'published' ORDER BY id ASC LIMIT 1 OFFSET ?"
    )
    .get(offset);
  res.json({ hadith, dateISO: parts.dateISO });
});

apiRouter.get('/hadith', (req, res) => {
  const collection = String(req.query.collection || '').trim();
  const topic = String(req.query.topic || '').trim();
  const q = String(req.query.q || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const conditions: string[] = ["verification_status = 'published'"];
  const params: Array<string | number> = [];

  if (collection) {
    conditions.push('collection_slug = ?');
    params.push(collection);
  }
  if (topic) {
    conditions.push('topic_slug = ?');
    params.push(topic);
  }
  if (q) {
    conditions.push('(arabic_text LIKE ? OR urdu_translation LIKE ? OR hadith_number LIKE ? OR book_ur LIKE ? OR book_ar LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  const where = conditions.join(' AND ');
  const totalRow = db.prepare(`SELECT COUNT(*) as c FROM hadith_entries WHERE ${where}`).get(...params) as { c: number };
  const items = db
    .prepare(`SELECT * FROM hadith_entries WHERE ${where} ORDER BY id ASC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  const collectionStats = db
    .prepare("SELECT collection_slug, COUNT(*) as count FROM hadith_entries WHERE verification_status = 'published' GROUP BY collection_slug")
    .all();

  res.json({
    total: totalRow.c,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(totalRow.c / limit)),
    items,
    collectionStats,
  });
});

apiRouter.get('/hadith/:id', (req, res) => {
  const id = Number(req.params.id);
  const hadith = db
    .prepare("SELECT * FROM hadith_entries WHERE id = ? AND verification_status = 'published'")
    .get(id);
  if (!hadith) {
    res.status(404).json({
      errorUr: 'مطلوبہ حدیث موجود نہیں ہے۔',
      errorAr: 'الحديث المطلوب غير موجود.',
    });
    return;
  }
  res.json({ hadith });
});

// ---------- DUAS ----------
apiRouter.get('/duas', (req, res) => {
  const category = String(req.query.category || '').trim();
  const q = String(req.query.q || '').trim();
  const conditions = ["verification_status = 'published'"];
  const params: string[] = [];

  if (category) {
    conditions.push('category_slug = ?');
    params.push(category);
  }
  if (q) {
    conditions.push('(title_ur LIKE ? OR title_ar LIKE ? OR arabic_text LIKE ? OR urdu_translation LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const items = db
    .prepare(`SELECT * FROM duas WHERE ${conditions.join(' AND ')} ORDER BY id ASC`)
    .all(...params);
  res.json({ duas: items });
});

apiRouter.get('/duas/:slug', (req, res) => {
  const dua = db
    .prepare("SELECT * FROM duas WHERE slug = ? AND verification_status = 'published'")
    .get(req.params.slug);
  if (!dua) {
    res.status(404).json({
      errorUr: 'مطلوبہ دعا موجود نہیں ہے۔',
      errorAr: 'الدعاء المطلوب غير موجود.',
    });
    return;
  }
  res.json({ dua });
});

// ---------- DAILY ISLAMIC MESSAGE ----------
apiRouter.get('/daily-message', (_req, res) => {
  const parts = getKarachiDateParts();
  let msg = db
    .prepare("SELECT * FROM daily_messages WHERE scheduled_date = ? AND verification_status = 'published'")
    .get(parts.dateISO);
  if (!msg) {
    const total = (db.prepare("SELECT COUNT(*) as c FROM daily_messages WHERE verification_status = 'published'").get() as { c: number }).c;
    if (total > 0) {
      const dayIndex = Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000);
      const offset = ((dayIndex % total) + total) % total;
      msg = db
        .prepare("SELECT * FROM daily_messages WHERE verification_status = 'published' ORDER BY id ASC LIMIT 1 OFFSET ?")
        .get(offset);
    }
  }
  res.json({ message: msg || null, dateISO: parts.dateISO });
});

// ---------- ARTICLES ----------
apiRouter.get('/articles', (req, res) => {
  const category = String(req.query.category || '').trim();
  const q = String(req.query.q || '').trim();
  const conditions = ["verification_status = 'published'"];
  const params: string[] = [];
  if (category) {
    conditions.push('category_slug = ?');
    params.push(category);
  }
  if (q) {
    conditions.push('(title_ur LIKE ? OR title_ar LIKE ? OR summary_ur LIKE ? OR summary_ar LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  const articles = db
    .prepare(`SELECT * FROM islamic_articles WHERE ${conditions.join(' AND ')} ORDER BY id DESC`)
    .all(...params);
  res.json({ articles });
});

apiRouter.get('/articles/:slug', (req, res) => {
  const article = db
    .prepare("SELECT * FROM islamic_articles WHERE slug = ? AND verification_status = 'published'")
    .get(req.params.slug);
  if (!article) {
    res.status(404).json({
      errorUr: 'مطلوبہ مضمون موجود نہیں ہے۔',
      errorAr: 'المقال المطلوب غير موجود.',
    });
    return;
  }
  res.json({ article });
});

// ---------- SOURCES & SEO ----------
apiRouter.get('/sources', (_req, res) => {
  const sources = db.prepare('SELECT * FROM content_sources ORDER BY id ASC').all();
  res.json({ sources });
});

apiRouter.get('/seo', (_req, res) => {
  const seo = db.prepare('SELECT * FROM seo_settings WHERE id = 1').get();
  const overrides = db.prepare('SELECT key_path, value_ur, value_ar FROM translation_overrides').all();
  res.json({ seo, overrides });
});

// ---------- CONTACT US (NO PUBLIC EMAIL/PHONE) ----------
apiRouter.post('/contact', (req, res) => {
  const ipHash = getClientIpHash(req);
  if (!checkRateLimit(`contact:${ipHash}`, 5, 10 * 60 * 1000)) {
    res.status(429).json({
      errorUr: 'آپ نے تھوڑی دیر میں متعدد پیغامات بھیجے ہیں۔ براہِ کرم چند منٹ بعد کوشش کریں۔',
      errorAr: 'لقد أرسلت عدة رسائل مؤخراً. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.',
    });
    return;
  }

  const { name, message, language, websiteUrl } = req.body ?? {};
  // Honeypot anti-spam check
  if (websiteUrl && String(websiteUrl).trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const cleanMessage = String(message || '').trim();
  const cleanName = String(name || '').trim().slice(0, 120);
  const cleanLang = language === 'ar' ? 'ar' : 'ur';

  if (cleanMessage.length < 5 || cleanMessage.length > 3000) {
    res.status(400).json({
      errorUr: 'براہِ کرم کم از کم ۵ حروف اور زیادہ سے زیادہ ۳۰۰۰ حروف پر مشتمل واضح پیغام تحریر کریں۔',
      errorAr: 'يرجى كتابة رسالة واضحة تتراوح بين ٥ و ٣٠٠٠ حرف.',
    });
    return;
  }

  db.prepare(`
    INSERT INTO contact_messages (sender_name, message, language, ip_hash, status)
    VALUES (?, ?, ?, ?, 'unread')
  `).run(cleanName, cleanMessage, cleanLang, ipHash);

  res.status(201).json({
    ok: true,
    messageUr: 'جزاک اللہ خیراً! آپ کا پیغام کامیابی سے موصول ہو گیا ہے۔',
    messageAr: 'جزاكم الله خيراً! تم استلام رسالتكم بنجاح.',
  });
});

// ---------- ADMIN AUTH ----------
apiRouter.post('/admin/login', (req, res) => {
  const ipHash = getClientIpHash(req);
  if (!checkRateLimit(`login:${ipHash}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({
      errorUr: 'لاگ ان کی متعدد ناکام کوششیں۔ براہِ کرم ۱۵ منٹ بعد کوشش کریں۔',
      errorAr: 'محاولات تسجيل دخول كثيرة. يرجى المحاولة بعد ١٥ دقيقة.',
    });
    return;
  }

  const { username, password } = req.body ?? {};
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');

  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(cleanUser) as
    | { id: number; username: string; password_hash: string; display_name: string }
    | undefined;

  if (!user || !verifyPassword(cleanPass, user.password_hash)) {
    res.status(401).json({
      errorUr: 'صارف نام یا پاس ورڈ درست نہیں ہے۔',
      errorAr: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    });
    return;
  }

  const token = createSessionToken({
    userId: user.id,
    username: user.username,
    displayName: user.display_name,
  });

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    ok: true,
    user: { username: user.username, displayName: user.display_name },
  });
});

apiRouter.post('/admin/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

apiRouter.get('/admin/session', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!payload) {
    res.json({ authenticated: false });
    return;
  }
  res.json({
    authenticated: true,
    user: { username: payload.username, displayName: payload.displayName },
  });
});

// ---------- PROTECTED ADMIN ROUTES ----------
apiRouter.get('/admin/overview', requireAdminAuth, (_req, res) => {
  const unreadMessages = (db.prepare("SELECT COUNT(*) as c FROM contact_messages WHERE status = 'unread'").get() as { c: number }).c;
  const totalMessages = (db.prepare('SELECT COUNT(*) as c FROM contact_messages').get() as { c: number }).c;
  const articles = (db.prepare('SELECT COUNT(*) as c FROM islamic_articles').get() as { c: number }).c;
  const hadith = (db.prepare('SELECT COUNT(*) as c FROM hadith_entries').get() as { c: number }).c;
  const unverifiedHadith = (db.prepare("SELECT COUNT(*) as c FROM hadith_entries WHERE verification_status != 'published'").get() as { c: number }).c;
  const duas = (db.prepare('SELECT COUNT(*) as c FROM duas').get() as { c: number }).c;
  const ayahs = (db.prepare('SELECT COUNT(*) as c FROM quran_ayahs').get() as { c: number }).c;
  const dailyMessages = (db.prepare('SELECT COUNT(*) as c FROM daily_messages').get() as { c: number }).c;

  res.json({
    stats: {
      unreadMessages,
      totalMessages,
      articles,
      hadith,
      unverifiedHadith,
      duas,
      ayahs,
      dailyMessages,
    },
  });
});

apiRouter.get('/admin/messages', requireAdminAuth, (_req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200').all();
  res.json({ messages });
});

apiRouter.patch('/admin/messages/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const { status, adminNotes } = req.body ?? {};
  const validStatus = ['unread', 'reviewed', 'archived'].includes(status) ? status : 'reviewed';
  db.prepare('UPDATE contact_messages SET status = ?, admin_notes = ? WHERE id = ?').run(
    validStatus,
    String(adminNotes || ''),
    id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/messages/:id', requireAdminAuth, (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Admin Articles CRUD + Verification Status
apiRouter.get('/admin/articles', requireAdminAuth, (_req, res) => {
  const articles = db.prepare('SELECT * FROM islamic_articles ORDER BY id DESC').all();
  res.json({ articles });
});

apiRouter.post('/admin/articles', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const slug = String(b.slug || `article-${Date.now()}`).trim();
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'draft';
  const publishedAt = status === 'published' ? new Date().toISOString() : null;
  const info = db.prepare(`
    INSERT INTO islamic_articles (
      slug, category_slug, category_ur, category_ar,
      title_ur, title_ar, summary_ur, summary_ar,
      body_ur, body_ar, references_text,
      seo_title_ur, seo_title_ar, seo_desc_ur, seo_desc_ar,
      verification_status, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug,
    String(b.category_slug || 'general'),
    String(b.category_ur || 'عمومی'),
    String(b.category_ar || 'عام'),
    String(b.title_ur || ''),
    String(b.title_ar || ''),
    String(b.summary_ur || ''),
    String(b.summary_ar || ''),
    String(b.body_ur || ''),
    String(b.body_ar || ''),
    String(b.references_text || ''),
    String(b.seo_title_ur || ''),
    String(b.seo_title_ar || ''),
    String(b.seo_desc_ur || ''),
    String(b.seo_desc_ar || ''),
    status,
    publishedAt
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

apiRouter.put('/admin/articles/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body ?? {};
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'draft';
  const publishedAt = status === 'published' ? new Date().toISOString() : null;
  db.prepare(`
    UPDATE islamic_articles SET
      category_slug = ?, category_ur = ?, category_ar = ?,
      title_ur = ?, title_ar = ?, summary_ur = ?, summary_ar = ?,
      body_ur = ?, body_ar = ?, references_text = ?,
      seo_title_ur = ?, seo_title_ar = ?, seo_desc_ur = ?, seo_desc_ar = ?,
      verification_status = ?, published_at = COALESCE(published_at, ?)
    WHERE id = ?
  `).run(
    String(b.category_slug || 'general'),
    String(b.category_ur || 'عمومی'),
    String(b.category_ar || 'عام'),
    String(b.title_ur || ''),
    String(b.title_ar || ''),
    String(b.summary_ur || ''),
    String(b.summary_ar || ''),
    String(b.body_ur || ''),
    String(b.body_ar || ''),
    String(b.references_text || ''),
    String(b.seo_title_ur || ''),
    String(b.seo_title_ar || ''),
    String(b.seo_desc_ur || ''),
    String(b.seo_desc_ar || ''),
    status,
    publishedAt,
    id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/articles/:id', requireAdminAuth, (req, res) => {
  db.prepare('DELETE FROM islamic_articles WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Admin Hadith Management
apiRouter.get('/admin/hadith', requireAdminAuth, (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 50);
  const items = db.prepare('SELECT * FROM hadith_entries ORDER BY id DESC LIMIT ?').all(limit);
  res.json({ items });
});

apiRouter.post('/admin/hadith', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'under_verification';
  const info = db.prepare(`
    INSERT INTO hadith_entries (
      collection_slug, collection_ur, collection_ar,
      book_ur, book_ar, chapter_ur, chapter_ar,
      hadith_number, numbering_system, topic_slug, topic_ur, topic_ar,
      narrator_ur, narrator_ar, arabic_text, urdu_translation, arabic_explanation,
      grading_ur, grading_ar, reference_text, verification_status, source_website, edition
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(b.collection_slug || 'bukhari'),
    String(b.collection_ur || 'صحیح البخاری'),
    String(b.collection_ar || 'صحيح البخاري'),
    String(b.book_ur || ''),
    String(b.book_ar || ''),
    String(b.chapter_ur || ''),
    String(b.chapter_ar || ''),
    String(b.hadith_number || ''),
    String(b.numbering_system || 'International / Sunnah.com'),
    String(b.topic_slug || 'general'),
    String(b.topic_ur || 'عمومی'),
    String(b.topic_ar || 'عام'),
    String(b.narrator_ur || ''),
    String(b.narrator_ar || ''),
    String(b.arabic_text || ''),
    String(b.urdu_translation || ''),
    String(b.arabic_explanation || ''),
    String(b.grading_ur || ''),
    String(b.grading_ar || ''),
    String(b.reference_text || ''),
    status,
    String(b.source_website || 'https://sunnah.com'),
    String(b.edition || 'Admin Verified Edition')
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

apiRouter.put('/admin/hadith/:id', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'under_verification';
  db.prepare(`
    UPDATE hadith_entries SET
      arabic_text = ?, urdu_translation = ?, arabic_explanation = ?,
      grading_ur = ?, grading_ar = ?, reference_text = ?, verification_status = ?
    WHERE id = ?
  `).run(
    String(b.arabic_text || ''),
    String(b.urdu_translation || ''),
    String(b.arabic_explanation || ''),
    String(b.grading_ur || ''),
    String(b.grading_ar || ''),
    String(b.reference_text || ''),
    status,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

// Admin Duas
apiRouter.get('/admin/duas', requireAdminAuth, (_req, res) => {
  res.json({ duas: db.prepare('SELECT * FROM duas ORDER BY id DESC').all() });
});

apiRouter.post('/admin/duas', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const slug = String(b.slug || `dua-${Date.now()}`).trim();
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'under_verification';
  const info = db.prepare(`
    INSERT INTO duas (
      slug, category_slug, category_ur, category_ar,
      title_ur, title_ar, arabic_text, urdu_translation,
      arabic_explanation, reference_text, verification_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug,
    String(b.category_slug || 'other-duas'),
    String(b.category_ur || 'دیگر مسنون دعائیں'),
    String(b.category_ar || 'أدعية مأثورة متنوعة'),
    String(b.title_ur || ''),
    String(b.title_ar || ''),
    String(b.arabic_text || ''),
    String(b.urdu_translation || ''),
    String(b.arabic_explanation || ''),
    String(b.reference_text || ''),
    status
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

apiRouter.put('/admin/duas/:id', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'under_verification';
  db.prepare(`
    UPDATE duas SET
      title_ur = ?, title_ar = ?, arabic_text = ?, urdu_translation = ?,
      arabic_explanation = ?, reference_text = ?, verification_status = ?
    WHERE id = ?
  `).run(
    String(b.title_ur || ''),
    String(b.title_ar || ''),
    String(b.arabic_text || ''),
    String(b.urdu_translation || ''),
    String(b.arabic_explanation || ''),
    String(b.reference_text || ''),
    status,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

// Admin Daily Messages
apiRouter.get('/admin/daily-messages', requireAdminAuth, (_req, res) => {
  res.json({ messages: db.prepare('SELECT * FROM daily_messages ORDER BY scheduled_date DESC').all() });
});

apiRouter.post('/admin/daily-messages', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const status = ['draft', 'under_verification', 'verified', 'published', 'unverified'].includes(b.verification_status)
    ? b.verification_status
    : 'under_verification';
  const info = db.prepare(`
    INSERT OR REPLACE INTO daily_messages (
      scheduled_date, topic_ur, topic_ar, title_ur, title_ar,
      source_type, arabic_text, urdu_translation,
      lesson_ur, lesson_ar, explanation_ur, explanation_ar,
      reference_text, verification_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(b.scheduled_date || getKarachiDateParts().dateISO),
    String(b.topic_ur || ''),
    String(b.topic_ar || ''),
    String(b.title_ur || ''),
    String(b.title_ar || ''),
    b.source_type === 'quran' ? 'quran' : 'hadith',
    String(b.arabic_text || ''),
    String(b.urdu_translation || ''),
    String(b.lesson_ur || ''),
    String(b.lesson_ar || ''),
    String(b.explanation_ur || ''),
    String(b.explanation_ar || ''),
    String(b.reference_text || ''),
    status
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

// Admin Prayer, Hijri & Ramadan Settings
apiRouter.get('/admin/settings', requireAdminAuth, (_req, res) => {
  res.json({
    prayerSettings: db.prepare('SELECT * FROM prayer_settings WHERE id = 1').get(),
    ramadanSettings: db.prepare('SELECT * FROM ramadan_settings WHERE id = 1').get(),
    seoSettings: db.prepare('SELECT * FROM seo_settings WHERE id = 1').get(),
    sources: db.prepare('SELECT * FROM content_sources ORDER BY id ASC').all(),
    translations: db.prepare('SELECT * FROM translation_overrides ORDER BY id DESC').all(),
  });
});

apiRouter.put('/admin/prayer-settings', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  db.prepare(`
    UPDATE prayer_settings SET
      madhab = ?, fajr_angle = ?, isha_angle = ?,
      ishraq_offset = ?, zawal_before = ?, zawal_after = ?,
      awwabin_offset = ?, hijri_adjustment_days = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    b.madhab === 'shafi' ? 'shafi' : 'hanafi',
    Number(b.fajr_angle) || 18,
    Number(b.isha_angle) || 18,
    Number(b.ishraq_offset) || 15,
    Number(b.zawal_before) || 5,
    Number(b.zawal_after) || 5,
    Number(b.awwabin_offset) || 12,
    Math.max(-3, Math.min(3, Number(b.hijri_adjustment_days) || 0))
  );
  res.json({ ok: true });
});

apiRouter.put('/admin/ramadan-settings', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  db.prepare(`
    UPDATE ramadan_settings SET
      hijri_year = ?, custom_start_date = ?, custom_eid_date = ?,
      moon_sighting_note_ur = ?, moon_sighting_note_ar = ?,
      banner_active = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    Number(b.hijri_year) || 1448,
    b.custom_start_date ? String(b.custom_start_date) : null,
    b.custom_eid_date ? String(b.custom_eid_date) : null,
    String(b.moon_sighting_note_ur || ''),
    String(b.moon_sighting_note_ar || ''),
    b.banner_active ? 1 : 0
  );
  res.json({ ok: true });
});

apiRouter.put('/admin/seo-settings', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  db.prepare(`
    UPDATE seo_settings SET
      site_title_ur = ?, site_title_ar = ?,
      site_desc_ur = ?, site_desc_ar = ?,
      google_verification_token = ?, adsense_enabled = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
    String(b.site_title_ur || ''),
    String(b.site_title_ar || ''),
    String(b.site_desc_ur || ''),
    String(b.site_desc_ar || ''),
    String(b.google_verification_token || ''),
    b.adsense_enabled ? 1 : 0
  );
  res.json({ ok: true });
});

apiRouter.put('/admin/translations', requireAdminAuth, (req, res) => {
  const { key_path, value_ur, value_ar } = req.body ?? {};
  if (!key_path) {
    res.status(400).json({ errorUr: 'کلید درکار ہے۔', errorAr: 'المفتاح مطلوب.' });
    return;
  }
  db.prepare(`
    INSERT INTO translation_overrides (key_path, value_ur, value_ar, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(key_path) DO UPDATE SET
      value_ur = excluded.value_ur,
      value_ar = excluded.value_ar,
      updated_at = datetime('now')
  `).run(String(key_path), String(value_ur || ''), String(value_ar || ''));
  res.json({ ok: true });
});

apiRouter.post('/admin/sources', requireAdminAuth, (req, res) => {
  const b = req.body ?? {};
  const info = db.prepare(`
    INSERT INTO content_sources (
      content_type, source_website, original_book, translator_or_edition,
      reference_number, content_version, verification_status, usage_permission,
      notes_ur, notes_ar
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(b.content_type || ''),
    String(b.source_website || ''),
    String(b.original_book || ''),
    String(b.translator_or_edition || ''),
    String(b.reference_number || ''),
    String(b.content_version || '1.0'),
    String(b.verification_status || 'verified'),
    String(b.usage_permission || ''),
    String(b.notes_ur || ''),
    String(b.notes_ar || '')
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

apiRouter.post('/admin/backup', requireAdminAuth, async (_req, res) => {
  try {
    const backupDir = path.join(path.dirname(DB_PATH), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const filename = `noor-e-islam-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`;
    const dest = path.join(backupDir, filename);
    await backup(db, dest);
    res.json({ ok: true, filename });
  } catch {
    res.status(500).json({
      errorUr: 'بیک اپ بنانے میں خرابی پیش آئی۔',
      errorAr: 'حدث خطأ أثناء إنشاء النسخة الاحتياطية.',
    });
  }
});
