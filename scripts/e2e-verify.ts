import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { ALL_TOPIC_ITEMS } from '../src/config/site.ts';

const DIST_DIR = path.resolve(process.env.DIST_DIR || 'dist');
const SCREENSHOT_DIR = path.resolve('screenshots');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startStaticServer(rootDir: string): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const notFound = path.join(rootDir, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    // Ephemeral port (0) on 127.0.0.1 to avoid conflicts
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function findChromeExecutable(): string | undefined {
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync('reports', { recursive: true });

  const { server, baseUrl } = await startStaticServer(DIST_DIR);
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  const checks: Array<{ name: string; status: 'PASS' | 'FAIL'; detail: string }> = [];

  const record = (name: string, ok: boolean, detail: string) => {
    checks.push({ name, status: ok ? 'PASS' : 'FAIL', detail });
    console.log(`[e2e] ${ok ? 'PASS' : 'FAIL'} | ${name} — ${detail}`);
  };

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();

    let expecting404 = false;
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (expecting404 && txt.includes('404')) return;
        consoleErrors.push(`${page.url()}: ${txt}`);
      }
    });
    page.on('requestfailed', (req) => {
      const errText = req.failure()?.errorText || 'failed';
      if (errText === 'net::ERR_ABORTED') return;
      failedRequests.push(`${req.url()} (${errText})`);
    });

    // 1. Homepage verification + Lab metrics
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    const homeTitle = await page.title();
    const h1Text = (await page.locator('h1').textContent())?.trim() || '';
    const topicLinksCount = await page.locator('.topics-nav-desktop .topic-link').count();
    const metricText = (await page.locator('[data-metric="33/79"]').textContent())?.trim() || '';
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).map((i) => i.src)
    );
    const labMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const paints = performance.getEntriesByType('paint');
      const fcp = paints.find((p) => p.name === 'first-contentful-paint')?.startTime ?? null;
      return {
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
        fcpMs: fcp ? Math.round(fcp) : null,
      };
    });

    record('Homepage core elements', homeTitle.includes('加速器指南') && h1Text === '你需要哪种加速器？' && topicLinksCount === 24 && metricText === '33 / 79' && brokenImgs.length === 0, `H1="${h1Text}", Topics=${topicLinksCount}, Metric="${metricText}", BrokenImgs=${brokenImgs.length}`);

    // 2. All 5 required viewports + real screenshots + overflow check
    const viewports = [
      { name: 'desktop-1440x1000', width: 1440, height: 1000 },
      { name: 'desktop-1280x900', width: 1280, height: 900 },
      { name: 'tablet-768x1024', width: 768, height: 1024 },
      { name: 'mobile-390x844', width: 390, height: 844 },
      { name: 'mobile-360x800', width: 360, height: 800 },
    ];
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `home-${vp.name}.png`), fullPage: vp.width === 1440 || vp.width === 390 });
      record(`Viewport ${vp.name} overflow`, overflow <= 2, `overflow=${overflow}px`);
    }

    await page.setViewportSize({ width: 1280, height: 900 });

    // 3. Visit all 24 core SEO topics
    let topicsOk = 0;
    for (const t of ALL_TOPIC_ITEMS) {
      const resp = await page.goto(`${baseUrl}${t.href}`, { waitUntil: 'domcontentloaded' });
      const h1 = (await page.locator('h1').textContent())?.trim() || '';
      if (resp?.status() === 200 && h1.length > 0) topicsOk++;
    }
    record('All 24 SEO topics reachable', topicsOk === 24, `${topicsOk}/24 HTTP 200 with H1`);

    // 4. First key journey: Homepage -> Needs Self-Test -> Billing -> Experience
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.click('.hero-cta');
    await page.waitForURL('**/tools/needs/**');
    const initialVerdict = (await page.locator('#needs-result h2').textContent())?.trim() || '';
    await page.selectOption('#n-issue', 'no_issue_prebuy');
    await page.click('#needs-form button[type="submit"]');
    const noNeedVerdict = (await page.locator('#needs-result h2').textContent())?.trim() || '';
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'tool-needs.png'), fullPage: false });
    record('Needs Self-Test journey & NO_NEED_NOW verdict', initialVerdict.length > 0 && noNeedVerdict.includes('暂时不需要购买'), `Initial="${initialVerdict}", NoIssue="${noNeedVerdict}"`);

    // 5. Billing Comparison tool + 0 days edge case + 560-plan DB live picker
    await page.goto(`${baseUrl}/tools/billing/`, { waitUntil: 'networkidle' });
    await page.fill('#db-plan-search', '魔戒');
    await page.waitForTimeout(100);
    const firstMatchVal = await page.locator('#db-plan-select option').nth(1).getAttribute('value');
    if (firstMatchVal) {
      await page.selectOption('#db-plan-select', firstMatchVal);
      await page.click('#db-plan-add-btn');
    }
    await page.fill('#u-days', '0');
    await page.click('#run-compare-btn');
    const billingHtml = await page.locator('#compare-output').innerText();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'tool-billing.png'), fullPage: false });
    record('Billing Comparison, 0-day edge & 560-plan DB picker', billingHtml.includes('不可计算') && !billingHtml.includes('Infinity') && !billingHtml.includes('NaN') && billingHtml.includes('不可单月买') && billingHtml.includes('魔戒'), '0天显示不可计算，年付标示不可单月买，成功从560库导入非推广品牌魔戒');

    // 6. Experience Recorder tool + condition mismatch check
    await page.goto(`${baseUrl}/tools/experience/`, { waitUntil: 'networkidle' });
    await page.click('#exp-calc-btn');
    const expOkText = await page.locator('#exp-result').innerText();
    await page.selectOption('#a-net', '5G 移动网络');
    await page.click('#exp-calc-btn');
    const expMismatchText = await page.locator('#exp-result').innerText();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'tool-experience.png'), fullPage: false });
    record('Experience Recorder delta & condition mismatch', expOkText.includes('改善 15 ms') && expOkText.includes('下降 2 个百分点') && expMismatchText.includes('条件不一致警告'), '前后变化与条件不一致校验通过');

    // 7. Five Embedded Auxiliary Tools
    await page.goto(`${baseUrl}/traffic/multiplier/`, { waitUntil: 'networkidle' });
    await page.selectOption('#mult-mode', 'billed');
    await page.fill('#mult-vol', '20');
    await page.click('#mult-form button[type="submit"]');
    const multOut = await page.locator('#mult-output').innerText();
    record('Aux Tool 1: Multiplier anti-double-multiply', multOut.includes('20.00 GB') && multOut.includes('10.00 GB'), multOut.slice(0, 80));

    await page.goto(`${baseUrl}/traffic/reset/`, { waitUntil: 'networkidle' });
    await page.selectOption('#rc-rule', 'UNKNOWN');
    await page.click('#reset-cal-form button[type="submit"]');
    const rcOut = await page.locator('#rc-output').innerText();
    record('Aux Tool 2: Reset Calendar UNKNOWN rule', rcOut.includes('禁止擅自推断刷新日'), rcOut.slice(0, 80));

    await page.goto(`${baseUrl}/scenes/video/`, { waitUntil: 'networkidle' });
    const vtOut = await page.locator('#vt-output').innerText();
    record('Aux Tool 3: Video Traffic 8Mbps*2h=7.20GB', vtOut.includes('7.20 GB') && vtOut.includes('模拟输入'), vtOut.slice(0, 80));

    await page.goto(`${baseUrl}/scenes/transfer/`, { waitUntil: 'networkidle' });
    const ttOut = await page.locator('#tt-output').innerText();
    record('Aux Tool 4: Transfer Time estimator', ttOut.includes('13 分 20 秒'), ttOut.slice(0, 80));

    await page.goto(`${baseUrl}/scenes/live/`, { waitUntil: 'networkidle' });
    const lbOut = await page.locator('#lb-output').innerText();
    record('Aux Tool 5: Live Stream Upload Budget', lbOut.includes('9.24 Mbps'), lbOut.slice(0, 80));

    // 8. Pagefind Full-Text Search tests (all mandatory queries)
    await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
    const requiredQueries = ['光速云', '计时加速器', '流量重置', '延迟高', '视频会议', '永久C套餐', '99元年付', 'Android'];
    const searchSummary: Record<string, number> = {};
    for (const q of requiredQueries) {
      await page.fill('#pf-input', q);
      await page.click('#pf-form button[type="submit"]');
      await page.waitForFunction(
        (query) => {
          const st = document.getElementById('pf-status')?.textContent || '';
          return st.includes('共找到') || (st.includes('未找到') && st.includes(query));
        },
        q,
        { timeout: 10000 }
      );
      const cnt = await page.locator('#pf-results .result-card').count();
      searchSummary[q] = cnt;
    }
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'pagefind-search.png'), fullPage: false });

    // Non-existent keyword & special chars & empty search
    await page.fill('#pf-input', 'xyz不存在测试关键词9999');
    await page.click('#pf-form button[type="submit"]');
    await page.waitForTimeout(300);
    const noMatchStatus = await page.locator('#pf-status').innerText();

    await page.fill('#pf-input', '   ');
    await page.click('#pf-form button[type="submit"]');
    await page.waitForTimeout(150);
    const emptyStatus = await page.locator('#pf-status').innerText();

    const allHitsFound = Object.values(searchSummary).every((c) => c > 0);
    record('Pagefind Chinese & Brand Search', allHitsFound && noMatchStatus.includes('未找到') && emptyStatus.includes('为空'), JSON.stringify(searchSummary));

    // 9. Brand pages (Guangsuyun + Non-promo brand isolation) + Billing Pillar screenshot
    await page.goto(`${baseUrl}/brands/guangsuyun/`, { waitUntil: 'networkidle' });
    const gsyText = await page.locator('main').innerText();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'brand-guangsuyun.png'), fullPage: false });
    record('Guangsuyun deep review page', gsyText.includes('247 GB') && gsyText.includes('8.25') && gsyText.includes('AMM'), '7档套餐与未核验披露完整');

    await page.goto(`${baseUrl}/billing/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'pillar-billing.png'), fullPage: false });

    await page.goto(`${baseUrl}/research/billing-models/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'research-billing-models.png'), fullPage: false });

    // 9.5 Check /llms.txt, /rss.xml, open research CSV, /plans/ pagination & /clients/ios/
    const llmsResp = await page.request.get(`${baseUrl}/llms.txt`);
    const rssResp = await page.request.get(`${baseUrl}/rss.xml`);
    const csvResp = await page.request.get(`${baseUrl}/data/billing-study-33-79.csv`);
    await page.goto(`${baseUrl}/plans/`, { waitUntil: 'networkidle' });
    const visiblePlanRows = await page.locator('#plans-table tbody tr:visible').count();
    await page.goto(`${baseUrl}/clients/ios/`, { waitUntil: 'networkidle' });
    const iosH1 = (await page.locator('h1').textContent())?.trim() || '';
    record(
      'Open data, /llms.txt, /rss.xml, /plans/ pagination & /clients/ios/',
      llmsResp.status() === 200 && rssResp.status() === 200 && csvResp.status() === 200 && visiblePlanRows === 50 && iosH1.includes('iOS'),
      `llms=${llmsResp.status()}, rss=${rssResp.status()}, csv=${csvResp.status()}, plansPage1Rows=${visiblePlanRows}`
    );

    // Real 404 check
    expecting404 = true;
    const r404 = await page.goto(`${baseUrl}/non-existent-route-verify/`, { waitUntil: 'domcontentloaded' });
    expecting404 = false;
    const r404Robots = await page.locator('meta[name="robots"]').getAttribute('content');
    record('Real HTTP 404 & noindex', r404?.status() === 404 && r404Robots === 'noindex, nofollow', `status=${r404?.status()}, robots=${r404Robots}`);

    // 10. No-JavaScript core content check
    const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto(`${baseUrl}/billing/`, { waitUntil: 'domcontentloaded' });
    const noJsLen = (await noJsPage.locator('main').innerText()).length;
    await noJsCtx.close();
    record('No-JavaScript static HTML readability', noJsLen > 10000, `Static main text length=${noJsLen} chars`);

    await context.close();

    // Summary assertions
    record('Zero browser console errors', consoleErrors.length === 0, `count=${consoleErrors.length}`);
    record('Zero failed static resource requests', failedRequests.length === 0, `count=${failedRequests.length}`);

    const report = {
      checkedAt: new Date().toISOString().slice(0, 10),
      distDir: path.basename(DIST_DIR),
      labMetricsNote: 'Laboratory headless Chromium timing only; NOT real-user field CrUX RUM data.',
      labMetrics,
      consoleErrors,
      failedRequests,
      checks,
      allPassed: checks.every((c) => c.status === 'PASS'),
    };
    fs.writeFileSync('reports/E2E-BROWSER-AUDIT.json', JSON.stringify(report, null, 2), 'utf-8');

    if (!report.allPassed) {
      console.error('[e2e] FAILED checks:', checks.filter((c) => c.status === 'FAIL'));
      process.exit(1);
    }
    console.log(`\n[e2e] ALL ${checks.length} REAL BROWSER CHECKS PASSED! Screenshots saved to screenshots/`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
