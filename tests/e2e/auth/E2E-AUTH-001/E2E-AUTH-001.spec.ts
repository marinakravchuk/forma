import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-AUTH-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.user.email = uniqueEmail(data.preconditions.user.email);
  const user = await api.register(data.preconditions.user);
  const signedOut = await api.signOut({});
  if (!signedOut.ok) throw new Error(JSON.stringify(signedOut.error));
  data.input.email = user.email;
  data.input.password = data.preconditions.user.password;
  data.expected.email = user.email;
  data.expected.greeting = formatMessage(data.expected.greeting, { name: user.name }, data.expected.locale);
  data.expected.notification = formatMessage(data.expected.notification, { name: user.name }, data.expected.locale);
  data.expected.messages.success = formatMessage(data.expected.messages.success, { name: user.name }, data.expected.locale);
});

test('E2E-AUTH-001 | Recover from invalid sign-in attempts and end the session', { tag: [Tags.E2E, Tags.AUTH] }, async ({ page, data, accountPage, authDialog, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Open sign-in and submit the empty form.', async () => {
    await accountPage.signIn.click();
    await authDialog.submit.click();
    const emailMissing = await authDialog.email.evaluate((input: HTMLInputElement) => input.validity.valueMissing);
    const passwordMissing = await authDialog.password.evaluate((input: HTMLInputElement) => input.validity.valueMissing);
    await expect(authDialog.email, 'The empty email field should receive validation focus.').toBeFocused();
    await expect(emailMissing, 'Email should be rejected as a required field.').toBe(data.expected.missing);
    await expect(passwordMissing, 'Password should be rejected as a required field.').toBe(data.expected.missing);
    await expect(authDialog.email, 'The browser should provide an email-required validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
    await expect(accountPage.greeting, 'The empty form should not authenticate the buyer.').toHaveCount(data.expected.absent);
  });

  await test.step('2. Submit an email without the at sign.', async () => {
    await authDialog.email.fill(data.input.invalidEmail);
    await authDialog.submit.click();
    const mismatch = await authDialog.email.evaluate((input: HTMLInputElement) => input.validity.typeMismatch);
    await expect(authDialog.email, 'The malformed email should receive validation focus.').toBeFocused();
    await expect(mismatch, 'The email should be rejected because its format is invalid.').toBe(data.expected.emailMismatch);
    await expect(authDialog.email, 'The browser should provide an email-format validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('3. Correct the email address.', async () => {
    await authDialog.email.fill(data.input.email);
    await expect(authDialog.email, 'Correcting the email should clear its native validation message.').toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('4. Submit the form without a password.', async () => {
    await authDialog.submit.click();
    await expect(authDialog.password, 'The empty password should receive validation focus.').toBeFocused();
    await expect(authDialog.password, 'The browser should provide a password-required validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
    await expect(authDialog.email, 'The form should retain the corrected registered email.').toHaveValue(data.expected.email);
  });

  await test.step('5. Submit the registered email with an incorrect password.', async () => {
    await authDialog.password.fill(data.input.wrongPassword);
    await authDialog.submit.click();
    await expect(authDialog.error, 'The form should display Incorrect email or password.').toHaveText(data.expected.loginError);
    await expect(authDialog.email, 'The server rejection should preserve the registered email.').toHaveValue(data.expected.email);
    await expect(authDialog.submit, 'The form should allow another sign-in attempt after rejection.').toBeEnabled();
    await expect(accountPage.greeting, 'An incorrect password should not authenticate the buyer.').toHaveCount(data.expected.absent);
  });

  await test.step('6. Correct the password and sign in successfully.', async () => {
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    await expect(accountPage.greeting, data.expected.messages.success).toHaveText(data.expected.greeting);
    await expect(shopPage.notification, data.expected.messages.success).toHaveText(data.expected.notification);
    await expect(authDialog.error, 'The incorrect-password error should be absent after successful sign-in.').toHaveCount(data.expected.absent);
    await expect(authDialog.root, 'Successful sign-in should close the authentication dialog.').toHaveCount(data.expected.absent);
  });

  await test.step('7. Sign out and return to the guest state.', async () => {
    await accountPage.logout.click();
    await expect(shopPage.notification, 'Signing out should display Signed out.').toHaveText(data.expected.signedOut);
    await expect(shopPage.account, 'The header should offer Sign in to your account after logout.').toHaveAttribute('aria-label', data.expected.guestLabel);
  });
});
