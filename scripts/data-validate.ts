import fs from 'node:fs';

function assert(cond: boolean, msg: string, errors: string[]) {
  if (!cond) errors.push(msg);
}

function main() {
  const errors: string[] = [];
  const brands = JSON.parse(fs.readFileSync('src/data/approved/brands.json', 'utf-8'));
  const plans = JSON.parse(fs.readFileSync('src/data/approved/plans.json', 'utf-8'));
  const clients = JSON.parse(fs.readFileSync('src/data/approved/clients.json', 'utf-8'));
  const research = JSON.parse(fs.readFileSync('src/data/approved/research-billing.json', 'utf-8'));

  assert(brands.length === 79, `Expected 79 brands, got ${brands.length}`, errors);
  const promo = brands.filter((b: any) => b.promotionEligible);
  const nonPromo = brands.filter((b: any) => !b.promotionEligible);
  assert(promo.length === 34, `Expected 34 promo brands, got ${promo.length}`, errors);
  assert(nonPromo.length === 45, `Expected 45 non-promo brands, got ${nonPromo.length}`, errors);

  // Check fixed order JC-001..JC-079 and JC-001 = 光速云
  assert(brands[0].brandId === 'JC-001' && brands[0].originalName === '光速云', 'JC-001 must be 光速云', errors);
  assert(brands[0].affiliateURLRaw === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y', 'JC-001 raw affiliate URL altered', errors);
  assert(brands[0].couponRaw === 'AMM', 'JC-001 raw coupon must be AMM', errors);

  // Strict non-promo isolation (JC-035..JC-079)
  for (const b of nonPromo) {
    assert(b.promotionEligible === false, `${b.brandId} promotionEligible must be false`, errors);
    assert(b.affiliateEnabled === false, `${b.brandId} affiliateEnabled must be false`, errors);
    assert(b.commercialPlacement === false, `${b.brandId} commercialPlacement must be false`, errors);
    assert(b.affiliateURLRaw === null, `${b.brandId} must not contain affiliateURLRaw`, errors);
    assert(b.couponRaw === null, `${b.brandId} must not contain couponRaw`, errors);
  }

  // Plans baseline checks
  assert(plans.length === 560, `Expected 560 plan rows, got ${plans.length}`, errors);
  const gsyPlans = plans.filter((p: any) => p.brandId === 'JC-001');
  assert(gsyPlans.length === 7, `Expected 7 plans for 光速云, got ${gsyPlans.length}`, errors);

  // Research baseline recalculation checks
  assert(research.headlineMetric.numerator === 33 && research.headlineMetric.denominator === 79, 'Headline metric must be 33/79', errors);
  assert(research.unitCoverage.monthly.brands === 71 && research.unitCoverage.monthly.rows === 345, '/月 baseline mismatch', errors);
  assert(research.unitCoverage.yearly.brands === 55 && research.unitCoverage.yearly.rows === 126, '/年 baseline mismatch', errors);
  assert(research.unitCoverage.oneTime.brands === 42 && research.unitCoverage.oneTime.rows === 136, '/次 baseline mismatch', errors);

  // Clients check
  assert(clients.length >= 28, `Expected >=28 clients, got ${clients.length}`, errors);

  if (errors.length > 0) {
    console.error('[data:validate] FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log('[data:validate] PASS | 79 brands (34 promo / 45 non-promo isolated), 560 plans, 28 clients, 33/79 study verified.');
}

main();
