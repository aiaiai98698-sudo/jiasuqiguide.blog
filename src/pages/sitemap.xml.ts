import type { APIRoute } from 'astro';
import { ALL_TOPIC_ITEMS, FOOTER_LINKS, SITE_CONFIG, TOOL_NAV } from '../config/site';
import brands from '../data/approved/brands.json';

export const GET: APIRoute = () => {
  const base = SITE_CONFIG.canonicalBase;
  const baseline = SITE_CONFIG.researchBaselineDate;

  const entries: Array<{ loc: string; lastmod: string }> = [
    { loc: `${base}/`, lastmod: baseline },
  ];

  // 24 core topics
  for (const t of ALL_TOPIC_ITEMS) {
    entries.push({ loc: `${base}${t.href}`, lastmod: baseline });
  }

  // Interactive tools (explicitly EXCLUDE /search/ from sitemap.xml)
  for (const tool of TOOL_NAV) {
    if (tool.href !== '/search/') {
      entries.push({ loc: `${base}${tool.href}`, lastmod: baseline });
    }
  }

  // Research, Database hubs & Level 3 platform / programmatic data pages
  const extraPaths = [
    '/brands/',
    '/plans/',
    '/plans/monthly/',
    '/plans/one-time/',
    '/clients/windows/',
    '/clients/macos/',
    '/clients/android/',
    '/clients/ios/',
    '/clients/linux/',
    '/clients/openwrt/',
    '/research/',
    '/research/billing-models/',
    '/research/active-day-cost/',
    '/research/experience-method/',
  ];
  for (const p of extraPaths) {
    entries.push({ loc: `${base}${p}`, lastmod: baseline });
  }

  // Footer governance pages
  for (const f of FOOTER_LINKS) {
    entries.push({ loc: `${base}${f.href}`, lastmod: baseline });
  }

  // 79 brand detail archives with per-brand reviewDate
  for (const b of brands) {
    entries.push({
      loc: `${base}/brands/${b.slug}/`,
      lastmod: b.reviewDate || baseline,
    });
  }

  // Deduplicate by loc
  const deduped = Array.from(new Map(entries.map((e) => [e.loc, e])).values());

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...deduped.map(
      (u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
