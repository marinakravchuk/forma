import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-AUTH-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  data.input.email = uniqueEmail(data.input.email);
  data.expected.email = data.input.email;
});

test('E2E-AUTH-002 | Correct registration fields and sign back into the new account', { tag: [Tags.E2E, Tags.AUTH, Tags.SCREENSHOTS] }, async ({ page, data, accountPage, authDialog, shopPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Open registration and submit the empty form.', async () => {
    await accountPage.signIn.click();
    await authDialog.signup.click();
    await authDialog.submit.click();
    const missing = await authDialog.name.evaluate((input: HTMLInputElement) => input.validity.valueMissing);
    await expect(authDialog.name, 'The empty name should receive validation focus.').toBeFocused();
    await expect(missing, 'Registration should require the buyer name.').toBe(data.expected.missing);
    await expect(authDialog.name, 'The browser should provide a name-required validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
    await expect(accountPage.greeting, 'Submitting an empty registration should not open a buyer account.').toHaveCount(data.expected.absent);
  });

  await test.step('2. Submit a one-character name.', async () => {
    await authDialog.name.fill(data.input.shortName);
    await authDialog.submit.click();
    const tooShort = await authDialog.name.evaluate((input: HTMLInputElement) => input.validity.tooShort);
    await expect(authDialog.name, 'The one-character name should receive validation focus.').toBeFocused();
    await expect(tooShort, 'The name should be rejected for containing fewer than two characters.').toBe(data.expected.tooShort);
    await expect(authDialog.name, 'The browser should provide a name-length validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('3. Correct the name.', async () => {
    await authDialog.name.fill(data.input.name);
    await expect(authDialog.name, 'Correcting the name should clear its validation message.').toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('4. Submit a malformed email and a short password.', async () => {
    await authDialog.email.fill(data.input.invalidEmail);
    await authDialog.password.fill(data.input.shortPassword);
    await authDialog.submit.click();
    const mismatch = await authDialog.email.evaluate((input: HTMLInputElement) => input.validity.typeMismatch);
    await expect(authDialog.email, 'The malformed email should receive validation focus.').toBeFocused();
    await expect(mismatch, 'Registration should reject the malformed email.').toBe(data.expected.emailMismatch);
    await expect(authDialog.email, 'The browser should provide an email-format validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
    await expect(authDialog.name, 'The form should retain Alex Validation while correcting the email.').toHaveValue(data.expected.name);
  });

  await test.step('5. Correct the email address.', async () => {
    await authDialog.email.fill(data.input.email);
    await expect(authDialog.email, 'Correcting the email should clear its validation message.').toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('6. Submit the form with the short password.', async () => {
    await authDialog.submit.click();
    const tooShort = await authDialog.password.evaluate((input: HTMLInputElement) => input.validity.tooShort);
    await expect(authDialog.password, 'The short password should receive validation focus.').toBeFocused();
    await expect(tooShort, 'Registration should reject a password shorter than eight characters.').toBe(data.expected.tooShort);
    await expect(authDialog.password, 'The browser should provide a password-length validation message.').not.toHaveJSProperty('validationMessage', data.expected.empty);
    await expect(authDialog.email, 'The form should retain the corrected unused email.').toHaveValue(data.expected.email);
    await expect(accountPage.greeting, 'A short password should not create an authenticated account.').toHaveCount(data.expected.absent);
  });

  await test.step('7. Correct the password.', async () => {
    await authDialog.password.fill(data.input.password);
    await expect(authDialog.password, 'Correcting the password should clear its validation message.').toHaveJSProperty('validationMessage', data.expected.empty);
  });

  await test.step('8. Submit the corrected buyer registration.', async () => {
    await authDialog.submit.click();
    await expect(accountPage.greeting, 'Registration should open the account with Hello, Alex Validation.').toHaveText(data.expected.greeting);
    await expect(shopPage.notification, 'Registration should display the notification Hello, Alex Validation.').toHaveText(data.expected.notification);
    await expect(authDialog.root, 'Successful registration should close the validation form.').toHaveCount(data.expected.absent);
  });

  await test.step('9. Sign out of the newly created account.', async () => {
    await accountPage.logout.click();
    await expect(shopPage.notification, 'Signing out should display Signed out.').toHaveText(data.expected.signedOut);
    await expect(shopPage.account, 'The header should offer Sign in to your account after logout.').toHaveAttribute('aria-label', data.expected.guestLabel);
  });

  await test.step('10. Sign back in with the corrected registration credentials.', async () => {
    await shopPage.account.click();
    await authDialog.email.fill(data.input.email);
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    await expect(accountPage.greeting, 'The newly registered credentials should reopen the account for Alex Validation.').toHaveText(data.expected.greeting);
    await expect(shopPage.notification, 'Signing back in should display Hello, Alex Validation.').toHaveText(data.expected.notification);
    await expect(authDialog.error, 'The completed registration and new sign-in should leave no authentication error.').toHaveCount(data.expected.absent);
  });
});
