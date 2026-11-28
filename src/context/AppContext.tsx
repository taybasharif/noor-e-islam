import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PAKISTAN_CITIES } from '@shared/pakistanCities';
import { Language, PakistanCity, PrayerTimesResponse } from '@shared/types';
import { TRANSLATIONS, TranslationStrings } from '@/i18n/translations';

interface LastReadPosition {
  surahNumber: number;
  ayahNumber: number;
  surahNameUr: string;
  surahNameAr: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationStrings;
  cities: PakistanCity[];
  selectedCity: PakistanCity;
  selectCity: (city: PakistanCity) => void;
  addCustomCity: (payload: {
    nameUr: string;
    nameAr: string;
    provinceUr?: string;
    provinceAr?: string;
    latitude: number;
    longitude: number;
  }) => Promise<{ city?: PakistanCity; error?: string }>;
  madhab: 'hanafi' | 'shafi';
  setMadhab: (m: 'hanafi' | 'shafi') => void;
  prayerData: PrayerTimesResponse | null;
  prayerLoading: boolean;
  prayerError: string | null;
  refreshPrayers: () => Promise<void>;
  cityModalOpen: boolean;
  setCityModalOpen: (open: boolean) => void;
  quranBookmarks: string[];
  toggleQuranBookmark: (key: string) => void;
  hadithBookmarks: number[];
  toggleHadithBookmark: (id: number) => void;
  duaBookmarks: string[];
  toggleDuaBookmark: (slug: string) => void;
  lastRead: LastReadPosition | null;
  setLastRead: (pos: LastReadPosition) => void;
  seoSettings: {
    site_title_ur?: string;
    site_title_ar?: string;
    site_desc_ur?: string;
    site_desc_ar?: string;
    google_verification_token?: string;
    adsense_enabled?: number;
  } | null;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = 'noor_e_islam_lang';
const CITY_KEY = 'noor_e_islam_city_id';
const MADHAB_KEY = 'noor_e_islam_madhab';
const QURAN_BM_KEY = 'noor_e_islam_quran_bm';
const HADITH_BM_KEY = 'noor_e_islam_hadith_bm';
const DUA_BM_KEY = 'noor_e_islam_dua_bm';
const LAST_READ_KEY = 'noor_e_islam_last_read';

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'ar' ? 'ar' : 'ur';
  });

  const [cities, setCities] = useState<PakistanCity[]>(PAKISTAN_CITIES);
  const [selectedCity, setSelectedCity] = useState<PakistanCity>(() => {
    const savedId = localStorage.getItem(CITY_KEY);
    return PAKISTAN_CITIES.find((c) => c.id === savedId) ?? PAKISTAN_CITIES[0];
  });

  const [madhab, setMadhabState] = useState<'hanafi' | 'shafi'>(() => {
    return localStorage.getItem(MADHAB_KEY) === 'shafi' ? 'shafi' : 'hanafi';
  });

  const [prayerData, setPrayerData] = useState<PrayerTimesResponse | null>(null);
  const [prayerLoading, setPrayerLoading] = useState<boolean>(true);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [cityModalOpen, setCityModalOpen] = useState<boolean>(false);

  const [quranBookmarks, setQuranBookmarks] = useState<string[]>(() =>
    safeParseJson<string[]>(localStorage.getItem(QURAN_BM_KEY), [])
  );
  const [hadithBookmarks, setHadithBookmarks] = useState<number[]>(() =>
    safeParseJson<number[]>(localStorage.getItem(HADITH_BM_KEY), [])
  );
  const [duaBookmarks, setDuaBookmarks] = useState<string[]>(() =>
    safeParseJson<string[]>(localStorage.getItem(DUA_BM_KEY), [])
  );
  const [lastRead, setLastReadState] = useState<LastReadPosition | null>(() =>
    safeParseJson<LastReadPosition | null>(localStorage.getItem(LAST_READ_KEY), null)
  );
  const [seoSettings, setSeoSettings] = useState<AppContextValue['seoSettings']>(null);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem(LANG_KEY, nextLang);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = 'rtl';
  }, [lang]);

  useEffect(() => {
    fetch('/api/cities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.cities?.length) {
          setCities(data.cities);
          const savedId = localStorage.getItem(CITY_KEY);
          if (savedId) {
            const found = (data.cities as PakistanCity[]).find((c) => c.id === savedId);
            if (found) setSelectedCity(found);
          }
        }
      })
      .catch(() => {
        // Keep built-in PAKISTAN_CITIES fallback
      });

    fetch('/api/seo')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.seo) setSeoSettings(data.seo);
      })
      .catch(() => {});
  }, []);

  const selectCity = useCallback((city: PakistanCity) => {
    setSelectedCity(city);
    localStorage.setItem(CITY_KEY, city.id);
  }, []);

  const setMadhab = useCallback((m: 'hanafi' | 'shafi') => {
    setMadhabState(m);
    localStorage.setItem(MADHAB_KEY, m);
  }, []);

  const refreshPrayers = useCallback(async () => {
    setPrayerLoading(true);
    setPrayerError(null);
    try {
      const res = await fetch(
        `/api/prayers/today?cityId=${encodeURIComponent(selectedCity.id)}&madhab=${madhab}`,
        { cache: 'no-store' }
      );
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(lang === 'ar' ? errBody.errorAr : errBody.errorUr);
      }
      const data = (await res.json()) as PrayerTimesResponse;
      setPrayerData(data);
    } catch (err) {
      setPrayerData(null);
      setPrayerError(
        err instanceof Error && err.message
          ? err.message
          : TRANSLATIONS[lang].common.errorLoadPrayers
      );
    } finally {
      setPrayerLoading(false);
    }
  }, [selectedCity.id, madhab, lang]);

  useEffect(() => {
    refreshPrayers();
    // Auto-refresh every 5 minutes and across midnight PKT
    const timer = setInterval(() => {
      refreshPrayers();
    }, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [refreshPrayers]);

  const addCustomCity: AppContextValue['addCustomCity'] = async (payload) => {
    try {
      const res = await fetch('/api/cities/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        return { error: lang === 'ar' ? body.errorAr : body.errorUr };
      }
      const newCity = body.city as PakistanCity;
      setCities((prev) => [...prev.filter((c) => c.id !== newCity.id), newCity]);
      selectCity(newCity);
      return { city: newCity };
    } catch {
      return { error: TRANSLATIONS[lang].common.errorLoadPrayers };
    }
  };

  const toggleQuranBookmark = (key: string) => {
    setQuranBookmarks((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      localStorage.setItem(QURAN_BM_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleHadithBookmark = (id: number) => {
    setHadithBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id];
      localStorage.setItem(HADITH_BM_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleDuaBookmark = (slug: string) => {
    setDuaBookmarks((prev) => {
      const next = prev.includes(slug) ? prev.filter((k) => k !== slug) : [...prev, slug];
      localStorage.setItem(DUA_BM_KEY, JSON.stringify(next));
      return next;
    });
  };

  const setLastRead = (pos: LastReadPosition) => {
    setLastReadState(pos);
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(pos));
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        cities,
        selectedCity,
        selectCity,
        addCustomCity,
        madhab,
        setMadhab,
        prayerData,
        prayerLoading,
        prayerError,
        refreshPrayers,
        cityModalOpen,
        setCityModalOpen,
        quranBookmarks,
        toggleQuranBookmark,
        hadithBookmarks,
        toggleHadithBookmark,
        duaBookmarks,
        toggleDuaBookmark,
        lastRead,
        setLastRead,
        seoSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
