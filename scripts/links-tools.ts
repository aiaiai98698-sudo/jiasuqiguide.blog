import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.env.DIST_DIR || 'dist');

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkHtml(p));
    else if (ent.name.endsWith('.html')) out.push(p);
  }
  return out.sort();
}

function toRoute(file: string): string {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

function normalizeInternalHref(href: string): string | null {
  if (!href || href.startsWith('#') || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
    return null;
  }
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return null;
  if (clean.endsWith('.xml') || clean.endsWith('.txt') || clean.endsWith('.svg') || clean.endsWith('.png') || clean.endsWith('.webp') || clean.endsWith('.csv') || clean.endsWith('.json')) {
    return fs.existsSync(path.join(DIST_DIR, clean.replace(/^\//, ''))) ? null : clean;
  }
  if (clean === '/404.html') return '/404.html';
  return clean.endsWith('/') ? clean : `${clean}/`;
}

function main() {
  const mode = process.argv[2] || 'audit';
  const files = walkHtml(DIST_DIR);
  const validRoutes = new Set(files.map(toRoute));

  const edges: Array<{ sourceURL: string; targetURL: string; anchorText: string; targetStatus: 'OK' | 'BROKEN' }> = [];
  const inboundCount = new Map<string, number>();
  for (const r of validRoutes) inboundCount.set(r, 0);

  for (const f of files) {
    const src = toRoute(f);
    const html = fs.readFileSync(f, 'utf-8');
    const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi));
    for (const m of links) {
      const target = normalizeInternalHref(m[1]);
      if (!target) continue;
      const anchor = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const ok = validRoutes.has(target);
      edges.push({ sourceURL: src, targetURL: target, anchorText: anchor, targetStatus: ok ? 'OK' : 'BROKEN' });
      if (ok && target !== src) {
        inboundCount.set(target, (inboundCount.get(target) || 0) + 1);
      }
    }
  }

  const broken = edges.filter((e) => e.targetStatus === 'BROKEN');
  const orphans = Array.from(inboundCount.entries())
    .filter(([r, c]) => r !== '/' && r !== '/404.html' && c === 0)
    .map(([r]) => r);

  const coreTools = ['/tools/needs/', '/tools/billing/', '/tools/experience/', '/search/'];
  const unreachableTools = coreTools.filter((t) => (inboundCount.get(t) || 0) === 0);

  fs.mkdirSync('reports', { recursive: true });
  const graphReport = {
    totalPages: validRoutes.size,
    totalInternalEdges: edges.length,
    brokenCount: broken.length,
    brokenLinks: broken.slice(0, 50),
    orphanPages: orphans,
    unreachableCoreTools: unreachableTools,
    topInboundTargets: Array.from(inboundCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([route, inbound]) => ({ route, inbound })),
  };
  fs.writeFileSync('reports/INTERNAL-LINK-GRAPH.json', JSON.stringify(graphReport, null, 2), 'utf-8');

  if (mode === 'recommend') {
    const recommendations = [
      { from: '/recommend/', to: '/tools/needs/', reason: '新用户先判定是否需要购买' },
      { from: '/scenes/pc/', to: '/quality/latency/', reason: '电脑游戏先区分硬件帧率与网络延迟' },
      { from: '/scenes/meeting/', to: '/quality/jitter/', reason: '视频会议重点排查抖动与上传带宽' },
      { from: '/scenes/video/', to: '/traffic/multiplier/', reason: '高清视频预算联动节点倍率' },
      { from: '/reviews/', to: '/brands/guangsuyun/', reason: '机场评测联动重点品牌档案与证据边界' },
    ];
    fs.writeFileSync('reports/INTERNAL-LINK-RECOMMENDATIONS.json', JSON.stringify(recommendations, null, 2), 'utf-8');
    console.log(`[links:recommend] Wrote ${recommendations.length} semantic path recommendations.`);
    return;
  }

  console.log(
    `[links:${mode}] Pages=${validRoutes.size} | InternalEdges=${edges.length} | Broken=${broken.length} | Orphans=${orphans.length} | UnreachableTools=${unreachableTools.length}`
  );

  if (mode === 'audit' && (broken.length > 0 || orphans.length > 0 || unreachableTools.length > 0)) {
    console.error('[links:audit] FAILED:', { broken: broken.slice(0, 10), orphans, unreachableTools });
    process.exit(1);
  }
}

main();
