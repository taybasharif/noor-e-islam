import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Moon, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface RamadanApiResponse {
  phase: 'before' | 'during' | 'after';
  todayISO: string;
  todayHijri: { day: number; month: number; year: number; formattedUr: string; formattedAr: string };
  daysUntilRamadan: number;
  expectedStartDateISO: string;
  expectedEidDateISO: string;
  moonSightingNoteUr: string;
  moonSightingNoteAr: string;
  todaySehri: string;
  todayIftar: string;
  timetable: Array<{
    ramadanDay: number;
    dateISO: string;
    sehriEnd: string;
    iftarTime: string;
  }>;
}

const QURAN_TRACKER_KEY = 'noor_ramadan_juz_tracker';

export const RamadanPage: React.FC = () => {
  const { lang, t, selectedCity, setCityModalOpen } = useApp();
  const [data, setData] = useState<RamadanApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [completedJuz, setCompletedJuz] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(QURAN_TRACKER_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/ramadan?cityId=${encodeURIComponent(selectedCity.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [selectedCity.id]);

  const toggleJuz = (juz: number) => {
    setCompletedJuz((prev) => {
      const next = prev.includes(juz) ? prev.filter((j) => j !== juz) : [...prev, juz];
      localStorage.setItem(QURAN_TRACKER_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <SeoHead title={t.nav.ramadan} />

      {/* Header */}
      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC] sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Moon className="h-6 w-6 text-[#E6C875]" />
              <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.ramadan}</h1>
            </div>
            <p className="text-xs text-[#FAF6EC]/85 sm:text-sm">
              {data
                ? data.phase === 'during'
                  ? lang === 'ar'
                    ? `رمضان مبارك! اليوم ${data.todayHijri.day} رمضان ${data.todayHijri.year} هـ`
                    : `رمضان مبارک! آج ${data.todayHijri.day} رمضان المبارک ${data.todayHijri.year}ھ ہے`
                  : data.phase === 'after'
                  ? lang === 'ar'
                    ? 'تقبل الله طاعتكم! تذكير بصيام الست من شوال (صحيح مسلم: 1164).'
                    : 'عید مبارک! شوال کے چھ نفلی روزوں کی یاد دہانی (صحیح مسلم: 1164)۔'
                  : lang === 'ar'
                  ? `العد التنازلي لشهر رمضان المبارك: متبقي نحو ${data.daysUntilRamadan} يوماً (تاريخ متوقع: ${data.expectedStartDateISO})`
                  : `رمضان المبارک کی آمد میں تقریباً ${data.daysUntilRamadan} دن باقی ہیں (متوقع آغاز: ${data.expectedStartDateISO})`
                : t.common.loading}
            </p>
            {data && (
              <p className="text-xs text-[#E6C875]/90">
                {lang === 'ar' ? data.moonSightingNoteAr : data.moonSightingNoteUr}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#E6C875] px-4 py-2.5 text-xs font-bold text-[#062E24]"
          >
            <MapPin className="h-4 w-4" />
            <span>{lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr}</span>
          </button>
        </div>
      </div>

      {/* Today's Sehri/Iftar & Fasting Duas */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="noor-card rounded-3xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-[#062E24]">
            {lang === 'ar' ? 'مواقيت اليوم للمدينة المختارة' : 'آج کا وقتِ سحر و افطار'}
          </h2>
          <p className="text-xs text-[#9A7B2C]">
            {lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-[#FAF6EC] p-3 border border-[#C9A23F]/40">
              <p className="text-xs font-bold text-[#062E24]">{lang === 'ar' ? 'انتهاء السحور / الفجر' : 'ختمِ سحر (فجر)'}</p>
              <p className="mt-1 text-lg font-bold text-[#9A7B2C]" dir="ltr">{data?.todaySehri || '—'}</p>
            </div>
            <div className="rounded-2xl bg-[#062E24] p-3 text-white">
              <p className="text-xs font-bold text-[#E6C875]">{lang === 'ar' ? 'الإفطار / المغرب' : 'افطار (مغرب)'}</p>
              <p className="mt-1 text-lg font-bold text-white" dir="ltr">{data?.todayIftar || '—'}</p>
            </div>
          </div>
        </div>

        <div className="noor-card rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'دعاء الإفطار الثابت' : 'افطار کی مسنون دعا'}
            </h2>
            <VerifiedBadge />
          </div>
          <p className="font-arabic rounded-xl bg-[#FAF6EC] p-3 text-base text-[#062E24]">
            ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ
          </p>
          <p className="text-xs text-[#0B0E0D]/80">
            پیاس بجھ گئی، رگیں تر ہو گئیں اور ان شاء اللہ اجر ثابت ہو گیا (سنن أبی داود: 2357 — حسن)۔
          </p>
        </div>

        <div className="noor-card rounded-3xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-[#062E24]">
            {lang === 'ar' ? 'النية وبداية الصيام' : 'روزے کی نیت و شوال کے ۶ روزے'}
          </h2>
          <p className="text-xs leading-relaxed text-[#0B0E0D]/85">
            {lang === 'ar'
              ? 'النية محلها القلب (ويُشترط تبييت النية في صيام الفرض قبل الفجر). وبعد رمضان، من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر (صحيح مسلم: 1164).'
              : 'روزے کی نیت دل کے ارادے کا نام ہے جو صبح صادق سے پہلے ہونا ضروری ہے۔ رمضان کے بعد شوال کے ۶ نفلی روزے رکھنے کا عظیم اجر صحیح مسلم (1164) میں بیان ہوا ہے۔'}
          </p>
        </div>
      </div>

      {/* Guidance Cards: Taraweeh, Laylatul Qadr, Itikaf, Zakat & Fitrana */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            titleUr: 'تراویح اور قیامِ رمضان',
            titleAr: 'صلاة التراويح وقيام رمضان',
            bodyUr: 'جو ایمان اور ثواب کی نیت سے رمضان میں قیام کرے اس کے پچھلے گناہ بخش دیے جاتے ہیں (صحیح البخاری: 37)۔',
            bodyAr: '«من قام رمضان إيماناً واحتساباً غفر له ما تقدم من ذنبه» (صحيح البخاري: 37).',
          },
          {
            titleUr: 'لیلۃ القدر کی تلاش',
            titleAr: 'تحري ليلة القدر',
            bodyUr: 'رمضان کے آخری عشرے کی طاق راتوں میں لیلۃ القدر تلاش کریں اور یہ دعا پڑھیں: اللهم إنك عفو تحب العفو فاعف عني (ترمذی: 3513)۔',
            bodyAr: 'تحروها في الوتر من العشر الأواخر، والدعاء المأثور: «اللهم إنك عفو تحب العفو فاعف عني» (الترمذي: 3513).',
          },
          {
            titleUr: 'اعتکافِ مسنون',
            titleAr: 'الاعتكاف في العشر الأواخر',
            bodyUr: 'نبی کریم ﷺ رمضان کے آخری عشرے میں مسجد میں اعتکاف فرمایا کرتے تھے (صحیح البخاری: 2026)۔',
            bodyAr: 'كان النبي ﷺ يعتكف العشر الأواخر من رمضان حتى توفاه الله (صحيح البخاري: 2026).',
          },
          {
            titleUr: 'زکوٰۃ اور صدقۃ الفطر',
            titleAr: 'الزكاة وزكاة الفطر',
            bodyUr: 'صدقۃ الفطر نمازِ عید سے پہلے ادا کرنا فرض ہے تاکہ مساکین بھی عید کی خوشیوں میں شریک ہوں (صحیح البخاری: 1503)۔',
            bodyAr: 'زكاة الفطر طهرة للصائم وطعمة للمساكين وتُؤدى قبل صلاة العيد (صحيح البخاري: 1503).',
          },
        ].map((card, i) => (
          <div key={i} className="noor-card rounded-2xl p-5 space-y-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#062E24]">
              <Sparkles className="h-4 w-4 text-[#9A7B2C]" />
              <span>{lang === 'ar' ? card.titleAr : card.titleUr}</span>
            </h3>
            <p className="text-xs leading-relaxed text-[#0B0E0D]/80">
              {lang === 'ar' ? card.bodyAr : card.bodyUr}
            </p>
          </div>
        ))}
      </div>

      {/* Daily Quran Reading Tracker (30 Paras) */}
      <div className="noor-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#062E24]">
              {lang === 'ar' ? 'متابعة ختم القرآن اليومي (٣٠ جزءاً)' : 'روزانہ تلاوتِ قرآن ٹریکر (۳۰ پارے)'}
            </h2>
            <p className="text-xs text-[#9A7B2C]">
              {lang === 'ar'
                ? `المُنجز: ${completedJuz.length} من ٣٠ جزءاً`
                : `مکمل پارے: ${completedJuz.length} از ۳۰`}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
            const done = completedJuz.includes(j);
            return (
              <button
                key={j}
                type="button"
                onClick={() => toggleJuz(j)}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition ${
                  done
                    ? 'border-[#062E24] bg-[#062E24] text-[#E6C875]'
                    : 'border-[#C9A23F]/40 bg-[#FAF6EC] text-[#062E24]'
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{j}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 30-Day City Ramadan Timetable */}
      <div className="noor-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#9A7B2C]" />
          <h2 className="text-xl font-bold text-[#062E24]">
            {lang === 'ar'
              ? `إمساكية رمضان المتوقعة لمدينة ${selectedCity.nameAr}`
              : `رمضان المبارک کا متوقع نقشۂ سحر و افطار — ${selectedCity.nameUr}`}
          </h2>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm">{t.common.loading}</p>
        ) : data?.timetable?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-[#C9A23F] bg-[#062E24] text-[#E6C875]">
                  <th className="p-2.5">{lang === 'ar' ? 'رمضان' : 'رمضان'}</th>
                  <th className="p-2.5">{t.home.gregorianDateLabel}</th>
                  <th className="p-2.5">{lang === 'ar' ? 'نهاية السحور (الفجر)' : 'ختمِ سحر (فجر)'}</th>
                  <th className="p-2.5">{lang === 'ar' ? 'الإفطار (المغرب)' : 'افطار (مغرب)'}</th>
                </tr>
              </thead>
              <tbody>
                {data.timetable.map((row) => (
                  <tr key={row.ramadanDay} className="border-b border-[#C9A23F]/20 hover:bg-[#FAF6EC]">
                    <td className="p-2.5 text-center font-bold text-[#062E24]">{row.ramadanDay}</td>
                    <td className="p-2.5 text-center" dir="ltr">{row.dateISO}</td>
                    <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{row.sehriEnd}</td>
                    <td className="p-2.5 text-center font-bold text-[#9A7B2C]" dir="ltr">{row.iftarTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <GoldDivider />
    </div>
  );
};
