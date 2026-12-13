# API-CHECKOUT-029 — Reject a partly unavailable bag atomically and recover

[Automated test](../../tests/api/checkout/API-CHECKOUT-029/API-CHECKOUT-029.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-029/API-CHECKOUT-029.data.json)

**Tags:** @api, @checkout

**Objective:** Reject a partly unavailable bag atomically and recover.

## Preconditions

A signed-in buyer has two Available Test Tee units (White, M) followed by two Limited Test Tee units (White, M) in their bag. The available variant has five units in stock; the limited variant now has only one. Reference unit prices are 2700 and 1800 cents. Standard delivery costs 590 cents below a 12000-cent subtotal. Recipient: Alex Example, Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Submit a bag whose second item exceeds current stock. | Checkout with an unavailable second item should return HTTP 400.<br>The error should identify Limited Test Tee, M, White as the item whose stock changed.<br>Rejection should preserve every order, every bag and all inventory, including the valid first item. |
| 2. Remove only the unavailable item from the bag. | Removing the unavailable line should return HTTP 200.<br>The bag should retain exactly the original available line, including its quantity and product details. |
| 3. Order the remaining item and verify one complete commit. | Checkout after removing the unavailable line should return HTTP 201.<br>Recovery should create only two Available Test Tee units at 2700 cents each, subtotal 5400, delivery 590 and total 5990 cents.<br>Recovery should persist exactly the complete order returned by checkout.<br>Recovery should preserve all orders that existed before the rejected attempt.<br>Recovery should deduct the valid item once and leave the unavailable item and all other inventory unchanged.<br>Recovery should clear only the purchasing buyer bag and preserve every other bag. |
