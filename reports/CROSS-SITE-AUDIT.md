# 跨站定位与查重审查报告（CROSS-SITE-AUDIT）

- **审查日期**：2026-12-27
- **语料查重状态**：`NOT_RUN`（已完成 6 站分工、口述拼写评估与易混词护栏登记；其余 5 个规划站点尚未提供真实线上正文语料，禁止在无样本下宣称完成正文哈希或 TF-IDF 查重）
- **归属边界**：本站 `jiasuqiguide.blog`（加速器指南 / AccelGuide）独立承接“加速器消费判断、场景排查、计费机制、首付试算与购买前后体验验证”，详见 `reports/KEYWORD-OWNERSHIP.csv` 与 `reports/SITE-REGISTRY.json`。

## 六站差异化分工与命名口述核对表

| 站点域名 | 品牌名（中/英） | 一句话独立回答的问题 | 可核验独立交付 | 口述拼写与易混词提示 | 语料查重状态 |
| --- | --- | --- | --- | --- | --- |
| `airporttop.com` | 机场排行（规划） / AirportTop | 按公开评分规则对比主流机场的综合排序与多维表现 | 明确排序标准、剔除推广权重与可复核的多维评分记录 | Airport 面向英文读者易联想航空出行，面向中文读者需配中文副标题并标明“机场代理服务”语境 | `NOT_RUN` |
| `jichangchoice.com` | 机场甄选（规划） / JichangChoice | 按首付预算、流量周期与购买门槛筛选匹配套餐 | 实付金额、续费条款、价格来源与核验日期 | Jichang 为中文拼音，适合中文圈精准识别；Choice 偏筛选决策，建议配中文副标题明确“条件与预算筛选” | `NOT_RUN` |
| `clashroutenode.com` | Clash 路由与节点（规划） / ClashRouteNode | 讲解 Clash/Mihomo 规则分流、节点路由策略与订阅配置原理 | 可复现规则片段、内核版本对照与配置验证记录 | 包含三词组合较长，口述拼写成本略高；站点定位需突出规则与路由技术 | `NOT_RUN` |
| `tizirecommend.com` | 梯子精选与迁移（规划） / TiziRecommend | 帮中文用户完成跨设备选型、多端同步与服务平滑迁移 | 入选条件、适用人群、限制说明与迁移核对清单 | Tizi 面向中文口语直觉强；Recommend 为动词，站内栏目名建议用“精选（Picks）”或“方案（Recommendations）” | `NOT_RUN` |
| `jiasuqiclash.com` | 代理软件与排障（规划） / JiasuqiClash | 按系统与报错现象解决代理客户端安装、订阅更新超时与本地设置故障 | 可复现环境、具体报错信息、核对步骤与验证结果 | 拼音+项目名组合，须在页头及页脚显式声明与 Clash 开源团队无官方隶属关系 | `NOT_RUN` |
| `jiasuqiguide.blog` | 加速器指南 / AccelGuide | 先判断有没有必要买加速器，再按使用场景、频率与真实首付核对计费规则与使用前后体验差异 | 79家品牌560条原始套餐库、33/79可复算计费研究、需求自测/首付试算/体验记录工具与六类事实分级 | 英文名 AccelGuide 简洁易拼且避开 Airport 航空歧义；中文名“加速器指南”一眼看懂主题，域名 jiasuqiguide.blog 与站点定位一致 | `ACTIVE_BASELINE` |
