import { execSync } from 'node:child_process';

function run(cmd: string, envExtra: Record<string, string> = {}) {
  console.log(`\n>>> [release:check] ${cmd}`);
  execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...envExtra } });
}

function main() {
  run('npm run data:validate');
  run('npm run research:recalculate');
  run('npm run test');
  run('npm run check');
  run('npm run build:production');
  run('npm run content:audit', { DIST_DIR: 'dist' });
  run('npm run seo:audit', { DIST_DIR: 'dist', INDEXABLE: 'true' });
  run('npm run links:audit', { DIST_DIR: 'dist' });
  run('npm run privacy:audit', { DIST_DIR: 'dist' });
  run('npm run build:preview');
  run('npm run seo:audit', { DIST_DIR: 'dist-preview', INDEXABLE: 'false' });
  run('npm run privacy:audit', { DIST_DIR: 'dist-preview' });
  console.log('\n[release:check] ALL GATES PASSED!');
}

main();
