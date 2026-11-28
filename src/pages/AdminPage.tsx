import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileText,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  ScrollText,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SeoHead } from '@/components/SeoHead';

type AdminTab = 'overview' | 'messages' | 'articles' | 'daily' | 'verification' | 'settings';

export const AdminPage: React.FC = () => {
  const { lang, t } = useApp();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [messages, setMessages] = useState<Array<Record<string, unknown>>>([]);
  const [articles, setArticles] = useState<Array<Record<string, unknown>>>([]);
  const [dailyMessages, setDailyMessages] = useState<Array<Record<string, unknown>>>([]);
  const [hadithList, setHadithList] = useState<Array<Record<string, unknown>>>([]);
  const [duasList, setDuasList] = useState<Array<Record<string, unknown>>>([]);
  const [prayerSettings, setPrayerSettings] = useState<Record<string, unknown>>({});
  const [ramadanSettings, setRamadanSettings] = useState<Record<string, unknown>>({});
  const [seoForm, setSeoForm] = useState<Record<string, unknown>>({});
  const [statusNotice, setStatusNotice] = useState('');

  // New Article Form
  const [artForm, setArtForm] = useState({
    title_ur: '',
    title_ar: '',
    summary_ur: '',
    summary_ar: '',
    body_ur: '',
    body_ar: '',
    references_text: '',
    category_slug: 'general',
    category_ur: 'اسلامی تعلیمات',
    category_ar: 'تعاليم إسلامية',
    verification_status: 'under_verification',
  });

  // New Daily Message Form
  const [msgForm, setMsgForm] = useState({
    scheduled_date: new Date().toISOString().slice(0, 10),
    topic_ur: '',
    topic_ar: '',
    title_ur: '',
    title_ar: '',
    source_type: 'hadith',
    arabic_text: '',
    urdu_translation: '',
    lesson_ur: '',
    lesson_ar: '',
    explanation_ur: '',
    explanation_ar: '',
    reference_text: '',
    verification_status: 'published',
  });

  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3500);
  };

  const loadAllAdminData = useCallback(async () => {
    const [ov, msgs, arts, dms, had, duas, sets] = await Promise.all([
      fetch('/api/admin/overview').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/messages').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/articles').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/daily-messages').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/hadith?limit=30').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/duas').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/settings').then((r) => (r.ok ? r.json() : null)),
    ]);
    if (ov?.stats) setOverview(ov.stats);
    if (msgs?.messages) setMessages(msgs.messages);
    if (arts?.articles) setArticles(arts.articles);
    if (dms?.messages) setDailyMessages(dms.messages);
    if (had?.items) setHadithList(had.items);
    if (duas?.duas) setDuasList(duas.duas);
    if (sets?.prayerSettings) setPrayerSettings(sets.prayerSettings);
    if (sets?.ramadanSettings) setRamadanSettings(sets.ramadanSettings);
    if (sets?.seoSettings) setSeoForm(sets.seoSettings);
  }, []);

  useEffect(() => {
    fetch('/api/admin/session')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated) {
          setAuthenticated(true);
          loadAllAdminData();
        }
      })
      .finally(() => setCheckingSession(false));
  }, [loadAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const body = await res.json();
    if (!res.ok) {
      setLoginError(lang === 'ar' ? body.errorAr : body.errorUr);
      return;
    }
    setAuthenticated(true);
    setPassword('');
    loadAllAdminData();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
  };

  const statusLabels: Record<string, { ur: string; ar: string }> = {
    draft: { ur: 'مسودہ', ar: 'مسودة' },
    under_verification: { ur: 'زیرِ تصدیق', ar: 'قيد التحقق' },
    verified: { ur: 'تصدیق شدہ', ar: 'موثق' },
    published: { ur: 'شائع شدہ', ar: 'منشور' },
    unverified: { ur: 'غیر تصدیق شدہ', ar: 'غير موثق' },
  };

  if (checkingSession) {
    return <div className="p-12 text-center text-sm">{t.common.loading}</div>;
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <SeoHead title={t.nav.admin} />
        <div className="noor-card rounded-3xl p-7 space-y-5">
          <div className="text-center space-y-2">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#062E24] text-[#E6C875]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-[#062E24]">{t.nav.admin}</h1>
            <p className="text-xs text-[#0B0E0D]/70">
              {lang === 'ar' ? 'تسجيل الدخول الآمن لإدارة المنصة' : 'انتظامی پینل میں محفوظ لاگ ان'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062E24]">
                {lang === 'ar' ? 'اسم المستخدم' : 'صارف نام'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                dir="ltr"
                className="w-full rounded-xl border border-[#C9A23F]/50 bg-white px-3.5 py-2.5 text-sm text-left"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062E24]">
                {lang === 'ar' ? 'كلمة المرور' : 'پاس ورڈ'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                dir="ltr"
                className="w-full rounded-xl border border-[#C9A23F]/50 bg-white px-3.5 py-2.5 text-sm text-left"
              />
            </div>
            {loginError && <p className="text-xs font-bold text-red-700">{loginError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#062E24] py-3 text-sm font-bold text-[#E6C875] hover:bg-[#0B3B2E]"
            >
              {lang === 'ar' ? 'دخول' : 'لاگ ان کریں'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <SeoHead title={t.nav.admin} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#C9A23F] bg-[#062E24] p-5 text-[#FAF6EC]">
        <div>
          <h1 className="text-xl font-bold text-[#E6C875] sm:text-2xl">{t.nav.admin}</h1>
          <p className="text-xs text-[#FAF6EC]/80">
            {lang === 'ar'
              ? 'إدارة المحتوى الإسلامي، التحقق الشرعي، الرسائل، ومواقيت الصلاة'
              : 'اسلامی مواد، دو مرحلہ جاتی تصدیق، رابطہ پیغامات اور اوقاتِ نماز کا انتظام'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6C875]/60 px-4 py-2 text-xs font-bold text-[#E6C875] hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'لاگ آؤٹ'}</span>
        </button>
      </div>

      {statusNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'overview', icon: ShieldCheck, ur: 'جائزہ', ar: 'نظرة عامة' },
          { key: 'messages', icon: Mail, ur: `پیغامات (${overview.unreadMessages ?? 0})`, ar: `الرسائل (${overview.unreadMessages ?? 0})` },
          { key: 'articles', icon: FileText, ur: 'اسلامی مضامین', ar: 'المقالات' },
          { key: 'daily', icon: MessageSquare, ur: 'روزانہ پیغام', ar: 'الرسالة اليومية' },
          { key: 'verification', icon: ScrollText, ur: 'تصدیقِ حدیث و دعا', ar: 'توثيق الحديث والدعاء' },
          { key: 'settings', icon: Settings, ur: 'ترتیبات و بیک اپ', ar: 'الإعدادات والنسخ' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as AdminTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === item.key
                  ? 'bg-[#062E24] text-[#E6C875]'
                  : 'border border-[#C9A23F]/40 bg-white text-[#062E24]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{lang === 'ar' ? item.ar : item.ur}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { labelUr: 'قرآنی آیات', labelAr: 'آيات القرآن', val: overview.ayahs ?? 0 },
            { labelUr: 'کل احادیث', labelAr: 'الأحاديث', val: overview.hadith ?? 0 },
            { labelUr: 'مسنون دعائیں', labelAr: 'الأدعية', val: overview.duas ?? 0 },
            { labelUr: 'اسلامی مضامین', labelAr: 'المقالات', val: overview.articles ?? 0 },
            { labelUr: 'روزانہ پیغامات', labelAr: 'الرسائل اليومية', val: overview.dailyMessages ?? 0 },
            { labelUr: 'نئے رابطہ پیغامات', labelAr: 'رسائل غير مقروءة', val: overview.unreadMessages ?? 0 },
            { labelUr: 'کل رابطہ پیغامات', labelAr: 'إجمالي الرسائل', val: overview.totalMessages ?? 0 },
            { labelUr: 'زیرِ تصدیق احادیث', labelAr: 'أحاديث قيد التحقق', val: overview.unverifiedHadith ?? 0 },
          ].map((c, idx) => (
            <div key={idx} className="noor-card rounded-2xl p-4 text-center">
              <p className="text-xs font-bold text-[#9A7B2C]">{lang === 'ar' ? c.labelAr : c.labelUr}</p>
              <p className="mt-1 text-2xl font-bold text-[#062E24]" dir="ltr">{c.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* CONTACT MESSAGES INBOX */}
      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <p className="noor-card rounded-2xl p-6 text-center text-sm">
              {lang === 'ar' ? 'لا توجد رسائل بعد.' : 'ابھی تک کوئی پیغام موصول نہیں ہوا۔'}
            </p>
          ) : (
            messages.map((m) => (
              <div key={String(m.id)} className="noor-card rounded-2xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#062E24]">
                    {String(m.sender_name || (lang === 'ar' ? 'زائر كريم' : 'نام درج نہیں'))}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#E6C875]/40 px-2.5 py-0.5 font-bold text-[#062E24]">
                      {String(m.status)}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/messages/${m.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ status: 'reviewed' }),
                        });
                        loadAllAdminData();
                      }}
                      className="rounded-lg bg-[#062E24] px-2.5 py-1 font-bold text-[#E6C875]"
                    >
                      {lang === 'ar' ? 'تمت المراجعة' : 'مکمل نشان زد'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
                        loadAllAdminData();
                      }}
                      className="rounded-lg border border-red-300 p-1 text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#0B0E0D]">{String(m.message)}</p>
                <p className="text-[11px] text-[#0B0E0D]/55" dir="ltr">{String(m.created_at)}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* ARTICLES MANAGER */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/articles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(artForm),
              });
              notify(lang === 'ar' ? 'تم حفظ المقال.' : 'مضمون محفوظ ہو گیا۔');
              setArtForm({ ...artForm, title_ur: '', title_ar: '', summary_ur: '', summary_ar: '', body_ur: '', body_ar: '', references_text: '' });
              loadAllAdminData();
            }}
            className="noor-card rounded-3xl p-6 space-y-3"
          >
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'إضافة مقال إسلامي جديد' : 'نیا اسلامی مضمون شامل کریں'}
            </h2>
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'العنوان بالأردية' : 'اردو عنوان'}
              value={artForm.title_ur}
              onChange={(e) => setArtForm({ ...artForm, title_ur: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'العنوان بالعربية' : 'عربی عنوان'}
              value={artForm.title_ar}
              onChange={(e) => setArtForm({ ...artForm, title_ar: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder={lang === 'ar' ? 'الملخص بالأردية' : 'اردو خلاصہ'}
              value={artForm.summary_ur}
              onChange={(e) => setArtForm({ ...artForm, summary_ur: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder={lang === 'ar' ? 'الملخص بالعربية' : 'عربی خلاصہ'}
              value={artForm.summary_ar}
              onChange={(e) => setArtForm({ ...artForm, summary_ar: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={4}
              required
              placeholder={lang === 'ar' ? 'المحتوى بالأردية' : 'مضمون (اردو)'}
              value={artForm.body_ur}
              onChange={(e) => setArtForm({ ...artForm, body_ur: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={4}
              required
              placeholder={lang === 'ar' ? 'المحتوى بالعربية' : 'مضمون (عربی)'}
              value={artForm.body_ar}
              onChange={(e) => setArtForm({ ...artForm, body_ar: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'المراجع الموثقة (إلزامي)' : 'مستند حوالہ جات (لازمی)'}
              value={artForm.references_text}
              onChange={(e) => setArtForm({ ...artForm, references_text: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <select
              value={artForm.verification_status}
              onChange={(e) => setArtForm({ ...artForm, verification_status: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs font-bold"
            >
              {Object.entries(statusLabels).map(([k, v]) => (
                <option key={k} value={k}>{lang === 'ar' ? v.ar : v.ur}</option>
              ))}
            </select>
            <button type="submit" className="w-full rounded-xl bg-[#062E24] py-2.5 text-xs font-bold text-[#E6C875]">
              {t.common.save}
            </button>
          </form>

          <div className="space-y-3">
            {articles.map((a) => (
              <div key={String(a.id)} className="noor-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#062E24]">
                    {lang === 'ar' ? String(a.title_ar) : String(a.title_ur)}
                  </span>
                  <span className="rounded-full bg-[#E6C875]/40 px-2.5 py-0.5 font-bold text-[#062E24]">
                    {statusLabels[String(a.verification_status)]?.[lang] || String(a.verification_status)}
                  </span>
                </div>
                <p className="text-[11px] text-[#9A7B2C]">{String(a.references_text)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['under_verification', 'verified', 'published'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/articles/${a.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...a, verification_status: st }),
                        });
                        loadAllAdminData();
                      }}
                      className="rounded-lg border border-[#C9A23F]/40 px-2.5 py-1 text-[11px] font-bold text-[#062E24]"
                    >
                      {statusLabels[st][lang]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/articles/${a.id}`, { method: 'DELETE' });
                      loadAllAdminData();
                    }}
                    className="rounded-lg border border-red-300 px-2.5 py-1 text-[11px] font-bold text-red-700"
                  >
                    {lang === 'ar' ? 'حذف' : 'حذف'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DAILY MESSAGES */}
      {tab === 'daily' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/daily-messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(msgForm),
              });
              notify(lang === 'ar' ? 'تم جدولة الرسالة اليومية.' : 'روزانہ پیغام محفوظ ہو گیا۔');
              loadAllAdminData();
            }}
            className="noor-card rounded-3xl p-6 space-y-3"
          >
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'جدولة رسالة إسلامية يومية' : 'روزانہ اسلامی پیغام شامل / شیڈول کریں'}
            </h2>
            <input
              type="date"
              value={msgForm.scheduled_date}
              onChange={(e) => setMsgForm({ ...msgForm, scheduled_date: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder={lang === 'ar' ? 'الموضوع (أردية)' : 'موضوع (اردو)'}
                value={msgForm.topic_ur}
                onChange={(e) => setMsgForm({ ...msgForm, topic_ur: e.target.value })}
                className="rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                placeholder={lang === 'ar' ? 'الموضوع (عربية)' : 'موضوع (عربی)'}
                value={msgForm.topic_ar}
                onChange={(e) => setMsgForm({ ...msgForm, topic_ar: e.target.value })}
                className="rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'العنوان بالأردية' : 'عنوان (اردو)'}
              value={msgForm.title_ur}
              onChange={(e) => setMsgForm({ ...msgForm, title_ur: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'العنوان بالعربية' : 'عنوان (عربی)'}
              value={msgForm.title_ar}
              onChange={(e) => setMsgForm({ ...msgForm, title_ar: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              required
              placeholder={lang === 'ar' ? 'النص العربي الموثق' : 'مستند عربی متن'}
              value={msgForm.arabic_text}
              onChange={(e) => setMsgForm({ ...msgForm, arabic_text: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              required
              placeholder={lang === 'ar' ? 'الترجمة الأردية' : 'اردو ترجمہ'}
              value={msgForm.urdu_translation}
              onChange={(e) => setMsgForm({ ...msgForm, urdu_translation: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'الدرس العملي (أردية)' : 'عملی سبق (اردو)'}
              value={msgForm.lesson_ur}
              onChange={(e) => setMsgForm({ ...msgForm, lesson_ur: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'الدرس العملي (عربية)' : 'عملی سبق (عربی)'}
              value={msgForm.lesson_ar}
              onChange={(e) => setMsgForm({ ...msgForm, lesson_ar: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'المرجع الموثق' : 'مستند حوالہ'}
              value={msgForm.reference_text}
              onChange={(e) => setMsgForm({ ...msgForm, reference_text: e.target.value })}
              className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full rounded-xl bg-[#062E24] py-2.5 text-xs font-bold text-[#E6C875]">
              {t.common.save}
            </button>
          </form>

          <div className="space-y-3">
            {dailyMessages.map((dm) => (
              <div key={String(dm.id)} className="noor-card rounded-2xl p-4 space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#062E24]">{lang === 'ar' ? String(dm.title_ar) : String(dm.title_ur)}</span>
                  <span className="text-[#9A7B2C]" dir="ltr">{String(dm.scheduled_date)}</span>
                </div>
                <p className="text-xs text-[#0B0E0D]/80">{String(dm.reference_text)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VERIFICATION QUEUE (HADITH & DUAS) */}
      {tab === 'verification' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="noor-card rounded-3xl p-5 space-y-3">
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'حالة توثيق الأحاديث' : 'احادیث کی تصدیقی کیفیت'}
            </h2>
            <div className="max-h-96 space-y-2.5 overflow-y-auto">
              {hadithList.map((h) => (
                <div key={String(h.id)} className="rounded-xl border border-[#C9A23F]/30 bg-[#FAF6EC] p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#062E24]">{String(h.reference_text)}</span>
                    <select
                      value={String(h.verification_status)}
                      onChange={async (e) => {
                        await fetch(`/api/admin/hadith/${h.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...h, verification_status: e.target.value }),
                        });
                        notify(lang === 'ar' ? 'تم تحديث حالة التوثيق.' : 'تصدیقی حیثیت اپڈیٹ ہو گئی۔');
                        loadAllAdminData();
                      }}
                      className="rounded-lg border border-[#C9A23F] bg-white px-2 py-1 text-[11px] font-bold"
                    >
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <option key={k} value={k}>{lang === 'ar' ? v.ar : v.ur}</option>
                      ))}
                    </select>
                  </div>
                  <p className="line-clamp-2 text-[#0B0E0D]/80">{String(h.urdu_translation)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="noor-card rounded-3xl p-5 space-y-3">
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'حالة توثيق الأدعية' : 'مسنون دعاؤں کی تصدیقی کیفیت'}
            </h2>
            <div className="max-h-96 space-y-2.5 overflow-y-auto">
              {duasList.map((d) => (
                <div key={String(d.id)} className="rounded-xl border border-[#C9A23F]/30 bg-[#FAF6EC] p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#062E24]">{lang === 'ar' ? String(d.title_ar) : String(d.title_ur)}</span>
                    <select
                      value={String(d.verification_status)}
                      onChange={async (e) => {
                        await fetch(`/api/admin/duas/${d.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...d, verification_status: e.target.value }),
                        });
                        notify(lang === 'ar' ? 'تم تحديث حالة الدعاء.' : 'دعا کی حیثیت اپڈیٹ ہو گئی۔');
                        loadAllAdminData();
                      }}
                      className="rounded-lg border border-[#C9A23F] bg-white px-2 py-1 text-[11px] font-bold"
                    >
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <option key={k} value={k}>{lang === 'ar' ? v.ar : v.ur}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[#9A7B2C]">{String(d.reference_text)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS: PRAYER, HIJRI, RAMADAN, SEO & BACKUP */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Prayer & Hijri Settings */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/prayer-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(prayerSettings),
              });
              notify(lang === 'ar' ? 'تم حفظ إعدادات المواقيت والتقويم الهجري.' : 'اوقاتِ نماز و ہجری ترتیبات محفوظ ہو گئیں۔');
            }}
            className="noor-card rounded-3xl p-6 space-y-3"
          >
            <h2 className="text-lg font-bold text-[#062E24]">
              {lang === 'ar' ? 'إعدادات الصلاة والتعديل الهجري' : 'اوقاتِ نماز اور ہجری تاریخ کی ترمیم'}
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold">{lang === 'ar' ? 'مذهب العصر' : 'مسلکِ عصر'}</label>
                <select
                  value={String(prayerSettings.madhab || 'hanafi')}
                  onChange={(e) => setPrayerSettings({ ...prayerSettings, madhab: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2"
                >
                  <option value="hanafi">{t.prayers.madhabHanafi}</option>
                  <option value="shafi">{t.prayers.madhabShafi}</option>
                </select>
              </div>
              <div>
                <label className="font-bold">{lang === 'ar' ? 'تعديل الهجري (أيام)' : 'ہجری چاند ترمیم (دن)'}</label>
                <input
                  type="number"
                  min={-3}
                  max={3}
                  value={Number(prayerSettings.hijri_adjustment_days ?? 0)}
                  onChange={(e) => setPrayerSettings({ ...prayerSettings, hijri_adjustment_days: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">{lang === 'ar' ? 'زاوية الفجر' : 'زاویہ فجر'}</label>
                <input
                  type="number"
                  step="0.5"
                  value={Number(prayerSettings.fajr_angle ?? 18)}
                  onChange={(e) => setPrayerSettings({ ...prayerSettings, fajr_angle: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">{lang === 'ar' ? 'زاوية العشاء' : 'زاویہ عشاء'}</label>
                <input
                  type="number"
                  step="0.5"
                  value={Number(prayerSettings.isha_angle ?? 18)}
                  onChange={(e) => setPrayerSettings({ ...prayerSettings, isha_angle: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2"
                />
              </div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#062E24] py-2.5 text-xs font-bold text-[#E6C875]">
              {t.common.save}
            </button>
          </form>

          {/* Ramadan & SEO Settings + Backup */}
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/ramadan-settings', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(ramadanSettings),
                });
                notify(lang === 'ar' ? 'تم تحديث بيانات رمضان.' : 'رمضان اپڈیٹس محفوظ ہو گئیں۔');
              }}
              className="noor-card rounded-3xl p-6 space-y-3"
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#062E24]">
                <Moon className="h-5 w-5 text-[#9A7B2C]" />
                <span>{t.nav.ramadan}</span>
              </h2>
              <input
                type="text"
                placeholder={lang === 'ar' ? 'ملاحظة رؤية الهلال بالأردية' : 'رویتِ ہلال اعلان (اردو)'}
                value={String(ramadanSettings.moon_sighting_note_ur || '')}
                onChange={(e) => setRamadanSettings({ ...ramadanSettings, moon_sighting_note_ur: e.target.value })}
                className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder={lang === 'ar' ? 'ملاحظة رؤية الهلال بالعربية' : 'رویتِ ہلال اعلان (عربی)'}
                value={String(ramadanSettings.moon_sighting_note_ar || '')}
                onChange={(e) => setRamadanSettings({ ...ramadanSettings, moon_sighting_note_ar: e.target.value })}
                className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs"
              />
              <button type="submit" className="w-full rounded-xl bg-[#062E24] py-2 text-xs font-bold text-[#E6C875]">
                {t.common.save}
              </button>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/seo-settings', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(seoForm),
                });
                notify(lang === 'ar' ? 'تم حفظ إعدادات SEO.' : 'ایس ای او ترتیبات محفوظ ہو گئیں۔');
              }}
              className="noor-card rounded-3xl p-6 space-y-3"
            >
              <h2 className="text-lg font-bold text-[#062E24]">
                {lang === 'ar' ? 'إعدادات SEO والتحقق من Google' : 'گوگل سرچ کنسول اور SEO ترتیبات'}
              </h2>
              <input
                type="text"
                dir="ltr"
                placeholder="Google Site Verification Token"
                value={String(seoForm.google_verification_token || '')}
                onChange={(e) => setSeoForm({ ...seoForm, google_verification_token: e.target.value })}
                className="w-full rounded-xl border border-[#C9A23F]/45 bg-white px-3 py-2 text-xs text-left"
              />
              <button type="submit" className="w-full rounded-xl bg-[#062E24] py-2 text-xs font-bold text-[#E6C875]">
                {t.common.save}
              </button>
            </form>

            <div className="noor-card flex items-center justify-between rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#062E24]">
                <Database className="h-4 w-4 text-[#9A7B2C]" />
                <span>{lang === 'ar' ? 'نسخة احتياطية لقاعدة البيانات' : 'ڈیٹا بیس کا محفوظ بیک اپ'}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch('/api/admin/backup', { method: 'POST' });
                  const body = await res.json();
                  if (res.ok) notify(`${lang === 'ar' ? 'تم النسخ الاحتياطي:' : 'بیک اپ بن گیا:'} ${body.filename}`);
                }}
                className="rounded-xl bg-[#062E24] px-4 py-2 text-xs font-bold text-[#E6C875]"
              >
                {lang === 'ar' ? 'إنشاء نسخة الآن' : 'ابھی بیک اپ لیں'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
