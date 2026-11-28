import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Copy, ScrollText, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GoldDivider, VerifiedBadge } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

interface HadithRow {
  id: number;
  collection_slug: string;
  collection_ur: string;
  collection_ar: string;
  book_ur: string;
  book_ar: string;
  hadith_number: string;
  numbering_system: string;
  topic_slug: string;
  topic_ur: string;
  topic_ar: string;
  arabic_text: string;
  urdu_translation: string;
  arabic_explanation: string;
  grading_ur: string;
  grading_ar: string;
  reference_text: string;
  source_website: string;
  edition: string;
}

const HADITH_TOPICS = [
  { slug: '', ur: 'تمام موضوعات', ar: 'جميع المواضيع' },
  { slug: 'sabr', ur: 'صبر', ar: 'الصبر' },
  { slug: 'shukr', ur: 'شکر', ar: 'الشكر' },
  { slug: 'namaz', ur: 'نماز', ar: 'الصلاة' },
  { slug: 'akhlaq', ur: 'اخلاق', ar: 'الأخلاق' },
  { slug: 'parents', ur: 'والدین', ar: 'بر الوالدين' },
  { slug: 'forgiveness', ur: 'معافی و استغفار', ar: 'المغفرة' },
  { slug: 'charity', ur: 'صدقہ و خیرات', ar: 'الصدقة' },
  { slug: 'truthfulness', ur: 'سچائی', ar: 'الصدق' },
  { slug: 'kindness', ur: 'رحم دلی', ar: 'الرحمة' },
  { slug: 'dua', ur: 'دعا', ar: 'الدعاء' },
  { slug: 'zikr', ur: 'ذکرِ الٰہی', ar: 'الذكر' },
  { slug: 'tawakkul', ur: 'توکل', ar: 'التوكل' },
  { slug: 'good-deeds', ur: 'نیک اعمال', ar: 'الأعمال الصالحة' },
];

export const HadithPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { lang, t, hadithBookmarks, toggleHadithBookmark } = useApp();

  const [collection, setCollection] = useState('');
  const [topic, setTopic] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<HadithRow[]>([]);
  const [singleHadith, setSingleHadith] = useState<HadithRow | null>(null);
  const [stats, setStats] = useState<Array<{ collection_slug: string; count: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetch(`/api/hadith/${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setSingleHadith(d?.hadith || null))
        .finally(() => setLoading(false));
      return;
    }

    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: '15',
    });
    if (collection) params.set('collection', collection);
    if (topic) params.set('topic', topic);
    if (query.trim()) params.set('q', query.trim());

    fetch(`/api/hadith?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setItems(d.items || []);
          setTotal(d.total || 0);
          setTotalPages(d.totalPages || 1);
          setStats(d.collectionStats || []);
        }
      })
      .finally(() => setLoading(false));
  }, [id, collection, topic, query, page]);

  const copyHadith = (h: HadithRow) => {
    navigator.clipboard?.writeText(`${h.arabic_text}\n\n${h.urdu_translation}\n(${h.reference_text})`);
    setCopiedId(h.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (id) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
        <SeoHead title={singleHadith ? singleHadith.reference_text : t.nav.hadith} />
        <Link to="/hadith" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#062E24]">
          <ArrowRight className="h-4 w-4" />
          <span>{t.nav.hadith}</span>
        </Link>
        {loading ? (
          <p className="text-center text-sm">{t.common.loading}</p>
        ) : singleHadith ? (
          <div className="noor-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#062E24] px-3 py-1 text-xs font-bold text-[#E6C875]">
                {lang === 'ar' ? singleHadith.collection_ar : singleHadith.collection_ur} — #{singleHadith.hadith_number}
              </span>
              <VerifiedBadge />
            </div>
            <p className="text-xs font-bold text-[#9A7B2C]">
              {lang === 'ar' ? singleHadith.book_ar : singleHadith.book_ur}
            </p>
            <div className="noor-card-reading rounded-2xl p-5">
              <p className="font-arabic text-xl leading-loose text-[#062E24]">{singleHadith.arabic_text}</p>
            </div>
            <p className="font-urdu text-base leading-loose text-[#0B0E0D]">{singleHadith.urdu_translation}</p>
            <div className="border-t border-[#C9A23F]/30 pt-3 text-xs text-[#062E24] space-y-1">
              <p>
                <strong>{lang === 'ar' ? 'الحكم:' : 'درجہ:'}</strong>{' '}
                {lang === 'ar' ? singleHadith.grading_ar : singleHadith.grading_ur}
              </p>
              <p className="text-[#9A7B2C] font-bold">{singleHadith.reference_text}</p>
              <p className="text-[#0B0E0D]/60">
                {singleHadith.numbering_system} • {singleHadith.edition}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-center text-sm">{t.common.loading}</p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <SeoHead title={t.nav.hadith} />

      <div className="islamic-pattern-dark rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-6 text-[#FAF6EC]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#E6C875] sm:text-3xl">{t.nav.hadith}</h1>
            <p className="mt-1 text-xs text-[#FAF6EC]/85">
              {lang === 'ar'
                ? 'مكتبة حديثية موثقة تضم مختارات مطابقة من صحيح البخاري وصحيح مسلم وجامع الترمذي (مع التنبيه أن الكتب الأصلية أكبر من هذا المختار).'
                : 'صحیح بخاری، صحیح مسلم اور جامع ترمذی کی تصدیق شدہ احادیث کا قابلِ تلاش ذخیرہ (مکمل اصل کتب اس سے کہیں زیادہ احادیث پر مشتمل ہیں)۔'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.map((st) => (
              <span
                key={st.collection_slug}
                className="rounded-xl border border-[#C9A23F]/50 bg-[#0B3B2E] px-3 py-1.5 text-xs font-bold text-[#E6C875]"
              >
                {st.collection_slug === 'bukhari'
                  ? lang === 'ar'
                    ? 'البخاري'
                    : 'بخاری'
                  : st.collection_slug === 'muslim'
                  ? lang === 'ar'
                    ? 'مسلم'
                    : 'مسلم'
                  : lang === 'ar'
                  ? 'الترمذي'
                  : 'ترمذی'}
                : {st.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="noor-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {[
            { slug: '', ur: 'تمام کتب', ar: 'جميع الكتب' },
            { slug: 'bukhari', ur: 'صحیح البخاری', ar: 'صحيح البخاري' },
            { slug: 'muslim', ur: 'صحیح مسلم', ar: 'صحيح مسلم' },
            { slug: 'tirmidhi', ur: 'جامع الترمذی', ar: 'جامع الترمذي' },
          ].map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setCollection(c.slug);
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                collection === c.slug
                  ? 'bg-[#062E24] text-[#E6C875]'
                  : 'border border-[#C9A23F]/40 bg-[#FAF6EC] text-[#062E24]'
              }`}
            >
              {lang === 'ar' ? c.ar : c.ur}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B2C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                lang === 'ar'
                  ? 'ابحث في نص الحديث أو الرقم أو الباب...'
                  : 'حدیث کا متن، اردو ترجمہ یا حدیث نمبر تلاش کریں...'
              }
              className="w-full rounded-xl border border-[#C9A23F]/50 bg-white py-2 pr-9 pl-3 text-sm"
            />
          </div>
          <select
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#C9A23F]/50 bg-white px-3 py-2 text-xs font-bold text-[#062E24]"
          >
            {HADITH_TOPICS.map((tp) => (
              <option key={tp.slug} value={tp.slug}>
                {lang === 'ar' ? tp.ar : tp.ur}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <p className="py-10 text-center text-sm font-bold">{t.common.loading}</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#0B0E0D]/70">
          {lang === 'ar' ? 'لا توجد أحاديث مطابقة لبحثك.' : 'تلاش کے مطابق کوئی حدیث نہیں ملی۔'}
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((h) => {
            const isBm = hadithBookmarks.includes(h.id);
            return (
              <article key={h.id} className="noor-card rounded-3xl p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A23F]/25 pb-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#062E24] px-3 py-0.5 font-bold text-[#E6C875]">
                      <ScrollText className="h-3.5 w-3.5" />
                      {lang === 'ar' ? h.collection_ar : h.collection_ur} #{h.hadith_number}
                    </span>
                    <span className="rounded-full bg-[#E6C875]/35 px-2.5 py-0.5 font-bold text-[#062E24]">
                      {lang === 'ar' ? h.topic_ar : h.topic_ur}
                    </span>
                    <VerifiedBadge />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyHadith(h)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C9A23F]/45 px-2.5 py-1 text-xs font-bold text-[#062E24]"
                    >
                      {copiedId === h.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedId === h.id ? t.common.copied : t.common.copy}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHadithBookmark(h.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                        isBm ? 'border-[#9A7B2C] bg-[#E6C875]/40 text-[#062E24]' : 'border-[#C9A23F]/45 text-[#062E24]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{isBm ? t.common.bookmarked : t.common.bookmark}</span>
                    </button>
                    <Link
                      to={`/hadith/${h.id}`}
                      className="rounded-lg bg-[#062E24] px-2.5 py-1 text-xs font-bold text-[#E6C875]"
                    >
                      {t.common.viewDetails}
                    </Link>
                  </div>
                </div>

                <p className="text-xs font-semibold text-[#9A7B2C]">
                  {lang === 'ar' ? h.book_ar : h.book_ur}
                </p>

                <div className="noor-card-reading rounded-2xl p-4">
                  <p className="font-arabic text-lg leading-loose text-[#062E24]">{h.arabic_text}</p>
                </div>

                <p className="font-urdu text-base leading-loose text-[#0B0E0D]">{h.urdu_translation}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#0B0E0D]/70">
                  <span>{lang === 'ar' ? h.grading_ar : h.grading_ur}</span>
                  <span className="font-bold text-[#9A7B2C]">{h.reference_text}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded-xl border border-[#C9A23F] bg-white px-4 py-2 text-xs font-bold text-[#062E24] disabled:opacity-40"
        >
          {lang === 'ar' ? 'السابق' : 'پچھلا صفحہ'}
        </button>
        <span className="text-xs font-bold text-[#062E24]" dir="ltr">
          {page} / {totalPages} ({total})
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="rounded-xl border border-[#C9A23F] bg-white px-4 py-2 text-xs font-bold text-[#062E24] disabled:opacity-40"
        >
          {lang === 'ar' ? 'التالي' : 'اگلا صفحہ'}
        </button>
      </div>

      <GoldDivider />
    </div>
  );
};
