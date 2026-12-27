function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface VideoTrafficInput {
  bitrateMbps: number;
  hours: number;
}

export interface VideoTrafficResult {
  valid: boolean;
  error?: string;
  decimalGB: number;
  gibibytes: number;
  isSimulation: true;
  formulaText: string;
  caveat: string;
}

/**
 * Decimal GB formula: bitrateMbps * 3600 * hours / 8000 (Test Case 7: 8Mbps * 2h = 7.2GB)
 */
export function calculateVideoTraffic(input: VideoTrafficInput): VideoTrafficResult {
  const { bitrateMbps, hours } = input;
  if (!Number.isFinite(bitrateMbps) || !Number.isFinite(hours) || bitrateMbps < 0 || hours < 0) {
    return {
      valid: false,
      error: '码率与观看时长必须为非负数值。',
      decimalGB: 0,
      gibibytes: 0,
      isSimulation: true,
      formulaText: '流量(GB) = 码率(Mbps) × 3600 × 小时 ÷ 8000',
      caveat: '输入无效。',
    };
  }
  const decimalGB = round2((bitrateMbps * 3600 * hours) / 8000);
  const gibibytes = round2((bitrateMbps * 3600 * hours) / (8 * 1024));
  return {
    valid: true,
    decimalGB,
    gibibytes,
    isSimulation: true,
    formulaText: `${bitrateMbps} Mbps × 3600 × ${hours} 小时 ÷ 8000 = ${decimalGB} GB（模拟输入估算）`,
    caveat: '本结果为模拟输入估算。平台官方推荐网速通常高于实际平均视频码率，实际流量还会受自适应码率（ABR）、HDR 与多音轨影响。',
  };
}

export type FileSizeUnit = 'MB' | 'GB' | 'GiB' | 'TB';
export type SpeedUnit = 'Mbps' | 'MB/s';

export interface TransferTimeInput {
  fileSize: number;
  sizeUnit: FileSizeUnit;
  speedValue: number;
  speedUnit: SpeedUnit;
}

export interface TransferTimeResult {
  valid: boolean;
  error?: string;
  totalMegabits: number;
  effectiveMbps: number;
  theoreticalSeconds: number | null;
  formattedDuration: string;
  overheadRangeFormatted: string;
  caveat: string;
}

export function formatDurationSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '不可计算';
  if (sec < 60) return `${round2(sec)} 秒`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  if (h > 0) return `${h} 小时 ${m} 分 ${s} 秒`;
  return `${m} 分 ${s} 秒`;
}

export function calculateTransferTime(input: TransferTimeInput): TransferTimeResult {
  const { fileSize, sizeUnit, speedValue, speedUnit } = input;
  if (!Number.isFinite(fileSize) || !Number.isFinite(speedValue) || fileSize < 0 || speedValue <= 0) {
    return {
      valid: false,
      error: '文件大小须为非负数，有效速率必须大于 0。',
      totalMegabits: 0,
      effectiveMbps: 0,
      theoreticalSeconds: null,
      formattedDuration: '不可计算',
      overheadRangeFormatted: '不可计算',
      caveat: '速率为 0 或非法值时不可计算耗时。',
    };
  }
  let bytes = 0;
  switch (sizeUnit) {
    case 'MB': bytes = fileSize * 1e6; break;
    case 'GB': bytes = fileSize * 1e9; break;
    case 'GiB': bytes = fileSize * 1024 ** 3; break;
    case 'TB': bytes = fileSize * 1e12; break;
  }
  const totalMegabits = (bytes * 8) / 1e6;
  const effectiveMbps = speedUnit === 'Mbps' ? speedValue : speedValue * 8;
  const theoreticalSeconds = round2(totalMegabits / effectiveMbps);
  const lowActual = theoreticalSeconds * 1.1;
  const highActual = theoreticalSeconds * 1.3;

  return {
    valid: true,
    totalMegabits: round2(totalMegabits),
    effectiveMbps: round2(effectiveMbps),
    theoreticalSeconds,
    formattedDuration: formatDurationSeconds(theoreticalSeconds),
    overheadRangeFormatted: `${formatDurationSeconds(lowActual)} ～ ${formatDurationSeconds(highActual)}`,
    caveat: '1 MB/s = 8 Mbps，1 GiB ≈ 1.0737 GB。实际传输受 TCP/TLS 协议开销、小文件数量、磁盘写入与跨网限速影响，通常比理论值多出 10%–30% 或更高。',
  };
}

export interface LiveStreamBudgetInput {
  videoKbps: number;
  audioKbps: number;
  headroomMultiplier: number; // e.g. 1.35 to 1.5
}

export interface LiveStreamBudgetResult {
  valid: boolean;
  error?: string;
  totalBitrateMbps: number;
  recommendedUploadMbps: number;
  hourlyTrafficGB: number;
  isSimulation: true;
  note: string;
}

export function calculateLiveStreamBudget(input: LiveStreamBudgetInput): LiveStreamBudgetResult {
  const { videoKbps, audioKbps, headroomMultiplier } = input;
  if (
    !Number.isFinite(videoKbps) ||
    !Number.isFinite(audioKbps) ||
    !Number.isFinite(headroomMultiplier) ||
    videoKbps < 0 ||
    audioKbps < 0 ||
    headroomMultiplier < 1
  ) {
    return {
      valid: false,
      error: '码率须为非负数，安全余量倍数须 ≥ 1。',
      totalBitrateMbps: 0,
      recommendedUploadMbps: 0,
      hourlyTrafficGB: 0,
      isSimulation: true,
      note: '参数无效。',
    };
  }
  const totalBitrateMbps = round2((videoKbps + audioKbps) / 1000);
  const recommendedUploadMbps = round2(totalBitrateMbps * headroomMultiplier);
  const hourlyTrafficGB = round2((totalBitrateMbps * 3600) / 8000);
  return {
    valid: true,
    totalBitrateMbps,
    recommendedUploadMbps,
    hourlyTrafficGB,
    isSimulation: true,
    note: `总推流码率 ${totalBitrateMbps} Mbps，按 ${headroomMultiplier}× 稳定余量建议持续上行带宽 ≥ ${recommendedUploadMbps} Mbps；单小时上行流量约 ${hourlyTrafficGB} GB（模拟估算）。`,
  };
}

export type ResetRuleType =
  | 'NATURAL_MONTH'
  | 'PURCHASE_DAY'
  | 'FIXED_30_DAYS'
  | 'DAILY'
  | 'ONE_TIME'
  | 'UNKNOWN';

export interface ResetCalendarInput {
  startDateISO: string; // YYYY-MM-DD
  ruleType: ResetRuleType;
  timezone: string;
  cycles?: number;
}

export interface ResetCalendarResult {
  valid: boolean;
  error?: string;
  ruleType: ResetRuleType;
  ruleLabel: string;
  timezone: string;
  dates: string[];
  notes: string[];
}

function daysInMonthUTC(year: number, monthIndex0: number): number {
  return new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
}

function fmtDateUTC(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateResetCalendar(input: ResetCalendarInput): ResetCalendarResult {
  const cycles = Math.min(Math.max(input.cycles ?? 6, 1), 12);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.startDateISO.trim());
  if (!m) {
    return {
      valid: false,
      error: '起始日期格式无效，请使用 YYYY-MM-DD。',
      ruleType: input.ruleType,
      ruleLabel: '日期无效',
      timezone: input.timezone,
      dates: [],
      notes: [],
    };
  }
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const base = new Date(Date.UTC(year, month, day));
  if (base.getUTCFullYear() !== year || base.getUTCMonth() !== month || base.getUTCDate() !== day) {
    return {
      valid: false,
      error: '输入的日历日期不存在（例如非闰年 2 月 29 日）。',
      ruleType: input.ruleType,
      ruleLabel: '日期无效',
      timezone: input.timezone,
      dates: [],
      notes: [],
    };
  }

  const dates: string[] = [];
  const notes: string[] = [];

  switch (input.ruleType) {
    case 'UNKNOWN':
      return {
        valid: true,
        ruleType: 'UNKNOWN',
        ruleLabel: '未知规则（禁止擅自推断刷新日）',
        timezone: input.timezone,
        dates: [],
        notes: [
          '当前服务商未明确披露刷新机制，按照证据规范不得自行推定为自然月 1 日或购买日。',
          '请在服务商控制台或结算条款中确认“流量刷新日”、“套餐到期日”与“自动扣款日”三者是否分离。',
        ],
      };
    case 'ONE_TIME':
      return {
        valid: true,
        ruleType: 'ONE_TIME',
        ruleLabel: '一次性流量包（不周期刷新）',
        timezone: input.timezone,
        dates: [],
        notes: [
          `起始购买日为 ${input.startDateISO}，该套餐为一次性总量，不会按月或每 30 天重新补满流量。`,
          '请单独核对套餐是否带有总有效期限制（例如 180 天/365 天过期或标称长期有效）。',
        ],
      };
    case 'NATURAL_MONTH':
      for (let i = 1; i <= cycles; i++) {
        const d = new Date(Date.UTC(year, month + i, 1));
        dates.push(fmtDateUTC(d));
      }
      notes.push(`按自然月每月 1 日刷新（基准时区：${input.timezone}），首月若在月中购买，往往存在首期天数不足一整月的情况。`);
      return { valid: true, ruleType: 'NATURAL_MONTH', ruleLabel: '自然月 1 日刷新', timezone: input.timezone, dates, notes };
    case 'PURCHASE_DAY':
      for (let i = 1; i <= cycles; i++) {
        const targetYear = year + Math.floor((month + i) / 12);
        const targetMonth = (month + i) % 12;
        const maxDay = daysInMonthUTC(targetYear, targetMonth);
        const actualDay = Math.min(day, maxDay);
        dates.push(fmtDateUTC(new Date(Date.UTC(targetYear, targetMonth, actualDay))));
      }
      notes.push(`按购买日每月 ${day} 日刷新（基准时区：${input.timezone}）。`);
      if (day >= 29) {
        notes.push('月末边界提示：遇到 2 月（平年 28 天 / 闰年 29 天）或 30 天小月时，本模拟按当月最后一天顺延展示；实际是否顺延至次月 1 日以服务商后台规则为准。');
      }
      return { valid: true, ruleType: 'PURCHASE_DAY', ruleLabel: '购买日按月刷新', timezone: input.timezone, dates, notes };
    case 'FIXED_30_DAYS':
      for (let i = 1; i <= cycles; i++) {
        const d = new Date(base.getTime() + i * 30 * 86400000);
        dates.push(fmtDateUTC(d));
      }
      notes.push(`按固定每 30 天循环刷新（基准时区：${input.timezone}），遇到 31 天大月刷新日会提前 1 天，遇到 2 月会延后 1–2 天。`);
      return { valid: true, ruleType: 'FIXED_30_DAYS', ruleLabel: '固定 30 天周期刷新', timezone: input.timezone, dates, notes };
    case 'DAILY':
      for (let i = 1; i <= cycles; i++) {
        const d = new Date(base.getTime() + i * 86400000);
        dates.push(fmtDateUTC(d));
      }
      notes.push(`按日刷新（基准时区：${input.timezone}），通常以面板设定的 00:00 跨日重置。`);
      return { valid: true, ruleType: 'DAILY', ruleLabel: '每日重置', timezone: input.timezone, dates, notes };
  }
}
