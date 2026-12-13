import { createTest, expect } from '@forma/framework/mocked-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './MOCK-CHECKOUT-005.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data, checkoutMock }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The checkout product is missing from the catalog.');
  const quantity = data.preconditions.cart.quantity;
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.standardDelivery.freeFromSubtotal ? 0 : data.expected.standardDelivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.retained.productName = product.name;
  data.expected.retained.quantity = String(quantity);
  data.expected.retained.total = total;
  data.expected.retained.bagLabel = formatMessage(data.expected.retained.bagLabel, { quantity }, data.expected.money.locale);
  data.expected.submitButtonText = formatMessage(data.expected.submitButtonText, { total }, data.expected.money.locale);
  data.expected.messages.submit = formatMessage(data.expected.messages.submit, { submitButtonText: data.expected.submitButtonText }, data.expected.money.locale);
  data.expected.messages.retained = formatMessage(data.expected.messages.retained, { quantity, name: product.name, total, bagLabel: data.expected.retained.bagLabel }, data.expected.money.locale);
  data.expected.messages.error = formatMessage(data.expected.messages.error, { error: data.expected.error }, data.expected.money.locale);
  checkoutMock.failNextOrder(data.input.failure);
});

test('MOCK-CHECKOUT-005 | Show fallback feedback when the server omits an error message', { tag: [Tags.MOCKED, Tags.CHECKOUT] }, async ({ page, data, checkoutPage, cartPage, shopPage, orderPage }) => {
  await test.step('Entry point: open checkout', async () => {
    await page.goto(Routes.checkout);
  });

  await test.step('1. Fill checkout and submit the order.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await checkoutPage.placeOrder.click();
    await expect(checkoutPage.error, data.expected.messages.error).toHaveText(data.expected.error);
    await expect(shopPage.notification, 'The error notification should repeat the checkout error.').toHaveText(data.expected.error);
    await expect(orderPage.confirmation, 'No order confirmation should appear after the failed submission.').toHaveCount(data.expected.confirmationCount);
  });

  await test.step('2. Check retained checkout data and retry controls.', async () => {
    const actual = {
      recipientName: await checkoutPage.recipientName.inputValue(),
      street: await checkoutPage.streetAddress.inputValue(),
      city: await checkoutPage.city.inputValue(),
      postcode: await checkoutPage.postcode.inputValue(),
      productName: await cartPage.name.innerText(),
      quantity: await cartPage.quantity.innerText(),
      total: await cartPage.total.innerText(),
      bagLabel: await shopPage.bag.getAttribute('aria-label'),
    };
    await expect(checkoutPage.placeOrder, 'The submit button should be enabled for another attempt.').toBeEnabled();
    await expect(checkoutPage.placeOrder, data.expected.messages.submit).toHaveText(data.expected.submitButtonText);
    await expect(checkoutPage.recipientName, 'The recipient name should remain editable after the failure.').toBeEditable();
    await expect(checkoutPage.standardDelivery, 'Standard delivery should remain selected after the failure.').toBeChecked();
    await expect(actual, data.expected.messages.retained).toEqual(data.expected.retained);
  });
});
