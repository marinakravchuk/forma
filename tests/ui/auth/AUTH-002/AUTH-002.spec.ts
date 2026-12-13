import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './AUTH-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.user.email = uniqueEmail(data.preconditions.user.email);
  await api.register(data.preconditions.user);
  await api.signOut({});
  data.input.email = data.preconditions.user.email;
});

test('AUTH-002 | Display an incorrect-password error', { tag: [Tags.UI, Tags.AUTH] }, async ({ page, data, accountPage, authDialog }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Submit the buyer email with an incorrect password.', async () => {
    await accountPage.signIn.click();
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    await expect(authDialog.error, 'The sign-in form should display Incorrect email or password.').toHaveText(data.expected.error);
  });
});
