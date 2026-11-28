import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Info, MoonStar } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface CalendarDay {
  dateISO: string;
  gregorianDay: number;
  weekdayIndex: number;
  hijri: {
    day: number;
    month: number;
    year: number;
    monthNameUr: string;
    monthNameAr: string;
  };
}

const ISLAMIC_EVENTS = [
  { month: 1, day: 1, ur: 'نیا ہجری سال (یکم محرم)', ar: 'رأس السنة الهجرية (١ محرم)' },
  { month: 1, day: 10, ur: 'یومِ عاشوراء (۱۰ محرم)', ar: 'يوم عاشوراء (١٠ محرم)' },
  { month: 9, day: 1, ur: 'آغازِ رمضان المبارک', ar: 'غرة شهر رمضان المبارك' },
  { month: 10, day: 1, ur: 'عید الفطر (یکم شوال)', ar: 'عيد الفطر المبارك (١ شوال)' },
  { month: 12, day: 8, ur: 'ایامِ حج کا آغاز (۸ ذوالحجہ)', ar: 'يوم التروية وبداية مناسك الحج (٨ ذو الحجة)' },
  { month: 12, day: 9, ur: 'یومِ عرفہ (۹ ذوالحجہ)', ar: 'يوم عرفة (٩ ذو الحجة)' },
  { month: 12, day: 10, ur: 'عید الاضحیٰ (۱۰ ذوالحجہ)', ar: 'عيد الأضحى المبارك (١٠ ذو الحجة)' },
  { month: 12, day: 11, ur: 'ایامِ تشریق (۱۱-۱۳ ذوالحجہ)', ar: 'أيام التشريق (١١-١٣ ذو الحجة)' },
];

export const CalendarPage: React.FC = () => {
  const { lang, t } = useApp();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [todayISO, setTodayISO] = useState('');
  const [todayHijri, setTodayHijri] = useState<{ formattedUr: string; formattedAr: string } | null>(null);
  const [adjustmentDays, setAdjustmentDays] = useState(0);

  useEffect(() => {
    fetch(`/api/calendar/hijri?year=${year}&month=${month}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setDays(d.days || []);
          setTodayISO(d.todayISO || '');
          setTodayHijri(d.todayHijri || null);
          setAdjustmentDays(d.adjustmentDays ?? 0);
        }
      })
      .catch(() => {});
  }, [year, month]);

  const weekdays =
    lang === 'ar'
      ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
      : ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];

  const firstWeekday = days[0]?.weekdayIndex ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <SeoHead title={t.nav.calendar} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.calendar}</h1>
            {todayHijri && (
              <p className="mt-1.5 text-sm font-semibold text-white">
                {lang === 'ar' ? todayHijri.formattedAr : todayHijri.formattedUr}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="rounded-xl bg-[#0B3B2E] border border-[#C9A23F]/60 px-3 py-2 text-xs font-bold text-[#E6C875]"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="rounded-xl bg-[#0B3B2E] border border-[#C9A23F]/60 px-3 py-2 text-xs font-bold text-[#E6C875]"
            >
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Moon sighting explanation */}
      <div className="noor-card flex items-start gap-3 rounded-2xl p-4 text-xs leading-relaxed text-[#062E24]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7B2C]" />
        <div>
          <p className="font-bold">
            {lang === 'ar'
              ? `ملاحظة اختلاف المطالع ورؤية الهلال (التعديل الحالي: ${adjustmentDays} يوم)`
              : `رویتِ ہلال اور تاریخ کی تبدیلی کی وضاحت (موجودہ ترمیم: ${adjustmentDays} دن)`}
          </p>
          <p className="mt-1 text-[#0B0E0D]/80">
            {lang === 'ar'
              ? 'التقويم الهجري قمري يعتمد على رؤية الهلال الشرعية. قد يختلف التاريخ الفعلي عن الحساب الفلكي بيوم واحد تبعاً لإعلان الجهات الشرعية المختصة في باكستان، ويمكن تعديله من لوحة الإدارة.'
              : 'ہجری قمری مہینے کا آغاز شرعی رویتِ ہلال پر موقوف ہوتا ہے۔ فلکی حساب اور مقامی رویت میں ایک دن کا فرق ممکن ہے، جسے انتظامی پینل سے مقامی اعلان کے مطابق ایڈجسٹ کیا جا سکتا ہے۔'}
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="noor-card rounded-3xl p-4 sm:p-6">
        <div className="mb-3 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#062E24]">
          {weekdays.map((w) => (
            <div key={w} className="rounded-lg bg-[#FAF6EC] py-2">{w}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[70px] rounded-xl bg-[#FAF6EC]/30" />
          ))}
          {days.map((d) => {
            const isToday = d.dateISO === todayISO;
            const hasEvent = ISLAMIC_EVENTS.find(
              (ev) => ev.month === d.hijri.month && ev.day === d.hijri.day
            );
            return (
              <div
                key={d.dateISO}
                className={`min-h-[76px] rounded-xl border p-2 transition ${
                  isToday
                    ? 'border-2 border-[#9A7B2C] bg-[#062E24] text-white'
                    : hasEvent
                    ? 'border-[#9A7B2C] bg-[#F6ECCB]/50'
                    : 'border-[#C9A23F]/25 bg-white'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${isToday ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                    {d.hijri.day}
                  </span>
                  <span className={`text-[10px] ${isToday ? 'text-white/75' : 'text-[#0B0E0D]/55'}`} dir="ltr">
                    {d.gregorianDay}
                  </span>
                </div>
                <p className={`mt-1 text-[10px] ${isToday ? 'text-white/90' : 'text-[#9A7B2C]'}`}>
                  {lang === 'ar' ? d.hijri.monthNameAr : d.hijri.monthNameUr}
                </p>
                {hasEvent && (
                  <p className={`mt-0.5 text-[9px] font-bold ${isToday ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                    ★
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Important Islamic Dates */}
      <div className="noor-card rounded-3xl p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#062E24]">
          <MoonStar className="h-5 w-5 text-[#9A7B2C]" />
          <span>{lang === 'ar' ? 'المناسبات والأيام الإسلامية المهمة' : 'اہم اسلامی ایام و تاریخیں'}</span>
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ISLAMIC_EVENTS.map((ev, i) => (
            <div key={i} className="rounded-2xl border border-[#C9A23F]/35 bg-[#FAF6EC] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#9A7B2C]">
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>{ev.day} / {ev.month}</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#062E24]">
                {lang === 'ar' ? ev.ar : ev.ur}
              </p>
            </div>
          ))}
        </div>
      </div>

      <GoldDivider />
    </div>
  );
};
