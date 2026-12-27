import fs from 'node:fs';
import { ALL_TOPIC_ITEMS } from '../src/config/site.ts';

function main() {
  const cmd = process.argv[2] || 'matrix';
  fs.mkdirSync('reports', { recursive: true });

  const matrix = ALL_TOPIC_ITEMS.map((t) => ({
    pageId: t.id,
    siteId: 'jiasuqiguide.blog',
    canonicalURL: `https://jiasuqiguide.blog${t.href}`,
    group: t.groupLabel,
    position: Number(t.code),
    displayName: t.label,
    primaryKeyword: t.primaryKeyword,
    priority: t.priority,
    contentLevel: t.level,
    crossSiteOwnership: 'jiasuqiguide.blog（消费判断、计费机制与体验验证归属）',
    reviewDate: '2026-12-27',
    publishStatus: 'READY_FOR_HUMAN_REVIEW',
    indexPermission: true,
    sitemapEligibility: true,
  }));

  const siteRegistry = [
    {
      site: 'airporttop.com',
      brandZh: '机场排行（规划）',
      brandEn: 'AirportTop',
      role: '机场排行榜及多维评价（已有规划，未取得真实线上工程）',
      oneSentenceAnswer: '按公开评分规则对比主流机场的综合排序与多维表现',
      primarySections: ['综合榜单', '多维评分口径', '品牌档案对比'],
      verifiableDeliverable: '明确排序标准、剔除推广权重与可复核的多维评分记录',
      spokenSpellingNote: 'Airport 面向英文读者易联想航空出行，面向中文读者需配中文副标题并标明“机场代理服务”语境',
      namingGuardrails: ['Top/Ranking 必须公开排序规则，避免与商业推广位混排', '仅整理资料时标注“品牌档案”，不得冒称独立实验室实测'],
      auditStatus: 'NOT_RUN',
    },
    {
      site: 'jichangchoice.com',
      brandZh: '机场甄选（规划）',
      brandEn: 'JichangChoice',
      role: '机场购买条件及预算筛选（已有规划，未取得真实线上工程）',
      oneSentenceAnswer: '按首付预算、流量周期与购买门槛筛选匹配套餐',
      primarySections: ['首付预算筛选', '月付/年付条件对比', '历史价格变更记录'],
      verifiableDeliverable: '实付金额、续费条款、价格来源与核验日期',
      spokenSpellingNote: 'Jichang 为中文拼音，适合中文圈精准识别；Choice 偏筛选决策，建议配中文副标题明确“条件与预算筛选”',
      namingGuardrails: ['年付折算月均不得写成支持单月购买', '具备多期时间点快照后方可使用 Tracker 口径'],
      auditStatus: 'NOT_RUN',
    },
    {
      site: 'clashroutenode.com',
      brandZh: 'Clash 路由与节点（规划）',
      brandEn: 'ClashRouteNode',
      role: 'Clash节点、订阅、路由及相关技术（已有规划，未取得真实线上工程）',
      oneSentenceAnswer: '讲解 Clash/Mihomo 规则分流、节点路由策略与订阅配置原理',
      primarySections: ['分流规则', '订阅与节点结构', '路由与内核技术'],
      verifiableDeliverable: '可复现规则片段、内核版本对照与配置验证记录',
      spokenSpellingNote: '包含三词组合较长，口述拼写成本略高；站点定位需突出规则与路由技术',
      namingGuardrails: ['Clash 为具体开源软件项目名，站内须明确非官方站点，避免读者误认'],
      auditStatus: 'NOT_RUN',
    },
    {
      site: 'tizirecommend.com',
      brandZh: '梯子精选与迁移（规划）',
      brandEn: 'TiziRecommend',
      role: '梯子推荐、跨设备使用与迁移（已有规划，未取得真实线上工程）',
      oneSentenceAnswer: '帮中文用户完成跨设备选型、多端同步与服务平滑迁移',
      primarySections: ['场景精选（Picks）', '跨设备迁移指南', '多端方案对比'],
      verifiableDeliverable: '入选条件、适用人群、限制说明与迁移核对清单',
      spokenSpellingNote: 'Tizi 面向中文口语直觉强；Recommend 为动词，站内栏目名建议用“精选（Picks）”或“方案（Recommendations）”',
      namingGuardrails: ['推广位单独标注佣金关系，不与编辑精选条件混为一谈'],
      auditStatus: 'NOT_RUN',
    },
    {
      site: 'jiasuqiclash.com',
      brandZh: '代理软件与排障（规划）',
      brandEn: 'JiasuqiClash',
      role: '代理软件、应用设置与软件级排障（已有规划，未取得真实线上工程）',
      oneSentenceAnswer: '按系统与报错现象解决代理客户端安装、订阅更新超时与本地设置故障',
      primarySections: ['客户端初始设置', '订阅超时与报错排查', '版本兼容性说明'],
      verifiableDeliverable: '可复现环境、具体报错信息、核对步骤与验证结果',
      spokenSpellingNote: '拼音+项目名组合，须在页头及页脚显式声明与 Clash 开源团队无官方隶属关系',
      namingGuardrails: ['严禁提供破解版或无授权软件镜像，只链接官方发行仓库'],
      auditStatus: 'NOT_RUN',
    },
    {
      site: 'jiasuqiguide.blog',
      brandZh: '加速器指南',
      brandEn: 'AccelGuide',
      role: '加速器消费指南、场景判断、计费机制与购买前后体验验证（本期工程实施主体）',
      oneSentenceAnswer: '先判断有没有必要买加速器，再按使用场景、频率与真实首付核对计费规则与使用前后体验差异',
      primarySections: ['选购指南（8专题）', '使用场景（8专题）', '体验排查（8专题）', '三大独立工具与原创计费研究'],
      verifiableDeliverable: '79家品牌560条原始套餐库、33/79可复算计费研究、需求自测/首付试算/体验记录工具与六类事实分级',
      spokenSpellingNote: '英文名 AccelGuide 简洁易拼且避开 Airport 航空歧义；中文名“加速器指南”一眼看懂主题，域名 jiasuqiguide.blog 与站点定位一致',
      namingGuardrails: ['允许得出“不购买/先排查本地网络”结论', '未实测品牌严格标注资料摘录与品牌档案', '45家非推广品牌零推广入口、零佣金链接'],
      auditStatus: 'ACTIVE_BASELINE',
    },
  ];

  const keywordOwnership = [
    {
      intentId: 'INT-01',
      existingSite: 'airporttop.com（规划）',
      existingURL: 'NOT_RUN',
      candidateSite: 'jiasuqiguide.blog',
      candidateURL: '/recommend/',
      userTask: '新用户判断有没有必要买加速器及按场景分流产品类别',
      differenceEvidence: '本站以“允许不购买”和场景需求自测为核心，不做主观综合排行',
      collisionRisk: 'LOW',
      decision: 'OWN_BY_JIASUQIGUIDE',
      reviewDate: '2026-12-27',
    },
    {
      intentId: 'INT-02',
      existingSite: 'jichangchoice.com（规划）',
      existingURL: 'NOT_RUN',
      candidateSite: 'jiasuqiguide.blog',
      candidateURL: '/billing/',
      userTask: '拆解按小时暂停、包月、年付首付与一次性流量计费机制',
      differenceEvidence: '万字原创计费机制研究与 33/79 数据复算，不重复单纯条件筛选页',
      collisionRisk: 'LOW',
      decision: 'OWN_BY_JIASUQIGUIDE',
      reviewDate: '2026-12-27',
    },
    {
      intentId: 'INT-03',
      existingSite: 'jiasuqiclash.com（规划）',
      existingURL: 'NOT_RUN',
      candidateSite: 'jiasuqiguide.blog',
      candidateURL: '/clients/',
      userTask: '对比客户端软件额外授权费用与购买门槛',
      differenceEvidence: '聚焦软件费用与服务边界，不承担完整代理规则与内核级排障教程',
      collisionRisk: 'LOW',
      decision: 'OWN_BY_JIASUQIGUIDE',
      reviewDate: '2026-12-27',
    },
  ];

  const upgradeQueue = [
    {
      taskId: 'UPG-P0-01',
      pageId: 'JC-001',
      issue: '光速云原始推广链接与优惠码 AMM 尚未人工核验实时结算页',
      reason: '未核验前禁止启用直接购买转化与促销文案',
      priority: 'P0',
      evidence: 'EV-BRAND79-JC-001',
      affectedEntities: ['JC-001', '/brands/guangsuyun/', '/'],
      recommendedAction: '真人核对结算页价格、优惠码适用范围与退款政策后更新 commercial.json',
      requiredData: '实时结算页核验记录与日期',
      acceptance: '优惠状态与链接可访问性由人工确认并签字',
      owner: '站长/人工审核',
      reviewDate: '2026-12-27',
      rollback: '将 commercial.json 中 enabled 保持 false',
    },
    {
      taskId: 'UPG-P1-01',
      pageId: 'SERP-MY-CN',
      issue: 'Google 马来西亚简体中文与 Bing 中国大陆首轮 20 词排名快照缺失',
      reason: '本期未接入付费 API 且禁止自动绕过搜索引擎验证',
      priority: 'P1',
      evidence: 'SERP-2026-12-27-MY-GOOGLE-ZH-DESKTOP',
      affectedEntities: ['SERP-SNAPSHOTS', 'KEYWORD-MASTER'],
      recommendedAction: '通过授权站长平台或合规人工采样按模板导入 data-private/serp/import-template.csv',
      requiredData: '完整 Top 10 规范快照',
      acceptance: '两期同条件快照齐全后运行 npm run serp:diff',
      owner: 'SEO研究负责人',
      reviewDate: '2026-12-27',
      rollback: '保持 NOT_RUN 标注不虚构',
    },
    {
      taskId: 'UPG-P1-02',
      pageId: 'A8',
      issue: '79 家品牌官方退款政策与精确流量重置时区大量为未知',
      reason: '原始资料未完整载明各品牌售后条款',
      priority: 'P1',
      evidence: 'DATA-AUDIT.md',
      affectedEntities: ['BRAND-DATABASE', 'PLAN-DATABASE', '/renewal/'],
      recommendedAction: '分批查核重点品牌官网条款页并写入带日期证据的新版本快照',
      requiredData: '品牌官方条款页原文与抓取日期',
      acceptance: '每条补齐字段均绑定 evidenceId 与 verifiedAt',
      owner: '内容核验员',
      reviewDate: '2026-12-27',
      rollback: '保留未知标记',
    },
  ];

  fs.writeFileSync('reports/PAGE-KEYWORD-MATRIX.json', JSON.stringify(matrix, null, 2), 'utf-8');
  fs.writeFileSync('reports/SITE-REGISTRY.json', JSON.stringify(siteRegistry, null, 2), 'utf-8');
  fs.writeFileSync('reports/KEYWORD-OWNERSHIP.json', JSON.stringify(keywordOwnership, null, 2), 'utf-8');
  fs.writeFileSync(
    'reports/CROSS-SITE-AUDIT.json',
    JSON.stringify(
      {
        status: 'NOT_RUN_NO_OTHER_SITE_CORPUS',
        note: '其他 5 个规划站点尚未提供真实线上正文语料，故跨站正文哈希与 TF-IDF 查重如实标为 NOT_RUN；已完成意图边界与 URL 归属登记。',
        reviewedAt: '2026-12-27',
      },
      null,
      2
    ),
    'utf-8'
  );
  fs.writeFileSync('reports/PAGE-UPGRADE-QUEUE.json', JSON.stringify(upgradeQueue, null, 2), 'utf-8');
  fs.writeFileSync(
    'reports/CONTENT-GAP-REPORT.json',
    JSON.stringify(
      {
        checkedAt: '2026-12-27',
        gaps: upgradeQueue.map((u) => ({ taskId: u.taskId, priority: u.priority, issue: u.issue, action: u.recommendedAction })),
      },
      null,
      2
    ),
    'utf-8'
  );

  console.log(`[pages:${cmd}] PASS | 24 topics matrix, site registry, keyword ownership, cross-site audit & upgrade queue written.`);
}

main();
