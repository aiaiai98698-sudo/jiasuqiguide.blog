import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

export const GET: APIRoute = () => {
  const body = SITE_CONFIG.indexable
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /search/',
        '',
        `Sitemap: ${SITE_CONFIG.canonicalBase}/sitemap.xml`,
        '',
      ].join('\n')
    : ['User-agent: *', 'Disallow: /', ''].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
