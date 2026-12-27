import fs from 'node:fs';

function main() {
  const cmd = process.argv[2] || 'import';
  fs.mkdirSync('data-private/serp', { recursive: true });
  fs.mkdirSync('reports', { recursive: true });

  const snapshots = [
    {
      snapshotId: 'SERP-2026-12-27-MY-GOOGLE-ZH-DESKTOP',
      query: '首轮20词批量校准',
      engine: 'google',
      requestedMarket: 'MY',
      observedMarket: 'NOT_CAPTURED',
      language: 'zh-CN',
      device: 'desktop',
      timestamp: '2026-12-27T08:00:00+08:00',
      timezone: 'Asia/Shanghai',
      source: 'planning-phase-disclosure',
      personalization: 'off',
      targetDepth: 10,
      actualCount: 0,
      completeness: 'NOT_RUN',
      failureReason: '本期未接入付费 SERP API，且严格禁止自动绕过搜索引擎验证码或反爬限流；保留合法 CSV/JSON 人工采样导入接口。',
      evidencePath: 'data-private/serp/SERP-SNAPSHOTS.json',
    },
    {
      snapshotId: 'SERP-2026-12-27-CN-BING-ZH-DESKTOP',
      query: '首轮20词批量校准',
      engine: 'bing',
      requestedMarket: 'CN',
      observedMarket: 'NOT_CAPTURED',
      language: 'zh-CN',
      device: 'desktop',
      timestamp: '2026-12-27T08:00:00+08:00',
      timezone: 'Asia/Shanghai',
      source: 'planning-phase-disclosure',
      personalization: 'off',
      targetDepth: 10,
      actualCount: 0,
      completeness: 'NOT_RUN',
      failureReason: 'Bing 中国大陆指定入口本轮未获得可核实排名快照；待站长平台授权或人工采样导入后计算。',
      evidencePath: 'data-private/serp/SERP-SNAPSHOTS.json',
    },
  ];

  const competitors = [
    {
      domain: 'www.leigod.com',
      representativeUrl: 'https://www.leigod.com/help-center/84488',
      focus: '计时加速器暂停条件、赠送时长与有效期规则研究',
      strength: '按小时可暂停模式心智明确',
      unmetGap: '缺少跨品类横向首付对比与不购买判定',
      ourContribution: '公开六项暂停核查清单、将“未知暂停资格”标红并计算真实使用日成本',
    },
    {
      domain: 'www.sixfast.com',
      representativeUrl: 'https://www.sixfast.com/',
      focus: '海外华人回国加速场景与设备覆盖研究',
      strength: '回国应用与游戏双模式定位清晰',
      unmetGap: '对版权区域限制、商店自动续费取消路径缺少中立风险提示',
      ourContribution: '明确不承诺必然访问、不提供绕过方案，配套免费试用与续费取消核查表',
    },
    {
      domain: 'view.jichang.io',
      representativeUrl: 'https://view.jichang.io/rankings',
      focus: '网络性能指标与榜单组织结构研究',
      strength: '榜单形式直观',
      unmetGap: '容易让新手忽视首付门槛、年付折算陷阱与个人使用频率差异',
      ourContribution: '坚持首付优先展示、33/79 可复算计费调查与 45 家非推广隔离',
    },
    {
      domain: 'tizicloud.one',
      representativeUrl: 'https://tizicloud.one/guides/traffic-multiplier-reset/',
      focus: '流量倍率与套餐重置机制科普研究',
      strength: '主题切入垂直',
      unmetGap: '缺少交互式防重复乘倍率计算器与月末/闰年边界日历',
      ourContribution: '内置交互式倍率防误算工具与六类规则重置日历',
    },
    {
      domain: 'jiedianshouce.com',
      representativeUrl: 'https://jiedianshouce.com/articles/traffic-reset-date/',
      focus: '自然月、购买日与固定 30 天周期差异研究',
      strength: '周期概念拆分清晰',
      unmetGap: '未覆盖未知规则禁猜原则及与到期日/扣款日分离提醒',
      ourContribution: '将未知规则设为显式状态并联动退款续费专题',
    },
    {
      domain: 'jichangtui.org',
      representativeUrl: 'https://jichangtui.org/data/clients/',
      focus: '代理客户端资料与版本组织方式研究',
      strength: '多平台目录整理齐全',
      unmetGap: '部分新手容易混淆软件授权费与节点订阅费',
      ourContribution: '明确拆分内核、客户端软件费与机场服务费，计入首期总拥有成本',
    },
  ];

  fs.writeFileSync('data-private/serp/SERP-SNAPSHOTS.json', JSON.stringify(snapshots, null, 2), 'utf-8');
  fs.writeFileSync('data-private/serp/SERP-RESULTS.json', JSON.stringify([], null, 2), 'utf-8');
  fs.writeFileSync('reports/COMPETITORS.json', JSON.stringify(competitors, null, 2), 'utf-8');
  fs.writeFileSync(
    'reports/ALGORITHM-EVENTS.json',
    JSON.stringify({ events: [], note: '尚未上线公开流量，无线上异常事件；不根据相关性推断算法权重。' }, null, 2),
    'utf-8'
  );
  fs.writeFileSync(
    'reports/SEO-EXPERIMENTS.json',
    JSON.stringify(
      [
        {
          experimentId: 'EXP-001',
          status: 'PENDING_LIVE_DATA',
          hypothesis: '在计费对比页将实际首次付款与有效使用日成本同时提前展示，可提升用户停留并降低误解年付折算价的概率。',
          experimentURL: '/tools/billing/',
          controlURL: '/billing/',
          primaryVariable: '首付金额与有效使用日成本首屏并列卡片',
          observationWindow: '上线后连续 28 天（需真实授权站长/分析数据）',
          rollback: '恢复默认表格排序顺序',
          actualResult: 'NOT_RUN（本期未授权公开部署与线上统计接入）',
        },
      ],
      null,
      2
    ),
    'utf-8'
  );

  // Import CSV/JSON templates for weekly operations
  fs.writeFileSync(
    'data-private/serp/import-template.csv',
    'snapshotId,query,engine,requestedMarket,observedMarket,language,device,timestamp,organicPosition,normalizedURL,hostname,title\n',
    'utf-8'
  );

  console.log(`[serp:${cmd}] PASS | Honest NOT_RUN snapshots logged (2 markets) | 6 representative competitor studies saved.`);
}

main();
