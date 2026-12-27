import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIST_DIR = path.resolve(process.env.DIST_DIR || 'dist');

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

/**
 * Extract effective visible prose Han characters from built HTML:
 * Excludes header/nav/footer/aside/table/code/pre/script/style/noscript/toc/faq/hidden elements
 * and deduplicates repeated paragraphs.
 */
function extractEffectiveProse(html: string): {
  effectiveHan: number;
  rawMainHan: number;
  uniqueParagraphs: number;
  duplicateParagraphs: number;
  unparsedBoldCount: number;
  duplicateH2s: string[];
  fingerprint: string;
} {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let mainHtml = mainMatch ? mainMatch[1] : html;

  // Check duplicate H2s inside main
  const h2Matches = Array.from(mainHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)).map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim()
  );
  const h2Seen = new Set<string>();
  const duplicateH2s: string[] = [];
  for (const h of h2Matches) {
    if (h2Seen.has(h)) duplicateH2s.push(h);
    else h2Seen.add(h);
  }

  // Strip excluded structural regions
  mainHtml = mainHtml
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<table\b[\s\S]*?<\/table>/gi, ' ')
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code\b[\s\S]*?<\/code>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<section\b[^>]*class="[^"]*faq-section[^"]*"[\s\S]*?<\/section>/gi, ' ');

  const rawText = mainHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const rawMainHan = (rawText.match(/[\u4E00-\u9FFF]/g) || []).length;
  const unparsedBoldCount = (rawText.match(/\*\*[^*]+\*\*/g) || []).length;

  // Extract paragraph & heading blocks and deduplicate
  const blocks = Array.from(mainHtml.matchAll(/<(?:p|h1|h2|h3|li)\b[^>]*>([\s\S]*?)<\/(?:p|h1|h2|h3|li)>/gi))
    .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const seen = new Set<string>();
  let effectiveHan = 0;
  let duplicateParagraphs = 0;
  const dedupedTexts: string[] = [];

  for (const b of blocks) {
    if (seen.has(b)) {
      duplicateParagraphs += 1;
      continue;
    }
    seen.add(b);
    dedupedTexts.push(b);
    effectiveHan += (b.match(/[\u4E00-\u9FFF]/g) || []).length;
  }

  const fingerprint = crypto.createHash('sha256').update(dedupedTexts.join('\n')).digest('hex').slice(0, 16);

  return {
    effectiveHan,
    rawMainHan,
    uniqueParagraphs: seen.size,
    duplicateParagraphs,
    unparsedBoldCount,
    duplicateH2s,
    fingerprint,
  };
}

function main() {
  const mode = process.argv[2] || 'audit';
  const htmlFiles = walkHtml(DIST_DIR);
  if (htmlFiles.length === 0) {
    console.error(`[content:${mode}] No built HTML files in ${DIST_DIR}. Run build first.`);
    process.exit(1);
  }

  const records = htmlFiles.map((file) => {
    const route = toRoute(file);
    const html = fs.readFileSync(file, 'utf-8');
    const stats = extractEffectiveProse(html);
    return { route, ...stats };
  });

  const billingPage = records.find((r) => r.route === '/billing/');
  const totalEffectiveHan = records.reduce((s, r) => s + r.effectiveHan, 0);
  const totalUnparsedBold = records.reduce((s, r) => s + r.unparsedBoldCount, 0);
  const pagesWithDupH2 = records.filter((r) => r.duplicateH2s.length > 0);

  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync('reports/PAGE-DEPTH-MANIFEST.json', JSON.stringify(records, null, 2), 'utf-8');
  fs.writeFileSync(
    'reports/CONTENT-FINGERPRINTS.json',
    JSON.stringify(
      records.map((r) => ({ route: r.route, fingerprint: r.fingerprint, effectiveHan: r.effectiveHan })),
      null,
      2
    ),
    'utf-8'
  );
  fs.writeFileSync(
    'reports/PILLAR-MANIFEST.json',
    JSON.stringify(
      {
        pillarRoute: '/billing/',
        targetEffectiveHan: 10000,
        actualEffectiveHan: billingPage?.effectiveHan ?? 0,
        pass: (billingPage?.effectiveHan ?? 0) >= 10000,
        checkedAt: '2026-12-27',
      },
      null,
      2
    ),
    'utf-8'
  );
  fs.writeFileSync(
    'reports/ORIGINAL-CONTRIBUTIONS.json',
    JSON.stringify(
      {
        site: 'jiasuqiguide.blog',
        contributions: [
          { id: 'OC-01', route: '/research/billing-models/', title: '79家机场品牌560行原始套餐计费方式可复算调查（33/79）', verifiable: true },
          { id: 'OC-02', route: '/billing/', title: '万字级加速器收费机制完整消费指南（实际首付 vs 折算月均 vs 一次性边界）', verifiable: true },
          { id: 'OC-03', route: '/research/active-day-cost/', title: '7类使用频率有效日成本与小时成本模型', verifiable: true },
          { id: 'OC-04', route: '/research/experience-method/', title: '22字段个人使用前后对照与反粉饰负值保留规范', verifiable: true },
          { id: 'OC-05', route: '/tools/needs/', title: '允许得出“暂时不需要购买/优先排查本地”的透明规则自测引擎', verifiable: true },
        ],
      },
      null,
      2
    ),
    'utf-8'
  );

  const summary = {
    checkedPages: records.length,
    totalEffectiveHan,
    billingPillarEffectiveHan: billingPage?.effectiveHan ?? 0,
    billingPillarPass: (billingPage?.effectiveHan ?? 0) >= 10000,
    totalUnparsedBold,
    duplicateH2Pages: pagesWithDupH2.map((p) => ({ route: p.route, duplicateH2s: p.duplicateH2s })),
  };
  fs.writeFileSync('reports/CONTENT-QUALITY-REPORT.json', JSON.stringify(summary, null, 2), 'utf-8');

  console.log(
    `[content:${mode}] Pages=${records.length} | TotalEffectiveHan=${totalEffectiveHan} | /billing/=${billingPage?.effectiveHan ?? 0} Han (target >=10000) | UnparsedBold=${totalUnparsedBold} | DupH2Pages=${pagesWithDupH2.length}`
  );

  if (mode === 'audit') {
    const errs: string[] = [];
    if (!billingPage || billingPage.effectiveHan < 10000) {
      errs.push(`/billing/ effective Han ${billingPage?.effectiveHan ?? 0} < 10000`);
    }
    if (totalUnparsedBold > 0) errs.push(`Found ${totalUnparsedBold} unparsed ** bold markers`);
    if (pagesWithDupH2.length > 0) errs.push(`Found duplicate <h2> on ${pagesWithDupH2.length} pages`);
    if (errs.length > 0) {
      console.error('[content:audit] FAILED:\n' + errs.map((e) => `  - ${e}`).join('\n'));
      process.exit(1);
    }
  }
}

main();
