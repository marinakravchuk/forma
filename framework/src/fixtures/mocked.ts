import { test as base } from './test';
import { createDataFixture } from './data';
import type { CaseData } from '../models/testData';
import { CheckoutMock } from '../mocks/CheckoutMock';

export const test = base.extend<{ checkoutMock: CheckoutMock }>({
  checkoutMock: async ({ page }, use) => {
    const mock = new CheckoutMock(page);
    await mock.install();
    try { await use(mock); }
    finally { await mock.dispose(); }
  },
});

export function createTest<Data extends object>(template: Data) {
  return test.extend<{ data: CaseData<Data> }>({
    data: [createDataFixture(template), { scope: 'test' }],
  });
}

export { expect } from '../reporting/expect';
