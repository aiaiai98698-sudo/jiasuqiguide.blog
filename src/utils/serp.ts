export interface SerpSnapshot {
  snapshotId: string;
  query: string;
  engine: 'google' | 'bing' | 'other';
  requestedMarket: string;
  observedMarket: string;
  language: string;
  device: 'desktop' | 'mobile';
  timestamp: string;
  timezone: string;
  source: string;
  personalization: string;
  targetDepth: number;
  actualCount: number;
  completeness: 'COMPLETE' | 'PARTIAL' | 'FAILED' | 'NOT_RUN';
  failureReason: string | null;
  evidencePath: string;
}

export interface SerpResultRecord {
  resultId: string;
  snapshotId: string;
  originalURL: string;
  normalizedURL: string;
  hostname: string;
  title: string;
  snippet: string;
  displayType: 'organic' | 'ad' | 'qa' | 'video' | 'ai_overview' | 'citation';
  visibleOrder: number;
  organicPosition: number | null;
  pageType: string;
  intent: string;
  relevance: string;
  evidenceId: string;
}

/**
 * Test Case 12: Multiple URLs on same host for same query -> 1 host hit, preserve all URL records.
 */
export function aggregateHostHits(records: SerpResultRecord[]): Map<string, { hostHits: number; urls: string[] }> {
  const map = new Map<string, { hostHits: number; urls: string[] }>();
  for (const r of records) {
    const host = r.hostname.toLowerCase();
    const existing = map.get(host);
    if (!existing) {
      map.set(host, { hostHits: 1, urls: [r.normalizedURL] });
    } else {
      existing.urls.push(r.normalizedURL);
    }
  }
  return map;
}

/**
 * Test Cases 13 & 14: Top-K churn rate = 1 - sharedUniqueCanonicalUrls / K.
 * Refuses calculation if either snapshot lacks full K organic records or has different market/device/language.
 */
export function calculateTopKChurn(
  prevSnapshot: SerpSnapshot,
  prevResults: SerpResultRecord[],
  currSnapshot: SerpSnapshot,
  currResults: SerpResultRecord[],
  k = 10
): { valid: boolean; churnRate: number | null; sharedCount: number; reason?: string } {
  if (
    prevSnapshot.engine !== currSnapshot.engine ||
    prevSnapshot.observedMarket !== currSnapshot.observedMarket ||
    prevSnapshot.language !== currSnapshot.language ||
    prevSnapshot.device !== currSnapshot.device
  ) {
    return { valid: false, churnRate: null, sharedCount: 0, reason: '两期样本的市场、引擎、语言或设备不一致，禁止混算。' };
  }
  const prevOrganic = prevResults.filter((r) => r.displayType === 'organic' && r.organicPosition !== null && r.organicPosition <= k);
  const currOrganic = currResults.filter((r) => r.displayType === 'organic' && r.organicPosition !== null && r.organicPosition <= k);

  if (prevOrganic.length < k || currOrganic.length < k) {
    return {
      valid: false,
      churnRate: null,
      sharedCount: 0,
      reason: `自然结果不足完整 Top ${k} 条（上期 ${prevOrganic.length} 条，本期 ${currOrganic.length} 条），禁止计算完整 Top ${k} 更替率。`,
    };
  }

  const prevSet = new Set(prevOrganic.map((r) => r.normalizedURL));
  const currSet = new Set(currOrganic.map((r) => r.normalizedURL));
  let shared = 0;
  for (const url of currSet) {
    if (prevSet.has(url)) shared++;
  }
  const churnRate = Math.round((1 - shared / k) * 10000) / 10000;
  return { valid: true, churnRate, sharedCount: shared };
}

/**
 * Test Case 15: Rank improvement = oldPosition - newPosition. Null if failed or missing.
 */
export function calculateRankImprovement(
  oldPosition: number | null,
  newPosition: number | null,
  snapshotFailed = false
): number | null {
  if (snapshotFailed || oldPosition === null || newPosition === null) return null;
  return oldPosition - newPosition;
}

/**
 * Test Case 16: Execution success rate = succeeded / (succeeded + failed); NOT_RUN excluded from denominator.
 */
export function calculateExecutionSuccessRate(succeeded: number, failed: number, _notRun: number): number | null {
  const executed = succeeded + failed;
  if (executed <= 0) return null;
  return Math.round((succeeded / executed) * 10000) / 100;
}
