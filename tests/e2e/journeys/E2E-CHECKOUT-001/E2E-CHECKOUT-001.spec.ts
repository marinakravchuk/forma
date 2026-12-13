import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-CHECKOUT-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const sellerEmail = uniqueEmail(data.preconditions.sellerEmail);
  const buyerEmail = uniqueEmail(data.preconditions.buyerEmail);
  await api.registerSeller(sellerEmail);
  const product = await api.createProduct(data.preconditions.product);
  await api.registerBuyer(buyerEmail);
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  await api.loginSeller(sellerEmail);
  product.variants[0].stock = data.preconditions.remainingStock;
  await api.updateProduct({ id: product.id, variants: product.variants });
  await api.loginBuyer(buyerEmail);
  const reference = (await api.products()).find(item => item.id === product.id);
  if (!reference) throw new Error('The stale-stock reference product is missing.');
  const variant = reference.variants[0];
  const quantity = data.input.correctedQuantity;
  const price = formatMoney(reference.price, data.expected.money);
  const subtotal = reference.price * quantity;
  const shipping = subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.error = formatMessage(data.expected.error, { name: reference.name, size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.stockWarning = formatMessage(data.expected.stockWarning, { stock: variant.stock }, data.expected.money.locale);
  data.expected.staleQuantity = String(data.preconditions.quantity);
  data.expected.correctedQuantity = String(quantity);
  data.expected.retained.total = total;
  data.expected.retained.submit = formatMessage(data.expected.retained.submit, { total }, data.expected.money.locale);
  data.expected.order.names[0] = reference.name;
  data.expected.order.variants[0] = formatMessage(data.expected.order.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.order.quantities[0] = formatMessage(data.expected.order.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.order.total = total;
  data.expected.messages.rejection = formatMessage(data.expected.messages.rejection, { error: data.expected.error }, data.expected.money.locale);
  data.expected.messages.retained = formatMessage(data.expected.messages.retained, { total, submit: data.expected.retained.submit }, data.expected.money.locale);
  data.expected.messages.order = formatMessage(data.expected.messages.order, { quantity, name: reference.name, size: variant.size, color: variant.color, price, total }, data.expected.money.locale);
});

test('E2E-CHECKOUT-001 | Recover checkout after stock falls below the bag quantity', { tag: [Tags.E2E, Tags.CHECKOUT, Tags.SCREENSHOTS] }, async ({ page, data, checkoutPage, cartPage, orderPage, shopPage }) => {
  await test.step('Entry point: open checkout', async () => {
    await page.goto(Routes.checkout);
  });

  await test.step('1. Submit checkout with a quantity exceeding current stock.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await checkoutPage.placeOrder.click();
    await expect(checkoutPage.error, data.expected.messages.rejection).toHaveText(data.expected.error);
    await expect(shopPage.notification, 'The notification should repeat the stock-change rejection.').toHaveText(data.expected.error);
    await expect(cartPage.stockWarning, 'The bag should report that only one unit is available.').toHaveText(data.expected.stockWarning);
    await expect(cartPage.quantity, 'The rejected checkout should retain the requested quantity of two.').toHaveText(data.expected.staleQuantity);
    await expect(cartPage.increase, 'The bag should prevent increasing an already excessive quantity.').toBeDisabled();
    await expect(orderPage.confirmation, 'Rejected checkout should not display order confirmation.').toHaveCount(data.expected.absent);
  });

  await test.step('2. Reduce the quantity to one without re-entering the address.', async () => {
    await cartPage.decrease.click();
    await expect(cartPage.quantity, 'The corrected bag quantity should be one.').toHaveText(data.expected.correctedQuantity);
    await expect(cartPage.stockWarning, 'The stock warning should disappear when the quantity fits current stock.').toHaveCount(data.expected.absent);
  });

  await test.step('3. Check the preserved contact and delivery details.', async () => {
    const actual = { name: await checkoutPage.recipientName.inputValue(), street: await checkoutPage.streetAddress.inputValue(), city: await checkoutPage.city.inputValue(), postcode: await checkoutPage.postcode.inputValue(), total: await cartPage.total.innerText(), submit: await checkoutPage.placeOrder.innerText() };
    await expect(actual, data.expected.messages.retained).toEqual(data.expected.retained);
  });

  await test.step('4. Resubmit the corrected checkout.', async () => {
    await checkoutPage.placeOrder.click();
    await expect(orderPage.successNotification, 'The recovered checkout should confirm an order numbered FM- followed by digits.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The corrected checkout should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(checkoutPage.error, 'The stock-change error should be absent after successful submission.').toHaveCount(data.expected.absent);
  });

  await test.step('5. Check the corrected order quantity, delivery and total.', async () => {
    const rows = await orderPage.itemRows.all();
    const actual = { names: await Promise.all(rows.map(row => orderPage.itemName(row).innerText())), variants: await Promise.all(rows.map(row => orderPage.itemVariant(row).innerText())), quantities: await Promise.all(rows.map(row => orderPage.itemQuantityAndPrice(row).innerText())), recipient: await orderPage.recipientName.innerText(), address: await orderPage.address.innerText(), total: await orderPage.total.innerText(), bagLabel: await shopPage.bag.getAttribute('aria-label') };
    await expect(orderPage.number, 'The recovered order should have a number matching FM- followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
  });
});
