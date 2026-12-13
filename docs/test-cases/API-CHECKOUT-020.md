# API-CHECKOUT-020 — Keep another buyer orders and cart isolated during checkout

[Automated test](../../tests/api/checkout/API-CHECKOUT-020/API-CHECKOUT-020.spec.ts) · [Case data](../../tests/api/checkout/API-CHECKOUT-020/API-CHECKOUT-020.data.json)

**Tags:** @api, @checkout

**Objective:** Keep another buyer orders and cart isolated during checkout.

## Preconditions

Two buyers exist. The signed-in purchaser has one White M Core Tee; the other buyer has two White L Core Tees and no orders. Recipient: Alex Example; standard delivery to Calle Demo 12, Madrid, 28001.

| Steps | Expected result |
| --- | --- |
| 1. Place an order for the first buyer. | The first buyer checkout should return HTTP 201<br>The first buyer should see exactly their own new order |
| 2. Switch to the second buyer and inspect their orders and cart. | The second buyer order list should not expose the first buyer order<br>The second buyer cart lines and quantities should remain unchanged |
| 3. Return to the first buyer and inspect the order and cart. | Switching buyers should preserve the first buyer order<br>Only the purchasing buyer cart should be empty |
