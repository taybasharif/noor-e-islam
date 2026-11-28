import assert from 'node:assert/strict';
import test from 'node:test';
import { PAKISTAN_CITIES, isWithinPakistanBounds } from '../shared/pakistanCities.js';
import { calculatePakistanPrayerTimes } from '../server/prayerEngine.js';
import { db, initializeDatabase } from '../server/db.js';
import { seedInitialContent } from '../server/seedData.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

initializeDatabase();
seedInitialContent();

const EXPECTED_ORDER = [
  'tahajjud',
  'fajr',
  'sunrise',
  'ishraq',
  'chasht',
  'zawal',
  'zuhr',
  'asr',
  'maghrib',
  'awwabin',
  'isha',
];

test('Pakistan Prayer Engine computes exact 11-step sequence for all required cities', () => {
  const testCityIds = ['vehari', 'lahore', 'karachi', 'islamabad', 'multan', 'peshawar'];
  const testDates = ['2026-11-28', '2026-06-21', '2026-01-15'];

  for (const dateISO of testDates) {
    const results = new Map<string, ReturnType<typeof calculatePakistanPrayerTimes>>();

    for (const id of testCityIds) {
      const city = PAKISTAN_CITIES.find((c) => c.id === id);
      assert.ok(city, `City ${id} must exist`);
      const pt = calculatePakistanPrayerTimes(city, dateISO);

      assert.equal(pt.timezone, 'Asia/Karachi');
      assert.equal(pt.fajrAngle, 18);
      assert.equal(pt.ishaAngle, 18);
      assert.equal(pt.madhab, 'hanafi');
      assert.equal(pt.schedule.length, 11);
      assert.deepEqual(
        pt.schedule.map((s) => s.key),
        EXPECTED_ORDER
      );

      // Verify 12-hour AM/PM format & chronological order from Fajr to Isha
      for (let i = 1; i < pt.schedule.length; i++) {
        assert.match(pt.schedule[i].timeFormatted, /\b(AM|PM)\b/);
        if (i >= 2) {
          assert.ok(
            pt.schedule[i].timestampMs > pt.schedule[i - 1].timestampMs,
            `${id} ${dateISO}: ${pt.schedule[i].key} must be after ${pt.schedule[i - 1].key}`
          );
        }
      }
      results.set(id, pt);
    }

    // Lahore (74.35E) must have earlier sunrise/Maghrib than Karachi (67.00E)
    const lahore = results.get('lahore')!;
    const karachi = results.get('karachi')!;
    const vehari = results.get('vehari')!;
    assert.notEqual(
      lahore.schedule[1].timeFormatted,
      karachi.schedule[1].timeFormatted,
      'Lahore and Karachi Fajr times must differ based on coordinates'
    );
    assert.notEqual(
      vehari.schedule[8].timeFormatted,
      karachi.schedule[8].timeFormatted,
      'Vehari and Karachi Maghrib times must differ based on coordinates'
    );
  }
});

test('Pakistan coordinate bounds strictly reject non-Pakistani cities', () => {
  assert.equal(isWithinPakistanBounds(30.0452, 72.3489), true); // Vehari
  assert.equal(isWithinPakistanBounds(24.8607, 67.0011), true); // Karachi
  assert.equal(isWithinPakistanBounds(24.7136, 46.6753), false); // Riyadh
  assert.equal(isWithinPakistanBounds(25.2048, 55.2708), false); // Dubai
});

test('Database contains verified complete Quran (114 Surahs, 6236 Ayat) & Al-Baqarah 2:285-286', () => {
  const surahs = (db.prepare('SELECT COUNT(*) as c FROM quran_surahs').get() as { c: number }).c;
  const ayahs = (db.prepare('SELECT COUNT(*) as c FROM quran_ayahs').get() as { c: number }).c;
  assert.equal(surahs, 114);
  assert.equal(ayahs, 6236);

  const a285 = db
    .prepare('SELECT uthmani_text, urdu_translation FROM quran_ayahs WHERE surah_number = 2 AND ayah_number = 285')
    .get() as { uthmani_text: string; urdu_translation: string };
  const a286 = db
    .prepare('SELECT uthmani_text, urdu_translation FROM quran_ayahs WHERE surah_number = 2 AND ayah_number = 286')
    .get() as { uthmani_text: string; urdu_translation: string };

  assert.ok(a285.uthmani_text.includes('آمَنَ الرَّسُولُ') || a285.uthmani_text.includes('ءَامَنَ ٱلرَّسُولُ'));
  assert.ok(a285.urdu_translation.length > 20);
  assert.ok(a286.uthmani_text.includes('لَا يُكَلِّفُ'));
  assert.ok(a286.urdu_translation.length > 20);
});

test('Database contains 1000 verified entries each for Bukhari, Muslim, and Tirmidhi', () => {
  for (const slug of ['bukhari', 'muslim', 'tirmidhi']) {
    const count = (
      db
        .prepare("SELECT COUNT(*) as c FROM hadith_entries WHERE collection_slug = ? AND verification_status = 'published'")
        .get(slug) as { c: number }
    ).c;
    assert.ok(count >= 1000, `Expected >= 1000 entries for ${slug}, got ${count}`);
  }
});

test('All required Dua categories, Daily Messages, Articles, and Sources exist', () => {
  const categories = db
    .prepare("SELECT DISTINCT category_slug FROM duas WHERE verification_status = 'published'")
    .all() as Array<{ category_slug: string }>;
  const slugs = categories.map((c) => c.category_slug);
  for (const req of ['eating-drinking', 'sleeping', 'home-travel', 'daily-life', 'other-duas']) {
    assert.ok(slugs.includes(req), `Missing dua category ${req}`);
  }

  const msgCount = (db.prepare("SELECT COUNT(*) as c FROM daily_messages WHERE verification_status = 'published'").get() as { c: number }).c;
  assert.ok(msgCount >= 4);

  const artCount = (db.prepare("SELECT COUNT(*) as c FROM islamic_articles WHERE verification_status = 'published'").get() as { c: number }).c;
  assert.ok(artCount >= 3);
});

test('Bilingual dictionary supports Urdu and Arabic with exact required texts', () => {
  assert.equal(
    TRANSLATIONS.ur.contact.introText,
    'اگر کوئی مسلمان اسلامی رہنمائی، دینی مشورہ، اسلامی معلومات یا کسی بھی دینی ضرورت کے سلسلے میں ہم سے رابطہ کرنا چاہتا ہے تو اپنا پیغام ارسال کر سکتا ہے۔ شکریہ۔'
  );
  assert.equal(
    TRANSLATIONS.ar.contact.introText,
    'إذا أراد أي مسلم الحصول على إرشاد إسلامي أو استشارة دينية أو معلومات إسلامية أو المساعدة في أي أمر ديني، فيمكنه إرسال رسالته إلينا. شكرًا لكم.'
  );
  assert.equal(TRANSLATIONS.ur.founderName, 'Anabia');
  assert.equal(TRANSLATIONS.ar.founderName, 'Anabia');
});
