import fs from 'node:fs';
import path from 'node:path';

const RAW_FILE = path.resolve('data-private/raw/机场信息汇总_79家_推广34家_非推广45家.txt');

function main() {
  if (!fs.existsSync(RAW_FILE)) {
    // CI / clean-clone fallback: verify approved 560-row plans snapshot reproduces 33/79 headline metrics
    const plans: Array<any> = JSON.parse(fs.readFileSync(path.resolve('src/data/approved/plans.json'), 'utf-8'));
    const approved: any = JSON.parse(fs.readFileSync(path.resolve('src/data/approved/research-billing.json'), 'utf-8'));
    const bMonth = new Set<string>();
    const bYear = new Set<string>();
    const bOnce = new Set<string>();
    let rMonth = 0;
    let rYear = 0;
    let rOnce = 0;
    for (const p of plans) {
      const price = String(p.sourcePriceText || '');
      if (price.includes('/月')) { bMonth.add(p.brandId); rMonth += 1; }
      if (price.includes('/年')) { bYear.add(p.brandId); rYear += 1; }
      if (price.includes('/次')) { bOnce.add(p.brandId); rOnce += 1; }
    }
    const both = [...bYear].filter((x) => bOnce.has(x));
    const ok =
      plans.length === 560 &&
      bMonth.size === approved.unitCoverage.monthly.brands &&
      rMonth === approved.unitCoverage.monthly.rows &&
      bYear.size === approved.unitCoverage.yearly.brands &&
      rYear === approved.unitCoverage.yearly.rows &&
      bOnce.size === approved.unitCoverage.oneTime.brands &&
      rOnce === approved.unitCoverage.oneTime.rows &&
      both.length === approved.headlineMetric.numerator;
    if (!ok) {
      console.error('[research:recalculate] CI fallback verification FAILED against approved plans.json');
      process.exit(1);
    }
    console.log(
      `[research:recalculate] PASS (CI approved-snapshot mode) | Brands=79 Rows=${plans.length} | /月=${bMonth.size}/${rMonth} | /年=${bYear.size}/${rYear} | /次=${bOnce.size}/${rOnce} | 年+次=${both.length}/79 (${approved.headlineMetric.percentage}%)`
    );
    return;
  }

  const raw = fs.readFileSync(RAW_FILE, 'utf-8').replace(/^\uFEFF/, '');
  const blocks = raw.split(/(?=^【JC-\d{3}】)/m).filter((b) => b.startsWith('【JC-'));

  let totalRows = 0;
  let promoRows = 0;
  let nonPromoRows = 0;

  const brandsMonth = new Set<string>();
  const brandsYear = new Set<string>();
  const brandsOnce = new Set<string>();
  let rowsMonth = 0;
  let rowsYear = 0;
  let rowsOnce = 0;

  const brandsUnlimitedTime = new Set<string>();
  let rowsUnlimitedTime = 0;
  const brandsOneTimeWord = new Set<string>();
  let rowsOneTimeWord = 0;

  const perBrandRows: Array<{
    brandId: string;
    brandName: string;
    group: string;
    planRows: number;
    hasMonth: boolean;
    hasYear: boolean;
    hasOnce: boolean;
    hasBothYearAndOnce: boolean;
    hasUnlimitedTime: boolean;
    hasOneTimeWord: boolean;
  }> = [];

  for (const b of blocks) {
    const m = /^【(JC-\d{3})】(.+)$/.exec(b.split(/\r?\n/)[0] || '');
    if (!m) continue;
    const brandId = m[1];
    const brandName = m[2].trim();
    const isPromo = Number(brandId.split('-')[1]) <= 34;

    const tm = b.match(/〔套餐价格表〕\s*\n([\s\S]*?)\n\s*〔套餐详细介绍〕/);
    if (!tm) continue;
    const rows = tm[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(1); // skip header

    let bMonth = false;
    let bYear = false;
    let bOnce = false;
    let bUnlimited = false;
    let bOneTime = false;

    for (const row of rows) {
      totalRows += 1;
      if (isPromo) promoRows += 1;
      else nonPromoRows += 1;

      const cols = row.split('｜').map((c) => c.trim());
      const priceCol = cols[1] || '';

      if (priceCol.includes('/月')) {
        brandsMonth.add(brandId);
        rowsMonth += 1;
        bMonth = true;
      }
      if (priceCol.includes('/年')) {
        brandsYear.add(brandId);
        rowsYear += 1;
        bYear = true;
      }
      if (priceCol.includes('/次')) {
        brandsOnce.add(brandId);
        rowsOnce += 1;
        bOnce = true;
      }
      if (row.includes('不限时')) {
        brandsUnlimitedTime.add(brandId);
        rowsUnlimitedTime += 1;
        bUnlimited = true;
      }
      if (row.includes('一次性')) {
        brandsOneTimeWord.add(brandId);
        rowsOneTimeWord += 1;
        bOneTime = true;
      }
    }

    perBrandRows.push({
      brandId,
      brandName,
      group: isPromo ? '推广资料组(34家)' : '非推广收录组(45家)',
      planRows: rows.length,
      hasMonth: bMonth,
      hasYear: bYear,
      hasOnce: bOnce,
      hasBothYearAndOnce: bYear && bOnce,
      hasUnlimitedTime: bUnlimited,
      hasOneTimeWord: bOneTime,
    });
  }

  const intersect = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x));
  const bothYearAndOnce = intersect(brandsYear, brandsOnce);
  const bothMonthAndYear = intersect(brandsMonth, brandsYear);
  const bothMonthAndOnce = intersect(brandsMonth, brandsOnce);
  const allThree = [...brandsMonth].filter((x) => brandsYear.has(x) && brandsOnce.has(x));

  const pct = (n: number, d: number) => Math.round((n / d) * 10000) / 100;

  const research = {
    studyId: 'RESEARCH-01-BILLING-MODELS',
    title: '79家机场品牌套餐计费方式与购买周期资料研究',
    observedAt: '2026-12-27',
    recalculatedAt: new Date().toISOString().slice(0, 10),
    sourceFile: 'data-private/raw/机场信息汇总_79家_推广34家_非推广45家.txt',
    method: '以独立【JC-NNN】编号档案为品牌边界，提取〔套餐价格表〕至〔套餐详细介绍〕间有效数据行（跳过表头），以全角分隔符｜切分，统计第2列价格文字中 /月、/年、/次 的品牌命中数与原始行命中数；补充统计全行包含“不限时”与“一次性”的品牌数与行数。',
    sample: {
      totalBrands: blocks.length,
      promoBrands: perBrandRows.filter((r) => r.group.startsWith('推广')).length,
      nonPromoBrands: perBrandRows.filter((r) => r.group.startsWith('非推广')).length,
      totalPlanRows: totalRows,
      promoPlanRows: promoRows,
      nonPromoPlanRows: nonPromoRows,
    },
    unitCoverage: {
      monthly: {
        label: '价格栏出现 /月',
        brands: brandsMonth.size,
        brandPct: pct(brandsMonth.size, blocks.length),
        rows: rowsMonth,
        rowPct: pct(rowsMonth, totalRows),
      },
      yearly: {
        label: '价格栏出现 /年',
        brands: brandsYear.size,
        brandPct: pct(brandsYear.size, blocks.length),
        rows: rowsYear,
        rowPct: pct(rowsYear, totalRows),
      },
      oneTime: {
        label: '价格栏出现 /次',
        brands: brandsOnce.size,
        brandPct: pct(brandsOnce.size, blocks.length),
        rows: rowsOnce,
        rowPct: pct(rowsOnce, totalRows),
      },
    },
    headlineMetric: {
      numerator: bothYearAndOnce.length,
      denominator: blocks.length,
      percentage: pct(bothYearAndOnce.length, blocks.length),
      displayFraction: `${bothYearAndOnce.length} / ${blocks.length}`,
      caption: '价格栏同时出现 /年 和 /次',
      strictCaveat: '该指标为79家资料价格栏文字命中统计，不等同于已核实在线可购的在售品牌数量。',
      matchedBrandIds: bothYearAndOnce.sort(),
    },
    overlapMatrix: {
      monthAndYear: bothMonthAndYear.length,
      monthAndOnce: bothMonthAndOnce.length,
      yearAndOnce: bothYearAndOnce.length,
      allThree: allThree.length,
      note: '同一原始行或同一品牌可同时包含多个计费标签，禁止将各单位行数直接相加替代总行数。',
    },
    supplementKeywords: {
      unlimitedTime: {
        keyword: '不限时',
        scope: '全套餐行文本',
        brands: brandsUnlimitedTime.size,
        brandPct: pct(brandsUnlimitedTime.size, blocks.length),
        rows: rowsUnlimitedTime,
      },
      oneTimeWord: {
        keyword: '一次性',
        scope: '全套餐行文本',
        brands: brandsOneTimeWord.size,
        brandPct: pct(brandsOneTimeWord.size, blocks.length),
        rows: rowsOneTimeWord,
      },
      separationNote: '“不限时”与“一次性”两项独立统计，样本并不完全重合，不可互相直接替代。',
    },
    limitations: [
      '全部统计基于 2026-12-27 整理之 79 家静态文本档案，价格与可售状态未经实时结算页逐一验证。',
      '价格栏出现 /月 仅代表文字层面含月度价格，部分行可能同时写有季付/年付折算，不能直接等同于真实在售 SKU 数。',
      '暂停条件、退款条款、精确重置锚点及流量结转规则在多数原始档案中未完整披露，归类为未知。',
    ],
    perBrandSummary: perBrandRows,
  };

  fs.mkdirSync('data-private/research', { recursive: true });
  fs.mkdirSync('src/data/approved', { recursive: true });

  fs.writeFileSync('data-private/research/BILLING-MODEL-RESEARCH.json', JSON.stringify(research, null, 2), 'utf-8');
  fs.writeFileSync('src/data/approved/research-billing.json', JSON.stringify(research, null, 2), 'utf-8');

  // Also write reproducible CSV (private + public sanitized open-research dataset)
  const csvHeader = 'brandId,brandName,group,planRows,hasMonth,hasYear,hasOnce,hasBothYearAndOnce,hasUnlimitedTime,hasOneTimeWord';
  const csvRows = perBrandRows.map((r) =>
    [r.brandId, `"${r.brandName.replace(/"/g, '""')}"`, r.group, r.planRows, r.hasMonth, r.hasYear, r.hasOnce, r.hasBothYearAndOnce, r.hasUnlimitedTime, r.hasOneTimeWord].join(',')
  );
  const csvBody = [csvHeader, ...csvRows].join('\n') + '\n';
  fs.writeFileSync('data-private/research/billing-models.csv', csvBody, 'utf-8');

  fs.mkdirSync('public/data', { recursive: true });
  fs.writeFileSync('public/data/billing-study-33-79.csv', csvBody, 'utf-8');
  const publicJson = {
    studyId: research.studyId,
    title: research.title,
    observedAt: research.observedAt,
    method: research.method,
    sample: research.sample,
    unitCoverage: research.unitCoverage,
    headlineMetric: research.headlineMetric,
    overlapMatrix: research.overlapMatrix,
    supplementKeywords: research.supplementKeywords,
    limitations: research.limitations,
    citation: '加速器指南 (AccelGuide) https://jiasuqiguide.blog/research/billing-models/',
  };
  fs.writeFileSync('public/data/billing-study-33-79.json', JSON.stringify(publicJson, null, 2), 'utf-8');

  console.log(
    `[research:recalculate] PASS | Brands=${blocks.length} Rows=${totalRows} | /月=${brandsMonth.size}/${rowsMonth} | /年=${brandsYear.size}/${rowsYear} | /次=${brandsOnce.size}/${rowsOnce} | 年+次=${bothYearAndOnce.length}/${blocks.length} (${research.headlineMetric.percentage}%) | 不限时=${brandsUnlimitedTime.size}/${rowsUnlimitedTime} | 一次性=${brandsOneTimeWord.size}/${rowsOneTimeWord}`
  );
}

main();
