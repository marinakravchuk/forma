import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.input.email = uniqueEmail(data.input.email);
});

test('AUTH-003 | Create a buyer account through the form', { tag: [Tags.UI, Tags.AUTH] }, async ({ page, data, accountPage, authDialog, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Register a buyer account.', async () => {
    await accountPage.signIn.click();
    await authDialog.signup.click();
    await authDialog.name.fill(data.input.name);
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    const actual = { notification: await shopPage.notification.innerText(), greeting: await accountPage.greeting.innerText() };
    await expect(actual, 'Registration should show Hello, Alex Example. in both the notification and account greeting.').toEqual(data.expected);
  });
});
