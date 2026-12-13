# API-ORDER-002 — Cancel an order and restore stock exactly once

[Automated test](../../tests/api/order/API-ORDER-002/API-ORDER-002.spec.ts) · [Case data](../../tests/api/order/API-ORDER-002/API-ORDER-002.data.json)

**Tags:** @api, @order

**Objective:** Cancel an order and restore stock exactly once.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A new paid order contains one White M Core Tee at 3200 cents plus 590 cents shipping. Remaining stock is seven. MONO is signed in.

| Steps | Expected result |
| --- | --- |
| 1. Cancel the new order. | Cancellation should return HTTP 200, cancelled/refunded, refund 3790 cents and restore the purchased variant stock to 8. |
| 2. Repeat the same cancellation. | Repeating cancellation should return HTTP 200.<br>Repeating cancellation should not restore stock or issue a refund twice. |
