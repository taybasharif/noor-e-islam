import { Router } from 'express';
import { db } from './db.js';

export const seoRouter = Router();

seoRouter.get('/robots.txt', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain; charset=utf-8').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/admin/',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n')
  );
});

seoRouter.get('/sitemap.xml', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  const staticRoutes = [
    '/',
    '/prayers',
    '/prayers/tahajjud',
    '/prayers/fajr',
    '/prayers/sunrise',
    '/prayers/ishraq',
    '/prayers/chasht',
    '/prayers/zawal',
    '/prayers/zuhr',
    '/prayers/asr',
    '/prayers/maghrib',
    '/prayers/awwabin',
    '/prayers/isha',
    '/quran',
    '/hadith',
    '/duas',
    '/drood',
    '/special-worship',
    '/namaz',
    '/ramadan',
    '/calendar',
    '/learning',
    '/articles',
    '/about',
    '/contact',
    '/sources',
  ];

  const urls: string[] = staticRoutes.map((p) => `${origin}${p}`);

  const surahs = db.prepare('SELECT number FROM quran_surahs ORDER BY number ASC').all() as Array<{ number: number }>;
  for (const s of surahs) {
    urls.push(`${origin}/quran/surah/${s.number}`);
  }

  const articles = db
    .prepare("SELECT slug FROM islamic_articles WHERE verification_status = 'published'")
    .all() as Array<{ slug: string }>;
  for (const a of articles) {
    urls.push(`${origin}/articles/${encodeURIComponent(a.slug)}`);
  }

  const duas = db
    .prepare("SELECT slug FROM duas WHERE verification_status = 'published'")
    .all() as Array<{ slug: string }>;
  for (const d of duas) {
    urls.push(`${origin}/duas/${encodeURIComponent(d.slug)}`);
  }

  const hadiths = db
    .prepare("SELECT id FROM hadith_entries WHERE verification_status = 'published' ORDER BY id ASC LIMIT 500")
    .all() as Array<{ id: number }>;
  for (const h of hadiths) {
    urls.push(`${origin}/hadith/${h.id}`);
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u}</loc><changefreq>daily</changefreq></url>`),
    '</urlset>',
  ].join('\n');

  res.type('application/xml; charset=utf-8').send(xml);
});
