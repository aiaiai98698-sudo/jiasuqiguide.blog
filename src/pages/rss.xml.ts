import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';

function escXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const GET: APIRoute = () => {
  const base = SITE_CONFIG.canonicalBase;
  const pubDate = 'Sun, 27 Dec 2026 08:00:00 +0800';

  const items = [
    {
      title: '加速器怎么收费？按小时、包月、年付与按流量计费完整选购指南（S++ 超万字支柱）',
      link: `${base}/billing/`,
      desc: '深度拆解按小时暂停条款、包月与年付首付差、一次性总量边界、刷新日历、节点倍率与跨境结算实务。',
    },
    {
      title: '原创研究一：79 家机场品牌计费方式与购买周期资料研究（33/79 复算）',
      link: `${base}/research/billing-models/`,
      desc: '基于 79 家品牌 560 行原始价格表复算：33/79（41.77%）同时出现 /年 与 /次，开放脱敏 CSV/JSON 下载复核。',
    },
    {
      title: '加速器推荐与消费选购旗舰指南：先判断有没有必要买',
      link: `${base}/recommend/`,
      desc: '覆盖不购买诊断、五大产品类别决策表、八大场景匹配与马来西亚/海外中文用户选购实务。',
    },
    {
      title: '光速云（JC-001）独立深度评测与 7 档套餐核查档案',
      link: `${base}/brands/guangsuyun/`,
      desc: '逐档拆解 7 项套餐首付、4 个月盈亏平衡点、客户端附加费用、同类计费品牌对照与未核验披露。',
    },
    {
      title: '延迟高怎么办：购买加速器前五步原因判断树与物理光速底噪',
      link: `${base}/quality/latency/`,
      desc: '区分帧率掉帧、本地无线、上行拥塞与跨网路由，附中国大陆与马来西亚/海外物理往返理论下限表。',
    },
    {
      title: '机场流量哪天重置：六类刷新机制与可导出 .ics 流量重置日历',
      link: `${base}/traffic/reset/`,
      desc: '分清刷新日、到期日与扣款日，内置支持月末闰年边界与一键导出 .ics 本地日历提醒的工具。',
    },
    {
      title: '视频会议卡顿怎么查：参照 Zoom 官方 KB0083105 带宽与硬件前置条件',
      link: `${base}/scenes/meeting/`,
      desc: '拆解 1080p 3.8 Mbps 上行、i7 四核 CPU、关闭虚拟背景硬前提与会前六步 SOP。',
    },
    {
      title: '真实可单月购买套餐数据库（严格排除年付折算）',
      link: `${base}/plans/monthly/`,
      desc: '从 560 行套餐库中严格筛选真实月付档位，剔除仅年付折算月均的套餐。',
    },
    {
      title: '一次性与不限时流量包数据库（按次计费汇总）',
      link: `${base}/plans/one-time/`,
      desc: '汇总 79 家品牌中全部按次一次性流量包，明确总流量池不按月刷新与有效期边界。',
    },
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escXml(SITE_CONFIG.brandZh)}（${escXml(SITE_CONFIG.brandEn)}）</title>`,
    `    <link>${base}/</link>`,
    `    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />`,
    `    <description>${escXml(SITE_CONFIG.homeSeo.description)}</description>`,
    '    <language>zh-cn</language>',
    `    <lastBuildDate>${pubDate}</lastBuildDate>`,
    ...items.map((it) =>
      [
        '    <item>',
        `      <title>${escXml(it.title)}</title>`,
        `      <link>${it.link}</link>`,
        `      <guid isPermaLink="true">${it.link}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escXml(it.desc)}</description>`,
        '    </item>',
      ].join('\n')
    ),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
