import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BismillahBanner, GoldDivider } from '@/components/Ornaments';
import { SeoHead } from '@/components/SeoHead';

export const ContactPage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <SeoHead title={t.contact.title} description={t.contact.subtitle} />

      <div className="noor-card rounded-3xl border-2 border-[#C9A23F] p-6 sm:p-10">
        <BismillahBanner compact />
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#062E24]">{t.contact.title}</h1>
          <p className="text-sm font-semibold text-[#9A7B2C]">{t.contact.subtitle}</p>
        </div>

        <GoldDivider />

        {/* Exact required introductory message — no email, no phone number, no message send form, just (DM) */}
        <div className="rounded-2xl border border-[#C9A23F]/45 bg-[#FAF6EC] p-5 text-center">
          <p className="text-base leading-loose font-medium text-[#062E24]">{t.contact.introText}</p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border-2 border-[#C9A23F] bg-gradient-to-b from-[#FFFDF7] to-[#F6ECCB]/60 p-8 text-center shadow-sm">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C9A23F] bg-[#062E24] text-[#E6C875] shadow-md">
            <MessageCircle className="h-7 w-7" />
          </div>
          <p className="text-2xl font-bold tracking-widest text-[#062E24]" dir="ltr">
            (DM)
          </p>
          <p className="mt-2 text-sm font-semibold text-[#9A7B2C]">
            {lang === 'ar' ? 'التواصل المباشر (DM)' : 'براہِ راست پیغام (DM)'}
          </p>
        </div>
      </div>
    </div>
  );
};
