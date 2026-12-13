# API-ORDER-005 — Refund a multi-shop order separately for each seller

[Automated test](../../tests/api/order/API-ORDER-005/API-ORDER-005.spec.ts) · [Case data](../../tests/api/order/API-ORDER-005/API-ORDER-005.data.json)

**Tags:** @api, @order

**Objective:** Refund a multi-shop order separately for each seller.

## Preconditions

Catalog prices and derived amounts below identify the reference snapshot; runtime expectations use prices obtained before the scenario. A new order contains one MONO Core Tee (€32) and one STUDIO 04 Abstract Shirt (€74), plus €5.90 shipping. Both sellers have access only to their own items.

| Steps | Expected result |
| --- | --- |
| 1. Cancel only the MONO part of the order. | Cancelling the MONO part should return HTTP 200.<br>The remaining order should stay new, be partially refunded and refund only the MONO item: 3200 cents.<br>STUDIO 04 stock should remain 6 until its own item is cancelled. |
| 2. Cancel the remaining STUDIO 04 part. | Cancelling the remaining part should return HTTP 200.<br>The complete order should become cancelled/refunded with refund 11190 cents, including shipping once. |
