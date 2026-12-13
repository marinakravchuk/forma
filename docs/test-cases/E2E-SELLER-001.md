# E2E-SELLER-001 — Fulfil a new order and review the completed sale

[Automated test](../../tests/e2e/journeys/E2E-SELLER-001/E2E-SELLER-001.spec.ts) · [Case data](../../tests/e2e/journeys/E2E-SELLER-001/E2E-SELLER-001.data.json)

**Tags:** @e2e, @seller

**Objective:** Fulfil a new order and review the completed sale.

## Preconditions

A signed-in seller owns one active Studio Tee product and has one new paid order for two White M units. Reference unit price: €45. Recipient: Alex Example, Calle Demo 12, Madrid, 28001. The shop has no other orders.

## Entry point

Entry point: open seller overview

| Steps | Expected result |
| --- | --- |
| 1. Open orders and identify the new purchase. | The order list should contain exactly the prepared purchase.<br>The order list should contain one order.<br>The prepared order should have status New. |
| 2. Inspect delivery, payment and the shop subtotal. | The order should show Alex Example, Calle Demo 12, Madrid, 28001, Payment: Paid, and shop items totalling €90. |
| 3. Process the new order. | The order should become Processing, allow Processing/Shipped/Cancelled, and display Order status updated.<br>Processing should display Order status updated. |
| 4. Ship the processed order. | The order should become Shipped, allow only Shipped/Delivered, and display Order status updated.<br>Shipping should display Order status updated. |
| 5. Mark the shipped order as delivered. | The order should become Delivered, retain only Delivered, and display Order status updated.<br>Delivery should display Order status updated.<br>The delivered order status should be locked. |
| 6. Return to the overview and locate the delivered order. | The dashboard should display Shop overview.<br>The recent order should display Delivered. |
| 7. Verify the updated sales metrics. | The overview should show revenue €90, 1 paid order, average €90, 1 active product, 2 units of Studio Tee sold, and the prepared order as Delivered. |
