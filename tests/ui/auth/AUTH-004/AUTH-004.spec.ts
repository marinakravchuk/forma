import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-004.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
});

test('AUTH-004 | Sign out of the buyer account', { tag: [Tags.UI, Tags.AUTH] }, async ({ page, data, accountPage, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Sign out.', async () => {
    await accountPage.logout.click();
    const actual = { notification: await shopPage.notification.innerText(), bagLabel: await shopPage.bag.getAttribute('aria-label') };
    await expect(actual, 'Signing out should display Signed out. and an empty guest bag counter.').toEqual(data.expected);
  });
});
