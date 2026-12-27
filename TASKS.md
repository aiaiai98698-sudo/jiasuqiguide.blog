# TASKS.md — 工程任务台账

| taskId | phase | description | priority | dependencies | status | files | evidence / command | exitCode | failureReason | nextAction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-001 | Phase 00 | 核对工作目录与 9 份实际资料文件，输出 DATA-AUDIT.md | P0 | — | `PASS` | `DATA-AUDIT.md`, `scripts/data-audit.ts` | `npm run data:audit` | 0 | — | 保留 2 份未单独提供文件的诚实记录 |
| T-002 | Phase 01 | 完成站群边界、关键词归属、6 竞品拆解与关键词主表 | P0 | T-001 | `PASS` | `reports/SITE-REGISTRY.json`, `reports/KEYWORD-OWNERSHIP.json`, `reports/COMPETITORS.json`, `data-private/keywords/KEYWORD-MASTER.json` | `npm run keywords:audit && npm run pages:matrix && npm run serp:import` | 0 | — | 获授权后导入真实站长/SERP 数据 |
| T-003 | Phase 01 | Google 马来西亚与 Bing 中国大陆首轮 20 词自动 Top10 快照 | P1 | T-002 | `NOT_RUN` | `data-private/serp/SERP-SNAPSHOTS.json` | 本期无付费 API 且禁绕反爬 | — | 无合法自动抓取授权 | 后续通过模板 CSV 人工或授权站长导入 |
| T-004 | Phase 01 | 跨站正文哈希与 TF-IDF 相似度比对 | P1 | T-002 | `NOT_RUN` | `reports/CROSS-SITE-AUDIT.json` | 缺少其他 5 站真实线上正文 | — | 其他站未取得真实工程 | 获取其他站语料后运行比对 |
| T-005 | Phase 02 | 搭建 Astro+TS 工程、设计系统、原创风帆视觉与十段首页 | P0 | T-001 | `PASS` | `astro.config.mjs`, `src/styles/*`, `public/brand/*`, `public/images/*`, `src/pages/index.astro` | `npm run check && npm run build:production` | 0 | — | — |
| T-006 | Phase 03 | 导入 79 家品牌、560 套餐、28 客户端并验证 45 家非推广隔离 | P0 | T-001 | `PASS` | `scripts/data-import.ts`, `scripts/data-validate.ts`, `src/data/approved/*` | `npm run data:import && npm run data:validate` | 0 | — | 真人核验实时结算页与优惠码 AMM |
| T-007 | Phase 03 | 建成 3 组 24 个实质专题、79 品牌档案与光速云深度评测 | P0 | T-005, T-006 | `PASS` | `src/pages/**/*.astro` | 123 页构建，`links:audit` 0 断链 | 0 | — | — |
| T-008 | Phase 03 | 完成 `/billing/` 单页万字级核心支柱（>=10,000 去重有效汉字） | P0 | T-007 | `PASS` | `src/content/buying/billing-pillar.ts`, `src/pages/billing.astro` | `npm run content:audit` 实测 10,861 汉字 | 0 | — | — |
| T-009 | Phase 04 | 复算 79 家计费方式（33/79）并建成三项原创研究与 12 图表组件 | P0 | T-006 | `PASS` | `scripts/research-recalculate.ts`, `src/pages/research/*`, `src/components/charts/*` | `npm run research:recalculate` | 0 | — | — |
| T-010 | Phase 05 | 开发 3 项核心工具、5 项辅助工具、Pagefind 与推广关闭开关 | P0 | T-005, T-006 | `PASS` | `src/pages/tools/*`, `src/pages/search.astro`, `src/components/tools/*` | `npm test && npm run test:e2e` + `AFFILIATE_ENABLED=false` 验证 | 0 | — | — |
| T-011 | Phase 06 | 全链路门禁（生产/预览双检、SEO/FAQ 同步、隐私金丝雀、Playwright 5 视口） | P0 | T-007..T-010 | `PASS` | `scripts/release-check.ts`, `scripts/e2e-verify.ts`, `reports/*` | `npm run release:check && npm run test:e2e` | 0 | — | — |
| T-012 | Phase 06 | 本地同构 Apache 2.4.56 `.htaccess` 实机环回验证（生产线上主机待授权） | P1 | T-011 | `PASS`（本地同构） | `scripts/apache-verify.ts`, `reports/APACHE-LOCAL-VERIFY.json`, `public/.htaccess.example` | `npm run apache:verify` (8/8 PASS) | 0 | — | 获部署授权后在生产主机复用验证 |
| T-013 | Phase 07 | 光速云及 34 家推广资料人工核验并启用合规外链 | P0 | T-006 | `PASS` | `src/data/approved/commercial.json`, `src/pages/index.astro`, `src/pages/brands/*` | 站长确认有效，启用 `nofollow sponsored noopener` 且通过推广关闭与 45 家非推广隔离校验 | 0 | — | — |
| T-014 | Phase 07 | 交付报告整理、纯净源码包打包与交接文档 | P0 | T-011 | `PASS` | `README.md`, `reports/ACCEPTANCE.md`, `HANDOFF.md`, `private-release/jiasuqiguide-blog-src.zip` | 清理旧包后生成单一源码轻量 ZIP | 0 | — | 交付站长审核 |
