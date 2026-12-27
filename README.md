<div align="center">
  <img src="./public/brand/logo-horizontal-light.svg" alt="加速器指南 AccelGuide" width="280" height="60" />
  <h1>加速器指南（AccelGuide · jiasuqiguide.blog）</h1>
  <p><strong>独立中文网络加速消费指南、计费机制研究与体验验证工具站</strong></p>
  <p>
    <a href="https://jiasuqiguide.blog/"><img alt="Production Site" src="https://img.shields.io/badge/Site-jiasuqiguide.blog-062F46?style=flat-square" /></a>
    <img alt="Astro Static" src="https://img.shields.io/badge/Astro-7.5_Static-087C83?style=flat-square" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-062F46?style=flat-square" />
    <img alt="Pagefind" src="https://img.shields.io/badge/Search-Pagefind_zh--CN-087C83?style=flat-square" />
    <img alt="Indexable" src="https://img.shields.io/badge/Indexable-true_(Production_Default)-0F6B4B?style=flat-square" />
    <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D20_(v22)-101C25?style=flat-square" />
    <a href="https://github.com/aiaiai98698-sudo/jiasuqiguide.blog/actions"><img alt="CI" src="https://img.shields.io/badge/Quality_Gates-21_Unit_%C2%B7_22_E2E_%C2%B7_0_Leaks-0F6B4B?style=flat-square" /></a>
  </p>
  <p>
    <a href="https://jiasuqiguide.blog/">访问主站</a> ·
    <a href="https://jiasuqiguide.blog/tools/needs/">需求自测</a> ·
    <a href="https://jiasuqiguide.blog/tools/billing/">计费对比</a> ·
    <a href="https://jiasuqiguide.blog/tools/experience/">体验记录</a> ·
    <a href="https://jiasuqiguide.blog/research/billing-models/">33/79 计费研究</a> ·
    <a href="https://jiasuqiguide.blog/brands/">79 家品牌档案</a>
  </p>
</div>

---

## 一、站点定位与核心原则（Site DNA）

**加速器指南（[`https://jiasuqiguide.blog/`](https://jiasuqiguide.blog/)）** 面向中文桌面与移动端用户，坚持 **“先判断有没有必要买 → 再看清真实首付与计费规则 → 最后同条件记录前后体验”** 的中立消费研究路径：

- **允许得出不购买结论**：明确支持输出“暂时不需要购买”“优先排查本地网络”“需要先核对目标服务”“不同产品不可直接比较”“资料不足，暂时无法判断”等非消费导向结论，绝不把所有需求强行导向购买。
- **首付与折算严格分离**：明确区分 `Upfront Cost`（首次实际付款）与 `Monthly Equivalent`（年付折算月均），严禁把仅年付套餐混入真实月付榜，严禁把一次性总流量写成每月刷新。
- **商业推广与客观研究完全隔离**：
  - 34 家推广品牌（`JC-001` 光速云至 `JC-034` 边缘节点）经人工核验后按原始顺序标注佣金披露，外链统一携带 `rel="nofollow sponsored noopener"`。
  - **45 家非推广品牌（`JC-035` 至 `JC-079`）严格零商业接入**：锁定 `promotionEligible=false`、`affiliateEnabled=false`、`commercialPlacement=false`，无推广链接、无优惠码、无导购按钮。
  - 全局关闭商业开关（`AFFILIATE_ENABLED=false`）后，需求自测、计费对比、体验记录、33/79 计费研究与全站知识体系 100% 保持完整且运算结果完全不变。

---

## 二、核实工程规模与质量指标（基线日期：2026-12-27）

| 维度 | 实测核验指标 | 说明与自动化证据 |
| --- | --- | --- |
| 静态输出页面 | **131 页**（129 页入 Pagefind） | 24 专题 + 79 品牌 + 6 客户端平台子页 + 2 程序化套餐页 + 4 工具搜索 + 4 研究 + 治理页；`/404.html` 与 `/search/` 自动 `noindex` |
| 全站有效去重正文 | **118,265 汉字** | 排除导航、页脚、侧栏、表格、代码与重复块；`0` 未解析 `**`，`0` 同页重复 `<h2>` |
| 万字核心支柱（`/billing/`） | **12,493 有效去重汉字**（`S++`） | 16 章完整拆解计时暂停、包月、年付首付、一次性流量、倍率与重置机制 |
| 品牌与套餐数据库 | **79 家品牌 · 560 行原始套餐** | 推广组 34 家（267 行）与非推广组 45 家（293 行）物理隔离 |
| 原创计费研究（`/research/billing-models/`） | **`33 / 79`（41.77%）** | 价格栏同时出现 `/年` 与 `/次`；配套 [开源 CSV](public/data/billing-study-33-79.csv) / [JSON](public/data/billing-study-33-79.json) 与复算脚本 |
| 客户端与术语资产 | **28 份客户端档案 · 13 类 208 词中英术语库** | 覆盖六大平台软件授权边界；Pagefind 索引 **23,687 词** 支持中英双语检索 |
| 独立与嵌入式工具 | **3 项核心工具 + 5 项辅助计算器** | 需求自测、计费对比（支持 560 套餐导入与 URL 分享）、体验记录（含 SVG 对比图）；倍率/重置 `.ics`/视频流量/传输耗时/推流预算 |
| 搜索与 SEO/GEO/AEO 资产 | **12,285 候选词 / 419 聚类 · `/llms.txt` · `/rss.xml`** | 100% `FAQPage` JSON-LD 逐字同步、动态分主题 PNG OG 卡、6 站分工登记 |
| 自动化门禁结果 | **21/21 单测 · 22/22 E2E · 7/7 易混词审计 · 8/8 Apache 2.4 · 0 断链 · 0 泄露** | 覆盖 19 条强制计算/反例规则、5 端视口 0px 溢出、隐私金丝雀隔离 |

---

## 三、架构与目录结构

```text
├── src/
│   ├── components/         # 导航、页脚、12 套 SVG 研究图表、5 项嵌入式计算器与工具交互组件
│   ├── config/site.ts      # 站点唯一真源配置（24 固定导航、INDEXABLE 开关、推广隔离与验证钩子）
│   ├── content/            # S++/S+ 深度原创长文模块（/billing/、/recommend/、/brands/guangsuyun/ 等）
│   ├── data/approved/      # 获准公开数据切片（brands / plans / clients / research / glossary）
│   ├── layouts/            # BaseLayout 与 TopicLayout（语义 Schema、面包屑、FAQ 逐字同步）
│   ├── pages/              # 131 个静态路由（含 /llms.txt、/rss.xml、/robots.txt、/sitemap.xml）
│   ├── styles/             # 深海蓝 #062F46 + 青绿 #087C83 + 荧光黄绿 #D7FB55 杂志风视觉令牌
│   └── utils/              # 纯 TypeScript 计费试算、体验对照、需求自测、SERP 与换算引擎
├── scripts/                # 导入、校验、33/79 复算、SEO/内容/内链/隐私/易混词/E2E/Apache 与周更脚本
├── tests/                  # Vitest 单元测试（21 项断言，覆盖全部 19 条强制业务与反例规则）
├── reports/                # 自动化产出的 SEO、内容质量、内链图谱、跨站分工、合规与验收报告
├── docs/                   # Apache 部署手册、知识融合报告与维护回滚说明
├── public/                 # 原创风帆指南针 SVG 标识、桌面/移动主视觉 WebP、OG 图、_headers 与 .htaccess 示例
├── docs/ci-workflow.example.yml # GitHub Actions 质检工作流模板（按需在 GitHub 启用）
└── .node-version           # 锁定 Node 22，实现 Cloudflare Pages 零配置构建
```

---

## 四、本地开发与全链路验证命令

运行环境要求：**Node.js >= 20**（根目录 `.node-version` 锁定为 `22`）。

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认仅监听 127.0.0.1:4321）
npm run dev

# 3. 生产静态构建（默认开启公网索引 INDEXABLE=true，含 Pagefind 中文索引）
npm run build

# 4. 预览隔离构建（自动设置 INDEXABLE=false，输出 dist-preview/）
npm run build:preview

# 5. 类型检查、单元测试与全链路发布门禁
npm run check
npm test
npm run release:check

# 6. 易混词合规审计、V3.0 多维报告与真机浏览器 E2E 验收
npm run lexicon:audit
npm run v3:audit
npm run test:e2e

# 7. 数据复算、外链巡检、离线周更与 IndexNow 安全演练（默认 --dry-run）
npm run research:recalculate
npm run links:official
npm run growth:weekly
npm run indexnow
```

---

## 五、正式上线与公网索引配置

### 1. Cloudflare Pages 零配置部署（推荐）

本项目已完整预置 Cloudflare Pages 零配置上线所需文件：

| 配置项 | 设定值 | 说明 |
| --- | --- | --- |
| **Git 仓库** | `aiaiai98698-sudo/jiasuqiguide.blog`（分支 `main`） | 推送后自动触发构建与 GitHub Actions 质检 |
| **Node 版本** | 自动识别 `.node-version`（`22`） | `package.json` 同步声明 `"engines": { "node": ">=20" }` |
| **构建命令** | `npm run build` | 执行 Astro 静态构建并生成 Pagefind 搜索索引 |
| **输出目录** | `dist` | 纯静态 HTML/CSS/JS/WASM/SVG/WebP，无常驻 Node 依赖 |
| **默认收录状态** | `INDEXABLE=true`（代码默认 `process.env.INDEXABLE !== 'false'`） | 生产环境默认输出 `index, follow` 与 `Allow: /`；如需锁死测试分支可单独设置 `INDEXABLE=false` |
| **响应头策略** | 自动发布 `public/_headers` | 全局安全头（`X-Frame-Options: SAMEORIGIN`、`nosniff`、`Permissions-Policy`）、`/robots.txt` 300s 缓存、`/sitemap.xml` 与 `/rss.xml` 零缓存、静态资源长缓存，**无 `X-Robots-Tag: noindex`** |

### 2. Apache 2.4 静态服务器部署

直接将 `dist/` 部署至站点根目录，按需启用 [`public/.htaccess.example`](public/.htaccess.example)（已通过本地实机 Apache 2.4.56 八项路由与防 500 验收），详见 [`docs/APACHE-DEPLOYMENT.md`](docs/APACHE-DEPLOYMENT.md)。

### 3. 公网搜索引擎验证与收录提交

- **站长验证钩子（零占位符）**：在部署平台环境变量中按需配置以下任意一项后重新构建，即可自动注入对应 `<meta>` 验证标签（未配置时不输出空标签）：
  - `SITE_VERIFY_GOOGLE` / `SITE_VERIFY_BING` / `SITE_VERIFY_BAIDU` / `SITE_VERIFY_SHENMA`
- **站点地图与 AI 索引入口**：
  - `https://jiasuqiguide.blog/robots.txt`
  - `https://jiasuqiguide.blog/sitemap.xml`
  - `https://jiasuqiguide.blog/rss.xml`
  - `https://jiasuqiguide.blog/llms.txt`
- **IndexNow 主动推送**：配置密钥后可先运行 `npm run indexnow`（默认 `--dry-run` 预览清单），确认后按脚本提示提交。

---

## 六、隐私边界与联系纠错

- **私有资料隔离**：`data-private/raw/` 与 `private-release/` 均列入 `.gitignore`，严禁将未授权原始底稿或敏感凭据提交至公开仓库或复制进 `dist/`。
- **站长联系与数据纠错**：Telegram `@XXFF555333`（仅用于本站勘误、资料核验与条款变更反馈，不冒充任何第三方品牌官方客服）。
