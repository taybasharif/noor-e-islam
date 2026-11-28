import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

const SALAWAT_LIST = [
  {
    id: 'ibrahim',
    titleUr: 'درودِ ابراہیمی (نماز کا مسنون درود)',
    titleAr: 'الصلاة الإبراهيمية',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَّجِيدٌ ۝ اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَّجِيدٌ',
    urdu:
      'اے اللہ! محمد ﷺ پر اور محمد ﷺ کی آل پر رحمت نازل فرما جس طرح تو نے ابراہیمؑ پر اور ابراہیمؑ کی آل پر رحمت نازل فرمائی، بے شک تو بڑی تعریف والا، بڑی بزرگی والا ہے۔ اے اللہ! محمد ﷺ پر اور محمد ﷺ کی آل پر برکت نازل فرما جس طرح تو نے ابراہیمؑ پر اور ابراہیمؑ کی آل پر برکت نازل فرمائی، بے شک تو بڑی تعریف والا، بڑی بزرگی والا ہے۔',
    arabicNote: 'أصح وأكمل صيغ الصلاة على النبي ﷺ الواردة في الصحيحين وتُقرأ في التشهد.',
    reference: 'صحیح البخاری: 3370، صحیح مسلم: 406',
  },
  {
    id: 'humayd',
    titleUr: 'صلاۃِ نبوی (ابو حمید ساعدیؓ کی روایت)',
    titleAr: 'الصلاة على النبي ﷺ (رواية أبي حميد الساعدي)',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا صَلَّيْتَ عَلٰى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلٰى مُحَمَّدٍ وَّأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا بَارَكْتَ عَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَّجِيدٌ',
    urdu:
      'اے اللہ! محمد ﷺ پر، آپ کی ازواجِ مطہرات پر اور آپ کی ذریت پر رحمت نازل فرما جس طرح تو نے ابراہیمؑ کی آل پر رحمت نازل فرمائی، اور محمد ﷺ پر، آپ کی ازواج اور ذریت پر برکت نازل فرما جس طرح تو نے ابراہیمؑ کی آل پر برکت نازل فرمائی، بے شک تو تعریف والا اور بزرگی والا ہے۔',
    arabicNote: 'صيغة صحيحة ثابتة في الصحيحين تُذكر فيها أزواج النبي ﷺ وذريته.',
    reference: 'صحیح البخاری: 3369، صحیح مسلم: 407',
  },
  {
    id: 'short',
    titleUr: 'مختصر صلوٰۃ و سلام',
    titleAr: 'الصلاة والسلام المختصرة على النبي ﷺ',
    arabic: 'صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ — اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى نَبِيِّنَا مُحَمَّدٍ',
    urdu: 'اللہ تعالیٰ کی رحمت اور سلامتی ہو آپ ﷺ پر — اے اللہ! ہمارے نبی محمد ﷺ پر رحمت اور سلامتی نازل فرما۔',
    arabicNote: 'قال الله تعالى: ﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾.',
    reference: 'سورۃ الأحزاب: 56؛ صحیح مسلم: 384، 408',
  },
];

export const DroodPage: React.FC = () => {
  const { lang, t } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dailyCount, setDailyCount] = useState<number>(() => {
    const saved = localStorage.getItem('noor_drood_count');
    return saved ? Number(saved) || 0 : 0;
  });

  const incrementCount = () => {
    const next = dailyCount + 1;
    setDailyCount(next);
    localStorage.setItem('noor_drood_count', String(next));
  };

  const resetCount = () => {
    setDailyCount(0);
    localStorage.setItem('noor_drood_count', '0');
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <SeoHead title={t.nav.drood} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-center text-[#FAF6EC] sm:p-10">
        <p className="text-lg">🤍</p>
        <h1 className="mt-2 text-3xl font-bold text-[#E6C875]">{t.nav.drood}</h1>
        <p className="font-quran mt-3 text-xl text-white">
          ﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾
        </p>
        <p className="mt-2 text-xs text-[#E6C875]/90">
          {lang === 'ar'
            ? 'سورة الأحزاب: ٥٦ — «من صلى عليّ واحدة صلى الله عليه عشراً» (صحيح مسلم: 408)'
            : 'سورۃ الأحزاب: ۵۶ — نبی کریم ﷺ نے فرمایا: جو مجھ پر ایک مرتبہ درود بھیجتا ہے، اللہ اس پر دس رحمتیں نازل فرماتا ہے (صحیح مسلم: 408)'}
        </p>
      </div>

      {/* Daily Drood Reminder & Counter */}
      <div className="noor-card flex flex-col items-center justify-between gap-4 rounded-3xl p-6 sm:flex-row">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#062E24]">
            {lang === 'ar' ? 'التذكير اليومي بالصلاة على النبي ﷺ 🤍' : 'روزانہ درودِ پاک یاد دہانی 🤍'}
          </h2>
          <p className="text-xs text-[#0B0E0D]/80">
            {lang === 'ar'
              ? 'خُص يوم الجمعة وليلتها بالإكثار من الصلاة على النبي ﷺ (سنن أبي داود: 1047).'
              : 'خاص طور پر جمعہ کے دن اور رات میں کثرت سے درودِ پاک پڑھنے کی ترغیب آئی ہے (سنن أبی داود: 1047)۔'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-2xl border border-[#C9A23F] bg-[#FAF6EC] px-4 py-2 text-lg font-bold text-[#062E24]" dir="ltr">
            {dailyCount}
          </span>
          <button
            type="button"
            onClick={incrementCount}
            className="rounded-xl bg-[#062E24] px-5 py-2.5 text-xs font-bold text-[#E6C875] hover:bg-[#0B3B2E]"
          >
            {lang === 'ar' ? 'صلِّ على النبي ﷺ 🤍' : 'درودِ پاک پڑھیں 🤍'}
          </button>
          <button
            type="button"
            onClick={resetCount}
            className="rounded-xl border border-[#C9A23F]/50 px-3 py-2 text-xs font-bold text-[#9A7B2C]"
          >
            {lang === 'ar' ? 'تصفير' : 'صفر'}
          </button>
        </div>
      </div>

      <BismillahBanner compact />

      <div className="space-y-5">
        {SALAWAT_LIST.map((item) => (
          <article key={item.id} className="noor-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#062E24]">
                {lang === 'ar' ? item.titleAr : item.titleUr} 🤍
              </h2>
              <VerifiedBadge />
            </div>

            <div className="noor-card-reading rounded-2xl p-5">
              <p className="font-arabic text-2xl leading-[2.3] text-[#062E24]">{item.arabic}</p>
            </div>

            <p className="font-urdu text-base leading-loose text-[#0B0E0D]">{item.urdu}</p>
            {lang === 'ar' && (
              <p className="rounded-xl bg-[#FAF6EC] p-3 text-xs text-[#062E24]">{item.arabicNote}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9A23F]/25 pt-3 text-xs">
              <span className="font-bold text-[#9A7B2C]">
                {t.common.referenceLabel} {item.reference}
              </span>
              <button
                type="button"
                onClick={() => copyText(item.id, `${item.arabic}\n\n${item.urdu}\n(${item.reference})`)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#C9A23F]/50 px-3 py-1.5 font-bold text-[#062E24]"
              >
                {copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId === item.id ? t.common.copied : t.common.copy}</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      <GoldDivider />
    </div>
  );
};
