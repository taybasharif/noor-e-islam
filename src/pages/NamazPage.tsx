import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface NamazSectionData {
  key: 'fajr' | 'zuhr' | 'asr' | 'maghrib' | 'isha';
  titleUr: string;
  titleAr: string;
  farzRakatsUr: string;
  farzRakatsAr: string;
  sunnahNaflUr: string;
  sunnahNaflAr: string;
  virtuesUr: string;
  virtuesAr: string;
  azkarUr: string[];
  azkarAr: string[];
  tasbeehUr: string;
  tasbeehAr: string;
  hadithUr: string;
  hadithAr: string;
  quranReminderUr: string;
  quranReminderAr: string;
}

const FIVE_NAMAZ_DATA: NamazSectionData[] = [
  {
    key: 'fajr',
    titleUr: 'نمازِ فجر',
    titleAr: 'صلاة الفجر',
    farzRakatsUr: '۲ رکعت فرض (باجماعت ادائیگی مردوں پر واجب/سنتِ مؤکدہ درجے کی تاکید)',
    farzRakatsAr: 'ركعتان فرض عين (تُؤدى جماعة في المسجد)',
    sunnahNaflUr: 'فرض سے پہلے ۲ رکعت سنتِ مؤکدہ (انتہائی تاکید والی سنت)۔ طلوعِ آفتاب کے ۱۵ منٹ بعد اشراق کے نوافل پڑھے جا سکتے ہیں۔',
    sunnahNaflAr: 'ركعتان سنة مؤكدة قبل الفريضة، وبعد الشروق بربع ساعة يمكن صلاة نافلة الإشراق.',
    virtuesUr: 'فجر کی نماز دن کے آغاز میں فرشتوں کی حاضری کا وقت ہے اور ایمان و منافقت کے درمیان نمایاں فرق ہے۔',
    virtuesAr: 'صلاة الفجر تشهدها ملائكة الليل والنهار، ومن صلاها في جماعة فهو في ذمة الله.',
    azkarUr: [
      'فرض کے بعد: أستغفر الله (۳ بار)، اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام',
      'آیۃ الکرسی (۱ بار) اور قل ہو اللہ، قل اعوذ برب الفلق، قل اعوذ برب الناس (۳-۳ بار)',
      'صبح کی مسنون دعا: أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ (صحیح مسلم: 2723)',
    ],
    azkarAr: [
      'الاستغفار ثلاثاً، اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام',
      'آية الكرسي والمعوذات ثلاث مرات',
      'من أذكار الصباح: «أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ...» (صحيح مسلم: 2723)',
    ],
    tasbeehUr: '۳۳ مرتبہ سُبْحَانَ اللّٰهِ، ۳۳ مرتبہ اَلْحَمْدُ لِلّٰهِ، ۳۴ مرتبہ اَللّٰهُ أَكْبَرُ (صحیح مسلم: 597)',
    tasbeehAr: 'سبحان الله (٣٣)، الحمد لله (٣٣)، الله أكبر (٣٤) أو ٣٣ ثم التهليل تمام المائة (صحيح مسلم: 597).',
    hadithUr: '«رَكْعَتَا الْفَجْرِ خَيْرٌ مِنَ الدُّنْيَا وَمَا فِيهَا» — فجر کی دو سنتیں دنیا اور اس کی ہر چیز سے بہتر ہیں (صحیح مسلم: 725)۔',
    hadithAr: '«رَكْعَتَا الْفَجْرِ خَيْرٌ مِنَ الدُّنْيَا وَمَا فِيهَا» (صحيح مسلم: 725).',
    quranReminderUr: '﴿أَقِمِ الصَّلَاةَ لِدُلُوكِ الشَّمْسِ إِلَىٰ غَسَقِ اللَّيْلِ وَقُرْآنَ الْفَجْرِ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا﴾ (الإسراء: 78)',
    quranReminderAr: '﴿وَقُرْآنَ الْفَجْرِ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا﴾ (سورة الإسراء: 78)',
  },
  {
    key: 'zuhr',
    titleUr: 'نمازِ ظہر',
    titleAr: 'صلاة الظهر',
    farzRakatsUr: '۴ رکعت فرض',
    farzRakatsAr: '٤ ركعات فرض',
    sunnahNaflUr: 'فرض سے پہلے ۴ سنتِ مؤکدہ، فرض کے بعد ۲ سنتِ مؤکدہ، اور ۲ نفل مستحب (یا بعد میں مجموعی ۴ رکعات سنن و نوافل)۔',
    sunnahNaflAr: '٤ ركعات سنة قبلية مؤكدة + ٢ ركعتان بعدية مؤكدة (أو أربع ركعات بعدها).',
    virtuesUr: 'زوالِ آفتاب کے بعد دن کے درمیان اللہ کی یاد کا بہترین ذریعہ جب آسمان کے دروازے کھولے جاتے ہیں۔',
    virtuesAr: 'وقت تفتح فيه أبواب السماء بعد زوال الشمس ويُستحب فيه إسباغ السنن الرواتب.',
    azkarUr: [
      'فرض کے بعد مسنون استغفار اور اللهم أعني على ذكرك وشكرك وحسن عبادتك (سنن أبی داود: 1522)',
      'آیۃ الکرسی (سنن النسائی الکبریٰ: 9928 — ہر فرض نماز کے بعد پڑھنے کی ترغیب)',
    ],
    azkarAr: [
      'أستغفر الله ثلاثاً، اللهم أعني على ذكرك وشكرك وحسن عبادتك (أبو داود: 1522)',
      'قراءة آية الكرسي دبر كل صلاة مكتوبة',
    ],
    tasbeehUr: '۳۳ مرتبہ سبحان اللہ، ۳۳ مرتبہ الحمد للہ، ۳۳ مرتبہ اللہ اکبر، اور ۱۰۰ پورا کرنے کے لیے لا الہ الا اللہ وحدہ لا شریک لہ... (صحیح مسلم: 597)',
    tasbeehAr: 'التسبيح والتحميد والتكبير ٣٣ مرة ثم تمام المائة بالتهليل (صحيح مسلم: 597).',
    hadithUr: '«مَنْ حَافَظَ عَلَى أَرْبَعِ رَكَعَاتٍ قَبْلَ الظُّهْرِ وَأَرْبَعٍ بَعْدَهَا حَرَّمَهُ اللَّهُ عَلَى النَّارِ» (جامع الترمذی: 428)۔',
    hadithAr: '«مَنْ حَافَظَ عَلَى أَرْبَعِ رَكَعَاتٍ قَبْلَ الظُّهْرِ وَأَرْبَعٍ بَعْدَهَا حَرَّمَهُ اللَّهُ عَلَى النَّارِ» (الترمذي: 428).',
    quranReminderUr: '﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ﴾ (البقرۃ: 238)',
    quranReminderAr: '﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ﴾ (البقرة: 238)',
  },
  {
    key: 'asr',
    titleUr: 'نمازِ عصر',
    titleAr: 'صلاة العصر',
    farzRakatsUr: '۴ رکعت فرض',
    farzRakatsAr: '٤ ركعات فرض',
    sunnahNaflUr: 'فرض سے پہلے ۴ رکعت سنتِ غیر مؤکدہ (مستحب)۔ فرض ادا کرنے کے بعد غروبِ آفتاب تک کوئی نفل نماز نہیں پڑھی جاتی۔',
    sunnahNaflAr: 'يُستحب أربع ركعات قبل الفرض؛ أما بعد أداء فرض العصر فلا صلاة نافلة حتى تغرب الشمس (صحيح البخاري: 586).',
    virtuesUr: 'اکثر مفسرین و محدثین کے نزدیک صلوٰۃ وسطیٰ سے مراد نمازِ عصر ہے، جس کی حفاظت پر جنت کی بشارت دی گئی ہے۔',
    virtuesAr: 'هي الصلاة الوسطى عند جمهور العلماء، وقد ورد وعيد شديد في تفويتها وبشارة عظيمة بالمحافظة عليها.',
    azkarUr: [
      'فرض کے بعد مسنون تسبیحات اور آیۃ الکرسی',
      'شام کے اذکار کی تیاری اور استغفار: رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
    ],
    azkarAr: [
      'الأذكار المأثورة دبر الصلاة المكتوبة',
      'الاستعداد لأذكار المساء والإكثار من التسبيح قبل غروب الشمس',
    ],
    tasbeehUr: 'تسبیحِ فاطمی (۳۳-۳۳-۳۴) اور کلمۂ تمجید و استغفار۔',
    tasbeehAr: 'التسبيح (٣٣)، التحميد (٣٣)، التكبير (٣٤) بعد السلام.',
    hadithUr: '«مَنْ صَلَّى الْبَرْدَيْنِ دَخَلَ الْجَنَّةَ» — جو دو ٹھنڈی نمازیں (فجر اور عصر) پابندی سے پڑھے گا وہ جنت میں داخل ہو گا (صحیح البخاری: 574)۔',
    hadithAr: '«مَنْ صَلَّى الْبَرْدَيْنِ دَخَلَ الْجَنَّةَ» (صحيح البخاري: 574).',
    quranReminderUr: '﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا﴾ (طٰہٰ: 130)',
    quranReminderAr: '﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا﴾ (سورة طه: 130)',
  },
  {
    key: 'maghrib',
    titleUr: 'نمازِ مغرب',
    titleAr: 'صلاة المغرب',
    farzRakatsUr: '۳ رکعت فرض',
    farzRakatsAr: '٣ ركعات فرض',
    sunnahNaflUr: 'فرض کے بعد ۲ رکعت سنتِ مؤکدہ، اور اس کے بعد اوابین/نوافل (۲ تا ۶ رکعت) مستحب ہیں؛ فرض و نفل کا واضح فرق برقرار رکھیں۔',
    sunnahNaflAr: 'ركعتان سنة مؤكدة بعد الفرض، ويُستحب التنفل بين المغرب والعشاء مع التمييز التام بين الفريضة والنافلة.',
    virtuesUr: 'غروبِ آفتاب کے ساتھ ہی مغرب کی ادائیگی میں جلدی کرنا سنتِ نبوی ﷺ ہے۔',
    virtuesAr: 'يُستحب تعجيل صلاة المغرب عند غروب الشمس ومباشرة أذكار المساء بعدها.',
    azkarUr: [
      'شام کی مسنون دعا: أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ (صحیح مسلم: 2723)',
      'معوذات (سورۃ الإخلاص، الفلق، الناس) تین تین بار (سنن أبی داود: 5082)',
      'اَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ (صحیح مسلم: 2708)',
    ],
    azkarAr: [
      '«أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ...» (صحيح مسلم: 2723)',
      'قراءة الإخلاص والمعوذتين ثلاث مرات',
      '«أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ» (صحيح مسلم: 2708)',
    ],
    tasbeehUr: 'فرض کے بعد تسبیحِ فاطمی اور سید الاستغفار (صحیح البخاری: 6306)۔',
    tasbeehAr: 'التسبيحات المأثورة وقراءة سيد الاستغفار في المساء (صحيح البخاري: 6306).',
    hadithUr: 'رات کے آغاز پر بچوں کو سنبھالنے اور بسم اللہ پڑھ کر برتن ڈھانپنے و دروازے بند کرنے کی مسنون ہدایات (صحیح البخاری: 3280)۔',
    hadithAr: '«إِذَا كَانَ جُنْحُ اللَّيْلِ فَكُفُّوا صِبْيَانَكُمْ...» (صحيح البخاري: 3280).',
    quranReminderUr: '﴿فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ﴾ (الروم: 17)',
    quranReminderAr: '﴿فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ﴾ (الروم: 17)',
  },
  {
    key: 'isha',
    titleUr: 'نمازِ عشاء',
    titleAr: 'صلاة العشاء',
    farzRakatsUr: '۴ رکعت فرض + ۳ رکعت وتر (فقہ حنفی میں واجب، جمہور کے نزدیک سنتِ مؤکدہ)',
    farzRakatsAr: '٤ ركعات فرض + الوتر (سنة مؤكدة عند الجمهور وواجب عند الحنفية)',
    sunnahNaflUr: 'فرض سے پہلے ۴ سنتِ غیر مؤکدہ، فرض کے بعد ۲ سنتِ مؤکدہ + ۲ نفل، اور رات کے آخری حصے میں نمازِ تہجد۔',
    sunnahNaflAr: 'ركعتان سنة مؤكدة بعد الفريضة، ثم الوتر، ومن نوى قيام الليل أخر الوتر إلى آخر الليل أو صلى بعده التهجد.',
    virtuesUr: 'عشاء اور فجر کی جماعت میں شرکت منافقین پر سب سے بھاری مگر مؤمن کے لیے پوری رات کے قیام کے برابر اجر رکھتی ہے۔',
    virtuesAr: 'صلاة العشاء في جماعة تعدل قيام نصف الليل، ومع الفجر تعدل قيام الليل كله (صحيح مسلم: 656).',
    azkarUr: [
      'نماز کے بعد کے مسنون اذکار اور سونے سے پہلے کی دعائیں: بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا (صحیح البخاری: 6324)',
      'سورۃ البقرۃ کی آخری دو آیات (2:285-286) اور آیۃ الکرسی (صحیح البخاری: 5009، 5010)',
      'سونے سے پہلے ۳۳ سبحان اللہ، ۳۳ الحمد للہ، ۳۴ اللہ اکبر (صحیح البخاری: 6318)',
    ],
    azkarAr: [
      'أذكار النوم: «بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا» (صحيح البخاري: 6324)',
      'قراءة آية الكرسي وآخر آيتين من سورة البقرة (صحيح البخاري: 5009، 5010)',
      'التسبيح (٣٣)، التحميد (٣٣)، التكبير (٣٤) عند أخذ المضجع (صحيح البخاري: 6318)',
    ],
    tasbeehUr: 'نماز کے بعد ۳۳-۳۳-۳۴ اور سونے سے قبل تسبیحِ فاطمی ۳۳-۳۳-۳۴۔',
    tasbeehAr: 'التسبيح المأثور بعد الصلاة وعند النوم (صحيح البخاري: 6318).',
    hadithUr: '«مَنْ صَلَّى الْعِشَاءَ فِي جَمَاعَةٍ فَكَأَنَّمَا قَامَ نِصْفَ اللَّيْلِ» (صحیح مسلم: 656)۔',
    hadithAr: '«مَنْ صَلَّى الْعِشَاءَ فِي جَمَاعَةٍ فَكَأَنَّمَا قَامَ نِصْفَ اللَّيْلِ» (صحيح مسلم: 656).',
    quranReminderUr: '﴿تَتَجَافَىٰ جُنُوبُهُمْ عَنِ الْمَضَاجِعِ يَدْعُونَ رَبَّهُمْ خَوْفًا وَطَمَعًا﴾ (السجدۃ: 16)',
    quranReminderAr: '﴿تَتَجَافَىٰ جُنُوبُهُمْ عَنِ الْمَضَاجِعِ يَدْعُونَ رَبَّهُمْ خَوْفًا وَطَمَعًا﴾ (السجدة: 16)',
  },
];

export const NamazPage: React.FC = () => {
  const { lang, t, prayerData } = useApp();
  const [activeTab, setActiveTab] = useState<'fajr' | 'zuhr' | 'asr' | 'maghrib' | 'isha'>('fajr');

  const current = FIVE_NAMAZ_DATA.find((n) => n.key === activeTab) ?? FIVE_NAMAZ_DATA[0];
  const liveTime = prayerData?.schedule.find((s) => s.key === current.key)?.timeFormatted;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <SeoHead title={t.nav.namaz} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC] sm:p-8">
        <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.namaz}</h1>
        <p className="mt-2 text-xs text-[#FAF6EC]/85">
          {lang === 'ar'
            ? 'أقسام تفصيلية للصلوات الخمس المفروضة مع بيان الفرض والسنة والنافلة والأذكار المأثورة.'
            : 'پانچوں فرض نمازوں کے الگ الگ مکمل ابواب — فرض، سنت اور نفل کی واضح تفریق، تسبیحات اور مستند اذکار کے ساتھ۔'}
        </p>
      </div>

      {/* 5 Prayer Selector Tabs */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {FIVE_NAMAZ_DATA.map((item) => {
          const isActive = item.key === activeTab;
          const time = prayerData?.schedule.find((s) => s.key === item.key)?.timeFormatted;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`rounded-2xl border p-3.5 text-center transition ${
                isActive
                  ? 'border-[#9A7B2C] bg-[#062E24] text-white shadow-md'
                  : 'noor-card text-[#062E24] hover:border-[#9A7B2C]'
              }`}
            >
              <p className={`text-base font-bold ${isActive ? 'text-[#E6C875]' : 'text-[#062E24]'}`}>
                {lang === 'ar' ? item.titleAr : item.titleUr}
              </p>
              <p className="mt-1 text-xs font-semibold opacity-85" dir="ltr">
                {time || '—'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Namaz Section Content */}
      <div className="noor-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A23F]/35 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-[#062E24]">
              {lang === 'ar' ? current.titleAr : current.titleUr}
            </h2>
            <VerifiedBadge />
          </div>
          <div className="flex items-center gap-3">
            {liveTime && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#062E24] px-3.5 py-1.5 text-sm font-bold text-[#E6C875]" dir="ltr">
                <Clock className="h-4 w-4" />
                {liveTime}
              </span>
            )}
            <Link
              to={`/prayers/${current.key}`}
              className="rounded-xl border border-[#9A7B2C] px-3.5 py-1.5 text-xs font-bold text-[#062E24]"
            >
              {t.common.viewDetails}
            </Link>
          </div>
        </div>

        {/* Farz vs Sunnah/Nafl Separation */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#062E24]/30 bg-[#FAF6EC] p-5 space-y-2">
            <span className="inline-block rounded-full bg-[#062E24] px-3 py-0.5 text-xs font-bold text-[#E6C875]">
              {t.prayers.farzLabel}
            </span>
            <p className="text-sm leading-relaxed text-[#062E24]">
              {lang === 'ar' ? current.farzRakatsAr : current.farzRakatsUr}
            </p>
          </div>

          <div className="rounded-2xl border border-[#C9A23F]/50 bg-white p-5 space-y-2">
            <span className="inline-block rounded-full bg-[#E6C875]/50 px-3 py-0.5 text-xs font-bold text-[#062E24]">
              {t.prayers.naflLabel}
            </span>
            <p className="text-sm leading-relaxed text-[#0B0E0D]/85">
              {lang === 'ar' ? current.sunnahNaflAr : current.sunnahNaflUr}
            </p>
          </div>
        </div>

        {/* Quranic Reminder */}
        <div className="noor-card-reading rounded-2xl p-5 text-center">
          <p className="font-quran text-xl text-[#062E24]">
            {lang === 'ar' ? current.quranReminderAr : current.quranReminderUr}
          </p>
        </div>

        {/* Hadith & Virtues */}
        <div className="rounded-2xl border border-[#C9A23F]/35 bg-white p-5 space-y-2">
          <h3 className="text-base font-bold text-[#062E24]">
            {lang === 'ar' ? 'الفضائل والحديث الصحيح' : 'فضائل اور مستند حدیث'}
          </h3>
          <p className="text-sm text-[#0B0E0D]/85">{lang === 'ar' ? current.virtuesAr : current.virtuesUr}</p>
          <p className="rounded-xl bg-[#FAF6EC] p-3 text-sm font-semibold text-[#062E24]">
            {lang === 'ar' ? current.hadithAr : current.hadithUr}
          </p>
        </div>

        {/* Azkar & Tasbeeh */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#C9A23F]/35 bg-[#FAF6EC] p-5 space-y-2.5">
            <h3 className="text-base font-bold text-[#062E24]">
              {lang === 'ar' ? 'الأذكار والأدعية المأثورة' : 'مسنون اذکار و دعائیں'}
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-[#0B0E0D]/85">
              {(lang === 'ar' ? current.azkarAr : current.azkarUr).map((z, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#062E24]" />
                  <span>{z}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#C9A23F]/35 bg-white p-5 space-y-2.5">
            <h3 className="text-base font-bold text-[#062E24]">
              {lang === 'ar' ? 'التسبيح بعد الصلاة' : 'بعدِ نماز تسبیح'}
            </h3>
            <p className="text-sm leading-loose text-[#0B0E0D]/85">
              {lang === 'ar' ? current.tasbeehAr : current.tasbeehUr}
            </p>
          </div>
        </div>
      </div>

      <GoldDivider />
    </div>
  );
};
