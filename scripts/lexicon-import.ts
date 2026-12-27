import fs from 'node:fs';
import path from 'node:path';

const RAW_FILE = path.resolve('data-private/raw/机场博客与VPN站_域名品牌及栏目命名词库.txt');
const PRIVATE_OUT = path.resolve('data-private/normalized/NAMING-LEXICON.json');
const PUBLIC_GLOSSARY_OUT = path.resolve('src/data/approved/glossary.json');

interface LexiconTerm {
  id: string;
  categoryCode: string;
  categoryName: string;
  term: string;
  meaningZh: string;
  mappedUrl: string;
}

interface LexiconCategory {
  code: string;
  name: string;
  purpose: string;
  defaultUrl: string;
  terms: LexiconTerm[];
}

interface ComboExample {
  groupCode: string;
  groupName: string;
  enName: string;
  zhName: string;
  task: string;
}

interface ConfusionRule {
  id: string;
  topic: string;
  rule: string;
}

const CATEGORY_URL_MAP: Record<string, string> = {
  '01': '/vpn-vs-accelerator/',
  '02': '/recommend/',
  '03': '/billing/',
  '04': '/quality/latency/',
  '05': '/brands/',
  '06': '/gaming/',
  '07': '/quality/speed/',
  '08': '/return/',
  '09': '/tools/needs/',
  '10': '/billing/',
  '11': '/clients/',
  '12': '/methodology/',
  '13': '/recommend/',
};

function mapTermUrl(term: string, fallbackUrl: string): string {
  const t = term.toLowerCase();
  if (t.includes('upfront') || t.includes('monthly') || t.includes('quarterly') || t.includes('annual') || t.includes('billing') || t.includes('pricing') || t.includes('price') || t.includes('cost') || t.includes('budget')) return '/billing/';
  if (t.includes('reset') || t.includes('expiry')) return '/traffic/reset/';
  if (t.includes('multiplier') || t.includes('data cap') || t.includes('data allowance') || t.includes('usage') || t.includes('top-up')) return '/traffic/multiplier/';
  if (t.includes('refund') || t.includes('renewal')) return '/renewal/';
  if (t.includes('trial') || t.includes('free')) return '/trial/';
  if (t.includes('device limit')) return '/scenes/family/';
  if (t.includes('latency') || t.includes('ping') || t.includes('route') || t.includes('relay')) return '/quality/latency/';
  if (t.includes('jitter')) return '/quality/jitter/';
  if (t.includes('packet loss')) return '/quality/loss/';
  if (t.includes('peak hours') || t.includes('off-peak')) return '/quality/peak/';
  if (t.includes('bandwidth') || t.includes('throughput') || t.includes('speed') || t.includes('benchmark') || t.includes('test')) return '/quality/speed/';
  if (t.includes('client') || t.includes('clash') || t.includes('setup') || t.includes('install') || t.includes('config') || t.includes('profile') || t.includes('subscription') || t.includes('compatibility') || t.includes('platform') || t.includes('version')) return '/clients/';
  if (t.includes('timeout') || t.includes('error') || t.includes('fix') || t.includes('diagnostics') || t.includes('troubleshooting')) return '/quality/latency/';
  if (t.includes('calculator') || t.includes('compare') || t.includes('matcher')) return '/tools/billing/';
  if (t.includes('selector') || t.includes('finder') || t.includes('filter')) return '/tools/needs/';
  if (t.includes('tracker') || t.includes('baseline') || t.includes('sample') || t.includes('snapshot') || t.includes('history')) return '/tools/experience/';
  if (t.includes('methodology') || t.includes('evidence') || t.includes('dataset') || t.includes('report')) return '/research/';
  if (t.includes('review') || t.includes('directory') || t.includes('atlas') || t.includes('database') || t.includes('provider')) return '/brands/';
  if (t.includes('plan') || t.includes('taocan') || t.includes('jiage')) return '/plans/';
  if (t.includes('vpn') || t.includes('proxy') || t.includes('tunnel')) return '/vpn-vs-accelerator/';
  if (t.includes('region') || t.includes('global') || t.includes('international')) return '/return/';
  if (t.includes('stream')) return '/scenes/video/';
  return fallbackUrl;
}

function main() {
  if (!fs.existsSync(RAW_FILE)) {
    console.error(`[lexicon:import] Missing raw file: ${RAW_FILE}`);
    process.exit(1);
  }

  const rawText = fs.readFileSync(RAW_FILE, 'utf-8').replace(/^\uFEFF/, '');
  const lines = rawText.split(/\r?\n/);

  const categories: LexiconCategory[] = [];
  const combos: ComboExample[] = [];
  const confusionRules: ConfusionRule[] = [];

  let section = 0;
  let currentCat: LexiconCategory | null = null;
  let currentComboGroup = { code: '', name: '' };
  let currentRule: ConfusionRule | null = null;
  let termIdx = 1;
  let ruleIdx = 1;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('一｜')) {
      section = 1;
      continue;
    }
    if (line.startsWith('二｜')) {
      section = 2;
      currentCat = null;
      continue;
    }
    if (line.startsWith('三｜')) {
      section = 3;
      continue;
    }
    if (line.startsWith('四｜')) {
      section = 4;
      if (currentRule) {
        confusionRules.push(currentRule);
        currentRule = null;
      }
      continue;
    }

    if (section === 1) {
      const catMatch = line.match(/^(\d{2})｜([^｜]+)｜(.+)$/);
      if (catMatch) {
        currentCat = {
          code: catMatch[1],
          name: catMatch[2].trim(),
          purpose: catMatch[3].trim(),
          defaultUrl: CATEGORY_URL_MAP[catMatch[1]] || '/recommend/',
          terms: [],
        };
        categories.push(currentCat);
        continue;
      }
      if (currentCat && line.includes('（') && line.includes('）')) {
        const parts = line.split(/\s+\/\s+/);
        for (const p of parts) {
          const m = p.trim().match(/^(.+?)（(.+?)）$/);
          if (m) {
            const term = m[1].trim();
            const meaningZh = m[2].trim();
            currentCat.terms.push({
              id: `LEX-${String(termIdx++).padStart(3, '0')}`,
              categoryCode: currentCat.code,
              categoryName: currentCat.name,
              term,
              meaningZh,
              mappedUrl: mapTermUrl(term, currentCat.defaultUrl),
            });
          }
        }
      }
    } else if (section === 2) {
      const grpMatch = line.match(/^(\d{2})\s{2,}(.+)$/);
      if (grpMatch) {
        currentComboGroup = { code: grpMatch[1], name: grpMatch[2].trim() };
        continue;
      }
      const rowMatch = line.match(/^([A-Za-z][A-Za-z0-9]+)\s{2,}(\S+)\s{2,}(.+)$/);
      if (rowMatch && currentComboGroup.code) {
        combos.push({
          groupCode: currentComboGroup.code,
          groupName: currentComboGroup.name,
          enName: rowMatch[1].trim(),
          zhName: rowMatch[2].trim(),
          task: rowMatch[3].trim(),
        });
      }
    } else if (section === 3) {
      if (line.startsWith('•')) {
        if (currentRule) confusionRules.push(currentRule);
        currentRule = {
          id: `RULE-${String(ruleIdx++).padStart(2, '0')}`,
          topic: line.replace(/^•\s*/, '').trim(),
          rule: '',
        };
      } else if (currentRule) {
        currentRule.rule = currentRule.rule ? `${currentRule.rule} ${line}` : line;
      }
    }
  }
  if (currentRule) confusionRules.push(currentRule);

  const totalTerms = categories.reduce((sum, c) => sum + c.terms.length, 0);

  const normalized = {
    sourceFile: 'data-private/raw/机场博客与VPN站_域名品牌及栏目命名词库.txt',
    importedAt: '2026-12-27',
    categoryCount: categories.length,
    termCount: totalTerms,
    comboCount: combos.length,
    confusionRuleCount: confusionRules.length,
    boundaryNote: '本词库为命名与术语治理参考素材，组合名未核验域名可注册性与商标状态，不作搜索量或排名收益承诺。',
    referenceDocs: [
      {
        title: 'Google 搜索中心｜网站名称',
        url: 'https://developers.google.com/search/docs/appearance/site-names?hl=zh-CN',
      },
      {
        title: 'Google 搜索中心｜排名系统指南中的完全匹配网域系统',
        url: 'https://developers.google.com/search/docs/ranking/ranking-systems-guide?hl=zh-cn',
      },
    ],
    categories,
    comboExamples: combos,
    confusionRules,
  };

  fs.mkdirSync(path.dirname(PRIVATE_OUT), { recursive: true });
  fs.writeFileSync(PRIVATE_OUT, JSON.stringify(normalized, null, 2), 'utf-8');

  // Public approved slice: strictly bilingual terminology + semantic mapping + naming guardrails (no raw private paths)
  const publicGlossary = {
    updatedAt: '2026-12-27',
    categoryCount: categories.length,
    termCount: totalTerms,
    categories: categories.map((c) => ({
      code: c.code,
      name: c.name,
      purpose: c.purpose,
      terms: c.terms.map((t) => ({
        id: t.id,
        term: t.term,
        meaningZh: t.meaningZh,
        mappedUrl: t.mappedUrl,
      })),
    })),
    guardrails: confusionRules,
  };

  fs.mkdirSync(path.dirname(PUBLIC_GLOSSARY_OUT), { recursive: true });
  fs.writeFileSync(PUBLIC_GLOSSARY_OUT, JSON.stringify(publicGlossary, null, 2), 'utf-8');

  console.log(
    `[lexicon:import] PASS | Categories=${categories.length} | Terms=${totalTerms} | Combos=${combos.length} | Rules=${confusionRules.length}`
  );
}

main();
