import { describe, it, expect } from 'vitest';
import {
  calculateActiveDayCost,
  calculateTrafficMultiplier,
  evaluatePlan,
  filterTrueMonthlyPlans,
  formatPauseStatus,
  type PlanCandidate,
} from '../src/utils/billing.ts';
import { calculateVideoTraffic } from '../src/utils/tools.ts';

describe('Mandatory Billing & Cost Unit Tests (Cases 1-8)', () => {
  it('Test 1: Budget 100 yuan, Yearly 99 yuan (non-monthly purchasable) shows initial 99, avg 8.25, monthly unavailable', () => {
    const plan: PlanCandidate = {
      planId: 'TEST-1',
      brandName: '隔离测试样本A',
      planName: '轻量年付测试档',
      serviceCategory: 'AIRPORT_PROXY',
      billingModel: 'YEARLY',
      initialPayment: 99,
      billingPeriodMonths: 12,
      monthlyPurchaseAvailable: false,
      monthlyPurchasePrice: null,
      totalDurationHours: null,
      pauseEligibility: 'NO',
      minChargeUnitMinutes: null,
      validityDays: 365,
      trafficAllowanceGB: 69,
      trafficIsPeriodic: true,
      trafficMultiplier: 1,
      extraSoftwareCost: 0,
      verifiedAt: '2026-12-27',
      sourceLabel: '隔离测试数据',
    };
    const res = evaluatePlan(plan, {
      budget: 100,
      weeklyDays: 3,
      hoursPerDay: 2,
      expectedMonths: 12,
      expectedMonthlyTrafficGB: 50,
    });
    expect(res.initialPayment).toBe(99);
    expect(res.amortizedMonthlyCost).toBe(8.25);
    expect(res.monthlyPurchaseAvailable).toBe(false);
    expect(res.withinBudget).toBe(true);
    expect(res.monthlyPurchaseWarning).toContain('不可按单月购买');
  });

  it('Test 2: Yearly 96 yuan (8 yuan/month equivalent) must NOT enter true monthly ranking', () => {
    const plans: PlanCandidate[] = [
      {
        planId: 'YEARLY-96',
        brandName: '测试年付',
        planName: '年付96档',
        serviceCategory: 'AIRPORT_PROXY',
        billingModel: 'YEARLY',
        initialPayment: 96,
        billingPeriodMonths: 12,
        monthlyPurchaseAvailable: false,
        monthlyPurchasePrice: null,
        totalDurationHours: null,
        pauseEligibility: 'NO',
        minChargeUnitMinutes: null,
        validityDays: 365,
        trafficAllowanceGB: 100,
        trafficIsPeriodic: true,
        trafficMultiplier: 1,
        extraSoftwareCost: 0,
        verifiedAt: '2026-12-27',
        sourceLabel: '隔离测试数据',
      },
      {
        planId: 'MONTHLY-25',
        brandName: '测试月付',
        planName: '真实月付25档',
        serviceCategory: 'AIRPORT_PROXY',
        billingModel: 'MONTHLY',
        initialPayment: 25,
        billingPeriodMonths: 1,
        monthlyPurchaseAvailable: true,
        monthlyPurchasePrice: 25,
        totalDurationHours: null,
        pauseEligibility: 'NO',
        minChargeUnitMinutes: null,
        validityDays: 30,
        trafficAllowanceGB: 168,
        trafficIsPeriodic: true,
        trafficMultiplier: 1,
        extraSoftwareCost: 0,
        verifiedAt: '2026-12-27',
        sourceLabel: '隔离测试数据',
      },
    ];
    const monthlyOnly = filterTrueMonthlyPlans(plans);
    expect(monthlyOnly.map((p) => p.planId)).toEqual(['MONTHLY-25']);
  });

  it('Test 3: 2 days/week * 3 hours/day over 4-week observation (8 days, 24 hours), spend 24 yuan -> 3 yuan/day, 1 yuan/hour', () => {
    const res = calculateActiveDayCost({
      observationDays: 28,
      activeDays: 8,
      hoursPerActiveDay: 3,
      actualSpend: 24,
    });
    expect(res.valid).toBe(true);
    expect(res.activeDays).toBe(8);
    expect(res.activeHours).toBe(24);
    expect(res.effectiveDailyCost).toBe(3);
    expect(res.effectiveHourlyCost).toBe(1);
  });

  it('Test 4: 0 active days -> effective daily & hourly cost must be null / 不可计算, never Infinity or NaN', () => {
    const res = calculateActiveDayCost({
      observationDays: 28,
      activeDays: 0,
      hoursPerActiveDay: 3,
      actualSpend: 30,
    });
    expect(res.valid).toBe(true);
    expect(res.effectiveDailyCost).toBeNull();
    expect(res.effectiveHourlyCost).toBeNull();
    expect(res.dailyCostLabel).toBe('不可计算');
    expect(res.hourlyCostLabel).toBe('不可计算');
    expect(Number.isNaN(res.effectiveDailyCost)).toBe(false);
  });

  it('Test 5: 10GB actual * 2x multiplier = 20GB billed; 20GB alreadyBilled must NOT multiply again', () => {
    const first = calculateTrafficMultiplier({ volumeGB: 10, multiplier: 2, alreadyBilled: false });
    expect(first.valid).toBe(true);
    expect(first.billedTrafficGB).toBe(20);

    const second = calculateTrafficMultiplier({ volumeGB: 20, multiplier: 2, alreadyBilled: true });
    expect(second.valid).toBe(true);
    expect(second.billedTrafficGB).toBe(20);
    expect(second.actualTransferGB).toBe(10);
  });

  it('Test 6: One-time 247GB purchase is NOT interpreted as 247GB per month', () => {
    const plan: PlanCandidate = {
      planId: 'ONETIME-247',
      brandName: '测试一次包',
      planName: '永久C测试包',
      serviceCategory: 'AIRPORT_PROXY',
      billingModel: 'ONE_TIME_TRAFFIC',
      initialPayment: 147,
      billingPeriodMonths: null,
      monthlyPurchaseAvailable: false,
      monthlyPurchasePrice: null,
      totalDurationHours: null,
      pauseEligibility: 'UNKNOWN',
      minChargeUnitMinutes: null,
      validityDays: null,
      trafficAllowanceGB: 247,
      trafficIsPeriodic: false,
      trafficMultiplier: 1,
      extraSoftwareCost: 0,
      verifiedAt: '2026-12-27',
      sourceLabel: '隔离测试数据',
    };
    const res = evaluatePlan(plan, {
      budget: 200,
      weeklyDays: 2,
      hoursPerDay: 2,
      expectedMonths: 6,
      expectedMonthlyTrafficGB: 50, // 6 * 50 = 300 > 247
    });
    expect(res.trafficShortfall).toBe(true);
    expect(res.trafficNote).toContain('一次性总量 247 GB（不按月刷新）');
  });

  it('Test 7: Video bitrate 8Mbps * 2 hours = 7.2GB decimal, explicitly tagged as simulation input', () => {
    const res = calculateVideoTraffic({ bitrateMbps: 8, hours: 2 });
    expect(res.valid).toBe(true);
    expect(res.decimalGB).toBe(7.2);
    expect(res.isSimulation).toBe(true);
    expect(res.formulaText).toContain('模拟输入');
  });

  it('Test 8: Duration product with UNKNOWN pause eligibility must NEVER assume pause is allowed', () => {
    const label = formatPauseStatus('UNKNOWN');
    expect(label).toContain('未知');
    expect(label).toContain('不得假定允许暂停');
  });
});
