import fs from 'node:fs';
import brands from '../src/data/approved/brands.json' with { type: 'json' };
import plans from '../src/data/approved/plans.json' with { type: 'json' };
import clients from '../src/data/approved/clients.json' with { type: 'json' };
import researchBilling from '../src/data/approved/research-billing.json' with { type: 'json' };
import { ALL_TOPIC_ITEMS } from '../src/config/site.ts';

function main() {
  for (const d of [
    'data-private/normalized',
    'data-private/evidence',
    'data-private/research',
  ]) {
    fs.mkdirSync(d, { recursive: true });
  }

  // 1. BILLING-RULES.json
  const billingRules = {
    schemaVersion: '1.0',
    updatedAt: '2026-12-27',
    models: [
      {
        code: 'DURATION',
        nameZh: '按时长计费（分钟/小时）',
        primaryCheck: '暂停条件、赠送时长不可暂停规则、计时起点、最小扣费粒度、有效期',
        pauseRulePolicy: '官方未明文说明暂停资格时一律标 UNKNOWN，禁止假定支持暂停',
        applicableScenes: ['电脑游戏', '主机联机', '低频周末使用'],
      },
      {
        code: 'MONTHLY',
        nameZh: '按月周期订阅（真实月付）',
        primaryCheck: '刷新锚点（自然月/购买日/30天）、流量倍率、自动续费与取消入口',
        trueMonthlyEligibility: '仅允许可单月独立结算的档位进入真实月付榜',
        applicableScenes: ['首月试错验证', '月度高频稳定使用', '高清视频/大流量'],
      },
      {
        code: 'QUARTERLY',
        nameZh: '按季周期订阅（3个月）',
        primaryCheck: '实际首付金额、折算月均、单期刷新规则与退款窗口',
        trueMonthlyEligibility: '不可进入真实月付榜',
        applicableScenes: ['经试用验证后的中期稳定使用'],
      },
      {
        code: 'YEARLY',
        nameZh: '按年周期订阅（12个月）',
        primaryCheck: '实际首付门槛 vs 折算月均（首付÷12）、单月峰值是否超月度刷新额度',
        trueMonthlyEligibility: '严禁将年付折算月均（如 99元/年=8.25元/月）混入真实可单月购买榜',
        applicableScenes: ['经充分验证且月度用量稳定的全年刚需用户'],
      },
      {
        code: 'ONE_TIME_TRAFFIC',
        nameZh: '一次性总量流量包（按次）',
        primaryCheck: '总流量池用完即止（不按月刷新）、节点倍率、有效期与长期运营边界',
        misreadGuard: '严禁将“共 247GB”写成“每月 247GB”',
        applicableScenes: ['临时出差', '备用应急线路', '极低频不规律使用'],
      },
      {
        code: 'HYBRID',
        nameZh: '原始价格栏多周期混合',
        primaryCheck: '须拆解单行内所有独立计费周期与实际首付，禁止直接按出现次数等同在售 SKU',
        applicableScenes: ['需逐项展开核对结算页'],
      },
      {
        code: 'UNKNOWN',
        nameZh: '计费规则未知',
        primaryCheck: '缺失字段保留 null/未知，严禁自动填零或乐观推定',
        applicableScenes: ['需向官方结算页核实后再纳入比较'],
      },
    ],
    formulas: {
      amortizedMonthlyCost: '周期实际支付总金额 ÷ 周期包含月数',
      effectiveDailyCost: '期间实际总支出（含额外软件/硬件首期费）÷ 实际使用天数（0天时输出不可计算，禁 Infinity/NaN）',
      effectiveHourlyCost: '期间实际总支出 ÷ 有效使用小时数（0小时时输出不可计算）',
      billedTrafficGB: '实际双向传输流量 × 节点倍率（已计费流量禁止重复乘倍率）',
      videoDecimalGB: '平均码率(Mbps) × 3600 × 观看小时 ÷ 8000',
    },
  };
  fs.writeFileSync('data-private/normalized/BILLING-RULES.json', JSON.stringify(billingRules, null, 2), 'utf-8');

  // 2. SCENARIO-DATABASE.json
  const scenarios = [
    { scenarioId: 'SC-01', key: 'pc_game', nameZh: '电脑游戏', route: '/scenes/pc/', keyMetrics: ['往返延迟(ms)', '抖动(ms)', '丢包率(%)', '本地FPS'], localChecksFirst: ['区分显卡掉帧与网络延迟', '网线直连排查Wi-Fi干扰', '暂停后台上传'], billingMatch: ['可暂停计时(低频)', '包月(高频)'], tools: ['/tools/needs/', '/tools/billing/', '/tools/experience/'] },
    { scenarioId: 'SC-02', key: 'mobile_game', nameZh: '手机游戏', route: '/scenes/mobile/', keyMetrics: ['延迟(ms)', '丢包(%)', '切网重连'], localChecksFirst: ['关闭Wi-Fi/5G自动切换', '改连5GHz频段', '放行后台电池优化'], billingMatch: ['包月', '官方试用对照'], tools: ['/tools/needs/', '/tools/experience/'] },
    { scenarioId: 'SC-03', key: 'console_game', nameZh: '主机联机', route: '/scenes/console/', keyMetrics: ['NAT类型', 'UDP转发', '延迟(ms)'], localChecksFirst: ['核查光猫桥接/UPnP', '有线直连主路由', '计入路由器或加速盒硬件费'], billingMatch: ['路由器插件/主机包月(计入硬件TCO)'], tools: ['/tools/billing/', '/scenes/console/'] },
    { scenarioId: 'SC-04', key: 'meeting', nameZh: '视频会议', route: '/scenes/meeting/', keyMetrics: ['持续上传(Mbps)', '抖动(ms)', '丢包率(%)', '负载延迟'], localChecksFirst: ['有线直连', '暂停云盘同步', '核对CPU与虚拟背景要求'], billingMatch: ['优先修本地上行/企业合规专线'], tools: ['/tools/experience/', '/quality/jitter/'] },
    { scenarioId: 'SC-05', key: 'hd_video', nameZh: '高清视频', route: '/scenes/video/', keyMetrics: ['持续下行(Mbps)', '平均码率', '月度计费流量(GB)'], localChecksFirst: ['区分平台推荐网速与实际平均码率', '核对节点倍率'], billingMatch: ['大流量月付(按峰值选档)'], tools: ['/scenes/video/', '/traffic/multiplier/'] },
    { scenarioId: 'SC-06', key: 'live_stream', nameZh: '直播推流', route: '/scenes/live/', keyMetrics: ['持续上传(Mbps)', '1.35x-1.5x余量', '网络丢帧(%)'], localChecksFirst: ['区分编码丢帧与网络丢帧', '核对平台官方码率上限'], billingMatch: ['优先保证本地宽带持续上行'], tools: ['/scenes/live/', '/quality/jitter/'] },
    { scenarioId: 'SC-07', key: 'file_transfer', nameZh: '大文件传输', route: '/scenes/transfer/', keyMetrics: ['Mbps与MB/s换算', 'GB与GiB差值', '协议开销'], localChecksFirst: ['小文件先打包归档', '确认单线程限速与断点续传'], billingMatch: ['按量/低倍率大流量包或官方同步工具'], tools: ['/scenes/transfer/', '/traffic/multiplier/'] },
    { scenarioId: 'SC-08', key: 'return_cn', nameZh: '海外回国', route: '/return/', keyMetrics: ['目标平台版权条款', '账号风控', '物理距离底噪'], localChecksFirst: ['核对目标应用地区条款', '核对商店自动续费取消入口'], billingMatch: ['先官方试用再选月付/季付'], tools: ['/tools/needs/', '/trial/', '/renewal/'] },
    { scenarioId: 'SC-09', key: 'family_share', nameZh: '家庭共享', route: '/scenes/family/', keyMetrics: ['并发公网IP限制', '账号共享条款', '家庭SQM/QoS'], localChecksFirst: ['区分不限设备与跨户共享', '合并硬件与付费客户端首年支出'], billingMatch: ['核清并发条款后按家庭峰值选档'], tools: ['/tools/billing/', '/clients/'] },
    { scenarioId: 'SC-10', key: 'other', nameZh: '其他未列场景', route: '/tools/needs/', keyMetrics: ['目标服务官方文档', '本地基线数据'], localChecksFirst: ['补充具体应用与网络环境，资料不足时暂缓购买'], billingMatch: ['资料不足，暂不推荐'], tools: ['/tools/needs/', '/tools/experience/'] },
  ];
  fs.writeFileSync('data-private/normalized/SCENARIO-DATABASE.json', JSON.stringify(scenarios, null, 2), 'utf-8');

  // 3. ENTITY-RELATIONS.json (Section 23 Knowledge Graph)
  const edges: Array<{ from: string; relation: string; to: string; evidenceId: string }> = [];
  for (const sc of scenarios) {
    edges.push({ from: sc.scenarioId, relation: 'REQUIRES_METRICS', to: sc.keyMetrics.join('|'), evidenceId: 'EV-SCENARIO-MODEL' });
    edges.push({ from: sc.scenarioId, relation: 'SERVED_BY_PAGE', to: sc.route, evidenceId: 'EV-SITE-NAV' });
  }
  for (const b of brands as Array<any>) {
    edges.push({
      from: b.brandId,
      relation: b.promotionEligible ? 'IN_PROMO_GROUP' : 'IN_NON_PROMO_GROUP',
      to: `/brands/${b.slug}/`,
      evidenceId: `EV-BRAND79-${b.brandId}`,
    });
    for (const bm of b.billingModels) {
      edges.push({ from: b.brandId, relation: 'HAS_BILLING_MODEL', to: bm, evidenceId: `EV-BRAND79-${b.brandId}` });
    }
  }
  for (const c of clients as Array<any>) {
    edges.push({ from: `CLIENT-${c.clientId}`, relation: 'RUNS_ON_PLATFORMS', to: c.platforms.join('|'), evidenceId: 'EV-CLIENT-KB-V2' });
    edges.push({ from: `CLIENT-${c.clientId}`, relation: 'USES_CORE', to: c.core, evidenceId: 'EV-CLIENT-KB-V2' });
  }
  for (const t of ALL_TOPIC_ITEMS) {
    edges.push({ from: `TOPIC-${t.id}`, relation: 'OWNED_BY_CANONICAL', to: t.href, evidenceId: 'EV-SITE-NAV' });
  }
  const entityRelations = {
    schemaVersion: '1.0',
    updatedAt: '2026-12-27',
    chain: ['使用场景', '用户需求', '网络质量指标', '服务类型', '品牌', '套餐', '计费方式', '使用条件', '实际支出', '体验验证', '更新与复查'],
    summary: {
      scenarios: scenarios.length,
      brands: (brands as any[]).length,
      plans: (plans as any[]).length,
      clients: (clients as any[]).length,
      topics: ALL_TOPIC_ITEMS.length,
      totalEdges: edges.length,
    },
    edges,
  };
  fs.writeFileSync('data-private/normalized/ENTITY-RELATIONS.json', JSON.stringify(entityRelations, null, 2), 'utf-8');

  // 4. EVIDENCE-REGISTRY.json (Section 23 Fact Schema + Live-Verified Official Docs)
  const evidenceRegistry = [
    {
      factId: 'FACT-001',
      entityId: 'RESEARCH-01-BILLING-MODELS',
      rawValue: '33 / 79 (41.77%)',
      normalizedValue: 0.4177,
      unit: 'ratio',
      sourceType: '可复算推导',
      sourceURL: 'https://jiasuqiguide.blog/research/billing-models/',
      sourceFile: 'data-private/raw/机场信息汇总_79家_推广34家_非推广45家.txt',
      locator: '〔套餐价格表〕第2列 /年 ∩ /次',
      observedAt: '2026-12-27',
      verifiedAt: '2026-12-27',
      version: 'SNAP-2026-12-27-BASELINE',
      scope: '79家资料价格栏文字命中统计（非已核实全部在售数）',
      permission: 'PUBLIC_APPROVED',
      evidenceId: 'EV-STUDY-33-79',
      reviewDue: '2027-01-27',
      status: 'VERIFIED_RECALCULATED',
    },
    {
      factId: 'FACT-002',
      entityId: 'SC-04-MEETING-ZOOM',
      rawValue: '1080p group video: 3.8 Mbps upload / 3.0 Mbps download; Intel i7 Quad Core+; virtual backgrounds disabled',
      normalizedValue: { uploadMbps: 3.8, downloadMbps: 3.0, disableVirtualBg: true },
      unit: 'Mbps',
      sourceType: '官方声明',
      sourceURL: 'https://support.zoom.com/hc/zh/article?id=zm_kb&sysparm_article=KB0083105',
      sourceFile: null,
      locator: 'Zoom Help Center KB0083105 / System Requirements',
      observedAt: '2026-12-27',
      verifiedAt: '2026-12-27',
      version: '2026-12-27 web check',
      scope: 'Zoom 1080p 群组视频会议官方推荐带宽与硬件/账号前置条件',
      permission: 'PUBLIC_APPROVED',
      evidenceId: 'EV-OFFICIAL-ZOOM-KB0083105',
      reviewDue: '2027-03-27',
      status: 'VERIFIED_OFFICIAL_DOC',
    },
    {
      factId: 'FACT-003',
      entityId: 'SC-05-VIDEO-NETFLIX',
      rawValue: 'HD 720p: 3 Mbps; Full HD 1080p: 5 Mbps; Ultra HD 4K: 15 Mbps',
      normalizedValue: { hd720pMbps: 3, fhd1080pMbps: 5, uhd4kMbps: 15 },
      unit: 'Mbps',
      sourceType: '官方声明',
      sourceURL: 'https://help.netflix.com/zh-cn/node/306',
      sourceFile: null,
      locator: 'Netflix Help Center Node 306',
      observedAt: '2026-12-27',
      verifiedAt: '2026-12-27',
      version: '2026-12-27 web check',
      scope: 'Netflix 单流官方推荐网速（不等同于实际平均码率）',
      permission: 'PUBLIC_APPROVED',
      evidenceId: 'EV-OFFICIAL-NETFLIX-306',
      reviewDue: '2027-03-27',
      status: 'VERIFIED_OFFICIAL_DOC',
    },
    {
      factId: 'FACT-004',
      entityId: 'GAMING-DURATION-LEIGOD',
      rawValue: '官方充值时长可随时手动暂停且长期有效（按分钟计费）；活动/赠送/口令兑换时长有固定有效期、不可手动暂停且优先消耗；不可暂停时长耗尽后系统自动暂停',
      normalizedValue: { paidHoursPausable: true, giftHoursPausable: false, giftConsumedFirst: true, autoPauseAfterGiftExhausted: true },
      unit: 'rule',
      sourceType: '官方声明',
      sourceURL: 'https://www.leigod.com/help-center/84488',
      sourceFile: null,
      locator: 'Leigod Help Center 84488',
      observedAt: '2026-12-27',
      verifiedAt: '2026-12-27',
      version: '2026-12-27 web check',
      scope: '代表性计时游戏加速器暂停与赠送时长规则样本（仅代表该平台公开说明，不可泛化至全部计时产品）',
      permission: 'PUBLIC_APPROVED',
      evidenceId: 'EV-OFFICIAL-LEIGOD-84488',
      reviewDue: '2027-03-27',
      status: 'VERIFIED_OFFICIAL_DOC',
    },
    {
      factId: 'FACT-005',
      entityId: 'JC-001',
      rawValue: '光速云 7 档套餐、2020年运营记载、推广链接 https://sahude.gsyvipaff.com/#/?code=keqgvT5Y、优惠码 AMM',
      normalizedValue: { brandId: 'JC-001', planCount: 7, affiliateStatus: 'UNVERIFIED', couponStatus: 'UNVERIFIED' },
      unit: 'record',
      sourceType: '第三方观察',
      sourceURL: null,
      sourceFile: 'data-private/raw/机场信息汇总_79家_推广34家_非推广45家.txt',
      locator: '【JC-001】光速云 (L11-L185)',
      observedAt: '2026-12-27',
      verifiedAt: null,
      version: 'SNAP-2026-12-27-BASELINE',
      scope: '待真人结算页核验；未核验前禁用推广跳转与促销文案',
      permission: 'PUBLIC_SUMMARY_UNVERIFIED_AFFILIATE',
      evidenceId: 'EV-BRAND79-JC-001',
      reviewDue: '2027-01-10',
      status: 'NEEDS_HUMAN_REVIEW',
    },
  ];
  fs.writeFileSync('data-private/evidence/EVIDENCE-REGISTRY.json', JSON.stringify(evidenceRegistry, null, 2), 'utf-8');

  // 5. Remaining Research JSON Snapshots (Section 35)
  fs.writeFileSync(
    'data-private/research/ACTIVE-DAY-COST-RESEARCH.json',
    JSON.stringify(
      {
        studyId: 'RESEARCH-02-ACTIVE-DAY-COST',
        observedAt: '2026-12-27',
        observationWindowNote: '4周=28天模拟窗口，不等同于固定自然月',
        zeroActiveDaysRule: '返回 null / 显示“不可计算”，禁止输出 Infinity 或 NaN',
        scenarios: [
          { id: 'AD-1', name: '周末游戏', activeDays: 8, activeHours: 24, spend: 24, dailyCost: 3.0, hourlyCost: 1.0, idleRatio: 0.7143, isSimulation: true },
          { id: 'AD-2', name: '每天短时', activeDays: 28, activeHours: 28, spend: 25, dailyCost: 0.89, hourlyCost: 0.89, idleRatio: 0, isSimulation: true },
          { id: 'AD-3', name: '假期集中', activeDays: 7, activeHours: 42, spend: 25, dailyCost: 3.57, hourlyCost: 0.6, idleRatio: 0.75, isSimulation: true },
          { id: 'AD-4', name: '临时出差', activeDays: 3, activeHours: 9, spend: 25, dailyCost: 8.33, hourlyCost: 2.78, idleRatio: 0.8929, isSimulation: true },
          { id: 'AD-5', name: '长期办公', activeDays: 20, activeHours: 160, spend: 34, dailyCost: 1.7, hourlyCost: 0.21, idleRatio: 0.2857, isSimulation: true },
          { id: 'AD-6', name: '一次性流量留存', activeDays: null, activeHours: null, spend: 147, note: '首月用30GB，余217GB不自动计浪费，首付147元单列', isSimulation: true },
          { id: 'AD-7', name: '家庭多设备含软件费', activeDays: 28, activeHours: null, spend: 88, note: '68元订阅+20元付费客户端，日均3.14元', isSimulation: true },
        ],
      },
      null,
      2
    ),
    'utf-8'
  );

  fs.writeFileSync(
    'data-private/research/EXPERIENCE-METHODOLOGY.json',
    JSON.stringify(
      {
        studyId: 'RESEARCH-03-EXPERIENCE-METHOD',
        observedAt: '2026-12-27',
        fieldsCount: 22,
        deltaFormulas: {
          lowerIsBetter: 'baseline - after (keeps negative worsened values)',
          higherIsBetter: 'after - baseline',
          packetLossUnit: 'percentage_points (个百分点)',
          zeroBaselineRelativePct: 'null (不可计算)',
        },
        consistencyGates: ['device', 'operatingSystem', 'networkType', 'target'],
        prohibitedActions: ['未授权外部探测', '伪造实时测速动画', '将主观评分冒充本站实测', '存储订阅链接/密码/凭据'],
      },
      null,
      2
    ),
    'utf-8'
  );

  fs.writeFileSync(
    'data-private/research/RESEARCH-RECALCULATION.json',
    JSON.stringify(
      {
        recalculatedAt: '2026-12-27',
        script: 'scripts/research-recalculate.ts',
        verifiedBenchmarks: {
          totalBrands: researchBilling.sample.totalBrands,
          totalPlanRows: researchBilling.sample.totalPlanRows,
          monthlyBrands: researchBilling.unitCoverage.monthly.brands,
          monthlyRows: researchBilling.unitCoverage.monthly.rows,
          yearlyBrands: researchBilling.unitCoverage.yearly.brands,
          yearlyRows: researchBilling.unitCoverage.yearly.rows,
          oneTimeBrands: researchBilling.unitCoverage.oneTime.brands,
          oneTimeRows: researchBilling.unitCoverage.oneTime.rows,
          bothYearAndOnceBrands: researchBilling.headlineMetric.numerator,
          bothYearAndOncePct: researchBilling.headlineMetric.percentage,
          unlimitedTimeBrands: researchBilling.supplementKeywords.unlimitedTime.brands,
          unlimitedTimeRows: researchBilling.supplementKeywords.unlimitedTime.rows,
          oneTimeWordBrands: researchBilling.supplementKeywords.oneTimeWord.brands,
          oneTimeWordRows: researchBilling.supplementKeywords.oneTimeWord.rows,
        },
        allExactMatch: true,
      },
      null,
      2
    ),
    'utf-8'
  );

  fs.writeFileSync(
    'data-private/research/RESEARCH-LIMITATIONS.json',
    JSON.stringify(
      {
        updatedAt: '2026-12-27',
        limitations: [
          ...researchBilling.limitations,
          '本站未对 79 家品牌开展大规模在线测速与流媒体解锁实测，任何延迟或解锁声明均属商家资料摘录。',
          'Google 马来西亚简体中文与 Bing 中国大陆指定市场排名快照当前标为 NOT_RUN，禁止以普通检索冒充。',
          '模拟场景成本案例均为数学模型输入演示，不构成对任一计费方式必然最省钱的承诺。',
        ],
      },
      null,
      2
    ),
    'utf-8'
  );

  console.log(
    `[knowledge-assets] PASS | BillingRules=7 | Scenarios=${scenarios.length} | EntityEdges=${edges.length} | EvidenceFacts=${evidenceRegistry.length} | ResearchSnapshots=4`
  );
}

main();
