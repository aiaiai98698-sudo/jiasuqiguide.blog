import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function waitForServer(url: string, timeoutMs = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for local Apache server at ${url}`);
}

async function main() {
  const httpdBin = '/usr/sbin/httpd';
  if (!fs.existsSync(httpdBin)) {
    console.log('[apache:verify] NOT_RUN — /usr/sbin/httpd not found on host.');
    return;
  }

  const versionOut = execSync(`${httpdBin} -v`, { encoding: 'utf-8' }).split('\n')[0].trim();
  const distDir = path.resolve('dist');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'accelguide-apache-'));
  const port = await getFreePort();

  // Copy real dist/ to isolated temp docroot and activate .htaccess (without HTTPS redirect so 127.0.0.1 HTTP tests work)
  const docRoot = path.join(tmpDir, 'htdocs');
  fs.cpSync(distDir, docRoot, { recursive: true });
  const htaccessExample = fs.readFileSync(path.resolve('public/.htaccess.example'), 'utf-8');
  const localHtaccess = htaccessExample.replace(/<IfModule mod_rewrite\.c>[\s\S]*?<\/IfModule>/, '# HTTPS 301 skipped in 127.0.0.1 loopback test; syntax verified separately');
  fs.writeFileSync(path.join(docRoot, '.htaccess'), localHtaccess, 'utf-8');

  const modDir = '/usr/libexec/apache2';
  const confPath = path.join(tmpDir, 'httpd.conf');
  const conf = `
ServerRoot "${tmpDir}"
ServerName 127.0.0.1
Listen 127.0.0.1:${port}
PidFile "${path.join(tmpDir, 'httpd.pid')}"
ErrorLog "${path.join(tmpDir, 'error.log')}"
LoadModule mpm_prefork_module ${modDir}/mod_mpm_prefork.so
LoadModule unixd_module ${modDir}/mod_unixd.so
LoadModule authz_core_module ${modDir}/mod_authz_core.so
LoadModule dir_module ${modDir}/mod_dir.so
LoadModule mime_module ${modDir}/mod_mime.so
LoadModule headers_module ${modDir}/mod_headers.so
LoadModule expires_module ${modDir}/mod_expires.so
LoadModule filter_module ${modDir}/mod_filter.so
LoadModule deflate_module ${modDir}/mod_deflate.so
LoadModule rewrite_module ${modDir}/mod_rewrite.so
TypesConfig /private/etc/apache2/mime.types
DocumentRoot "${docRoot}"
<Directory "${docRoot}">
  Options -Indexes +FollowSymLinks
  AllowOverride All
  Require all granted
</Directory>
`;
  fs.writeFileSync(confPath, conf, 'utf-8');

  // Step 1: Config syntax check (-t)
  execSync(`${httpdBin} -t -f "${confPath}"`, { stdio: 'pipe' });

  // Step 2: Launch isolated foreground httpd process and verify real HTTP responses
  const child = spawn(httpdBin, ['-f', confPath, '-DFOREGROUND'], { stdio: 'ignore', detached: true });
  const checks: Array<{ name: string; status: 'PASS' | 'FAIL'; detail: string }> = [];
  const rec = (name: string, ok: boolean, detail: string) => {
    checks.push({ name, status: ok ? 'PASS' : 'FAIL', detail });
    console.log(`[apache:verify] ${ok ? 'PASS' : 'FAIL'} | ${name} — ${detail}`);
  };

  try {
    const base = `http://127.0.0.1:${port}`;
    await waitForServer(`${base}/`);

    const homeRes = await fetch(`${base}/`);
    rec(
      'DirectoryIndex / & Security Headers',
      homeRes.status === 200 &&
        homeRes.headers.get('x-content-type-options') === 'nosniff' &&
        homeRes.headers.get('x-frame-options') === 'SAMEORIGIN',
      `status=${homeRes.status}, nosniff=${homeRes.headers.get('x-content-type-options')}, xfo=${homeRes.headers.get('x-frame-options')}`
    );

    const deepRes = await fetch(`${base}/billing/`);
    const deepText = await deepRes.text();
    rec('Deep-link /billing/ refresh', deepRes.status === 200 && deepText.includes('加速器怎么收费'), `status=${deepRes.status}`);

    const brandRes = await fetch(`${base}/brands/guangsuyun/`);
    rec('Deep-link /brands/guangsuyun/', brandRes.status === 200, `status=${brandRes.status}`);

    const r404 = await fetch(`${base}/does-not-exist-apache-check/`);
    const r404Html = await r404.text();
    rec('ErrorDocument 404 /404.html', r404.status === 404 && r404Html.includes('noindex, nofollow'), `status=${r404.status}`);

    const robotsRes = await fetch(`${base}/robots.txt`);
    rec('robots.txt Cache-Control', robotsRes.status === 200 && (robotsRes.headers.get('cache-control') || '').includes('max-age=300'), `cc=${robotsRes.headers.get('cache-control')}`);

    const sitemapRes = await fetch(`${base}/sitemap.xml`);
    rec('sitemap.xml Cache-Control', sitemapRes.status === 200 && (sitemapRes.headers.get('cache-control') || '').includes('max-age=0'), `cc=${sitemapRes.headers.get('cache-control')}`);

    const imgRes = await fetch(`${base}/images/hero-sailboat-desktop.webp`);
    rec('WebP MIME type', imgRes.status === 200 && (imgRes.headers.get('content-type') || '').includes('image/webp'), `ct=${imgRes.headers.get('content-type')}`);

    const pfFiles = fs.readdirSync(path.join(docRoot, 'pagefind'));
    const wasmFile = pfFiles.find((f) => f.endsWith('.wasm') || f.includes('wasm'));
    const pfJsRes = await fetch(`${base}/pagefind/pagefind.js`);
    rec('Pagefind static serving', pfJsRes.status === 200 && Boolean(wasmFile), `pagefind.js=${pfJsRes.status}, wasmAsset=${wasmFile || 'none'}`);

    const allPassed = checks.every((c) => c.status === 'PASS');
    fs.mkdirSync('reports', { recursive: true });
    fs.writeFileSync(
      'reports/APACHE-LOCAL-VERIFY.json',
      JSON.stringify(
        {
          checkedAt: '2026-12-27',
          serverVersion: versionOut,
          mode: 'LOCAL_LOOPBACK_ISOLATED_HTTPD',
          productionServerNote: '生产线上 Apache 服务器部署仍待站长明确授权，此处验证本地同构 Apache 2.4 模块与 .htaccess 规则实机运行。',
          allPassed,
          checks,
        },
        null,
        2
      ),
      'utf-8'
    );

    if (!allPassed) process.exit(1);
    console.log(`[apache:verify] ALL ${checks.length} REAL APACHE 2.4 CHECKS PASSED! (${versionOut})`);
  } finally {
    try {
      if (child.pid) process.kill(-child.pid, 'SIGTERM');
    } catch {
      child.kill('SIGTERM');
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[apache:verify] ERROR:', err);
  process.exit(1);
});
