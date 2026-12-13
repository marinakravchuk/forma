import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = new URL('https://pages.example.test/forma/');
const browser = await chromium.launch();
const problems = [];

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  page.on('pageerror', error => problems.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(base.pathname.length) || 'index.html';
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || !/^(?:index\.html|assets\/[\w.-]+)$/.test(file)) {
      problems.push(url.href);
      return route.abort();
    }
    const path = 'web/dist/' + file;
    try {
      await readFile(path);
      await route.fulfill({ path });
    } catch {
      problems.push(path);
      await route.abort();
    }
  });
  await page.goto(base.href + '#/catalog');
  const count = page.getByTestId('catalog-count');
  await count.waitFor();
  assert.match(await count.innerText(), /^[1-9]\d* pieces? in the collection/);
  const image = page.locator('main img').first();
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(node => node.decode());
  await page.getByTestId('header-account').click();
  await page.getByTestId('auth-demo-buyer').click();
  await page.waitForURL(base.href + '#/account');
  assert.deepEqual(problems, []);
  console.log('Static storefront verified under /forma/ with no API requests.');
} finally {
  await browser.close();
}
