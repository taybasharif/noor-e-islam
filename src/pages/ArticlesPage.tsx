import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface ArticleRow {
  id: number;
  slug: string;
  category_slug: string;
  category_ur: string;
  category_ar: string;
  title_ur: string;
  title_ar: string;
  summary_ur: string;
  summary_ar: string;
  body_ur: string;
  body_ar: string;
  references_text: string;
  seo_title_ur: string;
  seo_title_ar: string;
  seo_desc_ur: string;
  seo_desc_ar: string;
}

export const ArticlesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { lang, t } = useApp();
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [article, setArticle] = useState<ArticleRow | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      setLoading(true);
      fetch(`/api/articles/${encodeURIComponent(slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setArticle(d?.article || null))
        .finally(() => setLoading(false));
      return;
    }

    setLoading(true);
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    fetch(`/api/articles${params}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setArticles(d?.articles || []))
      .finally(() => setLoading(false));
  }, [slug, query]);

  if (slug) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
        <SeoHead
          title={
            article
              ? lang === 'ar'
                ? article.seo_title_ar || article.title_ar
                : article.seo_title_ur || article.title_ur
              : t.nav.articles
          }
          description={article ? (lang === 'ar' ? article.seo_desc_ar || article.summary_ar : article.seo_desc_ur || article.summary_ur) : undefined}
        />

        <Link to="/articles" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#062E24]">
          <ArrowRight className="h-4 w-4" />
          <span>{t.nav.articles}</span>
        </Link>

        {loading ? (
          <p className="text-center text-sm">{t.common.loading}</p>
        ) : article ? (
          <article className="noor-card rounded-3xl p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#E6C875]/40 px-3 py-1 text-xs font-bold text-[#062E24]">
                {lang === 'ar' ? article.category_ar : article.category_ur}
              </span>
              <VerifiedBadge />
            </div>
            <h1 className="text-2xl font-bold text-[#062E24] sm:text-3xl">
              {lang === 'ar' ? article.title_ar : article.title_ur}
            </h1>
            <p className="text-sm font-semibold text-[#9A7B2C]">
              {lang === 'ar' ? article.summary_ar : article.summary_ur}
            </p>
            <GoldDivider className="my-4" />
            <div className="whitespace-pre-line text-base leading-loose text-[#0B0E0D]">
              {lang === 'ar' ? article.body_ar : article.body_ur}
            </div>
            <div className="border-t border-[#C9A23F]/30 pt-4 text-xs font-bold text-[#9A7B2C]">
              {t.common.referenceLabel} {article.references_text}
            </div>
          </article>
        ) : (
          <p className="text-center text-sm">{t.common.loading}</p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <SeoHead title={t.nav.articles} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC]">
        <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.articles}</h1>
        <p className="mt-1 text-xs text-[#FAF6EC]/85">
          {lang === 'ar'
            ? 'مقالات إسلامية محققة ومراجعة في العبادة والأخلاق والسيرة والأسرة.'
            : 'عبادات، اخلاق، رمضان اور اصلاحِ معاشرہ پر مستند و مراجعہ شدہ اسلامی مضامین۔'}
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B2C]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث في المقالات...' : 'اسلامی مضمون تلاش کریں...'}
          className="w-full rounded-xl border border-[#C9A23F]/50 bg-white py-2.5 pr-10 pl-4 text-sm"
        />
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm">{t.common.loading}</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.id}
              to={`/articles/${a.slug}`}
              className="noor-card flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#9A7B2C]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#E6C875]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#062E24]">
                    {lang === 'ar' ? a.category_ar : a.category_ur}
                  </span>
                  <BookOpen className="h-4 w-4 text-[#9A7B2C]" />
                </div>
                <h2 className="text-lg font-bold text-[#062E24]">
                  {lang === 'ar' ? a.title_ar : a.title_ur}
                </h2>
                <p className="text-xs leading-relaxed text-[#0B0E0D]/80">
                  {lang === 'ar' ? a.summary_ar : a.summary_ur}
                </p>
              </div>
              <span className="mt-4 text-xs font-bold text-[#9A7B2C]">{t.common.readMore} ←</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
