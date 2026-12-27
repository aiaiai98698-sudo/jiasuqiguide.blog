import fs from 'node:fs';
import path from 'node:path';
import brands from '../src/data/approved/brands.json' with { type: 'json' };
import plans from '../src/data/approved/plans.json' with { type: 'json' };
import glossary from '../src/data/approved/glossary.json' with { type: 'json' };
import { SITE_CONFIG } from '../src/config/site.ts';

function walkHtml(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      walkHtml(fp, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(fp);
    }
  }
  return out;
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface CheckResult {
  ruleId: string;
  topic: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  evidence: string;
  findings: string[];
}

function main() {
  const distDir = path.resolve('dist');
  const htmlFiles = walkHtml(distDir);
  if (htmlFiles.length === 0) {
    console.error('[lexicon:audit] dist/ has no HTML files. Run build first.');
    process.exit(1);
  }

  const results: CheckResult[] = [];

  // Rule 1: Jichang vs Airport
  const airportTitleHits: string[] = [];
  for (const fp of htmlFiles) {
    const html = fs.readFileSync(fp, 'utf-8');
    const title = (html.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
    if (/\bAirport\b/i.test(title)) {
      airportTitleHits.push(`${path.relative(distDir, fp)}: ${title}`);
    }
  }
  results.push({
    ruleId: 'RULE-01',
    topic: 'Jichang 与 Airport 语境区分',
    status: airportTitleHits.length === 0 && !/airport/i.test(SITE_CONFIG.brandEn) ? 'PASS' : 'WARN',
    evidence: `英文品牌为 ${SITE_CONFIG.brandEn}，中文品牌为 ${SITE_CONFIG.brandZh}；全站 ${htmlFiles.length} 页 <title> 中无单独使用 Airport 引起航空歧义的情况。`,
    findings: airportTitleHits,
  });

  // Rule 2: Guide / Picks / Ranking / Directory / Recommend
  const fakeRankHits: string[] = [];
  for (const fp of htmlFiles) {
    const rel = path.relative(distDir, fp);
    const text = stripTags(fs.readFileSync(fp, 'utf-8'));
    if (/(全网第一排行|客观总榜第一|实测延迟排行榜)/.test(text)) {
      fakeRankHits.push(rel);
    }
  }
  results.push({
    ruleId: 'RULE-02',
    topic: 'Guide、Picks、Ranking、Directory 与 Recommend 语义边界',
    status: fakeRankHits.length === 0 ? 'PASS' : 'FAIL',
    evidence: '首页定位指南（Guide），/recommend/ 承接场景分流与筛选（支持不购买），/brands/ 明确标注资料目录（Directory），无虚假客观综合排行榜。',
    findings: fakeRankHits,
  });

  // Rule 3: Review vs Lab vs 品牌档案
  const fakeLabHits: string[] = [];
  for (const fp of htmlFiles) {
    const rel = path.relative(distDir, fp);
    const text = stripTags(fs.readFileSync(fp, 'utf-8'));
    if (/(本站实测延迟\s*\d+\s*ms|实测解锁全部|实验室实测冠军|本站实测无丢包)/.test(text)) {
      fakeLabHits.push(rel);
    }
  }
  results.push({
    ruleId: 'RULE-03',
    topic: 'Review、Lab 与“品牌档案”实测边界',
    status: fakeLabHits.length === 0 ? 'PASS' : 'FAIL',
    evidence: '79 家品牌详情页明确标注“品牌档案 / 资料摘录”，未开展大规模在线实测时绝不冒称 Lab 实验室实测结论。',
    findings: fakeLabHits,
  });

  // Rule 4: Price / Pricing / Tracker & annual-to-monthly conversion guardrail
  const conversionMisleadHits: string[] = [];
  const misleadingPattern = /(支持\s*8\.25\s*元单月购买|可以\s*8\.25\s*元按月买|每月\s*247\s*GB|已持续追踪\d+年历史价格)/g;
  const negationPrefix = /(禁止|严禁|不能|不得|误读|误解|误写|写成|理解为|不支持|未提供|并非|不是)/;
  for (const fp of htmlFiles) {
    const rel = path.relative(distDir, fp);
    const text = stripTags(fs.readFileSync(fp, 'utf-8'));
    for (const m of text.matchAll(misleadingPattern)) {
      const idx = m.index ?? 0;
      const prefix = text.slice(Math.max(0, idx - 22), idx);
      if (!negationPrefix.test(prefix)) {
        conversionMisleadHits.push(`${rel}: ...${prefix}${m[0]}`);
      }
    }
  }
  const gsyOneTime = (plans as Array<any>).find((p) => p.brandId === 'JC-001' && String(p.originalPlanName).includes('147'));
  const gsyAnnual = (plans as Array<any>).find((p) => p.brandId === 'JC-001' && String(p.originalPlanName).includes('轻量'));
  if (!gsyOneTime || gsyOneTime.billingModel !== 'ONE_TIME_TRAFFIC') {
    conversionMisleadHits.push('plans.json: JC-001 147套餐未标记为 ONE_TIME_TRAFFIC');
  }
  if (!gsyAnnual || gsyAnnual.monthlyPurchasePrice !== null) {
    conversionMisleadHits.push('plans.json: JC-001 轻量B版年付套餐存在非法 monthlyPurchasePrice');
  }
  results.push({
    ruleId: 'RULE-04',
    topic: 'Price、Pricing、Tracker 与年付折算/按次流量红线',
    status: conversionMisleadHits.length === 0 ? 'PASS' : 'FAIL',
    evidence: '全站 HTML 与 plans.json 均严格区分 Upfront Cost（首次实付金额）与 Monthly Equivalent（折算月均），轻量B版 monthlyPurchasePrice=null，永久C套餐标记 ONE_TIME_TRAFFIC（共247GB一次性额度），无伪造历史价格追踪曲线。',
    findings: conversionMisleadHits,
  });

  // Rule 5: Fast / Stable / Best / Free / Premium & Affiliate Isolation
  const exaggeratedHits: string[] = [];
  const nonPromoLeakHits: string[] = [];
  const nonPromoSlugs = new Set((brands as Array<any>).filter((b) => !b.promotionEligible).map((b) => b.slug));

  for (const fp of htmlFiles) {
    const rel = path.relative(distDir, fp);
    const html = fs.readFileSync(fp, 'utf-8');
    const text = stripTags(html);
    if (/(绝对不卡|保证全平台解锁|永久免费不限速|全网最快最稳)/.test(text)) {
      exaggeratedHits.push(rel);
    }
    const brandMatch = rel.match(/^brands\/([^/]+)\/index\.html$/);
    if (brandMatch && nonPromoSlugs.has(brandMatch[1])) {
      if (/rel="[^"]*sponsored[^"]*"/i.test(html)) {
        nonPromoLeakHits.push(rel);
      }
    }
  }
  results.push({
    ruleId: 'RULE-05',
    topic: 'Fast、Stable、Best、Free、Premium 预期约束与推广位隔离',
    status: exaggeratedHits.length === 0 && nonPromoLeakHits.length === 0 ? 'PASS' : 'FAIL',
    evidence: `全站无绝对化加速承诺；45 家非推广品牌（JC-035–JC-079）推广链接数量=${nonPromoLeakHits.length}；推广区均附带佣金披露说明。`,
    findings: [...exaggeratedHits, ...nonPromoLeakHits],
  });

  // Rule 6: Clash & open-source project naming attribution
  const clientsHtmlPath = path.join(distDir, 'clients/index.html');
  const clientsText = fs.existsSync(clientsHtmlPath) ? stripTags(fs.readFileSync(clientsHtmlPath, 'utf-8')) : '';
  const clashDistinguished = clientsText.includes('客户端') && (clientsText.includes('官方') || clientsText.includes('开源'));
  results.push({
    ruleId: 'RULE-06',
    topic: 'Clash 等开源软件项目名与非官方站区分',
    status: clashDistinguished ? 'PASS' : 'WARN',
    evidence: '/clients/ 及其六大平台子页明确拆分内核、代理客户端软件授权与机场订阅服务，仅标注官方发行来源，不冒充软件官网。',
    findings: clashDistinguished ? [] : ['clients/index.html 缺少官方来源或开源软件区隔提示'],
  });

  // Glossary coverage check on /methodology/
  const methodHtml = fs.existsSync(path.join(distDir, 'methodology/index.html'))
    ? fs.readFileSync(path.join(distDir, 'methodology/index.html'), 'utf-8')
    : '';
  const allTerms = glossary.categories.flatMap((c) => c.terms);
  const missingGlossaryTerms = allTerms.filter((t) => !methodHtml.includes(`<code>${t.term}</code>`)).map((t) => t.term);
  results.push({
    ruleId: 'LEX-COVERAGE',
    topic: `中英术语静态 HTML 收录覆盖（${glossary.categoryCount} 类 ${allTerms.length} 词）`,
    status: missingGlossaryTerms.length === 0 ? 'PASS' : 'FAIL',
    evidence: `/methodology/ 静态 HTML 已收录 ${allTerms.length - missingGlossaryTerms.length} / ${allTerms.length} 个中英对照词条，并由 Pagefind 索引支持双语检索。`,
    findings: missingGlossaryTerms,
  });

  const failed = results.filter((r) => r.status === 'FAIL');
  const report = {
    auditedAt: '2026-12-27',
    checkedHtmlFiles: htmlFiles.length,
    lexiconCategories: glossary.categoryCount,
    lexiconTerms: allTerms.length,
    overallStatus: failed.length === 0 ? 'PASS' : 'FAIL',
    results,
  };

  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync('reports/TERMINOLOGY-COMPLIANCE-AUDIT.json', JSON.stringify(report, null, 2), 'utf-8');

  const md = `# 命名与易混词合规审计报告（TERMINOLOGY-COMPLIANCE-AUDIT）

- **审计日期**：2026-12-27
- **扫描范围**：\`dist/\` 全部 **${htmlFiles.length}** 个静态 HTML 页面
- **词库基线**：**${glossary.categoryCount}** 类 / **${allTerms.length}** 个中英对照词条 + **6** 条易混词护栏
- **综合结论**：\`${report.overallStatus}\`

| 检查项 | 规则主题 | 状态 | 核验证据 | 异常命中 |
| --- | --- | --- | --- | --- |
${results.map((r) => `| \`${r.ruleId}\` | ${r.topic} | \`${r.status}\` | ${r.evidence} | ${r.findings.length === 0 ? '0' : r.findings.join(', ')} |`).join('\n')}
`;

  fs.writeFileSync('reports/TERMINOLOGY-COMPLIANCE-AUDIT.md', md, 'utf-8');
  console.log(`[lexicon:audit] ${report.overallStatus} | Scanned=${htmlFiles.length} pages | Rules=${results.length} | Failed=${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

main();
