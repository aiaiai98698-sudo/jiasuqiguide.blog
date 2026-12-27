# 命名与易混词合规审计报告（TERMINOLOGY-COMPLIANCE-AUDIT）

- **审计日期**：2026-12-27
- **扫描范围**：`dist/` 全部 **131** 个静态 HTML 页面
- **词库基线**：**13** 类 / **208** 个中英对照词条 + **6** 条易混词护栏
- **综合结论**：`PASS`

| 检查项 | 规则主题 | 状态 | 核验证据 | 异常命中 |
| --- | --- | --- | --- | --- |
| `RULE-01` | Jichang 与 Airport 语境区分 | `PASS` | 英文品牌为 AccelGuide，中文品牌为 加速器指南；全站 131 页 <title> 中无单独使用 Airport 引起航空歧义的情况。 | 0 |
| `RULE-02` | Guide、Picks、Ranking、Directory 与 Recommend 语义边界 | `PASS` | 首页定位指南（Guide），/recommend/ 承接场景分流与筛选（支持不购买），/brands/ 明确标注资料目录（Directory），无虚假客观综合排行榜。 | 0 |
| `RULE-03` | Review、Lab 与“品牌档案”实测边界 | `PASS` | 79 家品牌详情页明确标注“品牌档案 / 资料摘录”，未开展大规模在线实测时绝不冒称 Lab 实验室实测结论。 | 0 |
| `RULE-04` | Price、Pricing、Tracker 与年付折算/按次流量红线 | `PASS` | 全站 HTML 与 plans.json 均严格区分 Upfront Cost（首次实付金额）与 Monthly Equivalent（折算月均），轻量B版 monthlyPurchasePrice=null，永久C套餐标记 ONE_TIME_TRAFFIC（共247GB一次性额度），无伪造历史价格追踪曲线。 | 0 |
| `RULE-05` | Fast、Stable、Best、Free、Premium 预期约束与推广位隔离 | `PASS` | 全站无绝对化加速承诺；45 家非推广品牌（JC-035–JC-079）推广链接数量=0；推广区均附带佣金披露说明。 | 0 |
| `RULE-06` | Clash 等开源软件项目名与非官方站区分 | `PASS` | /clients/ 及其六大平台子页明确拆分内核、代理客户端软件授权与机场订阅服务，仅标注官方发行来源，不冒充软件官网。 | 0 |
| `LEX-COVERAGE` | 中英术语静态 HTML 收录覆盖（13 类 208 词） | `PASS` | /methodology/ 静态 HTML 已收录 208 / 208 个中英对照词条，并由 Pagefind 索引支持双语检索。 | 0 |
