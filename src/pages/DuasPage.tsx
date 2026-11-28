import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Copy, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface DuaRow {
  id: number;
  slug: string;
  category_slug: string;
  category_ur: string;
  category_ar: string;
  title_ur: string;
  title_ar: string;
  arabic_text: string;
  urdu_translation: string;
  arabic_explanation: string;
  reference_text: string;
}

const DUA_CATEGORIES = [
  { slug: '', ur: 'تمام دعائیں', ar: 'جميع الأدعية' },
  { slug: 'eating-drinking', ur: 'کھانے اور پینے کی دعائیں', ar: 'أدعية الطعام والشراب' },
  { slug: 'sleeping', ur: 'سونے اور جاگنے کی دعائیں', ar: 'أذكار النوم والاستيقاظ' },
  { slug: 'home-travel', ur: 'گھر اور سفر کی دعائیں', ar: 'أدعية المنزل والسفر' },
  { slug: 'daily-life', ur: 'روزمرہ معمولات کی دعائیں', ar: 'أذكار الحركة والحياة اليومية' },
  { slug: 'other-duas', ur: 'دیگر مسنون دعائیں', ar: 'أدعية مأثورة متنوعة' },
];

export const DuasPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { lang, t, duaBookmarks, toggleDuaBookmark } = useApp();

  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [duas, setDuas] = useState<DuaRow[]>([]);
  const [singleDua, setSingleDua] = useState<DuaRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      setLoading(true);
      fetch(`/api/duas/${encodeURIComponent(slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setSingleDua(d?.dua || null))
        .finally(() => setLoading(false));
      return;
    }

    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (query.trim()) params.set('q', query.trim());
    fetch(`/api/duas?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDuas(d?.duas || []))
      .finally(() => setLoading(false));
  }, [slug, category, query]);

  const copyDua = (d: DuaRow) => {
    navigator.clipboard?.writeText(`${d.arabic_text}\n\n${d.urdu_translation}\n(${d.reference_text})`);
    setCopiedSlug(d.slug);
    setTimeout(() => setCopiedSlug(null), 1800);
  };

  if (slug) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
        <SeoHead title={singleDua ? (lang === 'ar' ? singleDua.title_ar : singleDua.title_ur) : t.nav.duas} />
        <Link to="/duas" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#062E24]">
          <ArrowRight className="h-4 w-4" />
          <span>{t.nav.duas}</span>
        </Link>
        {loading ? (
          <p className="text-center text-sm">{t.common.loading}</p>
        ) : singleDua ? (
          <div className="noor-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#E6C875]/40 px-3 py-1 text-xs font-bold text-[#062E24]">
                {lang === 'ar' ? singleDua.category_ar : singleDua.category_ur}
              </span>
              <VerifiedBadge />
            </div>
            <h1 className="text-2xl font-bold text-[#062E24]">
              {lang === 'ar' ? singleDua.title_ar : singleDua.title_ur}
            </h1>
            <div className="noor-card-reading rounded-2xl p-5">
              <p className="font-arabic text-2xl leading-loose text-[#062E24]">{singleDua.arabic_text}</p>
            </div>
            <p className="font-urdu text-base leading-loose text-[#0B0E0D]">{singleDua.urdu_translation}</p>
            {singleDua.arabic_explanation && (
              <p className="rounded-xl bg-[#FAF6EC] p-3.5 text-sm text-[#062E24]">
                {singleDua.arabic_explanation}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A23F]/30 pt-4">
              <p className="text-xs font-bold text-[#9A7B2C]">
                {t.common.referenceLabel} {singleDua.reference_text}
              </p>
              <button
                type="button"
                onClick={() => copyDua(singleDua)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875]"
              >
                {copiedSlug === singleDua.slug ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedSlug === singleDua.slug ? t.common.copied : t.common.copy}</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <SeoHead title={t.nav.duas} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC]">
        <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.duas}</h1>
        <p className="mt-1 text-xs text-[#FAF6EC]/85">
          {lang === 'ar'
            ? 'أدعية وأذكار نبوية مأثورة في الطعام والنوم والسفر والبيت والحياة اليومية مع توثيق المصادر.'
            : 'کھانے پینے، سونے جاگنے، گھر، سفر اور روزمرہ زندگی کی مستند مسنون دعائیں مکمل حوالہ جات کے ساتھ۔'}
        </p>
      </div>

      {/* Category Filter + Search */}
      <div className="noor-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {DUA_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                category === c.slug
                  ? 'bg-[#062E24] text-[#E6C875]'
                  : 'border border-[#C9A23F]/40 bg-[#FAF6EC] text-[#062E24]'
              }`}
            >
              {lang === 'ar' ? c.ar : c.ur}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B2C]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث في الأدعية...' : 'دعا یا ترجمہ تلاش کریں...'}
            className="w-full rounded-xl border border-[#C9A23F]/50 bg-white py-2 pr-9 pl-3 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm">{t.common.loading}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {duas.map((d) => {
            const isBm = duaBookmarks.includes(d.slug);
            return (
              <article key={d.id} className="noor-card flex flex-col justify-between rounded-3xl p-5 space-y-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E6C875]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#062E24]">
                      {lang === 'ar' ? d.category_ar : d.category_ur}
                    </span>
                    <VerifiedBadge />
                  </div>
                  <Link to={`/duas/${d.slug}`}>
                    <h2 className="text-lg font-bold text-[#062E24] hover:text-[#9A7B2C]">
                      {lang === 'ar' ? d.title_ar : d.title_ur}
                    </h2>
                  </Link>
                  <div className="noor-card-reading rounded-2xl p-4">
                    <p className="font-arabic text-xl leading-loose text-[#062E24]">{d.arabic_text}</p>
                  </div>
                  <p className="font-urdu text-sm leading-loose text-[#0B0E0D]">{d.urdu_translation}</p>
                  {lang === 'ar' && d.arabic_explanation && (
                    <p className="text-xs text-[#062E24]/80">{d.arabic_explanation}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9A23F]/25 pt-3 text-xs">
                  <span className="font-bold text-[#9A7B2C]">{d.reference_text}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyDua(d)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C9A23F]/45 px-2.5 py-1 font-bold text-[#062E24]"
                    >
                      {copiedSlug === d.slug ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedSlug === d.slug ? t.common.copied : t.common.copy}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleDuaBookmark(d.slug)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold ${
                        isBm ? 'border-[#9A7B2C] bg-[#E6C875]/40 text-[#062E24]' : 'border-[#C9A23F]/45 text-[#062E24]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{isBm ? t.common.bookmarked : t.common.bookmark}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <GoldDivider />
    </div>
  );
};
