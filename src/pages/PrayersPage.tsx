import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarDays, Clock, MapPin, Moon, Printer, RefreshCw, Settings2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';
import { PrayerTimesResponse } from '@shared/types';

export const PrayersPage: React.FC = () => {
  const {
    lang,
    t,
    selectedCity,
    setCityModalOpen,
    madhab,
    setMadhab,
    prayerData,
    prayerLoading,
    prayerError,
    refreshPrayers,
  } = useApp();

  const [tab, setTab] = useState<'daily' | 'monthly'>('daily');
  const [monthlyRows, setMonthlyRows] = useState<PrayerTimesResponse[]>([]);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);

  useEffect(() => {
    if (tab !== 'monthly') return;
    setMonthlyLoading(true);
    fetch(
      `/api/prayers/monthly?cityId=${encodeURIComponent(selectedCity.id)}&year=${selectedYear}&month=${selectedMonth}&madhab=${madhab}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.days) setMonthlyRows(d.days);
      })
      .finally(() => setMonthlyLoading(false));
  }, [tab, selectedCity.id, selectedYear, selectedMonth, madhab]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <SeoHead title={t.prayers.pageTitle} description={t.prayers.pageSubtitle} />

      {/* Header Card */}
      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC] sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.prayers.pageTitle}</h1>
            <p className="text-xs text-[#FAF6EC]/85 sm:text-sm">{t.prayers.pageSubtitle}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#E6C875]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3B2E] px-3 py-1">
                <MapPin className="h-3.5 w-3.5" />
                {lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr} (
                <span dir="ltr">
                  {selectedCity.latitude.toFixed(2)}°N, {selectedCity.longitude.toFixed(2)}°E
                </span>
                )
              </span>
              {prayerData && (
                <span>
                  {lang === 'ar' ? prayerData.hijri.formattedAr : prayerData.hijri.formattedUr} •{' '}
                  {lang === 'ar' ? prayerData.gregorian.formattedAr : prayerData.gregorian.formattedUr}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="rounded-xl bg-[#E6C875] px-4 py-2.5 text-xs font-bold text-[#062E24] hover:bg-[#F6ECCB]"
            >
              {t.common.selectCity}
            </button>
            <button
              type="button"
              onClick={refreshPrayers}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6C875]/60 px-4 py-2.5 text-xs font-bold text-[#E6C875] hover:bg-white/10"
            >
              <RefreshCw className={`h-4 w-4 ${prayerLoading ? 'animate-spin' : ''}`} />
              <span>{t.common.refresh}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Settings & Night Info Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="noor-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#062E24]">
            <Settings2 className="h-4 w-4 text-[#9A7B2C]" />
            <span>{t.prayers.settingsTitle}</span>
          </div>
          <p className="text-xs text-[#0B0E0D]/80">
            <strong>{t.prayers.calculationMethodLabel}</strong> {t.prayers.calculationMethodValue}
          </p>
          <p className="text-xs text-[#0B0E0D]/80">
            <strong>{t.prayers.timezoneLabel}</strong> {t.prayers.timezoneValue}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-bold text-[#062E24]">{t.prayers.madhabLabel}</span>
            <button
              type="button"
              onClick={() => setMadhab('hanafi')}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                madhab === 'hanafi' ? 'bg-[#062E24] text-[#E6C875]' : 'bg-[#FAF6EC] text-[#062E24] border border-[#C9A23F]/40'
              }`}
            >
              {t.prayers.madhabHanafi}
            </button>
            <button
              type="button"
              onClick={() => setMadhab('shafi')}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                madhab === 'shafi' ? 'bg-[#062E24] text-[#E6C875]' : 'bg-[#FAF6EC] text-[#062E24] border border-[#C9A23F]/40'
              }`}
            >
              {t.prayers.madhabShafi}
            </button>
          </div>
        </div>

        <div className="noor-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#062E24]">
            <Moon className="h-4 w-4 text-[#9A7B2C]" />
            <span>{t.prayers.nightDurationLabel}</span>
          </div>
          <p className="text-base font-bold text-[#062E24]">
            {prayerData
              ? lang === 'ar'
                ? prayerData.nightDurationFormattedAr
                : prayerData.nightDurationFormattedUr
              : '—'}
          </p>
          <p className="text-xs text-[#9A7B2C]">
            {t.prayers.lastThirdLabel}{' '}
            <strong dir="ltr">{prayerData?.lastThirdStartFormatted || '—'}</strong>
          </p>
        </div>

        <div className="noor-card rounded-2xl border-amber-600/40 bg-amber-50/50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4" />
            <span>{t.prayers.prohibitedLabel}</span>
          </div>
          <p className="text-xs leading-relaxed text-amber-950/90">{t.prayers.prohibitedNotice}</p>
        </div>
      </div>

      {/* Tabs: Daily vs Monthly */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#C9A23F]/50 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'daily' ? 'bg-[#062E24] text-[#E6C875]' : 'text-[#062E24]'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{t.home.fullScheduleTitle}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('monthly')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'monthly' ? 'bg-[#062E24] text-[#E6C875]' : 'text-[#062E24]'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>{t.prayers.monthlyTimetableTitle}</span>
          </button>
        </div>

        {tab === 'monthly' && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#9A7B2C] bg-white px-4 py-2 text-xs font-bold text-[#062E24]"
          >
            <Printer className="h-4 w-4 text-[#9A7B2C]" />
            <span>{t.common.printSchedule}</span>
          </button>
        )}
      </div>

      {prayerError && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-5 text-center space-y-3">
          <p className="text-sm font-bold text-red-800">{prayerError}</p>
          <button
            type="button"
            onClick={refreshPrayers}
            className="rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white"
          >
            {t.common.retry}
          </button>
        </div>
      )}

      {/* DAILY 11-STEP SCHEDULE */}
      {tab === 'daily' && prayerData && (
        <div className="space-y-3">
          {prayerData.schedule.map((item) => {
            const isCurrent = prayerData.currentStepKey === item.key;
            const isNext = prayerData.nextStepKey === item.key;
            return (
              <Link
                key={item.key}
                to={`/prayers/${item.key}`}
                className={`block rounded-2xl border p-4 transition sm:p-5 ${
                  isNext
                    ? 'border-2 border-[#9A7B2C] bg-[#062E24] text-white shadow-lg'
                    : isCurrent
                    ? 'border-2 border-[#062E24] bg-[#F6ECCB]/60'
                    : 'noor-card hover:border-[#9A7B2C]'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isNext ? 'bg-[#E6C875] text-[#062E24]' : 'bg-[#062E24] text-[#E6C875]'
                        }`}
                      >
                        {item.order}
                      </span>
                      <h2 className={`text-lg font-bold ${isNext ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                        {lang === 'ar' ? item.nameAr : item.nameUr}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.classification === 'farz'
                            ? 'bg-[#9A7B2C] text-white'
                            : item.classification === 'prohibited'
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-[#E6C875]/40 text-[#062E24]'
                        }`}
                      >
                        {lang === 'ar' ? item.badgeAr : item.badgeUr}
                      </span>
                    </div>
                    <p className={`text-xs ${isNext ? 'text-[#FAF6EC]/85' : 'text-[#0B0E0D]/75'}`}>
                      {lang === 'ar' ? item.shortNoteAr : item.shortNoteUr}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:text-left">
                    <div dir="ltr">
                      <p className={`text-xl font-bold ${isNext ? 'text-white' : 'text-[#062E24]'}`}>
                        {item.timeFormatted}
                      </p>
                      {item.endTimeFormatted && (
                        <p className={`text-[11px] ${isNext ? 'text-[#E6C875]' : 'text-[#0B0E0D]/60'}`}>
                          → {item.endTimeFormatted}
                        </p>
                      )}
                    </div>
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        isNext ? 'bg-[#E6C875] text-[#062E24]' : 'bg-[#062E24]/10 text-[#062E24]'
                      }`}
                    >
                      {t.common.viewDetails}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* MONTHLY TABLE */}
      {tab === 'monthly' && (
        <div className="noor-card rounded-3xl p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="rounded-xl border border-[#C9A23F]/50 bg-white px-3 py-2 text-xs font-bold text-[#062E24]"
            >
              {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="rounded-xl border border-[#C9A23F]/50 bg-white px-3 py-2 text-xs font-bold text-[#062E24]"
            >
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {monthlyLoading ? (
            <p className="py-8 text-center text-sm">{t.common.loading}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-xs">
                <thead>
                  <tr className="border-b-2 border-[#C9A23F] bg-[#062E24] text-[#E6C875]">
                    <th className="p-2.5 text-right">{t.home.gregorianDateLabel}</th>
                    <th className="p-2.5 text-right">{t.home.hijriDateLabel}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'التهجد' : 'تہجد'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'الفجر' : 'فجر'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'الشروق' : 'طلوع'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'الزوال' : 'زوال'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'الظهر' : 'ظہر'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'العصر' : 'عصر'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'المغرب' : 'مغرب'}</th>
                    <th className="p-2.5">{lang === 'ar' ? 'العشاء' : 'عشاء'}</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRows.map((row) => {
                    const getT = (k: string) => row.schedule.find((s) => s.key === k)?.timeFormatted || '—';
                    return (
                      <tr key={row.dateISO} className="border-b border-[#C9A23F]/20 hover:bg-[#FAF6EC]">
                        <td className="p-2.5 font-semibold text-[#062E24]" dir="ltr">
                          {row.dateISO}
                        </td>
                        <td className="p-2.5 text-[#0B0E0D]/80">
                          {lang === 'ar' ? row.hijri.formattedAr : row.hijri.formattedUr}
                        </td>
                        <td className="p-2.5 text-center" dir="ltr">{getT('tahajjud')}</td>
                        <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{getT('fajr')}</td>
                        <td className="p-2.5 text-center text-amber-800" dir="ltr">{getT('sunrise')}</td>
                        <td className="p-2.5 text-center text-amber-800" dir="ltr">{getT('zawal')}</td>
                        <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{getT('zuhr')}</td>
                        <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{getT('asr')}</td>
                        <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{getT('maghrib')}</td>
                        <td className="p-2.5 text-center font-bold text-[#062E24]" dir="ltr">{getT('isha')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <GoldDivider />
    </div>
  );
};
