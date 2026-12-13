import type { CaseData } from '../models/testData';
import { createDataFixture } from './data';
import { test as base, expect } from '@playwright/test';
import { FormaApi } from '../api/FormaApi';

type ApiFixtures = { api: FormaApi };

export const test = base.extend<ApiFixtures>({
  api: [async ({ request }, use) => {
    const api = new FormaApi(request);
    try { await use(api); }
    finally { await api.deleteSession(); }
  }, { auto: true }],
});

export function createTest<Data extends object>(template: Data) {
  return test.extend<{ data: CaseData<Data> }>({
    data: [createDataFixture(template), { scope: 'test' }],
  });
}

export { expect };
