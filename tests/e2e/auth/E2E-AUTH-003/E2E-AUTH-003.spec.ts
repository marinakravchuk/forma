import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-AUTH-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.user.email = uniqueEmail(data.preconditions.user.email);
  const user = await api.register(data.preconditions.user);
  const state = await api.state();
  const shop = state.sellers.find(item => item.id === user.sellerId);
  if (!shop) throw new Error('The prepared seller shop is missing.');
  const signedOut = await api.signOut({});
  if (!signedOut.ok) throw new Error(JSON.stringify(signedOut.error));
  data.input.registration.email = user.email;
  data.input.password = data.preconditions.user.password;
  data.expected.retained.email = user.email;
  data.expected.shop.name = shop.name;
  data.expected.shop.city = shop.city;
  data.expected.notification = formatMessage(data.expected.notification, { name: user.name }, data.expected.locale);
  data.expected.messages.shop = formatMessage(data.expected.messages.shop, { shop: shop.name, city: shop.city }, data.expected.locale);
});

test('E2E-AUTH-003 | Recover from duplicate registration and access the existing seller shop', { tag: [Tags.E2E, Tags.AUTH, Tags.SELLER] }, async ({ page, data, accountPage, authDialog, shopPage, sellerPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Attempt seller registration with an existing email.', async () => {
    await accountPage.signIn.click();
    await authDialog.signup.click();
    await authDialog.sellerRole.click();
    await authDialog.name.fill(data.input.registration.name);
    await authDialog.email.fill(data.input.registration.email);
    await authDialog.password.fill(data.input.registration.password);
    await authDialog.shopName.fill(data.input.registration.shopName);
    await authDialog.city.fill(data.input.registration.city);
    await authDialog.submit.click();
    await expect(authDialog.error, 'Registration should display An account with this email already exists. Try signing in.').toHaveText(data.expected.duplicateError);
  });

  await test.step('2. Inspect the rejected registration form and dashboard access.', async () => {
    const actual = { name: await authDialog.name.inputValue(), email: await authDialog.email.inputValue(), shop: await authDialog.shopName.inputValue(), city: await authDialog.city.inputValue() };
    await expect(actual, 'The rejected registration should retain Alex Seller, the existing email, Second Studio and Madrid.').toEqual(data.expected.retained);
    await expect(sellerPage.heading, 'Duplicate registration should not open a seller dashboard.').toHaveCount(data.expected.absent);
  });

  await test.step('3. Switch to sign-in and clear the registration error.', async () => {
    await authDialog.login.click();
    await expect(authDialog.submit, 'The form should offer Sign in to your account.').toHaveText(data.expected.loginButton);
    await expect(authDialog.error, 'Switching to sign-in should remove the duplicate-email error.').toHaveCount(data.expected.absent);
    await expect(authDialog.shopName, 'The sign-in form should not contain a shop-name field.').toHaveCount(data.expected.absent);
  });

  await test.step('4. Inspect the sign-in fields after switching modes.', async () => {
    const actual = { email: await authDialog.email.inputValue(), password: await authDialog.password.inputValue() };
    await expect(actual, 'Switching modes should start with empty email and password fields.').toEqual(data.expected.reset);
  });

  await test.step('5. Try to sign in with the rejected registration password.', async () => {
    await authDialog.email.fill(data.input.registration.email);
    await authDialog.password.fill(data.input.registration.password);
    await authDialog.submit.click();
    await expect(authDialog.error, 'The rejected registration password should produce Incorrect email or password.').toHaveText(data.expected.loginError);
    await expect(authDialog.email, 'Sign-in rejection should preserve the existing seller email.').toHaveValue(data.expected.retained.email);
    await expect(authDialog.submit, 'The seller should be able to correct the sign-in credentials.').toBeEnabled();
    await expect(sellerPage.heading, 'The rejected registration password should not grant seller access.').toHaveCount(data.expected.absent);
  });

  await test.step('6. Use the original password and open the existing shop.', async () => {
    await authDialog.password.fill(data.input.password);
    await authDialog.submit.click();
    await expect(sellerPage.heading, 'Correct credentials should open Shop overview.').toHaveText(data.expected.shop.heading);
    await expect(shopPage.notification, 'Signing in should welcome the existing seller Jordan Seller.').toHaveText(data.expected.notification);
    await expect(authDialog.error, 'The authentication error should be absent after successful seller sign-in.').toHaveCount(data.expected.absent);
  });

  await test.step('7. Check the original shop name and location.', async () => {
    const actual = { heading: await sellerPage.heading.innerText(), name: await sellerPage.shopName.innerText(), city: await sellerPage.shopCity.innerText() };
    await expect(actual, data.expected.messages.shop).toEqual(data.expected.shop);
  });
});
