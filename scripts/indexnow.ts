import fs from 'node:fs';
import { SITE_CONFIG } from '../src/config/site.ts';

function main() {
  const dryRun = process.argv.includes('--dry-run') || process.env.INDEXNOW_DRY_RUN !== 'false';
  const sitemapPath = 'dist/sitemap.xml';
  if (!fs.existsSync(sitemapPath)) {
    console.error('[indexnow] dist/sitemap.xml not found. Run npm run build:production first.');
    process.exit(1);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
  const key = process.env.INDEXNOW_KEY || '';

  const payload = {
    host: SITE_CONFIG.domain,
    key: key ? '***REDACTED***' : 'NOT_SET',
    keyLocation: key ? `${SITE_CONFIG.canonicalBase}/${key}.txt` : 'NOT_SET',
    urlList: urls,
  };

  console.log(`[indexnow] Mode=${dryRun ? 'DRY-RUN (no network submission)' : 'LIVE'} | Indexable=${SITE_CONFIG.indexable} | URLs=${urls.length}`);
  if (dryRun || !SITE_CONFIG.indexable) {
    console.log('[indexnow] Dry-run summary:', JSON.stringify({ host: payload.host, urlCount: urls.length, sample: urls.slice(0, 5) }));
    return;
  }
  console.log('[indexnow] Live submission blocked by current phase authorization (local engineering only).');
}

main();
