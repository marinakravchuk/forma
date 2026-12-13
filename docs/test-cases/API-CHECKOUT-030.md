# API-CHECKOUT-030 — Commit one order when two checkout requests overlap

[Automated test](../../tests/api/checkout/API-CHECKOUT-030/API-CHECKOUT-030.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-030/API-CHECKOUT-030.data.json)

**Tags:** @api, @checkout

**Objective:** Commit one order when two checkout requests overlap.

## Preconditions

A signed-in buyer has no orders and has two Core Tee units (White, M) in their bag. The variant has enough stock for the purchase. Catalog reference price: 3200 cents per unit. Standard delivery costs 590 cents below a 12000-cent subtotal. Both submissions use Alex Example, Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit two checkout requests concurrently. | Two overlapping submissions should return exactly one HTTP 201 and one HTTP 400, regardless of completion order.<br>The losing submission should report Add items to your bag first.<br>The order should use catalog unit price 3200 cents, subtotal 6400, delivery 590 and total 6990 cents. |
| 2. Verify a single persisted order and exactly one inventory deduction. | Reading the buyer order list should return HTTP 200.<br>The buyer should have exactly the one order returned by the successful concurrent request.<br>Concurrent checkout should preserve every pre-existing order.<br>Only the purchased variant should lose two units, once; all other inventory fields should remain unchanged.<br>Only the purchasing buyer bag should be cleared; every other bag should remain unchanged. |
