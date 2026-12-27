import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';
import researchBilling from '../data/approved/research-billing.json';

export const GET: APIRoute = () => {
  const base = SITE_CONFIG.canonicalBase;
  const content = [
    `# ${SITE_CONFIG.brandZh} (${SITE_CONFIG.brandEn})`,
    '',
    `> 独立中文网络加速消费指南、计费机制研究与体验验证工具网站（${base}/）。核心原则：先判断有没有必要买、再拆解收费与首付规则、最后同条件验证前后体验；商业推广与客观研究严格隔离。`,
    '',
    '## 核心定位与事实边界',
    `- 规范域名：${base}/`,
    `- 基线日期：${SITE_CONFIG.researchBaselineDate}`,
    '- 允许得出“暂时不需要购买”“优先排查本地网络”“不同产品不可直接比较”“资料不足”等非购买结论。',
    '- 79 家机场品牌严格隔离为 34 家推广资料组（JC-001 至 JC-034，核验前链接禁用）与 45 家非推广资料收录组（JC-035 至 JC-079，零推广链接、零优惠码、零购买引导）。',
    '- 禁止把“年付折算月均”混入真实月付榜；禁止把“一次性共 247 GB”写成“每月 247 GB”；未核实条款与测速保持未知。',
    '',
    '## 旗舰支柱与核心专题',
    `- [加速器怎么收费（S++ 超万字超级旗舰）](${base}/billing/): 完整拆解按小时暂停、包月/年付首付与折算、一次性总量、刷新日历、节点倍率与跨境结算。`,
    `- [加速器推荐与消费选购旗舰指南](${base}/recommend/): 需求分类、不购买诊断、五大产品类别决策表及马来西亚/海外中文选购要点。`,
    `- [游戏加速器选购与暂停条款指南](${base}/gaming/): 含雷神帮助中心 84488 公开暂停与赠送时长规则核对。`,
    `- [视频会议卡顿与带宽排查](${base}/scenes/meeting/): 参照 Zoom 官方 KB0083105 带宽、CPU 与虚拟背景前置条件。`,
    `- [延迟高怎么办：判断树与光速物理底噪](${base}/quality/latency/): 含中国大陆与马来西亚/海外宽带物理往返理论下限。`,
    `- [流量哪天重置与 .ics 日历工具](${base}/traffic/reset/): 六类刷新机制、月末闰年边界与本地日历提醒导出。`,
    '',
    '## 可复算原创研究与开放数据',
    `- [原创研究一：79 家机场品牌计费方式调查（${researchBilling.headlineMetric.displayFraction}，${researchBilling.headlineMetric.percentage}%）](${base}/research/billing-models/): 价格栏含 /月 71 家 345 行、/年 55 家 126 行、/次 42 家 136 行，同时含 /年 与 /次 为 33/79。`,
    `- [开放复算数据 CSV](${base}/data/billing-study-33-79.csv)`,
    `- [开放复算数据 JSON](${base}/data/billing-study-33-79.json)`,
    `- [原创研究二：使用频率与有效支出成本模型](${base}/research/active-day-cost/)`,
    `- [原创研究三：22 字段体验前后对照方法](${base}/research/experience-method/)`,
    '',
    '## 独立交互工具与结构化数据库',
    `- [网络加速需求自测](${base}/tools/needs/)`,
    `- [计费对比计算器（支持 79 家 560 套餐导入与链接分享）](${base}/tools/billing/)`,
    `- [本地体验前后记录工具](${base}/tools/experience/)`,
    `- [79 家机场品牌资料库](${base}/brands/)`,
    `- [光速云（JC-001）独立深度评测档案](${base}/brands/guangsuyun/)`,
    `- [560 条套餐价格库](${base}/plans/) · [真实月付筛选](${base}/plans/monthly/) · [一次性流量包汇总](${base}/plans/one-time/)`,
    `- [客户端选择（28 份档案与六大平台三级页）](${base}/clients/)`,
    '',
    '## 治理与站点地图',
    `- [研究方法](${base}/methodology/) · [资料来源](${base}/sources/) · [推广披露](${base}/disclosure/) · [隐私说明](${base}/privacy/) · [XML 网站地图](${base}/sitemap.xml) · [RSS 订阅](${base}/rss.xml)`,
    '',
  ].join('\n');

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
