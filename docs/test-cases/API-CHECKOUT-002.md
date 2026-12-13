# API-CHECKOUT-002 — Create and persist a complete standard-delivery order

[Automated test](../../tests/api/checkout/API-CHECKOUT-002/API-CHECKOUT-002.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-002/API-CHECKOUT-002.data.json)

**Tags:** @api, @checkout

**Objective:** Create and persist a complete standard-delivery order.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A buyer is signed in with one White M Core Tee in the bag. Unit price: 3200 cents; delivery: 590 cents. Recipient: Alex Example. Address: Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Create an order and verify the full order contract. | Valid standard-delivery checkout should return HTTP 201<br>Checkout should return a JSON response<br>The order should use catalog unit price 3200 cents, subtotal 3200, delivery 590 and total 3790 cents.<br>The order creation timestamp should be a valid date |
| 2. Retrieve orders and verify the complete order was persisted. | Retrieving the buyer orders should return HTTP 200<br>The buyer should have exactly the complete order returned by checkout |
