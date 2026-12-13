import { uniqueEmail } from "@forma/framework/data";
import { formatMessage, formatMoney } from "@forma/framework/format";
import testData from "./CHECKOUT-001.data.json" with { type: "json" };
import { createTest, expect } from "@forma/framework";
import { Routes } from "@forma/framework/routes";
import { Tags } from "@forma/framework/constants";

const test = createTest(testData);

test.beforeEach("Preconditions", async ({ api, data }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const products = await api.products();
  const product = products.find(
    (product) => product.id === data.preconditions.cart.productId,
  );
  if (!product)
    throw new Error(
      `Checkout product ${data.preconditions.cart.productId} is missing from the catalog.`,
    );
  const quantity = data.preconditions.cart.quantity;
  const subtotal = product.price * quantity;
  const deliveryCost =
    subtotal >= data.expected.standardDelivery.freeFromSubtotal
      ? 0
      : data.expected.standardDelivery.cost;
  const price = formatMoney(product.price, data.expected.money);
  const total = formatMoney(subtotal + deliveryCost, data.expected.money);
  data.expected.order.items[0].quantityAndPrice = formatMessage(
    data.expected.order.items[0].quantityAndPrice,
    { quantity, price },
    data.expected.money.locale,
  );
  data.expected.order.total = formatMessage(
    data.expected.order.total,
    { total },
    data.expected.money.locale,
  );
  data.expected.submission.submitButtonText = formatMessage(
    data.expected.submission.submitButtonText,
    { total },
    data.expected.money.locale,
  );
  data.expected.submission.notificationText = expect.stringMatching(
    new RegExp(data.expected.notificationPattern),
  );
  data.expected.messages.submission = formatMessage(
    data.expected.messages.submission,
    {
      submitButtonText: data.expected.submission.submitButtonText,
      notificationPattern: data.expected.notificationPattern,
      confirmationText: data.expected.submission.confirmationText,
    },
    data.expected.money.locale,
  );
  data.expected.messages.orderDetails = formatMessage(
    data.expected.messages.orderDetails,
    {
      itemCount: data.expected.order.items.length,
      items: data.expected.order.items
        .map((item) =>
          formatMessage(
            data.expected.messages.item,
            {
              name: item.name,
              variant: item.variant,
              quantityAndPrice: item.quantityAndPrice,
            },
            data.expected.money.locale,
          ),
        )
        .join("; "),
      recipientName: data.expected.order.delivery.recipientName,
      address: data.expected.order.delivery.addressLines.join(", "),
      total: data.expected.order.total,
      numberPattern: data.expected.numberPattern,
      bagLabel: data.expected.order.bagLabel,
    },
    data.expected.money.locale,
  );
  data.expected.order.number = expect.stringMatching(
    new RegExp(data.expected.numberPattern),
  );
});

test(
  "CHECKOUT-001 | Place a demo order with standard delivery",
  {
    tag: [Tags.UI, Tags.CHECKOUT, Tags.SCREENSHOTS],
  },
  async ({ page, checkoutPage, orderPage, data }) => {
    await test.step("Entry point: open checkout", async () => {
      await page.goto(Routes.checkout);
    });

    await test.step("1. Fill checkout and submit the order.", async () => {
      await checkoutPage.fillContactDetails(data.input.contact);
      await checkoutPage.standardDelivery.check();
      await checkoutPage.fillShippingAddress(data.input.shippingAddress);
      const submitButtonText = await checkoutPage.placeOrder.innerText();
      await checkoutPage.placeOrder.click();
      const actualSubmission = {
        submitButtonText,
        notificationText: await orderPage.successNotification.innerText(),
        confirmationText: await orderPage.confirmation.innerText(),
      };
      await expect(actualSubmission, data.expected.messages.submission).toEqual(
        data.expected.submission,
      );
    });

    await test.step("2. Check order details.", async () => {
      const rows = await orderPage.itemRows.all();
      const actualOrder = {
        number: (await orderPage.number.allInnerTexts()).join("\n"),
        bagLabel: await orderPage.bagButton.getAttribute("aria-label"),
        items: await Promise.all(
          rows.map(async (row) => ({
            name: (await orderPage.itemName(row).allInnerTexts()).join("\n"),
            variant: (await orderPage.itemVariant(row).allInnerTexts()).join(
              "\n",
            ),
            quantityAndPrice: (
              await orderPage.itemQuantityAndPrice(row).allInnerTexts()
            ).join("\n"),
          })),
        ),
        delivery: {
          recipientName: (await orderPage.recipientName.allInnerTexts()).join(
            "\n",
          ),
          addressLines: (await orderPage.address.allInnerTexts()).flatMap(
            (text) => text.split("\n"),
          ),
        },
        total: (await orderPage.total.allInnerTexts()).join("\n"),
      };
      await expect(actualOrder, data.expected.messages.orderDetails).toEqual(
        data.expected.order,
      );
    });
  },
);
