import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  ChevronLeft,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageSquareHeart,
  Moon,
  RefreshCw,
  ScrollText,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';
import { DailyMessage, DuaEntry, HadithEntry, IslamicArticle } from '@shared/types';

interface DailyAyahData {
  surah_number: number;
  ayah_number: number;
  uthmani_text: string;
  urdu_translation: string;
  arabic_tafsir: string;
  surah_name_ar: string;
  surah_name_ur: string;
}

interface RamadanPreviewData {
  phase: 'before' | 'during' | 'after';
  todayHijri?: { day: number; month: number; year: number };
  daysUntilRamadan: number;
  expectedStartDateISO: string;
  todaySehri: string;
  todayIftar: string;
  moonSightingNoteUr: string;
  moonSightingNoteAr: string;
}

function formatLivePKT(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const hrs = Math.floor(diff / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const HomePage: React.FC = () => {
  const { lang, t, selectedCity, setCityModalOpen, prayerData, prayerLoading, prayerError, refreshPrayers } = useApp();
  const [now, setNow] = useState<Date>(() => new Date());
  const [dailyAyah, setDailyAyah] = useState<DailyAyahData | null>(null);
  const [dailyHadith, setDailyHadith] = useState<HadithEntry | null>(null);
  const [dailyMessage, setDailyMessage] = useState<DailyMessage | null>(null);
  const [sampleDuas, setSampleDuas] = useState<DuaEntry[]>([]);
  const [articles, setArticles] = useState<IslamicArticle[]>([]);
  const [ramadan, setRamadan] = useState<RamadanPreviewData | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('/api/quran/daily-ayah')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.ayah && setDailyAyah(d.ayah))
      .catch(() => {});

    fetch('/api/hadith/daily')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.hadith && setDailyHadith(d.hadith))
      .catch(() => {});

    fetch('/api/daily-message')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.message && setDailyMessage(d.message))
      .catch(() => {});

    fetch('/api/duas')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.duas && setSampleDuas(d.duas.slice(0, 4)))
      .catch(() => {});

    fetch('/api/articles')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.articles && setArticles(d.articles.slice(0, 3)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`/api/ramadan?cityId=${encodeURIComponent(selectedCity.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setRamadan(d))
      .catch(() => {});
  }, [selectedCity.id]);

  const fiveFarz = prayerData?.schedule.filter((s) => s.classification === 'farz') ?? [];
  const nextStep = prayerData?.schedule.find((s) => s.key === prayerData.nextStepKey);
  const currentStep = prayerData?.schedule.find((s) => s.key === prayerData.currentStepKey);

  return (
    <div>
      <SeoHead />

      {/* HERO SECTION */}
      <section className="islamic-pattern-dark relative overflow-hidden border-b-4 border-[#C9A23F] bg-gradient-to-b from-[#062E24] via-[#08352A] to-[#0B3B2E] text-[#FAF6EC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <div className="text-center space-y-3">
            <p className="font-quran text-2xl text-[#E6C875] sm:text-3xl">{t.home.heroBismillah}</p>
            <h1 className="text-3xl font-bold text-green-800 sm:text-5xl">{t.brandName}</h1>
            <p className="mx-auto max-w-3xl text-sm text-[#FAF6EC]/90 sm:text-base">{t.tagline}</p>
            <p className="text-xs text-[#E6C875]/90">{t.home.heroWelcome}</p>
          </div>

          {/* Live Date, Location, Time & Next Prayer Countdown Bar */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4">
            {/* Pakistan City Card */}
            <div className="rounded-2xl border border-[#C9A23F]/50 bg-[#062E24]/80 p-4 backdrop-blur-xs">
              <div className="flex items-center justify-between text-xs text-[#E6C875]">
                <span>{t.home.currentLocationLabel}</span>
                <MapPin className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-lg font-bold text-white">
                {lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr}
              </p>
              <p className="text-xs text-[#FAF6EC]/70">
                {lang === 'ar' ? selectedCity.provinceAr : selectedCity.provinceUr}
              </p>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-[#E6C875]/50 bg-[#0B3B2E] px-3 py-1 text-xs font-bold text-[#E6C875] hover:bg-[#E6C875] hover:text-[#062E24]"
              >
                {t.common.selectCity}
              </button>
            </div>

            {/* Hijri & Gregorian Dates */}
            <div className="rounded-2xl border border-[#C9A23F]/50 bg-[#062E24]/80 p-4">
              <div className="flex items-center justify-between text-xs text-[#E6C875]">
                <span>{t.home.hijriDateLabel}</span>
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-base font-bold text-white">
                {prayerData
                  ? lang === 'ar'
                    ? prayerData.hijri.formattedAr
                    : prayerData.hijri.formattedUr
                  : t.common.loading}
              </p>
              <p className="mt-1 text-xs text-[#FAF6EC]/80">
                {t.home.gregorianDateLabel}:{' '}
                {prayerData
                  ? lang === 'ar'
                    ? `${prayerData.gregorian.weekdayAr}، ${prayerData.gregorian.formattedAr}`
                    : `${prayerData.gregorian.weekdayUr}، ${prayerData.gregorian.formattedUr}`
                  : '—'}
              </p>
            </div>

            {/* Live PKT Time & Current Status */}
            <div className="rounded-2xl border border-[#C9A23F]/50 bg-[#062E24]/80 p-4">
              <div className="flex items-center justify-between text-xs text-[#E6C875]">
                <span>{t.home.currentStatusLabel}</span>
                <Clock className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-2xl font-bold text-[#E6C875]" dir="ltr">
                {formatLivePKT(now)} <span className="text-xs font-normal text-[#FAF6EC]/80">PKT</span>
              </p>
              <p className="mt-1 text-xs text-[#FAF6EC]/85">
                {currentStep ? (lang === 'ar' ? currentStep.nameAr : currentStep.nameUr) : '—'}
              </p>
            </div>

            {/* Next Prayer Countdown */}
            <div className="rounded-2xl border-2 border-[#E6C875]/70 bg-gradient-to-br from-[#0B3B2E] to-[#062E24] p-4">
              <div className="flex items-center justify-between text-xs text-[#E6C875]">
                <span>{t.home.nextPrayerLabel}</span>
                <button
                  type="button"
                  onClick={refreshPrayers}
                  title={t.common.refresh}
                  className="rounded-md p-1 text-[#E6C875] hover:bg-white/10"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${prayerLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <p className="mt-1 text-lg font-bold text-white">
                {nextStep ? (lang === 'ar' ? nextStep.nameAr : nextStep.nameUr) : '—'}{' '}
                <span className="text-sm font-normal text-[#E6C875]" dir="ltr">
                  {nextStep?.timeFormatted || ''}
                </span>
              </p>
              <p className="mt-1 text-xl font-bold tracking-wider text-[#E6C875]" dir="ltr">
                {prayerData ? formatCountdown(prayerData.nextStepTimestampMs, now.getTime()) : '--:--:--'}
              </p>
              <p className="text-[11px] text-[#FAF6EC]/75">{t.home.countdownLabel}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        {/* SECTION: 5 OBLIGATORY PRAYERS */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#062E24]">{t.home.fiveFarzTitle}</h2>
              <p className="text-xs text-[#9A7B2C]">
                {t.prayers.calculationMethodValue} — {lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr}
              </p>
            </div>
            <Link
              to="/prayers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875] hover:bg-[#0B3B2E]"
            >
              <span>{t.common.viewDetails}</span>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>

          {prayerError ? (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-5 text-red-900 sm:flex-row">
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <AlertCircle className="h-5 w-5 text-red-700" />
                <span>{prayerError}</span>
              </div>
              <button
                type="button"
                onClick={refreshPrayers}
                className="rounded-xl bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
              >
                {t.common.retry}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {fiveFarz.map((p) => {
                const isNext = prayerData?.nextStepKey === p.key;
                const isCurrent = prayerData?.currentStepKey === p.key;
                return (
                  <Link
                    key={p.key}
                    to={`/prayers/${p.key}`}
                    className={`rounded-2xl border p-4 text-center transition ${
                      isNext
                        ? 'border-2 border-[#9A7B2C] bg-[#062E24] text-white shadow-lg'
                        : isCurrent
                        ? 'border-2 border-[#062E24] bg-[#F6ECCB]/60 text-[#062E24]'
                        : 'noor-card hover:border-[#9A7B2C]'
                    }`}
                  >
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        isNext ? 'bg-[#E6C875] text-[#062E24]' : 'bg-[#062E24]/10 text-[#062E24]'
                      }`}
                    >
                      {lang === 'ar' ? p.badgeAr : p.badgeUr}
                    </span>
                    <h3 className={`mt-2 text-lg font-bold ${isNext ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                      {lang === 'ar' ? p.nameAr : p.nameUr}
                    </h3>
                    <p className="mt-1 text-xl font-bold" dir="ltr">
                      {p.timeFormatted}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION: COMPLETE 11-ITEM DAILY PRAYER SCHEDULE */}
        {prayerData && (
          <section className="noor-card rounded-3xl p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#062E24]">{t.home.fullScheduleTitle}</h2>
                <p className="text-xs text-[#0B0E0D]/70">{t.home.fullScheduleSubtitle}</p>
              </div>
              <Link
                to="/prayers"
                className="rounded-xl border border-[#9A7B2C] px-4 py-2 text-xs font-bold text-[#062E24] hover:bg-[#E6C875]/30"
              >
                {t.prayers.monthlyBtn}
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {prayerData.schedule.map((item) => {
                const badgeClass =
                  item.classification === 'farz'
                    ? 'bg-[#062E24] text-[#E6C875]'
                    : item.classification === 'prohibited'
                    ? 'bg-amber-900/15 text-amber-900 border border-amber-700/30'
                    : 'bg-[#E6C875]/35 text-[#062E24]';
                return (
                  <Link
                    key={item.key}
                    to={`/prayers/${item.key}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#C9A23F]/30 bg-[#FAF6EC]/70 p-3.5 transition hover:border-[#9A7B2C] hover:bg-white"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#062E24] text-[10px] font-bold text-[#E6C875]">
                          {item.order}
                        </span>
                        <h3 className="text-sm font-bold text-[#062E24]">
                          {lang === 'ar' ? item.nameAr : item.nameUr}
                        </h3>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}>
                          {lang === 'ar' ? item.badgeAr : item.badgeUr}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-[#0B0E0D]/70">
                        {lang === 'ar' ? item.shortNoteAr : item.shortNoteUr}
                      </p>
                    </div>
                    <div className="shrink-0 text-left" dir="ltr">
                      <span className="text-sm font-bold text-[#062E24]">{item.timeFormatted}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <GoldDivider />

        {/* SECTION: DAILY AYAT, DAILY HADITH, DAILY ISLAMIC MESSAGE */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Daily Quran Ayat */}
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062E24]">
                  <BookOpen className="h-4 w-4 text-[#9A7B2C]" />
                  {t.home.dailyAyatTitle}
                </span>
                <VerifiedBadge />
              </div>
              {dailyAyah ? (
                <div className="space-y-3">
                  <div className="noor-card-reading rounded-2xl p-4">
                    <p className="font-quran text-xl leading-loose text-[#062E24]">
                      {dailyAyah.uthmani_text}
                    </p>
                  </div>
                  <p className="text-sm text-[#0B0E0D]/85">
                    {lang === 'ar' ? dailyAyah.arabic_tafsir : dailyAyah.urdu_translation}
                  </p>
                  <p className="text-xs font-semibold text-[#9A7B2C]">
                    {lang === 'ar'
                      ? `${dailyAyah.surah_name_ar} — الآية ${dailyAyah.ayah_number}`
                      : `سورۃ ${dailyAyah.surah_name_ur} — آیت ${dailyAyah.ayah_number}`}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#0B0E0D]/60">{t.common.loading}</p>
              )}
            </div>
            <Link
              to={dailyAyah ? `/quran/surah/${dailyAyah.surah_number}` : '/quran'}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#062E24] px-4 py-2.5 text-xs font-bold text-[#E6C875] hover:bg-[#0B3B2E]"
            >
              {t.home.quranSectionTitle}
            </Link>
          </div>

          {/* Daily Hadith */}
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062E24]">
                  <ScrollText className="h-4 w-4 text-[#9A7B2C]" />
                  {t.home.dailyHadithTitle}
                </span>
                <VerifiedBadge />
              </div>
              {dailyHadith ? (
                <div className="space-y-3">
                  <div className="noor-card-reading rounded-2xl p-4">
                    <p className="font-arabic text-base leading-relaxed text-[#062E24] line-clamp-4">
                      {dailyHadith.arabicText || (dailyHadith as unknown as { arabic_text: string }).arabic_text}
                    </p>
                  </div>
                  <p className="text-sm text-[#0B0E0D]/85 line-clamp-4">
                    {lang === 'ar'
                      ? (dailyHadith as unknown as { arabic_explanation: string }).arabic_explanation ||
                        (dailyHadith as unknown as { book_ar: string }).book_ar
                      : (dailyHadith as unknown as { urdu_translation: string }).urdu_translation}
                  </p>
                  <p className="text-xs font-semibold text-[#9A7B2C]">
                    {(dailyHadith as unknown as { reference_text: string }).reference_text}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#0B0E0D]/60">{t.common.loading}</p>
              )}
            </div>
            <Link
              to="/hadith"
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#062E24] px-4 py-2.5 text-xs font-bold text-[#E6C875] hover:bg-[#0B3B2E]"
            >
              {t.nav.hadith}
            </Link>
          </div>

          {/* Daily Islamic Message */}
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062E24]">
                  <MessageSquareHeart className="h-4 w-4 text-[#9A7B2C]" />
                  {t.home.dailyMessageTitle}
                </span>
                {dailyMessage && (
                  <span className="rounded-full bg-[#E6C875]/40 px-2.5 py-0.5 text-xs font-bold text-[#062E24]">
                    {lang === 'ar'
                      ? (dailyMessage as unknown as { topic_ar: string }).topic_ar
                      : (dailyMessage as unknown as { topic_ur: string }).topic_ur}
                  </span>
                )}
              </div>
              {dailyMessage ? (
                <div className="space-y-2.5">
                  <h3 className="text-base font-bold text-[#062E24]">
                    {lang === 'ar'
                      ? (dailyMessage as unknown as { title_ar: string }).title_ar
                      : (dailyMessage as unknown as { title_ur: string }).title_ur}
                  </h3>
                  <p className="font-arabic rounded-xl bg-[#FAF6EC] p-3 text-sm text-[#062E24]">
                    {(dailyMessage as unknown as { arabic_text: string }).arabic_text}
                  </p>
                  <p className="text-xs text-[#0B0E0D]/85">
                    {lang === 'ar'
                      ? (dailyMessage as unknown as { lesson_ar: string }).lesson_ar
                      : (dailyMessage as unknown as { urdu_translation: string }).urdu_translation}
                  </p>
                  <p className="rounded-xl border border-[#C9A23F]/30 bg-[#F6ECCB]/35 p-2.5 text-xs text-[#062E24]">
                    {lang === 'ar'
                      ? (dailyMessage as unknown as { explanation_ar: string }).explanation_ar
                      : (dailyMessage as unknown as { lesson_ur: string }).lesson_ur}
                  </p>
                  <p className="text-[11px] font-semibold text-[#9A7B2C]">
                    {(dailyMessage as unknown as { reference_text: string }).reference_text}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#0B0E0D]/60">{t.common.loading}</p>
              )}
            </div>
            <Link
              to="/articles"
              className="mt-4 inline-flex items-center justify-center rounded-xl border border-[#9A7B2C] px-4 py-2.5 text-xs font-bold text-[#062E24] hover:bg-[#E6C875]/30"
            >
              {t.home.articlesSectionTitle}
            </Link>
          </div>
        </section>

        {/* SECTION: DAILY DUAS & DROOD PAK */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="noor-card rounded-3xl p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#062E24]">{t.home.dailyDuasTitle}</h2>
              <Link to="/duas" className="text-xs font-bold text-[#9A7B2C] hover:text-[#062E24]">
                {t.common.viewDetails} ←
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sampleDuas.map((dua) => {
                const d = dua as unknown as {
                  slug: string;
                  title_ur: string;
                  title_ar: string;
                  arabic_text: string;
                  reference_text: string;
                };
                return (
                  <Link
                    key={d.slug}
                    to={`/duas/${d.slug}`}
                    className="rounded-2xl border border-[#C9A23F]/35 bg-[#FAF6EC] p-4 transition hover:border-[#9A7B2C] hover:bg-white"
                  >
                    <h3 className="text-sm font-bold text-[#062E24]">
                      {lang === 'ar' ? d.title_ar : d.title_ur}
                    </h3>
                    <p className="font-arabic mt-2 text-base text-[#062E24] line-clamp-2">{d.arabic_text}</p>
                    <p className="mt-2 text-[11px] font-semibold text-[#9A7B2C]">{d.reference_text}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Drood Pak Card */}
          <div className="islamic-pattern-dark flex flex-col justify-between rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#E6C875]">{t.home.droodSectionTitle}</h2>
                <span aria-hidden="true">🤍</span>
              </div>
              <p className="font-arabic rounded-2xl border border-[#C9A23F]/40 bg-[#0B3B2E] p-4 text-base leading-loose text-white">
                اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَّجِيدٌ
              </p>
              <p className="text-xs text-[#FAF6EC]/85">
                {lang === 'ar'
                  ? 'أكثِروا من الصلاة والسلام على النبي ﷺ في كل وقت وخاصة يوم الجمعة (صحيح البخاري: 3370).'
                  : 'نبی کریم ﷺ پر کثرت سے درود و سلام بھیجیں؛ درودِ ابراہیمی صحیح بخاری (3370) اور صحیح مسلم (406) سے ثابت ہے۔'}
              </p>
            </div>
            <Link
              to="/drood"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#E6C875] px-4 py-2.5 text-xs font-bold text-[#062E24] hover:bg-[#F6ECCB]"
            >
              {t.nav.drood}
            </Link>
          </div>
        </section>

        {/* SECTION: RAMADAN UPDATES + NAMAZ & ZIKR + SPECIAL WORSHIP + ISLAMIC LEARNING + QURAN */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Ramadan Updates */}
          <div className="noor-card flex flex-col justify-between rounded-3xl border-2 border-[#C9A23F]/60 bg-gradient-to-br from-[#FFFDF7] to-[#F6ECCB]/50 p-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#062E24]">{t.home.ramadanSectionTitle}</h2>
                <Moon className="h-5 w-5 text-[#9A7B2C]" />
              </div>
              {ramadan ? (
                <>
                  <p className="text-sm font-bold text-[#9A7B2C]">
                    {ramadan.phase === 'during'
                      ? lang === 'ar'
                        ? `رمضان المبارك — اليوم ${ramadan.todayHijri?.day ?? ''}`
                        : `رمضان المبارک — آج ${ramadan.todayHijri?.day ?? ''} رمضان ہے`
                      : lang === 'ar'
                      ? `متبقي على رمضان المبارك نحو ${ramadan.daysUntilRamadan} يوماً`
                      : `رمضان المبارک کی آمد میں تقریباً ${ramadan.daysUntilRamadan} دن باقی ہیں`}
                  </p>
                  <p className="text-xs text-[#0B0E0D]/80">
                    {lang === 'ar'
                      ? `إمساك / الفجر اليوم (${selectedCity.nameAr}): ${ramadan.todaySehri} | الإفطار: ${ramadan.todayIftar}`
                      : `آج سحر (فجر) ${selectedCity.nameUr}: ${ramadan.todaySehri} | افطار (مغرب): ${ramadan.todayIftar}`}
                  </p>
                  <p className="text-[11px] text-[#062E24]/75">
                    {lang === 'ar' ? ramadan.moonSightingNoteAr : ramadan.moonSightingNoteUr}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#0B0E0D]/60">{t.common.loading}</p>
              )}
            </div>
            <Link
              to="/ramadan"
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875]"
            >
              {t.nav.ramadan}
            </Link>
          </div>

          {/* Namaz & Zikr + Special Worship */}
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#062E24]">{t.home.namazZikrTitle}</h2>
                <Sun className="h-5 w-5 text-[#9A7B2C]" />
              </div>
              <p className="text-xs leading-relaxed text-[#0B0E0D]/80">
                {lang === 'ar'
                  ? 'تفاصيل الصلوات الخمس وأذكار ما بعد الصلاة، مع صفحات مخصصة لسيد الاستغفار ودعاء القنوت وآخر آيتين من سورة البقرة.'
                  : 'فجر، ظہر، عصر، مغرب اور عشاء کے مکمل فضائل و اذکار، نیز سید الاستغفار، دعائے قنوت اور سورۃ البقرۃ کی آخری دو آیات۔'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/namaz" className="rounded-xl bg-[#062E24] px-3.5 py-2 text-xs font-bold text-[#E6C875]">
                {t.nav.namaz}
              </Link>
              <Link
                to="/special-worship"
                className="rounded-xl border border-[#9A7B2C] px-3.5 py-2 text-xs font-bold text-[#062E24]"
              >
                {t.home.specialWorshipTitle}
              </Link>
            </div>
          </div>

          {/* Islamic Learning & Quran */}
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#062E24]">{t.home.learningSectionTitle}</h2>
                <GraduationCap className="h-5 w-5 text-[#9A7B2C]" />
              </div>
              <p className="text-xs leading-relaxed text-[#0B0E0D]/80">
                {lang === 'ar'
                  ? 'الأركان والعبادات، السيرة النبوية ﷺ، قصص الأنبياء والصحابة، الآداب الإسلامية، والتقويم الهجري.'
                  : 'چھ کلمے، وضو و غسل و تیمم، مکمل نماز، نمازِ جنازہ، زکوٰۃ، حج و عمرہ، سیرت النبی ﷺ، قصص الانبیاء و صحابہؓ۔'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/learning" className="rounded-xl bg-[#062E24] px-3.5 py-2 text-xs font-bold text-[#E6C875]">
                {t.nav.learning}
              </Link>
              <Link to="/calendar" className="rounded-xl border border-[#9A7B2C] px-3.5 py-2 text-xs font-bold text-[#062E24]">
                {t.nav.calendar}
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION: QURAN KAREEM FEATURE BANNER & ISLAMIC ARTICLES */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="noor-card flex flex-col justify-between rounded-3xl p-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#062E24]">{t.home.quranSectionTitle}</h2>
                <Compass className="h-5 w-5 text-[#9A7B2C]" />
              </div>
              <BismillahBanner compact />
              <p className="text-xs leading-relaxed text-[#0B0E0D]/80">
                {lang === 'ar'
                  ? 'جميع السور (١١٤) والأجزاء (٣٠) بالرسم العثماني الموثق مع التفسير الميسر والترجمة الأردية والتلاوة الصوتية.'
                  : 'تمام ۱۱۴ سورتیں، ۳۰ پارے، ۶۲۳۶ آیاتِ مبارکہ مستند عثمانی رسم الخط، اردو ترجمے، عربی تفسیر اور تلاوت کے ساتھ۔'}
              </p>
            </div>
            <Link
              to="/quran"
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#062E24] px-4 py-2.5 text-xs font-bold text-[#E6C875]"
            >
              {t.nav.quran}
            </Link>
          </div>

          <div className="noor-card rounded-3xl p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#062E24]">{t.home.articlesSectionTitle}</h2>
              <Link to="/articles" className="text-xs font-bold text-[#9A7B2C] hover:text-[#062E24]">
                {t.common.viewDetails} ←
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {articles.map((art) => {
                const a = art as unknown as {
                  slug: string;
                  title_ur: string;
                  title_ar: string;
                  summary_ur: string;
                  summary_ar: string;
                  category_ur: string;
                  category_ar: string;
                };
                return (
                  <Link
                    key={a.slug}
                    to={`/articles/${a.slug}`}
                    className="flex flex-col justify-between rounded-2xl border border-[#C9A23F]/35 bg-[#FAF6EC] p-4 transition hover:border-[#9A7B2C] hover:bg-white"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-[#E6C875]/40 px-2 py-0.5 text-[10px] font-bold text-[#062E24]">
                        {lang === 'ar' ? a.category_ar : a.category_ur}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-[#062E24]">
                        {lang === 'ar' ? a.title_ar : a.title_ur}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#0B0E0D]/75 line-clamp-3">
                        {lang === 'ar' ? a.summary_ar : a.summary_ur}
                      </p>
                    </div>
                    <span className="mt-3 text-xs font-bold text-[#9A7B2C]">{t.common.readMore} ←</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Subtle About & Contact CTA */}
        <section className="noor-card flex flex-col items-center justify-between gap-4 rounded-3xl bg-gradient-to-l from-[#FFFDF7] to-[#F6ECCB]/40 p-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <HeartHandshake className="h-8 w-8 shrink-0 text-[#9A7B2C]" />
            <div>
              <h2 className="text-lg font-bold text-[#062E24]">{t.nav.about}</h2>
              <p className="text-xs text-[#0B0E0D]/80">{t.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/about" className="rounded-xl border border-[#9A7B2C] px-4 py-2 text-xs font-bold text-[#062E24]">
              {t.nav.about}
            </Link>
            <Link to="/contact" className="rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875]">
              {t.nav.contact}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
