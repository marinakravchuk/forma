import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.user.email = uniqueEmail(data.preconditions.user.email);
  await api.register(data.preconditions.user);
  await api.signOut({});
  data.input.email = data.preconditions.user.email;
});

test('AUTH-001 | Sign in to an existing buyer account', { tag: [Tags.UI, Tags.AUTH] }, async ({ page, data, accountPage, authDialog, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Sign in with the buyer credentials.', async () => {
    await accountPage.signIn.click();
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    const actual = { notification: await shopPage.notification.innerText(), greeting: await accountPage.greeting.innerText() };
    await expect(actual, 'The notification and account greeting should both read Hello, Alex Example.').toEqual(data.expected);
  });
});
