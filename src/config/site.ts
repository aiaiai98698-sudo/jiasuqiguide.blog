export interface NavItem {
  id: string;
  code: string;
  label: string;
  href: string;
  group: 'buying' | 'scenes' | 'quality';
  groupLabel: string;
  priority: 'P0' | 'P1';
  level: 'S++' | 'S+' | 'S' | 'A' | 'B' | 'C' | 'T';
  primaryKeyword: string;
}

export interface ToolNavItem {
  id: string;
  label: string;
  href: string;
  shortDesc: string;
}

export const SITE_CONFIG = {
  domain: 'jiasuqiguide.blog',
  canonicalBase: 'https://jiasuqiguide.blog',
  brandZh: '加速器指南',
  brandEn: 'AccelGuide',
  brandShort: 'AG',
  adminTg: '@XXFF555333',
  primaryAffiliateBrandId: 'JC-001',
  primaryAffiliateBrandName: '光速云',
  defaultLocale: 'zh-CN',
  researchBaselineDate: '2026-12-27',
  version: 'V4.1',
  indexable: process.env.INDEXABLE !== 'false',
  siteEnv: process.env.SITE_ENV || (process.env.INDEXABLE === 'false' ? 'preview' : 'production'),
  affiliateEnabled: process.env.AFFILIATE_ENABLED !== 'false',
  verifyTokens: {
    google: process.env.SITE_VERIFY_GOOGLE || '',
    bing: process.env.SITE_VERIFY_BING || '',
    baidu: process.env.SITE_VERIFY_BAIDU || '',
    shenma: process.env.SITE_VERIFY_SHENMA || '',
  },
  homeSeo: {
    title: '加速器指南｜加速器推荐、游戏加速器对比与网络体验研究',
    description:
      '加速器怎么选？从游戏联机、海外回国、视频会议、高清视频和日常办公需求出发，比较不同加速器的收费方式、适用范围、网络延迟及流量规则，提供机场评测、套餐试算与网络体验指南。',
    h1: '你需要哪种加速器？',
    subtitle: '从使用场景和频率开始，先判断有没有必要买。',
  },
  disclosureText: '含推广链接，通过链接注册或购买可能为本站带来佣金。',
} as const;

export const TOOL_NAV: ToolNavItem[] = [
  { id: 'tool-needs', label: '需求自测', href: '/tools/needs/', shortDesc: '先判断有没有必要购买及适配类别' },
  { id: 'tool-billing', label: '计费对比', href: '/tools/billing/', shortDesc: '2–4 套方案首付与有效使用成本试算' },
  { id: 'tool-experience', label: '体验记录', href: '/tools/experience/', shortDesc: '本地使用前后延迟、丢包与吞吐对照' },
  { id: 'tool-search', label: '搜索', href: '/search/', shortDesc: 'Pagefind 全站中文与品牌套餐检索' },
];

export const NAV_GROUPS: Array<{
  key: 'buying' | 'scenes' | 'quality';
  label: string;
  items: NavItem[];
}> = [
  {
    key: 'buying',
    label: '选购指南',
    items: [
      { id: 'A1', code: '01', label: '加速器推荐', href: '/recommend/', group: 'buying', groupLabel: '选购指南', priority: 'P0', level: 'S++', primaryKeyword: '加速器推荐' },
      { id: 'A2', code: '02', label: '游戏加速器', href: '/gaming/', group: 'buying', groupLabel: '选购指南', priority: 'P0', level: 'S+', primaryKeyword: '游戏加速器推荐' },
      { id: 'A3', code: '03', label: '回国加速器', href: '/return/', group: 'buying', groupLabel: '选购指南', priority: 'P1', level: 'S', primaryKeyword: '回国加速器' },
      { id: 'A4', code: '04', label: 'VPN区别', href: '/vpn-vs-accelerator/', group: 'buying', groupLabel: '选购指南', priority: 'P1', level: 'S', primaryKeyword: '加速器和VPN区别' },
      { id: 'A5', code: '05', label: '机场评测', href: '/reviews/', group: 'buying', groupLabel: '选购指南', priority: 'P0', level: 'S+', primaryKeyword: '机场评测' },
      { id: 'A6', code: '06', label: '免费试用', href: '/trial/', group: 'buying', groupLabel: '选购指南', priority: 'P1', level: 'S', primaryKeyword: '免费加速器试用' },
      { id: 'A7', code: '07', label: '收费方式', href: '/billing/', group: 'buying', groupLabel: '选购指南', priority: 'P0', level: 'S++', primaryKeyword: '加速器怎么收费' },
      { id: 'A8', code: '08', label: '退款续费', href: '/renewal/', group: 'buying', groupLabel: '选购指南', priority: 'P1', level: 'S', primaryKeyword: '加速器退款' },
    ],
  },
  {
    key: 'scenes',
    label: '使用场景',
    items: [
      { id: 'B1', code: '09', label: '电脑游戏', href: '/scenes/pc/', group: 'scenes', groupLabel: '使用场景', priority: 'P0', level: 'S', primaryKeyword: '电脑游戏加速器' },
      { id: 'B2', code: '10', label: '手机游戏', href: '/scenes/mobile/', group: 'scenes', groupLabel: '使用场景', priority: 'P1', level: 'S', primaryKeyword: '手游加速器' },
      { id: 'B3', code: '11', label: '主机联机', href: '/scenes/console/', group: 'scenes', groupLabel: '使用场景', priority: 'P1', level: 'S', primaryKeyword: '主机加速器' },
      { id: 'B4', code: '12', label: '视频会议', href: '/scenes/meeting/', group: 'scenes', groupLabel: '使用场景', priority: 'P0', level: 'S+', primaryKeyword: '视频会议网速' },
      { id: 'B5', code: '13', label: '高清视频', href: '/scenes/video/', group: 'scenes', groupLabel: '使用场景', priority: 'P0', level: 'S', primaryKeyword: '高清视频需要多少网速' },
      { id: 'B6', code: '14', label: '直播推流', href: '/scenes/live/', group: 'scenes', groupLabel: '使用场景', priority: 'P1', level: 'S', primaryKeyword: '直播上传速度' },
      { id: 'B7', code: '15', label: '大文件传输', href: '/scenes/transfer/', group: 'scenes', groupLabel: '使用场景', priority: 'P1', level: 'A', primaryKeyword: '文件上传时间' },
      { id: 'B8', code: '16', label: '家庭共享', href: '/scenes/family/', group: 'scenes', groupLabel: '使用场景', priority: 'P1', level: 'S', primaryKeyword: '家庭网络加速' },
    ],
  },
  {
    key: 'quality',
    label: '体验排查',
    items: [
      { id: 'C1', code: '17', label: '网络测速', href: '/quality/speed/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'S+', primaryKeyword: '网络测速' },
      { id: 'C2', code: '18', label: '延迟高', href: '/quality/latency/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'S+', primaryKeyword: '游戏延迟高' },
      { id: 'C3', code: '19', label: '丢包', href: '/quality/loss/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'A', primaryKeyword: '网络丢包' },
      { id: 'C4', code: '20', label: '网络抖动', href: '/quality/jitter/', group: 'quality', groupLabel: '体验排查', priority: 'P1', level: 'S', primaryKeyword: '网络抖动' },
      { id: 'C5', code: '21', label: '晚高峰', href: '/quality/peak/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'S', primaryKeyword: '晚高峰网速慢' },
      { id: 'C6', code: '22', label: '流量倍率', href: '/traffic/multiplier/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'S', primaryKeyword: '机场流量倍率' },
      { id: 'C7', code: '23', label: '流量重置', href: '/traffic/reset/', group: 'quality', groupLabel: '体验排查', priority: 'P0', level: 'S+', primaryKeyword: '机场流量什么时候重置' },
      { id: 'C8', code: '24', label: '客户端选择', href: '/clients/', group: 'quality', groupLabel: '体验排查', priority: 'P1', level: 'S', primaryKeyword: '加速器客户端' },
    ],
  },
];

export const ALL_TOPIC_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const FOOTER_LINKS = [
  { label: '研究方法', href: '/methodology/' },
  { label: '推广披露', href: '/disclosure/' },
  { label: '资料来源', href: '/sources/' },
  { label: '联系纠错', href: '/contact/' },
  { label: '隐私说明', href: '/privacy/' },
  { label: '更新记录', href: '/updates/' },
  { label: '关于本站', href: '/about/' },
  { label: 'HTML网站地图', href: '/sitemap/' },
];

export const AUX_LINKS = [
  { label: '79家品牌资料库', href: '/brands/' },
  { label: '560条套餐价格库', href: '/plans/' },
  { label: '原创研究中心', href: '/research/' },
  { label: '光速云独立评测', href: '/brands/guangsuyun/' },
];
