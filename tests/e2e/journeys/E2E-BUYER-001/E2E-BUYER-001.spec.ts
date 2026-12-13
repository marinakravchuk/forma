import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-BUYER-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const buyer = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  const state = await api.state();
  const products = await api.products();
  const product = products.find(item => item.id === data.input.productId);
  if (!product) throw new Error('The journey product is absent from the catalog.');
  const variant = product.variants.find(item => item.id === data.input.variantId);
  if (!variant) throw new Error('The journey variant is absent from the catalog.');
  const shops = new Map(state.sellers.map(shop => [shop.id, shop.name]));
  const query = data.input.query.toLocaleLowerCase(data.expected.money.locale);
  data.expected.searchNames = products.filter(item => [item.name, item.description, shops.get(item.sellerId) ?? ''].join(' ').toLocaleLowerCase(data.expected.money.locale).includes(query)).map(item => item.name);
  const quantity = data.input.quantity;
  const price = formatMoney(product.price, data.expected.money);
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.productName = product.name;
  data.expected.unitPrice = price;
  data.expected.added.name = product.name;
  data.expected.added.colour = variant.color;
  data.expected.added.size = variant.size;
  data.expected.bag.name = product.name;
  data.expected.bag.colour = variant.color;
  data.expected.bag.size = variant.size;
  data.expected.bag.quantity = String(quantity);
  data.expected.bag.total = total;
  data.expected.bag.label = formatMessage(data.expected.bag.label, { quantity }, data.expected.money.locale);
  data.expected.form.email = buyer.email;
  data.expected.form.submit = formatMessage(data.expected.form.submit, { total }, data.expected.money.locale);
  data.expected.order.names[0] = product.name;
  data.expected.order.variants[0] = formatMessage(data.expected.order.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.order.quantities[0] = formatMessage(data.expected.order.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.order.total = total;
  data.expected.history.total = total;
  data.expected.history.quantity = formatMessage(data.expected.history.quantity, { quantity }, data.expected.money.locale);
  const values = { name: product.name, names: data.expected.searchNames.join(', '), quantity, price, total, label: data.expected.bag.label, submit: data.expected.form.submit };
  for (const key of Object.keys(data.expected.messages)) {
    data.expected.messages[key] = formatMessage(String(data.expected.messages[key]), values, data.expected.money.locale);
  }
});

test('E2E-BUYER-001 | Buy from the catalog and find the purchase in order history', { tag: [Tags.E2E, Tags.CHECKOUT, Tags.SCREENSHOTS] }, async ({ page, data, shopPage, catalogPage, productPage, cartPage, checkoutPage, orderPage, accountPage }) => {
  await test.step('Entry point: open collection', async () => {
    await page.goto(Routes.catalog);
  });

  await test.step('1. Search the collection for the product.', async () => {
    await shopPage.searchToggle.click();
    await shopPage.searchInput.fill(data.input.query);
    await shopPage.searchSubmit.click();
    await expect(catalogPage.productNames, data.expected.messages.search).toHaveText(data.expected.searchNames);
  });

  await test.step('2. Open the product and check its name and price.', async () => {
    await catalogPage.openProduct(data.input.productId).click();
    await expect(productPage.heading, data.expected.messages.product).toHaveText(data.expected.productName);
    await expect(productPage.price, data.expected.messages.product).toHaveText(data.expected.unitPrice);
  });

  await test.step('3. Select White and size M.', async () => {
    await productPage.colour(data.input.colour).click();
    await productPage.size(data.input.size).click();
    await expect(productPage.colour(data.input.colour), 'White should be the selected colour.').toHaveAttribute('aria-pressed', data.expected.selected);
    await expect(productPage.size(data.input.size), 'M should be the selected size.').toHaveAttribute('aria-pressed', data.expected.selected);
  });

  await test.step('4. Add the selected product to the bag.', async () => {
    await productPage.addToBag.click();
    await expect(shopPage.dialogNotification, 'Adding the product should display Added to bag.').toHaveText(data.expected.addedNotification);
  });

  await test.step('5. Inspect the item in the bag.', async () => {
    const actual = { name: await cartPage.name.innerText(), colour: await cartPage.colour.inputValue(), size: await cartPage.size.inputValue(), quantity: await cartPage.quantity.innerText() };
    await expect(actual, data.expected.messages.added).toEqual(data.expected.added);
  });

  await test.step('6. Open the full bag and increase the quantity to two.', async () => {
    await cartPage.openFull.click();
    await cartPage.increase.click();
    await expect(cartPage.quantity, 'The bag quantity should become two.').toHaveText(data.expected.bag.quantity);
  });

  await test.step('7. Verify the updated bag and total.', async () => {
    const actual = { name: await cartPage.name.innerText(), colour: await cartPage.colour.inputValue(), size: await cartPage.size.inputValue(), quantity: await cartPage.quantity.innerText(), total: await cartPage.total.innerText(), label: await shopPage.bag.getAttribute('aria-label') };
    await expect(actual, data.expected.messages.bag).toEqual(data.expected.bag);
  });

  await test.step('8. Proceed to checkout and fill contact and delivery details.', async () => {
    await cartPage.checkout.click();
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    const actual = { name: await checkoutPage.recipientName.inputValue(), email: await checkoutPage.accountEmail.inputValue(), street: await checkoutPage.streetAddress.inputValue(), city: await checkoutPage.city.inputValue(), postcode: await checkoutPage.postcode.inputValue(), submit: await checkoutPage.placeOrder.innerText() };
    await expect(checkoutPage.standardDelivery, 'Standard delivery should be selected.').toBeChecked();
    await expect(actual, data.expected.messages.form).toEqual(data.expected.form);
  });

  await test.step('9. Submit the order and check confirmation.', async () => {
    await checkoutPage.placeOrder.click();
    await expect(orderPage.successNotification, 'The notification should confirm an order numbered FM- followed by digits.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The order should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(orderPage.number, 'The order number should be FM- followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
  });

  await test.step('10. Check the purchased items, delivery and total.', async () => {
    const number = await orderPage.number.innerText();
    data.expected.history.number = formatMessage(data.expected.history.number, { number }, data.expected.money.locale);
    const rows = await orderPage.itemRows.all();
    const actual = { names: await Promise.all(rows.map(row => orderPage.itemName(row).innerText())), variants: await Promise.all(rows.map(row => orderPage.itemVariant(row).innerText())), quantities: await Promise.all(rows.map(row => orderPage.itemQuantityAndPrice(row).innerText())), recipient: await orderPage.recipientName.innerText(), address: await orderPage.address.innerText(), total: await orderPage.total.innerText(), bagLabel: await shopPage.bag.getAttribute('aria-label') };
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
  });

  await test.step('11. Open order history and count the purchases.', async () => {
    await orderPage.history.click();
    await expect(accountPage.orders, 'Order history should contain exactly one purchase.').toHaveCount(data.expected.history.count);
  });

  await test.step('12. Compare the history entry with the confirmed order.', async () => {
    const actual = { count: await accountPage.orders.count(), number: await accountPage.orderNumbers.innerText(), total: await accountPage.orderTotals.innerText(), quantity: await accountPage.orderQuantities.innerText(), status: await accountPage.orderStatuses.innerText() };
    await expect(actual, data.expected.messages.history).toEqual(data.expected.history);
  });
});
