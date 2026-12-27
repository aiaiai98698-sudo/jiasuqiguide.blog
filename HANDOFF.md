# HANDOFF.md — 私有工程交付与交接清单

- **交付项目**：加速器指南（AccelGuide / `jiasuqiguide.blog`）V4.1
- **交付日期**：2026-12-27
- **交付性质**：本地私有工程源码、本地构建产物、自动化审计报告、浏览器截图与轻量纯源码压缩包（未执行任何未授权线上部署或索引提交）

## 1. 交付物总览

| 交付类别 | 路径 | 说明 |
| --- | --- | --- |
| 核心源码与配置 | `src/`, `public/`, `astro.config.mjs`, `package.json`, `package-lock.json`, `.node-version` | 干净目录执行 `npm install && npm run build:production` 可完整复现 |
| 私有原始与标准化库 | `data-private/` | 含 79 家品牌、560 套餐、28 客户端、研究 CSV/JSON、SERP 模板与隔离金丝雀（不入公开产物） |
| 自动化脚本与单测 | `scripts/`, `tests/` | 覆盖全部 28 条工程命令与 21 项单元测试 |
| 生产/预览构建产物 | `dist/`（可收录）, `dist-preview/`（禁止收录） | 均已集成 Pagefind 中文索引（121 页，17,771 词） |
| 审计与验收报告 | `reports/ACCEPTANCE.md`, `reports/*.json`, `DATA-AUDIT.md` | 全部指标由脚本真实输出，零虚构 |
| 浏览器实测截图 | `screenshots/*.png` | 覆盖 5 个视口与工具/研究/搜索/评测页面实景截图 |
| 运维与部署手册 | `docs/APACHE-DEPLOYMENT.md`, `docs/MAINTENANCE-AND-ROLLBACK.md`, `docs/KNOWLEDGE-FUSION-REPORT.md` | 含 Apache `.htaccess` 与 VirtualHost 两种部署方案 |
| 纯净轻量源码包 | `private-release/jiasuqiguide-blog-src.zip` | 排除 `node_modules/`、构建产物与截图，解压即可还原 |

## 2. 交接给真人审核的三项待办（上线前必核）

1. **`NEEDS_HUMAN_REVIEW`（P0）**：核验光速云（`JC-001`）原始推广链接 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`、优惠码 `AMM` 与 7 档实时结算价；确认无误后再决定是否在 `src/data/approved/commercial.json` 中启用跳转。
2. **`NOT_RUN`（P1）**：获取合法授权后，向 `data-private/serp/import-template.csv` 导入 Google 马来西亚与 Bing 中国大陆首轮 20 词真实快照，以及其余 5 个规划站的真实正文语料以完成跨站相似度查重。
3. **`NOT_RUN`（P1）**：在目标生产 Apache 服务器就绪并获站长上线指令后，核对 `.htaccess`（或 VirtualHost）下的 HTTPS 301、404 与 `.wasm` MIME 类型，再执行上线与搜索引擎提交。
