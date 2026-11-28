import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Globe, MapPin, Menu, MoonStar, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CitySelectorModal } from './CitySelectorModal';
import { GoldDivider, NoorCrescentLogo } from './Ornaments';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang, t, selectedCity, setCityModalOpen, prayerData } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/prayers', label: t.nav.prayers },
    { to: '/quran', label: t.nav.quran },
    { to: '/hadith', label: t.nav.hadith },
    { to: '/duas', label: t.nav.duas },
    { to: '/drood', label: t.nav.drood },
    { to: '/namaz', label: t.nav.namaz },
    { to: '/ramadan', label: t.nav.ramadan },
    { to: '/calendar', label: t.nav.calendar },
    { to: '/learning', label: t.nav.learning },
    { to: '/articles', label: t.nav.articles },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EC] text-[#0B0E0D]">
      {/* Top Utility Bar — Dark Golden Highlighted Top Border & Styling */}
      <div className="border-t-4 border-[#E6C875] border-b-2 border-[#7A5D18] bg-gradient-to-l from-[#7A5D18] via-[#9A7B2C] to-[#7A5D18] text-[#FFFDF7] shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C875] bg-[#062E24] px-3 py-1 font-semibold text-[#E6C875] shadow-xs transition hover:bg-[#0B3B2E]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? selectedCity.nameAr : selectedCity.nameUr}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </button>
            {prayerData && (
              <span className="hidden items-center gap-2 font-medium text-[#FFFDF7] sm:inline-flex">
                <MoonStar className="h-3.5 w-3.5 text-[#FAF6EC]" />
                <span>{lang === 'ar' ? prayerData.hijri.formattedAr : prayerData.hijri.formattedUr}</span>
                <span className="text-[#FAF6EC]/80">•</span>
                <span>{lang === 'ar' ? prayerData.gregorian.formattedAr : prayerData.gregorian.formattedUr}</span>
              </span>
            )}
          </div>

          {/* Language Toggle: Strictly ONLY Urdu & Arabic */}
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-[#FFFDF7]" />
            <div className="inline-flex overflow-hidden rounded-full border border-[#E6C875] bg-[#062E24]">
              <button
                type="button"
                onClick={() => setLang('ur')}
                className={`px-3 py-1 text-xs font-bold transition ${
                  lang === 'ur' ? 'bg-[#E6C875] text-[#062E24]' : 'text-[#FAF6EC] hover:text-[#E6C875]'
                }`}
              >
                {t.langUrdu}
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3 py-1 text-xs font-bold transition ${
                  lang === 'ar' ? 'bg-[#E6C875] text-[#062E24]' : 'text-[#FAF6EC] hover:text-[#E6C875]'
                }`}
              >
                {t.langArabic}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Header & Navigation — Golden Highlighted Border & Design */}
      <header className="sticky top-0 z-40 border-t border-[#E6C875]/70 border-b-[3px] border-[#9A7B2C] bg-gradient-to-b from-[#FFFDF7] to-[#FAF6EC]/95 shadow-[0_6px_24px_-12px_rgba(154,123,44,0.55)] backdrop-blur-md">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#9A7B2C] via-[#E6C875] to-[#9A7B2C]" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3.5 group">
            <NoorCrescentLogo size={50} />
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-bold text-[#062E24] sm:text-2xl">{t.brandName}</span>
                <span className="rounded-full border border-[#C9A23F]/60 bg-[#F6ECCB]/70 px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#8A6B1E]" dir="ltr">
                  {t.brandLatin}
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-[#7A5D18] md:block">{t.tagline}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-xl border border-[#C9A23F]/50 bg-[#FAF6EC] p-2.5 text-[#062E24] lg:hidden"
            aria-label={t.nav.home}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav className="hidden flex-wrap items-center gap-1 lg:flex">
            {navItems.slice(0, 9).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#062E24] text-[#E6C875] shadow-xs'
                      : 'text-[#062E24] hover:bg-[#E6C875]/25 hover:text-[#0B0E0D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Secondary Desktop Ribbon for Remaining Links */}
        <div className="hidden border-t border-[#C9A23F]/25 bg-[#FAF6EC]/85 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs">
            <div className="flex items-center gap-2">
              {navItems.slice(9).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded-md px-2.5 py-1 font-semibold transition ${
                      isActive ? 'bg-[#9A7B2C] text-white' : 'text-[#062E24]/85 hover:bg-[#E6C875]/30'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/special-worship"
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1 font-semibold transition ${
                    isActive ? 'bg-[#9A7B2C] text-white' : 'text-[#062E24]/85 hover:bg-[#E6C875]/30'
                  }`
                }
              >
                {lang === 'ar' ? 'أذكار وآيات عظيمة' : 'سید الاستغفار و دعائے قنوت'}
              </NavLink>
            </div>
            <Link to="/sources" className="font-semibold text-[#9A7B2C] hover:text-[#062E24]">
              {t.nav.sources}
            </Link>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#C9A23F]/40 bg-[#FFFDF7] px-4 py-4 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      isActive
                        ? 'border-[#062E24] bg-[#062E24] text-[#E6C875]'
                        : 'border-[#C9A23F]/30 bg-[#FAF6EC] text-[#062E24]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/special-worship"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#C9A23F]/30 bg-[#FAF6EC] px-3 py-2.5 text-xs font-bold text-[#062E24]"
              >
                {lang === 'ar' ? 'أذكار وآيات عظيمة' : 'سید الاستغفار و قنوت'}
              </NavLink>
              <NavLink
                to="/sources"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#C9A23F]/30 bg-[#FAF6EC] px-3 py-2.5 text-xs font-bold text-[#9A7B2C]"
              >
                {t.nav.sources}
              </NavLink>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Elegant Islamic Footer */}
      <footer className="islamic-pattern-dark mt-14 border-t-4 border-[#C9A23F] bg-[#062E24] text-[#FAF6EC]">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <NoorCrescentLogo size={42} />
                <div>
                  <h3 className="text-xl font-bold text-[#E6C875]">{t.brandName}</h3>
                  <p className="text-xs text-[#E6C875]/80" dir="ltr">{t.brandLatin}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#FAF6EC]/85">{t.footer.description}</p>
              <p className="text-xs font-semibold text-[#E6C875]">
                {t.founderLabel} <span dir="ltr">MOHTARMA ANABIA</span>
              </p>
            </div>

            <div>
              <h4 className="mb-3 border-b border-[#C9A23F]/40 pb-1.5 text-sm font-bold text-[#E6C875]">
                {t.footer.islamicSections}
              </h4>
              <ul className="space-y-2 text-xs text-[#FAF6EC]/85">
                <li><Link to="/prayers" className="hover:text-[#E6C875]">{t.nav.prayers}</Link></li>
                <li><Link to="/quran" className="hover:text-[#E6C875]">{t.nav.quran}</Link></li>
                <li><Link to="/hadith" className="hover:text-[#E6C875]">{t.nav.hadith}</Link></li>
                <li><Link to="/duas" className="hover:text-[#E6C875]">{t.nav.duas}</Link></li>
                <li><Link to="/drood" className="hover:text-[#E6C875]">{t.nav.drood}</Link></li>
                <li><Link to="/ramadan" className="hover:text-[#E6C875]">{t.nav.ramadan}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 border-b border-[#C9A23F]/40 pb-1.5 text-sm font-bold text-[#E6C875]">
                {t.footer.trustLinks}
              </h4>
              <ul className="space-y-2 text-xs text-[#FAF6EC]/85">
                <li><Link to="/learning" className="hover:text-[#E6C875]">{t.nav.learning}</Link></li>
                <li><Link to="/calendar" className="hover:text-[#E6C875]">{t.nav.calendar}</Link></li>
                <li><Link to="/articles" className="hover:text-[#E6C875]">{t.nav.articles}</Link></li>
                <li><Link to="/about" className="hover:text-[#E6C875]">{t.nav.about}</Link></li>
                <li><Link to="/contact" className="hover:text-[#E6C875]">{t.nav.contact}</Link></li>
                <li><Link to="/sources" className="hover:text-[#E6C875]">{t.nav.sources}</Link></li>
              </ul>
            </div>
          </div>

          <GoldDivider className="my-6" />

          <div className="flex flex-col items-center justify-between gap-2 text-center text-xs text-[#FAF6EC]/75 sm:flex-row">
            <p>{t.footer.copyright}</p>
            <p className="text-[#E6C875]">{t.footer.duaNote}</p>
          </div>
        </div>
      </footer>

      <CitySelectorModal />
    </div>
  );
};
