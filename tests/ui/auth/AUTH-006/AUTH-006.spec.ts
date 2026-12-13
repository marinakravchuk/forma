import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-006.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.input.email = uniqueEmail(data.preconditions.sellerEmail);
  await api.registerSeller(data.input.email);
  await api.signOut({});
});

test('AUTH-006 | Show duplicate-email feedback in seller registration', { tag: [Tags.UI, Tags.AUTH] }, async ({ page, data, accountPage, authDialog }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Submit seller registration with an existing email.', async () => {
    await accountPage.signIn.click();
    await authDialog.signup.click();
    await authDialog.sellerRole.click();
    await authDialog.name.fill(data.input.name);
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.shopName.fill(data.input.shopName);
    await authDialog.city.fill(data.input.city);
    await authDialog.submit.click();
    await expect(authDialog.error, 'Registration should display An account with this email already exists. Try signing in.').toHaveText(data.expected.error);
    await expect(authDialog.shopName, 'The rejected form should retain the entered shop name Atlas Studio.').toHaveValue(data.expected.shop);
  });
});
