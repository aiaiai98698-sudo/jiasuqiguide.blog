import fs from 'node:fs';
import clients from '../src/data/approved/clients.json' with { type: 'json' };

const OFFICIAL_REF_URLS = [
  { id: 'REF-ZOOM', name: 'Zoom KB0083105', url: 'https://support.zoom.com/hc/zh/article?id=zm_kb&sysparm_article=KB0083105' },
  { id: 'REF-NETFLIX', name: 'Netflix Node 306', url: 'https://help.netflix.com/zh-cn/node/306' },
  { id: 'REF-LEIGOD', name: 'Leigod Help 84488', url: 'https://www.leigod.com/help-center/84488' },
];

async function main() {
  const live = process.argv.includes('--live');
  const targets = [
    ...OFFICIAL_REF_URLS,
    ...(clients as Array<any>)
      .filter((c) => typeof c.officialUrl === 'string' && c.officialUrl.startsWith('http'))
      .map((c) => ({ id: `CLIENT-${c.clientId}`, name: c.name, url: c.officialUrl })),
  ];

  fs.mkdirSync('reports', { recursive: true });

  if (!live) {
    const dryReport = {
      checkedAt: new Date().toISOString().slice(0, 10),
      mode: 'DRY_RUN_OFFLINE_SAFE',
      totalTrackedOfficialLinks: targets.length,
      note: '默认离线安全模式不发起外部网络请求；获得网络巡检授权时运行 npx tsx scripts/check-official-links.ts --live 执行限速 HEAD 检查。',
      targets,
    };
    fs.writeFileSync('reports/OFFICIAL-LINKS-MONITOR.json', JSON.stringify(dryReport, null, 2), 'utf-8');
    console.log(`[links:official] DRY-RUN PASS | Tracked ${targets.length} official client & doc URLs (zero external requests).`);
    return;
  }

  // Rate-limited live HEAD check (only when explicitly invoked with --live)
  const results: Array<Record<string, unknown>> = [];
  for (const t of targets) {
    try {
      const res = await fetch(t.url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000) });
      results.push({ ...t, status: res.status, finalUrl: res.url, redirected: res.url !== t.url });
    } catch (err: any) {
      results.push({ ...t, status: 'ERROR', error: String(err.message || err).slice(0, 120) });
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  fs.writeFileSync('reports/OFFICIAL-LINKS-MONITOR.json', JSON.stringify({ checkedAt: new Date().toISOString().slice(0, 10), mode: 'LIVE', results }, null, 2), 'utf-8');
  console.log(`[links:official] LIVE CHECK COMPLETE | Checked ${results.length} URLs.`);
}

main();
