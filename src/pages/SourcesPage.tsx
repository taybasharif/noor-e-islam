import React, { useEffect, useState } from 'react';
import { BookMarked, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface SourceRow {
  id: number;
  content_type: string;
  source_website: string;
  original_book: string;
  translator_or_edition: string;
  reference_number: string;
  content_version: string;
  verification_status: string;
  usage_permission: string;
  notes_ur: string;
  notes_ar: string;
}

export const SourcesPage: React.FC = () => {
  const { lang, t } = useApp();
  const [sources, setSources] = useState<SourceRow[]>([]);

  useEffect(() => {
    fetch('/api/sources')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.sources && setSources(d.sources))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <SeoHead title={t.nav.sources} />
      <div className="noor-card rounded-3xl p-6 sm:p-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#062E24]">{t.nav.sources}</h1>
          <p className="text-sm text-[#9A7B2C]">
            {lang === 'ar'
              ? 'السجل العلمي الموثق لمصادر القرآن الكريم والحديث النبوي والأدعية وحساب المواقيت'
              : 'قرآنِ کریم، احادیثِ مبارکہ، مسنون دعاؤں اور اوقاتِ نماز کے مستند علمی مصادر و اجازت نامے'}
          </p>
        </div>

        <GoldDivider />

        <div className="mb-6 rounded-2xl border border-[#C9A23F]/40 bg-[#FAF6EC] p-4 text-xs leading-relaxed text-[#062E24]">
          <div className="flex items-center gap-2 font-bold mb-1">
            <ShieldCheck className="h-4 w-4 text-[#9A7B2C]" />
            <span>
              {lang === 'ar'
                ? 'منهج التحقق ذو المرحلتين'
                : 'دو مرحلہ جاتی تصدیقی نظام'}
            </span>
          </div>
          <p>
            {lang === 'ar'
              ? 'يخضع كل محتوى إسلامي للمطابقة الآلية مع المصادر المعتمدة ثم للمراجعة الشرعية قبل النشر. لا يُنشر أي نص قرآني أو حديثي دون مرجع موثق.'
              : 'نورِ اسلام پر شائع ہونے والا ہر دینی مواد پہلے مستند مآخذ سے جانچا جاتا ہے اور پھر علمی نظرِ ثانی کے بعد شائع کیا جاتا ہے۔'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sources.map((s) => (
            <div key={s.id} className="rounded-2xl border border-[#C9A23F]/40 bg-white p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062E24]">
                  <BookMarked className="h-4 w-4 text-[#9A7B2C]" />
                  <span>{s.original_book}</span>
                </span>
                <VerifiedBadge />
              </div>
              <p className="text-xs font-semibold text-[#9A7B2C]">{s.translator_or_edition}</p>
              <p className="text-xs text-[#0B0E0D]/80">{lang === 'ar' ? s.notes_ar : s.notes_ur}</p>
              <div className="border-t border-[#C9A23F]/20 pt-2 text-[11px] text-[#0B0E0D]/65 space-y-0.5">
                <p dir="ltr" className="text-right">{s.source_website}</p>
                <p>{s.usage_permission}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
