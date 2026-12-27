export interface ExperienceSample {
  sampleId: string;
  timestamp: string;
  timezone: string;
  scenario: string;
  target: string;
  device: string;
  operatingSystem: string;
  networkType: string;
  ispOptional?: string;
  locationOptional?: string;
  serviceMode: 'BEFORE' | 'AFTER';
  measurementMethod: string;
  latencyMs: number | null;
  jitterMs: number | null;
  packetLossPct: number | null;
  downloadMbps: number | null;
  uploadMbps: number | null;
  attempts?: number | null;
  successes?: number | null;
  failures?: number | null;
  subjectiveExperience?: string;
  limitations?: string;
}

export interface MetricDelta {
  metric: string;
  before: number | null;
  after: number | null;
  delta: number | null;
  relativePct: number | null;
  unit: string;
  direction: 'IMPROVED' | 'WORSENED' | 'UNCHANGED' | 'UNKNOWN';
  displayText: string;
}

export interface ExperienceComparisonResult {
  comparable: boolean;
  mismatchReasons: string[];
  causalConclusionAllowed: boolean;
  latency: MetricDelta;
  jitter: MetricDelta;
  packetLoss: MetricDelta;
  download: MetricDelta;
  upload: MetricDelta;
  sampleWarning: string;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function calcLowerIsBetter(
  metric: string,
  before: number | null,
  after: number | null,
  unit: string,
  usePercentagePoints = false
): MetricDelta {
  if (before === null || after === null || !Number.isFinite(before) || !Number.isFinite(after)) {
    return {
      metric,
      before,
      after,
      delta: null,
      relativePct: null,
      unit,
      direction: 'UNKNOWN',
      displayText: '缺少数据，无法比较',
    };
  }
  // Baseline minus after: positive = improved, negative = worsened (never hidden)
  const delta = round2(before - after);
  const relativePct = before > 0 ? round2((delta / before) * 100) : null;
  const direction = delta > 0 ? 'IMPROVED' : delta < 0 ? 'WORSENED' : 'UNCHANGED';

  if (usePercentagePoints) {
    const absDelta = Math.abs(delta);
    const dirText = delta > 0 ? `下降 ${absDelta} 个百分点` : delta < 0 ? `上升 ${absDelta} 个百分点` : '无变化（0 个百分点）';
    return {
      metric,
      before,
      after,
      delta,
      relativePct,
      unit: '个百分点',
      direction,
      displayText: dirText,
    };
  }

  const relText = relativePct === null ? '相对变化不可计算（基线为 0）' : `相对变化 ${relativePct > 0 ? '+' : ''}${relativePct}%`;
  const dirText =
    delta > 0
      ? `改善 ${delta} ${unit}（${relText}）`
      : delta < 0
      ? `变差 ${Math.abs(delta)} ${unit}（${relText}）`
      : `无变化（0 ${unit}）`;
  return {
    metric,
    before,
    after,
    delta,
    relativePct,
    unit,
    direction,
    displayText: dirText,
  };
}

function calcHigherIsBetter(
  metric: string,
  before: number | null,
  after: number | null,
  unit: string
): MetricDelta {
  if (before === null || after === null || !Number.isFinite(before) || !Number.isFinite(after)) {
    return {
      metric,
      before,
      after,
      delta: null,
      relativePct: null,
      unit,
      direction: 'UNKNOWN',
      displayText: '缺少数据，无法比较',
    };
  }
  const delta = round2(after - before);
  const relativePct = before > 0 ? round2((delta / before) * 100) : null;
  const direction = delta > 0 ? 'IMPROVED' : delta < 0 ? 'WORSENED' : 'UNCHANGED';
  const relText = relativePct === null ? '相对变化不可计算（基线为 0）' : `相对变化 ${relativePct > 0 ? '+' : ''}${relativePct}%`;
  const dirText =
    delta > 0
      ? `提升 ${delta} ${unit}（${relText}）`
      : delta < 0
      ? `下降 ${Math.abs(delta)} ${unit}（${relText}）`
      : `无变化（0 ${unit}）`;
  return {
    metric,
    before,
    after,
    delta,
    relativePct,
    unit,
    direction,
    displayText: dirText,
  };
}

export function compareExperienceSamples(
  before: ExperienceSample,
  after: ExperienceSample,
  totalSamplePairs = 1
): ExperienceComparisonResult {
  const mismatchReasons: string[] = [];

  if (before.device.trim().toLowerCase() !== after.device.trim().toLowerCase()) {
    mismatchReasons.push(`测试设备不一致（使用前：${before.device}；使用后：${after.device}）`);
  }
  if (before.networkType.trim().toLowerCase() !== after.networkType.trim().toLowerCase()) {
    mismatchReasons.push(`网络类型不一致（使用前：${before.networkType}；使用后：${after.networkType}）`);
  }
  if (before.target.trim().toLowerCase() !== after.target.trim().toLowerCase()) {
    mismatchReasons.push(`测试目标不一致（使用前：${before.target}；使用后：${after.target}）`);
  }
  if (before.operatingSystem.trim().toLowerCase() !== after.operatingSystem.trim().toLowerCase()) {
    mismatchReasons.push(`操作系统不一致（使用前：${before.operatingSystem}；使用后：${after.operatingSystem}）`);
  }

  const comparable = mismatchReasons.length === 0;
  const sampleWarning =
    totalSamplePairs < 3
      ? `当前仅有 ${totalSamplePairs} 组对照记录，样本量较少，仅作当次观察，不可推导出长期稳定性结论。`
      : `当前累计 ${totalSamplePairs} 组对照记录，请仍结合不同时段（尤其晚高峰与工作日/周末）复核。`;

  return {
    comparable,
    mismatchReasons,
    causalConclusionAllowed: comparable,
    latency: calcLowerIsBetter('往返延迟', before.latencyMs, after.latencyMs, 'ms', false),
    jitter: calcLowerIsBetter('网络抖动', before.jitterMs, after.jitterMs, 'ms', false),
    packetLoss: calcLowerIsBetter('丢包率', before.packetLossPct, after.packetLossPct, '%', true),
    download: calcHigherIsBetter('下载速率', before.downloadMbps, after.downloadMbps, 'Mbps'),
    upload: calcHigherIsBetter('上传速率', before.uploadMbps, after.uploadMbps, 'Mbps'),
    sampleWarning,
  };
}

export function containsSensitiveCredential(text: string): boolean {
  const patterns = [
    /ss:\/\/|vmess:\/\/|vless:\/\/|trojan:\/\/|hysteria2?:\/\//i,
    /token=[a-z0-9_-]{12,}/i,
    /password\s*[:=]/i,
    /subscribe\?token=/i,
  ];
  return patterns.some((p) => p.test(text));
}

export function exportSamplesToCSV(samples: ExperienceSample[]): string {
  const headers = [
    'sampleId', 'timestamp', 'timezone', 'scenario', 'target', 'device', 'operatingSystem',
    'networkType', 'serviceMode', 'measurementMethod', 'latencyMs', 'jitterMs',
    'packetLossPct', 'downloadMbps', 'uploadMbps', 'subjectiveExperience', 'limitations'
  ];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = samples.map((s) => headers.map((h) => esc((s as unknown as Record<string, unknown>)[h])).join(','));
  return [headers.join(','), ...rows].join('\n');
}
