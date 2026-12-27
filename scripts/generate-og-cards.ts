import sharp from 'sharp';
import fs from 'node:fs';

interface OgCardSpec {
  file: string;
  kicker: string;
  title: string;
  metric: string;
  subtitle: string;
}

const CARDS: OgCardSpec[] = [
  { file: 'og-billing.png', kicker: 'S++ 万字核心支柱 · 收费方式指南', title: '加速器怎么收费？', metric: '按小时 · 包月 · 年付 · 按流量', subtitle: '穿透折算月均与一次性边界，核算真实有效支出' },
  { file: 'og-recommend.png', kicker: 'S+ 消费选购旗舰 · AccelGuide', title: '加速器推荐与选购总览', metric: '先判断有没有必要买', subtitle: '五大产品类别决策表 · 八大场景 · 马来西亚/海外实务' },
  { file: 'og-research-33-79.png', kicker: '可复算原创研究 · N=79 / 560行', title: '79 家机场计费方式调查', metric: '33 / 79 (41.77%)', subtitle: '价格栏同时出现 /年 和 /次 · 开放 CSV/JSON 下载复核' },
  { file: 'og-guangsuyun.png', kicker: '重点品牌深度档案 · JC-001', title: '光速云独立评测与套餐核查', metric: '7 档套餐 · 2020年记载', subtitle: '区分 99元/年首付、147元/次 247GB 与未核验推广边界' },
  { file: 'og-tools-billing.png', kicker: '独立免费交互工具 · 本地运算', title: '加速器计费对比计算器', metric: '支持 79 家 560 套餐导入', subtitle: '首付优先 · 有效使用日成本 · 可分享链接与 CSV 导出' },
  { file: 'og-tools-needs.png', kicker: '独立免费交互工具 · 零偏见规则', title: '网络加速需求自测', metric: '允许得出“暂时不需要买”', subtitle: '四步公开透明规则，先排查本地网络再评估试用' },
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function main() {
  fs.mkdirSync('public/brand/og', { recursive: true });
  for (const c of CARDS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#042132"/>
          <stop offset="60%" stop-color="#062F46"/>
          <stop offset="100%" stop-color="#08606E"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <g fill="none" stroke="#BCEDEA" stroke-opacity="0.14" stroke-width="1.5">
        <path d="M-30 140 C260 80, 560 220, 880 120 C1060 70, 1150 130, 1240 100"/>
        <path d="M-30 330 C280 260, 580 410, 910 310 C1080 260, 1160 320, 1240 295"/>
        <path d="M-30 500 C260 445, 550 570, 860 480 C1050 430, 1140 490, 1240 470"/>
      </g>
      <g transform="translate(970, 74)">
        <rect width="150" height="150" rx="28" fill="#0B4666" stroke="#BCEDEA" stroke-opacity="0.3" stroke-width="2"/>
        <path d="M82 22 L122 104 L52 104 Z" fill="#FCFBF7"/>
        <path d="M72 36 L34 104 L62 104 Z" fill="#087C83"/>
        <path d="M84 48 L94 74 L84 94 L74 74 Z" fill="#062F46"/>
        <path d="M84 48 L94 74 L84 68 Z" fill="#D7FB55"/>
        <path d="M24 118 C44 106, 62 106, 78 116 C94 124, 112 124, 128 112" fill="none" stroke="#BCEDEA" stroke-width="6" stroke-linecap="round"/>
      </g>
      <rect x="76" y="76" width="440" height="42" rx="21" fill="#087C83"/>
      <text x="102" y="104" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="20" font-weight="700" fill="#FCFBF7">${esc(c.kicker)}</text>
      <text x="76" y="212" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="58" font-weight="800" fill="#FCFBF7">${esc(c.title)}</text>
      <text x="76" y="302" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="44" font-weight="800" fill="#D7FB55">${esc(c.metric)}</text>
      <text x="76" y="378" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="26" fill="#E3F5F7">${esc(c.subtitle)}</text>
      <line x1="76" y1="450" x2="880" y2="450" stroke="#BCEDEA" stroke-opacity="0.32" stroke-width="2"/>
      <text x="76" y="510" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="28" font-weight="800" fill="#FCFBF7">加速器指南 · AccelGuide</text>
      <text x="76" y="550" font-family="SFMono-Regular, ui-monospace, monospace" font-size="22" fill="#BCEDEA">https://jiasuqiguide.blog/</text>
    </svg>`;
    await sharp(Buffer.from(svg)).png().toFile(`public/brand/og/${c.file}`);
    console.log(`Generated public/brand/og/${c.file}`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
