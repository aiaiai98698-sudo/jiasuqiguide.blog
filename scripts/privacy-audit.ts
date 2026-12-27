import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.env.DIST_DIR || 'dist');
const PRIVATE_CANARY = 'PRIVATE_CANARY_TEST_TOKEN_98765';

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p));
    else out.push(p);
  }
  return out;
}

function main() {
  // Ensure private canary exists only in data-private/audit/canary.txt (isolated test #19)
  fs.mkdirSync('data-private/audit', { recursive: true });
  fs.writeFileSync(
    'data-private/audit/canary-isolation.txt',
    `Isolated privacy canary marker (MUST NEVER appear in dist/ or Pagefind): ${PRIVATE_CANARY}\n`,
    'utf-8'
  );

  const files = walkFiles(DIST_DIR);
  const violations: Array<{ file: string; rule: string }> = [];

  const textExts = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.svg', '.pf_meta']);

  for (const f of files) {
    const rel = path.relative(DIST_DIR, f).replace(/\\/g, '/');
    const ext = path.extname(f).toLowerCase();
    if (!textExts.has(ext) && !rel.startsWith('pagefind/')) continue;

    const content = fs.readFileSync(f, 'utf-8');

    // 1. Private canary must NEVER appear in dist or Pagefind index (Test Case 19)
    if (content.includes(PRIVATE_CANARY)) {
      violations.push({ file: rel, rule: 'PRIVATE_CANARY_LEAKED' });
    }
    // 2. No machine-local absolute paths (/Users/...)
    if (/\/Users\/[A-Za-z0-9_.-]+\//.test(content)) {
      violations.push({ file: rel, rule: 'LOCAL_ABSOLUTE_PATH_LEAKED' });
    }
    // 3. No data-private raw contents
    if (rel.includes('data-private')) {
      violations.push({ file: rel, rule: 'PRIVATE_DIR_COPIED_TO_DIST' });
    }
    // 4. Non-promo brands (JC-035..JC-079) pages must NOT contain affiliate URLs or buy CTAs
    if (rel.startsWith('brands/') && rel.endsWith('index.html')) {
      const m = content.match(/JC-0(3[5-9]|[4-7][0-9])/);
      const isNonPromoPage = content.includes('非推广资料收录组（无商业入口）');
      if (isNonPromoPage && m && (content.includes('rel="nofollow sponsored') || content.includes('立即购买'))) {
        violations.push({ file: rel, rule: 'NON_PROMO_BRAND_COMMERCIAL_LEAK' });
      }
    }
  }

  // Also verify repo source/docs/scripts have ZERO /Users/... paths (site-launch-defaults rule #3)
  const repoCheckDirs = ['src', 'scripts', 'docs', 'reports'];
  const repoFiles = [
    'README.md',
    'DATA-AUDIT.md',
    ...repoCheckDirs.flatMap((d) => (fs.existsSync(d) ? walkFiles(d) : [])),
  ].filter((f) => fs.existsSync(f) && !f.endsWith('privacy-audit.ts'));

  for (const rf of repoFiles) {
    const ext = path.extname(rf).toLowerCase();
    if (!['.ts', '.js', '.mjs', '.astro', '.md', '.json', '.css', '.html', '.txt'].includes(ext)) continue;
    const c = fs.readFileSync(rf, 'utf-8');
    if (/\/Users\/[A-Za-z0-9_.-]+\//.test(c)) {
      violations.push({ file: rf, rule: 'REPO_LOCAL_ABSOLUTE_PATH' });
    }
  }

  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync(
    'reports/PRIVACY-AUDIT.json',
    JSON.stringify(
      {
        checkedDistFiles: files.length,
        canaryTested: true,
        canaryLeaked: violations.some((v) => v.rule === 'PRIVATE_CANARY_LEAKED'),
        violationCount: violations.length,
        violations,
        checkedAt: '2026-12-27',
      },
      null,
      2
    ),
    'utf-8'
  );

  if (violations.length > 0) {
    console.error('[privacy:audit] FAILED:\n' + violations.map((v) => `  - ${v.file}: ${v.rule}`).join('\n'));
    process.exit(1);
  }
  console.log(`[privacy:audit] PASS | Scanned ${files.length} dist assets + repo files | Canary isolated | Zero leaks.`);
}

main();
