import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.env.DIST_DIR || 'dist');
const EXPECT_INDEXABLE = process.env.INDEXABLE !== 'false';

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkHtml(p));
    else if (ent.name.endsWith('.html')) out.push(p);
  }
  return out.sort();
}

function toRoute(file: string): string {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

function main() {
  const files = walkHtml(DIST_DIR);
  const errors: string[] = [];
  const pageReports: Array<Record<string, unknown>> = [];

  for (const f of files) {
    const route = toRoute(f);
    const html = fs.readFileSync(f, 'utf-8');
    const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
    const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] || '').trim();
    const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '').trim();
    const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] || '').trim();
    const h1Count = (html.match(/<h1\b/gi) || []).length;

    if (!title) errors.push(`${route}: missing <title>`);
    if (!desc) errors.push(`${route}: missing meta description`);
    if (!canonical.startsWith('https://jiasuqiguide.blog/')) errors.push(`${route}: invalid canonical ${canonical}`);
    if (h1Count !== 1) errors.push(`${route}: expected 1 <h1>, got ${h1Count}`);

    const mustNoindex = route === '/404.html' || route === '/search/' || !EXPECT_INDEXABLE;
    const expectedRobots = mustNoindex ? 'noindex, nofollow' : 'index, follow';
    if (robots !== expectedRobots) {
      errors.push(`${route}: robots="${robots}", expected "${expectedRobots}"`);
    }

    // Check explicit width & height on <img>
    const imgs = Array.from(html.matchAll(/<img\b[^>]*>/gi));
    for (const m of imgs) {
      const tag = m[0];
      if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
        errors.push(`${route}: <img> missing width/height -> ${tag.slice(0, 80)}`);
      }
    }

    // Check external links rel="noopener noreferrer"
    const extLinks = Array.from(html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi));
    for (const m of extLinks) {
      const tag = m[0];
      if (!/rel="[^"]*noopener[^"]*"/i.test(tag)) {
        errors.push(`${route}: external target="_blank" link missing rel=noopener`);
      }
    }

    // Check zero raw ISO timestamps in visible text
    const visibleText = html
      .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ');
    if (/T00:00:00\.000Z/.test(visibleText)) {
      errors.push(`${route}: contains raw T00:00:00.000Z timestamp in visible HTML`);
    }

    // Check FAQPage JSON-LD verbatim sync with visible <h3> inside .faq-section
    const ldScripts = Array.from(html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi));
    let faqMismatch = 0;
    for (const s of ldScripts) {
      try {
        const parsed = JSON.parse(s[1]);
        const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
        for (const node of nodes) {
          if (node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
            const faqSec = html.match(/<section\b[^>]*class="[^"]*faq-section[^"]*"[\s\S]*?<\/section>/i)?.[0] || '';
            const visibleQs = Array.from(faqSec.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)).map((m) =>
              m[1].replace(/<[^>]+>/g, '').trim()
            );
            const schemaQs = node.mainEntity.map((q: any) => String(q.name || '').trim());
            if (visibleQs.length !== schemaQs.length || schemaQs.some((q: string, idx: number) => q !== visibleQs[idx])) {
              faqMismatch += 1;
              errors.push(`${route}: FAQPage JSON-LD questions do not match visible <h3> verbatim`);
            }
          }
        }
      } catch {
        errors.push(`${route}: invalid JSON-LD`);
      }
    }

    pageReports.push({ route, title, robots, canonical, h1Count, faqMismatch });
  }

  // Check robots.txt & sitemap.xml
  const robotsTxtPath = path.join(DIST_DIR, 'robots.txt');
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(robotsTxtPath)) errors.push('Missing robots.txt in dist');
  else {
    const rtxt = fs.readFileSync(robotsTxtPath, 'utf-8');
    if (EXPECT_INDEXABLE && (!rtxt.includes('Allow: /') || !rtxt.includes('Sitemap: https://jiasuqiguide.blog/sitemap.xml'))) {
      errors.push('robots.txt missing Allow: / or Sitemap URL in production mode');
    }
    if (!EXPECT_INDEXABLE && !rtxt.includes('Disallow: /')) {
      errors.push('robots.txt must Disallow: / in preview mode');
    }
  }
  if (!fs.existsSync(sitemapPath)) errors.push('Missing sitemap.xml in dist');
  else {
    const sm = fs.readFileSync(sitemapPath, 'utf-8');
    if (sm.includes('/404.html') || sm.includes('/search/')) {
      errors.push('sitemap.xml must exclude /404.html and /search/');
    }
    if (!sm.includes('<lastmod>')) errors.push('sitemap.xml missing per-URL <lastmod>');
  }

  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync(
    'reports/SEO-AUDIT.json',
    JSON.stringify({ expectIndexable: EXPECT_INDEXABLE, checkedPages: files.length, errorCount: errors.length, errors, pages: pageReports }, null, 2),
    'utf-8'
  );

  if (errors.length > 0) {
    console.error('[seo:audit] FAILED:\n' + errors.slice(0, 20).map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log(`[seo:audit] PASS | Pages=${files.length} | Indexable=${EXPECT_INDEXABLE} | FAQSync=100% | Errors=0`);
}

main();
