import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const suites = new Map([
  ['full', []],
  ['api', ['tests/api/']],
  ['ui', ['tests/ui/']],
  ['e2e', ['tests/e2e/']],
  ['mocked', ['tests/mocked/']],
  ['smoke', ['--grep', '@smoke']],
  ['delivery', ['--grep', '@smoke|(?:^|[ /])CHECKOUT-001\\.spec\\.ts']],
]);
const suite = process.argv[2];
if (suite === 'pr') {
  const review = spawnSync('npm', ['run', 'ci:pr'], { stdio: 'inherit' });
  if (review.error) throw review.error;
  process.exit(review.status ?? 1);
}
if (suite === 'case') {
  const id = process.argv[3] || process.env.CASE_ID || '';
  if (!/^[A-Z][A-Z0-9-]*-\d{3}$/.test(id)) throw new Error('Provide a case ID such as AUTH-006.');
  suites.set('case', ['/' + id + '\\.spec\\.ts$']);
}
if (!suites.has(suite)) throw new Error('Choose a suite: ' + [...suites.keys()].join(', '));
if (!process.env.GITHUB_ACTIONS) {
  const check = spawnSync('npm', ['run', 'check:steps'], { stdio: 'inherit' });
  if (check.error) throw check.error;
  if (check.status !== 0) process.exit(1);
}
const dir = resolve('ci-results', suite);
mkdirSync(dir, { recursive: true });
const file = dir + '/results.json';
const start = Date.now();
const result = spawnSync(process.execPath, [
  'node_modules/@playwright/test/cli.js', 'test', '--config=scripts/ci.config.ts', ...suites.get(suite),
], { stdio: 'inherit', env: { ...process.env, CI: 'true', FORMA_SUITE: suite } });
if (result.error) throw result.error;
if (!existsSync(file)) throw new Error('No Playwright report was generated.');
const { stats, errors, suites: files } = JSON.parse(readFileSync(file, 'utf8'));
if (Date.parse(stats.startTime) < start - 1000) throw new Error('Refusing to use a previous report.');
const { expected, unexpected, flaky, skipped } = stats;
const tags = new Set(files.flatMap(file => file.specs.flatMap(spec => spec.tags)));
const fullRun = suite === 'full';
const required = fullRun ? ['api', 'ui', 'e2e', 'mocked', 'smoke'] : suite === 'delivery' ? ['smoke'] : [];
const reported = new Set(files.map(item => item.file));
const complete = !fullRun || readdirSync('tests', { recursive: true })
  .filter(path => path.endsWith('.spec.ts')).every(path => reported.has(path));
const coverage = complete && required.every(tag => tags.has(tag))
  && (suite !== 'delivery' || files.some(file => file.file.endsWith('/CHECKOUT-001.spec.ts')))
  && (suite !== 'case' || expected === 1);
const passed = result.status === 0 && !errors.length && coverage
  && expected > 0 && !(flaky || skipped || unexpected);
const summary = { suite, passed, coverage, ...stats, errors: errors.length };
writeFileSync(dir + '/gate.json', JSON.stringify(summary, null, 2));
const line = 'FORMA ' + suite + ' · ' + (passed ? 'Passed' : 'Blocked') + ' · ' + expected + ' passed, ' + unexpected + ' failed, ' + flaky + ' flaky, ' + skipped + ' skipped';
console.log(line);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### ' + line + '\n');
process.exitCode = passed ? 0 : 1;
