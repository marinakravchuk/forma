# API-CHECKOUT-019 — Ignore a forged order owner in the checkout body

[Automated test](../../tests/api/checkout/API-CHECKOUT-019/API-CHECKOUT-019.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-019/API-CHECKOUT-019.data.json)

**Tags:** @api, @checkout

**Objective:** Ignore a forged order owner in the checkout body.

## Preconditions

Two buyer accounts exist. The signed-in buyer has one White M Core Tee in the bag. The checkout input contains the other buyer’s ID and customer name Other Buyer. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit a forged buyer ID and verify the authenticated buyer owns the order. | Checkout should ignore unsupported ownership fields and return HTTP 201<br>The order should belong to the authenticated buyer<br>Customer identity should use the authenticated email and submitted recipient name<br>The authenticated buyer should see the created order |
| 2. Sign in as the other buyer and retrieve their orders. | The forged buyer should not receive the created order |
