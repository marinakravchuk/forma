import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-005.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.input.email = uniqueEmail(data.input.email);
});

test('AUTH-005 | Register a seller and open the new shop', { tag: [Tags.UI, Tags.AUTH, Tags.SCREENSHOTS] }, async ({ page, data, accountPage, authDialog, sellerPage, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Register the seller account and shop.', async () => {
    await accountPage.signIn.click();
    await authDialog.signup.click();
    await authDialog.sellerRole.click();
    await authDialog.name.fill(data.input.name);
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.shopName.fill(data.input.shopName);
    await authDialog.city.fill(data.input.city);
    await authDialog.submit.click();
    const actual = { notification: await shopPage.notification.innerText(), heading: await sellerPage.heading.innerText(), shop: await sellerPage.shopName.innerText(), city: await sellerPage.shopCity.innerText(), metrics: await Promise.all(data.expected.metrics.map((_, index) => sellerPage.metric(index).innerText())) };
    await expect(actual, 'Registration should greet Alex Seller and open Shop overview for Atlas Studio in Madrid, with revenue €0, zero orders, average €0 and zero active products.').toEqual(data.expected);
  });
});
