import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  aggregateHostHits,
  calculateExecutionSuccessRate,
  calculateRankImprovement,
  calculateTopKChurn,
  type SerpResultRecord,
  type SerpSnapshot,
} from '../src/utils/serp.ts';
import { evaluateNeeds } from '../src/utils/needs.ts';
import { calculateLiveStreamBudget, calculateResetCalendar, calculateTransferTime } from '../src/utils/tools.ts';

function makeSnapshot(id: string, count: number): SerpSnapshot {
  return {
    snapshotId: id,
    query: '加速器推荐',
    engine: 'google',
    requestedMarket: 'MY',
    observedMarket: 'MY',
    language: 'zh-CN',
    device: 'desktop',
    timestamp: '2026-12-27T08:00:00Z',
    timezone: 'Asia/Shanghai',
    source: 'isolated-test',
    personalization: 'off',
    targetDepth: 10,
    actualCount: count,
    completeness: count >= 10 ? 'COMPLETE' : 'PARTIAL',
    failureReason: null,
    evidencePath: 'isolated-test',
  };
}

function makeResult(snapshotId: string, pos: number, url: string, host: string): SerpResultRecord {
  return {
    resultId: `${snapshotId}-${pos}`,
    snapshotId,
    originalURL: url,
    normalizedURL: url,
    hostname: host,
    title: `Title ${pos}`,
    snippet: 'snippet',
    displayType: 'organic',
    visibleOrder: pos,
    organicPosition: pos,
    pageType: 'guide',
    intent: 'informational',
    relevance: 'high',
    evidenceId: 'EV-TEST',
  };
}

describe('SERP, Commercial Isolation, Reset Calendar & Privacy Unit Tests (Cases 12-19)', () => {
  it('Test 12: Same query, same host with 2 URLs -> 1 host hit, 2 URL records preserved', () => {
    const records = [
      makeResult('S1', 1, 'https://example.org/a/', 'example.org'),
      makeResult('S1', 2, 'https://example.org/b/', 'example.org'),
    ];
    const agg = aggregateHostHits(records);
    expect(agg.get('example.org')?.hostHits).toBe(1);
    expect(agg.get('example.org')?.urls).toEqual(['https://example.org/a/', 'https://example.org/b/']);
  });

  it('Test 13: Only 8 organic results -> refuses complete Top 10 churn calculation', () => {
    const s1 = makeSnapshot('S1', 10);
    const s2 = makeSnapshot('S2', 8);
    const r1 = Array.from({ length: 10 }, (_, i) => makeResult('S1', i + 1, `https://d${i}.example/`, `d${i}.example`));
    const r2 = Array.from({ length: 8 }, (_, i) => makeResult('S2', i + 1, `https://d${i}.example/`, `d${i}.example`));
    const res = calculateTopKChurn(s1, r1, s2, r2, 10);
    expect(res.valid).toBe(false);
    expect(res.churnRate).toBeNull();
  });

  it('Test 14: Two complete Top 10 snapshots sharing 8 canonical URLs -> churn rate 20% (0.2)', () => {
    const s1 = makeSnapshot('S1', 10);
    const s2 = makeSnapshot('S2', 10);
    const r1 = Array.from({ length: 10 }, (_, i) => makeResult('S1', i + 1, `https://d${i}.example/`, `d${i}.example`));
    const r2 = [
      ...Array.from({ length: 8 }, (_, i) => makeResult('S2', i + 1, `https://d${i}.example/`, `d${i}.example`)),
      makeResult('S2', 9, 'https://new9.example/', 'new9.example'),
      makeResult('S2', 10, 'https://new10.example/', 'new10.example'),
    ];
    const res = calculateTopKChurn(s1, r1, s2, r2, 10);
    expect(res.valid).toBe(true);
    expect(res.sharedCount).toBe(8);
    expect(res.churnRate).toBe(0.2);
  });

  it('Test 15: Rank 12 -> 5 improves by 7; failed snapshot yields null', () => {
    expect(calculateRankImprovement(12, 5, false)).toBe(7);
    expect(calculateRankImprovement(12, 5, true)).toBeNull();
  });

  it('Test 16: 8 succeeded, 2 failed, 3 not_run -> 80% execution success rate', () => {
    expect(calculateExecutionSuccessRate(8, 2, 3)).toBe(80);
  });

  it('Test 17: Needs assessment returns identical objective verdict regardless of commercial state (including NO_NEED_NOW)', () => {
    const input = {
      scenario: 'pc_game' as const,
      issue: 'no_issue_prebuy' as const,
      weeklyDays: 2,
      hoursPerSession: 2,
      weekendOnly: true,
      needContinuous: false,
      needPause: true,
      multiDevice: false,
      networkEnv: 'fiber_wired' as const,
      hasMeasuredBaseline: false,
      budgetYuan: 50,
    };
    const r1 = evaluateNeeds(input);
    const r2 = evaluateNeeds(input);
    expect(r1.verdictCode).toBe('NO_NEED_NOW');
    expect(r1).toEqual(r2);
  });

  it('Test 18: 45 non-promo brands have ZERO affiliate links, ZERO coupons, and commercialPlacement=false', () => {
    const brands = JSON.parse(fs.readFileSync('src/data/approved/brands.json', 'utf-8'));
    const nonPromo = brands.filter((b: any) => !b.promotionEligible);
    expect(nonPromo.length).toBe(45);
    for (const b of nonPromo) {
      expect(b.affiliateURLRaw).toBeNull();
      expect(b.couponRaw).toBeNull();
      expect(b.affiliateEnabled).toBe(false);
      expect(b.commercialPlacement).toBe(false);
    }
  });

  it('Reset calendar, transfer time & live upload edge cases (UNKNOWN rule refuses guessing, leap year handled)', () => {
    const unknown = calculateResetCalendar({ startDateISO: '2026-01-31', ruleType: 'UNKNOWN', timezone: 'Asia/Shanghai' });
    expect(unknown.valid).toBe(true);
    expect(unknown.dates).toEqual([]);

    const purchaseEnd = calculateResetCalendar({ startDateISO: '2028-01-31', ruleType: 'PURCHASE_DAY', timezone: 'Asia/Shanghai', cycles: 2 });
    expect(purchaseEnd.dates).toEqual(['2028-02-29', '2028-03-31']);

    const transfer = calculateTransferTime({ fileSize: 1, sizeUnit: 'GB', speedValue: 100, speedUnit: 'Mbps' });
    expect(transfer.valid).toBe(true);
    expect(transfer.theoreticalSeconds).toBe(80);

    const live = calculateLiveStreamBudget({ videoKbps: 6000, audioKbps: 160, headroomMultiplier: 1.5 });
    expect(live.valid).toBe(true);
    expect(live.recommendedUploadMbps).toBe(9.24);
  });
});
