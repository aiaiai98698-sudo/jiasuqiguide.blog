import fs from 'node:fs';
import path from 'node:path';
import type { BillingModel } from '../src/utils/billing.ts';

const RAW_DIR = path.resolve('data-private/raw');
const BRAND_RAW_FILE = path.join(RAW_DIR, '机场信息汇总_79家_推广34家_非推广45家.txt');
const CLIENT_RAW_FILE = path.join(RAW_DIR, '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt');

export interface BrandRecord {
  brandId: string;
  originalName: string;
  aliases: string[];
  slug: string;
  sourceId: string;
  sourceVersion: string;
  promotionEligible: boolean;
  promotionOrder: number | null;
  affiliateEnabled: boolean;
  commercialPlacement: boolean;
  affiliateURLRaw: string | null;
  affiliateStatus: 'VERIFIED_BY_HUMAN' | 'UNVERIFIED' | 'NOT_APPLICABLE';
  couponRaw: string | null;
  couponStatus: 'VERIFIED_BY_HUMAN' | 'UNVERIFIED' | 'NOT_APPLICABLE';
  operationYear: string;
  description: string;
  billingModels: BillingModel[];
  planCount: number;
  trafficRules: string;
  clientConditions: string;
  deviceLimits: string;
  serviceScope: string;
  refundPolicy: string;
  renewalPolicy: string;
  testEvidence: string;
  riskStatus: string;
  disclosure: string;
  reviewDate: string;
  publishPermission: 'APPROVED_SUMMARY' | 'APPROVED_FULL_PROFILE';
}

export interface PlanRecord {
  planId: string;
  brandId: string;
  brandName: string;
  promotionEligible: boolean;
  originalPlanName: string;
  sourceRow: number;
  sourcePriceText: string;
  sourceTrafficText: string;
  currency: string;
  billingModel: BillingModel;
  initialPayment: number | null;
  billingPeriod: string;
  monthlyPurchasePrice: number | null;
  effectiveMonthlyCost: number | null;
  renewalPrice: number | null;
  trafficAllowance: number | null;
  trafficUnit: string | null;
  trafficWindow: string;
  resetType: string;
  resetInterval: string | null;
  resetAnchor: string | null;
  resetTimezone: string | null;
  carryOver: string;
  trafficMultiplier: string;
  durationMinutes: number | null;
  pauseEligibility: string;
  expiry: string;
  minimumCharge: string | null;
  deviceLimit: string;
  concurrentLimit: string;
  refundPolicy: string;
  availableStatus: string;
  verifiedAt: string;
  snapshotId: string;
  evidenceId: string;
}

export interface ClientRecord {
  clientId: string;
  name: string;
  aliases: string[];
  platforms: string[];
  officialUrl: string;
  core: string;
  licenseOrPrice: string;
  researchFocus: string;
  summary: string;
  checkedAt: string;
  maintenanceStatus: string;
  serviceCondition: string;
  qa: Array<{ q: string; a: string }>;
}

function slugifyBrand(brandId: string, explicitSlug: string | null, name: string): string {
  if (explicitSlug && /^[a-z0-9-]+$/i.test(explicitSlug.trim())) {
    return explicitSlug.trim().toLowerCase();
  }
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii ? `${brandId.toLowerCase()}-${ascii}` : brandId.toLowerCase();
}

function parseFirstNumber(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

function detectCurrency(priceText: string): string {
  if (/USD|\$|美元/i.test(priceText)) return 'USD';
  if (/HKD|港币/i.test(priceText)) return 'HKD';
  if (/EUR|€|欧元/i.test(priceText)) return 'EUR';
  if (/USDT/i.test(priceText)) return 'USDT';
  if (/元|¥|￥|CNY|RMB/i.test(priceText)) return 'CNY';
  return 'UNKNOWN';
}

function classifyBillingModel(priceText: string, trafficText: string): BillingModel {
  const hasMonth = priceText.includes('/月');
  const hasQuarter = priceText.includes('/季');
  const hasHalfYear = priceText.includes('/半年');
  const hasYear = priceText.includes('/年');
  const hasOnce = priceText.includes('/次');
  const flags = [hasMonth, hasQuarter, hasHalfYear, hasYear, hasOnce].filter(Boolean).length;
  if (flags > 1) return 'HYBRID';
  if (hasOnce || /一次性|不限时/.test(trafficText)) return 'ONE_TIME_TRAFFIC';
  if (hasYear) return 'YEARLY';
  if (hasQuarter) return 'QUARTERLY';
  if (hasMonth) return 'MONTHLY';
  if (hasHalfYear || /周期|天/.test(priceText)) return 'SUBSCRIPTION_OTHER';
  return 'UNKNOWN';
}

function parseTrafficAmount(trafficText: string): { allowance: number | null; unit: string | null } {
  const m = trafficText.match(/(\d+(?:\.\d+)?)\s*(TB|GB|MB)/i);
  if (!m) return { allowance: null, unit: null };
  return { allowance: Number(m[1]), unit: m[2].toUpperCase() };
}

function detectResetType(trafficText: string, billingModel: BillingModel): string {
  if (/一次性|不限时|用完为止|不刷新|不重置/.test(trafficText) || billingModel === 'ONE_TIME_TRAFFIC') {
    return 'ONE_TIME_NO_RESET';
  }
  if (/自然月|每月\s*1\s*日/.test(trafficText)) return 'NATURAL_MONTH';
  if (/每\s*30\s*天/.test(trafficText)) return 'FIXED_30_DAYS';
  if (/购买日/.test(trafficText)) return 'PURCHASE_DAY';
  if (/每日|每天|\/天/.test(trafficText)) return 'DAILY';
  if (/\/月|每月/.test(trafficText)) return 'MONTHLY_UNSPECIFIED_ANCHOR';
  return 'UNKNOWN';
}

export function importBrandsAndPlans() {
  if (!fs.existsSync(BRAND_RAW_FILE)) {
    throw new Error(`Missing raw file: ${BRAND_RAW_FILE}`);
  }
  const raw = fs.readFileSync(BRAND_RAW_FILE, 'utf-8').replace(/^\uFEFF/, '');
  const blocks = raw.split(/(?=^【JC-\d{3}】)/m).filter((b) => b.startsWith('【JC-'));

  const brands: BrandRecord[] = [];
  const plans: PlanRecord[] = [];
  const usedSlugs = new Set<string>();
  const snapshotId = 'SNAP-2026-12-27-BASELINE';

  let globalRowCounter = 0;

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const headerMatch = /^【(JC-\d{3})】(.+)$/.exec(lines[0] || '');
    if (!headerMatch) continue;
    const brandId = headerMatch[1];
    const originalName = headerMatch[2].trim();
    const num = Number(brandId.split('-')[1]);
    const promotionEligible = num >= 1 && num <= 34;

    const getField = (pattern: RegExp): string | null => {
      for (const l of lines) {
        const m = pattern.exec(l.trim());
        if (m) return m[1].trim();
      }
      return null;
    };

    const explicitSlug = getField(/^品牌标识[：:]\s*(.+)$/);
    let slug = slugifyBrand(brandId, explicitSlug, originalName);
    if (usedSlugs.has(slug)) slug = `${brandId.toLowerCase()}-${slug}`;
    usedSlugs.add(slug);

    const opYear = getField(/^(?:运营年份（资料记载）|公开记载的开业年份|运营年份)[：:]\s*(.+)$/) || '未知（资料未载明）';
    const rawAffiliateUrl = promotionEligible ? getField(/^推广注册链接[：:]\s*(.+)$/) : null;
    const rawCoupon = promotionEligible ? getField(/^优惠码或邀请码[：:]\s*(.+)$/) : null;
    const cleanedCoupon = rawCoupon && !/^(无|暂无|未提供)$/.test(rawCoupon) ? rawCoupon : null;

    const introMatch = block.match(/〔品牌简介〕\s*\n([\s\S]*?)\n\s*〔套餐价格表〕/);
    const description = introMatch ? introMatch[1].trim().replace(/\s+/g, ' ') : '资料收录档案，详情以官方结算页为准。';

    const clientCondMatch = block.match(/〔客户端与使用条件〕\s*\n([\s\S]*?)(?:\n\s*─{5,}|$)/);
    const clientCondText = clientCondMatch ? clientCondMatch[1].trim() : '';

    const tableMatch = block.match(/〔套餐价格表〕\s*\n([\s\S]*?)\n\s*〔套餐详细介绍〕/);
    const tableLines = tableMatch
      ? tableMatch[1]
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
      : [];
    const dataRows = tableLines.slice(1); // skip header row

    const brandBillingModels = new Set<BillingModel>();

    dataRows.forEach((rowText, idx) => {
      globalRowCounter += 1;
      const cols = rowText.split('｜').map((c) => c.trim());
      const planName = cols[0] || `套餐 ${idx + 1}`;
      const priceText = cols[1] || '';
      const trafficText = cols[2] || '';

      const billingModel = classifyBillingModel(priceText, trafficText);
      brandBillingModels.add(billingModel);

      const initialPayment = parseFirstNumber(priceText);
      const currency = detectCurrency(priceText);
      const { allowance, unit } = parseTrafficAmount(trafficText);
      const resetType = detectResetType(trafficText, billingModel);

      let monthlyPurchasePrice: number | null = null;
      let effectiveMonthlyCost: number | null = null;
      let billingPeriod = '未知';

      if (billingModel === 'MONTHLY') {
        monthlyPurchasePrice = initialPayment;
        effectiveMonthlyCost = initialPayment;
        billingPeriod = '按月';
      } else if (billingModel === 'YEARLY') {
        effectiveMonthlyCost = initialPayment !== null ? Math.round((initialPayment / 12) * 100) / 100 : null;
        billingPeriod = '按年（不可按折算月均单月购买）';
      } else if (billingModel === 'QUARTERLY') {
        effectiveMonthlyCost = initialPayment !== null ? Math.round((initialPayment / 3) * 100) / 100 : null;
        billingPeriod = '按季';
      } else if (billingModel === 'ONE_TIME_TRAFFIC') {
        billingPeriod = '按次一次性';
      } else if (billingModel === 'HYBRID') {
        billingPeriod = '多周期混合（详见原始价格栏）';
      }

      plans.push({
        planId: `${brandId}-P${String(idx + 1).padStart(2, '0')}`,
        brandId,
        brandName: originalName,
        promotionEligible,
        originalPlanName: planName,
        sourceRow: globalRowCounter,
        sourcePriceText: priceText,
        sourceTrafficText: trafficText,
        currency,
        billingModel,
        initialPayment,
        billingPeriod,
        monthlyPurchasePrice,
        effectiveMonthlyCost,
        renewalPrice: null,
        trafficAllowance: allowance,
        trafficUnit: unit,
        trafficWindow: billingModel === 'ONE_TIME_TRAFFIC' ? '一次性总量（不按月刷新）' : trafficText.includes('/月') ? '按月周期' : '以条款为准',
        resetType,
        resetInterval: resetType === 'FIXED_30_DAYS' ? '30天' : resetType === 'NATURAL_MONTH' ? '自然月1日' : null,
        resetAnchor: resetType === 'PURCHASE_DAY' ? '购买日' : null,
        resetTimezone: null,
        carryOver: billingModel === 'ONE_TIME_TRAFFIC' ? '一次性余额留存（受有效期约束）' : '未载明/未知',
        trafficMultiplier: /1\s*倍/.test(block) ? '资料提及1倍（以节点实示为准）' : '未知（需核对节点列表）',
        durationMinutes: null,
        pauseEligibility: 'NOT_APPLICABLE_OR_UNKNOWN',
        expiry: /永久|不限时/.test(rowText) ? '资料标注不限时/永久（需注意长期运营边界）' : '按订阅周期/未知',
        minimumCharge: null,
        deviceLimit: /不限设备|不限制同时|多设备不限/.test(block) ? '资料标注不限设备数（并发/共享规则以条款为准）' : '未知（以官方条款为准）',
        concurrentLimit: '未知（需向服务商确认并发 IP 限制）',
        refundPolicy: '未知（未查得官方公开退款细则）',
        availableStatus: promotionEligible ? 'VERIFIED_BY_HUMAN_2026_12_27' : 'SOURCE_RECORDED_UNVERIFIED_CHECKOUT',
        verifiedAt: '2026-12-27',
        snapshotId,
        evidenceId: `EV-BRAND79-${brandId}`,
      });
    });

    const aliasList: string[] = [];
    const parenMatch = originalName.match(/^(.+?)[（(](.+?)[）)]$/);
    if (parenMatch) {
      aliasList.push(parenMatch[1].trim(), parenMatch[2].trim());
    } else if (originalName.includes(' ')) {
      aliasList.push(...originalName.split(/\s+/).filter(Boolean));
    }

    brands.push({
      brandId,
      originalName,
      aliases: Array.from(new Set(aliasList)),
      slug,
      sourceId: 'SRC-01-BRANDS-79',
      sourceVersion: '2026-12-27',
      promotionEligible,
      promotionOrder: promotionEligible ? num : null,
      affiliateEnabled: promotionEligible && Boolean(rawAffiliateUrl),
      commercialPlacement: promotionEligible,
      affiliateURLRaw: promotionEligible ? rawAffiliateUrl : null,
      affiliateStatus: promotionEligible ? 'VERIFIED_BY_HUMAN' : 'NOT_APPLICABLE',
      couponRaw: promotionEligible ? cleanedCoupon : null,
      couponStatus: promotionEligible && cleanedCoupon ? 'VERIFIED_BY_HUMAN' : 'NOT_APPLICABLE',
      operationYear: opYear,
      description,
      billingModels: Array.from(brandBillingModels),
      planCount: dataRows.length,
      trafficRules: dataRows.some((r) => /不限时|一次性/.test(r))
        ? '含一次性/不限时流量项，另有周期刷新项需逐档核对刷新日与倍率。'
        : '以周期刷新流量为主，具体刷新锚点（购买日/自然月/30天）与节点倍率需在结算页核对。',
      clientConditions: clientCondText ? clientCondText.slice(0, 260).replace(/\s+/g, ' ') : '以第三方通用客户端订阅兼容性及官方说明为准。',
      deviceLimits: /不限设备|不限制同时|多设备不限/.test(block) ? '资料提及不限设备数量（不等同于允许跨户多人共享）' : '资料未明确说明或存在终端限制，购买前须核对。',
      serviceScope: '资料摘录为代理/加速节点服务，具体地区、流媒体与游戏支持未经本站独立实测。',
      refundPolicy: '未知（资料未提供经核实的官方退款条款）',
      renewalPolicy: '未知（购买前请核对自动续费开关与到期停机规则）',
      testEvidence: '未进行独立网络实测（仅保留原始资料价与口径记录）',
      riskStatus: promotionEligible ? '资料与推广入口已由站长人工确认（2026-12-27）；网络速度未经独立实测' : '资料价摘录存档；未核实长期在线承诺',
      disclosure: promotionEligible
        ? '含推广链接，通过链接注册或购买可能为本站带来佣金（站长已于 2026-12-27 人工核验链接与资料有效）。'
        : '属 45 家非推广资料收录组；严禁投放任何推广链接、邀请码或购买引导。',
      reviewDate: '2026-12-27',
      publishPermission: brandId === 'JC-001' || dataRows.length >= 2 ? 'APPROVED_FULL_PROFILE' : 'APPROVED_SUMMARY',
    });
  }

  return { brands, plans };
}

export function importClients(): ClientRecord[] {
  if (!fs.existsSync(CLIENT_RAW_FILE)) {
    throw new Error(`Missing client raw file: ${CLIENT_RAW_FILE}`);
  }
  const raw = fs.readFileSync(CLIENT_RAW_FILE, 'utf-8').replace(/^\uFEFF/, '');
  const sections = raw.split(/(?=^04\.\d{2}｜)/m).filter((s) => /^04\.\d{2}｜/.test(s));
  const clients: ClientRecord[] = [];

  for (const sec of sections) {
    const lines = sec.split(/\r?\n/);
    const get = (prefix: string) => {
      const line = lines.find((l) => l.startsWith(prefix));
      return line ? line.slice(prefix.length).trim() : '';
    };
    const clientId = get('客户端ID：');
    if (!clientId) continue;
    const nameRaw = get('名称/别名：');
    const nameParts = nameRaw.split(/[、/，,]/).map((s) => s.trim()).filter(Boolean);
    const platformsRaw = get('平台范围：');
    const platforms = platformsRaw
      .replace(/（.*?）/g, '')
      .split(/[、，,；;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const officialUrl = get('官方项目/产品入口：');
    const facts = get('功能事实与更新：');
    const focus = get('独立研究方向：');
    const summary = get('Answer-First介绍：');
    const checked = get('资料检查：');

    const qa: Array<{ q: string; a: string }> = [];
    for (let i = 0; i < lines.length; i++) {
      const qm = /^AEO问答[一二三四五][：:]\s*(.+)$/.exec(lines[i]);
      if (qm && lines[i + 1]?.startsWith('答：')) {
        qa.push({ q: qm[1].trim(), a: lines[i + 1].slice(2).trim() });
      }
    }

    const isPaidAppStore = ['shadowrocket', 'stash', 'quantumult-x', 'surge-ios', 'surge-mac'].includes(clientId);
    const licenseOrPrice = isPaidAppStore
      ? '商业付费软件（App Store / 官方商店独立收费，不含机场节点服务；实际价格以商店地区为准）'
      : '开源/免费客户端为主（具体许可证与发行版授权以官方仓库为准，不含节点服务）';

    let core = '以官方说明为准';
    if (/Mihomo|ClashMeta/i.test(facts + focus)) core = 'Mihomo (Clash.Meta)';
    else if (/sing-box/i.test(facts + focus + nameRaw)) core = 'sing-box';
    else if (/Xray|V2Ray|多核心/i.test(facts + focus + nameRaw)) core = 'Xray / 多核心';
    else if (/Surge/i.test(nameRaw)) core = 'Surge 专有内核';

    clients.push({
      clientId,
      name: nameParts[0] || clientId,
      aliases: nameParts.slice(1),
      platforms,
      officialUrl,
      core,
      licenseOrPrice,
      researchFocus: focus,
      summary,
      checkedAt: checked.slice(0, 10) || '2026-12-09',
      maintenanceStatus: '入口已查阅，具体最新版本与签名需安装前在官方页核验',
      serviceCondition: '客户端本身不包含任何网络节点或流量，须配合自有合规订阅/配置使用',
      qa,
    });
  }

  // Ensure standalone Mihomo & sing-box kernel notes are clearly linked in metadata
  return clients;
}

function main() {
  const { brands, plans } = importBrandsAndPlans();
  const clients = importClients();

  // Ensure directories exist
  for (const dir of [
    'data-private/brands',
    'data-private/plans',
    'data-private/history',
    'data-private/normalized',
    'data-private/evidence',
    'src/data/approved',
  ]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Save full private databases
  fs.writeFileSync('data-private/brands/BRAND-DATABASE.json', JSON.stringify(brands, null, 2), 'utf-8');
  fs.writeFileSync('data-private/plans/PLAN-DATABASE.json', JSON.stringify(plans, null, 2), 'utf-8');
  fs.writeFileSync('data-private/normalized/CLIENT-DATABASE.json', JSON.stringify(clients, null, 2), 'utf-8');

  // Price history baseline (NO fabricated historical prices)
  const priceHistory = {
    schemaVersion: '1.0',
    snapshots: [
      {
        snapshotId: 'SNAP-2026-12-27-BASELINE',
        capturedAt: '2026-12-27',
        sourceFile: 'data-private/raw/机场信息汇总_79家_推广34家_非推广45家.txt',
        brandCount: brands.length,
        planCount: plans.length,
        added: plans.length,
        changed: 0,
        removed: 0,
        unknown: 0,
        note: '首期基线快照；因尚无多期真实复查记录，禁止绘制虚构价格趋势曲线。',
      },
    ],
  };
  fs.writeFileSync('data-private/history/PRICE-HISTORY.json', JSON.stringify(priceHistory, null, 2), 'utf-8');

  // Separate Commercial Config Source (Section 28)
  const commercialConfig = {
    schemaVersion: '1.0',
    globalAffiliateDefault: true,
    disclosureStandard: '含推广链接，通过链接注册或购买可能为本站带来佣金。',
    primaryBrandId: 'JC-001',
    entries: brands
      .filter((b) => b.promotionEligible)
      .map((b) => ({
        brandId: b.brandId,
        brandName: b.originalName,
        enabled: Boolean(b.affiliateURLRaw),
        eligible: true,
        displayOrder: b.promotionOrder,
        affiliateURLRaw: b.affiliateURLRaw,
        couponRaw: b.couponRaw,
        couponVerified: Boolean(b.couponRaw),
        verifiedAt: '2026-12-27',
        expiry: null,
        placements: b.brandId === 'JC-001' ? ['home-commercial-band', 'brand-detail-guangsuyun'] : ['brand-directory-promo-group', 'brand-detail-page'],
        disclosure: '含推广链接，通过链接注册或购买可能为本站带来佣金。',
        approval: 'APPROVED_BY_HUMAN',
      })),
  };
  fs.writeFileSync('data-private/brands/COMMERCIAL-CONFIG.json', JSON.stringify(commercialConfig, null, 2), 'utf-8');

  // Public approved slices (Strictly exclude raw private notes; JC-035..JC-079 have ZERO affiliate fields)
  const approvedBrands = brands.map((b) => ({
    brandId: b.brandId,
    originalName: b.originalName,
    aliases: b.aliases,
    slug: b.slug,
    promotionEligible: b.promotionEligible,
    promotionOrder: b.promotionOrder,
    affiliateEnabled: b.promotionEligible && Boolean(b.affiliateURLRaw),
    commercialPlacement: b.commercialPlacement,
    affiliateURLRaw: b.promotionEligible ? b.affiliateURLRaw : null,
    affiliateStatus: b.affiliateStatus,
    couponRaw: b.promotionEligible ? b.couponRaw : null,
    couponStatus: b.couponStatus,
    operationYear: b.operationYear,
    description: b.description,
    billingModels: b.billingModels,
    planCount: b.planCount,
    trafficRules: b.trafficRules,
    clientConditions: b.clientConditions,
    deviceLimits: b.deviceLimits,
    serviceScope: b.serviceScope,
    refundPolicy: b.refundPolicy,
    renewalPolicy: b.renewalPolicy,
    testEvidence: b.testEvidence,
    riskStatus: b.riskStatus,
    disclosure: b.disclosure,
    reviewDate: b.reviewDate,
    publishPermission: b.publishPermission,
  }));

  fs.writeFileSync('src/data/approved/brands.json', JSON.stringify(approvedBrands, null, 2), 'utf-8');
  fs.writeFileSync('src/data/approved/plans.json', JSON.stringify(plans, null, 2), 'utf-8');
  fs.writeFileSync('src/data/approved/clients.json', JSON.stringify(clients, null, 2), 'utf-8');
  fs.writeFileSync('src/data/approved/commercial.json', JSON.stringify(commercialConfig, null, 2), 'utf-8');

  console.log(
    `[data:import] SUCCESS | Brands: ${brands.length} (promo: ${brands.filter((b) => b.promotionEligible).length}, non-promo: ${brands.filter((b) => !b.promotionEligible).length}) | Plans: ${plans.length} | Clients: ${clients.length}`
  );
}

main();
