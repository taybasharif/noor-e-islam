import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_DB_PATH = path.resolve(process.cwd(), 'data', 'noor-e-islam.db');
const DATA_DIR = IS_SERVERLESS ? '/tmp/noor-e-islam-data' : path.resolve(process.cwd(), 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const DB_PATH = path.join(DATA_DIR, 'noor-e-islam.db');

if (IS_SERVERLESS && !fs.existsSync(DB_PATH) && fs.existsSync(BUNDLED_DB_PATH)) {
  fs.copyFileSync(BUNDLED_DB_PATH, DB_PATH);
}

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS custom_cities (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name_ur TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      province_ur TEXT NOT NULL,
      province_ar TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS prayer_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      madhab TEXT NOT NULL DEFAULT 'hanafi',
      fajr_angle REAL NOT NULL DEFAULT 18,
      isha_angle REAL NOT NULL DEFAULT 18,
      ishraq_offset INTEGER NOT NULL DEFAULT 15,
      zawal_before INTEGER NOT NULL DEFAULT 5,
      zawal_after INTEGER NOT NULL DEFAULT 5,
      awwabin_offset INTEGER NOT NULL DEFAULT 12,
      hijri_adjustment_days INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ramadan_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hijri_year INTEGER NOT NULL DEFAULT 1448,
      custom_start_date TEXT,
      custom_eid_date TEXT,
      moon_sighting_note_ur TEXT NOT NULL DEFAULT '',
      moon_sighting_note_ar TEXT NOT NULL DEFAULT '',
      banner_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'ur',
      ip_hash TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'unread',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quran_surahs (
      number INTEGER PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_ur TEXT NOT NULL,
      revelation_type_ur TEXT NOT NULL,
      revelation_type_ar TEXT NOT NULL,
      ayah_count INTEGER NOT NULL,
      juz_start INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS quran_ayahs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surah_number INTEGER NOT NULL,
      ayah_number INTEGER NOT NULL,
      juz_number INTEGER NOT NULL,
      page_number INTEGER NOT NULL DEFAULT 1,
      uthmani_text TEXT NOT NULL,
      urdu_translation TEXT NOT NULL,
      urdu_translator TEXT NOT NULL,
      arabic_tafsir TEXT NOT NULL DEFAULT '',
      tafsir_source TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'published',
      UNIQUE(surah_number, ayah_number),
      FOREIGN KEY(surah_number) REFERENCES quran_surahs(number)
    );

    CREATE INDEX IF NOT EXISTS idx_quran_ayahs_surah ON quran_ayahs(surah_number, ayah_number);
    CREATE INDEX IF NOT EXISTS idx_quran_ayahs_juz ON quran_ayahs(juz_number);

    CREATE TABLE IF NOT EXISTS hadith_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection_slug TEXT NOT NULL,
      collection_ur TEXT NOT NULL,
      collection_ar TEXT NOT NULL,
      book_ur TEXT NOT NULL,
      book_ar TEXT NOT NULL,
      chapter_ur TEXT NOT NULL DEFAULT '',
      chapter_ar TEXT NOT NULL DEFAULT '',
      hadith_number TEXT NOT NULL,
      numbering_system TEXT NOT NULL,
      topic_slug TEXT NOT NULL DEFAULT 'general',
      topic_ur TEXT NOT NULL DEFAULT 'عمومی',
      topic_ar TEXT NOT NULL DEFAULT 'عام',
      narrator_ur TEXT NOT NULL DEFAULT '',
      narrator_ar TEXT NOT NULL DEFAULT '',
      arabic_text TEXT NOT NULL,
      urdu_translation TEXT NOT NULL,
      arabic_explanation TEXT NOT NULL DEFAULT '',
      grading_ur TEXT NOT NULL DEFAULT '',
      grading_ar TEXT NOT NULL DEFAULT '',
      reference_text TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'published',
      source_website TEXT NOT NULL,
      edition TEXT NOT NULL,
      usage_permission TEXT NOT NULL DEFAULT 'Open / Licensed Dataset',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(collection_slug, hadith_number, numbering_system)
    );

    CREATE INDEX IF NOT EXISTS idx_hadith_collection ON hadith_entries(collection_slug, verification_status);
    CREATE INDEX IF NOT EXISTS idx_hadith_topic ON hadith_entries(topic_slug, verification_status);

    CREATE TABLE IF NOT EXISTS duas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      category_slug TEXT NOT NULL,
      category_ur TEXT NOT NULL,
      category_ar TEXT NOT NULL,
      title_ur TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      arabic_text TEXT NOT NULL,
      urdu_translation TEXT NOT NULL,
      arabic_explanation TEXT NOT NULL DEFAULT '',
      reference_text TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'published',
      source_website TEXT NOT NULL DEFAULT 'Sunnah.com (Reference Verified)',
      edition TEXT NOT NULL DEFAULT 'Hisn al-Muslim / Sahih Collections',
      usage_permission TEXT NOT NULL DEFAULT 'Verified Sunnah Text'
    );

    CREATE TABLE IF NOT EXISTS daily_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheduled_date TEXT UNIQUE NOT NULL,
      topic_ur TEXT NOT NULL,
      topic_ar TEXT NOT NULL,
      title_ur TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'hadith',
      arabic_text TEXT NOT NULL,
      urdu_translation TEXT NOT NULL,
      lesson_ur TEXT NOT NULL,
      lesson_ar TEXT NOT NULL,
      explanation_ur TEXT NOT NULL,
      explanation_ar TEXT NOT NULL,
      reference_text TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS islamic_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      category_slug TEXT NOT NULL,
      category_ur TEXT NOT NULL,
      category_ar TEXT NOT NULL,
      title_ur TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      summary_ur TEXT NOT NULL,
      summary_ar TEXT NOT NULL,
      body_ur TEXT NOT NULL,
      body_ar TEXT NOT NULL,
      references_text TEXT NOT NULL,
      seo_title_ur TEXT NOT NULL DEFAULT '',
      seo_title_ar TEXT NOT NULL DEFAULT '',
      seo_desc_ur TEXT NOT NULL DEFAULT '',
      seo_desc_ar TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'published',
      published_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS content_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_type TEXT NOT NULL,
      source_website TEXT NOT NULL,
      original_book TEXT NOT NULL,
      translator_or_edition TEXT NOT NULL,
      reference_number TEXT NOT NULL DEFAULT '',
      content_version TEXT NOT NULL DEFAULT '1.0',
      verification_status TEXT NOT NULL DEFAULT 'verified',
      usage_permission TEXT NOT NULL,
      notes_ur TEXT NOT NULL DEFAULT '',
      notes_ar TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS seo_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_title_ur TEXT NOT NULL,
      site_title_ar TEXT NOT NULL,
      site_desc_ur TEXT NOT NULL,
      site_desc_ar TEXT NOT NULL,
      google_verification_token TEXT NOT NULL DEFAULT '',
      adsense_enabled INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS translation_overrides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key_path TEXT UNIQUE NOT NULL,
      value_ur TEXT NOT NULL DEFAULT '',
      value_ar TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed singleton configuration rows
  db.prepare(`
    INSERT OR IGNORE INTO prayer_settings (id, madhab, fajr_angle, isha_angle, ishraq_offset, zawal_before, zawal_after, awwabin_offset, hijri_adjustment_days)
    VALUES (1, 'hanafi', 18, 18, 15, 5, 5, 12, 0)
  `).run();

  db.prepare(`
    INSERT OR IGNORE INTO ramadan_settings (id, hijri_year, moon_sighting_note_ur, moon_sighting_note_ar, banner_active)
    VALUES (
      1,
      1448,
      'پاکستان میں رمضان المبارک اور عیدین کی حتمی تاریخ کا اعلان مرکزی رویتِ ہلال کمیٹی پاکستان کی شہادتِ رویت کے مطابق کیا جاتا ہے۔',
      'يُعلن عن بداية شهر رمضان المبارك والعيدين في باكستان رسمياً بناءً على رؤية الهلال الشرعية.',
      1
    )
  `).run();

  db.prepare(`
    INSERT OR IGNORE INTO seo_settings (id, site_title_ur, site_title_ar, site_desc_ur, site_desc_ar, google_verification_token, adsense_enabled)
    VALUES (
      1,
      'نورِ اسلام | Noor e Islam — قرآن، حدیث، اوقاتِ نماز پاکستان اور اسلامی تعلیمات',
      'نورِ اسلام | Noor e Islam — القرآن الكريم، الحديث النبوي، مواقيت الصلاة في باكستان',
      'نورِ اسلام — دینِ اسلام کی تعلیمات، قرآن و سنت کی روشنی میں ایک خوبصورت کوشش۔ پاکستان کے مستند اوقاتِ نماز، قرآنِ کریم، احادیثِ مبارکہ اور مسنون دعائیں۔',
      'منصة إسلامية لنشر نور الإسلام وتعاليم القرآن والسنة — مواقيت الصلاة الدقيقة في باكستان والقرآن الكريم والأحاديث الصحيحة.',
      '',
      0
    )
  `).run();

  // Seed default admin user if none exists
  const adminCount = db.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number };
  if (adminCount.c === 0) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'NoorAdmin@1448';
    db.prepare(`
      INSERT INTO admin_users (username, password_hash, display_name)
      VALUES (?, ?, ?)
    `).run('anabia', hashPassword(initialPassword), 'Anabia (Founder & Admin)');
  }
}
