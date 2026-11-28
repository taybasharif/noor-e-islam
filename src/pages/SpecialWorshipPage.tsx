import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface QuranAyah {
  surah_number: number;
  ayah_number: number;
  uthmani_text: string;
  urdu_translation: string;
  urdu_translator: string;
  arabic_tafsir: string;
}

export const SpecialWorshipPage: React.FC = () => {
  const { lang, t } = useApp();
  const [baqarah285, setBaqarah285] = useState<QuranAyah | null>(null);
  const [baqarah286, setBaqarah286] = useState<QuranAyah | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/quran/ayah/2/285').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/quran/ayah/2/286').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([d1, d2]) => {
        if (d1?.ayah) setBaqarah285(d1.ayah);
        if (d2?.ayah) setBaqarah286(d2.ayah);
      })
      .catch(() => {});
  }, []);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <SeoHead title={t.home.specialWorshipTitle} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-center text-[#FAF6EC] sm:p-8">
        <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.home.specialWorshipTitle}</h1>
        <p className="mt-2 text-xs text-[#FAF6EC]/85">
          {lang === 'ar'
            ? 'سيد الاستغفار، دعاء القنوت في الوتر، وآخر آيتين من سورة البقرة بالنص الصحيح الموثق.'
            : 'سید الاستغفار، دعائے قنوت اور سورۃ البقرۃ کی آخری دو آیاتِ مبارکہ مستند حوالہ جات و فضائل کے ساتھ۔'}
        </p>
      </div>

      {/* 1. Sayyidul Istighfar */}
      <section id="sayyidul-istighfar" className="noor-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#062E24]">
            {lang === 'ar' ? 'سيد الاستغفار' : 'سید الاستغفار'}
          </h2>
          <VerifiedBadge />
        </div>

        <div className="noor-card-reading rounded-2xl p-5">
          <p className="font-arabic text-2xl leading-[2.3] text-[#062E24]">
            اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ
          </p>
        </div>

        <p className="font-urdu text-base leading-loose text-[#0B0E0D]">
          اے اللہ! تو ہی میرا رب ہے، تیرے سوا کوئی معبود نہیں، تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں، اور میں اپنی طاقت کے مطابق تیرے عہد اور وعدے پر قائم ہوں۔ میں اپنے کیے ہوئے اعمال کے شر سے تیری پناہ مانگتا ہوں، میں اپنے اوپر تیری نعمتوں کا اقرار کرتا ہوں اور اپنے گناہوں کا اعتراف کرتا ہوں، پس تو مجھے بخش دے، کیونکہ تیرے سوا کوئی گناہوں کو بخشنے والا نہیں۔
        </p>

        <div className="rounded-2xl border border-[#C9A23F]/35 bg-[#FAF6EC] p-4 text-xs leading-loose text-[#062E24] space-y-1.5">
          <p className="font-bold">
            {lang === 'ar' ? 'الفضيلة من صحيح البخاري (6306):' : 'صحیح بخاری (6306) سے مستند فضیلت:'}
          </p>
          <p>
            {lang === 'ar'
              ? 'قال النبي ﷺ: «مَنْ قَالَهَا مِنَ النَّهَارِ مُوقِنًا بِهَا فَمَاتَ مِنْ يَوْمِهِ قَبْلَ أَنْ يُمْسِيَ فَهُوَ مِنْ أَهْلِ الْجَنَّةِ، وَمَنْ قَالَهَا مِنَ اللَّيْلِ وَهُوَ مُوقِنٌ بِهَا فَمَاتَ قَبْلَ أَنْ يُصْبِحَ فَهُوَ مِنْ أَهْلِ الْجَنَّةِ».'
              : 'نبی کریم ﷺ نے فرمایا: جو شخص دن کے وقت یقین کے ساتھ یہ دعا پڑھے اور شام سے پہلے فوت ہو جائے تو وہ جنتی ہے، اور جو رات کے وقت یقین کے ساتھ پڑھے اور صبح سے پہلے فوت ہو جائے تو وہ جنتی ہے۔'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#9A7B2C]">
            {t.common.referenceLabel} صحیح البخاری: 6306 (روایت: شداد بن أوسؓ)
          </span>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                'istighfar',
                'اللهم أنت ربي لا إله إلا أنت خلقتني وأنا عبدك وأنا على عهدك ووعدك ما استطعت أعوذ بك من شر ما صنعت أبوء لك بنعمتك علي وأبوء بذنبي فاغفر لي فإنه لا يغفر الذنوب إلا أنت'
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#C9A23F]/50 px-3 py-1.5 font-bold text-[#062E24]"
          >
            {copied === 'istighfar' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied === 'istighfar' ? t.common.copied : t.common.copy}</span>
          </button>
        </div>
      </section>

      {/* 2. Dua-e-Qunoot */}
      <section id="dua-e-qunoot" className="noor-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#062E24]">
            {lang === 'ar' ? 'دعاء القنوت في صلاة الوتر' : 'دعائے قنوت (نمازِ وتر)'}
          </h2>
          <VerifiedBadge />
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold text-[#9A7B2C]">
              {lang === 'ar'
                ? '١. الصيغة المأثورة عن عمر بن الخطاب رضي الله عنه (المعتمدة في الفقه الحنفي):'
                : '۱۔ حضرت عمر بن خطابؓ سے مروی دعائے قنوت (فقہ حنفی میں معروف):'}
            </p>
            <div className="noor-card-reading rounded-2xl p-5">
              <p className="font-arabic text-2xl leading-[2.3] text-[#062E24]">
                اَللّٰهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَّفْجُرُكَ ۝ اَللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ، وَإِلَيْكَ نَسْعٰى وَنَحْفِدُ، وَنَرْجُو رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ
              </p>
            </div>
            <p className="font-urdu mt-3 text-base leading-loose text-[#0B0E0D]">
              اے اللہ! بے شک ہم تجھ سے مدد مانگتے ہیں، تجھ سے بخشش طلب کرتے ہیں، تجھ پر ایمان لاتے ہیں، تجھ پر بھروسہ کرتے ہیں، تیری بہترین تعریف کرتے ہیں، تیرا شکر ادا کرتے ہیں اور تیری ناشکری نہیں کرتے، اور ہر اس شخص کو چھوڑتے اور الگ کرتے ہیں جو تیری نافرمانی کرے۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں، تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، تیری ہی طرف دوڑتے اور حاضر ہوتے ہیں، تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں، بے شک تیرا عذاب کافروں کو پہنچنے والا ہے۔
            </p>
            <p className="mt-2 text-xs font-bold text-[#9A7B2C]">
              {t.common.referenceLabel} مصنف ابن أبی شیبۃ: 6965، السنن الکبریٰ للبیہقی: 2/210
            </p>
          </div>

          <GoldDivider className="my-4" />

          <div>
            <p className="mb-2 text-xs font-bold text-[#9A7B2C]">
              {lang === 'ar'
                ? '٢. دعاء القنوت المروي عن الحسن بن علي رضي الله عنهما:'
                : '۲۔ حضرت حسن بن علیؓ سے مروی نبوی دعائے قنوت:'}
            </p>
            <div className="noor-card-reading rounded-2xl p-5">
              <p className="font-arabic text-2xl leading-[2.3] text-[#062E24]">
                اَللّٰهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضٰى عَلَيْكَ، إِنَّهُ لَا يَذِلُّ مَنْ وَّالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ
              </p>
            </div>
            <p className="font-urdu mt-3 text-base leading-loose text-[#0B0E0D]">
              اے اللہ! مجھے ہدایت عطا فرما ان لوگوں میں جنہیں تو نے ہدایت دی، مجھے عافیت دے ان لوگوں میں جنہیں تو نے عافیت دی، میرا کارساز بن جا ان لوگوں میں جن کا تو کارساز بنا، جو تو نے مجھے عطا کیا اس میں برکت عطا فرما، اور جس چیز کا تو نے فیصلہ کیا اس کے شر سے مجھے بچا، بے شک تو ہی فیصلہ فرماتا ہے اور تیرے خلاف کوئی فیصلہ نہیں کیا جا سکتا۔ جسے تو دوست رکھے وہ ذلیل نہیں ہو سکتا اور جس سے تو دشمنی رکھے وہ عزت نہیں پا سکتا۔ اے ہمارے رب! تو بابرکت اور بلند و بالا ہے۔
            </p>
            <p className="mt-2 text-xs font-bold text-[#9A7B2C]">
              {t.common.referenceLabel} سنن أبی داود: 1425، جامع الترمذی: 464 (حسن)
            </p>
          </div>
        </div>
      </section>

      {/* 3. Last Two Verses of Surah Al-Baqarah (2:285-286) */}
      <section id="baqarah-last-two" className="noor-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-[#062E24]">
            <BookOpen className="h-6 w-6 text-[#9A7B2C]" />
            <span>
              {lang === 'ar'
                ? 'آخر آيتين من سورة البقرة (٢٨٥ - ٢٨٦)'
                : 'سورۃ البقرۃ کی آخری دو آیات (۲۸۵ - ۲۸۶)'}
            </span>
          </h2>
          <VerifiedBadge />
        </div>

        <BismillahBanner compact />

        {[baqarah285, baqarah286].map((ayah, idx) =>
          ayah ? (
            <div key={ayah.ayah_number} className="noor-card-reading rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#9A7B2C]">
                <span>
                  {lang === 'ar' ? `سورة البقرة — الآية ${ayah.ayah_number}` : `سورۃ البقرۃ — آیت ${ayah.ayah_number}`}
                </span>
                <span dir="ltr">2:{ayah.ayah_number}</span>
              </div>
              <p className="font-quran text-2xl leading-[2.5] text-[#062E24]">{ayah.uthmani_text}</p>
              <p className="font-urdu text-base leading-loose text-[#0B0E0D]">{ayah.urdu_translation}</p>
              {lang === 'ar' && ayah.arabic_tafsir && (
                <p className="text-xs text-[#062E24]/80">{ayah.arabic_tafsir}</p>
              )}
            </div>
          ) : (
            <p key={idx} className="text-sm">{t.common.loading}</p>
          )
        )}

        <div className="rounded-2xl border border-[#C9A23F]/40 bg-[#F6ECCB]/45 p-4 text-xs leading-loose text-[#062E24] space-y-1">
          <p className="flex items-center gap-1.5 font-bold">
            <Sparkles className="h-4 w-4 text-[#9A7B2C]" />
            <span>
              {lang === 'ar'
                ? 'الفضيلة الثابتة في الصحيحين:'
                : 'صحیح بخاری و صحیح مسلم سے ثابت فضیلت:'}
            </span>
          </p>
          <p>
            {lang === 'ar'
              ? 'قال النبي ﷺ: «مَنْ قَرَأَ بِالآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ فِي لَيْلَةٍ كَفَتَاهُ» (صحيح البخاري: 5009، صحيح مسلم: 808).'
              : 'نبی کریم ﷺ نے فرمایا: جو شخص رات کو سورۃ البقرۃ کی آخری دو آیات پڑھ لے، تو وہ اس کے لیے کافی ہو جاتی ہیں (صحیح البخاری: 5009، صحیح مسلم: 808)۔'}
          </p>
        </div>
      </section>
    </div>
  );
};
