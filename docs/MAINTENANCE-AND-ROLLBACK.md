# 维护、每周更新与回滚操作手册

- **运行环境**：Node.js >= 20（`.node-version` 已锁定 `22`），npm 10+

## 1. 日常开发与本地验证命令

```bash
npm install
npm run dev                  # 仅监听 127.0.0.1:4321
npm run check                # Astro 与 TypeScript 严格类型检查
npm test                     # 21 项单元测试（涵盖 19 条强制计算与反例规则）
npm run data:import          # 从 data-private/raw/ 重新导入 79 家品牌、560 套餐与 28 客户端
npm run data:validate        # 校验品牌顺序、45 家非推广隔离与 33/79 基准
npm run research:recalculate # 独立复算 33/79 与不限时/一次性统计
npm run build:production     # 生产默认可收录构建（dist/ + Pagefind）
npm run build:preview        # 预览禁止收录构建（dist-preview/，INDEXABLE=false）
npm run release:check        # 全链路发布门禁（含 SEO/内容/内链/隐私/预览双检）
npm run test:e2e             # Playwright 真实 Chrome 多视口与交互工具验收
```

## 2. 手动每周更新流程（离线安全模式）

```bash
npm run growth:weekly        # 默认 --offline，不发外部请求、不自动发布、不自动提交索引
```

如需人工更新 79 家品牌价格或 SERP 采样：
1. 将最新文本放入 `data-private/raw/` 或按模板填写 `data-private/serp/import-template.csv`。
2. 运行 `npm run growth:weekly` 生成增量审计与 `reports/SEARCH-GROWTH-REPORT.json`。
3. 核对 `reports/PAGE-UPGRADE-QUEUE.json` 中的 P0/P1 升级事项并由真人审核签字。
4. 仅在人工复核后运行 `npm run release:check && npm run test:e2e`。

## 3. 推广开关与紧急回退

- **全局关闭所有商业推广位验证**：`AFFILIATE_ENABLED=false npm run build:production`
- **启用光速云真实跳转前条件**：须真人逐一核实结算页价格、优惠码 `AMM` 状态与推广链接可用性，再修改 `src/data/approved/commercial.json` 中 `enabled` 状态并重跑全套门禁。
- **Git 回滚**：`git log --oneline` 定位基线提交，使用 `git revert <commit>` 或切换发布目录软链接完成回退。
