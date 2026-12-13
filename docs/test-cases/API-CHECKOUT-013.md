# API-CHECKOUT-013 — Assign unique stable identifiers to successive orders

[Automated test](../../tests/api/checkout/API-CHECKOUT-013/API-CHECKOUT-013.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-013/API-CHECKOUT-013.data.json)

**Tags:** @api, @checkout

**Objective:** Assign unique stable identifiers to successive orders.

## Preconditions

A signed-in buyer has one White M Core Tee in the bag and sufficient stock for a second purchase. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Create the first order and verify its identifiers. | The first order should be created with HTTP 201<br>The first order should have a nonempty order ID<br>The first order should have an FM order number |
| 2. Create another order and verify unique identifiers survive retrieval. | The second order should be created with HTTP 201<br>The second order should have a nonempty order ID<br>The second order should have an FM order number<br>Different orders should have different IDs<br>Different orders in one workspace should have different order numbers<br>Both orders should be saved without creating any additional order<br>Repeated retrieval should retain both original IDs and order numbers |
