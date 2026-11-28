import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

interface SeoHeadProps {
  title?: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ title, description, jsonLd }) => {
  const { lang, seoSettings, t } = useApp();
  const location = useLocation();

  useEffect(() => {
    const baseTitle =
      lang === 'ar'
        ? seoSettings?.site_title_ar || `${t.brandName} | ${t.brandLatin}`
        : seoSettings?.site_title_ur || `${t.brandName} | ${t.brandLatin}`;

    const fullTitle = title ? `${title} — ${t.brandName}` : baseTitle;
    document.title = fullTitle;

    const defaultDesc =
      lang === 'ar'
        ? seoSettings?.site_desc_ar || t.tagline
        : seoSettings?.site_desc_ur || t.tagline;

    let descMeta = document.querySelector('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.setAttribute('name', 'description');
      document.head.appendChild(descMeta);
    }
    descMeta.setAttribute('content', description || defaultDesc);

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${location.pathname}`);

    // Google Search Console verification if configured
    if (seoSettings?.google_verification_token) {
      let gscMeta = document.querySelector('meta[name="google-site-verification"]');
      if (!gscMeta) {
        gscMeta = document.createElement('meta');
        gscMeta.setAttribute('name', 'google-site-verification');
        document.head.appendChild(gscMeta);
      }
      gscMeta.setAttribute('content', seoSettings.google_verification_token);
    }

    // Structured data JSON-LD
    const existingLd = document.getElementById('noor-jsonld');
    if (existingLd) existingLd.remove();
    const ldPayload = jsonLd ?? {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Noor e Islam (نورِ اسلام)',
      url: window.location.origin,
      inLanguage: lang,
      founder: { '@type': 'Person', name: 'Anabia' },
    };
    const script = document.createElement('script');
    script.id = 'noor-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(ldPayload);
    document.head.appendChild(script);
  }, [title, description, jsonLd, lang, seoSettings, t, location.pathname]);

  return null;
};
