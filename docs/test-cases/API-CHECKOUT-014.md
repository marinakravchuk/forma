# API-CHECKOUT-014 — Create a pickup order without shipping charges or address

[Automated test](../../tests/api/checkout/API-CHECKOUT-014/API-CHECKOUT-014.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-014/API-CHECKOUT-014.data.json)

**Tags:** @api, @checkout

**Objective:** Create a pickup order without shipping charges or address.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A buyer has one White M Core Tee at 3200 cents in the bag. Recipient: Alex Example. Delivery method: pickup; no address is supplied.

| Steps | Expected result |
| --- | --- |
| 1. Create a pickup order and verify free delivery without an address. | Pickup checkout without address fields should return HTTP 201<br>The order should use catalog unit price 3200 cents, subtotal 3200, delivery 0 and total 3200 cents. |
