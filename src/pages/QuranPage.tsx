import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  Bookmark,
  Eye,
  Pause,
  Play,
  Search,
  Volume2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface SurahRow {
  number: number;
  name_ar: string;
  name_ur: string;
  revelation_type_ur: string;
  revelation_type_ar: string;
  ayah_count: number;
  juz_start: number;
}

interface AyahRow {
  id: number;
  surah_number: number;
  ayah_number: number;
  juz_number: number;
  page_number: number;
  uthmani_text: string;
  urdu_translation: string;
  urdu_translator: string;
  arabic_tafsir: string;
  tafsir_source: string;
  surah_name_ar?: string;
  surah_name_ur?: string;
}

const RECITERS = [
  { id: 'ar.alafasy', nameUr: 'مشارى راشد العفاسی', nameAr: 'مشاري راشد العفاسي' },
  { id: 'ar.husary', nameUr: 'محمود خلیل الحصری', nameAr: 'محمود خليل الحصري' },
  { id: 'ar.minshawi', nameUr: 'محمد صدیق المنشاوی', nameAr: 'محمد صديق المنشاوي' },
];

export const QuranPage: React.FC = () => {
  const { surahNumber, juzNumber } = useParams<{ surahNumber?: string; juzNumber?: string }>();
  const navigate = useNavigate();
  const { lang, t, quranBookmarks, toggleQuranBookmark, lastRead, setLastRead } = useApp();

  const [surahs, setSurahs] = useState<SurahRow[]>([]);
  const [activeSurah, setActiveSurah] = useState<SurahRow | null>(null);
  const [ayahs, setAyahs] = useState<AyahRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [browseTab, setBrowseTab] = useState<'surahs' | 'juz' | 'bookmarks'>('surahs');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ surahs: SurahRow[]; ayahs: AyahRow[] } | null>(null);
  const [readingMode, setReadingMode] = useState(false);
  const [showTafsir, setShowTafsir] = useState(true);
  const [reciter, setReciter] = useState('ar.alafasy');
  const [playingAyahId, setPlayingAyahId] = useState<number | null>(null);
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectedSurahNum = surahNumber ? Number(surahNumber) : juzNumber ? null : 1;
  const selectedJuzNum = juzNumber ? Number(juzNumber) : null;

  useEffect(() => {
    fetch('/api/quran/surahs')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.surahs && setSurahs(d.surahs))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setSearchResults(null);
    if (selectedJuzNum) {
      fetch(`/api/quran/juz/${selectedJuzNum}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          setActiveSurah(null);
          setAyahs(d?.ayahs || []);
        })
        .finally(() => setLoading(false));
    } else if (selectedSurahNum) {
      fetch(`/api/quran/surah/${selectedSurahNum}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          setActiveSurah(d?.surah || null);
          setAyahs(d?.ayahs || []);
        })
        .finally(() => setLoading(false));
    }
  }, [selectedSurahNum, selectedJuzNum]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const res = await fetch(`/api/quran/search?q=${encodeURIComponent(searchQuery.trim())}`);
    if (res.ok) {
      const data = await res.json();
      setSearchResults(data);
    }
  };

  const playAyahAudio = (ayah: AyahRow) => {
    setAudioError('');
    if (playingAyahId === ayah.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingAyahId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const url = `https://cdn.islamic.network/quran/audio/128/${reciter}/${ayah.id}.mp3`;
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingAyahId(ayah.id);
    audio.onended = () => setPlayingAyahId(null);
    audio.onerror = () => {
      setPlayingAyahId(null);
      setAudioError(
        lang === 'ar'
          ? 'تعذر تشغيل التلاوة الصوتية حالياً (يرجى التحقق من الاتصال بالإنترنت).'
          : 'اس وقت آڈیو تلاوت چلانے میں دشواری پیش آئی (براہِ کرم انٹرنیٹ کنکشن چیک کریں)۔'
      );
    };
    audio.play().catch(() => {
      setPlayingAyahId(null);
    });
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return surahs;
    return surahs.filter(
      (s) => s.name_ar.includes(q) || s.name_ur.includes(q) || String(s.number) === q
    );
  }, [surahs, searchQuery]);

  const readingProgressPct = useMemo(() => {
    if (!lastRead) return 0;
    return Math.round((lastRead.surahNumber / 114) * 100);
  }, [lastRead]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <SeoHead
        title={
          activeSurah
            ? lang === 'ar'
              ? `${activeSurah.name_ar} — القرآن الكريم`
              : `سورۃ ${activeSurah.name_ur} — قرآنِ کریم`
            : t.nav.quran
        }
      />

      {/* Top Quran Header & Reading Progress */}
      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.quran}</h1>
              <VerifiedBadge label={lang === 'ar' ? 'الرسم العثماني الموثق' : 'مستند عثمانی متن'} />
            </div>
            <p className="mt-1 text-xs text-[#FAF6EC]/85">
              {lang === 'ar'
                ? '١١٤ سورة • ٣٠ جزءاً • ٦٢٣٦ آية بالرسم العثماني مع التفسير الميسر والترجمة الأردية'
                : '۱۱۴ سورتیں • ۳۰ پارے • ۶۲۳۶ آیاتِ مبارکہ مستند عثمانی متن، اردو ترجمہ اور التفسیر المیسر کے ساتھ'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastRead && (
              <Link
                to={`/quran/surah/${lastRead.surahNumber}`}
                className="rounded-xl bg-[#E6C875] px-4 py-2 text-xs font-bold text-[#062E24]"
              >
                {lang === 'ar'
                  ? `متابعة القراءة: ${lastRead.surahNameAr} (${lastRead.ayahNumber})`
                  : `آخری تلاوت جاری رکھیں: ${lastRead.surahNameUr} (آیت ${lastRead.ayahNumber})`}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setReadingMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                readingMode
                  ? 'border-[#E6C875] bg-[#E6C875] text-[#062E24]'
                  : 'border-[#E6C875]/60 text-[#E6C875]'
              }`}
            >
              <Eye className="h-4 w-4" />
              <span>{lang === 'ar' ? 'وضع القراءة' : 'قرآن ریڈنگ موڈ'}</span>
            </button>
          </div>
        </div>

        {/* Reading Progress Bar */}
        <div className="mt-4 space-y-1">
          <div className="flex justify-between text-[11px] text-[#E6C875]">
            <span>{lang === 'ar' ? 'تقدم القراءة المحفوظ' : 'تلاوت کی پیش رفت'}</span>
            <span dir="ltr">{readingProgressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B3B2E]">
            <div
              className="h-full rounded-full bg-[#E6C875] transition-all"
              style={{ width: `${readingProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Controls */}
      <div className="noor-card rounded-2xl p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B2C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث عن سورة أو آية أو كلمة قرآنية...'
                  : 'سورۃ، آیت یا اردو ترجمہ تلاش کریں...'
              }
              className="w-full rounded-xl border border-[#C9A23F]/50 bg-white py-2 pr-9 pl-3 text-sm focus:border-[#062E24] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875]"
          >
            {t.common.search}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={reciter}
            onChange={(e) => setReciter(e.target.value)}
            className="rounded-xl border border-[#C9A23F]/50 bg-white px-3 py-2 text-xs font-bold text-[#062E24]"
          >
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {lang === 'ar' ? r.nameAr : r.nameUr}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowTafsir((v) => !v)}
            className="rounded-xl border border-[#9A7B2C] px-3 py-2 text-xs font-bold text-[#062E24]"
          >
            {showTafsir
              ? lang === 'ar'
                ? 'إخفاء التفسير'
                : 'تفسیر چھپائیں'
              : lang === 'ar'
              ? 'إظهار التفسير'
              : 'تفسیر دکھائیں'}
          </button>
        </div>
      </div>

      {audioError && (
        <div className="rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900">
          {audioError}
        </div>
      )}

      {/* Search Results Box */}
      {searchResults && (
        <div className="noor-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'نتائج البحث في القرآن' : 'قرآنی تلاش کے نتائج'}
            </h2>
            <button
              type="button"
              onClick={() => setSearchResults(null)}
              className="text-xs font-bold text-[#9A7B2C]"
            >
              {t.common.close}
            </button>
          </div>
          {searchResults.ayahs.length === 0 ? (
            <p className="text-xs text-[#0B0E0D]/70">
              {lang === 'ar' ? 'لم يتم العثور على آيات مطابقة.' : 'کوئی مطابق آیت نہیں ملی۔'}
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {searchResults.ayahs.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setSearchResults(null);
                    navigate(`/quran/surah/${a.surah_number}`);
                  }}
                  className="w-full rounded-2xl border border-[#C9A23F]/30 bg-[#FAF6EC] p-4 text-right hover:border-[#9A7B2C]"
                >
                  <p className="text-xs font-bold text-[#9A7B2C]">
                    {lang === 'ar'
                      ? `${a.surah_name_ar} — الآية ${a.ayah_number}`
                      : `سورۃ ${a.surah_name_ur} — آیت ${a.ayah_number}`}
                  </p>
                  <p className="font-quran mt-1 text-lg text-[#062E24]">{a.uthmani_text}</p>
                  <p className="mt-1 text-xs text-[#0B0E0D]/80">{a.urdu_translation}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar: 114 Surahs / 30 Paras / Bookmarks */}
        {!readingMode && (
          <aside className="noor-card rounded-3xl p-4 lg:col-span-4 lg:max-h-[82vh] lg:flex lg:flex-col">
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[#FAF6EC] p-1 border border-[#C9A23F]/30">
              <button
                type="button"
                onClick={() => setBrowseTab('surahs')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  browseTab === 'surahs' ? 'bg-[#062E24] text-[#E6C875]' : 'text-[#062E24]'
                }`}
              >
                {lang === 'ar' ? 'السور (١١٤)' : 'سورتیں (۱۱۴)'}
              </button>
              <button
                type="button"
                onClick={() => setBrowseTab('juz')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  browseTab === 'juz' ? 'bg-[#062E24] text-[#E6C875]' : 'text-[#062E24]'
                }`}
              >
                {lang === 'ar' ? 'الأجزاء (٣٠)' : 'پارے (۳۰)'}
              </button>
              <button
                type="button"
                onClick={() => setBrowseTab('bookmarks')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  browseTab === 'bookmarks' ? 'bg-[#062E24] text-[#E6C875]' : 'text-[#062E24]'
                }`}
              >
                {lang === 'ar' ? `المحفوظات (${quranBookmarks.length})` : `محفوظ (${quranBookmarks.length})`}
              </button>
            </div>

            <div className="flex-1 space-y-1.5 overflow-y-auto max-h-80 lg:max-h-none pl-1">
              {browseTab === 'surahs' &&
                filteredSurahs.map((s) => {
                  const isActive = selectedSurahNum === s.number && !selectedJuzNum;
                  return (
                    <Link
                      key={s.number}
                      to={`/quran/surah/${s.number}`}
                      className={`flex items-center justify-between rounded-xl border p-2.5 text-xs transition ${
                        isActive
                          ? 'border-[#9A7B2C] bg-[#062E24] text-[#FAF6EC]'
                          : 'border-[#C9A23F]/25 bg-white hover:bg-[#FAF6EC]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${
                            isActive ? 'bg-[#E6C875] text-[#062E24]' : 'bg-[#062E24]/10 text-[#062E24]'
                          }`}
                        >
                          {s.number}
                        </span>
                        <div>
                          <p className={`font-bold ${isActive ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                            {lang === 'ar' ? s.name_ar : s.name_ur}
                          </p>
                          <p className={`text-[10px] ${isActive ? 'text-white/75' : 'text-[#0B0E0D]/60'}`}>
                            {lang === 'ar' ? s.revelation_type_ar : s.revelation_type_ur} • {s.ayah_count}{' '}
                            {lang === 'ar' ? 'آية' : 'آیات'}
                          </p>
                        </div>
                      </div>
                      <span className="font-arabic text-sm">{s.name_ar}</span>
                    </Link>
                  );
                })}

              {browseTab === 'juz' && (
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                    <Link
                      key={j}
                      to={`/quran/juz/${j}`}
                      className={`rounded-xl border p-3 text-center text-xs font-bold transition ${
                        selectedJuzNum === j
                          ? 'border-[#9A7B2C] bg-[#062E24] text-[#E6C875]'
                          : 'border-[#C9A23F]/30 bg-white text-[#062E24] hover:bg-[#FAF6EC]'
                      }`}
                    >
                      {lang === 'ar' ? `الجزء ${j}` : `پارہ ${j}`}
                    </Link>
                  ))}
                </div>
              )}

              {browseTab === 'bookmarks' &&
                (quranBookmarks.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#0B0E0D]/60">
                    {lang === 'ar' ? 'لا توجد آيات محفوظة بعد.' : 'ابھی تک کوئی آیت محفوظ نہیں کی گئی۔'}
                  </p>
                ) : (
                  quranBookmarks.map((bm) => {
                    const [sNum, aNum] = bm.split(':');
                    return (
                      <Link
                        key={bm}
                        to={`/quran/surah/${sNum}`}
                        className="flex items-center justify-between rounded-xl border border-[#C9A23F]/30 bg-white p-3 text-xs font-bold text-[#062E24]"
                      >
                        <span className="flex items-center gap-2">
                          <BookMarked className="h-4 w-4 text-[#9A7B2C]" />
                          {lang === 'ar' ? `سورة ${sNum} — آية ${aNum}` : `سورۃ ${sNum} — آیت ${aNum}`}
                        </span>
                      </Link>
                    );
                  })
                ))}
            </div>
          </aside>
        )}

        {/* Main Quran Reading Panel */}
        <section className={readingMode ? 'lg:col-span-12' : 'lg:col-span-8'}>
          <div className="noor-card-reading rounded-3xl p-5 sm:p-8">
            {activeSurah && (
              <div className="mb-6 border-b border-[#C9A23F]/40 pb-4 text-center">
                <h2 className="font-arabic text-3xl font-bold text-[#062E24]">
                  {activeSurah.name_ar} — {activeSurah.name_ur}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#9A7B2C]">
                  {lang === 'ar' ? activeSurah.revelation_type_ar : activeSurah.revelation_type_ur} •{' '}
                  {activeSurah.ayah_count} {lang === 'ar' ? 'آية' : 'آیات'}
                </p>
                {activeSurah.number !== 1 && activeSurah.number !== 9 && <BismillahBanner compact />}
              </div>
            )}

            {selectedJuzNum && (
              <div className="mb-6 border-b border-[#C9A23F]/40 pb-4 text-center">
                <h2 className="text-2xl font-bold text-[#062E24]">
                  {lang === 'ar' ? `الجزء ${selectedJuzNum}` : `پارہ نمبر ${selectedJuzNum}`}
                </h2>
              </div>
            )}

            {loading ? (
              <p className="py-12 text-center text-sm font-bold text-[#062E24]">{t.common.loading}</p>
            ) : (
              <div className="space-y-4">
                {ayahs.map((ayah) => {
                  const bmKey = `${ayah.surah_number}:${ayah.ayah_number}`;
                  const isBookmarked = quranBookmarks.includes(bmKey);
                  const isPlaying = playingAyahId === ayah.id;
                  return (
                    <article
                      key={ayah.id}
                      className="rounded-2xl border border-[#C9A23F]/35 bg-[#FFFDF7] p-4 sm:p-6 transition hover:border-[#9A7B2C]"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A23F]/20 pb-2 text-xs">
                        <span className="inline-flex items-center gap-2 font-bold text-[#062E24]">
                          <span className="rounded-lg bg-[#062E24] px-2.5 py-0.5 text-[#E6C875]" dir="ltr">
                            {ayah.surah_number}:{ayah.ayah_number}
                          </span>
                          {ayah.surah_name_ur && (
                            <span className="text-[#9A7B2C]">
                              {lang === 'ar' ? ayah.surah_name_ar : ayah.surah_name_ur}
                            </span>
                          )}
                          <span className="text-[#0B0E0D]/55">
                            {lang === 'ar' ? `الجزء ${ayah.juz_number}` : `پارہ ${ayah.juz_number}`}
                          </span>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playAyahAudio(ayah)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              isPlaying
                                ? 'border-[#062E24] bg-[#062E24] text-[#E6C875]'
                                : 'border-[#C9A23F]/50 text-[#062E24] hover:bg-[#FAF6EC]'
                            }`}
                          >
                            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleQuranBookmark(bmKey)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              isBookmarked
                                ? 'border-[#9A7B2C] bg-[#E6C875]/40 text-[#062E24]'
                                : 'border-[#C9A23F]/50 text-[#062E24]'
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>{isBookmarked ? t.common.bookmarked : t.common.bookmark}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setLastRead({
                                surahNumber: ayah.surah_number,
                                ayahNumber: ayah.ayah_number,
                                surahNameUr: activeSurah?.name_ur || ayah.surah_name_ur || '',
                                surahNameAr: activeSurah?.name_ar || ayah.surah_name_ar || '',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#C9A23F]/50 px-2.5 py-1 text-xs font-semibold text-[#9A7B2C] hover:bg-[#FAF6EC]"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'تحديد آخر قراءة' : 'آخری تلاوت نشان'}</span>
                          </button>
                        </div>
                      </div>

                      <p className="font-quran text-2xl leading-[2.5] text-[#062E24] sm:text-3xl">
                        {ayah.uthmani_text}{' '}
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#9A7B2C] bg-[#F6ECCB]/60 text-xs font-bold text-[#062E24]">
                          {ayah.ayah_number}
                        </span>
                      </p>

                      {!readingMode && (
                        <div className="mt-4 space-y-2 border-t border-[#C9A23F]/20 pt-3">
                          <p className="font-urdu text-base text-[#0B0E0D]">{ayah.urdu_translation}</p>
                          {showTafsir && ayah.arabic_tafsir && (
                            <div className="rounded-xl bg-[#FAF6EC] p-3 text-sm text-[#062E24]">
                              <span className="font-bold text-[#9A7B2C]">{ayah.tafsir_source}: </span>
                              <span className="font-arabic">{ayah.arabic_tafsir}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <GoldDivider />
          </div>
        </section>
      </div>
    </div>
  );
};
