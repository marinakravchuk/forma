# API-CHECKOUT-018 — Ignore client-supplied prices and totals during checkout

[Automated test](../../tests/api/checkout/API-CHECKOUT-018/API-CHECKOUT-018.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-018/API-CHECKOUT-018.data.json)

**Tags:** @api, @checkout

**Objective:** Ignore client-supplied prices and totals during checkout.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A buyer has one White M Core Tee at 3200 cents in the bag. The checkout input claims a unit price and total of one cent, zero delivery and quantity 999. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit tampered amounts and verify server-owned prices and quantities. | Checkout should ignore unsupported client pricing fields and return HTTP 201<br>The order should use catalog unit price 3200 cents, subtotal 3200, delivery 590 and total 3790 cents.<br>Only the server-calculated order should be persisted |
