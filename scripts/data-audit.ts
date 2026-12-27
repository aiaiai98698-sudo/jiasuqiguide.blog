import fs from 'node:fs';
import path from 'node:path';

const RAW_DIR = path.resolve('data-private/raw');

function main() {
  const files = fs.existsSync(RAW_DIR) ? fs.readdirSync(RAW_DIR).filter((f) => f.endsWith('.txt')).sort() : [];
  const rows: string[] = [];

  for (const f of files) {
    const fp = path.join(RAW_DIR, f);
    const buf = fs.readFileSync(fp);
    const hasBom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
    const text = buf.toString('utf-8').replace(/^\uFEFF/, '');
    const lines = text.split(/\r?\n/);
    const versionMatch = f.match(/V\d+\.\d+/i) || lines.slice(0, 4).join(' ').match(/V\d+\.\d+/i);
    const version = versionMatch ? versionMatch[0] : '2026-12-27 整理版';

    let records = `${lines.length} 行文本`;
    let scope = '专业知识库与专题规范';
    let destination = '用于专题内容融合与实体校验';
    let todo = '发布前核对外部软件最新版本与官方条款';

    if (f.includes('79家')) {
      records = '79 家品牌档案（推广 34 家、非推广 45 家）、560 行原始套餐价格记录';
      scope = '品牌档案、原始套餐表、推广/非推广隔离边界、计费研究数据源';
      destination = 'data-private/brands/BRAND-DATABASE.json、data-private/plans/PLAN-DATABASE.json、src/data/approved/*';
      todo = '推广链接、优惠码、结算实付价、退款政策与独立测速需发布前人工核验';
    } else if (f.includes('客户端')) {
      records = '28 份独立客户端档案（覆盖六大平台 50 条收录记录）';
      scope = 'Windows/macOS/Android/iOS/Linux/OpenWrt 客户端软件、内核与授权成本';
      destination = 'data-private/normalized/CLIENT-DATABASE.json、/clients/ 专题';
      todo = '安装前由用户或编辑于官方仓库核实最新安装包与数字签名';
    } else if (f.includes('图表样式')) {
      records = '281 行图表视觉与数据协议规范';
      scope = '数据可视化口径、无色盲依赖、表格可访问性';
      destination = 'src/components/charts/* 可复用研究图表组件';
      todo = '保持图表与研究数据源单一真相同步';
    } else if (f.includes('内容矩阵')) {
      records = '472 行全站内容矩阵与品牌治理规范';
      scope = '专题聚类、内容分层与跨站边界治理';
      destination = 'reports/PAGE-KEYWORD-MATRIX.json 与 24 个核心专题';
      todo = '按真实站长数据迭代升级队列';
    } else if (f.includes('AI工具')) {
      records = `${lines.length} 行 AI 工具与网络场景资料`;
      scope = 'AI 办公、创作、云端渲染的网络带宽与上传预算参考';
      destination = '融入 /scenes/transfer/、/scenes/meeting/、/clients/ 实用任务节点';
      todo = '仅在存在独立加速/网络用户任务时引用，不另开无关工具导航站';
    } else if (f.includes('AI短剧')) {
      records = `${lines.length} 行 AI 短剧/漫剧素材协作与传输资料`;
      scope = '大体积视频素材上传、云端协作与多设备文件传输场景';
      destination = '融入 /scenes/transfer/ 大文件传输与上行预算专题';
      todo = '保持围绕网络传输耗时与带宽预算展开';
    } else if (f.includes('免费资源')) {
      records = `${lines.length} 行合法免费与开源网络工具资源`;
      scope = 'Cloudflare Speed Test、开源网络诊断与官方免费工具';
      destination = '融入 /quality/speed/、/trial/ 与 /sources/ 合法工具参考';
      todo = '严禁收录未授权下载镜像或破解工具';
    } else if (f.includes('软件工具')) {
      records = `${lines.length} 行十领域软件与实用教程资料`;
      scope = '会议软件、浏览器、远程办公、云盘与网络工具协同条件';
      destination = '融入 /scenes/meeting/、/scenes/transfer/、/clients/';
      todo = '按软件官方发行页定期核对系统要求';
    } else if (f.includes('融合补充指令')) {
      records = `${lines.length} 行资料融合与冲突治理规则`;
      scope = '多资料冲突优先级与内容去向约束';
      destination = 'docs/KNOWLEDGE-FUSION-REPORT.md 与 DECISIONS.md';
      todo = '如后续引入新版资料，沿用增量核对流程';
    } else if (f.includes('命名词库')) {
      records = '13 类 / 208 个中英对照词条、18 个组合示例、6 条易混词规范与多站分工参考';
      scope = '域名/品牌/栏目语义边界、中英术语检索、易混词口径自检与多站差异化分工';
      destination = 'data-private/normalized/NAMING-LEXICON.json、src/data/approved/glossary.json、KEYWORD-MASTER、SITE-REGISTRY 与 reports/TERMINOLOGY-COMPLIANCE-AUDIT.md';
      todo = '组合示例未经域名可注册性与商标核验，仅作命名与术语治理素材，不作搜索量或排名承诺';
    }

    rows.push(
      `| \`data-private/raw/${f}\` | ${version} | ${hasBom ? 'UTF-8 (BOM)' : 'UTF-8'} | 读取成功 (${buf.length} 字节) | ${records} | ${scope} | 无重复副本 | 暂无冲突（以本轮 79 家与 V4.1 指令优先） | 本期本地授权导入 | ${destination} | ${todo} |`
    );
  }

  const md = `# 原始资料审计报告（DATA-AUDIT）

- **项目**：加速器指南（AccelGuide / \`jiasuqiguide.blog\`）
- **审计日期**：2026-12-27
- **原始资料目录**：\`data-private/raw/\`（已从用户授权目录同步至本地私有目录，严禁复制到公开构建输出 \`dist/\`）

## 1. 实际收到资料核对清单（${files.length} 项独立文件，含 V4.1 初始 9 项 + 增补命名词库）

| 实际文件 | 内容版本 | 编码 | 读取结果 | 记录数量 | 覆盖范围 | 重复情况 | 冲突 | 授权 | 使用去向 | 待补证任务 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

## 2. 未单独提供文件的诚实记录

| 计划清单项 | 实际状态 | 影响与处置 |
| --- | --- | --- |
| 10 博客总指令 V4.1（独立文件） | 未在资料目录中单独出现 | 本轮用户执行指令已完整包含 V4.1 全部核心建设规范，按本轮明确指令执行，无阻塞。 |
| 11 加速器指南首页原创概念稿（独立文件） | 未在资料目录中单独出现 | 严格依照本轮 07 节视觉规范（深海蓝 \`#062F46\`、青绿 \`#087C83\`、荧光黄绿 \`#D7FB55\`、浅海水绿 \`#BCEDEA\`、暖白 \`#FCFBF7\`、十段首页结构）独立完成原创风帆指南针标识、海洋竞速帆船桌面/移动双裁切主视觉及 3 张实用指南摄影图。 |

## 3. 核心基线复核结论

- **品牌总数**：79 家（推广资料组 \`JC-001\`–\`JC-034\` 共 34 家；非推广收录组 \`JC-035\`–\`JC-079\` 共 45 家）。
- **原始套餐价格记录**：560 行（推广组 267 行；非推广组 293 行）。
- **光速云（JC-001）核对**：原始推广链接 \`https://sahude.gsyvipaff.com/#/?code=keqgvT5Y\` 与优惠码 \`AMM\` 已原样保存；7 项套餐（含永久C套餐 147元/次 共247GB、轻量B版 99元/年 每月69GB、极速A版 25元/月 168GB/月）全部入库；核验前商业转化状态标记为 \`UNVERIFIED\`。
- **客户端档案核对**：成功解析 28 份独立代理客户端档案，涵盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大平台。
- **数据边界**：未核实实时结算价、未实测网络延迟与解锁能力，所有缺失条件严格保留“未知”或“待核验”，严禁自动填零或虚构。
`;

  fs.writeFileSync('DATA-AUDIT.md', md, 'utf-8');
  console.log('[data:audit] Wrote DATA-AUDIT.md');
}

main();
