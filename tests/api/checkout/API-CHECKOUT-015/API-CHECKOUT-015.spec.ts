import { uniqueEmail } from '@forma/framework/data';
import testData from './API-CHECKOUT-015.data.json' with { type: 'json' };
import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

const test = createTest(testData);

test('API-CHECKOUT-015 | Calculate standard delivery across the free-shipping threshold', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
    const product = await api.createProduct({
      ...data.preconditions.product,
      price: variant.preconditions.price,
    });
    await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
    await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });

    const reference = (await api.products()).find(item => item.id === product.id);
    if (!reference || reference.price !== variant.preconditions.price) throw new Error('The boundary product price does not match the required precondition.');
    variant.expected.subtotal = reference.price * data.preconditions.quantity;
    variant.expected.total = variant.expected.subtotal + variant.expected.shippingCost;

    await test.step(`${index + 1}. Verify delivery ${variant.name}.`, async () => {
      const { status, data: order } = await api.createOrder(data.input.order);
      expect.soft(status, `Checkout ${variant.name} should return HTTP 201`).toBe(data.expected.createStatus);
      expect.soft(order, `Checkout ${variant.name} should have the expected subtotal, delivery charge and total`).toMatchObject(variant.expected);
    });
  }
});
