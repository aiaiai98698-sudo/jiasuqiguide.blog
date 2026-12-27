export type ScenarioKey =
  | 'pc_game'
  | 'mobile_game'
  | 'console_game'
  | 'meeting'
  | 'hd_video'
  | 'live_stream'
  | 'file_transfer'
  | 'return_cn'
  | 'family_share'
  | 'other';

export type IssueKey =
  | 'high_latency'
  | 'sudden_stutter'
  | 'packet_loss'
  | 'quality_drop'
  | 'low_upload'
  | 'cannot_connect'
  | 'peak_only'
  | 'no_issue_prebuy';

export type NeedsVerdictCode =
  | 'NO_NEED_NOW'
  | 'CHECK_LOCAL_FIRST'
  | 'VERIFY_TARGET_FIRST'
  | 'CONSIDER_TRIAL'
  | 'NOT_DIRECTLY_COMPARABLE'
  | 'INSUFFICIENT_DATA';

export interface NeedsAssessmentInput {
  scenario: ScenarioKey;
  issue: IssueKey;
  weeklyDays: number;
  hoursPerSession: number;
  weekendOnly: boolean;
  needContinuous: boolean;
  needPause: boolean;
  multiDevice: boolean;
  networkEnv: 'fiber_wired' | 'home_wifi' | 'campus_or_office' | 'mobile_4g5g' | 'overseas' | 'unknown';
  hasMeasuredBaseline: boolean;
  budgetYuan: number | null;
}

export interface NeedsAssessmentResult {
  verdictCode: NeedsVerdictCode;
  verdictTitle: string;
  verdictSummary: string;
  priorityChecks: string[];
  suitableCategories: string[];
  unsuitableCategories: string[];
  suggestTrialFirst: boolean;
  recommendedBillingDirections: string[];
  evidenceToVerify: string[];
  relatedArticles: Array<{ title: string; href: string }>;
  nextTool: { title: string; href: string };
  ruleTrace: string[];
}

export function evaluateNeeds(input: NeedsAssessmentInput): NeedsAssessmentResult {
  const trace: string[] = [];

  // Rule 1: No actual problem, just browsing to pre-buy
  if (input.issue === 'no_issue_prebuy') {
    trace.push('触发规则 R1：当前并无明确网络故障或连接阻碍，不应强行推荐立即购买。');
    return {
      verdictCode: 'NO_NEED_NOW',
      verdictTitle: '暂时不需要购买',
      verdictSummary: '您目前没有明确的网络延迟、丢包或访问障碍。建议先在常用时段记录基线数据，确认存在真实瓶颈后再评估是否付费。',
      priorityChecks: [
        '在常规使用时段用现有网络直接测试目标服务，保留延迟与速率记录',
        '确认是否真的存在跨区联机、海外回国或特定办公应用需求',
        '如仅为偶尔应急准备，可先了解一次性不限时流量或可暂停按小时计费机制，不必急于签年付',
      ],
      suitableCategories: ['暂不购买任何付费加速服务', '优先使用现有网络并建立体验基线'],
      unsuitableCategories: ['长期包年订阅', '未经试用的高首付套餐'],
      suggestTrialFirst: false,
      recommendedBillingDirections: ['无需立即消费；若后续确有偶尔需求，优先研究可暂停计时或按次流量'],
      evidenceToVerify: ['个人日常时段的真实基线体验记录'],
      relatedArticles: [
        { title: '加速器推荐与不购买判定清单', href: '/recommend/' },
        { title: '如何科学做网络测速与基线记录', href: '/quality/speed/' },
        { title: '加速器怎么收费：全计费模型详解', href: '/billing/' },
      ],
      nextTool: { title: '先用体验记录工具建立基线', href: '/tools/experience/' },
      ruleTrace: trace,
    };
  }

  // Rule 2: Unknown environment and no baseline measurement for 'other'
  if (input.scenario === 'other' && input.networkEnv === 'unknown' && !input.hasMeasuredBaseline) {
    trace.push('触发规则 R2：使用场景为其他、网络环境未知且无任何基线数据，资料不足。');
    return {
      verdictCode: 'INSUFFICIENT_DATA',
      verdictTitle: '资料不足，暂时无法判断',
      verdictSummary: '目前缺少具体目标服务、所在网络环境及基本现象记录，无法区分是本地设备问题、运营商线路问题还是目标服务限制。',
      priorityChecks: [
        '明确要使用的具体软件或网站名称以及服务器所在区域',
        '记录当前使用设备、接入方式（有线/Wi-Fi/蜂窝）及异常发生时段',
        '完成一次基础测速或现象记录后再进行计费方案评估',
      ],
      suitableCategories: ['待补充目标服务后再匹配产品类别'],
      unsuitableCategories: ['盲目购买任意付费套餐'],
      suggestTrialFirst: false,
      recommendedBillingDirections: ['待明确使用频率与目标类别后再选择计费模式'],
      evidenceToVerify: ['目标服务官方文档对网络的要求', '本地网络基线测试结果'],
      relatedArticles: [
        { title: '加速器和 VPN、代理软件的区别', href: '/vpn-vs-accelerator/' },
        { title: '网络测速与条件记录表', href: '/quality/speed/' },
      ],
      nextTool: { title: '记录当前网络基线', href: '/tools/experience/' },
      ruleTrace: trace,
    };
  }

  // Rule 3: Local network bottleneck very likely (Wi-Fi / Mobile + stutter/upload/packet loss without baseline)
  if (
    (input.networkEnv === 'home_wifi' || input.networkEnv === 'mobile_4g5g' || input.networkEnv === 'campus_or_office') &&
    (input.issue === 'sudden_stutter' || input.issue === 'low_upload' || input.issue === 'packet_loss') &&
    !input.hasMeasuredBaseline
  ) {
    trace.push('触发规则 R3：非有线环境出现突然卡顿/丢包/上传不足且未排查本地链路，必须先排查本地网络。');
    return {
      verdictCode: 'CHECK_LOCAL_FIRST',
      verdictTitle: '优先排查本地网络，暂缓购买',
      verdictSummary: '无线干扰、蜂窝信号波动、路由器负载或校园/企业内网策略都会直接导致卡顿与丢包，任何外部加速器都无法修复本地第一跳损耗。',
      priorityChecks: [
        '电脑或主机优先切换网线直连，对照测试同一时段卡顿是否消失',
        '检查局域网内是否有大文件上传、云盘同步或电视占满上行带宽',
        '游戏场景先核对本地帧率（FPS）与硬件温度，区分画面掉帧与网络延迟',
        '用手机热点与家用 Wi-Fi 交替对照，确认问题出在本地路由器还是宽带出口',
      ],
      suitableCategories: ['先完成本地网络排查', '仅在有线直连仍确认跨区路径高延迟后考虑官方试用'],
      unsuitableCategories: ['未经本地对照直接购买年付套餐'],
      suggestTrialFirst: true,
      recommendedBillingDirections: ['完成排查若仍需购买，再按每周使用天数在计时与包月间比较'],
      evidenceToVerify: ['有线直连与无线环境的同条件对照数据', '目标服务器的实际区域'],
      relatedArticles: [
        { title: '延迟高怎么办：购买前原因判断树', href: '/quality/latency/' },
        { title: '网络丢包怎么看', href: '/quality/loss/' },
        { title: '电脑游戏卡顿排查流程', href: '/scenes/pc/' },
      ],
      nextTool: { title: '记录有线与无线前后对照', href: '/tools/experience/' },
      ruleTrace: trace,
    };
  }

  // Rule 4: Return to China scenario
  if (input.scenario === 'return_cn') {
    trace.push('触发规则 R4：海外回国加速需先核对目标平台区域版权、账号条款与官方支持范围。');
    return {
      verdictCode: 'VERIFY_TARGET_FIRST',
      verdictTitle: '需要先核对目标服务与地区规则',
      verdictSummary: '海外访问国内音视频、游戏或应用受目标平台版权授权、账号实名及地区策略共同约束，不同回国加速器支持清单差异显著，不可默认所有平台必然可用。',
      priorityChecks: [
        '核对目标应用或影音平台的服务条款与账号地区要求',
        '确认所在海外国家/地区是否在回国服务的明确支持范围内',
        '先通过官方免费试用验证具体应用与清晰度表现，再决定付费周期',
      ],
      suitableCategories: ['明确支持目标设备与地区的回国加速服务（先核对官方清单）'],
      unsuitableCategories: ['面向境内出海节点的通用机场（方向相反，不可直接替代）', '纯游戏外服加速器'],
      suggestTrialFirst: true,
      recommendedBillingDirections: [
        input.weeklyDays <= 3
          ? '每周使用 3 天以内建议先看短周期或试用方案，避免长期闲置'
          : '高频日常使用可对比月付与季付的实际首付及自动续费条款',
      ],
      evidenceToVerify: ['目标应用支持清单', '退款政策与自动续费取消入口'],
      relatedArticles: [
        { title: '回国加速器选购与边界说明', href: '/return/' },
        { title: '免费试用核查清单', href: '/trial/' },
        { title: '退款与自动续费核对指南', href: '/renewal/' },
      ],
      nextTool: { title: '对比不同周期方案真实支出', href: '/tools/billing/' },
      ruleTrace: trace,
    };
  }

  // Rule 5: Mixed multi-device / family share or incompatible categories warning
  if (input.scenario === 'family_share' || (input.multiDevice && input.scenario === 'console_game')) {
    trace.push('触发规则 R5：家庭多设备或主机联机涉及设备并发、硬件路由与账号共享条款，不同类别产品不可直接比较。');
    return {
      verdictCode: 'NOT_DIRECTLY_COMPARABLE',
      verdictTitle: '不同产品类别不可直接比较，需先核对设备与共享条款',
      verdictSummary: '主机加速常涉及额外加速盒/路由器硬件成本，游戏计时加速器多限制同时在线终端，而代理客户端则依赖路由器固件与服务商并发政策，必须按终端拆分核算总拥有成本。',
      priorityChecks: [
        '逐一统计同时在线设备数与公网出口要求',
        '区分商家标称“不限设备数”与“允许跨户多人共享”的条款差异',
        '主机联机需额外计入路由器或专用硬件的购置及配置成本',
      ],
      suitableCategories: ['核对多终端/路由器兼容后的对应服务类型'],
      unsuitableCategories: ['仅限单终端登录且不支持主机/路由器的单人客户端'],
      suggestTrialFirst: true,
      recommendedBillingDirections: ['按家庭总并发与月度流量峰值核对，计入硬件与客户端软件额外费用'],
      evidenceToVerify: ['同时在线设备限制条款', '主机/路由器真实兼容证据'],
      relatedArticles: [
        { title: '家庭共享与多设备并发限制', href: '/scenes/family/' },
        { title: '主机联机加速与硬件成本', href: '/scenes/console/' },
        { title: '客户端选择与软件授权费用', href: '/clients/' },
      ],
      nextTool: { title: '计入软件与设备成本的计费对比', href: '/tools/billing/' },
      ruleTrace: trace,
    };
  }

  // Rule 6: Standard actionable path -> Consider official trial & billing match
  const isLowFreq = input.weeklyDays <= 3 || input.weekendOnly || input.needPause;
  const isGaming = input.scenario === 'pc_game' || input.scenario === 'mobile_game' || input.scenario === 'console_game';
  const isHeavyBandwidth = input.scenario === 'hd_video' || input.scenario === 'live_stream' || input.scenario === 'file_transfer';

  trace.push(
    `触发规则 R6：场景=${input.scenario}，每周=${input.weeklyDays}天，高频=${!isLowFreq}，建议先试用并按使用频率核算成本。`
  );

  const billingDirs: string[] = [];
  if (isGaming && isLowFreq) {
    billingDirs.push('优先核对可暂停按小时计费（重点检查暂停条件、最低扣费单位与赠送时长规则）');
    billingDirs.push('对比传统包月：每周仅玩 1–3 天时，包月的单日有效支出往往显著高于标称月价');
  } else if (isGaming && !isLowFreq) {
    billingDirs.push('高频每日联机可对比包月/季付折算价与可暂停计时消耗速度，以实际小时成本为准');
  } else if (isHeavyBandwidth) {
    billingDirs.push('优先测算月度真实流量与节点倍率（如 1 倍与 2 倍节点差异），避免被低价小流量包限制');
    billingDirs.push('核对刷新周期（自然月 / 购买日 / 固定 30 天）与突发上传带宽能力');
  } else {
    billingDirs.push(
      isLowFreq
        ? '低频使用可重点对比一次性按量流量包（确认有效期与总量不按月刷新）与月付门槛'
        : '稳定办公/会议场景重点核对抖动、上行稳定度及月付/年付首付差异，避免未试用直接年付'
    );
  }

  const suitable: string[] = isGaming
    ? ['支持对应平台与目标区服的游戏专线加速器（先核对暂停与试用规则）']
    : input.scenario === 'meeting'
    ? ['优先排查本地上传带宽与企业合规专线；跨国办公按合规网络条件评估']
    : ['按实际流量规模与客户端平台核对合规网络加速或代理服务（先按月或试用验证）'];

  const unsuitable: string[] = isGaming
    ? ['未说明游戏区服与 UDP 转发能力的通用普通网页代理', '未经试用直接锁定的不可退款年付']
    : ['仅针对特定游戏进程加速的游戏客户端（无法覆盖常规办公/视频软件）'];

  const articles: Array<{ title: string; href: string }> = [
    { title: '加速器怎么收费：按小时、包月、年付与按流量全景指南', href: '/billing/' },
    { title: '免费试用与自动转付费核查清单', href: '/trial/' },
  ];
  if (input.scenario === 'pc_game') articles.unshift({ title: '电脑游戏加速与本地排查指南', href: '/scenes/pc/' });
  if (input.scenario === 'mobile_game') articles.unshift({ title: '手机游戏卡顿与移动网络对照', href: '/scenes/mobile/' });
  if (input.scenario === 'meeting') articles.unshift({ title: '视频会议卡顿排查与带宽对照', href: '/scenes/meeting/' });
  if (input.scenario === 'hd_video') articles.unshift({ title: '高清视频码率与流量预算', href: '/scenes/video/' });
  if (input.scenario === 'live_stream') articles.unshift({ title: '直播推流上行带宽预算', href: '/scenes/live/' });
  if (input.scenario === 'file_transfer') articles.unshift({ title: '大文件传输耗时与吞吐换算', href: '/scenes/transfer/' });

  return {
    verdictCode: 'CONSIDER_TRIAL',
    verdictTitle: '可以考虑官方试用，并按频率核算真实成本',
    verdictSummary: `您的场景（每周约 ${input.weeklyDays} 天，每次约 ${input.hoursPerSession} 小时）具备明确的加速评估价值。建议先核对收费规则并利用官方试用做同条件前后对比，再决定是否长期付费。`,
    priorityChecks: [
      '先记录当前裸连状态下的延迟、丢包或速率作为基线',
      '核对免费试用是否需要绑定自动续费及取消路径',
      input.budgetYuan !== null ? `将实际首次付款（含可能需要的付费客户端）控制在预算 ${input.budgetYuan} 元内` : '同时核对实际首次付款金额与折算月均成本',
    ],
    suitableCategories: suitable,
    unsuitableCategories: unsuitable,
    suggestTrialFirst: true,
    recommendedBillingDirections: billingDirs,
    evidenceToVerify: [
      isGaming ? '计费暂停条件与有效期说明' : '流量重置规则与节点计费倍率',
      '官方退款政策与自动续费取消入口',
      '本人网络环境下使用前后的对照数据',
    ],
    relatedArticles: articles.slice(0, 4),
    nextTool: { title: '进入计费对比工具核算真实单日/小时成本', href: '/tools/billing/' },
    ruleTrace: trace,
  };
}
