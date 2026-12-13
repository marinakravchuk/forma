import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-CHECKOUT-029.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const sellerEmail = uniqueEmail(data.preconditions.sellerEmail);
  const buyerEmail = uniqueEmail(data.preconditions.buyerEmail);
  await api.registerSeller(sellerEmail);
  const available = await api.createProduct(data.preconditions.products[0]);
  const limited = await api.createProduct(data.preconditions.products[1]);
  const buyer = await api.registerBuyer(buyerEmail);
  await api.addToCart({ productId: available.id, variantId: available.variants[0].id, quantity: data.preconditions.quantities[0] });
  await api.addToCart({ productId: limited.id, variantId: limited.variants[0].id, quantity: data.preconditions.quantities[1] });
  await api.loginSeller(sellerEmail);
  limited.variants[0].stock = data.preconditions.remainingStock;
  await api.updateProduct({ id: limited.id, variants: limited.variants });
  await api.loginBuyer(buyerEmail);
  const cart = await api.getCart();
  if (!cart.ok) throw new Error(JSON.stringify(cart.error));
  const validLine = cart.data.find(line => line.product.id === available.id);
  const blockedLine = cart.data.find(line => line.product.id === limited.id);
  if (!validLine || !blockedLine) throw new Error('The two-line atomicity setup is incomplete.');
  data.expected.validCart = [validLine];
  data.expected.blockedLineId = blockedLine.lineId;
  data.expected.error.error = formatMessage(data.expected.error.error, { name: blockedLine.product.name, size: blockedLine.variant.size, color: blockedLine.variant.color }, data.expected.locale);
  data.expected.before = await api.checkoutState();
  data.expected.recovery.items[0].productId = validLine.product.id;
  data.expected.recovery.items[0].variantId = validLine.variant.id;
  data.expected.recovery.items[0].name = validLine.product.name;
  data.expected.recovery.items[0].price = validLine.product.price;
  data.expected.recovery.subtotal = validLine.product.price * data.preconditions.quantities[0];
  data.expected.recovery.shippingCost = data.expected.recovery.subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  data.expected.recovery.total = data.expected.recovery.subtotal + data.expected.recovery.shippingCost;
  data.expected.message = formatMessage(data.expected.message, { name: validLine.product.name, price: validLine.product.price, subtotal: data.expected.recovery.subtotal, shipping: data.expected.recovery.shippingCost, total: data.expected.recovery.total }, data.expected.locale);
  const finalState = await api.checkoutState();
  data.expected.originalOrders = finalState.orders;
  data.expected.productsAfterRecovery = finalState.products;
  data.expected.cartsAfterRecovery = finalState.carts;
  finalState.carts[buyer.id] = [];
  const inventory = finalState.products.find(item => item.id === available.id)?.variants.find(item => item.id === validLine.variant.id);
  if (!inventory) throw new Error('The available inventory reference is absent.');
  inventory.stock -= data.preconditions.quantities[0];
});

test('API-CHECKOUT-029 | Reject a partly unavailable bag atomically and recover', { tag: [Tags.API, Tags.CHECKOUT] }, async ({ api, data }) => {
  await test.step('1. Submit a bag whose second item exceeds current stock.', async () => {
    const response = await api.createOrder(data.input.order);
    const checkoutSnapshot = await api.checkoutState();
    expect(response.status, 'Checkout with an unavailable second item should return HTTP 400.').toBe(data.expected.rejectStatus);
    expect(response.error, 'The error should identify Limited Test Tee, M, White as the item whose stock changed.').toEqual(data.expected.error);
    expect(checkoutSnapshot, 'Rejection should preserve every order, every bag and all inventory, including the valid first item.').toEqual(data.expected.before);
  });

  await test.step('2. Remove only the unavailable item from the bag.', async () => {
    const response = await api.changeCartQuantity({ lineId: data.expected.blockedLineId, quantity: data.input.removeQuantity });
    expect(response.status, 'Removing the unavailable line should return HTTP 200.').toBe(data.expected.updateStatus);
    expect(response.data, 'The bag should retain exactly the original available line, including its quantity and product details.').toEqual(data.expected.validCart);
  });

  await test.step('3. Order the remaining item and verify one complete commit.', async () => {
    const response = await api.createOrder(data.input.order);
    const actual = { items: response.data?.items.map(item => ({ productId: item.productId, variantId: item.variantId, name: item.name, quantity: item.quantity, price: item.price })), subtotal: response.data?.subtotal, shippingCost: response.data?.shippingCost, total: response.data?.total };
    const after = await api.checkoutState();
    expect(response.status, 'Checkout after removing the unavailable line should return HTTP 201.').toBe(data.expected.createStatus);
    expect(actual, data.expected.message).toEqual(data.expected.recovery);
    expect(after.orders.filter(order => order.id === response.data?.id), 'Recovery should persist exactly the complete order returned by checkout.').toEqual([response.data]);
    expect(after.orders.filter(order => order.id !== response.data?.id), 'Recovery should preserve all orders that existed before the rejected attempt.').toEqual(data.expected.originalOrders);
    expect(after.products, 'Recovery should deduct the valid item once and leave the unavailable item and all other inventory unchanged.').toEqual(data.expected.productsAfterRecovery);
    expect(after.carts, 'Recovery should clear only the purchasing buyer bag and preserve every other bag.').toEqual(data.expected.cartsAfterRecovery);
  });
});
