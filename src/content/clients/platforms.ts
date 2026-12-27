export interface PlatformMeta {
  slug: string;
  label: string;
  matchTokens: string[];
  h1: string;
  title: string;
  description: string;
  answerFirst: string;
  costBarrier: string;
  keyChecks: string[];
}

export const CLIENT_PLATFORMS: PlatformMeta[] = [
  {
    slug: 'windows',
    label: 'Windows',
    matchTokens: ['Windows'],
    h1: 'Windows 代理与加速器客户端选择指南：软件费用、内核与安装前检查',
    title: 'Windows 加速器与代理客户端怎么选｜Clash Verge Rev / v2rayN / FlClash 费用与门槛｜加速器指南',
    description: '基于 28 份客户端知识库汇总 Windows 平台主流代理客户端（Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing 等），核对开源免费授权、Mihomo/sing-box 内核与系统代理/TUN 门槛。',
    answerFirst: 'Windows 平台主流第三方代理客户端（如 Clash Verge Rev、FlClash、v2rayN、Hiddify、Karing）均以开源免费为主，软件本身不产生额外订阅费，但也不附带任何节点或流量。安装前重点核对系统架构（x64/arm64）、官方仓库发布者签名以及是否需要管理员权限开启 TUN 模式。',
    costBarrier: '开源免费为主（0 元软件费；须另行准备合规订阅或自建节点配置）。',
    keyChecks: [
      '确认 64 位（x64）或 ARM64 系统架构匹配对应安装包',
      '区分系统代理（仅对遵循系统代理的应用生效）与 TUN 虚拟网卡（需管理员服务权限）',
      '切勿从非官方下载站获取二次打包安装程序，安装前核对 GitHub 官方 Releases',
    ],
  },
  {
    slug: 'macos',
    label: 'macOS',
    matchTokens: ['macOS'],
    h1: 'macOS 代理与加速器客户端选择指南：Apple Silicon、开源免费与商业授权对比',
    title: 'macOS / Mac 代理客户端怎么选｜开源免费与 Surge Mac 付费成本对比｜加速器指南',
    description: '汇总 macOS 平台支持的代理客户端，对比 Clash Verge Rev、FlClash、v2rayN 等开源免费方案与 Surge Mac 等商业付费软件的授权差异及 Apple Silicon/Intel 架构要求。',
    answerFirst: 'macOS 用户在开源免费客户端（Clash Verge Rev、FlClash、Hiddify、Clash Mi）与专业商业客户端（如 Surge Mac）之间拥有极大选择跨度。选型首要原则是区分“Apple Silicon（arm64）与 Intel（x86_64）安装包”以及“是否愿意为高级规则/抓包工具支付独立商业软件授权费”。',
    costBarrier: '开源客户端 0 元；商业级工具（如 Surge Mac）按独立授权收费且不含节点服务。',
    keyChecks: [
      '优先选择对应 Apple Silicon（M 系列）或 Universal 通用 DMG 安装包',
      '首次启用增强模式/TUN 需在 macOS 系统设置中授予网络扩展与辅助权限',
      '购买机场套餐不包含商业 macOS 客户端授权，核算预算时须单独列出',
    ],
  },
  {
    slug: 'android',
    label: 'Android',
    matchTokens: ['Android'],
    h1: 'Android 安卓代理与加速器客户端选择指南：APK 架构、VPN 权限与防后台强杀',
    title: 'Android 安卓代理客户端怎么选｜v2rayNG / FlClash / Karing / sing-box 对照｜加速器指南',
    description: '整理 Android 平台主流代理客户端（v2rayNG、FlClash、v2rayN 生态、Hiddify、Karing、sing-box for Android 等），核对 APK 架构、系统 VPN 接口与电池优化设置。',
    answerFirst: 'Android 端绝大多数主流代理客户端均为开源免费（如 v2rayNG、FlClash、Hiddify、Karing、sing-box for Android）。实际体验的常见障碍并非软件价格，而是选错 APK CPU 架构（主流手机多为 arm64-v8a）以及国产定制系统后台省电策略强杀代理进程导致断流。',
    costBarrier: '主流开源客户端均免费（不含节点流量）；部分商店渠道存在付费去广告或捐赠版。',
    keyChecks: [
      '下载 APK 时优先核对 arm64-v8a 架构与官方发布签名',
      'Android 系统同一时刻仅允许激活一个 VPN 接口，不可与系统级手游加速器同时叠加运行',
      '在系统电池管理中关闭对应客户端的后台省电限制，防止锁屏或切换应用时掉线',
    ],
  },
  {
    slug: 'ios',
    label: 'iOS / iPadOS',
    matchTokens: ['iOS'],
    h1: 'iOS / iPadOS 代理客户端选择与软件费用指南：Shadowrocket、Stash 与 Surge 成本拆解',
    title: 'iOS 苹果代理客户端怎么选｜Shadowrocket / Stash / Quantumult X / Surge 额外费用｜加速器指南',
    description: '面向 iPhone 与 iPad 用户拆解 iOS 代理客户端的商业软件附加费用、App Store 商店地区限制及免费替代方案，避免把客户端买断费误认为节点服务费。',
    answerFirst: 'iOS / iPadOS 是最容易产生“隐性软件额外支出”的平台：Shadowrocket、Stash、Quantumult X 与 Surge 5 均属于 App Store 独立商业付费软件，须在对应上架地区商店单独购买（且不含任何节点线路）。预算有限的用户也可核对 Hiddify、Karing、sing-box for iOS 等官方说明。',
    costBarrier: '存在显著独立商业软件费用（买断或订阅制，具体价格以对应地区 App Store 实时页面为准，且不包含节点）。',
    keyChecks: [
      '绝对不要以为买了 Shadowrocket 或 Stash 就自带加速节点',
      '在计费对比工具的“额外软件费用”栏中预先计入苹果端客户端支出',
      '注意 App Store 不同国家/地区的上架状态与内购自动续费管理路径',
    ],
  },
  {
    slug: 'linux',
    label: 'Linux',
    matchTokens: ['Linux'],
    h1: 'Linux 代理客户端选择指南：发行版包格式、桌面与网关差异',
    title: 'Linux 代理客户端怎么选｜DEB/RPM/AppImage 与 v2rayA/Clash Verge Rev 对照｜加速器指南',
    description: '梳理 Linux 桌面与无头服务器环境下的主流代理客户端（Clash Verge Rev、FlClash、v2rayA、sing-box 等），区分发行版打包格式、权限模型与内核兼容边界。',
    answerFirst: 'Linux 环境须先明确是“桌面图形环境（Ubuntu/Debian/Arch/Fedora）”还是“无桌面服务器/网关（推荐 WebUI 如 v2rayA 或纯内核服务）”。主流方案全部开源免费，选型关键在于匹配包格式（DEB/RPM/AppImage）、systemd 权限与内核 TUN 设备可用性。',
    costBarrier: '全部主流项目开源免费（0 元软件费，遵从各开源仓库许可协议）。',
    keyChecks: [
      '区分桌面 GUI（Clash Verge Rev / FlClash）与 Web 管理网关（v2rayA）',
      '核对发行版架构（x86_64 / aarch64）与 glibc 版本兼容要求',
      '遵循官方仓库安装指南与校验和验证，不使用来历不明的一键脚本镜像',
    ],
  },
  {
    slug: 'openwrt',
    label: 'OpenWrt 软路由',
    matchTokens: ['OpenWrt'],
    h1: 'OpenWrt 软路由代理客户端与硬件成本指南：OpenClash、PassWall2、Nikki 与 HomeProxy',
    title: 'OpenWrt 软路由客户端怎么选｜OpenClash / PassWall2 / HomeProxy 硬件与固件门槛｜加速器指南',
    description: '面向家庭多设备与游戏主机联机用户，核对 OpenWrt 平台四大路由插件（OpenClash、PassWall2、Nikki、HomeProxy）的固件、CPU/内存硬件成本与 firewall4 兼容前提。',
    answerFirst: '在 OpenWrt 路由器上部署 OpenClash、PassWall2、Nikki 或 HomeProxy 可让家庭多终端与游戏主机共享分流能力，但真实门槛在于“路由器硬件采购成本 + 固件与 firewall4（nftables）兼容性 + 持续维护时间”，并不适合零基础新手盲目折腾。',
    costBarrier: '插件开源免费，但需额外承担兼容 OpenWrt 的路由器硬件采购费（约百元至数百元）及电费维护成本。',
    keyChecks: [
      '确认路由器 CPU 架构、可用 Flash 存储与 RAM 内存（规则较重时低内存路由极易崩溃）',
      '核对 OpenWrt/ImmortalWrt 固件版本是旧版 iptables 还是新版 firewall4 (nftables)',
      '切勿将家庭路由器共享误认为允许跨户多人合租，须同时核对服务商并发与共享条款',
    ],
  },
];
