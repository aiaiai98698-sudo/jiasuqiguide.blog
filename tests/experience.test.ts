import { describe, it, expect } from 'vitest';
import { compareExperienceSamples, containsSensitiveCredential, type ExperienceSample } from '../src/utils/experience.ts';

const baseSample: ExperienceSample = {
  sampleId: 'ISO-BEFORE-1',
  timestamp: '2026-12-27T20:00:00+08:00',
  timezone: 'Asia/Shanghai',
  scenario: '电脑游戏',
  target: '隔离测试样本目标A',
  device: 'Desktop PC',
  operatingSystem: 'Windows 11',
  networkType: '有线光纤',
  serviceMode: 'BEFORE',
  measurementMethod: '隔离单元测试输入',
  latencyMs: 60,
  jitterMs: 12,
  packetLossPct: 3,
  downloadMbps: 100,
  uploadMbps: 30,
};

describe('Mandatory Experience Before/After Unit Tests (Cases 9-11)', () => {
  it('Test 9: Baseline latency 60ms -> After 45ms = improved 15ms, relative change 25%', () => {
    const after: ExperienceSample = {
      ...baseSample,
      sampleId: 'ISO-AFTER-1',
      serviceMode: 'AFTER',
      latencyMs: 45,
      packetLossPct: 1,
    };
    const res = compareExperienceSamples(baseSample, after, 1);
    expect(res.comparable).toBe(true);
    expect(res.causalConclusionAllowed).toBe(true);
    expect(res.latency.delta).toBe(15);
    expect(res.latency.relativePct).toBe(25);
    expect(res.latency.direction).toBe('IMPROVED');
  });

  it('Test 10: Baseline packet loss 3% -> After 1% shows drop of 2 percentage points (个百分点)', () => {
    const after: ExperienceSample = {
      ...baseSample,
      sampleId: 'ISO-AFTER-2',
      serviceMode: 'AFTER',
      packetLossPct: 1,
    };
    const res = compareExperienceSamples(baseSample, after, 1);
    expect(res.packetLoss.delta).toBe(2);
    expect(res.packetLoss.unit).toBe('个百分点');
    expect(res.packetLoss.displayText).toContain('下降 2 个百分点');
  });

  it('Test 11: Different network / target / device flags condition mismatch and forbids causal conclusion', () => {
    const afterDiff: ExperienceSample = {
      ...baseSample,
      sampleId: 'ISO-AFTER-DIFF',
      serviceMode: 'AFTER',
      networkType: '5G 移动网络',
      target: '隔离测试样本目标B',
      device: 'iPhone',
      latencyMs: 35,
    };
    const res = compareExperienceSamples(baseSample, afterDiff, 1);
    expect(res.comparable).toBe(false);
    expect(res.causalConclusionAllowed).toBe(false);
    expect(res.mismatchReasons.length).toBeGreaterThanOrEqual(3);
  });

  it('Worsened latency keeps negative delta and never hides deterioration', () => {
    const worse: ExperienceSample = {
      ...baseSample,
      sampleId: 'ISO-AFTER-WORSE',
      serviceMode: 'AFTER',
      latencyMs: 80,
    };
    const res = compareExperienceSamples(baseSample, worse, 1);
    expect(res.latency.delta).toBe(-20);
    expect(res.latency.direction).toBe('WORSENED');
  });

  it('Detects sensitive subscription URLs and credentials', () => {
    expect(containsSensitiveCredential('vmess://eyJhZGQiOiIxLjIuMy40In0=')).toBe(true);
    expect(containsSensitiveCredential('https://example.com/subscribe?token=secret123456')).toBe(true);
    expect(containsSensitiveCredential('晚高峰游戏延迟偏高')).toBe(false);
  });
});
