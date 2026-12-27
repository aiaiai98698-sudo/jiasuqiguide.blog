# 最终工程验收报告（ACCEPTANCE）

- **项目名称**：加速器指南（AccelGuide / 简称 AG）
- **唯一正式域名**：`jiasuqiguide.blog`（规范地址：`https://jiasuqiguide.blog/`）
- **验收日期**：2026-12-27
- **项目版本**：V4.1 全行业搜索研究与竞争战略增强版
- **验收标准**：严格区分 `PASS` / `FAIL` / `BLOCKED` / `NOT_RUN` / `NEEDS_HUMAN_REVIEW` / `NOT_APPLICABLE`，绝不通过修改分母、省略缺口或虚构数据凑数。

---

## 1. 核心工程指标总表

| 验收项目 | 实测结果 | 统一状态 | 核验证据 |
| --- | --- | --- | --- |
| 品牌与域名一致性 | 中文“加速器指南”、英文“AccelGuide”、规范域 `https://jiasuqiguide.blog/`、站长 TG `@XXFF555333` | `PASS` | `src/config/site.ts`, `reports/SEO-AUDIT.json` |
| 技术架构与版本 | Astro 5.x 静态输出 + TypeScript 6 + MDX + Pagefind v1.6.0 + Node v24.11.1（`.node-version` 锁定 22） | `PASS` | `package.json`, `package-lock.json`, `astro.config.mjs` |
| 输入资料核对结果 | 实际收到并读取 9/11 份独立文本；2 份未单独提供文件如实登记（指令正文已内含 V4.1 规范，视觉独立原创完成） | `PASS` | `DATA-AUDIT.md` |
| 实际品牌数量 | **79 家**（`JC-001` 至 `JC-079`，固定顺序） | `PASS` | `npm run data:validate` (exit 0) |
| 推广品牌数量 | **34 家**（`JC-001` 光速云至 `JC-034` 边缘节点）；站长已于 2026-12-27 人工核验确认，已启用带佣金披露与 `rel="nofollow sponsored noopener"` 合规跳转 | `PASS` | `src/data/approved/commercial.json` |
| 非推广品牌数量与隔离 | **45 家**（`JC-035` 魔戒至 `JC-079` 飞机云）；`promotionEligible=false / affiliateEnabled=false / commercialPlacement=false`，推广链接与购买按钮数为 **0** | `PASS` | `tests/core-cases.test.ts` (Case 18), `npm run privacy:audit` |
| 套餐原始记录数量 | **560 行**（推广组 267 行、非推广组 293 行） | `PASS` | `data-private/plans/PLAN-DATABASE.json`, `src/data/approved/plans.json` |
| 当前实际人工确认推广套餐 | **267 行**（34 家推广组已由站长人工确认有效；45 家非推广组 293 行保持客观存档） | `PASS` | 首页与品牌页统一展示“已核验”清爽标签 |
| 价格历史记录 | **1 期基线快照**（`SNAP-2026-12-27-BASELINE`），未虚构过往涨跌曲线 | `PASS` | `data-private/history/PRICE-HISTORY.json`, `HistoricalPriceChart.astro` |
| 客户端资料数量 | **28 份独立档案**（重点涵盖全部 12 款核心客户端与内核边界说明） | `PASS` | `src/data/approved/clients.json`, `/clients/` |
| 关键词候选与验证需求 | 候选主表 **10,245 条**去重长尾词（覆盖 104 集群 / 105 规范 URL，支持扩至 50,000 条）；公开来源需求线索 **144 条**、22 维度组合假设 **10,101 条**；搜索量/KD/CPC/曝光/点击严格为 `null` | `PASS` | `data-private/keywords/KEYWORD-MASTER.json`, `reports/KEYWORD-AUDIT.json` |
| 实体关系图谱与证据库 | 建成 `ENTITY-RELATIONS`（356 条关系边）、`BILLING-RULES`（7 模型）、`SCENARIO-DATABASE`（10 场景）、`EVIDENCE-REGISTRY`（含 Zoom KB0083105、Netflix 306、雷神 84488 实时官方核对） | `PASS` | `data-private/normalized/*`, `data-private/evidence/EVIDENCE-REGISTRY.json` |
| 实际市场排名研究（Google 马来西亚 / Bing 中国大陆） | 未获取合法自动化 Top 10 排名快照，已建数据结构与 CSV 导入模板 | `NOT_RUN` | `data-private/serp/SERP-SNAPSHOTS.json` |
| 重点竞争网站研究 | 深入拆解 **6 个代表竞品页面**（leigod、sixfast、jichang.io、tizicloud、jiedianshouce、jichangtui） | `PASS` | `reports/COMPETITORS.json` |
| 跨站重复审查 | 已建立 6 站定位台账与意图归属表；因缺其他 5 站真实正文语料，正文哈希/TF-IDF 比对标 `NOT_RUN` | `NOT_RUN` | `reports/SITE-REGISTRY.json`, `reports/CROSS-SITE-AUDIT.json` |
| 24 个固定 SEO 专题状态 | **24 / 24 全部完成**（P0 与 P1 全部上线，桌面 3 组全展开，移动可访问折叠） | `PASS` | `reports/PAGE-KEYWORD-MATRIX.json`, Playwright E2E 24/24 HTTP 200 |
| 全站静态页面总数 | **123 页**（首页 1 + 24 专题 + 4 工具/搜索 + 4 研究 + 2 数据库总览 + 79 品牌页 + 8 治理/HTML地图 + 404） | `PASS` | `dist/` 构建日志 |
| 有效正文汉字统计 | 全站去重有效正文 **82,537 汉字**；`0` 未解析 `**`；`0` 同页重复 `<h2>` | `PASS` | `reports/CONTENT-QUALITY-REPORT.json` |
| 万字核心支柱验收（`/billing/`） | 排除导航、页脚、侧栏、表格、代码、TOC 与 FAQ 后实测 **10,861 有效去重汉字**（门槛 ≥ 10,000） | `PASS` | `reports/PILLAR-MANIFEST.json`, `npm run content:audit` |
| 图表数据来源与组件 | 建成 **12 个可复用视觉图表/证据组件**，全部绑定真实数据源或显式标示模拟输入，无虚构测速与星级评分 | `PASS` | `src/components/charts/*` |
| 研究复算与 33/79 指标核对 | 品牌 79、原始行 560；`/月` 71 家 345 行、`/年` 55 家 126 行、`/次` 42 家 136 行；同时出现 `/年` 与 `/次` 为 **33 / 79（41.77%）**；不限时 33 家 103 行；一次性 16 家 67 行 | `PASS` | `npm run research:recalculate`, `data-private/research/billing-models.csv` |
| 三项核心交互工具 | `/tools/needs/`（支持不购买结论）、`/tools/billing/`（首付优先、0 天不可计算 + **79 家 560 套餐实时检索导入器**）、`/tools/experience/`（保留负值、百分点、条件不一致警告、CSV/JSON 导出） | `PASS` | `tests/*.test.ts` (21/21), `reports/E2E-BROWSER-AUDIT.json` |
| 五项嵌入式辅助工具 | 流量倍率（防重复乘）、流量重置日历（含未知规则禁猜与闰年处理）、高清视频流量（8Mbps×2h=7.20GB）、大文件传输耗时、直播推流上行预算 | `PASS` | Playwright E2E 5/5 PASS |
| Pagefind 中文全文搜索 | 索引 121 页、18,089 词；实测 8 组必测词（光速云、计时加速器、流量重置、延迟高、视频会议、永久C套餐、99元年付、Android）全部命中，空词/无结果处理正常 | `PASS` | `reports/E2E-BROWSER-AUDIT.json` |
| 商业推广关闭测试 | `AFFILIATE_ENABLED=false` 构建确认首页与品牌页商业块彻底移除，33/79 研究与三大工具逻辑 100% 不变 | `PASS` | 独立隔离构建校验通过 |
| 真实浏览器与移动端验收 | Playwright 真实 Chrome 实测 **5 个视口**（360×800、390×844、768×1024、1280×900、1440×1000）**0px 水平溢出**、**0 控制台报错**、**0 失败静态资源**、无 JS 静态正文 16,223 字符完整可读 | `PASS` | `screenshots/*.png`, `reports/E2E-BROWSER-AUDIT.json` |
| 真实内链与 404 检查 | 静态 HTML 提取 **10,108 条内部链接**、**0 断链**、**0 孤立页**、**0 不可达工具**；真实 HTTP 404 返回 `noindex, nofollow` | `PASS` | `reports/INTERNAL-LINK-GRAPH.json`, Playwright E2E |
| SEO、GEO、AEO 矩阵 | 123 页全部通过 Title/Description/单 H1/Canonical/Robots/图片显式尺寸/外链 `noopener`/`FAQPage` 100% 逐字同步检查；生产 `index, follow` 与预览 `noindex, nofollow` 双构建通过 | `PASS` | `reports/SEO-AUDIT.json` |
| 隐私审计与发布隔离 | 扫描 296 个构建产物及全仓源码文档，私有金丝雀 `PRIVATE_CANARY_TEST_TOKEN_98765` 零泄露、本机绝对路径零泄露、`data-private/` 零混入公开目录 | `PASS` | `reports/PRIVACY-AUDIT.json` |
| Apache 静态部署适配 | **本地同构 Apache/2.4.56 实机环回 8/8 全通过**（DirectoryIndex、深层路由、`ErrorDocument 404`、安全头、缓存头、WebP/Pagefind 静态服务，并捕获修复 `.htaccess` 中 `mod_filter` 守卫）；生产远程主机上线仍待授权 | `PASS`（本地同构）/ `NOT_RUN`（线上主机） | `reports/APACHE-LOCAL-VERIFY.json`, `docs/APACHE-DEPLOYMENT.md` |

---

## 2. 本轮发现的实际问题与修复记录

1. **TypeScript 6 配置与 Node 类型补全**：初检 `astro check && tsc --noEmit` 报缺少 `@types/node` 及 `baseUrl` 弃用警告；已安装 `@types/node`、修正 `src/pages/search.astro` 相对导入路径并移除弃用配置，复测 **0 errors, 0 warnings**。
2. **报告中意外捕获本机工作区路径**：`privacy:audit` 捕获 `reports/SEARCH-GROWTH-REPORT.json` 内含 Vitest 打印的本机绝对路径；已在 `scripts/growth-weekly.ts` 添加路径脱敏函数，复测 **0 violations**。
3. **视觉实景截图巡检修复**：审阅桌面与移动端实景截图后，修复页脚暗色横向 Logo `viewBox` 宽度裁切问题，将首页 3 张实用指南卡片切换为 `loading="eager"` 并为移动端首屏提示增加深色半透底衬提升对比度。
4. **Playwright 首次 Pagefind WASM 加载等待**：将固定 `350ms` 延迟改为显式等待 `#pf-status` 渲染结果状态，并隔离预期 404 测试日志，最终实现 **21/21 全通过、0 控制台报错、0 失败资源**。
5. **Apache 2.4 实机测试捕获 `mod_filter` 隐患**：使用本机 `Apache/2.4.56` 启动隔离环回实例实测 `.htaccess` 时，发现未加载 `mod_filter` 直接执行 `AddOutputFilterByType` 会导致 HTTP 500；已在 `public/.htaccess.example` 与部署文档中添加 `<IfModule mod_filter.c>` 嵌套守卫，复测 **8/8 全通过**。

## 3. 未完成项、剩余风险与下一步所需条件

- **未完成 / 待真人审核项**：
  1. `NEEDS_HUMAN_REVIEW`：光速云（`JC-001`）原始推广链接与优惠码 `AMM` 及 79 家品牌实时结算价/退款政策核验。
  2. `NOT_RUN`：Google 马来西亚简体中文与 Bing 中国大陆指定市场真实 Top 10 SERP 快照导入（需授权站长数据或合法人工采样）。
  3. `NOT_RUN`：其余 5 个规划站点正文级跨站相似度查重（需提供真实站点语料）。
  4. `NOT_RUN`：真实线上 Apache 主机 `.htaccess` / 301 / WASM MIME 实机测试（需目标服务器与站长上线授权）。
- **剩余风险**：全部 560 条套餐价格与 28 份客户端入口均为 2026-12 静态核对快照，若在正式公开前间隔较久，存在价格与版本漂移风险，上线前建议先执行一次 `npm run growth:weekly` 并人工核对重点页面。
