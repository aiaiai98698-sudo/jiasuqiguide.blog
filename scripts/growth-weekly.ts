import { execSync } from 'node:child_process';
import fs from 'node:fs';

function sanitizeOutput(text: string): string {
  return text.split(process.cwd()).join('<WORKSPACE_ROOT>').replace(/\/Users\/[A-Za-z0-9_.-]+/g, '<HOME>');
}

function runStep(label: string, cmd: string, logs: Array<Record<string, unknown>>) {
  const startedAt = new Date().toISOString();
  try {
    const out = execSync(cmd, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
    logs.push({ label, cmd, startedAt, endedAt: new Date().toISOString(), exitCode: 0, output: sanitizeOutput(out.trim()).slice(0, 400) });
    console.log(`[growth:weekly] PASS: ${label}`);
  } catch (err: any) {
    logs.push({ label, cmd, startedAt, endedAt: new Date().toISOString(), exitCode: err.status ?? 1, error: sanitizeOutput(String(err.stderr || err.message)).slice(0, 400) });
    throw err;
  }
}

function main() {
  const offline = process.argv.includes('--offline');
  const logs: Array<Record<string, unknown>> = [];
  console.log(`[growth:weekly] Starting weekly pipeline (offline=${offline}, zero external network calls, no auto-publish)...`);

  runStep('1. 数据导入与去重', 'npm run data:import', logs);
  runStep('2. 79家与560行数据校验', 'npm run data:validate', logs);
  runStep('3. 原创计费研究复算', 'npm run research:recalculate', logs);
  runStep('4. 关键词与集群审计', 'npm run keywords:audit', logs);
  runStep('5. 页面矩阵与升级队列生成', 'npm run pages:upgrade-plan', logs);
  runStep('6. SERP状态与竞品记录刷新', 'npm run serp:diff', logs);
  runStep('7. 单元测试验证', 'npm test', logs);

  fs.mkdirSync('reports', { recursive: true });
  const report = {
    runAt: new Date().toISOString().slice(0, 10),
    mode: offline ? 'OFFLINE_SAFE' : 'MANUAL_LOCAL',
    autoPublish: false,
    autoIndexSubmit: false,
    stepsExecuted: logs.length,
    stepsSucceeded: logs.filter((l) => l.exitCode === 0).length,
    logs,
  };
  fs.writeFileSync('reports/SEARCH-GROWTH-REPORT.json', JSON.stringify(report, null, 2), 'utf-8');
  console.log(`[growth:weekly] COMPLETE | Report written to reports/SEARCH-GROWTH-REPORT.json`);
}

main();
