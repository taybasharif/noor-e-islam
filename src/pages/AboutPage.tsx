import React from 'react';
import { Award, CheckCircle2, Crown, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

export const AboutPage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <SeoHead title={t.about.title} description={t.about.subtitle} />

      <div className="noor-card islamic-pattern relative overflow-hidden rounded-3xl border-2 border-[#C9A23F] p-6 shadow-[0_18px_45px_-20px_rgba(154,123,44,0.45)] sm:p-10">
        <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-[#9A7B2C] via-[#E6C875] to-[#9A7B2C] mb-6" />
        <BismillahBanner />
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#062E24] sm:text-4xl">{t.about.title}</h1>
          <p className="text-sm font-semibold text-[#9A7B2C]">{t.about.subtitle}</p>
        </div>

        <GoldDivider className="my-8" />

        <div className="space-y-5 text-base leading-loose text-[#0B0E0D]">
          {t.about.paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="rounded-2xl border border-[#C9A23F]/30 bg-[#FFFDF7]/95 p-5 shadow-xs transition hover:border-[#C9A23F]/70"
            >
              {para}
            </p>
          ))}
        </div>

        <GoldDivider className="my-8" />

        {/* Highlighted Founder & CEO Section — Mohtarma Anabia */}
        <div className="islamic-pattern-dark relative overflow-hidden rounded-3xl border-[3px] border-[#E6C875] bg-gradient-to-br from-[#062E24] via-[#0B3B2E] to-[#041F18] p-8 text-center text-[#FAF6EC] shadow-[0_18px_40px_-14px_rgba(6,46,36,0.65)]">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E6C875] bg-gradient-to-br from-[#9A7B2C] to-[#7A5D18] shadow-[0_0_24px_rgba(230,200,117,0.5)]">
            <Crown className="h-8 w-8 text-[#FFFDF7]" />
          </div>

          <p className="text-sm font-bold tracking-wide text-[#E6C875]">
            {t.about.founderHeading}
          </p>

          <div className="mt-3 inline-block rounded-2xl border border-[#E6C875]/70 bg-[#062E24]/85 px-8 py-3 shadow-inner">
            <p className="text-3xl font-bold text-[#FFFDF7] sm:text-4xl">
              {lang === 'ar' ? 'محترمة عنابية' : 'محترمہ عنابیہ'}
            </p>
            <p className="mt-1 text-lg font-bold tracking-wider text-[#E6C875]" dir="ltr">
              Mohtarma Anabia
            </p>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-[#F6ECCB]">
            <Award className="h-4 w-4 text-[#E6C875]" />
            <span>{t.about.founderRole}</span>
          </div>
        </div>

        {/* Principles */}
        <div className="mt-8 rounded-2xl border border-[#C9A23F]/45 bg-[#FAF6EC] p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#062E24]">
            <Sparkles className="h-5 w-5 text-[#9A7B2C]" />
            <span>{t.about.principlesTitle}</span>
          </h2>
          <ul className="space-y-3">
            {t.about.principles.map((p, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[#0B0E0D]/85">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#062E24]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
