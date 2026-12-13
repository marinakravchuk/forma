import { readFile } from 'node:fs/promises';
import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './DOWNLOAD-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('Core Tee is absent from the catalog.');
  const response = await api.createOrder(data.preconditions.checkout);
  if (!response.ok) throw new Error(JSON.stringify(response.error));
  const order = response.data;
  data.expected.orderId = order.id;
  await api.login(data.preconditions.seller);
  const changed = await api.changeOrderStatus({ orderId: order.id, status: data.preconditions.cancelledStatus });
  if (!changed.ok) throw new Error(JSON.stringify(changed.error));
  await api.loginBuyer(email);
  const totalCents = product.price * data.preconditions.cart.quantity + data.expected.shippingCost;
  const values = {
    number: order.number,
    date: new Intl.DateTimeFormat(data.expected.money.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(order.createdAt)),
    email,
    status: data.expected.status,
    unitPrice: formatMoney(product.price, data.expected.money),
    shipping: formatMoney(data.expected.shippingCost, data.expected.money),
    total: formatMoney(totalCents, data.expected.money),
    refund: formatMoney(totalCents, data.expected.money),
    remaining: formatMoney(data.expected.zeroAmount, data.expected.money),
    address: data.expected.address,
  };
  data.expected.file.name = formatMessage(data.expected.file.name, values, data.expected.money.locale);
  data.expected.file.content = formatMessage(data.expected.file.content, values, data.expected.money.locale);
  data.expected.message = formatMessage(data.expected.message, values, data.expected.money.locale);
});

test('DOWNLOAD-003 | Download a refunded order confirmation', { tag: [Tags.UI, Tags.ORDER] }, async ({ page, data, orderPage, shopPage }, testInfo) => {
  await test.step('Entry point: open order details', async () => {
    await page.goto(Routes.order(data.expected.orderId));
  });

  await test.step('1. Download the order confirmation.', async () => {
    const pending = page.waitForEvent('download');
    await orderPage.download.click();
    const download = await pending;
    const path = testInfo.outputPath(data.expected.file.name);
    await download.saveAs(path);
    const actual = { name: download.suggestedFilename(), failure: await download.failure(), content: (await readFile(path, 'utf8')).replace(/^\uFEFF/, '') };
    await testInfo.attach(download.suggestedFilename(), { path, contentType: 'text/plain' });
    await expect(shopPage.notification, 'Downloading should display Your order confirmation is ready to download.').toHaveText(data.expected.notification);
    await expect(actual.failure, 'The confirmation download should complete without error.').toBeNull();
    await expect(actual.name, 'The TXT confirmation filename should equal FORMA- followed by the prepared order number and .txt.').toBe(data.expected.file.name);
    await expect(actual.content, data.expected.message).toBe(data.expected.file.content);
  });
});
