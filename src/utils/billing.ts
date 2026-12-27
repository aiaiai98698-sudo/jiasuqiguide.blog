export type BillingModel =
  | 'DURATION'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'YEARLY'
  | 'ONE_TIME_TRAFFIC'
  | 'SUBSCRIPTION_OTHER'
  | 'HYBRID'
  | 'UNKNOWN';

export type PauseEligibility = 'YES' | 'NO' | 'CONDITIONAL' | 'UNKNOWN';

export interface ActiveDayCostInput {
  observationDays: number;
  activeDays: number;
  hoursPerActiveDay: number;
  actualSpend: number;
  extraSoftwareCost?: number;
  actualTrafficGB?: number | null;
  remainingBalanceNote?: string;
}

export interface ActiveDayCostResult {
  valid: boolean;
  error?: string;
  observationDays: number;
  activeDays: number;
  activeHours: number;
  totalPeriodSpend: number;
  effectiveDailyCost: number | null;
  effectiveHourlyCost: number | null;
  activeDayRatio: number | null;
  idleDayRatio: number | null;
  effectiveTrafficCostPerGB: number | null;
  dailyCostLabel: string;
  hourlyCostLabel: string;
  isSimulation: boolean;
  notes: string[];
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateActiveDayCost(input: ActiveDayCostInput, isSimulation = true): ActiveDayCostResult {
  const { observationDays, activeDays, hoursPerActiveDay, actualSpend } = input;
  const extraSoftwareCost = input.extraSoftwareCost ?? 0;

  if (
    !Number.isFinite(observationDays) ||
    !Number.isFinite(activeDays) ||
    !Number.isFinite(hoursPerActiveDay) ||
    !Number.isFinite(actualSpend) ||
    !Number.isFinite(extraSoftwareCost) ||
    observationDays <= 0 ||
    activeDays < 0 ||
    hoursPerActiveDay < 0 ||
    actualSpend < 0 ||
    extraSoftwareCost < 0
  ) {
    return {
      valid: false,
      error: '输入包含非法值或负数，请检查观察周期、使用天数与费用。',
      observationDays: 0,
      activeDays: 0,
      activeHours: 0,
      totalPeriodSpend: 0,
      effectiveDailyCost: null,
      effectiveHourlyCost: null,
      activeDayRatio: null,
      idleDayRatio: null,
      effectiveTrafficCostPerGB: null,
      dailyCostLabel: '不可计算',
      hourlyCostLabel: '不可计算',
      isSimulation,
      notes: ['参数校验未通过，未输出估算值。'],
    };
  }

  const clampedActiveDays = Math.min(activeDays, observationDays);
  const activeHours = round2(clampedActiveDays * hoursPerActiveDay);
  const totalPeriodSpend = round2(actualSpend + extraSoftwareCost);

  const effectiveDailyCost = clampedActiveDays > 0 ? round2(totalPeriodSpend / clampedActiveDays) : null;
  const effectiveHourlyCost = activeHours > 0 ? round2(totalPeriodSpend / activeHours) : null;
  const activeDayRatio = round2(clampedActiveDays / observationDays);
  const idleDayRatio = round2((observationDays - clampedActiveDays) / observationDays);

  const trafficGB = input.actualTrafficGB;
  const effectiveTrafficCostPerGB =
    typeof trafficGB === 'number' && Number.isFinite(trafficGB) && trafficGB > 0
      ? round2(totalPeriodSpend / trafficGB)
      : null;

  const notes: string[] = [];
  if (clampedActiveDays === 0) {
    notes.push('实际使用天数为 0，有效使用日成本与小时成本标记为“不可计算”，不输出 Infinity 或 NaN。');
  }
  if (activeDays > observationDays) {
    notes.push(`输入的使用天数 (${activeDays}) 超过观察周期 (${observationDays})，已按观察周期上限计算。`);
  }
  if (observationDays === 28) {
    notes.push('当前按 4 周（28 天）观察期核算，不等同于固定自然月（28–31 天）。');
  }
  if (input.remainingBalanceNote) {
    notes.push(input.remainingBalanceNote);
  }

  return {
    valid: true,
    observationDays,
    activeDays: clampedActiveDays,
    activeHours,
    totalPeriodSpend,
    effectiveDailyCost,
    effectiveHourlyCost,
    activeDayRatio,
    idleDayRatio,
    effectiveTrafficCostPerGB,
    dailyCostLabel: effectiveDailyCost === null ? '不可计算' : `${effectiveDailyCost.toFixed(2)} 元/使用日`,
    hourlyCostLabel: effectiveHourlyCost === null ? '不可计算' : `${effectiveHourlyCost.toFixed(2)} 元/小时`,
    isSimulation,
    notes,
  };
}

export interface PlanCandidate {
  planId: string;
  brandName: string;
  planName: string;
  serviceCategory: 'GAME_ACCELERATOR' | 'AIRPORT_PROXY' | 'RETURN_SERVICE' | 'VPN' | 'OTHER';
  billingModel: BillingModel;
  initialPayment: number;
  billingPeriodMonths: number | null; // e.g., 1 for monthly, 12 for yearly, null for one-time / duration
  monthlyPurchaseAvailable: boolean;
  monthlyPurchasePrice: number | null;
  totalDurationHours: number | null;
  pauseEligibility: PauseEligibility;
  minChargeUnitMinutes: number | null;
  validityDays: number | null; // null = unknown or no expiry stated
  trafficAllowanceGB: number | null;
  trafficIsPeriodic: boolean; // false for one-time packs like 247GB total
  trafficMultiplier: number | null;
  extraSoftwareCost: number;
  verifiedAt: string | null;
  sourceLabel: string;
  unknownFeesNote?: string;
}

export interface UsageProfile {
  budget: number | null;
  weeklyDays: number;
  hoursPerDay: number;
  expectedMonths: number;
  expectedMonthlyTrafficGB: number;
}

export interface PlanEvaluation {
  planId: string;
  brandName: string;
  planName: string;
  billingModel: BillingModel;
  initialPayment: number;
  extraSoftwareCost: number;
  totalUpfrontOutlay: number;
  amortizedMonthlyCost: number | null;
  monthlyPurchaseAvailable: boolean;
  monthlyPurchaseWarning: string | null;
  withinBudget: boolean | null;
  estimatedPeriodSpend: number;
  effectiveDailyCost: number | null;
  effectiveHourlyCost: number | null;
  effectiveDailyLabel: string;
  effectiveHourlyLabel: string;
  remainingDurationHours: number | null;
  trafficShortfall: boolean;
  trafficNote: string;
  pauseStatusLabel: string;
  unknownConditions: string[];
  verifiedAt: string;
  sourceLabel: string;
}

export function formatPauseStatus(status: PauseEligibility): string {
  switch (status) {
    case 'YES':
      return '官方说明支持暂停';
    case 'NO':
      return '官方说明不支持暂停';
    case 'CONDITIONAL':
      return '有条件支持暂停（需核对最低扣费与赠送时长规则）';
    default:
      return '暂停资格未知（不得假定允许暂停）';
  }
}

export function evaluatePlan(plan: PlanCandidate, usage: UsageProfile): PlanEvaluation {
  const safeWeeks = Math.max(0, usage.expectedMonths) * 4;
  const activeDays = Math.max(0, usage.weeklyDays) * safeWeeks;
  const activeHours = activeDays * Math.max(0, usage.hoursPerDay);
  const totalUpfrontOutlay = round2(plan.initialPayment + (plan.extraSoftwareCost || 0));

  const amortizedMonthlyCost =
    plan.billingPeriodMonths && plan.billingPeriodMonths > 0
      ? round2(plan.initialPayment / plan.billingPeriodMonths)
      : null;

  let monthlyPurchaseWarning: string | null = null;
  if (plan.billingModel === 'YEARLY' && !plan.monthlyPurchaseAvailable) {
    monthlyPurchaseWarning = `年付首付 ${plan.initialPayment} 元（折合月均 ${amortizedMonthlyCost?.toFixed(2) ?? '—'} 元/月），不可按单月购买，不进入真实月付榜单。`;
  } else if (plan.billingModel === 'ONE_TIME_TRAFFIC') {
    monthlyPurchaseWarning = `一次性总量 ${plan.trafficAllowanceGB ?? '未知'} GB，用完即止，不等同于每月刷新额度。`;
  }

  let estimatedPeriodSpend = totalUpfrontOutlay;
  if (plan.billingModel === 'MONTHLY' && usage.expectedMonths > 1) {
    estimatedPeriodSpend = round2(plan.initialPayment * usage.expectedMonths + (plan.extraSoftwareCost || 0));
  } else if (plan.billingModel === 'QUARTERLY' && usage.expectedMonths > 3) {
    const quarters = Math.ceil(usage.expectedMonths / 3);
    estimatedPeriodSpend = round2(plan.initialPayment * quarters + (plan.extraSoftwareCost || 0));
  }

  const effectiveDailyCost = activeDays > 0 ? round2(estimatedPeriodSpend / activeDays) : null;
  const effectiveHourlyCost = activeHours > 0 ? round2(estimatedPeriodSpend / activeHours) : null;

  let remainingDurationHours: number | null = null;
  if (plan.billingModel === 'DURATION' && plan.totalDurationHours !== null) {
    remainingDurationHours = round2(Math.max(0, plan.totalDurationHours - activeHours));
  }

  const multiplier = plan.trafficMultiplier ?? 1;
  const billedMonthlyNeed = usage.expectedMonthlyTrafficGB * multiplier;
  let trafficShortfall = false;
  let trafficNote = '无明确流量额度限制或资料未载明。';

  if (plan.trafficAllowanceGB !== null) {
    if (plan.trafficIsPeriodic) {
      trafficShortfall = billedMonthlyNeed > plan.trafficAllowanceGB;
      trafficNote = trafficShortfall
        ? `按 ${multiplier} 倍率折算月需 ${round2(billedMonthlyNeed)} GB，超过周期额度 ${plan.trafficAllowanceGB} GB。`
        : `按 ${multiplier} 倍率折算月需 ${round2(billedMonthlyNeed)} GB，在每期 ${plan.trafficAllowanceGB} GB 额度内。`;
    } else {
      const totalNeed = billedMonthlyNeed * Math.max(1, usage.expectedMonths);
      trafficShortfall = totalNeed > plan.trafficAllowanceGB;
      trafficNote = trafficShortfall
        ? `一次性总量 ${plan.trafficAllowanceGB} GB（不按月刷新），预计 ${usage.expectedMonths} 个月计费需求 ${round2(totalNeed)} GB，可能提前耗尽。`
        : `一次性总量 ${plan.trafficAllowanceGB} GB（不按月刷新），预计 ${usage.expectedMonths} 个月计费需求 ${round2(totalNeed)} GB，结余仍可留存（以有效期条款为准）。`;
    }
  }

  const unknownConditions: string[] = [];
  if (plan.billingModel === 'DURATION' && plan.pauseEligibility === 'UNKNOWN') {
    unknownConditions.push('暂停资格未知，不得假定支持暂停。');
  }
  if (plan.trafficMultiplier === null && plan.serviceCategory === 'AIRPORT_PROXY') {
    unknownConditions.push('节点流量倍率未完全确认，按 1 倍基准暂估。');
  }
  if (plan.validityDays === null && plan.billingModel === 'ONE_TIME_TRAFFIC') {
    unknownConditions.push('有效期与长期运营边界需以实际结算条款为准。');
  }
  if (plan.unknownFeesNote) {
    unknownConditions.push(plan.unknownFeesNote);
  }

  const withinBudget = usage.budget !== null && Number.isFinite(usage.budget) ? totalUpfrontOutlay <= usage.budget : null;

  return {
    planId: plan.planId,
    brandName: plan.brandName,
    planName: plan.planName,
    billingModel: plan.billingModel,
    initialPayment: plan.initialPayment,
    extraSoftwareCost: plan.extraSoftwareCost || 0,
    totalUpfrontOutlay,
    amortizedMonthlyCost,
    monthlyPurchaseAvailable: plan.monthlyPurchaseAvailable,
    monthlyPurchaseWarning,
    withinBudget,
    estimatedPeriodSpend,
    effectiveDailyCost,
    effectiveHourlyCost,
    effectiveDailyLabel: effectiveDailyCost === null ? '不可计算' : `${effectiveDailyCost.toFixed(2)} 元/日`,
    effectiveHourlyLabel: effectiveHourlyCost === null ? '不可计算' : `${effectiveHourlyCost.toFixed(2)} 元/时`,
    remainingDurationHours,
    trafficShortfall,
    trafficNote,
    pauseStatusLabel: formatPauseStatus(plan.pauseEligibility),
    unknownConditions,
    verifiedAt: plan.verifiedAt || '待结算页核验',
    sourceLabel: plan.sourceLabel,
  };
}

/**
 * Filter strictly true monthly-purchasable plans (Test Case 2: 96元/年折合8元/月 MUST NOT enter true monthly list).
 */
export function filterTrueMonthlyPlans(plans: PlanCandidate[]): PlanCandidate[] {
  return plans.filter((p) => p.billingModel === 'MONTHLY' && p.monthlyPurchaseAvailable === true);
}

export interface MultiplierInput {
  volumeGB: number;
  multiplier: number;
  alreadyBilled: boolean;
}

export interface MultiplierResult {
  valid: boolean;
  error?: string;
  actualTransferGB: number;
  billedTrafficGB: number;
  multiplierApplied: number;
  note: string;
}

export function calculateTrafficMultiplier(input: MultiplierInput): MultiplierResult {
  const { volumeGB, multiplier, alreadyBilled } = input;
  if (!Number.isFinite(volumeGB) || !Number.isFinite(multiplier) || volumeGB < 0 || multiplier <= 0) {
    return {
      valid: false,
      error: '流量须为非负数，倍率须大于 0。',
      actualTransferGB: 0,
      billedTrafficGB: 0,
      multiplierApplied: 0,
      note: '参数无效。',
    };
  }
  if (alreadyBilled) {
    return {
      valid: true,
      actualTransferGB: round2(volumeGB / multiplier),
      billedTrafficGB: round2(volumeGB),
      multiplierApplied: 1,
      note: '输入值为面板已计费流量，禁止重复乘以倍率；同时反推原始传输量供核对。',
    };
  }
  return {
    valid: true,
    actualTransferGB: round2(volumeGB),
    billedTrafficGB: round2(volumeGB * multiplier),
    multiplierApplied: multiplier,
    note: `按实际传输量 ${volumeGB} GB × ${multiplier} 倍率计算，计费消耗为 ${round2(volumeGB * multiplier)} GB。`,
  };
}
