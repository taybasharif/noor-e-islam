import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const NoorCrescentLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <div
    className="relative inline-flex shrink-0 items-center justify-center rounded-2xl p-[2px] shadow-[0_0_18px_rgba(201,162,63,0.45)]"
    style={{
      background: 'linear-gradient(135deg, #F6ECCB 0%, #C9A23F 48%, #7A5D18 100%)',
    }}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 rounded-[14px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="noorGoldGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D6" />
          <stop offset="45%" stopColor="#E6C875" />
          <stop offset="100%" stopColor="#9A7B2C" />
        </linearGradient>
        <radialGradient id="noorBgGrad" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#0E4C3C" />
          <stop offset="70%" stopColor="#062E24" />
          <stop offset="100%" stopColor="#031A14" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#noorBgGrad)" />
      {/* Double Golden Inner Ring */}
      <rect x="2.5" y="2.5" width="59" height="59" rx="11.5" stroke="url(#noorGoldGrad)" strokeWidth="1.6" />
      {/* Rub el Hizb 8-Pointed Sacred Geometric Frame */}
      <rect x="13" y="13" width="38" height="38" rx="4" stroke="#E6C875" strokeOpacity="0.32" strokeWidth="1" />
      <rect
        x="13"
        y="13"
        width="38"
        height="38"
        rx="4"
        transform="rotate(45 32 32)"
        stroke="#E6C875"
        strokeOpacity="0.32"
        strokeWidth="1"
      />
      <circle cx="32" cy="32" r="22" stroke="#E6C875" strokeOpacity="0.22" strokeWidth="0.9" strokeDasharray="2.5 2.5" />
      {/* Luminous Crescent */}
      <path
        d="M36.5 16C26.9 16 19.2 23.7 19.2 33.3C19.2 42.9 26.9 50.6 36.5 50.6C41 50.6 45.1 48.8 48.2 46C45.9 46.9 43.4 47.4 40.8 47.4C31.2 47.4 23.5 39.7 23.5 30.1C23.5 22.8 28.1 16.5 34.6 14.1C35.3 13.9 35.9 16 36.5 16Z"
        fill="url(#noorGoldGrad)"
      />
      {/* Radiant Star */}
      <path
        d="M42.8 18.2L44.4 22.2L48.7 22.6L45.4 25.4L46.4 29.6L42.8 27.3L39.2 29.6L40.2 25.4L36.9 22.6L41.2 22.2L42.8 18.2Z"
        fill="#FFFDF7"
      />
      {/* Corner Gold & Black Ornamental Dots */}
      <circle cx="11" cy="11" r="1.5" fill="#0B0E0D" stroke="#E6C875" strokeWidth="0.8" />
      <circle cx="53" cy="11" r="1.5" fill="#0B0E0D" stroke="#E6C875" strokeWidth="0.8" />
      <circle cx="11" cy="53" r="1.5" fill="#0B0E0D" stroke="#E6C875" strokeWidth="0.8" />
      <circle cx="53" cy="53" r="1.5" fill="#0B0E0D" stroke="#E6C875" strokeWidth="0.8" />
    </svg>
  </div>
);

export const GoldDivider: React.FC<{ className?: string }> = ({ className = 'my-6' }) => (
  <div className={`gold-divider ${className}`} aria-hidden="true">
    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0B0E0D]" />
    <span className="inline-block h-2.5 w-2.5 rotate-45 border border-[#9A7B2C] bg-[#E6C875]" />
    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0B0E0D]" />
  </div>
);

export const BismillahBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className={`text-center ${compact ? 'py-2' : 'py-4'}`}>
    <p className="font-quran text-2xl sm:text-3xl text-[#062E24] tracking-wide">
      بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
    </p>
  </div>
);

export const VerifiedBadge: React.FC<{ label?: string }> = ({ label }) => {
  const { t } = useApp();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A23F]/50 bg-[#062E24]/5 px-2.5 py-0.5 text-xs font-medium text-[#062E24]">
      <ShieldCheck className="h-3.5 w-3.5 text-[#9A7B2C]" />
      <span>{label || t.common.verifiedBadge}</span>
    </span>
  );
};
