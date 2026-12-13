import { defineConfig } from '@playwright/test';
import base from '../playwright.config';

const suite = process.env.FORMA_SUITE;
if (!suite || !['full', 'api', 'ui', 'e2e', 'mocked', 'smoke', 'delivery', 'case'].includes(suite)) {
  throw new Error('Select a FORMA_SUITE before running the pipeline.');
}
const output = '../ci-results/' + suite;
const port = suite === 'delivery' ? 5198 : 5197;
const target = process.env.FORMA_TARGET ?? 'local';
if (target !== 'local' && target !== 'qa') throw new Error('Unknown FORMA_TARGET. Choose local or qa.');

function qaOrigin() {
  if (suite !== 'case') throw new Error('Branch QA requires a single case ID.');
  const url = process.env.FORMA_QA_BASE_URL?.trim();
  if (!url || !URL.canParse(url)) throw new Error('Set FORMA_QA_BASE_URL on the qa environment.');
  const origin = new URL(url);
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' ||
      origin.search || origin.hash || /^(?:127\.|0\.0\.0\.0$|\[::1\]$)|(?:^|\.)localhost\.?$/.test(origin.hostname)) {
    throw new Error('FORMA_QA_BASE_URL must be the HTTPS origin of the deployed QA site.');
  }
  return origin.origin;
}

const baseURL = target === 'qa' ? qaOrigin() : 'http://127.0.0.1:' + port;

export default defineConfig({
  ...base,
  testDir: '../tests',
  forbidOnly: true,
  failOnFlakyTests: true,
  workers: 3,
  outputDir: output + '/artifacts',
  reporter: [
    ['line'],
    ['html', { outputFolder: output + '/report', open: 'never' }],
    ['json', { outputFile: output + '/results.json' }],
  ],
  use: { ...base.use, baseURL },
  webServer: target === 'qa' ? undefined : {
    cwd: process.cwd(),
    command: suite === 'delivery'
      ? 'npm run preview -w web -- --config ../scripts/preview.config.ts --port ' + port
      : 'npm run dev -w web -- --port ' + port,
    url: baseURL,
    reuseExistingServer: false,
  },
});
